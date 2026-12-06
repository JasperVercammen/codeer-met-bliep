import { afterEach, beforeEach, expect, test, vi } from "vitest";
import "../storage.mjs";
import { MissionSession } from "../../src/app/coding/session.ts";
import { MISSIONS } from "../../src/universes/coding/levels/index.ts";
import { runToEnd } from "./missions.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const missionIndex = (id: string) => MISSIONS.findIndex(mission => mission.id === id);
const fresh = (index: number) => {
  const session = new MissionSession(index);
  session.clear();
  return session;
};

test("blocks go into the selected repeat block", () => {
  const session = fresh(missionIndex("11"));
  session.addBlock("loop");
  session.addBlock("right");
  const loop = session.workspace.program[0];
  expect(loop.body!.map(node => node.type)).toEqual(["right"]);
  session.act(loop.id, "plus");
  session.act(loop.id, "minus");
  session.act(loop.id, "minus");
  expect(loop.times).toBe(2);
  session.select(null);
  session.addBlock("down");
  expect(session.workspace.program.map(node => node.type)).toEqual(["loop", "down"]);
  expect(session.blocks).toBe(3);
  session.undo();
  expect(session.blocks).toBe(2);
});

test("a solved mission reports its stars", async () => {
  const index = 1;
  const session = fresh(index);
  const onWin = vi.fn();
  session.onWin = onWin;
  MISSIONS[index].solution.forEach(type => session.addBlock(type as "down"));
  await runToEnd(session);
  expect(onWin).toHaveBeenCalledWith(expect.objectContaining({ index, score: 3, blocks: 3 }));
  expect(session.message).toBe("Joepie! Bliep heeft weer stroom!");
});

test("a failed run explains why and marks the block", async () => {
  const session = fresh(1);
  for (let i = 0; i < 6; i++) session.addBlock("right");
  await runToEnd(session);
  expect(session.mood).toBe("bad");
  expect(session.message).toBe(
    "Oeps! Daar is de rand van het bord. Bliep kan daar niet verder. Het blok met de rode rand was aan de beurt.",
  );
  expect(session.crashId).toBe(session.workspace.program[3].id);
  expect(session.status).toEqual(["fail"]);
});

test("after a failed run the board can go back to the start, keeping the program", async () => {
  const session = fresh(1);
  const engine = await import("../../src/universes/coding/engine.ts");
  const at = () => ({ x: engine.world.x, y: engine.world.y, dir: engine.world.dir });
  const start = at();
  for (let i = 0; i < 6; i++) session.addBlock("right");
  await runToEnd(session);
  expect(session.moved).toBe(true);
  expect(at()).not.toEqual(start);
  session.restart();
  expect(session.moved).toBe(false);
  expect(at()).toEqual(start);
  expect(session.workspace.program).toHaveLength(6);
  expect(session.crashId).not.toBeNull();
});

test("a won run does not offer a board reset before the win screen", async () => {
  const session = fresh(1);
  MISSIONS[1].solution.forEach(type => session.addBlock(type as "down"));
  await runToEnd(session);
  expect(session.moved).toBe(false);
});

test("stopping before Bliep's first step does not offer a board reset", async () => {
  const session = fresh(1);
  session.addBlock("right");
  void session.run();
  void session.run();
  await vi.runAllTimersAsync();
  expect(session.moved).toBe(false);
});

test("an empty program is not run", async () => {
  const session = fresh(0);
  await session.run();
  expect(session.message).toBe("Je programma is nog leeg. Klik of sleep eerst een paar blokken!");
  expect(session.running).toBe(false);
});

test("the program stays when the mission is opened again", () => {
  const first = fresh(2);
  first.addBlock("down");
  const again = new MissionSession(2);
  expect(again.workspace.program.map(node => node.type)).toEqual(["down"]);
});
