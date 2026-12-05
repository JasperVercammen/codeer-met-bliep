import { useEffect, useRef } from "react";
import { space, type SpaceHandle } from "../canvas/space.js";
import { beep } from "../../core/sound.ts";
import { t } from "../../core/i18n/index.ts";
import { missionName } from "../../universes/coding/levels/text/index.ts";
import { FIRST_DAILY, MISSIONS } from "../../universes/coding/levels/index.ts";
import type { Progress } from "../../universes/coding/types.ts";
import { currentMission, isUnlocked, missionStars, planets } from "../../universes/coding/progress.ts";

export interface SpaceOptions {
  s?: number;
  auto?: number;
  sway?: boolean;
  labels?: boolean;
  back?: number;
  hy?: number;
  fw?: number;
  camY?: number;
  zoomStart?: boolean;
}

interface Props {
  progress: Progress;
  lastMission: number | null;
  allOpen: boolean;
  options: SpaceOptions;
  className?: string;
  onReady?: (scene: SpaceHandle, canvas: HTMLCanvasElement) => (() => void) | void;
}

export function SpaceScene({ progress, lastMission, allOpen, options, className = "", onReady }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ progress, lastMission, allOpen });
  live.current = { progress, lastMission, allOpen };

  useEffect(() => {
    const element = canvas.current;
    if (!element || !element.getContext("2d")) return;
    const scene = space(
      element,
      {
        count: FIRST_DAILY,
        missions: MISSIONS,
        missionName: (index: number) => missionName(MISSIONS[index]),
        worlds: () =>
          planets().map(p => ({
            w: p.planet,
            name: p.name,
            label: t("starMap.planetLabel", { planet: p.planet, name: p.name }),
            idx: p.missions,
          })),
        unlocked: (index: number) => isUnlocked(live.current.progress, index, live.current.allOpen),
        starsOf: (index: number) => missionStars(live.current.progress, index),
        current: () => currentMission(live.current.progress, live.current.lastMission, live.current.allOpen),
        beep,
      },
      options,
    );
    const cleanup = onReady && onReady(scene, element);
    return () => {
      scene.stopped = true;
      if (cleanup) cleanup();
    };
  }, []);

  return <canvas ref={canvas} className={"s-canvas" + (className ? " " + className : "")} />;
}
