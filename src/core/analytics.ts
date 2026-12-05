import type { Mission } from "../universes/coding/types.ts";
import { missionName } from "../universes/coding/levels/text/index.ts";

const DAILY_TITLES = { e: "Makkelijk", m: "Gemiddeld", h: "Moeilijk" } as const;

const CHOICE_KEY = "bliep-tellen";
const YES = "ja";
const NO = "nee";
const MAX_QUEUED = 20;

interface GoatCounterEvent {
  path: string;
  title: string;
  event: boolean;
}

let choice: string | null = null;
let scriptLoaded = false;
const queue: GoatCounterEvent[] = [];
try {
  choice = localStorage.getItem(CHOICE_KEY);
} catch {}

export const analyticsAnswered = () => choice === YES || choice === NO;
export const analyticsEnabled = () => choice === YES;

function flush() {
  const goatcounter = globalThis.goatcounter;
  if (!goatcounter || !goatcounter.count) return;
  while (queue.length) goatcounter.count(queue.shift());
}

function loadScript() {
  if (scriptLoaded || typeof document === "undefined" || location.protocol === "file:") return;
  scriptLoaded = true;
  const script = document.createElement("script");
  script.async = true;
  script.dataset.goatcounter = "https://bliep.goatcounter.com/count";
  script.dataset.goatcounterSettings = '{"no_onload":true}';
  script.src = "https://gc.zgo.at/count.js";
  script.onload = flush;
  script.onerror = () => {
    scriptLoaded = false;
    script.remove();
  };
  document.head.appendChild(script);
}

export function setAnalytics(enabled: boolean) {
  choice = enabled ? YES : NO;
  try {
    localStorage.setItem(CHOICE_KEY, choice);
  } catch {}
  if (enabled) loadScript();
  else queue.length = 0;
}

export function recordEvent(path: string, title?: string) {
  if (choice !== YES) return;
  queue.push({ path, title: title || path, event: true });
  if (queue.length > MAX_QUEUED) queue.shift();
  flush();
}

export const recordMissionEvent = (mission: Mission, index: number, what: string) =>
  mission.daily
    ? recordEvent(`dag-${mission.daily}/${what}`, `Dag ${DAILY_TITLES[mission.daily]}`)
    : recordEvent(`missie-${index + 1}/${what}`, `${index + 1}. ${missionName(mission, "nl")}`);

if (choice === YES) loadScript();
