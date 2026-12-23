// hanya untuk bangunan uji: meniru layar 60 Hz saat panel peramban sedang tidak terlihat, dan mencatat kapan tiap gambar selesai
{ const q = new URLSearchParams(location.search); if (q.has('palsu')) {
  const hz = +q.get('palsu') || 60, iv = 1000 / hz; let cb = [], id = 0, gl = null, pg = [], cek = 0; const V = window.VS_ = { iv, gambar: 0, lewat: 0, tertahan: 0, selesai: [], slot: [], reset() { V.lewat = V.tertahan = 0; V.selesai = []; V.slot = []; } };
  if (q.has('lw')) { const w = +q.get('lw'), h = +q.get('lh'); Object.defineProperty(window, 'innerWidth', { get: () => w }); Object.defineProperty(window, 'innerHeight', { get: () => h }); }
  const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { const c = gc.call(this, t, o); if (t === 'webgl2' && this.id === 'k' && !gl) { gl = c; const bf = c.bindFramebuffer.bind(c); c.bindFramebuffer = (a, f) => { if (f === null) V.gambar = 1; bf(a, f); }; } return c; };
  window.requestAnimationFrame = f => { cb.push([++id, f]); return id; }; window.cancelAnimationFrame = i => { cb = cb.filter(x => x[0] !== i); };
  const ch = new MessageChannel(), t0 = performance.now(); let k = 0, mulai = 0; const pagar = () => { if (gl && V.gambar) { V.gambar = 0; pg.push([gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), mulai]); gl.flush(); } };
  ch.port1.onmessage = () => {
    const n = performance.now(); if (pg.length && n - cek > .5) { cek = n; while (pg.length && gl.getSyncParameter(pg[0][0], gl.SYNC_STATUS) === gl.SIGNALED) { const [s, m] = pg.shift(); gl.deleteSync(s); V.selesai.push(n - m); V.slot.push(Math.ceil((n + 1 - t0) / iv)); } }
    if (n >= t0 + (k + 1) * iv) { const kk = Math.floor((n - t0) / iv); V.lewat += kk - k - 1; k = kk; pagar(); if (pg.length < 2) { const L = cb; cb = []; mulai = t0 + k * iv; for (const [, f] of L) try { f(mulai); } catch (e) { console.error(e); } pagar(); } else V.tertahan++; }
    if (t0 + (k + 1) * iv - n > 7 && !pg.length) setTimeout(() => ch.port2.postMessage(0), 1); else ch.port2.postMessage(0); }; ch.port2.postMessage(0);
  V.ringkas = () => { const S = V.selesai.slice().sort((a, b) => a - b), J = V.slot.slice(1).map((s, i) => s - V.slot[i]), H = {}; for (const j of J) H[j] = (H[j] || 0) + 1; const p = x => +(S[Math.min(S.length - 1, S.length * x | 0)] || 0).toFixed(1); return { gambar: S.length, selesai: [p(.05), p(.5), p(.95)], jarakTampil: H, lewat: V.lewat, tertahan: V.tertahan, fps: J.length ? +(1000 / iv / (J.reduce((a, b) => a + b, 0) / J.length)).toFixed(1) : 0 }; };
} }
