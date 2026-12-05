# Maths universe: 10 planets × 10 missions (prototype)

Prototype design for the maths universe (`rekenwereld`). Playable behind `?proto=kaart`; the code lives in `src/app/prototype-rekenen/`, with the model in `mathModel.ts`.

## Planets

Each planet teaches one skill. Its missions use a primary game and a twist game. Planet 10 mixes every skill that is switched on.

| # | Planet | Skill | Primary game | Twist game | Open when |
|---|---|---|---|---|---|
| 1 | Tellen | Complement to 10 (`6 + ? = 10`) | Tankstation | Splitsstation | always |
| 2 | Tien | Number bonds up to 10 | Splitsstation | Tankstation | always |
| 3 | Plusmin | + and − up to 10 | Getallenbaan | Meteorietenregen | + or − |
| 4 | Brug | Bridging 10 (`7 + 5` via 10) | Getallenbaan | Meteorietenregen | + or −, up to 20 |
| 5 | Twintig | + and − up to 20, bonds up to 20 | Splitsstation | Getallenbaan | + or −, up to 20 |
| 6 | Honderd | Tens and ones | Vrachtruim | Meteorietenregen | up to 100 |
| 7 | Sprong | Bridging a ten up to 100 (`38 + 5`) | Getallenbaan | Meteorietenregen | + or −, up to 100 |
| 8 | Tafels | Times tables | Vrachtruim | Meteorietenregen | ×, at least one table |
| 9 | Delen | Division tables | Vrachtruim | Meteorietenregen | :, at least one table |
| 10 | Bliksem | Everything switched on | Meteorietenregen | Bliep rekent fout | always |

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

If a game cannot show one of the combined skills, the mission falls back to Bliep rekent fout, which can show any sum.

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

Set by a parent or teacher on "Wat kent {name} al?":

- **Numbers up to** 10, 20 or 100.
- **Operations**: +, −, ×, :. With only + on, every generated sum is a sum; with only −, a difference.
- **Tables**: any set from 1 to 10, with presets (2, 5 and 10; 1 to 5; all). × and : use only these.

The settings screen shows six example sums and which planets are open, both live. The config drives three things:

1. which planets are open;
2. which sums every generator makes (the times and division planets pick only from the chosen tables);
3. what planet 10 mixes.

## Open questions

- Per pilot, or per device? The prototype keeps one config in memory.
- Should the settings sit behind the parent check that guards analytics?
- Star rules for timed rounds: currently 15 hits per minute for ★★★ and 8 for ★★, scaled to the round length.
- Daily missions for maths: three meteor rounds drawn from the config, like the coding daily missions?
