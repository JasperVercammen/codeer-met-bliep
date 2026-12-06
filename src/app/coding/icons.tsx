const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2.6",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function BliepHead({ size }: { size: number }) {
  return (
    <svg className="bliep" width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <line x1="28" y1="6" x2="28" y2="15" stroke="#1d2b3a" strokeWidth="3" />
      <circle cx="28" cy="6" r="4.5" fill="#ff6b57" stroke="#1d2b3a" strokeWidth="2" />
      <rect x="7" y="15" width="42" height="34" rx="10" fill="#f2f5f7" stroke="#1d2b3a" strokeWidth="3" />
      <rect x="13" y="21" width="30" height="18" rx="6" fill="#173a4a" />
      <g className="eyes" style={{ "--bl": "4.6s", "--bd": "-1.3s" } as React.CSSProperties}>
        <circle cx="22" cy="29" r="3.6" fill="#ffc93c" />
        <circle cx="34" cy="29" r="3.6" fill="#ffc93c" />
      </g>
      <path d="M24 34.5q4 3 8 0" stroke="#ffc93c" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export const PlayIcon = () => (
  <svg className="i-play" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 3.5l15 8.5-15 8.5z" fill="currentColor" />
  </svg>
);

export const StopIcon = () => (
  <svg className="i-stop" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" />
  </svg>
);

export const UndoIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="M9 14L4 9l5-5" />
    <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
  </svg>
);

export const SpeedIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="M13 3L5 14h6l-1 7 8-11h-6z" />
  </svg>
);

export const ResetIcon = () => (
  <svg className="i-reset" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" />
    <path d="M4 3.5v5h5" />
  </svg>
);

export const ToStartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="M6 5v14" />
    <path d="M18 6l-8 6 8 6z" />
  </svg>
);

export const BinIcon = () => (
  <svg className="i-bin" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" />
  </svg>
);

export const HintIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
  </svg>
);

export const PenIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
    <path d="M4 20l4-1L19 8l-3-3L5 16z" />
  </svg>
);
