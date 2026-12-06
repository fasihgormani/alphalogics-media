// MARIANA TRENCH: landscape long-form. Shots are generated from script.json "shot" specs:
// one shot per line, and long lines (> 5.6 s) split into two shots at a word near the middle (new camera framing).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, line, circle, ell, rr, fillAll, TAU } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import * as K from './core/kit.js';
import * as Q from './core/kit2.js';
import * as R from './core/kit3.js';
import * as O from './core/kit4.js';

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
  xr([organ, label]) {
    const out = /OUT|EMPTY|BREATHE OUT|LEAVES/.test(label || '');
    return {
      cam: [900, 400], zoom: 0.08,
      draw(lt, d, t) {
        K.xray(t);
        const bx = 520, by = 440, s = 0.6, beat = Math.max(0, Math.sin(lt * 9)) ** 3;
        K.man({ x: bx, y: by, s, xray: true, eyes: organ === 'brain' ? 'closed' : 'n', mouth: organ === 'tongue' || organ === 'lungs' ? 'o' : 'flat', brow: 0.3 });
        const fill = out ? 1 - 0.7 * clamp(lt / 2) : 0.8 + 0.2 * Math.sin(lt * 2);
        const L2 = (x, y) => [bx + x * s, by + y * s];
        let target = L2(0, -60);
        if (organ === 'lungs') { R.lungs(bx, by - 60 * s, 0.85 * s, fill, t); }
        if (organ === 'blood') { ctx.globalAlpha = 0.7; line([[bx - 40 * s, by - 150 * s], [bx - 40 * s, by + 500 * s]], C.red, 10); line([[bx + 40 * s, by - 150 * s], [bx + 40 * s, by + 500 * s]], C.red, 10); ctx.globalAlpha = 1; target = L2(0, 100); }
        if (organ === 'brain') target = L2(0, -400);
        if (organ === 'tongue') target = L2(20, -272);
        if (organ === 'lungs' && out) for (let i = 0; i < 6; i++) { const ph = (lt * 0.8 + i / 6) % 1; circle(bx + (rnd(i) - 0.5) * 40, lerp(by - 120 * s, by - 420 * s, ph) - ph * 60, 10 * (1 - ph) + 3, C.cyan); }
        const pk = pop(lt, 0.25, 0.3), PX = 1330, PY = 400;
        if (pk > 0) {
          ctx.globalAlpha = 0.6 * clamp(pk); ctx.setLineDash([14, 12]); line([target, [PX - 290, PY]], C.cyan, 6); ctx.setLineDash([]); ctx.globalAlpha = 1;
          ctx.save(); ctx.translate(PX, PY); ctx.scale(pk, pk);
          ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.cyan; ctx.stroke();
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 295, 0, Math.PI * 2); ctx.clip();
          if (organ === 'lungs') { R.lungs(0, 20, 1.25, fill, t); if (out) for (let i = 0; i < 10; i++) { const ph = (lt * 0.9 + i / 10) % 1; circle(lerp(-80, 80, rnd(i)), lerp(60, -300, ph), 12, C.cyan); } else if (/NOTHING/.test(label)) for (let i = 0; i < 3; i++) circle(-60 + i * 60, -230 + Math.sin(lt * 2 + i) * 10, 14, C.yellow); }
          if (organ === 'blood') {
            ctx.fillStyle = C.stomachBg; ctx.fillRect(-300, -150, 600, 300);
            for (let i = 0; i < 10; i++) { const x = ((rnd(i) * 700 + lt * 160) % 700) - 350, y = -110 + rnd(i + 4) * 220; ell(x, y, 40, 26, C.red); ell(x, y, 20, 10, '#B21F30'); }
            for (let i = 0; i < 8; i++) {
              const ph = (lt * 0.5 + rnd(i + 20)) % 1, x0 = -260 + rnd(i + 30) * 520;
              if (/AIR/.test(label)) { ctx.beginPath(); ctx.arc(x0 + ph * 80, -100 + rnd(i) * 200, 10 + 24 * ph, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = C.white; ctx.stroke(); }
              else { const y = /O2|OXYGEN/.test(label) ? lerp(-60 + rnd(i) * 120, -320, ph) : -100 + rnd(i) * 200; circle(x0, y, 14, C.cyan); bigText('O₂', x0, y - 30, 26, C.white); }
            }
          }
          if (organ === 'brain') { Q.brain(0, -10, 1, 0.5 + 0.5 * Math.sin(lt * 3)); ctx.globalAlpha = 0.25 * clamp(lt / 2); circle(0, 0, 300, C.navy); ctx.globalAlpha = 1; }
          if (organ === 'tongue') { ell(0, 60, 170, 120, C.pink); line([[0, 0], [0, 140]], C.pinkDark, 10); for (let i = 0; i < 12; i++) { const ph = (lt * 0.9 + rnd(i)) % 1; ctx.beginPath(); ctx.arc(-120 + rnd(i + 3) * 240, 60 + rnd(i + 5) * 80 - ph * 140, 8 + ph * 16, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = C.white; ctx.globalAlpha = 1 - ph; ctx.stroke(); ctx.globalAlpha = 1; } }
          ctx.restore(); ctx.restore();
        }
        if (label) K.pill(label, 1330, 790, 54, C.ink, C.white, pop(lt, 0.5));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.5 }); if (organ === 'tongue') cue(st + 0.5, 'bubbles', { gain: 0.3, dur: 2 }); },
    };
  },
  boat([expr, label]) {
    return {
      cam: [960, 420],
      draw(lt, d, t) {
        O.surface(560, t);
        const by = 560 + Math.sin(t * 2) * 8;
        K.man({ x: 860, y: by - 330, s: 0.42, eyes: 'n', mouth: 'smile', brow: 0.2, arm: K.ARM.point, finger: Math.sin(lt * 4) * 0.2 });
        O.boat(760, by, 0.9);
        ctx.globalAlpha = 0.5; ctx.setLineDash([16, 16]); line([[1200, 640], [1200, 1060]], C.white, 8); ctx.setLineDash([]); ctx.globalAlpha = 1;
        K.arrow(1200, 760 + Math.sin(lt * 4) * 10, 200, Math.PI / 2, pop(lt, 0.6));
        if (label) K.pill(label, 1450, 330, 52, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.1, 'bubbles', { gain: 0.25, dur: 2 }); cue(st + 0.35, 'pop', { gain: 0.4 }); },
    };
  },
  depth([ms, who, label]) {
    const m = +ms;
    return {
      cam: [1000, 450],
      draw(lt, d, t) {
        const bottom = m >= 10900;
        O.water(m, t, bottom ? 0.05 : 1);
        if (m >= 200 && m < 1000) for (let i = 0; i < 3; i++) O.hatchet(((rnd(i) * W + lt * 60 * (i % 2 ? 1 : -1)) % (W + 400) + W + 400) % (W + 400) - 200, 200 + i * 230, 0.35, t + i);
        if (m >= 1000) O.glowDots(t, m >= 6000 ? 14 : 30, m % 7);
        if (m < 200) for (let i = 0; i < 6; i++) O.fish(((1500 - lt * 120 + i * 90) % (W + 300) + W + 300) % (W + 300) - 150, 220 + (i % 3) * 60, 0.45, '#BFE3F2', -1, t + i);
        if (m >= 6000) O.rockWalls(t, bottom ? 1 : 0.6 + 0.4 * clamp(lt / 3));
        if (bottom) O.oozeFloor(820, t);
        const bob = Math.sin(lt * 1.5) * 10;
        if (who === 'man') {
          ctx.save(); ctx.translate(1000, 470 + bob); ctx.rotate(-0.15);
          K.man({ x: 0, y: -60, s: 0.55, eyes: 'n', mouth: 'flat', brow: 0.6, arm: K.ARM.wave, armL: K.ARM.wave });
          ctx.restore();
          for (let i = 0; i < 4; i++) { const ph = (lt * 0.7 + i / 4) % 1; ctx.globalAlpha = 0.8 * (1 - ph); ctx.beginPath(); ctx.arc(1010 + Math.sin(ph * 9) * 14, 220 - ph * 260, 8 + ph * 10, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = C.white; ctx.stroke(); } ctx.globalAlpha = 1;
          if (/PRESSURE|LIMIT/.test(label)) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; K.arrow(1000 + Math.cos(a) * 470, 470 + Math.sin(a) * 400, 150, a + Math.PI, clamp((lt - 0.3) * 2)); }
        } else if (who === 'bubble') {
          const sc = 0.95, y = bottom ? 560 : 470 + bob;
          O.bubble(1000, y, sc, t, { eyes: m >= 6000 ? 'wide' : 'n', mouth: m >= 1000 ? 'o' : 'smile', brow: m >= 1000 ? 0.8 : 0.2, lamp: m >= 1000 });
        }
        if (m >= 1000 && !bottom) { const g = ctx.createRadialGradient(1000, 470, 300, 1000, 470, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
        O.gauge(m, m === 0 ? 1 : lerp(0.85, 1, eo(seg(lt, 0, 1))));
        if (label) K.pill(label, 1560, 790, 50, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st, d) { cue(st + 0.1, 'bubbles', { gain: 0.25, dur: Math.min(d, 2.5) }); cue(st + 0.4, 'pop', { gain: 0.4 }); },
    };
  },
  zones([ms, label]) {
    const ev = ms === 'everest', m = ev ? 10935 : +ms;
    const Y0 = 120, Y1 = 860, yk = (mm) => lerp(Y0, Y1, mm / 11000);
    const Z = [[0, 200, 'SUNLIGHT', '#2A8CC6'], [200, 1000, 'TWILIGHT', '#1A5A96'], [1000, 4000, 'MIDNIGHT', '#0F3363'], [4000, 6000, 'ABYSS', '#0A2348'], [6000, 11000, 'HADAL', '#061430']];
    return {
      cam: [960, 470], zoom: 0.05,
      draw(lt, d, t) {
        Q.navyBg(t);
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, Y0 + 300);
        Z.forEach(([a, b, n, col], i) => {
          const k = pop(lt, 0.05 + i * 0.08, 0.25);
          ctx.fillStyle = col; ctx.fillRect(560, yk(a), 1000 * Math.min(1, k), Math.max(2, yk(b) - yk(a)));
          ctx.globalAlpha = clamp(k); ctx.font = '900 34px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.white;
          ctx.fillText(n, 1590, (yk(a) + yk(b)) / 2 + (i === 0 ? 8 : 0)); ctx.globalAlpha = 1;
        });
        for (const mm of [0, 2000, 4000, 6000, 8000, 10000]) { line([[520, yk(mm)], [550, yk(mm)]], C.white, 5); ctx.font = '900 32px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(mm.toLocaleString('en-US') + ' M', 505, yk(mm)); }
        ctx.fillStyle = O.O.rock; ctx.beginPath(); ctx.moveTo(560, Y1 + 40); ctx.lineTo(560, yk(5500)); ctx.lineTo(980, yk(6000)); ctx.lineTo(1040, yk(10935)); ctx.lineTo(1110, yk(10935)); ctx.lineTo(1200, yk(6000)); ctx.lineTo(1560, yk(5800)); ctx.lineTo(1560, Y1 + 40); ctx.closePath(); ctx.fill();
        if (ev) {
          const k = eo(seg(lt, 0.4, 1.6)), top = lerp(yk(10935), yk(10935 - 8849), k);
          ctx.beginPath(); ctx.moveTo(840, yk(10935)); ctx.lineTo(1075, top); ctx.lineTo(1310, yk(10935)); ctx.closePath(); ctx.fillStyle = '#8C93A6'; ctx.fill();
          ctx.beginPath(); ctx.moveTo(1075, top); ctx.lineTo(1030, top + 80 * k); ctx.lineTo(1120, top + 80 * k); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
          if (k > 0.95) { ctx.setLineDash([12, 12]); line([[1075, yk(0)], [1075, top - 10]], C.yellow, 6); ctx.setLineDash([]); K.pill('~2 KM OF WATER', 1300, (yk(0) + top) / 2, 38, C.yellow, C.ink, pop(lt, 1.7)); }
        } else {
          const mk = lerp(0, m, eo(seg(lt, 0.3, 1.5))), y = yk(mk);
          ctx.setLineDash([10, 12]); line([[1075, yk(0)], [1075, y]], C.yellow, 6); ctx.setLineDash([]);
          circle(1075, y, 26, C.yellow); circle(1075, y, 14, C.white);
          K.pill(Math.round(mk / 10) * 10 + ' M', 1075 - 210, y, 34, C.yellow, C.ink, pop(lt, 0.3));
        }
        if (label) K.pill(label, 960, 60, 46, C.ink, C.white, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.1, 'whoosh', { gain: 0.3 }); cue(st + 0.4, 'slide', { gain: 0.3, dur: 1.2 }); },
    };
  },
  ears([mode, label]) {
    return {
      cam: [900, 450], zoom: 0.08,
      draw(lt, d, t) {
        O.water(3, t, 0.3); ctx.globalAlpha = 0.5; fillAll(C.navy); ctx.globalAlpha = 1;
        // big x-ray head in profile
        circle(760, 450, 330, C.xnavy); ctx.lineWidth = 10; ctx.strokeStyle = C.cyan; ctx.beginPath(); ctx.arc(760, 450, 330, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(430, 480); ctx.lineTo(360, 560); ctx.lineTo(440, 580); ctx.stroke();
        circle(560, 380, 22, C.cyan);
        // ear canal (right side) + drum
        const push = mode === 'eq' ? lerp(30, 0, eo(seg(lt, 0.6, 1.4))) : 30 * eo(seg(lt, 0.2, 1));
        rr(940, 430, 220, 60, 30); ctx.fillStyle = '#20406A'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(950 , 410); ctx.quadraticCurveTo(950 - push * 2, 460, 950, 510); ctx.lineWidth = 14; ctx.strokeStyle = C.pink; ctx.stroke();
        // eustachian tube to throat
        ctx.beginPath(); ctx.moveTo(930, 480); ctx.quadraticCurveTo(820, 560, 640, 600); ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(79,209,232,0.6)'; ctx.stroke();
        if (mode === 'in') for (let i = 0; i < 3; i++) K.arrow(1300 + Math.sin(lt * 6) * 10, 380 + i * 80, 200, Math.PI, clamp((lt - 0.2) * 3));
        else for (let i = 0; i < 6; i++) { const ph = (lt * 0.8 + i / 6) % 1; circle(lerp(640, 930, ph), lerp(600, 480, ph) + Math.sin(ph * 6) * 8, 12, C.white); }
        if (mode === 'eq') Q.checkMark(1500, 330, 0.5 * pop(lt, 1.4, 0.3));
        else K.burst(950, 460, 2.2, clamp((lt - 0.8) * 2) * 0.8);
        if (label) K.pill(label, 1450, 760, 52, C.yellow, C.ink, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + 0.2, 'slide', { gain: 0.25, dur: 1 }); },
    };
  },
  lungs([ms, label]) {
    const m = +ms, k = Math.sqrt(1 / (1 + m / 10));
    return {
      cam: [900, 420], zoom: 0.08,
      draw(lt, d, t) {
        K.xray(t);
        const kk = lerp(1, k, eio(seg(lt, 0.3, 1.6)));
        K.man({ x: 620, y: 440, s: 0.6, xray: true, eyes: 'n', mouth: 'flat', brow: 0.4 });
        R.lungs(620, 440 - 60 * 0.6, 0.85 * 0.6 * kk, 1, t);
        if (m > 0) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.arrow(620 + Math.cos(a) * 300, 400 + Math.sin(a) * 300, 120, a + Math.PI, clamp((lt - 0.2) * 3) * 0.9); }
        bigText(m === 0 ? '100%' : m >= 30 ? '1/4' : m >= 20 ? '1/3' : '1/2', 1350, 340, 220, C.yellow, -0.03, pop(lt, 1.2, 0.3));
        K.pill(m + ' METERS', 1350, 560, 52, C.cyan, C.navy, pop(lt, 0.2));
        if (label) K.pill(label, 1350, 720, 52, C.white, C.ink, pop(lt, 0.5));
      },
      cues(st) { cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.2 }); cue(st + 1.25, 'thud', { gain: 0.5 }); },
    };
  },
  cr([kind, label]) {
    const dm = { whale: 1200, school: 40, hatchet: 500, glow: 2000, jelly: 1500, angler: 2000, shrimp: 1500, snail: 8000, amphi: 10000, xeno: 10500, fish2: 4000 }[kind] || 1000;
    return {
      cam: [960, 450], zoom: 0.1,
      draw(lt, d, t) {
        O.water(dm, t, 0.3);
        if (dm >= 1000) O.glowDots(t, kind === 'glow' ? 60 : 16, 3);
        const k = pop(lt, 0.05, 0.4);
        if (kind === 'whale') { O.whale(lerp(1500, 900, eo(seg(lt, 0, 3))), 460 + Math.sin(lt) * 20, 1.1, t); if (/SPERM/.test(label)) for (let i = 0; i < 3; i++) O.fish(400 + i * 60, 750 - i * 40, 0.3, '#C8B0D8', 1, t); }
        if (kind === 'school') { for (let i = 0; i < 40; i++) { const r = 160 + rnd(i) * 220, a = rnd(i + 3) * TAU + lt * 0.4; O.fish(960 + Math.cos(a) * r * 1.6, 440 + Math.sin(a) * r * 0.7, 0.35 + rnd(i) * 0.1, '#DDEFF8', Math.sin(a) > 0 ? -1 : 1, t + i); }
          ctx.save(); ctx.translate(lerp(-200, 1100, (lt * 0.12) % 1), 220); ctx.scale(0.7, 0.7); ell(0, 0, 160, 120, '#4C8C5A'); ell(0, 0, 120, 90, '#6DAE6A'); circle(170, -10, 50, '#7FB78A'); ctx.restore(); }
        if (kind === 'hatchet') { O.hatchet(960, 440, 1.6 * k, t); for (let i = 0; i < 3; i++) O.hatchet(300 + i * 600, 180 + (i % 2) * 520, 0.45, t + i); }
        if (kind === 'glow') { ctx.globalAlpha = 0.5; O.jelly(600, 380, 0.5, t); O.jelly(1400, 500, 0.4, t + 2, '#B8FF9E'); ctx.globalAlpha = 1; }
        if (kind === 'jelly') O.jelly(960, 380, 1.4 * k, t);
        if (kind === 'angler') { O.angler(900, 470, 1.2 * k, t); const fx = lerp(1700, 1250, eo(seg(lt, 0.8, 2.6))); if (!/THEIR/.test(label) && lt < 2.9) O.fish(fx, 300, 0.4, '#E9A0B0', -1, t); }
        if (kind === 'shrimp') O.shrimp(900, 470, 1.4 * k, t, clamp((lt - 1) / 1.5));
        if (kind === 'snail') { O.snail(960, 440, 1.3 * k, t); }
        if (kind === 'amphi') { O.oozeFloor(760, t); const big = /CM/.test(label); for (let i = 0; i < (big ? 1 : 9); i++) O.amphi(big ? 960 : 260 + rnd(i) * 1400 + Math.sin(t + i) * 30, big ? 480 : 560 + rnd(i + 2) * 240, big ? 1.6 * k : 0.5, t + i); if (big) { line([[640, 720], [1280, 720]], C.yellow, 8); line([[640, 700], [640, 740]], C.yellow, 8); line([[1280, 700], [1280, 740]], C.yellow, 8); } }
        if (kind === 'xeno') { O.oozeFloor(700, t); O.xeno(960, 560, 1.3 * k, t); }
        if (kind === 'fish2') { O.fish(800, 450, 2.2 * k, '#6E5A7A', 1, t); ctx.save(); ctx.translate(800, 450); ctx.globalAlpha = 0.9; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.ellipse(-20, 20, 90, 40, 0, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); K.redX(780, 470, 0.25, pop(lt, 0.9)); K.pill('SWIM BLADDER', 1400, 300, 40, C.yellow, C.ink, pop(lt, 0.6)); }
        if (label) K.pill(label, 1480, 790, 52, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.1, 'bubbles', { gain: 0.25, dur: 1.5 }); cue(st + 0.4, 'pop', { gain: 0.4 }); if (kind === 'shrimp') cue(st + 1, 'whoosh', { gain: 0.3 }); },
    };
  },
  light([label]) {
    const B = [['#E54B4B', 15, 'RED'], ['#F39A3A', 40, 'ORANGE'], ['#F5D547', 90, 'YELLOW'], ['#5CC46A', 150, 'GREEN'], ['#3F8CF0', 400, 'BLUE']];
    const yk = (mm) => lerp(160, 880, mm / 420);
    return {
      cam: [960, 470],
      draw(lt, d, t) {
        O.water(250, t, 0.2);
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 440);
        circle(960, 30, 80, C.yellow);
        B.forEach(([col, mm, n], i) => {
          const x = 560 + i * 200, k = eo(seg(lt, 0.2 + i * 0.15, 1.2 + i * 0.15)), y = lerp(160, yk(mm), k);
          ctx.globalAlpha = 0.9; rr(x - 40, 160, 80, y - 160, 40); ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
          ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = C.white; ctx.fillText(n, x, Math.min(y + 40, 900));
        });
        for (const mm of [0, 100, 200, 300, 400]) { ctx.font = '900 32px Inter'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.white; ctx.fillText(mm + ' M', 420, yk(mm)); line([[440, yk(mm)], [470, yk(mm)]], C.white, 5); }
        if (label) K.pill(label, 1580, 600, 50, C.yellow, C.ink, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.5 }); },
    };
  },
  migr([label]) {
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        O.water(600, t, 0.1); ctx.fillStyle = '#0B1630'; ctx.fillRect(-300, -300, W + 600, 380);
        circle(1650, -10, 60, '#F6F0D8'); for (let i = 0; i < 20; i++) circle(rnd(i) * W, rnd(i + 3) * 60 - 30, 3, C.white);
        for (let i = 0; i < 60; i++) { const ph = clamp((lt * 0.35 + rnd(i) * 0.5)); const y = lerp(820 - rnd(i + 2) * 120, 160 + rnd(i + 7) * 150, eio(clamp(ph * 1.3))); O.fish(100 + rnd(i + 4) * 1720, y, 0.18, i % 3 ? '#B8C7D6' : '#E9A0B0', rnd(i) > 0.5 ? 1 : -1, t + i); }
        K.arrow(160, 480, 300, -Math.PI / 2, pop(lt, 0.3));
        if (label) K.pill(label, 1500, 790, 50, C.yellow, C.ink, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.2, 'whoosh', { gain: 0.3 }); cue(st + 0.45, 'pop', { gain: 0.4 }); },
    };
  },
  sonar([label]) {
    const ani = /ANIMALS/.test(label);
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        O.water(500, t, 0.1); ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 400);
        ctx.fillStyle = '#5A6475'; ctx.beginPath(); ctx.moveTo(500, 60); ctx.lineTo(1100, 60); ctx.lineTo(1040, 110); ctx.lineTo(560, 110); ctx.closePath(); ctx.fill(); ctx.fillRect(700, 0, 200, 60); ctx.fillRect(760, -60, 30, 70);
        for (let i = 0; i < 4; i++) { const ph = (lt * 0.6 + i / 4) % 1, r = 60 + ph * 420; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(800, 110, r, 0.3, Math.PI - 0.3); ctx.lineWidth = 6; ctx.strokeStyle = C.cyan; ctx.stroke(); } ctx.globalAlpha = 1;
        const ly = 470 + Math.sin(lt * 0.8) * 30;
        for (let i = 0; i < 90; i++) circle(rnd(i) * W, ly + (rnd(i + 4) - 0.5) * 60, 5, ani ? '#DDF4FF' : C.yellow);
        ctx.fillStyle = O.O.rock; ctx.fillRect(-300, 860, W + 600, 400);
        if (!ani) { ctx.setLineDash([20, 14]); line([[0, ly], [W, ly]], C.yellow, 5); ctx.setLineDash([]); K.pill('"SEAFLOOR"?', 1500, ly - 90, 42, C.yellow, C.ink, pop(lt, 0.6)); }
        else { const k = pop(lt, 0.3, 0.35); ctx.save(); ctx.translate(1350, 470); ctx.scale(k, k); circle(0, 0, 230, '#14467E'); ctx.lineWidth = 10; ctx.strokeStyle = C.cyan; ctx.beginPath(); ctx.arc(0, 0, 230, 0, TAU); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 225, 0, TAU); ctx.clip(); for (let i = 0; i < 9; i++) O.fish(-150 + (i % 3) * 140, -110 + Math.floor(i / 3) * 110, 0.42, i % 2 ? '#B8C7D6' : '#E9A0B0', 1, t + i); ctx.restore(); ctx.restore(); }
        K.pill('SONAR', 1180, 40, 36, C.ink, C.white, pop(lt, 0.1));
        if (label) K.pill(label, 520, 790, 50, C.yellow, C.ink, pop(lt, 0.45));
      },
      cues(st, d) { for (let k = 0.2; k < Math.min(d, 4); k += 1.6) cue(st + k, 'sparkle', { gain: 0.2, dur: 0.5 }); cue(st + 0.5, 'pop', { gain: 0.4 }); },
    };
  },
  cold([big, label]) {
    return {
      cam: [960, 430],
      draw(lt, d, t) {
        O.water(3000, t, 0.2); O.glowDots(t, 10, 9);
        R.thermometer(600, 440, 1.1, lerp(0.9, 0.18, eo(seg(lt, 0.1, 1.3))), C.cyan);
        bigText(big, 1250, 380, 210, C.white, -0.03, pop(lt, 0.6, 0.3));
        if (label) K.pill(label, 1250, 620, 56, C.yellow, C.ink, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1 }); cue(st + 0.65, 'thud', { gain: 0.5 }); },
    };
  },
  snow([label]) {
    return {
      cam: [960, 470],
      draw(lt, d, t) {
        O.water(4500, t, 0); O.oozeFloor(800, t);
        for (let i = 0; i < 80; i++) { const y = ((rnd(i) * 900 + t * 25 * (0.5 + rnd(i + 1))) % 900) - 50; ctx.globalAlpha = 0.85; ell(rnd(i + 2) * W + Math.sin(t + i) * 20, y, 4 + rnd(i + 3) * 6, 3 + rnd(i) * 4, '#E8EEF2', rnd(i) * 3); }
        ctx.globalAlpha = 1;
        if (/WEEKS/.test(label)) K.calendar(1450, 400, 0.6, '14+', 'DAYS');
        else { O.amphi(500, 760, 0.35, t); O.xeno(1400, 800, 0.3, t); }
        if (label) K.pill(label, 700, 120, 52, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st, d) { cue(st + 0.35, 'pop', { gain: 0.4 }); cue(st + 0.1, 'sparkle', { gain: 0.2, dur: 1.5 }); },
    };
  },
  press([mode, label]) {
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        if (mode === 'cup') {
          Q.cream(); O.foamCup(700, 460, 1 * pop(lt, 0.05, 0.3));
          if (/SENT/.test(label)) { const y = lerp(460, 1400, eio(seg(lt, 0.8, 2.6))); ctx.fillStyle = O.O.sea1; ctx.fillRect(-300, 700, W + 600, 700); O.foamCup(1300, y - 200, 0.5); K.arrow(1300, 300, 200, Math.PI / 2, pop(lt, 0.4)); }
          else { ctx.font = '900 70px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText('BEFORE', 700, 120); }
        }
        if (mode === 'cup2') {
          Q.cream(); O.foamCup(560, 470, 1); const k = lerp(1, 0.42, eio(seg(lt, 0.3, 1.6))); O.foamCup(1350, 470 + (1 - k) * 230, k);
          ctx.font = '900 60px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText('BEFORE', 560, 120); ctx.fillText('AFTER', 1350, 120);
          for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; K.arrow(1350 + Math.cos(a) * 260, 520 + Math.sin(a) * 240, 110, a + Math.PI, clamp((lt - 0.2) * 3) * (1 - clamp((lt - 1.8) * 2))); }
        }
        if (mode === 'square') {
          O.water(9000, t, 0.1);
          const drop = eob(seg(lt, 0.3, 0.9));
          rr(860, 640, 200, 200, 10); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
          ctx.font = '900 30px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText('1 SQ INCH', 960, 745);
          ctx.save(); ctx.translate(960, lerp(-300, 400, drop)); ctx.fillStyle = '#7F8796';
          ell(0, 0, 260, 170, '#7F8796'); circle(240, -80, 110, '#7F8796'); rr(-200, 100, 70, 160, 30); ctx.fill(); rr(110, 100, 70, 160, 30); ctx.fill();
          ctx.beginPath(); ctx.moveTo(320, -40); ctx.quadraticCurveTo(400, 80, 360, 180); ctx.lineWidth = 34; ctx.strokeStyle = '#7F8796'; ctx.lineCap = 'round'; ctx.stroke(); circle(260, -110, 14, C.ink);
          ctx.restore();
          if (lt > 0.9) K.burst(960, 640, 3, clamp((lt - 0.9) * 3) * (1 - clamp((lt - 1.6) * 2)));
          bigText('8 TONS', 1450, 420, 140, C.yellow, -0.03, pop(lt, 1, 0.3));
        }
        if (mode === 'body') {
          K.xray(t); K.man({ x: 760, y: 440, s: 0.62, xray: true, eyes: 'n', mouth: 'flat', brow: 0.4 });
          R.lungs(760, 440 - 60 * 0.62, 0.5, 0.4, t);
          const spots = [[760, 340 * 0.62 - 0 + 230, 'LUNGS'], [790, 440 - 400 * 0.62, 'SINUSES'], [850, 440 - 350 * 0.62, 'EARS']];
          spots.forEach(([x, y, n], i) => { const k = pop(lt, 0.4 + i * 0.4, 0.3); if (k <= 0) return; ctx.globalAlpha = clamp(k); ctx.beginPath(); ctx.arc(x, y, 60, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.globalAlpha = 1; line([[x + 60, y], [1180, 260 + i * 150]], C.yellow, 5); K.pill(n, 1330, 260 + i * 150, 42, C.yellow, C.ink, k); });
        }
        if (label) K.pill(label, mode === 'body' ? 1330 : 1500, mode === 'square' ? 620 : 790, 52, mode === 'body' ? C.white : C.ink, mode === 'body' ? C.ink : C.white, pop(lt, mode === 'body' ? 1.8 : 0.4));
      },
      cues(st) { cue(st + 0.3, 'slide', { gain: 0.3, dur: 1 }); if (mode === 'square') cue(st + 0.9, 'slam', { gain: 0.6 }); else cue(st + 0.45, 'pop', { gain: 0.4 }); },
    };
  },
  map([label]) {
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        fillAll('#1F6AA8'); ctx.globalAlpha = 0.08; ctx.strokeStyle = C.white; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 120) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); } for (let y = 0; y <= H; y += 120) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); } ctx.globalAlpha = 1;
        // trench crescent: arc
        const k = eo(seg(lt, 0.2, 1.8));
        ctx.beginPath(); ctx.arc(560, 470, 520, -0.95, -0.95 + 1.9 * k); ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.strokeStyle = '#06173A'; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1;
        // island arc
        for (let i = 0; i < 9; i++) { const a = -0.8 + i * 0.2; ell(560 + Math.cos(a) * 400, 470 + Math.sin(a) * 400, 18 + rnd(i) * 10, 12, O.O.sand); }
        const ga = 0.75; circle(560 + Math.cos(ga) * 400, 470 + Math.sin(ga) * 400, 20, '#6DAE6A'); K.pill('GUAM', 560 + Math.cos(ga) * 400 - 150, 470 + Math.sin(ga) * 400 + 20, 34, C.white, C.ink, pop(lt, 0.8));
        const cd = 0.62; circle(560 + Math.cos(cd) * 520, 470 + Math.sin(cd) * 520, 16 + 4 * Math.sin(lt * 6), C.red); K.pill('CHALLENGER DEEP', 560 + Math.cos(cd) * 520 + 280, 470 + Math.sin(cd) * 520 + 30, 34, C.red, C.white, pop(lt, 1.6));
        K.pill('PACIFIC OCEAN', 1500, 200, 40, C.white, C.ink, pop(lt, 0.3));
        if (label) K.pill(label, 1450, 700, 52, C.yellow, C.ink, pop(lt, 1));
      },
      cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.5 }); cue(st + 1.6, 'pop', { gain: 0.4 }); },
    };
  },
  plates([label]) {
    return {
      cam: [960, 470],
      draw(lt, d, t) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 500);
        ctx.fillStyle = '#E2733A'; ctx.fillRect(-300, 200, W + 600, H + 300);
        ctx.fillStyle = O.O.sea1; ctx.fillRect(-300, 200, W + 600, 140);
        const s = (lt * 12) % 60;
        // Pacific plate sliding left and down under the other plate
        ctx.fillStyle = '#5A4A6A'; ctx.beginPath(); ctx.moveTo(W + 300, 340); ctx.lineTo(960, 340); ctx.quadraticCurveTo(760, 360, 500, 760); ctx.lineTo(380, 700); ctx.quadraticCurveTo(700, 300, 960, 440); ctx.lineTo(W + 300, 440); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 6; i++) line([[1100 + i * 140 - s, 350], [1100 + i * 140 - s, 430]], '#7A6A8A', 6);
        ctx.fillStyle = '#7B5A3A'; ctx.beginPath(); ctx.moveTo(-300, 300); ctx.lineTo(880, 300); ctx.quadraticCurveTo(860, 360, 780, 420); ctx.lineTo(-300, 470); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(300, 300); ctx.lineTo(380, 190); ctx.lineTo(460, 300); ctx.closePath(); ctx.fillStyle = '#7B5A3A'; ctx.fill();
        K.arrow(1500, 290, 260, Math.PI, pop(lt, 0.4)); K.arrow(620, 620, 220, 2.2, pop(lt, 0.8));
        K.pill('PACIFIC PLATE', 1450, 520, 40, C.white, C.ink, pop(lt, 0.3)); K.pill('MARIANA PLATE', 380, 560, 40, C.white, C.ink, pop(lt, 0.5)); K.pill('TRENCH', 920, 150, 40, C.yellow, C.ink, pop(lt, 0.9));
        line([[920, 190], [905, 320]], C.yellow, 6);
        K.pill('MANTLE', 1300, 760, 40, C.ink, C.white, pop(lt, 1.1));
        if (label) K.pill(label, 960, 60, 50, C.ink, C.white, pop(lt, 0.2));
      },
      cues(st, d) { cue(st + 0.3, 'slide', { gain: 0.35, dur: Math.min(d, 3) }); cue(st + 0.9, 'pop', { gain: 0.4 }); },
    };
  },
  mol([label]) {
    return {
      cam: [960, 450], zoom: 0.08,
      draw(lt, d, t) {
        K.xray(t);
        ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = 200 + 40 * Math.sin(a * 4 + 1) + 20 * Math.sin(a * 7); i ? ctx.lineTo(760 + Math.cos(a) * r, 450 + Math.sin(a) * r) : ctx.moveTo(760 + Math.cos(a) * r, 450 + Math.sin(a) * r); }
        ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.pinkDark; ctx.stroke();
        bigText('PROTEIN', 760, 450, 60, C.white);
        const n = Math.round(lerp(4, 14, clamp(lt / 3)));
        for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + lt * 0.2, r = 300 + Math.sin(lt * 2 + i) * 10; const on = i < n; ctx.globalAlpha = on ? 1 : 0.15; circle(760 + Math.cos(a) * r, 450 + Math.sin(a) * r, 28, C.cyan); circle(760 + Math.cos(a) * r + 22, 450 + Math.sin(a) * r - 18, 14, C.red); } ctx.globalAlpha = 1;
        K.pill('TMAO', 1430, 330, 70, C.cyan, C.navy, pop(lt, 0.3));
        K.pill('~8,200-8,400 M LIMIT', 1430, 560, 42, C.yellow, C.ink, pop(lt, 1.2));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + 1.2, 'thud', { gain: 0.4 }); },
    };
  },
  wreck([label]) {
    return {
      cam: [960, 470], zoom: 0.08,
      draw(lt, d, t) {
        O.water(3800, t, 0.2); O.oozeFloor(760, t); O.wreck(900, 680, 1, t);
        O.bubble(1600, lerp(-200, 300, eo(seg(lt, 0, 2))), 0.5, t, { lamp: true, mouth: 'o', eyes: 'wide', brow: 0.8 });
        O.gauge(3800, lerp(0.95, 1, eo(seg(lt, 0, 1))));
        if (label) K.pill(label, 700, 220, 52, C.yellow, C.ink, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.4, 'pop', { gain: 0.4 }); },
    };
  },
  bathy([mode, label]) {
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        const bot = mode === 'cloud';
        O.water(bot ? 10900 : 6000, t, mode === 'down' ? 1 : 0.2);
        if (bot) O.oozeFloor(820, t);
        const sh = mode === 'crack' ? Math.sin(lt * 70) * 12 * Math.max(0, 1 - (lt - 0.4) * 1.5) * (lt > 0.4 ? 1 : 0) : 0;
        if (mode === 'cameron') { O.challenger(960, 420 + Math.sin(lt) * 10, 0.95, t); }
        else O.trieste(900 + sh, bot ? 480 : 380 + Math.sin(lt) * 10, 0.95, t);
        if (mode === 'crack' && lt > 0.4) { K.burst(1000, 580, 3, clamp((lt - 0.4) * 3) * (1 - clamp((lt - 1.4) * 2))); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(960, 560); ctx.lineTo(985, 600); ctx.lineTo(970, 620); ctx.moveTo(985, 600); ctx.lineTo(1010, 610); ctx.stroke(); }
        if (bot) for (let i = 0; i < 18; i++) { const k = clamp((lt - 0.2) / 2); ctx.globalAlpha = 0.6 * k; circle(900 + (rnd(i) - 0.5) * 1400 * k, 800 - rnd(i + 3) * 360 * k, 60 + rnd(i + 5) * 90, O.O.oozeDark); } ctx.globalAlpha = 1;
        if (bot) K.stopwatch(1600, 330, 0.5, lt * 2.2);
        if (label) K.pill(label, mode === 'cameron' ? 1450 : 1500, mode === 'cloud' ? 600 : 790, 52, C.yellow, C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.4 }); if (mode === 'crack') cue(st + 0.4, 'slam', { gain: 0.7 }); },
    };
  },
  bag([label]) {
    const q = label === '?';
    return {
      cam: [960, 470], zoom: 0.1,
      draw(lt, d, t) {
        O.water(10900, t, 0.05); O.oozeFloor(760, t);
        for (let i = 0; i < 3; i++) O.amphi(400 + i * 520 + Math.sin(t + i) * 20, 840 + (i % 2) * 40, 0.3, t + i);
        // spotlight
        const g = ctx.createRadialGradient(960, 560, 50, 960, 560, 650); g.addColorStop(0, 'rgba(255,246,200,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
        if (q) { ctx.globalAlpha = 0.35; O.plasticBag(960, 600, 1.1, t); ctx.globalAlpha = 1; bigText('?', 960, 380, 260, C.yellow, 0, pop(lt, 0.4, 0.3)); }
        else O.plasticBag(960, 600, 1.2 * pop(lt, 0.05, 0.4), t);
        if (!q) O.gauge(10900, 1);
        if (label && !q) K.pill(label, 1500, 300, 52, C.yellow, C.ink, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.4, q ? 'thud' : 'pop', { gain: 0.5 }); },
    };
  },
  chap([n, title, sub]) {
    return {
      cam: [960, 470], zoom: 0.05,
      draw(lt, d, t) {
        O.water([0, 30, 100, 600, 2500, 5000, 8000, 10935][+n], t, 0.6);
        K.pill('CHAPTER ' + n, 960, 250, 46, C.cyan, C.navy, pop(lt, 0.05));
        bigText(title, 960, 440, 150, C.white, 0, pop(lt, 0.2, 0.3));
        K.pill(sub, 960, 640, 52, C.yellow, C.ink, pop(lt, 0.45));
        for (let i = 0; i < 7; i++) circle(960 + (i - 3) * 46, 770, i + 1 === +n ? 14 : 9, i + 1 <= +n ? C.cyan : '#2B3D5A');
      },
      cues(st) { cue(st + 0.2, 'zip', { gain: 0.4 }); cue(st + 0.48, 'pop', { gain: 0.4 }); },
    };
  },
  subscribe() {
    return {
      cam: [960, 450], zoom: 0.05,
      draw(lt, d, t) {
        O.water(800, t, 0.4);
        bigText('ALPHALOGICS', 960, 300, 150, C.cyan, 0, pop(lt, 0.1, 0.3));
        const k = pop(lt, 0.5, 0.3) * (1 + 0.04 * Math.sin(lt * 6));
        if (k > 0) { ctx.save(); ctx.translate(960, 560); ctx.scale(k, k); rr(-330, -80, 660, 160, 80); ctx.fillStyle = C.red; ctx.fill();
          ctx.font = '900 80px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SUBSCRIBE', 0, 4); ctx.restore(); }
        K.pill('A NEW WHAT-IF EVERY DAY', 960, 760, 48, C.yellow, C.ink, pop(lt, 0.9));
        O.bubble(260, 620, 0.4, t);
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
