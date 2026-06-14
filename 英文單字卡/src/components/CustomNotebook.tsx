/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { VocabItem } from '../types';
import { PlusCircle, Download, Upload, Trash2, FileText, HelpCircle, Check, AlertTriangle } from 'lucide-react';

interface CustomNotebookProps {
  vocabList: VocabItem[];
  setVocabList: React.Dispatch<React.SetStateAction<VocabItem[]>>;
  resetToDefault: () => void;
}

export default function CustomNotebook({ vocabList, setVocabList, resetToDefault }: CustomNotebookProps) {
  // Manual word states
  const [word, setWord] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [pos, setPos] = useState('n.');
  const [translation, setTranslation] = useState('');
  const [example, setExample] = useState('');
  const [exampleTranslation, setExampleTranslation] = useState('');
  const [level, setLevel] = useState<number>(1);
  const [successMsg, setSuccessMsg] = useState('');

  // Bulk import states
  const [bulkText, setBulkText] = useState('');
  const [bulkImportReport, setBulkImportReport] = useState('');

  // Individual Form Submit
  const handleAddWord = (e: React.FormEvent) => {
    e.preventDefault();

    if (!word.trim() || !translation.trim()) {
      alert('請務必填寫「單字」與「中文翻譯」！');
      return;
    }

    const trimmedWord = word.trim();
    
    // Check duplication
    const isDuplicate = vocabList.some(item => item.word.toLowerCase() === trimmedWord.toLowerCase());
    if (isDuplicate) {
      if (!confirm(`「${trimmedWord}」已存在於您的單字庫中。您確定要重複新增嗎？`)) {
        return;
      }
    }

    const newWord: VocabItem = {
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      word: trimmedWord,
      phonetic: phonetic.trim() || `/ ${trimmedWord} /`,
      pos: pos,
      translation: translation.trim(),
      example: example.trim() || `The student wrote down the word '${trimmedWord}' in the notebook.`,
      exampleTranslation: exampleTranslation.trim() || `學生在筆記本中寫下了「${trimmedWord}」這個單字。`,
      level: level,
      status: 'unlearned',
      bookmarked: false,
      custom: true
    };

    setVocabList(prev => [newWord, ...prev]);
    setSuccessMsg(`成功新增單字：${trimmedWord}！`);
    
    // Reset inputs
    setWord('');
    setPhonetic('');
    setTranslation('');
    setExample('');
    setExampleTranslation('');
    
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Smart Parser for Bulk Text Paste
  const handleBulkImport = () => {
    if (!bulkText.trim()) {
      alert('請先在下方貼上文字！');
      return;
    }

    const lines = bulkText.split('\n');
    const importedWords: VocabItem[] = [];
    let failedLinesCount = 0;

    lines.forEach((line) => {
      const cleanLine = line.trim();
      if (!cleanLine) return; // skip empty

      // Parse strategies. Supported:
      // Case A: word , pos , translation , example , translation  (comma separated)
      // Case B: word - translation
      // Case C: word translation (space separated or tab separated)
      
      let delimiters = [',', '，', ' - ', '\t'];
      let parts: string[] = [];
      
      for (const d of delimiters) {
        if (cleanLine.includes(d)) {
          parts = cleanLine.split(d).map(p => p.trim());
          break;
        }
      }

      // If no standard delimiters, look for space split
      if (parts.length < 2) {
        const regex = /^([a-zA-Z\s-]+)\s+(.+)$/;
        const match = cleanLine.match(regex);
        if (match) {
          parts = [match[1].trim(), match[2].trim()];
        }
      }

      if (parts.length >= 2) {
        const parsedWord = parts[0];
        const parsedTranslation = parts[1];
        
        importedWords.push({
          id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 5)}-bulk`,
          word: parsedWord,
          phonetic: `/ ${parsedWord} /`,
          pos: parts[2] || 'n.',
          translation: parsedTranslation,
          example: parts[3] || `We can learn the word '${parsedWord}' through study.`,
          exampleTranslation: parts[4] || `我們可以透過學習來認識「${parsedWord}」這個字。`,
          level: 4, // default to intermediate
          status: 'unlearned',
          bookmarked: false,
          custom: true
        });
      } else {
        failedLinesCount++;
      }
    });

    if (importedWords.length > 0) {
      setVocabList(prev => [...importedWords, ...prev]);
      setBulkImportReport(`成功匯入 ${importedWords.length} 個單字！${failedLinesCount > 0 ? `其中 ${failedLinesCount} 行格式不符故略過。` : ''}`);
      setBulkText('');
      setTimeout(() => setBulkImportReport(''), 6000);
    } else {
      alert('無法解析輸入文字。請確認每一行包含「英文單字 + 分隔符號（逗號/破折號/Tab） + 中文意思」！');
    }
  };

  // Export JSON backup download
  const handleExportBackup = () => {
    try {
      const dataStr = JSON.stringify(vocabList, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `CEEC_Vocabulary_Backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('備份匯出失敗，請重試。');
    }
  };

  // Import JSON backup reader
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json) && json.length > 0 && 'word' in json[0] && 'translation' in json[0]) {
          if (confirm(`這將會合併匯入共 ${json.length} 個單字，是否確認？`)) {
            // merge and avoid absolute ID duplication
            setVocabList(prev => {
              const prevMap = new Map(prev.map(item => [item.word.toLowerCase(), item]));
              json.forEach((item: VocabItem) => {
                prevMap.set(item.word.toLowerCase(), {
                  ...item,
                  id: item.id.startsWith('custom') ? item.id : `custom-${Date.now()}-${Math.random()}`
                });
              });
              return Array.from(prevMap.values());
            });
            alert('匯入與進度復原完成！');
          }
        } else {
          alert('匯入格式不正確，此檔案並非合法的單字與進度備份。');
        }
      } catch (err) {
        alert('檔案讀取解析失敗，請確保選取正確的備份 JSON 檔案。');
      }
    };
    reader.readAsText(file);
  };

  const handleClearAllCustom = () => {
    if (confirm('您確定要刪除所有您「自行新增」的單字字卡嗎？（預設的 CEEC 單字將會被保留）')) {
      setVocabList(prev => prev.filter(item => !item.custom));
      alert('所有自定字彙已清除！');
    }
  };

  return (
    <div id="custom-notebook-container" className="max-w-4xl mx-auto py-2 px-1 fade-in space-y-8">
      
      {/* Overview Intro text */}
      <div className="bg-brand-card p-5 border border-brand-sand/55 rounded-2xl flex flex-col md:flex-row gap-5 items-center justify-between">
        <div className="space-y-1.5 text-center md:text-left">
          <h3 className="text-sm font-semibold tracking-wider font-serif uppercase text-brand-medium">自訂字彙集與備份治理</h3>
          <p className="text-xs text-brand-sand leading-relaxed max-w-xl">
            此工具能讓您建置獨有的客製化學測/指考題庫。您可以手動新增生字、大量貼上從 <a href="https://www.ceec.edu.tw/SourceUse/ce37/5.pdf" target="_blank" rel="noopener noreferrer" className="underline text-brand-medium font-medium hover:opacity-80">CEEC 7000 字彙 PDF 網頁</a> 複製的英文，甚至隨時為整部學習進度和心得做完整 JSON 備份。
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            id="btn-export-backup"
            onClick={handleExportBackup}
            className="px-3 py-1.5 text-xs text-brand-medium border border-brand-sand bg-brand-card hover:bg-brand-soft rounded-lg transition-colors flex items-center gap-1 font-medium cursor-pointer"
            title="將我的單字清冊和熟悉進度下載成一個JSON檔案"
          >
            <Download size={13} />
            匯出學習備份
          </button>
          <label className="px-3 py-1.5 text-xs text-brand-medium border border-brand-sand bg-brand-card hover:bg-brand-soft rounded-lg transition-colors flex items-center gap-1 font-medium cursor-pointer">
            <Upload size={13} />
            匯入學習備份
            <input 
              id="file-import-backup"
              type="file" 
              accept=".json" 
              onChange={handleImportBackup} 
              className="hidden" 
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Manual Input Form */}
        <div className="bg-brand-card border border-brand-sand/45 rounded-2xl p-5 sm:p-6 space-y-4">
          <h4 className="text-xs font-bold tracking-wider uppercase text-brand-medium flex items-center gap-1.5 border-b border-brand-soft pb-2.5">
            <PlusCircle size={15} />
            手動新增單個字卡 (Manual Add)
          </h4>

          {successMsg && (
            <div className="p-2.5 bg-brand-soft text-brand-medium text-xs font-medium rounded border border-brand-sand/30 flex items-center gap-1.5 fade-in">
              <Check size={14} /> {successMsg}
            </div>
          )}

          <form onSubmit={handleAddWord} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-brand-sand font-medium mb-1">英文單字 Word *</label>
                <input
                  id="input-vocab-word"
                  type="text"
                  required
                  placeholder="例如: chronicle"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/65 rounded bg-brand-card text-brand-dark focus:outline-none focus:border-brand-medium font-serif"
                />
              </div>
              <div>
                <label className="block text-brand-sand font-medium mb-1">音標 Phonetic</label>
                <input
                  id="input-vocab-phonetic"
                  type="text"
                  placeholder="例如: /ˈkrɑːnɪkl/"
                  value={phonetic}
                  onChange={(e) => setPhonetic(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/65 rounded bg-brand-card text-brand-dark focus:outline-none focus:border-brand-medium font-serif"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-brand-sand font-medium mb-1">中文翻譯 Definition *</label>
                <input
                  id="input-vocab-translation"
                  type="text"
                  required
                  placeholder="例如: 載入史冊、編年史"
                  value={translation}
                  onChange={(e) => setTranslation(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/65 rounded bg-brand-card text-brand-dark focus:outline-none focus:border-brand-medium-heavy"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label className="block text-brand-sand font-medium mb-1">詞性 PoS</label>
                  <select
                    id="select-vocab-pos"
                    value={pos}
                    onChange={(e) => setPos(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/65 rounded bg-brand-card text-brand-dark focus:outline-none focus:border-brand-medium"
                  >
                    <option value="v.">動詞 v.</option>
                    <option value="n.">名詞 n.</option>
                    <option value="adj.">形容詞 adj.</option>
                    <option value="adv.">副詞 adv.</option>
                    <option value="prep.">介系詞 prep.</option>
                    <option value="conj.">連接詞 conj.</option>
                  </select>
                </div>
                <div>
                  <label className="block text-brand-sand font-medium mb-1">級別 Level</label>
                  <select
                    id="select-vocab-level"
                    value={level}
                    onChange={(e) => setLevel(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/65 rounded bg-brand-card text-brand-dark focus:outline-none focus:border-brand-medium"
                  >
                    <option value="1">L1 Basic</option>
                    <option value="2">L2 Primary</option>
                    <option value="3">L3 Interm.</option>
                    <option value="4">L4 High</option>
                    <option value="5">L5 Adv.</option>
                    <option value="6">L6 Challenge</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-brand-sand font-medium mb-1">英文例句 Example Sentence</label>
              <textarea
                id="input-vocab-example"
                rows={2}
                placeholder="例如: They compiled a chronicle of local architectural secrets."
                value={example}
                onChange={(e) => setExample(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/65 rounded bg-brand-card text-brand-dark focus:outline-none focus:border-brand-medium font-serif"
              />
            </div>

            <div>
              <label className="block text-brand-sand font-medium mb-1">例句中文翻譯 Example Translation</label>
              <textarea
                id="input-vocab-example-trans"
                rows={2}
                placeholder="例如: 他們對在地的建築秘密編制了一部編年日誌。"
                value={exampleTranslation}
                onChange={(e) => setExampleTranslation(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-brand-sand/65 rounded bg-brand-card text-brand-dark focus:outline-none focus:border-brand-medium"
              />
            </div>

            <button
              id="btn-save-vocab"
              type="submit"
              className="w-full py-2 text-xs font-semibold text-brand-card bg-brand-dark hover:opacity-90 transition-all rounded shadow cursor-pointer text-center"
            >
              登錄單字
            </button>
          </form>
        </div>

        {/* Copy-Paste Bulk Text Parser */}
        <div className="bg-brand-card border border-brand-sand/45 rounded-2xl p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold tracking-wider uppercase text-brand-medium flex items-center gap-1.5 border-b border-brand-soft pb-2.5">
              <FileText size={15} />
              文字巨量剖析與匯入 (Bulk Text Import)
            </h4>

            {bulkImportReport && (
              <div className="p-2.5 my-2 bg-brand-soft text-brand-medium text-xs font-medium rounded border border-brand-sand/30 flex items-center gap-1.5 fade-in">
                <Check size={14} /> {bulkImportReport}
              </div>
            )}

            <div className="text-xs space-y-3 pt-2">
              <p className="text-brand-sand leading-relaxed">
                將大批單字貼在下方。格式可以為：每一行一個英文，並用<strong>逗號( , )</strong>、<strong>破折號( - )</strong>或 <strong>Tab鍵</strong> 隔開對應的中譯、例句等：
              </p>
              <div className="bg-brand-mist/90 p-2.5 border border-brand-sand/20 rounded font-mono text-[9px] text-brand-medium/90 shadow-inner">
                aesthetic , 美學的、審美的<br />
                ephemeral , 短暫的、曇花一現的<br />
                quintessence , 典範 (or word - translation format)
              </div>
              
              <textarea
                id="input-bulk-text"
                rows={6}
                placeholder="在此貼上文字..."
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                className="w-full p-2.5 border border-brand-sand/65 rounded-lg bg-brand-card focus:outline-none focus:border-brand-medium text-xs text-brand-dark font-sans"
              />
            </div>
          </div>

          <button
            id="btn-import-bulk"
            onClick={handleBulkImport}
            className="w-full py-2 text-xs font-semibold text-brand-card bg-brand-medium hover:opacity-90 transition-all rounded shadow cursor-pointer text-center mt-3"
          >
            剖析並大量登入
          </button>
        </div>
      </div>

      {/* Danger Zone Controls */}
      <div className="bg-brand-card border border-brand-sand/40 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
        <div className="space-y-1 text-center sm:text-left">
          <span className="font-semibold text-orange-900 flex items-center gap-1 justify-center sm:justify-start">
            <AlertTriangle size={14} />
            重置管理
          </span>
          <p className="text-brand-sand leading-normal max-w-sm">
            您可以隨時還原至出廠設定，這將會清除您自行新增的所有字卡與歷史記錄。
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            id="btn-clear-custom"
            onClick={handleClearAllCustom}
            className="px-3.5 py-1.5 text-xs text-brand-sand hover:text-brand-dark border border-brand-sand/50 rounded hover:bg-brand-soft transition-colors font-medium cursor-pointer"
          >
            清除我的自訂字彙
          </button>
          <button
            id="btn-reset-factory"
            onClick={resetToDefault}
            className="px-3.5 py-1.5 text-xs text-brand-card bg-brand-medium hover:opacity-90 rounded transition-all font-semibold cursor-pointer"
          >
            完全還原出廠設定
          </button>
        </div>
      </div>
    </div>
  );
}
