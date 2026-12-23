// Urutan buka: muat aset, menu utama, lalu permainan.
import * as UI from './antarmuka.js';
import { APP } from './aplikasi.js';
const tl = setInterval(UI.gantiKiat, 5200); UI.gantiKiat();
(async () => {
  try { const t = document.createElement('canvas').getContext('webgl2'); if (!t) { UI.galat({ android: 'HP ini belum mendukung WebGL 2. Coba perbarui Android System WebView dan Chrome lewat Play Store.', windows: 'Kartu grafis laptop ini belum mendukung WebGL 2. Coba perbarui driver kartu grafis, lalu buka lagi.' }[APP?.jenis] || 'Peramban ini belum mendukung WebGL 2. Coba Chrome, Edge, atau Safari versi terbaru.'); return; } t.getExtension('WEBGL_lose_context')?.loseContext(); const Mn = await import('./main.js'); await Mn.buka(); } catch (e) { console.error(e); UI.galat('Gagal memuat: ' + (e?.message || e) + '. Periksa koneksi lalu muat ulang.'); } finally { clearInterval(tl); }
})();
