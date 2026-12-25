// Kode dunia: KIAMAT (langit merah, meteor, kerusuhan) dan WARGABERSENJATA.
import * as THREE from 'three';
import { U } from './inti.js';
import { P, PT } from './pemain.js';
import { petarung, SENJATA } from './laga.js';
import { pejalan, KATA, Wg } from './warga.js';
import { kendaraan } from './kendaraan.js';
import { warga as sopir } from './lalu.js';
import * as Lm from './lempar.js';
import * as E from './efek.js';
const rnd = Math.random, a = new THREE.Vector3(), v = new THREE.Vector3(), pilih = A => A[rnd() * A.length | 0]; export const Ki = { kiamat: false, senjata: false, w: 0 }; let tm = 2, tr = 0, tb = 6, tp = 8, tw = 0, bunyi = () => { }, G = null, sibuk = () => false;
export function pasang(g, b, s) { G = g; bunyi = b; sibuk = s; Wg.angkatSenjata = p => { if (!Ki.senjata || p.tetap || p.patroli || p.st === 'jatuh' || p.st === 'bangun' || p.dibuang || jumlah() > 9) return false; p.lepas(); siapkan(p.jadiPetarung(PT), null); return true; }; }
const jumlah = () => { let n = 0; for (const q of petarung) if (q.kubu === 'warga' && !q.mati || q.kacau && !q.mati) n++; return n; }, MERAH = { uZen: [.22, .035, .02], uHor: [1.05, .26, .08], uGlo: [1.6, .42, .10], uWM: [1.9, .62, .30] };
// dipanggil sesudah langit dihitung
export function langit() { const w = Ki.w; if (w < .004) return; const k = w * .82, gl = .35 + .65 * (1 - U.uMalam.value * .6); for (const n in MERAH) { const t = U[n].value, m = MERAH[n]; if (t.isColor) { t.r += (m[0] * gl - t.r) * k; t.g += (m[1] * gl - t.g) * k; t.b += (m[2] * gl - t.b) * k; } else { t.x += (m[0] * gl - t.x) * k; t.y += (m[1] * gl - t.y) * k; t.z += (m[2] * gl - t.z) * k; } } U.uKab.value.x *= 1 + w * 2.2; U.uAwan.value += (.8 - U.uAwan.value) * w; }
function siapkan(q, lawan) { q.kacau = true; q.gantiSenjata?.(pilih(['pistol', 'pistol', 'smg', 'badai', 'macan'])); q.kubu = lawan ? 'kacau' + (rnd() * 1e6 | 0) : 'warga'; q.lawan = lawan; q.kali = lawan ? .7 : .2; q.sadar = true; q.umur = 0; return q; }
const dekat = (x, z, R, bukan) => { let r = null, bd = R; for (const A of [pejalan, petarung]) for (const p of A) { if (p === bukan || p.mati || p.tewas || p.st === 'jatuh' || p.tetap || p.dalam || p.kubu === 'polisi' || p.kubu === 'kawan') continue; const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; r = p; } } return r; };
function kerusuhan(api) { const C = pejalan.filter(p => !p.tetap && !p.patroli && ['jalan', 'diam', 'lari', 'nonton', 'ringkuk'].includes(p.st) && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 48); if (C.length < 2) return; const p = pilih(C), q = dekat(p.x, p.z, 26, p); if (!q) return; if (api && jumlah() < 8) { p.lepas(); siapkan(p.jadiPetarung(q), q); } else if (q.warga) { p.kapok = q.kapok = false; p.mulaiLawan(q); if (q.st !== 'lawan') q.mulaiLawan(p, true); } }
function meteor() { let n = 0; for (const p of Lm.terbang) if (p.n === 'meteor') n++; if (n > 2) return; const g = rnd() * 6.28, R = 22 + rnd() * rnd() * 100, f = Math.atan2(P.v.x, P.v.z), md = P.v2 > 6 ? P.v2 * 1.6 : 0, x = P.pos.x + Math.sin(g) * R + Math.sin(f) * md, z = P.pos.z + Math.cos(g) * R + Math.cos(f) * md, u = rnd() * 6.28; v.set(Math.sin(u) * 26, -62, Math.cos(u) * 26); a.set(x, P.pos.y + 3, z).addScaledVector(v, -2.4); Lm.lontar('meteor', a, v, null); if (rnd() < .4) bunyi('guntur'); }
export function update(dt) {
  const on = Ki.kiamat && !sibuk(); Ki.w += ((on ? 1 : 0) - Ki.w) * Math.min(1, dt * .8); if (!on && Ki.w < .01) Ki.w = 0;
  if (Ki.senjata) { if ((tw -= dt) <= 0) { tw = 1; for (const p of pejalan) if (!p.tetap) p.bersenjata = p.senjataku = true; } if (!sibuk() && (tp -= dt) <= 0) { tp = 14 + rnd() * 12; kerusuhan(true); } } else if (tw > -1e8) { tw = -1e9; for (const p of pejalan) p.bersenjata = false; }
  for (let i = petarung.length - 1; i >= 0; i--) { const q = petarung[i]; if (!q.kacau || q.mati) { if (q.kacau && Math.hypot(q.x - P.pos.x, q.z - P.pos.z) > 95) q.buang(); continue; } q.umur += dt; const D = Math.hypot(q.x - P.pos.x, q.z - P.pos.z); if (D > 95 || !on && !Ki.senjata && q.kubu !== 'warga' && q.umur > 6 && D > 30) { q.buang(); continue; } if (q.lawan && (q.lawan.mati || q.lawan.dibuang || q.lawan.st === 'jatuh' || Math.hypot(q.lawan.x - q.x, q.lawan.z - q.z) > 50)) { const n = dekat(q.x, q.z, 34, q); q.lawan = n && (on || Ki.senjata) ? n : null; if (!q.lawan) { q.lawan = PT; q.sadar = false; q.kali = .2; if (!(on && rnd() < .25)) { q.lawan = null; q.kubu = 'warga'; q.tahanTembak = true; } } } }
  if (!on) return; if ((tm -= dt) <= 0) { tm = 1.6 + rnd() * 2.8; meteor(); } if ((tr -= dt) <= 0) { tr = 1.1 + rnd() * 1.4; kerusuhan(rnd() < (Ki.senjata ? .9 : .45)); for (const s of sopir) if (rnd() < .5) s.panik = 6; }
  if ((tb -= dt) <= 0) { tb = 7 + rnd() * 7; const C = kendaraan.filter(k => k !== P.mobil && !k.mati && !k.milik && !k.kebal && !k.S.pesawat && !k.S.kapal && k.tampil && k.pos.distanceTo(P.pos) > 18 && k.pos.distanceTo(P.pos) < 80); if (C.length) { const k = pilih(C); k.nyawa = Math.min(k.nyawa, k.maksNyawa * .13); } if (rnd() < .5) { G.kk = 1; bunyi('guntur'); } }
}
export const bersih = () => { for (const q of [...petarung]) if (q.kacau) q.buang(); };
