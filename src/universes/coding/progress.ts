import type { Progress } from "./types.ts";
import { FIRST_DAILY, MISSIONS, PLANET_NAMES } from "./levels/index.ts";
import { readItem } from "../../core/store.ts";
import { storageKey } from "../../core/pilots.ts";

const PROGRESS_KEY = "bliep-v1";
const LAST_MISSION_KEY = "bliep-laatste";

export interface PlanetMissions {
  planet: number;
  name: string;
  missions: number[];
}

export function readProgress(pilotId: string | null): Progress {
  try {
    return JSON.parse(readItem(storageKey(PROGRESS_KEY, pilotId)) || "{}") || {};
  } catch {
    return {};
  }
}

export function readLastMission(pilotId: string | null): number | null {
  const stored = readItem(storageKey(LAST_MISSION_KEY, pilotId));
  return stored === null ? null : +stored;
}

export const missionStars = (progress: Progress, index: number) => progress[MISSIONS[index].id] || 0;

export const isUnlocked = (progress: Progress, index: number, allOpen: boolean) =>
  allOpen ||
  index === 0 ||
  !!MISSIONS[index].daily ||
  !!progress[MISSIONS[index - 1].id] ||
  !!progress[MISSIONS[index].id];

export function currentMission(progress: Progress, last: number | null, allOpen: boolean) {
  let index = last;
  if (index === null || !Number.isInteger(index) || index < 0 || index >= FIRST_DAILY) {
    index = 0;
    for (let i = 0; i < FIRST_DAILY; i++) if (missionStars(progress, i) > 0) index = i;
  }
  const next = index + 1;
  return missionStars(progress, index) > 0 && next < FIRST_DAILY && isUnlocked(progress, next, allOpen)
    ? next
    : index;
}

export const planets = (): PlanetMissions[] =>
  Object.entries(PLANET_NAMES)
    .map(([planet, name]) => ({
      planet: +planet,
      name,
      missions: MISSIONS.slice(0, FIRST_DAILY)
        .map((mission, index) => (mission.planet === +planet ? index : -1))
        .filter(index => index >= 0),
    }))
    .filter(entry => entry.missions.length > 0);
