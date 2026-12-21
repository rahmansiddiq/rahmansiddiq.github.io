// Bangun 3D - pustaka bahan dengan tekstur buatan (canvas), tanpa file gambar
import * as THREE from 'three';

// size = ukuran satu ulangan tekstur di dunia (mm)
export const MATS = [
  { id: 'putih', name: 'Cat putih', col: '#f4f2ee', rough: 0.9, tex: 'plaster', size: 2000 },
  { id: 'plester', name: 'Plester abu', col: '#c9c6bf', rough: 0.95, tex: 'plaster', size: 2000 },
  { id: 'krem', name: 'Cat krem', col: '#e9dcc2', rough: 0.9, tex: 'plaster', size: 2000 },
  { id: 'beton', name: 'Beton ekspos', col: '#a3a19c', rough: 0.9, tex: 'concrete', size: 2400 },
  { id: 'bata', name: 'Bata merah', col: '#b5573a', rough: 0.95, tex: 'brick', size: 1000 },
  { id: 'batu', name: 'Batu alam', col: '#8b8478', rough: 0.95, tex: 'stone', size: 1200 },
  { id: 'kayu', name: 'Kayu', col: '#a5703f', rough: 0.7, tex: 'wood', size: 1500 },
  { id: 'parket', name: 'Lantai parket', col: '#b98a57', rough: 0.55, tex: 'parquet', size: 1200 },
  { id: 'keramik', name: 'Keramik 60x60', col: '#ecebe7', rough: 0.25, tex: 'tile', size: 1200, tileN: 2 },
  { id: 'granit', name: 'Granit abu 60x60', col: '#8d9094', rough: 0.2, tex: 'granite', size: 1200, tileN: 2 },
  { id: 'genteng', name: 'Genteng', col: '#9c4a2f', rough: 0.8, tex: 'rooftile', size: 1200 },
  { id: 'spandek', name: 'Atap metal', col: '#5d6f80', rough: 0.45, metal: 0.6, tex: 'ribbed', size: 1000 },
  { id: 'rumput', name: 'Rumput', col: '#6f9a45', rough: 1, tex: 'grass', size: 3000 },
  { id: 'paving', name: 'Paving blok', col: '#9a9184', rough: 0.95, tex: 'paving', size: 1200 },
  { id: 'aspal', name: 'Aspal', col: '#3d3f42', rough: 0.95, tex: 'asphalt', size: 3000 },
  { id: 'kaca', name: 'Kaca', col: '#9fc6d8', rough: 0.05, metal: 0.1, opacity: 0.32 },
  { id: 'air', name: 'Air kolam', col: '#3c8fb3', rough: 0.08, opacity: 0.7, tex: 'water', size: 3000 },
  { id: 'baja', name: 'Baja / besi', col: '#6c7177', rough: 0.4, metal: 0.85 },
  { id: 'alumunium', name: 'Aluminium', col: '#c4c8cc', rough: 0.3, metal: 0.9 },
  { id: 'hitam', name: 'Hitam doff', col: '#2a2b2d', rough: 0.8 },
  { id: 'abu', name: 'Abu tua', col: '#5f646b', rough: 0.8 },
  { id: 'merah', name: 'Merah', col: '#c84a3d', rough: 0.6 },
  { id: 'oranye', name: 'Oranye', col: '#e58a3a', rough: 0.6 },
  { id: 'kuning', name: 'Kuning', col: '#e8c547', rough: 0.6 },
  { id: 'hijau', name: 'Hijau', col: '#4e9a6a', rough: 0.6 },
  { id: 'toska', name: 'Toska', col: '#3aa6a0', rough: 0.6 },
  { id: 'biru', name: 'Biru', col: '#3f73c4', rough: 0.6 },
  { id: 'ungu', name: 'Ungu', col: '#7c5cc4', rough: 0.6 }
];
export const matById = id => MATS.find(m => m.id === id) || MATS[0];

// --- derau sederhana berbenih ---
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function noiseField(n, seed, oct = 4) {
  const r = rng(seed), out = new Float32Array(n * n);
  for (let o = 0; o < oct; o++) {
    const g = 4 << o, grid = []; for (let i = 0; i < (g + 1) * (g + 1); i++) grid.push(r());
    for (let i = 0; i <= g; i++) grid[i * (g + 1) + g] = grid[i * (g + 1)]; for (let j = 0; j <= g; j++) grid[g * (g + 1) + j] = grid[j];
    const amp = 1 / (1 << o);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = x / n * g, fy = y / n * g, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = grid[iy * (g + 1) + ix], b = grid[iy * (g + 1) + ix + 1], c = grid[(iy + 1) * (g + 1) + ix], d = grid[(iy + 1) * (g + 1) + ix + 1];
      out[y * n + x] += ((a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy) * amp;
    }
  }
  let mn = Infinity, mx = -Infinity; for (const v of out) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - mn) / (mx - mn || 1);
  return out;
}
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function paint(kind, m, N = 512) {
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'); const base = hex(m.col);
  const img = g.createImageData(N, N), d = img.data;
  const nz = noiseField(N, kind.length * 977 + 13, 5);
  const put = (i, c, k) => { d[i * 4] = Math.max(0, Math.min(255, c[0] * k)); d[i * 4 + 1] = Math.max(0, Math.min(255, c[1] * k)); d[i * 4 + 2] = Math.max(0, Math.min(255, c[2] * k)); d[i * 4 + 3] = 255; };
  const r = rng(kind.length * 31 + 7);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, n = nz[i];
    let k = 1, c = base;
    switch (kind) {
      case 'plaster': k = 0.95 + n * 0.08 + (r() - 0.5) * 0.03; break;
      case 'concrete': { k = 0.85 + n * 0.25 + (r() - 0.5) * 0.06; if (r() < 0.002) k *= 0.6; const ty = (y % (N / 2)); if (ty < 2) k *= 0.85; break; }
      case 'brick': { // bata 230x70 + nat 10, size 1000 mm -> 12 lapis
        const rows = 12, rh = N / rows, row = Math.floor(y / rh), off = (row % 2) * (N / 8), bx = ((x + off) % (N / 4));
        const mortar = (y % rh) < rh * 0.14 || bx < N / 4 * 0.05;
        if (mortar) { c = [205, 200, 190]; k = 0.9 + n * 0.1; }
        else { const v = ((row * 7 + Math.floor((x + off) / (N / 4)) * 13) % 9) / 9; k = 0.82 + v * 0.25 + n * 0.12 + (r() - 0.5) * 0.06; }
        break;
      }
      case 'stone': { const cell = noiseField.cache || (noiseField.cache = noiseField(N, 99, 3)); const v = cell[i]; k = 0.7 + v * 0.5 + (r() - 0.5) * 0.08; if (Math.abs(v - 0.5) < 0.012 || Math.abs(v - 0.3) < 0.01 || Math.abs(v - 0.72) < 0.01) k = 0.45; break; }
      case 'wood': { const t = Math.sin((y / N * 40 + n * 6) * Math.PI) * 0.5 + 0.5; k = 0.78 + t * 0.22 + (r() - 0.5) * 0.04; break; }
      case 'parquet': { const pw = N / 8, col = Math.floor(x / pw), off = (col % 2) * N / 3, py = (y + off) % (N / 2); const t = Math.sin(((x % pw) / pw * 6 + n * 4) * Math.PI) * 0.5 + 0.5; k = 0.8 + t * 0.15 + (col * 37 % 7) / 50; if ((x % pw) < 1.5 || py < 1.5) k = 0.55; break; }
      case 'tile': { const tn = m.tileN || 2, tw = N / tn; k = 0.97 + n * 0.04; if ((x % tw) < 2 || (y % tw) < 2) { c = [190, 188, 182]; k = 1; } break; }
      case 'granite': { const tn = m.tileN || 2, tw = N / tn; k = 0.82 + n * 0.2 + (r() < 0.25 ? (r() - 0.5) * 0.5 : 0); if ((x % tw) < 2 || (y % tw) < 2) { c = [70, 72, 75]; k = 1; } break; }
      case 'rooftile': { const rows = 4, rh = N / rows, ry = y % rh, w = Math.sin((x / N * 8) * Math.PI * 2) * 0.5 + 0.5; k = 0.75 + w * 0.3 - (ry / rh) * 0.15 + n * 0.08; if (ry < 3) k = 0.45; break; }
      case 'ribbed': { const w = Math.sin((x / N * 4) * Math.PI * 2); k = 0.82 + (w > 0.6 ? 0.2 : w * 0.06) + n * 0.04; break; }
      case 'grass': { k = 0.65 + n * 0.45 + (r() - 0.5) * 0.35; c = [base[0] * (0.9 + n * 0.2), base[1], base[2] * (0.8 + r() * 0.3)]; break; }
      case 'paving': { const bw = N / 6, bh = N / 12, row = Math.floor(y / bh), off = (row % 2) * bw / 2, bx = (x + off) % bw; k = 0.85 + n * 0.2 + (r() - 0.5) * 0.08 + ((row * 5 + Math.floor((x + off) / bw) * 3) % 4) / 30; if (bx < 2 || (y % bh) < 2) k = 0.55; break; }
      case 'asphalt': k = 0.75 + n * 0.25 + (r() - 0.5) * 0.4; break;
      case 'water': k = 0.85 + n * 0.3; break;
      default: k = 1;
    }
    put(i, c, k);
  }
  g.putImageData(img, 0, 0);
  return cv;
}

const texCache = new Map();
export function texFor(m) {
  if (!m.tex || typeof document === 'undefined') return null;
  if (texCache.has(m.id)) return texCache.get(m.id);
  const t = new THREE.CanvasTexture(paint(m.tex, m));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const k = 1000 / (m.size || 1000); t.repeat.set(k, k); // uv dalam meter
  texCache.set(m.id, t); return t;
}
// gambar kecil untuk tombol palet
export function swatchURL(m) {
  if (!m.tex) return null;
  const t = texFor(m); const src = t.image, c = document.createElement('canvas'); c.width = c.height = 64;
  c.getContext('2d').drawImage(src, 0, 0, 512 * Math.min(1, (m.size || 1000) / 2000), 512 * Math.min(1, (m.size || 1000) / 2000), 0, 0, 64, 64);
  return c.toDataURL();
}
