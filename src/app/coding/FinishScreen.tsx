import { useEffect, useRef, useState } from "react";
import { rankOf, rankPercent } from "../../core/ranks.ts";
import { beep } from "../../core/sound.ts";
import { newBlocks } from "../../universes/coding/features.ts";
import { DIFFICULTY_NAMES, walkthroughOf } from "../../universes/coding/levels/daily.ts";
import { FIRST_DAILY, MISSIONS } from "../../universes/coding/levels/index.ts";
import type { Progress } from "../../universes/coding/types.ts";
import { totalStars } from "../../universes/coding/progress.ts";
import { Html } from "../components/Html.tsx";
import { useT } from "../hooks.ts";
import { Starfield } from "../components/Starfield.tsx";
import { Star } from "../components/Stars.tsx";
import type { WinInfo } from "./session.ts";

const CONFETTI = ["#ffc93c", "#ff7a1a", "#2bb673", "#3d7bff", "#ff6fb5", "#9b7bff"];

const changesText = (count: number) => `${count} ${count === 1 ? "verandering" : "veranderingen"}`;

function winText(info: WinInfo) {
  const { mission, score, blocks } = info;
  const loose =
    "Maar een herhaal-blok draait vaker dan nodig. Met een kleiner getal krijg je een ster extra.";
  if (mission.start) {
    const changes = info.changes as number;
    const par = info.fixPar as number;
    if (info.loose) return `Gerepareerd! ${loose}`;
    if (changes <= par) return `Gerepareerd met maar ${changesText(changes)}. Echt speurneuswerk!`;
    return `Gerepareerd met ${changesText(changes)}. Het foutje kon ook met ${changesText(par)}: verander alleen wat kapot is.`;
  }
  if (info.loose) return `Gelukt! ${loose}`;
  if (blocks < mission.par) return `Met maar ${blocks} blokken. Nog korter dan de oplossing van Bliep!`;
  if (score === 3) return `Met ${blocks} blokken. Korter kan het niet.`;
  return `Gelukt met ${blocks} blokken. Het kan ook met ${mission.par}.`;
}

interface Props {
  info: WinInfo;
  progress: Progress;
  pilotName: string;
  onAgain: () => void;
  onNext: (next: number | null) => void;
}

export function FinishScreen({ info, progress, pilotName, onAgain, onNext }: Props) {
  const t = useT();
  const { mission, score } = info;
  const gained = Math.max(0, score - info.previous);
  const total = totalStars(progress);
  const before = total - gained;
  const rankBefore = rankOf(before);
  const rankAfter = rankOf(total);
  const next = mission.daily ? null : info.index + 1 < FIRST_DAILY ? info.index + 1 : null;
  const [fresh] = useState(() => (next !== null && !progress[MISSIONS[next].id] ? newBlocks(next) : []));
  const [rankKey, setRankKey] = useState(rankBefore.key);
  const [bar, setBar] = useState({ width: rankPercent(before, rankBefore), animate: true });
  const [newRank, setNewRank] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [confetti] = useState(() =>
    Array.from({ length: 36 }, (_, k) => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 70 + Math.random() * 120;
      return {
        "--c": CONFETTI[k % CONFETTI.length],
        "--x": `calc(-50% + ${Math.round(Math.cos(angle) * distance * 1.6)}px)`,
        "--y": `calc(-50% + ${Math.round(Math.sin(angle) * distance)}px)`,
        "--r": `${Math.round(Math.random() * 720 - 360)}deg`,
        "--t": `${(0.2 + Math.random() * 0.3).toFixed(2)}s`,
      } as React.CSSProperties;
    }),
  );
  const nextButton = useRef<HTMLButtonElement>(null);
  const unlockBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    nextButton.current?.focus();
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, action: () => void) => timers.push(setTimeout(action, ms));
    [0, 1, 2].forEach(k => {
      if (k < score) later(450 + k * 350, () => beep([523, 659, 784][k], 0.35, "sine", 0.05));
    });
    later(1600, () => {
      if (rankAfter.index > rankBefore.index) {
        setBar({ width: 100, animate: true });
        later(1000, () => {
          setRankKey(rankAfter.key);
          setBar({ width: 0, animate: false });
          requestAnimationFrame(() => setBar({ width: rankPercent(total, rankAfter), animate: true }));
          setNewRank(true);
          [523, 659, 784].forEach((f, i) => beep(f, 0.3, "sine", 0.04, i * 0.12));
        });
      } else setBar({ width: rankPercent(total, rankAfter), animate: true });
    });
    if (fresh.length)
      later(2100, () => {
        setUnlocked(true);
        unlockBox.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
        [392, 523, 659, 784].forEach((f, k) => beep(f, 0.12, "square", 0.035, k * 0.09));
        [1047, 1319, 1568].forEach(f => beep(f, 0.5, "sine", 0.04, 0.42));
      });
    return () => timers.forEach(clearTimeout);
  }, []);

  const title = mission.start
    ? score === 3
      ? "Zaak opgelost!"
      : "Gerepareerd!"
    : score === 3
      ? "Perfecte landing!"
      : "Missie geslaagd!";

  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#0b1030" />
        <div className="w-card panel hazard">
          <p className="kicker">
            {mission.daily
              ? `Missie van vandaag · ${DIFFICULTY_NAMES[mission.daily]}`
              : `Missie ${info.index + 1} · ${mission.name}`}
          </p>
          <h1>{title}</h1>
          <div className="w-stars">
            {[0, 1, 2].map(k => (
              <span
                key={k}
                className={"w-star" + (k < score ? " on" : "")}
                style={{ "--d": `${0.45 + k * 0.35}s` } as React.CSSProperties}
              >
                <Star on={false} />
                <span className="f">
                  <Star on={true} />
                </span>
              </span>
            ))}
          </div>
          <p className="w-text">
            {pilotName ? `Goed gedaan, ${pilotName}! ` : ""}
            {winText(info)}
          </p>
          {!mission.start && info.blocks > mission.par && (
            <p className="w-better">
              <b>Zo kan het korter:</b>{" "}
              {mission.walkthrough || walkthroughOf(mission.solution, mission.magicSolution)}
            </p>
          )}
          <div className="w-rank">
            <div className="nm">
              <span className="rn">{t(rankKey)}</span>
              <span>
                ★ {total}
                {gained > 0 && (
                  <>
                    {" "}
                    <em>+{gained}</em>
                  </>
                )}
              </span>
            </div>
            <div className="xp">
              <i style={{ width: `${bar.width}%`, transition: bar.animate ? undefined : "none" }} />
            </div>
            <p className={"w-newrank" + (newRank ? " show" : "")}>
              Nieuwe rang: <b>{t(rankAfter.key)}</b>
            </p>
          </div>
          {fresh.length > 0 && (
            <div ref={unlockBox} className={"w-unlock" + (unlocked ? " show" : "")} role="status">
              <h2>{fresh.length > 1 ? "Nieuwe blokken!" : "Nieuw blok!"}</h2>
              <div className="cards">
                {fresh.map((card, k) => (
                  <Html
                    key={k}
                    html={card.html.replace('class="blk', `style="--d:${0.25 + k * 0.3}s" class="blk`)}
                  />
                ))}
              </div>
              <p>Ontgrendeld! Probeer {fresh.length > 1 ? "ze" : "het"} uit in de volgende missie.</p>
              {unlocked && confetti.map((style, k) => <i key={k} style={style} />)}
            </div>
          )}
          <div className="w-btns">
            <button className="sbtn" onClick={onAgain}>
              Opnieuw
            </button>
            <button
              ref={nextButton}
              className={"sbtn go" + (unlocked ? " pulse" : "")}
              onClick={() => onNext(next)}
            >
              {mission.daily || next === null
                ? "Naar menu"
                : fresh.length
                  ? "Probeer het uit!"
                  : "Volgende missie"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
