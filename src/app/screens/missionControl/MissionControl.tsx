import { useEffect, useRef, useState } from "react";
import { analyticsAnswered, analyticsEnabled } from "../../../core/analytics.ts";
import { robotOf } from "../../../core/pilots.ts";
import { rankOf } from "../../../core/ranks.ts";
import { DAILY_MISSIONS, FIRST_DAILY, MISSIONS } from "../../../universes/coding/levels/index.ts";
import { missionName } from "../../../universes/coding/levels/text/index.ts";
import {
  currentMission,
  missionStars,
  planets,
  readLastMission,
  streak,
  thisWeek,
  totalStars,
} from "../../../universes/coding/progress.ts";
import { homeIcon } from "../../art.js";
import { AskAnalytics } from "../../extras/AskAnalytics.tsx";
import {
  isIosTouchDevice,
  promptInstall,
  standalone,
  useCanInstall,
  useInstalled,
} from "../../extras/install.ts";
import { useLogoTaps } from "../../extras/secret.ts";
import { Html } from "../../components/Html.tsx";
import { PenIcon } from "../../components/Icons.tsx";
import { Robot } from "../../components/Robot.tsx";
import { SpaceScene } from "../../components/SpaceScene.tsx";
import { SoundButton } from "../../components/SoundButton.tsx";
import { Starfield } from "../../components/Starfield.tsx";
import { Stars } from "../../components/Stars.tsx";
import { useActivePilot, useProgress, useSettings, useT } from "../../hooks.ts";
import { Rich } from "../../components/Rich.tsx";
import { WEEKDAYS, type Key } from "../../../core/i18n/index.ts";
import { click } from "../../components/feedback.ts";

interface Props {
  onStarMap: (focus: number) => void;
  onMission: (index: number) => void;
  onDrawingBoard: () => void;
  onSwitchPilot: () => void;
}

export function MissionControl({ onStarMap, onMission, onDrawingBoard, onSwitchPilot }: Props) {
  const pilot = useActivePilot();
  const pilotId = pilot ? pilot.id : null;
  const progress = useProgress(pilotId);
  const { allOpen } = useSettings();
  const t = useT();
  const lastMission = readLastMission(pilotId);
  const stars = totalStars(progress);
  const rank = rankOf(stars);
  const current = currentMission(progress, lastMission, allOpen);
  const mission = MISSIONS[current];
  const allPlanets = planets();
  const planet = allPlanets.find(p => p.planet === mission.planet)!;
  const done = planet.missions.filter(index => missionStars(progress, index) > 0).length;
  const days = streak(progress);
  const [asking, setAsking] = useState<null | "kid" | "parent">(null);
  const [toast, setToast] = useState<Key | null>(null);
  const canInstall = useCanInstall();
  const installed = useInstalled();
  const showInstall = !standalone && !installed && (canInstall || isIosTouchDevice());
  const analyticsButton = useRef<HTMLButtonElement>(null);
  const onLogoTap = useLogoTaps();

  useEffect(() => {
    if (analyticsAnswered()) return;
    const timer = setTimeout(() => setAsking("kid"), 900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (installed) setToast("missionControl.installed");
  }, [installed]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div id="scr">
      <div className="s-scene" inert={asking !== null}>
        <Starfield fill="#0b1030" />
        <div className="m-grid">
          <header className="m-head">
            <div className="m-brand">
              <span onClick={onLogoTap}>
                <Robot robot={robotOf(pilot)} />
              </span>
              <b>{pilot && pilot.name ? t("missionControl.hello", { name: pilot.name }) : "Bliep"}</b>
            </div>
            <div className="m-rank panel">
              <span className="kicker">{t("missionControl.rank")}</span>
              <b>{t(rank.key)}</b>
              <span>★ {stars}</span>
            </div>
            <SoundButton />
          </header>
          <button
            className="m-main panel hazard"
            onClick={() => {
              click();
              onStarMap(current);
            }}
          >
            <span className="m-art">
              <SpaceScene
                progress={progress}
                lastMission={lastMission}
                allOpen={allOpen}
                options={{ s: current, sway: true, labels: false, back: 1300, hy: 0.1, fw: 0.8, camY: -220 }}
              />
            </span>
            <span className="m-text">
              <span className="kicker">
                {t("missionControl.journey", { planet: mission.planet, total: allPlanets.length })}
              </span>
              <strong>{planet.name}</strong>
              <span className="m-next">
                {t("missionControl.nextMission")}{" "}
                <b>
                  {current + 1}. {missionName(mission)}
                </b>
              </span>
              <span className="xp">
                <i style={{ width: `${Math.round((done / planet.missions.length) * 100)}%` }} />
              </span>
              <span className="m-progtxt mono">
                {t("missionControl.planetProgress", { done, total: planet.missions.length })}
              </span>
              <span className="sbtn go">{t("missionControl.flyOn")}</span>
            </span>
          </button>
          <div className="m-side">
            <section className="m-daily panel">
              <div className="m-dhead">
                <h2>{t("missionControl.daily")}</h2>
                {days > 0 && <span className="kicker">{t("missionControl.streak", { count: days })}</span>}
              </div>
              <p className="m-dsub mono">{t("missionControl.dailySub")}</p>
              {DAILY_MISSIONS.map((daily, j) => {
                const earned = progress[daily.id] || 0;
                return (
                  <button
                    key={daily.id}
                    className={`m-row d-${daily.daily}`}
                    onClick={() => {
                      click();
                      onMission(FIRST_DAILY + j);
                    }}
                  >
                    <span className="m-diff">{t(`difficulty.${daily.daily!}`)}</span>
                    <b>{missionName(daily)}</b>
                    <span className="m-dst">
                      {earned ? <Stars count={earned} /> : t("missionControl.start")}
                    </span>
                  </button>
                );
              })}
              <div className="m-week" aria-label={t("missionControl.thisWeek")}>
                {thisWeek(progress).map((day, k) => (
                  <span key={k} className={"m-day" + (day.played ? " on" : "") + (day.today ? " today" : "")}>
                    <i>{day.played ? "★" : ""}</i>
                    {t(`weekday.${WEEKDAYS[k]}`)}
                  </span>
                ))}
              </div>
            </section>
            <button
              className="m-draw panel"
              onClick={() => {
                click();
                onDrawingBoard();
              }}
            >
              <PenIcon />
              <span>
                <b>{t("missionControl.drawingBoard")}</b>
                <small>{t("missionControl.drawingBoardSub")}</small>
              </span>
            </button>
            <button
              className="m-tel"
              onClick={() => {
                click();
                onSwitchPilot();
              }}
            >
              <Rich k="missionControl.switchPilot" />
            </button>
            <button
              className="m-tel"
              ref={analyticsButton}
              onClick={() => {
                click();
                setAsking("parent");
              }}
            >
              <Rich k={analyticsEnabled() ? "missionControl.analyticsOn" : "missionControl.analyticsOff"} />
            </button>
            {showInstall && (
              <button
                className="m-install panel"
                onClick={() => {
                  if (canInstall) promptInstall();
                  else setToast("missionControl.installIos");
                }}
              >
                <Html html={homeIcon} />
                <span>
                  <b>{t("missionControl.install")}</b>
                  <small>{t("missionControl.installSub")}</small>
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
      {toast && <div className="m-toast panel">{t(toast)}</div>}
      {asking && (
        <AskAnalytics
          parent={asking === "parent"}
          onDone={() => {
            setAsking(null);
            if (asking === "parent") setTimeout(() => analyticsButton.current?.focus());
          }}
        />
      )}
    </div>
  );
}
