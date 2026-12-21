// Membaca file SketchUp (.skp) di latar belakang supaya layar tidak macet.
import { buildScene, toGLB } from './openskp.js';
self.onmessage = e => {
  try {
    const g = toGLB(buildScene(e.data), { textures: true });
    const out = g.slice().buffer;
    self.postMessage({ ok: true, glb: out }, [out]);
  } catch (err) { self.postMessage({ ok: false, err: String((err && err.message) || err) }); }
};
