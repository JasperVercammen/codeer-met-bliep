import { currentSettings } from "../../../../core/settings.ts";
import { fillParams, translate, type Language } from "../../../../core/i18n/index.ts";
import type { Mission } from "../../types.ts";
import { walkthroughOf } from "../daily.ts";
import { en } from "./en.ts";
import { nl, type LevelTexts } from "./nl.ts";

export type DailyHint = keyof LevelTexts["daily"]["hints"];
type MissionId = keyof LevelTexts["missions"];
type MissionText = { name: string; hint: string; walkthrough?: string; tip?: string };
type Planet = keyof LevelTexts["planets"];

const TEXTS: Record<Language, LevelTexts> = { nl, en };

const textsIn = (language?: Language) => TEXTS[language ?? currentSettings().language];
const textOf = (mission: Mission, language?: Language): MissionText =>
  textsIn(language).missions[mission.id as MissionId];

export const PLANETS = Object.keys(nl.planets).map(Number) as Planet[];

export const planetName = (planet: number, language?: Language) =>
  textsIn(language).planets[planet as Planet];

export const nudgeFor = (planet: Mission["planet"]) => textsIn().nudges[planet as Planet | "dag"];

export function missionName(mission: Mission, language?: Language) {
  const texts = textsIn(language);
  return mission.daily
    ? texts.daily.names[mission.daily][mission.dailyName!]
    : textOf(mission, language).name;
}

export function missionHint(mission: Mission) {
  const texts = textsIn();
  if (!mission.daily) return textOf(mission).hint;
  return fillParams(texts.daily.hint, {
    difficulty: translate(currentSettings().language, `difficulty.${mission.daily}`).toLowerCase(),
    hint: texts.daily.hints[mission.dailyHint as DailyHint],
  });
}

export const missionWalkthrough = (mission: Mission) =>
  (!mission.daily && textOf(mission).walkthrough) || walkthroughOf(mission.solution, mission.magicSolution);

export const missionTip = (mission: Mission) => (mission.daily ? undefined : textOf(mission).tip);
