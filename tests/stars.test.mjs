import { test } from "vitest";
import assert from "node:assert/strict";
import { starsFor } from "../src/universes/coding/engine.ts";
import { dailyFor } from "../src/universes/coding/levels/daily.ts";
import { FIRST_DAILY, MISSIONS } from "../src/universes/coding/levels/index.ts";

const at = id => MISSIONS.findIndex(L => L.id === id);

test("exact repeat count earns 3 stars", () => {
  assert.equal(starsFor(at("6"), [{ loop: 7, body: ["right"] }]), 3);
});

test("repeat count higher than needed loses a star", () => {
  assert.equal(starsFor(at("6"), [{ loop: 9, body: ["right"] }]), 2);
});

test("each herhaal-block needs its smallest working number", () => {
  assert.equal(starsFor(at("toren"), [{ loop: 8, body: ["down"] }]), 2);
  assert.equal(starsFor(at("8"), [{ loop: 5, body: ["right"] }, { loop: 6, body: ["down"] }]), 2);
});

test("extra blocks without a loose loop follow the block count", () => {
  assert.equal(starsFor(at("0"), ["right", "right", "right", "left", "right"]), 2);
});

test("a failing program earns no stars", () => {
  assert.equal(starsFor(at("6"), [{ loop: 5, body: ["right"] }]), 0);
});

for (const [i, L] of MISSIONS.entries()) {
  if (L.daily) continue;
  const boards = L.generateBoards ? Array.from({ length: 20 }, () => L.generateBoards()).flat() : null;
  test(`${L.id} solution earns 3 stars`, () => assert.equal(starsFor(i, L.solution, L.magicSolution || [], boards), 3));
}

test("daily challenge solutions earn 3 stars", () => {
  for (let d = 1; d <= 28; d++) {
    const day = `2026-02-${String(d).padStart(2, "0")}`;
    for (const L of dailyFor(day)) assert.equal(starsFor(FIRST_DAILY, L.solution, [], L.boards, L), 3, `${day} ${L.daily}`);
  }
});
