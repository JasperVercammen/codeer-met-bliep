import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import "./storage.mjs";
import { active, addPlayer, isLoaded, key, loadPlayers, players, removePlayer, setActive } from "../js/players.js";

const clear = () => ["bliep-piloten", "bliep-naam", "bliep-v1", "bliep-laatste", "bliep-uitleg"].forEach(k => localStorage.removeItem(k));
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
