// Earth kit: globe, field/sky world, car, speedometer, coast, cross-section, flat map, sun, storms, magnet, satellites, dino.
import { ctx, C, W, H, clamp, lerp, rnd, TAU, rr, circle, ell, line, fillAll, bigText } from './lib.js';
export const E = { ocean: '#3A7BD5', oceanDark: '#2F67BE', land: '#5BAE6A', landDark: '#4A9558', ice: '#F4F1EA', rock: '#C8734A', rockDark: '#A65A36', core: '#FFB13B', sky: '#BFE3F2', grass: '#7CC47F', grassDark: '#5BAE6A', sun: '#FFD43B', road: '#4A4F5C', venus: '#E8C46A', night: '#0E1A2B' };
// continents as (lon, lat, rx, ry) blobs in degrees
const LANDS = [[-100, 45, 32, 20], [-60, -15, 18, 28], [15, 50, 22, 12], [20, 5, 20, 28], [90, 50, 45, 18], [135, -25, 18, 12], [80, 20, 12, 10], [-40, 72, 14, 8]];
/** globe at x,y radius r, rotated by rot radians; o: {lat:bool, ice:bool, shade:-1..1 light dir x, glow} */
export function globe(x, y, r, rot = 0, o = {}) {
  if (o.glow) { ctx.globalAlpha = 0.18; circle(x, y, r * 1.12, C.cyan); ctx.globalAlpha = 1; }
  circle(x, y, r, E.ocean);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  for (const [lo, la, rx, ry] of LANDS) {
    const lon = lo * Math.PI / 180 + rot, lat = la * Math.PI / 180;
    const c = Math.cos(lon); if (c < -0.15) continue;
    const px = x + r * Math.sin(lon) * Math.cos(lat), py = y - r * Math.sin(lat);
    ell(px, py, Math.max(2, r * rx / 90 * Math.max(0.15, c)), r * ry / 90, E.land);
  }
  if (o.ice !== false) { ell(x, y - r * 0.98, r * 0.55, r * 0.14, E.ice); ell(x, y + r * 0.98, r * 0.6, r * 0.14, E.ice); }
  if (o.lat) { ctx.globalAlpha = 0.5; for (const la of [-60, -30, 0, 30, 60]) { const yy = y - r * Math.sin(la * Math.PI / 180), w = r * Math.cos(la * Math.PI / 180); ctx.beginPath(); ctx.ellipse(x, yy, w, w * 0.12, 0, 0, Math.PI); ctx.strokeStyle = la === 0 ? C.yellow : C.white; ctx.lineWidth = la === 0 ? 8 : 4; ctx.stroke(); } ctx.globalAlpha = 1; }
  const sd = o.shade ?? 1;
  ctx.globalAlpha = 0.28; circle(x + r * 0.45 * sd, y + r * 0.25, r * 1.05, '#000'); ctx.globalAlpha = 1;
  ctx.restore();
}
/** globe lit from one side: dark half (night) on the side away from light angle ang */
export function nightHalf(x, y, r, ang, a = 0.62) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r + 1, 0, TAU); ctx.clip();
  ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a; ctx.fillStyle = E.night; ctx.fillRect(0, -r - 2, r + 2, 2 * r + 4); ctx.restore();
}
export function sunDisc(x, y, r, t = 0) {
  ctx.globalAlpha = 0.25; circle(x, y, r * 1.35 + Math.sin(t * 3) * 6, E.sun); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.3); ctx.strokeStyle = E.sun; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2); ctx.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); ctx.stroke(); }
  ctx.restore(); circle(x, y, r, E.sun);
}
export function spinArrow(x, y, r, t, col = C.yellow) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.22, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = col; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke();
  const ax = r * Math.cos(0.15 * Math.PI), ay = r * 0.22 * Math.sin(0.15 * Math.PI);
  ctx.beginPath(); ctx.moveTo(ax + 40, ay - 30); ctx.lineTo(ax - 10, ay + 30); ctx.lineTo(ax - 40, ay - 26); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
export function stars(t) { fillAll(C.navy); for (let i = 0; i < 80; i++) { ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.7 + i)); circle(rnd(i) * W, rnd(i + 99) * H, 2 + rnd(i + 7) * 3, C.white); } ctx.globalAlpha = 1; }
export function tree(x, y, s, bend = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-10 + bend * 60, -90, bend * 140, -170); ctx.lineTo(bend * 140 + 16, -170); ctx.quadraticCurveTo(10 + bend * 60, -90, 14, 0); ctx.closePath(); ctx.fillStyle = '#7A5236'; ctx.fill();
  ell(bend * 150, -210, 90 - bend * 10, 80, E.landDark, bend * 0.6); ell(bend * 160 + 20, -240, 60, 52, E.land, bend * 0.6);
  ctx.restore();
}
export function house(x, y, s, roofOff = 0, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, -160, 240, 160, 8); ctx.fillStyle = '#F6E6C8'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-30, -90, 60, 90, 6); ctx.fillStyle = C.pot; ctx.fill(); rr(55, -120, 45, 45, 6); ctx.fillStyle = C.sky; ctx.fill();
  ctx.save(); ctx.translate(roofOff * 900, -160 - roofOff * 380); ctx.rotate(rot * roofOff);
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(0, -110); ctx.lineTo(150, 0); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
}
export function fieldBg(t, scroll = 0) {
  fillAll(E.sky);
  for (let i = 0; i < 4; i++) { const x = ((rnd(i) * W + t * 20 + scroll * (0.5 + rnd(i))) % (W + 600)) - 300; ell(x, 140 + i * 50, 120, 36, C.white); ell(x + 70, 120 + i * 50, 80, 40, C.white); }
  ctx.fillStyle = E.grass; ctx.fillRect(-300, 640, W + 600, 800);
  ctx.beginPath(); ctx.moveTo(-300, 660); for (let x = -300; x <= W + 300; x += 60) ctx.lineTo(x, 640 - 40 * Math.abs(Math.sin(x * 0.003))); ctx.lineTo(W + 300, 700); ctx.closePath(); ctx.fillStyle = E.grassDark; ctx.fill();
}
export function car(x, y, s, head = 0, skid = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (skid) { ctx.globalAlpha = 0.6; line([[-700 * skid, 100], [-160, 100]], C.ink, 14); ctx.globalAlpha = 1; }
  rr(-260, -40, 520, 130, 40); ctx.fillStyle = C.red; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-150, -40); ctx.lineTo(-90, -150); ctx.lineTo(110, -150); ctx.lineTo(180, -40); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-120, -50); ctx.lineTo(-75, -132); ctx.lineTo(95, -132); ctx.lineTo(150, -50); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill();
  // passenger
  const hx = -10 + head * 120, hy = -88 + head * 10;
  rr(-60 + head * 70, -70, 90, 70, 20); ctx.fillStyle = C.shirt; ctx.fill(); circle(hx, hy, 34, C.skin); ell(hx - 6, hy - 22, 36, 16, C.hair);
  circle(hx + 14, hy, 5, C.ink);
  for (const wx of [-160, 160]) { circle(wx, 90, 62, C.ink); circle(wx, 90, 28, '#9AA3AD'); }
  ctx.restore();
}
/** gauge 0..max mph; marks [[v,label,col]] */
export function speedo(x, y, r, v, max, marks) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, TAU); ctx.lineTo(r, 40); ctx.lineTo(-r, 40); ctx.closePath(); ctx.fillStyle = C.navy; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.86, Math.PI, Math.PI + Math.PI * clamp(v / max)); ctx.strokeStyle = C.cyan; ctx.lineWidth = 34; ctx.stroke();
  for (let i = 0; i <= 12; i++) { const a = Math.PI + Math.PI * i / 12; line([[Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66], [Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74]], C.white, 6); }
  for (const [mv, lb, col] of marks) { const a = Math.PI + Math.PI * mv / max; line([[Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95], [Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08]], col, 12);
    ctx.font = '900 34px Inter'; ctx.fillStyle = col; ctx.textAlign = Math.cos(a) < -0.2 ? 'right' : Math.cos(a) > 0.2 ? 'left' : 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lb, Math.cos(a) * r * 1.13, Math.sin(a) * r * 1.13 - 6); }
  const a = Math.PI + Math.PI * clamp(v / max); line([[0, 0], [Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8]], C.red, 18); circle(0, 0, 30, C.white);
  ctx.restore();
}
export function satellite(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const sd of [-1, 1]) { rr(sd > 0 ? 40 : -150, -26, 110, 52, 6); ctx.fillStyle = C.shirt; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.white; ctx.stroke(); line([[sd * 40, 0], [sd * 28, 0]], C.white, 6); }
  rr(-30, -40, 60, 80, 10); ctx.fillStyle = '#C9D3DC'; ctx.fill(); circle(0, -50, 14, C.yellow);
  ctx.restore();
}
export function dish(x, y, s, ang = -0.6) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line([[0, 0], [0, -60]], C.ink, 10); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(0, -80, 60, 22, 0, 0, Math.PI); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); line([[0, -80], [0, -130]], C.ink, 6); ctx.restore();
}
export function dino(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const col = '#6FA86A', dark = '#4F8A50';
  for (const lx of [-120, -60, 70, 130]) rr(lx - 24, -10, 48, 150, 20), ctx.fillStyle = lx === -60 || lx === 130 ? dark : col, ctx.fill();
  ell(0, -40, 210, 110, col);
  ctx.beginPath(); ctx.moveTo(-180, -40); ctx.quadraticCurveTo(-420, -20, -520, 40 + Math.sin(t * 2) * 10); ctx.quadraticCurveTo(-400, 10, -170, 30); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(140, -100); ctx.quadraticCurveTo(220, -300, 300, -420 + Math.sin(t * 1.5) * 8); ctx.lineTo(350, -400 + Math.sin(t * 1.5) * 8); ctx.quadraticCurveTo(250, -260, 200, -20); ctx.closePath(); ctx.fill();
  ell(345, -420 + Math.sin(t * 1.5) * 8, 60, 34, col); circle(365, -428 + Math.sin(t * 1.5) * 8, 7, C.ink);
  ctx.restore();
}
export function hurricane(x, y, r, rot, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, ang = k * TAU / 4 + u * 4.2, rad = r * (0.12 + u * 0.95); const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = C.white; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.stroke(); }
  circle(0, 0, r * 0.1, E.ocean); ctx.restore(); ctx.globalAlpha = 1;
}
