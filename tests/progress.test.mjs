import { test } from "vitest";
import assert from "node:assert/strict";
import "./storage.mjs";
import { rankOf, rankPercent } from "../src/core/ranks.ts";
import { FIRST_DAILY, MISSIONS } from "../src/universes/coding/levels/index.ts";
import {
  currentMission,
  isUnlocked,
  planets,
  readProgress,
  recordStars,
  streak,
  thisWeek,
  totalStars,
} from "../src/universes/coding/progress.ts";

const id = i => MISSIONS[i].id;

test("missions open one after another, all with the secret code", () => {
  const progress = { [id(0)]: 2 };
  assert.equal(isUnlocked(progress, 1, false), true);
  assert.equal(isUnlocked(progress, 2, false), false);
  assert.equal(isUnlocked(progress, 2, true), true);
  assert.equal(isUnlocked({}, FIRST_DAILY, false), true);
});

test("the current mission is the one after the last played", () => {
  const progress = { [id(0)]: 3, [id(1)]: 1 };
  assert.equal(currentMission(progress, 0, false), 1);
  assert.equal(currentMission(progress, null, false), 2);
  assert.equal(currentMission({}, null, false), 0);
});

test("only regular missions count towards the rank", () => {
  const progress = { [id(0)]: 3, [id(1)]: 2, "daily-2026-02-03-e": 3 };
  assert.equal(totalStars(progress), 5);
  assert.deepEqual(rankOf(5), { index: 0, name: "Ruimtecadet", from: 0, to: 10 });
  assert.equal(rankPercent(5, rankOf(5)), 50);
  assert.equal(rankOf(300).name, "Melkweglegende");
  assert.equal(rankPercent(300, rankOf(300)), 100);
});

test("the streak counts days in a row with a daily mission", () => {
  const progress = { "daily-2026-02-01-e": 1, "daily-2026-02-02-m": 2, "daily-2026-02-03-h": 3 };
  assert.equal(streak(progress, "2026-02-03"), 3);
  assert.equal(streak(progress, "2026-02-04"), 3);
  assert.equal(streak(progress, "2026-02-05"), 0);
});

test("the week strip starts on Monday", () => {
  const week = thisWeek({ "daily-2026-02-02-e": 1 }, "2026-02-04");
  assert.deepEqual(
    week.map(d => [d.label, d.played, d.today, d.future]),
    [
      ["m", true, false, false],
      ["d", false, false, false],
      ["w", false, true, false],
      ["d", false, false, true],
      ["v", false, false, true],
      ["z", false, false, true],
      ["z", false, false, true],
    ],
  );
});

test("every planet has ten missions", () => {
  assert.equal(planets().length, 10);
  planets().forEach(p => assert.equal(p.missions.length, 10, p.name));
});

test("a mission keeps its best score", () => {
  assert.equal(recordStars("best", id(0), 2), 0);
  assert.equal(recordStars("best", id(0), 1), 2);
  assert.equal(readProgress("best")[id(0)], 2);
  recordStars("best", id(0), 3);
  assert.equal(readProgress("best")[id(0)], 3);
});
