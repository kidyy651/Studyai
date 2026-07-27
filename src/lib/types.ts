// Shared types used by both the NLP engine (server) and the UI (client).

export interface Stats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
}

export interface KeywordItem {
  word: string;
  count: number;
  weight: number; // 0..1
  definition: string;
}

export interface KeyPoints {
  concepts: string[];
  definitions: string[];
  facts: string[];
  dates: string[];
  names: string[];
  formulas: string[];
}

export interface QuizMCQ {
  type: "mcq";
  question: string;
  options: string[];
  answerIndex: number;
}
export interface QuizTF {
  type: "tf";
  question: string;
  answer: boolean;
}
export interface QuizFill {
  type: "fill";
  question: string;
  answer: string;
}
export interface QuizShort {
  type: "short";
  question: string;
  answer: string;
}
export interface QuizLong {
  type: "long";
  question: string;
  answer: string;
}
export type QuizItem = QuizMCQ | QuizTF | QuizFill | QuizShort | QuizLong;

export interface Flashcard {
  front: string;
  back: string;
}

export interface DifficultyResult {
  level: "Easy" | "Medium" | "Hard";
  score: number; // 0..100
  estimatedStudyTime: string;
  confidence: number; // 0..100
}

export interface Summaries {
  short: string;
  medium: string;
  detailed: string;
  easy: string;
}

export interface Analysis {
  stats: Stats;
  summaries: Summaries;
  keyPoints: KeyPoints;
  keywords: KeywordItem[];
  quiz: QuizItem[];
  flashcards: Flashcard[];
  difficulty: DifficultyResult;
}

export interface HistoryItem extends Analysis {
  id: number;
  title: string;
  originalText: string;
  isFavorite: boolean;
  createdAt: string;
}
