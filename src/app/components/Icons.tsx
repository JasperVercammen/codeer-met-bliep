import { WCOL } from "../art.js";

export function PenIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M14 50l4-14 26-26 10 10-26 26z"
        fill="#ffc93c"
        stroke="#1d2b3a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M44 10l10 10 4-4-10-10z"
        fill="#e84fa0"
        stroke="#1d2b3a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M8 58c10-4 20 2 30-2" stroke="#7cd8ff" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export const planetStyle = (planet: number) => ({
  background: `radial-gradient(circle at 32% 28%,${WCOL[planet][0]},${WCOL[planet][1]} 45%,${WCOL[planet][2]})`,
});
