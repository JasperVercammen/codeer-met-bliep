import { test } from "node:test";
import assert from "node:assert/strict";
import { G } from "./game.mjs";

const at = id => G.LEVELS.findIndex(L => L.id === id);
const repairs = G.LEVELS.map((L, i) => ({ L, i })).filter(({ L }) => L.start);

test("every planet has a Speurneus mission", () => assert.equal(repairs.length, Object.keys(G.WORLDS).length));

for (const { L, i } of repairs) {
  test(`${L.id} is fixed with a few changes`, () => {
    assert.equal(G.changesFor(i, L.start, L.startFn || []), 0);
    assert.ok(G.fixBest(i) >= 1 && G.fixBest(i) <= 2, `fix needs ${G.fixBest(i)} changes`);
  });
}

test("a loop count counts as one change", () => {
  assert.equal(G.changesFor(at("bug2"), [{ loop: 4, body: ["right"] }, { loop: 2, body: ["down"] }]), 1);
});

test("changing more than needed loses a star", () => {
  assert.equal(G.starsFor(at("bug1"), ["down", "right", "right", "down", "right", "right"]), 2);
});

test("rebuilding from scratch earns one star", () => {
  assert.equal(G.starsFor(at("bug2"), ["right", "right", "right", "right", "down", "down"]), 1);
});

for (const { L, i } of repairs) {
  test(`${L.id} broken program earns no stars`, () => assert.equal(G.starsFor(i, L.start, L.startFn || []), 0));
}
