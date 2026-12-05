import { useEffect, useState } from "react";
import { Robot } from "../components/Robot.tsx";
import { SoundButton } from "../components/SoundButton.tsx";
import { Starfield } from "../components/Starfield.tsx";
import { click } from "../components/feedback.ts";
import type { Who } from "./Prototype.tsx";

interface Props {
  me: Who;
  onCoding: () => void;
  onMaths: () => void;
}

const MATHS = { stars: 14, planet: "Planeet Tien", planetNr: 2, next: "Missie 4: Splitshuis", done: 3 };

const tap = (fn: () => void) => () => {
  click();
  fn();
};

function CodePlanetArt() {
  return (
    <span className="pr-planet code">
      <i className="ring" />
      <span className="glyphs">
        <b style={{ background: "var(--blue)" }}>→</b>
        <b style={{ background: "var(--green)" }}>↻</b>
        <b style={{ background: "var(--purple)" }}>?</b>
      </span>
    </span>
  );
}

function MathPlanetArt() {
  return (
    <span className="pr-planet math">
      <i className="ring" />
      <span className="glyphs digits">
        <b>3</b>
        <b>+</b>
        <b>4</b>
      </span>
    </span>
  );
}

function Galaxy({ me, onCoding, onMaths }: Props) {
  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#0b1030" />
        <div className="pr-galaxy">
          <header className="pr-ghead">
            <Robot robot={me.robot} />
            <h1>Hoi {me.name}! Waar vliegen we heen?</h1>
            <SoundButton />
          </header>
          <div className="pr-orbit">
            <svg
              className="pr-orbit-line"
              viewBox="0 0 1000 400"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <ellipse cx="500" cy="200" rx="420" ry="140" />
            </svg>
            <button className="pr-gplanet left" onClick={tap(onCoding)}>
              <CodePlanetArt />
              <strong>Codeerwereld</strong>
              <span className="mono">
                ★ {me.codingStars} · {me.codingPlanet}
              </span>
            </button>
            <div className="pr-gship" aria-hidden="true">
              <Robot robot={me.robot} />
            </div>
            <button className="pr-gplanet right" onClick={tap(onMaths)}>
              <MathPlanetArt />
              <strong>Rekenwereld</strong>
              <span className="mono">
                ★ {MATHS.stars} · {MATHS.planet}
              </span>
              <em className="pr-new">Nieuw!</em>
            </button>
            <div className="pr-gplanet locked">
              <span className="pr-planet lock">?</span>
              <span className="mono">Binnenkort</span>
            </div>
          </div>
          <p className="pr-gfoot mono">Samen ★ {me.codingStars + MATHS.stars} · Ruimtecadet</p>
        </div>
      </div>
    </div>
  );
}

function Hangars({ me, onCoding, onMaths }: Props) {
  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#0b1030" />
        <div className="pr-hangars">
          <header className="pr-hhead">
            <span className="pr-brand">
              <Robot robot={me.robot} />
              <b>Hoi {me.name}!</b>
            </span>
            <span className="pr-rank panel">
              <span className="kicker">Rang</span>
              <b>Piloot</b>
              <span>★ {me.codingStars + MATHS.stars}</span>
            </span>
            <SoundButton />
          </header>
          <div className="pr-bays">
            <button className="pr-bay panel hazard" onClick={tap(onCoding)}>
              <span className="kicker">Hangar 1</span>
              <strong>Codeer</strong>
              <span className="pr-bayart blocks">
                <b style={{ background: "var(--blue)" }}>vooruit</b>
                <b style={{ background: "var(--green)" }}>herhaal 3×</b>
                <b style={{ background: "var(--purple)" }}>als … dan</b>
              </span>
              <span className="pr-baymeta">
                <span className="mono">
                  Planeet {me.codingPlanetNr} · {me.codingPlanet}
                </span>
                <span className="mono">Volgende: {me.codingNext}</span>
                <span className="xp">
                  <i style={{ width: "40%" }} />
                </span>
              </span>
              <span className="sbtn go">Vlieg verder</span>
            </button>
            <button className="pr-bay panel hazard math" onClick={tap(onMaths)}>
              <span className="kicker">Hangar 2</span>
              <strong>Reken</strong>
              <span className="pr-bayart nums">
                <b>7</b>
                <b className="op">+</b>
                <b>3</b>
                <b className="op">=</b>
                <b className="q">?</b>
              </span>
              <span className="pr-baymeta">
                <span className="mono">
                  Planeet {MATHS.planetNr} · {MATHS.planet}
                </span>
                <span className="mono">Volgende: {MATHS.next}</span>
                <span className="xp">
                  <i style={{ width: `${MATHS.done * 10}%` }} />
                </span>
              </span>
              <span className="sbtn go">Vlieg verder</span>
            </button>
          </div>
          <div className="pr-hdaily panel">
            <span className="kicker">Uitdaging van de dag</span>
            <span className="pr-chip code">Codeer · makkelijk ★★★</span>
            <span className="pr-chip math">Reken · gemiddeld</span>
            <span className="pr-chip mix">Mix · moeilijk</span>
            <span className="kicker">Reeks: 4 dagen</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Tabs({ me, onCoding, onMaths }: Props) {
  const [tab, setTab] = useState<"code" | "math">("math");
  const math = tab === "math";
  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#0b1030" />
        <div className="pr-tabs">
          <header className="pr-hhead">
            <span className="pr-brand">
              <Robot robot={me.robot} />
              <b>Hoi {me.name}!</b>
            </span>
            <div className="pr-seg" role="tablist">
              <button role="tab" aria-selected={!math} onClick={tap(() => setTab("code"))}>
                <span className="pr-segicon code">{"{ }"}</span> Codeer
              </button>
              <button role="tab" aria-selected={math} onClick={tap(() => setTab("math"))}>
                <span className="pr-segicon math">+−</span> Reken
              </button>
            </div>
            <SoundButton />
          </header>
          <div className="pr-tgrid">
            <button className={`pr-thero panel hazard ${tab}`} onClick={tap(math ? onMaths : onCoding)}>
              <span className="pr-theroart">{math ? <MathPlanetArt /> : <CodePlanetArt />}</span>
              <span className="pr-therotext">
                <span className="kicker">
                  {math
                    ? `Reis · planeet ${MATHS.planetNr} van 10`
                    : `Reis · planeet ${me.codingPlanetNr} van 10`}
                </span>
                <strong>{math ? MATHS.planet : me.codingPlanet}</strong>
                <span>
                  Volgende missie: <b>{math ? MATHS.next : me.codingNext}</b>
                </span>
                <span className="xp">
                  <i style={{ width: math ? "30%" : "40%" }} />
                </span>
                <span className="sbtn go">Vlieg verder</span>
              </span>
            </button>
            <aside className="pr-tside panel">
              <h2>Uitdaging van de dag</h2>
              {(math
                ? ["Tel de sterren", "Sprong over 10", "Meteorietenregen"]
                : ["Rechtdoor", "Rond de rots", "Doolhof"]
              ).map((name, i) => (
                <span key={name} className={`m-row d-${"emh"[i]}`}>
                  <span className="m-diff">{["makkelijk", "gemiddeld", "moeilijk"][i]}</span>
                  <b>{name}</b>
                  <span className="m-dst">Start</span>
                </span>
              ))}
              <p className="mono pr-small">
                {math
                  ? "Rekenen: 14 ★ · Codeer: " + me.codingStars + " ★"
                  : "Codeer: " + me.codingStars + " ★ · Rekenen: 14 ★"}
              </p>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

function BliepAsks({ me, onCoding, onMaths }: Props) {
  const line = `Hoi ${me.name}! Wat doen we vandaag?`;
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (typed >= line.length) return;
    const timer = setTimeout(() => setTyped(typed + 1), 35);
    return () => clearTimeout(timer);
  }, [typed, line.length]);
  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#0b1030" />
        <div className="pr-ask">
          <SoundButton className="mute" />
          <div className="pr-askbliep">
            <Robot robot={me.robot} />
          </div>
          <p className="pr-bubble">{line.slice(0, typed)}</p>
          <div className="pr-askbtns">
            <button className="pr-big code" onClick={tap(onCoding)}>
              <span className="pr-bigicon">
                <b style={{ background: "var(--blue)" }}>→</b>
                <b style={{ background: "var(--green)" }}>↻</b>
              </span>
              <strong>Codeer</strong>
              <span className="mono">★ {me.codingStars}</span>
            </button>
            <button className="pr-big math" onClick={tap(onMaths)}>
              <span className="pr-bigicon digits">
                <b>2</b>
                <b>+</b>
                <b>5</b>
              </span>
              <strong>Reken</strong>
              <span className="mono">★ {MATHS.stars}</span>
            </button>
          </div>
          <button className="pr-surprise" onClick={tap(Math.random() < 0.5 ? onCoding : onMaths)}>
            🎲 Verras me!
          </button>
          <p className="pr-askmemo mono">Gisteren: Rekenen · 3 ★ bij Getallenbaan</p>
        </div>
      </div>
    </div>
  );
}

export const LANDINGS = [
  { key: "A", name: "Sterrenstelsel", Component: Galaxy },
  { key: "B", name: "Twee hangars", Component: Hangars },
  { key: "C", name: "Missiecentrum met tabs", Component: Tabs },
  { key: "D", name: "Bliep vraagt", Component: BliepAsks },
];
