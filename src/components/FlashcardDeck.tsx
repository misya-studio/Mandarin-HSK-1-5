import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Volume2,
  X,
} from 'lucide-react';
import { ToneNumber } from '../types/curriculum';
import { getPinyin } from '../utils/pinyinDict';
import { getHanziColorClass, speakHanzi, TONE_META } from '../utils/tone';

export interface FlashcardItem {
  id: string;
  front: string;
  pinyin?: string;
  tone?: ToneNumber;
  meaning: string;
  detail?: string;
}

interface FlashcardDeckProps {
  title: string;
  cards: FlashcardItem[];
  hidePinyin: boolean;
  onClose: () => void;
  onRateCard: (cardId: string, strength: 'strong' | 'review') => void;
}

export function FlashcardDeck({
  title,
  cards,
  hidePinyin,
  onClose,
  onRateCard,
}: FlashcardDeckProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [strongCount, setStrongCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [done, setDone] = useState(false);

  const current = cards[index];

  const handleRate = (strength: 'strong' | 'review') => {
    if (!current) return;
    onRateCard(current.id, strength);
    if (strength === 'strong') setStrongCount((c) => c + 1);
    else setReviewCount((c) => c + 1);

    if (index + 1 >= cards.length) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setFlipped(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done) return;
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      }
      if (flipped && e.key === '1') handleRate('review');
      if (flipped && e.key === '2') handleRate('strong');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!current) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#F3F7FA] flex flex-col">
      <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-8 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#0F766E]">Flashcard Interaktif</p>
            <h1 className="text-base font-bold text-[#0F172A] truncate">{title}</h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono text-[#64748B] tabular-nums">
              {done ? cards.length : index + 1} / {cards.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup flashcard"
              className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#F1F5F9]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        {done ? (
          <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center space-y-5 animate-enter">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F0FDFA] border border-[#99F6E4] flex items-center justify-center text-[#0F766E]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#0F172A]">Semua kartu selesai ditinjau</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3">
                <p className="text-xs text-[#047857]">Sudah Hafal</p>
                <p className="text-xl font-bold text-[#065F46] tabular-nums">{strongCount}</p>
              </div>
              <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3">
                <p className="text-xs text-[#B45309]">Perlu Ulang</p>
                <p className="text-xl font-bold text-[#92400E] tabular-nums">{reviewCount}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-lg hover:bg-[#115E59]"
            >
              Selesai
            </button>
          </div>
        ) : (
          <div className="w-full max-w-lg space-y-6 animate-enter">
            {/* Progress Bar */}
            <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0D9488] to-[#0284C7] transition-all duration-200"
                style={{ width: `${Math.round(((index + 1) / cards.length) * 100)}%` }}
              />
            </div>

            {/* Interactive Flip Card */}
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="w-full min-h-[290px] bg-white border border-[#E2E8F0] hover:border-[#0F766E] rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-colors focus-visible:outline-2 focus-visible:outline-[#0F766E]"
            >
              {!flipped ? (
                <div className="space-y-4">
                  <span
                    className={`font-hanzi text-7xl sm:text-8xl font-medium block ${getHanziColorClass(
                      current.tone,
                      hidePinyin
                    )}`}
                  >
                    {current.front}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                    <RotateCw className="w-3.5 h-3.5" />
                    Ketuk atau tekan Spasi untuk melihat jawaban
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  <span
                    className={`font-hanzi text-6xl font-medium block ${
                      current.tone !== undefined
                        ? TONE_META[current.tone].textClass
                        : 'text-[#881337]'
                    }`}
                  >
                    {current.front}
                  </span>
                  {(current.pinyin || getPinyin(current.front)) && (
                    <p className="font-mono text-xl font-semibold text-[#0F172A]">
                      {current.pinyin || getPinyin(current.front)}
                      {current.tone !== undefined && (
                        <span className="ml-2 text-xs font-sans font-medium text-[#64748B]">
                          · {TONE_META[current.tone].label}
                        </span>
                      )}
                    </p>
                  )}
                  <p className="text-base font-medium text-[#334155]">{current.meaning}</p>
                  {current.detail && (
                    <p className="text-xs text-[#64748B] max-w-sm mx-auto leading-relaxed">
                      {current.detail}
                    </p>
                  )}
                </div>
              )}
            </button>

            {/* Audio & Navigation Controls */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => {
                  setIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </button>

              <button
                type="button"
                onClick={() => speakHanzi(current.front)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg hover:bg-[#CCFBF1]"
              >
                <Volume2 className="w-4 h-4" />
                Dengar Audio
              </button>

              <button
                type="button"
                disabled={index + 1 >= cards.length}
                onClick={() => {
                  setIndex((i) => Math.min(cards.length - 1, i + 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] disabled:opacity-40"
              >
                Berikutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Rating Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleRate('review')}
                className="py-3 px-4 text-sm font-semibold text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded-xl hover:bg-[#FEF3C7] transition-colors"
              >
                Perlu Diulang (1)
              </button>
              <button
                type="button"
                onClick={() => handleRate('strong')}
                className="py-3 px-4 text-sm font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl hover:bg-[#D1FAE5] transition-colors"
              >
                Sudah Hafal (2)
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
