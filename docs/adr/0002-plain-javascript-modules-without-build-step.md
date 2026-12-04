# 0002. Plain JavaScript modules, no build step

- Status: Accepted. Would be superseded by [0010](0010-react-vite-typescript-for-the-ui.md) if that is accepted.
- Date: 2026-12-04 (recorded afterwards; split into modules in #10)

## Context

The game started as a single `index.html`. It has to run on GitHub Pages, work offline and be easy to start locally.

## Decision

Write plain HTML, CSS and native ES modules (`js/**/*.js`), with no bundler, no framework and no runtime dependencies. Screens build their HTML as template strings. Tests use Node's built-in test runner (`node --test`).

## Consequences

- Any static server runs the game (`python3 -m http.server`). Nothing to install, nothing to upgrade.
- The service worker must list every file by hand (`CORE` in `sw.js`).
- UI code builds HTML from strings and shares one global API (`G`) and state object (`S`). As the UI grows this gets harder to read, to change safely and to translate.
- No type checking: the shape of level data is only described in [planeten.md](../planeten.md) and enforced by tests.
