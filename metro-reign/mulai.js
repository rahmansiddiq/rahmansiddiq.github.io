// Urutan buka: muat aset, menu utama, lalu permainan.
import { APP } from './aplikasi.js';
import { pulihkanAwet } from './awet.js';
import { siapBahasa } from './bahasa.js';
(async () => {
  let UI, tl; try { await pulihkanAwet(); } catch { } try { await siapBahasa(); } catch { }
  try { UI = await import('./antarmuka.js'); tl = setInterval(UI.gantiKiat, 5200); UI.gantiKiat(); const t = document.createElement('canvas').getContext('webgl2'); if (!t) { UI.galat({ android: 'HP ini belum mendukung WebGL 2. Coba perbarui Android System WebView dan Chrome lewat Play Store.', windows: 'Kartu grafis laptop ini belum mendukung WebGL 2. Coba perbarui driver kartu grafis, lalu buka lagi.' }[APP?.jenis] || 'Peramban ini belum mendukung WebGL 2. Coba Chrome, Edge, atau Safari versi terbaru.'); return; } t.getExtension('WEBGL_lose_context')?.loseContext(); const Mn = await import('./main.js'); await Mn.buka(); } catch (e) { console.error(e); if (!UI) { const k = document.getElementById('kiat'); if (k) k.textContent = 'Gagal memuat. Periksa koneksi lalu buka lagi.'; return; } UI.galat('Gagal memuat: ' + (e?.message || e) + '. Periksa koneksi lalu muat ulang.'); } finally { clearInterval(tl); }
})();
