# 0001. Record architecture decisions

- Status: Accepted
- Date: 2026-12-04

## Context

The game grew quickly: ten planets, daily missions, lessons, several pilots and analytics, all within a few days. The reasons behind choices like "no build step" or "no accounts" lived only in commit messages and conversations. With a framework migration, a second language and a second universe coming, those reasons need to be easy to find and to question.

## Decision

Keep Architecture Decision Records in `docs/adr/`, one short Markdown file per decision, using the template in the [README](README.md). Proposed decisions are written down before the work starts, so they can be discussed in the matching GitHub issue.

## Consequences

- New contributors (and AI assistants) can read why things are the way they are.
- Changing a decision means writing a new ADR, which takes a few minutes.
