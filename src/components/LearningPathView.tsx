import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ALL_SUB_CHAPTERS, LEARNING_PATH_NODES } from '../data/part1';
import { ReadingSrsRating, SubChapter, UserProgress } from '../types/curriculum';
import { getChapterTheme } from '../utils/chapterTheme';
import {
  formatVocabDueLabel,
  isVocabDue,
  VOCAB_RATING_COLORS,
} from '../utils/readingSrs';
import { getTodayIso, speakHanzi } from '../utils/tone';
import { Calendar60View } from './Calendar60View';
import { FlashcardItem } from './FlashcardDeck';
import { HanziChip } from './HanziWithPinyin';

const SRS_RATINGS: ReadingSrsRating[] = ['again', 'hard', 'good', 'easy'];

interface LearningPathViewProps {
  progress: UserProgress;
  onToggleHidePinyin: () => void;
  onStartSubChapter: (sub: SubChapter) => void;
  onToggleDayComplete: (day: number) => void;
  onStartDayQuiz: (day: number) => void;
  onOpenFlashcards: (title: string, cards: FlashcardItem[]) => void;
  onRateVocab: (key: string, rating: ReadingSrsRating) => void;
}

export function LearningPathView({
  progress,
  onToggleHidePinyin,
  onStartSubChapter,
  onToggleDayComplete,
  onStartDayQuiz,
  onOpenFlashcards,
  onRateVocab,
}: LearningPathViewProps) {
  const todayIso = getTodayIso();
  const nextSub =
    ALL_SUB_CHAPTERS.find((s) => !progress.completedPathNodes.includes(s.id)) ??
    ALL_SUB_CHAPTERS[0];

  const [expandedChapters, setExpandedChapters] = useState<string[]>(() => [
    nextSub.parentNodeId,
  ]);

  const toggleChapter = (nodeId: string) => {
    setExpandedChapters((prev) =>
      prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev, nodeId]
    );
  };

  const allExpanded = expandedChapters.length === LEARNING_PATH_NODES.length;
  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedChapters([nextSub.parentNodeId]);
    } else {
      setExpandedChapters(LEARNING_PATH_NODES.map((n) => n.id));
    }
  };

  const completedSubCount = ALL_SUB_CHAPTERS.filter((s) =>
    progress.completedPathNodes.includes(s.id)
  ).length;

  return (
    <div className="space-y-8 animate-enter">
      {/* Lively Gradient Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0F766E] via-[#0D9488] to-[#0284C7] p-6 sm:p-8 text-white shadow-[0_10px_30px_-12px_rgba(13,148,136,0.45)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#CCFBF1]">
            Pengantar Tulisan Dasar Hanzi · 7 Bab · {ALL_SUB_CHAPTERS.length} Sub-Bab Interaktif
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Jalur Belajar Tulisan Dasar Hanzi
          </h1>
          <p className="text-sm sm:text-base text-white/90 leading-relaxed">
            Pengantar bertahap untuk memahami tulisan dasar huruf Mandarin. Kenali pola radikal, tata letak goresan, dan keluarga bunyi lewat sub-bab pendek sebelum berlatih 60 hari.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleHidePinyin}
            className={`btn-tactile inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
              progress.hidePinyin
                ? 'bg-[#FFE4E6] text-[#9F1239] border-[#FDA4AF]'
                : 'bg-white/15 text-white border-white/30 hover:bg-white/25'
            }`}
          >
            {progress.hidePinyin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {progress.hidePinyin ? 'Mode Uji Aktif' : 'Tutup Pinyin'}
          </button>

          <button
            type="button"
            onClick={() => onStartSubChapter(nextSub)}
            className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#0F766E] bg-white rounded-xl border-b-[3px] border-[#CBD5E1] hover:bg-[#F0FDFA] whitespace-nowrap shrink-0 shadow-sm"
          >
            <Play className="w-4 h-4 fill-current" />
            {completedSubCount === ALL_SUB_CHAPTERS.length
              ? 'Ulangi Sub-Bab 1.1'
              : `Lanjut ${nextSub.code}`}
          </button>
        </div>
      </section>

      {/* Bagian 1 · Full-Width Color-Coded Chapters */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              Bagian 1 · Pengantar Tulisan Dasar (7 Bab · {ALL_SUB_CHAPTERS.length} Sub-Bab)
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
              {completedSubCount} / {ALL_SUB_CHAPTERS.length} sub-bab selesai · Setiap bab memiliki warna tema agar mudah diingat.
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleAll}
            className="text-xs font-semibold text-[#0F766E] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            {allExpanded ? 'Tutup semua bab' : 'Buka semua bab'}
          </button>
        </div>

        <div className="space-y-4">
            {LEARNING_PATH_NODES.map((chapter) => {
              const theme = getChapterTheme(chapter.stepNumber);
              const totalSubs = chapter.subChapters.length;
              const doneSubs = chapter.subChapters.filter((s) =>
                progress.completedPathNodes.includes(s.id)
              ).length;
              const isChapterDone = doneSubs === totalSubs;
              const isChapterActive = chapter.id === nextSub.parentNodeId && !isChapterDone;
              const isExpanded = expandedChapters.includes(chapter.id);
              const chapterPct = Math.round((doneSubs / totalSubs) * 100);

              return (
                <section
                  key={chapter.id}
                  className={`bg-white rounded-2xl border overflow-hidden transition-shadow shadow-[0_2px_8px_rgba(15,23,42,0.04)] ${
                    isChapterActive ? `${theme.softBorder} ring-2 ring-offset-0 ring-[#0F172A]/5` : 'border-[#E2E8F0]'
                  }`}
                >
                  {/* Color-Coded Chapter Header */}
                  <button
                    type="button"
                    onClick={() => toggleChapter(chapter.id)}
                    className={`w-full p-5 text-left flex items-start justify-between gap-4 transition-colors ${
                      isExpanded ? theme.softBg : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center text-base font-bold tabular-nums shrink-0 shadow-sm ${
                          isChapterDone || isChapterActive
                            ? `${theme.accentBg} text-white`
                            : `${theme.badgeBg} ${theme.text}`
                        }`}
                      >
                        {isChapterDone ? <CheckCircle2 className="w-5 h-5" /> : chapter.stepNumber}
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                          <span className={`font-bold ${theme.text}`}>
                            Bab {chapter.stepNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{chapter.reference}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {doneSubs}/{totalSubs} sub-bab
                          </span>
                          {isChapterDone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className={`font-semibold ${theme.text}`}>Selesai</span>
                            </>
                          )}
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                          {chapter.title}
                        </h3>
                        <p className="text-sm text-[#475569] leading-relaxed">
                          {chapter.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 pt-2">
                      <span className={`hidden sm:inline font-mono text-xs font-bold tabular-nums ${theme.text}`}>
                        {chapterPct}%
                      </span>
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${theme.badgeBg} ${theme.text}`}>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </span>
                    </div>
                  </button>

                  {/* Colored Chapter Progress Bar */}
                  <div className="h-1.5 bg-[#F1F5F9]">
                    <div
                      className={`h-full transition-all duration-300 ${theme.progressBar}`}
                      style={{ width: `${chapterPct}%` }}
                    />
                  </div>

                  {/* Expanded Sub-Chapters */}
                  {isExpanded && (
                    <div className="divide-y divide-[#F1F5F9] bg-white">
                      {chapter.subChapters.map((sub) => {
                        const isDone = progress.completedPathNodes.includes(sub.id);
                        const isCurrentSub = sub.id === nextSub.id && !isDone;

                        const srsKey = `b1:${sub.id}`;
                        const srsItem = progress.vocabSrs[srsKey];
                        const curRating: ReadingSrsRating | null =
                          srsItem?.rating ?? (isDone ? 'good' : null);
                        const isDue = srsItem ? isVocabDue(srsItem, todayIso) : false;
                        const dueInfo = formatVocabDueLabel(srsItem, todayIso);

                        return (
                          <div
                            key={sub.id}
                            className={`px-5 py-4 sm:pl-[76px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-colors ${
                              isCurrentSub ? theme.activeRowBg : 'hover:bg-[#F8FAFC]'
                            }`}
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                                <span className={`font-mono font-bold ${theme.text}`}>
                                  {sub.code}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums font-medium">+{sub.xpReward} XP</span>
                                {isDue && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-[#BE123C] font-semibold">
                                      Jatuh tempo SRS
                                    </span>
                                  </>
                                )}
                                {srsItem && !isDue && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono text-[11px] text-[#475569]">
                                      {dueInfo.label}
                                    </span>
                                  </>
                                )}
                                {isDone && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1 text-[#059669] font-semibold">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Selesai
                                    </span>
                                  </>
                                )}
                                {sub.isDecodeExam && !isDone && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-[#6D28D9] font-semibold">Ujian Akhir</span>
                                  </>
                                )}
                              </div>

                              <h4 className="text-sm sm:text-base font-bold text-[#0F172A]">
                                {sub.title}
                              </h4>

                              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                                {sub.subtitle}
                              </p>

                              {sub.sampleHanzi.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                                  {sub.sampleHanzi.map((ch) => (
                                    <span
                                      key={`${sub.id}-${ch}`}
                                      className="inline-flex px-2 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]/90"
                                    >
                                      <HanziChip
                                        char={ch}
                                        hidePinyin={progress.hidePinyin}
                                        size="sm"
                                        onClick={() => speakHanzi(ch)}
                                      />
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                              <div className="flex flex-col sm:items-end gap-2 shrink-0 self-start sm:self-center">
                                <button
                                  type="button"
                                  onClick={() => onStartSubChapter(sub)}
                                  className={`btn-tactile inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl whitespace-nowrap shrink-0 ${
                                    isCurrentSub
                                      ? `${theme.accentBg} ${theme.accentBgHover} text-white border-b-[3px] ${theme.accentBorderBottom}`
                                      : isDone
                                      ? 'bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] hover:bg-[#F1F5F9]'
                                      : `bg-white ${theme.text} border ${theme.softBorder} hover:bg-[#F8FAFC]`
                                  }`}
                                >
                                  {isDone ? (
                                    <>
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      Ulangi
                                    </>
                                  ) : sub.isDecodeExam ? (
                                    <>
                                      Buka Ujian
                                      <ChevronRight className="w-4 h-4" />
                                    </>
                                  ) : (
                                    <>
                                      Mulai {sub.code}
                                      <ChevronRight className="w-4 h-4" />
                                    </>
                                  )}
                                </button>

                                <div
                                  className="grid grid-cols-4 gap-1"
                                  role="group"
                                  aria-label={`Penilaian SRS ${sub.code}`}
                                >
                                  {SRS_RATINGS.map((r) => {
                                    const meta = VOCAB_RATING_COLORS[r];
                                    const active = curRating === r;
                                    return (
                                      <button
                                        key={r}
                                        type="button"
                                        onClick={() => onRateVocab(srsKey, r)}
                                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border transition-colors whitespace-nowrap ${
                                          active ? meta.chipActive : meta.chipIdle
                                        }`}
                                      >
                                        {meta.shortLabel}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                          </div>
                        );
                      })}

                      <div className={`px-5 py-3 sm:pl-[76px] text-xs font-medium ${theme.text} ${theme.softBg}`}>
                        {chapter.passTarget}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
        </div>
      </section>

      {/* Bagian 2 · Integrated 60-Day Calendar (6 Bab × 10 Sub-Bab) */}
      <Calendar60View
        progress={progress}
        onToggleDayComplete={onToggleDayComplete}
        onStartDayQuiz={onStartDayQuiz}
        onOpenFlashcards={onOpenFlashcards}
        onRateVocab={onRateVocab}
      />
    </div>
  );
}
