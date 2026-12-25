export type ToneNumber = 1 | 2 | 3 | 4 | 0;

export type AppView = 'jalur' | 'bacaan' | 'kuis' | 'pustaka' | 'progres';

export interface MasterFormula {
  label: string;
  formula: string;
  explanation: string;
}

export interface BuildingLayer {
  layer: string;
  zh: string;
  functionDesc: string;
  example: string;
  note?: string;
}

export interface CharacterFormation {
  zh: string;
  nameId: string;
  nameEn: string;
  formula: string;
  examples: string;
  note?: string;
}

export type LayoutDiagramType =
  | 'left-right'
  | 'top-bottom'
  | 'left-mid-right'
  | 'top-mid-bottom'
  | 'full-enclosure'
  | 'open-bottom'
  | 'open-top'
  | 'open-right'
  | 'upper-left'
  | 'upper-right'
  | 'lower-left'
  | 'overlapping';

export interface LayoutItem {
  id: number;
  nameId: string;
  nameEn: string;
  examples: string;
  splitGuide: string;
  diagram: LayoutDiagramType;
  sampleChar: string;
  meaningPart?: string;
  soundPart?: string;
}

export interface RadicalItem {
  id: string;
  radical: string;
  displayLabel: string;
  meaningId: string;
  meaningEn: string;
  examples: string[];
  positionHint?: string;
}

export interface VariantForm {
  original: string;
  variant: string;
  note?: string;
}

export interface SoundMember {
  char: string;
  pinyin: string;
  tone: ToneNumber;
}

export interface SoundFamily {
  id: string;
  root: string;
  pinyin: string;
  tone: ToneNumber;
  reliability: 'Tinggi' | 'Sedang' | 'Rendah';
  members: SoundMember[];
  shiftNote?: string;
}

export interface SoundShiftRule {
  whatChanges: string;
  rule: string;
  exampleFrom: string;
  exampleFromPinyin: string;
  exampleTo: string;
  exampleToPinyin: string;
}

export interface PolyphoneItem {
  char: string;
  readings: {
    word: string;
    pinyin: string;
    meaningId: string;
    tone: ToneNumber;
  }[];
}

export interface LookalikeSet {
  id: string;
  chars: string[];
  differenceId: string;
  quickTip: string;
  quizPrompt: string;
  targetChar: string;
  distractorHint: string;
}

export interface WordFormula {
  pattern: string;
  formula: string;
  examples: { word: string; pinyin: string; meaning: string }[];
}

export interface SentenceMarker {
  marker: string;
  roleId: string;
  example: string;
  gloss: string;
}

export interface ProtocolStep {
  step: number;
  title: string;
  prompt: string;
}

export interface DecodePracticeItem {
  id: string;
  char: string;
  pinyin: string;
  tone: ToneNumber;
  radical: string;
  soundPart: string;
  soundPartPinyin?: string;
  layout: string;
  meaningField: string;
  meaningId: string;
  soundNote: string;
  meaningChoices: string[];
  soundChoices: string[];
}

export interface SeedCharacter {
  char: string;
  pinyin: string;
  tone: ToneNumber;
  meaningId?: string;
}

export interface CalendarDay {
  day: number;
  phase: 1 | 2 | 3;
  focus: string;
  isReviewDay?: boolean;
  seeds: SeedCharacter[];
}

export interface SubChapter {
  id: string;
  code: string; // e.g. "1.1"
  parentNodeId: string;
  title: string;
  subtitle: string;
  xpReward: number;
  sampleHanzi: string[];
  isDecodeExam?: boolean;
}

export interface PathNode {
  id: string;
  stepNumber: number;
  title: string;
  subtitle: string;
  reference: string;
  passTarget: string;
  xpReward: number;
  kind: 'radicals' | 'layouts' | 'formations' | 'sounds' | 'traps' | 'sentences' | 'decode';
  sampleHanzi: string[];
  subChapters: SubChapter[];
}

export type QuizCategory =
  | 'radicals'
  | 'layouts'
  | 'formations'
  | 'sounds'
  | 'lookalikes'
  | 'polyphones'
  | 'sentences'
  | 'decode'
  | 'day-batch'
  | 'srs-review'
  | 'mistakes';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  prompt: string;
  subPrompt?: string;
  hanzi?: string;
  hanziPinyin?: string;
  tone?: ToneNumber;
  layoutDiagram?: LayoutDiagramType;
  choices: string[];
  correctAnswer: string;
  explanation: string;
  metaKey?: string;
  isConceptCard?: boolean;
  conceptNote?: string;
  conceptExamples?: { char: string; pinyin?: string; label: string }[];
}

export interface QuizHistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  category: QuizCategory;
  title: string;
  correct: number;
  total: number;
  xpEarned: number;
}

export interface MistakeItem {
  id: string;
  category: QuizCategory;
  prompt: string;
  hanzi?: string;
  correctAnswer: string;
  choices: string[];
  explanation: string;
  addedAt: number;
}

export interface ReadingSentence {
  hanzi: string;
  pinyin: string;
  indo: string;
}

export interface ReadingKeyWord {
  word: string;
  pinyin: string;
  meaning: string;
}

export interface ReadingQuestion {
  questionHanzi: string;
  questionIndo: string;
}

export interface ReadingText {
  id: string; // e.g. "1.1"
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  sentences: ReadingSentence[];
  keyWords: ReadingKeyWord[];
  comprehension: ReadingQuestion[];
  speakingPrompt: string;
}

export type ReadingSrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface ReadingProgressItem {
  read?: boolean;
  noPinyin?: boolean;
  retold?: boolean;
  review1d?: boolean;
  review1w?: boolean;
  review1m?: boolean;
  lastReadDate?: string;
  // Spaced Repetition (SM-2 inspired) & Score
  srsLevel?: number;
  srsIntervalDays?: number;
  srsEase?: number;
  nextReviewDate?: string;
  reviewCount?: number;
  lastRating?: ReadingSrsRating;
  score?: number;
  bestScore?: number;
  peekCount?: number;
  comprehensionCorrect?: number;
  comprehensionTotal?: number;
}

export interface VocabSrsItem {
  rating: ReadingSrsRating;
  srsLevel: number;
  srsIntervalDays: number;
  srsEase: number;
  nextReviewDate: string;
  reviewCount: number;
  lastReviewDate: string;
}

export interface ForgottenWordItem {
  id: string;
  word: string;
  pinyin: string;
  meaning: string;
  mySentence: string;
  sourceTextId?: string;
  addedAt: number;
}

export interface UserProgress {
  xp: number;
  dailyGoalXp: number;
  streakDays: number;
  lastActiveDate: string | null;
  dailyXpLog: Record<string, number>; // YYYY-MM-DD -> xp
  completedPathNodes: string[];
  completedDays: number[];
  masteredRadicals: string[]; // radical ids
  bestDecodeScore: { meaning: number; sound: number; total: number } | null;
  quizHistory: QuizHistoryEntry[];
  mistakes: MistakeItem[];
  hidePinyin: boolean;
  hideIndo: boolean;
  activeReviewDay: number;
  flashcardStrength: Record<string, 'strong' | 'review'>;
  readingProgress: Record<string, ReadingProgressItem>;
  forgottenWords: ForgottenWordItem[];
  masteredVocab: string[];
  vocabSrs: Record<string, VocabSrsItem>;
}
