import { useMemo } from "react";
import { Starfield } from "../components/Starfield.tsx";
import { click } from "../components/feedback.ts";
import {
  PLANETS,
  SKILL_NAMES,
  planetOpen,
  skillAllowed,
  sumFor,
  type MathConfig,
  type Skill,
} from "./mathModel.ts";
import type { Who } from "./Prototype.tsx";

interface Props {
  me: Who;
  config: MathConfig;
  onChange: (config: MathConfig) => void;
  onDone: () => void;
}

const OPS: { key: "plus" | "minus" | "times" | "divide"; sign: string; name: string }[] = [
  { key: "plus", sign: "+", name: "plus" },
  { key: "minus", sign: "−", name: "min" },
  { key: "times", sign: "×", name: "maal" },
  { key: "divide", sign: ":", name: "gedeeld door" },
];

const PRESETS: { name: string; tables: number[] }[] = [
  { name: "2, 5 en 10", tables: [2, 5, 10] },
  { name: "1 tot 5", tables: [1, 2, 3, 4, 5] },
  { name: "Alle", tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
];

export function MathSettings({ me, config, onChange, onDone }: Props) {
  const set = (changes: Partial<MathConfig>) => {
    click();
    onChange({ ...config, ...changes });
  };
  const tablesOn = config.times || config.divide;
  const allowed = (Object.keys(SKILL_NAMES) as Skill[]).filter(s => skillAllowed(s, config));
  const examples = useMemo(
    () =>
      allowed.length
        ? Array.from({ length: 6 }, () => sumFor(allowed[Math.floor(Math.random() * allowed.length)], config))
        : [],
    [config],
  );

  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#070a22" />
        <div className="pr-settings">
          <header className="pr-hhead">
            <span className="pr-ltitle">
              <span className="kicker">Rekeninstellingen</span>
              <b>Wat kent {me.name} al?</b>
            </span>
            <button className="pr-btn" onClick={onDone}>
              Klaar
            </button>
          </header>

          <div className="pr-setgrid">
            <div className="pr-setcol">
              <section className="pr-setcard">
                <h3>Getallen tot</h3>
                <div className="pr-seg3">
                  {([10, 20, 100] as const).map(n => (
                    <button key={n} aria-pressed={config.upTo === n} onClick={() => set({ upTo: n })}>
                      {n}
                    </button>
                  ))}
                </div>
              </section>

              <section className="pr-setcard">
                <h3>Bewerkingen</h3>
                <div className="pr-ops">
                  {OPS.map(op => (
                    <button
                      key={op.key}
                      aria-pressed={config[op.key]}
                      onClick={() => set({ [op.key]: !config[op.key] })}
                    >
                      <b>{op.sign}</b>
                      <small>{op.name}</small>
                    </button>
                  ))}
                </div>
              </section>

              <section className={`pr-setcard${tablesOn ? "" : " dim"}`}>
                <h3>Tafels die {me.name} kent</h3>
                <div className="pr-tables">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map(t => {
                    const on = config.tables.includes(t);
                    return (
                      <button
                        key={t}
                        aria-pressed={on}
                        disabled={!tablesOn}
                        onClick={() =>
                          set({
                            tables: on
                              ? config.tables.filter(x => x !== t)
                              : [...config.tables, t].sort((a, b) => a - b),
                          })
                        }
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
                <div className="pr-presets">
                  {PRESETS.map(p => (
                    <button key={p.name} disabled={!tablesOn} onClick={() => set({ tables: p.tables })}>
                      {p.name}
                    </button>
                  ))}
                </div>
                {!tablesOn && (
                  <p className="pr-small">Zet ‘maal’ of ‘gedeeld door’ aan om tafels te kiezen.</p>
                )}
                {tablesOn && config.tables.length === 0 && (
                  <p className="pr-small">Kies minstens één tafel, anders blijven Tafels en Delen dicht.</p>
                )}
              </section>
            </div>

            <div className="pr-setcol">
              <section className="pr-setcard">
                <h3>Zo zien de sommen eruit</h3>
                {examples.length === 0 && (
                  <p className="pr-small">Zet minstens één bewerking aan om sommen te zien.</p>
                )}
                <div className="pr-examples">
                  {examples.map((sum, i) => (
                    <span key={i}>{sum.text}</span>
                  ))}
                </div>
              </section>
              <section className="pr-setcard">
                <h3>Planeten die openstaan</h3>
                <ul className="pr-openlist">
                  {PLANETS.map(p => (
                    <li key={p.nr} className={planetOpen(p, config) ? "on" : ""}>
                      <i style={{ background: p.color }} />
                      <b>{p.name}</b>
                      <small>{p.nr === 10 ? "mix van alles wat aan staat" : SKILL_NAMES[p.skill]}</small>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
