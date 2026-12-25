import { MistakeItem, QuizHistoryEntry, UserProgress } from '../types/curriculum';
import { getTodayIso } from './tone';

const STORAGE_KEY = 'jalur_hanzi_progress_v1';
const UPDATED_AT_KEY = 'jalur_hanzi_updated_at_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  dailyGoalXp: 50,
  streakDays: 0,
  lastActiveDate: null,
  dailyXpLog: {},
  completedPathNodes: [],
  completedDays: [],
  masteredRadicals: [],
  bestDecodeScore: null,
  quizHistory: [],
  mistakes: [],
  hidePinyin: false,
  hideIndo: false,
  activeReviewDay: 1,
  flashcardStrength: {},
  readingProgress: {},
  forgottenWords: [],
  masteredVocab: [],
  vocabSrs: {},
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      dailyXpLog: parsed.dailyXpLog ?? {},
      completedPathNodes: parsed.completedPathNodes ?? [],
      completedDays: parsed.completedDays ?? [],
      masteredRadicals: parsed.masteredRadicals ?? [],
      quizHistory: parsed.quizHistory ?? [],
      mistakes: parsed.mistakes ?? [],
      flashcardStrength: parsed.flashcardStrength ?? {},
      hideIndo: parsed.hideIndo ?? false,
      readingProgress: parsed.readingProgress ?? {},
      forgottenWords: parsed.forgottenWords ?? [],
      masteredVocab: parsed.masteredVocab ?? [],
      vocabSrs: parsed.vocabSrs ?? {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function loadLocalUpdatedAtMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(UPDATED_AT_KEY);
    if (!raw) return 0;
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : 0;
  } catch {
    return 0;
  }
}

export function saveLocalUpdatedAtMs(ms: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UPDATED_AT_KEY, String(Math.floor(ms)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveProgress(progress: UserProgress, updatedAtMs?: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    saveLocalUpdatedAtMs(updatedAtMs ?? Date.now());
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgressStorage(): UserProgress {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(UPDATED_AT_KEY);
  }
  return { ...DEFAULT_PROGRESS };
}

function daysBetweenIso(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00`);
  const db = new Date(`${b}T00:00:00`);
  const diff = db.getTime() - da.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function applyXpAndStreak(prev: UserProgress, earnedXp: number): UserProgress {
  const today = getTodayIso();
  const prevLog = prev.dailyXpLog[today] ?? 0;
  let nextStreak = prev.streakDays;

  if (!prev.lastActiveDate) {
    nextStreak = 1;
  } else {
    const diff = daysBetweenIso(prev.lastActiveDate, today);
    if (diff === 1) {
      nextStreak = Math.max(1, prev.streakDays + 1);
    } else if (diff > 1) {
      nextStreak = 1;
    } else if (nextStreak === 0) {
      nextStreak = 1;
    }
  }

  return {
    ...prev,
    xp: prev.xp + earnedXp,
    streakDays: nextStreak,
    lastActiveDate: today,
    dailyXpLog: {
      ...prev.dailyXpLog,
      [today]: prevLog + earnedXp,
    },
  };
}

export function recordQuizResult(
  prev: UserProgress,
  entry: Omit<QuizHistoryEntry, 'id' | 'date' | 'timestamp'>,
  newMistakes: Omit<MistakeItem, 'addedAt'>[],
  correctMetaKeys: string[],
  clearedMistakeIds: string[] = []
): UserProgress {
  const today = getTodayIso();
  const withXp = applyXpAndStreak(prev, entry.xpEarned);

  const historyEntry: QuizHistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: today,
    timestamp: Date.now(),
  };

  // Merge mastered radicals
  const radicalSet = new Set(prev.masteredRadicals);
  for (const key of correctMetaKeys) {
    if (key.startsWith('r-')) {
      radicalSet.add(key);
    }
  }

  // Merge mistakes (deduplicate by id)
  const mistakeMap = new Map<string, MistakeItem>();
  for (const m of prev.mistakes) {
    if (!clearedMistakeIds.includes(m.id)) {
      mistakeMap.set(m.id, m);
    }
  }
  for (const m of newMistakes) {
    mistakeMap.set(m.id, { ...m, addedAt: Date.now() });
  }

  return {
    ...withXp,
    masteredRadicals: Array.from(radicalSet),
    quizHistory: [historyEntry, ...prev.quizHistory].slice(0, 40),
    mistakes: Array.from(mistakeMap.values()).slice(0, 60),
  };
}

export function getNextUncompletedDay(completedDays: number[]): number {
  for (let d = 1; d <= 60; d++) {
    if (!completedDays.includes(d)) return d;
  }
  return 60;
}
