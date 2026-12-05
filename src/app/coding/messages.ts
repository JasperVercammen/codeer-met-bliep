import type { Failure, Outcome } from "../../universes/coding/engine.ts";
import { KEY_COLORS } from "../../universes/coding/defs.ts";

type Blocked = Extract<Failure, { reason: "blocked" }>;

const BLOCKED: Record<string, string> = {
  otherBliep: "Bonk! De twee Blieps botsen tegen elkaar. Kan er eentje even wachten?",
  buttonDoor: "Deze deur gaat pas open als een Bliep over de knop is gereden.",
  rock: "Bonk! Bliep botst tegen een rots.",
  edge: "Oeps! Daar is de rand van het bord. Bliep kan daar niet verder.",
};

function blockedMessage(failure: Blocked) {
  if (failure.why === "door") {
    const name = KEY_COLORS[failure.color as keyof typeof KEY_COLORS].name;
    return `De ${name} deur zit op slot. Pak eerst een ${name} sleutel!`;
  }
  if (failure.why === "gate")
    return failure.gate === "and"
      ? "De EN-poort gaat pas open als Bliep de gele én de blauwe sleutel heeft."
      : "De OF-poort gaat open met een gele of een blauwe sleutel. Bliep heeft er nog geen.";
  return BLOCKED[failure.why];
}

const missing = (left: number) =>
  `Er ${left === 1 ? "ontbreekt nog 1 ster" : "ontbreken nog " + left + " sterren"}.`;

export function failMessage(failure: Failure): string {
  switch (failure.reason) {
    case "blocked":
      return (failure.bot !== undefined ? `Bliep ${failure.bot + 1}: ` : "") + blockedMessage(failure);
    case "empty":
      if (failure.twins) return "Een blok in je programma is nog leeg. Klik erin en kies een blok.";
      return failure.block === "while"
        ? "Je ‘zolang’-blok is nog leeg. Klik erin en kies een blok."
        : "Je ‘herhaal tot’-blok is nog leeg. Klik erin en kies een blok.";
    case "forever":
      return failure.twins
        ? "De Blieps blijven maar doorgaan. Wacht er een voor altijd? Kijk nog eens naar je regel."
        : "Bliep blijft maar doorgaan en komt nooit bij de batterij. Kijk nog eens naar je herhaal-blok.";
    case "tooManySteps":
      return failure.twins
        ? "Dat zijn heel veel stappen! De Blieps stoppen."
        : "Dat zijn heel veel stappen! Bliep stopt na " + failure.max + " stappen.";
    case "nothingHappened":
      return failure.draw
        ? "Er gebeurde niets. Is een blok nog leeg?"
        : "Er gebeurde niets. Is je toverblok of herhaal-blok nog leeg?";
    case "missingStars":
      return (
        (failure.twins ? "De Blieps hebben nog niet alle sterren. " : "Bliep heeft nog niet alle sterren. ") +
        missing(failure.left)
      );
    case "notAtGoal":
      return failure.twins
        ? "Nog niet allebei bij hun eigen batterij. Bliep 1 hoort bij de groene, Bliep 2 bij de blauwe."
        : "Bliep is nog niet bij de batterij. Nog even proberen!";
  }
}

export const outcomeText = (outcome: Outcome) => (outcome === "win" ? "win" : failMessage(outcome));

export const secretCodeMessage = (allOpen: boolean) =>
  allOpen
    ? "Geheime code! Alle werelden zijn nu open. Doe de code nog een keer om ze weer op slot te doen."
    : "Alle werelden zijn weer op slot. Speel ze een voor een vrij!";
