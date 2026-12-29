// Suara orang: dialog, sapaan warga, dan gumaman pemain, dalam dua bahasa. Mulut tokoh mengikuti keras suaranya.
import { jepit, redam, ambilBin } from './inti.js'; import { inggris, pendengar } from './bahasa.js';
const HZ = 30;
export class Vokal {
  constructor(G) { this.G = G; this.J = null; this.B = null; this.buf = new Map(); this.L = []; this.akhirP = 0; this.muat(); pendengar.add(() => { this.henti(); this.muat(); }); }
  // bank satu bahasa: naskah kecil lalu suaranya; dicoba lagi kalau jaringan putus
  async muat() { const x = inggris() ? 'en' : 'id', g = this.ke = (this.ke || 0) + 1; this.J = this.B = null; this.buf.clear(); for (let i = 0; g === this.ke; i++) try { const J = JSON.parse(new TextDecoder().decode(await ambilBin(`bunyi/ucap_${x}.json`))), B = await ambilBin(`bunyi/ucap_${x}.mp3`); if (g === this.ke) { this.J = J; this.B = B; } return; } catch { await new Promise(r => setTimeout(r, Math.min(30000, 2000 * (i + 1)))); } }
  buka(q) {
    let r = this.buf.get(q[0]); if (r) return r; const c = this.G.suara.c, b = this.B.slice(q[0], q[0] + q[1]); r = new Promise((a, t) => { const p = c.decodeAudioData(b, a, t); p?.then?.(a, t); }).then(d => {
      const s = d.getChannelData(0), n = Math.round(d.sampleRate / HZ), N = Math.ceil(s.length / n), e = new Float32Array(N), z = new Float32Array(N); let m = .001; for (let i = 0; i < N; i++) { let k = 0, u = 0; const h = Math.min(s.length, (i + 1) * n); for (let j = i * n + 1; j < h; j++) { k += s[j] * s[j]; if (s[j] * s[j - 1] < 0) u++; } e[i] = Math.sqrt(k / n); z[i] = u / n; m = Math.max(m, e[i]); }
      for (let i = 0; i < N; i++) { e[i] = Math.min(1, Math.pow(e[i] / m, .7) * 1.15); z[i] = jepit((z[i] - .03) / .16); } return { d, e, z }; }).catch(() => { this.buf.delete(q[0]); return null; });
    this.buf.set(q[0], r); if (this.buf.size > 60) this.buf.delete(this.buf.keys().next().value); return r;
  }
  siapkan(k) { const q = this.J?.[k]; if (q && this.B && this.G.suara.c) this.buka(q); }
  ada(k) { return !!(this.J?.[k] && this.B && this.G.suara.c?.state === 'running' && this.G.suara.vo > .01); }
  // mengembalikan lamanya dalam detik, 0 kalau tidak ada suara untuk kalimat ini
  putar(k, o, a = {}) {
    if (!this.ada(k)) return 0; const q = this.J[k], S = this.G.suara, c = S.c, h = { o, a, t0: 0, d: q[2], akhir: performance.now() + q[2] * 1000 + 900 }; if (o) for (const x of this.L) if (x.o === o) this.stop(x); this.L.push(h);
    this.buka(q).then(r => { if (!r || h.mati) { h.mati = 1; return; } const s = c.createBufferSource(), g = c.createGain(); s.buffer = r.d; s.connect(g); let x = g; if (a.w && c.createStereoPanner) { h.p = c.createStereoPanner(); g.connect(h.p); x = h.p; } x.connect(S.gv); h.s = s; h.g = g; h.r = r; this.letak(h, 1); s.start(); h.t0 = c.currentTime; h.akhir = performance.now() + r.d.duration * 1000 + 60; s.onended = () => { h.mati = 1; }; }); return q[2];
  }
  letak(h, awal) { const w = h.a.w; let v = h.a.v ?? 1, pan = 0; if (w) { const P = this.G.p, dx = w.x - P.x, dz = w.z - P.z, d = Math.hypot(dx, dz); v *= d > 26 ? 0 : 1 / (1 + (d / 6) ** 2); pan = -Math.sin(Math.atan2(dx, dz) - this.G.kam.yaw - Math.PI) * Math.min(1, d / 6) * .7; } if (awal) { h.g.gain.value = v; if (h.p) h.p.pan.value = pan; } else { const t = this.G.suara.c.currentTime; h.g.gain.setTargetAtTime(v, t, .06); h.p?.pan.setTargetAtTime(pan, t, .06); } }
  stop(h) { if (h.mati) return; h.mati = 1; if (h.o) h.o.vokal = null; if (h.s) { const t = this.G.suara.c.currentTime; h.g.gain.setTargetAtTime(0, t, .03); try { h.s.stop(t + .15); } catch { } } }
  henti(utama) { for (const h of this.L) if (!utama || h.a.utama) this.stop(h); }
  // satu baris dialog. orang boleh kosong (suara surat Nenek)
  ucap(s, t, o) { this.henti(); return s ? this.putar(s + '|' + t, o, { utama: 1 }) : 0; }
  sedang() { return this.L.some(h => h.a.utama && !h.mati); }
  acak(awal) { const A = this.J && Object.keys(this.J).filter(k => k.startsWith(awal)); return A?.[Math.random() * A.length | 0]; }
  sapa(w) { if (!this.sedang()) this.putar(this.acak(`sapa|${w.id}|`), w.o, { w, v: 1.1 }); }
  // gumaman pemain: jarang, tidak memotong siapa pun
  gumam(j, peluang = 1) { const G = this.G, n = G.waktu; if (n < this.akhirP || Math.random() > peluang || this.sedang() || !this.J) return; const k = this.acak(`p${G.riasBadan?.() || 'P'}|${j}|`); if (k && this.putar(k, G.o, { v: .9 })) { this.akhirP = n + this.J[k][2] + 7; return this.J[k][2]; } }
  langkah(dt) {
    const S = this.G.suara, c = S.c; let ut = 0; for (let i = this.L.length - 1; i >= 0; i--) { const h = this.L[i]; if (h.mati || performance.now() > h.akhir + 400) { if (h.o?.vokal === h) h.o.vokal = null; h.mati = 1; this.L.splice(i, 1); continue; } if (h.a.utama) ut = 1; if (h.a.w && h.g) this.letak(h); if (h.o && h.t0) { const f = (c.currentTime - h.t0) * HZ, i0 = Math.max(0, f | 0), u = f - i0, e = h.r.e, z = h.r.z; h.o.vokal = h; h.buka = (e[i0] || 0) * (1 - u) + (e[i0 + 1] || 0) * u; h.desis = (z[i0] || 0) * (1 - u) + (z[i0 + 1] || 0) * u; } }
    if (S.gm && c) { this.rd = redam(this.rd ?? 1, ut ? .42 : 1, 5, dt); S.redup?.(this.rd); }
  }
}
