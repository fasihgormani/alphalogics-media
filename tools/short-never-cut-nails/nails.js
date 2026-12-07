// Macro "nail studio" set for the never-cut-nails short. 1 unit = 10 cm.
// Finger points up (+y), back of the finger (nail side) faces +z, fingertip near y = 0.
import * as THREE from 'three';
import { rbox, ellipsoid, capsule, smin, sphere, mesh, rgb } from './sdf.js';
import { lightRig } from './engine.js';
import { SKIN_MAT } from './human.js';

const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// ── a nail plate swept along a curling, twisting centreline ──
const NS = 180, NR = 16;
const PINK = new THREE.Color('#F1B3A8'), WHITE = new THREE.Color('#F7EFE4'), IVORY = new THREE.Color('#E0C78C'), DARKY = new THREE.Color('#B89A5C');
export class Nail {
  constructor(mat) {
    this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(NS * NR * 3); this.col = new Float32Array(NS * NR * 3);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    const idx = []; for (let i = 0; i < NS - 1; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b = i * NR + (j + 1) % NR, c = a + NR, d = b + NR; idx.push(a, c, b, b, c, d); }
    this.geo.setIndex(idx);
    this.mesh = shadowed(new THREE.Mesh(this.geo, mat)); this.mesh.frustumCulled = false;
    this.frames = [];
  }
  /** o = { bed, free, curl, curlGrow, twist, width, from, to } ; from/to = 0..1 of total length to emit (for a snapped piece) */
  build(o) {
    const bed = o.bed ?? 0.17, free = o.free ?? 0.02, Lt = bed + free, W = o.width ?? 0.12, th = o.th ?? 0.014, crown = o.crown ?? 0.024;
    const s0 = (o.from ?? 0) * Lt, s1 = (o.to ?? 1) * Lt, base = o.base ?? -0.17, z0 = o.z ?? 0.088;
    // integrate the centreline over the full length, keep frames
    const steps = 600, ds = Lt / steps; let P = new THREE.Vector3(0, base, z0), T = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(0, 0, 1), B = new THREE.Vector3(1, 0, 0);
    const F = []; const tmp = new THREE.Vector3();
    for (let k = 0; k <= steps; k++) {
      const s = k * ds; F.push({ s, P: P.clone(), T: T.clone(), N: N.clone(), B: B.clone() });
      const f = Math.max(0, s - bed - 0.01), kap = (o.curl ?? 0) * Math.min(1, f / 0.15) * (1 + (o.curlGrow ?? 0) * f), tau = (o.twist ?? 0) * Math.min(1, f / 0.3);
      const a = kap * ds; tmp.copy(T); T.multiplyScalar(Math.cos(a)).addScaledVector(N, -Math.sin(a)); N.multiplyScalar(Math.cos(a)).addScaledVector(tmp, Math.sin(a));
      const b = tau * ds; tmp.copy(N); N.multiplyScalar(Math.cos(b)).addScaledVector(B, Math.sin(b)); B.multiplyScalar(Math.cos(b)).addScaledVector(tmp, -Math.sin(b));
      T.normalize(); N.normalize(); B.crossVectors(T, N).normalize();
      P.addScaledVector(T, ds);
    }
    this.frames = F; this.Lt = Lt; this.bed = bed;
    const at = (s) => { const x = Math.max(0, Math.min(steps, s / ds)), i = Math.min(steps - 1, Math.floor(x)), t = x - i, A = F[i], C = F[i + 1]; return { P: A.P.clone().lerp(C.P, t), N: A.N.clone().lerp(C.N, t).normalize(), B: A.B.clone().lerp(C.B, t).normalize() }; };
    const half = NR / 2, c = new THREE.Color();
    for (let i = 0; i < NS; i++) {
      const s = s0 + (s1 - s0) * i / (NS - 1), fr = at(s), fs = Math.max(0, s - bed);
      // width: rounded start under the cuticle, slight taper on the free part, rounded tip
      let w = W * (1 - 0.18 * Math.min(1, fs / 1.5));
      const startR = Math.min(1, (s + 0.004) / 0.03), endR = Math.min(1, (Lt - s + 0.004) / 0.025); w *= Math.sqrt(Math.max(0.02, startR)) * Math.sqrt(Math.max(0.05, endR));
      const t2 = th * (1 + 0.6 * Math.min(1, fs / 1.0)) * Math.max(0.3, Math.min(startR, endR) ** 0.5);
      const sink = s < 0.02 ? (0.02 - s) * 0.8 : 0;
      if (s < bed) c.copy(PINK).lerp(WHITE, Math.max(0, (s - bed + 0.025) / 0.025)); else c.copy(WHITE).lerp(IVORY, Math.min(1, fs / 0.35)).lerp(DARKY, Math.min(0.6, Math.max(0, fs - 0.6) / 2));
      for (let j = 0; j < NR; j++) {
        const top = j < half, u = top ? -1 + 2 * j / (half - 1) : 1 - 2 * (j - half) / (half - 1);
        const nOff = (top ? t2 / 2 : -t2 / 2) - crown * u * u - sink, k = (i * NR + j) * 3;
        this.pos[k] = fr.P.x + fr.B.x * u * w / 2 + fr.N.x * nOff; this.pos[k + 1] = fr.P.y + fr.B.y * u * w / 2 + fr.N.y * nOff; this.pos[k + 2] = fr.P.z + fr.B.z * u * w / 2 + fr.N.z * nOff;
        this.col[k] = c.r; this.col[k + 1] = c.g; this.col[k + 2] = c.b;
      }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true; this.geo.computeVertexNormals(); this.geo.computeBoundingSphere();
    this.at = at; return this;
  }
}
export const nailMat = () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, sheen: 0.3, side: THREE.DoubleSide });

/** a finger pointing up, back (nail side) to +z, rounded tip ending near y = 0.065 */
export function fingerGeo(skin, len = 1.2, r = 0.085) {
  const S = rgb(skin);
  return mesh((p) => {
    let d = capsule(p, [0, -len, 0], [0, -0.02, 0], r * 1.08, r);
    d = smin(d, ellipsoid(p, [0, -0.38, -0.005], [r * 1.12, 0.06, r * 1.08]), 0.04);   // knuckle
    d = smin(d, ellipsoid(p, [0, -0.02, -0.02], [r * 0.95, 0.08, r * 0.92]), 0.03);    // fleshy pad (palm side)
    d = smin(d, capsule(p, [-0.045, -0.2, 0.072], [0.045, -0.2, 0.072], 0.012), 0.02);   // cuticle fold
    return d;
  }, [[-0.13, -len - 0.1, -0.13], [0.13, 0.1, 0.13]], 0.006, (p) => { const k = Math.max(0, Math.min(1, (p[2] + 0.05) / 0.15)); return [S[0] * (0.92 + 0.08 * k), S[1] * (0.9 + 0.1 * k), S[2] * (0.9 + 0.1 * k)]; });
}

export function studio(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.45;
  scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#E9D2B4'); gr.addColorStop(0.6, '#C9A27E'); gr.addColorStop(1, '#7A5A44'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  // table far below + warm back wall with bokeh lights
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshStandardMaterial({ color: '#D9B998', roughness: 1 })); wall.position.set(0, 0, -6); scene.add(wall);
  for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12 + (i % 3) * 0.06, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(i % 2 ? '#FFE0A8' : '#FFC98A').multiplyScalar(1.8) })); b.position.set(Math.sin(i * 2.3) * 3.2, Math.cos(i * 1.7) * 2.4 + 0.4, -5 + Math.sin(i) * 0.5); scene.add(b); }
  const plant = new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 16), new THREE.MeshStandardMaterial({ color: '#5E9A50', roughness: 0.8 })); plant.position.set(-2.6, -1.5, -4.2); scene.add(plant);
  const L = lightRig(scene, { key: '#FFDDB4', keyI: 3.4, keyPos: [1.5, 2.5, 2.5], target: [0, 0, 0], rimCol: '#CFE0FF', rimI: 2.4, hemiI: 0.8, shadowBox: 1.5 });
  return { scene, lights: L };
}

/** a hand held up, back to +z, five fingers up; returns { group, tips: [{ pos, rot }] } to hang nails on */
export function hand(skin) {
  const S = rgb(skin), fingers = [[-0.165, 0.38, 0.068, -0.12], [-0.055, 0.46, 0.074, -0.03], [0.055, 0.49, 0.076, 0.03], [0.16, 0.43, 0.072, 0.1]];
  const geo = mesh((p) => {
    let d = rbox(p, [0, -0.3, -0.01], [0.21, 0.24, 0.055], 0.05);
    d = smin(d, capsule(p, [0, -0.5, -0.01], [0, -1.6, -0.02], 0.15, 0.13), 0.12);                                  // wrist + forearm
    for (const [x, l, r, a] of fingers) d = smin(d, capsule(p, [x, -0.1, 0], [x + Math.sin(a) * l, -0.08 + Math.cos(a) * l, 0], r * 1.05, r), 0.035);
    d = smin(d, capsule(p, [0.2, -0.4, 0.01], [0.36, -0.12, 0.05], 0.085, 0.072), 0.06);                              // thumb
    return d;
  }, [[-0.42, -1.7, -0.2], [0.5, 0.5, 0.2]], 0.008, () => S);
  const group = new THREE.Group(); group.add(shadowed(new THREE.Mesh(geo, SKIN_MAT())));
  const tips = fingers.map(([x, l, r, a]) => ({ pos: [x + Math.sin(a) * (l + 0.02), -0.08 + Math.cos(a) * (l + 0.02), 0], rot: -a, scale: r / 0.085 }));
  tips.push({ pos: [0.36 - 0.03, -0.12 - 0.03, 0.05], rot: -0.5, scale: 0.85, thumb: true });
  return { group, tips };
}

/** nail clippers (steel), lying along x, jaws at +x */
export function clippers() {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: '#C9CED6', metalness: 0.95, roughness: 0.22, clearcoat: 0.5 });
  const jaw = mesh((p) => smin(rbox(p, [0, 0, 0], [0.32, 0.012, 0.07], 0.01), rbox(p, [0.31, 0.02, 0], [0.02, 0.03, 0.07], 0.01), 0.01), [[-0.36, -0.03, -0.09], [0.36, 0.07, 0.09]], 0.006);
  const a = shadowed(new THREE.Mesh(jaw, m)); a.position.y = 0.0; a.rotation.z = 0.04; g.add(a);
  const b = shadowed(new THREE.Mesh(jaw, m)); b.scale.y = -1; b.position.y = -0.03; b.rotation.z = -0.04; g.add(b);
  const lever = shadowed(new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [0.3, 0.008, 0.06], 0.008), [[-0.33, -0.03, -0.08], [0.33, 0.03, 0.08]], 0.006), m)); lever.position.set(-0.02, 0.05, 0); lever.rotation.z = 0.12; g.add(lever);
  const pin = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.11, 16), m)); pin.position.set(0.2, 0.0, 0); g.add(pin);
  return g;
}

/** a cm ruler standing up, facing +z, 0 cm at y = y0 */
export function ruler(y0 = 0) {
  const tex = canvasTex(256, 2048, (g, w, h) => {
    g.fillStyle = '#F4D35E'; g.fillRect(0, 0, w, h); g.fillStyle = '#1A1A1E';
    const pxPerCm = h / 8; // 8 cm long
    for (let mm = 0; mm <= 80; mm++) { const y = h - mm * pxPerCm / 10 - pxPerCm * 0.5; const L = mm % 10 === 0 ? 110 : mm % 5 === 0 ? 70 : 42; g.fillRect(0, y - 3, L, 6); if (mm % 10 === 0 && mm < 80) { g.font = '900 64px Inter'; g.fillText(String(mm / 10), 130, y + 24); } }
  });
  const m = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.8, 0.02), [0, 0, 0, 0, 1, 0].map((f) => (f ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }) : new THREE.MeshStandardMaterial({ color: '#E2C04E', roughness: 0.5 })))));
  m.position.set(0, y0 + 0.35, 0); return m;   // 8 cm = 0.8 units; tick 0 sits 0.05 above the bottom
}

/** bacteria + dirt blobs (instanced), placed by shots */
export function germs(n = 70) {
  const g = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshPhysicalMaterial({ color: '#7CF29A', emissive: '#3FCF68', emissiveIntensity: 0.8, roughness: 0.4, clearcoat: 1 }), n);
  const dirt = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#5A4130', roughness: 0.9 }), n);
  g.count = 0; dirt.count = 0; g.frustumCulled = false; dirt.frustumCulled = false;
  return { g, dirt };
}
