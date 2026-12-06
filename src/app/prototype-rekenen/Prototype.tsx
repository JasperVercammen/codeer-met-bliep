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
import { useSettings } from "../hooks.ts";
import { Landing } from "./Landing.tsx";
import { MathMap } from "./MathMap.tsx";
import { MathSettings } from "./MathSettings.tsx";
import { MISSIONS_PER_PLANET, PLANETS, missionsOf, planetOpen, type MathConfig } from "./mathModel.ts";
import {
  currentPlanet,
  readMathConfig,
  readMathStars,
  recordMathStars,
  saveMathConfig,
  slotUnlocked,
  totalMathStars,
  writeLastPlanet,
} from "./mathProgress.ts";
import { MissionPlay } from "./MissionPlay.tsx";
import "./prototype-rekenen.css";

type View =
  | { name: "landing" }
  | { name: "kaart"; planet?: number }
  | { name: "instellingen" }
  | { name: "missie"; planet: number; slot: number; visit: number };

const validPlanet = (planet: number) => Number.isInteger(planet) && planet >= 1 && planet <= PLANETS.length;

/**
 * `?proto=kaart`, `?proto=kaart&planeet=3`, `?proto=instellingen` and `?proto=missie&missie=3-5`
 * open a screen directly. Every screen gets its own history entry, so the back button works.
 */
function readView(): View {
  const params = new URLSearchParams(location.search);
  const screen = params.get("proto");
  if (screen === "instellingen") return { name: screen };
  if (screen === "kaart") {
    const planet = Number(params.get("planeet"));
    return validPlanet(planet) ? { name: "kaart", planet } : { name: "kaart" };
  }
  if (screen === "missie") {
    const [planet, slot] = (params.get("missie") || "").split("-").map(Number);
    if (validPlanet(planet) && Number.isInteger(slot) && slot >= 1 && slot <= MISSIONS_PER_PLANET)
      return { name: "missie", planet, slot, visit: Date.now() };
  }
  return { name: "landing" };
}

function writeView(view: View, mode: "push" | "replace") {
  const params = new URLSearchParams(location.search);
  params.set("proto", view.name);
  params.delete("variant");
  if (view.name === "missie") params.set("missie", `${view.planet}-${view.slot}`);
  else params.delete("missie");
  if (view.name === "kaart" && view.planet) params.set("planeet", String(view.planet));
  else params.delete("planeet");
  const url = `?${params}`;
  if (mode === "push" && url !== location.search) history.pushState(null, "", url + location.hash);
  else history.replaceState(history.state, "", url + location.hash);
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
    name: pilot?.name || "Piloot",
    robot: robotOf(pilot),
    codingStars: totalStars(progress),
    codingPlanet: planet?.name || "Planeet Vooruit",
    codingPlanetNr: Number(mission.planet) || 1,
    codingNext: `Missie ${current + 1}`,
  };
}

export function RekenenPrototype({ onCoding }: { onCoding: () => void }) {
  const [pilotId] = useState(() => activePilot()?.id ?? null);
  const [me] = useState(who);
  const [view, setView] = useState<View>(readView);
  const [config, setConfig] = useState<MathConfig>(() => readMathConfig(pilotId));
  const [stars, setStars] = useState(() => readMathStars(pilotId));
  const { allOpen } = useSettings();
  const current = currentPlanet(pilotId, stars, config);

  const go = (next: View) => {
    writeView(next, "push");
    setView(next);
  };

  useEffect(() => {
    const onPop = () => {
      if (new URLSearchParams(location.search).has("proto")) setView(readView());
    };
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);

  // A mission from the address bar opens only when it is unlocked; otherwise its planet's map.
  const blocked =
    view.name === "missie" &&
    !(
      planetOpen(PLANETS[view.planet - 1], config) &&
      missionsOf(PLANETS[view.planet - 1], config)[view.slot - 1] &&
      slotUnlocked(stars, view.planet, view.slot, allOpen)
    );
  useEffect(() => {
    if (blocked && view.name === "missie") {
      const map: View = { name: "kaart", planet: view.planet };
      writeView(map, "replace");
      setView(map);
    }
  }, [blocked, view]);

  const changeConfig = (next: MathConfig) => {
    saveMathConfig(pilotId, next);
    setConfig(next);
  };

  const openMission = (planet: number, slot: number) => {
    writeLastPlanet(pilotId, planet);
    go({ name: "missie", planet, slot, visit: Date.now() });
  };

  if (view.name === "landing")
    return (
      <Landing
        me={me}
        maths={{ stars: totalMathStars(stars), planet: `Planeet ${current.name}` }}
        onCoding={onCoding}
        onMaths={() => go({ name: "kaart" })}
      />
    );

  if (view.name === "instellingen")
    return (
      <MathSettings me={me} config={config} onChange={changeConfig} onDone={() => go({ name: "kaart" })} />
    );

  if (view.name === "missie") {
    const planet = PLANETS[view.planet - 1];
    const mission = missionsOf(planet, config)[view.slot - 1];
    const toMap = () => go({ name: "kaart", planet: planet.nr });
    const nextSlot = view.slot + 1;
    // A deep link to a locked mission, or a planet that is switched off, shows the map instead.
    if (!blocked)
      return (
        <MissionPlay
          key={`${view.planet}-${view.slot}-${view.visit}`}
          me={me}
          planet={planet}
          mission={mission}
          config={config}
          onBack={toMap}
          onResult={count => {
            recordMathStars(pilotId, planet.nr, mission.slot, count);
            setStars(readMathStars(pilotId));
          }}
          onNext={nextSlot <= MISSIONS_PER_PLANET ? () => openMission(planet.nr, nextSlot) : undefined}
        />
      );
  }

  const start = view.name === "kaart" ? (view.planet ?? current.nr) : view.planet;
  return (
    <MathMap
      key={start}
      me={me}
      config={config}
      stars={stars}
      allOpen={allOpen}
      current={current.nr}
      start={start}
      onBack={() => go({ name: "landing" })}
      onSettings={() => go({ name: "instellingen" })}
      onMission={(planet, slot) => {
        if (slotUnlocked(stars, planet, slot, allOpen)) openMission(planet, slot);
      }}
    />
  );
}
