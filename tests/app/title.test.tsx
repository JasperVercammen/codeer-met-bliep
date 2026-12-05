// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

HTMLCanvasElement.prototype.getContext = () => null;

const PILOTS_KEY = "bliep-piloten";
const storedPilots = () => JSON.parse(localStorage.getItem(PILOTS_KEY) || "null");

async function renderTitle() {
  vi.resetModules();
  const { TitleScreen } = await import("../../src/app/screens/title/TitleScreen.tsx");
  const onLaunch = vi.fn();
  render(<TitleScreen onLaunch={onLaunch} />);
  return { onLaunch, user: userEvent.setup() };
}

function seed(list: { id: string; name: string; robot: number }[], active = list[0]?.id ?? null) {
  localStorage.setItem(PILOTS_KEY, JSON.stringify({ active, list }));
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("a first pilot is created and launched", async () => {
  const { onLaunch, user } = await renderTitle();
  expect(screen.getByText("Hoe heet jij, piloot?")).toBeTruthy();
  await user.type(screen.getByPlaceholderText("Jouw naam"), "Lotte");
  await user.click(screen.getByRole("radio", { name: "Gele robot" }));
  await user.click(screen.getByRole("button", { name: "Lanceer" }));
  expect(storedPilots()).toEqual({ active: "p0", list: [{ id: "p0", name: "Lotte", robot: 2 }] });
  expect(onLaunch).toHaveBeenCalledWith("p0");
});

test("an empty name is not saved", async () => {
  const { onLaunch, user } = await renderTitle();
  await user.type(screen.getByPlaceholderText("Jouw naam"), "   ");
  await user.click(screen.getByRole("button", { name: "Lanceer" }));
  expect(onLaunch).not.toHaveBeenCalled();
  expect(storedPilots()).toBeNull();
});

test("pilots stored by the classic game can be picked", async () => {
  seed([
    { id: "p0", name: "Lotte", robot: 0 },
    { id: "pb", name: "Mats", robot: 3 },
  ]);
  const { onLaunch, user } = await renderTitle();
  expect(screen.getByText("Wie gaat er vliegen?")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: /Mats/ }));
  expect(storedPilots().active).toBe("pb");
  expect(onLaunch).toHaveBeenCalledWith("pb");
});

test("a pilot is renamed and gets another robot", async () => {
  seed([{ id: "p0", name: "Lotte", robot: 0 }]);
  const { onLaunch, user } = await renderTitle();
  await user.click(screen.getByRole("button", { name: "Piloten aanpassen" }));
  await user.click(screen.getByRole("button", { name: "Lotte aanpassen" }));
  const name = screen.getByPlaceholderText("Jouw naam");
  await user.clear(name);
  await user.type(name, "Lot");
  await user.click(screen.getByRole("radio", { name: "Roze robot" }));
  await user.click(screen.getByRole("button", { name: "Bewaar" }));
  expect(storedPilots().list).toEqual([{ id: "p0", name: "Lot", robot: 3 }]);
  expect(localStorage.getItem("bliep-naam")).toBe("Lot");
  expect(screen.getByRole("button", { name: "Lot aanpassen" })).toBeTruthy();
  expect(onLaunch).not.toHaveBeenCalled();
});

test("adding a pilot while editing keeps the active pilot", async () => {
  seed([{ id: "p0", name: "Lotte", robot: 0 }]);
  const { onLaunch, user } = await renderTitle();
  await user.click(screen.getByRole("button", { name: "Piloten aanpassen" }));
  await user.click(screen.getByRole("button", { name: /Nieuwe piloot/ }));
  await user.type(screen.getByPlaceholderText("Jouw naam"), "Mats");
  await user.click(screen.getByRole("button", { name: "Lanceer" }));
  expect(storedPilots().active).toBe("p0");
  expect(storedPilots().list.map((p: { name: string }) => p.name)).toEqual(["Lotte", "Mats"]);
  expect(screen.getByRole("button", { name: "Mats aanpassen" })).toBeTruthy();
  expect(onLaunch).not.toHaveBeenCalled();
});

test("removing a pilot needs a grown-up's answer", async () => {
  seed([
    { id: "p0", name: "Lotte", robot: 0 },
    { id: "pb", name: "Mats", robot: 1 },
  ]);
  localStorage.setItem("bliep-v1~pb", '{"0":3}');
  const { user } = await renderTitle();
  await user.click(screen.getByRole("button", { name: "Piloten aanpassen" }));
  await user.click(screen.getByRole("button", { name: "Mats aanpassen" }));
  await user.click(screen.getByRole("button", { name: "Piloot verwijderen" }));
  const gate = screen.getByText(/Hoeveel is/).closest("label") as HTMLElement;
  const [a, b] = (gate.textContent?.match(/(\d+) × (\d+)/) || []).slice(1).map(Number);
  const answer = within(gate).getByRole("textbox");
  await user.type(answer, String(a * b + 1));
  await user.click(screen.getByRole("button", { name: "Verwijder" }));
  expect(storedPilots().list).toHaveLength(2);
  await user.type(answer, String(a * b));
  await user.click(screen.getByRole("button", { name: "Verwijder" }));
  expect(storedPilots().list.map((p: { id: string }) => p.id)).toEqual(["p0"]);
  expect(localStorage.getItem("bliep-v1~pb")).toBeNull();
  expect(screen.queryByText("Mats")).toBeNull();
});

test("removing the last pilot asks for a new one", async () => {
  seed([{ id: "p0", name: "Lotte", robot: 0 }]);
  const { user } = await renderTitle();
  await user.click(screen.getByRole("button", { name: "Piloten aanpassen" }));
  await user.click(screen.getByRole("button", { name: "Lotte aanpassen" }));
  await user.click(screen.getByRole("button", { name: "Piloot verwijderen" }));
  const gate = screen.getByText(/Hoeveel is/).closest("label") as HTMLElement;
  const [a, b] = (gate.textContent?.match(/(\d+) × (\d+)/) || []).slice(1).map(Number);
  await user.type(within(gate).getByRole("textbox"), String(a * b));
  await user.click(screen.getByRole("button", { name: "Verwijder" }));
  expect(screen.getByText("Hoe heet jij, piloot?")).toBeTruthy();
});

test("Escape goes back from the pilot form", async () => {
  seed([{ id: "p0", name: "Lotte", robot: 0 }]);
  const { user } = await renderTitle();
  await user.click(screen.getByRole("button", { name: /Nieuwe piloot/ }));
  await user.keyboard("{Escape}");
  expect(screen.getByText("Wie gaat er vliegen?")).toBeTruthy();
});

test("the sound button stores the sound setting", async () => {
  vi.resetModules();
  const { SoundButton } = await import("../../src/app/components/SoundButton.tsx");
  render(<SoundButton />);
  await userEvent.setup().click(screen.getByRole("button", { name: "Geluid uit" }));
  expect(localStorage.getItem("bliep-geluid")).toBe("0");
  expect(screen.getByRole("button", { name: "Geluid aan" })).toBeTruthy();
});

test("the active pilot gets focus with a keyboard but not on a touch screen", async () => {
  seed([{ id: "p0", name: "Lotte", robot: 0 }]);
  await renderTitle();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: /Lotte/ }));
  cleanup();
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  await renderTitle();
  expect(document.activeElement).toBe(document.body);
});

test("the language picker switches the game to English and is remembered", async () => {
  const { user } = await renderTitle();
  await user.click(screen.getByRole("button", { name: "English" }));
  expect(screen.getByText("What's your name, pilot?")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Launch" })).toBeTruthy();
  expect(localStorage.getItem("bliep-taal")).toBe("en");
  expect(screen.getByRole("button", { name: "English" }).getAttribute("aria-pressed")).toBe("true");
  await user.click(screen.getByRole("button", { name: "Nederlands" }));
  expect(screen.getByText("Hoe heet jij, piloot?")).toBeTruthy();
});
