// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

HTMLCanvasElement.prototype.getContext = () => null;

const ALL_ON = { upTo: 100, plus: true, minus: true, times: true, divide: true, tables: [2, 5, 10] };

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  localStorage.setItem("bliep-piloten", JSON.stringify({ active: "p0", list: [{ id: "p0", name: "Lotte", robot: 0 }] }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

async function open(search: string) {
  history.replaceState(null, "", search);
  vi.resetModules();
  const { RekenenPrototype } = await import("../../src/app/prototype-rekenen/Prototype.tsx");
  const onCoding = vi.fn();
  render(<RekenenPrototype onCoding={onCoding} />);
  return onCoding;
}

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const say = () => document.querySelector(".pr-say p")!.textContent!;
const stars = () => JSON.parse(localStorage.getItem("bliep-reken") || "{}");

function side(text: string) {
  const tokens = text.trim().split(/\s+/);
  let value = Number(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2) {
    const n = Number(tokens[i + 1]);
    value = tokens[i] === "+" ? value + n : tokens[i] === "−" ? value - n : tokens[i] === "×" ? value * n : value / n;
  }
  return value;
}

test("the map has no prototype switcher and opens missions one after another", async () => {
  localStorage.setItem("bliep-reken", JSON.stringify({ "1-1": 3, "1-2": 1 }));
  await open("?proto=kaart");
  expect(screen.queryByRole("toolbar")).toBeNull();
  expect(screen.getByText("Planeet Tellen")).toBeTruthy();
  expect(screen.getByText("2/10")).toBeTruthy();
  const tile = (name: string) => screen.getByText(name).closest("button") as HTMLButtonElement;
  expect(tile("Nog eens").disabled).toBe(false);
  expect(tile("Andersom").disabled).toBe(true);
  expect(screen.getByText("Speel")).toBeTruthy();
});

test("'all planets open' in the settings opens every maths mission", async () => {
  localStorage.setItem("bliep-alles", "1");
  await open("?proto=kaart");
  expect((screen.getByText("Eindbaas").closest("button") as HTMLButtonElement).disabled).toBe(false);
});

test("a fuel mission is played to the end, saves its stars and offers the next one", async () => {
  await open("?proto=kaart");
  fireEvent.click(screen.getByText("Eerste kennismaking"));
  expect(screen.getByText("Planeet Tellen · missie 1")).toBeTruthy();
  for (let task = 0; task < 3; task++) {
    const [, target] = say().match(/Ik heb (\d+) brandstof nodig/)!;
    fireEvent.click(screen.getByRole("button", { name: `cel ${target}` }));
    fireEvent.click(screen.getByRole("button", { name: "Tanken!" }));
    await wait(1700);
  }
  expect(screen.getByRole("dialog", { name: "Missie gelukt!" })).toBeTruthy();
  expect(stars()).toEqual({ "1-1": 3 });
  fireEvent.click(screen.getByRole("button", { name: "Volgende missie" }));
  expect(screen.getByText("Planeet Tellen · missie 2")).toBeTruthy();
  expect(location.search).toContain("missie=1-2");
});

test("a mistake costs a star, and Bliep explains", async () => {
  await open("?proto=missie&missie=1-1");
  const [, target, have] = say().match(/Ik heb (\d+) brandstof nodig. Er zit er al (\d+) in/)!;
  fireEvent.click(screen.getByRole("button", { name: `cel ${Number(have) + 1}` }));
  fireEvent.click(screen.getByRole("button", { name: "Tanken!" }));
  if (Number(have) + 1 < Number(target)) expect(say()).toContain("nog niet genoeg");
  for (let task = 0; task < 3; task++) {
    const [, t] = say().match(/Ik heb (\d+) brandstof nodig/) || [, target];
    fireEvent.click(screen.getByRole("button", { name: `cel ${t}` }));
    fireEvent.click(screen.getByRole("button", { name: "Tanken!" }));
    await wait(1700);
  }
  expect(stars()).toEqual({ "1-1": Number(have) + 1 === Number(target) ? 3 : 2 });
});

test("Bliep's wrong sum is found and fixed", async () => {
  localStorage.setItem("bliep-reken", JSON.stringify({ "1-4": 1 }));
  await open("?proto=missie&missie=1-5");
  for (let round = 0; round < 4; round++) {
    const lines = [...document.querySelectorAll<HTMLButtonElement>(".pr-line")];
    const wrong = lines.find(line => {
      const [left, right] = line.querySelector("span")!.textContent!.split("=");
      return side(left) !== side(right);
    })!;
    fireEvent.click(wrong);
    const [left, right] = wrong.querySelector("span")!.textContent!.replace(/\d+\?/, "?").split("=");
    const fixes = [...document.querySelectorAll<HTMLButtonElement>(".pr-fixes button")];
    const answer = fixes.find(button => {
      const n = button.textContent!;
      return side(left.replace("?", n)) === side(right.replace("?", n));
    })!;
    fireEvent.click(answer);
    await wait(1300);
  }
  expect(screen.getByRole("dialog", { name: "Missie gelukt!" })).toBeTruthy();
  expect(stars()["1-5"]).toBe(3);
});

test("what a child knows is saved and opens planets", async () => {
  await open("?proto=instellingen");
  fireEvent.click(screen.getByRole("button", { name: "100" }));
  fireEvent.click(screen.getByRole("button", { name: /gedeeld door/ }));
  expect(JSON.parse(localStorage.getItem("bliep-reken-kent")!)).toMatchObject({ upTo: 100, divide: true });
  fireEvent.click(screen.getByRole("button", { name: "Klaar" }));
  fireEvent.click(screen.getByRole("button", { name: /Delen/ }));
  expect(screen.getByText("Planeet Delen")).toBeTruthy();
  expect(screen.queryByText(/Deze planeet staat uit/)).toBeNull();
});

test("every mission of every planet opens with everything switched on", async () => {
  localStorage.setItem("bliep-reken-kent", JSON.stringify(ALL_ON));
  vi.resetModules();
  const { PLANETS, missionsOf } = await import("../../src/app/prototype-rekenen/mathModel.ts");
  const { MissionPlay } = await import("../../src/app/prototype-rekenen/MissionPlay.tsx");
  const me = { name: "Lotte", robot: "bliep", codingStars: 0, codingPlanet: "", codingPlanetNr: 1, codingNext: "" };
  for (const planet of PLANETS)
    for (const mission of missionsOf(planet, ALL_ON)) {
      render(
        <MissionPlay
          me={me as never}
          planet={planet}
          mission={mission}
          config={ALL_ON}
          onBack={() => {}}
          onResult={() => {}}
        />,
      );
      expect(screen.getByText(`Planeet ${planet.name} · missie ${mission.slot}`)).toBeTruthy();
      expect(say().length + (mission.game === "meteor" ? 1 : 0)).toBeGreaterThan(0);
      if (mission.game === "meteor") {
        fireEvent.click(screen.getByRole("button", { name: "Start!" }));
        await wait(1500);
        expect(document.querySelector(".pr-display")!.textContent).toMatch(/\?/);
      }
      cleanup();
    }
});

test("the universe choice shows real maths stars and leads to coding", async () => {
  localStorage.setItem("bliep-reken", JSON.stringify({ "1-1": 3, "1-2": 2 }));
  const onCoding = await open("?proto");
  const maths = screen.getByRole("button", { name: "Rekenwereld" });
  expect(maths.textContent).toContain("5");
  expect(maths.textContent).toContain("Planeet Tellen");
  fireEvent.click(screen.getByRole("button", { name: "Codeerwereld" }));
  await wait(800);
  expect(onCoding).toHaveBeenCalled();
});

test("a locked mission in the address bar shows its planet's map instead", async () => {
  await open("?proto=missie&missie=2-3");
  expect(screen.queryByText(/missie 3$/)).toBeNull();
  expect(screen.getByText("Planeet 2 van 10")).toBeTruthy();
  expect(location.search).toBe("?proto=kaart&planeet=2");
});

test("every maths screen is a history entry, so back returns to the one before", async () => {
  await open("?proto");
  fireEvent.click(screen.getByRole("button", { name: "Rekenwereld" }));
  await wait(800);
  expect(location.search).toBe("?proto=kaart");
  fireEvent.click(screen.getByText("Eerste kennismaking"));
  expect(location.search).toBe("?proto=missie&missie=1-1");
  await act(async () => {
    history.back();
    await vi.waitFor(() => expect(location.search).toBe("?proto=kaart"));
  });
  expect(screen.queryByText("Planeet Tellen · missie 1")).toBeNull();
  expect(screen.getByText("Eerste kennismaking")).toBeTruthy();
});
