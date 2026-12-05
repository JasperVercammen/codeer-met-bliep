<p align="center">
  <img src="public/icons/icon-192.png" width="112" alt="Bliep the robot">
</p>

<h1 align="center">Code with Bliep</h1>

<p align="center">
  <strong>Learn to code with a robot.</strong><br>
  Free, in English and Dutch, with no account and no ads.
</p>

<p align="center"><b>English</b> · <a href="README.nl.md">Nederlands</a></p>

<p align="center">
  <a href="https://jaspervercammen.github.io/codeer-met-bliep/"><img src="https://img.shields.io/badge/%E2%96%B6%20Play%20now-online-2bb673?style=for-the-badge" alt="Play now"></a>
  <img src="https://img.shields.io/badge/language-English%20%C2%B7%20Nederlands-ff9f1c?style=for-the-badge" alt="English and Dutch">
  <img src="https://img.shields.io/badge/works-offline-3d7bff?style=for-the-badge" alt="Works offline">
</p>

<p align="center">
  <img src="docs/screenshots/missiecentrum.jpg" width="820" alt="Mission control: the star map past the planets, today's missions and the drawing board">
</p>

## How does it work?

Enter your name, pick your robot and launch your rocket. On the star map you fly past ten planets. Tap a mission and the rocket flies there.

Click or drag blocks into your program and press **Start**. Bliep runs your blocks one by one. Does it grab every star and reach the battery? Then the mission is done. The fewer blocks you need, the more stars you get.

Does Bliep bump into a rock? No problem. The block where it went wrong lights up, so you can see what to fix.

In a **Bug hunt** mission a program is already there, with a mistake in it. Press Start first and watch where it goes wrong. Then fix it with as few changes as possible: that gives the most stars.

## What it looks like

The screenshots show the Dutch version; English players see the same screens in English.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/sterrenkaart.jpg" alt="The star map with the rocket on its way to the next mission"><br><sub><b>Star map</b>: swipe to fly, tap a mission.</sub></td>
    <td width="50%"><img src="docs/screenshots/uitleg.jpg" alt="A lesson for a new block, with a practice board"><br><sub><b>Lesson</b>: for every new block, watch first, then try it yourself.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/programma.jpg" alt="Bliep runs a program with repeat and if … then … else"><br><sub><b>Programming</b>: click blocks into your program and press Start.</sub></td>
    <td><img src="docs/screenshots/gelukt.jpg" alt="Perfect landing with three stars"><br><sub><b>Done</b>: the fewer blocks, the more stars.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/speurneus.jpg" alt="A Bug hunt mission: the block with the red border showed where it went wrong"><br><sub><b>Bug hunt</b>: find the mistake and change only what's wrong.</sub></td>
    <td><img src="docs/screenshots/tekenblad.jpg" alt="The drawing board with a spiral drawn by Bliep"><br><sub><b>Drawing board</b>: draw freely with colours, magic blocks and the counter.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/titel.jpg" alt="The title screen with the launch button"><br><sub><b>Launch</b>: enter your name and take off.</sub></td>
    <td align="center"><img src="docs/screenshots/mobiel.jpg" width="190" alt="The star map on a phone"><br><sub><b>On phones and tablets too.</b></sub></td>
  </tr>
</table>

## Ten planets, 100 missions

| Planet | What you do | What you learn |
| --- | --- | --- |
| 1. **Steps** | Clicking arrows | Sequence |
| 2. **Repeat** | The repeat block | Loops |
| 3. **Magic block** | Building your own block and reusing it | Functions |
| 4. **Smart Bliep** | *Repeat until battery* and *if … then … else* | Conditions, and programs that work on every board |
| 5. **Logic** | *Not*, *and* and *or* in your rule, and looking for stars | Logical thinking |
| 6. **Turning** | Only *forward*, *turn left* and *turn right* | Thinking from the robot's point of view |
| 7. **Keys** | Keys, doors, and AND and OR gates | State |
| 8. **Counting** | *While*, and a counter that counts up and down | Variables |
| 9. **Maze** | One rule that solves every maze | Algorithms |
| 10. **Twins** | Two Blieps with the same program, *wait* and buttons | Teamwork and concurrency |

Every planet has a **Bug hunt** mission and a boss mission.

## 3 new missions every day

Mission control has an **easy**, a **medium** and a **hard** mission every day. They are made from the date, so everyone gets the same ones. Play several days in a row and your **streak** grows.

## And more

- **Several pilots**: brothers, sisters and friends play on the same device, each with their own name, robot and progress. Tap your robot to fly, or *New pilot*. Under *Change pilots* you tap a pilot to change its name or robot; *Done* takes you back. Removing a pilot first asks a grown-up to solve a sum. In mission control you switch with *switch pilot*.
- **Ranks**: every star takes you higher, from Space cadet to Milky Way legend.
- **Drawing board**: let Bliep draw freely with colours, magic blocks and the counter. Press *Example* for small squares or a spiral.
- **Lessons**: for every new block, Bliep shows how it works. Then you try it yourself on a small board. Watch it again with *? Lesson*.
- **Hint**: the first click gives a tip, the second shows the solution.
- **Language**: pick *English* or *Nederlands* on the title screen. By default Bliep follows your browser's language.
- **Sound**: tap the speaker at the top right to turn sound off or on. Bliep remembers your choice.
- **Dragging**: move blocks or put them in between, on a tablet too.

## Install as an app

Bliep works as an app on your home screen, even without internet.

- **iPad or iPhone**: open the site in Safari, tap *Share* and choose *Add to Home Screen*.
- **Android or Chrome on a computer**: choose *Put Bliep on your home screen* in mission control, or *Install* in the browser menu.

## For parents

- **Privacy**: no account, no ads. Progress, names and programs stay in your own browser. Bliep asks whether it may count; only after a parent says yes does it send anonymous counts to [GoatCounter](https://www.goatcounter.com): mission or daily mission opened, finished with how many stars, hint or solution viewed, drawing board opened. GoatCounter sees the browser, screen size and country; no cookies, no names, no programs. You can switch it on or off at any time in mission control.
- **Tip**: let your child first say out loud what Bliep should do, and only then click the blocks.

<details>
<summary>Secret code: open every planet</summary>

Tap the Bliep logo 7 times quickly, or type <code>bliep</code> on the keyboard. Do it again to lock the planets. You still have to earn the stars yourself.

</details>

## Working on the code

The game is made with React and TypeScript, built with [Vite](https://vite.dev). How the parts fit together is in [ARCHITECTURE.md](ARCHITECTURE.md). You need [Node.js](https://nodejs.org) 22.12 or newer. Install the dependencies once, then start the development server:

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173/codeer-met-bliep/. You see changes straight away.

Check that every mission can be solved:

```bash
npm test
```

After a deliberate change to how the engine plays, record the golden traces again and review the diff of `tests/golden.json`:

```bash
npm run golden
```

To see the built version, with service worker, run `npm run build` and then `npm run preview`.

| File | Contents |
| --- | --- |
| `index.html` | The page in which React starts the game |
| `src/core/pilots.ts` | Pilots and their robots (`bliep-piloten` in `localStorage`); every pilot gets its own keys for progress, last mission and lessons |
| `src/core/settings.ts` | Settings: language (`bliep-taal`), sound (`bliep-geluid`) and the secret code (`bliep-alles`) |
| `src/core/i18n/` | Translations: `t(key, params)` with one dictionary per language (`nl.ts`, `en.ts`) |
| `src/core/ranks.ts` | Ranks: from Space cadet to Milky Way legend |
| `src/core/sound.ts` | Beeps through the Web Audio API |
| `src/core/analytics.ts` | Anonymous counts through GoatCounter, only after consent (`bliep-tellen` in `localStorage`) |
| `src/universes/coding/engine.ts` | The world and running programs: moving, sensors, winning, counting stars. Returns events and reason codes, plays no sound itself |
| `src/universes/coding/program.ts` | The program as a tree of blocks, and how many changes a Bug hunt solution costs |
| `src/universes/coding/editing.ts` | Editing a program: making, finding and counting blocks |
| `src/universes/coding/defs.ts` | Blocks: icons, colours, sensors |
| `src/universes/coding/text.ts` | Names of blocks, conditions and colours in the chosen language |
| `src/universes/coding/types.ts` | Types for missions, programs and progress |
| `src/universes/coding/progress.ts` | A pilot's progress: stars, which missions are open, the current mission, the daily streak |
| `src/universes/coding/features.ts` | Which blocks a mission uses and which are new |
| `src/universes/coding/lessons.ts` | Lessons for new blocks: practice boards and checks; the texts per language are in `lessons/text/` |
| `src/universes/coding/levels/` | One file per planet (`01-stappen.ts` … `10-tweeling.ts`), `generators.ts` for random boards, `daily.ts` for the daily missions, `index.ts` puts it all in order; names, hints and walkthroughs per language are in `levels/text/` |
| `src/app/` | What you see, in React: startup and service worker (`main.tsx`), the screens (`App.tsx`, `screens/`, `coding/`) and all styling (`game.css`). See [ARCHITECTURE.md](ARCHITECTURE.md) for what is where. |
| `vite.config.js` | Building with Vite, the service worker for offline play (made by `vite-plugin-pwa`) and the tests (Vitest) |
| `public/manifest.webmanifest`, `public/manifest.en.webmanifest` | App details for installing on the home screen, per language |
| `public/icons/` | App icons |
| `tsconfig.json` | TypeScript; `npm run typecheck` checks all code in `src/` |
| `tests/` | Tests, run with Vitest |
| `docs/planeten.md` | Design of the planets and missions, the fields of a mission and what the tests check |
| `GLOSSARY.md` | Glossary: the game's terms in English, with their Dutch names |
| `docs/adr/` | Architecture decisions: what we chose and why |

Every push to `main` is tested, built and published to GitHub Pages by a GitHub Action (`.github/workflows/deploy.yml`).
