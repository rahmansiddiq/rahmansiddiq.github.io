// Bangun 3D - inti geometri (tanpa three.js, bisa diuji di node)
// Satuan: mm. Sumbu: X merah (timur), Y hijau (utara), Z biru (atas).

export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  eq: (a, b, e = 0.5) => Math.abs(a[0] - b[0]) < e && Math.abs(a[1] - b[1]) < e && Math.abs(a[2] - b[2]) < e,
  // putar vektor v mengelilingi sumbu satuan k sejauh sudut (radian) - rumus Rodrigues
  rot: (v, k, ang) => {
    const c = Math.cos(ang), s = Math.sin(ang), d = V.dot(k, v), x = V.cross(k, v);
    return [v[0] * c + x[0] * s + k[0] * d * (1 - c), v[1] * c + x[1] * s + k[1] * d * (1 - c), v[2] * c + x[2] * s + k[2] * d * (1 - c)];
  }
};

export const round = (x, e = 1e-6) => Math.abs(x - Math.round(x)) < e ? Math.round(x) : Math.round(x * 1000) / 1000;
const r3 = a => a.map(x => round(x));

let _id = 1;
export const newId = () => 'e' + (Date.now().toString(36)) + (_id++).toString(36);

// ---------- poligon 2D ----------
export function area2(pts) { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
export function centroid2(pts) { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; }
// buang titik kembar dan titik segaris
export function cleanPoly(pts) {
  let p = pts.filter((q, i) => { const n = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - n[0], q[1] - n[1]) > 0.01; });
  let changed = true;
  while (changed && p.length > 3) {
    changed = false;
    for (let i = 0; i < p.length; i++) {
      const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length];
      const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]);
      if (l === 0 || Math.abs(cr) / l < 1e-7) { p.splice(i, 1); changed = true; break; }
    }
  }
  return p;
}

// ---------- bidang kerja / kerangka lokal ----------
// kerangka {o, u, v, n}: titik asal + tiga sumbu ortonormal
export const GROUND = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
export function frameFromNormal(o, n, uHint) {
  n = V.norm(n);
  let u = uHint ? V.sub(uHint, V.mul(n, V.dot(uHint, n))) : null;
  if (!u || V.len(u) < 1e-6) u = Math.abs(n[2]) > 0.9 ? [1, 0, 0] : V.cross([0, 0, 1], n);
  u = V.norm(u); const v = V.cross(n, u);
  return { o: o.slice(), u, v, n };
}
export const toLocal = (f, p) => { const d = V.sub(p, f.o); return [V.dot(d, f.u), V.dot(d, f.v), V.dot(d, f.n)]; };
export const toWorld = (f, x, y, z = 0) => [f.o[0] + f.u[0] * x + f.v[0] * y + f.n[0] * z, f.o[1] + f.u[1] * x + f.v[1] * y + f.n[1] * z, f.o[2] + f.u[2] * x + f.v[2] * y + f.n[2] * z];

// ---------- objek padat (prisma ekstrusi) ----------
// solid: {id,t:'solid',name,layer,o,u,v,n,pts:[[x,y]..] CCW, h, mat, fm:{faceId:mat}, curved}
export function makeSolid(frame, pts, h = 0, extra = {}) {
  pts = cleanPoly(pts.map(p => [p[0], p[1]]));
  let f = { o: frame.o.slice(), u: V.norm(frame.u), v: V.norm(frame.v), n: V.norm(frame.n) };
  // kerangka harus tangan kanan (u x v = n); kalau tidak, balik v dan cerminkan titik
  if (V.dot(V.cross(f.u, f.v), f.n) < 0) { f.v = V.mul(f.v, -1); pts = pts.map(p => [p[0], -p[1]]); }
  if (area2(pts) < 0) pts.reverse();
  // titik asal digeser ke titik pertama supaya angka rapi
  const s = { id: newId(), t: 'solid', name: extra.name || '', layer: extra.layer || 'Lapisan 0', o: f.o, u: f.u, v: f.v, n: f.n, pts, h: 0, mat: extra.mat || 'putih', fm: {}, curved: !!extra.curved };
  setHeight(s, h);
  return s;
}
export function setHeight(s, h) {
  if (h < 0) { s.o = V.add(s.o, V.mul(s.n, h)); h = -h; }
  s.h = round(h);
  return s;
}
export const faceIds = s => s.h > 0 ? ['top', 'bot', ...s.pts.map((_, i) => 's' + i)] : ['top'];
export const frameOf = s => ({ o: s.o, u: s.u, v: s.v, n: s.n });
// titik sudut dunia: bawah lalu atas
export function solidVerts(s) {
  const out = [];
  for (const p of s.pts) out.push(toWorld(s, p[0], p[1], 0));
  if (s.h > 0) for (const p of s.pts) out.push(toWorld(s, p[0], p[1], s.h));
  return out;
}
// rusuk (pasangan titik dunia) untuk garis tepi
export function solidEdges(s) {
  const n = s.pts.length, e = [];
  const lo = s.pts.map(p => toWorld(s, p[0], p[1], 0)), hi = s.h > 0 ? s.pts.map(p => toWorld(s, p[0], p[1], s.h)) : null;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    e.push([lo[i], lo[j]]);
    if (hi) { e.push([hi[i], hi[j]]); if (!s.curved) e.push([lo[i], hi[i]]); }
  }
  return e;
}
// normal keluar dunia untuk sebuah sisi
export function faceNormal(s, fid) {
  if (fid === 'top') return s.n.slice();
  if (fid === 'bot') return V.mul(s.n, -1);
  const i = +fid.slice(1), a = s.pts[i], b = s.pts[(i + 1) % s.pts.length];
  if (s.curved) { const c = centroid2(s.pts), m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]], l = Math.hypot(m[0], m[1]) || 1; return V.norm(V.add(V.mul(s.u, m[0] / l), V.mul(s.v, m[1] / l))); }
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return V.norm(V.add(V.mul(s.u, dy / l), V.mul(s.v, -dx / l)));
}
// kerangka sebuah sisi (untuk menggambar di atas sisi tsb)
export function faceFrame(s, fid, at) {
  const n = faceNormal(s, fid);
  if (fid === 'top') return { o: toWorld(s, 0, 0, s.h), u: s.u.slice(), v: s.v.slice(), n };
  if (fid === 'bot') return { o: s.o.slice(), u: s.u.slice(), v: V.mul(s.v, -1), n };
  const i = +fid.slice(1), a = s.pts[i], b = s.pts[(i + 1) % s.pts.length];
  const A = toWorld(s, a[0], a[1], 0), B = toWorld(s, b[0], b[1], 0);
  if (s.curved) { const u = V.norm(V.cross(s.n, n)); return { o: at ? at.slice() : V.lerp(toWorld(s, a[0], a[1], 0), toWorld(s, b[0], b[1], 0), 0.5), u, v: s.n.slice(), n }; }
  const u = V.norm(V.sub(B, A));
  return { o: A, u, v: s.n.slice(), n: V.cross(u, s.n) };
}
// dorong/tarik: geser sisi fid sejauh d (mm) ke arah normal keluar
export function pushPull(s, fid, d) {
  if (!d) return s;
  if (s.h === 0 || fid === 'top') { setHeight(s, s.h + d); return s; }
  if (fid === 'bot') { s.o = V.sub(s.o, V.mul(s.n, d)); setHeight(s, s.h + d); return s; }
  const i = +fid.slice(1), n = s.pts.length;
  if (s.curved) { // sisi lengkung: ubah jari-jari
    const c = centroid2(s.pts), r = Math.hypot(s.pts[0][0] - c[0], s.pts[0][1] - c[1]), k = Math.max(0.01, (r + d) / r);
    s.pts = s.pts.map(p => [round(c[0] + (p[0] - c[0]) * k), round(c[1] + (p[1] - c[1]) * k)]);
    return s;
  }
  const a = s.pts[i], b = s.pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  const nx = dy / l * d, ny = -dx / l * d;
  const np = s.pts.map(p => p.slice());
  np[i] = [round(a[0] + nx), round(a[1] + ny)]; np[(i + 1) % n] = [round(b[0] + nx), round(b[1] + ny)];
  if (area2(np) <= 1) return s; // tidak boleh sampai terbalik
  s.pts = np; return s;
}
export function translate(e, d) {
  if (e.t === 'solid' || e.t === 'mesh') e.o = r3(V.add(e.o, d));
  else if (e.t === 'line' || e.t === 'dim') { e.a = r3(V.add(e.a, d)); e.b = r3(V.add(e.b, d)); }
  else if (e.t === 'lines') e.segs = e.segs.map(([a, b]) => [r3(V.add(a, d)), r3(V.add(b, d))]);
  return e;
}
export function rotateEnt(e, center, axis, ang) {
  axis = V.norm(axis);
  const rp = p => r3(V.add(center, V.rot(V.sub(p, center), axis, ang)));
  if (e.t === 'solid' || e.t === 'mesh') { e.o = rp(e.o); e.u = V.norm(V.rot(e.u, axis, ang)); e.v = V.norm(V.rot(e.v, axis, ang)); e.n = V.norm(V.rot(e.n, axis, ang)); }
  else if (e.t === 'line' || e.t === 'dim') { e.a = rp(e.a); e.b = rp(e.b); if (e.off) e.off = V.rot(e.off, axis, ang); }
  else if (e.t === 'lines') e.segs = e.segs.map(([a, b]) => [rp(a), rp(b)]);
  return e;
}
export function scaleEnt(e, center, k) {
  const sp = p => r3(V.add(center, V.mul(V.sub(p, center), k)));
  if (e.t === 'solid') { e.o = sp(e.o); e.pts = e.pts.map(p => [round(p[0] * k), round(p[1] * k)]); e.h = round(e.h * k); }
  else if (e.t === 'mesh') { e.o = sp(e.o); e.s = (e.s || 1) * k; }
  else if (e.t === 'line' || e.t === 'dim') { e.a = sp(e.a); e.b = sp(e.b); if (e.off) e.off = V.mul(e.off, k); }
  else if (e.t === 'lines') e.segs = e.segs.map(([a, b]) => [sp(a), sp(b)]);
  return e;
}
export const clone = e => { const c = JSON.parse(JSON.stringify(e)); c.id = newId(); return c; };

// ukuran objek padat dalam kerangka lokalnya
export function solidSize(s) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of s.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  return { w: round(x1 - x0), d: round(y1 - y0), h: s.h, x0, y0 };
}
// ubah lebar/panjang dengan skala titik terhadap sudut minimum
export function resizeSolid(s, w, d, h) {
  const z = solidSize(s);
  const kx = z.w > 0 ? w / z.w : 1, ky = z.d > 0 ? d / z.d : 1;
  s.pts = s.pts.map(p => [round(z.x0 + (p[0] - z.x0) * kx), round(z.y0 + (p[1] - z.y0) * ky)]);
  if (h !== undefined) setHeight(s, h);
  return s;
}
export function polyArea(s) { return Math.abs(area2(s.pts)); }
export function solidVolume(s) { return polyArea(s) * s.h; }

// garis tertutup sebidang -> objek muka
export function faceFromLoop(pts3) {
  if (pts3.length < 3) return null;
  let n = [0, 0, 0];
  for (let i = 0; i < pts3.length; i++) { const a = pts3[i], b = pts3[(i + 1) % pts3.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
  if (V.len(n) < 1e-6) return null;
  n = V.norm(n);
  if (Math.abs(n[2]) > 0.999) n = [0, 0, n[2] > 0 ? 1 : -1];
  if (n[2] < -0.5) n = V.mul(n, -1);
  const f = frameFromNormal(pts3[0], n, Math.abs(n[2]) > 0.999 ? [1, 0, 0] : V.sub(pts3[1], pts3[0]));
  const loc = pts3.map(p => toLocal(f, p));
  if (loc.some(p => Math.abs(p[2]) > 2)) return null; // tidak sebidang
  return { frame: f, pts: loc.map(p => [round(p[0]), round(p[1])]) };
}

export function circlePts(r, sides = 24, cx = 0, cy = 0, a0 = 0) {
  const out = []; for (let i = 0; i < sides; i++) { const a = a0 + i / sides * Math.PI * 2; out.push([round(cx + r * Math.cos(a)), round(cy + r * Math.sin(a))]); } return out;
}

// ---------- dokumen ----------
export function newDoc() {
  return { app: 'Bangun3D', ver: 1, name: 'Tanpa judul', ents: [], layers: [{ name: 'Lapisan 0', on: true }], active: 'Lapisan 0',
    sun: { place: 'Batam', lat: 1.13, lon: 104.05, tz: 7, month: 6, day: 21, hour: 13, north: 0 }, view: null };
}
export function bbox(ents) {
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity], any = false;
  const add = p => { any = true; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); } };
  for (const e of ents) {
    if (e.t === 'solid') solidVerts(e).forEach(add);
    else if (e.t === 'line' || e.t === 'dim') { add(e.a); add(e.b); }
    else if (e.t === 'lines') for (const [a, b] of e.segs) { add(a); add(b); }
    else if (e.t === 'mesh' && e.bb) meshCorners(e).forEach(add);
  }
  return any ? { mn, mx } : null;
}
export function meshCorners(e) {
  const [a, b] = e.bb, k = e.s || 1, out = [];
  for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) out.push(toWorld(e, x * k, y * k, z * k));
  return out;
}
export function validateDoc(d) {
  if (!d || d.app !== 'Bangun3D' || !Array.isArray(d.ents)) throw new Error('Bukan file R3D Mobile (.b3d)');
  const base = newDoc();
  d.layers = Array.isArray(d.layers) && d.layers.length ? d.layers : base.layers;
  d.sun = Object.assign(base.sun, d.sun || {});
  d.active = d.layers.some(l => l.name === d.active) ? d.active : d.layers[0].name;
  d.ents = d.ents.filter(e => e && ['solid', 'line', 'lines', 'dim', 'mesh'].includes(e.t));
  for (const e of d.ents) { if (!e.id) e.id = newId(); if (!e.layer || !d.layers.some(l => l.name === e.layer)) e.layer = d.layers[0].name; if (e.t === 'solid') { e.fm = e.fm || {}; e.mat = e.mat || 'putih'; } }
  return d;
}

// ---------- posisi matahari (rumus NOAA ringkas) ----------
export function sunPosition(lat, lon, tz, month, day, hour, year = 2026) {
  const rad = Math.PI / 180;
  const N = Math.floor((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 864e5);
  const g = 2 * Math.PI / 365 * (N - 1 + (hour - 12) / 24);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const tst = hour * 60 + eqt + 4 * lon - 60 * tz;
  const ha = (tst / 4 - 180) * rad;
  const la = lat * rad;
  const cz = Math.sin(la) * Math.sin(decl) + Math.cos(la) * Math.cos(decl) * Math.cos(ha);
  const zen = Math.acos(Math.max(-1, Math.min(1, cz)));
  const el = 90 - zen / rad;
  let az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(la) - Math.tan(decl) * Math.cos(la)) / rad + 180; // dari utara searah jarum jam
  az = (az + 360) % 360;
  return { el, az };
}
// arah ke matahari dalam dunia (Y = utara bila north = 0)
export function sunDir(el, az, north = 0) {
  const rad = Math.PI / 180, a = (az - north) * rad, e = el * rad;
  return [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)];
}
export const PLACES = [
  { name: 'Batam', lat: 1.13, lon: 104.05, tz: 7 }, { name: 'Jakarta', lat: -6.2, lon: 106.82, tz: 7 },
  { name: 'Bandung', lat: -6.91, lon: 107.61, tz: 7 }, { name: 'Surabaya', lat: -7.25, lon: 112.75, tz: 7 },
  { name: 'Medan', lat: 3.59, lon: 98.67, tz: 7 }, { name: 'Pekanbaru', lat: 0.51, lon: 101.45, tz: 7 },
  { name: 'Pontianak', lat: -0.03, lon: 109.34, tz: 7 }, { name: 'Denpasar', lat: -8.65, lon: 115.22, tz: 8 },
  { name: 'Makassar', lat: -5.15, lon: 119.43, tz: 8 }, { name: 'Balikpapan', lat: -1.27, lon: 116.83, tz: 8 },
  { name: 'Jayapura', lat: -2.53, lon: 140.72, tz: 9 }, { name: 'Singapura', lat: 1.35, lon: 103.82, tz: 8 }
];

// ---------- impor DXF (LINE, LWPOLYLINE, POLYLINE, CIRCLE, ARC, 3DFACE, INSERT blok) ----------
export function parseDXF(text) {
  const L = text.split(/\r?\n/), recs = [], blocks = new Map();
  let sec = '', cur = null, blk = null, wantSec = false;
  for (let i = 0; i + 1 < L.length; i += 2) {
    const c = parseInt(L[i].trim(), 10), v = L[i + 1].trim();
    if (c === 0) {
      if (v === 'SECTION') { sec = ''; cur = null; wantSec = true; continue; }
      if (v === 'ENDSEC') { sec = ''; cur = null; blk = null; continue; }
      cur = { type: v, g: [] };
      if (sec === 'BLOCKS') {
        if (v === 'BLOCK') { blk = { name: '', base: [0, 0, 0], ents: [], hdr: cur }; continue; }
        if (v === 'ENDBLK') { if (blk) blocks.set(blk.name, blk); blk = null; cur = null; continue; }
        if (blk) blk.ents.push(cur);
      } else if (sec === 'ENTITIES') recs.push(cur);
      continue;
    }
    if (wantSec) { if (c === 2) sec = v; wantSec = false; continue; }
    if (!cur) continue;
    if (blk && cur === blk.hdr) { if (c === 2) blk.name = v; if (c === 10) blk.base[0] = +v; if (c === 20) blk.base[1] = +v; if (c === 30) blk.base[2] = +v; continue; }
    cur.g.push([c, v]);
  }
  const out = { lines: [], loops: [], circles: [], faces: [], blocksMissing: 0 };
  const get = (r, c, d = 0) => { const x = r.g.find(q => q[0] === c); return x ? +x[1] : d; };
  const getS = (r, c) => { const x = r.g.find(q => q[0] === c); return x ? x[1] : ''; };
  const ID = { m: [1, 0, 0, 1, 0, 0], z: 0, sx: 1, sy: 1, sz: 1 }; // m: a b c d e f -> x' = a x + c y + e
  const ap = (t, p) => [t.m[0] * p[0] + t.m[2] * p[1] + t.m[4], t.m[1] * p[0] + t.m[3] * p[1] + t.m[5], (p[2] || 0) * t.sz + t.z];
  const conv = (list, t, depth) => {
    for (let k = 0; k < list.length; k++) {
      const r = list[k];
      if (r.g.some(q => q[0] === 67 && q[1] === '1')) continue; // ruang kertas
      switch (r.type) {
        case 'LINE': out.lines.push([ap(t, [get(r, 10), get(r, 20), get(r, 30)]), ap(t, [get(r, 11), get(r, 21), get(r, 31)])]); break;
        case 'LWPOLYLINE': {
          const xs = r.g.filter(q => q[0] === 10).map(q => +q[1]), ys = r.g.filter(q => q[0] === 20).map(q => +q[1]), el = get(r, 38);
          const pts = xs.map((x, j) => ap(t, [x, ys[j] || 0, el]));
          if (pts.length < 2) break;
          if (get(r, 70) & 1 && pts.length >= 3) out.loops.push(pts); else for (let j = 1; j < pts.length; j++) out.lines.push([pts[j - 1], pts[j]]);
          break;
        }
        case 'POLYLINE': {
          const fl = get(r, 70), pts = []; let j = k + 1;
          for (; j < list.length && list[j].type === 'VERTEX'; j++) { const vr = list[j]; if (get(vr, 70) & 128 && !(get(vr, 70) & 64)) continue; pts.push(ap(t, [get(vr, 10), get(vr, 20), get(vr, 30)])); }
          k = j; // lewati SEQEND
          if (fl & 64 || fl & 16) break; // jaring poligon: dilewati
          if (pts.length < 2) break;
          if (fl & 1 && pts.length >= 3) out.loops.push(pts); else for (let q = 1; q < pts.length; q++) out.lines.push([pts[q - 1], pts[q]]);
          break;
        }
        case 'CIRCLE': case 'ARC': {
          const c = [get(r, 10), get(r, 20), get(r, 30)], rr = get(r, 40); if (!(rr > 0)) break;
          const uni = Math.abs(Math.abs(t.sx) - Math.abs(t.sy)) < 1e-9;
          if (r.type === 'CIRCLE' && uni) { out.circles.push({ c: ap(t, c), r: rr * Math.abs(t.sx) }); break; }
          let a0 = r.type === 'ARC' ? get(r, 50) : 0, a1 = r.type === 'ARC' ? get(r, 51) : 360; if (a1 <= a0) a1 += 360;
          const n = Math.max(4, Math.ceil((a1 - a0) / 10)), pts = [];
          for (let q = 0; q <= n; q++) { const a = (a0 + (a1 - a0) * q / n) * Math.PI / 180; pts.push(ap(t, [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), c[2]])); }
          if (r.type === 'CIRCLE') { pts.pop(); out.loops.push(pts); } else for (let q = 1; q < pts.length; q++) out.lines.push([pts[q - 1], pts[q]]);
          break;
        }
        case '3DFACE': {
          const P = [0, 1, 2, 3].map(q => ap(t, [get(r, 10 + q), get(r, 20 + q), get(r, 30 + q)]));
          out.faces.push(P); break;
        }
        case 'INSERT': {
          const b = blocks.get(getS(r, 2)); if (!b) { out.blocksMissing++; break; }
          if (depth > 6) break;
          const sx = get(r, 41, 1), sy = get(r, 42, 1), sz = get(r, 43, 1), rot = get(r, 50) * Math.PI / 180, ix = get(r, 10), iy = get(r, 20), iz = get(r, 30);
          const cs = Math.cos(rot), sn = Math.sin(rot);
          // lokal: (p - base) * s, putar, geser ke titik sisip; lalu transformasi induk
          const lm = [cs * sx, sn * sx, -sn * sy, cs * sy, 0, 0];
          lm[4] = ix - (lm[0] * b.base[0] + lm[2] * b.base[1]); lm[5] = iy - (lm[1] * b.base[0] + lm[3] * b.base[1]);
          const m = t.m, nm = [m[0] * lm[0] + m[2] * lm[1], m[1] * lm[0] + m[3] * lm[1], m[0] * lm[2] + m[2] * lm[3], m[1] * lm[2] + m[3] * lm[3], m[0] * lm[4] + m[2] * lm[5] + m[4], m[1] * lm[4] + m[3] * lm[5] + m[5]];
          conv(b.ents, { m: nm, z: t.z + (iz - b.base[2] * sz) * t.sz, sx: t.sx * sx, sy: t.sy * sy, sz: t.sz * sz }, depth + 1);
          break;
        }
      }
    }
  };
  conv(recs, ID, 0);
  return out;
}

// format angka mm ala Indonesia
export function fmt(x, unit = 'mm') {
  if (unit === 'm') return (Math.round(x) / 1000).toLocaleString('id-ID', { maximumFractionDigits: 3 }) + ' m';
  return Math.round(x).toLocaleString('id-ID') + ' mm';
}
