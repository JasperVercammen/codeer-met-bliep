import type { Mission } from "../types.ts";
import { S3MAPS, detourRows, flipH, flipV, rockRows, stair, transpose } from "./generators.ts";

export const planet4: Mission[] = [
  {
    id: "14",
    planet: 4,
    par: 2,
    solution: [{ until: ["right"] }],
    loop: true,
    until: true,
    boards: [["R..B"], ["R......B"], ["R....B"]],
  },
  {
    id: "15",
    planet: 4,
    par: 3,
    solution: [{ until: ["right", "down"] }],
    loop: true,
    until: true,
    boards: [stair(3), stair(5), stair(4)],
  },
  {
    id: "16",
    planet: 4,
    par: 4,
    solution: [{ until: [{ if: "right", then: ["right"], else: ["down"] }] }],
    until: true,
    cond: true,
    boards: S3MAPS,
  },
  {
    id: "glij",
    planet: 4,
    par: 4,
    solution: [{ until: [{ if: "down", then: ["down"], else: ["right"] }] }],
    until: true,
    cond: true,
    boards: [
      ["R..#", "..##", "....", "...B"],
      ["R....#", "....##", "#.....", "#.....", ".....B"],
      transpose(S3MAPS[2]),
    ],
  },
  {
    id: "bug3",
    planet: 4,
    par: 4,
    solution: [{ until: [{ if: "left", then: ["left"], else: ["down"] }] }],
    until: true,
    cond: true,
    start: [{ until: [{ if: "left", then: ["down"], else: ["left"] }] }],
    boards: S3MAPS.map(flipH),
  },
  {
    id: "omhoog",
    planet: 4,
    par: 4,
    solution: [{ until: [{ if: "right", then: ["right"], else: ["up"] }] }],
    until: true,
    cond: true,
    boards: S3MAPS.map(flipV),
  },
  {
    id: "17",
    planet: 4,
    par: 6,
    solution: [
      { until: [{ if: "right", then: ["right"], else: [{ if: "up", then: ["up"], else: ["down"] }] }] },
    ],
    until: true,
    cond: true,
    boards: [
      ["######B", "R......", "#######"],
      ["#####", "R....", "####B"],
      ["#########", "R........", "########B"],
    ],
  },
  {
    id: "slalom",
    planet: 4,
    par: 6,
    solution: [
      { until: [{ if: "right", then: ["right"], else: [{ if: "down", then: ["down"], else: ["up"] }] }] },
    ],
    until: true,
    cond: true,
    boards: [
      ["..#.....", "R.#..#.B", "........"],
      ["R..#..", "...#..", "......", "....#B"],
      ["......", "R.#.#B", ".#...."],
    ],
  },
  {
    id: "rotsen",
    planet: 4,
    par: 7,
    solution: [{ until: [{ if: "right", then: ["right"], else: ["down", "right", "right", "up"] }] }],
    until: true,
    cond: true,
    generateBoards: rockRows,
  },
  {
    id: "18",
    planet: 4,
    par: 12,
    solution: [
      {
        until: [
          {
            if: "right",
            then: ["right"],
            else: [
              { if: "up", then: ["up", "right", "right", "down"], else: ["down", "right", "right", "up"] },
            ],
          },
        ],
      },
    ],
    until: true,
    cond: true,
    generateBoards: detourRows,
  },
];
