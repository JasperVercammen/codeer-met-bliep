import { currentSettings } from "../settings.ts";
import { nl } from "./nl.ts";
import { en } from "./en.ts";
import type { Language } from "./languages.ts";

export { LANGUAGES, type Language } from "./languages.ts";

export type Key = keyof typeof nl;
export type Entry = string | { one: string; other: string };
export type Dictionary = Record<Key, Entry>;
export type Params = Record<string, string | number>;

export const DICTIONARIES: Record<Language, Dictionary> = { nl, en };

const pluralRules = new Map<Language, Intl.PluralRules>();
const pluralOf = (language: Language, count: number) => {
  if (!pluralRules.has(language)) pluralRules.set(language, new Intl.PluralRules(language));
  return pluralRules.get(language)!.select(count) === "one" ? "one" : "other";
};

export function translate(language: Language, key: Key, params: Params = {}) {
  const entry = DICTIONARIES[language][key];
  const text = typeof entry === "string" ? entry : entry[pluralOf(language, Number(params.count))];
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}

export const t = (key: Key, params?: Params) => translate(currentSettings().language, key, params);
