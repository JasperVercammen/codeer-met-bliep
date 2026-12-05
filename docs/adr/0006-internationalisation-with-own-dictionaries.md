# 0006. Internationalisation with our own dictionaries

- Status: Proposed
- Date: 2026-12-04
- Discussion: [#16](https://github.com/JasperVercammen/codeer-met-bliep/issues/16)

## Context

We want an English version, and later perhaps more languages. Today there are roughly 400–500 player-facing strings written straight into the code, because the game was made Dutch-first: in screens, block labels, lessons and every mission's `name`, `hint` and `walkthrough`. Some sentences are assembled in code (daily walkthroughs in `daily.ts`, failure messages in `src/app/coding/messages.ts`, plural forms in `winText`).

## Decision

- A small `t(key, params)` helper with one dictionary per language (`nl`, `en`). With React ([0005](0005-react-vite-typescript-for-the-ui.md)) a light library such as `i18next` is also fine; the dictionaries stay ours either way.
- Level texts move to per-language files keyed by level id, so puzzle data and text are separate.
- Sentences built in code are rebuilt from translatable fragments with parameters and plural rules (`Intl.PluralRules`).
- Internal values are language-neutral keys (`"and"`, `"rock"`), mapped to text only when shown.
- Language is chosen per device, defaulting to the browser language, and can be changed on the title screen. `<html lang>` follows it.
- A test checks that every key exists in every language.

## Consequences

- Adding a language becomes writing a dictionary file.
- English hints need a native, child-friendly review, not just a translation.
- Analytics events should use level ids, not translated names.
