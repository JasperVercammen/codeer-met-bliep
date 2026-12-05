import { lazy, Suspense, useEffect, useState } from "react";
import { prototypeRequested } from "./prototype-rekenen/requested.ts";
import { recordEvent, recordMissionEvent } from "../core/analytics.ts";
import { activePilot } from "../core/pilots.ts";
import { MISSIONS } from "../universes/coding/levels/index.ts";
import { readProgress, recordStars, writeLastMission } from "../universes/coding/progress.ts";
import { FinishScreen } from "./coding/FinishScreen.tsx";
import { MissionScreen } from "./coding/MissionScreen.tsx";
import type { WinInfo } from "./coding/session.ts";
import { SoundButton } from "./components/SoundButton.tsx";
import { MissionControl } from "./screens/missionControl/MissionControl.tsx";
import { StarMap } from "./screens/starMap/StarMap.tsx";
import { TitleScreen } from "./screens/title/TitleScreen.tsx";
import { useTypedSecret } from "./extras/secret.ts";
import { useSettings, useT } from "./hooks.ts";
import { showLanguage } from "./language.ts";

const RekenenPrototype = lazy(() =>
  import("./prototype-rekenen/Prototype.tsx").then(module => ({ default: module.RekenenPrototype })),
);

export type Screen =
  | { name: "title"; launching: boolean }
  | { name: "missionControl" }
  | { name: "starMap"; start: number; flyTo?: number }
  | { name: "mission"; index: number | null; visit: number }
  | { name: "finish"; info: WinInfo }
  | { name: "prototype" };

const pilotId = () => {
  const pilot = activePilot();
  return pilot ? pilot.id : null;
};

export function App() {
  const [screen, setScreen] = useState<Screen>(
    prototypeRequested() ? { name: "prototype" } : { name: "title", launching: false },
  );
  useTypedSecret();
  const { language } = useSettings();
  const t = useT();
  useEffect(() => {
    showLanguage(language);
  }, [language]);

  const playMission = (index: number) => {
    const mission = MISSIONS[index];
    if (!mission.daily) writeLastMission(pilotId(), index);
    recordMissionEvent(mission, index, "open");
    setScreen({ name: "mission", index, visit: Date.now() });
  };

  const openDrawingBoard = () => {
    recordEvent("tekenblad", "tekenblad");
    setScreen({ name: "mission", index: null, visit: Date.now() });
  };

  const leaveMission = (index: number | null) => {
    if (index === null || MISSIONS[index].daily) setScreen({ name: "missionControl" });
    else setScreen({ name: "starMap", start: index });
  };

  const finishMission = (info: WinInfo) => {
    const previous = recordStars(pilotId(), info.mission.id, info.score);
    recordMissionEvent(info.mission, info.index, `gelukt-${info.score}ster`);
    setScreen({ name: "finish", info: { ...info, previous } });
  };

  const pilot = activePilot();

  return (
    <>
      {screen.name === "prototype" && (
        <Suspense fallback={null}>
          <RekenenPrototype
            onCoding={() => {
              history.replaceState(null, "", location.pathname);
              setScreen({ name: "missionControl" });
            }}
          />
        </Suspense>
      )}
      {screen.name === "title" && (
        <TitleScreen
          launching={screen.launching}
          onLaunch={() => setScreen({ name: "title", launching: true })}
          onLaunched={() => setScreen({ name: "missionControl" })}
        />
      )}
      {screen.name === "missionControl" && (
        <MissionControl
          onStarMap={start => setScreen({ name: "starMap", start })}
          onMission={playMission}
          onDrawingBoard={openDrawingBoard}
          onSwitchPilot={() => setScreen({ name: "title", launching: false })}
        />
      )}
      {screen.name === "starMap" && (
        <StarMap
          key={`${screen.start}-${screen.flyTo}`}
          start={screen.start}
          flyTo={screen.flyTo}
          onBack={() => setScreen({ name: "missionControl" })}
          onMission={playMission}
        />
      )}
      {screen.name === "mission" && (
        <MissionScreen
          key={screen.visit}
          index={screen.index}
          backLabel={t(
            screen.index === null || MISSIONS[screen.index].daily ? "common.menu" : "mission.backToStarMap",
          )}
          onBack={() => leaveMission(screen.index)}
          onWin={finishMission}
        />
      )}
      {screen.name === "finish" && (
        <FinishScreen
          info={screen.info}
          progress={readProgress(pilotId())}
          pilotName={pilot ? pilot.name : ""}
          onAgain={() => playMission(screen.info.index)}
          onNext={next =>
            next === null
              ? setScreen({ name: "missionControl" })
              : setScreen({ name: "starMap", start: screen.info.index, flyTo: next })
          }
        />
      )}
      {screen.name !== "mission" && screen.name !== "missionControl" && screen.name !== "prototype" && (
        <SoundButton className="mute" />
      )}
    </>
  );
}
