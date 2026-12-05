import { useEffect, useRef, useState, type ReactNode } from "react";
import { beep } from "../../core/sound.ts";
import { Robot } from "../components/Robot.tsx";
import { Starfield } from "../components/Starfield.tsx";
import { Stars } from "../components/Stars.tsx";
import { click, shake } from "../components/feedback.ts";
import type { Who } from "./Prototype.tsx";

interface Props {
  me: Who;
  onBack: () => void;
}

const good = () => {
  beep(660, 0.09, "triangle", 0.06);
  setTimeout(() => beep(880, 0.12, "triangle", 0.06), 90);
};
const bad = () => beep(180, 0.18, "sawtooth", 0.04);

const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);

function Shell({
  title,
  kicker,
  step,
  total,
  mistakes,
  say,
  me,
  onBack,
  onAgain,
  children,
}: {
  title: string;
  kicker: string;
  step: number;
  total: number;
  mistakes: number;
  say: string;
  me: Who;
  onBack: () => void;
  onAgain: () => void;
  children: ReactNode;
}) {
  const finished = step >= total;
  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#0b1030" />
        <div className="pr-level">
          <header className="pr-lhead">
            <button
              className="sbtn"
              onClick={() => {
                click();
                onBack();
              }}
            >
              ← Kaart
            </button>
            <span className="pr-ltitle">
              <span className="kicker">{kicker}</span>
              <b>{title}</b>
            </span>
            <span className="pr-dots" aria-label={`Vraag ${Math.min(step + 1, total)} van ${total}`}>
              {Array.from({ length: total }, (_, i) => (
                <i key={i} className={i < step ? "done" : i === step ? "now" : ""} />
              ))}
            </span>
          </header>
          <div className="pr-say">
            <Robot robot={me.robot} />
            <p>{say}</p>
          </div>
          <div className="pr-stage">{children}</div>
        </div>
        {finished && (
          <div className="pr-finish">
            <div className="panel hazard">
              <span className="kicker">Missie gelukt!</span>
              <Stars count={starsFor(mistakes)} />
              <p>{mistakes === 0 ? "Alles in één keer goed!" : `${mistakes} keer opnieuw geprobeerd.`}</p>
              <div className="pr-finbtns">
                <button className="sbtn" onClick={onAgain}>
                  Nog eens
                </button>
                <button className="sbtn go" onClick={onBack}>
                  Verder
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function useRun(total: number) {
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  return {
    run,
    step,
    mistakes,
    total,
    next: () => setStep(s => s + 1),
    miss: () => setMistakes(m => m + 1),
    again: () => {
      setRun(r => r + 1);
      setStep(0);
      setMistakes(0);
    },
  };
}

const FUEL = [
  { target: 10, have: 6 },
  { target: 10, have: 3 },
  { target: 8, have: 5 },
  { target: 10, have: 8 },
  { target: 9, have: 4 },
];

function FuelStation({ me, onBack }: Props) {
  const game = useRun(FUEL.length);
  const q = FUEL[Math.min(game.step, FUEL.length - 1)];
  const [added, setAdded] = useState(0);
  const [say, setSay] = useState("");
  const [launch, setLaunch] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setAdded(0);
    setLaunch(false);
    setSay(`Ik heb ${q.target} brandstof nodig. Er zit er al ${q.have} in. Tik de lege vakjes aan!`);
  }, [game.step, game.run, q.target, q.have]);

  const total = q.have + added;
  const check = () => {
    if (total === q.target) {
      good();
      setLaunch(true);
      setSay(`Ja! ${q.have} + ${added} = ${q.target}. Opstijgen!`);
      setTimeout(game.next, 1400);
    } else {
      bad();
      game.miss();
      shake(frame.current);
      setSay(
        total < q.target
          ? "Hmm, nog niet genoeg. Tel nog eens?"
          : "Oei, dat is te veel! Haal er een paar weg.",
      );
    }
  };

  return (
    <Shell
      kicker="Planeet Tellen · missie 4"
      title="Tankstation"
      {...game}
      mistakes={game.mistakes}
      say={say}
      me={me}
      onBack={onBack}
      onAgain={game.again}
    >
      <div className="pr-fuel">
        <div className={`pr-rocket${launch ? " up" : ""}`}>
          <span className="pr-need">{q.target}</span>
          <Robot robot={me.robot} />
          <span className="pr-flame" />
        </div>
        <div className="pr-frame" ref={frame}>
          {Array.from({ length: 10 }, (_, i) => {
            const given = i < q.have;
            const on = i < total;
            const tooMuch = i >= q.target;
            return (
              <button
                key={i}
                className={`pr-cell${given ? " given" : on ? " on" : ""}${tooMuch ? " over" : ""}`}
                disabled={given || launch}
                onClick={() => {
                  click();
                  setAdded(on ? i - q.have : i - q.have + 1);
                }}
                aria-label={`vakje ${i + 1}`}
              >
                <i />
              </button>
            );
          })}
        </div>
        <button className="sbtn go pr-check" disabled={launch} onClick={check}>
          Tanken!
        </button>
      </div>
    </Shell>
  );
}

const JUMPS = [
  { from: 7, by: 5 },
  { from: 8, by: 4 },
  { from: 13, by: -5 },
  { from: 6, by: 7 },
  { from: 15, by: -8 },
];

function NumberLine({ me, onBack }: Props) {
  const game = useRun(JUMPS.length);
  const q = JUMPS[Math.min(game.step, JUMPS.length - 1)];
  const answer = q.from + q.by;
  const [at, setAt] = useState(q.from);
  const [hops, setHops] = useState<[number, number][]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [say, setSay] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setAt(q.from);
    setHops([]);
    setWrong(null);
    setBusy(false);
    setSay(
      `Bliep staat op ${q.from}. Waar landt hij na ${q.by > 0 ? "+" : "−"} ${Math.abs(q.by)}? Tik het getal aan.`,
    );
  }, [game.step, game.run, q.from, q.by]);

  const pick = (n: number) => {
    if (busy) return;
    if (n !== answer) {
      bad();
      game.miss();
      setWrong(n);
      setSay(
        q.by > 0
          ? "Probeer eerst naar 10 te springen. Hoeveel is dat?"
          : "Spring eerst terug naar 10. Hoeveel blijft er dan over?",
      );
      return;
    }
    good();
    setBusy(true);
    const ten = (q.by > 0 && q.from < 10 && answer > 10) || (q.by < 0 && q.from > 10 && answer < 10);
    const path: [number, number][] = ten
      ? [
          [q.from, 10],
          [10, answer],
        ]
      : [[q.from, answer]];
    path.forEach((hop, i) =>
      setTimeout(() => {
        setHops(h => [...h, hop]);
        setAt(hop[1]);
        beep(500 + i * 200, 0.08, "triangle", 0.05);
      }, i * 650),
    );
    const sizes = path.map(([a, b]) => Math.abs(b - a)).join(" + ");
    setSay(
      ten
        ? `Eerst ${sizes.split(" + ")[0]} naar 10, dan nog ${sizes.split(" + ")[1]}. Ik ben op ${answer}!`
        : `Ik ben op ${answer}!`,
    );
    setTimeout(game.next, path.length * 650 + 900);
  };

  const pos = (n: number) => `${(n / 20) * 100}%`;
  return (
    <Shell
      kicker="Planeet Sprong · missie 2"
      title="Getallenbaan"
      {...game}
      say={say}
      me={me}
      onBack={onBack}
      onAgain={game.again}
    >
      <div className="pr-nl">
        <div className="pr-sum">
          {q.from} {q.by > 0 ? "+" : "−"} {Math.abs(q.by)} = <b>{busy ? answer : "?"}</b>
        </div>
        <div className="pr-track">
          <svg className="pr-arcs" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
            {hops.map(([a, b], i) => {
              const x1 = (a / 20) * 200;
              const x2 = (b / 20) * 200;
              return (
                <g key={i}>
                  <path d={`M${x1} 38 Q${(x1 + x2) / 2} ${2} ${x2} 38`} />
                  <text x={(x1 + x2) / 2} y="12">
                    {b > a ? "+" : "−"}
                    {Math.abs(b - a)}
                  </text>
                </g>
              );
            })}
          </svg>
          <span className="pr-hopper" style={{ left: pos(at) }}>
            <Robot robot={me.robot} />
          </span>
          <div className="pr-ticks">
            {Array.from({ length: 21 }, (_, n) => (
              <button
                key={n}
                style={{ left: pos(n) }}
                className={`${n === 10 ? "ten" : ""}${n === wrong ? " wrong" : ""}${busy && n === answer ? " right" : ""}`}
                onClick={() => pick(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}

type Row = [number | null, number | null];
const HOUSES: { roof: number; rows: Row[] }[] = [
  {
    roof: 7,
    rows: [
      [3, null],
      [null, 5],
      [6, null],
    ],
  },
  {
    roof: 10,
    rows: [
      [4, null],
      [null, 8],
      [null, 5],
      [9, null],
    ],
  },
  {
    roof: 9,
    rows: [
      [null, 2],
      [7, null],
      [null, 4],
    ],
  },
];

function SplitHouse({ me, onBack }: Props) {
  const game = useRun(HOUSES.length);
  const house = HOUSES[Math.min(game.step, HOUSES.length - 1)];
  const [filled, setFilled] = useState<Record<number, number>>({});
  const [active, setActive] = useState(0);
  const [say, setSay] = useState("");
  const [wrongRow, setWrongRow] = useState<number | null>(null);

  useEffect(() => {
    setFilled({});
    setActive(0);
    setWrongRow(null);
    setSay(`Elke verdieping samen is ${house.roof}. Welk getal hoort in het lege raam?`);
  }, [game.step, game.run, house.roof]);

  const answer = (row: number) => {
    const [a, b] = house.rows[row];
    return house.roof - ((a ?? b) as number);
  };

  const type = (n: number) => {
    if (n !== answer(active)) {
      bad();
      game.miss();
      setWrongRow(active);
      const [a, b] = house.rows[active];
      setSay(`${a ?? n} en ${b ?? n} is ${(a ?? b)! + n}. We zoeken ${house.roof}.`);
      setTimeout(() => setWrongRow(null), 500);
      return;
    }
    good();
    const nextFilled = { ...filled, [active]: n };
    setFilled(nextFilled);
    const open = house.rows.findIndex((_, i) => nextFilled[i] === undefined);
    if (open === -1) {
      setSay("Het hele huis is verlicht!");
      setTimeout(game.next, 1200);
    } else {
      setActive(open);
      setSay("Goed zo! Volgende raam.");
    }
  };

  return (
    <Shell
      kicker="Planeet Tien · missie 4"
      title="Splitshuis"
      {...game}
      say={say}
      me={me}
      onBack={onBack}
      onAgain={game.again}
    >
      <div className="pr-split">
        <div className="pr-house">
          <div className="pr-roof">
            <span>{house.roof}</span>
          </div>
          {house.rows.map(([a, b], i) => (
            <div
              key={`${game.step}-${i}`}
              className={`pr-floor${i === active && filled[i] === undefined ? " active" : ""}${filled[i] !== undefined ? " lit" : ""}${wrongRow === i ? " wrong" : ""}`}
              onClick={() => filled[i] === undefined && setActive(i)}
            >
              <span>{a ?? filled[i] ?? "?"}</span>
              <span>{b ?? filled[i] ?? "?"}</span>
            </div>
          ))}
        </div>
        <div className="pr-pad">
          {Array.from({ length: 11 }, (_, n) => (
            <button key={n} className="sbtn" onClick={() => type(n)}>
              {n}
            </button>
          ))}
        </div>
      </div>
    </Shell>
  );
}

function makeRain() {
  return Array.from({ length: 8 }, () => {
    const plus = Math.random() < 0.6;
    const a = 2 + Math.floor(Math.random() * 9);
    const b = plus ? 1 + (Math.floor(Math.random() * (20 - a)) % 9) : 1 + Math.floor(Math.random() * a);
    const answer = plus ? a + b : a - b;
    const options = new Set([answer]);
    while (options.size < 3)
      options.add(Math.max(0, answer + [-2, -1, 1, 2, 10, -10][Math.floor(Math.random() * 6)]));
    return {
      text: `${a} ${plus ? "+" : "−"} ${b}`,
      answer,
      options: [...options].sort(() => Math.random() - 0.5),
    };
  });
}

function MeteorRain({ me, onBack }: Props) {
  const game = useRun(8);
  const [rain, setRain] = useState(makeRain);
  const q = rain[Math.min(game.step, rain.length - 1)];
  const [shields, setShields] = useState(3);
  const [hit, setHit] = useState<number | null>(null);
  const [wobble, setWobble] = useState<number | null>(null);
  const [say, setSay] = useState("Schiet de meteoriet met het juiste antwoord!");

  useEffect(() => {
    setHit(null);
    setWobble(null);
  }, [game.step, game.run]);

  const shoot = (value: number, i: number) => {
    if (hit !== null) return;
    if (value === q.answer) {
      good();
      setHit(i);
      setSay(["Raak!", "Boem!", "Super!", "Wauw, snel!"][game.step % 4]);
      setTimeout(game.next, 600);
    } else {
      bad();
      game.miss();
      setWobble(i);
      setTimeout(() => setWobble(null), 400);
    }
  };

  const landed = (value: number) => {
    if (value !== q.answer || hit !== null || game.step >= game.total) return;
    bad();
    game.miss();
    setShields(s => Math.max(0, s - 1));
    setSay(`Oei, die raakte het schild. ${q.text} = ${q.answer}.`);
    game.next();
  };

  return (
    <Shell
      kicker="Planeet Bliksem · missie 1"
      title="Meteorietenregen"
      {...game}
      say={say}
      me={me}
      onBack={onBack}
      onAgain={() => {
        setRain(makeRain());
        setShields(3);
        game.again();
      }}
    >
      <div className="pr-rain">
        <div className="pr-shields" aria-label="schild">
          {Array.from({ length: 3 }, (_, i) => (
            <i key={i} className={i < shields ? "on" : ""} />
          ))}
        </div>
        <div className="pr-sky" key={`${game.run}-${game.step}`}>
          {q.options.map((value, i) => (
            <button
              key={i}
              className={`pr-meteor${hit === i ? " boom" : ""}${wobble === i ? " wobble" : ""}`}
              style={{ left: `${12 + i * 30}%`, animationDelay: `${i * 0.35}s` }}
              onClick={() => shoot(value, i)}
              onAnimationEnd={event => event.animationName === "pr-fall" && landed(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="pr-base">
          <span className="pr-display mono">{q.text} = ?</span>
          <Robot robot={me.robot} />
        </div>
      </div>
    </Shell>
  );
}

export const LEVELS = [
  { key: "A", name: "Tankstation (tienrooster)", Component: FuelStation },
  { key: "B", name: "Getallenbaan (sprong over 10)", Component: NumberLine },
  { key: "C", name: "Splitshuis (splitsen)", Component: SplitHouse },
  { key: "D", name: "Meteorietenregen (vlot rekenen)", Component: MeteorRain },
];
