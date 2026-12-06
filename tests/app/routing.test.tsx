// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

vi.mock("../../src/app/canvas/space.js", () => ({
  space: () => ({
    camT: 0,
    vel: 0,
    shake: {},
    toD: (t: number) => t,
    fromD: (d: number) => d,
    hitAt: () => null,
    fly: (_: number, done: () => void) => done(),
  }),
  starfield: () => ({ stopped: false }),
}));

const PILOTS = JSON.stringify({ active: "p0", list: [{ id: "p0", name: "Lotte", robot: 0 }] });

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("bliep-tellen", "nee");
  vi.resetModules();
  // A context where every drawing call does nothing.
  const noop = () => {};
  HTMLCanvasElement.prototype.getContext = (() =>
    new Proxy({}, { get: (_, key) => (key === "measureText" ? () => ({ width: 0 }) : noop) })) as never;
});
afterEach(() => {
  cleanup();
  history.replaceState(null, "", "/");
});

async function app(url: string, state: unknown = null) {
  history.replaceState(state, "", url);
  const { App } = await import("../../src/app/App.tsx");
  return render(<App />);
}

const onMissionControl = () => !!document.querySelector(".m-brand");
const onStarMap = () => !!document.querySelector(".k-map");
const onMission = () => !!document.querySelector(".app header.top");
const onFinish = () => !!document.querySelector(".w-stars");
const onTitle = () => !!document.querySelector(".t-logo");

test("without a pilot every link opens the title screen", async () => {
  await app("/#/missie/0");
  expect(onTitle()).toBe(true);
  expect(location.hash).toBe("");
});

test("an unlocked mission opens straight from the address bar", async () => {
  localStorage.setItem("bliep-piloten", PILOTS);
  localStorage.setItem("bliep-v1", JSON.stringify({ "0": 3 }));
  await app("/#/missie/1");
  expect(onMission()).toBe(true);
  expect(location.hash).toBe("#/missie/1");
});

test("a locked mission opens the star map at that mission instead", async () => {
  localStorage.setItem("bliep-piloten", PILOTS);
  await app("/#/missie/5");
  expect(onMission()).toBe(false);
  expect(onStarMap()).toBe(true);
  expect(location.hash).toBe("#/sterrenkaart/5");
});

test("all planets open lets every mission open from the address bar", async () => {
  localStorage.setItem("bliep-piloten", PILOTS);
  localStorage.setItem("bliep-alles", "1");
  await app("/#/missie/5");
  expect(onMission()).toBe(true);
});

test("an unknown mission, or yesterday's daily mission, opens mission control", async () => {
  localStorage.setItem("bliep-piloten", PILOTS);
  await app("/#/missie/daily-2001-01-01-1");
  expect(onMissionControl()).toBe(true);
  expect(location.hash).toBe("#/basis");
});

test("other query parameters stay in the address bar", async () => {
  localStorage.setItem("bliep-piloten", PILOTS);
  await app("/?dag=2026-12-01#/basis");
  expect(onMissionControl()).toBe(true);
  expect(location.search).toBe("?dag=2026-12-01");
});

test("screens are history entries: back and forward move between them", async () => {
  localStorage.setItem("bliep-piloten", PILOTS);
  await app("/#/basis");
  fireEvent.click(screen.getByRole("button", { name: /Tekenblad/ }));
  expect(onMission()).toBe(true);
  expect(location.hash).toBe("#/tekenblad");
  act(() => history.back());
  await waitFor(() => expect(onMissionControl()).toBe(true));
  expect(location.hash).toBe("#/basis");
  act(() => history.forward());
  await waitFor(() => expect(onMission()).toBe(true));
});

test("the menu button in a mission steps back instead of adding an entry", async () => {
  localStorage.setItem("bliep-piloten", PILOTS);
  await app("/#/basis");
  const before = history.length;
  fireEvent.click(screen.getByRole("button", { name: /Tekenblad/ }));
  fireEvent.click(screen.getByRole("button", { name: "← Menu" }));
  await waitFor(() => expect(onMissionControl()).toBe(true));
  expect(location.hash).toBe("#/basis");
  expect(history.length).toBe(before + 1);
});

test("a finish screen reopens from its history entry, but not without a win", async () => {
  localStorage.setItem("bliep-piloten", PILOTS);
  localStorage.setItem("bliep-v1", JSON.stringify({ "0": 3 }));
  const finish = { index: 0, score: 3, blocks: 4, previous: 0, loose: false, changes: null, fixPar: null };
  await app("/#/gelukt/0", { bliep: true, from: "#/sterrenkaart/0", finish: { ...finish, missionId: "0" } });
  expect(onFinish()).toBe(true);
  cleanup();
  vi.resetModules();
  await app("/#/gelukt/1");
  expect(onFinish()).toBe(false);
  expect(onStarMap()).toBe(true);
  expect(location.hash).toBe("#/sterrenkaart/1");
});
