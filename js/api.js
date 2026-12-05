import { newBlocks } from "../src/universes/coding/features.ts";
import { DIFF, TODAY } from "../src/universes/coding/levels/daily.ts";
import { DAILY, FIRST_DAILY, LEVELS, WORLDS } from "../src/universes/coding/levels/index.ts";
import { beep } from "./sound.js";
import { S, progress, streak, unlocked } from "./state.js";
import { teach } from "./ui/lessons.js";
import { goLevel, installEvt, promptInstall, setMode, standalone, toggleAllOpen } from "./ui/level.js";
import { setRunning } from "./ui/run.js";

export const G={LEVELS,DAILY,FIRST_DAILY,WORLDS,DIFF,progress,TODAY,unlocked,goLevel,setMode,streak,beep,toggleAllOpen,promptInstall,standalone,newBlocks,teach,
  get mode(){return S.mode},get canInstall(){return!!installEvt},stop(){S.runId++;setRunning(false)},
  set onWin(f){S.onWin=f},set onUnlock(f){S.onUnlock=f}};
window.bliepGame=G;
