// Bangun 3D - pembentuk geometri three.js dari objek dokumen (tanpa DOM, bisa diuji di node)
import * as THREE from 'three';
import { Brush, Evaluator, SUBTRACTION } from './vendor/three-bvh-csg.js';
import * as G from './geom.js';
const V = G.V;

// sisi-sisi objek padat: [{fid, pos, nor, uv}] dalam koordinat dunia (z0..z1 lokal)
export function solidFaces(s, ext = 0) {
  const n = s.pts.length, h = s.h, z0 = -ext, z1 = h + ext;
  const tri = THREE.ShapeUtils.triangulateShape(s.pts.map(p => new THREE.Vector2(p[0], p[1])), []);
  const W = (x, y, z) => G.toWorld(s, x, y, z);
  const faces = [];
  const F = fid => { const f = { fid, pos: [], nor: [], uv: [] }; faces.push(f); return f; };
  const pushV = (f, p, nn, u, v) => { f.pos.push(p[0], p[1], p[2]); f.nor.push(nn[0], nn[1], nn[2]); f.uv.push(u, v); };
  { const f = F('top'); for (const t of tri) for (const k of t) { const p = s.pts[k]; pushV(f, W(p[0], p[1], z1), s.n, p[0] / 1000, p[1] / 1000); } }
  if (h > 0) {
    const f = F('bot'), nb = V.mul(s.n, -1);
    for (const t of tri) for (const k of [t[2], t[1], t[0]]) { const p = s.pts[k]; pushV(f, W(p[0], p[1], z0), nb, p[0] / 1000, -p[1] / 1000); }
    let acc = 0; const c = G.centroid2(s.pts);
    const rad = p => { const d = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(d[0], d[1]) || 1; return V.norm(V.add(V.mul(s.u, d[0] / l), V.mul(s.v, d[1] / l))); };
    for (let i = 0; i < n; i++) {
      const a = s.pts[i], b = s.pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const f2 = F('s' + i), fn = G.faceNormal(s, 's' + i);
      const na = s.curved ? rad(a) : fn, nbb = s.curved ? rad(b) : fn;
      const A0 = W(a[0], a[1], z0), B0 = W(b[0], b[1], z0), B1 = W(b[0], b[1], z1), A1 = W(a[0], a[1], z1);
      const u0 = acc / 1000, u1 = (acc + L) / 1000, v0 = z0 / 1000, v1 = z1 / 1000; acc += L;
      pushV(f2, A0, na, u0, v0); pushV(f2, B0, nbb, u1, v0); pushV(f2, B1, nbb, u1, v1);
      pushV(f2, A0, na, u0, v0); pushV(f2, B1, nbb, u1, v1); pushV(f2, A1, na, u0, v1);
    }
  }
  return faces;
}

// kuas CSG: satu grup per sisi, bahan pengganti membawa tanda pemilik
function brushOf(s, ext) {
  const faces = solidFaces(s, ext), pos = [], nor = [], uv = [], mats = [], geo = new THREE.BufferGeometry(); let start = 0;
  faces.forEach((f, i) => { pos.push(...f.pos); nor.push(...f.nor); uv.push(...f.uv); const c = f.pos.length / 3; geo.addGroup(start, c, i); start += c; const m = new THREE.MeshBasicMaterial(); m.userData.tag = { id: s.id, fid: f.fid, mat: s.fm[f.fid] || s.mat }; mats.push(m); });
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const b = new Brush(geo, mats); b.updateMatrixWorld(); return b;
}
const csgEval = new Evaluator(); csgEval.attributes = ['position', 'uv', 'normal']; csgEval.useGroups = true; csgEval.consolidateGroups = false;

// induk dikurangi semua lubangnya; hasil: geometri + tanda pemilik per grup + pemilik per segitiga
export function csgGeometry(host, cutters) {
  let res = brushOf(host, 0);
  for (const c of cutters) { try { res = csgEval.evaluate(res, brushOf(c, 1), SUBTRACTION); } catch (err) { console.warn('CSG gagal', err); } }
  const geo = res.geometry, tags = res.material.map(m => m.userData.tag), tri = [];
  const idx = geo.index, nTri = (idx ? idx.count : geo.attributes.position.count) / 3;
  tri.length = nTri;
  for (const g of geo.groups) { const t = tags[g.materialIndex], e = Math.min(nTri, (g.start + g.count) / 3); for (let k = g.start / 3; k < e; k++) tri[k] = [t.id, t.fid]; }
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  res.material.forEach(m => m.dispose());
  return { geo, tags, tri };
}
