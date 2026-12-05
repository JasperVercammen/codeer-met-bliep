# Planeten: 10 planeten × 10 missies

## Rhythm per planet

| Slot | Role |
|---|---|
| 1 | Introduce the new block |
| 2–3 | Practise |
| 4 | Twist |
| 5 | **Speurneus**: a broken program is prefilled (`start`, `startMagic`). The kid runs it first, sees where it fails, then fixes it. ★★★ = fewest changed blocks (edit distance to `start`) |
| 6–7 | Combine with earlier planets |
| 8 | Fewest blocks |
| 9 | Free: several valid solutions |
| 10 | Boss |

Within a planet, difficulty comes before the slot order.

## Mission fields

| Field | Meaning |
|---|---|
| `id`, `planet`, `name` | Stored id (never renamed), planet number (`"dag"` for daily missions), Dutch name |
| `solution`, `magicSolution` | Reference solution and its toverblok; its block count is `par` |
| `par` | Blocks that still earn ★★★ |
| `walkthrough` | The solution in words; when missing it is written from `solution` |
| `hint`, `tip` | First help text and an extra tip shown with the mission |
| `start`, `startMagic` | Speurneus program loaded into the mission |
| `mustFail` | Programs that must fail, so the planet's new idea is needed |
| `noElse` | The als-blok has no ‘anders’; used where ‘niet’ must be learned |
| `boards`, `board`, `generateBoards` | Boards; `generateBoards` makes new boards at every Start |
| `loop`, `func`, `until`, `whileB`, `cond`, `turn`, `wait` | Blocks in the palette |
| `counter`, `countDown` | Counter blocks (`zet teller op`, `teller + 1`; `teller − 1`) |
| `logic`, `starSensor`, `counterSensors` | Sensors: `niet`/`en`/`of`, star, counter is 0 |
| `loopSources` | Extra repeat counts: `"stars"` (★) and `"var"` (teller) |
| `facing` | Direction Bliep faces at the start (turn missions) |
| `daily` | Difficulty of a daily mission: `"e"`, `"m"`, `"h"` |

`dropBoards`, `detourRows`, `starPaths`, `mazeBoards`, `trailMazes` are board generators: seeded with `mulberry32` for fixed boards, `Math.random` for `generateBoards` missions.

## Program spec

Solutions, start programs and must-fail programs are written as a spec: a list of block types (`"right"`, `"fwd"`, `"turnL"`, `"func"`, `"incvar"`, `"wait"`, …) and objects:

| Object | Block |
|---|---|
| `{ loop: 3, body }`, `{ loop: "stars", body }`, `{ loop: "var", body }` | Repeat 3 / ★ / teller times |
| `{ until: [...] }` | Repeat until the battery |
| `{ if: dir, sense, join, second, then, else }` | If … else |
| `{ while: dir, sense, join, second, body }` | While |
| `{ setvar: 2 }` | Set the counter |

`sense` is `free`, `nfree`, `star`, `nstar`, `zero` or `nzero` (default `free`); `join` is `"and"` or `"or"` with `second: { dir, sense }`.

## Stars

At most `par` blocks earns ★★★, a few more ★★, otherwise ★. A herhaal-block whose number can go down by one and still win on every board costs one star (never below ★); every `solution` must avoid this. A block, sensor, loop source (★, teller) or en/of that no earlier level has gets an unlock moment on the previous level's win screen, until the new level has been played. On the new level an uitleg opens once per block (`LESSONS`, seen ids in `localStorage` `bliep-uitleg`): a demo where Bliep says what he checks, then a practice board where the kid picks the missing block. It can be skipped, and the *? Uitleg* button replays it.

## Board tiles

| Tile | Meaning |
|---|---|
| `R` / `B` | Bliep 1 and its battery |
| `r` / `b` | Bliep 2 and its battery (Tweeling) |
| `*` `#` | Star, rock |
| `a` `c` / `A` `C` | Yellow and blue key / door (a door uses up a key) |
| `G` / `O` | EN-gate / OF-gate (keeps the keys) |
| `K` / `D` | Button / door that opens for good once a Bliep drives over the button |

## Tests

`npm test` runs every mission's `solution` on all its boards (50 samples for `generateBoards` missions) with the real engine, checks `par` and ★★★ (dailies too), checks that `start` and `mustFail` fail, and checks 28 days of daily challenges. No two missions share a solution, and no earlier solution on a planet wins a later mission with three stars, checked per set of boards a kid gets. Niet vrij and Zijstapje are checked against every short program without ‘niet’. Every uitleg demo wins, only the right choice solves its practice board, and every block a level introduces has an uitleg. In the React app (`tests/app`), every mission is won through `MissionSession` with its reference solution, and the mission screen shows that solution and exactly the mission's palette blocks.

Golden traces (`tests/golden.test.mjs`) record every step of every mission's `solution`, `start` and `mustFail` programs, and of 28 days of daily missions, in `tests/golden.json`: position, direction, collected stars, keys, counter, button, failure reason and each board's outcome. `generateBoards` boards come from a random source seeded per mission id. Any change in how the engine plays makes this test fail; after a deliberate change, regenerate the fixture with `npm run golden` and review the diff.

## 1. Stappen — Order of steps

New: Arrows

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | Eerste stapjes | `0` | 3 |  |
| 2 | Naar beneden | `1` | 3 |  |
| 3 | De bocht | `2` | 6 |  |
| 4 | Rotsen! | `3` | 6 |  |
| 5 | Verkeerde pijl | `bug1` | 6 | Speurneus |
| 6 | Sterren sparen | `4` | 6 |  |
| 7 | Omweg | `omweg` | 10 |  |
| 8 | Kortste weg | `kort` | 9 |  |
| 9 | Vier hoeken | `hoeken` | 13 |  |
| 10 | Het doolhof | `5` | 12 | Boss |

## 2. Herhalen — Loops

New: Repeat

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | Herhaal-blok | `6` | 2 |  |
| 2 | Hoge toren | `toren` | 2 |  |
| 3 | De trap | `7` | 3 |  |
| 4 | Lange hoek | `8` | 4 |  |
| 5 | Eén te veel | `bug2` | 4 | Speurneus |
| 6 | Zigzag | `9` | 4 |  |
| 7 | Rondje om de rots | `rondje` | 7 |  |
| 8 | Zuinig | `zuinig` | 5 |  |
| 9 | Patroon | `patroon` | 4 |  |
| 10 | Meesterproef | `10` | 5 | Boss |

## 3. Toverblok — Functions

New: Toverblok

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | Het toverblok | `11` | 6 |  |
| 2 | Om de rotsen | `12` | 9 |  |
| 3 | Hobbelpad | `hobbel` | 11 |  |
| 4 | Tover-herhaal | `toverlus` | 8 |  |
| 5 | Kapot toverblok | `bug4` | 5 | Speurneus |
| 6 | Grote trap | `13` | 9 |  |
| 7 | Drie torens | `torens` | 13 |  |
| 8 | Kasteelmuur | `kasteel` | 10 |  |
| 9 | Bouwplaats | `bouw` | 9 |  |
| 10 | Toverkasteel | `toverkasteel` | 9 | Boss |

## 4. Slimme Bliep — Conditions

New: Repeat until, if … else

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | Hoe ver? | `14` | 2 |  |
| 2 | Trappen | `15` | 3 |  |
| 3 | Als … dan | `16` | 4 |  |
| 4 | Glijbaan | `glij` | 4 |  |
| 5 | Omgedraaid | `bug3` | 4 | Speurneus |
| 6 | Omhoog! | `omhoog` | 4 |  |
| 7 | Boven of onder? | `17` | 6 |  |
| 8 | Slalom | `slalom` | 6 |  |
| 9 | Over de rotsen | `rotsen` | 7 | Random boards |
| 10 | Verrassingsbord | `18` | 12 | Random boards |

## 5. Logica — And, or, not

New: `niet`, `en`, `of`, star sensor

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | Niet vrij | `l1` | 4 |  |
| 2 | Zijstapje | `l2` | 4 |  |
| 3 | Sterrenspoor | `l3` | 4 |  |
| 4 | Ster of muur | `l4` | 4 |  |
| 5 | En of of? | `l5` | 4 | Speurneus |
| 6 | Andersom met en | `l6` | 4 |  |
| 7 | Duiken | `l7` | 5 |  |
| 8 | Rots of ster | `l8` | 4 |  |
| 9 | Boven en onder | `l9` | 8 |  |
| 10 | Logica-poort | `l10` | 6 | Random boards |

## 6. Draaien — Robot's point of view

New: Forward, turn left, turn right

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | Kijk goed! | `d1` | 6 |  |
| 2 | Linksaf | `d2` | 7 |  |
| 3 | Slingerweg | `d3` | 9 |  |
| 4 | Achterom | `achterom` | 6 |  |
| 5 | Spiegelbeeld | `bug6` | 9 | Speurneus |
| 6 | Draaitrap | `d4` | 5 |  |
| 7 | Rondje | `d5` | 4 |  |
| 8 | Keer om | `keerom` | 12 |  |
| 9 | Kijk vooruit | `kijk` | 4 |  |
| 10 | Links of rechts? | `d7` | 6 | Boss |

## 7. Sleutels — State

New: Keys, doors, EN/OF gates

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | De sleutel | `k1` | 7 |  |
| 2 | Twee kleuren | `k2` | 10 |  |
| 3 | Heen en terug | `k3` | 10 |  |
| 4 | Sleutelgang | `k4` | 6 |  |
| 5 | Deur dicht | `bug7` | 6 | Speurneus |
| 6 | Sleutel-toverblok | `k5` | 9 |  |
| 7 | Dubbele poort | `poort-en` | 6 |  |
| 8 | Keuzepoort | `poort-of` | 5 |  |
| 9 | Draaisleutels | `draaisleutel` | 11 |  |
| 10 | Sleutelkasteel | `sleutelkasteel` | 8 | Boss |

## 8. Tellen — Variables

New: While, counter, teller − 1, `de teller (niet) 0 is`

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | Zolang het kan | `c1` | 4 |  |
| 2 | Sterrenteller | `c2` | 5 |  |
| 3 | Dubbel zoveel | `c5` | 6 |  |
| 4 | Groeiende trap | `c3` | 7 |  |
| 5 | Begint bij nul | `bug8` | 6 | Speurneus |
| 6 | Spiraal | `c4` | 6 |  |
| 7 | Tel en kijk | `telkijk` | 5 |  |
| 8 | Aftellen | `aftel` | 7 |  |
| 9 | Tel-tekening | `teltekening` | 6 |  |
| 10 | Rekenmeester | `rekenmeester` | 7 | Boss |

## 9. Doolhof — Algorithms

New: Wall-following, islands that trap a hand on the wall, open rooms, star trails

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | Volg de muur | `d6` | 4 |  |
| 2 | Rechterhand | `rechterhand` | 7 |  |
| 3 | Linkerhand | `linkerhand` | 7 |  |
| 4 | Open veld | `doodlopend` | 10 |  |
| 5 | Verkeerde draai | `bug9` | 5 | Speurneus |
| 6 | Slakkenhuis | `sterdoolhof` | 4 |  |
| 7 | Sleutelkamer | `sleuteldoolhof` | 6 |  |
| 8 | Kortste regel | `kortsteregel` | 5 |  |
| 9 | Eigen regel | `eigenregel` | 8 |  |
| 10 | Het grote doolhof | `grootdoolhof` | 6 | Random boards |

## 10. Tweeling — Running at the same time

New: Two Blieps, `wacht`, button doors

| # | Level | id | ★★★ blocks | Kind |
|---|---|---|---|---|
| 1 | Twee Blieps | `tw1` | 2 |  |
| 2 | Samen om de rots | `tw2` | 7 |  |
| 3 | Eén rots | `tw3` | 7 |  |
| 4 | Wacht even | `tw4` | 4 |  |
| 5 | Kapot wachten | `tw5` | 4 | Speurneus |
| 6 | Niet botsen | `tw6` | 6 |  |
| 7 | Knop voor de ander | `tw7` | 6 |  |
| 8 | Sterren delen | `tw8` | 4 |  |
| 9 | Samenwerken | `tw9` | 7 |  |
| 10 | Melkwegfinale | `tw10` | 9 | Boss |


