import { useEffect, useMemo, useRef, useState } from "react";
import type { BlockType, Board, Program, ProgramNode, SpecItem } from "../../universes/coding/types.ts";
import { DIR_ORDER, ICON } from "../../universes/coding/defs.ts";
import { blockLabel, clauseText, condText, joinText } from "../../universes/coding/text.ts";
import { t } from "../../core/i18n/index.ts";
import { parseBoard } from "../../universes/coding/engine.ts";
import { cardOf } from "../../universes/coding/features.ts";
import {
  type Lesson,
  type LessonFrame,
  type LessonPart,
  fillGap,
  lessonTrace,
  markLessonsSeen,
} from "../../universes/coding/lessons.ts";
import { lessonText } from "../../universes/coding/lessons/text/index.ts";
import { fromSpec } from "../../universes/coding/program.ts";
import { myRobot } from "../../core/pilots.ts";
import { beep } from "../../core/sound.ts";
import { robotSVG } from "../art.js";
import { Html } from "../components/Html.tsx";
import type { Failure } from "../../universes/coding/engine.ts";
import { failMessage } from "./messages.ts";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const preorder = (list: Program): ProgramNode[] =>
  list.flatMap(node => [node, ...preorder(node.body || []), ...preorder(node.else || [])]);
const gapAt = (spec: Lesson["practice"]["spec"]) =>
  preorder(fromSpec(spec)).findIndex(node => (node.type as string) === "?" || (node.join as string) === "?");

function Condition({ node }: { node: ProgramNode }) {
  return (
    <span className="les-cond">
      {(node.join as string) === "?" ? (
        <>
          {clauseText(t, node.dir!, node.sense!)} <span className="les-gap">?</span>{" "}
          {clauseText(t, node.second!.dir, node.second!.sense)}
        </>
      ) : (
        condText(t, node.dir!, node.sense!, node.join ?? null, node.second ?? null)
      )}
    </span>
  );
}

function Body({ list, running, fresh }: { list: Program; running: Set<number>; fresh: number | null }) {
  return (
    <div className="loop-body">
      {list.length ? (
        list.map(node => <LessonNode key={node.id} node={node} running={running} fresh={fresh} />)
      ) : (
        <div className="empty">niets</div>
      )}
    </div>
  );
}

function LessonNode({
  node,
  running,
  fresh,
}: {
  node: ProgramNode;
  running: Set<number>;
  fresh: number | null;
}) {
  const state = (running.has(node.id) ? " run" : "") + (fresh === node.id ? " les-new" : "");
  if ((node.type as string) === "?")
    return (
      <div className={"chip les-gap" + state} data-id={node.id}>
        ?
      </div>
    );
  const box = (kind: string, head: React.ReactNode, inner: React.ReactNode) => (
    <div className={"loop" + kind + state} data-id={node.id}>
      <div className="loop-head">{head}</div>
      {inner}
    </div>
  );
  const body = (list: Program) => <Body list={list} running={running} fresh={fresh} />;
  if (node.type === "loop")
    return box(
      "",
      <>
        <Html html={ICON.loop} />
        {t("program.repeat")}{" "}
        {node.source === "num" ? (
          <span className="num">{node.times}</span>
        ) : (
          <span className="badge">
            {t(node.source === "stars" ? "program.sourceStars" : "program.sourceCounter")}
          </span>
        )}{" "}
        {t("program.times")}
      </>,
      body(node.body!),
    );
  if (node.type === "whileB")
    return box(
      " k-while",
      <>
        <Html html={ICON.whileB} />
        {t("program.while")} <Condition node={node} />
      </>,
      body(node.body!),
    );
  if (node.type === "until")
    return box(
      " k-until",
      <>
        <Html html={ICON.until} />
        {t("program.untilBattery")}
      </>,
      body(node.body!),
    );
  if (node.type === "if")
    return box(
      " k-if",
      <>
        <Html html={ICON.if} />
        {t("program.if")} <Condition node={node} />
      </>,
      <>
        {body(node.body!)}
        {node.else && node.else.length > 0 && (
          <>
            <div className="else-label">anders</div>
            {body(node.else)}
          </>
        )}
      </>,
    );
  if (node.type === "setvar")
    return (
      <div className={"chip t-setvar" + state} data-id={node.id}>
        <Html html={ICON.setvar} />
        {t("block.setvar")} <span className="num">{node.value}</span>
      </div>
    );
  return (
    <div className={`chip t-${node.type}` + state} data-id={node.id}>
      <Html html={ICON[node.type]} />
      {blockLabel(t, node.type)}
    </div>
  );
}

const choiceLabel = (choice: SpecItem) =>
  typeof choice !== "string"
    ? t("lessons.thisBlock")
    : choice === "and" || choice === "or"
      ? joinText(t, choice)
      : blockLabel(t, choice as BlockType);

function Choice({ choice }: { choice: SpecItem }) {
  if (choice === "and" || choice === "or") return <span className="les-word">{joinText(t, choice)}</span>;
  return <LessonNode node={fromSpec([choice])[0]} running={new Set()} fresh={null} />;
}

interface BoardView {
  frame: LessonFrame | null;
  status: "ok" | "fail" | "";
  bumps: number;
}

export const LESSONS_OPEN_CLASS = "les-open";

const CELL_KINDS: Record<string, string> = { "#": "rock", "*": "star", K: "btn", D: "door" };

function LessonBoard({
  rows,
  index,
  count,
  cell,
  lesson,
  view,
  current,
}: {
  rows: Board;
  index: number;
  count: number;
  cell: number;
  lesson: Lesson;
  view: BoardView;
  current: boolean;
}) {
  const world = useMemo(() => parseBoard(rows), [rows]);
  const facing = DIR_ORDER.indexOf((lesson.flags && lesson.flags.facing) || "right");
  const turn = !!(lesson.flags && lesson.flags.turn);
  const frame = view.frame;
  const collected = new Set(frame ? frame.collected : []);
  const bots = frame ? frame.bots : world.starts.map(([x, y]) => ({ x, y, dir: facing }));
  const shown = world.starts.slice(0, world.goals.length > 1 ? 2 : 1);
  return (
    <div
      className={
        "les-board" +
        (view.status ? " " + view.status : "") +
        (current ? " cur" : "") +
        (frame && frame.buttonPressed ? " pressed" : "")
      }
      style={
        {
          "--c": cell + "px",
          gridTemplateColumns: `repeat(${rows[0].length},var(--c))`,
          gridTemplateRows: `repeat(${rows.length},var(--c))`,
        } as React.CSSProperties
      }
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) => {
          const key = x + "," + y;
          const goal = world.goals.findIndex(g => g && g[0] === x && g[1] === y);
          const kind = CELL_KINDS[ch] ?? (goal >= 0 ? "goal" + (goal ? " g2" : "") : "");
          return (
            <i
              key={key}
              className={`les-cell ${kind}${(x + y) % 2 ? " alt" : ""}${collected.has(key) ? " got" : ""}`}
            />
          );
        }),
      )}
      {shown.map((_, k) => {
        const bot = bots[k];
        if (!bot) return null;
        const bumped = frame && !frame.ok && frame.activeBot === k;
        return (
          <span
            key={k + "-" + (bumped ? view.bumps : 0)}
            className={"les-bot" + (k ? " b2" : "") + (bumped ? " bump" : "")}
            style={{ transform: `translate(calc(${bot.x}*var(--c)),calc(${bot.y}*var(--c)))` }}
          >
            <Html html={robotSVG(myRobot())} />
            {turn && <b className="nose" style={{ transform: `rotate(${bot.dir * 90}deg)` }} />}
          </span>
        );
      })}
      {count > 1 && <em className="les-bl">{t("mission.board", { number: index + 1 })}</em>}
    </div>
  );
}

interface Props {
  lessons: Lesson[];
  start?: number;
  replay?: boolean;
  onClose: () => void;
}

export function Lessons({ lessons, start = 0, replay = false, onClose }: Props) {
  const [k, setK] = useState(start);
  const [step, setStep] = useState<1 | 2>(1);
  const viewed = useRef(new Set<number>([start]));
  const lesson = lessons[k];
  const last = k === lessons.length - 1;

  const root = useRef<HTMLDivElement>(null);
  const close = () => {
    markLessonsSeen(replay ? lessons.filter((_, j) => viewed.current.has(j)) : lessons);
    onClose();
  };
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    document.body.classList.add(LESSONS_OPEN_CLASS);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeRef.current();
      }
      if (event.key !== "Tab" || !root.current) return;
      const focusable = [
        ...root.current.querySelectorAll<HTMLButtonElement>("button:not([disabled]):not([hidden])"),
      ];
      const focused = focusable.indexOf(document.activeElement as HTMLButtonElement);
      const atEdge = event.shiftKey ? focused === 0 : focused === focusable.length - 1;
      if (focusable.length && (focused < 0 || atEdge)) {
        event.preventDefault();
        focusable[event.shiftKey ? focusable.length - 1 : 0].focus();
      }
    };
    addEventListener("keydown", onKeyDown, true);
    return () => {
      removeEventListener("keydown", onKeyDown, true);
      document.body.classList.remove(LESSONS_OPEN_CLASS);
    };
  }, []);
  const look = (j: number) => {
    viewed.current.add(j);
    setK(j);
    setStep(1);
  };

  return (
    <div
      className="les"
      ref={root}
      onClick={event => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="les-card panel hazard" role="dialog" aria-modal="true" aria-labelledby="lesTitle">
        <div className="les-top">
          <span className="kicker">
            {replay ? t("lessons.explain") : t("lessons.newBlocks", { count: lessons.length })}
          </span>
          {lessons.length > 1 && (
            <div className="les-tabs">
              {lessons.map((item, j) => (
                <button key={item.id} className={"les-tab" + (j === k ? " on" : "")} onClick={() => look(j)}>
                  {lessonText(item).title}
                </button>
              ))}
            </div>
          )}
          <button className="sbtn les-skip" onClick={close}>
            {t(replay ? "lessons.close" : "lessons.skip")} ✕
          </button>
        </div>
        <h2 id="lesTitle">{step === 1 ? lessonText(lesson).title : t("lessons.yourTurn")}</h2>
        <ol className="les-steps">
          <li className={step === 1 ? "on" : "done"}>{t("lessons.look")}</li>
          <li className={step === 2 ? "on" : ""}>{t("lessons.try")}</li>
        </ol>
        {step === 1 ? (
          <Look key={lesson.id} lesson={lesson} onNext={() => setStep(2)} />
        ) : (
          <Try
            key={lesson.id}
            lesson={lesson}
            doneLabel={t(last ? (replay ? "lessons.done" : "lessons.toMission") : "lessons.nextBlock")}
            onBack={() => setStep(1)}
            onDone={() => (last ? close() : look(k + 1))}
          />
        )}
      </div>
    </div>
  );
}

type Question = { text: string; kind: "" | "ask" | "good" | "bad" };

function useStage(lesson: Lesson, part: LessonPart) {
  const boards = lesson[part].boards;
  const [views, setViews] = useState<BoardView[]>(() =>
    boards.map(() => ({ frame: null, status: "", bumps: 0 })),
  );
  const [current, setCurrent] = useState(-1);
  const [running, setRunning] = useState<Set<number>>(new Set());
  const [question, setQuestion] = useState<Question>({ text: "", kind: "" });
  const [hudFrame, setHudFrame] = useState<LessonFrame | null>(null);
  const [cell, setCell] = useState(40);
  const area = useRef<HTMLDivElement>(null);
  const token = useRef(0);

  useEffect(() => {
    const width = Math.max(
      180,
      (area.current?.clientWidth || 300) - 12 * (boards.length - 1) - 8 * boards.length,
    );
    const sumWidth = boards.reduce((total, board) => total + board[0].length, 0);
    const maxHeight = Math.max(...boards.map(board => board.length));
    setCell(
      Math.max(
        24,
        Math.min(60, Math.floor(width / sumWidth), Math.floor((innerWidth < 640 ? 150 : 240) / maxHeight)),
      ),
    );
    return () => {
      token.current++;
    };
  }, [boards]);

  const reset = () => {
    setViews(boards.map(() => ({ frame: null, status: "", bumps: 0 })));
    setCurrent(-1);
    setRunning(new Set());
    setHudFrame(null);
  };

  async function animate(program: Program, magic: Program) {
    const id = ++token.current;
    const alive = () => token.current === id;
    const runs = lessonTrace(lesson, part, program, magic);
    reset();
    setQuestion({ text: "", kind: "" });
    const got = new Set<string>();
    for (let b = 0; b < runs.length; b++) {
      setCurrent(b);
      for (const frame of runs[b].frames) {
        if (!alive()) return false;
        const ask =
          frame.nodeType === "until" && !lesson.features.includes("b:until") ? null : frame.question;
        setRunning(new Set(frame.nodeIds));
        setHudFrame(frame);
        frame.collected.forEach(key => {
          if (got.has(b + ":" + key)) return;
          got.add(b + ":" + key);
          beep(988, 0.07, "square", 0.035);
        });
        setViews(list =>
          list.map((view, j) =>
            j === b ? { ...view, frame, bumps: view.bumps + (frame.ok ? 0 : 1) } : view,
          ),
        );
        if (ask)
          setQuestion({
            text: (frame.bots.length > 1 ? `Bliep ${frame.activeBot + 1}: ` : "") + ask,
            kind: "ask",
          });
        if (frame.ok && frame.moved) beep(392, 0.04, "triangle", 0.03);
        await sleep(ask ? 1100 : frame.moved ? 560 : 250);
      }
      if (!alive()) return false;
      setRunning(new Set());
      setCurrent(-1);
      const won = runs[b].outcome === "win";
      setViews(list => list.map((view, j) => (j === b ? { ...view, status: won ? "ok" : "fail" } : view)));
      if (!won) {
        setQuestion({ text: failMessage(runs[b].outcome as Failure), kind: "bad" });
        beep(140, 0.25, "sawtooth", 0.05);
        return false;
      }
      if (b < runs.length - 1) await sleep(500);
    }
    return alive();
  }

  const stop = () => {
    token.current++;
  };

  const play = (
    <div className="les-play">
      <Hud lesson={lesson} frame={hudFrame} />
      <p className={"les-q" + (question.kind ? " " + question.kind : "")} aria-live="polite">
        {question.text}
      </p>
      <div className="les-boards" ref={area}>
        {boards.map((rows, b) => (
          <LessonBoard
            key={b}
            rows={rows}
            index={b}
            count={boards.length}
            cell={cell}
            lesson={lesson}
            view={views[b]}
            current={current === b}
          />
        ))}
      </div>
    </div>
  );

  return { play, running, animate, stop, reset, setQuestion };
}

function Hud({ lesson, frame }: { lesson: Lesson; frame: LessonFrame | null }) {
  const flags = lesson.flags || {};
  const parts: string[] = [];
  if (flags.loopSources && flags.loopSources.includes("stars"))
    parts.push(t("hud.stars", { count: frame ? frame.collected.length : 0 }));
  if (flags.counter) parts.push(t("hud.counter", { value: frame ? frame.counter : 0 }));
  return (
    <div className="les-hud" hidden={!parts.length}>
      {parts.map(part => (
        <span key={part}>{part}</span>
      ))}
    </div>
  );
}

function Programs({
  program,
  magic,
  hasMagic,
  running,
  fresh,
}: {
  program: Program;
  magic: Program;
  hasMagic: boolean;
  running: Set<number>;
  fresh: number | null;
}) {
  const list = (nodes: Program) =>
    nodes.map(node => <LessonNode key={node.id} node={node} running={running} fresh={fresh} />);
  return (
    <div className="les-progs">
      {hasMagic && (
        <>
          <h3>{t("lessons.magic")}</h3>
          <div className="program fn les-prog">{list(magic)}</div>
          <h3>{t("lessons.program")}</h3>
        </>
      )}
      <div className="program les-prog">{list(program)}</div>
    </div>
  );
}

function Look({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  const program = useMemo(() => fromSpec(lesson.demo.spec), [lesson]);
  const magic = useMemo(() => fromSpec(lesson.demo.magic || []), [lesson]);
  const stage = useStage(lesson, "demo");
  const next = useRef<HTMLButtonElement>(null);

  const show = async () => {
    if (await stage.animate(program, magic)) stage.setQuestion({ text: t("lessons.demoDone"), kind: "good" });
  };

  useEffect(() => {
    next.current?.focus({ preventScroll: true });
    const timer = setTimeout(show, 500);
    return () => {
      clearTimeout(timer);
      stage.stop();
    };
  }, [lesson]);

  return (
    <>
      <div className="les-cards">
        {lesson.features.map(feature => (
          <Html key={feature} html={cardOf(feature).html} />
        ))}
      </div>
      <div className="les-say">
        {lessonText(lesson).say.map(line => (
          <p key={line} dangerouslySetInnerHTML={{ __html: line }} />
        ))}
      </div>
      <div className="les-stage">
        <Programs
          program={program}
          magic={magic}
          hasMagic={!!lesson.demo.magic}
          running={stage.running}
          fresh={null}
        />
        {stage.play}
      </div>
      <div className="les-btns">
        <button className="sbtn" onClick={show}>
          {t("lessons.again")}
        </button>
        <button className="sbtn go" ref={next} onClick={onNext}>
          {t("lessons.myTurn")}
        </button>
      </div>
    </>
  );
}

function Try({
  lesson,
  doneLabel,
  onBack,
  onDone,
}: {
  lesson: Lesson;
  doneLabel: string;
  onBack: () => void;
  onDone: () => void;
}) {
  const practice = lesson.practice;
  const magic = useMemo(() => fromSpec(practice.magic || []), [practice]);
  const blank = useMemo(() => fromSpec(practice.spec), [practice]);
  const [program, setProgram] = useState(blank);
  const [fresh, setFresh] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<Set<number>>(new Set());
  const [right, setRight] = useState<number | null>(null);
  const [sub, setSub] = useState(() => t("lessons.pick"));
  const busy = useRef(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(resetTimer.current), []);
  const stage = useStage(lesson, "practice");
  const done = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    stage.setQuestion({ text: t("lessons.whichBlock"), kind: "" });
    return () => stage.stop();
  }, []);

  useEffect(() => {
    if (right === null) return;
    done.current?.focus({ preventScroll: true });
    done.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
  }, [right]);

  const choose = async (j: number) => {
    if (busy.current || wrong.has(j) || right !== null) return;
    busy.current = true;
    setPicked(j);
    setSub(t("lessons.watch"));
    const filled = fromSpec(fillGap(practice.spec, practice.choices[j]));
    setProgram(filled);
    const at = gapAt(practice.spec);
    setFresh(at >= 0 ? preorder(filled)[at].id : null);
    const ok = await stage.animate(filled, magic);
    busy.current = false;
    setPicked(null);
    if (ok) {
      setRight(j);
      stage.setQuestion({ text: t("lessons.works"), kind: "good" });
      [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.12, "square", 0.035, i * 0.09));
      return;
    }
    setWrong(list => new Set(list).add(j));
    setSub(t("lessons.wrong"));
    resetTimer.current = setTimeout(() => {
      if (!busy.current) {
        setProgram(blank);
        setFresh(null);
      }
    }, 1400);
  };

  return (
    <>
      <div className="les-say">
        <p dangerouslySetInnerHTML={{ __html: lessonText(lesson).ask }} />
        <p className="les-sub">{sub}</p>
      </div>
      <div className="les-stage">
        <Programs
          program={program}
          magic={magic}
          hasMagic={!!practice.magic}
          running={stage.running}
          fresh={fresh}
        />
        {stage.play}
      </div>
      <div className="les-choices">
        {practice.choices.map((choice, j) => (
          <button
            key={j}
            className={
              "les-choice" +
              (picked === j ? " picked" : "") +
              (wrong.has(j) ? " wrong" : "") +
              (right === j ? " right" : "")
            }
            disabled={wrong.has(j) || right !== null}
            aria-label={t("lessons.choose", { block: choiceLabel(choice) })}
            onClick={() => choose(j)}
          >
            <Choice choice={choice} />
          </button>
        ))}
      </div>
      <div className="les-btns">
        <button className="sbtn" onClick={onBack}>
          {t("lessons.lookAgain")}
        </button>
        <button className="sbtn go" ref={done} hidden={right === null} onClick={onDone}>
          {doneLabel}
        </button>
      </div>
    </>
  );
}
