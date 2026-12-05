import type { Mission } from "../types.ts";
import { mulberry32 } from "./daily.ts";
import { NOT_BOARDS, dropBoards, flipH, flipV, starPaths, transpose } from "./generators.ts";

export const planet5: Mission[] = [
  {
    id: "l1",
    planet: 5,
    noElse: true,
    par: 4,
    solution: [{ until: [{ if: "right", sense: "nfree", then: ["down"] }, "right"] }],
    mustFail: [[{ until: [{ if: "down", then: ["down"] }, "right"] }]],
    until: true,
    cond: true,
    logic: true,
    boards: NOT_BOARDS,
  },
  {
    id: "l2",
    planet: 5,
    noElse: true,
    par: 4,
    solution: [{ until: [{ if: "down", sense: "nfree", then: ["right"] }, "down"] }],
    mustFail: [[{ until: [{ if: "right", then: ["right"] }, "down"] }]],
    until: true,
    cond: true,
    logic: true,
    boards: NOT_BOARDS.map(transpose),
  },
  {
    id: "l3",
    planet: 5,
    par: 4,
    solution: [{ until: [{ if: "down", sense: "star", then: ["down"], else: ["right"] }] }],
    mustFail: [[{ until: [{ if: "right", then: ["right"], else: ["down"] }] }]],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    boards: dropBoards(mulberry32(43), { mark: "star", endRight: true }),
  },
  {
    id: "l4",
    planet: 5,
    par: 4,
    solution: [
      {
        until: [
          {
            if: "down",
            sense: "star",
            join: "or",
            second: { dir: "right", sense: "nfree" },
            then: ["down"],
            else: ["right"],
          },
        ],
      },
    ],
    mustFail: [[{ until: [{ if: "down", sense: "star", then: ["down"], else: ["right"] }] }]],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    boards: dropBoards(mulberry32(44), { mark: "star", endDown: true }),
  },
  {
    id: "l5",
    planet: 5,
    par: 4,
    solution: [
      {
        until: [
          {
            if: "down",
            sense: "star",
            join: "or",
            second: { dir: "left", sense: "nfree" },
            then: ["down"],
            else: ["left"],
          },
        ],
      },
    ],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    start: [
      {
        until: [
          {
            if: "down",
            sense: "star",
            join: "and",
            second: { dir: "left", sense: "nfree" },
            then: ["down"],
            else: ["left"],
          },
        ],
      },
    ],
    boards: dropBoards(mulberry32(45), { mark: "star", endDown: true }).map(flipH),
  },
  {
    id: "l6",
    planet: 5,
    par: 4,
    solution: [
      {
        until: [
          {
            if: "up",
            sense: "nstar",
            join: "and",
            second: { dir: "right", sense: "free" },
            then: ["right"],
            else: ["up"],
          },
        ],
      },
    ],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    boards: dropBoards(mulberry32(46), { mark: "star", endDown: true }).map(flipV),
  },
  {
    id: "l7",
    planet: 5,
    par: 5,
    solution: [{ until: [{ if: "down", sense: "star", then: ["down", "up"], else: [] }, "right"] }],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    boards: [
      ["R......B", "#*##.*#."],
      ["R.....B", ".#.*#*#"],
      ["R....B", "*.#*.#"],
    ],
  },
  {
    id: "l8",
    planet: 5,
    par: 4,
    solution: [
      {
        until: [
          {
            if: "right",
            sense: "star",
            join: "or",
            second: { dir: "down", sense: "nfree" },
            then: ["right"],
            else: ["down"],
          },
        ],
      },
    ],
    mustFail: [
      [{ until: [{ if: "right", sense: "star", then: ["right"], else: ["down"] }] }],
      [{ until: [{ if: "down", then: ["down"], else: ["right"] }] }],
    ],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    boards: dropBoards(mulberry32(48), { mark: "mix" }).map(transpose),
  },
  {
    id: "l9",
    planet: 5,
    par: 8,
    solution: [
      {
        until: [
          { if: "up", sense: "star", then: ["up", "down"], else: [] },
          { if: "down", sense: "star", then: ["down", "up"], else: [] },
          "right",
        ],
      },
    ],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    boards: [
      ["..*...*.", "R......B", ".*..*..."],
      [".*.*...", "R.....B", "...*.*."],
      ["....*.", "R....B", "..*..."],
    ],
  },
  {
    id: "l10",
    planet: 5,
    par: 6,
    solution: [
      {
        until: [
          {
            if: "down",
            sense: "star",
            join: "or",
            second: { dir: "right", sense: "nfree" },
            then: ["down"],
            else: [{ if: "up", sense: "star", then: ["up"], else: ["right"] }],
          },
        ],
      },
    ],
    mustFail: [
      [
        {
          until: [
            {
              if: "down",
              sense: "star",
              then: ["down"],
              else: [{ if: "up", sense: "star", then: ["up"], else: ["right"] }],
            },
          ],
        },
      ],
    ],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    generateBoards: () => starPaths(Math.random),
  },
];
