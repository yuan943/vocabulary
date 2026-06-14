/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { VocabItem, UserStats } from '../types';
import { BookOpen, Star, CheckCircle, PieChart, Volume2, Award, Zap } from 'lucide-react';

interface ProgressDashboardProps {
  vocabList: VocabItem[];
  setActiveMode: (mode: 'deck' | 'list' | 'quiz' | 'custom' | 'progress') => void;
}

// Literary Quotes Database matching the hipster "文青" style
const quotes = [
  {
    en: "The limits of my language mean the limits of my world.",
    tw: "語言的界限，即是世界的界限。",
    author: "Ludwig Wittgenstein"
  },
  {
    en: "To have another language is to possess a second soul.",
    tw: "擁有另一種語言，便是擁有第二個靈魂。",
    author: "Charlemagne"
  },
  {
    en: "Words are, of course, the most powerful drug used by mankind.",
    tw: "文字，無疑是人類所使用過最具魔力的藥物。",
    author: "Rudyard Kipling"
  },
  {
    en: "There is no stripe of wilderness so beautiful as a page of pure language.",
    tw: "世上沒有任何野生荒原，能比一頁純淨的文字更美麗無瑕。",
    author: "Henry David Thoreau"
  },
  {
    en: "One language sets you in a corridor for life. Two languages open every door along the way.",
    tw: "一種語言能拉近人生的走廊；兩種語言則能為您點亮沿途的每一扇門。",
    author: "Frank Smith"
  }
];

export default function ProgressDashboard({ vocabList, setActiveMode }: ProgressDashboardProps) {
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Rotate a beautiful quote daily/session based
  useEffect(() => {
    const randomIdx = Math.floor(Math.random() * quotes.length);
    setQuoteIndex(randomIdx);
  }, []);

  // Compute stats on fly
  const totalCount = vocabList.length;
  const masteredCount = vocabList.filter(item => item.status === 'mastered').length;
  const learningCount = vocabList.filter(item => item.status === 'learning').length;
  const unlearnedCount = vocabList.filter(item => item.status === 'unlearned').length;
  const bookmarkedCount = vocabList.filter(item => item.bookmarked).length;
  const customCount = vocabList.filter(item => item.custom).length;

  // Breakdown by Level
  const getLevelStats = (lvl: number) => {
    const levelWords = vocabList.filter(item => item.level === lvl);
    const total = levelWords.length;
    const mastered = levelWords.filter(item => item.status === 'mastered').length;
    const learning = levelWords.filter(item => item.status === 'learning').length;
    const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
    
    return { total, mastered, learning, percent };
  };

  const levelLabels = [
    { num: 1, name: 'Level 1 - 基礎字彙' },
    { num: 2, name: 'Level 2 - 初階字彙' },
    { num: 3, name: 'Level 3 - 中級字彙' },
    { num: 4, name: 'Level 4 - 中高字彙' },
    { num: 5, name: 'Level 5 - 進階字彙' },
    { num: 6, name: 'Level 6 - 挑戰指考' }
  ];

  const overallMasteryPercent = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  return (
    <div id="progress-dashboard-container" className="max-w-4xl mx-auto py-2 px-1 space-y-6 fade-in">
      
      {/* Quote Banner */}
      <div className="bg-brand-mist border border-brand-sand/35 rounded-2xl p-6 text-center space-y-3 relative overflow-hidden">
        <div className="absolute right-4 bottom-1 text-8xl font-serif text-brand-sand/5 font-bold pointer-events-none select-none">
          &ldquo;
        </div>
        <p className="font-serif italic text-sm md:text-base text-brand-dark max-w-xl mx-auto leading-relaxed select-text">
          &ldquo;{quotes[quoteIndex].en}&rdquo;
        </p>
        <p className="text-xs text-brand-medium tracking-widest max-w-xl mx-auto leading-normal select-text">
          {quotes[quoteIndex].tw}
        </p>
        <div className="text-[10px] text-brand-sand uppercase tracking-wider font-light">
          — {quotes[quoteIndex].author}
        </div>
      </div>

      {/* Numerical Bento Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Mastered */}
        <div className="bg-brand-card border border-brand-sand/50 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-brand-soft rounded-xl text-brand-medium shrink-0">
            <CheckCircle size={20} className="stroke-[1.5]" />
          </div>
          <div>
            <span className="block text-[10px] text-brand-sand uppercase tracking-wider font-medium">已掌握單字</span>
            <span className="text-2xl font-serif font-bold text-brand-dark block mt-0.5">{masteredCount}</span>
            <span className="text-[9px] text-brand-sand">佔全部的 {overallMasteryPercent}%</span>
          </div>
        </div>

        {/* Card 2: Learning */}
        <div className="bg-brand-card border border-brand-sand/50 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-brand-soft rounded-xl text-brand-medium shrink-0">
            <Zap size={20} className="stroke-[1.5]" />
          </div>
          <div>
            <span className="block text-[10px] text-brand-sand uppercase tracking-wider font-medium">學習中單字</span>
            <span className="text-2xl font-serif font-bold text-brand-dark block mt-0.5">{learningCount}</span>
            <span className="text-[9px] text-brand-sand">仍有 {unlearnedCount} 個未讀生字</span>
          </div>
        </div>

        {/* Card 3: Saved Bookmarks */}
        <div className="bg-brand-card border border-brand-sand/50 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-brand-soft rounded-xl text-brand-medium shrink-0">
            <Star size={20} className="stroke-[1.5] fill-current" />
          </div>
          <div>
            <span className="block text-[10px] text-brand-sand uppercase tracking-wider font-medium">標記星號單字</span>
            <span className="text-2xl font-serif font-bold text-brand-dark block mt-0.5">{bookmarkedCount}</span>
            <span className="text-[9px] text-brand-sand">不熟與需要特訓清單</span>
          </div>
        </div>

        {/* Card 4: Total & Custom */}
        <div className="bg-brand-card border border-brand-sand/50 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-brand-soft rounded-xl text-brand-medium shrink-0">
            <BookOpen size={20} className="stroke-[1.5]" />
          </div>
          <div>
            <span className="block text-[10px] text-brand-sand uppercase tracking-wider font-medium">大詞庫規模</span>
            <span className="text-2xl font-serif font-bold text-brand-dark block mt-0.5">{totalCount}</span>
            <span className="text-[9px] text-brand-sand">其中包含 {customCount} 個自訂字卡</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Level Breakdowns */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold tracking-wider uppercase text-brand-medium flex items-center gap-1">
          <Award size={15} />
          CEEC 參考詞彙級別熟稔度進度
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {levelLabels.map((item) => {
            const stats = getLevelStats(item.num);
            return (
              <div 
                key={item.num}
                id={`level-progress-card-${item.num}`}
                className="bg-brand-card border border-brand-sand/45 rounded-2xl p-5 space-y-3 shadow-inner/10 hover:border-brand-sand transition-colors block"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-serif font-semibold text-brand-dark">{item.name}</span>
                  <span className="font-mono text-[11px] font-bold text-brand-medium bg-brand-soft/80 px-2 py-0.5 rounded-full">
                    {stats.percent}% 已熟記
                  </span>
                </div>

                {/* Progress bar visualizer */}
                <div className="w-full h-1.5 bg-brand-soft rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-medium transition-all duration-300" 
                    style={{ width: `${stats.percent}%` }}
                  ></div>
                </div>

                <div className="flex justify-between items-center text-[10px] text-brand-sand pt-1">
                  <span>共計 {stats.total} 個單字</span>
                  <div className="space-x-2">
                    <span>已掌握: {stats.mastered}</span>
                    <span>學習中: {stats.learning}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Action Navigation links */}
      <div className="bg-brand-card border border-brand-sand/45 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-xs text-brand-dark/95 text-center sm:text-left leading-normal">
          已檢閱完畢？立即點擊或切換頂部面版開啟記憶特訓吧。
        </span>
        <div className="flex gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setActiveMode('deck')}
            className="flex-1 sm:flex-none text-center px-4 py-2 text-xs font-semibold text-brand-card bg-brand-medium rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
          >
            開啟記憶卡
          </button>
          <button
            onClick={() => setActiveMode('quiz')}
            className="flex-1 sm:flex-none text-center px-4 py-2 text-xs font-semibold text-brand-medium border border-brand-sand/65 bg-brand-card hover:bg-brand-soft rounded-lg transition-colors font-medium cursor-pointer"
          >
            直接測驗
          </button>
        </div>
      </div>
    </div>
  );
}
