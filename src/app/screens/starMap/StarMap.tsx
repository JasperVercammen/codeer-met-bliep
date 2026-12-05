import { useRef, useState } from "react";
import type { SpaceHandle } from "../../canvas/space.js";
import { rankOf, rankPercent } from "../../../core/ranks.ts";
import { beep } from "../../../core/sound.ts";
import { FIRST_DAILY } from "../../../universes/coding/levels/index.ts";
import { planetName } from "../../../universes/coding/levels/text/index.ts";
import type { Progress } from "../../../universes/coding/types.ts";
import { isUnlocked, planets, readLastMission, totalStars } from "../../../universes/coding/progress.ts";
import { planetStyle } from "../../components/Icons.tsx";
import { SpaceScene } from "../../components/SpaceScene.tsx";
import { useActivePilot, useProgress, useSettings, useT } from "../../hooks.ts";
import type { Translate } from "../../../core/i18n/index.ts";
import { click } from "../../components/feedback.ts";

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const TOAST_MS = 1800;
const FLY_DELAY_MS = 700;

function lockedMessage(t: Translate, progress: Progress, index: number, allOpen: boolean) {
  let previous = index - 1;
  while (previous > 0 && !isUnlocked(progress, previous, allOpen)) previous--;
  return t("starMap.locked", { mission: previous + 1 });
}

interface Props {
  start: number;
  flyTo?: number;
  onBack: () => void;
  onMission: (index: number) => void;
}

interface Drag {
  x: number;
  y: number;
  distance: number;
  moved: boolean;
  trail: [number, number][];
}

export function StarMap({ start, flyTo, onBack, onMission }: Props) {
  const pilot = useActivePilot();
  const pilotId = pilot ? pilot.id : null;
  const progress = useProgress(pilotId);
  const { allOpen } = useSettings();
  const t = useT();
  const allPlanets = planets();
  const stars = totalStars(progress);
  const rank = rankOf(stars);
  const [planet, setPlanet] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hintGone, setHintGone] = useState(false);
  const scene = useRef<SpaceHandle | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const live = useRef({ progress, allOpen, onMission, t });
  live.current = { progress, allOpen, onMission, t };

  const say = (message: string) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  };

  const attach = (space: SpaceHandle, canvas: HTMLCanvasElement) => {
    scene.current = space;
    space.onWorld = setPlanet;
    let drag: Drag | null = null;
    let alive = true;
    const perPixel = () => 2600 / Math.max(400, canvas.clientHeight);
    const open = (index: number) =>
      space.fly(index, () => {
        if (alive) live.current.onMission(index);
      });
    const hideHint = () => setHintGone(true);

    const onDown = (event: PointerEvent) => {
      space.vel = 0;
      drag = {
        y: event.clientY,
        x: event.clientX,
        distance: space.toD(space.camT),
        moved: false,
        trail: [[event.timeStamp, event.clientY]],
      };
      canvas.setPointerCapture?.(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || space.flight) return;
      const dy = event.clientY - drag.y;
      if (Math.abs(dy) > 8 || Math.abs(event.clientX - drag.x) > 8) drag.moved = true;
      drag.trail.push([event.timeStamp, event.clientY]);
      if (drag.trail.length > 6) drag.trail.shift();
      if (drag.moved) {
        space.dragging = true;
        space.camT = space.fromD(drag.distance + dy * perPixel());
        hideHint();
      }
    };
    const endDrag = () => {
      space.dragging = false;
      const ended = drag;
      drag = null;
      return ended;
    };
    const onUp = (event: PointerEvent) => {
      const ended = endDrag();
      if (!ended) return;
      if (ended.moved && !space.flight) {
        const recent = ended.trail.filter(([time]) => event.timeStamp - time < 100);
        const [t0, y0] = recent[0] || [event.timeStamp, event.clientY];
        const ms = event.timeStamp - t0;
        if (ms > 0) space.vel = clamp(((event.clientY - y0) / ms) * perPixel(), -12, 12);
      }
      if (ended.moved || space.busy) return;
      const rect = canvas.getBoundingClientRect();
      const hit = space.hitAt(event.clientX - rect.left, event.clientY - rect.top);
      if (!hit) return;
      const { progress, allOpen } = live.current;
      if (!isUnlocked(progress, hit.i, allOpen)) {
        space.shake[hit.i] = performance.now();
        beep(160, 0.15, "sawtooth", 0.04);
        say(lockedMessage(live.current.t, progress, hit.i, allOpen));
        return;
      }
      click();
      open(hit.i);
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (space.flight) return;
      space.vel = 0;
      space.camT = space.fromD(space.toD(space.camT) + event.deltaY * 1.4);
      hideHint();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowUp" || event.key === "ArrowDown") space.vel = 0;
      if (event.key === "ArrowUp") {
        space.camT = clamp(space.camT + 1, 0, FIRST_DAILY - 1);
        event.preventDefault();
      }
      if (event.key === "ArrowDown") {
        space.camT = clamp(space.camT - 1, 0, FIRST_DAILY - 1);
        event.preventDefault();
      }
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    addEventListener("keydown", onKey);
    const flyTimer = flyTo != null ? setTimeout(() => open(flyTo), FLY_DELAY_MS) : undefined;
    return () => {
      alive = false;
      clearTimeout(flyTimer);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointercancel", endDrag);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("wheel", onWheel);
      removeEventListener("keydown", onKey);
    };
  };

  const jumpToPlanet = (number: number) => {
    const space = scene.current;
    if (!space || space.flight) return;
    space.vel = 0;
    space.camT = allPlanets.find(p => p.planet === number)!.missions[0];
    beep(520, 0.06, "triangle", 0.04);
  };

  return (
    <div id="scr">
      <div className="s-scene">
        <SpaceScene
          className="k-map"
          progress={progress}
          lastMission={readLastMission(pilotId)}
          allOpen={allOpen}
          options={{ s: start, zoomStart: true }}
          onReady={attach}
        />
        <div className="k-hud panel hazard">
          <button className="sbtn" onClick={onBack}>
            {t("common.menu")}
          </button>
          <div className="k-title">
            <span className="kicker">
              {planet !== null ? t("starMap.planetOf", { planet, total: allPlanets.length }) : ""}
            </span>
            <b>{planet !== null ? planetName(planet) : ""}</b>
          </div>
          <div className="k-rank">
            <div className="nm">
              <span>
                {t(rank.key)}
                {pilot && pilot.name ? ` ${pilot.name}` : ""}
              </span>
              <span>★ {stars}</span>
            </div>
            <div className="xp">
              <i style={{ width: `${rankPercent(stars, rank)}%` }} />
            </div>
          </div>
        </div>
        <nav className="k-worlds" aria-label={t("starMap.planets")}>
          {[...allPlanets].reverse().map(p => (
            <button
              key={p.planet}
              className={p.planet === planet ? "on" : ""}
              style={planetStyle(p.planet)}
              title={p.name}
              onClick={() => jumpToPlanet(p.planet)}
            >
              {p.planet}
            </button>
          ))}
        </nav>
        <div className="m-toast k-toast panel" role="status" hidden={toast === null}>
          {toast}
        </div>
        <p className={"k-hint" + (hintGone ? " gone" : "")}>{t("starMap.hint")}</p>
      </div>
    </div>
  );
}
