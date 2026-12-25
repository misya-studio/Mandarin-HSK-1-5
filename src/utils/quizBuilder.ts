import { CALENDAR_60_DAYS } from '../data/calendar60';
import {
  BUILDING_LAYERS,
  CHARACTER_FORMATIONS,
  CORE_RADICALS,
  DECODE_PRACTICE_SET,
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
import { MistakeItem, PathNode, QuizCategory, QuizQuestion, SubChapter } from '../types/curriculum';
import { shuffle } from './tone';

function pickDistractors(correct: string, pool: string[], count = 3): string[] {
  const unique = Array.from(new Set(pool.filter((p) => p !== correct)));
  return shuffle(unique).slice(0, count);
}

export function buildRadicalsQuiz(limit = 10, onlyUnmasteredIds?: string[]): QuizQuestion[] {
  const basePool =
    onlyUnmasteredIds && onlyUnmasteredIds.length >= 4
      ? CORE_RADICALS.filter((r) => onlyUnmasteredIds.includes(r.id))
      : CORE_RADICALS;
  const selected = shuffle(basePool).slice(0, Math.min(limit, basePool.length));
  const allMeanings = CORE_RADICALS.map((r) => r.meaningId);

  return selected.map((rad, idx) => {
    const isMeaningMode = idx % 3 !== 2;
    if (isMeaningMode) {
      const distractors = pickDistractors(rad.meaningId, allMeanings, 3);
      return {
        id: `rad-m-${rad.id}`,
        category: 'radicals',
        prompt: 'Apa bidang makna dari radikal berikut?',
        subPrompt: `Contoh dalam huruf: ${rad.examples.join(' · ')}`,
        hanzi: rad.radical,
        choices: shuffle([rad.meaningId, ...distractors]),
        correctAnswer: rad.meaningId,
        explanation: `${rad.displayLabel} bermakna "${rad.meaningId}" (${rad.meaningEn}). Contoh: ${rad.examples.join(', ')}.`,
        metaKey: rad.id,
      };
    }
    const otherRadicals = CORE_RADICALS.map((r) => r.radical);
    const distractors = pickDistractors(rad.radical, otherRadicals, 3);
    return {
      id: `rad-s-${rad.id}`,
      category: 'radicals',
      prompt: `Radikal mana yang berarti "${rad.meaningId}"?`,
      subPrompt: `Petunjuk contoh: ${rad.examples.join(' · ')}`,
      choices: shuffle([rad.radical, ...distractors]),
      correctAnswer: rad.radical,
      explanation: `${rad.displayLabel} adalah radikal untuk "${rad.meaningId}". Posisi umum: ${rad.positionHint ?? 'bervariasi'}.`,
      metaKey: rad.id,
    };
  });
}

export function buildLayoutsQuiz(limit = 10): QuizQuestion[] {
  const selected = shuffle(TWELVE_LAYOUTS).slice(0, Math.min(limit, TWELVE_LAYOUTS.length));
  const allNames = TWELVE_LAYOUTS.map((l) => l.nameId);

  return selected.map((layout) => {
    const distractors = pickDistractors(layout.nameId, allNames, 3);
    return {
      id: `lay-${layout.id}`,
      category: 'layouts',
      prompt: 'Apa pola tata letak dari karakter ini?',
      subPrompt: `Cara membelah: ${layout.splitGuide} · Contoh lain: ${layout.examples}`,
      hanzi: layout.sampleChar,
      layoutDiagram: layout.diagram,
      choices: shuffle([layout.nameId, ...distractors]),
      correctAnswer: layout.nameId,
      explanation: `${layout.sampleChar} menggunakan tata letak ${layout.nameId} (${layout.nameEn}): ${layout.splitGuide}.${
        layout.meaningPart && layout.soundPart
          ? ` Blok makna: ${layout.meaningPart}, blok lain: ${layout.soundPart}.`
          : ''
      }`,
    };
  });
}

export function buildSoundFamiliesQuiz(limit = 10): QuizQuestion[] {
  const selected = shuffle(SOUND_FAMILIES).slice(0, Math.min(limit, SOUND_FAMILIES.length));
  const allPinyins = SOUND_FAMILIES.map((f) => f.pinyin);

  return selected.map((fam, idx) => {
    const member = fam.members[idx % fam.members.length];
    if (idx % 3 === 2) {
      const choices = ['Tinggi', 'Sedang', 'Rendah'];
      return {
        id: `sf-rel-${fam.id}`,
        category: 'sounds',
        prompt: `Seberapa tinggi keandalan keluarga bunyi akar "${fam.root}"?`,
        subPrompt: `Anggota: ${fam.members.map((m) => m.char).join(' · ')}`,
        hanzi: fam.root,
        hanziPinyin: fam.pinyin,
        tone: fam.tone,
        choices,
        correctAnswer: fam.reliability,
        explanation: `Keluarga ${fam.root} (${fam.pinyin}) memiliki tingkat keandalan ${fam.reliability}. ${
          fam.shiftNote ? `Catatan pergeseran: ${fam.shiftNote}.` : 'Nada tetap wajib dihafal terpisah.'
        }`,
      };
    }

    const distractors = pickDistractors(fam.pinyin, allPinyins, 3);
    return {
      id: `sf-root-${fam.id}-${member.char}`,
      category: 'sounds',
      prompt: `Karakter "${member.char}" termasuk rumpun akar bunyi mana?`,
      subPrompt: 'Pilih pinyin akar keluarganya (ingat: nada bisa berubah!).',
      hanzi: member.char,
      hanziPinyin: member.pinyin,
      tone: member.tone,
      choices: shuffle([fam.pinyin, ...distractors]),
      correctAnswer: fam.pinyin,
      explanation: `${member.char} (${member.pinyin}) berasal dari akar bunyi ${fam.root} (${fam.pinyin}) · Keandalan: ${fam.reliability}.`,
    };
  });
}

export function buildLookalikesQuiz(limit = 13): QuizQuestion[] {
  const selected = shuffle(LOOKALIKE_SETS).slice(0, Math.min(limit, LOOKALIKE_SETS.length));
  return selected.map((set) => ({
    id: `la-${set.id}`,
    category: 'lookalikes',
    prompt: set.quizPrompt,
    subPrompt: `Petunjuk goresan: ${set.distractorHint}`,
    choices: shuffle([...set.chars]),
    correctAnswer: set.targetChar,
    explanation: `${set.differenceId}. Tips: ${set.quickTip}`,
  }));
}

export function buildPolyphonesQuiz(limit = 12): QuizQuestion[] {
  const allPairs = POLYPHONES.flatMap((p) =>
    p.readings.map((r) => ({ char: p.char, ...r, allForChar: p.readings }))
  );
  const selected = shuffle(allPairs).slice(0, Math.min(limit, allPairs.length));
  const poolPinyin = POLYPHONES.flatMap((p) => p.readings.map((r) => r.pinyin));

  return selected.map((item, idx) => {
    const otherSameChar = item.allForChar
      .map((r) => r.pinyin)
      .filter((py) => py !== item.pinyin);
    const extraDistractors = pickDistractors(
      item.pinyin,
      poolPinyin.filter((py) => !otherSameChar.includes(py)),
      Math.max(0, 3 - otherSameChar.length)
    );
    return {
      id: `poly-${item.char}-${item.word}-${idx}`,
      category: 'polyphones',
      prompt: `Bagaimana bacaan "${item.char}" dalam kata ini?`,
      subPrompt: `Arti kata: ${item.meaningId}`,
      hanzi: item.word,
      hanziPinyin: item.pinyin,
      tone: item.tone,
      choices: shuffle([item.pinyin, ...otherSameChar, ...extraDistractors]),
      correctAnswer: item.pinyin,
      explanation: `Dalam ${item.word} (${item.meaningId}), karakter ${item.char} dibaca ${item.pinyin}.`,
    };
  });
}

export function buildDayBatchQuiz(dayNumber: number): QuizQuestion[] {
  const dayData = CALENDAR_60_DAYS.find((d) => d.day === dayNumber);
  if (!dayData) return [];
  const allPinyins = CALENDAR_60_DAYS.flatMap((d) => d.seeds.map((s) => s.pinyin));

  return shuffle(dayData.seeds).map((seed, idx) => {
    const distractors = pickDistractors(seed.pinyin, allPinyins, 3);
    return {
      id: `day-${dayNumber}-${seed.char}-${idx}`,
      category: 'day-batch',
      prompt: 'Pilih pelafalan (pinyin) yang tepat untuk karakter ini:',
      subPrompt: `Hari ${dayNumber} · Fokus: ${dayData.focus}`,
      hanzi: seed.char,
      hanziPinyin: seed.pinyin,
      tone: seed.tone,
      choices: shuffle([seed.pinyin, ...distractors]),
      correctAnswer: seed.pinyin,
      explanation: `${seed.char} dibaca ${seed.pinyin} (Nada ${seed.tone === 0 ? 'Netral' : seed.tone}).`,
    };
  });
}

export function buildFormationsQuiz(limit = 10): QuizQuestion[] {
  const formationNames = CHARACTER_FORMATIONS.map((cf) => cf.nameId);
  const formationQs: QuizQuestion[] = CHARACTER_FORMATIONS.map((cf) => {
    const sample = cf.examples.split(' ')[0];
    return {
      id: `form-type-${cf.zh}`,
      category: 'formations',
      prompt: `Karakter "${sample}" termasuk jenis pembentukan karakter apa?`,
      subPrompt: `Rumus: ${cf.formula}`,
      hanzi: sample,
      choices: shuffle([cf.nameId, ...pickDistractors(cf.nameId, formationNames, 3)]),
      correctAnswer: cf.nameId,
      explanation: `${cf.zh} (${cf.nameId}): ${cf.formula}. Contoh: ${cf.examples}.`,
    };
  });

  const layerNames = BUILDING_LAYERS.map((b) => b.layer);
  const layerQs: QuizQuestion[] = BUILDING_LAYERS.map((b, i) => ({
    id: `form-layer-${i}`,
    category: 'formations',
    prompt: `Lapisan bangunan karakter mana yang berfungsi untuk "${b.functionDesc}"?`,
    subPrompt: `Contoh: ${b.example}`,
    hanzi: b.zh,
    choices: shuffle([b.layer, ...pickDistractors(b.layer, layerNames, 3)]),
    correctAnswer: b.layer,
    explanation: `${b.layer} (${b.zh}): ${b.functionDesc}. Contoh: ${b.example}.`,
  }));

  const formulaQs: QuizQuestion[] = [
    {
      id: 'form-qing-sound',
      category: 'formations',
      prompt: 'Pada karakter 清 (qīng, jernih), bagian mana penunjuk bunyinya?',
      hanzi: '清',
      choices: shuffle(['青 (qīng)', '氵 (air)', 'Keduanya sama', 'Tidak ada']),
      correctAnswer: '青 (qīng)',
      explanation: '清 = 氵 (makna: air) + 青 (bunyi: qīng). Ini pola fono-semantik (形声) yang mencakup ±80% Hanzi modern.',
    },
    {
      id: 'form-xiu-ideograph',
      category: 'formations',
      prompt: 'Mengapa karakter 休 berarti "istirahat"?',
      hanzi: '休',
      choices: shuffle([
        'Orang (亻) bersandar di pohon (木)',
        'Pohon (木) memberi bunyi xiū',
        'Tangan memegang kayu',
        'Pinjaman bunyi klasik',
      ]),
      correctAnswer: 'Orang (亻) bersandar di pohon (木)',
      explanation: '休 adalah ideograf gabungan (会意): gabungan makna orang + pohon membentuk makna istirahat.',
    },
  ];

  return shuffle([...formationQs, ...layerQs, ...formulaQs]).slice(0, limit);
}

export function buildSentencesQuiz(limit = 10): QuizQuestion[] {
  const allWordPatterns = WORD_FORMULAS.map((w) => w.pattern);
  const wordQs: QuizQuestion[] = WORD_FORMULAS.map((wf, i) => {
    const ex = wf.examples[0];
    return {
      id: `sent-wf-${i}`,
      category: 'sentences',
      prompt: `Kata "${ex.word}" (${ex.meaning}) mengikuti pola pembentukan kata apa?`,
      subPrompt: `Rumus: ${wf.formula}`,
      hanzi: ex.word,
      hanziPinyin: ex.pinyin,
      choices: shuffle([wf.pattern, ...pickDistractors(wf.pattern, allWordPatterns, 3)]),
      correctAnswer: wf.pattern,
      explanation: `${ex.word} (${ex.pinyin}) mengikuti pola ${wf.pattern}: ${wf.formula}.`,
    };
  });

  const allMarkerRoles = SENTENCE_MARKERS.map((m) => m.roleId);
  const markerQs: QuizQuestion[] = SENTENCE_MARKERS.map((m, i) => ({
    id: `sent-mk-${i}`,
    category: 'sentences',
    prompt: `Apa fungsi utama penanda struktur "${m.marker}"?`,
    subPrompt: `Contoh: ${m.example}`,
    hanzi: m.marker.split(' ')[0],
    choices: shuffle([m.roleId, ...pickDistractors(m.roleId, allMarkerRoles, 3)]),
    correctAnswer: m.roleId,
    explanation: `${m.marker} → ${m.roleId}. Contoh: ${m.example} (${m.gloss}).`,
  }));

  return shuffle([...wordQs, ...markerQs]).slice(0, limit);
}

export function buildMistakesQuiz(mistakes: MistakeItem[]): QuizQuestion[] {
  return shuffle(mistakes).slice(0, 12).map((m) => ({
    id: m.id,
    category: 'mistakes',
    prompt: m.prompt,
    subPrompt: 'Diambil dari Bank Kesalahan Anda',
    hanzi: m.hanzi,
    choices: shuffle(m.choices),
    correctAnswer: m.correctAnswer,
    explanation: m.explanation,
  }));
}

export function buildPathLesson(node: PathNode): QuizQuestion[] {
  switch (node.kind) {
    case 'radicals':
      return [
        {
          id: 'c-rad-1',
          category: 'radicals',
          isConceptCard: true,
          prompt: 'Mengapa radikal adalah langkah pertama?',
          conceptNote:
            'Jika semua huruf dihafal sebagai gambar utuh, karakter mirip mudah tertukar. Radikal adalah petunjuk kategori makna dasar yang berulang di ratusan karakter Hanzi.',
          conceptExamples: [
            { char: '氵', label: 'air (河, 洗, 汗)' },
            { char: '扌', label: 'aksi tangan (打, 拿, 摔)' },
            { char: '讠', label: 'ucapan (说, 话, 论)' },
            { char: '月', label: 'tubuh/organ (脸, 腿, 胃)' },
          ],
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        {
          id: 'c-rad-2',
          category: 'radicals',
          isConceptCard: true,
          prompt: 'Bentuk varian saat menempel di kiri/bawah',
          conceptNote: 'Beberapa radikal menyederhanakan bentuknya ketika menjadi bagian dari karakter gabungan.',
          conceptExamples: VARIANT_FORMS.slice(0, 6).map((v) => ({
            char: `${v.original}→${v.variant}`,
            label: v.note ? `posisi ${v.note}` : 'varian umum',
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...buildRadicalsQuiz(6),
      ];

    case 'layouts':
      return [
        {
          id: 'c-lay-1',
          category: 'layouts',
          isConceptCard: true,
          prompt: 'Belah setiap karakter menjadi blok',
          conceptNote:
            'Sebelum menebak bunyi atau makna, kenali salah satu dari 12 tata letak. Radikal kiri (氵扌讠钅) dan atas (艹竹宀) hampir selalu menjadi petunjuk makna.',
          conceptExamples: [
            { char: '清', label: 'Kiri–Kanan (氵 + 青)' },
            { char: '草', label: 'Atas–Bawah (艹 + 早)' },
            { char: '国', label: 'Kurungan penuh' },
            { char: '这', label: 'Kiri bawah (辶 + 文)' },
          ],
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...buildLayoutsQuiz(6),
      ];

    case 'formations': {
      const formQuestions: QuizQuestion[] = CHARACTER_FORMATIONS.slice(0, 4).map((cf) => ({
        id: `form-${cf.zh}`,
        category: 'layouts',
        prompt: `Karakter "${cf.examples.split(' ')[0]}" termasuk jenis pembentukan apa?`,
        subPrompt: `Rumus: ${cf.formula}`,
        hanzi: cf.examples.split(' ')[0],
        choices: shuffle(['Piktograf', 'Indikator', 'Ideograf Gabungan', 'Fono-semantik']),
        correctAnswer: cf.nameId,
        explanation: `${cf.zh} (${cf.nameId}): ${cf.formula}. Contoh: ${cf.examples}.`,
      }));
      return [
        {
          id: 'c-form-1',
          category: 'layouts',
          isConceptCard: true,
          prompt: '6 Cara Pembentukan Karakter (六书)',
          conceptNote:
            'Kabar baiknya: sekitar 80% karakter Mandarin modern adalah 形声 (fono-semantik) = blok makna + blok bunyi.',
          conceptExamples: CHARACTER_FORMATIONS.slice(0, 4).map((cf) => ({
            char: cf.zh,
            label: `${cf.nameId}: ${cf.examples.split(' ').slice(0, 2).join('')}`,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...formQuestions,
        {
          id: 'form-check-qing',
          category: 'layouts',
          prompt: 'Pada karakter 清 (qīng, jernih), bagian mana penunjuk bunyinya?',
          hanzi: '清',
          choices: shuffle(['青 (qīng)', '氵 (air)', 'Keduanya sama', 'Tidak ada']),
          correctAnswer: '青 (qīng)',
          explanation: '清 = 氵 (makna: air) + 青 (bunyi: qīng). Ini pola fono-semantik klasik!',
        },
      ];
    }

    case 'sounds': {
      const shiftQuestions: QuizQuestion[] = SOUND_SHIFT_RULES.slice(1, 5).map((r, i) => ({
        id: `shift-${i}`,
        category: 'sounds',
        prompt: `Dari ${r.exampleFrom} (${r.exampleFromPinyin}) ke ${r.exampleTo} (${r.exampleToPinyin}), aturan pergeseran apa yang terjadi?`,
        hanzi: `${r.exampleFrom} → ${r.exampleTo}`,
        choices: shuffle(['b ↔ p, d ↔ t, g ↔ k', 'j ↔ q ↔ x', 'g/k/h ↔ j/q/x', '-n ↔ -ng']),
        correctAnswer: r.whatChanges,
        explanation: `${r.whatChanges}: ${r.rule}. Contoh: ${r.exampleFrom} (${r.exampleFromPinyin}) → ${r.exampleTo} (${r.exampleToPinyin}).`,
      }));
      return [
        {
          id: 'c-sound-1',
          category: 'sounds',
          isConceptCard: true,
          prompt: 'Tebak bunyi lewat keluarga akar',
          conceptNote:
            'Keluarga bunyi memberi tebakan awal, tetapi ingat: NADA tidak selalu sama! Selalu cek keandalan (Tinggi, Sedang, Rendah).',
          conceptExamples: [
            { char: '青', pinyin: 'qīng', label: '请 清 情 晴 精' },
            { char: '包', pinyin: 'bāo', label: '抱 饱 跑 泡' },
            { char: '令', pinyin: 'lìng', label: '铃 龄 领 邻' },
            { char: '古', pinyin: 'gǔ', label: '姑 故 固 估 苦' },
          ],
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...shiftQuestions,
        ...buildSoundFamiliesQuiz(4),
      ];
    }

    case 'traps':
      return [
        {
          id: 'c-trap-1',
          category: 'lookalikes',
          isConceptCard: true,
          prompt: 'Waspada perangkap penyederhanaan & karakter mirip',
          conceptNote:
            'Komponen 又 sering hanya placeholder (汉 难 欢 对 鸡 戏) — bukan petunjuk bunyi! Sementara karakter mirip seperti 己/已/巳 harus dibedakan dari satu goresan.',
          conceptExamples: [
            { char: '己已巳', label: 'celah kiri: buka / setengah / tutup' },
            { char: '喝渴', label: '口 minum · 氵 haus' },
            { char: '买卖', label: '卖 jual punya 十 di atas' },
            { char: '行', label: '银行 háng · 行人 xíng' },
          ],
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...buildLookalikesQuiz(4),
        ...buildPolyphonesQuiz(3),
      ];

    case 'sentences': {
      const markerQs: QuizQuestion[] = SENTENCE_MARKERS.slice(0, 4).map((m, i) => ({
        id: `mark-${i}`,
        category: 'layouts',
        prompt: `Apa fungsi utama penanda struktur "${m.marker}"?`,
        subPrompt: `Contoh: ${m.example}`,
        hanzi: m.marker.split(' ')[0],
        choices: shuffle([
          m.roleId,
          ...pickDistractors(
            m.roleId,
            SENTENCE_MARKERS.map((x) => x.roleId),
            3
          ),
        ]),
        correctAnswer: m.roleId,
        explanation: `${m.marker} → ${m.roleId}. Contoh: ${m.example} (${m.gloss}).`,
      }));
      const wordQs: QuizQuestion[] = WORD_FORMULAS.slice(0, 3).map((wf, i) => ({
        id: `wf-${i}`,
        category: 'layouts',
        prompt: `Kata "${wf.examples[0].word}" (${wf.examples[0].meaning}) mengikuti pola kata apa?`,
        hanzi: wf.examples[0].word,
        hanziPinyin: wf.examples[0].pinyin,
        choices: shuffle([
          wf.pattern,
          ...pickDistractors(
            wf.pattern,
            WORD_FORMULAS.map((x) => x.pattern),
            3
          ),
        ]),
        correctAnswer: wf.pattern,
        explanation: `${wf.examples[0].word} mengikuti pola ${wf.pattern} (${wf.formula}).`,
      }));
      return [
        {
          id: 'c-sent-1',
          category: 'layouts',
          isConceptCard: true,
          prompt: 'Dari karakter ke kata dan kalimat',
          conceptNote:
            'Saat membaca kalimat panjang, identifikasi penanda struktur terlebih dahulu (的/地/得, 了/着/过, 把, 被) agar hubungan antar kata langsung terlihat jelas.',
          conceptExamples: [
            { char: '火车', label: 'Penjelas + Inti' },
            { char: '提高', label: 'Verba + Hasil' },
            { char: '把+O+V', label: 'objek dikenai aksi' },
            { char: '被+V', label: 'kalimat pasif' },
          ],
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...wordQs,
        ...markerQs,
      ];
    }

    case 'decode':
      return [
        {
          id: 'c-dec-1',
          category: 'decode',
          isConceptCard: true,
          prompt: 'Protokol 6 Langkah Dekode Karakter Baru',
          conceptNote:
            '1. Belah tata letak · 2. Cek bagian makna · 3. Tebak bunyi & kerabat · 4. Cocokkan pola kata · 5. Cek penanda kalimat · 6. Verifikasi & catat review.',
          conceptExamples: DECODE_PRACTICE_SET.slice(0, 4).map((d) => ({
            char: d.char,
            label: `${d.radical} + ${d.soundPart}`,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...DECODE_PRACTICE_SET.slice(0, 5).map((d) => ({
          id: `path-dec-${d.id}`,
          category: 'decode' as QuizCategory,
          prompt: `Tebak bidang makna dari karakter "${d.char}" (${d.radical} + ${d.soundPart}):`,
          hanzi: d.char,
          choices: shuffle(d.meaningChoices),
          correctAnswer: d.meaningField,
          explanation: `${d.char} (${d.pinyin}) = ${d.radical} (${d.meaningField}) + ${d.soundPart}. Arti: ${d.meaningId}. ${d.soundNote}.`,
        })),
      ];
  }
}

function buildRadicalSliceLesson(
  title: string,
  note: string,
  startIdx: number,
  endIdx: number,
  includeVariants = false
): QuizQuestion[] {
  const slice = CORE_RADICALS.slice(startIdx, endIdx);
  const allMeanings = CORE_RADICALS.map((r) => r.meaningId);
  const cards: QuizQuestion[] = [
    {
      id: `c-rad-slice-${startIdx}-a`,
      category: 'radicals',
      isConceptCard: true,
      prompt: `${title} (1/2)`,
      conceptNote: note,
      conceptExamples: slice.slice(0, 5).map((r) => ({
        char: r.displayLabel,
        label: `${r.meaningId} · ${r.examples.join(' ')}`,
      })),
      choices: [],
      correctAnswer: '',
      explanation: '',
    },
    {
      id: `c-rad-slice-${startIdx}-b`,
      category: 'radicals',
      isConceptCard: true,
      prompt: `${title} (2/2)`,
      conceptNote: 'Perhatikan contoh karakter agar langsung mengenali radikal ini saat membaca teks.',
      conceptExamples: slice.slice(5, 10).map((r) => ({
        char: r.displayLabel,
        label: `${r.meaningId} · ${r.examples.join(' ')}`,
      })),
      choices: [],
      correctAnswer: '',
      explanation: '',
    },
  ];

  if (includeVariants) {
    cards.push({
      id: 'c-rad-variants',
      category: 'radicals',
      isConceptCard: true,
      prompt: '16 Bentuk Varian Radikal',
      conceptNote:
        'Beberapa radikal berubah bentuk saat menempati sisi kiri, kanan, atau bawah sebuah karakter.',
      conceptExamples: VARIANT_FORMS.slice(0, 8).map((v) => ({
        char: `${v.original}→${v.variant}`,
        label: v.note ? `sisi ${v.note}` : 'bentuk samping',
      })),
      choices: [],
      correctAnswer: '',
      explanation: '',
    });
  }

  const questions: QuizQuestion[] = slice.slice(0, 6).map((rad, i) => {
    if (i % 3 === 2) {
      return {
        id: `sub-rad-s-${rad.id}`,
        category: 'radicals',
        prompt: `Radikal mana yang bermakna "${rad.meaningId}"?`,
        subPrompt: `Contoh: ${rad.examples.join(' · ')}`,
        choices: shuffle([
          rad.radical,
          ...pickDistractors(
            rad.radical,
            CORE_RADICALS.map((r) => r.radical),
            3
          ),
        ]),
        correctAnswer: rad.radical,
        explanation: `${rad.displayLabel} berarti "${rad.meaningId}". Contoh: ${rad.examples.join(', ')}.`,
        metaKey: rad.id,
      };
    }
    return {
      id: `sub-rad-m-${rad.id}`,
      category: 'radicals',
      prompt: 'Apa bidang makna radikal berikut?',
      subPrompt: `Contoh karakter: ${rad.examples.join(' · ')}`,
      hanzi: rad.radical,
      choices: shuffle([rad.meaningId, ...pickDistractors(rad.meaningId, allMeanings, 3)]),
      correctAnswer: rad.meaningId,
      explanation: `${rad.displayLabel} bermakna "${rad.meaningId}" (${rad.meaningEn}).`,
      metaKey: rad.id,
    };
  });

  if (includeVariants) {
    questions.push({
      id: 'sub-rad-var-q1',
      category: 'radicals',
      prompt: 'Bentuk varian dari radikal 水 (air) saat di sisi kiri adalah...',
      hanzi: '水',
      choices: shuffle(['氵', '冫', '忄', '扌']),
      correctAnswer: '氵',
      explanation: '水 berubah menjadi 氵 (tiga titik air) di sisi kiri, seperti pada 河, 洗, 泪.',
    });
  }

  return [...cards, ...questions];
}

function buildLayoutSliceLesson(
  title: string,
  note: string,
  startIdx: number,
  endIdx: number,
  includeHabits = false
): QuizQuestion[] {
  const slice = TWELVE_LAYOUTS.slice(startIdx, endIdx);
  const allNames = TWELVE_LAYOUTS.map((l) => l.nameId);
  const cards: QuizQuestion[] = [
    {
      id: `c-lay-slice-${startIdx}`,
      category: 'layouts',
      isConceptCard: true,
      prompt: title,
      conceptNote: note,
      conceptExamples: slice.map((l) => ({
        char: l.sampleChar,
        label: `${l.nameId} (${l.splitGuide})`,
      })),
      choices: [],
      correctAnswer: '',
      explanation: '',
    },
  ];
  if (includeHabits) {
    cards.push({
      id: 'c-lay-habits',
      category: 'layouts',
      isConceptCard: true,
      prompt: 'Kebiasaan Posisi Penunjuk Makna',
      conceptNote: POSITION_HABITS.join(' '),
      conceptExamples: [
        { char: '氵扌讠钅', label: 'kiri = makna' },
        { char: '刂页阝', label: 'kanan = makna' },
        { char: '艹竹宀', label: 'atas = makna' },
        { char: '心灬皿', label: 'bawah = makna' },
      ],
      choices: [],
      correctAnswer: '',
      explanation: '',
    });
  }

  const questions: QuizQuestion[] = slice.map((l) => ({
    id: `sub-lay-${l.id}`,
    category: 'layouts',
    prompt: 'Apa pola tata letak dari karakter ini?',
    subPrompt: `Petunjuk belah: ${l.splitGuide} · Contoh lain: ${l.examples}`,
    hanzi: l.sampleChar,
    layoutDiagram: l.diagram,
    choices: shuffle([l.nameId, ...pickDistractors(l.nameId, allNames, 3)]),
    correctAnswer: l.nameId,
    explanation: `${l.sampleChar} memakai pola ${l.nameId} (${l.nameEn}): ${l.splitGuide}.`,
  }));

  if (includeHabits) {
    questions.push({
      id: 'sub-lay-habit-q',
      category: 'layouts',
      prompt: 'Jika karakter memiliki 氵, 扌, 讠, atau 钅 di sisi kiri, blok tersebut biasanya adalah...',
      choices: shuffle([
        'Petunjuk makna (radikal)',
        'Petunjuk bunyi utama',
        'Penanda nada',
        'Placeholder kosong',
      ]),
      correctAnswer: 'Petunjuk makna (radikal)',
      explanation: '氵, 扌, 讠, 钅 di sisi kiri hampir selalu menandakan bidang makna karakter.',
    });
  }

  return [...cards, ...questions];
}

function buildSoundSliceLesson(
  title: string,
  note: string,
  familyIds: string[],
  includeShifts = false
): QuizQuestion[] {
  const slice = SOUND_FAMILIES.filter((f) => familyIds.includes(f.id));
  const allPinyins = SOUND_FAMILIES.map((f) => f.pinyin);

  const cards: QuizQuestion[] = [
    {
      id: `c-sf-${familyIds[0]}`,
      category: 'sounds',
      isConceptCard: true,
      prompt: title,
      conceptNote: note,
      conceptExamples: slice.slice(0, 6).map((f) => ({
        char: f.root,
        pinyin: f.pinyin,
        label: f.members.map((m) => m.char).join(' '),
      })),
      choices: [],
      correctAnswer: '',
      explanation: '',
    },
  ];

  if (slice.length > 6) {
    cards.push({
      id: `c-sf-${familyIds[0]}-2`,
      category: 'sounds',
      isConceptCard: true,
      prompt: `${title} (lanjutan)`,
      conceptNote: 'Perhatikan apakah bunyi anggota masih mirip dengan akarnya atau mengalami pergeseran.',
      conceptExamples: slice.slice(6).map((f) => ({
        char: f.root,
        pinyin: f.pinyin,
        label: f.members.map((m) => m.char).join(' '),
      })),
      choices: [],
      correctAnswer: '',
      explanation: '',
    });
  }

  if (includeShifts) {
    cards.push({
      id: 'c-sf-shifts',
      category: 'sounds',
      isConceptCard: true,
      prompt: '6 Rumus Pergeseran Bunyi',
      conceptNote: 'Jangan pernah menganggap nada pasti sama. Ini pola perubahan bunyi paling umum dalam sejarah Mandarin.',
      conceptExamples: SOUND_SHIFT_RULES.slice(1, 5).map((r) => ({
        char: `${r.exampleFrom}→${r.exampleTo}`,
        pinyin: `${r.exampleFromPinyin}→${r.exampleToPinyin}`,
        label: r.whatChanges,
      })),
      choices: [],
      correctAnswer: '',
      explanation: '',
    });
  }

  const questions: QuizQuestion[] = slice.slice(0, 5).map((fam) => {
    const member = fam.members[0];
    return {
      id: `sub-sf-${fam.id}`,
      category: 'sounds',
      prompt: `Karakter "${member.char}" mengikuti rumpun bunyi akar mana?`,
      subPrompt: `Keandalan rumpun ${fam.root}: ${fam.reliability}`,
      hanzi: member.char,
      hanziPinyin: member.pinyin,
      tone: member.tone,
      choices: shuffle([fam.pinyin, ...pickDistractors(fam.pinyin, allPinyins, 3)]),
      correctAnswer: fam.pinyin,
      explanation: `${member.char} (${member.pinyin}) berakar dari ${fam.root} (${fam.pinyin}).${
        fam.shiftNote ? ` Pergeseran: ${fam.shiftNote}.` : ''
      }`,
    };
  });

  if (includeShifts) {
    SOUND_SHIFT_RULES.slice(1, 4).forEach((r, i) => {
      questions.push({
        id: `sub-shift-${i}`,
        category: 'sounds',
        prompt: `Perubahan ${r.exampleFrom} (${r.exampleFromPinyin}) → ${r.exampleTo} (${r.exampleToPinyin}) termasuk aturan...`,
        hanzi: `${r.exampleFrom} → ${r.exampleTo}`,
        choices: shuffle(['b ↔ p, d ↔ t, g ↔ k', 'j ↔ q ↔ x', 'g/k/h ↔ j/q/x', '-n ↔ -ng']),
        correctAnswer: r.whatChanges,
        explanation: `${r.whatChanges}: ${r.rule}.`,
      });
    });
  }

  return [...cards, ...questions];
}

export function buildSubChapterLesson(sub: SubChapter): QuizQuestion[] {
  switch (sub.id) {
    // Bab 1: 40 Radikal & Varian
    case 'sub-1-1':
      return buildRadicalSliceLesson(
        '1.1 · Radikal Manusia, Indra & Gerak',
        '10 radikal pertama yang paling sering muncul di karakter percakapan sehari-hari.',
        0,
        10
      );
    case 'sub-1-2':
      return buildRadicalSliceLesson(
        '1.2 · Radikal Tubuh, Air, Api & Alam',
        'Bedakan 氵 (air) dari 冫 (es), serta 月 (tubuh/organ) saat di sisi kiri.',
        10,
        20
      );
    case 'sub-1-3':
      return buildRadicalSliceLesson(
        '1.3 · Radikal Tumbuhan, Pangan & Material',
        'Kelompok radikal alam benda dan kebutuhan hidup sehari-hari.',
        20,
        30
      );
    case 'sub-1-4':
      return buildRadicalSliceLesson(
        '1.4 · Radikal Benda, Hewan & Bentuk Varian',
        '10 radikal inti terakhir sekaligus 16 transformasi bentuk varian.',
        30,
        40,
        true
      );

    // Bab 2: Lapisan & 12 Tata Letak
    case 'sub-2-1':
      return [
        {
          id: 'c-2-1',
          category: 'layouts',
          isConceptCard: true,
          prompt: '5 Lapisan Bangunan Karakter',
          conceptNote: 'Dari goresan terkecil hingga menjadi unit kata saat membaca kalimat.',
          conceptExamples: BUILDING_LAYERS.map((b) => ({
            char: b.zh,
            label: `${b.layer} · ${b.example}`,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...BUILDING_LAYERS.map((b, i) => ({
          id: `sub-2-1-q-${i}`,
          category: 'layouts' as QuizCategory,
          prompt: `Lapisan mana yang berfungsi untuk "${b.functionDesc}"?`,
          subPrompt: `Contoh: ${b.example}`,
          choices: shuffle(BUILDING_LAYERS.map((x) => x.layer).slice(0, 4).includes(b.layer)
            ? BUILDING_LAYERS.map((x) => x.layer).slice(0, 4)
            : [b.layer, 'Goresan (Stroke)', 'Komponen (Component)', 'Radikal (Radical)']),
          correctAnswer: b.layer,
          explanation: `${b.layer} (${b.zh}): ${b.functionDesc}. Contoh: ${b.example}.`,
        })),
      ];
    case 'sub-2-2':
      return buildLayoutSliceLesson(
        '2.2 · Tata Letak Lurus & Tiga Blok',
        'Pola paling umum (No. 1–4): membelah karakter menjadi 2 atau 3 kolom/baris.',
        0,
        4
      );
    case 'sub-2-3':
      return buildLayoutSliceLesson(
        '2.3 · Tata Letak Kurungan & Terbuka',
        'Pola bingkai + isi (No. 5–8). Kenali sisi mana yang terbuka.',
        4,
        8
      );
    case 'sub-2-4':
      return buildLayoutSliceLesson(
        '2.4 · Sudut, Tumpang Tindih & Kebiasaan Posisi',
        'Pola sudut L (No. 9–11), tumpang tindih (No. 12), dan kebiasaan posisi makna.',
        8,
        12,
        true
      );

    // Bab 3: 6 Cara Pembentukan Karakter
    case 'sub-3-1':
      return [
        {
          id: 'c-3-1',
          category: 'layouts',
          isConceptCard: true,
          prompt: 'Piktograf (象形) & Indikator (指事)',
          conceptNote: 'Karakter tertua yang berawal dari sketsa benda sederhana dan tanda penunjuk arah/bagian.',
          conceptExamples: [
            { char: '人山木', label: '象形 · gambar benda nyata' },
            { char: '日月马', label: '象形 · objek alam/hewan' },
            { char: '上下', label: '指事 · penunjuk posisi' },
            { char: '本末刃', label: '指事 · tanda pada akar/ujung' },
          ],
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...['人', '山', '马'].map((ch, i) => ({
          id: `sub-3-1-p-${i}`,
          category: 'layouts' as QuizCategory,
          prompt: `Karakter "${ch}" terbentuk dengan cara...`,
          hanzi: ch,
          choices: shuffle(['Piktograf (象形)', 'Indikator (指事)', 'Ideograf Gabungan (会意)', 'Fono-semantik (形声)']),
          correctAnswer: 'Piktograf (象形)',
          explanation: `${ch} adalah piktograf (象形) — berasal dari gambar sederhana benda aslinya.`,
        })),
        ...['本', '末'].map((ch, i) => ({
          id: `sub-3-1-i-${i}`,
          category: 'layouts' as QuizCategory,
          prompt: `Karakter "${ch}" terbentuk dengan menambahkan tanda penunjuk pada 木. Ini disebut...`,
          hanzi: ch,
          choices: shuffle(['Piktograf (象形)', 'Indikator (指事)', 'Ideograf Gabungan (会意)', 'Fono-semantik (形声)']),
          correctAnswer: 'Indikator (指事)',
          explanation: `${ch} adalah indikator (指事): 木 + tanda penunjuk (bawah = akar 本, atas = ujung 末).`,
        })),
      ];
    case 'sub-3-2':
      return [
        {
          id: 'c-3-2',
          category: 'layouts',
          isConceptCard: true,
          prompt: 'Ideograf Gabungan (会意)',
          conceptNote: 'Makna A + Makna B = Makna C. Tidak ada blok bunyi di sini; kedua blok menyumbang cerita.',
          conceptExamples: [
            { char: '休', label: '亻 (orang) + 木 (pohon) = istirahat' },
            { char: '看', label: '手 (tangan) + 目 (mata) = melihat' },
            { char: '从', label: '人 + 人 = mengikuti' },
            { char: '林森', label: '2–3 pohon = hutan kecil/lebat' },
          ],
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        {
          id: 'sub-3-2-q1',
          category: 'layouts',
          prompt: 'Mengapa 休 berarti "istirahat"?',
          hanzi: '休',
          choices: shuffle([
            'Orang (亻) bersandar di pohon (木)',
            'Pohon (木) memberi bunyi xiū',
            'Tangan (扌) memegang kayu',
            'Pinjaman bunyi klasik',
          ]),
          correctAnswer: 'Orang (亻) bersandar di pohon (木)',
          explanation: '休 adalah ideograf gabungan (会意): makna orang + pohon membentuk makna istirahat.',
        },
        {
          id: 'sub-3-2-q2',
          category: 'layouts',
          prompt: 'Gabungan 2 pohon (林) dan 3 pohon (森) termasuk jenis...',
          hanzi: '林 森',
          choices: shuffle(['Ideograf Gabungan (会意)', 'Piktograf (象形)', 'Fono-semantik (形声)', 'Pinjaman Bunyi (假借)']),
          correctAnswer: 'Ideograf Gabungan (会意)',
          explanation: 'Pengulangan komponen makna untuk menciptakan makna baru adalah ciri khas 会意.',
        },
      ];
    case 'sub-3-3':
      return [
        {
          id: 'c-3-3',
          category: 'layouts',
          isConceptCard: true,
          prompt: 'Fono-semantik (形声 · ±80% Hanzi)',
          conceptNote: 'Kunci utama mengenal dan membaca Hanzi dasar! Satu blok memberi bidang makna, blok lainnya memberi tebakan bunyi.',
          conceptExamples: [
            { char: '清', pinyin: 'qīng', label: '氵 (air) + 青 (bunyi qīng)' },
            { char: '铃', pinyin: 'líng', label: '钅 (logam) + 令 (bunyi)' },
            { char: '胸', pinyin: 'xiōng', label: '月 (tubuh) + 匈 (bunyi)' },
            { char: '晴', pinyin: 'qíng', label: '日 (cuaca/hari) + 青 (bunyi)' },
          ],
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        {
          id: 'sub-3-3-q1',
          category: 'layouts',
          prompt: 'Pada 清 (qīng, jernih), bagian mana petunjuk bunyinya?',
          hanzi: '清',
          choices: shuffle(['青', '氵', 'Tidak ada', 'Keduanya']),
          correctAnswer: '青',
          explanation: '氵 menandakan air (makna), sedangkan 青 menandakan bunyi qīng.',
        },
        {
          id: 'sub-3-3-q2',
          category: 'layouts',
          prompt: 'Pada 铃 (líng, lonceng), bagian mana petunjuk maknanya?',
          hanzi: '铃',
          choices: shuffle(['钅 (logam)', '令 (perintah)', 'Tidak ada', 'Nada ke-2']),
          correctAnswer: '钅 (logam)',
          explanation: 'Lonceng dibuat dari logam (钅), sementara 令 memberi petunjuk bunyi.',
        },
        {
          id: 'sub-3-3-q3',
          category: 'layouts',
          prompt: 'Sekitar berapa persen karakter Mandarin modern yang berpola fono-semantik (形声)?',
          choices: shuffle(['Sekitar 80%', 'Sekitar 20%', 'Kurang dari 10%', '100% tanpa kecuali']),
          correctAnswer: 'Sekitar 80%',
          explanation: 'Mayoritas (±80%) karakter Mandarin modern adalah 形声 (makna + bunyi).',
        },
      ];
    case 'sub-3-4':
      return [
        {
          id: 'c-3-4',
          category: 'layouts',
          isConceptCard: true,
          prompt: 'Derivasi (转注), Pinjaman Bunyi (假借) & Rumus Master',
          conceptNote: 'Dua kategori terakhir jarang dipakai untuk dekode harian. Yang paling penting adalah 4 Rumus Master di Bagian 1.1.',
          conceptExamples: MASTER_FORMULAS.map((m) => ({
            char: m.label,
            label: m.formula,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...CHARACTER_FORMATIONS.slice(4).map((cf, i) => ({
          id: `sub-3-4-q-${i}`,
          category: 'layouts' as QuizCategory,
          prompt: `Apa ciri dari kategori ${cf.zh} (${cf.nameId})?`,
          subPrompt: `Contoh: ${cf.examples}`,
          hanzi: cf.zh,
          choices: shuffle([
            cf.formula,
            'gambar sederhana dari sebuah benda',
            'makna A + makna B = makna C',
            'makna + bunyi (mayoritas, ±80%)',
          ]),
          correctAnswer: cf.formula,
          explanation: `${cf.zh} (${cf.nameId}): ${cf.formula}. Contoh: ${cf.examples}.`,
        })),
      ];

    // Bab 4: 25 Keluarga Bunyi & Pergeseran
    case 'sub-4-1':
      return buildSoundSliceLesson(
        '4.1 · Keluarga Bunyi Tinggi I',
        '6 rumpun dengan keandalan bunyi sangat tinggi. Ingat: nada tetap harus dihafal terpisah!',
        ['sf-qing', 'sf-bao', 'sf-fang', 'sf-ma', 'sf-zhong', 'sf-zheng']
      );
    case 'sub-4-2':
      return buildSoundSliceLesson(
        '4.2 · Keluarga Bunyi Tinggi II',
        '5 rumpun stabil berikutnya yang sangat sering muncul dalam tulisan dasar Hanzi.',
        ['sf-cheng', 'sf-zhu', 'sf-zhang', 'sf-lun', 'sf-gu']
      );
    case 'sub-4-3':
      return buildSoundSliceLesson(
        '4.3 · Keluarga Bunyi Sedang (10 Rumpun)',
        'Pada rumpun keandalan Sedang, bunyi vokal atau konsonan awal bisa bergeser.',
        ['sf-ling', 'sf-fen', 'sf-bian', 'sf-jiao', 'sf-gen', 'sf-liang', 'sf-zhao', 'sf-cang', 'sf-zhan', 'sf-gong']
      );
    case 'sub-4-4':
      return buildSoundSliceLesson(
        '4.4 · Rumpun Rendah & 6 Rumus Pergeseran',
        'Keluarga 可, 各, 寺, 也 sering berubah cukup jauh — pelajari bersama 6 rumus pergeseran bunyi.',
        ['sf-ke', 'sf-ge', 'sf-si', 'sf-ye'],
        true
      );

    // Bab 5: Perangkap, 多音字 & Karakter Mirip
    case 'sub-5-1':
      return [
        {
          id: 'c-5-1',
          category: 'lookalikes',
          isConceptCard: true,
          prompt: 'Perangkap Penyederhanaan Huruf',
          conceptNote: 'Kenali kapan bentuk sederhana membantu bunyi dan kapan ia hanya menjadi placeholder.',
          conceptExamples: SIMPLIFICATION_TRAPS.map((t) => ({
            char: t.examples.split(' ')[0],
            label: `${t.title} (${t.examples})`,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        {
          id: 'sub-5-1-q1',
          category: 'lookalikes',
          prompt: 'Mengapa komponen 又 pada 汉, 难, 欢, 对 tidak boleh dipakai menebak bunyi?',
          hanzi: '汉 难 欢',
          choices: shuffle([
            'Hanya placeholder saat penyederhanaan',
            'Selalu berbunyi yòu',
            'Menandakan kata kerja',
            'Merupakan radikal air',
          ]),
          correctAnswer: 'Hanya placeholder saat penyederhanaan',
          explanation: '又 di sini menggantikan bagian karakter tradisional yang rumit tanpa membawa informasi bunyi.',
        },
        {
          id: 'sub-5-1-q2',
          category: 'lookalikes',
          prompt: 'Contoh komponen bunyi baru hasil penyederhanaan yang justru MEMBANTU menebak bunyi:',
          choices: shuffle([
            '认(人), 钟(中), 迁(千), 邮(由)',
            '汉, 难, 欢, 对',
            '己, 已, 巳',
            '后, 里, 面',
          ]),
          correctAnswer: '认(人), 钟(中), 迁(千), 邮(由)',
          explanation: 'Penyederhanaan kadang mengganti komponen bunyi lama dengan yang lebih mudah dikenali: 认(人), 钟(中), 迁(千), 邮(由).',
        },
      ];
    case 'sub-5-2': {
      const slice = POLYPHONES.slice(0, 7);
      return [
        {
          id: 'c-5-2',
          category: 'polyphones',
          isConceptCard: true,
          prompt: '多音字 Bagian I (7 Karakter)',
          conceptNote: 'Kata majemuknya yang menentukan bacaan pinyin yang tepat.',
          conceptExamples: slice.map((p) => ({
            char: p.char,
            label: p.readings.map((r) => `${r.word} ${r.pinyin}`).join(' / '),
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...slice.map((p, idx) => {
          const r = p.readings[idx % p.readings.length];
          const others = p.readings.filter((x) => x.pinyin !== r.pinyin).map((x) => x.pinyin);
          const extra = pickDistractors(
            r.pinyin,
            POLYPHONES.flatMap((x) => x.readings.map((y) => y.pinyin)),
            Math.max(0, 3 - others.length)
          );
          return {
            id: `sub-5-2-${p.char}`,
            category: 'polyphones' as QuizCategory,
            prompt: `Apa bacaan "${p.char}" dalam kata "${r.word}"?`,
            subPrompt: `Arti: ${r.meaningId}`,
            hanzi: r.word,
            hanziPinyin: r.pinyin,
            tone: r.tone,
            choices: shuffle([r.pinyin, ...others, ...extra]),
            correctAnswer: r.pinyin,
            explanation: `Dalam ${r.word} (${r.meaningId}), karakter ${p.char} dibaca ${r.pinyin}.`,
          };
        }),
      ];
    }
    case 'sub-5-3': {
      const slice = POLYPHONES.slice(7, 14);
      return [
        {
          id: 'c-5-3',
          category: 'polyphones',
          isConceptCard: true,
          prompt: '多音字 Bagian II (7 Karakter)',
          conceptNote: 'Lanjutan 7 karakter multi-bacaan yang paling sering ditemui saat belajar Mandarin.',
          conceptExamples: slice.map((p) => ({
            char: p.char,
            label: p.readings.map((r) => `${r.word} ${r.pinyin}`).join(' / '),
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...slice.map((p, idx) => {
          const r = p.readings[idx % p.readings.length];
          const others = p.readings.filter((x) => x.pinyin !== r.pinyin).map((x) => x.pinyin);
          const extra = pickDistractors(
            r.pinyin,
            POLYPHONES.flatMap((x) => x.readings.map((y) => y.pinyin)),
            Math.max(0, 3 - others.length)
          );
          return {
            id: `sub-5-3-${p.char}`,
            category: 'polyphones' as QuizCategory,
            prompt: `Apa bacaan "${p.char}" dalam kata "${r.word}"?`,
            subPrompt: `Arti: ${r.meaningId}`,
            hanzi: r.word,
            hanziPinyin: r.pinyin,
            tone: r.tone,
            choices: shuffle([r.pinyin, ...others, ...extra]),
            correctAnswer: r.pinyin,
            explanation: `Dalam ${r.word} (${r.meaningId}), karakter ${p.char} dibaca ${r.pinyin}.`,
          };
        }),
      ];
    }
    case 'sub-5-4': {
      const slice = LOOKALIKE_SETS.slice(0, 7);
      return [
        {
          id: 'c-5-4',
          category: 'lookalikes',
          isConceptCard: true,
          prompt: 'Karakter Mirip I (7 Set Goresan Tipis)',
          conceptNote: 'Bandingkan panjang garis, posisi titik, dan celah terbuka pada setiap set.',
          conceptExamples: slice.slice(0, 6).map((s) => ({
            char: s.chars.join(' '),
            label: s.differenceId,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...slice.map((set) => ({
          id: `sub-5-4-${set.id}`,
          category: 'lookalikes' as QuizCategory,
          prompt: set.quizPrompt,
          subPrompt: `Petunjuk: ${set.distractorHint}`,
          choices: shuffle([...set.chars]),
          correctAnswer: set.targetChar,
          explanation: `${set.differenceId}. Tips: ${set.quickTip}`,
        })),
      ];
    }
    case 'sub-5-5': {
      const slice = LOOKALIKE_SETS.slice(7, 13);
      return [
        {
          id: 'c-5-5',
          category: 'lookalikes',
          isConceptCard: true,
          prompt: 'Karakter Mirip II (6 Set Beda Komponen)',
          conceptNote: 'Gunakan makna radikal untuk langsung membedakan dua atau tiga huruf yang hampir kembar.',
          conceptExamples: slice.map((s) => ({
            char: s.chars.join(' '),
            label: s.differenceId,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...slice.map((set) => ({
          id: `sub-5-5-${set.id}`,
          category: 'lookalikes' as QuizCategory,
          prompt: set.quizPrompt,
          subPrompt: `Petunjuk: ${set.distractorHint}`,
          choices: shuffle([...set.chars]),
          correctAnswer: set.targetChar,
          explanation: `${set.differenceId}. Tips: ${set.quickTip}`,
        })),
      ];
    }

    // Bab 6: Rumus Kata & Penanda Kalimat
    case 'sub-6-1': {
      const slice = WORD_FORMULAS.slice(0, 5);
      return [
        {
          id: 'c-6-1',
          category: 'layouts',
          isConceptCard: true,
          prompt: '5 Pola Kata Majemuk Inti',
          conceptNote: 'Pecah kata dua karakter berdasarkan hubungan kedua maknanya.',
          conceptExamples: slice.map((w) => ({
            char: w.examples[0].word,
            label: `${w.pattern}: ${w.formula}`,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...slice.map((wf, i) => ({
          id: `sub-6-1-q-${i}`,
          category: 'layouts' as QuizCategory,
          prompt: `Kata "${wf.examples[0].word}" (${wf.examples[0].meaning}) mengikuti pola apa?`,
          hanzi: wf.examples[0].word,
          hanziPinyin: wf.examples[0].pinyin,
          choices: shuffle([
            wf.pattern,
            ...pickDistractors(
              wf.pattern,
              slice.map((x) => x.pattern),
              3
            ),
          ]),
          correctAnswer: wf.pattern,
          explanation: `${wf.examples[0].word} memakai pola ${wf.pattern} (${wf.formula}).`,
        })),
      ];
    }
    case 'sub-6-2': {
      const slice = WORD_FORMULAS.slice(5, 9);
      return [
        {
          id: 'c-6-2',
          category: 'layouts',
          isConceptCard: true,
          prompt: 'Imbuhan, Reduplikasi & Singkatan',
          conceptNote: 'Kenali akhiran/awalan produktif untuk langsung menebak kelas kata baru.',
          conceptExamples: slice.map((w) => ({
            char: w.examples[0].word,
            label: `${w.pattern}: ${w.formula}`,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...slice.map((wf, i) => ({
          id: `sub-6-2-q-${i}`,
          category: 'layouts' as QuizCategory,
          prompt: `"${wf.examples[0].word}" (${wf.examples[0].meaning}) adalah contoh pola kata...`,
          choices: shuffle(slice.map((x) => x.pattern)),
          correctAnswer: wf.pattern,
          explanation: `${wf.pattern}: ${wf.formula}.`,
        })),
      ];
    }
    case 'sub-6-3':
      return [
        {
          id: 'c-6-3',
          category: 'layouts',
          isConceptCard: true,
          prompt: '7 Penanda Struktur Kalimat',
          conceptNote: 'Cari penanda ini terlebih dulu untuk memetakan struktur kalimat panjang dengan cepat.',
          conceptExamples: SENTENCE_MARKERS.slice(0, 6).map((m) => ({
            char: m.marker,
            label: m.example,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...SENTENCE_MARKERS.slice(0, 6).map((m, i) => ({
          id: `sub-6-3-q-${i}`,
          category: 'layouts' as QuizCategory,
          prompt: `Apa fungsi penanda "${m.marker}"?`,
          subPrompt: `Contoh: ${m.example}`,
          hanzi: m.marker.split(' ')[0],
          choices: shuffle([
            m.roleId,
            ...pickDistractors(
              m.roleId,
              SENTENCE_MARKERS.map((x) => x.roleId),
              3
            ),
          ]),
          correctAnswer: m.roleId,
          explanation: `${m.marker} → ${m.roleId}. Contoh: ${m.example} (${m.gloss}).`,
        })),
      ];

    // Bab 7: Protokol & Latihan Dekode
    case 'sub-7-1':
      return [
        {
          id: 'c-7-1',
          category: 'decode',
          isConceptCard: true,
          prompt: 'Protokol 6 Langkah Karakter Baru',
          conceptNote: 'Terapkan urutan ini setiap kali bertemu huruf Hanzi baru saat berlatih membaca.',
          conceptExamples: SIX_STEP_PROTOCOL.map((p) => ({
            char: `0${p.step}`,
            label: `${p.title} — ${p.prompt}`,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...SIX_STEP_PROTOCOL.slice(0, 4).map((p, i) => ({
          id: `sub-7-1-q-${i}`,
          category: 'decode' as QuizCategory,
          prompt: `Dalam protokol dekode, apa tugas Langkah ${p.step} (${p.title})?`,
          choices: shuffle([
            p.prompt,
            ...pickDistractors(
              p.prompt,
              SIX_STEP_PROTOCOL.map((x) => x.prompt),
              3
            ),
          ]),
          correctAnswer: p.prompt,
          explanation: `Langkah ${p.step} (${p.title}): ${p.prompt}`,
        })),
      ];
    case 'sub-7-2': {
      const slice = DECODE_PRACTICE_SET.slice(0, 5);
      return [
        {
          id: 'c-7-2',
          category: 'decode',
          isConceptCard: true,
          prompt: 'Latihan Dekode Set I (5 Karakter)',
          conceptNote: 'Lima karakter berikut memiliki komponen bunyi yang hampir persis sama dengan akarnya. Tebak bidang maknanya dulu!',
          conceptExamples: slice.map((d) => ({
            char: d.char,
            label: `${d.radical} + ${d.soundPart} (${d.layout})`,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...slice.map((d) => ({
          id: `sub-7-2-${d.id}`,
          category: 'decode' as QuizCategory,
          prompt: `Apa bidang makna karakter "${d.char}" (${d.radical} + ${d.soundPart})?`,
          hanzi: d.char,
          hanziPinyin: d.pinyin,
          tone: d.tone,
          choices: shuffle(d.meaningChoices),
          correctAnswer: d.meaningField,
          explanation: `${d.char} (${d.pinyin}) berarti ${d.meaningId}. ${d.soundNote}.`,
        })),
      ];
    }
    case 'sub-7-3': {
      const slice = DECODE_PRACTICE_SET.slice(5, 10);
      return [
        {
          id: 'c-7-3',
          category: 'decode',
          isConceptCard: true,
          prompt: 'Latihan Dekode Set II (5 Karakter Pergeseran)',
          conceptNote: 'Pada set ini, nada atau konsonan awal bisa bergeser (contoh: 弟 dì → 梯 tī, 桼 qī → 膝 xī).',
          conceptExamples: slice.map((d) => ({
            char: d.char,
            label: `${d.radical} + ${d.soundPart} (${d.soundNote})`,
          })),
          choices: [],
          correctAnswer: '',
          explanation: '',
        },
        ...slice.map((d) => ({
          id: `sub-7-3-${d.id}`,
          category: 'decode' as QuizCategory,
          prompt: `Apa bidang makna karakter "${d.char}" (${d.radical} + ${d.soundPart})?`,
          hanzi: d.char,
          hanziPinyin: d.pinyin,
          tone: d.tone,
          choices: shuffle(d.meaningChoices),
          correctAnswer: d.meaningField,
          explanation: `${d.char} (${d.pinyin}) berarti ${d.meaningId}. ${d.soundNote}.`,
        })),
      ];
    }
    default:
      return buildRadicalsQuiz(6);
  }
}

