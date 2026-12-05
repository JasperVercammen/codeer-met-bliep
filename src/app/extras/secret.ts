import { LESSONS_OPEN_CLASS } from "../coding/Lessons.tsx";
import { useEffect, useRef } from "react";
import { toggleAllOpen } from "../../core/settings.ts";
import { beep } from "../../core/sound.ts";

const SECRET_TAPS = 7;
const SECRET_WINDOW_MS = 2500;
const SECRET_WORD = "bliep";

export function secretCode() {
  const open = toggleAllOpen();
  if (open) [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, 0.1, "square", 0.04, i * 0.08));
  else [784, 523].forEach((f, i) => beep(f, 0.12, "triangle", 0.04, i * 0.1));
  return open;
}

export function useLogoTaps() {
  const taps = useRef<number[]>([]);
  return (event: React.MouseEvent) => {
    event.stopPropagation();
    const now = Date.now();
    taps.current = [...taps.current.filter(time => now - time < SECRET_WINDOW_MS), now];
    if (taps.current.length < SECRET_TAPS) return;
    taps.current = [];
    secretCode();
  };
}

export function useTypedSecret() {
  useEffect(() => {
    let typed = "";
    const key = (event: KeyboardEvent) => {
      if (document.body.classList.contains(LESSONS_OPEN_CLASS)) return;
      const target = event.target as HTMLElement | null;
      if (event.key.length !== 1 || target?.closest?.("input")) return;
      typed = (typed + event.key.toLowerCase()).slice(-SECRET_WORD.length);
      if (typed !== SECRET_WORD) return;
      typed = "";
      secretCode();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
}
