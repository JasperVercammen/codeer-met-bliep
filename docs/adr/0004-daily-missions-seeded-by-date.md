# 0004. Daily missions generated from the date

- Status: Accepted
- Date: 2026-12-04 (recorded afterwards)

## Context

We want a reason to come back every day, without a server to publish new content.

## Decision

Every day has three missions (easy, medium, hard), generated in `src/universes/coding/levels/daily.ts` with a seeded random generator (`mulberry32`) whose seed comes from the date. Everyone gets the same missions on the same day. Consecutive days played form a streak. `?dag=YYYY-MM-DD` shows another day, for testing.

## Consequences

- Endless content, offline, with no backend.
- Generators must always produce solvable missions; tests check 28 days.
- The generator also writes Dutch sentences for the walkthrough, which must be reworked for translation.
