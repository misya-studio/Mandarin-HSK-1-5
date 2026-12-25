import { ReadingText } from '../types/curriculum';
import { READING_HSK_12 } from './readingHsk12';
import { READING_HSK_3 } from './readingHsk3';
import { READING_HSK_4 } from './readingHsk4';
import { READING_HSK_5 } from './readingHsk5';

export const ALL_READING_TEXTS: ReadingText[] = [
  ...READING_HSK_12,
  ...READING_HSK_3,
  ...READING_HSK_4,
  ...READING_HSK_5,
];

export interface HskLevelMeta {
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  wordCount: string;
  totalInPdf: number;
  summary: string;
  badgeBg: string;
  badgeText: string;
  accentBorder: string;
}

export const HSK_LEVEL_META: Record<1 | 2 | 3 | 4 | 5, HskLevelMeta> = {
  1: {
    level: 1,
    label: 'HSK 1',
    wordCount: '300 kata',
    totalInPdf: 7,
    summary: 'Kalimat pendek & dasar: keluarga, belanja, kegiatan sehari-hari.',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
  },
  2: {
    level: 2,
    label: 'HSK 2',
    wordCount: '500 kata kumulatif',
    totalInPdf: 3,
    summary: 'Cerita kecil tentang perayaan, sekolah, dan perjalanan.',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700',
    accentBorder: 'border-sky-200',
  },
  3: {
    level: 3,
    label: 'HSK 3',
    wordCount: '1.000 kata kumulatif',
    totalInPdf: 22,
    summary: 'Urutan kejadian, perasaan, dan pola 虽然…但是…, 只要…就…, 终于.',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-700',
    accentBorder: 'border-indigo-200',
  },
  4: {
    level: 4,
    label: 'HSK 4',
    wordCount: '2.000 kata kumulatif',
    totalInPdf: 42,
    summary: 'Teks opini & pengalaman dengan kalimat lebih panjang per klausa.',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    accentBorder: 'border-amber-200',
  },
  5: {
    level: 5,
    label: 'HSK 5',
    wordCount: '1.595 kata baru (3.600 kumulatif)',
    totalInPdf: 74,
    summary: 'Bacaan kontekstual tingkat lanjut: kehidupan kerja, akademik, ekonomi, budaya, & latihan aksara.',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-700',
    accentBorder: 'border-rose-200',
  },
};

export const HSK_PDF_URL = `${import.meta.env.BASE_URL}assets/aistudio/Buku_Review_HSK3.0_Level1-4_43b327ad.pdf`;
export const HSK5_PDF_URL = `${import.meta.env.BASE_URL}assets/aistudio/Buku_Review_HSK5_HSK3.0_7a5cffa1.pdf`;
