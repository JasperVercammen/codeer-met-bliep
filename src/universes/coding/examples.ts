import type { Key } from "../../core/i18n/index.ts";
import type { Spec } from "./types.ts";

export interface DrawingExample {
  program: Spec;
  magic: Spec;
  intro: Key;
}

const square = (dir: string): Spec[number] => ({ loop: 2, body: [dir] });

export const DRAWING_EXAMPLES: DrawingExample[] = [
  {
    program: [
      { color: 0 },
      "func",
      "up",
      "left",
      { color: 2 },
      { loop: 2, body: ["func", "right", "right", "right"] },
    ],
    magic: [square("up"), square("right"), square("down"), square("left")],
    intro: "examples.square",
  },
  {
    program: [
      { setvar: 1 },
      {
        loop: 5,
        body: [
          { color: 0 },
          { loop: "var", body: ["right"] },
          { loop: "var", body: ["down"] },
          "incvar",
          { color: 2 },
          { loop: "var", body: ["left"] },
          { loop: "var", body: ["up"] },
          "incvar",
        ],
      },
    ],
    magic: [],
    intro: "examples.spiral",
  },
];
