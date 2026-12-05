import type { Mission } from "../universes/coding/types.ts";
import { DIFFICULTY_NAMES } from "../universes/coding/levels/daily.ts";

const KEY="bliep-tellen";
let choice:string|null=null,loaded=false;
const queue:{path:string,title:string,event:boolean}[]=[];
try{choice=localStorage.getItem(KEY)}catch(e){}

export const asked=()=>choice==="ja"||choice==="nee";
export const counting=()=>choice==="ja";

function flush(){const gc=globalThis.goatcounter;if(!gc||!gc.count)return;while(queue.length)gc.count(queue.shift())}
function load(){
  if(loaded||typeof document==="undefined"||location.protocol==="file:")return;
  loaded=true;
  const s=document.createElement("script");
  s.async=true;s.dataset.goatcounter="https://bliep.goatcounter.com/count";s.dataset.goatcounterSettings='{"no_onload":true}';s.src="https://gc.zgo.at/count.js";
  s.onload=flush;s.onerror=()=>{loaded=false;s.remove()};document.head.appendChild(s);
}

export function setCounting(on:boolean){
  choice=on?"ja":"nee";
  try{localStorage.setItem(KEY,choice as string)}catch(e){}
  if(on)load();else queue.length=0;
}

export function tel(path:string,title?:string){
  if(choice!=="ja")return;
  queue.push({path,title:title||path,event:true});
  if(queue.length>20)queue.shift();
  flush();
}

export const telMissie=(L:Mission,i:number,what:string)=>tel(L.daily?`dag-${L.daily}/${what}`:`missie-${i+1}/${what}`,L.daily?`Dag ${DIFFICULTY_NAMES[L.daily]}`:`${i+1}. ${L.name}`);

if(choice==="ja")load();
