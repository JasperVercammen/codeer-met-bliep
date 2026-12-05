# Codeer met Bliep

A game in which young children program a robot, Bliep, and learn to think like a programmer. The game is played in Dutch; this glossary uses English terms, each with its Dutch name for looking it up from the game.

## Shared

**Bliep**:
The robot the child programs, and the guide who talks to the child.
_Dutch_: Bliep

**Pilot**:
One child on a device, with a name, a robot and their own progress. A device holds up to eight.
_Dutch_: piloot
_Avoid_: player, user, child, account

**Robot**:
The colour variant of Bliep a pilot picks.
_Dutch_: robot

**Universe**:
A self-contained game inside the app with its own content and gameplay, sharing pilots, stars and look with the others. Coding is the only one today.
_Dutch_: universum
_Avoid_: module, mode, app

**Mission control**:
The home screen, from which a pilot picks what to play.
_Dutch_: missiecentrum
_Avoid_: home, menu

**Star**:
The score for a finished mission, one to three.
_Dutch_: ster, ★
_Avoid_: points, score

**Rank**:
A title a pilot earns from their total number of stars, from Space cadet to Milky Way legend.
_Dutch_: rang (Ruimtecadet … Melkweglegende)
_Avoid_: level, badge

**Secret code**:
A hidden way to unlock every planet.
_Dutch_: geheime code

**Analytics**:
Opt-in anonymous usage counts, only after a parent agrees.
_Dutch_: tellen, meetellen
_Avoid_: counting, tracking

## Coding universe

### Missions

**Planet**:
A group of ten missions that teaches one idea.
_Dutch_: planeet
_Avoid_: world, chapter

**Mission**:
One puzzle: one or more boards, the blocks allowed, and a reference solution.
_Dutch_: missie
_Avoid_: level, puzzle, exercise

**Boss mission**:
The tenth and hardest mission of a planet.
_Dutch_: eindbaas
_Avoid_: final level

**Bug hunt**:
A mission that starts with a broken program; the pilot fixes it with as few changes as possible.
_Dutch_: speurneus
_Avoid_: sleuth, debug level

**Daily mission**:
One of three missions generated for each day: easy, medium and hard.
_Dutch_: dagmissie, uitdaging van de dag (makkelijk, gemiddeld, moeilijk)
_Avoid_: challenge

**Streak**:
The number of days in a row a pilot finished a daily mission.
_Dutch_: reeks

**Generated mission**:
A mission whose boards are drawn anew at every run.
_Dutch_: —
_Avoid_: random level

**Star map**:
The route past the planets on which a rocket flies to the chosen mission.
_Dutch_: sterrenkaart, sterrenreis
_Avoid_: star journey, level select

**Drawing board**:
Free play in which Bliep draws coloured lines.
_Dutch_: tekenblad
_Avoid_: free mode, sandbox

### Scoring

**Par**:
The number of blocks, or of changes in a bug hunt, that still earns three stars.
_Dutch_: —
_Avoid_: best, target

**Reference solution**:
A known program that solves a mission in par.
_Dutch_: —
_Avoid_: answer, sol

**Must-fail program**:
A program that must not solve a mission, proving the planet's new idea is really needed.
_Dutch_: —
_Avoid_: bad program

### Help

**Lesson**:
A short demo plus a practice board, shown once when a new block first appears.
_Dutch_: uitleg
_Avoid_: explanation, tutorial

**Hint**:
A tip shown on the first tap of the help button.
_Dutch_: hint, tip

**Walkthrough**:
The solution in words, shown on the second tap of the help button.
_Dutch_: —
_Avoid_: howto

**Nudge**:
A planet-wide thinking tip, shown as part of the hint and after the second failed run.
_Dutch_: —

**Feature**:
Something a mission uses that a lesson can explain: a block, a sensor, a repeat source or "and/or". Coded as a string like `b:loop` or `s:nfree`.
_Dutch_: —

**Lesson frame**:
One step of a lesson animation: which blocks are running, where the robots are, and the question Bliep asks.
_Dutch_: —

**Correct choice**:
The index of the right block among a lesson's practice choices.
_Dutch_: —
_Avoid_: answer

### Programs and blocks

**Program**:
The row of blocks a pilot builds and runs.
_Dutch_: programma

**Block**:
One instruction in a program.
_Dutch_: blok

**Move block**:
A block that moves Bliep one square up, down, left or right.
_Dutch_: omhoog, omlaag, links, rechts

**Turn block**:
A block that moves Bliep forward or turns it, relative to where it faces.
_Dutch_: vooruit, draai links, draai rechts

**Repeat block**:
A block that runs its contents a set number of times.
_Dutch_: herhaal … keer
_Avoid_: loop

**Magic block**:
A block that runs a program the pilot built separately.
_Dutch_: toverblok
_Avoid_: function, procedure

**Repeat-until block**:
A block that repeats its contents until Bliep reaches the battery.
_Dutch_: herhaal tot de batterij

**If block**:
A block that chooses between two branches by what Bliep senses.
_Dutch_: als … dan … anders

**While block**:
A block that repeats its contents for as long as what Bliep senses holds.
_Dutch_: zolang … vrij is

**Sensor**:
A question Bliep asks about a neighbouring square, combinable with not, and, or.
_Dutch_: vrij is, niet, en, of

**Counter**:
A number a program sets, increases and decreases.
_Dutch_: teller
_Avoid_: variable

**Wait block**:
A block that lets one Bliep wait a turn for the other.
_Dutch_: wacht

**Colour block**:
A block that changes the drawing colour on the drawing board.
_Dutch_: kleur

### Board

**Board**:
The grid on which Bliep runs a program.
_Dutch_: bord, speelbord
_Avoid_: map, grid

**Battery**:
The square Bliep must reach to finish a board.
_Dutch_: batterij
_Avoid_: goal, target

**Rock**:
A square Bliep cannot enter.
_Dutch_: rots
_Avoid_: wall, obstacle

**Collectible star**:
A star on the board that Bliep must pick up before the battery counts.
_Dutch_: ster
_Avoid_: star (that is the score)

**Key** and **Door**:
A door opens only by using up a key of its colour.
_Dutch_: sleutel, deur

**Gate**:
A square Bliep may pass while holding both keys (AND-gate) or either key (OR-gate); the keys are kept.
_Dutch_: EN-poort, OF-poort

**Button** and **Button door**:
Standing on a button opens its door.
_Dutch_: knop, knopdeur
