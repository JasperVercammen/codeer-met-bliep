import { skyFx, space as spaceScene } from "../../src/app/canvas/space.js";
import { G } from "../api.js";
import { N, bg, curLevel, starsOf, worlds } from "./screens.js";

export function twinkle(cv,fill){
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


export const space=(cv,o)=>spaceScene(cv,{count:N,missions:G.MISSIONS,worlds,unlocked:G.unlocked,starsOf,current:curLevel,beep:G.beep},o);
