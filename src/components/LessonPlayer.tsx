import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { MistakeItem, QuizCategory, QuizQuestion } from '../types/curriculum';
import { getPinyin } from '../utils/pinyinDict';
import { getHanziColorClass, speakHanzi, TONE_META } from '../utils/tone';
import { LayoutDiagram } from './LayoutDiagram';

interface LessonPlayerProps {
  title: string;
  category: QuizCategory;
  questions: QuizQuestion[];
  xpPerCorrect: number;
  bonusXp?: number;
  hidePinyin: boolean;
  onToggleHidePinyin: () => void;
  onClose: () => void;
  onComplete: (result: {
    category: QuizCategory;
    title: string;
    correct: number;
    total: number;
    xpEarned: number;
    mistakes: Omit<MistakeItem, 'addedAt'>[];
    correctMetaKeys: string[];
    clearedMistakeIds: string[];
  }) => void;
}

export function LessonPlayer({
  title,
  category,
  questions,
  xpPerCorrect,
  bonusXp = 15,
  hidePinyin,
  onToggleHidePinyin,
  onClose,
  onComplete,
}: LessonPlayerProps) {
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<Omit<MistakeItem, 'addedAt'>[]>([]);
  const [correctMetaKeys, setCorrectMetaKeys] = useState<string[]>([]);
  const [clearedMistakeIds, setClearedMistakeIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [audioHint, setAudioHint] = useState(false);

  const gradableQuestions = questions.filter((q) => !q.isConceptCard);
  const current = questions[index];
  const progressPct = Math.round(
    ((finished ? questions.length : index) / Math.max(1, questions.length)) * 100
  );

  const isCorrect =
    current && !current.isConceptCard && selectedChoice === current.correctAnswer;

  const handlePlayAudio = (text?: string) => {
    if (!text) return;
    const cleanText = text.replace(/[→·\s]+/g, '');
    const ok = speakHanzi(cleanText);
    if (!ok) {
      setAudioHint(true);
      setTimeout(() => setAudioHint(false), 2200);
    }
  };

  const handleCheck = (choiceArg?: string) => {
    if (!current || current.isConceptCard || isSubmitted) return;
    const chosen = choiceArg ?? selectedChoice;
    if (!chosen) return;
    setSelectedChoice(chosen);
    setIsSubmitted(true);

    if (chosen === current.correctAnswer) {
      setCorrectCount((c) => c + 1);
      if (current.metaKey) {
        setCorrectMetaKeys((prev) => [...prev, current.metaKey!]);
      }
      if (category === 'mistakes') {
        setClearedMistakeIds((prev) => [...prev, current.id]);
      }
    } else {
      setMistakes((prev) => [
        ...prev,
        {
          id: current.id,
          category: current.category,
          prompt: current.prompt,
          hanzi: current.hanzi,
          correctAnswer: current.correctAnswer,
          choices: current.choices,
          explanation: current.explanation,
        },
      ]);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const totalGradable = gradableQuestions.length;
      const finalCorrect = correctCount;
      const xpEarned = finalCorrect * xpPerCorrect + bonusXp;
      setFinished(true);
      onComplete({
        category,
        title,
        correct: finalCorrect,
        total: totalGradable,
        xpEarned,
        mistakes,
        correctMetaKeys,
        clearedMistakeIds,
      });
    } else {
      setIndex((i) => i + 1);
      setSelectedChoice(null);
      setIsSubmitted(false);
    }
  };

  // Keyboard shortcuts: 1-4 select choice, Enter advances
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || !current) return;
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (current.isConceptCard) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNext();
        }
        return;
      }
      if (['1', '2', '3', '4'].includes(e.key) && !isSubmitted) {
        const idx = Number(e.key) - 1;
        if (current.choices[idx]) {
          handleCheck(current.choices[idx]);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (isSubmitted) {
          handleNext();
        } else if (selectedChoice) {
          handleCheck();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!current) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F6F7F9] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 max-w-md text-center space-y-4">
          <p className="text-base font-semibold text-[#0F172A]">Tidak ada soal tersedia.</p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-lg"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#F3F7FA] flex flex-col">
      {/* Focused Header */}
      <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-8 py-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Keluar dari sesi"
            className="p-2 -ml-2 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#F1F5F9] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold text-[#0F766E] truncate">{title}</span>
              <span className="text-xs font-mono text-[#64748B] tabular-nums shrink-0">
                {finished ? questions.length : index + 1} / {questions.length}
              </span>
            </div>
            <div className="h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0D9488] to-[#0284C7] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleHidePinyin}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              hidePinyin
                ? 'bg-[#881337] text-white border-[#881337]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
          >
            {hidePinyin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{hidePinyin ? 'Pinyin Tertutup' : 'Tutup Pinyin'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-8">
        <div className="max-w-2xl mx-auto">
          {finished ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center space-y-6 animate-enter">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#F0FDFA] border border-[#99F6E4] flex items-center justify-center text-[#0F766E]">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#0F766E]">Sesi Selesai</p>
                <h2 className="text-2xl font-bold text-[#0F172A]">{title}</h2>
                <p className="text-sm text-[#475569]">
                  Progres dan pengalaman Anda telah disimpan otomatis.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="bg-[#F0F9FF] border border-[#BAE6FD] rounded-xl p-4">
                  <p className="text-xs font-medium text-[#0369A1]">Akurasi</p>
                  <p className="mt-1 text-xl font-bold text-[#0C4A6E] tabular-nums">
                    {gradableQuestions.length > 0
                      ? Math.round((correctCount / gradableQuestions.length) * 100)
                      : 100}
                    %
                  </p>
                </div>
                <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-4">
                  <p className="text-xs font-medium text-[#047857]">Benar</p>
                  <p className="mt-1 text-xl font-bold text-[#065F46] tabular-nums">
                    {correctCount} / {gradableQuestions.length}
                  </p>
                </div>
                <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4">
                  <p className="text-xs font-medium text-[#B45309]">XP Didapat</p>
                  <p className="mt-1 text-xl font-bold text-[#92400E] tabular-nums">
                    +{correctCount * xpPerCorrect + bonusXp}
                  </p>
                </div>
              </div>

              {mistakes.length > 0 && (
                <p className="text-xs text-[#64748B]">
                  {mistakes.length} soal yang terlewat telah ditambahkan ke Bank Kesalahan untuk diulang nanti.
                </p>
              )}

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-lg hover:bg-[#115E59] transition-colors"
                >
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          ) : current.isConceptCard ? (
            /* Concept Introduction Card */
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6 animate-enter">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#6D28D9]">Konsep Inti</p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">{current.prompt}</h2>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {current.conceptNote}
                </p>
              </div>

              {current.conceptExamples && current.conceptExamples.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {current.conceptExamples.map((ex, i) => {
                    const resolvedPy = ex.pinyin || getPinyin(ex.char);
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-hanzi text-2xl font-semibold text-[#881337]">
                              {ex.char}
                            </span>
                            {resolvedPy && !hidePinyin && (
                              <span className="font-mono text-xs font-medium text-[#0F766E]">
                                {resolvedPy}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#475569]">{ex.label}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handlePlayAudio(ex.char)}
                          aria-label={`Dengar ${ex.char}`}
                          className="p-2 rounded-lg text-[#475569] hover:text-[#0F766E] hover:bg-white border border-transparent hover:border-[#CBD5E1] transition-colors shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-lg hover:bg-[#115E59] transition-colors"
                >
                  Mengerti, Lanjut
                </button>
              </div>
            </div>
          ) : (
            /* Interactive Quiz Question Card */
            <div className="space-y-6 animate-enter">
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug">
                  {current.prompt}
                </h2>
                {current.subPrompt && (
                  <p className="text-sm text-[#64748B]">{current.subPrompt}</p>
                )}
              </div>

              {(current.hanzi || current.layoutDiagram) && (
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-center gap-6">
                  {current.layoutDiagram && isSubmitted && (
                    <LayoutDiagram type={current.layoutDiagram} size={76} />
                  )}
                  {current.hanzi && (
                    <div className="text-center space-y-2">
                      <div
                        className={`font-hanzi text-6xl sm:text-7xl font-medium tracking-wide select-none ${
                          isSubmitted && current.tone !== undefined
                            ? TONE_META[current.tone].textClass
                            : getHanziColorClass(current.tone, true)
                        }`}
                      >
                        {current.hanzi}
                      </div>
                      {isSubmitted && (current.hanziPinyin || getPinyin(current.hanzi)) && (
                        <p className="font-mono text-sm font-semibold text-[#334155]">
                          {current.hanziPinyin || getPinyin(current.hanzi)}
                          {current.tone !== undefined
                            ? ` · ${TONE_META[current.tone].label}`
                            : ''}
                        </p>
                      )}
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handlePlayAudio(current.hanzi)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Dengar Audio
                        </button>
                        {audioHint && (
                          <span className="text-xs text-[#64748B]">Audio tidak tersedia di browser ini</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Answer Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {current.choices.map((choice, idx) => {
                  const isSelected = selectedChoice === choice;
                  const isAnswer = choice === current.correctAnswer;
                  const isHanziChoice = /^[\u4e00-\u9fff\u2e80-\u2eff\u3000-\u303f氵扌讠钅亻辶彳忄疒冫艹竹禾米饣酉贝纟衤礻宀门车犭虫刂力]+$/.test(
                    choice
                  );

                  let btnClass =
                    'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#0F766E] hover:bg-[#F0FDFA]/40';
                  if (isSubmitted) {
                    if (isAnswer) {
                      btnClass = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                    } else if (isSelected && !isAnswer) {
                      btnClass = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                    } else {
                      btnClass = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8]';
                    }
                  } else if (isSelected) {
                    btnClass = 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]';
                  }

                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleCheck(choice)}
                      className={`group flex items-center gap-3 p-4 rounded-xl border text-left transition-all min-h-[58px] ${btnClass}`}
                    >
                      <span className="w-6 h-6 rounded-md border border-current/20 flex items-center justify-center text-xs font-mono shrink-0 opacity-70">
                        {idx + 1}
                      </span>
                      <span
                        className={
                          isHanziChoice
                            ? 'flex flex-col items-center mx-auto pr-4 leading-tight'
                            : 'text-sm sm:text-base font-medium leading-snug'
                        }
                      >
                        <span className={isHanziChoice ? 'font-hanzi text-2xl font-medium' : ''}>
                          {choice}
                        </span>
                        {isHanziChoice && isSubmitted && getPinyin(choice) && (
                          <span className="font-mono text-[11px] opacity-80 mt-0.5">
                            {getPinyin(choice)}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#64748B] text-center">
                Tip: tekan tombol angka 1–4 untuk memilih cepat dan Enter untuk melanjutkan.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Feedback Bar */}
      {!finished && !current.isConceptCard && isSubmitted && (
        <footer
          className={`border-t px-4 sm:px-8 py-4 sm:py-5 animate-enter ${
            isCorrect
              ? 'bg-[#ECFDF5] border-[#A7F3D0]'
              : 'bg-[#FEF2F2] border-[#FECACA]'
          }`}
        >
          <div className="max-w-2xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              {isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-[#059669] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-[#DC2626] shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p
                  className={`text-sm font-bold ${
                    isCorrect ? 'text-[#065F46]' : 'text-[#991B1B]'
                  }`}
                >
                  {isCorrect ? 'Benar!' : `Kurang tepat · Jawaban: ${current.correctAnswer}`}
                </p>
                <p
                  className={`text-xs sm:text-sm ${
                    isCorrect ? 'text-[#047857]' : 'text-[#B91C1C]'
                  }`}
                >
                  {current.explanation}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className={`px-6 py-2.5 text-sm font-semibold text-white rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                isCorrect
                  ? 'bg-[#059669] hover:bg-[#047857]'
                  : 'bg-[#DC2626] hover:bg-[#B91C1C]'
              }`}
            >
              {index + 1 >= questions.length ? 'Lihat Hasil' : 'Lanjut'}
            </button>
          </div>
        </footer>
      )}

      {!finished && !current.isConceptCard && !isSubmitted && (
        <footer className="bg-white border-t border-[#E2E8F0] px-4 sm:px-8 py-3.5">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleCheck('__skip__')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Lewati & lihat penjelasan
            </button>
            <span className="text-xs text-[#64748B]">Pilih satu jawaban di atas</span>
          </div>
        </footer>
      )}
    </div>
  );
}
