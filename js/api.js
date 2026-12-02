import { countSpec } from "./defs.js";
import { simulate, starsFor } from "./engine.js";
import { newBlocks } from "./features.js";
import { LESSONS, fillGap, lessonResults, lessonsFor, markSeen, pendingLessons } from "./lessons.js";
import { DIFF, TODAY, dailyFor } from "./levels/daily.js";
import { DAILY, FIRST_DAILY, LEVELS, WORLDS } from "./levels/index.js";
import { changesFor, fixBest, fromSpec } from "./program.js";
import { beep } from "./sound.js";
import { S, firstRegularOpen, progress, streak, unlocked } from "./state.js";
import { bliepSVG, teach } from "./ui/lessons.js";
import { goLevel, installEvt, promptInstall, setMode, standalone, toggleAllOpen } from "./ui/level.js";
import { setRunning } from "./ui/run.js";

export const G={LEVELS,DAILY,FIRST_DAILY,WORLDS,DIFF,progress,TODAY,unlocked,goLevel,setMode,streak,beep,firstRegularOpen,toggleAllOpen,promptInstall,standalone,simulate,starsFor,newBlocks,countSpec,dailyFor,bliepSVG,LESSONS,lessonsFor,pendingLessons,markSeen,lessonResults,fillGap,teach,
  changesFor:(i,spec,fnSpec=[])=>changesFor(LEVELS[i],fromSpec(spec),fromSpec(fnSpec)),fixBest:i=>fixBest(LEVELS[i]),
  get mode(){return S.mode},get canInstall(){return!!installEvt},stop(){S.runId++;setRunning(false)},
  set onWin(f){S.onWin=f},set onUnlock(f){S.onUnlock=f}};
window.bliepGame=G;
