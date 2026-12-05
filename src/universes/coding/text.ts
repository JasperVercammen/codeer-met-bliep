import type { Key, Translate } from "../../core/i18n/index.ts";
import { isVar } from "./defs.ts";

export const blockLabel = (t: Translate, type: string) => t(`block.${type}` as Key);
export const senseText = (t: Translate, sense: string) => t(`sense.${sense}` as Key);
export const joinText = (t: Translate, join: string) => t(`join.${join}` as Key);
export const colorName = (t: Translate, color: number) => t(`color.${COLOR_KEYS[color]}`);
export const keyColorName = (t: Translate, color: "a" | "c") => t(`keyColor.${color}`);

const COLOR_KEYS = ["red", "yellow", "blue", "green", "pink", "purple"] as const;

export const clauseText = (t: Translate, dir: string, sense = "free") =>
  isVar(sense) ? senseText(t, sense) : `${blockLabel(t, dir)} ${senseText(t, sense)}`;

export const condText = (
  t: Translate,
  dir: string,
  sense: string | undefined,
  join: string | null | undefined,
  second?: { dir: string; sense?: string } | null,
) =>
  clauseText(t, dir, sense) +
  (join ? ` ${joinText(t, join)} ${clauseText(t, second!.dir, second!.sense)}` : "");
