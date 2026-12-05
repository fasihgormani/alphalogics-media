// WHAT HAPPENS TO YOUR BRAIN WHEN YOU SCROLL FOR 3 HOURS? : shot list (Deep Dive 3D).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { ellipsoid, capsule, smin, ssub, noise3, mesh, rbox } from './core/sdf.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

// ── the phone: dark body + a canvas screen we redraw each frame ──
function makePhone() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.152, 0.009), new THREE.MeshPhysicalMaterial({ color: '#1B1E24', roughness: 0.3, clearcoat: 1 }));
  body.castShadow = true; g.add(body);
  const cv = document.createElement('canvas'); cv.width = 360; cv.height = 740; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.145), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = 0.0047; g.add(scr);
  const glow = new THREE.PointLight('#9CC8FF', 0, 1.2, 2); glow.position.set(0, 0, 0.08); g.add(glow);
  const g2 = cv.getContext('2d');
  const COLS = ['#FF6B6B', '#4FD1E8', '#FFD43B', '#7CF29A', '#B48CFF', '#FF9F43', '#5AA9FF'];
  const card = (y, i, kind) => {
    const c = kind === 'boring' ? '#7A7F88' : kind === 'amazing' ? '#FFB81F' : COLS[i % COLS.length];
    const gr = g2.createLinearGradient(0, y, 0, y + 740); gr.addColorStop(0, c); gr.addColorStop(1, '#14161C'); g2.fillStyle = gr; g2.fillRect(0, y, 360, 740);
    g2.fillStyle = 'rgba(255,255,255,0.9)'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
    if (kind === 'boring') { g2.font = '900 64px Inter'; g2.fillText('BORING', 180, y + 330); g2.font = '900 46px Inter'; g2.fillStyle = 'rgba(255,255,255,0.6)'; g2.fillText('z z z', 180, y + 420); }
    else if (kind === 'amazing') { g2.font = '900 58px Inter'; g2.fillStyle = '#FFFFFF'; g2.fillText('AMAZING!', 180, y + 330); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; g2.beginPath(); g2.arc(180 + Math.cos(a) * 130, y + 330 + Math.sin(a) * 150, 10, 0, 7); g2.fill(); } }
    else { g2.beginPath(); g2.arc(180, y + 300, 90 + (i % 3) * 15, 0, 7); g2.fillStyle = 'rgba(255,255,255,0.35)'; g2.fill(); g2.fillStyle = 'rgba(255,255,255,0.85)'; g2.fillRect(40, y + 560, 200, 22); g2.fillRect(40, y + 600, 140, 18); }
    for (let k = 0; k < 3; k++) { g2.beginPath(); g2.arc(318, y + 420 + k * 70, 20, 0, 7); g2.fillStyle = 'rgba(255,255,255,0.8)'; g2.fill(); }
  };
  return {
    group: g, glow, screen: scr,
    draw(scroll, kinds = {}, on = 1) {
      g2.fillStyle = '#000'; g2.fillRect(0, 0, 360, 740);
      const i0 = Math.floor(scroll), f = scroll - i0;
      for (const j of [0, 1]) card(-f * 740 + j * 740, i0 + j, kinds[i0 + j]);
      g2.fillStyle = `rgba(0,0,0,${1 - on})`; g2.fillRect(0, 0, 360, 740);
      tex.needsUpdate = true;
    },
  };
}
const swipes = (lt, every, start = 0.4) => { if (lt < start) return 0; const n = (lt - start) / every, i = Math.floor(n), f = (n - i) * every; return i + eio(clamp(f / 0.3)); };

// ── the brain (sculpted, folded) ──
function makeBrain() {
  const geo = mesh((p) => {
    let d = smin(ellipsoid(p, [-0.024, 0, 0], [0.045, 0.052, 0.07]), ellipsoid(p, [0.024, 0, 0], [0.045, 0.052, 0.07]), 0.01);
    d = ssub(d, rbox(p, [0, 0.03, 0], [0.003, 0.05, 0.08], 0.001), 0.006);
    d = smin(d, ellipsoid(p, [0, -0.04, -0.045], [0.04, 0.02, 0.025]), 0.015);
    d = smin(d, capsule(p, [0, -0.03, -0.015], [0, -0.075, -0.025], 0.011), 0.01);
    return d + 0.0032 * Math.abs(noise3(p[0] * 55, p[1] * 55, p[2] * 55));
  }, [[-0.08, -0.09, -0.085], [0.08, 0.065, 0.085]], 0.0022);
  const mat = new THREE.MeshPhysicalMaterial({ color: '#F4A6B8', roughness: 0.45, clearcoat: 0.6, emissive: '#F48FA8', emissiveIntensity: 0.08 });
  const b = new THREE.Mesh(geo, mat);
  const rew = new THREE.Mesh(new THREE.SphereGeometry(0.012, 20, 14), new THREE.MeshBasicMaterial({ color: '#FFD43B', transparent: true, blending: THREE.AdditiveBlending, depthTest: false, toneMapped: false }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), new THREE.MeshBasicMaterial({ color: '#FFB020', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false }));
  rew.position.set(0, -0.006, 0.012); halo.position.copy(rew.position); rew.renderOrder = halo.renderOrder = 5; b.add(rew, halo);
  return { mesh: b, mat, rew, halo, reward(k) { rew.scale.setScalar(0.4 + 1.1 * k); halo.scale.setScalar(0.3 + 1.2 * k); halo.material.opacity = 0.1 + 0.4 * k; rew.material.opacity = 0.25 + 0.75 * k; } };
}

// 2D: slot machine reels (lands on 7-7-7)
function slots(x, y, sc, lt) {
  if (sc <= 0) return; const SY = ['7', '$', '?', '7', 'X', '$'];
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(12,14,20,0.85)'; ctx.beginPath(); ctx.roundRect(-300, -120, 600, 240, 40); ctx.fill(); ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 8; ctx.stroke();
  for (let r = 0; r < 3; r++) {
    const cx = -190 + r * 190, stop = 0.5 + r * 0.35, landed = lt >= stop;
    const sp = landed ? 0 : lt * 14 + r * 2.3;
    ctx.save(); ctx.beginPath(); ctx.rect(cx - 80, -95, 160, 190); ctx.fillStyle = '#F7F4EF'; ctx.fill(); ctx.clip();
    const base = Math.floor(sp), f = sp - base, bounce = landed ? (1 - eob(clamp((lt - stop) / 0.25))) * -40 : 0;
    ctx.font = '900 120px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let k = -1; k <= 1; k++) { const s = landed ? (k === 0 ? '7' : SY[(k + 7) % 6]) : SY[(((base + k) % 6) + 6) % 6]; ctx.fillStyle = s === '7' ? '#D62839' : '#2A2D35'; ctx.fillText(s, cx, (k - f) * 190 + 8 + bounce); }
    ctx.restore();
  }
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.001, bloom: 0.3, bloomThreshold: 0.75, vignette: 0.45 };

  // ── the world ──
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#E2574C' }); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const P = makePhone(); hero.arm.R.el.add(P.group); P.group.position.set(-0.005, -0.43, 0.035);
  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 40), new THREE.MeshStandardMaterial({ color: '#C79A6B', roughness: 0.5 })); table.position.set(-0.55, 0.72, -0.25); table.castShadow = table.receiveShadow = true;
  const tleg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.7, 16), new THREE.MeshStandardMaterial({ color: '#8A6A4A' })); tleg.position.set(-0.55, 0.36, -0.25); tleg.castShadow = true;
  const downPhone = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.009, 0.152), new THREE.MeshPhysicalMaterial({ color: '#1B1E24', roughness: 0.3, clearcoat: 1 })); downPhone.position.set(-0.5, 0.745, -0.2); downPhone.rotation.y = 0.5; downPhone.castShadow = true;
  K.scene.add(table, tleg, downPhone);
  const lights = [], skyMesh = []; K.scene.traverse((o) => { if (o.isLight) lights.push([o, o.intensity]); if (o.isMesh && o.geometry.parameters?.width === 1.6) skyMesh.push(o); });
  const SKY_DAY = skyMesh[0].material.color.clone(), BG_DAY = K.scene.background.clone(), ENV = K.scene.environmentIntensity;
  const NIGHT_SKY = new THREE.Color('#0B1430'), NIGHT_BG = new THREE.Color('#1A1E2C'), DUSK_SKY = new THREE.Color('#FF9A5A').multiplyScalar(1.3);
  const daylight = (k) => {
    lights.forEach(([l, i]) => { if (l !== P.glow) l.intensity = i * lerp(1, 0.07, k); });
    K.scene.environmentIntensity = ENV * lerp(1, 0.1, k);
    const sky = k < 0.5 ? SKY_DAY.clone().lerp(DUSK_SKY, k * 2) : DUSK_SKY.clone().lerp(NIGHT_SKY, (k - 0.5) * 2); skyMesh[0].material.color.copy(sky);
    K.scene.background.copy(BG_DAY).lerp(NIGHT_BG, k); K.scene.fog.color.copy(K.scene.background);
  };
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setAllMaterial(xmat);
  xh.head.children.forEach((c) => { if (!xh.parts.includes(c)) c.visible = false; });
  const BR = makeBrain(); BR.mesh.position.set(0, 0.165, -0.008); BR.mesh.scale.setScalar(1.05); xh.head.add(BR.mesh); X.scene.add(xh.group);
  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.12, 8, 16), new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  neck.position.set(0, 0.55, -0.01); xh.spine.add(neck);
  const CYAN = new THREE.Color('#4FD1E8'), PINK = new THREE.Color('#F4A6B8'), CALM = new THREE.Color('#9FF2C8');
  const eyeWhite = hero.eyes[0].children[0].material, WHITE = eyeWhite.color.clone(), DRY = new THREE.Color('#F2B8B8');
  const HOLD = { shR: [38, 0, -14], elR: 95, shL: [30, 0, -10], elL: 70, head: [28, 0, 0], spine: [6, 0, 0], look: [0, 14] };
  const reset = () => {
    hero.pose(HOLD); hero.hips.position.y = 0.93; P.group.visible = true; P.group.rotation.set(-0.35, 0, Math.PI); P.glow.intensity = 0.08; eyeWhite.color.copy(WHITE); daylight(0); P.draw(0); downPhone.visible = false;
    xh.pose({}); xmat.uniforms.uCol.value.copy(CYAN); BR.mat.emissive.copy(PINK); BR.mat.emissiveIntensity = 0.08; BR.reward(0); neck.material.opacity = 0;
  };
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.66, -0.55);
  const phoneW = () => P.group.getWorldPosition(V3(0, 0, 0));

  // 1 · HOOK: face lit by the phone, looking down
  const brainAt = Wd('brain', 0) - 0.08;
  add({ id: 'S01', at: 0, note: 'face close-up, looking down at glowing phone', draw(lt, d, t, blit) {
    reset(); P.draw(swipes(lt, 0.9, 0.3)); P.glow.intensity = 0.15;
    hero.pose({ ...HOLD, head: [26, Math.sin(lt * 1.5) * 2, 0] });
    cam.position.copy(lerpV(V3(0.4, 1.48, 0.6), V3(0.3, 1.5, 0.35), eio(lt / d))); cam.lookAt(V3(0.1, 1.62, -0.55)); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
  } });
  cue(0.4, 'tock', { gain: 0.4 }); cue(1.3, 'tock', { gain: 0.4 });
  add({ id: 'S01b', at: brainAt, note: 'x-ray head, glowing brain', draw(lt, d, t, blit) {
    reset(); xh.pose({ head: [18, 0, 0], spine: [4, 0, 0] }); BR.reward(0.3 + 0.2 * Math.sin(lt * 4));
    const c = BR.mesh.getWorldPosition(V3(0, 0, 0)), a = lerp(0.7, 0.35, eio(lt / d)), r = lerp(1.25, 0.95, eio(lt / d));
    cam.position.set(c.x + Math.sin(a) * r, c.y + 0.12, c.z + Math.cos(a) * r); cam.lookAt(c);
    E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(c) }); blit();
  } });
  cue(brainAt, 'whoosh'); cue(brainAt + 0.1, 'sparkle', { gain: 0.5 });

  // 2 · every swipe is a gamble (over the shoulder onto the screen)
  { const st = cut(1), sw = Wd('swipe', 1) - st;
    add({ id: 'S02', at: st, note: 'over the shoulder, phone screen swipes', draw(lt, d, t, blit) {
      reset(); P.draw(eio(seg(lt, sw, sw + 0.3)) + eio(seg(lt, sw + 1.1, sw + 1.4)) + 3); P.glow.intensity = 0.08;
      const ph = phoneW(); cam.position.copy(lerpV(V3(0.32, 1.78, -0.62), V3(0.26, 1.7, -0.45), eio(lt / d))); cam.lookAt(ph); kitchenRender(cam.position.distanceTo(ph), { aperture: 0.004 }); blit();
      pill('NEXT: ?', 540, 330, eob(seg(lt, sw + 0.1, sw + 0.35)) * (1 + 0.05 * Math.sin(lt * 9)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + sw, 'zip', { gain: 0.5 }); cue(st + sw + 1.1, 'zip', { gain: 0.5 }); }

  // 3 · boring … or amazing (screen macro)
  { const st = cut(2), bo = Wd('boring', 2) - st, am = Wd('amazing', 2) - st;
    add({ id: 'S03', at: st, note: 'screen macro: BORING card, swipe to AMAZING', draw(lt, d, t, blit) {
      reset(); P.draw(5 + eio(seg(lt, bo - 0.45, bo - 0.15)) + eio(seg(lt, am - 0.3, am)), { 6: 'boring', 7: 'amazing' }); P.glow.intensity = 0.08;
      const ph = phoneW(); cam.position.copy(lerpV(V3(0.2, 1.62, -0.25), V3(0.17, 1.55, -0.34), eio(lt / d))); cam.lookAt(ph); kitchenRender(cam.position.distanceTo(ph), { aperture: 0.005, bloom: 0.35 }); blit();
    } });
    cue(st, 'whoosh'); cue(st + bo - 0.45, 'zip', { gain: 0.4 }); cue(st + am - 0.3, 'zip', { gain: 0.5 }); cue(st + am, 'sparkle', { gain: 0.7 }); }

  // 4 · the reward system is hooked, like a slot machine
  { const st = cut(3), rw = Wd('reward', 3) - st, sl = Wd('slot', 3) - st, hits = [0.5, 1.4, 1.75, 3.1, 3.4, 4.3];
    const hit = (lt) => hits.reduce((a, b) => Math.max(a, lt >= b ? Math.exp(-(lt - b) * 5) : 0), 0);
    add({ id: 'S04', at: st, note: 'x-ray brain close-up, reward spot flashes at random; slot reels', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [10, 0, 0] }); BR.reward(0.2 + 0.8 * hit(lt));
      const c = BR.mesh.getWorldPosition(V3(0, 0, 0)), a = lerp(-0.5, -0.15, eio(lt / d)), r = lerp(0.95, 0.75, eio(lt / d));
      cam.position.set(c.x + Math.sin(a) * r, c.y + 0.05, c.z + Math.cos(a) * r); cam.lookAt(c);
      E.render(X.scene, cam, { ...XLOOK, bloom: 0.45, focus: cam.position.distanceTo(c) }); blit();
      label('REWARD SYSTEM', 540, 360, ...screen(BR.rew.getWorldPosition(V3(0, 0, 0)), cam), eob(seg(lt, rw, rw + 0.3)) * (lt < sl - 0.2 ? 1 : 0));
      slots(540, 1150, eob(seg(lt, sl - 0.15, sl + 0.15)) * 0.95, lt - sl + 0.15);
    } });
    cue(st, 'whoosh'); hits.forEach((h) => cue(st + h, 'pop', { gain: 0.45 })); cue(st + sl - 0.1, 'slide', { dur: 1.3, gain: 0.4 }); [0.5, 0.85, 1.2].forEach((s) => cue(st + sl - 0.15 + s, 'thud', { gain: 0.5 })); cue(st + sl + 1.15, 'sparkle', { gain: 0.6 }); }

  // 5 · you blink less, eyes dry out (eye close-up, staring)
  { const st = cut(4), dr = Wd('dry', 4) - st;
    add({ id: 'S05', at: st, note: 'eyes close-up, staring, whites turn pink', draw(lt, d, t, blit) {
      reset(); P.draw(9 + swipes(lt, 1.2)); P.glow.intensity = 0.15; eyeWhite.color.copy(WHITE).lerp(DRY, eio(seg(lt, dr, dr + 0.8)));
      hero.pose({ ...HOLD, head: [22, 0, 0], lid: -0.15, look: [0, 12] });
      const e = hero.eyes[0].getWorldPosition(V3(0, 0, 0)).add(hero.eyes[1].getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5);
      cam.position.copy(e.clone().add(lerpV(V3(0.05, -0.1, 0.62), V3(0.03, -0.08, 0.45), eio(lt / d)))); cam.lookAt(e); kitchenRender(cam.position.distanceTo(e), { aperture: 0.004 }); blit();
      const n = Math.round(lerp(15, 5, eio(seg(lt, 0.4, 1.6)))); pill(`BLINKS: ${n} / MIN`, 540, 200, eob(seg(lt, 0.15, 0.4)), n <= 6 ? '#FF8A8A' : '#FFFFFF');
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.5 }); cue(st + dr, 'sizzle', { gain: 0.25, dur: 1.0 }); }

  // 6 · head tilts forward (side view) → 27 kg on the neck (x-ray)
  { const st = cut(5), tw = Wd('twenty', 5) - 0.08;
    add({ id: 'S06', at: st, note: 'side view: head tilts down while scrolling', draw(lt, d, t, blit) {
      reset(); P.draw(11 + swipes(lt, 0.8)); const k = eio(seg(lt, 0.1, d * 0.9)); hero.pose({ ...HOLD, head: [lerp(10, 45, k), 0, 0], spine: [lerp(4, 12, k), 0, 0] });
      cam.position.copy(lerpV(V3(1.95, 1.45, -0.35), V3(1.6, 1.5, -0.5), eio(lt / d))); cam.lookAt(0.1, 1.35, -0.6); kitchenRender(cam.position.distanceTo(V3(0.1, 1.4, -0.6))); blit();
    } });
    add({ id: 'S06b', at: tw, note: 'x-ray side view, neck glows red, 27 KG', draw(lt, d, t, blit) {
      reset(); xh.pose({ ...HOLD, head: [45, 0, 0], spine: [12, 0, 0] }); const p = 0.5 + 0.5 * Math.sin(lt * 8);
      neck.material.opacity = clamp(lt / 0.3) * (0.35 + 0.35 * p); BR.reward(0.25);
      cam.position.copy(lerpV(V3(2.3, 1.5, -0.2), V3(1.9, 1.5, -0.1), eio(lt / d))); cam.lookAt(0.05, 1.5, 0.18); E.render(X.scene, cam, { ...XLOOK, bloom: 0.45, focus: cam.position.distanceTo(V3(0, 1.45, 0)) }); blit();
      pill('27 KG', 540, 1150, eob(seg(lt, 0.1, 0.35)) * (1 + 0.04 * p), '#FF5A5A', 'rgba(12,14,20,0.8)', 80);
    } });
    cue(st, 'whoosh'); cue(tw, 'whoosh'); cue(tw + 0.1, 'slam', { gain: 0.6 }); }

  // 7 · the feed never ends, hours disappear (day turns to night outside)
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'medium shot, window goes day to night, hours counter', draw(lt, d, t, blit) {
      reset(); const k = eio(clamp(lt / d)); daylight(k * 0.9); P.draw(swipes(lt, 0.45, 0.1) + 14); P.glow.intensity = 0.08 + k * 0.3;
      hero.pose({ ...HOLD, head: [34, Math.sin(lt) * 3, 0] });
      const a = lerp(-0.45, -0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 2.6, 1.5, -0.6 + Math.cos(a) * 2.6); cam.lookAt(0.3, 1.3, -0.9); kitchenRender(2.6); blit();
      const hrs = 3 * eio(seg(lt, 0.3, d - 0.3)), hh = Math.floor(hrs), mm = Math.floor((hrs - hh) * 60);
      pill(`${hh}:${String(mm).padStart(2, '0')} HRS`, 540, 1150, eob(seg(lt, 0.1, 0.35)), '#FFD43B', 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); for (let s = 0.4; s < L(7) - st - 0.2; s += 0.45) cue(st + s, 'tock', { gain: 0.3 }); }

  // 8 · at night the screen pushes back your sleep
  { const st = cut(7), sl = Wd('sleep', 7) - st;
    add({ id: 'S08', at: st, note: 'night: face lit blue by the phone, MELATONIN down', draw(lt, d, t, blit) {
      reset(); daylight(1); P.draw(20 + swipes(lt, 1.0)); P.glow.intensity = 0.45;
      hero.pose({ ...HOLD, head: [24, 0, 0], lid: 0.25 + 0.1 * Math.sin(lt * 2) });
      cam.position.copy(lerpV(V3(-0.4, 1.5, 0.55), V3(-0.28, 1.52, 0.3), eio(lt / d))); cam.lookAt(V3(0.1, 1.6, -0.55)); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004, bloom: 0.4, bloomThreshold: 0.6 }); blit();
      pill('MELATONIN ↓', 540, 200, eob(seg(lt, sl - 0.6, sl - 0.3)), '#9CC8FF');
    } });
    cue(st, 'whoosh'); cue(st + sl - 0.6, 'pop', { gain: 0.5 }); }

  // 9 · the good news: 30 minutes a day (phone face-down on the table, morning)
  { const st = cut(8), th = Wd('thirty', 8) - st, ls = Wd('less', 8) - 0.08, cu = Wd('cut', 8) - 0.08;
    const second = T.words.filter((w) => w.line === 8 && w.w.toLowerCase().startsWith('less'))[1].s - ls;
    add({ id: 'S09', at: st, note: 'morning: phone face-down on the table, hero relaxed; 30 MIN / DAY', draw(lt, d, t, blit) {
      reset(); P.group.visible = false; downPhone.visible = true; hero.pose({ head: [-2, -8 + 4 * Math.sin(lt), 0], lid: -0.05, look: [0, 0] });
      const tp = V3(-0.5, 0.76, -0.2); cam.position.copy(lerpV(V3(-0.25, 1.05, 0.75), V3(-0.3, 0.98, 0.45), eio(lt / d))); cam.lookAt(tp);
      kitchenRender(cam.position.distanceTo(tp), { aperture: 0.004 }); blit();
    } });
    add({ id: 'S09a', at: cu, note: 'hero relaxed, phone away; 30 MIN / DAY', draw(lt, d, t, blit) {
      reset(); P.group.visible = false; downPhone.visible = true; hero.pose({ head: [-2, -8 + 4 * Math.sin(lt), 0], lid: -0.05, look: [0, 0] });
      cam.position.copy(lerpV(V3(0.4, 1.35, 2.1), V3(0.2, 1.4, 1.8), eio(lt / d))); cam.lookAt(0.0, 1.38, -0.6);
      kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.003 }); blit();
      pill('30 MIN / DAY', 540, 1150, eob(seg(lt, th - (cu - st), th - (cu - st) + 0.3)), '#7CF29A', 'rgba(12,14,20,0.8)', 74);
    } });
    add({ id: 'S09b', at: ls, note: 'x-ray brain calm green, LONELINESS / DEPRESSION down', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [-4, 0, 0] }); const k = eio(clamp(lt / 1.2)); xmat.uniforms.uCol.value.copy(CYAN).lerp(CALM, k); BR.mat.emissive.copy(PINK).lerp(CALM, k * 0.5); BR.mat.emissiveIntensity = 0.08 + 0.15 * k;
      const c = BR.mesh.getWorldPosition(V3(0, 0, 0)), a = lerp(0.25, -0.1, eio(lt / d)), r = lerp(1.2, 1.0, eio(lt / d));
      cam.position.set(c.x + Math.sin(a) * r, c.y - 0.02, c.z + Math.cos(a) * r); cam.lookAt(c.x, c.y - 0.06, c.z); E.render(X.scene, cam, { ...XLOOK, focus: r }); blit();
      pill('LONELINESS ↓', 540, 1080, eob(seg(lt, 0.15, 0.4)), '#7CF29A');
      pill('DEPRESSION ↓', 540, 1230, eob(seg(lt, second, second + 0.25)), '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(cu, 'whoosh'); cue(st + th, 'pop', { gain: 0.6 }); cue(ls, 'whoosh'); cue(ls + 0.15, 'sparkle', { gain: 0.5 }); cue(ls + second, 'pop', { gain: 0.5 }); }

  // 10 · so, how long have you been scrolling? (hero looks up at us)
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'hero looks up from phone into camera', draw(lt, d, t, blit) {
      reset(); P.draw(30 + swipes(lt, 1.0)); const k = eio(seg(lt, 0.2, 0.9));
      hero.pose({ ...HOLD, head: [lerp(26, -2, k), 0, 0], look: [0, lerp(14, 0, k)], lid: 0 });
      cam.position.copy(lerpV(V3(0.05, 1.63, 0.6), V3(0.08, 1.65, 0.3), eio(lt / d))); cam.lookAt(0.1, 1.62, -0.6); kitchenRender(cam.position.distanceTo(FACE)); blit();
      const s = Math.floor(lt * 3); pill(`3:00:${String(s % 60).padStart(2, '0')}`, 540, 200, eob(seg(lt, 0.4, 0.65)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
