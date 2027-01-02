// Setelah diborgol: petugas menuntun Alex ke mobil polisi terdekat dan mendudukkannya di kursi belakang.
import * as THREE from 'three';
import { TB } from './rig.js';
import { P, kam } from './pemain.js';
import { K } from './kendali.js';
import { S as Pol } from './polisi.js';
import { petarung } from './laga.js';
import { Kendaraan, kendaraan } from './kendaraan.js';
import { poseKendara } from './lalu.js';
import { lantai, sinar } from './fisika.js';
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), sk = V(), sud = x => Math.atan2(Math.sin(x), Math.cos(x));
let kini = null;
// kedua tangan terkunci di punggung
function poseBorgol(o) { o.putar(TB.Spine1, 1, 0, 0, .10); o.putar(TB.Head, 1, 0, 0, .22); o.fk(TB.Spine1); for (const s of [1, -1]) { const N = s > 0 ? 'L' : 'R'; o.titik(TB.Pelvis, a); a.x += s * .045; a.y += .07; a.z -= .20; sk.set(s * .9, .1, -.55).normalize(); o.ik(TB[N + ' UpperArm'], TB[N + ' Forearm'], TB[N + ' Hand'], a, sk); } o.fk(TB.Spine1); }
// tangan petugas menggenggam lengan atas Alex
function posePegang(o) { const q = P.o; if (!kini || kini.st === 'duduk') return; for (const [N, B, w, y] of [['R', 'L Forearm', 1, .02]]) { q.dunia(TB[B], a); a.y += y; const dx = a.x - o.pos.x, dz = a.z - o.pos.z, C = Math.cos(o.arah), S = Math.sin(o.arah); a.set(dx * C - dz * S, a.y - o.pos.y, dx * S + dz * C).multiplyScalar(1 / o.skala); sk.set(N === 'L' ? .8 : -.8, -.7, -.2).normalize(); o.ik(TB[N + ' UpperArm'], TB[N + ' Forearm'], TB[N + ' Hand'], a, sk, w); } o.fk(TB.Spine1); }
const bebas = (x1, y1, z1, x2, z2) => { a.set(x1, y1 + .9, z1); b.set(x2 - x1, 0, z2 - z1); const L = b.length(); if (L < .1) return true; b.divideScalar(L); const r = sinar(a, b, L); return !r || r.timeOfImpact > L - .05; };
function cariMobil() { let r = null, m = 30; for (const u of Pol.unit) { const k = u.k; if (!k || k.mati || k.dibuang || k.motor || k.S.pesawat || k.S.kapal || Math.abs(k.pos.y - P.pos.y) > 2) continue; const d = k.pos.distanceTo(P.pos); if (d < m) { m = d; r = k; } } if (r) return r;
  for (let i = 0; i < 24; i++) { const u = i * 2.4, R = 6 + i * .35, x = P.pos.x + Math.sin(u) * R, z = P.pos.z + Math.cos(u) * R, y = lantai(x, z, P.pos.y + .6); if (Math.abs(y - P.pos.y) > .35 || !bebas(P.pos.x, P.pos.y, P.pos.z, x, z) || kendaraan.some(k => Math.hypot(k.pos.x - x, k.pos.z - z) < 5)) continue; const h = u + Math.PI / 2; let ok = true; for (const s of [2.6, -2.6]) if (Math.abs(lantai(x + Math.sin(h) * s, z + Math.cos(h) * s, P.pos.y + .6) - y) > .3 || !bebas(x, y, z, x + Math.sin(h) * s, z + Math.cos(h) * s)) ok = false; if (!ok) continue; const k = new Kendaraan('polisi', x, y + .02, z, h, {}); k.rem = 1; k.titipan = true; return k; } return null; }
export function giring() {
  return new Promise(ok => {
    if (P.mode !== 'kaki' || P.dalam || P.pos.y < .5) return ok(false); let p = Pol.pemborgol; if (!p || p.mati || p.tumbang || p.dibuang) p = petarung.filter(q => q.polisi && !q.mati && !q.tumbang).sort((u, w) => Math.hypot(u.x - P.pos.x, u.z - P.pos.z) - Math.hypot(w.x - P.pos.x, w.z - P.pos.z))[0]; if (!p || Math.hypot(p.x - P.pos.x, p.z - P.pos.z) > 9) return ok(false); const k = cariMobil(); if (!k) return ok(false);
    for (const u of Pol.unit) if (u.k === k) u.st = 'henti'; k.rem = 1; k.gas = 0; k.v?.set(0, 0, 0); // pintu belakang di sisi terdekat
    const W = k.D.W / 2 + .5, zb = -.45, sisi = [1, -1].map(s => { k.titik(s * W, .1, zb, c); return [c.distanceTo(P.pos), s, c.clone()]; }).sort((u, w) => u[0] - w[0])[0], pt = sisi[2]; let x = P.pos.x, z = P.pos.z; let dx = x - pt.x, dz = z - pt.z, D = Math.hypot(dx, dz) || 1; if (D > 6 || !bebas(x, P.pos.y, z, pt.x, pt.z)) { k.titik(sisi[1] * (W + 4.6), .1, zb - 1.2, c); const y = lantai(c.x, c.z, k.pos.y + 1); if (Math.abs(y - k.pos.y) > .8 || !bebas(c.x, y, c.z, pt.x, pt.z)) return ok(false); x = c.x; z = c.z; dx = x - pt.x; dz = z - pt.z; D = Math.hypot(dx, dz); }
    const J = kini = { p, k, t: 0, st: 'jalan', x, z, h: Math.atan2(-dx, -dz), pt, sisi: sisi[1], ok, sel: false, batas: setTimeout(() => tutup(J), 9000) }; P.pos.set(x, lantai(x, z, P.pos.y + .8), z); P.h = J.h; P.digiring = true; P.v.set(0, 0, 0); P.rendah = false; P.mode = 'acara'; P.bgk = 0; P.kamAcara = null; P.o.lepasAtas(.1); P.o.main('jalan', .35, .86); P.poseAcara = poseBorgol; P.acara = tiap; J.mod = p.o.mod; p.o.mod = posePegang; p.skrip = ikut; p.pulangKe = null; p.o.bidik.w = 0; p.o.pegang = null; p.alat = null; p.o.bidik.sembunyi = true;
    // kamera dari samping, di sisi yang lapang
    const mx = (x + pt.x) / 2, mz = (z + pt.z) / 2, y = P.pos.y; let pilih = null; for (const s of [1, -1]) for (const u of [.35, 0, .8]) { const h = J.h + s * (Math.PI / 2 - u), L = 4.8, ax = mx + Math.sin(h) * L, az = mz + Math.cos(h) * L; if (!pilih && bebas(mx, y + .5, mz, ax, az)) pilih = [ax, az]; } pilih ||= [mx - Math.sin(J.h) * 3.2, mz - Math.cos(J.h) * 3.2]; const A = new THREE.Vector3(pilih[0], y + 1.55, pilih[1]), T = new THREE.Vector3(mx, y + 1.05, mz); kam.sinema = { a: A, b: A.clone().lerp(new THREE.Vector3(pt.x, y + 1.5, pt.z), .18), la: T, lb: new THREE.Vector3(pt.x, y + 1.0, pt.z), dur: 6, fov: 46 };
  });
}
function tutup(J) { if (J.sel) return; J.sel = true; clearTimeout(J.batas); J.ok(true); }
function tiap(dt) {
  const J = kini; if (!J) return; J.t += dt; const o = P.o; if (J.t > .8 && (K.baru.aksi || K.baru.lompat)) { K.baru.aksi = K.baru.lompat = false; tutup(J); }
  if (J.st === 'jalan') { const dx = J.pt.x - P.pos.x, dz = J.pt.z - P.pos.z, D = Math.hypot(dx, dz), v = Math.min(1.32, D * 3); if (D > .12) { P.pos.x += dx / D * v * dt; P.pos.z += dz / D * v * dt; const y = lantai(P.pos.x, P.pos.z, P.pos.y + .5); if (Math.abs(y - P.pos.y) < .6) P.pos.y += (y - P.pos.y) * Math.min(1, dt * 14); P.h += sud(Math.atan2(dx, dz) - P.h) * Math.min(1, dt * 6); } if (D < .2) { J.st = 'pintu'; J.t2 = J.t; o.main('diam', .3); P.bunyi('pintu', J.k.pos); } }
  else if (J.st === 'pintu') { const h = J.k.h; P.h += sud(h - P.h) * Math.min(1, dt * 5); if (J.t - J.t2 > .75) { J.st = 'duduk'; J.t2 = J.t; P.poseAcara = null; o.k_ = J.k; o.kursi = Math.min(J.k.D.kursi.length - 1, 2); o.mod = poseKendara; o.main('duduk', .2); P.bunyi('pintu', J.k.pos); } }
  else if (J.t - J.t2 > .9) tutup(J);
}
// petugas berjalan setengah langkah di belakang, tangannya memegang lengan Alex
function ikut(dt) { const J = kini, p = this; if (!J || J.sel) { p.o.main('siaga', .25); return; } const s = J.st === 'jalan' ? 1 : 1.25, h = J.st === 'jalan' ? P.h : J.k.h, x = J.st === 'duduk' ? J.pt.x : P.pos.x - Math.sin(h) * .52 * s - Math.cos(h) * .30, z = J.st === 'duduk' ? J.pt.z : P.pos.z - Math.cos(h) * .52 * s + Math.sin(h) * .30; if (!J.dekat) { J.dekat = 1; p.x = x; p.z = z; } const dx = x - p.x, dz = z - p.z, D = Math.hypot(dx, dz), m = Math.min(D, 1.9 * dt); if (D > .01) { p.x += dx / D * m; p.z += dz / D * m; } p.y = lantai(p.x, p.z, P.pos.y + .6); p.h = J.st === 'jalan' ? P.h : p.h + sud(Math.atan2(J.k.pos.x - p.x, J.k.pos.z - p.z) - p.h) * Math.min(1, dt * 6); if (D / Math.max(dt, .001) > .35 && J.st === 'jalan') { p.o.main('jalan', .25, .9); } else p.o.main('diam', .3); }
giring.selesai = () => { const J = kini; kini = null; if (!J) return; clearTimeout(J.batas); J.sel = true; J.p.skrip = null; J.p.o.mod = J.mod; J.p.o.lepasAtas(.1); P.digiring = false; P.acara = null; P.poseAcara = null; if (!P.mobil) { P.o.k_ = null; P.o.kursi = 0; P.o.skala = 1; P.o.miring = null; } /* sudah di mobil lain: posenya jangan dikosongkan */ if (J.k.titipan) J.k.buang(); };
