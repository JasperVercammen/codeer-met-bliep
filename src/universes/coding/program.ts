import type { BlockType, Join, Mission, Program, ProgramNode, SenseDir, Spec } from "./types.ts";

let lastId = 0;
export const nextId = () => ++lastId;

export interface Found {
  node: ProgramNode;
  list: Program;
  index: number;
}

export function find(nodes: Program, id: number): Found | null {
  for (let index = 0; index < nodes.length; index++) {
    const node = nodes[index];
    if (node.id === id) return { node, list: nodes, index };
    for (const branch of [node.body, node.else]) {
      if (!branch) continue;
      const found = find(branch, id);
      if (found) return found;
    }
  }
  return null;
}

export const usesMagic = (node: ProgramNode): boolean =>
  node.type === "func" || (node.body || []).some(usesMagic) || (node.else || []).some(usesMagic);

export function fromSpec(spec: Spec): Program {
  return spec.map((item): ProgramNode => {
    const id = nextId();
    if (typeof item === "string") return { id, type: item as BlockType };
    if ("setvar" in item) return { id, type: "setvar", value: item.setvar };
    if ("color" in item) return { id, type: "color", color: item.color };
    if ("loop" in item) {
      const counted = typeof item.loop === "number";
      return {
        id,
        type: "loop",
        times: counted ? (item.loop as number) : 3,
        source: counted ? "num" : (item.loop as "stars" | "var"),
        body: fromSpec(item.body as Spec),
      };
    }
    if (item.until) return { id, type: "until", body: fromSpec(item.until) };
    const condition = {
      dir: (item.if || item.while) as SenseDir,
      sense: item.sense || "free",
      join: (item.join || null) as Join | null,
      second: item.second ? { dir: item.second.dir, sense: item.second.sense || "free" } : null,
    };
    if (item.if)
      return {
        id,
        type: "if",
        ...condition,
        body: fromSpec(item.then as Spec),
        else: fromSpec(item.else || []),
      };
    return { id, type: "whileB", ...condition, body: fromSpec(item.body as Spec) };
  });
}

function tokens(nodes: Program) {
  const out: string[] = [];
  const walk = (list: Program) =>
    list.forEach(node => {
      const condition = node.dir
        ? `:${node.dir}:${node.sense || "free"}:${node.join || ""}:${node.second ? node.second.dir + node.second.sense : ""}`
        : "";
      if (node.type === "loop") out.push(`loop:${node.source || "num"}:${node.times}`);
      else if (node.type === "setvar") out.push(`setvar:${node.value}`);
      else if (node.type === "color") out.push(`color:${node.color}`);
      else out.push(node.type + condition);
      if (node.body) {
        walk(node.body);
        if (node.else) {
          out.push("|");
          walk(node.else);
        }
        out.push("]");
      }
    });
  walk(nodes);
  return out;
}

function editDistance(a: string[], b: string[]) {
  let row = [0, ...b.map((_, j) => j + 1)];
  a.forEach((x, i) => {
    const next = [i + 1];
    b.forEach((y, j) => next.push(Math.min(row[j + 1] + 1, next[j] + 1, row[j] + (x === y ? 0 : 1))));
    row = next;
  });
  return row[b.length];
}

export function changesFor(mission: Mission, program: Program, magic: Program) {
  return (
    editDistance(tokens(fromSpec(mission.start as Spec)), tokens(program)) +
    editDistance(tokens(fromSpec(mission.startMagic || [])), tokens(magic))
  );
}

const fixParCache = new Map<Mission, number>();

export function fixPar(mission: Mission): number {
  if (!fixParCache.has(mission))
    fixParCache.set(
      mission,
      changesFor(mission, fromSpec(mission.solution), fromSpec(mission.magicSolution || [])),
    );
  return fixParCache.get(mission) as number;
}

export const fixScore = (mission: Mission, changes: number) =>
  changes <= fixPar(mission) ? 3 : changes <= fixPar(mission) + 2 ? 2 : 1;
