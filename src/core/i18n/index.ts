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

export const fillParams = (text: string, params: Params) =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));

export function translate(language: Language, key: Key, params: Params = {}) {
  const entry = DICTIONARIES[language][key];
  return fillParams(
    typeof entry === "string" ? entry : entry[pluralOf(language, Number(params.count))],
    params,
  );
}

export type Translate = (key: Key, params?: Params) => string;

export const t: Translate = (key, params) => translate(currentSettings().language, key, params);

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
