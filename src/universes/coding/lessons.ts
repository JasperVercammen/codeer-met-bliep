import type { Board, Mission, MissionFlags, Program, ProgramNode, Sense, Spec, SpecItem } from "./types.ts";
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
  ask: string;
  choices: SpecItem[];
  correctChoice: number;
}

export interface Lesson {
  id: string;
  features: string[];
  flags?: MissionFlags;
  title: string;
  say: string[];
  demo: LessonDemo;
  practice: LessonPractice;
}

export type LessonPart = "demo" | "practice";

export const LESSONS: Lesson[] = [
  {
    id: "herhaal",
    features: ["b:loop"],
    title: "Het herhaal-blok",
    say: ["Het oranje blok doet wat erin zit een paar keer.", "Zo heb je veel minder blokken nodig."],
    demo: { boards: [["R....B"]], spec: [{ loop: 5, body: ["right"] }] },
    practice: {
      ask: "Hoe vaak moet Bliep naar rechts?",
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
    title: "Het toverblok",
    say: [
      "In het paarse toverblok bouw je zelf een paar stappen.",
      "Zet je het toverblok in je programma? Dan doet Bliep al die stappen.",
    ],
    demo: { boards: [["R..", "...", "..B"]], magic: ["right", "down"], spec: ["func", "func"] },
    practice: {
      ask: "Welk blok hoort op het vraagteken?",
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
    title: "Herhaal tot de batterij",
    say: [
      "Dit blok herhaalt tot Bliep bij de batterij is.",
      "Zo werkt één programma op korte én lange borden.",
    ],
    demo: { boards: [["R..B"], ["R.....B"]], spec: [{ until: ["right"] }] },
    practice: {
      ask: "Bliep moet de trap af. Welk blok mist er?",
      boards: [stair(2), stair(3)],
      spec: [{ until: ["right", "?"] }],
      choices: ["up", "down", "right"],
      correctChoice: 1,
    },
  },
  {
    id: "als",
    features: ["b:if"],
    title: "Als … dan … anders",
    say: [
      "Met het gele blok kijkt Bliep eerst om zich heen.",
      "Is de weg vrij? Dan doet hij de blokken bovenaan.",
      "Niet vrij? Dan doet hij de blokken bij ‘anders’.",
    ],
    demo: { boards: [["R.#", "..B"]], spec: [{ until: [{ if: "right", then: ["right"], else: ["down"] }] }] },
    practice: {
      ask: "Wat moet Bliep doen als rechts niet vrij is?",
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
    title: "Niet",
    say: [
      "‘niet’ draait de vraag om.",
      "Niet vrij? Dan staat er iets in de weg.",
      "Klik in het als-blok op ‘vrij is’ om ‘niet’ te kiezen.",
    ],
    demo: {
      boards: [["R.#.", "...B"]],
      spec: [{ until: [{ if: "right", sense: "nfree", then: ["down"], else: [] }, "right"] }],
    },
    practice: {
      ask: "Bliep rijdt omlaag. Wat doet hij als omlaag niet vrij is?",
      boards: [["R.", "#.", "..", ".B"]],
      spec: [{ until: [{ if: "down", sense: "nfree", then: ["?"], else: [] }, "down"] }],
      choices: ["left", "right", "up"],
      correctChoice: 1,
    },
  },
  {
    id: "enof",
    features: ["j:join"],
    title: "En / of",
    say: [
      "Met ‘en’ of ‘of’ stelt Bliep twee vragen tegelijk.",
      "Bij ‘en’ moeten allebei de antwoorden ja zijn.",
      "Bij ‘of’ is één ja genoeg.",
    ],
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
      ask: "Kies ‘en’ of ‘of’. Bliep moet de ster pakken!",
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
    title: "Ligt er een ster?",
    say: [
      "Bliep kan ook kijken of er een ster naast hem ligt.",
      "Zo volgt hij een spoor van sterren.",
      "Klik in het als-blok op ‘vrij is’ en kies ‘een ster ligt’.",
    ],
    demo: {
      boards: [["R...", ".*..", "..*B"]],
      spec: [{ until: [{ if: "down", sense: "star", then: ["down"], else: ["right"] }] }],
    },
    practice: {
      ask: "Volg de sterren. Wat doet Bliep als er rechts geen ster ligt?",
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
    title: "Vooruit en draaien",
    say: [
      "Nu denk je zoals Bliep zelf.",
      "‘vooruit’ gaat naar waar zijn neus wijst.",
      "‘draai’ laat hem op zijn plek draaien.",
    ],
    demo: { boards: [["R.", "..", ".B"]], spec: ["fwd", "turnR", "fwd", "fwd"] },
    practice: {
      ask: "Welk blok brengt Bliep bij de batterij?",
      boards: [["R..", "..B"]],
      spec: ["fwd", "fwd", "?", "fwd"],
      choices: ["turnL", "fwd", "turnR"],
      correctChoice: 2,
    },
  },
  {
    id: "zolang",
    features: ["b:whileB"],
    title: "Zolang",
    say: [
      "Het groene blok herhaalt zolang de weg vrij is.",
      "Is hij niet meer vrij? Dan gaat Bliep verder met het volgende blok.",
    ],
    demo: {
      boards: [["R..", "...", "..B"]],
      spec: [
        { while: "right", body: ["right"] },
        { while: "down", body: ["down"] },
      ],
    },
    practice: {
      ask: "Welk blok werkt op allebei de borden?",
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
    title: "Herhaal ★ keer",
    say: [
      "Het herhaal-blok kan ook sterren tellen.",
      "Kies ★ met de ⇄-knop.",
      "Dan herhaalt het één keer voor elke ster van Bliep.",
    ],
    demo: {
      boards: [["R**.", "....", "...B"]],
      spec: [
        { while: "right", body: ["right"] },
        { loop: "stars", body: ["down"] },
      ],
    },
    practice: {
      ask: "Welk blok werkt op allebei de borden?",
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
    title: "De teller",
    say: [
      "De teller onthoudt een getal.",
      "‘zet teller op’ kiest het getal. ‘teller + 1’ maakt het één groter.",
      "Een herhaal-blok kan ‘teller’ keer herhalen.",
    ],
    demo: {
      boards: [["R*..", "...*", "...B"]],
      spec: [{ setvar: 1 }, { loop: 2, body: [{ loop: "var", body: ["right"] }, "down", "incvar"] }],
    },
    practice: {
      ask: "Met welk getal moet de teller beginnen?",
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
    title: "Aftellen",
    say: [
      "‘teller − 1’ maakt de teller één kleiner.",
      "Bliep kan ook vragen: is de teller 0?",
      "Zo telt hij af en stopt hij op tijd.",
    ],
    demo: {
      boards: [["R...", "...B"]],
      spec: [{ setvar: 3 }, { while: "right", sense: "nzero", body: ["right", "decvar"] }, "down"],
    },
    practice: {
      ask: "Welk blok laat de teller aftellen?",
      boards: [["R....", "..B.."]],
      spec: [{ setvar: 2 }, { while: "right", sense: "nzero", body: ["right", "?"] }, "down"],
      choices: ["incvar", "right", "decvar"],
      correctChoice: 2,
    },
  },
  {
    id: "wacht",
    features: ["b:wait"],
    title: "Wacht",
    say: [
      "Twee Blieps doen precies hetzelfde programma.",
      "De deur gaat pas open als een Bliep over de knop rijdt.",
      "Met ‘wacht’ blijft een Bliep even staan.",
    ],
    demo: {
      boards: [["R.K.B", "#####", "rD..b"]],
      spec: [{ until: [{ if: "right", then: ["right"], else: ["wait"] }] }],
    },
    practice: {
      ask: "Wat doet Bliep 2 voor de dichte deur?",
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

const QUESTION: Record<Sense, (dir: string) => string> = {
  free: dir => `is ${dir} vrij`,
  nfree: dir => `is ${dir} niet vrij`,
  star: dir => `ligt ${dir} een ster`,
  nstar: dir => `ligt ${dir} geen ster`,
  zero: () => "is de teller 0",
  nzero: () => "is de teller niet 0",
};

function questionText(node: ProgramNode) {
  if (node.type === "until") return "Al bij de batterij? Nee, nog een keer!";
  if (node.type === "loop") {
    if (node.source === "stars") {
      const stars = world.collected.size;
      return `Bliep heeft ${stars} ${stars === 1 ? "ster" : "sterren"}. Dus ${stars} keer!`;
    }
    return `De teller is ${world.counter}. Dus ${world.counter} keer!`;
  }
  const sense = node.sense as Sense;
  let question = QUESTION[sense](blockLabel(t, node.dir as string));
  if (node.join && node.second)
    question += ` ${joinText(t, node.join)} ${QUESTION[node.second.sense](blockLabel(t, node.second.dir))}`;
  return (
    question.charAt(0).toUpperCase() + question.slice(1) + "? " + (conditionHolds(node) ? "Ja!" : "Nee!")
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
