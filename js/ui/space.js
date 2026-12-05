import { space as spaceScene, starfield } from "../../src/app/canvas/space.js";
import { G } from "../api.js";
import { N, bg, curLevel, starsOf, worlds } from "./screens.js";

export const twinkle=(cv,fill)=>starfield(cv,fill,()=>cv!==bg||document.body.classList.contains("playing"));


export const space=(cv,o)=>spaceScene(cv,{count:N,missions:G.MISSIONS,worlds,unlocked:G.unlocked,starsOf,current:curLevel,beep:G.beep},o);
