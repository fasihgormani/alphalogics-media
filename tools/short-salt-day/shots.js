// WHAT HAPPENS IF YOU EAT TOO MUCH SALT IN ONE DAY? : Deep Dive 3D shot list.
// Worlds: (A) sunny kitchen with an island (salt shaker, chips, noodles, pizza), (B) x-ray body (kidneys, heart),
// (C) inside: blood vessel with salt cubes and water drops; plus a dark studio with two salt piles in glasses.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera, lightRig } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { mesh, ellipsoid, rbox, noise3, rgb } from './core/sdf.js';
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
// ═════════ SALT PROPS ═════════
/** glass salt shaker with a silver cap (cap at +y) */
function shaker() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.085, 32), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, transparent: true, opacity: 0.35, clearcoat: 1, envMapIntensity: 1.4 }));
  body.position.y = 0.0425; g.add(body);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.029, 0.06, 32), std('#FFFFFF', 0.9, { emissive: '#DDE6F0', emissiveIntensity: 0.15 })); fill.position.y = 0.033; g.add(fill);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.03, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std('#C9CED6', 0.25, { metalness: 0.9 })); cap.position.y = 0.085; cap.scale.y = 0.7; g.add(cap);
  return shadow(g);
}
/** chips bag: puffy pillow, red with a yellow band */
function chipsBag() {
  const m = new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [0.075, 0.11, 0.012], 0.028), [[-0.12, -0.15, -0.05], [0.12, 0.15, 0.05]], 0.006, (p) => (Math.abs(p[1]) < 0.03 ? rgb('#FFD43B') : Math.abs(p[1]) > 0.115 ? rgb('#E8E8E8') : rgb('#E0352B'))), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.8 }));
  const g = new THREE.Group(); m.position.y = 0.14; m.rotation.x = -0.25; g.add(m); return shadow(g);
}
/** instant noodle cup: tapered paper cup, white with red band + lid */
function noodleCup() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); c.fillStyle = '#D8343A'; c.fillRect(0, h * 0.3, w, h * 0.4); c.fillStyle = '#FFD43B'; c.font = 'bold 40px sans-serif'; c.fillText('NOODLE', 20, h * 0.62); });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.11, 40), [std('#FFFFFF', 0.6, { map: tex }), std('#F3E6C8', 0.5), std('#FFFFFF', 0.6)]); cup.position.y = 0.055; g.add(cup);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.004, 40), std('#C9CED6', 0.3, { metalness: 0.7 })); lid.position.y = 0.112; g.add(lid);
  return shadow(g);
}
/** pizza on a plate */
function pizza() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.012, 48), std('#FFFFFF', 0.3)); plate.position.y = 0.006; g.add(plate);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.016, 48), std('#E0A050', 0.7)); base.position.y = 0.02; g.add(base);
  const sauce = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.004, 48), std('#F2C24E', 0.6)); sauce.position.y = 0.029; g.add(sauce);
  const pep = std('#B8283A', 0.5); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.065 : 0; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.005, 20), pep); s.position.set(Math.cos(a) * r, 0.032, Math.sin(a) * r); g.add(s); }
  return shadow(g);
}
/** kitchen island in front of the hero */
function island(scene) {
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.5), std('#5F8F7E', 0.55)); cab.position.set(0.1, 0.45, -0.1); scene.add(shadow(cab));
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.6), new THREE.MeshPhysicalMaterial({ color: '#F2EEE6', roughness: 0.25, clearcoat: 0.6 })); top.position.set(0.1, 0.925, -0.1); scene.add(shadow(top));
}
/** salt grains (instanced cubes) */
function grains(scene, n, size = 0.004) { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size, size), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.2, emissive: '#E8F4FF', emissiveIntensity: 0.35 }), n); m.count = 0; scene.add(m); return m; }
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _V = new THREE.Vector3(), _S = new THREE.Vector3();
function setI(I, i, x, y, z, s, rx = 0, ry = 0) { _V.set(x, y, z); _E.set(rx, ry, 0); _Q.setFromEuler(_E); _S.setScalar(s); _M.compose(_V, _Q, _S); I.setMatrixAt(i, _M); }

// ═════════ STUDIO: two glasses with a heap of salt in each ═════════
function studio(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5;
  scene.background = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16324F'); gr.addColorStop(1, '#0A1626'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const table = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.1, 64), new THREE.MeshPhysicalMaterial({ color: '#4A6A86', roughness: 0.45, clearcoat: 0.5 })); table.position.y = -0.05; table.receiveShadow = true; scene.add(table);
  lightRig(scene, { key: '#FFF1DE', keyI: 2.4, keyPos: [1.5, 3, 2.5], target: [0, 0.1, 0], shadowBox: 1.2, hemiI: 0.6, sky: '#CFE6FF', ground: '#203040', rimCol: '#7FD0FF', rimI: 2.4 });
  const mk = (x) => { const b = makeGlass(0.1, 0.24, '#FFFFFF'); b.liquid.visible = false; b.group.position.x = x; b.group.traverse((o) => (o.castShadow = true)); scene.add(b.group); return b; };
  const A = mk(-0.14), B = mk(0.14);
  const cubeG = new THREE.BoxGeometry(0.02, 0.02, 0.02), cubeM = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.25, clearcoat: 1, emissive: '#BFE8FF', emissiveIntensity: 0.2 });
  const SA = new THREE.InstancedMesh(cubeG, cubeM, 400), SB = new THREE.InstancedMesh(cubeG, cubeM, 400); scene.add(SA, SB);
  const heap = (I, cx, n, hmax, seed) => { I.count = n; for (let i = 0; i < n; i++) { const y = hmax * (1 - Math.cbrt(rnd(i * 3 + seed))), r = 0.082 * Math.sqrt(rnd(i * 3 + seed + 1)) * (1 - y / hmax), a = rnd(i * 3 + seed + 2) * 6.28; setI(I, i, cx + Math.cos(a) * r, 0.03 + y, Math.sin(a) * r, 0.8 + rnd(i + 7) * 0.5, i, i * 0.7); } I.instanceMatrix.needsUpdate = true; };
  return { scene, A, B, update(nA, nB) { heap(SA, A.group.position.x, Math.floor(nA), 0.08, 1); heap(SB, B.group.position.x, Math.floor(nB), 0.16, 5); } };
}
/** 2D pressure gauge */
function gauge(x, y, s, k, title = 'BLOOD PRESSURE') {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  ctx.fillStyle = 'rgba(12,14,20,0.85)'; ctx.beginPath(); ctx.roundRect(-230, -200, 460, 330, 40); ctx.fill();
  const a0 = Math.PI * 1.1, a1 = Math.PI * 1.9;
  for (let i = 0; i < 30; i++) { const u = i / 30, a = a0 + (a1 - a0) * u; ctx.strokeStyle = u < 0.45 ? '#7CF29A' : u < 0.7 ? '#FFD43B' : '#FF4A4A'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, 40, 160, a, a + (a1 - a0) / 30 + 0.005); ctx.stroke(); }
  const an = a0 + (a1 - a0) * clamp(k); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(Math.cos(an) * 135, 40 + Math.sin(an) * 135); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 40, 18, 0, 6.29); ctx.fill();
  ctx.font = '800 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 0, 100);
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 }, VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.6, bloomThreshold: 0.5, focus: 3.2 };
  const LLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.45, bloomThreshold: 0.6 };

  // ── the world ──
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#3D7DD8', pants: '#2E3440', hair: '#2B1C12', skin: '#D9A07E' }); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group); island(K.scene);
  const shk = shaker(); K.scene.add(shk); const grn = grains(K.scene, 60);
  const bag = chipsBag(), cup = noodleCup(), pz = pizza(); K.scene.add(bag, cup, pz);
  bag.position.set(-0.32, 0.95, 0.02); bag.rotation.y = 0.35; cup.position.set(-0.05, 0.95, 0.04); pz.position.set(0.3, 0.95, 0.0);
  const glass = makeGlass(0.035, 0.1, '#8FD8F5'); K.scene.add(shadow(glass.group));
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat); const I = SETS.insides(); xh.spine.add(I.group); const KD = kidneys(); xh.spine.add(KD.group); X.scene.add(xh.group);
  const VS = SETS.vessel(E); const saltV = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.2, emissive: '#DDEFFF', emissiveIntensity: 0.08 }), 60); saltV.count = 0; VS.scene.add(saltV);
  VS.scene.traverse((o) => { if (o.isInstancedMesh && o.geometry.type === 'SphereGeometry') { o.material.color.set('#7FD3F5'); o.material.emissive.set('#2C8FC0'); o.material.emissiveIntensity = 0.3; o.material.opacity = 0.8; } });
  const ST = studio(E);
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B');
  const props = (b, c, p) => { bag.visible = b > 0.01; bag.scale.setScalar(Math.max(0.001, b)); cup.visible = c > 0.01; cup.scale.setScalar(Math.max(0.001, c)); pz.visible = p > 0.01; pz.scale.setScalar(Math.max(0.001, p)); };
  const reset = () => { bag.position.set(-0.08, 0.95, 0.02); bag.rotation.y = 0.35; pz.position.copy(PZ); hero.pose({}); hero.head.scale.setScalar(1); shk.visible = false; grn.count = 0; glass.group.visible = false; props(0, 0, 1); VS.scene.scale.set(1, 1, 1);
    xh.pose({}); xmat.uniforms.uCol.value.copy(CYAN); I.heart.scale.setScalar(1); I.stomach.material.emissiveIntensity = 0.18; KD.mat.emissiveIntensity = 0.25; KD.update(0, 0); };
  const kitchenR = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.6);
  const handPt = (off = V3(0, -0.36, 0.04)) => { hero.group.updateMatrixWorld(true); const p = off.clone(); hero.arm.R.el.localToWorld(p); return p; };
  const holdGlass = () => { glass.group.visible = true; glass.group.position.copy(handPt()).add(V3(0, -0.03, 0)); glass.group.rotation.set(0, 0, 0); };
  const sM = new THREE.Matrix4(), sQ = new THREE.Quaternion(), sE = new THREE.Euler(), sV = new THREE.Vector3(), sS = new THREE.Vector3();
  const saltInVessel = (t, camZ, k) => { saltV.count = Math.floor(60 * k);
    for (let i = 0; i < saltV.count; i++) { const a = rnd(i) * 6.28 + t * 0.2, r = 0.3 + rnd(i + 1) * 1.0; sV.set(Math.cos(a) * r, Math.sin(a) * r, camZ - 1.2 - ((rnd(i + 2) * 22 + t * 2.0) % 22)); sE.set(t + i, t * 0.6 + i, 0); sQ.setFromEuler(sE); sS.setScalar(0.7 + rnd(i + 3) * 0.6); sM.compose(sV, sQ, sS); saltV.setMatrixAt(i, sM); } saltV.instanceMatrix.needsUpdate = true; };
  // shaking pose: right arm forward over the pizza, the shaker upside down in the hand
  const SHAKE = (sh) => ({ head: [14, 4, 0], lid: 0.15, look: [0, 12], shR: [42 + 6 * sh, -12, 8], elR: 38 + 10 * sh, shL: [10, 0, 16], elL: 20, spine: [4, 0, 0] });
  hero.pose(SHAKE(0)); const PZ = (() => { const h = handPt(); return V3(h.x, 0.95, h.z); })(); hero.pose({});
  const shakeSalt = (t, on) => { const h = handPt(V3(0, -0.34, 0.04)); shk.visible = true; shk.position.copy(h).add(V3(0, 0.04, 0)); shk.rotation.set(Math.PI * 0.92, 0, 0.1);
    grn.count = on ? 60 : 0; const top = h.y - 0.05, bot = 0.985; for (let i = 0; i < grn.count; i++) { const ph = (rnd(i) + t * 1.6) % 1; setI(grn, i, h.x + (rnd(i + 2) - 0.5) * 0.03, top - ph * (top - bot), h.z + 0.01 + (rnd(i + 3) - 0.5) * 0.03, 1, t + i, i); } grn.instanceMatrix.needsUpdate = true; };

  // 1 · HOOK: hero shakes salt over a pizza, push in to the face
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'kitchen: hero shakes salt over pizza, push in', draw(lt, d, t, blit) {
      reset(); const sh = Math.sin(lt * 16); hero.pose(SHAKE(sh)); shakeSalt(t, true);
      const P = lerpV(V3(0.25, 1.15, -0.25), V3(0.12, 1.5, -0.55), eio(lt / d));
      cam.position.copy(lerpV(V3(0.9, 1.45, 2.4), V3(0.45, 1.5, 1.05), eio(lt / d))); cam.lookAt(P); kitchenR(cam.position.distanceTo(P)); blit();
    } });
    cue(st + 0.1, 'sizzle', { dur: 2.4, gain: 0.3 }); cue(st + 0.1, 'slide', { dur: 1.6, gain: 0.35 }); }

  // 2 · chips, noodles, pizza pop onto the island, salt counter climbs; cut on "ten" to two salt heaps
  { const st = cut(1), wc = Wd('chips', 1) - st, wn = Wd('noodles', 1) - st, wp = Wd('pizza', 1) - st, ten = Wd('ten', 1) - 0.1;
    add({ id: 'S02', at: st, note: 'island close: chips, noodles, pizza pop in, salt grams counter', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [18, 0, 0], look: [0, 14], lid: 0.1, shL: [12, 0, 18], shR: [12, 0, 18], elL: 25, elR: 25 });
      bag.position.set(-0.13, 0.95, -0.2); bag.rotation.y = 0.2; cup.position.set(0.16, 0.95, -0.18); pz.position.set(0.02, 0.95, 0.05);
      const kb = eob(seg(lt, wc - 0.3, wc + 0.05)), kc = eob(seg(lt, wn - 0.05, wn + 0.3)), kp = eob(seg(lt, wp - 0.05, wp + 0.3)); props(kb, kc, kp);
      const P = V3(0.0, 1.03, -0.07); cam.position.copy(lerpV(V3(-0.2, 2.15, 1.75), V3(0.08, 2.0, 1.5), eio(lt / d))); cam.lookAt(P); kitchenR(cam.position.distanceTo(P)); blit();
      const g = lt < wn ? 1 : lt < wp ? 5 : 10; const s = lt > wc - 0.1 ? eob(seg(lt, wc - 0.1, wc + 0.15)) : 0;
      pill(`SALT: ${g} g`, 540, 330, s * (1 + 0.06 * Math.max(0, 1 - Math.abs(lt - wn) * 5) + 0.06 * Math.max(0, 1 - Math.abs(lt - wp) * 5)), '#FFFFFF', 'rgba(12,14,20,0.8)', 70);
    } });
    cue(st, 'whoosh'); cue(st + wc, 'pop', { gain: 0.6 }); cue(st + wn, 'pop', { gain: 0.6 }); cue(st + wp, 'pop', { gain: 0.6 });
    const db = Wd('double', 1) - ten, lm = Wd('limit', 1) - ten;
    add({ id: 'S03', at: ten, note: 'studio: LIMIT 5 g heap vs TODAY 10 g heap, x2', draw(lt, d, t, blit) {
      ST.update(200 * eo(seg(lt, 0, 0.5)), 400 * eo(seg(lt, 0.1, 0.9)));
      cam.position.copy(lerpV(V3(0.05, 0.42, 1.75), V3(0.0, 0.3, 1.45), eio(lt / d))); cam.lookAt(0, 0.1, 0); E.render(ST.scene, cam, { ...LLOOK, bloom: 0.15, bloomThreshold: 0.95, exposure: 0.85, focus: cam.position.length() }); blit();
      const [ax] = screen(V3(-0.14, 0, 0), cam), [bx] = screen(V3(0.14, 0, 0), cam);
      pill('TODAY 10 g', bx, 1180, eob(seg(lt, 0.1, 0.35)), '#FFD43B', 'rgba(12,14,20,0.8)', 58);
      pill('LIMIT 5 g', ax, 1180, eob(seg(lt, lm - 0.3, lm)), '#7CF29A', 'rgba(12,14,20,0.8)', 58);
      pill('×2', 540, 400, eob(seg(lt, db - 0.1, db + 0.15)), '#FF5A5A', 'rgba(12,14,20,0.8)', 110);
    } });
    cue(ten, 'whoosh'); cue(ten + 0.1, 'sparkle', { dur: 0.9, gain: 0.4 }); cue(ten + db, 'slam', { gain: 0.5 }); cue(ten + lm, 'pop', { gain: 0.5 }); }

  // 3 · salt in the blood (vessel), cut on "brain" to hero drinking: THIRST
  { const st = cut(2), br = Wd('brain', 2) - 0.15, th = Wd('thirst', 2) - br;
    add({ id: 'S04', at: st, note: 'inside a vessel: salt cubes drift with red cells', draw(lt, d, t, blit) {
      reset(); VS.update(t, -lt * 1.4, 0, 0); saltInVessel(t, -lt * 1.4, eo(seg(lt, 0, 0.7))); cam.position.set(0, 0, -lt * 1.4); cam.lookAt(0.12, -0.06, -lt * 1.4 - 5); E.render(VS.scene, cam, { ...VLOOK, bloom: 0.35, bloomThreshold: 0.85 }); blit();
      pill('SALT IN BLOOD ↑', 540, 330, eob(seg(lt, 0.2, 0.45)), '#FFFFFF');
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: br - st, gain: 0.4 });
    add({ id: 'S05', at: br, note: 'kitchen: hero lifts a glass of water and drinks, THIRST pill', draw(lt, d, t, blit) {
      reset(); props(0, 0, 0); const k = eio(seg(lt, 0.0, 0.7)), sip = eio(seg(lt, th - 0.2, th + 0.5));
      hero.pose({ head: [6 - 14 * sip, -4, 0], lid: 0.15 + 0.3 * sip, look: [0, 0], shR: [10 + 30 * k + 12 * sip, -10 * k - 8 * sip, 12], elR: 20 + 70 * k + 25 * sip, shL: [10, 0, 16], elL: 20 });
      holdGlass(); glass.setLevel(0.85 - 0.3 * sip); glass.group.rotation.x = -0.5 * sip;
      const a = lerp(0.45, 0.2, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 1.7, 1.55, -0.6 + Math.cos(a) * 1.7); cam.lookAt(0.1, 1.45, -0.6); kitchenR(1.7); blit();
      pill('THIRST ↑', 540, 1180, eob(seg(lt, th - 0.25, th)) * (1 + 0.05 * Math.sin(lt * 9)), '#7FD3F5', 'rgba(12,14,20,0.8)', 76);
    } });
    cue(br, 'whoosh'); cue(br + th + 0.1, 'gulp', { gain: 0.6 }); }

  // 4 · body holds water, vessel swells, pressure gauge climbs
  { const st = cut(3), wt = Wd('water', 3) - st, pr = Wd('pressure', 3) - st;
    add({ id: 'S06', at: st, note: 'vessel fills with water drops and swells; gauge on "pressure"', draw(lt, d, t, blit) {
      reset(); const w = eo(seg(lt, wt - 0.4, wt + 0.8)); VS.update(t, -lt * 1.2, w, 0); const sw = 1 + 0.18 * eio(seg(lt, wt, pr + 0.5)); VS.scene.scale.set(sw, sw, 1);
      cam.position.set(0, 0, -lt * 1.2); cam.lookAt(-0.1, 0.05, -lt * 1.2 - 5); E.render(VS.scene, cam, { ...VLOOK, bloom: 0.35, bloomThreshold: 0.85 }); blit();
      pill('EXTRA WATER', 540, 1180, eob(seg(lt, wt - 0.2, wt + 0.05)), '#7FD3F5');
      gauge(540, 420, eob(seg(lt, pr - 0.35, pr - 0.05)), lerp(0.35, 0.82, eio(seg(lt, pr, pr + 0.9))) + 0.015 * Math.sin(lt * 20));
    } });
    cue(st, 'whoosh'); cue(st + wt - 0.3, 'bubbles', { dur: 1.6, gain: 0.5 }); cue(st + pr - 0.2, 'pop', { gain: 0.5 }); cue(st + pr + 0.2, 'slide', { dur: 0.9, gain: 0.4 }); }

  // 5 · puffy next morning: face close-up, cheeks swell, sleepy lids
  { const st = cut(4), pf = Wd('puffy', 4) - st;
    add({ id: 'S07', at: st, note: 'morning face close-up, face puffs up', draw(lt, d, t, blit) {
      reset(); props(0, 0, 0); const p = eio(seg(lt, 0.3, pf + 0.3)); hero.head.scale.set(1 + 0.08 * p, 1 + 0.02 * p, 1 + 0.06 * p);
      hero.pose({ head: [2, -6 + 3 * Math.sin(lt * 0.7), 2], lid: 0.3 + 0.1 * p, look: [0, 0], shL: [8, 0, 14], shR: [8, 0, 14] });
      cam.position.copy(lerpV(V3(0.4, 1.64, 0.75), V3(0.22, 1.66, 0.5), eio(lt / d))); cam.lookAt(FACE); kitchenR(cam.position.distanceTo(FACE), { exposure: 0.92, warm: 0.12 }); blit();
      pill('NEXT MORNING', 540, 180, eob(seg(lt, 0.1, 0.35)), '#FFD43B', 'rgba(12,14,20,0.8)', 52);
      pill('PUFFY', 540, 300, eob(seg(lt, pf - 0.2, pf + 0.05)), '#7FD3F5', 'rgba(12,14,20,0.8)', 70);
    } });
    cue(st, 'whoosh'); cue(st + pf, 'boing', { gain: 0.4 }); }

  // 6 · kidneys work overtime: x-ray back view, kidneys glow, flow to the bladder
  { const st = cut(5), ov = Wd('overtime', 5) - st, fl = Wd('flushing', 5) - st;
    add({ id: 'S08', at: st, note: 'x-ray back view: kidneys pulse, urine flows to the bladder', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, 10, 0] }); const pulse = lt > ov ? 0.5 + 0.5 * Math.sin(lt * 10) : 0.3; KD.mat.emissiveIntensity = 0.3 + 0.6 * pulse; KD.update(t, lt > fl ? eo(seg(lt, fl, fl + 0.4)) : 0);
      const P = V3(0, 1.08, -0.02); cam.position.copy(lerpV(V3(-0.75, 1.2, -1.35), V3(-0.4, 1.12, -0.85), eio(lt / d))); cam.lookAt(P); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P) }); blit();
      label('KIDNEYS', 300, 1150, ...screen(V3(0.065, 1.17, -0.08), cam), eob(seg(lt, 0.2, 0.45)));
      pill('SALT OUT →', 540, 330, eob(seg(lt, fl - 0.1, fl + 0.15)), '#F2C94C');
    } });
    cue(st, 'whoosh'); cue(st + ov, 'heartbeat', { gain: 0.4 }); cue(st + fl, 'bubbles', { dur: 1.6, gain: 0.4 }); }

  // 7 · one day is fine (hero smiles, green pill) → every day: x-ray heart strains, body turns red
  { const st = cut(6), ev = Wd('every', 6) - 0.15, hu = Wd('hurt', 6) - st, pr = Wd('pressure', 6) - ev, ht = Wd('heart', 6) - ev;
    add({ id: 'S09', at: st, note: 'kitchen medium: hero relaxed, 1 DAY = OK pill', draw(lt, d, t, blit) {
      reset(); props(0, 0, 0); hero.pose({ head: [-2, 8 * Math.sin(lt * 0.9), 0], lid: 0.05, look: [0, 0], shL: [10, 0, 18], shR: [10, 0, 18], elL: 22, elR: 22 });
      const a = lerp(-0.45, -0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 2.3, 1.5, -0.6 + Math.cos(a) * 2.3); cam.lookAt(0.1, 1.35, -0.6); kitchenR(2.3); blit();
      pill('1 SALTY DAY = OK ✓', 540, 1180, eob(seg(lt, hu - 0.3, hu)), '#7CF29A', 'rgba(12,14,20,0.8)', 62);
    } });
    cue(st, 'whoosh'); cue(st + hu, 'pop', { gain: 0.5 });
    add({ id: 'S10', at: ev, note: 'x-ray chest: heart pounds, body shifts cyan to red, warning', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, -6, 0] }); const r = eio(seg(lt, pr - 0.3, ht)); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.55 * r);
      const b = Math.pow(Math.max(0, Math.sin(lt * (7 + 5 * r))), 6); I.heart.scale.setScalar(1 + (0.06 + 0.08 * r) * b);
      const P = V3(0.03, 1.3, 0.02); cam.position.copy(lerpV(V3(0.6, 1.4, 1.6), V3(0.25, 1.33, 0.85), eio(lt / d))); cam.lookAt(P); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P) }); blit();
      pill('EVERY DAY', 540, 330, eob(seg(lt, 0.05, 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 56);
      pill('PRESSURE HIGH', 540, 1150, eob(seg(lt, pr - 0.2, pr + 0.05)), '#FF5A5A', 'rgba(12,14,20,0.8)', 64);
      warning(540, 520, eob(seg(lt, ht - 0.1, ht + 0.25)) * 0.8);
    } });
    cue(ev, 'whoosh'); cue(ev + 0.2, 'heartbeat', { gain: 0.5 }); cue(ev + pr, 'alarm', { dur: 1.6, gain: 0.3 }); cue(ev + ht, 'slam', { gain: 0.5 }); }

  // 8 · next time, grab water: chips on the island, hero raises a glass of water, camera pulls back
  { const st = cut(7), wa = Wd('water', 7) - st;
    add({ id: 'S11', at: st, note: 'kitchen: chips on island, hero raises a glass of water, pull back', draw(lt, d, t, blit) {
      reset(); props(0, 0, 0); const k = eio(seg(lt, wa - 0.8, wa + 0.1));
      hero.pose({ head: [4, -4, 0], lid: 0.05, look: [0, 0], shR: [10 + 40 * k, -12 * k, 12], elR: 20 + 75 * k, shL: [10, 0, 16], elL: 20 });
      holdGlass(); glass.setLevel(0.85);
      const P = V3(0.05, 1.3, -0.45); cam.position.copy(lerpV(V3(-0.3, 1.4, 1.2), V3(-0.55, 1.55, 2.4), eio(lt / d))); cam.lookAt(P); kitchenR(cam.position.distanceTo(P)); blit();
      pill('+ WATER', 540, 1180, eob(seg(lt, wa - 0.2, wa + 0.05)), '#7FD3F5', 'rgba(12,14,20,0.8)', 76);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + wa, 'plop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
