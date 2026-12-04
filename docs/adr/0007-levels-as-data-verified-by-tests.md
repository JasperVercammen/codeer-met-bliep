# 0007. Levels as data, every level verified by tests

- Status: Accepted
- Date: 2026-12-04 (recorded afterwards)

## Context

Puzzle design is easy to get wrong: a mission that cannot be solved, a "three-star" count nobody can reach, or a planet whose new idea is not actually needed.

## Decision

Missions are plain JavaScript objects, one file per planet in `js/levels/`. Programs are written as data (`spec`). Each mission carries a reference solution (`sol`), its block count (`best`) and optionally programs that must fail (`bad`). `node --test` runs them all with the real engine and checks, among other things, that every mission is solvable in `best` blocks, that `start` and `bad` fail, that no two missions share a solution, and 28 days of daily missions. See [planeten.md](../planeten.md#tests).

## Consequences

- Missions can be changed with confidence; a broken one makes `node --test` fail.
- Level texts (names, hints, walkthroughs) sit inside the same objects as the puzzle data, which makes translation harder (see [0011](0011-internationalisation-with-own-dictionaries.md)).
- The engine must stay usable without a browser (`headless`, `simulate`), which also makes it easy to keep during a UI rewrite.
