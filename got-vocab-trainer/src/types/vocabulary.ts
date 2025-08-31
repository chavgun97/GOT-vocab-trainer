export interface VocabularyItem {
  id: string;
  word: string;
  definition: string;
  example?: string;
  episodeId?: string;
  theme?: string;
  frequency: number;
  difficulty: 'easy' | 'medium' | 'hard';
  createdAt: Date;
  updatedAt: Date;
}

export interface StudyProgress {
  itemId: string;
  easeFactor: number; // SM-2 algorithm ease factor (1.3 - 2.5)
  interval: number; // Days until next review
  repetitions: number; // Number of successful repetitions
  lastReviewed: Date;
  nextReview: Date;
  stage: 'new' | 'learning' | 'review' | 'mastered';
}

export interface StudySession {
  id: string;
  startedAt: Date;
  completedAt?: Date;
  totalCards: number;
  completedCards: number;
  correctAnswers: number;
  averageResponseTime: number;
}

export interface Deck {
  id: string;
  name: string;
  description?: string;
  items: VocabularyItem[];
  progress: StudyProgress[];
  sessions: StudySession[];
  createdAt: Date;
  updatedAt: Date;
  settings: {
    cardsPerSession: number;
    reviewMode: 'all' | 'due' | 'new';
    shuffleCards: boolean;
  };
}

export type DeckGenerationMode = 'frequency' | 'episodes' | 'themes';

export interface EpisodeData {
  id: string;
  title: string;
  season: number;
  episode: number;
  subtitles?: string;
}

export interface ThemeData {
  id: string;
  name: string;
  description: string;
  vocabulary: string[];
}