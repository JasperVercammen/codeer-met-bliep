import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const files = dir => readdirSync(new URL(dir, root), { recursive: true }).filter(f => /\.(js|css)$/.test(f)).map(f => `${dir}/${f}`);

test("service worker caches every script and stylesheet", () => {
  const sw = readFileSync(new URL("sw.js", root), "utf8");
  for (const f of [...files("css"), ...files("js")]) assert.ok(sw.includes(`"${f}"`), `${f} missing from CORE in sw.js`);
});
