// Irama gambar: batas FPS, ketajaman yang menyesuaikan diri, dan kapan kualitas perlu diturunkan.
// Layar 60 Hz hanya bisa menampilkan 60 atau 30 gambar per detik dengan jarak yang rata; di antaranya terasa patah-patah.
// Mode otomatis mengejar 60 kalau sanggup, kalau tidak mengunci di 30 dengan gambar setajam mungkin.
// Patokannya gambar yang benar-benar terlambat, bukan lamanya kerja kartu grafis: kartu di laptop melambat sendiri saat bebannya ringan.
export const Ir = { skala: 1, enam: true, rata: 16.7, lalu: 0, jadwal: 0, tahan: 0, naik: 0, berat: 0, lambat: 0, coba: 0, gagal: 0, pagu: 1, paguT: 0, paguN: 0, fase: 0, sebar: 0, nf: 0, tunda: 0, cpu: 8, sia: 0, rS: 0, s0: 1, percuma: 0, wn: 0, wl: 0, buruk: 0 };
export const target = fps => fps || (Ir.enam ? 60 : 30);
// boleh menggambar pada kedipan layar ini? Layar 90 Hz mencapai rata-rata 60 dengan jeda berselang-seling
export function giliran(t, fps, hz) { const f = target(fps); if (f === 60 && hz === 90) { if (t < Ir.jadwal - 3) return false; Ir.jadwal = Math.max(Ir.jadwal + 1000 / 60, t); return true; } return t - Ir.lalu >= 770 / f; }
const tempuh = (f, iv) => Math.max(1000 / f, iv && !(f === 60 && iv > 10.4 && iv < 12) ? Math.ceil(770 / f / iv - .03) * iv : 0); // jarak antargambar yang diharapkan
export const catat = (ms, cpu, fps, iv) => { const p = tempuh(target(fps), iv); Ir.wn++; if (ms > p * 1.4) Ir.wl += Math.min(1, ms / p - 1); Ir.rata += (Math.min(90, ms) - Ir.rata) * .04; Ir.cpu += (Math.min(60, cpu) - Ir.cpu) * .06; };
// kapan kartu grafis selesai, dihitung dari kedipan layar saat gambar dimulai
export const catatSelesai = ms => { if (!(ms > 1 && ms < 140)) return; const w = Ir.nf < 12 ? 1 / (Math.max(0, Ir.nf) + 1) : .08; Ir.sebar += (Math.abs(ms - Ir.fase) - Ir.sebar) * (Ir.nf > 0 ? w : 0); Ir.fase += (ms - Ir.fase) * w; Ir.nf++; };
const lupa = () => { Ir.nf = 0; Ir.fase = 0; Ir.sebar = 0; Ir.wn = 0; Ir.wl = 0; Ir.buruk = 0; };
export function ulang(fps, jeda = 0) { Object.assign(Ir, { skala: 1, enam: fps !== 30, rata: 1000 / (fps || 60), tahan: jeda, naik: 0, berat: 0, lambat: 0, coba: 0, gagal: 0, pagu: 1, paguT: 0, paguN: 0, tunda: 0, sia: 0, rS: 0, s0: 1, percuma: 0 }); lupa(); }
const menyerah = t => { Ir.enam = false; Ir.lambat = 0; Ir.rata = 1000 / 30; Ir.coba = t + 45 * 2 ** ++Ir.gagal; Ir.pagu = 1; Ir.paguN = 0; Ir.sia = 0; Ir.rS = 0; Ir.percuma = 0; };
const batasi = (s, t) => { Ir.pagu = s * .985; Ir.paguT = t + 40 * 2 ** Math.min(4, Ir.paguN++); };
// gpu = waktu kartu grafis per gambar (ms), jml = banyaknya ukuran (0 = perangkat tidak bisa mengukur), res = ketajaman yang dikunci pemain, min = skala terkecil, iv = jarak kedipan layar (ms)
export function timbang({ gpu, jml, fps, res, min, t, iv }) {
  const s = Ir.skala, bebas = !fps, enam0 = Ir.enam, p = tempuh(target(fps), iv), r = 1 + Ir.wl / Math.max(1, Ir.wn), dasar = res ? s : bebas && enam0 ? Math.max(min, .7) : min; let m = s; Ir.tahan = 1.2; Ir.wn = 0; Ir.wl = 0;
  if (bebas && enam0 && jml > 6 && !res && Math.min(gpu * .4, 6.5) + (gpu - Math.min(gpu * .4, 6.5)) * (.7 / s) ** 2 > 18.5) { menyerah(t); m = 1; } // jauh dari sanggup: langsung ke 30
  else if (r > (p < 12 ? 1.08 : 1.04) && r < 1.15 && !Ir.buruk) { Ir.buruk = 1; Ir.naik = 0; } // satu sentakan belum tentu berat
  else if (r > (p < 12 ? 1.08 : 1.04)) {
    Ir.naik = 0; if (Ir.rS) { if (r - 1 > (Ir.rS - 1) * .75) Ir.sia++; else Ir.sia = 0; } // mengecilkan gambar tidak menolong: yang kewalahan prosesornya
    if (Ir.sia > 1 && !res) { m = Ir.s0; Ir.sia = 0; Ir.rS = 0; Ir.percuma = t + 60; if (bebas && enam0 && r > 1.09) { menyerah(t); m = 1; } }
    else if (!res && s > dasar + .001 && t > Ir.percuma) { if (!Ir.rS) Ir.s0 = s; Ir.rS = r; batasi(s, t); m = Math.max(dasar, s * Math.max(.82, Math.min(.95, 1.02 - (r - 1) * .8))); } else if (bebas && enam0 && r > 1.09 && ++Ir.lambat > 3) { menyerah(t); if (!res) m = 1; }
  } else {
    Ir.buruk = 0; Ir.sia = 0; Ir.rS = 0; Ir.lambat = Math.max(0, Ir.lambat - 1); if (r > 1.015) Ir.naik = 0; else if (!res && s < 1 && ++Ir.naik > 5) { const n = Math.min(1, s * 1.06); if (n <= Ir.pagu || t > Ir.paguT) m = n; Ir.naik = 0; }
    if (m === s && bebas && !enam0 && Ir.coba && t > Ir.coba) { Ir.enam = true; Ir.rata = 1000 / 60; if (!res) { m = Math.max(min, Math.min(s, .76)); Ir.pagu = 1; Ir.paguN = 0; } }
    // gambar yang selesai di dekat ambang kedipan layar kadang tampil lebih cepat, kadang terlambat: geser supaya selalu di sisi yang sama
    if (m === s && Ir.enam === enam0 && iv && Ir.nf > 9) {
      const q = Ir.fase % iv, aman = Math.max(2, Math.min(iv * .36, Ir.sebar * 1.3));
      if (Math.min(q, iv - q) < aman) { const td = (Ir.tunda + iv * 1.5 - q) % iv; if (p - iv > 8 && Ir.cpu + td < p - 8) { Ir.tunda = td; lupa(); } else if (!res && iv > 12 && iv - q < aman && s > Math.max(min, .72)) { batasi(s, t); m = Math.max(min, .7, s * .95); } else Ir.nf = -80; }
    }
  }
  if (Ir.enam !== enam0) { Ir.tunda = 0; lupa(); }
  const sesak = r > 1.13 && Ir.enam === enam0 && (res || s <= min + .02 || t < Ir.percuma) && !(bebas && enam0); Ir.berat = sesak ? Ir.berat + 1 : Math.max(0, Ir.berat - 2); const turun = Ir.berat > 6; if (turun) Ir.berat = 0; const ubah = m !== s; if (ubah) { Ir.skala = m; Ir.tahan = 0; Ir.naik = 0; lupa(); } return { ubah, turun };
}
