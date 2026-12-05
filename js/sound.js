import { S } from "./state.js";

let actx=null;
export function beep(f,d=.08,type="square",vol=.04,delay=0){
  if(!S.soundOn)return;
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    const t=actx.currentTime+delay,o=actx.createOscillator(),g=actx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g).connect(actx.destination);o.start(t);o.stop(t+d+.03);
  }catch(e){}
}
export function stepSounds(events){
  for(const e of events){
    if(e.type==="color")beep(880,.05,"triangle");
    else if(e.type==="counter")beep(700+e.value*40,.06,"triangle");
    else if(e.type==="wait")beep(300,.05,"triangle",.03);
    else if(e.type==="turn")beep(e.side==="L"?520:600,.05,"triangle",.035);
    else if(e.type==="door"){beep(330,.08,"square",.04);beep(660,.12,"square",.04,.08)}
    else if(e.type==="button"){beep(523,.08,"square",.04);beep(784,.12,"square",.04,.08)}
    else if(e.type==="key"){beep(1175,.08,"square",.04);beep(1568,.12,"square",.04,.08)}
    else if(e.type==="star"){beep(988,.07,"square",.04);beep(1319,.1,"square",.04,.07)}
    else if(e.type==="move")beep(e.drawColor!==null?300+e.drawColor*60:392,.04,"triangle",.035);
  }
}
export function failSound(f){
  if(f.reason==="blocked")beep(140,.25,"sawtooth",.05);
  else if(f.reason==="missingStars"||f.reason==="notAtGoal")beep(200,.2,"triangle");
}
