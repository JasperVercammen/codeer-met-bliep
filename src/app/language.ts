import { translate, type Language } from "../core/i18n/index.ts";

const MANIFESTS: Record<Language, string> = { nl: "manifest.webmanifest", en: "manifest.en.webmanifest" };

export function showLanguage(language: Language) {
  document.documentElement.lang = language;
  document.title = translate(language, "app.title");
  document.querySelector<HTMLLinkElement>('link[rel="manifest"]')?.setAttribute("href", MANIFESTS[language]);
}
