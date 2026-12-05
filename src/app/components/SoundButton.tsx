import { setSoundOn } from "../../core/settings.ts";
import { playTone } from "../../core/sound.ts";
import { useSettings, useT } from "../hooks.ts";

export function SoundButton({ className = "" }: { className?: string }) {
  const { soundOn } = useSettings();
  const t = useT();
  const toggle = () => {
    setSoundOn(!soundOn);
    if (!soundOn) playTone(660, 0.08, "sine", 0.05);
  };
  return (
    <button
      className={"iconbtn sndbtn " + className}
      aria-label={t(soundOn ? "sound.off" : "sound.on")}
      aria-pressed={!soundOn}
      onClick={toggle}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {soundOn ? (
          <path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" />
        ) : (
          <>
            <path d="M3 3l18 18" stroke="var(--paper)" strokeWidth="6" />
            <path d="M3 3l18 18" />
          </>
        )}
      </svg>
    </button>
  );
}
