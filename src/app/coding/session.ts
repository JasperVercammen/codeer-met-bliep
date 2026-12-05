import type { Board, BlockType, Mission, Program, ProgramNode } from "../../universes/coding/types.ts";
import { CONTAINERS, COLORS, DIR_ORDER, REL_ORDER } from "../../universes/coding/defs.ts";
import {
  type Outcome,
  hasLooseRepeat,
  play,
  resetWorld,
  scoreFor,
  world,
} from "../../universes/coding/engine.ts";
import {
  type Target,
  type Workspace,
  findNode,
  inMagic,
  listAt,
  makeNode,
  totalBlocks,
} from "../../universes/coding/editing.ts";
import { sensesOf } from "../../universes/coding/features.ts";
import { walkthroughOf } from "../../universes/coding/levels/daily.ts";
import { MISSIONS, NUDGES } from "../../universes/coding/levels/index.ts";
import { changesFor, fixPar, fixScore, fromSpec, nextId, usesMagic } from "../../universes/coding/program.ts";
import { recordMissionEvent } from "../../core/analytics.ts";
import { createSignal } from "../../core/store.ts";
import { beep } from "../../core/sound.ts";
import { failMessage } from "./messages.ts";
import { failSound, stepSounds } from "./sounds.ts";

export type Mood = "good" | "bad" | "hint" | "";
export type BoardStatus = "ok" | "fail" | undefined;
export type NodeAction =
  "del" | "plus" | "minus" | "src" | "cycle" | "dir" | "dir2" | "sense" | "sense2" | "join";

export interface WinInfo {
  mission: Mission;
  index: number;
  score: number;
  blocks: number;
  previous: number;
  loose: boolean;
  changes: number | null;
  fixPar: number | null;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const cycle = <T>(items: T[], value: T) => items[(items.indexOf(value) + 1) % items.length];

let exampleIndex = 0;

const workspaces = new Map<number | "draw", Workspace>();
let fast = false;

function workspaceFor(index: number | null): Workspace {
  const key = index === null ? "draw" : index;
  let workspace = workspaces.get(key);
  const mission = index === null ? null : MISSIONS[index];
  const emptied = !!workspace && !!mission?.start && !workspace.program.length && !workspace.magic.length;
  if (!workspace || emptied) {
    workspace = {
      program: fromSpec((mission && mission.start) || []),
      magic: fromSpec((mission && mission.startMagic) || []),
    };
    workspaces.set(key, workspace);
  }
  return workspace;
}

export class MissionSession {
  readonly mission: Mission | null;
  readonly index: number | null;
  workspace: Workspace;
  target: Target = null;
  running = false;
  layout = 0;
  nudges = 0;
  failedRuns = 0;
  boards: Board[] = [];
  boardIndex = 0;
  status: BoardStatus[] = [];
  crashId: number | null = null;
  probe: boolean;
  hintStep = 0;
  message = "";
  mood: Mood = "";
  version = 0;
  private runId = 0;
  private lastBump: number | null = null;
  private readonly signal = createSignal();
  onWin: ((info: WinInfo) => void) | null = null;

  constructor(index: number | null) {
    this.index = index;
    this.mission = index === null ? null : MISSIONS[index];
    this.workspace = workspaceFor(index);
    const mission = this.mission;
    this.probe =
      !!mission && !!mission.start && changesFor(mission, this.workspace.program, this.workspace.magic) === 0;
    this.boards = mission
      ? mission.generateBoards
        ? mission.generateBoards()
        : mission.boards || [mission.board as Board]
      : [];
    this.message = mission
      ? mission.hint
      : "Hier mag je alles! Laat Bliep een tekening maken. Weet je niet hoe? Druk op Voorbeeld.";
    this.resetBoard();
  }

  subscribe = (listener: () => void) => this.signal.subscribe(listener);
  snapshot = () => this.version;

  private changed() {
    this.version++;
    this.signal.emit();
  }

  get mode(): "level" | "draw" {
    return this.mission ? "level" : "draw";
  }
  get relative() {
    return !!this.mission && !!this.mission.turn;
  }
  get hasMagic() {
    return !this.mission || !!this.mission.func;
  }
  get noElse() {
    return !!this.mission && !!this.mission.noElse;
  }
  get blocks() {
    return totalBlocks(this.workspace, this.hasMagic, !this.noElse);
  }
  get changes() {
    return this.mission && this.mission.start
      ? changesFor(this.mission, this.workspace.program, this.workspace.magic)
      : null;
  }
  get senseOptions() {
    return sensesOf(this.mission || ({} as Mission));
  }
  get loopSources() {
    return this.mission ? ["num", ...(this.mission.loopSources || [])] : ["num", "var"];
  }

  say(message: string, mood: Mood = "") {
    this.message = message;
    this.mood = mood;
    this.changed();
  }

  get fast() {
    return fast;
  }

  resetBoard() {
    this.layout++;
    resetWorld({
      mode: this.mode,
      mission: this.mission,
      board: this.mode === "draw" ? null : this.boards[this.boardIndex],
      program: this.workspace.program,
      magic: this.workspace.magic,
    });
  }

  private validTarget() {
    if (this.target !== null && this.target !== "fn" && !findNode(this.workspace, parseInt(this.target, 10)))
      this.target = null;
  }

  private edited() {
    this.runId++;
    this.crashId = null;
    if (!this.running) {
      this.status = [];
      this.resetBoard();
    }
    this.validTarget();
    this.changed();
  }

  private lookFirst() {
    if (!this.probe || this.mode !== "level") return false;
    this.nudges++;
    this.say("Eerst speuren! Druk op Start en kijk waar Bliep misloopt. Daarna mag je repareren.", "bad");
    beep(260, 0.08, "triangle", 0.04);
    return true;
  }

  private noSelfMagic() {
    this.say("Een toverblok kan zichzelf niet gebruiken. Zet het in ‘Mijn programma’.", "bad");
    beep(180, 0.15, "sawtooth");
  }

  addBlock(type: BlockType, target: Target = this.target, index: number | null = null) {
    if (this.running || this.lookFirst()) return;
    if (type === "func" && inMagic(this.workspace, target)) return this.noSelfMagic();
    const node = makeNode(type, this.workspace, this.relative);
    const list = listAt(this.workspace, target) || this.workspace.program;
    if (index === null) list.push(node);
    else list.splice(index, 0, node);
    if (CONTAINERS.includes(type)) this.target = String(node.id);
    beep(CONTAINERS.includes(type) ? 440 : 660, 0.05, "triangle", 0.05);
    this.edited();
  }

  select(target: Target) {
    if (this.running) return;
    this.target = target;
    this.validTarget();
    this.changed();
  }

  act(id: number, action: NodeAction) {
    if (this.running || this.lookFirst()) return;
    const found = findNode(this.workspace, id);
    if (!found) return;
    const node = found.node;
    const order = REL_ORDER.includes(node.dir as string) ? REL_ORDER : DIR_ORDER;
    if (action === "del") {
      found.list.splice(found.index, 1);
      beep(220, 0.06, "triangle");
    }
    if (action === "plus") {
      if (node.type === "setvar") node.value = Math.min(10, (node.value as number) + 1);
      else node.times = Math.min(10, (node.times as number) + 1);
      beep(560, 0.04, "triangle");
    }
    if (action === "minus") {
      if (node.type === "setvar") node.value = Math.max(0, (node.value as number) - 1);
      else node.times = Math.max(2, (node.times as number) - 1);
      beep(500, 0.04, "triangle");
    }
    if (action === "src") {
      node.source = cycle(this.loopSources, node.source || "num") as typeof node.source;
      beep(650, 0.04, "triangle");
    }
    if (action === "cycle") {
      node.color = ((node.color as number) + 1) % COLORS.length;
      beep(700, 0.04, "triangle");
    }
    if (action === "dir") {
      node.dir = cycle(order, node.dir as string) as typeof node.dir;
      beep(600, 0.04, "triangle");
    }
    if (action === "dir2" && node.second) {
      node.second.dir = cycle(order, node.second.dir) as typeof node.second.dir;
      beep(600, 0.04, "triangle");
    }
    if (action === "sense") {
      node.sense = cycle(this.senseOptions, node.sense || "free");
      beep(640, 0.04, "triangle");
    }
    if (action === "sense2" && node.second) {
      node.second.sense = cycle(this.senseOptions, node.second.sense);
      beep(640, 0.04, "triangle");
    }
    if (action === "join") {
      node.join = !node.join ? "and" : node.join === "and" ? "or" : null;
      if (node.join && !node.second) node.second = { dir: node.dir!, sense: "free" };
      if (!node.join) node.second = null;
      beep(node.join ? 680 : 300, 0.05, "triangle");
    }
    this.edited();
  }

  move(id: number, target: Target, index: number) {
    if (this.running || this.lookFirst()) return;
    const found = findNode(this.workspace, id);
    const list = listAt(this.workspace, target);
    if (!found || !list) return;
    if (usesMagic(found.node) && inMagic(this.workspace, target)) return this.noSelfMagic();
    const [node] = found.list.splice(found.index, 1);
    list.splice(index, 0, node);
    beep(620, 0.05, "triangle", 0.04);
    this.edited();
  }

  undo() {
    if (this.running || this.lookFirst()) return;
    const list = listAt(this.workspace, this.target) || this.workspace.program;
    if (list.length) list.pop();
    else if (this.target !== null && this.target !== "fn") {
      const found = findNode(this.workspace, parseInt(this.target, 10));
      if (found) found.list.splice(found.index, 1);
      this.target = null;
    } else return;
    beep(220, 0.06, "triangle");
    this.edited();
  }

  clear() {
    if (this.running) return;
    const mission = this.mission;
    if (mission && mission.start) {
      this.workspace.program.splice(0, Infinity, ...fromSpec(mission.start));
      this.workspace.magic.splice(0, Infinity, ...fromSpec(mission.startMagic || []));
      this.target = null;
      this.edited();
      this.say(
        "Het kapotte programma staat er weer. Je hoeft niets opnieuw te bouwen: zoek het foutje en verander alleen dat.",
      );
      return;
    }
    this.workspace.program.length = 0;
    this.workspace.magic.length = 0;
    this.target = null;
    this.edited();
    this.say(mission ? mission.hint : "Leeg tekenblad. Wat ga je maken?");
  }

  replace(program: Program, magic: Program) {
    if (this.running) return;
    this.workspace.program.splice(0, Infinity, ...program);
    this.workspace.magic.splice(0, Infinity, ...magic);
    this.target = null;
    this.edited();
  }

  hint() {
    const mission = this.mission;
    if (!mission) {
      this.say(
        "Probeer eens een toverblok dat een vierkantje tekent, en gebruik het een paar keer. Of druk op Voorbeeld.",
        "hint",
      );
      return;
    }
    const index = this.index as number;
    if (this.hintStep < 2) recordMissionEvent(mission, index, this.hintStep === 0 ? "hint" : "oplossing");
    if (this.hintStep === 0 && mission.start) {
      const par = fixPar(mission);
      this.say(
        `Je hoeft maar ${par} ${par === 1 ? "ding" : "dingen"} te veranderen. Doe alsof jij Bliep bent en volg het programma blok voor blok. Klik nog een keer op Hint als je de oplossing wilt zien.`,
        "hint",
      );
    } else if (this.hintStep === 0)
      this.say(
        `Met ${mission.par} blokken krijg je 3 sterren. ${NUDGES[mission.planet]} Klik nog een keer op Hint als je de oplossing wilt zien.`,
        "hint",
      );
    else
      this.say(
        "Oplossing: " + (mission.walkthrough || walkthroughOf(mission.solution, mission.magicSolution)),
        "hint",
      );
    this.hintStep = Math.min(2, this.hintStep + 1);
  }

  example() {
    if (this.running) return;
    const loop = (type: BlockType, times: number, source: "num" | "var" = "num"): ProgramNode => ({
      id: nextId(),
      type: "loop",
      times,
      source,
      body: [{ id: nextId(), type }],
    });
    const node = (type: BlockType, extra: Partial<ProgramNode> = {}): ProgramNode => ({
      id: nextId(),
      type,
      ...extra,
    });
    exampleIndex = (exampleIndex + 1) % 2;
    if (exampleIndex === 0) {
      this.replace(
        [
          node("setvar", { value: 1 }),
          {
            ...loop("right", 5),
            body: [
              node("color", { color: 0 }),
              loop("right", 3, "var"),
              loop("down", 3, "var"),
              node("incvar"),
              node("color", { color: 2 }),
              loop("left", 3, "var"),
              loop("up", 3, "var"),
              node("incvar"),
            ],
          },
        ],
        [],
      );
      this.say(
        "Dit voorbeeld tekent een spiraal met de teller: elke kant wordt een stapje langer. Druk op Start!",
      );
      return;
    }
    this.replace(
      [
        node("color", { color: 0 }),
        node("func"),
        node("up"),
        node("left"),
        node("color", { color: 2 }),
        { ...loop("right", 2), body: [node("func"), node("right"), node("right"), node("right")] },
      ],
      [loop("up", 2), loop("right", 2), loop("down", 2), loop("left", 2)],
    );
    this.say(
      "Dit voorbeeld gebruikt een toverblok dat een vierkantje tekent. Druk op Start! Verander daarna de getallen.",
    );
  }

  toggleFast() {
    fast = !fast;
    this.changed();
  }

  showBoard(index: number) {
    if (this.running) return;
    this.boardIndex = index;
    this.resetBoard();
    this.changed();
  }

  stop() {
    this.runId++;
    this.running = false;
    this.current = [];
    this.changed();
  }

  current: number[] = [];

  private async runBoard(id: number): Promise<Outcome | "abort"> {
    const run = play();
    this.lastBump = null;
    for (;;) {
      if (id !== this.runId) return "abort";
      const { value, done } = run.next();
      if (done) {
        if (value !== "win") failSound(value, beep);
        return value;
      }
      if (value.result) stepSounds(value.result.events, beep);
      this.current = [value.step.node.id, ...value.step.chain];
      if (value.result && !value.result.ok) this.lastBump = value.step.node.id;
      this.changed();
      await sleep(
        !value.result ? (fast ? 80 : 200) : value.result.turn ? (fast ? 120 : 300) : fast ? 170 : 420,
      );
    }
  }

  async run() {
    if (this.running) {
      this.runId++;
      this.running = false;
      this.current = [];
      this.say("Gestopt. Pas je programma aan en probeer opnieuw.");
      return;
    }
    if (!this.workspace.program.length) {
      this.say("Je programma is nog leeg. Klik of sleep eerst een paar blokken!", "bad");
      return;
    }
    const mission = this.mission;
    if (mission && mission.generateBoards) {
      this.boards = mission.generateBoards();
      this.boardIndex = 0;
    }
    const first = this.probe;
    this.probe = false;
    this.crashId = null;
    this.status = [];
    this.target = null;
    const id = ++this.runId;
    this.running = true;
    const count = this.mode === "draw" ? 1 : this.boards.length;
    for (let b = 0; b < count; b++) {
      if (this.mode === "level") this.boardIndex = b;
      this.resetBoard();
      this.say(
        this.mode === "draw" ? "Bliep tekent…" : count > 1 ? `Bord ${b + 1} van ${count}…` : "Bliep rijdt…",
      );
      await sleep(280);
      if (id !== this.runId) return;
      const outcome = await this.runBoard(id);
      if (outcome === "abort") return;
      if (outcome !== "win") {
        this.running = false;
        this.current = [];
        let message = (count > 1 ? `Bord ${b + 1}: ` : "") + failMessage(outcome);
        if (mission) {
          this.status[b] = "fail";
          this.crashId = this.lastBump;
          if (this.crashId !== null) message += " Het blok met de rode rand was aan de beurt.";
          if (mission.start)
            message = first
              ? (this.crashId !== null ? "Gevonden! " : "Zie je wat er misgaat? ") +
                message +
                " Nu jij: verander alleen wat fout is."
              : message + " Nog niet helemaal gerepareerd.";
          else if (++this.failedRuns === 2) message += " Tip: " + NUDGES[mission.planet];
        }
        this.say(message, "bad");
        return;
      }
      if (mission) this.status[b] = "ok";
      if (b < count - 1) {
        beep(784, 0.08, "triangle");
        beep(988, 0.1, "triangle", 0.04, 0.08);
        this.say(`Bord ${b + 1} gelukt! Op naar het volgende.`, "good");
        await sleep(900);
        if (id !== this.runId) return;
      }
    }
    this.running = false;
    this.current = [];
    if (!mission) {
      this.say("Klaar! Mooi gemaakt. Verander iets en kijk wat er gebeurt.", "good");
      beep(660, 0.08, "triangle");
      beep(880, 0.12, "triangle", 0.04, 0.09);
      return;
    }
    this.win(id);
  }

  private win(id: number) {
    const mission = this.mission as Mission;
    const index = this.index as number;
    const loose = hasLooseRepeat(index, this.workspace.program, this.workspace.magic, this.boards);
    const blocks = this.blocks;
    const changes = this.changes;
    const score = mission.start
      ? Math.max(1, fixScore(mission, changes as number) - (loose ? 1 : 0))
      : scoreFor(mission, blocks, loose);
    world.jump = 1;
    this.say(
      this.boards.length > 1
        ? "Joepie! Je programma werkt op alle borden!"
        : world.bots
          ? "Joepie! Allebei de Blieps hebben weer stroom!"
          : "Joepie! Bliep heeft weer stroom!",
      "good",
    );
    setTimeout(() => {
      if (id === this.runId && this.onWin)
        this.onWin({
          mission,
          index,
          score,
          blocks,
          previous: 0,
          loose,
          changes,
          fixPar: mission.start ? fixPar(mission) : null,
        });
    }, 700);
  }
}
