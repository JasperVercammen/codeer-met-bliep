import { test } from "vitest";
import assert from "node:assert/strict";
import "./storage.mjs";
import { analyticsAnswered, analyticsEnabled, recordEvent, recordMissionEvent, setAnalytics } from "../src/core/analytics.ts";

const sent = [];
globalThis.goatcounter = { count: e => sent.push(e) };

test("nothing is counted before anyone said yes", () => {
  assert.equal(analyticsAnswered(), false);
  recordEvent("missie-1/open");
  assert.deepEqual(sent, []);
});

test("a no is remembered and counts nothing", () => {
  setAnalytics(false);
  assert.equal(analyticsAnswered(), true);
  assert.equal(analyticsEnabled(), false);
  assert.equal(localStorage.getItem("bliep-tellen"), "nee");
  recordEvent("missie-1/open");
  assert.deepEqual(sent, []);
});

test("after a yes only the event itself is sent", () => {
  setAnalytics(true);
  assert.equal(localStorage.getItem("bliep-tellen"), "ja");
  recordEvent("missie-3/gelukt-3ster", "3. De bocht");
  assert.deepEqual(sent, [{ path: "missie-3/gelukt-3ster", title: "3. De bocht", event: true }]);
});

test("missions and dailies are named by number and difficulty", () => {
  sent.length = 0;
  recordMissionEvent({ id: "2" }, 2, "open");
  recordMissionEvent({ id: "daily-x-e", daily: "e", dailyName: 3 }, 100, "hint");
  assert.deepEqual(sent.map(e => [e.path, e.title]), [["missie-3/open", "3. De bocht"], ["dag-e/hint", "Dag Makkelijk"]]);
});
