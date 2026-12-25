import { useState } from 'react';
import { BookOpen, CheckCircle2, Eye, EyeOff, Search, Volume2 } from 'lucide-react';
import {
  BUILDING_LAYERS,
  CHARACTER_FORMATIONS,
  CORE_RADICALS,
  LOOKALIKE_SETS,
  MASTER_FORMULAS,
  POLYPHONES,
  POSITION_HABITS,
  SENTENCE_MARKERS,
  SIMPLIFICATION_TRAPS,
  SIX_STEP_PROTOCOL,
  SOUND_FAMILIES,
  SOUND_SHIFT_RULES,
  TWELVE_LAYOUTS,
  VARIANT_FORMS,
  WORD_FORMULAS,
} from '../data/part1';
import { UserProgress } from '../types/curriculum';
import { getPinyin } from '../utils/pinyinDict';
import { getHanziColorClass, speakHanzi, TONE_META } from '../utils/tone';
import { HanziChip } from './HanziWithPinyin';
import { LayoutDiagram } from './LayoutDiagram';

interface ReferenceLibraryViewProps {
  progress: UserProgress;
  onToggleHidePinyin: () => void;
}

type RefTab = 'rumus' | 'layout' | 'radikal' | 'bunyi' | 'perangkap';

export function ReferenceLibraryView({
  progress,
  onToggleHidePinyin,
}: ReferenceLibraryViewProps) {
  const [activeTab, setActiveTab] = useState<RefTab>('radikal');
  const [radicalQuery, setRadicalQuery] = useState('');
  const [reliabilityFilter, setReliabilityFilter] = useState<
    'Semua' | 'Tinggi' | 'Sedang' | 'Rendah'
  >('Semua');

  const filteredRadicals = CORE_RADICALS.filter((r) => {
    const q = radicalQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      r.radical.includes(q) ||
      r.displayLabel.toLowerCase().includes(q) ||
      r.meaningId.toLowerCase().includes(q) ||
      r.meaningEn.toLowerCase().includes(q) ||
      r.examples.some((ex) => ex.includes(q))
    );
  });

  const filteredSoundFamilies = SOUND_FAMILIES.filter((f) => {
    if (reliabilityFilter === 'Semua') return true;
    return f.reliability === reliabilityFilter;
  });

  const tabs: { id: RefTab; label: string }[] = [
    { id: 'radikal', label: '40 Radikal' },
    { id: 'layout', label: '12 Layout' },
    { id: 'bunyi', label: '25 Bunyi' },
    { id: 'perangkap', label: 'Perangkap & Mirip' },
    { id: 'rumus', label: 'Rumus & Kalimat' },
  ];

  return (
    <div className="space-y-6 animate-enter">
      {/* Banner Header */}
      <section className="rounded-2xl bg-gradient-to-r from-[#D97706] via-[#0D9488] to-[#0284C7] p-6 sm:p-8 text-white shadow-[0_10px_30px_-12px_rgba(13,148,136,0.45)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#FEF3C7]">Bagian 1 · Panduan Referensi Lengkap</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Pustaka Sistem Operasi Ortografi
          </h1>
          <p className="text-sm text-white/90">
            Semua tabel inti tulisan dasar Hanzi: rumus pembentukan, tata letak, radikal, keluarga bunyi, karakter mirip, dan penanda kalimat.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleHidePinyin}
          className={`btn-tactile inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto ${
            progress.hidePinyin
              ? 'bg-[#FFE4E6] text-[#9F1239] border-[#FDA4AF]'
              : 'bg-white/15 text-white border-white/30 hover:bg-white/25'
          }`}
        >
          {progress.hidePinyin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {progress.hidePinyin ? 'Mode Uji Aktif' : 'Tutup Pinyin'}
        </button>
      </section>

      {/* Keterangan Warna Nada (moved from Jalur) */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
        <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2 shrink-0">
          <BookOpen className="w-4 h-4 text-[#6D28D9]" />
          Keterangan Warna Nada
        </h2>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {([1, 2, 3, 4] as const).map((tone) => (
            <div
              key={tone}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border ${TONE_META[tone].bgSoftClass} ${TONE_META[tone].borderClass}`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: TONE_META[tone].hex }}
              />
              <span className="text-[#0F172A] font-medium whitespace-nowrap">
                {TONE_META[tone].label}
              </span>
            </div>
          ))}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FFF1F2] border border-[#FECDD3]">
            <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-[#881337]" />
            <span className="text-[#881337] font-medium whitespace-nowrap">
              Hanzi tanpa pinyin (Mode Uji)
            </span>
          </div>
        </div>
      </section>

      {/* Segmented Tabs */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#E2E8F0] rounded-xl shadow-sm">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === t.id
                  ? 'bg-[#0D9488] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB: 40 Radicals */}
      {activeTab === 'radikal' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={radicalQuery}
                onChange={(e) => setRadicalQuery(e.target.value)}
                placeholder="Cari radikal, arti, atau contoh..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <p className="text-xs text-[#64748B] tabular-nums">
              Menampilkan {filteredRadicals.length} dari 40 radikal · {progress.masteredRadicals.length} sudah dikuasai
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredRadicals.map((rad) => {
              const mastered = progress.masteredRadicals.includes(rad.id);
              return (
                <article
                  key={rad.id}
                  className={`bg-white border rounded-xl p-4 space-y-2 ${
                    mastered ? 'border-[#0F766E]/45' : 'border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="font-hanzi text-3xl font-medium text-[#881337]">
                        {rad.displayLabel}
                      </span>
                      {!progress.hidePinyin && getPinyin(rad.displayLabel) && (
                        <span className="font-mono text-xs font-medium text-[#0F766E]">
                          {getPinyin(rad.displayLabel)}
                        </span>
                      )}
                    </div>
                    {mastered && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F766E]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Kuat
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">{rad.meaningId}</p>
                    <p className="text-xs text-[#64748B]">
                      {rad.meaningEn}
                      {rad.positionHint ? ` · posisi ${rad.positionHint}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-2 border-t border-[#F1F5F9]">
                    {rad.examples.map((ex) => (
                      <HanziChip
                        key={ex}
                        char={ex}
                        hidePinyin={progress.hidePinyin}
                        size="sm"
                        onClick={() => speakHanzi(ex)}
                      />
                    ))}
                    <Volume2 className="w-3.5 h-3.5 text-[#CBD5E1] ml-auto shrink-0" />
                  </div>
                </article>
              );
            })}
          </div>

          {/* Variant forms */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#0F172A]">16 Bentuk Varian Radikal</h2>
            <p className="text-xs text-[#64748B]">
              Bentuk asli berubah ketika ditempatkan di sisi kiri, kanan, atau bawah sebuah karakter.
            </p>
            <div className="flex flex-wrap gap-3">
              {VARIANT_FORMS.map((v, i) => (
                <div
                  key={i}
                  className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-0.5 text-sm"
                >
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-hanzi text-[#475569]">{v.original}</span>
                    <span className="text-[#94A3B8]">→</span>
                    <span className="font-hanzi font-semibold text-[#881337]">{v.variant}</span>
                    {v.note && <span className="text-[11px] text-[#64748B]">({v.note})</span>}
                  </div>
                  {!progress.hidePinyin && getPinyin(v.original) && (
                    <span className="font-mono text-[10px] text-[#64748B]">
                      {getPinyin(v.original)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: 12 Layouts */}
      {activeTab === 'layout' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TWELVE_LAYOUTS.map((layout) => (
              <article
                key={layout.id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-center gap-4"
              >
                <LayoutDiagram type={layout.diagram} size={56} />
                <div className="space-y-1 min-w-0">
                  <p className="text-xs text-[#64748B] tabular-nums">
                    No. {layout.id} · {layout.splitGuide}
                  </p>
                  <h3 className="text-sm font-bold text-[#0F172A]">{layout.nameId}</h3>
                  <div className="flex flex-wrap items-center gap-3 pt-0.5">
                    {layout.examples.split(' ').map((ex) => (
                      <HanziChip
                        key={`${layout.id}-${ex}`}
                        char={ex}
                        hidePinyin={progress.hidePinyin}
                        size="sm"
                        onClick={() => speakHanzi(ex)}
                      />
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">Kebiasaan Posisi Komponen</h2>
            <ul className="space-y-1.5 text-sm text-[#334155]">
              {POSITION_HABITS.map((habit, i) => (
                <li key={i} className="leading-relaxed">
                  {habit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB: 25 Sound Families */}
      {activeTab === 'bunyi' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg">
              {(['Semua', 'Tinggi', 'Sedang', 'Rendah'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setReliabilityFilter(lvl)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    reliabilityFilter === lvl
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#64748B] tabular-nums">
              {filteredSoundFamilies.length} dari 25 keluarga bunyi
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                  <tr>
                    <th className="px-4 py-3 whitespace-nowrap">Akar</th>
                    <th className="px-4 py-3">Anggota Keluarga</th>
                    <th className="px-4 py-3 whitespace-nowrap">Keandalan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredSoundFamilies.map((fam) => (
                    <tr key={fam.id} className="hover:bg-[#F8FAFC]/70">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => speakHanzi(fam.root)}
                          className="flex items-baseline gap-2 group"
                        >
                          <span
                            className={`font-hanzi text-2xl font-medium ${getHanziColorClass(
                              fam.tone,
                              progress.hidePinyin
                            )}`}
                          >
                            {fam.root}
                          </span>
                          {!progress.hidePinyin && (
                            <span className="font-mono text-xs text-[#475569]">{fam.pinyin}</span>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                          {fam.members.map((m) => (
                            <button
                              key={`${fam.id}-${m.char}`}
                              type="button"
                              onClick={() => speakHanzi(m.char)}
                              className="inline-flex items-baseline gap-1 hover:underline"
                            >
                              <span
                                className={`font-hanzi text-lg font-medium ${getHanziColorClass(
                                  m.tone,
                                  progress.hidePinyin
                                )}`}
                              >
                                {m.char}
                              </span>
                              {!progress.hidePinyin && (
                                <span className="font-mono text-xs text-[#64748B]">{m.pinyin}</span>
                              )}
                            </button>
                          ))}
                        </div>
                        {fam.shiftNote && (
                          <p className="text-[11px] text-[#6D28D9] mt-1">
                            Pergeseran: {fam.shiftNote}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium">
                        <span
                          className={
                            fam.reliability === 'Tinggi'
                              ? 'text-[#059669]'
                              : fam.reliability === 'Sedang'
                              ? 'text-[#B45309]'
                              : 'text-[#64748B]'
                          }
                        >
                          {fam.reliability}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sound shift formulas */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">Rumus Pergeseran Bunyi</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                  <tr>
                    <th className="px-4 py-2.5">Yang Berubah</th>
                    <th className="px-4 py-2.5">Aturan Tebakan</th>
                    <th className="px-4 py-2.5">Contoh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {SOUND_SHIFT_RULES.map((r, i) => (
                    <tr key={i}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                        {r.whatChanges}
                      </td>
                      <td className="px-4 py-3 text-sm text-[#475569]">{r.rule}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm">
                        <span className="font-hanzi text-lg text-[#881337]">{r.exampleFrom}</span>{' '}
                        {!progress.hidePinyin && (
                          <span className="font-mono text-xs text-[#64748B]">
                            {r.exampleFromPinyin}
                          </span>
                        )}{' '}
                        <span className="text-[#94A3B8]">→</span>{' '}
                        <span className="font-hanzi text-lg text-[#881337]">{r.exampleTo}</span>{' '}
                        {!progress.hidePinyin && (
                          <span className="font-mono text-xs text-[#64748B]">
                            {r.exampleToPinyin}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Traps, Polyphones & Lookalikes */}
      {activeTab === 'perangkap' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SIMPLIFICATION_TRAPS.map((trap, i) => (
              <article key={i} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2.5">
                <h3 className="text-sm font-bold text-[#0F172A]">{trap.title}</h3>
                <div className="flex flex-wrap gap-2.5">
                  {trap.examples
                    .split(/[ ·]+/)
                    .filter((tok) => /^[\u4e00-\u9fff]+$/.test(tok))
                    .map((ch) => (
                      <HanziChip
                        key={`${i}-${ch}`}
                        char={ch}
                        hidePinyin={progress.hidePinyin}
                        size="sm"
                        onClick={() => speakHanzi(ch)}
                      />
                    ))}
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">{trap.note}</p>
              </article>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#0F172A]">13 Set Karakter Mirip</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {LOOKALIKE_SETS.map((set) => (
                <article
                  key={set.id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2.5"
                >
                  <div className="flex items-center gap-4">
                    {set.chars.map((ch) => (
                      <HanziChip
                        key={ch}
                        char={ch}
                        hidePinyin={progress.hidePinyin}
                        size="lg"
                        onClick={() => speakHanzi(ch)}
                      />
                    ))}
                  </div>
                  <p className="text-xs font-medium text-[#0F172A]">{set.differenceId}</p>
                  <p className="text-xs text-[#64748B]">{set.quickTip}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">
                14 Karakter Multi-Bacaan / 多音字
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px md:bg-[#F1F5F9]">
              {POLYPHONES.map((p) => (
                <div key={p.char} className="bg-white px-5 py-3.5 flex items-center gap-4">
                  <span className="font-hanzi text-3xl font-medium text-[#881337] w-10 shrink-0 text-center">
                    {p.char}
                  </span>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                    {p.readings.map((r) => (
                      <button
                        key={r.word}
                        type="button"
                        onClick={() => speakHanzi(r.word)}
                        className="text-left hover:underline"
                      >
                        <span className={`font-hanzi text-base ${getHanziColorClass(r.tone, progress.hidePinyin)}`}>
                          {r.word}
                        </span>{' '}
                        {!progress.hidePinyin && (
                          <span className="font-mono text-xs text-[#475569]">{r.pinyin}</span>
                        )}
                        <span className="text-xs text-[#64748B]"> · {r.meaningId}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Formulas & Formations */}
      {activeTab === 'rumus' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MASTER_FORMULAS.map((mf) => (
              <article key={mf.label} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2">
                <p className="text-xs font-mono font-semibold text-[#0F766E]">{mf.label}</p>
                <p className="font-mono text-sm sm:text-base font-medium text-[#0F172A]">
                  = {mf.formula}
                </p>
                <p className="text-xs text-[#475569] leading-relaxed">{mf.explanation}</p>
              </article>
            ))}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">Lapisan Bangunan Karakter</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                  <tr>
                    <th className="px-4 py-2.5">Lapisan</th>
                    <th className="px-4 py-2.5">Fungsi</th>
                    <th className="px-4 py-2.5">Contoh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {BUILDING_LAYERS.map((b) => (
                    <tr key={b.layer}>
                      <td className="px-4 py-3 font-medium text-[#0F172A] whitespace-nowrap">
                        {b.layer}{' '}
                        <span className="font-hanzi text-[#64748B]">({b.zh})</span>
                        {!progress.hidePinyin && getPinyin(b.zh) && (
                          <span className="ml-1.5 font-mono text-xs text-[#0F766E]">
                            {getPinyin(b.zh)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#475569]">{b.functionDesc}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-hanzi text-lg text-[#881337]">{b.example}</span>
                        {!progress.hidePinyin && getPinyin(b.example.replace(/[\/,]/g, ' ')) && (
                          <span className="block font-mono text-[11px] text-[#64748B]">
                            {getPinyin(b.example.replace(/[\/,]/g, ' '))}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">6 Cara Pembentukan Karakter / 六书</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                  <tr>
                    <th className="px-4 py-2.5">Jenis</th>
                    <th className="px-4 py-2.5">Rumus</th>
                    <th className="px-4 py-2.5">Contoh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {CHARACTER_FORMATIONS.map((cf) => (
                    <tr key={cf.zh}>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-hanzi text-base text-[#881337] font-semibold mr-1.5">
                          {cf.zh}
                        </span>
                        {!progress.hidePinyin && getPinyin(cf.zh) && (
                          <span className="font-mono text-xs text-[#0F766E] mr-2">
                            {getPinyin(cf.zh)}
                          </span>
                        )}
                        <span className="text-[#0F172A] font-medium block text-xs mt-0.5">
                          {cf.nameId}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#475569]">
                        {cf.formula}
                        {cf.note && <p className="text-xs text-[#6D28D9] mt-0.5">{cf.note}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2.5">
                          {cf.examples
                            .split(/[ /]+/)
                            .filter((tok) => /^[\u4e00-\u9fff]+$/.test(tok))
                            .map((ch) => (
                              <HanziChip
                                key={`${cf.zh}-${ch}`}
                                char={ch}
                                hidePinyin={progress.hidePinyin}
                                size="sm"
                                onClick={() => speakHanzi(ch)}
                              />
                            ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">9 Rumus Pola Kata</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                  <tr>
                    <th className="px-4 py-2.5">Pola</th>
                    <th className="px-4 py-2.5">Rumus</th>
                    <th className="px-4 py-2.5">Contoh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {WORD_FORMULAS.map((wf) => (
                    <tr key={wf.pattern}>
                      <td className="px-4 py-3 font-semibold text-[#0F172A] whitespace-nowrap">
                        {wf.pattern}
                      </td>
                      <td className="px-4 py-3 text-[#475569]">{wf.formula}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-3">
                          {wf.examples.map((ex) => (
                            <span key={ex.word} className="inline-flex flex-col text-sm">
                              <span className="inline-flex items-baseline gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => speakHanzi(ex.word.split('→').pop()?.trim() || ex.word)}
                                  className="font-hanzi text-base font-medium text-[#881337] hover:underline"
                                >
                                  {ex.word}
                                </button>
                                {!progress.hidePinyin && (
                                  <span className="font-mono text-xs text-[#0F766E]">
                                    {ex.pinyin}
                                  </span>
                                )}
                              </span>
                              <span className="text-xs text-[#64748B]">{ex.meaning}</span>
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">Penanda Struktur Kalimat</h2>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {SENTENCE_MARKERS.map((sm) => (
                <div key={sm.marker} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <p className="font-hanzi text-lg font-semibold text-[#881337]">{sm.marker}</p>
                      {!progress.hidePinyin && getPinyin(sm.marker) && (
                        <span className="font-mono text-xs font-medium text-[#0F766E]">
                          {getPinyin(sm.marker)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#334155]">{sm.roleId}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-hanzi text-base text-[#0F172A]">{sm.example}</p>
                    {!progress.hidePinyin && getPinyin(sm.example) && (
                      <p className="font-mono text-xs text-[#0F766E]">{getPinyin(sm.example)}</p>
                    )}
                    <p className="text-xs text-[#64748B]">{sm.gloss}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Protokol 6 Langkah untuk Karakter Baru
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SIX_STEP_PROTOCOL.map((p) => (
                <div key={p.step} className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                  <p className="text-xs font-bold text-[#0F766E]">
                    Langkah {p.step} · {p.title}
                  </p>
                  <p className="text-xs text-[#475569] leading-relaxed">{p.prompt}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
