(function(){
const $=s=>document.querySelector(s);
const rnd=n=>Math.floor(Math.random()*n);

function stair(n){
  const rows=[];
  for(let y=0;y<=n;y++){let r="";for(let x=0;x<=n;x++)r+=(x===0&&y===0)?"R":(x===n&&y===n)?"B":(y>x?"#":".");rows.push(r)}
  return rows;
}
const transpose=rows=>[...rows[0]].map((_,x)=>rows.map(r=>r[x]).join(""));
const flipV=rows=>rows.slice().reverse();
const flipH=rows=>rows.map(r=>[...r].reverse().join(""));
function randomBoards(rand=Math.random){
  const rnd=n=>Math.floor(rand()*n);
  const out=[];
  for(let k=0;k<3;k++){
    const W=6+rnd(3),H=4+rnd(2);
    const g=[...Array(H)].map(()=>Array(W).fill("."));
    const moves=[...Array(W-1).fill("r"),...Array(H-1).fill("d")];
    for(let i=moves.length-1;i>0;i--){const j=rnd(i+1);[moves[i],moves[j]]=[moves[j],moves[i]]}
    let x=0,y=0;const path=[[0,0]];
    for(const m of moves){if(m==="d"){if(x<W-1)g[y][x+1]="#";y++}else x++;path.push([x,y])}
    const onPath=new Set(path.map(p=>p+""));
    for(let tries=0,placed=0;tries<60&&placed<3;tries++){
      const rx=rnd(W),ry=rnd(H);
      if(!onPath.has(rx+","+ry)&&g[ry][rx]==="."){g[ry][rx]="#";placed++}
    }
    const mid=path.slice(1,-1);
    for(let s=0;s<2&&mid.length;s++){const p=mid.splice(rnd(mid.length),1)[0];g[p[1]][p[0]]="*"}
    g[0][0]="R";g[H-1][W-1]="B";
    out.push(g.map(r=>r.join("")));
  }
  return out;
}
function rockRows(rand=Math.random){
  const rnd=n=>Math.floor(rand()*n);
  const out=[];
  for(let k=0;k<3;k++){
    const W=8+rnd(3),top=Array(W).fill("."),bot=Array(W).fill("."),used=new Set();
    for(let x=2+rnd(2);x<=W-3;x+=3+rnd(2)){top[x]="#";top[x+1]="*";used.add(x-1);used.add(x);used.add(x+1)}
    const freeBot=[...Array(W).keys()].filter(x=>!used.has(x));
    if(freeBot.length&&rand()<.7)bot[freeBot[rnd(freeBot.length)]]="#";
    top[0]="R";top[W-1]="B";
    out.push([top.join(""),bot.join("")]);
  }
  return out;
}
function detourRows(rand=Math.random){
  const rnd=n=>Math.floor(rand()*n),out=[];
  let over=0,under=0;
  for(let k=0;k<3;k++){
    const W=9+rnd(3),rows=[0,1,2].map(()=>Array(W).fill("."));
    for(let x=2+rnd(2);x<=W-2;x+=3+rnd(2)){
      rows[1][x]="#";
      const up=k===2&&!over?true:k===2&&!under?false:rand()<.5;
      if(up){rows[2][x]="#";over++}else{rows[0][x-1]="#";under++}
      if(x+1<W-1)rows[1][x+1]="*";
    }
    rows[1][0]="R";rows[1][W-1]="B";
    out.push(rows.map(r=>r.join("")));
  }
  return out;
}
function starPaths(rand=Math.random){
  const rnd=n=>Math.floor(rand()*n),out=[];
  let ups=0,rocks=0;
  while(out.length<3){
    const W=6+rnd(3),H=4+rnd(2),g=[...Array(H)].map(()=>Array(W).fill("."));
    let x=0,y=rnd(H),sy=y,u=0,r=0,noUp=false;
    while(x<W-1){
      const ty=x>0&&rand()<.75?rnd(H):y,d=Math.sign(ty-y);
      if(d<0&&noUp){x++;noUp=false;continue}
      noUp=false;
      if(d<0)u++;
      while(y!==ty){
        if(d>0&&rand()<.4){g[y][x+1]="#";r++;noUp=true}else g[y+d][x]="*";
        y+=d;
      }
      x++;
    }
    const stars=g.flat().filter(c=>c==="*").length;
    if(stars+r<4||out.length===2&&(!ups&&!u||!rocks&&!r))continue;
    ups+=u;rocks+=r;
    g[sy][0]="R";g[y][W-1]="B";
    out.push(g.map(r=>r.join("")));
  }
  return out;
}
function dropBoards(rand,{mark="star",edge=true,single=false,endRight=false,endDown=false}={}){
  const rnd=n=>Math.floor(rand()*n),out=[];
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  for(let k=0;k<3;k++){
    const W=5+rnd(3),H=4+rnd(2),g=[...Array(H)].map(()=>Array(W).fill("."));
    let moves;
    if(single){
      const gaps=shuffle([...Array(endRight?W-1:W).keys()]).slice(0,H-1);
      moves=[];for(let i=0;i<W;i++){if(gaps.includes(i))moves.push("d");if(i<W-1)moves.push("r")}
    }else do moves=shuffle([...Array(W-1).fill("r"),...Array(H-1).fill("d")]);
    while(endRight&&moves[moves.length-1]==="d"||endDown&&moves[moves.length-1]==="r");
    let x=0,y=0,marks=0;const path=new Set(["0,0"]);
    for(const m of moves){
      if(m==="d"){
        const t=mark==="mix"?(rand()<.5?"rock":"star"):mark;
        if(x<W-1||!edge){if(t==="rock"&&x<W-1)g[y][x+1]="#";else if(!(x===W-1&&y+1===H-1))g[y+1][x]="*";marks++}
        y++;
      }else x++;
      path.add(x+","+y);
    }
    if(marks<2){k--;continue}
    g[0][0]="R";g[H-1][W-1]="B";
    out.push(g.map(r=>r.join("")));
  }
  return out;
}
const MAZE_D=[[1,0],[0,1],[-1,0],[0,-1]];
function trailMazes(rand=Math.random){
  const rnd=n=>Math.floor(rand()*n),out=[],D=MAZE_D;
  const rules=[f=>f(1)?1:f(0)?0:3,f=>f(3)?3:f(0)?0:1,f=>f(0)?0:1,f=>f(0)?0:3,f=>f(0)?0:f(1)?1:3];
  const solves=(g,W,H,stars,rule)=>{
    let x=0,y=0,d=0,left=new Set(stars);
    for(let m=0;m<400;m++){
      if(!left.size&&x===W-1&&y===H-1)return true;
      const open=t=>{const[dx,dy]=D[(d+t)%4],a=x+dx,b=y+dy;return a>=0&&b>=0&&a<W&&b<H&&g[b][a]!=="#"};
      const t=rule(open);d=(d+t)%4;
      if(!open(0))continue;
      x+=D[d][0];y+=D[d][1];left.delete(x+","+y);
    }
    return false;
  };
  for(let tries=0;out.length<3;tries++){
    const g=carveMaze(rnd,5,4),W=g[0].length,H=g.length;
    for(let k=0;k<4;k++){const x=1+rnd(W-2),y=1+rnd(H-2);if((x+y)%2&&g[y][x]==="#")g[y][x]="."}
    const prev=new Map([["0,0",null]]),q=[[0,0]];
    while(q.length){const[x,y]=q.shift();for(const[dx,dy]of D){const a=x+dx,b=y+dy,k=a+","+b;if(a>=0&&b>=0&&a<W&&b<H&&g[b][a]!=="#"&&!prev.has(k)){prev.set(k,[x,y]);q.push([a,b])}}}
    const path=[];for(let c=prev.get((W-1)+","+(H-1));c&&c+""!=="0,0";c=prev.get(c+""))path.push(c+"");
    if(tries<5000&&rules.some(r=>solves(g,W,H,path,r)))continue;
    for(const c of path){const[x,y]=c.split(",").map(Number);g[y][x]="*"}
    g[0][0]="R";g[H-1][W-1]="B";
    out.push(g.map(r=>r.join("")));
  }
  return out;
}
function carveMaze(rnd,cx,cy){
  const W=2*cx-1,H=2*cy-1,g=[...Array(H)].map(()=>Array(W).fill("#")),stack=[[0,0]];g[0][0]=".";
  while(stack.length){
    const[x,y]=stack[stack.length-1],nb=MAZE_D.map(([dx,dy])=>[x+2*dx,y+2*dy,dx,dy]).filter(([a,b])=>a>=0&&b>=0&&a<W&&b<H&&g[b][a]==="#");
    if(!nb.length){stack.pop();continue}
    const[a,b,dx,dy]=nb[rnd(nb.length)];g[y+dy][x+dx]=".";g[b][a]=".";stack.push([a,b]);
  }
  return g;
}
function mazeBoards(rand,{stars=0}={}){
  const rnd=n=>Math.floor(rand()*n),out=[];
  const walk=(g,W,H)=>{
    const open=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&g[y][x]!=="#";
    let x=0,y=0,d=0,moves=0;const seen=[];
    while(moves<300){
      if(x===W-1&&y===H-1)return seen;
      const s=MAZE_D[(d+1)%4],f=MAZE_D[d];
      if(open(x+s[0],y+s[1]))d=(d+1)%4;
      else if(!open(x+f[0],y+f[1])){d=(d+3)%4;continue}
      x+=MAZE_D[d][0];y+=MAZE_D[d][1];moves++;seen.push([x,y]);
    }
    return null;
  };
  while(out.length<3){
    const g=carveMaze(rnd,3+rnd(3),3+rnd(2)),W=g[0].length,H=g.length,seen=walk(g,W,H);
    if(!seen)continue;
    const picks=[...new Set(seen.filter(([x,y])=>!(x===W-1&&y===H-1)).map(c=>c+""))];
    if(picks.length<stars)continue;
    for(let i=0;i<stars;i++){const[x,y]=picks.splice(rnd(picks.length),1)[0].split(",").map(Number);g[y][x]="*"}
    g[0][0]="R";g[H-1][W-1]="B";
    out.push(g.map(r=>r.join("")));
  }
  return out;
}
const NIET_MAPS=[["R...#...","......#.",".......#",".....#.B"],["R.#....","....#..","......#","..#...B"],["R..#.....",".....#...","........#","...#....B"]];
const ISLANDS=[["#########","#..R....#","#.#####.#","#.#####.#","#.......#","####.####","####B####"],["#######.B","#.R....#.","#.####.#.","#.####...","#........"],["##########","#...R....#","#.######.#","#.######.#","#.#.......","#.#.#####.","#...#....B"]],ROOMS=[["#########","#.....#.B","#.R...#.#","#.....#.#","#.......#","#########"],["B.########","#.#......#","#.#..R...#","#.#......#","#...######"],["#######","#.....#","#.....#","#..R..#","#.....#","###.###","###B###"]];
const S3MAPS=[["R..#..","......","......",".....B"],["R.....","......","......",".....B"],["R#....","..#...","...#..","....#.",".....B"]];

function starRow(k){
  const W=k+2,H=k+3,g=[...Array(H)].map(()=>Array(W).fill("."));
  g[0][0]="R";for(let x=1;x<=k;x++)g[0][x]="*";g[0][k+1]="#";g[k][k+1]="B";
  return g.map(r=>r.join(""));
}
function starCol(k){
  const W=2*k+3,H=k+3,g=[...Array(H)].map(()=>Array(W).fill("."));
  g[0][0]="R";for(let y=1;y<=k;y++)g[y][0]="*";g[k+1][0]="#";g[k+1][2*k]="B";
  return g.map(r=>r.join(""));
}

const WORLDS={1:"Stappen",2:"Herhalen",3:"Toverblok",4:"Slimme Bliep",5:"Logica",6:"Draaien",7:"Sleutels",8:"Tellen",9:"Doolhof",10:"Tweeling"};
const NUDGE={
  1:"Tel de vakjes en volg de weg met je vinger.",
  2:"Tel de vakjes. Komt iets steeds terug? Gebruik dan een herhaal-blok.",
  3:"Welke stappen komen steeds terug? Die horen in je toverblok.",
  4:"Bedenk een regel die op elk bord werkt: wat doet Bliep als de weg vrij is, en wat als hij dicht is?",
  5:"Zeg je regel hardop. Wanneer moet Bliep die kant op? Gebruik ‘niet’, ‘en’ of ‘of’ om het korter te zeggen.",
  6:"Doe alsof jij Bliep bent. Waar kijk je naartoe? Waar is jouw links en rechts?",
  7:"Welke sleutel heb je eerst nodig? Pak hem voordat je bij de deur bent.",
  8:"Laat Bliep tellen! Kan de teller of het aantal sterren onthouden hoe vaak iets moet?",
  9:"Leg je hand tegen de muur en laat hem nooit los. Welke regel doet dat?",
  10:"Beide Blieps doen precies hetzelfde. Wat werkt voor allebei tegelijk?"};
const LEVELS=[
  {id:"0",w:1,name:"Eerste stapjes",best:3,sol:["right","right","right"],hint:"Bliep heeft honger naar stroom! Klik 3 keer op de pijl ‘rechts’ en druk dan op Start.",
   howto:"Drie keer rechts.",map:[".....","R..B.","....."]},
  {id:"1",w:1,name:"Naar beneden",best:3,sol:["down","down","down"],hint:"Nu staat de batterij onder Bliep. Welke pijl heb je nodig?",
   howto:"Drie keer omlaag.",map:[".R...",".....",".....",".B..."]},
  {id:"2",w:1,name:"De bocht",best:6,sol:["right","right","right","right","down","down"],hint:"Eerst naar rechts en dan naar beneden. Of andersom!",
   howto:"Vier keer rechts en dan twee keer omlaag.",map:["R....",".....","....B"]},
  {id:"3",w:1,name:"Rotsen!",best:6,sol:["down","down","right","right","right","right"],hint:"Pas op: Bliep kan niet door rotsen rijden. Zoek een weg eromheen.",
   howto:"Eerst twee keer omlaag, dan vier keer rechts.",map:["R.#..","..#..","....B"]},
  {id:"bug1",w:1,name:"Verkeerde pijl",best:6,sol:["right","right","down","down","right","right"],start:["right","right","down","up","right","right"],
   hint:"Speurneus! Dit programma heeft één foutje. Druk op Start en kijk waar Bliep misloopt. Kun jij het repareren?",
   howto:"Het vierde blok moet omlaag zijn: rechts, rechts, omlaag, omlaag, rechts, rechts.",map:["R..#.","...#.","#...B"]},
  {id:"4",w:1,name:"Sterren sparen",best:6,sol:["down","right","down","right","right","right"],hint:"Pak onderweg alle sterren. Pas daarna telt de batterij.",
   howto:"Omlaag, rechts (ster!), omlaag, dan drie keer rechts (ster!).",map:["R....",".*...","...*B"]},
  {id:"omweg",w:1,name:"Omweg",best:10,sol:["up","left","left","down","down","down","right","right","right","right"],
   hint:"Twee sterren, elk aan een andere kant. Welke pak je eerst?",map:["..*..","*.R..",".....","....B"]},
  {id:"kort",w:1,name:"Kortste weg",best:9,sol:["right","down","down","right","right","up","up","right","right"],
   hint:"Er zijn twee wegen naar de batterij. Met de korte krijg je 3 sterren.",map:["R.#..B","..#.#.","....#.","......"]},
  {id:"hoeken",w:1,name:"Vier hoeken",best:13,sol:["left","up","up","right","right","right","down","down","down","left","left","left","right"],
   hint:"Pak de sterren in alle vier de hoeken. Jij kiest de volgorde!",map:["*..*","....",".R..","*B.*"]},
  {id:"5",w:1,name:"Het doolhof",best:12,sol:["right","right","down","down","left","left","down","down","right","right","right","right"],hint:"Een echt doolhof. Volg met je vinger de weg en klik dan de pijlen.",
   howto:"Rechts 2, omlaag 2, links 2, omlaag 2, rechts 4.",map:["R..#.","##.#.","...#.",".###.","....B"]},
  {id:"6",w:2,name:"Herhaal-blok",best:2,sol:[{loop:7,body:["right"]}],loop:true,hint:"Nieuw: het oranje herhaal-blok! Zet er één pijl in en kies hoe vaak. Lukt het met maar 2 blokken?",
   howto:"Een herhaal-blok van 7 keer, met één pijl rechts erin.",map:["R......B"]},
  {id:"toren",w:2,name:"Hoge toren",best:2,loop:true,sol:[{loop:6,body:["down"]}],
   hint:"Helemaal naar beneden! Kan het met 2 blokken?",map:[".R.",".*.","...",".*.","...",".*.",".B."]},
  {id:"7",w:2,name:"De trap",best:3,sol:[{loop:4,body:["right","down"]}],loop:true,hint:"Rechts, omlaag, rechts, omlaag… Wat herhaalt zich steeds?",
   howto:"Herhaal 4 keer: rechts, omlaag.",map:["R....",".*...","..*..","...*.","....B"]},
  {id:"8",w:2,name:"Lange hoek",best:4,sol:[{loop:5,body:["right"]},{loop:5,body:["down"]}],loop:true,hint:"Twee herhaal-blokken na elkaar.",
   howto:"Herhaal 5 keer rechts, en daarna herhaal 5 keer omlaag.",map:["R****.",".....*",".....*",".....*",".....*",".....B"]},
  {id:"bug2",w:2,name:"Eén te veel",best:4,loop:true,sol:[{loop:4,body:["right"]},{loop:2,body:["down"]}],
   start:[{loop:5,body:["right"]},{loop:2,body:["down"]}],
   hint:"Speurneus! Bliep botst. Tel goed: hoe vaak moet hij echt naar rechts?",map:["R...*#","....*.","....B."]},
  {id:"9",w:2,name:"Zigzag",best:4,sol:[{loop:3,body:["right","right","down"]}],loop:true,hint:"Zoek het patroon tussen de sterren.",
   howto:"Herhaal 3 keer: rechts, rechts, omlaag.",map:["R......","..*....","....*..","......B"]},
  {id:"rondje",w:2,name:"Rondje om de rots",best:7,loop:true,
   sol:[{loop:4,body:["right"]},{loop:3,body:["down"]},{loop:4,body:["left"]},"up"],
   hint:"Rij helemaal om de rotsen heen. De batterij ligt bijna waar je begon!",map:["R...*",".###.","B###.","*...*"]},
  {id:"zuinig",w:2,name:"Zuinig",best:5,loop:true,sol:[{loop:3,body:["right","right","down","down"]}],
   hint:"Een lange trap. Hoe minder blokken, hoe beter. Lukt het met 5?",
   map:["R.*....","..*....","..*.*..","....*..","....*.*","......*","......B"]},
  {id:"patroon",w:2,name:"Patroon",best:4,loop:true,sol:["down",{loop:6,body:["right"]},"down"],
   hint:"Er zijn veel goede manieren. Vind jij een korte?",map:["R......",".*.*.*.","......B"]},
  {id:"10",w:2,name:"Meesterproef",best:5,sol:[{loop:3,body:[{loop:3,body:["right"]},{loop:2,body:["down"]}]}],loop:true,hint:"Een herhaal-blok mag ook in een ander herhaal-blok! Pak alle sterren.",
   howto:"Herhaal 3 keer, met daarin: herhaal 3 keer rechts, en herhaal 2 keer omlaag.",
   map:["R..*......","..........","...*..*...","..........","......*..*","..........",".........B"]},

  {id:"11",w:3,name:"Het toverblok",best:6,sol:["func","func","func"],fnSol:["right","right","down"],func:true,
   hint:"Nieuw: het paarse toverblok! Onderaan bouw je je eigen blok met stappen. Elke keer dat je ‘toverblok’ gebruikt, doet Bliep al die stappen.",
   tip:"Klik op het vak ‘Mijn toverblok’ om daar blokken in te zetten. Klik op ‘Mijn programma’ om terug te gaan.",
   howto:"Toverblok: rechts, rechts, omlaag. Programma: 3 keer toverblok.",
   map:["R......","##*....","..##*..","....##B"]},
  {id:"12",w:3,name:"Om de rotsen",best:9,sol:["func","func","func","right"],fnSol:["right","down","right","right","up"],func:true,
   hint:"Bliep moet om elke rots heen. Welke stappen doet hij steeds opnieuw? Stop die in je toverblok.",
   howto:"Toverblok: rechts, omlaag, rechts, rechts, omhoog. Programma: 3 keer toverblok en dan rechts.",
   map:["R.#..#..#.B","..........."]},
  {id:"hobbel",w:3,name:"Hobbelpad",best:11,sol:["right","func","right","right","func","func","right"],fnSol:["down","right","right","up"],func:true,
   hint:"Weer rotsen, maar nu staan ze niet even ver uit elkaar. Het toverblok helpt toch!",
   howto:"Toverblok: omlaag, rechts, rechts, omhoog. Programma: rechts, toverblok, rechts, rechts, toverblok, toverblok, rechts.",
   map:["R.#...#.#.B","#...#.....#"]},
  {id:"toverlus",w:3,name:"Tover-herhaal",best:8,func:true,loop:true,
   sol:[{loop:2,body:["func"]},"right",{loop:2,body:["func"]}],fnSol:["right","right","down"],
   hint:"Je toverblok mag ook in een herhaal-blok!",
   map:["R.*.......","....*.....",".....*.*..",".........*",".........B"]},
  {id:"bug4",w:3,name:"Kapot toverblok",best:5,func:true,loop:true,
   sol:[{loop:4,body:["func"]}],fnSol:["right","right","down"],start:[{loop:4,body:["func"]}],startFn:["right","down","right"],
   hint:"Speurneus! Het programma klopt, maar het toverblok niet. Kijk in ‘Mijn toverblok’.",
   map:["R........","##*......","..##*....","....##*..","......##B"]},
  {id:"13",w:3,name:"Grote trap",best:9,sol:["func","right","func","down","func"],fnSol:["right","right","down","down"],func:true,loop:true,
   hint:"Drie grote traptreden met een stapje ertussen. Een toverblok maakt het kort.",
   howto:"Toverblok: rechts, rechts, omlaag, omlaag. Programma: toverblok, rechts, toverblok, omlaag, toverblok.",
   map:["R.*#....","...#....",".....*#.","......#.","........","....#..*","........",".......B"]},
  {id:"torens",w:3,name:"Drie torens",best:13,sol:["right","func",{loop:3,body:["right"]},"func",{loop:2,body:["right"]},"func","right"],fnSol:[{loop:3,body:["up"]},{loop:3,body:["down"]}],func:true,loop:true,
   hint:"Op elke toren ligt een ster. Een toverblok mag ook herhaal-blokken bevatten!",
   howto:"Toverblok: herhaal 3 keer omhoog, herhaal 3 keer omlaag. Programma: rechts, toverblok, herhaal 3 keer rechts, toverblok, herhaal 2 keer rechts, toverblok, rechts.",
   map:["#*##*#*#","#.##.#.#","#.##.#.#","R......B"]},

  {id:"kasteel",w:3,name:"Kasteelmuur",best:10,func:true,loop:true,
   sol:[{loop:2,body:["func"]},"right","func"],fnSol:[{loop:3,body:["up"]},"right",{loop:3,body:["down"]},"right"],
   hint:"Drie torens. Twee staan naast elkaar, één verderop. Een toverblok met herhaal-blokken maakt het kort.",
   map:["*.*.#*.#","....#..#","....#..#","R......B"]},
  {id:"bouw",w:3,name:"Bouwplaats",best:9,func:true,loop:true,
   sol:["func","func","right","func","func"],fnSol:["up","right","down","right"],
   hint:"Bouw zelf een toverblok voor de heuveltjes. Er zijn meerdere goede manieren.",
   map:[".*.*#.*.*.","R........B"]},
  {id:"toverkasteel",w:3,name:"Toverkasteel",best:9,func:true,loop:true,
   sol:[{loop:3,body:["func"]},{loop:3,body:["right"]},{loop:3,body:["func"]},"down"],fnSol:["right","down"],
   hint:"Eindbaas! Twee trappen met een lange gang ertussen. Toverblok plus herhaal-blok.",
   map:["R.#.......","#..#......",".#..#.....","..#*..*.#.","......#..#",".......#..","........#*",".........B"]},
  {id:"14",w:4,name:"Hoe ver?",best:2,sol:[{until:["right"]}],loop:true,until:true,
   hint:"Nieuw: ‘herhaal tot de batterij’. Bliep blijft gaan tot hij er is. Je programma moet werken op alle 3 de borden!",
   tip:"Kijk eerst naar alle borden. Bij Start probeert Bliep ze een voor een.",
   howto:"Herhaal tot de batterij, met rechts erin.",
   maps:[["R..B"],["R......B"],["R....B"]]},
  {id:"15",w:4,name:"Trappen",best:3,sol:[{until:["right","down"]}],loop:true,until:true,
   hint:"Drie trappen, allemaal anders. Eén programma voor alle borden.",
   howto:"Herhaal tot de batterij: rechts, omlaag.",maps:[stair(3),stair(5),stair(4)]},
  {id:"16",w:4,name:"Als … dan",best:4,sol:[{until:[{if:"right",then:["right"],else:["down"]}]}],until:true,cond:true,
   hint:"Nieuw: het gele als-blok. Bliep kijkt eerst of de weg vrij is. Is rechts vrij? Dan naar rechts. Anders naar beneden.",
   tip:"Klik op de pijl in het als-blok om een andere richting te kiezen.",
   howto:"Herhaal tot de batterij. Daarin: als rechts vrij is: rechts, anders: omlaag.",maps:S3MAPS},
  {id:"glij",w:4,name:"Glijbaan",best:4,sol:[{until:[{if:"down",then:["down"],else:["right"]}]}],until:true,cond:true,
   hint:"Nu wil Bliep vooral naar beneden glijden. Pas je regel aan!",
   howto:"Herhaal tot de batterij. Daarin: als omlaag vrij is: omlaag, anders: rechts.",maps:[["R..#","..##","....","...B"],["R....#","....##","#.....","#.....",".....B"],transpose(S3MAPS[2])]},
  {id:"bug3",w:4,name:"Omgedraaid",best:4,sol:[{until:[{if:"left",then:["left"],else:["down"]}]}],until:true,cond:true,start:[{until:[{if:"left",then:["down"],else:["left"]}]}],
   hint:"Speurneus! Bliep rijdt nu naar links. De regel klopt bijna. Kijk wat Bliep doet als de weg vrij is, en wat anders.",
   howto:"Herhaal tot de batterij. Daarin: als links vrij is: links, anders: omlaag.",maps:S3MAPS.map(flipH)},
  {id:"omhoog",w:4,name:"Omhoog!",best:4,sol:[{until:[{if:"right",then:["right"],else:["up"]}]}],until:true,cond:true,
   hint:"Bliep begint onderaan en de batterij staat bovenaan.",
   howto:"Herhaal tot de batterij. Daarin: als rechts vrij is: rechts, anders: omhoog.",maps:S3MAPS.map(flipV)},
  {id:"17",w:4,name:"Boven of onder?",best:6,sol:[{until:[{if:"right",then:["right"],else:[{if:"up",then:["up"],else:["down"]}]}]}],until:true,cond:true,
   hint:"Aan het einde van de tunnel ligt de batterij boven of onder Bliep. Zet een als-blok in een als-blok!",
   howto:"Herhaal tot de batterij. Als rechts vrij is: rechts. Anders: als omhoog vrij is: omhoog, anders: omlaag.",
   maps:[["######B","R......","#######"],["#####","R....","####B"],["#########","R........","########B"]]},
  {id:"slalom",w:4,name:"Slalom",best:6,sol:[{until:[{if:"right",then:["right"],else:[{if:"down",then:["down"],else:["up"]}]}]}],until:true,cond:true,
   hint:"Bliep rijdt naar rechts. Staat er een rots? Kijk eerst of omlaag vrij is. Boven zit soms een val!",
   howto:"Herhaal tot de batterij. Als rechts vrij is: rechts. Anders: als omlaag vrij is: omlaag, anders: omhoog.",
   maps:[["..#.....","R.#..#.B","........"],["R..#..","...#..","......","....#B"],["......","R.#.#B",".#...."]]},
  {id:"rotsen",w:4,name:"Over de rotsen",best:7,sol:[{until:[{if:"right",then:["right"],else:["down","right","right","up"]}]}],until:true,cond:true,gen:rockRows,
   hint:"Bij elke Start nieuwe rotsen. Rij er onderdoor: omlaag, twee keer rechts, weer omhoog. Achter elke rots ligt een ster.",
   howto:"Herhaal tot de batterij. Als rechts vrij is: rechts. Anders: omlaag, rechts, rechts, omhoog."},
  {id:"18",w:4,name:"Verrassingsbord",best:12,sol:[{until:[{if:"right",then:["right"],else:[{if:"up",then:["up","right","right","down"],else:["down","right","right","up"]}]}]}],until:true,cond:true,gen:detourRows,
   hint:"Eindbaas! Bij elke Start nieuwe rotsen. Soms kan Bliep erover, soms alleen eronderdoor. Na elke rots ligt een ster op de middelste rij.",
   howto:"Herhaal tot de batterij. Als rechts vrij is: rechts. Anders: als omhoog vrij is: omhoog, rechts, rechts, omlaag. Anders: omlaag, rechts, rechts, omhoog."},

  {id:"l1",w:5,noElse:true,name:"Niet vrij",best:4,sol:[{until:[{if:"right",s:"nfree",then:["down"]},"right"]}],bad:[[{until:[{if:"down",then:["down"]},"right"]}]],until:true,cond:true,logic:true,
   hint:"Nieuw: ‘niet’! Klik in het als-blok op ‘vrij is’ en het wordt ‘niet vrij is’. Bliep gaat altijd naar rechts. Alleen als dat niet kan, eerst omlaag.",
   tip:"In deze missie heeft het als-blok geen ‘anders’. Bliep doet dus alleen iets als de regel klopt.",
   howto:"Herhaal tot de batterij: als rechts niet vrij is: omlaag. Daarna rechts.",
   maps:NIET_MAPS},
  {id:"l2",w:5,noElse:true,name:"Zijstapje",best:4,sol:[{until:[{if:"down",s:"nfree",then:["right"]},"down"]}],bad:[[{until:[{if:"right",then:["right"]},"down"]}]],until:true,cond:true,logic:true,
   hint:"Nu glijdt Bliep naar beneden. Alleen als hij niet verder kan, stapt hij opzij.",
   howto:"Herhaal tot de batterij: als omlaag niet vrij is: rechts. Daarna omlaag.",
   tip:"Ook hier heeft het als-blok geen ‘anders’. Gebruik ‘niet vrij is’.",
   maps:NIET_MAPS.map(transpose)},
  {id:"l3",w:5,name:"Sterrenspoor",best:4,sol:[{until:[{if:"down",s:"star",then:["down"],else:["right"]}]}],bad:[[{until:[{if:"right",then:["right"],else:["down"]}]}]],until:true,cond:true,logic:true,star:true,
   hint:"Geen rotsen! Volg de sterren. Klik op ‘vrij is’ tot er ‘een ster ligt’ staat.",
   howto:"Herhaal tot de batterij: als omlaag een ster ligt: omlaag, anders: rechts.",
   maps:dropBoards(mulberry32(43),{mark:"star",endRight:true})},
  {id:"l4",w:5,name:"Ster of muur",best:4,sol:[{until:[{if:"down",s:"star",join:"of",c2:{dir:"right",s:"nfree"},then:["down"],else:["right"]}]}],bad:[[{until:[{if:"down",s:"star",then:["down"],else:["right"]}]}]],until:true,cond:true,logic:true,star:true,
   hint:"Bliep gaat omlaag als er een ster ligt. Maar aan de rand moet hij ook omlaag! Klik op ‘+ en/of’ om twee dingen te checken.",
   howto:"Herhaal tot de batterij: als omlaag een ster ligt of rechts niet vrij is: omlaag, anders: rechts.",
   maps:dropBoards(mulberry32(44),{mark:"star",endDown:true})},
  {id:"l5",w:5,name:"En of of?",best:4,sol:[{until:[{if:"down",s:"star",join:"of",c2:{dir:"left",s:"nfree"},then:["down"],else:["left"]}]}],until:true,cond:true,logic:true,star:true,
   start:[{until:[{if:"down",s:"star",join:"en",c2:{dir:"left",s:"nfree"},then:["down"],else:["left"]}]}],
   hint:"Speurneus! Bliep rijdt nu naar links. Eén woordje in de regel klopt niet. Moeten allebei waar zijn, of is één genoeg?",
   howto:"Verander ‘en’ in ‘of’: als omlaag een ster ligt of links niet vrij is: omlaag, anders: links.",
   maps:dropBoards(mulberry32(45),{mark:"star",endDown:true}).map(flipH)},
  {id:"l6",w:5,name:"Andersom met en",best:4,sol:[{until:[{if:"up",s:"nstar",join:"en",c2:{dir:"right",s:"free"},then:["right"],else:["up"]}]}],until:true,cond:true,logic:true,star:true,
   hint:"Nu klimt Bliep naar boven. Denk andersom: wanneer mag Bliep naar rechts? Dan moeten twee dingen waar zijn.",
   howto:"Herhaal tot de batterij: als omhoog geen ster ligt en rechts vrij is: rechts, anders: omhoog.",
   maps:dropBoards(mulberry32(46),{mark:"star",endDown:true}).map(flipV)},
  {id:"l7",w:5,name:"Duiken",best:5,sol:[{until:[{if:"down",s:"star",then:["down","up"],else:[]},"right"]}],until:true,cond:true,logic:true,star:true,
   hint:"Ligt er een ster onder Bliep? Duik erin en kom terug. Daarna verder naar rechts.",
   howto:"Herhaal tot de batterij: als omlaag een ster ligt: omlaag, omhoog. Daarna rechts.",
   maps:[["R......B","#*##.*#."],["R.....B",".#.*#*#"],["R....B","*.#*.#"]]},
  {id:"l8",w:5,name:"Rots of ster",best:4,sol:[{until:[{if:"right",s:"star",join:"of",c2:{dir:"down",s:"nfree"},then:["right"],else:["down"]}]}],bad:[[{until:[{if:"right",s:"star",then:["right"],else:["down"]}]}],[{until:[{if:"down",then:["down"],else:["right"]}]}]],until:true,cond:true,logic:true,star:true,
   hint:"Bliep glijdt naar beneden. Soms ligt er een ster opzij, soms een rots onder hem. Kan één korte regel alles?",
   howto:"Herhaal tot de batterij: als rechts een ster ligt of omlaag niet vrij is: rechts, anders: omlaag.",
   maps:dropBoards(mulberry32(48),{mark:"mix"}).map(transpose)},
  {id:"l9",w:5,name:"Boven en onder",best:8,sol:[{until:[{if:"up",s:"star",then:["up","down"],else:[]},{if:"down",s:"star",then:["down","up"],else:[]},"right"]}],until:true,cond:true,logic:true,star:true,
   hint:"Sterren boven én onder de weg. Haal ze allemaal op. Er zijn meerdere goede regels!",
   howto:"Herhaal tot de batterij: als omhoog een ster ligt: omhoog, omlaag. Als omlaag een ster ligt: omlaag, omhoog. Daarna rechts.",
   maps:[["..*...*.","R......B",".*..*..."],[".*.*...","R.....B","...*.*."],["....*.","R....B","..*..."]]},
  {id:"l10",w:5,name:"Logica-poort",best:6,sol:[{until:[{if:"down",s:"star",join:"of",c2:{dir:"right",s:"nfree"},then:["down"],else:[{if:"up",s:"star",then:["up"],else:["right"]}]}]}],bad:[[{until:[{if:"down",s:"star",then:["down"],else:[{if:"up",s:"star",then:["up"],else:["right"]}]}]}]],until:true,cond:true,logic:true,star:true,gen:()=>starPaths(Math.random),
   hint:"Eindbaas! Bij elke Start een nieuw pad, soms omhoog, soms omlaag. Omlaag gaat Bliep bij een ster onder hem of een rots voor hem. Omhoog alleen bij een ster.",
   howto:"Herhaal tot de batterij: als omlaag een ster ligt of rechts niet vrij is: omlaag. Anders: als omhoog een ster ligt: omhoog, anders: rechts."},

  {id:"d1",w:6,name:"Kijk goed!",best:6,sol:["fwd","fwd","fwd","turnR","fwd","fwd"],turn:true,face:"right",
   hint:"Nieuw: Bliep heeft geen pijlen meer! Hij rijdt vooruit of draait op zijn plek. Het gele pijltje laat zien waar hij naartoe kijkt.",
   tip:"‘Draai rechts’ draait Bliep op zijn plek. Hij rijdt pas met ‘vooruit’.",
   howto:"Vooruit, vooruit, vooruit, draai rechts, vooruit, vooruit.",map:["R...","....","...B"]},
  {id:"d2",w:6,name:"Linksaf",best:7,sol:["fwd","fwd","fwd","turnL","fwd","fwd","fwd"],turn:true,face:"up",
   hint:"Bliep kijkt nu omhoog. Waar is links voor Bliep?",
   howto:"Drie keer vooruit, draai links, drie keer vooruit.",map:["B...","....","....","...R"]},
  {id:"d3",w:6,name:"Slingerweg",best:9,sol:["fwd","fwd","turnR","fwd","turnL","fwd","fwd","turnR","fwd"],turn:true,face:"right",
   hint:"Rechtsaf, linksaf, rechtsaf… Doe alsof jij Bliep bent!",
   howto:"Vooruit 2, draai rechts, vooruit, draai links, vooruit 2, draai rechts, vooruit.",map:["R..##","##...","###.B"]},
  {id:"achterom",w:6,name:"Achterom",best:6,turn:true,face:"left",sol:["turnR","turnR","fwd","fwd","fwd","fwd"],
   hint:"Bliep kijkt de verkeerde kant op! Draai hem eerst om.",map:["R.*.B"]},
  {id:"bug6",w:6,name:"Spiegelbeeld",best:9,turn:true,face:"right",
   sol:["fwd","fwd","fwd","turnR","fwd","turnL","fwd","turnR","fwd"],start:["fwd","fwd","fwd","turnL","fwd","turnR","fwd","turnR","fwd"],
   hint:"Speurneus! Bliep haalt links en rechts door elkaar. Doe alsof jij Bliep bent.",map:["R..*#","###..","###.B"]},
  {id:"d4",w:6,name:"Draaitrap",best:5,sol:[{loop:3,body:["fwd","turnR","fwd","turnL"]}],turn:true,loop:true,face:"right",
   hint:"Een trap, maar nu met draaien. Wat herhaalt zich?",
   howto:"Herhaal 3 keer: vooruit, draai rechts, vooruit, draai links.",map:["R...","#*..","##*.","###B"]},
  {id:"d5",w:6,name:"Rondje",best:4,sol:[{loop:4,body:[{loop:3,body:["fwd"]},"turnR"]}],turn:true,loop:true,face:"right",
   hint:"Rij een rondje om de rotsen en pak alle sterren.",
   howto:"Herhaal 4 keer: herhaal 3 keer vooruit, en dan draai rechts.",map:["R..*","B##.",".##.","*..*"]},
  {id:"keerom",w:6,name:"Keer om",best:12,turn:true,func:true,loop:true,face:"right",
   sol:["func","func","turnL","func","fwd","fwd"],fnSol:[{loop:2,body:["fwd"]},"turnR","turnR",{loop:2,body:["fwd"]}],
   hint:"Haal een ster en kom terug. Dat doe je drie keer: maak er een toverblok van!",
   map:["##*##","##.##","*.R.*","##.##","##B##"]},
  {id:"kijk",w:6,name:"Kijk vooruit",best:4,turn:true,until:true,cond:true,logic:true,face:"right",
   sol:[{until:[{if:"fwd",s:"nfree",then:["turnR"],else:[]},"fwd"]}],
   hint:"Bliep draait alleen naar rechts, en alleen als het vooruit niet verder kan. Gebruik ‘niet’!",
   maps:[["R..*.","####.","..B#.",".###*","....."],["R..*","###.","B##.","*..."],["R..*..","#####.","B...*."]]},
  {id:"d7",w:6,name:"Links of rechts?",best:6,sol:[{until:[{if:"fwd",then:["fwd"],else:[{if:"lhand",then:["turnL"],else:["turnR"]}]}]}],turn:true,until:true,cond:true,face:"right",
   hint:"Soms moet Bliep linksaf, soms rechtsaf. Laat hem eerst kijken!",
   howto:"Herhaal tot de batterij. Als vooruit vrij is: vooruit. Anders: als links van Bliep vrij is: draai links, anders: draai rechts.",
   maps:[["R..#.","....#",".....","..#..","....B"],["..#..",".#..B",".....",".....","R..#."],["R....B"]]},

  {id:"k1",w:7,name:"De sleutel",best:7,sol:["right","right","down","up","right","right","right"],
   hint:"Nieuw: een deur op slot! Pak eerst de gele sleutel. Rijdt Bliep daarna tegen de gele deur, dan gaat hij open.",
   howto:"Rechts, rechts, omlaag (sleutel!), omhoog, rechts, rechts, rechts.",map:["R..A.B","..a###"]},
  {id:"k2",w:7,name:"Twee kleuren",best:10,sol:["down","up","right","right","right","down","up","right","right","right"],
   hint:"Een gele en een blauwe deur. Een sleutel past alleen op een deur met dezelfde kleur.",
   howto:"Omlaag, omhoog, drie keer rechts, omlaag, omhoog, drie keer rechts.",map:["R.A.C.B","a##c###"]},
  {id:"k3",w:7,name:"Heen en terug",best:10,sol:[{loop:2,body:["down"]},{loop:3,body:["right"]},{loop:3,body:["left"]},{loop:2,body:["up"]},{loop:4,body:["right"]}],loop:true,
   hint:"De sleutel ligt ver weg. Bliep moet heen én terug. Herhaal-blokken maken het korter.",
   howto:"Herhaal 2 keer omlaag, herhaal 3 keer rechts, herhaal 3 keer links, herhaal 2 keer omhoog, herhaal 4 keer rechts.",
   map:["R.A.B",".####","...a#"]},
  {id:"k4",w:7,name:"Sleutelgang",best:6,sol:[{loop:3,body:["right","up","down","right"]},"right"],loop:true,
   hint:"Drie deuren, en boven elke gang een sleutel. Wat doet Bliep steeds opnieuw?",
   howto:"Herhaal 3 keer: rechts, omhoog, omlaag, rechts. Daarna nog één keer rechts.",map:["#a#a#a##","R.A.A.AB"]},
  {id:"bug7",w:7,name:"Deur dicht",best:6,sol:["right","down","right","up","right","right"],
   start:["right","right","down","right","up","right"],
   hint:"Speurneus! Bliep staat voor een dichte deur. Wat moet hij eerst doen?",map:["R.A.B","..a.."]},
  {id:"k5",w:7,name:"Sleutel-toverblok",best:9,sol:["func","right","func","func","right"],fnSol:["right","up","down","right"],func:true,loop:true,
   hint:"Weer sleutels en deuren, maar niet even ver uit elkaar. Tijd voor een toverblok!",
   howto:"Toverblok: rechts, omhoog, omlaag, rechts. Programma: toverblok, rechts, toverblok, toverblok, rechts.",
   map:["#a##a#a##","R.A..A.AB"]},

  {id:"poort-en",w:7,name:"Dubbele poort",best:6,loop:true,
   sol:[{loop:3,body:["right"]},"down","up",{loop:3,body:["right"]}],
   hint:"Nieuw: de EN-poort! Die gaat alleen open als Bliep de gele én de blauwe sleutel heeft. De poort houdt de sleutels niet.",
   map:["R.a.G.B","...c#.."]},
  {id:"poort-of",w:7,name:"Keuzepoort",best:5,loop:true,sol:["right","up","down",{loop:4,body:["right"]}],
   hint:"De OF-poort gaat open met een gele of een blauwe sleutel. Welke sleutel ligt het dichtst bij?",
   map:[".a.#...","R..O.B.","...#..c"]},
  {id:"draaisleutel",w:7,name:"Draaisleutels",best:11,turn:true,face:"right",
   sol:["fwd","fwd","turnR","fwd","turnL","fwd","turnL","fwd","turnR","fwd","fwd"],
   hint:"Sleutels pakken met alleen vooruit en draaien. Er zijn meerdere goede manieren.",map:["R..C.B","...c.."]},
  {id:"sleutelkasteel",w:7,name:"Sleutelkasteel",best:8,func:true,loop:true,
   sol:[{loop:4,body:["func"]},"right","right"],fnSol:["right","down","up","right"],
   hint:"Eindbaas! Vier keer een sleutel uit een kuiltje, twee deuren en een EN-poort.",
   map:["R.A.C...G.B","#a#c#a#c###"]},
  {id:"c1",w:8,name:"Zolang het kan",best:4,sol:[{w:"right",body:["right"]},{w:"down",body:["down"]}],whileB:true,
   hint:"Nieuw: ‘zolang … vrij is’. Bliep herhaalt de blokken erin zolang de weg vrij is. Daarna gaat hij verder met het volgende blok.",
   tip:"Klik op de pijl in het groene blok om een richting te kiezen.",
   howto:"Zolang rechts vrij is: rechts. Daarna: zolang omlaag vrij is: omlaag.",
   maps:[["R...","....","...B"],["R......","......B"],["R....",".....",".....",".....","....B"]]},
  {id:"c2",w:8,name:"Sterrenteller",best:5,sol:[{w:"right",body:["right"]},{loop:"stars",body:["down"]},"right"],whileB:true,loop:true,src:["stars"],
   hint:"Nieuw: een herhaal-blok kan ook tellen! Klik in het herhaal-blok op ⇄ en kies ★. Dan herhaalt het zo vaak als Bliep sterren heeft.",
   howto:"Zolang rechts vrij is: rechts. Herhaal ★ keer: omlaag. Dan nog één keer rechts.",
   maps:[starRow(2),starRow(4),starRow(3)]},
  {id:"c5",w:8,name:"Dubbel zoveel",best:6,sol:[{w:"down",body:["down"]},{loop:"stars",body:["right","right"]},"down"],whileB:true,loop:true,src:["stars"],
   hint:"Tel de sterren op weg naar beneden. Daarna moet Bliep twee keer zoveel stappen naar rechts.",
   howto:"Zolang omlaag vrij is: omlaag. Herhaal ★ keer: rechts, rechts. Dan omlaag.",
   maps:[starCol(1),starCol(3),starCol(2)]},
  {id:"c3",w:8,name:"Groeiende trap",best:7,sol:[{setvar:1},{loop:3,body:[{loop:"var",body:["right"]},{loop:"var",body:["down"]},"incvar"]}],loop:true,vars:true,src:["var"],
   hint:"Nieuw: de teller! ‘Zet teller op’ geeft hem een getal, ‘teller + 1’ maakt hem één groter. Een herhaal-blok kan ‘teller’ keer herhalen (klik op ⇄).",
   howto:"Zet teller op 1. Herhaal 3 keer: herhaal teller keer rechts, herhaal teller keer omlaag, teller + 1.",
   map:["R*.....",".*.*...",".......","...*..*",".......",".......","......B"]},
  {id:"bug8",w:8,name:"Begint bij nul",best:6,loop:true,vars:true,src:["var"],
   sol:[{setvar:1},{loop:3,body:[{loop:"var",body:["right"]},"down","incvar"]}],
   start:[{setvar:0},{loop:3,body:[{loop:"var",body:["right"]},"down","incvar"]}],
   hint:"Speurneus! Elke trede wordt langer, maar Bliep mist de sterren. Kijk naar het allereerste blok.",
   howto:"Zet teller op 1. Herhaal 3 keer: herhaal teller keer rechts, omlaag, teller + 1.",
   map:["R*.....","...*...","......*","......B"]},
  {id:"c4",w:8,name:"Spiraal",best:6,sol:[{setvar:1},{loop:5,body:[{loop:"var",body:["fwd"]},"turnR","incvar"]}],turn:true,loop:true,vars:true,src:["var"],face:"right",
   hint:"Bliep draait een spiraal die steeds groter wordt. De teller weet hoe lang elke kant moet zijn.",
   howto:"Zet teller op 1. Herhaal 5 keer: herhaal teller keer vooruit, draai rechts, teller + 1.",
   map:[".......",".*....B",".......","...R*..",".......",".*..*..","......."]},
  {id:"telkijk",w:8,name:"Tel en kijk",best:5,whileB:true,vars:true,logic:true,count:true,dec:true,
   sol:[{setvar:3},{w:"right",join:"en",c2:{dir:"right",s:"nzero"},body:["right","decvar"]},"down"],
   bad:[[{w:"right",body:["right"]},"down"]],
   hint:"Nieuw: teller − 1, en ‘de teller niet 0 is’. Bliep loopt hoogstens 3 stappen, maar stopt ook bij een rots.",
   maps:[["R.#...",".B...."],["R.....","...B.."],["R..#..","..B..."]]},
  {id:"aftel",w:8,name:"Aftellen",best:7,loop:true,vars:true,dec:true,src:["var"],
   sol:[{setvar:3},{loop:3,body:[{loop:"var",body:["right"]},{loop:"var",body:["down"]},"decvar"]}],
   hint:"Een trap die steeds kleiner wordt. Laat de teller aftellen!",
   map:["R..*...",".......",".......",".....*.",".......","......*","......B"]},
  {id:"teltekening",w:8,name:"Tel-tekening",best:6,loop:true,vars:true,src:["var"],
   sol:[{setvar:1},{loop:4,body:[{loop:"var",body:["right"]},"down","incvar"]}],
   hint:"Elke stap naar rechts wordt langer. Er zijn meerdere goede manieren.",
   map:["R*.........","...*.......","......*....","..........*","..........B"]},
  {id:"rekenmeester",w:8,name:"Rekenmeester",best:7,whileB:true,loop:true,vars:true,src:["var"],
   sol:[{w:"right",body:["right","incvar"]},"down",{loop:"var",body:["right"]},"down"],
   bad:[[{w:"right",body:["right"]},"down",{w:"right",body:["right"]},"down"]],
   hint:"Eindbaas! Tel hoe ver Bliep boven komt. Onder moet hij precies even ver verder.",
   maps:[["R.*#######","..........","####B#####"],["R..*######","..........","######B###"],["R...*#####","..........","########B#"]]},
  {id:"d6",w:9,name:"Volg de muur",best:4,sol:[{until:[{if:"fwd",then:["fwd"],else:["turnR"]}]}],turn:true,until:true,cond:true,face:"right",
   hint:"Een slimme regel: rij vooruit als het kan, anders draai rechts. Werkt hij op alle borden?",
   tip:"In deze wereld kijkt het als-blok vanuit Bliep: vooruit, links of rechts van Bliep.",
   howto:"Herhaal tot de batterij. Daarin: als vooruit vrij is: vooruit, anders: draai rechts.",
   maps:[["R...","B...","...."],["R....","####.","..B#.",".###.","....."],["R...","###.","B..."]]},
  {id:"rechterhand",w:9,name:"Rechterhand",best:7,turn:true,until:true,cond:true,face:"right",sol:[{until:[{if:"rhand",then:["turnR","fwd"],else:[{if:"fwd",then:["fwd"],else:["turnL"]}]}]}],bad:[[{until:[{if:"fwd",then:["fwd"],else:["turnR"]}]}]],
   hint:"Een echt doolhof! Stel je voor dat Bliep zijn rechterhand tegen de muur houdt. Kan hij rechts? Dan gaat hij rechts.",
   maps:mazeBoards(mulberry32(91))},
  {id:"linkerhand",w:9,name:"Linkerhand",best:7,turn:true,until:true,cond:true,face:"right",sol:[{until:[{if:"lhand",then:["turnL","fwd"],else:[{if:"fwd",then:["fwd"],else:["turnR"]}]}]}],
   hint:"Bliep staat naast een eiland van rotsen. Met de rechterhand draait hij er eeuwig omheen. Probeer de linkerhand!",
   howto:"Herhaal tot de batterij: als links vrij is: draai links, vooruit. Anders: als vooruit vrij is: vooruit, anders: draai rechts.",
   maps:ISLANDS},
  {id:"doodlopend",w:9,name:"Open veld",best:10,turn:true,until:true,cond:true,face:"right",whileB:true,sol:[{w:"fwd",body:["fwd"]},"turnL",{until:[{if:"rhand",then:["turnR","fwd"],else:[{if:"fwd",then:["fwd"],else:["turnL"]}]}]}],
   hint:"Bliep staat midden in een grote kamer. Daar heeft zijn hand niets om vast te houden! Rij eerst rechtdoor tot de muur, draai links, en volg dan de muur met je rechterhand.",
   howto:"Zolang vooruit vrij is: vooruit. Draai links. Herhaal tot de batterij: als rechts vrij is: draai rechts, vooruit. Anders: als vooruit vrij is: vooruit, anders: draai links.",
   maps:ROOMS},
  {id:"bug9",w:9,name:"Verkeerde draai",best:5,turn:true,until:true,cond:true,face:"right",whileB:true,logic:true,sol:[{until:["turnL",{w:"fwd",s:"nfree",body:["turnR"]},"fwd"]}],start:[{until:["turnL",{w:"fwd",s:"nfree",body:["turnL"]},"fwd"]}],
   hint:"Speurneus! Een korte linkerhand-regel: draai links, en zolang vooruit niet vrij is: draai… Welke kant op moet Bliep dan zoeken?",
   howto:"Herhaal tot de batterij: draai links. Zolang vooruit niet vrij is: draai rechts. Vooruit.",
   maps:ISLANDS.map(flipH)},
  {id:"sterdoolhof",w:9,name:"Slakkenhuis",best:4,turn:true,until:true,cond:true,face:"right",sol:[{until:[{if:"fwd",then:["fwd"],else:["turnL"]}]}],
   hint:"Een gang die steeds naar links krult. Een hele korte regel is genoeg!",
   howto:"Herhaal tot de batterij: als vooruit vrij is: vooruit, anders: draai links.",
   maps:[["*......",".#####.","...B##.","######.","R.....*"],["*........",".#######.",".#B....#.",".#####.#.","......*#.","########.","R.......*"],["*.....R",".######",".##B...",".#####.","......*"]]},
  {id:"sleuteldoolhof",w:9,name:"Sleutelkamer",best:6,turn:true,until:true,cond:true,face:"right",sol:[{until:[{if:"fwd",then:["fwd"],else:[{if:"rhand",then:["turnR"],else:["turnL"]}]}]}],
   hint:"De batterij ligt in een geheime kamer achter een deur. Pak onderweg de sleutel! Een hand aan de muur brengt je er nooit. Rij rechtdoor, en kies bij een muur: rechts als het kan, anders links.",
   howto:"Herhaal tot de batterij: als vooruit vrij is: vooruit. Anders: als rechts vrij is: draai rechts, anders: draai links.",
   maps:[[".........",".#######.",".##.AB##.","Ra..####.",".#######.","........."],["...........",".#########.",".#########.","R.a..A.###.",".#####.###.",".#####..B#.",".#########.","..........."],["........",".######.",".#B.###.",".##.###.","Ra.A###.",".######.","........"]]},
  {id:"kortsteregel",w:9,name:"Kortste regel",best:5,turn:true,until:true,cond:true,face:"right",whileB:true,logic:true,sol:[{until:["turnR",{w:"fwd",s:"nfree",body:["turnL"]},"fwd"]}],
   hint:"Weer een eiland, maar nu aan de linkerkant van Bliep. Kan de rechterhand-regel korter? Draai eerst rechts. Zolang vooruit niet vrij is: draai links. Dan vooruit.",
   howto:"Herhaal tot de batterij: draai rechts. Zolang vooruit niet vrij is: draai links. Vooruit.",
   maps:ISLANDS.map(flipV)},
  {id:"eigenregel",w:9,name:"Eigen regel",best:8,turn:true,until:true,cond:true,face:"right",whileB:true,logic:true,sol:[{w:"fwd",body:["fwd"]},"turnL",{until:["turnR",{w:"fwd",s:"nfree",body:["turnL"]},"fwd"]}],
   hint:"Weer een open veld. Rij eerst naar een muur en volg hem dan. Linkerhand of rechterhand: jij kiest! Lukt het met 8 blokken?",
   howto:"Zolang vooruit vrij is: vooruit. Draai links. Herhaal tot de batterij: draai rechts. Zolang vooruit niet vrij is: draai links. Vooruit.",
   maps:ROOMS.map(flipV)},
  {id:"grootdoolhof",w:9,name:"Het grote doolhof",best:6,turn:true,until:true,cond:true,face:"right",logic:true,star:true,sol:[{until:[{if:"rhand",s:"star",then:["turnR"],else:[]},{if:"lhand",s:"star",then:["turnL"],else:[]},"fwd"]}],gen:()=>trailMazes(Math.random),
   hint:"Eindbaas! Doolhoven met eilanden: geen hand helpt hier. Maar de sterren wijzen de weg. Ligt er rechts een ster? Draai rechts. Links? Draai links. Dan vooruit.",
   howto:"Herhaal tot de batterij: als rechts een ster ligt: draai rechts. Als links een ster ligt: draai links. Vooruit."},
  {id:"tw1",w:10,name:"Twee Blieps",best:2,loop:true,sol:[{loop:4,body:["right"]}],
   hint:"Nieuw: twee Blieps! Ze doen allebei precies jouw programma, om de beurt. Bliep 1 (rode antenne) moet naar de groene batterij, Bliep 2 (blauwe antenne) naar de blauwe.",
   map:["R...B",".....","r...b"]},
  {id:"tw2",w:10,name:"Samen om de rots",best:7,loop:true,sol:["right","down",{loop:2,body:["right"]},"up",{loop:2,body:["right"]}],
   hint:"Allebei een rots op de weg. Eén omweg werkt voor allebei.",map:["R.#..B","......","r.#..b","......"]},
  {id:"tw3",w:10,name:"Eén rots",best:7,until:true,cond:true,
   sol:[{until:[{if:"right",then:["right"],else:["up","right","right","down"]}]}],
   bad:[["right","up",{loop:2,body:["right"]},"down",{loop:2,body:["right"]}]],
   hint:"Maar één Bliep heeft een rots. Die rijdt er bovenlangs, de ander gewoon rechtdoor. Een als-blok helpt!",
   howto:"Herhaal tot de batterij: als rechts vrij is: rechts. Anders: omhoog, rechts, rechts, omlaag.",map:["......","R.#..B","..#...","r....b"]},
  {id:"tw4",w:10,name:"Wacht even",best:4,until:true,cond:true,wait:true,sol:[{until:[{if:"right",then:["right"],else:["wait"]}]}],bad:[[{until:["right"]}]],
   hint:"Nieuw: wacht! De deur van Bliep 2 gaat pas open als Bliep 1 over de knop rijdt. Tot dan wacht Bliep 2.",
   map:["R....K..B","#########","r.D.....b"]},
  {id:"tw5",w:10,name:"Kapot wachten",best:4,until:true,cond:true,wait:true,sol:[{until:[{if:"down",then:["down"],else:["wait"]}]}],
   start:[{until:[{if:"down",then:["wait"],else:["down"]}]}],
   hint:"Speurneus! De Blieps rijden nu omlaag, maar blijven maar wachten. Wanneer moet een Bliep echt wachten?",
   howto:"Herhaal tot de batterij: als omlaag vrij is: omlaag, anders: wacht.",map:transpose(["R..K...B","########","r.D....b"])},
  {id:"tw6",w:10,name:"Niet botsen",best:6,until:true,cond:true,wait:true,sol:[{until:[{if:"right",then:["right"],else:[{if:"down",then:["down"],else:["wait"]}]}]}],bad:[[{until:[{if:"right",then:["right"],else:["down"]}]}]],
   hint:"Bliep 2 rijdt voorop. Staat er een rots? Dan omlaag. Kan Bliep nergens heen? Dan even wachten!",
   howto:"Herhaal tot de batterij: als rechts vrij is: rechts. Anders: als omlaag vrij is: omlaag, anders: wacht.",
   map:["Rr..#.","#....b","....B."]},
  {id:"tw7",w:10,name:"Knop voor de ander",best:6,loop:true,sol:["right","right","down","up",{loop:5,body:["right"]}],
   bad:[[{loop:7,body:["right"]}]],
   hint:"De knop ligt naast de weg van Bliep 1. Rij erover, dan gaat de deur van Bliep 2 open.",
   map:["R......B","..K.....","r....D.b","........"]},
  {id:"tw8",w:10,name:"Sterren delen",best:4,loop:true,sol:[{loop:5,body:["right","down","up"]}],bad:[[{loop:5,body:["right"]}]],
   hint:"Allebei sterren onder de weg. Eén kort programma pakt ze allemaal. Lukt het met 4 blokken?",
   map:["R....B",".*.*..","r....b","..*.*."]},
  {id:"tw9",w:10,name:"Samenwerken",best:7,until:true,cond:true,wait:true,loop:true,logic:true,star:true,sol:[{until:[{if:"down",s:"star",then:["down","up"],else:[]},{if:"right",then:["right"],else:["wait"]}]}],
   hint:"Sterren onder de weg, een knop en een deur. Duik naar de sterren en wacht als het moet. Er zijn meerdere goede manieren.",
   howto:"Herhaal tot de batterij: als omlaag een ster ligt: omlaag, omhoog. Daarna: als rechts vrij is: rechts, anders: wacht.",
   map:["R...K...B",".*....*..","#########","r.D.....b","...*....."]},
  {id:"tw10",w:10,name:"Melkwegfinale",best:9,until:true,cond:true,wait:true,
   sol:[{until:[{if:"right",then:["right"],else:[{if:"down",then:["down","right","right","up"],else:["wait"]}]}]}],
   bad:[[{until:[{if:"right",then:["right"],else:["wait"]}]}]],
   hint:"De allerlaatste! Een rots, een knop, een deur en sterren. Rij om, druk, wacht, en kom samen thuis.",
   map:["R.#..K..B","..*......","r...D.*.b","####....."]},
];

const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const DIR_ORDER=["up","right","down","left"];
const REL_ORDER=["fwd","lhand","rhand"];
const LABEL={up:"omhoog",down:"omlaag",left:"links",right:"rechts",loop:"herhaal",color:"kleur",func:"toverblok",
  until:"herhaal tot batterij",if:"als … vrij",fwd:"vooruit",turnL:"draai links",turnR:"draai rechts",lhand:"links van Bliep",rhand:"rechts van Bliep",
  whileB:"zolang … vrij",setvar:"zet teller op",incvar:"teller + 1",decvar:"teller − 1",wait:"wacht"};
const txtIcon=s=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="1.5" y="3.5" width="21" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><text x="12" y="16.5" text-anchor="middle" font-family="Nunito,sans-serif" font-size="11" font-weight="800" fill="currentColor">${s}</text></svg>`;
const arrow=r=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="transform:rotate(${r}deg)"><path d="M12 3l7.5 8.2h-4.6V21h-5.8v-9.8H4.5z" fill="currentColor"/></svg>`;
const turn=flip=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"${flip?' style="transform:scaleX(-1)"':""}><path d="M9.5 3.5L3 9l6.5 5.5V11H14a3.5 3.5 0 0 1 3.5 3.5V21H21v-6.5A7 7 0 0 0 14 7.5H9.5z" fill="currentColor"/></svg>`;
const ICON={up:arrow(0),right:arrow(90),down:arrow(180),left:arrow(270),fwd:arrow(0),turnL:turn(false),turnR:turn(true),lhand:turn(false),rhand:turn(true),
  loop:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M17.7 6.3A8 8 0 1 0 20 12h-2.6a5.4 5.4 0 1 1-1.6-3.8L13 11h7V4z" fill="currentColor"/></svg>`,
  color:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2.5S5 10.2 5 14.5a7 7 0 0 0 14 0C19 10.2 12 2.5 12 2.5z" fill="currentColor"/></svg>`,
  func:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3.5 19.1L13.6 9l1.4 1.4L4.9 20.5zM15 2.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1zM19.5 10l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor"/></svg>`,
  until:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 2.5h2.2v19H5zM8.2 3.5H19l-2.6 4.2L19 12H8.2z" fill="currentColor"/></svg>`,
  if:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 1.5L22.5 12 12 22.5 1.5 12z" fill="currentColor"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.2" fill="#fff"/></svg>`};
ICON.whileB=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M17.7 6.3A8 8 0 1 0 20 12h-2.6a5.4 5.4 0 1 1-1.6-3.8L13 11h7V4z" fill="currentColor"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/></svg>`;
ICON.setvar=txtIcon("=");
ICON.incvar=txtIcon("+1");
ICON.decvar=txtIcon("−1");
ICON.wait=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 2.5h12v2h-1.5c0 3.2-1.8 5.4-3.6 7.5 1.8 2.1 3.6 4.3 3.6 7.5H18v2H6v-2h1.5c0-3.2 1.8-5.4 3.6-7.5C9.3 9.9 7.5 7.7 7.5 4.5H6z" fill="currentColor"/></svg>`;
const KEYCOL={a:{name:"gele",key:"#ffc93c",door:"#e8a317"},c:{name:"blauwe",key:"#5b9dff",door:"#2f62d9"}};
const keySVG=k=>`<svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><circle cx="5" cy="7" r="4" fill="${KEYCOL[k].key}" stroke="#1d2b3a" stroke-width="1.6"/><path d="M9 5.6h11v2.8h-2v2.6h-2.4V8.4H9z" fill="${KEYCOL[k].key}" stroke="#1d2b3a" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const COLORS=["#ff6b57","#ffc93c","#3d7bff","#2bb673","#e84fa0","#8b5cf6"];
const CNAMES=["rood","geel","blauw","groen","roze","paars"];
const MAXSTEPS=400;
const CONTAINERS=["loop","until","if","whileB"];
const SENSE={free:"vrij is",nfree:"niet vrij is",star:"een ster ligt",nstar:"geen ster ligt",zero:"de teller 0 is",nzero:"de teller niet 0 is"};
const isVar=s=>s==="zero"||s==="nzero";
const clauseText=(dir,s="free")=>isVar(s)?SENSE[s]:`${LABEL[dir]} ${SENSE[s]}`;
const condText=(dir,s,join,c2)=>clauseText(dir,s)+(join?` ${join} ${clauseText(c2.dir,c2.s)}`:"");

/* ---------- uitdagingen van de dag ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0}
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const TODAY=(()=>{try{const q=new URLSearchParams(location.search).get("dag");if(q&&/^\d{4}-\d\d-\d\d$/.test(q))return q}catch(e){}return ymd(new Date())})();
const OPP={up:"down",down:"up",left:"right",right:"left"};
const perp=d=>d==="up"||d==="down"?["left","right"]:["up","down"];
function countSpec(spec){return spec.reduce((a,it)=>a+1+(typeof it==="string"||"setvar" in it?0:countSpec(it.body||it.until||[])+countSpec(it.then||[])+countSpec(it.else||[])),0)}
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
const howtoOf=(spec,fn)=>{const s=(fn&&fn.length?`toverblok: ${describe(fn)}. Programma: `:"")+describe(spec);return s.charAt(0).toUpperCase()+s.slice(1)+"."};
function simSpec(spec,face){
  const st={x:0,y:0,d:DIR_ORDER.indexOf(face),v:0,cells:[[0,0]],corners:[],last:null,ok:true,seen:new Set(["0,0"])};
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
    let prev=null;const spec=[];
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
  const ks=[1,2,3,4].sort(()=>r()-.5).slice(0,3);
  if(r()<.5)return{spec:[{w:"right",body:["right"]},{loop:"stars",body:["down"]},"right"],maps:ks.map(starRow),flags:{whileB:true,loop:true,src:["stars"]},
    hint:"Tel de sterren onderweg. Hoe vaak moet Bliep daarna omlaag?"};
  return{spec:[{w:"down",body:["down"]},{loop:"stars",body:["right","right"]},"down"],maps:ks.map(starCol),flags:{whileB:true,loop:true,src:["stars"]},
    hint:"Tel de sterren onderweg. Daarna moet Bliep twee keer zoveel stappen naar rechts."};
}
const DAILY_NAMES={e:["Ochtendrondje","Zonnig pad","Sprintje","Wandeling","Opwarmertje"],m:["Trappenhuis","Kronkelpad","Ritme","Dansje","Patroonjacht"],h:["Breinbreker","Denknoot","Superbord","Kopzorg","Meesterbrein"]};
const DIFF={e:"Makkelijk",m:"Gemiddeld",h:"Moeilijk"};
const dailyFor=day=>[["e",genEasy],["m",genMedium],["h",genHard]].map(([d,gen])=>{
  const r=mulberry32(hashStr("bliep-"+day+"-"+d)),g=gen(r),names=DAILY_NAMES[d];
  return Object.assign({id:`daily-${day}-${d}`,daily:d,w:"dag",name:names[Math.floor(r()*names.length)],best:countSpec(g.spec),
    hint:`Uitdaging van vandaag (${DIFF[d].toLowerCase()}): ${g.hint}`,howto:howtoOf(g.spec),sol:g.spec,maps:g.maps},g.flags);
});
const DAILY=dailyFor(TODAY);
const FIRST_DAILY=LEVELS.length;
LEVELS.push(...DAILY);
NUDGE.dag="Bekijk het bord goed. Welke stappen komen terug, en welke blokken heb je?";
function streak(){
  const days=new Set(Object.keys(progress).filter(k=>k.startsWith("daily-")).map(k=>k.slice(6,16)));
  const d=new Date(TODAY+"T12:00:00");if(!days.has(ymd(d)))d.setDate(d.getDate()-1);
  let n=0;while(days.has(ymd(d))){n++;d.setDate(d.getDate()-1)}
  return n;
}

let progress={};
try{progress=JSON.parse(localStorage.getItem("bliep-v1")||"{}")||{}}catch(e){progress={}}
const save=()=>{try{localStorage.setItem("bliep-v1",JSON.stringify(progress))}catch(e){}};

let exampleIdx=0,mode="level",li=0,target=null,uid=1,running=false,runId=0,fast=false,soundOn=true,hintStep=0;
try{soundOn=localStorage.getItem("bliep-geluid")!=="0"}catch(e){}
let maps=[],bi=0,status=[],probe=false,crashId=null,lastBump=null;
const programs={draw:[]},fns={draw:[]};
LEVELS.forEach((_,i)=>{programs[i]=[];fns[i]=[]});
const firstRegularOpen=()=>{const i=LEVELS.findIndex(L=>!L.daily&&!progress[L.id]);return i<0?FIRST_DAILY-1:i};
li=firstRegularOpen();

const cur=()=>mode==="draw"?programs.draw:programs[li];
const curFn=()=>mode==="draw"?fns.draw:fns[li];
const level=()=>LEVELS[li];
const rel=()=>mode==="level"&&!!level().turn;
const hasFn=()=>mode==="draw"||!!level().func;
const noElse=()=>mode==="level"&&!!level().noElse;
let allOpen=false;
try{allOpen=localStorage.getItem("bliep-alles")==="1"}catch(e){}
const unlocked=i=>allOpen||i===0||!!LEVELS[i].daily||!!progress[LEVELS[i-1].id]||!!progress[LEVELS[i].id];

/* ---------- geluid ---------- */
let actx=null;
function beep(f,d=.08,type="square",vol=.04,delay=0){
  if(!soundOn)return;
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    const t=actx.currentTime+delay,o=actx.createOscillator(),g=actx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g).connect(actx.destination);o.start(t);o.stop(t+d+.03);
  }catch(e){}
}

/* ---------- wereld ---------- */
let world;
function parse(rows){
  const H=rows.length,W=rows[0].length,rocks=new Set(),stars=[],doors=new Map(),keyItems=new Map(),gates=new Map(),buttons=new Set(),bdoors=new Set(),starts=[[0,0]],goals=[];
  rows.forEach((r,y)=>[...r].forEach((c,x)=>{
    const k=x+","+y;
    if(c==="R"||c==="r")starts[c==="R"?0:1]=[x,y];else if(c==="B"||c==="b")goals[c==="B"?0:1]=[x,y];else if(c==="*")stars.push(k);else if(c==="#")rocks.add(k);
    else if(c==="K")buttons.add(k);else if(c==="D")bdoors.add(k);
    else if(c==="a"||c==="c")keyItems.set(k,c);else if(c==="A"||c==="C")doors.set(k,c.toLowerCase());
    else if(c==="G"||c==="O")gates.set(k,c==="G"?"en":"of");
  }));
  return{W,H,start:starts[0],goal:goals[0]||null,starts,goals,stars,rocks,doors,keyItems,gates,buttons,bdoors};
}
function resetWorld(){
  const base=mode==="draw"?{W:11,H:11,start:[5,5],goal:null,starts:[[5,5]],goals:[],stars:[],rocks:new Set(),doors:new Map(),keyItems:new Map(),gates:new Map(),buttons:new Set(),bdoors:new Set()}:parse(maps[bi]);
  const d=DIR_ORDER.indexOf(mode==="level"&&level().face||"right");
  world=Object.assign(base,{x:base.start[0],y:base.start[1],rx:base.start[0],ry:base.start[1],dir:d,face:DIRS[DIR_ORDER[d]],
    got:new Set(),trail:[],color:0,bump:0,bdir:[0,0],jump:0,sad:0,keys:{a:0,c:0},v:0,hasKeys:base.doors.size>0||base.keyItems.size>0||base.gates.size>0,pressed:false,ai:0,bots:null,fill:base.stars.length?0:1});
  if(base.starts.length>1)world.bots=base.starts.map(([x,y])=>({x,y,rx:x,ry:y,dir:d,face:DIRS[DIR_ORDER[d]],bump:0,bdir:[0,0],jump:0,sad:0}));
  sizeBoard();renderHud();
}
function usesVar(){const s=JSON.stringify([cur(),curFn()]);return s.includes('"var"')||s.includes("setvar")||s.includes("incvar")}
function renderHud(){
  const el=$("#hud");if(!world)return;
  const L=mode==="level"?level():null,parts=[];
  if(world.hasKeys){
    const held=["a","c"].flatMap(k=>Array(world.keys[k]).fill(k));
    parts.push(`<span>Sleutels: ${held.length?held.map(keySVG).join(""):"geen"}</span>`);
  }
  if(L&&L.src&&L.src.includes("stars"))parts.push(`<span>★ sterren: ${world.got.size}</span>`);
  if((L&&L.vars)||(mode==="draw"&&usesVar()))parts.push(`<span>Teller: ${world.v}</span>`);
  el.hidden=!parts.length;el.innerHTML=parts.join("");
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
const gateOpen=g=>g==="en"?world.keys.a>0&&world.keys.c>0:world.keys.a>0||world.keys.c>0;
function starAt(dir){
  const[dx,dy]=DIRS[resolveDir(dir)],k=(world.x+dx)+","+(world.y+dy);
  return world.stars.includes(k)&&!world.got.has(k);
}
function sense(dir,s="free"){
  const v=isVar(s)?world.v===0:s==="free"||s==="nfree"?free(dir):starAt(dir);
  return s[0]==="n"?!v:v;
}
function test(n){
  const a=sense(n.dir,n.s);
  if(!n.join)return a;
  const b=sense(n.c2.dir,n.c2.s);
  return n.join==="en"?a&&b:a||b;
}
const BOT_KEYS=["x","y","rx","ry","dir","face","bump","bdir","jump","sad"];
function swapTo(i){
  if(!world.bots||world.ai===i)return;
  BOT_KEYS.forEach(k=>{world.bots[world.ai][k]=world[k];world[k]=world.bots[i][k]});world.ai=i;
}
const botAt=i=>i===world.ai?world:world.bots[i];
const onGoal=i=>{const g=world.goals[i],b=botAt(i);return!!g&&b.x===g[0]&&b.y===g[1]};
const atGoal=()=>onGoal(world.ai);
const isWin=()=>(world.bots?world.bots.every((_,i)=>onGoal(i)):atGoal())&&world.got.size===world.stars.length;
const otherBot=(x,y)=>!!world.bots&&world.bots.some((_,i)=>i!==world.ai&&botAt(i).x===x&&botAt(i).y===y);

/* ---------- bord tekenen ---------- */
const cv=$("#board"),ctx=cv.getContext("2d");let cell=60,dpr=1;
function sizeBoard(){
  if(!world)return;
  const wrapW=$("#boardWrap").clientWidth||480;
  const maxH=Math.min(window.innerHeight*.62,520);
  cell=Math.max(24,Math.floor(Math.min(wrapW/world.W,maxH/world.H,96)));
  dpr=window.devicePixelRatio||1;
  cv.width=world.W*cell*dpr;cv.height=world.H*cell*dpr;
  cv.style.width=world.W*cell+"px";cv.style.height=world.H*cell+"px";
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
  ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,s*.045);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(cx,cy-h/2);ctx.lineTo(cx,cy-h/2-s*.15);ctx.stroke();
  const bob=Math.sin(t/260)*s*.02;
  ctx.fillStyle=mode==="draw"?COLORS[world.color]:world.ai===1?"#3d7bff":"#ff6b57";ctx.beginPath();ctx.arc(cx,cy-h/2-s*.19+bob,s*.075,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle="#1d2b3a";rr(cx-w*.42,cy+h*.38,w*.26,s*.1,s*.04);ctx.fill();rr(cx+w*.16,cy+h*.38,w*.26,s*.1,s*.04);ctx.fill();
  ctx.fillStyle="#f2f5f7";rr(cx-w/2,cy-h/2,w,h,s*.15);ctx.fill();ctx.stroke();
  ctx.fillStyle="#173a4a";rr(cx-w*.36,cy-h*.33,w*.72,h*.56,s*.09);ctx.fill();
  const ex=f[0]*s*.055,ey=f[1]*s*.04,blink=(t%3600)<130;
  ctx.fillStyle="#ffc93c";ctx.strokeStyle="#ffc93c";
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
  const c=cell,W=world.W,H=world.H;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W*c,H*c);
  if(mode==="level"){
    ctx.fillStyle="#0c1820";rr(0,0,W*c,H*c,16);ctx.fill();
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){ctx.fillStyle=(x+y)%2?"#2f6574":"#285a69";rr(x*c+2,y*c+2,c-4,c-4,c*.16);ctx.fill()}
  }else{
    ctx.fillStyle="#fffdf6";rr(0,0,W*c,H*c,16);ctx.fill();
    ctx.fillStyle="#d9d3c3";
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){ctx.beginPath();ctx.arc(x*c+c/2,y*c+c/2,Math.max(1.5,c*.04),0,Math.PI*2);ctx.fill()}
  }
  const k=.2;world.rx+=(world.x-world.rx)*k;world.ry+=(world.y-world.ry)*k;
  if(world.trail.length){
    ctx.lineCap="round";ctx.lineWidth=c*.24;
    world.trail.forEach((s,i)=>{
      const last=i===world.trail.length-1;
      ctx.strokeStyle=s.c;ctx.beginPath();ctx.moveTo(s.x1*c+c/2,s.y1*c+c/2);
      ctx.lineTo((last?world.rx:s.x2)*c+c/2,(last?world.ry:s.y2)*c+c/2);ctx.stroke();
    });
  }
  world.buttons.forEach(k2=>{
    const[x,y]=k2.split(",").map(Number),cx=x*c+c/2,cy=y*c+c/2;
    ctx.fillStyle="#1d2b3a";ctx.beginPath();ctx.arc(cx,cy,c*.3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=world.pressed?"#2bb673":"#ff6b57";ctx.beginPath();ctx.arc(cx,cy-(world.pressed?0:c*.04),c*.22,0,Math.PI*2);ctx.fill();
  });
  world.bdoors.forEach(k2=>{
    const[x,y]=k2.split(",").map(Number),X=x*c,Y=y*c;
    ctx.globalAlpha=world.pressed?.3:1;ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.05);
    for(let i=0;i<4;i++){const bx=X+c*(.2+i*.2);ctx.fillStyle=world.pressed?"#2bb673":"#ff6b57";rr(bx-c*.05,Y+c*.1,c*.1,c*.8,c*.04);ctx.fill();ctx.stroke()}
    ctx.globalAlpha=1;
  });
  const need=world.stars.length,want=need?world.got.size/need:1;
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
    if(world.got.has(k2))return;
    const[x,y]=k2.split(",").map(Number);
    starPath(x*c+c/2,y*c+c/2,c*.3,Math.sin(t/700+x+y)*.25);
    ctx.fillStyle="#ffc93c";ctx.fill();ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.035);ctx.lineJoin="round";ctx.stroke();
  });
  world.doors.forEach((col,k2)=>{
    const[x,y]=k2.split(",").map(Number),X=x*c,Y=y*c;
    ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.04);
    ctx.fillStyle=KEYCOL[col].door;rr(X+c*.14,Y+c*.08,c*.72,c*.84,c*.14);ctx.fill();ctx.stroke();
    ctx.strokeStyle="rgba(29,43,58,.35)";ctx.lineWidth=Math.max(1,c*.025);
    ctx.beginPath();ctx.moveTo(X+c*.38,Y+c*.14);ctx.lineTo(X+c*.38,Y+c*.88);ctx.moveTo(X+c*.62,Y+c*.14);ctx.lineTo(X+c*.62,Y+c*.88);ctx.stroke();
    ctx.fillStyle="#1d2b3a";ctx.beginPath();ctx.arc(X+c*.5,Y+c*.46,c*.07,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(X+c*.46,Y+c*.48);ctx.lineTo(X+c*.54,Y+c*.48);ctx.lineTo(X+c*.57,Y+c*.64);ctx.lineTo(X+c*.43,Y+c*.64);ctx.closePath();ctx.fill();
  });
  world.gates.forEach((g,k2)=>{
    const[x,y]=k2.split(",").map(Number),X=x*c,Y=y*c,open=gateOpen(g);
    ctx.globalAlpha=open?.45:1;ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.04);
    ctx.fillStyle=KEYCOL.a.door;rr(X+c*.14,Y+c*.08,c*.36,c*.84,c*.1);ctx.fill();
    ctx.fillStyle=KEYCOL.c.door;rr(X+c*.5,Y+c*.08,c*.36,c*.84,c*.1);ctx.fill();
    rr(X+c*.14,Y+c*.08,c*.72,c*.84,c*.14);ctx.stroke();
    ctx.fillStyle="#fff";rr(X+c*.2,Y+c*.36,c*.6,c*.28,c*.08);ctx.fill();ctx.stroke();
    ctx.fillStyle="#1d2b3a";ctx.font=`800 ${Math.round(c*.2)}px Nunito,sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(g.toUpperCase(),X+c*.5,Y+c*.51);ctx.globalAlpha=1;
  });
  world.keyItems.forEach((col,k2)=>{
    const[x,y]=k2.split(",").map(Number),cx=x*c+c/2,cy=y*c+c/2+Math.sin(t/400+x)*c*.03;
    ctx.save();ctx.translate(cx,cy);ctx.rotate(-.5);
    ctx.fillStyle=KEYCOL[col].key;ctx.strokeStyle="#1d2b3a";ctx.lineWidth=Math.max(2,c*.035);ctx.lineJoin="round";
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
    if(world.bump>0){const b=Math.sin(world.bump*Math.PI)*c*.28;ox=world.bdir[0]*b;oy=world.bdir[1]*b;world.bump=Math.max(0,world.bump-.07)}
    if(world.jump>0){oy-=Math.abs(Math.sin(world.jump*Math.PI*3))*c*.22;world.jump=Math.max(0,world.jump-.012)}
    if(world.sad>0)world.sad=Math.max(0,world.sad-.006);
    drawRobot(world.rx*c+c/2+ox,world.ry*c+c/2+oy,c*(mode==="draw"?.86:rel()?.74:.9),t);
  };
  if(world.bots){
    const keep=world.ai;
    world.bots.forEach((_,i)=>{if(i===keep)return;swapTo(i);world.rx+=(world.x-world.rx)*k;world.ry+=(world.y-world.ry)*k;paint()});
    swapTo(keep);
  }
  paint();
}

function frame(t){if(document.body.classList.contains("playing"))draw(t);requestAnimationFrame(frame)}

/* ---------- programma ---------- */
function count(nodes){return nodes.reduce((a,n)=>a+1+(n.body?count(n.body):0)+(n.els&&!noElse()?count(n.els):0),0)}
const total=()=>count(cur())+(hasFn()?count(curFn()):0);
function find(nodes,id){
  for(let i=0;i<nodes.length;i++){
    const n=nodes[i];if(n.id===id)return{node:n,list:nodes,i};
    for(const key of["body","els"])if(n[key]){const r=find(n[key],id);if(r)return r}
  }
  return null;
}
const findAny=id=>find(cur(),id)||find(curFn(),id);
function getList(t){
  if(t===null||t==="")return cur();
  if(t==="fn")return curFn();
  const r=findAny(parseInt(t,10));
  if(!r){target=null;return cur()}
  return t.endsWith("e")?r.node.els:r.node.body;
}
const inFn=t=>t==="fn"||(t!==null&&t!==""&&!!find(curFn(),parseInt(t,10)));
const hasFunc=n=>n.type==="func"||(n.body||[]).some(hasFunc)||(n.els||[]).some(hasFunc);
function validTarget(){if(target!==null&&target!=="fn"&&!findAny(parseInt(target,10)))target=null}
function edited(){runId++;crashId=null;if(!running){status=[];renderBoards();resetWorld()}renderProgram()}
function lookFirst(){
  if(!probe||mode!=="level")return false;
  say("Eerst speuren! Druk op Start en kijk waar Bliep misloopt. Daarna mag je repareren.","bad");
  const b=$("#run");b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");b.addEventListener("animationend",()=>b.classList.remove("shake"),{once:true});beep(260,.08,"triangle",.04);
  return true;
}
function lastColor(nodes){let c=-1;(function w(ns){ns.forEach(n=>{if(n.type==="color")c=n.c;if(n.body)w(n.body);if(n.els)w(n.els)})})(nodes);return c}
function makeNode(type){
  const node={id:uid++,type};
  if(type==="loop"){node.n=3;node.body=[]}
  if(type==="until")node.body=[];
  if(type==="if"||type==="whileB"){node.dir=rel()?"fwd":"right";node.s="free";node.body=[];if(type==="if")node.els=[]}
  if(type==="loop")node.src="num";
  if(type==="setvar")node.v=1;
  if(type==="color")node.c=(Math.max(lastColor(cur()),lastColor(curFn()))+1)%COLORS.length;
  return node;
}
function fromSpec(spec){
  return spec.map(it=>{
    const id=uid++;
    if(typeof it==="string")return{id,type:it};
    if("setvar" in it)return{id,type:"setvar",v:it.setvar};
    if("loop" in it)return{id,type:"loop",n:typeof it.loop==="number"?it.loop:3,src:typeof it.loop==="number"?"num":it.loop,body:fromSpec(it.body)};
    if(it.until)return{id,type:"until",body:fromSpec(it.until)};
    const c={dir:it.if||it.w,s:it.s||"free",join:it.join||null,c2:it.c2?{dir:it.c2.dir,s:it.c2.s||"free"}:null};
    if(it.if)return{id,type:"if",...c,body:fromSpec(it.then),els:fromSpec(it.else||[])};
    return{id,type:"whileB",...c,body:fromSpec(it.body)};
  });
}
function tokens(nodes){
  const out=[];
  (function w(ns){ns.forEach(n=>{
    const c=n.dir?`:${n.dir}:${n.s||"free"}:${n.join||""}:${n.c2?n.c2.dir+n.c2.s:""}`:"";
    out.push(n.type==="loop"?`loop:${n.src||"num"}:${n.n}`:n.type==="setvar"?`setvar:${n.v}`:n.type==="color"?`color:${n.c}`:n.type+c);
    if(n.body){w(n.body);if(n.els){out.push("|");w(n.els)}out.push("]")}
  })})(nodes);
  return out;
}
function distance(a,b){
  let row=b.map((_,j)=>j+1);row.unshift(0);
  a.forEach((x,i)=>{const nx=[i+1];b.forEach((y,j)=>nx.push(Math.min(row[j+1]+1,nx[j]+1,row[j]+(x===y?0:1))));row=nx});
  return row[b.length];
}
function changesFor(L,prog,fn){return distance(tokens(fromSpec(L.start)),tokens(prog))+distance(tokens(fromSpec(L.startFn||[])),tokens(fn))}
const fixCache=new Map(),fixBest=L=>{if(!fixCache.has(L))fixCache.set(L,changesFor(L,fromSpec(L.sol),fromSpec(L.fnSol||[])));return fixCache.get(L)};
const fixScore=(L,c)=>c<=fixBest(L)?3:c<=fixBest(L)+2?2:1;
function loadStart(i){
  const L=LEVELS[i];
  programs[i]=fromSpec(L.start||[]);fns[i]=fromSpec(L.startFn||[]);
}
function noSelfFunc(){say("Een toverblok kan zichzelf niet gebruiken. Zet het in ‘Mijn programma’.","bad");beep(180,.15,"sawtooth")}
function addBlock(type,key=target,index=null){
  if(running||lookFirst())return;
  if(type==="func"&&inFn(key)){noSelfFunc();return}
  const node=makeNode(type),list=getList(key);
  if(index===null)list.push(node);else list.splice(index,0,node);
  if(CONTAINERS.includes(type))target=String(node.id);
  beep(CONTAINERS.includes(type)?440:660,.05,"triangle",.05);
  edited();
}
function paletteTypes(){
  if(mode==="draw")return["up","down","left","right","loop","color","func","setvar","incvar"];
  return typesOf(level());
}
function typesOf(L){
  const t=L.turn?["fwd","turnL","turnR"]:["up","down","left","right"];
  if(L.loop)t.push("loop");if(L.func)t.push("func");if(L.until)t.push("until");if(L.whileB)t.push("whileB");if(L.cond)t.push("if");
  if(L.vars)t.push("setvar","incvar");if(L.dec)t.push("decvar");if(L.wait)t.push("wait");
  return t;
}
const srcOptions=()=>mode==="draw"?["num","var"]:["num",...(level().src||[])];
const senseOptions=()=>sensesOf(mode==="level"?level():{});
function sensesOf(L){
  return["free",...(L.logic?["nfree"]:[]),...(L.star?["star"]:[]),...(L.logic&&L.star?["nstar"]:[]),...(L.count?["zero","nzero"]:[])];
}
function featuresOf(L){
  return[...typesOf(L).map(t=>"b:"+t),...sensesOf(L).slice(1).map(x=>"s:"+x),...(L.src||[]).map(x=>"l:"+x),...(L.logic?["j:join"]:[])];
}
function cardOf(f){
  const[k,v]=f.split(":"),blk=(t,icon,txt)=>({name:txt,html:`<span class="blk t-${t}">${icon}${txt}</span>`});
  if(k==="b")return blk(v,ICON[v],LABEL[v]);
  if(k==="s")return blk("if",ICON.if,"als … "+SENSE[v]);
  if(k==="l")return blk("loop",ICON.loop,v==="stars"?"herhaal ★ keer":"herhaal teller keer");
  return blk("if",ICON.if,"en / of");
}
function newFeatures(i){
  const L=LEVELS[i];if(!L||L.daily||!i)return[];
  const seen=new Set(LEVELS.slice(0,i).filter(x=>!x.daily).flatMap(featuresOf));
  return featuresOf(L).filter(f=>!seen.has(f));
}
const newBlocks=i=>newFeatures(i).map(cardOf);
const cycle=(arr,v)=>arr[(arr.indexOf(v)+1)%arr.length];
function clauseHTML(id,dir,s,k){
  const opts=senseOptions(),sv=s||"free";
  const sb=opts.length>1?`<button class="sensebtn" data-act="sense${k}" data-id="${id}" title="Klik om te wisselen">${SENSE[sv]}</button>`:SENSE[sv];
  return(isVar(sv)?"":`<button class="dirbtn" data-act="dir${k}" data-id="${id}" title="Klik voor een andere richting">${ICON[dir]}${LABEL[dir]}</button>`)+sb;
}
function condHTML(n){
  let h=clauseHTML(n.id,n.dir,n.s,"");
  if(mode==="level"&&level().logic){
    if(n.join)h+=`<button class="joinbtn" data-act="join" data-id="${n.id}" title="Klik voor en / of / weg">${n.join}</button>${clauseHTML(n.id,n.c2.dir,n.c2.s,"2")}`;
    else h+=`<button class="joinbtn add" data-act="join" data-id="${n.id}" title="Voeg ‘en’ of ‘of’ toe">+ en/of</button>`;
  }
  return h;
}
function renderPalette(){
  const open=senseOptions().length>1,lab=t=>open&&t==="if"?"als …":open&&t==="whileB"?"zolang …":LABEL[t];
  $("#palette").innerHTML=paletteTypes().map(t=>`<button class="blk t-${t}" data-type="${t}">${ICON[t]}${lab(t)}</button>`).join("");
}
function bodyHTML(list,key,emptyText){
  return `<div class="loop-body${target===key?" active":""}" data-target="${key}">${list.map(nodeHTML).join("")||`<div class="empty">${target===key?"Kies nu een blok!":emptyText}</div>`}</div>`;
}
function nodeHTML(n){const h=nodeInner(n);return n.id===crashId?h.replace(/^<div class="(chip|loop)/,'<div class="$1 crash'):h}
function nodeInner(n){
  const x=`<button class="x" data-act="del" data-id="${n.id}" aria-label="Verwijder">×</button>`;
  if(n.type==="loop"){
    const src=n.src||"num",opts=srcOptions();
    const amount=src==="num"?`<button class="step" data-act="minus" data-id="${n.id}" aria-label="Minder keer">−</button><span class="num">${n.n}</span>
      <button class="step" data-act="plus" data-id="${n.id}" aria-label="Meer keer">+</button>`
      :`<span class="badge">${src==="stars"?"★ sterren":"teller"}</span>`;
    const sw=opts.length>1?`<button class="step" data-act="src" data-id="${n.id}" title="Wissel tussen getal, sterren en teller" aria-label="Wissel getal">⇄</button>`:"";
    return `<div class="loop" data-id="${n.id}"><div class="loop-head">${ICON.loop}herhaal ${amount}${sw}keer${x}</div>
      ${bodyHTML(n.body,String(n.id),"Leeg. Klik hier en kies een blok.")}</div>`;
  }
  if(n.type==="whileB")return `<div class="loop k-while" data-id="${n.id}"><div class="loop-head">${ICON.whileB}zolang
      ${condHTML(n)}${x}</div>
      ${bodyHTML(n.body,String(n.id),"Leeg. Klik hier en kies een blok.")}</div>`;
  if(n.type==="setvar")return `<div class="chip t-setvar" data-id="${n.id}">${ICON.setvar}zet teller op
      <button class="step" data-act="minus" data-id="${n.id}" aria-label="Lager">−</button><span class="num">${n.v}</span>
      <button class="step" data-act="plus" data-id="${n.id}" aria-label="Hoger">+</button>${x}</div>`;
  if(n.type==="until")return `<div class="loop k-until" data-id="${n.id}"><div class="loop-head">${ICON.until}herhaal tot de batterij${x}</div>
      ${bodyHTML(n.body,String(n.id),"Leeg. Klik hier en kies een blok.")}</div>`;
  if(n.type==="if")return `<div class="loop k-if" data-id="${n.id}"><div class="loop-head">${ICON.if}als
      ${condHTML(n)}${x}</div>
      ${bodyHTML(n.body,String(n.id),"Wat doet Bliep dan? Klik hier.")}
      ${noElse()?"":`<div class="else-label">anders</div>
      ${bodyHTML(n.els,n.id+"e","Wat doet Bliep anders? Klik hier.")}`}</div>`;
  if(n.type==="color"){
    const light=n.c===1?" light":"";
    return `<div class="chip t-color${light}" data-id="${n.id}" style="--c:${COLORS[n.c]}">${ICON.color}<span class="lbl" data-act="cycle" data-id="${n.id}" title="Klik voor een andere kleur">${CNAMES[n.c]}</span>${x}</div>`;
  }
  return `<div class="chip t-${n.type}" data-id="${n.id}">${ICON[n.type]}${LABEL[n.type]}${x}</div>`;
}
function renderProgram(){
  validTarget();
  const p=cur(),el=$("#program");
  el.classList.toggle("active",target===null);
  el.innerHTML=p.length?p.map(nodeHTML).join(""):`<div class="empty">Nog leeg. Klik of sleep een blok hierheen.</div>`;
  const fw=$("#fnwrap");fw.hidden=!hasFn();
  if(hasFn()){
    const f=curFn(),fe=$("#fnprog");
    fe.classList.toggle("active",target==="fn");
    fe.innerHTML=f.length?f.map(nodeHTML).join(""):`<div class="empty">${target==="fn"?"Kies nu de blokken voor je toverblok!":"Klik hier om je toverblok te bouwen."}</div>`;
  }
  const n=total(),L=mode==="level"?level():null,fix=L&&L.start;
  if(fix){const c=changesFor(L,cur(),curFn());$("#count").textContent=c?`🔧 ${c} veranderd`:"🔧 nog niets veranderd"}
  else $("#count").textContent=`${n} ${n===1?"blok":"blokken"}`;
  const cs=$("#case");cs.hidden=!fix;
  if(fix)cs.innerHTML=probe?`<b>Speurneus-klus: dit programma is kapot!</b> Niet opnieuw bouwen. Druk eerst op <b>Start</b> en kijk waar Bliep misloopt.`
    :crashId!==null?`<b>Spoor gevonden!</b> Het blok met de rode rand was aan de beurt toen het misging. Zit de fout daar, of net ervoor?`
    :`<b>Repareer het programma.</b> Hoe minder blokken je verandert, hoe meer sterren.`;
  $("#palette").classList.toggle("locked",!!fix&&probe);
  $("#run").classList.toggle("nudge",!!fix&&probe&&!running);
  $("#clear").setAttribute("aria-label",fix?"Kapot programma terugzetten":"Alles wissen");$("#clear").classList.toggle("reset",!!fix);
}
$("#palette").addEventListener("click",e=>{const b=e.target.closest("[data-type]");if(b)addBlock(b.dataset.type)});
$("#progcard").addEventListener("click",e=>{
  if(running)return;
  const a=e.target.closest("[data-act]");
  if(a&&lookFirst())return;
  if(a){
    const r=findAny(+a.dataset.id);if(!r)return;
    const act=a.dataset.act,n=r.node;
    if(act==="del"){r.list.splice(r.i,1);validTarget();beep(220,.06,"triangle")}
    if(act==="plus"){if(n.type==="setvar")n.v=Math.min(10,n.v+1);else n.n=Math.min(10,n.n+1);beep(560,.04,"triangle")}
    if(act==="minus"){if(n.type==="setvar")n.v=Math.max(0,n.v-1);else n.n=Math.max(2,n.n-1);beep(500,.04,"triangle")}
    if(act==="src"){const o=srcOptions();n.src=o[(o.indexOf(n.src||"num")+1)%o.length];beep(650,.04,"triangle")}
    if(act==="cycle"){n.c=(n.c+1)%COLORS.length;beep(700,.04,"triangle")}
    const order=REL_ORDER.includes(n.dir)?REL_ORDER:DIR_ORDER;
    if(act==="dir"){n.dir=cycle(order,n.dir);beep(600,.04,"triangle")}
    if(act==="dir2"){n.c2.dir=cycle(order,n.c2.dir);beep(600,.04,"triangle")}
    if(act==="sense"){n.s=cycle(senseOptions(),n.s||"free");beep(640,.04,"triangle")}
    if(act==="sense2"){n.c2.s=cycle(senseOptions(),n.c2.s);beep(640,.04,"triangle")}
    if(act==="join"){
      n.join=n.join===null||n.join===undefined?"en":n.join==="en"?"of":null;
      if(n.join&&!n.c2)n.c2={dir:n.dir,s:"free"};
      if(!n.join)n.c2=null;
      beep(n.join?680:300,.05,"triangle");
    }
    edited();return;
  }
  if(e.target.closest(".loop-head"))return;
  const box=e.target.closest("[data-target]");if(!box)return;
  target=box.dataset.target||null;renderProgram();
});
$("#undo").addEventListener("click",()=>{
  if(running||lookFirst())return;
  const list=getList(target);
  if(list.length){list.pop();validTarget()}
  else if(target!==null&&target!=="fn"){const r=findAny(parseInt(target,10));if(r)r.list.splice(r.i,1);target=null}
  else return;
  beep(220,.06,"triangle");edited();
});
$("#clear").addEventListener("click",()=>{
  if(running)return;
  if(mode==="level"&&level().start){loadStart(li);target=null;edited();say("Het kapotte programma staat er weer. Je hoeft niets opnieuw te bouwen: zoek het foutje en verander alleen dat.");return}
  cur().length=0;curFn().length=0;target=null;edited();say(mode==="draw"?"Leeg tekenblad. Wat ga je maken?":level().hint);
});

/* ---------- slepen ---------- */
let drag=null,suppressClick=false;
const dropline=$("#dropline");
document.addEventListener("pointerdown",e=>{
  if(running||(e.button!==undefined&&e.button!==0))return;
  if(e.target.closest("[data-act],.x,.step,.dirbtn")||probe)return;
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
          if(hasFunc(r.node)&&inFn(key))noSelfFunc();
          else{r.list.splice(r.i,1);getList(key).splice(index,0,r.node);beep(620,.05,"triangle",.04);edited()}
        }
      }
    }
  }
  drag=null;
});
document.addEventListener("pointercancel",()=>{if(drag&&drag.started)endDrag();drag=null});
document.addEventListener("click",e=>{if(suppressClick){e.stopPropagation();e.preventDefault();suppressClick=false}},true);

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
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const elFor=id=>document.querySelector(`.chip[data-id="${id}"],.loop[data-id="${id}"]`);
function mark(st){
  document.querySelectorAll(".run").forEach(e=>e.classList.remove("run"));
  if(!st)return;
  [st.n.id,...st.chain].forEach(id=>{const el=elFor(id);if(el)el.classList.add("run")});
}
function setRunning(on){
  running=on;const b=$("#run");b.querySelector(".lbl").textContent=on?"Stop":"Start";b.classList.toggle("stop",on);
  if(!on)mark(null);
}
function doStep(n){
  if(n.type==="color"){world.color=n.c;beep(880,.05,"triangle");return{ok:true}}
  if(n.type==="setvar"||n.type==="incvar"||n.type==="decvar"){
    world.v=n.type==="setvar"?n.v:n.type==="incvar"?world.v+1:Math.max(0,world.v-1);beep(700+world.v*40,.06,"triangle");renderHud();return{ok:true,turn:true};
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
  if(mode==="draw")world.trail.push({x1:world.x,y1:world.y,x2:nx,y2:ny,c:COLORS[world.color]});
  world.rx=world.x;world.ry=world.y;world.x=nx;world.y=ny;
  if(world.buttons.has(k)&&!world.pressed){world.pressed=true;beep(523,.08,"square",.04);beep(784,.12,"square",.04,.08)}
  if(world.keyItems.has(k)){world.keys[world.keyItems.get(k)]++;world.keyItems.delete(k);beep(1175,.08,"square",.04);beep(1568,.12,"square",.04,.08)}
  else if(world.stars.includes(k)&&!world.got.has(k)){world.got.add(k);beep(988,.07,"square",.04);beep(1319,.1,"square",.04,.07)}
  else if(!door)beep(mode==="draw"?300+world.color*60:392,.04,"triangle",.035);
  renderHud();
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
function* play(){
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
    if(mode==="level"&&isWin())return"win";
  }
  if(mode==="draw")return moves?"win":{msg:"Er gebeurde niets. Is een blok nog leeg?"};
  if(!moves)return{msg:"Er gebeurde niets. Is je toverblok of herhaal-blok nog leeg?"};
  const left=world.stars.length-world.got.size;
  world.sad=1;beep(200,.2,"triangle");
  return{msg:left?`Bliep heeft nog niet alle sterren. Er ${left===1?"ontbreekt nog 1 ster":"ontbreken nog "+left+" sterren"}.`:"Bliep is nog niet bij de batterij. Nog even proberen!"};
}
async function runBoard(my){
  const g=play();lastBump=null;
  for(;;){
    if(my!==runId)return"abort";
    const{value,done}=g.next();
    if(done)return value;
    mark(value.st);if(value.r&&!value.r.ok)lastBump=value.st;
    await sleep(!value.r?(fast?80:200):value.r.turn?(fast?120:300):(fast?170:420));
  }
}
function simulate(i,spec,fnSpec=[],boards=null,lv=null){return headless(i,fromSpec(spec),fromSpec(fnSpec),boards,lv)}
function looseLoop(i,prog,fn,boards,lv=null){
  const loops=[],walk=list=>list.forEach(n=>{if(n.type==="loop"&&(!n.src||n.src==="num"))loops.push(n);["body","els"].forEach(k=>n[k]&&walk(n[k]))});
  walk(prog);walk(fn);
  return loops.some(n=>{n.n--;try{return headless(i,prog,fn,boards,lv).every(r=>r==="win")}finally{n.n++}});
}
function starsFor(i,spec,fnSpec=[],boards=null,lv=null){
  const prog=fromSpec(spec),fn=fromSpec(fnSpec);
  if(headless(i,prog,fn,boards,lv).some(r=>r!=="win"))return 0;
  const L=lv||LEVELS[i],loose=looseLoop(i,prog,fn,boards,lv);
  return L.start?Math.max(1,fixScore(L,changesFor(L,fromSpec(spec),fromSpec(fnSpec)))-(loose?1:0)):scoreFor(L,countSpec(spec)+countSpec(fnSpec),loose);
}
function headless(i,prog,fn,boards=null,lv=null,onStep=null){
  const keep={mode,li,maps,bi,world,p:programs[i],f:fns[i],snd:soundOn,L:LEVELS[i]};
  try{
    mode="level";li=i;if(lv)LEVELS[i]=lv;soundOn=false;programs[i]=prog;fns[i]=fn;
    maps=boards||LEVELS[i].maps||[LEVELS[i].map];
    return maps.map((_,b)=>{
      bi=b;resetWorld();const g=play();
      if(onStep)onStep(null,b);
      for(;;){const{value,done}=g.next();if(done)return value==="win"?"win":value.msg;if(onStep)onStep(value,b)}
    });
  }finally{({mode,li,maps,bi,world}=keep);LEVELS[i]=keep.L;programs[i]=keep.p;fns[i]=keep.f;soundOn=keep.snd;sizeBoard();renderHud()}
}
async function run(){
  if(running){runId++;setRunning(false);renderProgram();say("Gestopt. Pas je programma aan en probeer opnieuw.");return}
  if(!cur().length){say("Je programma is nog leeg. Klik of sleep eerst een paar blokken!","bad");return}
  if(mode==="level"&&level().gen){maps=level().gen();bi=0}
  const first=probe;probe=false;crashId=null;
  status=[];target=null;renderProgram();
  const my=++runId;setRunning(true);
  const n=mode==="draw"?1:maps.length;
  for(let b=0;b<n;b++){
    if(mode==="level"){bi=b;renderBoards()}
    resetWorld();
    say(mode==="draw"?"Bliep tekent…":n>1?`Bord ${b+1} van ${n}…`:"Bliep rijdt…");
    await sleep(280);
    if(my!==runId)return;
    const res=await runBoard(my);
    if(res==="abort")return;
    if(res!=="win"){
      setRunning(false);
      let msg=(n>1?`Bord ${b+1}: `:"")+res.msg;
      if(mode==="level"){
        status[b]="fail";renderBoards();
        crashId=lastBump?lastBump.n.id:null;renderProgram();
        const ce=crashId!==null&&matchMedia("(min-width:861px)").matches&&document.querySelector(".crash");if(ce)ce.scrollIntoView({block:"nearest",behavior:"smooth"});
        if(crashId!==null)msg+=" Het blok met de rode rand was aan de beurt.";
        if(level().start)msg=first?(crashId!==null?"Gevonden! ":"Zie je wat er misgaat? ")+msg+" Nu jij: verander alleen wat fout is.":msg+" Nog niet helemaal gerepareerd.";
      }
      say(msg,"bad");
      return;
    }
    if(mode==="level"){status[b]="ok";renderBoards()}
    if(b<n-1){beep(784,.08,"triangle");beep(988,.1,"triangle",.04,.08);say(`Bord ${b+1} gelukt! Op naar het volgende.`,"good");await sleep(900);if(my!==runId)return}
  }
  setRunning(false);
  if(mode==="draw"){say("Klaar! Mooi gemaakt. Verander iets en kijk wat er gebeurt.","good");beep(660,.08,"triangle");beep(880,.12,"triangle",.04,.09);return}
  win(looseLoop(li,cur(),curFn(),maps));
}
function scoreFor(L,n,loose=false){return Math.max(1,(n<=L.best?3:n<=L.best+Math.max(2,Math.ceil(L.best*.3))?2:1)-(loose?1:0))}
function win(loose){
  const L=level(),n=total(),fix=L.start?changesFor(L,cur(),curFn()):null,old=progress[L.id]||0;
  const score=L.start?Math.max(1,fixScore(L,fix)-(loose?1:0)):scoreFor(L,n,loose);
  progress[L.id]=Math.max(old,score);save();
  world.jump=1;
  say(maps.length>1?"Joepie! Je programma werkt op alle borden!":world.bots?"Joepie! Allebei de Blieps hebben weer stroom!":"Joepie! Bliep heeft weer stroom!","good");
  const my=runId,i=li;
  setTimeout(()=>{if(my===runId&&mode==="level"&&onWin)onWin({L,score,n,i,old,loose,fix,fixBest:L.start?fixBest(L):null})},700);
}
$("#run").addEventListener("click",run);
$("#hint").addEventListener("click",()=>{
  if(mode==="draw"){say("Probeer eens een toverblok dat een vierkantje tekent, en gebruik het een paar keer. Of druk op Voorbeeld.","hint");return}
  const L=level();
  if(hintStep===0&&L.start){
    say(`Je hoeft maar ${fixBest(L)} ${fixBest(L)===1?"ding":"dingen"} te veranderen. Doe alsof jij Bliep bent en volg het programma blok voor blok. Klik nog een keer op Hint als je de oplossing wilt zien.`,"hint");hintStep=1;
  }else if(hintStep===0){
    const base=NUDGE[L.w];
    say(`Met ${L.best} blokken krijg je 3 sterren. ${base} Klik nog een keer op Hint als je de oplossing wilt zien.`,"hint");hintStep=1;
  }else say("Oplossing: "+(L.howto||howtoOf(L.sol,L.fnSol)),"hint");
});
$("#speed").addEventListener("click",()=>{fast=!fast;const b=$("#speed");b.querySelector(".lbl").textContent=fast?"Snel":"Normaal";b.setAttribute("aria-pressed",fast);b.setAttribute("aria-label","Snelheid: "+(fast?"snel":"normaal"))});
const SPEAKER='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>';
function showSound(){document.querySelectorAll("[data-sound]").forEach(b=>{b.innerHTML=SPEAKER+(soundOn?'<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>':'<path d="M3 3l18 18" stroke="var(--paper)" stroke-width="6"/><path d="M3 3l18 18"/>')+"</svg>";b.setAttribute("aria-label",soundOn?"Geluid uit":"Geluid aan");b.setAttribute("aria-pressed",String(!soundOn))})}
function toggleSound(){soundOn=!soundOn;try{localStorage.setItem("bliep-geluid",soundOn?"1":"0")}catch(e){}showSound();if(soundOn)beep(660,.08,"sine",.05)}
document.querySelectorAll("[data-sound]").forEach(b=>b.addEventListener("click",toggleSound));showSound();

/* ---------- borden, levels & modi ---------- */
function say(text,mood){const s=$("#say");s.textContent=text;s.className="say"+(mood?" "+mood:"")}
function renderBoards(){
  const el=$("#boards");
  if(mode!=="level"||maps.length<2){el.hidden=true;return}
  el.hidden=false;
  el.innerHTML=`<span class="lbl">Borden:</span>`+maps.map((_,i)=>{
    const s=status[i]||"";
    return `<button class="bt${i===bi?" cur":""}${s?" "+s:""}" data-b="${i}">Bord ${i+1}${s==="ok"?" ✓":s==="fail"?" ✗":""}</button>`;
  }).join("")+(level().gen?`<span class="note">Bij elke Start nieuwe borden!</span>`:"");
}
$("#boards").addEventListener("click",e=>{const b=e.target.closest("[data-b]");if(b&&!running){bi=+b.dataset.b;renderBoards();resetWorld()}});
const DRAGTIP=" Sleep blokken om ze te verplaatsen of ertussen te zetten.";
function goLevel(i){
  runId++;setRunning(false);li=i;target=null;hintStep=0;crashId=null;
  const L=level();
  if(L.start&&!programs[i].length&&!fns[i].length)loadStart(i);
  probe=!!L.start&&changesFor(L,programs[i],fns[i])===0;
  maps=L.gen?L.gen():(L.maps||[L.map]);bi=0;status=[];
  $("#lvTitle").textContent=L.name;
  $("#lvMeta").innerHTML=(L.start?"Speurneus · ":"")+(L.daily?`Vandaag · ${DIFF[L.daily]}`:`Wereld ${L.w} · level ${i+1}`)+(L.start?` · <b>★★★</b> met ${fixBest(L)} ${fixBest(L)===1?"verandering":"veranderingen"}`:` · <b>★★★</b> met ${L.best} blokken`);
  $("#tip").textContent=(L.tip||(L.loop||L.until||L.cond||L.whileB?"Na een oranje, groen of geel blok gaan nieuwe blokken erin. Klik ergens anders om daar verder te gaan.":"Klik op een blok om het onderaan je programma te zetten."))+DRAGTIP;
  $("#lesOpen").hidden=!lessonsAbout(L).length;
  renderBoards();renderPalette();resetWorld();renderProgram();say(L.hint);
}
function setMode(m){
  runId++;setRunning(false);mode=m;target=null;probe=false;crashId=null;
  $("#example").hidden=m!=="draw";$("#lesOpen").hidden=true;
  if(m==="level"){goLevel(li);return}
  $("#lvTitle").textContent="Tekenblad";$("#lvMeta").textContent="Vrij spelen";
  $("#tip").textContent="Bliep tekent een lijn waar hij rijdt. Met het roze blok kies je een andere kleur. Bouw ook eens een toverblok!"+DRAGTIP;
  renderBoards();renderPalette();resetWorld();renderProgram();
  say("Hier mag je alles! Laat Bliep een tekening maken. Weet je niet hoe? Druk op Voorbeeld.");
}
$("#example").addEventListener("click",()=>{
  if(running)return;
  const L=(t,n)=>({id:uid++,type:"loop",n,src:"num",body:[{id:uid++,type:t}]});
  exampleIdx=(exampleIdx+1)%2;
  if(exampleIdx===0){
    const T=t=>({id:uid++,type:"loop",n:3,src:"var",body:[{id:uid++,type:t}]});
    fns.draw.length=0;
    programs.draw=[
      {id:uid++,type:"setvar",v:1},
      {id:uid++,type:"loop",n:5,src:"num",body:[
        {id:uid++,type:"color",c:0},T("right"),T("down"),{id:uid++,type:"incvar"},
        {id:uid++,type:"color",c:2},T("left"),T("up"),{id:uid++,type:"incvar"}
      ]}
    ];
    target=null;edited();say("Dit voorbeeld tekent een spiraal met de teller: elke kant wordt een stapje langer. Druk op Start!");
    return;
  }
  fns.draw.length=0;
  fns.draw.push(L("up",2),L("right",2),L("down",2),L("left",2));
  programs.draw=[
    {id:uid++,type:"color",c:0},{id:uid++,type:"func"},
    {id:uid++,type:"up"},{id:uid++,type:"left"},
    {id:uid++,type:"color",c:2},
    {id:uid++,type:"loop",n:2,src:"num",body:[{id:uid++,type:"func"},{id:uid++,type:"right"},{id:uid++,type:"right"},{id:uid++,type:"right"}]}
  ];
  target=null;edited();say("Dit voorbeeld gebruikt een toverblok dat een vierkantje tekent. Druk op Start! Verander daarna de getallen.");
});

addEventListener("resize",sizeBoard);
let installEvt=null;
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;$("#install").hidden=false});
async function promptInstall(){
  if(!installEvt)return;
  installEvt.prompt();
  try{await installEvt.userChoice}catch(e){}
  installEvt=null;$("#install").hidden=true;
}
$("#install").addEventListener("click",promptInstall);
addEventListener("appinstalled",()=>{installEvt=null;$("#install").hidden=true;say("Bliep staat nu op je beginscherm. Je kunt hem ook zonder internet spelen!","good")});
if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js").catch(()=>{});
function toggleAllOpen(){
  allOpen=!allOpen;
  try{localStorage.setItem("bliep-alles",allOpen?"1":"0")}catch(e){}
  if(onUnlock)onUnlock(allOpen);
  if(allOpen){[523,659,784,1047,1319].forEach((f,i)=>beep(f,.1,"square",.04,i*.08));say("Geheime code! Alle werelden zijn nu open. Doe de code nog een keer om ze weer op slot te doen.","good")}
  else{[784,523].forEach((f,i)=>beep(f,.12,"triangle",.04,i*.1));say("Alle werelden zijn weer op slot. Speel ze een voor een vrij!")}
}
let logoTaps=[];
document.querySelector(".brand svg").addEventListener("click",()=>{
  const now=Date.now();logoTaps=logoTaps.filter(t=>now-t<2500);logoTaps.push(now);
  if(logoTaps.length>=7){logoTaps=[];toggleAllOpen()}
});
let typed="";
addEventListener("keydown",e=>{
  if(les){
    if(e.key==="Escape")closeLessons();
    else if(e.key==="Tab"){const f=[...lesEl.querySelectorAll("button:not([disabled]):not([hidden])")],a=f.indexOf(document.activeElement);
      if(f.length&&(a<0||(e.shiftKey?a===0:a===f.length-1))){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}
    return;
  }
  if(e.key.length!==1||e.target.closest&&e.target.closest("input"))return;
  typed=(typed+e.key.toLowerCase()).slice(-5);
  if(typed==="bliep"){typed="";toggleAllOpen()}
});
/* ---------- uitleg bij nieuwe blokken ---------- */
const LESSONS=[
  {id:"herhaal",keys:["b:loop"],title:"Het herhaal-blok",
   say:["Het oranje blok doet wat erin zit een paar keer.","Zo heb je veel minder blokken nodig."],
   look:{maps:[["R....B"]],spec:[{loop:5,body:["right"]}]},
   try:{ask:"Hoe vaak moet Bliep naar rechts?",maps:[["R...B"]],spec:["?"],choices:[{loop:2,body:["right"]},{loop:3,body:["right"]},{loop:4,body:["right"]}],ok:2}},
  {id:"toverblok",keys:["b:func"],title:"Het toverblok",
   say:["In het paarse toverblok bouw je zelf een paar stappen.","Zet je het toverblok in je programma? Dan doet Bliep al die stappen."],
   look:{maps:[["R..","...","..B"]],fn:["right","down"],spec:["func","func"]},
   try:{ask:"Welk blok hoort op het vraagteken?",maps:[["R...","....","....","...B"]],fn:["right","down"],spec:["func","?","func"],choices:["right","func","down"],ok:1}},
  {id:"tot",keys:["b:until"],title:"Herhaal tot de batterij",
   say:["Dit blok herhaalt tot Bliep bij de batterij is.","Zo werkt één programma op korte én lange borden."],
   look:{maps:[["R..B"],["R.....B"]],spec:[{until:["right"]}]},
   try:{ask:"Bliep moet de trap af. Welk blok mist er?",maps:[stair(2),stair(3)],spec:[{until:["right","?"]}],choices:["up","down","right"],ok:1}},
  {id:"als",keys:["b:if"],title:"Als … dan … anders",
   say:["Met het gele blok kijkt Bliep eerst om zich heen.","Is de weg vrij? Dan doet hij de blokken bovenaan.","Niet vrij? Dan doet hij de blokken bij ‘anders’."],
   look:{maps:[["R.#","..B"]],spec:[{until:[{if:"right",then:["right"],else:["down"]}]}]},
   try:{ask:"Wat moet Bliep doen als rechts niet vrij is?",maps:[["R..#","...B"],["R#..","...B"]],spec:[{until:[{if:"right",then:["right"],else:["?"]}]}],choices:["up","down","left"],ok:1}},
  {id:"niet",keys:["s:nfree"],title:"Niet",
   say:["‘niet’ draait de vraag om.","Niet vrij? Dan staat er iets in de weg.","Klik in het als-blok op ‘vrij is’ om ‘niet’ te kiezen."],
   look:{maps:[["R.#.","...B"]],spec:[{until:[{if:"right",s:"nfree",then:["down"],else:[]},"right"]}]},
   try:{ask:"Bliep rijdt omlaag. Wat doet hij als omlaag niet vrij is?",maps:[["R.","#.","..",".B"]],spec:[{until:[{if:"down",s:"nfree",then:["?"],else:[]},"down"]}],choices:["left","right","up"],ok:1}},
  {id:"enof",keys:["j:join"],title:"En / of",
   say:["Met ‘en’ of ‘of’ stelt Bliep twee vragen tegelijk.","Bij ‘en’ moeten allebei de antwoorden ja zijn.","Bij ‘of’ is één ja genoeg."],
   look:{maps:[["R..","##.","..B"]],spec:[{until:[{if:"right",join:"en",c2:{dir:"down",s:"nfree"},then:["right"],else:["down"]}]}]},
   try:{ask:"Kies ‘en’ of ‘of’. Bliep moet de ster pakken!",maps:[["R..","*..","..B"]],spec:[{until:[{if:"right",join:"?",c2:{dir:"down",s:"nfree"},then:["right"],else:["down"]}]}],choices:["of","en"],ok:1}},
  {id:"ster",keys:["s:star","s:nstar"],title:"Ligt er een ster?",
   say:["Bliep kan ook kijken of er een ster naast hem ligt.","Zo volgt hij een spoor van sterren.","Klik in het als-blok op ‘vrij is’ en kies ‘een ster ligt’."],
   look:{maps:[["R...",".*..","..*B"]],spec:[{until:[{if:"down",s:"star",then:["down"],else:["right"]}]}]},
   try:{ask:"Volg de sterren. Wat doet Bliep als er rechts geen ster ligt?",maps:[["R*.",".**","..B"]],spec:[{until:[{if:"right",s:"star",then:["right"],else:["?"]}]}],choices:["up","left","down"],ok:2}},
  {id:"draai",keys:["b:fwd","b:turnL","b:turnR"],lv:{turn:true,face:"right"},title:"Vooruit en draaien",
   say:["Nu denk je zoals Bliep zelf.","‘vooruit’ gaat naar waar zijn neus wijst.","‘draai’ laat hem op zijn plek draaien."],
   look:{maps:[["R.","..",".B"]],spec:["fwd","turnR","fwd","fwd"]},
   try:{ask:"Welk blok brengt Bliep bij de batterij?",maps:[["R..","..B"]],spec:["fwd","fwd","?","fwd"],choices:["turnL","fwd","turnR"],ok:2}},
  {id:"zolang",keys:["b:whileB"],title:"Zolang",
   say:["Het groene blok herhaalt zolang de weg vrij is.","Is hij niet meer vrij? Dan gaat Bliep verder met het volgende blok."],
   look:{maps:[["R..","...","..B"]],spec:[{w:"right",body:["right"]},{w:"down",body:["down"]}]},
   try:{ask:"Welk blok werkt op allebei de borden?",maps:[["R..","..B"],["R....","....B"]],spec:[{w:"down",body:["down"]},"?"],choices:["right",{w:"right",body:["right"]},{loop:2,body:["right"]}],ok:1}},
  {id:"sterteller",keys:["l:stars"],lv:{src:["stars"]},title:"Herhaal ★ keer",
   say:["Het herhaal-blok kan ook sterren tellen.","Kies ★ met de ⇄-knop.","Dan herhaalt het één keer voor elke ster van Bliep."],
   look:{maps:[["R**.","....","...B"]],spec:[{w:"right",body:["right"]},{loop:"stars",body:["down"]}]},
   try:{ask:"Welk blok werkt op allebei de borden?",maps:[["R*..","...B"],["R***","....","....","...B"]],spec:[{w:"right",body:["right"]},"?"],choices:[{loop:1,body:["down"]},{loop:"stars",body:["down"]},"down"],ok:1}},
  {id:"teller",keys:["b:setvar","b:incvar","l:var"],lv:{vars:true,src:["var"]},title:"De teller",
   say:["De teller onthoudt een getal.","‘zet teller op’ kiest het getal. ‘teller + 1’ maakt het één groter.","Een herhaal-blok kan ‘teller’ keer herhalen."],
   look:{maps:[["R*..","...*","...B"]],spec:[{setvar:1},{loop:2,body:[{loop:"var",body:["right"]},"down","incvar"]}]},
   try:{ask:"Met welk getal moet de teller beginnen?",maps:[["R.*...",".....*",".....B"]],spec:["?",{loop:2,body:[{loop:"var",body:["right"]},"down","incvar"]}],choices:[{setvar:0},{setvar:1},{setvar:2}],ok:2}},
  {id:"aftellen",keys:["b:decvar","s:zero","s:nzero"],lv:{vars:true},title:"Aftellen",
   say:["‘teller − 1’ maakt de teller één kleiner.","Bliep kan ook vragen: is de teller 0?","Zo telt hij af en stopt hij op tijd."],
   look:{maps:[["R...","...B"]],spec:[{setvar:3},{w:"right",s:"nzero",body:["right","decvar"]},"down"]},
   try:{ask:"Welk blok laat de teller aftellen?",maps:[["R....","..B.."]],spec:[{setvar:2},{w:"right",s:"nzero",body:["right","?"]},"down"],choices:["incvar","right","decvar"],ok:2}},
  {id:"wacht",keys:["b:wait"],title:"Wacht",
   say:["Twee Blieps doen precies hetzelfde programma.","De deur gaat pas open als een Bliep over de knop rijdt.","Met ‘wacht’ blijft een Bliep even staan."],
   look:{maps:[["R.K.B","#####","rD..b"]],spec:[{until:[{if:"right",then:["right"],else:["wait"]}]}]},
   try:{ask:"Wat doet Bliep 2 voor de dichte deur?",maps:[["R..K.B","######","r.D..b"]],spec:[{until:[{if:"right",then:["right"],else:["?"]}]}],choices:["up","wait","down"],ok:1}},
];
const fillGap=(spec,v)=>JSON.parse(JSON.stringify(spec).replace('"?"',JSON.stringify(v)));
const lessonsOf=f=>LESSONS.filter(l=>l.keys.some(k=>f.includes(k)));
const lessonsFor=i=>lessonsOf(newFeatures(i)),lessonsAbout=L=>lessonsOf(featuresOf(L));
let lesSeen;try{lesSeen=new Set(JSON.parse(localStorage.getItem("bliep-uitleg")||"[]"))}catch(e){lesSeen=new Set()}
const pendingLessons=i=>lessonsFor(i).filter(l=>!lesSeen.has(l.id));
function markSeen(list){list.forEach(l=>lesSeen.add(l.id));try{localStorage.setItem("bliep-uitleg",JSON.stringify([...lesSeen]))}catch(e){}}
const lessonLevel=(l,boards)=>({...(l.lv||{}),maps:boards});
function lessonResults(l,part,spec){const p=l[part],boards=p.maps;return simulate(0,spec||p.spec,p.fn||[],boards,lessonLevel(l,boards))}
const ASK={free:d=>`is ${d} vrij`,nfree:d=>`is ${d} niet vrij`,star:d=>`ligt ${d} een ster`,nstar:d=>`ligt ${d} geen ster`,zero:()=>"is de teller 0",nzero:()=>"is de teller niet 0"};
function askText(n){
  if(n.type==="until")return"Al bij de batterij? Nee, nog een keer!";
  if(n.type==="loop"){const k=n.src==="stars"?world.got.size:world.v;return n.src==="stars"?`Bliep heeft ${k} ${k===1?"ster":"sterren"}. Dus ${k} keer!`:`De teller is ${k}. Dus ${k} keer!`}
  const q=ASK[n.s](LABEL[n.dir])+(n.join?` ${n.join} ${ASK[n.c2.s](LABEL[n.c2.dir])}`:"");
  return q.charAt(0).toUpperCase()+q.slice(1)+"? "+(test(n)?"Ja!":"Nee!");
}
function lessonTrace(l,part,prog,fn){
  const p=l[part],runs=p.maps.map(()=>[]);let b=0;
  const res=headless(0,prog,fn,p.maps,lessonLevel(l,p.maps),(v,bb)=>{b=bb;runs[b].push({
    ids:v&&v.st?[v.st.n.id,...v.st.chain]:[],q:v&&v.st&&v.st.check?askText(v.st.n):null,kind:v&&v.st?v.st.n.type:null,ok:!(v&&v.r&&!v.r.ok),move:!!(v&&v.r),
    bots:(world.bots?world.bots.map((_,k)=>botAt(k)):[world]).map(o=>({x:o.x,y:o.y,dir:o.dir})),ai:world.ai,got:[...world.got],v:world.v,pressed:world.pressed})});
  return runs.map((frames,k)=>({frames,res:res[k]}));
}
const bliepSVG=()=>`<svg class="bliep" viewBox="0 0 56 60" aria-hidden="true"><line x1="28" y1="7" x2="28" y2="16" stroke="#1d2b3a" stroke-width="3"/><circle cx="28" cy="6" r="4.5" fill="#ff6b57" stroke="#1d2b3a" stroke-width="2"/><rect x="10" y="48" width="12" height="7" rx="2" fill="#1d2b3a"/><rect x="34" y="48" width="12" height="7" rx="2" fill="#1d2b3a"/><rect x="7" y="16" width="42" height="34" rx="10" fill="#f2f5f7" stroke="#1d2b3a" stroke-width="3"/><rect x="13" y="22" width="30" height="18" rx="6" fill="#173a4a"/><g class="eyes"><circle cx="22" cy="30" r="3.6" fill="#ffc93c"/><circle cx="34" cy="30" r="3.6" fill="#ffc93c"/></g><path d="M24 35.5q4 3 8 0" stroke="#ffc93c" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const GAP=`<span class="les-gap">?</span>`;
function lesNode(n){
  if(n.type==="?")return`<div class="chip les-gap" data-id="${n.id}">?</div>`;
  const body=l=>`<div class="loop-body">${l.map(lesNode).join("")||`<div class="empty">niets</div>`}</div>`;
  const cond=n=>`<span class="les-cond">${n.join==="?"?`${clauseText(n.dir,n.s)} ${GAP} ${clauseText(n.c2.dir,n.c2.s)}`:condText(n.dir,n.s,n.join,n.c2)}</span>`;
  const box=(k,head,inner)=>`<div class="loop${k}" data-id="${n.id}"><div class="loop-head">${head}</div>${inner}</div>`;
  if(n.type==="loop")return box("",`${ICON.loop}herhaal ${n.src==="num"?`<span class="num">${n.n}</span>`:`<span class="badge">${n.src==="stars"?"★ sterren":"teller"}</span>`} keer`,body(n.body));
  if(n.type==="whileB")return box(" k-while",`${ICON.whileB}zolang ${cond(n)}`,body(n.body));
  if(n.type==="until")return box(" k-until",`${ICON.until}herhaal tot de batterij`,body(n.body));
  if(n.type==="if")return box(" k-if",`${ICON.if}als ${cond(n)}`,`${body(n.body)}${n.els&&n.els.length?`<div class="else-label">anders</div>${body(n.els)}`:""}`);
  if(n.type==="setvar")return`<div class="chip t-setvar" data-id="${n.id}">${ICON.setvar}zet teller op <span class="num">${n.v}</span></div>`;
  return`<div class="chip t-${n.type}" data-id="${n.id}">${ICON[n.type]}${LABEL[n.type]}</div>`;
}
const choiceHTML=c=>c==="en"||c==="of"?`<span class="les-word">${c}</span>`:lesNode(fromSpec([c])[0]);
let les=null;
const lesEl=$("#les");
function openLessons(list,k=0,replay=false){
  les={list,k,token:0,replay,busy:false,viewed:new Set()};document.body.classList.add("les-open");lesEl.hidden=false;lesLook();
}
function closeLessons(){
  if(!les)return;markSeen(les.replay?les.list.filter((_,k)=>les.viewed.has(k)):les.list);les.token++;les=null;lesEl.hidden=true;document.body.classList.remove("les-open");
  const r=$("#run");if(r)r.focus({preventScroll:true});
}
function teach(i){if(mode!=="level")return;const p=pendingLessons(i);if(p.length)openLessons(p)}
function lesFrame(l,step){
  const n=les.list.length;
  return`<div class="les-top"><span class="kicker">${les.replay?"Uitleg":n>1?"Nieuwe blokken":"Nieuw blok"}</span>
    ${n>1?`<div class="les-tabs">${les.list.map((x,k)=>`<button class="les-tab${k===les.k?" on":""}" data-tab="${k}">${x.title}</button>`).join("")}</div>`:""}
    <button class="sbtn les-skip" data-close>${les.replay?"Sluiten":"Overslaan"} ✕</button></div>
    <h2 id="lesTitle">${step===1?l.title:"Jouw beurt!"}</h2>
    <ol class="les-steps"><li class="${step===1?"on":"done"}">Kijk</li><li class="${step===2?"on":""}">Probeer</li></ol>`;
}
function lesStage(l,part){
  const p=l[part];
  return`<div class="les-stage"><div class="les-progs">${p.fn?`<h3>Toverblok</h3><div class="program fn les-prog" data-p="fn"></div><h3>Programma</h3>`:""}<div class="program les-prog" data-p="main"></div></div>
    <div class="les-play"><div class="les-hud"></div><p class="les-q" aria-live="polite"></p><div class="les-boards">${p.maps.map((_,b)=>`<div class="les-board" data-b="${b}"></div>`).join("")}</div></div></div>`;
}
const preorder=list=>list.flatMap(n=>[n,...preorder(n.body||[]),...preorder(n.els||[])]);
const gapAt=spec=>preorder(fromSpec(spec)).findIndex(n=>n.type==="?"||n.join==="?");
function lesProgram(prog,fn,fresh=-1){
  lesEl.querySelector('[data-p="main"]').innerHTML=prog.map(lesNode).join("");
  const nw=preorder(prog)[fresh],el=nw&&lesEl.querySelector(`.les-prog [data-id="${nw.id}"]`);if(el)el.classList.add("les-new");
  const f=lesEl.querySelector('[data-p="fn"]');if(f)f.innerHTML=fn.map(lesNode).join("");
}
function lesLook(){
  const l=les.list[les.k],tok=++les.token;les.busy=false;les.viewed.add(les.k);
  lesEl.innerHTML=`<div class="les-card panel hazard" role="dialog" aria-modal="true" aria-labelledby="lesTitle">${lesFrame(l,1)}
    <div class="les-cards">${l.keys.map(k=>cardOf(k).html).join("")}</div>
    <div class="les-say">${l.say.map(s=>`<p>${s}</p>`).join("")}</div>${lesStage(l,"look")}
    <div class="les-btns"><button class="sbtn" data-again>Nog eens</button><button class="sbtn go" data-next>Nu ik! →</button></div></div>`;
  const prog=fromSpec(l.look.spec),fn=fromSpec(l.look.fn||[]);
  lesProgram(prog,fn);lesBoards(l,"look");
  lesEl.querySelector("[data-again]").onclick=()=>{const t=++les.token;lesAnimate(l,"look",prog,fn,t)};
  lesEl.querySelector("[data-next]").onclick=()=>lesTry();
  lesEl.querySelector("[data-next]").focus({preventScroll:true});
  lesEl.scrollTop=0;
  setTimeout(()=>{if(les&&les.token===tok)lesAnimate(l,"look",prog,fn,tok)},500);
}
function lesTry(){
  const l=les.list[les.k],t=l.try;++les.token;les.busy=false;
  const last=les.k===les.list.length-1;
  lesEl.innerHTML=`<div class="les-card panel hazard" role="dialog" aria-modal="true" aria-labelledby="lesTitle">${lesFrame(l,2)}
    <div class="les-say"><p>${t.ask}</p><p class="les-sub">Kies een blok. Dan zet Bliep het op het vraagteken.</p></div>${lesStage(l,"try")}
    <div class="les-choices">${t.choices.map((c,k)=>`<button class="les-choice" data-c="${k}" aria-label="Kies ${typeof c==="string"?(LABEL[c]||c):"dit blok"}">${choiceHTML(c)}</button>`).join("")}</div>
    <div class="les-btns"><button class="sbtn" data-back>← Kijk nog eens</button><button class="sbtn go" data-done hidden>${last?(les.replay?"Klaar!":"Naar de missie!"):"Volgend blok →"}</button></div></div>`;
  const fn=fromSpec(t.fn||[]);
  lesProgram(fromSpec(t.spec),fn);lesBoards(l,"try");
  lesEl.querySelector(".les-q").textContent="Welk blok past op het vraagteken?";
  lesEl.querySelector("[data-back]").onclick=()=>lesLook();
  lesEl.querySelector("[data-done]").onclick=()=>{if(last)closeLessons();else{les.k++;lesLook()}};
  lesEl.querySelectorAll("[data-c]").forEach(b=>b.onclick=async()=>{
    if(les.busy||b.disabled)return;
    const k=+b.dataset.c,tok=++les.token;les.busy=true;
    lesEl.querySelectorAll("[data-c]").forEach(x=>x.classList.toggle("picked",x===b));
    lesEl.querySelector(".les-sub").textContent="Kijk wat Bliep doet…";
    const prog=fromSpec(fillGap(t.spec,t.choices[k]));
    lesProgram(prog,fn,gapAt(t.spec));lesBoards(l,"try");
    const ok=await lesAnimate(l,"try",prog,fn,tok);
    if(!les||les.token!==tok)return;
    les.busy=false;b.classList.remove("picked");
    if(ok){
      b.classList.add("right");lesEl.querySelectorAll("[data-c]").forEach(x=>x.disabled=true);
      const q=lesEl.querySelector(".les-q");q.textContent="Gelukt! Zo werkt het.";q.className="les-q good";
      [523,659,784,1047].forEach((f,i)=>beep(f,.12,"square",.035,i*.09));
      const d=lesEl.querySelector("[data-done]");d.hidden=false;d.focus({preventScroll:true});d.scrollIntoView({block:"nearest",behavior:"smooth"});
    }else{
      b.classList.add("wrong");b.disabled=true;
      lesEl.querySelector(".les-sub").textContent="Dat blok werkt niet. Probeer een ander blok!";
      setTimeout(()=>{if(les&&les.token===tok&&!les.busy){lesProgram(fromSpec(t.spec),fn)}},1400);
    }
  });
}
function lesCell(boards){
  const area=lesEl.querySelector(".les-boards"),wid=Math.max(180,(area.clientWidth||300)-12*(boards.length-1)-8*boards.length);
  const sumW=boards.reduce((a,b)=>a+b[0].length,0),maxH=Math.max(...boards.map(b=>b.length));
  return Math.max(24,Math.min(60,Math.floor(wid/sumW),Math.floor((innerWidth<640?150:240)/maxH)));
}
function lesBoards(l,part){
  const boards=l[part].maps,c=lesCell(boards),turnLv=!!(l.lv&&l.lv.turn);
  lesEl.querySelectorAll(".les-board").forEach((el,b)=>{
    const rows=boards[b],w=parse(rows);let h="";
    rows.forEach((r,y)=>[...r].forEach((ch,x)=>{
      const k=x+","+y,gi=w.goals.findIndex(g=>g&&g[0]===x&&g[1]===y);
      const kind=ch==="#"?"rock":ch==="*"?"star":ch==="K"?"btn":ch==="D"?"door":gi>=0?"goal"+(gi?" g2":""):"";
      h+=`<i class="les-cell ${kind}${(x+y)%2?" alt":""}" data-k="${k}"></i>`;
    }));
    w.starts.slice(0,w.goals.length>1?2:1).forEach((_,k)=>{h+=`<span class="les-bot${k?" b2":""}" data-bot="${k}">${bliepSVG()}${turnLv?`<b class="nose"></b>`:""}</span>`});
    el.style.cssText=`--c:${c}px;grid-template-columns:repeat(${rows[0].length},var(--c));grid-template-rows:repeat(${rows.length},var(--c))`;
    el.innerHTML=h+(boards.length>1?`<em class="les-bl">Bord ${b+1}</em>`:"");
    el.classList.remove("ok","fail","cur");
    w.starts.forEach((s,k)=>lesPlace(el,k,s[0],s[1],DIR_ORDER.indexOf(l.lv&&l.lv.face||"right")));
  });
  lesHud(l,{got:[],v:0});
}
function lesPlace(el,k,x,y,dir){const b=el.querySelector(`[data-bot="${k}"]`);if(!b)return;b.style.transform=`translate(calc(${x}*var(--c)),calc(${y}*var(--c)))`;const n=b.querySelector(".nose");if(n)n.style.transform=`rotate(${dir*90}deg)`}
function lesHud(l,f){
  const lv=l.lv||{},parts=[];
  if(lv.src&&lv.src.includes("stars"))parts.push(`★ sterren: ${f.got.length}`);
  if(lv.vars)parts.push(`Teller: ${f.v}`);
  const h=lesEl.querySelector(".les-hud");h.innerHTML=parts.map(p=>`<span>${p}</span>`).join("");h.hidden=!parts.length;
}
async function lesAnimate(l,part,prog,fn,tok){
  const runs=lessonTrace(l,part,prog,fn),q=lesEl.querySelector(".les-q"),alive=()=>les&&les.token===tok;
  lesBoards(l,part);
  const marks=()=>lesEl.querySelectorAll(".les-prog .run").forEach(e=>e.classList.remove("run"));
  q.className="les-q";q.textContent="";
  for(let b=0;b<runs.length;b++){
    const el=lesEl.querySelector(`.les-board[data-b="${b}"]`);el.classList.add("cur");
    for(const f of runs[b].frames){
      if(!alive())return false;
      const q1=f.kind==="until"&&!l.keys.includes("b:until")?null:f.q;
      marks();f.ids.forEach(id=>{const e=lesEl.querySelector(`.les-prog [data-id="${id}"]`);if(e)e.classList.add("run")});
      f.bots.forEach((o,k)=>lesPlace(el,k,o.x,o.y,o.dir));
      f.got.forEach(k=>{const c=el.querySelector(`[data-k="${k}"]`);if(c&&!c.classList.contains("got")){c.classList.add("got");beep(988,.07,"square",.035)}});
      if(f.pressed)el.classList.add("pressed");
      lesHud(l,f);
      if(q1){q.textContent=(f.bots.length>1?`Bliep ${f.ai+1}: `:"")+q1;q.className="les-q ask"}
      if(!f.ok){const bot=el.querySelector(`[data-bot="${f.ai}"]`);if(bot){bot.classList.remove("bump");void bot.offsetWidth;bot.classList.add("bump")}}
      else if(f.move)beep(392,.04,"triangle",.03);
      await sleep(q1?1100:f.move?560:250);
    }
    if(!alive())return false;
    marks();el.classList.remove("cur");
    if(runs[b].res!=="win"){el.classList.add("fail");q.textContent=runs[b].res;q.className="les-q bad";beep(140,.25,"sawtooth",.05);return false}
    el.classList.add("ok");
    if(b<runs.length-1)await sleep(500);
  }
  if(part==="look"&&alive()){q.textContent="Klaar! Druk op ‘Nog eens’ om opnieuw te kijken.";q.className="les-q good"}
  return true;
}
lesEl.addEventListener("click",e=>{
  if(!les)return;
  if(e.target===lesEl||e.target.closest("[data-close]")){closeLessons();return}
  const t=e.target.closest("[data-tab]");if(t){les.busy=false;les.k=+t.dataset.tab;lesLook()}
});
$("#lesOpen").addEventListener("click",()=>{
  if(running||mode!=="level")return;
  const list=lessonsAbout(level()),fresh=lessonsFor(li),k=fresh.length?list.indexOf(fresh[0]):list.length-1;
  openLessons(list,Math.max(0,k),true);
});
let onWin=null,onUnlock=null;
window.bliepGame={LEVELS,DAILY,FIRST_DAILY,WORLDS,DIFF,progress,TODAY,unlocked,goLevel,setMode,streak,beep,firstRegularOpen,toggleAllOpen,promptInstall,standalone,simulate,starsFor,newBlocks,countSpec,dailyFor,bliepSVG,LESSONS,lessonsFor,pendingLessons,markSeen,lessonResults,fillGap,teach,
  changesFor:(i,spec,fnSpec=[])=>changesFor(LEVELS[i],fromSpec(spec),fromSpec(fnSpec)),fixBest:i=>fixBest(LEVELS[i]),
  get mode(){return mode},get canInstall(){return!!installEvt},stop(){runId++;setRunning(false)},
  set onWin(f){onWin=f},set onUnlock(f){onUnlock=f}};
goLevel(li);
requestAnimationFrame(frame);
})();
