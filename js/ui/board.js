import { keySVG } from "../../src/universes/coding/defs.ts";
import { resetWorld, world } from "../../src/universes/coding/engine.ts";
import { boardPainter } from "../../src/app/canvas/board.js";
import { myRobot } from "../../src/core/pilots.ts";
import { S, cur, curFn, level, rel, runSetup } from "../state.js";
import { $ } from "../util.js";

function usesVar(){const s=JSON.stringify([cur(),curFn()]);return s.includes('"var"')||s.includes("setvar")||s.includes("incvar")}
export function renderHud(){
  const el=$("#hud");if(!world)return;
  const L=S.mode==="level"?level():null,parts=[];
  if(world.hasKeys){
    const held=["a","c"].flatMap(k=>Array(world.heldKeys[k]).fill(k));
    parts.push(`<span>Sleutels: ${held.length?held.map(keySVG).join(""):"geen"}</span>`);
  }
  if(L&&L.loopSources&&L.loopSources.includes("stars"))parts.push(`<span>★ sterren: ${world.collected.size}</span>`);
  if((L&&L.counter)||(S.mode==="draw"&&usesVar()))parts.push(`<span>Teller: ${world.counter}</span>`);
  el.hidden=!parts.length;el.innerHTML=parts.join("");
}

const painter=boardPainter($("#board"),$("#boardWrap"),{mode:()=>S.mode,relative:rel,robot:myRobot});
export const sizeBoard=painter.size;

export function resetBoard(){resetWorld(runSetup());sizeBoard();renderHud()}
export function frame(t){if(document.body.classList.contains("playing"))painter.draw(t);requestAnimationFrame(frame)}
