import { TODAY, ymd } from "../src/universes/coding/levels/daily.ts";
import { FIRST_DAILY, LEVELS } from "../src/universes/coding/levels/index.ts";
import { key } from "../src/core/players.ts";

export const S={};
export function streak(){
  const days=new Set(Object.keys(progress).filter(k=>k.startsWith("daily-")).map(k=>k.slice(6,16)));
  const d=new Date(TODAY+"T12:00:00");if(!days.has(ymd(d)))d.setDate(d.getDate()-1);
  let n=0;while(days.has(ymd(d))){n++;d.setDate(d.getDate()-1)}
  return n;
}

export let progress={};
try{progress=JSON.parse(localStorage.getItem(key("bliep-v1"))||"{}")||{}}catch(e){progress={}}
export const save=()=>{try{localStorage.setItem(key("bliep-v1"),JSON.stringify(progress))}catch(e){}};

S.exampleIdx=0;S.mode="level";S.li=0;S.target=null;S.running=false;S.runId=0;S.fast=false;S.soundOn=true;S.hintStep=0;
try{S.soundOn=localStorage.getItem("bliep-geluid")!=="0"}catch(e){}
S.maps=[];S.bi=0;S.status=[];S.probe=false;S.crashId=null;S.lastBump=null;
export const programs={draw:[]},fns={draw:[]};
LEVELS.forEach((_,i)=>{programs[i]=[];fns[i]=[]});
const firstRegularOpen=()=>{const i=LEVELS.findIndex(L=>!L.daily&&!progress[L.id]);return i<0?FIRST_DAILY-1:i};
S.li=firstRegularOpen();

export const runSetup=()=>({mode:S.mode,mission:S.mode==="level"?LEVELS[S.li]:null,board:S.mode==="draw"?null:S.maps[S.bi],program:cur(),fn:curFn()});
export const cur=()=>S.mode==="draw"?programs.draw:programs[S.li];
export const curFn=()=>S.mode==="draw"?fns.draw:fns[S.li];
export const level=()=>LEVELS[S.li];
export const rel=()=>S.mode==="level"&&!!level().turn;
export const hasFn=()=>S.mode==="draw"||!!level().func;
export const noElse=()=>S.mode==="level"&&!!level().noElse;
S.allOpen=false;
try{S.allOpen=localStorage.getItem("bliep-alles")==="1"}catch(e){}
export const unlocked=i=>S.allOpen||i===0||!!LEVELS[i].daily||!!progress[LEVELS[i-1].id]||!!progress[LEVELS[i].id];
S.onWin=null;S.onUnlock=null;
