// WHAT IF YOU NEVER CUT YOUR HAIR OR NAILS: landscape long-form. Shots are generated from script.json "shot" specs:
// one shot per line, and long lines (> 5.6 s) split into two shots at a word near the middle (new camera framing).
import { TAU, ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, line, circle, ell, rr, fillAll } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import * as K from './core/kit.js';
import * as Q from './core/kit2.js';

const MAN = { x: 760, y: 430, s: 0.62 };
const pop = (lt, a, d = 0.22) => (lt < a ? 0 : eob(seg(lt, a, a + d)));
let cue;
// ───────── hair & nails props ─────────
const NAIL = '#F6E7DA', NAILTIP = '#FFFFFF', NAILLINE = '#C9B8A8', HORN = '#E2CC8F';
function scissors(x, y, s, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.rotate(sd * (0.18 + open * 0.5));
    ctx.beginPath(); ctx.moveTo(-8 * sd, 0); ctx.lineTo(0, -190); ctx.lineTo(16 * sd, -10); ctx.closePath(); ctx.fillStyle = '#C9D3DE'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(sd * 4, 70, 40, 0, TAU); ctx.lineWidth = 22; ctx.strokeStyle = sd < 0 ? C.red : C.cyan; ctx.stroke();
    ctx.restore();
  }
  circle(0, 0, 10, C.ink);
  ctx.restore();
}
const nailPx = (mm) => (mm <= 60 ? 4.4 * mm : 264 + Math.min(240, (mm - 60) * 1.1));
// draws a nail free edge from (0,0) going "up" (-y) in local coords; curl bends it, twist shades it
function freeNail(Lpx, w, curl, dir, opts = {}) {
  if (Lpx < 1) return;
  const pts = []; let x = 0, y = 0, a = -Math.PI / 2; const st = 6, n = Math.max(2, Math.ceil(Lpx / st));
  for (let i = 0; i <= n; i++) { pts.push([x, y, i / n]); const u = i * st; const k = curl * (0.0006 + u * 0.000022) * dir; a += k * st; x += Math.cos(a) * st; y += Math.sin(a) * st; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [0, 1]) for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1], p1 = pts[i], ww = w * (1 - p1[2] * (opts.taper ?? 0.45));
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
    if (pass === 0) { ctx.strokeStyle = C.ink; ctx.lineWidth = ww + 9; }
    else { const band = opts.twist ? (Math.sin(p1[2] * Lpx * 0.05) > 0.3) : false; ctx.strokeStyle = opts.color || (band ? NAILLINE : (p1[2] > 0.92 && !opts.color ? NAIL : NAIL)); ctx.lineWidth = ww; }
    ctx.stroke();
  }
  if (opts.dirt) { ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < Math.min(pts.length, 5); i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.strokeStyle = '#6B5A3A'; ctx.lineWidth = w * 0.5; ctx.stroke(); ctx.globalAlpha = 1; }
  return pts[pts.length - 1];
}
const FING = [ // [baseX, length, angle] relative to hand centre, palm top at y=0
  [-150, 250, -0.10], [-52, 290, -0.03], [48, 280, 0.03], [142, 220, 0.11]];
function germ(x, y, r, t, i) {
  ctx.save(); ctx.translate(x + Math.sin(t * 3 + i) * 4, y + Math.cos(t * 2.5 + i) * 4);
  ctx.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, rr2 = r * (1 + 0.15 * Math.sin(k * 3 + t * 4 + i)); ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } ctx.closePath();
  ctx.fillStyle = i % 2 ? C.leaf : '#8BC34A'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(-r * 0.3, -r * 0.15, r * 0.18, C.ink); circle(r * 0.3, -r * 0.15, r * 0.18, C.ink);
  ctx.beginPath(); ctx.arc(0, r * 0.15, r * 0.3, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
// big back-of-hand, fingers up. mm = free-edge length; mode extras
function bigHand(cx, cy, s, mm, mode, lt, t) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  // wrist + palm
  rr(-170, 120, 300, 400, 60); ctx.fillStyle = C.shirt; ctx.fill();
  rr(-150, 80, 260, 120, 50); ctx.fillStyle = C.skin; ctx.fill();
  rr(-200, -40, 400, 230, 90); ctx.fill();
  // thumb
  ctx.save(); ctx.translate(-180, 110); ctx.rotate(-0.9); rr(-42, -200, 84, 220, 42); ctx.fillStyle = C.skin; ctx.fill(); rr(-30, -196, 60, 70, 24); ctx.fillStyle = NAIL; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.skinShade; ctx.stroke();
  ctx.translate(0, -190); const thumbTip = freeNail(nailPx(mm) * 0.9, 50, mode === 'curl' || mode === 'spiral' ? (mode === 'spiral' ? 2.4 : 1.2) : 0, -1, { twist: mode === 'spiral' });
  ctx.restore();
  const tips = [];
  FING.forEach(([bx, len, ang], i) => {
    ctx.save(); ctx.translate(bx, 0); ctx.rotate(ang);
    rr(-40, -len, 80, len + 40, 40); ctx.fillStyle = C.skin; ctx.fill();
    for (const k of [0.35, 0.65]) line([[-22, -len * k], [22, -len * k]], C.skinShade, 5);
    rr(-30, -len + 4, 60, 78, 26); ctx.fillStyle = NAIL; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.skinShade; ctx.stroke();
    ctx.globalAlpha = 0.5; ell(0, -len + 66, 20, 8, C.white); ctx.globalAlpha = 1;
    if (mode === 'line') { const u = clamp(0.25 + lt * 0.12, 0, 0.95); line([[-26, -len + 70 - u * 64], [26, -len + 70 - u * 64]], C.pinkDark, 6); }
    ctx.translate(0, -len + 6);
    let L = nailPx(mm), curl = 0;
    if (mode === 'curl') curl = 1.0 + i * 0.15; if (mode === 'spiral') curl = 2.0 + i * 0.25;
    const dir = i % 2 ? 1 : -1;
    if (mode === 'snap' && i === 1) {
      const fall = clamp((lt - 0.7) / 1.2), keep = L * 0.35;
      freeNail(keep, 54, 0, 1);
      if (fall < 1) { ctx.save(); ctx.translate(0, -keep); ctx.translate(fall * 160, fall * fall * 900); ctx.rotate(fall * 2.2); freeNail(L - keep, 48, 0, 1); ctx.restore(); }
      if (lt > 0.6 && lt < 1.2) for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; line([[Math.cos(a) * 30, -keep + Math.sin(a) * 30], [Math.cos(a) * 60, -keep + Math.sin(a) * 60]], C.yellow, 7); }
    } else {
      const tip = freeNail(L, 54, curl, dir, { twist: mode === 'spiral', dirt: mode === 'germs' });
      tips.push(tip);
    }
    if (mode === 'germs' && i < 3) for (let k = 0; k < 3; k++) germ(-20 + k * 20, -4 - k * 6, 13, t, i * 3 + k);
    ctx.restore();
  });
  ctx.restore();
  return tips;
}
// fingertip side cross-section
function tipSection(mode, lt, t) {
  fillAll(C.bg);
  const Y = 560;
  const shrink = mode === 'shrink' ? eio(seg(lt, 0.4, 2.2)) * 40 : 0;
  // finger body
  ctx.beginPath(); ctx.moveTo(-100, Y - 170); ctx.lineTo(1260 - shrink, Y - 170); ctx.quadraticCurveTo(1460 - shrink, Y - 150, 1440 - shrink, Y + 30); ctx.quadraticCurveTo(1420 - shrink, Y + 190, 1180, Y + 200); ctx.lineTo(-100, Y + 200); ctx.closePath();
  ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.stroke();
  // bone
  rr(200, Y - 20, 900, 130, 60); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gumEdge; ctx.stroke();
  // nail bed
  const bedOn = mode === 'bed';
  rr(640, Y - 175, 740 - shrink, 60, 20); ctx.fillStyle = C.pinkLight; ctx.fill();
  for (let k = 0; k < 6; k++) { const x = 680 + k * 110; line([[x, Y - 120], [x + 40, Y - 160], [x + 90, Y - 125]], C.red, bedOn ? 8 : 5); }
  if (bedOn) for (let k = 0; k < 5; k++) { const x = 700 + k * 130, g = 0.5 + 0.5 * Math.sin(lt * 8 + k); ctx.globalAlpha = g; line([[x, Y - 30], [x + 30, Y - 120]], C.yellow, 7); ctx.globalAlpha = 1; }
  // matrix
  const mOn = mode === 'matrix' || mode === 'make';
  ell(600, Y - 150, 90, 50, C.pinkDark);
  if (mode === 'matrix') { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(lt * 6); ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.ellipse(600, Y - 150, 130, 85, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
  // nail plate (slides right when pushing)
  const push = mode === 'push' ? (lt * 30) % 60 : 0;
  const plateEnd = 1480 + (mode === 'dead' ? -eio(seg(lt, 1.0, 1.3)) * 0 : 0);
  ctx.save(); rr(560, Y - 240, plateEnd - 560, 66, 30); ctx.fillStyle = NAIL; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = NAILLINE; ctx.stroke();
  ctx.beginPath(); ctx.rect(560, Y - 240, plateEnd - 560, 66); ctx.clip();
  for (let x = 560 + push - 60; x < plateEnd; x += 60) line([[x, Y - 236], [x, Y - 178]], '#EBDCCD', 4);
  ctx.restore();
  // cut-off tip in 'dead' mode
  const cut = mode === 'dead' ? eio(seg(lt, 1.0, 1.4)) : 0;
  if (mode === 'dead') {
    if (cut > 0) { ctx.fillStyle = C.bg; ctx.fillRect(1440, Y - 260, 200, 110); ctx.save(); ctx.translate(1500 + cut * 60, Y - 207 + cut * cut * 300); ctx.rotate(cut * 1.5); rr(-60, -33, 100, 66, 20); ctx.fillStyle = NAIL; ctx.fill(); ctx.restore(); }
    scissors(lerp(1700, 1460, eio(seg(lt, 0.2, 0.9))), Y - 210, 0.9, cut > 0 ? 0 : 0.5 + 0.3 * Math.sin(lt * 10));
  }
  // cuticle fold
  ctx.beginPath(); ctx.moveTo(470, Y - 260); ctx.quadraticCurveTo(600, Y - 300, 660, Y - 242); ctx.lineTo(660, Y - 230); ctx.quadraticCurveTo(560, Y - 230, 470, Y - 200); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-100, Y - 260); ctx.lineTo(480, Y - 260); ctx.lineTo(470, Y - 200); ctx.lineTo(-100, Y - 170); ctx.closePath(); ctx.fill();
  // new cells: pink (alive) → ivory (dead) moving into the plate
  if (mOn || mode === 'push') for (let k = 0; k < 7; k++) {
    const ph = (lt * 0.35 + k / 7) % 1, x = lerp(560, 900, ph), y = lerp(Y - 150, Y - 207, eio(clamp(ph * 2.2)));
    const fl = lerp(1, 0.45, clamp(ph * 2)), col = ph < 0.35 ? C.pink : ph < 0.6 ? C.pinkLight : NAIL;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / fl * 0.7, fl); circle(0, 0, 22, col); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  if (mode === 'shrink') {
    // ruler under the tip showing it looks longer
    const base = 1440 - shrink; line([[base, Y + 260], [1480, Y + 260]], C.red, 12); K.arrow(base + 10, Y + 300, 60, Math.PI, clamp(lt - 0.5));
  }
  // labels
  const lab = (txt, x, y, tx, ty, at) => K.tag(txt, x, y, tx, ty, 40, pop(lt, at));
  if (mode === 'make' || mode === 'matrix') lab('MATRIX', 300, 200, 560, Y - 150, 0.5);
  if (mode === 'make' || mode === 'push') lab('NAIL PLATE', 1250, 200, 1100, Y - 220, 0.8);
  if (mode === 'bed') lab('NERVES + BLOOD', 1500, 250, 1000, Y - 130, 0.5);
  if (mode === 'dead' && lt > 1.4) { K.pill('NO PAIN', 1500, 760, 54, C.leaf, C.white, pop(lt, 1.4)); }
}
// toe, side view
function toeSection(mode, lt, t) {
  Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 820, W + 600, 400);
  const Y = 640;
  ctx.beginPath(); ctx.moveTo(-200, Y - 220); ctx.lineTo(1020, Y - 150); ctx.quadraticCurveTo(1260, Y - 140, 1250, Y + 40); ctx.quadraticCurveTo(1240, Y + 180, 1000, Y + 180); ctx.lineTo(-200, Y + 180); ctx.closePath();
  ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.stroke();
  const grow = mode === 'grow' ? eio(seg(lt, 0.3, 2.5)) : 1;
  ctx.save(); ctx.translate(1150, Y - 140);
  rr(-330, -38, 330, 52, 22); ctx.fillStyle = mode === 'ram' ? HORN : NAIL; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = NAILLINE; ctx.stroke();
  if (mode === 'ram') {
    // thick, ridged, curling horn
    const k = eio(seg(lt, 0.1, 1.6));
    let x = 0, y = -12, a = 0.1; const n = 40;
    for (let i = 0; i < n * k; i++) { const w = 70 - i * 0.9; ctx.save(); ctx.translate(x, y); ctx.rotate(a); rr(-6, -w / 2, 22, w, 8); ctx.fillStyle = i % 4 < 2 ? HORN : '#CDB473'; ctx.fill(); ctx.restore(); x += Math.cos(a) * 10; y += Math.sin(a) * 10; a -= 0.085; }
  } else {
    const L = mode === 'grow' ? lerp(40, 170, grow) : 130;
    const bend = mode === 'shoe' || mode === 'ingrown' ? 2.6 : 0.3;
    ctx.save(); ctx.translate(-10, -12); ctx.rotate(Math.PI / 2); freeNail(L, 44, bend * (mode === 'shoe' ? eio(seg(lt, 0.4, 1.4)) : 1), 1); ctx.restore();
  }
  ctx.restore();
  if (mode === 'shoe') {
    const sq = eio(seg(lt, 0.4, 1.4)) * 20;
    ctx.beginPath(); ctx.moveTo(-200, Y - 300); ctx.lineTo(1100, Y - 270); ctx.quadraticCurveTo(1340 - sq, Y - 250, 1340 - sq, Y + 40); ctx.quadraticCurveTo(1340 - sq, Y + 230, 1050, Y + 230); ctx.lineTo(-200, Y + 230);
    ctx.lineWidth = 46; ctx.strokeStyle = C.pants; ctx.stroke(); ctx.lineWidth = 46; ctx.strokeStyle = C.pants;
    ctx.fillStyle = C.ink; ctx.fillRect(-200, Y + 230, 1600, 40);
    K.arrow(1580, Y - 100, 140, Math.PI, clamp(lt * 2));
  }
  if (mode === 'ingrown') { const g = 0.5 + 0.5 * Math.sin(lt * 6); ctx.globalAlpha = 0.35 + 0.3 * g; circle(1150, Y - 120, 90, C.red); ctx.globalAlpha = 1; K.shockLines(1150, Y - 120, 120, clamp(lt * 2)); }
}
// hair follicle cross-section
function follicle(mode, lt, t) {
  fillAll(C.bg);
  const sky = 230;
  ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, sky + 300);
  ctx.fillStyle = C.skin; ctx.fillRect(-300, sky, W + 600, 120);
  ctx.fillStyle = C.pinkLight; ctx.fillRect(-300, sky + 120, W + 600, 900);
  ctx.globalAlpha = 0.4; for (let i = 0; i < 8; i++) circle(rnd(i) * W, sky + 200 + rnd(i + 3) * 600, 30, C.pink); ctx.globalAlpha = 1;
  const FX = 420;
  let bulbY = 860, bulbR = 70, hairTop = sky - 40, oldOff = 0, newLen = 0;
  if (mode === 'grow') { hairTop = sky - 40 - lt * 40; }
  if (mode === 'stop') { const k = eio(seg(lt, 0.3, 2)); bulbY = lerp(860, 600, k); bulbR = lerp(70, 40, k); }
  if (mode === 'shed') { bulbY = 600; bulbR = 40; oldOff = eio(seg(lt, 0.3, 2.0)) * 700; newLen = eio(seg(lt, 1.0, 3.5)); }
  // follicle sheath
  rr(FX - 60, sky + 40, 120, 860 - sky, 50); ctx.fillStyle = C.pinkDark; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
  // old hair
  ctx.save(); ctx.translate(0, -oldOff);
  line([[FX, bulbY - bulbR * 0.5], [FX, hairTop]], C.hair, 26);
  if (hairTop < sky) { ctx.beginPath(); ctx.moveTo(FX, hairTop); ctx.quadraticCurveTo(FX + 120, hairTop - 140, FX + 300, hairTop - 120); ctx.strokeStyle = C.hair; ctx.lineWidth = 24; ctx.stroke(); }
  if (mode !== 'shed') { ell(FX, bulbY, bulbR, bulbR * 0.9, C.hair); if (mode === 'grow') for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + lt * 2; circle(FX + Math.cos(a) * (bulbR + 14), bulbY + Math.sin(a) * (bulbR * 0.9 + 14), 10, C.yellow); } }
  else ell(FX, bulbY, 26, 30, C.hair);
  ctx.restore();
  if (mode === 'shed' && newLen > 0) { ell(FX, 860, 70 * newLen + 10, 60 * newLen + 8, C.hairHi); line([[FX, 860], [FX, 860 - newLen * 300]], C.hairHi, 20); }
  // phase strip
  const ph = { grow: 0, stop: 1, shed: 2 }[mode] ?? 0;
  ['ANAGEN', 'CATAGEN', 'TELOGEN'].forEach((nm, i) => K.pill(nm, 1160 + 0 * i, 430 + i * 130, 48, i === ph ? C.yellow : C.white, C.ink, pop(lt, 0.15 + i * 0.1) * (i === ph ? 1.08 : 0.9)));
  ['GROWING', 'STOPPING', 'RESTING + SHED'].forEach((nm, i) => { ctx.font = '800 32px Inter'; ctx.fillStyle = i === ph ? C.ink : '#8A7F78'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm, 1380, 430 + i * 130); });
}
// person with long hair (length in meters from the crown)
function hairPerson(lenM, lt, t, xs, s) {
  fillAll(C.bg); ctx.fillStyle = C.floor; ctx.fillRect(-300, 900, W + 600, 400);
  const x0 = xs, y0 = 900 - 620 * s; // feet on floor y=900
  const pxPerM = 1100 * s / 1.75, crownY = y0 - 478 * s;
  const Lpx = lenM * pxPerM, drop = 900 - (crownY + 40 * s);
  const hw = 150 * s; // half width of the hair curtain
  if (lenM > 0.2) {
    const down = Math.min(Lpx, drop), rest = Math.max(0, Lpx - drop);
    ctx.fillStyle = C.hair;
    ctx.beginPath(); ctx.moveTo(x0 - hw * 0.8, crownY + 60 * s);
    ctx.bezierCurveTo(x0 - hw * 1.2, crownY + down * 0.3, x0 - hw * 1.1, crownY + down * 0.8, x0 - hw, crownY + down);
    if (rest > 0) { ctx.lineTo(x0 + hw + rest, 900); ctx.lineTo(x0 + hw + rest, 900 - 110 * s); ctx.lineTo(x0 + hw, 900 - 150 * s); }
    else ctx.lineTo(x0 + hw, crownY + down);
    ctx.bezierCurveTo(x0 + hw * 1.1, crownY + down * 0.8, x0 + hw * 1.2, crownY + down * 0.3, x0 + hw * 0.8, crownY + 60 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.hairHi; ctx.lineWidth = 5; 
    if (rest > 0) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x0 + hw, 900 - 15 * s - k * 12 * s); ctx.lineTo(x0 + hw + rest - 40, 900 - 10 * s - k * 9 * s); ctx.stroke(); }
  }
  K.man({ x: x0, y: y0, s, arm: K.ARM.hip, armL: K.ARM.down, eyes: lenM > 3 ? 'wide' : 'n', mouth: 'smile', brow: lenM > 3 ? 0.8 : 0.3 });
  if (lenM > 0.2) { // strands over the shoulders, down the front
    const fl = Math.min(Lpx, drop) - 40 * s;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x0 + sd * 100 * s, crownY + 90 * s); ctx.quadraticCurveTo(x0 + sd * 150 * s, crownY + 200 * s, x0 + sd * 120 * s, crownY + fl);
      ctx.lineTo(x0 + sd * 60 * s, crownY + fl - 10 * s); ctx.quadraticCurveTo(x0 + sd * 80 * s, crownY + 200 * s, x0 + sd * 70 * s, crownY + 90 * s); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill(); }
  }
  return { crownY, pxPerM, Lpx, drop };
}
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
        const sway = expr === 'tired' || expr === 'yawn' ? Math.sin(lt * 1.6) * 0.03 : 0;
        ctx.save(); ctx.translate(MAN.x, MAN.y + 380); ctx.rotate(sway); ctx.translate(-MAN.x, -MAN.y - 380);
        K.man({ x: MAN.x + shake, y: MAN.y + Math.sin(lt * 2.2) * 3, s: MAN.s, arm, armL, eyes, mouth, brow, finger, smirk, frown, holding: hold });
        ctx.restore();
        if (sh) K.shockLines(MAN.x, MAN.y - 220, 110, clamp(lt * 4));
        if (expr === 'tired' || expr === 'yawn') for (let i = 0; i < 3; i++) { const ph = (lt * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - ph; bigText('Z', MAN.x + 110 + ph * 120 + i * 10, MAN.y - 300 - ph * 160, 50 + i * 14, C.white); ctx.globalAlpha = 1; }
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
        bigText(title, 960, 440, 170, C.white, 0, pop(lt, 0.2, 0.3));
        K.pill(sub, 960, 640, 56, C.yellow, C.ink, pop(lt, 0.45));
        for (let i = 0; i < 9; i++) circle(960 + (i - 4) * 46, 790, i + 1 === +n ? 14 : 9, i + 1 <= +n ? C.cyan : '#2B3D5A');
        scissors(230, 780 + Math.sin(t) * 8, 0.9, Math.sin(t * 3) * 0.25);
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
        ctx.save(); ctx.translate(-66, -230); ctx.scale(1.9, 0.78); K.insideStomach(t, label === 'ACID UP' ? clamp(0.3 + lt * 0.25) : 0.5); ctx.restore();
        K.gum(960 + Math.sin(lt * 1.3) * 60, lerp(-80, 470, eob(seg(lt, 0, 0.9))) + Math.sin(lt * 2) * 14, 2.6, Math.sin(lt * 0.9) * 0.4);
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
        { const [x, y, a] = G.at(0.08 + (lt / Math.max(d, 1)) * 0.8); K.gum(x, y, 0.85, a); }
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
    const num = (v) => parseFloat(v) * (/MIN/.test(v) ? 60 : 1);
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
        scissors(320, 640 + Math.sin(t * 2) * 10, 1.2, Math.sin(t * 4) * 0.3);
      },
      cues(st) { cue(st + 0.5, 'pop', { gain: 0.5 }); cue(st + 0.9, 'sparkle', { gain: 0.4, dur: 1 }); },
    };
  },

  // ───────── hair & nails templates ─────────
  hand([from, to, mode, label]) {
    const a = +from, b = +to;
    return {
      cam: [900, 470], zoom: 0.06,
      draw(lt, d, t) {
        Q.cream();
        const mm = lerp(a, b, eio(seg(lt, 0.2, Math.max(1.2, Math.min(d, 6) - 0.4))));
        const big = mm > 60 || mode === 'spiral' || mode === 'curl';
        const s = big ? 0.78 : 1.0, cy = big ? 600 : 640;
        let hx = 760, hy = cy;
        if (mode === 'type') { hy += Math.abs(Math.sin(lt * 9)) * -24; }
        if (mode === 'type') {
          rr(260, 880, 1100, 160, 26); ctx.fillStyle = C.ink; ctx.fill();
          for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++) { rr(290 + k * 106, 900 + r * 70, 90, 56, 12); ctx.fillStyle = '#3A3F4A'; ctx.fill(); }
        }
        const tips = bigHand(hx, hy, s, mm, mode, lt, t);
        if (mode === 'type') for (let k = 0; k < 3; k++) { const ph = (lt * 1.5 + k / 3) % 1; ctx.globalAlpha = 1 - ph; bigText(['CLACK', 'TAP', 'CLICK'][k], 1250 + k * 40, 520 - ph * 160 - k * 120, 54, C.white); ctx.globalAlpha = 1; }
        if (mode === 'germs') { ctx.save(); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(1300, 380, 150, 0, TAU); ctx.stroke(); ctx.fillStyle = C.white; ctx.fill(); ctx.clip(); for (let k = 0; k < 7; k++) germ(1300 + Math.cos(k * 2.3) * 80, 380 + Math.sin(k * 1.7) * 70, 30, t, k); ctx.restore(); line([[1406, 486], [1500, 580]], C.ink, 26); }
        if (!['germs'].includes(mode)) {
          const mmTxt = mm >= 100 ? (mm / 100).toFixed(mm >= 1000 ? 0 : 1) + ' M+' : Math.round(mm) + ' MM';
          if (mode !== 'type' && mode !== 'spiral' && mode !== 'curl' && mode !== 'snap') { rr(1260, 560, 360, 120, 30); ctx.fillStyle = C.ink; ctx.fill(); bigText(Math.round(mm) + ' MM', 1440, 620, 70, C.yellow); }
        }
        if (label) K.pill(label, 1440, mode === 'germs' ? 680 : 300, 54, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st, d) { cue(st + 0.3, mode === 'snap' ? 'slam' : 'slide', { gain: 0.3, dur: Math.min(d, 2) }); cue(st + 0.4, 'pop', { gain: 0.35 }); if (mode === 'type') for (let k = 0.2; k < Math.min(d, 4); k += 0.35) cue(st + k, 'tock', { gain: 0.2 }); },
    };
  },
  tip([mode, label]) {
    return {
      cam: [960, 470], zoom: 0.07,
      draw(lt, d, t) { tipSection(mode, lt, t); if (label) K.pill(label, 760, 90, 54, C.ink, C.white, pop(lt, 0.3)); },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); if (mode === 'dead') cue(st + 1.0, 'slam', { gain: 0.4 }); if (mode === 'make' || mode === 'push') cue(st + 0.5, 'bubbles', { gain: 0.25, dur: 1.5 }); },
    };
  },
  foot([mode, label]) {
    return {
      cam: [960, 470], zoom: 0.07,
      draw(lt, d, t) { toeSection(mode, lt, t); if (label) K.pill(label, 960, 110, 54, C.ink, C.white, pop(lt, 0.3)); },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); if (mode === 'shoe' || mode === 'ingrown') cue(st + 0.6, 'thud', { gain: 0.4 }); },
    };
  },
  cycle([mode, label]) {
    return {
      cam: [960, 480], zoom: 0.06,
      draw(lt, d, t) { follicle(mode, lt, t); if (label) K.pill(label, 1400, 110, 54, C.ink, C.white, pop(lt, 0.3)); },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); if (mode === 'shed') cue(st + 0.5, 'zip', { gain: 0.3 }); },
    };
  },
  hair([from, to, label]) {
    const a = +from, b = +to;
    return {
      cam: [960, 470], zoom: 0.05,
      draw(lt, d, t) {
        const m = lerp(a, b, eio(seg(lt, 0.2, Math.max(1.2, Math.min(d, 6) - 0.4))));
        const x0 = b > 3 ? 300 : 700;
        hairPerson(m, lt, t, x0, b > 3 ? 0.42 : 0.62);
        // height marker
        const txt = m >= 1 ? m.toFixed(1) + ' M' : Math.round(m * 100) + ' CM';
        const bx = b > 3 ? 1000 : 1520, by = b > 3 ? 330 : 535; rr(bx - 190, by - 65, 380, 130, 30); ctx.fillStyle = C.ink; ctx.fill(); bigText(txt, bx, by, 76, C.yellow);
        if (b > 3) { // giraffe silhouette for scale
          const gx = 1650, gs = 0.42 * 1100 / 1.75; const gh = 5.0 * gs;
          ctx.globalAlpha = pop(lt, 0.8) > 0 ? 0.9 : 0; rr(gx - 60, 900 - gh * 0.42, 120, gh * 0.25, 40); ctx.fillStyle = C.yellow; ctx.fill(); rr(gx + 20, 900 - gh, 44, gh * 0.62, 20); ctx.fill(); ell(gx + 70, 900 - gh, 50, 26, C.yellow); for (const lx of [-50, 40]) rr(gx + lx, 900 - gh * 0.2, 22, gh * 0.2, 8), ctx.fill(); ctx.globalAlpha = 1;
          K.pill('GIRAFFE ~5 M', gx, 900 - gh - 60 < 60 ? 160 : 900 - gh - 60, 34, C.white, C.ink, pop(lt, 0.9));
        }
        if (label) K.pill(label, b > 3 ? 1000 : 1520, b > 3 ? 180 : 340, 54, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st, d) { cue(st + 0.2, 'slide', { gain: 0.3, dur: Math.min(d, 2) }); cue(st + 0.45, 'pop', { gain: 0.35 }); },
    };
  },

};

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
