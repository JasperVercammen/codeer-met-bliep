import { currentSettings } from "../../../../core/settings.ts";
import { t } from "../../../../core/i18n/index.ts";
import type { BlockType, Join, Mission, Spec } from "../../types.ts";
import { blockLabel, condText } from "../../text.ts";
import { en } from "./en.ts";
import { nl, type LevelTexts } from "./nl.ts";

type MissionId = keyof LevelTexts["missions"];
type MissionText = { name: string; hint: string; walkthrough?: string; tip?: string };
type Planet = keyof LevelTexts["planets"];

const texts = () => ({ nl, en })[currentSettings().language];
const missionText = (mission: Mission): MissionText => texts().missions[mission.id as MissionId];

export const PLANETS = Object.keys(nl.planets).map(Number) as Planet[];

export const planetName = (planet: number) => texts().planets[planet as Planet];

export const planetNudge = (planet: Mission["planet"]) => texts().nudges[planet as Planet | "dag"];

export const missionName = (mission: Mission) =>
  mission.daily ? texts().daily.names[mission.daily][mission.dailyName!] : missionText(mission).name;

export const missionHint = (mission: Mission) =>
  mission.daily
    ? t("daily.hint", {
        difficulty: t(`difficulty.${mission.daily}`).toLowerCase(),
        hint: texts().daily.hints[mission.dailyHint!],
      })
    : missionText(mission).hint;

export const missionWalkthrough = (mission: Mission) =>
  (!mission.daily && missionText(mission).walkthrough) ||
  walkthroughOf(mission.solution, mission.magicSolution);

export const missionTip = (mission: Mission) => (mission.daily ? undefined : missionText(mission).tip);

function describe(spec: Spec): string {
  return spec
    .map(item => {
      if (typeof item === "string") return blockLabel(t, item as BlockType);
      if ("setvar" in item) return t("walk.setvar", { value: item.setvar! });
      if ("loop" in item) {
        const times = item.loop === "var" ? t("walk.counter") : item.loop === "stars" ? "★" : item.loop!;
        return t("walk.loop", { times, body: describe(item.body!) });
      }
      if (item.until) return t("walk.until", { body: describe(item.until) });
      if (item.if) {
        const cond = condText(t, item.if, item.sense, item.join as Join | null, item.second);
        return item.else && item.else.length
          ? t("walk.ifElse", { cond, body: describe(item.then!), else: describe(item.else) })
          : t("walk.if", { cond, body: describe(item.then!) });
      }
      if (item.while)
        return t("walk.while", {
          cond: condText(t, item.while, item.sense, item.join as Join | null, item.second),
          body: describe(item.body!),
        });
      return "";
    })
    .join(", ");
}

const walkthroughOf = (spec: Spec, magic?: Spec) => {
  const text =
    magic && magic.length
      ? t("walk.magic", { magic: describe(magic), program: describe(spec) })
      : describe(spec);
  return text.charAt(0).toUpperCase() + text.slice(1) + ".";
};
