// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

HTMLCanvasElement.prototype.getContext = () => null;

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  history.replaceState(null, "", "/");
});

async function missionControl() {
  const { MissionControl } = await import("../../src/app/screens/missionControl/MissionControl.tsx");
  return render(
    <MissionControl
      onStarMap={vi.fn()}
      onMission={vi.fn()}
      onDrawingBoard={vi.fn()}
      onSwitchPilot={vi.fn()}
    />,
  );
}

test("Bliep asks once whether it may count, and a no is stored", async () => {
  vi.useFakeTimers();
  await missionControl();
  expect(screen.queryByRole("dialog")).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(900));
  expect(screen.getByRole("heading", { name: "Mag ik meetellen?" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Nee, liever niet" }));
  expect(localStorage.getItem("bliep-tellen")).toBe("nee");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("button", { name: /Bliep telt niet mee/ })).toBeTruthy();
});

test("a parent must solve the sum before counting is switched on", async () => {
  localStorage.setItem("bliep-tellen", "nee");
  await missionControl();
  fireEvent.click(screen.getByRole("button", { name: /Bliep telt niet mee/ }));
  const question = screen.getByText(/Hoeveel is/).textContent!;
  const [, a, b] = question.match(/(\d+) × (\d+)/)!;
  const field = screen.getByRole("textbox");
  fireEvent.change(field, { target: { value: "1" } });
  fireEvent.click(screen.getByRole("button", { name: "Ja, dat mag" }));
  expect(localStorage.getItem("bliep-tellen")).toBe("nee");
  expect((field as HTMLInputElement).value).toBe("");
  fireEvent.change(field, { target: { value: String(Number(a) * Number(b)) } });
  fireEvent.click(screen.getByRole("button", { name: "Ja, dat mag" }));
  expect(localStorage.getItem("bliep-tellen")).toBe("ja");
  expect(screen.getByRole("button", { name: /Bliep telt mee/ })).toBeTruthy();
});

test("Escape on the first question means no", async () => {
  vi.useFakeTimers();
  await missionControl();
  await act(() => vi.advanceTimersByTimeAsync(900));
  fireEvent.keyDown(window, { key: "Escape" });
  expect(localStorage.getItem("bliep-tellen")).toBe("nee");
});

test("typing bliep or tapping the logo seven times opens every planet", async () => {
  localStorage.setItem("bliep-tellen", "nee");
  const { App } = await import("../../src/app/App.tsx");
  render(<App />);
  for (const key of "xbliep") fireEvent.keyDown(window, { key });
  expect(localStorage.getItem("bliep-alles")).toBe("1");
  const { currentSettings } = await import("../../src/core/settings.ts");
  const { isUnlocked } = await import("../../src/universes/coding/progress.ts");
  const { FIRST_DAILY } = await import("../../src/universes/coding/levels/index.ts");
  expect(isUnlocked({}, FIRST_DAILY - 1, currentSettings().allOpen)).toBe(true);
  cleanup();
  const { container } = await missionControl();
  const logo = container.querySelector(".m-brand > span")!;
  for (let i = 0; i < 7; i++) fireEvent.click(logo);
  expect(localStorage.getItem("bliep-alles")).toBe("0");
  expect(isUnlocked({}, FIRST_DAILY - 1, currentSettings().allOpen)).toBe(false);
});

test("typing bliep in a text field is not the secret code", async () => {
  localStorage.setItem("bliep-tellen", "nee");
  const { App } = await import("../../src/app/App.tsx");
  render(<App />);
  const field = document.body.appendChild(document.createElement("input"));
  for (const key of "bliep") fireEvent.keyDown(field, { key });
  field.remove();
  expect(localStorage.getItem("bliep-alles")).toBeNull();
});

test("the secret code is announced on the mission screen", async () => {
  const { MissionScreen } = await import("../../src/app/coding/MissionScreen.tsx");
  const { secretCode } = await import("../../src/app/extras/secret.ts");
  render(<MissionScreen index={0} backLabel="← Menu" onBack={vi.fn()} onWin={vi.fn()} />);
  act(() => void secretCode());
  expect(screen.getByText(/^Geheime code! Alle werelden zijn nu open/)).toBeTruthy();
});

test("sound off is stored under bliep-geluid", async () => {
  const { SoundButton } = await import("../../src/app/components/SoundButton.tsx");
  render(<SoundButton />);
  fireEvent.click(screen.getByRole("button", { name: "Geluid uit" }));
  expect(localStorage.getItem("bliep-geluid")).toBe("0");
  expect(screen.getByRole("button", { name: "Geluid aan" })).toBeTruthy();
});

test("?dag= picks that day's daily missions", async () => {
  history.replaceState(null, "", "/?dag=2026-02-03");
  const { TODAY, dailyFor } = await import("../../src/universes/coding/levels/daily.ts");
  const { DAILY_MISSIONS } = await import("../../src/universes/coding/levels/index.ts");
  const { missionName } = await import("../../src/universes/coding/levels/text/index.ts");
  expect(TODAY).toBe("2026-02-03");
  expect(DAILY_MISSIONS.map(mission => missionName(mission))).toEqual(
    dailyFor("2026-02-03").map(mission => missionName(mission)),
  );
  localStorage.setItem("bliep-tellen", "nee");
  const { container } = await missionControl();
  expect([...container.querySelectorAll(".m-daily .m-row b")].map(row => row.textContent)).toEqual(
    DAILY_MISSIONS.map(mission => missionName(mission)),
  );
});
