import type { Board, Mission, Program, ProgramNode, Spec } from "./types.ts";

export interface RunSetup{mode:"level"|"draw";mission:Mission|null;board:Board|null;program:Program;fn:Program}
export type StepEvent={type:"color"}|{type:"counter",v:number}|{type:"wait"}|{type:"turn",side:"L"|"R"}|{type:"door"}|{type:"button"}|{type:"key"}|{type:"star"}|{type:"move",drawColor:number|null};
export type Failure=
  |{reason:"blocked",why:string,gate?:string,col?:string,bot?:number}
  |{reason:"empty",block?:"while"|"until",twins?:boolean}
  |{reason:"forever",twins?:boolean}
  |{reason:"tooManySteps",max:number,twins?:boolean}
  |{reason:"nothingHappened",draw:boolean}
  |{reason:"missingStars",left:number,twins?:boolean}
  |{reason:"notAtGoal",twins?:boolean};
export type Outcome="win"|Failure;
export interface StepResult{ok:boolean;turn?:boolean;events:StepEvent[];why?:string;gate?:string;col?:string}
import { COLORS, DIRS, DIR_ORDER, KEYCOL, MAXSTEPS, countSpec, isVar } from "./defs.ts";
import { LEVELS } from "./levels/index.ts";
import { changesFor, fixScore, fromSpec } from "./program.ts";

export let world;
let setup:RunSetup;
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
export function resetWorld(run:RunSetup){
  setup=run;
  const base=run.mode==="draw"?{W:11,H:11,start:[5,5],goal:null,starts:[[5,5]],goals:[],stars:[],rocks:new Set(),doors:new Map(),keyItems:new Map(),gates:new Map(),buttons:new Set(),bdoors:new Set()}:parse(run.board as Board);
  const d=DIR_ORDER.indexOf(run.mode==="level"&&run.mission?.face||"right");
  world=Object.assign(base,{x:base.start[0],y:base.start[1],rx:base.start[0],ry:base.start[1],dir:d,face:DIRS[DIR_ORDER[d]],
    got:new Set(),trail:[],color:0,bump:0,bdir:[0,0],jump:0,sad:0,keys:{a:0,c:0},v:0,hasKeys:base.doors.size>0||base.keyItems.size>0||base.gates.size>0,pressed:false,ai:0,bots:null,fill:base.stars.length?0:1});
  if(base.starts.length>1)world.bots=base.starts.map(([x,y])=>({x,y,rx:x,ry:y,dir:d,face:DIRS[DIR_ORDER[d]],bump:0,bdir:[0,0],jump:0,sad:0}));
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
      yield* exec(test(n)?n.body:setup.mode==="level"&&setup.mission?.noElse?[]:n.els,chain.concat(n.id));
    }
    else if(n.type==="func"){
      if(chain.length>40)return;
      yield* exec(setup.fn,chain.concat(n.id));
    }
    else yield{n,chain};
  }
}
function doStep(n):StepResult{
  const events:StepEvent[]=[];
  if(n.type==="color"){world.color=n.c;events.push({type:"color"});return{ok:true,events}}
  if(n.type==="setvar"||n.type==="incvar"||n.type==="decvar"){
    world.v=n.type==="setvar"?n.v:n.type==="incvar"?world.v+1:Math.max(0,world.v-1);events.push({type:"counter",v:world.v});return{ok:true,turn:true,events};
  }
  if(n.type==="wait"){events.push({type:"wait"});return{ok:true,turn:true,events}}
  if(n.type==="turnL"||n.type==="turnR"){
    world.dir=(world.dir+(n.type==="turnL"?3:1))%4;world.face=DIRS[DIR_ORDER[world.dir]];
    events.push({type:"turn",side:n.type==="turnL"?"L":"R"});return{ok:true,turn:true,events};
  }
  const dname=n.type==="fwd"?DIR_ORDER[world.dir]:n.type;
  const[dx,dy]=DIRS[dname];world.face=[dx,dy];
  const nx=world.x+dx,ny=world.y+dy;
  const blocked=blockAt(nx,ny);
  if(blocked){world.bump=1;world.bdir=[dx,dy];world.sad=1;return{ok:false,events,...blocked}}
  const k=nx+","+ny,door=world.doors.get(k);
  if(door){
    world.keys[door]--;world.doors.delete(k);events.push({type:"door"});
  }
  if(setup.mode==="draw")world.trail.push({x1:world.x,y1:world.y,x2:nx,y2:ny,c:COLORS[world.color]});
  world.rx=world.x;world.ry=world.y;world.x=nx;world.y=ny;
  if(world.buttons.has(k)&&!world.pressed){world.pressed=true;events.push({type:"button"})}
  if(world.keyItems.has(k)){world.keys[world.keyItems.get(k)]++;world.keyItems.delete(k);events.push({type:"key"})}
  else if(world.stars.includes(k)&&!world.got.has(k)){world.got.add(k);events.push({type:"star"})}
  else if(!door)events.push({type:"move",drawColor:setup.mode==="draw"?world.color:null});
  return{ok:true,events};
}
function* playTwins():Generator<any,Outcome>{
  const gens=world.bots.map((_,i)=>{swapTo(i);return exec(setup.program,[])}),alive=gens.map(()=>true);
  let moves=0,steps=0;
  while(alive.some(Boolean)){
    for(let i=0;i<gens.length;i++){
      if(!alive[i])continue;
      swapTo(i);
      for(;;){
        const{value:st,done}=gens[i].next();
        if(done){alive[i]=false;break}
        if(st.empty)return{reason:"empty",twins:true};
        if(st.forever||++steps>MAXSTEPS*4)return{reason:"forever",twins:true};
        if(st.check){yield{st};continue}
        moves++;
        const r=doStep(st.n);
        yield{st,r};
        if(!r.ok)return{reason:"blocked",why:r.why as string,gate:r.gate,col:r.col,bot:i};
        if(isWin())return"win";
        break;
      }
    }
    if(moves>=MAXSTEPS*2)return{reason:"tooManySteps",max:MAXSTEPS*2,twins:true};
  }
  world.sad=1;
  const left=world.stars.length-world.got.size;
  return left?{reason:"missingStars",left,twins:true}:{reason:"notAtGoal",twins:true};
}
export function* play():Generator<any,Outcome>{
  if(world.bots)return yield* playTwins();
  let moves=0,steps=0;
  for(const st of exec(setup.program,[])){
    if(st.empty)return{reason:"empty",block:st.empty};
    if(st.forever||++steps>MAXSTEPS*2)return{reason:"forever"};
    if(st.check){yield{st};continue}
    moves++;
    const r=doStep(st.n);
    yield{st,r};
    if(!r.ok)return{reason:"blocked",why:r.why as string,gate:r.gate,col:r.col};
    if(moves>=MAXSTEPS)return{reason:"tooManySteps",max:MAXSTEPS};
    if(setup.mode==="level"&&isWin())return"win";
  }
  if(setup.mode==="draw")return moves?"win":{reason:"nothingHappened",draw:true};
  if(!moves)return{reason:"nothingHappened",draw:false};
  const left=world.stars.length-world.got.size;
  world.sad=1;
  return left?{reason:"missingStars",left}:{reason:"notAtGoal"};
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
export function headless(i:number,prog:Program,fn:Program,boards:Board[]|null=null,lv:Mission|null=null,onStep:((value:any,b:number)=>void)|null=null):Outcome[]{
  const keep={world,setup},mission=lv||LEVELS[i],maps=boards||mission.maps||[mission.map as Board];
  try{
    return maps.map((board,b)=>{
      resetWorld({mode:"level",mission,board,program:prog,fn});const g=play();
      if(onStep)onStep(null,b);
      for(;;){const{value,done}=g.next();if(done)return value;if(onStep)onStep(value,b)}
    });
  }finally{({world,setup}=keep)}
}
export function scoreFor(L:Mission,n:number,loose=false){return Math.max(1,(n<=L.best?3:n<=L.best+Math.max(2,Math.ceil(L.best*.3))?2:1)-(loose?1:0))}
