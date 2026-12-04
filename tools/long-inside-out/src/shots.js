// WHAT COFFEE REALLY DOES TO YOUR BODY: landscape long-form. Shots are generated from script.json "shot" specs:
// one shot per line, and long lines (> 5.6 s) split into two shots at a word near the middle (new camera framing).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, line, circle, ell, rr, fillAll } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import * as K from './core/kit.js';
import * as Q from './core/kit2.js';

const MAN = { x: 760, y: 430, s: 0.62 };
const pop = (lt, a, d = 0.22) => (lt < a ? 0 : eob(seg(lt, a, a + d)));
let cue;

const TPL = {
  man([expr, label]) {
    return {
      cam: [MAN.x + 150, 380],
      draw(lt, d, t) {
        Q.roomL();
        let arm = K.ARM.down, armL = K.ARM.down, eyes = 'n', mouth = 'smile', brow = 0, finger = null, smirk = false, frown = false, shake = 0, sh = 0;
        let hold = (x, y) => Q.cup(x + 30, y - 40, 0.62, t);
        if (expr === 'sip') { const k = eio(seg(lt, 0.2, 0.8)) * (1 - eio(seg(lt, d - 1.2, d - 0.4))); arm = K.armPose(K.ARM.down, { e: [230, -60], h: [80, -250] }, k); eyes = k > 0.7 ? 'closed' : 'n'; mouth = k > 0.7 ? 'flat' : 'smile'; hold = (x, y) => Q.cup(x + 30, y - 40, 0.62, t, -0.35 * k); }
        if (expr === 'wide') { eyes = 'wide'; mouth = 'grin'; brow = 1; sh = 1; }
        if (expr === 'tired') { eyes = 'closed'; mouth = 'flat'; frown = true; }
        if (expr === 'yawn') { eyes = 'closed'; mouth = 'o'; armL = K.armPose(K.ARM.down, K.ARM.mouth, eio(seg(lt, 0.2, 0.7))); }
        if (expr === 'grin') { mouth = 'grin'; arm = K.ARM.point; finger = 0; brow = 0.5; hold = null; }
        if (expr === 'point') { arm = K.ARM.point; finger = Math.sin(lt * 5) * 0.15; brow = 0.6; hold = null; }
        if (expr === 'smirk') { smirk = true; mouth = 'smirk'; arm = K.ARM.point; finger = Math.sin(lt * 11) * 0.35; hold = null; }
        if (expr === 'shock') { eyes = 'wide'; mouth = 'o'; brow = 1; sh = 1; shake = Math.sin(lt * 60) * 5 * Math.max(0, 1 - lt * 1.5); }
        const sway = expr === 'tired' || expr === 'yawn' ? Math.sin(lt * 1.6) * 0.03 : 0;
        ctx.save(); ctx.translate(MAN.x, MAN.y + 380); ctx.rotate(sway); ctx.translate(-MAN.x, -MAN.y - 380);
        K.man({ x: MAN.x + shake, y: MAN.y + Math.sin(lt * 2.2) * 3, s: MAN.s, arm, armL, eyes, mouth, brow, finger, smirk, frown, holding: hold });
        ctx.restore();
        if (sh) K.shockLines(MAN.x, MAN.y - 220, 110, clamp(lt * 4));
        if (expr === 'tired' || expr === 'yawn') for (let i = 0; i < 3; i++) { const ph = (lt * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - ph; bigText('Z', MAN.x + 110 + ph * 120 + i * 10, MAN.y - 300 - ph * 160, 50 + i * 14, C.white); ctx.globalAlpha = 1; }
        if (label) K.pill(label, 1440, 600, 54, C.ink, C.white, pop(lt, 0.35));
      },
      cues(st) { if (label) cue(st + 0.4, 'pop', { gain: 0.5 }); if (expr === 'shock' || expr === 'wide') cue(st + 0.1, 'boing', { gain: 0.35 }); if (expr === 'sip') cue(st + 0.8, 'gulp', { gain: 0.5 }); },
    };
  },
  xr([organ, label]) {
    return {
      cam: [900, 400], zoom: 0.08,
      draw(lt, d, t) {
        K.xray(t);
        const bx = 520, by = 440, s = 0.6, beat = Math.max(0, Math.sin(lt * 9)) ** 3;
        K.man({ x: bx, y: by, s, xray: true, eyes: organ === 'head' ? 'closed' : 'n', mouth: organ === 'tongue' ? 'o' : organ === 'head' ? 'flat' : 'smile', brow: 0.3, frown: organ === 'head', pulse: organ === 'stomach' ? Math.max(0, Math.sin(lt * 4)) * 0.6 : 0 });
        const L2 = (x, y) => [bx + x * s, by + y * s];
        let target = L2(0, 0);
        ctx.save(); ctx.translate(bx, by); ctx.scale(s, s);
        if (organ === 'heart') { K.heart(30, -110, 0.42, beat); target = L2(30, -110); }
        if (organ === 'liver') { Q.liver(-50, -30, 0.38); target = L2(-50, -30); }
        if (organ === 'gut') { ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) line([[-100, 110 + i * 34], [100, 110 + i * 34]], C.pink, 26); target = L2(0, 145); }
        if (organ === 'adrenal') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 60 - 26, 90); ctx.lineTo(sd * 60, 50); ctx.lineTo(sd * 60 + 26, 90); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.globalAlpha = 0.6 + 0.4 * beat; ctx.fill(); ctx.globalAlpha = 1; } target = L2(60, 70); }
        if (organ === 'stomach') target = L2(20, 10);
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
          if (organ === 'stomach') K.stomach(20, 0, 2.1, Math.max(0, Math.sin(lt * 4)) * 0.6);
          if (organ === 'gut') { for (let i = 0; i < 4; i++) line([[-200, -120 + i * 80], [200, -120 + i * 80]], C.pink, 56); for (let i = 0; i < 4; i++) { const x = -200 + ((lt * 160 + i * 110) % 400); Q.mol(x, -120 + i * 80, 0.45, lt + i, 'caf'); } }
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
        Q.cup(220 + Math.sin(t) * 6, 760, 0.8, t);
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
        for (let i = 0; i < 9; i++) { const ph = (lt * 0.7 + rnd(i)) % 1; circle(500 + rnd(i + 4) * 900, lerp(-40, 720, ph), 18 + rnd(i) * 10, Q.CO.coffee); }
        K.pill(label, 960, 110, 56, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st, d) { cue(st + 0.2, 'bubbles', { gain: 0.35, dur: Math.min(d, 3) }); cue(st + 0.5, 'plop', { gain: 0.4 }); },
    };
  },
  blood([label]) {
    return {
      cam: [960, 470], zoom: 0.12,
      draw(lt, d, t) { Q.vessel(t, 9); K.pill(label, 960, 110, 56, C.white, C.ink, pop(lt, 0.3)); },
      cues(st, d) { cue(st + 0.2, 'slide', { gain: 0.3, dur: Math.min(d, 2) }); },
    };
  },
  gut([label]) {
    const G = K.makeGut({ L: 360, R: 1560, r: 66, y0: 230, rows: 5 });
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        K.xray(t); G.draw();
        for (let i = 0; i < 4; i++) { const [x, y, a] = G.at((lt * 0.12 + i * 0.08) % 1); Q.mol(x, y, 0.5, a, 'caf'); }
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
    return { cam: [960, 430], draw(lt, d, t) { Q.cream(); Q.bars(a, av, b, bv, eo(seg(lt, 0.2, 1.2)), t); }, cues(st) { cue(st + 0.2, 'slide', { gain: 0.3, dur: 1 }); } };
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
        Q.bedScene(t, sleepy ? 'closed' : 'wide', Math.sin(lt * 1.3));
        if (sleepy) for (let i = 0; i < 3; i++) { const ph = (lt * 0.5 + i / 3) % 1; ctx.globalAlpha = (1 - ph) * 0.8; bigText('z', 420 + ph * 100, 420 - ph * 140, 50, C.white); ctx.globalAlpha = 1; }
        Q.cup(1640, 760, 0.7, null);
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
        Q.cup(300, 640, 1.2, t);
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
      const cam = k === 0 ? camA : [camA[0] + (i % 2 ? 160 : -160), camA[1] - 30];
      S.push({ id: `S${String(i + 1).padStart(3, '0')}${k ? 'b' : ''}`, at: s0, cam, zoom: k ? 0.16 : sh.zoom ?? 0.06, note: tpl + ' ' + args.join('|'),
        draw: (lt, dd, t) => sh.draw(lt + (s0 - st), d, t) });
      cue(s0, 'whoosh', { gain: k ? 0.25 : 0.4 });
    });
    sh.cues && sh.cues(st, d);
  }
  return { shots: S, cues: CUES };
}
