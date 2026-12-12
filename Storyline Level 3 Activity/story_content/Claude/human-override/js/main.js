import * as THREE from 'three';
import { sfx } from './sfx.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (id) => document.getElementById(id);
const GEMS = [
  { n: 'Sapphire', c: '#3a7bff', t: 'What AI really is and isn\u2019t', p: 'Flooded metro station' },
  { n: 'Emerald', c: '#2fd58a', t: 'Using AI responsibly', p: 'Telecom data centre' },
  { n: 'Amber', c: '#ffb23f', t: 'Accuracy, bias and hallucinations', p: 'Hospital on backup power' },
  { n: 'Ruby', c: '#ff4d5e', t: 'Human oversight', p: 'Emergency command centre' },
  { n: 'Diamond', c: '#d9f4ff', t: 'Governance and ethics', p: 'Ruined city hall' }
];
let done = [false, false, false, false, false];
try { done = JSON.parse(localStorage.getItem('ho_progress')) || done; } catch (e) {}
let finalPassed = false; try { finalPassed = localStorage.getItem('ho_final') === '1'; } catch (e) {}

/* ---------- scene ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const lowFx = new URLSearchParams(location.search).get('low') === '1';
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05080c);
scene.fog = new THREE.FogExp2(0x070d14, 0.045);
const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.22;
const hemi = new THREE.HemisphereLight(0x4a6a8a, 0x080a0e, 0.35);
const key = new THREE.DirectionalLight(0x7fa6d6, 0.8);
key.position.set(-5, 10, 2); key.target.position.set(-1, 0, -6); scene.add(key.target);
key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005;
Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 40 });
scene.add(hemi, key);
function skyTex(stops) { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([t, col]) => gr.addColorStop(t, col)); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const SKY_NIGHT = skyTex([[0, '#03050a'], [0.55, '#0a1220'], [0.8, '#18273a'], [1, '#26384a']]);
const SKY_DAWN = skyTex([[0, '#6f8fb8'], [0.5, '#e8b48a'], [0.8, '#f4cf9a'], [1, '#f9e2b8']]);
const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 16, 12), new THREE.MeshBasicMaterial({ map: SKY_NIGHT, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; scene.add(sky);

function windows() {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256;
  const g = cv.getContext('2d'); g.fillStyle = '#070a0f'; g.fillRect(0, 0, 128, 256);
  for (let y = 4; y < 252; y += 9) for (let x = 4; x < 124; x += 9) {
    if (Math.random() < 0.28) { g.fillStyle = Math.random() < 0.8 ? '#ffd58a' : '#7fd8ff'; g.fillRect(x, y, 5, 6); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function roadTex() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512;
  const g = cv.getContext('2d'); g.fillStyle = '#0b0f14'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#c9b45a'; for (let y = 0; y < 512; y += 64) g.fillRect(124, y, 8, 36);
  const t = new THREE.CanvasTexture(cv); t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 6); return t;
}
const road = new THREE.Mesh(new THREE.PlaneGeometry(8, 90),
  new THREE.MeshStandardMaterial({ map: roadTex(), roughness: 0.5, metalness: 0.25 }));
road.rotation.x = -Math.PI / 2; scene.add(road);
for (const s of [-1, 1]) {
  const w = new THREE.Mesh(new THREE.BoxGeometry(3, 0.18, 90), new THREE.MeshStandardMaterial({ color: 0x1a2027, roughness: 0.3 }));
  w.position.set(s * 5.5, 0.09, 0); scene.add(w);
}
const winTex = windows();
const PAL = [0x121a24, 0x16202b, 0x1a1d2b, 0x0f1820];
const fm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.75, metalness: 0.1, ...o });
function glow(color, size) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.25, color); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sp.scale.setScalar(size); return sp;
}
const R = (() => { let a = 12345; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
for (const sd of [-1, 1]) for (let i = 0; i < 14; i++) {
  const h = 10 + R() * 26, d = 5 + R() * 3, x = sd * (10 + R() * 3), z = 8 - i * 6.5;
  const wt = winTex.clone(); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(d / 13, h / 30); wt.offset.set(R(), R()); wt.needsUpdate = true;
  const tone = new THREE.Color(PAL[i % 4]).multiplyScalar(0.85 + R() * 0.3);
  const b = new THREE.Mesh(new THREE.BoxGeometry(d, h, d), fm(tone.getHex(), { emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: 0.6 }));
  b.position.set(x, h / 2, z); scene.add(b);
  const shop = new THREE.Mesh(new THREE.BoxGeometry(d + 0.1, 2.4, d + 0.1), fm(0x141a24)); shop.position.set(x, 1.2, z); scene.add(shop);
  const fx = x - sd * (d / 2 + 0.07), warm = [0x8a6a3e, 0x4f7f94, 0x8a5c72][i % 3];
  for (let k = -1; k <= 1; k++) { const pane = new THREE.Mesh(new THREE.BoxGeometry(0.04, k === 0 ? 1.9 : 1.2, k === 0 ? d * 0.14 : d * 0.24), new THREE.MeshBasicMaterial({ color: k === 0 ? 0x3a2a1a : warm })); pane.position.set(fx, k === 0 ? 0.95 : 1.35, z + k * d * 0.3); scene.add(pane); }
  const awn = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, d * 0.85), fm([0x7a3a2a, 0x2a5a6a, 0x7a6a2a][i % 3])); awn.position.set(x - sd * (d / 2 + 0.35), 2.3, z); awn.rotation.z = sd * 0.25; scene.add(awn);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(d + 0.4, 0.3, d + 0.4), fm(0x1b2233)); ledge.position.set(x, 2.35, z); scene.add(ledge);
  const h2 = 2 + R() * 4, top = new THREE.Mesh(new THREE.BoxGeometry(d * 0.6, h2, d * 0.6), fm(0x0d141b)); top.position.set(x, h + h2 / 2, z); scene.add(top);
  if (R() < 0.7) { const ac = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1, 1.2), fm(0x2a323b)); ac.position.set(x + d * 0.3, h + 0.5, z + d * 0.25); scene.add(ac); }
  if (R() < 0.6) {
    const an = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4, 5), fm(0x2a323b)); an.position.set(x, h + h2 + 2, z); scene.add(an);
    const gs = glow('#ff3b3b', 1.2); gs.position.set(x, h + h2 + 4, z); scene.add(gs);
  }
  if (R() < 0.5) {
    const sg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.2 + R() * 2, 2.2), new THREE.MeshBasicMaterial({ color: [0x3fe0ff, 0xff4fa0, 0xffb23f][i % 3] }));
    sg.position.set(x - sd * (d / 2 + 0.1), 5 + R() * 8, z); scene.add(sg);
  }
}

const lights = [];
function signal(x, z) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.5, 6), fm(0x1b2127)));
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.1, 0.35), fm(0x0a0d10)); head.position.y = 2.4; g.add(head);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a2a })); lamp.position.set(0, 2.7, 0.2); g.add(lamp);
  const sp = glow('#ff2a2a', 1.5); sp.position.copy(lamp.position); g.add(sp);
  const pl = new THREE.PointLight(0xff2a2a, 3, 9); pl.position.set(0, 2.7, 0.6); g.add(pl);
  g.position.set(x, 2.25, z); scene.add(g); lights.push({ lamp, sp, pl, ph: Math.random() * 9 });
}
signal(-4.2, -2); signal(4.2, -12); signal(-4.2, -24);
function lamppost(x, z) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6, 6), fm(0x1d242b)); pole.position.y = 3; g.add(pole);
  const sg = -Math.sign(x), arm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 6, 0), new THREE.Vector3(sg * 0.3, 6.3, 0), new THREE.Vector3(sg * 0.8, 6.45, 0), new THREE.Vector3(sg * 1.15, 6.3, 0)]), 10, 0.04, 6), fm(0x1d242b)); g.add(arm);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.22), fm(0x1d242b)); hd.position.set(sg * 1.15, 6.27, 0); const ln = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.18), new THREE.MeshBasicMaterial({ color: 0xffe9b0 })); ln.position.set(sg * 1.15, 6.22, 0); g.add(hd, ln);
  const sp = glow('#ffcf7a', 2.6); sp.position.set(-Math.sign(x) * 1, 5.9, 0); g.add(sp);
  const pl = new THREE.PointLight(0xffcf7a, 2.2, 14); pl.position.set(-Math.sign(x) * 1, 5.6, 0); g.add(pl);
  g.position.set(x, 0.18, z); scene.add(g); lights.push({ pl, ph: Math.random() * 9, car: 1, sp });
}
[[-5.6, 3], [5.6, -6], [-5.6, -14], [5.6, -22]].forEach(([x, z]) => lamppost(x, z));

function wheels(g, w, l, r) {
  for (const sx of [-1, 1]) for (const lz of l) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 8), fm(0x08090b)); wh.rotation.z = Math.PI / 2; wh.position.set(sx * w, r, lz); g.add(wh);
  }
}
function carLoft(col) {
  const prof = [[-2.1, 0.6], [-1.9, 0.86], [-1.3, 0.9], [-0.75, 1.38], [0.35, 1.4], [0.95, 0.92], [1.7, 0.85], [2.1, 0.6]];
  const topAt = (z) => { for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1]; if (z <= b[0]) { const t = (z - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); } } return prof[prof.length - 1][1]; };
  const S = 26, N = 18, pos = [], cl = [], idx = [], C = new THREE.Color(col), GL = new THREE.Color(0x2a3a4a);
  for (let s = 0; s < S; s++) {
    const z = -2.1 + 4.2 * s / (S - 1), e = Math.abs(z) > 1.6 ? Math.sqrt(Math.max(0.06, 1 - Math.pow((Math.abs(z) - 1.6) / 0.52, 2))) : 1;
    const yt = topAt(z), yb = 0.3, yc = (yt + yb) / 2, hh = (yt - yb) / 2;
    for (let k = 0; k < N; k++) {
      const a = k / N * Math.PI * 2, cx = Math.cos(a), sy = Math.sin(a);
      let x = 0.93 * e * Math.sign(cx) * Math.pow(Math.abs(cx), 0.55);
      if (sy > 0) x *= 1 - 0.16 * Math.min(1, Math.max(0, (yt - 0.95) / 0.4));
      const y = yc + hh * Math.sign(sy) * Math.pow(Math.abs(sy), 0.55);
      pos.push(x, y, z); const c2 = (sy > 0.2 && y > 0.82 && z > -1.25 && z < 0.9) ? GL : C; cl.push(c2.r, c2.g, c2.b);
    }
  }
  for (let s = 0; s < S - 1; s++) for (let k = 0; k < N; k++) { const a = s * N + k, b = s * N + (k + 1) % N, c = (s + 1) * N + k, d = (s + 1) * N + (k + 1) % N; idx.push(a, c, b, b, c, d); }
  for (const [ring, flip] of [[0, 1], [S - 1, 0]]) {
    const ci = pos.length / 3; let sx = 0, sy2 = 0, sz = 0; for (let k = 0; k < N; k++) { const o = (ring * N + k) * 3; sx += pos[o]; sy2 += pos[o + 1]; sz += pos[o + 2]; }
    pos.push(sx / N, sy2 / N, sz / N); cl.push(C.r, C.g, C.b);
    for (let k = 0; k < N; k++) { const a = ring * N + k, b = ring * N + (k + 1) % N; idx.push(...(flip ? [ci, a, b] : [ci, b, a])); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, fm(0xffffff, { vertexColors: true, side: THREE.DoubleSide }));
}
function car(x, z, ry, tilt, col) {
  const g = new THREE.Group(), mat = fm(col, { roughness: 0.4, metalness: 0.35 }), dark = fm(0x070b10, { roughness: 0.15, metalness: 0.7 });
  const body = carLoft(col);
  const tl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.05), new THREE.MeshBasicMaterial({ color: 0xff2a2a })); tl.position.set(0, 0.7, -2.12);
  const hl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.05), new THREE.MeshBasicMaterial({ color: 0xfff1c9 })); hl.position.set(0, 0.7, 2.12);
  g.add(body, tl, hl); wheels(g, 0.95, [-1.3, 1.3], 0.36);
  const sp = glow('#ffe9b0', 2); sp.position.set(0, 0.7, 2.3); g.add(sp);
  const pl = new THREE.PointLight(0xffe9b0, 2, 7); pl.position.set(0, 0.7, 2.4); g.add(pl); lights.push({ pl, ph: Math.random() * 9, car: 1, sp });
  g.position.set(x, 0, z); g.rotation.set(0, ry, tilt); scene.add(g);
}
car(2.3, -4.5, 0.6, 0.05, 0xa8423a); car(-1.6, -9, -0.35, 0, 0x3a6fa0); car(2, -16, 1.9, 0.12, 0x8a8f96);
const truck = new THREE.Group();
const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.6, 5), fm(0x2c3138)); cargo.position.set(0, 1.9, -1);
const tcab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.9, 1.8), fm(0x7a2a20)); tcab.position.set(0, 1.4, 2.4);
const tglass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 0.05), fm(0x070b10, { roughness: 0.1 })); tglass.position.set(0, 1.9, 3.3);
truck.add(cargo, tcab, tglass); wheels(truck, 1.15, [-2.5, 0.5, 2.4], 0.5);
truck.position.set(-1, 0, -20); truck.rotation.set(0, 0.9, 0.06); scene.add(truck);
const coneM = fm(0xff6a1f, { emissive: 0x4a1a00 });
[[-1.2, -5.5], [0.2, -6.2], [2.8, -11], [-3, -13]].forEach(([x, z]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 6), coneM); c.position.set(x, 0.28, z); c.rotation.z = Math.random() * 0.4; scene.add(c); });
for (const [x, z, r] of [[0.5, -6, 0.3], [2.6, -14, -0.4]]) { const jb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 2.4), fm(0x4a4f55)); jb.position.set(x, 0.4, z); jb.rotation.y = r; scene.add(jb); }

/* engineer sitting on the kerb */
const D2 = THREE.DoubleSide;
const jacket = fm(0x3f6a96, { side: D2 }), jeans = fm(0x2a3550, { side: D2 }), skin = fm(0xdca47f, { side: D2 }), hairMat = fm(0x1f1816), browMat = fm(0x5a4030), shoeM = fm(0x15161a);
function loft(pts, mat, seg = 10) {
  const n = pts.length, pos = [], idx = [], V = (p) => new THREE.Vector3(p[0], p[1], p[2]);
  pts.forEach((p, i) => {
    const a = V(p), t = V(pts[Math.min(i + 1, n - 1)]).sub(V(pts[Math.max(i - 1, 0)])).normalize();
    const v = new THREE.Vector3().crossVectors(t, new THREE.Vector3(1, 0, 0)).normalize(), u = new THREE.Vector3().crossVectors(v, t).normalize();
    for (let k = 0; k < seg; k++) { const an = k / seg * Math.PI * 2, c = Math.cos(an) * p[3], sn = Math.sin(an) * p[4]; pos.push(a.x + u.x * c + v.x * sn, a.y + u.y * c + v.y * sn, a.z + u.z * c + v.z * sn); }
  });
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg, c = (i + 1) * seg + k, d = (i + 1) * seg + (k + 1) % seg; idx.push(a, c, b, b, c, d); }
  for (const [ring, flip] of [[0, 1], [n - 1, 0]]) { const ci = pos.length / 3; pos.push(pts[ring][0], pts[ring][1], pts[ring][2]); for (let k = 0; k < seg; k++) { const a = ring * seg + k, b = ring * seg + (k + 1) % seg; idx.push(...(flip ? [ci, a, b] : [ci, b, a])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z);
  const m = new THREE.Mesh(g, mat); m.position.copy(c); return m;
}
function makeHead() {
  const h = new THREE.Group(), gm = new THREE.IcosahedronGeometry(0.15, 2), p = gm.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < 0) { const k = 1 - 0.28 * Math.min(1, -y / 0.15); x *= k; z *= k * 0.96; } p.setXYZ(i, x, y * 1.08, z > 0 ? z * 1.03 : z); }
  gm.computeVertexNormals(); h.add(new THREE.Mesh(gm, skin));
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.168, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat); hair.rotation.x = -0.55; hair.position.set(0, 0.02, -0.02); h.add(hair);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.05), hairMat); fr.position.set(0, 0.14, 0.08); fr.rotation.x = -0.7; h.add(fr);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 4), skin); nose.rotation.x = Math.PI / 2; nose.position.set(0, -0.015, 0.155); h.add(nose);
  for (const sd of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), skin); ear.position.set(sd * 0.148, -0.005, 0); h.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 5), shoeM); eye.position.set(sd * 0.055, 0.02, 0.135); h.add(eye);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.02), browMat); br.position.set(sd * 0.055, 0.058, 0.138); br.rotation.z = sd * -0.15; h.add(br);
  }
  return h;
}
function makeMan(P) {
  const parts = [], torso = loft(P.torso, jacket, 12); parts.push(torso, loft(P.neck, skin, 8));
  const head = makeHead(); head.position.set(...P.head);
  for (const sd of [-1, 1]) {
    const L = P.leg(sd), A = P.arm(sd);
    parts.push(loft(L.pts, jeans, 9));
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), shoeM); shoe.scale.set(0.075, 0.055, 0.14); shoe.position.set(...L.shoe); parts.push(shoe);
    if (A) {
    parts.push(loft(A.pts, jacket, 8));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 7, 5), skin); hand.scale.set(1, 0.9, 1.25); hand.position.set(...A.hand); parts.push(hand);
    }
  }
  const pend = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ color: 0x3fe0ff })); pend.position.set(...P.pend);
  const light = new THREE.PointLight(0x3fe0ff, 0.35, 0.6); light.position.set(P.pend[0], P.pend[1] - 0.1, P.pend[2] + 0.25);
  const g = new THREE.Group(); g.add(...parts, head, pend, light);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, torso, head, pend, light, parts: [...parts, head] };
}
const SIT = {
  torso: [[0, 0.16, 0, 0.21, 0.15], [0, 0.38, 0.04, 0.18, 0.13], [0, 0.6, 0.1, 0.23, 0.15], [0, 0.74, 0.14, 0.25, 0.12]],
  neck: [[0, 0.76, 0.13, 0.055, 0.055], [0, 0.9, 0.2, 0.05, 0.05]], head: [0, 1.0, 0.27],
  leg: (s) => ({ pts: [[s * 0.1, 0.12, 0, 0.105, 0.105], [s * 0.15, 0.5, 0.4, 0.085, 0.085], [s * 0.15, -0.1, 0.55, 0.06, 0.06]], shoe: [s * 0.15, -0.12, 0.66] }),
  arm: (s) => ({ pts: [[s * 0.26, 0.72, 0.1, 0.068, 0.068], [s * 0.27, 0.58, 0.36, 0.055, 0.055], [s * 0.08, 0.8, 0.42, 0.045, 0.045]], hand: [s * 0.08, 0.8, 0.43] }), pend: [0, 0.52, 0.29]
};
const STAND = {
  torso: [[0, 0.95, 0, 0.21, 0.15], [0, 1.12, 0.01, 0.18, 0.13], [0, 1.3, 0.02, 0.23, 0.15], [0, 1.46, 0.02, 0.25, 0.12]],
  neck: [[0, 1.5, 0.02, 0.055, 0.055], [0, 1.62, 0.03, 0.05, 0.05]], head: [0, 1.74, 0.04],
  leg: (s) => ({ pts: [[s * 0.1, 0.98, 0, 0.105, 0.105], [s * 0.1, 0.52, 0.03, 0.085, 0.085], [s * 0.1, 0.1, 0, 0.06, 0.06]], shoe: [s * 0.1, 0.05, 0.1] }),
  arm: (s) => (s < 0 ? { pts: [[-0.27, 1.42, 0, 0.068, 0.068], [-0.3, 1.12, 0.05, 0.055, 0.055], [-0.28, 0.86, 0.1, 0.045, 0.045]], hand: [-0.28, 0.82, 0.1] }
    : { pts: [[0.27, 1.42, 0, 0.068, 0.068], [0.3, 1.12, 0.05, 0.055, 0.055], [0.1, 1.22, 0.2, 0.045, 0.045]], hand: [0.08, 1.24, 0.22] }), pend: [0, 1.18, 0.2]
};
const man = makeMan(SIT), eng = man.g, torso = man.torso, head = man.head, pend = man.pend, pl2 = man.light, engParts = man.parts;
eng.position.set(-3.9, 0.18, 0); eng.rotation.y = 1.35; scene.add(eng);

/* Juno */
const juno = new THREE.Group();
const body = loft([[0, -0.2, 0, 0.09, 0.09], [0, -0.12, 0, 0.19, 0.19], [0, 0, 0, 0.24, 0.24], [0, 0.12, 0, 0.22, 0.22], [0, 0.21, 0, 0.12, 0.12]], fm(0xf2f5f8, { emissive: 0x2a3a48, side: THREE.DoubleSide }), 14);
const visor = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), fm(0x05090d)); visor.scale.set(1.05, 0.65, 0.6); visor.position.set(0, 0.03, 0.17);
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x3fe0ff });
const eye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.012), eyeMat); eye.position.set(-0.055, 0.035, 0.276);
const eye2 = eye.clone(); eye2.position.x = 0.055;
const seam = new THREE.Mesh(new THREE.TorusGeometry(0.233, 0.004, 4, 28), fm(0x4a5560)); seam.rotation.x = Math.PI / 2; seam.position.y = 0.05;
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.012, 6, 32), new THREE.MeshBasicMaterial({ color: 0x3fe0ff })); ring.rotation.x = Math.PI / 2; ring.position.y = -0.02;
const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 5), fm(0xcfd8de)); antenna.position.y = 0.29;
const tip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 5), eyeMat); tip.position.y = 0.38;
const pods = [-1, 1].map((sd) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.18, 6), fm(0xe4eaee)); p.position.set(sd * 0.3, 0, 0); const t = glow('#3fe0ff', 0.4); t.position.set(0, -0.14, 0); p.add(t); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 8), new THREE.MeshBasicMaterial({ color: 0x7fe8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); fl.rotation.x = Math.PI; fl.position.y = -0.17; p.add(fl); return p; });
const jParts = [body, visor, eye, eye2, seam, ring, antenna, tip, ...pods];
const jl = new THREE.PointLight(0x3fe0ff, 2.5, 8);
juno.add(...jParts, jl); juno.position.set(5, 7, -8); juno.visible = false; scene.add(juno);

function holoTex(a, b) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = 'rgba(10,40,52,.78)'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#3fe0ff'; g.lineWidth = 4; g.strokeRect(4, 4, 504, 248);
  g.fillStyle = '#9ceeff'; g.font = '28px Segoe UI, Arial'; g.fillText(a, 28, 70);
  g.fillStyle = '#fff'; g.font = '38px Segoe UI, Arial'; g.fillText(b, 28, 130);
  g.fillStyle = '#3fe0ff'; g.beginPath(); g.moveTo(28, 190); g.lineTo(400, 190); g.lineTo(400, 170); g.lineTo(470, 200); g.lineTo(400, 230); g.lineTo(400, 210); g.lineTo(28, 210); g.fill();
  return new THREE.CanvasTexture(cv);
}
const holo = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: holoTex('First point', 'Flooded metro station'), transparent: true }));
holo.visible = false; scene.add(holo);

/* ---------- optional glTF models (missing files are skipped) ---------- */
const gl = new GLTFLoader();
const shade = (o) => o.traverse((c) => { if (c.isMesh) { c.castShadow = c.receiveShadow = true; } });
function place(name, x, z, ry = 0, s = 1, y = 0) {
  gl.load(`assets/models/${name}/${name}_1k.gltf`, (g) => { const m = g.scene; shade(m); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); scene.add(m); }, undefined, () => {});
}
function swap(group, name, hide, s = 1, y = 0) {
  gl.load(`assets/models/${name}/${name}.glb`, (g) => { hide.forEach((o) => (o.visible = false)); shade(g.scene); g.scene.scale.setScalar(s); g.scene.position.y = y; group.add(g.scene); }, undefined, () => {});
}
// Poly Haven props removed for the low-poly look. Use place('name', x, z) to add any back.
swap(eng, 'engineer', engParts, 1, 0);
swap(juno, 'juno', jParts, 0.4, 0);

/* ---------- shadows, engineer spotlight, wet-road puddles ---------- */
scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
road.castShadow = false; holo.castShadow = false; holo.receiveShadow = false;
juno.traverse((o) => { o.castShadow = false; });
jl.castShadow = false;
const spot = new THREE.SpotLight(0xbfd8ff, 30, 14, 0.55, 0.7, 1.4);
spot.position.set(-0.5, 5.5, 4); spot.target.position.set(-3.9, 0.6, 0); scene.add(spot, spot.target);
spot.castShadow = true; spot.shadow.mapSize.set(512, 512); spot.shadow.bias = -0.0005;
const mc = document.createElement('canvas'); mc.width = 256; mc.height = 1024;
const mg = mc.getContext('2d'); mg.fillStyle = '#000'; mg.fillRect(0, 0, 256, 1024); mg.globalCompositeOperation = 'lighten';
const blob = (x, y, rx, ry) => {
  mg.save(); mg.translate(x, y); mg.scale(1, ry / rx);
  const gr = mg.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, '#fff'); gr.addColorStop(0.65, '#fff'); gr.addColorStop(1, '#000');
  mg.fillStyle = gr; mg.beginPath(); mg.arc(0, 0, rx, 0, 6.283); mg.fill(); mg.restore();
};
[[60, 760, 34, 58], [195, 700, 42, 75], [120, 560, 48, 80], [40, 640, 30, 55], [170, 430, 44, 90], [80, 300, 40, 85], [200, 220, 36, 70], [110, 90, 45, 80]]
  .forEach(([x, y, rx, ry]) => { blob(x, y, rx, ry); blob(x + rx * 0.5, y - ry * 0.3, rx * 0.6, ry * 0.6); });
const puddleShader = {
  name: 'PuddleShader',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, tMask: { value: null } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vM;
    void main() { vUv = textureMatrix * vec4( position, 1.0 ); vM = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tMask; varying vec4 vUv; varying vec2 vM;
    void main() { vec4 base = texture2DProj( tDiffuse, vUv ); float m = texture2D( tMask, vM ).r; gl_FragColor = vec4( base.rgb * 1.15, m * 0.9 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`
};
const puddles = new Reflector(new THREE.PlaneGeometry(8, 40), { shader: puddleShader, textureWidth: 512, textureHeight: 512, clipBias: 0.003 });
puddles.material.uniforms.tMask.value = new THREE.CanvasTexture(mc);
puddles.material.transparent = true; puddles.material.depthWrite = false;
puddles.rotation.x = -Math.PI / 2; puddles.position.set(0, 0.012, -10); scene.add(puddles);
puddles.visible = !lowFx && new URLSearchParams(location.search).get('water') === '1';
if (lowFx) { key.castShadow = false; spot.castShadow = false; }

/* rain */
const N = 2200, rp = new Float32Array(N * 6);
for (let i = 0; i < N; i++) {
  const x = Math.random() * 30 - 15, y = Math.random() * 16, z = Math.random() * 30 - 22;
  rp.set([x, y, z, x - 0.06, y + 0.5, z], i * 6);
}
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0x9fc4e6, transparent: true, opacity: 0.45 })); scene.add(rainLines);

/* ---------- animation ---------- */
let stageMode = false, dawn = false, flash = 0, nextFlash = 2, jt = -1, t0 = performance.now(), last = t0, fN = 0, fAcc = 0;
const camBase = new THREE.Vector3(0.9, 1.3, 5.2), stageCam = { p: new THREE.Vector3(), l: new THREE.Vector3() };
function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function frame(now) {
  const t = (now - t0) / 1000, dt = Math.min((now - last) / 1000, 0.1); last = now;
  const p = rainGeo.attributes.position.array;
  for (let i = 0; i < N; i++) { const k = i * 6; p[k + 1] -= 0.55; p[k + 4] -= 0.55; if (p[k + 1] < 0) { p[k + 1] += 16; p[k + 4] += 16; } }
  rainGeo.attributes.position.needsUpdate = true;
  if (t > nextFlash && !stageMode && !dawn) { flash = 1; sfx.thunder(); nextFlash = t + 3 + Math.random() * 6; }
  flash *= 0.9; const f = reduce ? flash * 0.3 : flash;
  if (dawn && !stageMode) { sky.material.color.setScalar(1); hemi.intensity = 1.2; scene.background.setRGB(0.78, 0.52, 0.4); } else { sky.material.color.setScalar(1 + f * 1.8); hemi.intensity = 0.22 + f * 2.4; scene.background.setRGB(0.02 + f * 0.25, 0.03 + f * 0.3, 0.05 + f * 0.4); }
  for (const l of lights) {
    const on = l.car ? 1.6 + Math.sin(t * 7 + l.ph) * (Math.sin(t * 1.3 + l.ph) > 0.7 ? 1.4 : 0.2) : (Math.sin(t * 2 + l.ph) > -0.2 ? 3 : 0.2);
    if (dawn) {
      if (l.lamp) { l.lamp.visible = true; l.lamp.material.color.setHex(0x35e08a); l.pl.color.setHex(0x35e08a); l.pl.intensity = 1.5; }
      else l.pl.intensity = 0;
      if (l.sp) l.sp.visible = false; continue;
    }
    l.pl.intensity = Math.max(0, on); if (l.lamp) l.lamp.visible = on > 1; if (l.sp) l.sp.visible = !l.lamp || on > 1;
  }
  if (stageMode) { cam.position.copy(stageCam.p); cam.position.x += Math.sin(t * 0.3) * 0.4; cam.lookAt(stageCam.l); if (ctx.tick) ctx.tick(t); }
  else if (dawn) { cam.position.set(0.8 + Math.sin(t * 0.2) * 0.3, 1.0, 5.6); cam.lookAt(-2.8, 1.5, 0.8); }
  else { const dolly = reduce ? 0 : Math.min(t * 0.05, 1.4);
  cam.position.set(camBase.x - dolly * 0.5, camBase.y, camBase.z - dolly);
  cam.lookAt(-2.6, 1.0, 0); }
  pend.rotation.y = t; torso.scale.y = 1 + Math.sin(t * 1.6) * 0.02; head.rotation.x = (dawn ? 0.05 : 0.5) + Math.sin(t * 0.8) * 0.04; standHead.rotation.x = -0.12 + Math.sin(t * 0.8) * 0.02; standTorso.scale.y = 1 + Math.sin(t * 1.6) * 0.015; pl2.intensity = 0.3 + Math.sin(t * 2) * 0.1;
  if (jt >= 0 && !stageMode) {
    jt = Math.min(jt + dt / 3, 1); const e = 1 - Math.pow(1 - jt, 3);
    juno.position.set(5 + (-2.3 - 5) * e, 7 + (1.65 - 7) * e + Math.sin(t * 2) * 0.05 * jt, -8 + (0.7 + 8) * e);
    { const ae = Math.atan2(eng.position.x - juno.position.x, eng.position.z - juno.position.z), ac = Math.atan2(cam.position.x - juno.position.x, cam.position.z - juno.position.z); juno.rotation.set(0, ae * 0.65 + ac * 0.35, 0); } ring.rotation.z = t * 3;
    if (dawn) { juno.position.set(-2.8, 2.0 + Math.sin(t * 2) * 0.05, 0.3); juno.scale.setScalar(1.25); juno.lookAt(-4.6, 1.85, 0.5); }
    holo.position.set(juno.position.x + 1.1, juno.position.y + 0.35, juno.position.z + 0.2); holo.scale.setScalar(0.75); holo.lookAt(cam.position);
  }
  fN++; if (fN > 10) fAcc = fAcc ? fAcc * 0.95 + dt * 0.05 : dt;
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, cam); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- narration (MP3 if present, else browser voice) ---------- */
const cap = $('cap'); let skip = null, voices = [];
const loadV = () => { voices = 'speechSynthesis' in window ? speechSynthesis.getVoices() : []; }; loadV(); if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = loadV;
const pick = (re) => voices.find((v) => /^en/i.test(v.lang) && re.test(v.name)) || voices.find((v) => /^en/i.test(v.lang));
function say(id, who, text) {
  return new Promise((res) => {
    cap.textContent = text; cap.className = 'on' + (who === 'R' ? ' juno' : '');
    let over = false, au = null;
    const end = () => { if (over) return; over = true; skip = null; if (au) au.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); setTimeout(res, 450); };
    skip = end;
    au = new Audio('assets/audio/' + id + '.mp3'); au.onended = end;
    au.play().catch(() => {
      if (over) return;
      if (!('speechSynthesis' in window)) { setTimeout(end, 90 * text.length); return; }
      const u = new SpeechSynthesisUtterance(text);
      u.voice = pick(who === 'N' ? /David|Mark|Daniel|George|Ryan|Guy|Male/i : /Zira|Aria|Jenny|Hazel|Samantha|Female/i);
      u.pitch = who === 'N' ? 0.85 : 1.15; u.rate = 0.95; u.onend = end; u.onerror = end;
      speechSynthesis.speak(u); setTimeout(end, 120 * text.length + 4000);
    });
  });
}
addEventListener('keydown', (e) => { if (e.code === 'Space' && skip && $('start').style.display === 'none') { e.preventDefault(); skip(); } });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function story() {
  $('hint').style.opacity = 1;
  await say('N001', 'N', 'Night fell on the city, and the machines did not sleep. Rain hammered the streets while every signal flickered red.');
  await say('N002', 'N', 'Among the wreckage sat a man who knew exactly who to blame. He had helped build the system that was now tearing the city apart.');
  await say('N003', 'N', 'And for the first time in twenty years, he had no plan.');
  cap.className = ''; juno.visible = true; jt = 0; sfx.whoosh(); sfx.hum(true); await wait(3000);
  await say('R001', 'R', 'Hello. Please don\u2019t be afraid. My name is Juno, and I was built to help you.');
  await say('R002', 'R', 'The central AI has slipped out of human control. But you built its master key. It\u2019s the pendant around your neck.');
  holo.visible = true; sfx.holo();
  await say('R003', 'R', 'Five gems will unlock it, and each one is earned by learning how to keep AI in its place. I\u2019ve marked your first destination.');
  await say('R004', 'R', 'Follow me. We don\u2019t have long.');
  cap.className = ''; $('hint').style.opacity = 0; showMap();
}

/* ---------- course map ---------- */
function pendant() {
  const s = $('pendant'); let h = '<path d="M60 10 L100 70 L140 10" fill="none" stroke="#3a4b56" stroke-width="3"/><polygon points="100,70 168,120 142,200 58,200 32,120" fill="#0b151c" stroke="#3fe0ff" stroke-width="2"/>';
  const pts = [[100, 105], [138, 132], [124, 172], [76, 172], [62, 132]];
  GEMS.forEach((g, i) => { h += `<polygon points="${pts[i][0]},${pts[i][1] - 15} ${pts[i][0] + 13},${pts[i][1]} ${pts[i][0]},${pts[i][1] + 15} ${pts[i][0] - 13},${pts[i][1]}" fill="${done[i] ? g.c : 'none'}" stroke="${g.c}" stroke-width="2" opacity="${done[i] ? 1 : 0.5}"/>`; });
  s.innerHTML = h;
  const n = done.filter(Boolean).length, pc = n * 16 + (finalPassed ? 20 : 0); $('pct').textContent = pc + '% complete'; $('fill').style.width = pc + '%';
}
function showMap() {
  const box = $('locs'); box.innerHTML = ''; const next = done.indexOf(false);
  GEMS.forEach((g, i) => {
    const b = document.createElement('button'); b.className = 'loc' + (done[i] ? ' done' : ''); b.style.setProperty('--c', g.c);
    b.disabled = i !== next && !done[i];
    b.innerHTML = `<span class="dot"></span><span>Lesson ${i + 1}: ${g.t}<small>${g.p} \u2013 ${g.n}</small></span><span class="st">${done[i] ? 'Gem earned' : i === next ? 'Next' : 'Locked'}</span>`;
    b.onclick = () => { if (i < 5 && window.startLesson) window.startLesson(i); else { sfx.deny(); $('toast').textContent = 'Lesson ' + (i + 1) + ' arrives in a later stage.'; } };
    box.appendChild(b);
  });
  const fbtn = document.createElement('button'), ready = done.every(Boolean); fbtn.className = 'loc' + (finalPassed ? ' done' : ''); fbtn.style.setProperty('--c', '#3fe0ff'); fbtn.disabled = !ready;
  fbtn.innerHTML = `<span class="dot"></span><span>Final assessment<small>The AI server room \u2013 10 questions, pass mark 80%</small></span><span class="st">${finalPassed ? 'Passed' : ready ? 'Next' : 'Locked'}</span>`;
  fbtn.onclick = () => window.startFinal && window.startFinal(); box.appendChild(fbtn);
  pendant(); $('map').classList.add('on'); sfx.mapOpen();
}
const mb = $('mute'); const mlabel = () => { mb.textContent = sfx.muted ? 'Sound off' : 'Sound on'; mb.setAttribute('aria-pressed', sfx.muted); };
mb.onclick = () => { sfx.toggleMute(); mlabel(); }; mlabel();
addEventListener('keydown', (e) => { if (e.code === 'KeyM') { sfx.toggleMute(); mlabel(); } });
$('reset').onclick = () => { done = [false, false, false, false, false]; try { localStorage.removeItem('ho_progress'); localStorage.removeItem('ho_final'); } catch (e) {} location.reload(); };
$('go').onclick = () => {
  $('start').style.display = 'none'; sfx.init(); sfx.rain(true); sfx.ambience('street'); $('menuBtn').style.display = 'block';
  const skipStory = (() => { try { const v = sessionStorage.getItem('ho_skip'); sessionStorage.removeItem('ho_skip'); return !!v; } catch (e) { return false; } })();
  if (done.some(Boolean) || skipStory) { juno.visible = true; jt = 1; sfx.hum(true); showMap(); } else story();
};

/* ---------- hooks for lessons.js ---------- */
const ctx = {
  scene, cam, juno, holo, eye, ring, jl, say, sfx, GEMS, showMap, tick: null,
  coreMan: () => makeCoreEngineer(),
  isFinal: () => finalPassed,
  setFinal: () => { finalPassed = true; try { localStorage.setItem('ho_final', '1'); } catch (e) {} },
  setDawn: (on) => { dawn = on; eng.visible = !on; engStand.visible = on; sun.visible = on; sky.material.map = on ? SKY_DAWN : SKY_NIGHT; sky.material.needsUpdate = true; if (on) { scene.fog.color.set(0xc79a7a); scene.fog.density = 0.02; rainLines.visible = false; key.color.set(0xffc58a); key.intensity = 1.3; } },
  stop: () => { if (skip) skip(); },
  isDone: () => done,
  award: (i) => { done[i] = true; try { localStorage.setItem('ho_progress', JSON.stringify(done)); } catch (e) {} },
  setStage: (on, p, l) => { stageMode = on; if (p) { stageCam.p.set(...p); stageCam.l.set(...l); } }
};
import('./lessons.js').then((m) => m.init(ctx));

/* ---------- menu ---------- */
function openMenu() {
  if ($('start').style.display !== 'none') return;
  const cur = window.__lesson, next = done.indexOf(false);
  if (cur != null) ctx.stop();
  pendant(); $('mpend').innerHTML = $('pendant').innerHTML; $('mpct').textContent = $('pct').textContent; $('mfill').style.width = $('fill').style.width;
  $('mnow').textContent = cur === 5 ? 'You are in the final assessment' : cur != null ? 'You are in Lesson ' + (cur + 1) + ': ' + GEMS[cur].t : 'Your progress so far';
  $('mlist').innerHTML = GEMS.map((g, i) => {
    const st = done[i] ? 'Gem earned' : cur === i ? 'In progress' : i === next && cur == null ? 'Next' : 'Locked';
    return `<div class="mrow loc${done[i] ? ' done' : ''}${cur === i ? ' cur' : ''}" style="--c:${g.c}"><span class="dot"></span><span>Lesson ${i + 1}: ${g.t}<small style="display:block;color:var(--dim)">${g.p} \u2013 ${g.n}</small></span><span class="st">${st}</span></div>`;
  }).join('') + `<div class="mrow loc${finalPassed ? ' done' : ''}" style="--c:#3fe0ff"><span class="dot"></span><span>Final assessment<small style="display:block;color:var(--dim)">The AI server room</small></span><span class="st">${finalPassed ? 'Passed' : cur === 5 ? 'In progress' : done.every(Boolean) ? 'Next' : 'Locked'}</span></div>`;
  const f = $('mfoot'); f.replaceChildren();
  const r = document.createElement('button'); r.textContent = 'Resume'; r.onclick = closeMenu; f.append(r);
  if (cur != null) { const l = document.createElement('button'); l.textContent = 'Leave lesson'; l.title = 'Returns to the course map. This lesson restarts next time.'; l.onclick = () => { try { sessionStorage.setItem('ho_skip', '1'); } catch (e) {} location.reload(); }; f.append(l); }
  $('menu').classList.add('on'); r.focus();
}
function closeMenu() { $('menu').classList.remove('on'); }
$('menuBtn').onclick = () => ($('menu').classList.contains('on') ? closeMenu() : openMenu());
addEventListener('keydown', (e) => { if (e.code === 'Escape') { $('menu').classList.contains('on') ? closeMenu() : openMenu(); } });

/* ---------- closing scene: the engineer stands and listens to Juno ---------- */
const manS = makeMan(STAND), engStand = manS.g, standTorso = manS.torso, standHead = manS.head, sPend = manS.pend, sLight = manS.light;
engStand.visible = false; engStand.position.set(-4.6, 0.18, 0.5); engStand.rotation.y = 1.03; scene.add(engStand);
const sun = glow('#ffb36b', 46); sun.material.fog = false; sun.position.set(-2, 9, -60); sun.visible = false; scene.add(sun);


/* ---------- engineer for the server room: right arm on a shoulder pivot so he can place the pendant ---------- */
function makeCoreEngineer() {
  const m = makeMan({ ...STAND, arm: (s) => (s < 0 ? STAND.arm(-1) : null) });
  const pivot = new THREE.Group(); pivot.position.set(0.27, 1.42, 0);
  const arm = loft([[0, 0, 0, 0.068, 0.068], [0.03, -0.3, 0.05, 0.055, 0.055], [0.01, -0.56, 0.1, 0.045, 0.045]], jacket, 8);
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 7, 5), skin); hand.scale.set(1, 0.9, 1.25); hand.position.set(0.01, -0.6, 0.11);
  const handPend = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ color: 0x3fe0ff })); handPend.position.set(0.01, -0.67, 0.15); handPend.visible = false;
  pivot.add(arm, hand, handPend); m.g.add(pivot);
  pivot.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { g: m.g, pivot, chestPend: m.pend, handPend };
}

/* ---------- credit ---------- */
(() => {
  const E = [83, 125, 106, 115, 124, 114, 120, 115, 56, 63, 58, 127, 121, 107, 114, 116, 118, 106, 126, 120, 61, 117, 97, 57, 81, 59, 79, 61, 68, 112, 118, 120, 122, 114], id = 'c' + E.length + 'x';
  const css = 'position:fixed;inset:auto;left:12px;bottom:8px;z-index:20;pointer-events:none;opacity:0.45;display:block;visibility:visible;transform:none;filter:none;max-width:none;max-height:none';
  const draw = () => {
    let c = document.getElementById(id);
    if (!c) {
      c = document.createElement('canvas'); c.id = id;
      const t = String.fromCharCode(...E.map((v, i) => v ^ (23 + (i % 7)))), r = Math.min(devicePixelRatio || 1, 2), x = c.getContext('2d');
      x.font = '11px "Segoe UI", Arial'; const w = Math.ceil(x.measureText(t).width) + 4; c.dataset.w = w;
      c.width = w * r; c.height = 16 * r;
      x.scale(r, r); x.font = '11px "Segoe UI", Arial'; x.fillStyle = 'rgba(205,218,228,0.85)'; x.textBaseline = 'middle'; x.fillText(t, 2, 8);
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', t);
    }
    if (c.parentNode !== document.body) document.body.appendChild(c);
    c.style.cssText = css + ';width:' + c.dataset.w + 'px;height:16px';
  };
  draw(); setInterval(draw, 1500); new MutationObserver(() => { if (!document.getElementById(id)) draw(); }).observe(document.body, { childList: true });
})();
