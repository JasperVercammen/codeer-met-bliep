import { test } from "vitest";
import assert from "node:assert/strict";
import { countSpec } from "../src/universes/coding/defs.ts";
import { outcomeText } from "../src/app/coding/messages.ts";
import { simulate } from "../src/universes/coding/engine.ts";
import { dailyFor } from "../src/universes/coding/levels/daily.ts";
import { FIRST_DAILY, MISSIONS } from "../src/universes/coding/levels/index.ts";
import { PLANETS, missionName } from "../src/universes/coding/levels/text/index.ts";

const all = MISSIONS.map((L, i) => ({ L, i }));
const levels = all.filter(({ L }) => !L.daily);

const setsOf = L =>
  L.generateBoards ? Array.from({ length: 50 }, () => L.generateBoards()) : [L.boards || [L.board]];
const boardsOf = L => setsOf(L).flat();

for (const { L, i } of all) {
  test(`${L.id} ${missionName(L)}`, () => {
    assert.ok(L.solution, "level has a solution");
    const boards = boardsOf(L);
    const res = simulate(i, L.solution, L.magicSolution || [], boards);
    res.forEach((r, b) => assert.equal(r, "win", `board ${b + 1}: ${r}\n${boards[b].join("\n")}`));
    assert.equal(
      countSpec(L.solution) + countSpec(L.magicSolution || []),
      L.par,
      "solution uses best block count",
    );
    if (L.start)
      assert.ok(
        simulate(i, L.start, L.startMagic || [], boards).some(r => r !== "win"),
        "Speurneus start program fails",
      );
    for (const bad of L.mustFail || [])
      assert.ok(
        simulate(i, bad, [], boards).some(r => r !== "win"),
        `must fail: ${JSON.stringify(bad)}`,
      );
  });
}

test("planets have 10 missions each", () => {
  const per = PLANETS.map(w => levels.filter(({ L }) => L.planet === w).length);
  assert.deepEqual(per, Array(per.length).fill(10));
  assert.equal(per.length, 10);
});

test("daily challenges are solvable on many days", () => {
  for (let d = 1; d <= 28; d++) {
    const day = `2026-02-${String(d).padStart(2, "0")}`;
    for (const L of dailyFor(day)) {
      const res = simulate(FIRST_DAILY, L.solution, [], L.boards, L);
      res.forEach((r, b) => assert.equal(r, "win", `${day} ${L.daily} board ${b + 1}: ${r}`));
    }
  }
});

test("twin Blieps explain a locked door", () => {
  const i = MISSIONS.findIndex(L => L.id === "tw1");
  const [outcome] = simulate(i, [{ loop: 4, body: ["right"] }], [], [["R.A.B", ".....", "r...b"]]);
  assert.match(outcomeText(outcome), /deur zit op slot/);
});

test("every mission needs its own solution", () => {
  const seen = new Map();
  for (const { L } of levels) {
    const key = JSON.stringify([L.solution, L.magicSolution || []]);
    assert.ok(!seen.has(key), `${missionName(L)} has the same solution as ${seen.get(key)}`);
    seen.set(key, missionName(L));
  }
});

test("an earlier mission's solution never earns three stars on a later one", () => {
  const cost = L => countSpec(L.solution) + countSpec(L.magicSolution || []);
  for (let k = 0; k < levels.length; k++) {
    const { L, i } = levels[k];
    const earlier = levels
      .slice(0, k)
      .map(e => e.L)
      .filter(P => P.planet === L.planet && cost(P) <= L.par);
    for (const boards of setsOf(L))
      for (const P of earlier) {
        const res = simulate(i, P.solution, P.magicSolution || [], boards);
        assert.ok(
          res.some(r => r !== "win"),
          `${missionName(P)}'s solution also solves ${missionName(L)}\n${boards.map(b => b.join("\n")).join("\n\n")}`,
        );
      }
  }
});

test("the first Logica missions need 'niet' for three stars", () => {
  const D = ["right", "down", "up", "left"];
  const conds = D.flatMap(x => [
    { if: x },
    ...["and", "or"].flatMap(join => D.map(dir => ({ if: x, join, second: { dir } }))),
  ]);
  const progs = [];
  for (const c of conds)
    for (const a of D) {
      progs.push([{ until: [{ ...c, then: [a] }] }]);
      for (const b of D)
        progs.push(
          [{ until: [{ ...c, then: [a] }, b] }],
          [{ until: [b, { ...c, then: [a] }] }],
          [{ until: [{ ...c, then: [a, b] }] }],
          [b, { until: [{ ...c, then: [a] }] }],
        );
      for (const x of D) progs.push([{ until: [{ ...c, then: [{ if: x, then: [a] }] }] }]);
    }
  for (const a of D)
    for (const b of D) for (const c of D) progs.push([{ until: [a, b, c] }], [a, { until: [b, c] }]);
  for (const id of ["l1", "l2"]) {
    const i = MISSIONS.findIndex(L => L.id === id),
      boards = MISSIONS[i].boards;
    for (const p of progs)
      assert.ok(
        simulate(i, p, [], boards).some(r => r !== "win"),
        `${id}: ${JSON.stringify(p)}`,
      );
  }
}, 30000);
