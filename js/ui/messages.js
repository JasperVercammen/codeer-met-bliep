import { KEY_COLORS } from "../../src/universes/coding/defs.ts";

function blockedMsg(r){
  if(r.why==="door")return`De ${KEY_COLORS[r.color].name} deur zit op slot. Pak eerst een ${KEY_COLORS[r.color].name} sleutel!`;
  if(r.why==="gate")return r.gate==="and"?"De EN-poort gaat pas open als Bliep de gele én de blauwe sleutel heeft.":"De OF-poort gaat open met een gele of een blauwe sleutel. Bliep heeft er nog geen.";
  return{otherBliep:"Bonk! De twee Blieps botsen tegen elkaar. Kan er eentje even wachten?",buttonDoor:"Deze deur gaat pas open als een Bliep over de knop is gereden.",
    rock:"Bonk! Bliep botst tegen een rots.",edge:"Oeps! Daar is de rand van het bord. Bliep kan daar niet verder."}[r.why];
}
const missing=left=>`Er ${left===1?"ontbreekt nog 1 ster":"ontbreken nog "+left+" sterren"}.`;
export function failMessage(f){
  switch(f.reason){
    case"blocked":return(f.bot!==undefined?`Bliep ${f.bot+1}: `:"")+blockedMsg(f);
    case"empty":return f.twins?"Een blok in je programma is nog leeg. Klik erin en kies een blok.":f.block==="while"?"Je ‘zolang’-blok is nog leeg. Klik erin en kies een blok.":"Je ‘herhaal tot’-blok is nog leeg. Klik erin en kies een blok.";
    case"forever":return f.twins?"De Blieps blijven maar doorgaan. Wacht er een voor altijd? Kijk nog eens naar je regel.":"Bliep blijft maar doorgaan en komt nooit bij de batterij. Kijk nog eens naar je herhaal-blok.";
    case"tooManySteps":return f.twins?"Dat zijn heel veel stappen! De Blieps stoppen.":"Dat zijn heel veel stappen! Bliep stopt na "+f.max+" stappen.";
    case"nothingHappened":return f.draw?"Er gebeurde niets. Is een blok nog leeg?":"Er gebeurde niets. Is je toverblok of herhaal-blok nog leeg?";
    case"missingStars":return(f.twins?"De Blieps hebben nog niet alle sterren. ":"Bliep heeft nog niet alle sterren. ")+missing(f.left);
    case"notAtGoal":return f.twins?"Nog niet allebei bij hun eigen batterij. Bliep 1 hoort bij de groene, Bliep 2 bij de blauwe.":"Bliep is nog niet bij de batterij. Nog even proberen!";
  }
}
export const outcomeText=o=>o==="win"?"win":failMessage(o);
