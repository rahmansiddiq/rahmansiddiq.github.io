// Kereta Vyom: rel layang melingkar, delapan rangkaian, naik turun di stasiun, lift, dan mode masinis.
import * as THREE from 'three';
import { tempelan } from './kendaraan.js';
import { W, RP, sinar } from './fisika.js';
import { GRUP, grup } from './kendaraan.js';
import { P, kam, pindah, naikKereta, turunKereta, dekatkan, aturKamera } from './pemain.js';
import { K } from './kendali.js';
import { KUAL } from './inti.js';
import { Orang } from './rig.js';
import { poseKendara, modelWarga } from './lalu.js';
import * as UI from './antarmuka.js';
import * as Sr from './suara.js';
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), d = V(), q = new THREE.Quaternion(), YY = V().set(0, 1, 0), S1 = V().set(1, 1, 1), jepit = (x, l, h) => Math.max(l, Math.min(h, x)), sud = x => Math.atan2(Math.sin(x), Math.cos(x)), rnd = Math.random;
let G, N, L, ds, X, Z, H, LM, YR; export let ST = []; export const rangkaian = []; const VM = 20, AK = 1.15, RM = 1.3, OG = [18.8, 0, -18.8], PINTU = [-5.6, 0, 5.6], RELU = 1.95;
const mod = s => ((s % L) + L) % L, maju_ = (s, t, ar) => mod((t - s) * ar); // jarak dari s ke t searah ar
function titik(s, u, o) { s = mod(s); const f = s / ds, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f), h = H[i] + sud(H[j] - H[i]) * t; o.set(X[i] + (X[j] - X[i]) * t + Math.cos(h) * u, YR, Z[i] + (Z[j] - Z[i]) * t - Math.sin(h) * u); return h; }
class Rangkaian {
  constructor(ar, s) { this.ar = ar; this.s = s; this.v = 12; this.st = 'jalan'; this.t = 0; this.buka = 0; this.g = OG.map((o, i) => ({ o, M: new THREE.Matrix4(), q: new THREE.Quaternion(), p: V(), sp: i === 2 ? 1 : -1, bl: i === 2 })); this.pilih(); this.susun(); this.c = [1, 0, 0, 0]; }
  pilih(sesudah = 1) { let m = 1e9; for (let i = 0; i < ST.length; i++) { const e = maju_(this.s, ST[i].s, this.ar); if (e > sesudah && e < m) { m = e; this.ke = i; } } }
  get sisa() { const e = maju_(this.s, ST[this.ke].s, this.ar); return e > L - 60 ? e - L : e; }
  susun() { const u = -RELU * this.ar; for (const g of this.g) { const s = this.s + this.ar * g.o; titik(s + this.ar * 6.3, u, a); titik(s - this.ar * 6.3, u, b); g.p.addVectors(a, b).multiplyScalar(.5); g.h = Math.atan2(a.x - b.x, a.z - b.z); g.q.setFromAxisAngle(YY, g.bl ? g.h + Math.PI : g.h); g.M.compose(g.p, g.q, S1); } }
  batas(s, v) { let m = VM * (this.cepat || 1); for (let k = 0; k < 14; k++) { const e = k * 7, i = Math.floor(mod(s + this.ar * (e + 24)) / ds) % N; m = Math.min(m, Math.sqrt(LM[i] ** 2 + 2 * RM * Math.max(0, e - 6))); } for (let e = -30; e < 24; e += 9) m = Math.min(m, LM[Math.floor(mod(s + this.ar * e) / ds) % N]); return m; }
  update(dt) {
    if (this.st === 'henti') { this.v = 0; this.t -= dt; const tutup = this.t < 2.2 && !this.tahan; const l = this.buka; this.buka = jepit(this.buka + (tutup ? -dt : dt) / 1.1, 0, 1); if (tutup && l >= 1) this.nada?.('tutup'); if (tutup && this.buka <= 0 && this.t <= 0 && !this.kemudi) { this.st = 'jalan'; this.pilih(); this.nada?.('jalan'); } }
    else if (!this.kemudi) { const e = this.sisa; let v = Math.min(this.batas(this.s, this.v), Math.sqrt(2 * RM * .82 * Math.max(0, e)) + .12); const dp = this.depan(); if (dp < 160) v = Math.min(v, Math.sqrt(2 * RM * Math.max(0, dp - 78))); this.v = v > this.v ? Math.min(v, this.v + AK * dt) : Math.max(v, this.v - RM * 1.6 * dt); this.s = mod(this.s + this.ar * Math.min(this.v * dt, Math.max(0, e))); if (e < .06 || e < .3 && this.v < .3) this.berhenti(); }
    this.susun(); this.c[1] = this.st === 'henti' || this.rem ? 1 : 0;
  }
  berhenti() { this.s = ST[this.ke].s; this.v = 0; this.st = 'henti'; this.t = this.lama || 15; this.nada?.('buka'); }
  depan() { let m = 1e9; for (const r of rangkaian) if (r !== this && r.ar === this.ar) m = Math.min(m, maju_(this.s, r.s, this.ar)); return m; }
  pintuDunia(i, k, o, j = 1.9) { const g = this.g[i]; return o.set(g.sp * j, 1.05, PINTU[k]).applyQuaternion(g.q).add(g.p); }
}
export function init(g) {
  G = g; const R = g.D.K.rel; N = R.p.length / 2; L = R.L; ds = L / N; YR = R.y; X = new Float32Array(N); Z = new Float32Array(N); H = new Float32Array(N); LM = new Float32Array(N); for (let i = 0; i < N; i++) { X[i] = R.p[i * 2]; Z[i] = R.p[i * 2 + 1]; } for (let i = 0; i < N; i++) { const p = (i + N - 1) % N, n = (i + 1) % N; H[i] = Math.atan2(X[n] - X[p], Z[n] - Z[p]); } for (let i = 0; i < N; i++) { const k = Math.abs(sud(H[(i + 2) % N] - H[(i + N - 2) % N])) / (4 * ds); LM[i] = Math.min(26, Math.sqrt(1.75 / Math.max(k, 1e-4))); }
  ST = R.st.map((s, i) => ({ ...s, i, lift: R.lift.filter(l => l[0] === i), peron: R.peron.filter(p => p[0] === i) })); for (const s of ST) { s.x = titik(s.s, 0, a) && a.x; s.z = a.z; } for (let i = 0; i < 4; i++) { rangkaian.push(new Rangkaian(1, L * i / 4 + 60), new Rangkaian(-1, L * i / 4 + 200)); } for (const r of rangkaian) r.nada = j => { const e = r.g[1].p.distanceTo(P.pos); if (j !== 'jalan' && e < 60) Sr.bunyi('pintukereta', r.g[1].p); if (di?.r === r && !r.kemudi) { if (j === 'jalan') UI.pesan('Stasiun berikutnya: ' + ST[r.ke].n, 'kereta'); else if (j === 'buka') UI.pesan('Stasiun ' + ST[r.ke].n, 'kereta'); } };
  for (let i = 0; i < 6; i++) { const r = W.createRigidBody(RP.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -60 - i * 5, 0)); W.createCollider(RP.ColliderDesc.cuboid(1.36, 1.7, 9.5).setTranslation(0, 1.95, 0).setCollisionGroups(grup(GRUP.mobil, 0xffff)), r); badan.push(r); }
}
const badan = [];
// tempat lift dan ikon stasiun untuk peta
export function daftarTempat(tambah) {
  for (const s of ST) s.lift.forEach(([, k, x0, y0, z0, x1, y1, z1], j) => { const pergi = async (x, y, z, h) => { if (G.kunci) return; G.kunci = true; Sr.bunyi('lift', P.pos); await UI.gelap(1, .28); pindah(x, y + .06, z, h); await UI.gelap(0, .4); G.kunci = false; }; const hp = Math.atan2(s.x - x1, s.z - z1);
    tambah({ id: 'st' + s.i + (j ? 'b' : ''), x: x0, z: z0, r: 1.5, warna: 0xff9a3c, ikon: 'kereta', nama: 'Stasiun ' + s.n, label: 'Naik lift ke peron', y: y0, yy: y0, sunyi: !!j, st: true, ada: () => true, dekat: () => Math.abs(P.pos.y - y0) < 1.6, aksi: () => pergi(x1, y1, z1, hp) });
    tambah({ id: 'lt' + s.i + j, x: x1, z: z1, r: 1.3, warna: 0xff9a3c, ikon: 'kereta', nama: 'Lift', label: 'Turun lift ke jalan', y: y1, yy: y1, sunyi: true, ada: () => Math.abs(P.pos.y - y1) < 6, dekat: () => Math.abs(P.pos.y - y1) < 1.6 && !dekatPintu(), aksi: () => pergi(x0, y0, z0, hp + Math.PI) }); });
}
// ---------- penumpang pemain
export let di = null; // {r: rangkaian, i: gerbong, kv, kawan}
let ajakan = null, tCek = 0, dekatR = null;
function dekatPintu() { return !!(dekatR && dekatR.pd); }
const SK = 1.60; function kursiKv(r, i, sx, z) { const g = r.g[i], kv = { D: { kursi: [[0, SK, 0]], H: 4.4 }, q: new THREE.Quaternion(), pos: V(), motor: false, sudut: 0, laju: 0, jenis: 'kereta', g, sx, z }; kv.ikut = () => { kv.q.copy(g.q).multiply(q.setFromAxisAngle(YY, sx > 0 ? -Math.PI / 2 : Math.PI / 2)); kv.pos.set(sx, 0, z).applyQuaternion(g.q).add(g.p); }; kv.ikut(); return kv; }
async function masuk(r, i) {
  if (G.kunci || di) return; G.kunci = true; r.tahan = true; Sr.bunyi('pintu', P.pos); await UI.gelap(1, .25); const g = r.g[i], kv = kursiKv(r, i, 1.0 * -g.sp, i === 0 ? 3.4 : -2.8); di = { r, i, kv, kawan: [], h: g.h }; naikKereta(kv); kam.yaw = g.h + g.sp * .55 * (g.bl ? -1 : 1); kam.pitch = -.10; kam.diam = 0; if (kam.mode === 2) kam.mode = 1; r.tahan = false; r.t = Math.min(r.t, 6); const n = KUAL.warga > 20 ? 4 : KUAL.warga > 12 ? 3 : 1, T = [[1.0, 1.6], [-1.0, 2.2], [-1.0, -1.7], [1.0, -4.1], [-1.0, -3.9]].sort(() => rnd() - .5); const ada = new Set(); for (let k = 0; k < n; k++) { let nm; for (let t = 0; t < 9 && (!nm || ada.has(nm)); t++) nm = modelWarga(); ada.add(nm); const o = new Orang(nm), kw = kursiKv(r, i, T[k][0], T[k][1]); o.k_ = kw; o.kursi = 0; o.mod = poseKendara; o.main(o.wanita ? 'wduduk' : 'duduk', 0); o.t = rnd() * 70; o.kw = kw; di.kawan.push(o); } UI.pesan('Kereta Vyom ke arah ' + ST[(r.ke + (r.st === 'henti' ? r.ar : 0) + ST.length) % ST.length].n, 'kereta'); await UI.gelap(0, .35); G.kunci = false;
}
export async function keluar(paksa) { if (!di || G.kunci && !paksa) return; const D = di, r = D.r; if (!paksa) { G.kunci = true; r.tahan = true; await UI.gelap(1, .22); } r.pintuDunia(D.i, 1, c, 2.6); const h = D.r.g[D.i].h + D.r.g[D.i].sp * (D.r.g[D.i].bl ? -1 : 1) * Math.PI / 2; buangKawan(); di = null; turunKereta(c.x, YR + 1.05 + .04, c.z, h); if (!paksa) { r.tahan = false; r.t = Math.min(r.t, 5); await UI.gelap(0, .3); G.kunci = false; } }
function buangKawan() { if (di) for (const o of di.kawan) o.buang(); }
async function lewati() { if (!di || G.kunci || di.r.kemudi) return; const r = di.r; G.kunci = true; await UI.gelap(1, .3); const e = r.sisa - 58; if (e > 0) { for (const t of rangkaian) { if (t.ar !== r.ar) continue; if (t !== r && t.st === 'henti') { t.st = 'jalan'; t.buka = 0; t.pilih(); } t.s = mod(t.s + t.ar * e); if (t !== r) t.pilih(); t.v = Math.min(t.v, 12); } r.v = 11; G.jam = (G.jam + e / 15 / 96) % 24; } await UI.gelap(0, .4); G.kunci = false; }
export function aksi() { if (!ajakan) return false; ajakan.f(); return true; }
export const ajak = () => ajakan?.t || null; export const laju = () => di?.r.kemudi || di ? di.r.v : null; export const mengemudi = () => !!di?.r.kemudi;
export function update(dt) {
  if (di && P.mode !== 'kereta') { buangKawan(); di.r.tahan = false; di.r.kemudi = false; di = null; }
  // rangkaian terdekat dipercepat bila pemain sudah menunggu di peron
  tCek -= dt; const px = P.pos.x, pz = P.pos.z, diatas = P.mode === 'kaki' && P.pos.y > YR - .6 && P.pos.y < YR + 3.4; if (tCek <= 0) { tCek = .25; dekatR = null; const S = diatas ? ST.find(s => Math.hypot(s.x - px, s.z - pz) < 42) : null; tunggu = S || null; for (const r of rangkaian) r.cepat = 1; if (S) for (const ar of [1, -1]) { let m = null, bd = 1e9; for (const r of rangkaian) if (r.ar === ar) { const e = maju_(r.s, S.s, ar); if (e < bd && !(r.st === 'henti' && e < 1)) { bd = e; m = r; } } if (m) { m.cepat = bd > 260 ? 1.5 : 1.15; S['kira' + ar] = bd; if (m.st === 'henti' && m.t > 5 && bd > 40) m.t = 4.5; } } penunggu(S); }
  for (const r of rangkaian) r.update(dt); if (di) { const g = di.r.g[di.i]; di.kv.ikut(); for (const o of di.kawan) o.kw.ikut(); const dh = sud(g.h - di.h); di.h = g.h; kam.yaw += dh; P.pos.set(0, 1.06, di.kv.z).applyQuaternion(g.q).add(g.p); P.h = g.h; P.v.set(0, 0, 0); P.v2 = 0; }
  // ajakan: naik, turun, lewati
  ajakan = null; if (di) { const r = di.r; if (!r.kemudi) { if (r.st === 'henti' && r.buka > .6 && r.t > 2.6) ajakan = { t: 'Turun di ' + ST[r.ke].n, f: () => keluar() }; else if (r.st === 'jalan' && r.sisa > 190) ajakan = { t: 'Lewati ke ' + ST[r.ke].n, f: lewati }; } }
  else if (diatas) { let bd = 3.3; for (const r of rangkaian) { if (r.st !== 'henti' || r.buka < .5 || r.t < 2.6 || Math.abs(r.g[1].p.x - px) > 45 || Math.abs(r.g[1].p.z - pz) > 45) continue; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { r.pintuDunia(i, k, c); const e = Math.hypot(c.x - px, c.z - pz); if (e < bd) { bd = e; dekatR = r; r.pd = true; const n = ST[(r.ke + r.ar + ST.length) % ST.length].n; ajakan = { t: 'Naik ke arah ' + n, f: () => masuk(r, i) }; } } } }
  tabrakan(); suaraKereta(dt);
}
export let tunggu = null; export const gerakMenu = dt => { for (const r of rangkaian) r.update(dt); };
// kereta padat bagi pejalan di peron, dan berbahaya di atas rel
function tabrakan() { const atas = P.pos.y > YR - 3 && P.pos.y < YR + 9 && !di; let n = 0; if (atas) { const A = rangkaian.map(r => [r.g[1].p.distanceToSquared(P.pos), r]).sort((x, y) => x[0] - y[0]); for (let k = 0; k < 2; k++) { const r = A[k][1]; if (A[k][0] > 90 * 90) continue; for (const g of r.g) { const B = badan[n++]; B.setTranslation(g.p, true); B.setRotation(g.q, true); } if (P.mode === 'kaki' && r.v > 2.4) { const g = r.g[0]; d.copy(P.pos).sub(g.p).applyQuaternion(q.copy(g.q).invert()); if (Math.abs(d.x) < 1.6 && d.z > 8.6 && d.z < 11.6 && d.y < 3.2 && d.y > -1) P.tertabrak({ v: a.set(Math.sin(g.h) * r.v, 0, Math.cos(g.h) * r.v).clone(), laju: r.v }); } } } for (; n < 6; n++) if (badan[n].translation().y > -50) badan[n].setTranslation({ x: 0, y: -60 - n * 5, z: 0 }, false); }
// calon penumpang di peron
let orangP = [], stP = null; function penunggu(S) { const jml = KUAL.warga > 20 ? 5 : KUAL.warga > 12 ? 3 : 2; if (S !== stP) { for (const o of orangP) o.buang(); orangP = []; stP = S; if (S) for (let i = 0; i < jml; i++) tambahPenunggu(S); } if (!S) return; for (const o of orangP) { if (o.pergi) continue; for (const r of rangkaian) if (r.st === 'henti' && r.buka > .9 && r.t > 4 && ST[r.ke] === S && r.ar === o.ar) { let bd = 40, t = null; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { r.pintuDunia(i, k, c, 1.2); const e = Math.hypot(c.x - o.pos.x, c.z - o.pos.z); if (e < bd) { bd = e; t = c.clone(); } } if (t) { o.pergi = t; o.r = r; } } } orangP = orangP.filter(o => { if (o.habis) { o.buang(); return false; } return true; }); if (orangP.length < jml && !rangkaian.some(r => r.st === 'henti' && ST[r.ke] === S) && rnd() < .05) tambahPenunggu(S); }
function tambahPenunggu(S) { const ar = rnd() < .5 ? 1 : -1, w = (rnd() - .5) * 48, o = new Orang(modelWarga()), u = -ar * (4.9 + rnd() * 1.4), h = titik(S.s + w, u, a); o.pos.set(a.x, YR + 1.05, a.z); o.arah = h + ar * Math.PI / 2 + (rnd() - .5) * .8; o.ar = ar; o.main(o.wanita ? 'wdiam' : 'diam', 0); o.t = rnd() * 60; orangP.push(o); }
function jalanPenunggu(dt) { for (const o of orangP) if (o.pergi) { const dx = o.pergi.x - o.pos.x, dz = o.pergi.z - o.pos.z, e = Math.hypot(dx, dz); if (e < .35 || o.r.st !== 'henti' || o.r.buka < .35) { if (e < 1.2) o.habis = true; else { o.pergi = null; o.main(o.wanita ? 'wdiam' : 'diam', .3); } continue; } const h = Math.atan2(dx, dz); o.arah += sud(h - o.arah) * Math.min(1, dt * 7); const v = 1.6; o.pos.x += dx / e * v * dt; o.pos.z += dz / e * v * dt; o.main(o.wanita ? 'wjalan' : 'jalan', .25, v / 1.35); } }
// ---------- suara: rangkaian terdekat
export const bising = { p: V(), v: 0, d: 1e9 }; function suaraKereta(dt) { jalanPenunggu(dt); if (di) { bising.p.copy(di.r.g[di.i].p); bising.v = di.r.v; bising.d = 0; return; } let m = 1e9; for (const r of rangkaian) for (const g of r.g) { const e = g.p.distanceToSquared(kam.pos); if (e < m) { m = e; bising.p.copy(g.p); bising.v = r.v; } } bising.d = Math.sqrt(m); }
// ---------- gambar
const wA = [.86, .875, .88], wB = [.86, .25, .025], Mt = new THREE.Matrix4(), RY = new THREE.Matrix4().makeRotationY(Math.PI);
export function gambar(cam) {
  const jk = KUAL.jarak || 1, cx = cam.position; for (const r of rangkaian) r.g.forEach((g, i) => { const e = g.p.distanceTo(cx); if (e > 1500 * jk) return; const l = e > 150 * jk ? 2 : e > 52 * jk ? 1 : 0; tempelan.push({ n: i === 1 ? 'ker_tengah' : 'ker_depan', l, M: g.M, a: wA, b: wB, c: r.c }); if (l) return; for (const p of PINTU) for (const sg of [1, -1]) { const bk = sg === g.sp ? r.buka : 0, s = bk * bk * (3 - 2 * bk) * .70, x = .055 * Math.min(1, bk * 7); for (const [n, z] of sg > 0 ? [['ker_pintu', p - s], ['ker_pintu2', p + s]] : [['ker_pintu', p + s], ['ker_pintu2', p - s]]) { const m = new THREE.Matrix4().makeTranslation(sg * x, 0, z); if (sg < 0) m.multiply(RY); tempelan.push({ n, l: 0, M: m.premultiply(g.M), a: wA, b: wB, c: r.c }); } } });
}
// ---------- kamera di kereta: 0 kabin depan, 1 di dalam gerbong, 2 dari luar
export function kamera(dt, cam, lx, ly) {
  const r = di.r, m = kam.mode, g = r.g[di.i]; P.o.tampil = m !== 0; if (m === 0) { const f = r.g[0]; kam.ky = jepit((kam.ky || 0) - lx, -1.7, 1.7); kam.kp = jepit((kam.kp || 0) - ly, -.7, .6); if (kam.diam > 2.2) { kam.ky *= Math.exp(-dt * 2); kam.kp *= Math.exp(-dt * 2); } a.set(-.0, 2.42, 8.72).applyQuaternion(f.q).add(f.p); cam.position.copy(a); cam.position.y += Math.sin(performance.now() * .009) * .0016 * r.v; const y = f.h + kam.ky, p = kam.kp - .07; b.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)); cam.lookAt(c.copy(a).add(b)); kam.arah.copy(b); kam.pos.copy(cam.position); dekatkan(cam, .12); aturKamera(cam, 68, dt); return; }
  kam.yaw -= lx; kam.pitch = jepit(kam.pitch - ly, -1.0, .8); const cp = Math.cos(kam.pitch); b.set(Math.sin(kam.yaw) * cp, Math.sin(kam.pitch), Math.cos(kam.yaw) * cp); if (m === 1) { a.set(di.kv.sx * .62, 2.08, di.kv.z).applyQuaternion(g.q).add(g.p); c.copy(a).addScaledVector(b, -2.5); d.copy(c).sub(g.p).applyQuaternion(q.copy(g.q).invert()); d.x = jepit(d.x, -1.12, 1.12); d.y = jepit(d.y, 1.45, 3.02); d.z = jepit(d.z, -8.9, 7.7); c.copy(d).applyQuaternion(g.q).add(g.p); cam.position.copy(c); a.y += .10; cam.lookAt(a); dekatkan(cam, .1); aturKamera(cam, 68, dt); }
  else { a.copy(r.g[1].p); a.y += 2.4; let R = 25; const h = sinar(a, c.copy(b).negate(), R + .4); if (h && h.timeOfImpact > 5) R = Math.min(R, h.timeOfImpact - .4); cam.position.copy(a).addScaledVector(b, -R); if (cam.position.y < 1) cam.position.y = 1; cam.lookAt(d.copy(cam.position).add(b)); dekatkan(cam, .4); aturKamera(cam, 60, dt); } kam.pos.copy(cam.position); kam.arah.copy(b);
}
// ---------- mode masinis
export function jadiMasinis(sSt, ar) { // siapkan rangkaian di stasiun lalu dudukkan pemain di kabin
  const r = rangkaian.filter(t => t.ar === ar).sort((x, y) => maju_(x.s, ST[sSt].s, ar) - maju_(y.s, ST[sSt].s, ar))[0], e = maju_(r.s, ST[sSt].s, ar); for (const t of rangkaian) if (t.ar === ar) { t.s = mod(t.s + ar * e); if (t !== r) { t.st = 'jalan'; t.buka = 0; t.pilih(); } } r.ke = sSt; r.berhenti(); r.buka = 1; r.kemudi = true; r.t = 3; r.tahan = false; const kv = kursiKv(r, 0, 0, 7.4); kv.ikut = () => { kv.q.copy(r.g[0].q); kv.pos.set(0, 0, 8.50).applyQuaternion(r.g[0].q).add(r.g[0].p); }; kv.ikut(); if (di) buangKawan(); di = { r, i: 0, kv, kawan: [], h: r.g[0].h }; naikKereta(kv); kam.mode = 0; kam.ky = kam.kp = 0; return r;
}
export function kemudikanKereta(dt, boleh) { // tuas masinis: gas, rem, rem darurat
  const r = di?.r; if (!r?.kemudi) return; const T = K.sentuh; let g = 0; if (boleh) { g = K.gt ? K.gt : T ? (K.t.gas ? 1 : 0) - (K.t.rem ? 1 : 0) : K.gy; } const dar = boleh && (K.t.lompat || K.t.rt); if (r.st === 'henti') { r.rem = 1; return; } const x = dar ? -3.2 : g > 0 ? 1.35 * g * Math.max(0, 1 - r.v / 25) : g < 0 ? 1.75 * g : -.035; if (g < 0 && r.v <= .02 && !dar) r.v = Math.max(-1.6, r.v - .5 * dt); else r.v = r.v > 0 ? Math.max(0, r.v + x * dt) : g >= 0 ? Math.min(0, r.v + 1.4 * dt) + (g > 0 ? .02 : 0) : r.v; if (g > 0 && r.v >= 0) r.v = Math.min(25, Math.max(r.v, .05)); r.rem = g < 0 || dar; r.s = mod(r.s + r.ar * r.v * dt); return LM[Math.floor(mod(r.s + r.ar * 24) / ds) % N];
}
export const selesaiMasinis = () => { for (const r of rangkaian) if (r.kemudi) { r.kemudi = false; r.rem = 0; if (r.st !== 'henti') r.pilih(); } };
