import type { BlockType, Program, ProgramNode } from "./types.ts";
import { COLORS } from "./defs.ts";
import { find, nextId } from "./program.ts";

export interface Workspace {
  program: Program;
  magic: Program;
}

export type Target = string | null;

export function countBlocks(nodes: Program, withElse = true): number {
  return nodes.reduce(
    (total, node) =>
      total +
      1 +
      (node.body ? countBlocks(node.body, withElse) : 0) +
      (node.else && withElse ? countBlocks(node.else, withElse) : 0),
    0,
  );
}

export const totalBlocks = (workspace: Workspace, hasMagic: boolean, withElse = true) =>
  countBlocks(workspace.program, withElse) + (hasMagic ? countBlocks(workspace.magic, withElse) : 0);

export const findNode = (workspace: Workspace, id: number) =>
  find(workspace.program, id) || find(workspace.magic, id);

export function listAt(workspace: Workspace, target: Target): Program | null {
  if (target === null || target === "") return workspace.program;
  if (target === "fn") return workspace.magic;
  const found = findNode(workspace, parseInt(target, 10));
  if (!found) return null;
  return (target.endsWith("e") ? found.node.else : found.node.body) as Program;
}

export const inMagic = (workspace: Workspace, target: Target) =>
  target === "fn" || (target !== null && target !== "" && !!find(workspace.magic, parseInt(target, 10)));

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

export function makeNode(type: BlockType, workspace: Workspace, relative: boolean): ProgramNode {
  const node: ProgramNode = { id: nextId(), type };
  if (type === "loop") {
    node.times = 3;
    node.body = [];
    node.source = "num";
  }
  if (type === "until") node.body = [];
  if (type === "if" || type === "whileB") {
    node.dir = relative ? "fwd" : "right";
    node.sense = "free";
    node.body = [];
    if (type === "if") node.else = [];
  }
  if (type === "setvar") node.value = 1;
  if (type === "color")
    node.color = (Math.max(lastColor(workspace.program), lastColor(workspace.magic)) + 1) % COLORS.length;
  return node;
}
