import { test } from "node:test";
import assert from "node:assert/strict";
import { G } from "./game.mjs";

const at = id => G.LEVELS.findIndex(L => L.id === id);

test("exact repeat count earns 3 stars", () => {
  assert.equal(G.starsFor(at("6"), [{ loop: 7, body: ["right"] }]), 3);
});

test("repeat count higher than needed loses a star", () => {
  assert.equal(G.starsFor(at("6"), [{ loop: 9, body: ["right"] }]), 2);
});

test("each herhaal-block needs its smallest working number", () => {
  assert.equal(G.starsFor(at("toren"), [{ loop: 8, body: ["down"] }]), 2);
  assert.equal(G.starsFor(at("8"), [{ loop: 5, body: ["right"] }, { loop: 6, body: ["down"] }]), 2);
});

test("extra blocks without a loose loop follow the block count", () => {
  assert.equal(G.starsFor(at("0"), ["right", "right", "right", "left", "right"]), 2);
});

test("a failing program earns no stars", () => {
  assert.equal(G.starsFor(at("6"), [{ loop: 5, body: ["right"] }]), 0);
});

for (const [i, L] of G.LEVELS.entries()) {
  if (L.daily) continue;
  const boards = L.gen ? Array.from({ length: 20 }, () => L.gen()).flat() : null;
  test(`${L.id} solution earns 3 stars`, () => assert.equal(G.starsFor(i, L.sol, L.fnSol || [], boards), 3));
}

test("daily challenge solutions earn 3 stars", () => {
  for (let d = 1; d <= 28; d++) {
    const day = `2026-02-${String(d).padStart(2, "0")}`;
    for (const L of G.dailyFor(day)) assert.equal(G.starsFor(G.FIRST_DAILY, L.sol, [], L.maps, L), 3, `${day} ${L.daily}`);
  }
});
