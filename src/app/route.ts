import { currentSettings } from "../core/settings.ts";
import { activePilot } from "../core/pilots.ts";
import { FIRST_DAILY, MISSIONS } from "../universes/coding/levels/index.ts";
import { currentMission, isUnlocked, readLastMission, readProgress } from "../universes/coding/progress.ts";
import { prototypeRequested } from "./prototype-rekenen/requested.ts";
import type { WinInfo } from "./coding/session.ts";

/**
 * The screens of the app and how they appear in the address bar. The route lives in the hash
 * (`#/missie/bug1`) because GitHub Pages serves only `index.html`, so a path like `/missie/bug1`
 * would be a 404 on reload.
 *
 * - `#/` or no hash: title
 * - `#/basis`: mission control
 * - `#/sterrenkaart` or `#/sterrenkaart/<missionId>`: star map, at that mission
 * - `#/missie/<missionId>`: a mission (only when it is unlocked)
 * - `#/tekenblad`: the drawing board
 * - `#/gelukt/<missionId>`: the finish screen; its score lives in `history.state`
 * - `?proto…`: the maths prototype, which keeps its own query parameters
 */
export type Screen =
  | { name: "title"; launching: boolean }
  | { name: "missionControl" }
  | { name: "starMap"; start: number; flyTo?: number }
  | { name: "mission"; index: number | null; visit: number }
  | { name: "finish"; info: WinInfo }
  | { name: "prototype" };

/** What `history.state` holds for our entries. A `Mission` is not cloneable, so only its id is kept. */
interface EntryState {
  bliep: true;
  /** The query and hash of the entry this one was pushed from, so an in-app back button can go back instead. */
  from: string | null;
  finish?: Omit<WinInfo, "mission"> & { missionId: string };
}

const pilotId = () => activePilot()?.id ?? null;

const indexOf = (id: string) => MISSIONS.findIndex(mission => mission.id === id);

export function hashOf(screen: Screen): string {
  switch (screen.name) {
    case "title":
      return "";
    case "missionControl":
      return "#/basis";
    case "starMap":
      return `#/sterrenkaart/${encodeURIComponent(MISSIONS[screen.flyTo ?? screen.start].id)}`;
    case "mission":
      return screen.index === null
        ? "#/tekenblad"
        : `#/missie/${encodeURIComponent(MISSIONS[screen.index].id)}`;
    case "finish":
      return `#/gelukt/${encodeURIComponent(screen.info.mission.id)}`;
    case "prototype":
      return "";
  }
}

/** The query and hash of a screen: the URL without the path. */
function placeOf(screen: Screen) {
  if (screen.name === "prototype") return location.search;
  // Leaving the prototype drops its parameters; everything else (like `?dag=`) stays.
  const params = new URLSearchParams(location.search);
  for (const key of ["proto", "missie", "variant"]) params.delete(key);
  const search = params.size ? `?${params}` : "";
  return search + hashOf(screen);
}

const here = () => location.search + location.hash;

function currentStart() {
  const id = pilotId();
  return currentMission(readProgress(id), readLastMission(id), currentSettings().allOpen);
}

/**
 * Makes a screen safe to show: missions must exist and be unlocked, a finish screen needs a won
 * mission, and nothing but the title opens without a pilot. Anything else falls back to the
 * nearest screen that does make sense.
 */
export function resolve(screen: Screen): Screen {
  if (screen.name === "title" || screen.name === "prototype") return screen;
  if (!activePilot()) return { name: "title", launching: false };
  const progress = readProgress(pilotId());
  const { allOpen } = currentSettings();
  const valid = (index: number | null | undefined) =>
    typeof index === "number" && Number.isInteger(index) && index >= 0 && index < MISSIONS.length;

  if (screen.name === "starMap") {
    const start = valid(screen.start) && screen.start < FIRST_DAILY ? screen.start : currentStart();
    const flyTo = valid(screen.flyTo) && screen.flyTo! < FIRST_DAILY ? screen.flyTo : undefined;
    return { ...screen, start, flyTo };
  }
  if (screen.name === "mission") {
    if (screen.index === null) return screen;
    if (!valid(screen.index)) return { name: "missionControl" };
    if (!isUnlocked(progress, screen.index, allOpen))
      return { name: "starMap", start: MISSIONS[screen.index].daily ? currentStart() : screen.index };
    return screen;
  }
  if (screen.name === "finish") {
    const { index, mission } = screen.info;
    if (!valid(index) || MISSIONS[index] !== mission || !progress[mission.id])
      return valid(index) && !MISSIONS[index].daily
        ? { name: "starMap", start: index }
        : { name: "missionControl" };
    return screen;
  }
  return screen;
}

/** Reads the screen from the address bar (and, for the finish screen, from `history.state`). */
export function readScreen(): Screen {
  if (prototypeRequested()) return { name: "prototype" };
  const [, page = "", rawId = ""] = location.hash.split("/");
  let id = "";
  try {
    id = decodeURIComponent(rawId);
  } catch {}
  const index = id ? indexOf(id) : -1;
  const visit = Date.now();
  switch (page) {
    case "basis":
      return resolve({ name: "missionControl" });
    case "sterrenkaart":
      return resolve({ name: "starMap", start: index >= 0 ? index : -1 });
    case "tekenblad":
      return resolve({ name: "mission", index: null, visit });
    case "missie":
      return resolve({ name: "mission", index, visit });
    case "gelukt": {
      const saved = (history.state as EntryState | null)?.finish;
      if (saved && saved.missionId === id && index >= 0) {
        const { missionId: _, ...rest } = saved;
        return resolve({ name: "finish", info: { ...rest, mission: MISSIONS[index] } });
      }
      return resolve({ name: "finish", info: { index, mission: MISSIONS[index] } as WinInfo });
    }
    default:
      return { name: "title", launching: false };
  }
}

function stateOf(screen: Screen, from: string | null): EntryState {
  const state: EntryState = { bliep: true, from };
  if (screen.name === "finish") {
    const { mission, ...rest } = screen.info;
    state.finish = { ...rest, missionId: mission.id };
  }
  return state;
}

/** Puts a screen in the address bar: a new history entry, or in place of the current one. */
export function writeScreen(screen: Screen, mode: "push" | "replace") {
  const place = placeOf(screen);
  const url = location.pathname + place;
  if (mode === "push" && place !== here()) history.pushState(stateOf(screen, here()), "", url);
  else {
    const from = (history.state as EntryState | null)?.from ?? null;
    history.replaceState(stateOf(screen, from), "", url);
  }
}

/**
 * True when `screen` is the entry the current one was pushed from, so a back button in the app
 * can step back through history instead of piling up new entries.
 */
export function cameFrom(screen: Screen) {
  const state = history.state as EntryState | null;
  return (
    !!state?.bliep && state.from !== null && screen.name !== "prototype" && state.from === placeOf(screen)
  );
}
