export interface ChapterTheme {
  accentHex: string;
  accentBg: string;
  accentBgHover: string;
  accentBorderBottom: string;
  softBg: string;
  softBorder: string;
  badgeBg: string;
  text: string;
  progressBar: string;
  activeRowBg: string;
}

export const CHAPTER_THEMES: Record<number, ChapterTheme> = {
  1: {
    accentHex: '#0D9488',
    accentBg: 'bg-[#0D9488]',
    accentBgHover: 'hover:bg-[#0F766E]',
    accentBorderBottom: 'border-b-[#0F766E]',
    softBg: 'bg-[#F0FDFA]',
    softBorder: 'border-[#99F6E4]',
    badgeBg: 'bg-[#CCFBF1]',
    text: 'text-[#0F766E]',
    progressBar: 'bg-[#0D9488]',
    activeRowBg: 'bg-[#F0FDFA]/85',
  },
  2: {
    accentHex: '#0284C7',
    accentBg: 'bg-[#0284C7]',
    accentBgHover: 'hover:bg-[#0369A1]',
    accentBorderBottom: 'border-b-[#0369A1]',
    softBg: 'bg-[#F0F9FF]',
    softBorder: 'border-[#BAE6FD]',
    badgeBg: 'bg-[#E0F2FE]',
    text: 'text-[#0369A1]',
    progressBar: 'bg-[#0284C7]',
    activeRowBg: 'bg-[#F0F9FF]/85',
  },
  3: {
    accentHex: '#4F46E5',
    accentBg: 'bg-[#4F46E5]',
    accentBgHover: 'hover:bg-[#4338CA]',
    accentBorderBottom: 'border-b-[#4338CA]',
    softBg: 'bg-[#EEF2FF]',
    softBorder: 'border-[#C7D2FE]',
    badgeBg: 'bg-[#E0E7FF]',
    text: 'text-[#4338CA]',
    progressBar: 'bg-[#4F46E5]',
    activeRowBg: 'bg-[#EEF2FF]/85',
  },
  4: {
    accentHex: '#D97706',
    accentBg: 'bg-[#D97706]',
    accentBgHover: 'hover:bg-[#B45309]',
    accentBorderBottom: 'border-b-[#B45309]',
    softBg: 'bg-[#FFFBEB]',
    softBorder: 'border-[#FDE68A]',
    badgeBg: 'bg-[#FEF3C7]',
    text: 'text-[#B45309]',
    progressBar: 'bg-[#D97706]',
    activeRowBg: 'bg-[#FFFBEB]/90',
  },
  5: {
    accentHex: '#E11D48',
    accentBg: 'bg-[#E11D48]',
    accentBgHover: 'hover:bg-[#BE123C]',
    accentBorderBottom: 'border-b-[#BE123C]',
    softBg: 'bg-[#FFF1F2]',
    softBorder: 'border-[#FECDD3]',
    badgeBg: 'bg-[#FFE4E6]',
    text: 'text-[#BE123C]',
    progressBar: 'bg-[#E11D48]',
    activeRowBg: 'bg-[#FFF1F2]/85',
  },
  6: {
    accentHex: '#7C3AED',
    accentBg: 'bg-[#7C3AED]',
    accentBgHover: 'hover:bg-[#6D28D9]',
    accentBorderBottom: 'border-b-[#6D28D9]',
    softBg: 'bg-[#F5F3FF]',
    softBorder: 'border-[#DDD6FE]',
    badgeBg: 'bg-[#EDE9FE]',
    text: 'text-[#6D28D9]',
    progressBar: 'bg-[#7C3AED]',
    activeRowBg: 'bg-[#F5F3FF]/85',
  },
  7: {
    accentHex: '#059669',
    accentBg: 'bg-[#059669]',
    accentBgHover: 'hover:bg-[#047857]',
    accentBorderBottom: 'border-b-[#047857]',
    softBg: 'bg-[#ECFDF5]',
    softBorder: 'border-[#A7F3D0]',
    badgeBg: 'bg-[#D1FAE5]',
    text: 'text-[#047857]',
    progressBar: 'bg-[#059669]',
    activeRowBg: 'bg-[#ECFDF5]/85',
  },
};

export function getChapterTheme(stepNumber: number): ChapterTheme {
  return CHAPTER_THEMES[stepNumber] ?? CHAPTER_THEMES[1];
}
