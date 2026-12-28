// Jejak kapal di air: buih memanjang di belakang buritan, dan tutup lambung tak terlihat supaya air laut tidak tampak di dalam perahu.
import * as THREE from 'three';
import { pasang, U } from './inti.js';
// garis tepi geladak: [z, setengah lebar], tinggi tutup
const TUTUP = {
  jetski: [.44, [[-1.5, .46], [-.8, .52], [.3, .49], [.9, .38], [1.3, .15]]],
  todak: [.76, [[-3.72, 1.02], [-2.5, 1.08], [.6, 1.05], [1.3, .92], [1.9, .72], [2.5, .48], [3.2, .18]]],
  tongkol: [1.0, [[-5.5, .86], [-4.6, 1.08], [-3.6, 1.36], [-1, 1.5], [.9, 1.34], [2, 1.28], [2.9, 1.0], [3.8, .52], [4.6, .12]]],
  paus: [.94, [[-9.6, 1.95], [-8, 2.14], [-3.3, 2.2], [0, 2.0], [3.3, 1.5], [4.9, 1.15], [6.2, .6]]] };
const N = 64, UMUR = 6.5, MAKS = 7, geoT = {}, tutup = [], jalur = []; let scene, mT, mR;
export function initRiak(sc) {
  scene = sc; mT = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), mT); m.renderOrder = 1.5; m.frustumCulled = false; m.visible = false; m.matrixAutoUpdate = false; m.userData.tutupKapal = true; sc.add(m); tutup.push(m); }
  mR = pasang(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, transparent: true, depthWrite: false, side: THREE.DoubleSide }), s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR;varying vec4 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=aR;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vR;').replace('#include <map_fragment>', `
float uR=abs(vR.x),aRk=vR.y,nR=vn(vWP.xz*1.1+vec2(uT*.10,0.))*.34+vn(vWP.xz*3.1-uT*.16)*.36+vn(vWP.xz*8.3+uT*.2)*.30;float tR=exp(-pow(uR*vR.w/.62,2.))*(1.-smoothstep(.02,.62,aRk)*.85)*(1.-smoothstep(.55,.95,aRk)),eR=smoothstep(.55,.88,uR)*smoothstep(1.,.93,uR)*(1.-smoothstep(.05,.80,aRk))*.82;float fR=max(tR,eR)*vR.z;float bR=smoothstep(.40,.78,fR*(.06+nR*1.55));if(bR<.01)discard;diffuseColor=vec4(vec3(.90,.95,.97),bR*.80);`); }, 'riak'); mR.userData.tanpaSSR = true;
  for (let i = 0; i < MAKS; i++) { const g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 9 * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 9 * 3).map((_, q) => q % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(N * 9 * 4), 4).setUsage(THREE.DynamicDrawUsage)); for (let a = 0; a < N - 1; a++) for (let b = 0; b < 8; b++) { const p = a * 9 + b; I.push(p, p + 1, p + 9, p + 1, p + 10, p + 9); } g.setIndex(I); const m = new THREE.Mesh(g, mR); m.frustumCulled = false; m.renderOrder = 2.4; m.visible = false; sc.add(m); jalur.push({ m, k: null, T: [], d: 0 }); }
}
function bentukTutup(j) { if (geoT[j]) return geoT[j]; const [y, L] = TUTUP[j], P = [], I = []; L.forEach(([z, w], i) => { P.push(w, y, z, -w, y, z); if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return geoT[j] = g; }
const S1 = new THREE.Vector3(1, 1, 1);
export function gambarRiak(kendaraan, cam, dt) {
  if (!scene) return; const c = cam.position, L = []; for (const k of kendaraan) { if (!TUTUP[k.jenis] || !k.tampil) continue; const d = Math.hypot(k.pos.x - c.x, k.pos.z - c.z); if (d < 170) L.push([d, k]); } L.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < tutup.length; i++) { const q = L[i], m = tutup[i]; if (!q || q[0] > 110 || q[1].pos.y < -.55) { m.visible = false; continue; } m.visible = true; m.geometry = bentukTutup(q[1].jenis); m.matrix.compose(q[1].pos, q[1].q, S1); m.matrixWorld.copy(m.matrix); }
  for (const [, k] of L) { if (Math.abs(k.laju) < 1.2 || !(k.air || k.skrip || k.v.lengthSq() > 2) || jalur.some(j => j.k === k)) continue; const j = jalur.find(j => !j.k); if (j) { j.k = k; j.T = []; } }
  for (const j of jalur) {
    const k = j.k; if (!k) { j.m.visible = false; continue; } const D = k.D, h = k.h, ux = Math.sin(h), uz = Math.cos(h), v = Math.abs(k.laju), x = k.pos.x - ux * D.L * .40, z = k.pos.z - uz * D.L * .40, T = j.T; for (const p of T) p.t += dt; while (T.length && T[T.length - 1].t > UMUR) T.pop();
    const hid = !k.dibuang && k.tampil && k.pos.y > -.6 && v > .9; if (hid) { const l = T[1], jr = l ? Math.hypot(x - l.x, z - l.z) : 9; if (jr > 30) T.length = 0; if (!T.length || jr > Math.max(.55, v * .105)) T.unshift({ x, z, ux, uz, v, t: 0 }); else Object.assign(T[0], { x, z, ux, uz, v, t: 0 }); if (T.length > N) T.length = N; }
    if (!T.length) { j.k = null; j.m.visible = false; continue; } if (T.length < 2) { j.m.visible = false; continue; } j.m.visible = true; const P = j.m.geometry.attributes.position.array, R = j.m.geometry.attributes.aR.array, n = T.length;
    for (let i = 0; i < n; i++) { const p = T[i], w = D.W * .46 + p.t * (.30 + p.v * .075) * Math.min(1, D.W / 1.6), s = Math.min(1.15, .35 + p.v / 11); for (let b = 0; b < 9; b++) { const u = b / 4 - 1, o = (i * 9 + b); P[o * 3] = p.x - p.uz * u * w; P[o * 3 + 1] = .055 - i * .0002; P[o * 3 + 2] = p.z + p.ux * u * w; R[o * 4] = u; R[o * 4 + 1] = Math.min(1, p.t / UMUR); R[o * 4 + 2] = s * Math.min(1, .55 + p.t * 2.2); R[o * 4 + 3] = w / (D.W * .5); } }
    j.m.geometry.attributes.position.needsUpdate = j.m.geometry.attributes.aR.needsUpdate = true; j.m.geometry.setDrawRange(0, (n - 1) * 48);
  }
}
