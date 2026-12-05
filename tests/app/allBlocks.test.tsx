// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { MissionScreen } from "../../src/app/coding/MissionScreen.tsx";
import { MissionSession } from "../../src/app/coding/session.ts";
import { countBlocks } from "../../src/universes/coding/editing.ts";
import { typesOf } from "../../src/universes/coding/features.ts";
import { everyMission, referencePrograms } from "./missions.ts";

HTMLCanvasElement.prototype.getContext = () => null;
beforeEach(() => localStorage.clear());
afterEach(cleanup);

test.each(everyMission)("mission %s shows its solution and every palette block", (_id, index, mission) => {
  const [solution, magic] = referencePrograms(mission);
  new MissionSession(index).replace(solution, magic);
  const { container } = render(
    <MissionScreen index={index} backLabel="← Menu" onBack={vi.fn()} onWin={vi.fn()} />,
  );
  const blocks = () => container.querySelectorAll("#progcard .program div[data-id]").length;
  const expectedBlocks = countBlocks(solution) + (mission.func ? countBlocks(magic) : 0);
  expect(blocks()).toBe(expectedBlocks);
  const palette = [...container.querySelectorAll<HTMLButtonElement>(".palette .blk")];
  expect(palette.map(button => button.dataset.type)).toEqual(typesOf(mission));
  if (mission.start) return;
  palette.forEach(button => fireEvent.click(button));
  expect(blocks()).toBe(expectedBlocks + palette.length);
});
