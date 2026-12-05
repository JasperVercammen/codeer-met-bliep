import * as editing from "../src/universes/coding/editing.ts";
import { S, cur, curFn, hasFn, noElse, rel } from "./state.js";

const workspace=()=>({program:cur(),magic:curFn()});
export const total=()=>editing.totalBlocks(workspace(),hasFn(),!noElse());
export const findAny=id=>editing.findNode(workspace(),id);
export function getList(target){const list=editing.listAt(workspace(),target);if(list)return list;S.target=null;return cur()}
export const inMagic=target=>editing.inMagic(workspace(),target);
export const makeNode=type=>editing.makeNode(type,workspace(),rel());
