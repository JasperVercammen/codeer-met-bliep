import type { BlockType, Board, Difficulty, Dir, Join, Mission, MissionFlags, Spec } from "../types.ts";
import { DIRS, DIR_ORDER, countSpec } from "../defs.ts";
import { t, translate } from "../../../core/i18n/index.ts";
import { blockLabel, condText } from "../text.ts";
import {
  dropBoards,
  flipV,
  mazeBoards,
  randomBoards,
  rockRows,
  starCol,
  starRow,
  transpose,
} from "./generators.ts";

type Random = () => number;

interface Generated {
  spec: Spec;
  boards: Board[];
  flags: MissionFlags;
  hint: string;
}

export function mulberry32(seed: number): Random {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(text: string) {
  let hash = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  return hash >>> 0;
}

export const dateKey = (date: Date) =>
  date.getFullYear() +
  "-" +
  String(date.getMonth() + 1).padStart(2, "0") +
  "-" +
  String(date.getDate()).padStart(2, "0");

export const TODAY = (() => {
  try {
    const asked = new URLSearchParams(location.search).get("dag");
    if (asked && /^\d{4}-\d\d-\d\d$/.test(asked)) return asked;
  } catch (e) {}
  return dateKey(new Date());
})();

function shuffle<T>(random: Random, items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

const perpendicular = (dir: string) => (dir === "up" || dir === "down" ? ["left", "right"] : ["up", "down"]);

function describe(spec: Spec): string {
  return spec
    .map(item => {
      if (typeof item === "string") return blockLabel(t, item as BlockType);
      if ("setvar" in item) return t("walk.setvar", { value: item.setvar! });
      if ("loop" in item) {
        const times = item.loop === "var" ? t("walk.counter") : item.loop === "stars" ? "★" : item.loop!;
        return t("walk.loop", { times, body: describe(item.body!) });
      }
      if (item.until) return t("walk.until", { body: describe(item.until) });
      if (item.if) {
        const cond = condText(t, item.if, item.sense, item.join as Join | null, item.second);
        return item.else && item.else.length
          ? t("walk.ifElse", { cond, body: describe(item.then!), else: describe(item.else) })
          : t("walk.if", { cond, body: describe(item.then!) });
      }
      if (item.while)
        return t("walk.while", {
          cond: condText(t, item.while, item.sense, item.join as Join | null, item.second),
          body: describe(item.body!),
        });
      return "";
    })
    .join(", ");
}

export const walkthroughOf = (spec: Spec, magic?: Spec) => {
  const text =
    magic && magic.length
      ? t("walk.magic", { magic: describe(magic), program: describe(spec) })
      : describe(spec);
  return text.charAt(0).toUpperCase() + text.slice(1) + ".";
};

function tracePath(spec: Spec, facing: string) {
  const path = {
    x: 0,
    y: 0,
    dir: DIR_ORDER.indexOf(facing),
    counter: 0,
    cells: [[0, 0]],
    corners: [] as number[],
    lastDir: null as string | null,
    ok: true,
    seen: new Set(["0,0"]),
  };
  const move = (dir: string) => {
    if (path.lastDir && path.lastDir !== dir) path.corners.push(path.cells.length - 1);
    path.lastDir = dir;
    const [dx, dy] = DIRS[dir];
    path.x += dx;
    path.y += dy;
    const key = path.x + "," + path.y;
    if (path.seen.has(key)) path.ok = false;
    path.seen.add(key);
    path.cells.push([path.x, path.y]);
  };
  const run = (items: Spec) => {
    for (const item of items) {
      if (typeof item === "string") {
        if (DIRS[item]) move(item);
        else if (item === "fwd") move(DIR_ORDER[path.dir]);
        else if (item === "turnL") path.dir = (path.dir + 3) % 4;
        else if (item === "turnR") path.dir = (path.dir + 1) % 4;
        else if (item === "incvar") path.counter++;
      } else if ("setvar" in item) path.counter = item.setvar as number;
      else if ("loop" in item) {
        const times = item.loop === "var" ? path.counter : (item.loop as number);
        for (let i = 0; i < times; i++) run(item.body!);
      }
    }
  };
  run(spec);
  return path;
}

type Path = ReturnType<typeof tracePath>;

function pathBoard(random: Random, path: Path, rockDensity: number): Board | null {
  const randomInt = (n: number) => Math.floor(random() * n);
  const xs = path.cells.map(cell => cell[0]);
  const ys = path.cells.map(cell => cell[1]);
  const padLeft = randomInt(2);
  const padTop = randomInt(2);
  const padRight = randomInt(2);
  const padBottom = randomInt(2);
  const minX = Math.min(...xs) - padLeft;
  const minY = Math.min(...ys) - padTop;
  const width = Math.max(...xs) - minX + 1 + padRight;
  const height = Math.max(...ys) - minY + 1 + padBottom;
  if (width > 10 || height > 8) return null;
  const grid = [...Array(height)].map(() => Array(width).fill("."));
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (!path.seen.has(x + minX + "," + (y + minY)) && random() < rockDensity) grid[y][x] = "#";
  path.corners.forEach(i => {
    const [x, y] = path.cells[i];
    grid[y - minY][x - minX] = "*";
  });
  const start = path.cells[0];
  const end = path.cells[path.cells.length - 1];
  grid[start[1] - minY][start[0] - minX] = "R";
  grid[end[1] - minY][end[0] - minX] = "B";
  return grid.map(row => row.join(""));
}

const segment = (dir: string, length: number): Spec =>
  length >= 3 ? [{ loop: length, body: [dir] }] : Array(length).fill(dir);

function generateEasy(random: Random): Generated | undefined {
  const randomInt = (n: number) => Math.floor(random() * n);
  const pick = <T>(items: T[]) => items[randomInt(items.length)];
  for (let attempt = 0; attempt < 300; attempt++) {
    let previous: string | null = null;
    const spec: Spec = [];
    for (let i = 0, parts = 2 + randomInt(3); i < parts; i++) {
      const dir: string = previous ? pick(perpendicular(previous)) : pick(DIR_ORDER);
      spec.push(...segment(dir, 2 + randomInt(4)));
      previous = dir;
    }
    const path = tracePath(spec, "right");
    if (!path.ok) continue;
    const board = pathBoard(random, path, 0.2);
    if (!board) continue;
    return {
      spec,
      boards: [board],
      flags: { loop: true },
      hint: "Pak alle sterren en rij naar de batterij. Een herhaal-blok maakt lange stukken kort.",
    };
  }
}

function generateMedium(random: Random): Generated | undefined {
  const randomInt = (n: number) => Math.floor(random() * n);
  const pick = <T>(items: T[]) => items[randomInt(items.length)];
  for (let attempt = 0; attempt < 300; attempt++) {
    let spec: Spec;
    let facing = "right";
    let flags: MissionFlags;
    let hint: string;
    if (random() < 0.5) {
      const first = pick(DIR_ORDER);
      const second = pick(perpendicular(first));
      const firstLength = 1 + randomInt(3);
      const secondLength = 1 + randomInt(2);
      const times = 2 + randomInt(3);
      spec = [{ loop: times, body: [...segment(first, firstLength), ...segment(second, secondLength)] }];
      if (random() < 0.5) spec.push(...segment(first, 1 + randomInt(2)));
      flags = { loop: true };
      hint = "Zoek het patroon tussen de sterren. Wat herhaalt zich?";
    } else {
      facing = pick(DIR_ORDER);
      const turnOut = pick(["turnL", "turnR"]);
      const turnBack = turnOut === "turnL" ? "turnR" : "turnL";
      const firstLength = 1 + randomInt(3);
      const secondLength = 1 + randomInt(2);
      const times = 2 + randomInt(3);
      spec = [
        {
          loop: times,
          body: [...segment("fwd", firstLength), turnOut, ...segment("fwd", secondLength), turnBack],
        },
      ];
      flags = { loop: true, turn: true, facing: facing as Dir };
      hint = "Bliep kan alleen vooruit en draaien. Kijk naar het gele pijltje en zoek het patroon.";
    }
    const path = tracePath(spec, facing);
    if (!path.ok || path.cells.length < 6) continue;
    const board = pathBoard(random, path, 0.15);
    if (!board) continue;
    return { spec, boards: [board], flags, hint };
  }
}

function generateHard(random: Random): Generated | undefined {
  const randomInt = (n: number) => Math.floor(random() * n);
  const pick = <T>(items: T[]) => items[randomInt(items.length)];
  const kind = randomInt(6);
  if (kind === 4)
    return {
      spec: [
        {
          until: [
            {
              if: "down",
              sense: "star",
              join: "or",
              second: { dir: "right", sense: "nfree" },
              then: ["down"],
              else: ["right"],
            },
          ],
        },
      ],
      boards: dropBoards(random, { mark: "mix" }),
      flags: { until: true, cond: true, logic: true, starSensor: true },
      hint: "Sterren en rotsen. Eén regel met ‘of’ moet ze allemaal aankunnen.",
    };
  if (kind === 5)
    return {
      spec: [
        {
          until: [
            { if: "rhand", then: ["turnR", "fwd"], else: [{ if: "fwd", then: ["fwd"], else: ["turnL"] }] },
          ],
        },
      ],
      boards: mazeBoards(random, { stars: 1 }),
      flags: { turn: true, until: true, cond: true, facing: "right" },
      hint: "Drie doolhoven. Houd je hand tegen de muur en laat hem nooit los.",
    };
  if (kind === 0) {
    const variant = randomInt(4);
    const transform = [(b: Board) => b, transpose, flipV, (b: Board) => flipV(transpose(b))][variant];
    const [ahead, aside] = (
      [
        ["right", "down"],
        ["down", "right"],
        ["right", "up"],
        ["up", "right"],
      ] as Dir[][]
    )[variant];
    return {
      spec: [{ until: [{ if: ahead, then: [ahead], else: [aside] }] }],
      boards: randomBoards(random).map(transform),
      flags: { until: true, cond: true },
      hint: "Drie borden, één programma. Bedenk een regel: wat doet Bliep als de weg vrij is, en wat anders?",
    };
  }
  if (kind === 1) {
    const up = random() < 0.5;
    const boards = rockRows(random).map(board => (up ? flipV(board) : board));
    const detour = up ? ["up", "right", "right", "down"] : ["down", "right", "right", "up"];
    return {
      spec: [{ until: [{ if: "right", then: ["right"], else: detour }] }],
      boards,
      flags: { until: true, cond: true },
      hint: "Drie borden vol rotsen. Rij er omheen en ga daarna weer verder.",
    };
  }
  if (kind === 2) {
    for (let attempt = 0; attempt < 200; attempt++) {
      let spec: Spec;
      let facing = "right";
      let flags: MissionFlags;
      if (random() < 0.5) {
        const first = pick(DIR_ORDER);
        const second = pick(perpendicular(first));
        const startValue = 1 + randomInt(2);
        spec = [
          { setvar: startValue },
          { loop: 3, body: [{ loop: "var", body: [first] }, { loop: "var", body: [second] }, "incvar"] },
        ];
        flags = { loop: true, counter: true, loopSources: ["var"] };
      } else {
        facing = pick(DIR_ORDER);
        spec = [
          { setvar: 1 },
          {
            loop: 4 + randomInt(2),
            body: [{ loop: "var", body: ["fwd"] }, pick(["turnL", "turnR"]), "incvar"],
          },
        ];
        flags = { loop: true, counter: true, loopSources: ["var"], turn: true, facing: facing as Dir };
      }
      const path = tracePath(spec, facing);
      if (!path.ok) continue;
      const board = pathBoard(random, path, 0.12);
      if (!board) continue;
      return {
        spec,
        boards: [board],
        flags,
        hint: "Elk stuk wordt een stapje langer. Laat de teller onthouden hoe lang!",
      };
    }
  }
  const starCounts = shuffle(random, [1, 2, 3, 4]).slice(0, 3);
  if (random() < 0.5)
    return {
      spec: [{ while: "right", body: ["right"] }, { loop: "stars", body: ["down"] }, "right"],
      boards: starCounts.map(starRow),
      flags: { whileB: true, loop: true, loopSources: ["stars"] },
      hint: "Tel de sterren onderweg. Hoe vaak moet Bliep daarna omlaag?",
    };
  return {
    spec: [{ while: "down", body: ["down"] }, { loop: "stars", body: ["right", "right"] }, "down"],
    boards: starCounts.map(starCol),
    flags: { whileB: true, loop: true, loopSources: ["stars"] },
    hint: "Tel de sterren onderweg. Daarna moet Bliep twee keer zoveel stappen naar rechts.",
  };
}

const DAILY_NAMES: Record<Difficulty, string[]> = {
  e: ["Ochtendrondje", "Zonnig pad", "Sprintje", "Wandeling", "Opwarmertje"],
  m: ["Trappenhuis", "Kronkelpad", "Ritme", "Dansje", "Patroonjacht"],
  h: ["Breinbreker", "Denknoot", "Superbord", "Kopzorg", "Meesterbrein"],
};

const GENERATORS: [Difficulty, (random: Random) => Generated | undefined][] = [
  ["e", generateEasy],
  ["m", generateMedium],
  ["h", generateHard],
];

export const dailyFor = (day: string): Mission[] =>
  GENERATORS.map(([difficulty, generate]) => {
    const random = mulberry32(hashString("bliep-" + day + "-" + difficulty));
    const generated = generate(random) as Generated;
    const names = DAILY_NAMES[difficulty];
    return {
      id: `daily-${day}-${difficulty}`,
      daily: difficulty,
      planet: "dag",
      name: names[Math.floor(random() * names.length)],
      par: countSpec(generated.spec),
      hint: `Uitdaging van vandaag (${translate("nl", `difficulty.${difficulty}`).toLowerCase()}): ${generated.hint}`,
      solution: generated.spec,
      boards: generated.boards,
      ...generated.flags,
    };
  });
