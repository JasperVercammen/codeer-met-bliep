# 0005. Several pilots per device, each with their own storage keys

- Status: Accepted
- Date: 2026-12-04 (recorded afterwards; introduced in #12)

## Context

Siblings and friends share one tablet. Without accounts ([0004](0004-no-accounts-everything-stays-in-the-browser.md)) there was only one set of progress per browser.

## Decision

A list of up to 8 pilots is kept under `bliep-piloten`. Per-pilot data (`bliep-v1` progress, `bliep-laatste`, `bliep-uitleg`) gets a suffix per pilot (`key~id`). The first pilot keeps the original unsuffixed keys, so existing progress carried over. Removing a pilot asks a sum only an adult can solve.

## Consequences

- Each child keeps their own robot, stars and lessons.
- Any new per-pilot data must use `key()` from `js/players.js` and be added to `PER_PLAYER`, or it will be shared or not cleaned up.
- A second universe must store its progress per pilot in the same way.
