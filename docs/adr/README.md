# Architecture Decision Records

Short notes on decisions that shape the game: what we chose, why, and what it costs. One file per decision, numbered in order. A decision is never edited away: when it changes, a new ADR supersedes it and the old one gets a link to its successor.

ADRs 0002–0009 were written afterwards, in December 2026, to record choices the code already reflects.

| # | Decision | Status |
|---|---|---|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | Accepted |
| [0002](0002-plain-javascript-modules-without-build-step.md) | Plain JavaScript modules, no build step | Accepted (would be superseded by 0010) |
| [0003](0003-offline-first-pwa.md) | Offline-first PWA with a hand-written service worker | Accepted |
| [0004](0004-no-accounts-everything-stays-in-the-browser.md) | No accounts, no backend: everything stays in the browser | Accepted |
| [0005](0005-several-pilots-per-device.md) | Several pilots per device, each with their own storage keys | Accepted |
| [0006](0006-opt-in-anonymous-counting.md) | Opt-in anonymous counting via GoatCounter | Accepted |
| [0007](0007-levels-as-data-verified-by-tests.md) | Levels as data, every level verified by tests | Accepted |
| [0008](0008-daily-missions-seeded-by-date.md) | Daily missions generated from the date | Accepted |
| [0009](0009-dutch-first.md) | Dutch first, child-friendly language | Accepted (amended by 0010 and 0011 if accepted) |
| [0010](0010-react-vite-typescript-for-the-ui.md) | React, Vite and TypeScript for the UI | Proposed |
| [0011](0011-internationalisation-with-own-dictionaries.md) | Internationalisation with our own dictionaries | Proposed |
| [0012](0012-maths-universe-focused-on-practice.md) | A maths universe focused on practice | Proposed |

## Template

```markdown
# NNNN. Title

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context
What forces are at play, and why a decision is needed.

## Decision
What we do.

## Consequences
What gets easier, what gets harder, and what we give up.
```
