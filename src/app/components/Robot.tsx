import { useState } from "react";
import type { Robot as RobotColors } from "../../core/pilots.ts";

const INK = "#1d2b3a";

export function Robot({ robot }: { robot: RobotColors }) {
  const [blink] = useState(() => ({
    "--bl": `${(3.4 + Math.random() * 1.6).toFixed(2)}s`,
    "--bd": `-${(Math.random() * 5).toFixed(2)}s`,
  }));
  const antennas = robot.extra === "duo" ? [18, 38] : [28];
  return (
    <svg className="bliep" viewBox="0 0 56 60" aria-hidden="true">
      {antennas.map(x => (
        <g key={x}>
          <line x1={x} y1="7" x2={x} y2="16" stroke={INK} strokeWidth="3" />
          <circle cx={x} cy="6" r="4.5" fill={robot.ball} stroke={INK} strokeWidth="2" />
        </g>
      ))}
      {robot.extra === "ears" && (
        <>
          <rect x="2" y="24" width="7" height="16" rx="3" fill={robot.ball} stroke={INK} strokeWidth="2" />
          <rect x="47" y="24" width="7" height="16" rx="3" fill={robot.ball} stroke={INK} strokeWidth="2" />
        </>
      )}
      <rect x="10" y="48" width="12" height="7" rx="2" fill={INK} />
      <rect x="34" y="48" width="12" height="7" rx="2" fill={INK} />
      <rect x="7" y="16" width="42" height="34" rx="10" fill={robot.body} stroke={INK} strokeWidth="3" />
      <rect x="13" y="22" width="30" height="18" rx="6" fill="#173a4a" />
      <g className="eyes" style={blink as React.CSSProperties}>
        <circle cx="22" cy="30" r="3.6" fill={robot.eyes} />
        <circle cx="34" cy="30" r="3.6" fill={robot.eyes} />
      </g>
      <path d="M24 35.5q4 3 8 0" stroke={robot.eyes} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
