// Irama gambar: batas FPS, ketajaman yang menyesuaikan diri, dan kapan kualitas perlu diturunkan.
// Layar 60 Hz hanya bisa menampilkan 60 atau 30 gambar per detik dengan jarak yang rata; di antaranya terasa patah-patah.
// Mode otomatis mengejar 60 kalau sanggup, kalau tidak mengunci di 30 dengan gambar setajam mungkin.
export const Ir = { skala: 1, enam: true, rata: 16.7, lalu: 0, jadwal: 0, tahan: 0, naik: 0, berat: 0, lambat: 0, coba: 0, gagal: 0, pagu: 1, paguT: 0, atap: 1, atapT: 0, atapG: 0, fase: 0, sebar: 0, nf: 0, tunda: 0, cpu: 8 };
export const target = fps => fps || (Ir.enam ? 60 : 30);
// boleh menggambar pada kedipan layar ini? Layar 90 Hz mencapai rata-rata 60 dengan jeda berselang-seling
export function giliran(t, fps, hz) { const f = target(fps); if (f === 60 && hz === 90) { if (t < Ir.jadwal - 3) return false; Ir.jadwal = Math.max(Ir.jadwal + 1000 / 60, t); return true; } return t - Ir.lalu >= 770 / f; }
export const catat = (ms, cpu) => { Ir.rata += (Math.min(90, ms) - Ir.rata) * .04; Ir.cpu += (Math.min(60, cpu) - Ir.cpu) * .06; };
// kapan kartu grafis selesai, dihitung dari kedipan layar saat gambar dimulai
export const catatSelesai = ms => { if (!(ms > 1 && ms < 140)) return; const w = Ir.nf < 12 ? 1 / (Math.max(0, Ir.nf) + 1) : .08; Ir.sebar += (Math.abs(ms - Ir.fase) - Ir.sebar) * (Ir.nf > 0 ? w : 0); Ir.fase += (ms - Ir.fase) * w; Ir.nf++; };
const lupa = () => { Ir.nf = 0; Ir.fase = 0; Ir.sebar = 0; };
export function ulang(fps, jeda = 0) { Object.assign(Ir, { skala: 1, enam: fps !== 30, tahan: jeda, naik: 0, berat: 0, lambat: 0, coba: 0, gagal: 0, pagu: 1, paguT: 0, atap: 1, atapT: 0, atapG: 0, tunda: 0 }); lupa(); }
const menyerah = t => { Ir.enam = false; Ir.lambat = 0; Ir.coba = t + 45 * 2 ** ++Ir.gagal; };
// gpu = waktu kartu grafis per gambar (ms), jml = banyaknya ukuran (0 = perangkat tidak bisa mengukur), res = ketajaman yang dikunci pemain, min = skala terkecil, iv = jarak kedipan layar (ms)
export function timbang({ gpu, jml, fps, res, min, t, iv }) {
  const s = Ir.skala, kejar = fps >= 60, bebas = !fps, enam0 = Ir.enam, ada = jml > 6, tetap = Math.min(gpu * .4, 6.5); let m = s, sesak; Ir.tahan = 1.2; if (Ir.atap < 1 && (t > Ir.atapT || (ada && Math.abs(gpu - Ir.atapG) > Ir.atapG * .28))) Ir.atap = 1;
  if (ada) {
    const p = 1000 / Math.max(60, fps), kira = k => tetap + (gpu - tetap) * (k / s) ** 2, cari = b => { for (let k = 1; k >= min - .001; k -= .05) if (kira(k) <= b) return k; return 0; };
    if (res) { if (bebas) Ir.enam = t >= Ir.coba && gpu <= p * (Ir.enam ? .98 : .88); }
    else { const pilih = f => { const c = fps === 30 || (bebas && t < Ir.coba) ? 0 : cari(p * f * (enam0 ? .935 : .85)); return kejar ? [c || min, true] : c >= .74 ? [c, true] : [cari(27.5 * f) || min, false]; }; let [k, e] = pilih(1); if (k > s && e === enam0) { [k, e] = pilih(.92); if (e !== enam0 || k < s) { k = s; e = enam0; } } m = Math.min(k, Ir.atap); Ir.enam = e; }
    if (bebas && Ir.enam && enam0 && Ir.rata > 21.5 && gpu < 16.8) { if (++Ir.lambat > 4) { menyerah(t); m = res ? s : 1; } } else Ir.lambat = Math.max(0, Ir.lambat - 1); // prosesornya yang tidak sanggup 60
    sesak = (gpu > (kejar ? p * 1.14 : 33) || Ir.rata > (kejar ? 26 : 40)) && (res || s <= min + .02 || (Ir.rata > 40 && gpu < 27));
    if (Math.abs(m - s) <= .045) m = s; else if (m > s && ++Ir.naik <= 2) m = s; else Ir.naik = 0;
  } else {
    const p = 1000 / target(fps), t30 = target(fps) === 30, dasar = bebas && Ir.enam ? Math.max(min, .7) : min, hi = p * (t30 ? 1.11 : s > dasar + .001 ? 1.13 : 1.29);
    if (Ir.rata > hi) { Ir.naik = 0; if (!res && s > dasar + .001) { m = Math.max(dasar, s * .9); Ir.pagu = s - .02; Ir.paguT = t + 60; } else if (bebas && Ir.enam && ++Ir.lambat > 3) { menyerah(t); m = res ? s : 1; Ir.pagu = 1; } }
    else { Ir.lambat = 0; if (!res && s < Ir.atap && Ir.rata < p * 1.04 && ++Ir.naik > 5) { const n = Math.min(Ir.atap, s * 1.07); if (n <= Ir.pagu || t > Ir.paguT) m = n; Ir.naik = 0; } else if (bebas && !Ir.enam && t > Ir.coba && Ir.coba) { Ir.enam = true; Ir.lambat = 0; if (!res) { m = Math.max(min, .76); Ir.pagu = 1; } } }
    sesak = Ir.rata > (kejar ? 24 : 38) && (res || s <= min + .02);
  }
  // gambar yang selesai tepat di ambang kedipan layar kadang tampil lebih cepat, kadang terlambat: geser sedikit supaya selalu di sisi yang sama
  if (m === s && Ir.enam === enam0 && iv && Ir.nf > 9 && Ir.rata < 1000 / target(fps) * 1.1) {
    const f = Ir.fase, aman = Math.max(2, Math.min(3.4, Ir.sebar * 1.7)), b = Math.floor((f + aman) / iv) * iv;
    if (b > 0 && f > b - aman && f < b + aman) {
      if (Ir.tunda) { Ir.tunda = 0; lupa(); } else {
        const k = s * Math.sqrt(Math.max(.3, 1 - (f - b + aman + .8) / (ada ? gpu - tetap : f * .5)));
        if (!res && k >= Math.max(min, iv > 12 ? .8 : .93)) { m = k; Ir.atap = k; Ir.atapT = t + 300; Ir.atapG = ada ? tetap + (gpu - tetap) * (k / s) ** 2 : 0; } else { const td = Math.min(7, b + aman + .8 - f), p = 1000 / target(fps); if (p - iv > 8 && Ir.cpu + td < p - 7) { Ir.tunda = td; lupa(); } else Ir.nf = -60; }
      }
    }
  }
  if (Ir.enam !== enam0) { Ir.atap = 1; Ir.tunda = 0; lupa(); }
  Ir.berat = sesak ? Ir.berat + 1 : Math.max(0, Ir.berat - 2); const turun = Ir.berat > 6; if (turun) Ir.berat = 0; const ubah = m !== s; if (ubah) { Ir.skala = m; Ir.tahan = ada ? -.6 : 0; Ir.tunda = 0; lupa(); } return { ubah, turun };
}
