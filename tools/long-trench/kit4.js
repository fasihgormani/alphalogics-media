// Ocean kit: water by depth, glass bubble, gauge, sea creatures, vessels, props.
import { ctx, C, W, H, clamp, lerp, rnd, TAU, rr, circle, ell, line, fillAll, bigText, eo, seg } from './lib.js';
import * as K from './kit.js';
export const O = { sea0: '#3FA9D6', sea1: '#1F78B4', sea2: '#14467E', sea3: '#0C2A52', sea4: '#081B38', sea5: '#050F22', rock: '#1B2433', rockHi: '#2A3547', ooze: '#C9C0A8', oozeDark: '#A89F86', glow: '#7CF5FF', glass: 'rgba(191,227,242,0.18)', steel: '#C9D3DC', steelDark: '#8E9AA6', sand: '#E7D7A8', ship: '#5A3A2A', green: '#8BD450' };
const STOPS = [[0, '#3FA9D6'], [60, '#2A8CC6'], [200, '#1F6AA8'], [600, '#14467E'], [1000, '#0C2A52'], [4000, '#081B38'], [11000, '#050F22']];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function seaCol(m) {
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [a, ca] = STOPS[i], [b, cb] = STOPS[i + 1];
    if (m <= b) { const k = clamp((m - a) / (b - a)), A = hex(ca), B = hex(cb); return `rgb(${A.map((v, j) => Math.round(lerp(v, B[j], k))).join(',')})`; }
  }
  return STOPS[STOPS.length - 1][1];
}
/** underwater backdrop for depth m; particles drift upward (we are sinking) */
export function water(m, t, sink = 1) {
  const top = seaCol(Math.max(0, m - 150)), bot = seaCol(m + 300);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  if (m < 400) { // light rays
    const a = 0.16 * (1 - m / 400);
    ctx.globalAlpha = a; ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 6; i++) { const x = 200 + i * 320 + Math.sin(t * 0.5 + i) * 40; ctx.beginPath(); ctx.moveTo(x - 50, -300); ctx.lineTo(x + 50, -300); ctx.lineTo(x + 260, H + 300); ctx.lineTo(x + 120, H + 300); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  const n = m < 200 ? 30 : 55;
  for (let i = 0; i < n; i++) {
    const y = ((rnd(i + 3) * (H + 200) - t * 70 * sink * (0.6 + rnd(i))) % (H + 200) + H + 200) % (H + 200) - 100;
    ctx.globalAlpha = m < 200 ? 0.35 : 0.5; circle(rnd(i) * W + Math.sin(t + i) * 10, y, 2 + rnd(i + 9) * 4, m < 1000 ? '#DDF4FF' : '#AFC3D6');
  }
  ctx.globalAlpha = 1;
}
export function surface(y, t) { // sky above y, sea below
  fillAll(C.sky); ctx.fillStyle = O.sea0; ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.01 + t * 2) * 10);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = O.sea1; ctx.fillRect(-300, y + 200, W + 600, H);
  circle(1650, 150, 70, C.yellow);
}
export function boat(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-420, -60); ctx.lineTo(420, -60); ctx.lineTo(320, 90); ctx.lineTo(-320, 90); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.red; ctx.fillRect(-380, -10, 760, 26);
  ctx.restore();
}
export function gauge(m, k = 1) {
  const v = Math.round(m * k);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  rr(40, 60, 330, 110, 30); ctx.fillStyle = 'rgba(5,15,34,0.75)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.cyan; ctx.stroke();
  ctx.font = '900 30px Inter'; ctx.fillStyle = C.cyan; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('DEPTH', 70, 92);
  ctx.font = '900 54px Inter'; ctx.fillStyle = C.white; ctx.fillText(v.toLocaleString('en-US') + ' M', 70, 138);
  ctx.restore();
}
export function bubble(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 280, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(191,227,242,0.22)'; ctx.fillRect(-300, -300, 600, 600);
  K.man({ x: 0, y: 40, s: 0.38, eyes: o.eyes || 'n', mouth: o.mouth || 'smile', brow: o.brow || 0, arm: o.arm, armL: o.armL });
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, 280, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
  ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(0, 0, 235, -2.7, -1.9); ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = C.white; ctx.stroke(); ctx.globalAlpha = 1;
  if (o.lamp) { ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 900, 0.15, 1.0); ctx.closePath(); ctx.fillStyle = '#FFF6C8'; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
}
export function fish(x, y, s, col = '#9FD3E8', dir = 1, t = 0, eye = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const w = Math.sin(t * 8) * 0.2;
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-130, -45 + w * 40); ctx.lineTo(-130, 45 + w * 40); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ell(0, 0, 90, 46, col); ell(10, 12, 70, 22, 'rgba(255,255,255,0.25)');
  circle(52, -10, 12 * eye, C.white); circle(55, -10, 7 * eye, C.ink);
  ctx.restore();
}
export function hatchet(x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 8); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-120, -20); ctx.quadraticCurveTo(0, -120, 110, -30); ctx.quadraticCurveTo(80, 130, -60, 90); ctx.closePath(); ctx.fillStyle = '#B8C7D6'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-120, -20); ctx.lineTo(-190, -70); ctx.lineTo(-190, 30); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 7; i++) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3 + i); circle(-70 + i * 26, 70 - Math.abs(i - 3) * 4, 8, O.glow); } ctx.globalAlpha = 1;
  circle(50, -40, 44, C.white); circle(56, -40, 30, C.ink); circle(66, -50, 9, C.white);
  ctx.restore();
}
export function angler(x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.5) * 10); ctx.scale(s, s);
  const lx = 210, ly = -200 + Math.sin(t * 2) * 10;
  ctx.globalAlpha = 0.25; circle(lx, ly, 120 + Math.sin(t * 4) * 10, O.glow); ctx.globalAlpha = 0.45; circle(lx, ly, 60, O.glow); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(20, -120); ctx.quadraticCurveTo(140, -260, lx, ly); ctx.lineWidth = 8; ctx.strokeStyle = '#4A3A3A'; ctx.stroke(); circle(lx, ly, 26, '#E8FFFF');
  ctx.beginPath(); ctx.moveTo(-160, 0); ctx.lineTo(-260, -80); ctx.lineTo(-260, 80); ctx.closePath(); ctx.fillStyle = '#3A2E35'; ctx.fill();
  circle(0, 0, 170, '#3A2E35'); ell(-20, 50, 120, 70, '#4A3C44');
  ctx.beginPath(); ctx.moveTo(60, 40); ctx.quadraticCurveTo(160, 20, 170, -30); ctx.lineTo(175, 110); ctx.quadraticCurveTo(120, 120, 60, 40); ctx.fillStyle = '#120E12'; ctx.fill();
  for (let i = 0; i < 6; i++) { const px = 80 + i * 16; ctx.beginPath(); ctx.moveTo(px, 40 - i * 10); ctx.lineTo(px + 8, 70 - i * 10); ctx.lineTo(px + 14, 36 - i * 10); ctx.fillStyle = C.white; ctx.fill(); }
  circle(60, -60, 22, C.white); circle(64, -60, 12, C.ink);
  ctx.restore();
}
export function jelly(x, y, s, t, col = O.glow) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.3) * 20); ctx.scale(s, s);
  const p = 1 + 0.08 * Math.sin(t * 3);
  ctx.globalAlpha = 0.2; circle(0, 0, 260, col); ctx.globalAlpha = 1;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-90 + i * 30, 30); for (let k = 1; k < 10; k++) ctx.lineTo(-90 + i * 30 + Math.sin(t * 2 + k * 0.7 + i) * 16, 30 + k * 34); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.globalAlpha = 0.8; ctx.stroke(); }
  ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(0, 0, 130 * p, 110 / p, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.globalAlpha = 1; ell(0, -40, 60, 30, 'rgba(255,255,255,0.5)');
  ctx.restore();
}
export function shrimp(x, y, s, t, puff = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (puff > 0) for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU, r = puff * (80 + rnd(i + 3) * 240); ctx.globalAlpha = 0.5 * (1 - puff * 0.5); circle(160 + Math.cos(a) * r, Math.sin(a) * r * 0.7, 30 + rnd(i) * 40, O.glow); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 6; i++) { ell(-i * 40, i * i * 3, 50 - i * 4, 40 - i * 4, i % 2 ? '#E0524A' : '#F06A5A', 0.1 * i); }
  ctx.beginPath(); ctx.moveTo(-230, 70); ctx.lineTo(-300, 30); ctx.lineTo(-290, 120); ctx.closePath(); ctx.fillStyle = '#E0524A'; ctx.fill();
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(40, -20); ctx.quadraticCurveTo(200, -140 - i * 40, 340, -60 - i * 60 + Math.sin(t * 3) * 10); ctx.lineWidth = 5; ctx.strokeStyle = '#F06A5A'; ctx.stroke(); }
  for (let i = 0; i < 5; i++) line([[-140 + i * 36, 30], [-150 + i * 36, 80 + Math.sin(t * 8 + i) * 8]], '#C4423B', 6);
  circle(30, -15, 10, C.ink);
  ctx.restore();
}
export function whale(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = Math.sin(t * 2) * 30;
  ctx.beginPath(); ctx.moveTo(-460, 0); ctx.lineTo(-600, -70 + w); ctx.lineTo(-560, 0); ctx.lineTo(-600, 70 + w); ctx.closePath(); ctx.fillStyle = '#5B6B7E'; ctx.fill();
  rr(-480, -110, 680, 220, 110); ctx.fill(); rr(100, -150, 330, 260, [130, 140, 60, 40]); ctx.fill();
  ctx.beginPath(); ctx.moveTo(220, 110); ctx.lineTo(420, 100); ctx.lineWidth = 12; ctx.strokeStyle = '#3E4A58'; ctx.stroke();
  ell(-80, 60, 300, 40, '#6E7F93');
  ctx.beginPath(); ctx.moveTo(-40, 90); ctx.lineTo(-120, 190); ctx.lineTo(10, 110); ctx.closePath(); ctx.fillStyle = '#4C5A6B'; ctx.fill();
  circle(230, 20, 12, C.ink);
  ctx.restore();
}
export function snail(x, y, s, t) {
  ctx.save(); ctx.translate(x + Math.sin(t) * 20, y + Math.sin(t * 1.4) * 10); ctx.scale(s, s);
  const w = Math.sin(t * 4) * 20;
  ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.moveTo(140, -90); ctx.quadraticCurveTo(-60, -110, -300, -20 + w); ctx.lineTo(-330, 10 + w); ctx.quadraticCurveTo(-60, 120, 140, 90); ctx.closePath(); ctx.fillStyle = '#F2C7CF'; ctx.fill();
  circle(140, 0, 110, '#F6D3D9');
  ctx.globalAlpha = 0.5; ell(40, 10, 80, 40, '#E59AA8'); ell(130, 30, 40, 26, '#D98292'); ctx.globalAlpha = 1;
  circle(185, -30, 14, '#3A2A30'); ell(-100, 60, 90, 20, 'rgba(255,255,255,0.4)', 0.2);
  ctx.restore();
}
export function amphi(x, y, s, t, col = '#E9DCC9') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 7; i++) { const a = 0.25 * Math.sin(i * 0.5); ctx.save(); ctx.translate(-150 + i * 46, -Math.sin(i / 6 * Math.PI) * 50); ctx.rotate(a); rr(-30, -50, 60, 100, 26); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#B9A88F'; ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 6; i++) line([[-120 + i * 46, 30], [-130 + i * 46 + Math.sin(t * 10 + i) * 10, 100]], '#B9A88F', 6);
  line([[160, -30], [260, -110 + Math.sin(t * 3) * 10]], '#B9A88F', 5); line([[160, -20], [280, -60]], '#B9A88F', 5);
  circle(150, -20, 9, C.ink);
  ctx.restore();
}
export function xeno(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 160 + 30 * Math.sin(a * 5) + 14 * Math.sin(a * 11); i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); }
  ctx.closePath(); ctx.fillStyle = '#D9C9A6'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#A8946C'; ctx.stroke();
  for (let i = 0; i < 18; i++) { const a = rnd(i) * TAU, r = rnd(i + 4) * 120; ell(Math.cos(a) * r, Math.sin(a) * r * 0.75, 18, 10, '#B9A57E', a); }
  ctx.restore();
}
export function glowDots(t, n = 30, seed = 0) {
  for (let i = 0; i < n; i++) { const k = 0.5 + 0.5 * Math.sin(t * (1 + rnd(i + seed)) * 2 + i); ctx.globalAlpha = 0.3 + 0.7 * k; circle(rnd(i + seed) * W + Math.sin(t * 0.3 + i) * 20, rnd(i + 50 + seed) * 820 + 40, 4 + 6 * k, i % 4 ? O.glow : '#B8FF9E'); }
  ctx.globalAlpha = 1;
}
export function rockWalls(t, k = 1) {
  ctx.fillStyle = O.rock;
  for (const sd of [-1, 1]) { ctx.beginPath(); const x0 = sd < 0 ? -300 : W + 300; ctx.moveTo(x0, -300); for (let y = -300; y <= H + 300; y += 60) { const x = (sd < 0 ? lerp(-300, 330, k) + 60 * Math.sin(y * 0.02 + sd) : lerp(W + 300, W - 330, k) + 60 * Math.sin(y * 0.017 + 2)); ctx.lineTo(x, y); } ctx.lineTo(x0, H + 300); ctx.closePath(); ctx.fill(); }
}
export function oozeFloor(y, t) {
  ctx.fillStyle = O.ooze; ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, y + 20 * Math.sin(x * 0.006)); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 25; i++) ell(rnd(i) * W, y + 40 + rnd(i + 5) * 200, 30 + rnd(i + 2) * 50, 8, O.oozeDark);
}
export function trieste(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-420, -170, 840, 220, 110); ctx.fillStyle = '#D8DEE4'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = O.steelDark; ctx.stroke();
  ctx.fillStyle = '#B9C3CC'; ctx.fillRect(-80, -230, 160, 70);
  rr(-40, 40, 80, 80, 10); ctx.fillStyle = O.steelDark; ctx.fill();
  circle(0, 200, 110, '#9AA6B2'); ctx.lineWidth = 10; ctx.strokeStyle = '#6E7A86'; ctx.beginPath(); ctx.arc(0, 200, 110, 0, TAU); ctx.stroke();
  circle(60, 210, 22, '#FFE79A');
  bigText('TRIESTE', 0, -60, 64, C.white);
  ctx.restore();
}
export function challenger(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -420, 180, 760, 90); ctx.fillStyle = O.green; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#5C9A2E'; ctx.stroke();
  rr(-110, 200, 220, 120, 30); ctx.fillStyle = '#6FB43C'; ctx.fill();
  for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.6; circle(-60 + i * 40, 340, 10, '#FFF6C8'); } ctx.globalAlpha = 1;
  ctx.restore();
}
export function plasticBag(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = Math.sin(t * 1.2) * 10;
  ctx.beginPath(); ctx.moveTo(-140, -150); ctx.lineTo(-90, -150); ctx.quadraticCurveTo(-60, -60, -30, -150); ctx.lineTo(30, -150); ctx.quadraticCurveTo(60, -60, 90, -150); ctx.lineTo(140, -150);
  ctx.quadraticCurveTo(170 + w, 40, 200, 120); ctx.quadraticCurveTo(0, 160 + w, -200, 120); ctx.quadraticCurveTo(-170 - w, 40, -140, -150); ctx.closePath();
  ctx.fillStyle = 'rgba(245,245,240,0.88)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#C9C9C0'; ctx.stroke();
  for (let i = 0; i < 4; i++) line([[-120 + i * 70, -40], [-100 + i * 60 + w, 100]], 'rgba(180,180,170,0.6)', 4);
  ctx.restore();
}
export function foamCup(x, y, s, art = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-150, -200); ctx.lineTo(150, -200); ctx.lineTo(105, 200); ctx.lineTo(-105, 200); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-165, -225, 330, 40, 20); ctx.fillStyle = '#F2F2F2'; ctx.fill(); ctx.stroke();
  if (art) { ctx.save(); ctx.translate(0, 20); bigText('AL', 0, -40, 90, C.cyan); for (let i = 0; i < 3; i++) circle(-60 + i * 60, 70, 18, [C.red, C.yellow, C.cyan][i]); ctx.restore(); }
  ctx.restore();
}
export function wreck(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-700, 120); ctx.lineTo(-650, -150); ctx.lineTo(300, -150); ctx.lineTo(520, -320); ctx.lineTo(560, -300); ctx.lineTo(420, 120); ctx.closePath(); ctx.fillStyle = '#2C2A2E'; ctx.fill();
  ctx.fillStyle = '#5A3A2A'; ctx.fillRect(-640, -60, 1000, 30);
  for (let i = 0; i < 10; i++) circle(-560 + i * 80, -100, 12, '#4A4F5A');
  rr(-300, -260, 90, 110, 6); ctx.fillStyle = '#3B3A40'; ctx.fill(); rr(-120, -260, 90, 110, 6); ctx.fill();
  ctx.globalAlpha = 0.5; for (let i = 0; i < 16; i++) ell(-600 + rnd(i) * 1100, -150 + rnd(i + 3) * 260, 20 + rnd(i) * 20, 10, '#8A5A3A'); ctx.globalAlpha = 1;
  ctx.restore();
}
