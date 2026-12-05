# 0001. Offline-first PWA with a hand-written service worker

- Status: Superseded by [0007](0007-generated-service-worker.md)
- Date: 2026-12-04 (recorded afterwards; introduced in 802da10)

## Context

Children play on tablets and phones, often in a car or without reliable Wi-Fi. Parents like an app icon on the home screen, but app stores add cost and review cycles.

## Decision

Ship the game as an installable Progressive Web App (`manifest.webmanifest`) with a service worker (`sw.js`) that pre-caches all core files at install time. Pages, scripts and styles are fetched network-first with a cache fallback, so updates arrive as soon as there is a connection. A new `VERSION` clears old caches.

## Consequences

- The whole game works offline after the first visit.
- Every new file must be added to `CORE` (`tests/offline.test.mjs` checks scripts and stylesheets), and `VERSION` must be bumped to make clients refresh their cache.
- A move to a bundler (see [0005](0005-react-vite-typescript-for-the-ui.md)) would replace the hand-written list with a generated one.
