export interface SpaceHandle {
  stopped?: boolean;
}

export function space(canvas: HTMLCanvasElement, data: object, options?: object): SpaceHandle;
