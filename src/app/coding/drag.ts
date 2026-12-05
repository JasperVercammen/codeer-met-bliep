import { type RefObject, useEffect } from "react";
import type { BlockType } from "../../universes/coding/types.ts";
import { beep } from "../../core/sound.ts";
import type { MissionSession } from "./session.ts";

interface Drop {
  box: HTMLElement;
  target: string;
  index: number;
  x: number;
  y: number;
  width: number;
}

interface Drag {
  type: BlockType | null;
  id: number | null;
  el: HTMLElement;
  x0: number;
  y0: number;
  pointer: number;
  started: boolean;
  ghost?: HTMLElement;
  dx?: number;
  dy?: number;
  drop: Drop | null;
}

function findDrop(drag: Drag, x: number, y: number): Drop | null {
  const under = document.elementFromPoint(x, y);
  const box = under && under.closest<HTMLElement>("[data-target]");
  if (!box || !box.closest("#progcard")) return null;
  if (drag.id !== null && drag.el.contains(box)) return null;
  const kids = [...box.children].filter(child => child.matches(".chip,.loop") && child !== drag.el);
  let index = kids.findIndex(child => {
    const rect = child.getBoundingClientRect();
    return y < rect.top + rect.height / 2;
  });
  if (index < 0) index = kids.length;
  const rect = box.getBoundingClientRect();
  const lineY =
    index < kids.length
      ? kids[index].getBoundingClientRect().top - 4
      : kids.length
        ? kids[kids.length - 1].getBoundingClientRect().bottom + 1
        : rect.top + 8;
  return {
    box,
    target: box.dataset.target as string,
    index,
    x: rect.left + 8,
    y: lineY,
    width: Math.max(60, Math.min(rect.width - 16, 280)),
  };
}

const clearDropTargets = () =>
  document.querySelectorAll(".drop-into").forEach(box => box.classList.remove("drop-into"));

export function useBlockDrag(session: MissionSession, dropline: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    let drag: Drag | null = null;
    let suppressClick = false;

    const down = (event: PointerEvent) => {
      if (session.running || (event.button !== undefined && event.button !== 0)) return;
      const target = event.target as HTMLElement;
      if (target.closest("[data-act],.x,.step,.dirbtn") || session.probe) return;
      const block = target.closest<HTMLElement>(".palette .blk");
      if (block) {
        drag = start(block, block.dataset.type as BlockType, null, event);
        return;
      }
      const head = target.closest<HTMLElement>(".chip,.loop-head");
      if (!head || !head.closest("#progcard") || head.closest(".les")) return;
      const el = head.classList.contains("chip") ? head : (head.parentElement as HTMLElement);
      drag = start(el, null, Number(el.dataset.id), event);
    };

    const start = (
      el: HTMLElement,
      type: BlockType | null,
      id: number | null,
      event: PointerEvent,
    ): Drag => ({
      type,
      id,
      el,
      x0: event.clientX,
      y0: event.clientY,
      pointer: event.pointerId,
      started: false,
      drop: null,
    });

    const begin = (current: Drag, event: PointerEvent) => {
      const rect = current.el.getBoundingClientRect();
      const ghost = current.el.cloneNode(true) as HTMLElement;
      ghost.classList.add("ghost");
      ghost.classList.remove("run");
      ghost.style.width = rect.width + "px";
      current.dx = event.clientX - rect.left;
      current.dy = event.clientY - rect.top;
      current.ghost = ghost;
      current.started = true;
      document.body.appendChild(ghost);
      if (current.id !== null) current.el.classList.add("dragging");
      beep(500, 0.04, "triangle", 0.03);
    };

    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      if (!drag.started) {
        if (Math.hypot(event.clientX - drag.x0, event.clientY - drag.y0) < 8) return;
        begin(drag, event);
      }
      event.preventDefault();
      drag.ghost!.style.transform = `translate(${event.clientX - drag.dx!}px,${event.clientY - drag.dy!}px) rotate(-2deg)`;
      clearDropTargets();
      const drop = findDrop(drag, event.clientX, event.clientY);
      drag.drop = drop;
      const line = dropline.current;
      if (line) {
        line.hidden = !drop;
        if (drop) {
          drop.box.classList.add("drop-into");
          line.style.width = drop.width + "px";
          line.style.transform = `translate(${drop.x}px,${drop.y}px)`;
        }
      }
      if (event.clientY < 50) scrollBy(0, -12);
      else if (event.clientY > innerHeight - 50) scrollBy(0, 12);
    };

    const end = () => {
      if (!drag) return;
      drag.ghost?.remove();
      drag.el.classList.remove("dragging");
      if (dropline.current) dropline.current.hidden = true;
      clearDropTargets();
    };

    const up = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const current = drag;
      if (current.started) end();
      drag = null;
      if (!current.started) return;
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 60);
      if (!current.drop) return;
      const target = current.drop.target === "" ? null : current.drop.target;
      if (current.type) session.addBlock(current.type, target, current.drop.index);
      else session.move(current.id as number, target, current.drop.index);
    };

    const cancel = () => {
      if (drag && drag.started) end();
      drag = null;
    };

    const click = (event: MouseEvent) => {
      if (!suppressClick) return;
      event.stopPropagation();
      event.preventDefault();
      suppressClick = false;
    };

    document.addEventListener("pointerdown", down);
    document.addEventListener("pointermove", move, { passive: false });
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", cancel);
    document.addEventListener("click", click, true);
    return () => {
      cancel();
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", cancel);
      document.removeEventListener("click", click, true);
    };
  }, [session, dropline]);
}
