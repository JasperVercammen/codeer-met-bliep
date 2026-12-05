import { useEffect, useRef, useState } from "react";
import { analyticsAnswered, analyticsEnabled, setAnalytics } from "../../core/analytics.ts";
import { Robot } from "../components/Robot.tsx";
import { ROBOTS } from "../../core/pilots.ts";
import { click, shake } from "../components/feedback.ts";
import { Rich } from "../components/Rich.tsx";
import { useT } from "../hooks.ts";

interface Props {
  parent: boolean;
  onDone: () => void;
}

export function AskAnalytics({ parent, onDone }: Props) {
  const t = useT();
  const [grown, setGrown] = useState(parent);
  const [[a, b]] = useState(
    () => [12 + Math.floor(Math.random() * 8), 3 + Math.floor(Math.random() * 7)] as const,
  );
  const yes = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const done = (enabled: boolean | null) => {
    if (enabled !== null) setAnalytics(enabled);
    onDone();
  };
  const doneRef = useRef(done);
  doneRef.current = done;

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") doneRef.current(analyticsAnswered() ? null : false);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  useEffect(() => {
    (grown ? input.current : yes.current)?.focus();
  }, [grown]);

  return (
    <div
      className="ask"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-h"
      onClick={event => {
        if (event.target === event.currentTarget && analyticsAnswered()) done(null);
      }}
    >
      <div className="ask-card panel hazard">
        <Robot robot={ROBOTS[0]} />
        {grown ? (
          <form
            className="ask-say"
            onSubmit={event => {
              event.preventDefault();
              const field = input.current!;
              if (Number(field.value) === a * b) {
                click();
                done(true);
                return;
              }
              field.value = "";
              shake(field);
              field.focus();
            }}
          >
            <p className="kicker">{t("common.forParents")}</p>
            <h2 id="ask-h">{t("analytics.parentTitle")}</h2>
            <p>
              <Rich
                k="analytics.parentText"
                tags={{
                  link: children => (
                    <a href="https://www.goatcounter.com" target="_blank" rel="noopener">
                      {children}
                    </a>
                  ),
                }}
              />
            </p>
            <label className="ask-gate">
              <span>{t("common.grownUpQuestion", { a, b })}</span>
              <input ref={input} inputMode="numeric" maxLength={3} autoComplete="off" />
            </label>
            <div className="ask-btns">
              <button className="sbtn go">{t("analytics.yes")}</button>
              <button
                className="sbtn"
                type="button"
                onClick={() => {
                  click();
                  done(false);
                }}
              >
                {t(analyticsEnabled() ? "analytics.turnOff" : "analytics.no")}
              </button>
            </div>
          </form>
        ) : (
          <div className="ask-say">
            <p className="kicker">{t("analytics.kidKicker")}</p>
            <h2 id="ask-h">{t("analytics.kidTitle")}</h2>
            <p>{t("analytics.kidWhy")}</p>
            <p>
              <Rich k="analytics.kidOnly" />
            </p>
            <div className="ask-btns">
              <button
                className="sbtn go"
                ref={yes}
                onClick={() => {
                  click();
                  setGrown(true);
                }}
              >
                {t("analytics.askGrownUp")}
              </button>
              <button
                className="sbtn"
                onClick={() => {
                  click();
                  done(false);
                }}
              >
                {t("analytics.noThanks")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
