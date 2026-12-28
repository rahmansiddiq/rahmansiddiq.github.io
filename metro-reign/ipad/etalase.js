// Gambar kecil ikan untuk buku ikan di HP: dilukis sekali dengan proyeksi samping sederhana, tanpa kartu grafis.
import { IKAN } from './pancing.js';
import { RUPA } from './ikan3d.js';
import { ambil } from './bumi.js';
export function lukisIkan(L) { for (const c of L) { const r = RUPA[IKAN[+c.dataset.ikan][0]]; if (!r) continue; ambil(`ikank_${r[0]}.webp`, 'blob').then(async b => { const u = URL.createObjectURL(b), g = new Image(); g.onload = () => { const W = c.width, H = c.height, s = Math.min((W - 4) / g.width, (H - 4) / g.height), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(g, (W - g.width * s) / 2, (H - g.height * s) / 2, g.width * s, g.height * s); URL.revokeObjectURL(u); }; g.src = u; }).catch(() => { }); } }
