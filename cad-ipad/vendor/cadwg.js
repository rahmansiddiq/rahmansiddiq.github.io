/* cadwg.js - pemuat cadwg.wasm (LibreDWG, GPL-3.0) untuk menulis DWG R2000.
   Pakai: const bytes = await CADWG.write(teksDariToCADWG);  // Uint8Array */
(function (root) {
  let modP = null;
  function wasi(getMem) {
    const dv = () => new DataView(getMem().buffer);
    const dec = new TextDecoder();
    let errBuf = '';
    return {
      fd_write(fd, iovs, n, nw) {
        const d = dv(); let tot = 0;
        for (let i = 0; i < n; i++) {
          const p = d.getUint32(iovs + i * 8, true), l = d.getUint32(iovs + i * 8 + 4, true);
          if (fd === 2 && errBuf.length < 4000) errBuf += dec.decode(new Uint8Array(getMem().buffer, p, l));
          tot += l;
        }
        d.setUint32(nw, tot, true); return 0;
      },
      fd_close() { return 0; },
      fd_seek(fd, lo, wh, out) { dv().setBigUint64(out, 0n, true); return 0; },
      environ_get() { return 0; },
      environ_sizes_get(c, s) { const d = dv(); d.setUint32(c, 0, true); d.setUint32(s, 0, true); return 0; },
      clock_time_get(id, prec, out) { dv().setBigUint64(out, BigInt(Date.now()) * 1000000n, true); return 0; },
      proc_exit(code) { throw new Error('cadwg keluar ' + code); },
      _err() { return errBuf; }
    };
  }
  async function load(url) {
    url = url || (root.CADWG_URL || 'vendor/cadwg.wasm');
    let src;
    if (typeof process !== 'undefined' && process.versions && process.versions.node && !/^https?:/.test(url)) src = require('fs').readFileSync(url);
    else { const r = await fetch(url); if (!r.ok) throw new Error('Gagal memuat penulis DWG (' + r.status + ')'); src = await r.arrayBuffer(); }
    let inst; const w = wasi(() => inst.exports.memory);
    const res = await WebAssembly.instantiate(src, { wasi_snapshot_preview1: w });
    inst = res.instance || res;
    if (inst.exports._initialize) inst.exports._initialize();
    return { inst, w };
  }
  async function write(text, url) {
    if (!modP) modP = load(url).catch(e => { modP = null; throw e; });
    const { inst } = await modP, x = inst.exports;
    const bytes = new TextEncoder().encode(text);
    const p = x.cadwg_alloc(bytes.length);
    new Uint8Array(x.memory.buffer, p, bytes.length).set(bytes);
    let rc;
    try { rc = x.cadwg_run(p, bytes.length); } finally { x.cadwg_free(p); }
    if (rc) throw new Error('Penulis DWG gagal (kode ' + rc + ')');
    const o = x.cadwg_out(), n = x.cadwg_out_len();
    return new Uint8Array(x.memory.buffer, o, n).slice();
  }
  const api = { write, load };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CADWG = api;
})(typeof self !== 'undefined' ? self : this);
