// PROTOTYPE: rekenuniversum. Landing (universumkeuze), rekenkaart en rekenlevels, schakelbaar via ?proto=&variant=. Weggooicode, alleen in dev.
import { useEffect, useState } from "react";
import { activePilot, robotOf } from "../../core/pilots.ts";
import {
  currentMission,
  planets,
  readLastMission,
  readProgress,
  totalStars,
} from "../../universes/coding/progress.ts";
import { MISSIONS } from "../../universes/coding/levels/index.ts";
import { LANDINGS } from "./Landing.tsx";
import { LEVELS } from "./Levels.tsx";
import { MathMap } from "./MathMap.tsx";
import "./prototype-rekenen.css";

export type ProtoScreen = "landing" | "kaart" | "level";
const SCREENS: { key: ProtoScreen; label: string }[] = [
  { key: "landing", label: "Landing" },
  { key: "kaart", label: "Rekenkaart" },
  { key: "level", label: "Rekenlevels" },
];

export const prototypeRequested = () =>
  import.meta.env.DEV && new URLSearchParams(location.search).has("proto");

function readParams() {
  const params = new URLSearchParams(location.search);
  const screen = (params.get("proto") as ProtoScreen) || "landing";
  return {
    screen: SCREENS.some(s => s.key === screen) ? screen : "landing",
    variant: params.get("variant") || "A",
  };
}

export interface Who {
  name: string;
  robot: ReturnType<typeof robotOf>;
  codingStars: number;
  codingPlanet: string;
  codingPlanetNr: number;
  codingNext: string;
}

function who(): Who {
  const pilot = activePilot();
  const id = pilot ? pilot.id : null;
  const progress = readProgress(id);
  const current = currentMission(progress, readLastMission(id), false);
  const mission = MISSIONS[current];
  const planet = planets().find(p => p.planet === mission.planet);
  return {
    name: pilot?.name || "Lien",
    robot: robotOf(pilot),
    codingStars: totalStars(progress),
    codingPlanet: planet?.name || "Planeet Vooruit",
    codingPlanetNr: Number(mission.planet) || 1,
    codingNext: `Missie ${current + 1}`,
  };
}

export function RekenenPrototype({ onCoding }: { onCoding: () => void }) {
  const [{ screen, variant }, setState] = useState(readParams);
  const [me] = useState(who);

  const go = (next: ProtoScreen, nextVariant = "A") => {
    const params = new URLSearchParams(location.search);
    params.set("proto", next);
    params.set("variant", nextVariant);
    history.replaceState(null, "", `?${params}`);
    setState({ screen: next, variant: nextVariant });
  };

  const variants: { key: string; name: string }[] =
    screen === "landing" ? LANDINGS : screen === "level" ? LEVELS : [{ key: "A", name: "Rekenkaart" }];
  const index = Math.max(
    0,
    variants.findIndex(v => v.key === variant),
  );
  const cycle = (step: number) =>
    go(screen, variants[(index + step + variants.length) % variants.length].key);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;
      if (event.key === "ArrowLeft") cycle(-1);
      if (event.key === "ArrowRight") cycle(1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const Landing = LANDINGS[index]?.Component;
  const Level = LEVELS[index]?.Component;

  return (
    <>
      {screen === "landing" && Landing && (
        <Landing key={variant} me={me} onCoding={onCoding} onMaths={() => go("kaart")} />
      )}
      {screen === "kaart" && (
        <MathMap me={me} onBack={() => go("landing")} onLevel={key => go("level", key)} />
      )}
      {screen === "level" && Level && <Level key={variant} me={me} onBack={() => go("kaart")} />}
      <div className="pr-switch" role="toolbar" aria-label="Prototype">
        <select value={screen} onChange={event => go(event.target.value as ProtoScreen)}>
          {SCREENS.map(s => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <button onClick={() => cycle(-1)} aria-label="Vorige variant">
          ←
        </button>
        <span>
          <b>{variants[index].key}</b> {variants[index].name}
        </span>
        <button onClick={() => cycle(1)} aria-label="Volgende variant">
          →
        </button>
      </div>
    </>
  );
}
