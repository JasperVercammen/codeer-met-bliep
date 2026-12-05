import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { BlockType } from "../../universes/coding/types.ts";
import { ICON, LABEL } from "../../universes/coding/defs.ts";
import { typesOf } from "../../universes/coding/features.ts";
import { DIFFICULTY_NAMES } from "../../universes/coding/levels/daily.ts";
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
import { useSettings } from "../hooks.ts";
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
  UndoIcon,
} from "./icons.tsx";
import { MissionSession, type WinInfo } from "./session.ts";

const DRAW_TYPES: BlockType[] = ["up", "down", "left", "right", "loop", "color", "func", "setvar", "incvar"];
const DRAG_TIP = " Sleep blokken om ze te verplaatsen of ertussen te zetten.";

interface Props {
  index: number | null;
  backLabel: string;
  onBack: () => void;
  onWin: (info: WinInfo) => void;
}

function missionMeta(session: MissionSession) {
  const mission = session.mission!;
  const index = session.index as number;
  const place = mission.daily
    ? `Vandaag · ${DIFFICULTY_NAMES[mission.daily]}`
    : `Wereld ${mission.planet} · level ${index + 1}`;
  if (mission.start) {
    const par = fixPar(mission);
    return (
      <>
        Speurneus · {place} · <b>★★★</b> met {par} {par === 1 ? "verandering" : "veranderingen"}
      </>
    );
  }
  return (
    <>
      {place} · <b>★★★</b> met {mission.par} blokken
    </>
  );
}

function tipOf(session: MissionSession) {
  const mission = session.mission;
  if (!mission)
    return (
      "Bliep tekent een lijn waar hij rijdt. Met het roze blok kies je een andere kleur. Bouw ook eens een toverblok!" +
      DRAG_TIP
    );
  const nests = mission.loop || mission.until || mission.cond || mission.whileB;
  return (
    (mission.tip ||
      (nests
        ? "Na een oranje, groen of geel blok gaan nieuwe blokken erin. Klik ergens anders om daar verder te gaan."
        : "Klik op een blok om het onderaan je programma te zetten.")) + DRAG_TIP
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
  const wasOpen = useRef(allOpen);

  useEffect(() => {
    if (wasOpen.current === allOpen) return;
    wasOpen.current = allOpen;
    if (allOpen)
      session.say(
        "Geheime code! Alle werelden zijn nu open. Doe de code nog een keer om ze weer op slot te doen.",
        "good",
      );
    else session.say("Alle werelden zijn weer op slot. Speel ze een voor een vrij!");
  }, [allOpen]);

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
    open && type === "if" ? "als …" : open && type === "whileB" ? "zolang …" : LABEL[type];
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
              <h2>{mission ? mission.name : "Tekenblad"}</h2>
              <span className="meta">{mission ? missionMeta(session) : "Vrij spelen"}</span>
            </div>
            {mission && session.boards.length > 1 && (
              <div className="boards">
                <span className="lbl">Borden:</span>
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
                      Bord {b + 1}
                      {status === "ok" ? " ✓" : status === "fail" ? " ✗" : ""}
                    </button>
                  );
                })}
                {mission.generateBoards && <span className="note">Bij elke Start nieuwe borden!</span>}
              </div>
            )}
            <Hud session={session} />
            <BoardCanvas session={session} resetKey={`${session.boardIndex}-${session.layout}`} />
            <div className="bubble">
              <BliepHead size={44} />
              <p className={"say" + (session.mood ? " " + session.mood : "")} aria-live="polite">
                {session.message}
              </p>
            </div>
          </div>

          <div className="right">
            <div className="card">
              <div className="ph">
                <h3>Blokken</h3>
                {missionLessons.length > 0 && (
                  <button className="pill les-btn" onClick={replayLessons}>
                    ? Uitleg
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
              <p className="tip">{tipOf(session)}</p>
            </div>
            <div className="card" id="progcard">
              <div className="ph">
                <h3>Mijn programma</h3>
                <span className="pill">
                  {fix
                    ? changes
                      ? `🔧 ${changes} veranderd`
                      : "🔧 nog niets veranderd"
                    : `${blocks} ${blocks === 1 ? "blok" : "blokken"}`}
                </span>
              </div>
              {fix && (
                <p className="case">
                  {session.probe ? (
                    <>
                      <b>Speurneus-klus: dit programma is kapot!</b> Niet opnieuw bouwen. Druk eerst op{" "}
                      <b>Start</b> en kijk waar Bliep misloopt.
                    </>
                  ) : session.crashId !== null ? (
                    <>
                      <b>Spoor gevonden!</b> Het blok met de rode rand was aan de beurt toen het misging. Zit
                      de fout daar, of net ervoor?
                    </>
                  ) : (
                    <>
                      <b>Repareer het programma.</b> Hoe minder blokken je verandert, hoe meer sterren.
                    </>
                  )}
                </p>
              )}
              <ProgramView
                session={session}
                list={session.workspace.program}
                target=""
                className="program"
                empty="Nog leeg. Klik of sleep een blok hierheen."
              />
              {session.hasMagic && (
                <div className="fnwrap">
                  <h3>Mijn toverblok</h3>
                  <p className="tip">
                    Klik hier en kies blokken. Het paarse blok &lsquo;toverblok&rsquo; doet al deze stappen in
                    één keer.
                  </p>
                  <ProgramView
                    session={session}
                    list={session.workspace.magic}
                    target="fn"
                    className="program fn"
                    empty={
                      session.target === "fn"
                        ? "Kies nu de blokken voor je toverblok!"
                        : "Klik hier om je toverblok te bouwen."
                    }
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
                  <span className="lbl">{session.running ? "Stop" : "Start"}</span>
                </button>
                <button className="btn" onClick={() => session.hint()}>
                  <HintIcon />
                  Hint
                </button>
                <button className="btn" aria-label="Stap terug" onClick={() => session.undo()}>
                  <UndoIcon />
                  Terug
                </button>
                <button
                  className="btn"
                  aria-pressed={session.fast}
                  aria-label={"Snelheid: " + (session.fast ? "snel" : "normaal")}
                  onClick={() => session.toggleFast()}
                >
                  <SpeedIcon />
                  <span className="lbl">{session.fast ? "Snel" : "Normaal"}</span>
                </button>
                {!mission && (
                  <button className="btn" onClick={() => session.example()}>
                    <PenIcon />
                    Voorbeeld
                  </button>
                )}
                <button
                  className={"btn" + (fix ? " reset" : "")}
                  aria-label={fix ? "Kapot programma terugzetten" : "Alles wissen"}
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
