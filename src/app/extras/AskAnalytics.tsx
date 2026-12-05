import { useEffect, useRef, useState } from "react";
import { analyticsAnswered, analyticsEnabled, setAnalytics } from "../../core/analytics.ts";
import { Robot } from "../components/Robot.tsx";
import { ROBOTS } from "../../core/pilots.ts";
import { click, shake } from "../screens/title/feedback.ts";

interface Props {
  parent: boolean;
  onDone: () => void;
}

export function AskAnalytics({ parent, onDone }: Props) {
  const [grown, setGrown] = useState(parent);
  const [sum] = useState(() => [12 + Math.floor(Math.random() * 8), 3 + Math.floor(Math.random() * 7)]);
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
              if (Number(field.value) === sum[0] * sum[1]) {
                click();
                done(true);
                return;
              }
              field.value = "";
              shake(field);
              field.focus();
            }}
          >
            <p className="kicker">Voor ouders</p>
            <h2 id="ask-h">Anoniem meetellen</h2>
            <p>
              Bliep stuurt alleen tellingen naar{" "}
              <a href="https://www.goatcounter.com" target="_blank" rel="noopener">
                GoatCounter
              </a>
              : welke missie of dagmissie geopend, gelukt met hoeveel sterren, hint of oplossing bekeken, en
              het tekenblad geopend. GoatCounter ziet daarbij, zoals elke website, de browser, de
              schermgrootte en het land. Geen cookies, geen naam, geen programma&apos;s, geen reclame. Je kunt
              dit hier altijd weer uitzetten.
            </p>
            <label className="ask-gate">
              <span>
                Ben je een grote mens? Hoeveel is {sum[0]} × {sum[1]}?
              </span>
              <input ref={input} inputMode="numeric" maxLength={3} autoComplete="off" />
            </label>
            <div className="ask-btns">
              <button className="sbtn go">Ja, dat mag</button>
              <button
                className="sbtn"
                type="button"
                onClick={() => {
                  click();
                  done(false);
                }}
              >
                {analyticsEnabled() ? "Nee, zet uit" : "Nee"}
              </button>
            </div>
          </form>
        ) : (
          <div className="ask-say">
            <p className="kicker">Bliep heeft een vraag</p>
            <h2 id="ask-h">Mag ik meetellen?</h2>
            <p>
              Ik wil graag weten welke missies lukken en waar piloten vast komen te zitten. Dan kan ik de
              missies nog leuker maken!
            </p>
            <p>
              Ik tel alleen <b>hoe vaak</b>. Je naam en je programma&apos;s blijven bij jou.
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
                Vraag het aan een grote mens
              </button>
              <button
                className="sbtn"
                onClick={() => {
                  click();
                  done(false);
                }}
              >
                Nee, liever niet
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
