import { t, type Key } from "./i18n/index.ts";

const RANKS: [number, Key][] = [
  [0, "rank.spaceCadet"],
  [10, "rank.pilot"],
  [30, "rank.navigator"],
  [60, "rank.captain"],
  [110, "rank.commander"],
  [180, "rank.starAdmiral"],
  [270, "rank.milkyWayLegend"],
];

export interface Rank {
  index: number;
  name: string;
  from: number;
  to: number;
}

export function rankOf(stars: number): Rank {
  let index = 0;
  RANKS.forEach(([minimum], i) => {
    if (stars >= minimum) index = i;
  });
  const next = RANKS[index + 1];
  return { index, name: t(RANKS[index][1]), from: RANKS[index][0], to: next ? next[0] : RANKS[index][0] };
}

export const rankPercent = (stars: number, rank: Rank) =>
  rank.to === rank.from ? 100 : Math.round(((stars - rank.from) / (rank.to - rank.from)) * 100);
