// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

const scene = {
  camT: 0,
  vel: 0,
  dragging: false,
  flight: false,
  busy: false,
  shake: {} as Record<number, number>,
  onWorld: null as null | ((planet: number) => void),
  hit: null as null | { i: number },
  stopped: false,
  toD: (t: number) => t,
  fromD: (d: number) => d,
  hitAt() {
    return this.hit;
  },
  fly(index: number, done: () => void) {
    done();
  },
};

vi.mock("../../src/app/canvas/space.js", () => ({
  space: () => scene,
  starfield: () => ({ stopped: false }),
}));

class FakePointer extends MouseEvent {
  pointerId = 1;
}

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
  HTMLCanvasElement.prototype.getContext = (() => ({})) as never;
  Object.assign(scene, { camT: 0, vel: 0, hit: null, shake: {} });
});
afterEach(cleanup);

async function starMap() {
  localStorage.setItem(
    "bliep-piloten",
    JSON.stringify({ active: "p0", list: [{ id: "p0", name: "Lotte", robot: 0 }] }),
  );
  localStorage.setItem("bliep-v1", JSON.stringify({ "0": 3 }));
  const { StarMap } = await import("../../src/app/screens/starMap/StarMap.tsx");
  const onMission = vi.fn();
  const view = render(<StarMap start={0} onBack={vi.fn()} onMission={onMission} />);
  const canvas = view.container.querySelector("canvas")!;
  const tap = (index: number) => {
    scene.hit = { i: index };
    fireEvent(canvas, new FakePointer("pointerdown", { clientX: 5, clientY: 5 }));
    fireEvent(canvas, new FakePointer("pointerup", { clientX: 5, clientY: 5 }));
  };
  return { onMission, tap, canvas };
}

test("a locked mission shakes and says which mission comes first", async () => {
  const { onMission, tap } = await starMap();
  act(() => tap(5));
  expect(onMission).not.toHaveBeenCalled();
  expect(scene.shake[5]).toBeGreaterThan(0);
  expect(screen.getByRole("status").textContent).toBe("Nog op slot. Speel eerst missie 2.");
});

test("an open mission flies there and opens it", async () => {
  const { onMission, tap } = await starMap();
  act(() => tap(1));
  expect(onMission).toHaveBeenCalledWith(1);
});

test("arrow keys move along the route and planet buttons jump to a planet", async () => {
  await starMap();
  fireEvent.keyDown(window, { key: "ArrowUp" });
  fireEvent.keyDown(window, { key: "ArrowUp" });
  expect(scene.camT).toBe(2);
  fireEvent.keyDown(window, { key: "ArrowDown" });
  expect(scene.camT).toBe(1);
  fireEvent.click(screen.getByRole("button", { name: "2" }));
  expect(scene.camT).toBe(10);
});

test("the listeners go away with the star map", async () => {
  const { canvas, tap } = await starMap();
  cleanup();
  tap(5);
  fireEvent.keyDown(window, { key: "ArrowUp" });
  expect(scene.camT).toBe(0);
  expect(scene.shake[5]).toBeUndefined();
});
