import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  BookText,
  Cloud,
  Compass,
  Dumbbell,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { auth } from './firebase';
import {
  CloudProgressSnapshot,
  deleteCloudProgress,
  fetchCloudProgress,
  saveCloudProgress,
  syncUserPrivateProfile,
} from './utils/cloudSync';
import { AudioRate, getAudioRate, onAudioNotice, setAudioRate } from './utils/audioPrefs';
import { ALL_SUB_CHAPTERS, LEARNING_PATH_NODES } from './data/part1';
import {
  AppView,
  ForgottenWordItem,
  MistakeItem,
  QuizCategory,
  QuizQuestion,
  ReadingProgressItem,
  ReadingSrsRating,
  SubChapter,
  UserProgress,
} from './types/curriculum';
import {
  buildDayBatchQuiz,
  buildFormationsQuiz,
  buildLayoutsQuiz,
  buildLookalikesQuiz,
  buildMistakesQuiz,
  buildPolyphonesQuiz,
  buildRadicalsQuiz,
  buildSentencesQuiz,
  buildSoundFamiliesQuiz,
  buildSubChapterLesson,
} from './utils/quizBuilder';
import {
  applyXpAndStreak,
  loadLocalUpdatedAtMs,
  loadProgress,
  recordQuizResult,
  resetProgressStorage,
  saveLocalUpdatedAtMs,
  saveProgress,
} from './utils/storage';
import { applyReadingSrsRating, applyVocabSrsRating } from './utils/readingSrs';
import { getTodayIso } from './utils/tone';
import { DecodeExamModal } from './components/DecodeExamModal';
import { FlashcardDeck, FlashcardItem } from './components/FlashcardDeck';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { GmailLoginMenu, SyncState } from './components/GmailLoginMenu';
import { LearningPathView } from './components/LearningPathView';
import { LessonPlayer } from './components/LessonPlayer';
import { ProgressView } from './components/ProgressView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { QuizHubView } from './components/QuizHubView';
import { ReadingPracticeView } from './components/ReadingPracticeView';
import { ReferenceLibraryView } from './components/ReferenceLibraryView';

function progressWeight(p: UserProgress): number {
  return (
    p.xp * 10 +
    p.completedPathNodes.length +
    p.completedDays.length +
    Object.keys(p.readingProgress).length +
    Object.keys(p.vocabSrs).length
  );
}

function summarizeProgressForDiff(p: UserProgress): string {
  return `${p.xp} XP · ${p.completedPathNodes.length} sub-bab B1 · ${p.completedDays.length} hari B2 · ${Object.keys(p.readingProgress).length} bacaan`;
}

interface ActiveSession {
  title: string;
  category: QuizCategory;
  questions: QuizQuestion[];
  xpPerCorrect: number;
  bonusXp: number;
  pathNodeId?: string;
}

interface ActiveFlashcards {
  title: string;
  cards: FlashcardItem[];
}

export default function App() {
  const [view, setView] = useState<AppView>('jalur');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [showDecodeExam, setShowDecodeExam] = useState(false);
  const [activeFlashcards, setActiveFlashcards] = useState<ActiveFlashcards | null>(null);
  const [selectedReadingTextId, setSelectedReadingTextId] = useState<string | undefined>(undefined);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [syncConflict, setSyncConflict] = useState<{
    uid: string;
    local: UserProgress;
    localUpdatedAtMs: number;
    cloud: CloudProgressSnapshot;
  } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [audioRate, setAudioRateState] = useState<AudioRate>(() => getAudioRate());
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const hydratedUidRef = useRef<string | null>(null);
  const skipNextUploadRef = useRef(false);
  const progressRef = useRef(progress);

  useEffect(() => {
    progressRef.current = progress;
    if (skipNextUploadRef.current) {
      saveProgress(progress, loadLocalUpdatedAtMs() || Date.now());
      return;
    }
    saveProgress(progress);
  }, [progress]);

  // Keyboard shortcut Ctrl+K / Cmd+K for global search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Subscribe to missing zh-CN voice audio notices
  useEffect(() => {
    let hideTimer: number | undefined;
    const unsub = onAudioNotice((msg) => {
      setAudioNotice(msg);
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setAudioNotice(null), 5500);
    });
    return () => {
      unsub();
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, []);

  const handleToggleAudioRate = () => {
    const next: AudioRate = audioRate === 0.75 ? 1 : 0.75;
    setAudioRate(next);
    setAudioRateState(next);
  };

  // Auth readiness & initial cloud sync on Gmail sign-in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        hydratedUidRef.current = null;
        setSyncConflict(null);
        setSyncState('idle');
        setLastSyncedAt(null);
        return;
      }

      if (hydratedUidRef.current === nextUser.uid) return;
      setSyncState('syncing');
      try {
        await syncUserPrivateProfile(nextUser);
        const cloudSnap = await fetchCloudProgress(nextUser.uid);
        const local = progressRef.current;
        const localMs = loadLocalUpdatedAtMs();
        const localWeight = progressWeight(local);

        if (!cloudSnap) {
          await saveCloudProgress(nextUser.uid, local);
          hydratedUidRef.current = nextUser.uid;
          setSyncState('synced');
          setLastSyncedAt(new Date());
          return;
        }

        const cloudWeight = progressWeight(cloudSnap.progress);
        const differsSignificantly =
          localWeight > 0 &&
          cloudWeight > 0 &&
          (local.xp !== cloudSnap.progress.xp ||
            local.completedPathNodes.length !== cloudSnap.progress.completedPathNodes.length ||
            local.completedDays.length !== cloudSnap.progress.completedDays.length ||
            Object.keys(local.readingProgress).length !==
              Object.keys(cloudSnap.progress.readingProgress).length ||
            Object.keys(local.vocabSrs).length !==
              Object.keys(cloudSnap.progress.vocabSrs).length);

        if (differsSignificantly) {
          setSyncConflict({
            uid: nextUser.uid,
            local,
            localUpdatedAtMs: localMs,
            cloud: cloudSnap,
          });
          setSyncState('idle');
          return;
        }

        if (
          cloudWeight > localWeight ||
          (cloudWeight === localWeight && cloudSnap.updatedAtMs > localMs)
        ) {
          skipNextUploadRef.current = true;
          saveLocalUpdatedAtMs(cloudSnap.updatedAtMs || Date.now());
          setProgress(cloudSnap.progress);
        } else {
          await saveCloudProgress(nextUser.uid, local);
        }
        hydratedUidRef.current = nextUser.uid;
        setSyncState('synced');
        setLastSyncedAt(new Date());
      } catch {
        setSyncState('error');
      }
    });
    return unsubscribe;
  }, []);

  // Debounced cloud write when signed in and progress changes
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || hydratedUidRef.current !== uid) return;
    if (skipNextUploadRef.current) {
      skipNextUploadRef.current = false;
      return;
    }
    const timer = window.setTimeout(async () => {
      setSyncState('syncing');
      try {
        await saveCloudProgress(uid, progress);
        setSyncState('synced');
        setLastSyncedAt(new Date());
      } catch {
        setSyncState('error');
      }
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [authReady, uid, progress]);

  const handleManualSync = async () => {
    if (!user) return;
    setSyncState('syncing');
    try {
      await syncUserPrivateProfile(user);
      await saveCloudProgress(user.uid, progressRef.current);
      setSyncState('synced');
      setLastSyncedAt(new Date());
    } catch (err) {
      setSyncState('error');
      throw err;
    }
  };

  const handleResolveConflict = async (choice: 'cloud' | 'local') => {
    if (!syncConflict) return;
    const { uid: conflictUid, local, cloud } = syncConflict;
    setSyncConflict(null);
    setSyncState('syncing');
    try {
      if (choice === 'cloud') {
        skipNextUploadRef.current = true;
        saveLocalUpdatedAtMs(cloud.updatedAtMs || Date.now());
        setProgress(cloud.progress);
      } else {
        await saveCloudProgress(conflictUid, local);
      }
      hydratedUidRef.current = conflictUid;
      setSyncState('synced');
      setLastSyncedAt(new Date());
    } catch {
      setSyncState('error');
    }
  };

  const handleResetCloudAndLocal = async () => {
    if (!user) {
      setProgress(resetProgressStorage());
      return;
    }
    setSyncState('syncing');
    try {
      await deleteCloudProgress(user.uid);
      skipNextUploadRef.current = true;
      setProgress(resetProgressStorage());
      setSyncState('synced');
      setLastSyncedAt(new Date());
    } catch {
      setSyncState('error');
    }
  };

  const handleToggleHidePinyin = () => {
    setProgress((prev) => ({ ...prev, hidePinyin: !prev.hidePinyin }));
  };

  const handleToggleHideIndo = () => {
    setProgress((prev) => ({ ...prev, hideIndo: !prev.hideIndo }));
  };

  const handleUpdateReadingProgress = (
    textId: string,
    patch: Partial<ReadingProgressItem>
  ) => {
    setProgress((prev) => {
      const existing = prev.readingProgress[textId] ?? {};
      const markingReadNow = patch.read === true && !existing.read;
      const base = markingReadNow ? applyXpAndStreak(prev, 15) : prev;
      return {
        ...base,
        readingProgress: {
          ...base.readingProgress,
          [textId]: {
            ...existing,
            ...patch,
            ...(patch.read ? { lastReadDate: getTodayIso() } : {}),
          },
        },
      };
    });
  };

  const handleRateReadingText = (
    textId: string,
    rating: ReadingSrsRating,
    score: number,
    meta: {
      peekCount: number;
      hidePinyin: boolean;
      pinyinPeekCount: number;
      comprehensionCorrect?: number;
      comprehensionTotal?: number;
    }
  ) => {
    const todayIso = getTodayIso();
    const { updated, xpEarned } = applyReadingSrsRating(
      progress.readingProgress[textId],
      rating,
      score,
      meta.peekCount,
      todayIso,
      meta
    );
    setProgress((prev) => {
      const next = applyReadingSrsRating(
        prev.readingProgress[textId],
        rating,
        score,
        meta.peekCount,
        todayIso,
        meta
      );
      const withXp = applyXpAndStreak(prev, next.xpEarned);
      return {
        ...withXp,
        readingProgress: {
          ...withXp.readingProgress,
          [textId]: next.updated,
        },
      };
    });
    return {
      nextReviewDate: updated.nextReviewDate,
      intervalDays: updated.srsIntervalDays ?? 1,
      xpEarned,
      srsLevel: updated.srsLevel ?? 0,
    };
  };

  const handleAddForgottenWord = (
    item: Omit<ForgottenWordItem, 'id' | 'addedAt'>
  ) => {
    setProgress((prev) => ({
      ...prev,
      forgottenWords: [
        {
          ...item,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          addedAt: Date.now(),
        },
        ...prev.forgottenWords,
      ],
    }));
  };

  const handleRemoveForgottenWord = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      forgottenWords: prev.forgottenWords.filter((w) => w.id !== id),
    }));
  };

  const handleClearMistakes = () => {
    setProgress((prev) => ({
      ...prev,
      mistakes: [],
    }));
  };

  const handleRateVocab = (word: string, rating: ReadingSrsRating) => {
    const todayIso = getTodayIso();
    setProgress((prev) => {
      const next = applyVocabSrsRating(prev.vocabSrs[word], rating, todayIso);
      const withXp = applyXpAndStreak(prev, next.xpEarned);
      const masteredSet = new Set(withXp.masteredVocab);
      if (rating === 'good' || rating === 'easy') {
        masteredSet.add(word);
      } else if (rating === 'again') {
        masteredSet.delete(word);
      }
      return {
        ...withXp,
        masteredVocab: Array.from(masteredSet),
        vocabSrs: {
          ...withXp.vocabSrs,
          [word]: next.updated,
        },
      };
    });
  };

  const handleOpenReadingText = (textId: string) => {
    setSelectedReadingTextId(textId);
    setView('bacaan');
  };

  const handleStartSubChapter = (sub: SubChapter) => {
    if (sub.isDecodeExam) {
      setShowDecodeExam(true);
      return;
    }
    const parent = LEARNING_PATH_NODES.find((n) => n.id === sub.parentNodeId);
    const questions = buildSubChapterLesson(sub);
    const category: QuizCategory =
      parent?.kind === 'radicals'
        ? 'radicals'
        : parent?.kind === 'sounds'
        ? 'sounds'
        : parent?.kind === 'traps'
        ? sub.id === 'sub-5-2' || sub.id === 'sub-5-3'
          ? 'polyphones'
          : 'lookalikes'
        : parent?.kind === 'decode'
        ? 'decode'
        : 'layouts';

    setActiveSession({
      title: `${sub.code} · ${sub.title}`,
      category,
      questions,
      xpPerCorrect: 8,
      bonusXp: 15,
      pathNodeId: sub.id,
    });
  };

  const handleStartStandaloneQuiz = (category: QuizCategory) => {
    switch (category) {
      case 'radicals':
        setActiveSession({
          title: 'Kuis 40 Radikal Inti',
          category,
          questions: buildRadicalsQuiz(10),
          xpPerCorrect: 10,
          bonusXp: 15,
        });
        break;
      case 'layouts':
        setActiveSession({
          title: 'Kuis 12 Tata Letak',
          category,
          questions: buildLayoutsQuiz(10),
          xpPerCorrect: 10,
          bonusXp: 15,
        });
        break;
      case 'formations':
        setActiveSession({
          title: 'Kuis Pembentukan Karakter (Bab 3)',
          category,
          questions: buildFormationsQuiz(10),
          xpPerCorrect: 10,
          bonusXp: 15,
        });
        break;
      case 'sentences':
        setActiveSession({
          title: 'Kuis Pola Kata & Kalimat (Bab 6)',
          category,
          questions: buildSentencesQuiz(10),
          xpPerCorrect: 10,
          bonusXp: 15,
        });
        break;
      case 'sounds':
        setActiveSession({
          title: 'Kuis Keluarga Bunyi',
          category,
          questions: buildSoundFamiliesQuiz(10),
          xpPerCorrect: 10,
          bonusXp: 15,
        });
        break;
      case 'lookalikes':
        setActiveSession({
          title: 'Tantangan Karakter Mirip',
          category,
          questions: buildLookalikesQuiz(13),
          xpPerCorrect: 10,
          bonusXp: 20,
        });
        break;
      case 'polyphones':
        setActiveSession({
          title: 'Kuis 多音字 (Multi-Bacaan)',
          category,
          questions: buildPolyphonesQuiz(12),
          xpPerCorrect: 10,
          bonusXp: 20,
        });
        break;
      case 'mistakes':
        if (progress.mistakes.length === 0) return;
        setActiveSession({
          title: 'Latihan Bank Kesalahan',
          category,
          questions: buildMistakesQuiz(progress.mistakes),
          xpPerCorrect: 10,
          bonusXp: 15,
        });
        break;
      case 'decode':
        setShowDecodeExam(true);
        break;
      default:
        break;
    }
  };

  const handleStartDayQuiz = (day: number) => {
    setActiveSession({
      title: `Kuis Harian · Hari ${day}`,
      category: 'day-batch',
      questions: buildDayBatchQuiz(day),
      xpPerCorrect: 8,
      bonusXp: 20,
    });
  };

  const handleSessionComplete = (result: {
    category: QuizCategory;
    title: string;
    correct: number;
    total: number;
    xpEarned: number;
    mistakes: Omit<MistakeItem, 'addedAt'>[];
    correctMetaKeys: string[];
    clearedMistakeIds: string[];
  }) => {
    const nodeId = activeSession?.pathNodeId;
    setProgress((prev) => {
      const updated = recordQuizResult(
        prev,
        {
          category: result.category,
          title: result.title,
          correct: result.correct,
          total: result.total,
          xpEarned: result.xpEarned,
        },
        result.mistakes,
        result.correctMetaKeys,
        result.clearedMistakeIds
      );

      if (nodeId && !updated.completedPathNodes.includes(nodeId)) {
        return {
          ...updated,
          completedPathNodes: [...updated.completedPathNodes, nodeId],
        };
      }
      return updated;
    });
  };

  const handleFinishDecodeExam = (meaningScore: number, soundScore: number, total: number) => {
    const xpEarned = (meaningScore + soundScore) * 6 + (meaningScore >= 8 && soundScore >= 6 ? 40 : 15);
    setProgress((prev) => {
      const prevBest = prev.bestDecodeScore;
      const isBetter =
        !prevBest ||
        meaningScore + soundScore > prevBest.meaning + prevBest.sound;
      const passedAll = meaningScore >= 8 && soundScore >= 6;
      const withResult = recordQuizResult(
        prev,
        {
          category: 'decode',
          title: 'Ujian Dekode 10 Karakter',
          correct: meaningScore + soundScore,
          total: total * 2,
          xpEarned,
        },
        [],
        []
      );
      const completedNodes = new Set(withResult.completedPathNodes);
      if (passedAll) {
        completedNodes.add('sub-7-4');
        completedNodes.add('step-7-decode');
      }
      return {
        ...withResult,
        bestDecodeScore: isBetter ? { meaning: meaningScore, sound: soundScore, total } : prevBest,
        completedPathNodes: Array.from(completedNodes),
      };
    });
  };

  const handleToggleDayComplete = (day: number) => {
    setProgress((prev) => {
      const exists = prev.completedDays.includes(day);
      if (exists) {
        return {
          ...prev,
          completedDays: prev.completedDays.filter((d) => d !== day),
        };
      }
      const nextDays = [...prev.completedDays, day].sort((a, b) => a - b);
      const withXp = applyXpAndStreak(prev, 25);
      return {
        ...withXp,
        completedDays: nextDays,
        activeReviewDay: Math.max(prev.activeReviewDay, Math.min(60, day + 1)),
      };
    });
  };

  const handleRateFlashcard = (cardId: string, strength: 'strong' | 'review') => {
    setProgress((prev) => ({
      ...prev,
      flashcardStrength: {
        ...prev.flashcardStrength,
        [cardId]: strength,
      },
    }));
  };

  const handlePrimaryAction = () => {
    const nextSub = ALL_SUB_CHAPTERS.find(
      (s) => !progress.completedPathNodes.includes(s.id)
    );
    if (nextSub) {
      handleStartSubChapter(nextSub);
    } else {
      setView('kuis');
    }
  };

  const navItems: { id: AppView; label: string; icon: typeof Compass }[] = [
    { id: 'jalur', label: 'Jalur', icon: Compass },
    { id: 'bacaan', label: 'Bacaan', icon: BookText },
    { id: 'kuis', label: 'Kuis', icon: Dumbbell },
    { id: 'pustaka', label: 'Pustaka', icon: BookOpen },
    { id: 'progres', label: 'Progres', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col text-[#0F172A]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Clean single-line brand lockup */}
          <button
            type="button"
            onClick={() => setView('jalur')}
            className="font-display text-lg font-extrabold tracking-tight text-[#0F766E] flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0D9488] to-[#0284C7] text-white font-hanzi text-base font-bold flex items-center justify-center shadow-sm">
              字
            </span>
            Jalur Hanzi
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#0D9488] text-[#0F766E] font-bold'
                      : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Quick tools, Gmail account menu & primary action */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              title="Pencarian cepat (Ctrl+K)"
              aria-label="Buka pencarian cepat"
              className="p-2 text-[#475569] hover:text-[#0F766E] bg-[#F8FAFC] hover:bg-[#F0FDFA] border border-[#E2E8F0] rounded-xl transition-colors shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleAudioRate}
              title={`Kecepatan audio pelafalan: ${audioRate === 0.75 ? 'Lambat (0.75×)' : 'Normal (1×)'}`}
              aria-label="Ubah kecepatan audio"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-2 text-[11px] font-mono font-bold text-[#475569] hover:text-[#0F766E] bg-[#F8FAFC] hover:bg-[#F0FDFA] border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              {audioRate === 0.75 ? '0.75×' : '1×'}
            </button>
            <PWAInstallButton />
            <GmailLoginMenu
              user={user}
              authReady={authReady}
              syncState={syncState}
              lastSyncedAt={lastSyncedAt}
              onManualSync={handleManualSync}
            />
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="btn-tactile px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#0D9488] border-b-[3px] border-[#0F766E] rounded-xl hover:bg-[#0F766E] whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">Mulai Belajar</span>
              <span className="sm:hidden">Mulai</span>
            </button>
          </div>
        </div>
      </header>
      <OfflineIndicator />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 pb-24 md:pb-12">
        {view === 'jalur' && (
          <LearningPathView
            progress={progress}
            onToggleHidePinyin={handleToggleHidePinyin}
            onStartSubChapter={handleStartSubChapter}
            onToggleDayComplete={handleToggleDayComplete}
            onStartDayQuiz={handleStartDayQuiz}
            onOpenFlashcards={(title, cards) => setActiveFlashcards({ title, cards })}
            onRateVocab={handleRateVocab}
          />
        )}

        {view === 'bacaan' && (
          <ReadingPracticeView
            progress={progress}
            initialTextId={selectedReadingTextId}
            onToggleHidePinyin={handleToggleHidePinyin}
            onToggleHideIndo={handleToggleHideIndo}
            onUpdateReadingProgress={handleUpdateReadingProgress}
            onRateReadingText={handleRateReadingText}
            onAddForgottenWord={handleAddForgottenWord}
            onRateVocab={handleRateVocab}
          />
        )}

        {view === 'kuis' && (
          <QuizHubView
            progress={progress}
            onStartQuiz={handleStartStandaloneQuiz}
            onStartDayQuiz={handleStartDayQuiz}
            onStartDecodeExam={() => setShowDecodeExam(true)}
            onOpenFlashcards={(title, cards) => setActiveFlashcards({ title, cards })}
            onRateVocab={handleRateVocab}
            onOpenReadingText={handleOpenReadingText}
            onRemoveForgottenWord={handleRemoveForgottenWord}
            onClearMistakes={handleClearMistakes}
          />
        )}

        {view === 'pustaka' && (
          <ReferenceLibraryView
            progress={progress}
            onToggleHidePinyin={handleToggleHidePinyin}
          />
        )}

        {view === 'progres' && (
          <ProgressView
            progress={progress}
            isSignedIn={Boolean(user)}
            onChangeDailyGoal={(goalXp) =>
              setProgress((prev) => ({ ...prev, dailyGoalXp: goalXp }))
            }
            onResetProgress={() => {
              skipNextUploadRef.current = Boolean(user);
              setProgress(resetProgressStorage());
            }}
            onResetCloud={handleResetCloudAndLocal}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-[#E2E8F0] bg-white">
        <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>Jalur Hanzi · Pengantar Belajar Tulisan Dasar Hanzi & Program 60 Hari</span>
          <span>Dilengkapi latihan bacaan HSK 1–5, audio pelafalan, dan pelacakan progres</span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (compact, <15% viewport height) */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E2E8F0] grid grid-cols-5 h-16"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active ? 'text-[#0F766E]' : 'text-[#64748B]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Full-Screen Focused Overlays */}
      {activeSession && (
        <LessonPlayer
          title={activeSession.title}
          category={activeSession.category}
          questions={activeSession.questions}
          xpPerCorrect={activeSession.xpPerCorrect}
          bonusXp={activeSession.bonusXp}
          hidePinyin={progress.hidePinyin}
          onToggleHidePinyin={handleToggleHidePinyin}
          onClose={() => setActiveSession(null)}
          onComplete={handleSessionComplete}
        />
      )}

      {showDecodeExam && (
        <DecodeExamModal
          onClose={() => setShowDecodeExam(false)}
          onFinishExam={handleFinishDecodeExam}
        />
      )}

      {activeFlashcards && (
        <FlashcardDeck
          title={activeFlashcards.title}
          cards={activeFlashcards.cards}
          hidePinyin={progress.hidePinyin}
          onClose={() => setActiveFlashcards(null)}
          onRateCard={handleRateFlashcard}
        />
      )}

      <GlobalSearchModal
        open={searchOpen}
        hidePinyin={progress.hidePinyin}
        onClose={() => setSearchOpen(false)}
        onNavigateView={setView}
        onOpenReadingText={handleOpenReadingText}
        onStartDayQuiz={handleStartDayQuiz}
      />

      {syncConflict && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F0F9FF] text-[#0284C7] flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#0F172A]">
                  Pilih Data Progres
                </h2>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Ditemukan perbedaan antara data di perangkat ini dan cadangan akun Gmail Anda.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => handleResolveConflict('cloud')}
                className="w-full text-left rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] hover:bg-[#E0F2FE] p-3.5 transition-colors space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0369A1]">
                    Pakai Data Cloud (Gmail)
                  </span>
                  {syncConflict.cloud.updatedAtMs > 0 && (
                    <span className="text-[10px] font-mono text-[#0284C7]">
                      {new Date(syncConflict.cloud.updatedAtMs).toLocaleDateString('id-ID')}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#0C4A6E]">
                  {summarizeProgressForDiff(syncConflict.cloud.progress)}
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleResolveConflict('local')}
                className="w-full text-left rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#F1F5F9] p-3.5 transition-colors space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0F172A]">
                    Pakai Data Perangkat Ini
                  </span>
                  {syncConflict.localUpdatedAtMs > 0 && (
                    <span className="text-[10px] font-mono text-[#64748B]">
                      {new Date(syncConflict.localUpdatedAtMs).toLocaleDateString('id-ID')}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#475569]">
                  {summarizeProgressForDiff(syncConflict.local)}
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {audioNotice && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)] rounded-xl bg-[#0F172A] text-white px-4 py-3 shadow-xl flex items-center justify-between gap-3 text-xs"
        >
          <span>{audioNotice}</span>
          <button
            type="button"
            onClick={() => setAudioNotice(null)}
            aria-label="Tutup pemberitahuan audio"
            className="text-white/70 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
