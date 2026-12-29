// Kode rahasia. Dibuka dari tab Kode di HP, atau tombol K di papan ketik.
import { naik as tanahNaik } from './kontur.js';
import { P, beri, pindah, turun, lepasJepit } from './pemain.js';
import { SENJATA } from './laga.js';
import { Kendaraan, kendaraan } from './kendaraan.js';
import { bersihkanLalu, jalurTerdekat, ulangAwal } from './lalu.js';
import { pejalan } from './warga.js';
import { lantai, tinggi, sinar, segarkan } from './fisika.js';
import * as Pl from './polisi.js';
import * as Pr from './parasut.js';
import * as Am from './armada.js';
import * as Jl from './jelajah.js';
import * as Ms from './misi.js';
import * as E from './efek.js';
import { K } from './kendali.js';
import { darat } from './darat.js';
import * as THREE from 'three';
import { Tank } from './perang.js';
import { Ki } from './kiamat.js';
import { naik, kam } from './pemain.js';
export const aktif = {}; let G = null, UI = null; const v = new THREE.Vector3(), w = new THREE.Vector3();
const saklar = (n, nyala, mati) => { aktif[n] = !aktif[n]; return aktif[n] ? nyala : mati; };
// mencari tempat kosong di depan pemain untuk menaruh kendaraan
function tempat(R) { for (const d of [5 + R, 8 + R, 12 + R]) for (const u of [0, .5, -.5, 1, -1, 1.7, -1.7, 2.6, -2.6, 3.14]) { const h = P.h + u, x = P.pos.x + Math.sin(h) * d, z = P.pos.z + Math.cos(h) * d, y = lantai(x, z, P.pos.y + 2); if (y < .6 || Math.abs(y - P.pos.y) > 2.5) continue; v.set(Math.sin(h), 0, Math.cos(h)); if (sinar({ x: P.pos.x, y: P.pos.y + 1.1, z: P.pos.z }, v, d + R)) continue; if (tinggi(x, z, y + 14, 20) > y + .6) continue; return [x, y, z, h]; } return null; }
function jalanDekat(R) { const J = jalurTerdekat(P.pos.x, P.pos.z); if (!J?.[0] || J[2] > 90) return null; const [L, s] = J; for (const d of [0, 9, -9, 18, -18, 30, -30, 45]) { const u = s + d; if (u < 4 || u > L.g.L - 4) continue; L.g.di(u, v, w); const y = lantai(v.x, v.z, P.pos.y + 4), D = Math.hypot(v.x - P.pos.x, v.z - P.pos.z); if (y < .6 || Math.abs(y - P.pos.y) > 5 || D < R + 1.5 || tinggi(v.x, v.z, y + 14, 20) > y + .6) continue; return [v.x, y, v.z, Math.atan2(w.x, w.z), 1]; } return null; }
// berada di kendaraan darat bukan halangan: Alex turun sendiri lebih dulu
const bebas = () => { if (G.dalam) return false; if (P.mode === 'mobil' && P.mobil && !P.mobil.S.pesawat && !P.mobil.S.kapal) { P.v.set(0, 0, 0); turun(true); } return P.mode === 'kaki'; };
function mobil(j, nama) { if (!bebas()) return [0, G.dalam ? 'Keluar dulu dari ruangan' : 'Harus berdiri di darat']; const t = tempat(2.2) || jalanDekat(2.2); if (!t) return [0, 'Tempatnya terlalu sempit. Pindah ke jalan lapang']; const [x, y, z, h0, lj] = t, h = lj ? h0 - Math.PI / 2 : h0; bersihkanLalu(x, z, 5); for (const k of [...kendaraan]) if (k.hadiahKode && k !== P.mobil) k.buang(); const k = new Kendaraan(j, x, y + .2, z, h + Math.PI / 2, { fisik: true }); k.milik = true; k.simpan = true; k.rem = 1; k.rt = 1; k.nama = nama; k.hadiahKode = true; return `${nama} datang`; }
function udara(j, nama) { if (!bebas()) return [0, G.dalam ? 'Keluar dulu dari ruangan' : 'Harus berdiri di darat']; const t = tempat(5.5) || jalanDekat(5.5); if (!t) return [0, 'Tempatnya terlalu sempit. Cari tanah lapang']; const [x, y, z, h] = t; bersihkanLalu(x, z, 8); for (const k of [...kendaraan]) if (k.hadiahKode && k !== P.mobil) k.buang(); const k = Am.buat(j, x, y + .1, z, h, {}); k.milik = true; k.simpan = true; k.tinggal = 0; k.nama = nama; k.hadiahKode = true; return `${nama} mendarat di dekatmu`; }
function laut() { if (P.mobil) return [0, 'Turun dulu dari kendaraan']; for (const d of [4, 7, 11, 16, 24]) for (let u = 0; u < 6.28; u += .52) { const x = P.pos.x + Math.sin(P.h + u) * d, z = P.pos.z + Math.cos(P.h + u) * d; if (tinggi(x, z, P.pos.y + 6, 30) > -1.6) continue; const k = Am.buat('jetski', x, .1, z, P.h + u, {}); k.milik = true; k.simpan = true; k.hadiahKode = true; return 'Lele Laut menunggu di air'; } return [0, 'Tidak ada air dalam di dekat sini']; }
const sapuLama = () => { for (const k of [...kendaraan]) if (k.hadiahKode && k !== P.mobil) k.buang(); };
function tank() { if (!bebas()) return [0, G.dalam ? 'Keluar dulu dari ruangan' : 'Harus berdiri di darat']; const t = tempat(4.4) || jalanDekat(4.4); if (!t) return [0, 'Tempatnya terlalu sempit. Cari jalan atau tanah lapang']; const [x, y, z, h] = t; bersihkanLalu(x, z, 7); sapuLama(); const k = new Tank(x, y + .12, z, h, {}); k.milik = k.simpan = k.hadiahKode = true; k.rem = 1; return 'Banteng datang. Meriam: tembak. Senapan mesin: ' + (K.sentuh ? 'tombol kedua' : 'klik kanan'); }
// jet dan pesawat besar: di dekat landasan bandara muncul di ujung landasan, di tempat lain langsung terbang
function terbangkan(j, nama) {
  if (!bebas()) return [0, G.dalam ? 'Keluar dulu dari ruangan' : 'Harus berdiri di darat']; if (Ms.misiKini()) return [0, 'Tidak bisa saat menjalani misi']; const [x0, x1, zL] = G.D.K.bandara.landas, dekat = P.pos.x > x0 - 200 && P.pos.x < x1 + 200 && Math.abs(P.pos.z - zL) < 300; G.kunci = true; (async () => { try { await UI.gelap(1, .35); sapuLama(); let k; const h = dekat ? Math.PI / 2 : P.h;
      if (dekat) { const x = x0 + 70; await G.Wl.siapkan(x, zL); segarkan(x, zL, true); pindah(x, 3.1 + tanahNaik(x, zL + 6), zL + 6, h); bersihkanLalu(x, zL, 30); k = Am.buat(j, x, 3.06, zL, h, {}); } else { k = Am.buat(j, P.pos.x, P.pos.y + 430, P.pos.z, h, {}); const v = k.S.pesawat.vs * 1.9; k.v.set(Math.sin(h) * v, 0, Math.cos(h) * v); k.laju = v; k.tuas = k.daya = .75; k.gr = 0; k.agl = 430; k.terbang = true; } k.milik = k.simpan = k.hadiahKode = true; k.tinggal = 0; k.nama = nama; naik(k); P.nk = 0; P.lompatK = 0; if (dekat) k.rem = 1; kam.yaw = k.h; kam.pitch = -.12; kam.lompat = true; kam.diam = 9;
    } catch (e) { console.error(e); UI.pesan('Pesawat belum bisa dimuat', 'info'); } G.kunci = false; UI.gelap(0, .5); })(); return dekat ? `${nama} siap di ujung landasan` : `${nama} sudah mengudara. Pegang kendali`; }
// di air, di perahu, atau di pesawat yang sudah di tanah juga boleh; kendaraannya ditinggal
const bolehLoncat = () => !G.dalam && (bebas() || P.mode === 'renang' || P.mode === 'mobil' && !!P.mobil && (P.mobil.S.kapal || P.mobil.agl < 3));
async function loncat(t) {
  const L = [P.pos.x, P.pos.y, P.pos.z, P.h]; G.kunci = true; try { await UI.gelap(1, .4); await G.Wl.siapkan(t.x, t.z); segarkan(t.x, t.z, true); const q = Ms.tempat.find(o => o.y != null && Math.hypot(o.x - t.x, o.z - t.z) < .6), d = darat(t.x, t.z, q?.y); if (!d) throw 0;
    const jr = Math.hypot(d[0] - t.x, d[2] - t.z); segarkan(d[0], d[2], true); pindah(d[0], d[1] + .05, d[2], jr > 1 ? Math.atan2(t.x - d[0], t.z - d[2]) : L[3]); lepasJepit(); ulangAwal(); if (G.gpsTitik === t) { G.gpsTitik = null; Ms.hitungGps(); } if (jr > 25) UI.pesan('Titik itu tidak bisa dipijak. Kamu turun di jalan terdekat.', 'peta');
  } catch { pindah(...L); UI.pesan('Tujuan belum bisa dimuat. Periksa internet', 'info'); } G.kunci = false; await UI.gelap(0, .5);
}
const JAM = [[7, 'Pagi'], [12, 'Siang'], [17.6, 'Sore'], [21.5, 'Malam']], JOGET = ['joget1', 'joget3', 'joget4', 'dlantai', 'tepuk', 'nyanyi'];
// [kode, keterangan, kerja]; kode ditulis tanpa spasi
let yakin = 0; // tidak bisa ditarik lagi, jadi diminta dua kali
export const DAFTAR = [
  ['Cerita', [
    ['MISITAMAT', 'Semua misi utama selesai, isinya ikut terbuka', () => { if (!Ms.misiBerikut()) return [0, 'Semua misi utama sudah selesai']; if (performance.now() - yakin > 9000) { yakin = performance.now(); return [0, 'Ketuk sekali lagi untuk menamatkan cerita']; } yakin = 0; const r = Ms.tamatkan(); return `Semua misi utama selesai. Hadiah Rp ${UI.uang(r.h)}`; }]]],
  ['Diri', [
    ['KEBAL', 'Tidak bisa terluka', () => saklar('kebal', 'Kamu kebal', 'Kebal dimatikan')],
    ['SEGARLAGI', 'Nyawa, rompi, dan tenaga penuh', () => { P.nyawa = 100; P.zirah = 100; P.tenaga = 1; P.lemas = 0; return 'Badan segar lagi'; }],
    ['SULTAN', 'Tambah Rp 50 juta', () => { P.uang += 50000; return 'Rp 50 juta masuk dompet'; }],
    ['KILAT', 'Lari dua kali lebih cepat', () => saklar('kilat', 'Kakimu secepat kilat', 'Lari kembali biasa')],
    ['LOMPATBULAN', 'Lompat setinggi atap', () => saklar('bulan', 'Gravitasi bulan', 'Gravitasi kembali biasa')],
    ['TINJUMAUT', 'Pukulan melempar lawan', () => saklar('tinju', 'Tinjumu berbahaya', 'Tinju kembali biasa')],
    ['LANGITTUJUH', 'Terlempar ke langit dengan parasut', () => { if (!bebas()) return [0, G.dalam ? 'Keluar dulu dari ruangan' : 'Harus berdiri di darat']; P.punya.parasut = { mag: Math.max(1, P.punya.parasut?.mag || 0), cad: 0 }; P.pos.y += 420; Pr.mulai(Object.assign(new THREE.Vector3(Math.sin(P.h) * 6, 4, Math.cos(P.h) * 6), { salto: true }), false); P.badan && P.o.pos.copy(P.pos); return 'Selamat jatuh. Lompat untuk membuka parasut'; }]]],
  ['Senjata', [
    ['GUDANGSENJATA', 'Semua senjata dan peluru', () => { for (const n in SENJATA) if (n !== 'tangan' && !SENJATA[n].rahasia) { const S = SENJATA[n]; if (S.lempar) beri(n, 10); else beri(n, S.dekat ? 0 : S.mag * 8); } if (P.mode === 'kaki') P.roda = true; return K.sentuh ? 'Semua senjata siap. Ketuk yang mau dipakai' : 'Semua senjata siap. Tahan Q untuk memilih'; }],
    ['PELURUBANJIR', 'Peluru tidak pernah habis', () => saklar('peluru', 'Peluru tidak akan habis', 'Peluru kembali terbatas')]]],
  ['Polisi', [
    ['ULANGDARIKLINIK', 'Kembali ke klinik, sehat penuh dan tanpa bintang', () => { if (G.dalam) return [0, 'Keluar dulu dari ruangan']; if (P.mode === 'terjun') return [0, 'Tunggu sampai mendarat']; G.akhiri('ulang'); return 'Kembali ke klinik'; }],
    ['BERSIHNAMA', 'Hapus semua bintang', () => { Pl.bersih(); return 'Namamu bersih'; }],
    ['BURONAN', 'Tambah satu bintang', () => { Pl.naikkan(Math.min(5, Pl.S.level + 1)); return 'Polisi makin marah'; }],
    ['POLISILIBUR', 'Polisi tidak pernah mengejar', () => saklar('libur', 'Polisi sedang libur', 'Polisi masuk kerja lagi')]]],
  ['Kendaraan', [
    ['WALETMERAH', 'Mobil sport Walet', () => mobil('coupe', 'Walet')], ['GUNTURDATANG', 'Mobil otot Guntur', () => mobil('otot', 'Guntur')], ['BADAKLIAR', 'Kabin ganda Badak', () => mobil('dcab', 'Badak')],
    ['BELALANG', 'Motor trail Belalang', () => mobil('trail', 'Belalang')], ['SEMUTKOTA', 'Bajaj Semut', () => mobil('bajaj', 'Semut')],
    ['BANTENGBESI', 'Tank Banteng dengan meriam', tank], ['SERGAPLANGIT', 'Jet tempur Sergap: meriam dan rudal', () => terbangkan('sergap', 'Sergap')],
    ['RANGKONGTERBANG', 'Pesawat penumpang Rangkong', () => terbangkan('rangkong', 'Rangkong')], ['RAKSASALANGIT', 'Pesawat raksasa dua lantai Cenderawasih', () => terbangkan('cenderawasih', 'Cenderawasih')],
    ['CAPUNGBESI', 'Helikopter Kolibri', () => udara('kolibri', 'Kolibri')], ['LELELAUT', 'Jetski, dekat air dalam', laut],
    ['MOBILBAJA', 'Kendaraanmu tidak bisa rusak', () => saklar('baja', 'Kendaraanmu sekeras baja', 'Kendaraan bisa rusak lagi')]]],
  ['Dunia', [
    ['KIAMAT', 'Kerusuhan di mana-mana. Berhenti selama misi', () => { const r = saklar('kiamat', 'Kerusuhan pecah di seluruh kota', 'Kota tenang lagi'); Ki.kiamat = !!aktif.kiamat; return r; }], ['WARGABERSENJATA', 'Semua warga membawa pistol dan membalas', () => { const r = saklar('wargasenjata', 'Hati-hati, semua warga bersenjata', 'Warga menyimpan senjatanya'); Ki.senjata = !!aktif.wargasenjata; return r; }],
    ['CERAHLAGI', 'Hentikan hujan', () => { G.hj = 0; G.cuaca = 900; return 'Langit cerah'; }], ['HUJANDERAS', 'Turunkan hujan', () => { G.hj = 1; G.cuaca = 300; return 'Hujan turun'; }],
    ['PUTARJAM', 'Pagi, siang, sore, lalu malam', () => { if (G.jamHenti) return [0, 'Waktu sedang dikunci oleh misi']; const j = JAM.find(q => q[0] > G.jam + .2) || JAM[0]; if (j[0] < G.jam) G.hari++; G.jam = j[0]; return j[1]; }],
    ['GERAKLAMBAT', 'Dunia melambat', () => { const r = saklar('lambat', 'Dunia melambat', 'Waktu kembali biasa'); G.tempo = aktif.lambat ? .38 : 1; return r; }],
    ['PESTAJALANAN', 'Warga di sekitar berjoget', () => { let n = 0; for (const p of pejalan) if (['jalan', 'diam'].includes(p.st) && !p.tetap && !p.patroli && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 60) { p.st = 'diam'; p.lm = 40; p.main(JOGET[n++ % JOGET.length], .4); p.o.t = Math.random() * 20; } return n ? `${n} orang berjoget` : [0, 'Tidak ada warga di sekitar']; }],
    ['BUKAPETA', 'Seluruh peta terlihat', () => { const [x, z, w, h] = Jl.batas; for (let j = 0; j <= h; j += 120) for (let i = 0; i <= w; i += 120) Jl.buka(x + i, z + j, 130); return 'Seluruh peta terbuka'; }],
    ['LOMPATKETUJUAN', 'Pindah ke tujuan yang dipasang', () => { const t = G.gpsTitik; if (!t) return [0, 'Pasang tujuan di peta dulu']; if (Ms.misiKini()) return [0, 'Tidak bisa saat menjalani misi']; if (!bolehLoncat()) return [0, G.dalam ? 'Keluar dulu dari ruangan' : P.mobil ? 'Turun dulu dari kendaraan' : 'Harus berdiri di darat']; loncat(t); return 'Berangkat ke tujuan'; }]]]];
const PETA = Object.fromEntries(DAFTAR.flatMap(g => g[1]).map(q => [q[0], q]));
export const matikan = k => { if (nyala(k)) PETA[k][2](); }; export const yangAktif = () => Object.keys(SAKLAR).filter(nyala);
export function pasangKode(g, ui) { G = g; UI = ui; G.kode = { DAFTAR, aktif, pakai, matikan, yangAktif }; }
// mengembalikan [berhasil, pesan]
export function pakai(t) { const q = PETA[String(t).toUpperCase().replace(/[^A-Z]/g, '')]; if (!q) return [false, 'Kode tidak dikenal']; if (P.mati || G.kunci) return [false, 'Tunggu sampai adegan selesai']; const r = q[2](); if (Array.isArray(r)) return [false, r[1]]; (Ms.simpanan.kode ||= {})[q[0]] = 1; return [true, r]; }
const SAKLAR = { KEBAL: 'kebal', KILAT: 'kilat', LOMPATBULAN: 'bulan', TINJUMAUT: 'tinju', PELURUBANJIR: 'peluru', POLISILIBUR: 'libur', MOBILBAJA: 'baja', GERAKLAMBAT: 'lambat', KIAMAT: 'kiamat', WARGABERSENJATA: 'wargasenjata' }; export const nyala = k => !!aktif[SAKLAR[k]];
export function update() {
  P.kodeKebal = aktif.kebal; P.kodeKilat = aktif.kilat ? 1.9 : 1; P.kodeBulan = !!aktif.bulan;
  if (aktif.peluru) { const S = SENJATA[P.senjata], I = P.punya[P.senjata]; if (I && S?.mag && I.mag < S.mag) I.mag = S.mag; else if (I && S?.lempar && I.mag < 3) I.mag = 3; }
  if (aktif.libur && Pl.S.level > 0) Pl.bersih(true); if (aktif.baja && P.mobil && !P.mobil.mati) P.mobil.nyawa = P.mobil.maksNyawa;
}
// dipanggil saat pukulan pemain mengenai orang
export function pukul(q) { if (!aktif.tinju || !q?.jatuh || q.mati) return; const x = q.x - P.pos.x, z = q.z - P.pos.z, l = Math.hypot(x, z) || 1; if (q.B) q.B.dorong(x / l * 7, 4.5, z / l * 7); else q.jatuh(x / l * 8, 5.4, z / l * 8, 2.5); E.debu(q.x, (q.y || 0) + .8, q.z, 8, .8, 2); }
