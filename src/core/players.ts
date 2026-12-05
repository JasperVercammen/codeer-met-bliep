import type { Pilot, PilotList } from "./types.ts";
export const ROBOTS=[
  {body:"#f2f5f7",eyes:"#ffc93c",ball:"#ff6b57",extra:"",label:"Witte robot"},
  {body:"#8fe3b5",eyes:"#7cf3ff",ball:"#ffc93c",extra:"ears",label:"Groene robot"},
  {body:"#ffd95a",eyes:"#ff8fc8",ball:"#3d7bff",extra:"duo",label:"Gele robot"},
  {body:"#ff9ccf",eyes:"#ffe27a",ball:"#8b5cf6",extra:"ears",label:"Roze robot"},
  {body:"#8ec5ff",eyes:"#b6ff5c",ball:"#ff7a1a",extra:"",label:"Blauwe robot"},
  {body:"#ffad66",eyes:"#7cf3ff",ball:"#2bb673",extra:"duo",label:"Oranje robot"},
  {body:"#c3adff",eyes:"#ffe27a",ball:"#ff6fb5",extra:"ears",label:"Paarse robot"},
  {body:"#b8c2cc",eyes:"#ff6b57",ball:"#ffc93c",extra:"duo",label:"Zilveren robot"},
];
export const MAX_PLAYERS=8;
const LIST="bliep-piloten",FIRST="p0",NAME="bliep-naam";
const PER_PLAYER=["bliep-v1","bliep-laatste","bliep-uitleg"];

const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const del=k=>{try{localStorage.removeItem(k)}catch(e){}};
const storedKeys=():string[]=>{try{return Array.from({length:localStorage.length},(_,i)=>localStorage.key(i) as string)}catch(e){return[]}};
const keyOf=(base:string,id:string|null)=>!id||id===FIRST?base:`${base}~${id}`;

function read():PilotList|null{
  try{const d=JSON.parse(get(LIST)||"null");if(d&&Array.isArray(d.list))return d}catch(e){}
  return null;
}
function rebuild():PilotList{
  const list:Pilot[]=[];
  if(get(NAME)||PER_PLAYER.some(k=>get(k)))list.push({id:FIRST,name:get(NAME)||"Piloot",robot:0});
  const ids=new Set(storedKeys().filter(k=>PER_PLAYER.some(b=>k.startsWith(b+"~"))).map(k=>k.slice(k.indexOf("~")+1)));
  ids.forEach(id=>list.push({id,name:`Piloot ${list.length+1}`,robot:list.length%ROBOTS.length}));
  return{active:list.length?list[0].id:null,list};
}
const valid=(d:PilotList)=>{if(!d.list.some(p=>p.id===d.active))d.active=d.list.length?d.list[0].id:null;return d};

let data:PilotList,loadedId:string|null;
export function loadPlayers(){
  const stored=read();
  data=valid(stored||rebuild());
  if(!stored&&data.list.length)put(LIST,JSON.stringify(data));
  loadedId=data.active;
}
loadPlayers();
const fresh=()=>{const d=read();if(d)data=valid(d)};
const store=()=>put(LIST,JSON.stringify(data));

export const key=(base:string,id:string|null=loadedId)=>keyOf(base,id);
export const players=()=>data.list;
export const active=()=>data.list.find(p=>p.id===data.active)||null;
export const robotOf=(p:Pilot|null)=>ROBOTS[(p&&p.robot) as number]||ROBOTS[0];
export const myRobot=()=>robotOf(active());
export const isLoaded=(id:string)=>keyOf(PER_PLAYER[0],id)===keyOf(PER_PLAYER[0],loadedId);

export function setActive(id:string){fresh();data.active=id;return store()}
export function addPlayer(name:string,robot:number):Pilot|null{
  fresh();
  const used=new Set(data.list.map(p=>p.id));
  let id=FIRST,n=data.list.length;
  while(used.has(id))id="p"+Date.now().toString(36)+n++;
  const p={id,name,robot},prev=data.active;data.list.push(p);data.active=id;
  if(store())return p;
  data.list.pop();data.active=prev;return null;
}
export function updatePlayer(id:string,ch:Partial<Pilot>){
  fresh();const p=data.list.find(x=>x.id===id);if(!p)return;
  Object.assign(p,ch);store();
  if(id===FIRST&&ch.name)put(NAME,ch.name);
}
export function removePlayer(id:string){
  fresh();
  PER_PLAYER.forEach(k=>del(keyOf(k,id)));
  if(id===FIRST)del(NAME);
  data.list=data.list.filter(p=>p.id!==id);
  valid(data);store();
}
