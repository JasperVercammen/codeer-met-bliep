import { useEffect, useRef, useState, type ReactNode } from "react";
import { beep } from "../../core/sound.ts";
import { Robot } from "../components/Robot.tsx";
import { Starfield } from "../components/Starfield.tsx";
import { Stars } from "../components/Stars.tsx";
import { click, shake } from "../components/feedback.ts";
import type { Who } from "./Prototype.tsx";
import { useLater } from "./useLater.ts";
import {
  lineView,
  type CargoTask,
  type FuelTask,
  type HouseTask,
  type LineTask,
  type Sum,
} from "./mathModel.ts";

export interface Props {
  me: Who;
  onBack: () => void;
  title: string;
  kicker: string;
  /** Called once when a run ends, with the stars it earned (0 when it failed). */
  onResult?: (stars: number) => void;
  /** Opens the next mission; offered after a run with at least one star. */
  onNext?: () => void;
}

const good = () => {
  beep(660, 0.09, "triangle", 0.06);
  beep(880, 0.12, "triangle", 0.06, 0.09);
};
const bad = () => beep(180, 0.18, "sawtooth", 0.04);

export const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);

interface Finish {
  stars: number;
  title: string;
  text: string;
  onAgain: () => void;
}

function Shell({
  base,
  say,
  status,
  finish,
  fill = false,
  children,
}: {
  base: Props;
  say: string;
  status: ReactNode;
  finish: Finish | null;
  fill?: boolean;
  children: ReactNode;
}) {
  const { me, onBack, title, kicker, onResult, onNext } = base;
  const finished = finish !== null;
  const result = useRef(onResult);
  result.current = onResult;
  useEffect(() => {
    if (finish) result.current?.(finish.stars);
    // Report once per finished run, not on every render of the finish card.
  }, [finished]);
  const next = finish && finish.stars > 0 ? onNext : undefined;
  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#070a22" />
        <div className="pr-nebula dim" aria-hidden="true" />
        <div className={`pr-level${fill ? " fill" : ""}`}>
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
            <span className="pr-status">{status}</span>
          </header>
          <div className="pr-say">
            <Robot robot={me.robot} />
            <p key={say} aria-live="polite">
              {say}
            </p>
          </div>
          <div className="pr-stage">{children}</div>
        </div>
        {finish && (
          <div className="pr-finish" role="dialog" aria-label={finish.title}>
            <div className="pr-fcard">
              <span className="kicker">{finish.title}</span>
              <Stars count={finish.stars} />
              <p>{finish.text}</p>
              <div className="pr-finbtns">
                <button
                  className={`pr-btn${finish.stars > 0 ? " pr-ghost" : ""}`}
                  onClick={() => {
                    click();
                    finish.onAgain();
                  }}
                >
                  Nog eens
                </button>
                <button
                  className={`pr-btn${next || finish.stars === 0 ? " pr-ghost" : ""}`}
                  onClick={() => {
                    click();
                    onBack();
                  }}
                >
                  Naar de kaart
                </button>
                {next && (
                  <button
                    className="pr-btn"
                    onClick={() => {
                      click();
                      next();
                    }}
                  >
                    Volgende missie
                  </button>
                )}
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

function FuelStation(props: Props & { tasks: FuelTask[] }) {
  const { me, tasks: FUEL } = props;
  const game = useRun(FUEL.length);
  const later = useLater();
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
      later(game.next, 1600);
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
      base={props}
      say={say}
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

function NumberLine(props: Props & { tasks: LineTask[]; upTo: number }) {
  const { me, tasks: JUMPS, upTo } = props;
  const game = useRun(JUMPS.length);
  const later = useLater();
  const q = JUMPS[Math.min(game.step, JUMPS.length - 1)];
  const answer = q.from + q.by;
  const { lo, span } = lineView(q, upTo);
  const wrap = useRef<HTMLDivElement>(null);
  const ten = q.by > 0 ? Math.ceil((q.from + 1) / 10) * 10 : Math.floor((q.from - 1) / 10) * 10;
  const crosses = (q.by > 0 && answer > ten) || (q.by < 0 && answer < ten);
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

  // On a narrow screen the line scrolls sideways: keep Bliep in view.
  useEffect(() => {
    const box = wrap.current;
    if (!box || box.scrollWidth <= box.clientWidth) return;
    const left = ((at - lo) / span) * box.scrollWidth - box.clientWidth / 2;
    box.scrollTo?.({ left: Math.max(0, left), behavior: "smooth" });
  }, [at, lo, span]);

  const choose = (n: number) => {
    if (busy) return;
    if (n !== answer) {
      bad();
      game.miss();
      setWrong(n);
      later(() => setWrong(null), 600);
      setSay(
        crosses
          ? `Spring eerst naar ${ten}. Hoeveel moet er dan nog bij?`
          : "Tel de sprongen op de baan. Probeer nog eens!",
      );
      return;
    }
    good();
    setBusy(true);
    const path: [number, number][] = crosses
      ? [
          [q.from, ten],
          [ten, answer],
        ]
      : [[q.from, answer]];
    path.forEach((step, i) =>
      later(() => {
        setHops(h => [...h, step]);
        setAt(step[1]);
        setHop(k => k + 1);
        beep(500 + i * 200, 0.08, "triangle", 0.05);
      }, i * 750),
    );
    const sizes = path.map(([a, b]) => Math.abs(b - a));
    setSay(
      crosses
        ? `Eerst ${sizes[0]} naar ${ten}, dan nog ${sizes[1]}. Ik ben op ${answer}!`
        : `Ik ben op ${answer}!`,
    );
    later(game.next, path.length * 750 + 1000);
  };

  const pos = (n: number) => `${((n - lo) / span) * 100}%`;
  return (
    <Shell
      base={props}
      say={say}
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
        <div className="pr-trackwrap" ref={wrap}>
          <div className="pr-track" style={{ "--stones": span + 1 } as React.CSSProperties}>
            <svg className="pr-arcs" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
              {hops.map(([a, b], i) => {
                const x1 = ((a - lo) / span) * 200;
                const x2 = ((b - lo) / span) * 200;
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
              {Array.from({ length: span + 1 }, (_, k) => lo + k).map(n => (
                <button
                  key={n}
                  style={{ left: pos(n) }}
                  className={`${n % 10 === 0 ? "ten" : ""}${n % 5 === 0 ? " five" : ""}${n === wrong ? " wrong" : ""}${busy && n === answer ? " correct" : ""}${n === q.from ? " from" : ""}`}
                  onClick={() => choose(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

function SplitHouse(props: Props & { tasks: HouseTask[] }) {
  const { tasks: HOUSES } = props;
  const game = useRun(HOUSES.length);
  const later = useLater();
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
      later(() => setWrongRow(null), 500);
      return;
    }
    good();
    const nextFilled = { ...filled, [active]: n };
    setFilled(nextFilled);
    const open = house.rows.findIndex((_, i) => nextFilled[i] === undefined);
    if (open === -1) {
      setSay("Het hele station is verlicht!");
      later(game.next, 1300);
    } else {
      setActive(open);
      setSay("Goed zo! Volgende raam.");
    }
  };

  return (
    <Shell
      base={props}
      say={say}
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

const SHIELDS = 3;
const LANES = [12, 31, 50, 69, 88];

function SumText({ text }: { text: string }) {
  const [before, after] = text.split("?");
  return (
    <>
      {before}
      <b>?</b>
      {after}
    </>
  );
}

function MeteorRain(props: Props & { make: () => Sum; seconds?: number; goal?: number }) {
  const { me, make, seconds, goal } = props;
  const timed = seconds !== undefined || goal === undefined;
  const makeRef = useRef(make);
  makeRef.current = make;
  const limit = seconds ?? 60;
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [, setFrame] = useState(0);
  const [say, setSay] = useState(
    "Schiet de meteoriet met het juiste antwoord. Mis je er een, dan komt de som later terug!",
  );
  const world = useRef({
    meteors: [] as Meteor[],
    queue: [] as Sum[],
    sum: { text: "", answer: -1 } as Sum,
    solved: 0,
    misses: 0,
    wrongTaps: 0,
    time: limit,
    nextSpawn: 0,
    sinceCorrect: 0,
    lastLane: -1,
    id: 0,
    laser: null as null | { x: number; y: number; at: number },
    hitAt: 0,
  });
  const sky = useRef<HTMLDivElement>(null);

  // The finish card's 'Nog eens' already plays the click; the Start! button adds its own.
  const start = () => {
    world.current = {
      ...world.current,
      meteors: [],
      queue: [],
      sum: make(),
      solved: 0,
      misses: 0,
      wrongTaps: 0,
      time: limit,
      nextSpawn: 0,
      sinceCorrect: 0,
      laser: null,
    };
    setSay("Schiet!");
    setPhase("play");
  };

  const nextSum = () => {
    const w = world.current;
    const previous = w.sum.text;
    if (w.queue.length && Math.random() < 0.5) w.sum = w.queue.shift()!;
    else {
      let sum = makeRef.current();
      for (let tries = 0; sum.text === previous && tries < 8; tries++) sum = makeRef.current();
      w.sum = sum;
    }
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
      if (timed) w.time -= dt;
      w.nextSpawn -= dt;
      const fallSeconds = Math.max(4.2, 8 - w.solved * 0.18);
      if (w.nextSpawn <= 0) {
        const hasCorrect = w.meteors.some(m => m.state === "fall" && m.value === w.sum.answer);
        const correct = !hasCorrect && (w.sinceCorrect >= 1 || Math.random() < 0.5);
        let value = w.sum.answer;
        if (!correct) {
          do
            value = Math.max(0, w.sum.answer + [-3, -2, -1, 1, 2, 3, 10, -10][Math.floor(Math.random() * 8)]);
          while (value === w.sum.answer || value > Math.max(20, w.sum.answer + 10));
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
      if (
        (timed && w.time <= 0) ||
        w.misses >= SHIELDS ||
        (goal !== undefined && !timed && w.solved >= goal)
      ) {
        w.time = Math.max(0, w.time);
        setPhase("over");
        return;
      }
      setFrame(f => f + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, timed, goal]);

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
  const slips = w.misses + w.wrongTaps;
  const shieldsGone = w.misses >= SHIELDS;
  const solvedStars = shieldsGone
    ? 0
    : timed
      ? w.solved >= Math.round((15 * limit) / 60)
        ? 3
        : w.solved >= Math.round((8 * limit) / 60)
          ? 2
          : w.solved > 0
            ? 1
            : 0
      : starsFor(slips);
  const finish: Finish | null =
    phase === "over"
      ? {
          stars: solvedStars,
          title: shieldsGone ? "Schild op!" : timed ? "Tijd om!" : "Missie gelukt!",
          text:
            `Je schoot ${w.solved} ${w.solved === 1 ? "som" : "sommen"} kapot.` +
            (solvedStars === 0 ? " Probeer het nog eens!" : ""),
          onAgain: start,
        }
      : null;

  return (
    <Shell
      base={props}
      say={say}
      fill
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
          <i
            style={{ width: `${(timed ? w.time / limit : 1 - w.solved / (goal ?? 1)) * 100}%` }}
            className={timed && w.time < 10 ? "low" : ""}
          />
        </div>
        <div className="pr-sky" ref={sky}>
          {w.meteors.map(m => (
            <button
              key={m.id}
              className={`pr-meteor ${m.state}`}
              style={{
                left: `${m.x}%`,
                top: `${m.y * 100}%`,
                width: `min(${m.size}px, ${(m.size / 96) * 18}cqi)`,
                height: `min(${m.size}px, ${(m.size / 96) * 18}cqi)`,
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
          <span className="pr-display">{phase === "play" ? <SumText text={w.sum.text} /> : "– – –"}</span>
        </div>
        {phase === "ready" && (
          <div className="pr-ready">
            <p>{timed ? `${limit} seconden · 3 schilden` : `Schiet er ${goal} · 3 schilden`}</p>
            <button
              className="pr-btn big"
              onClick={() => {
                click();
                start();
              }}
            >
              Start!
            </button>
          </div>
        )}
      </div>
    </Shell>
  );
}

function cargoSay(q: CargoTask) {
  if (q.mode === "times")
    return `${q.rows} ${q.rows === 1 ? "rij" : "rijen"} van ${q.cols} kratten. Hoeveel kratten zijn dat samen?`;
  if (q.mode === "divide")
    return `${q.rows * q.cols} kratten, eerlijk verdeeld over ${q.rows} raketten. Hoeveel krijgt elke raket?`;
  return "Hoeveel kratten staan er in het ruim? Een volle rij is 10.";
}

function cargoHint(q: CargoTask) {
  if (q.mode === "times")
    return `Tel per rij: ${Array.from({ length: Math.min(3, q.rows) }, (_, i) => (i + 1) * q.cols).join(", ")}, …`;
  if (q.mode === "divide") return "Kijk naar één raket. Hoeveel kratten staan daar?";
  return "Tel eerst de volle rijen: 10, 20, 30… en dan de losse erbij.";
}

function Keypad({
  value,
  onChange,
  onOk,
}: {
  value: string;
  onChange: (v: string) => void;
  onOk: () => void;
}) {
  return (
    <div className="pr-keys">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
        <button key={n} onClick={() => value.length < 3 && onChange(value + n)}>
          {n}
        </button>
      ))}
      <button className="soft" onClick={() => onChange(value.slice(0, -1))} aria-label="Wissen">
        ⌫
      </button>
      <button onClick={() => value.length < 3 && onChange(value === "0" ? "0" : value + "0")}>0</button>
      <button className="ok" onClick={onOk} disabled={!value}>
        OK
      </button>
    </div>
  );
}

function Cargo(props: Props & { tasks: CargoTask[] }) {
  const { tasks: CARGO } = props;
  const game = useRun(CARGO.length);
  const later = useLater();
  const q = CARGO[Math.min(game.step, CARGO.length - 1)];
  const [typed, setTyped] = useState("");
  const [solved, setSolved] = useState(false);
  const [say, setSay] = useState("");
  const hold = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setTyped("");
    setSolved(false);
    setSay(cargoSay(q));
  }, [game.step, game.run, q]);

  const submit = () => {
    if (!typed || solved) return;
    click();
    if (Number(typed) === q.answer) {
      good();
      setSolved(true);
      setSay(q.mode === "tens" ? `Ja! Dat zijn er ${q.answer}.` : `Ja! ${q.text} = ${q.answer}.`);
      later(game.next, 1300);
    } else {
      bad();
      game.miss();
      shake(hold.current);
      setTyped("");
      setSay(cargoHint(q));
    }
  };

  const big = q.rows * q.cols + q.loose > 40;
  return (
    <Shell
      base={props}
      say={say}
      status={<Steps step={game.step} total={game.total} />}
      finish={finishOf(game)}
    >
      <div className="pr-cargo">
        <div className="pr-cargoleft">
          <div className="pr-sumcard small">
            <span>{q.mode === "tens" ? "Hoeveel?" : q.text}</span>
            <span className="op">=</span>
            <span className={`ans${solved ? " solved" : ""}`}>{typed || "?"}</span>
          </div>
          <div
            className={`pr-hold ${q.mode}${big ? " big" : ""}`}
            ref={hold}
            key={`${game.run}-${game.step}`}
          >
            {q.mode === "divide"
              ? Array.from({ length: q.rows }, (_, r) => (
                  <div key={r} className="pr-bay">
                    <span className="pr-bayicon">🚀</span>
                    {Array.from({ length: q.cols }, (_, c) => (
                      <i
                        key={c}
                        className="pr-crate"
                        style={{ animationDelay: `${(c * q.rows + r) * 25}ms` }}
                      />
                    ))}
                  </div>
                ))
              : Array.from({ length: q.rows }, (_, r) => (
                  <div key={r} className={`pr-crow${q.mode === "tens" ? " pallet" : ""}`}>
                    {Array.from({ length: q.cols }, (_, c) => (
                      <i
                        key={c}
                        className="pr-crate"
                        style={{ animationDelay: `${(r * q.cols + c) * 18}ms` }}
                      />
                    ))}
                    {q.mode === "times" && <span className="pr-rowsum">{(r + 1) * q.cols}</span>}
                  </div>
                ))}
            {q.loose > 0 && (
              <div className="pr-crow loose">
                {Array.from({ length: q.loose }, (_, c) => (
                  <i key={c} className="pr-crate" style={{ animationDelay: `${(q.rows * 10 + c) * 18}ms` }} />
                ))}
              </div>
            )}
          </div>
        </div>
        <Keypad
          value={typed}
          onChange={v => {
            click();
            setTyped(v);
          }}
          onOk={submit}
        />
      </div>
    </Shell>
  );
}

interface OopsRound {
  items: { text: string; shown: number; answer: number }[];
  wrong: number;
  options: number[];
}

function makeOopsRound(make: () => Sum): OopsRound {
  const items: OopsRound["items"] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (items.length < 4 && guard++ < 60) {
    const sum = make();
    if (seen.has(sum.text)) continue;
    seen.add(sum.text);
    items.push({ text: sum.text, shown: sum.answer, answer: sum.answer });
  }
  const wrong = Math.floor(Math.random() * items.length);
  const item = items[wrong];
  const offsets = [-2, -1, 1, 2, ...(item.answer >= 10 ? [10, -10] : [])].filter(d => item.answer + d >= 0);
  item.shown = item.answer + offsets[Math.floor(Math.random() * offsets.length)];
  // Three choices around the right answer, so it is not always the smallest or the middle one.
  const options = new Set([item.answer, item.shown]);
  const near = [-2, -1, 1, 2, 3].map(d => item.answer + d).filter(n => n >= 0 && !options.has(n));
  while (options.size < 3 && near.length)
    options.add(near.splice(Math.floor(Math.random() * near.length), 1)[0]);
  return { items, wrong, options: [...options].sort((a, b) => a - b) };
}

function Oops(props: Props & { make: () => Sum; count: number }) {
  const { make, count } = props;
  const [rounds, setRounds] = useState(() => Array.from({ length: count }, () => makeOopsRound(make)));
  const game = useRun(rounds.length);
  const later = useLater();
  const round = rounds[Math.min(game.step, rounds.length - 1)];
  const [found, setFound] = useState(false);
  const [fixed, setFixed] = useState(false);
  const [shaking, setShaking] = useState<number | null>(null);
  const [say, setSay] = useState("");
  useEffect(() => {
    setFound(false);
    setFixed(false);
    setSay("Ik heb snel gerekend… maar één som is fout! Welke?");
  }, [game.step, game.run]);

  const tapCard = (i: number) => {
    if (found) return;
    click();
    if (i === round.wrong) {
      good();
      setFound(true);
      setSay("Gevonden! Wat had ik moeten antwoorden?");
    } else {
      bad();
      game.miss();
      setShaking(i);
      later(() => setShaking(null), 350);
      setSay("Nee hoor, die klopt! Reken nog eens na.");
    }
  };

  const fix = (n: number) => {
    if (fixed) return;
    click();
    if (n === round.items[round.wrong].answer) {
      good();
      setFixed(true);
      setSay("Dank je! Nu klopt alles weer.");
      later(game.next, 1200);
    } else {
      bad();
      game.miss();
      setSay("Hmm, dat klopt ook niet. Probeer nog eens.");
    }
  };

  return (
    <Shell
      base={props}
      say={say}
      status={<Steps step={game.step} total={game.total} />}
      finish={
        finishOf(game) && {
          ...finishOf(game)!,
          onAgain: () => {
            setRounds(Array.from({ length: count }, () => makeOopsRound(make)));
            game.again();
          },
        }
      }
    >
      <div className="pr-oops" key={`${game.run}-${game.step}`}>
        <div className="pr-sheet">
          <span className="kicker">Rekenblad van Bliep</span>
          {round.items.map((item, i) => {
            const isWrong = i === round.wrong;
            const [before, after] = item.text.split("?");
            return (
              <button
                key={i}
                className={`pr-line${found && isWrong ? " caught" : ""}${shaking === i ? " nope" : ""}`}
                onClick={() => tapCard(i)}
              >
                <span>
                  {before}
                  {found && isWrong ? (
                    <>
                      <s>{item.shown}</s>
                      <b className={fixed ? "fixed" : "blank"}>{fixed ? item.answer : "?"}</b>
                    </>
                  ) : (
                    <b>{item.shown}</b>
                  )}
                  {after}
                </span>
                <em>{found && isWrong ? (fixed ? "✓" : "✗") : "✓"}</em>
              </button>
            );
          })}
        </div>
        {found && !fixed && (
          <div className="pr-fixes">
            {round.options.map(n => (
              <button key={n} className="pr-btn" onClick={() => fix(n)}>
                {n}
              </button>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}

export { Cargo, FuelStation, MeteorRain, NumberLine, Oops, SplitHouse };
