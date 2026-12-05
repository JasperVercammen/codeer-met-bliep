// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { MissionScreen } from "../../src/app/coding/MissionScreen.tsx";
import { MissionSession } from "../../src/app/coding/session.ts";
import { countBlocks } from "../../src/universes/coding/editing.ts";
import { typesOf } from "../../src/universes/coding/features.ts";
import { MISSIONS } from "../../src/universes/coding/levels/index.ts";
import { fromSpec } from "../../src/universes/coding/program.ts";

HTMLCanvasElement.prototype.getContext = () => null;
afterEach(cleanup);

test.each(MISSIONS.map((mission, index) => [mission.id, index] as const))(
  "mission %s shows its solution and every palette block",
  (_id, index) => {
    const mission = MISSIONS[index];
    const solution = fromSpec(mission.solution);
    const magic = fromSpec(mission.magicSolution || []);
    new MissionSession(index).replace(solution, magic);
    const { container } = render(
      <MissionScreen index={index} backLabel="← Menu" onBack={vi.fn()} onWin={vi.fn()} />,
    );
    const shown = countBlocks(solution) + (mission.func ? countBlocks(magic) : 0);
    expect(container.querySelectorAll("#progcard .program div[data-id]").length).toBe(shown);
    const palette = [...container.querySelectorAll<HTMLButtonElement>(".palette .blk")];
    expect(palette.map(button => button.dataset.type)).toEqual(typesOf(mission));
    if (mission.start) return;
    palette.forEach(button => fireEvent.click(button));
    expect(container.querySelector("#progcard .program")!.textContent).not.toBe("");
  },
);
