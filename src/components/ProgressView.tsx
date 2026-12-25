import { useMemo, useState } from 'react';
import {
  Award,
  BookOpenText,
  ChevronDown,
  ChevronRight,
  Flame,
  Languages,
  RotateCcw,
  Search,
  Target,
  Trophy,
} from 'lucide-react';
import { CALENDAR_60_DAYS } from '../data/calendar60';
import { HSK_FULL_INDEX } from '../data/hskFullIndex';
import { ALL_SUB_CHAPTERS, CORE_RADICALS } from '../data/part1';
import { ALL_READING_TEXTS, HSK_LEVEL_META } from '../data/readingTexts';
import { ReadingSrsRating, UserProgress } from '../types/curriculum';
import { getChapterTheme } from '../utils/chapterTheme';
import { getPinyin } from '../utils/pinyinDict';
import { CALENDAR_CHAPTERS } from './Calendar60View';
import {
  formatDueLabel,
  getScoreGrade,
  isVocabDue,
  VOCAB_RATING_COLORS,
} from '../utils/readingSrs';
import { getLast7DaysIso, getLevelInfo, getTodayIso } from '../utils/tone';

type VocabFilter = 'all' | 1 | 2 | 3 | 4 | 5 | 'easy' | 'good' | 'hard' | 'again' | 'due';

interface ProgressViewProps {
  progress: UserProgress;
  onChangeDailyGoal: (goalXp: number) => void;
  onResetProgress: () => void;
  isSignedIn?: boolean;
  onResetCloud?: () => Promise<void>;
}

const ALL_REPORT_SECTIONS = [
  'aktivitas',
  'program',
  'bagian2',
  'radikal',
  'bacaan',
  'kosakata',
  'riwayat',
] as const;

export function ProgressView({
  progress,
  onChangeDailyGoal,
  onResetProgress,
  isSignedIn = false,
  onResetCloud,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resettingCloud, setResettingCloud] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [vocabFilter, setVocabFilter] = useState<VocabFilter>(1);
  const [vocabSearch, setVocabSearch] = useState('');
  const [displayLimit, setDisplayLimit] = useState(300);

  const isOpen = (id: string) => expandedSections.includes(id);
  const toggleSection = (id: string) => {
    setExpandedSections((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };
  const allOpen = expandedSections.length === ALL_REPORT_SECTIONS.length;
  const toggleAllSections = () => {
    setExpandedSections(allOpen ? [] : [...ALL_REPORT_SECTIONS]);
  };

  const levelInfo = getLevelInfo(progress.xp);
  const last7 = getLast7DaysIso();
  const maxDayXp = Math.max(
    progress.dailyGoalXp,
    ...last7.map((d) => progress.dailyXpLog[d.iso] ?? 0)
  );
  const todayIso = getTodayIso();
  const todayXp = progress.dailyXpLog[todayIso] ?? 0;
  const dailyPct = Math.min(100, Math.round((todayXp / Math.max(1, progress.dailyGoalXp)) * 100));

  const bagian2ChapterStats = CALENDAR_CHAPTERS.map((ch) => {
    const days = CALENDAR_60_DAYS.filter((d) => d.day >= ch.dayStart && d.day <= ch.dayEnd);
    const done = days.filter((d) => progress.completedDays.includes(d.day)).length;
    return {
      ...ch,
      days,
      done,
      total: days.length,
      pct: Math.round((done / Math.max(1, days.length)) * 100),
      theme: getChapterTheme(ch.chapterNumber),
    };
  });
  const bagian2Done = progress.completedDays.length;

  const completedSubCount = ALL_SUB_CHAPTERS.filter((s) =>
    progress.completedPathNodes.includes(s.id)
  ).length;

  const avgAccuracy = (() => {
    const graded = progress.quizHistory.filter((h) => h.total > 0);
    if (graded.length === 0) return 0;
    const sumCorrect = graded.reduce((acc, h) => acc + h.correct, 0);
    const sumTotal = graded.reduce((acc, h) => acc + h.total, 0);
    return Math.round((sumCorrect / Math.max(1, sumTotal)) * 100);
  })();

  // Reading HSK 1-5 mastery stats (aligned with getChapterTheme 1..5)
  const readingByLevel = useMemo(() => {
    const barClasses: Record<1 | 2 | 3 | 4 | 5, string> = {
      1: getChapterTheme(1).progressBar,
      2: getChapterTheme(2).progressBar,
      3: getChapterTheme(3).progressBar,
      4: getChapterTheme(4).progressBar,
      5: getChapterTheme(5).progressBar,
    };
    return ([1, 2, 3, 4, 5] as const).map((level) => {
      const texts = ALL_READING_TEXTS.filter((t) => t.level === level);
      const readCount = texts.filter((t) => progress.readingProgress[t.id]?.read).length;
      const scores = texts
        .map((t) => progress.readingProgress[t.id]?.score)
        .filter((s): s is number => typeof s === 'number');
      const avgScore =
        scores.length > 0
          ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
          : null;
      return {
        level,
        label: HSK_LEVEL_META[level].label,
        texts,
        readCount,
        total: texts.length,
        pct: Math.round((readCount / Math.max(1, texts.length)) * 100),
        avgScore,
        barClass: barClasses[level],
      };
    });
  }, [progress.readingProgress]);

  const totalReadingsRead = readingByLevel.reduce((acc, l) => acc + l.readCount, 0);
  const totalReadings = ALL_READING_TEXTS.length;

  // Vocab HSK 1-5 mastery logic with 4-color SRS integration:
  // Explicit vocabSrs rating takes priority; falls back to forgottenWords ('again'),
  // masteredVocab / well-scored source reading ('good'), or null (unrated).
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

  const isVocabMastered = (word: string, sourceTextId: string) => {
    const r = getVocabEffectiveRating(word, sourceTextId);
    return r === 'good' || r === 'easy';
  };

  const vocabRatingCounts = useMemo(() => {
    const counts = { easy: 0, good: 0, hard: 0, again: 0, unrated: 0 };
    for (const v of HSK_FULL_INDEX) {
      const r = getVocabEffectiveRating(v.word, v.sourceTextId);
      if (r) counts[r] += 1;
      else counts.unrated += 1;
    }
    return counts;
  }, [progress.vocabSrs, manualVocabSet, forgottenSet, progress.readingProgress]);

  const masteredVocabCount = vocabRatingCounts.easy + vocabRatingCounts.good;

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

  const filteredVocab = useMemo(() => {
    let base = HSK_FULL_INDEX;
    if (vocabFilter === 'due') {
      base = dueVocabItems;
    } else if (
      vocabFilter === 'easy' ||
      vocabFilter === 'good' ||
      vocabFilter === 'hard' ||
      vocabFilter === 'again'
    ) {
      base = base.filter((v) => getVocabEffectiveRating(v.word, v.sourceTextId) === vocabFilter);
    } else if (vocabFilter !== 'all') {
      base = base.filter((v) => v.level === vocabFilter);
    }

    const q = vocabSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (v) =>
        v.word.includes(q) ||
        v.pinyin.toLowerCase().includes(q) ||
        v.meaning.toLowerCase().includes(q) ||
        v.sourceTextId.toLowerCase().includes(q)
    );
  }, [
    vocabFilter,
    vocabSearch,
    dueVocabItems,
    progress.vocabSrs,
    forgottenSet,
    manualVocabSet,
    progress.readingProgress,
  ]);

  const visibleVocab = useMemo(
    () => filteredVocab.slice(0, displayLimit),
    [filteredVocab, displayLimit]
  );

  const vocabLevelCounts = useMemo(() => {
    return ([1, 2, 3, 4, 5] as const).map((lvl) => {
      const items = HSK_FULL_INDEX.filter((v) => v.level === lvl);
      const mastered = items.filter((v) => isVocabMastered(v.word, v.sourceTextId)).length;
      return { lvl, mastered, total: items.length };
    });
  }, [progress.vocabSrs, manualVocabSet, forgottenSet, progress.readingProgress]);

  return (
    <div className="space-y-6 animate-enter">
      {/* Banner Header */}
      <section className="rounded-2xl bg-gradient-to-r from-[#059669] via-[#0D9488] to-[#0284C7] p-5 sm:p-6 text-white shadow-[0_10px_30px_-12px_rgba(13,148,136,0.45)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-semibold text-[#D1FAE5]">Pelacakan Progres Belajar</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Ringkasan & Statistik Anda
          </h1>
          <p className="text-xs sm:text-sm text-white/90">
            {isSignedIn
              ? 'Progres tersimpan di perangkat ini dan disinkronkan otomatis ke akun Gmail Anda.'
              : 'Progres tersimpan otomatis di perangkat ini. Masuk Gmail di atas untuk sinkronisasi cloud antar perangkat.'}
          </p>
        </div>

        <div className="flex flex-col lg:items-end gap-2.5 shrink-0">
          <div className="grid grid-cols-2 gap-2.5 w-full lg:w-auto">
            <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2 min-w-[140px] sm:min-w-[162px] space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-[#D1FAE5]">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  Level {levelInfo.level}
                </span>
                <span className="font-bold text-white tabular-nums">{progress.xp} XP</span>
              </div>
              <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${levelInfo.pct}%` }}
                />
              </div>
              <p className="text-[11px] text-white/85 truncate">{levelInfo.title}</p>
            </div>

            <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2 min-w-[140px] sm:min-w-[162px] space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-[#FDE68A]">
                  <Flame className="w-3.5 h-3.5 shrink-0" />
                  Streak
                </span>
                <span className="font-bold text-white tabular-nums">
                  {progress.streakDays} hari
                </span>
              </div>
              <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FDBA74] rounded-full transition-all"
                  style={{ width: `${dailyPct}%` }}
                />
              </div>
              <p className="text-[11px] text-white/85 tabular-nums truncate">
                Hari ini: {todayXp}/{progress.dailyGoalXp} XP ({dailyPct}%)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-white/90">Target harian:</span>
            <div className="inline-flex items-center gap-1 p-1 bg-white/15 rounded-xl backdrop-blur-sm">
              {[20, 50, 100].map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => onChangeDailyGoal(goal)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg tabular-nums transition-colors ${
                    progress.dailyGoalXp === goal
                      ? 'bg-white text-[#0F766E] shadow-sm'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  {goal} XP
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Compact KPI Strip */}
      <section className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-[#BAE6FD] rounded-2xl px-5 py-4 space-y-1 shadow-[0_2px_10px_rgba(2,132,199,0.06)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#0369A1]">Akurasi Rata-rata</p>
            <Target className="w-4 h-4 text-[#0284C7]" />
          </div>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums">{avgAccuracy}%</p>
          <p className="text-xs text-[#64748B] tabular-nums">
            Dari {progress.quizHistory.length} sesi kuis
          </p>
        </div>

        <div className="bg-white border border-[#DDD6FE] rounded-2xl px-5 py-4 space-y-1 shadow-[0_2px_10px_rgba(124,58,237,0.06)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#6D28D9]">Ujian Dekode Terbaik</p>
            <Trophy className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {progress.bestDecodeScore
              ? `${progress.bestDecodeScore.meaning}/${progress.bestDecodeScore.sound}`
              : '—'}
          </p>
          <p className="text-xs text-[#64748B]">Makna / Bunyi (dari 10)</p>
        </div>
      </section>

      {/* Accordion Toggle Bar */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">Rincian Laporan</h2>
          <p className="text-xs text-[#64748B]">Ketuk bagian mana pun untuk membuka atau menutup detail.</p>
        </div>
        <button
          type="button"
          onClick={toggleAllSections}
          className="text-xs font-semibold text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
        >
          {allOpen ? 'Tutup semua' : 'Buka semua'}
        </button>
      </div>

      <div className="space-y-3">
        {/* Aktivitas 7 Hari Terakhir */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
          <button
            type="button"
            onClick={() => toggleSection('aktivitas')}
            className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
          >
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                Aktivitas 7 Hari Terakhir
              </h3>
              <p className="text-xs text-[#64748B] truncate">
                Grafik perolehan XP harian terhadap target belajar.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-mono font-semibold text-[#0F766E] tabular-nums">
                Target: {progress.dailyGoalXp} XP/hari
              </span>
              <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#F1F5F9] text-[#475569]">
                {isOpen('aktivitas') ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </span>
            </div>
          </button>

          {isOpen('aktivitas') && (
            <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#F1F5F9]">
              <div className="relative h-44 flex items-end gap-3 pt-4">
                <div
                  className="absolute left-0 right-0 border-t-2 border-dashed border-[#0D9488]/40 pointer-events-none"
                  style={{
                    bottom: `${Math.round((progress.dailyGoalXp / maxDayXp) * 100)}%`,
                  }}
                />

                {last7.map((day) => {
                  const val = progress.dailyXpLog[day.iso] ?? 0;
                  const hPct = val > 0 ? Math.max(10, Math.round((val / maxDayXp) * 100)) : 4;
                  const metGoal = val >= progress.dailyGoalXp;

                  return (
                    <div key={day.iso} className="flex-1 h-full flex flex-col items-center justify-end gap-2">
                      <span className="text-[11px] font-mono font-semibold text-[#475569] tabular-nums">
                        {val > 0 ? val : ''}
                      </span>
                      <div
                        className={`w-full max-w-[44px] rounded-t-lg transition-all ${
                          metGoal
                            ? 'bg-gradient-to-t from-[#0D9488] to-[#10B981]'
                            : val > 0
                            ? 'bg-gradient-to-t from-[#0284C7] to-[#38BDF8]'
                            : 'bg-[#E2E8F0]'
                        }`}
                        style={{ height: `${hPct}%` }}
                      />
                      <span className="text-[11px] font-medium text-[#475569] whitespace-nowrap">
                        {day.shortLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Kemajuan Program */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
          <button
            type="button"
            onClick={() => toggleSection('program')}
            className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
          >
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">Kemajuan Program</h3>
              <p className="text-xs text-[#64748B] truncate">
                Ringkasan Bagian 1, Bagian 2, Bacaan HSK 1–5, dan Kosakata HSK 1–5.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-mono font-semibold text-[#0F766E] tabular-nums">
                {completedSubCount + bagian2Done}/{ALL_SUB_CHAPTERS.length + 60} sub-bab
              </span>
              <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#F1F5F9] text-[#475569]">
                {isOpen('program') ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </span>
            </div>
          </button>

          {isOpen('program') && (
            <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#F1F5F9] space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0F766E]">
                    Bagian 1 · 7 Bab ({ALL_SUB_CHAPTERS.length} Sub-Bab)
                  </span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {completedSubCount}/{ALL_SUB_CHAPTERS.length} sub-bab
                  </span>
                </div>
                <div className="h-2.5 bg-[#CCFBF1]/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0D9488] to-[#059669] rounded-full"
                    style={{
                      width: `${Math.round((completedSubCount / ALL_SUB_CHAPTERS.length) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#6D28D9]">Bagian 2 · 6 Bab (60 Sub-Bab)</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {bagian2Done}/60 sub-bab
                  </span>
                </div>
                <div className="h-2.5 bg-[#EDE9FE]/80 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] rounded-full"
                    style={{ width: `${Math.round((bagian2Done / 60) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0284C7]">
                    Bacaan HSK 1–5 · 5 Bab ({totalReadings} Teks)
                  </span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {totalReadingsRead}/{totalReadings} teks
                  </span>
                </div>
                <div className="h-2.5 bg-[#E0F2FE] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0284C7] to-[#4F46E5] rounded-full"
                    style={{
                      width: `${Math.round((totalReadingsRead / Math.max(1, totalReadings)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#059669]">
                    Kosakata HSK 1–5 · 5 Level ({HSK_FULL_INDEX.length.toLocaleString('id-ID')} Kata)
                  </span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {masteredVocabCount}/{HSK_FULL_INDEX.length.toLocaleString('id-ID')} kata
                  </span>
                </div>
                <div className="h-2.5 bg-[#D1FAE5] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#059669] to-[#0D9488] rounded-full"
                    style={{
                      width: `${Math.round(
                        (masteredVocabCount / Math.max(1, HSK_FULL_INDEX.length)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </section>

      {/* Peta Penguasaan Bagian 2 (6 Bab · 60 Sub-Bab) */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
        <button
          type="button"
          onClick={() => toggleSection('bagian2')}
          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
        >
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
              Peta Penguasaan Bagian 2 · 6 Bab (60 Sub-Bab)
            </h3>
            <p className="text-xs text-[#64748B] truncate">
              Progres tiap bab dari Peta Cepat 60 Hari (1.1–6.10).
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs sm:text-sm font-mono font-bold text-[#6D28D9] tabular-nums">
              {bagian2Done} / 60 sub-bab
            </span>
            <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#F5F3FF] text-[#6D28D9]">
              {isOpen('bagian2') ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </span>
          </div>
        </button>

        {isOpen('bagian2') && (
          <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#F1F5F9]">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bagian2ChapterStats.map((ch) => (
                <div
                  key={ch.chapterNumber}
                  className={`rounded-xl border p-4 space-y-3 ${ch.theme.softBg} ${ch.theme.softBorder}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className={`text-[11px] font-bold ${ch.theme.text}`}>
                        Bab {ch.chapterNumber} · Hari {ch.dayStart}–{ch.dayEnd}
                      </p>
                      <h3 className="text-sm font-bold text-[#0F172A] truncate">{ch.title}</h3>
                    </div>
                    <span className={`font-mono text-xs font-bold tabular-nums shrink-0 ${ch.theme.text}`}>
                      {ch.done}/{ch.total}
                    </span>
                  </div>

                  <div className="h-2 bg-white/80 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${ch.theme.progressBar}`}
                      style={{ width: `${ch.pct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {ch.days.map((d, idx) => {
                      const subCode = `${ch.chapterNumber}.${idx + 1}`;
                      const done = progress.completedDays.includes(d.day);
                      return (
                        <div
                          key={d.day}
                          title={`${subCode} · Hari ${d.day} — ${d.focus}${done ? ' (Selesai)' : ''}`}
                          className={`py-1 rounded-lg border text-center font-mono text-[10px] font-bold tabular-nums ${
                            done
                              ? `${ch.theme.accentBg} border-transparent text-white shadow-sm`
                              : 'bg-white border-[#E2E8F0] text-[#64748B]'
                          }`}
                        >
                          {subCode}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 40 Radicals Mastery Matrix */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
        <button
          type="button"
          onClick={() => toggleSection('radikal')}
          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
        >
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
              Peta Penguasaan 40 Radikal
            </h3>
            <p className="text-xs text-[#64748B] truncate">
              Radikal menyala hijau cerah begitu Anda menjawabnya dengan benar dalam kuis.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs sm:text-sm font-mono font-bold text-[#059669] tabular-nums">
              {progress.masteredRadicals.length} / 40
            </span>
            <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#ECFDF5] text-[#059669]">
              {isOpen('radikal') ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </span>
          </div>
        </button>

        {isOpen('radikal') && (
          <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#F1F5F9]">
            <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-10 gap-2.5">
              {CORE_RADICALS.map((rad) => {
                const mastered = progress.masteredRadicals.includes(rad.id);
                return (
                  <div
                    key={rad.id}
                    title={`${rad.displayLabel} — ${rad.meaningId}`}
                    className={`p-2.5 rounded-xl border text-center transition-colors ${
                      mastered
                        ? 'bg-[#ECFDF5] border-[#34D399] text-[#065F46] shadow-sm'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    <span className="font-hanzi text-xl font-medium block leading-tight">{rad.radical}</span>
                    {!progress.hidePinyin && getPinyin(rad.radical) && (
                      <span className="font-mono text-[10px] opacity-80 block leading-tight">
                        {getPinyin(rad.radical)}
                      </span>
                    )}
                    <span className="text-[10px] font-medium truncate block mt-0.5">
                      {rad.meaningId.split(',')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Peta Penguasaan Bacaan HSK 1–5 */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
        <button
          type="button"
          onClick={() => toggleSection('bacaan')}
          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
        >
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[#0F172A] flex items-center gap-2">
              <BookOpenText className="w-4 h-4 text-[#0284C7] shrink-0" />
              <span className="truncate">Peta Penguasaan Bacaan HSK 1–5</span>
            </h3>
            <p className="text-xs text-[#64748B] truncate">
              Laporan warna berdasarkan skor & status Spaced Repetition.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs sm:text-sm font-mono font-bold text-[#0284C7] tabular-nums">
              {totalReadingsRead} / {totalReadings} teks
            </span>
            <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#F0F9FF] text-[#0284C7]">
              {isOpen('bacaan') ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </span>
          </div>
        </button>

        {isOpen('bacaan') && (
          <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#F1F5F9] space-y-5">

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
            Skor 78–100 (S/A)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
            Skor 62–77 (B)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-amber-400" />
            Review Hari Ini / Skor 45–61
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-rose-400" />
            Terlambat / Skor &lt;45
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#E2E8F0]" />
            Belum dibaca
          </span>
        </div>

        <div className="space-y-4">
          {readingByLevel.map((grp) => (
            <div key={grp.level} className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">{grp.label}</span>
                  <span className="text-[11px] text-[#64748B]">
                    {grp.readCount}/{grp.total} dibaca
                  </span>
                  {grp.avgScore !== null && (
                    <span className="text-[11px] font-mono font-semibold text-[#0F766E]">
                      · Rata-rata {grp.avgScore}
                    </span>
                  )}
                </div>
                <div className="w-28 h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${grp.barClass}`}
                    style={{ width: `${grp.pct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-8 gap-2">
                {grp.texts.map((text) => {
                  const p = progress.readingProgress[text.id];
                  const due = formatDueLabel(p, todayIso);
                  const hasScore = typeof p?.score === 'number';
                  const score = p?.score ?? 0;

                  let tileCls = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:border-[#94A3B8]';
                  if (due.status === 'overdue' || (hasScore && score < 45)) {
                    tileCls = 'bg-rose-50 border-rose-300 text-rose-800 hover:border-rose-400';
                  } else if (due.status === 'due' || (hasScore && score < 62)) {
                    tileCls = 'bg-amber-50 border-amber-300 text-amber-800 hover:border-amber-400';
                  } else if (hasScore && score >= 78) {
                    tileCls = 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:border-emerald-400';
                  } else if (p?.read) {
                    tileCls = 'bg-sky-50 border-sky-300 text-sky-800 hover:border-sky-400';
                  }

                  return (
                    <div
                      key={text.id}
                      title={`${text.id} — ${text.title}${hasScore ? ` (Skor ${score})` : ''}`}
                      className={`p-2 rounded-xl border text-center ${tileCls}`}
                    >
                      <span className="font-mono text-xs font-bold block leading-tight">
                        {text.id}
                      </span>
                      <span className="text-[10px] font-medium truncate block mt-0.5 opacity-90">
                        {text.title}
                      </span>
                      <span className="font-mono text-[10px] font-bold block mt-0.5">
                        {hasScore
                          ? `${score} (${getScoreGrade(score).grade})`
                          : p?.read
                          ? 'Dibaca'
                          : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
          </div>
        )}
      </section>

      {/* Peta Penguasaan Kosakata HSK 1–5 (termasuk ringkasan SRS 4 warna) */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
        <button
          type="button"
          onClick={() => toggleSection('kosakata')}
          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
        >
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#059669] shrink-0" />
              <span className="truncate">Peta Penguasaan Kosakata HSK 1–5</span>
            </h3>
            <p className="text-xs text-[#64748B] truncate">
              Distribusi Spaced Repetition & peta lengkap{' '}
              {HSK_FULL_INDEX.length.toLocaleString('id-ID')} entri kata (HSK 1–5).
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono font-bold text-[#0F766E] tabular-nums hidden sm:inline">
              Jatuh Tempo: {dueVocabItems.length}
            </span>
            <span className="text-xs sm:text-sm font-mono font-bold text-[#059669] tabular-nums">
              {masteredVocabCount} / {HSK_FULL_INDEX.length.toLocaleString('id-ID')}
            </span>
            <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#ECFDF5] text-[#059669]">
              {isOpen('kosakata') ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </span>
          </div>
        </button>

        {isOpen('kosakata') && (
          <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#F1F5F9] space-y-4">
        {/* Stacked 4-Color Distribution Bar */}
        <div className="h-3 rounded-full bg-[#F1F5F9] overflow-hidden flex">
          {(['easy', 'good', 'hard', 'again'] as ReadingSrsRating[]).map((r) => {
            const pct = (vocabRatingCounts[r] / Math.max(1, HSK_FULL_INDEX.length)) * 100;
            if (pct <= 0) return null;
            return (
              <div
                key={r}
                className={`h-full transition-all ${VOCAB_RATING_COLORS[r].dotClass}`}
                style={{ width: `${pct}%` }}
                title={`${VOCAB_RATING_COLORS[r].label}: ${vocabRatingCounts[r]} kata`}
              />
            );
          })}
        </div>

        {/* 5 Clickable SRS Summary/Filter Cards (merged from standalone SRS section) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setVocabFilter('due');
              setDisplayLimit(300);
            }}
            className={`rounded-xl border p-3 text-left transition-all bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E] ${
              vocabFilter === 'due' ? 'ring-2 ring-offset-1 ring-[#059669]' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">Jatuh Tempo</span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488]" />
            </div>
            <p className="text-xl font-bold tabular-nums mt-0.5">{dueVocabItems.length}</p>
            <p className="text-[11px] opacity-80">Perlu review</p>
          </button>

          {(['easy', 'good', 'hard', 'again'] as ReadingSrsRating[]).map((r) => {
            const meta = VOCAB_RATING_COLORS[r];
            const count = vocabRatingCounts[r];
            const active = vocabFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setVocabFilter(r);
                  setDisplayLimit(300);
                }}
                className={`rounded-xl border p-3 text-left transition-all ${meta.tileClass} ${
                  active ? 'ring-2 ring-offset-1 ring-[#059669]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{meta.label}</span>
                  <span className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`} />
                </div>
                <p className="text-xl font-bold tabular-nums mt-0.5">{count}</p>
                <p className="text-[11px] opacity-80">
                  {Math.round((count / Math.max(1, HSK_FULL_INDEX.length)) * 100)}% kata
                </p>
              </button>
            );
          })}
        </div>

        {/* HSK Level Tabs & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl self-start">
            {(
              [
                { id: 'all', label: `Semua (${HSK_FULL_INDEX.length.toLocaleString('id-ID')})` },
                ...vocabLevelCounts.map((c) => ({
                  id: c.lvl as VocabFilter,
                  label: `HSK ${c.lvl} (${c.mastered}/${c.total})`,
                })),
              ] as { id: VocabFilter; label: string }[]
            ).map((tab) => (
              <button
                key={String(tab.id)}
                type="button"
                onClick={() => {
                  setVocabFilter(tab.id);
                  setDisplayLimit(tab.id === 1 ? 300 : tab.id === 2 ? 200 : tab.id === 5 ? 300 : 250);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  vocabFilter === tab.id
                    ? 'bg-[#059669] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={vocabSearch}
              onChange={(e) => {
                setVocabSearch(e.target.value);
                setDisplayLimit(300);
              }}
              placeholder="Cari hanzi, pinyin, arti, teks..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
            />
          </div>
        </div>

        {/* 4-Color Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#475569]">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            {(['easy', 'good', 'hard', 'again'] as ReadingSrsRating[]).map((r) => (
              <span key={r} className="inline-flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded ${VOCAB_RATING_COLORS[r].dotClass}`} />
                {VOCAB_RATING_COLORS[r].label}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-[#E2E8F0]" />
              Belum
            </span>
          </div>
          <span className="font-mono text-[#64748B] tabular-nums">
            Menampilkan {visibleVocab.length} dari {filteredVocab.length} kata
          </span>
        </div>

        {filteredVocab.length === 0 ? (
          <div className="p-6 text-center text-sm text-[#64748B] bg-[#F8FAFC] rounded-xl border border-dashed border-[#CBD5E1]">
            Tidak ada kata yang cocok dengan filter ini.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2 max-h-[520px] overflow-y-auto pr-1">
              {visibleVocab.map((item) => {
                const effRating = getVocabEffectiveRating(item.word, item.sourceTextId);
                const cls = effRating
                  ? VOCAB_RATING_COLORS[effRating].tileClass
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]';

                const subText = item.meaning
                  ? item.meaning.split(',')[0].split(';')[0]
                  : `Teks ${item.sourceTextId}`;

                return (
                  <div
                    key={`${item.level}-${item.word}`}
                    title={`${item.word}${item.pinyin ? ` (${item.pinyin})` : ''}${
                      item.meaning ? ` — ${item.meaning}` : ''
                    } · HSK ${item.level} · Teks ${item.sourceTextId}`}
                    className={`p-2 rounded-xl border text-center ${cls}`}
                  >
                    <span className="font-hanzi text-base sm:text-lg font-medium block leading-tight truncate">
                      {item.word}
                    </span>
                    {!progress.hidePinyin && item.pinyin && (
                      <span className="font-mono text-[9.5px] opacity-80 block leading-tight truncate">
                        {item.pinyin}
                      </span>
                    )}
                    <span className="text-[9.5px] font-medium truncate block mt-0.5 opacity-85">
                      {subText}
                    </span>
                  </div>
                );
              })}
            </div>

            {visibleVocab.length < filteredVocab.length && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDisplayLimit((prev) => prev + 300)}
                  className="btn-tactile px-4 py-2 text-xs font-bold text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl hover:bg-[#D1FAE5]"
                >
                  Muat +300 kata lagi ({filteredVocab.length - visibleVocab.length} tersisa)
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayLimit(filteredVocab.length)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] bg-white border border-[#CBD5E1] rounded-xl hover:bg-[#F8FAFC]"
                >
                  Tampilkan semua ({filteredVocab.length})
                </button>
              </div>
            )}
          </>
        )}
          </div>
        )}
      </section>

      {/* Quiz History */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
        <button
          type="button"
          onClick={() => toggleSection('riwayat')}
          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
        >
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
              Riwayat Latihan Terbaru
            </h3>
            <p className="text-xs text-[#64748B] truncate">
              Catatan skor dan XP dari sesi kuis terakhir Anda.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono font-semibold text-[#475569] tabular-nums">
              {progress.quizHistory.length} sesi
            </span>
            <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#F1F5F9] text-[#475569]">
              {isOpen('riwayat') ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </span>
          </div>
        </button>

        {isOpen('riwayat') && (
          <div className="border-t border-[#F1F5F9]">
            {progress.quizHistory.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748B]">
                Belum ada riwayat kuis. Selesaikan satu sub-bab atau kuis untuk melihat statistik di sini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                    <tr>
                      <th className="px-6 py-2.5">Sesi</th>
                      <th className="px-4 py-2.5">Tanggal</th>
                      <th className="px-4 py-2.5 text-right">Skor</th>
                      <th className="px-6 py-2.5 text-right">XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {progress.quizHistory.slice(0, 12).map((entry) => {
                      const pct =
                        entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 100;
                      return (
                        <tr key={entry.id} className="hover:bg-[#F8FAFC]">
                          <td className="px-6 py-3 font-medium text-[#0F172A]">{entry.title}</td>
                          <td className="px-4 py-3 text-xs font-mono text-[#64748B] whitespace-nowrap">
                            {entry.date}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#334155]">
                            {entry.correct}/{entry.total} ({pct}%)
                          </td>
                          <td className="px-6 py-3 text-right font-mono text-xs font-bold tabular-nums text-[#059669]">
                            +{entry.xpEarned} XP
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
      </div>

      {/* Reset Progress */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-[#E2E8F0]">
        <div>
          <h2 className="text-sm font-semibold text-[#0F172A]">Atur Ulang Data Belajar</h2>
          <p className="text-xs text-[#64748B]">
            {isSignedIn
              ? 'Pilih untuk menghapus data di perangkat ini saja atau sekaligus di cloud Gmail Anda.'
              : 'Menghapus seluruh XP, streak, centang kalender 60 hari, bacaan, kosakata, dan riwayat kuis dari perangkat ini.'}
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#BE123C] bg-[#FFF1F2] border border-[#FECDD3] rounded-xl hover:bg-[#FFE4E6] self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Progres
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={resettingCloud}
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 text-xs font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-lg"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={resettingCloud}
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 text-xs font-bold text-[#BE123C] bg-[#FFF1F2] border border-[#FECDD3] rounded-lg hover:bg-[#FFE4E6]"
            >
              {isSignedIn ? 'Reset Lokal Saja' : 'Ya, Hapus Semua'}
            </button>
            {isSignedIn && onResetCloud && (
              <button
                type="button"
                disabled={resettingCloud}
                onClick={async () => {
                  setResettingCloud(true);
                  try {
                    await onResetCloud();
                  } finally {
                    setResettingCloud(false);
                    setConfirmReset(false);
                  }
                }}
                className="px-3 py-1.5 text-xs font-bold text-white bg-[#E11D48] rounded-lg hover:bg-[#BE123C] disabled:opacity-60"
              >
                {resettingCloud ? 'Menghapus...' : 'Reset Lokal & Cloud (Gmail)'}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
