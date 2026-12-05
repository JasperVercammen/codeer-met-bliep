// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MissionScreen } from "../../src/app/coding/MissionScreen.tsx";
import { MISSIONS } from "../../src/universes/coding/levels/index.ts";
import { missionHint, missionName } from "../../src/universes/coding/levels/text/index.ts";

HTMLCanvasElement.prototype.getContext = () => null;
afterEach(cleanup);

test("tapping blocks builds the program", async () => {
  render(<MissionScreen index={3} backLabel="← Sterrenkaart" onBack={vi.fn()} onWin={vi.fn()} />);
  expect(screen.getByText(missionName(MISSIONS[3]))).toBeTruthy();
  expect(screen.getByText(missionHint(MISSIONS[3]))).toBeTruthy();
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /rechts/ }));
  await user.click(screen.getByRole("button", { name: /omlaag/ }));
  expect(screen.getByText("2 blokken")).toBeTruthy();
  await user.click(screen.getAllByRole("button", { name: "Verwijder" })[0]);
  expect(screen.getByText("1 blok")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Alles wissen" }));
  expect(screen.getByText("Nog leeg. Klik of sleep een blok hierheen.")).toBeTruthy();
});

test("the back button leaves the mission", async () => {
  const onBack = vi.fn();
  render(<MissionScreen index={0} backLabel="← Menu" onBack={onBack} onWin={vi.fn()} />);
  await userEvent.setup().click(screen.getByRole("button", { name: "← Menu" }));
  expect(onBack).toHaveBeenCalled();
  expect(document.body.classList.contains("playing")).toBe(true);
});
