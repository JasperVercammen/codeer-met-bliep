import { createSignal, onStorageChange, readItem, writeItem } from "./store.ts";

const SOUND_KEY = "bliep-geluid";
const ALL_OPEN_KEY = "bliep-alles";

export interface Settings {
  soundOn: boolean;
  allOpen: boolean;
}

const signal = createSignal();
let settings: Settings = read();

function read(): Settings {
  return { soundOn: readItem(SOUND_KEY) !== "0", allOpen: readItem(ALL_OPEN_KEY) === "1" };
}

onStorageChange(SOUND_KEY, reload);
onStorageChange(ALL_OPEN_KEY, reload);

function reload() {
  settings = read();
  signal.emit();
}

export const subscribeSettings = signal.subscribe;
export const currentSettings = () => settings;

export function setSoundOn(soundOn: boolean) {
  settings = { ...settings, soundOn };
  writeItem(SOUND_KEY, soundOn ? "1" : "0");
  signal.emit();
}

export function toggleAllOpen() {
  settings = { ...settings, allOpen: !settings.allOpen };
  writeItem(ALL_OPEN_KEY, settings.allOpen ? "1" : "0");
  signal.emit();
  return settings.allOpen;
}
