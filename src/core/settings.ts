import { createSignal, onStorageChange, readItem, writeItem } from "./store.ts";
import { browserLanguage, isLanguage, type Language } from "./i18n/languages.ts";

const SOUND_KEY = "bliep-geluid";
const ALL_OPEN_KEY = "bliep-alles";
const LANGUAGE_KEY = "bliep-taal";

export interface Settings {
  soundOn: boolean;
  allOpen: boolean;
  language: Language;
}

const signal = createSignal();
let settings: Settings = read();

function read(): Settings {
  const language = readItem(LANGUAGE_KEY);
  return {
    soundOn: readItem(SOUND_KEY) !== "0",
    allOpen: readItem(ALL_OPEN_KEY) === "1",
    language: isLanguage(language) ? language : browserLanguage(),
  };
}

onStorageChange(SOUND_KEY, reload);
onStorageChange(ALL_OPEN_KEY, reload);
onStorageChange(LANGUAGE_KEY, reload);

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

export function setLanguage(language: Language) {
  settings = { ...settings, language };
  writeItem(LANGUAGE_KEY, language);
  signal.emit();
}
