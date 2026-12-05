import { useState } from "react";
import { Robot } from "../components/Robot.tsx";
import { SoundButton } from "../components/SoundButton.tsx";
import { Starfield } from "../components/Starfield.tsx";
import { Star } from "../components/Stars.tsx";
import { click } from "../components/feedback.ts";
import { CODE_LOOK, LOCKED_LOOK, MATH_LOOK, Planet } from "./Planet.tsx";
import type { Who } from "./Prototype.tsx";
import { useLater } from "./useLater.ts";

interface Props {
  me: Who;
  onCoding: () => void;
  onMaths: () => void;
}

const MATHS = { stars: 14, planet: "Planeet Tien", planetNr: 2 };

function Galaxy({ me, onCoding, onMaths }: Props) {
  const later = useLater();
  const [flying, setFlying] = useState<"code" | "math" | null>(null);
  const fly = (to: "code" | "math") => {
    if (flying) return;
    click();
    setFlying(to);
    later(to === "code" ? onCoding : onMaths, 750);
  };

  return (
    <div id="scr">
      <div className={`s-scene pr-galaxy-bg${flying ? ` fly-${flying}` : ""}`}>
        <Starfield fill="#070a22" />
        <div className="pr-nebula" aria-hidden="true" />
        <div className="pr-galaxy">
          <header className="pr-ghead">
            <div>
              <span className="kicker">Missiecentrum · {me.name}</span>
              <h1>Waar vliegen we heen?</h1>
            </div>
            <span className="pr-total">
              <Star on />
              <b>{me.codingStars + MATHS.stars}</b>
            </span>
            <SoundButton />
          </header>

          <div className="pr-orbit">
            <svg
              className="pr-route-lines"
              viewBox="0 0 1000 400"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M500 300 C 380 300, 300 250, 230 200" />
              <path d="M500 300 C 620 300, 700 250, 770 200" />
            </svg>

            <button className="pr-gplanet code" onClick={() => fly("code")} aria-label="Codeerwereld">
              <span className="pr-pwrap">
                <Planet look={CODE_LOOK} />
              </span>
              <span className="pr-plabel">
                <strong>Codeer</strong>
                <span className="pr-pmeta">
                  <Star on /> {me.codingStars}
                  <i />
                  {me.codingPlanet}
                </span>
              </span>
            </button>

            <button className="pr-gplanet math" onClick={() => fly("math")} aria-label="Rekenwereld">
              <span className="pr-pwrap">
                <Planet look={MATH_LOOK} />
              </span>
              <span className="pr-plabel">
                <strong>
                  Reken <em className="pr-new">nieuw</em>
                </strong>
                <span className="pr-pmeta">
                  <Star on /> {MATHS.stars}
                  <i />
                  {MATHS.planet}
                </span>
              </span>
            </button>

            <div className="pr-glocked" aria-label="Binnenkort">
              <Planet look={LOCKED_LOOK} ring={false} />
              <span className="mono">Binnenkort</span>
            </div>

            <div className="pr-pad-bliep">
              <span className="pr-bliep-fly">
                <Robot robot={me.robot} />
              </span>
              <span className="pr-launchpad" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const LANDINGS = [{ key: "A", name: "Sterrenstelsel", Component: Galaxy }];
