// WHAT IF THE EARTH STOPPED SPINNING FOR ONE SECOND? : shot list (Deep Dive 3D).
// Worlds: (A) space: the globe, (B) a sunny field with trees + houses (east = +x, screen right), (C) x-ray stage,
// (D) a coast with a moving wave.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera, lightRig } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { noise3 } from './core/sdf.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const std = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const fbm = (x, y, z) => noise3(x, y, z) + 0.5 * noise3(x * 2.1, y * 2.1, z * 2.1) + 0.25 * noise3(x * 4.3, y * 4.3, z * 4.3);

// ── A · space and the globe ──
function space(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#03060F');
  const sp = []; for (let i = 0; i < 1600; i++) { const v = V3(rnd(i) * 2 - 1, rnd(i + 0.3) * 2 - 1, rnd(i + 0.7) * 2 - 1).normalize().multiplyScalar(60); sp.push(v.x, v.y, v.z); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#CFE2FF', size: 0.12, sizeAttenuation: true })));
  const sph = (x, y, w, h) => { const lon = x / w * Math.PI * 2, lat = (0.5 - y / h) * Math.PI; return [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon), lat]; };
  const map = canvasTex(1024, 512, (g, w, h) => {
    const im = g.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [cx, cy, cz, lat] = sph(x, y, w, h);
      const n = fbm(cx * 1.7 + 3, cy * 1.7 + 1, cz * 1.7 + 7), m = noise3(cx * 6, cy * 6, cz * 6), k = (y * w + x) * 4;
      let r, gg, b;
      if (Math.abs(lat) > 1.25 + 0.06 * m) { r = 240; gg = 246; b = 250; }
      else if (n > 0.18) { const dry = clamp((n - 0.5) * 2 + m * 0.3); r = lerp(88, 196, dry); gg = lerp(160, 168, dry); b = lerp(84, 110, dry); }
      else { const s2 = clamp((n + 0.1) / 0.28); r = lerp(22, 52, s2); gg = lerp(78, 150, s2); b = lerp(160, 214, s2); }
      d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });
  const cloudMap = canvasTex(1024, 512, (g, w, h) => {
    const im = g.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [cx, cy, cz] = sph(x, y, w, h);
      const n = fbm(cx * 3 + 11, cy * 5 + 2, cz * 3 + 5), k = (y * w + x) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = clamp((n - 0.25) * 2.2) * 230;
    }
    g.putImageData(im, 0, 0);
  });
  const tilt = new THREE.Group(); tilt.rotation.z = -0.41; scene.add(tilt);
  const spin = new THREE.Group(); tilt.add(spin);
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map, roughness: 0.75, metalness: 0 })); spin.add(earth);
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.012, 96, 64), new THREE.MeshStandardMaterial({ map: cloudMap, transparent: true, depthWrite: false, roughness: 1 })); spin.add(clouds);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.07, 64, 48), SETS.xrayMaterial('#5FA8FF', 1.1)); tilt.add(atm);
  // "you": a glowing pin on the surface (front-facing at spin angle 0)
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), new THREE.MeshBasicMaterial({ color: '#FF4040', toneMapped: false }));
  pin.position.set(Math.cos(0.32) * Math.sin(0), Math.sin(0.32), Math.cos(0.32) * Math.cos(0)).multiplyScalar(1.01); spin.add(pin);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: '#FF6060', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })); pin.add(halo);
  const sun = new THREE.DirectionalLight('#FFF4E0', 3.4); sun.position.set(-5, 1.5, 4); scene.add(sun);
  scene.add(new THREE.AmbientLight('#4060A0', 0.25));
  return { scene, spin, pin, halo, setAngle(a, cloudA = a) { spin.rotation.y = a; clouds.rotation.y = 0; } };
}

// ── B · the field ──
function tree(s = 1) {
  const g = new THREE.Group();
  const trunk = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.12 * s, 1.3 * s, 10), std('#7A5236', 0.9))); trunk.position.y = 0.65 * s; g.add(trunk);
  const leaf = std('#4F9B45', 0.8);
  for (let i = 0; i < 6; i++) { const b = sh(new THREE.Mesh(new THREE.SphereGeometry((0.42 + rnd(i) * 0.15) * s, 18, 14), leaf)); b.position.set(Math.sin(i * 2.1) * 0.35 * s, (1.45 + (i % 3) * 0.25) * s, Math.cos(i * 2.1) * 0.3 * s); g.add(b); }
  return g;
}
function house(wall = '#F2E3C9', roofC = '#C0503A') {
  const g = new THREE.Group();
  const body = sh(new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.3), std(wall, 0.8))); body.position.y = 0.5; g.add(body);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.55, 0.02), std('#7A4E32')); door.position.set(-0.3, 0.28, 0.66); g.add(door);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.02), std('#BFE3F5', 0.2)); win.position.set(0.35, 0.55, 0.66); g.add(win);
  const shp = new THREE.Shape(); shp.moveTo(-0.85, 0); shp.lineTo(0.85, 0); shp.lineTo(0, 0.75); shp.closePath();
  const rg = new THREE.ExtrudeGeometry(shp, { depth: 1.5, bevelEnabled: false }); rg.translate(0, 0, -0.75);
  const roof = sh(new THREE.Mesh(rg, std(roofC, 0.6))); const rp = new THREE.Group(); rp.position.y = 1.0; rp.add(roof); g.add(rp);
  return { group: g, roof: rp };
}
function field(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.35;
  scene.background = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5FA8E8'); gr.addColorStop(0.75, '#BFE0F7'); gr.addColorStop(1, '#E7F2FA'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog('#D6EAF7', 14, 55);
  const grass = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#6BA84E'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${i % 2 ? 50 : 140},${i % 2 ? 110 : 190},${i % 2 ? 40 : 90},0.25)`; g.fillRect(rnd(i) * w, rnd(i + 0.5) * h, 2, 6); } });
  grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(30, 30);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), std('#ffffff', 0.95, { map: grass })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 60), std('#D8C49A', 0.95)); path.rotation.x = -Math.PI / 2; path.position.set(-1.6, 0.005, -10); path.receiveShadow = true; scene.add(path);
  const trees = [[-3, -4, 1], [2.6, -5, 1.1], [-0.6, -9, 1.2], [5, -3, 0.9], [-6, -2, 1.1], [7.5, -9, 1.3], [-8, -10, 1.2], [1, -14, 1.3]].map(([x, z, s]) => { const t = tree(s); t.position.set(x, 0, z); scene.add(t); return t; });
  const houses = [[-4.6, -7.5, '#F2E3C9', '#C0503A'], [4.2, -9.5, '#E9EEF2', '#3E6FA8'], [9, -5, '#F4D9B0', '#B5483A']].map(([x, z, w, r]) => { const h = house(w, r); h.group.position.set(x, 0, z); h.group.rotation.y = -0.15; scene.add(h.group); return { ...h, base: h.roof.position.clone() }; });
  const cl = []; for (let i = 0; i < 6; i++) { const c = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1 + rnd(i * 4 + k) * 0.6, 16, 12), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1, emissive: '#FFFFFF', emissiveIntensity: 0.35 })); b.position.set(k * 1.1 - 1.6, Math.sin(k * 2) * 0.3, 0); b.scale.y = 0.6; c.add(b); } c.position.set(-25 + i * 10, 11 + rnd(i) * 3, -30 - rnd(i + 2) * 8); scene.add(c); cl.push(c); }
  const N = 260, deb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), std('#C9B27A', 0.9), N); deb.count = 0; scene.add(deb);
  lightRig(scene, { key: '#FFE6C4', keyI: 3.6, keyPos: [-6, 9, 6], target: [0, 0, -3], shadowBox: 12, hemiI: 0.9, sky: '#DDEEFF', ground: '#6B8A4A' });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3(1, 1, 1);
  return {
    scene, trees, houses,
    /** wind 0..1: debris streams east (+x); bend 0..1: trees lean east; roofs 0..1: roofs fly off */
    update(t, wind = 0, bend = 0, roofs = 0) {
      trees.forEach((tr, i) => { tr.rotation.z = -(0.025 * Math.sin(t * 1.3 + i) * (1 - wind) + bend * (1.25 + 0.15 * rnd(i)) + wind * 0.12 * Math.sin(t * 17 + i)); });
      cl.forEach((c, i) => { c.position.x = -25 + i * 10 + t * 0.3; });
      deb.count = Math.floor(N * clamp(wind * 1.5));
      for (let i = 0; i < deb.count; i++) { const x = ((rnd(i) * 40 + t * (30 + rnd(i + 3) * 25)) % 40) - 20; v.set(x, 0.1 + rnd(i + 1) * 4, 2 - rnd(i + 2) * 16); s3.set(1 + 4 * wind, 1, 1); m4.compose(v, q, s3); deb.setMatrixAt(i, m4); }
      deb.instanceMatrix.needsUpdate = true;
      houses.forEach((h, i) => { const k = clamp(roofs - i * 0.12); h.roof.position.set(h.base.x + k * k * 9, h.base.y + k * 2.2 + Math.sin(k * 3) * 0.4, h.base.z); h.roof.rotation.set(k * 0.6, 0, -k * 3.2); });
    },
  };
}

// ── D · the coast ──
const sandY = (x) => -0.6 + Math.max(0, x + 2) * 0.12;
function coast(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.2;
  scene.background = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6FB3EA'); gr.addColorStop(1, '#E4F1FA'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog('#DCEBF6', 50, 140);
  const sandG = new THREE.PlaneGeometry(40, 50, 40, 10); sandG.rotateX(-Math.PI / 2); const sp = sandG.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i); sp.setY(i, sandY(x)); } sandG.computeVertexNormals();
  const sand = new THREE.Mesh(sandG, std('#E6CF9A', 0.95));  sand.receiveShadow = true; scene.add(sand);
  const wg = new THREE.PlaneGeometry(70, 50, 210, 50); wg.rotateX(-Math.PI / 2); const wp = wg.attributes.position, base = Float32Array.from(wp.array);
  const col = new Float32Array(wp.count * 3); wg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, envMapIntensity: 0.25 })); water.position.x = -20; scene.add(water);
  const hs = [[6.5, -3], [9, 1.5], [11.5, -5.5]].map(([x, z]) => { const h = house(); h.group.position.set(x, sandY(x) - 0.05, z); h.group.rotation.y = -0.5; scene.add(h.group); return h; });
  const trs = [[5, 3], [8, -7], [13, 0]].map(([x, z]) => { const t = tree(1); t.position.set(x, sandY(x) - 0.05, z); scene.add(t); return t; });
  lightRig(scene, { key: '#FFE6C4', keyI: 3.4, keyPos: [-8, 10, 8], target: [4, 0, 0], shadowBox: 14, hemiI: 0.9, sky: '#DDEEFF', ground: '#8A7A5A' });
  const DEEP = new THREE.Color('#145A9A'), SHAL = new THREE.Color('#47A9D8'), FOAM = new THREE.Color('#F4FBFF'), c = new THREE.Color();
  return {
    scene, houses: hs, trees: trs,
    /** crest at world x = xc with height a */
    update(t, xc, a) {
      for (let i = 0; i < wp.count; i++) {
        const x = base[i * 3] - 20, z = base[i * 3 + 2];
        const d = x - xc, front = d > 0 ? Math.exp(-(d * d) / 2.2) : Math.exp(-(d * d) / 40);
        const y = 0.06 * Math.sin(x * 1.3 + t * 2 + z * 0.7) + 0.05 * Math.sin(z * 1.9 - t * 1.6) + a * front + (d < 0 ? a * 0.35 * clamp(-d / 6) : 0);
        wp.setY(i, y);
        const f = clamp((y - 0.6) * 1.5) * clamp(1 - Math.abs(d + 0.2) / 0.9); c.copy(DEEP).lerp(SHAL, clamp(0.3 + front * 0.6)).lerp(FOAM, f); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      wp.needsUpdate = true; wg.attributes.color.needsUpdate = true; wg.computeVertexNormals();
      trs.forEach((tr, i) => { tr.rotation.z = -0.03 * Math.sin(t * 1.5 + i) - clamp((xc - tr.position.x + 3) / 4) * 1.1; });
    },
  };
}

// 2D: horizontal speed streaks (wind / motion), dir +1 = to the right
function streaks(lt, k, dir = 1, y0 = 120, y1 = 1180, n = 26) {
  if (k <= 0) return; ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const len = 160 + rnd(i) * 320, sp = 2600 + rnd(i + 1) * 2200, y = y0 + rnd(i + 2) * (y1 - y0); let x = ((rnd(i + 3) * 2000 + lt * sp) % 2000) - 500; if (dir < 0) x = W - x;
    ctx.globalAlpha = 0.35 * k * (0.5 + rnd(i + 4) * 0.5); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4 + rnd(i + 5) * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dir * len, y); ctx.stroke(); }
  ctx.restore();
}
// 2D: a big bold arrow with a word, centred at (x, y); dir +1 right
function arrow(x, y, s, dir, text, col = '#FFD43B') {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-260, -42); ctx.lineTo(130, -42); ctx.lineTo(130, -100); ctx.lineTo(270, 0); ctx.lineTo(130, 100); ctx.lineTo(130, 42); ctx.lineTo(-260, 42); ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0; ctx.scale(dir, 1); ctx.font = '900 44px Inter'; ctx.fillStyle = '#14161C'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, -40 * dir, 3); ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const SLOOK = { aperture: 0, bloom: 0.45, bloomThreshold: 0.6, vignette: 0.5, warm: 0 }, FLOOK = { aperture: 0.002, maxblur: 0.008, bloom: 0.18 }, XLOOK = { aperture: 0.0012, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 };
  const shake = (k, t) => { if (k <= 0) return; cam.position.x += Math.sin(t * 91) * 0.03 * k; cam.position.y += Math.sin(t * 73 + 1) * 0.03 * k; };

  const SP = space(E), F = field(E), CO = coast(E);
  const hero = new Human({ shirt: '#E2574C' }); F.scene.add(hero.group);
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat); const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group);
  let grid = null; X.scene.traverse((o) => { if (o.isGridHelper) grid = o; });
  const reset = () => { hero.group.visible = true; hero.pose({}); hero.group.rotation.set(0, 0, 0); hero.group.position.set(0, 0, 0); F.update(0, 0, 0, 0); xh.pose({}); xh.group.rotation.set(0, 0, 0); xh.group.position.set(0, 0, 0); SP.halo.scale.setScalar(1); SP.pin.visible = false; };
  const RATE = 0.55;
  const FACE = V3(0, 1.66, 0.05);
  const spaceRender = (extra = {}) => E.render(SP.scene, cam, { ...SLOOK, ...extra });
  const fieldRender = (focus, extra = {}) => E.render(F.scene, cam, { ...FLOOK, focus, ...extra });

  // 1 · HOOK: Earth spinning in space … and it stops
  { const st = cut(0), stop = Wd('stopped', 0) - st, ws = Wd('second', 0) - st;
    add({ id: 'S01', at: st, note: 'globe spinning, freezes on "stopped"', draw(lt, d, t, blit) {
      reset(); const a = lt < stop ? lt * RATE : stop * RATE + (1 - Math.exp(-(lt - stop) * 30)) * 0.02; SP.setAngle(a + 1.2);
      cam.position.copy(lerpV(V3(0.6, 0.6, 8.6), V3(0.2, 0.25, 6.4), eio(lt / d))); cam.lookAt(0, -0.35, 0); shake(lt > stop ? Math.exp(-(lt - stop) * 6) : 0, t); spaceRender(); blit();
      pill('1 SECOND', 540, 300, eob(seg(lt, ws - 0.1, ws + 0.2)), '#FFD43B', 'rgba(12,14,20,0.8)', 70);
    } });
    cue(st + 0.1, 'slide', { dur: stop, gain: 0.35 }); cue(st + stop, 'slam', { gain: 0.8 }); }

  // 2 · you're spinning at up to 1,000 mph (pin on the globe, counter)
  { const st = cut(1), wt = Wd('thousand', 1) - st;
    add({ id: 'S02', at: st, note: 'close on the globe, YOU pin, speed counter', draw(lt, d, t, blit) {
      reset(); SP.pin.visible = true; SP.setAngle(-0.5 + lt * 0.25); SP.halo.scale.setScalar(1 + 0.3 * Math.sin(lt * 6));
      const pw = SP.pin.getWorldPosition(V3(0, 0, 0)); const dir = pw.clone().normalize();
      cam.position.copy(lerpV(dir.clone().multiplyScalar(4.2).add(V3(0.5, 0.2, 0.8)), dir.clone().multiplyScalar(3.5).add(V3(0.2, 0.1, 0.4)), eio(lt / d))); cam.lookAt(pw.clone().multiplyScalar(0.6));
      spaceRender(); blit();
      const [px, py] = screen(pw, cam); label('YOU', clamp(px + 220, 200, 880), py - 260, px, py, eob(seg(lt, 0.1, 0.4)));
      const k = eo(seg(lt, wt - 0.8, wt + 0.2)); pill(`${Math.round(1000 * k).toLocaleString('en-US')} MPH`, 540, 1130, eob(seg(lt, 0.3, 0.55)), '#FFD43B', 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); cue(st + 0.35, 'pop', { gain: 0.5 }); }

  // 3 · you never feel it: calm field, ground / air / oceans move with you
  { const st = cut(2), wG = Wd('ground', 2) - st, wA = Wd('air', 2) - st, wO = Wd('oceans', 2) - st, wM = Wd('move', 2) - st;
    add({ id: 'S03', at: st, note: 'hero standing calmly in a sunny field, three pills', draw(lt, d, t, blit) {
      reset(); F.update(t); hero.pose({ head: [-4, 8 * Math.sin(lt * 0.8), 0], lid: 0, look: [6, -4], shL: [4, 0, 8], shR: [4, 0, 8] }); hero.group.rotation.y = 0.25;
      const a = lerp(0.55, -0.1, eio(lt / d)); cam.position.set(Math.sin(a) * 3.3, 1.35, Math.cos(a) * 3.3); cam.lookAt(0, 1.15, 0); fieldRender(3.3); blit();
      pill('GROUND', 230, 1130, eob(seg(lt, wG - 0.1, wG + 0.2)), '#7CF29A', 'rgba(12,14,20,0.8)', 54);
      pill('AIR', 540, 1130, eob(seg(lt, wA - 0.1, wA + 0.2)), '#9FE3FF', 'rgba(12,14,20,0.8)', 54);
      pill('OCEANS', 850, 1130, eob(seg(lt, wO - 0.1, wO + 0.2)), '#6FB8FF', 'rgba(12,14,20,0.8)', 54);
      pill('ALL MOVING WITH YOU', 540, 1020, eob(seg(lt, wM - 0.1, wM + 0.2)) * 0.9, '#FFFFFF', 'rgba(12,14,20,0.8)', 52);
    } });
    cue(st, 'whoosh'); [wG, wA, wO].forEach((w) => cue(st + w, 'pop', { gain: 0.45 })); }

  // 4 · if the planet suddenly stopped, everything keeps going (globe jolts to a stop; arrow)
  { const st = cut(3), stop = Wd('stopped', 3) - st, go = Wd('going', 3) - st;
    add({ id: 'S04', at: st, note: 'globe slams to a stop, KEEPS GOING arrow', draw(lt, d, t, blit) {
      reset(); const a = lt < stop ? lt * RATE * 1.6 : stop * RATE * 1.6 + (1 - Math.exp(-(lt - stop) * 30)) * 0.03; SP.setAngle(a + 2.4);
      cam.position.copy(lerpV(V3(-0.9, 0.4, 6.0), V3(-0.4, 0.15, 5.2), eio(lt / d))); cam.lookAt(0, -0.3, 0); shake(lt > stop ? Math.exp(-(lt - stop) * 4) * 1.4 : 0, t); spaceRender(); blit();
      pill('STOP!', 540, 300, lt > stop ? eob(seg(lt, stop, stop + 0.25)) : 0, '#FF5A5A', 'rgba(12,14,20,0.8)', 80);
      arrow(540, 1110, eob(seg(lt, go - 0.25, go + 0.1)), 1, 'KEEPS GOING');
    } });
    cue(st, 'whoosh'); cue(st + stop, 'slam', { gain: 0.9 }); cue(st + go - 0.2, 'zip', { gain: 0.5 }); }

  // 5 · you'd shoot sideways faster than a jet (x-ray body flying east, grid rushing past)
  { const st = cut(4), wj = Wd('jet', 4) - st;
    add({ id: 'S05', at: st, note: 'x-ray body flying sideways, streaks, 1,000 vs 575 mph', draw(lt, d, t, blit) {
      reset(); xh.group.rotation.z = -Math.PI / 2 + 0.08 * Math.sin(lt * 3); xh.group.position.set(-0.9, 1.25 + 0.04 * Math.sin(lt * 5), 0);
      xh.pose({ shL: [170, 0, 20], shR: [160, 0, 25], elL: 20, elR: 30, hipL: [-10 + 15 * Math.sin(lt * 7), 0, 4], hipR: [10 - 15 * Math.sin(lt * 7), 0, 4], knL: 30, knR: 20, head: [10, 0, 0], lid: -0.4 });
      if (grid) grid.position.x = -((lt * 9) % 0.5);
      cam.position.copy(lerpV(V3(3.2, 1.9, 4.6), V3(2.6, 1.6, 3.8), eio(lt / d))); cam.lookAt(0.1, 1.2, 0); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0.1, 1.2, 0)) }); blit();
      streaks(lt, 1, 1, 300, 1150);
      pill('YOU: 1,000 MPH', 540, 300, eob(seg(lt, 0.15, 0.4)), '#FF6B6B', 'rgba(12,14,20,0.8)', 62);
      pill('JET: 575 MPH', 540, 1195, eob(seg(lt, wj - 0.15, wj + 0.15)), '#9FE3FF', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: cut(5) - st, gain: 0.55 }); }

  // 6 · the air blasts past faster than sound (empty field, wind, debris, trees whipping)
  { const st = cut(5), wb = Wd('blast', 5) - st, ws = Wd('sound', 5) - st;
    add({ id: 'S06', at: st, note: 'field in a supersonic wind: debris streams east, trees bend', draw(lt, d, t, blit) {
      reset(); hero.group.visible = false; const w = eo(seg(lt, wb - 0.5, wb + 0.3)); F.update(t, w, w * 0.35, 0);
      cam.position.copy(lerpV(V3(-1.5, 1.7, 6.5), V3(-0.6, 1.5, 4.6), eio(lt / d))); cam.lookAt(1, 1.4, -4); shake(w * 0.6, t); fieldRender(7, { aperture: 0.001 }); blit();
      streaks(lt, w, 1, 150, 1200, 34);
      pill('WIND: 1,000 MPH', 540, 300, eob(seg(lt, wb, wb + 0.3)), '#FFFFFF', 'rgba(12,14,20,0.8)', 64);
      pill('FASTER THAN SOUND', 540, 1130, eob(seg(lt, ws - 0.2, ws + 0.1)), '#FFD43B', 'rgba(12,14,20,0.8)', 52);
    } });
    cue(st + wb - 0.4, 'slide', { dur: cut(7) - st - wb + 0.4, gain: 0.8 }); cue(st + wb, 'whoosh'); }

  // 7 · flattening forests, tearing roofs off (wide, trees fall east, roofs fly)
  { const st = cut(6), wr = Wd('roofs', 6) - st;
    add({ id: 'S07', at: st, note: 'wide field: trees flatten east, roofs fly off', draw(lt, d, t, blit) {
      reset(); hero.group.visible = false; F.update(t, 1, eo(seg(lt, 0.1, 1.2)), seg(lt, wr - 0.3, d + 0.4) * 1.1);
      cam.position.copy(lerpV(V3(1.0, 3.0, 8.5), V3(1.8, 2.6, 7.0), eio(lt / d))); cam.lookAt(3, 1.0, -7); shake(0.5, t); fieldRender(10, { aperture: 0.001 }); blit();
      streaks(lt, 0.9, 1, 150, 1200, 30);
      warning(540, 330, eob(seg(lt, 0.2, 0.5)) * 0.7);
    } });
    cue(st + 0.2, 'thud', { gain: 0.6 }); cue(st + 0.6, 'thud', { gain: 0.5 }); cue(st + wr, 'slam', { gain: 0.6 }); }

  // 8 · the oceans keep going too: a huge wave sweeps over the coast
  { const st = cut(7), ww = Wd('waves', 7) - st, dd = cut(8) - st;
    add({ id: 'S08', at: st, note: 'coast: wave rises and sweeps east over the beach', draw(lt, d, t, blit) {
      reset(); const k = seg(lt, 0, d); CO.update(t, lerp(-16, 7, eio(k)), lerp(0.4, 2.1, eo(seg(lt, 0, ww + 0.5))));
      cam.position.copy(lerpV(V3(17, 4.2, 11), V3(15, 3.6, 9), eio(k))); cam.lookAt(4, 0.8, -3); E.render(CO.scene, cam, { ...FLOOK, aperture: 0 }); blit();
      streaks(lt, 0.5, 1, 150, 700, 14);
      pill('GIANT WAVES', 540, 300, eob(seg(lt, ww - 0.2, ww + 0.1)), '#6FC8FF', 'rgba(12,14,20,0.8)', 64);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: dd - 0.2, gain: 0.7 }); }

  // 9 · Earth starts again a second later: it all happens again, in reverse
  { const st = cut(8), wst = Wd('starts', 8) - st, wr = Wd('reverse', 8) - st;
    add({ id: 'S09', at: st, note: 'globe jolts back into spin, REVERSE arrow', draw(lt, d, t, blit) {
      reset(); const on = lt > wst; SP.setAngle(3.0 + (on ? (lt - wst) * RATE * 1.6 : 0));
      cam.position.copy(lerpV(V3(0.8, -0.2, 6.2), V3(0.3, 0.0, 5.0), eio(lt / d))); cam.lookAt(0, -0.3, 0); shake(on ? Math.exp(-(lt - wst) * 4) * 1.2 : 0, t); spaceRender(); blit();
      pill('+1 SECOND', 540, 300, eob(seg(lt, wst - 0.1, wst + 0.2)), '#FFD43B', 'rgba(12,14,20,0.8)', 64);
      arrow(540, 1110, eob(seg(lt, wr - 0.3, wr)), -1, 'REVERSE', '#FF6B6B');
    } });
    cue(st, 'whoosh'); cue(st + wst, 'slam', { gain: 0.8 }); cue(st + wr - 0.2, 'zip', { gain: 0.5 }); }

  // 10 · good news: nothing could stop the planet that fast (calm globe)
  { const st = cut(9), wn = Wd('nothing', 9) - st;
    add({ id: 'S10', at: st, note: 'calm globe drifting, IMPOSSIBLE pill', draw(lt, d, t, blit) {
      reset(); SP.setAngle(4.0 + lt * 0.2);
      const a = lerp(-0.4, 0.3, eio(lt / d)); cam.position.set(Math.sin(a) * 7.2, 0.5, Math.cos(a) * 7.2); cam.lookAt(0, -0.4, 0); spaceRender({ bloom: 0.55 }); blit();
      pill('IMPOSSIBLE ✓', 540, 300, eob(seg(lt, wn - 0.1, wn + 0.2)), '#7CF29A', 'rgba(12,14,20,0.8)', 68);
    } });
    cue(st, 'whoosh'); cue(st + wn, 'sparkle', { dur: 1.2, gain: 0.5 }); }

  // 11 · slowing by about two milliseconds a century (calm field, hero looks up)
  { const st = cut(10), w2 = Wd('two', 10) - st;
    add({ id: 'S11', at: st, note: 'hero in the calm field looks up, +2 ms pill', draw(lt, d, t, blit) {
      reset(); F.update(t); const k = eio(seg(lt, 0.2, 1.4)); hero.pose({ head: [-16 * k, 6, 0], lid: -0.1, look: [0, -10 * k], shL: [4, 0, 8], shR: [4, 0, 8] }); hero.group.rotation.y = 0.15;
      cam.position.copy(lerpV(V3(0.9, 1.25, 2.4), V3(0.55, 1.35, 1.7), eio(lt / d))); cam.lookAt(0, 1.45, 0); fieldRender(cam.position.distanceTo(FACE), { warm: 0.08, aperture: 0.003 }); blit();
      pill('+2 ms PER CENTURY', 540, 1130, eob(seg(lt, w2 - 0.1, w2 + 0.2)), '#FFD43B', 'rgba(12,14,20,0.8)', 58);
    } });
    cue(st, 'whoosh'); cue(st + w2, 'pop', { gain: 0.55 }); }

  return { shots: S, cues: CUES };
}
