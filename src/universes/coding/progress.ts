import type { Progress } from "./types.ts";
import { FIRST_DAILY, MISSIONS, PLANET_NAMES } from "./levels/index.ts";
import { createSignal, onStorageChange, readItem, writeItem } from "../../core/store.ts";
import { TODAY, dateKey } from "./levels/daily.ts";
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

const signal = createSignal();
const cache = new Map<string, { raw: string | null; progress: Progress }>();

export const subscribeProgress = signal.subscribe;

onStorageChange(PROGRESS_KEY, signal.emit);

export function progressSnapshot(pilotId: string | null): Progress {
  const key = storageKey(PROGRESS_KEY, pilotId);
  const raw = readItem(key);
  const cached = cache.get(key);
  if (cached && cached.raw === raw) return cached.progress;
  const progress = readProgress(pilotId);
  cache.set(key, { raw, progress });
  return progress;
}

export function saveProgress(pilotId: string | null, progress: Progress) {
  writeItem(storageKey(PROGRESS_KEY, pilotId), JSON.stringify(progress));
  signal.emit();
}

export function recordStars(pilotId: string | null, missionId: string, stars: number) {
  const progress = readProgress(pilotId);
  const previous = progress[missionId] || 0;
  saveProgress(pilotId, { ...progress, [missionId]: Math.max(previous, stars) });
  return previous;
}

export function writeLastMission(pilotId: string | null, index: number) {
  writeItem(storageKey(LAST_MISSION_KEY, pilotId), String(index));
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

export const totalStars = (progress: Progress) =>
  MISSIONS.slice(0, FIRST_DAILY).reduce((total, mission) => total + (progress[mission.id] || 0), 0);

const dailyDays = (progress: Progress) =>
  new Set(
    Object.keys(progress)
      .filter(id => id.startsWith("daily-"))
      .map(id => id.slice(6, 16)),
  );

export function streak(progress: Progress, today = TODAY) {
  const days = dailyDays(progress);
  const day = new Date(today + "T12:00:00");
  if (!days.has(dateKey(day))) day.setDate(day.getDate() - 1);
  let count = 0;
  while (days.has(dateKey(day))) {
    count++;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

export interface WeekDay {
  label: string;
  played: boolean;
  today: boolean;
  future: boolean;
}

export function thisWeek(progress: Progress, today = TODAY): WeekDay[] {
  const days = dailyDays(progress);
  const now = new Date(today + "T12:00:00");
  const weekday = (now.getDay() + 6) % 7;
  return [..."mdwdvzz"].map((label, k) => {
    const day = new Date(now);
    day.setDate(now.getDate() - weekday + k);
    return { label, played: days.has(dateKey(day)), today: k === weekday, future: k > weekday };
  });
}
