// Wahana yang bisa dinaiki di kota baru: bianglala dan kereta gantung. Alex duduk di kabin, kamera bebas dilihat ke segala arah.
import { naik as tanahNaik } from './kontur.js';
import * as THREE from 'three';
import { P, kam, pindah, pakai } from './pemain.js';
import { K } from './kendali.js';
import * as UI from './antarmuka.js';
import * as Sr from './suara.js';
import { Wl } from './wilayah.js';
let G, naik = null; const v = new THREE.Vector3(), jeda = s => new Promise(r => setTimeout(r, s * 1000));
export const sedang = () => !!naik;
const alat = n => { for (const R of Wl.R) for (const g of R.gerak) if (g.q.nama === n) return g; return null; };
const letak = { // posisi titik gantung kabin i
  kabin(g, i, o) { const q = g.q, b = 2 * Math.PI * i / q.n - Wl.t * q.laju, x = q.R * Math.sin(b); return o.set(q.pos[0] + x * Math.cos(q.a), q.pos[1] + q.R * Math.cos(b), q.pos[2] - x * Math.sin(q.a)); },
  lintas(g, i, o) { const L = g.G; return L.di((Wl.t * g.q.laju + L.L * i / g.q.n) % L.L, o); } };
async function mulai(jenis, asal, harga, nama) {
  if (naik || P.mode !== 'kaki' || G.kunci) return; const g = alat(jenis === 'lintas' ? 'gondola' : 'kabin0'); if (!g || (jenis === 'lintas' && !g.G)) return; if (P.uang < harga) { UI.pesan('Uangmu kurang.'); return; } P.uang -= harga; Sr.bunyi('uang'); G.kunci = true; await UI.gelap(1, .4);
  let i = 0, d0 = 1e9; for (let k = 0; k < g.q.n; k++) { letak[jenis](g, k, v); const d = jenis === 'kabin' ? v.y : Math.hypot(v.x - asal.x, v.z - asal.z) + (() => { const a = v.clone(); g.G.di((Wl.t * g.q.laju + g.G.L * k / g.q.n + 3) % g.G.L, v); return Math.hypot(v.x - asal.tx, v.z - asal.tz) < Math.hypot(a.x - asal.tx, a.z - asal.tz) ? 0 : 200; })(); if (d < d0) { d0 = d; i = k; } }
  if (P.senjata !== 'tangan') pakai('tangan'); naik = { g, i, jenis, asal, t: 0, aman: P.aman }; P.aman = true; P.mode = 'acara'; P.rendah = true; P.v.set(0, 0, 0); P.o.lepasAtas(.1); P.o.main('dduk2', .1, 1); P.poseAcara = null; P.kamAcara = [0, 3.1]; P.acara = tiap; tiap(0); kam.lompat = true; kam.yaw = P.h; kam.pitch = -.05; K.baru = {}; await UI.gelap(0, .5); G.kunci = false; UI.petunjuk(K.sentuh ? 'Geser layar untuk melihat-lihat. Ketuk tombol aksi untuk turun' : 'Gerakkan tetikus untuk melihat-lihat. Tekan E untuk turun'); UI.tempatBaru(nama);
}
function tiap(dt) { const n = naik; if (!n) return; n.t += dt; letak[n.jenis](n.g, n.i, v); P.pos.set(v.x, v.y - (n.jenis === 'kabin' ? 2.92 : 3.98), v.z); P.h = n.jenis === 'kabin' ? n.g.q.a + Math.PI / 2 : n.g.G.h; if (n.jenis === 'kabin' ? n.t > 2 * Math.PI / n.g.q.laju : n.t > 12 && Math.hypot(v.x - n.asal.tx, v.z - n.asal.tz) < 7) selesai(true); }
async function selesai(sampai) { const n = naik; if (!n || n.usai) return; n.usai = true; G.kunci = true; await UI.gelap(1, .4); const a = n.asal, ke = n.jenis === 'lintas' && sampai ? a.ke : a; naik = null; P.acara = null; P.kamAcara = null; P.rendah = false; P.aman = n.aman; P.o.lepasAtas(.1); pindah(ke.x, ke.y + .05, ke.z, ke.h); kam.yaw = ke.h; G.kunci = false; await UI.gelap(0, .5); }
export function aksi() { if (!naik) return false; if (naik.t > 1.5) selesai(false); return true; }
export function batal() { if (naik) { P.aman = naik.aman; naik = null; P.acara = null; P.kamAcara = null; P.rendah = false; } }
export function daftarTempat(g, T, ada) {
  G = g; const S = {}; for (const R of Wl.R) for (const [j, x, z, n] of R.w.tempat) S[j] = { x, z, n }; const y = 3.15; const th = q => tanahNaik(q.x, q.z);
  if (S.bianglala) { const s = S.bianglala, A = { x: s.x, y, z: s.z, h: .62 }; T({ id: 'bianglala', x: s.x, z: s.z, r: 1.5, warna: 0xff6ab8, ikon: 'main', nama: 'Bianglala', label: 'Naik bianglala Rp 20 rb', ada, aksi: () => mulai('kabin', A, 20, 'Bianglala Dermaga Ria') }); }
  if (S.gondola && S.gondolaatas) { const a = S.gondola, b = S.gondolaatas, h = Math.atan2(a.x - b.x, a.z - b.z), A = { x: a.x, y: 3.1 + th(a), z: a.z, h }, B = { x: b.x, y: 134.1 + th(b), z: b.z, h: h + Math.PI }; A.ke = B; B.ke = A; A.tx = b.x; A.tz = b.z; B.tx = a.x; B.tz = a.z; for (const [id, q] of [['gondola', A], ['gondolaatas', B]]) T({ id, x: q.x, z: q.z, y: q === B ? q.y : undefined, yy: q === B ? q.y : undefined, dekat: q === B ? () => Math.abs(P.pos.y - q.y) < 2.5 : undefined, r: 1.6, warna: 0xff6ab8, ikon: 'kereta', nama: q === A ? 'Kereta Gantung' : 'Kereta Gantung (atas)', label: q === A ? 'Naik ke Puncak Cemara Rp 25 rb' : 'Turun ke kota Rp 25 rb', ada, aksi: () => mulai('lintas', q, 25, 'Kereta Gantung Awan') }); }
}
