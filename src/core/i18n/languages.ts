export const LANGUAGES = { nl: "Nederlands", en: "English" } as const;
export type Language = keyof typeof LANGUAGES;

export const isLanguage = (value: unknown): value is Language =>
  typeof value === "string" && Object.hasOwn(LANGUAGES, value);

export function browserLanguage(): Language {
  const preferred = typeof navigator === "undefined" ? [] : navigator.languages || [navigator.language];
  for (const tag of preferred) {
    const base = (tag || "").toLowerCase().split("-")[0];
    if (isLanguage(base)) return base;
  }
  return "en";
}
