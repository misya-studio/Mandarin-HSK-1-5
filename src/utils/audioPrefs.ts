export type AudioRate = 0.75 | 1;

const AUDIO_RATE_KEY = 'jalur_hanzi_audio_rate_v1';

type NoticeListener = (msg: string) => void;
const noticeListeners = new Set<NoticeListener>();
let hasWarnedMissingVoice = false;

export function getAudioRate(): AudioRate {
  if (typeof window === 'undefined') return 0.75;
  try {
    const raw = window.localStorage.getItem(AUDIO_RATE_KEY);
    return raw === '1' ? 1 : 0.75;
  } catch {
    return 0.75;
  }
}

export function setAudioRate(rate: AudioRate): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUDIO_RATE_KEY, String(rate));
  } catch {
    // ignore storage quota errors
  }
}

export function onAudioNotice(listener: NoticeListener): () => void {
  noticeListeners.add(listener);
  return () => noticeListeners.delete(listener);
}

export function emitAudioNotice(message: string, onceKey?: 'missing-voice'): void {
  if (onceKey === 'missing-voice') {
    if (hasWarnedMissingVoice) return;
    hasWarnedMissingVoice = true;
  }
  noticeListeners.forEach((fn) => fn(message));
}
