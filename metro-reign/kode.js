// Kode rahasia. Dibuka dari tab Kode di HP, atau tombol K di papan ketik.
import { P, beri, pindah } from './pemain.js';
import { SENJATA } from './laga.js';
import { Kendaraan, kendaraan } from './kendaraan.js';
import { bersihkanLalu } from './lalu.js';
import { pejalan } from './warga.js';
import { lantai, tinggi, sinar, segarkan } from './fisika.js';
import * as Pl from './polisi.js';
import * as Pr from './parasut.js';
import * as Am from './armada.js';
import * as Jl from './jelajah.js';
import * as Ms from './misi.js';
import * as E from './efek.js';
import { K } from './kendali.js';
import * as THREE from 'three';
export const aktif = {}; let G = null, UI = null; const v = new THREE.Vector3();
const saklar = (n, nyala, mati) => { aktif[n] = !aktif[n]; return aktif[n] ? nyala : mati; };
// mencari tempat kosong di depan pemain untuk menaruh kendaraan
function tempat(R) { for (const d of [5 + R, 8 + R, 12 + R]) for (const u of [0, .5, -.5, 1, -1, 1.7, -1.7, 2.6, -2.6, 3.14]) { const h = P.h + u, x = P.pos.x + Math.sin(h) * d, z = P.pos.z + Math.cos(h) * d, y = lantai(x, z, P.pos.y + 2); if (y < .6 || Math.abs(y - P.pos.y) > 2.5) continue; v.set(Math.sin(h), 0, Math.cos(h)); if (sinar({ x: P.pos.x, y: P.pos.y + 1.1, z: P.pos.z }, v, d + R)) continue; if (tinggi(x, z, y + 14, 20) > y + .6) continue; return [x, y, z, h]; } return null; }
const bebas = () => P.mode === 'kaki' && !G.dalam;
function mobil(j, nama) { if (!bebas()) return [0, 'Berdirilah di luar ruangan dulu']; const t = tempat(2.2); if (!t) return [0, 'Tempatnya terlalu sempit. Pindah ke jalan lapang']; const [x, y, z, h] = t; bersihkanLalu(x, z, 5); for (const k of [...kendaraan]) if (k.hadiahKode && k !== P.mobil) k.buang(); const k = new Kendaraan(j, x, y + .2, z, h + Math.PI / 2, { fisik: true }); k.milik = true; k.simpan = true; k.rem = 1; k.rt = 1; k.nama = nama; k.hadiahKode = true; return `${nama} datang`; }
function udara(j, nama) { if (!bebas()) return [0, 'Berdirilah di luar ruangan dulu']; const t = tempat(5.5); if (!t) return [0, 'Tempatnya terlalu sempit. Cari tanah lapang']; const [x, y, z, h] = t; bersihkanLalu(x, z, 8); for (const k of [...kendaraan]) if (k.hadiahKode && k !== P.mobil) k.buang(); const k = Am.buat(j, x, y + .1, z, h, {}); k.milik = true; k.simpan = true; k.tinggal = 0; k.nama = nama; k.hadiahKode = true; return `${nama} mendarat di dekatmu`; }
function laut() { if (P.mobil) return [0, 'Turun dulu dari kendaraan']; for (const d of [4, 7, 11, 16, 24]) for (let u = 0; u < 6.28; u += .52) { const x = P.pos.x + Math.sin(P.h + u) * d, z = P.pos.z + Math.cos(P.h + u) * d; if (tinggi(x, z, P.pos.y + 6, 30) > -1.6) continue; const k = Am.buat('jetski', x, .1, z, P.h + u, {}); k.milik = true; k.simpan = true; k.hadiahKode = true; return 'Lele Laut menunggu di air'; } return [0, 'Tidak ada air dalam di dekat sini']; }
async function loncat(t) { const L = [P.pos.x, P.pos.y, P.pos.z], T = { x: t.x, z: t.z }; G.kunci = true; try { await UI.gelap(1, .4); await G.Wl.siapkan(T.x, T.z); segarkan(T.x, T.z, true); let y = lantai(T.x, T.z, 30); for (let r = 4; (y < .4 || tinggi(T.x, T.z, 80, 90) > y + 1) && r < 60; r += 4) for (let u = 0; u < 6.28; u += .7) { const x = t.x + Math.sin(u) * r, z = t.z + Math.cos(u) * r, h = lantai(x, z, 30); if (h > .4 && tinggi(x, z, 80, 90) < h + 1) { T.x = x; T.z = z; y = h; r = 99; break; } } if (y > .4) pindah(T.x, y + .05, T.z); else { segarkan(L[0], L[2], true); UI.pesan('Tidak ada tempat berpijak di tujuan', 'info'); } } catch { pindah(...L); UI.pesan('Tujuan belum bisa dimuat. Periksa internet', 'info'); } G.kunci = false; await UI.gelap(0, .5); }
const JAM = [[7, 'Pagi'], [12, 'Siang'], [17.6, 'Sore'], [21.5, 'Malam']], JOGET = ['joget1', 'joget3', 'joget4', 'dlantai', 'tepuk', 'nyanyi'];
// [kode, keterangan, kerja]; kode ditulis tanpa spasi
export const DAFTAR = [
  ['Diri', [
    ['KEBAL', 'Tidak bisa terluka', () => saklar('kebal', 'Kamu kebal', 'Kebal dimatikan')],
    ['SEGARLAGI', 'Nyawa, rompi, dan tenaga penuh', () => { P.nyawa = 100; P.zirah = 100; P.tenaga = 1; P.lemas = 0; return 'Badan segar lagi'; }],
    ['SULTAN', 'Tambah Rp 50 juta', () => { P.uang += 50000; return 'Rp 50 juta masuk dompet'; }],
    ['KILAT', 'Lari dua kali lebih cepat', () => saklar('kilat', 'Kakimu secepat kilat', 'Lari kembali biasa')],
    ['LOMPATBULAN', 'Lompat setinggi atap', () => saklar('bulan', 'Gravitasi bulan', 'Gravitasi kembali biasa')],
    ['TINJUMAUT', 'Pukulan melempar lawan', () => saklar('tinju', 'Tinjumu berbahaya', 'Tinju kembali biasa')],
    ['LANGITTUJUH', 'Terlempar ke langit dengan parasut', () => { if (!bebas()) return [0, 'Berdirilah di luar ruangan dulu']; P.punya.parasut = { mag: Math.max(1, P.punya.parasut?.mag || 0), cad: 0 }; P.pos.y += 420; Pr.mulai(Object.assign(new THREE.Vector3(Math.sin(P.h) * 6, 4, Math.cos(P.h) * 6), { salto: true }), false); P.badan && P.o.pos.copy(P.pos); return 'Selamat jatuh. Lompat untuk membuka parasut'; }]]],
  ['Senjata', [
    ['GUDANGSENJATA', 'Semua senjata dan peluru', () => { for (const n in SENJATA) if (n !== 'tangan') { const S = SENJATA[n]; if (S.lempar) beri(n, 10); else beri(n, S.dekat ? 0 : S.mag * 8); } if (P.mode === 'kaki') P.roda = true; return K.sentuh ? 'Semua senjata siap. Ketuk yang mau dipakai' : 'Semua senjata siap. Tahan Q untuk memilih'; }],
    ['PELURUBANJIR', 'Peluru tidak pernah habis', () => saklar('peluru', 'Peluru tidak akan habis', 'Peluru kembali terbatas')]]],
  ['Polisi', [
    ['BERSIHNAMA', 'Hapus semua bintang', () => { Pl.bersih(); return 'Namamu bersih'; }],
    ['BURONAN', 'Tambah satu bintang', () => { Pl.naikkan(Math.min(5, Pl.S.level + 1)); return 'Polisi makin marah'; }],
    ['POLISILIBUR', 'Polisi tidak pernah mengejar', () => saklar('libur', 'Polisi sedang libur', 'Polisi masuk kerja lagi')]]],
  ['Kendaraan', [
    ['WALETMERAH', 'Mobil sport Walet', () => mobil('coupe', 'Walet')], ['GUNTURDATANG', 'Mobil otot Guntur', () => mobil('otot', 'Guntur')], ['BADAKLIAR', 'Kabin ganda Badak', () => mobil('dcab', 'Badak')],
    ['BELALANG', 'Motor trail Belalang', () => mobil('trail', 'Belalang')], ['SEMUTKOTA', 'Bajaj Semut', () => mobil('bajaj', 'Semut')],
    ['CAPUNGBESI', 'Helikopter Kolibri', () => udara('kolibri', 'Kolibri')], ['LELELAUT', 'Jetski, dekat air dalam', laut],
    ['MOBILBAJA', 'Kendaraanmu tidak bisa rusak', () => saklar('baja', 'Kendaraanmu sekeras baja', 'Kendaraan bisa rusak lagi')]]],
  ['Dunia', [
    ['CERAHLAGI', 'Hentikan hujan', () => { G.hj = 0; G.cuaca = 900; return 'Langit cerah'; }], ['HUJANDERAS', 'Turunkan hujan', () => { G.hj = 1; G.cuaca = 300; return 'Hujan turun'; }],
    ['PUTARJAM', 'Pagi, siang, sore, lalu malam', () => { if (G.jamHenti) return [0, 'Waktu sedang dikunci oleh misi']; const j = JAM.find(q => q[0] > G.jam + .2) || JAM[0]; if (j[0] < G.jam) G.hari++; G.jam = j[0]; return j[1]; }],
    ['GERAKLAMBAT', 'Dunia melambat', () => { const r = saklar('lambat', 'Dunia melambat', 'Waktu kembali biasa'); G.tempo = aktif.lambat ? .38 : 1; return r; }],
    ['PESTAJALANAN', 'Warga di sekitar berjoget', () => { let n = 0; for (const p of pejalan) if (['jalan', 'diam'].includes(p.st) && !p.tetap && !p.patroli && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 60) { p.st = 'diam'; p.lm = 40; p.main(JOGET[n++ % JOGET.length], .4); p.o.t = Math.random() * 20; } return n ? `${n} orang berjoget` : [0, 'Tidak ada warga di sekitar']; }],
    ['BUKAPETA', 'Seluruh peta terlihat', () => { const [x, z, w, h] = Jl.batas; for (let j = 0; j <= h; j += 120) for (let i = 0; i <= w; i += 120) Jl.buka(x + i, z + j, 130); return 'Seluruh peta terbuka'; }],
    ['LOMPATKETUJUAN', 'Pindah ke tujuan yang dipasang', () => { const t = G.gpsTitik; if (!t) return [0, 'Pasang tujuan di peta dulu']; if (Ms.misiKini()) return [0, 'Tidak bisa saat menjalani misi']; if (!bebas()) return [0, 'Turun dulu dari kendaraan']; loncat(t); return 'Berangkat ke tujuan'; }]]]];
const PETA = Object.fromEntries(DAFTAR.flatMap(g => g[1]).map(q => [q[0], q]));
export const matikan = k => { if (nyala(k)) PETA[k][2](); }; export const yangAktif = () => Object.keys(SAKLAR).filter(nyala);
export function pasangKode(g, ui) { G = g; UI = ui; G.kode = { DAFTAR, aktif, pakai, matikan, yangAktif }; }
// mengembalikan [berhasil, pesan]
export function pakai(t) { const q = PETA[String(t).toUpperCase().replace(/[^A-Z]/g, '')]; if (!q) return [false, 'Kode tidak dikenal']; if (P.mati || G.kunci) return [false, 'Tunggu sampai adegan selesai']; const r = q[2](); if (Array.isArray(r)) return [false, r[1]]; (Ms.simpanan.kode ||= {})[q[0]] = 1; return [true, r]; }
const SAKLAR = { KEBAL: 'kebal', KILAT: 'kilat', LOMPATBULAN: 'bulan', TINJUMAUT: 'tinju', PELURUBANJIR: 'peluru', POLISILIBUR: 'libur', MOBILBAJA: 'baja', GERAKLAMBAT: 'lambat' }; export const nyala = k => !!aktif[SAKLAR[k]];
export function update() {
  P.kodeKebal = aktif.kebal; P.kodeKilat = aktif.kilat ? 1.9 : 1; P.kodeBulan = !!aktif.bulan;
  if (aktif.peluru) { const S = SENJATA[P.senjata], I = P.punya[P.senjata]; if (I && S?.mag && I.mag < S.mag) I.mag = S.mag; else if (I && S?.lempar && I.mag < 3) I.mag = 3; }
  if (aktif.libur && Pl.S.level > 0) Pl.bersih(true); if (aktif.baja && P.mobil && !P.mobil.mati) P.mobil.nyawa = P.mobil.maksNyawa;
}
// dipanggil saat pukulan pemain mengenai orang
export function pukul(q) { if (!aktif.tinju || !q?.jatuh || q.mati) return; const x = q.x - P.pos.x, z = q.z - P.pos.z, l = Math.hypot(x, z) || 1; if (q.B) q.B.dorong(x / l * 7, 4.5, z / l * 7); else q.jatuh(x / l * 8, 5.4, z / l * 8, 2.5); E.debu(q.x, (q.y || 0) + .8, q.z, 8, .8, 2); }
