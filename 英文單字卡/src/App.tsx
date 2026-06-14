/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { initialVocabList } from './data/vocabData';
import { VocabItem, StudyMode } from './types';

// Importing subcomponents
import ProgressDashboard from './components/ProgressDashboard';
import DeckStudy from './components/DeckStudy';
import ListStudy from './components/ListStudy';
import QuizSection from './components/QuizSection';
import CustomNotebook from './components/CustomNotebook';

// Icons
import { Compass, BookOpen, Layers, Trophy, FileText, Moon, Sun } from 'lucide-react';

export default function App() {
  const [vocabList, setVocabList] = useState<VocabItem[]>([]);
  const [activeMode, setActiveMode] = useState<StudyMode>('progress');
  const [loading, setLoading] = useState(true);

  // Load vocabulary and progress on mount
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('ceec_vocab_list');
      if (savedData) {
        setVocabList(JSON.parse(savedData));
      } else {
        setVocabList(initialVocabList);
        localStorage.setItem('ceec_vocab_list', JSON.stringify(initialVocabList));
      }
    } catch (e) {
      console.error('Failed to load vocabulary list from local storage:', e);
      setVocabList(initialVocabList);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save changes to local storage whenever vocabList is updated
  useEffect(() => {
    if (!loading && vocabList.length > 0) {
      localStorage.setItem('ceec_vocab_list', JSON.stringify(vocabList));
    }
  }, [vocabList, loading]);

  // Complete factory reset helper
  const handleResetToDefault = () => {
    if (window.confirm('確定要清除所有學習紀錄與自訂單字，將單字卡庫完全恢復成出廠設定嗎？此操作將不可復原。')) {
      localStorage.removeItem('ceec_vocab_list');
      setVocabList(initialVocabList);
      setActiveMode('progress');
      alert('已回復至純淨初始詞彙狀態！');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-paper text-brand-medium">
        <div className="font-serif italic animate-pulse text-sm">書頁翻閱中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-paper text-brand-dark flex flex-col justify-between selection:bg-brand-soft selection:text-brand-medium">
      
      {/* Elegantly Polished Literary Header */}
      <header id="main-literary-header" className="border-b border-brand-sand/30 py-6 sm:py-8 px-4 text-center">
        <div className="max-w-4xl mx-auto space-y-2">
          <h1 className="text-2xl sm:text-3xl font-serif tracking-widest font-semibold uppercase text-brand-dark">
            CEEC 英文單字卡
          </h1>
          <p className="text-[10px] sm:text-xs tracking-wider uppercase font-light text-brand-sand">
            學測與指考高中參考詞彙 · 經典白褐記憶小院
          </p>
          
          {/* Centered Minimal Pill Navigation Tabs */}
          <nav id="header-nav-toolbar" className="pt-5 flex justify-center">
            <div className="flex bg-brand-soft/50 border border-brand-sand/40 p-1 rounded-full overflow-x-auto max-w-full no-scrollbar">
              
              {/* Tab 1: Progress */}
              <button
                id="tab-progress"
                onClick={() => setActiveMode('progress')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all duration-300 shrink-0 cursor-pointer ${
                  activeMode === 'progress'
                    ? 'bg-brand-medium text-brand-card shadow-sm'
                    : 'text-brand-dark/80 hover:bg-brand-soft'
                }`}
              >
                <Compass size={12} />
                <span>學習進度</span>
              </button>

              {/* Tab 2: Deck study */}
              <button
                id="tab-deck"
                onClick={() => setActiveMode('deck')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all duration-300 shrink-0 cursor-pointer ${
                  activeMode === 'deck'
                    ? 'bg-brand-medium text-brand-card shadow-sm'
                    : 'text-brand-dark/80 hover:bg-brand-soft'
                }`}
              >
                <Layers size={12} />
                <span>記憶卡</span>
              </button>

              {/* Tab 3: Vocabulary list */}
              <button
                id="tab-list"
                onClick={() => setActiveMode('list')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all duration-300 shrink-0 cursor-pointer ${
                  activeMode === 'list'
                    ? 'bg-brand-medium text-brand-card shadow-sm'
                    : 'text-brand-dark/80 hover:bg-brand-soft'
                }`}
              >
                <BookOpen size={12} />
                <span>字彙列表</span>
              </button>

              {/* Tab 4: Quiz section */}
              <button
                id="tab-quiz"
                onClick={() => setActiveMode('quiz')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all duration-300 shrink-0 cursor-pointer ${
                  activeMode === 'quiz'
                    ? 'bg-brand-medium text-brand-card shadow-sm'
                    : 'text-brand-dark/80 hover:bg-brand-soft'
                }`}
              >
                <Trophy size={12} />
                <span>測驗挑戰</span>
              </button>

              {/* Tab 5: Custom word addition */}
              <button
                id="tab-custom"
                onClick={() => setActiveMode('custom')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all duration-300 shrink-0 cursor-pointer ${
                  activeMode === 'custom'
                    ? 'bg-brand-medium text-brand-card shadow-sm'
                    : 'text-brand-dark/80 hover:bg-brand-soft'
                }`}
              >
                <FileText size={12} />
                <span>自訂管理</span>
              </button>

            </div>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-8">
        {activeMode === 'progress' && (
          <ProgressDashboard 
            vocabList={vocabList} 
            setActiveMode={setActiveMode} 
          />
        )}
        {activeMode === 'deck' && (
          <DeckStudy 
            vocabList={vocabList} 
            setVocabList={setVocabList} 
          />
        )}
        {activeMode === 'list' && (
          <ListStudy 
            vocabList={vocabList} 
            setVocabList={setVocabList} 
            setActiveMode={setActiveMode} 
          />
        )}
        {activeMode === 'quiz' && (
          <QuizSection 
            vocabList={vocabList} 
            setVocabList={setVocabList} 
          />
        )}
        {activeMode === 'custom' && (
          <CustomNotebook 
            vocabList={vocabList} 
            setVocabList={setVocabList} 
            resetToDefault={handleResetToDefault} 
          />
        )}
      </main>

      {/* Pristine & Quiet Footer */}
      <footer id="main-quiet-footer" className="border-t border-brand-sand/20 py-6 text-center text-[10px] text-brand-sand tracking-widest uppercase font-light">
        <div className="max-w-4xl mx-auto px-4 space-y-1.5">
          <p>純粹由白與褐建構 · 專注於詞彙的最美本底</p>
          <p className="text-[9px] text-brand-sand/70 normal-case italic">
            CEEC 7000 Vocabulary Cards. Crafted elegantly for GitHub Pages.
          </p>
        </div>
      </footer>

    </div>
  );
}
