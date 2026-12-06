import type { Board } from "../types.ts";
export function stair(n) {
  const rows: string[] = [];
  for (let y = 0; y <= n; y++) {
    let r = "";
    for (let x = 0; x <= n; x++) r += x === 0 && y === 0 ? "R" : x === n && y === n ? "B" : y > x ? "#" : ".";
    rows.push(r);
  }
  return rows;
}
export const transpose = rows => [...rows[0]].map((_, x) => rows.map(r => r[x]).join(""));
export const flipV = rows => rows.slice().reverse();
export const flipH = rows => rows.map(r => [...r].reverse().join(""));
export function randomBoards(rand = Math.random) {
  const rnd = n => Math.floor(rand() * n);
  const out: Board[] = [];
  for (let k = 0; k < 3; k++) {
    const W = 6 + rnd(3),
      H = 4 + rnd(2);
    const g = [...Array(H)].map(() => Array(W).fill("."));
    const moves = [...Array(W - 1).fill("r"), ...Array(H - 1).fill("d")];
    for (let i = moves.length - 1; i > 0; i--) {
      const j = rnd(i + 1);
      [moves[i], moves[j]] = [moves[j], moves[i]];
    }
    let x = 0,
      y = 0;
    const path = [[0, 0]];
    for (const m of moves) {
      if (m === "d") {
        if (x < W - 1) g[y][x + 1] = "#";
        y++;
      } else x++;
      path.push([x, y]);
    }
    const onPath = new Set(path.map(p => p + ""));
    for (let tries = 0, placed = 0; tries < 60 && placed < 3; tries++) {
      const rx = rnd(W),
        ry = rnd(H);
      if (!onPath.has(rx + "," + ry) && g[ry][rx] === ".") {
        g[ry][rx] = "#";
        placed++;
      }
    }
    const mid = path.slice(1, -1);
    for (let s = 0; s < 2 && mid.length; s++) {
      const p = mid.splice(rnd(mid.length), 1)[0];
      g[p[1]][p[0]] = "*";
    }
    g[0][0] = "R";
    g[H - 1][W - 1] = "B";
    out.push(g.map(r => r.join("")));
  }
  return out;
}
export function rockRows(rand = Math.random) {
  const rnd = n => Math.floor(rand() * n);
  const out: Board[] = [];
  for (let k = 0; k < 3; k++) {
    const W = 8 + rnd(3),
      top = Array(W).fill("."),
      bot = Array(W).fill("."),
      used = new Set();
    for (let x = 2 + rnd(2); x <= W - 3; x += 3 + rnd(2)) {
      top[x] = "#";
      top[x + 1] = "*";
      used.add(x - 1);
      used.add(x);
      used.add(x + 1);
      // A bottom rock under x + 2 would send a plain "try up, else down" loop back up onto the
      // star, so an earlier mission's solution would also solve this board.
      used.add(x + 2);
    }
    const freeBot = [...Array(W).keys()].filter(x => !used.has(x));
    if (freeBot.length && rand() < 0.7) bot[freeBot[rnd(freeBot.length)]] = "#";
    top[0] = "R";
    top[W - 1] = "B";
    out.push([top.join(""), bot.join("")]);
  }
  return out;
}
export function detourRows(rand = Math.random) {
  const rnd = n => Math.floor(rand() * n),
    out: Board[] = [];
  let over = 0,
    under = 0;
  for (let k = 0; k < 3; k++) {
    const W = 9 + rnd(3),
      rows = [0, 1, 2].map(() => Array(W).fill("."));
    for (let x = 2 + rnd(2); x <= W - 2; x += 3 + rnd(2)) {
      rows[1][x] = "#";
      const up = k === 2 && !over ? true : k === 2 && !under ? false : rand() < 0.5;
      if (up) {
        rows[2][x] = "#";
        over++;
      } else {
        rows[0][x - 1] = "#";
        under++;
      }
      if (x + 1 < W - 1) rows[1][x + 1] = "*";
    }
    rows[1][0] = "R";
    rows[1][W - 1] = "B";
    out.push(rows.map(r => r.join("")));
  }
  return out;
}
export function starPaths(rand = Math.random) {
  const rnd = n => Math.floor(rand() * n),
    out: Board[] = [];
  let ups = 0,
    rocks = 0;
  while (out.length < 3) {
    const W = 6 + rnd(3),
      H = 4 + rnd(2),
      g = [...Array(H)].map(() => Array(W).fill("."));
    let x = 0,
      y = rnd(H),
      sy = y,
      u = 0,
      r = 0,
      noUp = false;
    while (x < W - 1) {
      const ty = x > 0 && rand() < 0.75 ? rnd(H) : y,
        d = Math.sign(ty - y);
      if (d < 0 && noUp) {
        x++;
        noUp = false;
        continue;
      }
      noUp = false;
      if (d < 0) u++;
      while (y !== ty) {
        if (d > 0 && rand() < 0.4) {
          g[y][x + 1] = "#";
          r++;
          noUp = true;
        } else g[y + d][x] = "*";
        y += d;
      }
      x++;
    }
    const stars = g.flat().filter(c => c === "*").length;
    if (stars + r < 4 || (out.length === 2 && ((!ups && !u) || (!rocks && !r)))) continue;
    ups += u;
    rocks += r;
    g[sy][0] = "R";
    g[y][W - 1] = "B";
    out.push(g.map(r => r.join("")));
  }
  return out;
}
export function dropBoards(
  rand,
  { mark = "star", edge = true, single = false, endRight = false, endDown = false } = {},
) {
  const rnd = n => Math.floor(rand() * n),
    out: Board[] = [];
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  for (let k = 0; k < 3; k++) {
    const W = 5 + rnd(3),
      H = 4 + rnd(2),
      g = [...Array(H)].map(() => Array(W).fill("."));
    let moves;
    if (single) {
      const gaps = shuffle([...Array(endRight ? W - 1 : W).keys()]).slice(0, H - 1);
      moves = [];
      for (let i = 0; i < W; i++) {
        if (gaps.includes(i)) moves.push("d");
        if (i < W - 1) moves.push("r");
      }
    } else
      do moves = shuffle([...Array(W - 1).fill("r"), ...Array(H - 1).fill("d")]);
      while ((endRight && moves[moves.length - 1] === "d") || (endDown && moves[moves.length - 1] === "r"));
    let x = 0,
      y = 0,
      marks = 0;
    const path = new Set(["0,0"]);
    for (const m of moves) {
      if (m === "d") {
        const t = mark === "mix" ? (rand() < 0.5 ? "rock" : "star") : mark;
        if (x < W - 1 || !edge) {
          if (t === "rock" && x < W - 1) g[y][x + 1] = "#";
          else if (!(x === W - 1 && y + 1 === H - 1)) g[y + 1][x] = "*";
          marks++;
        }
        y++;
      } else x++;
      path.add(x + "," + y);
    }
    if (marks < 2) {
      k--;
      continue;
    }
    g[0][0] = "R";
    g[H - 1][W - 1] = "B";
    out.push(g.map(r => r.join("")));
  }
  return out;
}
const MAZE_D = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
export function trailMazes(rand = Math.random) {
  const rnd = n => Math.floor(rand() * n),
    out: Board[] = [],
    D = MAZE_D;
  const rules = [
    f => (f(1) ? 1 : f(0) ? 0 : 3),
    f => (f(3) ? 3 : f(0) ? 0 : 1),
    f => (f(0) ? 0 : 1),
    f => (f(0) ? 0 : 3),
    f => (f(0) ? 0 : f(1) ? 1 : 3),
  ];
  const solves = (g, W, H, stars, rule) => {
    let x = 0,
      y = 0,
      d = 0,
      left = new Set(stars);
    for (let m = 0; m < 400; m++) {
      if (!left.size && x === W - 1 && y === H - 1) return true;
      const open = t => {
        const [dx, dy] = D[(d + t) % 4],
          a = x + dx,
          b = y + dy;
        return a >= 0 && b >= 0 && a < W && b < H && g[b][a] !== "#";
      };
      const t = rule(open);
      d = (d + t) % 4;
      if (!open(0)) continue;
      x += D[d][0];
      y += D[d][1];
      left.delete(x + "," + y);
    }
    return false;
  };
  for (let tries = 0; out.length < 3; tries++) {
    const g = carveMaze(rnd, 5, 4),
      W = g[0].length,
      H = g.length;
    for (let k = 0; k < 4; k++) {
      const x = 1 + rnd(W - 2),
        y = 1 + rnd(H - 2);
      if ((x + y) % 2 && g[y][x] === "#") g[y][x] = ".";
    }
    const prev = new Map<string, number[] | null>([["0,0", null]]),
      q = [[0, 0]];
    while (q.length) {
      const [x, y] = q.shift() as number[];
      for (const [dx, dy] of D) {
        const a = x + dx,
          b = y + dy,
          k = a + "," + b;
        if (a >= 0 && b >= 0 && a < W && b < H && g[b][a] !== "#" && !prev.has(k)) {
          prev.set(k, [x, y]);
          q.push([a, b]);
        }
      }
    }
    const path: string[] = [];
    for (let c = prev.get(W - 1 + "," + (H - 1)); c && c + "" !== "0,0"; c = prev.get(c + ""))
      path.push(c + "");
    if (tries < 5000 && rules.some(r => solves(g, W, H, path, r))) continue;
    for (const c of path) {
      const [x, y] = c.split(",").map(Number);
      g[y][x] = "*";
    }
    g[0][0] = "R";
    g[H - 1][W - 1] = "B";
    out.push(g.map(r => r.join("")));
  }
  return out;
}
function carveMaze(rnd, cx, cy) {
  const W = 2 * cx - 1,
    H = 2 * cy - 1,
    g = [...Array(H)].map(() => Array(W).fill("#")),
    stack = [[0, 0]];
  g[0][0] = ".";
  while (stack.length) {
    const [x, y] = stack[stack.length - 1],
      nb = MAZE_D.map(([dx, dy]) => [x + 2 * dx, y + 2 * dy, dx, dy]).filter(
        ([a, b]) => a >= 0 && b >= 0 && a < W && b < H && g[b][a] === "#",
      );
    if (!nb.length) {
      stack.pop();
      continue;
    }
    const [a, b, dx, dy] = nb[rnd(nb.length)];
    g[y + dy][x + dx] = ".";
    g[b][a] = ".";
    stack.push([a, b]);
  }
  return g;
}
export function mazeBoards(rand, { stars = 0 } = {}) {
  const rnd = n => Math.floor(rand() * n),
    out: Board[] = [];
  const walk = (g, W, H) => {
    const open = (x, y) => x >= 0 && y >= 0 && x < W && y < H && g[y][x] !== "#";
    let x = 0,
      y = 0,
      d = 0,
      moves = 0;
    const seen: number[][] = [];
    while (moves < 300) {
      if (x === W - 1 && y === H - 1) return seen;
      const s = MAZE_D[(d + 1) % 4],
        f = MAZE_D[d];
      if (open(x + s[0], y + s[1])) d = (d + 1) % 4;
      else if (!open(x + f[0], y + f[1])) {
        d = (d + 3) % 4;
        continue;
      }
      x += MAZE_D[d][0];
      y += MAZE_D[d][1];
      moves++;
      seen.push([x, y]);
    }
    return null;
  };
  while (out.length < 3) {
    const g = carveMaze(rnd, 3 + rnd(3), 3 + rnd(2)),
      W = g[0].length,
      H = g.length,
      seen = walk(g, W, H);
    if (!seen) continue;
    const picks = [...new Set(seen.filter(([x, y]) => !(x === W - 1 && y === H - 1)).map(c => c + ""))];
    if (picks.length < stars) continue;
    for (let i = 0; i < stars; i++) {
      const [x, y] = picks.splice(rnd(picks.length), 1)[0].split(",").map(Number);
      g[y][x] = "*";
    }
    g[0][0] = "R";
    g[H - 1][W - 1] = "B";
    out.push(g.map(r => r.join("")));
  }
  return out;
}
export const NOT_BOARDS = [
  ["R...#...", "......#.", ".......#", ".....#.B"],
  ["R.#....", "....#..", "......#", "..#...B"],
  ["R..#.....", ".....#...", "........#", "...#....B"],
];
export const ISLANDS = [
    ["#########", "#..R....#", "#.#####.#", "#.#####.#", "#.......#", "####.####", "####B####"],
    ["#######.B", "#.R....#.", "#.####.#.", "#.####...", "#........"],
    ["##########", "#...R....#", "#.######.#", "#.######.#", "#.#.......", "#.#.#####.", "#...#....B"],
  ],
  ROOMS = [
    ["#########", "#.....#.B", "#.R...#.#", "#.....#.#", "#.......#", "#########"],
    ["B.########", "#.#......#", "#.#..R...#", "#.#......#", "#...######"],
    ["#######", "#.....#", "#.....#", "#..R..#", "#.....#", "###.###", "###B###"],
  ];
export const S3MAPS = [
  ["R..#..", "......", "......", ".....B"],
  ["R.....", "......", "......", ".....B"],
  ["R#....", "..#...", "...#..", "....#.", ".....B"],
];

export function starRow(k) {
  const W = k + 2,
    H = k + 3,
    g = [...Array(H)].map(() => Array(W).fill("."));
  g[0][0] = "R";
  for (let x = 1; x <= k; x++) g[0][x] = "*";
  g[0][k + 1] = "#";
  g[k][k + 1] = "B";
  return g.map(r => r.join(""));
}
export function starCol(k) {
  const W = 2 * k + 3,
    H = k + 3,
    g = [...Array(H)].map(() => Array(W).fill("."));
  g[0][0] = "R";
  for (let y = 1; y <= k; y++) g[y][0] = "*";
  g[k + 1][0] = "#";
  g[k + 1][2 * k] = "B";
  return g.map(r => r.join(""));
}
