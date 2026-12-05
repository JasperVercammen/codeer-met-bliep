import { vi } from "vitest";
import type { MissionSession } from "../../src/app/coding/session.ts";
import { MISSIONS } from "../../src/universes/coding/levels/index.ts";
import { fromSpec } from "../../src/universes/coding/program.ts";
import type { Mission } from "../../src/universes/coding/types.ts";

export const everyMission = MISSIONS.map((mission, index) => [mission.id, index, mission] as const);

export const referencePrograms = (mission: Mission) =>
  [fromSpec(mission.solution), fromSpec(mission.magicSolution || [])] as const;

export async function runToEnd(session: MissionSession) {
  const done = session.run();
  await vi.runAllTimersAsync();
  await done;
}
