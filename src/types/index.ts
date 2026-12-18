export type TabId = 'dashboard' | 'accent' | 'vocab' | 'dictionary' | 'practice';

export interface PhonemeExample {
  word: string;
  ipa: string;
  naturalRespelling: string;
  tip: string;
  sentence: string;
}

export interface MinimalPair {
  wordA: string;
  ipaA: string;
  wordB: string;
  ipaB: string;
  contrastNote: string;
}

export interface AccentLesson {
  id: string;
  unitNumber: number;
  title: string;
  subtitle: string;
  level: 'Beginner' | 'Core' | 'Fluency';
  durationMin: number;
  keySymbols: string[];
  whyItMatters: string;
  mouthMechanics: {
    tongue: string;
    lipsAndJaw: string;
    airflow: string;
    indianSpeakerTip: string;
  };
  rules: string[];
  examples: PhonemeExample[];
  minimalPairs: MinimalPair[];
  shadowingDrills: {
    phrase: string;
    connectedGuide: string;
    focus: string;
  }[];
}

export type VocabStatus = 'new' | 'learning' | 'mastered';

export interface VocabItem {
  id: string;
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaning: string;
  americanUsageNote: string;
  example: string;
  synonyms: string[];
  category: 'Daily Essentials' | 'Work & Tech' | 'Natural Phrasals' | 'Nuance & Tone' | 'Custom Saved';
  dayNumber: number;
}

export interface VocabProgress {
  status: VocabStatus;
  ease: number;
  intervalDays: number;
  reps: number;
  nextReviewAt: number;
  lastReviewedAt?: number;
}

export interface DictionaryPhonetic {
  text?: string;
  audio?: string;
  sourceUrl?: string;
}

export interface DictionaryDefinition {
  definition: string;
  example?: string;
  synonyms: string[];
  antonyms: string[];
}

export interface DictionaryMeaning {
  partOfSpeech: string;
  definitions: DictionaryDefinition[];
  synonyms: string[];
  antonyms: string[];
}

export interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics: DictionaryPhonetic[];
  meanings: DictionaryMeaning[];
  sourceUrls?: string[];
  fetchedAt: number;
}

export interface UserStats {
  xp: number;
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  dailyGoalWords: number;
  todayWordsReviewed: number;
  todayLessonsDone: number;
  completedLessons: string[];
  shadowingCompleted: number;
  searchHistory: string[];
}
