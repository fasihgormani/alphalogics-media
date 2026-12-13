// WHAT HAPPENS IF YOU DRINK 10 CUPS OF COFFEE IN ONE DAY? : Deep Dive 3D shot list.
// Worlds: (A) sunny kitchen with an island and ten mugs, (B) x-ray body (brain, heart, stomach, kidneys),
// plus a dark studio with two glasses of coffee (limit vs ten cups) and a night-time kitchen.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera, lightRig } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { mesh, ellipsoid, capsule, smin, ssub, rbox, noise3, rgb } from './core/sdf.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const std = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const shadow = (o) => { o.traverse((m) => { m.castShadow = true; m.receiveShadow = true; }); return o; };
/** a drinking glass with a liquid inside: { group, liquid, setLevel(k), setColor(c) } */
function makeGlass(r = 0.04, h = 0.11, col = '#3FA7D8') {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.86, h, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, side: THREE.DoubleSide, envMapIntensity: 1.5 }));
  glass.position.y = h / 2; g.add(glass);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, h * 0.06, 40), glass.material); bot.position.y = h * 0.03; g.add(bot);
  const liqM = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.1, transparent: true, opacity: 0.75, emissive: col, emissiveIntensity: 0.15 });
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r * 0.82, h, 40), liqM); g.add(liquid);
  const setLevel = (k) => { k = Math.max(0.02, k); liquid.scale.y = k * 0.88; liquid.position.y = h * 0.06 + h * 0.88 * k / 2; };
  setLevel(0.8);
  return { group: g, liquid, setLevel, setColor: (c) => { liqM.color.set(c); liqM.emissive.set(c); }, h, r };
}
/** kidneys + bladder for the x-ray body (add to human.spine) */
function kidneys() {
  const g = new THREE.Group(), mat = new THREE.MeshPhysicalMaterial({ color: '#C2475E', roughness: 0.35, clearcoat: 0.8, emissive: '#C2475E', emissiveIntensity: 0.25 });
  const pts = (s) => [V3(s * 0.058, 0.155, -0.065), V3(s * 0.05, 0.06, -0.04), V3(s * 0.03, -0.03, 0.03), V3(s * 0.012, -0.05, 0.05)];
  for (const s of [-1, 1]) { const k = new THREE.Mesh(mesh((p) => { const d = ellipsoid(p, [0, 0, 0], [0.032, 0.055, 0.024]); return Math.max(d, -ellipsoid(p, [s * -0.03, 0, 0], [0.014, 0.022, 0.03])); }, [[-0.05, -0.07, -0.04], [0.05, 0.07, 0.04]], 0.003), mat); k.position.set(s * 0.065, 0.2, -0.07); k.rotation.z = s * 0.25; g.add(k); }
  const bladder = new THREE.Mesh(new THREE.SphereGeometry(0.04, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#F2C94C', roughness: 0.3, transparent: true, opacity: 0.8, emissive: '#C8A030', emissiveIntensity: 0.35 })); bladder.position.set(0, -0.06, 0.06); bladder.scale.set(1, 0.8, 0.9); g.add(bladder);
  const tubeM = new THREE.MeshBasicMaterial({ color: '#F2D27A', transparent: true, opacity: 0.6 });
  const curves = [-1, 1].map((s) => new THREE.CatmullRomCurve3(pts(s)));
  curves.forEach((c) => g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.005, 8), tubeM)));
  const NP = 24, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.008, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFE07A' }), NP); g.add(drops);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s3 = new THREE.Vector3();
  return { group: g, mat, update(t, flow) { for (let i = 0; i < NP; i++) { const c = curves[i % 2], ph = (rnd(i) + t * 0.5) % 1; s3.setScalar(flow); M.compose(c.getPoint(ph), q, s3); drops.setMatrixAt(i, M); } drops.instanceMatrix.needsUpdate = true; } };
}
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

// ═════════ COFFEE PROPS ═════════
/** ceramic mug with coffee inside and a handle (+x side) */
function mug(col = '#F4F1EA') {
  const g = new THREE.Group(), cer = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, clearcoat: 0.7 });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.09, 36, 1, true), cer); wall.position.y = 0.045; wall.material.side = THREE.DoubleSide; g.add(wall);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.008, 36), cer); bot.position.y = 0.004; g.add(bot);
  const cof = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.004, 36), new THREE.MeshPhysicalMaterial({ color: '#3B2314', roughness: 0.15, clearcoat: 1 })); cof.position.y = 0.075; g.add(cof);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 10, 24, Math.PI * 1.2), cer); handle.position.set(0.036, 0.048, 0); handle.rotation.z = -Math.PI * 0.6; g.add(handle);
  return shadow(g);
}
const MUGCOL = ['#F4F1EA', '#E2574C', '#3D7DD8', '#F2C94C', '#5F8F7E', '#F4F1EA', '#E58A3A', '#9B6FD0', '#F4F1EA', '#2E3440'];
/** kitchen island in front of the hero */
function island(scene) {
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.5), std('#5F8F7E', 0.55)); cab.position.set(0.1, 0.45, -0.1); scene.add(shadow(cab));
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.6), new THREE.MeshPhysicalMaterial({ color: '#F2EEE6', roughness: 0.25, clearcoat: 0.6 })); top.position.set(0.1, 0.925, -0.1); scene.add(shadow(top));
}
/** dark studio, two tall glasses of coffee */
function studio(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5;
  scene.background = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A1C14'); gr.addColorStop(1, '#100A06'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const table = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.1, 64), new THREE.MeshPhysicalMaterial({ color: '#6B4A34', roughness: 0.45, clearcoat: 0.5 })); table.position.y = -0.05; table.receiveShadow = true; scene.add(table);
  lightRig(scene, { key: '#FFF1DE', keyI: 2.4, keyPos: [1.5, 3, 2.5], target: [0, 0.1, 0], shadowBox: 1.2, hemiI: 0.6, sky: '#FFE6CF', ground: '#302018', rimCol: '#FFB070', rimI: 2.4 });
  const mk = (x) => { const b = makeGlass(0.07, 0.3, '#5A3018'); b.liquid.material.opacity = 0.97; b.liquid.material.emissiveIntensity = 0.05; b.group.position.x = x; b.group.traverse((o) => (o.castShadow = true)); scene.add(b.group); return b; };
  return { scene, A: mk(-0.12), B: mk(0.12) };
}
/** caffeine molecules: gold glowing dots */
function dots(scene, n, size, col = '#FFC845') { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 10, 8), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }), n); m.count = 0; scene.add(m); return m; }
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _V = new THREE.Vector3(), _S = new THREE.Vector3();
function setI(I, i, p, s) { _S.setScalar(s); _M.compose(p, _Q, _S); I.setMatrixAt(i, _M); }
/** 2D clock face */
function clock(x, y, s, hh, mm) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  ctx.fillStyle = 'rgba(12,14,20,0.85)'; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 6.29); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 95, -Math.cos(a) * 95); ctx.lineTo(Math.sin(a) * 108, -Math.cos(a) * 108); ctx.stroke(); }
  const ha = (hh % 12 + mm / 60) / 12 * 6.283, ma = mm / 60 * 6.283; ctx.lineCap = 'round';
  ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ha) * 55, -Math.cos(ha) * 55); ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = '#FFD43B'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ma) * 85, -Math.cos(ma) * 85); ctx.stroke();
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.4, bloomThreshold: 0.6, vignette: 0.45 };
  const LLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.15, bloomThreshold: 0.95, exposure: 0.85 };

  // ── the world ──
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#E58A3A', pants: '#2E3440', hair: '#2B1C12', skin: '#C98E6B' }); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group); island(K.scene);
  const mugs = MUGCOL.map((c) => { const m = mug(c); K.scene.add(m); return m; });
  const MUGPOS = mugs.map((_, i) => V3(-0.2 + (i % 5) * 0.1, 0.95, (i < 5 ? -0.02 : 0.1)));
  const hand = mug('#F4F1EA'); K.scene.add(hand);
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setAllMaterial(xmat);
  xh.head.children.forEach((c) => { if (!xh.parts.includes(c)) c.visible = false; });
  const BR = makeBrain(); BR.mesh.position.set(0, 0.165, -0.008); BR.mesh.scale.setScalar(1.05); xh.head.add(BR.mesh);
  const I = SETS.insides(); xh.spine.add(I.group); const KD = kidneys(); xh.spine.add(KD.group); X.scene.add(xh.group);
  const caf = dots(X.scene, 80, 0.006);
  const ST = studio(E);
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B'), PINK = new THREE.Color('#F4A6B8'), SLEEPY = new THREE.Color('#6A7BFF'), AWAKE = new THREE.Color('#FFD43B');
  const showMugs = (n, pop = () => 1) => mugs.forEach((m, i) => { const k = i < n ? pop(i) : 0; m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, k)); m.position.copy(MUGPOS[i]); m.rotation.y = -0.6 + rnd(i) * 0.5; });
  const reset = () => { hero.pose({}); hero.head.position.x = 0; showMugs(0); hand.visible = false;
    xh.pose({}); xmat.uniforms.uCol.value.copy(CYAN); I.heart.scale.setScalar(1); I.stomach.scale.setScalar(1); I.stomach.material.emissiveIntensity = 0.18; KD.mat.emissiveIntensity = 0.25; KD.update(0, 0);
    BR.mat.emissive.copy(PINK); BR.mat.emissiveIntensity = 0.08; BR.reward(0); caf.count = 0; };
  const kitchenR = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.6);
  const handPt = (off = V3(0, -0.36, 0.04)) => { hero.group.updateMatrixWorld(true); const p = off.clone(); hero.arm.R.el.localToWorld(p); return p; };
  const holdMug = (tilt = 0, shake = 0, t = 0) => { hand.visible = true; hand.position.copy(handPt()).add(V3(shake * 0.006 * Math.sin(t * 61), -0.04 + shake * 0.004 * Math.sin(t * 47), 0)); hand.rotation.set(-tilt, Math.PI, 0); };
  const SIP = (k, sip) => ({ head: [6 - 14 * sip, -4, 0], lid: 0.15 + 0.3 * sip, look: [0, 0], shR: [10 + 30 * k + 12 * sip, -10 * k - 8 * sip, 12], elR: 20 + 70 * k + 25 * sip, shL: [10, 0, 16], elL: 20 });
  const xr = (P, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P), ...extra });
  const brainC = () => BR.mesh.getWorldPosition(V3(0, 0, 0));

  // 1 · HOOK: ten mugs on the island, hero sips from one, push in
  { const st = cut(0), tc = Wd('ten', 0) - st;
    add({ id: 'S01', at: st, note: 'kitchen: ten mugs on the island, hero sips, push in', draw(lt, d, t, blit) {
      reset(); showMugs(10);
      const k = eio(seg(lt, 0, 0.8)), sip = eio(seg(lt, 0.9, 1.6)) * (1 - eio(seg(lt, 2.6, 3.2))); hero.pose(SIP(k, sip)); holdMug(0.7 * sip);
      const P = lerpV(V3(0.02, 1.08, -0.15), V3(0.08, 1.4, -0.5), eio(lt / d));
      cam.position.copy(lerpV(V3(0.55, 1.3, 2.3), V3(0.4, 1.45, 1.3), eio(lt / d))); cam.lookAt(P); kitchenR(cam.position.distanceTo(P)); blit();
    } });
    cue(st + 1.0, 'gulp', { gain: 0.5 }); cue(st + tc, 'pop', { gain: 0.4 }); }

  // 2 · mugs pop in one by one with a caffeine counter; cut on "double" to two glasses
  { const st = cut(1), th = Wd('thousand', 1) - st, db = Wd('double', 1) - 0.1, lm = Wd('limit', 1) - db, fh = Wd('four', 1) - db;
    add({ id: 'S02', at: st, note: 'island close: mugs pop in one by one, caffeine counter to 950 mg', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [18, 0, 0], look: [0, 14], lid: 0.1, shL: [12, 0, 18], shR: [12, 0, 18], elL: 25, elR: 25 });
      const per = (th - 0.2) / 10, n = clamp(lt / per, 0, 10); showMugs(Math.ceil(n), (i) => eob(clamp((n - i) * 2.5)));
      const P = V3(0.0, 1.0, 0.04); cam.position.copy(lerpV(V3(-0.15, 1.75, 1.2), V3(0.05, 1.62, 0.95), eio(lt / d))); cam.lookAt(P); kitchenR(cam.position.distanceTo(P)); blit();
      const mg = Math.min(10, Math.floor(n)) * 95;
      pill(`CAFFEINE: ${mg} mg`, 540, 330, eob(seg(lt, 0.1, 0.35)) * (1 + 0.06 * Math.max(0, 1 - Math.abs(lt - th) * 4)), mg >= 950 ? '#FFD43B' : '#FFFFFF', 'rgba(12,14,20,0.8)', 68);
    } });
    cue(st, 'whoosh'); { const per = (th - 0.2) / 10; for (let i = 0; i < 10; i++) cue(st + i * per + 0.05, 'pop', { gain: 0.4 }); }
    add({ id: 'S03', at: db, note: 'studio: LIMIT 400 mg glass vs 10 CUPS 950 mg glass', draw(lt, d, t, blit) {
      ST.A.setLevel(lerp(0.02, 0.4, eo(seg(lt, fh - 0.5, fh + 0.3)))); ST.B.setLevel(lerp(0.02, 0.95, eo(seg(lt, 0, 0.9))));
      cam.position.copy(lerpV(V3(0.05, 0.4, 1.6), V3(0.0, 0.3, 1.3), eio(lt / d))); cam.lookAt(0, 0.15, 0); E.render(ST.scene, cam, { ...LLOOK, focus: cam.position.length() }); blit();
      const [ax] = screen(V3(-0.12, 0, 0), cam), [bx] = screen(V3(0.12, 0, 0), cam);
      pill('10 CUPS: 950 mg', bx, 1180, eob(seg(lt, 0.1, 0.35)), '#FFD43B', 'rgba(12,14,20,0.8)', 50);
      pill('LIMIT: 400 mg', ax, 1180, eob(seg(lt, lm - 0.3, lm)), '#7CF29A', 'rgba(12,14,20,0.8)', 50);
      pill('×2+', 540, 400, eob(seg(lt, 0.05, 0.3)), '#FF5A5A', 'rgba(12,14,20,0.8)', 110);
    } });
    cue(db, 'whoosh'); cue(db + 0.1, 'bubbles', { dur: 1.2, gain: 0.4 }); cue(db + 0.15, 'slam', { gain: 0.5 }); cue(db + lm, 'pop', { gain: 0.5 }); }

  // 3 · caffeine streams into the x-ray brain; on "blocks" the sleepy blue switches to bright awake
  { const st = cut(2), bl = Wd('blocks', 2) - st, sl = Wd('sleepy', 2) - st;
    add({ id: 'S04', at: st, note: 'x-ray head: gold caffeine dots stream into the brain, sleepy blue to awake gold on blocks', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [6, 0, 0] }); const c = brainC();
      const aw = eio(seg(lt, bl - 0.1, bl + 0.4)); BR.mat.emissive.copy(SLEEPY).lerp(AWAKE, aw); BR.mat.emissiveIntensity = 0.25 + 0.25 * aw; BR.reward(0.15 + 0.4 * aw);
      caf.count = Math.floor(80 * eo(seg(lt, 0.1, 1.2)));
      for (let i = 0; i < caf.count; i++) { const ph = (rnd(i) + lt * 0.35) % 1, a = rnd(i + 3) * 6.28; const from = V3(Math.cos(a) * 0.05, -0.35, Math.sin(a) * 0.05).add(c), to = V3((rnd(i + 5) - 0.5) * 0.12, (rnd(i + 6) - 0.3) * 0.08, (rnd(i + 7) - 0.5) * 0.12).add(c);
        setI(caf, i, from.lerp(to, eo(ph)), 0.6 + 0.6 * rnd(i + 9)); } caf.instanceMatrix.needsUpdate = true;
      const a = lerp(0.65, 0.3, eio(lt / d)), r = lerp(1.05, 0.8, eio(lt / d));
      cam.position.set(c.x + Math.sin(a) * r, c.y - 0.02, c.z + Math.cos(a) * r); cam.lookAt(c.x, c.y - 0.06, c.z); xr(c, { bloom: 0.45, bloomThreshold: 0.7 }); blit();
      pill('CAFFEINE → BRAIN', 540, 330, eob(seg(lt, 0.3, 0.55)) * (lt < bl - 0.2 ? 1 : 0), '#FFD43B');
      pill('ADENOSINE: BLOCKED', 540, 330, eob(seg(lt, bl - 0.15, bl + 0.1)), '#FF5A5A', 'rgba(12,14,20,0.8)', 62);
      pill('SLEEPY SIGNAL ✕', 540, 1180, eob(seg(lt, sl - 0.25, sl)), '#9DB0FF', 'rgba(12,14,20,0.8)', 62);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 1.4, gain: 0.4 }); cue(st + bl, 'slam', { gain: 0.45 }); cue(st + sl, 'pop', { gain: 0.4 }); }

  // 4 · wide awake face → x-ray heart racing → hands shaking the mug
  { const st = cut(3), aw = Wd('awake', 3) - st, hr = Wd('heart', 3) - 0.12, ra = Wd('racing', 3) - hr, hd = Wd('hands', 3) - 0.12, sh = Wd('shake', 3) - hd;
    add({ id: 'S05', at: st, note: 'face close-up: eyes pop wide, WIDE AWAKE pill at the top', draw(lt, d, t, blit) {
      reset(); const w = eob(seg(lt, aw - 0.3, aw + 0.1)); hero.pose({ head: [-2, 4 * Math.sin(lt * 1.3), 0], lid: lerp(0.35, -0.4, w), look: [0, 0], shL: [8, 0, 14], shR: [8, 0, 14] });
      cam.position.copy(lerpV(V3(0.35, 1.66, 0.6), V3(0.2, 1.68, 0.38), eio(lt / d))); cam.lookAt(FACE); kitchenR(cam.position.distanceTo(FACE)); blit();
      pill('WIDE AWAKE', 540, 190, eob(seg(lt, aw - 0.2, aw + 0.05)), '#FFD43B', 'rgba(12,14,20,0.8)', 72);
    } });
    cue(st, 'whoosh'); cue(st + aw, 'boing', { gain: 0.4 });
    add({ id: 'S06', at: hr, note: 'x-ray chest: heart pounds faster and faster, HEART RATE pill', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, -6, 0] }); const r = eio(seg(lt, ra - 0.3, ra + 0.4)); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.35 * r);
      const b = Math.pow(Math.max(0, Math.sin(lt * (8 + 8 * r))), 6); I.heart.scale.setScalar(1 + (0.06 + 0.1 * r) * b);
      xh.group.updateMatrixWorld(true); const P = I.heart.getWorldPosition(V3(0, 0, 0)); cam.position.copy(lerpV(V3(0.45, P.y + 0.08, 1.3), V3(0.22, P.y + 0.03, 0.75), eio(lt / d))); cam.lookAt(P); xr(P); blit();
      label('HEART', 260, 1100, ...screen(I.heart.getWorldPosition(V3(0, 0, 0)), cam), eob(seg(lt, 0.1, 0.35)));
      pill('HEART RATE ↑', 540, 330, eob(seg(lt, ra - 0.2, ra + 0.05)), '#FF5A5A', 'rgba(12,14,20,0.8)', 68);
    } });
    cue(hr, 'whoosh'); cue(hr + 0.15, 'heartbeat', { gain: 0.5 }); cue(hr + ra, 'heartbeat', { gain: 0.6 });
    add({ id: 'S07', at: hd, note: 'kitchen medium: hero holds a mug that trembles, JITTERS pill', draw(lt, d, t, blit) {
      reset(); showMugs(10); const j = eio(seg(lt, 0, sh)); const p = SIP(1, 0); p.shR = [p.shR[0] + j * 1.5 * Math.sin(t * 53), p.shR[1], p.shR[2] + j * 1.5 * Math.sin(t * 41)]; p.elR += j * 2 * Math.sin(t * 67); p.lid = -0.2; p.head = [10, -4, 0]; p.look = [0, 12]; hero.pose(p); holdMug(0, j, t);
      const a = lerp(0.4, 0.2, eio(lt / d)), P = V3(0.1, 1.3, -0.5); cam.position.set(0.1 + Math.sin(a) * 1.6, 1.45, -0.5 + Math.cos(a) * 1.6); cam.lookAt(P); kitchenR(cam.position.distanceTo(P)); blit();
      pill('JITTERS', 540, 1180, eob(seg(lt, sh - 0.25, sh)) * (1 + 0.04 * Math.sin(lt * 30)), '#FFD43B', 'rgba(12,14,20,0.8)', 76);
    } });
    cue(hd, 'whoosh'); cue(hd + sh, 'sizzle', { dur: 1.0, gain: 0.25 }); }

  // 5 · stomach upset (x-ray), nervous face, bathroom trips (kidneys)
  { const st = cut(4), up = Wd('upset', 4) - st, nv = Wd('nervous', 4) - 0.12, rn = Wd('running', 4) - 0.12, bt = Wd('bathroom', 4) - rn;
    add({ id: 'S08', at: st, note: 'x-ray belly: stomach glows red and churns', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, 0, 0] }); const u = eio(seg(lt, up - 0.4, up + 0.2)); I.stomach.material.emissiveIntensity = 0.18 + 0.6 * u * (0.6 + 0.4 * Math.sin(lt * 9));
      I.stomach.scale.set(1 + 0.05 * u * Math.sin(lt * 7), 1 + 0.05 * u * Math.sin(lt * 7 + 2), 1);
      const P = V3(0.03, 1.12, 0.05); cam.position.copy(lerpV(V3(-0.5, 1.2, 1.4), V3(-0.25, 1.15, 0.85), eio(lt / d))); cam.lookAt(P); xr(P); blit();
      label('STOMACH', 780, 1100, ...screen(I.stomach.getWorldPosition(V3(0, 0, 0)), cam), eob(seg(lt, 0.1, 0.35)));
      pill('UPSET', 540, 330, eob(seg(lt, up - 0.2, up + 0.05)), '#FF5A5A', 'rgba(12,14,20,0.8)', 72);
    } });
    cue(st, 'whoosh'); cue(st + up - 0.3, 'bubbles', { dur: 1.0, gain: 0.4 });
    add({ id: 'S09', at: nv, note: 'face close-up: eyes dart left and right, NERVOUS pill at the top', draw(lt, d, t, blit) {
      reset(); const dx = Math.sign(Math.sin(lt * 5)) * 18; hero.pose({ head: [0, 3 * Math.sin(lt * 4), 0], lid: -0.15, look: [dx, 0], shL: [8, 0, 14], shR: [8, 0, 14] });
      cam.position.copy(lerpV(V3(-0.3, 1.67, 0.5), V3(-0.15, 1.68, 0.36), eio(lt / d))); cam.lookAt(FACE); kitchenR(cam.position.distanceTo(FACE)); blit();
      pill('NERVOUS', 540, 190, eob(seg(lt, 0.05, 0.3)), '#9DB0FF', 'rgba(12,14,20,0.8)', 72);
    } });
    cue(nv, 'whoosh'); cue(nv + 0.3, 'tock', { gain: 0.3 }); cue(nv + 0.9, 'tock', { gain: 0.3 });
    add({ id: 'S10', at: rn, note: 'x-ray back view: kidneys pulse, flow to the bladder, BATHROOM pill', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, 10, 0] }); KD.mat.emissiveIntensity = 0.4 + 0.4 * (0.5 + 0.5 * Math.sin(lt * 10)); KD.update(t, eo(seg(lt, 0.1, 0.5)));
      const P = V3(0, 1.08, -0.02); cam.position.copy(lerpV(V3(-0.75, 1.2, -1.35), V3(-0.4, 1.12, -0.85), eio(lt / d))); cam.lookAt(P); xr(P); blit();
      label('KIDNEYS', 300, 1150, ...screen(V3(0.065, 1.17, -0.08), cam), eob(seg(lt, 0.1, 0.35)));
      pill('BATHROOM AGAIN', 540, 330, eob(seg(lt, bt - 0.2, bt + 0.05)), '#F2C94C', 'rgba(12,14,20,0.8)', 64);
    } });
    cue(rn, 'whoosh'); cue(rn + 0.2, 'bubbles', { dur: 1.4, gain: 0.35 }); }

  // 6 · midnight: dark kitchen, wide-eyed face, clock
  { const st = cut(5), hrs = Wd('hours', 5) - st, mid = Wd('midnight', 5) - st;
    add({ id: 'S11', at: st, note: 'night: dark blue kitchen, wide eyes stare up, clock to 12', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [-14, 2 * Math.sin(lt * 0.6), 0], lid: -0.35, look: [0, -10], shL: [8, 0, 14], shR: [8, 0, 14] });
      cam.position.copy(lerpV(V3(0.45, 1.6, 0.75), V3(0.25, 1.62, 0.45), eio(lt / d))); cam.lookAt(FACE); kitchenR(cam.position.distanceTo(FACE), { exposure: 0.32, warm: -0.25, vignette: 0.7 }); blit();
      const hm = lerp(9 * 60, 24 * 60, eio(seg(lt, 0.2, mid))); clock(540, 260, eob(seg(lt, 0.1, 0.35)), Math.floor(hm / 60), hm % 60);
      pill('12:00 AM', 540, 1180, eob(seg(lt, mid - 0.2, mid + 0.05)), '#9DB0FF', 'rgba(12,14,20,0.8)', 72);
    } });
    cue(st, 'whoosh'); for (let k = 0; k < 6; k++) cue(st + 0.3 + k * 0.5, 'tock', { gain: 0.3 }); cue(st + mid, 'slam', { gain: 0.35 }); }

  // 7 · spread out = rarely dangerous (green) → chugged at once: x-ray red, warning on "seizures"
  { const st = cut(6), ad = Wd('adult', 6) - st, ch = Wd('chugged', 6) - 0.12, sz = Wd('seizures', 6) - ch;
    add({ id: 'S12', at: st, note: 'kitchen medium: hero relaxed with one mug, SPREAD OUT pill green', draw(lt, d, t, blit) {
      reset(); showMugs(10); hero.pose({ ...SIP(1, 0), head: [-2, 8 * Math.sin(lt * 0.9), 0], lid: 0.05 }); holdMug();
      const a = lerp(-0.45, -0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 2.3, 1.5, -0.6 + Math.cos(a) * 2.3); cam.lookAt(0.1, 1.3, -0.6); kitchenR(2.3); blit();
      pill('SPREAD OUT', 540, 1110, eob(seg(lt, 0.3, 0.55)), '#FFFFFF', 'rgba(12,14,20,0.8)', 56);
      pill('RARELY DANGEROUS ✓', 540, 1210, eob(seg(lt, ad - 0.5, ad - 0.2)), '#7CF29A', 'rgba(12,14,20,0.8)', 56);
    } });
    cue(st, 'whoosh'); cue(st + ad - 0.3, 'pop', { gain: 0.45 });
    add({ id: 'S13', at: ch, note: 'x-ray full body turns red, brain flashes, warning on seizures', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [2, -4, 0] }); const r = eio(seg(lt, 0.2, sz)); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.6 * r);
      const fl = lt > sz - 0.2 ? 0.5 + 0.5 * Math.sin(lt * 18) : 0; BR.mat.emissive.copy(AWAKE).lerp(RED, r); BR.mat.emissiveIntensity = 0.25 + 0.5 * fl; BR.reward(0.2 + 0.6 * fl);
      const b = Math.pow(Math.max(0, Math.sin(lt * (9 + 6 * r))), 6); I.heart.scale.setScalar(1 + 0.12 * b);
      const P = V3(0.02, 1.35, 0); cam.position.copy(lerpV(V3(-0.4, 1.45, 2.4), V3(-0.25, 1.45, 1.8), eio(lt / d))); cam.lookAt(P); xr(P); blit();
      pill('ALL AT ONCE', 540, 1110, eob(seg(lt, 0.05, 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 62);
      pill('1,200 mg FAST: SEIZURES', 540, 1210, eob(seg(lt, sz - 0.25, sz)), '#FF5A5A', 'rgba(12,14,20,0.8)', 56);
      warning(540, 860, eob(seg(lt, sz - 0.1, sz + 0.25)) * 0.8);
    } });
    cue(ch, 'whoosh'); cue(ch + 0.2, 'heartbeat', { gain: 0.5 }); cue(ch + sz - 0.3, 'alarm', { dur: 1.6, gain: 0.3 }); cue(ch + sz, 'slam', { gain: 0.5 }); }

  // 8 · only three mugs left on the island, CUP #3 = LAST ONE, pull back
  { const st = cut(7), th = Wd('three', 7) - st, ls = Wd('last', 7) - st;
    add({ id: 'S14', at: st, note: 'kitchen: seven mugs vanish, three stay, hero smiles, pull back', draw(lt, d, t, blit) {
      reset(); showMugs(10, (i) => (i < 3 ? 1 : 1 - eio(seg(lt, 0.1 + (i - 3) * 0.06, 0.4 + (i - 3) * 0.06)))); hero.pose({ head: [4, -4, 0], lid: 0.05, look: [0, 6], shL: [10, 0, 16], shR: [10, 0, 16], elL: 20, elR: 20 });
      const P = lerpV(V3(0.0, 1.05, -0.1), V3(0.05, 1.25, -0.4), eio(lt / d)); cam.position.copy(lerpV(V3(-0.25, 1.3, 1.3), V3(-0.5, 1.5, 2.5), eio(lt / d))); cam.lookAt(P); kitchenR(cam.position.distanceTo(P)); blit();
      pill('CUP #3', 540, 1110, eob(seg(lt, th - 0.2, th + 0.05)), '#FFD43B', 'rgba(12,14,20,0.8)', 64);
      pill('= LAST ONE ✓', 540, 1210, eob(seg(lt, ls - 0.2, ls + 0.05)), '#7CF29A', 'rgba(12,14,20,0.8)', 64);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'zip', { gain: 0.35 }); cue(st + th, 'pop', { gain: 0.5 }); cue(st + ls, 'plop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
