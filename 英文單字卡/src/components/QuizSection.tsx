/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { VocabItem, QuizQuestion } from '../types';
import { speakWord } from '../utils/speech';
import { Volume2, Check, AlertCircle, HelpCircle, RefreshCcw, Star, Trophy, ArrowRight } from 'lucide-react';

interface QuizSectionProps {
  vocabList: VocabItem[];
  setVocabList: React.Dispatch<React.SetStateAction<VocabItem[]>>;
}

export default function QuizSection({ vocabList, setVocabList }: QuizSectionProps) {
  // Config state
  const [quizLevel, setQuizLevel] = useState<number | 'all' | 'bookmarks'>('all');
  const [quizSize, setQuizSize] = useState<number>(10);
  const [quizType, setQuizType] = useState<'choice' | 'spelling'>('choice');
  
  // Game state
  const [gameState, setGameState] = useState<'config' | 'playing' | 'results'>('config');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  
  // Answer state
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [spellingInput, setSpellingInput] = useState<string>('');
  const [spellingSubmitted, setSpellingSubmitted] = useState<boolean>(false);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [incorrectWords, setIncorrectWords] = useState<VocabItem[]>([]);

  // Function to build a quiz dynamically
  const startQuiz = () => {
    // 1. Filter usable words
    let candidates = vocabList.filter(item => {
      if (quizLevel === 'all') return true;
      if (quizLevel === 'bookmarks') return item.bookmarked;
      return item.level === quizLevel;
    });

    if (candidates.length < 4 && quizType === 'choice') {
      alert(`候選單字太少（目前只有 ${candidates.length} 個），無法生成四選一選擇題。請先擴充單字庫或重選範圍！`);
      return;
    }
    if (candidates.length === 0) {
      alert(`此範圍內目前沒有單字，無法開始測驗。`);
      return;
    }

    // Shuffle candidates
    const shuffled = [...candidates].sort(() => 0.5 - Math.random());
    const selectedSize = Math.min(quizSize, shuffled.length);
    const quizCandidates = shuffled.slice(0, selectedSize);

    // 2. Build questions based on type
    const newQuestions: QuizQuestion[] = quizCandidates.map((item, idx) => {
      if (quizType === 'choice') {
        // Find 3 distractors from the *whole* vocabList (different from target word)
        const distractors = vocabList
          .filter(v => v.id !== item.id)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .map(v => v.translation);
        
        // Combine answer + distractors, shuffle them
        const options = [...distractors, item.translation].sort(() => 0.5 - Math.random());
        
        return {
          id: `q-${idx}`,
          wordItem: item,
          questionText: item.word,
          options,
          correctAnswer: item.translation,
          type: 'choice'
        };
      } else {
        return {
          id: `q-${idx}`,
          wordItem: item,
          questionText: item.translation,
          options: [], // Not needed for spelling
          correctAnswer: item.word,
          type: 'spelling'
        };
      }
    });

    setQuestions(newQuestions);
    setActiveIndex(0);
    setSelectedAnswer(null);
    setSpellingInput('');
    setSpellingSubmitted(false);
    setCorrectCount(0);
    setIncorrectWords([]);
    setGameState('playing');
  };

  const handleChoiceSubmit = (option: string) => {
    if (selectedAnswer !== null) return; // Answer already selected
    
    setSelectedAnswer(option);
    const currentQ = questions[activeIndex];
    
    // Play sound of the word automatically for choice
    speakWord(currentQ.wordItem.word);

    if (option === currentQ.correctAnswer) {
      setCorrectCount(prev => prev + 1);
    } else {
      setIncorrectWords(prev => [...prev, currentQ.wordItem]);
    }
  };

  const handleSpellingSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (spellingSubmitted) return;

    const currentQ = questions[activeIndex];
    const answer = spellingInput.trim().toLowerCase();
    const correct = currentQ.correctAnswer.trim().toLowerCase();

    // Play pronunciation
    speakWord(currentQ.wordItem.word);
    setSpellingSubmitted(true);

    if (answer === correct) {
      setCorrectCount(prev => prev + 1);
    } else {
      setIncorrectWords(prev => [...prev, currentQ.wordItem]);
    }
  };

  const handleNextQuestion = () => {
    if (activeIndex < questions.length - 1) {
      // Advance
      setActiveIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setSpellingInput('');
      setSpellingSubmitted(false);
    } else {
      // Game Over, show results
      setGameState('results');
    }
  };

  const bulkBookmarkIncorrect = () => {
    if (incorrectWords.length === 0) return;
    
    const incorrectIds = new Set(incorrectWords.map(w => w.id));
    setVocabList(prev => prev.map(item => 
      incorrectIds.has(item.id) ? { ...item, bookmarked: true } : item
    ));
    
    alert(`已完成！成功將 ${incorrectWords.length} 個答錯單字加入標記單字簿中。`);
  };

  return (
    <div id="quiz-section-container" className="max-w-2xl mx-auto py-4 px-2 fade-in">
      {/* 1. CONFIGURATION VIEW */}
      {gameState === 'config' && (
        <div id="quiz-config-view" className="bg-brand-card rounded-2xl border border-brand-sand/45 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="text-center space-y-2">
            <Trophy size={32} className="mx-auto text-brand-medium" />
            <h2 className="text-xl font-serif font-semibold text-brand-dark">單字測驗挑戰</h2>
            <p className="text-xs text-brand-sand max-w-sm mx-auto leading-relaxed">
              透過複習與自我測試，加深對單字的印象。測驗將隨機抽取所選範圍的生字，並為您記錄成果。
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {/* Range Select */}
            <div>
              <label htmlFor="quiz-range-select" className="block text-xs font-semibold uppercase tracking-wider text-brand-medium mb-1.5">1. 選擇測驗範圍 Range</label>
              <select
                id="quiz-range-select"
                value={quizLevel}
                onChange={(e) => setQuizLevel(e.target.value === 'all' ? 'all' : e.target.value === 'bookmarks' ? 'bookmarks' : Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-brand-sand/65 rounded-lg bg-brand-mist text-brand-dark focus:outline-none focus:border-brand-medium"
              >
                <option value="all">所有的單字 (大合集)</option>
                <option value="1">Level 1 - 基礎詞彙 (高一級)</option>
                <option value="2">Level 2 - 初級詞彙 (高一級)</option>
                <option value="3">Level 3 - 中級詞彙 (高二級)</option>
                <option value="4">Level 4 - 中高級詞彙 (高二級)</option>
                <option value="5">Level 5 - 進階詞彙 (高三學測)</option>
                <option value="6">Level 6 - 挑戰級學測指考詞彙</option>
                <option value="bookmarks">僅已標記的單字 (我的星號簿)</option>
              </select>
            </div>

            {/* Type Select */}
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-brand-medium mb-1.5">2. 測驗類型 Type</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  id="btn-quiz-type-choice"
                  type="button"
                  onClick={() => setQuizType('choice')}
                  className={`p-3 text-left rounded-lg border transition-all ${
                    quizType === 'choice'
                      ? 'border-brand-medium bg-brand-soft/40 text-brand-medium'
                      : 'border-brand-sand/50 hover:bg-brand-soft/20 text-brand-dark/95'
                  }`}
                >
                  <span className="block font-medium text-xs">四選一選擇題</span>
                  <span className="block text-[10px] text-brand-sand mt-0.5 font-light">
                    看英文選正確的中文意思
                  </span>
                </button>
                <button
                  id="btn-quiz-type-spelling"
                  type="button"
                  onClick={() => setQuizType('spelling')}
                  className={`p-3 text-left rounded-lg border transition-all ${
                    quizType === 'spelling'
                      ? 'border-brand-medium bg-brand-soft/40 text-brand-medium'
                      : 'border-brand-sand/50 hover:bg-brand-soft/20 text-brand-dark/95'
                  }`}
                >
                  <span className="block font-medium text-xs">單字拼寫題 (Spelling)</span>
                  <span className="block text-[10px] text-brand-sand mt-0.5 font-light">
                    看中文翻譯和例句，拼寫單字
                  </span>
                </button>
              </div>
            </div>

            {/* Size Select */}
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-brand-medium mb-1.5">3. 題目題數 Amount</span>
              <div id="quiz-size-bar" className="flex gap-2">
                {[5, 10, 15, 20].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setQuizSize(size)}
                    className={`flex-1 py-1.5 text-xs rounded border transition-all ${
                      quizSize === size
                        ? 'border-brand-medium bg-brand-medium text-brand-card font-medium'
                        : 'border-brand-sand/50 text-brand-dark/90 hover:bg-brand-soft/30'
                    }`}
                  >
                    {size} 題
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            id="btn-start-quiz"
            onClick={startQuiz}
            className="w-full py-2.5 text-xs font-semibold tracking-wider text-brand-card bg-brand-medium uppercase duration-300 transition-opacity hover:opacity-95 rounded-lg shadow cursor-pointer text-center"
          >
            啟程測驗
          </button>
        </div>
      )}

      {/* 2. ACTIVE QUIZ PLAYBACK */}
      {gameState === 'playing' && questions.length > 0 && (
        <div id="quiz-playing-view" className="space-y-6">
          {/* Progress Bar & Counter */}
          <div className="flex justify-between items-center text-xs text-brand-sand">
            <span>
              測驗範圍：
              {quizLevel === 'all' ? '全部單字' : quizLevel === 'bookmarks' ? '我的標記' : `L${quizLevel}`}
              {quizType === 'choice' ? ' · 選擇題' : ' · 拼寫題'}
            </span>
            <span className="font-mono bg-brand-card border border-brand-sand/30 py-0.5 px-2.5 rounded-full shadow-inner">
              {activeIndex + 1} / {questions.length} 題
            </span>
          </div>

          <div className="w-full h-1 bg-brand-soft rounded-full overflow-hidden">
            <div 
              className="h-full bg-brand-medium transition-all duration-300" 
              style={{ width: `${((activeIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>

          {/* Question Card */}
          <div id="quiz-question-card" className="bg-brand-card rounded-2xl border border-brand-sand/60 p-6 sm:p-8 space-y-6 shadow-[0_4px_16px_rgba(55,42,32,0.04)]">
            
            {/* Multiple Choice Layout */}
            {quizType === 'choice' ? (
              <div className="space-y-6">
                <div className="text-center py-4">
                  <span className="text-[10px] uppercase tracking-wider text-brand-sand font-medium">請選出正確的中文解釋</span>
                  <h1 className="text-3xl sm:text-4xl font-serif font-bold text-brand-dark mt-2 select-text">
                    {questions[activeIndex].questionText}
                  </h1>
                  <p className="text-xs text-brand-sand/90 italic mt-1 select-text">
                    {questions[activeIndex].wordItem.phonetic}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {questions[activeIndex].options.map((opt, oIdx) => {
                    const isCorrectOption = opt === questions[activeIndex].correctAnswer;
                    const isThisSelected = opt === selectedAnswer;
                    const hasAnswered = selectedAnswer !== null;

                    let btnStyle = "border-brand-sand/50 hover:bg-brand-soft text-brand-dark/95 bg-brand-card";
                    let iconNode = null;

                    if (hasAnswered) {
                      if (isCorrectOption) {
                        // Highlight right choice
                        btnStyle = "border-brand-medium bg-brand-soft/50 text-brand-medium font-medium";
                        iconNode = <Check size={14} className="text-brand-medium" />;
                      } else if (isThisSelected) {
                        // Highlight user wrong choice
                        btnStyle = "border-orange-200 bg-orange-50/40 text-orange-800";
                        iconNode = <AlertCircle size={14} className="text-orange-700" />;
                      } else {
                        // Dim other choices
                        btnStyle = "border-brand-soft opacity-50 bg-brand-card text-brand-dark/50 pointer-events-none";
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        id={`btn-option-${oIdx}`}
                        disabled={hasAnswered}
                        onClick={() => handleChoiceSubmit(opt)}
                        className={`p-3.5 text-xs text-left rounded-lg border transition-all duration-300 flex justify-between items-center cursor-pointer ${btnStyle}`}
                      >
                        <span className="font-sans leading-snug">{opt}</span>
                        {iconNode}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Spelling Quiz Layout */
              <form onSubmit={handleSpellingSubmit} className="space-y-5">
                <div className="text-center py-2">
                  <span className="text-[10px] uppercase tracking-wider text-brand-sand font-medium">請拼寫對應的英文單字</span>
                  <h2 className="text-2xl font-semibold text-brand-dark mt-1.5 select-text">
                    {questions[activeIndex].questionText}
                  </h2>
                  <span className="text-xs text-brand-medium block mt-1">
                    （{questions[activeIndex].wordItem.pos}，長度：{questions[activeIndex].correctAnswer.length} 字元）
                  </span>
                </div>

                {/* Cloze Example clue */}
                <div className="bg-brand-mist/90 p-4 rounded-lg border border-brand-sand/20 space-y-2 text-left">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold text-brand-sand tracking-widest uppercase">句子提示 Context Clue</span>
                    <button
                      type="button"
                      onClick={() => speakWord(questions[activeIndex].wordItem.example)}
                      className="p-1 text-brand-sand hover:text-brand-medium rounded transition"
                      title="發音"
                    >
                      <Volume2 size={13} />
                    </button>
                  </div>
                  <p className="text-xs font-serif leading-relaxed text-brand-dark select-text">
                    {/* Blank out the key word in the example sentence to add puzzle factor */}
                    {questions[activeIndex].wordItem.example.replace(
                      new RegExp(`\\b${questions[activeIndex].correctAnswer}\\b`, 'gi'), 
                      '______'
                    )}
                  </p>
                  <p className="text-[11px] text-brand-medium italic select-text">
                    {questions[activeIndex].wordItem.exampleTranslation}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      id="spelling-input"
                      type="text"
                      dir="ltr"
                      value={spellingInput}
                      onChange={(e) => setSpellingInput(e.target.value)}
                      disabled={spellingSubmitted}
                      autoFocus
                      placeholder="請在此拼寫..."
                      className="flex-1 px-3 py-2 text-sm border font-serif tracking-wider border-brand-sand rounded-lg focus:outline-none focus:border-brand-medium text-brand-dark bg-brand-card disabled:bg-brand-soft"
                    />
                    <button
                      id="btn-spelling-submit"
                      type="submit"
                      disabled={spellingSubmitted || !spellingInput.trim()}
                      className="px-4 py-2 text-xs font-medium text-brand-card bg-brand-medium rounded-lg hover:opacity-90 disabled:opacity-30 transition-all"
                    >
                      回答
                    </button>
                  </div>

                  {spellingSubmitted && (
                    <div className="fade-in">
                      {spellingInput.trim().toLowerCase() === questions[activeIndex].correctAnswer.trim().toLowerCase() ? (
                        <div className="p-3 bg-brand-soft/45 border border-brand-sand/30 rounded-lg flex items-center gap-2 text-xs text-brand-medium font-medium">
                          <Check size={14} /> Correct! 正確拼寫：<strong>{questions[activeIndex].correctAnswer}</strong>
                        </div>
                      ) : (
                        <div className="p-3 bg-red-50/45 border border-red-200/50 rounded-lg flex items-center gap-2 text-xs text-red-800">
                          <AlertCircle size={14} /> 答錯了，正確應該是：<strong>{questions[activeIndex].correctAnswer}</strong>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* Bottom Section: Progress control (Hidden until user responds) */}
            {(selectedAnswer !== null || spellingSubmitted) && (
              <div className="border-t border-brand-soft pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 fade-in">
                {/* Brief Inline explain */}
                <div className="text-left w-full sm:w-auto text-[11px] text-brand-sand">
                  <span className="block font-semibold font-serif text-brand-dark/95">{questions[activeIndex].wordItem.word} {questions[activeIndex].wordItem.phonetic}</span>
                  <span>{questions[activeIndex].wordItem.translation}</span>
                </div>

                <button
                  id="btn-next-question"
                  onClick={handleNextQuestion}
                  className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-brand-card bg-brand-medium rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  {activeIndex < questions.length - 1 ? '下一題' : '查看最終成果'}
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. FINAL RESULTS OVERVIEW */}
      {gameState === 'results' && (
        <div id="quiz-results-view" className="bg-brand-card rounded-2xl border border-brand-sand p-6 sm:p-8 space-y-6 shadow-sm fade-in">
          <div className="text-center space-y-2">
            <Trophy size={48} className="mx-auto text-brand-medium" />
            <h2 className="text-xl font-serif font-bold text-brand-dark">測驗挑戰完成！</h2>
            <div className="text-4xl font-serif font-bold text-brand-medium py-3">
              {correctCount} <span className="text-xs text-brand-sand font-normal">/ {questions.length} 答對</span>
            </div>
            <span className="text-xs text-brand-sand block">
              得分率：{Math.round((correctCount / questions.length) * 100)}%
            </span>
          </div>

          <div className="border-t border-brand-soft my-4"></div>

          {/* Incorrect review section */}
          {incorrectWords.length > 0 ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-brand-dark/90">特訓清單（答錯的單字）:</span>
                <button
                  id="btn-bulk-bookmark"
                  onClick={bulkBookmarkIncorrect}
                  className="text-xs text-brand-medium hover:underline flex items-center gap-1 hover:text-brand-dark transition-colors"
                >
                  <Star size={12} className="fill-current" /> 將這些單字加入標記簿
                </button>
              </div>
              <div id="quiz-incorrect-list" className="max-h-48 overflow-y-auto border border-brand-sand/30 rounded-lg p-3 bg-brand-mist/50 divide-y divide-brand-soft">
                {incorrectWords.map((item) => (
                  <div key={item.id} className="py-2 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-serif font-bold text-brand-dark">{item.word}</span>
                      <span className="text-brand-sand ml-2">[{item.pos}]</span>
                      <span className="text-brand-dark/85 ml-3">{item.translation}</span>
                    </div>
                    <button
                      onClick={() => speakWord(item.word)}
                      className="p-1 rounded text-brand-medium hover:bg-brand-soft"
                      title="發音"
                    >
                      <Volume2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-brand-medium bg-brand-soft/35 rounded-lg border border-brand-sand/20">
              <span className="text-xs font-semibold block">★ 太棒了！全對滿分 ★</span>
              <p className="text-[10px] text-brand-sand mt-0.5">您已經完全掌握了此範圍內挑選的所有單字！</p>
            </div>
          )}

          {/* Control Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-3">
            <button
              id="btn-retry-quiz"
              onClick={startQuiz}
              className="py-2 px-4 text-xs font-semibold text-brand-card bg-brand-medium rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCcw size={13} />
              再測一遍
            </button>
            <button
              id="btn-exit-quiz"
              onClick={() => setGameState('config')}
              className="py-2 px-4 text-xs font-semibold text-brand-medium border border-brand-sand bg-brand-card hover:bg-brand-soft rounded-lg transition-all text-center font-medium"
            >
              修改測驗設定
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
