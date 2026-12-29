// Pilihan bahasa. Game ditulis dalam bahasa Indonesia; kalau bahasa Inggris dipilih, kamus.js dimuat dan setiap tulisan
// yang muncul di layar diganti sebelum sempat tergambar. Tulisan aslinya disimpan supaya bisa kembali tanpa memuat ulang.
const KUNCI = 'metroreign.bahasa'; const simpan = b => { try { localStorage.setItem(KUNCI, b); } catch { } };
export let BHS = (() => { try { return localStorage.getItem(KUNCI) === 'en' ? 'en' : 'id'; } catch { return 'id'; } })();
export const LOK = () => aktif ? 'en-US' : 'id-ID'; export const inggris = () => aktif;
let aktif = false, K = null, KK = null, POLA = null, cache = new Map(); export const luput = new Set(), pendengar = new Set(), uji = { f: null };
const BLN = { Januari: 'January', Februari: 'February', Maret: 'March', April: 'April', Mei: 'May', Juni: 'June', Juli: 'July', Agustus: 'August', September: 'September', Oktober: 'October', November: 'November', Desember: 'December' };
const hurufKecil = s => s.toLowerCase(), hrf = /[A-Za-zÀ-ÿ]{2}/, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function susun(d) {
  K = new Map(Object.entries(d)); KK = new Map(); POLA = [];
  for (const [a, b] of Object.entries(d)) if (/^[,.] /.test(a) && /^[,.] /.test(b) && !K.has(a.slice(2))) K.set(a.slice(2), b.slice(2));
  for (const [a, b] of K) { const k = hurufKecil(a); if (!KK.has(k)) KK.set(k, b); if (!/\{\d\}/.test(a)) continue; const L = a.split(/\{\d\}/), u = [...a.matchAll(/\{(\d)\}/g)].map(m => +m[1]), t = L.map(s => s.replace(/[^A-Za-z]/g, '')).join('').length; if (t < 2) continue; const kunci = L.reduce((p, q) => q.length > p.length ? q : p, ''); POLA.push({ re: new RegExp('^' + L.map(esc).join('([\\s\\S]*?)') + '$'), kunci, u, b, t: t - u.length * .01 }); }
  POLA.sort((p, q) => q.t - p.t);
}
// angka ala Indonesia ke ala Inggris: 1.500 jadi 1,500 dan 2,5 jadi 2.5; jt dan rb menjadi M dan K
const angka = s => s.replace(/\d{1,3}(?:\.\d{3})+(?![\d.])/g, m => m.replace(/\./g, ',')).replace(/(\d),(\d{1,2})(?![\d,])/g, '$1.$2').replace(/(\d) ?jt\b/g, '$1M').replace(/(\d) ?rb\b/g, '$1K').replace(/km\/j\b/g, 'km/h').replace(/(\d+) (\p{Lu}\p{Ll}+) (\d{4})/gu, (m, h, b, t) => BLN[b] ? `${BLN[b]} ${h}, ${t}` : m);
function cari(s, dalam) {
  let r = K.get(s); if (r != null) return r; if (s.length > 9 && s.endsWith('.') && (r = K.get(s.slice(0, -1))) != null) return r + (/[.!?]$/.test(r) ? '' : '.'); /* pesan yang di layar diberi titik */ const k = hurufKecil(s); r = KK.get(k);
  if (r != null && !/\{\d\}/.test(r)) { if (s.length > 1 && s === s.toUpperCase() && s !== k) return r.toUpperCase(); if (s[0] === k[0] && r[0] !== hurufKecil(r[0]) && !/^[A-Z][a-z]* [A-Z]|^I\b/.test(r)) return r[0].toLowerCase() + r.slice(1); if (s[0] !== k[0]) return r[0].toUpperCase() + r.slice(1); return r; }
  if (dalam < 5) for (const p of POLA) { if (!s.includes(p.kunci)) continue; const m = p.re.exec(s); if (!m) continue; const v = []; p.u.forEach((n, i) => { v[n] ??= m[i + 1]; }); if (v.some((x, i) => x && x.length > 160)) continue; return p.b.replace(/\{(\d)\}/g, (q, n) => isi(v[n] ?? '', dalam + 1)); }
  return null;
}
const isi = (t, dalam) => { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t); if (!m[2]) return t; return m[1] + (hrf.test(m[2]) ? cari(m[2], dalam) ?? pecah(m[2], dalam) : angka(m[2])) + m[3]; };
// kalimat gabungan: diterjemahkan sepotong-sepotong
function pecah(s, dalam) { if (dalam < 6) { const e = /^(.{3,60}?) (Rp )?([\d.,]+(?: ?(?:K|M|B|jt|rb|m|km))?)$/.exec(s); if (e && hrf.test(e[1])) { const r = cari(e[1], dalam + 1); if (r != null) return r + ' ' + (e[2] || '') + angka(e[3]); } const K1 = s.split(/(?<=[.!?]) (?=[A-Z0-9"])/); if (K1.length > 1) { const h = []; for (let i = 0; i < K1.length;) { let j = Math.min(K1.length, i + 5), r = null; for (; j > i; j--) { const x = K1.slice(i, j).join(' '); if (j - i === K1.length) continue; r = hrf.test(x) ? cari(x, dalam + 1) : j - i === 1 ? angka(x) : null; if (r != null) break; } if (r == null) { r = pecah(K1[i], dalam + 1); j = i + 1; } h.push(r); i = j; } return h.join(' '); } for (const p of [/( · )/, /(: )/, /(, )/, /( \+ )/, /( [(])/, /(\)|\.$)/]) { const L = s.split(p); if (L.length < 3) continue; const h = L.map((x, i) => i % 2 || !hrf.test(x) ? angka(x) : cari(x, dalam + 1) ?? pecah(x, dalam + 1)).join(''); if (h !== angka(s)) return h; } } return angka(s); }
export function T(t) {
  if (!aktif || t == null) return t; t = String(t); if (!hrf.test(t)) return /\d[.,]\d/.test(t) ? angka(t) : t; const c = cache.get(t); if (c !== undefined) return c;
  const s = t.replace(/\s+/g, ' ').trim(); let r = cari(s, 0); if (r == null) { r = pecah(s, 0); if (r === angka(s)) luput.add(s); } const a = /^\s*/.exec(t)[0], b = /\s*$/.exec(t)[0]; r = a + r + b; if (cache.size > 4000) cache.clear(); cache.set(t, r); uji.f?.(t, r); return r;
}
// ---------- tulisan di layar
const ASLI = new WeakMap(), ATR = ['aria-label', 'title', 'placeholder'], lewati = e => e && (e.nodeName === 'SCRIPT' || e.nodeName === 'STYLE' || e.nodeName === 'TEXTAREA' || e.dataset?.asli != null || e.parentNode?.dataset?.asli != null);
function simpul(n) { const a = ASLI.get(n); if (a && a[1] === n.data) return; if (lewati(n.parentNode)) return; const t = n.data, r = T(t); if (r !== t) { ASLI.set(n, [t, r]); n.data = r; } else if (a) ASLI.delete(n); }
function atribut(e, k) { const t = e.getAttribute(k); if (!t) return; const o = ASLI.get(e) || {}; if (o[k]?.[1] === t) return; const r = T(t); if (r !== t) { o[k] = [t, r]; ASLI.set(e, o); e.setAttribute(k, r); } }
function pohon(n) { if (n.nodeType === 3) { simpul(n); return; } if (n.nodeType !== 1 || lewati(n)) return; for (const k of ATR) if (n.hasAttribute(k)) atribut(n, k); if (n.firstElementChild || n.firstChild?.nextSibling) { const w = document.createTreeWalker(n, 5); for (let q = w.nextNode(); q; q = w.nextNode()) if (q.nodeType === 3) simpul(q); else for (const k of ATR) if (q.hasAttribute(k)) atribut(q, k); } else if (n.firstChild?.nodeType === 3) simpul(n.firstChild); }
const pantau = new MutationObserver(L => { for (const m of L) { if (m.type === 'characterData') simpul(m.target); else if (m.type === 'attributes') atribut(m.target, m.attributeName); else for (const n of m.addedNodes) pohon(n); } });
function hidupkan() { aktif = true; cache.clear(); document.documentElement.lang = 'en'; kanvas(true); pohon(document.body); pantau.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR }); }
function matikan() { pantau.disconnect(); aktif = false; kanvas(false); cache.clear(); document.documentElement.lang = 'id'; const w = document.createTreeWalker(document.body, 5); for (let q = w.nextNode(); q; q = w.nextNode()) { const a = ASLI.get(q); if (!a) continue; if (q.nodeType === 3) { if (q.data === a[1]) q.data = a[0]; } else for (const k of ATR) if (a[k] && q.getAttribute(k) === a[k][1]) q.setAttribute(k, a[k][0]); ASLI.delete(q); } }
// tulisan di kanvas (peta, papan, foto) lewat pintu yang sama
let KV = null; function kanvas(nyala) { try { const p = KV?.p || Object.getPrototypeOf(document.createElement('canvas').getContext('2d')); KV ||= { p, f: p.fillText, s: p.strokeText, m: p.measureText }; if (nyala) { p.fillText = function (t, ...a) { return KV.f.call(this, T(t), ...a); }; p.strokeText = function (t, ...a) { return KV.s.call(this, T(t), ...a); }; p.measureText = function (t) { return KV.m.call(this, T(t)); }; } else { p.fillText = KV.f; p.strokeText = KV.s; p.measureText = KV.m; } } catch { } }
const muat = async () => { if (!K) susun((await import('./kamus.js')).default); };
// dipanggil sebelum menu dibuat; kalau kamus belum bisa diunduh, game tetap jalan dalam bahasa Indonesia
export async function siapBahasa() { if (BHS !== 'en') return; for (let i = 0; i < 2; i++) try { await muat(); hidupkan(); return; } catch (e) { console.warn('kamus', e); await new Promise(r => setTimeout(r, 900)); } }
export async function gantiBahasa(b) { if (b === 'en') { await muat(); if (!aktif) hidupkan(); } else if (aktif) matikan(); BHS = b; simpan(b); for (const f of pendengar) try { f(b); } catch (e) { console.error(e); } return true; }
