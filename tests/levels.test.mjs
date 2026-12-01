import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const src = html.slice(html.indexOf("<script>") + 8, html.indexOf("</script>", html.indexOf("<script>")));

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
const G = globalThis.bliepGame;
const all = G.LEVELS.map((L, i) => ({ L, i }));
const levels = all.filter(({ L }) => !L.daily);

const boardsOf = L => (L.gen ? Array.from({ length: 50 }, () => L.gen()).flat() : L.maps || [L.map]);

for (const { L, i } of all) {
  test(`${L.id} ${L.name}`, () => {
    assert.ok(L.sol, "level has a solution");
    const boards = boardsOf(L);
    const res = G.simulate(i, L.sol, L.fnSol || [], boards);
    res.forEach((r, b) => assert.equal(r, "win", `board ${b + 1}: ${r}\n${boards[b].join("\n")}`));
    assert.equal(G.countSpec(L.sol) + G.countSpec(L.fnSol || []), L.best, "solution uses best block count");
    if (L.start) assert.ok(G.simulate(i, L.start, L.startFn || [], boards).some(r => r !== "win"), "Speurneus start program fails");
    for (const bad of L.bad || []) assert.ok(G.simulate(i, bad, [], boards).some(r => r !== "win"), `must fail: ${JSON.stringify(bad)}`);
  });
}

test("planets have 10 missions each", () => {
  const per = Object.keys(G.WORLDS).map(w => levels.filter(({ L }) => L.w === +w).length);
  assert.deepEqual(per, Array(per.length).fill(10));
  assert.equal(per.length, 10);
});

test("daily challenges are solvable on many days", () => {
  for (let d = 1; d <= 28; d++) {
    const day = `2026-02-${String(d).padStart(2, "0")}`;
    for (const L of G.dailyFor(day)) {
      const res = G.simulate(G.FIRST_DAILY, L.sol, [], L.maps, L);
      res.forEach((r, b) => assert.equal(r, "win", `${day} ${L.daily} board ${b + 1}: ${r}`));
    }
  }
});

test("twin Blieps explain a locked door", () => {
  const i = G.LEVELS.findIndex(L => L.id === "tw1");
  const [msg] = G.simulate(i, [{ loop: 4, body: ["right"] }], [], [["R.A.B", ".....", "r...b"]]);
  assert.match(msg, /deur zit op slot/);
});
