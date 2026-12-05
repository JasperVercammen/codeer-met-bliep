import { test, beforeEach } from "vitest";
import assert from "node:assert/strict";
import "./storage.mjs";
import { active, addPlayer, isLoaded, key, loadPlayers, players, removePlayer, setActive, updatePlayer } from "../src/core/players.ts";

const clear = () => { for (let i = localStorage.length - 1; i >= 0; i--) localStorage.removeItem(localStorage.key(i)); };
beforeEach(() => { clear(); loadPlayers(); });

test("a fresh device has no pilots", () => {
  assert.deepEqual(players(), []);
  assert.equal(active(), null);
});

test("an existing player becomes the first pilot and keeps their progress", () => {
  localStorage.setItem("bliep-naam", "Lotte");
  localStorage.setItem("bliep-v1", '{"0":3}');
  loadPlayers();
  assert.equal(active().name, "Lotte");
  assert.equal(key("bliep-v1"), "bliep-v1");
  assert.equal(localStorage.getItem(key("bliep-v1")), '{"0":3}');
});

test("progress without a name still becomes a pilot", () => {
  localStorage.setItem("bliep-v1", '{"0":1}');
  loadPlayers();
  assert.equal(players().length, 1);
  assert.equal(key("bliep-v1"), "bliep-v1");
});

test("each new pilot gets their own progress", () => {
  const a = addPlayer("Lotte", 0);
  const b = addPlayer("Mats", 2);
  assert.equal(key("bliep-v1", a.id), "bliep-v1");
  assert.notEqual(key("bliep-v1", b.id), "bliep-v1");
  assert.equal(active().id, b.id);
  setActive(a.id);
  loadPlayers();
  assert.equal(active().name, "Lotte");
  assert.equal(players()[1].robot, 2);
});

test("switching to a pilot whose progress is not loaded needs a fresh start", () => {
  const a = addPlayer("Lotte", 0);
  loadPlayers();
  const b = addPlayer("Mats", 1);
  assert.equal(isLoaded(a.id), true);
  assert.equal(isLoaded(b.id), false);
});

test("removing a pilot only removes their own progress", () => {
  const a = addPlayer("Lotte", 0);
  localStorage.setItem(key("bliep-v1", a.id), '{"0":3}');
  const b = addPlayer("Mats", 1);
  localStorage.setItem(key("bliep-v1", b.id), '{"0":2}');
  removePlayer(b.id);
  assert.equal(localStorage.getItem(key("bliep-v1", b.id)), null);
  assert.equal(localStorage.getItem("bliep-v1"), '{"0":3}');
  assert.equal(active().id, a.id);
});

test("progress keys stay with the loaded pilot until a fresh start", () => {
  addPlayer("Lotte", 0);
  loadPlayers();
  addPlayer("Mats", 1);
  assert.equal(key("bliep-v1"), "bliep-v1");
});

test("a missing active pilot falls back to the first pilot", () => {
  localStorage.setItem("bliep-piloten", JSON.stringify({ active: "weg", list: [{ id: "p0", name: "Lotte", robot: 0 }] }));
  loadPlayers();
  assert.equal(active().name, "Lotte");
  assert.equal(key("bliep-v1"), "bliep-v1");
});

test("a broken pilot list is rebuilt from the stored progress", () => {
  addPlayer("Lotte", 0);
  const b = addPlayer("Mats", 1);
  localStorage.setItem("bliep-v1", '{"0":3}');
  localStorage.setItem(key("bliep-v1", b.id), '{"0":1}');
  localStorage.setItem("bliep-piloten", "{kapot");
  loadPlayers();
  assert.deepEqual(players().map(p => p.id), ["p0", b.id]);
});

test("only seen lessons still count as an existing player", () => {
  localStorage.setItem("bliep-uitleg", '["loop"]');
  loadPlayers();
  assert.equal(players().length, 1);
});

test("renaming the first pilot keeps the old name key in step", () => {
  localStorage.setItem("bliep-naam", "Lotte");
  loadPlayers();
  updatePlayer("p0", { name: "Lotje" });
  assert.equal(localStorage.getItem("bliep-naam"), "Lotje");
});

test("a pilot added in another tab survives a change here", () => {
  addPlayer("Lotte", 0);
  loadPlayers();
  const other = JSON.parse(localStorage.getItem("bliep-piloten"));
  other.list.push({ id: "pX", name: "Mats", robot: 1 });
  localStorage.setItem("bliep-piloten", JSON.stringify(other));
  updatePlayer("p0", { robot: 3 });
  assert.deepEqual(players().map(p => p.name), ["Lotte", "Mats"]);
});

test("a pilot that cannot be saved is not created", () => {
  const set = localStorage.setItem;
  localStorage.setItem = () => { throw new Error("vol"); };
  try { assert.equal(addPlayer("Mats", 1), null); } finally { localStorage.setItem = set; }
  assert.deepEqual(players(), []);
});
