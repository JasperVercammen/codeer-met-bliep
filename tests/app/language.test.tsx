// @vitest-environment jsdom
import { expect, test } from "vitest";
import { showLanguage } from "../../src/app/language.ts";

test("the page language, title and app manifest follow the chosen language", () => {
  document.head.innerHTML = '<link rel="manifest" href="manifest.webmanifest">';
  showLanguage("en");
  expect(document.documentElement.lang).toBe("en");
  expect(document.title).toBe("Code with Bliep");
  expect(document.querySelector("link[rel=manifest]")!.getAttribute("href")).toBe("manifest.en.webmanifest");
  showLanguage("nl");
  expect(document.title).toBe("Codeer met Bliep");
  expect(document.querySelector("link[rel=manifest]")!.getAttribute("href")).toBe("manifest.webmanifest");
});
