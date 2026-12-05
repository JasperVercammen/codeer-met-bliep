import { afterEach, beforeEach, expect, test, vi } from "vitest";
import "../storage.mjs";
import { MissionSession } from "../../src/app/coding/session.ts";
import { MISSIONS } from "../../src/universes/coding/levels/index.ts";
import { fromSpec } from "../../src/universes/coding/program.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test.each(MISSIONS.map((mission, index) => [mission.id, index] as const))(
  "mission %s is solved by its reference solution",
  async (_id, index) => {
    const mission = MISSIONS[index];
    const session = new MissionSession(index);
    const onWin = vi.fn();
    session.onWin = onWin;
    if (mission.start)
      await (async () => {
        const done = session.run();
        await vi.runAllTimersAsync();
        await done;
      })();
    session.replace(fromSpec(mission.solution), fromSpec(mission.magicSolution || []));
    const done = session.run();
    await vi.runAllTimersAsync();
    await done;
    expect(session.message).toMatch(/^Joepie/);
    expect(onWin).toHaveBeenCalledWith(expect.objectContaining({ index, score: 3 }));
  },
);

test("a bug hunt starts with its broken program and is scored by changes", async () => {
  const index = MISSIONS.findIndex(mission => mission.start);
  const mission = MISSIONS[index];
  new MissionSession(index).clear();
  const session = new MissionSession(index);
  expect(session.probe).toBe(true);
  session.addBlock("right");
  expect(session.message).toMatch(/^Eerst speuren!/);
  const done = session.run();
  await vi.runAllTimersAsync();
  await done;
  expect(session.mood).toBe("bad");
  session.replace(fromSpec(mission.solution), fromSpec(mission.magicSolution || []));
  expect(session.changes).toBeGreaterThan(0);
  const onWin = vi.fn();
  session.onWin = onWin;
  const fixed = session.run();
  await vi.runAllTimersAsync();
  await fixed;
  expect(onWin).toHaveBeenCalledWith(expect.objectContaining({ changes: session.changes, score: 3 }));
});
