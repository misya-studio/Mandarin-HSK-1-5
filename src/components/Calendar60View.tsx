import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Layers,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { CALENDAR_60_DAYS } from '../data/calendar60';
import { CalendarDay, ReadingSrsRating, UserProgress } from '../types/curriculum';
import { getChapterTheme } from '../utils/chapterTheme';
import {
  formatVocabDueLabel,
  isVocabDue,
  VOCAB_RATING_COLORS,
} from '../utils/readingSrs';
import { getNextUncompletedDay } from '../utils/storage';
import { getHanziColorClass, getTodayIso, speakHanzi, TONE_META } from '../utils/tone';
import { FlashcardItem } from './FlashcardDeck';

const SRS_RATINGS: ReadingSrsRating[] = ['again', 'hard', 'good', 'easy'];

interface Calendar60ViewProps {
  progress: UserProgress;
  onToggleDayComplete: (day: number) => void;
  onStartDayQuiz: (day: number) => void;
  onOpenFlashcards: (title: string, cards: FlashcardItem[]) => void;
  onRateVocab: (key: string, rating: ReadingSrsRating) => void;
}

interface CalendarChapterMeta {
  chapterNumber: number;
  title: string;
  subtitle: string;
  dayStart: number;
  dayEnd: number;
  summary: string;
}

export const CALENDAR_CHAPTERS: CalendarChapterMeta[] = [
  {
    chapterNumber: 1,
    title: 'Radikal Dasar Sehari-hari',
    subtitle: 'Air, orang, mulut, tangan, bahasa, perasaan, waktu, tumbuhan, gerakan, dan keluarga.',
    dayStart: 1,
    dayEnd: 10,
    summary: 'Target bab: kuasai 100 karakter frekuensi tertinggi dan makna radikalnya.',
  },
  {
    chapterNumber: 2,
    title: 'Ruang, Fonetik & Jebakan Awal',
    subtitle: 'Logam, bangunan, indra, keluarga bunyi inti, 多音字, karakter mirip, dan tolok ukur awal.',
    dayStart: 11,
    dayEnd: 20,
    summary: 'Target bab: bedakan bunyi mirip dan lulus tolok ukur Hari 20.',
  },
  {
    chapterNumber: 3,
    title: 'Aksi Tubuh, Alam & Makanan',
    subtitle: 'Bagian tubuh, aksi tangan I–II, gerakan, ucapan formal, perasaan, cairan, memasak, dan makanan.',
    dayStart: 21,
    dayEnd: 30,
    summary: 'Target bab: kenali kata kerja fisik serta kosakata alam dan dapur.',
  },
  {
    chapterNumber: 4,
    title: 'Pakaian, Alat, Uang & Lingkungan',
    subtitle: 'Pakaian, logam, bangunan, nilai uang, pertanian, kayu, bumi, hewan, dan kendaraan.',
    dayStart: 31,
    dayEnd: 40,
    summary: 'Target bab: petakan bidang makna benda sehari-hari dan lingkungan sekitar.',
  },
  {
    chapterNumber: 5,
    title: 'Keluarga Bunyi Lanjutan & Masyarakat',
    subtitle: 'Penguatan bunyi 仓·兆·古·方·青·艮·寺·其·非, kesehatan, dan kehidupan bermasyarakat.',
    dayStart: 41,
    dayEnd: 50,
    summary: 'Target bab: tebak bacaan karakter baru lewat keluarga bunyi yang berulang.',
  },
  {
    chapterNumber: 6,
    title: 'Abstrak, Waktu & Tolok Ukur Akhir',
    subtitle: 'Kata kerja formal, bunyi 莫·直·止, peran orang, waktu, tumbuhan, bingkai, kata hubung, dan evaluasi.',
    dayStart: 51,
    dayEnd: 60,
    summary: 'Target bab: tuntaskan seluruh 600 karakter inti dan lulus tolok ukur Hari 60.',
  },
];

export function Calendar60View({
  progress,
  onToggleDayComplete,
  onStartDayQuiz,
  onOpenFlashcards,
  onRateVocab,
}: Calendar60ViewProps) {
  const todayIso = getTodayIso();
  const nextDay = getNextUncompletedDay(progress.completedDays);
  const nextChapterNumber = Math.min(6, Math.ceil(nextDay / 10));

  const [expandedChapters, setExpandedChapters] = useState<number[]>(() => [nextChapterNumber]);
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);

  const toggleChapter = (chapterNumber: number) => {
    setExpandedChapters((prev) =>
      prev.includes(chapterNumber)
        ? prev.filter((n) => n !== chapterNumber)
        : [...prev, chapterNumber]
    );
  };

  const allExpanded = expandedChapters.length === CALENDAR_CHAPTERS.length;
  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedChapters([nextChapterNumber]);
    } else {
      setExpandedChapters(CALENDAR_CHAPTERS.map((c) => c.chapterNumber));
    }
  };

  const completedCount = progress.completedDays.length;

  const openDayFlashcards = (dayObj: CalendarDay, subCode: string) => {
    onOpenFlashcards(
      `${subCode} · Hari ${dayObj.day} · ${dayObj.focus}`,
      dayObj.seeds.map((s) => ({
        id: `day-${dayObj.day}-${s.char}`,
        front: s.char,
        pinyin: s.pinyin,
        tone: s.tone,
        meaning: s.meaningId || `Fokus Hari ${dayObj.day}: ${dayObj.focus}`,
        detail: `Fokus Hari ${dayObj.day}: ${dayObj.focus} — gunakan radikal & tata letak untuk mengingat maknanya.`,
      }))
    );
  };

  return (
    <section id="kalender-60-hari" className="scroll-mt-20 space-y-4">
      {/* Section Header matching Bagian 1 */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0F172A]">
            Bagian 2 · Peta Cepat 60 Hari (6 Bab · 60 Sub-Bab)
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
            {completedCount} / 60 sub-bab selesai · 6 bab × 10 sub-bab harian dengan metode belajar
            yang sama seperti Bagian 1.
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

      {/* 6 Collapsible Color-Coded Chapters (exact Bagian 1 learning style) */}
      <div className="space-y-4">
        {CALENDAR_CHAPTERS.map((chapter) => {
          const theme = getChapterTheme(chapter.chapterNumber);
          const days = CALENDAR_60_DAYS.filter(
            (d) => d.day >= chapter.dayStart && d.day <= chapter.dayEnd
          );
          const totalSubs = days.length;
          const doneSubs = days.filter((d) => progress.completedDays.includes(d.day)).length;
          const isChapterDone = doneSubs === totalSubs;
          const isChapterActive = chapter.chapterNumber === nextChapterNumber && !isChapterDone;
          const isExpanded = expandedChapters.includes(chapter.chapterNumber);
          const chapterPct = Math.round((doneSubs / totalSubs) * 100);
          const hasDueInChapter = days.some((d) => {
            const item = progress.vocabSrs[`b2:day-${d.day}`];
            return item ? isVocabDue(item, todayIso) : false;
          });

          return (
            <section
              key={chapter.chapterNumber}
              className={`bg-white rounded-2xl border overflow-hidden transition-shadow shadow-[0_2px_8px_rgba(15,23,42,0.04)] ${
                isChapterActive
                  ? `${theme.softBorder} ring-2 ring-offset-0 ring-[#0F172A]/5`
                  : 'border-[#E2E8F0]'
              }`}
            >
              {/* Chapter Header */}
              <button
                type="button"
                onClick={() => toggleChapter(chapter.chapterNumber)}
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
                    {isChapterDone ? <CheckCircle2 className="w-5 h-5" /> : chapter.chapterNumber}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                      <span className={`font-bold ${theme.text}`}>
                        Bab {chapter.chapterNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Hari {chapter.dayStart}–{chapter.dayEnd}
                      </span>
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
                      {hasDueInChapter && !isChapterDone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#BE123C] font-semibold">Ada review wajib</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                      {chapter.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">{chapter.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 pt-2">
                  <span
                    className={`hidden sm:inline font-mono text-xs font-bold tabular-nums ${theme.text}`}
                  >
                    {chapterPct}%
                  </span>
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${theme.badgeBg} ${theme.text}`}
                  >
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

              {/* Expanded 10 Sub-Chapters */}
              {isExpanded && (
                <div className="divide-y divide-[#F1F5F9] bg-white">
                  {days.map((dayObj, idx) => {
                    const subCode = `${chapter.chapterNumber}.${idx + 1}`;
                    const isDone = progress.completedDays.includes(dayObj.day);
                    const isCurrentSub = dayObj.day === nextDay && !isDone;
                    const srsKey = `b2:day-${dayObj.day}`;
                    const srsItem = progress.vocabSrs[srsKey];
                    const curRating: ReadingSrsRating | null =
                      srsItem?.rating ?? (isDone ? 'good' : null);
                    const isDue = srsItem ? isVocabDue(srsItem, todayIso) : false;
                    const dueInfo = formatVocabDueLabel(srsItem, todayIso);

                    return (
                      <div
                        key={dayObj.day}
                        className={`px-5 py-4 sm:pl-[76px] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 transition-colors ${
                          isCurrentSub ? theme.activeRowBg : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                            <span className={`font-mono font-bold ${theme.text}`}>{subCode}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums font-medium">Hari {dayObj.day}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums font-medium">+25 XP</span>
                            {dayObj.isReviewDay && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#B45309] font-semibold">Review / Evaluasi</span>
                              </>
                            )}
                            {isDue && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#BE123C] font-semibold">Jatuh tempo SRS</span>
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
                          </div>

                          <h4 className="text-sm sm:text-base font-bold text-[#0F172A]">
                            {dayObj.focus}
                          </h4>

                          {/* Inline Hanzi Chips with Pinyin & Arti */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {dayObj.seeds.map((seed) => (
                              <button
                                key={`${dayObj.day}-${seed.char}`}
                                type="button"
                                onClick={() => speakHanzi(seed.char)}
                                title={`${seed.char}${seed.pinyin ? ` (${seed.pinyin})` : ''}${
                                  seed.meaningId ? ` — ${seed.meaningId}` : ''
                                }`}
                                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]/90 hover:border-[#5EEAD4] hover:bg-[#F0FDFA]/70 transition-colors"
                              >
                                <span
                                  className={`font-hanzi text-base font-semibold leading-none ${getHanziColorClass(
                                    seed.tone,
                                    progress.hidePinyin
                                  )}`}
                                >
                                  {seed.char}
                                </span>
                                <span className="flex flex-col text-left leading-tight">
                                  {!progress.hidePinyin && seed.pinyin && (
                                    <span className="font-mono text-[10px] font-semibold text-[#0284C7]">
                                      {seed.pinyin}
                                    </span>
                                  )}
                                  {seed.meaningId && (
                                    <span className="text-[9.5px] text-[#475569] max-w-[84px] truncate">
                                      {seed.meaningId}
                                    </span>
                                  )}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Action Controls matching Bagian 1 */}
                        <div className="flex flex-col lg:items-end gap-2 shrink-0 self-start lg:self-center">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedDay(dayObj)}
                              className="px-2.5 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] rounded-lg hover:bg-[#F1F5F9] whitespace-nowrap"
                            >
                              Detail
                            </button>

                            <button
                              type="button"
                              onClick={() => openDayFlashcards(dayObj, subCode)}
                              title={`Flashcard ${subCode}`}
                              aria-label={`Flashcard ${subCode}`}
                              className="p-2 text-[#475569] hover:text-[#0D9488] rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F0FDFA]"
                            >
                              <Layers className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onToggleDayComplete(dayObj.day)}
                              title={
                                isDone
                                  ? `Batal tandai ${subCode} selesai`
                                  : `Tandai ${subCode} selesai`
                              }
                              aria-label={
                                isDone
                                  ? `Batal tandai ${subCode} selesai`
                                  : `Tandai ${subCode} selesai`
                              }
                              className={`btn-tactile w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                                isDone
                                  ? 'bg-[#059669] border-[#059669] text-white'
                                  : 'bg-white border-[#CBD5E1] text-[#94A3B8] hover:border-[#059669] hover:text-[#059669]'
                              }`}
                            >
                              <Check className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onStartDayQuiz(dayObj.day)}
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
                              ) : (
                                <>
                                  Mulai {subCode}
                                  <ChevronRight className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          </div>

                          <div
                            className="grid grid-cols-4 gap-1"
                            role="group"
                            aria-label={`Penilaian SRS Hari ${dayObj.day}`}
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

                  <div
                    className={`px-5 py-3 sm:pl-[76px] text-xs font-medium ${theme.text} ${theme.softBg}`}
                  >
                    {chapter.summary}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Selected Day Study Modal */}
      {selectedDay && (() => {
        const chNum = Math.min(6, Math.ceil(selectedDay.day / 10));
        const subIdx = ((selectedDay.day - 1) % 10) + 1;
        const subCode = `${chNum}.${subIdx}`;
        const theme = getChapterTheme(chNum);

        return (
          <div
            className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setSelectedDay(null)}
          >
            <div
              className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-enter shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <header
                className={`px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4 ${theme.softBg}`}
              >
                <div>
                  <p className={`text-xs font-semibold ${theme.text}`}>
                    Bab {chNum} · Sub-Bab {subCode} · Hari {selectedDay.day} ·{' '}
                    {selectedDay.seeds.length} karakter inti
                    {selectedDay.isReviewDay ? ' · Hari Uji / Review' : ''}
                  </p>
                  <h2 className="text-lg font-bold text-[#0F172A]">{selectedDay.focus}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDay(null)}
                  aria-label="Tutup detail sub-bab"
                  className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-white/70"
                >
                  <X className="w-5 h-5" />
                </button>
              </header>

              <div className="p-6 overflow-y-auto flex-1 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {selectedDay.seeds.map((seed) => {
                    const tMeta = TONE_META[seed.tone];
                    return (
                      <button
                        key={`${selectedDay.day}-detail-${seed.char}`}
                        type="button"
                        onClick={() => speakHanzi(seed.char)}
                        className={`btn-tactile group border rounded-xl p-4 text-center space-y-1.5 transition-colors ${
                          progress.hidePinyin
                            ? 'bg-[#FFF1F2]/60 border-[#FECDD3] hover:border-[#E11D48]'
                            : `${tMeta.bgSoftClass} ${tMeta.borderClass} hover:brightness-95`
                        }`}
                      >
                        <span
                          className={`font-hanzi text-4xl font-medium block ${getHanziColorClass(
                            seed.tone,
                            progress.hidePinyin
                          )}`}
                        >
                          {seed.char}
                        </span>
                        {!progress.hidePinyin ? (
                          <>
                            <p className="font-mono text-sm font-semibold text-[#0F172A]">
                              {seed.pinyin}
                            </p>
                            {seed.meaningId && (
                              <p className="text-xs font-medium text-[#334155] leading-snug">
                                {seed.meaningId}
                              </p>
                            )}
                            <p className={`text-[10px] font-semibold ${tMeta.textClass}`}>
                              {tMeta.short}
                            </p>
                          </>
                        ) : (
                          <>
                            {seed.meaningId && (
                              <p className="text-xs font-medium text-[#475569] leading-snug">
                                {seed.meaningId}
                              </p>
                            )}
                            <p className="text-[11px] text-[#881337]">Ketuk audio</p>
                          </>
                        )}
                        <Volume2 className="w-3.5 h-3.5 mx-auto text-[#64748B] group-hover:text-[#0F766E]" />
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-[#64748B]">
                  Klik kartu huruf mana pun untuk mendengarkan pelafalan Mandarin. Gunakan tombol{' '}
                  <strong>Tutup Pinyin</strong> untuk menguji diri sebelum mencentang selesai.
                </p>
              </div>

              <footer className="px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onToggleDayComplete(selectedDay.day)}
                  className={`btn-tactile inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl border transition-colors ${
                    progress.completedDays.includes(selectedDay.day)
                      ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                      : 'bg-white border-[#CBD5E1] text-[#0F172A] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  {progress.completedDays.includes(selectedDay.day)
                    ? 'Sudah Selesai'
                    : 'Tandai Selesai'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedDay;
                      setSelectedDay(null);
                      openDayFlashcards(target, subCode);
                    }}
                    className="btn-tactile px-4 py-2 text-sm font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-xl hover:bg-[#F1F5F9]"
                  >
                    Flashcard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = selectedDay.day;
                      setSelectedDay(null);
                      onStartDayQuiz(d);
                    }}
                    className={`btn-tactile px-4 py-2 text-sm font-bold text-white border-b-[3px] rounded-xl ${theme.accentBg} ${theme.accentBgHover} ${theme.accentBorderBottom}`}
                  >
                    Mulai Kuis {subCode}
                  </button>
                </div>
              </footer>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
