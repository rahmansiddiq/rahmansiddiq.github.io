// Obrolan warga yang hidup: satu orang bicara dengan rahang bergerak, yang lain menyimak dan menghadap dia, lalu bergantian. Yang berjalan berdua sesekali saling menoleh.
import { TB } from './rig.js';
const rnd = Math.random, sud = x => Math.atan2(Math.sin(x), Math.cos(x)), pilih = A => A[rnd() * A.length | 0];
const BICARA = ['bicara', 'bicara2', 'ngobrol', 'semangat'], BICARAW = ['wbicara', 'ngobrol', 'bicara2'], SIMAK = ['dengar', 'dengar', 'angguk', 'lipat'], SIMAKW = ['dengar', 'angguk', 'wdiam'];
// kurva buka-tutup rahang selama satu giliran: suku kata 4 sampai 6 kali per detik dengan jeda antarfrasa
function ucapan(lama) { const n = Math.ceil(lama * 30), e = new Float32Array(n), f = 4.4 + rnd() * 1.6, a = rnd() * 6; let jeda = 0; for (let i = 0; i < n; i++) { const t = i / 30; if (jeda > 0) { jeda--; continue; } if (rnd() < .014) { jeda = 6 + rnd() * 12 | 0; continue; } e[i] = Math.max(0, .5 + .5 * Math.sin(t * f * 6.283 + a) + .22 * Math.sin(t * f * 9.7)) * (.55 + .35 * Math.sin(t * 2.1 + a)); } return e; }
const gerak = (p, lama) => { if (!p.o.bc) p.o.bc = { t: performance.now(), e: ucapan(lama), em: '' }; };
const K = new Set();
export function mulaiObrolan(A) { const o = { A, g: -1, sisa: 0 }; for (const p of A) p.obr = o; K.add(o); return o; }
const diamkan = p => { if (p.o?.bc && !p.o.bc.suara && p.o.bc.em === '') p.o.bc = null; };
function bubar(o) { for (const p of o.A) if (p.obr === o) { p.obr = null; diamkan(p); } K.delete(o); }
export function langkahObrolan(dt) {
  for (const o of K) { if (o.A.some(p => p.dibuang || p.st !== 'diam' || p.obr !== o) || o.A.some(p => p.tr?.sibuk)) { bubar(o); continue; } if ((o.sisa -= dt) > 0) continue; const n = o.A.length; o.g = o.g < 0 ? rnd() * n | 0 : n > 2 && rnd() < .4 ? (o.g + 2) % n : (o.g + 1) % n; o.sisa = 2.4 + rnd() * 3.2; o.A.forEach((p, i) => { const w = p.o.wanita, k = i === o.g ? pilih(w ? BICARAW : BICARA) : pilih(w ? SIMAKW : SIMAK); if (p.m !== k) { p.main(k, .45); p.o.t = rnd() * 60; } if (i === o.g) gerak(p, o.sisa); else diamkan(p); }); }
}
// berjalan berdua: bergantian bicara
export function berdua(p, dt) { const q = p.teman; if (!q) return; if (p.utama === undefined) { p.utama = !(q.utama); } if (!p.utama) return; p.tb_ = (p.tb_ ?? rnd() * 2) - dt; if (p.tb_ > 0) return; p.tb_ = 2 + rnd() * 4.5; const a = rnd() < .5 ? p : q, b = a === p ? q : p; if (rnd() < .8) gerak(a, p.tb_ * .9); a.lirik = 1.2 + rnd() * 1.6; b.lirik = .5 + rnd() * 1.2; }
// arah kepala: ke yang sedang bicara, ke teman berjalan, atau ke pemain yang lewat dekat sekali
export function tengok(o, p, dt, P) {
  let x = null, z = 0, mx = .8; const ob = p.obr; if (ob && p.st === 'diam') { const s = ob.A[ob.g], t = s === p ? ob.A[(ob.g + 1 + ((ob.sisa * .7 | 0) % Math.max(1, ob.A.length - 1))) % ob.A.length] : s; if (t && t !== p) { x = t.x; z = t.z; } } else if (p.lirik > 0) { p.lirik -= dt; const q = p.teman; if (q && !q.dibuang) { x = q.x; z = q.z; mx = .62; } }
  else if (p.st === 'diam' || p.st === 'jalan' || p.st === 'duduk') { const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = dx * dx + dz * dz; if (d < 7 && !p.hp && !p.merekam) { p.lp = (p.lp || 0) + dt; if (p.lp < 2.6) { x = P.pos.x; z = P.pos.z; mx = .7; } } else if (d > 30) p.lp = 0; }
  let s = 0; if (x !== null) { const h = sud(Math.atan2(x - p.x, z - p.z) - p.h); if (Math.abs(h) < 2) s = Math.max(-mx, Math.min(mx, h)); } p.kt_ = (p.kt_ || 0) + (s - (p.kt_ || 0)) * Math.min(1, dt * 4.5); if (Math.abs(p.kt_) > .02) { o.putar(TB.Head, 0, 1, 0, p.kt_); o.fk(TB.Head + 1); }
}
