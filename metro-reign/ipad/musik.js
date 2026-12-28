// Pemutar lagu lewat Web Audio. Elemen <audio> biasa ikut dihentikan HP saat aplikasi lain memutar musik,
// jadi lagu dipotong per 12 detik, diurai sendiri, lalu disambung tanpa jeda. Memori yang dipakai hanya dua potong.
const BIT = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], LAJU = [44100, 48000, 32000], N = 1152, PEMANAS = 5, POTONG = 460, TIPIS = .012, LEWATI = 1.5 * N;
export function bingkaiMp3(ab) { // letak awal setiap bingkai MPEG-1 lapis 3
  const u = new Uint8Array(ab), F = []; let i = 0, sr = 44100; if (u[0] === 73 && u[1] === 68 && u[2] === 51) i = 10 + (u[6] << 21 | u[7] << 14 | u[8] << 7 | u[9]);
  while (i < u.length - 4) { const b = BIT[u[i + 2] >> 4], r = LAJU[u[i + 2] >> 2 & 3]; if (u[i] !== 255 || (u[i + 1] & 0xfe) !== 0xfa || !b || !r) { i++; continue; } const L = Math.floor(144000 * b / r) + (u[i + 2] >> 1 & 1); sr = r; F.push(i); i += L; } F.push(Math.min(i, u.length)); return { F, sr };
}
export class Pemutar {
  constructor(ctx, ke) { this.ctx = ctx; this.ke = ke; this.no = 0; this.hidup = []; this.jalan = false; }
  henti() { this.no++; this.jalan = false; clearInterval(this.tm); for (const s of this.hidup) { try { s.stop(); } catch { } s.disconnect(); s.g?.disconnect(); } this.hidup.length = 0; this.ab = null; }
  async mulai(ab, dari = 0) { // mengembalikan sisa lamanya dalam detik
    this.henti(); const no = this.no, { F, sr } = bingkaiMp3(ab), n = F.length - 1; if (n < 20) throw new Error('lagu tidak terbaca'); this.ab = ab; this.F = F; this.dt = N / sr; this.sr = sr; const lama = n * this.dt; if (dari > lama - 6) dari = Math.max(0, lama - 6);
    this.f = Math.floor(dari / this.dt); this.t = 0; this.jalan = true; await this.isi(no); if (no !== this.no) return 0; this.tm = setInterval(() => { if (this.t - this.ctx.currentTime < 7) this.isi(no); }, 700); return lama - this.f0 * this.dt;
  }
  async isi(no) {
    if (this.sibuk === no || !this.jalan) return; const f = this.f, n = this.F.length - 1; if (f >= n - 2) { clearInterval(this.tm); return; } this.sibuk = no; const a = Math.max(0, f - PEMANAS), z = Math.min(n, f + POTONG), z2 = Math.min(n, z + 3), pot = this.ab.slice(this.F[a], this.F[z2]); let B = null; try { B = await new Promise((r, j) => { const p = this.ctx.decodeAudioData(pot, r, j); p?.catch?.(j); }); } catch { }
    if (no !== this.no) return; this.sibuk = 0; if (!B) { this.f = z; return; } const C = this.ctx, awal = !this.t || this.t < C.currentTime + .03, t = awal ? C.currentTime + .06 : this.t, d = (z - f) * this.dt, off = (f - a) * this.dt + LEWATI / this.sr, s = C.createBufferSource(), g = C.createGain(); if (awal && !this.t) this.f0 = f; s.buffer = B; s.g = g; s.connect(g); g.connect(this.ke);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + TIPIS); g.gain.setValueAtTime(1, t + d); g.gain.linearRampToValueAtTime(0, t + d + TIPIS); s.start(t, off); s.stop(t + d + TIPIS + .01); s.onended = () => { g.disconnect(); const i = this.hidup.indexOf(s); if (i >= 0) this.hidup.splice(i, 1); }; this.hidup.push(s); this.t = t + d; this.f = z;
  }
}
