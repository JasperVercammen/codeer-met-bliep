import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { BlockType } from "../../universes/coding/types.ts";
import { missionName, missionTip } from "../../universes/coding/levels/text/index.ts";
import { ICON } from "../../universes/coding/defs.ts";
import { blockLabel } from "../../universes/coding/text.ts";
import type { Translate } from "../../core/i18n/index.ts";
import { Rich } from "../components/Rich.tsx";
import { typesOf } from "../../universes/coding/features.ts";
import {
  type Lesson,
  lessonsAbout,
  lessonsIntroducedAt,
  pendingLessons,
} from "../../universes/coding/lessons.ts";
import { fixPar } from "../../universes/coding/program.ts";
import { Html } from "../components/Html.tsx";
import { Starfield } from "../components/Starfield.tsx";
import { SoundButton } from "../components/SoundButton.tsx";
import { BoardCanvas } from "./BoardCanvas.tsx";
import { useLogoTaps } from "../extras/secret.ts";
import { useSettings, useT } from "../hooks.ts";
import { useBlockDrag } from "./drag.ts";
import { Hud } from "./Hud.tsx";
import { Lessons } from "./Lessons.tsx";
import { ProgramView } from "./ProgramView.tsx";
import {
  BinIcon,
  BliepHead,
  HintIcon,
  PenIcon,
  PlayIcon,
  ResetIcon,
  SpeedIcon,
  StopIcon,
  ToStartIcon,
  UndoIcon,
} from "./icons.tsx";
import { secretCodeMessage } from "./messages.ts";
import { MissionSession, type WinInfo } from "./session.ts";

const DRAW_TYPES: BlockType[] = ["up", "down", "left", "right", "loop", "color", "func", "setvar", "incvar"];

interface Props {
  index: number | null;
  backLabel: string;
  onBack: () => void;
  onWin: (info: WinInfo) => void;
}

function missionMeta(t: Translate, session: MissionSession) {
  const mission = session.mission!;
  const index = session.index as number;
  const place = mission.daily
    ? t("mission.today", { difficulty: t(`difficulty.${mission.daily}`) })
    : t("mission.place", { planet: mission.planet, mission: index + 1 });
  if (mission.start) return <Rich k="mission.bugHuntMeta" params={{ place, count: fixPar(mission) }} />;
  return <Rich k="mission.meta" params={{ place, count: mission.par }} />;
}

function tipOf(t: Translate, session: MissionSession) {
  const mission = session.mission;
  if (!mission) return t("mission.drawTip") + " " + t("mission.dragTip");
  const nests = mission.loop || mission.until || mission.cond || mission.whileB;
  return (
    (missionTip(mission) || t(nests ? "mission.nestTip" : "mission.clickTip")) + " " + t("mission.dragTip")
  );
}

export function MissionScreen({ index, backLabel, onBack, onWin }: Props) {
  const [session] = useState(() => new MissionSession(index));
  useSyncExternalStore(session.subscribe, session.snapshot);
  const [lessons, setLessons] = useState<{ list: Lesson[]; start: number; replay: boolean } | null>(() => {
    const pending = index === null ? [] : pendingLessons(index);
    return pending.length ? { list: pending, start: 0, replay: false } : null;
  });
  const dropline = useRef<HTMLDivElement>(null);
  const runButton = useRef<HTMLButtonElement>(null);
  useBlockDrag(session, dropline);
  const onLogoTap = useLogoTaps();
  const { allOpen } = useSettings();
  const t = useT();
  const wasOpen = useRef(allOpen);

  useEffect(() => {
    if (wasOpen.current === allOpen) return;
    wasOpen.current = allOpen;
    session.say(secretCodeMessage(allOpen), allOpen ? "good" : undefined);
  }, [session, allOpen]);

  useEffect(() => {
    session.onWin = onWin;
    document.body.classList.add("playing");
    scrollTo(0, 0);
    return () => {
      session.onWin = null;
      session.stop();
      document.body.classList.remove("playing");
    };
  }, [session]);

  const boardCard = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const button = runButton.current;
    if (!session.nudges || !button) return;
    button.classList.remove("shake");
    void button.offsetWidth;
    button.classList.add("shake");
    const done = () => button.classList.remove("shake");
    button.addEventListener("animationend", done, { once: true });
    return () => button.removeEventListener("animationend", done);
  }, [session.nudges]);

  useEffect(() => {
    if (session.crashId === null || !matchMedia("(min-width:861px)").matches) return;
    document.querySelector(".crash")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [session.crashId]);

  const start = () => {
    const card = boardCard.current;
    if (!session.running && card) {
      const canvas = card.querySelector("canvas") ?? card;
      const rect = canvas.getBoundingClientRect();
      const controls = runButton.current?.closest(".controls")?.getBoundingClientRect().height ?? 0;
      if (rect.top < 0 || rect.bottom > innerHeight - controls)
        scrollTo({ top: card.getBoundingClientRect().top + scrollY - 10, behavior: "smooth" });
    }
    session.run();
  };

  const mission = session.mission;
  const types = mission ? typesOf(mission) : DRAW_TYPES;
  const open = session.senseOptions.length > 1;
  const label = (type: BlockType) =>
    open && type === "if"
      ? t("block.ifOpen")
      : open && type === "whileB"
        ? t("block.whileOpen")
        : blockLabel(t, type);
  const fix = !!mission && !!mission.start;
  const blocks = session.blocks;
  const changes = session.changes;
  const missionLessons = mission ? lessonsAbout(mission) : [];

  const replayLessons = () => {
    if (session.running || !mission) return;
    const fresh = lessonsIntroducedAt(index as number);
    const start = fresh.length ? missionLessons.indexOf(fresh[0]) : missionLessons.length - 1;
    setLessons({ list: missionLessons, start: Math.max(0, start), replay: true });
  };

  return (
    <>
      <Starfield id="bgstars" />
      <div className="app">
        <header className="top">
          <button className="iconbtn" onClick={onBack}>
            {backLabel}
          </button>
          <div className="brand">
            <span onClick={onLogoTap}>
              <BliepHead size={56} />
            </span>
            <h1>
              Bliep<span>.</span>
            </h1>
          </div>
          <SoundButton />
        </header>

        <main className="stage">
          <div className="card" ref={boardCard}>
            <div className="board-head">
              <h2>{mission ? missionName(mission) : t("missionControl.drawingBoard")}</h2>
              <span className="meta">{mission ? missionMeta(t, session) : t("mission.freePlay")}</span>
            </div>
            {mission && session.boards.length > 1 && (
              <div className="boards">
                <span className="lbl">{t("mission.boards")}</span>
                {session.boards.map((_, b) => {
                  const status = session.status[b];
                  return (
                    <button
                      key={b}
                      className={
                        "bt" + (b === session.boardIndex ? " cur" : "") + (status ? " " + status : "")
                      }
                      onClick={() => session.showBoard(b)}
                    >
                      {t("mission.board", { number: b + 1 })}
                      {status === "ok" ? " ✓" : status === "fail" ? " ✗" : ""}
                    </button>
                  );
                })}
                {mission.generateBoards && <span className="note">{t("mission.newBoards")}</span>}
              </div>
            )}
            <Hud session={session} />
            <BoardCanvas session={session} resetKey={`${session.boardIndex}-${session.layout}`} />
            <div className="bubble">
              <BliepHead size={44} />
              <p className={"say" + (session.mood ? " " + session.mood : "")} aria-live="polite">
                {session.message}
              </p>
              {mission && session.moved && !session.running && (
                <button className="btn restart" onClick={() => session.restart()}>
                  <ToStartIcon />
                  {t("mission.restartBoard")}
                </button>
              )}
            </div>
          </div>

          <div className="right">
            <div className="card">
              <div className="ph">
                <h3>{t("mission.blocks")}</h3>
                {missionLessons.length > 0 && (
                  <button className="pill les-btn" onClick={replayLessons}>
                    {t("mission.explain")}
                  </button>
                )}
              </div>
              <div className={"palette" + (fix && session.probe ? " locked" : "")}>
                {types.map(type => (
                  <button
                    key={type}
                    className={`blk t-${type}`}
                    data-type={type}
                    onClick={() => session.addBlock(type)}
                  >
                    <Html html={ICON[type]} />
                    {label(type)}
                  </button>
                ))}
              </div>
              <p className="tip">{tipOf(t, session)}</p>
            </div>
            <div className="card" id="progcard">
              <div className="ph">
                <h3>{t("mission.myProgram")}</h3>
                <span className="pill">
                  {fix
                    ? changes
                      ? t("mission.changed", { count: changes })
                      : t("mission.nothingChanged")
                    : t("mission.blockCount", { count: blocks })}
                </span>
              </div>
              {fix && (
                <p className="case">
                  {session.probe ? (
                    <Rich k="mission.caseProbe" />
                  ) : session.crashId !== null ? (
                    <Rich k="mission.caseFound" />
                  ) : (
                    <Rich k="mission.caseFix" />
                  )}
                </p>
              )}
              <ProgramView
                session={session}
                list={session.workspace.program}
                target=""
                className="program"
                empty={t("mission.emptyProgram")}
              />
              {session.hasMagic && (
                <div className="fnwrap">
                  <h3>{t("mission.myMagic")}</h3>
                  <p className="tip">{t("mission.magicTip")}</p>
                  <ProgramView
                    session={session}
                    list={session.workspace.magic}
                    target="fn"
                    className="program fn"
                    empty={session.target === "fn" ? t("mission.magicPick") : t("mission.magicBuild")}
                  />
                </div>
              )}
              <div className="controls">
                <button
                  className={
                    "btn" +
                    (session.running ? " stop" : "") +
                    (fix && session.probe && !session.running ? " nudge" : "")
                  }
                  id="run"
                  ref={runButton}
                  onClick={start}
                >
                  <PlayIcon />
                  <StopIcon />
                  <span className="lbl">{t(session.running ? "mission.stop" : "mission.start")}</span>
                </button>
                <button className="btn" id="hint" onClick={() => session.hint()}>
                  <HintIcon />
                  {t("mission.hint")}
                </button>
                <button className="btn" aria-label={t("mission.undoLabel")} onClick={() => session.undo()}>
                  <UndoIcon />
                  {t("common.back")}
                </button>
                <button
                  className="btn"
                  id="speed"
                  aria-pressed={session.fast}
                  aria-label={t(session.fast ? "mission.speedFastLabel" : "mission.speedNormalLabel")}
                  onClick={() => session.toggleFast()}
                >
                  <SpeedIcon />
                  <span className="lbl">{t(session.fast ? "mission.fast" : "mission.normal")}</span>
                </button>
                {!mission && (
                  <button className="btn" onClick={() => session.example()}>
                    <PenIcon />
                    {t("mission.example")}
                  </button>
                )}
                <button
                  className={"btn" + (fix ? " reset" : "")}
                  id="clear"
                  aria-label={t(fix ? "mission.resetBroken" : "mission.clearAll")}
                  onClick={() => session.clear()}
                >
                  <ResetIcon />
                  <BinIcon />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
      <div id="dropline" ref={dropline} hidden />
      {lessons && (
        <Lessons
          lessons={lessons.list}
          start={lessons.start}
          replay={lessons.replay}
          onClose={() => {
            setLessons(null);
            runButton.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
