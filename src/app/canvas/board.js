import { COLORS, KEY_COLORS } from "../../universes/coding/defs.ts";
import { t } from "../../core/i18n/index.ts";
import { activateBot, gateOpen, world } from "../../universes/coding/engine.ts";

export function boardPainter(cv, wrap, { mode, relative, robot }) {
  const ctx = cv.getContext("2d");
  let cell = 60,
    dpr = 1;
  function size() {
    if (!world) return;
    const wrapW = wrap.clientWidth || 480;
    const maxH = Math.min(window.innerHeight * 0.62, 520);
    const nextCell = Math.max(24, Math.floor(Math.min(wrapW / world.width, maxH / world.height, 96)));
    const nextDpr = window.devicePixelRatio || 1;
    const width = Math.floor(world.width * nextCell * nextDpr);
    const height = Math.floor(world.height * nextCell * nextDpr);
    if (nextCell === cell && nextDpr === dpr && cv.width === width && cv.height === height) return;
    cell = nextCell;
    dpr = nextDpr;
    cv.width = width;
    cv.height = height;
    cv.style.width = world.width * cell + "px";
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function starPath(cx, cy, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = rot + (i * Math.PI) / 5 - Math.PI / 2,
        rad = i % 2 ? r * 0.45 : r;
      ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    }
    ctx.closePath();
  }
  function drawRobot(cx, cy, s, t) {
    const w = s * 0.74,
      h = s * 0.6,
      f = world.face;
    ctx.fillStyle = "rgba(0,0,0,.18)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + h * 0.62, w * 0.44, s * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    if (relative()) {
      const tx = cx + f[0] * (w * 0.5 + s * 0.2),
        ty = cy + f[1] * (h * 0.5 + s * 0.2),
        bx = cx + f[0] * (w * 0.5 + s * 0.02),
        by = cy + f[1] * (h * 0.5 + s * 0.02),
        px = -f[1] * s * 0.13,
        py = f[0] * s * 0.13;
      ctx.fillStyle = "#ffc93c";
      ctx.strokeStyle = "#1d2b3a";
      ctx.lineWidth = Math.max(2, s * 0.035);
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(bx + px, by + py);
      ctx.lineTo(bx - px, by - py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    const R = robot(),
      ball =
        mode() === "draw"
          ? COLORS[world.color]
          : world.bots
            ? world.activeBot === 1
              ? "#3d7bff"
              : "#ff6b57"
            : R.ball;
    ctx.strokeStyle = "#1d2b3a";
    ctx.lineWidth = Math.max(2, s * 0.045);
    ctx.lineCap = "round";
    const bob = Math.sin(t / 260) * s * 0.02,
      ants = R.extra === "duo" ? [-w * 0.22, w * 0.22] : [0];
    for (const ax of ants) {
      ctx.beginPath();
      ctx.moveTo(cx + ax, cy - h / 2);
      ctx.lineTo(cx + ax, cy - h / 2 - s * 0.15);
      ctx.stroke();
      ctx.fillStyle = ball;
      ctx.beginPath();
      ctx.arc(cx + ax, cy - h / 2 - s * 0.19 + bob, s * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (R.extra === "ears") {
      ctx.fillStyle = ball;
      for (const sx of [-1, 1]) {
        rr(cx + sx * w * 0.5 - s * 0.06, cy - h * 0.25, s * 0.12, h * 0.45, s * 0.04);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#1d2b3a";
    rr(cx - w * 0.42, cy + h * 0.38, w * 0.26, s * 0.1, s * 0.04);
    ctx.fill();
    rr(cx + w * 0.16, cy + h * 0.38, w * 0.26, s * 0.1, s * 0.04);
    ctx.fill();
    ctx.fillStyle = R.body;
    rr(cx - w / 2, cy - h / 2, w, h, s * 0.15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#173a4a";
    rr(cx - w * 0.36, cy - h * 0.33, w * 0.72, h * 0.56, s * 0.09);
    ctx.fill();
    const ex = f[0] * s * 0.055,
      ey = f[1] * s * 0.04,
      blink = t % 3600 < 130;
    ctx.fillStyle = R.eyes;
    ctx.strokeStyle = R.eyes;
    for (const sx of [-1, 1]) {
      const px = cx + sx * w * 0.15 + ex,
        py = cy - h * 0.1 + ey;
      if (blink || world.sad > 0) {
        ctx.lineWidth = Math.max(2, s * 0.035);
        ctx.beginPath();
        ctx.moveTo(px - s * 0.05, py);
        ctx.lineTo(px + s * 0.05, py);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(px, py, s * 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.lineWidth = Math.max(1.5, s * 0.03);
    ctx.beginPath();
    if (world.sad > 0) ctx.arc(cx + ex, cy + h * 0.16 + ey, s * 0.06, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(cx + ex, cy + h * 0.04 + ey, s * 0.07, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,107,87,.55)";
    ctx.beginPath();
    ctx.arc(cx - w * 0.33, cy + h * 0.12, s * 0.035, 0, Math.PI * 2);
    ctx.arc(cx + w * 0.33, cy + h * 0.12, s * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }
  function draw(t) {
    if (!world) return;
    const c = cell,
      W = world.width,
      H = world.height;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W * c, H * c);
    if (mode() === "level") {
      ctx.fillStyle = "#0c1820";
      rr(0, 0, W * c, H * c, 16);
      ctx.fill();
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          ctx.fillStyle = (x + y) % 2 ? "#2f6574" : "#285a69";
          rr(x * c + 2, y * c + 2, c - 4, c - 4, c * 0.16);
          ctx.fill();
        }
    } else {
      ctx.fillStyle = "#fffdf6";
      rr(0, 0, W * c, H * c, 16);
      ctx.fill();
      ctx.fillStyle = "#d9d3c3";
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          ctx.beginPath();
          ctx.arc(x * c + c / 2, y * c + c / 2, Math.max(1.5, c * 0.04), 0, Math.PI * 2);
          ctx.fill();
        }
    }
    const k = 0.2;
    world.prevX += (world.x - world.prevX) * k;
    world.prevY += (world.y - world.prevY) * k;
    if (world.trail.length) {
      ctx.lineCap = "round";
      ctx.lineWidth = c * 0.24;
      world.trail.forEach((s, i) => {
        const last = i === world.trail.length - 1;
        ctx.strokeStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(s.x1 * c + c / 2, s.y1 * c + c / 2);
        ctx.lineTo((last ? world.prevX : s.x2) * c + c / 2, (last ? world.prevY : s.y2) * c + c / 2);
        ctx.stroke();
      });
    }
    world.buttons.forEach(k2 => {
      const [x, y] = k2.split(",").map(Number),
        cx = x * c + c / 2,
        cy = y * c + c / 2;
      ctx.fillStyle = "#1d2b3a";
      ctx.beginPath();
      ctx.arc(cx, cy, c * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = world.buttonPressed ? "#2bb673" : "#ff6b57";
      ctx.beginPath();
      ctx.arc(cx, cy - (world.buttonPressed ? 0 : c * 0.04), c * 0.22, 0, Math.PI * 2);
      ctx.fill();
    });
    world.buttonDoors.forEach(k2 => {
      const [x, y] = k2.split(",").map(Number),
        X = x * c,
        Y = y * c;
      ctx.globalAlpha = world.buttonPressed ? 0.3 : 1;
      ctx.strokeStyle = "#1d2b3a";
      ctx.lineWidth = Math.max(2, c * 0.05);
      for (let i = 0; i < 4; i++) {
        const bx = X + c * (0.2 + i * 0.2);
        ctx.fillStyle = world.buttonPressed ? "#2bb673" : "#ff6b57";
        rr(bx - c * 0.05, Y + c * 0.1, c * 0.1, c * 0.8, c * 0.04);
        ctx.fill();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
    const need = world.stars.length,
      want = need ? world.collected.size / need : 1;
    world.fill += (want - world.fill) * 0.12;
    if (Math.abs(want - world.fill) < 0.002) world.fill = want;
    const full = world.fill > 0.999;
    world.goals.forEach((goal, gi) => {
      if (!goal) return;
      const [gx, gy] = goal,
        cx = gx * c + c / 2,
        cy = gy * c + c / 2,
        pulse = 1 + Math.sin(t / 300) * 0.08;
      ctx.fillStyle = full ? "rgba(255,201,60,.28)" : "rgba(255,201,60,.08)";
      ctx.beginPath();
      ctx.arc(cx, cy, c * 0.42 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1d2b3a";
      ctx.lineWidth = Math.max(2, c * 0.04);
      ctx.fillStyle = "#1d2b3a";
      rr(cx - c * 0.08, cy - c * 0.34, c * 0.16, c * 0.08, c * 0.02);
      ctx.fill();
      ctx.fillStyle = "#3a4a5c";
      rr(cx - c * 0.2, cy - c * 0.28, c * 0.4, c * 0.56, c * 0.07);
      ctx.fill();
      if (world.fill > 0) {
        ctx.save();
        rr(cx - c * 0.2, cy - c * 0.28, c * 0.4, c * 0.56, c * 0.07);
        ctx.clip();
        ctx.fillStyle = gi === 1 ? "#3d7bff" : "#2bb673";
        ctx.fillRect(cx - c * 0.2, cy + c * 0.28 - c * 0.56 * world.fill, c * 0.4, c * 0.56 * world.fill);
        ctx.restore();
      }
      if (need && !full) {
        ctx.strokeStyle = "rgba(29,43,58,.55)";
        ctx.lineWidth = Math.max(1, c * 0.02);
        for (let s2 = 1; s2 < need; s2++) {
          const ly = cy + c * 0.28 - (c * 0.56 * s2) / need;
          ctx.beginPath();
          ctx.moveTo(cx - c * 0.2, ly);
          ctx.lineTo(cx + c * 0.2, ly);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = "#1d2b3a";
      ctx.lineWidth = Math.max(2, c * 0.04);
      rr(cx - c * 0.2, cy - c * 0.28, c * 0.4, c * 0.56, c * 0.07);
      ctx.stroke();
      ctx.fillStyle = full ? "#fff" : "rgba(255,255,255,.35)";
      ctx.beginPath();
      ctx.moveTo(cx + c * 0.04, cy - c * 0.2);
      ctx.lineTo(cx - c * 0.1, cy + c * 0.03);
      ctx.lineTo(cx, cy + c * 0.03);
      ctx.lineTo(cx - c * 0.04, cy + c * 0.2);
      ctx.lineTo(cx + c * 0.1, cy - c * 0.04);
      ctx.lineTo(cx, cy - c * 0.04);
      ctx.closePath();
      ctx.fill();
    });
    world.stars.forEach(k2 => {
      if (world.collected.has(k2)) return;
      const [x, y] = k2.split(",").map(Number);
      starPath(x * c + c / 2, y * c + c / 2, c * 0.3, Math.sin(t / 700 + x + y) * 0.25);
      ctx.fillStyle = "#ffc93c";
      ctx.fill();
      ctx.strokeStyle = "#1d2b3a";
      ctx.lineWidth = Math.max(2, c * 0.035);
      ctx.lineJoin = "round";
      ctx.stroke();
    });
    world.doors.forEach((col, k2) => {
      const [x, y] = k2.split(",").map(Number),
        X = x * c,
        Y = y * c;
      ctx.strokeStyle = "#1d2b3a";
      ctx.lineWidth = Math.max(2, c * 0.04);
      ctx.fillStyle = KEY_COLORS[col].door;
      rr(X + c * 0.14, Y + c * 0.08, c * 0.72, c * 0.84, c * 0.14);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(29,43,58,.35)";
      ctx.lineWidth = Math.max(1, c * 0.025);
      ctx.beginPath();
      ctx.moveTo(X + c * 0.38, Y + c * 0.14);
      ctx.lineTo(X + c * 0.38, Y + c * 0.88);
      ctx.moveTo(X + c * 0.62, Y + c * 0.14);
      ctx.lineTo(X + c * 0.62, Y + c * 0.88);
      ctx.stroke();
      ctx.fillStyle = "#1d2b3a";
      ctx.beginPath();
      ctx.arc(X + c * 0.5, Y + c * 0.46, c * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(X + c * 0.46, Y + c * 0.48);
      ctx.lineTo(X + c * 0.54, Y + c * 0.48);
      ctx.lineTo(X + c * 0.57, Y + c * 0.64);
      ctx.lineTo(X + c * 0.43, Y + c * 0.64);
      ctx.closePath();
      ctx.fill();
    });
    world.gates.forEach((g, k2) => {
      const [x, y] = k2.split(",").map(Number),
        X = x * c,
        Y = y * c,
        open = gateOpen(g);
      ctx.globalAlpha = open ? 0.45 : 1;
      ctx.strokeStyle = "#1d2b3a";
      ctx.lineWidth = Math.max(2, c * 0.04);
      ctx.fillStyle = KEY_COLORS.a.door;
      rr(X + c * 0.14, Y + c * 0.08, c * 0.36, c * 0.84, c * 0.1);
      ctx.fill();
      ctx.fillStyle = KEY_COLORS.c.door;
      rr(X + c * 0.5, Y + c * 0.08, c * 0.36, c * 0.84, c * 0.1);
      ctx.fill();
      rr(X + c * 0.14, Y + c * 0.08, c * 0.72, c * 0.84, c * 0.14);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      rr(X + c * 0.2, Y + c * 0.36, c * 0.6, c * 0.28, c * 0.08);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1d2b3a";
      ctx.font = `800 ${Math.round(c * 0.2)}px Nunito,sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(t(`gate.${g}`), X + c * 0.5, Y + c * 0.51);
      ctx.globalAlpha = 1;
    });
    world.looseKeys.forEach((col, k2) => {
      const [x, y] = k2.split(",").map(Number),
        cx = x * c + c / 2,
        cy = y * c + c / 2 + Math.sin(t / 400 + x) * c * 0.03;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.5);
      ctx.fillStyle = KEY_COLORS[col].key;
      ctx.strokeStyle = "#1d2b3a";
      ctx.lineWidth = Math.max(2, c * 0.035);
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-c * 0.04, -c * 0.05);
      ctx.lineTo(c * 0.3, -c * 0.05);
      ctx.lineTo(c * 0.3, c * 0.05);
      ctx.lineTo(c * 0.24, c * 0.05);
      ctx.lineTo(c * 0.24, c * 0.13);
      ctx.lineTo(c * 0.16, c * 0.13);
      ctx.lineTo(c * 0.16, c * 0.05);
      ctx.lineTo(-c * 0.04, c * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-c * 0.14, 0, c * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1d2b3a";
      ctx.beginPath();
      ctx.arc(-c * 0.14, 0, c * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    world.rocks.forEach(k2 => {
      const [x, y] = k2.split(",").map(Number),
        cx = x * c + c / 2,
        cy = y * c + c / 2;
      ctx.fillStyle = "#8793a2";
      ctx.strokeStyle = "#1d2b3a";
      ctx.lineWidth = Math.max(2, c * 0.035);
      ctx.beginPath();
      ctx.moveTo(cx - c * 0.36, cy + c * 0.26);
      ctx.lineTo(cx - c * 0.3, cy - c * 0.08);
      ctx.lineTo(cx - c * 0.1, cy - c * 0.3);
      ctx.lineTo(cx + c * 0.18, cy - c * 0.26);
      ctx.lineTo(cx + c * 0.36, cy - c * 0.02);
      ctx.lineTo(cx + c * 0.34, cy + c * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#c3ccd6";
      ctx.beginPath();
      ctx.moveTo(cx - c * 0.22, cy - c * 0.06);
      ctx.lineTo(cx - c * 0.08, cy - c * 0.2);
      ctx.lineTo(cx + c * 0.08, cy - c * 0.17);
      ctx.lineTo(cx - c * 0.04, cy - c * 0.04);
      ctx.closePath();
      ctx.fill();
    });
    const paint = () => {
      let ox = 0,
        oy = 0;
      if (world.bump > 0) {
        const b = Math.sin(world.bump * Math.PI) * c * 0.28;
        ox = world.bumpDir[0] * b;
        oy = world.bumpDir[1] * b;
        world.bump = Math.max(0, world.bump - 0.07);
      }
      if (world.jump > 0) {
        oy -= Math.abs(Math.sin(world.jump * Math.PI * 3)) * c * 0.22;
        world.jump = Math.max(0, world.jump - 0.012);
      }
      if (world.sad > 0) world.sad = Math.max(0, world.sad - 0.006);
      drawRobot(
        world.prevX * c + c / 2 + ox,
        world.prevY * c + c / 2 + oy,
        c * (mode() === "draw" ? 0.86 : relative() ? 0.74 : 0.9),
        t,
      );
    };
    if (world.bots) {
      const keep = world.activeBot;
      world.bots.forEach((_, i) => {
        if (i === keep) return;
        activateBot(i);
        world.prevX += (world.x - world.prevX) * k;
        world.prevY += (world.y - world.prevY) * k;
        paint();
      });
      activateBot(keep);
    }
    paint();
  }

  return { size, draw };
}
