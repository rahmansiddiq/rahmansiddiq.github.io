// Pamer vermak: kamera mendekat ke bagian kendaraan yang sedang dipilih. Untuk bagian dalam (mesin, turbo, nitro, pelat), bodi dibuat tembus pandang
// dan bagiannya diperlihatkan; untuk rem, rodanya ditarik keluar supaya cakram dan kaliper terlihat. Semua bentuk dibuat dari kode.
import * as THREE from 'three';
import { pasang } from './inti.js';
import { sinar } from './fisika.js';
import { letakSpoiler, tingkat, TENAGA } from './modif.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V(), c = V(), q = new THREE.Quaternion(), YY = V(0, 1, 0), jepit = (x, l, h) => Math.max(l, Math.min(h, x)), sud = x => Math.atan2(Math.sin(x), Math.cos(x));
const TINGKAT = [0x8d949a, 0xc9ced2, 0xc9302c, 0x1c5fc0, 0xd9a02c]; // warna bagian menurut tingkatnya
let kam = null, P_ = {}; export const siapPamer = (k, p) => { kam = k; P_ = p || {}; };
const DALAM = new Set(['mesin', 'turbo', 'nitro', 'zirah']); let S = null;
// ---------- bentuk bagian
const BH = {}, bahan = (w, l = .75, k = .38, p = 0) => BH[[w, l, k, p]] ||= pasang(new THREE.MeshStandardMaterial({ color: w, metalness: l, roughness: k, emissive: p ? w : 0, emissiveIntensity: p }), null, 'dp');
class Rakit { constructor() { this.g = new THREE.Group(); }
  tambah(geo, mt, x, y, z, rx = 0, ry = 0, rz = 0, ke = this.g) { const m = new THREE.Mesh(geo, mt); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.frustumCulled = false; ke.add(m); return m; }
  kotak(p, t, l, mt, ...r) { return this.tambah(new THREE.BoxGeometry(p, t, l), mt, ...r); }
  tabung(r1, r2, t, mt, ...r) { return this.tambah(new THREE.CylinderGeometry(r1, r2, t, 22), mt, ...r); }
  pipa(L, r, mt) { return this.tambah(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(p => V(...p))), 26, r, 10), mt, 0, 0, 0); }
  buang() { this.g.removeFromParent(); this.g.traverse(o => o.geometry?.dispose()); } }
const BUAT = {
  mesin(R, l) { const gl = bahan(0x33383d, .7, .5), al = bahan(0xb9bec2, .85, .34), ak = bahan(TINGKAT[l], .55, .30), ht = bahan(0x15171a, .1, .7), H = Math.PI / 2;
    R.kotak(.40, .30, .60, gl, 0, -.05, 0); R.kotak(.30, .12, .54, bahan(0x23272b, .6, .55), 0, -.25, 0); for (const s of [1, -1]) { R.kotak(.20, .17, .58, al, s * .19, .14, 0, 0, 0, -s * .62); R.kotak(.18, .07, .54, ak, s * .265, .235, 0, 0, 0, -s * .62); for (let i = 0; i < 4; i++) { R.kotak(.10, .022, .05, al, s * .29, .275, -.19 + i * .127, 0, 0, -s * .62); R.pipa([[s * .06, .36, -.19 + i * .127], [s * .15, .33, -.19 + i * .127], [s * .15, .22, -.19 + i * .127]], .023, al); R.pipa([[s * .30, .08, -.19 + i * .127], [s * .37, .02, -.19 + i * .127], [s * .36, -.14, -.16 + i * .10]], .021, bahan(0x7a5a44, .8, .45)); } R.pipa([[s * .36, -.14, .16], [s * .36, -.17, -.10], [s * .28, -.24, -.42]], .032, bahan(0x7a5a44, .8, .45)); }
    R.kotak(.15, .10, .50, ak, 0, .37, 0); R.tabung(.055, .055, .10, ht, 0, .37, .30, H); R.pil = [[0, -.10, .10], [.16, .10, .055], [-.15, .06, .06], [0, .20, .05]].map(([x, y, r]) => R.tabung(r, r, .045, al, x, y, .335, H)); R.pipa([[0, -.20, .345], [-.10, -.14, .345], [-.21, .06, .345], [-.14, .13, .345], [0, .26, .345], [.14, .16, .345], [.21, .09, .345], [.10, -.13, .345], [0, -.20, .345]], .010, ht);
    const kp = R.kipas = new THREE.Group(); kp.position.set(0, .02, .47); R.g.add(kp); for (let i = 0; i < 7; i++) { const u = i / 7 * 6.283; R.kotak(.07, .19, .010, ht, Math.sin(u) * .125, Math.cos(u) * .125, 0, 0, .5, -u, kp); } R.tabung(.045, .045, .05, ht, 0, 0, 0, H, 0, 0, kp); R.kotak(.62, .40, .045, bahan(0x3a4046, .8, .45), 0, .02, .55); for (let i = 0; i < 9; i++) R.kotak(.60, .008, .052, al, 0, -.15 + i * .042, .55); R.lt = l; },
  turbo(R, l) { const al = bahan(0xc2c7ca, .9, .28), be = bahan(0x6a4e3c, .8, .5), ak = bahan(TINGKAT[Math.min(4, l + 1)], .55, .3), H = Math.PI / 2, n = l > 2 ? [1, -1] : [1]; for (const s of n) { const x = s * .16; R.tambah(new THREE.TorusGeometry(.115, .058, 14, 30), al, x, .10, .06, 0, H, 0); R.tabung(.10, .10, .09, al, x, .10, .06, 0, 0, H); R.tabung(.052, .085, .13, ak, x + s * .10, .10, .06, 0, 0, s * H); R.tambah(new THREE.TorusGeometry(.105, .052, 14, 30), be, x - s * .02, .10, -.12, 0, H, 0); R.tabung(.09, .09, .08, be, x - s * .02, .10, -.12, 0, 0, H); R.tabung(.045, .045, .18, al, x - s * .01, .10, -.03, H); R.pipa([[x, .25, .06], [x + s * .06, .34, .12], [x + s * .14, .20, .34], [x + s * .16, .04, .46]], .036, ak); R.pipa([[x, -.05, -.12], [x, -.16, -.22], [x, -.18, -.50]], .040, be); (R.sudu ||= []).push(R.kotak(.012, .13, .03, bahan(0xe8eaeb, .9, .2), x + s * .165, .10, .06), R.kotak(.012, .03, .13, bahan(0xe8eaeb, .9, .2), x + s * .165, .10, .06)); }
    R.kotak(.84, .24, .07, bahan(0x9aa1a6, .85, .4), 0, .02, .50); for (let i = 0; i < 7; i++) R.kotak(.80, .007, .078, bahan(0x3a4046, .8, .5), 0, -.07 + i * .030, .50); for (const s of [1, -1]) R.kotak(.07, .25, .085, ak, s * .45, .02, .50); },
  nitro(R, l) { const n = Math.max(1, l), tb = bahan(0x1c4fc0, .55, .25), kn = bahan(0xc9a24a, .9, .3), pt = bahan(0xe9ebec, .3, .45); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .27; R.tambah(new THREE.CapsuleGeometry(.105, .40, 8, 22), tb, x, 0, 0, 1.30); R.tabung(.107, .107, .10, pt, x, -.01, 0, 1.30); R.tabung(.03, .04, .07, kn, x, .085, .315, 1.30); R.tabung(.045, .045, .018, bahan(0xc9302c, .3, .5), x, .10, .36, 1.30); R.pipa([[x, .09, .34], [x + .05, .20, .30], [.10, .18, .06], [.24, .02, -.20]], .011, kn); R.kotak(.03, .20, .05, bahan(0x15171a, .3, .6), x, -.09, .10); R.kotak(.03, .20, .05, bahan(0x15171a, .3, .6), x, -.12, -.12); } R.kotak(.30 * n + .08, .025, .52, bahan(0x23272b, .6, .55), 0, -.17, 0); },
  zirah(R, l, k) { const D = k.D, bj = bahan([0x9aa3a9, 0xaab3b9, 0xb7c0c6, 0x8c98a2, 0xc9a85a][l], .35, .45), bt = bahan(0xc9ced2, .9, .3), t = .018 + l * .008, x = D.W / 2 - .13, y0 = D.R + .02, h = D.H * .30, L = D.L * .52; for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const z = (i - 1) * L / 3 + D.L * .01; R.kotak(t, h, L / 3 - .03, bj, s * x, y0 + h / 2, z); for (const [u, w] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) R.tabung(.018, .018, .016, bt, s * (x + t / 2 + .004), y0 + h / 2 + u * (h / 2 - .05), z + w * (L / 6 - .07), 0, 0, Math.PI / 2); } R.kotak(D.W * .62, h * .8, t, bj, 0, y0 + h / 2, -D.L * .30); R.kotak(D.W * .60, h * .7, t, bj, 0, y0 + h * .45, D.L * .32); },
  rem(R, l, k) { const r = k.D.R, ak = bahan(TINGKAT[l], .4, .35), cl = bahan(0xb4babd, .92, .26), H = Math.PI / 2, n = k.motor ? .05 : 0; R.ck = new THREE.Group(); R.g.add(R.ck); for (const x of [-.012, .012]) R.tabung(r * .66, r * .66, .011, cl, x, 0, 0, 0, 0, H, R.ck); R.tabung(r * .30, r * .32, .06, bahan(0x33383d, .7, .5), .02, 0, 0, 0, 0, H, R.ck); for (let i = 0; i < 30; i++) { const u = i / 30 * 6.283, d = r * (i % 2 ? .46 : .56); R.tabung(.008, .008, .040, bahan(0x111214, .2, .8), 0, Math.sin(u) * d, Math.cos(u) * d, 0, 0, H, R.ck); } for (let i = 0; i < 5; i++) { const u = i / 5 * 6.283; R.tabung(.011, .011, .05, cl, .06, Math.sin(u) * r * .17, Math.cos(u) * r * .17, 0, 0, H, R.ck); } for (const u of [-.30, 0, .30]) R.kotak(.10, r * .30, r * .24, ak, 0, Math.cos(u + 1.15) * r * .58, Math.sin(u + 1.15) * r * .58, -(u + 1.15) + H * 0); R.pipa([[-.05, r * .30, r * .50], [-.16, r * .50, r * .30], [-.30, r * .46, 0]], .011, bahan(0x15171a, .1, .7)); R.tabung(.035, .035, .30, bahan(0x33383d, .7, .5), -.16, 0, 0, 0, 0, H); }
};
const MB = new Set(['super', 'belati', 'formula']); // mesin di belakang kursi
// ---------- arah pandang tiap bagian, dalam ruang kendaraan: titik sasaran, arah, tinggi, jarak
function pandang(id, k, s) {
  const D = k.D, L = D.L, W = D.W, H = D.H, rd = (k.roda.find((r, i) => i < 2 && Math.sign(r.x) === s) || k.roda[0]), rx = k.motor ? 0 : s * W / 2, bl = MB.has(k.jenis), zm = k.motor ? .10 : bl ? -L * .24 : Math.min(D.zf ?? L * .3, L / 2 - .62), umum = { t: [0, H * .44, 0], az: null, el: .20, d: L * .98 + 1.5, w: L * 1.18 }, roda = { t: [rx, D.R * 1.02, rd.z], az: s * 1.24, el: .10, d: D.R * 2.6 + 1.05, w: D.R * 3 };
  switch (id) {
    case 'pelek': case 'wpelek': case 'ban': return roda;
    case 'rem': return k.motor ? { ...roda, d: 1.7, w: 1.9 } : { t: [s * (W / 2 + .10), D.R * 1.0, rd.z + .22], az: s * 1.30, el: .17, d: D.R * 2.6 + 1.35, w: 2.0 };
    case 'spoiler': { const p = letakSpoiler(k); return { t: [0, p.y + .12, p.z], az: p.z > 0 ? s * .72 : Math.PI - s * .62, el: .30, d: W * .95 + 1.35, w: W * 1.25 }; }
    case 'ceper': return { t: [0, H * .30, 0], az: s * 1.42, el: .045, d: L * .80 + 1.2, w: L * 1.06 };
    case 'neon': return { t: [0, H * .22, 0], az: s * .98, el: .17, d: L * .86 + 1.2, w: L * 1.02 };
    case 'film': return { t: [s * W * .30, H * .72, (D.kursi?.[0]?.[2] || 0) * .8], az: s * 1.18, el: .13, d: L * .36 + 1.2, w: 2.3 };
    case 'mesin': return k.motor ? { t: [0, .50, .0], az: s * 1.25, el: .12, d: 1.55, w: 2.3 } : { t: [0, H * .46, zm], az: s * (bl ? 2.3 : .62), el: .46, d: 2.1 + W * .3, w: 1.6 };
    case 'turbo': return k.motor ? { t: [0, .50, 0], az: s * 1.1, el: .2, d: 1.5, w: 2.2 } : { t: [0, H * .42, zm + .15], az: s * (bl ? 2.3 : .52), el: .40, d: 1.75 + W * .25, w: 1.35 };
    case 'nitro': return k.motor ? { t: [0, .60, -.45], az: Math.PI - s * .9, el: .22, d: 1.8, w: 2.2 } : { t: [0, H * .42, -L / 2 + .72], az: Math.PI - s * .66, el: .36, d: 2.0 + W * .25, w: 1.6 };
    case 'zirah': return k.motor ? umum : { t: [0, H * .36, 0], az: s * 1.08, el: .24, d: L * .72 + 1.1, w: L * .82 };
  }
  return umum;
}
// ruang kosong di arah itu: dipakai memilih sisi yang tidak menabrak tembok
function lega(k, T, az, el, d) { k.titik(...T, a); const h = k.h + az; b.set(Math.sin(h) * Math.cos(el), Math.sin(el), Math.cos(h) * Math.cos(el)); const r = sinar(a, b, d + .3); return r ? Math.max(.8, r.timeOfImpact - .3) : d; }
// letak kamera untuk satu pandangan (benda digeser ke bagian layar yang tidak tertutup panel), lalu berapa sinar ke badan mobil yang terhalang
function halang(k, P, az, el, d) {
  const h = k.h + az, ce = Math.cos(el), ux = Math.cos(h), uz = -Math.sin(h), r = d * (S.kx ?? .3); k.titik(...P.t, c); const l = (P.w || 1.8) * .44, bx = c.x + ux * r + Math.sin(h) * ce * d, by = Math.max(k.pos.y + .3, c.y + Math.sin(el) * d), bz = c.z + uz * r + Math.cos(h) * ce * d; let n = 0;
  for (const e of [0, 1, -1]) for (const v of [0, .3]) { a.set(c.x + ux * l * e, c.y + v, c.z + uz * l * e); b.set(bx - a.x, by - a.y, bz - a.z); const L = b.length(); b.multiplyScalar(1 / L); if (sinar(a, b, L)) n += e || v ? 1 : 2; } return n;
}
export const pamer = { get kini() { return S?.id; }, get data() { return S; } };
export function mulaiPamer(k, scene, panel) {
  hentiPamer(); S = { k, scene, panel, id: null, s: 1, az: .75, el: .2, d: k.D.L + 1.6, T: V(0, k.D.H * .44, 0), P: null, t: 0, geser: 0, naik: 0, tahan: 0, pas: 9, copot: 0, R: null };
  const e = { on: false, x: 0, y: 0 }; S.dengar = { pointerdown: v => { if (panel.contains(v.target)) return; e.on = v.pointerId; e.x = v.clientX; e.y = v.clientY; S.tahan = 1e9; }, pointermove: v => { if (e.on !== v.pointerId) return; S.geser -= (v.clientX - e.x) * .0075; S.naik = jepit(S.naik + (v.clientY - e.y) * .005, -.3, .8); e.x = v.clientX; e.y = v.clientY; }, pointerup: v => { if (e.on === v.pointerId) { e.on = false; S.tahan = 4; } } }; S.dengar.pointercancel = S.dengar.pointerup;
  for (const n in S.dengar) addEventListener(n, S.dengar[n], true); kam.sinema = { a: V(), la: V(), dur: 0, fov: 42, tiap: gerak }; fokus('umum'); gerak(0, kam.sinema);
}
export function hentiPamer() { if (!S) return; const k = S.k; for (const n in S.dengar) removeEventListener(n, S.dengar[n], true); S.R?.buang(); k.hantu = 0; k.copot = null; k.nos = 0; k.pamerNeon = 0; k.angkatSp = 0; if (k.motor && P_.o) P_.o.tampil = true; S = null; kam.sinema = null; kam.lompat = true; }
// id: 'umum' atau nama bagian. pasangB: bagian itu baru dipasang, jadi diperlihatkan turun ke tempatnya
export function fokus(id, pasangB) {
  if (!S) return; const k = S.k, sama = S.id === id;
  if (!sama) {
    S.id = id; S.geser = S.naik = 0; const s0 = Math.sin(S.az) >= 0 ? 1 : -1; let best = 1e9; for (const s of [s0, -s0]) { const A = pandang(id, k, s), az = A.az ?? s * .85, d = Math.max(A.d, S.jauh?.(A) || 0); for (const u of [0, .28, -.28, .56, -.56, .9, -.9]) for (const v of [0, .28]) { if (v && u) continue; const n = halang(k, A, az + u, A.el + v, d) + Math.abs(u) * 1.1 + v * 1.4 + (s === s0 ? 0 : .35); if (n < best) { best = n; S.s = s; S.P = { ...A, az: az + u, el: A.el + v }; } } }
    k.hantu = DALAM.has(id) ? 1 : 0; k.pamerNeon = id === 'neon' ? 1 : 0; k.nos = 0; if (id !== 'rem') k.copot = null; S.copot = 0;
  }
  if (!sama || pasangB) { S.R?.buang(); S.R = null; if (BUAT[id]) { const q_ = TENAGA.find(t => t[0] === id), l = jepit(q_ ? tingkat(k, id, q_[6]) : 0, 0, 4), R = new Rakit(); BUAT[id](R, l, k); S.R = R; S.scene.add(R.g); } S.pas = pasangB ? 0 : 9; S.t = 0; }
}
const pantul = u => { u = jepit(u, 0, 1); return u < .62 ? (u / .62) ** 2 : 1 - .16 * Math.sin((u - .62) / .38 * Math.PI) * (1 - u) * 2.2; };
function gerak(dt, C) {
  const { k, P, id } = S, D = k.D; S.t += dt; S.pas += dt; const e = Math.min(1, dt * 4.6) || (C.siap ? 0 : 1); C.siap = 1;
  S.tahan -= dt; if (k.motor && P_.o && P_.mobil === k) P_.o.tampil = false; const goyang = S.tahan > 0 ? 0 : id === 'umum' ? Math.sin(S.t * .42) * .32 : Math.sin(S.t * .55) * .17;
  S.az += sud(P.az + S.geser + goyang - S.az) * e; S.el += (jepit(P.el + S.naik, .02, 1.2) - S.el) * e; S.d += (P.d - S.d) * e; a.set(...P.t); S.T.lerp(a, e);
  // bagian yang diperlihatkan
  const u = pantul(S.pas / .62), jt = (1 - u) * .75; k.angkatSp = id === 'spoiler' ? jt * .6 : 0;
  if (id === 'ban' || id === 'pelek' || id === 'wpelek') k.putar += dt * (S.pas < 1.4 ? 7 * (1 - S.pas / 1.4) + .5 : .5);
  if (id === 'rem' && !k.motor) { S.copot += (1 - S.copot) * Math.min(1, dt * 3.6); const u_ = S.copot; k.copot = { i: k.roda.findIndex((r, i) => i < 2 && Math.sign(r.x) === S.s), x: .42 * Math.min(1, u_ * 1.7), z: .80 * Math.max(0, u_ * 1.55 - .55) }; }
  if (id === 'nitro') k.nos = S.t % 3.4 < 1.1 || S.pas < 1.2 ? Math.max(1, k.naik.nitro || 0) : 0;
  if (S.R) { const g = S.R.g, r = k.roda[0]; let x = 0, y = 0, z = 0, balik = false, sk = 1; const super_ = MB.has(k.jenis), zm = super_ ? -D.L * .24 : Math.min(D.zf ?? D.L * .3, D.L / 2 - .62), be = Math.min(1.12, D.W / 1.85);
    if (k.motor && id !== 'rem') { sk = id === 'nitro' ? .62 : id === 'zirah' ? 1 : .50; y = id === 'nitro' ? .74 : .40; z = id === 'nitro' ? -.42 : .06; } else if (id === 'mesin') { y = D.H * .40; z = zm; sk = be * .92; balik = super_; } else if (id === 'turbo') { y = D.H * .36; z = zm; sk = be * 1.18; balik = super_; } else if (id === 'nitro') { y = Math.max(.52, D.H * .38); z = -D.L / 2 + .78; sk = 1.2; } else if (id === 'rem') { const w = k.roda.find((q_, i) => i < 2 && Math.sign(q_.x) === S.s) || r; x = k.motor ? .075 * S.s : w.x - S.s * .06; y = D.R - w.s; z = w.z; balik = S.s < 0; }
    k.titik(x, y + (id === 'rem' ? 0 : jt), z, g.position); g.quaternion.copy(k.q); if (balik) g.quaternion.multiply(q.setFromAxisAngle(YY, Math.PI)); g.scale.setScalar(sk * (id === 'rem' ? .9 + .1 * u : 1)); if (id === 'mesin') { S.R.kipas.rotation.z += dt * 9; for (const p of S.R.pil) p.rotation.y += dt * 7; g.position.y += Math.sin(S.t * 46) * .0016; } if (S.R.sudu) for (const p of S.R.sudu) p.rotation.x += dt * 16; if (S.R.ck) S.R.ck.rotation.x += dt * (S.pas < 1.6 ? 6 * (1 - S.pas / 1.6) + .5 : .5); }
  // kamera: benda berada di tengah bagian layar yang tidak tertutup panel
  const w = innerWidth, h = innerHeight, asp = w / h, B = S.panel.getBoundingClientRect(), tegak = B.width > w * .85, pw = tegak ? 0 : B.width / w, ph = tegak ? Math.min(.8, B.height / h) : 0, fv = Math.min(92, 42 * (asp < 1 ? 1 + Math.min(.34, (1 - asp) * .62) : 1)), tn = Math.tan(fv * Math.PI / 360), muat = (P.w || 1.8) * 1.10 / (2 * tn * asp * (1 - pw)), tinggi = (P.w || 1.8) * .46 / (2 * tn * (1 - ph)) + .4; C.fov = 42; S.kx = pw * tn * asp; S.jauh = q_ => Math.max((q_.w || 1.8) * 1.10 / (2 * tn * asp * (1 - pw)), (q_.w || 1.8) * .46 / (2 * tn * (1 - ph)) + .4); S.dm = S.dm ? S.dm + (Math.max(muat, tinggi) - S.dm) * e : Math.max(muat, tinggi);
  let d = Math.max(S.d, S.dm); const T = [S.T.x, S.T.y, S.T.z]; d = lega(k, T, S.az, S.el, d); k.titik(...T, c); const A = k.h + S.az, ce = Math.cos(S.el); b.set(Math.sin(A) * ce, Math.sin(S.el), Math.cos(A) * ce); const sx = pw * d * tn * asp, sy = ph * d * tn; c.x += Math.cos(A) * sx; c.z -= Math.sin(A) * sx; c.y -= sy; C.la.copy(c); C.a.copy(c).addScaledVector(b, d); const ym = k.pos.y + .16; if (C.a.y < ym) C.a.y = ym;
}
