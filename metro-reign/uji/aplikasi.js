// Jembatan ke aplikasi Android dan Windows. Di peramban biasa semuanya tidak berbuat apa-apa.
const I = window.AplikasiInti || null; let info = null; try { info = I ? JSON.parse(I.info()) : null; } catch { }
export const APP = info; // { jenis: 'android' | 'windows', aplikasi, kode, versi }
const coba = (n, ...a) => { try { return I?.[n]?.(...a); } catch { } };
export const sehat = () => coba('sehat'); // versi ini sampai ke menu dengan selamat, jadi tidak perlu dikembalikan
export const arah = m => coba('arah', m), keluar = () => coba('keluar'), penuh = () => coba('penuh'), salin = t => coba('salin', t) === true;
export const mulaiUlang = () => { if (I) coba('mulaiUlang'); else location.reload(); };
export function cekPembaruan(f) { window.__aplikasi = e => { try { f(typeof e === 'string' ? JSON.parse(e) : e); } catch { } }; coba('cek'); }
// musik diputar dari memori di dalam aplikasi supaya bisa dilompati ke tengah lagu
const M = {}; export const urlMusik = async u => { if (!I) return u; return M[u] ||= URL.createObjectURL(await (await fetch(u)).blob()); };
