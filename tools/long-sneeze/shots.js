// WHAT HAPPENS IF YOU HOLD IN A SNEEZE (Long 11, built on the bananas/seawater kit) (built on the seawater kit): landscape long-form. Shots are generated from script.json "shot" specs:
// one shot per line, and long lines (> 5.6 s) split into two shots at a word near the middle (new camera framing).
import { TAU, ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, line, circle, ell, rr, fillAll } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import * as K from './core/kit.js';
import * as Q from './core/kit2.js';

const MAN = { x: 760, y: 430, s: 0.62 };
const pop = (lt, a, d = 0.22) => (lt < a ? 0 : eob(seg(lt, a, a + d)));
let cue;
// ───────── seawater props ─────────
const SEA = '#2E86AB', SEA2 = '#1F6E91', SEA3 = '#17587A', SAND = '#F2D49B', WOOD = '#B5763F', WOOD2 = '#8E5A2E', SALT = '#FFFFFF';
function drop(x, y, s, col = C.cyan) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(30, -20, 44, 6, 44, 24); ctx.arc(0, 24, 44, 0, Math.PI); ctx.bezierCurveTo(-44, 6, -30, -20, 0, -60); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.globalAlpha = 0.6; ell(-16, 18, 9, 16, C.white, 0.3); ctx.globalAlpha = 1; ctx.restore();
}
function crystal(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rr(-s / 2, -s / 2, s, s, s * 0.15); ctx.fillStyle = SALT; ctx.fill(); ctx.lineWidth = Math.max(2, s * 0.12); ctx.strokeStyle = C.gumEdge; ctx.stroke(); ctx.restore(); }
function sun(x, y, r, t, hot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.2);
  for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); line([[r + 18, 0], [r + 60 + hot * 20 * Math.sin(t * 4 + i), 0]], C.yellow, 14); }
  ctx.restore(); circle(x, y, r, C.yellow); ctx.globalAlpha = 0.35; circle(x, y, r * 0.7, C.white); ctx.globalAlpha = 1;
}
function waves(y0, t, col, amp = 14, sp = 1, ph = 0) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, y0);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, y0 + Math.sin(x / 110 + t * sp + ph) * amp + Math.sin(x / 47 - t * sp * 1.3) * amp * 0.35);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function seaBg(t, night = false, hz = 430) {
  ctx.fillStyle = night ? C.navy : C.sky; ctx.fillRect(-300, -300, W + 600, hz + 300);
  if (night) { for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); circle(rnd(i) * W, rnd(i + 50) * hz * 0.9, 3 + rnd(i + 9) * 3, C.white); } ctx.globalAlpha = 1; }
  waves(hz, t, night ? '#123A55' : SEA, 6, 0.6);
  waves(hz + 140, t, night ? '#0F3048' : SEA2, 12, 0.9, 1);
  waves(hz + 320, t, night ? '#0B2539' : SEA3, 18, 1.2, 2);
}
function raft(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.2) * 0.04); ctx.scale(s, s);
  for (let i = 0; i < 6; i++) { rr(-330 + i * 110, -30, 104, 60, 22); ctx.fillStyle = i % 2 ? WOOD : WOOD2; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
  line([[-320, -8], [320, -8]], '#E9D7A8', 8); line([[-320, 14], [320, 14]], '#E9D7A8', 8);
  ctx.restore();
}
// man standing on a raft; returns hand helper
function castaway(x, y, s, t, o = {}) {
  raft(x, y + 10, s * 1.1, t);
  const bob = Math.sin(t * 1.2) * 6;
  K.man({ x, y: y - 620 * s + bob, s, ...o });
  waves(y + 30, t * 1.3, 'rgba(23,88,122,0.85)', 10 * s, 1.5, 3);
}
function glassCup(x, y, s, level, col = SEA, t = 0, opts = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const top = -260, bot = 240, wT = 190, wB = 150;
  const lv = bot - (bot - top - 20) * level;
  ctx.save(); ctx.beginPath(); ctx.moveTo(-wT, top); ctx.lineTo(wT, top); ctx.lineTo(wB, bot); ctx.lineTo(-wB, bot); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-300, top, 600, 600);
  if (level > 0) { ctx.beginPath(); ctx.moveTo(-300, 400); for (let xx = -300; xx <= 300; xx += 10) ctx.lineTo(xx, lv + Math.sin(xx / 40 + t * 3) * 5); ctx.lineTo(300, 400); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  if (opts.ions) opts.ions(lv, bot);
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-wT, top); ctx.lineTo(-wB, bot); ctx.lineTo(wB, bot); ctx.lineTo(wT, top);
  ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.globalAlpha = 0.6; line([[-wT + 40, top + 40], [-wB + 30, bot - 60]], C.white, 14); ctx.globalAlpha = 1;
  ctx.restore();
}
function spoon(x, y, s, heap = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-14, 40, 28, 200, 14); ctx.fillStyle = '#C9D3DE'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ell(0, 0, 70, 50, '#7E8A97'); ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 0, 70, 50, 0, 0, TAU); ctx.stroke();
  if (heap > 0) { ctx.beginPath(); ctx.moveTo(-66, 6); ctx.quadraticCurveTo(0, -80 * heap, 66, 6); ctx.closePath(); ctx.fillStyle = SALT; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.gumEdge; ctx.stroke(); }
  ctx.restore();
}
function cellShape(x, y, r, wrinkle, col, t) {
  ctx.beginPath(); const n = 90;
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr2 = r * (1 + wrinkle * (0.07 * Math.sin(a * 7 + 0.5) + 0.035 * Math.sin(a * 13 + 1.3)) + 0.015 * Math.sin(a * 3 + t * 2)); const px = x + Math.cos(a) * rr2, py = y + Math.sin(a) * rr2; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.pinkDark; ctx.stroke();
}
function neuron(x, y, s, shrink, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 - shrink * 0.35), s * (1 - shrink * 0.35));
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3; const L = 230 + 40 * Math.sin(i * 2.1); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a + 0.3) * L * 0.5, Math.sin(a + 0.3) * L * 0.5, Math.cos(a) * L, Math.sin(a) * L); ctx.strokeStyle = C.pink; ctx.lineWidth = 26 - shrink * 8; ctx.lineCap = 'round'; ctx.stroke();
    line([[Math.cos(a) * L, Math.sin(a) * L], [Math.cos(a + 0.25) * (L + 60), Math.sin(a + 0.25) * (L + 60)]], C.pink, 12); line([[Math.cos(a) * L, Math.sin(a) * L], [Math.cos(a - 0.25) * (L + 60), Math.sin(a - 0.25) * (L + 60)]], C.pink, 12); }
  cellShape(0, 0, 110, shrink * 1.2, C.pinkLight, t); circle(0, 0, 40, C.pinkDark);
  ctx.restore();
}
function kidneyShape(x, y, s, flip = 1, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  if (glow > 0) { ctx.globalAlpha = 0.3 * glow; circle(0, 0, 260, C.yellow); ctx.globalAlpha = 1; }
  ctx.beginPath(); ctx.moveTo(40, -190); ctx.bezierCurveTo(-200, -260, -230, 250, 40, 190); ctx.bezierCurveTo(110, 170, 120, 90, 70, 50); ctx.bezierCurveTo(30, 20, 30, -20, 70, -50); ctx.bezierCurveTo(120, -90, 120, -170, 40, -190); ctx.closePath();
  ctx.fillStyle = '#B84A5E'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.globalAlpha = 0.5; for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; line([[60, 0], [60 + Math.cos(Math.PI + a) * 150, Math.sin(Math.PI + a) * 150]], C.pinkLight, 12); } ctx.globalAlpha = 1;
  ctx.restore();
}
function gull(x, y, s, t, mode = '') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // legs
  if (mode !== 'fly') { rr(-90, 255, 180, 900, 16); ctx.fillStyle = WOOD; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); line([[-20, 150], [-30, 260]], '#E8A33D', 12); line([[30, 150], [30, 260]], '#E8A33D', 12); }
  ell(0, 60, 190, 120, C.white); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 60, 190, 120, 0, 0, TAU); ctx.stroke();
  // wing
  const fl = mode === 'fly' ? Math.sin(t * 8) * 0.6 : 0;
  ctx.save(); ctx.translate(-20, 30); ctx.rotate(-0.15 + fl); ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-180, -10, -260, 60); ctx.quadraticCurveTo(-120, 90, 40, 50); ctx.closePath(); ctx.fillStyle = '#9AA7B4'; ctx.fill(); ctx.stroke(); ctx.restore();
  // head
  circle(150, -90, 100, C.white); ctx.beginPath(); ctx.arc(150, -90, 100, 0, TAU); ctx.stroke();
  circle(180, -110, 14, C.ink);
  // beak
  ctx.beginPath(); ctx.moveTo(235, -100); ctx.lineTo(390, -70); ctx.quadraticCurveTo(395, -55, 380, -50); ctx.lineTo(235, -55); ctx.closePath(); ctx.fillStyle = '#F2B233'; ctx.fill(); ctx.stroke();
  circle(380, -62, 10, C.red);
  ctx.restore();
}
function turtle(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const fl = Math.sin(t * 2) * 0.3;
  for (const [fx, fy, sd] of [[-120, -110, -1], [120, -110, 1]]) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(sd * (0.6 + fl)); ell(sd * 60, -40, 110, 40, '#6FA86A'); ctx.restore(); }
  ell(0, 0, 230, 160, '#4E7A3A'); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 230, 160, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < 5; i++) { ctx.beginPath(); const cx = -120 + i * 60, cy = (i % 2 ? 30 : -30); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; ctx.lineTo(cx + Math.cos(a) * 50, cy + Math.sin(a) * 50); } ctx.closePath(); ctx.strokeStyle = '#8DBE6A'; ctx.lineWidth = 6; ctx.stroke(); }
  ell(280, -40, 90, 70, '#6FA86A'); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(280, -40, 90, 70, 0, 0, TAU); ctx.stroke();
  circle(310, -60, 14, C.ink);
  ctx.restore();
}
function fish(x, y, s, t, col = '#F2994A') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = Math.sin(t * 6) * 0.25;
  ctx.save(); ctx.translate(-200, 0); ctx.rotate(w); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, -90); ctx.lineTo(-120, 90); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  ell(0, 0, 230, 130, col); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 230, 130, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(90, 0, 90, -1.1, 1.1); ctx.lineWidth = 10; ctx.strokeStyle = '#C8573A'; ctx.stroke();
  circle(160, -40, 22, C.white); circle(166, -40, 11, C.ink);
  ctx.beginPath(); ctx.arc(228, 20, 20, 0.5, 2.6); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}
function seal(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-300, 120); ctx.quadraticCurveTo(-100, -40, 120, -40); ctx.quadraticCurveTo(220, -60, 230, -160); ctx.quadraticCurveTo(320, -260, 380, -150); ctx.quadraticCurveTo(400, -60, 300, 40); ctx.quadraticCurveTo(200, 130, -300, 120); ctx.closePath();
  ctx.fillStyle = '#7D8794'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ell(60, 100, 80, 30, '#6A7380', 0.4); circle(330, -175, 14, C.ink); circle(385, -150, 10, C.ink);
  for (const k of [-1, 1]) line([[380, -140], [440, -140 + k * 20]], C.ink, 3);
  ctx.restore();
}
function building(x, base, w, h, floors, col = '#9AA7B4') {
  rr(x - w / 2, base - h, w, h, 8); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  const fh = h / floors; for (let i = 1; i < floors; i++) { ctx.globalAlpha = 0.5; line([[x - w / 2 + 6, base - i * fh], [x + w / 2 - 6, base - i * fh]], '#6E7C8A', 2); ctx.globalAlpha = 1; }
  for (let i = 0; i < floors; i += 2) for (const dx of [-w / 4, w / 4]) { ctx.fillStyle = '#DCEFF8'; ctx.fillRect(x + dx - 8, base - (i + 0.75) * fh, 16, fh * 0.5); }
}
function seaBgRight(t){ ctx.save(); ctx.beginPath(); ctx.rect(1200,-300,1200,1600); ctx.clip(); waves(600,t,SEA,8,0.8); waves(740,t,SEA2,12,1.1,1); ctx.restore(); }
// ───────── banana props ─────────
const BY = '#FFD43B', BY2 = '#E8B923', BG = '#8CC152', BG2 = '#6FA23A', BB = '#6B4423', PLANT = '#4E9A4A', PLANT2 = '#3C7A3A';
function bananaPath(s) {
  ctx.beginPath(); ctx.moveTo(-200 * s, -40 * s);
  ctx.quadraticCurveTo(0, 150 * s, 200 * s, -40 * s);
  ctx.quadraticCurveTo(210 * s, -10 * s, 195 * s, 5 * s);
  ctx.quadraticCurveTo(0, 230 * s, -195 * s, 5 * s);
  ctx.quadraticCurveTo(-215 * s, -15 * s, -200 * s, -40 * s); ctx.closePath();
}
function banana(x, y, s, rot = 0, ripe = 1, t = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const col = ripe < 0.5 ? BG : BY, col2 = ripe < 0.5 ? BG2 : BY2;
  if (o.glow) { ctx.globalAlpha = 0.25 * o.glow; ell(0, 50 * s, 260 * s, 160 * s, C.yellow); ctx.globalAlpha = 1; }
  bananaPath(s); ctx.fillStyle = col; ctx.fill();
  ctx.save(); bananaPath(s); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-200 * s, 0); ctx.quadraticCurveTo(0, 200 * s, 200 * s, 0); ctx.lineTo(200 * s, 300 * s); ctx.lineTo(-200 * s, 300 * s); ctx.closePath(); ctx.fillStyle = col2; ctx.fill();
  if (ripe > 1.5) for (let i = 0; i < 14; i++) { ell(-160 * s + rnd(i) * 320 * s, 40 * s + rnd(i + 7) * 60 * s - Math.abs(rnd(i) - 0.5) * 80 * s, 9 * s, 6 * s, BB); }
  ctx.restore();
  bananaPath(s); ctx.lineWidth = Math.max(3, 9 * s); ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
  // stem + tip
  ctx.save(); ctx.translate(-200 * s, -40 * s); ctx.rotate(-0.6); rr(-34 * s, -12 * s, 46 * s, 24 * s, 6 * s); ctx.fillStyle = ripe < 0.5 ? BG2 : '#8A6A2F'; ctx.fill(); ctx.lineWidth = Math.max(2, 6 * s); ctx.stroke(); ctx.restore();
  circle(200 * s, -22 * s, 11 * s, '#4A3420');
  ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(-140 * s, 10 * s); ctx.quadraticCurveTo(0, 120 * s, 140 * s, 10 * s); ctx.strokeStyle = C.white; ctx.lineWidth = 10 * s; ctx.lineCap = 'round'; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
}
function peeled(x, y, s, open, rot = 0) {
  // banana standing up, peel flaps open by `open` 0..1
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-55, -300 + 0, 110, 330, 55); ctx.fillStyle = '#FFF4CC'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const k of [-1, 0, 1]) {
    ctx.save(); ctx.translate(k * 40, 0); ctx.rotate(k === 0 ? 0 : k * open * 2.2);
    if (k === 0 && open > 0.3) { ctx.restore(); continue; }
    ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-48, -200 + open * 0, -10, -260 + open * 120); ctx.lineTo(10, -260 + open * 120); ctx.quadraticCurveTo(48, -200, 40, 0); ctx.closePath();
    ctx.fillStyle = BY; ctx.fill(); ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
  }
  rr(-60, -10, 120, 260, 40); ctx.fillStyle = BY; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
  rr(-18, 240, 36, 40, 8); ctx.fillStyle = '#8A6A2F'; ctx.fill(); ctx.stroke();
  ctx.restore();
}
function peelSkin(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const a of [-0.9, 0, 0.9]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-36, -120, 0, -170); ctx.quadraticCurveTo(36, -120, 30, 0); ctx.closePath(); ctx.fillStyle = BY; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 5; i++) ell(-40 + rnd(i + x) * 80, -60 - rnd(i + 3) * 60, 6, 4, BB);
  rr(-16, 0, 32, 30, 6); ctx.fillStyle = '#8A6A2F'; ctx.fill(); ctx.stroke(); ctx.restore(); }
function sugarCube(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-40, -20); ctx.lineTo(0, -40); ctx.lineTo(40, -20); ctx.lineTo(40, 30); ctx.lineTo(0, 50); ctx.lineTo(-40, 30); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); line([[-40, -20], [0, 0], [40, -20]], C.gumEdge, 5); line([[0, 0], [0, 50]], C.gumEdge, 5); ctx.restore(); }
function bananaPlant(x, base, s, t, wilt = 0, fruit = true) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  const g = (c1, c2) => (wilt > 0 ? (wilt > 0.6 ? '#9C8A4A' : c2) : c1);
  rr(-50, -560, 100, 560, 40); ctx.fillStyle = wilt > 0.5 ? '#8C9A52' : '#7FB069'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let i = 0; i < 4; i++) line([[-50, -100 - i * 120], [50, -140 - i * 120]], wilt > 0.5 ? '#6E7A3E' : '#5E9150', 6);
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1, ang = side * (0.5 + i * 0.12) + Math.sin(t * 1.3 + i) * 0.04 + side * wilt * 1.1;
    ctx.save(); ctx.translate(0, -540); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(side * 30, -200, side * 10, -420); ctx.quadraticCurveTo(side * 160, -260, side * 0, 0); ctx.closePath();
    ctx.fillStyle = i % 3 === 0 ? g(PLANT, '#B5A642') : g(PLANT2, '#A89740'); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    line([[0, 0], [side * 10, -400]], '#9CCB86', 5);
    ctx.restore();
  }
  if (fruit && wilt < 0.6) { line([[0, -520], [60, -420]], '#5E9150', 14); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) banana(70 + k * 26 - r * 10, -420 + r * 46, 0.22, -1.9, 0.3, t); }
  ctx.restore();
}
function microbe(x, y, s, t, col, i) { const w = Math.sin(t * 4 + i) * 0.15; ctx.save(); ctx.translate(x, y); ctx.rotate(i + Math.sin(t + i) * 0.3); ctx.scale(s * (1 + w), s * (1 - w));
  rr(-60, -26, 120, 52, 26); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); circle(30, -4, 7, C.ink); circle(10, -4, 7, C.ink);
  for (let k = 0; k < 3; k++) line([[-60, -10 + k * 10], [-90 - Math.sin(t * 8 + k) * 8, -16 + k * 16]], C.ink, 3); ctx.restore(); }
function geiger(x, y, s, lt) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-220, -160, 440, 320, 30); ctx.fillStyle = '#F2B233'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-170, -120, 340, 170, 18); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; line([[Math.cos(a) * 130, 30 + Math.sin(a) * 130], [Math.cos(a) * 110, 30 + Math.sin(a) * 110]], C.ink, 4); }
  const flick = Math.max(0, Math.sin(lt * 23) * Math.sin(lt * 7.1)); const na = Math.PI + 0.12 + flick * 0.25;
  line([[0, 30], [Math.cos(na) * 120, 30 + Math.sin(na) * 120]], C.red, 8); circle(0, 30, 14, C.ink);
  circle(-120, 110, 22, C.red); circle(120, 110, 22, C.ink);
  line([[220, 0], [320, 0], [360, 120]], C.ink, 14); rr(320, 110, 90, 200, 20); ctx.fillStyle = '#C9D3DE'; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
  ctx.restore(); }
function trefoil(x, y, r, col = C.ink) { ctx.save(); ctx.translate(x, y); circle(0, 0, r * 1.25, C.yellow); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -Math.PI / 2 + i * TAU / 3 - 0.52, -Math.PI / 2 + i * TAU / 3 + 0.52); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); } circle(0, 0, r * 0.22, C.yellow); circle(0, 0, r * 0.15, col); ctx.restore(); }
function kIon(x, y, s) { circle(x, y, 30 * s, '#8E5BD9'); ctx.lineWidth = 5 * s; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, 30 * s, 0, TAU); ctx.stroke(); bigText('K', x, y + 2 * s, 34 * s, C.white); }
function plate(x, y, s) { ell(x, y, 420 * s, 130 * s, '#DCE3EA'); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(x, y, 420 * s, 130 * s, 0, 0, TAU); ctx.stroke(); ell(x, y, 330 * s, 95 * s, C.white); }
function plane(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-260, -45, 520, 90, 45); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const [a, b] of [[[-40, 0], [-160, 190]], [[-40, 0], [-160, -190]]]) { ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0] + 70, b[1]); ctx.lineTo(60, 0); ctx.closePath(); ctx.fillStyle = '#9AA7B4'; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(-260, -120); ctx.lineTo(-210, -120); ctx.lineTo(-150, -10); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
  for (let i = 0; i < 6; i++) circle(-90 + i * 50, -8, 10, C.cyan); ctx.restore(); }
function cake(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-160, 80); ctx.lineTo(160, 80); ctx.lineTo(160, -60); ctx.lineTo(-160, -20); ctx.closePath(); ctx.fillStyle = '#F2D49B'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.pinkLight; ctx.fillRect(-156, 10, 312, 24); ctx.beginPath(); ctx.moveTo(-170, -20); ctx.lineTo(170, -64); ctx.lineTo(170, -90); ctx.lineTo(-170, -46); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill(); ctx.stroke();
  circle(60, -110, 30, C.red); ctx.restore(); }

const TPL = {
  man([expr, label]) {
    return {
      cam: [MAN.x + 150, 380],
      draw(lt, d, t) {
        Q.roomL();
        let arm = K.ARM.down, armL = K.ARM.down, eyes = 'n', mouth = 'smile', brow = 0, finger = null, smirk = false, frown = false, shake = 0, sh = 0;
        let hold = null;
        
        if (expr === 'wide') { eyes = 'wide'; mouth = 'grin'; brow = 1; sh = 1; }
        if (expr === 'tired') { eyes = 'closed'; mouth = 'flat'; frown = true; }
        if (expr === 'yawn') { eyes = 'closed'; mouth = 'o'; armL = K.armPose(K.ARM.down, K.ARM.mouth, eio(seg(lt, 0.2, 0.7))); }
        if (expr === 'grin') { mouth = 'grin'; arm = K.ARM.point; finger = 0; brow = 0.5; hold = null; }
        if (expr === 'point') { arm = K.ARM.point; finger = Math.sin(lt * 5) * 0.15; brow = 0.6; hold = null; }
        if (expr === 'smirk') { smirk = true; mouth = 'smirk'; arm = K.ARM.point; finger = Math.sin(lt * 11) * 0.35; hold = null; }
        if (expr === 'shock') { eyes = 'wide'; mouth = 'o'; brow = 1; sh = 1; shake = Math.sin(lt * 60) * 5 * Math.max(0, 1 - lt * 1.5); }
        if (expr === 'n') { arm = K.ARM.hip; }
        if (expr === 'tired') for (let i = 0; i < 2; i++) { const ph = (lt * 0.8 + i / 2) % 1; ctx.globalAlpha = 1 - ph; drop(MAN.x + (i ? 95 : -95), MAN.y - 300 + ph * 80, 0.28, C.cyan); ctx.globalAlpha = 1; }
        if (expr === 'sick') { eyes = 'closed'; mouth = 'flat'; frown = true; armL = K.ARM.mouth; arm = K.ARM.hip; }
        if (expr === 'dizzy') { eyes = 'closed'; mouth = 'o'; frown = true; arm = K.ARM.down; }
        const sway = expr === 'tired' || expr === 'yawn' ? Math.sin(lt * 1.6) * 0.03 : expr === 'dizzy' ? Math.sin(lt * 2.4) * 0.07 : 0;
        ctx.save(); ctx.translate(MAN.x, MAN.y + 380); ctx.rotate(sway); ctx.translate(-MAN.x, -MAN.y - 380);
        K.man({ x: MAN.x + shake, y: MAN.y + Math.sin(lt * 2.2) * 3, s: MAN.s, arm, armL, eyes, mouth, brow, finger, smirk, frown, holding: hold });
        ctx.restore();
        if (sh) K.shockLines(MAN.x, MAN.y - 220, 110, clamp(lt * 4));
        if (expr === 'dizzy') for (let i = 0; i < 5; i++) { const a = lt * 3 + i / 5 * TAU; bigText('*', MAN.x + Math.cos(a) * 170, MAN.y - 330 + Math.sin(a) * 40, 60, C.yellow); }
        if (expr === 'sick') { ctx.globalAlpha = 0.35 + 0.15 * Math.sin(lt * 4); circle(MAN.x, MAN.y - 170, 110, C.leaf); ctx.globalAlpha = 1; for (let i = 0; i < 3; i++) { const ph = (lt * 0.6 + i / 3) % 1; ctx.globalAlpha = 1 - ph; bigText('~', MAN.x + 160 + i * 30, MAN.y - 250 - ph * 120, 70, C.leaf); ctx.globalAlpha = 1; } }
        if (expr === 'yawn') for (let i = 0; i < 3; i++) { const ph = (lt * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - ph; bigText('Z', MAN.x + 110 + ph * 120 + i * 10, MAN.y - 300 - ph * 160, 50 + i * 14, C.white); ctx.globalAlpha = 1; }
        if (label) K.pill(label, 1440, 600, 54, C.ink, C.white, pop(lt, 0.35));
      },
      cues(st) { if (label) cue(st + 0.4, 'pop', { gain: 0.5 }); if (expr === 'shock' || expr === 'wide') cue(st + 0.1, 'boing', { gain: 0.35 });  },
    };
  },
  xr([organ, label]) {
    return {
      cam: [900, 400], zoom: 0.08,
      draw(lt, d, t) {
        K.xray(t);
        const bx = 520, by = 440, s = 0.6, beat = Math.max(0, Math.sin(lt * 9)) ** 3;
        const GU = { gum0: [0.0, 0.0], gum1: [0.0, 0.3], gum2: [0.3, 0.78], gum3: [0.78, 1] }[organ]; let gp = null;
        if (GU) { const u = lerp(GU[0], GU[1], eio(seg(lt, 0.3, Math.max(1.2, d - 0.6)))); gp = K.foodAt(u); }
        K.man({ x: bx, y: by, s, xray: true, eyes: organ === 'head' ? 'closed' : 'n', mouth: organ === 'tongue' ? 'o' : organ === 'head' ? 'flat' : 'smile', brow: 0.3, frown: organ === 'head', inside: gp ? [gp[0], gp[1], lt] : null, pulse: organ === 'stomach' ? Math.max(0, Math.sin(lt * 4)) * 0.6 : 0 });
        const L2 = (x, y) => [bx + x * s, by + y * s];
        let target = L2(0, 0);
        ctx.save(); ctx.translate(bx, by); ctx.scale(s, s);
        if (organ === 'heart') { K.heart(30, -110, 0.42, beat); target = L2(30, -110); }
        if (organ === 'liver') { Q.liver(-50, -30, 0.38); target = L2(-50, -30); }
        if (organ === 'gut') { ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) line([[-100, 110 + i * 34], [100, 110 + i * 34]], C.pink, 26); target = L2(0, 145); }
        if (organ === 'adrenal') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 60 - 26, 90); ctx.lineTo(sd * 60, 50); ctx.lineTo(sd * 60 + 26, 90); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.globalAlpha = 0.6 + 0.4 * beat; ctx.fill(); ctx.globalAlpha = 1; } target = L2(60, 70); }
        if (organ === 'stomach') target = L2(20, 10);
        if (gp) target = L2(gp[0], gp[1]);
        if (organ === 'brain' || organ === 'head') target = L2(60, -400);
        if (organ === 'tongue') target = L2(20, -272);
        if (organ === 'body') { ctx.globalAlpha = 0.5 + 0.5 * beat; ctx.strokeStyle = C.yellow; ctx.lineWidth = 8; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -240); ctx.quadraticCurveTo(sd * 120, 0, sd * 60, 600); ctx.stroke(); } line([[0, -240], [0, 200]], C.yellow, 10); ctx.globalAlpha = 1; target = L2(0, -100); }
        ctx.restore();
        if (organ === 'head') for (let i = 0; i < 3; i++) { const ph = (lt * 1.2 + i / 3) % 1; ctx.globalAlpha = (1 - ph) * 0.9; ctx.beginPath(); ctx.arc(bx, by - 350 * s, 80 + ph * 120, 0, Math.PI * 2); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.stroke(); ctx.globalAlpha = 1; }
        const pk = pop(lt, 0.25, 0.3), PX = 1330, PY = 400;
        if (pk > 0) {
          ctx.globalAlpha = 0.6 * clamp(pk); ctx.setLineDash([14, 12]); line([target, [PX - 290, PY]], C.cyan, 6); ctx.setLineDash([]); ctx.globalAlpha = 1;
          ctx.save(); ctx.translate(PX, PY); ctx.scale(pk, pk);
          ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.cyan; ctx.stroke();
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 295, 0, Math.PI * 2); ctx.clip();
          if (organ === 'brain' || organ === 'head') Q.brain(0, -10, 1, organ === 'brain' ? 0.5 + 0.5 * Math.sin(lt * 3) : 0);
          if (organ === 'head') { ctx.globalAlpha = 0.35 + 0.3 * beat; ctx.beginPath(); ctx.arc(0, -20, 230, 0, Math.PI * 2); ctx.strokeStyle = C.red; ctx.lineWidth = 30; ctx.stroke(); ctx.globalAlpha = 1; }
          if (organ === 'heart') K.heart(0, 20, 1.6, beat);
          if (organ === 'liver') Q.liver(0, 20, 1.05);
          if (GU) { if (organ === 'gum2') { rr(-110, -320, 220, 640, 40); ctx.fillStyle = C.pink; ctx.fill(); for (let k = 0; k < 6; k++) { const y = -300 + ((lt * 140 + k * 110) % 660); rr(-120, y, 240, 22, 11); ctx.fillStyle = C.pinkDark; ctx.fill(); } } K.gum(0, organ === 'gum2' ? Math.sin(lt * 3) * 30 : 0, 3.2, Math.sin(lt * 1.5) * 0.3); }
          if (organ === 'stomach') K.stomach(20, 0, 2.1, Math.max(0, Math.sin(lt * 4)) * 0.6);
          if (organ === 'gut') { for (let i = 0; i < 4; i++) line([[-200, -120 + i * 80], [200, -120 + i * 80]], C.pink, 56); for (let i = 0; i < 4; i++) { const x = -200 + ((lt * 160 + i * 110) % 400); rr(x - 14, -134 + i * 80, 28, 28, 6); ctx.fillStyle = C.white; ctx.fill(); } }
          if (organ === 'adrenal') { ell(0, 150, 150, 100, C.pinkDark); ctx.beginPath(); ctx.moveTo(-160, 90); ctx.lineTo(0, -150); ctx.lineTo(160, 90); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); bigText('!', 0, 10, 130, C.white, 0, 1 + beat * 0.15); }
          if (organ === 'tongue') { ell(0, 60, 170, 120, C.pink); line([[0, 0], [0, 140]], C.pinkDark, 10); for (let i = 0; i < 9; i++) circle(-110 + rnd(i) * 220, 10 + rnd(i + 3) * 130, 10, C.pinkLight); K.warning(0, -150, 0.5 * (0.85 + 0.15 * beat)); }
          if (organ === 'body') { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + lt; line([[0, 0], [Math.cos(a) * 240, Math.sin(a) * 240]], C.yellow, 8); } circle(0, 0, 70, C.yellow); bigText('!', 0, 6, 110, C.white); }
          ctx.restore(); ctx.restore();
        }
        if (label) K.pill(label, 1330, 760, 54, C.ink, C.white, pop(lt, 0.5));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.5 }); if (organ === 'heart') cue(st + 0.2, 'heartbeat', { gain: 0.6 }); },
    };
  },
  stat([big, small]) {
    return {
      cam: [960, 420], zoom: 0.1,
      draw(lt) {
        Q.cream();
        K.burst(960, 380, 4.5, clamp((lt - 0.1) * 3) * (1 - clamp((lt - 0.8) * 2)));
        ctx.font = '900 280px Inter'; const bw = ctx.measureText(big).width; bigText(big, 960, 390, Math.min(280, 280 * 1500 / bw), C.yellow, -0.04, pop(lt, 0.1, 0.3));
        K.pill(small, 960, 650, 64, C.ink, C.white, pop(lt, 0.45));
      },
      cues(st) { cue(st + 0.12, 'thud', { gain: 0.6 }); cue(st + 0.48, 'pop', { gain: 0.5 }); },
    };
  },
  clock([label]) {
    return {
      cam: [900, 430],
      draw(lt) { Q.cream(); K.stopwatch(620, 470, 1.05, lt * 2.2); K.pill(label, 1320, 460, 66, C.ink, C.white, pop(lt, 0.3)); },
      cues(st, d) { for (let k = 0.3; k < Math.min(d, 3); k += 0.6) cue(st + k, 'tock', { gain: 0.35 }); cue(st + 0.3, 'pop', { gain: 0.4 }); },
    };
  },
  warn([text]) {
    return {
      cam: [960, 430],
      draw(lt) { Q.cream(); K.warning(520, 440, 1.3 * pop(lt, 0.05, 0.3) * (1 + 0.04 * Math.sin(lt * 8))); Q.card(text, 1200, 440, 900, 240, 80, 0.02, pop(lt, 0.3)); },
      cues(st) { cue(st + 0.08, 'thud', { gain: 0.5 }); cue(st + 0.32, 'pop', { gain: 0.4 }); },
    };
  },
  myth([text]) {
    return {
      cam: [960, 440], zoom: 0.08,
      draw(lt) {
        Q.cream();
        Q.card(text, 960, 450, 1000, 300, 120, -0.03, pop(lt, 0.05, 0.3));
        K.pill('MYTH?', 960, 220, 50, C.red, C.white, pop(lt, 0.3));
        if (lt > 1.0) K.redX(960, 450, lerp(1.6, 0.9, eo(seg(lt, 1.0, 1.2))), 1);
      },
      cues(st) { cue(st + 1.08, 'slam', { gain: 0.7 }); },
    };
  },
  truth([text]) {
    return {
      cam: [960, 440], zoom: 0.08,
      draw(lt) { Q.cream(); Q.card(text, 1080, 440, 1100, 280, 100, 0.02, pop(lt, 0.05, 0.3)); Q.checkMark(330, 430, 0.9 * pop(lt, 0.5, 0.3)); },
      cues(st) { cue(st + 0.55, 'sparkle', { gain: 0.4, dur: 0.8 }); },
    };
  },
  chap([n, title, sub]) {
    return {
      cam: [960, 470], zoom: 0.05,
      draw(lt, d, t) {
        Q.navyBg(t);
        K.pill('CHAPTER ' + n, 960, 250, 46, C.cyan, C.navy, pop(lt, 0.05));
        ctx.font = '900 170px Inter'; const tw = ctx.measureText(title).width; bigText(title, 960, 440, Math.min(170, 170 * 1500 / tw), C.white, 0, pop(lt, 0.2, 0.3));
        K.pill(sub, 960, 640, 56, C.yellow, C.ink, pop(lt, 0.45));
        for (let i = 0; i < 9; i++) circle(960 + (i - 4) * 46, 790, i + 1 === +n ? 14 : 9, i + 1 <= +n ? C.cyan : '#2B3D5A');
        tissueBox(260, 800 + Math.sin(t * 2) * 10, 0.8, t);
      },
      cues(st) { cue(st + 0.2, 'zip', { gain: 0.4 }); cue(st + 0.48, 'pop', { gain: 0.4 }); },
    };
  },
  cups([n, label]) {
    const N = +n;
    return {
      cam: [960, 430],
      draw(lt, d, t) {
        Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 560, W + 600, 30);
        for (let i = 0; i < N; i++) { const k = pop(lt, 0.1 + i * 0.18, 0.25); if (k > 0) { const x = 960 + (i - (N - 1) / 2) * 280; ctx.save(); ctx.translate(x, 480); ctx.scale(k, k); Q.cup(0, 0, 1.15, t + i); ctx.restore(); } }
        K.pill(label, 960, 720, 60, C.ink, C.white, pop(lt, 0.25 + N * 0.18));
      },
      cues(st) { for (let i = 0; i < N; i++) cue(st + 0.12 + i * 0.18, 'pop', { gain: 0.35 }); },
    };
  },
  heart([label]) {
    return {
      cam: [960, 400], zoom: 0.1,
      draw(lt, d, t) {
        Q.navyBg(t);
        const bt = (lt * 1.9) % 1, beat = Math.max(0, 1 - bt * 5);
        K.heart(960, 420, 2.4, beat);
        ctx.beginPath(); for (let x = 0; x <= W; x += 8) { const ph = ((x / 300 - lt * 1.9) % 1 + 1) % 1, y = 770 - (ph > 0.45 && ph < 0.5 ? 130 : ph > 0.5 && ph < 0.55 ? -50 : 0); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.stroke();
        K.pill(label, 960, 120, 56, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st, d) { for (let k = 0.05; k < d; k += 1 / 1.9) cue(st + k, 'heartbeat', { gain: 0.45 }); },
    };
  },
  stom([label]) {
    return {
      cam: [960, 450], zoom: 0.1,
      draw(lt, d, t) {
        fillAll(C.stomachBgDark); ctx.save(); ctx.translate(-66, -230); ctx.scale(1.9, 0.78); K.insideStomach(t, label === 'ACID UP' ? clamp(0.3 + lt * 0.25) : 0.5); ctx.restore();
        for (let i = 0; i < 10; i++) { const ph = (lt * 0.5 + rnd(i)) % 1; crystal(300 + rnd(i + 2) * 1300, lerp(-60, 700, ph), 40, t + i); }
        K.pill(label, 960, 110, 56, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st, d) { cue(st + 0.2, 'bubbles', { gain: 0.35, dur: Math.min(d, 3) }); cue(st + 0.5, 'plop', { gain: 0.4 }); },
    };
  },
  blood([label]) {
    return {
      cam: [960, 470], zoom: 0.12,
      draw(lt, d, t) { Q.vessel(t, 0); K.pill(label, 960, 110, 56, C.white, C.ink, pop(lt, 0.3)); },
      cues(st, d) { cue(st + 0.2, 'slide', { gain: 0.3, dur: Math.min(d, 2) }); },
    };
  },
  gut([label]) {
    const G = K.makeGut({ L: 360, R: 1560, r: 66, y0: 230, rows: 5 });
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        K.xray(t); G.draw();
        for (let k = 0; k < 6; k++) { const [x, y] = G.at(((lt / Math.max(d, 1)) * 0.6 + k * 0.15) % 1); drop(x, y, 0.35); }
        K.pill(label, 960, 90, 54, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st, d) { cue(st + 0.2, 'slide', { gain: 0.3, dur: Math.min(d, 2) }); cue(st + 0.35, 'pop', { gain: 0.4 }); },
    };
  },
  lock([mode, label]) {
    const xs = [360, 660, 960, 1260, 1560];
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        fillAll(C.bg);
        let rx = xs, rs = [];
        if (mode === 'more') { rx = [210, 450, 690, 930, 1170, 1410, 1650]; rs = rx.map((_, i) => (i % 2 ? pop(lt, 0.6 + i * 0.25, 0.3) : 1)); }
        Q.membrane(720, rx, t, rs);
        const SY = 650;
        if (mode === 'tired') {
          rx.forEach((x, i) => { const k = eio(seg(lt, 0.3 + i * 0.35, 1.0 + i * 0.35)); Q.mol(lerp(x + 140, x, k), lerp(160, SY, k), 1, (1 - k) * 2, 'ado'); });
          const dim = clamp((lt - 1.5) / 2); ctx.globalAlpha = 0.12 * dim; ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.globalAlpha = 1;
        }
        if (mode === 'block' || mode === 'bounce' || mode === 'more') {
          rx.forEach((x, i) => { if (mode === 'more' && i % 2) return; const k = mode === 'block' ? eio(seg(lt, 0.2 + i * 0.2, 0.8 + i * 0.2)) : 1; Q.mol(lerp(x - 120, x, k), lerp(160, SY, k), 1, (1 - k) * -2, 'caf'); });
          if (mode !== 'more') for (let i = 0; i < 4; i++) { const ph = (lt * 0.6 + i * 0.25) % 1, x = 510 + i * 300, y = 220 + (1 - Math.abs(Math.sin(ph * Math.PI))) * 280; Q.mol(x + Math.sin(ph * 6) * 30, y, 0.9, ph * 6, 'ado'); }
          if (mode === 'bounce') bigText('BLOCKED', 960, 200, 90, C.white, -0.03, pop(lt, 0.3));
        }
        if (mode === 'flood') {
          rx.forEach((x, i) => { const up = eio(seg(lt, 0.2 + i * 0.12, 1.0 + i * 0.12)); Q.mol(x, lerp(SY, -150, up), 1, up * 3, 'caf');
            const dn = eio(seg(lt, 0.9 + i * 0.12, 1.5 + i * 0.12)); Q.mol(lerp(x + 120, x, dn), lerp(-80, SY, dn), 1, (1 - dn) * 3, 'ado'); });
          for (let i = 0; i < 8; i++) { const ph = (lt * 0.5 + rnd(i)) % 1; Q.mol(rnd(i + 3) * W, lerp(-80, 420, ph), 0.8, ph * 5 + i, 'ado'); }
          const dim = clamp((lt - 1.8) / 1.5); ctx.globalAlpha = 0.3 * dim; ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.globalAlpha = 1;
        }
        Q.mol(90, 80, 0.5, 0, 'ado'); K.pill('ADENOSINE', 270, 80, 30, C.pinkDark, C.white);
        Q.mol(90, 160, 0.5, 0, 'caf'); K.pill('CAFFEINE', 255, 160, 30, Q.CO.coffeeDark, C.white);
        K.pill(label, 1580, 90, 46, C.ink, C.white, pop(lt, 0.4));
      },
      cues(st) { for (let i = 0; i < 5; i++) cue(st + (mode === 'tired' ? 1.0 + i * 0.35 : 0.8 + i * 0.2), 'plop', { gain: 0.25 }); },
    };
  },
  curve([mode, label]) {
    return {
      cam: [960, 470], zoom: 0.06,
      draw(lt, d, t) {
        Q.cream();
        let upto = 24, marker = null, bed = null;
        if (mode === 'rise') { upto = lerp(0.05, 24, eio(seg(lt, 0.2, Math.max(1, d - 0.5)))); marker = upto; }
        if (mode === 'peak') { upto = lerp(0.05, 0.75, eio(seg(lt, 0.1, 1.2))); marker = upto; }
        if (mode === 'half') { upto = lerp(0.75, 5.75, eio(seg(lt, 0.1, 1.6))); marker = upto; }
        if (mode === 'bed') { upto = lerp(0.05, 6, eio(seg(lt, 0.1, 1.6))); marker = upto; bed = 6; }
        Q.chart(upto, marker, t, bed);
        K.pill(label, 1420, 100, 46, C.ink, C.white, pop(lt, 0.4));
        if (mode === 'half' && lt > 1.6) K.pill('50% LEFT', lerp(260, 1660, 5.75 / 24) + 200, 430, 42, C.yellow, C.ink, pop(lt, 1.6));
      },
      cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.4 }); cue(st + 0.42, 'pop', { gain: 0.4 }); },
    };
  },
  bars([a, av, b, bv]) {
    const num0 = (v) => parseFloat(v) * (/MIN/.test(v) ? 60 : 1);
    const num = (v) => (isNaN(num0(v)) ? (v === av ? 1 : 0.35) : num0(v));
    const m = Math.max(num(av), num(bv));
    return { cam: [960, 430], draw(lt, d, t) {
      Q.cream(); const p = eo(seg(lt, 0.2, 1.2));
      const row = (label, val, frac, y, col, at) => {
        ctx.font = '900 64px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(label, 520, y);
        rr(570, y - 65, 1100, 130, 65); ctx.fillStyle = C.floor; ctx.fill();
        const k = eo(seg(lt, at, at + 0.9)); rr(570, y - 65, Math.max(130, 1100 * frac * k), 130, 65); ctx.fillStyle = col; ctx.fill();
        bigText(val, 570 + Math.max(130, 1100 * frac * k) + 150, y, 64, C.yellow, 0, pop(lt, at + 0.6));
      };
      row(a, av, num(av) / m * 0.82, 300, C.cyan, 0.2); row(b, bv, num(bv) / m * 0.82, 580, C.red, 0.7);
    }, cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1 }); cue(st + 0.9, 'pop', { gain: 0.35 }); } };
  },
  liver([label]) {
    return {
      cam: [960, 430], zoom: 0.1,
      draw(lt, d, t) {
        K.xray(t); Q.liver(860, 480, 2.3);
        for (let i = 0; i < 4; i++) {
          const ph = (lt * 0.45 + i * 0.25) % 1, x = lerp(1950, 1130, ph), y = 400 + (i - 1.5) * 50;
          if (ph < 0.85) Q.mol(x, y, 0.8, ph * 4, 'caf'); else for (let k = 0; k < 3; k++) circle(x - 60 - k * 40, y + (k - 1) * 40, 14 * (1 - (ph - 0.85) * 6), Q.CO.coffee);
        }
        K.chomper(1060, 430, 120, 0.15 + Math.abs(Math.sin(lt * 7)) * 0.5, false);
        K.pill(label, 960, 110, 56, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st, d) { for (let k = 0.3; k < Math.min(d, 3); k += 0.45) cue(st + k, 'pop', { gain: 0.25 }); },
    };
  },
  bed([label]) {
    return {
      cam: [800, 520], zoom: 0.08,
      draw(lt, d, t) {
        const sleepy = label === 'LIGHTER SLEEP';
        const tab = /TABLET|REM/.test(label);
        Q.bedScene(t, sleepy ? 'closed' : 'wide', Math.sin(lt * 1.3));
        if (sleepy) for (let i = 0; i < 3; i++) { const ph = (lt * 0.5 + i / 3) % 1; ctx.globalAlpha = (1 - ph) * 0.8; bigText('z', 420 + ph * 100, 420 - ph * 140, 50, C.white); ctx.globalAlpha = 1; }
        
        if (tab) { ctx.globalAlpha = 0.25 + 0.05 * Math.sin(lt * 5); circle(400, 540, 170, C.cyan); ctx.globalAlpha = 1; ctx.save(); ctx.translate(400, 430); ctx.rotate(0.5); smallPhone(0, 0, 0.6, t); ctx.restore(); }
        K.pill(label, 960, 110, 56, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.35 }); },
    };
  },
  plant([label]) {
    return {
      cam: [960, 430],
      draw(lt) {
        Q.cream();
        line([[150, 620], [700, 440], [1300, 380], [1800, 250]], '#4E7A3A', 26);
        for (let i = 0; i < 6; i++) { const x = 300 + i * 260, y = 560 - i * 55; ell(x, y - 90, 48, 105, C.leaf, 0.6); ell(x + 40, y + 70, 40, 90, C.leaf, -0.7); for (let k = 0; k < 3; k++) circle(x + 50 + k * 26, y + 10 + (k % 2) * 20, 22, C.red); }
        const k = eo(clamp(lt / 1.5)), fly = Math.max(0, lt - 1.6);
        Q.bug(lerp(1750, 1250, k) + fly * 900, 600 - fly * 300, 1);
        if (lt > 1.5 && lt < 2.4) K.redX(1250, 600, 0.35, 1);
        K.pill(label, 960, 110, 56, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st) { cue(st + 1.5, 'slam', { gain: 0.4 }); cue(st + 1.7, 'zip', { gain: 0.4 }); },
    };
  },
  run([label]) {
    return {
      cam: [900, 420],
      draw(lt) {
        Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 790, W + 600, 400);
        for (let i = 0; i < 9; i++) { const x = ((i * 260 - lt * 900) % 2340 + 2340) % 2340 - 200; ctx.fillStyle = C.gumEdge; ctx.fillRect(x, 850, 120, 16); }
        const sw = Math.sin(lt * 4);
        K.man({ x: 800, y: 420 - Math.abs(sw) * 10, s: 0.6, arm: K.armPose(K.ARM.wave, K.ARM.point, (sw + 1) / 2), armL: K.armPose(K.ARM.point, K.ARM.wave, (sw + 1) / 2), mouth: 'grin', brow: 0.6, eyes: 'wide' });
        K.speedLines(640, 380, 0.8);
        K.pill(label, 1420, 300, 60, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.2, 'zip', { gain: 0.35 }); },
    };
  },
  cal([big, small]) {
    return { cam: [960, 450], draw(lt) {
      Q.cream();
      const y = lerp(-500, 500, eob(seg(lt, 0, 0.45)));
      ctx.save(); ctx.translate(700, y); ctx.scale(0.85, 0.85);
      rr(-300, -340, 600, 680, 46); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
      rr(-300, -340, 600, 170, [46, 46, 0, 0]); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
      for (const bx of [-150, 150]) { rr(bx - 18, -390, 36, 100, 18); ctx.fillStyle = C.ink; ctx.fill(); }
      ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      let fs = 260; ctx.font = `900 ${fs}px Inter`; while (ctx.measureText(big).width > 520) { fs -= 8; ctx.font = `900 ${fs}px Inter`; }
      ctx.fillText(big, 0, 90);
      ctx.restore();
      K.pill(small, 1400, 500, 60, C.ink, C.white, pop(lt, 0.45));
    }, cues(st) { cue(st + 0.4, 'thud', { gain: 0.5 }); cue(st + 0.5, 'pop', { gain: 0.35 }); } };
  },
  sub() {
    return {
      cam: [960, 450], zoom: 0.05,
      draw(lt, d, t) {
        Q.navyBg(t);
        bigText('ALPHALOGICS', 960, 300, 150, C.cyan, 0, pop(lt, 0.1, 0.3));
        const k = pop(lt, 0.5, 0.3) * (1 + 0.04 * Math.sin(lt * 6));
        if (k > 0) { ctx.save(); ctx.translate(960, 560); ctx.scale(k, k); rr(-330, -80, 660, 160, 80); ctx.fillStyle = C.red; ctx.fill();
          ctx.font = '900 80px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SUBSCRIBE', 0, 4); ctx.restore(); }
        K.pill('A NEW WHAT-IF EVERY DAY', 960, 760, 48, C.yellow, C.ink, pop(lt, 0.9));
        tissueBox(330, 700 + Math.sin(t * 2) * 10, 1, t);
      },
      cues(st) { cue(st + 0.5, 'pop', { gain: 0.5 }); cue(st + 0.9, 'sparkle', { gain: 0.4, dur: 1 }); },
    };
  },

  ban([mode, a1, a2]) {
    const label = (mode === 'pile') ? a2 : a1;
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        const P = (txt, x = 960, y = 130, col = C.ink, fg = C.white) => txt && K.pill(txt, x, y, 56, col, fg, pop(lt, 0.35));
        if (mode === 'one') { Q.cream(); const k = pop(lt, 0.05, 0.35); banana(560, 430, 1.3 * k, -0.25 + Math.sin(lt * 1.5) * 0.05, 1, t, { glow: 1 }); ctx.font = '900 110px Inter'; const lw = ctx.measureText(label).width; bigText(label, 1400, 430, Math.min(110, 110 * 760 / lw), C.yellow, -0.03, pop(lt, 0.4, 0.3)); return; }
        if (mode === 'bunch') { Q.cream(); line([[960, -40], [960, 180]], '#7A5A2A', 26); const sw = Math.sin(lt * 1.6) * 0.06; ctx.save(); ctx.translate(960, 160); ctx.rotate(sw); for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) banana(-160 + k * 110 - r * 50, 140 + r * 140, 0.85, -1.4 + k * 0.25, 1, t); ctx.restore(); P(label, 1500, 300, C.red); return; }
        if (mode === 'plate') { Q.cream(); ctx.fillStyle = '#C8734A'; ctx.fillRect(-300, 560, W + 600, 700); plate(960, 640, 1.2); for (let k = 0; k < 3; k++) { const p = pop(lt, 0.1 + k * 0.35, 0.3); if (p > 0) banana(800 + k * 160, 600 - k * 20, 0.75 * p, -0.2 + k * 0.2, 1, t); }
          ['BREAKFAST', 'LUNCH', 'DINNER'].forEach((w, i) => K.pill(w, 520 + i * 440, 180, 44, C.white, C.ink, pop(lt, 0.1 + i * 0.35))); P(label, 960, 300, C.red); return; }
        if (mode === 'pile') { Q.cream(); const N = +a1; const cols = 5, rows = Math.ceil(N / cols); for (let i = 0; i < N; i++) { const p = pop(lt, 0.1 + i * Math.min(0.12, 2.2 / N), 0.2); if (p <= 0) continue; const c = i % cols, r = Math.floor(i / cols); banana(240 + c * 260, 170 + r * 165, 0.55 * p, -0.15 + (i % 3) * 0.1, 1, t); }
          const cnt = Math.min(N, Math.floor(clamp((lt - 0.1) / Math.min(0.12 * N, 2.2)) * N + 0.0001)); bigText(String(Math.max(1, cnt)), 1640, 330, 200, C.yellow, 0, pop(lt, 0.1)); P(label, 1640, 560, C.ink); return; }
        if (mode === 'peel') { Q.cream(); const o = eio(seg(lt, 0.3, 1.6)); peeled(760, 520, 1.25, o, Math.sin(lt * 2) * 0.03); P(label, 1400, 460); return; }
        if (mode === 'peels') { Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 780, W + 600, 400); rr(760, 380, 400, 420, 30); ctx.fillStyle = '#6E7C8A'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); for (let i = 0; i < 5; i++) line([[820 + i * 70, 430], [820 + i * 70, 760]], '#5A6774', 8);
          const n = Math.floor(clamp(lt / 2.5) * 14); for (let i = 0; i < n; i++) peelSkin(800 + rnd(i) * 320, 400 - (i % 4) * 30 - rnd(i + 5) * 40, 0.6, rnd(i + 2) * 2 - 1);
          for (let i = 0; i < 3; i++) { const ph = (lt * 0.9 + i / 3) % 1; peelSkin(lerp(300, 950, ph), lerp(200, 380, ph) - Math.sin(ph * Math.PI) * 150, 0.55, ph * 6); } P(label, 1500, 200); return; }
        if (mode === 'sugar') { Q.cream(); banana(620, 460, 1.2, -0.2, 1.2, t); bigText('=', 1000, 470, 140, C.yellow, 0, pop(lt, 0.3)); const n = 4; for (let i = 0; i < n; i++) { const p = pop(lt, 0.5 + i * 0.25, 0.25); if (p > 0) sugarCube(1220 + (i % 2) * 110, 560 - Math.floor(i / 2) * 100 - (i % 2) * 10, 1.2 * p); } P(label, 960, 140); return; }
        if (mode === 'ripe') { Q.cream(); const xs = [440, 960, 1480]; [0, 1, 2].forEach((r, i) => { const p = pop(lt, 0.1 + i * 0.4, 0.3); if (p > 0) banana(xs[i], 420, 0.95 * p, -0.2, r, t); if (i < 2) K.arrow(xs[i] + 230, 520, 70, 0, pop(lt, 0.3 + i * 0.4)); });
          K.pill('STARCH', 440, 700, 46, C.leaf, C.white, pop(lt, 0.3)); K.pill('SUGAR', 1480, 700, 46, C.yellow, C.ink, pop(lt, 1.1)); P(label, 960, 120); return; }
        if (mode === 'spotty') { Q.cream(); K.burst(800, 440, 3.5, 0.6); banana(800, 400, 1.7, -0.2 + Math.sin(lt * 2) * 0.04, 2, t, { glow: 1 }); for (let i = 0; i < 5; i++) { const ph = (lt * 0.7 + i / 5) % 1; ctx.globalAlpha = 1 - ph; bigText('+', 500 + i * 140, 220 - ph * 120, 60, C.yellow); ctx.globalAlpha = 1; } P(label, 1500, 700); return; }
        if (mode === 'green') { K.xray(t); banana(800, 420, 1.6, -0.2, 0, t); for (let i = 0; i < 14; i++) { const x = 520 + rnd(i) * 560, y = 420 + rnd(i + 4) * 120 - Math.abs(rnd(i) - 0.5) * 120; ctx.globalAlpha = 0.85; circle(x, y, 16 + 4 * Math.sin(t * 3 + i), C.white); ctx.globalAlpha = 1; } K.tag('STARCH', 1350, 220, 900, 440, 44, pop(lt, 0.5)); P(label, 1450, 700, C.cyan, C.ink); return; }
        if (mode === 'microbes') { fillAll('#3A1F3A'); for (let i = 0; i < 2; i++) { ctx.fillStyle = i ? C.pinkDark : C.pink; ctx.beginPath(); ctx.moveTo(-300, i ? 1100 : -200); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, (i ? 880 : 90) + Math.sin(x / 90 + t) * 30); ctx.lineTo(W + 300, i ? 1100 : -200); ctx.closePath(); ctx.fill(); }
          for (let i = 0; i < 8; i++) { const y = 250 + rnd(i) * 520, x = ((rnd(i + 3) * W + lt * 60) % (W + 200)) - 100; ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(i) * 3); line([[-90, 0], [-30, -20], [30, 10], [90, -5]], '#C9E07A', 12); ctx.restore(); }
          const cols = ['#7ED957', '#4FD1E8', '#FFD43B', '#F29AA7']; const nM = mode === 'microbes' ? 14 : 0; for (let i = 0; i < nM; i++) { const x = 150 + rnd(i + 11) * 1620 + Math.sin(t + i) * 30, y = 240 + rnd(i + 21) * 560 + Math.cos(t * 0.8 + i) * 20; microbe(x, y, 0.9, t, cols[i % 4], i); }
          for (let i = 0; i < 10; i++) { const ph = (lt * 0.5 + rnd(i + 30)) % 1; ctx.globalAlpha = 0.7 * (1 - ph); ctx.beginPath(); ctx.arc(200 + rnd(i + 40) * 1500, 800 - ph * 650, 14 + ph * 26, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.stroke(); ctx.globalAlpha = 1; }
          P(label, 960, 150, C.white, C.ink); return; }
        if (mode === 'k') { Q.cream(); banana(700, 460, 1.4, -0.2, 1, t); for (let i = 0; i < 8; i++) { const ph = (lt * 0.4 + i / 8) % 1; ctx.globalAlpha = Math.min(1, (1 - ph) * 2); kIon(lerp(800, 1500, ph) + Math.sin(ph * 6 + i) * 40, 460 - (i - 3.5) * 60 * ph - 40, 1.4); ctx.globalAlpha = 1; } P(label, 960, 130, '#8E5BD9'); return; }
        if (mode === 'geiger') { Q.cream(); banana(600, 600, 0.9, -0.2, 1, t); geiger(1200, 420, 1.1, lt); trefoil(600, 300, 70 * pop(lt, 0.4)); P(label, 960, 130); return; }
        if (mode === 'plane') { ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600); for (let i = 0; i < 4; i++) ell(((rnd(i) * W - lt * 120) % W + W) % W, 150 + i * 180, 140, 40, C.white); plane(lerp(500, 720, clamp(lt / 4)), 330, 1.0);
          const p = eo(seg(lt, 0.3, 1.5)); rr(300, 640, 1100 * p, 90, 45); ctx.fillStyle = C.red; ctx.fill(); rr(300, 780, Math.max(90, 440 * p), 90, 45); ctx.fillStyle = C.yellow; ctx.fill();
          K.pill('FLIGHT ~35 µSv', 300 + 1100 * p + 230, 685, 40, C.white, C.ink, pop(lt, 1.2)); K.pill('7 BANANA DAYS ~14 µSv', 300 + Math.max(90, 440 * p) + 330, 825, 40, C.white, C.ink, pop(lt, 1.4)); P(label, 1450, 200); return; }
        if (mode === 'missing') { Q.cream(); const items = ['PROTEIN', 'FAT', 'CALCIUM', 'IRON', 'VITAMIN B12', 'SODIUM']; items.forEach((w, i) => { const c = i % 2, r = Math.floor(i / 2), x = 560 + c * 800, y = 250 + r * 230, p = pop(lt, 0.1 + i * 0.25, 0.25);
          if (p > 0) { K.pill(w, x, y, 60, C.white, C.ink, p); if (lt > 0.35 + i * 0.25) K.redX(x - 300, y, 0.28, 1); } }); return; }
        if (mode === 'fade') { Q.cream(); const f = eio(seg(lt, 0.2, Math.max(1, d - 0.4))); ctx.save(); ctx.filter = `saturate(${1 - f * 0.9}) brightness(${1 - f * 0.25})`; banana(700, 450, 1.4, -0.2, 1, t); ctx.restore();
          rr(1250, 200, 120, 520, 60); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); const lv = 1 - f * 0.8; ctx.save(); rr(1258, 208, 104, 504, 52); ctx.clip(); ctx.fillStyle = lv > 0.4 ? C.leaf : C.red; ctx.fillRect(1250, 720 - 520 * lv, 120, 520 * lv); ctx.restore();
          K.pill('ENJOYMENT', 1310, 800, 44, C.ink, C.white, 1); bigText(lv > 0.5 ? ':)' : ':(', 1310, 130, 80, C.ink, 0, 1); P(label, 700, 130, C.red); return; }
        if (mode === 'dessert') { Q.cream(); K.stomach(600, 480, 1.6, 0.3); K.pill('FULL', 600, 820, 50, C.ink, C.white, 1); const p = pop(lt, 0.4, 0.35); if (p > 0) cake(1320, 460, 1.4 * p); P(label, 1320, 720, C.yellow, C.ink); return; }
        if (mode === 'plant') { ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.fillStyle = '#7FB069'; ctx.fillRect(-300, 840, W + 600, 400); bananaPlant(700, 860, 0.78, t); K.tag('HERB', 1250, 380, 760, 560, 50, pop(lt, 0.4)); K.tag('BERRY', 1350, 640, 790, 480, 50, pop(lt, 0.9)); P(label, 1450, 160, C.ink); return; }
        if (mode === 'clone' || mode === 'wilt') { ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.fillStyle = mode === 'wilt' ? '#9A7B4F' : '#7FB069'; ctx.fillRect(-300, 820, W + 600, 400);
          for (let i = 0; i < 5; i++) { const wl = mode === 'wilt' ? clamp((lt - 0.3 - i * 0.35) / 1.2) : 0; const p = mode === 'clone' ? pop(lt, 0.1 + i * 0.2, 0.3) : 1; if (p > 0) bananaPlant(260 + i * 350, 840, 0.62 * p, t + i * 0.01, wl, false); if (mode === 'clone' && i < 4 && lt > 0.4 + i * 0.2) bigText('=', 435 + i * 350, 560, 70, C.yellow); }
          if (mode === 'wilt') for (let i = 0; i < 12; i++) { const x = 100 + rnd(i) * 1700, y = 880 + rnd(i + 2) * 160; ctx.globalAlpha = clamp(lt - 0.5); circle(x, y, 18 + rnd(i) * 14, '#C04A9A'); ctx.globalAlpha = 1; }
          if (mode === 'wilt') K.pill('FUNGUS IN SOIL', 1500, 220, 40, '#C04A9A', C.white, pop(lt, 0.6));
          P(label, 960, 110, mode === 'wilt' ? C.red : C.ink); return; }
        if (mode === 'lab') { Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 700, W + 600, 500);
          rr(560, 260, 110, 440, 55); ctx.fillStyle = 'rgba(79,209,232,0.25)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); bananaPlant(615, 650, 0.28, t, 0, false); ctx.fillStyle = '#C9A66B'; ctx.fillRect(566, 600, 98, 94);
          ctx.beginPath(); ctx.moveTo(1080, 300); ctx.lineTo(1080, 450); ctx.lineTo(960, 690); ctx.lineTo(1320, 690); ctx.lineTo(1200, 450); ctx.lineTo(1200, 300); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
          ctx.save(); ctx.beginPath(); ctx.moveTo(1080, 450); ctx.lineTo(960, 690); ctx.lineTo(1320, 690); ctx.lineTo(1200, 450); ctx.closePath(); ctx.clip(); ctx.fillStyle = C.leaf; ctx.fillRect(900, 520 + Math.sin(t * 3) * 6, 500, 300); ctx.restore();
          for (let i = 0; i < 4; i++) { const ph = (lt * 0.6 + i / 4) % 1; ctx.globalAlpha = 1 - ph; circle(1140 + Math.sin(i + t) * 30, 430 - ph * 200, 14, C.leaf); ctx.globalAlpha = 1; }
          ell(1560, 660, 170, 50, '#DCE3EA'); ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(1560, 660, 170, 50, 0, 0, TAU); ctx.stroke(); for (let i = 0; i < 5; i++) circle(1490 + i * 34, 655 + (i % 2) * 10, 12, '#C04A9A'); K.redX(1560, 650, 0.3, pop(lt, 0.8));
          P(label, 960, 120); return; }
      },
      cues(st, d) {
        cue(st + 0.35, 'pop', { gain: 0.35 });
        if (mode === 'pile') { const N = +a1; for (let i = 0; i < Math.min(N, 12); i++) cue(st + 0.1 + i * Math.min(0.12, 2.2 / N), 'plop', { gain: 0.2 }); }
        if (mode === 'geiger') for (let k = 0.2; k < Math.min(d, 4); k += 0.13 + rnd(k * 10) * 0.25) cue(st + k, 'tock', { gain: 0.18 });
        if (mode === 'sugar') for (let i = 0; i < 4; i++) cue(st + 0.5 + i * 0.25, 'plop', { gain: 0.25 });
        if (mode === 'microbes') cue(st + 0.3, 'bubbles', { gain: 0.25, dur: Math.min(d, 3) });
        if (mode === 'wilt') cue(st + 0.6, 'slide', { gain: 0.3, dur: 1.5 });
        if (mode === 'missing') for (let i = 0; i < 6; i++) cue(st + 0.35 + i * 0.25, 'tock', { gain: 0.3 });
        if (mode === 'peel') cue(st + 0.4, 'zip', { gain: 0.35 });
      },
    };
  },

  // ───────── seawater templates ─────────
  sea([mode, label]) {
    return {
      cam: mode === 'wide' ? [960, 470] : [900, 460], zoom: mode === 'wide' ? 0.12 : 0.07,
      draw(lt, d, t) {
        const night = mode === 'night';
        if (mode === 'beach') {
          ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 700); sun(1600, 150, 70, t);
          waves(380, t, SEA, 8, 0.8); waves(560, t, SEA2, 16, 1.4, 1);
          const sw = lerp(0, 1, eio(seg(lt, 0.8, 1.4)));
          // swimmer head in the water, a wave splashing over
          circle(860, 590, 80, C.skin); ctx.fillStyle = C.hair; ctx.beginPath(); ctx.arc(860, 575, 82, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
          circle(835, 585, 9, C.ink); circle(885, 585, 9, C.ink); ell(860, 625, 22, sw > 0.2 ? 16 : 8, C.mouth);
          for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.25; circle(860 + 160 * Math.cos(a) + Math.sin(t * 5 + i) * 6, 560 + 120 * Math.sin(a) - sw * 30, 26 - i * 2, C.white); }
          waves(650, t * 1.4, SEA3, 22, 1.8, 2);
          ctx.fillStyle = SAND; ctx.beginPath(); ctx.moveTo(-300, 1100); ctx.lineTo(-300, 820); ctx.quadraticCurveTo(700, 760, 2300, 860); ctx.lineTo(2300, 1100); ctx.closePath(); ctx.fill();
          if (label) K.pill(label, 1440, 300, 54, C.yellow, C.ink, pop(lt, 0.35));
          return;
        }
        seaBg(t, night);
        if (night) { circle(1600, 140, 70, '#FFF6D0'); circle(1630, 120, 64, C.navy); }
        else if (mode !== 'rain') sun(1580, 150, mode === 'raft' ? 90 : 70, t, mode === 'raft' ? 1 : 0);
        if (mode === 'rain') { for (const [cx, cy] of [[500, 120], [1000, 90], [1500, 140]]) { for (const [dx, r] of [[-90, 70], [0, 100], [90, 75]]) circle(cx + dx, cy, r, '#9AA7B4'); }
          for (let i = 0; i < 40; i++) { const ph = (lt * 1.6 + rnd(i)) % 1; line([[rnd(i + 4) * W, 160 + ph * 700], [rnd(i + 4) * W - 10, 190 + ph * 700]], C.cyan, 6); } }
        if (mode === 'wide') {
          const k = 1 - 0.55 * eio(seg(lt, 0.1, 3));
          castaway(960, 560, 0.18 * k + 0.06, t, { arm: K.ARM.down, eyes: 'n', mouth: 'flat' });
        } else if (mode === 'raft' || mode === 'night') {
          castaway(800, 760, 0.42, t, { arm: K.ARM.hip, armL: K.ARM.down, eyes: night ? 'wide' : 'closed', mouth: night ? 'o' : 'flat', frown: !night, brow: night ? 1 : 0 });
          if (!night) for (let i = 0; i < 4; i++) { const ph = (lt * 0.7 + i / 4) % 1; ctx.globalAlpha = 0.5 * (1 - ph); ctx.beginPath(); for (let y = 0; y < 120; y += 10) ctx.lineTo(620 + i * 120 + Math.sin(y / 15 + t * 6) * 10, 300 - ph * 120 - y); ctx.strokeStyle = C.yellow; ctx.lineWidth = 6; ctx.stroke(); ctx.globalAlpha = 1; }
          if (night) { // mirage: glowing dashed island and ship
            ctx.globalAlpha = 0.5 + 0.4 * Math.sin(lt * 3); ctx.setLineDash([18, 14]); ctx.lineWidth = 8; ctx.strokeStyle = C.yellow;
            ctx.beginPath(); ctx.moveTo(1150, 430); ctx.quadraticCurveTo(1350, 250, 1550, 430); ctx.stroke(); ctx.beginPath(); ctx.moveTo(1340, 330); ctx.lineTo(1340, 220); ctx.stroke(); ctx.beginPath(); ctx.moveTo(1340, 230); ctx.quadraticCurveTo(1420, 200, 1450, 260); ctx.stroke();
            ctx.setLineDash([]); ctx.globalAlpha = 1; bigText('?', 1350, 160, 90, C.yellow, 0, pop(lt, 0.6));
          }
        } else if (mode === 'reach' || mode === 'scoop') {
          const sc = mode === 'scoop' ? (Math.sin(lt * 2.2 - 1.5) + 1) / 2 : eio(seg(lt, 0.2, 1.2)) * 0.15;
          const arm = mode === 'scoop' ? K.armPose(K.ARM.down, K.ARM.mouth, sc) : K.armPose(K.ARM.down, K.ARM.point, sc);
          castaway(760, 780, 0.44, t, { arm, eyes: 'n', mouth: mode === 'scoop' && sc > 0.8 ? 'o' : 'flat', brow: 0.4 });
          if (mode === 'scoop' && sc > 0.15) { const hx = 760 + lerp(176, 58, sc) * 0.44, hy = 780 - 620 * 0.44 + lerp(138, -262, sc) * 0.44; for (let k = 0; k < 3; k++) { const ph = (lt * 1.5 + k / 3) % 1; drop(hx + 10 + k * 8, hy + 20 + ph * 140, 0.22, C.cyan); } }
          if (mode === 'reach') for (let k = 0; k < 3; k++) { const ph = (lt * 0.8 + k / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.ellipse(900, 820, 40 + ph * 120, 12 + ph * 30, 0, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.stroke(); ctx.globalAlpha = 1; }
        } else if (mode === 'rain') {
          castaway(800, 780, 0.44, t, { arm: K.ARM.wave, armL: K.ARM.wave, eyes: 'n', mouth: 'grin', brow: 0.6 });
          ctx.save(); ctx.translate(800, 780 - 620 * 0.44 + Math.sin(t * 1.2) * 6 - 180); ell(0, 0, 150, 34, C.pot); ctx.restore();
        }
        if (label) K.pill(label, mode === 'wide' ? 960 : 1440, mode === 'wide' ? 240 : 560, 54, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st, d) { cue(st + 0.1, 'bubbles', { gain: 0.2, dur: Math.min(d, 2.5) }); if (label) cue(st + 0.4, 'pop', { gain: 0.35 }); },
    };
  },
  myth0([quote, who]) {
    return {
      cam: [960, 440], zoom: 0.06,
      draw(lt, d, t) {
        Q.cream();
        bigText('“', 330, 260, 300, C.cyan, 0, pop(lt, 0.05));
        Q.card(quote, 960, 450, 1250, 300, 96, -0.02, pop(lt, 0.1, 0.3));
        K.pill(who, 960, 720, 50, C.ink, C.white, pop(lt, 0.6));
      },
      cues(st) { cue(st + 0.15, 'thud', { gain: 0.45 }); cue(st + 0.65, 'pop', { gain: 0.35 }); },
    };
  },
  glass([mode, label]) {
    return {
      cam: [960, 460], zoom: 0.07,
      draw(lt, d, t) {
        Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 800, W + 600, 400);
        if (mode === 'plain' || mode === 'salt') {
          const gx = mode === 'salt' ? 640 : 760;
          const salt = mode === 'salt' ? eio(seg(lt, 0.3, 2.2)) : 0;
          glassCup(gx, 540, 1, 0.8, SEA, t, { ions: (lv, bot) => { for (let i = 0; i < 22; i++) { const y = lerp(lv + 30, bot - 20, rnd(i + 3)); const ph = (lt * 0.3 + rnd(i)) % 1; const up = salt > 0 ? lerp(y, lv - 10, clamp(salt * 1.4 - rnd(i) * 0.4)) : y; crystal(-120 + rnd(i) * 240 + Math.sin(t + i) * 6, up, 18, i + t * 0.5); } } });
          if (mode === 'salt') { // pile next to the glass
            const k = eio(seg(lt, 0.8, 2.4)); ctx.beginPath(); ctx.moveTo(1050, 800); ctx.quadraticCurveTo(1250, 800 - 280 * k, 1450, 800); ctx.closePath(); ctx.fillStyle = SALT; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gumEdge; ctx.stroke();
            for (let i = 0; i < 6; i++) crystal(1150 + rnd(i) * 200, 790 - rnd(i + 2) * 120 * k, 20, i);
          }
          if (label) K.pill(label, mode === 'salt' ? 1250 : 1380, mode === 'salt' ? 300 : 460, 58, C.ink, C.white, pop(lt, 0.4));
        }
        if (mode === 'spoons') {
          glassCup(330, 480, 0.8, 0.8, SEA, t);
          for (let i = 0; i < 6; i++) { const k = pop(lt, 0.2 + i * 0.22, 0.25); if (k > 0) { const x = 720 + (i % 3) * 320, y = 280 + Math.floor(i / 3) * 300; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25); ctx.scale(k, k); spoon(0, 0, 0.9, 1.4); ctx.restore(); } }
          if (label) K.pill(label, 1300, 120, 58, C.yellow, C.ink, pop(lt, 1.5));
        }
        if (mode === 'mg') {
          glassCup(620, 540, 1, 0.8, SEA, t, { ions: (lv, bot) => { const ION = [['Na', C.pink], ['Cl', C.leaf], ['Mg', C.yellow], ['SO4', C.cyan]]; for (let i = 0; i < 10; i++) { const [nm, col] = ION[i % 4]; const x = -110 + (i % 3) * 110 + Math.sin(t * 1.5 + i) * 14, y = lv + 60 + Math.floor(i / 3) * 80 + Math.cos(t + i) * 10; circle(x, y, 36, col); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.font = '900 26px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(nm, x, y + 1); } } });
          K.tag('MAGNESIUM', 1250, 300, 720, 520, 46, pop(lt, 0.4)); K.tag('SULFATE', 1300, 650, 740, 600, 46, pop(lt, 0.7));
          if (label) K.pill(label, 1300, 130, 54, C.yellow, C.ink, pop(lt, 1.0));
        }
        if (mode === 'inout') {
          glassCup(420, 520, 0.8, 0.8, SEA, t); K.pill('IN', 420, 840 - 30, 54, C.cyan, C.ink, pop(lt, 0.2));
          K.arrow(700, 500, 180, 0, pop(lt, 0.4));
          const k = eio(seg(lt, 0.6, 2.0));
          ctx.save(); ctx.translate(1300, 820); rr(-200, -560 * k, 400, 560 * k, 30); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
          ctx.setLineDash([18, 14]); line([[1060, 820 - 420], [1560, 820 - 420]], C.cyan, 8); ctx.setLineDash([]);
          K.pill('OUT', 1300, 200 - 0, 54, C.yellow, C.ink, pop(lt, 1.4));
          if (lt > 2.0) bigText('-', 1640, 300, 160, C.red, 0, pop(lt, 2.0));
          if (label) K.pill(label, 960, 100, 54, C.ink, C.white, pop(lt, 0.5));
        }
        if (mode === 'drain') {
          const lv = lerp(0.85, 0.15, eio(seg(lt, 0.2, Math.min(d, 3))));
          glassCup(760, 500, 1, lv, C.cyan, t);
          for (let k = 0; k < 4; k++) { const ph = (lt * 1.2 + k / 4) % 1; drop(760 + (k - 1.5) * 40, 760 + ph * 120, 0.35); }
          K.arrow(1150, 300, 260, Math.PI / 2, pop(lt, 0.3));
          if (label) K.pill(label, 1440, 480, 58, C.red, C.white, pop(lt, 0.4));
        }
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); if (mode === 'spoons') for (let i = 0; i < 6; i++) cue(st + 0.25 + i * 0.22, 'plop', { gain: 0.3 }); if (mode === 'salt') cue(st + 0.6, 'sparkle', { gain: 0.3, dur: 1 }); },
    };
  },
  salt([mode, label]) {
    return {
      cam: [960, 460], zoom: 0.06,
      draw(lt, d, t) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600);
        if (mode === 'rivers') {
          ctx.fillStyle = '#8E8A80'; ctx.beginPath(); ctx.moveTo(-300, 700); ctx.lineTo(200, 200); ctx.lineTo(500, 450); ctx.lineTo(700, 300); ctx.lineTo(1000, 700); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#7FB36A'; ctx.fillRect(-300, 650, 1500, 500);
          waves(640, t, SEA, 8, 0.8); ctx.fillStyle = '#7FB36A'; ctx.beginPath(); ctx.moveTo(-300, 1100); ctx.lineTo(-300, 620); ctx.lineTo(1200, 640); ctx.lineTo(1200, 1100); ctx.closePath(); ctx.fill();
          for (const [cx, cy] of [[300, 110], [600, 80]]) for (const [dx, r] of [[-70, 55], [0, 80], [70, 60]]) circle(cx + dx, cy, r, '#9AA7B4');
          for (let i = 0; i < 18; i++) { const ph = (lt * 1.4 + rnd(i)) % 1; line([[150 + rnd(i + 2) * 600, 150 + ph * 300], [145 + rnd(i + 2) * 600, 175 + ph * 300]], C.cyan, 5); }
          ctx.beginPath(); ctx.moveTo(500, 470); ctx.bezierCurveTo(650, 650, 800, 760, 1250, 760); ctx.strokeStyle = SEA; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.stroke();
          for (let i = 0; i < 8; i++) { const ph = (lt * 0.4 + i / 8) % 1; const u = ph; const x = lerp(lerp(500, 650, u), lerp(800, 1250, u), u), y = lerp(lerp(470, 650, u), lerp(760, 760, u), u); crystal(x, y, 16, t + i); }
          seaBgRight(t);
        } else {
          const base = 840, k = eio(seg(lt, 0.3, 2.2));
          ctx.fillStyle = '#7FB36A'; ctx.fillRect(-300, base, W + 600, 400);
          building(700, base, 220, 640, 40);
          const LH = mode === '40' ? 640 : 680; ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fillRect(-300, base - LH * k, W + 600, LH * k); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.strokeRect(700 - 110, base - 640, 220, 640);
          ctx.globalAlpha = 0.4; for (let i = 0; i < 30; i++) crystal(rnd(i) * W, base - rnd(i + 5) * 660 * k, 18, i); ctx.globalAlpha = 1;
          line([[-300, base - LH * k], [W + 300, base - LH * k]], C.gumEdge, 8);
          K.arrow(1300, base - 10, (LH - 20) * k, -Math.PI / 2, pop(lt, 0.3));
          bigText(mode === '40' ? '40 STORIES' : '166 M', 1560, 420, 110, C.yellow, 0, pop(lt, 1.6));
        }
        if (label) K.pill(label, mode === 'rivers' ? 1480 : 1560, mode === 'rivers' ? 200 : 600, 54, C.ink, C.white, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.5 }); cue(st + 1.6, 'thud', { gain: 0.4 }); },
    };
  },
  cell([mode, label]) {
    return {
      cam: [960, 460], zoom: 0.08,
      draw(lt, d, t) {
        fillAll('#F6D5D0');
        ctx.globalAlpha = 0.5; for (let i = 0; i < 10; i++) circle(rnd(i) * W, rnd(i + 30) * H, 60 + rnd(i + 3) * 80, '#F2C4BE'); ctx.globalAlpha = 1;
        if (mode === 'raisin') {
          const k = eio(seg(lt, 0.4, Math.min(d - 0.3, 2.6)));
          const r = lerp(170, 120, k);
          ctx.save(); cellShape(700, 460, r, k * 1.6, k < 0.5 ? '#7B4A9E' : '#5A3A2E', t); ctx.restore();
          ctx.globalAlpha = 0.5 * (1 - k); ell(650, 400, 40, 25, C.white, -0.5); ctx.globalAlpha = 1;
          K.arrow(980, 460, 200, 0, 1);
          cellShape(1400, 460, lerp(160, 105, k), k * 1.4, C.pinkLight, t); circle(1400, 460, lerp(50, 40, k), C.pinkDark);
          K.pill('GRAPE', 700, 720, 46, C.ink, C.white, 1); K.pill('YOUR CELL', 1400, 720, 46, C.ink, C.white, 1);
        } else if (mode === 'brain') {
          const k = eio(seg(lt, 0.4, Math.min(d - 0.3, 3)));
          neuron(760, 450, 1.3, k, t);
          for (let i = 0; i < 14; i++) crystal(1320 + rnd(i) * 450, 240 + rnd(i + 8) * 520, 36, t * 0.3 + i);
          for (let i = 0; i < 5; i++) { const ph = (lt * 0.6 + i / 5) % 1; drop(lerp(900, 1250, ph), 300 + i * 100, 0.3); }
        } else {
          const salty = mode === 'normal' ? 0 : 1;
          const k = mode === 'shrink' ? eio(seg(lt, 0.3, Math.min(d - 0.3, 3))) : 0;
          const r = lerp(260, 170, k);
          cellShape(800, 470, r, k * 1.5, C.pinkLight, t); circle(800, 470, lerp(80, 64, k), C.pinkDark);
          const nSalt = mode === 'normal' ? 4 : 22;
          for (let i = 0; i < nSalt; i++) { const a = rnd(i) * TAU, rad = r + 80 + rnd(i + 4) * 500; const x = 800 + Math.cos(a) * rad * 1.3, y = 470 + Math.sin(a) * rad * 0.7; if (x > 1250 && y < 230) continue; crystal(x, y, 36, t * 0.4 + i); }
          if (mode !== 'normal') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, ph = (lt * 0.7 + i / 6) % 1, rad = lerp(r * 0.6, r + 240, ph); ctx.globalAlpha = 1 - ph * 0.6; drop(800 + Math.cos(a) * rad, 470 + Math.sin(a) * rad * 0.85, 0.42); ctx.globalAlpha = 1; }
          else for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rad = r + 60 + 20 * Math.sin(t * 2 + i); drop(800 + Math.cos(a) * rad, 470 + Math.sin(a) * rad * 0.85, 0.28); }
          K.pill('SALTY BLOOD', 1500, 760, 40, C.white, C.ink, salty ? pop(lt, 0.6) : 0);
        }
        if (label) K.pill(label, mode === 'raisin' ? 960 : 1500, mode === 'raisin' ? 120 : 160, 56, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.35 }); if (mode !== 'normal') cue(st + 0.5, 'slide', { gain: 0.25, dur: 1.5 }); },
    };
  },
  gauge([mode, label]) {
    return {
      cam: [960, 440], zoom: 0.06,
      draw(lt, d, t) {
        Q.cream();
        const X0 = 260, X1 = 1660, lo = 120, hi = 170, px = (v) => lerp(X0, X1, (v - lo) / (hi - lo)), Y = 470;
        rr(X0 - 20, Y - 60, X1 - X0 + 40, 120, 60); ctx.fillStyle = C.floor; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
        rr(px(135), Y - 50, px(145) - px(135), 100, 20); ctx.fillStyle = C.leaf; ctx.fill();
        rr(px(150), Y - 50, X1 - px(150), 100, 40); ctx.fillStyle = C.red; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
        for (const v of [120, 135, 145, 160]) { ctx.font = '800 40px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(String(v), px(v), Y + 120); }
        const v = mode === 'high' ? lerp(140, 162, eio(seg(lt, 0.3, Math.min(d, 3.5)))) : 140 + Math.sin(lt * 2) * 1.5;
        ctx.save(); ctx.translate(px(v), Y - 80); ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(-34, -30); ctx.lineTo(34, -30); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
        K.pill('SODIUM  mmol/L', 960, 260, 44, C.ink, C.white, pop(lt, 0.15));
        if (mode === 'high' && v > 150) K.warning(px(v), 200, 0.35);
        if (label) K.pill(label, 960, 760, 58, C.yellow, C.ink, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.5 }); cue(st + 0.45, 'pop', { gain: 0.35 }); },
    };
  },
  loop([label]) {
    return {
      cam: [960, 450], zoom: 0.06,
      draw(lt, d, t) {
        Q.navyBg(t);
        const cx = 960, cy = 470, R = 280, nodes = [['DRINK', C.cyan], ['MORE SALT', C.white], ['MORE THIRST', C.yellow]];
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(lt * 0.6);
        for (let i = 0; i < 3; i++) { const a0 = i / 3 * TAU + 0.35, a1 = a0 + TAU / 3 - 0.7; ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.strokeStyle = C.cyan; ctx.lineWidth = 20; ctx.stroke(); const ax = Math.cos(a1) * R, ay = Math.sin(a1) * R; ctx.save(); ctx.translate(ax, ay); ctx.rotate(a1 + Math.PI / 2); ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-20, -30); ctx.lineTo(-20, 30); ctx.closePath(); ctx.fillStyle = C.cyan; ctx.fill(); ctx.restore(); }
        ctx.restore();
        nodes.forEach(([nm, col], i) => { const a = i / 3 * TAU - Math.PI / 2 + lt * 0.6; K.pill(nm, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 44, col, C.ink, pop(lt, 0.2 + i * 0.25)); });
        if (label) K.pill(label, 960, 100, 52, C.red, C.white, pop(lt, 0.9));
      },
      cues(st) { for (let i = 0; i < 3; i++) cue(st + 0.25 + i * 0.25, 'pop', { gain: 0.35 }); },
    };
  },
  debt([label]) {
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        Q.cream();
        const lv = lerp(0.8, 0.12, eio(seg(lt, 0.3, Math.min(d, 4))));
        ctx.save(); ctx.translate(700, 470);
        rr(-200, -330, 400, 660, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.save(); rr(-188, -318, 376, 636, 32); ctx.clip(); ctx.fillStyle = C.cyan; ctx.fillRect(-200, 330 - 660 * lv, 400, 660); ctx.restore();
        ctx.restore();
        K.pill('BODY WATER', 700, 80, 46, C.ink, C.white, 1);
        for (let i = 0; i < 4; i++) { const k = pop(lt, 0.4 + i * 0.5, 0.25); if (k > 0) { ctx.save(); ctx.translate(1250 + (i % 2) * 260, 300 + Math.floor(i / 2) * 260); ctx.scale(k, k); glassCup(0, 0, 0.3, 0.8, SEA, t); ctx.restore(); bigText('-', 1250 + (i % 2) * 260 + 120, 220 + Math.floor(i / 2) * 260, 90, C.red, 0, k); } }
        if (label) K.pill(label, 1380, 820 - 40, 56, C.red, C.white, pop(lt, 0.3));
      },
      cues(st) { for (let i = 0; i < 4; i++) cue(st + 0.45 + i * 0.5, 'plop', { gain: 0.3 }); },
    };
  },
  kidney([mode, label]) {
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        K.xray(t);
        if (mode === 'seal') {
          seal(700, 520, 1.0, t); fish(1350, 380, 0.45, t); 
          const k = 0.5 + 0.5 * Math.sin(lt * 4); kidneyShape(640, 520, 0.28, 1, k);
          for (let i = 0; i < 4; i++) { const ph = (lt * 0.6 + i / 4) % 1; drop(lerp(1250, 1000, ph), 420 + Math.sin(ph * 6) * 20, 0.25); }
          if (label) K.pill(label, 1400, 700, 54, C.yellow, C.ink, pop(lt, 0.4));
          return;
        }
        const show = mode === 'show' ? pop(lt, 0.1, 0.4) : 1;
        ctx.save(); if (mode === 'limit') { ctx.translate(560, 330); ctx.scale(0.72, 0.72); ctx.translate(-985, -420); } else { ctx.translate(985, 380); ctx.scale(0.82, 0.82); ctx.translate(-985, -420); }
        // blood vessels
        line([[960, -100], [960, 1000]], C.red, 40); line([[1010, -100], [1010, 1000]], '#6C8EBF', 34);
        for (const sd of [-1, 1]) { line([[985, 400], [985 + sd * 260, 400]], C.red, 24); }
        ctx.save(); ctx.translate(0, 0);
        if (show > 0) { kidneyShape(640, 420, 0.95 * show, 1, mode === 'limit' ? 0.5 + 0.5 * Math.sin(lt * 6) : 0); kidneyShape(1330, 420, 0.95 * show, -1, mode === 'limit' ? 0.5 + 0.5 * Math.sin(lt * 6) : 0); }
        ctx.restore();
        line([[660, 600], [820, 860]], C.yellow, 18); line([[1310, 600], [1150, 860]], C.yellow, 18);
        ell(985, 880, 150, 90, '#E7C43A');
        const kclose = () => ctx.restore();
        if (mode === 'filter' || mode === 'flush' || mode === 'kflush') {
          for (let i = 0; i < 10; i++) { const ph = (lt * 0.5 + i / 10) % 1; const sd = i % 2 ? 1 : -1; circle(985 + sd * lerp(0, 260, ph), 400, 14, C.red); }
          for (let i = 0; i < 6; i++) { const ph = (lt * 0.5 + i / 6) % 1; const sd = i % 2 ? 1 : -1; if (mode === 'kflush') kIon(985 + sd * lerp(340, 160, ph), lerp(600, 860, ph), 0.6); else crystal(985 + sd * lerp(340, 160, ph), lerp(600, 860, ph), 16, t); }
          if (mode === 'flush' || mode === 'kflush') { for (let i = 0; i < 6; i++) { const ph = (lt * 1.0 + i / 6) % 1; drop(985 + (i - 2.5) * 30, 960 + ph * 120, 0.3, C.yellow); } }
        }
        kclose();
        if (mode === 'limit') {
          // meter: urine max vs seawater
          const X = 1600, B = 800, Tp = 180, sea = 0.8, max = 0.62;
          rr(X - 60, Tp, 120, B - Tp, 60); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
          const f = lerp(0.05, max, eio(seg(lt, 0.3, 1.8))) + (lt > 1.8 ? Math.sin(lt * 10) * 0.01 : 0);
          ctx.save(); rr(X - 52, Tp + 8, 104, B - Tp - 16, 52); ctx.clip(); ctx.fillStyle = C.yellow; ctx.fillRect(X - 60, B - (B - Tp) * f, 120, (B - Tp) * f); ctx.restore();
          line([[X - 110, B - (B - Tp) * sea], [X + 110, B - (B - Tp) * sea]], C.cyan, 10); line([[X - 110, B - (B - Tp) * max], [X + 110, B - (B - Tp) * max]], C.red, 10);
          K.pill('SEAWATER', X - 330, B - (B - Tp) * sea, 40, C.cyan, C.ink, 1); K.pill('URINE MAX', X - 330, B - (B - Tp) * max, 40, C.red, C.white, 1);
        }
        if (label) K.pill(label, 985, 90, 54, C.white, C.ink, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); if (mode === 'limit') cue(st + 1.8, 'thud', { gain: 0.4 }); },
    };
  },
  bird([mode, label]) {
    return {
      cam: [900, 460], zoom: 0.07,
      draw(lt, d, t) {
        if (mode === 'fish') {
          fillAll(SEA2); ctx.globalAlpha = 0.3; for (let i = 0; i < 8; i++) { const ph = (lt * 0.3 + rnd(i)) % 1; circle(rnd(i + 3) * W, H - ph * H, 10 + rnd(i) * 10, C.white); } ctx.globalAlpha = 1;
          fish(820, 470, 1.4, t);
          for (let i = 0; i < 5; i++) { const ph = (lt * 0.9 + i / 5) % 1; drop(lerp(1500, 1150, ph), 500 + (i - 2) * 10, 0.25); }
          for (let i = 0; i < 6; i++) { const ph = (lt * 0.7 + i / 6) % 1; crystal(lerp(950, 1080, ph), lerp(500, 820, ph) + (i - 2.5) * 6, 30, t + i); }
          K.tag('GILLS', 1250, 200, 950, 430, 44, pop(lt, 0.6));
          if (label) K.pill(label, 1450, 820 - 40, 54, C.yellow, C.ink, pop(lt, 0.35));
          return;
        }
        seaBg(t, false, 620);
        if (mode === 'turtle') { fillAll(SEA); ctx.globalAlpha = 0.25; for (let i = 0; i < 6; i++) line([[rnd(i) * W, 0], [rnd(i) * W - 200, H]], C.white, 40); ctx.globalAlpha = 1; turtle(820, 480, 1.3, t); for (let i = 0; i < 3; i++) { const ph = (lt * 0.8 + i / 3) % 1; drop(1240 - 10, 420 + ph * 160, 0.25, '#DDF6FF'); } K.tag('SALT GLAND', 1500, 220, 1230, 400, 40, pop(lt, 0.6)); }
        else if (mode === 'seal') { ctx.fillStyle = '#8E8A80'; ell(860, 760, 600, 140, '#8E8A80'); seal(860, 600, 1.1, t); }
        else {
          const close = mode === 'gland' || mode === 'drip';
          if (close) { ctx.save(); ctx.translate(-200, 250); ctx.scale(1.6, 1.6); ctx.translate(-0, -200); }
          gull(700, 420, close ? 1.0 : 0.9, t, '');
          if (close) {
            const gx = 700 + 150, gy = 420 - 150;
            const g = 0.6 + 0.4 * Math.sin(lt * 5); ctx.globalAlpha = 0.5 * g; circle(gx, gy, 50, C.yellow); ctx.globalAlpha = 1; ell(gx, gy, 40, 22, C.yellow);
            if (mode === 'drip') { line([[gx + 30, gy + 10], [1000, 350]], C.cyan, 6); for (let i = 0; i < 3; i++) { const ph = (lt * 0.9 + i / 3) % 1; const x = lerp(1000, 1080, ph), y = lerp(355, 370, ph) + (ph > 0.7 ? (ph - 0.7) * 600 : 0); drop(x, y, 0.2, '#DDF6FF'); } }
          }
          if (close) ctx.restore();
          if (mode === 'gland') K.tag('SALT GLAND', 1500, 160, 1150, 270, 44, pop(lt, 0.5));
        }
        if (label) K.pill(label, 1450, mode === 'gull' ? 300 : 820 - 40, 54, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.35 }); if (mode === 'drip' || mode === 'turtle') cue(st + 0.8, 'plop', { gain: 0.3 }); },
    };
  },
  desal([mode, label]) {
    return {
      cam: [960, 460], zoom: 0.06,
      draw(lt, d, t) {
        if (mode === 'ro') {
          Q.cream();
          const MX = 960; rr(MX - 20, 120, 40, 700, 10); ctx.fillStyle = '#C9D3DE'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
          for (let y = 150; y < 800; y += 50) { ctx.fillStyle = C.bg; ctx.fillRect(MX - 22, y, 44, 12); }
          ctx.fillStyle = 'rgba(46,134,171,0.25)'; ctx.fillRect(200, 120, MX - 220, 700);
          ctx.fillStyle = 'rgba(79,209,232,0.18)'; ctx.fillRect(MX + 20, 120, 740, 700);
          const push = Math.sin(lt * 3) * 20; rr(120 + push, 120, 80, 700, 10); ctx.fillStyle = C.ink; ctx.fill(); K.arrow(40 + push, 470, 90, 0, 1);
          for (let i = 0; i < 12; i++) crystal(300 + rnd(i) * 560 + Math.sin(t * 2 + i) * 20, 170 + rnd(i + 3) * 600, 34, i + t * 0.4);
          for (let i = 0; i < 10; i++) { const ph = (lt * 0.35 + i / 10) % 1; const x = lerp(260, 1650, ph), y = 170 + rnd(i + 9) * 600; drop(x, y, 0.28); }
          K.pill('SALT STAYS', 560, 900 - 40, 44, C.white, C.ink, pop(lt, 0.5)); K.pill('FRESH WATER', 1360, 900 - 40, 44, C.cyan, C.ink, pop(lt, 0.8));
        } else if (mode === 'still') {
          ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 600); sun(1650, 140, 70, t);
          ctx.fillStyle = SAND; ctx.fillRect(-300, 300, W + 600, 900);
          ctx.fillStyle = '#C9A66B'; ctx.beginPath(); ctx.moveTo(360, 300); ctx.lineTo(500, 820); ctx.lineTo(1420, 820); ctx.lineTo(1560, 300); ctx.closePath(); ctx.fill();
          rr(560, 640, 340, 150, 30); ctx.fillStyle = SEA; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); K.pill('SEAWATER', 730, 600, 34, C.white, C.ink, 1);
          glassCup(960, 720, 0.28, lerp(0.1, 0.7, clamp(lt / 6)), C.cyan, t); K.pill('FRESH', 960, 860 - 30, 34, C.cyan, C.ink, 1);
          ctx.beginPath(); ctx.moveTo(320, 300); ctx.quadraticCurveTo(960, 640, 1600, 300); ctx.strokeStyle = 'rgba(230,245,255,0.9)'; ctx.lineWidth = 14; ctx.stroke();
          circle(960, 480, 34, '#8E8A80');
          for (let i = 0; i < 6; i++) { const ph = (lt * 0.5 + i / 6) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); for (let k = 0; k < 8; k++) ctx.lineTo(620 + i * 50 + Math.sin(k + t * 4) * 8, 620 - ph * 150 - k * 8); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.stroke(); ctx.globalAlpha = 1; }
          for (let i = 0; i < 5; i++) { const ph = (lt * 0.4 + i / 5) % 1; const u = lerp(0.15, 0.5, ph); const side = i % 2 ? 1 : -1; const x = 960 + side * (1 - u * 2) * 640 * 0 + lerp(side * 520, side * 20, ph), y = 300 + 340 * (1 - Math.pow(((x - 960) / 640), 2)) - 10; drop(x, y, 0.18); }
        } else {
          ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600);
          waves(600, t, SEA, 10, 0.8); ctx.fillStyle = '#C9C2B5'; ctx.fillRect(700, 560, 1600, 600);
          building(1000, 600, 300, 260, 4, '#DCE3EA'); for (const x of [1300, 1450]) { rr(x - 60, 380, 120, 220, 50); ctx.fillStyle = '#C9D3DE'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
          line([[300, 640], [850, 640]], '#6E7C8A', 30); line([[1500, 520], [1750, 520], [1750, 650]], '#6E7C8A', 30);
          for (let i = 0; i < 3; i++) { const ph = (lt * 1.0 + i / 3) % 1; drop(1750, 690 + ph * 140, 0.3); }
          if (mode === 'brine') { for (let i = 0; i < 12; i++) { const ph = (lt * 0.5 + rnd(i)) % 1; ctx.globalAlpha = 0.8 * (1 - ph); circle(300 - ph * 300 + rnd(i) * 60, 680 + ph * 150 + rnd(i + 2) * 40, 26 + ph * 50, C.white); ctx.globalAlpha = 1; } fish(lerp(400, -200, clamp(lt / 3)), 860, 0.3, t); }
        }
        if (label) K.pill(label, mode === 'ro' ? 960 : mode === 'still' ? 960 : 600, mode === 'ro' ? 70 : mode === 'still' ? 90 : 300, 54, C.ink, C.white, pop(lt, 0.35));
      },
      cues(st, d) { cue(st + 0.35, 'pop', { gain: 0.35 }); cue(st + 0.4, 'bubbles', { gain: 0.2, dur: Math.min(d, 2) }); },
    };
  },
};

// ───────── sneeze kit (Long 11: hold in a sneeze) ─────────
const SKIN = C.skin, HAIR = C.hair, AIR = '#9FE8F5', TISS = '#F7FBFF';
// side-view head facing right. origin = head centre. o: xray, eyes ('n'|'closed'|'squint'), mouth ('smile'|'o'|'clamp'|'open'|'flat'), puff 0..1, pinch, airway, tube, brain, nerve, stem
function sideHead(x, y, s, o = {}) {
  const XR = !!o.xray, sk = XR ? C.xnavy : SKIN, ed = XR ? C.cyan : C.ink;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const st = () => { ctx.lineWidth = 8; ctx.strokeStyle = ed; ctx.stroke(); };
  rr(-80, 110, 140, 420, 40); ctx.fillStyle = sk; ctx.fill(); st();
  ctx.beginPath(); ctx.ellipse(0, 0, 190, 205, 0, 0, TAU); ctx.fillStyle = sk; ctx.fill(); st();
  // nose
  ctx.beginPath(); ctx.moveTo(176, -40); ctx.quadraticCurveTo(262, 40, 252, 72); ctx.quadraticCurveTo(230, 92, 182, 84); ctx.fillStyle = sk; ctx.fill(); st();
  if (!XR) { ell(222, 76, 12, 7, C.skinShade); }
  if (!XR) { // hair
    ctx.beginPath(); ctx.moveTo(-188, 40); ctx.quadraticCurveTo(-210, -190, 0, -208); ctx.quadraticCurveTo(160, -210, 186, -80); ctx.quadraticCurveTo(80, -130, -40, -100); ctx.quadraticCurveTo(-120, -60, -150, 70); ctx.closePath(); ctx.fillStyle = HAIR; ctx.fill();
    ell(-40, 10, 34, 48, C.skinShade); ell(-40, 10, 16, 26, '#C08468');
  } else { ctx.beginPath(); ctx.ellipse(-40, 10, 34, 48, 0, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = C.cyan; ctx.stroke(); }
  // eye + brow
  const ey = o.eyes || 'n';
  if (ey === 'closed' || ey === 'squint') { ctx.beginPath(); ctx.arc(120, -30, 22, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = XR ? C.cyan : C.ink; ctx.lineWidth = 8; ctx.stroke(); if (ey === 'squint') { line([[96, -50], [140, -42]], XR ? C.cyan : C.ink, 7); } }
  else { ell(122, -30, 20, 24, XR ? C.cyan : C.white); ell(132, -28, 10, 13, C.ink); }
  line([[90, -78], [150, -70]], XR ? C.cyan : HAIR, 12);
  if (o.tear) { ctx.globalAlpha = 0.8; ell(150, 10 + o.tear * 40, 8, 12, C.cyan); ctx.globalAlpha = 1; }
  // cheek
  const pf = o.puff || 0; ctx.globalAlpha = 0.35 + pf * 0.3; ell(110, 70, 46 + pf * 26, 30 + pf * 18, XR ? C.red : C.pink); ctx.globalAlpha = 1;
  // mouth
  const m = o.mouth || 'smile'; const mc = XR ? C.cyan : C.mouth;
  if (m === 'smile') { ctx.beginPath(); ctx.moveTo(140, 126); ctx.quadraticCurveTo(160, 140, 176, 124); ctx.strokeStyle = mc; ctx.lineWidth = 8; ctx.stroke(); }
  if (m === 'flat' || m === 'clamp') line([[136, 128], [178, 126]], mc, m === 'clamp' ? 12 : 8);
  if (m === 'o') ell(165, 130, 18, 24, XR ? C.cyan : C.mouth);
  if (m === 'open') ell(168, 128, 12, 9, XR ? C.cyan : C.mouth);
  if (XR) {
    if (o.brain) { Q.brain(-10, -80, 0.55, o.brain); }
    if (o.airway) {
      const P = [[232, 76], [140, 60], [50, 66], [40, 150], [30, 260], [20, 540]];
      ctx.globalAlpha = 0.9; line(P, '#1E5F80', 40); line(P, C.cyan, 6); ctx.globalAlpha = 1;
      line([[170, 128], [70, 130], [42, 170]], '#1E5F80', 28);
    }
    if (o.tube) { line([[44, 70], [0, 40], [-36, 14]], o.tube > 1 ? C.yellow : '#2E7FA0', 18); }
    if (o.stem) { line([[0, 0], [14, 120]], C.yellow, 30 * o.stem); }
    if (o.nerve) { ctx.globalAlpha = o.nerve; ctx.setLineDash([]); line([[230, 70], [160, 20], [60, -10], [10, 20]], C.yellow, 9); line([[160, 20], [150, -70], [110, -110]], C.yellow, 7); ctx.globalAlpha = 1; }
  }
  if (o.pinch) { // thumb + finger on the nose from below-right
    ctx.save(); ctx.translate(222, 70); ell(30, 90, 70, 60, SKIN); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(30, 90, 70, 60, 0, 0, TAU); ctx.stroke();
    rr(0, -30, 34, 110, 17); ctx.fillStyle = SKIN; ctx.fill(); ctx.stroke(); rr(-56, 0, 32, 96, 16); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
const H2W = (x, y, s, px, py) => [x + px * s, y + py * s];
function spray(ox, oy, lt, n = 40, len = 900, spread = 0.5, alpha = 1, dir = 0) {
  for (let i = 0; i < n; i++) {
    const ph = (lt * 0.9 + rnd(i)) % 1, a = dir + (rnd(i + 7) - 0.5) * spread, r = ph * len * (0.5 + rnd(i + 3) * 0.6);
    ctx.globalAlpha = alpha * (1 - ph * 0.8); circle(ox + Math.cos(a) * r, oy + Math.sin(a) * r + ph * ph * 60, 5 + rnd(i + 5) * 9, i % 5 ? AIR : C.white);
  }
  ctx.globalAlpha = 1;
}
function puffCloud(x, y, r, a = 0.35) { ctx.globalAlpha = a; for (let i = 0; i < 7; i++) circle(x + Math.cos(i * 0.9) * r * 0.55, y + Math.sin(i * 1.3) * r * 0.3, r * (0.45 + rnd(i) * 0.25), '#D8F4FA'); ctx.globalAlpha = 1; }
function particle(x, y, kind, s = 1, t = 0) {
  if (kind === 0) { circle(x, y, 12 * s, C.yellow); for (let k = 0; k < 6; k++) circle(x + Math.cos(k + t) * 12 * s, y + Math.sin(k + t) * 12 * s, 4 * s, '#E8B923'); }
  else if (kind === 1) circle(x, y, 9 * s, '#9AA3AD');
  else if (kind === 2) circle(x, y, 7 * s, C.ink);
  else { ctx.save(); ctx.translate(x, y); ctx.rotate(t); line([[-22 * s, 0], [0, -6 * s], [22 * s, 4 * s]], '#B08A5A', 4 * s); ctx.restore(); }
}
function lungs(x, y, s, inflate = 0, sq = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, -330], [0, -150]], C.cyan, 34); for (let k = 0; k < 6; k++) line([[-20, -320 + k * 30], [20, -320 + k * 30]], C.xnavy, 6);
  line([[0, -150], [-70, -90]], C.cyan, 24); line([[0, -150], [70, -90]], C.cyan, 24);
  const g = 1 + inflate * 0.18 - sq * 0.1;
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 150, 40); ctx.scale(g, g); ctx.beginPath(); ctx.ellipse(0, 0, 120, 210, sd * -0.12, 0, TAU); ctx.fillStyle = 'rgba(229,122,138,0.75)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function gate(x, y, s, closed) { // glottis flaps
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sd of [-1, 1]) { ctx.save(); ctx.rotate(sd * (1 - closed) * 0.9); rr(sd > 0 ? 0 : -70, -10, 70, 20, 10); ctx.fillStyle = C.red; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function tissueBox(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-130, -50, 260, 150, 18); ctx.fillStyle = C.cyan; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-60, -60, 120, 26, 13); ctx.fillStyle = C.navy; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-50, -50); ctx.quadraticCurveTo(-30 + Math.sin(t * 2) * 10, -160, 10, -170); ctx.quadraticCurveTo(50, -150, 50, -50); ctx.closePath(); ctx.fillStyle = TISS; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
}
function doc(x, y, sc, head, l1, l2, col = C.red) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(-0.03);
  rr(-330, -230, 660, 460, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-330, -230, 660, 90, [20, 20, 0, 0]); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  ctx.font = '900 46px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(head, 0, -184);
  ctx.font = '900 60px Inter'; ctx.fillStyle = C.ink; ctx.fillText(l1, 0, -60); ctx.font = '800 46px Inter'; ctx.fillText(l2, 0, 20);
  for (let k = 0; k < 3; k++) { rr(-260, 90 + k * 40, 520 - k * 120, 16, 8); ctx.fillStyle = C.floor; ctx.fill(); }
  ctx.restore();
}
function windpipe(x, y, s, hole = 0, t = 0, leak = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -420, 180, 840, 60); ctx.fillStyle = 'rgba(229,122,138,0.85)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke();
  for (let k = 0; k < 12; k++) { rr(-96, -390 + k * 68, 192, 26, 13); ctx.fillStyle = '#F4E9EC'; ctx.fill(); }
  if (hole > 0) { circle(70, -40, 18 * hole, C.navy); ctx.lineWidth = 5; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(70, -40, 18 * hole + 6, 0, TAU); ctx.stroke();
    for (let i = 0; i < 12 * leak; i++) { const ph = (t * 0.6 + rnd(i)) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(90 + ph * (200 + rnd(i + 1) * 200), -40 + (rnd(i + 2) - 0.3) * ph * 500, 10 + rnd(i) * 14, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.stroke(); ctx.globalAlpha = 1; } }
  ctx.restore();
}
function bubbles(cx, cy, w, h, n, t, a = 1) { for (let i = 0; i < n; i++) { const x = cx + (rnd(i) - 0.5) * w + Math.sin(t * 2 + i) * 6, y = cy + (rnd(i + 3) - 0.5) * h; ctx.globalAlpha = a * 0.9; ctx.beginPath(); ctx.arc(x, y, 8 + rnd(i + 9) * 12, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.stroke(); ctx.globalAlpha = 1; } }
function car(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-420, -60, 840, 170, 50); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-250, -60); ctx.lineTo(-170, -210); ctx.lineTo(170, -210); ctx.lineTo(260, -60); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-200, -70); ctx.lineTo(-150, -180); ctx.lineTo(150, -180); ctx.lineTo(220, -70); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  for (const wx of [-250, 250]) { ctx.save(); ctx.translate(wx, 110); ctx.rotate(t * 8); circle(0, 0, 70, C.ink); circle(0, 0, 30, '#9AA7B4'); rr(-6, -30, 12, 60, 4); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function gaugeDial(x, y, r, v, lt) { // v 0..1
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.lineTo(r, 30); ctx.lineTo(-r, 30); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  const arc = (a0, a1, col) => { ctx.beginPath(); ctx.arc(0, 0, r - 40, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); ctx.strokeStyle = col; ctx.lineWidth = 46; ctx.stroke(); };
  arc(0.02, 0.3, C.leaf); arc(0.3, 0.65, C.yellow); arc(0.65, 0.98, C.red);
  ctx.font = '900 44px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText('1x', -r * 0.62, -r * 0.18); ctx.fillText('20x', r * 0.6, -r * 0.18);
  const a = Math.PI + v * Math.PI + (v > 0.9 ? Math.sin(lt * 40) * 0.03 : 0);
  line([[0, 0], [Math.cos(a) * (r - 70), Math.sin(a) * (r - 70)]], C.ink, 16); circle(0, 0, 28, C.ink);
  ctx.restore();
}
function sunScene(t) { ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.fillStyle = '#7FB069'; ctx.fillRect(-300, 820, W + 600, 400); sun(1500, 220, 110, t, 1); }

Object.assign(TPL, {
  sn([mode, label]) {
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        const P = (txt, x = 1450, y = 150, col = C.ink, fg = C.white, at = 0.35) => txt && K.pill(txt, x, y, 56, col, fg, pop(lt, at));
        const HX = 700, HY = 430, HS = 1.3;
        if (mode === 'tickle' || mode === 'nose') {
          Q.cream(); const tk = clamp(lt / 2);
          sideHead(HX, HY, HS, { eyes: mode === 'tickle' && lt > 1 ? 'squint' : 'n', mouth: mode === 'tickle' ? 'o' : 'flat', tear: mode === 'tickle' ? clamp(lt - 0.5) : 0, puff: 0 });
          const [nx, ny] = H2W(HX, HY, HS, 236, 80);
          for (let i = 0; i < 12; i++) { const ph = (lt * 0.35 + rnd(i)) % 1; const sx = 1850 - rnd(i + 2) * 200, sy = 150 + rnd(i + 4) * 600; particle(lerp(sx, nx + 20, ph), lerp(sy, ny, ph) + Math.sin(ph * 9 + i) * 30, i % 4, 1.4, t + i); }
          if (mode === 'tickle') for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(lt * 10 + k); line([[nx + 30, ny - 50 + k * 30], [nx + 50, ny - 60 + k * 30], [nx + 70, ny - 45 + k * 30], [nx + 90, ny - 58 + k * 30]], C.red, 6); ctx.globalAlpha = 1; }
          if (mode === 'nose' && label !== 'STOP IT EARLY') ['DUST', 'POLLEN', 'PEPPER', 'PET HAIR'].forEach((w, i) => K.pill(w, 1380 + (i % 2) * 300, 330 + Math.floor(i / 2) * 140, 44, C.white, C.ink, pop(lt, 0.6 + i * 0.4)));
          P(label, 1550, 150, mode === 'tickle' ? C.red : C.ink); return;
        }
        if (mode === 'pinch' || mode === 'quiet') {
          Q.cream(); const pinch = mode === 'pinch', pf = pinch ? clamp((lt - 0.5) / 1.2) * (0.8 + 0.2 * Math.sin(lt * 9)) : 0;
          const sh = pinch && lt > 1 ? Math.sin(lt * 50) * 4 : 0;
          sideHead(HX + sh, HY, HS, { eyes: pinch ? 'squint' : 'closed', mouth: pinch ? 'clamp' : 'open', puff: pf, pinch });
          if (pinch) { ctx.globalAlpha = clamp(lt - 0.8); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.2, r = 330 + Math.sin(lt * 8 + k) * 14; line([[HX + Math.cos(a) * r, HY + Math.sin(a) * r], [HX + Math.cos(a) * (r + 60), HY + Math.sin(a) * (r + 60)]], C.red, 10); } ctx.globalAlpha = 1; }
          else { const [mx, my] = H2W(HX, HY, HS, 185, 128); spray(mx, my, lt, 14, 260, 0.4, 0.7); puffCloud(mx + 120, my, 90, 0.3); K.pill('VOLUME: LOW', 1500, 420, 44, C.leaf, C.white, pop(lt, 0.6)); }
          P(label, 1480, 150, pinch ? C.red : C.ink); return;
        }
        if (mode === 'press') {
          Q.cream(); const v = eio(seg(lt, 0.3, Math.min(d - 0.3, 2.6)));
          sideHead(430, 430, 0.95, { xray: false, eyes: 'squint', mouth: 'clamp', puff: v, pinch: true });
          gaugeDial(1300, 560, 380, 0.08 + v * 0.88, lt);
          if (v > 0.85) K.warning(1300, 250, 0.4);
          P(label, 1300, 760, C.red, C.white, 0.5); return;
        }
        if (mode === 'throat' || mode === 'neck' || mode === 'tear' || mode === 'map' || mode === 'deadend' || mode === 'vessels') {
          K.xray(t);
          const hx = 640, hy = 360, hs = 1.15, tr = mode === 'tear' || mode === 'throat';
          sideHead(hx, hy, hs, { xray: true, airway: true, tube: mode === 'map' ? 2 : 1, eyes: 'closed', mouth: mode === 'deadend' ? 'clamp' : 'flat' });
          const W2 = (px, py) => H2W(hx, hy, hs, px, py);
          if (mode === 'deadend') {
            for (let i = 0; i < 10; i++) { const ph = (lt * 0.8 + i / 10) % 1; const u = ph < 0.7 ? ph / 0.7 : 1 - (ph - 0.7) / 0.3 * 0.4; const pts = [[20, 540], [30, 260], [40, 150], [50, 66], [140, 60], [220, 74]]; const f = u * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)), r = f - k; const [px, py] = W2(lerp(pts[k][0], pts[k + 1][0], r), lerp(pts[k][1], pts[k + 1][1], r)); circle(px, py, 12, C.white); }
            const [nx, ny] = W2(240, 80); K.redX(nx + 30, ny, 0.22, pop(lt, 0.5)); const [mx, my] = W2(175, 128); K.redX(mx + 30, my + 20, 0.22, pop(lt, 0.7));
          }
          if (mode === 'throat' || mode === 'neck' || mode === 'tear') {
            const [tx, ty] = W2(36, 200); const fl = mode === 'neck' ? 0.5 + 0.5 * Math.sin(lt * 6) : 1;
            ctx.globalAlpha = 0.35 * fl; circle(tx, ty, 90, C.red); ctx.globalAlpha = 1;
            if (tr && lt > 0.6) { line([[tx - 20, ty - 40], [tx + 6, ty - 10], [tx - 12, ty + 14], [tx + 14, ty + 44]], C.red, 10); bubbles(tx + 60, ty + 120 + lt * 30, 220, 300, Math.floor(clamp(lt - 0.6) * 16), t); }
            K.tag(mode === 'neck' ? 'THROAT' : 'TEAR', 1300, 330, tx + 60, ty, 50, pop(lt, 0.5));
          }
          if (mode === 'map') { const pts = [['EAR', -36, 14, 1350, 220], ['THROAT', 36, 200, 1380, 420], ['VESSELS', -40, 330, 1360, 620]]; pts.forEach(([w, px, py, lx, ly], i) => { const [x, y] = W2(px, py), p = pop(lt, 0.3 + i * 0.4); if (p > 0) { ctx.globalAlpha = 0.4 + 0.3 * Math.sin(lt * 6 + i); circle(x, y, 60, C.red); ctx.globalAlpha = 1; K.tag(w, lx, ly, x, y, 48, p); } }); }
          if (mode === 'vessels') { const g = 1 + 0.25 * Math.max(0, Math.sin(lt * 5)); for (const ox of [-40, 50]) { const [a1, b1] = W2(ox, 520), [a2, b2] = W2(ox - 10, 120); line([[a1, b1], [a2, b2]], C.red, 22 * g); } K.tag('PRESSURE', 1350, 300, ...W2(0, 300), 50, pop(lt, 0.4)); }
          if (label && mode !== 'throat') P(label, 1350, 760, C.white, C.ink, 0.6); else if (label) P(label, 1350, 140, C.red, C.white, 0.6);
          return;
        }
        if (mode === 'nerve' || mode === 'brainstem') {
          K.xray(t); const hx = 760, hy = 470, hs = 1.25;
          sideHead(hx, hy, hs, { xray: true, brain: mode === 'brainstem' ? 0.4 + 0.4 * Math.sin(lt * 6) : 0.01, nerve: clamp(lt * 2), stem: mode === 'brainstem' ? 1 : 0.6, eyes: 'n', mouth: 'flat' });
          const pts = [[230, 70], [160, 20], [60, -10], [10, 20]];
          for (let i = 0; i < 3; i++) { const ph = (lt * 0.8 + i / 3) % 1, f = ph * 3, k = Math.min(2, Math.floor(f)), r = f - k; const [x, y] = H2W(hx, hy, hs, lerp(pts[k][0], pts[k + 1][0], r), lerp(pts[k][1], pts[k + 1][1], r)); circle(x, y, 20, C.white); ctx.globalAlpha = 0.4; circle(x, y, 40, C.yellow); ctx.globalAlpha = 1; }
          if (mode === 'brainstem') K.tag('BRAINSTEM', 1400, 260, ...H2W(hx, hy, hs, 10, 60), 50, pop(lt, 0.5));
          else K.tag(label === 'EYEBROW SNEEZE' ? 'BROW BRANCH' : 'NERVE', 1400, 260, ...H2W(hx, hy, hs, label === 'EYEBROW SNEEZE' ? 120 : 110, label === 'EYEBROW SNEEZE' ? -100 : 5), 50, pop(lt, 0.5));
          P(label, 1400, 720, C.yellow, C.ink, 0.6); return;
        }
        if (mode === 'center') {
          K.xray(t); Q.brain(800, 420, 1.3, 0.6); const g = 0.5 + 0.5 * Math.sin(lt * 7);
          const [cx, cy] = [800 + 50 * 1.3, 420 + 160 * 1.3];
          for (let i = 0; i < 3; i++) { const ph = (lt * 0.9 + i / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(cx, cy, 30 + ph * 200, 0, TAU); ctx.strokeStyle = C.yellow; ctx.lineWidth = 8; ctx.stroke(); ctx.globalAlpha = 1; }
          circle(cx, cy, 34 + g * 8, C.yellow); K.tag(label, 1450, 300, cx + 30, cy, 54, pop(lt, 0.4)); return;
        }
        if (mode === 'chain') {
          Q.cream(); const steps = ['BREATHE IN', 'LOCK', 'SQUEEZE', 'BLAST'], cols = [C.cyan, C.ink, C.red, C.yellow];
          const xs = [330, 800, 1220, 1620]; steps.forEach((w, i) => { const x = xs[i], p = pop(lt, 0.3 + i * 0.5); K.pill(w, x, 420, 52, cols[i], i === 3 ? C.ink : C.white, p); if (i < 3) K.arrow((x + xs[i + 1]) / 2 - 10 + (i === 0 ? 25 : 0), 520, 60, 0, pop(lt, 0.55 + i * 0.5)); });
          P(label, 960, 180, C.ink); return;
        }
        if (mode === 'inhale' || mode === 'glottis' ) {
          K.xray(t); const inh = mode === 'inhale' ? eio(seg(lt, 0.2, Math.min(d, 3))) : 1, cl = mode === 'glottis' ? eio(seg(lt, 0.3, 0.8)) : 0;
          const sq = mode === 'glottis' ? clamp(lt - 0.9) * (0.6 + 0.4 * Math.sin(lt * 9)) : 0;
          lungs(760, 520, 1.15, inh, sq, t);
          if (mode === 'inhale') for (let i = 0; i < 6; i++) { const ph = (lt * 0.8 + i / 6) % 1; circle(760 + Math.sin(i) * 14, lerp(-40, 330, ph), 12, C.white); }
          gate(760, 170, 1.4, cl);
          if (mode === 'glottis') { for (const sd of [-1, 1]) K.arrow(760 + sd * 520, 560, 90 * clamp(lt - 0.8), sd > 0 ? Math.PI : 0, clamp(lt - 0.8)); for (let i = 0; i < 14; i++) circle(760 + (rnd(i) - 0.5) * 420 + Math.sin(lt * 30 + i) * 6 * sq, 420 + rnd(i + 2) * 300, 10, C.white); K.tag('GLOTTIS', 1350, 200, 800, 170, 46, pop(lt, 0.5)); }
          P(label, 1400, 700, C.yellow, C.ink, 0.5); return;
        }
        if (mode === 'bottle') {
          Q.cream(); const sh = Math.sin(lt * 30) * 12 * clamp(lt - 0.3);
          ctx.save(); ctx.translate(900 + sh, 470); ctx.rotate(sh * 0.01);
          rr(-130, -160, 260, 420, 60); ctx.fillStyle = 'rgba(91,174,106,0.85)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
          rr(-50, -280, 100, 140, 20); ctx.fillStyle = 'rgba(91,174,106,0.85)'; ctx.fill(); ctx.stroke(); rr(-62, -320, 124, 56, 12); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
          bubbles(0, 60, 200, 340, 14 + Math.floor(lt * 6), t * 3);
          ctx.restore(); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.4; ctx.globalAlpha = clamp(lt - 0.6); line([[900 + Math.cos(a) * 380, 170 + Math.sin(a) * 120 + 60], [900 + Math.cos(a) * 450, 170 + Math.sin(a) * 160 + 60]], C.red, 10); ctx.globalAlpha = 1; }
          P(label, 1500, 450, C.red); return;
        }
        if (mode === 'burst' || mode === 'cloud' || mode === 'germs') {
          Q.cream(); const hx = mode === 'burst' ? 560 : 420, hs = mode === 'burst' ? 1.2 : 0.95;
          const go = mode === 'burst' ? clamp((lt - 0.25) * 3) : 1;
          const [nx, ny] = H2W(hx, 420, hs, 250, 90);
          if (mode === 'cloud' || mode === 'germs') { const r = 140 + eo(clamp(lt / Math.max(1, d - 0.5))) * 420; puffCloud(nx + 120 + r * 0.9, ny + 30, r, 0.35); }
          sideHead(hx, 420, hs, { eyes: 'closed', mouth: go > 0 ? 'o' : 'clamp', puff: go > 0 ? 0 : 0.6 });
          if (go > 0) {
            if (mode !== 'germs') spray(nx, ny, lt, mode === 'burst' ? 60 : 30, mode === 'cloud' ? 1100 : 1200, 0.55, go);
            if (mode === 'germs') { spray(nx, ny, lt, 70, 1300, 0.7, 1); for (let i = 0; i < 6; i++) { const ph = (lt * 0.25 + i / 6) % 1; microbe(nx + 200 + ph * 900, ny - 120 + rnd(i) * 260, 0.6, t, ['#7ED957', '#4FD1E8', '#F29AA7'][i % 3], i); } }
            if (mode === 'burst') K.speedLines(nx + 180, ny, go);
          }
          P(label, mode === 'burst' ? 1450 : 1450, 150, mode === 'burst' ? C.red : C.ink, C.white, 0.3); return;
        }
        if (mode === 'ruler') {
          Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 760, W + 600, 500);
          K.man({ x: 230, y: 400, s: 0.45, eyes: 'closed', mouth: 'o' });
          const L0 = 330, L1 = 1800, k = eo(seg(lt, 0.2, Math.min(d - 0.3, 3)));
          puffCloud(lerp(L0, L1, k * 0.5) + 60, 260, 90 + k * 500, 0.3); spray(330, 260, lt, 40, (L1 - L0) * k, 0.25, 1);
          rr(L0, 700, L1 - L0, 50, 10); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
          for (let m = 0; m <= 8; m++) { const x = lerp(L0, L1, m / 8); line([[x, 700], [x, 730]], C.ink, 6); ctx.font = '900 38px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(m + ' m', x, 680); }
          P(label, 1300, 140); return;
        }
        if (mode === 'oldbook' || mode === 'camera') {
          Q.cream();
          if (mode === 'oldbook') { ctx.save(); ctx.translate(760, 450); ctx.rotate(-0.08); rr(-320, -230, 640, 460, 20); ctx.fillStyle = '#B5763F'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); rr(-300, -210, 290, 420, 10); ctx.fillStyle = '#F6EBD2'; ctx.fill(); rr(10, -210, 290, 420, 10); ctx.fill(); bigText('100?', -155, -40, 90, C.yellow); for (let k = 0; k < 6; k++) { rr(40, -150 + k * 50, 220 - (k % 3) * 40, 14, 7); ctx.fillStyle = '#CDBB95'; ctx.fill(); } ctx.restore(); bigText('?', 1300, 420, 260, C.yellow, 0.1, pop(lt, 0.5)); }
          else { sideHead(1350, 420, 0.9, { eyes: 'closed', mouth: 'o' }); spray(1350 + 225, 500, lt, 20, 300, 0.4, 0.8, 0); ctx.save(); ctx.translate(520, 430); rr(-180, -110, 300, 200, 24); ctx.fillStyle = C.ink; ctx.fill(); circle(170, -10, 80, '#2B3D5A'); circle(170, -10, 50, C.cyan); line([[-40, 90], [-140, 380]], C.ink, 14); line([[-40, 90], [60, 380]], C.ink, 14); circle(-140, -80, 14, lt % 0.5 < 0.25 ? C.red : '#5A1A1A'); ctx.restore(); ctx.globalAlpha = 0.4; ctx.setLineDash([16, 14]); line([[700, 400], [1500, 330]], C.cyan, 6); line([[700, 440], [1500, 640]], C.cyan, 6); ctx.setLineDash([]); ctx.globalAlpha = 1; K.pill('~4.5 m/s', 1350, 720, 54, C.yellow, C.ink, pop(lt, 1.0)); }
          P(label, 960, 120); return;
        }
        if (mode === 'hose') {
          Q.cream(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-100, 700); ctx.bezierCurveTo(400, 760, 300, 420, 900, 440); ctx.strokeStyle = C.leaf; ctx.lineWidth = 60 + 10 * Math.sin(lt * 12) * clamp(lt - 0.4); ctx.stroke();
          rr(880, 400, 120, 80, 20); ctx.fillStyle = '#9AA7B4'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ell(1010, 440, 60, 46, C.skin); rr(990, 380, 50, 70, 25); ctx.fillStyle = C.skin; ctx.fill(); ctx.stroke();
          for (let i = 0; i < 20; i++) { const ph = (lt * 1.4 + rnd(i)) % 1, a = (rnd(i + 2) - 0.5) * 2.6; ctx.globalAlpha = 1 - ph; drop(1010 + Math.cos(a) * ph * 260, 440 + Math.sin(a) * ph * 260, 0.18, C.cyan); ctx.globalAlpha = 1; }
          P(label, 1450, 160); return;
        }
        if (mode === 'ear' || mode === 'eardrum' || mode === 'eardrum2') {
          K.xray(t);
          if (mode === 'ear') { const hx = 820, hy = 450, hs = 1.4; sideHead(hx, hy, hs, { xray: true, airway: true, tube: 2, eyes: 'n', mouth: 'flat' });
            for (let i = 0; i < 4; i++) { const ph = (lt * 0.7 + i / 4) % 1; const [x, y] = H2W(hx, hy, hs, lerp(44, -36, ph), lerp(70, 14, ph)); circle(x, y, 12, C.white); }
            K.tag(label === 'YOUR EARS' ? 'EAR' : 'TUBE', 1500, 300, ...H2W(hx, hy, hs, -10, 30), 50, pop(lt, 0.4)); P(label, 1500, 720, C.yellow, C.ink, 0.6); return; }
          const b = eo(seg(lt, 0.3, 1.2)) * (0.85 + 0.15 * Math.sin(lt * 9));
          rr(-300, 330, 900, 240, 0); ctx.fillStyle = '#C9566E'; ctx.fill(); K.pill('EAR CANAL', 300, 280, 40, C.white, C.ink, 1);
          ell(1100, 450, 380, 300, '#3A1F3A'); K.pill('MIDDLE EAR', 1100, 260, 40, C.white, C.ink, 1);
          ctx.beginPath(); ctx.moveTo(700, 240); ctx.quadraticCurveTo(700 - 220 * b, 450, 700, 660); ctx.strokeStyle = C.cyan; ctx.lineWidth = 16; ctx.stroke();
          K.tag('EARDRUM', 500, 760, 700 - 110 * b, 450, 44, pop(lt, 0.3));
          for (let i = 0; i < 8; i++) { const ph = (lt * 1.1 + i / 8) % 1; circle(lerp(1350, 760, ph), 330 + rnd(i) * 240, 12, C.white); }
          line([[1300, 700], [1500, 900]], '#2E7FA0', 50); K.pill('FROM THROAT', 1600, 700, 36, C.yellow, C.ink, 1);
          if (mode === 'eardrum2' && lt > 1) { line([[690 - 200 * b, 430], [700 - 170 * b, 460], [680 - 200 * b, 490]], C.red, 10); K.warning(1500, 300, 0.35); }
          P(label, 960, 120, mode === 'eardrum2' ? C.red : C.ink, C.white, 0.6); return;
        }
        if (mode === 'aneurysm') {
          K.xray(t); Q.brain(760, 430, 1.3, 0); const g = 1 + 0.2 * Math.max(0, Math.sin(lt * 5));
          ctx.lineCap = 'round'; line([[420, 560], [620, 460], [800, 470], [1000, 380]], C.red, 18); circle(800, 450, 34 * g, C.red); ctx.lineWidth = 5; ctx.strokeStyle = C.white; ctx.beginPath(); ctx.arc(800, 450, 34 * g + 8, 0, TAU); ctx.stroke();
          K.tag('WEAK SPOT', 1400, 280, 830, 440, 48, pop(lt, 0.4)); P(label, 1400, 700, C.yellow, C.ink, 0.6); return;
        }
        if (mode === 'case1' || mode === 'case2') {
          Q.cream(); const c1 = mode === 'case1';
          doc(760, 440, pop(lt, 0.05, 0.3), 'CASE REPORT', c1 ? 'TORN THROAT' : 'TORN WINDPIPE', c1 ? 'man, 34' : 'first known case', C.red);
          K.pill(c1 ? 'LEICESTER' : 'DUNDEE', 1450, 330, 60, C.ink, C.white, pop(lt, 0.5)); K.pill(c1 ? '2018' : '2023', 1450, 480, 60, C.yellow, C.ink, pop(lt, 0.8)); return;
        }
        if (mode === 'neckpop' || mode === 'crackle') {
          Q.cream(); sideHead(700, 330, 1.2, { eyes: mode === 'neckpop' ? 'squint' : 'n', mouth: 'flat' });
          const sw = eo(clamp(lt - 0.3)); ctx.globalAlpha = 0.5; ell(700 - 10, 330 + 330, 140 + 50 * sw, 120 + 30 * sw, C.pink); ctx.globalAlpha = 1;
          if (mode === 'neckpop') { bigText('POP!', 1050, 640, 120, C.yellow, -0.1, pop(lt, 0.3)); K.burst(1050, 640, 1.5, clamp(1 - (lt - 0.3) * 2)); }
          else { bubbles(690, 660, 220, 200, 14, t); for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(lt * 12 + k); line([[1000 + k * 50, 600], [1020 + k * 50, 640], [1000 + k * 50, 680]], C.ink, 8); ctx.globalAlpha = 1; } }
          P(label, 1450, 200, C.red); return;
        }
        if (mode === 'car') {
          ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.fillStyle = '#6E7C8A'; ctx.fillRect(-300, 700, W + 600, 500);
          for (let i = 0; i < 6; i++) { const x = ((i * 380 - lt * 600) % 2280 + 2280) % 2280 - 200; rr(x, 820, 160, 18, 9); ctx.fillStyle = C.white; ctx.fill(); }
          for (let i = 0; i < 14; i++) { const ph = (lt * 0.3 + rnd(i)) % 1; particle(1900 - ph * 1500, 150 + rnd(i + 1) * 400, 0, 1.2, t + i); }
          car(960, 540, 1, t);
          ctx.save(); ctx.beginPath(); ctx.moveTo(960 - 200, 470); ctx.lineTo(960 - 150, 360); ctx.lineTo(960 + 150, 360); ctx.lineTo(960 + 220, 470); ctx.closePath(); ctx.clip();
          sideHead(1010, 430, 0.36, { eyes: lt > 1 ? 'squint' : 'n', mouth: 'flat', pinch: lt > 1.6 }); ctx.restore();
          K.pill('HAY FEVER', 1500, 140, 48, C.yellow, C.ink, pop(lt, 0.4)); P(label, 400, 140); return;
        }
        if (mode === 'windpipe' || mode === 'windpipe2') {
          K.xray(t); const w2 = mode === 'windpipe2';
          if (w2) lungs(1300, 620, 0.9, 0.3, 0, t);
          windpipe(w2 ? 600 : 760, 470, w2 ? 0.9 : 1.0, pop(lt, 0.4), t, 1);
          if (w2) bubbles(1300, 600, 700, 300, Math.floor(clamp(lt / 2) * 22), t);
          K.tag(w2 ? 'AIR IN CHEST' : '~2 MM', w2 ? 1350 : 1300, 200, w2 ? 1250 : 850, w2 ? 520 : 430, 48, pop(lt, 0.7));
          P(label, w2 ? 960 : 1350, w2 ? 120 : 680, C.red, C.white, 0.5); return;
        }
        if (mode === 'eye') {
          Q.cream(); const blink = lt % 2.2 > 2.0 ? 1 : 0;
          for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; ctx.lineCap = 'round'; line([[760 + Math.cos(a) * 190, 450 + Math.sin(a) * 160], [760 + Math.cos(a) * 360, 450 + Math.sin(a) * 300]], C.red, 34); }
          ell(760, 450, 230, 200, C.white); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(760, 450, 230, 200, 0, 0, TAU); ctx.stroke();
          circle(820, 450, 90, '#4E7A3A'); circle(820, 450, 45, C.ink); circle(845, 420, 16, C.white);
          if (blink) { ell(760, 450, 236, 206, C.skin); }
          K.tag('MUSCLES', 1300, 220, 1000, 300, 46, pop(lt, 0.4)); Q.checkMark(1350, 520, 0.8 * pop(lt, 0.8, 0.3)); P(label, 1350, 760, C.leaf, C.white, 1.0); return;
        }
        if (mode === 'sun') {
          sunScene(t); rr(150, 200, 360, 640, 10); ctx.fillStyle = '#3A2A20'; ctx.fill();
          const k = eio(seg(lt, 0.2, 1.4)); sideHead(lerp(330, 780, k), 470, 0.9, { eyes: lt > 1.6 ? 'closed' : 'squint', mouth: lt > 2 ? 'o' : 'flat' });
          if (lt > 2) spray(lerp(330, 780, k) + 225, 550, lt - 2, 30, 500, 0.5, 1);
          P(label, 1100, 140, C.ink); return;
        }
        if (mode === 'sleep') {
          Q.bedScene(t, 'closed', Math.sin(lt * 1.3) * 0.3);
          for (let i = 0; i < 3; i++) { const ph = (lt * 0.5 + i / 3) % 1; ctx.globalAlpha = (1 - ph) * 0.8; bigText('z', 420 + ph * 100, 420 - ph * 140, 50, C.white); ctx.globalAlpha = 1; }
          K.pill('ACHOO', 1000, 300, 50, C.white, C.ink, pop(lt, 0.5)); K.redX(1000, 300, 0.35, pop(lt, 0.9)); P(label, 960, 100, C.white, C.ink, 0.3); return;
        }
        if (mode === 'tissue' || mode === 'tissue2') {
          Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 780, W + 600, 400);
          if (mode === 'tissue') { sideHead(700, 380, 1.1, { eyes: 'closed', mouth: 'o' }); const [nx, ny] = H2W(700, 380, 1.1, 260, 90); ctx.save(); ctx.translate(nx + 40, ny); ctx.rotate(0.1); rr(-40, -110, 120, 220, 20); ctx.fillStyle = TISS; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); tissueBox(1400, 700, 1.1, t); }
          else { tissueBox(420, 700, 1, t); const k = eio(seg(lt, 0.3, 1.2)); ctx.save(); ctx.translate(lerp(700, 1100, k), lerp(300, 620, k) - Math.sin(k * Math.PI) * 200); ctx.rotate(k * 4); circle(0, 0, 50, TISS); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
            rr(1020, 620, 180, 200, 16); ctx.fillStyle = '#6E7C8A'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
            for (const sd of [-1, 1]) ell(1550 + sd * 70, 520, 60, 90, C.skin, sd * 0.3); bubbles(1550, 480, 260, 220, 12, t); K.pill('WASH HANDS', 1550, 720, 40, C.cyan, C.ink, pop(lt, 1.2)); }
          P(label, 960, 120); return;
        }
        if (mode === 'elbow') {
          Q.cream(); const hx = 700, hy = 400, hs = 1.15;
          sideHead(hx, hy, hs, { eyes: 'closed', mouth: 'o' });
          const [nx, ny] = H2W(hx, hy, hs, 250, 100);
          // sleeve arm crossing in front of the face
          ctx.lineCap = 'round'; const A = [[hx + 10, hy + 560], [nx + 60, ny + 30], [hx + 200, hy - 120]]; line(A, C.shirtShade, 120); line(A, C.shirt, 100); circle(hx + 200, hy - 130, 46, C.skin);
          spray(nx + 60, ny, lt, 18, 90, 1.2, 0.8);
          K.pill('SLEEVE CATCHES IT', 1450, 420, 44, C.leaf, C.white, pop(lt, 0.7)); P(label, 1450, 150); return;
        }
      },
      cues(st, d) {
        cue(st + 0.35, 'pop', { gain: 0.3 });
        if (mode === 'burst' || mode === 'cloud' || mode === 'germs') cue(st + 0.25, 'whoosh', { gain: 0.5 });
        if (mode === 'pinch' || mode === 'press' || mode === 'bottle') cue(st + 0.5, 'slide', { gain: 0.3, dur: Math.min(d, 2) });
        if (mode === 'neckpop') cue(st + 0.3, 'slam', { gain: 0.5 });
        if (mode === 'brainstem' || mode === 'nerve' || mode === 'center') cue(st + 0.3, 'zip', { gain: 0.3 });
        if (mode === 'windpipe' || mode === 'throat' || mode === 'tear') cue(st + 0.6, 'thud', { gain: 0.4 });
        if (mode === 'deadend') cue(st + 0.5, 'slam', { gain: 0.4 });
        if (mode === 'tissue2' || mode === 'crackle') cue(st + 0.3, 'bubbles', { gain: 0.2, dur: Math.min(d, 2) });
      },
    };
  },
});

export function buildShots() {
  const S = [], CUES = [];
  cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const lines = window.OP.script.lines;
  const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);
  for (let i = 0; i < lines.length; i++) {
    const [tpl, ...args] = lines[i].shot;
    const mk = TPL[tpl]; if (!mk) throw new Error('no template ' + tpl);
    const st = cutAt(i), en = i + 1 < lines.length ? cutAt(i + 1) : T.dur, d = en - st;
    const sh = mk(args), camA = sh.cam || [960, 450];
    const splits = [st];
    const n = d > 11 ? 3 : d > 5.6 ? 2 : 1, ws = lineWords(i);
    for (let k = 1; k < n; k++) {
      const mid = st + d * k / n;
      const w = ws.length ? ws.reduce((b, x) => (Math.abs(x.s - mid) < Math.abs(b.s - mid) ? x : b), ws[0]) : null;
      const sp = w ? w.s - 0.05 : mid;
      if (sp - splits[splits.length - 1] > 2.2 && en - sp > 2.2) splits.push(sp);
    }
    splits.forEach((s0, k) => {
      const cam = k === 0 ? camA : [camA[0] + ((i + k) % 2 ? 160 : -160), camA[1] - 30 * k];
      S.push({ id: `S${String(i + 1).padStart(3, '0')}${k ? 'bc'[k - 1] : ''}`, at: s0, cam, zoom: k ? 0.16 : sh.zoom ?? 0.06, note: tpl + ' ' + args.join('|'),
        draw: (lt, dd, t) => sh.draw(lt + (s0 - st), d, t) });
      cue(s0, 'whoosh', { gain: k ? 0.25 : 0.4 });
    });
    sh.cues && sh.cues(st, d);
  }
  return { shots: S, cues: CUES };
}
