// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MissionScreen } from "../../src/app/coding/MissionScreen.tsx";
import { MissionSession } from "../../src/app/coding/session.ts";
import { COLORS } from "../../src/universes/coding/defs.ts";
import { countBlocks } from "../../src/universes/coding/editing.ts";
import { world } from "../../src/universes/coding/engine.ts";
import { DRAWING_EXAMPLES } from "../../src/universes/coding/examples.ts";
import { t } from "../../src/core/i18n/index.ts";
import { fromSpec } from "../../src/universes/coding/program.ts";

HTMLCanvasElement.prototype.getContext = () => null;
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test("every drawing example draws coloured lines", async () => {
  const session = new MissionSession(null);
  for (const example of DRAWING_EXAMPLES) {
    session.example();
    expect(session.message).toBe(t(example.intro));
    const done = session.run();
    await vi.runAllTimersAsync();
    await done;
    expect(session.message).toBe("Klaar! Mooi gemaakt. Verander iets en kijk wat er gebeurt.");
    const used = new Set(world.trail.map(segment => segment.color));
    expect([...used].sort()).toEqual([COLORS[0], COLORS[2]].sort());
  }
});

test("the drawing board offers drawing blocks, the magic block and Voorbeeld", async () => {
  const { container } = render(
    <MissionScreen index={null} backLabel="← Menu" onBack={vi.fn()} onWin={vi.fn()} />,
  );
  expect(screen.getByRole("heading", { name: "Tekenblad" })).toBeTruthy();
  expect(
    [...container.querySelectorAll<HTMLElement>(".palette .blk")].map(block => block.dataset.type),
  ).toEqual(["up", "down", "left", "right", "loop", "color", "func", "setvar", "incvar"]);
  expect(screen.getByText("Mijn toverblok")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voorbeeld" }));
  expect(container.querySelectorAll("#progcard .program.fn div[data-id]").length).toBe(
    countBlocks(fromSpec(DRAWING_EXAMPLES[0].magic)),
  );
  fireEvent.click(screen.getByRole("button", { name: "Alles wissen" }));
  expect(screen.getByText("Leeg tekenblad. Wat ga je maken?")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Hint" }));
  expect(screen.getByText(/^Probeer eens een toverblok/)).toBeTruthy();
  await act(() => vi.runAllTimersAsync());
});
