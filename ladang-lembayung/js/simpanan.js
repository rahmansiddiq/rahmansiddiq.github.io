// Simpanan di akun: salinan simpanan yang ikut ke perangkat lain. Kalau tidak tersedia, game tetap memakai simpanan di perangkat.
import * as N from './negara.js';
export class Simpanan {
  constructor(G) { this.G = G; this.ref = null; this.antre = null; this.sibuk = 0; this.akhir = 0; this.siap = this.mulai().catch(() => { }); }
  async mulai() {
    const c = globalThis.window?.claude; if (!c?.use) return;
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; const kol = db.collection('data/users/' + id), ref = kol.doc('simpanan');
    let s = await ref.get(); if (!s.exists && s.metadata?.fromCache) { await new Promise(r => setTimeout(r, 1500)); s = await ref.get(); if (!s.exists && s.metadata?.fromCache) return; }
    if (s.exists) { let x = null; try { x = N.rapikanS(JSON.parse(s.data().isi)); } catch { } const G = this.G;
      if (x) { if ((x.disimpan || 0) > (G.lama?.disimpan || 0)) { if (!G.mode || G.mode === 'muat' || G.mode === 'judul') { G.lama = x; if (G.ui) G.ui.kotor = true; } else await kol.doc('simpanan-lama').set({ isi: s.data().isi }); } } }
    this.ref = ref; if (this.antre) this.kirim();
  }
  // dipanggil setiap kali game menyimpan
  catat(t) { this.antre = t; if (this.ref && !this.jam) this.jam = setTimeout(() => { this.jam = 0; this.kirim(); }, Math.max(400, 9000 - (Date.now() - this.akhir))); }
  async kirim() { if (this.sibuk || !this.ref || !this.antre) return; const t = this.antre; this.antre = null; this.sibuk = 1; this.akhir = Date.now(); try { await this.ref.set({ isi: t }); this.ok = 1; } catch (e) { if (e?.code === 'invalid_argument' || e?.code === 'quota_exceeded' || e?.code === 'revoked') this.ref = null; else this.antre ||= t; } this.sibuk = 0; if (this.antre && this.ref) this.catat(this.antre); }
}
