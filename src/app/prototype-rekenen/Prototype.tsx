// PROTOTYPE: rekenuniversum. Landing, rekenkaart (10 planeten × 10 missies), instellingen per kind en spelsoorten, schakelbaar via ?proto=&variant=. Weggooicode, verborgen achter ?proto en niet gelinkt.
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
import { MathSettings } from "./MathSettings.tsx";
import { DEFAULT_CONFIG, GAME_NAMES, PLANETS, missionsOf, type MathConfig } from "./mathModel.ts";
import { MissionPlay } from "./MissionPlay.tsx";
import "./prototype-rekenen.css";

export type ProtoScreen = "landing" | "kaart" | "instellingen" | "missie" | "level";
const SCREENS: { key: ProtoScreen; label: string }[] = [
  { key: "landing", label: "Landing" },
  { key: "kaart", label: "Rekenkaart" },
  { key: "instellingen", label: "Wat kent je kind?" },
  { key: "missie", label: "Missies (10 × 10)" },
  { key: "level", label: "Spelsoorten" },
];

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
  const [config, setConfig] = useState<MathConfig>(DEFAULT_CONFIG);
  const [visit, setVisit] = useState(0);

  const go = (next: ProtoScreen, nextVariant = "A") => {
    const params = new URLSearchParams(location.search);
    params.set("proto", next);
    params.set("variant", nextVariant);
    history.replaceState(null, "", `?${params}`);
    setState({ screen: next, variant: nextVariant });
    setVisit(v => v + 1);
  };

  const missionVariants = PLANETS.flatMap(p =>
    missionsOf(p, config).map(m => ({
      key: `${p.nr}-${m.slot}`,
      name: `${p.name} · ${m.name} (${GAME_NAMES[m.game]})`,
    })),
  );
  const variants: { key: string; name: string }[] =
    screen === "landing"
      ? LANDINGS
      : screen === "level"
        ? LEVELS
        : screen === "missie"
          ? missionVariants
          : [{ key: "A", name: SCREENS.find(s => s.key === screen)!.label }];
  const index = Math.max(
    0,
    variants.findIndex(v => v.key === variant),
  );
  const cycle = (step: number) =>
    go(screen, variants[(index + step + variants.length) % variants.length].key);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable]")) return;
      if (event.key === "ArrowLeft") cycle(-1);
      if (event.key === "ArrowRight") cycle(1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const Landing = LANDINGS[index]?.Component;
  const Level = LEVELS[index]?.Component;
  const [planetNr, slot] = (screen === "missie" ? variants[index].key : "1-1").split("-").map(Number);
  const planet = PLANETS[planetNr - 1];
  const mission = missionsOf(planet, config)[slot - 1];

  return (
    <>
      {screen === "landing" && Landing && (
        <Landing key={variant} me={me} onCoding={onCoding} onMaths={() => go("kaart")} />
      )}
      {screen === "kaart" && (
        <MathMap
          me={me}
          config={config}
          onBack={() => go("landing")}
          onSettings={() => go("instellingen")}
          onMission={(p, m) => go("missie", `${p}-${m}`)}
        />
      )}
      {screen === "instellingen" && (
        <MathSettings me={me} config={config} onChange={setConfig} onDone={() => go("kaart")} />
      )}
      {screen === "missie" && planet && mission && (
        <MissionPlay
          key={`${variant}-${visit}`}
          me={me}
          planet={planet}
          mission={mission}
          config={config}
          onBack={() => go("kaart")}
        />
      )}
      {screen === "level" && Level && <Level key={variant} me={me} onBack={() => go("kaart")} />}
      <div className="pr-switch" role="toolbar" aria-label="Prototype">
        <select
          value={screen}
          onChange={event => go(event.target.value as ProtoScreen, screen === "missie" ? "1-1" : "A")}
        >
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
