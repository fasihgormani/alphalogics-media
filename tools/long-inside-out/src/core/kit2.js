// Landscape (1920x1080) additions for the coffee long-form video, in the Inside Out look.
// Stage: action between y 60 and 850; captions sit at y ~955.
import { ctx, C, W, H, TAU, lerp, clamp, rnd, rr, circle, ell, line, fillAll, bigText, seg, eo, eob, eio } from './lib.js';
import * as K from './kit.js';

export const CO = { coffee: '#6F4A32', coffeeDark: '#4E3322', coffeeLight: '#8C6246', crema: '#C89B6D', liver: '#B5485A', liverDark: '#93364A', moon: '#F7E7A6', night: '#16233A', nightDark: '#0F1A2C' };

// ───────── backgrounds ─────────
export function roomL() {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, 820, W + 600, 600);
  rr(1240, 130, 440, 360, 22); ctx.fillStyle = C.white; ctx.fill();
  rr(1262, 152, 396, 316, 12); ctx.fillStyle = C.sky; ctx.fill();
  ell(1380, 250, 70, 30, C.white); ell(1430, 235, 50, 34, C.white);
  ctx.fillStyle = C.white; ctx.fillRect(1452, 152, 14, 316); ctx.fillRect(1262, 304, 396, 14);
  rr(170, 200, 220, 160, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(184, 214, 192, 132, 4); ctx.fillStyle = '#F7D88A'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(184, 346); ctx.lineTo(260, 260); ctx.lineTo(310, 310); ctx.lineTo(345, 280); ctx.lineTo(376, 346); ctx.fillStyle = '#E0956B'; ctx.fill();
  for (const [x, y, r] of [[1700, 640, -0.5], [1740, 610, 0], [1780, 640, 0.5], [1720, 580, -0.2], [1765, 575, 0.25]]) ell(x, y, 26, 62, C.leaf, r);
  rr(1680, 670, 120, 130, 14); ctx.fillStyle = C.pot; ctx.fill();
}
export function cream() { fillAll(C.bg); ctx.globalAlpha = 0.5; for (let i = 0; i < 14; i++) circle(rnd(i) * W, rnd(i + 40) * H, 30 + rnd(i + 7) * 60, C.floor); ctx.globalAlpha = 1; }
export function navyBg(t) {
  fillAll(C.navy); ctx.globalAlpha = 0.06; ctx.strokeStyle = C.cyan; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 96) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); }
  for (let y = 0; y <= H; y += 96) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  ctx.globalAlpha = 1;
}

// ───────── props ─────────
/** coffee mug, s = 1 → 120x140 body. steam: time for the steam wiggle (null = none) */
export function cup(x, y, s = 1, steam = null, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.lineWidth = 18; ctx.strokeStyle = C.gumEdge; ctx.beginPath(); ctx.arc(64, 0, 34, -1.3, 1.3); ctx.stroke();
  rr(-62, -70, 124, 144, 22); ctx.fillStyle = C.white; ctx.fill();
  rr(30, -70, 32, 144, [0, 22, 22, 0]); ctx.fillStyle = '#E9E4DA'; ctx.fill();
  ell(0, -70, 62, 15, CO.coffeeDark); ell(-8, -72, 40, 8, CO.coffee);
  rr(-40, -20, 80, 34, 10); ctx.fillStyle = C.red; ctx.fill();
  if (steam != null) {
    ctx.globalAlpha = 0.75; ctx.strokeStyle = C.white; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (const k of [-28, 0, 28]) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const yy = -100 - i * 12, xx = k + Math.sin(i * 0.8 + steam * 4 + k) * 10; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
/** molecule "key": hexagon + pentagon. kind 'caf' (coffee brown) or 'ado' (pink adenosine) */
export function mol(x, y, s = 1, rot = 0, kind = 'caf') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const fill = kind === 'caf' ? CO.coffee : C.pink, dark = kind === 'caf' ? CO.coffeeDark : C.pinkDark;
  const poly = (cx, cy, n, r, a0) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; i ? ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) : ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } ctx.closePath(); };
  ctx.lineJoin = 'round';
  poly(-22, 0, 6, 34, Math.PI / 6); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = dark; ctx.stroke();
  poly(28, 0, 5, 26, Math.PI); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
  if (kind === 'ado') { line([[-22, 30], [-22, 62]], dark, 10); circle(-22, 70, 14, C.pinkLight); }
  else { for (const [a, b] of [[-22, -34], [52, 0], [-52, 18]]) circle(a, b, 9, dark); }
  circle(-30, -8, 7, kind === 'caf' ? CO.coffeeLight : C.pinkLight);
  ctx.restore();
}
/** receptor cup on a membrane at (x, y), opening up. glow 0..1 = activated (pink) */
export function receptor(x, y, s = 1, state = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = C.pinkDark;
  ctx.beginPath(); ctx.moveTo(-58, -70); ctx.lineTo(-58, 10); ctx.quadraticCurveTo(-58, 40, -28, 40); ctx.lineTo(28, 40); ctx.quadraticCurveTo(58, 40, 58, 10); ctx.lineTo(58, -70); ctx.stroke();
  ctx.lineWidth = 10; ctx.strokeStyle = C.pinkLight; ctx.beginPath(); ctx.moveTo(-58, -60); ctx.lineTo(-58, 0); ctx.stroke();
  ctx.restore();
}
/** cell membrane band across the screen at y with receptors at xs[]; returns nothing */
export function membrane(y, xs, t, rs = []) {
  ctx.fillStyle = C.stomachBg; ctx.fillRect(-300, y + 30, W + 600, H);
  ctx.fillStyle = C.pinkDark; ctx.fillRect(-300, y + 10, W + 600, 34);
  for (let x = -280; x < W + 300; x += 46) circle(x + Math.sin(t * 2 + x) * 2, y + 14, 17, C.pink);
  xs.forEach((x, i) => receptor(x, y - 10, rs[i] ?? 1));
}
/** flat pink brain, side view, s = 1 → ~420 px wide */
export function brain(x, y, s = 1, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow > 0) { ctx.globalAlpha = 0.25 * glow; circle(0, 0, 280, C.yellow); ctx.globalAlpha = 1; }
  line([[40, 110], [60, 210]], C.pinkDark, 50);
  ell(110, 120, 90, 60, C.pinkDark);
  ctx.beginPath(); ctx.moveTo(-210, 30); ctx.bezierCurveTo(-230, -150, -40, -200, 60, -170); ctx.bezierCurveTo(200, -150, 240, -40, 210, 40);
  ctx.bezierCurveTo(190, 120, 80, 120, 20, 100); ctx.bezierCurveTo(-60, 140, -200, 130, -210, 30); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (const p of [[[-150, -60], [-90, -110], [-40, -60], [10, -120]], [[-170, 30], [-110, -10], [-60, 30], [0, -10], [60, 30]], [[40, -70], [100, -120], [160, -60]], [[90, 0], [140, -20], [190, 20]], [[-120, 90], [-60, 70], [0, 90]]]) {
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.quadraticCurveTo((p[i - 1][0] + p[i][0]) / 2, p[i][1] - 30, p[i][0], p[i][1]); ctx.stroke();
  }
  ell(-90, -120, 50, 18, C.pinkLight, -0.3);
  ctx.restore();
}
export function liver(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = () => { ctx.beginPath(); ctx.moveTo(-230, -40); ctx.bezierCurveTo(-200, -140, 100, -150, 220, -90); ctx.bezierCurveTo(260, -60, 200, 0, 120, 40); ctx.bezierCurveTo(20, 100, -120, 130, -200, 60); ctx.bezierCurveTo(-240, 30, -240, 0, -230, -40); ctx.closePath(); };
  p(); ctx.fillStyle = CO.liverDark; ctx.fill(); ctx.save(); ctx.translate(-8, -8); ctx.scale(0.96, 0.94); p(); ctx.fillStyle = CO.liver; ctx.fill(); ctx.restore();
  line([[-10, -110], [30, 60]], CO.liverDark, 9);
  ell(-110, -70, 60, 16, C.pinkLight, -0.2);
  ctx.restore();
}
export function moon(x, y, r) { circle(x, y, r, CO.moon); circle(x + r * 0.45, y - r * 0.25, r * 0.85, CO.night); }
export function bug(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const k of [-1, 1]) for (const j of [-20, 0, 20]) line([[j, 0], [j + k * 6, k * 48]], C.ink, 7);
  ell(0, 0, 50, 32, C.ink); circle(-52, -2, 22, C.ink); circle(-60, -8, 6, C.white);
  line([[-64, -20], [-90, -50]], C.ink, 5); line([[-56, -22], [-70, -58]], C.ink, 5);
  ctx.restore();
}
export function checkMark(x, y, s, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c] of [[96, C.ink], [70, C.leaf]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(-50, 130); ctx.lineTo(190, -150); ctx.stroke(); }
  ctx.restore();
}
/** card with ink text (for myth / truth) */
export function card(text, x, y, w, h, size, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  rr(-w / 2 + 14, -h / 2 + 16, w, h, 40); ctx.fillStyle = 'rgba(26,26,30,0.18)'; ctx.fill();
  rr(-w / 2, -h / 2, w, h, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${size}px Inter`;
  let s = size; while (ctx.measureText(text).width > w - 80 && s > 30) { s -= 4; ctx.font = `900 ${s}px Inter`; }
  ctx.fillText(text, 0, 6);
  ctx.restore();
}
/** caffeine-in-blood curve: hour 0..24 → level */
export const level = (h) => (h < 0.75 ? eo(h / 0.75) : Math.pow(0.5, (h - 0.75) / 5));
export function chart(upto, marker, t, bedAt = null) {
  const X0 = 260, X1 = 1660, Y0 = 760, Y1 = 170, hx = (h) => lerp(X0, X1, h / 24), ly = (v) => lerp(Y0, Y1, v);
  rr(X0 - 60, Y1 - 70, X1 - X0 + 120, Y0 - Y1 + 140, 30); ctx.fillStyle = C.white; ctx.fill();
  line([[X0, Y1 - 20], [X0, Y0], [X1, Y0]], C.ink, 8);
  ctx.font = '900 34px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (const h of [0, 6, 12, 18, 24]) { line([[hx(h), Y0], [hx(h), Y0 + 16]], C.ink, 6); ctx.fillText(h + 'h', hx(h), Y0 + 24); }
  ctx.globalAlpha = 0.5; ctx.setLineDash([16, 14]); line([[X0, ly(0.5)], [X1, ly(0.5)]], C.gumEdge, 5); ctx.setLineDash([]); ctx.globalAlpha = 1;
  if (bedAt != null) { moon(hx(bedAt), Y1 + 10, 34); ctx.globalAlpha = 0.6; ctx.setLineDash([12, 12]); line([[hx(bedAt), Y1 + 60], [hx(bedAt), Y0]], C.watch, 6); ctx.setLineDash([]); ctx.globalAlpha = 1; }
  const pts = []; for (let h = 0; h <= upto + 1e-6; h += 0.1) pts.push([hx(h), ly(level(h))]);
  if (pts.length > 1) {
    ctx.beginPath(); ctx.moveTo(X0, Y0); pts.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(pts[pts.length - 1][0], Y0); ctx.closePath(); ctx.fillStyle = CO.crema; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
    line(pts, CO.coffee, 14);
  }
  if (marker != null) { const mx = hx(marker), my = ly(level(marker)); circle(mx, my, 26 + Math.sin(t * 6) * 3, C.ink); circle(mx, my, 17, C.yellow); }
  ctx.save(); ctx.translate(X0 - 40, (Y0 + Y1) / 2); ctx.rotate(-Math.PI / 2); ctx.font = '900 30px Inter'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; ctx.fillText('CAFFEINE IN BLOOD', 0, 0); ctx.restore();
}
/** horizontal blood vessel across the screen with red cells and caffeine molecules flowing */
export function vessel(t, nMol = 8, y = 470) {
  fillAll(C.stomachBgDark);
  ctx.fillStyle = C.pinkDark; ctx.fillRect(-300, y - 300, W + 600, 600);
  ctx.fillStyle = C.stomachBg; ctx.fillRect(-300, y - 260, W + 600, 520);
  for (let i = 0; i < 26; i++) {
    const x = ((rnd(i) * (W + 400) + t * (120 + rnd(i + 3) * 80)) % (W + 400)) - 200, yy = y - 200 + rnd(i + 9) * 400;
    ctx.save(); ctx.translate(x, yy); ctx.rotate(t * 0.5 + i); ell(0, 0, 44, 30, C.red); ell(0, 0, 24, 12, '#B21F30'); ctx.restore();
  }
  for (let i = 0; i < nMol; i++) {
    const x = ((rnd(i + 50) * (W + 400) + t * 340) % (W + 400)) - 200, yy = y - 170 + rnd(i + 60) * 340 + Math.sin(t * 3 + i) * 16;
    mol(x, yy, 0.8, t + i, 'caf');
  }
}
/** horizontal bar pair for comparisons */
export function bars(a, av, b, bv, p, t) {
  const draw = (label, val, frac, y, col) => {
    ctx.font = '900 58px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(label, 560, y);
    rr(600, y - 60, 1000, 120, 60); ctx.fillStyle = C.floor; ctx.fill();
    rr(600, y - 60, Math.max(120, 1000 * frac), 120, 60); ctx.fillStyle = col; ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = C.white; ctx.font = '900 64px Inter'; if (frac > 0.05) ctx.fillText(val, 630, y + 3);
  };
  draw(a, av, 0.4 * p, 300, CO.coffee); draw(b, bv, 0.9 * p, 560, C.red);
}
/** man lying in bed (night). eyes 'wide' | 'closed' */
export function bedScene(t, eyes = 'wide', toss = 0) {
  fillAll(CO.night);
  rr(1180, 110, 420, 330, 20); ctx.fillStyle = CO.nightDark; ctx.fill(); rr(1200, 130, 380, 290, 10); ctx.fillStyle = '#20345A'; ctx.fill();
  moon(1460, 230, 60); for (let i = 0; i < 6; i++) circle(1230 + rnd(i) * 330, 150 + rnd(i + 5) * 240, 5, CO.moon);
  ctx.fillStyle = '#1B2B47'; ctx.fillRect(-300, 820, W + 600, 600);
  // bed
  rr(260, 470, 70, 360, 20); ctx.fillStyle = CO.coffeeDark; ctx.fill();
  rr(300, 600, 1180, 150, 30); ctx.fillStyle = CO.coffee; ctx.fill(); rr(1450, 560, 60, 270, 20); ctx.fillStyle = CO.coffeeDark; ctx.fill();
  rr(320, 520, 220, 110, 50); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); ctx.translate(560, 600); ctx.rotate(-Math.PI / 2 + toss * 0.06); K.man({ x: 0, y: 0, s: 0.55, eyes, mouth: eyes === 'wide' ? 'flat' : 'smile', brow: eyes === 'wide' ? 0.6 : 0 }); ctx.restore();
  rr(620, 560, 840, 120, 40); ctx.fillStyle = C.shirt; ctx.fill(); rr(620, 560, 840, 36, [40, 40, 0, 0]); ctx.fillStyle = C.shirtShade; ctx.fill();
}
