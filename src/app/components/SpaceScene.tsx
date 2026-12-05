import { useEffect, useRef } from "react";
import { space } from "../canvas/space.js";
import { beep } from "../../core/sound.ts";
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
}

interface Props {
  progress: Progress;
  lastMission: number | null;
  allOpen: boolean;
  options: SpaceOptions;
}

export function SpaceScene({ progress, lastMission, allOpen, options }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ progress, lastMission, allOpen });
  live.current = { progress, lastMission, allOpen };

  useEffect(() => {
    if (!canvas.current || !canvas.current.getContext("2d")) return;
    const scene = space(
      canvas.current,
      {
        count: FIRST_DAILY,
        missions: MISSIONS,
        worlds: () => planets().map(p => ({ w: p.planet, name: p.name, idx: p.missions })),
        unlocked: (index: number) => isUnlocked(live.current.progress, index, live.current.allOpen),
        starsOf: (index: number) => missionStars(live.current.progress, index),
        current: () => currentMission(live.current.progress, live.current.lastMission, live.current.allOpen),
        beep,
      },
      options,
    );
    return () => {
      scene.stopped = true;
    };
  }, []);

  return <canvas ref={canvas} className="s-canvas" />;
}
