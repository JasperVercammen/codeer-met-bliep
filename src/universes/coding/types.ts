import type { DailyHint } from "./levels/text/nl.ts";
export type Dir = "up" | "down" | "left" | "right";
export type SenseDir = Dir | "fwd" | "lhand" | "rhand";
export type Sense = "free" | "nfree" | "star" | "nstar" | "zero" | "nzero";
export type Join = "and" | "or";
export type LoopSource = "num" | "stars" | "var";
export type Board = string[];
export type Difficulty = "e" | "m" | "h";

export type BlockType =
  | Dir
  | "fwd"
  | "turnL"
  | "turnR"
  | "loop"
  | "until"
  | "if"
  | "whileB"
  | "func"
  | "color"
  | "setvar"
  | "incvar"
  | "decvar"
  | "wait";

export interface SpecClause {
  dir: SenseDir;
  sense?: Sense;
}

export interface SpecBlock {
  setvar?: number;
  color?: number;
  loop?: number | "stars" | "var";
  body?: Spec;
  until?: Spec;
  if?: SenseDir;
  while?: SenseDir;
  sense?: Sense;
  join?: Join | string | null;
  second?: SpecClause;
  then?: Spec;
  else?: Spec;
}

export type SpecItem = string | SpecBlock;
export type Spec = SpecItem[];

export interface Condition {
  dir: SenseDir;
  sense: Sense;
}

export interface ProgramNode {
  id: number;
  type: BlockType;
  times?: number;
  source?: LoopSource;
  body?: Program;
  else?: Program;
  dir?: SenseDir;
  sense?: Sense;
  join?: Join | null;
  second?: Condition | null;
  value?: number;
  color?: number;
}

export type Program = ProgramNode[];

export interface MissionFlags {
  loop?: boolean;
  func?: boolean;
  until?: boolean;
  whileB?: boolean;
  cond?: boolean;
  noElse?: boolean;
  logic?: boolean;
  starSensor?: boolean;
  turn?: boolean;
  facing?: Dir;
  counter?: boolean;
  counterSensors?: boolean;
  countDown?: boolean;
  wait?: boolean;
  loopSources?: LoopSource[];
}

export interface Mission extends MissionFlags {
  id: string;
  planet: number | "dag";
  par: number;
  solution: Spec;
  magicSolution?: Spec;
  start?: Spec;
  startMagic?: Spec;
  mustFail?: Spec[];
  board?: Board;
  boards?: Board[];
  generateBoards?: () => Board[];
  daily?: Difficulty;
  dailyName?: number;
  dailyHint?: DailyHint;
}

export type Progress = Record<string, number>;
