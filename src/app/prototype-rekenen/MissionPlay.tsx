import { useState } from "react";
import { Cargo, FuelStation, MeteorRain, NumberLine, Oops, SplitHouse } from "./Levels.tsx";
import {
  cargoTask,
  fuelTask,
  houseTask,
  lineTask,
  pick,
  sumFrom,
  tasks,
  type MathConfig,
  type MathPlanet,
  type Mission,
} from "./mathModel.ts";
import type { Who } from "./Prototype.tsx";

interface Props {
  me: Who;
  planet: MathPlanet;
  mission: Mission;
  config: MathConfig;
  onBack: () => void;
}

export function MissionPlay({ me, planet, mission, config, onBack }: Props) {
  const { skills, count } = mission;
  const [built] = useState(() => {
    switch (mission.game) {
      case "fuel":
        return tasks(
          count,
          () => fuelTask(pick(skills)),
          t => `${t.target}/${t.have}`,
        );
      case "line":
        return tasks(
          count,
          () => lineTask(pick(skills), config),
          t => `${t.from}/${t.by}`,
        );
      case "house":
        return tasks(
          count,
          () => houseTask(pick(skills)),
          t => `${t.roof}/${JSON.stringify(t.rows)}`,
        );
      case "cargo":
        return tasks(
          count,
          () => cargoTask(pick(skills), config),
          t => t.text,
        );
      default:
        return [];
    }
  });
  const make = () => sumFrom(skills, config);
  const common = {
    me,
    onBack,
    title: mission.name,
    kicker: `Planeet ${planet.name} · missie ${mission.slot}`,
  };
  switch (mission.game) {
    case "fuel":
      return <FuelStation {...common} tasks={built as ReturnType<typeof fuelTask>[]} />;
    case "line":
      return <NumberLine {...common} tasks={built as ReturnType<typeof lineTask>[]} />;
    case "house":
      return <SplitHouse {...common} tasks={built as ReturnType<typeof houseTask>[]} />;
    case "cargo":
      return <Cargo {...common} tasks={built as ReturnType<typeof cargoTask>[]} />;
    case "oops":
      return <Oops {...common} make={make} count={count} />;
    case "meteor":
      return <MeteorRain {...common} make={make} seconds={mission.seconds} goal={mission.goal} />;
  }
}
