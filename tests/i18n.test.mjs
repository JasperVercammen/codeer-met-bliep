import { test } from "vitest";
import assert from "node:assert/strict";
import { DICTIONARIES, translate } from "../src/core/i18n/index.ts";
import { browserLanguage } from "../src/core/i18n/languages.ts";

const placeholders = entry =>
  [
    ...new Set((typeof entry === "string" ? entry : entry.one + entry.other).match(/\{\w+\}|<\w+>/g) || []),
  ].sort();

test("every language has exactly the Dutch keys", () => {
  const keys = Object.keys(DICTIONARIES.nl).sort();
  for (const [language, dictionary] of Object.entries(DICTIONARIES))
    assert.deepEqual(Object.keys(dictionary).sort(), keys, language);
});

test("every translation keeps the placeholders, tags and plural forms of the Dutch text", () => {
  for (const [key, entry] of Object.entries(DICTIONARIES.nl))
    for (const [language, dictionary] of Object.entries(DICTIONARIES)) {
      assert.equal(typeof dictionary[key], typeof entry, `${language} ${key}`);
      assert.deepEqual(placeholders(dictionary[key]), placeholders(entry), `${language} ${key}`);
    }
});

test("no translation is empty", () => {
  for (const [language, dictionary] of Object.entries(DICTIONARIES))
    for (const [key, entry] of Object.entries(dictionary))
      for (const text of typeof entry === "string" ? [entry] : [entry.one, entry.other])
        assert.ok(text.trim(), `${language} ${key}`);
});

test("parameters are filled in and plurals follow the count", () => {
  assert.equal(translate("nl", "missionControl.streak", { count: 1 }), "1 dag op rij");
  assert.equal(translate("nl", "missionControl.streak", { count: 4 }), "4 dagen op rij");
  assert.equal(translate("en", "missionControl.streak", { count: 1 }), "1 day in a row");
  assert.equal(translate("en", "starMap.planetOf", { planet: 3, total: 10 }), "Planet 3 of 10");
});

test("the browser language picks the language, with English for anything else", () => {
  const original = Object.getOwnPropertyDescriptor(navigator, "languages");
  const prefer = languages =>
    Object.defineProperty(navigator, "languages", { value: languages, configurable: true });
  try {
    prefer(["nl-BE", "en"]);
    assert.equal(browserLanguage(), "nl");
    prefer(["fr-BE", "en-GB"]);
    assert.equal(browserLanguage(), "en");
    prefer(["de-DE"]);
    assert.equal(browserLanguage(), "en");
  } finally {
    Object.defineProperty(navigator, "languages", original);
  }
});

test("every mission, planet and daily text exists in every language", async () => {
  const { MISSIONS, FIRST_DAILY } = await import("../src/universes/coding/levels/index.ts");
  const { nl } = await import("../src/universes/coding/levels/text/nl.ts");
  const { en } = await import("../src/universes/coding/levels/text/en.ts");
  const shape = texts => JSON.stringify(texts, (key, value) => (typeof value === "string" ? "" : value));
  assert.equal(shape(en), shape(nl));
  for (const texts of [nl, en]) {
    assert.deepEqual(
      Object.keys(texts.missions).sort(),
      MISSIONS.slice(0, FIRST_DAILY)
        .map(m => m.id)
        .sort(),
    );
    JSON.stringify(texts, (key, value) => (assert.ok(value !== ""), value));
  }
});

test("every lesson has its texts in every language", async () => {
  const { LESSONS } = await import("../src/universes/coding/lessons.ts");
  const { nl } = await import("../src/universes/coding/lessons/text/nl.ts");
  const { en } = await import("../src/universes/coding/lessons/text/en.ts");
  for (const texts of [nl, en])
    assert.deepEqual(Object.keys(texts).sort(), LESSONS.map(lesson => lesson.id).sort());
});
