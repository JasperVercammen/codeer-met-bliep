// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

HTMLCanvasElement.prototype.getContext = () => null;

beforeEach(() => localStorage.clear());
afterEach(cleanup);

test("mission control shows the active pilot's route, rank and daily missions", async () => {
  localStorage.setItem("bliep-piloten", JSON.stringify({ active: "pb", list: [{ id: "p0", name: "Lotte", robot: 0 }, { id: "pb", name: "Mats", robot: 1 }] }));
  vi.resetModules();
  const { MISSIONS, DAILY_MISSIONS, FIRST_DAILY } = await import("../../src/universes/coding/levels/index.ts");
  const { missionName } = await import("../../src/universes/coding/levels/text/index.ts");
  const progress = Object.fromEntries(MISSIONS.slice(0, 12).map(m => [m.id, 3]));
  progress[DAILY_MISSIONS[0].id] = 2;
  localStorage.setItem("bliep-v1~pb", JSON.stringify(progress));
  const { MissionControl } = await import("../../src/app/screens/missionControl/MissionControl.tsx");
  const onMission = vi.fn();
  const onStarMap = vi.fn();
  const onDrawingBoard = vi.fn();
  render(<MissionControl onStarMap={onStarMap} onMission={onMission} onDrawingBoard={onDrawingBoard} onSwitchPilot={vi.fn()} />);

  expect(screen.getByText("Hoi Mats!")).toBeTruthy();
  expect(screen.getByText("Navigator")).toBeTruthy();
  expect(screen.getByText("★ 36")).toBeTruthy();
  expect(screen.getByText("Herhalen")).toBeTruthy();
  expect(screen.getByText(`13. ${missionName(MISSIONS[12])}`)).toBeTruthy();
  expect(screen.getByText("2 van 10 missies op deze planeet")).toBeTruthy();
  expect(screen.getByText("1 dag op rij")).toBeTruthy();
  expect(within(screen.getByRole("banner")).getByRole("button", { name: "Geluid uit" })).toBeTruthy();

  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /Gemiddeld/ }));
  expect(onMission).toHaveBeenCalledWith(FIRST_DAILY + 1);
  await user.click(screen.getByRole("button", { name: /Verder vliegen/ }));
  expect(onStarMap).toHaveBeenCalledWith(12);
  await user.click(screen.getByRole("button", { name: /Tekenblad/ }));
  expect(onDrawingBoard).toHaveBeenCalled();
});
