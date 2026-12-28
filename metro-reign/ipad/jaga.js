// Penjaga permainan: kesalahan satu gambar tidak boleh menghentikan game. Bila tetap macet, game dimuat ulang sendiri lalu dilanjutkan dari tempat terakhir.
// Kejadian terakhir dicatat supaya sebabnya bisa dilihat di Pengaturan.
import { LOK } from './bahasa.js';
const KS = 'mr.sesi', KC = 'mr.catat', KL = 'mr.lanjut', baca = (k, s = localStorage) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } }, tulis = (k, v, s = localStorage) => { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch { } };
export const Jg = { gagal: 0, sejak: 0, kunci: 0, gelap: 0, pulih: false, catatan: baca(KC) || [], ket: null };
let ambilKet = () => ({}), simpan = () => { }, tk = 0;
export function catat(jenis, isi) { const C = Jg.catatan, k = { w: Date.now(), j: jenis, i: String(isi?.stack || isi || '').slice(0, 420), ...ambilKet() }, a = C[0]; if (a && a.j === k.j && a.i === k.i && k.w - a.w < 60000) { a.n = (a.n || 1) + 1; } else C.unshift(k); C.length = Math.min(C.length, 14); tulis(KC, C); }
export function init(o) {
  ambilKet = o.ket; simpan = o.simpan; const S = baca(KS); if (S && !S.tidur && Date.now() - S.w < 864e5) catat('berhenti', `Sesi sebelumnya berhenti mendadak. Terakhir ${S.k?.st || ''} ${S.k?.di || ''}, ${S.k?.mutu || ''}, ${S.k?.fps || 0} FPS, memori ${S.k?.mem || '-'} MB`);
  tulis(KS, null); addEventListener('error', e => { if (e.message) catat('galat', e.error || e.message); }); addEventListener('unhandledrejection', e => catat('janji', e.reason)); addEventListener('pagehide', () => tulis(KS, null)); document.addEventListener('visibilitychange', () => { if (document.hidden) { const s = baca(KS); if (s) { s.tidur = 1; tulis(KS, s); } } else tk = 0; });
}
// berapa kali berhenti mendadak dalam tiga hari terakhir sejak versi ini dipasang
export const seringBerhenti = () => Jg.catatan.filter(c => (c.j === 'berhenti' || c.j === 'grafis') && Date.now() - c.w < 2592e5 && !c.d).length;
export const sudahDitangani = () => { for (const c of Jg.catatan) c.d = 1; tulis(KC, Jg.catatan); };
export function detak(dt) { if ((tk -= dt) > 0) return; tk = 4; tulis(KS, { w: Date.now(), k: ambilKet() }); }
// jalankan satu bagian; kesalahannya dicatat, bagian lain tetap jalan
export function coba(nama, f) { try { f(); return true; } catch (e) { console.error(nama, e); if (!Jg.pulih) catat(nama, e); return false; } }
export function hasil(baik) { if (baik) { Jg.gagal = 0; return; } if (++Jg.gagal > 80) pulihkan('Game sempat macet'); }
export function pulihkan(sebab) {
  if (Jg.pulih) return; Jg.pulih = true; const l = baca(KL, sessionStorage), n = l && Date.now() - l.w < 180000 ? l.n + 1 : 1; catat('pulih', sebab); try { simpan(); } catch { } tulis(KS, null); if (n > 3) { tulis(KL, null, sessionStorage); return false; } tulis(KL, { w: Date.now(), n, sebab }, sessionStorage); setTimeout(() => location.reload(), 350); return true;
}
// dipanggil setelah semua termuat: apakah tadi sedang bermain dan harus langsung dilanjutkan?
export function lanjutkan() { const l = baca(KL, sessionStorage); if (!l || Date.now() - l.w > 240000 || l.pakai) return null; l.pakai = 1; tulis(KL, { ...l, w: Date.now() }, sessionStorage); return l; }
export const teks = () => Jg.catatan.map(c => `${new Date(c.w).toLocaleString(LOK())} | ${c.j}${c.n ? ' x' + c.n : ''} | ${c.i} | ${[c.versi, c.mutu, c.fps && c.fps + ' FPS', c.di, c.mem && c.mem + ' MB', c.kartu].filter(Boolean).join(', ')}`).join('\n');
