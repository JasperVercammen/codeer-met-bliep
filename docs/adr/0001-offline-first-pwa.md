# 0001. Offline-first PWA with a generated service worker

- Status: Accepted
- Date: 2026-12-05

## Context

Children play on tablets and phones, often in a car or without reliable Wi-Fi. Parents like an app icon on the home screen, but app stores add cost and review cycles. The game is built with Vite, which gives built files content hashes in their names, so the files to cache cannot be listed by hand. Installed copies register the worker at `/codeer-met-bliep/sw.js`, and progress lives in `localStorage`.

## Decision

Ship the game as an installable Progressive Web App (`public/manifest.webmanifest`). `vite-plugin-pwa` generates the service worker with Workbox (`generateSW`), configured in `vite.config.js`:

- It is written to `sw.js` next to `index.html`, the URL and scope installed copies registered, and `src/app/main.tsx` registers it.
- It pre-caches every built HTML, JS, CSS, SVG, PNG and manifest file except the `?proto` prototype chunk (`Prototype-*`), and answers every navigation (also with `?dag=`) with the cached `index.html`.
- `skipWaiting` and `clientsClaim`: a new worker takes over right away; Workbox removes outdated pre-cache entries.
- Google Fonts are cached stale-while-revalidate in `bliep-fonts`.

## Consequences

- The whole game works offline after the first visit, with no file list to maintain.
- Files are served cache-first: after a deploy, players see the new version on the next load after the new worker has installed.
- The worker does not touch `localStorage`, so progress and pilots carry over.
