// Dunia fisika Rapier: tanah, bangunan, perabot, dan kueri tinggi/tembus pandang.
import { tambalFisik } from './tambal.js';
import { rapikanPijakan } from './simpang.js';
import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { ambil } from './bumi.js';
import { naik } from './kontur.js';
import { GRUP, grup } from './kendaraan.js';
export let W; export const RP = RAPIER; const DN = { x: 0, y: -1, z: 0 }; let ray;
export const benda = new Map(); // collider perabot -> {k,i}
// kolider kota hanya dihidupkan di sekitar pemain, supaya langkah fisika tetap ringan di HP
const UK = 60, SEL = new Map(), aktif = new Map(), RUSAK = ['tong', 'pot', 'gerobak', 'lampu1', 'payung', 'lentera'], TINGGI = ['palem', 'trembesi', 'ketapang', 'tiang', 'lampu1', 'lampu2', 'pinus', 'lentera'], qk = new THREE.Quaternion(), YK = new THREE.Vector3(0, 1, 0);
const sel = (x, z) => { const k = Math.floor(x / UK) + ',' + Math.floor(z / UK); let a = SEL.get(k); a || SEL.set(k, a = []); return a; };
function nyalakan(k, a) { const g = grup(GRUP.statis, 0xffff), o = []; for (const e of a) { if (e.hancur) continue; let c; if (e.jala) c = W.createCollider(RAPIER.ColliderDesc.trimesh(...e.jala).setFriction(.8).setCollisionGroups(g)); else if (e.k) { const [x, y, z, p, q, r, h] = e.k; c = W.createCollider(RAPIER.ColliderDesc.cuboid(p, q, r).setTranslation(x, y, z).setRotation(qk.setFromAxisAngle(YK, h)).setFriction(.35).setRestitution(.1).setCollisionGroups(g)); } else { const t = e.t || (TINGGI.includes(e.p) ? 2 : .5); c = W.createCollider(RAPIER.ColliderDesc.cylinder(t, e.r).setTranslation(e.x, e.y + t, e.z).setCollisionGroups(g)); if (RUSAK.includes(e.p)) benda.set(c.handle, { k: e.p, i: e.i, c, x: e.x, y: e.y, z: e.z, e }); } o.push(c); } aktif.set(k, o); }
export function hancurkan(b) { b.e.hancur = true; benda.delete(b.c.handle); for (const o of aktif.values()) { const i = o.indexOf(b.c); if (i >= 0) { o.splice(i, 1); break; } } W.removeCollider(b.c, true); }
export function segarkan(x, z, paksa) { // panggil berkala dengan posisi pemain
  const R = 215, n = Math.ceil(R / UK), cx = Math.floor(x / UK), cz = Math.floor(z / UK); let kerja = 0; for (const [k, o] of aktif) { const [i, j] = k.split(','); if (Math.hypot((+i + .5) * UK - x, (+j + .5) * UK - z) > R + 75) { for (const c of o) { benda.delete(c.handle); W.removeCollider(c, false); } aktif.delete(k); if (!paksa && ++kerja > 3) return; } }
  const c = []; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const d = Math.hypot((cx + i + .5) * UK - x, (cz + j + .5) * UK - z); if (d < R) c.push([d, (cx + i) + ',' + (cz + j)]); } c.sort((a, b) => a[0] - b[0]); for (const [, k] of c) { const a = SEL.get(k); if (!a || aktif.has(k)) continue; nyalakan(k, a); if (!paksa && ++kerja > 3) return; } if (paksa) { W.propagateModifiedBodyPositionsToColliders?.(); W.updateSceneQueries?.(); W.step(); }
}
export async function initFisika(K) {
  await RAPIER.init(); W = new RAPIER.World({ x: 0, y: -14.5, z: 0 }); W.timestep = 1 / 60; const g = grup(GRUP.statis, 0xffff);
  let ke = 0, nf = 0; for (const B of await Promise.all([ambil('fisik.bin'), ambil('fisikb.bin')])) { const h = new Uint32Array(B, 0, 2), nv = h[0], ni = h[1]; let o = 8; const p = new Int16Array(B, o, nv * 3), V = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { V[i * 3] = p[i * 3] / 16; V[i * 3 + 1] = p[i * 3 + 1] / 64; V[i * 3 + 2] = p[i * 3 + 2] / 16; } if (!ke++) for (const [x0, z0, x1, z1, y] of K.ratakan) for (let i = 0; i < V.length; i += 3) if (V[i + 1] > y && V[i] > x0 && V[i] < x1 && V[i + 2] > z0 && V[i + 2] < z1) V[i + 1] = y; o += nv * 6; if (nv % 2) o += 2; const I = new Uint32Array(B.slice(o, o + ni * 12)); W.createCollider(RAPIER.ColliderDesc.trimesh(...rapikanPijakan(...tambalFisik(V, I), 'f' + nf++)).setFriction(.8).setCollisionGroups(g)); }
  for (const q of K.jala || []) sel(q.x, q.z).push({ jala: [q.V, q.I] }); for (const k of K.kotak) sel(k[0], k[2], Math.hypot(k[3], k[5])).push({ k });
  for (const b of K.bak || []) sel(b.x, b.z).push({ p: 'bak', ...b });
  for (const k in K.radius) { const d = K.perabot[k], r = K.radius[k]; if (!d || !r) continue; for (let i = 0; i < d.length / 5; i++) sel(d[i * 5], d[i * 5 + 2], r).push({ p: k, i, x: d[i * 5], y: d[i * 5 + 1], z: d[i * 5 + 2], r }); }
  // dasar laut supaya benda tidak jatuh tanpa batas
  W.createCollider(RAPIER.ColliderDesc.cuboid(5000, .5, 5000).setTranslation(0, -9, 400).setCollisionGroups(g)); ray = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, DN); W.step(); return W;
}
// potongan tanah kota lain, dipasang dan dilepas mengikuti pemain
export function potongan(ox, oz, V, I) { return W.createCollider(RAPIER.ColliderDesc.trimesh(V, I).setTranslation(ox, 0, oz).setFriction(.8).setCollisionGroups(grup(GRUP.statis, 0xffff))); }
export const buangPotongan = c => W.removeCollider(c, false);
const GS = () => grup(0xffff, GRUP.statis);
export function tinggi(x, z, y = 200, jauh = 260) { ray.origin.x = x; ray.origin.y = y; ray.origin.z = z; ray.dir = DN; const h = W.castRay(ray, jauh, false, undefined, GS()); return h ? y - h.timeOfImpact : -8; }
// tinggi jalan/trotoar di sekitar ketinggian y (tidak menempel ke atap)
export const lantai = (x, z, y = 5 + naik(x, z)) => tinggi(x, z, y + 1.2, 14);
const r2 = { origin: { x: 0, y: 0, z: 0 }, dir: { x: 0, y: 0, z: 0 } };
export function sinar(a, d, L, mask = GRUP.statis, kecuali) { r2.origin.x = a.x; r2.origin.y = a.y; r2.origin.z = a.z; r2.dir.x = d.x; r2.dir.y = d.y; r2.dir.z = d.z; return W.castRayAndGetNormal(new RAPIER.Ray(r2.origin, r2.dir), L, true, undefined, grup(0xffff, mask), undefined, kecuali); }
const dv = new THREE.Vector3();
export function terlihat(a, b) { dv.copy(b).sub(a); const L = dv.length(); if (L < .1) return true; dv.divideScalar(L); return !W.castRay(new RAPIER.Ray(a, dv), L - .3, true, undefined, GS()); }
