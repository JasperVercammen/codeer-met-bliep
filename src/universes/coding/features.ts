import type { BlockType, Mission, Sense } from "./types.ts";
import { ICON } from "./defs.ts";
import { t } from "../../core/i18n/index.ts";
import { blockLabel, senseText } from "./text.ts";
import { MISSIONS } from "./levels/index.ts";

export interface FeatureCard {
  name: string;
  html: string;
}

export function typesOf(mission: Mission): BlockType[] {
  const types: BlockType[] = mission.turn ? ["fwd", "turnL", "turnR"] : ["up", "down", "left", "right"];
  if (mission.loop) types.push("loop");
  if (mission.func) types.push("func");
  if (mission.until) types.push("until");
  if (mission.whileB) types.push("whileB");
  if (mission.cond) types.push("if");
  if (mission.counter) types.push("setvar", "incvar");
  if (mission.countDown) types.push("decvar");
  if (mission.wait) types.push("wait");
  return types;
}

export function sensesOf(mission: Mission): Sense[] {
  const senses: Sense[] = ["free"];
  if (mission.logic) senses.push("nfree");
  if (mission.starSensor) senses.push("star");
  if (mission.logic && mission.starSensor) senses.push("nstar");
  if (mission.counterSensors) senses.push("zero", "nzero");
  return senses;
}

export function featuresOf(mission: Mission): string[] {
  return [
    ...typesOf(mission).map(type => "b:" + type),
    ...sensesOf(mission)
      .slice(1)
      .map(sense => "s:" + sense),
    ...(mission.loopSources || []).map(source => "l:" + source),
    ...(mission.logic ? ["j:join"] : []),
  ];
}

const card = (type: string, icon: string, name: string): FeatureCard => ({
  name,
  html: `<span class="blk t-${type}">${icon}${name}</span>`,
});

export function cardOf(feature: string): FeatureCard {
  const [kind, value] = feature.split(":");
  if (kind === "b") return card(value, ICON[value], blockLabel(t, value as BlockType));
  if (kind === "s") return card("if", ICON.if, t("block.ifOpen") + " " + senseText(t, value as Sense));
  if (kind === "l")
    return card("loop", ICON.loop, t(value === "stars" ? "block.loopStars" : "block.loopCounter"));
  return card("if", ICON.if, t("block.andOr"));
}

export function newFeatures(missionIndex: number): string[] {
  const mission = MISSIONS[missionIndex];
  if (!mission || mission.daily || !missionIndex) return [];
  const seen = new Set(
    MISSIONS.slice(0, missionIndex)
      .filter(earlier => !earlier.daily)
      .flatMap(featuresOf),
  );
  return featuresOf(mission).filter(feature => !seen.has(feature));
}

export const newBlocks = (missionIndex: number) => newFeatures(missionIndex).map(cardOf);
