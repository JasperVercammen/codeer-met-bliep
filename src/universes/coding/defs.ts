import type { Spec } from "./types.ts";
export const DIRS: Record<string, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};
export const DIR_ORDER = ["up", "right", "down", "left"];
export const REL_ORDER = ["fwd", "lhand", "rhand"];
export const LABEL: Record<string, string> = {
  up: "omhoog",
  down: "omlaag",
  left: "links",
  right: "rechts",
  loop: "herhaal",
  color: "kleur",
  func: "toverblok",
  until: "herhaal tot batterij",
  if: "als … vrij",
  fwd: "vooruit",
  turnL: "draai links",
  turnR: "draai rechts",
  lhand: "links van Bliep",
  rhand: "rechts van Bliep",
  whileB: "zolang … vrij",
  setvar: "zet teller op",
  incvar: "teller + 1",
  decvar: "teller − 1",
  wait: "wacht",
};
const txtIcon = s =>
  `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="1.5" y="3.5" width="21" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><text x="12" y="16.5" text-anchor="middle" font-family="Nunito,sans-serif" font-size="11" font-weight="800" fill="currentColor">${s}</text></svg>`;
const arrow = r =>
  `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="transform:rotate(${r}deg)"><path d="M12 3l7.5 8.2h-4.6V21h-5.8v-9.8H4.5z" fill="currentColor"/></svg>`;
const turn = flip =>
  `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"${flip ? ' style="transform:scaleX(-1)"' : ""}><path d="M9.5 3.5L3 9l6.5 5.5V11H14a3.5 3.5 0 0 1 3.5 3.5V21H21v-6.5A7 7 0 0 0 14 7.5H9.5z" fill="currentColor"/></svg>`;
export const ICON: Record<string, string> = {
  up: arrow(0),
  right: arrow(90),
  down: arrow(180),
  left: arrow(270),
  fwd: arrow(0),
  turnL: turn(false),
  turnR: turn(true),
  lhand: turn(false),
  rhand: turn(true),
  loop: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M17.7 6.3A8 8 0 1 0 20 12h-2.6a5.4 5.4 0 1 1-1.6-3.8L13 11h7V4z" fill="currentColor"/></svg>`,
  color: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2.5S5 10.2 5 14.5a7 7 0 0 0 14 0C19 10.2 12 2.5 12 2.5z" fill="currentColor"/></svg>`,
  func: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3.5 19.1L13.6 9l1.4 1.4L4.9 20.5zM15 2.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1zM19.5 10l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor"/></svg>`,
  until: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 2.5h2.2v19H5zM8.2 3.5H19l-2.6 4.2L19 12H8.2z" fill="currentColor"/></svg>`,
  if: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 1.5L22.5 12 12 22.5 1.5 12z" fill="currentColor"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.2" fill="#fff"/></svg>`,
};
ICON.whileB = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M17.7 6.3A8 8 0 1 0 20 12h-2.6a5.4 5.4 0 1 1-1.6-3.8L13 11h7V4z" fill="currentColor"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/></svg>`;
ICON.setvar = txtIcon("=");
ICON.incvar = txtIcon("+1");
ICON.decvar = txtIcon("−1");
ICON.wait = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 2.5h12v2h-1.5c0 3.2-1.8 5.4-3.6 7.5 1.8 2.1 3.6 4.3 3.6 7.5H18v2H6v-2h1.5c0-3.2 1.8-5.4 3.6-7.5C9.3 9.9 7.5 7.7 7.5 4.5H6z" fill="currentColor"/></svg>`;
export const KEY_COLORS: Record<string, { name: string; key: string; door: string }> = {
  a: { name: "gele", key: "#ffc93c", door: "#e8a317" },
  c: { name: "blauwe", key: "#5b9dff", door: "#2f62d9" },
};
export const keySVG = (k: string) =>
  `<svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><circle cx="5" cy="7" r="4" fill="${KEY_COLORS[k].key}" stroke="#1d2b3a" stroke-width="1.6"/><path d="M9 5.6h11v2.8h-2v2.6h-2.4V8.4H9z" fill="${KEY_COLORS[k].key}" stroke="#1d2b3a" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
export const COLORS = ["#ff6b57", "#ffc93c", "#3d7bff", "#2bb673", "#e84fa0", "#8b5cf6"];
export const COLOR_NAMES = ["rood", "geel", "blauw", "groen", "roze", "paars"];
export const MAX_STEPS = 400;
export const CONTAINERS = ["loop", "until", "if", "whileB"];
export const SENSE: Record<string, string> = {
  free: "vrij is",
  nfree: "niet vrij is",
  star: "een ster ligt",
  nstar: "geen ster ligt",
  zero: "de teller 0 is",
  nzero: "de teller niet 0 is",
};
export const isVar = (sense: string) => sense === "zero" || sense === "nzero";
export const JOIN_LABEL: Record<string, string> = { and: "en", or: "of" };
export const clauseText = (dir: string, sense: string = "free") =>
  isVar(sense) ? SENSE[sense] : `${LABEL[dir]} ${SENSE[sense]}`;
export const condText = (
  dir: string,
  sense: string | undefined,
  join: string | null | undefined,
  second?: { dir: string; sense?: string } | null,
) => clauseText(dir, sense) + (join ? ` ${JOIN_LABEL[join]} ${clauseText(second!.dir, second!.sense)}` : "");
export function countSpec(spec: Spec): number {
  return spec.reduce(
    (total: number, item) =>
      total +
      1 +
      (typeof item === "string" || "setvar" in item
        ? 0
        : countSpec(item.body || item.until || []) + countSpec(item.then || []) + countSpec(item.else || [])),
    0,
  );
}
