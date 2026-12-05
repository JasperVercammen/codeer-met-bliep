import type { Board, Mission, Program, ProgramNode, Spec } from "./types.ts";
import { COLORS, DIRS, DIR_ORDER, KEYCOL, MAXSTEPS, countSpec, isVar } from "./defs.ts";
import { LEVELS } from "./levels/index.ts";
import { changesFor, fixScore, fromSpec } from "./program.ts";
import { beep } from "../../../js/sound.js";
import { S, cur, curFn, fns, level, noElse, programs } from "../../../js/state.js";

export const view={reset(){},hud(){}};
export let world;
export function parse(rows:Board){
  const H=rows.length,W=rows[0].length,rocks=new Set<string>(),stars:string[]=[],doors=new Map<string,string>(),keyItems=new Map<string,string>(),gates=new Map<string,string>(),buttons=new Set<string>(),bdoors=new Set<string>(),starts=[[0,0]],goals:number[][]=[];
  rows.forEach((r,y)=>[...r].forEach((c,x)=>{
    const k=x+","+y;
    if(c==="R"||c==="r")starts[c==="R"?0:1]=[x,y];else if(c==="B"||c==="b")goals[c==="B"?0:1]=[x,y];else if(c==="*")stars.push(k);else if(c==="#")rocks.add(k);
    else if(c==="K")buttons.add(k);else if(c==="D")bdoors.add(k);
    else if(c==="a"||c==="c")keyItems.set(k,c);else if(c==="A"||c==="C")doors.set(k,c.toLowerCase());
    else if(c==="G"||c==="O")gates.set(k,c==="G"?"en":"of");
  }));
  return{W,H,start:starts[0],goal:goals[0]||null,starts,goals,stars,rocks,doors,keyItems,gates,buttons,bdoors};
}
export function resetWorld(){
  const base=S.mode==="draw"?{W:11,H:11,start:[5,5],goal:null,starts:[[5,5]],goals:[],stars:[],rocks:new Set(),doors:new Map(),keyItems:new Map(),gates:new Map(),buttons:new Set(),bdoors:new Set()}:parse(S.maps[S.bi]);
  const d=DIR_ORDER.indexOf(S.mode==="level"&&level().face||"right");
  world=Object.assign(base,{x:base.start[0],y:base.start[1],rx:base.start[0],ry:base.start[1],dir:d,face:DIRS[DIR_ORDER[d]],
    got:new Set(),trail:[],color:0,bump:0,bdir:[0,0],jump:0,sad:0,keys:{a:0,c:0},v:0,hasKeys:base.doors.size>0||base.keyItems.size>0||base.gates.size>0,pressed:false,ai:0,bots:null,fill:base.stars.length?0:1});
  if(base.starts.length>1)world.bots=base.starts.map(([x,y])=>({x,y,rx:x,ry:y,dir:d,face:DIRS[DIR_ORDER[d]],bump:0,bdir:[0,0],jump:0,sad:0}));
  view.reset();
}
function resolveDir(dir){
  if(dir==="fwd")return DIR_ORDER[world.dir];
  if(dir==="lhand")return DIR_ORDER[(world.dir+3)%4];
  if(dir==="rhand")return DIR_ORDER[(world.dir+1)%4];
  return dir;
}
function blockAt(nx,ny){
  if(nx<0||ny<0||nx>=world.W||ny>=world.H)return{why:"rand"};
  const k=nx+","+ny,gate=world.gates.get(k),door=world.doors.get(k);
  if(world.rocks.has(k))return{why:"rots"};
  if(otherBot(nx,ny))return{why:"bliep"};
  if(world.bdoors.has(k)&&!world.pressed)return{why:"knopdeur"};
  if(gate&&!gateOpen(gate))return{why:"poort",gate};
  if(door&&!world.keys[door])return{why:"deur",col:door};
  return null;
}
function free(dir){
  const[dx,dy]=DIRS[resolveDir(dir)];
  return!blockAt(world.x+dx,world.y+dy);
}
export const gateOpen=g=>g==="en"?world.keys.a>0&&world.keys.c>0:world.keys.a>0||world.keys.c>0;
function starAt(dir){
  const[dx,dy]=DIRS[resolveDir(dir)],k=(world.x+dx)+","+(world.y+dy);
  return world.stars.includes(k)&&!world.got.has(k);
}
function sense(dir,s="free"){
  const v=isVar(s)?world.v===0:s==="free"||s==="nfree"?free(dir):starAt(dir);
  return s[0]==="n"?!v:v;
}
export function test(n){
  const a=sense(n.dir,n.s);
  if(!n.join)return a;
  const b=sense(n.c2.dir,n.c2.s);
  return n.join==="en"?a&&b:a||b;
}
const BOT_KEYS=["x","y","rx","ry","dir","face","bump","bdir","jump","sad"];
export function swapTo(i){
  if(!world.bots||world.ai===i)return;
  BOT_KEYS.forEach(k=>{world.bots[world.ai][k]=world[k];world[k]=world.bots[i][k]});world.ai=i;
}
export const botAt=i=>i===world.ai?world:world.bots[i];
const onGoal=i=>{const g=world.goals[i],b=botAt(i);return!!g&&b.x===g[0]&&b.y===g[1]};
const atGoal=()=>onGoal(world.ai);
const isWin=()=>(world.bots?world.bots.every((_,i)=>onGoal(i)):atGoal())&&world.got.size===world.stars.length;
const otherBot=(x,y)=>!!world.bots&&world.bots.some((_,i)=>i!==world.ai&&botAt(i).x===x&&botAt(i).y===y);

/* ---------- uitvoeren ---------- */
function* exec(nodes,chain){
  for(const n of nodes){
    if(n.type==="loop"){
      const times=n.src==="stars"?world.got.size:n.src==="var"?world.v:n.n;
      if(n.src&&n.src!=="num")yield{check:true,n,chain};
      for(let i=0;i<Math.min(times,50);i++)yield* exec(n.body,chain.concat(n.id));
    }
    else if(n.type==="whileB"){
      if(!n.body.length){yield{empty:"while"};return}
      let guard=0;
      while(test(n)){
        yield{check:true,n,chain};
        yield* exec(n.body,chain.concat(n.id));
        if(++guard>MAXSTEPS){yield{forever:true};return}
      }
      yield{check:true,n,chain};
    }
    else if(n.type==="until"){
      if(!n.body.length){yield{empty:"until"};return}
      let guard=0;
      while(!atGoal()){
        yield{check:true,n,chain};
        yield* exec(n.body,chain.concat(n.id));
        if(++guard>MAXSTEPS){yield{forever:true};return}
      }
    }
    else if(n.type==="if"){
      yield{check:true,n,chain};
      yield* exec(test(n)?n.body:noElse()?[]:n.els,chain.concat(n.id));
    }
    else if(n.type==="func"){
      if(chain.length>40)return;
      yield* exec(curFn(),chain.concat(n.id));
    }
    else yield{n,chain};
  }
}
function doStep(n){
  if(n.type==="color"){world.color=n.c;beep(880,.05,"triangle");return{ok:true}}
  if(n.type==="setvar"||n.type==="incvar"||n.type==="decvar"){
    world.v=n.type==="setvar"?n.v:n.type==="incvar"?world.v+1:Math.max(0,world.v-1);beep(700+world.v*40,.06,"triangle");view.hud();return{ok:true,turn:true};
  }
  if(n.type==="wait"){beep(300,.05,"triangle",.03);return{ok:true,turn:true}}
  if(n.type==="turnL"||n.type==="turnR"){
    world.dir=(world.dir+(n.type==="turnL"?3:1))%4;world.face=DIRS[DIR_ORDER[world.dir]];
    beep(n.type==="turnL"?520:600,.05,"triangle",.035);return{ok:true,turn:true};
  }
  const dname=n.type==="fwd"?DIR_ORDER[world.dir]:n.type;
  const[dx,dy]=DIRS[dname];world.face=[dx,dy];
  const nx=world.x+dx,ny=world.y+dy;
  const blocked=blockAt(nx,ny);
  if(blocked){world.bump=1;world.bdir=[dx,dy];world.sad=1;return{ok:false,...blocked}}
  const k=nx+","+ny,door=world.doors.get(k);
  if(door){
    world.keys[door]--;world.doors.delete(k);beep(330,.08,"square",.04);beep(660,.12,"square",.04,.08);
  }
  if(S.mode==="draw")world.trail.push({x1:world.x,y1:world.y,x2:nx,y2:ny,c:COLORS[world.color]});
  world.rx=world.x;world.ry=world.y;world.x=nx;world.y=ny;
  if(world.buttons.has(k)&&!world.pressed){world.pressed=true;beep(523,.08,"square",.04);beep(784,.12,"square",.04,.08)}
  if(world.keyItems.has(k)){world.keys[world.keyItems.get(k)]++;world.keyItems.delete(k);beep(1175,.08,"square",.04);beep(1568,.12,"square",.04,.08)}
  else if(world.stars.includes(k)&&!world.got.has(k)){world.got.add(k);beep(988,.07,"square",.04);beep(1319,.1,"square",.04,.07)}
  else if(!door)beep(S.mode==="draw"?300+world.color*60:392,.04,"triangle",.035);
  view.hud();
  return{ok:true};
}
function failMsg(r){
  if(r.why==="deur")return`De ${KEYCOL[r.col].name} deur zit op slot. Pak eerst een ${KEYCOL[r.col].name} sleutel!`;
  if(r.why==="poort")return r.gate==="en"?"De EN-poort gaat pas open als Bliep de gele én de blauwe sleutel heeft.":"De OF-poort gaat open met een gele of een blauwe sleutel. Bliep heeft er nog geen.";
  return{bliep:"Bonk! De twee Blieps botsen tegen elkaar. Kan er eentje even wachten?",knopdeur:"Deze deur gaat pas open als een Bliep over de knop is gereden.",
    rots:"Bonk! Bliep botst tegen een rots.",rand:"Oeps! Daar is de rand van het bord. Bliep kan daar niet verder."}[r.why];
}
function* playTwins(){
  const gens=world.bots.map((_,i)=>{swapTo(i);return exec(cur(),[])}),alive=gens.map(()=>true);
  let moves=0,steps=0;
  while(alive.some(Boolean)){
    for(let i=0;i<gens.length;i++){
      if(!alive[i])continue;
      swapTo(i);
      for(;;){
        const{value:st,done}=gens[i].next();
        if(done){alive[i]=false;break}
        if(st.empty)return{msg:"Een blok in je programma is nog leeg. Klik erin en kies een blok."};
        if(st.forever||++steps>MAXSTEPS*4)return{msg:"De Blieps blijven maar doorgaan. Wacht er een voor altijd? Kijk nog eens naar je regel."};
        if(st.check){yield{st};continue}
        moves++;
        const r=doStep(st.n);
        yield{st,r};
        if(!r.ok){beep(140,.25,"sawtooth",.05);return{msg:`Bliep ${i+1}: `+failMsg(r)}}
        if(isWin())return"win";
        break;
      }
    }
    if(moves>=MAXSTEPS*2)return{msg:"Dat zijn heel veel stappen! De Blieps stoppen."};
  }
  world.sad=1;beep(200,.2,"triangle");
  const left=world.stars.length-world.got.size;
  return{msg:left?`De Blieps hebben nog niet alle sterren. Er ${left===1?"ontbreekt nog 1 ster":"ontbreken nog "+left+" sterren"}.`:"Nog niet allebei bij hun eigen batterij. Bliep 1 hoort bij de groene, Bliep 2 bij de blauwe."};
}
export function* play(){
  if(world.bots)return yield* playTwins();
  let moves=0,steps=0;
  for(const st of exec(cur(),[])){
    if(st.empty)return{msg:st.empty==="while"?"Je ‘zolang’-blok is nog leeg. Klik erin en kies een blok.":"Je ‘herhaal tot’-blok is nog leeg. Klik erin en kies een blok."};
    if(st.forever||++steps>MAXSTEPS*2)return{msg:"Bliep blijft maar doorgaan en komt nooit bij de batterij. Kijk nog eens naar je herhaal-blok."};
    if(st.check){yield{st};continue}
    moves++;
    const r=doStep(st.n);
    yield{st,r};
    if(!r.ok){beep(140,.25,"sawtooth",.05);return{msg:failMsg(r)}}
    if(moves>=MAXSTEPS)return{msg:"Dat zijn heel veel stappen! Bliep stopt na "+MAXSTEPS+" stappen."};
    if(S.mode==="level"&&isWin())return"win";
  }
  if(S.mode==="draw")return moves?"win":{msg:"Er gebeurde niets. Is een blok nog leeg?"};
  if(!moves)return{msg:"Er gebeurde niets. Is je toverblok of herhaal-blok nog leeg?"};
  const left=world.stars.length-world.got.size;
  world.sad=1;beep(200,.2,"triangle");
  return{msg:left?`Bliep heeft nog niet alle sterren. Er ${left===1?"ontbreekt nog 1 ster":"ontbreken nog "+left+" sterren"}.`:"Bliep is nog niet bij de batterij. Nog even proberen!"};
}
export function simulate(i:number,spec:Spec,fnSpec:Spec=[],boards:Board[]|null=null,lv:Mission|null=null){return headless(i,fromSpec(spec),fromSpec(fnSpec),boards,lv)}
export function looseLoop(i:number,prog:Program,fn:Program,boards:Board[]|null,lv:Mission|null=null){
  const loops:ProgramNode[]=[],walk=(list:Program)=>list.forEach(n=>{if(n.type==="loop"&&(!n.src||n.src==="num"))loops.push(n);(["body","els"] as const).forEach(k=>n[k]&&walk(n[k]))});
  walk(prog);walk(fn);
  return loops.some(n=>{(n.n as number)--;try{return headless(i,prog,fn,boards,lv).every(r=>r==="win")}finally{(n.n as number)++}});
}
export function starsFor(i:number,spec:Spec,fnSpec:Spec=[],boards:Board[]|null=null,lv:Mission|null=null){
  const prog=fromSpec(spec),fn=fromSpec(fnSpec);
  if(headless(i,prog,fn,boards,lv).some(r=>r!=="win"))return 0;
  const L=lv||LEVELS[i],loose=looseLoop(i,prog,fn,boards,lv);
  return L.start?Math.max(1,fixScore(L,changesFor(L,fromSpec(spec),fromSpec(fnSpec)))-(loose?1:0)):scoreFor(L,countSpec(spec)+countSpec(fnSpec),loose);
}
export function headless(i:number,prog:Program,fn:Program,boards:Board[]|null=null,lv:Mission|null=null,onStep:((value:any,b:number)=>void)|null=null):string[]{
  const keep={mode:S.mode,li:S.li,maps:S.maps,bi:S.bi,world,p:programs[i],f:fns[i],snd:S.soundOn,L:LEVELS[i]};
  try{
    S.mode="level";S.li=i;if(lv)LEVELS[i]=lv;S.soundOn=false;programs[i]=prog;fns[i]=fn;
    S.maps=boards||LEVELS[i].maps||[LEVELS[i].map];
    return S.maps.map((_,b)=>{
      S.bi=b;resetWorld();const g=play();
      if(onStep)onStep(null,b);
      for(;;){const{value,done}=g.next();if(done)return value==="win"?"win":value.msg;if(onStep)onStep(value,b)}
    });
  }finally{({mode:S.mode,li:S.li,maps:S.maps,bi:S.bi,world}=keep);LEVELS[i]=keep.L;programs[i]=keep.p;fns[i]=keep.f;S.soundOn=keep.snd;view.reset()}
}
export function scoreFor(L:Mission,n:number,loose=false){return Math.max(1,(n<=L.best?3:n<=L.best+Math.max(2,Math.ceil(L.best*.3))?2:1)-(loose?1:0))}
