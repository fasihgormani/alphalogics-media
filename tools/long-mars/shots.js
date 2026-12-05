// MARS WITHOUT A SPACESUIT: landscape long-form. Shots are generated from script.json "shot" specs:
// one shot per line, and long lines (> 5.6 s) split into two shots at a word near the middle (new camera framing).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, line, circle, ell, rr, fillAll, TAU } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import * as K from './core/kit.js';
import * as Q from './core/kit2.js';
import * as R from './core/kit3.js';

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
  cal([big, small]) {
    return { cam: [960, 430], draw(lt) { Q.cream(); K.calendar(960, lerp(-500, 470, eob(seg(lt, 0, 0.45))), 0.95, big, small); }, cues(st) { cue(st + 0.4, 'thud', { gain: 0.5 }); } };
  },  mars([expr, label]) {
    const MX = 960, MY = 430, MS = 0.62;
    return {
      cam: [MX, 400],
      draw(lt, d, t) {
        R.marsBg(t, expr === 'hatch');
        let arm = K.ARM.down, armL = K.ARM.down, eyes = 'n', mouth = 'smile', brow = 0, finger = null, frown = false, shake = 0, sh = 0;
        if (expr === 'wide') { eyes = 'wide'; mouth = 'o'; brow = 1; sh = 1; }
        if (expr === 'tired') { eyes = 'closed'; mouth = 'flat'; frown = true; }
        if (expr === 'point') { arm = K.ARM.point; finger = Math.sin(lt * 5) * 0.15; brow = 0.6; mouth = 'grin'; }
        if (expr === 'shock') { eyes = 'wide'; mouth = 'o'; brow = 1; sh = 1; shake = Math.sin(lt * 60) * 5 * Math.max(0, 1 - lt * 1.5); }
        const sway = expr === 'tired' ? Math.sin(lt * 1.6) * 0.04 : 0;
        ctx.save(); ctx.translate(MX, MY + 380); ctx.rotate(sway); ctx.translate(-MX, -MY - 380);
        K.man({ x: MX + shake, y: MY + Math.sin(lt * 2.2) * 3, s: MS, arm, armL, eyes, mouth, brow, finger, frown });
        if (expr === 'helmet') R.helmet(MX, MY + Math.sin(lt * 2.2) * 3, MS);
        ctx.restore();
        if (sh) K.shockLines(MX, MY - 220, 110, clamp(lt * 4));
        if (expr === 'tired') { const k = clamp(lt / 3) * 0.35; const g = ctx.createRadialGradient(MX, 450, 200, MX, 450, 1100); g.addColorStop(0, 'rgba(14,26,43,0)'); g.addColorStop(1, `rgba(14,26,43,${k + 0.25})`); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
        if (label) K.pill(label, 1400, 330, 50, C.ink, C.white, pop(lt, 0.35));
      },
      cues(st) { if (label) cue(st + 0.4, 'pop', { gain: 0.5 }); if (expr === 'shock' || expr === 'wide') cue(st + 0.1, 'boing', { gain: 0.35 }); },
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
  cmp([a, av, af, b, bv, bf]) {
    return {
      cam: [960, 430],
      draw(lt, d, t) {
        Q.cream(); const p = eo(seg(lt, 0.2, 1.4));
        const bar = (label, val, frac, y, col) => {
          ctx.font = '900 54px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(label, 640, y);
          rr(680, y - 60, 1000, 120, 60); ctx.fillStyle = C.floor; ctx.fill();
          const w = Math.max(40, 1000 * frac * p); rr(680, y - 60, w, 120, 60); ctx.fillStyle = col; ctx.fill();
          ctx.font = '900 64px Inter'; ctx.textAlign = 'left';
          if (w > 300) { ctx.fillStyle = C.white; ctx.fillText(val, 720, y + 3); } else { ctx.fillStyle = col; ctx.fillText(val, 680 + w + 30, y + 3); }
        };
        if (a === 'EARTH') R.earth(130, 300, 60); else K.pill('LIMIT', 130, 300, 36, C.cyan, C.navy);
        R.marsPlanet(130, 580, 60, t);
        bar(a, av, +af, 300, C.cyan); bar(b, bv, +bf, 580, C.red);
        K.pill('AIR PRESSURE', 1180, 110, 50, C.ink, C.white, pop(lt, 0.1));
      },
      cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1 }); cue(st + 1.3, 'thud', { gain: 0.4 }); },
    };
  },
  planet([label]) {
    return {
      cam: [960, 450], zoom: 0.06,
      draw(lt, d, t) {
        R.stars(t);
        const k = pop(lt, 0.1, 0.4);
        if (/SIZE/.test(label)) { R.earth(640, 450, 300 * k); R.marsPlanet(1330, 500, 160 * pop(lt, 0.5, 0.4), t); }
        else if (/KM/.test(label)) {
          circle(-200, 450, 330, C.yellow); ctx.globalAlpha = 0.3; circle(-200, 450, 400, C.yellow); ctx.globalAlpha = 1;
          ctx.setLineDash([12, 14]); ctx.strokeStyle = '#3B5578'; ctx.lineWidth = 4;
          for (const r of [900, 1450]) { ctx.beginPath(); ctx.arc(-200, 450, r, -0.45, 0.45); ctx.stroke(); } ctx.setLineDash([]);
          R.earth(-200 + 900 * Math.cos(-0.1), 450 + 900 * Math.sin(-0.1), 60 * k);
          const a = lerp(0.2, 0.05, eo(seg(lt, 0, 2))); R.marsPlanet(-200 + 1450 * Math.cos(a), 450 + 1450 * Math.sin(a), 46 * pop(lt, 0.4), t);
        } else if (/MAGNETIC/.test(label)) {
          R.earth(560, 470, 170); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.globalAlpha = 0.7;
          for (const r of [240, 320]) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(560 + sd * r * 0.5, 470, r * 0.55, r * 0.75, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
          R.marsPlanet(1400, 470, 150, t);
          for (let i = 0; i < 6; i++) { const ph = (lt * 0.8 + i / 6) % 1, y = 260 + i * 80; line([[1900 - ph * 400, y - 20], [1960 - ph * 400, y - 20]], C.yellow, 10); }
          K.redX(1400, 470, 0.45, pop(lt, 1));
        } else R.marsPlanet(960, 470, 300 * k, t);
        if (label) K.pill(label, 960, 800, 54, C.white, C.ink, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.15, 'whoosh', { gain: 0.3 }); cue(st + 0.45, 'pop', { gain: 0.4 }); },
    };
  },
  boil([mode, label]) {
    const tmp = { room: '100°C', low: '70°C', body: '37°C' }[mode], fr = { room: 0.95, low: 0.65, body: 0.38 }[mode];
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 700, W + 600, 400);
        if (mode === 'low') { ctx.beginPath(); ctx.moveTo(1250, 700); ctx.lineTo(1560, 260); ctx.lineTo(1870, 700); ctx.closePath(); ctx.fillStyle = '#C8C2D6'; ctx.fill(); ctx.beginPath(); ctx.moveTo(1490, 360); ctx.lineTo(1560, 260); ctx.lineTo(1630, 360); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); }
        if (mode === 'body') K.man({ x: 1560, y: 330, s: 0.42, mouth: 'smile', brow: 0.3 });
        ctx.fillStyle = '#333'; rr(400, 680, 440, 40, 12); ctx.fill();
        if (mode !== 'body') for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(lt * 10 + i); ell(460 + i * 80, 670, 22, 34, i % 2 ? C.yellow : C.red); } ctx.globalAlpha = 1;
        R.beaker(620, 480, 1, clamp(lt / 1.2), t);
        R.thermometer(1050, 430, 0.8, fr * clamp(lt / 1.2), C.red);
        bigText(tmp, 1050, 120, 110, C.red, 0, pop(lt, 0.5));
        if (label) K.pill(label, 1400, 820, 48, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st, d) { cue(st + 0.3, 'bubbles', { gain: 0.35, dur: Math.min(d, 3) }); cue(st + 0.55, 'pop', { gain: 0.4 }); },
    };
  },
  lid([label]) {
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        Q.cream();
        const up = eio(seg(lt, d * 0.45, d * 0.45 + 0.8));
        R.beaker(960, 560, 1.1, up, t);
        ctx.save(); ctx.translate(960, lerp(370, -200, up)); rr(-240, -30, 480, 60, 30); ctx.fillStyle = C.ink; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
        for (let i = 0; i < 3; i++) K.arrow(-160 + i * 160, -170 + Math.sin(lt * 5 + i) * 10, 170, Math.PI / 2, 1);
        ctx.restore();
        K.pill('AIR PRESSURE', 960, lerp(60, -300, up), 46, C.ink, C.white);
        if (label) K.pill(label, 1500, 820, 48, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st, d) { cue(st + d * 0.45, 'zip', { gain: 0.4 }); },
    };
  },
  plane([label]) {
    const yk = (km) => lerp(900, 120, km / 40);
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.navy); g.addColorStop(1, C.sky); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.fillStyle = C.leaf; ctx.fillRect(-300, 900, W + 600, 400);
        line([[300, 900], [300, 110]], C.white, 8);
        for (const km of [0, 10, 20, 30, 40]) { line([[280, yk(km)], [320, yk(km)]], C.white, 6); ctx.font = '900 40px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(km + ' KM', 260, yk(km)); }
        R.plane(lerp(500, 900, (lt * 0.15) % 1), yk(11), 0.9);
        K.pill('JET ~11 KM', 1080, yk(11), 40, C.white, C.ink, pop(lt, 0.2));
        const k = eo(seg(lt, 0.6, 1.6)); ctx.setLineDash([16, 14]); line([[420, yk(11)], [420, lerp(yk(11), yk(35), k)]], C.yellow, 8); ctx.setLineDash([]);
        R.marsPlanet(760, yk(35), 50 * pop(lt, 1.4), t);
        K.pill('MARS AIR', 1000, yk(35), 46, C.yellow, C.ink, pop(lt, 1.5));
        if (label) K.pill(label, 1450, 470, 48, C.ink, C.white, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.2, 'whoosh', { gain: 0.3 }); cue(st + 1.5, 'pop', { gain: 0.4 }); },
    };
  },
  chamber([label]) {
    const leak = /LEAK|ACCIDENT/.test(label), sec = /14|SECONDS/.test(label), saved = /SAVED/.test(label), lock = /AIRLOCK/.test(label);
    return {
      cam: [960, 450], zoom: 0.07,
      draw(lt, d, t) {
        Q.navyBg(t);
        rr(260, 120, 1000, 760, 120); ctx.fillStyle = R.M.steel; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = R.M.steelDark; ctx.stroke();
        for (let i = 0; i < 8; i++) circle(330 + i * 122, 160, 12, R.M.steelDark);
        circle(760, 500, 330, R.M.steelDark); circle(760, 500, 300, saved ? '#20345A' : C.xnavy);
        ctx.save(); ctx.beginPath(); ctx.arc(760, 500, 300, 0, TAU); ctx.clip();
        const slump = sec ? clamp((lt - 1) / 1.5) : 0;
        ctx.save(); ctx.translate(760, 560); ctx.rotate(slump * 0.25); K.man({ x: 0, y: 0, s: 0.5, eyes: slump > 0.5 ? 'closed' : leak ? 'wide' : 'n', mouth: leak ? 'o' : 'flat', brow: leak ? 1 : 0 }); R.helmet(0, 0, 0.5); ctx.restore();
        if (leak) for (let i = 0; i < 6; i++) { const ph = (lt * 1.4 + i / 6) % 1; ctx.globalAlpha = 1 - ph; circle(860 + ph * 220, 520 - ph * 80 + Math.sin(i) * 30, 8 + ph * 18, C.white); } ctx.globalAlpha = 1;
        if (saved) for (let i = 0; i < 8; i++) { const ph = (lt * 0.7 + i / 8) % 1; ctx.globalAlpha = 0.8 * (1 - ph); circle(500 + rnd(i) * 520, 820 - ph * 600, 10, C.cyan); } ctx.globalAlpha = 1;
        ctx.restore();
        if (lock) { rr(1300, 260, 240, 520, 30); ctx.fillStyle = R.M.steelDark; ctx.fill(); const o = eio(seg(lt, 0.4, 1.4)); rr(1320, 280, 200, 480 * (1 - o) + 1, 20); ctx.fillStyle = R.M.steel; ctx.fill(); }
        if (sec) K.stopwatch(1560, 330, 0.55, lt * 2.2);
        if (saved) Q.checkMark(1560, 330, 0.9 * pop(lt, 0.4, 0.3));
        if (label) K.pill(label, 1520, 700, 46, C.yellow, C.ink, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.4 }); if (leak) cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.5 }); },
    };
  },
  swell([mode, label]) {
    return {
      cam: [960, 430],
      draw(lt, d, t) {
        K.xray(t);
        if (mode === 'hand') {
          const k = lerp(1, 1.7, eio(seg(lt, 0.3, 2.5)));
          ctx.save(); ctx.translate(800, 520); ctx.scale(k, k);
          rr(-110, -60, 220, 200, 70); ctx.fillStyle = C.skin; ctx.fill();
          for (let i = 0; i < 4; i++) rr(-105 + i * 55, -190 + Math.abs(i - 1.5) * 18, 46, 150, 23), ctx.fill();
          rr(90, -20, 110, 46, 23); ctx.fill(); rr(-90, 130, 180, 140, 30); ctx.fillStyle = C.shirt; ctx.fill();
          ctx.restore();
          K.pill('2X SIZE', 1400, 400, 56, C.yellow, C.ink, pop(lt, 2));
        } else {
          const k = mode === '1' ? lerp(1, 1.3, eio(seg(lt, 0.3, 2.2))) : 1 + 0.02 * Math.sin(lt * 4);
          ctx.save(); ctx.translate(760, 430); ctx.scale(k, 1 + (k - 1) * 0.3); K.man({ x: 0, y: 0, s: 0.62, eyes: 'closed', mouth: 'flat', frown: true }); ctx.restore();
          for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; K.arrow(760 + Math.cos(a) * 360 * k, 430 + Math.sin(a) * 330, 160, a, clamp(lt - 0.3)); }
          if (mode === '0') for (let i = 0; i < 10; i++) { const ph = (lt * 0.8 + rnd(i)) % 1; ctx.beginPath(); ctx.arc(660 + rnd(i + 3) * 200, 520 - ph * 300, 6 + ph * 12, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.globalAlpha = 1 - ph; ctx.stroke(); ctx.globalAlpha = 1; }
        }
        if (label) K.pill(label, 1400, 780, 54, C.white, C.ink, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.5 }); cue(st + 0.4, 'pop', { gain: 0.4 }); },
    };
  },
  thermo([big, label]) {
    const v = parseFloat(big), fr = clamp((v + 140) / 170), col = v < 0 ? C.cyan : C.red;
    return {
      cam: [960, 430],
      draw(lt, d, t) {
        R.marsBg(t); ctx.globalAlpha = 0.35; fillAll(C.navy); ctx.globalAlpha = 1;
        R.thermometer(560, 440, 1.1, lerp(0.95, fr, eo(seg(lt, 0.1, 1.3))), col);
        bigText(big, 1250, 380, 200, col === C.cyan ? C.white : C.yellow, -0.03, pop(lt, 0.6, 0.3));
        if (label) K.pill(label, 1250, 620, 56, C.ink, C.white, pop(lt, 0.4));
      },
      cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1 }); cue(st + 0.65, 'thud', { gain: 0.5 }); },
    };
  },
  sun([label]) {
    return {
      cam: [1100, 380],
      draw(lt, d, t) {
        R.marsBg(t);
        for (let i = 0; i < 7; i++) { const ph = (lt * 0.8 + i / 7) % 1; ctx.globalAlpha = 0.9; const x0 = 1620 - 80 * i, y0 = 170 + 20 * i; line([[x0, y0], [lerp(x0, 1000, ph), lerp(y0, 300 + i * 40, ph)]], C.yellow, 8); }
        ctx.globalAlpha = 1; circle(1620, 170, 80 + Math.sin(lt * 4) * 6, C.yellow);
        K.man({ x: 900, y: 430, s: 0.62, eyes: 'closed', mouth: 'flat', frown: true, arm: K.ARM.point });
        if (label) K.pill(label, 1350, 520, 54, C.ink, C.white, pop(lt, 0.35));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.4 }); cue(st + 0.2, 'sparkle', { gain: 0.3, dur: 1 }); },
    };
  },
  dust([label]) {
    return {
      cam: [960, 470], zoom: 0.08,
      draw(lt, d, t) {
        fillAll(R.M.ground);
        for (let i = 0; i < 60; i++) { const x = rnd(i) * W, y = rnd(i + 70) * H; ell(x + Math.sin(t + i) * 4, y, 14 + rnd(i + 3) * 26, 10 + rnd(i + 4) * 14, i % 3 ? R.M.groundDark : R.M.rock, rnd(i)); }
        const k = pop(lt, 0.3, 0.35); ctx.save(); ctx.translate(960, 440); ctx.scale(k, k);
        circle(0, 0, 300, C.white); ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, 300, 0, TAU); ctx.strokeStyle = C.ink; ctx.stroke();
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + lt * 0.3; ctx.save(); ctx.translate(Math.cos(a) * 160, Math.sin(a) * 140); ctx.rotate(a); rr(-34, -34, 68, 68, 8); ctx.fillStyle = i % 2 ? C.yellow : '#F6E6C8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
        bigText('ClO₄', 0, 0, 100, C.red);
        ctx.restore();
        K.warning(1500, 360, 0.6 * pop(lt, 0.8));
        if (label) K.pill(label, 960, 800, 54, C.ink, C.white, pop(lt, 0.5));
      },
      cues(st) { cue(st + 0.35, 'pop', { gain: 0.4 }); cue(st + 0.85, 'thud', { gain: 0.4 }); },
    };
  },
  diff([label]) {
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        Q.cream();
        rr(180, 200, 640, 520, 40); ctx.fillStyle = C.stomachBg; ctx.fill(); rr(1100, 200, 640, 520, 40); ctx.fillStyle = C.xnavy; ctx.fill();
        K.pill('BLOOD', 500, 140, 52, C.red, C.white); K.pill('LUNGS', 1420, 140, 52, C.xnavy, C.white);
        for (let i = 0; i < 14; i++) { const go = eio(seg(lt, 0.3 + i * 0.12, 1.3 + i * 0.12)); const x = lerp(240 + rnd(i) * 520, 1160 + rnd(i + 9) * 520, go), y = 260 + rnd(i + 3) * 400; circle(x, y, 18, C.cyan); }
        K.arrow(960, 460, 160, 0, 1);
        if (label) K.pill(label, 960, 820, 54, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.5 }); },
    };
  },
  blood([label]) {
    return {
      cam: [960, 470], zoom: 0.12,
      draw(lt, d, t) { Q.vessel(t, 0); K.pill(label, 960, 110, 56, C.white, C.ink, pop(lt, 0.3)); },
      cues(st, d) { cue(st + 0.2, 'slide', { gain: 0.3, dur: Math.min(d, 2) }); },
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
        R.marsPlanet(220, 760 + Math.sin(t) * 6, 90, t);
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
        R.marsPlanet(260, 640, 130, t);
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
