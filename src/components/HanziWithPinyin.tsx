import { ToneNumber } from '../types/curriculum';
import { getPinyin } from '../utils/pinyinDict';
import { detectTone, getHanziColorClass } from '../utils/tone';

interface HanziChipProps {
  char: string;
  pinyin?: string;
  tone?: ToneNumber;
  hidePinyin: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  className?: string;
}

export function HanziChip({
  char,
  pinyin,
  tone,
  hidePinyin,
  size = 'md',
  onClick,
  className = '',
}: HanziChipProps) {
  const resolvedPinyin = pinyin || getPinyin(char);
  const resolvedTone: ToneNumber | undefined =
    tone !== undefined ? tone : resolvedPinyin ? detectTone(resolvedPinyin) : undefined;

  const charSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-3xl' : 'text-xl';
  const pySize =
    size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-xs' : 'text-[11px]';

  const content = (
    <span className={`inline-flex flex-col items-center leading-tight ${className}`}>
      {!hidePinyin && resolvedPinyin && (
        <span className={`font-mono font-medium text-[#475569] mb-0.5 ${pySize}`}>
          {resolvedPinyin}
        </span>
      )}
      <span
        className={`font-hanzi font-medium ${charSize} ${getHanziColorClass(
          resolvedTone,
          hidePinyin
        )}`}
      >
        {char}
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="hover:opacity-80 transition-opacity"
        title={resolvedPinyin ? `${char} (${resolvedPinyin})` : char}
      >
        {content}
      </button>
    );
  }

  return content;
}

interface HanziInlineProps {
  text: string;
  pinyin?: string;
  hidePinyin: boolean;
  charClassName?: string;
}

export function HanziInline({
  text,
  pinyin,
  hidePinyin,
  charClassName = 'text-lg',
}: HanziInlineProps) {
  const resolvedPinyin = pinyin || getPinyin(text);
  const tone = resolvedPinyin ? detectTone(resolvedPinyin) : undefined;

  return (
    <span className="inline-flex flex-wrap items-baseline gap-1.5">
      <span className={`font-hanzi font-medium ${charClassName} ${getHanziColorClass(tone, hidePinyin)}`}>
        {text}
      </span>
      {!hidePinyin && resolvedPinyin && (
        <span className="font-mono text-xs text-[#475569]">{resolvedPinyin}</span>
      )}
    </span>
  );
}
