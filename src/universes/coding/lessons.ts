import { JOIN_LABEL, LABEL } from "./defs.ts";
import { botAt, conditionHolds, runHeadless, simulate, world } from "./engine.ts";
import { featuresOf, newFeatures } from "./features.ts";
import { stair } from "./levels/generators.ts";
import { key } from "../../core/players.ts";

export const LESSONS=[
  {id:"herhaal",keys:["b:loop"],title:"Het herhaal-blok",
   say:["Het oranje blok doet wat erin zit een paar keer.","Zo heb je veel minder blokken nodig."],
   look:{boards:[["R....B"]],spec:[{loop:5,body:["right"]}]},
   try:{ask:"Hoe vaak moet Bliep naar rechts?",boards:[["R...B"]],spec:["?"],choices:[{loop:2,body:["right"]},{loop:3,body:["right"]},{loop:4,body:["right"]}],ok:2}},
  {id:"toverblok",keys:["b:func"],title:"Het toverblok",
   say:["In het paarse toverblok bouw je zelf een paar stappen.","Zet je het toverblok in je programma? Dan doet Bliep al die stappen."],
   look:{boards:[["R..","...","..B"]],fn:["right","down"],spec:["func","func"]},
   try:{ask:"Welk blok hoort op het vraagteken?",boards:[["R...","....","....","...B"]],fn:["right","down"],spec:["func","?","func"],choices:["right","func","down"],ok:1}},
  {id:"tot",keys:["b:until"],title:"Herhaal tot de batterij",
   say:["Dit blok herhaalt tot Bliep bij de batterij is.","Zo werkt één programma op korte én lange borden."],
   look:{boards:[["R..B"],["R.....B"]],spec:[{until:["right"]}]},
   try:{ask:"Bliep moet de trap af. Welk blok mist er?",boards:[stair(2),stair(3)],spec:[{until:["right","?"]}],choices:["up","down","right"],ok:1}},
  {id:"als",keys:["b:if"],title:"Als … dan … anders",
   say:["Met het gele blok kijkt Bliep eerst om zich heen.","Is de weg vrij? Dan doet hij de blokken bovenaan.","Niet vrij? Dan doet hij de blokken bij ‘anders’."],
   look:{boards:[["R.#","..B"]],spec:[{until:[{if:"right",then:["right"],else:["down"]}]}]},
   try:{ask:"Wat moet Bliep doen als rechts niet vrij is?",boards:[["R..#","...B"],["R#..","...B"]],spec:[{until:[{if:"right",then:["right"],else:["?"]}]}],choices:["up","down","left"],ok:1}},
  {id:"niet",keys:["s:nfree"],title:"Niet",
   say:["‘niet’ draait de vraag om.","Niet vrij? Dan staat er iets in de weg.","Klik in het als-blok op ‘vrij is’ om ‘niet’ te kiezen."],
   look:{boards:[["R.#.","...B"]],spec:[{until:[{if:"right",sense:"nfree",then:["down"],else:[]},"right"]}]},
   try:{ask:"Bliep rijdt omlaag. Wat doet hij als omlaag niet vrij is?",boards:[["R.","#.","..",".B"]],spec:[{until:[{if:"down",sense:"nfree",then:["?"],else:[]},"down"]}],choices:["left","right","up"],ok:1}},
  {id:"enof",keys:["j:join"],title:"En / of",
   say:["Met ‘en’ of ‘of’ stelt Bliep twee vragen tegelijk.","Bij ‘en’ moeten allebei de antwoorden ja zijn.","Bij ‘of’ is één ja genoeg."],
   look:{boards:[["R..","##.","..B"]],spec:[{until:[{if:"right",join:"and",second:{dir:"down",sense:"nfree"},then:["right"],else:["down"]}]}]},
   try:{ask:"Kies ‘en’ of ‘of’. Bliep moet de ster pakken!",boards:[["R..","*..","..B"]],spec:[{until:[{if:"right",join:"?",second:{dir:"down",sense:"nfree"},then:["right"],else:["down"]}]}],choices:["or","and"],ok:1}},
  {id:"ster",keys:["s:star","s:nstar"],title:"Ligt er een ster?",
   say:["Bliep kan ook kijken of er een ster naast hem ligt.","Zo volgt hij een spoor van sterren.","Klik in het als-blok op ‘vrij is’ en kies ‘een ster ligt’."],
   look:{boards:[["R...",".*..","..*B"]],spec:[{until:[{if:"down",sense:"star",then:["down"],else:["right"]}]}]},
   try:{ask:"Volg de sterren. Wat doet Bliep als er rechts geen ster ligt?",boards:[["R*.",".**","..B"]],spec:[{until:[{if:"right",sense:"star",then:["right"],else:["?"]}]}],choices:["up","left","down"],ok:2}},
  {id:"draai",keys:["b:fwd","b:turnL","b:turnR"],lv:{turn:true,facing:"right"},title:"Vooruit en draaien",
   say:["Nu denk je zoals Bliep zelf.","‘vooruit’ gaat naar waar zijn neus wijst.","‘draai’ laat hem op zijn plek draaien."],
   look:{boards:[["R.","..",".B"]],spec:["fwd","turnR","fwd","fwd"]},
   try:{ask:"Welk blok brengt Bliep bij de batterij?",boards:[["R..","..B"]],spec:["fwd","fwd","?","fwd"],choices:["turnL","fwd","turnR"],ok:2}},
  {id:"zolang",keys:["b:whileB"],title:"Zolang",
   say:["Het groene blok herhaalt zolang de weg vrij is.","Is hij niet meer vrij? Dan gaat Bliep verder met het volgende blok."],
   look:{boards:[["R..","...","..B"]],spec:[{while:"right",body:["right"]},{while:"down",body:["down"]}]},
   try:{ask:"Welk blok werkt op allebei de borden?",boards:[["R..","..B"],["R....","....B"]],spec:[{while:"down",body:["down"]},"?"],choices:["right",{while:"right",body:["right"]},{loop:2,body:["right"]}],ok:1}},
  {id:"sterteller",keys:["l:stars"],lv:{loopSources:["stars"]},title:"Herhaal ★ keer",
   say:["Het herhaal-blok kan ook sterren tellen.","Kies ★ met de ⇄-knop.","Dan herhaalt het één keer voor elke ster van Bliep."],
   look:{boards:[["R**.","....","...B"]],spec:[{while:"right",body:["right"]},{loop:"stars",body:["down"]}]},
   try:{ask:"Welk blok werkt op allebei de borden?",boards:[["R*..","...B"],["R***","....","....","...B"]],spec:[{while:"right",body:["right"]},"?"],choices:[{loop:1,body:["down"]},{loop:"stars",body:["down"]},"down"],ok:1}},
  {id:"teller",keys:["b:setvar","b:incvar","l:var"],lv:{counter:true,loopSources:["var"]},title:"De teller",
   say:["De teller onthoudt een getal.","‘zet teller op’ kiest het getal. ‘teller + 1’ maakt het één groter.","Een herhaal-blok kan ‘teller’ keer herhalen."],
   look:{boards:[["R*..","...*","...B"]],spec:[{setvar:1},{loop:2,body:[{loop:"var",body:["right"]},"down","incvar"]}]},
   try:{ask:"Met welk getal moet de teller beginnen?",boards:[["R.*...",".....*",".....B"]],spec:["?",{loop:2,body:[{loop:"var",body:["right"]},"down","incvar"]}],choices:[{setvar:0},{setvar:1},{setvar:2}],ok:2}},
  {id:"aftellen",keys:["b:decvar","s:zero","s:nzero"],lv:{counter:true},title:"Aftellen",
   say:["‘teller − 1’ maakt de teller één kleiner.","Bliep kan ook vragen: is de teller 0?","Zo telt hij af en stopt hij op tijd."],
   look:{boards:[["R...","...B"]],spec:[{setvar:3},{while:"right",sense:"nzero",body:["right","decvar"]},"down"]},
   try:{ask:"Welk blok laat de teller aftellen?",boards:[["R....","..B.."]],spec:[{setvar:2},{while:"right",sense:"nzero",body:["right","?"]},"down"],choices:["incvar","right","decvar"],ok:2}},
  {id:"wacht",keys:["b:wait"],title:"Wacht",
   say:["Twee Blieps doen precies hetzelfde programma.","De deur gaat pas open als een Bliep over de knop rijdt.","Met ‘wacht’ blijft een Bliep even staan."],
   look:{boards:[["R.K.B","#####","rD..b"]],spec:[{until:[{if:"right",then:["right"],else:["wait"]}]}]},
   try:{ask:"Wat doet Bliep 2 voor de dichte deur?",boards:[["R..K.B","######","r.D..b"]],spec:[{until:[{if:"right",then:["right"],else:["?"]}]}],choices:["up","wait","down"],ok:1}},
];
export const fillGap=(spec,v)=>JSON.parse(JSON.stringify(spec).replace('"?"',JSON.stringify(v)));
const lessonsOf=f=>LESSONS.filter(l=>l.keys.some(k=>f.includes(k)));
export const lessonsFor=i=>lessonsOf(newFeatures(i)),lessonsAbout=L=>lessonsOf(featuresOf(L));
let lesSeen;try{lesSeen=new Set(JSON.parse(localStorage.getItem(key("bliep-uitleg"))||"[]"))}catch(e){lesSeen=new Set()}
export const pendingLessons=i=>lessonsFor(i).filter(l=>!lesSeen.has(l.id));
export function markSeen(list){list.forEach(l=>lesSeen.add(l.id));try{localStorage.setItem(key("bliep-uitleg"),JSON.stringify([...lesSeen]))}catch(e){}}
const lessonLevel=(l,boards)=>({...(l.lv||{}),boards:boards});
export function lessonResults(l,part,spec){const p=l[part],boards=p.boards;return simulate(0,spec||p.spec,p.fn||[],boards,lessonLevel(l,boards))}
const ASK={free:d=>`is ${d} vrij`,nfree:d=>`is ${d} niet vrij`,star:d=>`ligt ${d} een ster`,nstar:d=>`ligt ${d} geen ster`,zero:()=>"is de teller 0",nzero:()=>"is de teller niet 0"};
function askText(n){
  if(n.type==="until")return"Al bij de batterij? Nee, nog een keer!";
  if(n.type==="loop"){const k=n.source==="stars"?world.collected.size:world.counter;return n.source==="stars"?`Bliep heeft ${k} ${k===1?"ster":"sterren"}. Dus ${k} keer!`:`De teller is ${k}. Dus ${k} keer!`}
  const q=ASK[n.sense](LABEL[n.dir])+(n.join?` ${JOIN_LABEL[n.join]} ${ASK[n.second.sense](LABEL[n.second.dir])}`:"");
  return q.charAt(0).toUpperCase()+q.slice(1)+"? "+(conditionHolds(n)?"Ja!":"Nee!");
}
export function lessonTrace(l,part,prog,fn){
  const p=l[part],runs=p.boards.map(()=>[]);let b=0;
  const res=runHeadless(0,prog,fn,p.boards,lessonLevel(l,p.boards),(v,bb)=>{b=bb;runs[b].push({
    ids:v?[v.step.node.id,...v.step.chain]:[],q:v&&v.step.check?askText(v.step.node):null,kind:v?v.step.node.type:null,ok:!(v&&v.result&&!v.result.ok),move:!!(v&&v.result),
    bots:(world.bots?world.bots.map((_,k)=>botAt(k)):[world]).map(o=>({x:o.x,y:o.y,dir:o.dir})),ai:world.activeBot,got:[...world.collected],v:world.counter,pressed:world.buttonPressed})});
  return runs.map((frames,k)=>({frames,res:res[k]}));
}
