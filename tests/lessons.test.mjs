import { test } from "node:test";
import assert from "node:assert/strict";
import { G } from "./game.mjs";

const at = id => G.LEVELS.findIndex(L => L.id === id);

for (const l of G.LESSONS) {
  test(`uitleg ${l.id}: the demo wins on every board`, () => {
    G.lessonResults(l, "look").forEach((r, b) => assert.equal(r, "win", `board ${b + 1}: ${r}`));
  });
  test(`uitleg ${l.id}: only the right block solves the practice`, () => {
    l.try.choices.forEach((c, k) => {
      const res = G.lessonResults(l, "try", G.fillGap(l.try.spec, c));
      if (k === l.try.ok) res.forEach((r, b) => assert.equal(r, "win", `board ${b + 1}: ${r}`));
      else assert.ok(res.some(r => r !== "win"), `wrong choice ${JSON.stringify(c)} also wins`);
    });
  });
}

test("every block a level introduces has an uitleg", () => {
  G.LEVELS.forEach((L, i) => {
    for (const c of G.newBlocks(i)) assert.ok(G.lessonsFor(i).length, `${L.id} introduces ${c.name} without uitleg`);
  });
});

test("an uitleg shows once, on the level that introduces the block", () => {
  assert.deepEqual(G.lessonsFor(at("16")).map(l => l.id), ["als"]);
  assert.deepEqual(G.lessonsFor(at("l1")).map(l => l.id), ["niet", "enof"]);
  assert.deepEqual(G.lessonsFor(at("glij")), []);
  assert.deepEqual(G.pendingLessons(at("14")).map(l => l.id), ["tot"]);
  G.markSeen(G.lessonsFor(at("14")));
  assert.deepEqual(G.pendingLessons(at("14")), []);
  assert.deepEqual(JSON.parse(localStorage.getItem("bliep-uitleg")), ["tot"]);
});
