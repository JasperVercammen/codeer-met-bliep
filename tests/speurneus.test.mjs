import { test } from "vitest";
import assert from "node:assert/strict";
import { starsFor } from "../src/universes/coding/engine.ts";
import { MISSIONS } from "../src/universes/coding/levels/index.ts";
import { PLANETS } from "../src/universes/coding/levels/text/index.ts";
import { changesFor, fixPar, fromSpec } from "../src/universes/coding/program.ts";

const at = id => MISSIONS.findIndex(L => L.id === id);
const repairs = MISSIONS.map((L, i) => ({ L, i })).filter(({ L }) => L.start);

test("every planet has a Speurneus mission", () => assert.equal(repairs.length, PLANETS.length));

for (const { L } of repairs) {
  test(`${L.id} is fixed with a few changes`, () => {
    assert.equal(changesFor(L, fromSpec(L.start), fromSpec(L.startMagic || [])), 0);
    assert.ok(fixPar(L) >= 1 && fixPar(L) <= 2, `fix needs ${fixPar(L)} changes`);
  });
}

test("a loop count counts as one change", () => {
  assert.equal(
    changesFor(
      MISSIONS[at("bug2")],
      fromSpec([
        { loop: 4, body: ["right"] },
        { loop: 2, body: ["down"] },
      ]),
      [],
    ),
    1,
  );
});

test("changing more than needed loses a star", () => {
  assert.equal(starsFor(at("bug1"), ["down", "right", "right", "down", "right", "right"]), 2);
});

test("rebuilding from scratch earns one star", () => {
  assert.equal(starsFor(at("bug2"), ["right", "right", "right", "right", "down", "down"]), 1);
});

for (const { L, i } of repairs) {
  test(`${L.id} broken program earns no stars`, () =>
    assert.equal(starsFor(i, L.start, L.startMagic || []), 0));
}
