# 0004. No accounts, no backend: everything stays in the browser

- Status: Accepted
- Date: 2026-12-04 (recorded afterwards)

## Context

The players are young children. Accounts mean passwords, e-mail addresses, privacy obligations and a server to run.

## Decision

There is no backend and no login. Names, progress, programs and settings are stored in the browser's `localStorage`. Every read and write is wrapped in `try/catch`, so the game still runs when storage is blocked.

## Consequences

- Nothing personal leaves the device, which keeps the privacy story simple for parents.
- Free to host as a static site.
- Progress does not move between devices and is lost when browser data is cleared.
- No server-side view of how children play; see [0006](0006-opt-in-anonymous-counting.md) for the limited, opt-in alternative.
