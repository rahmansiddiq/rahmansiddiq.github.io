// Mulut jalan yang aspalnya dulu bertumpuk (dua atau tiga lapis dengan tinggi berbeda) disatukan menjadi satu permukaan halus.
// simpang.json dibuat di luar permainan: per petak dan per potongan pijakan tertulis segitiga yang dibuang dan segitiga penggantinya.
import * as THREE from 'three';
let D = null; export const siapkanSimpang = d => { D = d; };
const buangan = h => { const S = new Set(); let n = 0; h.forEach((q, i) => { n = i ? n + q : q; S.add(n); }); return S; };
// petak gambar: larik berjalin p(4) u(2) n(4) c(4), sama dengan hasil tambalPetak
export function rapikanPetak(G, nm, g, ox, oz) {
  if (!D) return; const A = G.attributes, p = A.position.data.array, u = A.aF.data.array, n = A.normal.data.array, c = A.aC.data.array, I = G.index.array, nv = A.position.count, q = D.v[[nm, g, ox, oz, I.length / 3, nv].join('|')]; if (!q) return; /* satu kotak bisa berisi beberapa petak: jumlah segitiga dan titiknya ikut menjadi kunci */
  const S = buangan(q.h), J = []; for (let i = 0; i < I.length; i += 3) if (!S.has(i / 3)) J.push(I[i], I[i + 1], I[i + 2]); for (const t of q.t) J.push(nv + t);
  const m = q.p.length / 3, N = nv + m, p2 = new Int16Array(N * 4), u2 = new Int16Array(N * 2), n2 = new Int8Array(N * 4), c2 = new Uint8Array(N * 4); p2.set(p.subarray(0, nv * 4)); u2.set(u.subarray(0, nv * 2)); n2.set(n.subarray(0, nv * 4)); c2.set(c.subarray(0, nv * 4));
  for (let i = 0; i < m; i++) { const a = nv + i, k = q.i[i] * 11, P = q.a; p2.set([q.p[i * 3], q.p[i * 3 + 1], q.p[i * 3 + 2], P[k + 10]], a * 4); u2.set([P[k + 8], P[k + 9]], a * 2); n2.set([P[k], P[k + 1], P[k + 2], P[k + 3]], a * 4); c2.set([P[k + 4], P[k + 5], P[k + 6], P[k + 7]], a * 4); }
  const ib = (a, k) => new THREE.InterleavedBuffer(a, k), at = (b, k, o, m) => new THREE.InterleavedBufferAttribute(b, k, o, m), P = ib(p2, 4), U = ib(u2, 2), M = ib(n2, 4), C = ib(c2, 4); G.setAttribute('position', at(P, 3, 0, false)); G.setAttribute('aS', at(P, 1, 3, false)); G.setAttribute('aF', at(U, 2, 0, false)); G.setAttribute('normal', at(M, 3, 0, true)); G.setAttribute('aL', at(M, 1, 3, false)); G.setAttribute('aC', at(C, 3, 0, true)); G.setAttribute('aO', at(C, 1, 3, true)); G.setIndex(new THREE.BufferAttribute(N > 65535 ? new Uint32Array(J) : new Uint16Array(J), 1));
}
// pijakan: V titik, I indeks setelah tambalFisik
export function rapikanPijakan(V, I, kunci) {
  const q = D?.f[kunci]; if (!q) return [V, I]; const nv = V.length / 3; if (I.length !== q.n[0] * 3 || nv !== q.n[1]) { console.warn('pijakan simpang tidak cocok', kunci, I.length / 3, nv, q.n); return [V, I]; }
  const S = buangan(q.h), J = []; for (let i = 0; i < I.length; i += 3) if (!S.has(i / 3)) J.push(I[i], I[i + 1], I[i + 2]); for (const t of q.t) J.push(nv + t); const k = J.length ? q.p : [0, -9000, 0, 128, -9000, 0, 0, -9000, 128]; if (!J.length) J.push(nv, nv + 2, nv + 1); /* potongan yang habis tetap butuh satu segitiga, jauh di bawah tanah */ const V2 = new Float32Array(V.length + k.length); V2.set(V); for (let i = 0; i < k.length; i++) V2[V.length + i] = k[i] / 128; return [V2, new Uint32Array(J)];
}
