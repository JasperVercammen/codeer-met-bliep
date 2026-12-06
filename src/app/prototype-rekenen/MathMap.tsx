import { useEffect, useRef, useState } from "react";
import { Robot } from "../components/Robot.tsx";
import { SoundButton } from "../components/SoundButton.tsx";
import { Starfield } from "../components/Starfield.tsx";
import { Stars } from "../components/Stars.tsx";
import { click } from "../components/feedback.ts";
import {
  GAME_NAMES,
  MIX_PLANET,
  PLANETS,
  SKILL_NAMES,
  missionsOf,
  planetOpen,
  type MathConfig,
} from "./mathModel.ts";
import { planetDone, slotStars, slotUnlocked, type MathStars } from "./mathProgress.ts";
import { Planet, type PlanetLook } from "./Planet.tsx";
import type { Who } from "./Prototype.tsx";

function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(amount > 0 ? c + (255 - c) * amount : c * (1 + amount));
  const r = mix(n >> 16);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const lookOf = (color: string, moons: string[]): PlanetLook => ({
  light: shade(color, 0.55),
  mid: color,
  dark: shade(color, -0.6),
  glow: shade(color, 0.2),
  ring: shade(color, 0.7),
  surface: "bands",
  moons,
});

const ROLE_CLASS: Record<string, string> = {
  Nieuw: "new",
  Speurneus: "sleuth",
  "Tegen de tijd": "time",
  Eindbaas: "boss",
};

interface Props {
  me: Who;
  config: MathConfig;
  stars: MathStars;
  allOpen: boolean;
  current: number;
  start: number;
  onBack: () => void;
  onSettings: () => void;
  onMission: (planet: number, slot: number) => void;
}

export function MathMap({
  me,
  config,
  stars: all,
  allOpen,
  current,
  start,
  onBack,
  onSettings,
  onMission,
}: Props) {
  const [selected, setSelected] = useState(start);
  const planet = PLANETS[selected - 1];
  const open = planetOpen(planet, config);
  const missions = missionsOf(planet, config);
  const stars = missions.map(m => slotStars(all, planet.nr, m.slot));
  const nextSlot = missions.findIndex((m, i) => !stars[i] && slotUnlocked(all, planet.nr, m.slot, allOpen));
  const path = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // On a phone the planets scroll sideways: bring the chosen one into view.
    const node = path.current?.querySelector<HTMLElement>(".pr-pnode.sel");
    node?.scrollIntoView?.({ block: "nearest", inline: "center" });
  }, []);
  const tablePlanet = planet.skill === "times" || planet.skill === "divide";
  const moons = tablePlanet
    ? config.tables.slice(0, 3).map(String)
    : planet.nr === MIX_PLANET
      ? ["+", "×", "−"]
      : [];

  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#070a22" />
        <div className="pr-nebula dim" aria-hidden="true" />
        <div className="pr-map">
          <header className="pr-hhead">
            <button
              className="pr-back"
              onClick={() => {
                click();
                onBack();
              }}
              aria-label="Terug naar de universa"
            >
              ←
            </button>
            <span className="pr-ltitle">
              <span className="kicker">Rekenwereld</span>
              <b>Kies een planeet</b>
            </span>
            <button
              className="pr-parent"
              onClick={() => {
                click();
                onSettings();
              }}
            >
              ⚙ Wat kent {me.name} al?
            </button>
            <SoundButton />
          </header>

          <div className="pr-mapgrid">
            <ol className="pr-path" ref={path}>
              {PLANETS.map(p => {
                const pOpen = planetOpen(p, config);
                const done = planetDone(all, p.nr);
                return (
                  <li key={p.nr} className={p.nr % 2 ? "l" : "r"}>
                    <button
                      className={`pr-pnode${p.nr === selected ? " sel" : ""}${pOpen ? "" : " off"}`}
                      aria-pressed={p.nr === selected}
                      onClick={() => {
                        click();
                        setSelected(p.nr);
                      }}
                    >
                      <span className="pr-pball" style={{ "--c": p.color } as React.CSSProperties}>
                        {pOpen ? p.nr : "🔒"}
                        {p.nr === current && (
                          <span className="pr-pbliep">
                            <Robot robot={me.robot} />
                          </span>
                        )}
                      </span>
                      <span className="pr-pname">
                        <b>{p.name}</b>
                        <small>{pOpen ? (done === 10 ? "★ klaar" : `${done}/10`) : "nog niet geleerd"}</small>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <section className={`pr-detail${open ? "" : " off"}`} key={planet.nr}>
              <div className="pr-dhead">
                <span className="pr-dplanet">
                  <Planet look={lookOf(planet.color, moons)} />
                </span>
                <div>
                  <span className="kicker">Planeet {planet.nr} van 10</span>
                  <h2>Planeet {planet.name}</h2>
                  <p>{planet.idea}</p>
                  <div className="pr-chips">
                    <span className="pr-chip">
                      {planet.nr === MIX_PLANET ? `alles wat ${me.name} kent` : SKILL_NAMES[planet.skill]}
                    </span>
                    {tablePlanet &&
                      config.tables.map(t => (
                        <span key={t} className="pr-chip table">
                          tafel van {t}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
              {open ? (
                <ol className="pr-missions">
                  {missions.map((m, i) => {
                    const unlocked = slotUnlocked(all, planet.nr, m.slot, allOpen);
                    return (
                      <li key={m.slot}>
                        <button
                          className={`pr-mtile ${ROLE_CLASS[m.role] || ""}${i === nextSlot ? " next" : ""}${stars[i] ? " done" : ""}${unlocked ? "" : " locked"}`}
                          disabled={!unlocked}
                          onClick={() => {
                            click();
                            onMission(planet.nr, m.slot);
                          }}
                        >
                          <span className="pr-mnr">{unlocked ? m.slot : "🔒"}</span>
                          <span className="pr-mtext">
                            <b>{m.name}</b>
                            <small>
                              {m.role} · {GAME_NAMES[m.game]}
                              {m.seconds ? ` · ${m.seconds}s` : ""}
                            </small>
                          </span>
                          {stars[i] ? (
                            <Stars count={stars[i]} />
                          ) : i === nextSlot ? (
                            <span className="pr-go">Speel</span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <div className="pr-lockedmsg">
                  {planet.nr === MIX_PLANET ? (
                    <p>Deze planeet mixt alles wat {me.name} kent. Zet eerst een andere planeet aan.</p>
                  ) : (
                    <p>
                      Deze planeet staat uit: <b>{SKILL_NAMES[planet.skill]}</b> heeft {me.name} nog niet
                      geleerd.
                    </p>
                  )}
                  <button
                    className="pr-btn pr-ghost"
                    onClick={() => {
                      click();
                      onSettings();
                    }}
                  >
                    Aanzetten bij ‘Wat kent {me.name} al?’
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
