import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../js/game.js", import.meta.url), "utf8");

const dummy = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === "then" ? undefined : dummy),
  apply: () => dummy,
  construct: () => dummy,
  set: () => true,
});
const store = new Map();
Object.assign(globalThis, {
  window: globalThis,
  document: dummy,
  location: { search: "" },
  requestAnimationFrame: () => 0,
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
  devicePixelRatio: 1,
  addEventListener() {},
  scrollBy() {},
  innerWidth: 1024,
  innerHeight: 768,
});
Object.defineProperty(globalThis, "navigator", { value: { userAgent: "node" }, configurable: true });
new Function(src)();
export const G = globalThis.bliepGame;
