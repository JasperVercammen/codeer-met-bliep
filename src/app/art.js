export const WCOL = {
  1: ["#bfe9c4", "#2bb673", "#14663f"],
  2: ["#ffd6ec", "#e84fa0", "#8a1f59"],
  3: ["#e3d6ff", "#8b5cf6", "#4a2a99"],
  4: ["#ffe7b0", "#ff9f1c", "#a35a00"],
  5: ["#c6f4ee", "#14b8a6", "#0b5c54"],
  6: ["#d9ecff", "#3d7bff", "#1a3f99"],
  7: ["#ffd9cf", "#ff6b57", "#9a2b1c"],
  8: ["#d6dcff", "#5560e8", "#262c8a"],
  9: ["#eedcc6", "#b07a45", "#5e3b1c"],
  10: ["#e5f6c6", "#8cc63f", "#466b14"],
};
export const starPath = "M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.3 3.6 1.5-7.1L1.8 9.2 9 8.4z";
export const starSVG = on =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${starPath}" fill="${on ? "#ffc93c" : "none"}" stroke="${on ? "#1d2b3a" : "rgba(255,255,255,.35)"}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const rocketSVG = `<svg viewBox="0 0 80 150" xmlns="http://www.w3.org/2000/svg"><path d="M28 112 Q40 150 52 112 Z" fill="#ffc93c"/><path d="M33 112 Q40 138 47 112 Z" fill="#ff6b57"/><path d="M14 92 L4 118 L22 108 Z" fill="#ff6b57" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M66 92 L76 118 L58 108 Z" fill="#ff6b57" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M40 4 C64 26 66 70 60 112 H20 C14 70 16 26 40 4 Z" fill="#f2f5f7" stroke="#1d2b3a" stroke-width="3"/><circle cx="40" cy="56" r="17" fill="#173a4a" stroke="#1d2b3a" stroke-width="3"/><circle cx="34" cy="55" r="3" fill="#ffc93c"/><circle cx="46" cy="55" r="3" fill="#ffc93c"/><path d="M35 61q5 3 10 0" stroke="#ffc93c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M27 22 Q40 10 53 22" stroke="#ff6b57" stroke-width="5" fill="none"/></svg>`;
export const rocketImg = new Image();
rocketImg.src = "data:image/svg+xml," + encodeURIComponent(rocketSVG);
export const penIcon = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 50l4-14 26-26 10 10-26 26z" fill="#ffc93c" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M44 10l10 10 4-4-10-10z" fill="#e84fa0" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M8 58c10-4 20 2 30-2" stroke="#7cd8ff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
export const homeIcon = `<svg viewBox="0 0 64 64" aria-hidden="true" width="40"><rect x="14" y="6" width="36" height="52" rx="7" fill="#2b3440" stroke="#eef1f5" stroke-width="3"/><rect x="20" y="14" width="24" height="30" rx="3" fill="#0b1030"/><circle cx="32" cy="51" r="3" fill="#eef1f5"/><path d="M32 20v16M25 29l7 7 7-7" stroke="#ff7a1a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const planetCSS = w =>
  `background:radial-gradient(circle at 32% 28%,${WCOL[w][0]},${WCOL[w][1]} 45%,${WCOL[w][2]})`;
export function robotSVG(r) {
  const ant = r.extra === "duo" ? [18, 38] : [28];
  return `<svg class="bliep" viewBox="0 0 56 60" aria-hidden="true">${ant.map(x => `<line x1="${x}" y1="7" x2="${x}" y2="16" stroke="#1d2b3a" stroke-width="3"/><circle cx="${x}" cy="6" r="4.5" fill="${r.ball}" stroke="#1d2b3a" stroke-width="2"/>`).join("")}${r.extra === "ears" ? `<rect x="2" y="24" width="7" height="16" rx="3" fill="${r.ball}" stroke="#1d2b3a" stroke-width="2"/><rect x="47" y="24" width="7" height="16" rx="3" fill="${r.ball}" stroke="#1d2b3a" stroke-width="2"/>` : ""}<rect x="10" y="48" width="12" height="7" rx="2" fill="#1d2b3a"/><rect x="34" y="48" width="12" height="7" rx="2" fill="#1d2b3a"/><rect x="7" y="16" width="42" height="34" rx="10" fill="${r.body}" stroke="#1d2b3a" stroke-width="3"/><rect x="13" y="22" width="30" height="18" rx="6" fill="#173a4a"/><g class="eyes" style="--bl:${(3.4 + Math.random() * 1.6).toFixed(2)}s;--bd:-${(Math.random() * 5).toFixed(2)}s"><circle cx="22" cy="30" r="3.6" fill="${r.eyes}"/><circle cx="34" cy="30" r="3.6" fill="${r.eyes}"/></g><path d="M24 35.5q4 3 8 0" stroke="${r.eyes}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}
