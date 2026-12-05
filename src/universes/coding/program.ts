import type { BlockType, Join, Mission, Program, ProgramNode, SenseDir, Spec } from "./types.ts";

let uid=1;
export const nextId=()=>uid++;
export function find(nodes:Program,id:number):{node:ProgramNode,list:Program,i:number}|null{
  for(let i=0;i<nodes.length;i++){
    const n=nodes[i];if(n.id===id)return{node:n,list:nodes,i};
    for(const key of["body","els"] as const)if(n[key]){const r=find(n[key],id);if(r)return r}
  }
  return null;
}
export const hasFunc=(n:ProgramNode):boolean=>n.type==="func"||(n.body||[]).some(hasFunc)||(n.els||[]).some(hasFunc);
export function fromSpec(spec:Spec):Program{
  return spec.map((it):ProgramNode=>{
    const id=nextId();
    if(typeof it==="string")return{id,type:it as BlockType};
    if("setvar" in it)return{id,type:"setvar",v:it.setvar};
    if("loop" in it)return{id,type:"loop",n:typeof it.loop==="number"?it.loop:3,src:typeof it.loop==="number"?"num":it.loop,body:fromSpec(it.body as Spec)};
    if(it.until)return{id,type:"until",body:fromSpec(it.until)};
    const c={dir:(it.if||it.w) as SenseDir,s:it.s||"free",join:(it.join||null) as Join|null,c2:it.c2?{dir:it.c2.dir,s:it.c2.s||"free"}:null};
    if(it.if)return{id,type:"if",...c,body:fromSpec(it.then as Spec),els:fromSpec(it.else||[])};
    return{id,type:"whileB",...c,body:fromSpec(it.body as Spec)};
  });
}
function tokens(nodes:Program){
  const out:string[]=[];
  (function w(ns:Program){ns.forEach(n=>{
    const c=n.dir?`:${n.dir}:${n.s||"free"}:${n.join||""}:${n.c2?n.c2.dir+n.c2.s:""}`:"";
    out.push(n.type==="loop"?`loop:${n.src||"num"}:${n.n}`:n.type==="setvar"?`setvar:${n.v}`:n.type==="color"?`color:${n.c}`:n.type+c);
    if(n.body){w(n.body);if(n.els){out.push("|");w(n.els)}out.push("]")}
  })})(nodes);
  return out;
}
function distance(a:string[],b:string[]){
  let row=b.map((_,j)=>j+1);row.unshift(0);
  a.forEach((x,i)=>{const nx=[i+1];b.forEach((y,j)=>nx.push(Math.min(row[j+1]+1,nx[j]+1,row[j]+(x===y?0:1))));row=nx});
  return row[b.length];
}
export function changesFor(L:Mission,prog:Program,fn:Program){return distance(tokens(fromSpec(L.start as Spec)),tokens(prog))+distance(tokens(fromSpec(L.startFn||[])),tokens(fn))}
const fixCache=new Map<Mission,number>();
export const fixBest=(L:Mission):number=>{if(!fixCache.has(L))fixCache.set(L,changesFor(L,fromSpec(L.sol),fromSpec(L.fnSol||[])));return fixCache.get(L) as number};
export const fixScore=(L:Mission,c:number)=>c<=fixBest(L)?3:c<=fixBest(L)+2?2:1;
