// Pilihan kualitas gambar: lima tingkat, otomatis, dan setelan per bagian. Hampir semua berlaku langsung tanpa memuat ulang.
import { KUAL } from './inti.js';
const ua = navigator.userAgent; export const tablet = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), hp = !tablet && /Android|iPhone|Mobile/i.test(ua), perangkat = hp ? 'hp' : tablet ? 'tablet' : 'komputer';
// setiap bagian punya tingkat sendiri; tingkat keseluruhan hanya memilih kombinasinya
export const BAGIAN = {
  aa: { mati: { aa: 'mati' }, fxaa: { aa: 'fxaa' }, taa: { aa: 'taa' }, msaa: { aa: 'msaa4' } },
  bayangan: { rendah: { bay: 1024, bayJ: 1024, tap: 1, kaskade: 2 }, sedang: { bay: 1536, bayJ: 1536, tap: 4, kaskade: 2 }, tinggi: { bay: 2048, bayJ: 2048, bayT: 2048, tap: 9, kaskade: 3 }, ultra: { bay: 4096, bayJ: 3072, bayT: 3072, tap: 9, kaskade: 3 } },
  detail: { rendah: { jarak: .55, aniso: 2 }, sedang: { jarak: .8, aniso: 4 }, tinggi: { jarak: 1.05, aniso: 8 }, ultra: { jarak: 1.5, aniso: 16 } },
  kota: { sepi: { mobil: 14, motor: 4, parkir: 14, warga: 20, fisikMobil: 27, polisi: 4 }, sedang: { mobil: 24, motor: 7, parkir: 22, warga: 36, fisikMobil: 32, polisi: 5 }, ramai: { mobil: 36, motor: 10, parkir: 34, warga: 56, fisikMobil: 36, polisi: 5 }, padat: { mobil: 46, motor: 13, parkir: 44, warga: 78, fisikMobil: 40, polisi: 5 } },
  pantulan: { rendah: { pantul: 32, sekitar: 0, ssr: 0 }, sedang: { pantul: 64, sekitar: 4, ssr: 0 }, tinggi: { pantul: 128, sekitar: 2, ssr: 1 }, ultra: { pantul: 256, sekitar: 1, ssr: 2 } },
  rumput: { mati: { rumput: 0 }, sedang: { rumput: 1 }, tinggi: { rumput: 2 }, ultra: { rumput: 3 } },
  efek: { rendah: { ao: 0, sinar: 0, fokus: 0, halus: false, mekar: 4, besar: 0 }, sedang: { ao: 1, sinar: 1, fokus: 1, halus: true, mekar: 5, besar: 1 }, tinggi: { ao: 1, sinar: 1, fokus: 1, halus: true, mekar: 5, besar: 1 }, ultra: { ao: 2, sinar: 1, fokus: 1, halus: true, mekar: 6, besar: 1 } } };
export const TINGKAT = {
  hemat: { aa: 'fxaa', bayangan: 'rendah', detail: 'rendah', kota: 'sepi', pantulan: 'rendah', rumput: 'mati', efek: 'rendah', dpr: 1, min: .6, tek: 512, orang: .5 },
  rendah: { aa: 'fxaa', bayangan: 'sedang', detail: 'sedang', kota: 'sedang', pantulan: 'rendah', rumput: 'mati', efek: 'rendah', dpr: 1.25, min: .6, tek: 512, orang: .5 },
  sedang: { aa: 'taa', bayangan: 'sedang', detail: 'sedang', kota: 'sedang', pantulan: 'sedang', rumput: 'sedang', efek: 'sedang', dpr: 1.5, min: .65, tek: 1024, orang: 1 },
  tinggi: { aa: 'taa', bayangan: 'tinggi', detail: 'tinggi', kota: 'ramai', pantulan: 'tinggi', rumput: 'tinggi', efek: 'tinggi', dpr: 1.75, min: .65, tek: 1024, orang: 1 },
  ultra: { aa: 'taa', bayangan: 'ultra', detail: 'ultra', kota: 'padat', pantulan: 'ultra', rumput: 'ultra', efek: 'ultra', dpr: 2, min: .7, tek: 1024, orang: 1 } };
export const URUTAN = Object.keys(TINGKAT);
export const NAMA = { otomatis: 'Otomatis', hemat: 'Hemat', rendah: 'Rendah', sedang: 'Sedang', tinggi: 'Tinggi', ultra: 'Ultra', khusus: 'Khusus' };
// bersihkan setelan lama dan nilai yang tidak dikenal
export function rapikan(S) { if (!TINGKAT[S.mutu] && S.mutu !== 'khusus') S.mutu = 'otomatis'; const g = S.grafis = typeof S.grafis === 'object' && S.grafis || {}; for (const k in g) if (k !== 'dasar' && (!BAGIAN[k] || !BAGIAN[k][g[k]])) delete g[k]; if (!TINGKAT[g.dasar]) g.dasar = 'sedang'; if (![0, 50, 67, 80, 100, 125].includes(S.resolusi)) S.resolusi = 0; if (![0, 30, 60, 90, 120].includes(S.fps)) S.fps = 0; return S; }
// tingkat aktif -> isi KUAL; mengembalikan pilihan tiap bagian untuk ditampilkan
export function susun(S, auto) {
  const t = S.mutu === 'otomatis' ? auto : S.mutu === 'khusus' ? S.grafis.dasar : S.mutu, T = TINGKAT[t] || TINGKAT.sedang, pilih = {}; for (const k in BAGIAN) { pilih[k] = S.mutu === 'khusus' && S.grafis[k] || T[k]; Object.assign(KUAL, BAGIAN[k][pilih[k]]); }
  Object.assign(KUAL, { dpr: T.dpr, min: T.min, tek: T.tek, orang: T.orang, tajam: KUAL.aa === 'taa' ? .72 : .42, bagus: t === 'tinggi' || t === 'ultra', poles: { sedang: 1, tinggi: 2, ultra: 2 }[t] || 0 }); if (hp) { KUAL.bay = Math.min(KUAL.bay, 2048); KUAL.bayJ = Math.min(KUAL.bayJ, 2048); if (KUAL.efekHp !== false && t !== 'ultra') KUAL.besar = 0; } return { tingkat: t, pilih };
}
// tebakan awal dari nama kartu grafis; hasil ukur sebenarnya disimpan kemudian
export function tebak(gl) {
  let n = ''; try { const e = gl.getExtension('WEBGL_debug_renderer_info'); n = String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch { } const kartu = n.replace(/^ANGLE \((.*)\)$/, '$1').replace(/^[^,]+, /, '').replace(/ ?\(0x[0-9a-f]+\)/i, '').replace(/ Direct3D.*$| vs_.*$|, OpenGL.*$|, D3D.*$/g, '').replace(/\((R|TM)\)/g, '').trim() || 'Tidak dikenal', c = r => r.test(n); let t;
  if (hp || tablet) { t = tablet ? 'sedang' : 'rendah'; const a = n.match(/Adreno[^0-9]*(\d{3})/), m = n.match(/Mali-G(\d{2,3})/), l = n.match(/Immortalis/); if (c(/Apple/)) t = 'sedang'; else if (l) t = 'sedang'; else if (a) t = +a[1] >= 730 ? 'sedang' : +a[1] >= 610 ? 'rendah' : 'hemat'; else if (m) { const v = +m[1]; t = v >= 710 || v === 78 || v === 77 ? 'sedang' : v >= 100 ? 'rendah' : v >= 57 ? 'rendah' : 'hemat'; } }
  else if (c(/SwiftShader|llvmpipe|Basic Render|Software/i)) t = 'hemat'; else if (c(/RTX|RX ?[679]\d{3}|RX ?5[67]00|Arc.*[AB]\d{3}|Apple M\d+ (Pro|Max|Ultra)|GTX ?(1070|1080|166|2)/i)) t = 'ultra'; else if (c(/GTX ?(9[78]0|10|16)|RX ?[45]\d{2}|Apple M\d|Radeon (6|7|8)\d{2}M|Quadro (P[2-6]|T|RTX)|Arc/i)) t = 'tinggi'; else if (c(/NVIDIA|GeForce|Quadro|Radeon|Iris|Apple/i)) t = 'sedang'; else if (c(/UHD|HD Graphics (5[2-9]|6)/i)) t = 'rendah'; else if (c(/HD Graphics/i)) t = 'rendah'; else t = 'sedang'; return { kartu, tingkat: t };
}

// saat bermain dan kewalahan: kurangi yang tidak perlu menyusun ulang program gambar atau tekstur
export function ringankan(t) { const T = TINGKAT[t] || TINGKAT.hemat, k = BAGIAN.kota[T.kota]; for (const n in k) KUAL[n] = Math.min(KUAL[n], k[n]); KUAL.jarak = Math.min(KUAL.jarak, BAGIAN.detail[T.detail].jarak); KUAL.dpr = Math.min(KUAL.dpr, T.dpr); KUAL.min = Math.min(KUAL.min, .55); if (KUAL.sekitar) KUAL.sekitar = Math.max(KUAL.sekitar, 4); }
