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

interface Finish {
  stars: number;
  title: string;
  text: string;
  onAgain: () => void;
}

function Shell({
  title,
  kicker,
  say,
  me,
  onBack,
  status,
  finish,
  children,
}: {
  title: string;
  kicker: string;
  say: string;
  me: Who;
  onBack: () => void;
  status: ReactNode;
  finish: Finish | null;
  children: ReactNode;
}) {
  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#070a22" />
        <div className="pr-nebula dim" aria-hidden="true" />
        <div className="pr-level">
          <header className="pr-lhead">
            <button
              className="pr-back"
              onClick={() => {
                click();
                onBack();
              }}
              aria-label="Terug naar de kaart"
            >
              ←
            </button>
            <span className="pr-ltitle">
              <span className="kicker">{kicker}</span>
              <b>{title}</b>
            </span>
            {status}
          </header>
          <div className="pr-say">
            <Robot robot={me.robot} />
            <p key={say}>{say}</p>
          </div>
          <div className="pr-stage">{children}</div>
        </div>
        {finish && (
          <div className="pr-finish">
            <div className="pr-fcard">
              <span className="kicker">{finish.title}</span>
              <Stars count={finish.stars} />
              <p>{finish.text}</p>
              <div className="pr-finbtns">
                <button className="pr-btn ghost" onClick={finish.onAgain}>
                  Nog eens
                </button>
                <button className="pr-btn" onClick={onBack}>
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

function Steps({ step, total }: { step: number; total: number }) {
  return (
    <span className="pr-steps" aria-label={`Vraag ${Math.min(step + 1, total)} van ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={i < step ? "done" : i === step ? "now" : ""} />
      ))}
    </span>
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
    done: step >= total,
    next: () => setStep(s => s + 1),
    miss: () => setMistakes(m => m + 1),
    again: () => {
      setRun(r => r + 1);
      setStep(0);
      setMistakes(0);
    },
  };
}

type Run = ReturnType<typeof useRun>;
const finishOf = (game: Run): Finish | null =>
  game.done
    ? {
        stars: starsFor(game.mistakes),
        title: "Missie gelukt!",
        text: game.mistakes === 0 ? "Alles in één keer goed!" : `${game.mistakes} keer opnieuw geprobeerd.`,
        onAgain: game.again,
      }
    : null;

const FUEL = [
  { target: 10, have: 6 },
  { target: 10, have: 3 },
  { target: 8, have: 5 },
  { target: 10, have: 8 },
  { target: 9, have: 4 },
];

function Rocket({
  me,
  have,
  level,
  target,
  launch,
}: {
  me: Who;
  have: number;
  level: number;
  target: number;
  launch: boolean;
}) {
  return (
    <div className={`pr-rocket${launch ? " up" : ""}`}>
      <svg viewBox="0 0 120 220" className="pr-rsvg" aria-hidden="true">
        <defs>
          <linearGradient id="pr-hull" x1="0" x2="1">
            <stop offset="0" stopColor="#b9c4d2" />
            <stop offset="0.45" stopColor="#f4f7fb" />
            <stop offset="1" stopColor="#8794a6" />
          </linearGradient>
          <linearGradient id="pr-fire" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fff6c8" />
            <stop offset="0.4" stopColor="#ffc93c" />
            <stop offset="1" stopColor="#ff6b57" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="pr-fire" d="M44 176 Q60 250 76 176 Z" fill="url(#pr-fire)" />
        <path
          d="M30 120 L8 172 L32 166 Z"
          fill="#ff6b57"
          stroke="#0d1117"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M90 120 L112 172 L88 166 Z"
          fill="#ff6b57"
          stroke="#0d1117"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M60 6 C 92 36, 94 110, 88 170 L32 170 C 26 110, 28 36, 60 6 Z"
          fill="url(#pr-hull)"
          stroke="#0d1117"
          strokeWidth="3"
        />
        <path
          d="M60 6 C 74 19, 82 32, 86 46 L34 46 C 38 32, 46 19, 60 6 Z"
          fill="#ff6b57"
          stroke="#0d1117"
          strokeWidth="3"
        />
        <circle cx="60" cy="80" r="21" fill="#173a4a" stroke="#0d1117" strokeWidth="3" />
        <circle cx="60" cy="80" r="16" fill="#1f5068" />
        <rect x="40" y="168" width="40" height="10" rx="3" fill="#4c5868" stroke="#0d1117" strokeWidth="3" />
      </svg>
      <span className="pr-rwin">
        <Robot robot={me.robot} />
      </span>
      <div className="pr-gauge" aria-label={`Brandstof ${level} van ${target}`}>
        {Array.from({ length: 10 }, (_, i) => (
          <i
            key={i}
            className={`${i < have ? "given" : i < level ? "on" : ""}${i >= target ? " off" : ""}`}
          />
        ))}
        <span className="pr-gmark" style={{ bottom: `${target * 10}%` }}>
          {target}
        </span>
      </div>
    </div>
  );
}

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
    setSay(`Ik heb ${q.target} brandstof nodig. Er zit er al ${q.have} in. Hoeveel moet er nog bij?`);
  }, [game.step, game.run, q.target, q.have]);

  const total = q.have + added;
  const check = () => {
    if (total === q.target) {
      good();
      setLaunch(true);
      setSay(`Ja! ${q.have} + ${added} = ${q.target}. Opstijgen!`);
      setTimeout(game.next, 1600);
    } else {
      bad();
      game.miss();
      shake(frame.current);
      setSay(
        total < q.target
          ? "Hmm, nog niet genoeg. Kijk naar de meter!"
          : "Oei, de tank loopt over! Haal er een paar weg.",
      );
    }
  };

  return (
    <Shell
      kicker="Planeet Tellen · missie 4"
      title="Tankstation"
      say={say}
      me={me}
      onBack={onBack}
      status={<Steps step={game.step} total={game.total} />}
      finish={finishOf(game)}
    >
      <div className="pr-fuel">
        <Rocket me={me} have={q.have} level={total} target={q.target} launch={launch} />
        <div className="pr-console">
          <span className="kicker">Brandstofcellen</span>
          <div className="pr-frame" ref={frame}>
            {Array.from({ length: 10 }, (_, i) => {
              const given = i < q.have;
              const on = i < total;
              return (
                <button
                  key={i}
                  className={`pr-cell${given ? " given" : on ? " on" : ""}`}
                  disabled={given || launch}
                  onClick={() => {
                    click();
                    setAdded(on ? i - q.have : i - q.have + 1);
                  }}
                  aria-label={`cel ${i + 1}`}
                >
                  <i />
                </button>
              );
            })}
          </div>
          <button className="pr-btn big" disabled={launch} onClick={check}>
            Tanken!
          </button>
        </div>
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
  const [hop, setHop] = useState(0);
  const [hops, setHops] = useState<[number, number][]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [say, setSay] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setAt(q.from);
    setHops([]);
    setWrong(null);
    setBusy(false);
    setSay(`Bliep staat op ${q.from}. Waar landt hij na ${q.by > 0 ? "+" : "−"} ${Math.abs(q.by)}?`);
  }, [game.step, game.run, q.from, q.by]);

  const pick = (n: number) => {
    if (busy) return;
    if (n !== answer) {
      bad();
      game.miss();
      setWrong(n);
      setTimeout(() => setWrong(null), 600);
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
    path.forEach((step, i) =>
      setTimeout(() => {
        setHops(h => [...h, step]);
        setAt(step[1]);
        setHop(k => k + 1);
        beep(500 + i * 200, 0.08, "triangle", 0.05);
      }, i * 750),
    );
    const sizes = path.map(([a, b]) => Math.abs(b - a));
    setSay(
      ten ? `Eerst ${sizes[0]} naar 10, dan nog ${sizes[1]}. Ik ben op ${answer}!` : `Ik ben op ${answer}!`,
    );
    setTimeout(game.next, path.length * 750 + 1000);
  };

  const pos = (n: number) => `${(n / 20) * 100}%`;
  return (
    <Shell
      kicker="Planeet Sprong · missie 2"
      title="Getallenbaan"
      say={say}
      me={me}
      onBack={onBack}
      status={<Steps step={game.step} total={game.total} />}
      finish={finishOf(game)}
    >
      <div className="pr-nl">
        <div className="pr-sumcard">
          <span>{q.from}</span>
          <span className="op">{q.by > 0 ? "+" : "−"}</span>
          <span>{Math.abs(q.by)}</span>
          <span className="op">=</span>
          <span className={`ans${busy ? " solved" : ""}`}>{busy ? answer : "?"}</span>
        </div>
        <div className="pr-track">
          <svg className="pr-arcs" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
            {hops.map(([a, b], i) => {
              const x1 = (a / 20) * 200;
              const x2 = (b / 20) * 200;
              return <path key={i} d={`M${x1} 40 Q${(x1 + x2) / 2} 0 ${x2} 40`} pathLength={1} />;
            })}
          </svg>
          {hops.map(([a, b], i) => (
            <span key={i} className="pr-hoplabel" style={{ left: pos((a + b) / 2) }}>
              {b > a ? "+" : "−"}
              {Math.abs(b - a)}
            </span>
          ))}
          <span className="pr-hopper" style={{ left: pos(at) }}>
            <span key={hop} className="pr-hopinner">
              <Robot robot={me.robot} />
            </span>
          </span>
          <div className="pr-rail" />
          <div className="pr-stones">
            {Array.from({ length: 21 }, (_, n) => (
              <button
                key={n}
                style={{ left: pos(n) }}
                className={`${n === 10 ? "ten" : ""}${n % 5 === 0 ? " five" : ""}${n === wrong ? " wrong" : ""}${busy && n === answer ? " right" : ""}${n === q.from ? " from" : ""}`}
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
    if (game.done) return;
    click();
    if (n !== answer(active)) {
      bad();
      game.miss();
      setWrongRow(active);
      const known = (house.rows[active][0] ?? house.rows[active][1])!;
      setSay(`${known} en ${n} is ${known + n}. We zoeken ${house.roof}.`);
      setTimeout(() => setWrongRow(null), 500);
      return;
    }
    good();
    const nextFilled = { ...filled, [active]: n };
    setFilled(nextFilled);
    const open = house.rows.findIndex((_, i) => nextFilled[i] === undefined);
    if (open === -1) {
      setSay("Het hele station is verlicht!");
      setTimeout(game.next, 1300);
    } else {
      setActive(open);
      setSay("Goed zo! Volgende raam.");
    }
  };

  return (
    <Shell
      kicker="Planeet Tien · missie 4"
      title="Splitsstation"
      say={say}
      me={me}
      onBack={onBack}
      status={<Steps step={game.step} total={game.total} />}
      finish={finishOf(game)}
    >
      <div className="pr-split">
        <div className="pr-tower" key={`${game.run}-${game.step}`}>
          <div className="pr-dome">
            <span className="pr-antenna" />
            <span className="pr-beacon">{house.roof}</span>
          </div>
          {house.rows.map(([a, b], i) => {
            const lit = filled[i] !== undefined;
            const isActive = i === active && !lit;
            return (
              <div
                key={i}
                className={`pr-module${isActive ? " active" : ""}${lit ? " lit" : ""}${wrongRow === i ? " wrong" : ""}`}
                onClick={() => !lit && setActive(i)}
              >
                <span className={a === null ? "hole" : ""}>{a ?? filled[i] ?? "?"}</span>
                <span className="pr-joint" />
                <span className={b === null ? "hole" : ""}>{b ?? filled[i] ?? "?"}</span>
              </div>
            );
          })}
          <div className="pr-legs" />
        </div>
        <div className="pr-keys">
          {Array.from({ length: 11 }, (_, n) => (
            <button key={n} className={n === 10 ? "wide" : ""} onClick={() => type(n)}>
              {n}
            </button>
          ))}
        </div>
      </div>
    </Shell>
  );
}

interface Sum {
  text: string;
  answer: number;
}

function makeSum(): Sum {
  const plus = Math.random() < 0.6;
  if (plus) {
    const a = 1 + Math.floor(Math.random() * 10);
    const b = 1 + Math.floor(Math.random() * Math.min(9, 20 - a));
    return { text: `${a} + ${b}`, answer: a + b };
  }
  const a = 3 + Math.floor(Math.random() * 16);
  const b = 1 + Math.floor(Math.random() * Math.min(9, a));
  return { text: `${a} − ${b}`, answer: a - b };
}

interface Meteor {
  id: number;
  value: number;
  x: number;
  y: number;
  speed: number;
  size: number;
  spin: number;
  state: "fall" | "boom" | "wrong" | "burn";
  since: number;
}

const ROUND_SECONDS = 60;
const SHIELDS = 3;
const LANES = [12, 31, 50, 69, 88];

function MeteorRain({ me, onBack }: Props) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [, setFrame] = useState(0);
  const [say, setSay] = useState(
    "Schiet de meteoriet met het juiste antwoord. Mis je er een, dan komt de som later terug!",
  );
  const world = useRef({
    meteors: [] as Meteor[],
    queue: [] as Sum[],
    sum: makeSum(),
    solved: 0,
    misses: 0,
    wrongTaps: 0,
    time: ROUND_SECONDS,
    nextSpawn: 0,
    sinceCorrect: 0,
    lastLane: -1,
    id: 0,
    laser: null as null | { x: number; y: number; at: number },
    hitAt: 0,
  });
  const sky = useRef<HTMLDivElement>(null);

  const start = () => {
    click();
    world.current = {
      ...world.current,
      meteors: [],
      queue: [],
      sum: makeSum(),
      solved: 0,
      misses: 0,
      wrongTaps: 0,
      time: ROUND_SECONDS,
      nextSpawn: 0,
      sinceCorrect: 0,
      laser: null,
    };
    setSay("Schiet!");
    setPhase("play");
  };

  const nextSum = () => {
    const w = world.current;
    w.sum = w.queue.length && Math.random() < 0.5 ? w.queue.shift()! : makeSum();
    w.sinceCorrect = 2;
  };

  useEffect(() => {
    if (phase !== "play") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = world.current;
      w.time -= dt;
      w.nextSpawn -= dt;
      const fallSeconds = Math.max(4.2, 8 - w.solved * 0.18);
      if (w.nextSpawn <= 0) {
        const hasCorrect = w.meteors.some(m => m.state === "fall" && m.value === w.sum.answer);
        const correct = !hasCorrect && (w.sinceCorrect >= 1 || Math.random() < 0.5);
        let value = w.sum.answer;
        if (!correct) {
          do
            value = Math.max(0, w.sum.answer + [-3, -2, -1, 1, 2, 3, 10, -10][Math.floor(Math.random() * 8)]);
          while (value === w.sum.answer || value > 20);
        }
        w.sinceCorrect = correct ? 0 : w.sinceCorrect + 1;
        let lane = Math.floor(Math.random() * LANES.length);
        if (lane === w.lastLane) lane = (lane + 2) % LANES.length;
        w.lastLane = lane;
        w.meteors.push({
          id: w.id++,
          value,
          x: LANES[lane] + (Math.random() * 6 - 3),
          y: -0.12,
          speed: (1 / fallSeconds) * (0.85 + Math.random() * 0.3),
          size: 78 + Math.random() * 18,
          spin: Math.random() * 360,
          state: "fall",
          since: now,
        });
        w.nextSpawn = Math.max(0.9, 1.6 - w.solved * 0.03);
      }
      for (const m of w.meteors) {
        if (m.state === "fall" || m.state === "wrong") {
          m.y += m.speed * dt;
          m.spin += dt * 20;
          if (m.state === "wrong" && now - m.since > 350) m.state = "fall";
          if (m.y >= 0.86) {
            m.state = "burn";
            m.since = now;
            if (m.value === w.sum.answer) {
              w.misses++;
              w.hitAt = now;
              w.queue.push(w.sum);
              bad();
              setSay(
                `Oei, die raakte het schild! ${w.sum.text} = ${w.sum.answer}. Die som komt straks terug.`,
              );
              nextSum();
            }
          }
        }
      }
      w.meteors = w.meteors.filter(m => !(m.state !== "fall" && m.state !== "wrong" && now - m.since > 500));
      if (w.time <= 0 || w.misses >= SHIELDS) {
        w.time = Math.max(0, w.time);
        setPhase("over");
        return;
      }
      setFrame(f => f + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const shoot = (m: Meteor) => {
    const w = world.current;
    if (phase !== "play" || (m.state !== "fall" && m.state !== "wrong")) return;
    if (m.value === w.sum.answer) {
      good();
      m.state = "boom";
      m.since = performance.now();
      w.laser = { x: m.x, y: m.y, at: m.since };
      w.solved++;
      setSay(["Raak!", "Boem!", "Super!", "Wauw, snel!", "Knap!"][w.solved % 5]);
      nextSum();
    } else {
      bad();
      w.wrongTaps++;
      m.state = "wrong";
      m.since = performance.now();
    }
  };

  const w = world.current;
  const now = performance.now();
  const solvedStars = w.solved >= 15 ? 3 : w.solved >= 8 ? 2 : 1;
  const finish: Finish | null =
    phase === "over"
      ? {
          stars: solvedStars,
          title: w.misses >= SHIELDS ? "Schild op!" : "Tijd om!",
          text: `Je schoot ${w.solved} ${w.solved === 1 ? "som" : "sommen"} kapot.`,
          onAgain: start,
        }
      : null;

  return (
    <Shell
      kicker="Planeet Bliksem · missie 1"
      title="Meteorietenregen"
      say={say}
      me={me}
      onBack={onBack}
      finish={finish}
      status={
        <span className="pr-hud">
          <span className="pr-score">
            <b>{w.solved}</b> raak
          </span>
          <span className="pr-shields" aria-label={`${SHIELDS - w.misses} schilden`}>
            {Array.from({ length: SHIELDS }, (_, i) => (
              <i key={i} className={i < SHIELDS - w.misses ? "on" : ""} />
            ))}
          </span>
        </span>
      }
    >
      <div className={`pr-rain${now - w.hitAt < 400 ? " hit" : ""}`}>
        <div className="pr-timer">
          <i style={{ width: `${(w.time / ROUND_SECONDS) * 100}%` }} className={w.time < 10 ? "low" : ""} />
        </div>
        <div className="pr-sky" ref={sky}>
          {w.meteors.map(m => (
            <button
              key={m.id}
              className={`pr-meteor ${m.state}`}
              style={{
                left: `${m.x}%`,
                top: `${m.y * 100}%`,
                width: m.size,
                height: m.size,
              }}
              onPointerDown={() => shoot(m)}
            >
              <span className="rock" style={{ rotate: `${m.spin}deg` }} />
              <b>{m.value}</b>
            </button>
          ))}
          {w.laser && now - w.laser.at < 180 && (
            <svg className="pr-laser" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <line x1="50" y1="100" x2={w.laser.x} y2={w.laser.y * 100 + 6} />
            </svg>
          )}
        </div>
        <div className="pr-shieldline" />
        <div className="pr-base">
          <Robot robot={me.robot} />
          <span className="pr-display">
            {phase === "play" ? (
              <>
                {w.sum.text} = <b>?</b>
              </>
            ) : (
              "– – –"
            )}
          </span>
        </div>
        {phase === "ready" && (
          <div className="pr-ready">
            <p>60 seconden · 3 schilden</p>
            <button className="pr-btn big" onClick={start}>
              Start!
            </button>
          </div>
        )}
      </div>
    </Shell>
  );
}

export const LEVELS = [
  { key: "A", name: "Tankstation (tienrooster)", Component: FuelStation },
  { key: "B", name: "Getallenbaan (sprong over 10)", Component: NumberLine },
  { key: "C", name: "Splitsstation (splitsen)", Component: SplitHouse },
  { key: "D", name: "Meteorietenregen (60 s, 3 schilden)", Component: MeteorRain },
];
