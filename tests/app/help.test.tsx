// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MissionScreen } from "../../src/app/coding/MissionScreen.tsx";
import { MissionSession } from "../../src/app/coding/session.ts";
import { addPilot, setActivePilot } from "../../src/core/pilots.ts";
import { typesOf } from "../../src/universes/coding/features.ts";
import { LESSONS, pendingLessons } from "../../src/universes/coding/lessons.ts";
import { MISSIONS } from "../../src/universes/coding/levels/index.ts";
import { lessonText } from "../../src/universes/coding/lessons/text/index.ts";
import { missionWalkthrough, planetNudge } from "../../src/universes/coding/levels/text/index.ts";

HTMLCanvasElement.prototype.getContext = () => null;
const { PointerEvent: realPointerEvent } = window;
const realElementFromPoint = document.elementFromPoint;
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  window.PointerEvent = realPointerEvent;
  document.elementFromPoint = realElementFromPoint;
  vi.useRealTimers();
});

const at = (id: string) => MISSIONS.findIndex(mission => mission.id === id);
const show = (index: number) =>
  render(<MissionScreen index={index} backLabel="← Menu" onBack={vi.fn()} onWin={vi.fn()} />);

test("hint gives the planet nudge first and the solution second", () => {
  const mission = MISSIONS[at("11")];
  show(at("11"));
  fireEvent.click(screen.getByRole("button", { name: "Hint" }));
  expect(
    screen.getByText(new RegExp(`^Met ${mission.par} blokken krijg je 3 sterren`)).textContent,
  ).toContain(planetNudge(mission.planet));
  fireEvent.click(screen.getByRole("button", { name: "Hint" }));
  expect(screen.getByText("Oplossing: " + missionWalkthrough(mission))).toBeTruthy();
});

test("the second failed run adds the planet nudge", async () => {
  const index = at("11");
  new MissionSession(index).clear();
  const session = new MissionSession(index);
  session.addBlock("up");
  for (const _ of [1, 2]) {
    const done = session.run();
    await vi.runAllTimersAsync();
    await done;
    expect(session.mood).toBe("bad");
  }
  expect(session.message).toContain(planetNudge(MISSIONS[index].planet));
});

test("a bug hunt hint counts the changes needed", () => {
  const session = new MissionSession(at("bug1"));
  session.hint();
  expect(session.message).toMatch(/^Je hoeft maar 1 ding te veranderen/);
});

class FakePointer extends MouseEvent {
  pointerId: number;
  constructor(type: string, init: MouseEventInit & { pointerId?: number } = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
  }
}

test("blocks can be dragged from the palette into a repeat block and moved back out", () => {
  window.PointerEvent = FakePointer as unknown as typeof PointerEvent;
  const { container } = show(
    MISSIONS.findIndex(mission => !mission.start && typesOf(mission).includes("loop")),
  );
  const pointer = (type: string, el: Element, x: number, y: number) =>
    act(() => {
      el.dispatchEvent(new FakePointer(type, { bubbles: true, clientX: x, clientY: y, button: 0 }));
    });
  const drag = (from: Element, to: Element) => {
    document.elementFromPoint = () => to;
    pointer("pointerdown", from, 10, 10);
    pointer("pointermove", from, 40, 40);
    pointer("pointerup", from, 40, 40);
  };
  const block = (type: string) => container.querySelector(`.palette .blk[data-type="${type}"]`)!;
  const main = () => container.querySelector('#progcard [data-target=""]')!;

  drag(block("loop"), main());
  const loop = container.querySelector("#progcard .loop")!;
  const body = () => loop.querySelector("[data-target]")!;
  drag(block("right"), body());
  drag(block("down"), main());
  expect(body().querySelectorAll(".chip").length).toBe(1);
  expect(container.querySelectorAll("#progcard .program > .chip").length).toBe(1);

  drag(body().querySelector(".chip")!, main());
  expect(body().querySelectorAll(".chip").length).toBe(0);
  expect(container.querySelectorAll("#progcard .program > .chip").length).toBe(2);
  expect(document.querySelector(".ghost")).toBeNull();
  expect((container.querySelector("#dropline") as HTMLElement | null)?.hidden ?? true).toBe(true);
});

test("a new block's lesson shows once, with a demo and a practice board", async () => {
  const index = at("14");
  const lesson = LESSONS.find(item => item.id === "tot")!;
  show(index);
  expect(screen.getByRole("dialog")).toBeTruthy();
  expect(screen.getByText(lessonText(lesson).title)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Nu ik! →" }));
  expect(screen.getByText("Jouw beurt!")).toBeTruthy();
  fireEvent.click(screen.getAllByRole("button", { name: /^Kies/ })[lesson.practice.correctChoice]);
  await act(() => vi.runAllTimersAsync());
  expect(screen.getByText("Gelukt! Zo werkt het.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Naar de missie!" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(pendingLessons(index)).toEqual([]);
  cleanup();
  show(index);
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "? Uitleg" }));
  expect(screen.getByText("Uitleg")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Sluiten ✕" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "? Uitleg" }));
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("a wrong practice choice is crossed out and a skipped lesson counts as seen for that pilot", async () => {
  const lesson = LESSONS.find(item => item.id === "tot")!;
  const index = at("14");
  addPilot("Eerste", 0);
  const pilot = addPilot("Tweede", 1)!;
  setActivePilot(pilot.id);
  expect(pendingLessons(index).map(item => item.id)).toEqual(["tot"]);
  show(index);
  fireEvent.click(screen.getByRole("button", { name: "Nu ik! →" }));
  const wrong = lesson.practice.choices.findIndex((_, j) => j !== lesson.practice.correctChoice);
  const choice = screen.getAllByRole("button", { name: /^Kies/ })[wrong];
  fireEvent.click(choice);
  await act(() => vi.runAllTimersAsync());
  expect((choice as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByText("Dat blok werkt niet. Probeer een ander blok!")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Overslaan ✕" }));
  expect(pendingLessons(index)).toEqual([]);
});
