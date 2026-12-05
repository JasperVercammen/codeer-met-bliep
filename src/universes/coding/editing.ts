import type { BlockType, Program, ProgramNode } from "./types.ts";
import { COLORS } from "./defs.ts";
import { find, nextId } from "./program.ts";
import { S, cur, curFn, hasFn, noElse, rel } from "../../../js/state.js";

function count(nodes:Program):number{return nodes.reduce((a,n)=>a+1+(n.body?count(n.body):0)+(n.els&&!noElse()?count(n.els):0),0)}
export const total=()=>count(cur())+(hasFn()?count(curFn()):0);
export const findAny=id=>find(cur(),id)||find(curFn(),id);
export function getList(t:string|null):Program{
  if(t===null||t==="")return cur();
  if(t==="fn")return curFn();
  const r=findAny(parseInt(t,10));
  if(!r){S.target=null;return cur()}
  return(t.endsWith("e")?r.node.els:r.node.body) as Program;
}
export const inFn=(t:string|null)=>t==="fn"||(t!==null&&t!==""&&!!find(curFn(),parseInt(t,10)));
function lastColor(nodes:Program){let c=-1;(function w(ns:Program){ns.forEach(n=>{if(n.type==="color")c=n.c as number;if(n.body)w(n.body);if(n.els)w(n.els)})})(nodes);return c}
export function makeNode(type:BlockType):ProgramNode{
  const node:ProgramNode={id:nextId(),type};
  if(type==="loop"){node.n=3;node.body=[]}
  if(type==="until")node.body=[];
  if(type==="if"||type==="whileB"){node.dir=rel()?"fwd":"right";node.s="free";node.body=[];if(type==="if")node.els=[]}
  if(type==="loop")node.src="num";
  if(type==="setvar")node.v=1;
  if(type==="color")node.c=(Math.max(lastColor(cur()),lastColor(curFn()))+1)%COLORS.length;
  return node;
}
