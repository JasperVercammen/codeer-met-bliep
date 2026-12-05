import { test } from "vitest";
import assert from "node:assert/strict";
import "./storage.mjs";
import { newBlocks } from "../src/universes/coding/features.ts";
import { LESSONS, fillGap, lessonResults, lessonsFor, markSeen, pendingLessons } from "../src/universes/coding/lessons.ts";
import { MISSIONS } from "../src/universes/coding/levels/index.ts";

const at = id => MISSIONS.findIndex(L => L.id === id);

for (const l of LESSONS) {
  test(`uitleg ${l.id}: the demo wins on every board`, () => {
    lessonResults(l, "look").forEach((r, b) => assert.equal(r, "win", `board ${b + 1}: ${r}`));
  });
  test(`uitleg ${l.id}: only the right block solves the practice`, () => {
    l.try.choices.forEach((c, k) => {
      const res = lessonResults(l, "try", fillGap(l.try.spec, c));
      if (k === l.try.ok) res.forEach((r, b) => assert.equal(r, "win", `board ${b + 1}: ${r}`));
      else assert.ok(res.some(r => r !== "win"), `wrong choice ${JSON.stringify(c)} also wins`);
    });
  });
}

test("every block a level introduces has an uitleg", () => {
  MISSIONS.forEach((L, i) => {
    for (const c of newBlocks(i)) assert.ok(lessonsFor(i).length, `${L.id} introduces ${c.name} without uitleg`);
  });
});

test("an uitleg shows once, on the level that introduces the block", () => {
  assert.deepEqual(lessonsFor(at("16")).map(l => l.id), ["als"]);
  assert.deepEqual(lessonsFor(at("l1")).map(l => l.id), ["niet", "enof"]);
  assert.deepEqual(lessonsFor(at("glij")), []);
  assert.deepEqual(pendingLessons(at("14")).map(l => l.id), ["tot"]);
  markSeen(lessonsFor(at("14")));
  assert.deepEqual(pendingLessons(at("14")), []);
  assert.deepEqual(JSON.parse(localStorage.getItem("bliep-uitleg")), ["tot"]);
});
