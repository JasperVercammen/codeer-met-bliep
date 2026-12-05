# 0005. React, Vite and TypeScript for the UI

- Status: Proposed
- Date: 2026-12-04
- Discussion: [#15](https://github.com/JasperVercammen/codeer-met-bliep/issues/15)

## Context

Two big changes are coming: a second language ([0006](0006-internationalisation-with-own-dictionaries.md)) and a second universe, a maths game ([#17](https://github.com/JasperVercammen/codeer-met-bliep/issues/17)). Today the game is plain HTML, CSS and native ES modules without a build step or dependencies. The UI builds HTML from strings, writes code in a very compact style and shares one global object. That makes it hard for the owner to read the code and to steer changes. Doing the move before the maths universe exists means converting one game instead of two.

## Decision

- Rebuild the **UI layer** (`js/ui/`, `index.html`, `css/`) as React components, built with Vite.
- Use **TypeScript**, so the shape of levels, pilots and progress is written down and checked.
- Keep the **engine, program model, level data and generators** as plain logic, ported to TypeScript with as few changes as possible. The existing tests keep running against them.
- Readability is part of the work: normal formatting, descriptive names, and an `ARCHITECTURE.md` that explains the parts.
- Generate the service worker with a Vite PWA plugin instead of the hand-written list; deploy to GitHub Pages with a GitHub Action.

## Consequences

- Components with names and clear inputs are easier to discuss and change, and well-known patterns help both people and AI assistants.
- One place for shared parts (pilots, stars, map, sound) and one folder per universe.
- A build step: the game no longer runs by just serving the folder.
- Dependencies to keep up to date.
- Existing progress in `localStorage` must keep working: same keys, or a one-time migration.
