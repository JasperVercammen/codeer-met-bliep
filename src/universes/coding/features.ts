import type { Mission } from "./types.ts";
import { ICON, LABEL, SENSE } from "./defs.ts";
import { MISSIONS } from "./levels/index.ts";

export function typesOf(L:Mission){
  const t=L.turn?["fwd","turnL","turnR"]:["up","down","left","right"];
  if(L.loop)t.push("loop");if(L.func)t.push("func");if(L.until)t.push("until");if(L.whileB)t.push("whileB");if(L.cond)t.push("if");
  if(L.counter)t.push("setvar","incvar");if(L.countDown)t.push("decvar");if(L.wait)t.push("wait");
  return t;
}
export function sensesOf(L:Mission){
  return["free",...(L.logic?["nfree"]:[]),...(L.starSensor?["star"]:[]),...(L.logic&&L.starSensor?["nstar"]:[]),...(L.counterSensors?["zero","nzero"]:[])];
}
export function featuresOf(L:Mission):string[]{
  return[...typesOf(L).map(t=>"b:"+t),...sensesOf(L).slice(1).map(x=>"s:"+x),...(L.loopSources||[]).map(x=>"l:"+x),...(L.logic?["j:join"]:[])];
}
export function cardOf(f:string){
  const[k,v]=f.split(":"),blk=(t,icon,txt)=>({name:txt,html:`<span class="blk t-${t}">${icon}${txt}</span>`});
  if(k==="b")return blk(v,ICON[v],LABEL[v]);
  if(k==="s")return blk("if",ICON.if,"als … "+SENSE[v]);
  if(k==="l")return blk("loop",ICON.loop,v==="stars"?"herhaal ★ keer":"herhaal teller keer");
  return blk("if",ICON.if,"en / of");
}
export function newFeatures(i:number){
  const L=MISSIONS[i];if(!L||L.daily||!i)return[];
  const seen=new Set(MISSIONS.slice(0,i).filter(x=>!x.daily).flatMap(featuresOf));
  return featuresOf(L).filter(f=>!seen.has(f));
}
export const newBlocks=(i:number)=>newFeatures(i).map(cardOf);
