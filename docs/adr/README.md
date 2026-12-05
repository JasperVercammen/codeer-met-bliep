# Architecture Decision Records

Short notes on decisions that shape the game: what we chose, why, and what it costs. One file per decision, numbered in order. A decision is never edited away: when it changes, a new ADR supersedes it and the old one gets a link to its successor.

ADRs 0001–0004 were written afterwards, in December 2026, to record choices the code already reflects.

| # | Decision | Status |
|---|---|---|
| [0001](0001-offline-first-pwa.md) | Offline-first PWA with a hand-written service worker | Superseded by 0007 |
| [0002](0002-opt-in-anonymous-counting.md) | Opt-in anonymous counting via GoatCounter | Accepted |
| [0003](0003-levels-as-data-verified-by-tests.md) | Levels as data, every level verified by tests | Accepted |
| [0004](0004-daily-missions-seeded-by-date.md) | Daily missions generated from the date | Accepted |
| [0005](0005-react-vite-typescript-for-the-ui.md) | React, Vite and TypeScript for the UI | Proposed |
| [0006](0006-internationalisation-with-own-dictionaries.md) | Internationalisation with our own dictionaries | Proposed |
| [0007](0007-generated-service-worker.md) | Offline-first PWA with a generated service worker | Accepted |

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
