# 0005. React, Vite and TypeScript for the UI

- Status: Accepted
- Date: 2026-12-04
- Discussion: [#15](https://github.com/JasperVercammen/codeer-met-bliep/issues/15)

## Context

Two big changes are coming: a second language ([0006](0006-internationalisation-with-own-dictionaries.md)) and a second universe, a maths game ([#17](https://github.com/JasperVercammen/codeer-met-bliep/issues/17)). Today the game is plain HTML, CSS and native ES modules without a build step or dependencies. The UI builds HTML from strings, writes code in a very compact style and shares one global API (`G`) and one state object (`S`). That makes it hard for the owner to read the code and to steer changes. Doing the move before the maths universe exists means converting one game instead of two.

The game logic is not fully separate from the UI: `engine.js` and `program.js` read the current mission and programs from `S`, the engine calls `beep` and builds Dutch failure sentences.

## Decision

### UI

- The UI is built from React components, with Vite, in TypeScript.
- No state library. Pilots, progress and settings are plain TypeScript modules, exposed to React through small `useSyncExternalStore` hooks. `S` and `G` are not ported.
- The canvas drawing (star map, board) lives in components that own a canvas ref.
- A Vite PWA plugin generates the service worker; a GitHub Action deploys to GitHub Pages.

### Core

The core is the tested logic: engine, program model, definitions, missions, generators, daily missions, pilots, lessons, features and analytics. It is ported in three separate commits:

1. **Golden traces.** A test runs every mission's reference solution, starting program and must-fail programs, and 28 days of daily missions, through the engine with a seeded random source, and snapshots each step (position, direction, stars, keys, failure reason).
2. **Port.** Mechanical move to TypeScript with types for missions, programs, pilots and progress. Snapshots unchanged.
3. **Readability.** Normal formatting, English identifiers and field names (`sol` → `solution`, `best` → `par`, `howto` → `walkthrough`, `"en"`/`"of"` → `"and"`/`"or"`, …), per module. The engine takes the mission, boards, programs and mode as arguments and returns events (moved, bumped, picked up, waited) that the UI turns into sound. Failures are returned as reason codes; the Dutch sentences move to a message function on the UI side. Snapshots unchanged.

Logic is preserved, not redesigned: a snapshot diff means behaviour changed and the commit is wrong.

Player-facing text stays Dutch and stays where it is; separating it is [0006](0006-internationalisation-with-own-dictionaries.md)'s work, after the React UI is done.

Tests move to Vitest.

### Names

Code is written in English, using the terms in the [glossary](../../GLOSSARY.md). Dutch remains only in player-facing text and in persisted values.

### What must keep working

- Stored values, unchanged: `localStorage` keys `bliep-piloten`, `bliep-v1`, `bliep-laatste`, `bliep-uitleg`, `bliep-tellen`, `bliep-naam`, `bliep-geluid`, `bliep-alles` (with their per-pilot variants), `sessionStorage` key `bliep-lanceer`, and the mission ids and lesson ids stored inside them.
- Offline play and installing as an app.
- The secret code, `?dag=`, the sound setting, drag-and-drop on tablets.

## Consequences

- Components with names and clear inputs are easier to discuss and change, and well-known patterns help both people and AI assistants.
- The core runs without a browser and without React, so the maths universe can reuse pilots, stars and progress directly.
- Golden traces make refactoring the engine safe now and later.
- A build step: serving the folder is not enough to run the game.
- Dependencies to keep up to date.
