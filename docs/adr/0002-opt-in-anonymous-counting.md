# 0002. Opt-in anonymous counting via GoatCounter

- Status: Accepted
- Date: 2026-12-04 (recorded afterwards; introduced in #11)

## Context

To improve missions we want to know which ones are opened, finished, or need hints. The audience is children, so tracking must be minimal and needs a parent's permission.

## Decision

Bliep asks whether he may count along. Only after an adult says yes (`bliep-tellen` = `ja`) is the GoatCounter script loaded. Events are mission opened, finished with how many stars, hint or solution viewed, drawing board opened. No cookies, no names, no programs. It can be switched off at any time in mission control.

## Consequences

- Useful, anonymous numbers without a backend of our own.
- Only data from families who said yes, so the numbers are a sample, not a census.
- Event names include the mission number, so reordering missions changes what the numbers mean.
