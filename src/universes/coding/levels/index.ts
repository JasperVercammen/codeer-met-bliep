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

export const PLANET_NAMES = {
  1: "Stappen",
  2: "Herhalen",
  3: "Toverblok",
  4: "Slimme Bliep",
  5: "Logica",
  6: "Draaien",
  7: "Sleutels",
  8: "Tellen",
  9: "Doolhof",
  10: "Tweeling",
};
export const NUDGES: Record<number | string, string> = {
  1: "Tel de vakjes en volg de weg met je vinger.",
  2: "Tel de vakjes. Komt iets steeds terug? Gebruik dan een herhaal-blok.",
  3: "Welke stappen komen steeds terug? Die horen in je toverblok.",
  4: "Bedenk een regel die op elk bord werkt: wat doet Bliep als de weg vrij is, en wat als hij dicht is?",
  5: "Zeg je regel hardop. Wanneer moet Bliep die kant op? Gebruik ‘niet’, ‘en’ of ‘of’ om het korter te zeggen.",
  6: "Doe alsof jij Bliep bent. Waar kijk je naartoe? Waar is jouw links en rechts?",
  7: "Welke sleutel heb je eerst nodig? Pak hem voordat je bij de deur bent.",
  8: "Laat Bliep tellen! Kan de teller of het aantal sterren onthouden hoe vaak iets moet?",
  9: "Leg je hand tegen de muur en laat hem nooit los. Welke regel doet dat?",
  10: "Beide Blieps doen precies hetzelfde. Wat werkt voor allebei tegelijk?",
};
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
NUDGES.dag = "Bekijk het bord goed. Welke stappen komen terug, en welke blokken heb je?";
