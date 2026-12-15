// WHAT HAPPENS IF YOU EAT ONLY SUGAR FOR A WEEK? : Deep Dive 3D shot list.
// Worlds: (A) sunny kitchen with an island (sugar shaker, donut, sugar cubes, candy), (B) x-ray body (pancreas, liver, muscles),
// (C) inside a blood vessel with sugar cubes and gold insulin; (D) dark studio with a giant molar, bacteria and acid.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera, lightRig } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { mesh, ellipsoid, rbox, capsule, sphere, smin, rgb } from './core/sdf.js';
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
/** glass salt shaker with a silver cap (cap at +y) */
function shaker() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.085, 32), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, transparent: true, opacity: 0.35, clearcoat: 1, envMapIntensity: 1.4 }));
  body.position.y = 0.0425; g.add(body);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.029, 0.06, 32), std('#FFFFFF', 0.9, { emissive: '#DDE6F0', emissiveIntensity: 0.15 })); fill.position.y = 0.033; g.add(fill);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.03, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std('#C9CED6', 0.25, { metalness: 0.9 })); cap.position.y = 0.085; cap.scale.y = 0.7; g.add(cap);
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

// ═════════ SUGAR PROPS ═════════
/** donut with pink icing and sprinkles */
function donut() {
  const g = new THREE.Group();
  const dough = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.024, 24, 48), std('#D9A05B', 0.65)); dough.rotation.x = Math.PI / 2; dough.position.y = 0.024; g.add(dough);
  const ice = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.021, 24, 48, Math.PI * 2), new THREE.MeshPhysicalMaterial({ color: '#FF7FB0', roughness: 0.25, clearcoat: 0.9 })); ice.rotation.x = Math.PI / 2; ice.position.y = 0.032; ice.scale.z = 0.8; g.add(ice);
  const cols = ['#FFFFFF', '#FFD43B', '#4FD1E8', '#7CF29A', '#8B5CF6'];
  for (let i = 0; i < 26; i++) { const a = rnd(i + 40) * 6.28, r = 0.03 + rnd(i + 41) * 0.03; const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.0022, 0.008, 4, 6), std(cols[i % 5], 0.4)); s.position.set(Math.cos(a) * r, 0.052, Math.sin(a) * r); s.rotation.set(Math.PI / 2, 0, rnd(i + 42) * 6.28); g.add(s); }
  return shadow(g);
}
/** plate with a stack of sugar cubes */
function cubePlate() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.01, 48), std('#FFFFFF', 0.3)); plate.position.y = 0.005; g.add(plate);
  const cm = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.6, emissive: '#EEF6FF', emissiveIntensity: 0.12 });
  const sp = [[-0.03, 0, -0.02], [0.0, 0, -0.02], [0.03, 0, -0.02], [-0.015, 0, 0.012], [0.015, 0, 0.012], [-0.015, 1, -0.02], [0.015, 1, -0.02], [0, 1, 0.01], [0, 2, -0.005]];
  sp.forEach(([x, l, z], i) => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.026), cm); c.position.set(x, 0.023 + l * 0.026, z); c.rotation.y = (rnd(i) - 0.5) * 0.5; g.add(c); });
  return shadow(g);
}
/** wrapped candy */
function candy(col = '#E0352B') {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.2, clearcoat: 1 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.02, 24, 16), m); b.scale.set(1.3, 1, 1); g.add(b);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.022, 16), m); c.rotation.z = s * Math.PI / 2; c.position.x = s * 0.034; g.add(c); }
  g.position.y = 0.02; const o = new THREE.Group(); o.add(g); return shadow(o);
}
/** pancreas, liver (with fat droplets), insulin particles, biceps for the x-ray body */
function sugarOrgans(xh) {
  const org = (col, ei = 0.3) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.8, emissive: col, emissiveIntensity: ei });
  const panM = org('#F2B84B', 0.3);
  const pan = new THREE.Mesh(mesh((p) => smin(capsule(p, [-0.07, -0.005, 0], [0.06, 0.012, 0], 0.016, 0.009), sphere(p, [-0.075, -0.01, 0], 0.024), 0.02), [[-0.11, -0.05, -0.04], [0.09, 0.05, 0.04]], 0.004), panM);
  pan.position.set(0.0, 0.13, 0.02); xh.spine.add(pan);
  const livM = org('#A8403A', 0.25); livM.transparent = true; livM.opacity = 0.6; livM.depthWrite = false;
  const liv = new THREE.Mesh(mesh((p) => smin(ellipsoid(p, [-0.03, 0, 0], [0.085, 0.055, 0.06]), ellipsoid(p, [0.05, 0.01, 0.0], [0.05, 0.03, 0.04]), 0.03), [[-0.13, -0.08, -0.08], [0.12, 0.08, 0.08]], 0.004), livM);
  liv.position.set(-0.05, 0.27, 0.03); liv.rotation.z = -0.15; xh.spine.add(liv);
  const NF = 40, fat = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 14, 10), new THREE.MeshPhysicalMaterial({ color: '#FFD23F', roughness: 0.3, emissive: '#FFB800', emissiveIntensity: 0.5 }), NF); liv.add(fat);
  const NI = 50, ins = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFD75A' }), NI); xh.spine.add(ins);
  const musM = org('#E0485A', 0.35), mus = [];
  for (const k of ['L', 'R']) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), musM); m.position.set(0, -0.12, 0.012); m.userData.base = V3(0.04, 0.085, 0.04); xh.arm[k].sh.add(m); mus.push(m); }
  const NA = 30, amino = new THREE.InstancedMesh(new THREE.SphereGeometry(0.005, 8, 6), new THREE.MeshBasicMaterial({ color: '#FF8FA0' }), NA); xh.arm.R.sh.add(amino);
  const setFat = (k) => { for (let i = 0; i < NF; i++) { const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i + 1)), y = (rnd(i + 2) - 0.5) * 0.06; const s = clamp(k * 1.6 - rnd(i + 3) * 0.6) * (0.6 + rnd(i + 4) * 0.8); setI(fat, i, -0.03 + Math.cos(a) * r * 0.07, y, Math.sin(a) * r * 0.045, Math.max(0.0001, s)); } fat.instanceMatrix.needsUpdate = true; };
  const setIns = (t, k) => { for (let i = 0; i < NI; i++) { const ph = (rnd(i) + t * 0.35) % 1, a = rnd(i + 5) * 6.28, b = (rnd(i + 6) - 0.5) * 2.4, r = 0.03 + ph * 0.3; setI(ins, i, Math.cos(a) * r, 0.13 + Math.sin(b) * r * 0.9, 0.03 + Math.sin(a) * r * 0.3, Math.max(0.0001, k * (1 - ph * 0.5))); } ins.instanceMatrix.needsUpdate = true; };
  const setMus = (k, t, shed) => { mus.forEach((m) => { const b = m.userData.base; m.scale.set(b.x * k, b.y * (0.8 + 0.2 * k), b.z * k); });
    for (let i = 0; i < NA; i++) { const ph = (rnd(i) + t * 0.5) % 1; setI(amino, i, 0.03 + ph * 0.08 + (rnd(i + 1) - 0.5) * 0.03, -0.12 + (rnd(i + 2) - 0.5) * 0.1 + ph * 0.1, 0.03 + (rnd(i + 3) - 0.5) * 0.04, Math.max(0.0001, shed * (1 - ph))); } amino.instanceMatrix.needsUpdate = true; };
  return { pan, panM, liv, livM, mus, musM, setFat, setIns, setMus, reset() { panM.emissiveIntensity = 0.3; livM.emissiveIntensity = 0.25; setFat(0); setIns(0, 0); setMus(1, 0, 0); mus.forEach((m) => (m.visible = false)); } };
}

// ═════════ TOOTH STUDIO: giant molar, bacteria, sugar, acid ═════════
function toothStudio(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5;
  scene.background = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1B1638'); gr.addColorStop(1, '#0B0A1A'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  lightRig(scene, { key: '#FFF1DE', keyI: 2.4, keyPos: [1.2, 3, 2.2], target: [0, 0.1, 0], shadowBox: 1, hemiI: 0.6, sky: '#E6DCFF', ground: '#301830', rimCol: '#B48CFF', rimI: 2.2 });
  const gum = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 64), new THREE.MeshPhysicalMaterial({ color: '#E8828F', roughness: 0.4, clearcoat: 0.6 })); gum.position.y = -0.06; gum.receiveShadow = true; scene.add(gum);
  const tooth = new THREE.Mesh(mesh((p) => { let d = rbox(p, [0, 0.1, 0], [0.11, 0.07, 0.1], 0.06);
    for (const [cx, cz] of [[-0.05, -0.045], [0.05, -0.045], [-0.05, 0.045], [0.05, 0.045]]) d = smin(d, sphere(p, [cx, 0.17, cz], 0.045), 0.04);
    for (const cx of [-0.05, 0.05]) d = smin(d, capsule(p, [cx, 0.05, 0], [cx * 1.1, -0.1, 0], 0.045, 0.025), 0.03); return d; },
    [[-0.2, -0.15, -0.18], [0.2, 0.25, 0.18]], 0.006), new THREE.MeshPhysicalMaterial({ color: '#E9DFC8', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 }));
  tooth.castShadow = true; scene.add(tooth);
  // the top of the crown: y ≈ 0.2, cusps at ±0.05
  const NB = 18, bac = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.011, 0.024, 6, 10), new THREE.MeshPhysicalMaterial({ color: '#6BDB4A', roughness: 0.3, clearcoat: 0.8, emissive: '#3FA02A', emissiveIntensity: 0.35 }), NB); scene.add(bac);
  const NS = 30, sug = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.014, 0.014), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.4, emissive: '#EEF6FF', emissiveIntensity: 0.3 }), NS); scene.add(sug);
  const NA = 50, acid = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#D8FF3A', roughness: 0.1, transparent: true, opacity: 0.85, emissive: '#B8E020', emissiveIntensity: 0.6 }), NA); scene.add(acid);
  const NP = 9, pits = new THREE.InstancedMesh(new THREE.SphereGeometry(0.016, 12, 8), new THREE.MeshStandardMaterial({ color: '#8A6A3A', roughness: 0.9 }), NP); scene.add(pits);
  const topY = (x, z) => { let y = 0.155; for (const [cx, cz] of [[-0.05, -0.045], [0.05, -0.045], [-0.05, 0.045], [0.05, 0.045]]) { const d2 = (x - cx) ** 2 + (z - cz) ** 2; if (d2 < 0.045 ** 2) y = Math.max(y, 0.17 + Math.sqrt(0.045 ** 2 - d2)); } return y; };
  return { scene, update(t, kb, ks, ka, kp) {
    for (let i = 0; i < NB; i++) { const a = rnd(i) * 6.28 + t * (0.3 + rnd(i + 1) * 0.3) * (i % 2 ? 1 : -1), r = 0.02 + rnd(i + 2) * 0.07, x = Math.cos(a) * r, z = Math.sin(a) * r;
      _V.set(x, topY(x, z) + 0.008, z); _E.set(Math.PI / 2, a + Math.PI / 2, Math.sin(t * 6 + i) * 0.3); _Q.setFromEuler(_E); _S.set(1, 1 + 0.12 * Math.sin(t * 8 + i), 1).multiplyScalar(Math.max(0.0001, clamp(kb * 3 - rnd(i + 3) * 2)) * (1 + 0.15 * ka)); _M.compose(_V, _Q, _S); bac.setMatrixAt(i, _M); } bac.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NS; i++) { const land = rnd(i + 9) * 0.6, ph = clamp((ks - land * 0.6) * 2.2), x = (rnd(i + 10) - 0.5) * 0.16, z = (rnd(i + 11) - 0.5) * 0.14, y0 = topY(x, z) + 0.007, eaten = clamp(ka * 1.6 - rnd(i + 12) * 0.6);
      setI(sug, i, x, lerp(0.6, y0, eo(ph)), z, ph > 0 ? Math.max(0.0001, 1 - eaten) : 0.0001, i, i * 0.7); } sug.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NA; i++) { const ph = (rnd(i + 20) + t * 0.6) % 1, a = rnd(i + 21) * 6.28, r = 0.02 + rnd(i + 22) * 0.08, x = Math.cos(a) * r, z = Math.sin(a) * r;
      setI(acid, i, x, topY(x, z) + 0.01 + ph * 0.07, z, Math.max(0.0001, ka * (1 - ph) * (0.7 + rnd(i + 23) * 0.6))); } acid.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NP; i++) { const a = rnd(i + 30) * 6.28, r = 0.03 + rnd(i + 31) * 0.05, x = Math.cos(a) * r, z = Math.sin(a) * r; _V.set(x, topY(x, z) - 0.006, z); _Q.identity(); _S.set(1, 0.35, 1).multiplyScalar(Math.max(0.0001, clamp(kp * 2 - rnd(i + 32)))); _M.compose(_V, _Q, _S); pits.setMatrixAt(i, _M); } pits.instanceMatrix.needsUpdate = true;
  } };
}
/** 2D blood-sugar graph panel: the line is drawn up to `prog` (0..1) of a spike-then-crash curve */
const curveY = (u) => 0.3 + 0.62 * Math.exp(-(((u - 0.3) / 0.12) ** 2)) - 0.26 * Math.exp(-(((u - 0.68) / 0.1) ** 2));
function graph(x, y, s, prog, title = 'BLOOD SUGAR') {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  const w = 620, h = 300; ctx.fillStyle = 'rgba(12,14,20,0.85)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 36); ctx.fill();
  ctx.font = '800 38px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(title, -w / 2 + 34, -h / 2 + 42);
  const gx = -w / 2 + 40, gw = w - 80, gy = h / 2 - 30, gh = h - 110;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(gx, gy - gh * 0.3); ctx.lineTo(gx + gw, gy - gh * 0.3); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; let px = 0, py = 0, pv = 0;
  for (let i = 0; i <= 60 * prog; i++) { const u = i / 60, v = curveY(u); const X = gx + gw * u, Y = gy - gh * v; if (i) { ctx.strokeStyle = (v + pv) / 2 > 0.6 ? '#FF5A5A' : (v + pv) / 2 < 0.2 ? '#FFD43B' : '#7CF29A'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(X, Y); ctx.stroke(); } px = X; py = Y; pv = v; }
  if (prog > 0.01) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(px, py, 14, 0, 6.29); ctx.fill(); }
  ctx.restore();
}
/** 2D battery that drains */
function battery(x, y, s, k, text) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  ctx.fillStyle = 'rgba(12,14,20,0.85)'; ctx.beginPath(); ctx.roundRect(-250, -85, 500, 170, 34); ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-220, -50, 250, 100, 16); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(32, -20, 14, 40);
  const col = k > 0.5 ? '#7CF29A' : k > 0.2 ? '#FFD43B' : '#FF4A4A'; ctx.fillStyle = col; if (k > 0.01) ctx.fillRect(-210, -40, 230 * k, 80);
  ctx.font = '800 54px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(text, 70, 4);
  ctx.restore();
}
/** 2D stopwatch ring */
function stopwatch(x, y, s, k, text) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  ctx.fillStyle = 'rgba(12,14,20,0.85)'; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 92, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = '#D8FF3A'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 92, -Math.PI / 2, -Math.PI / 2 + 6.283 * clamp(k)); ctx.stroke();
  ctx.font = '800 50px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4);
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 }, VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.6, bloomThreshold: 0.5, focus: 3.2 };
  const LLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.45, bloomThreshold: 0.6 };

  // ── the world ──
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#E0663A', pants: '#2E3440', hair: '#2B1C12', skin: '#D9A07E' }); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group); island(K.scene);
  const shk = shaker(); K.scene.add(shk); const grn = grains(K.scene, 60);
  const dn = donut(), cp = cubePlate(), c1 = candy('#E0352B'), c2 = candy('#3D7DD8'), c3 = candy('#8B5CF6'); K.scene.add(dn, cp, c1, c2, c3);
  const handDn = donut(); K.scene.add(handDn);
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat); const I = SETS.insides(); xh.spine.add(I.group);
  I.stomach.material = I.stomach.material.clone(); I.stomach.material.transparent = true; const OR = sugarOrgans(xh); X.scene.add(xh.group);
  const VS = SETS.vessel(E); const sugV = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.3, emissive: '#DDEFFF', emissiveIntensity: 0.1 }), 70); sugV.count = 0; VS.scene.add(sugV);
  const TS = toothStudio(E);
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B'), DIM = new THREE.Color('#3A4A66');
  const FACE = V3(0.1, 1.68, -0.6);
  const handPt = (off = V3(0, -0.36, 0.04)) => { hero.group.updateMatrixWorld(true); const p = off.clone(); hero.arm.R.el.localToWorld(p); return p; };
  const SHAKE = (sh) => ({ head: [14, 4, 0], lid: 0.15, look: [0, 12], shR: [42 + 6 * sh, -12, 8], elR: 38 + 10 * sh, shL: [10, 0, 16], elL: 20, spine: [4, 0, 0] });
  hero.pose(SHAKE(0)); const DN = (() => { const h = handPt(); return V3(h.x, 0.95, h.z); })(); hero.pose({});
  const table = (on) => { dn.visible = cp.visible = c1.visible = c2.visible = c3.visible = on; dn.position.copy(DN); cp.position.set(DN.x - 0.24, 0.95, DN.z - 0.05); c1.position.set(DN.x + 0.2, 0.95, DN.z + 0.02); c2.position.set(DN.x + 0.26, 0.95, DN.z - 0.08); c3.position.set(DN.x - 0.12, 0.95, DN.z + 0.12); c1.rotation.y = 0.4; c2.rotation.y = -0.7; c3.rotation.y = 1.2; };
  const reset = () => { hero.pose({}); hero.head.scale.setScalar(1); shk.visible = false; grn.count = 0; handDn.visible = false; table(true); [dn, cp, c1, c2, c3].forEach((o) => o.scale.setScalar(1));
    xh.pose({}); xmat.uniforms.uCol.value.copy(CYAN); I.heart.scale.setScalar(1); I.stomach.material.opacity = 1; OR.reset(); };
  const kitchenR = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const shakeSugar = (t) => { const h = handPt(V3(0, -0.34, 0.04)); shk.visible = true; shk.position.copy(h).add(V3(0, 0.04, 0)); shk.rotation.set(Math.PI * 0.92, 0, 0.1);
    grn.count = 60; const top = h.y - 0.05, bot = 1.0; for (let i = 0; i < grn.count; i++) { const ph = (rnd(i) + t * 1.6) % 1; setI(grn, i, h.x + (rnd(i + 2) - 0.5) * 0.03, top - ph * (top - bot), h.z + 0.01 + (rnd(i + 3) - 0.5) * 0.03, 1, t + i, i); } grn.instanceMatrix.needsUpdate = true; };
  const sM = new THREE.Matrix4(), sQ = new THREE.Quaternion(), sE = new THREE.Euler(), sV = new THREE.Vector3(), sS = new THREE.Vector3();
  const sugarInVessel = (t, camZ, k) => { sugV.count = Math.floor(70 * k);
    for (let i = 0; i < sugV.count; i++) { const a = rnd(i) * 6.28 + t * 0.2, r = 0.3 + rnd(i + 1) * 1.0; sV.set(Math.cos(a) * r, Math.sin(a) * r, camZ - 1.2 - ((rnd(i + 2) * 22 + t * 2.0) % 22)); sE.set(t + i, t * 0.6 + i, 0); sQ.setFromEuler(sE); sS.setScalar(0.7 + rnd(i + 3) * 0.6); sM.compose(sV, sQ, sS); sugV.setMatrixAt(i, sM); } sugV.instanceMatrix.needsUpdate = true; };

  // 1 · HOOK: hero shakes sugar over a donut, sweets on the island, push in
  { const st = cut(0), wk = Wd('week', 0) - st;
    add({ id: 'S01', at: st, note: 'kitchen: hero shakes sugar over a donut, push in', draw(lt, d, t, blit) {
      reset(); const sh = Math.sin(lt * 16); hero.pose(SHAKE(sh)); shakeSugar(t);
      const P = lerpV(V3(0.25, 1.15, -0.25), V3(0.12, 1.45, -0.55), eio(lt / d));
      cam.position.copy(lerpV(V3(0.9, 1.45, 2.4), V3(0.6, 1.5, 1.6), eio(lt / d))); cam.lookAt(P); kitchenR(cam.position.distanceTo(P)); blit();
      pill('ONLY SUGAR × 7 DAYS', 540, 1180, eob(seg(lt, wk - 0.3, wk)), '#FFD43B', 'rgba(12,14,20,0.8)', 62);
    } });
    cue(st + 0.1, 'slide', { dur: 1.8, gain: 0.35 }); cue(st + 0.2, 'sparkle', { dur: 1.2, gain: 0.3 }); cue(st + wk, 'pop', { gain: 0.5 }); }

  // 2 · sugar rushes into the blood, graph spikes; cut on "pancreas" to x-ray: pancreas pumps gold insulin
  { const st = cut(1), up = Wd('up', 1) - st, pa = Wd('pancreas', 1) - 0.15, inz = Wd('insulin', 1) - pa;
    add({ id: 'S02', at: st, note: 'inside a vessel: sugar cubes stream past, blood-sugar graph spikes on "up"', draw(lt, d, t, blit) {
      reset(); VS.update(t, -lt * 1.5, 0, 0); sugarInVessel(t, -lt * 1.5, eo(seg(lt, 0, 0.8))); cam.position.set(0, 0, -lt * 1.5); cam.lookAt(0.12, -0.06, -lt * 1.5 - 5); E.render(VS.scene, cam, { ...VLOOK, bloom: 0.35, bloomThreshold: 0.85 }); blit();
      graph(540, 420, eob(seg(lt, 0.15, 0.45)), 0.12 + 0.24 * eio(seg(lt, up - 0.6, up + 0.2)));
      pill('SPIKE ↑', 540, 640, eob(seg(lt, up - 0.1, up + 0.15)), '#FF5A5A', 'rgba(12,14,20,0.8)', 64);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: pa - st, gain: 0.35 }); cue(st + up, 'slide', { dur: 0.8, gain: 0.4 });
    add({ id: 'S03', at: pa, note: 'x-ray belly: pancreas glows, gold insulin spreads', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, -6, 0] }); I.stomach.material.opacity = 0.3; const g = eo(seg(lt, 0.1, 0.6)); OR.panM.emissiveIntensity = 0.3 + 0.9 * g * (0.75 + 0.25 * Math.sin(lt * 9));
      OR.setIns(t, eo(seg(lt, inz - 0.4, inz + 0.3)));
      const P = V3(0.0, 1.1, 0.03); cam.position.copy(lerpV(V3(0.45, 1.15, 1.25), V3(0.2, 1.12, 0.75), eio(lt / d))); cam.lookAt(P); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P) }); blit();
      label('PANCREAS', 300, 1150, ...screen(V3(-0.04, 1.1, 0.05), cam), eob(seg(lt, 0.15, 0.4)));
      pill('INSULIN', 540, 330, eob(seg(lt, inz - 0.2, inz + 0.05)), '#FFD75A', 'rgba(12,14,20,0.8)', 70);
    } });
    cue(pa, 'whoosh'); cue(pa + 0.2, 'heartbeat', { gain: 0.3 }); cue(pa + inz, 'sparkle', { dur: 1.2, gain: 0.45 }); }

  // 3 · crash: graph falls, hero slumps over the island, tired and hungry
  { const st = cut(2), cr = Wd('crashes', 2) - st, sk = Wd('shaky', 2) - st, ti = Wd('tired', 2) - st, hu = Wd('hungry', 2) - st;
    add({ id: 'S04', at: st, note: 'kitchen: graph crashes, hero slumps, shaky / tired / hungry', draw(lt, d, t, blit) {
      reset(); table(false); const sl = eio(seg(lt, cr - 0.2, cr + 0.8)), shake = lt > sk && lt < ti + 0.3 ? Math.sin(lt * 40) * 1.5 : 0;
      hero.pose({ head: [6 + 22 * sl, -4 + shake, 0], lid: 0.1 + 0.55 * sl, look: [0, 8], spine: [4 + 14 * sl, 0, 0], shL: [24 * sl, 0, 16], shR: [24 * sl, 0, 16], elL: 20 + 50 * sl, elR: 20 + 50 * sl });
      const a = lerp(0.35, 0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 2.4, 1.7, -0.6 + Math.cos(a) * 2.4); cam.lookAt(0.1, 1.58, -0.6); kitchenR(2.4, { exposure: lerp(1, 0.88, sl) }); blit();
      graph(540, 330, eob(seg(lt, 0.0, 0.25)), 0.36 + 0.36 * eio(seg(lt, cr - 0.4, cr + 0.4)));
      const word = lt < ti - 0.05 ? 'SHAKY' : lt < hu - 0.05 ? 'TIRED' : 'HUNGRY';
      pill(word, 540, 560, lt > sk - 0.15 ? 1 + 0.06 * Math.max(0, 1 - Math.abs(lt - ti) * 5) + 0.06 * Math.max(0, 1 - Math.abs(lt - hu) * 5) : eob(seg(lt, sk - 0.3, sk - 0.15)), '#FFD43B', 'rgba(12,14,20,0.8)', 72);
    } });
    cue(st, 'whoosh'); cue(st + cr, 'thud', { gain: 0.45 }); cue(st + sk, 'pop', { gain: 0.4 }); cue(st + ti, 'pop', { gain: 0.4 }); cue(st + hu, 'pop', { gain: 0.4 }); }

  // 4 · tooth studio: bacteria feast on sugar, acid bubbles, pits; stopwatch 20 min
  { const st = cut(3), fe = Wd('feast', 3) - st, ac = Wd('acid', 3) - st, te = Wd('teeth', 3) - st, mi = Wd('minutes', 3) - st;
    add({ id: 'S05', at: st, note: 'giant molar: bacteria crawl, sugar rains, acid bubbles, enamel pits; 20 MIN', draw(lt, d, t, blit) {
      TS.update(t, eo(seg(lt, 0.1, 1.0)), eo(seg(lt, fe - 1.0, fe + 0.6)), eo(seg(lt, ac - 0.2, ac + 0.8)), eo(seg(lt, te - 0.2, te + 2.0)));
      const a = 0.6 - 0.9 * eio(lt / d); cam.position.set(Math.sin(a) * lerp(0.8, 0.62, eio(lt / d)), lerp(0.75, 0.6, eio(lt / d)), Math.cos(a) * lerp(0.8, 0.62, eio(lt / d))); cam.lookAt(0, 0.12, 0);
      E.render(TS.scene, cam, { ...LLOOK, bloom: 0.12, bloomThreshold: 0.95, exposure: 0.82, focus: cam.position.length() }); blit();
      { const ls = eob(seg(lt, 0.4, 0.7)) * (1 - eo(seg(lt, ac - 0.4, ac - 0.1))); if (ls > 0.2) label('BACTERIA', 300, 1150, ...screen(V3(0.04, 0.22, 0.03), cam), ls); }
      pill('ACID ATTACK', 540, 1150, eob(seg(lt, ac - 0.2, ac + 0.05)), '#D8FF3A', 'rgba(12,14,20,0.8)', 64);
      stopwatch(540, 330, eob(seg(lt, mi - 0.6, mi - 0.3)), seg(lt, mi - 0.3, d), '20 MIN');
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'plop', { gain: 0.35 }); cue(st + fe - 0.5, 'sparkle', { dur: 1, gain: 0.3 }); cue(st + ac, 'bubbles', { dur: 2.4, gain: 0.5 }); cue(st + mi - 0.3, 'tock', { gain: 0.35 }); }

  // 5 · liver turns sugar into fat: x-ray chest, fat droplets fill the liver
  { const st = cut(4), ft = Wd('fat', 4) - st, cl = Wd('climb', 4) - st, wk = Wd('week', 4) - st;
    add({ id: 'S06', at: st, note: 'x-ray: liver glows, yellow fat droplets grow; LIVER FAT ↑ / 1 WEEK', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, 8, 0] }); OR.livM.emissiveIntensity = 0.25 + 0.4 * eo(seg(lt, 0.1, 0.5)); OR.setFat(eio(seg(lt, ft - 0.4, wk + 0.3)));
      const P = V3(-0.05, 1.3, 0.04); cam.position.copy(lerpV(V3(-0.55, 1.4, 1.3), V3(-0.25, 1.33, 0.7), eio(lt / d))); cam.lookAt(P); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P) }); blit();
      label('LIVER', 780, 1120, ...screen(V3(-0.1, 1.3, 0.09), cam), eob(seg(lt, 0.15, 0.4)));
      pill('SUGAR → FAT', 540, 330, eob(seg(lt, ft - 0.2, ft + 0.05)), '#FFD23F', 'rgba(12,14,20,0.8)', 64);
      pill('LIVER FAT ↑ IN 1 WEEK', 540, 450, eob(seg(lt, cl - 0.2, cl + 0.05)), '#FF8A5A', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(st + ft, 'bubbles', { dur: 1.6, gain: 0.4 }); cue(st + cl, 'slide', { dur: 0.8, gain: 0.4 }); cue(st + wk, 'pop', { gain: 0.5 }); }

  // 6 · zero protein: x-ray arm muscle shrinks, little bits float away
  { const st = cut(5), pr = Wd('protein', 5) - st, br = Wd('breaking', 5) - st, mu = Wd('muscle', 5) - st;
    add({ id: 'S07', at: st, note: 'x-ray upper body: arm muscles shrink, amino bits drift off; PROTEIN 0 g', draw(lt, d, t, blit) {
      reset(); OR.mus.forEach((m) => (m.visible = true)); xh.pose({ head: [2, -10, 0], shR: [10, 0, 30], elR: 70, shL: [10, 0, 30], elL: 70 });
      const k = eio(seg(lt, br - 0.2, d)); OR.setMus(1 - 0.5 * k, t, k > 0 ? 1 : 0); OR.musM.emissiveIntensity = 0.35 + 0.3 * Math.max(0, Math.sin(lt * 7)) * k;
      const P = V3(-0.15, 1.28, 0.0); cam.position.copy(lerpV(V3(-0.9, 1.4, 1.25), V3(-0.6, 1.35, 0.85), eio(lt / d))); cam.lookAt(P); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P) }); blit();
      pill('PROTEIN: 0 g', 540, 330, eob(seg(lt, pr - 0.25, pr)), '#FFFFFF', 'rgba(12,14,20,0.8)', 64);
      pill('MUSCLE ↓', 540, 1150, eob(seg(lt, mu - 0.2, mu + 0.05)), '#FF5A5A', 'rgba(12,14,20,0.8)', 70);
    } });
    cue(st, 'whoosh'); cue(st + pr, 'pop', { gain: 0.45 }); cue(st + br, 'slide', { dur: 1.8, gain: 0.4 }); cue(st + mu, 'slam', { gain: 0.45 }); }

  // 7 · a treat is fine (hero bites a donut, smiles) → a whole week: x-ray body dims, battery drains
  { const st = cut(6), fi = Wd('fine', 6) - st, wk = Wd('week', 6) - 0.15, em = Wd('empty', 6) - wk;
    add({ id: 'S08', at: st, note: 'kitchen medium: hero lifts a donut and bites, 1 TREAT = OK', draw(lt, d, t, blit) {
      reset(); table(false); const k = eio(seg(lt, 0.0, 0.7)), bite = eio(seg(lt, 0.7, 1.1)) * (1 - eio(seg(lt, 1.4, 1.8)));
      hero.pose({ head: [6 - 6 * bite, -4, 0], lid: 0.05 + 0.25 * bite, look: [0, 0], shR: [10 + 30 * k + 12 * bite, -10 * k - 8 * bite, 12], elR: 20 + 75 * k + 25 * bite, shL: [10, 0, 16], elL: 20 });
      handDn.visible = true; handDn.position.copy(handPt(V3(0, -0.4, 0.05))); handDn.rotation.set(Math.PI / 2 - 0.3, 0, 0);
      const a = lerp(-0.45, -0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 1.9, 1.55, -0.6 + Math.cos(a) * 1.9); cam.lookAt(0.1, 1.42, -0.6); kitchenR(1.9); blit();
      pill('1 TREAT = OK ✓', 540, 1180, eob(seg(lt, fi - 0.3, fi)), '#7CF29A', 'rgba(12,14,20,0.8)', 64);
    } });
    cue(st, 'whoosh'); cue(st + 0.95, 'pop', { gain: 0.45 }); cue(st + fi, 'pop', { gain: 0.5 });
    add({ id: 'S09', at: wk, note: 'x-ray body full: glow drains to dim, battery drains to EMPTY', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [10, 0, 0], shL: [0, 0, 10], shR: [0, 0, 10] }); const r = eio(seg(lt, 0.2, em + 0.2)); xmat.uniforms.uCol.value.copy(CYAN).lerp(DIM, 0.7 * r).lerp(RED, 0.25 * r);
      const P = V3(0.0, 1.15, 0.0); cam.position.copy(lerpV(V3(0.35, 1.25, 2.6), V3(0.15, 1.2, 2.2), eio(lt / d))); cam.lookAt(P); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P), exposure: lerp(1, 0.8, r) }); blit();
      battery(540, 1120, eob(seg(lt, 0.05, 0.3)), 1 - 0.97 * r, r > 0.85 ? 'EMPTY' : '7 DAYS');
    } });
    cue(wk, 'whoosh'); cue(wk + 0.3, 'thud', { gain: 0.4 }); cue(wk + em, 'slam', { gain: 0.45 }); }

  // 8 · enjoy the candy, just not for every meal: kitchen pull back, ✗ pills
  { const st = cut(7), ca = Wd('candy', 7) - st, bf = Wd('breakfast', 7) - st, lu = Wd('lunch', 7) - st, di = Wd('dinner', 7) - st;
    add({ id: 'S10', at: st, note: 'kitchen: hero holds up a candy, pull back; BREAKFAST/LUNCH/DINNER ✗', draw(lt, d, t, blit) {
      reset(); const k = eio(seg(lt, ca - 1.3, ca - 0.4));
      hero.pose({ head: [4, -4, 0], lid: 0.05, look: [0, 0], shR: [10 + 40 * k, -12 * k, 12], elR: 20 + 75 * k, shL: [10, 0, 16], elL: 20 });
      c1.position.copy(handPt(V3(0, -0.38, 0.05))).add(V3(0, -0.02, 0)); c1.rotation.set(0, 0.3, 0.3);
      const P = V3(0.05, 1.3, -0.45); cam.position.copy(lerpV(V3(-0.45, 1.5, 1.7), V3(-0.6, 1.6, 2.6), eio(lt / d))); cam.lookAt(P); kitchenR(cam.position.distanceTo(P)); blit();
      const word = lt < lu - 0.05 ? 'BREAKFAST ✗' : lt < di - 0.05 ? 'LUNCH ✗' : 'DINNER ✗';
      pill(word, 540, 1180, lt > bf - 0.15 ? 1 + 0.06 * Math.max(0, 1 - Math.abs(lt - lu) * 5) + 0.06 * Math.max(0, 1 - Math.abs(lt - di) * 5) : eob(seg(lt, bf - 0.3, bf - 0.15)), '#FF5A5A', 'rgba(12,14,20,0.8)', 70);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.4 }); cue(st + bf, 'pop', { gain: 0.4 }); cue(st + lu, 'pop', { gain: 0.4 }); cue(st + di, 'slam', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
