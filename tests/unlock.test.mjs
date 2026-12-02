import { test } from "node:test";
import assert from "node:assert/strict";
import { newBlocks } from "../js/features.js";
import { LEVELS } from "../js/levels/index.js";

const names = id => newBlocks(LEVELS.findIndex(L => L.id === id)).map(c => c.name);

test("a level unlocks the blocks no earlier level had", () => {
  assert.deepEqual(names("6"), ["herhaal"]);
  assert.deepEqual(names("d1"), ["vooruit", "draai links", "draai rechts"]);
});

test("levels with only known blocks unlock nothing", () => {
  assert.deepEqual(names("0"), []);
  assert.deepEqual(names("7"), []);
  assert.deepEqual(names("k1"), []);
});
