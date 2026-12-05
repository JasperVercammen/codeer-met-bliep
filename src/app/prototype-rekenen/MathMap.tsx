import { Robot } from "../components/Robot.tsx";
import { SoundButton } from "../components/SoundButton.tsx";
import { Starfield } from "../components/Starfield.tsx";
import { Stars } from "../components/Stars.tsx";
import { click } from "../components/feedback.ts";
import type { Who } from "./Prototype.tsx";

const PLANETS = [
  {
    nr: 1,
    name: "Planeet Tellen",
    idea: "Tellen en aanvullen tot 10",
    level: "A",
    type: "Tankstation",
    color: "#2bb673",
    stars: [3, 3, 2, 3, 3, 3, 2, 3, 3, 3],
  },
  {
    nr: 2,
    name: "Planeet Tien",
    idea: "Splitsen van getallen tot 10",
    level: "C",
    type: "Splitsstation",
    color: "#ff9f1c",
    stars: [3, 2, 3, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    nr: 3,
    name: "Planeet Sprong",
    idea: "Plus en min tot 20, over de 10",
    level: "B",
    type: "Getallenbaan",
    color: "#3d7bff",
    stars: Array(10).fill(0),
  },
  {
    nr: 4,
    name: "Planeet Bliksem",
    idea: "Vlot rekenen tot 20",
    level: "D",
    type: "Meteorietenregen",
    color: "#e84fa0",
    stars: Array(10).fill(0),
  },
  {
    nr: 5,
    name: "Planeet Tafels",
    idea: "Maal en gedeeld door",
    level: null,
    type: "?",
    color: "#8b5cf6",
    stars: Array(10).fill(0),
  },
];

export function MathMap({
  me,
  onBack,
  onLevel,
}: {
  me: Who;
  onBack: () => void;
  onLevel: (key: string) => void;
}) {
  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#0b1030" />
        <div className="pr-map">
          <header className="pr-hhead">
            <button
              className="sbtn"
              onClick={() => {
                click();
                onBack();
              }}
            >
              ← Universa
            </button>
            <span className="pr-brand">
              <b>Rekenwereld</b>
            </span>
            <SoundButton />
          </header>
          <ol className="pr-route">
            {PLANETS.map((planet, i) => {
              const done = planet.stars.filter(s => s > 0).length;
              const here = i === 1;
              return (
                <li key={planet.nr} className={i % 2 ? "right" : "left"}>
                  <button
                    className={`pr-rplanet panel${here ? " here" : ""}${planet.level ? "" : " locked"}`}
                    disabled={!planet.level}
                    onClick={() => {
                      click();
                      if (planet.level) onLevel(planet.level);
                    }}
                  >
                    <span className="pr-rball" style={{ "--c": planet.color } as React.CSSProperties}>
                      {planet.nr}
                      {here && (
                        <span className="pr-rbliep">
                          <Robot robot={me.robot} />
                        </span>
                      )}
                    </span>
                    <span className="pr-rtext">
                      <strong>{planet.name}</strong>
                      <span>{planet.idea}</span>
                      <span className="mono pr-small">
                        Speltype: {planet.type} · {done}/10
                      </span>
                      <span className="pr-rdots">
                        {planet.stars.map((s, k) => (
                          <i key={k} className={s ? "on" : k === done && here ? "next" : ""} />
                        ))}
                      </span>
                    </span>
                    {done === 10 && <Stars count={3} />}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
