import { WCOL, rocketImg, starPath } from "../art.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, ms));

export function skyFx() {
  let glint = null,
    nextGlint = 0,
    shoot = null,
    nextShoot = 0;
  return (ctx, w, h, t, pick) => {
    if (!nextGlint) nextGlint = t + 1500 + Math.random() * 2500;
    if (t > nextGlint) {
      const p = pick();
      if (p) glint = { x: p[0], y: p[1], t0: t };
      nextGlint = t + 2500 + Math.random() * 3500;
    }
    if (glint) {
      const u = (t - glint.t0) / 1400;
      if (u > 1) glint = null;
      else {
        const a = Math.sin(u * Math.PI),
          L = 4 + 9 * a;
        ctx.save();
        ctx.globalAlpha = a * 0.85;
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(glint.x - L, glint.y);
        ctx.lineTo(glint.x + L, glint.y);
        ctx.moveTo(glint.x, glint.y - L);
        ctx.lineTo(glint.x, glint.y + L);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(glint.x, glint.y, 1.2 + 1.4 * a, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    if (!nextShoot) nextShoot = t + 8000 + Math.random() * 8000;
    if (t > nextShoot) {
      shoot = {
        x: w * (0.35 + Math.random() * 0.6),
        y: h * Math.random() * 0.3,
        t0: t,
        dx: -(0.55 + Math.random() * 0.3),
        dy: 0.32,
      };
      nextShoot = t + 40000 + Math.random() * 30000;
    }
    if (shoot) {
      const u = (t - shoot.t0) / 900;
      if (u > 1) shoot = null;
      else {
        const d = Math.min(w, h) * 0.55,
          x = shoot.x + shoot.dx * d * u,
          y = shoot.y + shoot.dy * d * u,
          a = Math.sin(u * Math.PI),
          tl = Math.min(130, w * 0.2);
        const g = ctx.createLinearGradient(x, y, x - shoot.dx * tl, y - shoot.dy * tl);
        g.addColorStop(0, `rgba(255,255,255,${a * 0.9})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.save();
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - shoot.dx * tl, y - shoot.dy * tl);
        ctx.stroke();
        ctx.restore();
      }
    }
  };
}
export function starfield(cv, fill, visible = () => true) {
  const fx = skyFx(),
    handle = {};
  const ctx = cv.getContext("2d");
  let w = 0,
    h = 0,
    dpr = 1;
  const st = [...Array(180)].map(() => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.3 + 0.3,
    t: Math.random() * 6,
  }));
  (function loop(t) {
    if (!cv.isConnected || handle.stopped) return;
    if (cv.clientWidth !== w || cv.clientHeight !== h) {
      dpr = devicePixelRatio || 1;
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
    }
    if (visible()) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(0, 0, w, h);
      } else ctx.clearRect(0, 0, w, h);
      for (const s of st) {
        ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.45 * Math.abs(Math.sin(t / 1400 + s.t))})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      fx(ctx, w, h, t, () => {
        const s = st[Math.floor(Math.random() * st.length)];
        return [s.x * w, s.y * h];
      });
    }
    requestAnimationFrame(loop);
  })(0);
  return handle;
}

let ROUTE = null;
function route(data) {
  if (ROUTE) return ROUTE;
  const N = data.count;
  const SP = 270,
    GAP = 1200,
    PZ = [];
  for (let k = 0; k < N; k++) PZ[k] = k * SP + (data.missions[k].planet - 1) * GAP;
  const fx = z => Math.sin(z / 650) * 230 + Math.sin(z / 1700 + 1) * 100,
    fy = z => Math.cos(z / 700) * 50;
  const PX = PZ.map(fx),
    PY = PZ.map(fy);
  const P = s => {
    s = clamp(s, 0, N - 1);
    const k = Math.min(N - 2, Math.floor(s)),
      z = PZ[k] + (PZ[k + 1] - PZ[k]) * (s - k);
    return { x: fx(z), y: fy(z), z };
  };
  const LSTEP = 0.02,
    LEN = [0];
  for (let i = 1, a = P(0); i * LSTEP <= N - 1 + 1e-9; i++) {
    const b = P(i * LSTEP);
    LEN.push(LEN[i - 1] + Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z));
    a = b;
  }
  const TOTAL = LEN[LEN.length - 1];
  const sToD = s => {
    const u = clamp(s, 0, N - 1) / LSTEP,
      i = Math.min(LEN.length - 2, Math.floor(u));
    return LEN[i] + (LEN[i + 1] - LEN[i]) * (u - i);
  };
  const dToS = d => {
    d = clamp(d, 0, TOTAL);
    let lo = 0,
      hi = LEN.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (LEN[m] <= d) lo = m;
      else hi = m;
    }
    return (lo + (LEN[hi] > LEN[lo] ? (d - LEN[lo]) / (LEN[hi] - LEN[lo]) : 0)) * LSTEP;
  };
  return (ROUTE = {
    PX,
    PY,
    PZ,
    P,
    TOTAL,
    AVG: TOTAL / (N - 1),
    sToD,
    dToS,
    START_Z: PZ[0] - 0.2 * (SP + GAP),
  });
}
export function space(cv, data, o = {}) {
  const N = data.count,
    ctx = cv.getContext("2d"),
    WS = data.worlds();
  const { PX, PY, PZ, P, TOTAL, AVG, sToD, dToS, START_Z } = route(data);
  const planets = WS.map((x, j) => {
    const a = x.idx[0],
      b = x.idx[x.idx.length - 1],
      side = j % 2 ? 1 : -1;
    return {
      w: x.w,
      name: x.name,
      x: side * (880 + (j % 3) * 80),
      y: -500 + (j % 2) * 110,
      z: PZ[a] + (PZ[b] - PZ[a]) * 0.6 + 700,
      R: 300 + x.idx.length * 12,
      ring: j % 2 === 0,
      open: data.unlocked(a),
    };
  });
  const gates = WS.map(x => {
    const a = x.idx[0],
      p = a > 0 ? P(a - 0.2) : { x: PX[0], y: PY[0], z: START_Z };
    return { w: x.w, name: x.name, x: p.x, y: p.y - 20, z: p.z, open: data.unlocked(a) };
  });
  const stars = [...Array(500)].map(() => ({
    x: (Math.random() * 2 - 1) * 3200,
    y: (Math.random() * 2 - 1) * 2000 - 300,
    z: Math.random() * 7000,
  }));
  const progressS = (() => {
    let s = 0;
    for (let k = 0; k < N; k++) if (data.starsOf(k) > 0) s = k + 1;
    return s;
  })();
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)),
    fx = skyFx();
  let tint = rgb(WCOL[data.missions[clamp(Math.round(o.s ?? data.current()), 0, N - 1)].planet][1]);
  const S = {
    vel: 0,
    dragging: false,
    prevHits: [],
    rs: clamp(o.s ?? data.current(), 0, N - 1),
    camT: 0,
    flight: null,
    busy: false,
    shake: {},
    pulse: {},
    hits: [],
    onWorld: null,
    labels: o.labels !== false,
  };
  S.camT = S.rs;
  let cam = S.rs,
    speed = 0,
    ang = 0,
    lastW = 0,
    lastT = 0,
    w = 0,
    h = 0,
    dpr = 1,
    F = 1,
    HY = 0,
    C = { x: 0, y: 0, z: 0 };
  const OX = 95,
    OY = -90;
  const fit = () => {
    dpr = devicePixelRatio || 1;
    w = cv.clientWidth;
    h = cv.clientHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    if (o.fw) {
      F = Math.max(w * o.fw, h * 2.2);
      HY = h * (o.hy || 0.2);
    } else if (h > w * 1.2) {
      F = w * 1.5;
      HY = h * 0.3;
    } else {
      F = Math.min(w, h * 1.3) * 0.9;
      HY = h * (o.hy || 0.2);
    }
  };
  const setCam = () => {
    const p = P(cam),
      e = o.zoomStart ? 1 - clamp(cam / 3, 0, 1) : 0,
      u = e * e * (3 - 2 * e);
    C = {
      x: p.x * 0.65 + (o.sway ? Math.sin(lastT / 3000) * 60 : 0),
      y: (o.camY || -430) + u * 200,
      z: p.z - (o.back || 900) - u * 600,
    };
  };
  const proj = (x, y, z) => {
    const dz = z - C.z;
    if (dz < 30) return null;
    return { x: w / 2 + ((x - C.x) * F) / dz, y: HY + ((y - C.y) * F) / dz, k: F / dz, dz };
  };
  const fog = dz => clamp(1 - (dz - 2600) / 2600, 0, 1);
  function sphere(x, y, R, c0, c1, c2, a) {
    ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R);
    g.addColorStop(0, c0);
    g.addColorStop(0.5, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  function starShape(x, y, s, on, a) {
    ctx.save();
    ctx.translate(x - s / 2, y - s / 2);
    ctx.scale(s / 24, s / 24);
    ctx.globalAlpha = a;
    const p = new Path2D(starPath);
    ctx.fillStyle = on ? "#ffc93c" : "rgba(255,255,255,.12)";
    ctx.fill(p);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = on ? "#1d2b3a" : "rgba(255,255,255,.4)";
    ctx.stroke(p);
    ctx.restore();
  }
  function plate(txt, cx, top, fs, open) {
    ctx.font = `700 ${fs}px ui-monospace,"SF Mono",Menlo,monospace`;
    ctx.textAlign = "center";
    const tw = ctx.measureText(txt).width + fs * 1.8,
      x0 = cx - tw / 2,
      hh = fs * 2.1,
      st = Math.max(3, fs * 0.35);
    ctx.fillStyle = "#0d1117";
    ctx.beginPath();
    ctx.roundRect(x0, top + st * 0.7, tw, hh, fs * 0.3);
    ctx.fill();
    ctx.fillStyle = "#2b3440";
    ctx.strokeStyle = "#0d1117";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x0, top, tw, hh, fs * 0.3);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 + 1, top + 1, tw - 2, st);
    ctx.clip();
    for (let xx = x0 - st * 2; xx < x0 + tw; xx += st * 2) {
      ctx.fillStyle = open ? "#ff7a1a" : "#6b7684";
      ctx.beginPath();
      ctx.moveTo(xx, top + st + 1);
      ctx.lineTo(xx + st, top);
      ctx.lineTo(xx + st * 2, top);
      ctx.lineTo(xx + st, top + st + 1);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = "#eef1f5";
    ctx.fillText(txt, cx, top + st + (hh - st) * 0.66);
  }
  function frame(t) {
    if (!cv.isConnected || S.stopped) return;
    const dt = lastT ? Math.min(50, t - lastT) : 16;
    lastT = t;
    if (cv.clientWidth !== w || cv.clientHeight !== h) fit();
    if (o.auto) {
      S.camT = dToS(sToD(S.camT) + (o.auto * AVG * dt) / 1000);
      if (S.camT > N - 1.5) {
        S.camT = 0;
        cam = 0;
      }
    }
    speed = 0;
    if (S.flight) {
      const f = S.flight,
        u = clamp((t - f.t0) / f.dur, 0, 1),
        e = (1 - Math.cos(Math.PI * u)) / 2;
      speed = ((Math.abs(f.d1 - f.d0) / f.dur) * 1000 * Math.sin(Math.PI * u) * Math.PI) / 2;
      S.rs = u >= 1 ? f.to : dToS(f.d0 + (f.d1 - f.d0) * e);
      S.camT = S.rs;
      cam = dToS(sToD(S.rs) + f.c0 * Math.exp(-(t - f.t0) / 250));
      if (u >= 1) {
        S.flight = null;
        f.done();
      }
    } else {
      if (S.vel) {
        S.camT = dToS(sToD(S.camT) + S.vel * dt);
        S.vel *= Math.exp(-dt / 325);
        if (Math.abs(S.vel) < 0.02 || S.camT <= 0 || S.camT >= N - 1) S.vel = 0;
      }
      const cd = sToD(cam);
      cam = dToS(cd + (sToD(S.camT) - cd) * (o.auto ? 1 : 1 - Math.exp(-dt / (S.dragging ? 35 : 130))));
    }
    if (o.auto) S.rs = dToS(sToD(cam) + 0.7 * AVG);
    setCam();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bgG = ctx.createLinearGradient(0, 0, 0, h);
    bgG.addColorStop(0, "#050820");
    bgG.addColorStop(0.5, "#0d1440");
    bgG.addColorStop(1, "#1a1550");
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, w, h);
    const tw = rgb(WCOL[data.missions[clamp(Math.round(cam), 0, N - 1)].planet][1]);
    tint = tint.map((v, i) => v + (tw[i] - v) * 0.03);
    const tc = tint.map(Math.round).join(",");
    const nx = w * 0.7 - C.x * 0.05,
      neb = ctx.createRadialGradient(nx, HY, 0, nx, HY, w * 0.6);
    neb.addColorStop(0, `rgba(${tc},.26)`);
    neb.addColorStop(1, `rgba(${tc},0)`);
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, w, h);
    const wash = ctx.createRadialGradient(w * 0.25, h, 0, w * 0.25, h, Math.max(w, h) * 0.7);
    wash.addColorStop(0, `rgba(${tc},.2)`);
    wash.addColorStop(1, `rgba(${tc},0)`);
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);
    const seen = [];
    for (const s of stars) {
      const zr = ((((s.z - C.z) % 7000) + 7000) % 7000) + 40,
        k = F / zr,
        sx = w / 2 + (s.x - C.x * 0.3) * k,
        sy = HY + (s.y - C.y) * k;
      if (sx < -5 || sx > w + 5 || sy < -5 || sy > h + 5) continue;
      ctx.fillStyle = `rgba(255,255,255,${clamp(1 - zr / 7000, 0, 1) * 0.9})`;
      ctx.fillRect(sx, sy, Math.max(1, k * 3.2), Math.max(1, k * 3.2));
      if (sy < HY * 1.6) seen.push([sx, sy]);
    }
    fx(ctx, w, h, t, () => seen[Math.floor(Math.random() * seen.length)]);
    const items = [];
    planets.forEach(p => {
      const q = proj(p.x, p.y, p.z);
      if (q)
        items.push({
          dz: q.dz,
          draw: () => {
            const R = p.R * q.k,
              a = fog(q.dz) * (p.open ? 1 : 0.45);
            if (R < 2) return;
            const c = WCOL[p.w];
            ctx.globalAlpha = a * 0.35;
            const gl = ctx.createRadialGradient(q.x, q.y, R * 0.8, q.x, q.y, R * 1.6);
            gl.addColorStop(0, c[1]);
            gl.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = gl;
            ctx.beginPath();
            ctx.arc(q.x, q.y, R * 1.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            if (p.ring) {
              ctx.globalAlpha = a;
              ctx.strokeStyle = c[0];
              ctx.lineWidth = Math.max(1, R * 0.08);
              ctx.beginPath();
              ctx.ellipse(q.x, q.y, R * 1.7, R * 0.38, -0.25, Math.PI, Math.PI * 2);
              ctx.stroke();
              ctx.globalAlpha = 1;
            }
            sphere(q.x, q.y, R, c[0], c[1], c[2], a);
            ctx.globalAlpha = a * 0.5;
            ctx.fillStyle = c[2];
            [
              [0.3, 0.2, 0.18],
              [-0.35, 0.35, 0.12],
              [0.1, -0.45, 0.1],
            ].forEach(([dx, dy, rr]) => {
              ctx.beginPath();
              ctx.arc(q.x + dx * R, q.y + dy * R, rr * R, 0, Math.PI * 2);
              ctx.fill();
            });
            ctx.globalAlpha = 1;
            if (p.ring) {
              ctx.globalAlpha = a;
              ctx.strokeStyle = c[0];
              ctx.lineWidth = Math.max(1, R * 0.08);
              ctx.beginPath();
              ctx.ellipse(q.x, q.y, R * 1.7, R * 0.38, -0.25, 0, Math.PI);
              ctx.stroke();
              ctx.globalAlpha = 1;
            }
            if (R > 26 && S.labels) {
              ctx.globalAlpha = a;
              ctx.fillStyle = "#fff";
              ctx.font = `800 ${clamp(R * 0.2, 12, 34)}px "Baloo 2",system-ui`;
              ctx.textAlign = "center";
              ctx.fillText(p.name, q.x, q.y + R + clamp(R * 0.3, 14, 40));
              ctx.globalAlpha = 1;
            }
          },
        });
    });
    gates.forEach(g => {
      const q = proj(g.x, g.y, g.z);
      if (!q) return;
      items.push({
        dz: q.dz,
        draw: () => {
          const R = 230 * q.k,
            a = fog(q.dz) * clamp((q.dz - 300) / 700, 0, 1);
          if (R < 3 || a <= 0) return;
          ctx.globalAlpha = a;
          ctx.lineWidth = Math.max(2, R * 0.08);
          ctx.strokeStyle = g.open ? WCOL[g.w][1] : "#3a4466";
          ctx.beginPath();
          ctx.arc(q.x, q.y, R, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = Math.max(1, R * 0.02);
          ctx.strokeStyle = "rgba(255,255,255,.6)";
          ctx.beginPath();
          ctx.arc(q.x, q.y, R * 0.91, 0, Math.PI * 2);
          ctx.stroke();
          for (let k = 0; k < 8; k++) {
            const an = (k * Math.PI) / 4 + lastT / 4000;
            ctx.fillStyle = g.open ? "#ffd84d" : "#6b7684";
            ctx.beginPath();
            ctx.arc(q.x + Math.cos(an) * R, q.y + Math.sin(an) * R, Math.max(1.5, R * 0.035), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        },
      });
      if (S.labels)
        items.push({
          dz: q.dz - 1800,
          draw: () => {
            const R = 230 * q.k,
              fs = clamp(R * 0.11, 10, 22),
              txt = `PLANEET ${g.w} · ${g.name.toUpperCase()}`,
              top = q.y + R + R * 0.12;
            ctx.font = `700 ${fs}px ui-monospace,"SF Mono",Menlo,monospace`;
            const hw = (ctx.measureText(txt).width + fs * 1.8) / 2,
              bot = top + fs * 2.6;
            const blocked = S.prevHits.some(
              hh =>
                hh.dz < q.dz &&
                hh.x + hh.r > q.x - hw &&
                hh.x - hh.r < q.x + hw &&
                hh.y + hh.r * 1.25 > top &&
                hh.y - hh.r < bot,
            );
            g.la = (g.la ?? 0) + ((blocked ? 0 : 1) - (g.la ?? 0)) * 0.15;
            const a = fog(q.dz) * clamp((q.dz - 300) / 700, 0, 1) * g.la;
            if (R <= 34 || a <= 0.02) return;
            ctx.globalAlpha = a;
            plate(txt, q.x, top, fs, g.open);
            ctx.globalAlpha = 1;
          },
        });
    });
    const s0 = Math.max(0, Math.floor(cam) - 1);
    for (let d = sToD(s0); d <= TOTAL; d += 34) {
      const s = dToS(d),
        p = P(s),
        q = proj(p.x, p.y + 20, p.z);
      if (!q) continue;
      const doneSeg = s <= progressS - 1;
      items.push({
        dz: q.dz,
        draw: () => {
          const a = fog(q.dz);
          ctx.globalAlpha = a * (doneSeg ? 0.9 : 0.45);
          ctx.fillStyle = doneSeg ? "#ffd84d" : "#c9d3ff";
          ctx.beginPath();
          ctx.arc(q.x, q.y, Math.max(1, 6 * q.k), 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        },
      });
    }
    S.hits = [];
    const cur = data.current();
    for (let i = Math.max(0, Math.floor(cam) - 2); i < N; i++) {
      const q = proj(PX[i], PY[i], PZ[i]);
      if (!q) continue;
      items.push({
        dz: q.dz,
        draw: () => {
          const open = data.unlocked(i),
            s = data.starsOf(i),
            c = WCOL[data.missions[i].planet],
            a = fog(q.dz);
          if (a <= 0) return;
          let R = 44 * q.k,
            x = q.x,
            y = q.y;
          if (R < 2) return;
          if (S.shake[i] && t - S.shake[i] < 400) x += Math.sin((t - S.shake[i]) / 25) * 8;
          if (S.pulse[i] && t - S.pulse[i] < 600)
            R *= 1 + 0.25 * Math.sin(((t - S.pulse[i]) / 600) * Math.PI);
          if (i === cur && open) {
            ctx.globalAlpha = a * 0.5;
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = Math.max(1, 3 * q.k);
            ctx.beginPath();
            ctx.arc(x, y, R * (1.35 + 0.1 * Math.sin(t / 500)), 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          ctx.globalAlpha = a * 0.6;
          ctx.fillStyle = "rgba(0,0,0,.5)";
          ctx.beginPath();
          ctx.ellipse(x, y + R * 1.05, R * 0.8, R * 0.18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          if (open) sphere(x, y, R, c[0], c[1], c[2], a);
          else sphere(x, y, R, "#5a6390", "#363d63", "#1f2442", a);
          ctx.globalAlpha = a;
          ctx.lineWidth = Math.max(1, 3 * q.k);
          ctx.strokeStyle = "#1d2b3a";
          ctx.beginPath();
          ctx.arc(x, y, R, 0, Math.PI * 2);
          ctx.stroke();
          if (R > 9) {
            ctx.fillStyle = open ? "#fff" : "#8a93bd";
            ctx.font = `800 ${R * 0.9}px "Baloo 2",system-ui`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineWidth = Math.max(1, R * 0.12);
            ctx.strokeStyle = "rgba(29,43,58,.55)";
            ctx.strokeText(i + 1, x, y + R * 0.06);
            ctx.fillText(i + 1, x, y + R * 0.06);
            ctx.textBaseline = "alphabetic";
          }
          if (open && R > 12)
            [0, 1, 2].forEach(k => starShape(x + (k - 1) * R * 0.62, y + R * 1.42, R * 0.55, k < s, a));
          if (!open && R > 12) {
            ctx.fillStyle = "#8a93bd";
            ctx.beginPath();
            ctx.roundRect(x - R * 0.22, y + R * 1.15, R * 0.44, R * 0.34, R * 0.06);
            ctx.fill();
            ctx.strokeStyle = "#8a93bd";
            ctx.lineWidth = R * 0.07;
            ctx.beginPath();
            ctx.arc(x, y + R * 1.15, R * 0.14, Math.PI, 0);
            ctx.stroke();
          }
          if (S.labels && R > 14 && q.dz < 1800 && open) {
            ctx.font = `700 ${clamp(R * 0.32, 10, 16)}px Nunito,system-ui`;
            ctx.fillStyle = `rgba(255,255,255,${a * 0.85})`;
            ctx.fillText(data.missions[i].name, x, y - R * 1.3);
          }
          ctx.globalAlpha = 1;
          S.hits.push({ i, x, y, r: Math.max(R * 1.3, 22), dz: q.dz });
        },
      });
    }
    const moving = !!S.flight || !!o.auto,
      dir = S.flight ? Math.sign(S.flight.to - S.flight.from) || 1 : 1;
    const rp = P(S.rs),
      rq = proj(rp.x + OX, rp.y + OY, rp.z);
    if (rq)
      items.push({
        dz: rq.dz - 1,
        draw: () => {
          const ah = P(dToS(sToD(S.rs) + (40 + speed * 0.12) * dir)),
            aq = proj(ah.x + OX, ah.y + OY, ah.z);
          let ta = aq ? Math.atan2(aq.y - rq.y, aq.x - rq.x) + Math.PI / 2 : 0;
          if (!moving) ta = 0;
          let d = ta - ang;
          while (d > Math.PI) d -= 2 * Math.PI;
          while (d < -Math.PI) d += 2 * Math.PI;
          ang += d * (1 - Math.exp(-dt / 160));
          const H2 = 120 * rq.k,
            W2 = (H2 * 80) / 150;
          ctx.save();
          ctx.translate(rq.x, rq.y + (moving ? 0 : Math.sin(t / 400) * 4));
          ctx.rotate(ang);
          if (moving) {
            const glow = ctx.createRadialGradient(0, H2 * 0.52, 0, 0, H2 * 0.52, H2 * 0.32);
            glow.addColorStop(0, "rgba(255,201,60,.55)");
            glow.addColorStop(1, "rgba(255,107,87,0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(0, H2 * 0.52, H2 * 0.32, 0, Math.PI * 2);
            ctx.fill();
            for (let k = 0; k < 5; k++) {
              const fl = Math.sin(t / 60 + k * 1.7);
              ctx.globalAlpha = 0.55 - k * 0.1;
              ctx.fillStyle = k % 2 ? "#ff6b57" : "#ffc93c";
              ctx.beginPath();
              ctx.arc(
                fl * H2 * 0.012,
                H2 * (0.5 + 0.09 * k) + fl * H2 * 0.01,
                Math.max(1, H2 * (0.075 - 0.011 * k)),
                0,
                Math.PI * 2,
              );
              ctx.fill();
            }
            ctx.globalAlpha = 1;
          }
          if (rocketImg.complete) ctx.drawImage(rocketImg, -W2 / 2, -H2 / 2, W2, H2);
          ctx.restore();
        },
      });
    items.sort((a, b) => b.dz - a.dz).forEach(it => it.draw());
    S.prevHits = S.hits;
    const lw = data.missions[clamp(Math.round(cam), 0, N - 1)].planet;
    if (lw !== lastW) {
      lastW = lw;
      S.onWorld && S.onWorld(lw);
    }
    requestAnimationFrame(frame);
  }
  S.fly = (to, done) => {
    if (S.busy) return;
    S.busy = true;
    S.vel = 0;
    const from = S.rs,
      d = Math.abs(to - from),
      d0 = sToD(from),
      d1 = sToD(to),
      dist = Math.abs(d1 - d0);
    const dur = d < 0.01 ? 300 : clamp(400 + Math.sqrt(dist) * 45, 900, 4200);
    for (let k = 0; k < Math.min(12, 2 + d * 2); k++)
      data.beep(110 + k * 25, 0.14, "sawtooth", 0.018, k * 0.11);
    S.flight = {
      from,
      to,
      d0,
      d1,
      c0: sToD(cam) - d0,
      t0: performance.now(),
      dur,
      done: async () => {
        S.pulse[to] = performance.now();
        data.beep(660, 0.12, "sine", 0.06);
        data.beep(990, 0.18, "sine", 0.05, 0.1);
        await sleep(550);
        S.busy = false;
        done && done();
      },
    };
  };
  S.toD = sToD;
  S.fromD = dToS;
  S.hitAt = (mx, my) =>
    S.hits.filter(hh => Math.hypot(hh.x - mx, hh.y - my) < hh.r).sort((a, b) => a.dz - b.dz)[0];
  fit();
  setCam();
  requestAnimationFrame(frame);
  return S;
}
