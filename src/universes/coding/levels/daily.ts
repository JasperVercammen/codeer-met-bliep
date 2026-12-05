import type { Difficulty, Mission, Spec } from "../types.ts";
import { DIRS, DIR_ORDER, LABEL, condText, countSpec } from "../defs.ts";
import { dropBoards, flipV, mazeBoards, randomBoards, rockRows, starCol, starRow, transpose } from "./generators.ts";

export function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0}
export const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
export const TODAY=(()=>{try{const q=new URLSearchParams(location.search).get("dag");if(q&&/^\d{4}-\d\d-\d\d$/.test(q))return q}catch(e){}return ymd(new Date())})();
function shuffle(r,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const OPP={up:"down",down:"up",left:"right",right:"left"};
const perp=d=>d==="up"||d==="down"?["left","right"]:["up","down"];
function describe(spec){
  return spec.map(it=>{
    if(typeof it==="string")return LABEL[it];
    if("setvar" in it)return `zet teller op ${it.setvar}`;
    if("loop" in it)return `herhaal ${it.loop==="var"?"teller":it.loop==="stars"?"★":it.loop} keer (${describe(it.body)})`;
    if(it.until)return `herhaal tot de batterij (${describe(it.until)})`;
    if(it.if)return `als ${condText(it.if,it.s,it.join,it.c2)} (${describe(it.then)})`+(it.else&&it.else.length?`, anders (${describe(it.else)})`:"");
    if(it.w)return `zolang ${condText(it.w,it.s,it.join,it.c2)} (${describe(it.body)})`;
    return "";
  }).join(", ");
}
export const howtoOf=(spec:Spec,fn?:Spec)=>{const s=(fn&&fn.length?`toverblok: ${describe(fn)}. Programma: `:"")+describe(spec);return s.charAt(0).toUpperCase()+s.slice(1)+"."};
function simSpec(spec,face){
  const st={x:0,y:0,d:DIR_ORDER.indexOf(face),v:0,cells:[[0,0]],corners:[] as number[],last:null as string|null,ok:true,seen:new Set(["0,0"])};
  const move=dn=>{
    if(st.last&&st.last!==dn)st.corners.push(st.cells.length-1);
    st.last=dn;const[dx,dy]=DIRS[dn];st.x+=dx;st.y+=dy;
    const k=st.x+","+st.y;if(st.seen.has(k))st.ok=false;st.seen.add(k);st.cells.push([st.x,st.y]);
  };
  (function run(nodes){
    for(const it of nodes){
      if(typeof it==="string"){
        if(DIRS[it])move(it);else if(it==="fwd")move(DIR_ORDER[st.d]);
        else if(it==="turnL")st.d=(st.d+3)%4;else if(it==="turnR")st.d=(st.d+1)%4;else if(it==="incvar")st.v++;
      }else if("setvar" in it)st.v=it.setvar;
      else if("loop" in it){const n=it.loop==="var"?st.v:it.loop;for(let i=0;i<n;i++)run(it.body)}
    }
  })(spec);
  return st;
}
function pathBoard(r,st,density){
  const ri=n=>Math.floor(r()*n),xs=st.cells.map(c=>c[0]),ys=st.cells.map(c=>c[1]);
  const pl=ri(2),pt=ri(2),pr=ri(2),pb=ri(2),mx=Math.min(...xs)-pl,my=Math.min(...ys)-pt;
  const W=Math.max(...xs)-mx+1+pr,H=Math.max(...ys)-my+1+pb;
  if(W>10||H>8)return null;
  const g=[...Array(H)].map(()=>Array(W).fill("."));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!st.seen.has((x+mx)+","+(y+my))&&r()<density)g[y][x]="#";
  st.corners.forEach(i=>{const[x,y]=st.cells[i];g[y-my][x-mx]="*"});
  const s=st.cells[0],e=st.cells[st.cells.length-1];
  g[s[1]-my][s[0]-mx]="R";g[e[1]-my][e[0]-mx]="B";
  return g.map(row=>row.join(""));
}
const seg=(d,len)=>len>=3?[{loop:len,body:[d]}]:Array(len).fill(d);
function genEasy(r){
  const ri=n=>Math.floor(r()*n),pick=a=>a[ri(a.length)];
  for(let t=0;t<300;t++){
    let prev:string|null=null;const spec:Spec=[];
    for(let i=0,n=2+ri(3);i<n;i++){const d=prev?pick(perp(prev)):pick(DIR_ORDER);spec.push(...seg(d,2+ri(4)));prev=d}
    const st=simSpec(spec,"right");if(!st.ok)continue;
    const map=pathBoard(r,st,.2);if(!map)continue;
    return{spec,maps:[map],flags:{loop:true},hint:"Pak alle sterren en rij naar de batterij. Een herhaal-blok maakt lange stukken kort."};
  }
}
function genMedium(r){
  const ri=n=>Math.floor(r()*n),pick=a=>a[ri(a.length)];
  for(let t=0;t<300;t++){
    let spec,face="right",flags,hint;
    if(r()<.5){
      const d1=pick(DIR_ORDER),d2=pick(perp(d1)),a=1+ri(3),b=1+ri(2),k=2+ri(3);
      spec=[{loop:k,body:[...seg(d1,a),...seg(d2,b)]}];
      if(r()<.5)spec.push(...seg(d1,1+ri(2)));
      flags={loop:true};hint="Zoek het patroon tussen de sterren. Wat herhaalt zich?";
    }else{
      face=pick(DIR_ORDER);const tX=pick(["turnL","turnR"]),tY=tX==="turnL"?"turnR":"turnL",a=1+ri(3),b=1+ri(2),k=2+ri(3);
      spec=[{loop:k,body:[...seg("fwd",a),tX,...seg("fwd",b),tY]}];
      flags={loop:true,turn:true,face};hint="Bliep kan alleen vooruit en draaien. Kijk naar het gele pijltje en zoek het patroon.";
    }
    const st=simSpec(spec,face);if(!st.ok||st.cells.length<6)continue;
    const map=pathBoard(r,st,.15);if(!map)continue;
    return{spec,maps:[map],flags,hint};
  }
}
function genHard(r){
  const ri=n=>Math.floor(r()*n),pick=a=>a[ri(a.length)];
  const kind=ri(6);
  if(kind===4)return{spec:[{until:[{if:"down",s:"star",join:"of",c2:{dir:"right",s:"nfree"},then:["down"],else:["right"]}]}],
    maps:dropBoards(r,{mark:"mix"}),flags:{until:true,cond:true,logic:true,star:true},
    hint:"Sterren en rotsen. Eén regel met ‘of’ moet ze allemaal aankunnen."};
  if(kind===5)return{spec:[{until:[{if:"rhand",then:["turnR","fwd"],else:[{if:"fwd",then:["fwd"],else:["turnL"]}]}]}],
    maps:mazeBoards(r,{stars:1}),flags:{turn:true,until:true,cond:true,face:"right"},
    hint:"Drie doolhoven. Houd je hand tegen de muur en laat hem nooit los."};
  if(kind===0){
    const v=ri(4),tf=[m=>m,transpose,flipV,m=>flipV(transpose(m))][v];
    const rule=[["right","down"],["down","right"],["right","up"],["up","right"]][v];
    return{spec:[{until:[{if:rule[0],then:[rule[0]],else:[rule[1]]}]}],maps:randomBoards(r).map(tf),flags:{until:true,cond:true},
      hint:"Drie borden, één programma. Bedenk een regel: wat doet Bliep als de weg vrij is, en wat anders?"};
  }
  if(kind===1){
    const up=r()<.5,maps=rockRows(r).map(m=>up?flipV(m):m);
    const detour=up?["up","right","right","down"]:["down","right","right","up"];
    return{spec:[{until:[{if:"right",then:["right"],else:detour}]}],maps,flags:{until:true,cond:true},
      hint:"Drie borden vol rotsen. Rij er omheen en ga daarna weer verder."};
  }
  if(kind===2){
    for(let t=0;t<200;t++){
      let spec,face="right",flags;
      if(r()<.5){
        const d1=pick(DIR_ORDER),d2=pick(perp(d1)),s=1+ri(2);
        spec=[{setvar:s},{loop:3,body:[{loop:"var",body:[d1]},{loop:"var",body:[d2]},"incvar"]}];
        flags={loop:true,vars:true,src:["var"]};
      }else{
        face=pick(DIR_ORDER);
        spec=[{setvar:1},{loop:4+ri(2),body:[{loop:"var",body:["fwd"]},pick(["turnL","turnR"]),"incvar"]}];
        flags={loop:true,vars:true,src:["var"],turn:true,face};
      }
      const st=simSpec(spec,face);if(!st.ok)continue;
      const map=pathBoard(r,st,.12);if(!map)continue;
      return{spec,maps:[map],flags,hint:"Elk stuk wordt een stapje langer. Laat de teller onthouden hoe lang!"};
    }
  }
  const ks=shuffle(r,[1,2,3,4]).slice(0,3);
  if(r()<.5)return{spec:[{w:"right",body:["right"]},{loop:"stars",body:["down"]},"right"],maps:ks.map(starRow),flags:{whileB:true,loop:true,src:["stars"]},
    hint:"Tel de sterren onderweg. Hoe vaak moet Bliep daarna omlaag?"};
  return{spec:[{w:"down",body:["down"]},{loop:"stars",body:["right","right"]},"down"],maps:ks.map(starCol),flags:{whileB:true,loop:true,src:["stars"]},
    hint:"Tel de sterren onderweg. Daarna moet Bliep twee keer zoveel stappen naar rechts."};
}
const DAILY_NAMES:Record<Difficulty,string[]>={e:["Ochtendrondje","Zonnig pad","Sprintje","Wandeling","Opwarmertje"],m:["Trappenhuis","Kronkelpad","Ritme","Dansje","Patroonjacht"],h:["Breinbreker","Denknoot","Superbord","Kopzorg","Meesterbrein"]};
export const DIFF:Record<Difficulty,string>={e:"Makkelijk",m:"Gemiddeld",h:"Moeilijk"};
export const dailyFor=(day:string):Mission[]=>([["e",genEasy],["m",genMedium],["h",genHard]] as [Difficulty,(r:()=>number)=>any][]).map(([d,gen])=>{
  const r=mulberry32(hashStr("bliep-"+day+"-"+d)),g=gen(r),names=DAILY_NAMES[d];
  return Object.assign({id:`daily-${day}-${d}`,daily:d,w:"dag",name:names[Math.floor(r()*names.length)],best:countSpec(g.spec),
    hint:`Uitdaging van vandaag (${DIFF[d].toLowerCase()}): ${g.hint}`,howto:howtoOf(g.spec),sol:g.spec,maps:g.maps},g.flags);
});
