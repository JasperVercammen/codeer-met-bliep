import { test } from "node:test";
import assert from "node:assert/strict";
import { G } from "./game.mjs";

const all = G.LEVELS.map((L, i) => ({ L, i }));
const levels = all.filter(({ L }) => !L.daily);

const setsOf = L => (L.gen ? Array.from({ length: 50 }, () => L.gen()) : [L.maps || [L.map]]);
const boardsOf = L => setsOf(L).flat();

for (const { L, i } of all) {
  test(`${L.id} ${L.name}`, () => {
    assert.ok(L.sol, "level has a solution");
    const boards = boardsOf(L);
    const res = G.simulate(i, L.sol, L.fnSol || [], boards);
    res.forEach((r, b) => assert.equal(r, "win", `board ${b + 1}: ${r}\n${boards[b].join("\n")}`));
    assert.equal(G.countSpec(L.sol) + G.countSpec(L.fnSol || []), L.best, "solution uses best block count");
    if (L.start) assert.ok(G.simulate(i, L.start, L.startFn || [], boards).some(r => r !== "win"), "Speurneus start program fails");
    for (const bad of L.bad || []) assert.ok(G.simulate(i, bad, [], boards).some(r => r !== "win"), `must fail: ${JSON.stringify(bad)}`);
  });
}

test("planets have 10 missions each", () => {
  const per = Object.keys(G.WORLDS).map(w => levels.filter(({ L }) => L.w === +w).length);
  assert.deepEqual(per, Array(per.length).fill(10));
  assert.equal(per.length, 10);
});

test("daily challenges are solvable on many days", () => {
  for (let d = 1; d <= 28; d++) {
    const day = `2026-02-${String(d).padStart(2, "0")}`;
    for (const L of G.dailyFor(day)) {
      const res = G.simulate(G.FIRST_DAILY, L.sol, [], L.maps, L);
      res.forEach((r, b) => assert.equal(r, "win", `${day} ${L.daily} board ${b + 1}: ${r}`));
    }
  }
});

test("twin Blieps explain a locked door", () => {
  const i = G.LEVELS.findIndex(L => L.id === "tw1");
  const [msg] = G.simulate(i, [{ loop: 4, body: ["right"] }], [], [["R.A.B", ".....", "r...b"]]);
  assert.match(msg, /deur zit op slot/);
});

test("every mission needs its own solution", () => {
  const seen = new Map();
  for (const { L } of levels) {
    const key = JSON.stringify([L.sol, L.fnSol || []]);
    assert.ok(!seen.has(key), `${L.name} has the same solution as ${seen.get(key)}`);
    seen.set(key, L.name);
  }
});

test("an earlier mission's solution never earns three stars on a later one", () => {
  const cost = L => G.countSpec(L.sol) + G.countSpec(L.fnSol || []);
  for (let k = 0; k < levels.length; k++) {
    const { L, i } = levels[k];
    const earlier = levels.slice(0, k).map(e => e.L).filter(P => P.w === L.w && cost(P) <= L.best);
    for (const boards of setsOf(L))
      for (const P of earlier) {
        const res = G.simulate(i, P.sol, P.fnSol || [], boards);
        assert.ok(res.some(r => r !== "win"), `${P.name}'s solution also solves ${L.name}\n${boards.map(b => b.join("\n")).join("\n\n")}`);
      }
  }
});

test("the first Logica missions need 'niet' for three stars", () => {
  const D = ["right", "down", "up", "left"];
  const conds = D.flatMap(x => [{ if: x }, ...["en", "of"].flatMap(join => D.map(dir => ({ if: x, join, c2: { dir } })))]);
  const progs = [];
  for (const c of conds) for (const a of D) {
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
  for (const a of D) for (const b of D) for (const c of D) progs.push([{ until: [a, b, c] }], [a, { until: [b, c] }]);
  for (const id of ["l1", "l2"]) {
    const i = G.LEVELS.findIndex(L => L.id === id), boards = G.LEVELS[i].maps;
    for (const p of progs) assert.ok(G.simulate(i, p, [], boards).some(r => r !== "win"), `${id}: ${JSON.stringify(p)}`);
  }
});
