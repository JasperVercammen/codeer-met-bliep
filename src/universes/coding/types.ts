export type Dir = "up" | "down" | "left" | "right";
export type SenseDir = Dir | "fwd" | "lhand" | "rhand";
export type Sense = "free" | "nfree" | "star" | "nstar" | "zero" | "nzero";
export type Join = "en" | "of";
export type LoopSource = "num" | "stars" | "var";
export type Board = string[];
export type Difficulty = "e" | "m" | "h";

export type BlockType =
  | Dir | "fwd" | "turnL" | "turnR"
  | "loop" | "until" | "if" | "whileB" | "func"
  | "color" | "setvar" | "incvar" | "decvar" | "wait";

export interface SpecClause {
  dir: SenseDir;
  s?: Sense;
}

export interface SpecBlock {
  setvar?: number;
  loop?: number | "stars" | "var";
  body?: Spec;
  until?: Spec;
  if?: SenseDir;
  w?: SenseDir;
  s?: Sense;
  join?: Join | string | null;
  c2?: SpecClause;
  then?: Spec;
  else?: Spec;
}

export type SpecItem = string | SpecBlock;
export type Spec = SpecItem[];

export interface ProgramNode {
  id: number;
  type: BlockType;
  n?: number;
  src?: LoopSource;
  body?: Program;
  els?: Program;
  dir?: SenseDir;
  s?: Sense;
  join?: Join | null;
  c2?: { dir: SenseDir; s: Sense } | null;
  v?: number;
  c?: number;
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
  star?: boolean;
  turn?: boolean;
  face?: Dir;
  vars?: boolean;
  count?: boolean;
  dec?: boolean;
  wait?: boolean;
  src?: LoopSource[];
}

export interface Mission extends MissionFlags {
  id: string;
  w: number | "dag";
  name: string;
  best: number;
  sol: Spec;
  fnSol?: Spec;
  start?: Spec;
  startFn?: Spec;
  bad?: Spec[];
  hint: string;
  howto?: string;
  tip?: string;
  map?: Board;
  maps?: Board[];
  gen?: () => Board[];
  daily?: Difficulty;
}

export type Progress = Record<string, number>;
