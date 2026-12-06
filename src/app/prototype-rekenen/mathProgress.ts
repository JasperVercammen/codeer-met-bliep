import { storageKey } from "../../core/pilots.ts";
import { readItem, writeItem } from "../../core/store.ts";
import {
  DEFAULT_CONFIG,
  MISSIONS_PER_PLANET,
  PLANETS,
  planetOpen,
  type MathConfig,
  type MathPlanet,
} from "./mathModel.ts";

export const MATH_STARS_KEY = "bliep-reken";
export const MATH_CONFIG_KEY = "bliep-reken-kent";
export const MATH_LAST_KEY = "bliep-reken-laatste";

/** Best stars per mission, keyed `planet-slot`. */
export type MathStars = Record<string, number>;

export const missionKey = (planet: number, slot: number) => `${planet}-${slot}`;

function readJson<T>(key: string): T | null {
  try {
    return JSON.parse(readItem(key) || "null");
  } catch {
    return null;
  }
}

export function readMathStars(pilotId: string | null): MathStars {
  const stored = readJson<MathStars>(storageKey(MATH_STARS_KEY, pilotId));
  return stored && typeof stored === "object" ? stored : {};
}

export function recordMathStars(pilotId: string | null, planet: number, slot: number, stars: number) {
  const all = readMathStars(pilotId);
  const key = missionKey(planet, slot);
  const previous = all[key] || 0;
  if (stars > previous)
    writeItem(storageKey(MATH_STARS_KEY, pilotId), JSON.stringify({ ...all, [key]: stars }));
  return previous;
}

const UP_TO = [10, 20, 100];

export function readMathConfig(pilotId: string | null): MathConfig {
  const stored = readJson<Partial<MathConfig>>(storageKey(MATH_CONFIG_KEY, pilotId));
  if (!stored || typeof stored !== "object") return DEFAULT_CONFIG;
  const flag = (key: "plus" | "minus" | "times" | "divide") =>
    typeof stored[key] === "boolean" ? stored[key] : DEFAULT_CONFIG[key];
  return {
    upTo: UP_TO.includes(stored.upTo as number) ? (stored.upTo as MathConfig["upTo"]) : DEFAULT_CONFIG.upTo,
    plus: flag("plus"),
    minus: flag("minus"),
    times: flag("times"),
    divide: flag("divide"),
    tables: Array.isArray(stored.tables)
      ? [...new Set(stored.tables.filter(t => Number.isInteger(t) && t >= 1 && t <= 10))].sort(
          (a, b) => a - b,
        )
      : DEFAULT_CONFIG.tables,
  };
}

export function saveMathConfig(pilotId: string | null, config: MathConfig) {
  writeItem(storageKey(MATH_CONFIG_KEY, pilotId), JSON.stringify(config));
}

export function writeLastPlanet(pilotId: string | null, planet: number) {
  writeItem(storageKey(MATH_LAST_KEY, pilotId), String(planet));
}

export const slotStars = (stars: MathStars, planet: number, slot: number) =>
  stars[missionKey(planet, slot)] || 0;

/** A mission opens once the one before it on the same planet has a star. Every open planet starts open. */
export const slotUnlocked = (stars: MathStars, planet: number, slot: number, allOpen: boolean) =>
  allOpen || slot === 1 || slotStars(stars, planet, slot - 1) > 0;

export const planetDone = (stars: MathStars, planet: number) =>
  Array.from({ length: MISSIONS_PER_PLANET }, (_, i) => slotStars(stars, planet, i + 1)).filter(Boolean)
    .length;

export const totalMathStars = (stars: MathStars) =>
  Object.values(stars).reduce((sum, n) => sum + (typeof n === "number" ? n : 0), 0);

/** The planet Bliep waits on: the last one played if still open, else the first open one not finished. */
export function currentPlanet(pilotId: string | null, stars: MathStars, config: MathConfig): MathPlanet {
  const open = PLANETS.filter(p => planetOpen(p, config));
  const last = Number(readItem(storageKey(MATH_LAST_KEY, pilotId)));
  return (
    open.find(p => p.nr === last) ||
    open.find(p => planetDone(stars, p.nr) < MISSIONS_PER_PLANET) ||
    open[0] ||
    PLANETS[0]
  );
}
