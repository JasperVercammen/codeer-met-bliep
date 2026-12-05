import type { Mission } from "../types.ts";
import { mulberry32 } from "./daily.ts";
import { NOT_BOARDS, dropBoards, flipH, flipV, starPaths, transpose } from "./generators.ts";

export const planet5: Mission[] = [
  {
    id: "l1",
    planet: 5,
    noElse: true,
    name: "Niet vrij",
    par: 4,
    solution: [{ until: [{ if: "right", sense: "nfree", then: ["down"] }, "right"] }],
    mustFail: [[{ until: [{ if: "down", then: ["down"] }, "right"] }]],
    until: true,
    cond: true,
    logic: true,
    hint: "Nieuw: ‘niet’! Klik in het als-blok op ‘vrij is’ en het wordt ‘niet vrij is’. Bliep gaat altijd naar rechts. Alleen als dat niet kan, eerst omlaag.",
    tip: "In deze missie heeft het als-blok geen ‘anders’. Bliep doet dus alleen iets als de regel klopt.",
    walkthrough: "Herhaal tot de batterij: als rechts niet vrij is: omlaag. Daarna rechts.",
    boards: NOT_BOARDS,
  },
  {
    id: "l2",
    planet: 5,
    noElse: true,
    name: "Zijstapje",
    par: 4,
    solution: [{ until: [{ if: "down", sense: "nfree", then: ["right"] }, "down"] }],
    mustFail: [[{ until: [{ if: "right", then: ["right"] }, "down"] }]],
    until: true,
    cond: true,
    logic: true,
    hint: "Nu glijdt Bliep naar beneden. Alleen als hij niet verder kan, stapt hij opzij.",
    walkthrough: "Herhaal tot de batterij: als omlaag niet vrij is: rechts. Daarna omlaag.",
    tip: "Ook hier heeft het als-blok geen ‘anders’. Gebruik ‘niet vrij is’.",
    boards: NOT_BOARDS.map(transpose),
  },
  {
    id: "l3",
    planet: 5,
    name: "Sterrenspoor",
    par: 4,
    solution: [{ until: [{ if: "down", sense: "star", then: ["down"], else: ["right"] }] }],
    mustFail: [[{ until: [{ if: "right", then: ["right"], else: ["down"] }] }]],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    hint: "Geen rotsen! Volg de sterren. Klik op ‘vrij is’ tot er ‘een ster ligt’ staat.",
    walkthrough: "Herhaal tot de batterij: als omlaag een ster ligt: omlaag, anders: rechts.",
    boards: dropBoards(mulberry32(43), { mark: "star", endRight: true }),
  },
  {
    id: "l4",
    planet: 5,
    name: "Ster of muur",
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
    hint: "Bliep gaat omlaag als er een ster ligt. Maar aan de rand moet hij ook omlaag! Klik op ‘+ en/of’ om twee dingen te checken.",
    walkthrough:
      "Herhaal tot de batterij: als omlaag een ster ligt of rechts niet vrij is: omlaag, anders: rechts.",
    boards: dropBoards(mulberry32(44), { mark: "star", endDown: true }),
  },
  {
    id: "l5",
    planet: 5,
    name: "En of of?",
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
    hint: "Speurneus! Bliep rijdt nu naar links. Eén woordje in de regel klopt niet. Moeten allebei waar zijn, of is één genoeg?",
    walkthrough:
      "Verander ‘en’ in ‘of’: als omlaag een ster ligt of links niet vrij is: omlaag, anders: links.",
    boards: dropBoards(mulberry32(45), { mark: "star", endDown: true }).map(flipH),
  },
  {
    id: "l6",
    planet: 5,
    name: "Andersom met en",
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
    hint: "Nu klimt Bliep naar boven. Denk andersom: wanneer mag Bliep naar rechts? Dan moeten twee dingen waar zijn.",
    walkthrough:
      "Herhaal tot de batterij: als omhoog geen ster ligt en rechts vrij is: rechts, anders: omhoog.",
    boards: dropBoards(mulberry32(46), { mark: "star", endDown: true }).map(flipV),
  },
  {
    id: "l7",
    planet: 5,
    name: "Duiken",
    par: 5,
    solution: [{ until: [{ if: "down", sense: "star", then: ["down", "up"], else: [] }, "right"] }],
    until: true,
    cond: true,
    logic: true,
    starSensor: true,
    hint: "Ligt er een ster onder Bliep? Duik erin en kom terug. Daarna verder naar rechts.",
    walkthrough: "Herhaal tot de batterij: als omlaag een ster ligt: omlaag, omhoog. Daarna rechts.",
    boards: [
      ["R......B", "#*##.*#."],
      ["R.....B", ".#.*#*#"],
      ["R....B", "*.#*.#"],
    ],
  },
  {
    id: "l8",
    planet: 5,
    name: "Rots of ster",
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
    hint: "Bliep glijdt naar beneden. Soms ligt er een ster opzij, soms een rots onder hem. Kan één korte regel alles?",
    walkthrough:
      "Herhaal tot de batterij: als rechts een ster ligt of omlaag niet vrij is: rechts, anders: omlaag.",
    boards: dropBoards(mulberry32(48), { mark: "mix" }).map(transpose),
  },
  {
    id: "l9",
    planet: 5,
    name: "Boven en onder",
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
    hint: "Sterren boven én onder de weg. Haal ze allemaal op. Er zijn meerdere goede regels!",
    walkthrough:
      "Herhaal tot de batterij: als omhoog een ster ligt: omhoog, omlaag. Als omlaag een ster ligt: omlaag, omhoog. Daarna rechts.",
    boards: [
      ["..*...*.", "R......B", ".*..*..."],
      [".*.*...", "R.....B", "...*.*."],
      ["....*.", "R....B", "..*..."],
    ],
  },
  {
    id: "l10",
    planet: 5,
    name: "Logica-poort",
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
    hint: "Eindbaas! Bij elke Start een nieuw pad, soms omhoog, soms omlaag. Omlaag gaat Bliep bij een ster onder hem of een rots voor hem. Omhoog alleen bij een ster.",
    walkthrough:
      "Herhaal tot de batterij: als omlaag een ster ligt of rechts niet vrij is: omlaag. Anders: als omhoog een ster ligt: omhoog, anders: rechts.",
  },
];
