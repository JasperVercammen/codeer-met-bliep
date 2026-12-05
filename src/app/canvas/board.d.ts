import type { Robot } from "../../core/pilots.ts";

export interface BoardPainter {
  size(): void;
  draw(time: number): void;
}

export function boardPainter(
  canvas: HTMLCanvasElement,
  wrap: HTMLElement,
  options: { mode: () => "level" | "draw"; relative: () => boolean; robot: () => Robot },
): BoardPainter;
