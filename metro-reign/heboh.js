// Keramaian kota: klakson bersahutan, sopir memaki, alarm mobil, obrolan berpasangan, kerumunan panik, toa polisi, dan celetukan Alex.
import { P } from './pemain.js';
import { kendaraan } from './kendaraan.js';
import { pejalan } from './warga.js';
import * as Pl from './polisi.js';
import * as Vk from './vokal.js';
import { bunyi, putaran } from './suara.js';
import { ucap } from './antarmuka.js';
const rnd = Math.random, pilih = A => A[rnd() * A.length | 0], jauh = (a, b) => Math.hypot((a.x ?? a.pos.x) - b.x, (a.z ?? a.pos.z) - b.z);
const T0 = {}; let tg = 4, td = 0, tk = 0, to = 4, tt = 5, tp = 0, tkp = 40, tj = 0, gas0 = 0, nk0 = false, ny0 = 100, lv0 = 0; const antre = [];
const nanti = (d, f) => antre.push([d, f]);
// nada klakson tiap kendaraan tetap; bus kadang membalas dengan telolet
export function nada(k, marah) { if (k.jenis === 'bus' || k.jenis === 'wisata') return rnd() < .5 ? pilih(['telolet1', 'telolet2']) : 'klt'; if (k.S?.massa > 3000) return pilih(['klt', 'klt2']); if (k.motor) return pilih(['kl5', 'kl6']); k.nkl ??= rnd() * 4 | 0; return marah ? ['kl2', 'kl4', 'kl7', 'kl3'][k.nkl] : ['kl1', 'kl3', 'kl5', 'kl1'][k.nkl]; }
export function klaksonWarga(k, marah) { bunyi(nada(k, marah), k.pos); if (marah && !k.motor && rnd() < .5) { k.sopirS ??= { x: 0, y: 0, z: 0, wanita: rnd() < .35 }; Object.assign(k.sopirS, { x: k.pos.x, y: k.pos.y, z: k.pos.z }); nanti(.5, () => Vk.seruAcak(k.sopirS, 'sopir', 1.1)); } }
export function panik(x, z) { const t = performance.now() / 1000; if (t < tj) return; let n = 0; for (const p of pejalan) if (jauh(p, { x, z }) < 34) n++; if (n < 4) return; tj = t + 7; bunyi(pilih(['panik1', 'panik2']), { x, y: 4, z }); }
const GP = ['semangat', 'tolak', 'bicara2'];
// gerak badan mengikuti ucapan: orang yang berdiri atau berjalan ikut menggerakkan tangan
export function gerakUcap(p, d) { const o = p.o; if (!o || o.ka || o.bebas || !d || p.tumbang || !['jalan', 'diam', 'nonton', 'cekcok'].includes(p.st)) return; o.atas(o.wanita ? 'wbicara' : pilih(GP), { lama: .22, w: .88 }); const k = o.ka; nanti(d + .15, () => { if (o.ka === k) o.lepasAtas(.3); }); }
function obrol(dt) {
  to -= dt; if (to > 0 || Vk.bicaraCerita() || Pl.S.level) return; const N = Vk.naskah(); if (!N) return; let r = null, bd = 13; for (const p of pejalan) { const q = p.pasangan || p.teman; if (!q || q.dibuang || p.st !== q.st || p.st !== 'diam' && p.st !== 'jalan' || !p.o.tampil) continue; const d = jauh(p, P.pos); if (d < bd) { bd = d; r = [p, q]; } } to = 1.5; if (!r || P.mobil && P.v2 > 5) return;
  const [x, y] = pilih(N.obrol), [p, q] = r, d = ucap(p, x, 3.6) || 2.4; to = d + 12 + rnd() * 10; nanti(d + .25, () => { if (!q.dibuang && q.st === p.st && !p.dibuang) { const e = ucap(q, y, 3.6); if (e && rnd() < .3) nanti(e + .1, () => Vk.seruAcak(p, 'tawa', .8)); } });
}
export function kejadian(j) {
  if (j === 'mati') { bunyi('st_tewas'); } else if (j === 'tangkap') bunyi('st_tangkap'); else if (j === 'naik') Vk.alex(P, 'al_curi', .55, 20); else if (j === 'mobil') Vk.alex(P, 'al_radio', .12, 60);
}
export function siaga(n) { if (n > lv0) { bunyi('st_bintang'); Vk.radioPolisi(Math.min(5, n)); if (n >= 2) nanti(4.5, () => Vk.alex(P, 'al_kabur', .5, 25)); } else if (!n && lv0) { bunyi('st_lolos'); Vk.khusus('pol_hilang', { v: .5 }); nanti(4, () => Vk.alex(P, 'al_lolos', .8, 20)); } lv0 = n; }
export function lukaPemain(n) { if (n > 5 && !P.mati) Vk.alex(P, 'al_sakit', .75, 2.2); }
export function updateHeboh(dt, G) {
  for (let i = antre.length - 1; i >= 0; i--) if ((antre[i][0] -= dt) <= 0) { const f = antre[i][1]; antre.splice(i, 1); f(); }
  td -= dt; if (td > 0) return; const D = .2; td = D; const m = P.mobil, p0 = P.pos, sepi = G.dalam || G.st !== 'main';
  putaran('jantung', 'jantung', !P.mati && P.nyawa < 26 && !sepi ? .55 : 0, 1 + (26 - Math.min(26, P.nyawa)) * .018); let al = null, ad = 60;
  for (const k of kendaraan) { if (k === m || k.dibuang) continue; const d = k.pos.distanceTo(p0); if (d > 60) continue; if (k.mati) { k.alarm = 0; continue; } const S = k.supir?.ai || k.lalu;
    // mobil parkir yang dirusak membunyikan alarm
    if (!k.supir && !k.lalu && !k.milik && !k.motor && !k.S.kapal && !k.S.pesawat) { if (k.nyD != null && k.nyD - k.nyawa > 14 && !(k.alarm > 0) && rnd() < .6) k.alarm = 9 + rnd() * 5; k.nyD = k.nyawa; if (k.alarm > 0) { k.alarm -= D; if (d < ad) { ad = d; al = k; } } continue; }
    if (!S || S.klakson == null || sepi || d > 48) continue; tk -= 0; if (S.tkl > 0) { S.tkl -= D; continue; }
    const dx = p0.x - k.pos.x, dz = p0.z - k.pos.z, s = Math.sin(k.h), c = Math.cos(k.h), u = dx * s + dz * c, w = Math.abs(dx * c - dz * s), halang = u > 0 && u < 11 && w < 2.2 && Math.abs(k.laju) < 2; let n = null; if (S.panik > 0 && rnd() < .06) n = true; else if (halang && (S.hen > 1.1 || S.kaget > 0) && rnd() < .35) { S.sabar = (S.sabar || 0) + 1; n = S.sabar > 1; } else if (S.klakson || S.hen > 7 && rnd() < .018) { n = S.hen > 14; S.klakson = 0; } if (n != null && performance.now() > tp) { klaksonWarga(k, n); S.tkl = 2.2 + rnd() * 3; tp = performance.now() + 420; } }
  putaran('alarm', 'alarm', al && !sepi ? .5 : 0, 1, 7000, al?.pos);
  // klakson pemain dibalas pengendara di dekatnya
  const kl = !!(m && G.klaksonP); if (kl && !nk0) { const A = kendaraan.filter(k => k !== m && (k.lalu || k.supir?.ai?.klakson != null) && !k.mati && k.pos.distanceTo(p0) < 32); const b = A.find(k => k.jenis === 'bus' || k.jenis === 'wisata'); if (b) nanti(.7, () => bunyi(pilih(['telolet1', 'telolet2']), b.pos)); else if (A.length && rnd() < .5) { const k = pilih(A); nanti(.6 + rnd() * .5, () => klaksonWarga(k, rnd() < .35)); } } nk0 = kl;
  // gumam orang banyak
  let g = 0; if (!sepi && !Pl.S.level) for (const p of pejalan) { if (p.st === 'lari' || p.st === 'jatuh') continue; const d = jauh(p, p0); if (d < 24) g += 1 - d / 24; } putaran('gumam', 'gumam', Math.min(.30, Math.max(0, g - 1.2) * .055) * (m ? .4 : 1), 1, 2600); if (!sepi) obrol(D);
  // toa dari mobil polisi yang mengejar
  if (Pl.S.level && !sepi) { tt -= D; if (tt <= 0) { tt = 2; const u = Pl.S.unit.find(u => u.kubu === 'polisi' && !u.k.mati && u.st === 'kejar' && u.k.pos.distanceTo(p0) < 48); if (u && m) { const d = Vk.khusus('pol_toa', { p: u.k, v: 1.5, jarak: 75 }); if (d) tt = d + 7 + rnd() * 6; } } } else tt = 3;
  // letupan knalpot dan katup turbo saat gas dilepas
  if (m && !m.mati && !m.S.kapal && !m.S.pesawat) { if (gas0 > .8 && m.gas < .2 && m.rpm > .62 && Math.abs(m.laju) > 9) { if (['super', 'belati', 'formula', 'coupe', 'otot', 'moge', 'dcab'].includes(m.jenis)) rnd() < .6 && bunyi('letup', m.pos); else if (['sport', 'suv', 'pikap', 'sedan', 'hatch'].includes(m.jenis)) rnd() < .5 && bunyi('turbo', m.pos); } gas0 = m.gas; }
  // pedagang gerobak menjajakan dagangan
  tg -= D; if (tg <= 0) { tg = 2; const A = G.D?.K?.perabot?.gerobak; if (A && !sepi && !Pl.S.level && !(m && P.v2 > 6)) for (let i = 0; i < A.length; i += 5) if (Math.hypot(A[i] - p0.x, A[i + 2] - p0.z) < 13) { Vk.seruAcak(T0[i] ||= { x: A[i], y: A[i + 1], z: A[i + 2], wanita: i % 3 === 0 }, 'jualan', .9); tg = 14 + rnd() * 14; break; } }
  tkp -= D; if (tkp <= 0) { tkp = 45 + rnd() * 80; const s = kendaraan.find(k => k.S.kapal && k.S.massa > 6000 && k.pos.distanceTo(p0) < 420); if (s && !sepi) bunyi('klkapal', s.pos); }
}
