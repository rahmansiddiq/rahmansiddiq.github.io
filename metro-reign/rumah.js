// Rumah yang bisa dibeli: tujuh alamat, tiga jenis isi. Di dalamnya bisa tidur, mandi, makan, nonton, dan menerima pacar.
import * as THREE from 'three';
import * as UI from './antarmuka.js';
import * as Sr from './suara.js';
import * as Hb from './hubungan.js';
import { masuk } from './dalam.js';
import { pasang, U } from './inti.js';
import { P } from './pemain.js';
export const JENIS_R = { petak: 'Satu kamar, dapur kecil, kamar mandi pancuran.', apartemen: 'Jendela lebar, dapur terbuka, kamar mandi kaca.', vila: 'Ruang tinggi, bak rendam, ruang makan panjang.' };
export const RUMAH = [
  { id: 'gang', r: 'petak', n: 'Kontrakan Gang Pasar', kota: 'Vyom City', h: 14000, p: [-213.53, 3.16, 21.22, 3.134], w: '#3f7a78' },
  { id: 'nelayan', r: 'petak', n: 'Rumah Kampung Nelayan', kota: 'Vyom City', h: 26000, p: [-444.08, 3.16, 343.78, .001], w: '#a8562f' },
  { id: 'karang', r: 'petak', n: 'Rumah Pesisir Karang', kota: 'Kota Karang', h: 38000, p: [1457.02, 3.15, 879.92, -2.963], w: '#2f6f9a' },
  { id: 'pusat', r: 'apartemen', n: 'Apartemen Pusat Kota', kota: 'Vyom City', h: 85000, p: [192.02, 3.16, -40.74, 1.568], w: '#2c3035' },
  { id: 'marina', r: 'apartemen', n: 'Apartemen Marina Karang', kota: 'Kota Karang', h: 115000, p: [1354, 3.15, 756.56, 3.136], w: '#1f4a5a' },
  { id: 'awan', r: 'vila', n: 'Vila Kota Awan', kota: 'Kota Awan', h: 190000, p: [-24.80, 3.15, 1422.82, 2.795], w: '#7a3a22' },
  { id: 'teluk', r: 'vila', n: 'Vila Kolam Karang', kota: 'Kota Karang', h: 260000, p: [1200.53, 3.15, 723.58, -.07], w: '#7a4a2a' } ];
let G, H, S = () => ({}), grup = null; const M = {}; export const punya = id => !!S().rumah?.[id]; export const jumlah = () => Object.keys(S().rumah || {}).length;
const papan = (q, milik) => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'); g.fillStyle = milik ? '#16324a' : '#c9302c'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 74px system-ui, sans-serif'; g.fillText(milik ? 'ALEX' : 'DIJUAL', 256, 82); g.font = '600 34px system-ui, sans-serif'; g.fillText(milik ? q.n : 'Rp ' + UI.uang(q.h), 256, 134, 480); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// pintu, bingkai, atap kecil, lampu, dan papan nama ditempel di dinding bangunan
function bangunPintu(q) {
  const g = new THREE.Group(), [x, y, z, h] = q.p, bh = (c, k = .7, e) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: k }); if (e) { m.emissive = new THREE.Color(e); m.emissiveIntensity = 1.6; } return pasang(m, null, 'dp'); }, kt = (w, t, d, X, Y, Z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), m); b.position.set(X, Y, Z); b.castShadow = true; b.receiveShadow = true; g.add(b); return b; };
  const bk = bh('#e9e4d8', .6), dn = bh(q.w, .45), gl = bh('#15181b', .35), lg = bh('#c9a45a', .3), bt = bh('#8d8a84', .9); kt(1.34, 2.44, .10, 0, 1.22, .05, bk); kt(1.02, 2.16, .08, 0, 1.12, .10, dn); for (const [Y, T] of [[.62, .72], [1.55, .78]]) kt(.70, T, .03, 0, Y, .15, dn); kt(.05, .22, .06, .40, 1.08, .17, lg); kt(1.7, .12, 1.0, 0, .06, .5, bt); kt(1.9, .10, 1.05, 0, 2.62, .52, gl); for (const s of [1, -1]) kt(.05, .05, 1.0, s * .85, 2.52, .5, gl); kt(.14, .30, .14, -.95, 1.95, .12, bh('#fff2d0', .4, '#ffcf8a'));
  const pp = new THREE.Mesh(new THREE.BoxGeometry(1.15, .36, .04), bh('#ffffff', .6)); pp.position.set(1.42, 1.72, .06); g.add(pp); g.papan = pp; g.position.set(x, y, z); g.rotation.y = h; g.updateMatrixWorld(true); g.visible = false; grup.add(g); return g;
}
function pasangPapan(q) { const g = M[q.id], m = punya(q.id); if (g.milik === m) return; g.milik = m; const b = g.papan.material; b.map?.dispose(); b.map = papan(q, m); b.needsUpdate = true; }
export function update(dt) { if (!grup || (update.t = (update.t || 0) - dt) > 0) return; update.t = .6; for (const q of RUMAH) { const d = Math.hypot(q.p[0] - P.pos.x, q.p[2] - P.pos.z), v = d < 170 && !G.dalam; if (v && !M[q.id]) M[q.id] = bangunPintu(q); const g = M[q.id]; if (!g) continue; g.visible = v; if (v) pasangPapan(q); } grup.visible = !G.dalam; }
export const depan = q => { const [x, y, z, h] = q.p; return { id: 'rm_' + q.id, r: q.r, n: q.n, nama: q.n, x: x + Math.sin(h) * 1.15, z: z + Math.cos(h) * 1.15, y, h }; };
export async function beli(q) { if (P.uang < q.h) { UI.pesan(`Uangmu kurang. Harganya Rp ${UI.uang(q.h)}.`); return false; } P.uang -= q.h; (S().rumah ||= {})[q.id] = S().hari || 1; Sr.bunyi('beli'); Sr.bunyi('st_misi'); UI.selesai(q.n, 0, 'Rumah ini sekarang milikmu. Masuk lewat pintunya kapan saja.'); H.simpan(true); return true; }
async function pintu(q) { if (punya(q.id)) { S().rumahKini = q.id; masuk(q.r, depan(q)); return; } const n = await UI.daftar(q.n, [{ i: 'rumah', b: 'Beli rumah ini', t: `${JENIS_R[q.r]} ${q.kota}.`, h: q.h, l: 'Beli' }, { i: 'info', b: 'Lihat-lihat dulu', t: 'Masuk sebentar tanpa membeli.', l: 'Masuk', bebas: 1 }]); if (n === 0) beli(q); else if (n === 1) masuk(q.r, depan(q), { lihat: true }); }
export async function agen() { // dari HP: daftar rumah
  const n = await UI.daftar('Agen Rumah', RUMAH.map(q => ({ i: 'rumah', b: q.n, t: `${q.kota}. ${JENIS_R[q.r]}`, h: punya(q.id) ? 0 : 0, l: punya(q.id) ? 'Pasang tujuan' : `Lihat, ${UI.uang(q.h)}`, bebas: 1 })), { ket: 'Pilih rumah untuk memasang tujuan di peta. Rumah dibeli di depan pintunya.' }); if (n == null) return; const d = depan(RUMAH[n]); G.gpsTitik = { x: d.x, z: d.z }; H.hitungGps(); UI.pesan(`Tujuan dipasang: ${RUMAH[n].n}.`, 'peta'); }
export function buat(h) { H = h; G = h.G; S = () => h.simpanan; }
export function tempat(T, luar, scene) { grup = new THREE.Group(); grup.name = 'rumahAlex'; scene.add(grup); for (const q of RUMAH) { const d = depan(q); T({ id: 'rm_' + q.id, x: d.x, z: d.z, r: 1.25, warna: 0x9a8cff, ikon: 'rumah', nama: q.n, get label() { return punya(q.id) ? 'Masuk rumah' : 'Lihat rumah dijual'; }, get st() { return !punya(q.id); }, ada: luar, aksi: () => pintu(q) }); } }
