# Architecture

Codeer met Bliep is a static, offline-first web app: React and TypeScript, built with Vite, served from GitHub Pages under `/codeer-met-bliep/`. There is no server. Everything a player owns lives in `localStorage`.

```
index.html ─▶ src/app/main.tsx ─▶ App ─▶ screens ─┬─▶ src/app/coding   (mission screen, session, lessons)
                                                  ├─▶ src/app/canvas   (space and board drawing)
                                                  └─▶ src/app/extras   (analytics question, secret code, install)
                         ▲
        hooks.ts (useSyncExternalStore)
                         │
src/core            pilots, settings, store, sound, ranks, analytics, i18n
src/universes/coding engine, program, editing, levels, progress, features, lessons, defs
```

## Layers

**`src/core/`**: things every universe shares. Plain TypeScript modules with no React. They own their state, write it to `localStorage` and tell listeners through a small signal (`store.ts`). They also listen to `storage` events, so two open tabs stay in sync.

- `pilots.ts`: the pilots on this device and which one is playing. Per-pilot keys are `bliep-v1`, `bliep-laatste` and `bliep-uitleg` (and `bliep-reken`, `bliep-reken-kent`, `bliep-reken-laatste` for the maths prototype), with a `~<pilotId>` suffix for every pilot except the first.
- `settings.ts`: sound (`bliep-geluid`), all planets open (`bliep-alles`) and the language (`bliep-taal`, defaulting to the browser language).
- `i18n/`: `t(key, params)` with one dictionary per language (`nl.ts`, `en.ts`); entries with `one`/`other` are plurals picked by `Intl.PluralRules`. `nl.ts` defines the keys and `en.ts` must have all of them. See [ADR 0006](docs/adr/0006-internationalisation-with-own-dictionaries.md).
- `analytics.ts`: opt-in counting via GoatCounter (`bliep-tellen`). See [ADR 0002](docs/adr/0002-opt-in-anonymous-counting.md).
- `sound.ts`, `ranks.ts`, `store.ts`.

**`src/universes/coding/`**: the coding game, without UI. It runs in Node too, which is how the tests check every mission.

- `engine.ts` holds the world and runs a program step by step as a generator (`play()`). It returns events and reason codes; it never plays sound or builds sentences.
- `program.ts` is the program tree, built from mission specs; it also counts changes for bug hunts.
- `editing.ts` edits a workspace (main program plus magic block). It is pure and takes the workspace as an argument.
- `levels/` holds the missions as data: one file per planet, generators for random boards, and daily missions seeded by date. Their names, hints, walkthroughs and tips live per language in `levels/text/` (`nl.ts`, `en.ts`), keyed by mission id ([ADR 0003](docs/adr/0003-levels-as-data-verified-by-tests.md), [0004](docs/adr/0004-daily-missions-seeded-by-date.md)).
- `progress.ts` (stars, unlocking, streaks), `features.ts` (which blocks a mission uses or introduces), `lessons.ts` (the lesson for each new block; its texts per language in `lessons/text/`), `defs.ts` (block icons and colours), `text.ts` (block, condition and colour names in the current language).

**`src/app/`**: the React UI.

- `App.tsx` holds the current screen (title → mission control → star map → mission → finish) and saves stars when a mission is won.
- `route.ts` puts the current screen in the address bar, so links, reloads and the back button work. Routes live in the hash because GitHub Pages only serves `index.html`: `#/basis`, `#/sterrenkaart/<missionId>`, `#/missie/<missionId>`, `#/tekenblad` and `#/gelukt/<missionId>` (the score is kept in `history.state`). Every screen is a history entry; `resolve()` checks a screen before it is shown, so a locked mission opens the star map, an unknown or past daily mission opens mission control, and nothing but the title opens without a pilot. Back buttons in the app step back through history when that is where they lead. The maths prototype keeps its own `?proto=` parameters and checks that a mission is unlocked in the same way.
- `hooks.ts` exposes core state to React with `useSyncExternalStore`. There is no state library. `useT()` returns `t` and re-renders the component when the language changes; `components/Rich.tsx` renders a translation with `<b>`, `<u>` or custom tags.
- `coding/session.ts` (`MissionSession`) is the state of one open mission or the drawing board: the program, the selected drop target, the run loop, hints and messages. Components subscribe to it with `useSyncExternalStore`. Programs are kept per mission in memory while the page is open.
- `screens/` holds the title (pilots), mission control and star map screens; `components/` the pieces they share (starfield, robots, sound button, click and shake feedback).
- `extras/` holds the analytics question, the secret code and the home-screen install.
- `canvas/` holds the canvas drawing for space, the star map and the board. It is plain JavaScript wrapped in components that own a canvas ref.
- `game.css` holds all the styling.

## Data flow in a mission

1. `MissionScreen` creates a `MissionSession` for the mission index (or `null` for the drawing board).
2. Tapping or dragging a block calls `session.addBlock` / `session.move` / `session.act`. These edit the workspace through `editing.ts` and reset the board.
3. `session.run()` drives `engine.play()`. Each step updates the highlighted block and the board, and maps events to sounds (`sounds.ts`). A failure becomes a Dutch sentence (`messages.ts`).
4. On a win, `onWin` hands a `WinInfo` to `App`. `App` saves the best score through `progress.ts` and shows `FinishScreen`.

## Offline and deploy

`vite-plugin-pwa` generates `sw.js` with every built file precached, except the hidden maths prototype chunk (`Prototype-*`, see [docs/rekenen-planeten.md](docs/rekenen-planeten.md)). The service worker is registered from `main.tsx` in production builds only ([ADR 0001](docs/adr/0001-offline-first-pwa.md)). Pushing to `main` runs `.github/workflows/deploy.yml`: typecheck, tests, build, then deploy to GitHub Pages. Pull requests run the same checks in `check.yml`.

## Tests

Vitest runs the files under `tests/`:

- engine and missions in Node: every mission is solvable, golden traces in `tests/golden.json` stay stable, and the unlock and star rules hold
- React screens in jsdom (`tests/app/`): every mission solved through `MissionSession`, every palette block rendered, drag-and-drop, lessons, the title, mission control and the extras
