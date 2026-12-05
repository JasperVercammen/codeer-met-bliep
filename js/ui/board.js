import { COLORS, KEY_COLORS, keySVG } from "../../src/universes/coding/defs.ts";
import { gateOpen, resetWorld, activateBot, world } from "../../src/universes/coding/engine.ts";
import { myRobot } from "../../src/core/players.ts";
import { S, cur, curFn, level, rel, runSetup } from "../state.js";
import { $ } from "../util.js";

function usesVar(){const s=JSON.stringify([cur(),curFn()]);return s.includes('"var"')||s.includes("setvar")||s.includes("incvar")}
export function renderHud(){
  const el=$("#hud");if(!world)return;
  const L=S.mode==="level"?level():null,parts=[];
  if(world.hasKeys){
    const held=["a","c"].flatMap(k=>Array(world.heldKeys[k]).fill(k));
    parts.push(`<span>Sleutels: ${held.length?held.map(keySVG).join(""):"geen"}</span>`);
  }
  if(L&&L.loopSources&&L.loopSources.includes("stars"))parts.push(`<span>★ sterren: ${world.collected.size}</span>`);
  if((L&&L.counter)||(S.mode==="draw"&&usesVar()))parts.push(`<span>Teller: ${world.counter}</span>`);
  el.hidden=!parts.length;el.innerHTML=parts.join("");
}

/* ---------- bord tekenen ---------- */
const cv=$("#board"),ctx=cv.getContext("2d");let cell=60,dpr=1;
export function sizeBoard(){
  if(!world)return;
  const wrapW=$("#boardWrap").clientWidth||480;
  const maxH=Math.min(window.innerHeight*.62,520);
  cell=Math.max(24,Math.floor(Math.min(wrapW/world.width,maxH/world.height,96)));
  dpr=window.devicePixelRatio||1;
  cv.width=world.width*cell*dpr;cv.height=world.height*cell*dpr;
  cv.style.width=world.width*cell+"px";cv.style.height=world.height*cell+"px";
}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function starPath(cx,cy,r,rot){ctx.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,rad=i%2?r*.45:r;ctx.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad)}ctx.closePath()}
function drawRobot(cx,cy,s,t){
  const w=s*.74,h=s*.6,f=world.face;
  ctx.fillStyle="rgba(0,0,0,.18)";ctx.beginPath();ctx.ellipse(cx,cy+h*.62,w*.44,s*.06,0,0,Math.PI*2);ctx.fill();
  if(rel()){
    const tx=cx+f[0]*(w*.5+s*.2),ty=cy+f[1]*(h*.5+s*.2),bx=cx+f[0]*(w*.5+s*.02),by=cy+f[1]*(h*.5+s*.02),px=-f[1]*s*.13,py=f[0]*s*.13;
    ctx.fillStyle="#ffc93c";ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,s*.035);ctx.lineJoin="round";
    ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(bx+px,by+py);ctx.lineTo(bx-px,by-py);ctx.closePath();ctx.fill();ctx.stroke();
  }
  const R=myRobot(),ball=S.mode==="draw"?COLORS[world.color]:world.bots?(world.activeBot===1?"#3d7bff":"#ff6b57"):R.ball;
  ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,s*.045);ctx.lineCap="round";
  const bob=Math.sin(t/260)*s*.02,ants=R.extra==="duo"?[-w*.22,w*.22]:[0];
  for(const ax of ants){
    ctx.beginPath();ctx.moveTo(cx+ax,cy-h/2);ctx.lineTo(cx+ax,cy-h/2-s*.15);ctx.stroke();
    ctx.fillStyle=ball;ctx.beginPath();ctx.arc(cx+ax,cy-h/2-s*.19+bob,s*.075,0,Math.PI*2);ctx.fill();ctx.stroke();
  }
  if(R.extra==="ears"){ctx.fillStyle=ball;for(const sx of[-1,1]){rr(cx+sx*w*.5-s*.06,cy-h*.25,s*.12,h*.45,s*.04);ctx.fill();ctx.stroke()}}
  ctx.fillStyle="#1d2b3a";rr(cx-w*.42,cy+h*.38,w*.26,s*.1,s*.04);ctx.fill();rr(cx+w*.16,cy+h*.38,w*.26,s*.1,s*.04);ctx.fill();
  ctx.fillStyle=R.body;rr(cx-w/2,cy-h/2,w,h,s*.15);ctx.fill();ctx.stroke();
  ctx.fillStyle="#173a4a";rr(cx-w*.36,cy-h*.33,w*.72,h*.56,s*.09);ctx.fill();
  const ex=f[0]*s*.055,ey=f[1]*s*.04,blink=(t%3600)<130;
  ctx.fillStyle=R.eyes;ctx.strokeStyle=R.eyes;
  for(const sx of[-1,1]){
    const px=cx+sx*w*.15+ex,py=cy-h*.1+ey;
    if(blink||world.sad>0){ctx.lineWidth=Math.max(2,s*.035);ctx.beginPath();ctx.moveTo(px-s*.05,py);ctx.lineTo(px+s*.05,py);ctx.stroke()}
    else{ctx.beginPath();ctx.arc(px,py,s*.06,0,Math.PI*2);ctx.fill()}
  }
  ctx.lineWidth=Math.max(1.5,s*.03);ctx.beginPath();
  if(world.sad>0)ctx.arc(cx+ex,cy+h*.16+ey,s*.06,Math.PI*1.15,Math.PI*1.85);
  else ctx.arc(cx+ex,cy+h*.04+ey,s*.07,Math.PI*.2,Math.PI*.8);
  ctx.stroke();
  ctx.fillStyle="rgba(255,107,87,.55)";
  ctx.beginPath();ctx.arc(cx-w*.33,cy+h*.12,s*.035,0,Math.PI*2);ctx.arc(cx+w*.33,cy+h*.12,s*.035,0,Math.PI*2);ctx.fill();
}
function draw(t){
  if(!world)return;
  const c=cell,W=world.width,H=world.height;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W*c,H*c);
  if(S.mode==="level"){
    ctx.fillStyle="#0c1820";rr(0,0,W*c,H*c,16);ctx.fill();
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){ctx.fillStyle=(x+y)%2?"#2f6574":"#285a69";rr(x*c+2,y*c+2,c-4,c-4,c*.16);ctx.fill()}
  }else{
    ctx.fillStyle="#fffdf6";rr(0,0,W*c,H*c,16);ctx.fill();
    ctx.fillStyle="#d9d3c3";
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){ctx.beginPath();ctx.arc(x*c+c/2,y*c+c/2,Math.max(1.5,c*.04),0,Math.PI*2);ctx.fill()}
  }
  const k=.2;world.prevX+=(world.x-world.prevX)*k;world.prevY+=(world.y-world.prevY)*k;
  if(world.trail.length){
    ctx.lineCap="round";ctx.lineWidth=c*.24;
    world.trail.forEach((s,i)=>{
      const last=i===world.trail.length-1;
      ctx.strokeStyle=s.color;ctx.beginPath();ctx.moveTo(s.x1*c+c/2,s.y1*c+c/2);
      ctx.lineTo((last?world.prevX:s.x2)*c+c/2,(last?world.prevY:s.y2)*c+c/2);ctx.stroke();
    });
  }
  world.buttons.forEach(k2=>{
    const[x,y]=k2.split(",").map(Number),cx=x*c+c/2,cy=y*c+c/2;
    ctx.fillStyle="#1d2b3a";ctx.beginPath();ctx.arc(cx,cy,c*.3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=world.buttonPressed?"#2bb673":"#ff6b57";ctx.beginPath();ctx.arc(cx,cy-(world.buttonPressed?0:c*.04),c*.22,0,Math.PI*2);ctx.fill();
  });
  world.buttonDoors.forEach(k2=>{
    const[x,y]=k2.split(",").map(Number),X=x*c,Y=y*c;
    ctx.globalAlpha=world.buttonPressed?.3:1;ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.05);
    for(let i=0;i<4;i++){const bx=X+c*(.2+i*.2);ctx.fillStyle=world.buttonPressed?"#2bb673":"#ff6b57";rr(bx-c*.05,Y+c*.1,c*.1,c*.8,c*.04);ctx.fill();ctx.stroke()}
    ctx.globalAlpha=1;
  });
  const need=world.stars.length,want=need?world.collected.size/need:1;
  world.fill+=(want-world.fill)*.12;if(Math.abs(want-world.fill)<.002)world.fill=want;
  const full=world.fill>.999;
  world.goals.forEach((goal,gi)=>{
    if(!goal)return;
    const[gx,gy]=goal,cx=gx*c+c/2,cy=gy*c+c/2,pulse=1+Math.sin(t/300)*.08;
    ctx.fillStyle=full?"rgba(255,201,60,.28)":"rgba(255,201,60,.08)";ctx.beginPath();ctx.arc(cx,cy,c*.42*pulse,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.04);
    ctx.fillStyle="#1d2b3a";rr(cx-c*.08,cy-c*.34,c*.16,c*.08,c*.02);ctx.fill();
    ctx.fillStyle="#3a4a5c";rr(cx-c*.2,cy-c*.28,c*.4,c*.56,c*.07);ctx.fill();
    if(world.fill>0){
      ctx.save();rr(cx-c*.2,cy-c*.28,c*.4,c*.56,c*.07);ctx.clip();
      ctx.fillStyle=gi===1?"#3d7bff":"#2bb673";ctx.fillRect(cx-c*.2,cy+c*.28-c*.56*world.fill,c*.4,c*.56*world.fill);
      ctx.restore();
    }
    if(need&&!full){
      ctx.strokeStyle="rgba(29,43,58,.55)";ctx.lineWidth=Math.max(1,c*.02);
      for(let s2=1;s2<need;s2++){const ly=cy+c*.28-c*.56*s2/need;ctx.beginPath();ctx.moveTo(cx-c*.2,ly);ctx.lineTo(cx+c*.2,ly);ctx.stroke()}
    }
    ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.04);rr(cx-c*.2,cy-c*.28,c*.4,c*.56,c*.07);ctx.stroke();
    ctx.fillStyle=full?"#fff":"rgba(255,255,255,.35)";ctx.beginPath();
    ctx.moveTo(cx+c*.04,cy-c*.2);ctx.lineTo(cx-c*.1,cy+c*.03);ctx.lineTo(cx,cy+c*.03);ctx.lineTo(cx-c*.04,cy+c*.2);ctx.lineTo(cx+c*.1,cy-c*.04);ctx.lineTo(cx,cy-c*.04);ctx.closePath();ctx.fill();
  });
  world.stars.forEach(k2=>{
    if(world.collected.has(k2))return;
    const[x,y]=k2.split(",").map(Number);
    starPath(x*c+c/2,y*c+c/2,c*.3,Math.sin(t/700+x+y)*.25);
    ctx.fillStyle="#ffc93c";ctx.fill();ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.035);ctx.lineJoin="round";ctx.stroke();
  });
  world.doors.forEach((col,k2)=>{
    const[x,y]=k2.split(",").map(Number),X=x*c,Y=y*c;
    ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.04);
    ctx.fillStyle=KEY_COLORS[col].door;rr(X+c*.14,Y+c*.08,c*.72,c*.84,c*.14);ctx.fill();ctx.stroke();
    ctx.strokeStyle="rgba(29,43,58,.35)";ctx.lineWidth=Math.max(1,c*.025);
    ctx.beginPath();ctx.moveTo(X+c*.38,Y+c*.14);ctx.lineTo(X+c*.38,Y+c*.88);ctx.moveTo(X+c*.62,Y+c*.14);ctx.lineTo(X+c*.62,Y+c*.88);ctx.stroke();
    ctx.fillStyle="#1d2b3a";ctx.beginPath();ctx.arc(X+c*.5,Y+c*.46,c*.07,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(X+c*.46,Y+c*.48);ctx.lineTo(X+c*.54,Y+c*.48);ctx.lineTo(X+c*.57,Y+c*.64);ctx.lineTo(X+c*.43,Y+c*.64);ctx.closePath();ctx.fill();
  });
  world.gates.forEach((g,k2)=>{
    const[x,y]=k2.split(",").map(Number),X=x*c,Y=y*c,open=gateOpen(g);
    ctx.globalAlpha=open?.45:1;ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.04);
    ctx.fillStyle=KEY_COLORS.a.door;rr(X+c*.14,Y+c*.08,c*.36,c*.84,c*.1);ctx.fill();
    ctx.fillStyle=KEY_COLORS.c.door;rr(X+c*.5,Y+c*.08,c*.36,c*.84,c*.1);ctx.fill();
    rr(X+c*.14,Y+c*.08,c*.72,c*.84,c*.14);ctx.stroke();
    ctx.fillStyle="#fff";rr(X+c*.2,Y+c*.36,c*.6,c*.28,c*.08);ctx.fill();ctx.stroke();
    ctx.fillStyle="#1d2b3a";ctx.font=`800 ${Math.round(c*.2)}px Nunito,sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(g.toUpperCase(),X+c*.5,Y+c*.51);ctx.globalAlpha=1;
  });
  world.looseKeys.forEach((col,k2)=>{
    const[x,y]=k2.split(",").map(Number),cx=x*c+c/2,cy=y*c+c/2+Math.sin(t/400+x)*c*.03;
    ctx.save();ctx.translate(cx,cy);ctx.rotate(-.5);
    ctx.fillStyle=KEY_COLORS[col].key;ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.035);ctx.lineJoin="round";
    ctx.beginPath();ctx.moveTo(-c*.04,-c*.05);ctx.lineTo(c*.3,-c*.05);ctx.lineTo(c*.3,c*.05);ctx.lineTo(c*.24,c*.05);ctx.lineTo(c*.24,c*.13);ctx.lineTo(c*.16,c*.13);ctx.lineTo(c*.16,c*.05);ctx.lineTo(-c*.04,c*.05);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(-c*.14,0,c*.13,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle="#1d2b3a";ctx.beginPath();ctx.arc(-c*.14,0,c*.045,0,Math.PI*2);ctx.fill();
    ctx.restore();
  });
  world.rocks.forEach(k2=>{
    const[x,y]=k2.split(",").map(Number),cx=x*c+c/2,cy=y*c+c/2;
    ctx.fillStyle="#8793a2";ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.035);
    ctx.beginPath();ctx.moveTo(cx-c*.36,cy+c*.26);ctx.lineTo(cx-c*.3,cy-c*.08);ctx.lineTo(cx-c*.1,cy-c*.3);ctx.lineTo(cx+c*.18,cy-c*.26);ctx.lineTo(cx+c*.36,cy-c*.02);ctx.lineTo(cx+c*.34,cy+c*.26);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#c3ccd6";ctx.beginPath();ctx.moveTo(cx-c*.22,cy-c*.06);ctx.lineTo(cx-c*.08,cy-c*.2);ctx.lineTo(cx+c*.08,cy-c*.17);ctx.lineTo(cx-c*.04,cy-c*.04);ctx.closePath();ctx.fill();
  });
  const paint=()=>{
    let ox=0,oy=0;
    if(world.bump>0){const b=Math.sin(world.bump*Math.PI)*c*.28;ox=world.bumpDir[0]*b;oy=world.bumpDir[1]*b;world.bump=Math.max(0,world.bump-.07)}
    if(world.jump>0){oy-=Math.abs(Math.sin(world.jump*Math.PI*3))*c*.22;world.jump=Math.max(0,world.jump-.012)}
    if(world.sad>0)world.sad=Math.max(0,world.sad-.006);
    drawRobot(world.prevX*c+c/2+ox,world.prevY*c+c/2+oy,c*(S.mode==="draw"?.86:rel()?.74:.9),t);
  };
  if(world.bots){
    const keep=world.activeBot;
    world.bots.forEach((_,i)=>{if(i===keep)return;activateBot(i);world.prevX+=(world.x-world.prevX)*k;world.prevY+=(world.y-world.prevY)*k;paint()});
    activateBot(keep);
  }
  paint();
}

export function resetBoard(){resetWorld(runSetup());sizeBoard();renderHud()}
export function frame(t){if(document.body.classList.contains("playing"))draw(t);requestAnimationFrame(frame)}
