// WHAT HAPPENS IF YOU NEVER BLINK? : shot list (Deep Dive 3D, AlphaLogics 2026-12-11).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { makeEyeSet } from './core/eye.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
/** blink pulses: 0 open .. 1 shut, each ~0.24 s */
const blinks = (lt, times) => times.reduce((a, b) => { const x = lt - b; return x < 0 || x > 0.24 ? a : Math.max(a, Math.sin(Math.PI * x / 0.24)); }, 0);

// hand-held phone with a glowing feed (from the scroll kit, simplified)
function makePhone() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.152, 0.009), new THREE.MeshPhysicalMaterial({ color: '#1B1E24', roughness: 0.3, clearcoat: 1 })); body.castShadow = true; g.add(body);
  const cv = document.createElement('canvas'); cv.width = 360; cv.height = 740; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.145), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = 0.0047; g.add(scr);
  const glow = new THREE.PointLight('#9CC8FF', 0.15, 1.2, 2); glow.position.set(0, 0, 0.08); g.add(glow);
  const g2 = cv.getContext('2d'), COLS = ['#FF6B6B', '#4FD1E8', '#FFD43B', '#7CF29A', '#B48CFF', '#FF9F43'];
  return { group: g, glow, draw(scroll) {
    g2.fillStyle = '#000'; g2.fillRect(0, 0, 360, 740); const i0 = Math.floor(scroll), f = scroll - i0;
    for (const j of [0, 1]) { const y = -f * 740 + j * 740, c = COLS[(i0 + j) % COLS.length]; const gr = g2.createLinearGradient(0, y, 0, y + 740); gr.addColorStop(0, c); gr.addColorStop(1, '#14161C'); g2.fillStyle = gr; g2.fillRect(0, y, 360, 740);
      g2.beginPath(); g2.arc(180, y + 300, 100, 0, 7); g2.fillStyle = 'rgba(255,255,255,0.35)'; g2.fill(); g2.fillStyle = 'rgba(255,255,255,0.85)'; g2.fillRect(40, y + 560, 200, 22); g2.fillRect(40, y + 600, 140, 18); }
    tex.needsUpdate = true; } };
}
const swipes = (lt, every, start = 0.4) => { if (lt < start) return 0; const n = (lt - start) / every, i = Math.floor(n), f = (n - i) * every; return i + eio(clamp(f / 0.3)); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, MLOOK = { aperture: 0.0016, maxblur: 0.012, bloom: 0.3, bloomThreshold: 0.8, vignette: 0.5 };

  // ── the world ──
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#3E9C8F', iris: '#3F8C72' }); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const P = makePhone(); hero.arm.R.el.add(P.group); P.group.position.set(-0.005, -0.43, 0.035); P.group.rotation.set(-0.35, 0, Math.PI);
  const M = makeEyeSet(E);
  const HOLD = { shR: [38, 0, -14], elR: 95, shL: [30, 0, -10], elL: 70, head: [26, 0, 0], spine: [6, 0, 0], look: [0, 14] };
  const reset = () => { hero.pose({}); P.group.visible = false; M.set({}); };
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.55);
  const macro = (pos, look, extra = {}) => { cam.position.copy(pos); cam.lookAt(look); E.render(M.scene, cam, { ...MLOOK, focus: pos.distanceTo(V3(0, 0, 1)), ...extra }); };

  // 0 · HOOK: face close-up, wide-open stare that never closes
  add({ id: 'S01', at: 0, note: 'face close-up, push in, eyes go wide on "never"', draw(lt, d, t, blit) {
    reset(); const w = eo(seg(lt, Wd('never', 0) - 0.1, Wd('never', 0) + 0.3));
    hero.pose({ head: [-3, 4 * Math.sin(lt * 0.9), 0], lid: lerp(0, -0.4, w) + blinks(lt, [0.55]) * 1.1, look: [0, 0] });
    cam.position.copy(lerpV(V3(0.32, 1.72, 0.5), V3(0.16, 1.69, 0.05), eio(lt / d))); cam.lookAt(FACE); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
  } });
  cue(0.1, 'slide', { dur: 2.4, gain: 0.35 });

  // 1 · 15-20 blinks a minute (medium shot, orbit, counter ticks with each blink)
  { const st = cut(1), bt = [0.35, 1.25, 2.1, 2.9, 3.6], fi = Wd('fifteen', 1) - st;
    add({ id: 'S02', at: st, note: 'medium shot orbit, hero blinks, 15-20 / MIN pill on torso', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [2, -6 + Math.sin(lt * 1.5) * 4, 0], lid: blinks(lt, bt) * 1.05 - 0.05, look: [4, 0] });
      const a = lerp(0.5, 0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 1.6, 1.55, -0.6 + Math.cos(a) * 1.6); cam.lookAt(0.1, 1.45, -0.6); kitchenRender(1.6); blit();
      const n = bt.filter((b) => lt > b).length; pill(`BLINKS: ${n}`, 540, 1080, eob(seg(lt, 0.1, 0.35)), '#FFFFFF', 'rgba(12,14,20,0.8)', 60);
      pill('15–20 A MINUTE', 540, 1210, eob(seg(lt, fi, fi + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 60);
    } });
    cue(st, 'whoosh'); bt.forEach((b) => cue(st + b, 'tock', { gain: 0.35 })); cue(st + fi, 'pop', { gain: 0.5 }); }

  // 2 · every blink is a windshield wiper (macro eye, lid sweeps down and up, a fresh band follows it)
  { const st = cut(2), w0 = Wd('windshield', 2) - st, sweeps = [0.5, w0 - 0.1, w0 + 0.75];
    const lidAt = (lt) => sweeps.reduce((a, b) => { const x = (lt - b) / 0.7; return x < 0 || x > 1 ? a : Math.max(a, Math.sin(Math.PI * x)); }, 0);
    add({ id: 'S03', at: st, note: 'macro eye: lid wipes down and up like a windshield wiper', draw(lt, d, t, blit) {
      const k = lidAt(lt); M.set({ lid: k, band: lerp(0.75, -0.85, k), wet: 0.55 }, t);
      macro(lerpV(V3(0.5, 0.35, 7.2), V3(0.25, 0.15, 6.2), eio(lt / d)), V3(0, 0, 0.6)); blit();
      pill('WIPER', 540, 330, eob(seg(lt, w0, w0 + 0.3)), '#4FD1E8');
    } });
    cue(st, 'whoosh'); sweeps.forEach((s) => cue(st + s + 0.05, 'zip', { gain: 0.45 })); }

  // 3 · spreading a film of tears (closer, angled: the shimmering film, label)
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'angled macro: shimmering tear film, TEAR FILM label', draw(lt, d, t, blit) {
      const x = (lt - 0.15) / 0.7, k = x < 0 || x > 1 ? 0 : Math.sin(Math.PI * x);
      M.set({ lid: k, band: lerp(0.75, -0.85, k), wet: 0.75 + 0.15 * Math.sin(lt * 2) }, t);
      const a = lerp(-0.35, -0.15, eio(lt / d)), r = lerp(4.6, 4.0, eio(lt / d)); macro(V3(Math.sin(a) * r, 0.9, Math.cos(a) * r), V3(0, 0.05, 0.7)); blit();
      const [lx, ly] = screen(V3(0.45, -0.35, 0.86), cam); label('TEAR FILM', 700, 1180, lx, ly, eob(seg(lt, 0.9, 1.2)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'zip', { gain: 0.4 }); cue(st + 0.9, 'sparkle', { gain: 0.45 }); }

  // 4 · the cornea has no blood vessels (side view, cornea glows cyan, veins only on the white)
  { const st = cut(4), cv = Wd('cornea', 4) - st, nv = Wd('no', 4) - st;
    add({ id: 'S05', at: st, note: 'side macro: cornea dome glows cyan, veins on the white; NO BLOOD VESSELS', draw(lt, d, t, blit) {
      M.set({ lid: -0.1, wet: 0.5, red: 0.35 * seg(lt, nv, nv + 0.5), corneaGlow: eo(seg(lt, cv - 0.2, cv + 0.4)) }, t);
      const a = lerp(0.95, 0.75, eio(lt / d)), r = lerp(4.4, 3.8, eio(lt / d)); macro(V3(Math.sin(a) * r, 0.35, Math.cos(a) * r), V3(0, 0.05, 0.55)); blit();
      const [lx, ly] = screen(V3(0, 0.15, 1.06), cam); label('CORNEA', 360, 560, lx, ly, eob(seg(lt, cv, cv + 0.3)));
      pill('NO BLOOD VESSELS', 540, 1200, eob(seg(lt, nv, nv + 0.3)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(st + cv, 'pop', { gain: 0.5 }); cue(st + nv, 'pop', { gain: 0.55 }); }

  // 5 · it drinks oxygen from the air through the tears (O2 particles stream in)
  { const st = cut(5), ox = Wd('oxygen', 5) - st;
    add({ id: 'S06', at: st, note: 'front macro: glowing O2 dots drift from the air into the tear film', draw(lt, d, t, blit) {
      M.set({ lid: -0.1, wet: 0.7, corneaGlow: 0.35, o2: [lt + 3, eo(seg(lt, ox - 0.6, ox + 0.2))] }, t);
      macro(lerpV(V3(1.4, 0.6, 6.6), V3(0.6, 0.3, 5.6), eio(lt / d)), V3(0, 0, 0.9)); blit();
      pill('O₂ FROM THE AIR', 540, 330, eob(seg(lt, ox, ox + 0.3)), '#BFF6FF');
    } });
    cue(st, 'whoosh'); cue(st + ox - 0.3, 'sparkle', { gain: 0.55, dur: 2.0 }); }

  // 6 · stop blinking: 10-second timer on the stare, then the film breaks apart
  { const st = cut(6), br = Wd('breaking', 6) - 0.25;
    add({ id: 'S07', at: st, note: 'face close-up staring, timer 0 -> 10 s at the top', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [-2, 0, 0], lid: -0.35, look: [0, 0] });
      cam.position.copy(lerpV(V3(-0.1, 1.68, 0.25), V3(0.02, 1.68, -0.05), eio(lt / d))); cam.lookAt(FACE); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
      const s = Math.min(10, Math.floor(10 * clamp((lt - 0.3) / (d - 0.4)))); pill(`0:${String(s).padStart(2, '0')}`, 540, 190, eob(seg(lt, 0.1, 0.35)), s >= 10 ? '#FF5A5A' : '#FFD43B', 'rgba(12,14,20,0.8)', 74);
    } });
    for (let k = 0; k < 10; k++) cue(st + 0.3 + (br - st - 0.4) * (k + 1) / 10, 'tock', { gain: 0.3 });
    add({ id: 'S07b', at: br, note: 'macro: dry spots open up across the tear film', draw(lt, d, t, blit) {
      M.set({ lid: -0.1, wet: 0.6, dry: lerp(0.04, 0.42, eo(seg(lt, 0.05, d))), red: 0.15 }, t);
      macro(lerpV(V3(-0.4, 0.3, 5.6), V3(-0.2, 0.2, 4.8), eio(lt / d)), V3(0, 0, 0.85)); blit();
      pill('DRY SPOTS', 540, 330, eob(seg(lt, 0.2, 0.5)), '#FF8A8A');
    } });
    cue(br, 'whoosh'); cue(br + 0.15, 'sizzle', { dur: 1.2, gain: 0.35 }); }

  // 7 · sting, burn, flood with tears (macro: veins redden, tears well and roll)
  { const st = cut(7), fl = Wd('flood', 7) - st;
    add({ id: 'S08', at: st, note: 'macro: eye turns red, then tears pool and roll down', draw(lt, d, t, blit) {
      const r = eo(seg(lt, 0.1, 1.4)); M.set({ lid: -0.05 + 0.08 * Math.sin(lt * 18) * seg(lt, 0.2, 1.4) * (1 - seg(lt, fl, fl + 0.3)), wet: 0.7 + seg(lt, fl, fl + 0.6) * 0.5, dry: 0.42 * (1 - seg(lt, fl, fl + 1.0)), red: 0.2 + 0.8 * r, tears: [lt - fl + 0.3, seg(lt, fl - 0.2, fl + 0.6)] }, t);
      macro(lerpV(V3(0.3, -0.2, 7.4), V3(0.2, -0.5, 6.6), eio(lt / d)), V3(0, -0.5, 0.6)); blit();
      warning(540, 330, eob(seg(lt, 0.15, 0.45)) * 0.75 * (1 - seg(lt, fl - 0.2, fl)));
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slam', { gain: 0.5 }); cue(st + fl, 'bubbles', { dur: 1.6, gain: 0.5 }); }

  // 8 · hours later the cornea dries out (macro: dull, cloudy, cracked film; clock pill)
  { const st = cut(8), dr = Wd('dries', 8) - st;
    add({ id: 'S09', at: st, note: 'macro: hours counter, film dries out, cornea goes dull and cloudy', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0.3, d)); M.set({ lid: -0.05, wet: lerp(0.6, 0.25, k), dry: lerp(0.2, 0.62, k), red: 0.55, cloudy: k }, t);
      const a = lerp(0.35, 0.15, eio(lt / d)); macro(V3(Math.sin(a) * 4.6, 0.4, Math.cos(a) * 4.6), V3(0, 0, 0.75)); blit();
      const hrs = 1 + Math.floor(5 * clamp(lt / (d * 0.8))); pill(`${hrs} HOUR${hrs > 1 ? 'S' : ''}`, 540, 330, eob(seg(lt, 0.1, 0.35)), '#FFD43B');
      pill('DRIED OUT', 540, 1200, eob(seg(lt, dr, dr + 0.3)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + dr, 'sizzle', { dur: 1.0, gain: 0.3 }); }

  // 9 · vision goes blurry (POV across the kitchen, out of focus) … germs get in (macro, germs drift onto the eye)
  { const st = cut(9), gm = Wd('germs', 9) - 0.12;
    add({ id: 'S10', at: st, note: 'POV: the kitchen goes blurry and hazy', draw(lt, d, t, blit) {
      reset(); hero.group.visible = false; const k = eo(seg(lt, 0.35, 1.6));
      cam.position.copy(lerpV(V3(0.15, 1.65, 1.2), V3(0.1, 1.62, 0.9), eio(lt / d))); cam.lookAt(0.5, 1.35, -1.8);
      E.render(K.scene, cam, { ...KLOOK, focus: lerp(2.8, 0.3, k), aperture: lerp(0.002, 0.02, k), maxblur: lerp(0.01, 0.022, k), bloom: 0.3, bloomThreshold: 0.75, exposure: 0.9 }); blit(); hero.group.visible = true;
      ctx.fillStyle = `rgba(235,225,215,${0.08 * k})`; ctx.fillRect(0, 0, W, H);
    } });
    add({ id: 'S10b', at: gm, note: 'macro: germs drift onto the dry eye, warning', draw(lt, d, t, blit) {
      M.set({ lid: -0.05, wet: 0.25, dry: 0.6, red: 0.6, cloudy: 0.9, germs: eo(seg(lt, 0, d * 0.9)) }, t);
      macro(lerpV(V3(-0.6, 0.6, 7.4), V3(-0.3, 0.3, 6.4), eio(lt / d)), V3(0, 0, 0.6)); blit();
      pill('INFECTION RISK', 540, 330, eob(seg(lt, 0.4, 0.7)), '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.0, gain: 0.4 }); cue(gm, 'whoosh'); cue(gm + 0.4, 'pop', { gain: 0.5 }); }

  // 10 · but you're half doing it right now (hero on the phone, face lit by the screen)
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'hero staring down at glowing phone, eyes wide, not blinking', draw(lt, d, t, blit) {
      reset(); P.group.visible = true; P.draw(swipes(lt, 0.8, 0.3)); hero.pose({ ...HOLD, head: [24, Math.sin(lt * 1.5) * 2, 0], lid: -0.1 });
      cam.position.copy(lerpV(V3(0.75, 1.85, 0.8), V3(0.6, 1.8, 0.55), eio(lt / d))); cam.lookAt(V3(0.1, 1.45, -0.5)); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'tock', { gain: 0.35 }); cue(st + 1.2, 'tock', { gain: 0.35 }); }

  // 11 · screens cut blinking by more than half (side medium shot; 18 -> 4 counter)
  { const st = cut(11), hf = Wd('half', 11) - st;
    add({ id: 'S12', at: st, note: 'side medium shot on the phone, BLINKS 18 -> 4 / MIN pill on torso', draw(lt, d, t, blit) {
      reset(); P.group.visible = true; P.draw(4 + swipes(lt, 0.9, 0.2)); hero.pose({ ...HOLD, head: [26, 0, 0], lid: -0.1 });
      cam.position.copy(lerpV(V3(2.0, 1.6, 0.4), V3(1.7, 1.6, 0.25), eio(lt / d))); cam.lookAt(0.1, 1.5, -0.6); kitchenRender(cam.position.distanceTo(V3(0.1, 1.45, -0.6))); blit();
      const k = eio(seg(lt, 0.6, hf)); const n = Math.round(lerp(18, 4, k)); pill(`BLINKS: ${n} / MIN`, 540, 1180, eob(seg(lt, 0.2, 0.5)), k > 0.6 ? '#FF8A8A' : '#FFFFFF', 'rgba(12,14,20,0.8)', 62);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + hf, 'slam', { gain: 0.45 }); }

  // 12 · so go on, blink (hero looks up into the camera and blinks on "Blink")
  { const st = cut(12), bl = Wd('blink', 12) - st;
    add({ id: 'S13', at: st, note: 'face close-up, hero looks into camera and blinks', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [-2, 0, 0], lid: -0.15 + blinks(lt, [bl + 0.05]) * 1.25, look: [0, 0] });
      cam.position.copy(lerpV(V3(0.05, 1.7, 0.6), V3(0.1, 1.69, 0.22), eio(lt / d))); cam.lookAt(FACE); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
    } });
    cue(st, 'whoosh'); cue(st + bl + 0.12, 'pop', { gain: 0.55 }); }

  return { shots: S, cues: CUES };
}
