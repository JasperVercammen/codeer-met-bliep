import type {
  Board,
  Join,
  Mission,
  MissionFlags,
  Program,
  ProgramNode,
  Sense,
  SenseDir,
  Spec,
  SpecItem,
} from "./types.ts";
import type { StepUpdate } from "./engine.ts";
import { t } from "../../core/i18n/index.ts";
import { blockLabel, joinText } from "./text.ts";
import { botAt, conditionHolds, runHeadless, simulate, world } from "./engine.ts";
import { featuresOf, newFeatures } from "./features.ts";
import { stair } from "./levels/generators.ts";
import { activePilot, storageKey } from "../../core/pilots.ts";

const SEEN_KEY = "bliep-uitleg";

export interface LessonDemo {
  boards: Board[];
  spec: Spec;
  magic?: Spec;
}

export interface LessonPractice extends LessonDemo {
  choices: SpecItem[];
  correctChoice: number;
}

export interface Lesson {
  id: string;
  features: string[];
  flags?: MissionFlags;
  demo: LessonDemo;
  practice: LessonPractice;
}

export type LessonPart = "demo" | "practice";

export const LESSONS: Lesson[] = [
  {
    id: "herhaal",
    features: ["b:loop"],
    demo: { boards: [["R....B"]], spec: [{ loop: 5, body: ["right"] }] },
    practice: {
      boards: [["R...B"]],
      spec: ["?"],
      choices: [
        { loop: 2, body: ["right"] },
        { loop: 3, body: ["right"] },
        { loop: 4, body: ["right"] },
      ],
      correctChoice: 2,
    },
  },
  {
    id: "toverblok",
    features: ["b:func"],
    demo: { boards: [["R..", "...", "..B"]], magic: ["right", "down"], spec: ["func", "func"] },
    practice: {
      boards: [["R...", "....", "....", "...B"]],
      magic: ["right", "down"],
      spec: ["func", "?", "func"],
      choices: ["right", "func", "down"],
      correctChoice: 1,
    },
  },
  {
    id: "tot",
    features: ["b:until"],
    demo: { boards: [["R..B"], ["R.....B"]], spec: [{ until: ["right"] }] },
    practice: {
      boards: [stair(2), stair(3)],
      spec: [{ until: ["right", "?"] }],
      choices: ["up", "down", "right"],
      correctChoice: 1,
    },
  },
  {
    id: "als",
    features: ["b:if"],
    demo: { boards: [["R.#", "..B"]], spec: [{ until: [{ if: "right", then: ["right"], else: ["down"] }] }] },
    practice: {
      boards: [
        ["R..#", "...B"],
        ["R#..", "...B"],
      ],
      spec: [{ until: [{ if: "right", then: ["right"], else: ["?"] }] }],
      choices: ["up", "down", "left"],
      correctChoice: 1,
    },
  },
  {
    id: "niet",
    features: ["s:nfree"],
    demo: {
      boards: [["R.#.", "...B"]],
      spec: [{ until: [{ if: "right", sense: "nfree", then: ["down"], else: [] }, "right"] }],
    },
    practice: {
      boards: [["R.", "#.", "..", ".B"]],
      spec: [{ until: [{ if: "down", sense: "nfree", then: ["?"], else: [] }, "down"] }],
      choices: ["left", "right", "up"],
      correctChoice: 1,
    },
  },
  {
    id: "enof",
    features: ["j:join"],
    demo: {
      boards: [["R..", "##.", "..B"]],
      spec: [
        {
          until: [
            {
              if: "right",
              join: "and",
              second: { dir: "down", sense: "nfree" },
              then: ["right"],
              else: ["down"],
            },
          ],
        },
      ],
    },
    practice: {
      boards: [["R..", "*..", "..B"]],
      spec: [
        {
          until: [
            {
              if: "right",
              join: "?",
              second: { dir: "down", sense: "nfree" },
              then: ["right"],
              else: ["down"],
            },
          ],
        },
      ],
      choices: ["or", "and"],
      correctChoice: 1,
    },
  },
  {
    id: "ster",
    features: ["s:star", "s:nstar"],
    demo: {
      boards: [["R...", ".*..", "..*B"]],
      spec: [{ until: [{ if: "down", sense: "star", then: ["down"], else: ["right"] }] }],
    },
    practice: {
      boards: [["R*.", ".**", "..B"]],
      spec: [{ until: [{ if: "right", sense: "star", then: ["right"], else: ["?"] }] }],
      choices: ["up", "left", "down"],
      correctChoice: 2,
    },
  },
  {
    id: "draai",
    features: ["b:fwd", "b:turnL", "b:turnR"],
    flags: { turn: true, facing: "right" },
    demo: { boards: [["R.", "..", ".B"]], spec: ["fwd", "turnR", "fwd", "fwd"] },
    practice: {
      boards: [["R..", "..B"]],
      spec: ["fwd", "fwd", "?", "fwd"],
      choices: ["turnL", "fwd", "turnR"],
      correctChoice: 2,
    },
  },
  {
    id: "zolang",
    features: ["b:whileB"],
    demo: {
      boards: [["R..", "...", "..B"]],
      spec: [
        { while: "right", body: ["right"] },
        { while: "down", body: ["down"] },
      ],
    },
    practice: {
      boards: [
        ["R..", "..B"],
        ["R....", "....B"],
      ],
      spec: [{ while: "down", body: ["down"] }, "?"],
      choices: ["right", { while: "right", body: ["right"] }, { loop: 2, body: ["right"] }],
      correctChoice: 1,
    },
  },
  {
    id: "sterteller",
    features: ["l:stars"],
    flags: { loopSources: ["stars"] },
    demo: {
      boards: [["R**.", "....", "...B"]],
      spec: [
        { while: "right", body: ["right"] },
        { loop: "stars", body: ["down"] },
      ],
    },
    practice: {
      boards: [
        ["R*..", "...B"],
        ["R***", "....", "....", "...B"],
      ],
      spec: [{ while: "right", body: ["right"] }, "?"],
      choices: [{ loop: 1, body: ["down"] }, { loop: "stars", body: ["down"] }, "down"],
      correctChoice: 1,
    },
  },
  {
    id: "teller",
    features: ["b:setvar", "b:incvar", "l:var"],
    flags: { counter: true, loopSources: ["var"] },
    demo: {
      boards: [["R*..", "...*", "...B"]],
      spec: [{ setvar: 1 }, { loop: 2, body: [{ loop: "var", body: ["right"] }, "down", "incvar"] }],
    },
    practice: {
      boards: [["R.*...", ".....*", ".....B"]],
      spec: ["?", { loop: 2, body: [{ loop: "var", body: ["right"] }, "down", "incvar"] }],
      choices: [{ setvar: 0 }, { setvar: 1 }, { setvar: 2 }],
      correctChoice: 2,
    },
  },
  {
    id: "aftellen",
    features: ["b:decvar", "s:zero", "s:nzero"],
    flags: { counter: true },
    demo: {
      boards: [["R...", "...B"]],
      spec: [{ setvar: 3 }, { while: "right", sense: "nzero", body: ["right", "decvar"] }, "down"],
    },
    practice: {
      boards: [["R....", "..B.."]],
      spec: [{ setvar: 2 }, { while: "right", sense: "nzero", body: ["right", "?"] }, "down"],
      choices: ["incvar", "right", "decvar"],
      correctChoice: 2,
    },
  },
  {
    id: "wacht",
    features: ["b:wait"],
    demo: {
      boards: [["R.K.B", "#####", "rD..b"]],
      spec: [{ until: [{ if: "right", then: ["right"], else: ["wait"] }] }],
    },
    practice: {
      boards: [["R..K.B", "######", "r.D..b"]],
      spec: [{ until: [{ if: "right", then: ["right"], else: ["?"] }] }],
      choices: ["up", "wait", "down"],
      correctChoice: 1,
    },
  },
];

export const fillGap = (spec: Spec, choice: SpecItem): Spec =>
  JSON.parse(JSON.stringify(spec).replace('"?"', JSON.stringify(choice)));

const lessonsCovering = (features: string[]) =>
  LESSONS.filter(lesson => lesson.features.some(feature => features.includes(feature)));

export const lessonsIntroducedAt = (missionIndex: number) => lessonsCovering(newFeatures(missionIndex));
export const lessonsAbout = (mission: Mission) => lessonsCovering(featuresOf(mission));

const seenKey = () => storageKey(SEEN_KEY, activePilot()?.id ?? null);

function seenLessons(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(seenKey()) || "[]"));
  } catch {
    return new Set();
  }
}

export const pendingLessons = (missionIndex: number) => {
  const seen = seenLessons();
  return lessonsIntroducedAt(missionIndex).filter(lesson => !seen.has(lesson.id));
};

export function markLessonsSeen(lessons: Lesson[]) {
  const seen = seenLessons();
  lessons.forEach(lesson => seen.add(lesson.id));
  try {
    localStorage.setItem(seenKey(), JSON.stringify([...seen]));
  } catch {}
}

const lessonMission = (lesson: Lesson, boards: Board[]) => ({ ...(lesson.flags || {}), boards }) as Mission;

export function lessonResults(lesson: Lesson, part: LessonPart, spec?: Spec) {
  const { boards, magic } = lesson[part];
  return simulate(0, spec || lesson[part].spec, magic || [], boards, lessonMission(lesson, boards));
}

const askText = (node: { dir: SenseDir; sense?: Sense }) =>
  t(`ask.${node.sense ?? "free"}`, { dir: blockLabel(t, node.dir) });

function questionText(node: ProgramNode) {
  if (node.type === "until") return t("ask.until");
  if (node.type === "loop") {
    if (node.source === "stars") return t("ask.stars", { count: world.collected.size });
    return t("ask.counter", { count: world.counter });
  }
  let question = askText(node as { dir: SenseDir; sense?: Sense });
  if (node.join && node.second) question += ` ${joinText(t, node.join as Join)} ${askText(node.second)}`;
  return (
    question.charAt(0).toUpperCase() +
    question.slice(1) +
    "? " +
    t(conditionHolds(node) ? "ask.yes" : "ask.no")
  );
}

export interface LessonFrame {
  nodeIds: number[];
  question: string | null;
  nodeType: string | null;
  ok: boolean;
  moved: boolean;
  bots: { x: number; y: number; dir: number }[];
  activeBot: number;
  collected: string[];
  counter: number;
  buttonPressed: boolean;
}

function frameOf(update: StepUpdate | null): LessonFrame {
  const bots = world.bots ? world.bots.map((_, k) => botAt(k)) : [world];
  return {
    nodeIds: update ? [update.step.node.id, ...update.step.chain] : [],
    question: update && update.step.check ? questionText(update.step.node) : null,
    nodeType: update ? update.step.node.type : null,
    ok: !(update && update.result && !update.result.ok),
    moved: !!(update && update.result),
    bots: bots.map(bot => ({ x: bot.x, y: bot.y, dir: bot.dir })),
    activeBot: world.activeBot,
    collected: [...world.collected],
    counter: world.counter,
    buttonPressed: world.buttonPressed,
  };
}

export function lessonTrace(lesson: Lesson, part: LessonPart, program: Program, magic: Program) {
  const { boards } = lesson[part];
  const frames: LessonFrame[][] = boards.map(() => []);
  const outcomes = runHeadless(0, program, magic, boards, lessonMission(lesson, boards), (update, board) =>
    frames[board].push(frameOf(update)),
  );
  return frames.map((boardFrames, board) => ({ frames: boardFrames, outcome: outcomes[board] }));
}
