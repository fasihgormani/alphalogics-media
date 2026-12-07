// EARTH STOPS SPINNING: landscape long-form. Shots are generated from script.json "shot" specs:
// one shot per line, and long lines (> 5.6 s) split into two shots at a word near the middle (new camera framing).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, line, circle, ell, rr, fillAll, TAU } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import * as K from './core/kit.js';
import * as Q from './core/kit2.js';
import * as R from './core/kit3.js';
import * as E from './core/kit5.js';

const MAN = { x: 760, y: 430, s: 0.62 };
const pop = (lt, a, d = 0.22) => (lt < a ? 0 : eob(seg(lt, a, a + d)));
let cue;

const TPL = {

  stat([big, small]) {
    return {
      cam: [960, 420], zoom: 0.1,
      draw(lt) {
        Q.cream();
        K.burst(960, 380, 4.5, clamp((lt - 0.1) * 3) * (1 - clamp((lt - 0.8) * 2)));
        bigText(big, 960, 390, Math.min(280, 2600 / Math.max(1, big.length)), C.yellow, -0.04, pop(lt, 0.1, 0.3));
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
  cal([big, small, extra]) {
    return { cam: [960, 430], draw(lt) { Q.cream(); K.calendar(extra ? 700 : 960, lerp(-500, 470, eob(seg(lt, 0, 0.45))), 0.95, big, small); if (extra) K.pill(extra, 1350, 470, 70, C.yellow, C.ink, pop(lt, 0.5)); }, cues(st) { cue(st + 0.4, 'thud', { gain: 0.5 }); } };
  },  globe([mode, label]) {
    return {
      cam: [960, 450], zoom: 0.08,
      draw(lt, d, t) {
        E.stars(t);
        const GX = 760, GY = 450, GR = 330;
        let rot = t * 0.6;
        if (mode === 'stop' || mode === 'brake') rot = 0.6 * Math.min(lt, 1.2) - 0.25 * Math.min(lt, 1.2) ** 2;
        if (mode === 'slow') rot = lt * 0.6 * Math.max(0.05, 1 - lt / d);
        if (mode === 'orbit') {
          E.sunDisc(960, 450, 110, t);
          ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(960, 450, 640, 300, 0, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.setLineDash([16, 16]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
          const a = 0.9 + lt * 0.35, ex = 960 + Math.cos(a) * 640, ey = 450 + Math.sin(a) * 300;
          E.globe(ex, ey, 90, t, {}); E.nightHalf(ex, ey, 90, Math.atan2(ey - 450, ex - 960));
          K.arrow(ex - Math.sin(a) * 200, ey + Math.cos(a) * 100, 170, Math.atan2(Math.cos(a) * 300, -Math.sin(a) * 640), pop(lt, 0.4));
          if (label) K.pill(label, 960, 110, 60, C.yellow, C.ink, pop(lt, 0.3));
          return;
        }
        E.globe(GX, GY, GR, rot, { lat: mode === 'lat' || mode === 'lat2' || mode === 'pole', glow: 1 });
        if (mode === 'spin' || mode === 'slow') E.spinArrow(GX, GY + 40, GR + 70, t);
        if (mode === 'lat' || mode === 'lat2' || mode === 'pole') {
          const la = mode === 'lat' ? 0 : mode === 'lat2' ? 40 : 88, yy = GY - GR * Math.sin(la * Math.PI / 180), xx = GX + GR * Math.cos(la * Math.PI / 180);
          const k = pop(lt, 0.3);
          circle(GX + (xx - GX) * 0.2, yy, 18 * k, C.red);
          ctx.globalAlpha = clamp(k); line([[GX + (xx - GX) * 0.2, yy], [1220, yy]], C.red, 6); ctx.globalAlpha = 1;
          if (mode === 'pole') { ctx.save(); ctx.translate(GX, yy); ctx.rotate(lt * 1.5); ctx.beginPath(); ctx.arc(0, 0, 50, 0, 4.5); ctx.strokeStyle = C.yellow; ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); }
        }
        if (mode === 'stop' || mode === 'brake') { const k = pop(lt, 0.5, 0.3); if (k > 0) { ctx.save(); ctx.translate(GX, GY); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, GR + 30, 0, TAU); ctx.strokeStyle = C.red; ctx.lineWidth = 26; ctx.stroke(); ctx.restore(); K.burst(GX, GY, 5.5, clamp((lt - 0.5) * 3) * (1 - clamp((lt - 1) * 2))); } }
        if (label) K.pill(label, 1440, mode === 'lat' ? GY : mode === 'lat2' ? GY - 212 : mode === 'pole' ? GY - 330 : 450, 64, mode === 'stop' || mode === 'brake' ? C.red : C.yellow, mode === 'stop' || mode === 'brake' ? C.white : C.ink, pop(lt, 0.35));
      },
      cues(st) { if (mode === 'stop' || mode === 'brake') cue(st + 0.5, 'slam', { gain: 0.6 }); else cue(st + 0.35, 'pop', { gain: 0.4 }); },
    };
  },
  man([expr, label]) {
    const MX = 760, MY = 400, MS = 0.62;
    return {
      cam: [900, 420],
      draw(lt, d, t) {
        E.fieldBg(t); E.tree(1500, 700, 1.1); E.tree(250, 690, 0.9); E.house(1250, 700, 0.8);
        let arm = K.ARM.down, eyes = 'n', mouth = 'smile', brow = 0, finger = null, sh = 0;
        if (expr === 'wide') { eyes = 'wide'; mouth = 'o'; brow = 1; sh = 1; }
        if (expr === 'think') { mouth = 'flat'; brow = 0.6; }
        if (expr === 'point') { arm = K.ARM.point; finger = Math.sin(lt * 5) * 0.15; brow = 0.6; mouth = 'grin'; }
        K.man({ x: MX, y: MY + Math.sin(lt * 2.2) * 3, s: MS, arm, eyes, mouth, brow, finger });
        if (sh) K.shockLines(MX, MY - 220, 110, clamp(lt * 4));
        if (expr === 'think') bigText('?', MX + 190, MY - 300 + Math.sin(lt * 3) * 8, 160, C.yellow, 0.1, pop(lt, 0.3));
        if (expr === 'calm') { E.globe(1450, 230, 110, t * 0.8, { glow: 1 }); E.spinArrow(1450, 250, 150, t); }
        if (label) K.pill(label, 1300, 420, 54, C.ink, C.white, pop(lt, 0.35));
      },
      cues(st) { if (label) cue(st + 0.4, 'pop', { gain: 0.5 }); if (expr === 'wide') cue(st + 0.1, 'boing', { gain: 0.35 }); },
    };
  },
  car([mode, label]) {
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        E.fieldBg(t, mode === 'cruise' ? -t * 400 : 0);
        ctx.fillStyle = E.E.road; ctx.fillRect(-300, 640, W + 600, 220);
        const sp = mode === 'cruise' ? 1 : Math.max(0, 1 - lt * 1.5);
        const off = mode === 'cruise' ? t * 900 : 900 * (lt - 0.75 * lt * lt) * (lt < 0.67 ? 1 : 0) + (lt >= 0.67 ? 900 * 0.33 : 0);
        for (let i = -2; i < 14; i++) { const x = ((i * 220 - off) % (W + 440) + W + 440) % (W + 440) - 220; rr(x, 742, 120, 16, 8); ctx.fillStyle = C.white; ctx.fill(); }
        const head = mode === 'lurch' ? eob(seg(lt, 0.15, 0.45)) * 0.8 : 0;
        E.car(900, 640, 1.1, head, mode === 'brake' ? clamp(lt * 2) : 0);
        if (mode === 'cruise') K.speedLines(560, 560, 0.5);
        if (mode === 'lurch') K.arrow(1300, 420, 260, 0, pop(lt, 0.4));
        if (mode === 'brake') K.burst(1220, 760, 2, clamp(lt * 3) * (1 - clamp((lt - 0.6) * 2)));
        if (label) K.pill(label, 960, 200, 64, mode === 'cruise' ? C.ink : C.red, C.white, pop(lt, 0.3));
      },
      cues(st) { if (mode === 'brake') cue(st + 0.1, 'slide', { gain: 0.45, dur: 0.6 }); if (mode === 'lurch') cue(st + 0.25, 'thud', { gain: 0.5 }); cue(st + 0.32, 'pop', { gain: 0.35 }); },
    };
  },
  plane([label]) {
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        fillAll(E.E.sky);
        for (let i = 0; i < 7; i++) { const x = ((rnd(i) * W - t * 300 * (0.6 + rnd(i + 2))) % (W + 600) + W + 600) % (W + 600) - 300; ell(x, 120 + rnd(i + 5) * 700, 140, 40, C.white); }
        R.plane(860, 420 + Math.sin(lt * 1.5) * 8, 2.2);
        // steady drink
        rr(1340, 380, 90, 120, 14); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); rr(1348, 410, 74, 82, 10); ctx.fillStyle = C.pot; ctx.fill();
        Q.checkMark(1385, 300, 0.4 * pop(lt, 0.8, 0.3));
        if (label) K.pill(label, 860, 170, 64, C.yellow, C.ink, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + 0.85, 'sparkle', { gain: 0.3, dur: 0.6 }); },
    };
  },
  field([mode, label]) {
    return {
      cam: [960, 440], zoom: 0.07,
      draw(lt, d, t) {
        const wind = mode === 'wind' ? 1 : 0;
        E.fieldBg(t, mode === 'fly' ? t * 600 : 0);
        const bend = wind * (0.55 + 0.1 * Math.sin(lt * 9));
        E.tree(300, 700, 1, bend); E.tree(1650, 710, 1.1, bend);
        if (mode === 'calm' || mode === 'house') E.house(1150, 700, 1);
        if (mode === 'wind') { E.house(1100, 700, 1, clamp(seg(lt, 0.6, 2.2)), 1.5); for (let i = 0; i < 14; i++) { const ph = (lt * 1.6 + rnd(i)) % 1; ctx.globalAlpha = 0.8 * Math.sin(ph * Math.PI); line([[ph * (W + 600) - 400, 120 + rnd(i + 3) * 560], [ph * (W + 600) - 120, 120 + rnd(i + 3) * 560]], C.white, 10); } ctx.globalAlpha = 1; }
        if (mode === 'calm') { K.man({ x: 620, y: 400, s: 0.55, eyes: 'n', mouth: 'smile' }); K.pill('GROUND', 380, 820, 40, C.ink, C.white, pop(lt, 0.4)); K.pill('AIR', 960, 120, 40, C.ink, C.white, pop(lt, 0.6)); E.globe(1650, 250, 90, t * 0.8, {}); E.spinArrow(1650, 260, 125, t); }
        if (mode === 'fly' || mode === 'arc') {
          const u = mode === 'arc' ? (lt / d) : 0;
          const x = mode === 'arc' ? lerp(200, 1700, u) : 760 + Math.sin(lt * 7) * 20, y = mode === 'arc' ? 420 - 300 * 4 * u * (1 - u) : 380;
          ctx.save(); ctx.translate(x, y); ctx.rotate(mode === 'arc' ? lerp(-0.3, 0.3, u) : 0.25); ctx.translate(-x, -y);
          K.man({ x, y, s: 0.5, eyes: 'wide', mouth: 'o', brow: 1, arm: K.ARM.wave, armL: K.ARM.wave });
          ctx.restore();
          if (mode === 'fly') { K.speedLines(x - 140, y + 60, 0.8); for (let i = 0; i < 6; i++) { const px = ((i * 360 + lt * 900) % (W + 400)) - 200, py = 560 + rnd(i) * 220; ell(px, py, 30 + rnd(i) * 30, 20 + rnd(i + 1) * 16, i % 2 ? '#8E9AA6' : C.pot, lt * 4 + i); ctx.globalAlpha = 0.6; line([[px - 60, py], [px - 200, py]], C.white, 8); ctx.globalAlpha = 1; }
            K.arrow(1450, 250, 380, 0, pop(lt, 0.3)); bigText('EAST', 1450, 160, 60, C.white, 0, pop(lt, 0.4)); }
          if (mode === 'arc') { ctx.globalAlpha = 0.5; ctx.setLineDash([16, 18]); ctx.beginPath(); for (let k = 0; k <= 40; k++) { const v = k / 40, px = lerp(200, 1700, v), py = 420 - 300 * 4 * v * (1 - v) + 120; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
        }
        if (mode === 'house') { // cutaway: furniture slides east inside a house that stopped
          rr(560, 260, 800, 440, 20); ctx.fillStyle = '#F6E6C8'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
          const sl = eo(seg(lt, 0.3, 1.0));
          rr(lerp(640, 1060, sl), 560, 160, 130, 14); ctx.fillStyle = C.shirt; ctx.fill(); rr(lerp(860, 1220, sl), 600, 110, 90, 10); ctx.fillStyle = C.pot; ctx.fill();
          circle(lerp(760, 1240, sl), 520, 30, C.yellow);
          K.arrow(960, 200, 360, 0, pop(lt, 0.25));
        }
        if (label) K.pill(label, 960, 110, 56, mode === 'calm' ? C.ink : C.red, C.white, pop(lt, 0.35));
      },
      cues(st, d) { if (mode === 'wind') cue(st + 0.1, 'whoosh', { gain: 0.5 }); if (mode === 'fly') cue(st + 0.1, 'zip', { gain: 0.4 }); if (mode === 'house') cue(st + 0.35, 'slide', { gain: 0.4, dur: 0.7 }); cue(st + 0.4, 'pop', { gain: 0.35 }); },
    };
  },
  scale([big, label]) {
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        Q.cream();
        rr(560, 520, 600, 160, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
        rr(740, 550, 240, 90, 14); ctx.fillStyle = C.navy; ctx.fill();
        const v = lerp(100, 99.7, eo(seg(lt, 0.4, 1.2)));
        ctx.font = '900 64px Inter'; ctx.fillStyle = C.cyan; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(v.toFixed(1), 860, 598);
        E.globe(1450, 360, 170, t * 0.8, { glow: 0 }); E.spinArrow(1450, 380, 230, t);
        K.arrow(860, 300, 220, -Math.PI / 2, pop(lt, 0.6));
        bigText(big, 860, 160, 110, C.yellow, 0, pop(lt, 0.8));
        if (label) K.pill(label, 1450, 650, 54, C.ink, C.white, pop(lt, 1));
      },
      cues(st) { cue(st + 0.8, 'pop', { gain: 0.4 }); },
    };
  },
  speedo([v, label]) {
    const val = v === '1000s' ? 1040 : +v;
    const marks = [[300, 'TORNADO', C.white], [575, 'JET', C.white], [767, 'SOUND', C.yellow]];
    return {
      cam: [960, 480], zoom: 0.07,
      draw(lt, d, t) {
        Q.navyBg(t);
        E.speedo(960, 640, 440, val * eo(seg(lt, 0.2, 1.3)) + Math.sin(lt * 20) * 4 * clamp(lt - 1.3), 1200, marks);
        bigText(Math.round(val * eo(seg(lt, 0.2, 1.3))) + ' MPH', 960, 760, 110, C.yellow, 0, 1);
        if (label) K.pill(label, 960, 110, 60, C.red, C.white, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.1 }); cue(st + 1.3, 'thud', { gain: 0.45 }); },
    };
  },
  coast([mode, label]) {
    return {
      cam: [960, 450], zoom: 0.08,
      draw(lt, d, t) {
        fillAll(E.E.sky);
        ctx.fillStyle = '#F2D59B'; ctx.beginPath(); ctx.moveTo(800, 700); ctx.lineTo(W + 300, 620); ctx.lineTo(W + 300, H + 300); ctx.lineTo(600, H + 300); ctx.closePath(); ctx.fill();
        E.house(1300, 650, 0.7); E.house(1650, 630, 0.6); E.tree(1500, 640, 0.7);
        const hgt = mode === 'wave' ? eio(seg(lt, 0.2, 2.2)) : 0, front = mode === 'wave' ? lerp(700, 1550, eio(seg(lt, 0.8, d))) : 800;
        ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 720 - hgt * 300);
        for (let x = -300; x <= front; x += 30) ctx.lineTo(x, 720 - hgt * (300 + 200 * clamp((x + 300) / (front + 300)) ** 3) + Math.sin(x * 0.02 + t * 3) * 10);
        if (hgt > 0) ctx.quadraticCurveTo(front + 160, 720 - hgt * 560, front + 60, 720 - hgt * 380);
        ctx.lineTo(front, H + 300); ctx.closePath(); ctx.fillStyle = E.E.ocean; ctx.fill();
        if (hgt > 0) { ctx.globalAlpha = 0.8; for (let i = 0; i < 6; i++) circle(front + 40 + rnd(i) * 80, 720 - hgt * (420 + rnd(i + 2) * 120), 18 + rnd(i) * 14, C.white); ctx.globalAlpha = 1; K.arrow(400, 260, 300, 0, pop(lt, 0.5)); }
        if (label) K.pill(label, 960, 110, 60, mode === 'wave' ? C.red : C.ink, C.white, pop(lt, 0.35));
      },
      cues(st) { if (mode === 'wave') cue(st + 0.2, 'whoosh', { gain: 0.6 }); cue(st + 0.4, 'pop', { gain: 0.35 }); },
    };
  },
  water([k, label]) {
    return {
      cam: [960, 450], zoom: 0.06,
      draw(lt, d, t) {
        Q.navyBg(t);
        const u = k === '1' ? eio(seg(lt, 0.3, Math.min(d, 4))) : 0;
        const X = 760, Y = 460, R0 = 300;
        // ocean shell: equator bulge (u=0) → polar caps (u=1)
        ctx.beginPath(); ctx.ellipse(X, Y, R0 + lerp(70, 8, u), R0 + lerp(8, 90, u), 0, 0, TAU); ctx.fillStyle = E.E.ocean; ctx.fill();
        ctx.beginPath(); ctx.ellipse(X, Y, R0 + 26, R0 - 2, 0, 0, TAU); ctx.fillStyle = E.E.rock; ctx.fill();
        circle(X, Y, R0 * 0.55, E.E.rockDark); circle(X, Y, R0 * 0.3, E.E.core);
        if (u > 0.4) { ctx.fillStyle = E.E.land; ctx.fillRect(X - R0 - 30, Y - 30, 60, 60); ctx.fillRect(X + R0 - 30, Y - 30, 60, 60); }
        ctx.setLineDash([10, 12]); line([[X - R0 - 160, Y], [X + R0 + 160, Y]], C.yellow, 5); ctx.setLineDash([]);
        bigText('EQUATOR', X + R0 + 250, Y, 40, C.yellow, 0, 1);
        if (k === '1') { K.arrow(X + 200, Y - 260, 200, -1.1, pop(lt, 0.8)); K.arrow(X + 200, Y + 260, 200, 1.1, pop(lt, 0.8)); }
        else { K.arrow(X - R0 - 140, Y, 180, Math.PI, pop(lt, 0.5)); K.arrow(X + R0 + 140, Y - 110, 180, 0, pop(lt, 0.5)); E.spinArrow(X, Y - R0 - 120, 200, t); }
        if (label) K.pill(label, 1480, 300, 58, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.4, 'pop', { gain: 0.35 }); if (k === '1') cue(st + 0.3, 'bubbles', { gain: 0.3, dur: 1.5 }); },
    };
  },
  map([k, label]) {
    return {
      cam: [960, 450], zoom: 0.05,
      draw(lt, d, t) {
        Q.navyBg(t);
        const X = 210, Y = 130, MW = 1500, MH = 700;
        rr(X, Y, MW, MH, 30); ctx.fillStyle = E.E.ocean; ctx.fill();
        ctx.save(); rr(X, Y, MW, MH, 30); ctx.clip();
        const P = (lo, la) => [X + (lo + 180) / 360 * MW, Y + (90 - la) / 180 * MH];
        const u = k === '0' ? 0 : k === '1' ? eio(seg(lt, 0.2, 2)) : 1;
        // today's land fades, equator band grows
        ctx.globalAlpha = 1 - u * 0.85;
        for (const [lo, la, rx, ry] of [[-100, 45, 35, 20], [-60, -15, 20, 30], [15, 50, 25, 12], [20, 5, 22, 30], [90, 50, 50, 18], [135, -25, 20, 12], [80, 20, 12, 10], [-40, 72, 15, 8]]) { const [px, py] = P(lo, la); ell(px, py, rx / 360 * MW, ry / 180 * MH, E.E.land); }
        ctx.globalAlpha = 1;
        if (u > 0) { ctx.beginPath(); ctx.moveTo(X, Y + MH / 2); for (let x = 0; x <= MW; x += 20) ctx.lineTo(X + x, Y + MH / 2 - u * (170 + 40 * Math.sin(x * 0.01))); for (let x = MW; x >= 0; x -= 20) ctx.lineTo(X + x, Y + MH / 2 + u * (160 + 40 * Math.sin(x * 0.013 + 2))); ctx.closePath(); ctx.fillStyle = E.E.land; ctx.fill(); }
        ctx.restore();
        ctx.lineWidth = 10; rr(X, Y, MW, MH, 30); ctx.strokeStyle = C.white; ctx.stroke();
        if (k !== '0') { K.pill('NORTH OCEAN', 960, 210, 48, C.white, C.ink, pop(lt, 1.2)); K.pill('SOUTH OCEAN', 960, 760, 48, C.white, C.ink, pop(lt, 1.4)); }
        if (label) K.pill(label, 960, 480, 60, C.yellow, C.ink, pop(lt, k === '0' ? 0.3 : 0.8));
      },
      cues(st) { cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.5 }); cue(st + 0.8, 'pop', { gain: 0.4 }); },
    };
  },
  daynight([mode, label]) {
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        E.stars(t);
        if (mode === 'spin' || mode === 'twilight') {
          E.sunDisc(170, 450, 120, t);
          for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.25; line([[330, 250 + i * 100], [700, 250 + i * 100]], E.E.sun, 10); } ctx.globalAlpha = 1;
          E.globe(1050, 450, 320, mode === 'spin' ? t * 0.8 : 0.4, {}); E.nightHalf(1050, 450, 320, 0);
          if (mode === 'spin') E.spinArrow(1050, 480, 390, t);
          if (mode === 'twilight') { ctx.save(); ctx.beginPath(); ctx.arc(1050, 450, 320, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.55 + 0.2 * Math.sin(lt * 4); ctx.fillStyle = C.yellow; ctx.fillRect(1020, 120, 60, 660); ctx.restore(); ctx.globalAlpha = 1; }
          if (label) K.pill(label, 1050, 110, 60, C.yellow, C.ink, pop(lt, 0.35));
          return;
        }
        if (mode === 'exo') {
          circle(380, 450, 200, '#E0603A'); ctx.globalAlpha = 0.25; circle(380, 450, 270 + Math.sin(t * 3) * 8, '#E0603A'); ctx.globalAlpha = 1;
          circle(1300, 450, 230, '#8FA7B8'); ctx.save(); ctx.beginPath(); ctx.arc(1300, 450, 230, 0, TAU); ctx.clip(); ctx.fillStyle = '#E8B07A'; ctx.fillRect(1070, 200, 230, 500); ctx.restore(); E.nightHalf(1300, 450, 230, 0, 0.7);
          if (label) K.pill(label, 960, 110, 60, C.yellow, C.ink, pop(lt, 0.35));
          return;
        }
        // orbit, never spinning: same face always points the same way
        E.sunDisc(960, 450, 110, t);
        const ang = 0.6 + lt * 0.5;
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.globalAlpha = 0.3; circle(960 + Math.cos(a) * 650, 450 + Math.sin(a) * 310, 6, C.white); } ctx.globalAlpha = 1;
        const ex = 960 + Math.cos(ang) * 650, ey = 450 + Math.sin(ang) * 310;
        E.globe(ex, ey, 110, 0, {}); E.nightHalf(ex, ey, 110, Math.atan2(ey - 450, ex - 960));
        // the "you" pin always on the same side of the globe
        circle(ex - 100, ey, 16, C.red);
        if (label) K.pill(label, 960, 110, 60, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.4 }); },
    };
  },
  temp([mode, label]) {
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        if (mode === 'hot') {
          fillAll('#F6C26B'); E.sunDisc(1600, 170, 110, t);
          ctx.fillStyle = '#D9984A'; ctx.fillRect(-300, 620, W + 600, 800);
          ctx.strokeStyle = '#A8692E'; ctx.lineWidth = 8; for (let i = 0; i < 14; i++) { const x = rnd(i) * W, y = 680 + rnd(i + 5) * 180; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50, y + 20); ctx.lineTo(x + 70, y - 10); ctx.lineTo(x + 120, y + 15); ctx.stroke(); }
          for (let i = 0; i < 5; i++) { const ph = (lt * 0.7 + i / 5) % 1; ctx.globalAlpha = 0.5 * (1 - ph); ctx.beginPath(); ctx.moveTo(300 + i * 250, 600 - ph * 200); ctx.quadraticCurveTo(330 + i * 250, 560 - ph * 200, 300 + i * 250, 520 - ph * 200); ctx.strokeStyle = C.white; ctx.lineWidth = 10; ctx.stroke(); } ctx.globalAlpha = 1;
          R.thermometer(960, 420, 0.95, lerp(0.4, 1, eo(seg(lt, 0.2, 1.5))), C.red);
        } else {
          fillAll(E.E.night); for (let i = 0; i < 50; i++) circle(rnd(i) * W, rnd(i + 9) * 600, 2 + rnd(i) * 2, C.white);
          ctx.fillStyle = '#DDE8F0'; ctx.fillRect(-300, 640, W + 600, 800);
          for (let i = 0; i < 40; i++) { const y = ((rnd(i) * H + lt * 120 * (0.5 + rnd(i + 1))) % H); circle(rnd(i + 3) * W, y, 5, C.white); }
          if (mode === 'plant') { const wilt = eio(seg(lt, 0.3, 2)); ctx.save(); ctx.translate(960, 640); line([[0, 0], [wilt * 60, -220 + wilt * 60]], E.E.landDark, 14); for (const sd of [-1, 1]) ell(wilt * 40 + sd * 50, -140 + wilt * 80, 60, 24, wilt > 0.5 ? '#8E8A5A' : E.E.land, sd * (0.4 + wilt * 0.8)); ctx.restore(); rr(900, 640, 120, 90, 12); ctx.fillStyle = C.pot; ctx.fill(); }
          else R.thermometer(960, 420, 0.95, lerp(0.5, 0.02, eo(seg(lt, 0.2, 1.5))), C.cyan);
        }
        if (label) K.pill(label, 960, 110, 60, mode === 'hot' ? C.red : C.cyan, mode === 'hot' ? C.white : C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.2 }); cue(st + 0.4, 'pop', { gain: 0.35 }); },
    };
  },
  storm([mode, label]) {
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        if (mode === 'flow') {
          E.stars(t); const X = 960, Y = 470, Rg = 320;
          E.sunDisc(150, 470, 90, t);
          E.globe(X, Y, Rg, 0.5, {}); E.nightHalf(X, Y, Rg, 0, 0.7);
          for (let i = 0; i < 8; i++) { const ph = (lt * 0.4 + i / 8) % 1, a = Math.PI + ph * Math.PI; ctx.globalAlpha = Math.sin(ph * Math.PI); circle(X + Math.cos(a) * (Rg + 70), Y + Math.sin(a) * (Rg + 70), 16, C.red); circle(X - Math.cos(a) * (Rg + 20), Y - Math.sin(a) * (Rg + 20), 14, C.cyan); }
          ctx.globalAlpha = 1;
          K.pill('HOT', X - 170, Y, 48, C.red, C.white, pop(lt, 0.3)); K.pill('COLD', X + 170, Y, 48, C.cyan, C.ink, pop(lt, 0.45));
          if (label) K.pill(label, 960, 70, 56, C.yellow, C.ink, pop(lt, 0.35));
          return;
        }
        fillAll(E.E.ocean); for (let i = 0; i < 20; i++) { ctx.globalAlpha = 0.25; ell(rnd(i) * W, rnd(i + 3) * H, 80, 12, C.white); } ctx.globalAlpha = 1;
        const fade = mode === 'stop' ? 1 - eio(seg(lt, 0.3, 1.6)) : 1;
        E.hurricane(820, 470, 330 * (0.6 + 0.4 * fade), -t * 1.5 * fade, fade);
        if (mode === 'stop') { for (let i = 0; i < 4; i++) K.arrow(820, 260 + i * 140, 500, 0, (1 - fade) * 0.9); }
        if (mode === 'spin') { E.globe(1550, 250, 120, t * 0.8, {}); E.spinArrow(1550, 270, 160, t); }
        if (label) K.pill(label, 960, 110, 56, mode === 'stop' ? C.red : C.ink, C.white, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.1, 'whoosh', { gain: 0.35 }); cue(st + 0.4, 'pop', { gain: 0.35 }); },
    };
  },
  magnet([mode, label]) {
    return {
      cam: [960, 460], zoom: 0.07,
      draw(lt, d, t) {
        E.stars(t); const X = 960, Y = 470, Rg = 220;
        const str = mode === 'weak' ? 1 - 0.65 * eio(seg(lt, 0.3, 2)) : 1;
        if (mode !== 'core') {
          for (let i = 1; i <= 5; i++) { const s = 1 + i * 0.45; ctx.globalAlpha = 0.85 * str; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(X + sd * Rg * s * 0.55, Y, Rg * s * 0.55, Rg * s * 0.62, 0, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 7; ctx.setLineDash(mode === 'weak' ? [30, 20] : []); ctx.stroke(); ctx.setLineDash([]); } }
          ctx.globalAlpha = 1;
          for (let i = 0; i < 10; i++) { const ph = (lt * 0.6 + rnd(i)) % 1, py = 150 + rnd(i + 4) * 640, x = lerp(-50, X - Rg * (1 + 2.3 * str) * Math.max(0.3, 1 - Math.abs(py - Y) / 700), ph);
            ctx.globalAlpha = 0.9; circle(x, py, 10, C.yellow); if (mode === 'weak' && ph > 0.5) circle(lerp(x, X - Rg, (ph - 0.5) * 2), lerp(py, Y, (ph - 0.5) * 2), 9, C.red); }
          ctx.globalAlpha = 1; E.sunDisc(-60, 470, 120, t);
        }
        E.globe(X, Y, Rg, t * 0.6, {});
        if (mode === 'core') { ctx.save(); ctx.beginPath(); ctx.arc(X, Y, Rg, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath(); ctx.fillStyle = E.E.rock; ctx.fill(); circle(X, Y, Rg * 0.55, E.E.core); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(X, Y, Rg * (0.2 + i * 0.07), t * 2 + i, t * 2 + i + 2); ctx.strokeStyle = '#FF7A3B'; ctx.lineWidth = 8; ctx.stroke(); } circle(X, Y, Rg * 0.18, C.yellow); ctx.restore(); }
        if (label) K.pill(label, 960, 90, 58, mode === 'weak' ? C.red : C.cyan, mode === 'weak' ? C.white : C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.35 }); if (mode === 'weak') cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.5 }); },
    };
  },
  venus([big, label]) {
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        E.stars(t); circle(760, 450, 300, E.E.venus);
        ctx.save(); ctx.beginPath(); ctx.arc(760, 450, 300, 0, TAU); ctx.clip(); for (let i = 0; i < 6; i++) ell(760 + ((i * 140 + t * 8) % 700) - 350, 250 + i * 70, 200, 22, '#D4A94E'); ctx.globalAlpha = 0.28; circle(890, 560, 310, '#000'); ctx.restore(); ctx.globalAlpha = 1;
        K.pill('VENUS', 760, 100, 52, C.white, C.ink, pop(lt, 0.2));
        K.pill(big, 1450, 380, 56, C.yellow, C.ink, pop(lt, 0.4)); K.pill(label, 1450, 520, 56, C.red, C.white, pop(lt, 1.6));
      },
      cues(st) { cue(st + 0.4, 'pop', { gain: 0.4 }); cue(st + 1.6, 'pop', { gain: 0.4 }); },
    };
  },
  sat([mode, label]) {
    return {
      cam: [960, 460], zoom: 0.07,
      draw(lt, d, t) {
        E.stars(t); const X = 960, Y = 500, Rg = 220;
        const gRot = mode === 'drift' ? 0.4 : t * 0.5;
        E.globe(X, Y, Rg, gRot, {});
        ctx.globalAlpha = 0.35; ctx.setLineDash([12, 14]); ctx.beginPath(); ctx.arc(X, Y, 400, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        if (mode === 'gps') for (let i = 0; i < 4; i++) { const a = t * 0.4 + i * TAU / 4; E.satellite(X + Math.cos(a) * 400, Y + Math.sin(a) * 400, 0.6, a); }
        else {
          const a0 = -Math.PI / 2, a = mode === 'geo' ? a0 : a0 + eio(seg(lt, 0.4, d)) * 1.6;
          const dx = X, dy = Y - Rg; E.dish(dx, dy + 6, 0.8, 0);
          const sx = X + Math.cos(a) * 400, sy = Y + Math.sin(a) * 400; E.satellite(sx, sy, 0.75, a + Math.PI / 2);
          const ok = mode === 'geo' || lt < 0.9;
          ctx.globalAlpha = 0.8; ctx.setLineDash([12, 10]); line([[dx, dy - 90], ok ? [sx, sy + 40] : [dx, dy - 220]], ok ? C.yellow : C.red, 7); ctx.setLineDash([]); ctx.globalAlpha = 1;
          if (!ok) K.redX(dx, dy - 220, 0.25, pop(lt, 1));
        }
        if (label) K.pill(label, 1550, 250, 54, mode === 'drift' ? C.red : C.yellow, mode === 'drift' ? C.white : C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.35 }); },
    };
  },
  moon([mode, label]) {
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        E.stars(t);
        const ex = 600, ey = 470, mx = mode === 'away' ? 1400 + eio(seg(lt, 0.3, d)) * 300 : 1500;
        ctx.globalAlpha = 0.6; ell(ex, ey, 300, 250, E.E.ocean); ctx.globalAlpha = 1;
        E.globe(ex, ey, 240, t * 0.6, {});
        circle(mx, ey, 110, '#C9D3DC'); circle(mx - 30, ey - 30, 20, '#A9B3BC'); circle(mx + 30, ey + 25, 14, '#A9B3BC');
        if (mode === 'tide') { E.spinArrow(ex, ey + 30, 300, t, C.yellow); K.pill('BRAKE', ex, 140, 46, C.red, C.white, pop(lt, 1)); }
        if (mode === 'away') { line([[1400, 680], [mx, 680]], C.yellow, 10); K.arrow(mx + 200, ey, 200, 0, pop(lt, 0.5)); }
        if (label) K.pill(label, 1450, 200, 56, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.35 }); },
    };
  },
  dino([label]) {
    return {
      cam: [900, 450],
      draw(lt, d, t) {
        E.fieldBg(t); E.tree(1650, 700, 1.3); E.tree(200, 700, 1); E.dino(760, 640, 0.95, t);
        K.stopwatch(1500, 330, 0.6, lt * 2); K.pill(label, 1500, 560, 56, C.yellow, C.ink, pop(lt, 0.4));
        K.pill('70 MILLION YEARS AGO', 760, 90, 46, C.ink, C.white, pop(lt, 0.2));
      },
      cues(st) { cue(st + 0.4, 'pop', { gain: 0.4 }); cue(st + 0.2, 'thud', { gain: 0.4 }); },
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
        E.globe(220, 760 + Math.sin(t) * 6, 90, t * 0.5, { glow: 1 });
      },
      cues(st) { cue(st + 0.2, 'zip', { gain: 0.4 }); cue(st + 0.48, 'pop', { gain: 0.4 }); },
    };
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
        E.globe(260, 640, 130, t * 0.5, { glow: 1 });
      },
      cues(st) { cue(st + 0.5, 'pop', { gain: 0.5 }); cue(st + 0.9, 'sparkle', { gain: 0.4, dur: 1 }); },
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
    if (d > 5.6) {
      const ws = lineWords(i), mid = st + d / 2;
      const w = ws.length ? ws.reduce((b, x) => (Math.abs(x.s - mid) < Math.abs(b.s - mid) ? x : b), ws[0]) : null;
      const sp = w ? w.s - 0.05 : mid;
      if (sp - st > 2.2 && en - sp > 2.2) splits.push(sp);
    }
    splits.forEach((s0, k) => {
      const cam = k === 0 ? camA : [camA[0] + (i % 2 ? 80 : -80), camA[1] - 20];
      S.push({ id: `S${String(i + 1).padStart(3, '0')}${k ? 'b' : ''}`, at: s0, cam, zoom: k ? 0.1 : sh.zoom ?? 0.06, note: tpl + ' ' + args.join('|'),
        draw: (lt, dd, t) => sh.draw(lt + (s0 - st), d, t) });
      cue(s0, 'whoosh', { gain: k ? 0.25 : 0.4 });
    });
    sh.cues && sh.cues(st, d);
  }
  return { shots: S, cues: CUES };
}
