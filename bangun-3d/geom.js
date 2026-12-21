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
  return e;
}
export function rotateEnt(e, center, axis, ang) {
  axis = V.norm(axis);
  const rp = p => r3(V.add(center, V.rot(V.sub(p, center), axis, ang)));
  if (e.t === 'solid' || e.t === 'mesh') { e.o = rp(e.o); e.u = V.norm(V.rot(e.u, axis, ang)); e.v = V.norm(V.rot(e.v, axis, ang)); e.n = V.norm(V.rot(e.n, axis, ang)); }
  else if (e.t === 'line' || e.t === 'dim') { e.a = rp(e.a); e.b = rp(e.b); if (e.off) e.off = V.rot(e.off, axis, ang); }
  return e;
}
export function scaleEnt(e, center, k) {
  const sp = p => r3(V.add(center, V.mul(V.sub(p, center), k)));
  if (e.t === 'solid') { e.o = sp(e.o); e.pts = e.pts.map(p => [round(p[0] * k), round(p[1] * k)]); e.h = round(e.h * k); }
  else if (e.t === 'mesh') { e.o = sp(e.o); e.s = (e.s || 1) * k; }
  else if (e.t === 'line' || e.t === 'dim') { e.a = sp(e.a); e.b = sp(e.b); if (e.off) e.off = V.mul(e.off, k); }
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
    else if (e.t === 'mesh' && e.bb) { const s = e.s || 1; add(V.add(e.o, V.mul(e.bb[0], s))); add(V.add(e.o, V.mul(e.bb[1], s))); }
  }
  return any ? { mn, mx } : null;
}
export function validateDoc(d) {
  if (!d || d.app !== 'Bangun3D' || !Array.isArray(d.ents)) throw new Error('Bukan file Bangun 3D');
  const base = newDoc();
  d.layers = Array.isArray(d.layers) && d.layers.length ? d.layers : base.layers;
  d.sun = Object.assign(base.sun, d.sun || {});
  d.active = d.layers.some(l => l.name === d.active) ? d.active : d.layers[0].name;
  d.ents = d.ents.filter(e => e && ['solid', 'line', 'dim', 'mesh'].includes(e.t));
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

// ---------- impor DXF sederhana (LINE, LWPOLYLINE, POLYLINE, CIRCLE) ----------
export function parseDXF(text) {
  const L = text.split(/\r?\n/), pairs = [];
  for (let i = 0; i + 1 < L.length; i += 2) pairs.push([parseInt(L[i].trim(), 10), L[i + 1].trim()]);
  let inEnt = false, cur = null; const out = { lines: [], loops: [], circles: [] };
  let poly = null;
  const flush = () => {
    if (!cur) return;
    const g = cur.g;
    if (cur.type === 'LINE' && !cur.ps) out.lines.push([[+g[10] || 0, +g[20] || 0, +g[30] || 0], [+g[11] || 0, +g[21] || 0, +g[31] || 0]]);
    if (cur.type === 'CIRCLE') out.circles.push({ c: [+g[10] || 0, +g[20] || 0, +g[30] || 0], r: +g[40] || 0 });
    if (cur.type === 'LWPOLYLINE' && !cur.ps) { const pts = cur.xs.map((x, k) => [x, cur.ys[k] || 0, +g[38] || 0]); ((+g[70] || 0) & 1 ? out.loops : out.lines).push(...((+g[70] || 0) & 1 ? [pts] : pts.slice(1).map((p, k) => [pts[k], p]))); }
    if (cur.type === 'VERTEX' && poly) poly.pts.push([+g[10] || 0, +g[20] || 0, +g[30] || 0]);
    cur = null;
  };
  for (const [c, v] of pairs) {
    if (c === 2 && v === 'ENTITIES') inEnt = true;
    if (!inEnt) continue;
    if (c === 0) {
      flush();
      if (v === 'ENDSEC') { inEnt = false; continue; }
      if (v === 'SEQEND' && poly) { if (poly.closed) out.loops.push(poly.pts); else out.lines.push(...poly.pts.slice(1).map((p, k) => [poly.pts[k], p])); poly = null; continue; }
      cur = { type: v, g: {}, xs: [], ys: [], ps: false };
      if (v === 'POLYLINE') poly = { pts: [], closed: false, pending: true };
      continue;
    }
    if (!cur) continue;
    if (c === 67 && v === '1') cur.ps = true;
    if (cur.type === 'LWPOLYLINE' && c === 10) cur.xs.push(+v); else if (cur.type === 'LWPOLYLINE' && c === 20) cur.ys.push(+v);
    else cur.g[c] = v;
    if (cur.type === 'POLYLINE' && c === 70 && poly) poly.closed = !!(+v & 1);
  }
  flush();
  return out;
}

// format angka mm ala Indonesia
export function fmt(x, unit = 'mm') {
  if (unit === 'm') return (Math.round(x) / 1000).toLocaleString('id-ID', { maximumFractionDigits: 3 }) + ' m';
  return Math.round(x).toLocaleString('id-ID') + ' mm';
}
