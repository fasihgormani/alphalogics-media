// Macro eye kit (AlphaLogics "never blink"): a big sculpted eye in a skin socket, upper/lower lids that blink like a wiper,
// lashes, a shimmering tear film that can break into dry spots, a cornea dome, red veins (redness), oxygen particles,
// tear drops and germs. makeEyeSet(E) -> { scene, EYE, set({...}), update(t) }. Eye radius 1 at the origin, looking +z.
import * as THREE from 'three';
import { ellipsoid, ssub, smin, sphere, noise3, mesh, rgb } from './sdf.js';
import { SKIN_MAT } from './human.js';
import { lightRig } from './engine.js';

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const toFront = (g) => (g.rotateX(Math.PI / 2), g);       // sphere pole (+y) -> +z

export function makeEyeSet(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.45;
  scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3A2620'); gr.addColorStop(1, '#120B0A'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  lightRig(scene, { key: '#FFE0BC', keyI: 3.4, keyPos: [-3, 4, 6], target: [0, 0, 0], rimCol: '#CFE0FF', rimI: 1.4, hemiI: 0.6, shadowBox: 4 });
  const fill = new THREE.DirectionalLight('#FFEEDD', 0.8); fill.position.set(3, -1, 5); scene.add(fill);
  const EYE = new THREE.Group(); scene.add(EYE);

  // skin socket around the eye (brow ridge above, cheek below, almond opening)
  const SK = rgb('#E3A988'), SKD = rgb('#C98B6C');
  const skin = new THREE.Mesh(mesh((p) => {
    let d = ellipsoid(p, [0, 0.1, -0.55], [3.4, 2.9, 1.25]);
    d = smin(d, ellipsoid(p, [0.1, 1.35, 0.15], [2.2, 0.45, 0.55]), 0.4);                      // brow ridge
    d = ssub(d, ellipsoid(p, [0.05, 0.0, 0.5], [1.12, 0.74, 1.3]), 0.16);                        // almond opening
    return d + 0.012 * noise3(p[0] * 6, p[1] * 6, p[2] * 6);
  }, [[-3.5, -2.9, -1.9], [3.5, 3.1, 0.95]], 0.045, (p) => { const k = Math.min(1, Math.max(0, (Math.hypot(p[0] / 1.2, p[1] / 0.8) - 1) * 1.5)); return [SKD[0] + (SK[0] - SKD[0]) * k, SKD[1] + (SK[1] - SKD[1]) * k, SKD[2] + (SK[2] - SKD[2]) * k]; }), SKIN_MAT());
  skin.receiveShadow = skin.castShadow = true; EYE.add(skin);
  // brow hair
  const brow = new THREE.Group(); EYE.add(brow); const browM = new THREE.MeshStandardMaterial({ color: '#3A2618', roughness: 0.8 });
  for (let i = 0; i < 70; i++) { const u = R(i) * 2 - 1, x = u * 1.6, y = 1.45 + 0.28 * (1 - u * u) + R(i + 9) * 0.12, h = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.22, 3, 6), browM); h.position.set(x, y, 0.55 + 0.25 * (1 - u * u)); h.rotation.z = -1.2 * Math.sign(u || 1) * 0.6 - 0.5 + R(i + 3) * 0.3; brow.add(h); }

  // eyeball: sclera with veins (emissive map = redness), front hole for iris
  const veins = (g, w, h, a) => { g.strokeStyle = `rgba(200,40,50,${a})`; for (let i = 0; i < 46; i++) { let x = R(i) * w, y = h * (0.42 + R(i + 1) * 0.1); g.lineWidth = 1.5 + R(i + 2) * 2.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (R(i * 9 + k) - 0.5) * 26; y -= h * 0.04; g.lineTo(x, y); if (k === 4 && R(i + 7) > 0.5) { g.stroke(); g.beginPath(); g.moveTo(x, y); } } g.stroke(); } };
  const scl = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#F6F1EA'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(225,200,190,0.6)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); veins(g, w, h, 0.22); });
  const red = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.filter = 'blur(2px)'; veins(g, w, h, 1); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(120,10,20,0.1)'); gr.addColorStop(1, 'rgba(160,20,30,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sclM = new THREE.MeshPhysicalMaterial({ map: scl, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, emissive: '#FF2A2A', emissiveMap: red, emissiveIntensity: 0 });
  const ball = new THREE.Mesh(toFront(new THREE.SphereGeometry(1, 96, 64, 0, Math.PI * 2, 0.44, Math.PI - 0.44)), sclM); ball.castShadow = true; EYE.add(ball);
  const irisT = canvasTex(512, 512, (g, w) => { const c = w / 2; const gr = g.createRadialGradient(c, c, 40, c, c, c); gr.addColorStop(0, '#2C5A4A'); gr.addColorStop(0.5, '#3F8C72'); gr.addColorStop(0.85, '#5E9C6A'); gr.addColorStop(1, '#1F3329'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) { const a = R(i) * 6.283, r0 = 70 + R(i + 1) * 30, r1 = 180 + R(i + 2) * 70; g.strokeStyle = R(i + 3) > 0.5 ? 'rgba(220,200,120,0.35)' : 'rgba(10,30,25,0.35)'; g.lineWidth = 2 + R(i + 4) * 3; g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a + 0.05) * r1, c + Math.sin(a + 0.05) * r1); g.stroke(); }
    g.strokeStyle = 'rgba(15,25,20,0.9)'; g.lineWidth = 16; g.beginPath(); g.arc(c, c, c - 8, 0, 7); g.stroke(); });
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.435, 64), new THREE.MeshStandardMaterial({ map: irisT, roughness: 0.5 })); iris.position.z = 0.895; EYE.add(iris);
  const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.16, 48), new THREE.MeshBasicMaterial({ color: '#050405' })); pupil.position.z = 0.9; EYE.add(pupil);
  // cornea dome (clear) + its cyan x-ray outline
  const corGeo = toFront(new THREE.SphereGeometry(0.5, 64, 32, 0, Math.PI * 2, 0, 1.02));
  const corM = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.12, roughness: 0.03, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false });
  const cornea = new THREE.Mesh(corGeo, corM); cornea.position.z = 0.565; EYE.add(cornea);
  const corX = new THREE.ShaderMaterial({ uniforms: { uS: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform float uS; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)),1.6); gl_FragColor = vec4(vec3(0.31,0.82,0.91)*(0.12+f*1.4)*uS,1.0); }' });
  const corGlow = new THREE.Mesh(corGeo, corX); corGlow.position.z = 0.567; corGlow.scale.setScalar(1.01); EYE.add(corGlow);

  // tear film (shell over sclera + over cornea): shimmer, fresh band where the lid just passed, dry spots
  const filmM = new THREE.ShaderMaterial({ uniforms: { uDry: { value: 0 }, uWet: { value: 0.5 }, uBand: { value: -9 }, uT: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = (modelMatrix*vec4(position,1.0)).xyz; vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform float uDry, uWet, uBand, uT; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
      float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ float f = pow(1.0-abs(dot(vN,vV)),2.0);
        float sh = n3(vP*7.0 + vec3(0.0, uT*0.6, uT*0.3));
        vec3 irid = 0.5+0.5*cos(6.283*(sh*1.3 + vec3(0.0,0.33,0.67)));
        vec3 col = mix(vec3(0.75,0.92,1.0), irid, 0.35);
        float a = (0.05 + 0.5*f + 0.10*sh) * uWet;
        float band = exp(-pow((vP.y - uBand)*5.0, 2.0)); a += band*0.35; col = mix(col, vec3(0.8,0.97,1.0), band);
        float dn = n3(vP*4.5) * 0.65 + n3(vP*11.0) * 0.35;
        float dry = smoothstep(1.0-uDry, 1.0-uDry+0.06, dn);
        float edge = smoothstep(1.0-uDry-0.03, 1.0-uDry, dn) - dry;
        col = mix(col, vec3(0.55,0.42,0.40), dry); a = mix(a, 0.62, dry); col = mix(col, vec3(1.0,1.0,1.0), edge*0.8); a = max(a, edge*0.7);
        gl_FragColor = vec4(col, a); }` });
  const film = new THREE.Mesh(toFront(new THREE.SphereGeometry(1.012, 96, 48, 0, Math.PI * 2, 0.4, 1.0)), filmM); EYE.add(film);
  const filmC = new THREE.Mesh(corGeo, filmM); filmC.position.z = 0.565; filmC.scale.setScalar(1.025); EYE.add(filmC);

  // lids: sphere-cap shells hinged at the eye centre, with lashes on the edge
  const lidM = new THREE.MeshPhysicalMaterial({ color: '#DFA283', roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#ffd6c2'), side: THREE.DoubleSide });
  const lashM = new THREE.MeshStandardMaterial({ color: '#1E140E', roughness: 0.6 });
  const UPTH = Math.PI * 0.56;
  const upper = new THREE.Group(); EYE.add(upper);
  const upShell = new THREE.Mesh(new THREE.SphereGeometry(1.04, 96, 48, 0, Math.PI * 2, 0, UPTH), lidM); upShell.castShadow = true; upper.add(upShell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.04 * Math.sin(UPTH), 0.035, 10, 120), lidM); rim.rotation.x = Math.PI / 2; rim.position.y = 1.04 * Math.cos(UPTH); upper.add(rim);
  for (let i = 0; i < 60; i++) { const ph = 0.25 + (i / 59) * (Math.PI - 0.5), r = 1.04 * Math.sin(UPTH), y = 1.04 * Math.cos(UPTH);
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.3 + 0.08 * Math.sin(ph), 5), lashM); const x = r * Math.cos(ph), z = r * Math.sin(ph);
    l.position.set(x * 1.06, y - 0.05, z * 1.06); l.lookAt(x * 3, y - 0.9, z * 3); l.rotateX(Math.PI / 2); l.translateY(0.14); upper.add(l); }
  const LOTH = Math.PI * 0.34;
  const lower = new THREE.Group(); EYE.add(lower);
  const loShell = new THREE.Mesh(new THREE.SphereGeometry(1.035, 96, 32, 0, Math.PI * 2, Math.PI - LOTH, LOTH), lidM); lower.add(loShell);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(1.035 * Math.sin(LOTH), 0.03, 10, 120), lidM); rim2.rotation.x = Math.PI / 2; rim2.position.y = -1.035 * Math.cos(LOTH); lower.add(rim2);
  // water line under the lower lid (tears pooling)
  const pool = new THREE.Mesh(new THREE.TorusGeometry(1.035 * Math.sin(LOTH), 0.05, 12, 120, Math.PI), new THREE.MeshPhysicalMaterial({ color: '#CFEFFF', transparent: true, opacity: 0, roughness: 0.02, clearcoat: 1, envMapIntensity: 2.5, depthWrite: false }));
  pool.rotation.x = Math.PI / 2; pool.position.y = -1.035 * Math.cos(LOTH) + 0.04; lower.add(pool);

  // oxygen particles (air -> tear film)
  const NO = 70, o2 = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#BFF6FF', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), NO); EYE.add(o2);
  const O2 = []; for (let i = 0; i < NO; i++) { const a = R(i + 40) * 6.283, r = Math.sqrt(R(i + 50)) * 0.62; const tgt = new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.85, 0); tgt.z = Math.sqrt(Math.max(0, 1.06 * 1.06 - tgt.x * tgt.x - tgt.y * tgt.y)); O2.push({ tgt, from: tgt.clone().add(new THREE.Vector3((R(i + 60) - 0.5) * 2.4, (R(i + 70) - 0.5) * 2.4, 2.2 + R(i + 80) * 2.2)), ph: R(i + 90), sp: 0.35 + R(i + 95) * 0.3 }); }
  // tear drops
  const dropM = new THREE.MeshPhysicalMaterial({ color: '#DDF5FF', transparent: true, opacity: 0.55, roughness: 0.02, clearcoat: 1, envMapIntensity: 3, depthWrite: false });
  const drops = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), dropM); m.scale.set(0.8, 1.15, 0.6); EYE.add(m); drops.push({ m, x: -0.75 + i * 0.25 + (R(i + 5) - 0.5) * 0.1, ph: R(i + 3), sp: 0.5 + R(i + 13) * 0.35 }); }
  // germs
  const germM = new THREE.MeshPhysicalMaterial({ color: '#7BD35A', roughness: 0.4, clearcoat: 0.5, emissive: '#3FA02A', emissiveIntensity: 0.35 });
  const germGeo = mesh((p) => { let d = sphere(p, [0, 0, 0], 0.11); for (let k = 0; k < 10; k++) { const a = k * 2.4, b = Math.acos(1 - 2 * (k + 0.5) / 10), q = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; d = smin(d, sphere(p, [q[0] * 0.13, q[1] * 0.13, q[2] * 0.13], 0.035), 0.04); } return d + 0.01 * noise3(p[0] * 40, p[1] * 40, p[2] * 40); }, [[-0.2, -0.2, -0.2], [0.2, 0.2, 0.2]], 0.01);
  const germs = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(germGeo, germM); m.castShadow = true; EYE.add(m); const a = R(i + 200) * 6.283; germs.push({ m, from: new THREE.Vector3(Math.cos(a) * 2.4, Math.sin(a) * 2.6, 2.4 + R(i + 210) * 1.5), to: new THREE.Vector3(Math.cos(a) * 0.55, Math.sin(a) * 0.4, 1.12), ph: R(i + 220) * 0.4 }); }

  const S = {
    scene, EYE, cornea, corM, sclM, filmM, upper, lower, pool,
    /** o = { lid 0 open..1 closed, lower 0..1, dry 0..1, wet 0..1, red 0..1, band y, corneaGlow, cloudy 0..1, o2: [t, amount], tears: [t, amount], germs: k 0..1 } */
    set(o = {}, t = 0) {
      const lid = o.lid ?? 0; upper.rotation.x = -0.62 + lid * (1.55 + 0.62) ; lower.rotation.x = 0.28 - (o.lower ?? 0) * 0.2 - lid * 0.1;
      filmM.uniforms.uDry.value = o.dry ?? 0; filmM.uniforms.uWet.value = o.wet ?? 0.55; filmM.uniforms.uBand.value = o.band ?? -9; filmM.uniforms.uT.value = t;
      sclM.emissiveIntensity = (o.red ?? 0) * 2.6; sclM.color.setRGB(1, 1 - 0.38 * (o.red ?? 0), 1 - 0.4 * (o.red ?? 0));
      corX.uniforms.uS.value = o.corneaGlow ?? 0;
      const cl = o.cloudy ?? 0; corM.opacity = 0.12 + cl * 0.45; corM.roughness = 0.03 + cl * 0.6; corM.color.setRGB(1, 1 - cl * 0.05, 1 - cl * 0.12);
      pool.material.opacity = (o.tears?.[1] ?? 0) * 0.6;
      // oxygen
      const m4 = new THREE.Matrix4(), amt = o.o2?.[1] ?? 0, ot = o.o2?.[0] ?? 0;
      O2.forEach((q, i) => { const f = (ot * q.sp * 0.55 + q.ph) % 1, k = f * f * (3 - 2 * f), p = q.from.clone().lerp(q.tgt, k); const s = amt * (f > 0.9 ? (1 - f) * 10 : Math.min(1, f * 6)); m4.makeScale(s, s, s).setPosition(p); o2.setMatrixAt(i, m4); });
      o2.instanceMatrix.needsUpdate = true; o2.visible = amt > 0;
      // tears
      const ta = o.tears?.[1] ?? 0, tt = o.tears?.[0] ?? 0;
      drops.forEach((d, i) => { const f = ((tt * d.sp * 0.5 + d.ph) % 1), y = -0.78 - f * 2.0, x = d.x * (1 + f * 0.15); const zs = -0.55 + 1.25 * Math.sqrt(Math.max(0, 1 - (x / 3.4) ** 2 - ((y - 0.1) / 2.9) ** 2)); d.m.position.set(x, y, zs + 0.09); d.m.visible = ta > 0.05 && R(i + 30) < ta * 1.2; d.m.scale.set(0.8, 1.15 + f * 0.5, 0.6).multiplyScalar(Math.min(1, f * 5) * (0.6 + 0.4 * ta)); });
      // germs
      const gk = o.germs ?? 0; germs.forEach((g, i) => { const k = Math.max(0, Math.min(1, (gk - g.ph) / (1 - g.ph * 0.6))); g.m.visible = gk > 0 && k > 0; g.m.position.copy(g.from).lerp(g.to, 1 - (1 - k) ** 2); g.m.rotation.set(t * 0.7 + i, t * 0.5 + i * 2, 0); g.m.scale.setScalar(0.7 + 0.5 * Math.min(1, k * 2)); });
      scene.updateMatrixWorld(true);
    },
  };
  S.set({});
  return S;
}
