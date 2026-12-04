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
const LIST="bliep-piloten",FIRST="p0";
const PER_PLAYER=["bliep-v1","bliep-laatste","bliep-uitleg"];

const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const del=k=>{try{localStorage.removeItem(k)}catch(e){}};

let data,loadedId;
export function loadPlayers(){
  data=null;
  try{const d=JSON.parse(get(LIST)||"null");if(d&&Array.isArray(d.list))data=d}catch(e){}
  if(!data){
    const nm=get("bliep-naam")||"";
    data=nm||get("bliep-v1")?{active:FIRST,list:[{id:FIRST,name:nm||"Piloot",robot:0}]}:{active:null,list:[]};
    if(data.list.length)put(LIST,JSON.stringify(data));
  }
  loadedId=data.active;
}
loadPlayers();
const store=()=>put(LIST,JSON.stringify(data));

export const key=(base,id=data.active)=>!id||id===FIRST?base:`${base}~${id}`;
export const players=()=>data.list;
export const active=()=>data.list.find(p=>p.id===data.active)||null;
export const robotOf=p=>ROBOTS[p&&p.robot]||ROBOTS[0];
export const myRobot=()=>robotOf(active());
export const isLoaded=id=>key(PER_PLAYER[0],id)===key(PER_PLAYER[0],loadedId);

export function setActive(id){data.active=id;store()}
export function addPlayer(name,robot){
  const used=new Set(data.list.map(p=>p.id));
  const id=used.has(FIRST)?"p"+Date.now().toString(36)+data.list.length:FIRST;
  const p={id,name,robot};data.list.push(p);data.active=id;store();return p;
}
export function updatePlayer(id,ch){const p=data.list.find(x=>x.id===id);if(p){Object.assign(p,ch);store()}}
export function removePlayer(id){
  PER_PLAYER.forEach(k=>del(key(k,id)));
  if(id===FIRST)del("bliep-naam");
  data.list=data.list.filter(p=>p.id!==id);
  if(data.active===id)data.active=data.list[0]?data.list[0].id:null;
  store();
}
