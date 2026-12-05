import { test } from "vitest";
import assert from "node:assert/strict";
import "./storage.mjs";
import { asked, counting, setCounting, tel, telMissie } from "../src/core/tellen.ts";

const sent = [];
globalThis.goatcounter = { count: e => sent.push(e) };

test("nothing is counted before anyone said yes", () => {
  assert.equal(asked(), false);
  tel("missie-1/open");
  assert.deepEqual(sent, []);
});

test("a no is remembered and counts nothing", () => {
  setCounting(false);
  assert.equal(asked(), true);
  assert.equal(counting(), false);
  assert.equal(localStorage.getItem("bliep-tellen"), "nee");
  tel("missie-1/open");
  assert.deepEqual(sent, []);
});

test("after a yes only the event itself is sent", () => {
  setCounting(true);
  assert.equal(localStorage.getItem("bliep-tellen"), "ja");
  tel("missie-3/gelukt-3ster", "3. De bocht");
  assert.deepEqual(sent, [{ path: "missie-3/gelukt-3ster", title: "3. De bocht", event: true }]);
});

test("missions and dailies are named by number and difficulty", () => {
  sent.length = 0;
  telMissie({ name: "De bocht" }, 2, "open");
  telMissie({ name: "Wandeling", daily: "e" }, 100, "hint");
  assert.deepEqual(sent.map(e => [e.path, e.title]), [["missie-3/open", "3. De bocht"], ["dag-e/hint", "Dag Makkelijk"]]);
});
