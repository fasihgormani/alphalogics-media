// WHAT HAPPENS IF YOU SWALLOW GUM: landscape long-form. Shots are generated from script.json "shot" specs:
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
        let hold = null;
        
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
        K.gum(220 + Math.sin(t) * 6, 760, 1.6, Math.sin(t * 0.7) * 0.3);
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
        K.gum(300, 640 + Math.sin(t * 2) * 10, 2.2, Math.sin(t) * 0.3);
      },
      cues(st) { cue(st + 0.5, 'pop', { gain: 0.5 }); cue(st + 0.9, 'sparkle', { gain: 0.4, dur: 1 }); },
    };
  },

  chew([expr, label]) {
    return {
      cam: [MAN.x + 150, 380],
      draw(lt, d, t) {
        Q.roomL();
        const shock = expr === 'shock';
        let mouth = Math.sin(lt * 9) > 0 ? 'chew' : 'smile', eyes = 'n', brow = 0.2, sh = 0, shake = 0;
        if (shock) { const g = lt > 0.6; mouth = g ? 'o' : 'chew'; eyes = g ? 'wide' : 'n'; brow = g ? 1 : 0.2; sh = g ? 1 : 0; shake = g ? Math.sin(lt * 60) * 5 * Math.max(0, 1 - (lt - 0.6) * 1.5) : 0; }
        K.man({ x: MAN.x + shake, y: MAN.y + Math.sin(lt * 2.2) * 3, s: MAN.s, arm: K.ARM.down, armL: K.ARM.down, eyes, mouth, brow });
        if (sh) K.shockLines(MAN.x, MAN.y - 220, 110, clamp((lt - 0.6) * 4));
        if (!shock) { const k = pop(lt, 0.2); if (k > 0) { ctx.save(); ctx.translate(1180, 640); ctx.scale(k, k); rr(-130, -60, 260, 120, 20); ctx.fillStyle = C.cyan; ctx.fill(); rr(-130, -14, 260, 28, 0); ctx.fillStyle = C.white; ctx.fill(); ctx.font = '900 40px Inter'; ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GUM', 0, 2); ctx.restore(); for (let i = 0; i < 2; i++) K.gum(1120 + i * 120, 760, 0.9 * k, 0.2 * i); } }
        else if (lt < 0.7) { const k = eio(seg(lt, 0.1, 0.6)); K.gum(lerp(MAN.x + 30, MAN.x, k), lerp(MAN.y - 175, MAN.y - 100, k), 0.5 * (1 - k * 0.5), lt * 6); }
        if (label) K.pill(label, 1440, 300, 60, C.ink, C.white, pop(lt, 0.35));
      },
      cues(st) { if (label) cue(st + 0.4, 'pop', { gain: 0.5 }); if (expr === 'shock') { cue(st + 0.55, 'gulp', { gain: 0.6 }); cue(st + 0.65, 'boing', { gain: 0.35 }); } },
    };
  },
  gumtwo([label]) {
    return {
      cam: [960, 440], zoom: 0.08,
      draw(lt, d, t) {
        Q.cream();
        const syn = label === 'SYNTHETIC POLYMERS', base = label === 'GUM BASE' || syn;
        K.gum(syn ? 520 : 960, 470, 5.2 * pop(lt, 0.05, 0.3), Math.sin(lt) * 0.05);
        if (!base) for (let i = 0; i < 14; i++) { const ph = (lt * 0.35 + rnd(i)) % 1; ctx.globalAlpha = 1 - ph; circle(960 + (rnd(i + 2) - 0.5) * 500 + Math.sin(lt * 2 + i) * 30, 470 - ph * 420, 16 + rnd(i) * 12, i % 2 ? C.yellow : C.pink); ctx.globalAlpha = 1; }
        if (!base) { K.pill('FLAVOR + SWEETENER', 560, 200, 44, C.yellow, C.ink, pop(lt, 0.6)); K.pill('GUM BASE', 1380, 760, 44, C.ink, C.white, pop(lt, 0.9)); }
        if (syn) { const n = 9; for (let i = 0; i < n; i++) { const x = 900 + i * 100, y = 470 + Math.sin(i * 1.1 + lt * 2) * 60; if (i) line([[x - 100, 470 + Math.sin((i - 1) * 1.1 + lt * 2) * 60], [x, y]], C.ink, 12); } for (let i = 0; i < n; i++) circle(900 + i * 100, 470 + Math.sin(i * 1.1 + lt * 2) * 60, 30 * pop(lt, 0.3 + i * 0.07), i % 2 ? C.cyan : C.navy); }
        K.pill(label, 960, 110, 56, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + 0.4, 'sparkle', { gain: 0.3, dur: 0.8 }); },
    };
  },
  tree([label]) {
    return {
      cam: [900, 430],
      draw(lt, d, t) {
        Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 880, W + 600, 400);
        rr(600, 300, 140, 600, 30); ctx.fillStyle = C.pot; ctx.fill();
        for (let i = 0; i < 7; i++) circle(670 + Math.cos(i) * 240 * (i % 2 ? 1 : 0.6), 250 + Math.sin(i * 2) * 90, 170, i % 2 ? C.leaf : '#4E9A5C');
        for (let i = 0; i < 4; i++) line([[610, 520 + i * 60], [730, 470 + i * 60]], '#A55E3A', 12);
        const ph = (lt * 0.8) % 1; ell(630, 720 + ph * 110, 16, 22, C.white); ell(632, 720, 14, 26, C.white);
        rr(560, 840, 140, 50, 10); ctx.fillStyle = C.white; ctx.fill();
        K.gum(1260, 560, 3 * pop(lt, 0.6, 0.3), -0.2);
        K.pill(label, 1300, 200, 56, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + 0.6, 'plop', { gain: 0.4 }); },
    };
  },
  squeeze([label]) {
    return {
      cam: [960, 470], zoom: 0.08,
      draw(lt, d, t) {
        Q.navyBg(t);
        const gx = lerp(200, 1720, eio(seg(lt, 0.2, Math.max(1.5, d - 0.3))));
        for (let x = 100; x <= 1820; x += 12) { const dd = gx - 150 - x, sq = Math.exp(-(dd * dd) / 9000) * 0.6; const h = 170 * (1 - sq); rr(x, 470 - h, 14, h * 2, 0); ctx.fillStyle = C.pink; ctx.fill(); }
        for (let x = 100; x <= 1820; x += 12) { const dd = gx - 150 - x, sq = Math.exp(-(dd * dd) / 9000) * 0.6; const h = 170 * (1 - sq); ctx.fillStyle = C.pinkDark; ctx.fillRect(x, 470 - h - 14, 14, 14); ctx.fillRect(x, 470 + h, 14, 14); }
        K.gum(gx, 470, 2.4, lt * 2);
        K.arrow(gx - 330, 470, 160, 0, 0.8);
        K.pill(label, 960, 120, 56, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st, d) { cue(st + 0.2, 'slide', { gain: 0.35, dur: Math.min(d, 2) }); },
    };
  },
  pylorus([label]) {
    return {
      cam: [900, 470], zoom: 0.1,
      draw(lt, d, t) {
        K.xray(t); K.stomach(860, 470, 3.4, Math.max(0, Math.sin(lt * 3)) * 0.4);
        for (let i = 0; i < 10; i++) { const ph = (lt * 0.5 + rnd(i)) % 1; circle(lerp(900, 1500, ph), lerp(520, 700, ph) + Math.sin(ph * 9 + i) * 10, 12, C.yellow); }
        K.gum(700 + Math.sin(lt * 2) * 30, 560, 1.6, Math.sin(lt) * 0.4);
        if (lt > 1) K.redX(1200, 560, 0.4, clamp((lt - 1) * 3));
        K.pill(label, 960, 110, 56, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st) { cue(st + 1.0, 'slam', { gain: 0.35 }); },
    };
  },
  sweep([label]) {
    const G = K.makeGut({ L: 360, R: 1560, r: 66, y0: 260, rows: 5 });
    return {
      cam: [960, 450],
      draw(lt, d, t) {
        K.xray(t); G.draw();
        const u = clamp(lt / Math.max(d, 1)) * 0.95;
        for (let k = 0; k < 10; k++) { const [x, y] = G.at(Math.max(0, u - k * 0.006)); ctx.globalAlpha = 0.5 * (1 - k / 10); circle(x, y, 60, C.yellow); } ctx.globalAlpha = 1;
        const [gx, gy, ga] = G.at(Math.min(1, u + 0.012)); K.gum(gx, gy, 0.9, ga);
        K.pill(label, 960, 90, 54, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st, d) { cue(st + 0.2, 'whoosh', { gain: 0.4 }); cue(st + 0.3, 'slide', { gain: 0.35, dur: Math.min(d, 2.5) }); },
    };
  },
  villi([label]) {
    return {
      cam: [960, 470], zoom: 0.08,
      draw(lt, d, t) {
        fillAll(C.stomachBg);
        for (let i = 0; i < 16; i++) { const x = 80 + i * 118, sw = Math.sin(lt * 2 + i) * 14; ctx.beginPath(); ctx.moveTo(x - 40, 1080); ctx.lineTo(x - 36, 760); ctx.quadraticCurveTo(x + sw, 640, x + 36, 760); ctx.lineTo(x + 40, 1080); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.pinkDark; ctx.stroke(); line([[x, 1080], [x + sw * 0.5, 720]], C.red, 6); }
        for (let i = 0; i < 12; i++) { const ph = (lt * 0.5 + rnd(i)) % 1; circle(80 + rnd(i + 1) * 1800, lerp(300, 760, ph), 12, C.yellow); }
        const gx = lerp(-150, 2050, clamp(lt / Math.max(d, 1))); K.gum(gx, 430, 2.6, gx * 0.004);
        if (label === 'NOTHING TO ABSORB' && lt > 0.8) K.redX(gx, 430, 0.5, 1);
        K.pill(label, 960, 110, 56, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.5 }); },
    };
  },
  colon([label]) {
    return {
      cam: [960, 480], zoom: 0.08,
      draw(lt, d, t) {
        K.xray(t);
        const P = [[640, 900], [560, 820], [560, 300], [640, 220], [1280, 220], [1360, 300], [1360, 760], [1180, 880], [1000, 900]];
        const path = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (const q of P) ctx.lineTo(q[0], q[1]); };
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        path(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 150; ctx.stroke(); path(); ctx.strokeStyle = C.pink; ctx.lineWidth = 128; ctx.stroke();
        for (let i = 1; i < P.length - 1; i++) circle(P[i][0], P[i][1], 30, C.pinkLight);
        const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
        const dd = clamp(lt / Math.max(d, 1)) * cum[cum.length - 1]; let j = 1; while (j < P.length - 1 && cum[j] < dd) j++;
        const k = (dd - cum[j - 1]) / (cum[j] - cum[j - 1]); const gx = lerp(P[j - 1][0], P[j][0], k), gy = lerp(P[j - 1][1], P[j][1], k);
        K.gum(gx, gy, 1.3, lt);
        for (let i = 0; i < 8; i++) { const ph = (lt * 0.6 + rnd(i)) % 1, a = rnd(i + 5) * 6.28; ctx.globalAlpha = 1 - ph; ell(960 + Math.cos(a) * (300 + ph * 400), 560 + Math.sin(a) * (200 + ph * 300), 12, 18, C.cyan); ctx.globalAlpha = 1; }
        K.pill(label, 960, 90, 54, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st, d) { cue(st + 0.2, 'slide', { gain: 0.3, dur: Math.min(d, 2) }); cue(st + 0.35, 'pop', { gain: 0.4 }); },
    };
  },
  germs([label]) {
    return {
      cam: [960, 470], zoom: 0.1,
      draw(lt, d, t) {
        fillAll(C.stomachBg);
        K.gum(960, 500, 3, Math.sin(lt) * 0.2);
        const cols = [C.cyan, C.yellow, C.leaf, C.pinkLight];
        for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28 + lt * (0.3 + rnd(i + 2) * 0.4) * (i % 2 ? 1 : -1), r = 260 + rnd(i + 7) * 520 + Math.sin(lt * 3 + i) * 20 - (i < 6 ? Math.abs(Math.sin(lt * 2 + i)) * 120 : 0);
          ctx.save(); ctx.translate(960 + Math.cos(a) * r * 1.3, 500 + Math.sin(a) * r * 0.75); ctx.rotate(a + Math.sin(lt * 4 + i)); rr(-36, -16, 72, 32, 16); ctx.fillStyle = cols[i % 4]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); circle(-10, -2, 4, C.ink); circle(10, -2, 4, C.ink); ctx.restore(); }
        K.pill(label, 960, 110, 56, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + 0.2, 'bubbles', { gain: 0.25, dur: 1.5 }); },
    };
  },
  bezoar([label]) {
    return {
      cam: [900, 470], zoom: 0.1,
      draw(lt, d, t) {
        K.xray(t); K.stomach(880, 470, 3.4, 0.2);
        const one = label === 'ONE PIECE = FINE', coins = label === 'COINS STUCK INSIDE', n = one ? 1 : label === '5-7 A DAY' ? 7 : 14;
        for (let i = 0; i < n; i++) { const k = pop(lt, 0.1 + i * (one ? 0 : 0.12), 0.25); if (k <= 0) continue; const a = rnd(i) * 6.28, r = one ? 0 : 20 + rnd(i + 3) * 70; K.gum(840 + Math.cos(a) * r * 1.3, 560 + Math.sin(a) * r, (one ? 1.8 : 1.1) * k, a); }
        if (coins) for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4; circle(840 + Math.cos(a) * 55, 560 + Math.sin(a) * 40, 22, C.yellow); ctx.lineWidth = 4; ctx.strokeStyle = '#C9A21B'; ctx.stroke(); }
        if (one && lt > 0.6) Q.checkMark(1300, 520, 0.6 * pop(lt, 0.6, 0.3));
        if (!one && n === 14) { ctx.globalAlpha = 0.5 + 0.3 * Math.sin(lt * 5); ctx.beginPath(); ctx.arc(840, 560, 150, 0, 6.28); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.stroke(); ctx.globalAlpha = 1; }
        K.pill(label, 960, 110, 56, C.white, C.ink, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.2, 'pop', { gain: 0.4 }); cue(st + 0.6, 'plop', { gain: 0.4 }); },
    };
  },
  dog([label]) {
    return {
      cam: [900, 470],
      draw(lt, d, t) {
        Q.cream(); ctx.fillStyle = C.floor; ctx.fillRect(-300, 820, W + 600, 400);
        const x = 620, y = 600, wag = Math.sin(lt * 14) * 0.5;
        ctx.save(); ctx.translate(x + 230, y - 40); ctx.rotate(-0.8 + wag); rr(-10, -90, 22, 100, 11); ctx.fillStyle = C.pot; ctx.fill(); ctx.restore();
        ell(x, y, 250, 120, C.pot); for (const lx of [-170, -90, 90, 170]) rr(x + lx - 22, y + 60, 44, 170, 20), ctx.fill();
        ell(x - 250, y - 110, 120, 110, C.pot); ell(x - 340, y - 80, 70, 50, '#B0623C'); circle(x - 400, y - 90, 18, C.ink);
        ell(x - 190, y - 190, 40, 80, C.hair, 0.4); circle(x - 270, y - 140, 14, C.ink); circle(x - 266, y - 145, 5, C.white);
        K.gum(1300, 600, 2.4, 0.2); if (lt > 0.6) K.redX(1300, 600, 0.6, 1);
        K.warning(1300, 300, 0.5 * pop(lt, 0.3));
        K.pill(label, 960, 110, 52, C.ink, C.white, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.6, 'slam', { gain: 0.45 }); },
    };
  },
  dna([label]) {
    return {
      cam: [960, 470], zoom: 0.08,
      draw(lt, d, t) {
        Q.navyBg(t);
        ell(380, 520, 170, 120, '#4A2E1E', 0.2); for (let i = 0; i < 6; i++) ell(300 + i * 32, 450 + (i % 2) * 14, 12, 26, '#2E1C12');
        for (let i = 0; i < 26; i++) { const x = 760 + i * 44, a = i * 0.5 + lt * 2, y1 = 520 + Math.sin(a) * 160, y2 = 520 - Math.sin(a) * 160; const k = pop(lt, 0.1 + i * 0.03); if (k <= 0) continue; line([[x, y1], [x, y2]], i % 2 ? C.yellow : C.pink, 8); circle(x, y1, 16 * k, C.cyan); circle(x, y2, 16 * k, C.white); }
        K.pill(label, 960, 120, 56, C.yellow, C.ink, pop(lt, 0.3));
      },
      cues(st) { cue(st + 0.3, 'sparkle', { gain: 0.4, dur: 1 }); },
    };
  },
  bubbles([label]) {
    return {
      cam: [900, 400], zoom: 0.08,
      draw(lt, d, t) {
        K.xray(t);
        const bx = 520, by = 440, s = 0.6;
        K.man({ x: bx, y: by, s, xray: true, mouth: Math.sin(lt * 9) > 0 ? 'chew' : 'smile', pulse: 0.3 + 0.3 * Math.sin(lt * 3) });
        for (let i = 0; i < 7; i++) { const u = (lt * 0.4 + i / 7) % 1, p = K.foodAt(u); ctx.beginPath(); ctx.arc(bx + p[0] * s + Math.sin(u * 20) * 6, by + p[1] * s, 12, 0, 6.28); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.stroke(); }
        for (let i = 0; i < 6; i++) { const ph = (lt * 0.5 + rnd(i)) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(1330 + (rnd(i + 3) - 0.5) * 400, 700 - ph * 500, 30 + rnd(i) * 30, 0, 6.28); ctx.strokeStyle = C.cyan; ctx.lineWidth = 8; ctx.stroke(); ctx.globalAlpha = 1; }
        K.pill(label, 1330, 820, 54, C.ink, C.white, pop(lt, 0.4));
      },
      cues(st, d) { cue(st + 0.2, 'bubbles', { gain: 0.35, dur: Math.min(d, 2.5) }); },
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
