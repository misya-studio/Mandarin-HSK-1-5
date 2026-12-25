import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, Volume2, X } from 'lucide-react';
import { CALENDAR_60_DAYS } from '../data/calendar60';
import { HSK_FULL_INDEX } from '../data/hskFullIndex';
import { ALL_SUB_CHAPTERS, CORE_RADICALS } from '../data/part1';
import { AppView } from '../types/curriculum';
import { speakHanzi } from '../utils/tone';

interface GlobalSearchModalProps {
  open: boolean;
  hidePinyin: boolean;
  onClose: () => void;
  onNavigateView: (view: AppView) => void;
  onOpenReadingText: (textId: string) => void;
  onStartDayQuiz: (day: number) => void;
}

interface SearchResult {
  id: string;
  group: 'Radikal' | 'Bagian 1' | 'Bagian 2' | 'Kosakata HSK';
  primary: string;
  secondary?: string;
  detail: string;
  audioText?: string;
  action: () => void;
}

export function GlobalSearchModal({
  open,
  hidePinyin,
  onClose,
  onNavigateView,
  onOpenReadingText,
  onStartDayQuiz,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const list: SearchResult[] = [];

    // 40 Radicals
    for (const r of CORE_RADICALS) {
      if (
        r.radical.includes(q) ||
        r.displayLabel.toLowerCase().includes(q) ||
        r.meaningId.toLowerCase().includes(q) ||
        r.meaningEn.toLowerCase().includes(q) ||
        r.examples.some((ex) => ex.includes(q))
      ) {
        list.push({
          id: `rad-${r.id}`,
          group: 'Radikal',
          primary: r.displayLabel,
          secondary: r.meaningId,
          detail: `Contoh: ${r.examples.join(' · ')}`,
          audioText: r.examples[0] ?? r.radical,
          action: () => {
            onNavigateView('pustaka');
            onClose();
          },
        });
      }
      if (list.length >= 24) break;
    }

    // Bagian 1 sub-chapters
    for (const s of ALL_SUB_CHAPTERS) {
      if (list.length >= 36) break;
      if (
        s.code.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.sampleHanzi.some((ch) => ch.includes(q))
      ) {
        list.push({
          id: `b1-${s.id}`,
          group: 'Bagian 1',
          primary: `${s.code} · ${s.title}`,
          secondary: s.sampleHanzi.join(' '),
          detail: s.subtitle,
          audioText: s.sampleHanzi[0],
          action: () => {
            onNavigateView('jalur');
            onClose();
          },
        });
      }
    }

    // Bagian 2 (60 days)
    for (const d of CALENDAR_60_DAYS) {
      if (list.length >= 48) break;
      if (
        `hari ${d.day}`.includes(q) ||
        d.focus.toLowerCase().includes(q) ||
        d.seeds.some(
          (seed) =>
            seed.char.includes(q) ||
            seed.pinyin.toLowerCase().includes(q) ||
            (seed.meaningId ?? '').toLowerCase().includes(q)
        )
      ) {
        list.push({
          id: `b2-${d.day}`,
          group: 'Bagian 2',
          primary: `Hari ${d.day} · ${d.focus}`,
          secondary: d.seeds.slice(0, 5).map((s) => s.char).join(' '),
          detail: 'Klik untuk mulai kuis harian',
          audioText: d.seeds[0]?.char,
          action: () => {
            onStartDayQuiz(d.day);
            onClose();
          },
        });
      }
    }

    // HSK 1-5 vocab
    for (const v of HSK_FULL_INDEX) {
      if (list.length >= 70) break;
      if (
        v.word.includes(q) ||
        v.pinyin.toLowerCase().includes(q) ||
        v.meaning.toLowerCase().includes(q)
      ) {
        list.push({
          id: `hsk-${v.level}-${v.word}-${v.sourceTextId}`,
          group: 'Kosakata HSK',
          primary: v.word,
          secondary: hidePinyin ? undefined : v.pinyin,
          detail: `${v.meaning || 'Kosakata'} · HSK ${v.level} · Teks ${v.sourceTextId}`,
          audioText: v.word,
          action: () => {
            onOpenReadingText(v.sourceTextId);
            onClose();
          },
        });
      }
    }

    return list;
  }, [query, hidePinyin, onNavigateView, onOpenReadingText, onStartDayQuiz, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-start justify-center pt-16 sm:pt-24 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E2E8F0]">
          <Search className="w-4 h-4 text-[#0D9488] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari hanzi, pinyin, arti, radikal, atau Hari 1–60..."
            className="flex-1 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#64748B] hover:text-[#0F172A] rounded-lg"
            aria-label="Tutup pencarian"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {!query.trim() ? (
            <div className="p-6 text-center text-xs text-[#64748B] space-y-1">
              <p className="font-semibold text-[#334155]">
                Pencarian Cepat Jalur Hanzi
              </p>
              <p>
                Ketik huruf Mandarin (mis. <strong>水</strong>), pinyin (<strong>qǐng</strong>),
                arti Indonesia (<strong>air</strong>), atau <strong>Hari 5</strong>.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#64748B]">
              Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F8FAFC] transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {item.audioText && (
                    <button
                      type="button"
                      onClick={() => speakHanzi(item.audioText!)}
                      className="p-1.5 rounded-lg bg-[#F0FDFA] text-[#0F766E] hover:bg-[#CCFBF1] shrink-0"
                      aria-label={`Putar ${item.audioText}`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={item.action}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-[10px] font-mono font-bold text-[#0D9488]">
                        {item.group}
                      </span>
                      <span className="font-hanzi text-sm font-bold text-[#0F172A]">
                        {item.primary}
                      </span>
                      {item.secondary && (
                        <span className="text-xs font-mono text-[#0284C7]">{item.secondary}</span>
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] truncate">{item.detail}</p>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={item.action}
                  className="p-1.5 text-[#94A3B8] hover:text-[#0F766E] shrink-0"
                  aria-label="Buka hasil"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
