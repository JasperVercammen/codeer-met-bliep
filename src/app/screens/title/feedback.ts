import { beep } from "../../../core/sound.ts";

export const click = () => beep(600, 0.06, "triangle", 0.05);

export function shake(element: HTMLElement | null) {
  if (!element) return;
  element.classList.add("shake");
  setTimeout(() => element.classList.remove("shake"), 400);
}
