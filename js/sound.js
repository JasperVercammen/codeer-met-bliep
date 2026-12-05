import { S } from "./state.js";
import { playTone } from "../src/core/sound.ts";
import { failSound as fail, stepSounds as steps } from "../src/app/coding/sounds.ts";

export function beep(f,d=.08,type="square",vol=.04,delay=0){if(S.soundOn)playTone(f,d,type,vol,delay)}
export const stepSounds=events=>steps(events,beep);
export const failSound=f=>fail(f,beep);
