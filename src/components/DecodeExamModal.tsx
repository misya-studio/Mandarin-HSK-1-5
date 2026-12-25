import { useState } from 'react';
import { CheckCircle2, Volume2, X, XCircle } from 'lucide-react';
import { DECODE_PRACTICE_SET, SIX_STEP_PROTOCOL } from '../data/part1';
import { speakHanzi, stripToneMarks, TONE_META } from '../utils/tone';

interface DecodeExamModalProps {
  onClose: () => void;
  onFinishExam: (meaningScore: number, soundScore: number, total: number) => void;
}

export function DecodeExamModal({ onClose, onFinishExam }: DecodeExamModalProps) {
  const [answers, setAnswers] = useState<
    Record<string, { meaning?: string; sound?: string }>
  >({});
  const [submitted, setSubmitted] = useState(false);

  const total = DECODE_PRACTICE_SET.length;
  const answeredCount = DECODE_PRACTICE_SET.filter(
    (item) => answers[item.id]?.meaning && answers[item.id]?.sound
  ).length;

  const meaningScore = DECODE_PRACTICE_SET.filter(
    (item) => answers[item.id]?.meaning === item.meaningField
  ).length;

  const soundScore = DECODE_PRACTICE_SET.filter((item) => {
    const picked = answers[item.id]?.sound;
    if (!picked) return false;
    return stripToneMarks(picked) === stripToneMarks(item.pinyin);
  }).length;

  const passedMeaning = meaningScore >= 8;
  const passedSound = soundScore >= 6;
  const passedAll = passedMeaning && passedSound;

  const handleSubmit = () => {
    setSubmitted(true);
    onFinishExam(meaningScore, soundScore, total);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F6F7F9] flex flex-col">
      <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-8 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#0F766E]">Ujian Dekode · Target Lulus</p>
            <h1 className="text-lg font-bold text-[#0F172A]">Ujian Dekode 10 Karakter Baru</h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup ujian"
            className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#F1F5F9]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* 6-step protocol strip */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <h2 className="text-sm font-bold text-[#0F172A] mb-3">
              Protokol 6 Langkah (Gunakan Sebelum Memilih)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              {SIX_STEP_PROTOCOL.map((p) => (
                <div key={p.step} className="space-y-0.5">
                  <p className="font-semibold text-[#0F766E]">
                    {p.step}. {p.title}
                  </p>
                  <p className="text-[#64748B] leading-snug">{p.prompt}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Summary banner once submitted */}
          {submitted && (
            <div
              className={`rounded-xl border p-6 space-y-3 ${
                passedAll
                  ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                  : 'bg-[#FFFBEB] border-[#FDE68A]'
              }`}
            >
              <div className="flex items-start gap-3">
                {passedAll ? (
                  <CheckCircle2 className="w-6 h-6 text-[#059669] shrink-0" />
                ) : (
                  <XCircle className="w-6 h-6 text-[#D97706] shrink-0" />
                )}
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    {passedAll
                      ? 'Selamat! Anda lulus target Bagian 1'
                      : 'Hampir! Perkuat bagian yang masih meleset'}
                  </h2>
                  <p className="text-sm text-[#334155] tabular-nums">
                    Bidang makna: <strong>{meaningScore}/10</strong> (target ≥ 8) · Tebakan bunyi:{' '}
                    <strong>{soundScore}/10</strong> (target ≥ 6, nada diabaikan).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 10 Character Cards */}
          <div className="space-y-4">
            {DECODE_PRACTICE_SET.map((item, idx) => {
              const userAns = answers[item.id] ?? {};
              const isMeaningRight = submitted && userAns.meaning === item.meaningField;
              const isSoundRight =
                submitted &&
                Boolean(userAns.sound) &&
                stripToneMarks(userAns.sound!) === stripToneMarks(item.pinyin);

              return (
                <article
                  key={item.id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-4 sm:w-56 shrink-0">
                      <span className="text-xs font-mono text-[#64748B] w-5 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span
                        className={`font-hanzi text-5xl font-medium ${
                          submitted ? TONE_META[item.tone].textClass : 'text-[#881337]'
                        }`}
                      >
                        {item.char}
                      </span>
                      <div className="space-y-1">
                        {submitted ? (
                          <>
                            <p className="font-mono text-sm font-semibold text-[#0F172A]">
                              {item.pinyin}
                            </p>
                            <p className="text-xs text-[#475569]">
                              {item.radical} + {item.soundPart} · {item.meaningId}
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-[#64748B]">Tata letak: {item.layout}</p>
                        )}
                        <button
                          type="button"
                          onClick={() => speakHanzi(item.char)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Audio
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Meaning choices */}
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-[#475569]">
                          Bidang makna
                          {submitted && (
                            <span
                              className={`ml-2 font-semibold ${
                                isMeaningRight ? 'text-[#059669]' : 'text-[#DC2626]'
                              }`}
                            >
                              {isMeaningRight ? 'Benar' : `Kunci: ${item.meaningField}`}
                            </span>
                          )}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {item.meaningChoices.map((ch) => {
                            const selected = userAns.meaning === ch;
                            let cls =
                              'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#0F766E]';
                            if (submitted) {
                              if (ch === item.meaningField) {
                                cls = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-semibold';
                              } else if (selected) {
                                cls = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                              }
                            } else if (selected) {
                              cls = 'bg-[#0F766E] border-[#0F766E] text-white font-semibold';
                            }
                            return (
                              <button
                                key={ch}
                                type="button"
                                disabled={submitted}
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [item.id]: { ...prev[item.id], meaning: ch },
                                  }))
                                }
                                className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${cls}`}
                              >
                                {ch}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Sound choices */}
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-[#475569]">
                          Tebakan bunyi
                          {submitted && (
                            <span
                              className={`ml-2 font-semibold ${
                                isSoundRight ? 'text-[#059669]' : 'text-[#DC2626]'
                              }`}
                            >
                              {isSoundRight ? 'Benar' : `Kunci: ${item.pinyin}`}
                            </span>
                          )}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {item.soundChoices.map((ch) => {
                            const selected = userAns.sound === ch;
                            let cls =
                              'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#0F766E]';
                            if (submitted) {
                              if (ch === item.pinyin) {
                                cls = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-semibold';
                              } else if (selected) {
                                cls = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                              }
                            } else if (selected) {
                              cls = 'bg-[#0F766E] border-[#0F766E] text-white font-semibold';
                            }
                            return (
                              <button
                                key={ch}
                                type="button"
                                disabled={submitted}
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [item.id]: { ...prev[item.id], sound: ch },
                                  }))
                                }
                                className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors ${cls}`}
                              >
                                {ch}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                  {submitted && (
                    <p className="text-xs text-[#475569] pt-2 border-t border-[#F1F5F9]">
                      Pembahasan: {item.soundNote} · Arti utuh: {item.meaningId}.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-[#E2E8F0] px-4 sm:px-8 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <span className="text-xs text-[#64748B] tabular-nums">
            {submitted
              ? `Skor: Makna ${meaningScore}/10 · Bunyi ${soundScore}/10`
              : `${answeredCount} / ${total} karakter lengkap dijawab`}
          </span>
          {submitted ? (
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-lg hover:bg-[#115E59]"
            >
              Selesai & Kembali
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={answeredCount < total}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-lg hover:bg-[#115E59] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Periksa Jawaban
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
