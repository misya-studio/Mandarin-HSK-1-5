import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpenText,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { HSK_FULL_INDEX } from '../data/hskFullIndex';
import {
  ALL_READING_TEXTS,
  HSK_LEVEL_META,
  HSK_PDF_URL,
  HSK5_PDF_URL,
} from '../data/readingTexts';
import {
  ForgottenWordItem,
  ReadingProgressItem,
  ReadingSrsRating,
  ReadingText,
  UserProgress,
} from '../types/curriculum';
import { emitAudioNotice, getAudioRate } from '../utils/audioPrefs';
import {
  computeReadingScore,
  formatDueLabel,
  formatIntervalShort,
  formatVocabDueLabel,
  getScoreGrade,
  isReadingDue,
  previewSrsInterval,
  RATING_META,
  VOCAB_RATING_COLORS,
} from '../utils/readingSrs';
import { getChapterTheme } from '../utils/chapterTheme';
import { getTodayIso, speakHanzi } from '../utils/tone';

interface ReadingPracticeViewProps {
  progress: UserProgress;
  initialTextId?: string;
  onToggleHidePinyin: () => void;
  onToggleHideIndo: () => void;
  onUpdateReadingProgress: (textId: string, patch: Partial<ReadingProgressItem>) => void;
  onRateReadingText: (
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
  ) => { nextReviewDate?: string; intervalDays: number; xpEarned: number; srsLevel: number };
  onAddForgottenWord: (item: Omit<ForgottenWordItem, 'id' | 'addedAt'>) => void;
  onRateVocab: (word: string, rating: ReadingSrsRating) => void;
}

const SRS_RATINGS: ReadingSrsRating[] = ['again', 'hard', 'good', 'easy'];

export function ReadingPracticeView({
  progress,
  initialTextId,
  onToggleHidePinyin,
  onToggleHideIndo,
  onUpdateReadingProgress,
  onRateReadingText,
  onAddForgottenWord,
  onRateVocab,
}: ReadingPracticeViewProps) {
  const todayIso = getTodayIso();

  const [selectedTextId, setSelectedTextId] = useState<string>(initialTextId || '1.1');
  const [showReader, setShowReader] = useState<boolean>(Boolean(initialTextId));
  const [expandedLevels, setExpandedLevels] = useState<number[]>(() => {
    const firstUnread = ALL_READING_TEXTS.find((t) => !progress.readingProgress[t.id]?.read);
    return [firstUnread?.level ?? 1];
  });

  useEffect(() => {
    if (initialTextId) {
      setSelectedTextId(initialTextId);
      setShowReader(true);
      setPeekedPinyin({});
      setPeekedIndo({});
      setPeekedQuestionIndo({});
      setFullPeekPinyin(false);
      setFullPeekIndo(false);
      setComprehensionMarks({});
      setSessionPinyinPeeks([]);
      setSessionIndoPeeks([]);
      setLastRatedResult(null);
      setVocabListMode('keywords');
    }
  }, [initialTextId]);
  const [peekedPinyin, setPeekedPinyin] = useState<Record<number, boolean>>({});
  const [peekedIndo, setPeekedIndo] = useState<Record<number, boolean>>({});
  const [peekedQuestionIndo, setPeekedQuestionIndo] = useState<Record<number, boolean>>({});
  const [fullTextOpen, setFullTextOpen] = useState(true);
  const [textListOpen, setTextListOpen] = useState(true);
  const [fullPeekPinyin, setFullPeekPinyin] = useState(false);
  const [fullPeekIndo, setFullPeekIndo] = useState(false);
  const [comprehensionMarks, setComprehensionMarks] = useState<Record<number, boolean>>({});
  const [isSpeakingAll, setIsSpeakingAll] = useState(false);

  // Keep per-text/per-sentence peeks synced when global hide flags change
  useEffect(() => {
    setPeekedPinyin({});
    setFullPeekPinyin(false);
  }, [progress.hidePinyin]);

  useEffect(() => {
    setPeekedIndo({});
    setPeekedQuestionIndo({});
    setFullPeekIndo(false);
  }, [progress.hideIndo]);

  // Track unique peeks made during current reading session
  const [sessionPinyinPeeks, setSessionPinyinPeeks] = useState<number[]>([]);
  const [sessionIndoPeeks, setSessionIndoPeeks] = useState<number[]>([]);

  // Feedback card after rating
  const [lastRatedResult, setLastRatedResult] = useState<{
    textId: string;
    rating: ReadingSrsRating;
    score: number;
    intervalDays: number;
    xpEarned: number;
    srsLevel: number;
  } | null>(null);

  const [vocabListMode, setVocabListMode] = useState<'keywords' | 'all'>('keywords');

  const dueTexts = useMemo(() => {
    return ALL_READING_TEXTS.filter((t) =>
      isReadingDue(progress.readingProgress[t.id], todayIso)
    );
  }, [progress.readingProgress, todayIso]);

  const filteredTexts = ALL_READING_TEXTS;

  const currentText: ReadingText = useMemo(() => {
    return filteredTexts.find((t) => t.id === selectedTextId) ?? ALL_READING_TEXTS[0];
  }, [filteredTexts, selectedTextId]);

  const currentIndexInFiltered = filteredTexts.findIndex((t) => t.id === currentText.id);

  const stats = useMemo(() => {
    const entries = Object.values(progress.readingProgress);
    const scored = entries
      .map((e) => e.score)
      .filter((s): s is number => typeof s === 'number');
    const avgScore =
      scored.length > 0
        ? Math.round(scored.reduce((sum, s) => sum + s, 0) / scored.length)
        : 0;
    const totalPoints = scored.reduce((sum, s) => sum + s, 0);
    return {
      readCount: entries.filter((e) => e.read).length,
      dueCount: dueTexts.length,
      avgScore,
      scoredCount: scored.length,
      totalPoints,
      total: ALL_READING_TEXTS.length,
    };
  }, [progress.readingProgress, dueTexts.length]);

  const forgottenWordSet = useMemo(
    () => new Set(progress.forgottenWords.map((w) => w.word)),
    [progress.forgottenWords]
  );

  const masteredVocabSet = useMemo(
    () => new Set(progress.masteredVocab),
    [progress.masteredVocab]
  );

  const textVocab = useMemo(() => {
    if (!currentText) return [];
    const seen = new Set<string>();
    const list: { word: string; pinyin: string; meaning: string; isKeyWord: boolean }[] = [];

    for (const kw of currentText.keyWords) {
      if (seen.has(kw.word)) continue;
      seen.add(kw.word);
      list.push({ word: kw.word, pinyin: kw.pinyin, meaning: kw.meaning, isKeyWord: true });
    }

    for (const idxWord of HSK_FULL_INDEX) {
      if (idxWord.sourceTextId !== currentText.id) continue;
      if (seen.has(idxWord.word)) continue;
      seen.add(idxWord.word);
      list.push({
        word: idxWord.word,
        pinyin: idxWord.pinyin,
        meaning: idxWord.meaning,
        isKeyWord: false,
      });
    }

    return list;
  }, [currentText]);

  const getWordRating = (word: string): ReadingSrsRating | null => {
    const srs = progress.vocabSrs[word];
    if (srs?.rating) return srs.rating;
    if (forgottenWordSet.has(word)) return 'again';
    if (masteredVocabSet.has(word)) return 'good';
    return null;
  };

  const masteredTextVocabCount = textVocab.filter((v) => {
    const r = getWordRating(v.word);
    return r === 'good' || r === 'easy';
  }).length;

  const displayedVocab =
    currentText && currentText.keyWords.length > 0 && vocabListMode === 'keywords'
      ? textVocab.filter((v) => v.isKeyWord)
      : textVocab;

  const currentMeta = currentText ? HSK_LEVEL_META[currentText.level] : HSK_LEVEL_META[1];
  const currentProg = currentText ? progress.readingProgress[currentText.id] ?? {} : {};
  const currentDue = formatDueLabel(currentProg, todayIso);
  const currentBestGrade =
    typeof currentProg.bestScore === 'number' ? getScoreGrade(currentProg.bestScore) : null;

  const activePinyinPeekCount = currentText.sentences.reduce(
    (sum, _, idx) => sum + (peekedPinyin[idx] ? 1 : 0),
    0
  );
  const activeIndoPeekCount = currentText.sentences.reduce(
    (sum, _, idx) => sum + (peekedIndo[idx] ? 1 : 0),
    0
  );

  const hasAnyPeek =
    fullPeekPinyin ||
    fullPeekIndo ||
    activePinyinPeekCount > 0 ||
    activeIndoPeekCount > 0 ||
    Object.values(peekedQuestionIndo).some(Boolean);

  const compTotal = currentText?.comprehension.length ?? 0;
  const compCorrect = currentText
    ? currentText.comprehension.reduce(
        (sum, _, idx) => sum + (comprehensionMarks[idx] ? 1 : 0),
        0
      )
    : 0;

  const resetSessionState = () => {
    setPeekedPinyin({});
    setPeekedIndo({});
    setPeekedQuestionIndo({});
    setFullPeekPinyin(false);
    setFullPeekIndo(false);
    setComprehensionMarks({});
    setSessionPinyinPeeks([]);
    setSessionIndoPeeks([]);
    setLastRatedResult(null);
    setVocabListMode('keywords');
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingAll(false);
  };

  const handleSelectText = (id: string) => {
    stopSpeech();
    setSelectedTextId(id);
    setShowReader(true);
    resetSessionState();
  };

  const toggleLevel = (lvl: number) => {
    setExpandedLevels((prev) =>
      prev.includes(lvl) ? prev.filter((x) => x !== lvl) : [...prev, lvl]
    );
  };

  const allLevelsExpanded = expandedLevels.length === 5;
  const handleToggleAllLevels = () => {
    if (allLevelsExpanded) {
      const firstUnread = ALL_READING_TEXTS.find((t) => !progress.readingProgress[t.id]?.read);
      setExpandedLevels([firstUnread?.level ?? 1]);
    } else {
      setExpandedLevels([1, 2, 3, 4, 5]);
    }
  };

  const handleToggleFullPinyinPeek = () => {
    const nextVal = !fullPeekPinyin;
    setFullPeekPinyin(nextVal);
    if (nextVal) {
      const nextMap: Record<number, boolean> = {};
      const allIdxs: number[] = [];
      currentText.sentences.forEach((_, i) => {
        nextMap[i] = true;
        allIdxs.push(i);
      });
      setPeekedPinyin(nextMap);
      setSessionPinyinPeeks((prev) => Array.from(new Set([...prev, ...allIdxs])));
    } else {
      setPeekedPinyin({});
    }
  };

  const handleToggleFullIndoPeek = () => {
    const nextVal = !fullPeekIndo;
    setFullPeekIndo(nextVal);
    if (nextVal) {
      const nextMap: Record<number, boolean> = {};
      const allIdxs: number[] = [];
      currentText.sentences.forEach((_, i) => {
        nextMap[i] = true;
        allIdxs.push(i);
      });
      setPeekedIndo(nextMap);
      setSessionIndoPeeks((prev) => Array.from(new Set([...prev, ...allIdxs])));
    } else {
      setPeekedIndo({});
    }
  };

  const handleToggleSentencePinyinPeek = (idx: number) => {
    const nextVal = !peekedPinyin[idx];
    const nextMap = { ...peekedPinyin, [idx]: nextVal };
    setPeekedPinyin(nextMap);
    const allOpen =
      currentText.sentences.length > 0 &&
      currentText.sentences.every((_, i) => Boolean(nextMap[i]));
    setFullPeekPinyin(allOpen);
    if (nextVal && !sessionPinyinPeeks.includes(idx)) {
      setSessionPinyinPeeks((prev) => [...prev, idx]);
    }
  };

  const handleToggleSentenceIndoPeek = (idx: number) => {
    const nextVal = !peekedIndo[idx];
    const nextMap = { ...peekedIndo, [idx]: nextVal };
    setPeekedIndo(nextMap);
    const allOpen =
      currentText.sentences.length > 0 &&
      currentText.sentences.every((_, i) => Boolean(nextMap[i]));
    setFullPeekIndo(allOpen);
    if (nextVal && !sessionIndoPeeks.includes(idx)) {
      setSessionIndoPeeks((prev) => [...prev, idx]);
    }
  };

  const handleRate = (rating: ReadingSrsRating) => {
    if (!currentText) return;
    const score = computeReadingScore({
      rating,
      hidePinyin: progress.hidePinyin,
      hideIndo: progress.hideIndo,
      pinyinPeekCount: sessionPinyinPeeks.length,
      indoPeekCount: sessionIndoPeeks.length,
      totalSentences: currentText.sentences.length,
      comprehensionCorrect: compTotal > 0 ? compCorrect : undefined,
      comprehensionTotal: compTotal > 0 ? compTotal : undefined,
    });
    const peekCount = sessionPinyinPeeks.length + sessionIndoPeeks.length;
    const res = onRateReadingText(currentText.id, rating, score, {
      peekCount,
      hidePinyin: progress.hidePinyin,
      pinyinPeekCount: sessionPinyinPeeks.length,
      comprehensionCorrect: compTotal > 0 ? compCorrect : undefined,
      comprehensionTotal: compTotal > 0 ? compTotal : undefined,
    });
    setLastRatedResult({
      textId: currentText.id,
      rating,
      score,
      intervalDays: res.intervalDays,
      xpEarned: res.xpEarned,
      srsLevel: res.srsLevel,
    });
  };

  const handleNextAfterRate = () => {
    if (currentIndexInFiltered >= 0 && currentIndexInFiltered < filteredTexts.length - 1) {
      handleSelectText(filteredTexts[currentIndexInFiltered + 1].id);
    } else {
      setLastRatedResult(null);
    }
  };

  const handleSpeakAll = () => {
    if (!currentText) return;
    if (isSpeakingAll) {
      stopSpeech();
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      emitAudioNotice('Browser ini tidak mendukung audio pelafalan otomatis.', 'missing-voice');
      return;
    }
    const fullText = currentText.sentences.map((s) => s.hanzi).join(' ');
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(fullText);
      utterance.lang = 'zh-CN';
      utterance.rate = getAudioRate();
      const voices = window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find((v) => v.lang === 'zh-CN') || voices.find((v) => v.lang.startsWith('zh'));
      if (zhVoice) {
        utterance.voice = zhVoice;
      } else if (voices.length > 0) {
        emitAudioNotice(
          'Suara Mandarin (zh-CN) belum tersedia di perangkat ini; memakai suara default.',
          'missing-voice'
        );
      }
      utterance.onend = () => setIsSpeakingAll(false);
      utterance.onerror = () => setIsSpeakingAll(false);
      setIsSpeakingAll(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeakingAll(false);
    }
  };

  const handleAddKeyWord = (word: string, pinyin: string, meaning: string) => {
    if (!currentText || forgottenWordSet.has(word)) return;
    onAddForgottenWord({
      word,
      pinyin,
      meaning,
      mySentence: '',
      sourceTextId: currentText.id,
    });
  };

  const firstUnreadText =
    ALL_READING_TEXTS.find((t) => !progress.readingProgress[t.id]?.read) ?? ALL_READING_TEXTS[0];

  const visibleLevels: (1 | 2 | 3 | 4 | 5)[] = [1, 2, 3, 4, 5];

  return (
    <div className="space-y-8 animate-enter">
      {/* Lively Gradient Banner matching Bagian 1 & Bagian 2 */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0F766E] via-[#0284C7] to-[#4F46E5] p-6 sm:p-8 text-white shadow-[0_10px_30px_-12px_rgba(2,132,199,0.45)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#E0F2FE]">
            Buku Review HSK 3.0 · 5 Bab · {stats.total} Teks Interaktif
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Jalur Bacaan HSK 1–5
          </h1>
          <p className="text-sm sm:text-base text-white/90 leading-relaxed">
            Baca {stats.total} teks pilihan HSK 1–5 dengan gaya belajar bertahap yang sama seperti
            Bagian 1 dan Bagian 2. Nilai pemahamanmu untuk menjadwalkan review otomatis di Kuis.
          </p>

            {/* Quick KPI Stats */}
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display font-extrabold text-xl tabular-nums">
                  {stats.readCount}/{stats.total}
                </span>
                <span className="text-white/80 text-xs">teks dinilai</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display font-extrabold text-xl tabular-nums">
                  {stats.dueCount}
                </span>
                <span className="text-white/80 text-xs">perlu review</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display font-extrabold text-xl tabular-nums">
                  {stats.scoredCount > 0 ? stats.avgScore : '—'}
                </span>
                <span className="text-white/80 text-xs">rata-rata skor</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display font-extrabold text-xl tabular-nums">
                  {stats.totalPoints}
                </span>
                <span className="text-white/80 text-xs">total skor</span>
              </div>
            </div>
          </div>

          {/* Global Controls matching Bagian 1 */}
          <div className="flex flex-wrap lg:flex-col items-stretch gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleHidePinyin}
                className={`btn-tactile inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                  progress.hidePinyin
                    ? 'bg-[#FFE4E6] text-[#9F1239] border-[#FDA4AF]'
                    : 'bg-white/15 text-white border-white/30 hover:bg-white/25'
                }`}
              >
                {progress.hidePinyin ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
                Pinyin: {progress.hidePinyin ? 'Sembunyi' : 'Tampil'}
              </button>

              <button
                type="button"
                onClick={onToggleHideIndo}
                className={`btn-tactile inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                  progress.hideIndo
                    ? 'bg-[#1E293B] text-white border-[#0F172A]'
                    : 'bg-white/15 text-white border-white/30 hover:bg-white/25'
                }`}
              >
                {progress.hideIndo ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
                B. Indo: {progress.hideIndo ? 'Sembunyi' : 'Tampil'}
              </button>

              <button
                type="button"
                onClick={() => handleSelectText(firstUnreadText.id)}
                className="btn-tactile inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-[#0F766E] bg-white rounded-xl border-b-[3px] border-[#CBD5E1] hover:bg-[#F0FDFA] whitespace-nowrap shrink-0 shadow-sm"
              >
                <BookOpenText className="w-4 h-4" />
                Lanjut {firstUnreadText.id}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href={HSK_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                PDF HSK 1–4 (74 teks · 1.979 kata)
              </a>
              <a
                href={HSK5_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                PDF HSK 5 (74 teks · 1.595 kata)
              </a>
            </div>
          </div>
      </section>

      {!showReader ? (
        /* HSK 1–5 Collapsible Color-Coded Chapters matching Bagian 1 & Bagian 2 */
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                HSK 1–5 · Bab & Teks Bacaan (5 Bab · {stats.total} Teks)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                {stats.readCount} / {stats.total} teks selesai · Setiap level memakai kartu bab
                berwarna agar konsisten dengan Bagian 1 dan Bagian 2.
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleAllLevels}
              className="text-xs font-semibold text-[#0F766E] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              {allLevelsExpanded ? 'Tutup semua bab' : 'Buka semua bab'}
            </button>
          </div>

          <div className="space-y-4">
            {visibleLevels.map((lvl) => {
              const theme = getChapterTheme(lvl);
              const meta = HSK_LEVEL_META[lvl];
              const texts = ALL_READING_TEXTS.filter((t) => t.level === lvl);
              const readCount = texts.filter((t) => progress.readingProgress[t.id]?.read).length;
              const isChapterDone = readCount === texts.length;
              const isChapterActive = firstUnreadText.level === lvl && !isChapterDone;
              const isExpanded = expandedLevels.includes(lvl);
              const chapterPct = Math.round((readCount / Math.max(1, texts.length)) * 100);
              const scored = texts
                .map((t) => progress.readingProgress[t.id]?.score)
                .filter((s): s is number => typeof s === 'number');
              const avgScore =
                scored.length > 0
                  ? Math.round(scored.reduce((sum, s) => sum + s, 0) / scored.length)
                  : null;
              const dueInLevel = texts.filter((t) =>
                isReadingDue(progress.readingProgress[t.id], todayIso)
              ).length;

              return (
                <section
                  key={lvl}
                  className={`bg-white rounded-2xl border overflow-hidden transition-shadow shadow-[0_2px_8px_rgba(15,23,42,0.04)] ${
                    isChapterActive
                      ? `${theme.softBorder} ring-2 ring-offset-0 ring-[#0F172A]/5`
                      : 'border-[#E2E8F0]'
                  }`}
                >
                  {/* Color-Coded Chapter Header */}
                  <button
                    type="button"
                    onClick={() => toggleLevel(lvl)}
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
                        {isChapterDone ? <CheckCircle2 className="w-5 h-5" /> : lvl}
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                          <span className={`font-bold ${theme.text}`}>Bab {lvl} · {meta.label}</span>
                          <span aria-hidden="true">·</span>
                          <span>{meta.wordCount}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {readCount}/{texts.length} teks
                          </span>
                          {avgScore !== null && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono font-semibold text-[#334155]">
                                Rata-rata {avgScore}
                              </span>
                            </>
                          )}
                          {dueInLevel > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#BE123C] font-semibold">
                                {dueInLevel} perlu review
                              </span>
                            </>
                          )}
                          {isChapterDone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className={`font-semibold ${theme.text}`}>Selesai</span>
                            </>
                          )}
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                          Bacaan {meta.label}
                        </h3>
                        <p className="text-sm text-[#475569] leading-relaxed">{meta.summary}</p>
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

                  {/* Expanded Sub-Chapters (Texts) */}
                  {isExpanded && (
                    <div className="divide-y divide-[#F1F5F9] bg-white">
                      {texts.map((text) => {
                        const p = progress.readingProgress[text.id];
                        const isDone = Boolean(p?.read);
                        const isCurrentSub = text.id === firstUnreadText.id && !isDone;
                        const due = formatDueLabel(p, todayIso);
                        const hasScore = typeof p?.score === 'number';
                        const grade = hasScore ? getScoreGrade(p!.score!) : null;
                        const previewSentence = text.sentences[0];

                        return (
                          <div
                            key={text.id}
                            className={`px-5 py-4 sm:pl-[76px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-colors ${
                              isCurrentSub ? theme.activeRowBg : 'hover:bg-[#F8FAFC]'
                            }`}
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                                <span className={`font-mono font-bold ${theme.text}`}>
                                  {text.id}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums font-medium">
                                  {text.sentences.length} kalimat
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums font-medium">
                                  {text.keyWords.length} kata kunci
                                </span>
                                {hasScore && grade && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className={`font-mono font-semibold ${grade.textClass}`}>
                                      Skor {p!.score} ({grade.grade})
                                    </span>
                                  </>
                                )}
                                {(due.status === 'due' || due.status === 'overdue') && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-[#BE123C] font-semibold">
                                      {due.label}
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
                                {text.title}
                              </h4>

                              {previewSentence && (
                                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed font-hanzi truncate">
                                  {previewSentence.hanzi}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleSelectText(text.id)}
                              className={`btn-tactile inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl whitespace-nowrap shrink-0 self-start sm:self-center ${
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
                                  Baca Ulang
                                </>
                              ) : (
                                <>
                                  Baca {text.id}
                                  <ChevronRight className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}

                      <div
                        className={`px-5 py-3 sm:pl-[76px] text-xs font-medium ${theme.text} ${theme.softBg}`}
                      >
                        Target bab: baca {meta.label} ({texts.length} teks) tanpa intipan pinyin dan
                        nilai kosakata baru agar masuk antrean review di Kuis.
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </section>
      ) : (
        /* Reader Layout */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setShowReader(false);
                }}
                className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#0F766E] bg-white border border-[#99F6E4] rounded-xl hover:bg-[#F0FDFA]"
              >
                <ChevronLeft className="w-4 h-4" />
                Kembali ke Daftar Bab HSK
              </button>

              <button
                type="button"
                onClick={() => setTextListOpen((prev) => !prev)}
                className={`btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors ${
                  textListOpen
                    ? 'text-[#475569] bg-white border-[#CBD5E1] hover:bg-[#F8FAFC]'
                    : 'text-[#0F766E] bg-[#F0FDFA] border-[#99F6E4] hover:bg-[#CCFBF1]/60'
                }`}
                aria-expanded={textListOpen}
              >
                {textListOpen ? (
                  <>
                    <PanelLeftClose className="w-4 h-4" />
                    Minimize Daftar Teks
                  </>
                ) : (
                  <>
                    <PanelLeftOpen className="w-4 h-4" />
                    Tampilkan Daftar Teks ({filteredTexts.length})
                  </>
                )}
              </button>
            </div>
          </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Text Selector */}
          {textListOpen && (
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#E2E8F0] p-3 shadow-sm">
            <div className="px-2 pb-2.5 mb-2 border-b border-[#F1F5F9] flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Daftar Teks ({filteredTexts.length})
              </span>
              <button
                type="button"
                onClick={() => setTextListOpen(false)}
                className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                title="Minimize daftar teks"
                aria-label="Minimize daftar teks"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 max-h-[580px] overflow-y-auto pr-1">
              {filteredTexts.map((text) => {
                const selected = text.id === currentText?.id;
                const p = progress.readingProgress[text.id];
                const meta = HSK_LEVEL_META[text.level];
                const due = formatDueLabel(p, todayIso);
                const hasScore = typeof p?.score === 'number';
                const grade = hasScore ? getScoreGrade(p!.score!) : null;

                return (
                  <button
                    key={text.id}
                    type="button"
                    onClick={() => handleSelectText(text.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                      selected
                        ? 'bg-[#F0FDFA] border-[#5EEAD4] shadow-sm'
                        : 'bg-white border-transparent hover:bg-[#F8FAFC] hover:border-[#E2E8F0]'
                    }`}
                  >
                    <div
                      className={`mt-0.5 text-xs font-mono font-bold px-2 py-0.5 rounded-md shrink-0 ${
                        selected
                          ? 'bg-[#0D9488] text-white'
                          : `${meta.badgeBg} ${meta.badgeText}`
                      }`}
                    >
                      {text.id}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold truncate ${
                            selected ? 'text-[#0F766E]' : 'text-[#0F172A]'
                          }`}
                        >
                          {text.title}
                        </span>
                        {hasScore && grade ? (
                          <span
                            className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${grade.badgeClass}`}
                          >
                            {p!.score}
                          </span>
                        ) : p?.read ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                        <span className="text-[#64748B]">{meta.label}</span>
                        {typeof p?.srsLevel === 'number' && (
                          <span className="text-[#0F766E] font-semibold">
                            · Lv.{p.srsLevel}
                          </span>
                        )}
                        <span
                          className={`font-semibold ${
                            due.status === 'overdue'
                              ? 'text-rose-600'
                              : due.status === 'due'
                              ? 'text-amber-600'
                              : due.status === 'scheduled'
                              ? 'text-[#0284C7]'
                              : 'text-[#94A3B8]'
                          }`}
                        >
                          · {due.label}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
          )}

          {/* Right: Active Text Reader */}
          {currentText && (
            <article className={`${textListOpen ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-5`}>
              {/* Reader Card */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
                {/* Top Reader Header */}
                <div className="px-5 sm:px-7 py-5 bg-gradient-to-r from-[#F8FAFC] to-white border-b border-[#E2E8F0]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#64748B]">
                        <span className={`${currentMeta.badgeText} uppercase tracking-wider`}>
                          {currentMeta.label} · {currentMeta.wordCount}
                        </span>
                        <span>·</span>
                        <span className="font-mono">Teks {currentText.id}</span>
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                        {currentText.title}
                      </h2>
                    </div>

                    {/* Prev / Next */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={currentIndexInFiltered <= 0}
                        onClick={() =>
                          handleSelectText(filteredTexts[currentIndexInFiltered - 1].id)
                        }
                        className="p-2 rounded-xl border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-35 disabled:cursor-not-allowed"
                        aria-label="Teks sebelumnya"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={
                          currentIndexInFiltered < 0 ||
                          currentIndexInFiltered >= filteredTexts.length - 1
                        }
                        onClick={() =>
                          handleSelectText(filteredTexts[currentIndexInFiltered + 1].id)
                        }
                        className="p-2 rounded-xl border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-35 disabled:cursor-not-allowed"
                        aria-label="Teks berikutnya"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Per-Text Score & SRS Status Strip */}
                  <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="px-3 py-2 rounded-xl bg-white border border-[#E2E8F0]">
                      <div className="text-[#64748B] flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-[#0D9488]" />
                        Skor Terakhir
                      </div>
                      <div className="font-display font-extrabold text-sm text-[#0F172A] mt-0.5 tabular-nums">
                        {typeof currentProg.score === 'number'
                          ? `${currentProg.score}/100 (${getScoreGrade(currentProg.score).grade})`
                          : 'Belum dinilai'}
                      </div>
                    </div>

                    <div className="px-3 py-2 rounded-xl bg-white border border-[#E2E8F0]">
                      <div className="text-[#64748B] flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        Skor Terbaik
                      </div>
                      <div
                        className={`font-display font-extrabold text-sm mt-0.5 tabular-nums ${
                          currentBestGrade ? currentBestGrade.textClass : 'text-[#0F172A]'
                        }`}
                      >
                        {typeof currentProg.bestScore === 'number'
                          ? `${currentProg.bestScore}/100`
                          : '—'}
                      </div>
                    </div>

                    <div className="px-3 py-2 rounded-xl bg-white border border-[#E2E8F0]">
                      <div className="text-[#64748B] flex items-center gap-1">
                        <CalendarClock className="w-3.5 h-3.5 text-[#0284C7]" />
                        Jadwal Review
                      </div>
                      <div
                        className={`font-display font-extrabold text-sm mt-0.5 ${
                          currentDue.status === 'overdue'
                            ? 'text-rose-600'
                            : currentDue.status === 'due'
                            ? 'text-amber-600'
                            : currentDue.status === 'scheduled'
                            ? 'text-[#0284C7]'
                            : 'text-[#64748B]'
                        }`}
                      >
                        {currentDue.label}
                      </div>
                    </div>

                    <div className="px-3 py-2 rounded-xl bg-white border border-[#E2E8F0]">
                      <div className="text-[#64748B]">Level SRS · Sesi</div>
                      <div className="font-display font-extrabold text-sm text-[#0F172A] mt-0.5 tabular-nums">
                        Lv.{currentProg.srsLevel ?? 0} · {currentProg.reviewCount ?? 0}×
                      </div>
                    </div>
                  </div>

                  {/* Inline Reader Toolbar */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSpeakAll}
                      className={`btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border-b-[2px] whitespace-nowrap shrink-0 ${
                        isSpeakingAll
                          ? 'bg-rose-600 text-white border-rose-800'
                          : 'bg-[#0284C7] text-white border-[#0369A1] hover:bg-[#0369A1]'
                      }`}
                    >
                      {isSpeakingAll ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          Hentikan Audio
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          Putar Semua
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={onToggleHidePinyin}
                      title={
                        progress.hidePinyin && activePinyinPeekCount > 0
                          ? 'Mode global sembunyi, sebagian kalimat sedang diintip'
                          : undefined
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                        progress.hidePinyin
                          ? 'bg-[#FFF1F2] text-[#881337] border-[#FECDD3]'
                          : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {progress.hidePinyin ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      Pinyin:{' '}
                      {progress.hidePinyin
                        ? activePinyinPeekCount > 0
                          ? `Sembunyi (${activePinyinPeekCount}/${currentText.sentences.length})`
                          : 'Sembunyi'
                        : 'Tampil'}
                    </button>

                    <button
                      type="button"
                      onClick={onToggleHideIndo}
                      title={
                        progress.hideIndo && activeIndoPeekCount > 0
                          ? 'Mode global sembunyi, sebagian kalimat sedang diintip'
                          : undefined
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                        progress.hideIndo
                          ? 'bg-[#F1F5F9] text-[#0F172A] border-[#94A3B8]'
                          : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {progress.hideIndo ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      B. Indo:{' '}
                      {progress.hideIndo
                        ? activeIndoPeekCount > 0
                          ? `Sembunyi (${activeIndoPeekCount}/${currentText.sentences.length})`
                          : 'Sembunyi'
                        : 'Tampil'}
                    </button>

                    {hasAnyPeek && (
                      <button
                        type="button"
                        onClick={() => {
                          setPeekedPinyin({});
                          setPeekedIndo({});
                          setPeekedQuestionIndo({});
                          setFullPeekPinyin(false);
                          setFullPeekIndo(false);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Tutup intipan
                      </button>
                    )}

                    {(progress.hidePinyin || progress.hideIndo) && (
                      <span className="ml-auto text-[11px] font-semibold text-[#64748B] tabular-nums">
                        Intipan sesi: {sessionPinyinPeeks.length + sessionIndoPeeks.length}
                      </span>
                    )}
                  </div>
                </div>

                {/* Full Continuous Reading Text Panel */}
                {(() => {
                  const showFullPinyin = !progress.hidePinyin || fullPeekPinyin;
                  const showFullIndo = !progress.hideIndo || fullPeekIndo;
                  const fullHanzi = currentText.sentences.map((s) => s.hanzi.trim()).join('');
                  const fullPinyin = currentText.sentences.map((s) => s.pinyin.trim()).join(' ');
                  const fullIndo = currentText.sentences.map((s) => s.indo.trim()).join(' ');

                  return (
                    <section className="px-5 sm:px-7 py-5 bg-[#F0FDFA]/45 border-b border-[#CCFBF1] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <BookOpenText className="w-4 h-4 text-[#0F766E] shrink-0" />
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                            Teks Utuh
                          </h3>
                          <span className="text-[11px] text-[#64748B]">
                            · {currentText.sentences.length} kalimat dalam satu paragraf
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={handleSpeakAll}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                              isSpeakingAll
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-white text-[#0284C7] border-[#BAE6FD] hover:bg-[#F0F9FF]'
                            }`}
                          >
                            {isSpeakingAll ? (
                              <>
                                <Square className="w-3 h-3 fill-current" />
                                Stop
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" />
                                Putar
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setFullTextOpen((prev) => !prev)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#0F766E] bg-white border border-[#99F6E4] hover:bg-[#CCFBF1]/40 transition-colors"
                          >
                            {fullTextOpen ? (
                              <>
                                Tutup
                                <ChevronDown className="w-3.5 h-3.5 rotate-180 transition-transform" />
                              </>
                            ) : (
                              <>
                                Buka
                                <ChevronDown className="w-3.5 h-3.5 transition-transform" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {fullTextOpen && (
                        <div className="bg-white rounded-xl border border-[#CCFBF1] p-4 sm:p-5 space-y-3 shadow-[0_1px_4px_rgba(15,118,110,0.05)]">
                          <p
                            className={`font-hanzi text-xl sm:text-[22px] leading-[1.95] font-medium tracking-wide transition-colors ${
                              !showFullPinyin ? 'text-[#881337]' : 'text-[#0F172A]'
                            }`}
                          >
                            {fullHanzi}
                          </p>

                          {showFullPinyin && (
                            <p className="text-sm sm:text-[15px] text-[#0284C7] font-medium leading-relaxed pt-2 border-t border-[#F1F5F9]">
                              {fullPinyin}
                            </p>
                          )}

                          {showFullIndo && (
                            <p className="text-sm text-[#475569] leading-relaxed italic pt-2 border-t border-[#F1F5F9]">
                              {fullIndo}
                            </p>
                          )}

                          {(progress.hidePinyin || progress.hideIndo) && (
                            <div className="pt-1 flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                              {progress.hidePinyin && (
                                <button
                                  type="button"
                                  onClick={handleToggleFullPinyinPeek}
                                  className="text-[#881337] hover:underline"
                                >
                                  {fullPeekPinyin ? 'Sembunyikan Semua Pinyin' : 'Lihat Semua Pinyin'}
                                </button>
                              )}
                              {progress.hideIndo && (
                                <button
                                  type="button"
                                  onClick={handleToggleFullIndoPeek}
                                  className="text-[#475569] hover:text-[#0F172A] hover:underline"
                                >
                                  {fullPeekIndo ? 'Sembunyikan Semua B. Indo' : 'Lihat Semua B. Indo'}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  );
                })()}

                {/* Sentences */}
                <div className="px-5 sm:px-7 pt-4 pb-1 flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    Rincian Per Kalimat
                  </span>
                </div>
                <div className="divide-y divide-[#F1F5F9] px-5 sm:px-7 py-2">
                  {currentText.sentences.map((sentence, idx) => {
                    const showPinyin = !progress.hidePinyin || Boolean(peekedPinyin[idx]);
                    const showIndo = !progress.hideIndo || Boolean(peekedIndo[idx]);

                    return (
                      <div key={idx} className="py-4 flex items-start gap-3 sm:gap-4">
                        <div className="flex flex-col items-center gap-1.5 pt-1 shrink-0">
                          <span className="text-[11px] font-mono font-semibold text-[#94A3B8]">
                            {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakHanzi(sentence.hanzi)}
                            className="p-1.5 rounded-lg bg-[#F0F9FF] text-[#0284C7] hover:bg-[#E0F2FE] transition-colors"
                            aria-label={`Putar kalimat ${idx + 1}`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <p
                            className={`font-hanzi text-xl sm:text-[23px] leading-[1.65] font-medium tracking-wide transition-colors ${
                              !showPinyin ? 'text-[#881337]' : 'text-[#0F172A]'
                            }`}
                          >
                            {sentence.hanzi}
                          </p>

                          {showPinyin && (
                            <p className="text-sm sm:text-[15px] text-[#0284C7] font-medium leading-relaxed">
                              {sentence.pinyin}
                            </p>
                          )}

                          {showIndo && (
                            <p className="text-sm text-[#475569] leading-relaxed italic">
                              {sentence.indo}
                            </p>
                          )}

                          {/* Per-sentence peek controls when globally hidden */}
                          {(progress.hidePinyin || progress.hideIndo) && (
                            <div className="pt-1 flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                              {progress.hidePinyin && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleSentencePinyinPeek(idx)}
                                  className="text-[#881337] hover:underline"
                                >
                                  {peekedPinyin[idx] ? 'Sembunyikan Pinyin' : 'Lihat Pinyin'}
                                </button>
                              )}
                              {progress.hideIndo && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleSentenceIndoPeek(idx)}
                                  className="text-[#475569] hover:text-[#0F172A] hover:underline"
                                >
                                  {peekedIndo[idx] ? 'Sembunyikan B. Indo' : 'Lihat B. Indo'}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Spaced Repetition Rating & Score Panel */}
                <div className="px-5 sm:px-7 py-5 bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9]/70 border-t border-[#E2E8F0] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#0F172A]">
                        Selesai Membaca? Nilai Pemahamanmu (Spaced Repetition)
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        Skor dihitung dari tingkat pemahaman, mode tutup Pinyin/B. Indo, intipan,
                        dan cek pemahaman.
                      </p>
                    </div>
                  </div>

                  {lastRatedResult && lastRatedResult.textId === currentText.id ? (
                    <div className="rounded-2xl bg-white border border-emerald-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-display font-extrabold text-xl shrink-0 border border-emerald-200">
                          {getScoreGrade(lastRatedResult.score).grade}
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                            <span className="font-display font-extrabold text-lg text-[#0F172A] tabular-nums">
                              Skor {lastRatedResult.score}/100
                            </span>
                            <span className="text-xs font-bold text-emerald-700">
                              +{lastRatedResult.xpEarned} XP
                            </span>
                            <span className="text-xs text-[#64748B]">
                              · {getScoreGrade(lastRatedResult.score).label}
                            </span>
                          </div>
                          <p className="text-xs text-[#475569]">
                            Tersimpan di jadwal Spaced Repetition: ulangi lagi{' '}
                            {lastRatedResult.intervalDays <= 0 ? (
                              <strong>hari ini</strong>
                            ) : (
                              <>
                                dalam{' '}
                                <strong>{formatIntervalShort(lastRatedResult.intervalDays)}</strong>
                              </>
                            )}{' '}
                            (Level SRS {lastRatedResult.srsLevel}).
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setLastRatedResult(null)}
                          className="px-3 py-2 rounded-xl text-xs font-bold border border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                        >
                          Nilai Ulang
                        </button>
                        <button
                          type="button"
                          onClick={handleNextAfterRate}
                          className="btn-tactile px-4 py-2 rounded-xl text-xs font-bold bg-[#0D9488] border-b-[3px] border-[#0F766E] text-white hover:bg-[#0F766E] whitespace-nowrap"
                        >
                          Teks Berikutnya →
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {SRS_RATINGS.map((rating) => {
                        const meta = RATING_META[rating];
                        const preview = previewSrsInterval(currentProg, rating);
                        const estScore = computeReadingScore({
                          rating,
                          hidePinyin: progress.hidePinyin,
                          hideIndo: progress.hideIndo,
                          pinyinPeekCount: sessionPinyinPeeks.length,
                          indoPeekCount: sessionIndoPeeks.length,
                          totalSentences: currentText.sentences.length,
                          comprehensionCorrect: compTotal > 0 ? compCorrect : undefined,
                          comprehensionTotal: compTotal > 0 ? compTotal : undefined,
                        });
                        return (
                          <button
                            key={rating}
                            type="button"
                            onClick={() => handleRate(rating)}
                            className={`btn-tactile rounded-2xl border border-b-[3px] px-3 py-3 text-left transition-all flex flex-col justify-between gap-1.5 ${meta.btnClass}`}
                          >
                            <div>
                              <div className="font-display font-extrabold text-sm">
                                {meta.label}
                              </div>
                              <div className="text-[11px] opacity-80">{meta.hint}</div>
                            </div>
                            <div className="pt-1 border-t border-current/15 flex items-center justify-between text-[11px] font-mono font-bold">
                              <span>{formatIntervalShort(preview.intervalDays)}</span>
                              <span>Skor ~{estScore}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Secondary Checkmarks */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mr-1">
                      Tanda tambahan:
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateReadingProgress(currentText.id, {
                          noPinyin: !currentProg.noPinyin,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                        currentProg.noPinyin
                          ? 'bg-[#881337] text-white border-[#4C0519]'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#881337]'
                      }`}
                    >
                      <Check
                        className={`w-3 h-3 ${currentProg.noPinyin ? 'opacity-100' : 'opacity-30'}`}
                      />
                      Lulus tanpa pinyin
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateReadingProgress(currentText.id, {
                          retold: !currentProg.retold,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                        currentProg.retold
                          ? 'bg-[#0284C7] text-white border-[#0369A1]'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#0284C7]'
                      }`}
                    >
                      <Check
                        className={`w-3 h-3 ${currentProg.retold ? 'opacity-100' : 'opacity-30'}`}
                      />
                      Sudah cerita ulang
                    </button>
                  </div>
                </div>
              </div>

              {/* Comprehension Check with Self-Scoring */}
              {currentText.comprehension.length > 0 && (
                <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-[#4F46E5]" />
                      <h3 className="font-display font-bold text-base text-[#0F172A]">
                        Cek Pemahaman
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-[#4F46E5] tabular-nums">
                      Terjawab: {compCorrect}/{compTotal}
                    </span>
                  </div>
                  <ol className="space-y-2.5">
                    {currentText.comprehension.map((q, idx) => {
                      const showQIndo = !progress.hideIndo || Boolean(peekedQuestionIndo[idx]);
                      const mastered = Boolean(comprehensionMarks[idx]);
                      return (
                        <li
                          key={idx}
                          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                            mastered
                              ? 'bg-emerald-50/70 border-emerald-200'
                              : 'bg-[#EEF2FF]/60 border-[#E0E7FF]'
                          }`}
                        >
                          <div className="flex items-start gap-3 flex-1">
                            <button
                              type="button"
                              onClick={() => speakHanzi(q.questionHanzi)}
                              className="mt-0.5 p-1.5 rounded-lg bg-white text-[#4F46E5] border border-[#C7D2FE] hover:bg-[#EEF2FF] shrink-0"
                              aria-label={`Dengarkan pertanyaan ${idx + 1}`}
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <div className="space-y-1 flex-1">
                              <p
                                className={`font-hanzi text-base sm:text-lg font-semibold ${
                                  progress.hidePinyin ? 'text-[#881337]' : 'text-[#0F172A]'
                                }`}
                              >
                                {q.questionHanzi}
                              </p>
                              {showQIndo ? (
                                <p className="text-xs sm:text-sm text-[#475569]">{q.questionIndo}</p>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPeekedQuestionIndo((prev) => ({ ...prev, [idx]: true }))
                                  }
                                  className="text-xs font-semibold text-[#4F46E5] hover:underline"
                                >
                                  Lihat arti pertanyaan
                                </button>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setComprehensionMarks((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            className={`self-end sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 transition-colors ${
                              mastered
                                ? 'bg-emerald-600 text-white border-emerald-700'
                                : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-emerald-400 hover:text-emerald-700'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            {mastered ? 'Bisa jawab' : 'Tandai bisa'}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}

              {/* Kosakata Baru & Ceklist Penguasaan (4-warna SRS) */}
              {textVocab.length > 0 && (
                <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="space-y-0.5">
                      <h3 className="font-display font-bold text-base text-[#0F172A]">
                        Kosakata Baru ({masteredTextVocabCount}/{textVocab.length} dikuasai)
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        Centang atau nilai tingkat penguasaan kata — otomatis masuk ke laporan Peta
                        Kosakata (Progres) & antrean Spaced Repetition (Kuis).
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {currentText.keyWords.length > 0 && textVocab.length > currentText.keyWords.length && (
                        <div className="inline-flex items-center p-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[11px] font-semibold">
                          <button
                            type="button"
                            onClick={() => setVocabListMode('keywords')}
                            className={`px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                              vocabListMode === 'keywords'
                                ? 'bg-[#0F766E] text-white shadow-sm'
                                : 'text-[#475569] hover:text-[#0F172A]'
                            }`}
                          >
                            Kata Kunci ({currentText.keyWords.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setVocabListMode('all')}
                            className={`px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                              vocabListMode === 'all'
                                ? 'bg-[#0F766E] text-white shadow-sm'
                                : 'text-[#475569] hover:text-[#0F172A]'
                            }`}
                          >
                            Semua ({textVocab.length})
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          displayedVocab.forEach((v) => {
                            const r = getWordRating(v.word);
                            if (r !== 'good' && r !== 'easy') {
                              onRateVocab(v.word, 'good');
                            }
                          });
                        }}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 whitespace-nowrap transition-colors"
                      >
                        Tandai Semua Lancar
                      </button>
                    </div>
                  </div>

                  {/* 4-Color Legend */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-[#475569]">
                    {(['easy', 'good', 'hard', 'again'] as ReadingSrsRating[]).map((r) => (
                      <span key={r} className="inline-flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded ${VOCAB_RATING_COLORS[r].dotClass}`} />
                        {VOCAB_RATING_COLORS[r].label}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {displayedVocab.map((kw) => {
                      const saved = forgottenWordSet.has(kw.word);
                      const rating = getWordRating(kw.word);
                      const srsItem = progress.vocabSrs[kw.word];
                      const dueInfo = formatVocabDueLabel(srsItem, todayIso);
                      const isMastered = rating === 'good' || rating === 'easy';
                      const cardCls = rating
                        ? VOCAB_RATING_COLORS[rating].tileClass
                        : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1]';

                      return (
                        <div
                          key={kw.word}
                          className={`rounded-xl border p-3 space-y-2.5 transition-colors ${cardCls}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => speakHanzi(kw.word)}
                                className="p-1.5 rounded-lg bg-white text-[#0284C7] border border-[#E2E8F0] hover:bg-[#F0F9FF] shrink-0 mt-0.5"
                                aria-label={`Putar ${kw.word}`}
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                  <span
                                    className={`font-hanzi text-lg font-bold ${
                                      progress.hidePinyin ? 'text-[#881337]' : 'text-[#0F172A]'
                                    }`}
                                  >
                                    {kw.word}
                                  </span>
                                  {!progress.hidePinyin && kw.pinyin && (
                                    <span className="text-xs font-medium text-[#0284C7]">
                                      {kw.pinyin}
                                    </span>
                                  )}
                                </div>
                                {!progress.hideIndo && kw.meaning && (
                                  <p className="text-xs text-[#334155] leading-snug">{kw.meaning}</p>
                                )}
                                {srsItem && (
                                  <p className="text-[10px] font-mono text-[#475569] mt-0.5">
                                    SRS Lv.{srsItem.srsLevel} · {dueInfo.label}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onRateVocab(kw.word, isMastered ? 'again' : 'good')}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap transition-colors ${
                                  isMastered
                                    ? 'bg-emerald-600 text-white border-emerald-700'
                                    : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-emerald-400 hover:text-emerald-700'
                                }`}
                              >
                                <Check className="w-3 h-3" />
                                {isMastered ? 'Dikuasai' : 'Belum'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddKeyWord(kw.word, kw.pinyin, kw.meaning)}
                                disabled={saved}
                                className={`px-2 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
                                  saved
                                    ? 'bg-white/70 text-emerald-700 border border-emerald-200'
                                    : 'bg-white text-[#0F766E] border border-[#99F6E4] hover:bg-[#F0FDFA]'
                                }`}
                              >
                                {saved ? 'Tercatat' : '+ Catat'}
                              </button>
                            </div>
                          </div>

                          {/* 4-color SRS rating buttons */}
                          <div className="grid grid-cols-4 gap-1.5">
                            {SRS_RATINGS.map((r) => {
                              const active = rating === r;
                              const meta = VOCAB_RATING_COLORS[r];
                              return (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={() => onRateVocab(kw.word, r)}
                                  className={`px-1.5 py-1 rounded-lg text-[10.5px] font-bold border transition-colors whitespace-nowrap ${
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
                </section>
              )}

              {/* Speaking Prompt */}
              <section className="rounded-2xl bg-gradient-to-r from-[#F0FDFA] via-[#F0F9FF] to-[#EEF2FF] border border-[#BAE6FD] p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white text-[#0284C7] shadow-sm flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-sm text-[#0C4A6E]">
                    Latihan Bicara
                  </h3>
                  <p className="text-sm text-[#334155] leading-relaxed">
                    {currentText.speakingPrompt}
                  </p>
                </div>
              </section>
            </article>
          )}
        </div>
        </div>
      )}
    </div>
  );
}
