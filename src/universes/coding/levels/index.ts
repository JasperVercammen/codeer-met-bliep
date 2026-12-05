import type { Mission } from "../types.ts";
import { planet1 } from "./01-stappen.ts";
import { planet2 } from "./02-herhalen.ts";
import { planet3 } from "./03-toverblok.ts";
import { planet4 } from "./04-slimme-bliep.ts";
import { planet5 } from "./05-logica.ts";
import { planet6 } from "./06-draaien.ts";
import { planet7 } from "./07-sleutels.ts";
import { planet8 } from "./08-tellen.ts";
import { planet9 } from "./09-doolhof.ts";
import { planet10 } from "./10-tweeling.ts";
import { TODAY, dailyFor } from "./daily.ts";

export const MISSIONS: Mission[] = [
  ...planet1,
  ...planet2,
  ...planet3,
  ...planet4,
  ...planet5,
  ...planet6,
  ...planet7,
  ...planet8,
  ...planet9,
  ...planet10,
];
export const DAILY_MISSIONS = dailyFor(TODAY);
export const FIRST_DAILY = MISSIONS.length;
MISSIONS.push(...DAILY_MISSIONS);
