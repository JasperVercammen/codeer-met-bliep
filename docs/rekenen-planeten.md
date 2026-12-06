# Maths universe: 10 planets × 10 missions (prototype)

Prototype design for the maths universe (`rekenwereld`). Playable behind `?proto` (universe choice), `?proto=kaart` (maths map), `?proto=instellingen` or `?proto=missie&missie=3-5` (planet 3, mission 5); the code lives in `src/app/prototype-rekenen/`, with the model in `mathModel.ts` and progress in `mathProgress.ts`. The `?proto` chunk loads lazily and the service worker does not precache it, so players without `?proto` never download it.

Every mission is playable: stars are saved, missions unlock one after another, and the finish card offers the next mission.

## Planets

Each planet teaches one skill. Its missions use a primary game and a twist game. Planet 10 mixes every skill that is switched on.

| # | Planet | Skill | Primary game | Twist game | Open when |
|---|---|---|---|---|---|
| 1 | Tellen | Complement to 10 (`6 + ? = 10`) | Tankstation | Splitsstation | + or − |
| 2 | Tien | Number bonds up to 10 | Splitsstation | Tankstation | + or − |
| 3 | Plusmin | + and − up to 10 | Getallenbaan | Meteorietenregen | + or − |
| 4 | Brug | Bridging 10 (`7 + 5` via 10) | Getallenbaan | Meteorietenregen | + or −, up to 20 |
| 5 | Twintig | + and − up to 20, bonds up to 20 | Splitsstation | Getallenbaan | + or −, up to 20 |
| 6 | Honderd | Tens and ones | Vrachtruim | Meteorietenregen | up to 100 |
| 7 | Sprong | Bridging a ten up to 100 (`38 + 5`) | Getallenbaan | Meteorietenregen | + or −, up to 100 |
| 8 | Tafels | Times tables | Vrachtruim | Meteorietenregen | ×, at least one table |
| 9 | Delen | Division tables | Vrachtruim | Meteorietenregen | :, at least one table |
| 10 | Bliksem | Everything switched on | Meteorietenregen | Bliep rekent fout | at least one other planet open |

A planet whose skill is switched off stays visible on the map, greyed out and marked "nog niet geleerd", and links to the settings.

## Mission rhythm

The same rhythm as the coding planets:

| Slot | Role | Game | Content |
|---|---|---|---|
| 1 | Nieuw | primary | 3 easy tasks |
| 2–3 | Oefenen | primary | 5 tasks |
| 4 | Twist | twist | the same skill in another game |
| 5 | Speurneus | Bliep rekent fout | 4 sheets of 4 sums; find the wrong one, then fix it |
| 6 | Combineren | primary | this skill and the previous planet's |
| 7 | Combineren | twist | this skill and the two previous planets' |
| 8 | Tegen de tijd | Meteorietenregen | 45 s |
| 9 | Raadsel | primary | 6 tasks, no warm-up |
| 10 | Eindbaas | Meteorietenregen | 60 s, this skill and the two previous ones |

If the slot's game cannot show every skill of the mission, the mission is played as Bliep rekent fout, which can show any sum.

Planet 10 has its own list, all drawn from every open skill:

| Slot | Role | Game | Content |
|---|---|---|---|
| 1 | Nieuw | Meteorietenregen | the last three open skills, 8 hits |
| 2 | Oefenen | Meteorietenregen | 60 s |
| 3 | Oefenen | Meteorietenregen | 45 s |
| 4 | Twist | Bliep rekent fout | 4 sheets |
| 5 | Speurneus | Bliep rekent fout | 6 sheets |
| 6 | Combineren | Meteorietenregen | 12 hits |
| 7 | Combineren | Meteorietenregen | 60 s |
| 8 | Tegen de tijd | Meteorietenregen | 40 s |
| 9 | Raadsel | Bliep rekent fout | 8 sheets |
| 10 | Eindbaas | Meteorietenregen | 90 s |

## Games

| Game | Shows | Supports |
|---|---|---|
| Tankstation | Ten-frame of fuel cells and a rocket gauge | complement to 10, bonds up to 10 |
| Getallenbaan | 21 stones from the nearest ten below; Bliep jumps via the ten | + and − up to 10, 20, 100 |
| Splitsstation | Station tower: top number, one porthole per bond | bonds up to 10 and 20 |
| Vrachtruim | Crates: rows of 10 + loose ones, rows × table, crates shared over rockets | tens, ×, : |
| Bliep rekent fout | Bliep's worksheet; one answer is off by 1, 2 or 10 | any sum |
| Meteorietenregen | Endless rain; a missed answer costs a shield and comes back later | any sum; timed (`seconds`) or calm (`goal` hits) |

## What a child knows (`MathConfig`)

Set on "Wat kent {name} al?", reachable from the maths map by anyone, with no parent check:

- **Numbers up to** 10, 20 or 100.
- **Operations**: +, −, ×, :. With only + on, every addition-type task is written as a sum; with only −, as a difference (`10 − 6 = ?` for making 10).
- **Tables**: any set from 1 to 10, with presets (2, 5 and 10; 1 to 5; all). × and : use only these and run up to 10 × the table, whatever "numbers up to" says.

The settings screen shows six example sums and which planets are open, both live. The config drives three things:

1. which planets are open;
2. which sums every generator makes (the times and division planets pick only from the chosen tables);
3. what planet 10 mixes.

## Progress

Saved per pilot, like the coding progress (`~<pilotId>` suffix for every pilot except the first):

| Key | Holds |
|---|---|
| `bliep-reken` | best stars per mission, keyed `planet-slot` |
| `bliep-reken-kent` | the `MathConfig` from "Wat kent {name} al?" |
| `bliep-reken-laatste` | the last planet played, where Bliep waits on the map |

- Every open planet starts open at mission 1; a mission opens once the one before it has a star. "Alle planeten open" in the app settings (`bliep-alles`) opens every mission of every open planet.
- Stars: ★★★ without mistakes, ★★ for one or two, ★ for more. Timed meteor rounds: 15 hits per minute for ★★★ and 8 for ★★, scaled to the round length, ★ for at least one hit. Losing all three shields earns no stars.

## Phones

Every screen scrolls when it is taller than the screen. On narrow screens the number line scrolls sideways and follows Bliep, the number pad is two rows that stay at the bottom, and meteors scale with the width of the sky.

## Open questions

- Star rules for timed rounds: are 15 and 8 hits per minute right for every skill?
- Daily missions for maths: three meteor rounds drawn from the config, like the coding daily missions?
