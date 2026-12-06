import { beforeEach, test } from "vitest";
import assert from "node:assert/strict";
import "./storage.mjs";
import {
  PLANETS,
  SKILL_NAMES,
  cargoTask,
  fuelTask,
  houseTask,
  lineTask,
  lineView,
  missionsOf,
  planetOpen,
  skillAllowed,
  sumFor,
  supports,
} from "../src/app/prototype-rekenen/mathModel.ts";
import {
  currentPlanet,
  readMathConfig,
  readMathStars,
  recordMathStars,
  saveMathConfig,
  slotUnlocked,
  totalMathStars,
  writeLastPlanet,
} from "../src/app/prototype-rekenen/mathProgress.ts";

const SKILLS = Object.keys(SKILL_NAMES);
const RUNS = 150;

const configs = [];
for (const upTo of [10, 20, 100])
  for (const [plus, minus] of [
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ])
    for (const [times, divide, tables] of [
      [true, true, [2, 5, 10]],
      [true, false, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]],
      [false, true, [7]],
      [false, false, []],
    ])
      configs.push({ upTo, plus, minus, times, divide, tables });

/** Evaluates one side of a sum such as `12 − 5` or `3 × 4` (no brackets, left to right). */
function side(text) {
  const tokens = text.trim().split(/\s+/);
  let value = Number(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2) {
    const n = Number(tokens[i + 1]);
    const op = tokens[i];
    value = op === "+" ? value + n : op === "−" ? value - n : op === "×" ? value * n : value / n;
  }
  return value;
}

const numbers = text => (text.match(/\d+/g) || []).map(Number);

function checkSum(sum, skill, c, label) {
  assert.equal((sum.text.match(/\?/g) || []).length, 1, `${label}: one blank in ${sum.text}`);
  assert.ok(Number.isInteger(sum.answer) && sum.answer >= 0, `${label}: answer of ${sum.text}`);
  const [left, right] = sum.text.replace("?", String(sum.answer)).split("=");
  assert.equal(side(left), side(right), `${label}: ${sum.text} with ${sum.answer}`);
  const all = [...numbers(sum.text), sum.answer];
  const limit = { count10: 10, split10: 10, addsub10: 10, bridge20: 20, split20: 20 }[skill];
  if (limit) assert.ok(Math.max(...all) <= limit, `${label}: ${sum.text} stays up to ${limit}`);
  if (skill === "bridge100" || skill === "tens100")
    assert.ok(Math.max(...all) < 100, `${label}: ${sum.text} stays under 100`);
  if (skill === "times") {
    const [a, b] = numbers(sum.text);
    assert.ok(c.tables.includes(b), `${label}: ${sum.text} uses a chosen table`);
    assert.ok(a >= 1 && a <= 10);
  }
  if (skill === "divide") {
    const [, b] = numbers(sum.text);
    assert.ok(c.tables.includes(b), `${label}: ${sum.text} divides by a chosen table`);
  }
  const addsub = !["times", "divide"].includes(skill);
  if (addsub && !c.minus) assert.ok(!sum.text.includes("−"), `${label}: no minus in ${sum.text}`);
  if (addsub && !c.plus && c.minus)
    assert.ok(!sum.text.includes("+"), `${label}: no plus in ${sum.text}`);
}

test("every sum is right, and follows the numbers, operations and tables a child knows", () => {
  for (const c of configs)
    for (const skill of SKILLS.filter(s => skillAllowed(s, c)))
      for (let i = 0; i < RUNS; i++) checkSum(sumFor(skill, c), skill, c, `${skill} ${JSON.stringify(c)}`);
});

test("tens are written as a sum, or as a difference when only − is on", () => {
  const base = { upTo: 100, times: false, divide: false, tables: [] };
  for (let i = 0; i < RUNS; i++) {
    assert.match(sumFor("tens100", { ...base, plus: false, minus: true }).text, /^\d+ − \d+ = \?$/);
    assert.match(sumFor("tens100", { ...base, plus: true, minus: false }).text, /^\d+ \+ \d+ = \?$/);
  }
});

test("planets open and close with the settings", () => {
  const nothing = { upTo: 10, plus: false, minus: false, times: false, divide: false, tables: [2] };
  assert.deepEqual(
    PLANETS.filter(p => planetOpen(p, nothing)).map(p => p.nr),
    [],
  );
  const small = { ...nothing, plus: true };
  assert.deepEqual(
    PLANETS.filter(p => planetOpen(p, small)).map(p => p.nr),
    [1, 2, 3, 10],
  );
  const tablesOnly = { ...nothing, times: true, divide: true };
  assert.deepEqual(
    PLANETS.filter(p => planetOpen(p, tablesOnly)).map(p => p.nr),
    [8, 9, 10],
  );
  assert.equal(planetOpen(PLANETS[7], { ...tablesOnly, tables: [] }), false);
});

function checkTask(game, skill, c, label) {
  if (game === "fuel") {
    const t = fuelTask(skill);
    assert.ok(t.target <= 10 && t.have >= 1 && t.have < t.target, `${label}: ${JSON.stringify(t)}`);
  }
  if (game === "line") {
    const t = lineTask(skill, c);
    const answer = t.from + t.by;
    assert.ok(t.by !== 0 && t.from >= 0 && answer >= 0 && Math.max(t.from, answer) <= c.upTo, label);
    if (!c.minus) assert.ok(t.by > 0, `${label}: only plus`);
    if (!c.plus) assert.ok(t.by < 0, `${label}: only minus`);
    const { lo, span } = lineView(t, c.upTo);
    assert.ok(lo >= 0 && lo <= Math.min(t.from, answer) && lo + span >= Math.max(t.from, answer), label);
    if (Math.max(t.from, answer) <= 10) assert.equal(span, 10, `${label}: 0 to 10 fits on a short line`);
  }
  if (game === "house") {
    const t = houseTask(skill);
    assert.equal(t.rows.length, 3, label);
    for (const [a, b] of t.rows) {
      const known = a ?? b;
      assert.ok((a === null) !== (b === null), label);
      assert.ok(t.roof - known >= 0 && t.roof - known <= 10, `${label}: the keypad has the answer`);
    }
  }
  if (game === "cargo") {
    const t = cargoTask(skill, c);
    const expected = t.mode === "divide" ? t.cols : t.rows * t.cols + t.loose;
    assert.equal(t.answer, expected, label);
    assert.ok(t.answer < 1000, `${label}: fits the keypad`);
    if (t.mode !== "tens") assert.ok(c.tables.includes(t.mode === "times" ? t.cols : t.rows), label);
  }
}

test("all 100 missions of every open planet can be played with any settings", () => {
  for (const c of configs)
    for (const planet of PLANETS.filter(p => planetOpen(p, c))) {
      const missions = missionsOf(planet, c);
      assert.equal(missions.length, 10);
      missions.forEach((m, i) => {
        const label = `planet ${planet.nr} mission ${m.slot} ${JSON.stringify(c)}`;
        assert.equal(m.slot, i + 1);
        assert.ok(m.skills.length > 0, label);
        for (const skill of m.skills) {
          assert.ok(skillAllowed(skill, c), `${label}: ${skill} is switched on`);
          assert.ok(supports(m.game, skill), `${label}: ${m.game} can show ${skill}`);
          for (let k = 0; k < 20; k++) checkTask(m.game, skill, c, label);
        }
        if (m.game === "meteor") assert.ok(m.seconds || m.goal, `${label}: a meteor round ends`);
        else assert.ok(m.count > 0, `${label}: has tasks`);
      });
    }
});

beforeEach(() => {
  while (localStorage.length) localStorage.removeItem(localStorage.key(0));
});

test("maths stars keep the best score per pilot and open the next mission", () => {
  assert.equal(recordMathStars("p0", 3, 1, 2), 0);
  assert.equal(recordMathStars("p0", 3, 1, 1), 2);
  assert.equal(recordMathStars("pb", 3, 1, 3), 0);
  assert.deepEqual(readMathStars("p0"), { "3-1": 2 });
  assert.deepEqual(JSON.parse(localStorage.getItem("bliep-reken~pb")), { "3-1": 3 });
  const stars = readMathStars("p0");
  assert.equal(totalMathStars(stars), 2);
  assert.equal(slotUnlocked(stars, 3, 1, false), true);
  assert.equal(slotUnlocked(stars, 3, 2, false), true);
  assert.equal(slotUnlocked(stars, 3, 3, false), false);
  assert.equal(slotUnlocked(stars, 3, 3, true), true);
  assert.equal(slotUnlocked(stars, 4, 1, false), true);
});

test("maths settings are saved per pilot and cleaned when read", () => {
  const c = { upTo: 100, plus: false, minus: true, times: true, divide: false, tables: [3, 4] };
  saveMathConfig("pb", c);
  assert.deepEqual(readMathConfig("pb"), c);
  assert.equal(readMathConfig("p0").upTo, 20);
  localStorage.setItem("bliep-reken-kent", JSON.stringify({ upTo: 50, plus: "yes", tables: [12, 3, 3, 0, 1] }));
  const read = readMathConfig("p0");
  assert.equal(read.upTo, 20);
  assert.equal(read.plus, true);
  assert.deepEqual(read.tables, [1, 3]);
  localStorage.setItem("bliep-reken-kent", "{broken");
  assert.equal(readMathConfig("p0").upTo, 20);
});

test("Bliep waits on the last planet played, else the first open one not finished", () => {
  const c = { upTo: 20, plus: true, minus: true, times: false, divide: false, tables: [] };
  assert.equal(currentPlanet("p0", {}, c).nr, 1);
  const planetOneDone = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`1-${i + 1}`, 3]));
  assert.equal(currentPlanet("p0", planetOneDone, c).nr, 2);
  writeLastPlanet("p0", 4);
  assert.equal(currentPlanet("p0", {}, c).nr, 4);
  writeLastPlanet("p0", 8);
  assert.equal(currentPlanet("p0", {}, c).nr, 1, "a planet that is switched off is skipped");
});
