# 0003. Levels as data, every level verified by tests

- Status: Accepted
- Date: 2026-12-04 (recorded afterwards)

## Context

Puzzle design is easy to get wrong: a mission that cannot be solved, a "three-star" count nobody can reach, or a planet whose new idea is not actually needed.

## Decision

Missions are plain objects, one file per planet in `src/universes/coding/levels/`. Programs are written as data (`spec`). Each mission carries a reference solution (`solution`), its block count (`par`) and optionally programs that must fail (`mustFail`). `npm test` runs them all with the real engine and checks, among other things, that every mission is solvable in `par` blocks, that `start` and `mustFail` fail, that no two missions share a solution, and 28 days of daily missions. See [planeten.md](../planeten.md#tests).

## Consequences

- Missions can be changed with confidence; a broken one makes `npm test` fail.
- Level texts (names, hints, walkthroughs) sit inside the same objects as the puzzle data, which makes translation harder (see [0006](0006-internationalisation-with-own-dictionaries.md)).
- The engine must stay usable without a browser (`runHeadless`, `simulate`), which also makes it easy to keep during a UI rewrite.
