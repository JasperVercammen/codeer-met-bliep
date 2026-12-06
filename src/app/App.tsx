import { lazy, Suspense, useEffect, useState } from "react";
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
import { cameFrom, readScreen, resolve, writeScreen, type Screen } from "./route.ts";

const RekenenPrototype = lazy(() =>
  import("./prototype-rekenen/Prototype.tsx").then(module => ({ default: module.RekenenPrototype })),
);

export type { Screen };

const pilotId = () => {
  const pilot = activePilot();
  return pilot ? pilot.id : null;
};

export function App() {
  const [screen, setShown] = useState<Screen>(() => {
    const first = readScreen();
    writeScreen(first, "replace");
    return first;
  });

  // The browser's back and forward buttons, and links typed into the address bar.
  useEffect(() => {
    const onPop = () => {
      const next = readScreen();
      writeScreen(next, "replace");
      setShown(next);
    };
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);

  /** Shows a screen, after checking it may be shown, as a new history entry. */
  const setScreen = (wanted: Screen, mode: "push" | "replace" = "push") => {
    const next = resolve(wanted);
    writeScreen(next, mode);
    setShown(next);
  };

  /** A back button in the app: steps back through history when that is where it leads. */
  const goBack = (wanted: Screen) => {
    const next = resolve(wanted);
    if (cameFrom(next)) history.back();
    else setScreen(next);
  };
  useTypedSecret();
  const { language } = useSettings();
  const t = useT();
  useEffect(() => {
    showLanguage(language);
  }, [language]);

  const playMission = (index: number) => {
    const wanted: Screen = { name: "mission", index, visit: Date.now() };
    // A locked mission shows the star map instead.
    if (resolve(wanted).name !== "mission") return setScreen(wanted);
    const mission = MISSIONS[index];
    if (!mission.daily) writeLastMission(pilotId(), index);
    recordMissionEvent(mission, index, "open");
    setScreen(wanted);
  };

  const openDrawingBoard = () => {
    recordEvent("tekenblad", "tekenblad");
    setScreen({ name: "mission", index: null, visit: Date.now() });
  };

  const leaveMission = (index: number | null) => {
    if (index === null || MISSIONS[index].daily) goBack({ name: "missionControl" });
    else goBack({ name: "starMap", start: index });
  };

  const finishMission = (info: WinInfo) => {
    const previous = recordStars(pilotId(), info.mission.id, info.score);
    recordMissionEvent(info.mission, info.index, `gelukt-${info.score}ster`);
    // The finish screen takes the mission's place, so back leads to where the mission was opened from.
    setScreen({ name: "finish", info: { ...info, previous } }, "replace");
  };

  const pilot = activePilot();

  return (
    <>
      {screen.name === "prototype" && (
        <Suspense fallback={null}>
          <RekenenPrototype onCoding={() => setScreen({ name: "missionControl" })} />
        </Suspense>
      )}
      {screen.name === "title" && (
        <TitleScreen
          launching={screen.launching}
          onLaunch={() => setScreen({ name: "title", launching: true }, "replace")}
          onLaunched={() => setScreen({ name: "missionControl" })}
        />
      )}
      {screen.name === "missionControl" && (
        <MissionControl
          onStarMap={start => setScreen({ name: "starMap", start })}
          onMission={playMission}
          onDrawingBoard={openDrawingBoard}
          onSwitchPilot={() => goBack({ name: "title", launching: false })}
        />
      )}
      {screen.name === "starMap" && (
        <StarMap
          key={`${screen.start}-${screen.flyTo}`}
          start={screen.start}
          flyTo={screen.flyTo}
          onBack={() => goBack({ name: "missionControl" })}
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
