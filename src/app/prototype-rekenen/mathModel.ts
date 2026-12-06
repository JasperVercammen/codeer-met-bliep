export interface MathConfig {
  upTo: 10 | 20 | 100;
  plus: boolean;
  minus: boolean;
  times: boolean;
  divide: boolean;
  tables: number[];
}

export const DEFAULT_CONFIG: MathConfig = {
  upTo: 20,
  plus: true,
  minus: true,
  times: true,
  divide: false,
  tables: [1, 2, 5, 10],
};

export type Skill =
  "count10" | "split10" | "addsub10" | "bridge20" | "split20" | "tens100" | "bridge100" | "times" | "divide";

export const SKILL_NAMES: Record<Skill, string> = {
  count10: "aanvullen tot 10",
  split10: "splitsen tot 10",
  addsub10: "plus en min tot 10",
  bridge20: "over de 10",
  split20: "plus en min tot 20",
  tens100: "tientallen en eenheden",
  bridge100: "over het tiental tot 100",
  times: "maaltafels",
  divide: "deeltafels",
};

export function skillAllowed(skill: Skill, c: MathConfig) {
  const addsub = c.plus || c.minus;
  switch (skill) {
    case "count10":
    case "split10":
    case "addsub10":
      return addsub;
    case "bridge20":
    case "split20":
      return addsub && c.upTo >= 20;
    case "tens100":
      return c.upTo >= 100;
    case "bridge100":
      return addsub && c.upTo >= 100;
    case "times":
      return c.times && c.tables.length > 0;
    case "divide":
      return c.divide && c.tables.length > 0;
  }
}

export interface Sum {
  text: string;
  answer: number;
}
export interface FuelTask {
  target: number;
  have: number;
}
export interface LineTask {
  from: number;
  by: number;
}
export type Row = [number | null, number | null];
export interface HouseTask {
  roof: number;
  rows: Row[];
}
export interface CargoTask {
  mode: "times" | "divide" | "tens";
  rows: number;
  cols: number;
  loose: number;
  text: string;
  answer: number;
}

const int = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function plusOrMinus(c: MathConfig) {
  if (c.plus && c.minus) return Math.random() < 0.55;
  return !c.minus;
}

export function lineTask(skill: Skill, c: MathConfig): LineTask {
  const plus = plusOrMinus(c);
  if (skill === "addsub10") {
    const a = int(1, 9);
    return plus ? { from: a, by: int(1, 10 - a) } : { from: a, by: -int(1, a) };
  }
  if (skill === "bridge20") {
    if (plus) {
      const a = int(6, 9);
      return { from: a, by: int(11 - a, 9) };
    }
    const a = int(11, 17);
    return { from: a, by: -int(a - 9, 9) };
  }
  if (skill === "split20") {
    const a = int(1, 19);
    return plus ? { from: a, by: int(1, Math.min(9, 20 - a)) } : { from: a, by: -int(1, Math.min(9, a)) };
  }
  const ten = int(2, 8) * 10;
  if (plus) {
    const a = ten - int(1, 8);
    return { from: a, by: int(ten - a + 1, 9) };
  }
  const a = ten + int(1, 8);
  return { from: a, by: -int(a - ten + 1, 9) };
}

export function fuelTask(skill: Skill): FuelTask {
  const target = skill === "count10" ? pick([10, 10, 10, 8, 9]) : int(5, 10);
  return { target, have: int(1, target - 1) };
}

export function houseTask(skill: Skill): HouseTask {
  const roof = skill === "count10" ? 10 : skill === "split20" ? int(11, 17) : int(5, 10);
  const used = new Set<number>();
  const rows: Row[] = [];
  let guard = 0;
  while (rows.length < 3 && guard++ < 100) {
    const a = skill === "split20" ? int(roof - 10, 10) : int(0, roof);
    if (used.has(a)) continue;
    used.add(a);
    rows.push(Math.random() < 0.5 ? [a, null] : [null, roof - a]);
  }
  return { roof, rows };
}

export function cargoTask(skill: Skill, c: MathConfig): CargoTask {
  if (skill === "tens100") {
    const rows = int(1, 9);
    const loose = int(0, 9);
    return {
      mode: "tens",
      rows,
      cols: 10,
      loose,
      text: `${rows} rijen van 10 en ${loose} los`,
      answer: rows * 10 + loose,
    };
  }
  const table = pick(c.tables.length ? c.tables : [2]);
  const times = int(1, 10);
  if (skill === "divide")
    return {
      mode: "divide",
      rows: table,
      cols: times,
      loose: 0,
      text: `${table * times} : ${table}`,
      answer: times,
    };
  return {
    mode: "times",
    rows: times,
    cols: table,
    loose: 0,
    text: `${times} × ${table}`,
    answer: times * table,
  };
}

export function sumFor(skill: Skill, c: MathConfig): Sum {
  switch (skill) {
    case "count10": {
      const t = fuelTask(skill);
      return plusOrMinus(c)
        ? { text: `${t.have} + ? = ${t.target}`, answer: t.target - t.have }
        : { text: `${t.target} − ${t.have} = ?`, answer: t.target - t.have };
    }
    case "split10": {
      const roof = int(4, 10);
      const a = int(0, roof);
      return plusOrMinus(c)
        ? { text: `${roof} = ${a} + ?`, answer: roof - a }
        : { text: `${roof} − ${a} = ?`, answer: roof - a };
    }
    case "tens100": {
      let t = cargoTask(skill, c);
      if (!c.plus && c.minus) {
        while (t.loose === 0) t = cargoTask(skill, c);
        return { text: `${t.answer} − ${t.loose} = ?`, answer: t.rows * 10 };
      }
      return { text: `${t.rows * 10} + ${t.loose} = ?`, answer: t.answer };
    }
    case "times":
    case "divide": {
      const t = cargoTask(skill, c);
      return { text: `${t.text} = ?`, answer: t.answer };
    }
    default: {
      const t = lineTask(skill, c);
      return {
        text: `${t.from} ${t.by > 0 ? "+" : "−"} ${Math.abs(t.by)} = ?`,
        answer: t.from + t.by,
      };
    }
  }
}

export type Game = "fuel" | "line" | "house" | "cargo" | "oops" | "meteor";

export const GAME_NAMES: Record<Game, string> = {
  fuel: "Tankstation",
  line: "Getallenbaan",
  house: "Splitsstation",
  cargo: "Vrachtruim",
  oops: "Bliep rekent fout",
  meteor: "Meteorietenregen",
};

const SUPPORTS: Record<Game, Skill[] | "all"> = {
  fuel: ["count10", "split10"],
  line: ["addsub10", "bridge20", "split20", "bridge100"],
  house: ["count10", "split10", "split20"],
  cargo: ["tens100", "times", "divide"],
  oops: "all",
  meteor: "all",
};

export const supports = (game: Game, skill: Skill) => {
  const list = SUPPORTS[game];
  return list === "all" || list.includes(skill);
};

export interface Mission {
  slot: number;
  name: string;
  role: string;
  game: Game;
  skills: Skill[];
  count: number;
  seconds?: number;
  goal?: number;
}

export interface MathPlanet {
  nr: number;
  name: string;
  idea: string;
  skill: Skill;
  primary: Game;
  twist: Game;
  color: string;
}

export const PLANETS: MathPlanet[] = [
  {
    nr: 1,
    name: "Tellen",
    idea: "Hoeveel en aanvullen tot 10",
    skill: "count10",
    primary: "fuel",
    twist: "house",
    color: "#2bb673",
  },
  {
    nr: 2,
    name: "Tien",
    idea: "Splitsen van getallen tot 10",
    skill: "split10",
    primary: "house",
    twist: "fuel",
    color: "#ff9f1c",
  },
  {
    nr: 3,
    name: "Plusmin",
    idea: "Plus en min tot 10",
    skill: "addsub10",
    primary: "line",
    twist: "meteor",
    color: "#13a08f",
  },
  {
    nr: 4,
    name: "Brug",
    idea: "Over de 10, via de 10",
    skill: "bridge20",
    primary: "line",
    twist: "meteor",
    color: "#3d7bff",
  },
  {
    nr: 5,
    name: "Twintig",
    idea: "Plus en min tot 20",
    skill: "split20",
    primary: "house",
    twist: "line",
    color: "#5560e8",
  },
  {
    nr: 6,
    name: "Honderd",
    idea: "Tientallen en eenheden",
    skill: "tens100",
    primary: "cargo",
    twist: "meteor",
    color: "#0e8fb8",
  },
  {
    nr: 7,
    name: "Sprong",
    idea: "Over het tiental tot 100",
    skill: "bridge100",
    primary: "line",
    twist: "meteor",
    color: "#8b5cf6",
  },
  {
    nr: 8,
    name: "Tafels",
    idea: "Maaltafels die je kent",
    skill: "times",
    primary: "cargo",
    twist: "meteor",
    color: "#e84fa0",
  },
  {
    nr: 9,
    name: "Delen",
    idea: "Deeltafels die je kent",
    skill: "divide",
    primary: "cargo",
    twist: "meteor",
    color: "#ff6b57",
  },
  {
    nr: 10,
    name: "Bliksem",
    idea: "Alles wat je kent, snel",
    skill: "split20",
    primary: "meteor",
    twist: "oops",
    color: "#ffc93c",
  },
];

export const MIX_PLANET = 10;

function learnedBefore(planet: MathPlanet, c: MathConfig): Skill[] {
  return PLANETS.filter(p => p.nr < planet.nr && p.nr !== MIX_PLANET && skillAllowed(p.skill, c)).map(
    p => p.skill,
  );
}

function withGame(game: Game, skills: Skill[], fallback: Game): { game: Game; skills: Skill[] } {
  return skills.every(s => supports(game, s)) ? { game, skills } : { game: fallback, skills };
}

export function missionsOf(planet: MathPlanet, c: MathConfig): Mission[] {
  const before = learnedBefore(planet, c);
  if (planet.nr === MIX_PLANET) {
    const all = before.length ? before : ["count10" as Skill];
    const recent = all.slice(-3);
    return [
      { slot: 1, name: "Opwarmen", role: "Nieuw", game: "meteor", skills: recent, count: 8, goal: 8 },
      { slot: 2, name: "Bliksemronde", role: "Oefenen", game: "meteor", skills: all, count: 0, seconds: 60 },
      { slot: 3, name: "Nog sneller", role: "Oefenen", game: "meteor", skills: all, count: 0, seconds: 45 },
      { slot: 4, name: "Klopt het?", role: "Twist", game: "oops", skills: all, count: 4 },
      { slot: 5, name: "Foutjes zoeken", role: "Speurneus", game: "oops", skills: all, count: 6 },
      { slot: 6, name: "Rustig mixen", role: "Combineren", game: "meteor", skills: all, count: 0, goal: 12 },
      {
        slot: 7,
        name: "Dubbele regen",
        role: "Combineren",
        game: "meteor",
        skills: all,
        count: 0,
        seconds: 60,
      },
      {
        slot: 8,
        name: "Tegen de klok",
        role: "Tegen de tijd",
        game: "meteor",
        skills: all,
        count: 0,
        seconds: 40,
      },
      { slot: 9, name: "Foutenjacht", role: "Raadsel", game: "oops", skills: all, count: 8 },
      {
        slot: 10,
        name: "Meteorietenstorm",
        role: "Eindbaas",
        game: "meteor",
        skills: all,
        count: 0,
        seconds: 90,
      },
    ];
  }
  const own = [planet.skill];
  const mixed = [planet.skill, ...before.slice(-1)];
  const wide = [planet.skill, ...before.slice(-2)];
  const twist = withGame(planet.twist, own, "oops");
  const combine1 = withGame(planet.primary, mixed, "oops");
  const combine2 = withGame(planet.twist, wide, "oops");
  return [
    { slot: 1, name: "Eerste kennismaking", role: "Nieuw", game: planet.primary, skills: own, count: 3 },
    { slot: 2, name: "Oefenen", role: "Oefenen", game: planet.primary, skills: own, count: 5 },
    { slot: 3, name: "Nog eens", role: "Oefenen", game: planet.primary, skills: own, count: 5 },
    {
      slot: 4,
      name: "Andersom",
      role: "Twist",
      ...twist,
      count: 5,
      goal: twist.game === "meteor" ? 8 : undefined,
    },
    { slot: 5, name: "Bliep rekent fout", role: "Speurneus", game: "oops", skills: own, count: 4 },
    { slot: 6, name: "Met vorige planeet", role: "Combineren", ...combine1, count: 5 },
    {
      slot: 7,
      name: "Alles door elkaar",
      role: "Combineren",
      ...combine2,
      count: 5,
      goal: combine2.game === "meteor" ? 10 : undefined,
    },
    {
      slot: 8,
      name: "Tegen de klok",
      role: "Tegen de tijd",
      game: "meteor",
      skills: own,
      count: 0,
      seconds: 45,
    },
    { slot: 9, name: "Zonder hulp", role: "Raadsel", game: planet.primary, skills: own, count: 6 },
    { slot: 10, name: "Eindbaas", role: "Eindbaas", game: "meteor", skills: wide, count: 0, seconds: 60 },
  ];
}

export const planetOpen = (planet: MathPlanet, c: MathConfig) =>
  planet.nr === MIX_PLANET ? learnedBefore(planet, c).length > 0 : skillAllowed(planet.skill, c);

export function sumFrom(skills: Skill[], c: MathConfig): Sum {
  return sumFor(pick(skills), c);
}

export function tasks<T>(count: number, make: () => T, key: (t: T) => string): T[] {
  const out: T[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const t = make();
    if (seen.has(key(t)) && guard < 150) continue;
    seen.add(key(t));
    out.push(t);
  }
  return out;
}

export { pick };

export const MISSIONS_PER_PLANET = 10;

/** The part of the number line a jump is drawn on: 11 stones up to 10, else 21 stones from a ten. */
export function lineView(task: LineTask, upTo: number) {
  const answer = task.from + task.by;
  const low = Math.min(task.from, answer);
  const high = Math.max(task.from, answer);
  if (high <= 10) return { lo: 0, span: 10 };
  let lo = Math.floor(low / 10) * 10;
  if (high > lo + 20) lo = high - 20;
  if (lo + 20 > upTo && high <= upTo) lo = Math.max(0, upTo - 20);
  return { lo, span: 20 };
}
