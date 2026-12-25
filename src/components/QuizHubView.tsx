import { useMemo, useState } from 'react';
import { ArrowRight, BookmarkX, BookOpenText, CalendarClock, RotateCcw, Trash2, Volume2, X } from 'lucide-react';
import { CALENDAR_60_DAYS } from '../data/calendar60';
import { HSK_FULL_INDEX } from '../data/hskFullIndex';
import { ALL_SUB_CHAPTERS, CORE_RADICALS, SOUND_FAMILIES } from '../data/part1';
import { ALL_READING_TEXTS } from '../data/readingTexts';
import { QuizCategory, ReadingSrsRating, UserProgress } from '../types/curriculum';
import { CHAPTER_THEMES, ChapterTheme } from '../utils/chapterTheme';
import {
  formatDueLabel,
  formatVocabDueLabel,
  getScoreGrade,
  isReadingDue,
  isVocabDue,
  VOCAB_RATING_COLORS,
} from '../utils/readingSrs';
import { getTodayIso, speakHanzi } from '../utils/tone';
import { FlashcardItem } from './FlashcardDeck';
import { HanziChip } from './HanziWithPinyin';

type SrsQueueFilter = 'due' | ReadingSrsRating;
type B12Scope = 'all' | 'b1' | 'b2';
const VOCAB_SRS_RATINGS: ReadingSrsRating[] = ['again', 'hard', 'good', 'easy'];

interface B12SrsItem {
  key: string;
  part: 'b1' | 'b2';
  badge: string;
  title: string;
  detail: string;
  sampleHanzi: string[];
  audioText: string;
  completed: boolean;
  day?: number;
  parentNodeId?: string;
}

interface QuizHubViewProps {
  progress: UserProgress;
  onStartQuiz: (category: QuizCategory) => void;
  onStartDayQuiz: (day: number) => void;
  onStartDecodeExam: () => void;
  onOpenFlashcards: (title: string, cards: FlashcardItem[]) => void;
  onRateVocab: (word: string, rating: ReadingSrsRating) => void;
  onOpenReadingText: (textId: string) => void;
  onRemoveForgottenWord?: (id: string) => void;
  onClearMistakes?: () => void;
}

export function QuizHubView({
  progress,
  onStartQuiz,
  onStartDayQuiz,
  onStartDecodeExam,
  onOpenFlashcards,
  onRateVocab,
  onOpenReadingText,
  onRemoveForgottenWord,
  onClearMistakes,
}: QuizHubViewProps) {
  const todayIso = getTodayIso();
  const [b12Scope, setB12Scope] = useState<B12Scope>('all');
  const [b12QueueFilter, setB12QueueFilter] = useState<SrsQueueFilter>('due');
  const [b12QueueLimit, setB12QueueLimit] = useState(12);
  const [readingQueueFilter, setReadingQueueFilter] = useState<SrsQueueFilter>('due');
  const [vocabQueueFilter, setVocabQueueFilter] = useState<SrsQueueFilter>('due');
  const [vocabQueueLimit, setVocabQueueLimit] = useState(12);
  const [showForgottenModal, setShowForgottenModal] = useState(false);
  const bestRadPct = (() => {
    const radRuns = progress.quizHistory.filter((h) => h.category === 'radicals' && h.total > 0);
    if (radRuns.length === 0) return null;
    return Math.max(...radRuns.map((r) => Math.round((r.correct / r.total) * 100)));
  })();

  const dueReadingTexts = useMemo(() => {
    return ALL_READING_TEXTS.filter((t) =>
      isReadingDue(progress.readingProgress[t.id], todayIso)
    ).sort((a, b) => {
      const pa = progress.readingProgress[a.id];
      const pb = progress.readingProgress[b.id];
      const aAgain = pa?.lastRating === 'again' ? 0 : 1;
      const bAgain = pb?.lastRating === 'again' ? 0 : 1;
      if (aAgain !== bAgain) return aAgain - bAgain;
      return (pa?.nextReviewDate ?? '').localeCompare(pb?.nextReviewDate ?? '');
    });
  }, [progress.readingProgress, todayIso]);

  const readingRatingCounts = useMemo(() => {
    const counts = { easy: 0, good: 0, hard: 0, again: 0, ratedTotal: 0 };
    for (const t of ALL_READING_TEXTS) {
      const r = progress.readingProgress[t.id]?.lastRating;
      if (r) {
        counts[r] += 1;
        counts.ratedTotal += 1;
      }
    }
    return counts;
  }, [progress.readingProgress]);

  const activeReadingQueue = useMemo(() => {
    if (readingQueueFilter === 'due') return dueReadingTexts;
    return ALL_READING_TEXTS.filter(
      (t) => progress.readingProgress[t.id]?.lastRating === readingQueueFilter
    );
  }, [readingQueueFilter, dueReadingTexts, progress.readingProgress]);

  const forgottenSet = useMemo(
    () => new Set(progress.forgottenWords.map((w) => w.word)),
    [progress.forgottenWords]
  );

  const manualVocabSet = useMemo(
    () => new Set(progress.masteredVocab),
    [progress.masteredVocab]
  );

  const getVocabEffectiveRating = (
    word: string,
    sourceTextId: string
  ): ReadingSrsRating | null => {
    const srs = progress.vocabSrs[word];
    if (srs?.rating) return srs.rating;
    if (forgottenSet.has(word)) return 'again';
    if (manualVocabSet.has(word)) return 'good';
    const p = progress.readingProgress[sourceTextId];
    if (p && (p.lastRating === 'good' || p.lastRating === 'easy' || (p.bestScore ?? 0) >= 75)) {
      return 'good';
    }
    return null;
  };

  const vocabRatingCounts = useMemo(() => {
    const counts = { easy: 0, good: 0, hard: 0, again: 0 };
    for (const v of HSK_FULL_INDEX) {
      const r = getVocabEffectiveRating(v.word, v.sourceTextId);
      if (r) counts[r] += 1;
    }
    return counts;
  }, [progress.vocabSrs, manualVocabSet, forgottenSet, progress.readingProgress]);

  const dueVocabItems = useMemo(() => {
    return HSK_FULL_INDEX.filter((v) => isVocabDue(progress.vocabSrs[v.word], todayIso)).sort(
      (a, b) => {
        const sa = progress.vocabSrs[a.word];
        const sb = progress.vocabSrs[b.word];
        const aAgain = sa?.rating === 'again' ? 0 : 1;
        const bAgain = sb?.rating === 'again' ? 0 : 1;
        if (aAgain !== bAgain) return aAgain - bAgain;
        return (sa?.nextReviewDate ?? '').localeCompare(sb?.nextReviewDate ?? '');
      }
    );
  }, [progress.vocabSrs, todayIso]);

  const activeVocabQueue = useMemo(() => {
    if (vocabQueueFilter === 'due') return dueVocabItems;
    return HSK_FULL_INDEX.filter(
      (v) => getVocabEffectiveRating(v.word, v.sourceTextId) === vocabQueueFilter
    );
  }, [
    vocabQueueFilter,
    dueVocabItems,
    progress.vocabSrs,
    manualVocabSet,
    forgottenSet,
    progress.readingProgress,
  ]);

  // Bagian 1 (28 sub-bab) + Bagian 2 (60 sub-bab) unified Spaced Repetition items
  const allB12Items = useMemo<B12SrsItem[]>(() => {
    const b1: B12SrsItem[] = ALL_SUB_CHAPTERS.map((sub) => ({
      key: `b1:${sub.id}`,
      part: 'b1',
      badge: `Bagian 1 · ${sub.code}`,
      title: sub.title,
      detail: sub.subtitle,
      sampleHanzi: sub.sampleHanzi.slice(0, 5),
      audioText: sub.sampleHanzi[0] ?? '',
      completed: progress.completedPathNodes.includes(sub.id),
      parentNodeId: sub.parentNodeId,
    }));
    const b2: B12SrsItem[] = CALENDAR_60_DAYS.map((d) => ({
      key: `b2:day-${d.day}`,
      part: 'b2',
      badge: `Bagian 2 · Hari ${d.day}`,
      title: d.focus,
      detail: `${d.seeds.length} karakter inti`,
      sampleHanzi: d.seeds.map((s) => s.char).slice(0, 6),
      audioText: d.seeds[0]?.char ?? '',
      completed: progress.completedDays.includes(d.day),
      day: d.day,
    }));
    return [...b1, ...b2];
  }, [progress.completedPathNodes, progress.completedDays]);

  const scopedB12Items = useMemo(() => {
    if (b12Scope === 'all') return allB12Items;
    return allB12Items.filter((item) => item.part === b12Scope);
  }, [allB12Items, b12Scope]);

  const getB12EffectiveRating = (item: B12SrsItem): ReadingSrsRating | null => {
    const srs = progress.vocabSrs[item.key];
    if (srs?.rating) return srs.rating;
    if (item.completed) return 'good';
    return null;
  };

  const b12RatingCounts = useMemo(() => {
    const counts = { easy: 0, good: 0, hard: 0, again: 0, ratedTotal: 0 };
    for (const item of scopedB12Items) {
      const r = getB12EffectiveRating(item);
      if (r) {
        counts[r] += 1;
        counts.ratedTotal += 1;
      }
    }
    return counts;
  }, [scopedB12Items, progress.vocabSrs]);

  const dueB12Items = useMemo(() => {
    return scopedB12Items
      .filter((item) => isVocabDue(progress.vocabSrs[item.key], todayIso))
      .sort((a, b) => {
        const sa = progress.vocabSrs[a.key];
        const sb = progress.vocabSrs[b.key];
        const aAgain = sa?.rating === 'again' ? 0 : 1;
        const bAgain = sb?.rating === 'again' ? 0 : 1;
        if (aAgain !== bAgain) return aAgain - bAgain;
        return (sa?.nextReviewDate ?? '').localeCompare(sb?.nextReviewDate ?? '');
      });
  }, [scopedB12Items, progress.vocabSrs, todayIso]);

  const activeB12Queue = useMemo(() => {
    if (b12QueueFilter === 'due') return dueB12Items;
    return scopedB12Items.filter((item) => getB12EffectiveRating(item) === b12QueueFilter);
  }, [b12QueueFilter, dueB12Items, scopedB12Items, progress.vocabSrs]);

  const launchB12Quiz = (item: B12SrsItem) => {
    if (item.part === 'b2' && item.day) {
      onStartDayQuiz(item.day);
      return;
    }
    switch (item.parentNodeId) {
      case 'step-1-radicals':
        onStartQuiz('radicals');
        break;
      case 'step-2-layouts':
        onStartQuiz('layouts');
        break;
      case 'step-3-formations':
        onStartQuiz('formations');
        break;
      case 'step-4-sounds':
        onStartQuiz('sounds');
        break;
      case 'step-5-traps':
        onStartQuiz(
          item.key === 'b1:sub-5-2' || item.key === 'b1:sub-5-3' ? 'polyphones' : 'lookalikes'
        );
        break;
      case 'step-6-sentences':
        onStartQuiz('sentences');
        break;
      case 'step-7-decode':
        onStartDecodeExam();
        break;
      default:
        break;
    }
  };

  const canLaunchB12Quiz = (item: B12SrsItem) =>
    item.part === 'b2' ||
    item.parentNodeId === 'step-1-radicals' ||
    item.parentNodeId === 'step-2-layouts' ||
    item.parentNodeId === 'step-3-formations' ||
    item.parentNodeId === 'step-4-sounds' ||
    item.parentNodeId === 'step-5-traps' ||
    item.parentNodeId === 'step-6-sentences' ||
    item.parentNodeId === 'step-7-decode';

  const quizModes: {
    id: QuizCategory | 'decode-exam';
    title: string;
    meta: string;
    description: string;
    hanziPreview: string;
    stat: string;
    theme: ChapterTheme;
  }[] = [
    {
      id: 'radicals',
      title: 'Kuis 40 Radikal Inti',
      meta: '10 soal acak',
      description: 'Tebak bidang makna dari radikal dan cocokkan radikal dengan contoh karakternya.',
      hanziPreview: '氵 扌 讠 艹',
      stat: `${progress.masteredRadicals.length}/40 dikuasai${bestRadPct !== null ? ` · Skor terbaik ${bestRadPct}%` : ''}`,
      theme: CHAPTER_THEMES[1],
    },
    {
      id: 'layouts',
      title: 'Kuis 12 Tata Letak',
      meta: 'Diagram blok',
      description: 'Latih mata membelah karakter ke kiri-kanan, atas-bawah, kurungan penuh, atau kiri bawah.',
      hanziPreview: '明 想 国 这',
      stat: 'Termasuk visualisasi blok struktur',
      theme: CHAPTER_THEMES[2],
    },
    {
      id: 'formations',
      title: 'Kuis Pembentukan Karakter',
      meta: 'Bab 3 · 六书 & Lapisan',
      description: 'Bedakan 6 cara pembentukan Hanzi (piktograf hingga fono-semantik) dan 5 lapisan bangunan karakter.',
      hanziPreview: '人 本 休 清',
      stat: 'Melengkapi seluruh materi Bab 3 Bagian 1',
      theme: CHAPTER_THEMES[3],
    },
    {
      id: 'sounds',
      title: 'Kuis Keluarga Bunyi',
      meta: '25 rumpun',
      description: 'Hubungkan karakter ke akar bunyinya dan uji keandalan (Tinggi, Sedang, Rendah).',
      hanziPreview: '青 包 令 古',
      stat: 'Melatih tebakan awal & kewaspadaan nada',
      theme: CHAPTER_THEMES[4],
    },
    {
      id: 'lookalikes',
      title: 'Tantangan Karakter Mirip',
      meta: '13 pasangan',
      description: 'Bedakan huruf rawan tertukar hanya dari satu goresan atau satu radikal pembeda.',
      hanziPreview: '己 已 巳',
      stat: '喝/渴 · 买/卖 · 幕/墓/慕',
      theme: CHAPTER_THEMES[5],
    },
    {
      id: 'polyphones',
      title: 'Kuis 多音字 (Multi-Bacaan)',
      meta: '14 karakter',
      description: 'Pilih bacaan pinyin yang tepat berdasarkan konteks kata majemuknya.',
      hanziPreview: '行 重 长 了',
      stat: 'Konteks kata menentukan bacaan',
      theme: CHAPTER_THEMES[6],
    },
    {
      id: 'sentences',
      title: 'Kuis Pola Kata & Kalimat',
      meta: 'Bab 6 · Kata & Penanda',
      description: 'Latih rumus pembentukan kata majemuk dan 7 penanda struktur kalimat Mandarin (的/地/得, 把, 被).',
      hanziPreview: '的 把 被 了',
      stat: 'Melengkapi seluruh materi Bab 6 Bagian 1',
      theme: CHAPTER_THEMES[3],
    },
    {
      id: 'decode-exam',
      title: 'Ujian Dekode 10 Karakter',
      meta: 'Uji kelulusan',
      description: 'Terapkan protokol 6 langkah pada 10 karakter baru tanpa melihat kunci jawaban.',
      hanziPreview: '鲤 枫 蚊 膝',
      stat: progress.bestDecodeScore
        ? `Terbaik: Makna ${progress.bestDecodeScore.meaning}/10 · Bunyi ${progress.bestDecodeScore.sound}/10`
        : 'Target lulus: Makna ≥ 8/10 · Bunyi ≥ 6/10',
      theme: CHAPTER_THEMES[7],
    },
  ];

  const openRadicalCards = () => {
    onOpenFlashcards(
      '40 Radikal Inti',
      CORE_RADICALS.map((r) => ({
        id: r.id,
        front: r.radical,
        meaning: `${r.meaningId} (${r.meaningEn})`,
        detail: `Contoh: ${r.examples.join(' · ')}${r.positionHint ? ` · Posisi umum: ${r.positionHint}` : ''}`,
      }))
    );
  };

  const openSoundCards = () => {
    onOpenFlashcards(
      '25 Keluarga Bunyi',
      SOUND_FAMILIES.map((f) => ({
        id: f.id,
        front: f.root,
        pinyin: f.pinyin,
        tone: f.tone,
        meaning: `Keandalan: ${f.reliability}`,
        detail: `Anggota: ${f.members.map((m) => `${m.char} (${m.pinyin})`).join(' · ')}`,
      }))
    );
  };

  return (
    <div className="space-y-8 animate-enter">
      <section className="rounded-2xl bg-gradient-to-r from-[#0284C7] via-[#4F46E5] to-[#7C3AED] p-6 sm:p-8 text-white shadow-[0_10px_30px_-12px_rgba(79,70,229,0.45)] space-y-2">
        <p className="text-xs font-semibold text-[#E0E7FF]">Pusat Latihan Interaktif</p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Kuis, Ujian Dekode & Flashcard
        </h1>
        <p className="text-sm sm:text-base text-white/90 max-w-2xl">
          Pilih mode latihan berwarna sesuai topik yang ingin diperkuat. Semua hasil langsung menambah XP, streak harian, dan memperbarui Bank Kesalahan Anda.
        </p>
      </section>

      {/* Spaced Repetition Bagian 1 & Bagian 2 */}
      <section className="bg-white border border-[#FDE68A] rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_2px_10px_rgba(217,119,6,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#D97706]" />
              Spaced Repetition Bagian 1 & Bagian 2
            </h2>
            <p className="text-xs text-[#64748B]">
              Latih ulang item materi dari <strong>Bagian 1</strong> (28 sub-bab) dan{' '}
              <strong>Bagian 2</strong> (60 sub-bab) dengan penilaian 4 warna yang sama seperti
              kosakata HSK.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl">
              {(
                [
                  { id: 'all', label: `Semua (${allB12Items.length})` },
                  { id: 'b1', label: 'Bagian 1 (28)' },
                  { id: 'b2', label: 'Bagian 2 (60)' },
                ] as { id: B12Scope; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setB12Scope(tab.id);
                    setB12QueueLimit(12);
                  }}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors whitespace-nowrap ${
                    b12Scope === tab.id
                      ? 'bg-[#D97706] text-white shadow-sm'
                      : 'text-[#92400E] hover:bg-[#FEF3C7]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono font-bold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-1.5 rounded-lg tabular-nums">
              Jatuh Tempo: {dueB12Items.length} item
            </span>
          </div>
        </div>

        {/* 5 Filter Cards matching Kosakata SRS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setB12QueueFilter('due');
              setB12QueueLimit(12);
            }}
            className={`rounded-xl border p-3 text-left transition-all bg-[#FFFBEB] border-[#FDE68A] text-[#92400E] ${
              b12QueueFilter === 'due' ? 'ring-2 ring-offset-1 ring-[#D97706]' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">Jatuh Tempo</span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
            </div>
            <p className="text-xl font-bold tabular-nums mt-0.5">{dueB12Items.length}</p>
          </button>

          {(['easy', 'good', 'hard', 'again'] as ReadingSrsRating[]).map((r) => {
            const meta = VOCAB_RATING_COLORS[r];
            const count = b12RatingCounts[r];
            const active = b12QueueFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setB12QueueFilter(r);
                  setB12QueueLimit(12);
                }}
                className={`rounded-xl border p-3 text-left transition-all ${meta.tileClass} ${
                  active ? 'ring-2 ring-offset-1 ring-[#D97706]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{meta.label}</span>
                  <span className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`} />
                </div>
                <p className="text-xl font-bold tabular-nums mt-0.5">{count}</p>
              </button>
            );
          })}
        </div>

        {/* Interactive Queue Cards matching Kosakata SRS */}
        {activeB12Queue.length === 0 ? (
          <div className="p-4 text-xs text-[#64748B] bg-[#F8FAFC] rounded-xl border border-dashed border-[#CBD5E1]">
            {b12QueueFilter === 'due'
              ? 'Tidak ada item Bagian 1 atau Bagian 2 yang jatuh tempo hari ini. Pilih kartu Sangat Mudah, Lancar, Sulit, atau Ulangi di atas untuk meninjau item.'
              : 'Belum ada item Bagian 1 atau Bagian 2 dengan kategori penilaian ini.'}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeB12Queue.slice(0, b12QueueLimit).map((item) => {
                const srsItem = progress.vocabSrs[item.key];
                const dueInfo = formatVocabDueLabel(srsItem, todayIso);
                const curRating = getB12EffectiveRating(item);
                const hasQuiz = canLaunchB12Quiz(item);
                return (
                  <div
                    key={item.key}
                    className={`rounded-xl border p-3 space-y-2.5 ${
                      curRating
                        ? VOCAB_RATING_COLORS[curRating].tileClass
                        : 'bg-[#F8FAFC] border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        {item.audioText && (
                          <button
                            type="button"
                            onClick={() => speakHanzi(item.audioText)}
                            className="p-1.5 rounded-lg bg-white text-[#D97706] border border-[#E2E8F0] hover:bg-[#FFFBEB] shrink-0"
                            aria-label={`Putar ${item.audioText}`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono font-bold text-[#92400E] block">
                            {item.badge}
                          </span>
                          <p className="text-sm font-bold text-[#0F172A] truncate">{item.title}</p>
                          <p className="text-xs font-hanzi text-[#334155] truncate">
                            {item.sampleHanzi.join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 space-y-0.5">
                        {srsItem && (
                          <span
                            className={`text-[10px] font-mono font-bold block ${
                              dueInfo.status === 'overdue'
                                ? 'text-rose-700'
                                : dueInfo.status === 'due'
                                ? 'text-amber-700'
                                : 'text-[#475569]'
                            }`}
                          >
                            {dueInfo.label}
                          </span>
                        )}
                        {hasQuiz && (
                          <button
                            type="button"
                            onClick={() => launchB12Quiz(item)}
                            className="text-[10px] font-mono font-bold text-[#B45309] hover:underline"
                          >
                            Uji →
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-1">
                      {VOCAB_SRS_RATINGS.map((r) => {
                        const meta = VOCAB_RATING_COLORS[r];
                        const active = curRating === r;
                        return (
                          <button
                            key={r}
                            type="button"
                            onClick={() => onRateVocab(item.key, r)}
                            className={`px-1 py-1 rounded-lg text-[10px] font-bold border transition-colors whitespace-nowrap ${
                              active ? meta.chipActive : meta.chipIdle
                            }`}
                          >
                            {meta.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {activeB12Queue.length > b12QueueLimit && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setB12QueueLimit((prev) => prev + 12)}
                  className="btn-tactile px-4 py-2 text-xs font-bold text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded-xl hover:bg-[#FEF3C7]"
                >
                  Muat +12 item lagi ({activeB12Queue.length - b12QueueLimit} tersisa)
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Spaced Repetition Bacaan HSK 1–5 */}
      <section className="bg-white border border-[#BAE6FD] rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_2px_10px_rgba(2,132,199,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <BookOpenText className="w-4 h-4 text-[#0284C7]" />
              Spaced Repetition Bacaan HSK 1–5
            </h2>
            <p className="text-xs text-[#64748B]">
              Semua teks yang sudah Anda nilai di menu <strong>Bacaan</strong> otomatis masuk ke
              sini. Klik kartu teks untuk membaca ulang & memperbarui jadwal SRS.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#0369A1] bg-[#F0F9FF] border border-[#BAE6FD] px-3 py-1 rounded-lg tabular-nums">
            Jatuh Tempo: {dueReadingTexts.length} · Dinilai: {readingRatingCounts.ratedTotal} teks
          </span>
        </div>

        {/* 5 Filter Cards matching Vocab SRS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => setReadingQueueFilter('due')}
            className={`rounded-xl border p-3 text-left transition-all bg-[#F0F9FF] border-[#BAE6FD] text-[#0369A1] ${
              readingQueueFilter === 'due' ? 'ring-2 ring-offset-1 ring-[#0284C7]' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">Jatuh Tempo</span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7]" />
            </div>
            <p className="text-xl font-bold tabular-nums mt-0.5">{dueReadingTexts.length}</p>
          </button>

          {(['easy', 'good', 'hard', 'again'] as ReadingSrsRating[]).map((r) => {
            const meta = VOCAB_RATING_COLORS[r];
            const count = readingRatingCounts[r];
            const active = readingQueueFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setReadingQueueFilter(r)}
                className={`rounded-xl border p-3 text-left transition-all ${meta.tileClass} ${
                  active ? 'ring-2 ring-offset-1 ring-[#0284C7]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{meta.label}</span>
                  <span className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`} />
                </div>
                <p className="text-xl font-bold tabular-nums mt-0.5">{count}</p>
              </button>
            );
          })}
        </div>

        {activeReadingQueue.length === 0 ? (
          <div className="p-4 text-xs text-[#64748B] bg-[#F8FAFC] rounded-xl border border-dashed border-[#CBD5E1]">
            {readingQueueFilter === 'due'
              ? readingRatingCounts.ratedTotal > 0
                ? 'Tidak ada teks yang jatuh tempo hari ini. Pilih kartu Sangat Mudah, Lancar, Sulit, atau Ulangi di atas untuk melihat teks yang sudah terjadwal.'
                : 'Belum ada teks bacaan yang dinilai. Baca teks di menu Bacaan dan beri penilaian pemahaman agar otomatis masuk jadwal review di sini.'
              : 'Belum ada teks bacaan dengan kategori penilaian ini.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeReadingQueue.map((t) => {
              const p = progress.readingProgress[t.id];
              const dueInfo = formatDueLabel(p, todayIso);
              const rating = p?.lastRating;
              const grade = typeof p?.score === 'number' ? getScoreGrade(p.score) : null;
              const cardCls = rating
                ? VOCAB_RATING_COLORS[rating].tileClass
                : dueInfo.status === 'overdue'
                ? 'bg-rose-50 border-rose-200 hover:border-rose-300'
                : 'bg-amber-50 border-amber-200 hover:border-amber-300';
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpenReadingText(t.id)}
                  className={`btn-tactile rounded-xl border p-3.5 text-left transition-all flex items-center justify-between gap-3 ${cardCls}`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-mono font-bold">
                      <span className="text-[#0F172A]">{t.id}</span>
                      <span className="opacity-70">· HSK {t.level}</span>
                      {typeof p?.srsLevel === 'number' && (
                        <span className="opacity-75">· Lv.{p.srsLevel}</span>
                      )}
                      <span
                        className={
                          dueInfo.status === 'overdue'
                            ? 'text-rose-700'
                            : dueInfo.status === 'due'
                            ? 'text-amber-800'
                            : 'opacity-80'
                        }
                      >
                        · {dueInfo.label}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#0F172A] truncate">{t.title}</p>
                    {grade && typeof p?.score === 'number' && (
                      <p className="text-[11px] font-mono opacity-80">
                        Skor terakhir: {p.score}/100 ({grade.grade})
                      </p>
                    )}
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#0F766E] shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Spaced Repetition Kosakata HSK 1–5 (moved from Progres) */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#0D9488]" />
              Spaced Repetition Kosakata HSK 1–5
            </h2>
            <p className="text-xs text-[#64748B]">
              Latih ulang kosakata dari Bacaan dengan penilaian 4 warna. Semua perubahan langsung
              memperbarui laporan di panel Progres.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] px-3 py-1 rounded-lg tabular-nums">
            Jatuh Tempo: {dueVocabItems.length} kata
          </span>
        </div>

        {/* 4-Color Queue Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setVocabQueueFilter('due');
              setVocabQueueLimit(12);
            }}
            className={`rounded-xl border p-3 text-left transition-all bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E] ${
              vocabQueueFilter === 'due' ? 'ring-2 ring-offset-1 ring-[#0F766E]' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">Jatuh Tempo</span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488]" />
            </div>
            <p className="text-xl font-bold tabular-nums mt-0.5">{dueVocabItems.length}</p>
          </button>

          {(['easy', 'good', 'hard', 'again'] as ReadingSrsRating[]).map((r) => {
            const meta = VOCAB_RATING_COLORS[r];
            const count = vocabRatingCounts[r];
            const active = vocabQueueFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setVocabQueueFilter(r);
                  setVocabQueueLimit(12);
                }}
                className={`rounded-xl border p-3 text-left transition-all ${meta.tileClass} ${
                  active ? 'ring-2 ring-offset-1 ring-[#0F766E]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{meta.label}</span>
                  <span className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`} />
                </div>
                <p className="text-xl font-bold tabular-nums mt-0.5">{count}</p>
              </button>
            );
          })}
        </div>

        {/* Interactive Queue Cards */}
        {activeVocabQueue.length === 0 ? (
          <div className="p-4 text-xs text-[#64748B] bg-[#F8FAFC] rounded-xl border border-dashed border-[#CBD5E1]">
            {vocabQueueFilter === 'due'
              ? 'Tidak ada kosakata yang jatuh tempo hari ini. Beri penilaian Ulangi, Sulit, Lancar, atau Sangat Mudah pada kosakata baru di menu Bacaan untuk menjadwalkannya ke sini.'
              : 'Belum ada kosakata dengan kategori penilaian ini.'}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeVocabQueue.slice(0, vocabQueueLimit).map((item) => {
                const srsItem = progress.vocabSrs[item.word];
                const dueInfo = formatVocabDueLabel(srsItem, todayIso);
                const curRating = getVocabEffectiveRating(item.word, item.sourceTextId);
                return (
                  <div
                    key={`${item.level}-${item.word}`}
                    className={`rounded-xl border p-3 space-y-2.5 ${
                      curRating
                        ? VOCAB_RATING_COLORS[curRating].tileClass
                        : 'bg-[#F8FAFC] border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <button
                          type="button"
                          onClick={() => speakHanzi(item.word)}
                          className="p-1.5 rounded-lg bg-white text-[#0284C7] border border-[#E2E8F0] hover:bg-[#F0F9FF] shrink-0"
                          aria-label={`Putar ${item.word}`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-1.5">
                            <span
                              className={`font-hanzi text-lg font-bold ${
                                progress.hidePinyin ? 'text-[#881337]' : 'text-[#0F172A]'
                              }`}
                            >
                              {item.word}
                            </span>
                            {!progress.hidePinyin && item.pinyin && (
                              <span className="text-xs font-medium text-[#0284C7]">
                                {item.pinyin}
                              </span>
                            )}
                          </div>
                          {!progress.hideIndo && item.meaning && (
                            <p className="text-xs text-[#334155] truncate">{item.meaning}</p>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        {srsItem && (
                          <span
                            className={`text-[10px] font-mono font-bold block ${
                              dueInfo.status === 'overdue'
                                ? 'text-rose-700'
                                : dueInfo.status === 'due'
                                ? 'text-amber-700'
                                : 'text-[#475569]'
                            }`}
                          >
                            {dueInfo.label}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenReadingText(item.sourceTextId)}
                          className="text-[10px] font-mono text-[#0284C7] hover:underline"
                        >
                          Teks {item.sourceTextId}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-1">
                      {VOCAB_SRS_RATINGS.map((r) => {
                        const meta = VOCAB_RATING_COLORS[r];
                        const active = curRating === r;
                        return (
                          <button
                            key={r}
                            type="button"
                            onClick={() => onRateVocab(item.word, r)}
                            className={`px-1 py-1 rounded-lg text-[10px] font-bold border transition-colors whitespace-nowrap ${
                              active ? meta.chipActive : meta.chipIdle
                            }`}
                          >
                            {meta.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {activeVocabQueue.length > vocabQueueLimit && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setVocabQueueLimit((prev) => prev + 12)}
                  className="btn-tactile px-4 py-2 text-xs font-bold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-xl hover:bg-[#CCFBF1]/70"
                >
                  Muat +12 kata lagi ({activeVocabQueue.length - vocabQueueLimit} tersisa)
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Compact bar for orphaned Bank Kesalahan & Kata Tercatat (only shown if populated) */}
      {(progress.mistakes.length > 0 || progress.forgottenWords.length > 0) && (
        <section className="bg-white border border-[#FECDD3] rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-[0_2px_8px_rgba(190,18,60,0.04)]">
          <div className="space-y-0.5 min-w-0">
            <h2 className="text-sm font-bold text-[#9F1239] flex items-center gap-2">
              <BookmarkX className="w-4 h-4 shrink-0" />
              Catatan Review Anda
            </h2>
            <p className="text-xs text-[#64748B]">
              {progress.mistakes.length > 0 && `${progress.mistakes.length} soal salah tersimpan`}
              {progress.mistakes.length > 0 && progress.forgottenWords.length > 0 && ' · '}
              {progress.forgottenWords.length > 0 && `${progress.forgottenWords.length} kata lupa dari Bacaan`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {progress.mistakes.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => onStartQuiz('mistakes')}
                  className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-xl"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulangi {Math.min(12, progress.mistakes.length)} Salah
                </button>
                {onClearMistakes && (
                  <button
                    type="button"
                    onClick={onClearMistakes}
                    className="px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#9F1239] border border-[#E2E8F0] rounded-xl hover:bg-[#FFF1F2]"
                    title="Kosongkan daftar soal salah"
                  >
                    Bersihkan
                  </button>
                )}
              </>
            )}
            {progress.forgottenWords.length > 0 && (
              <button
                type="button"
                onClick={() => setShowForgottenModal(true)}
                className="px-3 py-1.5 text-xs font-bold text-[#9F1239] bg-[#FFF1F2] border border-[#FECDD3] rounded-xl hover:bg-[#FFE4E6]"
              >
                Lihat Kata Lupa ({progress.forgottenWords.length})
              </button>
            )}
          </div>
        </section>
      )}

      {/* Main Quiz Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {quizModes.map((mode) => (
          <article
            key={mode.id}
            className={`bg-white border ${mode.theme.softBorder} rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_6px_20px_rgba(15,23,42,0.07)] transition-shadow`}
          >
            <div className={`${mode.theme.softBg} px-5 pt-5 pb-4 space-y-2.5 border-b ${mode.theme.softBorder}`}>
              <p className={`text-xs font-semibold ${mode.theme.text}`}>{mode.meta}</p>
              <div className="flex flex-wrap items-center gap-3.5">
                {mode.hanziPreview.split(' ').map((ch) => (
                  <HanziChip
                    key={`${mode.id}-${ch}`}
                    char={ch}
                    hidePinyin={progress.hidePinyin}
                    size="md"
                    onClick={() => speakHanzi(ch)}
                  />
                ))}
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[#0F172A]">{mode.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{mode.description}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#F1F5F9]">
                <p className="text-xs text-[#64748B] tabular-nums">{mode.stat}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      mode.id === 'decode-exam' ? onStartDecodeExam() : onStartQuiz(mode.id)
                    }
                    className={`btn-tactile flex-1 py-2.5 px-4 text-sm font-bold text-white rounded-xl border-b-[3px] ${mode.theme.accentBg} ${mode.theme.accentBgHover} ${mode.theme.accentBorderBottom}`}
                  >
                    {mode.id === 'decode-exam' ? 'Buka Ujian' : 'Mulai Kuis'}
                  </button>
                  {(mode.id === 'radicals' || mode.id === 'sounds') && (
                    <button
                      type="button"
                      onClick={mode.id === 'radicals' ? openRadicalCards : openSoundCards}
                      className={`btn-tactile py-2.5 px-3.5 text-xs font-bold rounded-xl border ${mode.theme.softBg} ${mode.theme.softBorder} ${mode.theme.text} hover:opacity-90 whitespace-nowrap shrink-0`}
                    >
                      Flashcard
                    </button>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      {showForgottenModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowForgottenModal(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-xl max-h-[82vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="px-5 py-4 border-b border-[#E2E8F0] bg-[#FFF1F2] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#9F1239]">
                  Kata Tercatat dari Bacaan ({progress.forgottenWords.length})
                </h3>
                <p className="text-xs text-[#BE123C]">
                  Ketuk speaker untuk audio atau buka teks asalnya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForgottenModal(false)}
                aria-label="Tutup daftar kata lupa"
                className="p-1.5 text-[#9F1239] hover:bg-white/70 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="p-4 overflow-y-auto flex-1 divide-y divide-[#F1F5F9]">
              {progress.forgottenWords.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#64748B]">
                  Tidak ada kata yang tersisa.
                </p>
              ) : (
                progress.forgottenWords.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => speakHanzi(item.word)}
                        className="p-1.5 rounded-lg bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD] shrink-0"
                        aria-label={`Putar ${item.word}`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-hanzi text-lg font-bold text-[#0F172A]">
                            {item.word}
                          </span>
                          {!progress.hidePinyin && item.pinyin && (
                            <span className="font-mono text-xs text-[#0284C7]">{item.pinyin}</span>
                          )}
                        </div>
                        <p className="text-xs text-[#475569] truncate">
                          {item.meaning || '—'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {item.sourceTextId && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowForgottenModal(false);
                            onOpenReadingText(item.sourceTextId!);
                          }}
                          className="text-[11px] font-mono font-semibold text-[#0284C7] hover:underline"
                        >
                          {item.sourceTextId}
                        </button>
                      )}
                      {onRemoveForgottenWord && (
                        <button
                          type="button"
                          onClick={() => onRemoveForgottenWord(item.id)}
                          aria-label={`Hapus ${item.word}`}
                          className="p-1.5 text-[#94A3B8] hover:text-[#BE123C] rounded-lg hover:bg-[#FFF1F2]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
