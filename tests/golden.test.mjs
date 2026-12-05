import { test } from "vitest";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { DIR_ORDER } from "../src/universes/coding/defs.ts";
import { botAt, runHeadless, world } from "../src/universes/coding/engine.ts";
import { dailyFor, mulberry32 } from "../src/universes/coding/levels/daily.ts";
import { FIRST_DAILY, MISSIONS } from "../src/universes/coding/levels/index.ts";
import { fromSpec } from "../src/universes/coding/program.ts";
import { outcomeText } from "../src/app/coding/messages.ts";

const FIXTURE = new URL("./golden.json", import.meta.url);
const GEN_SETS = 3;
const DAYS = Array.from({ length: 28 }, (_, d) => `2026-02-${String(d + 1).padStart(2, "0")}`);

const seedOf = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

function seeded(seed, fn) {
  const random = Math.random;
  Math.random = mulberry32(seed);
  try {
    return fn();
  } finally {
    Math.random = random;
  }
}

const FAIL_LABEL = { edge: "rand", rock: "rots", otherBliep: "bliep", buttonDoor: "knopdeur", gate: "poort", door: "deur" };

const pose = b => `${b.x},${b.y} ${DIR_ORDER[b.dir]}`;

function snap(value) {
  const what = !value ? "start" : value.result ? value.step.node.type : `check ${value.step.node.type}`;
  const where = world.bots ? world.bots.map((_, i) => pose(botAt(i))).join(" | ") + ` @${world.activeBot + 1}` : pose(world);
  const parts = [what, where];
  if (world.stars.length) parts.push(`stars ${world.collected.size}/${world.stars.length}`);
  if (world.heldKeys.a || world.heldKeys.c) parts.push(`keys a${world.heldKeys.a} c${world.heldKeys.c}`);
  if (world.counter) parts.push(`v${world.counter}`);
  if (world.buttonPressed) parts.push("pressed");
  if (value?.result && !value.result.ok) parts.push(`fail ${FAIL_LABEL[value.result.why]}`);
  return parts.join(" ");
}

function trace(i, spec, fnSpec, boards, lv) {
  const steps = boards.map(() => []);
  const outcomes = runHeadless(i, fromSpec(spec), fromSpec(fnSpec), boards, lv, (value, b) => steps[b].push(snap(value)));
  return boards.map((board, b) => ({ board, outcome: outcomeText(outcomes[b]), steps: steps[b] }));
}

const boardsOf = L =>
  L.generateBoards ? seeded(seedOf(L.id), () => Array.from({ length: GEN_SETS }, () => L.generateBoards()).flat()) : L.boards || [L.board];

function runsOf(L, i, lv = null) {
  const boards = boardsOf(L);
  const runs = { sol: trace(i, L.solution, L.magicSolution || [], boards, lv) };
  if (L.start) runs.start = trace(i, L.start, L.startMagic || [], boards, lv);
  (L.mustFail || []).forEach((bad, k) => (runs[`bad${k + 1}`] = trace(i, bad, [], boards, lv)));
  return runs;
}

const actual = {};
MISSIONS.forEach((L, i) => {
  if (!L.daily) actual[L.id] = runsOf(L, i);
});
for (const day of DAYS) for (const L of dailyFor(day)) actual[L.id] = runsOf(L, FIRST_DAILY, L);

if (process.env.UPDATE_GOLDEN === "1") writeFileSync(FIXTURE, JSON.stringify(actual, null, 1) + "\n");
const expected = existsSync(FIXTURE) ? JSON.parse(readFileSync(FIXTURE, "utf8")) : null;

test("golden traces cover the same missions", () => {
  assert.ok(expected, "tests/golden.json is missing: run npm run golden");
  assert.deepStrictEqual(Object.keys(actual), Object.keys(expected));
});

for (const id of Object.keys(actual)) {
  test(`golden trace ${id}`, () => {
    assert.deepStrictEqual(actual[id], expected?.[id]);
  });
}
