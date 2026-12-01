# Planetenplan: 10 planeten × 10 missies

Existing levels are referenced by their `id` in `LEVELS`. **new** = still to build. Keeping ids stable keeps saved stars (`bliep-v1` is keyed by id).

## Rhythm per planet

| Slot | Role |
|---|---|
| 1 | Introduce the new block |
| 2–3 | Practise |
| 4 | Twist |
| 5 | **Speurneus**: a broken program is prefilled, the kid fixes it |
| 6–7 | Combine with earlier planets |
| 8 | Fewest blocks |
| 9 | Free: several valid solutions |
| 10 | Boss |

Existing levels don't always fit their slot exactly. Order within a planet follows difficulty first.

## Overview

| # | Planet | Concept | New blocks | Existing | New |
|---|---|---|---|---|---|
| 1 | Stappen | Order of steps | Arrows | 7 | 3 |
| 2 | Herhalen | Loops | Repeat | 5 | 5 |
| 3 | Toverblok | Functions | Toverblok | 5 | 5 |
| 4 | Slimme Bliep | Conditions | Repeat until, if … else | 10 | 0 |
| 5 | Logica | And, or, not | `niet`, `en`, `of`, star sensor | 10 | 0 |
| 6 | Draaien | Robot's point of view | Forward, turn left, turn right | 6 | 4 |
| 7 | Sleutels | State | Keys, doors, gate doors | 5 | 5 |
| 8 | Tellen | Variables | While, counter, compare | 5 | 5 |
| 9 | Doolhof | Algorithms | Random mazes | 1 | 9 |
| 10 | Tweeling | Running at the same time | Two Blieps, signal | 0 | 10 |
| | | | **Total** | **54** | **46** |

## 1. Stappen — arrows only

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | Eerste stapjes | `0` | Three times right |
| 2 | Naar beneden | `1` | Three times down |
| 3 | De bocht | `2` | Right, then down |
| 4 | Rotsen! | `3` | Go around a rock |
| 5 | Verkeerde pijl | `bug1` | Speurneus: one arrow points the wrong way |
| 6 | Sterren sparen | `4` | Collect stars on the way |
| 7 | Omweg | new | Stars on both sides: choose an order |
| 8 | Kortste weg | new | Two routes, the stars only reward the short one |
| 9 | Vier hoeken | new | Free: visit all four corner stars in any order |
| 10 | Het doolhof | `5` | Boss: long maze |

## 2. Herhalen — repeat block

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | Herhaal-blok | `6` | Repeat 7× right |
| 2 | Hoge toren | new | Repeat down, vertical board |
| 3 | De trap | `7` | Repeat: right, down |
| 4 | Lange hoek | `8` | Two loops in a row |
| 5 | Eén te veel | new | Speurneus: repeat count off by one, Bliep hits a rock |
| 6 | Zigzag | `9` | Repeat: right, right, down |
| 7 | Rondje om de rots | new | Loop around a block of rocks back to the start |
| 8 | Zuinig | new | Long path that only reaches best with a 3-arrow loop |
| 9 | Patroon | new | Free: star pattern, any loop that fits |
| 10 | Meesterproef | `10` | Boss: loop inside a loop |

## 3. Toverblok — own block

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | Het toverblok | `11` | Toverblok: right, right, down |
| 2 | Om de rotsen | `12` | Toverblok to hop over rocks |
| 3 | Hobbelpad | `hobbel` | Rocks at uneven distances |
| 4 | Tover-herhaal | new | Repeat 4× toverblok |
| 5 | Kapot toverblok | new | Speurneus: program is right, toverblok is wrong |
| 6 | Grote trap | `13` | Big steps with small steps in between |
| 7 | Drie torens | `torens` | Loops inside the toverblok |
| 8 | Kasteelmuur | new | Battlement pattern: best only with toverblok + repeat |
| 9 | Bouwplaats | new | Free: many stars, design your own toverblok |
| 10 | Toverkasteel | new | Boss: toverblok + nested loops |

## 4. Slimme Bliep — conditions

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | Hoe ver? | `14` | Repeat until the battery, 3 boards |
| 2 | Trappen | `15` | Repeat until with two steps |
| 3 | Als … dan | `16` | First if … else |
| 4 | Glijbaan | `glij` | Same rule, transposed boards |
| 5 | Omgedraaid | `bug3` | Speurneus: then and else are swapped |
| 6 | Omhoog! | `omhoog` | Rule going up |
| 7 | Boven of onder? | `17` | If inside else |
| 8 | Slalom | `slalom` | If inside else, other boards |
| 9 | Over de rotsen | `rotsen` | Detour in else |
| 10 | Verrassingsbord | `18` | Boss: random boards |

## 5. Logica — niet, en, of

Only fixed directions; keys and the counter don't exist yet. Boards come from `dropBoards` with a fixed seed, so everyone gets the same ones.

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | Niet vrij | `l1` | `als rechts niet vrij is: omlaag`, then `rechts` |
| 2 | Zijstapje | `l2` | Same rule sliding down |
| 3 | Sterrenspoor | `l3` | Star sensor: follow the stars on an open board |
| 4 | Ster of muur | `l4` | `als omlaag een ster ligt of rechts niet vrij is` |
| 5 | En of of? | `l5` | Speurneus: `en` used where `of` is needed |
| 6 | Andersom met en | `l6` | Same boards, rule turned around with `en` |
| 7 | Duiken | `l7` | Dive for a star below and come back |
| 8 | Rots of ster | `l8` | Rocks and stars mixed: one 4-block rule |
| 9 | Omhoog denken | `l9` | Free: climbing boards, several valid rules |
| 10 | Logica-poort | `l10` | Boss: random boards at every Start |

## 6. Draaien — robot's point of view

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | Kijk goed! | `d1` | Forward, turn right |
| 2 | Linksaf | `d2` | Starts facing up |
| 3 | Slingerweg | `d3` | Left and right turns |
| 4 | Achterom | new | Bliep faces the wrong way: turn twice first |
| 5 | Spiegelbeeld | new | Speurneus: left and right are swapped |
| 6 | Draaitrap | `d4` | Repeat: forward, right, forward, left |
| 7 | Rondje | `d5` | Square with nested repeat |
| 8 | Keer om | new | Toverblok "turn around" reused |
| 9 | Kijk vooruit | new | Relative sensor with `en`/`niet` |
| 10 | Links of rechts? | `d7` | Boss: forward, else left, else right |

## 7. Sleutels — state

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | De sleutel | `k1` | Key first, then the door |
| 2 | Twee kleuren | `k2` | Two keys, two doors |
| 3 | Heen en terug | `k3` | Detour for the key |
| 4 | Sleutelgang | `k4` | Repeat: key, door |
| 5 | Deur dicht | new | Speurneus: Bliep reaches the door before the key |
| 6 | Sleutel-toverblok | `k5` | Toverblok for key + door |
| 7 | Dubbele poort | new | Gate door: red **and** blue key |
| 8 | Keuzepoort | new | Gate door: red **or** blue key, take the short route |
| 9 | Draaisleutels | new | Free: keys with turn blocks only |
| 10 | Sleutelkasteel | new | Boss: keys, gates and conditions |

## 8. Tellen — variables

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | Zolang het kan | `c1` | While right is free |
| 2 | Sterrenteller | `c2` | Repeat ★ times |
| 3 | Dubbel zoveel | `c5` | ★ times two steps |
| 4 | Groeiende trap | `c3` | Counter grows each round |
| 5 | Begint bij nul | new | Speurneus: counter starts at 0 instead of 1 |
| 6 | Spiraal | `c4` | Counter + turning |
| 7 | Tel en kijk | new | `zolang teller < 3 en rechts vrij` |
| 8 | Aftellen | new | Counter − 1, shrinking staircase |
| 9 | Tel-tekening | new | Free: draw a growing pattern |
| 10 | Rekenmeester | new | Boss: counter, while and conditions |

## 9. Doolhof — algorithms

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | Volg de muur | `d6` | Forward, else turn right |
| 2 | Rechterhand | new | Right-hand rule on 3 mazes |
| 3 | Linkerhand | new | Same with the left hand |
| 4 | Doodlopend | new | Dead ends: turn around |
| 5 | Verkeerde volgorde | new | Speurneus: forward checked before right |
| 6 | Sterrendoolhof | new | Collect stars on the way |
| 7 | Sleuteldoolhof | new | Key somewhere in the maze |
| 8 | Kortste regel | new | Fewest blocks for the wall rule |
| 9 | Eigen regel | new | Free: any rule that solves 3 random mazes |
| 10 | Het grote doolhof | new | Boss: large random mazes |

## 10. Tweeling — running at the same time

| # | Level | Source | Idea |
|---|---|---|---|
| 1 | Twee Blieps | new | Same program, each to their own battery |
| 2 | Spiegelpad | new | Two mirrored boards |
| 3 | Eén rots | new | Rock on one side only: needs a condition |
| 4 | Niet botsen | new | The Blieps may not land on the same square |
| 5 | Kapot seintje | new | Speurneus: wait comes after the move |
| 6 | Seintje | new | `wacht op seintje` / `geef seintje` |
| 7 | Knop voor de ander | new | One Bliep opens a door for the other |
| 8 | Sterren delen | new | Collect all stars together, fewest blocks |
| 9 | Samenwerken | new | Free: any plan that works |
| 10 | Melkwegfinale | new | Boss: everything combined |

## Engine work

| Feature | Needed for |
|---|---|
| Gate doors (and / or) | 7 |
| Compare (`teller < n`) and counter − 1 | 8 |
| Maze generator | 9, daily challenges |
| Two robots, `wacht op seintje` / `geef seintje`, button tiles | 10 |
| Split Stappen into Stappen + Herhalen, add Doolhof and Tweeling to `WORLDS` | 2, 9, 10 |
| Daily challenge generator per new concept | all |
