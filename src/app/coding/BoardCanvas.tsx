import { useEffect, useRef } from "react";
import { boardPainter } from "../canvas/board.js";
import { myRobot } from "../../core/pilots.ts";
import { useT } from "../hooks.ts";
import type { MissionSession } from "./session.ts";

export function BoardCanvas({ session, resetKey }: { session: MissionSession; resetKey: unknown }) {
  const t = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const painter = useRef<ReturnType<typeof boardPainter> | null>(null);

  useEffect(() => {
    if (!canvas.current || !wrap.current || !canvas.current.getContext("2d")) return;
    const board = boardPainter(canvas.current, wrap.current, {
      mode: () => session.mode,
      relative: () => session.relative,
      robot: myRobot,
    });
    painter.current = board;
    board.size();
    let frame = requestAnimationFrame(function loop(time) {
      board.draw(time);
      frame = requestAnimationFrame(loop);
    });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => board.size());
    observer?.observe(wrap.current);
    addEventListener("resize", board.size);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      removeEventListener("resize", board.size);
    };
  }, [session]);

  useEffect(() => {
    painter.current?.size();
  }, [resetKey]);

  return (
    <div className="boardwrap" ref={wrap}>
      <canvas ref={canvas} id="board" aria-label={t("board.label")} />
    </div>
  );
}
