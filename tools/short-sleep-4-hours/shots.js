// WHAT HAPPENS IF YOU ONLY SLEEP 4 HOURS A NIGHT FOR A WEEK? : Deep Dive 3D shot list.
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


// ═════════ SLEEP PROPS ═════════
/** night bedroom: blue walls, moon window, bed with pillow + blanket, nightstand lamp. Hero lies with head at z≈-0.62 */
function bedroom(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.18;
  scene.background = new THREE.Color('#0E1424'); scene.fog = new THREE.Fog('#0E1424', 6, 14);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), std('#4A3A30', 0.6)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wallM = std('#34446E', 0.9), back = new THREE.Mesh(new THREE.BoxGeometry(10, 4, 0.2), wallM); back.position.set(0, 2, -1.45); back.receiveShadow = true; scene.add(back);
  const side = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4, 6), wallM); side.position.set(-1.7, 2, 1); side.receiveShadow = true; scene.add(side);
  // window with night sky + moon
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 280, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1B2A55'); gr.addColorStop(1, '#3B5290'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(rnd(i) * w, rnd(i + 50) * h * 0.8, 2, 2); } g.fillStyle = '#F4F1DC'; g.beginPath(); g.arc(w * 0.68, h * 0.3, 34, 0, 7); g.fill(); g.fillStyle = '#2A3C70'; g.beginPath(); g.arc(w * 0.68 + 16, h * 0.3 - 8, 30, 0, 7); g.fill(); }), toneMapped: false }));
  sky.position.set(1.05, 1.75, -1.34); scene.add(sky);
  const frM = std('#E8E4DA', 0.5); for (const [w, h, x, y] of [[1.1, 0.06, 1.05, 2.32], [1.1, 0.06, 1.05, 1.18], [0.06, 1.2, 0.5, 1.75], [0.06, 1.2, 1.6, 1.75], [0.04, 1.1, 1.05, 1.75]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), frM); b.position.set(x, y, -1.32); scene.add(b); }
  // bed
  const wood = std('#8A5A3C', 0.55);
  scene.add(shadow(new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [0.6, 0.17, 1.1], 0.04), [[-0.66, -0.2, -1.15], [0.66, 0.2, 1.15]], 0.02), wood))).position.set(0, 0.2, 0.1);
  const hb = shadow(new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [0.62, 0.48, 0.05], 0.04), [[-0.68, -0.52, -0.08], [0.68, 0.52, 0.08]], 0.02), wood)); hb.position.set(0, 0.55, -1.02); scene.add(hb);
  const mat = shadow(new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [0.54, 0.08, 1.02], 0.06), [[-0.6, -0.1, -1.06], [0.6, 0.1, 1.06]], 0.02), std('#EEF0F4', 0.8))); mat.position.set(0, 0.45, 0.1); scene.add(mat);
  const pillow = shadow(new THREE.Mesh(mesh((p) => smin(ellipsoid(p, [0, 0, 0], [0.32, 0.07, 0.17]), rbox(p, [0, 0, 0], [0.28, 0.04, 0.13], 0.04), 0.05), [[-0.36, -0.1, -0.2], [0.36, 0.1, 0.2]], 0.012), std('#F7F7FA', 0.85))); pillow.position.set(0, 0.58, -0.74); scene.add(pillow);
  const blanket = shadow(new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [0.56, 0.1, 0.68], 0.07) + 0.012 * noise3(p[0] * 6, p[1] * 6, p[2] * 6), [[-0.65, -0.16, -0.76], [0.65, 0.16, 0.76]], 0.016), std('#5B7FD6', 0.85))); blanket.position.set(0, 0.6, 0.36); scene.add(blanket);
  const fold = shadow(new THREE.Mesh(mesh((p) => capsule(p, [-0.55, 0, 0], [0.55, 0, 0], 0.045), [[-0.62, -0.06, -0.06], [0.62, 0.06, 0.06]], 0.012), std('#F2F2F6', 0.85))); fold.position.set(0, 0.68, -0.3); scene.add(fold);
  // nightstand + lamp + phone
  const ns = shadow(new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [0.2, 0.25, 0.18], 0.02), [[-0.23, -0.28, -0.21], [0.23, 0.28, 0.21]], 0.015), std('#6E4A34', 0.5))); ns.position.set(0.9, 0.25, -0.85); scene.add(ns);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.14, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#FFE2B0', emissive: '#FFB860', emissiveIntensity: 1.2, side: THREE.DoubleSide })); shade.position.set(0.9, 0.78, -0.88); scene.add(shade);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.22, 12), std('#C9A46A', 0.3, { metalness: 0.6 })); stem.position.set(0.9, 0.6, -0.88); scene.add(stem);
  const lamp = new THREE.PointLight('#FFB060', 1.2, 3.5, 1.6); lamp.position.set(0.9, 0.8, -0.82); scene.add(lamp);
  // moonlight + dim fill
  scene.add(new THREE.HemisphereLight('#7E95D6', '#1A1410', 0.55));
  const moon = new THREE.DirectionalLight('#A9C0FF', 1.6); moon.position.set(1.8, 3, -0.2); moon.target.position.set(0, 0.5, 0); scene.add(moon, moon.target);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); moon.shadow.bias = -0.0005;
  const fill = new THREE.DirectionalLight('#C8D4FF', 0.5); fill.position.set(-1, 2, 3); scene.add(fill);
  return { scene, lamp, shade };
}
/** ring donut with icing + sprinkles */
function donut(col = '#F28DB2') {
  const g = new THREE.Group();
  const d = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.022, 16, 32), std('#D9964E', 0.6)); d.rotation.x = Math.PI / 2; g.add(d);
  const ic = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.019, 16, 32, Math.PI * 2), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, clearcoat: 0.8 })); ic.rotation.x = Math.PI / 2; ic.position.y = 0.006; ic.scale.z = 0.9; g.add(ic);
  const SP = ['#FFFFFF', '#FFD43B', '#4FD1E8', '#7CF29A'];
  for (let i = 0; i < 16; i++) { const a = rnd(i * 3) * 6.28, r = 0.04 + (rnd(i * 5) - 0.5) * 0.024; const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.0018, 0.006, 3, 6), new THREE.MeshBasicMaterial({ color: SP[i % 4] })); s.position.set(Math.cos(a) * r, 0.025, Math.sin(a) * r); s.rotation.set(Math.PI / 2, 0, rnd(i) * 3); g.add(s); }
  return shadow(g);
}
/** chips bowl */
function chips() {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 32, 16, 0, 6.29, Math.PI / 2, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#E2574C', roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide })); bowl.position.y = 0.09; g.add(bowl);
  const cm = std('#F2C14E', 0.5);
  for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), cm); c.scale.set(1, 0.18, 0.8); c.position.set((rnd(i) - 0.5) * 0.1, 0.075 + rnd(i + 9) * 0.03, (rnd(i + 4) - 0.5) * 0.1); c.rotation.set(rnd(i + 1) * 1.5, rnd(i + 2) * 3, rnd(i + 3)); g.add(c); }
  return shadow(g);
}
/** 2D sleep chart: 8-hour night, dream (REM) blocks growing later; cut at 4 h greys the rest. k = draw-in 0..1, cutK = 0..1 */
function sleepChart(x, y, s, k, cutK) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  const w = 860, h = 230; ctx.fillStyle = 'rgba(12,14,20,0.85)'; ctx.beginPath(); ctx.roundRect(-w / 2 - 30, -h / 2 - 70, w + 60, h + 150, 36); ctx.fill();
  ctx.font = '800 40px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('YOUR NIGHT', -w / 2, -h / 2 - 30);
  ctx.fillStyle = '#B48CFF'; ctx.textAlign = 'right'; ctx.fillText('■ DREAM SLEEP', w / 2, -h / 2 - 30);
  // REM blocks per 8 hours: start hour, length hour
  const REM = [[1.4, 0.15], [2.9, 0.3], [4.4, 0.45], [5.8, 0.6], [7.1, 0.75]];
  const X = (hr) => -w / 2 + hr / 8 * w, base = h / 2 - 10;
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-w / 2, -h / 2 + 10, w, h - 20);
  for (const [a, l] of REM) { const vis = clamp((k * 8 - a) / l); if (vis <= 0) continue; ctx.fillStyle = '#B48CFF'; ctx.fillRect(X(a), -h / 2 + 20, (X(a + l) - X(a)) * vis, h - 40); }
  ctx.fillStyle = '#FFFFFF'; ctx.font = '700 32px Inter'; ctx.textAlign = 'center';
  for (let hr = 0; hr <= 8; hr += 2) ctx.fillText(`${hr}h`, X(hr), base + 40);
  if (cutK > 0) {
    ctx.globalAlpha = Math.min(1, s) * cutK; ctx.fillStyle = 'rgba(8,10,16,0.82)'; ctx.fillRect(X(4), -h / 2 + 10, w / 2, h - 20);
    ctx.strokeStyle = '#FF5A5A'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(X(4), -h / 2); ctx.lineTo(X(4), h / 2); ctx.stroke();
    ctx.font = '900 52px Inter'; ctx.fillStyle = '#FF5A5A'; ctx.fillText('LOST', X(6), 4);
  }
  ctx.restore();
}
/** 2D hormone bars: value -1..1 relative */
function hormoneBars(x, y, s, up, down) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  ctx.fillStyle = 'rgba(12,14,20,0.85)'; ctx.beginPath(); ctx.roundRect(-420, -150, 840, 330, 36); ctx.fill();
  const row = (yy, name, col, v, txt) => {
    ctx.font = '800 42px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(name, -380, yy - 42);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-380, yy, 560, 44);
    const base = 0.55 * 560; ctx.fillStyle = col; ctx.fillRect(-380, yy, base * (1 + v), 44);
    ctx.font = '900 50px Inter'; ctx.fillStyle = col; ctx.textAlign = 'right'; ctx.fillText(txt, 390, yy + 24);
  };
  row(-60, 'HUNGRY SIGNAL', '#FF8A5A', 0.28 * up, up > 0.05 ? `+${Math.round(28 * up)}% ▲` : '');
  row(100, 'FULL SIGNAL', '#7CC8FF', -0.18 * down, down > 0.05 ? `−${Math.round(18 * down)}% ▼` : '');
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.4, bloomThreshold: 0.6, vignette: 0.45 };
  const LLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.15, bloomThreshold: 0.95, exposure: 0.85 };
  const BLOOK = { aperture: 0.003, maxblur: 0.008, bloom: 0.35, bloomThreshold: 0.8, vignette: 0.55 };
  const NIGHT = { exposure: 0.34, warm: -0.2, vignette: 0.65 };

  // ── the worlds ──
  const LOOK = { shirt: '#4F8FD8', pants: '#2E3440', hair: '#2B1C12', skin: '#C98E6B' };
  const B = bedroom(E), sleeper = new Human(LOOK); sleeper.group.rotation.x = -Math.PI / 2; sleeper.group.position.set(0, 0.6, 1.02); B.scene.add(sleeper.group);
  const K = SETS.kitchen(E), hero = new Human(LOOK); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group); island(K.scene);
  const DCOL = ['#F28DB2', '#7A4A2A', '#F2C94C', '#F28DB2', '#FFFFFF'];
  const donuts = DCOL.map((c, i) => { const d = donut(c); d.position.set(-0.13 + i * 0.065, 0.955, 0.05 + (i % 2) * 0.06); K.scene.add(d); return d; });
  const bowl = chips(); bowl.position.set(0.2, 0.95, -0.12); K.scene.add(bowl);
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setAllMaterial(xmat);
  xh.head.children.forEach((c) => { if (!xh.parts.includes(c)) c.visible = false; });
  const BR = makeBrain(); BR.mesh.position.set(0, 0.165, -0.008); BR.mesh.scale.setScalar(1.05); xh.head.add(BR.mesh);
  const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group);
  const sug = dots(X.scene, 140, 0.013, '#FFC845'); sug.frustumCulled = false;
  const ST = studio(E); ST.A.setColor('#4FD1E8'); ST.B.setColor('#4FD1E8'); ST.A.liquid.material.opacity = 0.85; ST.B.liquid.material.opacity = 0.85; ST.A.liquid.material.emissiveIntensity = 0.35; ST.B.liquid.material.emissiveIntensity = 0.35;
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B'), PINK = new THREE.Color('#F4A6B8'), SLEEPY = new THREE.Color('#6A7BFF'), GOLD = new THREE.Color('#FFD43B');
  const reset = () => { hero.pose({}); sleeper.pose({ lid: 1 }); sleeper.eyes.forEach((e) => e.scale.setScalar(0.8)); xh.pose({}); xmat.uniforms.uCol.value.copy(CYAN); I.heart.scale.setScalar(1); I.stomach.scale.setScalar(1); I.stomach.material.emissiveIntensity = 0.18;
    BR.mat.emissive.copy(PINK); BR.mat.emissiveIntensity = 0.08; BR.reward(0); sug.count = 0; B.lamp.intensity = 1.2; B.shade.material.emissiveIntensity = 1.2; };
  const kitchenR = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const bedR = (focus, extra = {}) => E.render(B.scene, cam, { ...BLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.6);
  const SFACE = () => { sleeper.group.updateMatrixWorld(true); return sleeper.head.localToWorld(V3(0, 0.1, 0.04)); };
  const xr = (P, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(P), ...extra });
  const brainC = () => BR.mesh.getWorldPosition(V3(0, 0, 0));
  const fmt = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60, h12 = h % 12 || 12; return `${h12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

  // 1 · HOOK: night bedroom, sleeper in bed, clock spins 1 AM → 5 AM, eyes snap open on "week"
  { const st = cut(0), fr = Wd('four', 0) - st, wk = Wd('week', 0) - st;
    add({ id: 'S01', at: st, note: 'night bedroom from above: sleeper, clock 1→5 AM, eyes open on week', draw(lt, d, t, blit) {
      reset(); const op = eob(seg(lt, wk - 0.25, wk + 0.1)); sleeper.pose({ lid: lerp(1, -0.2, op), head: [0, 0, 3 * Math.sin(lt * 0.7)], look: [0, 0] }); sleeper.eyes.forEach((e) => e.scale.setScalar(op > 0.3 ? 1 : 0.8));
      const P = SFACE(); cam.position.copy(lerpV(V3(0.55, 2.4, 0.9), V3(0.3, 1.8, 0.3), eio(lt / d))); cam.lookAt(P.clone().add(V3(0, 0, 0.25))); bedR(cam.position.distanceTo(P)); blit();
      const m = lerp(60, 300, eio(seg(lt, 0.3, wk))); clock(540, 250, eob(seg(lt, 0.05, 0.3)), Math.floor(m / 60), m % 60);
      pill(fmt(m), 540, 440, eob(seg(lt, 0.1, 0.35)), '#9DB0FF', 'rgba(12,14,20,0.8)', 50);
      pill('4 HOURS × 7 NIGHTS', 540, 1180, eob(seg(lt, fr - 0.1, fr + 0.15)), '#FFD43B', 'rgba(12,14,20,0.8)', 62);
    } });
    for (let k = 0; k < 7; k++) cue(st + 0.4 + k * 0.45, 'tock', { gain: 0.25 }); cue(st + wk - 0.05, 'alarm', { dur: 0.9, gain: 0.3 }); }

  // 2 · sleep chart: dream sleep piles up late; cut at 4 h → "LOST"; x-ray brain dims, MOOD/MEMORY pills
  { const st = cut(1), dr = Wd('dream', 1) - st, lo = Wd('lose', 1) - st, mo = Wd('mood', 1) - 0.12, me = Wd('memory', 1) - mo, hi = Wd('hit', 1) - mo;
    add({ id: 'S02', at: st, note: 'x-ray head in dark, sleep chart over the top: REM blocks late, cut at 4h', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, 0, 0] }); const c = brainC(); BR.mat.emissive.copy(SLEEPY); BR.mat.emissiveIntensity = 0.25;
      const a = lerp(-0.5, -0.2, eio(lt / d)), r = lerp(1.6, 1.25, eio(lt / d));
      cam.position.set(c.x + Math.sin(a) * r, c.y + 0.02, c.z + Math.cos(a) * r); cam.lookAt(c.x, c.y + 0.12, c.z); xr(c); blit();
      sleepChart(540, 330, eob(seg(lt, 0.05, 0.3)), seg(lt, dr - 0.6, lo - 0.3), eio(seg(lt, lo - 0.15, lo + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + dr, 'sparkle', { dur: 1.0, gain: 0.3 }); cue(st + lo, 'slam', { gain: 0.45 });
    add({ id: 'S03', at: mo, note: 'x-ray brain close: dims from pink to dull blue, MOOD ↓ then MEMORY ↓ pills', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [6, 0, 0] }); const c = brainC(); const dim = eio(seg(lt, 0, hi)); BR.mat.emissive.copy(PINK).lerp(SLEEPY, dim); BR.mat.emissiveIntensity = 0.3 - 0.15 * dim;
      xmat.uniforms.uCol.value.copy(CYAN).multiplyScalar(1 - 0.35 * dim);
      const a = lerp(0.6, 0.3, eio(lt / d)), r = lerp(0.95, 0.75, eio(lt / d));
      cam.position.set(c.x + Math.sin(a) * r, c.y - 0.02, c.z + Math.cos(a) * r); cam.lookAt(c.x, c.y - 0.06, c.z); xr(c, { bloom: 0.45, bloomThreshold: 0.7 }); blit();
      pill('MOOD ↓', 360, 1180, eob(seg(lt, 0, 0.25)), '#FF8A5A', 'rgba(12,14,20,0.8)', 64);
      pill('MEMORY ↓', 720, 1180, eob(seg(lt, me - 0.2, me + 0.05)), '#9DB0FF', 'rgba(12,14,20,0.8)', 64);
    } });
    cue(mo, 'whoosh'); cue(mo + 0.05, 'pop', { gain: 0.4 }); cue(mo + me, 'pop', { gain: 0.4 }); }

  // 3 · hunger hormones flip (x-ray belly + bars) → night kitchen with donuts and chips
  { const st = cut(2), tw = Wd('two', 2) - st, fl = Wd('flip', 2) - st, up = Wd('up', 2) - st, dn = Wd('down', 2) - st, cr = Wd('craving', 2) - 0.12, fo = Wd('food', 2) - cr;
    add({ id: 'S04', at: st, note: 'x-ray belly: stomach growls orange, hormone bars at the top', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, 0, 0] }); const u = eio(seg(lt, up - 0.3, up + 0.2)); I.stomach.material.emissiveIntensity = 0.18 + 0.5 * u * (0.6 + 0.4 * Math.sin(lt * 9));
      I.stomach.scale.set(1 + 0.05 * u * Math.sin(lt * 7), 1 + 0.05 * u * Math.sin(lt * 7 + 2), 1);
      const P = V3(0.03, 1.12, 0.05); cam.position.copy(lerpV(V3(-0.5, 1.15, 1.4), V3(-0.28, 1.12, 0.9), eio(lt / d))); cam.lookAt(P); xr(P); blit();
      pill('NIGHT 2', 540, 190, eob(seg(lt, tw - 0.2, tw + 0.05)), '#9DB0FF', 'rgba(12,14,20,0.8)', 56);
      hormoneBars(540, 470, eob(seg(lt, fl - 0.3, fl)), eio(seg(lt, up - 0.3, up + 0.2)), eio(seg(lt, dn - 0.3, dn + 0.2)));
      label('STOMACH', 780, 1180, ...screen(I.stomach.getWorldPosition(V3(0, 0, 0)), cam), eob(seg(lt, 0.2, 0.45)));
    } });
    cue(st, 'whoosh'); cue(st + fl, 'zip', { gain: 0.35 }); cue(st + up, 'pop', { gain: 0.4 }); cue(st + dn, 'plop', { gain: 0.4 }); cue(st + up, 'bubbles', { dur: 1.0, gain: 0.35 });
    add({ id: 'S05', at: cr, note: 'night kitchen: tired hero stares down at donuts and chips, push in', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [20, -6, 0], lid: 0.35, look: [0, 16], shL: [12, 0, 18], shR: [12, 0, 18], elL: 25, elR: 25, spine: [6, 0, 0] });
      const P = lerpV(V3(0.05, 1.3, -0.25), V3(0.08, 1.33, -0.3), eio(lt / d)); cam.position.copy(lerpV(V3(-0.2, 1.65, 2.05), V3(-0.1, 1.67, 1.8), eio(lt / d))); cam.lookAt(P); kitchenR(cam.position.distanceTo(V3(0.05, 1.0, 0.02)), NIGHT); blit();
      pill('CRAVING JUNK FOOD', 540, 1180, eob(seg(lt, fo - 0.4, fo - 0.1)), '#FFD43B', 'rgba(12,14,20,0.8)', 58);
    } });
    cue(cr, 'whoosh'); cue(cr + fo, 'gulp', { gain: 0.45 }); }

  // 4 · end of week: x-ray body, sugar (gold dots) lingers in the blood, 40% LONGER
  { const st = cut(3), en = Wd('end', 3) - st, fp = Wd('forty', 3) - st, sg = Wd('sugar', 3) - st;
    add({ id: 'S06', at: st, note: 'x-ray full body: gold sugar dots crowd the blood and drain slowly', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [2, -4, 0] }); xh.group.updateMatrixWorld(true);
      sug.count = Math.floor(140 * eo(seg(lt, 0.1, 1.2)));
      for (let i = 0; i < sug.count; i++) { const ph = (rnd(i) + lt * 0.06) % 1, y = lerp(0.95, 1.5, rnd(i + 2)), sp = 0.12 * Math.sin(ph * 6.28 + rnd(i + 4) * 6.28);
        setI(sug, i, V3(sp + (rnd(i + 6) - 0.5) * 0.08, y + 0.03 * Math.sin(lt * 0.8 + i), (rnd(i + 7) - 0.5) * 0.12), 0.7 + 0.6 * rnd(i + 9)); } sug.instanceMatrix.needsUpdate = true;
      xmat.uniforms.uCol.value.copy(CYAN).lerp(GOLD, 0.25 * eio(seg(lt, fp - 0.3, fp + 0.3)));
      const P = V3(0.0, 1.25, 0); cam.position.copy(lerpV(V3(0.45, 1.35, 2.5), V3(0.25, 1.3, 1.7), eio(lt / d))); cam.lookAt(P); xr(P); blit();
      pill('DAY 7', 540, 190, eob(seg(lt, en - 0.2, en + 0.05)), '#9DB0FF', 'rgba(12,14,20,0.8)', 56);
      pill('SUGAR CLEARS 40% SLOWER', 540, 1180, eob(seg(lt, fp - 0.15, fp + 0.1)), '#FFD43B', 'rgba(12,14,20,0.8)', 54);
      label('BLOOD SUGAR', 780, 1020, ...screen(V3(0.06, 1.2, 0.05), cam), eob(seg(lt, sg - 0.3, sg)));
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sparkle', { dur: 1.2, gain: 0.3 }); cue(st + fp, 'slam', { gain: 0.4 }); }

  // 5 · flu shot study: two glasses of antibodies, rested vs 4 hours
  { const st = cut(4), fl = Wd('flu', 4) - st, hf = Wd('half', 4) - st, an = Wd('antibodies', 4) - st;
    add({ id: 'S07', at: st, note: 'dark studio: two glasses of glowing antibodies fill, 4-HOUR one stops at half', draw(lt, d, t, blit) {
      const k = eo(seg(lt, 0.15, hf + 0.2)); ST.A.setLevel(lerp(0.02, 0.92, k)); ST.B.setLevel(lerp(0.02, 0.44, Math.min(1, k * 2.1)));
      cam.position.copy(lerpV(V3(0.05, 0.4, 1.6), V3(0.0, 0.3, 1.3), eio(lt / d))); cam.lookAt(0, 0.15, 0); E.render(ST.scene, cam, { ...LLOOK, focus: cam.position.length(), bloom: 0.3, bloomThreshold: 0.8 }); blit();
      const [ax] = screen(V3(-0.12, 0, 0), cam), [bx] = screen(V3(0.12, 0, 0), cam);
      pill('FLU SHOT STUDY', 540, 330, eob(seg(lt, fl - 0.2, fl + 0.05)), '#FFFFFF', 'rgba(12,14,20,0.8)', 62);
      pill('8 HOURS', ax, 1180, eob(seg(lt, fl, fl + 0.25)), '#7CF29A', 'rgba(12,14,20,0.8)', 50);
      pill('4 HOURS', bx, 1180, eob(seg(lt, fl + 0.1, fl + 0.35)), '#FF8A5A', 'rgba(12,14,20,0.8)', 50);
      pill('ANTIBODIES: ½', 540, 470, eob(seg(lt, hf - 0.2, hf + 0.05)), '#4FD1E8', 'rgba(12,14,20,0.8)', 62);
    } });
    cue(st, 'whoosh'); cue(st + fl + 0.1, 'bubbles', { dur: 1.4, gain: 0.4 }); cue(st + hf, 'slam', { gain: 0.45 }); }

  // 6 · reaction time gets worse each day (tired face) → but feels only a little sleepy
  { const st = cut(5), br = Wd('brain', 5) - st, sl = Wd('slower', 5) - st, dy = Wd('day', 5) - st, wh = Wd('while', 5) - st, lt2 = Wd('little', 5) - st;
    add({ id: 'S08', at: st, note: 'face close-up in grey morning: lids droop day by day, day counter + slow meter at top', draw(lt, d, t, blit) {
      reset(); const day = 1 + Math.floor(6 * clamp(seg(lt, br, wh))), feel = eio(seg(lt, wh - 0.2, wh + 0.3));
      hero.pose({ head: [6 + 3 * day / 7 * (1 - feel), 3 * Math.sin(lt * 0.8), 0], lid: lerp(0.15 + 0.07 * day, 0.2, feel), look: [0, 4], shL: [8, 0, 14], shR: [8, 0, 14] });
      cam.position.copy(lerpV(V3(0.38, 1.66, 0.6), V3(0.22, 1.68, 0.4), eio(lt / d))); cam.lookAt(FACE); kitchenR(cam.position.distanceTo(FACE), { exposure: 0.7, warm: -0.12 }); blit();
      const a1 = eob(seg(lt, br - 0.2, br + 0.05)) * (1 - seg(lt, wh - 0.2, wh));
      pill(`DAY ${day}: SLOWER ${'▮'.repeat(day)}`, 540, 190, a1, '#FF8A5A', 'rgba(12,14,20,0.8)', 54);
      pill('FEELS: “A LITTLE SLEEPY”', 540, 190, eob(seg(lt, wh, wh + 0.25)), '#FFFFFF', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); for (let k = 0; k < 6; k++) cue(st + br + k * (wh - br) / 6, 'tock', { gain: 0.25 }); cue(st + lt2, 'pop', { gain: 0.35 }); }

  // 7 · "you're not fine": x-ray brain dull, red warning; tired signal muted
  { const st = cut(6), nf = Wd('not', 6) - st, no = Wd('noticing', 6) - st, ti = Wd('tired', 6) - st;
    add({ id: 'S09', at: st, note: 'x-ray head: brain flashes red on NOT FINE, then the tired signal mutes', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, -6, 0] }); const c = brainC(); const fl = lt < no - 0.2 ? 0.5 + 0.5 * Math.sin(lt * 14) : 0;
      BR.mat.emissive.copy(SLEEPY).lerp(RED, fl); BR.mat.emissiveIntensity = 0.2 + 0.35 * fl; xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.4 * fl);
      const a = lerp(-0.4, -0.15, eio(lt / d)), r = lerp(1.1, 0.85, eio(lt / d));
      cam.position.set(c.x + Math.sin(a) * r, c.y - 0.02, c.z + Math.cos(a) * r); cam.lookAt(c.x, c.y - 0.06, c.z); xr(c, { bloom: 0.45, bloomThreshold: 0.7 }); blit();
      pill('NOT FINE', 540, 330, eob(seg(lt, nf - 0.2, nf + 0.05)) * (1 - seg(lt, no - 0.3, no - 0.1)), '#FF5A5A', 'rgba(12,14,20,0.8)', 76);
      warning(540, 1150, eob(seg(lt, nf - 0.1, nf + 0.2)) * (1 - seg(lt, no - 0.3, no - 0.1)) * 0.6);
      pill('TIRED ALARM: MUTED', 540, 1180, eob(seg(lt, ti - 0.3, ti)), '#9DB0FF', 'rgba(12,14,20,0.8)', 58);
    } });
    cue(st, 'whoosh'); cue(st + nf, 'alarm', { dur: 1.2, gain: 0.3 }); cue(st + nf, 'slam', { gain: 0.45 }); cue(st + ti, 'plop', { gain: 0.4 }); }

  // 8 · tonight: sleeper sleeps peacefully, clock 11 PM → 6 AM, 7+ HOURS ✓, pull back
  { const st = cut(7), sv = Wd('seven', 7) - st;
    add({ id: 'S10', at: st, note: 'bedroom: lamp clicks off, peaceful sleep, clock 11 PM → 6 AM, pull back', draw(lt, d, t, blit) {
      reset(); const off = seg(lt, 0.2, 0.35); B.lamp.intensity = 1.2 * (1 - off); B.shade.material.emissiveIntensity = 1.2 * (1 - off) + 0.05;
      sleeper.pose({ lid: 1, head: [0, 0, 6] });
      const P = SFACE(); cam.position.copy(lerpV(V3(0.3, 1.75, 0.3), V3(0.7, 2.6, 1.3), eio(lt / d))); cam.lookAt(P.clone().add(V3(0, 0, 0.4 * eio(lt / d)))); bedR(cam.position.distanceTo(P)); blit();
      const m = lerp(23 * 60, 30 * 60, eio(seg(lt, 0.3, sv + 0.2))); clock(540, 250, eob(seg(lt, 0.05, 0.3)), Math.floor(m / 60), m % 60);
      pill(fmt(m), 540, 440, eob(seg(lt, 0.1, 0.35)), '#9DB0FF', 'rgba(12,14,20,0.8)', 50);
      pill('7+ HOURS ✓', 540, 1180, eob(seg(lt, sv - 0.2, sv + 0.05)), '#7CF29A', 'rgba(12,14,20,0.8)', 72);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'tock', { gain: 0.4 }); cue(st + sv, 'sparkle', { dur: 1.2, gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
