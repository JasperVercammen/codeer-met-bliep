import { usesMagic } from "../../src/universes/coding/program.ts";
import { findAny, getList, inMagic } from "../../src/universes/coding/editing.ts";
import { beep } from "../sound.js";
import { S } from "../state.js";
import { addBlock, edited, noSelfFunc } from "./blocks.js";
import { $ } from "../util.js";

let drag=null,suppressClick=false;
const dropline=$("#dropline");
document.addEventListener("pointerdown",e=>{
  if(S.running||(e.button!==undefined&&e.button!==0))return;
  if(e.target.closest("[data-act],.x,.step,.dirbtn")||S.probe)return;
  let src,el;
  const blk=e.target.closest(".blk");
  if(blk){src={type:blk.dataset.type};el=blk}
  else{
    const h=e.target.closest(".chip,.loop-head");
    if(!h||!h.closest("#progcard"))return;
    el=h.classList.contains("chip")?h:h.parentElement;src={id:+el.dataset.id};
  }
  drag={src,el,x0:e.clientX,y0:e.clientY,started:false,pid:e.pointerId,drop:null};
});
function beginDrag(e){
  const r=drag.el.getBoundingClientRect();
  const g=drag.el.cloneNode(true);g.classList.add("ghost");g.classList.remove("run");
  g.style.width=r.width+"px";
  drag.ox=e.clientX-r.left;drag.oy=e.clientY-r.top;drag.ghost=g;drag.started=true;
  document.body.appendChild(g);
  if(drag.src.id)drag.el.classList.add("dragging");
  beep(500,.04,"triangle",.03);
}
function findDrop(x,y){
  const under=document.elementFromPoint(x,y);
  const box=under&&under.closest("[data-target]");
  if(!box||!box.closest("#progcard"))return null;
  if(drag.src.id&&drag.el.contains(box))return null;
  const kids=[...box.children].filter(c=>c.matches(".chip,.loop")&&c!==drag.el);
  let idx=kids.findIndex(c=>{const r=c.getBoundingClientRect();return y<r.top+r.height/2});
  if(idx<0)idx=kids.length;
  const br=box.getBoundingClientRect();
  let ly;
  if(idx<kids.length)ly=kids[idx].getBoundingClientRect().top-4;
  else if(kids.length)ly=kids[kids.length-1].getBoundingClientRect().bottom+1;
  else ly=br.top+8;
  return{box,key:box.dataset.target,index:idx,lx:br.left+8,ly,lw:Math.max(60,Math.min(br.width-16,280))};
}
document.addEventListener("pointermove",e=>{
  if(!drag||e.pointerId!==drag.pid)return;
  if(!drag.started){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<8)return;beginDrag(e)}
  e.preventDefault();
  drag.ghost.style.transform=`translate(${e.clientX-drag.ox}px,${e.clientY-drag.oy}px) rotate(-2deg)`;
  document.querySelectorAll(".drop-into").forEach(b=>b.classList.remove("drop-into"));
  const d=findDrop(e.clientX,e.clientY);drag.drop=d;
  if(d){
    d.box.classList.add("drop-into");dropline.hidden=false;
    dropline.style.width=d.lw+"px";dropline.style.transform=`translate(${d.lx}px,${d.ly}px)`;
  }else dropline.hidden=true;
  if(e.clientY<50)scrollBy(0,-12);else if(e.clientY>innerHeight-50)scrollBy(0,12);
},{passive:false});
function endDrag(){
  if(!drag)return;
  if(drag.ghost)drag.ghost.remove();
  drag.el.classList.remove("dragging");
  dropline.hidden=true;
  document.querySelectorAll(".drop-into").forEach(b=>b.classList.remove("drop-into"));
}
document.addEventListener("pointerup",e=>{
  if(!drag||e.pointerId!==drag.pid)return;
  const d=drag;
  if(d.started){
    endDrag();suppressClick=true;setTimeout(()=>{suppressClick=false},60);
    if(d.drop){
      const{key,index}=d.drop;
      if(d.src.type)addBlock(d.src.type,key,index);
      else{
        const r=findAny(d.src.id);
        if(r){
          if(usesMagic(r.node)&&inMagic(key))noSelfFunc();
          else{r.list.splice(r.index,1);getList(key).splice(index,0,r.node);beep(620,.05,"triangle",.04);edited()}
        }
      }
    }
  }
  drag=null;
});
document.addEventListener("pointercancel",()=>{if(drag&&drag.started)endDrag();drag=null});
document.addEventListener("click",e=>{if(suppressClick){e.stopPropagation();e.preventDefault();suppressClick=false}},true);
