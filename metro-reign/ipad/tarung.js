// Perkelahian jarak dekat: jurus, tangkisan, elakan, reaksi terpukul, dan otak lawan. Dipakai pemain, warga, geng, dan polisi.
import * as THREE from 'three';
import { TB } from './rig.js';
import { sinar, lantai } from './fisika.js';
import { GRUP } from './kendaraan.js';
import * as E from './efek.js';
const rnd = Math.random, sud = x => Math.atan2(Math.sin(x), Math.cos(x)), jepit = (x, a, b) => Math.max(a, Math.min(b, x)), V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), d = V();
// k klip, v laju, t saat mengenai (detik klip), p boleh disambung, h habis, dmg luka, r jarak kena, maju langkah terjauh, dorong, berat (0 ringan, 1 berat, 2 menjatuhkan), tg bagian yang kena (2 kepala, 1 badan)
export const JURUS = {
  jab: { k: 'jab', v: 1.45, t: .25, p: .34, h: .60, dmg: 8, r: .82, maju: 1.5, dorong: .3, berat: 0, tg: 2 }, lurus: { k: 'lurus', v: 1.4, t: .25, p: .36, h: .62, dmg: 10, r: 1.0, maju: 1.5, dorong: .4, berat: 0, tg: 2 }, silang: { k: 'silang', v: 1.3, t: .19, p: .32, h: .62, dmg: 12, r: .84, maju: 1.4, dorong: .5, berat: 0, tg: 1 },
  kait: { k: 'kait', v: 1.15, t: .19, p: .52, h: .82, ty: 1.2, dmg: 18, r: .84, maju: 1.4, dorong: 1.2, berat: 1, tg: 2 }, tdepan: { k: 'tdepan', v: 1.3, t: .31, p: .52, h: .80, dmg: 15, r: .98, maju: 1.7, dorong: 1.7, berat: 1, tg: 1 }, tsamping: { k: 'tsamping', v: 1.3, t: .32, p: .54, h: .82, dmg: 17, r: 1.0, maju: 1.7, dorong: 1.9, berat: 1, tg: 1 },
  tputar: { k: 'tputar', v: 1.25, t: .34, p: .58, h: .86, dmg: 22, r: 1.18, maju: 1.7, dorong: 1.6, berat: 2, tg: 2, sapu: 1 }, tbalik: { k: 'tbalik', v: 1.25, t: .52, p: .85, h: 1.2, dmg: 28, r: 1.22, maju: 2.0, dorong: 2.4, berat: 2, tg: 2, sapu: 1 }, ayun1: { k: 'kait', v: 1.3, t: .19, ty: 1.2, p: .52, h: .80, dmg: 14, r: 1.5, maju: 1.3, dorong: 1.6, berat: 1, tg: 2 }, ayun2: { k: 'palu', v: 1.35, t: .24, p: .46, h: .74, dmg: 12, r: 1.35, maju: 1.4, dorong: .8, berat: 0, tg: 2 }, ayun3: { k: 'golf', v: 2.1, t: 1.18, p: 1.5, h: 1.9, dmg: 24, r: 1.6, maju: 1.6, dorong: 2.6, berat: 2, tg: 2, sapu: 1 },
  // tinju: pukulan berat lurus dan sodokan ke dagu
  berat: { k: 'lurus', v: 1.0, t: .25, p: .5, h: .78, dmg: 17, r: 1.05, maju: 1.6, dorong: 1.3, berat: 1, tg: 2 }, atas: { k: 'kait', v: 1.0, t: .19, ty: 1.2, p: .54, h: .86, dmg: 20, r: .84, maju: 1.3, dorong: 1.0, berat: 1, tg: 2 },
  dobrak: { k: 'dobrak', v: 1.45, t: .40, p: .75, h: 1.0, dmg: 18, r: 1.0, maju: 2.6, dorong: 2.6, berat: 2, tg: 1 },
};
// rangkaian pemain: tekan cepat berturut-turut; tendangan lewat tombol tendang
export const RANGKAI = { pukul: ['jab', 'lurus', 'silang', 'kait'], tendang: ['tdepan', 'tsamping', 'tputar', 'tbalik'] };
// ragam reaksi terpukul: [klip, laju, mulai (detik), lama]. Kepala: tersentak ke belakang atau berputar; badan: membungkuk; belakang: terhuyung ke depan
const KENA = { kepala: [['kena2', 1.35, 0, .33], ['kena1', 1.3, 0, .32], ['elakb', 1.5, .05, .34], ['mati1', 1.7, .05, .36]], kepalaB: [['kena2', .85, 0, .52], ['mati1', 1.25, 0, .62], ['mati4', 1.1, 0, .5], ['mati3', 1.0, 0, .3]], badan: [['kena1', 1.35, 0, .32], ['capek', 1.2, .1, .42], ['kena1', .95, .05, .36]], badanB: [['capek', 1.0, 0, .66], ['kena1', .75, 0, .5], ['mati2', 1.1, 0, .34]], belakang: [['mati2', 1.1, 0, .32], ['kena2', 1.1, 0, .4], ['elakr', 1.3, .05, .4]] };
export const petarungAktif = new Set(); // semua yang sedang punya tubuh tarung
let bunyi = () => { }, sasaran = () => []; export const pasangTarung = (f, s) => { bunyi = f; sasaran = s; };
// lama membeku saat kena: ringan, berat, menjatuhkan. Hanya kalau pemain ikut, supaya perkelahian warga tetap ringan
const LAMA_ = [.07, .12, .15], beratH = (p, q) => !!(p?.pemain || q?.pemain), tahanB = t => { const B = t.B || t.boneka?.(); if (B) B.tahan = .17; };
export class Tarung {
  constructor(t) { this.t = t; this.st = 'bebas'; this.j = null; this.tw = 0; this.antre = null; this.lw = null; this.tg = 0; this.wt = 0; this.stun = 0; this.kebal = 0; this.hen = 0; this.lx = 0; this.lz = 0; this.id = 0; this.kombo = 0; this.kt = 9; this.dx = 0; this.dz = 0; this.dt = 0; this.beruntun = 0; }
  get sibuk() { return this.st !== 'bebas'; } get bertahan() { return this.tg > .1 && this.st === 'bebas'; }
  // mulai satu jurus ke arah lawan (boleh tanpa lawan)
  serang(n, lw) {
    const J = JURUS[n], t = this.t; this.st = 'serang'; this.j = J; this.nj = n; this.tw = 0; this.sudah = false; this.antre = null; this.id++; this.lw = lw || null; this.tg = 0; t.o.lepasAtas(.08); t.o.aksi(J.k, .09, J.v); const tk = J.t / J.v; this.lx = this.lz = 0;
    if (lw) { const dx = lw.x - t.x, dz = lw.z - t.z, D = Math.hypot(dx, dz) || .01, m = jepit(D - J.r, -.3, J.maju); this.ha = Math.atan2(dx, dz); this.lx = dx / D * m / tk; this.lz = dz / D * m / tk; } else { this.ha = t.h; this.lx = Math.sin(t.h) * .35 / tk; this.lz = Math.cos(t.h) * .35 / tk; } bunyi('ayun', t.o.pos);
  }
  // tangkisan ditahan; awal tangkisan (0,22 detik) bisa membalas
  tahan(on) { if (on) { if (this.tg <= 0) this.tg = .11; } else this.tg = 0; }
  elak(ar) { const t = this.t, o = t.o, [k, m, w, v] = { b: ['elakb', 1.5, .52, 1.35], l: ['elakl', 1.5, .5, 1.4], r: ['elakr', 1.5, .5, 1.4], g: ['guling', 3.9, .88, 1.4] }[ar[0]] || ['elakb', 1.4, .5, 1.3]; const h = ar[1] ?? t.h + { b: Math.PI, l: Math.PI / 2, r: -Math.PI / 2, g: 0 }[ar[0]]; this.st = 'elak'; this.tw = 0; this.ak = w; this.j = null; this.antre = null; this.tg = 0; o.lepasAtas(.08); o.aksi(k, .08, v); if (ar[0] === 'g') this.ha = h; else this.ha = t.h; this.lx = Math.sin(h) * m / w; this.lz = Math.cos(h) * m / w; this.kebal = ar[0] === 'g' ? w * .72 : w * .62; bunyi('ayun', o.pos); }
  // terpukul. arah: dari pemukul ke korban. Hasil: 'tangkis' | 'balas' | 'elak' | 'kena' | 'jatuh'
  terima(J, ar, dari, dmg) {
    const t = this.t, o = t.o; if (this.kebal > 0) return 'elak'; const hd = Math.atan2(-ar.x, -ar.z), depan = Math.abs(sud(hd - t.h)) < 1.25;
    if (this.bertahan && depan) { const pas = this.tg < .33; this.dorongan(ar, J.dorong * .35, .2); bunyi('tangkis', o.pos); this.hentik(beratH(t, dari) ? .07 : .05); E.peluh(t.x - ar.x * .28, t.y + 1.35, t.z - ar.z * .28, 5, 2.2, ar.x * .3, ar.z * .3, t.y); this.sg = .22; if (pas) return 'balas'; t.terluka?.(dmg * (J.berat > 1 ? .4 : .16), ar, dari); return 'tangkis'; }
    this.beruntun = this.kt < 1.2 ? this.beruntun + 1 : 1; this.kt = 0; const B = J.berat, jatuh = B > 1 && rnd() < .62 || B === 1 && (this.beruntun > 3 || rnd() < .1); const ht = beratH(t, dari) ? LAMA_[B] : .06; this.hentik(ht); const mati = t.terluka?.(dmg, ar, dari); if (mati) { if (beratH(t, dari)) tahanB(t); return 'jatuh'; } if (jatuh && t.jatuh) { this.lepas(); t.jatuh(ar.x * (1.0 + J.dorong * .45), .45 + B * .25, ar.z * (1.0 + J.dorong * .45)); if (beratH(t, dari)) tahanB(t); return 'jatuh'; }
    this.st = 'kena'; this.tw = 0; this.j = null; this.antre = null; if (depan) t.h = hd; o.lepasAtas(.06); let R = (J.tg > 1 ? B ? KENA.kepalaB : KENA.kepala : B ? KENA.badanB : KENA.badan); if (!depan) R = KENA.belakang; let i = rnd() * R.length | 0; if (R[i] === this.kr) i = (i + 1) % R.length; this.kr = R[i]; const [kk, kv, km, ka] = R[i]; this.ak = ka; o.aksi(kk, .05, kv, km + (ht > .06 ? .05 : 0), false); if (this.hen > 0) { /* korban ikut membeku pada pose terpukul; dulu langsung bergerak lagi karena klip baru menghapus jedanya */ this.lj = kv; o.laju = 0; } const cx = Math.cos(t.h), sx = Math.sin(t.h); o.sentak(ar.x * cx - ar.z * sx, ar.x * sx + ar.z * cx, .22 + B * .25); this.dorongan(ar, J.dorong, .22); return 'kena';
  }
  // tersentak karena peluru: goyah sebentar, lalu lanjut
  terhuyung(ar, n = 15) { const R = n > 30 ? KENA.badanB : KENA.badan, [kk, kv, km, ka] = R[rnd() * R.length | 0]; this.st = 'kena'; this.tw = 0; this.ak = ka * .9; this.j = null; this.antre = null; this.t.o.lepasAtas(.06); this.t.o.aksi(kk, .07, kv, km, false); this.dorongan(ar, .25 + n * .008, .25); }
  dorongan(ar, m, w) { this.dx = ar.x * m / w; this.dz = ar.z * m / w; this.dt = w; }
  pusing(w = 1.1) { this.st = 'pusing'; this.tw = 0; this.ak = w; this.antre = null; this.t.o.lepasAtas(.1); this.t.o.main('pusing', .15, 1.2); }
  hentik(w) { if (this.hen <= 0) this.lj = this.t.o.laju; this.hen = w; this.t.o.laju = 0; }
  lepas() { if (this.hen > 0) this.t.o.laju = this.lj; this.hen = 0; this.st = 'bebas'; this.j = null; this.antre = null; this.tg = 0; this.dt = 0; }
  // kembalikan pergeseran badan pada langkah ini [dx,dz]; true di this.pegang bila gerak tubuh dikuasai jurus
  update(dt) {
    const t = this.t, o = t.o; this.kt += dt; this.kebal = Math.max(0, this.kebal - dt); if (this.tg > 0) this.tg += dt; this.wt += ((this.bertahan || this.sg > 0 ? 1 : 0) - this.wt) * Math.min(1, dt * 16); if (this.sg > 0) this.sg -= dt; let mx = 0, mz = 0; if (this.hen > 0) { this.hen -= dt; if (this.hen <= 0) o.laju = this.lj; else return [0, 0]; } if (this.dt > 0) { this.dt -= dt; const k = Math.min(1, this.dt * 9); mx += this.dx * dt * k * 1.6; mz += this.dz * dt * k * 1.6; }
    if (this.st === 'bebas') return [mx, mz]; this.tw += dt;
    if (this.st === 'serang') {
      const J = this.j, w = this.tw * J.v; t.h += sud(this.ha - t.h) * Math.min(1, dt * 16); if (w < J.t) { mx += this.lx * dt; mz += this.lz * dt; } if (!this.sudah && w >= J.t) { this.sudah = true; this.mengenai(); } if (this.antre && w >= J.p) { const [n, lw] = this.antre; this.serang(n, lw); } else if (w >= J.h) this.st = 'bebas';
    } else if (this.st === 'elak') { t.h += sud(this.ha - t.h) * Math.min(1, dt * 14); const u = this.tw / this.ak, k = u < .75 ? 1.12 : .6; mx += this.lx * dt * k; mz += this.lz * dt * k; if (u >= 1) this.st = 'bebas'; } else if (this.tw >= this.ak) this.st = 'bebas';
    return [mx, mz];
  }
  mengenai() {
    const t = this.t, J = this.j, S = Math.sin(this.ha), C = Math.cos(this.ha); let r = []; for (const q of sasaran(t)) { if (q === t || q.mati || q.tumbang) continue; const dx = q.x - t.x, dz = q.z - t.z, D = Math.hypot(dx, dz); if (D > J.r + .5 || Math.abs(q.y - t.y) > 1.1) continue; const f = (dx * S + dz * C) / (D + .001); if (f < (J.sapu ? -.1 : .45) && D > .45) continue; r.push([D - (q === this.lw ? 1 : 0), q, dx / (D + .001), dz / (D + .001)]); } if (!r.length) return; r.sort((x, y) => x[0] - y[0]); if (!J.sapu) r.length = 1;
    for (const [, q, dx, dz] of r) { const ar = { x: dx, y: 0, z: dz }, h = q.dipukul ? q.dipukul(J, ar, t, J.dmg * (t.kuat || 1) * (t.alatKuat || 1)) : 'kena'; if (h === 'elak') continue; if (h === 'balas') { this.lepas(); this.pusing(1.0); q.saatBalas?.(t); continue; } if (h !== 'tangkis') { bunyi(J.berat ? 'tendang' : 'pukul', q.o?.pos || t.o.pos); E.debu(q.x - dx * .22, q.y + (J.ty || (J.tg > 1 ? 1.5 : 1.15)), q.z - dz * .22, 2, .8, .28); E.peluh(q.x - dx * .2, q.y + (J.ty || (J.tg > 1 ? 1.55 : 1.2)), q.z - dz * .2, J.berat ? 16 : 7, J.berat ? 4.2 : 2.8, dx * .8, dz * .8, q.y); if (h === 'jatuh') bunyi('hantamb', q.o?.pos || t.o.pos); } const pk = beratH(t, q); this.hentik(!pk ? J.berat ? .075 : .05 : h === 'jatuh' ? .2 : LAMA_[J.berat]); t.saatKena?.(q, J, h); }
  }
}
// ---------- pose tangan menangkis (dipasang di atas gerakan apa pun)
const kn = V(), kr = V();
export function poseTangkis(o, T) { const w = T.wt; if (w < .03) return; const K = d.fromArray(o.X, TB.Neck * 3), g = T.sg > 0 ? .05 : 0; for (const z of [1, -1]) { const N = z > 0 ? 'L' : 'R'; kn.set(K.x + z * .085, K.y + .075 + (z > 0 ? .03 : 0), K.z + .23 - g); kr.fromArray(o.X, TB[N + ' Hand'] * 3).lerp(kn, w); o.ik(TB[N + ' UpperArm'], TB[N + ' Forearm'], TB[N + ' Hand'], kr, c.set(z * .55, -.8, .15)); } o.putar(TB.Head, 1, 0, 0, .18 * w); o.fk(TB.Head); }
// ---------- melangkah untuk orang tanpa kendali fisika: menghindari tembok, mengikuti lantai, memilih gerakan kaki
const P_ = performance, jepit_ = (x, l) => Math.max(-l, Math.min(l, x));
export function geserN(m, dx, dz) { const L = Math.hypot(dx, dz); if (L < 1e-5) return; a.set(m.x, m.y + .7, m.z); b.set(dx / L, 0, dz / L); const h = sinar(a, b, L + .32, GRUP.statis | GRUP.mobil); if (h && Math.abs(h.normal.y) < .6) { const s = Math.max(0, h.timeOfImpact - .32), n = h.normal, k = dx * n.x + dz * n.z; m.x += b.x * Math.min(L, s) + (dx - n.x * k) * .6; m.z += b.z * Math.min(L, s) + (dz - n.z * k) * .6; m.mentok = .3; } else { m.x += dx; m.z += dz; } }
export function tapak(m, dt, cepat) { m.yt = (m.yt || 0) - dt; if (m.yt <= 0) { m.yt = cepat ? .08 : .25; const g = lantai(m.x, m.z, m.y + .5); if (g > m.y - 5) m.yg = g; } m.y += ((m.yg ?? m.y) - m.y) * Math.min(1, dt * 13); }
// berjalan ke arah tuju sambil menghadap hd; siap = kuda-kuda di tubuh atas
export function melangkah(m, dt, v, tuju, hd, siap, wanita) {
  const o = m.o; if (v > .05) { m.ck = (m.ck || 0) - dt; if (m.ck <= 0) { m.ck = .14; a.set(m.x, m.y + .7, m.z); b.set(Math.sin(tuju), 0, Math.cos(tuju)); const h = sinar(a, b, .85 + v * .22, GRUP.statis | GRUP.mobil); if (h && Math.abs(h.normal.y) < .6) { m.bl = m.bl || (rnd() < .5 ? 1 : -1); m.tb = .55; m.mc = (m.mc || 0) + 1; if (m.mc > 6) { m.bl *= -1; m.mc = 0; } } } if (m.tb > 0) { m.tb -= dt; m.bl ||= rnd() < .5 ? 1 : -1; tuju += m.bl * 1.25; if (v > 2.4) hd = tuju; } else m.bl = 0; }
  m.h += jepit_(sud(hd - m.h) * Math.min(1, dt * 9), dt * 7); { /* mempercepat dan mengerem, tidak langsung penuh */ const t = P_.now(), b = t - (m.tl || 0) > 400; m.tl = t; m.va = b ? Math.min(v, m.va || 0) : m.va; m.va = (m.va || 0) + jepit_(v - (m.va || 0), dt * (v > (m.va || 0) ? 11 : 15)); v = m.va; } m.vx = Math.sin(tuju) * v; m.vz = Math.cos(tuju) * v; geserN(m, m.vx * dt, m.vz * dt); tapak(m, dt, v > 0); const s = m.o.skala, r = sud(tuju - m.h), ar = Math.abs(r);
  if (v > 2.4) o.langkah(v, .2); else if (v > .15) { if (ar > 2.2) o.main('mundur', .2, v / .97 / s); else if (ar > .8) o.main(r > 0 ? 'samping1' : 'samping2', .2, v / 1.15 / s); else o.langkah(v); } else if (siap) o.main('siaga', .22); else o.main(wanita ? 'wdiam' : 'diam', .3);
  if (siap && v > .15 && v < 4) o.atas('siaga', { lama: .2 }); else if (o.ka === 'siaga') o.lepasAtas(.25);
}
// ---------- otak: mendekat, mengitari, menyerang bergantian, menangkis, mengelak
const GIL = new Map(); const pesertaGiliran = L => { let s = GIL.get(L); s || GIL.set(L, s = new Set()); for (const m of s) if (m.mati || m.tumbang || m.ot?.L !== L || (m.ot.tk || 0) <= 0) s.delete(m); return s; };
export function otakTarung(dt, m, L, jago = .4, maks = 2) { // m: tubuh ini, L: lawan. Hasil: jarak ke lawan
  const T = m.tr, O = m.ot ||= { cd: .3 + rnd() * .8, g: 0, gd: 1 }; O.L = L; O.cd -= dt; O.tk = (O.tk || 0) - dt; const dx = L.x - m.x, dz = L.z - m.z, D = Math.hypot(dx, dz), hT = Math.atan2(dx, dz), LT = L.tr;
  const [sx, sz] = T.update(dt); if (sx || sz) geserN(m, sx, sz); if (T.sibuk) { tapak(m, dt, true); return D; }
  if (T.tg > 0) { O.tt -= dt; if (O.tt <= 0) T.tahan(false); melangkah(m, dt, 0, hT, hT, true, m.o.wanita); return D; }
  // jawab serangan yang sedang datang
  if (LT && LT.st === 'serang' && !LT.sudah && D < 2.5 && O.id !== LT.id && (LT.lw === m || D < 1.6)) { O.id = LT.id; const p = .10 + jago * .55 + (T.beruntun > 2 && T.kt < 1 ? .3 : 0); if (rnd() < p) { if (rnd() < .62) { T.tahan(true); T.tg = .11 + rnd() * .2; O.tt = .45 + rnd() * .35; return D; } T.elak([['b', 'l', 'r'][rnd() * 3 | 0]]); O.cd = Math.min(O.cd, .15); return D; } }
  const S = pesertaGiliran(L); if (O.tk <= 0 && O.cd <= .3 && D < 5 && S.size < maks) { S.add(m); O.tk = 2.6; } const giliran = S.has(m); if (LT?.st === 'pusing' && D < 2.6) O.cd = Math.min(O.cd, 0);
  if (giliran && O.cd <= 0) { if (D < 2.15 && Math.abs(L.y - m.y) < 1) { O.k = (O.k || 0) + 1; const n = m.tinju ? (jago > .55 ? ['jab', 'lurus', 'silang', 'kait', 'berat', 'atas', 'jab'] : jago > .3 ? ['jab', 'lurus', 'silang', 'kait', 'jab'] : ['jab', 'lurus', 'lurus', 'silang']) : jago > .55 ? ['jab', 'lurus', 'tsamping', 'silang', 'kait', 'tputar', 'tdepan', 'tbalik'] : jago > .3 ? ['jab', 'lurus', 'silang', 'kait', 'tdepan'] : ['jab', 'lurus', 'lurus', 'tdepan'], j = O.k === 1 ? (rnd() < .7 ? 'jab' : n[rnd() * n.length | 0]) : n[rnd() * n.length | 0]; T.serang(j, L); if (O.k < 1 + jago * 3.2 && rnd() < .35 + jago * .5) O.cd = .02; else { O.k = 0; O.cd = (.55 + rnd() * 1.3) / (.55 + jago); O.tk = 0; S.delete(m); } return D; } melangkah(m, dt, D > 4.5 ? m.lari || 4.4 : 2.9, hT, hT, true, m.o.wanita); return D; }
  // menunggu: jaga jarak dan mengitari
  O.g -= dt; if (O.g <= 0) { O.g = .8 + rnd() * 1.6; O.gd = rnd() < .28 ? 0 : rnd() < .5 ? 1 : -1; O.j = 2.0 + rnd() * .9 + (giliran ? 0 : .5); } const e = D - (O.j || 2.3); if (e > 2.2) melangkah(m, dt, m.lari || 4.4, hT, hT, true, m.o.wanita); else if (e > .5) melangkah(m, dt, 1.7, hT, hT, true, m.o.wanita); else if (e < -.45) melangkah(m, dt, 1.2, hT + Math.PI, hT, true, m.o.wanita); else melangkah(m, dt, O.gd ? 1.0 : 0, hT + O.gd * 1.57, hT, true, m.o.wanita); return D;
}
