import { afterEach, beforeEach, expect, test, vi } from "vitest";
import "../storage.mjs";
import { MissionSession } from "../../src/app/coding/session.ts";
import { MISSIONS } from "../../src/universes/coding/levels/index.ts";
import { changesFor, fixScore } from "../../src/universes/coding/program.ts";
import { everyMission, referencePrograms, runToEnd } from "./missions.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test.each(everyMission)("mission %s is solved by its reference solution", async (_id, index, mission) => {
  const session = new MissionSession(index);
  const onWin = vi.fn();
  session.onWin = onWin;
  if (mission.start) {
    await runToEnd(session);
    expect(onWin).not.toHaveBeenCalled();
  }
  session.replace(...referencePrograms(mission));
  await runToEnd(session);
  expect(onWin).toHaveBeenCalledWith(expect.objectContaining({ index, score: 3 }));
});

test("a bug hunt session asks to investigate first and scores by changes", async () => {
  const index = MISSIONS.findIndex(mission => mission.start);
  new MissionSession(index).clear();
  const session = new MissionSession(index);
  expect(session.probe).toBe(true);
  session.addBlock("right");
  expect(session.nudges).toBe(1);
  await runToEnd(session);
  expect(session.mood).toBe("bad");
  const mission = MISSIONS[index];
  const [solution, magic] = referencePrograms(mission);
  session.replace(solution, magic);
  expect(session.changes).toBe(changesFor(mission, solution, magic));
  const onWin = vi.fn();
  session.onWin = onWin;
  await runToEnd(session);
  expect(onWin).toHaveBeenCalledWith(expect.objectContaining({ changes: session.changes, score: 3 }));
  expect(fixScore(mission, session.changes + 4)).toBeLessThan(3);
});
