import type { Translate } from "../../core/i18n/index.ts";
import type { BlockType, Join, Sense, SenseDir } from "./types.ts";
import { isVar } from "./defs.ts";

export const blockLabel = (t: Translate, type: BlockType | SenseDir) => t(`block.${type}`);
export const senseText = (t: Translate, sense: Sense) => t(`sense.${sense}`);
export const joinText = (t: Translate, join: Join) => t(`join.${join}`);
export const colorName = (t: Translate, color: number) => t(`color.${COLOR_KEYS[color]}`);
export const keyColorName = (t: Translate, color: "a" | "c") => t(`keyColor.${color}`);

const COLOR_KEYS = ["red", "yellow", "blue", "green", "pink", "purple"] as const;

export const clauseText = (t: Translate, dir: SenseDir, sense: Sense = "free") =>
  isVar(sense) ? senseText(t, sense) : `${blockLabel(t, dir)} ${senseText(t, sense)}`;

export const condText = (
  t: Translate,
  dir: SenseDir,
  sense: Sense | undefined,
  join: Join | null | undefined,
  second?: { dir: SenseDir; sense?: Sense } | null,
) =>
  clauseText(t, dir, sense) +
  (join ? ` ${joinText(t, join)} ${clauseText(t, second!.dir, second!.sense)}` : "");
