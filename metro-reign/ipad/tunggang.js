// Menunggang kuda dan sapi, serta mengelus hewan kecil. Pemain tetap dalam mode jalan kaki: pengendali geraknya sama, hanya laju, putaran, pose, dan kameranya yang berbeda,
// jadi misi, polisi, dan simpanan tidak perlu tahu apa-apa tentang kuda.
import * as THREE from 'three';
import { P, PT, kam, poseKaki, geserBadan, pakai } from './pemain.js';
import { Hw, sadel } from './hewan.js';
import { poseKendara } from './lalu.js';
import { poseBidik } from './laga.js';
import { lantai, sinar } from './fisika.js';
import { GRUP } from './kendaraan.js';
import { TB } from './rig.js';
const sud = x => Math.atan2(Math.sin(x), Math.cos(x)), halus = u => u * u * (3 - 2 * u), jepit = (x, a, b) => Math.max(a, Math.min(b, x));
const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e1 = new THREE.Euler(), q0 = new THREE.Quaternion(), YY = new THREE.Vector3(0, 1, 0);
// laju: langkah pelan, derap ringan, lari penuh (m/dtk); pt: putaran paling cepat (rad/dtk); lp: kuat lompat
export const LAJU = { kuda: { l: [1.7, 5.2, 11.5], pt: 2.5, lp: 6.3, nama: 'kuda' }, sapi: { l: [1.3, 3, 6], pt: 1.7, lp: 4.2, nama: 'sapi' } }, NAMA = { anjing: 'anjing', kambing: 'kambing', domba: 'domba', ayam: 'ayam', bebek: 'bebek', sapi: 'sapi', kuda: 'kuda' };
export const Tg = { h: null };
const pijak = { motor: true, jenis: 'kuda', S: {}, D: { kursi: [[0, 1.5, 0]], setang: [1.55, .6, .11], kaki: [.37, .70, .2] }, q: new THREE.Quaternion(), pos: new THREE.Vector3(), laju: 9, sudut: 0, miring: 0, hentak: null };
let naikT = 0; const LAMA = .62, p0 = new THREE.Vector3(); let h0 = 0;
export const dekat = () => { let r = null, m = 9; if (P.mode !== 'kaki' || P.mobil || P.mati || P.dalam || P.kuda) return null; for (const h of Hw.L) { if (h.mati || h.st === 'lari' || h.st === 'lempar') continue; const d = Math.hypot(h.x - P.pos.x, h.z - P.pos.z) - h.J.r; if (d < (LAJU[h.j] ? 1.5 : 1.05) && d < m && Math.abs(h.y - P.pos.y) < 1.2) { m = d; r = h; } } return r; };
export const ajak = () => { if (P.kuda) return 'Turun dari ' + NAMA[P.kuda.j]; if (elus) return null; const h = dekat(); return h ? (LAJU[h.j] ? 'Tunggangi ' : 'Elus ') + NAMA[h.j] : null; };
// dipanggil tombol aksi; k: kendaraan terdekat, menang kalau lebih dekat
export function aksi(k) { if (P.kuda) { turun(); return true; } const h = dekat(); if (!h || elus || k && k.pos.distanceTo(P.pos) - k.D.W / 2 < Math.hypot(h.x - P.pos.x, h.z - P.pos.z) - h.J.r) return false; if (LAJU[h.j]) naik(h); else mengelus(h); return true; }
export function naik(h) {
  if (P.mode !== 'kaki' || P.kuda || h.mati) return; P.serah = false; P.rendah = false; P.tr.lepas(); P.lakon?.selesai?.(); P.lakon = null; h.tuan = null; h.st = 'tunggang'; h.v = 0; P.kuda = Tg.h = h; p0.copy(P.o.pos); h0 = P.h; naikT = LAMA; const o = P.o;
  P.pos.set(h.x, h.y, h.z); P.h = h.h; P.v.set(0, 0, 0); P.vy = 0; P.oto = null; P.wh = 0; geserBadan(); o.k_ = pijak; o.kursi = 0; o.miring = new THREE.Quaternion().setFromAxisAngle(YY, h0); o.lepasAtas(.1); o.main('duduk', .38); o.mod = poseKuda; h.suara(); P.bunyi('kain', P.pos); kam.diam = 0; selaras(0);
}
// melepaskan pemain dari punggungnya tanpa memindahkannya: dipakai saat jatuh, pindah tempat, masuk air, atau naik kereta
export function lepas() { const h = P.kuda; if (!h) return; P.kuda = Tg.h = null; naikT = 0; const o = P.o; if (o.k_ === pijak) { o.k_ = null; o.skala = 1; o.mod = poseKaki; o.miring = null; } if (!h.mati && h.st === 'tunggang') { h.st = 'diam'; h.t = 0; h.lm = 6; } h.v = Math.min(h.v, 2); h.kw = [h.j, 1, h.x, h.z, 7]; h.jinak = 40; }
export function turun() {
  const h = P.kuda; if (!h) return; const o = P.o, dr = o.pos.clone().setY(o.pos.y + .2), C = Math.cos(h.h), S = Math.sin(h.h), R = h.J.r + .5; let t = null;
  for (const [s, z] of [[1, 0], [-1, 0], [1, -.8], [-1, -.8], [0, -1.9]]) { b.set(C * s * R + S * z, 0, -S * s * R + C * z); const l = b.length(); a.set(h.x, h.y + .9, h.z); const y = lantai(h.x + b.x, h.z + b.z, h.y + .6); if (Math.abs(y - h.y) > .9 || sinar(a, c.copy(b).divideScalar(l), l + .3, GRUP.statis | GRUP.mobil)) continue; t = [h.x + b.x, y, h.z + b.z]; break; }
  lepas(); if (t) P.pos.set(...t); P.v.set(0, 0, 0); P.vy = 0; P.tanah = true; geserBadan(); P.h = h.h; P.loncat = { a: dr, t: 0, D: .5 }; o.main('lompat2', .08, 1.2);
}
// letak dan kemiringan pelana mengikuti gerak punggung hewannya
function selaras(dt) { const h = P.kuda; h.x = P.pos.x; h.y = P.pos.y; h.z = P.pos.z; h.h = P.h; const [y, z, pt] = sadel(h), D = pijak.D, K = h.j === 'kuda'; D.kursi[0][1] = y; D.kursi[0][2] = z; D.setang[0] = y + (K ? .10 : .02); D.setang[1] = z + (K ? .56 : .52); D.kaki[0] = (h.J.r > .58 ? .47 : .42) * h.sk; D.kaki[1] = y - .84; D.kaki[2] = z + .16; pijak.pos.copy(P.pos); pijak.q.setFromEuler(e1.set(h.pitch + pt, h.h, 0, 'YXZ')); if (naikT > 0) naikT = Math.max(0, naikT - dt); }
function poseKuda(o, dt) {
  poseKendara(o); const B = o.bidik, D = pijak.D, K = D.kursi[0], r = 1 / .98; // paha memeluk perut kudanya, lutut ke luar
  for (const s of [1, -1]) { const N = s > 0 ? 'L' : 'R'; a.set(s * D.kaki[0] * r, (D.kaki[1] + .08 - K[1] + .603) * r, (D.kaki[2] - K[2]) * r); o.ik(TB[N + ' Thigh'], TB[N + ' Calf'], TB[N + ' Foot'], a, b.set(s * 1.5, .5, .75).normalize()); o.fk(TB[N + ' Foot']); } if (naikT > 0) { const u = halus(1 - naikT / LAMA); a.lerpVectors(p0, o.pos, u); a.y += .55 * Math.sin(Math.PI * u) * (1 - u * .4); o.pos.copy(a); q0.setFromAxisAngle(YY, h0); o.miring.copy(q0.slerp(pijak.q, u)); o.skala = 1; }
  o.arah = P.h; if (B.w > .02) poseBidik(o, dt);
}
// dipanggil tiap langkah sesudah badan pemain bergerak. Hasil: true selama masih di punggungnya
export function update(dt) {
  elusLangkah(dt); const h = P.kuda; if (!h) return false; if (h.mati) { lepas(); P.jatuhkan(P.v.x * .7 + Math.cos(P.h), 1.2, P.v.z * .7 - Math.sin(P.h), 4); return false; }
  if (P.mode !== 'kaki' || P.mobil || P.mati || P.dalam || P.digiring || P.serah || P.o.k_ !== pijak) { lepas(); return false; } if (!Hw.L.includes(h)) Hw.L.push(h); h.v = P.v2; P.o.main('duduk', .2); selaras(dt); return true;
}
// hidung hewan tidak menembus dinding: mundur kalau terlalu dekat
export function tahan(dt) { const h = P.kuda, S = Math.sin(P.h), C = Math.cos(P.h), pj = (h.j === 'kuda' ? 1.5 : 1.62) * h.sk; a.set(P.pos.x, P.pos.y + .95, P.pos.z); const s = sinar(a, b.set(S, 0, C), pj + P.v2 * dt + .1, GRUP.statis | GRUP.mobil); if (!s || Math.abs(s.normal.y) > .6) return 0; const k = P.v.x * S + P.v.z * C; if (k > 0) { P.v.x -= S * k; P.v.z -= C * k; } return Math.min(pj - s.timeOfImpact, dt * 3); }
// ---------- mengelus
let elus = null; export const mengelusKini = () => !!elus;
function mengelus(h) { elus = { h, t: 0 }; P.v.set(0, 0, 0); if (P.senjata !== 'tangan') pakai('tangan'); P.rendah = h.j === 'anjing' || h.J.r < .2; h.st = 'dielus'; h.t = 0; h.lm = 3; h.jinak = 60; }
function elusLangkah(dt) { const E = elus; if (!E) return; const h = E.h; E.t += dt; if (E.t > 2.4 || h.mati || h.st !== 'dielus' || P.mode !== 'kaki' || P.mobil || P.mati || P.v2 > .9 && E.t > .4) { elus = null; P.rendah = false; if (h.st === 'dielus') { h.t = 0; if (h.j === 'anjing') { h.st = 'ikut'; h.lm = 75; } else { h.st = 'diam'; h.lm = 4; } } return; } P.h += sud(Math.atan2(h.x - P.pos.x, h.z - P.pos.z) - P.h) * Math.min(1, dt * 8); if (E.t < .5) { /* merapat selangkah */ const SH = Math.sin(h.h), CH = Math.cos(h.h), m0 = h.J.r * 1.2, u = jepit((P.pos.x - h.x) * SH + (P.pos.z - h.z) * CH, -m0, m0), dx = h.x + SH * u - P.pos.x, dz = h.z + CH * u - P.pos.z, l = Math.hypot(dx, dz), m = Math.min(l - h.J.r - .24, dt * 1.6); if (m > 0) { P.pos.x += dx / l * m; P.pos.z += dz / l * m; geserBadan(); } } if (E.t > .7 && !E.s) { E.s = true; h.suara(); } }
// tangan kanan terulur ke punggung hewannya; dipanggil dari pose jalan kaki
export function poseElus(o) { const E = elus; if (!E) return; const h = E.h, w = halus(jepit(Math.min(E.t / .4, (2.4 - E.t) / .35), 0, 1)), C = Math.cos(o.arah), S = Math.sin(o.arah), g = Math.sin(E.t * 5.5) * .07, t = h.J.tg * h.sk; const SH = Math.sin(h.h), CH = Math.cos(h.h), m0 = h.J.r * 1.2, u = jepit((o.pos.x - h.x) * SH + (o.pos.z - h.z) * CH, -m0, m0) * .8 + g, x = h.x + SH * u - o.pos.x, z = h.z + CH * u - o.pos.z; if (t < .95) { const bk = (P.rendah ? .25 : jepit((1.05 - t) * 1.6, 0, .75)) * w; o.putar(TB.Spine, 1, 0, 0, bk * 1.0); o.putar(TB.Spine1, 1, 0, 0, bk * .8); o.fk(TB.Spine); } c.set(x * C - z * S, h.y + t + .03 - o.pos.y, x * S + z * C); const l = Math.hypot(c.x, c.z), m = h.J.r * .75; if (l > m) { c.x *= (l - m) / l; c.z *= (l - m) / l; } a.fromArray(o.X, TB['R Hand'] * 3).lerp(c, w); o.ik(TB['R UpperArm'], TB['R Forearm'], TB['R Hand'], a, b.set(-.7, -.5, -.3)); o.fk(TB['R UpperArm']); }
