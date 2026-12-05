// Mars kit: landscape, planets, helmet, lungs, beaker, thermometer, plane, chamber, sun, dust.
import { ctx, C, W, H, clamp, lerp, rnd, TAU, rr, circle, ell, line, fillAll, bigText } from './lib.js';
export const M = { sky: '#E3B07A', skyHi: '#EFC995', ground: '#C1532F', groundDark: '#9E3F22', hill: '#B4613C', hill2: '#A34E2E', rock: '#7E3519', mars: '#D2603A', marsDark: '#A8452A', earth: '#3A7BD5', land: '#5BAE6A', steel: '#C9D3DC', steelDark: '#8E9AA6' };
export function marsBg(t, hatch = false) {
  fillAll(M.sky);
  ctx.fillStyle = M.skyHi; ctx.fillRect(-300, -300, W + 600, 500);
  circle(1620, 170, 46, '#F6E6C8'); ctx.globalAlpha = 0.25; circle(1620, 170, 90, '#F6E6C8'); ctx.globalAlpha = 1;
  const hills = (y, amp, col, f, ph) => { ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, y - amp * Math.abs(Math.sin(x * f + ph)) - amp * 0.4 * Math.sin(x * f * 2.7 + ph)); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  hills(640, 90, M.hill, 0.0021, 0.5); hills(720, 50, M.hill2, 0.004, 2);
  ctx.fillStyle = M.ground; ctx.fillRect(-300, 780, W + 600, 600);
  for (let i = 0; i < 18; i++) { const x = rnd(i) * (W + 200) - 100, y = 800 + rnd(i + 9) * 260; ell(x, y, 20 + rnd(i + 3) * 40, 10 + rnd(i + 4) * 14, i % 3 ? M.groundDark : M.rock); }
  // drifting dust
  ctx.globalAlpha = 0.25; for (let i = 0; i < 12; i++) { const x = ((rnd(i + 20) * W + t * 40 * (1 + rnd(i))) % (W + 200)) - 100; circle(x, 300 + rnd(i + 30) * 450, 3 + rnd(i) * 4, '#F6E6C8'); } ctx.globalAlpha = 1;
  if (hatch) lander(260, 520);
}
export function lander(x, y) {
  ctx.save(); ctx.translate(x, y);
  line([[-150, 300], [-90, 120]], M.steelDark, 18); line([[150, 300], [90, 120]], M.steelDark, 18);
  rr(-170, -160, 340, 300, 40); ctx.fillStyle = M.steel; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = M.steelDark; ctx.stroke();
  rr(-80, -100, 160, 230, 24); ctx.fillStyle = C.navy; ctx.fill();
  ctx.restore();
}
export function helmet(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha = 0.22; circle(0, -350, 190, C.cyan); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(0, -350, 190, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = C.white; ctx.stroke();
  ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(0, -350, 150, -2.6, -1.9); ctx.lineWidth = 18; ctx.strokeStyle = C.white; ctx.stroke(); ctx.globalAlpha = 1;
  rr(-150, -190, 300, 50, 25); ctx.fillStyle = M.steelDark; ctx.fill();
  ctx.restore();
}
export function lungs(x, y, s, fill = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, -170], [0, -60]], C.cyan, 22); line([[0, -60], [-60, -10]], C.cyan, 16); line([[0, -60], [60, -10]], C.cyan, 16);
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.scale(sd, 1);
    const k = 0.75 + 0.25 * fill;
    ctx.beginPath(); ctx.moveTo(30, -120); ctx.bezierCurveTo(150 * k, -150, 190 * k, 60, 170 * k, 160); ctx.bezierCurveTo(120 * k, 190, 40, 170, 30, 120); ctx.closePath();
    ctx.fillStyle = C.pink; ctx.globalAlpha = 0.5 + 0.5 * fill; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 8; ctx.strokeStyle = C.pinkDark; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
export function beaker(x, y, s, boil, t, temp) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-150, -200, 300, 380, 30); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-138, -80, 276, 248, 22); ctx.fillStyle = C.cyan; ctx.fill();
  for (let i = 0; i < 14 * boil; i++) { const ph = (t * (0.8 + rnd(i)) + rnd(i + 5)) % 1; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(-110 + rnd(i + 2) * 220, lerp(150, -70, ph), 8 + rnd(i) * 12 * ph, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = C.white; ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (boil > 0.5) for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = (1 - ph) * 0.7; ctx.beginPath(); ctx.moveTo(-60 + i * 60, -110 - ph * 160); ctx.quadraticCurveTo(-30 + i * 60, -150 - ph * 160, -60 + i * 60, -190 - ph * 160); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = C.white; ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.restore();
}
export function thermometer(x, y, s, frac, col = C.red) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-50, -330, 100, 520, 50); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 230, 90, C.ink); circle(0, 230, 76, col);
  const top = lerp(170, -300, clamp(frac)); rr(-26, top, 52, 230 - top, 26); ctx.fillStyle = col; ctx.fill();
  for (let i = 0; i < 8; i++) line([[50, -280 + i * 60], [80, -280 + i * 60]], C.ink, 8);
  ctx.restore();
}
export function marsPlanet(x, y, r, t = 0) {
  circle(x, y, r, M.mars);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  for (let i = 0; i < 6; i++) ell(x + (rnd(i) - 0.5) * r * 1.6 + Math.sin(t * 0.2) * 6, y + (rnd(i + 3) - 0.5) * r * 1.4, r * (0.15 + rnd(i + 6) * 0.2), r * 0.08, M.marsDark, rnd(i) * 0.5);
  ell(x, y - r * 0.92, r * 0.4, r * 0.12, '#F6E6C8');
  ctx.globalAlpha = 0.25; circle(x + r * 0.35, y + r * 0.35, r, '#000'); ctx.globalAlpha = 1;
  ctx.restore();
}
export function earth(x, y, r) {
  circle(x, y, r, M.earth);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ell(x - r * 0.3, y - r * 0.2, r * 0.35, r * 0.5, M.land, 0.4); ell(x + r * 0.4, y + r * 0.3, r * 0.3, r * 0.25, M.land, -0.3); ell(x + r * 0.2, y - r * 0.55, r * 0.25, r * 0.12, C.white);
  ctx.globalAlpha = 0.25; circle(x + r * 0.35, y + r * 0.35, r, '#000'); ctx.globalAlpha = 1;
  ctx.restore();
}
export function stars(t) { fillAll(C.navy); for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t + i)); circle(rnd(i) * W, rnd(i + 99) * H, 2 + rnd(i + 7) * 3, C.white); } ctx.globalAlpha = 1; }
export function plane(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-160, -26, 320, 52, 26); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-90, 110); ctx.lineTo(-40, 110); ctx.lineTo(60, 0); ctx.closePath(); ctx.fillStyle = C.shirt; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-130, -20); ctx.lineTo(-170, -90); ctx.lineTo(-130, -90); ctx.lineTo(-90, -20); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) circle(-60 + i * 40, -4, 7, C.cyan);
  ctx.restore();
}
