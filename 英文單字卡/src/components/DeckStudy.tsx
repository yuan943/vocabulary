/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VocabItem } from '../types';
import { speakWord } from '../utils/speech';
import { Volume2, Star, BookOpen, ChevronLeft, ChevronRight, HelpCircle, Save, Check } from 'lucide-react';

interface DeckStudyProps {
  vocabList: VocabItem[];
  setVocabList: React.Dispatch<React.SetStateAction<VocabItem[]>>;
}

export default function DeckStudy({ vocabList, setVocabList }: DeckStudyProps) {
  const [selectedLevel, setSelectedLevel] = useState<number | 'all' | 'bookmarks'>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [tempNote, setTempNote] = useState('');
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  // Filter list based on selection
  const filteredWords = vocabList.filter(item => {
    if (selectedLevel === 'all') return true;
    if (selectedLevel === 'bookmarks') return item.bookmarked;
    return item.level === selectedLevel;
  });

  const currentWord = filteredWords[currentIndex] || null;

  // Sync temp note when current word changes or note editor opens
  React.useEffect(() => {
    if (currentWord) {
      setTempNote(currentWord.notes || '');
      setIsFlipped(false);
      setShowNoteEditor(false);
    }
  }, [currentIndex, currentWord]);

  const handleNext = () => {
    if (currentIndex < filteredWords.length - 1) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex(v => v + 1);
      }, 150);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex(v => v - 1);
      }, 150);
    }
  };

  const handleLevelChange = (level: number | 'all' | 'bookmarks') => {
    setSelectedLevel(level);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const toggleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentWord) return;
    setVocabList(prev => prev.map(item => 
      item.id === currentWord.id ? { ...item, bookmarked: !item.bookmarked } : item
    ));
  };

  const updateWordStatus = (status: 'unlearned' | 'learning' | 'mastered') => {
    if (!currentWord) return;
    setVocabList(prev => prev.map(item => 
      item.id === currentWord.id ? { ...item, status } : item
    ));
    
    // Auto advance if they click "mastered" or "learning", to make study flow brisk and easy!
    if (status !== 'unlearned') {
      setTimeout(() => {
        handleNext();
      }, 300);
    }
  };

  const saveNote = () => {
    if (!currentWord) return;
    setSavingNote(true);
    setVocabList(prev => prev.map(item => 
      item.id === currentWord.id ? { ...item, notes: tempNote } : item
    ));
    setTimeout(() => {
      setSavingNote(false);
      setShowNoteEditor(false);
    }, 400);
  };

  return (
    <div id="deck-study-container" className="max-w-2xl mx-auto py-4 px-2 fade-in">
      {/* Level Filters */}
      <div id="deck-filter-bar" className="flex flex-wrap justify-center gap-1 mb-6 py-1 px-1 rounded-lg border border-brand-sand bg-brand-soft/45">
        <button
          id="btn-filter-all"
          onClick={() => handleLevelChange('all')}
          className={`px-3 py-1 text-xs rounded transition-all duration-300 ${
            selectedLevel === 'all'
              ? 'bg-brand-medium text-brand-card shadow-sm'
              : 'text-brand-dark hover:bg-brand-soft'
          }`}
        >
          全部
        </button>
        {[1, 2, 3, 4, 5, 6].map(lvl => (
          <button
            key={lvl}
            id={`btn-filter-l${lvl}`}
            onClick={() => handleLevelChange(lvl)}
            className={`px-2.5 py-1 text-xs rounded transition-all duration-300 ${
              selectedLevel === lvl
                ? 'bg-brand-medium text-brand-card shadow-sm'
                : 'text-brand-dark/80 hover:bg-brand-soft'
            }`}
          >
            L{lvl}
          </button>
        ))}
        <button
          id="btn-filter-bookmarks"
          onClick={() => handleLevelChange('bookmarks')}
          className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-all duration-300 ${
            selectedLevel === 'bookmarks'
              ? 'bg-brand-medium text-brand-card shadow-sm'
              : 'text-brand-dark/80 hover:bg-brand-soft'
          }`}
        >
          <Star size={11} className="fill-current" /> 標記
        </button>
      </div>

      {currentWord ? (
        <div className="space-y-6">
          {/* Main Card Section */}
          <div className="relative min-h-[360px] w-full [perspective:1000px]">
            <motion.div
              id="flashcard-3d-wrapper"
              className="relative w-full h-full min-h-[360px] rounded-2xl border border-brand-sand/70 shadow-[0_4px_20px_-4px_rgba(55,42,32,0.08)] bg-brand-card [transform-style:preserve-3d] cursor-pointer"
              onClick={() => setIsFlipped(!isFlipped)}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            >
              {/* FRONT SIDE */}
              <div 
                className={`absolute inset-0 w-full h-full p-8 flex flex-col justify-between [backface-visibility:hidden] select-none ${
                  isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                {/* Front Header */}
                <div className="flex justify-between items-center text-xs tracking-widest text-brand-sand">
                  <span className="font-serif">LEVEL {currentWord.level} · {currentWord.pos}</span>
                  <button
                    id="btn-bookmark-front"
                    onClick={toggleBookmark}
                    className="p-1.5 rounded-full border border-brand-soft hover:bg-brand-soft transition-colors text-brand-sand hover:text-brand-medium"
                    aria-label="Bookmark"
                  >
                    <Star size={14} className={currentWord.bookmarked ? 'fill-brand-medium text-brand-medium' : 'text-brand-sand'} />
                  </button>
                </div>

                {/* Front Content */}
                <div className="text-center py-6">
                  <h1 className="text-4xl md:text-5xl font-serif font-semibold text-brand-dark tracking-normal select-text">
                    {currentWord.word}
                  </h1>
                  
                  {/* Pronunciation */}
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <span className="text-sm font-sans font-medium text-brand-sand italic">{currentWord.phonetic}</span>
                    <button
                      id="btn-speak-front"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakWord(currentWord.word);
                      }}
                      className="p-1 rounded hover:bg-brand-soft text-brand-medium transition-colors"
                      title="發音"
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Front Footer */}
                <div className="flex flex-col items-center justify-center gap-1.5 text-xs text-brand-sand font-light">
                  <div className="flex items-center gap-1">
                    <BookOpen size={12} />
                    <span>點擊卡片任何地方以翻看翻譯</span>
                  </div>
                </div>
              </div>

              {/* BACK SIDE */}
              <div 
                className={`absolute inset-0 w-full h-full p-8 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] ${
                  !isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                {/* Back Header */}
                <div className="flex justify-between items-center text-xs tracking-widest text-brand-sand">
                  <span className="font-serif">TRANSLATION · L{currentWord.level}</span>
                  <span className="text-brand-medium font-serif">{currentWord.pos}</span>
                </div>

                {/* Back Content */}
                <div id="card-back-translation-panel" className="my-auto space-y-5 text-center px-2">
                  <div>
                    <span className="block text-xs text-brand-sand mb-1 font-light">中文釋義</span>
                    <h2 className="text-2xl font-medium text-brand-dark select-text leading-relaxed">
                      {currentWord.translation}
                    </h2>
                  </div>

                  <div className="border-t border-brand-soft/80 my-3"></div>

                  <div className="text-left bg-brand-mist p-3 rounded-lg border border-brand-sand/20 hover:border-brand-sand/40 transition-colors">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] uppercase tracking-wider text-brand-sand font-medium">例句 Example</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          speakWord(currentWord.example);
                        }}
                        className="p-1 rounded text-brand-sand hover:text-brand-medium hover:bg-brand-soft/80 transition-colors"
                        title="朗讀例句"
                      >
                        <Volume2 size={12} />
                      </button>
                    </div>
                    <p className="text-sm font-sans leading-relaxed text-brand-dark font-normal select-text">
                      {currentWord.example}
                    </p>
                    <p className="text-xs text-brand-medium/90 mt-1 select-text">
                      {currentWord.exampleTranslation}
                    </p>
                  </div>

                  {/* Footnotes Display */}
                  {currentWord.notes && (
                    <div className="text-left text-xs bg-brand-soft/30 px-3 py-1.5 rounded border-l-2 border-brand-medium text-brand-dark/80 italic select-text">
                      <span className="font-semibold not-italic text-[10px] text-brand-medium block uppercase tracking-wider">我的筆記:</span>
                      {currentWord.notes}
                    </div>
                  )}
                </div>

                {/* Back Footer Controls */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    id="btn-toggle-note"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowNoteEditor(!showNoteEditor);
                    }}
                    className="text-xs text-brand-medium hover:underline flex items-center gap-1 p-1 rounded-md hover:bg-brand-soft/50 transition-colors"
                  >
                    {currentWord.notes ? '修改筆記' : '+ 新增個人筆記'}
                  </button>
                  <span className="text-[10px] text-brand-sand text-right font-light">
                    再次點擊可翻回正面
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Notes popup inline template */}
          <AnimatePresence>
            {showNoteEditor && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-brand-card border border-brand-sand p-4 rounded-xl space-y-3"
              >
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-semibold tracking-wider uppercase text-brand-medium">自訂學習筆記 ({currentWord.word})</h4>
                  <button 
                    onClick={() => setShowNoteEditor(false)}
                    className="text-xs text-brand-sand hover:text-brand-dark"
                  >
                    取消
                  </button>
                </div>
                <textarea
                  value={tempNote}
                  onChange={(e) => setTempNote(e.target.value)}
                  placeholder="寫下你的記憶聯想、輔助口訣或同義字..."
                  className="w-full h-16 p-2 text-xs border border-brand-sand/60 rounded bg-brand-mist focus:outline-none focus:border-brand-medium text-brand-dark"
                />
                <div className="flex justify-end">
                  <button
                    onClick={saveNote}
                    disabled={savingNote}
                    className="flex items-center gap-1.5 px-3 py-1 text-xs rounded bg-brand-medium text-brand-card hover:opacity-90 transition-all font-medium"
                  >
                    {savingNote ? '正在儲存...' : (
                      <>
                        <Save size={12} />
                        儲存筆記
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Familiarity Grade Controller */}
          <div id="deck-accuracy-bar" className="bg-brand-card py-4 px-5 rounded-2xl border border-brand-sand/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-brand-dark/70 font-light">這張單字的熟悉度如何？</span>
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                id="btn-status-unlearned"
                onClick={() => updateWordStatus('unlearned')}
                className={`flex-1 sm:flex-none px-4 py-1.5 text-xs rounded-full border transition-all ${
                  currentWord.status === 'unlearned'
                    ? 'border-brand-dark bg-brand-dark text-brand-card'
                    : 'border-brand-sand/60 text-brand-dark/80 hover:bg-brand-soft'
                }`}
              >
                不熟
              </button>
              <button
                id="btn-status-learning"
                onClick={() => updateWordStatus('learning')}
                className={`flex-1 sm:flex-none px-4 py-1.5 text-xs rounded-full border transition-all ${
                  currentWord.status === 'learning'
                    ? 'border-brand-medium bg-brand-medium text-brand-card'
                    : 'border-brand-sand/60 text-brand-dark/80 hover:bg-brand-soft'
                }`}
              >
                學習中
              </button>
              <button
                id="btn-status-mastered"
                onClick={() => updateWordStatus('mastered')}
                className={`flex-1 sm:flex-none px-4 py-1.5 text-xs rounded-full border transition-all flex items-center justify-center gap-1 ${
                  currentWord.status === 'mastered'
                    ? 'border-brand-sand bg-brand-sand/20 text-brand-medium font-semibold'
                    : 'border-brand-sand/60 text-brand-dark/80 hover:bg-brand-soft'
                }`}
              >
                {currentWord.status === 'mastered' && <Check size={12} />}
                已學會
              </button>
            </div>
          </div>

          {/* Stepper Navigation */}
          <div id="deck-stepper-control" className="flex justify-between items-center py-2 px-1 text-brand-dark">
            <button
              id="btn-deck-prev"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded border border-brand-sand bg-brand-card hover:bg-brand-soft disabled:opacity-30 disabled:hover:bg-brand-card transition-colors font-medium cursor-pointer"
            >
              <ChevronLeft size={14} />
              上一個
            </button>
            <span className="text-xs font-mono text-brand-sand tracking-widest bg-brand-card border border-brand-sand/40 px-3 py-1 rounded-full shadow-inner">
              {currentIndex + 1} / {filteredWords.length}
            </span>
            <button
              id="btn-deck-next"
              onClick={handleNext}
              disabled={currentIndex === filteredWords.length - 1}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded border border-brand-sand bg-brand-card hover:bg-brand-soft disabled:opacity-30 disabled:hover:bg-brand-card transition-colors font-medium cursor-pointer"
            >
              下一個
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-brand-card rounded-2xl border border-brand-sand/40 max-w-md mx-auto px-6">
          <HelpCircle size={40} className="mx-auto text-brand-sand mb-4" />
          <h3 className="text-lg font-serif font-semibold text-brand-dark mb-1">
            {selectedLevel === 'bookmarks' ? '沒有已標記單字' : '目前沒有可用的單字'}
          </h3>
          <p className="text-xs text-brand-sand max-w-xs mx-auto leading-relaxed">
            {selectedLevel === 'bookmarks'
              ? '您可以在單字列表或學習字卡中，點擊星號標記不熟或想要特別追蹤的單字。'
              : '請切換其他詞彙級別，或者在自訂面版中加入新的單字。'}
          </p>
          <button
            onClick={() => handleLevelChange('all')}
            className="mt-5 px-4 py-1.5 text-xs text-brand-card bg-brand-medium rounded hover:opacity-90 transition-all font-medium"
          >
            返回全部字彙
          </button>
        </div>
      )}
    </div>
  );
}
