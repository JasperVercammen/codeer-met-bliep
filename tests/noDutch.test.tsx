// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";

HTMLCanvasElement.prototype.getContext = () => null;
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const DUTCH =
  /(?<![-\w])(het|een|niet|naar|voor|blokken|keer|zolang|herhaal|teller|sterren|vrij|klik|kies|jouw|missie|wereld|piloot|bord|deur|sleutel|toverblok|batterij|terug|volgende|opnieuw|klaar|tekenblad|uitdaging|speurneus)(?![-\w])/i;
const TEXT_FILES = /\/(i18n|levels\/text|lessons\/text|prototype-rekenen)\//;

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory()
      ? sources(join(dir, entry.name))
      : /\.tsx?$/.test(entry.name)
        ? [join(dir, entry.name)]
        : [],
  );

test("no Dutch sentences are left in the code outside the text files", () => {
  const found = sources("src")
    .filter(file => !TEXT_FILES.test(file))
    .flatMap(file =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, n) =>
          [...line.matchAll(/"([^"]*)"|`([^`]*)`|>([^<>]+)</g)]
            .map(match => (match[1] ?? match[2] ?? match[3].replace(/\{[^}]*\}/g, "")).trim())
            .filter(text => text.includes(" ") && DUTCH.test(text))
            .map(text => `${file}:${n + 1} ${text}`),
        ),
    );
  expect(found).toEqual([]);
});

test("an English player sees no Dutch on the mission and lesson screens", async () => {
  localStorage.clear();
  localStorage.setItem("bliep-taal", "en");
  vi.resetModules();
  const { MissionScreen } = await import("../src/app/coding/MissionScreen.tsx");
  const { Lessons } = await import("../src/app/coding/Lessons.tsx");
  const { LESSONS } = await import("../src/universes/coding/lessons.ts");
  const { MISSIONS } = await import("../src/universes/coding/levels/index.ts");
  const firstBugHunt = MISSIONS.findIndex(mission => mission.start);
  const lastDaily = MISSIONS.length - 1;
  for (const index of [0, 12, 40, firstBugHunt, lastDaily]) {
    const { container } = render(
      <MissionScreen index={index} backLabel="←" onBack={vi.fn()} onWin={vi.fn()} />,
    );
    expect(container.textContent).toContain("My program");
    expect(container.textContent).not.toMatch(DUTCH);
    cleanup();
  }
  const lessons = render(<Lessons lessons={LESSONS} onClose={vi.fn()} />);
  expect(lessons.container.textContent).toContain("The repeat block");
  expect(lessons.container.textContent).not.toMatch(DUTCH);
});

test("an English player sees no Dutch on the title screen and in mission control", async () => {
  localStorage.setItem("bliep-taal", "en");
  localStorage.setItem("bliep-tellen", "nee");
  vi.resetModules();
  const { TitleScreen } = await import("../src/app/screens/title/TitleScreen.tsx");
  const { MissionControl } = await import("../src/app/screens/missionControl/MissionControl.tsx");
  const title = render(<TitleScreen onLaunch={vi.fn()} />);
  expect(title.container.textContent).toContain("Launch");
  expect(title.container.textContent).not.toMatch(DUTCH);
  cleanup();
  const control = render(
    <MissionControl
      onStarMap={vi.fn()}
      onMission={vi.fn()}
      onDrawingBoard={vi.fn()}
      onSwitchPilot={vi.fn()}
    />,
  );
  expect(control.container.textContent).toContain("Star map");
  expect(control.container.textContent).not.toMatch(DUTCH);
});
