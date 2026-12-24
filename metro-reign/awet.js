// Salinan simpanan yang langsung ditulis ke penyimpanan perangkat. localStorage menunda tulisannya sampai puluhan detik,
// jadi menit terakhir bisa hilang kalau aplikasi langsung ditutup atau digeser dari daftar aplikasi.
const NAMA = 'bandarsenja', TOKO = 'awet', KUNCI = 'bandarsenja.v1'; let db = null, sibuk = false, antre = null;
const buka = () => db ||= new Promise((ok, no) => { const r = indexedDB.open(NAMA, 1); r.onupgradeneeded = () => r.result.createObjectStore(TOKO); r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); }; r.onerror = () => no(r.error); }).catch(e => { db = null; throw e; });
const transaksi = (d, m) => { try { return d.transaction(TOKO, m, { durability: 'strict' }); } catch { return d.transaction(TOKO, m); } };
export function awetkan(teks, cap) { antre = { t: teks, w: cap }; if (!sibuk) tulis(); }
async function tulis() { sibuk = true; try { while (antre) { const o = antre; antre = null; const d = await buka(); await new Promise((ok, no) => { const t = transaksi(d, 'readwrite'); t.objectStore(TOKO).put(o, KUNCI); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); t.commit?.(); }); } } catch { } sibuk = false; }
// album foto: tiap foto disimpan dengan kunci waktunya sendiri, paling banyak 40
const semuaFoto = async () => { const d = await buka(); return new Promise((ok, no) => { const L = [], r = transaksi(d, 'readonly').objectStore(TOKO).openCursor(IDBKeyRange.bound('foto:', 'foto;')); r.onsuccess = () => { const c = r.result; if (!c) return ok(L.reverse()); L.push({ id: c.key, ...c.value }); c.continue(); }; r.onerror = () => no(r.error); }); };
export const daftarFoto = () => semuaFoto().catch(() => []);
export async function hapusFoto(id) { try { const d = await buka(); await new Promise(ok => { const t = transaksi(d, 'readwrite'); t.objectStore(TOKO).delete(id); t.oncomplete = t.onerror = ok; }); } catch { } }
export async function simpanFoto(gambar, ket) { try { const d = await buka(); await new Promise((ok, no) => { const t = transaksi(d, 'readwrite'); t.objectStore(TOKO).put({ gambar, ket }, 'foto:' + String(Date.now()).padStart(15, '0')); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); const L = await semuaFoto(); for (const f of L.slice(40)) await hapusFoto(f.id); return true; } catch { return false; } }
// dipanggil sebelum simpanan dibaca: memakai salinan yang lebih baru
export function pulihkanAwet() {
  const baca = (async () => { const d = await buka(), o = await new Promise((ok, no) => { const r = transaksi(d, 'readonly').objectStore(TOKO).get(KUNCI); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); if (!o?.t) return false; let c = 0; try { c = JSON.parse(localStorage.getItem(KUNCI))?.cap || 0; } catch { } if (o.w > c) { localStorage.setItem(KUNCI, o.t); return true; } return false; })().catch(() => false);
  return Promise.race([baca, new Promise(r => setTimeout(() => r(false), 1800))]);
}
