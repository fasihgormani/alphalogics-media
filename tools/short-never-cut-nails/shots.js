// WHAT HAPPENS IF YOU NEVER CUT YOUR NAILS? : the shot list (Deep Dive 3D).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human, SKIN_MAT } from './core/human.js';
import * as SETS from './core/sets.js';
import * as N from './core/nails.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30); cam.near = 0.01; cam.updateProjectionMatrix();
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, MLOOK = { aperture: 0.006, maxblur: 0.014, bloom: 0.25 };

  // ── worlds ──
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const doc = new Human({ shirt: '#2BA39A', pants: '#2BA39A', shoes: '#F2F2F2', hair: '#1E140E', skin: '#C98E6B' }); doc.group.position.set(0.1, 0, -0.6); doc.group.visible = false; K.scene.add(doc.group);
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.6);

  const M = N.studio(E), nm = N.nailMat();
  const finger = new THREE.Mesh(N.fingerGeo('#E3A988'), SKIN_MAT()); finger.castShadow = finger.receiveShadow = true; M.scene.add(finger);
  const nail = new N.Nail(nm), piece = new N.Nail(nm); M.scene.add(nail.mesh); M.scene.add(piece.mesh);
  const clip = N.clippers(); M.scene.add(clip);
  const rul = N.ruler(0); rul.position.x = 0.19; M.scene.add(rul);
  const germ = N.germs(80); M.scene.add(germ.g, germ.dirt);
  const H1 = N.hand('#A86E4A'); H1.group.visible = false; M.scene.add(H1.group);
  const hnails = H1.tips.map((tp) => { const n = new N.Nail(nm), g = new THREE.Group(); g.position.set(...tp.pos); g.rotation.z = tp.rot; g.scale.setScalar(tp.scale); g.add(n.mesh); H1.group.add(g); return { n, g, tp }; });

  const mreset = () => { finger.visible = true; nail.mesh.visible = true; piece.mesh.visible = false; clip.visible = false; rul.visible = false; germ.g.count = 0; germ.dirt.count = 0; H1.group.visible = false; };
  const mrender = (focusP, extra = {}) => E.render(M.scene, cam, { ...MLOOK, focus: cam.position.distanceTo(focusP), ...extra });
  const freeAt = (k) => 0.02 + 0.4 * k;    // free edge length (units of 10 cm) after k years
  const kreset = () => { hero.group.visible = true; doc.group.visible = false; hero.pose({}); doc.pose({}); hero.spine.position.y = 0.04; };

  // 1 · HOOK: macro fingertip, clippers come in … and get flicked away on "never"
  { const st = cut(0), nv = Wd('never', 0) - st;
    add({ id: 'S01', at: st, note: 'macro fingertip, clippers slide in, then fly away on "never"', draw(lt, d, t, blit) {
      mreset(); nail.build({ free: 0.02 }); clip.visible = true;
      const inK = eo(seg(lt, 0, 0.7)), outK = eio(seg(lt, nv, nv + 0.7));
      clip.scale.setScalar(0.55); clip.position.set(lerp(0.75, 0.27, inK) + outK * 1.2, 0.0 - outK * 0.25, 0.1); clip.rotation.set(0.35, 0.3, Math.PI + outK * 1.4);
      const F = V3(0, -0.02, 0.08);
      cam.position.copy(lerpV(V3(0.4, 0.15, 1.25), V3(0.25, 0.08, 0.9), eio(lt / d))); cam.lookAt(F.x + 0.04, F.y - 0.05, F.z); mrender(F); blit();
    } });
    cue(st + 0.1, 'slide', { dur: 0.6, gain: 0.5 }); cue(st + nv, 'whoosh'); }

  // 2 · grows 3.5 mm a month (ruler, nail creeps up)
  { const st = cut(1), th = Wd('three', 1) - st;
    add({ id: 'S02', at: st, note: 'macro finger + ruler, nail grows 3.5 mm, pill', draw(lt, d, t, blit) {
      mreset(); rul.visible = true; const k = eio(seg(lt, 0.6, d - 0.4)); nail.build({ free: 0.02 + 0.035 * k });
      const F = V3(0.08, 0.0, 0.09);
      cam.position.copy(lerpV(V3(-0.15, 0.08, 0.95), V3(-0.05, 0.03, 0.72), eio(lt / d))); cam.lookAt(F); mrender(F); blit();
      pill('+3.5 MM / MONTH', 540, 300, eob(seg(lt, th, th + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.6 }); }

  // 3 · "doesn't sound like much": hero looks at his hand, shrugs
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'kitchen medium: hero looks at raised hand, shrug', draw(lt, d, t, blit) {
      kreset(); const k = eo(seg(lt, 0, 0.5)), sh = Math.sin(seg(lt, 0.6, 1.2) * Math.PI);
      hero.pose({ shR: [40 * k, -35 * k, 14], elR: 70 * k, head: [22 * k, 12 * k, 0], look: [-4, -14 * k], shL: [0, 0, 8 + 6 * sh], lid: 0.1 });
      hero.spine.position.y = 0.04 + 0.012 * sh;
      cam.position.copy(lerpV(V3(0.75, 1.5, 1.35), V3(0.55, 1.5, 1.05), eio(lt / d))); cam.lookAt(0.1, 1.35, -0.6); kitchenRender(cam.position.distanceTo(V3(0.1, 1.45, -0.6))); blit();
    } });
    cue(st, 'whoosh'); }

  // 4 · after one year: ~4 cm (months tick, nail shoots up, camera pulls back)
  { const st = cut(3), fc = Wd('four', 3) - st;
    add({ id: 'S04', at: st, note: 'nail grows 12 months to ~4 cm beside ruler, month counter', draw(lt, d, t, blit) {
      mreset(); rul.visible = true; const k = eio(seg(lt, 0.3, fc + 0.2)); nail.build({ free: freeAt(k), curl: 0.6 * k });
      const F = V3(0.08, 0.18 * k, 0.09);
      cam.position.copy(lerpV(V3(-0.2, 0.05, 0.8), V3(-0.38, 0.3, 1.55), eio(lt / d))); cam.lookAt(F.x, 0.05 + 0.2 * eio(lt / d), F.z); mrender(F); blit();
      const mo = Math.max(1, Math.round(12 * k)); pill(`MONTH ${mo}`, 540, 290, eob(seg(lt, 0.1, 0.4)), '#FFFFFF');
      if (lt > fc) { const tip = nail.at(nail.Lt - 0.01).P; label('≈ 4 CM', 300, 560, ...screen(tip, cam), eob(seg(lt, fc, fc + 0.3))); }
    } });
    cue(st, 'whoosh'); cue(st + fc, 'pop', { gain: 0.6 }); }

  // 5 · "here's the weird part": face close-up, leaning in
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'face close-up, curious squint, fast push in', draw(lt, d, t, blit) {
      kreset(); hero.pose({ head: [6, -8, 5 * eo(seg(lt, 0, 0.6))], spine: [6, 0, 0], lid: lerp(0, 0.15, eo(seg(lt, 0.3, 0.8))), look: [0, -3] });
      cam.position.copy(lerpV(V3(0.4, 1.72, 0.6), V3(0.28, 1.69, 0.3), eio(lt / d))); cam.lookAt(FACE); kitchenRender(cam.position.distanceTo(FACE)); blit();
    } });
    cue(st, 'whoosh'); }

  // 6 · long nails curl and twist into spirals (orbit)
  { const st = cut(5), cu = Wd('curl', 5) - st, sp = Wd('spirals', 5) - st;
    add({ id: 'S06', at: st, note: 'long nail grows, curls and twists into a spiral, orbit', draw(lt, d, t, blit) {
      mreset(); const g = eio(seg(lt, 0, d - 0.3)), c = eio(seg(lt, 0.2, d - 0.3));
      nail.build({ free: 0.42 + 0.9 * g, curl: 0.6 + 4.5 * c, curlGrow: 1.5 * c, twist: 1.6 * c });
      const a = lerp(0.9, -0.2, eio(lt / d)), R = 2.4, F = nail.at(nail.Lt * 0.55).P.lerp(V3(0, 0.45, 0), 0.4);
      cam.position.set(F.x + Math.sin(a) * R, F.y + 0.1, F.z + Math.cos(a) * R); cam.lookAt(F); mrender(F, { aperture: 0.004 }); blit();
      pill('SPIRALS', 540, 300, eob(seg(lt, sp, sp + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + cu, 'slide', { dur: 1.6, gain: 0.5 }); cue(st + sp, 'pop', { gain: 0.6 }); }

  // 7 · underneath: dirt and bacteria pile up (low angle under the free edge)
  { const st = cut(6), bt = Wd('bacteria', 6) - st;
    const fr1 = (x) => x - Math.floor(x), seeds = Array.from({ length: 80 }, (_, i) => [fr1(Math.sin(i * 12.9898) * 43758.5), fr1(Math.sin(i * 78.233) * 12345.6), fr1(Math.sin(i * 37.719) * 9876.5)]);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3();
    add({ id: 'S07', at: st, note: 'under the nail: dirt + glowing bacteria multiply', draw(lt, d, t, blit) {
      mreset(); nail.build({ free: 0.45, curl: 0.6 });
      const nD = Math.floor(40 * eo(seg(lt, 0.3, bt))), nG = Math.floor(80 * eo(seg(lt, bt, d - 0.3)));
      const place = (im, n, kind) => { im.count = n; for (let i = 0; i < n; i++) { const [a, b, c] = seeds[(i + (kind ? 40 : 0)) % 80]; const s = nail.bed + 0.005 + a * 0.3 * (kind ? 1 : 0.6), fr = nail.at(s); const r = kind ? 0.008 + 0.007 * c : 0.009 + 0.008 * c;
        v.copy(fr.P).addScaledVector(fr.B, (b - 0.5) * 0.09).addScaledVector(fr.N, -0.012 - r - c * 0.02); const pulse = kind ? 1 + 0.15 * Math.sin(lt * 6 + i) : 1; sc.set(r * pulse, r * 0.8 * pulse, r * pulse); q.setFromAxisAngle(V3(0, 1, 0), i); m4.compose(v, q, sc); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; };
      place(germ.dirt, nD, 0); place(germ.g, nG, 1);
      const F = V3(0, 0.14, 0.06);
      cam.position.copy(lerpV(V3(0.45, 0.02, -0.85), V3(0.3, 0.05, -0.6), eio(lt / d))); cam.lookAt(F); mrender(F, { bloom: 0.5, bloomThreshold: 0.6, aperture: 0.002 }); blit();
      if (lt > bt) { const g2 = nail.at(nail.bed + 0.12); const [gx, gy] = screen(g2.P.clone().addScaledVector(g2.N, -0.03), cam); label('BACTERIA', 540, 330, gx, gy, eob(seg(lt, bt, bt + 0.3))); }
    } });
    cue(st, 'whoosh'); cue(st + bt, 'bubbles', { dur: cut(7) - st - bt, gain: 0.5 }); }

  // 8 · hospitals: keep nails short (teal scrubs, hands up)
  { const st = cut(7), h = Wd('hospitals', 7) - st;
    add({ id: 'S08', at: st, note: 'hero in scrubs, surgeon hands up, pill HOSPITAL RULE', draw(lt, d, t, blit) {
      kreset(); hero.group.visible = false; doc.group.visible = true; const k = eo(seg(lt, 0, 0.5));
      doc.pose({ shR: [30 * k, -10, 18], elR: 115 * k, shL: [30 * k, 10, 18], elL: 115 * k, head: [-2, 0, 0], lid: 0.05 });
      cam.position.copy(lerpV(V3(-0.35, 1.45, 1.5), V3(-0.2, 1.45, 1.15), eio(lt / d))); cam.lookAt(0.1, 1.35, -0.6); kitchenRender(cam.position.distanceTo(V3(0.1, 1.4, -0.6))); blit();
      pill('HOSPITAL RULE: SHORT NAILS', 540, 1130, eob(seg(lt, h, h + 0.3)), '#7CF29A', 'rgba(12,14,20,0.82)', 50);
    } });
    cue(st, 'whoosh'); cue(st + h, 'pop', { gain: 0.6 }); }

  // 9 · most nails snap off (long nail cracks, tip falls)
  { const st = cut(8), sn = Wd('snap', 8) - st;
    add({ id: 'S09', at: st, note: 'long nail bends, snaps on "snap", tip falls away', draw(lt, d, t, blit) {
      mreset(); const o = { free: 0.7, curl: 1.2, twist: 0.3 }, cutK = (o.free * 0.45 + 0.17) / (0.17 + o.free);
      const wob = lt < sn ? Math.sin(lt * 30) * 0.004 * seg(lt, sn - 0.6, sn) : 0;
      if (lt < sn) nail.build({ ...o, curl: o.curl + wob * 40 }); else { nail.build({ ...o, to: cutK }); piece.build({ ...o, from: cutK }); piece.mesh.visible = true; }
      const f = Math.max(0, lt - sn); piece.mesh.position.set(0.25 * f, -1.6 * f * f - 0.1 * f, 0.15 * f); piece.mesh.rotation.set(0, 0, -2.2 * f);
      const F = V3(0, 0.3, 0.0);
      cam.position.copy(lerpV(V3(0.95, 0.35, 1.1), V3(0.75, 0.28, 0.85), eio(lt / d))); cam.lookAt(F); mrender(F, { aperture: 0.004 }); blit();
      pill('SNAP!', 540, 300, lt > sn ? eob(seg(lt, sn, sn + 0.25)) : 0, '#FF5A5A');
    } });
    cue(st + sn, 'slam', { gain: 0.7 }); }

  // 10-11 · Shridhar Chillal: 66 years, over 9 m combined (hand with five spiral nails)
  const handNails = (g) => hnails.forEach(({ n, tp }, i) => n.build({ free: 0.5 + g * (tp.thumb ? 3.2 : 2.4 + 0.3 * i), curl: 3.5 + i * 0.4, curlGrow: 0.5, twist: (i % 2 ? 1 : -1) * (1.2 + 0.2 * i), width: 0.13 }));
  { const st = cut(9), yrs = Wd('sixty', 9) - st;
    add({ id: 'S10', at: st, note: 'hand held up, nails grow into long spirals, years counter, name pill', draw(lt, d, t, blit) {
      mreset(); finger.visible = false; nail.mesh.visible = false; H1.group.visible = true; H1.group.position.set(0, -0.2, 0); H1.group.rotation.set(0, 0.25, 0);
      handNails(eio(seg(lt, 0.2, d)));
      const F = V3(0, 0.3, 0);
      cam.position.copy(lerpV(V3(0.6, 0.35, 2.6), V3(0.35, 0.3, 2.2), eio(lt / d))); cam.lookAt(F); mrender(F, { aperture: 0.003 }); blit();
      pill('SHRIDHAR CHILLAL', 540, 280, eob(seg(lt, 0.4, 0.7)), '#FFFFFF');
      const y = Math.round(66 * eio(seg(lt, 0.4, yrs + 0.6))); pill(`${y} YEARS`, 540, 1130, eob(seg(lt, 0.4, 0.7)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'pop', { gain: 0.5 }); }
  { const st = cut(10), nn = Wd('nine', 10) - st;
    add({ id: 'S11', at: st, note: 'pull back from the hand, 9+ METERS pill', draw(lt, d, t, blit) {
      mreset(); finger.visible = false; nail.mesh.visible = false; H1.group.visible = true; H1.group.position.set(0, -0.2, 0); H1.group.rotation.set(0, 0.25 - 0.5 * eio(lt / d), 0);
      handNails(1 + 0.15 * eio(lt / d));
      const F = V3(0, 0.1, 0);
      cam.position.copy(lerpV(V3(-0.3, 0.2, 2.4), V3(-0.5, 0.0, 3.6), eio(lt / d))); cam.lookAt(F); mrender(F, { aperture: 0.002 }); blit();
      pill('9+ METERS COMBINED', 540, 300, eob(seg(lt, nn, nn + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + nn, 'slam', { gain: 0.6 }); }

  // 12 · ending: hero shrugs at the camera … "stop using your hands too"
  { const st = cut(11), hd = Wd('hands', 11) - st;
    add({ id: 'S12', at: st, note: 'hero faces camera, shrug, looks at hands on "hands"', draw(lt, d, t, blit) {
      kreset(); const sh = Math.sin(seg(lt, 0.3, 1.1) * Math.PI), lk = eo(seg(lt, hd - 0.5, hd));
      hero.pose({ shR: [35 + 15 * lk, -15, 16 + 10 * sh], elR: 70 + 20 * lk, shL: [35 + 15 * lk, 15, 16 + 10 * sh], elL: 70 + 20 * lk, head: [-2 + 16 * lk, 0, 4 * sh], lid: 0.05 + 0.1 * lk, look: [0, -8 * lk] });
      hero.spine.position.y = 0.04 + 0.01 * sh;
      cam.position.copy(lerpV(V3(0.05, 1.5, 1.4), V3(0.1, 1.5, 1.0), eio(lt / d))); cam.lookAt(0.1, 1.4, -0.6); kitchenRender(cam.position.distanceTo(V3(0.1, 1.45, -0.6))); blit();
    } });
    cue(st, 'whoosh'); }

  return { shots: S, cues: CUES };
}
