// Suara orang: dialog cerita, seruan warga, polisi, Alex, dan penyiar radio. Rahang mengikuti keras suaranya, badan ikut bergerak.
import { unduhBerkas } from './bumi.js';
import { inggris } from './bahasa.js';
import { alat, bunyi, bukaSuara } from './suara.js';
let J = null, Jp = null, B = {}, ganti = 0; const buf = new Map(), jalan = []; export const naskah = () => J?.n;
export const status = { siap: {}, gagal: {}, buka: 0, rusak: 0, main: 0, sebab: '' };
const tidur = ms => new Promise(r => setTimeout(r, ms)), teks = o => new TextDecoder().decode(o);
// tiap bagian dicoba terus sampai berhasil; suara cerita dan warga lebih dulu, penyiar radio terakhir. Mengalah pada data kota paling lama 12 detik.
async function tarik(n, kerja) { const g = ganti; for (let ke = 0; ; ke++) { try { const r = await kerja(); if (g !== ganti) return null; status.siap[n] = true; delete status.gagal[n]; return r; } catch (e) { if (g !== ganti) return null; status.gagal[n] = String(e?.message || e).slice(0, 80); await tidur(Math.min(30000, 2500 * (ke + 1))); } } }
export async function muatVokal(sibuk) { const g = ganti, x = inggris() ? 'e' : '', j = await tarik('naskah', async () => JSON.parse(teks(await unduhBerkas('ucap' + x + '.json')))); if (g !== ganti) return; J = j; for (const b of ['c', 's', 'r']) { for (let i = 0; i < 24 && sibuk?.(); i++) await tidur(500); const d = await tarik(b, () => unduhBerkas('ucap' + x + b + '.mp3')); if (g !== ganti) return; B[b] = d; }
  const jp = await tarik('naskahp', async () => JSON.parse(teks(await unduhBerkas('ucap' + x + 'b.json')))), bp = g === ganti && await tarik('p', () => unduhBerkas('ucap' + x + 'p.mp3')); if (g !== ganti) return; Jp = jp; B.p = bp; }
// bahasa diganti: suara yang sedang jalan dihentikan, lalu bank suara bahasa itu dimuat
export function gantiSuara() { ganti++; for (const h of jalan) hentikan(h); J = null; Jp = null; B = {}; buf.clear(); status.siap = {}; status.gagal = {}; muatVokal(); }
const BANK = { p: 'p', c: 'c', s: 's', k: 's', r: 'r' };
// klip dibuka saat pertama dipakai; sampul kerasnya (30 per detik) dipakai untuk gerak rahang
function ambilKlip(g, q) { const id = g + q[0]; let r = buf.get(id); if (r) { buf.delete(id); buf.set(id, r); return r; } const a = alat(), b = B[BANK[g]]; if (!a || !b) return null; r = bukaSuara(a.ctx, b, q[0], q[1]).then(d => { status.buka++; const c = d.getChannelData(0), n = Math.round(d.sampleRate / 30), e = new Float32Array(Math.ceil(c.length / n)); let m = .001; for (let i = 0; i < e.length; i++) { let s = 0; const z = Math.min(c.length, (i + 1) * n); for (let k = i * n; k < z; k += 3) s += c[k] * c[k]; e[i] = Math.sqrt(s / n * 3); if (e[i] > m) m = e[i]; } for (let i = 0; i < e.length; i++) e[i] = Math.min(1, e[i] / m * 1.25); return { d, e }; }).catch(e => { status.rusak++; status.sebab = String(e?.message || e || 'tidak terbaca').slice(0, 80); buf.delete(id); return null; }); buf.set(id, r); if (buf.size > 90) buf.delete(buf.keys().next().value); return r; }
const posisi = p => p && (p.isVector3 ? p : p.pos || (p.x != null ? p : null));
// o: { v keras, p sumber (orang atau titik), jarak, hp suara telepon, bus, orang }
function putar(g, q, o = {}) {
  const a = alat(); if (!a || !q) return 0; const r = ambilKlip(g, q); if (!r) return 0; const h = { p: o.p, henti: false, s: null, akhir: performance.now() + q[2] * 1000 + 60, cerita: o.cerita }; jalan.push(h);
  r.then(k => { if (!k || h.henti) return; const c = a.ctx, s = c.createBufferSource(), v = c.createGain(); s.buffer = k.d; let x = s; if (o.hp) { const f = c.createBiquadFilter(), f2 = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 480; f2.type = 'lowpass'; f2.frequency.value = 2900; s.connect(f); f.connect(f2); x = f2; } x.connect(v); let w = null; if (c.createStereoPanner) { w = c.createStereoPanner(); v.connect(w); w.connect(o.bus || a.BV); } else v.connect(o.bus || a.BV); h.s = s; h.v = v; h.w = w; h.k = o; taruhSuara(h, a, true); s.start(); status.main++; s.onended = () => { h.henti = true; }; const O = o.p?.o; if (O) O.bc = { e: k.e, t: performance.now() + 20, em: q[3]?.[0] }; h.akhir = performance.now() + k.d.duration * 1000; });
  return q[2];
}
const R2 = { x: 0, y: 0, z: 0 };
function taruhSuara(h, a, awal) { const o = h.k, q = posisi(h.p); let g = o.v ?? 1, pn = 0; if (q && o.jarak) { const dx = q.x - a.ember.x, dy = (q.y ?? a.ember.y) + 1.5 - a.ember.y, dz = q.z - a.ember.z, d = Math.hypot(dx, dy, dz); g *= d > o.jarak ? 0 : 1 / (1 + Math.pow(d / 7, 1.5)); pn = d > 1.2 ? Math.max(-.8, Math.min(.8, (dx * a.kanan.x + dy * a.kanan.y + dz * a.kanan.z) / d)) : 0; } const t = a.ctx.currentTime; if (awal) { h.v.gain.value = g; if (h.w) h.w.pan.value = pn; } else { h.v.gain.setTargetAtTime(g, t, .06); h.w?.pan.setTargetAtTime(pn, t, .06); } }
export function segarVokal() { const a = alat(), t = performance.now(); if (!a) return; for (let i = jalan.length - 1; i >= 0; i--) { const h = jalan[i]; if (h.henti || t > h.akhir + 200) { jalan.splice(i, 1); continue; } if (h.v && h.p && h.k.jarak) taruhSuara(h, a); } }
export const bicaraCerita = () => jalan.some(h => h.cerita && !h.henti);
function hentikan(h) { if (h.henti) return; h.henti = true; const O = h.p?.o; if (O) O.bc = null; if (h.s) { const a = alat(); h.v.gain.setTargetAtTime(0, a.ctx.currentTime, .025); try { h.s.stop(a.ctx.currentTime + .12); } catch { } } }
export const hentiCerita = () => { for (const h of jalan) if (h.cerita) hentikan(h); };
// kalimat cerita: mengembalikan lamanya (detik), atau 0 kalau tidak ada suaranya
// klip satu kalimat: bank cerita, atau bank pacar baru (p) yang dimuat paling akhir
const cariK = (s, t) => { const k = s + '|' + t.replace(/\s+/g, ' '), q = J?.c[k]; if (q) return ['c', q]; const r = Jp?.[k]; return r ? ['p', r] : null; };
export function cerita(s, t, orang, hp) { hentiCerita(); const q = cariK(s, t); if (!q) return 0; return putar(q[0], q[1], { p: orang, v: 1.05, cerita: true, hp }); }
// emosi utama kalimat: menentukan gerak tubuh dan sikap kepala
export const emosi = (s, t) => cariK(s, t)?.[1][3]?.[0];
export const siapkanCerita = L => { for (const [s, t] of L) { const q = cariK(s, t); if (q) ambilKlip(q[0], q[1]); } };
// seruan warga dan polisi; suara tiap orang tetap sama
let tj = 0; const baru = new Map();
export function seru(p, t, v = 1) {
  if (!J) return 0; const w = p.o ? p.o.wanita : p.wanita, A = J.s[(w ? 'P|' : 'L|') + t] || J.s[(w ? 'L|' : 'P|') + t]; if (!A) return 0; const n = performance.now(); if (n - (baru.get(t) || -1e4) < 2600) return 0; let m = 0; for (const h of jalan) if (!h.henti && !h.cerita) { if (h.p === p) hentikan(h); else m++; } if (m >= 5) return 0; baru.set(t, n); p.sv ??= Math.random() * 24 | 0; return putar('s', A[p.sv % A.length], { p, v: 1.15 * v, jarak: 42 });
}
export const seruAcak = (p, k, v) => { const A = J?.n.seru[k]; return A ? seru(p, A[Math.random() * A.length | 0], v) : 0; };
export const pilihKhusus = k => { const A = Object.keys(J?.k || {}).filter(q => q.startsWith(k) && /^\d+$/.test(q.slice(k.length))); return A[Math.random() * A.length | 0]; };
export function khusus(k, o = {}) { const n = pilihKhusus(k); return n ? putar('k', J.k[n], o) : 0; }
// Alex: jarang, supaya tidak cerewet
let ta = 0; export function alex(P, k, peluang = 1, sela = 9) { const n = performance.now() / 1000; if (!J || n < ta || Math.random() > peluang || bicaraCerita()) return 0; const d = khusus(k, { p: P, v: .95 }); if (d) ta = n + d + sela; return d; }
export const radioKlip = (k, bus, v = 1) => J?.r[k] ? putar('r', J.r[k], { bus, v, radio: true }) : 0; export const lamaRadio = k => J?.r[k]?.[2] || 0; export const siapRadio = () => !!(J && B.r); export const hentiRadio = () => { for (const h of jalan) if (h.k?.radio) hentikan(h); };
// sakit dan tewas: teriakan pendek tanpa balon tulisan
export function sakit(p, mati) { const n = performance.now(); if (n - (p.tsk || 0) < 900) return; p.tsk = n; if (Math.random() < (mati ? .85 : .6)) seruAcak(p, mati && Math.random() < .5 ? 'jerit' : 'sakit', 1.05); }
export const radioPolisi = n => { bunyi('ht1'); setTimeout(() => { const d = khusus('pol_radio' + n, { v: .62 }); if (d) setTimeout(() => bunyi('ht2'), d * 1000 + 60); }, 120); };

// tombol Uji suara di Pengaturan: satu klakson lalu satu kalimat, langsung ke pengeras suara, dan keterangan apa yang terjadi
export async function ujiSuara() {
  const a = alat(); if (!a) return 'Suara belum menyala. Ketuk layar sekali, lalu coba lagi.'; try { await Promise.race([a.ctx.resume?.(), tidur(800)]); } catch { } if (a.ctx.state !== 'running') return 'Perangkat menahan suara (' + a.ctx.state + '). Tutup game lalu buka lagi.';
  const kurang = ['naskah', 'c', 's'].filter(n => !status.siap[n]); if (kurang.length) { const g = kurang.map(n => status.gagal[n]).find(Boolean); return g ? 'Suara tokoh gagal diunduh dan sedang dicoba lagi (' + g + ').' : 'Suara tokoh masih diunduh. Coba lagi sebentar.'; }
  const q = Object.values(J.c).find(x => x[2] > 1.5 && x[2] < 3.2), k = await ambilKlip('c', q); if (!k) return 'Suara tokoh tidak bisa dibuka perangkat ini (' + status.sebab + ').';
  bunyi('ht1'); const n = a.ctx.createBufferSource(); n.buffer = k.d; n.connect(a.ctx.destination); n.start(a.ctx.currentTime + .25); return 'Suara tokoh diputar sekarang. Kalau tidak terdengar, naikkan volume perangkat.';
}
