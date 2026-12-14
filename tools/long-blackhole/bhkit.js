// Black hole kit + templates (landscape 1920x1080). Content stays above y 840 (captions at 955).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, line, circle, ell, rr, fillAll, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as Q from './core/kit2.js';
import * as R from './core/kit3.js';

const pop = (lt, a, d = 0.22) => (lt < a ? 0 : eob(seg(lt, a, a + d)));
const ORANGE = '#FF8A3D', HOT = '#FFE9A8', VIOLET = '#7B5CFF';

export function space(t) {
  fillAll('#070B18');
  const g = ctx.createRadialGradient(1400, 300, 50, 1400, 300, 900); g.addColorStop(0, 'rgba(123,92,255,0.18)'); g.addColorStop(1, 'rgba(123,92,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 110; i++) { ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + i)); circle(rnd(i) * (W + 400) - 200, rnd(i + 99) * (H + 300) - 150, 1.5 + rnd(i + 7) * 3, C.white); }
  ctx.globalAlpha = 1;
}

function diskHalf(x, y, r, t, back, hot = 1) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); if (back) ctx.rect(-r * 4, -r * 4, r * 8, r * 4); else ctx.rect(-r * 4, 0, r * 8, r * 4); ctx.clip();
  for (let k = 0; k < 7; k++) {
    const rr0 = r * (1.35 + k * 0.32);
    ctx.beginPath(); ctx.ellipse(0, 0, rr0, rr0 * 0.24, -0.08, 0, TAU);
    ctx.lineWidth = r * 0.2; ctx.strokeStyle = k < 2 ? HOT : k < 4 ? C.yellow : ORANGE; ctx.globalAlpha = (0.95 - k * 0.11) * hot; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 40; i++) {
    const a = (rnd(i) * TAU + t * (0.9 + rnd(i + 3))) % TAU, rr0 = r * (1.4 + rnd(i + 5) * 1.9);
    const px = Math.cos(a) * rr0, py = Math.sin(a) * rr0 * 0.24;
    if ((py < 0) === back) circle(px, py, r * 0.035 + 2, C.white);
  }
  ctx.restore();
}

/** black hole: o = { disk, ring, lens, hot } */
export function bhole(x, y, r, t, o = {}) {
  if (o.glow !== false) { const g = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,214,0,0.25)'); g.addColorStop(1, 'rgba(255,214,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill(); }
  if (o.disk) {
    diskHalf(x, y, r, t, true, o.hot ?? 1);
    // lensed top arc of the far disk
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.25, r * 1.25, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.lineWidth = r * 0.22; ctx.strokeStyle = C.yellow; ctx.globalAlpha = 0.9; ctx.stroke(); ctx.globalAlpha = 1;
  }
  circle(x, y, r * 1.06, HOT); circle(x, y, r, '#000');
  if (o.disk) diskHalf(x, y, r, t, false, o.hot ?? 1);
}

/** gravitational lens: stars drifting past are pushed outward into arcs around (x, y) */
function lensStars(x, y, re, t) {
  for (let i = 0; i < 160; i++) {
    const sx = ((rnd(i) * (W + 800) + t * 50) % (W + 800)) - 400, sy = rnd(i + 51) * (H + 200) - 100;
    const dx = sx - x, dy = sy - y, d = Math.hypot(dx, dy) + 0.01;
    const d2 = (d + Math.sqrt(d * d + 4 * re * re)) / 2, k = d2 / d;
    const st = Math.min(5, re * re / (d * d + 1) * 3 + 1);
    ctx.save(); ctx.translate(x + dx * k, y + dy * k); ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2);
    ctx.globalAlpha = 0.5 + 0.5 * rnd(i + 3); ell(0, 0, (2 + rnd(i + 2) * 3) * st, 2 + rnd(i + 2) * 2.5, C.white); ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function astronaut(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); if (o.sx || o.sy) ctx.scale(o.sx || 1, o.sy || 1);
  rr(-150 * s, -170 * s, 300 * s, 340 * s, 60 * s); ctx.fillStyle = '#C9D3DC'; ctx.fill(); // backpack
  K.man({ x: 0, y: 0, s, eyes: o.eyes || 'n', mouth: o.mouth || 'smile', brow: o.brow || 0, arm: o.arm, armL: o.armL, finger: o.finger ?? null });
  R.helmet(0, 0, s);
  ctx.restore();
}

function rocket(x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 6); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(160, 0); ctx.quadraticCurveTo(60, -70, -120, -60); ctx.lineTo(-120, 60); ctx.quadraticCurveTo(60, 70, 160, 0); ctx.fillStyle = C.white; ctx.fill();
  circle(40, 0, 26, C.cyan); ctx.lineWidth = 8; ctx.strokeStyle = '#8E9AA6'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-90, -55); ctx.lineTo(-150, -110); ctx.lineTo(-120, -40); ctx.fillStyle = C.red; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-90, 55); ctx.lineTo(-150, 110); ctx.lineTo(-120, 40); ctx.fill();
  ell(-140, 0, 30 + Math.sin(t * 20) * 6, 20, C.yellow);
  ctx.restore();
}

function star(x, y, r, t, col = ORANGE) {
  const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 1.6); g.addColorStop(0, 'rgba(255,138,61,0.5)'); g.addColorStop(1, 'rgba(255,138,61,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, TAU); ctx.fill();
  circle(x, y, r * (1 + 0.02 * Math.sin(t * 3)), col); circle(x - r * 0.15, y - r * 0.15, r * 0.7, C.yellow);
  for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.5; circle(x + Math.cos(i * 1.7) * r * 0.5, y + Math.sin(i * 2.3) * r * 0.5, r * 0.12, ORANGE); } ctx.globalAlpha = 1;
}

function sunDisc(x, y, r, t) {
  ctx.globalAlpha = 0.3; circle(x, y, r * 1.25, C.yellow); ctx.globalAlpha = 1; circle(x, y, r, C.yellow); circle(x + r * 0.2, y + r * 0.2, r * 0.75, '#FFC21F');
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.3; line([[x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6]], C.yellow, r * 0.06 + 2); }
}

function clockFace(x, y, s, ang, label, col) {
  circle(x, y, 170 * s, C.white); ctx.lineWidth = 16 * s; ctx.beginPath(); ctx.arc(x, y, 170 * s, 0, TAU); ctx.strokeStyle = C.ink; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line([[x + Math.cos(a) * 140 * s, y + Math.sin(a) * 140 * s], [x + Math.cos(a) * 155 * s, y + Math.sin(a) * 155 * s]], C.ink, 8 * s); }
  line([[x, y], [x + Math.cos(ang - Math.PI / 2) * 130 * s, y + Math.sin(ang - Math.PI / 2) * 130 * s]], col, 12 * s);
  line([[x, y], [x + Math.cos(ang / 12 - Math.PI / 2) * 80 * s, y + Math.sin(ang / 12 - Math.PI / 2) * 80 * s]], C.ink, 14 * s);
  circle(x, y, 14 * s, C.ink);
  if (label) K.pill(label, x, y + 240 * s, 40, C.ink, C.white);
}

export function mk(getCue) {
  const cue = (...a) => getCue()(...a);
  return {
    bh([mode, label]) {
      return {
        cam: [960, 440], zoom: mode === 'inside' || mode === 'core' ? 0.14 : 0.08,
        draw(lt, d, t) {
          if (mode === 'inside') {
            fillAll('#03050C');
            for (let k = 0; k < 9; k++) { const ph = ((k / 9) - lt * 0.25) % 1 + (((k / 9) - lt * 0.25) % 1 < 0 ? 1 : 0); ctx.beginPath(); ctx.arc(960, 430, 40 + ph * 900, 0, TAU); ctx.lineWidth = 4 + ph * 8; ctx.strokeStyle = `rgba(79,209,232,${0.6 * ph})`; ctx.stroke(); }
            for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + 0.1; const ph = (lt * 0.6 + rnd(i)) % 1; const r0 = lerp(800, 120, ph); K.arrow(960 + Math.cos(a) * r0, 430 + Math.sin(a) * r0, 70, a + Math.PI, 0.8); }
            circle(960, 430, 18 + 6 * Math.sin(lt * 6), HOT);
            if (/CLOCK|EVERY/.test(label || '')) astronaut(1350, 300, 0.28, { eyes: 'wide', mouth: 'o', rot: 0.6 });
          } else if (mode === 'core') {
            fillAll('#03050C');
            for (let i = 0; i < 40; i++) { const a = rnd(i) * TAU, ph = (lt * 0.7 + rnd(i + 9)) % 1; const r0 = lerp(900, 0, eio(ph)); ctx.globalAlpha = ph; line([[960 + Math.cos(a) * r0, 430 + Math.sin(a) * r0], [960 + Math.cos(a) * (r0 + 60), 430 + Math.sin(a) * (r0 + 60)]], C.cyan, 5); }
            ctx.globalAlpha = 1;
            const pulse = 1 + 0.3 * Math.sin(lt * 8);
            const g = ctx.createRadialGradient(960, 430, 0, 960, 430, 160 * pulse); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.2, 'rgba(255,233,168,0.9)'); g.addColorStop(1, 'rgba(255,233,168,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(960, 430, 160 * pulse, 0, TAU); ctx.fill();
            bigText('?', 1260, 300, 150, C.yellow, 0.2, pop(lt, 0.6)); bigText('?', 680, 600, 110, C.cyan, -0.2, pop(lt, 0.9));
          } else if (mode === 'shadow') {
            fillAll('#050505');
            ctx.save(); ctx.translate(960, 430); ctx.rotate(lt * 0.05);
            for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; const br = 0.55 + 0.45 * Math.max(0, Math.sin(a + 0.6)); ctx.beginPath(); ctx.arc(0, 0, 250, a, a + TAU / 26 + 0.02); ctx.lineWidth = 120; ctx.strokeStyle = `rgba(255,${Math.round(110 + 110 * br)},${Math.round(40 * br)},${0.35 + 0.55 * br})`; ctx.stroke(); }
            ctx.restore();
            ctx.save(); ctx.filter = 'blur(28px)'; ctx.beginPath(); ctx.arc(960, 430, 250, 0, TAU); ctx.lineWidth = 60; ctx.strokeStyle = 'rgba(255,190,90,0.5)'; ctx.stroke(); ctx.restore();
            circle(960, 430, 170, '#050505');
            if (/2022|PHOTO/.test(label || '')) K.pill('EVENT HORIZON TELESCOPE', 960, 80, 40, C.cyan, C.navy, pop(lt, 0.4));
          } else {
            space(t);
            const big = { far: 90, big: 250, horizon: 230, lens: 150, disk: 170, xray: 150, quiet: 170, stream: 140, photon: 190 }[mode] || 150;
            const x = mode === 'far' ? 1180 : 960, y = mode === 'far' ? 400 : 440;
            if (mode === 'lens' || mode === 'big' || mode === 'quiet') lensStars(x, y, big * 1.5, lt);
            const disk = mode === 'far' || mode === 'disk' || mode === 'xray';
            const k = mode === 'far' ? pop(lt, 0.05, 0.4) : 1;
            bhole(x, y, big * k, t, { disk, hot: 1 });
            if (mode === 'xray') for (let i = 0; i < 10; i++) {
              const a = i / 10 * TAU + 0.3, ph = (lt * 0.9 + i * 0.37) % 1, r0 = lerp(big * 1.5, big * 4.5, ph);
              ctx.globalAlpha = 1 - ph; ctx.beginPath();
              for (let j = 0; j <= 10; j++) { const rr1 = r0 + j * 14, off = (j % 2 ? 14 : -14); const px = x + Math.cos(a) * rr1 - Math.sin(a) * off, py = y + Math.sin(a) * rr1 + Math.cos(a) * off; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
              ctx.lineWidth = 8; ctx.strokeStyle = VIOLET; ctx.stroke(); ctx.globalAlpha = 1;
            }
            if (mode === 'horizon') {
              ctx.setLineDash([22, 18]); ctx.lineDashOffset = -lt * 40; ctx.beginPath(); ctx.arc(x, y, big * 1.12, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke(); ctx.setLineDash([]);
              for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, ph = (lt * 0.5 + i / 8) % 1; K.arrow(x + Math.cos(a) * lerp(big * 2.6, big * 1.4, ph), y + Math.sin(a) * lerp(big * 2.6, big * 1.4, ph), 70, a + Math.PI, 1 - ph * 0.5); }
            }
            if (mode === 'photon') {
              ctx.setLineDash([16, 16]); ctx.beginPath(); ctx.arc(x, y, big * 1.5, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.setLineDash([]);
              for (let j = 0; j < 14; j++) { const a = lt * 2.2 - j * 0.06; ctx.globalAlpha = 1 - j / 14; circle(x + Math.cos(a) * big * 1.5, y + Math.sin(a) * big * 1.5, 16 - j * 0.7, C.yellow); } ctx.globalAlpha = 1;
            }
            if (mode === 'stream') {
              for (let i = 0; i < 90; i++) { const u = (i / 90 + lt * 0.18) % 1; const a = u * 9 + 1, r0 = lerp(big * 4.2, big * 1.02, u); ctx.globalAlpha = 0.9; circle(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.6, 7 + 5 * (1 - u), i % 3 ? C.cyan : C.white); }
              ctx.globalAlpha = 1;
            }
            if (mode === 'quiet') Q.checkMark(1560, 300, 0.7 * pop(lt, 0.6, 0.3));
          }
          if (label) K.pill(label, 960, 800, 52, mode === 'shadow' ? C.yellow : C.white, C.ink, pop(lt, 0.35));
        },
        cues(st, d) {
          cue(st + 0.35, 'pop', { gain: 0.4 });
          if (mode === 'xray' || mode === 'disk') cue(st + 0.1, 'sparkle', { gain: 0.3, dur: 1.2 });
          if (mode === 'inside' || mode === 'core' || mode === 'stream') cue(st + 0.1, 'slide', { gain: 0.3, dur: Math.min(d, 2) });
        },
      };
    },
    astro([mode, label]) {
      const friend = /wave|frozen|red|fade/.test(mode);
      return {
        cam: friend ? [960, 440] : [900, 430], zoom: 0.07,
        draw(lt, d, t) {
          space(t);
          if (friend) {
            bhole(1500, 440, 240, t, {});
            rocket(300, 360, 0.9, t);
            K.pill('YOUR FRIEND', 300, 200, 36, C.cyan, C.navy);
            const slow = mode === 'wave' ? 1 : mode === 'frozen' ? Math.max(0.05, 1 - lt / 3) : 0.03;
            const wv = Math.sin((mode === 'wave' ? lt : 3 * (1 - Math.exp(-lt / 1.5))) * 7 * (mode === 'wave' ? 1 : 1)) * 0.5 + 0.5;
            const x0 = mode === 'wave' ? 950 + lt * 30 : 1180 + (1 - Math.exp(-lt)) * 30;
            ctx.save();
            const dim = mode === 'red' ? clamp(lt / d) : mode === 'fade' ? 1 : 0;
            if (mode === 'red' || mode === 'fade') ctx.filter = `sepia(1) saturate(${3 + 4 * dim}) hue-rotate(-40deg) brightness(${lerp(0.9, 0.45, dim)})`;
            if (mode === 'fade') ctx.globalAlpha = 1 - clamp(lt / (d * 0.85));
            astronaut(x0, 430, 0.32, { arm: K.armPose(K.ARM.down, K.ARM.wave, mode === 'wave' ? wv : mode === 'frozen' ? 0.5 + 0.5 * Math.sin(Math.log(1 + lt * 2) * 5) : 0.8), rot: 0.15 });
            ctx.restore(); ctx.globalAlpha = 1;
            if (mode === 'frozen') K.stopwatch(1180, 150, 0.35, Math.log(1 + lt * 3) * 2);
          } else {
            const bx = 1700, by = 440;
            bhole(bx, by, mode === 'stretch' ? 300 : 220, t, { disk: mode === 'shock' });
            let o = { eyes: 'n', mouth: 'smile', rot: Math.sin(lt * 0.8) * 0.08 }, x = 720, y = 430, s = 0.55;
            if (mode === 'look') { o = { ...o, arm: K.ARM.point, eyes: 'wide', mouth: 'o', brow: 0.8 }; }
            if (mode === 'shock') { o = { ...o, eyes: 'wide', mouth: 'o', brow: 1 }; x += Math.sin(lt * 50) * 5 * Math.max(0, 1 - lt); }
            if (mode === 'fall') { o.rot = -Math.PI / 2 + Math.sin(lt) * 0.05; x = 700 + lt * 60; y = 470; o.eyes = 'wide'; o.mouth = 'o'; }
            if (mode === 'calm') { x = 760 + lt * 70; s = 0.5; o.mouth = 'grin'; }
            if (mode === 'stretch') {
              const k = eio(seg(lt, 0.2, 2.2));
              o = { eyes: 'wide', mouth: 'o', brow: 1, rot: -Math.PI / 2, sx: 1 - 0.45 * k, sy: 1 + 1.1 * k };
              x = 760 + k * 160; y = 470;
              for (let i = 0; i < 4; i++) { K.arrow(x + 520 + i * 10, y - 60 + i * 40, 120 + 40 * k, 0, k); }
              K.arrow(x - 480, y, 90, Math.PI, k);
              K.arrow(x, y - 260, 80, Math.PI / 2, k); K.arrow(x, y + 260, 80, -Math.PI / 2, k);
            }
            if (mode === 'float') y += Math.sin(lt * 1.5) * 12;
            astronaut(x, y, s, o);
            if (mode === 'calm') { ctx.setLineDash([20, 16]); ctx.beginPath(); ctx.arc(bx, by, 420, Math.PI * 0.75, Math.PI * 1.25); ctx.lineWidth = 6; ctx.strokeStyle = C.cyan; ctx.stroke(); ctx.setLineDash([]); }
            if (mode === 'shock' || mode === 'look') K.shockLines(x, y - 240 * s / 0.55, 110, clamp(lt * 4));
          }
          if (label) K.pill(label, friend ? 960 : 760, friend ? 800 : 110, 50, C.ink, C.white, pop(lt, 0.35));
        },
        cues(st) { cue(st + 0.35, 'pop', { gain: 0.4 }); if (mode === 'stretch') cue(st + 0.2, 'slide', { gain: 0.35, dur: 2 }); if (mode === 'shock') cue(st + 0.1, 'boing', { gain: 0.3 }); },
      };
    },
    tide([label]) {
      const tiny = /TINY/.test(label || ''), big = /ENORMOUS|NO LIMIT|HARDER/.test(label || '');
      return {
        cam: [900, 430],
        draw(lt, d, t) {
          space(t);
          bhole(1780, 430, tiny ? 420 : 160, t, {});
          astronaut(760, 450, 0.42, { rot: -Math.PI / 2, eyes: big ? 'wide' : 'n', mouth: big ? 'o' : 'smile' });
          const k = eo(seg(lt, 0.2, 1.2)), grow = /NO LIMIT/.test(label) ? 1 + 0.6 * Math.sin(lt * 3) ** 2 : 1;
          const head = tiny ? 260 : 140, feet = tiny ? 290 : big ? 560 * grow : 380;
          K.arrow(470 + 80, 300, head * k, 0, k); K.pill('HEAD', 420, 300, 36, C.white, C.ink, pop(lt, 0.3));
          K.arrow(1060 - 40, 300, feet * k, 0, k); K.pill('FEET', 980, 300, 36, C.yellow, C.ink, pop(lt, 0.3));
          if (label) K.pill(label, 900, 760, 52, C.ink, C.white, pop(lt, 0.5));
        },
        cues(st) { cue(st + 0.25, 'slide', { gain: 0.3, dur: 1 }); cue(st + 0.55, 'pop', { gain: 0.4 }); },
      };
    },
    cmpbh([label]) {
      return {
        cam: [960, 430],
        draw(lt, d, t) {
          space(t);
          bhole(480, 420, 70 * pop(lt, 0.1, 0.35), t, {});
          bhole(1340, 420, 280 * pop(lt, 0.4, 0.35), t, {});
          K.pill('10 SUNS', 480, 600, 42, C.cyan, C.navy, pop(lt, 0.3)); K.pill('~60 KM', 480, 670, 36, C.white, C.ink, pop(lt, 0.4));
          K.pill('4 MILLION SUNS', 1340, 760, 42, C.yellow, C.ink, pop(lt, 0.7));
          K.pill('NOT TO SCALE', 960, 80, 30, '#2B3D5A', C.white, pop(lt, 0.8));
          if (label) K.pill(label, 480, 200, 48, C.ink, C.white, pop(lt, 0.9));
        },
        cues(st) { cue(st + 0.15, 'pop', { gain: 0.4 }); cue(st + 0.45, 'thud', { gain: 0.5 }); },
      };
    },
    sizes([mode, label]) {
      return {
        cam: [960, 430], zoom: 0.07,
        draw(lt, d, t) {
          space(t);
          if (mode === 'sun0') sunDisc(960, 430, 290 * pop(lt, 0.05, 0.4), t);
          if (mode === 'sun') {
            const k = eio(seg(lt, 0.3, 1.8)), r = lerp(290, 10, k);
            if (k < 1) sunDisc(960, 430, r, t);
            if (k > 0.9) { bhole(960, 430, 12, t, {}); ctx.beginPath(); ctx.arc(960, 430, 60, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = C.cyan; ctx.stroke(); K.burst(960, 430, 2.5, clamp((lt - 1.8) * 3) * (1 - clamp((lt - 2.3) * 2))); }
            for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.arrow(960 + Math.cos(a) * (r + 140), 430 + Math.sin(a) * (r + 140), 90, a + Math.PI, 1 - k * 0.6); }
          }
          if (mode === 'earth') {
            const k = eio(seg(lt, 0.3, 1.8)), r = lerp(260, 18, k);
            R.earth(k < 1 ? 960 : 960, 430, r);
            if (k > 0.95) { circle(1200, 430, 28, '#5E7FD9'); circle(1192, 420, 9, C.white); K.pill('MARBLE', 1200, 520, 34, C.white, C.ink, pop(lt, 2)); K.pill('EARTH', 960, 520, 34, C.cyan, C.navy, pop(lt, 2)); }
          }
          if (mode === 'city') {
            ctx.fillStyle = '#1B2A44'; for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) { rr(240 + i * 80, 90 + j * 76, 62, 56, 8); ctx.fill(); }
            const r = 300 * eo(seg(lt, 0.3, 1.4)); circle(960, 430, r * 1.05, HOT); circle(960, 430, r, '#000');
            K.pill('ABOUT THE SIZE OF A CITY', 960, 90, 40, C.cyan, C.navy, pop(lt, 1));
          }
          if (mode === 'orbit') {
            ctx.setLineDash([14, 14]); ctx.beginPath(); ctx.ellipse(960, 430, 560, 300, 0, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#3B5578'; ctx.stroke(); ctx.setLineDash([]);
            const swap = eio(seg(lt, 0.5, 1.2));
            if (swap < 1) { ctx.globalAlpha = 1 - swap; sunDisc(960, 430, 120, t); ctx.globalAlpha = 1; }
            if (swap > 0) bhole(960, 430, 26 * swap, t, {});
            const a = lt * 0.9; R.earth(960 + Math.cos(a) * 560, 430 + Math.sin(a) * 300, 60);
          }
          if (label) K.pill(label, 960, 790, 52, C.ink, C.white, pop(lt, 0.4));
        },
        cues(st) { cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.4 }); cue(st + 0.45, 'pop', { gain: 0.4 }); if (mode === 'sun' || mode === 'earth') cue(st + 1.8, 'thud', { gain: 0.5 }); },
      };
    },
    clocks([label]) {
      return {
        cam: [960, 430],
        draw(lt, d, t) {
          space(t);
          bhole(1420, 440, 120, t, {});
          clockFace(520, 400, 1.1, lt * 3, 'FAR AWAY', C.cyan);
          clockFace(1420, 220, 0.6, lt * 0.8, null, C.red);
          K.pill('NEAR THE BLACK HOLE', 1420, 640, 36, C.ink, C.white);
          if (label) K.pill(label, 960, 790, 52, C.yellow, C.ink, pop(lt, 0.4));
        },
        cues(st, d) { for (let k = 0.3; k < Math.min(d, 3); k += 0.5) cue(st + k, 'tock', { gain: 0.3 }); },
      };
    },
    star([mode, label]) {
      return {
        cam: [960, 430], zoom: 0.08,
        draw(lt, d, t) {
          space(t);
          if (mode === 'big') star(960, 430, 280 * pop(lt, 0.05, 0.5), t);
          if (mode === 'crush') {
            const k = eio(seg(lt, 0.2, 2)); star(960, 430, lerp(300, 60, k), t, k > 0.8 ? '#B0B6C8' : ORANGE);
            for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; K.arrow(960 + Math.cos(a) * lerp(470, 220, k), 430 + Math.sin(a) * lerp(470, 220, k), 100, a + Math.PI, 1); }
          }
          if (mode === 'collapse') {
            const k = eio(seg(lt, 0.4, 0.9));
            if (k < 1) star(960, 430, lerp(280, 20, k), t);
            const b = clamp((lt - 0.85) * 2.5) * (1 - clamp((lt - 1.6) * 1.5)); K.burst(960, 430, 6, b);
            if (lt > 0.85) bhole(960, 430, 90 * eo(seg(lt, 0.85, 1.6)), t, {});
          }
          if (mode === 'tear') {
            bhole(1400, 440, 120, t, { disk: true });
            const k = eio(seg(lt, 0.2, 2.5));
            ctx.save(); ctx.translate(lerp(600, 900, k), 440); ctx.scale(1 + 1.8 * k, 1 - 0.55 * k); star(0, 0, 160, t); ctx.restore();
            for (let i = 0; i < 40; i++) { const u = (i / 40 + lt * 0.3) % 1; const a = u * 6, r0 = lerp(520, 130, u); ctx.globalAlpha = k; circle(1400 + Math.cos(a + Math.PI) * r0, 440 + Math.sin(a + Math.PI) * r0 * 0.5, 10, i % 2 ? ORANGE : C.yellow); } ctx.globalAlpha = 1;
          }
          if (label) K.pill(label, 960, 800, 52, C.ink, C.white, pop(lt, 0.4));
        },
        cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); if (mode === 'collapse') cue(st + 0.85, 'slam', { gain: 0.6 }); if (mode === 'crush' || mode === 'tear') cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.5 }); },
      };
    },
    galaxy([label]) {
      return {
        cam: [960, 430], zoom: 0.18,
        draw(lt, d, t) {
          space(t);
          const g = ctx.createRadialGradient(960, 430, 0, 960, 430, 260); g.addColorStop(0, 'rgba(255,233,168,0.9)'); g.addColorStop(1, 'rgba(255,233,168,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(960, 430, 260, 0, TAU); ctx.fill();
          for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 260; i++) {
            const u = i / 260, a = arm * Math.PI + u * 7 + lt * 0.15 + (rnd(i + arm * 300) - 0.5) * 0.5, r0 = 60 + u * 620;
            ctx.globalAlpha = 0.85 - u * 0.5; circle(960 + Math.cos(a) * r0, 430 + Math.sin(a) * r0 * 0.55, 2 + rnd(i) * 4, i % 4 ? '#BFD7FF' : C.cyan);
          }
          ctx.globalAlpha = 1;
          if (/SAGITTARIUS/.test(label || '')) { circle(960, 430, 12, '#000'); ctx.beginPath(); ctx.arc(960, 430, 40 + 6 * Math.sin(lt * 5), 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = C.yellow; ctx.stroke(); K.pill('YOU ARE HERE', 1420, 300, 34, C.white, C.ink, pop(lt, 0.8)); circle(1340, 340, 10, C.yellow); }
          if (label) K.pill(label, 960, 800, 52, C.ink, C.white, pop(lt, 0.4));
        },
        cues(st) { cue(st + 0.1, 'whoosh', { gain: 0.3 }); cue(st + 0.4, 'pop', { gain: 0.4 }); },
      };
    },
    light([mode, label]) {
      return {
        cam: [960, 430], zoom: 0.07,
        draw(lt, d, t) {
          space(t);
          if (mode === 'bend') {
            bhole(1200, 440, 150, t, {});
            for (let j = 0; j < 3; j++) {
              const k = eo(seg(lt, 0.2 + j * 0.25, 1.4 + j * 0.25)); ctx.beginPath();
              for (let i = 0; i <= 60 * k; i++) { const u = i / 60; const x = lerp(200, 1200, u), y = 300 + j * 60 + (440 - 300 - j * 60) * u ** 3; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
              ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.stroke();
            }
            ctx.save(); ctx.translate(170, 360); rr(-90, -40, 120, 80, 14); ctx.fillStyle = '#8E9AA6'; ctx.fill(); ctx.restore();
          }
          if (mode === 'orbit') {
            bhole(960, 430, 160, t, {});
            ctx.setLineDash([16, 16]); ctx.beginPath(); ctx.arc(960, 430, 240, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.setLineDash([]);
            for (let j = 0; j < 16; j++) { const a = lt * 2.4 - j * 0.07; ctx.globalAlpha = 1 - j / 16; circle(960 + Math.cos(a) * 240, 430 + Math.sin(a) * 240, 18 - j * 0.8, C.yellow); } ctx.globalAlpha = 1;
          }
          if (mode === 'climb') {
            bhole(300, 440, 170, t, {});
            const k = eo(seg(lt, 0.1, 2)); ctx.beginPath();
            for (let x = 500; x <= lerp(500, 1800, k); x += 4) { const u = (x - 500) / 1300; const wl = lerp(30, 160, u); const y = 440 + Math.sin((x - 500) / wl * TAU / 4 * 2 - lt * 6) * lerp(60, 30, u); x === 500 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
            const g = ctx.createLinearGradient(500, 0, 1800, 0); g.addColorStop(0, C.cyan); g.addColorStop(0.45, C.yellow); g.addColorStop(1, C.red); ctx.lineWidth = 12; ctx.strokeStyle = g; ctx.stroke();
          }
          if (label) K.pill(label, 960, 800, 52, C.ink, C.white, pop(lt, 0.4));
        },
        cues(st) { cue(st + 0.2, 'zip', { gain: 0.35 }); cue(st + 0.45, 'pop', { gain: 0.4 }); },
      };
    },
    planet([mode, label]) {
      return {
        cam: [960, 430], zoom: 0.07,
        draw(lt, d, t) {
          space(t);
          if (mode === 'moon') { Q.moon(960, 440, 300 * pop(lt, 0.05, 0.4)); const k = pop(lt, 0.8); ctx.save(); ctx.translate(1010, 400); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = '#E2A15B'; ctx.stroke(); ctx.restore(); ctx.beginPath(); ctx.arc(1010, 400, 60 * k, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = C.yellow; ctx.stroke(); }
          if (mode === 'earth') { R.earth(960, 1060, 560); K.man({ x: 960, y: 260, s: 0.38, mouth: 'smile' }); }
          if (mode === 'cold') {
            R.earth(1000, 430, 230);
            ctx.globalAlpha = 0.55 * clamp(lt / 1.5); circle(1000, 430, 230, '#CFEFFF'); ctx.globalAlpha = 1;
            bhole(240, 300, 40, t, {});
            for (let i = 0; i < 14; i++) { const ph = (lt * 0.4 + rnd(i)) % 1; ctx.globalAlpha = 0.8; bigText('*', 600 + rnd(i + 3) * 800, ph * 900, 40, C.white); } ctx.globalAlpha = 1;
          }
          if (label) K.pill(label, mode === 'earth' ? 1450 : 960, mode === 'earth' ? 260 : 800, 52, C.ink, C.white, pop(lt, 0.4));
        },
        cues(st) { cue(st + 0.15, 'whoosh', { gain: 0.3 }); cue(st + 0.45, 'pop', { gain: 0.4 }); },
      };
    },
    spark([label]) {
      return {
        cam: [960, 430], zoom: 0.08,
        draw(lt, d, t) {
          space(t);
          const r = /SLOW/.test(label || '') ? lerp(140, 120, clamp(lt / d)) : 140;
          bhole(960, 430, r, t, {});
          for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, ph = (lt * 0.35 + rnd(i + 4)) % 1; const r0 = r * 1.1 + ph * 500; ctx.globalAlpha = 1 - ph; circle(960 + Math.cos(a) * r0, 430 + Math.sin(a) * r0, 6, i % 2 ? C.cyan : C.yellow); }
          ctx.globalAlpha = 1;
          if (/SLOW/.test(label || '')) K.stopwatch(1550, 300, 0.45, lt * 0.3);
          if (label) K.pill(label, 960, 800, 52, C.ink, C.white, pop(lt, 0.4));
        },
        cues(st) { cue(st + 0.3, 'sparkle', { gain: 0.35, dur: 1.2 }); },
      };
    },
    redx([label]) {
      return {
        cam: [960, 430],
        draw(lt, d, t) { space(t); bhole(960, 430, 200, t, {}); if (lt > 0.5) K.redX(960, 430, lerp(1.6, 1, eo(seg(lt, 0.5, 0.7))), 1); if (label) K.pill(label, 960, 800, 52, C.ink, C.white, pop(lt, 0.3)); },
        cues(st) { cue(st + 0.55, 'slam', { gain: 0.6 }); },
      };
    },
  };
}
