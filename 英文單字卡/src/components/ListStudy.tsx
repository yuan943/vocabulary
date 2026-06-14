/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { VocabItem } from '../types';
import { speakWord } from '../utils/speech';
import { 
  Search, Star, Volume2, ChevronDown, ChevronUp, BookOpen, 
  Trash2, PlusCircle, CheckCircle, HelpCircle, FileText 
} from 'lucide-react';

interface ListStudyProps {
  vocabList: VocabItem[];
  setVocabList: React.Dispatch<React.SetStateAction<VocabItem[]>>;
  setActiveMode: (mode: 'deck' | 'list' | 'quiz' | 'custom' | 'progress') => void;
}

export default function ListStudy({ vocabList, setVocabList, setActiveMode }: ListStudyProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<number | 'all'>( 'all' );
  const [posFilter, setPosFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlearned' | 'learning' | 'mastered'>('all');
  const [expandedWordId, setExpandedWordId] = useState<string | null>(null);

  // Extract unique Part of Speech options from the active list
  const posOptions = ['all', ...Array.from(new Set(vocabList.map(item => item.pos)))];

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setVocabList(prev => prev.map(item => 
      item.id === id ? { ...item, bookmarked: !item.bookmarked } : item
    ));
  };

  const deleteCustomWord = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('確定要刪除這張自訂字卡嗎？')) {
      setVocabList(prev => prev.filter(item => item.id !== id));
    }
  };

  const changeWordStatus = (id: string, status: 'unlearned' | 'learning' | 'mastered', e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    setVocabList(prev => prev.map(item => 
      item.id === id ? { ...item, status } : item
    ));
  };

  const filteredWords = vocabList.filter(item => {
    const matchesSearch = item.word.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.translation.includes(searchQuery);
    const matchesLevel = levelFilter === 'all' ? true : item.level === levelFilter;
    const matchesPos = posFilter === 'all' ? true : item.pos === posFilter;
    const matchesStatus = statusFilter === 'all' ? true : item.status === statusFilter;
    
    return matchesSearch && matchesLevel && matchesPos && matchesStatus;
  });

  const toggleRowExpand = (id: string) => {
    setExpandedWordId(prev => (prev === id ? null : id));
  };

  return (
    <div id="list-study-container" className="max-w-4xl mx-auto py-2 px-1 fade-in">
      {/* Search & Filter Toolbar */}
      <div id="list-toolbar" className="bg-brand-card border border-brand-sand/45 rounded-2xl p-4 mb-6 space-y-4">
        {/* Row 1: Search Input */}
        <div className="relative">
          <input
            id="search-input"
            type="text"
            placeholder="搜尋單字 or 中文翻譯..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-brand-sand/70 rounded-lg bg-brand-mist text-brand-dark focus:outline-none focus:border-brand-medium"
          />
          <Search size={14} className="absolute left-3 top-3 text-brand-sand" />
        </div>

        {/* Row 2: Selectors */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <div>
            <label htmlFor="filter-level-select" className="block text-[10px] text-brand-sand uppercase tracking-wider mb-1">級別 Level</label>
            <select
              id="filter-level-select"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/50 rounded bg-brand-card text-brand-dark/90 focus:outline-none focus:border-brand-medium"
            >
              <option value="all">全部級別</option>
              <option value="1">L1 - Basic</option>
              <option value="2">L2 - Primary</option>
              <option value="3">L3 - Intermediate</option>
              <option value="4">L4 - High</option>
              <option value="5">L5 - Advanced</option>
              <option value="6">L6 - Challenging</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-pos-select" className="block text-[10px] text-brand-sand uppercase tracking-wider mb-1">詞性 PoS</label>
            <select
              id="filter-pos-select"
              value={posFilter}
              onChange={(e) => setPosFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/50 rounded bg-brand-card text-brand-dark/90 focus:outline-none focus:border-brand-medium"
            >
              {posOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? '全部詞性' : opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status-select" className="block text-[10px] text-brand-sand uppercase tracking-wider mb-1">熟悉度 Status</label>
            <select
              id="filter-status-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/50 rounded bg-brand-card text-brand-dark/90 focus:outline-none focus:border-brand-medium"
            >
              <option value="all">全部熟悉度</option>
              <option value="unlearned">不熟 (Unlearned)</option>
              <option value="learning">學習中 (Learning)</option>
              <option value="mastered">已學會 (Mastered)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Vocabulary List Table */}
      {filteredWords.length > 0 ? (
        <div id="vocab-list-table-wrapper" className="bg-brand-card border border-brand-sand/45 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-soft/60 border-b border-brand-sand/35 text-[11px] tracking-wider text-brand-medium font-semibold">
                  <th className="py-3 px-4 w-10"></th>
                  <th className="py-3 px-2">單字 Word</th>
                  <th className="py-3 px-3 hidden sm:table-cell">音標 Pronunciation</th>
                  <th className="py-3 px-2">詞性</th>
                  <th className="py-3 px-3">中文翻譯 Definition</th>
                  <th className="py-3 px-3 text-center w-24">狀態</th>
                  <th className="py-3 px-3 text-right w-24">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-soft">
                {filteredWords.map((item) => {
                  const isExpanded = expandedWordId === item.id;
                  const isBookmark = item.bookmarked;
                  
                  return (
                    <React.Fragment key={item.id}>
                      {/* Main Row */}
                      <tr 
                        id={`vocab-row-${item.id}`}
                        onClick={() => toggleRowExpand(item.id)}
                        className={`hover:bg-brand-soft/30 transition-colors cursor-pointer text-xs ${
                          isExpanded ? 'bg-brand-soft/20' : ''
                        }`}
                      >
                        {/* Bookmark Button */}
                        <td className="py-3 px-4 text-center">
                          <button
                            id={`btn-row-bookmark-${item.id}`}
                            onClick={(e) => toggleBookmark(item.id, e)}
                            className="p-1 rounded text-brand-sand hover:text-brand-medium transition-colors"
                            title="標記單字"
                          >
                            <Star size={14} className={isBookmark ? 'fill-brand-medium text-brand-medium' : ''} />
                          </button>
                        </td>

                        {/* Word Text */}
                        <td className="py-3 px-2 font-serif font-semibold text-brand-dark text-sm tracking-wide">
                          <div className="flex items-center gap-1.5">
                            <span>{item.word}</span>
                            {item.custom && (
                              <span className="text-[9px] bg-brand-soft border border-brand-sand/40 px-1 py-[1px] rounded text-brand-medium font-sans">
                                自訂
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Phonetics (Hidden on small screens) */}
                        <td className="py-3 px-3 text-brand-sand/90 font-light italic hidden sm:table-cell">
                          {item.phonetic}
                        </td>

                        {/* Part of Speech */}
                        <td className="py-3 px-2 font-serif text-[11px] text-brand-medium italic">
                          {item.pos}
                        </td>

                        {/* Translation */}
                        <td className="py-3 px-3 font-sans truncate max-w-xs text-brand-dark/95">
                          {item.translation}
                        </td>

                        {/* Status Select dropdown */}
                        <td className="py-3 px-3 text-center">
                          <select
                            id={`status-select-${item.id}`}
                            value={item.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => changeWordStatus(item.id, e.target.value as any, e)}
                            className={`px-1.5 py-0.5 text-[10px] rounded border bg-brand-card focus:outline-none ${
                              item.status === 'mastered' 
                                ? 'border-brand-sand text-brand-medium font-medium bg-brand-soft/30'
                                : item.status === 'learning'
                                ? 'border-brand-medium/55 text-brand-medium'
                                : 'border-brand-sand/40 text-brand-sand'
                            }`}
                          >
                            <option value="unlearned">不熟</option>
                            <option value="learning">學習中</option>
                            <option value="mastered">已學會</option>
                          </select>
                        </td>

                        {/* Quick action buttons */}
                        <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-1.5">
                            <button
                              id={`speak-btn-${item.id}`}
                              onClick={() => speakWord(item.word)}
                              className="p-1 rounded text-brand-medium hover:bg-brand-soft transition-colors"
                              title="發音"
                            >
                              <Volume2 size={13} />
                            </button>
                            
                            {item.custom ? (
                              <button
                                id={`delete-btn-${item.id}`}
                                onClick={(e) => deleteCustomWord(item.id, e)}
                                className="p-1 rounded text-brand-sand hover:text-brand-dark transition-colors"
                                title="刪除字卡"
                              >
                                <Trash2 size={13} />
                              </button>
                            ) : (
                              <button
                                onClick={() => toggleRowExpand(item.id)}
                                className="p-1 rounded text-brand-sand hover:text-brand-dark transition-colors"
                                title="展開例句"
                              >
                                {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Example Row */}
                      {isExpanded && (
                        <tr id={`vocab-expand-row-${item.id}`} className="bg-brand-mist/40 shadow-inner">
                          <td colSpan={7} className="p-4 border-l-2 border-brand-medium">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Left column: Example */}
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-semibold text-brand-medium uppercase tracking-wider">實用例句</span>
                                  <button
                                    onClick={() => speakWord(item.example)}
                                    className="p-1 rounded hover:bg-brand-soft text-brand-medium transition-colors"
                                    title="聆聽例句朗讀"
                                  >
                                    <Volume2 size={11} />
                                  </button>
                                </div>
                                <p className="text-xs font-serif leading-relaxed text-brand-dark font-medium">
                                  {item.example}
                                </p>
                                <p className="text-xs text-brand-medium/90">
                                  {item.exampleTranslation}
                                </p>
                              </div>

                              {/* Right column: Extra details/Notes */}
                              <div className="space-y-1.5 border-t md:border-t-0 md:border-l border-brand-sand/30 pt-3 md:pt-0 md:pl-4 flex flex-col justify-between">
                                <div>
                                  <span className="text-[10px] font-semibold text-brand-sand uppercase tracking-wider block">自訂筆記 &amp; 補充</span>
                                  {item.notes ? (
                                    <p className="text-xs text-brand-dark/90 italic bg-brand-soft/20 p-2 rounded border border-brand-sand/10">
                                      {item.notes}
                                    </p>
                                  ) : (
                                    <p className="text-xs text-brand-sand font-light">
                                      尚無筆記。您可以在字卡學習面版 (Deck Mode) 為該單字加上自訂聯想或造句。
                                    </p>
                                  )}
                                </div>
                                <div className="flex justify-between items-center text-[10px] text-brand-sand pt-2 border-t border-brand-soft/50">
                                  <span>學術難度: Level {item.level}</span>
                                  <span>ID: {item.id}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-brand-soft/30 border-t border-brand-sand/20 flex justify-between items-center text-[10px] text-brand-sand">
            <span>找到 {filteredWords.length} 個符合條件的單字</span>
            <span>點擊整列可以展開或收合詳細例句</span>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-brand-card rounded-2xl border border-brand-sand/40 max-w-md mx-auto px-6">
          <HelpCircle size={40} className="mx-auto text-brand-sand mb-4" />
          <h3 className="text-lg font-serif font-semibold text-brand-dark mb-1">沒找到符合的單字</h3>
          <p className="text-xs text-brand-sand leading-relaxed max-w-xs mx-auto">
            沒有任何字彙與您的篩選條件 &ldquo;{searchQuery}&rdquo; 相配。請調整搜尋關鍵字或調整篩選器。
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <button
              onClick={() => {
                setSearchQuery('');
                setLevelFilter('all');
                setPosFilter('all');
                setStatusFilter('all');
              }}
              className="px-3.5 py-1.5 text-xs text-brand-medium border border-brand-sand bg-brand-card rounded hover:bg-brand-soft font-medium transition-colors"
            >
              清除所有篩選
            </button>
            <button
              onClick={() => setActiveMode('custom')}
              className="px-3.5 py-1.5 text-xs text-brand-card bg-brand-medium rounded hover:opacity-90 font-medium transition-all"
            >
              新增自訂單字
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
