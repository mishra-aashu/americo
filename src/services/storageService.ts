import { DEFAULT_VOCAB_BANK } from '../data/vocabBank';
import { UserStats, VocabItem, VocabProgress } from '../types';

const STATS_KEY = 'americo_user_stats_v1';
const VOCAB_KEY = 'americo_custom_vocab_v1';
const PROGRESS_KEY = 'americo_vocab_progress_v1';

export function getTodayDateStr(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function loadUserStats(): UserStats {
  const today = getTodayDateStr();
  const fallback: UserStats = {
    xp: 0,
    streak: 1,
    lastActiveDate: today,
    dailyGoalWords: 5,
    todayWordsReviewed: 0,
    todayLessonsDone: 0,
    completedLessons: [],
    shadowingCompleted: 0,
    searchHistory: ['water', 'comfortable', 'schedule', 'subtle']
  };

  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as UserStats;
    if (parsed.lastActiveDate !== today) {
      const yesterday = getYesterdayDateStr();
      return {
        ...fallback,
        ...parsed,
        streak: parsed.lastActiveDate === yesterday ? parsed.streak + 1 : 1,
        lastActiveDate: today,
        todayWordsReviewed: 0,
        todayLessonsDone: 0
      };
    }
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function saveUserStats(stats: UserStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

export function loadCustomVocab(): VocabItem[] {
  try {
    const raw = localStorage.getItem(VOCAB_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as VocabItem[];
  } catch {
    return [];
  }
}

export function saveCustomVocab(items: VocabItem[]): void {
  try {
    localStorage.setItem(VOCAB_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function getAllVocab(customItems: VocabItem[]): VocabItem[] {
  return [...customItems, ...DEFAULT_VOCAB_BANK];
}

export function loadVocabProgress(): Record<string, VocabProgress> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, VocabProgress>;
  } catch {
    return {};
  }
}

export function saveVocabProgress(progress: Record<string, VocabProgress>): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}

export type ReviewGrade = 'again' | 'good' | 'easy';

export function calculateNextReview(
  prev: VocabProgress | undefined,
  grade: ReviewGrade
): VocabProgress {
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const current: VocabProgress = prev ?? {
    status: 'new',
    ease: 2.5,
    intervalDays: 0,
    reps: 0,
    nextReviewAt: now
  };

  if (grade === 'again') {
    return {
      status: 'learning',
      ease: Math.max(1.3, current.ease - 0.2),
      intervalDays: 0,
      reps: 0,
      nextReviewAt: now + 10 * 60 * 1000, // 10 minutes
      lastReviewedAt: now
    };
  }

  const nextReps = current.reps + 1;
  let nextInterval = 1;
  if (nextReps === 1) {
    nextInterval = grade === 'easy' ? 3 : 1;
  } else if (nextReps === 2) {
    nextInterval = grade === 'easy' ? 6 : 3;
  } else {
    nextInterval = Math.round(current.intervalDays * (grade === 'easy' ? current.ease * 1.3 : current.ease));
  }

  const nextEase =
    grade === 'easy' ? Math.min(3.0, current.ease + 0.15) : current.ease;

  return {
    status: nextInterval >= 6 || nextReps >= 3 ? 'mastered' : 'learning',
    ease: nextEase,
    intervalDays: nextInterval,
    reps: nextReps,
    nextReviewAt: now + nextInterval * DAY,
    lastReviewedAt: now
  };
}
