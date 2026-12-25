import { LayoutDiagramType } from '../types/curriculum';

interface LayoutDiagramProps {
  type: LayoutDiagramType;
  size?: number;
  highlightColor?: string;
}

export function LayoutDiagram({ type, size = 48, highlightColor = '#0F766E' }: LayoutDiagramProps) {
  const frameStroke = '#CBD5E1';
  const fillA = highlightColor;
  const fillB = '#E2E8F0';
  const fillC = '#CBD5E1';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="44" height="44" rx="6" fill="#FFFFFF" stroke={frameStroke} strokeWidth="1.5" />

      {type === 'left-right' && (
        <>
          <rect x="6" y="6" width="16" height="36" rx="3" fill={fillA} fillOpacity="0.22" stroke={fillA} strokeWidth="1.5" />
          <rect x="25" y="6" width="17" height="36" rx="3" fill={fillB} stroke="#94A3B8" strokeWidth="1.2" />
        </>
      )}

      {type === 'top-bottom' && (
        <>
          <rect x="6" y="6" width="36" height="16" rx="3" fill={fillA} fillOpacity="0.22" stroke={fillA} strokeWidth="1.5" />
          <rect x="6" y="25" width="36" height="17" rx="3" fill={fillB} stroke="#94A3B8" strokeWidth="1.2" />
        </>
      )}

      {type === 'left-mid-right' && (
        <>
          <rect x="6" y="6" width="10" height="36" rx="2.5" fill={fillA} fillOpacity="0.22" stroke={fillA} strokeWidth="1.5" />
          <rect x="19" y="6" width="10" height="36" rx="2.5" fill={fillB} stroke="#94A3B8" strokeWidth="1.2" />
          <rect x="32" y="6" width="10" height="36" rx="2.5" fill={fillC} fillOpacity="0.55" stroke="#94A3B8" strokeWidth="1.2" />
        </>
      )}

      {type === 'top-mid-bottom' && (
        <>
          <rect x="6" y="6" width="36" height="10" rx="2.5" fill={fillA} fillOpacity="0.22" stroke={fillA} strokeWidth="1.5" />
          <rect x="6" y="19" width="36" height="10" rx="2.5" fill={fillB} stroke="#94A3B8" strokeWidth="1.2" />
          <rect x="6" y="32" width="36" height="10" rx="2.5" fill={fillC} fillOpacity="0.55" stroke="#94A3B8" strokeWidth="1.2" />
        </>
      )}

      {type === 'full-enclosure' && (
        <>
          <rect x="6" y="6" width="36" height="36" rx="3" fill={fillA} fillOpacity="0.16" stroke={fillA} strokeWidth="2" />
          <rect x="14" y="14" width="20" height="20" rx="2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
        </>
      )}

      {type === 'open-bottom' && (
        <>
          <path d="M7 41V8C7 6.9 7.9 6 9 6H39C40.1 6 41 6.9 41 8V41" fill={fillA} fillOpacity="0.16" stroke={fillA} strokeWidth="2" strokeLinecap="round" />
          <rect x="15" y="15" width="18" height="24" rx="2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
        </>
      )}

      {type === 'open-top' && (
        <>
          <path d="M7 8V39C7 40.1 7.9 41 9 41H39C40.1 41 41 40.1 41 39V8" fill={fillA} fillOpacity="0.16" stroke={fillA} strokeWidth="2" strokeLinecap="round" />
          <rect x="15" y="9" width="18" height="24" rx="2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
        </>
      )}

      {type === 'open-right' && (
        <>
          <path d="M41 7H9C7.9 7 7 7.9 7 9V39C7 40.1 7.9 41 9 41H41" fill={fillA} fillOpacity="0.16" stroke={fillA} strokeWidth="2" strokeLinecap="round" />
          <rect x="16" y="14" width="24" height="20" rx="2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
        </>
      )}

      {type === 'upper-left' && (
        <>
          <path d="M41 7H9C7.9 7 7 7.9 7 9V41" fill="none" stroke={fillA} strokeWidth="4.5" strokeLinecap="round" />
          <rect x="16" y="16" width="25" height="25" rx="3" fill={fillB} stroke="#94A3B8" strokeWidth="1.4" />
        </>
      )}

      {type === 'upper-right' && (
        <>
          <path d="M7 7H39C40.1 7 41 7.9 41 9V41" fill="none" stroke={fillA} strokeWidth="4.5" strokeLinecap="round" />
          <rect x="7" y="16" width="25" height="25" rx="3" fill={fillB} stroke="#94A3B8" strokeWidth="1.4" />
        </>
      )}

      {type === 'lower-left' && (
        <>
          <path d="M7 8V39C7 40.1 7.9 41 9 41H41" fill="none" stroke={fillA} strokeWidth="4.5" strokeLinecap="round" />
          <rect x="16" y="7" width="25" height="25" rx="3" fill={fillB} stroke="#94A3B8" strokeWidth="1.4" />
        </>
      )}

      {type === 'overlapping' && (
        <>
          <rect x="8" y="8" width="22" height="22" rx="3" fill={fillA} fillOpacity="0.22" stroke={fillA} strokeWidth="1.5" />
          <rect x="18" y="18" width="22" height="22" rx="3" fill={fillB} fillOpacity="0.8" stroke="#94A3B8" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}
