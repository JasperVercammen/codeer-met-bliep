import { test } from "vitest";
import assert from "node:assert/strict";
import { starsFor } from "../src/universes/coding/engine.ts";
import { LEVELS, WORLDS } from "../src/universes/coding/levels/index.ts";
import { changesFor, fixBest, fromSpec } from "../src/universes/coding/program.ts";

const at = id => LEVELS.findIndex(L => L.id === id);
const repairs = LEVELS.map((L, i) => ({ L, i })).filter(({ L }) => L.start);

test("every planet has a Speurneus mission", () => assert.equal(repairs.length, Object.keys(WORLDS).length));

for (const { L } of repairs) {
  test(`${L.id} is fixed with a few changes`, () => {
    assert.equal(changesFor(L, fromSpec(L.start), fromSpec(L.startFn || [])), 0);
    assert.ok(fixBest(L) >= 1 && fixBest(L) <= 2, `fix needs ${fixBest(L)} changes`);
  });
}

test("a loop count counts as one change", () => {
  assert.equal(changesFor(LEVELS[at("bug2")], fromSpec([{ loop: 4, body: ["right"] }, { loop: 2, body: ["down"] }]), []), 1);
});

test("changing more than needed loses a star", () => {
  assert.equal(starsFor(at("bug1"), ["down", "right", "right", "down", "right", "right"]), 2);
});

test("rebuilding from scratch earns one star", () => {
  assert.equal(starsFor(at("bug2"), ["right", "right", "right", "right", "down", "down"]), 1);
});

for (const { L, i } of repairs) {
  test(`${L.id} broken program earns no stars`, () => assert.equal(starsFor(i, L.start, L.startFn || []), 0));
}
