import { G } from "../api.js";
import { homeIcon, penIcon, planetCSS, robotSVG, starSVG } from "../../src/app/art.js";
import { bliepSVG } from "./lessons.js";
import { space, twinkle } from "./space.js";
import { $, sleep } from "../util.js";
import { analyticsAnswered, analyticsEnabled, recordEvent, recordMissionEvent, setAnalytics } from "../../src/core/analytics.ts";
import { MAX_PILOTS, ROBOTS, activePilot, addPilot, allPilots, isLoadedPilot, myRobot, removePilot, robotOf, setActivePilot, storageKey, updatePilot } from "../../src/core/pilots.ts";

export const N=G.FIRST_DAILY;

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const root=$("#scr"),back=$("#back");
export const bg=$("#bgstars");
let screen="title",lastLevel=null;

/* ---------- gegevens ---------- */
export const starsOf=i=>G.progress[G.MISSIONS[i].id]||0;
const regStars=()=>G.MISSIONS.slice(0,N).reduce((a,L)=>a+(G.progress[L.id]||0),0);
export const worlds=()=>Object.keys(G.PLANET_NAMES).map(w=>({w:+w,name:G.PLANET_NAMES[w],idx:G.MISSIONS.slice(0,N).map((L,i)=>L.planet===+w?i:-1).filter(i=>i>=0)})).filter(x=>x.idx.length);
const getLast=()=>{try{const v=localStorage.getItem(storageKey("bliep-laatste"));return v===null?null:+v}catch(e){return null}};
const setLast=i=>{try{localStorage.setItem(storageKey("bliep-laatste"),i)}catch(e){}};
export const curLevel=()=>{
  let lp=getLast();
  if(!Number.isInteger(lp)||lp<0||lp>=N){lp=0;for(let i=0;i<N;i++)if(starsOf(i)>0)lp=i}
  return starsOf(lp)>0&&lp+1<N&&G.unlocked(lp+1)?lp+1:lp;
};
const RANKS=[[0,"Ruimtecadet"],[10,"Piloot"],[30,"Navigator"],[60,"Kapitein"],[110,"Commandant"],[180,"Sterrenadmiraal"],[270,"Melkweglegende"]];
function rankOf(s){let k=0;RANKS.forEach((r,i)=>{if(s>=r[0])k=i});const next=RANKS[k+1];return{k,name:RANKS[k][1],from:RANKS[k][0],to:next?next[0]:RANKS[k][0]}}
const rankPct=(s,r)=>r.to===r.from?100:Math.round((s-r.from)/(r.to-r.from)*100);
function lockedMsg(i){let p=i-1;while(p>0&&!G.unlocked(p))p--;return`Nog op slot. Speel eerst level ${p+1}.`}
function winText(info){
  const{L,score,n}=info;
  if(L.start){
    const c=info.fix,b=info.fixPar,w=k=>`${k} ${k===1?"verandering":"veranderingen"}`;
    if(info.loose)return`Gerepareerd! Maar een herhaal-blok draait vaker dan nodig. Met een kleiner getal krijg je een ster extra.`;
    if(c<=b)return`Gerepareerd met maar ${w(c)}. Echt speurneuswerk!`;
    return`Gerepareerd met ${w(c)}. Het foutje kon ook met ${w(b)}: verander alleen wat kapot is.`;
  }
  if(info.loose)return`Gelukt! Maar een herhaal-blok draait vaker dan nodig. Met een kleiner getal krijg je een ster extra.`;
  if(n<L.par)return`Met maar ${n} blokken. Nog korter dan de oplossing van Bliep!`;
  if(score===3)return`Met ${n} blokken. Korter kan het niet.`;
  return`Gelukt met ${n} blokken. Het kan ook met ${L.par}.`;
}
const nextOf=info=>info.L.daily?null:(info.i+1<N?info.i+1:null);
const getName=()=>{const p=activePilot();return p?p.name:""};
function playedDays(){
  const set=new Set(Object.keys(G.progress).filter(k=>k.startsWith("daily-")).map(k=>k.slice(6,16)));
  const t=new Date(G.TODAY+"T12:00:00"),dow=(t.getDay()+6)%7,out=[];
  for(let k=0;k<7;k++){const d=new Date(t);d.setDate(t.getDate()-dow+k);
    const dateKey=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    out.push({lbl:"mdwdvzz"[k],on:set.has(dateKey),today:k===dow,future:k>dow})}
  return out;
}
twinkle(bg);

/* ---------- navigatie ---------- */
function show(s,arg){
  screen=s;G.stop();
  document.body.classList.remove("playing");
  root.hidden=false;root.innerHTML="";
  SCREENS[s](root,arg||{});
}
function play(i){
  lastLevel=i;screen="play";root.hidden=true;root.innerHTML="";
  if(!G.MISSIONS[i].daily)setLast(i);
  document.body.classList.add("playing");
  back.textContent=G.MISSIONS[i].daily?"← Menu":"← Sterrenkaart";
  if(G.mode!=="level")G.setMode("level");
  G.goLevel(i);scrollTo(0,0);G.teach(i);
  recordMissionEvent(G.MISSIONS[i],i,"open");
}
function drawMode(){
  lastLevel=null;screen="play";root.hidden=true;root.innerHTML="";
  document.body.classList.add("playing");back.textContent="← Menu";
  G.setMode("draw");scrollTo(0,0);recordEvent("tekenblad","Tekenblad");
}
back.onclick=()=>{
  if(lastLevel===null||G.MISSIONS[lastLevel].daily)show("menu");
  else show("map",{focus:lastLevel});
};
G.onWin=info=>show("win",info);
G.onUnlock=()=>{if(screen==="menu"||screen==="map")show(screen,{focus:curLevel()})};
document.addEventListener("click",e=>{
  if(!e.target.closest("#run")||$("#run .lbl").textContent!=="Start")return;
  const b=$("#board").getBoundingClientRect();
  if(b.top<0||b.bottom>innerHeight-$(".controls").offsetHeight)scrollTo({top:$(".stage>.card").getBoundingClientRect().top+scrollY-10,behavior:"smooth"});
},true);
const click=()=>G.beep(600,.06,"triangle",.05);
function logoTaps(el){let taps=[];el.addEventListener("click",e=>{e.stopPropagation();const now=Date.now();taps=taps.filter(t=>now-t<2500);taps.push(now);if(taps.length>=7){taps=[];G.toggleAllOpen()}})}

/* ---------- titel ---------- */
const LAUNCH="bliep-lanceer";
function title(r){
  r.innerHTML=`<div class="s-scene"><canvas class="s-canvas"></canvas><div class="t-shade"></div><div class="t-wrap">
    <div class="t-panel panel hazard">
      <div class="t-logo">${bliepSVG()}<h1>Codeer met <span>Bliep</span></h1></div>
      <p class="t-sub">Programmeer je raket langs ${Object.keys(G.PLANET_NAMES).length} planeten</p>
      <div class="t-body"></div>
      <p class="t-err" role="alert" hidden>Bliep kan op dit toestel niets bewaren. Vraag een grote mens om hulp.</p>
    </div></div><div class="t-count"></div></div>`;
  const S=space(r.querySelector("canvas"),{s:0,auto:.45,sway:true,labels:false,back:1100,hy:.32});
  const body=r.querySelector(".t-body");
  const go=async()=>{
    r.querySelectorAll(".t-body button").forEach(b=>b.disabled=true);
    r.querySelector(".t-wrap").classList.add("gone");const c=r.querySelector(".t-count");
    for(const n of[3,2,1]){if(screen!=="title")return;c.innerHTML=`<span>${n}</span>`;G.beep(440,.12,"square",.05);await sleep(600)}
    c.innerHTML=`<span>GO!</span>`;G.beep(880,.25,"square",.05);for(let i=0;i<10;i++)G.beep(90+i*30,.12,"sawtooth",.03,i*.08);
    const t0=performance.now(),sc=r.querySelector(".s-scene");let faded=false;
    for(;;){const u=(performance.now()-t0)/1400;if(u>=1||screen!=="title")break;S.camT=Math.min(S.camT+.015+.16*u*u,N-1.5);if(u>.55&&!faded){faded=true;sc.classList.add("fade")}await sleep(16)}
    if(screen==="title")show("menu");
  };
  const launch=id=>{
    if(id&&isLoadedPilot(id)){setActivePilot(id);go();return}
    if(!id||!setActivePilot(id)){const err=r.querySelector(".t-err");err.hidden=false;return}
    try{sessionStorage.setItem(LAUNCH,id)}catch(e){}location.reload();
  };
  let escBack=null;
  body.onkeydown=e=>{if(e.key==="Escape"&&escBack){e.preventDefault();click();escBack()}};
  const shake=el=>{el.classList.add("shake");setTimeout(()=>el.classList.remove("shake"),400)};
  let editing=false;
  const pick=(focusId,toggled)=>{
    if(!allPilots().length){editing=false;form(null);return}
    const act=activePilot();escBack=editing?()=>{editing=false;pick(focusId,true)}:null;
    body.innerHTML=`<p class="kicker" aria-live="polite">${editing?"Tik op een piloot om aan te passen":"Wie gaat er vliegen?"}</p><div class="t-pilots${editing?" edit":""}">
      ${allPilots().map(p=>`<div class="t-pilot${act&&p.id===act.id?" on":""}"><button class="t-pick" data-id="${p.id}"${editing?` aria-label="${esc(p.name)} aanpassen"`:""}>${robotSVG(robotOf(p))}<b>${esc(p.name)}</b>${editing?`<span class="t-badge" aria-hidden="true">✎</span>`:""}</button></div>`).join("")}
      ${allPilots().length<MAX_PILOTS?`<button class="t-pick t-add" data-add><span class="t-plus">+</span><b>Nieuwe piloot</b></button>`:""}</div>
      ${editing?`<div class="t-btns"><button class="sbtn go" data-mode>Klaar</button></div>`:`<button type="button" class="t-other" data-mode>Piloten aanpassen</button>`}`;
    body.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{if(!editing){launch(b.dataset.id);return}click();form(allPilots().find(p=>p.id===b.dataset.id))});
    const add=body.querySelector("[data-add]");if(add)add.onclick=()=>{click();form(null)};
    body.querySelector("[data-mode]").onclick=()=>{click();editing=!editing;pick(focusId,true)};
    (toggled&&body.querySelector("[data-mode]")||body.querySelector(`[data-id="${focusId}"]`)||body.querySelector(".t-pilot.on .t-pick")||body.querySelector(".t-pick")).focus();
  };
  const form=p=>{
    let robot=p&&ROBOTS[p.robot]?p.robot:p?0:allPilots().length%ROBOTS.length;escBack=allPilots().length?()=>pick(p&&p.id):null;
    body.innerHTML=`<form class="t-form"><label class="kicker" for="t-name" tabindex="-1">${p?"Pas je piloot aan":"Hoe heet jij, piloot?"}</label>
      <div class="t-row"><input id="t-name" maxlength="16" autocomplete="off" placeholder="Jouw naam"></div>
      <p class="kicker t-rlbl" id="t-rlbl">Kies je robot</p>
      <div class="t-robots" role="radiogroup" aria-labelledby="t-rlbl">${ROBOTS.map((b,k)=>`<button type="button" role="radio" data-robot="${k}" aria-label="${b.label}">${robotSVG(b)}</button>`).join("")}</div>
      <div class="t-btns">${allPilots().length?`<button type="button" class="sbtn" data-cancel>Terug</button>`:""}<button class="sbtn go">${p?"Bewaar":"Lanceer"}</button></div>
      ${p?`<button type="button" class="t-other" data-del>Piloot verwijderen</button>`:""}</form>`;
    const inp=body.querySelector("#t-name");inp.value=p?p.name:"";
    const mark=()=>body.querySelectorAll("[data-robot]").forEach(b=>{const on=+b.dataset.robot===robot;b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1});
    body.querySelectorAll("[data-robot]").forEach(b=>b.onclick=()=>{robot=+b.dataset.robot;mark();G.beep(500+robot*60,.08,"triangle",.05)});
    body.querySelector(".t-robots").onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();robot=(robot+d+ROBOTS.length)%ROBOTS.length;mark();body.querySelector(`[data-robot="${robot}"]`).focus()};
    mark();
    body.querySelector("form").onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v){inp.focus();shake(inp);return}
      if(p){updatePilot(p.id,{name:v,robot});click();pick(p.id);return}
      if(editing){const prev=activePilot(),np=addPilot(v,robot);if(!np){r.querySelector(".t-err").hidden=false;return}if(prev)setActivePilot(prev.id);click();pick(np.id);return}
      const np=addPilot(v,robot);launch(np&&np.id)};
    const cancel=body.querySelector("[data-cancel]");if(cancel)cancel.onclick=()=>{click();pick(p&&p.id)};
    const delBtn=body.querySelector("[data-del]");if(delBtn)delBtn.onclick=()=>{click();remove(p)};
    if(inp.value)body.querySelector(".t-form>label").focus();else inp.focus();
  };
  const remove=p=>{
    const a=12+Math.floor(Math.random()*8),b=3+Math.floor(Math.random()*7);escBack=()=>form(p);
    body.innerHTML=`<form class="t-form t-del"><p class="kicker">Voor ouders</p>
      <p>Piloot <b>${esc(p.name)}</b> verwijderen? Alle sterren en missies van ${esc(p.name)} zijn dan weg.</p>
      <label class="ask-gate"><span>Ben je een grote mens? Hoeveel is ${a} × ${b}?</span><input inputmode="numeric" maxlength="3" autocomplete="off"></label>
      <div class="t-btns"><button type="button" class="sbtn" data-cancel>Terug</button><button class="sbtn go">Verwijder</button></div></form>`;
    const inp=body.querySelector("input");
    body.querySelector("form").onsubmit=e=>{e.preventDefault();if(+inp.value!==a*b){inp.value="";inp.focus();shake(inp);return}
      const reload=isLoadedPilot(p.id);removePilot(p.id);if(reload){location.reload();return}click();allPilots().length?pick():form(null)};
    body.querySelector("[data-cancel]").onclick=()=>{click();form(p)};
    inp.focus();
  };
  let auto=null;try{auto=sessionStorage.getItem(LAUNCH);sessionStorage.removeItem(LAUNCH)}catch(e){}
  allPilots().length?pick():form(null);
  if(auto&&activePilot()&&activePilot().id===auto&&isLoadedPilot(auto))go();
  logoTaps(r.querySelector(".t-logo svg"));
}

/* ---------- missiecentrum ---------- */
function menu(r,arg){
  const tot=regStars(),rk=rankOf(tot),ci=curLevel(),L=G.MISSIONS[ci],wx=worlds().find(x=>x.w===L.planet);
  const done=wx.idx.filter(i=>starsOf(i)>0).length,sk=+G.streak()||0,nm=getName();
  const install=!G.standalone&&(G.canInstall||/iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent)&&"ontouchend" in document);
  r.innerHTML=`<div class="s-scene"><canvas class="s-canvas"></canvas><div class="m-grid">
    <header class="m-head"><div class="m-brand">${robotSVG(myRobot())}<b>${nm?`Hoi ${esc(nm)}!`:"Bliep"}</b></div>
      <div class="m-rank panel"><span class="kicker">Rang</span><b>${rk.name}</b><span>★ ${tot}</span></div></header>
    <button class="m-main panel hazard">
      <span class="m-art"><canvas class="s-canvas"></canvas></span>
      <span class="m-text">
        <span class="kicker">Sterrenreis · planeet ${L.planet} van ${worlds().length}</span>
        <strong>${wx.name}</strong>
        <span class="m-next">Volgende missie: <b>${ci+1}. ${L.name}</b></span>
        <span class="xp"><i style="width:${Math.round(done/wx.idx.length*100)}%"></i></span>
        <span class="m-progtxt mono">${done} van ${wx.idx.length} missies op deze planeet</span>
        <span class="sbtn go">Verder vliegen</span>
      </span>
    </button>
    <div class="m-side">
      <section class="m-daily panel">
        <div class="m-dhead"><h2>Missies van vandaag</h2>${sk?`<span class="kicker">${sk} ${sk===1?"dag":"dagen"} op rij</span>`:""}</div>
        <p class="m-dsub mono">Elke dag 3 nieuwe missies</p>
        ${G.DAILY_MISSIONS.map((d,j)=>{const s=G.progress[d.id]||0;return`<button class="m-row d-${d.daily}" data-daily="${j}">
          <span class="m-diff">${G.DIFFICULTY_NAMES[d.daily]}</span><b>${d.name}</b><span class="m-dst">${s?`<span class="st">${[0,1,2].map(k=>starSVG(k<s)).join("")}</span>`:"Start"}</span></button>`}).join("")}
        <div class="m-week" aria-label="Deze week">${playedDays().map(d=>`<span class="m-day${d.on?" on":""}${d.today?" today":""}"><i>${d.on?"★":""}</i>${d.lbl}</span>`).join("")}</div>
      </section>
      <button class="m-draw panel" data-draw>${penIcon}<span><b>Tekenblad</b><small>Vrij tekenen met Bliep</small></span></button>
      <button class="m-tel" data-who>Speelt er iemand anders? · <u>wissel van piloot</u></button>
      <button class="m-tel" data-tel>${analyticsEnabled()?"Bliep telt mee":"Bliep telt niet mee"} · <u>aanpassen</u></button>
      ${install?`<button class="m-install panel" data-install>${homeIcon}<span><b>Zet Bliep op je beginscherm</b><small>Dan werkt hij ook zonder internet</small></span></button>`:""}
    </div>
  </div></div>`;
  twinkle(r.querySelector(".s-canvas"),"#0b1030");
  space(r.querySelector(".m-art canvas"),{s:ci,sway:true,labels:false,back:1300,hy:.1,fw:.8,camY:-220});
  r.querySelector(".m-main").onclick=()=>{click();show("map",{focus:ci})};
  r.querySelector("[data-draw]").onclick=()=>{click();drawMode()};
  r.querySelectorAll("[data-daily]").forEach(b=>b.onclick=()=>{click();play(N+ +b.dataset.daily)});
  const ib=r.querySelector("[data-install]");
  if(ib)ib.onclick=()=>{
    if(G.canInstall){G.promptInstall();return}
    const t=document.createElement("div");t.className="m-toast panel";t.textContent="Tik in Safari op Deel en kies Zet op beginscherm.";
    r.appendChild(t);setTimeout(()=>t.remove(),4000);
  };
  r.querySelector("[data-tel]").onclick=()=>{click();askCount(r,true)};
  r.querySelector("[data-who]").onclick=()=>{click();show("title")};
  if(arg.tel)r.querySelector("[data-tel]").focus();
  else if(!analyticsAnswered())setTimeout(()=>{if(screen==="menu"&&r.isConnected)askCount(r,false)},900);
  logoTaps(r.querySelector(".m-brand svg"));
}

/* ---------- mag Bliep tellen? ---------- */
function askCount(r,parent){
  const a=12+Math.floor(Math.random()*8),b=3+Math.floor(Math.random()*7);
  const scene=r.querySelector(".s-scene"),box=document.createElement("div");
  box.className="ask";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-labelledby","ask-h");
  const done=on=>{removeEventListener("keydown",onKey);scene.inert=false;box.remove();if(on!=null)setAnalytics(on);show("menu",{tel:parent})};
  const onKey=e=>{if(e.key==="Escape")done(analyticsAnswered()?null:false)};
  const kid=()=>{box.innerHTML=`<div class="ask-card panel hazard">${bliepSVG()}<div class="ask-say">
      <p class="kicker">Bliep heeft een vraag</p>
      <h2 id="ask-h">Mag ik meetellen?</h2>
      <p>Ik wil graag weten welke missies lukken en waar piloten vast komen te zitten. Dan kan ik de missies nog leuker maken!</p>
      <p>Ik tel alleen <b>hoe vaak</b>. Je naam en je programma's blijven bij jou.</p>
      <div class="ask-btns"><button class="sbtn go" data-yes>Vraag het aan een grote mens</button><button class="sbtn" data-no>Nee, liever niet</button></div></div></div>`;
    box.querySelector("[data-yes]").onclick=()=>{click();grown()};
    box.querySelector("[data-no]").onclick=()=>{click();done(false)};
    box.querySelector("[data-yes]").focus()};
  const grown=()=>{box.innerHTML=`<div class="ask-card panel hazard">${bliepSVG()}<form class="ask-say">
      <p class="kicker">Voor ouders</p>
      <h2 id="ask-h">Anoniem meetellen</h2>
      <p>Bliep stuurt alleen tellingen naar <a href="https://www.goatcounter.com" target="_blank" rel="noopener">GoatCounter</a>: welke missie of dagmissie geopend, gelukt met hoeveel sterren, hint of oplossing bekeken, en het tekenblad geopend. GoatCounter ziet daarbij, zoals elke website, de browser, de schermgrootte en het land. Geen cookies, geen naam, geen programma's, geen reclame. Je kunt dit hier altijd weer uitzetten.</p>
      <label class="ask-gate"><span>Ben je een grote mens? Hoeveel is ${a} × ${b}?</span><input inputmode="numeric" maxlength="3" autocomplete="off"></label>
      <div class="ask-btns"><button class="sbtn go">Ja, dat mag</button><button class="sbtn" type="button" data-no>${analyticsEnabled()?"Nee, zet uit":"Nee"}</button></div></form></div>`;
    const inp=box.querySelector("input");
    box.querySelector("form").onsubmit=e=>{e.preventDefault();if(+inp.value===a*b){click();done(true)}else{inp.value="";inp.classList.add("shake");setTimeout(()=>inp.classList.remove("shake"),400);inp.focus()}};
    box.querySelector("[data-no]").onclick=()=>{click();done(false)};
    inp.focus()};
  box.onclick=e=>{if(e.target===box&&analyticsAnswered())done(null)};
  addEventListener("keydown",onKey);scene.inert=true;
  r.appendChild(box);parent?grown():kid();
}

/* ---------- sterrenkaart ---------- */
function map(r,arg){
  const WS=worlds(),tot=regStars(),rk=rankOf(tot),nm=getName();
  r.innerHTML=`<div class="s-scene"><canvas class="s-canvas k-map"></canvas>
    <div class="k-hud panel hazard"><button class="sbtn" data-back>← Menu</button>
      <div class="k-title"><span class="kicker"></span><b></b></div>
      <div class="k-rank"><div class="nm"><span>${rk.name}${nm?` ${esc(nm)}`:""}</span><span>★ ${tot}</span></div><div class="xp"><i style="width:${rankPct(tot,rk)}%"></i></div></div></div>
    <nav class="k-worlds" aria-label="Planeten">${[...WS].reverse().map(x=>`<button data-w="${x.w}" style="${planetCSS(x.w)}" title="${x.name}">${x.w}</button>`).join("")}</nav>
    <div class="m-toast k-toast panel" hidden></div><p class="k-hint">Veeg om te vliegen · tik op een missie</p></div>`;
  const cv=r.querySelector("canvas"),toast=r.querySelector(".m-toast"),kt=r.querySelector(".k-title");
  const S=space(cv,{s:arg.from??arg.focus??curLevel(),zoomStart:true});
  S.onWorld=lw=>{kt.querySelector(".kicker").textContent=`Planeet ${lw} van ${WS.length}`;kt.querySelector("b").textContent=G.PLANET_NAMES[lw];
    r.querySelectorAll(".k-worlds button").forEach(b=>b.classList.toggle("on",+b.dataset.w===lw))};
  const say=msg=>{toast.textContent=msg;toast.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>toast.hidden=true,1800)};
  const hint=()=>r.querySelector(".k-hint").classList.add("gone");
  const open=i=>S.fly(i,()=>{if(screen==="map")play(i)});
  let drag=null;
  const perPx=()=>2600/Math.max(400,cv.clientHeight);
  cv.addEventListener("pointerdown",e=>{S.vel=0;drag={y:e.clientY,x:e.clientX,d:S.toD(S.camT),moved:false,trail:[[e.timeStamp,e.clientY]]};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener("pointermove",e=>{if(!drag||S.flight)return;const dy=e.clientY-drag.y;if(Math.abs(dy)>8||Math.abs(e.clientX-drag.x)>8)drag.moved=true;
    drag.trail.push([e.timeStamp,e.clientY]);if(drag.trail.length>6)drag.trail.shift();
    if(drag.moved){S.dragging=true;S.camT=S.fromD(drag.d+dy*perPx());hint()}});
  const endDrag=()=>{S.dragging=false;const d=drag;drag=null;return d};
  cv.addEventListener("pointercancel",endDrag);
  cv.addEventListener("pointerup",e=>{
    const d=endDrag();if(!d)return;
    if(d.moved&&!S.flight){const tr=d.trail.filter(([ts])=>e.timeStamp-ts<100),[t0,y0]=tr[0]||[e.timeStamp,e.clientY],ms=e.timeStamp-t0;if(ms>0)S.vel=clamp((e.clientY-y0)/ms*perPx(),-12,12)}
    if(d.moved||S.busy)return;
    const rect=cv.getBoundingClientRect(),hit=S.hitAt(e.clientX-rect.left,e.clientY-rect.top);if(!hit)return;
    if(!G.unlocked(hit.i)){S.shake[hit.i]=performance.now();G.beep(160,.15,"sawtooth",.04);say(lockedMsg(hit.i));return}
    click();open(hit.i);
  });
  cv.addEventListener("wheel",e=>{e.preventDefault();if(S.flight)return;S.vel=0;S.camT=S.fromD(S.toD(S.camT)+e.deltaY*1.4);hint()},{passive:false});
  r.querySelectorAll(".k-worlds button").forEach(b=>b.onclick=()=>{if(S.flight)return;S.vel=0;S.camT=WS.find(x=>x.w===+b.dataset.w).idx[0];G.beep(520,.06,"triangle",.04)});
  r.querySelector("[data-back]").onclick=()=>show("menu");
  const onKey=e=>{if(screen!=="map"||!cv.isConnected){removeEventListener("keydown",onKey);return}
    if(e.key==="ArrowUp"||e.key==="ArrowDown")S.vel=0;if(e.key==="ArrowUp"){S.camT=clamp(S.camT+1,0,N-1);e.preventDefault()}if(e.key==="ArrowDown"){S.camT=clamp(S.camT-1,0,N-1);e.preventDefault()}};
  addEventListener("keydown",onKey);
  if(arg.to!=null)setTimeout(()=>{if(screen==="map"&&cv.isConnected)open(arg.to)},700);
}

/* ---------- missie geslaagd ---------- */
function win(r,info){
  const{L,score}=info,gained=Math.max(0,score-(info.old||0)),tot=regStars(),before=tot-gained,rb=rankOf(before),ra=rankOf(tot);
  const nx=nextOf(info),nm=getName(),fresh=nx!=null&&!G.progress[G.MISSIONS[nx].id]?G.newBlocks(nx):[];
  r.innerHTML=`<div class="s-scene"><canvas class="s-canvas"></canvas><div class="w-card panel hazard">
    <p class="kicker">${L.daily?`Missie van vandaag · ${G.DIFFICULTY_NAMES[L.daily]}`:`Missie ${info.i+1} · ${L.name}`}</p>
    <h1>${L.start?(score===3?"Zaak opgelost!":"Gerepareerd!"):score===3?"Perfecte landing!":"Missie geslaagd!"}</h1>
    <div class="w-stars">${[0,1,2].map(k=>`<span class="w-star ${k<score?"on":""}" style="--d:${.45+k*.35}s">${starSVG(false)}<span class="f">${starSVG(true)}</span></span>`).join("")}</div>
    <p class="w-text">${nm?`Goed gedaan, ${esc(nm)}! `:""}${winText(info)}</p>
    ${!L.start&&info.n>L.par?`<p class="w-better"><b>Zo kan het korter:</b> ${L.walkthrough||walkthroughOf(L.solution,L.magicSolution)}</p>`:""}
    <div class="w-rank"><div class="nm"><span class="rn">${rb.name}</span><span>★ ${tot}${gained?` <em>+${gained}</em>`:""}</span></div><div class="xp"><i style="width:${rankPct(before,rb)}%"></i></div>
      <p class="w-newrank">Nieuwe rang: <b>${ra.name}</b></p></div>
    ${fresh.length?`<div class="w-unlock" role="status"><h2>${fresh.length>1?"Nieuwe blokken!":"Nieuw blok!"}</h2><div class="cards">${fresh.map((c,k)=>c.html.replace('class="blk','style="--d:'+(.25+k*.3)+'s" class="blk')).join("")}</div>
      <p>Ontgrendeld! Probeer ${fresh.length>1?"ze":"het"} uit in de volgende missie.</p></div>`:""}
    <div class="w-btns"><button class="sbtn" data-again>Opnieuw</button><button class="sbtn go" data-next>${L.daily||nx==null?"Naar menu":fresh.length?"Probeer het uit!":"Volgende missie"}</button></div></div></div>`;
  twinkle(r.querySelector("canvas"),"#0b1030");
  [0,1,2].forEach(k=>{if(k<score)setTimeout(()=>G.beep([523,659,784][k],.35,"sine",.05),450+k*350)});
  setTimeout(()=>{
    if(screen!=="win")return;const bar=r.querySelector(".xp i");
    if(ra.k>rb.k){bar.style.width="100%";setTimeout(()=>{if(screen!=="win")return;r.querySelector(".rn").textContent=ra.name;bar.style.transition="none";bar.style.width="0";void bar.offsetWidth;bar.style.transition="";bar.style.width=rankPct(tot,ra)+"%";r.querySelector(".w-newrank").classList.add("show");[523,659,784].forEach((f,i)=>G.beep(f,.3,"sine",.04,i*.12))},1000)}
    else bar.style.width=rankPct(tot,ra)+"%";
  },1600);
  if(fresh.length)setTimeout(()=>{
    const u=r.querySelector(".w-unlock");if(screen!=="win"||!u)return;
    const cols=["#ffc93c","#ff7a1a","#2bb673","#3d7bff","#ff6fb5","#9b7bff"];
    u.insertAdjacentHTML("beforeend",Array.from({length:36},(_,k)=>{const a=Math.random()*Math.PI*2,d=70+Math.random()*120;
      return`<i style="--c:${cols[k%cols.length]};--x:calc(-50% + ${Math.round(Math.cos(a)*d*1.6)}px);--y:calc(-50% + ${Math.round(Math.sin(a)*d)}px);--r:${Math.round(Math.random()*720-360)}deg;--t:${(.2+Math.random()*.3).toFixed(2)}s"></i>`}).join(""));
    u.classList.add("show");u.scrollIntoView({block:"nearest",behavior:"smooth"});
    r.querySelector("[data-next]").classList.add("pulse");
    [392,523,659,784].forEach((f,k)=>G.beep(f,.12,"square",.035,k*.09));
    [1047,1319,1568].forEach(f=>G.beep(f,.5,"sine",.04,.42));
  },2100);
  r.querySelector("[data-again]").onclick=()=>play(info.i);
  r.querySelector("[data-next]").onclick=()=>{if(L.daily||nx==null)show("menu");else show("map",{from:info.i,to:nx})};
  r.querySelector("[data-next]").focus();
}

const SCREENS={title,menu,map,win};
show("title");
