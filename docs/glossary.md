# Glossary

The game is Dutch-first, so the code, the level data and the commit history use Dutch words. This page maps them to English and to where they live in the code.

## Game world

| Term | English | Meaning | In code |
|---|---|---|---|
| **Bliep** | Bliep | The robot the child programs, and the guide who talks to the child | `bliepSVG` in `js/ui/lessons.js` |
| **Piloot** | Pilot, player | One child on the device. Has a name, a robot and their own progress. Up to 8 per device | `js/players.js`, `MAX_PLAYERS` |
| **Robot** | Robot | The colour variant a pilot picks for their Bliep | `ROBOTS` in `js/players.js` |
| **Planeet / wereld** | Planet / world | A group of 10 missions that teaches one idea (Stappen, Herhalen, …, Tweeling) | `WORLDS` in `js/levels/index.js`, one file per planet in `js/levels/` |
| **Missie / level** | Mission / level | One puzzle: boards, allowed blocks, a reference solution | `LEVELS` |
| **Missiecentrum** | Mission control | The home screen: route, daily missions, drawing board, pilot switch | `js/ui/screens.js` |
| **Sterrenkaart / sterrenreis** | Star map / star journey | The 3D route past the planets; the rocket flies to the chosen mission | `js/ui/space.js` |
| **Speurneus** | Sleuth, bug hunter | Mission slot 5: a broken program is preloaded. Run it, see where it fails, fix it with as few changes as possible | `start`, `startFn` on a level; `changesFor`, `fixScore` in `js/program.js` |
| **Eindbaas** | Boss | Mission slot 10 of a planet | |
| **Dagmissie / uitdaging van de dag** | Daily mission | Three generated missions per day: *makkelijk*, *gemiddeld*, *moeilijk* (easy, medium, hard) | `js/levels/daily.js`, `DIFF` |
| **Reeks** | Streak | Number of consecutive days with a daily mission done | `streak()` in `js/state.js` |
| **Ster / ★** | Star | 1–3 per mission. Fewer blocks (or fewer changes for Speurneus) means more stars | `best`, `starsOf` |
| **Rang** | Rank | Title earned from total stars, from *Ruimtecadet* to *Melkweglegende* | `RANKS` in `js/ui/screens.js` |
| **Tekenblad** | Drawing board | Free mode: Bliep draws coloured lines | `S.mode === "draw"` |
| **Uitleg** | Lesson, explanation | Shown once when a new block appears: a demo, then a practice board with multiple choice | `LESSONS` in `js/lessons.js`, `js/ui/lessons.js` |
| **Hint / howto** | Hint / walkthrough | First tap shows a tip (`hint`), the second the solution (`howto`, or `sol` as blocks) | level fields |
| **Nudge** | Nudge | A planet-wide thinking tip after a failed run | `NUDGE` in `js/levels/index.js` |
| **Geheime code** | Secret code | Tap the logo 7× or type `bliep` to unlock all planets | `toggleAllOpen` |
| **Tellen / meetellen** | Counting | Opt-in anonymous analytics via GoatCounter, after a parent says yes | `js/tellen.js`, `tel()` |

## Board

| Term | English | Tile |
|---|---|---|
| **Batterij** | Battery: the goal | `B` (`b` for the second Bliep) |
| **Rots** | Rock | `#` |
| **Ster** | Star to collect | `*` |
| **Sleutel / deur** | Key / door (a door uses up a key) | `a` `c` / `A` `C` |
| **EN-poort / OF-poort** | AND-gate / OR-gate | `G` / `O` |
| **Knop / knopdeur** | Button / door that a button opens | `K` / `D` |

Full tile list: [planeten.md](planeten.md#board-tiles).

## Blocks

| Term | English | Concept taught | Spec key |
|---|---|---|---|
| **omhoog, omlaag, links, rechts** | up, down, left, right | Sequence | `"up"` … |
| **vooruit, draai links, draai rechts** | forward, turn left, turn right | Robot-relative thinking (planet Draaien) | `fwd`, `turnL`, `turnR` |
| **herhaal … keer** | repeat … times | Loops | `{loop:n, body}`; `loop:"stars"` (★ times) or `"var"` (teller times) |
| **toverblok** | magic block | Functions | `func`, `fnSol` |
| **herhaal tot de batterij** | repeat until the battery | Loop with an end condition | `{until:[…]}` |
| **als … dan … anders** | if … then … else | Conditions | `{if:dir, s, then, else}` |
| **vrij is / niet / en / of** | is free / not / and / or | Sensors and logic | `s:"free"`, `"nfree"`, `join:"en"\|"of"` |
| **zolang … vrij is** | while … is free | While-loop | `{w:dir, body}`, `whileB` |
| **teller** | counter | Variables | `setvar`, `incvar`, `decvar` |
| **wacht** | wait | Timing between two Blieps | `wait` |
| **kleur** | colour | Drawing board only | `color` |

## Code

| Term | Meaning |
|---|---|
| `spec` | A program as plain data: an array of strings and block objects. Used for `sol`, `start`, `bad` and lessons |
| `sol` / `best` | Reference solution and its block count; `best` blocks or fewer earns ★★★ |
| `bad` | Programs that must *fail*, so the planet's new idea is really needed |
| `gen` | A level whose boards are regenerated at every Start |
| `G` | The game API the screens use (`js/api.js`, also `window.bliepGame`) |
| `S` | Shared mutable state (`js/state.js`) |
| `progress` | Stars per level id, stored per pilot |

## Planned (not built yet)

| Term | Meaning |
|---|---|
| **Universe** | A self-contained game inside the app with its own content and gameplay, sharing pilots, stars, look and offline support. Today there is one: coding. A maths universe is proposed in [#17](https://github.com/JasperVercammen/codeer-met-bliep/issues/17) |
| **i18n** | Showing the game in more than one language. See [ADR 0006](adr/0006-internationalisation-with-own-dictionaries.md) |
