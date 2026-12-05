import type { Failure, StepEvent } from "../../universes/coding/engine.ts";

type Beep = (
  frequency: number,
  duration?: number,
  type?: OscillatorType,
  volume?: number,
  delay?: number,
) => void;

export function stepSounds(events: StepEvent[], beep: Beep) {
  for (const event of events) {
    if (event.type === "color") beep(880, 0.05, "triangle");
    else if (event.type === "counter") beep(700 + event.value * 40, 0.06, "triangle");
    else if (event.type === "wait") beep(300, 0.05, "triangle", 0.03);
    else if (event.type === "turn") beep(event.side === "L" ? 520 : 600, 0.05, "triangle", 0.035);
    else if (event.type === "door") {
      beep(330, 0.08, "square", 0.04);
      beep(660, 0.12, "square", 0.04, 0.08);
    } else if (event.type === "button") {
      beep(523, 0.08, "square", 0.04);
      beep(784, 0.12, "square", 0.04, 0.08);
    } else if (event.type === "key") {
      beep(1175, 0.08, "square", 0.04);
      beep(1568, 0.12, "square", 0.04, 0.08);
    } else if (event.type === "star") {
      beep(988, 0.07, "square", 0.04);
      beep(1319, 0.1, "square", 0.04, 0.07);
    } else if (event.type === "move")
      beep(event.drawColor !== null ? 300 + event.drawColor * 60 : 392, 0.04, "triangle", 0.035);
  }
}

export function failSound(failure: Failure, beep: Beep) {
  if (failure.reason === "blocked") beep(140, 0.25, "sawtooth", 0.05);
  else if (failure.reason === "missingStars" || failure.reason === "notAtGoal") beep(200, 0.2, "triangle");
}
