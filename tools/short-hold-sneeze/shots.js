// WHAT HAPPENS IF YOU HOLD IN A SNEEZE? : shot list (Deep Dive 3D).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning, blackout } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const glowMat = (col, op = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

// ── arm solver: find shoulder/elbow angles so the hand (or elbow) reaches a world point ──
const HAND = V3(0, -0.31, 0.012);
function solveArm(h, side, base, cost) {
  const k = side; let p = [...base.sh, base.el], best = Infinity;
  const evalP = (q) => { h.pose({ ...base.pose, ['sh' + k]: [q[0], q[1], q[2]], ['el' + k]: q[3] }); return cost(h); };
  best = evalP(p);
  for (const step of [24, 12, 6, 3, 1.5, 0.75]) {
    let improved = true, guard = 0;
    while (improved && guard++ < 60) {
      improved = false;
      for (let j = 0; j < 4; j++) for (const s of [-1, 1]) {
        const q = p.slice(); q[j] += s * step; if (j === 3) q[3] = clamp(q[3], 0, 150);
        const c = evalP(q); if (c < best - 1e-7) { best = c; p = q; improved = true; }
      }
    }
  }
  return { sh: [p[0], p[1], p[2]], el: p[3], err: best };
}
const handW = (h, k) => h.arm[k].el.localToWorld(HAND.clone());
const elbowW = (h, k) => h.arm[k].el.getWorldPosition(V3(0, 0, 0));

// ── sneeze spray: little droplets flying out in a cone ──
function makeSpray(n = 150) {
  const mat = new THREE.MeshStandardMaterial({ color: '#E6F6FF', emissive: '#A8DCF5', emissiveIntensity: 0.6, roughness: 0.2, transparent: true, opacity: 0.85 });
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat, n); inst.frustumCulled = false;
  const seeds = []; for (let i = 0; i < n; i++) seeds.push([rnd(i) * 2 - 1, rnd(i + 99) * 2 - 1, 0.5 + rnd(i + 7) * 1.1, 0.004 + rnd(i + 3) * 0.006, rnd(i + 50) * 0.12]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  return { mesh: inst, mat,
    update(k, origin, dir, { spread = 0.35, maxD = 9, reach = 0.75 } = {}) {
      inst.visible = k > 0; if (!(k > 0)) return;
      const up = Math.abs(dir.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0), ax = V3().crossVectors(dir, up).normalize(), ay = V3().crossVectors(ax, dir).normalize();
      seeds.forEach(([a, b, sp, r, delay], i) => {
        const kk = Math.max(0, k - delay); let dist = sp * reach * (1 - Math.exp(-3 * kk)); const hit = dist > maxD; dist = Math.min(dist, maxD);
        const off = hit ? 0.6 + 0.6 * clamp((kk - 0.1) * 2) : 1;
        v.copy(dir).multiplyScalar(dist).addScaledVector(ax, a * spread * dist * off).addScaledVector(ay, b * spread * dist * off); v.y -= 0.06 * kk * kk; v.add(origin);
        const vis = kk > 0 ? clamp(2.4 - k * 0.8) : 0; sc.setScalar(Math.max(1e-5, r * vis)); m.compose(v, q, sc); inst.setMatrixAt(i, m);
      });
      inst.instanceMatrix.needsUpdate = true;
    } };
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.001, bloom: 0.3, bloomThreshold: 0.75, vignette: 0.5 };
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B'), GREEN = new THREE.Color('#7CF29A'), AIR = new THREE.Color('#BFF3FF');

  // ── kitchen: hero + the man from Scotland ──
  const K = SETS.kitchen(E);
  const hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const man = new Human({ skin: '#F0C3A6', shirt: '#4C9A5B', hair: '#A9502A', pants: '#3A3A44', iris: '#3D6B8A' }); man.group.position.set(0.1, 0, -0.6); K.scene.add(man.group); man.group.visible = false;
  const spray = makeSpray(); K.scene.add(spray.mesh);
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const noseW = (h) => h.head.localToWorld(V3(0, 0.082, 0.128));
  const fwdW = (h) => V3(0, 0, 1).applyQuaternion(h.head.getWorldQuaternion(new THREE.Quaternion())).normalize();
  const faceW = (h) => h.head.localToWorld(V3(0, 0.11, 0.08));

  // solved arm poses (pinch nose with the right hand; sneeze into the left elbow)
  const PINCH_HEAD = { head: [4, 0, 0], lid: 0.55 };
  const pinchSolve = (h) => solveArm(h, 'R', { pose: PINCH_HEAD, sh: [60, 0, -10], el: 120 }, (hh) => { const n = noseW(hh), f = fwdW(hh); return handW(hh, 'R').distanceTo(n.clone().addScaledVector(f, 0.05).add(V3(0, -0.03, 0))); });
  const PH = pinchSolve(hero), PM = pinchSolve(man);
  const ELB = (() => {
    let p = [70, 0, -20, 110, 20, 0, 10], best = Infinity;
    const lim = [[-20, 160], [-90, 90], [-90, 40], [0, 150], [0, 38], [-45, 45], [0, 20]];
    const ev = (q) => { hero.pose({ shL: [q[0], q[1], q[2]], elL: q[3], head: [q[4], q[5], 0], spine: [q[6], 0, 0] }); const n = noseW(hero), f = fwdW(hero), e = elbowW(hero, 'L'), hd = handW(hero, 'L');
      return e.distanceTo(n.clone().addScaledVector(f, 0.075)) + 0.25 * hd.distanceTo(hero.arm.R.sh.getWorldPosition(V3(0, 0, 0)).add(V3(0, 0.05, 0.12))) + 0.0004 * (Math.abs(q[4]) + Math.abs(q[5])); };
    let bestP = p; best = Infinity;
    for (const init of [[70, 0, -20, 110, 20, 0, 10], [110, 30, -30, 130, 25, -20, 10], [90, -30, -40, 140, 30, 20, 10], [130, 0, -10, 140, 20, 0, 10], [80, 40, 0, 150, 30, -30, 15]]) {
    p = init; let b0 = ev(p);
    for (const step of [16, 8, 4, 2, 1, 0.5]) { let imp = true, g = 0; while (imp && g++ < 80) { imp = false; for (let j = 0; j < 7; j++) for (const s of [-1, 1]) { const q = p.slice(); q[j] = clamp(q[j] + s * step, ...lim[j]); const c = ev(q); if (c < b0 - 1e-7) { b0 = c; p = q; imp = true; } } } }
    if (b0 < best) { best = b0; bestP = p; } }
    p = bestP;
    return { sh: [p[0], p[1], p[2]], el: p[3], head: [p[4], p[5], 0], spine: [p[6], 0, 0], err: best };
  })();
  const ELB_HEAD = { head: ELB.head, spine: ELB.spine };
  window.ARMS = { PH, PM, ELB };
  const armPose = (sol, k, side) => ({ ['sh' + side]: [lerp(0, sol.sh[0], k), lerp(0, sol.sh[1], k), lerp(6, sol.sh[2], k)], ['el' + side]: lerp(10, sol.el, k) });

  // ── x-ray: glass body, lungs, glowing airway ──
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setAllMaterial(xmat); xmat.uniforms.uS.value = 0.6;
  xh.head.children.forEach((c) => { if (!xh.parts.includes(c)) c.visible = false; }); xh.head.children.filter((c) => xh.parts.includes(c))[1].visible = false;
  const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group);
  const PX = pinchSolve(xh);
  const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), false, 'centripetal');
  const AW = curve([[0, 1.405, 0.02], [0, 1.45, 0.026], [0, 1.535, 0.03], [0, 1.578, 0.012], [0, 1.618, -0.004], [0, 1.643, 0.045], [0, 1.632, 0.118]]); // carina → nostril
  const MOUTH = curve([[0, 1.578, 0.012], [0, 1.585, 0.06], [0, 1.594, 0.112]]);
  const EAR = curve([[0, 1.618, -0.004], [-0.04, 1.63, -0.01], [-0.075, 1.648, -0.008], [-0.098, 1.655, -0.005]]);
  const OUT = curve([[0, 1.405, 0.02], [0, 1.45, 0.026], [0, 1.535, 0.03], [0, 1.578, 0.012], [0, 1.618, -0.004], [0, 1.643, 0.045], [0, 1.632, 0.118], [0, 1.62, 0.22], [0, 1.6, 0.42]]);
  const BR = [curve([[0, 1.405, 0.02], [-0.04, 1.39, 0.01], [-0.075, 1.36, 0.0]]), curve([[0, 1.405, 0.02], [0.04, 1.39, 0.01], [0.075, 1.36, 0.0]])];
  const tubeCore = glowMat('#7FE6FF', 0.9), tubeHalo = glowMat('#4FD1E8', 0.22), earCore = glowMat('#7FE6FF', 0.0), earHalo = glowMat('#4FD1E8', 0.0);
  const tubes = new THREE.Group(); X.scene.add(tubes);
  for (const [c, r] of [[AW, 0.0065], [MOUTH, 0.005], ...BR.map((b) => [b, 0.005])]) { tubes.add(new THREE.Mesh(new THREE.TubeGeometry(c, 64, r, 12), tubeCore)); tubes.add(new THREE.Mesh(new THREE.TubeGeometry(c, 64, r * 2.4, 12), tubeHalo)); }
  tubes.add(new THREE.Mesh(new THREE.TubeGeometry(EAR, 48, 0.0035, 10), earCore)); tubes.add(new THREE.Mesh(new THREE.TubeGeometry(EAR, 48, 0.009, 10), earHalo));
  const bone = new THREE.MeshStandardMaterial({ color: '#E6F7FF', emissive: '#7FDDF2', emissiveIntensity: 0.3, roughness: 0.4 });
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.0105, 0.0018, 8, 24), bone); r.rotation.x = Math.PI / 2; r.position.copy(AW.getPoint(0.06 + i * 0.045)); X.scene.add(r); }
  // eardrum (left ear) + its glow
  const drumMat = new THREE.MeshBasicMaterial({ color: '#BFF3FF', transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const drum = new THREE.Mesh(new THREE.SphereGeometry(0.011, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.35), drumMat); drum.rotation.z = Math.PI / 2; drum.position.set(-0.1, 1.655, -0.005); X.scene.add(drum);
  const drumGlow = new THREE.Mesh(new THREE.SphereGeometry(0.012, 20, 14), glowMat('#FF3B3B', 0)); drumGlow.position.copy(drum.position); X.scene.add(drumGlow);
  // the tear in the windpipe
  const holeP = AW.getPoint(0.13).add(V3(0, 0, 0.011));
  const hole = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 16, 12), glowMat('#FF3B3B', 0)); hole.position.copy(holeP); X.scene.add(hole);
  const holeHalo = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), glowMat('#FF3B3B', 0)); holeHalo.position.copy(holeP); X.scene.add(holeHalo);
  // air particles
  const NA = 70, air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0032, 10, 8), glowMat('#FFFFFF', 0.95), NA); air.frustumCulled = false; X.scene.add(air);
  const am = new THREE.Matrix4(), aq = new THREE.Quaternion(), asc = new THREE.Vector3(), ap = new THREE.Vector3();
  const airSet = (fn, col = AIR) => { air.material.color.copy(col); for (let i = 0; i < NA; i++) { const r = fn(i); if (!r) { asc.setScalar(1e-5); am.compose(ap, aq, asc); } else { const [c, u, s = 1] = r; c.getPoint(clamp(u), ap); ap.x += (rnd(i + 3) - 0.5) * 0.006; ap.z += (rnd(i + 9) - 0.5) * 0.006; asc.setScalar(Math.max(1e-5, s)); am.compose(ap, aq, asc); } air.setMatrixAt(i, am); } air.instanceMatrix.needsUpdate = true; };
  const lungs = (k) => I.lungs.forEach((l) => l.scale.set(1 + 0.14 * k, 1 + 0.1 * k, 1 + 0.14 * k));
  const tubeCol = (k, pulse = 0) => { tubeCore.color.copy(AIR).lerp(RED, k); tubeHalo.color.copy(CYAN).lerp(RED, k); tubeHalo.opacity = 0.22 + 0.35 * k * (0.6 + 0.4 * pulse); };
  const xreset = () => {
    xh.pose({}); xmat.uniforms.uCol.value.copy(CYAN); lungs(0); tubeCol(0); airSet(() => null); earCore.opacity = 0; earHalo.opacity = 0; earCore.color.set('#7FE6FF'); earHalo.color.copy(CYAN);
    drum.scale.setScalar(1); drumMat.color.set('#BFF3FF'); drumGlow.material.opacity = 0; drumGlow.scale.setScalar(1); hole.material.opacity = 0; holeHalo.material.opacity = 0; hole.scale.setScalar(1); hole.material.color.copy(RED); holeHalo.material.color.copy(RED);
  };
  const xRender = (focusP, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(focusP), ...extra });
  const pinchX = (k) => xh.pose({ head: [4, 0, 0], ...armPose(PX, k, 'R') });

  const reset = () => { hero.pose({}); man.group.visible = false; hero.group.visible = true; spray.update(0); hero.parts[0].scale.set(1, 1, 1); };
  const chest = (h, k) => h.parts[0].scale.set(1 + 0.03 * k, 1 + 0.012 * k, 1 + 0.08 * k);

  // 1 · HOOK: the tickle. Eyes squint, head tips back, big breath in (face close-up)
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'face close-up: ah... ah... head tips back, squint', draw(lt, d, t, blit) {
      reset(); const k = eio(seg(lt, 0.2, d)); const tw = Math.sin(lt * 23) * 0.06 * k;
      hero.pose({ head: [-14 * k, 3, 2 * k], spine: [-4 * k, 0, 0], lid: lerp(0.05, 0.18, k) + tw }); chest(hero, k);
      const f = faceW(hero); cam.position.copy(lerpV(V3(0.34, 1.7, 0.32), V3(0.24, 1.69, 0.05), eio(lt / d))); cam.lookAt(f); kitchenRender(cam.position.distanceTo(f), { aperture: 0.004 }); blit();
    } });
    cue(st + 0.3, 'inhale', { dur: 1.2 }); cue(st + 1.3, 'inhale', { dur: 0.9, gain: 0.7 }); }

  // 2 · emergency blast (x-ray: lungs swell, then air rockets up and out)
  { const st = cut(1), bl = Wd('blast', 1) - st;
    add({ id: 'S02', at: st, note: 'x-ray: lungs swell, air blasts up and out of the nose', draw(lt, d, t, blit) {
      xreset(); const inh = eo(seg(lt, 0, bl - 0.1)), ex = seg(lt, bl - 0.1, bl + 0.35); lungs(1.2 * inh * (1 - 0.8 * ex)); xh.pose({ head: [-8 * inh * (1 - ex) + 14 * eo(ex), 0, 0], spine: [6 * eo(ex), 0, 0] });
      const flow = lt - (bl - 0.1);
      airSet((i) => (flow > 0 ? [OUT, clamp(((flow - rnd(i) * 0.4) * 2.2)), flow - rnd(i) * 0.4 > 0 ? 1.2 : 0] : [AW, 0.02 + rnd(i) * 0.08, 0.6 * inh]));
      tubeCol(0, 0); tubeHalo.opacity = 0.22 + 0.4 * clamp(flow * 3) * (1 - clamp(flow - 0.6));
      const C0 = V3(0, 1.5, 0.03); cam.position.copy(lerpV(V3(-0.62, 1.52, 0.78), V3(-0.5, 1.53, 0.6), eio(lt / d))); cam.lookAt(C0); xRender(C0); blit();
      const [lx, ly] = screen(V3(-0.08, 1.4, 0.03), cam); label('LUNGS', 250, 1180, lx, ly, eob(seg(lt, 0.25, 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'inhale', { dur: bl - 0.2, gain: 0.7 }); cue(st + bl - 0.05, 'slam', { gain: 0.5 }); cue(st + bl, 'whoosh', { gain: 0.9 }); }

  // 3 · ACHOO: droplets spray out (side view of the face)
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'side face: sneeze, droplet spray flies out', draw(lt, d, t, blit) {
      reset(); const sn = 0.12, k = lt - sn, jerk = k > 0 ? Math.exp(-k * 5) : 0;
      hero.pose({ head: [k > 0 ? 18 * jerk + 4 : -12, 0, 0], spine: [k > 0 ? 8 * jerk : -3, 0, 0], lid: k > 0 ? lerp(0.1, 1, jerk) : 0.6 });
      const n = noseW(hero), f = fwdW(hero); spray.update(k, n, f.clone().add(V3(0, -0.15, 0)).normalize(), { spread: 0.4, reach: 0.32 });
      const tgt = V3(0.1, 1.6, -0.5); cam.position.copy(lerpV(V3(1.75, 1.64, -0.42), V3(1.5, 1.63, -0.38), eio(lt / d))); cam.lookAt(tgt); kitchenRender(cam.position.distanceTo(tgt), { aperture: 0.0035 }); blit();
      pill('DUST + GERMS OUT', 540, 1150, eob(seg(lt, 0.6, 0.9)), '#FFD43B');
    } });
    cue(st + 0.1, 'whoosh', { gain: 1 }); cue(st + 0.12, 'slam', { gain: 0.45 }); cue(st + 0.7, 'pop', { gain: 0.5 }); }

  // 4 · pinch the nose, shut the mouth (medium front 3/4)
  { const st = cut(3), pn = Wd('pinch', 3) - st, sh = Wd('shut', 3) - st;
    add({ id: 'S04', at: st, note: 'hero pinches nose, mouth shut, straining', draw(lt, d, t, blit) {
      reset(); const k = eio(seg(lt, pn - 0.45, pn + 0.05)); hero.pose({ ...armPose(PH, k, 'R'), head: [4 * k, 0, 0], lid: lerp(0.1, 0.55, k) + 0.08 * Math.sin(lt * 20) * k }); chest(hero, 0.8 * k);
      const f = faceW(hero), tgt = f.clone().add(V3(0, -0.12, 0)); cam.position.copy(lerpV(V3(-0.55, 1.6, 0.55), V3(-0.4, 1.62, 0.3), eio(lt / d))); cam.lookAt(tgt); kitchenRender(cam.position.distanceTo(f)); blit();
      pill('NOSE: PINCHED', 540, 1080, eob(seg(lt, pn, pn + 0.25)), '#FFFFFF'); pill('MOUTH: SHUT', 540, 1230, eob(seg(lt, sh, sh + 0.25)), '#FFFFFF');
    } });
    cue(st, 'whoosh'); cue(st + pn, 'pop', { gain: 0.5 }); cue(st + sh, 'pop', { gain: 0.5 }); }

  // 5 · nowhere to go (x-ray side: air rushes up, hits the closed exits, bounces back)
  const bounce = (i, lt, sp = 1) => { const ph = lt * 1.8 * sp + rnd(i) * 2; const tri = Math.abs(((ph % 2) + 2) % 2 - 1); return 0.08 + 0.9 * (1 - tri); };
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'x-ray side: air bounces off the blocked nose and mouth', draw(lt, d, t, blit) {
      xreset(); pinchX(1); lungs(0.5);
      airSet((i) => [i % 4 === 0 ? MOUTH : AW, i % 4 === 0 ? clamp(bounce(i, lt) * 1.2 - 0.2) : bounce(i, lt), 1.1], AIR.clone().lerp(RED, 0.25 * lt / d)); tubeCol(0.25 * lt / d);
      const C0 = V3(0, 1.56, 0.04); cam.position.copy(lerpV(V3(-0.78, 1.6, 0.3), V3(-0.62, 1.58, 0.22), eio(lt / d))); cam.lookAt(C0); xRender(C0); blit();
      const [lx, ly] = screen(V3(0, 1.632, 0.118), cam); label('BLOCKED', 300, 560, lx, ly, eob(seg(lt, 0.3, 0.55)));
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + 0.6, 'thud', { gain: 0.35 }); cue(st + 1.15, 'thud', { gain: 0.35 }); }

  // 6 · pressure jumps 20x (x-ray turns red, counter climbs)
  { const st = cut(5), tw = Wd('twenty', 5) - st;
    add({ id: 'S06', at: st, note: 'airway pressure climbs, x-ray turns red, counter to 20x', draw(lt, d, t, blit) {
      xreset(); pinchX(1); const k = eio(seg(lt, 0.2, tw + 0.3)), p = 0.5 + 0.5 * Math.sin(lt * 9); lungs(0.6 + 0.3 * k);
      xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.55 * k * (0.7 + 0.3 * p)); tubeCol(0.3 + 0.7 * k, p);
      airSet((i) => [AW, bounce(i, lt, 1 + 2 * k), 1.1], AIR.clone().lerp(RED, 0.3 + 0.6 * k));
      const C0 = V3(0, 1.55, 0.03); cam.position.copy(lerpV(V3(-0.5, 1.5, 0.85), V3(-0.28, 1.56, 0.5), eio(lt / d))); cam.lookAt(C0); xRender(C0, { bloom: 0.7 }); blit();
      const n = Math.max(1, Math.round(20 * k)); pill(`PRESSURE ×${n}${n >= 20 ? '+' : ''}`, 540, 1150, eob(seg(lt, 0.15, 0.4)) * (1 + (n >= 20 ? 0.05 * p : 0)), n >= 20 ? '#FF5A5A' : '#FFFFFF');
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'alarm', { dur: cut(6) - cut(5) - 0.5 }); cue(st + tw, 'slam', { gain: 0.6 }); }

  // 7 · forced up into the ears (x-ray head 3/4 rear: air streams into the ear tube)
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'x-ray head: air pushed up the ear tube, ear glows', draw(lt, d, t, blit) {
      xreset(); pinchX(1); const k = eio(seg(lt, 0.2, d)); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.25); tubeCol(0.6);
      earCore.opacity = 0.9; earHalo.opacity = 0.25 + 0.3 * k; earCore.color.set('#FF9A9A'); earHalo.color.copy(RED);
      airSet((i) => (i % 2 ? [EAR, ((lt * 0.9 + rnd(i)) % 1), 1] : [AW, bounce(i, lt, 2.2) * 0.75 + 0.2, 1]), AIR.clone().lerp(RED, 0.5));
      drumGlow.material.opacity = 0.3 * k;
      const C0 = V3(-0.05, 1.64, 0.0); cam.position.copy(lerpV(V3(-0.6, 1.72, 0.35), V3(-0.42, 1.7, 0.22), eio(lt / d))); cam.lookAt(C0); xRender(C0); blit();
      const [lx, ly] = screen(drum.position, cam); label('EAR', 300, 1150, lx, ly, eob(seg(lt, 0.4, 0.65)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.6, gain: 0.5 }); }

  // 8 · burst an eardrum (close-up: drum bulges, flashes red)
  { const st = cut(7), bu = Wd('burst', 7) - st;
    add({ id: 'S08', at: st, note: 'eardrum close-up: bulges out, red flash on "burst"', draw(lt, d, t, blit) {
      xreset(); pinchX(1); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.3); tubeCol(0.7); earCore.opacity = 0.9; earHalo.opacity = 0.5; earCore.color.set('#FF9A9A'); earHalo.color.copy(RED);
      const b = eio(seg(lt, 0, bu)), fl = lt > bu ? Math.exp(-(lt - bu) * 3) : 0; drum.scale.set(1, 1 + 1.8 * b, 1); drumMat.color.set('#BFF3FF').lerp(RED, Math.max(b * 0.6, lt > bu ? 1 : 0)); drumGlow.material.opacity = 0.15 * b + 0.45 * fl; drumGlow.scale.setScalar(1 + 0.6 * fl);
      airSet((i) => [EAR, 0.55 + 0.45 * ((lt * 1.6 + rnd(i)) % 1), 1], RED);
      const C0 = drum.position.clone(); cam.position.copy(lerpV(V3(-0.36, 1.7, 0.16), V3(-0.27, 1.68, 0.1), eio(lt / d))); cam.lookAt(C0); xRender(C0, { bloom: 0.75, aperture: 0.002 }); blit();
      const [lx, ly] = screen(C0, cam); label('EARDRUM', 540, 1150, lx, ly, eob(seg(lt, 0.15, 0.4)));
      warning(540, 330, lt > bu ? eob(seg(lt, bu, bu + 0.3)) * 0.7 : 0);
    } });
    cue(st, 'whoosh'); cue(st + bu, 'pop', { gain: 0.9 }); cue(st + bu + 0.02, 'slam', { gain: 0.5 }); }

  // 9 · 2023, a man in Scotland held in a sneeze (medium shot, he pinches, body jolts)
  { const st = cut(8), sz = Wd('sneeze', 8) - st;
    add({ id: 'S09', at: st, note: 'the man from Scotland pinches his nose, body jolts', draw(lt, d, t, blit) {
      reset(); hero.group.visible = false; man.group.visible = true; const k = eio(seg(lt, 0.3, 0.9)), j = lt > sz ? Math.exp(-(lt - sz) * 6) : 0;
      man.pose({ ...armPose(PM, k, 'R'), head: [4 * k - 10 * j, 0, 0], spine: [-6 * j, 0, 0], lid: lerp(0.1, 0.6, k) + 0.4 * j }); chest(man, 0.8 * k + 0.6 * j);
      const f = faceW(man), tgt = f.clone().add(V3(0, -0.16, 0)); const sh = j * 0.012 * Math.sin(lt * 60);
      cam.position.copy(lerpV(V3(-0.5, 1.55, 0.75), V3(-0.36, 1.58, 0.45), eio(lt / d))).add(V3(sh, sh, 0)); cam.lookAt(tgt); kitchenRender(cam.position.distanceTo(f)); blit();
      pill('2023 · SCOTLAND', 540, 1150, eob(seg(lt, 0.15, 0.4)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.5 }); cue(st + sz, 'thud', { gain: 0.8 }); }

  // 10 · a tiny hole in his windpipe (x-ray neck close-up, red spot)
  const NECK = V3(0, 1.49, 0.03);
  { const st = cut(9), ho = Wd('hole', 9) - st;
    add({ id: 'S10', at: st, note: 'x-ray windpipe close-up, tiny red tear glows on "hole"', draw(lt, d, t, blit) {
      xreset(); pinchX(1); tubeCol(0.15); const k = lt > ho - 0.1 ? 1 : 0, p = 0.5 + 0.5 * Math.sin(lt * 8);
      hole.material.opacity = k; holeHalo.material.opacity = k * (0.35 + 0.35 * p);
      airSet((i) => [AW, 0.02 + ((lt * 0.35 + rnd(i)) % 1) * 0.3, 0.8]);
      cam.position.copy(lerpV(V3(-0.2, 1.52, 0.42), V3(-0.12, 1.5, 0.3), eio(lt / d))); cam.lookAt(NECK); xRender(NECK, { aperture: 0.002 }); blit();
      const [lx, ly] = screen(AW.getPoint(0.22), cam); label('WINDPIPE', 300, 560, lx, ly, eob(seg(lt, 0.2, 0.45)));
      pill('2 mm TEAR', 540, 330, k * eob(seg(lt, ho, ho + 0.3)), '#FF5A5A');
    } });
    cue(st, 'whoosh'); cue(st + ho, 'pop', { gain: 0.8 }); }

  // 11 · healed in about five weeks (same neck, red fades to green, week counter)
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'tear heals: red fades to green, WEEK 1..5', draw(lt, d, t, blit) {
      xreset(); xh.pose({}); const k = eio(seg(lt, 0.3, d - 0.4)); tubeCol(0);
      const c = RED.clone().lerp(GREEN, k); hole.material.color.copy(c); holeHalo.material.color.copy(c); hole.material.opacity = 1 - 0.6 * k; holeHalo.material.opacity = 0.5 * (1 - 0.5 * k); hole.scale.setScalar(1 - 0.6 * k);
      airSet((i) => [AW, 0.02 + ((lt * 0.35 + rnd(i)) % 1) * 0.3, 0.8]);
      cam.position.copy(lerpV(V3(0.1, 1.5, 0.3), V3(0.16, 1.51, 0.38), eio(lt / d))); cam.lookAt(NECK); xRender(NECK, { aperture: 0.002 }); blit();
      const wk = Math.min(5, 1 + Math.floor(k * 5)); pill(k >= 0.98 ? 'HEALED ✓' : `WEEK ${wk}`, 540, 1150, eob(seg(lt, 0.1, 0.35)), k >= 0.98 ? '#7CF29A' : '#FFFFFF');
    } });
    cue(st, 'whoosh'); for (let w = 1; w < 5; w++) cue(st + 0.3 + (cut(11) - st - 0.7) * w / 5, 'tock', { gain: 0.4 }); cue(cut(11) - 0.35, 'sparkle', { gain: 0.5 }); }

  // 12 · really rare (back in the kitchen, hero relaxed, orbit)
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'hero relaxed, orbit, VERY RARE pill', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [2, -6 + Math.sin(lt * 1.6) * 4, 0], lid: 0.05, look: [4, 0] });
      const a = lerp(0.5, 0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 1.9, 1.48, -0.6 + Math.cos(a) * 1.9); cam.lookAt(0.1, 1.3, -0.6); kitchenRender(1.9); blit();
      pill('VERY RARE', 540, 1150, eob(seg(lt, 0.4, 0.65)), '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'pop', { gain: 0.5 }); }

  // 13 · let it out, into your elbow (hero sneezes into the elbow, spray stops at the sleeve)
  { const st = cut(12), lo = Wd('let', 12) - st, el = Wd('elbow', 12) - st;
    add({ id: 'S13', at: st, note: 'hero sneezes into his elbow; droplets stop at the sleeve', draw(lt, d, t, blit) {
      reset(); const up = eio(seg(lt, 0.1, lo + 0.1)), k = lt - (lo + 0.15), j = k > 0 ? Math.exp(-k * 5) : 0;
      hero.pose({ ...armPose(ELB, up, 'L'), head: [ELB_HEAD.head[0] * up + 8 * j, ELB_HEAD.head[1] * up, 0], spine: [ELB_HEAD.spine[0] * up + 6 * j, ELB_HEAD.spine[1] * up, 0], lid: lerp(0.1, 0.9, up) });
      const n = noseW(hero), f = fwdW(hero); spray.update(k, n, f, { spread: 0.5, reach: 0.6, maxD: Math.max(0.03, elbowW(hero, 'L').distanceTo(n) - 0.05) });
      const tgt = faceW(hero).add(V3(0, -0.08, 0)); cam.position.copy(lerpV(V3(1.0, 1.6, 0.75), V3(0.8, 1.6, 0.55), eio(lt / d))); cam.lookAt(tgt); kitchenRender(cam.position.distanceTo(tgt)); blit();
      pill('ELBOW ✓', 540, 1150, eob(seg(lt, el, el + 0.25)), '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(st + lo + 0.15, 'slam', { gain: 0.4 }); cue(st + lo + 0.15, 'whoosh', { gain: 0.6 }); cue(st + el, 'pop', { gain: 0.5 }); }

  // 14 · the sneeze always wins (face, relieved, push in; loops back to the tickle)
  { const st = cut(13);
    add({ id: 'S14', at: st, note: 'face: relieved, looks at camera, push in', draw(lt, d, t, blit) {
      reset(); const k = eio(seg(lt, 0, 0.8)); hero.pose({ head: [6 * (1 - k), 8 * (1 - k), 0], lid: lerp(0.2, 0.0, k), look: [0, 0] }); chest(hero, 0.2);
      const f = faceW(hero); cam.position.copy(lerpV(V3(0.12, 1.69, 0.5), V3(0.11, 1.69, 0.18), eio(lt / d))); cam.lookAt(f); kitchenRender(cam.position.distanceTo(f), { aperture: 0.004 }); blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'sparkle', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
