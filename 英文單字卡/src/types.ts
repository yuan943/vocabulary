/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VocabItem {
  id: string;
  word: string;
  phonetic: string;
  pos: string;
  translation: string;
  example: string;
  exampleTranslation: string;
  level: number; // 1 - 6
  status: 'unlearned' | 'learning' | 'mastered';
  bookmarked: boolean;
  notes?: string;
  custom?: boolean;
}

export type StudyMode = 'deck' | 'list' | 'quiz' | 'custom' | 'progress';

export interface QuizQuestion {
  id: string;
  wordItem: VocabItem;
  questionText: string;
  options: string[];
  correctAnswer: string;
  type: 'choice' | 'spelling';
}

export interface UserStats {
  levelStats: {
    [key: number]: {
      total: number;
      learning: number;
      mastered: number;
    }
  };
  totalWords: number;
  totalMastered: number;
  totalLearning: number;
}
