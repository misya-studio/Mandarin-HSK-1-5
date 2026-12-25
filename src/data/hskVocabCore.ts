import { ALL_READING_TEXTS } from './readingTexts';

export interface HskVocabEntry {
  word: string;
  pinyin: string;
  meaning: string;
  level: 1 | 2 | 3 | 4 | 5;
  sourceTextId: string;
}

// Curated key vocabulary extracted directly from HSK 1 (1.5-1.7), HSK 2 (2.1-2.3),
// HSK 3 (3.7-3.12), and HSK 4 (4.4-4.8) texts that did not have a printed table in the PDF.
const EXTRA_TEXT_VOCAB: HskVocabEntry[] = [
  // HSK 1 extra
  { word: '儿子', pinyin: 'érzi', meaning: 'putra', level: 1, sourceTextId: '1.5' },
  { word: '女儿', pinyin: 'nǚ’ér', meaning: 'putri', level: 1, sourceTextId: '1.5' },
  { word: '可爱', pinyin: 'kě’ài', meaning: 'lucu', level: 1, sourceTextId: '1.5' },
  { word: '电脑', pinyin: 'diànnǎo', meaning: 'komputer', level: 1, sourceTextId: '1.5' },
  { word: '出租车', pinyin: 'chūzūchē', meaning: 'taksi', level: 1, sourceTextId: '1.6' },
  { word: '没关系', pinyin: 'méi guānxi', meaning: 'tidak apa-apa', level: 1, sourceTextId: '1.6' },
  { word: '漂亮', pinyin: 'piàoliang', meaning: 'cantik', level: 1, sourceTextId: '1.6' },
  { word: '书店', pinyin: 'shūdiàn', meaning: 'toko buku', level: 1, sourceTextId: '1.7' },

  // HSK 2 (all 3 stories)
  { word: '生日', pinyin: 'shēngrì', meaning: 'ulang tahun', level: 2, sourceTextId: '2.1' },
  { word: '准备', pinyin: 'zhǔnbèi', meaning: 'menyiapkan', level: 2, sourceTextId: '2.1' },
  { word: '礼物', pinyin: 'lǐwù', meaning: 'hadiah', level: 2, sourceTextId: '2.1' },
  { word: '手表', pinyin: 'shǒubiǎo', meaning: 'jam tangan', level: 2, sourceTextId: '2.1' },
  { word: '颜色', pinyin: 'yánsè', meaning: 'warna', level: 2, sourceTextId: '2.1' },
  { word: '西瓜', pinyin: 'xīguā', meaning: 'semangka', level: 2, sourceTextId: '2.1' },
  { word: '欢迎', pinyin: 'huānyíng', meaning: 'selamat datang', level: 2, sourceTextId: '2.1' },
  { word: '快乐', pinyin: 'kuàilè', meaning: 'gembira', level: 2, sourceTextId: '2.1' },
  { word: '蛋糕', pinyin: 'dàngāo', meaning: 'kue tart', level: 2, sourceTextId: '2.1' },
  { word: '教室', pinyin: 'jiàoshì', meaning: 'ruang kelas', level: 2, sourceTextId: '2.2' },
  { word: '开始', pinyin: 'kāishǐ', meaning: 'mulai', level: 2, sourceTextId: '2.2' },
  { word: '考试', pinyin: 'kǎoshì', meaning: 'ujian', level: 2, sourceTextId: '2.2' },
  { word: '运动', pinyin: 'yùndòng', meaning: 'olahraga', level: 2, sourceTextId: '2.2' },
  { word: '游泳', pinyin: 'yóuyǒng', meaning: 'berenang', level: 2, sourceTextId: '2.2' },
  { word: '公斤', pinyin: 'gōngjīn', meaning: 'kilogram', level: 2, sourceTextId: '2.2' },
  { word: '出国', pinyin: 'chūguó', meaning: 'ke luar negeri', level: 2, sourceTextId: '2.3' },
  { word: '机场', pinyin: 'jīchǎng', meaning: 'bandara', level: 2, sourceTextId: '2.3' },
  { word: '酒店', pinyin: 'jiǔdiàn', meaning: 'hotel', level: 2, sourceTextId: '2.3' },
  { word: '行李', pinyin: 'xíngli', meaning: 'bagasi', level: 2, sourceTextId: '2.3' },
  { word: '地图', pinyin: 'dìtú', meaning: 'peta', level: 2, sourceTextId: '2.3' },
  { word: '吃惊', pinyin: 'chījīng', meaning: 'terkejut', level: 2, sourceTextId: '2.3' },
  { word: '门票', pinyin: 'ménpiào', meaning: 'tiket masuk', level: 2, sourceTextId: '2.3' },

  // HSK 4 extra (from 4.4–4.8)
  { word: '新鲜', pinyin: 'xīnxiān', meaning: 'segar', level: 4, sourceTextId: '4.4' },
  { word: '质量', pinyin: 'zhìliàng', meaning: 'kualitas', level: 4, sourceTextId: '4.4' },
  { word: '相信', pinyin: 'xiāngxìn', meaning: 'percaya', level: 4, sourceTextId: '4.4' },
  { word: '毕业', pinyin: 'bìyè', meaning: 'lulus kuliah', level: 4, sourceTextId: '4.5' },
  { word: '专业', pinyin: 'zhuānyè', meaning: 'jurusan', level: 4, sourceTextId: '4.5' },
  { word: '流利', pinyin: 'liúlì', meaning: 'fasih', level: 4, sourceTextId: '4.5' },
  { word: '交流', pinyin: 'jiāoliú', meaning: 'berkomunikasi', level: 4, sourceTextId: '4.5' },
  { word: '味道', pinyin: 'wèidào', meaning: 'rasa', level: 4, sourceTextId: '4.6' },
  { word: '浪费', pinyin: 'làngfèi', meaning: 'membuang-buang', level: 4, sourceTextId: '4.6' },
  { word: '节约', pinyin: 'jiéyuē', meaning: 'berhemat', level: 4, sourceTextId: '4.6' },
  { word: '签证', pinyin: 'qiānzhèng', meaning: 'visa', level: 4, sourceTextId: '4.7' },
  { word: '准时', pinyin: 'zhǔnshí', meaning: 'tepat waktu', level: 4, sourceTextId: '4.7' },
  { word: '风景', pinyin: 'fēngjǐng', meaning: 'pemandangan', level: 4, sourceTextId: '4.7' },
  { word: '咳嗽', pinyin: 'késou', meaning: 'batuk', level: 4, sourceTextId: '4.8' },
  { word: '打针', pinyin: 'dǎzhēn', meaning: 'suntik', level: 4, sourceTextId: '4.8' },
];

function buildHskCoreVocab(): HskVocabEntry[] {
  const seen = new Set<string>();
  const result: HskVocabEntry[] = [];

  for (const text of ALL_READING_TEXTS) {
    for (const kw of text.keyWords) {
      if (seen.has(kw.word)) continue;
      seen.add(kw.word);
      result.push({
        word: kw.word,
        pinyin: kw.pinyin,
        meaning: kw.meaning,
        level: text.level,
        sourceTextId: text.id,
      });
    }
  }

  for (const extra of EXTRA_TEXT_VOCAB) {
    if (seen.has(extra.word)) continue;
    seen.add(extra.word);
    result.push(extra);
  }

  return result.sort((a, b) => a.level - b.level || a.sourceTextId.localeCompare(b.sourceTextId));
}

export const HSK_CORE_VOCAB: HskVocabEntry[] = buildHskCoreVocab();
