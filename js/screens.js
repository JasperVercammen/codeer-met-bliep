(function(){
const G=window.bliepGame;
const $=s=>document.querySelector(s);
const N=G.FIRST_DAILY;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const root=$("#scr"),back=$("#back"),bg=$("#bgstars");
let screen="title",lastLevel=null;

/* ---------- gegevens ---------- */
const starsOf=i=>G.progress[G.LEVELS[i].id]||0;
const regStars=()=>G.LEVELS.slice(0,N).reduce((a,L)=>a+(G.progress[L.id]||0),0);
const worlds=()=>Object.keys(G.WORLDS).map(w=>({w:+w,name:G.WORLDS[w],idx:G.LEVELS.slice(0,N).map((L,i)=>L.w===+w?i:-1).filter(i=>i>=0)})).filter(x=>x.idx.length);
const getLast=()=>{try{const v=localStorage.getItem("bliep-laatste");return v===null?null:+v}catch(e){return null}};
const setLast=i=>{try{localStorage.setItem("bliep-laatste",i)}catch(e){}};
const curLevel=()=>{
  let lp=getLast();
  if(!Number.isInteger(lp)||lp<0||lp>=N){lp=0;for(let i=0;i<N;i++)if(starsOf(i)>0)lp=i}
  return starsOf(lp)>0&&lp+1<N&&G.unlocked(lp+1)?lp+1:lp;
};
const WCOL={1:["#bfe9c4","#2bb673","#14663f"],2:["#ffd6ec","#e84fa0","#8a1f59"],3:["#e3d6ff","#8b5cf6","#4a2a99"],4:["#ffe7b0","#ff9f1c","#a35a00"],5:["#c6f4ee","#14b8a6","#0b5c54"],6:["#d9ecff","#3d7bff","#1a3f99"],7:["#ffd9cf","#ff6b57","#9a2b1c"],8:["#d6dcff","#5560e8","#262c8a"],9:["#eedcc6","#b07a45","#5e3b1c"],10:["#e5f6c6","#8cc63f","#466b14"]};
const RANKS=[[0,"Ruimtecadet"],[10,"Piloot"],[30,"Navigator"],[60,"Kapitein"],[110,"Commandant"],[180,"Sterrenadmiraal"],[270,"Melkweglegende"]];
function rankOf(s){let k=0;RANKS.forEach((r,i)=>{if(s>=r[0])k=i});const next=RANKS[k+1];return{k,name:RANKS[k][1],from:RANKS[k][0],to:next?next[0]:RANKS[k][0]}}
const rankPct=(s,r)=>r.to===r.from?100:Math.round((s-r.from)/(r.to-r.from)*100);
function lockedMsg(i){let p=i-1;while(p>0&&!G.unlocked(p))p--;return`Nog op slot. Speel eerst level ${p+1}.`}
function winText(info){
  const{L,score,n}=info;
  if(L.start){
    const c=info.fix,b=info.fixBest,w=k=>`${k} ${k===1?"verandering":"veranderingen"}`;
    if(info.loose)return`Gerepareerd! Maar een herhaal-blok draait vaker dan nodig. Met een kleiner getal krijg je een ster extra.`;
    if(c<=b)return`Gerepareerd met maar ${w(c)}. Echt speurneuswerk!`;
    return`Gerepareerd met ${w(c)}. Het foutje kon ook met ${w(b)}: verander alleen wat kapot is.`;
  }
  if(info.loose)return`Gelukt! Maar een herhaal-blok draait vaker dan nodig. Met een kleiner getal krijg je een ster extra.`;
  if(n<L.best)return`Met maar ${n} blokken. Nog korter dan de oplossing van Bliep!`;
  if(score===3)return`Met ${n} blokken. Korter kan het niet.`;
  return`Gelukt met ${n} blokken. Het kan ook met ${L.best}.`;
}
const nextOf=info=>info.L.daily?null:(info.i+1<N?info.i+1:null);
const getName=()=>{try{return localStorage.getItem("bliep-naam")||""}catch(e){return""}};
const setName=n=>{try{localStorage.setItem("bliep-naam",n)}catch(e){}};
function playedDays(){
  const set=new Set(Object.keys(G.progress).filter(k=>k.startsWith("daily-")).map(k=>k.slice(6,16)));
  const t=new Date(G.TODAY+"T12:00:00"),dow=(t.getDay()+6)%7,out=[];
  for(let k=0;k<7;k++){const d=new Date(t);d.setDate(t.getDate()-dow+k);
    const ymd=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    out.push({lbl:"mdwdvzz"[k],on:set.has(ymd),today:k===dow,future:k>dow})}
  return out;
}

/* ---------- plaatjes ---------- */
const bliepSVG=G.bliepSVG;
const starPath="M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.3 3.6 1.5-7.1L1.8 9.2 9 8.4z";
const starSVG=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${starPath}" fill="${on?"#ffc93c":"none"}" stroke="${on?"#1d2b3a":"rgba(255,255,255,.35)"}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const rocketSVG=`<svg viewBox="0 0 80 150" xmlns="http://www.w3.org/2000/svg"><path d="M28 112 Q40 150 52 112 Z" fill="#ffc93c"/><path d="M33 112 Q40 138 47 112 Z" fill="#ff6b57"/><path d="M14 92 L4 118 L22 108 Z" fill="#ff6b57" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M66 92 L76 118 L58 108 Z" fill="#ff6b57" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M40 4 C64 26 66 70 60 112 H20 C14 70 16 26 40 4 Z" fill="#f2f5f7" stroke="#1d2b3a" stroke-width="3"/><circle cx="40" cy="56" r="17" fill="#173a4a" stroke="#1d2b3a" stroke-width="3"/><circle cx="34" cy="55" r="3" fill="#ffc93c"/><circle cx="46" cy="55" r="3" fill="#ffc93c"/><path d="M35 61q5 3 10 0" stroke="#ffc93c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M27 22 Q40 10 53 22" stroke="#ff6b57" stroke-width="5" fill="none"/></svg>`;
const rocketImg=new Image();rocketImg.src="data:image/svg+xml,"+encodeURIComponent(rocketSVG);
const penIcon=`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 50l4-14 26-26 10 10-26 26z" fill="#ffc93c" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M44 10l10 10 4-4-10-10z" fill="#e84fa0" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M8 58c10-4 20 2 30-2" stroke="#7cd8ff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
const homeIcon=`<svg viewBox="0 0 64 64" aria-hidden="true" width="40"><rect x="14" y="6" width="36" height="52" rx="7" fill="#2b3440" stroke="#eef1f5" stroke-width="3"/><rect x="20" y="14" width="24" height="30" rx="3" fill="#0b1030"/><circle cx="32" cy="51" r="3" fill="#eef1f5"/><path d="M32 20v16M25 29l7 7 7-7" stroke="#ff7a1a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const planetCSS=w=>`background:radial-gradient(circle at 32% 28%,${WCOL[w][0]},${WCOL[w][1]} 45%,${WCOL[w][2]})`;

function skyFx(){
  let glint=null,nextGlint=0,shoot=null,nextShoot=0;
  return(ctx,w,h,t,pick)=>{
    if(!nextGlint)nextGlint=t+1500+Math.random()*2500;
    if(t>nextGlint){const p=pick();if(p)glint={x:p[0],y:p[1],t0:t};nextGlint=t+2500+Math.random()*3500}
    if(glint){const u=(t-glint.t0)/1400;
      if(u>1)glint=null;
      else{const a=Math.sin(u*Math.PI),L=4+9*a;ctx.save();ctx.globalAlpha=a*.85;ctx.strokeStyle="#fff";ctx.lineWidth=1;ctx.beginPath();
        ctx.moveTo(glint.x-L,glint.y);ctx.lineTo(glint.x+L,glint.y);ctx.moveTo(glint.x,glint.y-L);ctx.lineTo(glint.x,glint.y+L);ctx.stroke();
        ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(glint.x,glint.y,1.2+1.4*a,0,Math.PI*2);ctx.fill();ctx.restore()}}
    if(!nextShoot)nextShoot=t+8000+Math.random()*8000;
    if(t>nextShoot){shoot={x:w*(.35+Math.random()*.6),y:h*Math.random()*.3,t0:t,dx:-(.55+Math.random()*.3),dy:.32};nextShoot=t+40000+Math.random()*30000}
    if(shoot){const u=(t-shoot.t0)/900;
      if(u>1)shoot=null;
      else{const d=Math.min(w,h)*.55,x=shoot.x+shoot.dx*d*u,y=shoot.y+shoot.dy*d*u,a=Math.sin(u*Math.PI),tl=Math.min(130,w*.2);
        const g=ctx.createLinearGradient(x,y,x-shoot.dx*tl,y-shoot.dy*tl);g.addColorStop(0,`rgba(255,255,255,${a*.9})`);g.addColorStop(1,"rgba(255,255,255,0)");
        ctx.save();ctx.strokeStyle=g;ctx.lineWidth=1.8;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-shoot.dx*tl,y-shoot.dy*tl);ctx.stroke();ctx.restore()}}
  };
}
function twinkle(cv,fill){
  const fx=skyFx();
  const ctx=cv.getContext("2d");let w=0,h=0,dpr=1;
  const st=[...Array(180)].map(()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.3+.3,t:Math.random()*6}));
  (function loop(t){
    if(!cv.isConnected)return;
    if(cv.clientWidth!==w||cv.clientHeight!==h){dpr=devicePixelRatio||1;w=cv.clientWidth;h=cv.clientHeight;cv.width=w*dpr;cv.height=h*dpr}
    if(cv!==bg||document.body.classList.contains("playing")){
      ctx.setTransform(dpr,0,0,dpr,0,0);
      if(fill){ctx.fillStyle=fill;ctx.fillRect(0,0,w,h)}else ctx.clearRect(0,0,w,h);
      for(const s of st){ctx.fillStyle=`rgba(255,255,255,${.35+.45*Math.abs(Math.sin(t/1400+s.t))})`;ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r,0,Math.PI*2);ctx.fill()}
      fx(ctx,w,h,t,()=>{const s=st[Math.floor(Math.random()*st.length)];return[s.x*w,s.y*h]});
    }
    requestAnimationFrame(loop);
  })(0);
}
twinkle(bg);

/* ---------- ruimte: 3D-route langs de planeten ---------- */
let ROUTE=null;
function route(){
  if(ROUTE)return ROUTE;
  const SP=270,GAP=1200,PZ=[];
  for(let k=0;k<N;k++)PZ[k]=k*SP+(G.LEVELS[k].w-1)*GAP;
  const fx=z=>Math.sin(z/650)*230+Math.sin(z/1700+1)*100,fy=z=>Math.cos(z/700)*50;
  const PX=PZ.map(fx),PY=PZ.map(fy);
  const P=s=>{s=clamp(s,0,N-1);const k=Math.min(N-2,Math.floor(s)),z=PZ[k]+(PZ[k+1]-PZ[k])*(s-k);return{x:fx(z),y:fy(z),z}};
  const LSTEP=.02,LEN=[0];
  for(let i=1,a=P(0);i*LSTEP<=N-1+1e-9;i++){const b=P(i*LSTEP);LEN.push(LEN[i-1]+Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z));a=b}
  const TOTAL=LEN[LEN.length-1];
  const sToD=s=>{const u=clamp(s,0,N-1)/LSTEP,i=Math.min(LEN.length-2,Math.floor(u));return LEN[i]+(LEN[i+1]-LEN[i])*(u-i)};
  const dToS=d=>{d=clamp(d,0,TOTAL);let lo=0,hi=LEN.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(LEN[m]<=d)lo=m;else hi=m}return(lo+(LEN[hi]>LEN[lo]?(d-LEN[lo])/(LEN[hi]-LEN[lo]):0))*LSTEP};
  return ROUTE={PX,PY,PZ,P,TOTAL,AVG:TOTAL/(N-1),sToD,dToS,START_Z:PZ[0]-.2*(SP+GAP)};
}
function space(cv,o={}){
  const ctx=cv.getContext("2d"),WS=worlds();
  const{PX,PY,PZ,P,TOTAL,AVG,sToD,dToS,START_Z}=route();
  const planets=WS.map((x,j)=>{const a=x.idx[0],b=x.idx[x.idx.length-1],side=j%2?1:-1;
    return{w:x.w,name:x.name,x:side*(880+(j%3)*80),y:-500+(j%2)*110,z:PZ[a]+(PZ[b]-PZ[a])*.6+700,R:300+x.idx.length*12,ring:j%2===0,open:G.unlocked(a)}});
  const gates=WS.map(x=>{const a=x.idx[0],p=a>0?P(a-.2):{x:PX[0],y:PY[0],z:START_Z};return{w:x.w,name:x.name,x:p.x,y:p.y-20,z:p.z,open:G.unlocked(a)}});
  const stars=[...Array(500)].map(()=>({x:(Math.random()*2-1)*3200,y:(Math.random()*2-1)*2000-300,z:Math.random()*7000}));
  const progressS=(()=>{let s=0;for(let k=0;k<N;k++)if(starsOf(k)>0)s=k+1;return s})();
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),fx=skyFx();
  let tint=rgb(WCOL[G.LEVELS[clamp(Math.round(o.s??curLevel()),0,N-1)].w][1]);
  const S={vel:0,dragging:false,prevHits:[],rs:clamp(o.s??curLevel(),0,N-1),camT:0,flight:null,busy:false,shake:{},pulse:{},hits:[],onWorld:null,labels:o.labels!==false};
  S.camT=S.rs;let cam=S.rs,speed=0,ang=0,lastW=0,lastT=0,w=0,h=0,dpr=1,F=1,HY=0,C={x:0,y:0,z:0};
  const OX=95,OY=-90;
  const fit=()=>{dpr=devicePixelRatio||1;w=cv.clientWidth;h=cv.clientHeight;cv.width=w*dpr;cv.height=h*dpr;if(o.fw){F=Math.max(w*o.fw,h*2.2);HY=h*(o.hy||.2)}else if(h>w*1.2){F=w*1.5;HY=h*.3}else{F=Math.min(w,h*1.3)*.9;HY=h*(o.hy||.2)}};
  const setCam=()=>{const p=P(cam),e=o.zoomStart?1-clamp(cam/3,0,1):0,u=e*e*(3-2*e);C={x:p.x*.65+(o.sway?Math.sin(lastT/3000)*60:0),y:(o.camY||-430)+u*200,z:p.z-(o.back||900)-u*600}};
  const proj=(x,y,z)=>{const dz=z-C.z;if(dz<30)return null;return{x:w/2+(x-C.x)*F/dz,y:HY+(y-C.y)*F/dz,k:F/dz,dz}};
  const fog=dz=>clamp(1-(dz-2600)/2600,0,1);
  function sphere(x,y,R,c0,c1,c2,a){
    ctx.globalAlpha=a;const g=ctx.createRadialGradient(x-R*.35,y-R*.4,R*.1,x,y,R);g.addColorStop(0,c0);g.addColorStop(.5,c1);g.addColorStop(1,c2);
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  }
  function starShape(x,y,s,on,a){
    ctx.save();ctx.translate(x-s/2,y-s/2);ctx.scale(s/24,s/24);ctx.globalAlpha=a;const p=new Path2D(starPath);
    ctx.fillStyle=on?"#ffc93c":"rgba(255,255,255,.12)";ctx.fill(p);ctx.lineWidth=1.6;ctx.strokeStyle=on?"#1d2b3a":"rgba(255,255,255,.4)";ctx.stroke(p);ctx.restore();
  }
  function plate(txt,cx,top,fs,open){
    ctx.font=`700 ${fs}px ui-monospace,"SF Mono",Menlo,monospace`;ctx.textAlign="center";
    const tw=ctx.measureText(txt).width+fs*1.8,x0=cx-tw/2,hh=fs*2.1,st=Math.max(3,fs*.35);
    ctx.fillStyle="#0d1117";ctx.beginPath();ctx.roundRect(x0,top+st*.7,tw,hh,fs*.3);ctx.fill();
    ctx.fillStyle="#2b3440";ctx.strokeStyle="#0d1117";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x0,top,tw,hh,fs*.3);ctx.fill();ctx.stroke();
    ctx.save();ctx.beginPath();ctx.rect(x0+1,top+1,tw-2,st);ctx.clip();for(let xx=x0-st*2;xx<x0+tw;xx+=st*2){ctx.fillStyle=open?"#ff7a1a":"#6b7684";ctx.beginPath();ctx.moveTo(xx,top+st+1);ctx.lineTo(xx+st,top);ctx.lineTo(xx+st*2,top);ctx.lineTo(xx+st,top+st+1);ctx.fill()}ctx.restore();
    ctx.fillStyle="#eef1f5";ctx.fillText(txt,cx,top+st+(hh-st)*.66);
  }
  function frame(t){
    if(!cv.isConnected)return;
    const dt=lastT?Math.min(50,t-lastT):16;lastT=t;
    if(cv.clientWidth!==w||cv.clientHeight!==h)fit();
    if(o.auto){S.camT=dToS(sToD(S.camT)+o.auto*AVG*dt/1000);if(S.camT>N-1.5){S.camT=0;cam=0}}
    speed=0;
    if(S.flight){
      const f=S.flight,u=clamp((t-f.t0)/f.dur,0,1),e=(1-Math.cos(Math.PI*u))/2;
      speed=Math.abs(f.d1-f.d0)/f.dur*1000*Math.sin(Math.PI*u)*Math.PI/2;
      S.rs=u>=1?f.to:dToS(f.d0+(f.d1-f.d0)*e);S.camT=S.rs;
      cam=dToS(sToD(S.rs)+f.c0*Math.exp(-(t-f.t0)/250));
      if(u>=1){S.flight=null;f.done()}
    }else{
      if(S.vel){S.camT=dToS(sToD(S.camT)+S.vel*dt);S.vel*=Math.exp(-dt/325);if(Math.abs(S.vel)<.02||S.camT<=0||S.camT>=N-1)S.vel=0}
      const cd=sToD(cam);cam=dToS(cd+(sToD(S.camT)-cd)*(o.auto?1:1-Math.exp(-dt/(S.dragging?35:130))));
    }
    if(o.auto)S.rs=dToS(sToD(cam)+.7*AVG);
    setCam();
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const bgG=ctx.createLinearGradient(0,0,0,h);bgG.addColorStop(0,"#050820");bgG.addColorStop(.5,"#0d1440");bgG.addColorStop(1,"#1a1550");ctx.fillStyle=bgG;ctx.fillRect(0,0,w,h);
    const tw=rgb(WCOL[G.LEVELS[clamp(Math.round(cam),0,N-1)].w][1]);tint=tint.map((v,i)=>v+(tw[i]-v)*.03);const tc=tint.map(Math.round).join(",");
    const nx=w*.7-C.x*.05,neb=ctx.createRadialGradient(nx,HY,0,nx,HY,w*.6);neb.addColorStop(0,`rgba(${tc},.26)`);neb.addColorStop(1,`rgba(${tc},0)`);ctx.fillStyle=neb;ctx.fillRect(0,0,w,h);
    const wash=ctx.createRadialGradient(w*.25,h,0,w*.25,h,Math.max(w,h)*.7);wash.addColorStop(0,`rgba(${tc},.2)`);wash.addColorStop(1,`rgba(${tc},0)`);ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
    const seen=[];
    for(const s of stars){
      const zr=((s.z-C.z)%7000+7000)%7000+40,k=F/zr,sx=w/2+(s.x-C.x*.3)*k,sy=HY+(s.y-C.y)*k;
      if(sx<-5||sx>w+5||sy<-5||sy>h+5)continue;ctx.fillStyle=`rgba(255,255,255,${clamp(1-zr/7000,0,1)*.9})`;ctx.fillRect(sx,sy,Math.max(1,k*3.2),Math.max(1,k*3.2));
      if(sy<HY*1.6)seen.push([sx,sy]);
    }
    fx(ctx,w,h,t,()=>seen[Math.floor(Math.random()*seen.length)]);
    const items=[];
    planets.forEach(p=>{const q=proj(p.x,p.y,p.z);if(q)items.push({dz:q.dz,draw:()=>{
      const R=p.R*q.k,a=fog(q.dz)*(p.open?1:.45);if(R<2)return;
      const c=WCOL[p.w];
      ctx.globalAlpha=a*.35;const gl=ctx.createRadialGradient(q.x,q.y,R*.8,q.x,q.y,R*1.6);gl.addColorStop(0,c[1]);gl.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=gl;ctx.beginPath();ctx.arc(q.x,q.y,R*1.6,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
      if(p.ring){ctx.globalAlpha=a;ctx.strokeStyle=c[0];ctx.lineWidth=Math.max(1,R*.08);ctx.beginPath();ctx.ellipse(q.x,q.y,R*1.7,R*.38,-.25,Math.PI,Math.PI*2);ctx.stroke();ctx.globalAlpha=1}
      sphere(q.x,q.y,R,c[0],c[1],c[2],a);
      ctx.globalAlpha=a*.5;ctx.fillStyle=c[2];[[.3,.2,.18],[-.35,.35,.12],[.1,-.45,.1]].forEach(([dx,dy,rr])=>{ctx.beginPath();ctx.arc(q.x+dx*R,q.y+dy*R,rr*R,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
      if(p.ring){ctx.globalAlpha=a;ctx.strokeStyle=c[0];ctx.lineWidth=Math.max(1,R*.08);ctx.beginPath();ctx.ellipse(q.x,q.y,R*1.7,R*.38,-.25,0,Math.PI);ctx.stroke();ctx.globalAlpha=1}
      if(R>26&&S.labels){ctx.globalAlpha=a;ctx.fillStyle="#fff";ctx.font=`800 ${clamp(R*.2,12,34)}px "Baloo 2",system-ui`;ctx.textAlign="center";ctx.fillText(p.name,q.x,q.y+R+clamp(R*.3,14,40));ctx.globalAlpha=1}
    }})});
    gates.forEach(g=>{const q=proj(g.x,g.y,g.z);if(!q)return;items.push({dz:q.dz,draw:()=>{
      const R=230*q.k,a=fog(q.dz)*clamp((q.dz-300)/700,0,1);if(R<3||a<=0)return;
      ctx.globalAlpha=a;ctx.lineWidth=Math.max(2,R*.08);ctx.strokeStyle=g.open?WCOL[g.w][1]:"#3a4466";ctx.beginPath();ctx.arc(q.x,q.y,R,0,Math.PI*2);ctx.stroke();
      ctx.lineWidth=Math.max(1,R*.02);ctx.strokeStyle="rgba(255,255,255,.6)";ctx.beginPath();ctx.arc(q.x,q.y,R*.91,0,Math.PI*2);ctx.stroke();
      for(let k=0;k<8;k++){const an=k*Math.PI/4+lastT/4000;ctx.fillStyle=g.open?"#ffd84d":"#6b7684";ctx.beginPath();ctx.arc(q.x+Math.cos(an)*R,q.y+Math.sin(an)*R,Math.max(1.5,R*.035),0,Math.PI*2);ctx.fill()}
      ctx.globalAlpha=1}});
      if(S.labels)items.push({dz:q.dz-1800,draw:()=>{
        const R=230*q.k,fs=clamp(R*.11,10,22),txt=`PLANEET ${g.w} · ${g.name.toUpperCase()}`,top=q.y+R+R*.12;
        ctx.font=`700 ${fs}px ui-monospace,"SF Mono",Menlo,monospace`;const hw=(ctx.measureText(txt).width+fs*1.8)/2,bot=top+fs*2.6;
        const blocked=S.prevHits.some(hh=>hh.dz<q.dz&&hh.x+hh.r>q.x-hw&&hh.x-hh.r<q.x+hw&&hh.y+hh.r*1.25>top&&hh.y-hh.r<bot);
        g.la=(g.la??0)+((blocked?0:1)-(g.la??0))*.15;
        const a=fog(q.dz)*clamp((q.dz-300)/700,0,1)*g.la;if(R<=34||a<=.02)return;
        ctx.globalAlpha=a;plate(txt,q.x,top,fs,g.open);ctx.globalAlpha=1}})});
    const s0=Math.max(0,Math.floor(cam)-1);
    for(let d=sToD(s0);d<=TOTAL;d+=34){const s=dToS(d),p=P(s),q=proj(p.x,p.y+20,p.z);if(!q)continue;const doneSeg=s<=progressS-1;
      items.push({dz:q.dz,draw:()=>{const a=fog(q.dz);ctx.globalAlpha=a*(doneSeg?.9:.45);ctx.fillStyle=doneSeg?"#ffd84d":"#c9d3ff";ctx.beginPath();ctx.arc(q.x,q.y,Math.max(1,6*q.k),0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}})}
    S.hits=[];const cur=curLevel();
    for(let i=Math.max(0,Math.floor(cam)-2);i<N;i++){const q=proj(PX[i],PY[i],PZ[i]);if(!q)continue;
      items.push({dz:q.dz,draw:()=>{
        const open=G.unlocked(i),s=starsOf(i),c=WCOL[G.LEVELS[i].w],a=fog(q.dz);if(a<=0)return;
        let R=44*q.k,x=q.x,y=q.y;if(R<2)return;
        if(S.shake[i]&&t-S.shake[i]<400)x+=Math.sin((t-S.shake[i])/25)*8;
        if(S.pulse[i]&&t-S.pulse[i]<600)R*=1+.25*Math.sin((t-S.pulse[i])/600*Math.PI);
        if(i===cur&&open){ctx.globalAlpha=a*.5;ctx.strokeStyle="#fff";ctx.lineWidth=Math.max(1,3*q.k);ctx.beginPath();ctx.arc(x,y,R*(1.35+.1*Math.sin(t/500)),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1}
        ctx.globalAlpha=a*.6;ctx.fillStyle="rgba(0,0,0,.5)";ctx.beginPath();ctx.ellipse(x,y+R*1.05,R*.8,R*.18,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
        if(open)sphere(x,y,R,c[0],c[1],c[2],a);else sphere(x,y,R,"#5a6390","#363d63","#1f2442",a);
        ctx.globalAlpha=a;ctx.lineWidth=Math.max(1,3*q.k);ctx.strokeStyle="#1d2b3a";ctx.beginPath();ctx.arc(x,y,R,0,Math.PI*2);ctx.stroke();
        if(R>9){ctx.fillStyle=open?"#fff":"#8a93bd";ctx.font=`800 ${R*.9}px "Baloo 2",system-ui`;ctx.textAlign="center";ctx.textBaseline="middle";
          ctx.lineWidth=Math.max(1,R*.12);ctx.strokeStyle="rgba(29,43,58,.55)";ctx.strokeText(i+1,x,y+R*.06);ctx.fillText(i+1,x,y+R*.06);ctx.textBaseline="alphabetic"}
        if(open&&R>12)[0,1,2].forEach(k=>starShape(x+(k-1)*R*.62,y+R*1.42,R*.55,k<s,a));
        if(!open&&R>12){ctx.fillStyle="#8a93bd";ctx.beginPath();ctx.roundRect(x-R*.22,y+R*1.15,R*.44,R*.34,R*.06);ctx.fill();ctx.strokeStyle="#8a93bd";ctx.lineWidth=R*.07;ctx.beginPath();ctx.arc(x,y+R*1.15,R*.14,Math.PI,0);ctx.stroke()}
        if(S.labels&&R>14&&q.dz<1800&&open){ctx.font=`700 ${clamp(R*.32,10,16)}px Nunito,system-ui`;ctx.fillStyle=`rgba(255,255,255,${a*.85})`;ctx.fillText(G.LEVELS[i].name,x,y-R*1.3)}
        ctx.globalAlpha=1;S.hits.push({i,x,y,r:Math.max(R*1.3,22),dz:q.dz});
      }})}
    const moving=!!S.flight||!!o.auto,dir=S.flight?Math.sign(S.flight.to-S.flight.from)||1:1;
    const rp=P(S.rs),rq=proj(rp.x+OX,rp.y+OY,rp.z);
    if(rq)items.push({dz:rq.dz-1,draw:()=>{
      const ah=P(dToS(sToD(S.rs)+(40+speed*.12)*dir)),aq=proj(ah.x+OX,ah.y+OY,ah.z);let ta=aq?Math.atan2(aq.y-rq.y,aq.x-rq.x)+Math.PI/2:0;
      if(!moving)ta=0;let d=ta-ang;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;ang+=d*(1-Math.exp(-dt/160));
      const H2=120*rq.k,W2=H2*80/150;
      ctx.save();ctx.translate(rq.x,rq.y+(moving?0:Math.sin(t/400)*4));ctx.rotate(ang);
      if(moving){
        const glow=ctx.createRadialGradient(0,H2*.52,0,0,H2*.52,H2*.32);glow.addColorStop(0,"rgba(255,201,60,.55)");glow.addColorStop(1,"rgba(255,107,87,0)");
        ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,H2*.52,H2*.32,0,Math.PI*2);ctx.fill();
        for(let k=0;k<5;k++){const fl=Math.sin(t/60+k*1.7);ctx.globalAlpha=.55-k*.1;ctx.fillStyle=k%2?"#ff6b57":"#ffc93c";ctx.beginPath();ctx.arc(fl*H2*.012,H2*(.5+.09*k)+fl*H2*.01,Math.max(1,H2*(.075-.011*k)),0,Math.PI*2);ctx.fill()}
        ctx.globalAlpha=1;
      }
      if(rocketImg.complete)ctx.drawImage(rocketImg,-W2/2,-H2/2,W2,H2);ctx.restore();
    }});
    items.sort((a,b)=>b.dz-a.dz).forEach(it=>it.draw());
    S.prevHits=S.hits;
    const lw=G.LEVELS[clamp(Math.round(cam),0,N-1)].w;
    if(lw!==lastW){lastW=lw;S.onWorld&&S.onWorld(lw)}
    requestAnimationFrame(frame);
  }
  S.fly=(to,done)=>{
    if(S.busy)return;S.busy=true;S.vel=0;const from=S.rs,d=Math.abs(to-from),d0=sToD(from),d1=sToD(to),dist=Math.abs(d1-d0);
    const dur=d<.01?300:clamp(400+Math.sqrt(dist)*45,900,4200);
    for(let k=0;k<Math.min(12,2+d*2);k++)G.beep(110+k*25,.14,"sawtooth",.018,k*.11);
    S.flight={from,to,d0,d1,c0:sToD(cam)-d0,t0:performance.now(),dur,done:async()=>{
      S.pulse[to]=performance.now();G.beep(660,.12,"sine",.06);G.beep(990,.18,"sine",.05,.1);
      await sleep(550);S.busy=false;done&&done();
    }};
  };
  S.toD=sToD;S.fromD=dToS;
  S.hitAt=(mx,my)=>S.hits.filter(hh=>Math.hypot(hh.x-mx,hh.y-my)<hh.r).sort((a,b)=>a.dz-b.dz)[0];
  fit();setCam();requestAnimationFrame(frame);
  return S;
}

/* ---------- navigatie ---------- */
function show(s,arg){
  screen=s;G.stop();
  document.body.classList.remove("playing");
  root.hidden=false;root.innerHTML="";
  SCREENS[s](root,arg||{});
}
function play(i){
  lastLevel=i;screen="play";root.hidden=true;root.innerHTML="";
  if(!G.LEVELS[i].daily)setLast(i);
  document.body.classList.add("playing");
  back.textContent=G.LEVELS[i].daily?"← Menu":"← Sterrenkaart";
  if(G.mode!=="level")G.setMode("level");
  G.goLevel(i);scrollTo(0,0);G.teach(i);
}
function drawMode(){
  lastLevel=null;screen="play";root.hidden=true;root.innerHTML="";
  document.body.classList.add("playing");back.textContent="← Menu";
  G.setMode("draw");scrollTo(0,0);
}
back.onclick=()=>{
  if(lastLevel===null||G.LEVELS[lastLevel].daily)show("menu");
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
function title(r){
  const nm=getName();
  r.innerHTML=`<div class="s-scene"><canvas class="s-canvas"></canvas><div class="t-shade"></div><div class="t-wrap">
    <div class="t-panel panel hazard">
      <div class="t-logo">${bliepSVG()}<h1>Codeer met <span>Bliep</span></h1></div>
      <p class="t-sub">Programmeer je raket langs ${Object.keys(G.WORLDS).length} planeten</p>
      <form class="t-form" ${nm?"hidden":""}><label class="kicker" for="t-name">Hoe heet jij, piloot?</label>
        <div class="t-row"><input id="t-name" maxlength="16" autocomplete="off" placeholder="Jouw naam"><button class="sbtn go">Lanceer</button></div></form>
      <div class="t-welcome" ${nm?"":"hidden"}><p>Welkom terug, <b>${esc(nm)}</b>!</p><button class="sbtn go" data-go>Lanceer</button><button class="t-other" type="button">Ben jij iemand anders?</button></div>
    </div></div><div class="t-count"></div></div>`;
  const S=space(r.querySelector("canvas"),{s:0,auto:.45,sway:true,labels:false,back:1100,hy:.32});
  const form=r.querySelector(".t-form"),wel=r.querySelector(".t-welcome"),inp=r.querySelector("#t-name");
  r.querySelector(".t-other").onclick=()=>{wel.hidden=true;form.hidden=false;inp.focus()};
  const go=async()=>{
    r.querySelectorAll(".sbtn").forEach(b=>b.disabled=true);
    r.querySelector(".t-wrap").classList.add("gone");const c=r.querySelector(".t-count");
    for(const n of[3,2,1]){if(screen!=="title")return;c.innerHTML=`<span>${n}</span>`;G.beep(440,.12,"square",.05);await sleep(600)}
    c.innerHTML=`<span>GO!</span>`;G.beep(880,.25,"square",.05);for(let i=0;i<10;i++)G.beep(90+i*30,.12,"sawtooth",.03,i*.08);
    const t0=performance.now(),sc=r.querySelector(".s-scene");let faded=false;
    for(;;){const u=(performance.now()-t0)/1400;if(u>=1||screen!=="title")break;S.camT=Math.min(S.camT+.015+.16*u*u,N-1.5);if(u>.55&&!faded){faded=true;sc.classList.add("fade")}await sleep(16)}
    if(screen==="title")show("menu");
  };
  form.onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v){inp.focus();inp.classList.add("shake");setTimeout(()=>inp.classList.remove("shake"),400);return}setName(v);go()};
  r.querySelector("[data-go]").onclick=go;
  logoTaps(r.querySelector(".t-logo svg"));
}

/* ---------- missiecentrum ---------- */
function menu(r){
  const tot=regStars(),rk=rankOf(tot),ci=curLevel(),L=G.LEVELS[ci],wx=worlds().find(x=>x.w===L.w);
  const done=wx.idx.filter(i=>starsOf(i)>0).length,sk=+G.streak()||0,nm=getName();
  const install=!G.standalone&&(G.canInstall||/iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent)&&"ontouchend" in document);
  r.innerHTML=`<div class="s-scene"><canvas class="s-canvas"></canvas><div class="m-grid">
    <header class="m-head"><div class="m-brand">${bliepSVG()}<b>${nm?`Hoi ${esc(nm)}!`:"Bliep"}</b></div>
      <div class="m-rank panel"><span class="kicker">Rang</span><b>${rk.name}</b><span>★ ${tot}</span></div></header>
    <button class="m-main panel hazard">
      <span class="m-art"><canvas class="s-canvas"></canvas></span>
      <span class="m-text">
        <span class="kicker">Sterrenreis · planeet ${L.w} van ${worlds().length}</span>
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
        ${G.DAILY.map((d,j)=>{const s=G.progress[d.id]||0;return`<button class="m-row d-${d.daily}" data-daily="${j}">
          <span class="m-diff">${G.DIFF[d.daily]}</span><b>${d.name}</b><span class="m-dst">${s?`<span class="st">${[0,1,2].map(k=>starSVG(k<s)).join("")}</span>`:"Start"}</span></button>`}).join("")}
        <div class="m-week" aria-label="Deze week">${playedDays().map(d=>`<span class="m-day${d.on?" on":""}${d.today?" today":""}"><i>${d.on?"★":""}</i>${d.lbl}</span>`).join("")}</div>
      </section>
      <button class="m-draw panel" data-draw>${penIcon}<span><b>Tekenblad</b><small>Vrij tekenen met Bliep</small></span></button>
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
  logoTaps(r.querySelector(".m-brand svg"));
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
  S.onWorld=lw=>{kt.querySelector(".kicker").textContent=`Planeet ${lw} van ${WS.length}`;kt.querySelector("b").textContent=G.WORLDS[lw];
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
  const nx=nextOf(info),nm=getName(),fresh=nx!=null&&!G.progress[G.LEVELS[nx].id]?G.newBlocks(nx):[];
  r.innerHTML=`<div class="s-scene"><canvas class="s-canvas"></canvas><div class="w-card panel hazard">
    <p class="kicker">${L.daily?`Missie van vandaag · ${G.DIFF[L.daily]}`:`Missie ${info.i+1} · ${L.name}`}</p>
    <h1>${L.start?(score===3?"Zaak opgelost!":"Gerepareerd!"):score===3?"Perfecte landing!":"Missie geslaagd!"}</h1>
    <div class="w-stars">${[0,1,2].map(k=>`<span class="w-star ${k<score?"on":""}" style="--d:${.45+k*.35}s">${starSVG(false)}<span class="f">${starSVG(true)}</span></span>`).join("")}</div>
    <p class="w-text">${nm?`Goed gedaan, ${esc(nm)}! `:""}${winText(info)}</p>
    ${!L.start&&info.n>L.best?`<p class="w-better"><b>Zo kan het korter:</b> ${L.howto||howtoOf(L.sol,L.fnSol)}</p>`:""}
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
})();
