import { DIFF } from "./levels/daily.js";

const KEY="bliep-tellen";
let choice=null,loaded=false;
const queue=[];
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

export function setCounting(on){
  choice=on?"ja":"nee";
  try{localStorage.setItem(KEY,choice)}catch(e){}
  if(on)load();else queue.length=0;
}

export function tel(path,title){
  if(choice!=="ja")return;
  queue.push({path,title:title||path,event:true});
  if(queue.length>20)queue.shift();
  flush();
}

export const telMissie=(L,i,what)=>tel(L.daily?`dag-${L.daily}/${what}`:`missie-${i+1}/${what}`,L.daily?`Dag ${DIFF[L.daily]}`:`${i+1}. ${L.name}`);

if(choice==="ja")load();
