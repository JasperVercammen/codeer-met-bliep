import type { Failure, Outcome } from "../../universes/coding/engine.ts";
import { t, type Key } from "../../core/i18n/index.ts";
import { keyColorName } from "../../universes/coding/text.ts";

type Blocked = Extract<Failure, { reason: "blocked" }>;

const BLOCKED: Record<string, Key> = {
  otherBliep: "fail.otherBliep",
  buttonDoor: "fail.buttonDoor",
  rock: "fail.rock",
  edge: "fail.edge",
};

function blockedMessage(failure: Blocked) {
  if (failure.why === "door") return t("fail.door", { color: keyColorName(t, failure.color as "a" | "c") });
  if (failure.why === "gate") return t(failure.gate === "and" ? "fail.andGate" : "fail.orGate");
  return t(BLOCKED[failure.why]);
}

export function failMessage(failure: Failure): string {
  switch (failure.reason) {
    case "blocked":
      return (
        (failure.bot !== undefined ? t("fail.botPrefix", { bot: failure.bot + 1 }) + " " : "") +
        blockedMessage(failure)
      );
    case "empty":
      if (failure.twins) return t("fail.emptyTwins");
      return t(failure.block === "while" ? "fail.emptyWhile" : "fail.emptyUntil");
    case "forever":
      return t(failure.twins ? "fail.foreverTwins" : "fail.forever");
    case "tooManySteps":
      return failure.twins ? t("fail.tooManyStepsTwins") : t("fail.tooManySteps", { max: failure.max });
    case "nothingHappened":
      return t(failure.draw ? "fail.nothingDraw" : "fail.nothing");
    case "missingStars":
      return t(failure.twins ? "fail.missingStarsTwins" : "fail.missingStars", { count: failure.left });
    case "notAtGoal":
      return t(failure.twins ? "fail.notAtGoalTwins" : "fail.notAtGoal");
  }
}

export const outcomeText = (outcome: Outcome) => (outcome === "win" ? "win" : failMessage(outcome));

export const secretCodeMessage = (allOpen: boolean) => t(allOpen ? "secret.open" : "secret.closed");
