import { CNAMES, COLORS, CONTAINERS, DIR_ORDER, ICON, LABEL, REL_ORDER, SENSE, isVar } from "../../src/universes/coding/defs.ts";
import { sensesOf, typesOf } from "../../src/universes/coding/features.ts";
import { LEVELS } from "../../src/universes/coding/levels/index.ts";
import { changesFor, fromSpec } from "../../src/universes/coding/program.ts";
import { findAny, getList, inFn, makeNode, total } from "../../src/universes/coding/editing.ts";
import { beep } from "../sound.js";
import { S, cur, curFn, fns, hasFn, level, noElse, programs } from "../state.js";
import { renderBoards, say } from "./level.js";
import { resetBoard } from "./board.js";
import { $ } from "../util.js";

function validTarget(){if(S.target!==null&&S.target!=="fn"&&!findAny(parseInt(S.target,10)))S.target=null}
export function edited(){S.runId++;S.crashId=null;if(!S.running){S.status=[];renderBoards();resetBoard()}renderProgram()}
function lookFirst(){
  if(!S.probe||S.mode!=="level")return false;
  say("Eerst speuren! Druk op Start en kijk waar Bliep misloopt. Daarna mag je repareren.","bad");
  const b=$("#run");b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");b.addEventListener("animationend",()=>b.classList.remove("shake"),{once:true});beep(260,.08,"triangle",.04);
  return true;
}
export function loadStart(i){
  const L=LEVELS[i];
  programs[i]=fromSpec(L.start||[]);fns[i]=fromSpec(L.startFn||[]);
}
export function noSelfFunc(){say("Een toverblok kan zichzelf niet gebruiken. Zet het in ‘Mijn programma’.","bad");beep(180,.15,"sawtooth")}
export function addBlock(type,key=S.target,index=null){
  if(S.running||lookFirst())return;
  if(type==="func"&&inFn(key)){noSelfFunc();return}
  const node=makeNode(type),list=getList(key);
  if(index===null)list.push(node);else list.splice(index,0,node);
  if(CONTAINERS.includes(type))S.target=String(node.id);
  beep(CONTAINERS.includes(type)?440:660,.05,"triangle",.05);
  edited();
}
function paletteTypes(){
  if(S.mode==="draw")return["up","down","left","right","loop","color","func","setvar","incvar"];
  return typesOf(level());
}
const srcOptions=()=>S.mode==="draw"?["num","var"]:["num",...(level().src||[])];
const senseOptions=()=>sensesOf(S.mode==="level"?level():{});
const cycle=(arr,v)=>arr[(arr.indexOf(v)+1)%arr.length];
function clauseHTML(id,dir,s,k){
  const opts=senseOptions(),sv=s||"free";
  const sb=opts.length>1?`<button class="sensebtn" data-act="sense${k}" data-id="${id}" title="Klik om te wisselen">${SENSE[sv]}</button>`:SENSE[sv];
  return(isVar(sv)?"":`<button class="dirbtn" data-act="dir${k}" data-id="${id}" title="Klik voor een andere richting">${ICON[dir]}${LABEL[dir]}</button>`)+sb;
}
function condHTML(n){
  let h=clauseHTML(n.id,n.dir,n.s,"");
  if(S.mode==="level"&&level().logic){
    if(n.join)h+=`<button class="joinbtn" data-act="join" data-id="${n.id}" title="Klik voor en / of / weg">${n.join}</button>${clauseHTML(n.id,n.c2.dir,n.c2.s,"2")}`;
    else h+=`<button class="joinbtn add" data-act="join" data-id="${n.id}" title="Voeg ‘en’ of ‘of’ toe">+ en/of</button>`;
  }
  return h;
}
export function renderPalette(){
  const open=senseOptions().length>1,lab=t=>open&&t==="if"?"als …":open&&t==="whileB"?"zolang …":LABEL[t];
  $("#palette").innerHTML=paletteTypes().map(t=>`<button class="blk t-${t}" data-type="${t}">${ICON[t]}${lab(t)}</button>`).join("");
}
function bodyHTML(list,key,emptyText){
  return `<div class="loop-body${S.target===key?" active":""}" data-target="${key}">${list.map(nodeHTML).join("")||`<div class="empty">${S.target===key?"Kies nu een blok!":emptyText}</div>`}</div>`;
}
function nodeHTML(n){const h=nodeInner(n);return n.id===S.crashId?h.replace(/^<div class="(chip|loop)/,'<div class="$1 crash'):h}
function nodeInner(n){
  const x=`<button class="x" data-act="del" data-id="${n.id}" aria-label="Verwijder">×</button>`;
  if(n.type==="loop"){
    const src=n.src||"num",opts=srcOptions();
    const amount=src==="num"?`<button class="step" data-act="minus" data-id="${n.id}" aria-label="Minder keer">−</button><span class="num">${n.n}</span>
      <button class="step" data-act="plus" data-id="${n.id}" aria-label="Meer keer">+</button>`
      :`<span class="badge">${src==="stars"?"★ sterren":"teller"}</span>`;
    const sw=opts.length>1?`<button class="step" data-act="src" data-id="${n.id}" title="Wissel tussen getal, sterren en teller" aria-label="Wissel getal">⇄</button>`:"";
    return `<div class="loop" data-id="${n.id}"><div class="loop-head">${ICON.loop}herhaal ${amount}${sw}keer${x}</div>
      ${bodyHTML(n.body,String(n.id),"Leeg. Klik hier en kies een blok.")}</div>`;
  }
  if(n.type==="whileB")return `<div class="loop k-while" data-id="${n.id}"><div class="loop-head">${ICON.whileB}zolang
      ${condHTML(n)}${x}</div>
      ${bodyHTML(n.body,String(n.id),"Leeg. Klik hier en kies een blok.")}</div>`;
  if(n.type==="setvar")return `<div class="chip t-setvar" data-id="${n.id}">${ICON.setvar}zet teller op
      <button class="step" data-act="minus" data-id="${n.id}" aria-label="Lager">−</button><span class="num">${n.v}</span>
      <button class="step" data-act="plus" data-id="${n.id}" aria-label="Hoger">+</button>${x}</div>`;
  if(n.type==="until")return `<div class="loop k-until" data-id="${n.id}"><div class="loop-head">${ICON.until}herhaal tot de batterij${x}</div>
      ${bodyHTML(n.body,String(n.id),"Leeg. Klik hier en kies een blok.")}</div>`;
  if(n.type==="if")return `<div class="loop k-if" data-id="${n.id}"><div class="loop-head">${ICON.if}als
      ${condHTML(n)}${x}</div>
      ${bodyHTML(n.body,String(n.id),"Wat doet Bliep dan? Klik hier.")}
      ${noElse()?"":`<div class="else-label">anders</div>
      ${bodyHTML(n.els,n.id+"e","Wat doet Bliep anders? Klik hier.")}`}</div>`;
  if(n.type==="color"){
    const light=n.c===1?" light":"";
    return `<div class="chip t-color${light}" data-id="${n.id}" style="--c:${COLORS[n.c]}">${ICON.color}<span class="lbl" data-act="cycle" data-id="${n.id}" title="Klik voor een andere kleur">${CNAMES[n.c]}</span>${x}</div>`;
  }
  return `<div class="chip t-${n.type}" data-id="${n.id}">${ICON[n.type]}${LABEL[n.type]}${x}</div>`;
}
export function renderProgram(){
  validTarget();
  const p=cur(),el=$("#program");
  el.classList.toggle("active",S.target===null);
  el.innerHTML=p.length?p.map(nodeHTML).join(""):`<div class="empty">Nog leeg. Klik of sleep een blok hierheen.</div>`;
  const fw=$("#fnwrap");fw.hidden=!hasFn();
  if(hasFn()){
    const f=curFn(),fe=$("#fnprog");
    fe.classList.toggle("active",S.target==="fn");
    fe.innerHTML=f.length?f.map(nodeHTML).join(""):`<div class="empty">${S.target==="fn"?"Kies nu de blokken voor je toverblok!":"Klik hier om je toverblok te bouwen."}</div>`;
  }
  const n=total(),L=S.mode==="level"?level():null,fix=L&&L.start;
  if(fix){const c=changesFor(L,cur(),curFn());$("#count").textContent=c?`🔧 ${c} veranderd`:"🔧 nog niets veranderd"}
  else $("#count").textContent=`${n} ${n===1?"blok":"blokken"}`;
  const cs=$("#case");cs.hidden=!fix;
  if(fix)cs.innerHTML=S.probe?`<b>Speurneus-klus: dit programma is kapot!</b> Niet opnieuw bouwen. Druk eerst op <b>Start</b> en kijk waar Bliep misloopt.`
    :S.crashId!==null?`<b>Spoor gevonden!</b> Het blok met de rode rand was aan de beurt toen het misging. Zit de fout daar, of net ervoor?`
    :`<b>Repareer het programma.</b> Hoe minder blokken je verandert, hoe meer sterren.`;
  $("#palette").classList.toggle("locked",!!fix&&S.probe);
  $("#run").classList.toggle("nudge",!!fix&&S.probe&&!S.running);
  $("#clear").setAttribute("aria-label",fix?"Kapot programma terugzetten":"Alles wissen");$("#clear").classList.toggle("reset",!!fix);
}
$("#palette").addEventListener("click",e=>{const b=e.target.closest("[data-type]");if(b)addBlock(b.dataset.type)});
$("#progcard").addEventListener("click",e=>{
  if(S.running)return;
  const a=e.target.closest("[data-act]");
  if(a&&lookFirst())return;
  if(a){
    const r=findAny(+a.dataset.id);if(!r)return;
    const act=a.dataset.act,n=r.node;
    if(act==="del"){r.list.splice(r.i,1);validTarget();beep(220,.06,"triangle")}
    if(act==="plus"){if(n.type==="setvar")n.v=Math.min(10,n.v+1);else n.n=Math.min(10,n.n+1);beep(560,.04,"triangle")}
    if(act==="minus"){if(n.type==="setvar")n.v=Math.max(0,n.v-1);else n.n=Math.max(2,n.n-1);beep(500,.04,"triangle")}
    if(act==="src"){const o=srcOptions();n.src=o[(o.indexOf(n.src||"num")+1)%o.length];beep(650,.04,"triangle")}
    if(act==="cycle"){n.c=(n.c+1)%COLORS.length;beep(700,.04,"triangle")}
    const order=REL_ORDER.includes(n.dir)?REL_ORDER:DIR_ORDER;
    if(act==="dir"){n.dir=cycle(order,n.dir);beep(600,.04,"triangle")}
    if(act==="dir2"){n.c2.dir=cycle(order,n.c2.dir);beep(600,.04,"triangle")}
    if(act==="sense"){n.s=cycle(senseOptions(),n.s||"free");beep(640,.04,"triangle")}
    if(act==="sense2"){n.c2.s=cycle(senseOptions(),n.c2.s);beep(640,.04,"triangle")}
    if(act==="join"){
      n.join=n.join===null||n.join===undefined?"en":n.join==="en"?"of":null;
      if(n.join&&!n.c2)n.c2={dir:n.dir,s:"free"};
      if(!n.join)n.c2=null;
      beep(n.join?680:300,.05,"triangle");
    }
    edited();return;
  }
  if(e.target.closest(".loop-head"))return;
  const box=e.target.closest("[data-target]");if(!box)return;
  S.target=box.dataset.target||null;renderProgram();
});
$("#undo").addEventListener("click",()=>{
  if(S.running||lookFirst())return;
  const list=getList(S.target);
  if(list.length){list.pop();validTarget()}
  else if(S.target!==null&&S.target!=="fn"){const r=findAny(parseInt(S.target,10));if(r)r.list.splice(r.i,1);S.target=null}
  else return;
  beep(220,.06,"triangle");edited();
});
$("#clear").addEventListener("click",()=>{
  if(S.running)return;
  if(S.mode==="level"&&level().start){loadStart(S.li);S.target=null;edited();say("Het kapotte programma staat er weer. Je hoeft niets opnieuw te bouwen: zoek het foutje en verander alleen dat.");return}
  cur().length=0;curFn().length=0;S.target=null;edited();say(S.mode==="draw"?"Leeg tekenblad. Wat ga je maken?":level().hint);
});
