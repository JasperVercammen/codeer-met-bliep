import { test, beforeEach } from "vitest";
import assert from "node:assert/strict";
import "./storage.mjs";
import { activePilot, addPilot, allPilots, isLoadedPilot, loadPilots, pilotsSnapshot, removePilot, setActivePilot, storageKey, updatePilot } from "../src/core/pilots.ts";

const clear = () => { for (let i = localStorage.length - 1; i >= 0; i--) localStorage.removeItem(localStorage.key(i)); };
beforeEach(() => { clear(); loadPilots(); });

test("a fresh device has no pilots", () => {
  assert.deepEqual(allPilots(), []);
  assert.equal(activePilot(), null);
});

test("a stored name and progress become the first pilot", () => {
  localStorage.setItem("bliep-naam", "Lotte");
  localStorage.setItem("bliep-v1", '{"0":3}');
  loadPilots();
  assert.equal(activePilot().name, "Lotte");
  assert.equal(storageKey("bliep-v1"), "bliep-v1");
  assert.equal(localStorage.getItem(storageKey("bliep-v1")), '{"0":3}');
});

test("progress without a name still becomes a pilot", () => {
  localStorage.setItem("bliep-v1", '{"0":1}');
  loadPilots();
  assert.equal(allPilots().length, 1);
  assert.equal(storageKey("bliep-v1"), "bliep-v1");
});

test("each new pilot gets their own progress", () => {
  const a = addPilot("Lotte", 0);
  const b = addPilot("Mats", 2);
  assert.equal(storageKey("bliep-v1", a.id), "bliep-v1");
  assert.notEqual(storageKey("bliep-v1", b.id), "bliep-v1");
  assert.equal(activePilot().id, b.id);
  setActivePilot(a.id);
  loadPilots();
  assert.equal(activePilot().name, "Lotte");
  assert.equal(allPilots()[1].robot, 2);
});

test("switching to a pilot whose progress is not loaded needs a fresh start", () => {
  const a = addPilot("Lotte", 0);
  loadPilots();
  const b = addPilot("Mats", 1);
  assert.equal(isLoadedPilot(a.id), true);
  assert.equal(isLoadedPilot(b.id), false);
});

test("removing a pilot only removes their own progress", () => {
  const a = addPilot("Lotte", 0);
  localStorage.setItem(storageKey("bliep-v1", a.id), '{"0":3}');
  const b = addPilot("Mats", 1);
  localStorage.setItem(storageKey("bliep-v1", b.id), '{"0":2}');
  removePilot(b.id);
  assert.equal(localStorage.getItem(storageKey("bliep-v1", b.id)), null);
  assert.equal(localStorage.getItem("bliep-v1"), '{"0":3}');
  assert.equal(activePilot().id, a.id);
});

test("progress keys stay with the loaded pilot until a fresh start", () => {
  addPilot("Lotte", 0);
  loadPilots();
  addPilot("Mats", 1);
  assert.equal(storageKey("bliep-v1"), "bliep-v1");
});

test("a missing active pilot falls back to the first pilot", () => {
  localStorage.setItem("bliep-piloten", JSON.stringify({ active: "weg", list: [{ id: "p0", name: "Lotte", robot: 0 }] }));
  loadPilots();
  assert.equal(activePilot().name, "Lotte");
  assert.equal(storageKey("bliep-v1"), "bliep-v1");
});

test("a broken pilot list is rebuilt from the stored progress", () => {
  addPilot("Lotte", 0);
  const b = addPilot("Mats", 1);
  localStorage.setItem("bliep-v1", '{"0":3}');
  localStorage.setItem(storageKey("bliep-v1", b.id), '{"0":1}');
  localStorage.setItem("bliep-piloten", "{kapot");
  loadPilots();
  assert.deepEqual(allPilots().map(p => p.id), ["p0", b.id]);
});

test("only seen lessons are enough to create the first pilot", () => {
  localStorage.setItem("bliep-uitleg", '["loop"]');
  loadPilots();
  assert.equal(allPilots().length, 1);
});

test("renaming the first pilot keeps the old name key in step", () => {
  localStorage.setItem("bliep-naam", "Lotte");
  loadPilots();
  updatePilot("p0", { name: "Lotje" });
  assert.equal(localStorage.getItem("bliep-naam"), "Lotje");
});

test("a pilot added in another tab survives a change here", () => {
  addPilot("Lotte", 0);
  loadPilots();
  const other = JSON.parse(localStorage.getItem("bliep-piloten"));
  other.list.push({ id: "pX", name: "Mats", robot: 1 });
  localStorage.setItem("bliep-piloten", JSON.stringify(other));
  updatePilot("p0", { robot: 3 });
  assert.deepEqual(allPilots().map(p => p.name), ["Lotte", "Mats"]);
});

test("a pilot that cannot be saved is not created", () => {
  const set = localStorage.setItem;
  localStorage.setItem = () => { throw new Error("vol"); };
  try { assert.equal(addPilot("Mats", 1), null); } finally { localStorage.setItem = set; }
  assert.deepEqual(allPilots(), []);
});

test("a pilot that cannot be saved is not kept", () => {
  addPilot("Lotte", 0);
  const before = pilotsSnapshot();
  const setItem = localStorage.setItem;
  localStorage.setItem = () => {
    throw new Error("full");
  };
  assert.equal(addPilot("Mats", 1), null);
  localStorage.setItem = setItem;
  assert.deepEqual(allPilots().map(pilot => pilot.name), ["Lotte"]);
  assert.notEqual(pilotsSnapshot(), before);
});

test("a pilot can be added without becoming active", () => {
  const first = addPilot("Lotte", 0);
  addPilot("Mats", 1, false);
  assert.equal(activePilot().id, first.id);
  assert.equal(allPilots().length, 2);
});
