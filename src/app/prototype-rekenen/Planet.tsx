import { useId } from "react";

export interface PlanetLook {
  light: string;
  mid: string;
  dark: string;
  glow: string;
  ring: string;
  surface: "grid" | "bands" | "none";
  moons: string[];
}

export const CODE_LOOK: PlanetLook = {
  light: "#9fe7ff",
  mid: "#3d7bff",
  dark: "#16246b",
  glow: "#5fb4ff",
  ring: "#bfe6ff",
  surface: "grid",
  moons: ["→", "↻", "?"],
};

export const MATH_LOOK: PlanetLook = {
  light: "#ffe7a3",
  mid: "#ff9f1c",
  dark: "#7a2d0c",
  glow: "#ffb347",
  ring: "#ffe0b0",
  surface: "bands",
  moons: ["3", "+", "7"],
};

export const LOCKED_LOOK: PlanetLook = {
  light: "#8c97a6",
  mid: "#4a5462",
  dark: "#1c222b",
  glow: "#6b7684",
  ring: "#8c97a6",
  surface: "none",
  moons: [],
};

const PERIOD = 168;
const twice = (points: number[][]) => [...points, ...points.map(([x, ...rest]) => [x + PERIOD, ...rest])];

const ORBIT = "M226 100 A126 30 0 0 1 -26 100 A126 30 0 0 1 226 100";

export function Planet({ look, ring = true }: { look: PlanetLook; ring?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="pr-psvg" viewBox="-40 -10 280 220" aria-hidden="true">
      <defs>
        <radialGradient id={`b${id}`} cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor={look.light} />
          <stop offset="0.45" stopColor={look.mid} />
          <stop offset="1" stopColor={look.dark} />
        </radialGradient>
        <radialGradient id={`s${id}`} cx="30%" cy="26%" r="85%">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#020418" stopOpacity="0.75" />
        </radialGradient>
        <radialGradient id={`a${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0.6" stopColor={look.glow} stopOpacity="0.5" />
          <stop offset="1" stopColor={look.glow} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`c${id}`}>
          <circle cx="100" cy="100" r="70" />
        </clipPath>
        <clipPath id={`f${id}`}>
          <rect x="-60" y="100" width="320" height="120" />
        </clipPath>
      </defs>
      <circle className="pr-atmo" cx="100" cy="100" r="96" fill={`url(#a${id})`} />
      {ring && (
        <g transform="rotate(-16 100 100)">
          <ellipse
            cx="100"
            cy="100"
            rx="112"
            ry="26"
            fill="none"
            stroke={look.ring}
            strokeOpacity="0.35"
            strokeWidth="7"
          />
        </g>
      )}
      <circle cx="100" cy="100" r="70" fill={`url(#b${id})`} />
      <g clipPath={`url(#c${id})`} opacity="0.35">
        {look.surface === "grid" && (
          <g className="pr-spin">
            {Array.from({ length: 18 }, (_, i) => (
              <ellipse
                key={i}
                cx={-40 + i * 28}
                cy="100"
                rx="14"
                ry="70"
                fill="none"
                stroke="#fff"
                strokeWidth="1.2"
              />
            ))}
            {[50, 75, 100, 125, 150].map(y => (
              <line key={y} x1="-60" x2="320" y1={y} y2={y} stroke="#fff" strokeWidth="1.2" />
            ))}
            {twice([
              [10, 75],
              [66, 125],
              [94, 50],
              [150, 100],
            ]).map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#fff" />
            ))}
          </g>
        )}
        {look.surface === "bands" && (
          <g className="pr-spin">
            {[
              [58, 9, "#fff"],
              [82, 5, "#7a2d0c"],
              [112, 12, "#fff"],
              [140, 6, "#7a2d0c"],
            ].map(([y, h, c]) => (
              <rect
                key={y}
                x="-60"
                y={y as number}
                width="320"
                height={h as number}
                rx="4"
                fill={c as string}
              />
            ))}
            {twice([
              [12, 70, 8],
              [60, 128, 11],
              [96, 92, 6],
              [140, 60, 5],
            ]).map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#7a2d0c" opacity="0.8" />
            ))}
          </g>
        )}
      </g>
      <circle cx="100" cy="100" r="70" fill={`url(#s${id})`} />
      <circle cx="100" cy="100" r="69" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="2" />
      {ring && (
        <g transform="rotate(-16 100 100)" clipPath={`url(#f${id})`}>
          <ellipse
            cx="100"
            cy="100"
            rx="112"
            ry="26"
            fill="none"
            stroke={look.ring}
            strokeOpacity="0.75"
            strokeWidth="7"
          />
        </g>
      )}
      <g transform="rotate(-16 100 100)">
        {look.moons.map((moon, i) => (
          <g key={i} opacity="1">
            <animateMotion dur="36s" begin={`${-i * 12}s`} repeatCount="indefinite" path={ORBIT} />
            <animate
              attributeName="opacity"
              dur="36s"
              begin={`${-i * 12}s`}
              repeatCount="indefinite"
              values="1;1;0;0;1;1"
              keyTimes="0;0.6;0.64;0.86;0.9;1"
            />
            <g transform="rotate(16)">
              <circle r="13" fill="#eef1f5" stroke="#0b1030" strokeWidth="2.5" />
              <text y="5.5" textAnchor="middle" className="pr-moontxt">
                {moon}
              </text>
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
