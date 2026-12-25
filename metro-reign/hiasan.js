// Barang yang dikenakan warga: topi, caping, helm proyek, ransel, tas belanja, koper, dan payung.
// Letaknya dihitung dari bentuk tiap model, jadi pas di kepala dan punggung yang berbeda ukuran.
import * as THREE from 'three';
import { TB } from './rig.js';
const MAKS = 48, J = {}, V = (x, y, z) => new THREE.Vector3(x, y, z), A = new THREE.Matrix4(), B = new THREE.Matrix4(), C = new THREE.Matrix4(), q = new THREE.Quaternion(), sk = V(1, 1, 1), ps = V(), YY = V(0, 1, 0), w = new THREE.Color(), rnd = Math.random, pilih = a => a[rnd() * a.length | 0];
const WARNA = { topi: [0x1d2430, 0x8d1f24, 0xe8e2d4, 0x2c5a3c, 0x23508c, 0xd9a326, 0x3b3b3e], rimba: [0xb8a27a, 0x5d6b45, 0x2b3038, 0xd8cdb8], caping: [0xd9bd82, 0xcaa869], helm: [0xf2c21b, 0xf3f3ef, 0xe0641f, 0x2f6fc2], ransel: [0x20252c, 0x7a2430, 0x2a4d73, 0x4f5f3a, 0x8a5a2c, 0xc85a2c, 0x5b4a78], belanja: [0xd8c19a, 0xf1efe9, 0xc8463c, 0x3f8f79, 0x24303c], koper: [0x2a211b, 0x4a3324, 0x15181d], payung: [0x1b2733, 0xa82a33, 0x23649a, 0xe0b13a, 0x2f7a5a, 0xefece4, 0x6a3f7a] };
// potongan bentuk: tiap potong punya terang sendiri (1 = warna barang) supaya tali dan pinggiran terlihat
function gabung(L) { const P = [], N = [], K = [], I = []; let o = 0; for (const [g, t] of L) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(t, t, t); } if (g.index) for (const i of g.index.array) I.push(i + o); else for (let i = 0; i < p.count; i++) I.push(i + o); o += p.count; g.dispose(); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); G.setIndex(I); return G; }
const putar = (T, n = 18) => new THREE.LatheGeometry(T.map(([x, y]) => new THREE.Vector2(x, y)), n), kotak = (a, b, c, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(a, b, c, 2, 2, 1).translate(x, y, z), tabung = (r, h, x, y, z, r2 = r) => new THREE.CylinderGeometry(r2, r, h, 8).translate(x, y, z);
const bulat = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) * (1 - k * (x * x * 22 + y * y * 9))); } g.computeVertexNormals(); return g; };
// ukuran topi dalam satuan lebar kepala (jari-jari 1); titik nol di garis topi
const BENTUK = {
  topi: () => { const l = new THREE.CylinderGeometry(1.02, 1.02, .055, 14, 1, false, -.95, 1.9).scale(1, 1, 1.55).translate(0, .03, .22); return [[putar([[1.04, 0], [1.05, .30], [.96, .72], [.62, 1.02], [0, 1.12]]), 1], [l, .82], [putar([[0, 1.17], [.09, 1.14], [.09, 1.09]], 8), .7]]; },
  rimba: () => [[putar([[1.62, -.16], [1.60, -.12], [1.07, .10], [1.05, .72], [.86, 1.0], [0, 1.06]]), 1], [putar([[1.09, .12], [1.09, .28], [1.06, .28]]), .6], [putar([[1.05, .08], [1.60, -.15]]), .55]],
  caping: () => [[putar([[2.55, -.28], [1.7, .22], [.8, .82], [0, 1.42]], 22), 1], [putar([[0, 1.30], [.8, .74], [1.7, .15], [2.52, -.33]], 22), .5], [putar([[2.50, -.34], [2.60, -.29], [2.53, -.24]], 22), .7]],
  helm: () => [[putar([[1.30, -.04], [1.30, .02], [1.12, .06], [1.10, .55], [.88, .95], [.48, 1.16], [0, 1.22]]), 1], [kotak(.22, .10, 1.75, 0, 1.16, 0), .92], [new THREE.CylinderGeometry(1.2, 1.2, .05, 12, 1, false, -.8, 1.6).scale(1, 1, 1.35).translate(0, 0, .22), .95]],
  ransel: () => [[bulat(kotak(.29, .42, .15, 0, 0, -.085), .35), 1], [bulat(kotak(.22, .19, .06, 0, -.09, -.185), .35), .82], [kotak(.20, .012, .02, 0, .02, -.172), .4], [kotak(.045, .40, .016, -.105, .015, .0), .55], [kotak(.045, .40, .016, .105, .015, .0), .55], [kotak(.09, .02, .02, 0, .222, -.06), .5]],
  belanja: () => [[kotak(.27, .32, .10, 0, -.30, 0), 1], [kotak(.275, .05, .104, 0, -.16, 0), .72], [tabung(.006, .15, -.07, -.075, .03), .5], [tabung(.006, .15, .07, -.075, .03), .5], [kotak(.146, .012, .012, 0, -.004, .03), .5]],
  koper: () => [[kotak(.095, .28, .40, 0, -.21, 0), 1], [kotak(.099, .014, .404, 0, -.13, 0), .45], [kotak(.024, .02, .13, 0, -.012, 0), .6], [kotak(.02, .05, .02, 0, -.045, .06), .6], [kotak(.02, .05, .02, 0, -.045, -.06), .6]],
  payung: () => { const g = putar([[.60, .66], [.50, .79], [.32, .90], [.14, .955], [0, .965]], 8).toNonIndexed(); g.computeVertexNormals(); const d = putar([[0, .955], [.14, .945], [.32, .89], [.50, .78], [.60, .655]], 8); return [[g, 1], [d, .55], [tabung(.007, 1.0, 0, .47, 0), .22], [tabung(.014, .12, 0, -.05, 0), .12], [tabung(.004, .06, 0, .99, 0), .22]]; }
};
export function init(scene, pasang) {
  const m = pasang(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: THREE.DoubleSide }), null, 'hiasW'); for (const n in BENTUK) { const I = new THREE.InstancedMesh(gabung(BENTUK[n]()), m, MAKS); I.setColorAt(0, w.set(1, 1, 1)); I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); I.count = 0; I.visible = false; I.frustumCulled = false; I.castShadow = I.receiveShadow = true; I.name = 'hias_' + n; scene.add(I); J[n] = I; } return Object.values(J);
}
// ukuran kepala dan punggung satu model, diukur dari titik-titiknya saat berdiri lurus
const UK = new Map(); function ukuran(o) {
  let u = UK.get(o.nm); if (u) return u; const P = o.M.g.attributes.position.array, n = P.length / 3; let at = -9; for (let i = 0; i < n; i++) if (Math.abs(P[i * 3]) < .12 && P[i * 3 + 1] > at) at = P[i * 3 + 1]; let x0 = 9, x1 = -9, z0 = 9, z1 = -9, pg = 9; const yb = at - .085; for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y > yb - .03 && y < yb + .03 && Math.abs(x) < .16) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } if (Math.abs(x) < .13 && y > at * .70 && y < at * .80) pg = Math.min(pg, z); }
  u = { y: yb, x: (x0 + x1) / 2, z: (z0 + z1) / 2, rx: (x1 - x0) / 2 + .006, rz: (z1 - z0) / 2 + .008, h: at - yb, pg, py: at * .745 }; UK.set(o.nm, u); return u;
}
// pilihan barang untuk satu orang; r = seberapa sering
const BERTOPI = new Set(['w6', 'w15', 'w17', 'w20', 'w21']);
export function pilihHias(o, kerja) { const L = [], a = rnd(), b = rnd(), t = (n, x = pilih(WARNA[n])) => L.push({ n, w: x }); if (kerja) { t('helm'); return L; } const wn = o.wanita; if (BERTOPI.has(o.nm)) { /* model ini sudah memakai penutup kepala */ } else if (a < (wn ? .07 : .20)) t('topi'); else if (a < (wn ? .15 : .26)) t('rimba'); else if (a < (wn ? .17 : .29)) t('caping'); if (b < .20) t('ransel'); else if (b < (wn ? .40 : .27)) t('belanja'); else if (b < (wn ? .42 : .34)) t('koper'); return L.length ? L : null; }
export const warnaPayung = () => pilih(WARNA.payung);
const tulang = (o, j, M) => { const g = j * 4, x = j * 3; q.set(o.G[g], o.G[g + 1], o.G[g + 2], o.G[g + 3]); return M.compose(ps.set(o.X[x], o.X[x + 1], o.X[x + 2]), q, sk.set(1, 1, 1)); };
const KEPALA = new Set(['topi', 'rimba', 'caping', 'helm']);
export const mulai = () => { for (const n in J) J[n].count = 0; }, selesai = () => { for (const n in J) { const m = J[n]; m.visible = m.count > 0; if (m.visible) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } } };
export function gambar(o, cx, cz, jauh) {
  if (!o.tampil || o.bebas || !o.pernah || o.M?.T?.[0]?.m.material.userData.siap === false) return; const dx = o.pos.x - cx, dz = o.pos.z - cz; if (dx * dx + dz * dz > jauh * jauh) return; const s = o.skala, l = s * (o.lebar || 1); C.compose(o.pos, o.miring || q.setFromAxisAngle(YY, o.arah), sk.set(l, s, l));
  for (const h of o.hias) { const m = J[h.n]; if (!m || m.count >= MAKS) continue;
    if (KEPALA.has(h.n) || h.n === 'ransel') { const u = ukuran(o), I = o.d.inv, k = (KEPALA.has(h.n) ? TB.Head : TB.Spine2), t = k * 12; tulang(o, k, A); B.set(I[t], I[t + 1], I[t + 2], I[t + 3], I[t + 4], I[t + 5], I[t + 6], I[t + 7], I[t + 8], I[t + 9], I[t + 10], I[t + 11], 0, 0, 0, 1); A.multiply(B); if (h.n === 'ransel') B.makeTranslation(0, u.py - .05, u.pg - .004); else B.compose(ps.set(u.x, u.y - .012, u.z), q.identity(), sk.set(u.rx, Math.max(.105, u.h * 1.16), u.rz)); A.multiply(B); }
    else { const kn = h.n === 'payung', x = TB[(kn ? 'R' : 'L') + ' Hand'] * 3, f = TB[(kn ? 'R' : 'L') + ' Finger2'] * 3; A.makeTranslation((o.X[x] + o.X[f]) / 2, (o.X[x + 1] + o.X[f + 1]) / 2, (o.X[x + 2] + o.X[f + 2]) / 2); if (kn) A.multiply(B.makeRotationX(.10)); }
    A.premultiply(C); m.setMatrixAt(m.count, A); m.setColorAt(m.count++, w.set(h.w)); }
}
