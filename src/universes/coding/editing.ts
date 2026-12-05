import type { BlockType, Program, ProgramNode } from "./types.ts";
import { COLORS } from "./defs.ts";
import { find, nextId } from "./program.ts";
import { S, cur, curFn, hasFn, noElse, rel } from "../../../js/state.js";

function countBlocks(nodes: Program): number {
  return nodes.reduce(
    (total, node) =>
      total +
      1 +
      (node.body ? countBlocks(node.body) : 0) +
      (node.else && !noElse() ? countBlocks(node.else) : 0),
    0,
  );
}

export const total = () => countBlocks(cur()) + (hasFn() ? countBlocks(curFn()) : 0);

export const findAny = (id: number) => find(cur(), id) || find(curFn(), id);

export function getList(target: string | null): Program {
  if (target === null || target === "") return cur();
  if (target === "fn") return curFn();
  const found = findAny(parseInt(target, 10));
  if (!found) {
    S.target = null;
    return cur();
  }
  return (target.endsWith("e") ? found.node.else : found.node.body) as Program;
}

export const inMagic = (target: string | null) =>
  target === "fn" || (target !== null && target !== "" && !!find(curFn(), parseInt(target, 10)));

function lastColor(nodes: Program) {
  let color = -1;
  const walk = (list: Program) =>
    list.forEach(node => {
      if (node.type === "color") color = node.color as number;
      if (node.body) walk(node.body);
      if (node.else) walk(node.else);
    });
  walk(nodes);
  return color;
}

export function makeNode(type: BlockType): ProgramNode {
  const node: ProgramNode = { id: nextId(), type };
  if (type === "loop") {
    node.times = 3;
    node.body = [];
    node.source = "num";
  }
  if (type === "until") node.body = [];
  if (type === "if" || type === "whileB") {
    node.dir = rel() ? "fwd" : "right";
    node.sense = "free";
    node.body = [];
    if (type === "if") node.else = [];
  }
  if (type === "setvar") node.value = 1;
  if (type === "color") node.color = (Math.max(lastColor(cur()), lastColor(curFn())) + 1) % COLORS.length;
  return node;
}
