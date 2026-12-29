// Baju renang dan piyama para pacar. Badannya satu untuk semua, kepala dan rambutnya diambil dari model tiap orang,
// lalu kulit dan kain diwarnai di sini. Hanya dimuat saat dipakai: mandi, berendam, tidur, dan malam berdua.
import * as THREE from 'three';
import * as Bm from './bumi.js';
import * as Rg from './rig.js';
import { hp } from './mutu.js';
import { KUAL } from './inti.js';
// kulit, lalu [kain utama, lis, celana] untuk baju renang dan piyama
const WARNA = {
  alya: ['#d09a74', ['#a3152f', '#f0d9a0', '#7f1026'], ['#8a3346', '#f3e3d0', '#8a3346']], kirana: ['#c79069', ['#0f6b50', '#d9b56a', '#0c4a38'], ['#2f5d50', '#ead9b0', '#2f5d50']], bianca: ['#cf9871', ['#f0ece2', '#1f4a7a', '#1f4a7a'], ['#dfe6ec', '#1f4a7a', '#9fb4c8']], reina: ['#d3a07c', ['#17171b', '#b8bcc4', '#17171b'], ['#2a2a31', '#b8bcc4', '#2a2a31']], intan: ['#cb946c', ['#22344f', '#e6dcc8', '#22344f'], ['#c9bfae', '#22344f', '#c9bfae']],
  ayu: ['#c28a61', ['#178a84', '#efc96a', '#0f5f5c'], ['#7fb3a6', '#f4ead0', '#7fb3a6']], sari: ['#d3a07a', ['#4f83b8', '#f4f7f8', '#2c5480'], ['#a9c3dc', '#f4f7f8', '#a9c3dc']], nadia: ['#b98058', ['#5b3596', '#e58ad0', '#2c1a50'], ['#6a5490', '#e6d8f4', '#6a5490']], dinda: ['#d9a884', ['#d8643a', '#fbe3b4', '#b04a2a'], ['#e8c9a6', '#a8492f', '#e8c9a6']], p8: ['#bc815c', ['#e0a52c', '#20242a', '#20242a'], ['#59636e', '#e0a52c', '#59636e']] };
export const kunci = (model, jenis) => model + '+' + jenis, adaBaju = model => !!WARNA[model];
const L4 = (n, o, z) => { o += n * 6; const u = o; o += n * 4; const a = o; o += n * 3; const i = o; o += n * 4; const w = o; o += n * 4; o += (4 - (o - z) % 4) % 4; return [u, a, i, w, o]; };
const baca = (d, m) => { const n = d.nv, [u, a, i, w, x] = L4(n, d.o, d.o), p = new Int16Array(m, d.o, n * 3), P = new Float32Array(n * 3); for (let k = 0; k < n * 3; k++) P[k] = p[k] / 16384; return { P, U: new Uint16Array(m, u, n * 2), N: new Int8Array(m, a, n * 3), sI: new Uint8Array(m, i, n * 4), sW: new Uint8Array(m, w, n * 4), I: new Uint16Array(m, x, d.ni) }; };
const janji = {}, bentuk = nm => janji[nm] ||= Promise.all([Bm.ambil(`pc_${nm}.json`, 'json'), Bm.ambil(`pc_${nm}.bin`)]).then(([d, m]) => ({ d, ...baca(d, m) })).catch(e => { delete janji[nm]; throw e; });
// kepala dan rambut memakai sepertiga kanan gambar; bagian badan yang lama dibuang
function kepala(nm) { const g = Rg.bentukModel(nm).g, A = n => g.attributes[n].array, U = A('uv'), I = g.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (U[I[i] * 2] > 43690 && U[I[i + 1] * 2] > 43690 && U[I[i + 2] * 2] > 43690) J.push(I[i], I[i + 1], I[i + 2]); const no = new Map(), L = []; const X = J.map(v => { let k = no.get(v); if (k === undefined) { no.set(v, k = L.length); L.push(v); } return k; }); const amb = (a, n, T) => { const o = new T(L.length * n); L.forEach((v, k) => { for (let e = 0; e < n; e++) o[k * n + e] = a[v * n + e]; }); return o; }; return { P: amb(A('position'), 3, Float32Array), U: amb(U, 2, Uint16Array), N: amb(A('normal'), 3, Int8Array), sI: amb(A('sI'), 4, Uint8Array), sW: amb(A('sW'), 4, Uint8Array), I: X }; }
export async function siap(G, model, jenis) { // menyiapkan model orang ini dengan baju jenis itu; hasil: nama modelnya, atau null kalau gagal dimuat
  const k = kunci(model, jenis); if (!WARNA[model]) return null; try {
    if (!Rg.adaModel(k)) { const [b] = await Promise.all([bentuk(jenis), G.siapModel([model])]), q = model === 'p8' ? await bentuk('kmaya') : kepala(model); if (!Rg.adaModel(k)) { const n = q.P.length / 3, sb = (x, y, T) => { const o = new T(x.length + y.length); o.set(x); o.set(y, x.length); return o; }, I = new Uint16Array(q.I.length + b.I.length); I.set(q.I); for (let i = 0; i < b.I.length; i++) I[q.I.length + i] = b.I[i] + n; Rg.initRig.pasang(k, b.d, { P: sb(q.P, b.P, Float32Array), U: sb(q.U, b.U, Uint16Array), N: sb(q.N, b.N, Int8Array), sI: sb(q.sI, b.sI, Uint8Array), sW: sb(q.sW, b.sW, Uint8Array), I }); } }
    await G.siapModel([k]); return k; } catch (e) { console.warn('baju', e); return null; }
}
const warna = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// gambar model: badan diwarnai di kiri (2/3), kepala asli di kanan (1/3)
export async function lukis(nm, mat) {
  const [model, jenis] = nm.split('+'), my = model === 'p8', s = KUAL.orang * (hp ? .67 : 1), W = Math.round(2304 * s), H = Math.round(1536 * s), kx = Math.round(W * 2 / 3), nW = Math.round(1536 * KUAL.orang), nH = Math.round(nW * 2 / 3), nx = Math.round(nW * 2 / 3), [kl, br, py] = WARNA[model], C = [kl, ...(jenis === 'renang' ? br : py)].map(warna);
  try {
    const [b, t, q, nb, nq] = await Promise.all([Bm.gambar(`o_${jenis}.webp`, kx, H), Bm.gambar(`k_${jenis}.webp`, kx, H), my ? Bm.gambar('o_kmaya.webp', W - kx, H) : Bm.gambar(`o_${model}.webp`, W, H), Bm.gambar(`n_${jenis}.webp`, nx, nH), Bm.gambar(`n_${model}.webp`, nW, nH)]);
    const d = b.x.getImageData(0, 0, kx, H), a = d.data, m = t.data(), [K0, A0, B0, C0] = C; for (let i = 0; i < a.length; i += 4) { const u = m[i] / 255, v = m[i + 1] / 255, w = m[i + 2] / 255, z = Math.max(0, 1 - u - v - w), g = a[i] / 165; for (let e = 0; e < 3; e++) a[i + e] = a[i + e] / 200 * K0[e] * z + g * (A0[e] * u + B0[e] * v + C0[e] * w); }
    const kv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, [c, x] = kv(W, H); if (my) x.drawImage(q.c, kx, 0); else x.drawImage(q.c, kx, 0, W - kx, H, kx, 0, W - kx, H); x.putImageData(d, 0, 0);
    const [n, y] = kv(nW, nH); y.drawImage(nq.c, nx, 0, nW - nx, nH, nx, 0, nW - nx, nH); y.drawImage(nb.c, 0, 0); const jadi = (c, sr) => { const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = sr ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = KUAL.aniso || 4; return t; };
    mat.map.dispose(); mat.normalMap.dispose(); mat.map = jadi(c, true); mat.normalMap = jadi(n); mat.needsUpdate = true; mat.userData.siap = true;
  } catch (e) { console.warn('baju', e); mat.userData.siap = true; }
}
