import type { Board, Mission, Program, ProgramNode, Spec } from "./types.ts";
import { COLORS, DIRS, DIR_ORDER, MAX_STEPS, countSpec, isVar } from "./defs.ts";
import { MISSIONS } from "./levels/index.ts";
import { changesFor, fixScore, fromSpec } from "./program.ts";

export interface RunSetup {
  mode: "level" | "draw";
  mission: Mission | null;
  board: Board | null;
  program: Program;
  magic: Program;
}

export type StepEvent =
  | { type: "color" }
  | { type: "counter"; value: number }
  | { type: "wait" }
  | { type: "turn"; side: "L" | "R" }
  | { type: "door" }
  | { type: "button" }
  | { type: "key" }
  | { type: "star" }
  | { type: "move"; drawColor: number | null };

export type BlockedReason = "edge" | "rock" | "otherBliep" | "buttonDoor" | "gate" | "door";

export type Failure =
  | { reason: "blocked"; why: BlockedReason; gate?: string; color?: string; bot?: number }
  | { reason: "empty"; block?: "while" | "until"; twins?: boolean }
  | { reason: "forever"; twins?: boolean }
  | { reason: "tooManySteps"; max: number; twins?: boolean }
  | { reason: "nothingHappened"; draw: boolean }
  | { reason: "missingStars"; left: number; twins?: boolean }
  | { reason: "notAtGoal"; twins?: boolean };

export type Outcome = "win" | Failure;

export interface Step {
  node: ProgramNode;
  chain: number[];
  check?: boolean;
}

export interface StepResult {
  ok: boolean;
  turn?: boolean;
  events: StepEvent[];
  why?: BlockedReason;
  gate?: string;
  color?: string;
}

export interface StepUpdate {
  step: Step;
  result?: StepResult;
}

interface Blocked {
  why: BlockedReason;
  gate?: string;
  color?: string;
}

type Signal = Step | { empty: "while" | "until" } | { forever: true };

type Position = [number, number];

export interface Bliep {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  dir: number;
  face: Position;
  bump: number;
  bumpDir: Position;
  jump: number;
  sad: number;
}

export interface World extends Bliep {
  width: number;
  height: number;
  start: Position;
  goal: Position | null;
  starts: Position[];
  goals: Position[];
  stars: string[];
  rocks: Set<string>;
  doors: Map<string, string>;
  looseKeys: Map<string, string>;
  gates: Map<string, string>;
  buttons: Set<string>;
  buttonDoors: Set<string>;
  collected: Set<string>;
  trail: { x1: number; y1: number; x2: number; y2: number; color: string }[];
  color: number;
  heldKeys: Record<string, number>;
  counter: number;
  hasKeys: boolean;
  buttonPressed: boolean;
  activeBot: number;
  bots: Bliep[] | null;
  fill: number;
}

export let world: World;
let setup: RunSetup;

const cellKey = (x: number, y: number) => x + "," + y;

export function parseBoard(rows: Board) {
  const rocks = new Set<string>();
  const stars: string[] = [];
  const doors = new Map<string, string>();
  const looseKeys = new Map<string, string>();
  const gates = new Map<string, string>();
  const buttons = new Set<string>();
  const buttonDoors = new Set<string>();
  const starts: Position[] = [[0, 0]];
  const goals: Position[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((tile, x) => {
      const key = cellKey(x, y);
      if (tile === "R" || tile === "r") starts[tile === "R" ? 0 : 1] = [x, y];
      else if (tile === "B" || tile === "b") goals[tile === "B" ? 0 : 1] = [x, y];
      else if (tile === "*") stars.push(key);
      else if (tile === "#") rocks.add(key);
      else if (tile === "K") buttons.add(key);
      else if (tile === "D") buttonDoors.add(key);
      else if (tile === "a" || tile === "c") looseKeys.set(key, tile);
      else if (tile === "A" || tile === "C") doors.set(key, tile.toLowerCase());
      else if (tile === "G" || tile === "O") gates.set(key, tile === "G" ? "and" : "or");
    }),
  );
  return {
    width: rows[0].length,
    height: rows.length,
    start: starts[0],
    goal: goals[0] || null,
    starts,
    goals,
    stars,
    rocks,
    doors,
    looseKeys,
    gates,
    buttons,
    buttonDoors,
  };
}

function emptyDrawingBoard() {
  return {
    width: 11,
    height: 11,
    start: [5, 5] as Position,
    goal: null,
    starts: [[5, 5]] as Position[],
    goals: [] as Position[],
    stars: [] as string[],
    rocks: new Set<string>(),
    doors: new Map<string, string>(),
    looseKeys: new Map<string, string>(),
    gates: new Map<string, string>(),
    buttons: new Set<string>(),
    buttonDoors: new Set<string>(),
  };
}

const newBliep = ([x, y]: Position, dir: number): Bliep => ({
  x,
  y,
  prevX: x,
  prevY: y,
  dir,
  face: DIRS[DIR_ORDER[dir]],
  bump: 0,
  bumpDir: [0, 0],
  jump: 0,
  sad: 0,
});

export function resetWorld(run: RunSetup) {
  setup = run;
  const base = run.mode === "draw" ? emptyDrawingBoard() : parseBoard(run.board as Board);
  const dir = DIR_ORDER.indexOf((run.mode === "level" && run.mission?.facing) || "right");
  world = {
    ...base,
    ...newBliep(base.start, dir),
    collected: new Set(),
    trail: [],
    color: 0,
    heldKeys: { a: 0, c: 0 },
    counter: 0,
    hasKeys: base.doors.size > 0 || base.looseKeys.size > 0 || base.gates.size > 0,
    buttonPressed: false,
    activeBot: 0,
    bots: base.starts.length > 1 ? base.starts.map(start => newBliep(start, dir)) : null,
    fill: base.stars.length ? 0 : 1,
  };
}

function absoluteDir(dir: string) {
  if (dir === "fwd") return DIR_ORDER[world.dir];
  if (dir === "lhand") return DIR_ORDER[(world.dir + 3) % 4];
  if (dir === "rhand") return DIR_ORDER[(world.dir + 1) % 4];
  return dir;
}

function blockAt(x: number, y: number): Blocked | null {
  if (x < 0 || y < 0 || x >= world.width || y >= world.height) return { why: "edge" };
  const key = cellKey(x, y);
  const gate = world.gates.get(key);
  const door = world.doors.get(key);
  if (world.rocks.has(key)) return { why: "rock" };
  if (otherBliepAt(x, y)) return { why: "otherBliep" };
  if (world.buttonDoors.has(key) && !world.buttonPressed) return { why: "buttonDoor" };
  if (gate && !gateOpen(gate)) return { why: "gate", gate };
  if (door && !world.heldKeys[door]) return { why: "door", color: door };
  return null;
}

function isFree(dir: string) {
  const [dx, dy] = DIRS[absoluteDir(dir)];
  return !blockAt(world.x + dx, world.y + dy);
}

export const gateOpen = (gate: string) =>
  gate === "and"
    ? world.heldKeys.a > 0 && world.heldKeys.c > 0
    : world.heldKeys.a > 0 || world.heldKeys.c > 0;

function starAt(dir: string) {
  const [dx, dy] = DIRS[absoluteDir(dir)];
  const key = cellKey(world.x + dx, world.y + dy);
  return world.stars.includes(key) && !world.collected.has(key);
}

function senses(dir: string, sense = "free") {
  const yes = isVar(sense)
    ? world.counter === 0
    : sense === "free" || sense === "nfree"
      ? isFree(dir)
      : starAt(dir);
  return sense[0] === "n" ? !yes : yes;
}

export function conditionHolds(node: ProgramNode) {
  const first = senses(node.dir as string, node.sense);
  if (!node.join) return first;
  const second = senses(node.second!.dir, node.second!.sense);
  return node.join === "and" ? first && second : first || second;
}

const BLIEP_FIELDS = ["x", "y", "prevX", "prevY", "dir", "face", "bump", "bumpDir", "jump", "sad"] as const;

export function activateBot(index: number) {
  if (!world.bots || world.activeBot === index) return;
  const bots = world.bots as unknown as Record<string, unknown>[];
  const active = world as unknown as Record<string, unknown>;
  BLIEP_FIELDS.forEach(field => {
    bots[world.activeBot][field] = active[field];
    active[field] = bots[index][field];
  });
  world.activeBot = index;
}

export const botAt = (index: number): Bliep => (index === world.activeBot ? world : world.bots![index]);

function onOwnGoal(index: number) {
  const goal = world.goals[index];
  const bot = botAt(index);
  return !!goal && bot.x === goal[0] && bot.y === goal[1];
}

const atGoal = () => onOwnGoal(world.activeBot);

const isWin = () =>
  (world.bots ? world.bots.every((_, i) => onOwnGoal(i)) : atGoal()) &&
  world.collected.size === world.stars.length;

const otherBliepAt = (x: number, y: number) =>
  !!world.bots && world.bots.some((_, i) => i !== world.activeBot && botAt(i).x === x && botAt(i).y === y);

function* execute(nodes: Program, chain: number[]): Generator<Signal> {
  for (const node of nodes) {
    if (node.type === "loop") {
      const times =
        node.source === "stars"
          ? world.collected.size
          : node.source === "var"
            ? world.counter
            : (node.times as number);
      if (node.source && node.source !== "num") yield { check: true, node, chain };
      for (let i = 0; i < Math.min(times, 50); i++) yield* execute(node.body!, chain.concat(node.id));
    } else if (node.type === "whileB") {
      if (!node.body!.length) {
        yield { empty: "while" };
        return;
      }
      let rounds = 0;
      while (conditionHolds(node)) {
        yield { check: true, node, chain };
        yield* execute(node.body!, chain.concat(node.id));
        if (++rounds > MAX_STEPS) {
          yield { forever: true };
          return;
        }
      }
      yield { check: true, node, chain };
    } else if (node.type === "until") {
      if (!node.body!.length) {
        yield { empty: "until" };
        return;
      }
      let rounds = 0;
      while (!atGoal()) {
        yield { check: true, node, chain };
        yield* execute(node.body!, chain.concat(node.id));
        if (++rounds > MAX_STEPS) {
          yield { forever: true };
          return;
        }
      }
    } else if (node.type === "if") {
      yield { check: true, node, chain };
      const branch = conditionHolds(node)
        ? node.body!
        : setup.mode === "level" && setup.mission?.noElse
          ? []
          : node.else!;
      yield* execute(branch, chain.concat(node.id));
    } else if (node.type === "func") {
      if (chain.length > 40) return;
      yield* execute(setup.magic, chain.concat(node.id));
    } else yield { node, chain };
  }
}

function doStep(node: ProgramNode): StepResult {
  const events: StepEvent[] = [];
  if (node.type === "color") {
    world.color = node.color as number;
    events.push({ type: "color" });
    return { ok: true, events };
  }
  if (node.type === "setvar" || node.type === "incvar" || node.type === "decvar") {
    world.counter =
      node.type === "setvar"
        ? (node.value as number)
        : node.type === "incvar"
          ? world.counter + 1
          : Math.max(0, world.counter - 1);
    events.push({ type: "counter", value: world.counter });
    return { ok: true, turn: true, events };
  }
  if (node.type === "wait") {
    events.push({ type: "wait" });
    return { ok: true, turn: true, events };
  }
  if (node.type === "turnL" || node.type === "turnR") {
    world.dir = (world.dir + (node.type === "turnL" ? 3 : 1)) % 4;
    world.face = DIRS[DIR_ORDER[world.dir]];
    events.push({ type: "turn", side: node.type === "turnL" ? "L" : "R" });
    return { ok: true, turn: true, events };
  }
  const dirName = node.type === "fwd" ? DIR_ORDER[world.dir] : node.type;
  const [dx, dy] = DIRS[dirName];
  world.face = [dx, dy];
  const x = world.x + dx;
  const y = world.y + dy;
  const blocked = blockAt(x, y);
  if (blocked) {
    world.bump = 1;
    world.bumpDir = [dx, dy];
    world.sad = 1;
    return { ok: false, events, ...blocked };
  }
  const key = cellKey(x, y);
  const door = world.doors.get(key);
  if (door) {
    world.heldKeys[door]--;
    world.doors.delete(key);
    events.push({ type: "door" });
  }
  if (setup.mode === "draw")
    world.trail.push({ x1: world.x, y1: world.y, x2: x, y2: y, color: COLORS[world.color] });
  world.prevX = world.x;
  world.prevY = world.y;
  world.x = x;
  world.y = y;
  if (world.buttons.has(key) && !world.buttonPressed) {
    world.buttonPressed = true;
    events.push({ type: "button" });
  }
  const looseKey = world.looseKeys.get(key);
  if (looseKey) {
    world.heldKeys[looseKey]++;
    world.looseKeys.delete(key);
    events.push({ type: "key" });
  } else if (world.stars.includes(key) && !world.collected.has(key)) {
    world.collected.add(key);
    events.push({ type: "star" });
  } else if (!door) events.push({ type: "move", drawColor: setup.mode === "draw" ? world.color : null });
  return { ok: true, events };
}

const blockedFailure = (result: StepResult, bot?: number): Failure => ({
  reason: "blocked",
  why: result.why as BlockedReason,
  gate: result.gate,
  color: result.color,
  ...(bot === undefined ? {} : { bot }),
});

function* playTwins(): Generator<StepUpdate, Outcome> {
  const runs = world.bots!.map((_, i) => {
    activateBot(i);
    return execute(setup.program, []);
  });
  const alive = runs.map(() => true);
  let moves = 0;
  let steps = 0;
  while (alive.some(Boolean)) {
    for (let i = 0; i < runs.length; i++) {
      if (!alive[i]) continue;
      activateBot(i);
      for (;;) {
        const { value: signal, done } = runs[i].next();
        if (done) {
          alive[i] = false;
          break;
        }
        if ("empty" in signal) return { reason: "empty", twins: true };
        if ("forever" in signal || ++steps > MAX_STEPS * 4) return { reason: "forever", twins: true };
        if (signal.check) {
          yield { step: signal };
          continue;
        }
        moves++;
        const result = doStep(signal.node);
        yield { step: signal, result };
        if (!result.ok) return blockedFailure(result, i);
        if (isWin()) return "win";
        break;
      }
    }
    if (moves >= MAX_STEPS * 2) return { reason: "tooManySteps", max: MAX_STEPS * 2, twins: true };
  }
  world.sad = 1;
  const left = world.stars.length - world.collected.size;
  return left ? { reason: "missingStars", left, twins: true } : { reason: "notAtGoal", twins: true };
}

export function* play(): Generator<StepUpdate, Outcome> {
  if (world.bots) return yield* playTwins();
  let moves = 0;
  let steps = 0;
  for (const signal of execute(setup.program, [])) {
    if ("empty" in signal) return { reason: "empty", block: signal.empty };
    if ("forever" in signal || ++steps > MAX_STEPS * 2) return { reason: "forever" };
    if (signal.check) {
      yield { step: signal };
      continue;
    }
    moves++;
    const result = doStep(signal.node);
    yield { step: signal, result };
    if (!result.ok) return blockedFailure(result);
    if (moves >= MAX_STEPS) return { reason: "tooManySteps", max: MAX_STEPS };
    if (setup.mode === "level" && isWin()) return "win";
  }
  if (setup.mode === "draw") return moves ? "win" : { reason: "nothingHappened", draw: true };
  if (!moves) return { reason: "nothingHappened", draw: false };
  const left = world.stars.length - world.collected.size;
  world.sad = 1;
  return left ? { reason: "missingStars", left } : { reason: "notAtGoal" };
}

export function simulate(
  missionIndex: number,
  spec: Spec,
  magicSpec: Spec = [],
  boards: Board[] | null = null,
  mission: Mission | null = null,
) {
  return runHeadless(missionIndex, fromSpec(spec), fromSpec(magicSpec), boards, mission);
}

export function hasLooseRepeat(
  missionIndex: number,
  program: Program,
  magic: Program,
  boards: Board[] | null,
  mission: Mission | null = null,
) {
  const repeats: ProgramNode[] = [];
  const collect = (list: Program) =>
    list.forEach(node => {
      if (node.type === "loop" && (!node.source || node.source === "num")) repeats.push(node);
      if (node.body) collect(node.body);
      if (node.else) collect(node.else);
    });
  collect(program);
  collect(magic);
  return repeats.some(node => {
    node.times = (node.times as number) - 1;
    try {
      return runHeadless(missionIndex, program, magic, boards, mission).every(outcome => outcome === "win");
    } finally {
      node.times++;
    }
  });
}

export function starsFor(
  missionIndex: number,
  spec: Spec,
  magicSpec: Spec = [],
  boards: Board[] | null = null,
  mission: Mission | null = null,
) {
  const program = fromSpec(spec);
  const magic = fromSpec(magicSpec);
  if (runHeadless(missionIndex, program, magic, boards, mission).some(outcome => outcome !== "win")) return 0;
  const target = mission || MISSIONS[missionIndex];
  const loose = hasLooseRepeat(missionIndex, program, magic, boards, mission);
  if (target.start)
    return Math.max(
      1,
      fixScore(target, changesFor(target, fromSpec(spec), fromSpec(magicSpec))) - (loose ? 1 : 0),
    );
  return scoreFor(target, countSpec(spec) + countSpec(magicSpec), loose);
}

export function runHeadless(
  missionIndex: number,
  program: Program,
  magic: Program,
  boards: Board[] | null = null,
  mission: Mission | null = null,
  onStep: ((update: StepUpdate | null, board: number) => void) | null = null,
): Outcome[] {
  const kept = { world, setup };
  const target = mission || MISSIONS[missionIndex];
  const allBoards = boards || target.boards || [target.board as Board];
  try {
    return allBoards.map((board, b) => {
      resetWorld({ mode: "level", mission: target, board, program, magic });
      const run = play();
      if (onStep) onStep(null, b);
      for (;;) {
        const { value, done } = run.next();
        if (done) return value;
        if (onStep) onStep(value, b);
      }
    });
  } finally {
    ({ world, setup } = kept);
  }
}

export function scoreFor(mission: Mission, blocks: number, loose = false) {
  const par = mission.par;
  const stars = blocks <= par ? 3 : blocks <= par + Math.max(2, Math.ceil(par * 0.3)) ? 2 : 1;
  return Math.max(1, stars - (loose ? 1 : 0));
}
