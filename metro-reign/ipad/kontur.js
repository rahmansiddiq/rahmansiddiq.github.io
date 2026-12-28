// Kontur tanah: beda tinggi kota di atas garis dasar lama (petak 4 m, sama persis dengan alat pembuat petanya). naik(x, z) = berapa meter tanah di sana terangkat.
import * as THREE from 'three';
export const X0 = -2000, Z0 = -1300, S = 4; let G = null, NX = 2, NZ = 2;
export function pasangKontur(B) { const [a, b] = new Uint32Array(B, 0, 2), d = new Int16Array(B, 8, a * b); NX = a; NZ = b; G = new Float32Array(a * b); for (let j = 0; j < b; j++) { let h = 0; for (let i = 0; i < a; i++) { h += d[j * a + i]; G[j * a + i] = h / 256; } } }
export function naik(x, z) { if (!G) return 0; const i = (x - X0) / S, j = (z - Z0) / S; if (!(i >= 0 && j >= 0 && i < NX - 1 && j < NZ - 1)) return 0; const a = i | 0, b = j | 0, u = i - a, v = j - b, k = b * NX + a; return (G[k] * (1 - u) + G[k + 1] * u) * (1 - v) + (G[k + NX] * (1 - u) + G[k + NX + 1] * u) * v; }
// untuk shader: tinggi tanah dibaca di titik sudut supaya cahaya lampu jalan dan bayangan gedung mengikuti lereng
export function teksturKontur() { const h = new Uint16Array(NX * NZ); if (G) for (let i = 0; i < h.length; i++) h[i] = THREE.DataUtils.toHalfFloat(G[i]); const t = new THREE.DataTexture(h, NX, NZ, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export const ukuran = () => [X0 - S / 2, Z0 - S / 2, 1 / (NX * S), 1 / (NZ * S)];
