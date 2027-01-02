// Kaki yang menapak sungguhan: telapak terkunci di tanah selama menapak, mengikuti lereng dan anak tangga, melangkah kecil saat berhenti atau berputar di tempat, dan badan condong waktu belok atau mempercepat.
// Dipanggil rig.js sesudah pose klip dihitung, sebelum lapisan tangan dan badan.
import * as THREE from 'three';
import { tinggi } from './fisika.js';
export const JL_ = new Set(['jalan', 'jalan2', 'cepat', 'jsantai', 'jgagah', 'jresmi', 'santai', 'wjalan', 'wsantai', 'jwanita', 'jriang', 'jpincang', 'jhati', 'jmabuk', 'lari', 'lwanita', 'kilat', 'pincang']);
const DIRI = new Set(['diam', 'wdiam', 'siaga', 'telepon', 'lihat', 'tunggu', 'lipat', 'capek', 'bingung', 'bicara', 'dengar', 'hina', 'marah', 'tolak', 'semangat', 'angguk', 'sapa', 'mundur', 'samping1', 'samping2', 'jongkok', 'jjalan']);
const sud = x => Math.atan2(Math.sin(x), Math.cos(x)), jepit = (x, l, h) => Math.max(l, Math.min(h, x)), halus = u => u * u * (3 - 2 * u);
const t0 = [new THREE.Vector3(), new THREE.Vector3()], sk = new THREE.Vector3(), q = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(), p = new THREE.Vector3(), gk = [new THREE.Quaternion(), new THREE.Quaternion()];
const kaki1 = () => ({ kn: false, lx: 0, lz: 0, lh: 0, dx: 0, dz: 0, dh: 0, g: 0, gt: 0, st: 0, ax: 0, az: 0, ah: 0, px: NaN, pz: 0, mr: 0, mt: 0 });
export function kaki(o, dt, TB, d2, pemain) {
  if (!(dt > 0)) return;
  const boleh = !o.miring && !o.bebas && !o.k_ && !o.tanpaKaki && (JL_.has(o.k) || DIRI.has(o.k) && !o.w_?.tetap && !o.w_?.d?.rebah) && dt > 0; let K = o.kk;
  if (!K) { if (!boleh) return; K = o.kk = { f: [kaki1(), kaki1()], x: NaN, z: 0, h: 0, v: 0, w: 0, dp: 0, rl: 0, pt: 0, n: Math.random() * 3 | 0, om: 0, ak: 0, y: 0, lr: 0, sm: 0, st: 0 }; }
  K.w = jepit(K.w + (boleh ? dt * 7 : -dt * 9), 0, 1); if (!boleh && K.w <= 0) { o.kk = null; return; }
  const s = o.skala, P = o.pos, X = o.X, G = o.G, pindah = Math.hypot(P.x - K.x, P.z - K.z), baru = !(pindah < Math.max(.5, dt * 14)), c = Math.cos(o.arah), sn = Math.sin(o.arah);
  if (baru) { K.v = 0; K.h = o.arah; K.om = K.ak = K.rl = K.pt = K.dp = K.lr = K.sm = K.st = 0; for (const f of K.f) Object.assign(f, kaki1()); }
  else { const v1 = pindah / dt, v0 = K.v; K.v += (v1 - K.v) * Math.min(1, dt * 14); K.om += (sud(o.arah - K.h) / dt - K.om) * Math.min(1, dt * 9); K.ak += ((K.v - v0) / dt - K.ak) * Math.min(1, dt * 7); K.h = o.arah; /* kemiringan jalan di arah melangkah, dari naik turunnya badan sendiri */ const lr = K.v > .4 && pindah > .004 ? jepit((P.y - K.y) / pindah, -.6, .6) : 0; K.lr += (lr - K.lr) * Math.min(1, dt * 4); }
  K.x = P.x; K.y = P.y; K.z = P.z; const jalan = K.v > .28, jl = JL_.has(o.k), mt = o.telapak(), pel = ++K.n; let ada = false, lg = K.f[0].st > 0 || K.f[1].st > 0;
  // condong: ke dalam tikungan, ke depan saat mempercepat, ke belakang saat mengerem
  const mr = .08 + .09 * jepit((K.v - 1.4) / 5, 0, 1), rl = jl ? jepit(-Math.atan(K.om * K.v / 9.81) * .55, -mr, mr) : 0, pt = (jl ? jepit(K.ak * .012, -.085, .11) : 0) + jepit(Math.atan(K.lr) * .3, -.07, .13);
  // tanah yang miring ke samping: telapak ikut miring, badan tetap tegak
  if (pemain && (pel & 3) === 0) { const a = tinggi(P.x + c * .2, P.z - sn * .2, P.y + .5, 1.1) - P.y, b = tinggi(P.x - c * .2, P.z + sn * .2, P.y + .5, 1.1) - P.y; K.sm = Math.abs(a) < .14 && Math.abs(b) < .14 && Math.abs(a + b) < .05 ? Math.atan((a - b) / .4) : 0; } K.st += (K.sm - K.st) * Math.min(1, dt * 8); K.rl += (rl - K.rl) * Math.min(1, dt * 7); K.pt += (pt - K.pt) * Math.min(1, dt * 7);
  let gm = 9; for (let i = 0; i < 2; i++) {
    const f = K.f[i], jt = (i ? TB['R Toe0'] : TB['L Toe0']) * 3, ja = (i ? TB['R Foot'] : TB['L Foot']) * 3, tx = P.x + (X[jt] * c + X[jt + 2] * sn) * s, tz = P.z + (-X[jt] * sn + X[jt + 2] * c) * s, ht = X[jt + 1] - mt, vt = Number.isNaN(f.px) ? 9 : Math.hypot(tx - f.px, tz - f.pz) / dt; f.px = tx; f.pz = tz;
    if (f.st > 0) { // langkah kecil membetulkan kaki sesudah berhenti atau berputar
      f.st += dt / .27; const u = Math.min(1, f.st), r = 1 - halus(u); f.dx = f.ax * r; f.dz = f.az * r; f.dh = f.ah * r; f.nk = Math.sin(u * Math.PI) * (.028 + .1 * Math.hypot(f.ax, f.az)); if (u >= 1 || jalan) { f.st = 0; f.nk = 0; f.kn = !jalan; f.lx = tx + f.dx; f.lz = tz + f.dz; f.lh = o.arah + f.dh; } }
    else {
      f.nk = (f.nk || 0) * Math.exp(-dt * 16); const rendah = ht < (jalan && jl ? .024 : .05);
      if (f.kn) { if (!rendah) f.kn = false; } else if (rendah && (!jalan || vt < K.v * .42 + .22)) { f.kn = true; f.lx = tx + f.dx; f.lz = tz + f.dz; f.lh = o.arah + f.dh; }
      if (f.kn) { f.dx = f.lx - tx; f.dz = f.lz - tz; f.dh = jepit(sud(f.lh - o.arah), -1, 1); const g = Math.hypot(f.dx, f.dz); if (g > (jalan ? .26 : .6)) f.kn = false; else if (!jalan && !lg && (g > .1 || Math.abs(f.dh) > .42)) { const b = K.f[1 - i], gb = Math.hypot(b.dx, b.dz) + Math.abs(b.dh) * .25; if (g + Math.abs(f.dh) * .25 >= gb || !b.kn) { f.st = 1e-5; f.ax = f.dx; f.az = f.dz; f.ah = f.dh; lg = true; } } }
      if (!f.kn) { const r = Math.exp(-dt * 13); f.dx *= r; f.dz *= r; f.dh *= r; }
    }
    // tinggi tanah di bawah telapak
    if (pemain || d2 < 90 && (pel + i) % 3 === 0 || Number.isNaN(f.gt)) { const wx = tx + f.dx, wz = tz + f.dz, g = tinggi(wx, wz, P.y + .5, 1.1) - P.y; let m = 0, gg = Math.abs(g) < .44 ? g : 0; if (pemain && Math.abs(g) < .44) { const bx = (X[ja] - X[jt]) * 1.5, bz = (X[ja + 2] - X[jt + 2]) * 1.5, hx = wx + (bx * c + bz * sn) * s, hz = wz + (-bx * sn + bz * c) * s, l = Math.hypot(bx, bz) * s, g2 = tinggi(hx, hz, P.y + .5, 1.1) - P.y; if (Math.abs(g2 - g) < .13 && l > .05) { m = Math.atan2(g - g2, l); gg = g2 + (g - g2) * .5; } else if (Math.abs(g2) < .44) gg = Math.max(g, g2); } f.gt = gg; f.mt = m || (!pemain && Math.abs(K.lr) < .35 ? Math.atan(K.lr) : 0); }
    f.g += (f.gt - f.g) * Math.min(1, dt * (f.kn ? 24 : 15)); f.mr += (f.mt - f.mr) * Math.min(1, dt * 12); gm = Math.min(gm, f.g);
    t0[i].set(X[ja] + (f.dx * c - f.dz * sn) / s * K.w, X[ja + 1] + (f.g + f.nk) / s * K.w, X[ja + 2] + (f.dx * sn + f.dz * c) / s * K.w); if (Math.abs(f.dx) + Math.abs(f.dz) + Math.abs(f.g) + f.nk + Math.abs(f.dh) * .1 > .003) ada = true; gk[i].fromArray(G, ja / 3 * 4);
  }
  if (o.tekan > .001) o.tekan *= Math.exp(-dt * 5.5); K.dp += (jepit(gm, -.3, .1) - (o.tekan || 0) - K.dp) * Math.min(1, dt * (o.tekan > .01 ? 20 : 11)); const dp = K.dp / s * K.w, con = Math.abs(K.rl) + Math.abs(K.pt) > .004; if (!ada && !con && Math.abs(dp) < .002) return;
  // panggul turun ke kaki yang lebih rendah, lalu kedua kaki dijangkaukan kembali ke tempatnya
  if (!o.Lk) o.Lk = new Float32Array(o.L.length); o.Lk.set(o.L); o.pk = true;
  if (con) { q.setFromEuler(e1.set(K.pt * K.w, 0, K.rl * K.w)); q1.fromArray(G, 0).premultiply(q); q1.toArray(G, 0); o.lokal(0); p.fromArray(X, 0).applyQuaternion(q); X[0] = p.x; X[1] = p.y + dp; X[2] = p.z; o.fk(1); } else for (let j = 1; j < X.length; j += 3) X[j] += dp;
  for (let i = 0; i < 2; i++) {
    const f = K.f[i], N = i ? 'R ' : 'L ', a = TB[N + 'Thigh'], b = TB[N + 'Calf'], k = TB[N + 'Foot'], B = b * 3, A = a * 3, C = k * 3; sk.set(X[B] - (X[A] + X[C]) / 2, X[B + 1] - (X[A + 1] + X[C + 1]) / 2, X[B + 2] - (X[A + 2] + X[C + 2]) / 2); sk.z += .03;
    o.ik(a, b, k, t0[i], sk); q.setFromEuler(e1.set(-f.mr * K.w, 0, K.st * K.w)); q2.setFromAxisAngle(p.set(0, 1, 0), f.dh * K.w); gk[i].premultiply(q).premultiply(q2).toArray(G, k * 4); o.lokal(k); o.fk1(TB[N + 'Toe0']);
  }
}
