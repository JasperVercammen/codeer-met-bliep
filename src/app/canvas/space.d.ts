export interface SpaceHandle {
  stopped?: boolean;
  camT: number;
  vel: number;
  dragging: boolean;
  flight: unknown;
  busy: boolean;
  shake: Record<number, number>;
  onWorld: ((planet: number) => void) | null;
  fly(to: number, done?: () => void): void;
  toD(s: number): number;
  fromD(d: number): number;
  hitAt(x: number, y: number): { i: number } | undefined;
}

export interface StarfieldHandle {
  stopped?: boolean;
}

export function space(canvas: HTMLCanvasElement, data: object, options?: object): SpaceHandle;
export function starfield(canvas: HTMLCanvasElement, fill?: string, visible?: () => boolean): StarfieldHandle;
