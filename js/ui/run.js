import { hasLooseRepeat, play, scoreFor, world } from "../../src/universes/coding/engine.ts";
import { walkthroughOf } from "../../src/universes/coding/levels/daily.ts";
import { NUDGES } from "../../src/universes/coding/levels/index.ts";
import { changesFor, fixPar, fixScore } from "../../src/universes/coding/program.ts";
import { total } from "../../src/universes/coding/editing.ts";
import { beep, failSound, stepSounds } from "../sound.js";
import { S, cur, curFn, level, progress, save } from "../state.js";
import { renderProgram } from "./blocks.js";
import { renderHud, resetBoard } from "./board.js";
import { failMessage } from "./messages.js";
import { renderBoards, say } from "./level.js";
import { $, sleep } from "../util.js";
import { recordMissionEvent } from "../../src/core/analytics.ts";

const elFor=id=>document.querySelector(`.chip[data-id="${id}"],.loop[data-id="${id}"]`);
function mark(st){
  document.querySelectorAll(".run").forEach(e=>e.classList.remove("run"));
  if(!st)return;
  [st.node.id,...st.chain].forEach(id=>{const el=elFor(id);if(el)el.classList.add("run")});
}
export function setRunning(on){
  S.running=on;const b=$("#run");b.querySelector(".lbl").textContent=on?"Stop":"Start";b.classList.toggle("stop",on);
  if(!on)mark(null);
}
async function runBoard(my){
  const g=play();S.lastBump=null;
  for(;;){
    if(my!==S.runId)return"abort";
    const{value,done}=g.next();
    if(done){if(value!=="win")failSound(value);return value}
    if(value.result){stepSounds(value.result.events);renderHud()}
    mark(value.step);if(value.result&&!value.result.ok)S.lastBump=value.step;
    await sleep(!value.result?(S.fast?80:200):value.result.turn?(S.fast?120:300):(S.fast?170:420));
  }
}
async function run(){
  if(S.running){S.runId++;setRunning(false);renderProgram();say("Gestopt. Pas je programma aan en probeer opnieuw.");return}
  if(!cur().length){say("Je programma is nog leeg. Klik of sleep eerst een paar blokken!","bad");return}
  if(S.mode==="level"&&level().generateBoards){S.maps=level().generateBoards();S.bi=0}
  const first=S.probe;S.probe=false;S.crashId=null;
  S.status=[];S.target=null;renderProgram();
  const my=++S.runId;setRunning(true);
  const n=S.mode==="draw"?1:S.maps.length;
  for(let b=0;b<n;b++){
    if(S.mode==="level"){S.bi=b;renderBoards()}
    resetBoard();
    say(S.mode==="draw"?"Bliep tekent…":n>1?`Bord ${b+1} van ${n}…`:"Bliep rijdt…");
    await sleep(280);
    if(my!==S.runId)return;
    const res=await runBoard(my);
    if(res==="abort")return;
    if(res!=="win"){
      setRunning(false);
      let msg=(n>1?`Bord ${b+1}: `:"")+failMessage(res);
      if(S.mode==="level"){
        S.status[b]="fail";renderBoards();
        S.crashId=S.lastBump?S.lastBump.node.id:null;renderProgram();
        const ce=S.crashId!==null&&matchMedia("(min-width:861px)").matches&&document.querySelector(".crash");if(ce)ce.scrollIntoView({block:"nearest",behavior:"smooth"});
        if(S.crashId!==null)msg+=" Het blok met de rode rand was aan de beurt.";
        if(level().start)msg=first?(S.crashId!==null?"Gevonden! ":"Zie je wat er misgaat? ")+msg+" Nu jij: verander alleen wat fout is.":msg+" Nog niet helemaal gerepareerd.";
      }
      say(msg,"bad");
      return;
    }
    if(S.mode==="level"){S.status[b]="ok";renderBoards()}
    if(b<n-1){beep(784,.08,"triangle");beep(988,.1,"triangle",.04,.08);say(`Bord ${b+1} gelukt! Op naar het volgende.`,"good");await sleep(900);if(my!==S.runId)return}
  }
  setRunning(false);
  if(S.mode==="draw"){say("Klaar! Mooi gemaakt. Verander iets en kijk wat er gebeurt.","good");beep(660,.08,"triangle");beep(880,.12,"triangle",.04,.09);return}
  win(hasLooseRepeat(S.li,cur(),curFn(),S.maps));
}
function win(loose){
  const L=level(),n=total(),fix=L.start?changesFor(L,cur(),curFn()):null,old=progress[L.id]||0;
  const score=L.start?Math.max(1,fixScore(L,fix)-(loose?1:0)):scoreFor(L,n,loose);
  progress[L.id]=Math.max(old,score);save();
  recordMissionEvent(L,S.li,`gelukt-${score}ster`);
  world.jump=1;
  say(S.maps.length>1?"Joepie! Je programma werkt op alle borden!":world.bots?"Joepie! Allebei de Blieps hebben weer stroom!":"Joepie! Bliep heeft weer stroom!","good");
  const my=S.runId,i=S.li;
  setTimeout(()=>{if(my===S.runId&&S.mode==="level"&&S.onWin)S.onWin({L,score,n,i,old,loose,fix,fixPar:L.start?fixPar(L):null})},700);
}
$("#run").addEventListener("click",run);
$("#hint").addEventListener("click",()=>{
  if(S.mode==="draw"){say("Probeer eens een toverblok dat een vierkantje tekent, en gebruik het een paar keer. Of druk op Voorbeeld.","hint");return}
  const L=level();
  if(S.hintStep<2)recordMissionEvent(L,S.li,S.hintStep===0?"hint":"oplossing");
  if(S.hintStep===0&&L.start){
    say(`Je hoeft maar ${fixPar(L)} ${fixPar(L)===1?"ding":"dingen"} te veranderen. Doe alsof jij Bliep bent en volg het programma blok voor blok. Klik nog een keer op Hint als je de oplossing wilt zien.`,"hint");S.hintStep=1;
  }else if(S.hintStep===0){
    const base=NUDGES[L.planet];
    say(`Met ${L.par} blokken krijg je 3 sterren. ${base} Klik nog een keer op Hint als je de oplossing wilt zien.`,"hint");S.hintStep=1;
  }else{say("Oplossing: "+(L.walkthrough||walkthroughOf(L.solution,L.magicSolution)),"hint");S.hintStep=2}
});
$("#speed").addEventListener("click",()=>{S.fast=!S.fast;const b=$("#speed");b.querySelector(".lbl").textContent=S.fast?"Snel":"Normaal";b.setAttribute("aria-pressed",S.fast);b.setAttribute("aria-label","Snelheid: "+(S.fast?"snel":"normaal"))});
const SPEAKER='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>';
function showSound(){document.querySelectorAll("[data-sound]").forEach(b=>{b.innerHTML=SPEAKER+(S.soundOn?'<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>':'<path d="M3 3l18 18" stroke="var(--paper)" stroke-width="6"/><path d="M3 3l18 18"/>')+"</svg>";b.setAttribute("aria-label",S.soundOn?"Geluid uit":"Geluid aan");b.setAttribute("aria-pressed",String(!S.soundOn))})}
function toggleSound(){S.soundOn=!S.soundOn;try{localStorage.setItem("bliep-geluid",S.soundOn?"1":"0")}catch(e){}showSound();if(S.soundOn)beep(660,.08,"sine",.05)}
document.querySelectorAll("[data-sound]").forEach(b=>b.addEventListener("click",toggleSound));showSound();
