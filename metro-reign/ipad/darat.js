// Tempat berpijak untuk pemain yang dipindahkan ke sebuah titik di peta (kode LOMPATKETUJUAN dan taksi).
// Dipanggil sesudah wilayah tujuan dimuat dan tanahnya terpasang. Hasil [x, y, z]: tepat di titiknya kalau bisa dipijak, selain itu tepi jalan terdekat. Tidak pernah atap, air, atau dalam tembok.
import * as THREE from 'three';
import { W, RP, lantai, sinar } from './fisika.js';
import { jalurTerdekat } from './lalu.js';
const a = new THREE.Vector3(), b = new THREE.Vector3(), TURUN = { x: 0, y: -1, z: 0 }, NAIK = { x: 0, y: 1, z: 0 };
const tanah = h => h.collider.shapeType() === RP.ShapeType.TriMesh; // jalan, trotoar, dan medan; gedung dan benda berbentuk lain
const lega = (x, y, z) => { for (const t of [.5, 1.35]) for (let i = 0; i < 8; i++) if (sinar({ x, y: y + t, z }, { x: Math.sin(i * .7854), y: 0, z: Math.cos(i * .7854) }, .6)) return false; return !sinar({ x, y: y + .4, z }, NAIK, 1.7); };
// yj: tinggi jalan terdekat, tol: beda tinggi yang masih wajar di jarak itu
function pijak(x, z, yj, tol, dekat) {
  const h = sinar({ x, y: yj + 160, z }, TURUN, 340); if (!h) return null; let y = yj + 160 - h.timeOfImpact; if (tanah(h) && Math.abs(y - yj) <= tol) return y > .45 && lega(x, y, z) ? y : null;
  if (!dekat) return null; const q = sinar({ x, y: yj + tol + 1.2, z }, TURUN, tol * 2 + 2.4); if (!q || !tanah(q)) return null; y = yj + tol + 1.2 - q.timeOfImpact; return y > .45 && Math.abs(y - yj) <= tol && lega(x, y, z) ? y : null; /* di bawah jalan layang, stasiun, atau tajuk pohon */
}
export function darat(x, z, yt) {
  if (yt != null) for (const q of [0, 1.5, 3, 4.5, 6]) for (let i = 0; i < (q ? 12 : 1); i++) { // penanda yang tingginya sudah diketahui, misalnya di dermaga
    const X = x + Math.sin(i * .5236) * q, Z = z + Math.cos(i * .5236) * q, y = lantai(X, Z, yt + .6); if (y > .45 && Math.abs(y - yt) < (q ? .5 : 1.4) && lega(X, y, Z)) return [X, y, Z];
  }
  const [L, s, d] = jalurTerdekat(x, z); if (!L) return null; const w = L.r.w / 2, coba = (X, Z) => { const [J, u, e] = jalurTerdekat(X, Z); J.g.di(u, a, b); const j = Math.max(0, e - J.r.w / 2); const y = pijak(X, Z, a.y, .7 + .12 * j, j < 5); return y == null ? null : [X, y, Z]; };
  let r = coba(x, z); if (r) return r; for (const q of [1.5, 3, 5]) for (let i = 0; i < 10; i++) if (r = coba(x + Math.sin(i * .6283) * q, z + Math.cos(i * .6283) * q)) return r;
  // tepi jalan terdekat: trotoarnya dulu, lalu pinggir aspal. Di jembatan, tol, dan jalan bukit hanya di dalam badan jalan
  const layang = ['tol', 'jembatan', 'bukit'].includes(L.r.k); for (const g of [0, 6, -6, 12, -12, 20, -20, 32, -32]) { L.g.di(Math.max(3, Math.min(L.g.L - 3, s + g)), a, b); const X = a.x, Y = a.y, Z = a.z, l = Math.hypot(b.x, b.z) || 1, bx = b.x / l, bz = b.z / l, of = L.r.g.dekat(X, Z)[1]; for (const e of layang ? [w - of - 1.3] : [w - of + 2.2, w - of + 1.2, w - of - 1.2]) { const x2 = X + bz * e, z2 = Z - bx * e, y = pijak(x2, z2, Y, 1.1, true); if (y != null) return [x2, y, z2]; } }
  L.g.di(Math.max(3, Math.min(L.g.L - 3, s)), a, b); const y = lantai(a.x, a.z, a.y + .5); return [a.x, Math.abs(y - a.y) < 1.5 ? y : a.y + .1, a.z];
}
