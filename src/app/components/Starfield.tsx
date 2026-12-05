import { useEffect, useRef } from "react";
import { starfield } from "../canvas/space.js";

export function Starfield({ fill, id }: { fill?: string; id?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element || !element.getContext("2d")) return;
    const handle = starfield(element, fill);
    return () => {
      handle.stopped = true;
    };
  }, []);
  return id ? <canvas ref={canvas} id={id} /> : <canvas ref={canvas} className="s-canvas" />;
}
