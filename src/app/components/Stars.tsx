import { starPath } from "../art.js";

export function Star({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={starPath}
        fill={on ? "#ffc93c" : "none"}
        stroke={on ? "#1d2b3a" : "rgba(255,255,255,.35)"}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Stars({ count }: { count: number }) {
  return (
    <span className="st">
      {[0, 1, 2].map(k => (
        <Star key={k} on={k < count} />
      ))}
    </span>
  );
}
