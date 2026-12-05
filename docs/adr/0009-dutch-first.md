# 0009. Dutch first, child-friendly language

- Status: Accepted. Amended by [0010](0010-react-vite-typescript-for-the-ui.md) (English code identifiers) and [0011](0011-internationalisation-with-own-dictionaries.md) (more languages) if those are accepted.
- Date: 2026-12-04 (recorded afterwards)

## Context

The game was made for Dutch-speaking children, most of them beginning readers.

## Decision

All player-facing text is Dutch: short sentences, everyday words, Bliep speaking directly to the child. Code identifiers and data keys often use the Dutch game terms too (`tellen`, `piloten`, `speurneus`); the [glossary](../../GLOSSARY.md) maps them to English. Developer documentation is in English.

## Consequences

- The tone fits the audience well.
- Text is written directly in the code, so a second language needs an extraction pass first.
