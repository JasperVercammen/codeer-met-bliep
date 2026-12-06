import type { Pilot, PilotList } from "./types.ts";
import { t } from "./i18n/index.ts";
import { createSignal, onStorageChange, readItem, removeItem, writeItem } from "./store.ts";

export const ROBOTS = [
  { body: "#f2f5f7", eyes: "#ffc93c", ball: "#ff6b57", extra: "", color: "white" },
  { body: "#8fe3b5", eyes: "#7cf3ff", ball: "#ffc93c", extra: "ears", color: "green" },
  { body: "#ffd95a", eyes: "#ff8fc8", ball: "#3d7bff", extra: "duo", color: "yellow" },
  { body: "#ff9ccf", eyes: "#ffe27a", ball: "#8b5cf6", extra: "ears", color: "pink" },
  { body: "#8ec5ff", eyes: "#b6ff5c", ball: "#ff7a1a", extra: "", color: "blue" },
  { body: "#ffad66", eyes: "#7cf3ff", ball: "#2bb673", extra: "duo", color: "orange" },
  { body: "#c3adff", eyes: "#ffe27a", ball: "#ff6fb5", extra: "ears", color: "purple" },
  { body: "#b8c2cc", eyes: "#ff6b57", ball: "#ffc93c", extra: "duo", color: "silver" },
] as const;
export type Robot = (typeof ROBOTS)[number];

export const MAX_PILOTS = 8;

const PILOTS_KEY = "bliep-piloten";
const FIRST_PILOT = "p0";
const FIRST_PILOT_NAME_KEY = "bliep-naam";
const PER_PILOT_KEYS = [
  "bliep-v1",
  "bliep-laatste",
  "bliep-uitleg",
  "bliep-reken",
  "bliep-reken-kent",
  "bliep-reken-laatste",
];

function storedKeys(): string[] {
  try {
    return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i) as string);
  } catch {
    return [];
  }
}

const keyFor = (base: string, pilotId: string | null) =>
  !pilotId || pilotId === FIRST_PILOT ? base : `${base}~${pilotId}`;

function readPilots(): PilotList | null {
  try {
    const stored = JSON.parse(readItem(PILOTS_KEY) || "null");
    if (stored && Array.isArray(stored.list)) return stored;
  } catch {}
  return null;
}

function rebuildFromProgress(): PilotList {
  const list: Pilot[] = [];
  const firstPilotName = readItem(FIRST_PILOT_NAME_KEY);
  if (firstPilotName || PER_PILOT_KEYS.some(key => readItem(key)))
    list.push({ id: FIRST_PILOT, name: firstPilotName || t("pilots.defaultName", { number: 1 }), robot: 0 });
  const ids = new Set(
    storedKeys()
      .filter(key => PER_PILOT_KEYS.some(base => key.startsWith(base + "~")))
      .map(key => key.slice(key.indexOf("~") + 1)),
  );
  ids.forEach(id =>
    list.push({
      id,
      name: t("pilots.defaultName", { number: list.length + 1 }),
      robot: list.length % ROBOTS.length,
    }),
  );
  return { active: list.length ? list[0].id : null, list };
}

function withValidActive(pilots: PilotList) {
  if (!pilots.list.some(pilot => pilot.id === pilots.active))
    pilots.active = pilots.list.length ? pilots.list[0].id : null;
  return pilots;
}

let pilots: PilotList;
let loadedPilotId: string | null;

export function loadPilots() {
  const stored = readPilots();
  pilots = withValidActive(stored || rebuildFromProgress());
  if (!stored && pilots.list.length) writeItem(PILOTS_KEY, JSON.stringify(pilots));
  loadedPilotId = pilots.active;
}
loadPilots();

function refresh() {
  const stored = readPilots();
  if (stored) pilots = withValidActive(stored);
}

const signal = createSignal();
export const subscribePilots = signal.subscribe;
export const pilotsSnapshot = () => pilots;

onStorageChange(PILOTS_KEY, () => {
  refresh();
  signal.emit();
});

function save() {
  pilots = { active: pilots.active, list: pilots.list.map(pilot => ({ ...pilot })) };
  const saved = writeItem(PILOTS_KEY, JSON.stringify(pilots));
  signal.emit();
  return saved;
}

export const storageKey = (base: string, pilotId: string | null = loadedPilotId) => keyFor(base, pilotId);
export const allPilots = () => pilots.list;
export const activePilot = () => pilots.list.find(pilot => pilot.id === pilots.active) || null;
export const robotOf = (pilot: Pilot | null): Robot => ROBOTS[pilot ? pilot.robot : 0] || ROBOTS[0];
export const myRobot = () => robotOf(activePilot());
export const isLoadedPilot = (pilotId: string) =>
  keyFor(PER_PILOT_KEYS[0], pilotId) === keyFor(PER_PILOT_KEYS[0], loadedPilotId);

export function setActivePilot(pilotId: string) {
  refresh();
  pilots.active = pilotId;
  return save();
}

export function addPilot(name: string, robot: number, activate = true): Pilot | null {
  refresh();
  const used = new Set(pilots.list.map(pilot => pilot.id));
  let id = FIRST_PILOT;
  let attempt = pilots.list.length;
  while (used.has(id)) id = "p" + Date.now().toString(36) + attempt++;
  const pilot = { id, name, robot };
  const before = pilots;
  pilots.list.push(pilot);
  if (activate) pilots.active = id;
  if (save()) return pilot;
  pilots = { active: before.active, list: before.list.filter(other => other.id !== id) };
  signal.emit();
  return null;
}

export function updatePilot(pilotId: string, changes: Partial<Pilot>) {
  refresh();
  const pilot = pilots.list.find(p => p.id === pilotId);
  if (!pilot) return;
  Object.assign(pilot, changes);
  save();
  if (pilotId === FIRST_PILOT && changes.name) writeItem(FIRST_PILOT_NAME_KEY, changes.name);
}

export function removePilot(pilotId: string) {
  refresh();
  PER_PILOT_KEYS.forEach(base => removeItem(keyFor(base, pilotId)));
  if (pilotId === FIRST_PILOT) removeItem(FIRST_PILOT_NAME_KEY);
  pilots.list = pilots.list.filter(pilot => pilot.id !== pilotId);
  withValidActive(pilots);
  save();
}
