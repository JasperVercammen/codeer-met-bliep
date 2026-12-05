import { lessonsAbout } from "../../src/universes/coding/lessons.ts";
import { DIFFICULTY_NAMES } from "../../src/universes/coding/levels/daily.ts";
import { changesFor, fixPar, nextId } from "../../src/universes/coding/program.ts";
import { beep } from "../sound.js";
import { S, fns, level, programs } from "../state.js";
import { edited, loadStart, renderPalette, renderProgram } from "./blocks.js";
import { resetBoard, sizeBoard } from "./board.js";
import { closeLessons, les, lesEl } from "./lessons.js";
import { setRunning } from "./run.js";
import { $ } from "../util.js";

export function say(text,mood){const s=$("#say");s.textContent=text;s.className="say"+(mood?" "+mood:"")}
export function renderBoards(){
  const el=$("#boards");
  if(S.mode!=="level"||S.maps.length<2){el.hidden=true;return}
  el.hidden=false;
  el.innerHTML=`<span class="lbl">Borden:</span>`+S.maps.map((_,i)=>{
    const s=S.status[i]||"";
    return `<button class="bt${i===S.bi?" cur":""}${s?" "+s:""}" data-b="${i}">Bord ${i+1}${s==="ok"?" ✓":s==="fail"?" ✗":""}</button>`;
  }).join("")+(level().generateBoards?`<span class="note">Bij elke Start nieuwe borden!</span>`:"");
}
$("#boards").addEventListener("click",e=>{const b=e.target.closest("[data-b]");if(b&&!S.running){S.bi=+b.dataset.b;renderBoards();resetBoard()}});
const DRAGTIP=" Sleep blokken om ze te verplaatsen of ertussen te zetten.";
export function goLevel(i){
  S.runId++;setRunning(false);S.li=i;S.target=null;S.hintStep=0;S.crashId=null;
  const L=level();
  if(L.start&&!programs[i].length&&!fns[i].length)loadStart(i);
  S.probe=!!L.start&&changesFor(L,programs[i],fns[i])===0;
  S.maps=L.generateBoards?L.generateBoards():(L.boards||[L.board]);S.bi=0;S.status=[];
  $("#lvTitle").textContent=L.name;
  $("#lvMeta").innerHTML=(L.start?"Speurneus · ":"")+(L.daily?`Vandaag · ${DIFFICULTY_NAMES[L.daily]}`:`Wereld ${L.planet} · level ${i+1}`)+(L.start?` · <b>★★★</b> met ${fixPar(L)} ${fixPar(L)===1?"verandering":"veranderingen"}`:` · <b>★★★</b> met ${L.par} blokken`);
  $("#tip").textContent=(L.tip||(L.loop||L.until||L.cond||L.whileB?"Na een oranje, groen of geel blok gaan nieuwe blokken erin. Klik ergens anders om daar verder te gaan.":"Klik op een blok om het onderaan je programma te zetten."))+DRAGTIP;
  $("#lesOpen").hidden=!lessonsAbout(L).length;
  renderBoards();renderPalette();resetBoard();renderProgram();say(L.hint);
}
export function setMode(m){
  S.runId++;setRunning(false);S.mode=m;S.target=null;S.probe=false;S.crashId=null;
  $("#example").hidden=m!=="draw";$("#lesOpen").hidden=true;
  if(m==="level"){goLevel(S.li);return}
  $("#lvTitle").textContent="Tekenblad";$("#lvMeta").textContent="Vrij spelen";
  $("#tip").textContent="Bliep tekent een lijn waar hij rijdt. Met het roze blok kies je een andere kleur. Bouw ook eens een toverblok!"+DRAGTIP;
  renderBoards();renderPalette();resetBoard();renderProgram();
  say("Hier mag je alles! Laat Bliep een tekening maken. Weet je niet hoe? Druk op Voorbeeld.");
}
$("#example").addEventListener("click",()=>{
  if(S.running)return;
  const L=(t,times)=>({id:nextId(),type:"loop",times,source:"num",body:[{id:nextId(),type:t}]});
  S.exampleIdx=(S.exampleIdx+1)%2;
  if(S.exampleIdx===0){
    const T=t=>({id:nextId(),type:"loop",times:3,source:"var",body:[{id:nextId(),type:t}]});
    fns.draw.length=0;
    programs.draw=[
      {id:nextId(),type:"setvar",value:1},
      {id:nextId(),type:"loop",times:5,source:"num",body:[
        {id:nextId(),type:"color",color:0},T("right"),T("down"),{id:nextId(),type:"incvar"},
        {id:nextId(),type:"color",color:2},T("left"),T("up"),{id:nextId(),type:"incvar"}
      ]}
    ];
    S.target=null;edited();say("Dit voorbeeld tekent een spiraal met de teller: elke kant wordt een stapje langer. Druk op Start!");
    return;
  }
  fns.draw.length=0;
  fns.draw.push(L("up",2),L("right",2),L("down",2),L("left",2));
  programs.draw=[
    {id:nextId(),type:"color",color:0},{id:nextId(),type:"func"},
    {id:nextId(),type:"up"},{id:nextId(),type:"left"},
    {id:nextId(),type:"color",color:2},
    {id:nextId(),type:"loop",times:2,source:"num",body:[{id:nextId(),type:"func"},{id:nextId(),type:"right"},{id:nextId(),type:"right"},{id:nextId(),type:"right"}]}
  ];
  S.target=null;edited();say("Dit voorbeeld gebruikt een toverblok dat een vierkantje tekent. Druk op Start! Verander daarna de getallen.");
});

addEventListener("resize",sizeBoard);
export let installEvt=null;
export const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;$("#install").hidden=false});
export async function promptInstall(){
  if(!installEvt)return;
  installEvt.prompt();
  try{await installEvt.userChoice}catch(e){}
  installEvt=null;$("#install").hidden=true;
}
$("#install").addEventListener("click",promptInstall);
addEventListener("appinstalled",()=>{installEvt=null;$("#install").hidden=true;say("Bliep staat nu op je beginscherm. Je kunt hem ook zonder internet spelen!","good")});
export function toggleAllOpen(){
  S.allOpen=!S.allOpen;
  try{localStorage.setItem("bliep-alles",S.allOpen?"1":"0")}catch(e){}
  if(S.onUnlock)S.onUnlock(S.allOpen);
  if(S.allOpen){[523,659,784,1047,1319].forEach((f,i)=>beep(f,.1,"square",.04,i*.08));say("Geheime code! Alle werelden zijn nu open. Doe de code nog een keer om ze weer op slot te doen.","good")}
  else{[784,523].forEach((f,i)=>beep(f,.12,"triangle",.04,i*.1));say("Alle werelden zijn weer op slot. Speel ze een voor een vrij!")}
}
let logoTaps=[];
document.querySelector(".brand svg").addEventListener("click",()=>{
  const now=Date.now();logoTaps=logoTaps.filter(t=>now-t<2500);logoTaps.push(now);
  if(logoTaps.length>=7){logoTaps=[];toggleAllOpen()}
});
let typed="";
addEventListener("keydown",e=>{
  if(les){
    if(e.key==="Escape")closeLessons();
    else if(e.key==="Tab"){const f=[...lesEl.querySelectorAll("button:not([disabled]):not([hidden])")],a=f.indexOf(document.activeElement);
      if(f.length&&(a<0||(e.shiftKey?a===0:a===f.length-1))){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}
    return;
  }
  if(e.key.length!==1||e.target.closest&&e.target.closest("input"))return;
  typed=(typed+e.key.toLowerCase()).slice(-5);
  if(typed==="bliep"){typed="";toggleAllOpen()}
});
