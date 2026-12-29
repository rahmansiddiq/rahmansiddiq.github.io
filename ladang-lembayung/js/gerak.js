// Klip gerak buatan animator (mesh2motion, CC0), sudah dipindah ke rangka tokoh. Pose = 16 putaran lokal, geser pinggul, geser bahu, kepal jari.
import { ambilBin } from './inti.js';
export const KLIP = {}, NP = 75;
export async function muatGerak() { const b = await ambilBin('gerak.bin'), h = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h))); for (const n in J) KLIP[n] = { ...J[n], a: new Int16Array(b, 4 + h + J[n].o, J[n].n * NP) }; }
// ambil pose klip k pada waktu t (detik)
export function contoh(k, t, o) {
  const m = k.n - 1; let f = t / k.d; f = k.u ? (f - Math.floor(f)) * m : Math.min(1, Math.max(0, f)) * m; let i = Math.floor(f); if (i >= m) i = m - 1; const u = f - i, A = k.a, p = i * NP, q = p + NP;
  for (let b = 0; b < 64; b += 4) { const w = u / 32767, v = (1 - u) / 32767; let x = A[p + b] * v + A[q + b] * w, y = A[p + b + 1] * v + A[q + b + 1] * w, z = A[p + b + 2] * v + A[q + b + 2] * w, s = A[p + b + 3] * v + A[q + b + 3] * w; const l = 1 / Math.sqrt(x * x + y * y + z * z + s * s); o[b] = x * l; o[b + 1] = y * l; o[b + 2] = z * l; o[b + 3] = s * l; }
  for (let b = 64; b < NP; b++) o[b] = (A[p + b] * (1 - u) + A[q + b] * u) / 16000; return o;
}
// campur pose a menuju b sebesar w (per tulang dikali topeng M)
export function baur(a, b, w, M) {
  for (let i = 0; i < 16; i++) { const k = M ? w * M[i] : w; if (k <= 0) continue; const o = i * 4, d = a[o] * b[o] + a[o + 1] * b[o + 1] + a[o + 2] * b[o + 2] + a[o + 3] * b[o + 3], s = d < 0 ? -k : k, r = 1 - k, x = a[o] * r + b[o] * s, y = a[o + 1] * r + b[o + 1] * s, z = a[o + 2] * r + b[o + 2] * s, v = a[o + 3] * r + b[o + 3] * s, l = 1 / Math.sqrt(x * x + y * y + z * z + v * v); a[o] = x * l; a[o + 1] = y * l; a[o + 2] = z * l; a[o + 3] = v * l; }
  const h = M ? w * M[16] : w, c = M ? w * M[17] : w; for (let i = 64; i < 67; i++) a[i] += (b[i] - a[i]) * h; for (let i = 67; i < NP; i++) a[i] += (b[i] - a[i]) * c; return a;
}
// topeng tubuh atas: kaki dan pinggul tetap berjalan
export const ATAS = [0, .55, .85, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1];
// lebarkan ayunan satu tulang
export function lebih(a, i, k) { const o = i * 4, w = Math.min(1, Math.abs(a[o + 3])), h = Math.acos(w), s = Math.sin(h); if (s < 1e-4) return; const n = Math.sin(h * k) / s * (a[o + 3] < 0 ? -1 : 1); a[o] *= n; a[o + 1] *= n; a[o + 2] *= n; a[o + 3] = Math.cos(h * k); }
// tambah putaran lokal kecil (kanan): q = q * (x,y,z radian)
export function putar(a, i, x, y, z) { const o = i * 4, hx = x / 2, hy = y / 2, hz = z / 2, cx = Math.cos(hx), sx = Math.sin(hx), cy = Math.cos(hy), sy = Math.sin(hy), cz = Math.cos(hz), sz = Math.sin(hz), bx = sx * cy * cz + cx * sy * sz, by = cx * sy * cz - sx * cy * sz, bz = cx * cy * sz - sx * sy * cz, bw = cx * cy * cz + sx * sy * sz, X = a[o], Y = a[o + 1], Z = a[o + 2], W = a[o + 3]; a[o] = W * bx + X * bw + Y * bz - Z * by; a[o + 1] = W * by - X * bz + Y * bw + Z * bx; a[o + 2] = W * bz + X * by - Y * bx + Z * bw; a[o + 3] = W * bw - X * bx - Y * by - Z * bz; }
