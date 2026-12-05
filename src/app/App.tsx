import { useState } from "react";
import { activePilot } from "../core/pilots.ts";
import { MISSIONS } from "../universes/coding/levels/index.ts";
import {
  currentMission,
  readLastMission,
  readProgress,
  writeLastMission,
} from "../universes/coding/progress.ts";
import { currentSettings } from "../core/settings.ts";
import { SoundButton } from "./components/SoundButton.tsx";
import { MissionPlaceholder } from "./screens/mission/MissionPlaceholder.tsx";
import { MissionControl } from "./screens/missionControl/MissionControl.tsx";
import { StarMap } from "./screens/starMap/StarMap.tsx";
import { TitleScreen } from "./screens/title/TitleScreen.tsx";

export type Screen =
  | { name: "title"; launching: boolean }
  | { name: "missionControl" }
  | { name: "starMap"; start: number; flyTo?: number }
  | { name: "mission"; index: number | null };

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: "title", launching: false });

  const playMission = (index: number) => {
    const pilot = activePilot();
    if (!MISSIONS[index].daily) writeLastMission(pilot ? pilot.id : null, index);
    setScreen({ name: "mission", index });
  };

  const leaveMission = (index: number | null) => {
    if (index === null || MISSIONS[index].daily) setScreen({ name: "missionControl" });
    else setScreen({ name: "starMap", start: index });
  };

  return (
    <>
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
          onDrawingBoard={() => setScreen({ name: "mission", index: null })}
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
        <MissionPlaceholder index={screen.index} onBack={() => leaveMission(screen.index)} />
      )}
      {screen.name !== "mission" && <SoundButton className="mute" />}
    </>
  );
}
