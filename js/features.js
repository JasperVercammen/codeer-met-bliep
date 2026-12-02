import { ICON, LABEL, SENSE } from "./defs.js";
import { LEVELS } from "./levels/index.js";

export function typesOf(L){
  const t=L.turn?["fwd","turnL","turnR"]:["up","down","left","right"];
  if(L.loop)t.push("loop");if(L.func)t.push("func");if(L.until)t.push("until");if(L.whileB)t.push("whileB");if(L.cond)t.push("if");
  if(L.vars)t.push("setvar","incvar");if(L.dec)t.push("decvar");if(L.wait)t.push("wait");
  return t;
}
export function sensesOf(L){
  return["free",...(L.logic?["nfree"]:[]),...(L.star?["star"]:[]),...(L.logic&&L.star?["nstar"]:[]),...(L.count?["zero","nzero"]:[])];
}
export function featuresOf(L){
  return[...typesOf(L).map(t=>"b:"+t),...sensesOf(L).slice(1).map(x=>"s:"+x),...(L.src||[]).map(x=>"l:"+x),...(L.logic?["j:join"]:[])];
}
export function cardOf(f){
  const[k,v]=f.split(":"),blk=(t,icon,txt)=>({name:txt,html:`<span class="blk t-${t}">${icon}${txt}</span>`});
  if(k==="b")return blk(v,ICON[v],LABEL[v]);
  if(k==="s")return blk("if",ICON.if,"als … "+SENSE[v]);
  if(k==="l")return blk("loop",ICON.loop,v==="stars"?"herhaal ★ keer":"herhaal teller keer");
  return blk("if",ICON.if,"en / of");
}
export function newFeatures(i){
  const L=LEVELS[i];if(!L||L.daily||!i)return[];
  const seen=new Set(LEVELS.slice(0,i).filter(x=>!x.daily).flatMap(featuresOf));
  return featuresOf(L).filter(f=>!seen.has(f));
}
export const newBlocks=i=>newFeatures(i).map(cardOf);
