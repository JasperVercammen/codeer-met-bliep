import { newBlocks } from "../src/universes/coding/features.ts";
import { DIFFICULTY_NAMES, TODAY } from "../src/universes/coding/levels/daily.ts";
import { DAILY_MISSIONS, FIRST_DAILY, MISSIONS, PLANET_NAMES } from "../src/universes/coding/levels/index.ts";
import { beep } from "./sound.js";
import { S, progress, streak, unlocked } from "./state.js";
import { teach } from "./ui/lessons.js";
import { goLevel, installEvt, promptInstall, setMode, standalone, toggleAllOpen } from "./ui/level.js";
import { setRunning } from "./ui/run.js";

export const G={MISSIONS,DAILY_MISSIONS,FIRST_DAILY,PLANET_NAMES,DIFFICULTY_NAMES,progress,TODAY,unlocked,goLevel,setMode,streak,beep,toggleAllOpen,promptInstall,standalone,newBlocks,teach,
  get mode(){return S.mode},get canInstall(){return!!installEvt},stop(){S.runId++;setRunning(false)},
  set onWin(f){S.onWin=f},set onUnlock(f){S.onUnlock=f}};
window.bliepGame=G;
