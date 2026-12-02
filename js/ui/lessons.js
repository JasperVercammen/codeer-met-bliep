import { DIR_ORDER, ICON, LABEL, clauseText, condText } from "../defs.js";
import { parse } from "../engine.js";
import { cardOf } from "../features.js";
import { fillGap, lessonTrace, lessonsAbout, lessonsFor, markSeen, pendingLessons } from "../lessons.js";
import { fromSpec } from "../program.js";
import { beep } from "../sound.js";
import { S, level } from "../state.js";
import { $, sleep } from "../util.js";

export const bliepSVG=()=>`<svg class="bliep" viewBox="0 0 56 60" aria-hidden="true"><line x1="28" y1="7" x2="28" y2="16" stroke="#1d2b3a" stroke-width="3"/><circle cx="28" cy="6" r="4.5" fill="#ff6b57" stroke="#1d2b3a" stroke-width="2"/><rect x="10" y="48" width="12" height="7" rx="2" fill="#1d2b3a"/><rect x="34" y="48" width="12" height="7" rx="2" fill="#1d2b3a"/><rect x="7" y="16" width="42" height="34" rx="10" fill="#f2f5f7" stroke="#1d2b3a" stroke-width="3"/><rect x="13" y="22" width="30" height="18" rx="6" fill="#173a4a"/><g class="eyes"><circle cx="22" cy="30" r="3.6" fill="#ffc93c"/><circle cx="34" cy="30" r="3.6" fill="#ffc93c"/></g><path d="M24 35.5q4 3 8 0" stroke="#ffc93c" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const GAP=`<span class="les-gap">?</span>`;
function lesNode(n){
  if(n.type==="?")return`<div class="chip les-gap" data-id="${n.id}">?</div>`;
  const body=l=>`<div class="loop-body">${l.map(lesNode).join("")||`<div class="empty">niets</div>`}</div>`;
  const cond=n=>`<span class="les-cond">${n.join==="?"?`${clauseText(n.dir,n.s)} ${GAP} ${clauseText(n.c2.dir,n.c2.s)}`:condText(n.dir,n.s,n.join,n.c2)}</span>`;
  const box=(k,head,inner)=>`<div class="loop${k}" data-id="${n.id}"><div class="loop-head">${head}</div>${inner}</div>`;
  if(n.type==="loop")return box("",`${ICON.loop}herhaal ${n.src==="num"?`<span class="num">${n.n}</span>`:`<span class="badge">${n.src==="stars"?"★ sterren":"teller"}</span>`} keer`,body(n.body));
  if(n.type==="whileB")return box(" k-while",`${ICON.whileB}zolang ${cond(n)}`,body(n.body));
  if(n.type==="until")return box(" k-until",`${ICON.until}herhaal tot de batterij`,body(n.body));
  if(n.type==="if")return box(" k-if",`${ICON.if}als ${cond(n)}`,`${body(n.body)}${n.els&&n.els.length?`<div class="else-label">anders</div>${body(n.els)}`:""}`);
  if(n.type==="setvar")return`<div class="chip t-setvar" data-id="${n.id}">${ICON.setvar}zet teller op <span class="num">${n.v}</span></div>`;
  return`<div class="chip t-${n.type}" data-id="${n.id}">${ICON[n.type]}${LABEL[n.type]}</div>`;
}
const choiceHTML=c=>c==="en"||c==="of"?`<span class="les-word">${c}</span>`:lesNode(fromSpec([c])[0]);
export let les=null;
export const lesEl=$("#les");
function openLessons(list,k=0,replay=false){
  les={list,k,token:0,replay,busy:false,viewed:new Set()};document.body.classList.add("les-open");lesEl.hidden=false;lesLook();
}
export function closeLessons(){
  if(!les)return;markSeen(les.replay?les.list.filter((_,k)=>les.viewed.has(k)):les.list);les.token++;les=null;lesEl.hidden=true;document.body.classList.remove("les-open");
  const r=$("#run");if(r)r.focus({preventScroll:true});
}
export function teach(i){if(S.mode!=="level")return;const p=pendingLessons(i);if(p.length)openLessons(p)}
function lesFrame(l,step){
  const n=les.list.length;
  return`<div class="les-top"><span class="kicker">${les.replay?"Uitleg":n>1?"Nieuwe blokken":"Nieuw blok"}</span>
    ${n>1?`<div class="les-tabs">${les.list.map((x,k)=>`<button class="les-tab${k===les.k?" on":""}" data-tab="${k}">${x.title}</button>`).join("")}</div>`:""}
    <button class="sbtn les-skip" data-close>${les.replay?"Sluiten":"Overslaan"} ✕</button></div>
    <h2 id="lesTitle">${step===1?l.title:"Jouw beurt!"}</h2>
    <ol class="les-steps"><li class="${step===1?"on":"done"}">Kijk</li><li class="${step===2?"on":""}">Probeer</li></ol>`;
}
function lesStage(l,part){
  const p=l[part];
  return`<div class="les-stage"><div class="les-progs">${p.fn?`<h3>Toverblok</h3><div class="program fn les-prog" data-p="fn"></div><h3>Programma</h3>`:""}<div class="program les-prog" data-p="main"></div></div>
    <div class="les-play"><div class="les-hud"></div><p class="les-q" aria-live="polite"></p><div class="les-boards">${p.maps.map((_,b)=>`<div class="les-board" data-b="${b}"></div>`).join("")}</div></div></div>`;
}
const preorder=list=>list.flatMap(n=>[n,...preorder(n.body||[]),...preorder(n.els||[])]);
const gapAt=spec=>preorder(fromSpec(spec)).findIndex(n=>n.type==="?"||n.join==="?");
function lesProgram(prog,fn,fresh=-1){
  lesEl.querySelector('[data-p="main"]').innerHTML=prog.map(lesNode).join("");
  const nw=preorder(prog)[fresh],el=nw&&lesEl.querySelector(`.les-prog [data-id="${nw.id}"]`);if(el)el.classList.add("les-new");
  const f=lesEl.querySelector('[data-p="fn"]');if(f)f.innerHTML=fn.map(lesNode).join("");
}
function lesLook(){
  const l=les.list[les.k],tok=++les.token;les.busy=false;les.viewed.add(les.k);
  lesEl.innerHTML=`<div class="les-card panel hazard" role="dialog" aria-modal="true" aria-labelledby="lesTitle">${lesFrame(l,1)}
    <div class="les-cards">${l.keys.map(k=>cardOf(k).html).join("")}</div>
    <div class="les-say">${l.say.map(s=>`<p>${s}</p>`).join("")}</div>${lesStage(l,"look")}
    <div class="les-btns"><button class="sbtn" data-again>Nog eens</button><button class="sbtn go" data-next>Nu ik! →</button></div></div>`;
  const prog=fromSpec(l.look.spec),fn=fromSpec(l.look.fn||[]);
  lesProgram(prog,fn);lesBoards(l,"look");
  lesEl.querySelector("[data-again]").onclick=()=>{const t=++les.token;lesAnimate(l,"look",prog,fn,t)};
  lesEl.querySelector("[data-next]").onclick=()=>lesTry();
  lesEl.querySelector("[data-next]").focus({preventScroll:true});
  lesEl.scrollTop=0;
  setTimeout(()=>{if(les&&les.token===tok)lesAnimate(l,"look",prog,fn,tok)},500);
}
function lesTry(){
  const l=les.list[les.k],t=l.try;++les.token;les.busy=false;
  const last=les.k===les.list.length-1;
  lesEl.innerHTML=`<div class="les-card panel hazard" role="dialog" aria-modal="true" aria-labelledby="lesTitle">${lesFrame(l,2)}
    <div class="les-say"><p>${t.ask}</p><p class="les-sub">Kies een blok. Dan zet Bliep het op het vraagteken.</p></div>${lesStage(l,"try")}
    <div class="les-choices">${t.choices.map((c,k)=>`<button class="les-choice" data-c="${k}" aria-label="Kies ${typeof c==="string"?(LABEL[c]||c):"dit blok"}">${choiceHTML(c)}</button>`).join("")}</div>
    <div class="les-btns"><button class="sbtn" data-back>← Kijk nog eens</button><button class="sbtn go" data-done hidden>${last?(les.replay?"Klaar!":"Naar de missie!"):"Volgend blok →"}</button></div></div>`;
  const fn=fromSpec(t.fn||[]);
  lesProgram(fromSpec(t.spec),fn);lesBoards(l,"try");
  lesEl.querySelector(".les-q").textContent="Welk blok past op het vraagteken?";
  lesEl.querySelector("[data-back]").onclick=()=>lesLook();
  lesEl.querySelector("[data-done]").onclick=()=>{if(last)closeLessons();else{les.k++;lesLook()}};
  lesEl.querySelectorAll("[data-c]").forEach(b=>b.onclick=async()=>{
    if(les.busy||b.disabled)return;
    const k=+b.dataset.c,tok=++les.token;les.busy=true;
    lesEl.querySelectorAll("[data-c]").forEach(x=>x.classList.toggle("picked",x===b));
    lesEl.querySelector(".les-sub").textContent="Kijk wat Bliep doet…";
    const prog=fromSpec(fillGap(t.spec,t.choices[k]));
    lesProgram(prog,fn,gapAt(t.spec));lesBoards(l,"try");
    const ok=await lesAnimate(l,"try",prog,fn,tok);
    if(!les||les.token!==tok)return;
    les.busy=false;b.classList.remove("picked");
    if(ok){
      b.classList.add("right");lesEl.querySelectorAll("[data-c]").forEach(x=>x.disabled=true);
      const q=lesEl.querySelector(".les-q");q.textContent="Gelukt! Zo werkt het.";q.className="les-q good";
      [523,659,784,1047].forEach((f,i)=>beep(f,.12,"square",.035,i*.09));
      const d=lesEl.querySelector("[data-done]");d.hidden=false;d.focus({preventScroll:true});d.scrollIntoView({block:"nearest",behavior:"smooth"});
    }else{
      b.classList.add("wrong");b.disabled=true;
      lesEl.querySelector(".les-sub").textContent="Dat blok werkt niet. Probeer een ander blok!";
      setTimeout(()=>{if(les&&les.token===tok&&!les.busy){lesProgram(fromSpec(t.spec),fn)}},1400);
    }
  });
}
function lesCell(boards){
  const area=lesEl.querySelector(".les-boards"),wid=Math.max(180,(area.clientWidth||300)-12*(boards.length-1)-8*boards.length);
  const sumW=boards.reduce((a,b)=>a+b[0].length,0),maxH=Math.max(...boards.map(b=>b.length));
  return Math.max(24,Math.min(60,Math.floor(wid/sumW),Math.floor((innerWidth<640?150:240)/maxH)));
}
function lesBoards(l,part){
  const boards=l[part].maps,c=lesCell(boards),turnLv=!!(l.lv&&l.lv.turn);
  lesEl.querySelectorAll(".les-board").forEach((el,b)=>{
    const rows=boards[b],w=parse(rows);let h="";
    rows.forEach((r,y)=>[...r].forEach((ch,x)=>{
      const k=x+","+y,gi=w.goals.findIndex(g=>g&&g[0]===x&&g[1]===y);
      const kind=ch==="#"?"rock":ch==="*"?"star":ch==="K"?"btn":ch==="D"?"door":gi>=0?"goal"+(gi?" g2":""):"";
      h+=`<i class="les-cell ${kind}${(x+y)%2?" alt":""}" data-k="${k}"></i>`;
    }));
    w.starts.slice(0,w.goals.length>1?2:1).forEach((_,k)=>{h+=`<span class="les-bot${k?" b2":""}" data-bot="${k}">${bliepSVG()}${turnLv?`<b class="nose"></b>`:""}</span>`});
    el.style.cssText=`--c:${c}px;grid-template-columns:repeat(${rows[0].length},var(--c));grid-template-rows:repeat(${rows.length},var(--c))`;
    el.innerHTML=h+(boards.length>1?`<em class="les-bl">Bord ${b+1}</em>`:"");
    el.classList.remove("ok","fail","cur");
    w.starts.forEach((s,k)=>lesPlace(el,k,s[0],s[1],DIR_ORDER.indexOf(l.lv&&l.lv.face||"right")));
  });
  lesHud(l,{got:[],v:0});
}
function lesPlace(el,k,x,y,dir){const b=el.querySelector(`[data-bot="${k}"]`);if(!b)return;b.style.transform=`translate(calc(${x}*var(--c)),calc(${y}*var(--c)))`;const n=b.querySelector(".nose");if(n)n.style.transform=`rotate(${dir*90}deg)`}
function lesHud(l,f){
  const lv=l.lv||{},parts=[];
  if(lv.src&&lv.src.includes("stars"))parts.push(`★ sterren: ${f.got.length}`);
  if(lv.vars)parts.push(`Teller: ${f.v}`);
  const h=lesEl.querySelector(".les-hud");h.innerHTML=parts.map(p=>`<span>${p}</span>`).join("");h.hidden=!parts.length;
}
async function lesAnimate(l,part,prog,fn,tok){
  const runs=lessonTrace(l,part,prog,fn),q=lesEl.querySelector(".les-q"),alive=()=>les&&les.token===tok;
  lesBoards(l,part);
  const marks=()=>lesEl.querySelectorAll(".les-prog .run").forEach(e=>e.classList.remove("run"));
  q.className="les-q";q.textContent="";
  for(let b=0;b<runs.length;b++){
    const el=lesEl.querySelector(`.les-board[data-b="${b}"]`);el.classList.add("cur");
    for(const f of runs[b].frames){
      if(!alive())return false;
      const q1=f.kind==="until"&&!l.keys.includes("b:until")?null:f.q;
      marks();f.ids.forEach(id=>{const e=lesEl.querySelector(`.les-prog [data-id="${id}"]`);if(e)e.classList.add("run")});
      f.bots.forEach((o,k)=>lesPlace(el,k,o.x,o.y,o.dir));
      f.got.forEach(k=>{const c=el.querySelector(`[data-k="${k}"]`);if(c&&!c.classList.contains("got")){c.classList.add("got");beep(988,.07,"square",.035)}});
      if(f.pressed)el.classList.add("pressed");
      lesHud(l,f);
      if(q1){q.textContent=(f.bots.length>1?`Bliep ${f.ai+1}: `:"")+q1;q.className="les-q ask"}
      if(!f.ok){const bot=el.querySelector(`[data-bot="${f.ai}"]`);if(bot){bot.classList.remove("bump");void bot.offsetWidth;bot.classList.add("bump")}}
      else if(f.move)beep(392,.04,"triangle",.03);
      await sleep(q1?1100:f.move?560:250);
    }
    if(!alive())return false;
    marks();el.classList.remove("cur");
    if(runs[b].res!=="win"){el.classList.add("fail");q.textContent=runs[b].res;q.className="les-q bad";beep(140,.25,"sawtooth",.05);return false}
    el.classList.add("ok");
    if(b<runs.length-1)await sleep(500);
  }
  if(part==="look"&&alive()){q.textContent="Klaar! Druk op ‘Nog eens’ om opnieuw te kijken.";q.className="les-q good"}
  return true;
}
lesEl.addEventListener("click",e=>{
  if(!les)return;
  if(e.target===lesEl||e.target.closest("[data-close]")){closeLessons();return}
  const t=e.target.closest("[data-tab]");if(t){les.busy=false;les.k=+t.dataset.tab;lesLook()}
});
$("#lesOpen").addEventListener("click",()=>{
  if(S.running||S.mode!=="level")return;
  const list=lessonsAbout(level()),fresh=lessonsFor(S.li),k=fresh.length?list.indexOf(fresh[0]):list.length-1;
  openLessons(list,Math.max(0,k),true);
});
