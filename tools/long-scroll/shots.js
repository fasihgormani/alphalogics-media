// WHAT HAPPENS IF YOU SWALLOW GUM: landscape long-form. Shots are generated from script.json "shot" specs:
// one shot per line, and long lines (> 5.6 s) split into two shots at a word near the middle (new camera framing).
import { TAU, ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, line, circle, ell, rr, fillAll } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import * as K from './core/kit.js';
import * as Q from './core/kit2.js';

const MAN = { x: 760, y: 430, s: 0.62 };
const pop = (lt, a, d = 0.22) => (lt < a ? 0 : eob(seg(lt, a, a + d)));
let cue;

// ───────── scroll-video props ─────────
const PH_ARM = { e: [230, -20], h: [150, -170] };
function feedCard(x, y, s, idx) {
  const cols = [C.pink, C.cyan, C.yellow, C.shirt, C.leaf, C.red];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-200, -70, 400, 140, 18); ctx.fillStyle = cols[((idx % 6) + 6) % 6]; ctx.fill();
  const kind = ((idx * 7) % 3 + 3) % 3;
  if (kind === 0) { ctx.beginPath(); ctx.moveTo(-30, -36); ctx.lineTo(40, 0); ctx.lineTo(-30, 36); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); }
  if (kind === 1) { circle(-150, -30, 26, C.white); rr(-110, -44, 220, 22, 11); ctx.fillStyle = C.white; ctx.fill(); rr(-110, -6, 160, 18, 9); ctx.fill(); }
  if (kind === 2) { ctx.save(); ctx.translate(0, 6); ctx.scale(1.6, 1.6); ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-30, -8, -18, -30, 0, -14); ctx.bezierCurveTo(18, -30, 30, -8, 0, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function bigPhone(x, y, s, lt, t, clock) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-230, -420, 460, 840, 60); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(-205, -380, 410, 760, 40); ctx.fillStyle = '#16233A'; ctx.fill(); ctx.clip();
  const sw = Math.floor(lt / 1.1), f = eio(seg(lt % 1.1, 0.6, 0.95)), off = (sw + f) * 300;
  for (let k = -1; k < 4; k++) { const idx = Math.floor(off / 300) + k, yy = -240 + k * 300 - (off % 300); feedCard(0, yy + 60, 0.95, idx); }
  ctx.restore();
  ctx.font = '900 30px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(clock, 0, -395);
  // hand + thumb
  const th = Math.sin(seg(lt % 1.1, 0.55, 0.95) * Math.PI);
  rr(-250, 120, 140, 360, 70); ctx.fillStyle = C.skin; ctx.fill(); rr(110, 100, 140, 380, 70); ctx.fill();
  rr(-60 + th * 10, 230 - th * 160, 70, 190, 35); ctx.fillStyle = C.skinShade; ctx.fill();
  ctx.restore();
}
function smallPhone(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-70, -130, 140, 260, 22); ctx.fillStyle = C.ink; ctx.fill(); rr(-60, -116, 120, 232, 14); ctx.fillStyle = C.cyan; ctx.fill();
  rr(-46, -96, 92, 60, 8); ctx.fillStyle = C.pink; ctx.fill(); rr(-46, -24, 92, 60, 8); ctx.fillStyle = C.yellow; ctx.fill(); rr(-46, 48, 92, 50, 8); ctx.fillStyle = C.white; ctx.fill();
  ctx.restore();
}
function slotIcon(x, y, ic) {
  if (ic === 0) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 30 : 70, a = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
  if (ic === 1) { ctx.save(); ctx.translate(x, y + 10); ctx.scale(3, 3); ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-30, -8, -18, -30, 0, -14); ctx.bezierCurveTo(18, -30, 30, -8, 0, 14); ctx.fillStyle = C.pink; ctx.fill(); ctx.restore(); }
  if (ic === 2) { circle(x, y, 60, C.cyan); ctx.beginPath(); ctx.moveTo(x - 18, y - 30); ctx.lineTo(x + 30, y); ctx.lineTo(x - 18, y + 30); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); }
  if (ic === 3) { circle(x, y, 60, C.gumEdge); circle(x - 20, y - 12, 8, C.ink); circle(x + 20, y - 12, 8, C.ink); line([[x - 24, y + 24], [x + 24, y + 24]], C.ink, 8); }
}
function pigeon(x, y, s, peck) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(peck * 0.35);
  line([[-20, 150], [-30, 230]], C.pink, 12); line([[30, 150], [30, 230]], C.pink, 12);
  ell(0, 80, 150, 100, '#8E9AAF'); ell(-40, 70, 90, 60, '#7A8699', -0.3);
  ell(-150, 120, 60, 30, '#6B768A', 0.5);
  circle(110, -10, 62, '#8E9AAF'); ell(90, 40, 40, 30, C.cyan);
  circle(130, -24, 12, C.ink); circle(134, -28, 4, C.white);
  ctx.beginPath(); ctx.moveTo(165, -12); ctx.lineTo(215, 0); ctx.lineTo(165, 12); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.restore();
}
function bigEye(x, y, s, blink, dry, look, squeeze, dark) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const almond = () => { ctx.beginPath(); ctx.moveTo(-300, 0); ctx.quadraticCurveTo(0, -260, 300, 0); ctx.quadraticCurveTo(0, 260, -300, 0); ctx.closePath(); };
  almond(); ctx.fillStyle = C.skinShade; ctx.save(); ctx.scale(1.12, 1.2); ctx.fill(); ctx.restore();
  almond(); ctx.fillStyle = dry ? '#FBE3E3' : C.white; ctx.fill();
  ctx.save(); almond(); ctx.clip();
  if (dry) for (let i = 0; i < 9; i++) { const a = rnd(i) * TAU; line([[Math.cos(a) * 280, Math.sin(a) * 110], [Math.cos(a) * 190, Math.sin(a) * 80 + 14], [Math.cos(a) * 140, Math.sin(a) * 60]], C.red, 4); }
  const ix = look * 80;
  circle(ix, 0, 118, C.cyan); circle(ix, 0, 118 - 14, '#3DB5CC');
  if (squeeze > 0) { ctx.globalAlpha = 0.6; ctx.lineWidth = 18; ctx.strokeStyle = C.pink; ctx.beginPath(); ctx.arc(ix, 0, 140 - squeeze * 10, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
  circle(ix, 0, 52, C.navy); circle(ix + 36, -36, 20, C.white);
  if (dark) { ctx.globalAlpha = 0.5; rr(ix - 18, -14, 36, 50, 6); ctx.fillStyle = C.cyan; ctx.fill(); ctx.globalAlpha = 1; }
  // lids
  const b = clamp(blink);
  ctx.fillStyle = C.skin; ctx.fillRect(-320, -280, 640, 280 * b + 30 * 0 - 0 + (b > 0 ? 20 : 0) - 20 + 20 * 0); ctx.fillRect(-320, 280 - 280 * b * 0.9, 640, 280 * b);
  ctx.restore();
  ctx.save(); ctx.translate(0, -1); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const u = -0.75 + i * 0.25, px = u * 300, py = -(1 - u * u) * 130 * (1 - b) - 0; line([[px, py], [px * 1.15, py - 40]], C.ink, 8); }
  ctx.restore();
  ctx.restore();
}
function neckFig(x, y, a, t) {
  ctx.save(); ctx.translate(x, y);
  rr(-150, 0, 260, 280, 80); ctx.fillStyle = C.shirt; ctx.fill();
  // neck pivot at (0,-10)
  ctx.save(); ctx.translate(0, -10); ctx.rotate(a);
  rr(-40, -110, 80, 130, 30); ctx.fillStyle = C.skin; ctx.fill();
  circle(20, -230, 150, C.skin); ctx.beginPath(); ctx.arc(10, -250, 150, Math.PI * 0.9, Math.PI * 1.9); ctx.fillStyle = C.hair; ctx.fill();
  circle(110, -230, 14, C.ink); ell(-110, -220, 26, 40, C.skinShade);
  // weight hanging from the face
  const kgS = 0.4 + Math.abs(a) / 1.05 * 0.8;
  ctx.restore();
  // phone + arm
  line([[40, 120], [230, 190], [310, 120]], C.skin, 56); ctx.save(); ctx.translate(330, 80); ctx.rotate(-0.4); smallPhone(0, 0, 0.55, t); ctx.restore();
  // force arrow
  const f = Math.abs(a) / 0.8; if (f > 0.05) { const hx = 20 * Math.cos(a) + 230 * Math.sin(a), hy = -10 + 20 * Math.sin(a) - 230 * Math.cos(a); K.arrow(hx - 200, hy - 40, 60 + f * 120, Math.PI / 2, 1); }
  ctx.restore();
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
        if (!['point', 'grin', 'smirk', 'yawn'].includes(expr)) { arm = PH_ARM; hold = (x, y) => smallPhone(x + 20, y - 40, 0.75, t); }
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
        bigText(big, 960, 390, 280, C.yellow, -0.04, pop(lt, 0.1, 0.3));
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
        smallPhone(220, 760 + Math.sin(t) * 8, 0.8, t);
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
    return { cam: [960, 430], draw(lt) { Q.cream(); K.calendar(960, lerp(-500, 470, eob(seg(lt, 0, 0.45))), 0.95, big, small); }, cues(st) { cue(st + 0.4, 'thud', { gain: 0.5 }); } };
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
        smallPhone(300, 640 + Math.sin(t * 2) * 10, 1.1, t);
      },
      cues(st) { cue(st + 0.5, 'pop', { gain: 0.5 }); cue(st + 0.9, 'sparkle', { gain: 0.4, dur: 1 }); },
    };
  },

  // ───────── scroll-video templates ─────────
  phone([mode, label]) {
    const night = mode === 'night';
    return {
      cam: [900, 440], zoom: 0.08,
      draw(lt, d, t) {
        if (night) { fillAll(Q.CO.night); rr(1260, 120, 420, 330, 20); ctx.fillStyle = Q.CO.nightDark; ctx.fill(); rr(1280, 140, 380, 290, 10); ctx.fillStyle = '#20345A'; ctx.fill(); Q.moon(1520, 240, 60); for (let i = 0; i < 6; i++) circle(1300 + rnd(i) * 330, 160 + rnd(i + 5) * 240, 5, Q.CO.moon); }
        else Q.cream();
        if (night) { ctx.globalAlpha = 0.18 + 0.05 * Math.sin(lt * 3); circle(700, 450, 520, C.cyan); ctx.globalAlpha = 1; }
        bigPhone(700, 440, 0.82, lt, t, night ? '1:30' : '10:30');
        if (label) K.pill(label, 1440, night ? 640 : 460, 60, night ? C.yellow : C.ink, night ? C.ink : C.white, pop(lt, 0.35));
      },
      cues(st, d) { for (let k = 0.6; k < Math.min(d, 6); k += 1.1) cue(st + k, 'whoosh', { gain: 0.15 }); if (label) cue(st + 0.4, 'pop', { gain: 0.4 }); },
    };
  },
  feed([label]) {
    return {
      cam: [960, 450], zoom: 0.06,
      draw(lt, d, t) {
        Q.navyBg(t);
        ctx.save(); rr(620, -40, 680, 900, 60); ctx.fillStyle = C.ink; ctx.fill(); rr(645, -20, 630, 860, 44); ctx.fillStyle = '#16233A'; ctx.fill(); ctx.clip();
        const off = lt * 420;
        for (let k = -1; k < 6; k++) { const idx = Math.floor(off / 230) + k, y = -20 + k * 230 - (off % 230); feedCard(960, y + 110, 1.4, idx); }
        ctx.restore();
        bigText('∞', 360, 440, 300, C.cyan, 0, pop(lt, 0.2, 0.3) * (1 + 0.04 * Math.sin(lt * 4)));
        K.pill(label, 360, 700, 56, C.yellow, C.ink, pop(lt, 0.45));
      },
      cues(st, d) { cue(st + 0.2, 'slide', { gain: 0.3, dur: Math.min(d, 2) }); cue(st + 0.5, 'pop', { gain: 0.4 }); },
    };
  },
  slot([mode, label]) {
    return {
      cam: [960, 440], zoom: 0.07,
      draw(lt, d, t) {
        Q.cream();
        const x0 = 960, y0 = 400;
        rr(x0 - 430, y0 - 300, 860, 600, 60); ctx.fillStyle = C.red; ctx.fill();
        rr(x0 - 430, y0 + 200, 860, 100, [0, 0, 60, 60]); ctx.fillStyle = '#B21F2F'; ctx.fill();
        rr(x0 - 300, y0 - 360, 600, 110, 40); ctx.fillStyle = C.yellow; ctx.fill();
        ctx.font = '900 64px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(mode === 'win' ? 'JACKPOT!' : 'SPIN', x0, y0 - 302);
        const lev = mode === 'win' ? 0 : Math.max(0, Math.sin(lt * 2.2)) ** 4;
        line([[x0 + 470, y0 + 40], [x0 + 520, y0 - 160 + lev * 200]], C.gumEdge, 26); circle(x0 + 520, y0 - 180 + lev * 200, 44, C.yellow);
        for (let r = 0; r < 3; r++) {
          const rx = x0 - 260 + r * 260;
          rr(rx - 110, y0 - 190, 220, 360, 24); ctx.fillStyle = C.white; ctx.fill();
          ctx.save(); rr(rx - 110, y0 - 190, 220, 360, 24); ctx.clip();
          const stopT = mode === 'win' ? 0.6 + r * 0.45 : 999;
          const sp = lt < stopT ? lt * (9 + r * 2) : stopT * (9 + r * 2);
          const fin = mode === 'win' && lt >= stopT;
          for (let k = -1; k < 3; k++) { const ic = fin ? (k === 0 ? 0 : (r + k + 3) % 4) : (Math.floor(sp) + k + r * 2) % 4; const y = y0 - 10 + (k) * 180 + (fin ? 0 : (sp % 1) * 180); slotIcon(rx, y, ic); }
          ctx.restore();
        }
        rr(x0 - 400, y0 - 30, 800, 40, 20); ctx.globalAlpha = 0.15; ctx.fillStyle = C.yellow; ctx.fill(); ctx.globalAlpha = 1;
        if (mode === 'win' && lt > 1.6) K.burst(x0, y0 - 10, 4, clamp((lt - 1.6) * 3) * (1 - clamp((lt - 2.6) * 2)));
        if (label) K.pill(label, x0, 790, 56, C.ink, C.white, pop(lt, 0.4));
      },
      cues(st, d) { if (mode === 'win') { for (let r = 0; r < 3; r++) cue(st + 0.6 + r * 0.45, 'thud', { gain: 0.35 }); cue(st + 1.6, 'sparkle', { gain: 0.45, dur: 1 }); } else cue(st + 0.2, 'slide', { gain: 0.3, dur: Math.min(d, 2.5) }); cue(st + 0.45, 'pop', { gain: 0.35 }); },
    };
  },
  bird([mode, label]) {
    return {
      cam: [960, 440], zoom: 0.07,
      draw(lt, d, t) {
        Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 700, W + 600, 500);
        // box with button and food tray
        rr(1080, 180, 360, 520, 24); ctx.fillStyle = C.watch; ctx.fill();
        circle(1170, 360, 46, C.red); rr(1220, 560, 190, 70, 16); ctx.fillStyle = C.gumEdge; ctx.fill();
        const rate = mode === 'every' ? 1.6 : 3.2, ph = (lt * rate) % 1, n = Math.floor(lt * rate);
        const peck = ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) : 0;
        const fed = mode === 'random' ? rnd(n * 7 + 3) < 0.28 : mode === 'every';
        if (fed && ph > 0.25 && ph < 0.95) circle(1315, lerp(420, 585, eo(seg(ph, 0.25, 0.5))), 16, C.yellow);
        pigeon(820 + peck * 150, 470 + peck * 30, 1, peck);
        K.pill({ random: 'FOOD: SOMETIMES', every: 'FOOD: EVERY PECK', stop: 'FOOD: NONE' }[mode], 1260, 110, 40, C.yellow, C.ink, pop(lt, 0.2));
        if (label) K.pill(label, 520, 160, 54, C.ink, C.white, pop(lt, 0.4));
      },
      cues(st, d) { const rate = mode === 'every' ? 1.6 : 3.2; for (let k = 0; k < Math.min(d, 6) * rate; k++) cue(st + k / rate + 0.05, 'tock', { gain: 0.22 }); },
    };
  },
  dopa([mode, label]) {
    return {
      cam: [960, 430], zoom: 0.07,
      draw(lt, d, t) {
        Q.navyBg(t);
        const glow = mode === 'spike' ? Math.max(0, Math.sin(lt * 5)) : mode === 'want' ? 0.6 : mode === 'dip' ? 0 : 0.25;
        Q.brain(470, 400, 1.05, glow);
        // dopamine cluster in the midbrain
        const cx = 520, cy = 470;
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + lt; circle(cx + Math.cos(a) * 34, cy + Math.sin(a) * 22, 11, mode === 'dip' ? '#7A6A2A' : C.yellow); }
        // spikes monitor
        rr(950, 190, 820, 420, 30); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke();
        ctx.save(); rr(950, 190, 820, 420, 30); ctx.clip();
        line([[970, 400], [1750, 400]], '#2B3D5A', 4);
        const N = 26, prog = clamp(lt / 1.6);
        for (let i = 0; i < N * prog; i++) {
          const x = 990 + i * 29; let h = 50 + rnd(i) * 30;
          if (mode === 'spike' && i > 10 && i < 18) h = 170 + rnd(i + 9) * 30;
          if (mode === 'dip' && i > 10) h = i < 20 ? 12 : 30;
          if (mode === 'want') h = 60 + (i / N) * 150;
          line([[x, 400], [x, 400 - h]], mode === 'dip' && i > 10 && i < 20 ? C.pink : C.yellow, 12);
        }
        if (mode === 'predict') bigText('?', 1360, 260, 120, C.white, 0, pop(lt, 1.0, 0.3));
        ctx.restore();
        K.pill('DOPAMINE CELLS', 520, 660, 36, C.yellow, C.ink, pop(lt, 0.2));
        if (mode === 'want') { const k = eio(seg(lt, 0.5, 1.8)); smallPhone(lerp(1500, 1360, k), 760, 0.55, t); K.arrow(1100, 760, lerp(60, 180, k), 0, 1); }
        if (label) K.pill(label, 1360, mode === 'want' ? 120 : 700, 52, C.white, C.ink, pop(lt, 0.45));
      },
      cues(st) { cue(st + 0.3, mode === 'spike' ? 'sparkle' : 'pop', { gain: 0.4, dur: 0.8 }); },
    };
  },
  eye([mode, label]) {
    return {
      cam: [960, 430], zoom: 0.08,
      draw(lt, d, t) {
        const dark = mode === 'screen' || mode === 'dry';
        if (dark) fillAll(Q.CO.night); else Q.cream();
        let blink = 0;
        if (mode === 'normal') { const p = (lt * 0.9) % 1; blink = p > 0.85 ? Math.sin((p - 0.85) / 0.15 * Math.PI) : 0; }
        if (mode === 'screen') { const p = (lt * 0.3) % 1; blink = p > 0.9 ? Math.sin((p - 0.9) / 0.1 * Math.PI) : 0; }
        if (mode === 'dry') blink = 0.35 + 0.05 * Math.sin(lt * 2);
        const look = mode === 'rule' ? eio(seg(lt, 0.6, 1.2)) : 0;
        bigEye(mode === 'rule' ? 700 : 960, 430, 1.25, blink, mode === 'dry', look, mode === 'focus' ? 0.5 + 0.5 * Math.sin(lt * 4) : 0, dark);
        if (mode === 'normal' || mode === 'screen') { const n = Math.floor(lt * (mode === 'normal' ? 0.9 : 0.3) + 0.15); K.pill('BLINKS: ' + n, 1580, 160, 42, C.white, C.ink, pop(lt, 0.2)); }
        if (mode === 'screen') { ctx.globalAlpha = 0.25; circle(1560, 560, 220, C.cyan); ctx.globalAlpha = 1; smallPhone(1560, 560, 0.9, t); }
        if (mode === 'rule') {
          line([[1350, 640], [1350, 520]], Q.CO.coffee, 26); circle(1350, 470, 90, C.leaf); circle(1300, 520, 60, C.leaf); circle(1405, 515, 62, C.leaf);
          ctx.globalAlpha = look; ctx.setLineDash([16, 14]); line([[900, 430], [1240, 470]], C.cyan, 6); ctx.setLineDash([]); ctx.globalAlpha = 1;
          K.pill('20 FT', 1350, 720, 46, C.cyan, C.navy, pop(lt, 1.2)); K.stopwatch(1680, 300, 0.45, lt * 2); K.pill('20 S', 1680, 450, 40, C.ink, C.white, pop(lt, 1.4));
        }
        if (label) K.pill(label, 960, 110, 56, dark ? C.white : C.ink, dark ? C.ink : C.white, pop(lt, 0.35));
      },
      cues(st, d) { if (mode === 'normal') for (let k = 1 / 0.9 * 0.9; k < Math.min(d, 6); k += 1 / 0.9) cue(st + k, 'pop', { gain: 0.15 }); cue(st + 0.35, 'pop', { gain: 0.35 }); },
    };
  },
  neck([deg, label]) {
    const D = +deg;
    return {
      cam: [900, 430], zoom: 0.07,
      draw(lt, d, t) {
        Q.cream();
        const k = eio(seg(lt, 0.1, 0.9)), a = (D * k) * Math.PI / 180;
        neckFig(620, 540, a * 0.75, t);
        const kg = Math.round(lerp(5, { 0: 5, 15: 12, 30: 18, 45: 22, 60: 27 }[D] ?? 27, k));
        // gauge
        rr(1180, 220, 520, 480, 40); ctx.fillStyle = C.white; ctx.fill();
        bigText(kg + ' KG', 1440, 380, 150, kg > 20 ? C.red : kg > 10 ? C.yellow : C.cyan, 0, 1);
        K.pill(D + '° TILT', 1440, 560, 52, C.ink, C.white, 1);
        rr(1230, 620, 420, 40, 20); ctx.fillStyle = C.floor; ctx.fill(); rr(1230, 620, 420 * kg / 27, 40, 20); ctx.fillStyle = kg > 20 ? C.red : C.cyan; ctx.fill();
        if (label && label !== kg + ' KG') K.pill(label, 1440, 120, 50, C.yellow, C.ink, pop(lt, 0.5));
      },
      cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 0.8 }); cue(st + 0.9, 'thud', { gain: 0.45 }); },
    };
  },
  legs([mode, label]) {
    return {
      cam: [960, 430], zoom: 0.07,
      draw(lt, d, t) {
        K.xray(t);
        // seated figure side view, x-ray legs
        ctx.save(); ctx.translate(0, -15); rr(375, 190, 50, 60, 16); ctx.fillStyle = C.skin; ctx.fill(); circle(410, 130, 85, C.skin); ctx.beginPath(); ctx.arc(400, 115, 85, Math.PI * 0.95, Math.PI * 1.95); ctx.fillStyle = C.hair; ctx.fill(); circle(460, 135, 9, C.ink);
        rr(320, 230, 170, 300, 50); ctx.fillStyle = C.shirt; ctx.fill();
        smallPhone(560, 300, 0.5, t);
        rr(320, 470, 900, 150, 70); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke();
        rr(1100, 470, 150, 420, 70); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.stroke();
        line([[380, 545], [1170, 545], [1175, 860]], C.cyan, 14);
        const nar = mode === 'drop' ? lerp(1, 0.55, eio(seg(lt, 0.4, 1.6))) : 1;
        line([[380, 515], [1150, 515], [1150, 860]], C.red, 26 * nar);
        const speed = mode === 'drop' ? 0.12 : 0.18;
        for (let i = 0; i < 8; i++) { const u = (lt * speed + i / 8) % 1; const L1 = 770, L2 = 345, s = u * (L1 + L2); const [x, y] = s < L1 ? [380 + s, 515] : [1150, 515 + (s - L1)]; circle(x, y, 9 * nar + 2, C.pinkLight); }
        rr(250, 600, 1100, 40, 20); ctx.fillStyle = Q.CO.coffee; ctx.fill(); rr(260, 620, 40, 220, 10); ctx.fill(); rr(1000, 620, 40, 220, 10); ctx.fill();
        ctx.restore();
        if (mode === 'drop') { rr(1350, 260, 340, 70, 35); ctx.fillStyle = C.floor; ctx.fill(); rr(1350, 260, 340 * lerp(1, 0.5, eio(seg(lt, 0.4, 1.6))), 70, 35); ctx.fillStyle = C.red; ctx.fill(); K.pill('ARTERY FUNCTION', 1520, 190, 36, C.white, C.ink, 1); }
        if (label) K.pill(label, 1500, mode === 'drop' ? 420 : 200, 52, C.yellow, C.ink, pop(lt, 0.4));
      },
      cues(st, d) { cue(st + 0.2, 'slide', { gain: 0.25, dur: Math.min(d, 2) }); cue(st + 0.45, 'pop', { gain: 0.35 }); },
    };
  },
  mela([mode, label]) {
    return {
      cam: [960, 430], zoom: 0.07,
      draw(lt, d, t) {
        fillAll(Q.CO.night); Q.moon(1640, 170, 70); for (let i = 0; i < 10; i++) circle(rnd(i) * W, rnd(i + 9) * 380, 4, Q.CO.moon);
        Q.brain(760, 460, 1.0, 0);
        circle(790, 470, 26, C.yellow); // pineal
        const block = mode === 'block', bk = block ? eio(seg(lt, 0.3, 1.2)) : 0;
        for (let i = 0; i < 7; i++) { const ph = (lt * 0.35 + i / 7) % 1, x = 790 + Math.sin(i * 2 + ph * 4) * 120 + ph * 260, y = 470 + ph * 360; ctx.globalAlpha = (1 - ph) * (1 - bk * 0.85); circle(x, y, 26, C.yellow); ctx.font = '900 28px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('M', x, y + 1); ctx.globalAlpha = 1; }
        if (block) {
          smallPhone(260, 560, 0.9, t);
          ctx.globalAlpha = 0.35 * bk; ctx.beginPath(); ctx.moveTo(330, 460); ctx.lineTo(760, 320); ctx.lineTo(760, 620); ctx.closePath(); ctx.fillStyle = C.cyan; ctx.fill(); ctx.globalAlpha = 1;
          if (lt > 1.2) K.redX(1120, 640, 0.5, 1);
        }
        K.pill('MELATONIN', 1120, 760, 44, C.yellow, C.ink, pop(lt, 0.2));
        if (label) K.pill(label, 960, 110, 54, C.white, C.ink, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.3, mode === 'block' ? 'zip' : 'sparkle', { gain: 0.35, dur: 0.8 }); if (mode === 'block') cue(st + 1.2, 'slam', { gain: 0.4 }); },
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
