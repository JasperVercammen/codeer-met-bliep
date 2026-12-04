# 0012. A maths universe focused on practice

- Status: Proposed
- Date: 2026-12-04
- Discussion: [#17](https://github.com/JasperVercammen/codeer-met-bliep/issues/17)

## Context

Bliep works well as a guide. A second "universe" where Bliep helps children with arithmetic would reuse most of the app: pilots, stars and ranks, the space look, sound, lessons, daily missions, offline support and opt-in counting. The coding gameplay itself (grid board, blocks, engine) does not carry over.

We chose **practice** over conceptual understanding as the main goal: building fluency through short, frequent, repeated exercises.

## Decision

- The app gets a **universe** concept: shared parts plus one folder per universe. Coding is the first, maths the second. Progress is stored per pilot *and* per universe.
- Maths V1 covers addition, subtraction, multiplication and division (tables), in small skill steps (for example "+ up to 10", "+ up to 20 with crossing ten", "table of 3").
- Practice-first means: short rounds, immediate feedback, exercises generated rather than hand-written, more practice on what a child gets wrong, and stars for accuracy and fluency rather than for speed alone.
- The exact format (map, workshop, number line, missions) is still open and is discussed in the issue. Travelling between planets is optional.

## Consequences

- Splitting shared and coding-specific code is needed first, best done together with [0010](0010-react-vite-typescript-for-the-ui.md).
- Generators replace most hand-made content, so tests check generators (answers correct, difficulty within the step) instead of individual missions.
- Timing and repetition need care: pressure can put young children off, so timers should be optional or gentle.
