import { useEffect, useRef, useState } from "react";
import type { SpaceHandle } from "../../canvas/space.js";
import type { Pilot } from "../../../core/types.ts";
import { ROBOTS, addPilot, removePilot, setActivePilot, updatePilot } from "../../../core/pilots.ts";
import { beep } from "../../../core/sound.ts";
import { FIRST_DAILY } from "../../../universes/coding/levels/index.ts";
import { PLANETS } from "../../../universes/coding/levels/text/index.ts";
import { readLastMission, readProgress } from "../../../universes/coding/progress.ts";
import { Robot } from "../../components/Robot.tsx";
import { SpaceScene } from "../../components/SpaceScene.tsx";
import { usePilots, useSettings, useT } from "../../hooks.ts";
import { Rich } from "../../components/Rich.tsx";
import { LanguagePicker } from "./LanguagePicker.tsx";
import { PilotForm } from "./PilotForm.tsx";
import { PilotPicker } from "./PilotPicker.tsx";
import { RemovePilot } from "./RemovePilot.tsx";
import { useLogoTaps } from "../../extras/secret.ts";
import { click } from "../../components/feedback.ts";

const COUNT_MS = 600;
const LIFT_OFF_MS = 1400;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

type View =
  | { kind: "pick"; focusId: string | null; focusToggle: boolean }
  | { kind: "form"; pilot: Pilot | null }
  | { kind: "remove"; pilot: Pilot };

const pickView = (focusId: string | null = null, focusToggle = false): View => ({
  kind: "pick",
  focusId,
  focusToggle,
});

interface Props {
  launching?: boolean;
  onLaunch: (pilotId: string) => void;
  onLaunched?: () => void;
}

export function TitleScreen({ launching = false, onLaunch, onLaunched }: Props) {
  const { list: pilots, active } = usePilots();
  const { allOpen } = useSettings();
  const t = useT();
  const [view, setView] = useState<View>(() => pickView());
  const [editing, setEditing] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const onLogoTap = useLogoTaps();
  const scene = useRef<SpaceHandle | null>(null);
  const [count, setCount] = useState<string | null>(null);
  const [faded, setFaded] = useState(false);

  const launched = useRef(onLaunched);
  launched.current = onLaunched;

  useEffect(() => {
    if (!launching) return;
    let cancelled = false;
    (async () => {
      await sleep(0);
      for (const n of ["3", "2", "1"]) {
        if (cancelled) return;
        setCount(n);
        beep(440, 0.12, "square", 0.05);
        await sleep(COUNT_MS);
      }
      if (cancelled) return;
      setCount(t("title.go"));
      beep(880, 0.25, "square", 0.05);
      for (let i = 0; i < 10; i++) beep(90 + i * 30, 0.12, "sawtooth", 0.03, i * 0.08);
      const start = performance.now();
      for (;;) {
        const u = (performance.now() - start) / LIFT_OFF_MS;
        if (u >= 1 || cancelled) break;
        if (scene.current)
          scene.current.camT = Math.min(scene.current.camT + 0.015 + 0.16 * u * u, FIRST_DAILY - 1.5);
        if (u > 0.55) setFaded(true);
        await sleep(16);
      }
      if (!cancelled) launched.current?.();
    })();
    return () => {
      cancelled = true;
    };
  }, [launching]);

  const shown: View = pilots.length === 0 && view.kind === "pick" ? { kind: "form", pilot: null } : view;

  const back = (focusId: string | null = null) => setView(pickView(focusId));

  const launch = (pilotId: string | null) => {
    if (!pilotId || !setActivePilot(pilotId)) {
      setStorageFailed(true);
      return;
    }
    setStorageFailed(false);
    onLaunch(pilotId);
  };

  const save = (pilot: Pilot | null, name: string, robot: number) => {
    if (pilot) {
      updatePilot(pilot.id, { name, robot });
      click();
      back(pilot.id);
      return;
    }
    if (editing) {
      const added = addPilot(name, robot, false);
      setStorageFailed(!added);
      if (!added) return;
      click();
      back(added.id);
      return;
    }
    const added = addPilot(name, robot);
    launch(added && added.id);
  };

  const remove = (pilot: Pilot) => {
    removePilot(pilot.id);
    click();
    if (pilots.length <= 1) setEditing(false);
    setView(pickView());
  };

  const escapeBack = (): (() => void) | null => {
    if (shown.kind === "pick")
      return editing
        ? () => {
            setEditing(false);
            setView(pickView(shown.focusId, true));
          }
        : null;
    if (shown.kind === "form") return pilots.length ? () => back(shown.pilot && shown.pilot.id) : null;
    const pilot = shown.pilot;
    return () => setView({ kind: "form", pilot });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape") return;
    const action = escapeBack();
    if (!action) return;
    event.preventDefault();
    click();
    action();
  };

  return (
    <div id="scr">
      <div className={"s-scene" + (faded ? " fade" : "")}>
        <SpaceScene
          progress={readProgress(active)}
          lastMission={readLastMission(active)}
          allOpen={allOpen}
          options={{ s: 0, auto: 0.45, sway: true, labels: false, back: 1100, hy: 0.32 }}
          onReady={space => {
            scene.current = space;
          }}
        />
        <div className="t-shade" />
        <div className={"t-wrap" + (launching ? " gone" : "")}>
          <div className="t-panel panel hazard">
            <div className="t-logo">
              <span onClick={onLogoTap} data-testid="logo">
                <Robot robot={ROBOTS[0]} />
              </span>
              <h1>
                <Rich k="title.heading" />
              </h1>
            </div>
            <p className="t-sub">{t("title.subtitle", { count: PLANETS.length })}</p>
            <div className="t-body" onKeyDown={onKeyDown}>
              {shown.kind === "pick" && (
                <PilotPicker
                  pilots={pilots}
                  activeId={active}
                  editing={editing}
                  focusId={shown.focusId}
                  focusToggle={shown.focusToggle}
                  onPick={pilot => {
                    if (!editing) return launch(pilot.id);
                    click();
                    setView({ kind: "form", pilot });
                  }}
                  onAdd={() => {
                    click();
                    setView({ kind: "form", pilot: null });
                  }}
                  onToggleEditing={() => {
                    click();
                    setEditing(!editing);
                    setView(pickView(shown.focusId, true));
                  }}
                />
              )}
              {shown.kind === "form" && (
                <PilotForm
                  key={shown.pilot ? shown.pilot.id : "new"}
                  pilot={shown.pilot}
                  defaultRobot={pilots.length % ROBOTS.length}
                  canGoBack={pilots.length > 0}
                  onSave={(name, robot) => save(shown.pilot, name, robot)}
                  onBack={() => {
                    click();
                    back(shown.pilot && shown.pilot.id);
                  }}
                  onRemove={() => {
                    click();
                    setView({ kind: "remove", pilot: shown.pilot as Pilot });
                  }}
                />
              )}
              {shown.kind === "remove" && (
                <RemovePilot
                  pilot={shown.pilot}
                  onRemove={() => remove(shown.pilot)}
                  onBack={() => {
                    click();
                    setView({ kind: "form", pilot: shown.pilot });
                  }}
                />
              )}
            </div>
            <p className="t-err" role="alert" hidden={!storageFailed}>
              {t("title.storageFailed")}
            </p>
            <LanguagePicker />
          </div>
        </div>
        <div className="t-count">{count && <span>{count}</span>}</div>
      </div>
    </div>
  );
}
