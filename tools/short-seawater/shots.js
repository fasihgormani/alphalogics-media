// WHAT HAPPENS IF YOU SWALLOW SEAWATER? : Deep Dive 3D shot list.
// Worlds: (A) sunny beach / open sea, (B) x-ray body, (C) inside: blood vessel with salt, a shrinking cell; plus a
// clean "lab" set with beakers for the comparisons.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera, lightRig } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { mesh, ellipsoid, noise3 } from './core/sdf.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const std = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const sandY = (z) => Math.min(0.72 + (z - 2.4) * 0.3, 0.72 + (z - 2.4) * 0.12);

// ═════════ BEACH: sand slope toward the camera, open sea behind the hero, low warm sun ═════════
function beach(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.25;
  scene.background = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4F9BE0'); gr.addColorStop(0.55, '#A9D3F2'); gr.addColorStop(1, '#F6E7CF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog('#CFE4F3', 30, 110);
  const sg = new THREE.PlaneGeometry(40, 30, 60, 60); sg.rotateX(-Math.PI / 2); const sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i) + 8; sp.setZ(i, z); sp.setY(i, (z > -6 ? sandY(z) : sandY(-6)) + 0.03 * noise3(x * 0.8, 0, z * 0.8)); }
  sg.computeVertexNormals(); const sand = new THREE.Mesh(sg, std('#E9D3A0', 0.95)); sand.receiveShadow = true; scene.add(sand);
  const wg = new THREE.PlaneGeometry(160, 120, 160, 120); wg.rotateX(-Math.PI / 2); const wp = wg.attributes.position, base = Float32Array.from(wp.array);
  const water = new THREE.Mesh(wg, new THREE.MeshPhysicalMaterial({ color: '#2A8CC4', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.88, clearcoat: 1, envMapIntensity: 0.9 }));
  water.position.set(0, 0, -57); water.receiveShadow = true; scene.add(water);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.35), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.55 })); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.735, 2.35); scene.add(foam);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFF2C8').multiplyScalar(3), fog: false })); sun.position.set(-30, 22, -100); scene.add(sun);
  lightRig(scene, { key: '#FFE3BE', keyI: 3.6, keyPos: [-4, 6, 5], target: [0, 0.8, 0], shadowBox: 4, hemiI: 1.0, sky: '#DDEEFF', ground: '#B89B6A', rimCol: '#FFE9C9', rimI: 1.6 });
  return {
    scene, water,
    update(t, calm = 1) {
      for (let i = 0; i < wp.count; i++) { const x = base[i * 3], z = base[i * 3 + 2] - 57;
        wp.setY(i, 0.72 + calm * (0.045 * Math.sin(x * 0.9 + t * 1.7 + z * 0.4) + 0.035 * Math.sin(z * 1.3 - t * 2.1) + 0.02 * Math.sin((x + z) * 2.3 + t * 3))); }
      wp.needsUpdate = true; wg.computeVertexNormals(); foam.material.opacity = 0.35 + 0.25 * Math.sin(t * 1.4);
    },
  };
}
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
// ═════════ LAB: soft blue studio for beakers ═════════
function lab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5;
  scene.background = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16324F'); gr.addColorStop(1, '#0A1626'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const table = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.1, 64), new THREE.MeshPhysicalMaterial({ color: '#4A6A86', roughness: 0.45, clearcoat: 0.5 })); table.position.y = -0.05; table.receiveShadow = true; scene.add(table);
  lightRig(scene, { key: '#FFF1DE', keyI: 2.2, keyPos: [1.5, 3, 2.5], target: [0, 0.1, 0], shadowBox: 1.2, hemiI: 0.5, sky: '#CFE6FF', ground: '#203040', rimCol: '#7FD0FF', rimI: 2.4 });
  const mk = (col, x) => { const b = makeGlass(0.13, 0.36, col); b.group.position.x = x; b.group.traverse((o) => (o.castShadow = true)); scene.add(b.group); return b; };
  const A = mk('#2F9AD6', -0.2), B = mk('#C9283C', 0.22);
  const cubeG = new THREE.BoxGeometry(0.018, 0.018, 0.018), cubeM = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.2, clearcoat: 1, emissive: '#BFE8FF', emissiveIntensity: 0.25 });
  const salt = (n) => { const m = new THREE.InstancedMesh(cubeG, cubeM, n); scene.add(m); return m; };
  const SA = salt(70), SB = salt(18), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const swirl = (I, n, cx, t, show, top) => { I.count = n; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28 + t * (0.4 + rnd(i + 3) * 0.6), r = 0.03 + rnd(i + 1) * 0.08, y = 0.04 + rnd(i + 2) * top + 0.01 * Math.sin(t * 1.3 + i);
    v.set(cx + Math.cos(a) * r, y, Math.sin(a) * r); e.set(t + i, t * 0.7 + i, 0); q.setFromEuler(e); sc.setScalar(show * (0.8 + rnd(i + 4) * 0.6)); M.compose(v, q, sc); I.setMatrixAt(i, M); } I.instanceMatrix.needsUpdate = true; };
  return { scene, A, B, update(t, showA = 1, showB = 1, nA = 70, nB = 18) { swirl(SA, nA, A.group.position.x, t, showA, 0.24); swirl(SB, nB, B.group.position.x, t, showB, 0.24); } };
}
// ═════════ CELL: one big body cell floating in salty fluid, it can shrink and wrinkle ═════════
function cellSet(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#3A0A12'); scene.fog = new THREE.FogExp2('#4A0E18', 0.12);
  scene.add(new THREE.HemisphereLight('#FF9A9A', '#2A0408', 1.0)); const pl = new THREE.PointLight('#FFD0C0', 22, 14, 1.2); pl.position.set(1.5, 2, 3); scene.add(pl);
  const geo = new THREE.SphereGeometry(1, 96, 64), pos = geo.attributes.position, base = Float32Array.from(pos.array);
  const cell = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#F08A9A', roughness: 0.35, clearcoat: 1, transparent: true, opacity: 0.72, emissive: '#7A1A2A', emissiveIntensity: 0.25, sheen: 0.6, sheenColor: new THREE.Color('#FFC0C8') }));
  scene.add(cell);
  const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.33, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#8E2A55', roughness: 0.4, emissive: '#5A1030', emissiveIntensity: 0.6 })); nuc.position.set(0.1, 0.05, 0.05); scene.add(nuc);
  const dropM = new THREE.MeshPhysicalMaterial({ color: '#7FD3F5', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85, emissive: '#2C8FC0', emissiveIntensity: 0.6 });
  const ND = 40, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 16, 12), dropM, ND); scene.add(drops);
  const cubeM = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.2, emissive: '#E8F6FF', emissiveIntensity: 0.4 }), NS = 50, salt = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), cubeM, NS); scene.add(salt);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    scene,
    /** k 0..1: shrink + wrinkle, flow 0..1 water drops leaving */
    update(t, k, flow) {
      const R = 1 - 0.32 * k;
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
        const n = 1 + k * 0.13 * noise3(x * 2.6 + 3, y * 2.6, z * 2.6) + 0.015 * Math.sin(t * 2 + x * 4); pos.setXYZ(i, x * R * n, y * R * n * (1 - 0.1 * k), z * R * n); }
      pos.needsUpdate = true; geo.computeVertexNormals(); nuc.scale.setScalar(1 - 0.12 * k);
      for (let i = 0; i < ND; i++) { const ph = ((rnd(i) + t * 0.45) % 1), a = rnd(i + 1) * 6.28, b = (rnd(i + 2) - 0.5) * 2.4, d = R * 0.95 + ph * 2.4 * flow;
        v.set(Math.cos(a) * Math.cos(b) * d, Math.sin(b) * d, Math.sin(a) * Math.cos(b) * d); s.setScalar(flow * (ph < 0.08 ? ph / 0.08 : 1) * (0.7 + rnd(i + 3) * 0.6)); q.identity(); M.compose(v, q, s); drops.setMatrixAt(i, M); }
      drops.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NS; i++) { const a = rnd(i + 9) * 6.28 + t * 0.1, b = (rnd(i + 10) - 0.5) * 2.6, d = 1.6 + rnd(i + 11) * 2.2; v.set(Math.cos(a) * Math.cos(b) * d, Math.sin(b) * d, Math.sin(a) * Math.cos(b) * d); e.set(t * 0.5 + i, t * 0.3 + i, 0); q.setFromEuler(e); s.setScalar(0.8 + rnd(i + 12) * 0.5); M.compose(v, q, s); salt.setMatrixAt(i, M); }
      salt.instanceMatrix.needsUpdate = true;
    },
  };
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
/** 2D bar comparison card */
function bars(items, x, y, s) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  const w = 760, h = 330; ctx.fillStyle = 'rgba(12,14,20,0.82)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 40); ctx.fill();
  items.forEach((it, i) => { const yy = -h / 2 + 95 + i * 130; ctx.font = '800 44px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(it.name, -w / 2 + 40, yy - 38);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 40, yy, w - 80, 40, 20); ctx.fill();
    ctx.fillStyle = it.col; ctx.beginPath(); ctx.roundRect(-w / 2 + 40, yy, Math.max(40, (w - 80) * it.k), 40, 20); ctx.fill(); });
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const BLOOK = { aperture: 0.002, maxblur: 0.008, bloom: 0.3, bloomThreshold: 0.9, warm: 0.05 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 }, VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.6, bloomThreshold: 0.5, focus: 3.2 };
  const LLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.45, bloomThreshold: 0.6 };

  const B = beach(E), hero = new Human({ shirt: '#F2F2F2', pants: '#E0603A', skin: '#D9A07E', hair: '#2B1C12' }); B.scene.add(hero.group);
  const glass = makeGlass(); B.scene.add(glass.group); glass.group.visible = false;
  const raft = new THREE.Group(); { const wood = std('#A8743F', 0.8); for (let i = 0; i < 6; i++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.9, 16), wood); lg.rotation.x = Math.PI / 2; lg.position.set(-0.5 + i * 0.2, 0, 0); lg.castShadow = lg.receiveShadow = true; raft.add(lg); } } raft.visible = false; B.scene.add(raft);
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat); const I = SETS.insides(); xh.spine.add(I.group); const K = kidneys(); xh.spine.add(K.group); X.scene.add(xh.group);
  const VS = SETS.vessel(E); const saltV = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.2, emissive: '#DDEFFF', emissiveIntensity: 0.5 }), 50); VS.scene.add(saltV);
  const LB = lab(E), CL = cellSet(E);
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B');
  const reset = () => { hero.hips.position.y = 0.93; hero.group.position.set(0, 0, 0); hero.group.rotation.set(0, 0, 0); hero.pose({}); glass.group.visible = false; raft.visible = false; xh.pose({}); xmat.uniforms.uCol.value.copy(CYAN); I.stomach.material.emissiveIntensity = 0.18; K.mat.emissiveIntensity = 0.25; K.update(0, 0); };
  const beachR = (t, focus, extra = {}) => { B.update(t); E.render(B.scene, cam, { ...BLOOK, focus, ...extra }); };
  const FACE = V3(0, 1.66, 0.02);
  const holdGlass = () => { glass.group.visible = true; hero.arm.R.el.updateMatrixWorld(true); const p = V3(0, -0.36, 0.04); hero.arm.R.el.localToWorld(p); glass.group.position.copy(p).add(V3(0, -0.03, 0)); glass.group.rotation.set(0, 0, 0); };
  const sM = new THREE.Matrix4(), sQ = new THREE.Quaternion(), sE = new THREE.Euler(), sV = new THREE.Vector3(), sS = new THREE.Vector3();
  const saltInVessel = (t, camZ, k) => { saltV.count = Math.floor(50 * k);
    for (let i = 0; i < saltV.count; i++) { const a = rnd(i) * 6.28 + t * 0.2, r = 0.3 + rnd(i + 1) * 1.0; sV.set(Math.cos(a) * r, Math.sin(a) * r, camZ - 1.2 - ((rnd(i + 2) * 22 + t * 2.0) % 22)); sE.set(t + i, t * 0.6 + i, 0); sQ.setFromEuler(sE); sS.setScalar(0.7 + rnd(i + 3) * 0.6); sM.compose(sV, sQ, sS); saltV.setMatrixAt(i, sM); } saltV.instanceMatrix.needsUpdate = true; };

  // 1 · HOOK: in the sea, push in on the face
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'beach: hero thigh-deep in the sea, push in on face', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [-4, 6 * Math.sin(lt * 0.8), 0], lid: -0.2, look: [0, 0], shL: [10, 0, 22], shR: [10, 0, 22], elL: 30, elR: 30 });
      cam.position.copy(lerpV(V3(0.9, 1.5, 4.2), V3(0.25, 1.62, 1.3), eio(lt / d))); cam.lookAt(V3(0, 1.45, 0)); beachR(t, cam.position.distanceTo(FACE)); blit();
    } });
    cue(st + 0.1, 'slide', { dur: 1.6, gain: 0.4 }); }

  // 2 · one gulp is fine: he coughs it out, green pill
  { const st = cut(1), gulp = Wd('gulp', 1) - st;
    add({ id: 'S02', at: st, note: 'medium orbit: hero coughs after a gulp, FINE pill', draw(lt, d, t, blit) {
      reset(); const c = lt > gulp ? Math.exp(-(lt - gulp) * 3) * Math.abs(Math.sin((lt - gulp) * 14)) : 0;
      hero.pose({ head: [10 * c - 2, -8, 0], spine: [8 * c, 0, 0], lid: 0.5 * c, shL: [15, 0, 20], shR: [40 * c + 10, 0, 15], elR: 60 * c + 20, elL: 30 });
      const a = lerp(-0.5, -0.15, eio(lt / d)); cam.position.set(Math.sin(a) * 2.6, 1.5, Math.cos(a) * 2.6); cam.lookAt(0, 1.3, 0); beachR(t, 2.6); blit();
      pill('1 GULP = FINE ✓', 540, 1150, eob(seg(lt, gulp + 0.4, gulp + 0.7)), '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(st + gulp, 'gulp'); cue(st + gulp + 0.45, 'pop', { gain: 0.6 }); }

  // 3 · a whole glass: he lifts a glass of seawater, camera pushes to it
  { const st = cut(2), gl = Wd('glass', 2) - st, wd = Wd('weird', 2) - st;
    add({ id: 'S03', at: st, note: 'hero lifts a full glass of seawater, looks at it', draw(lt, d, t, blit) {
      reset(); const k = eo(seg(lt, 0, 0.8));
      hero.pose({ head: [14 * k, -6 * k, 0], lid: 0.1, look: [0, 8 * k], shR: [30 * k + 5, -8 * k, 12], elR: 70 * k + 10, shL: [10, 0, 20], elL: 25 });
      holdGlass(); const G = glass.group.position.clone().add(V3(0, 0.06, 0));
      cam.position.copy(lerpV(V3(0.7, 1.45, 1.9), V3(0.5, 1.45, 1.65), eio(lt / d))); cam.lookAt(lerpV(V3(0, 1.4, 0), G, 0.6)); beachR(t, cam.position.distanceTo(G)); blit();
      pill('?!', 820, 520, lt > wd ? eob(seg(lt, wd, wd + 0.25)) : 0, '#FFD43B', 'rgba(12,14,20,0.8)', 90);
    } });
    cue(st, 'whoosh'); cue(st + gl, 'plop', { gain: 0.5 }); cue(st + wd, 'boing', { gain: 0.5 }); }

  // 4 · 3.5% salt: beaker of seawater, salt cubes swirling inside
  { const st = cut(3), sl = Wd('salt', 3) - st;
    add({ id: 'S04', at: st, note: 'lab: seawater beaker, salt cubes swirl, 3.5% pill', draw(lt, d, t, blit) {
      LB.B.group.visible = false; LB.A.setLevel(0.8); LB.update(t, 1, 0, Math.floor(70 * eo(seg(lt, 0.2, 1.6))), 0);
      const a = lerp(-0.35, 0.15, eio(lt / d)); cam.position.set(-0.2 + Math.sin(a) * lerp(2.3, 1.9, eio(lt / d)), 0.55, Math.cos(a) * lerp(2.3, 1.9, eio(lt / d))); cam.lookAt(-0.2, 0.2, 0); E.render(LB.scene, cam, { ...LLOOK, focus: 2.1 }); blit();
      pill('SEAWATER', 540, 330, eob(seg(lt, 0.1, 0.35)), '#7FD3F5'); pill('3.5% SALT', 540, 1180, eob(seg(lt, sl - 0.3, sl)), '#FFFFFF', 'rgba(12,14,20,0.8)', 76);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.6, gain: 0.6 }); cue(st + sl - 0.25, 'pop', { gain: 0.6 }); }

  // 5 · four times saltier than blood: the blood beaker slides in beside it
  { const st = cut(4), fr = Wd('four', 4) - st, bl = Wd('blood', 4) - st;
    add({ id: 'S05', at: st, note: 'lab: seawater vs blood beakers, x4 pill', draw(lt, d, t, blit) {
      LB.B.group.visible = true; LB.B.setColor('#C9283C'); LB.A.setLevel(0.8); LB.B.setLevel(0.8); const k = eo(seg(lt, 0, 0.6)); LB.B.group.position.x = lerp(0.9, 0.22, k); LB.update(t, 1, k, 70, 18);
      cam.position.copy(lerpV(V3(0.05, 0.75, 3.4), V3(0.01, 0.62, 2.9), eio(lt / d))); cam.lookAt(0.01, 0.2, 0); E.render(LB.scene, cam, { ...LLOOK, focus: 3.1 }); blit();
      const [ax] = screen(V3(-0.2, 0, 0), cam), [bx] = screen(V3(LB.B.group.position.x, 0, 0), cam);
      pill('SEA 3.5%', ax, 1240, eob(seg(lt, 0.2, 0.45)), '#7FD3F5', 'rgba(12,14,20,0.8)', 50); pill('BLOOD 0.9%', bx, 1240, eob(seg(lt, bl - 0.2, bl + 0.05)), '#FF8A8A', 'rgba(12,14,20,0.8)', 50);
      pill('×4 SALTIER', 540, 330, eob(seg(lt, fr - 0.1, fr + 0.15)), '#FFD43B', 'rgba(12,14,20,0.8)', 80);
    } });
    cue(st, 'slide', { dur: 0.6, gain: 0.5 }); cue(st + fr, 'slam', { gain: 0.5 }); cue(st + bl, 'pop', { gain: 0.5 }); }

  // 6 · salt soaks into the bloodstream: x-ray stomach glows, then cut inside a vessel full of salt
  const bs = Wd('bloodstream', 5) - 0.3;
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'x-ray torso, stomach glows', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, -6, 0] }); const g = 0.5 + 0.5 * Math.sin(lt * 6); I.stomach.material.emissiveIntensity = 0.3 + 0.7 * g;
      cam.position.copy(lerpV(V3(0.6, 1.3, 1.7), V3(0.3, 1.22, 1.0), eio(lt / d))); cam.lookAt(0.02, 1.18, 0); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.18, 0)) }); blit();
      label('STOMACH', 780, 1150, ...screen(V3(0.05, 1.15, 0.05), cam), eob(seg(lt, 0.15, 0.4)));
    } });
    cue(st, 'whoosh'); }
  add({ id: 'S07', at: bs, note: 'inside a vessel: salt cubes drift with red cells', draw(lt, d, t, blit) {
    VS.update(t, -lt * 1.4, 0, 0); saltInVessel(t, -lt * 1.4, eo(seg(lt, 0, 0.6))); cam.position.set(0, 0, -lt * 1.4); cam.lookAt(0.12, -0.06, -lt * 1.4 - 5); E.render(VS.scene, cam, VLOOK); blit();
    pill('SALT ↑', 540, 330, eob(seg(lt, 0.1, 0.35)), '#FFFFFF');
  } });
  cue(bs, 'whoosh'); cue(bs, 'slide', { dur: cut(6) - bs, gain: 0.4 });

  // 7 · water rushes out of the cells, they shrink
  { const st = cut(6), sh = Wd('shrink', 6) - st;
    add({ id: 'S08', at: st, note: 'macro cell: water drops leave, cell shrinks and wrinkles', draw(lt, d, t, blit) {
      const flow = eo(seg(lt, 0.1, 0.6)), k = eio(seg(lt, 0.4, d - 0.2)); CL.update(t, k, flow);
      const a = 0.3 * Math.sin(lt * 0.35) + lt * 0.08, r = lerp(6.8, 5.6, eio(lt / d)); cam.position.set(Math.sin(a) * r, 0.4, Math.cos(a) * r); cam.lookAt(0, 0, 0);
      E.render(CL.scene, cam, { ...VLOOK, focus: r - 0.8, aperture: 0.003, bloom: 0.35, bloomThreshold: 0.85 }); blit();
      pill('WATER OUT', 540, 330, eob(seg(lt, 0.2, 0.45)), '#7FD3F5'); pill('CELL SHRINKS', 540, 1180, eob(seg(lt, sh - 0.2, sh + 0.05)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'bubbles', { dur: 2.2, gain: 0.5 }); cue(st + sh, 'sizzle', { dur: 0.8, gain: 0.35 }); }

  // 8 · kidneys try to flush it: x-ray from behind, kidneys glow, urine flows to the bladder
  { const st = cut(7), fl = Wd('flush', 7) - st;
    add({ id: 'S09', at: st, note: 'x-ray back view: kidneys glow, flow to bladder', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, 10, 0] }); K.mat.emissiveIntensity = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(lt * 7)); K.update(t, lt > fl ? eo(seg(lt, fl, fl + 0.4)) : 0);
      const P = V3(0, 1.08, -0.02); cam.position.copy(lerpV(V3(-0.75, 1.2, -1.35), V3(-0.4, 1.12, -0.85), eio(lt / d))); cam.lookAt(P); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P) }); blit();
      label('KIDNEYS', 300, 1150, ...screen(V3(0.065, 1.17, -0.08), cam), eob(seg(lt, 0.2, 0.45)));
    } });
    cue(st, 'whoosh'); cue(st + fl, 'bubbles', { dur: 1.2, gain: 0.4 }); }

  // 9 · urine can only be less salty than seawater: kidneys strain red, bar card
  { const st = cut(8), ls = Wd('less', 8) - st;
    add({ id: 'S10', at: st, note: 'kidneys close-up strain, bar card seawater vs urine max', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, 10, 0] }); const p = 0.5 + 0.5 * Math.sin(lt * 9); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, clamp(lt / 1.2) * 0.5); K.mat.emissiveIntensity = 0.4 + 0.6 * p; K.update(t, 0.7);
      const P = V3(0, 1.14, -0.05); cam.position.copy(lerpV(V3(0.35, 1.18, -0.85), V3(0.18, 1.15, -0.58), eio(lt / d))); cam.lookAt(P); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P), aperture: 0.003 }); blit();
      bars([{ name: 'SEAWATER SALT', k: 1, col: '#4FD1E8' }, { name: 'URINE: MAX', k: 0.62 * eo(seg(lt, ls - 0.1, ls + 0.5)), col: '#F2C94C' }], 540, 400, eob(seg(lt, 0.25, 0.55)));
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + 0.5, 'alarm', { dur: 1.6, gain: 0.35 }); }

  // 10 · you pee out more than you drank: two beakers, the yellow one rises past the blue one
  { const st = cut(9), mw = Wd('more', 9) - st, dr = Wd('drank', 9) - st;
    add({ id: 'S11', at: st, note: 'lab: DRANK blue beaker vs PEED OUT yellow rising higher', draw(lt, d, t, blit) {
      LB.B.group.visible = true; LB.B.group.position.x = 0.22; LB.B.setColor('#F2C94C'); LB.A.setLevel(0.55); LB.B.setLevel(lerp(0.05, 0.85, eio(seg(lt, 0.3, mw + 0.6)))); LB.update(t, 0, 0, 0, 0);
      cam.position.copy(lerpV(V3(-0.05, 0.75, 3.4), V3(0.0, 0.62, 2.9), eio(lt / d))); cam.lookAt(0.01, 0.2, 0); E.render(LB.scene, cam, { ...LLOOK, focus: 3.1 }); blit();
      const [ax] = screen(V3(-0.2, 0, 0), cam), [bx] = screen(V3(0.22, 0, 0), cam);
      pill('DRANK', ax, 1240, eob(seg(lt, 0.1, 0.35)), '#7FD3F5', 'rgba(12,14,20,0.8)', 54); pill('PEED OUT', bx, 1240, eob(seg(lt, 0.3, 0.55)), '#F2C94C', 'rgba(12,14,20,0.8)', 54);
      pill('WATER LOST ↑', 540, 330, eob(seg(lt, dr - 0.2, dr + 0.05)), '#FF8A8A', 'rgba(12,14,20,0.8)', 70);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: mw + 0.3, gain: 0.4 }); cue(st + dr, 'pop', { gain: 0.5 }); }

  // 11 · the more you drink, the thirstier: back on the beach, drinks again, droops
  { const st = cut(10), th = Wd('thirstier', 10) - st;
    add({ id: 'S12', at: st, note: 'beach: hero drinks the glass, then droops, THIRST pill', draw(lt, d, t, blit) {
      reset(); const sip = 0, droop = eio(seg(lt, th - 0.5, th + 0.6));
      hero.pose({ head: [-18 * sip + 16 * droop, -4, 4 * droop], spine: [6 * droop, 0, 0], lid: 0.2 + 0.4 * droop, look: [0, 6 * droop], shR: [30, -8, 10], elR: 75, shL: [10, 0, 22 - 8 * droop], elL: 25 });
      holdGlass(); glass.setLevel(0.2);
      const a = lerp(0.55, 0.2, eio(lt / d)); cam.position.set(Math.sin(a) * 2.3, 1.55, Math.cos(a) * 2.3); cam.lookAt(0, 1.35, 0); beachR(t, 2.3, { warm: 0.09, exposure: 1.05 }); blit();
      pill('THIRST ↑', 540, 1150, eob(seg(lt, th - 0.25, th)) * (1 + 0.05 * Math.sin(lt * 9)), '#FF5A5A', 'rgba(12,14,20,0.8)', 76);
    } });
    cue(st, 'whoosh'); cue(st + 0.6, 'gulp', { gain: 0.6 }); cue(st + th - 0.2, 'slam', { gain: 0.5 }); }

  // 12 · stranded at sea: wide drifting shot of a raft in the open sea, warning
  { const st = cut(11), nv = Wd('never', 11) - st;
    add({ id: 'S13', at: st, note: 'wide: hero sitting on a raft in the open sea, warning on "never"', draw(lt, d, t, blit) {
      reset(); raft.visible = true; const bob = 0.03 * Math.sin(t * 1.6); raft.position.set(0, 0.72 + bob, -6); raft.rotation.set(0.03 * Math.sin(t * 1.3), 0.4, 0.04 * Math.sin(t * 1.1));
      hero.group.position.set(0, 0.87 + bob, -6); hero.group.rotation.y = 0.4; hero.hips.position.y = 0.09;
      hero.pose({ hipL: [86, 0, 4], hipR: [86, 0, 4], knL: 6, knR: 6, spine: [8, 0, 0], head: [10, 0, 0], shL: [10, 0, 30], shR: [10, 0, 30], elL: 30, elR: 30, lid: 0.3 });
      const T0 = V3(0, 1.35, -6); cam.position.copy(lerpV(V3(1.2, 1.5, -1.6), V3(2.6, 3.4, 0.2), eio(lt / d))); cam.lookAt(T0); beachR(t, cam.position.distanceTo(T0)); blit();
      warning(540, 330, eob(seg(lt, nv - 0.1, nv + 0.25)) * 0.9);
    } });
    cue(st, 'whoosh'); cue(st + nv - 0.05, 'slam', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
