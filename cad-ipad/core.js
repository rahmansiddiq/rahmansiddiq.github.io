/* CAD iPad - inti geometri, dokumen, DXF dan PDF.
   Satuan dunia: milimeter. Sudut disimpan dalam radian, berlawanan jarum jam.
   File ini tidak menyentuh DOM supaya bisa diuji di Node. */
(function (root) {
'use strict';
const TAU = Math.PI * 2, EPS = 1e-9;
const norm = a => { a %= TAU; return a < 0 ? a + TAU : a; };
const hyp = Math.hypot;
const dist = (a, b) => hyp(a.x - b.x, a.y - b.y);
const P = (x, y) => ({ x, y });

/* ---------- warna ACI ---------- */
const ACI_BASE = { 1: '#ff0000', 2: '#ffff00', 3: '#00ff00', 4: '#00ffff', 5: '#0000ff', 6: '#ff00ff', 7: '#ffffff', 8: '#808080', 9: '#c0c0c0' };
function hsv(h, s, v) {
  const f = (n, k = (n + h / 60) % 6) => v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
  const c = x => Math.round(x * 255).toString(16).padStart(2, '0');
  return '#' + c(f(5)) + c(f(3)) + c(f(1));
}
function aciColor(i) {
  if (ACI_BASE[i]) return ACI_BASE[i];
  if (i >= 250 && i <= 255) { const g = [51, 91, 132, 173, 214, 255][i - 250]; const h = g.toString(16).padStart(2, '0'); return '#' + h + h + h; }
  if (i >= 10 && i <= 249) {
    const g = Math.floor((i - 10) / 10), sub = (i - 10) % 10;
    const v = [1, 1, .8, .8, .6, .6, .5, .5, .3, .3][sub];
    return hsv(g * 15, sub % 2 ? .5 : 1, v);
  }
  return '#ffffff';
}

/* ---------- busur dari bulge ---------- */
function bulgeArc(p1, p2, b) {
  const k = (1 - b * b) / (4 * b);
  const cx = (p1.x + p2.x) / 2 - (p2.y - p1.y) * k;
  const cy = (p1.y + p2.y) / 2 + (p2.x - p1.x) * k;
  const r = dist(p1, p2) * (1 + b * b) / (4 * Math.abs(b));
  return { k: 1, cx, cy, r, a0: Math.atan2(p1.y - cy, p1.x - cx), sw: 4 * Math.atan(b) };
}

/* ---------- primitif: garis {k:0} dan busur {k:1} ---------- */
function prims(e) {
  switch (e.t) {
    case 'L': return [{ k: 0, x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2 }];
    case 'V': return [[e.x1, e.y1, e.x2, e.y1], [e.x2, e.y1, e.x2, e.y2], [e.x2, e.y2, e.x1, e.y2], [e.x1, e.y2, e.x1, e.y1]].map(a => ({ k: 0, x1: a[0], y1: a[1], x2: a[2], y2: a[3] }));
    case 'C': return [{ k: 1, cx: e.cx, cy: e.cy, r: e.r, a0: 0, sw: TAU, full: true }];
    case 'A': { let s = norm(e.a2 - e.a1); if (s < EPS) s = TAU; return [{ k: 1, cx: e.cx, cy: e.cy, r: e.r, a0: e.a1, sw: s }]; }
    case 'P': {
      const out = [], n = e.pts.length, m = e.closed ? n : n - 1;
      for (let i = 0; i < m; i++) {
        const a = e.pts[i], b = e.pts[(i + 1) % n];
        if (Math.abs(a.b || 0) > 1e-9 && dist(a, b) > EPS) out.push(bulgeArc(a, b, a.b));
        else out.push({ k: 0, x1: a.x, y1: a.y, x2: b.x, y2: b.y });
      }
      return out;
    }
  }
  return [];
}
function primAt(p, u) {
  if (p.k === 0) return P(p.x1 + (p.x2 - p.x1) * u, p.y1 + (p.y2 - p.y1) * u);
  const a = p.a0 + p.sw * u; return P(p.cx + p.r * Math.cos(a), p.cy + p.r * Math.sin(a));
}
function primLen(p) { return p.k === 0 ? hyp(p.x2 - p.x1, p.y2 - p.y1) : Math.abs(p.sw) * p.r; }
function angInSweep(a, a0, sw, tol = 1e-9) {
  if (Math.abs(sw) >= TAU - 1e-12) return norm(a - a0) / TAU;
  const d = sw > 0 ? norm(a - a0) : norm(a0 - a), s = Math.abs(sw);
  if (d <= s + tol) return d / s;
  if (d >= TAU - tol) return 0;
  return -1;
}
function primParam(p, q) { // parameter titik terdekat (dijepit)
  if (p.k === 0) {
    const dx = p.x2 - p.x1, dy = p.y2 - p.y1, L = dx * dx + dy * dy;
    if (L < EPS) return 0;
    return Math.max(0, Math.min(1, ((q.x - p.x1) * dx + (q.y - p.y1) * dy) / L));
  }
  const a = Math.atan2(q.y - p.cy, q.x - p.cx), u = angInSweep(a, p.a0, p.sw);
  if (u >= 0) return u;
  return dist(q, primAt(p, 0)) < dist(q, primAt(p, 1)) ? 0 : 1;
}
function primDist(p, q) { return dist(q, primAt(p, primParam(p, q))); }
function primTangent(p, u) {
  if (p.k === 0) { const L = primLen(p) || 1; return P((p.x2 - p.x1) / L, (p.y2 - p.y1) / L); }
  const a = p.a0 + p.sw * u, s = Math.sign(p.sw) || 1; return P(-Math.sin(a) * s, Math.cos(a) * s);
}

/* ---------- perpotongan ---------- */
function intLL(a, b, infA, infB) {
  const d1x = a.x2 - a.x1, d1y = a.y2 - a.y1, d2x = b.x2 - b.x1, d2y = b.y2 - b.y1;
  const den = d1x * d2y - d1y * d2x;
  if (Math.abs(den) < 1e-12) return [];
  const ex = b.x1 - a.x1, ey = b.y1 - a.y1;
  const t = (ex * d2y - ey * d2x) / den, u = (ex * d1y - ey * d1x) / den;
  const tol = 1e-9;
  if (!infA && (t < -tol || t > 1 + tol)) return [];
  if (!infB && (u < -tol || u > 1 + tol)) return [];
  return [{ x: a.x1 + d1x * t, y: a.y1 + d1y * t, ua: t, ub: u }];
}
function intLA(l, c, infL, swap) {
  const dx = l.x2 - l.x1, dy = l.y2 - l.y1, fx = l.x1 - c.cx, fy = l.y1 - c.cy;
  const A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - c.r * c.r;
  if (A < EPS) return [];
  let disc = B * B - 4 * A * C;
  if (disc < -1e-9 * A * c.r * c.r) return [];
  disc = Math.max(0, disc);
  const sq = Math.sqrt(disc), ts = disc === 0 ? [-B / (2 * A)] : [(-B - sq) / (2 * A), (-B + sq) / (2 * A)];
  const out = [];
  for (const t of ts) {
    if (!infL && (t < -1e-9 || t > 1 + 1e-9)) continue;
    const x = l.x1 + dx * t, y = l.y1 + dy * t, u = angInSweep(Math.atan2(y - c.cy, x - c.cx), c.a0, c.sw);
    if (u < 0) continue;
    out.push(swap ? { x, y, ua: u, ub: t } : { x, y, ua: t, ub: u });
  }
  return out;
}
function intAA(a, b) {
  const d = hyp(b.cx - a.cx, b.cy - a.cy);
  if (d < EPS || d > a.r + b.r + 1e-9 || d < Math.abs(a.r - b.r) - 1e-9) return [];
  const aa = (a.r * a.r - b.r * b.r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a.r * a.r - aa * aa));
  const mx = a.cx + aa * (b.cx - a.cx) / d, my = a.cy + aa * (b.cy - a.cy) / d;
  const pts = h < 1e-12 ? [P(mx, my)] : [P(mx + h * (b.cy - a.cy) / d, my - h * (b.cx - a.cx) / d), P(mx - h * (b.cy - a.cy) / d, my + h * (b.cx - a.cx) / d)];
  const out = [];
  for (const p of pts) {
    const ua = angInSweep(Math.atan2(p.y - a.cy, p.x - a.cx), a.a0, a.sw), ub = angInSweep(Math.atan2(p.y - b.cy, p.x - b.cx), b.a0, b.sw);
    if (ua >= 0 && ub >= 0) out.push({ x: p.x, y: p.y, ua, ub });
  }
  return out;
}
function intPP(a, b, infA, infB) {
  if (a.k === 0 && b.k === 0) return intLL(a, b, infA, infB);
  if (a.k === 0) return intLA(a, b, infA, false);
  if (b.k === 0) return intLA(b, a, infB, true);
  return intAA(a, b);
}

/* ---------- kotak batas ---------- */
function primBox(p, bx) {
  if (p.k === 0) { ext(bx, p.x1, p.y1); ext(bx, p.x2, p.y2); return; }
  ext(bx, ...xy(primAt(p, 0))); ext(bx, ...xy(primAt(p, 1)));
  for (let q = 0; q < 4; q++) {
    const a = q * Math.PI / 2;
    if (angInSweep(a, p.a0, p.sw) >= 0) ext(bx, p.cx + p.r * Math.cos(a), p.cy + p.r * Math.sin(a));
  }
}
const xy = p => [p.x, p.y];
function ext(b, x, y) { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; }
function newBox() { return [Infinity, Infinity, -Infinity, -Infinity]; }
function textWidth(e) { const lines = String(e.s).split('\n'); return Math.max(...lines.map(l => l.length)) * e.h * 0.72; }
function textCorners(e) {
  const lines = String(e.s).split('\n').length, w = textWidth(e), H = e.h * (1 + (lines - 1) * 1.66);
  const dx = [0, -.5, -1][e.ha || 0] * w;
  const top = [1, 1, .5, 0][e.va || 0];
  const y0 = (top - 1) * H - (e.va === 1 ? 0 : 0), y1 = y0 + H;
  const yb = (e.va || 0) === 0 ? -0.2 * e.h : y0;
  const c = Math.cos(e.rot || 0), s = Math.sin(e.rot || 0);
  return [[dx, yb], [dx + w, yb], [dx + w, y1], [dx, y1]].map(([u, v]) => P(e.x + u * c - v * s, e.y + u * s + v * c));
}
function bbox(e) {
  const b = newBox();
  if (e.t === 'T') { for (const p of textCorners(e)) ext(b, p.x, p.y); return b; }
  if (e.t === 'D') { const g = dimGeom(e); for (const l of g.lines) { ext(b, l[0], l[1]); ext(b, l[2], l[3]); } for (const p of textCorners(g.text)) ext(b, p.x, p.y); return b; }
  for (const p of prims(e)) primBox(p, b);
  return b;
}

/* ---------- dimensi ---------- */
function fmtNum(v, pr) {
  let s = v.toFixed(pr == null ? 0 : pr);
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
  if (s === '-0') s = '0';
  return s;
}
function dimDir(e) {
  if (e.k === 'H') return P(1, 0);
  if (e.k === 'V') return P(0, 1);
  if (e.k === 'R') return P(Math.cos(e.rot || 0), Math.sin(e.rot || 0));
  const L = hyp(e.x2 - e.x1, e.y2 - e.y1) || 1; return P((e.x2 - e.x1) / L, (e.y2 - e.y1) / L);
}
function dimValue(e) { const u = dimDir(e); return Math.abs((e.x2 - e.x1) * u.x + (e.y2 - e.y1) * u.y); }
function dimGeom(e) {
  const u = dimDir(e), n = P(-u.y, u.x), th = e.th || 2.5, as = e.as || th;
  const exo = th * .25, exe = th * .5, gap = th * .25;
  const proj = (x, y) => { const k = (e.x3 - x) * n.x + (e.y3 - y) * n.y; return P(x + n.x * k, y + n.y * k); };
  const d1 = proj(e.x1, e.y1), d2 = proj(e.x2, e.y2);
  const lines = [], arrows = [];
  for (const [p, d] of [[P(e.x1, e.y1), d1], [P(e.x2, e.y2), d2]]) {
    const L = dist(p, d); if (L < exo + EPS) continue;
    const v = P((d.x - p.x) / L, (d.y - p.y) / L);
    lines.push([p.x + v.x * exo, p.y + v.y * exo, d.x + v.x * exe, d.y + v.y * exe]);
  }
  lines.push([d1.x, d1.y, d2.x, d2.y]);
  const dl = dist(d1, d2);
  if (dl > EPS) {
    const a1 = Math.atan2(d1.y - d2.y, d1.x - d2.x), a2 = Math.atan2(d2.y - d1.y, d2.x - d1.x);
    if (e.tick) {
      const c = Math.cos(Math.PI / 4), s = Math.sin(Math.PI / 4), h = as / 2;
      for (const d of [d1, d2]) { const tx = u.x * c - u.y * s, ty = u.x * s + u.y * c; lines.push([d.x - tx * h, d.y - ty * h, d.x + tx * h, d.y + ty * h]); }
    } else { arrows.push({ x: d1.x, y: d1.y, a: a1, s: as }, { x: d2.x, y: d2.y, a: a2, s: as }); }
  }
  let rot = Math.atan2(u.y, u.x);
  if (rot > Math.PI / 2 + 1e-6) rot -= Math.PI; if (rot <= -Math.PI / 2 + 1e-6) rot += Math.PI;
  const mx = (d1.x + d2.x) / 2, my = (d1.y + d2.y) / 2, up = P(-Math.sin(rot), Math.cos(rot));
  const val = e.txt && e.txt !== '<>' ? e.txt.replace('<>', fmtNum(dimValue(e), e.pr)) : fmtNum(dimValue(e), e.pr);
  const text = { t: 'T', x: mx + up.x * gap, y: my + up.y * gap, h: th, rot, s: val, ha: 1, va: 1 };
  return { lines, arrows, text, d1, d2 };
}
function arrowPts(a) {
  const w = a.s / 6, bx = a.x - Math.cos(a.a) * a.s, by = a.y - Math.sin(a.a) * a.s;
  const nx = -Math.sin(a.a) * w, ny = Math.cos(a.a) * w;
  return [P(a.x, a.y), P(bx + nx, by + ny), P(bx - nx, by - ny)];
}

/* ---------- transformasi afin m=[a,b,c,d,e,f]: x'=ax+cy+e, y'=bx+dy+f ---------- */
const M = {
  mul(m, n) { return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; },
  tr(dx, dy) { return [1, 0, 0, 1, dx, dy]; },
  rot(a, cx = 0, cy = 0) { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy]; },
  sc(k, cx = 0, cy = 0, ky = k) { return [k, 0, 0, ky, cx - k * cx, cy - ky * cy]; },
  mirror(p1, p2) { const a = Math.atan2(p2.y - p1.y, p2.x - p1.x), c = Math.cos(2 * a), s = Math.sin(2 * a); return M.mul(M.tr(p1.x, p1.y), M.mul([c, s, s, -c, 0, 0], M.tr(-p1.x, -p1.y))); },
  ap(m, x, y) { return P(m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]); },
};
function arcToPts(cx, cy, r, a0, sw, segs) {
  const n = segs || Math.max(8, Math.ceil(Math.abs(sw) / (Math.PI / 36))), out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + sw * i / n; out.push(P(cx + r * Math.cos(a), cy + r * Math.sin(a))); }
  return out;
}
function xform(e, m) {
  const det = m[0] * m[3] - m[1] * m[2], sx = hyp(m[0], m[1]), sy = hyp(m[2], m[3]);
  const sim = Math.abs(sx - sy) < 1e-9 * Math.max(sx, sy, 1) && Math.abs(m[0] * m[2] + m[1] * m[3]) < 1e-9 * sx * sy + 1e-12;
  const k = Math.sqrt(Math.abs(det)), ang = Math.atan2(m[1], m[0]);
  const o = Object.assign({}, e);
  const tp = (x, y) => M.ap(m, x, y);
  if (e.t === 'L') { const a = tp(e.x1, e.y1), b = tp(e.x2, e.y2); o.x1 = a.x; o.y1 = a.y; o.x2 = b.x; o.y2 = b.y; return o; }
  if (e.t === 'V') { const a = tp(e.x1, e.y1), b = tp(e.x2, e.y2); o.x1 = Math.min(a.x, b.x); o.y1 = Math.min(a.y, b.y); o.x2 = Math.max(a.x, b.x); o.y2 = Math.max(a.y, b.y); return o; }
  if ((e.t === 'C' || e.t === 'A') && !sim) {
    const pts = e.t === 'C' ? arcToPts(e.cx, e.cy, e.r, 0, TAU, 72) : arcToPts(e.cx, e.cy, e.r, e.a1, norm(e.a2 - e.a1) || TAU);
    if (e.t === 'C') pts.pop();
    return xform({ id: e.id, t: 'P', ly: e.ly, co: e.co, pts: pts.map(p => ({ x: p.x, y: p.y, b: 0 })), closed: e.t === 'C' }, m);
  }
  if (e.t === 'C') { const c = tp(e.cx, e.cy); o.cx = c.x; o.cy = c.y; o.r = e.r * k; return o; }
  if (e.t === 'A') {
    const c = tp(e.cx, e.cy); o.cx = c.x; o.cy = c.y; o.r = e.r * k;
    const p1 = tp(e.cx + Math.cos(e.a1), e.cy + Math.sin(e.a1)), p2 = tp(e.cx + Math.cos(e.a2), e.cy + Math.sin(e.a2));
    const b1 = Math.atan2(p1.y - c.y, p1.x - c.x), b2 = Math.atan2(p2.y - c.y, p2.x - c.x);
    if (det < 0) { o.a1 = norm(b2); o.a2 = norm(b1); } else { o.a1 = norm(b1); o.a2 = norm(b2); }
    return o;
  }
  if (e.t === 'P') {
    let src = e;
    if (!sim && e.pts.some(p => Math.abs(p.b || 0) > 1e-9)) src = flattenPoly(e);
    o.pts = src.pts.map(p => { const q = tp(p.x, p.y); return { x: q.x, y: q.y, b: det < 0 ? -(p.b || 0) : (p.b || 0) }; });
    return o;
  }
  if (e.t === 'T') {
    const q = tp(e.x, e.y); o.x = q.x; o.y = q.y; o.h = e.h * (sim ? k : sy);
    const dx = M.ap(m, Math.cos(e.rot || 0), Math.sin(e.rot || 0)), z = M.ap(m, 0, 0);
    let r = Math.atan2(dx.y - z.y, dx.x - z.x);
    if (det < 0) { // jaga teks tetap terbaca (MIRRTEXT=0)
      const c = Math.cos(r);
      if (c < -1e-6) { r += Math.PI; if ((e.ha || 0) !== 1) o.ha = (e.ha || 0) === 0 ? 2 : 0; }
      else { const va = e.va || 0; if (va === 3) o.va = 1; else if (va === 1 || va === 0) o.va = va === 0 ? 3 : 3; }
    }
    o.rot = norm(r); if (Math.abs(o.rot - TAU) < 1e-9) o.rot = 0;
    return o;
  }
  if (e.t === 'D') {
    const a = tp(e.x1, e.y1), b = tp(e.x2, e.y2), c = tp(e.x3, e.y3);
    Object.assign(o, { x1: a.x, y1: a.y, x2: b.x, y2: b.y, x3: c.x, y3: c.y, th: e.th * k, as: (e.as || e.th) * k });
    if (e.k !== 'A') {
      const u = dimDir(e), z = M.ap(m, 0, 0), q = M.ap(m, u.x, u.y);
      let r = norm(Math.atan2(q.y - z.y, q.x - z.x)); if (r >= Math.PI - 1e-9) r -= Math.PI;
      if (Math.abs(r) < 1e-9 || Math.abs(r - Math.PI) < 1e-9) { o.k = 'H'; delete o.rot; }
      else if (Math.abs(r - Math.PI / 2) < 1e-9) { o.k = 'V'; delete o.rot; }
      else { o.k = 'R'; o.rot = r; }
    }
    return o;
  }
  return o;
}
function flattenPoly(e) {
  const pts = [], pr = prims(e);
  pr.forEach((p, i) => {
    const seg = p.k === 0 ? [primAt(p, 0), primAt(p, 1)] : arcToPts(p.cx, p.cy, p.r, p.a0, p.sw);
    if (i > 0) seg.shift();
    for (const q of seg) pts.push({ x: q.x, y: q.y, b: 0 });
  });
  if (e.closed && pts.length > 1) pts.pop();
  return Object.assign({}, e, { pts });
}

/* ---------- panjang, luas ---------- */
function entLength(e) { return prims(e).reduce((s, p) => s + primLen(p), 0); }
function polyArea(e) {
  if (e.t === 'C') return Math.PI * e.r * e.r;
  if (e.t !== 'P' || !e.closed) return 0;
  let a = 0; const n = e.pts.length;
  for (let i = 0; i < n; i++) {
    const p = e.pts[i], q = e.pts[(i + 1) % n];
    a += p.x * q.y - q.x * p.y;
    const b = p.b || 0;
    if (Math.abs(b) > 1e-9) { const ar = bulgeArc(p, q, b), th = ar.sw; a += ar.r * ar.r * (th - Math.sin(th)); }
  }
  return Math.abs(a / 2);
}

/* ---------- sub-entitas (untuk trim) ---------- */
function subPoly(e, s0, s1) { // parameter global s = indeks segmen + u
  const pr = prims(e), N = pr.length, pts = [];
  const segPart = (i, u0, u1) => {
    const p = pr[i % N], a = primAt(p, u0);
    let b = 0; if (p.k === 1) b = Math.tan(p.sw * (u1 - u0) / 4);
    return { x: a.x, y: a.y, b };
  };
  let s = s0;
  while (s < s1 - 1e-12) {
    const i = Math.floor(s + 1e-12), segEnd = Math.min(i + 1, s1);
    pts.push(segPart(i, s - i, segEnd - i));
    s = segEnd;
  }
  const last = primAt(pr[Math.floor(s1 - 1e-12) % N], s1 - Math.floor(s1 - 1e-12));
  pts.push({ x: last.x, y: last.y, b: 0 });
  return { t: 'P', ly: e.ly, co: e.co, pts, closed: false };
}
function subEnt(e, s0, s1) {
  if (e.t === 'L') { const a = primAt(prims(e)[0], s0), b = primAt(prims(e)[0], s1); return { t: 'L', ly: e.ly, co: e.co, x1: a.x, y1: a.y, x2: b.x, y2: b.y }; }
  if (e.t === 'A' || e.t === 'C') {
    const p = prims(e)[0]; return { t: 'A', ly: e.ly, co: e.co, cx: p.cx, cy: p.cy, r: p.r, a1: norm(p.a0 + p.sw * s0), a2: norm(p.a0 + p.sw * s1) };
  }
  if (e.t === 'P') return subPoly(e, s0, s1);
  return null;
}
function globalParams(e, others) {
  const pr = prims(e), out = [];
  pr.forEach((p, i) => {
    for (const o of others) for (const q of o) for (const r of intPP(p, q, false, false)) out.push(i + r.ua);
  });
  return out;
}
function closestGlobal(e, pt) {
  const pr = prims(e); let best = 0, bd = Infinity;
  pr.forEach((p, i) => { const u = primParam(p, pt), d = dist(pt, primAt(p, u)); if (d < bd) { bd = d; best = i + u; } });
  return best;
}
/* trim: kembalikan array potongan baru, atau null bila tidak ada yang dipotong */
function trimEnt(e, pick, cutterPrims) {
  if (!'LACP'.includes(e.t)) return null;
  const N = prims(e).length;
  const cyc = e.t === 'C' || (e.t === 'P' && e.closed);
  let ps = globalParams(e, cutterPrims).filter(v => v > -1e-9 && v < N + 1e-9);
  if (cyc) ps = ps.map(v => (v % N + N) % N);
  ps.sort((a, b) => a - b);
  const uniq = []; for (const v of ps) if (!uniq.length || v - uniq[uniq.length - 1] > 1e-7) uniq.push(v);
  if (cyc && uniq.length > 1 && N - uniq[uniq.length - 1] + uniq[0] < 1e-7) uniq.pop();
  const sp = closestGlobal(e, pick);
  if (!cyc) {
    const inner = uniq.filter(v => v > 1e-7 && v < N - 1e-7);
    let lo = 0, hi = N;
    for (const v of inner) { if (v < sp) lo = v; else if (v > sp) { hi = v; break; } }
    if (lo === 0 && hi === N) return null;
    const out = [];
    if (lo > 1e-7) out.push(subEnt(e, 0, lo));
    if (hi < N - 1e-7) out.push(subEnt(e, hi, N));
    return out;
  }
  if (uniq.length < 2) return null;
  let lo = uniq[uniq.length - 1], hi = uniq[0];
  for (let i = 0; i < uniq.length; i++) { if (uniq[i] <= sp) lo = uniq[i]; if (uniq[i] > sp) { hi = uniq[i]; break; } }
  if (sp < uniq[0]) lo = uniq[uniq.length - 1];
  if (e.t === 'C') { const p = prims(e)[0]; return [{ t: 'A', ly: e.ly, co: e.co, cx: p.cx, cy: p.cy, r: p.r, a1: norm(TAU * hi), a2: norm(TAU * lo) }]; }
  // poligon tertutup: sisakan dari hi sampai lo (melingkar)
  const end = lo <= hi ? lo + N : lo;
  const doubled = Object.assign({}, e, { pts: e.pts.concat(e.pts), closed: false });
  doubled.pts = e.pts.concat(e.pts, [e.pts[0]]);
  return [subPoly(doubled, hi, end)];
}
/* extend: perpanjang ujung terdekat ke batas */
function extendEnt(e, pick, boundPrims) {
  const BIG = 1e8;
  if (e.t === 'L' || (e.t === 'P' && !e.closed && e.pts.length > 1)) {
    let a, b, atStart;
    if (e.t === 'L') { atStart = dist(pick, P(e.x1, e.y1)) < dist(pick, P(e.x2, e.y2)); a = atStart ? P(e.x2, e.y2) : P(e.x1, e.y1); b = atStart ? P(e.x1, e.y1) : P(e.x2, e.y2); }
    else {
      const n = e.pts.length; atStart = dist(pick, e.pts[0]) < dist(pick, e.pts[n - 1]);
      const segB = atStart ? e.pts[0].b : e.pts[n - 2].b; if (Math.abs(segB || 0) > 1e-9) return null;
      a = atStart ? e.pts[1] : e.pts[n - 2]; b = atStart ? e.pts[0] : e.pts[n - 1];
    }
    const L = dist(a, b); if (L < EPS) return null;
    const ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
    const ray = { k: 0, x1: b.x, y1: b.y, x2: b.x + ux * BIG, y2: b.y + uy * BIG };
    let best = null, bd = Infinity;
    for (const o of boundPrims) for (const q of o) for (const r of intPP(ray, q, false, false)) { const d = r.ua * BIG; if (d > 1e-6 && d < bd) { bd = d; best = r; } }
    if (!best) return null;
    const o = Object.assign({}, e);
    if (e.t === 'L') { if (atStart) { o.x1 = best.x; o.y1 = best.y; } else { o.x2 = best.x; o.y2 = best.y; } }
    else { o.pts = e.pts.map(p => Object.assign({}, p)); const i = atStart ? 0 : e.pts.length - 1; o.pts[i].x = best.x; o.pts[i].y = best.y; }
    return o;
  }
  if (e.t === 'A') {
    const full = { k: 1, cx: e.cx, cy: e.cy, r: e.r, a0: 0, sw: TAU };
    const pe = P(e.cx + e.r * Math.cos(e.a2), e.cy + e.r * Math.sin(e.a2)), ps = P(e.cx + e.r * Math.cos(e.a1), e.cy + e.r * Math.sin(e.a1));
    const atEnd = dist(pick, pe) < dist(pick, ps);
    let best = null, bd = Infinity; const span = norm(e.a2 - e.a1);
    for (const o of boundPrims) for (const q of o) for (const r of intPP(full, q, false, false)) {
      const a = Math.atan2(r.y - e.cy, r.x - e.cx);
      const d = atEnd ? norm(a - e.a2) : norm(e.a1 - a);
      if (d > 1e-7 && d < TAU - span - 1e-7 && d < bd) { bd = d; best = a; }
    }
    if (best == null) return null;
    const o = Object.assign({}, e); if (atEnd) o.a2 = norm(best); else o.a1 = norm(best); return o;
  }
  return null;
}

/* ---------- offset ---------- */
function offsetEnt(e, d, side) {
  if (e.t === 'L') {
    const L = hyp(e.x2 - e.x1, e.y2 - e.y1); if (L < EPS) return null;
    const nx = -(e.y2 - e.y1) / L, ny = (e.x2 - e.x1) / L;
    const s = ((side.x - e.x1) * nx + (side.y - e.y1) * ny) >= 0 ? 1 : -1;
    return Object.assign({}, e, { id: undefined, x1: e.x1 + nx * d * s, y1: e.y1 + ny * d * s, x2: e.x2 + nx * d * s, y2: e.y2 + ny * d * s });
  }
  if (e.t === 'C' || e.t === 'A') {
    const out = hyp(side.x - e.cx, side.y - e.cy) > e.r, r = e.r + (out ? d : -d);
    if (r <= EPS) return null; return Object.assign({}, e, { id: undefined, r });
  }
  if (e.t === 'P') {
    const pr = prims(e); if (!pr.length) return null;
    let bi = 0, bu = 0, bd = Infinity;
    pr.forEach((p, i) => { const u = primParam(p, side), q = primAt(p, u), dd = dist(q, side); if (dd < bd) { bd = dd; bi = i; bu = u; } });
    const t = primTangent(pr[bi], bu), q = primAt(pr[bi], bu);
    const s = ((side.x - q.x) * -t.y + (side.y - q.y) * t.x) >= 0 ? 1 : -1, dd = d * s; // + = kiri
    const segs = pr.map(p => {
      if (p.k === 0) { const L = primLen(p) || 1, nx = -(p.y2 - p.y1) / L, ny = (p.x2 - p.x1) / L; return { k: 0, x1: p.x1 + nx * dd, y1: p.y1 + ny * dd, x2: p.x2 + nx * dd, y2: p.y2 + ny * dd }; }
      const r = p.r - Math.sign(p.sw) * dd; return Object.assign({}, p, { r: Math.max(r, 1e-6) });
    });
    const n = segs.length, pts = [];
    const start = i => primAt(segs[i], 0), end = i => primAt(segs[i], 1);
    for (let i = 0; i < n; i++) {
      let v;
      if (i === 0 && !e.closed) v = start(0);
      else {
        const pi = (i - 1 + n) % n, a = segs[pi], b = segs[i];
        if (a.k === 0 && b.k === 0) { const r = intLL(a, b, true, true); v = r.length ? P(r[0].x, r[0].y) : start(i); }
        else v = start(i);
      }
      pts.push({ x: v.x, y: v.y, b: e.pts[i].b || 0 });
    }
    if (!e.closed) { const v = end(n - 1); pts.push({ x: v.x, y: v.y, b: 0 }); }
    return Object.assign({}, e, { id: undefined, pts });
  }
  return null;
}

/* ---------- fillet dua garis ---------- */
function filletLines(l1, p1, l2, p2, r) {
  const a = { k: 0, x1: l1.x1, y1: l1.y1, x2: l1.x2, y2: l1.y2 }, b = { k: 0, x1: l2.x1, y1: l2.y1, x2: l2.x2, y2: l2.y2 };
  const it = intLL(a, b, true, true); if (!it.length) return null;
  const X = P(it[0].x, it[0].y);
  // ujung yang dipertahankan: sisi tempat titik pilih berada
  const keepFar = (l, pk) => { const A = P(l.x1, l.y1), B = P(l.x2, l.y2); const ua = (pk.x - X.x) * (A.x - X.x) + (pk.y - X.y) * (A.y - X.y), ub = (pk.x - X.x) * (B.x - X.x) + (pk.y - X.y) * (B.y - X.y); return ua >= ub ? A : B; };
  const f1 = keepFar(l1, p1), f2 = keepFar(l2, p2);
  if (r <= 0) return { l1: Object.assign({}, l1, { x1: f1.x, y1: f1.y, x2: X.x, y2: X.y }), l2: Object.assign({}, l2, { x1: f2.x, y1: f2.y, x2: X.x, y2: X.y }), arc: null };
  const u1 = P(f1.x - X.x, f1.y - X.y), u2 = P(f2.x - X.x, f2.y - X.y), L1 = hyp(u1.x, u1.y), L2 = hyp(u2.x, u2.y);
  u1.x /= L1; u1.y /= L1; u2.x /= L2; u2.y /= L2;
  const th = Math.acos(Math.max(-1, Math.min(1, u1.x * u2.x + u1.y * u2.y))); if (th < 1e-6 || th > Math.PI - 1e-6) return null;
  const t = r / Math.tan(th / 2); if (t > L1 || t > L2) return null;
  const T1 = P(X.x + u1.x * t, X.y + u1.y * t), T2 = P(X.x + u2.x * t, X.y + u2.y * t);
  const bis = P(u1.x + u2.x, u1.y + u2.y), bl = hyp(bis.x, bis.y), cd = r / Math.sin(th / 2);
  const C = P(X.x + bis.x / bl * cd, X.y + bis.y / bl * cd);
  let a1 = Math.atan2(T1.y - C.y, T1.x - C.x), a2 = Math.atan2(T2.y - C.y, T2.x - C.x);
  if (norm(a2 - a1) > Math.PI) [a1, a2] = [a2, a1];
  return { l1: Object.assign({}, l1, { x1: f1.x, y1: f1.y, x2: T1.x, y2: T1.y }), l2: Object.assign({}, l2, { x1: f2.x, y1: f2.y, x2: T2.x, y2: T2.y }), arc: { t: 'A', ly: l1.ly, co: l1.co, cx: C.x, cy: C.y, r, a1: norm(a1), a2: norm(a2) } };
}

/* ---------- explode ---------- */
function explodeEnt(e) {
  if (e.t === 'P') return prims(e).map(p => p.k === 0 ? { t: 'L', ly: e.ly, co: e.co, x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2 } : arcPrimToEnt(p, e));
  if (e.t === 'D') {
    const g = dimGeom(e), out = g.lines.map(l => ({ t: 'L', ly: e.ly, co: e.co, x1: l[0], y1: l[1], x2: l[2], y2: l[3] }));
    for (const a of g.arrows) out.push({ t: 'P', ly: e.ly, co: e.co, closed: true, pts: arrowPts(a).map(p => ({ x: p.x, y: p.y, b: 0 })) });
    out.push(Object.assign({ ly: e.ly, co: e.co }, g.text)); return out;
  }
  if (e.t === 'T' && String(e.s).includes('\n')) {
    const lines = String(e.s).split('\n'), c = Math.cos(e.rot || 0), s = Math.sin(e.rot || 0);
    return lines.map((l, i) => Object.assign({}, e, { id: undefined, s: l, x: e.x + s * i * e.h * 1.66, y: e.y - c * i * e.h * 1.66 }));
  }
  return null;
}
function arcPrimToEnt(p, e) {
  let a1 = p.a0, a2 = p.a0 + p.sw; if (p.sw < 0) [a1, a2] = [a2, a1];
  return { t: 'A', ly: e.ly, co: e.co, cx: p.cx, cy: p.cy, r: p.r, a1: norm(a1), a2: norm(a2) };
}

/* ---------- titik snap per entitas ---------- */
function snapPoints(e) {
  const out = [], add = (x, y, k) => out.push({ x, y, k });
  if (e.t === 'L') { add(e.x1, e.y1, 'end'); add(e.x2, e.y2, 'end'); add((e.x1 + e.x2) / 2, (e.y1 + e.y2) / 2, 'mid'); }
  else if (e.t === 'C') { add(e.cx, e.cy, 'cen'); for (let q = 0; q < 4; q++) add(e.cx + e.r * Math.cos(q * Math.PI / 2), e.cy + e.r * Math.sin(q * Math.PI / 2), 'qua'); }
  else if (e.t === 'A') {
    const p = prims(e)[0]; add(e.cx, e.cy, 'cen');
    const a = primAt(p, 0), b = primAt(p, 1), m = primAt(p, .5); add(a.x, a.y, 'end'); add(b.x, b.y, 'end'); add(m.x, m.y, 'mid');
    for (let q = 0; q < 4; q++) if (angInSweep(q * Math.PI / 2, p.a0, p.sw, 0) >= 0) add(e.cx + e.r * Math.cos(q * Math.PI / 2), e.cy + e.r * Math.sin(q * Math.PI / 2), 'qua');
  } else if (e.t === 'P') {
    for (const v of e.pts) add(v.x, v.y, 'end');
    for (const p of prims(e)) { const m = primAt(p, .5); add(m.x, m.y, 'mid'); if (p.k === 1) add(p.cx, p.cy, 'cen'); }
  } else if (e.t === 'T') add(e.x, e.y, 'ins');
  else if (e.t === 'V') { add(e.x1, e.y1, 'end'); add(e.x2, e.y1, 'end'); add(e.x2, e.y2, 'end'); add(e.x1, e.y2, 'end'); }
  else if (e.t === 'D') { add(e.x1, e.y1, 'end'); add(e.x2, e.y2, 'end'); const g = dimGeom(e); add(g.d1.x, g.d1.y, 'end'); add(g.d2.x, g.d2.y, 'end'); }
  return out;
}
function hitDist(e, q) {
  if (e.t === 'T') { const c = textCorners(e); return pointInQuad(q, c) ? 0 : Math.min(...[0, 1, 2, 3].map(i => segDist(q, c[i], c[(i + 1) % 4]))); }
  if (e.t === 'D') {
    const g = dimGeom(e); let d = Infinity;
    for (const l of g.lines) d = Math.min(d, segDist(q, P(l[0], l[1]), P(l[2], l[3])));
    const c = textCorners(g.text); if (pointInQuad(q, c)) d = 0;
    return d;
  }
  let d = Infinity; for (const p of prims(e)) d = Math.min(d, primDist(p, q)); return d;
}
function segDist(q, a, b) { return primDist({ k: 0, x1: a.x, y1: a.y, x2: b.x, y2: b.y }, q); }
function pointInQuad(q, c) {
  let s = 0; for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], cr = (b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x); if (cr !== 0) { if (s === 0) s = Math.sign(cr); else if (Math.sign(cr) !== s) return false; } } return true;
}
/* seleksi jendela/crossing */
function boxInside(b, w) { return b[0] >= w[0] && b[1] >= w[1] && b[2] <= w[2] && b[3] <= w[3]; }
function boxOverlap(b, w) { return b[0] <= w[2] && b[2] >= w[0] && b[1] <= w[3] && b[3] >= w[1]; }
function crosses(e, w) {
  const b = bbox(e); if (!boxOverlap(b, w)) return false;
  if (boxInside(b, w)) return true;
  if (e.t === 'T' || e.t === 'D') return true;
  const edges = [[w[0], w[1], w[2], w[1]], [w[2], w[1], w[2], w[3]], [w[2], w[3], w[0], w[3]], [w[0], w[3], w[0], w[1]]].map(a => ({ k: 0, x1: a[0], y1: a[1], x2: a[2], y2: a[3] }));
  for (const p of prims(e)) {
    const s = primAt(p, 0); if (s.x >= w[0] && s.x <= w[2] && s.y >= w[1] && s.y <= w[3]) return true;
    for (const ed of edges) if (intPP(p, ed, false, false).length) return true;
  }
  return false;
}

/* ---------- indeks spasial (grid) ---------- */
class Grid {
  constructor(ents) {
    this.big = []; this.cells = new Map(); this.boxes = new Map();
    const all = newBox(); const list = [];
    for (const e of ents) { const b = bbox(e); if (!isFinite(b[0])) continue; this.boxes.set(e.id, b); list.push(e); ext(all, b[0], b[1]); ext(all, b[2], b[3]); }
    const span = Math.max(all[2] - all[0], all[3] - all[1], 1);
    this.cs = span / Math.max(16, Math.min(512, Math.sqrt(list.length) * 2));
    for (const e of list) {
      const b = this.boxes.get(e.id), x0 = Math.floor(b[0] / this.cs), x1 = Math.floor(b[2] / this.cs), y0 = Math.floor(b[1] / this.cs), y1 = Math.floor(b[3] / this.cs);
      if ((x1 - x0 + 1) * (y1 - y0 + 1) > 64) { this.big.push(e); continue; }
      for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const k = i + ',' + j; let c = this.cells.get(k); if (!c) this.cells.set(k, c = []); c.push(e); }
    }
    this.ext = all;
  }
  query(b) {
    const out = new Set(this.big.filter(e => boxOverlap(this.boxes.get(e.id), b)));
    const x0 = Math.floor(b[0] / this.cs), x1 = Math.floor(b[2] / this.cs), y0 = Math.floor(b[1] / this.cs), y1 = Math.floor(b[3] / this.cs);
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > 40000) { for (const c of this.cells.values()) for (const e of c) if (boxOverlap(this.boxes.get(e.id), b)) out.add(e); return [...out]; }
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const c = this.cells.get(i + ',' + j); if (c) for (const e of c) if (boxOverlap(this.boxes.get(e.id), b)) out.add(e); }
    return [...out];
  }
}

/* ---------- format DXF: tulis (R12 / AC1009, 1 unit = 1 mm) ---------- */
function fnum(v) { if (!isFinite(v)) v = 0; let s = (Math.abs(v) < 1e-10 ? 0 : v).toFixed(6); s = s.replace(/0+$/, '').replace(/\.$/, '.0'); return s === '-0.0' ? '0.0' : s; }
function encText(s) {
  return String(s).replace(/[^\x20-\x7e]/g, ch => { if (ch === 'Ø' || ch === 'ø' || ch === '⌀') return '%%c'; if (ch === '°') return '%%d'; if (ch === '±') return '%%p'; return '\\U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'); });
}
function safeName(s) { return String(s).replace(/[<>\/\\":;?*|=`]/g, '-').slice(0, 250) || '0'; }
const PAPERS = { A4: [297, 210], A3: [420, 297], A2: [594, 420], A1: [841, 594], A0: [1189, 841] };
function paperSize(L) { let [w, h] = PAPERS[(L && L.paper) || 'A3'] || PAPERS.A3; if (L && L.portrait) [w, h] = [h, w]; return [w, h]; }
function toDXF(doc, opt) {
  opt = opt || {};
  const LO = opt.layout ? doc.layoutOf(opt.layout) : null;
  const out = []; const g = (c, v) => { out.push(String(c).padStart(3, ' ')); out.push(String(v)); };
  const pt = (c, x, y) => { g(c, fnum(x)); g(c + 10, fnum(y)); g(c + 20, '0.0'); };
  const allEnts = [...doc.ents.values()], ents = allEnts.filter(e => !e.sp), pents = LO ? allEnts.filter(e => e.sp === LO.name) : [];
  const all = newBox(); for (const e of ents) { const b = bbox(e); if (isFinite(b[0])) { ext(all, b[0], b[1]); ext(all, b[2], b[3]); } }
  if (!isFinite(all[0])) { all[0] = all[1] = 0; all[2] = 420; all[3] = 297; }
  const st = doc.settings || {};
  const hv = (n, c, v) => { g(9, n); g(c, v); };
  g(0, 'SECTION'); g(2, 'HEADER');
  hv('$ACADVER', 1, 'AC1009'); hv('$DWGCODEPAGE', 3, 'ANSI_1252');
  g(9, '$INSBASE'); pt(10, 0, 0); g(9, '$EXTMIN'); pt(10, all[0], all[1]); g(9, '$EXTMAX'); pt(10, all[2], all[3]);
  g(9, '$LIMMIN'); g(10, fnum(all[0])); g(20, fnum(all[1])); g(9, '$LIMMAX'); g(10, fnum(all[2])); g(20, fnum(all[3]));
  if (LO) { const [pw, ph] = paperSize(LO); g(9, '$PLIMMIN'); g(10, '0.0'); g(20, '0.0'); g(9, '$PLIMMAX'); g(10, fnum(pw)); g(20, fnum(ph)); g(9, '$PEXTMIN'); pt(10, 0, 0); g(9, '$PEXTMAX'); pt(10, pw, ph); g(9, '$PINSBASE'); pt(10, 0, 0); }
  hv('$LUNITS', 70, 2); hv('$LUPREC', 70, 2); hv('$AUNITS', 70, 0); hv('$AUPREC', 70, 2);
  hv('$TEXTSIZE', 40, fnum(st.textH || 2.5)); hv('$TEXTSTYLE', 7, 'STANDARD'); hv('$CLAYER', 8, safeName(doc.cur || '0'));
  hv('$DIMSCALE', 40, fnum(st.scale || 1)); hv('$DIMASZ', 40, '2.5'); hv('$DIMEXO', 40, '0.625'); hv('$DIMEXE', 40, '1.25'); hv('$DIMTXT', 40, '2.5'); hv('$DIMGAP', 40, '0.625');
  hv('$DIMTAD', 70, 1); hv('$DIMTIH', 70, 0); hv('$DIMTOH', 70, 0); hv('$DIMDEC', 70, 0); hv('$DIMSTYLE', 2, 'STANDARD');
  hv('$LTSCALE', 40, fnum(st.scale || 1)); hv('$TILEMODE', 70, 1);
  g(0, 'ENDSEC');
  // tabel
  g(0, 'SECTION'); g(2, 'TABLES');
  const cx = (all[0] + all[2]) / 2, cy = (all[1] + all[3]) / 2, hh = Math.max(all[3] - all[1], (all[2] - all[0]) / 1.5, 1) * 1.1;
  g(0, 'TABLE'); g(2, 'VPORT'); g(70, 1);
  g(0, 'VPORT'); g(2, '*ACTIVE'); g(70, 0); g(10, '0.0'); g(20, '0.0'); g(11, '1.0'); g(21, '1.0'); g(12, fnum(cx)); g(22, fnum(cy));
  g(13, '0.0'); g(23, '0.0'); g(14, '10.0'); g(24, '10.0'); g(15, '10.0'); g(25, '10.0'); g(16, '0.0'); g(26, '0.0'); g(36, '1.0');
  g(17, '0.0'); g(27, '0.0'); g(37, '0.0'); g(40, fnum(hh)); g(41, '1.5'); g(42, '50.0'); g(43, '0.0'); g(44, '0.0'); g(50, '0.0'); g(51, '0.0');
  g(71, 0); g(72, 1000); g(73, 1); g(74, 3); g(75, 0); g(76, 0); g(77, 0); g(78, 0);
  g(0, 'ENDTAB');
  g(0, 'TABLE'); g(2, 'LTYPE'); g(70, 1); g(0, 'LTYPE'); g(2, 'CONTINUOUS'); g(70, 0); g(3, 'Solid line'); g(72, 65); g(73, 0); g(40, '0.0'); g(0, 'ENDTAB');
  const layers = doc.layers.slice(); if (!layers.find(l => l.name === '0')) layers.unshift({ name: '0', color: 7, on: true });
  g(0, 'TABLE'); g(2, 'LAYER'); g(70, layers.length);
  for (const l of layers) { g(0, 'LAYER'); g(2, safeName(l.name)); g(70, l.lock ? 4 : 0); g(62, (l.on === false ? -1 : 1) * (l.color || 7)); g(6, 'CONTINUOUS'); }
  g(0, 'ENDTAB');
  g(0, 'TABLE'); g(2, 'STYLE'); g(70, 1); g(0, 'STYLE'); g(2, 'STANDARD'); g(70, 0); g(40, '0.0'); g(41, '1.0'); g(50, '0.0'); g(71, 0); g(42, '2.5'); g(3, 'txt'); g(4, ''); g(0, 'ENDTAB');
  g(0, 'TABLE'); g(2, 'VIEW'); g(70, 0); g(0, 'ENDTAB');
  g(0, 'TABLE'); g(2, 'UCS'); g(70, 0); g(0, 'ENDTAB');
  g(0, 'TABLE'); g(2, 'APPID'); g(70, 1); g(0, 'APPID'); g(2, 'ACAD'); g(70, 0); g(0, 'ENDTAB');
  g(0, 'TABLE'); g(2, 'DIMSTYLE'); g(70, 1);
  g(0, 'DIMSTYLE'); g(2, 'STANDARD'); g(70, 0); g(3, ''); g(4, ''); g(5, ''); g(6, ''); g(7, '');
  g(40, fnum(st.scale || 1)); g(41, '2.5'); g(42, '0.625'); g(43, '3.75'); g(44, '1.25'); g(45, '0.0'); g(46, '0.0'); g(47, '0.0'); g(48, '0.0');
  g(140, '2.5'); g(141, '2.5'); g(142, '0.0'); g(143, '0.03937007874'); g(144, '1.0'); g(145, '0.0'); g(146, '1.0'); g(147, '0.625');
  g(71, 0); g(72, 0); g(73, 0); g(74, 0); g(75, 0); g(76, 0); g(77, 1); g(78, 8); g(170, 0); g(171, 2); g(172, 0); g(173, 0); g(174, 0); g(175, 0); g(176, 0); g(177, 0); g(178, 0);
  g(0, 'ENDTAB');
  g(0, 'ENDSEC');
  // blok untuk dimensi
  const writeEnt = (e, lyr, col, ps) => {
    const ly = safeName(lyr), co = col;
    const head = t => { g(0, t); if (ps) g(67, 1); g(8, ly); if (co != null && co !== 256) g(62, co); };
    if (e.t === 'L') { head('LINE'); pt(10, e.x1, e.y1); pt(11, e.x2, e.y2); }
    else if (e.t === 'C') { head('CIRCLE'); pt(10, e.cx, e.cy); g(40, fnum(e.r)); }
    else if (e.t === 'A') { head('ARC'); pt(10, e.cx, e.cy); g(40, fnum(e.r)); g(50, fnum(e.a1 * 180 / Math.PI)); g(51, fnum(e.a2 * 180 / Math.PI)); }
    else if (e.t === 'P') {
      head('POLYLINE'); g(66, 1); pt(10, 0, 0); g(70, e.closed ? 1 : 0);
      for (const v of e.pts) { g(0, 'VERTEX'); if (ps) g(67, 1); g(8, ly); pt(10, v.x, v.y); if (Math.abs(v.b || 0) > 1e-12) g(42, fnum(v.b)); }
      g(0, 'SEQEND'); if (ps) g(67, 1); g(8, ly);
    } else if (e.t === 'T') {
      const lines = String(e.s).split('\n'), c = Math.cos(e.rot || 0), s = Math.sin(e.rot || 0);
      lines.forEach((l, i) => {
        const x = e.x + s * i * e.h * 1.66, y = e.y - c * i * e.h * 1.66;
        head('TEXT'); pt(10, x, y); g(40, fnum(e.h)); g(1, encText(l)); if (e.rot) g(50, fnum(e.rot * 180 / Math.PI));
        g(7, 'STANDARD');
        if ((e.ha || 0) || (e.va || 0)) { g(72, e.ha || 0); pt(11, x, y); g(73, e.va || 0); }
      });
    } else if (e.t === 'SOLID') {
      head('SOLID'); pt(10, e.p[0].x, e.p[0].y); pt(11, e.p[1].x, e.p[1].y); pt(12, e.p[2].x, e.p[2].y); pt(13, e.p[2].x, e.p[2].y);
    }
  };
  const dims = ents.concat(pents).filter(e => e.t === 'D');
  g(0, 'SECTION'); g(2, 'BLOCKS');
  for (const nm of ['$MODEL_SPACE', '$PAPER_SPACE']) { g(0, 'BLOCK'); g(8, '0'); g(2, nm); g(70, 0); pt(10, 0, 0); g(3, nm); g(1, ''); g(0, 'ENDBLK'); g(8, '0'); }
  dims.forEach((e, i) => {
    const nm = '*D' + (i + 1);
    g(0, 'BLOCK'); g(8, '0'); g(2, nm); g(70, 1); pt(10, 0, 0); g(3, nm); g(1, '');
    const gm = dimGeom(e);
    for (const l of gm.lines) writeEnt({ t: 'L', x1: l[0], y1: l[1], x2: l[2], y2: l[3] }, '0', 0);
    for (const a of gm.arrows) writeEnt({ t: 'SOLID', p: arrowPts(a) }, '0', 0);
    writeEnt(gm.text, '0', 0);
    g(0, 'ENDBLK'); g(8, '0');
  });
  g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'ENTITIES');
  let di = 0;
  const writeVP = (e, id, status) => {
    const w = e.x2 - e.x1, h = e.y2 - e.y1;
    g(0, 'VIEWPORT'); g(67, 1); g(8, safeName(e.ly || '0')); pt(10, (e.x1 + e.x2) / 2, (e.y1 + e.y2) / 2); g(40, fnum(w)); g(41, fnum(h)); g(68, status); g(69, id);
    g(1001, 'ACAD'); g(1000, 'MVIEW'); g(1002, '{'); g(1070, 16); g(1010, '0.0'); g(1020, '0.0'); g(1030, '0.0'); g(1010, '0.0'); g(1020, '0.0'); g(1030, '1.0');
    g(1040, '0.0'); g(1040, fnum(e.vh != null ? e.vh : h * (e.n || 1))); g(1040, fnum(e.cx || 0)); g(1040, fnum(e.cy || 0)); g(1040, '50.0'); g(1040, '0.0'); g(1040, '0.0');
    g(1070, 0); g(1070, 100); g(1070, 0); g(1070, 0); g(1070, 0); g(1070, 0); g(1070, 0); g(1070, 0);
    g(1040, '0.0'); g(1040, '0.0'); g(1040, '0.0'); g(1040, '10.0'); g(1040, '10.0'); g(1040, '10.0'); g(1040, '10.0'); g(1070, 0); g(1002, '{'); g(1002, '}'); g(1002, '}');
  };
  const list = ents.map(e => [e, false]).concat(pents.map(e => [e, true]));
  if (LO) { const [pw, ph] = paperSize(LO); writeVP({ x1: -pw * .05, y1: -ph * .05, x2: pw * 1.05, y2: ph * 1.05, ly: '0', cx: pw / 2, cy: ph / 2, vh: ph * 1.1 }, 1, 1); }
  let vpId = 2;
  for (const [e, ps] of list) {
    if (e.t === 'V') { if (ps) writeVP(e, vpId, vpId++); continue; }
    if (e.t !== 'D') { writeEnt(e, e.ly, e.co, ps); continue; }
    di++; const gm = dimGeom(e);
    g(0, 'DIMENSION'); if (ps) g(67, 1); g(8, safeName(e.ly)); if (e.co != null && e.co !== 256) g(62, e.co);
    g(2, '*D' + di); g(3, 'STANDARD'); pt(10, gm.d2.x, gm.d2.y); pt(11, gm.text.x, gm.text.y);
    g(70, (e.k === 'A' ? 1 : 0) | 32); g(1, e.txt ? encText(e.txt) : '');
    pt(13, e.x1, e.y1); pt(14, e.x2, e.y2);
    if (e.k !== 'A') { const u = dimDir(e); g(50, fnum(Math.atan2(u.y, u.x) * 180 / Math.PI)); }
  }
  g(0, 'ENDSEC'); g(0, 'EOF');
  return out.join('\r\n') + '\r\n';
}

/* ---------- masukan penulis DWG (cadwg.wasm, LibreDWG): teks per baris, kolom TAB ---------- */
function toCADWG(doc) {
  const out = [], f = v => (Math.abs(v) < 1e-9 ? 0 : +(+v).toFixed(6)).toString();
  const esc = s => String(s).replace(/[\t\r]/g, ' ').replace(/\\/g, '\\\\').replace(/\n/g, '\\n');
  const row = (...a) => out.push(a.join('\t'));
  const st = doc.settings || {};
  const layers = doc.layers.slice(); if (!layers.find(l => l.name === '0')) layers.unshift({ name: '0', color: 7, on: true });
  const seen = new Set();
  for (const l of layers) { const n = safeName(l.name); if (seen.has(n.toUpperCase())) continue; seen.add(n.toUpperCase()); row('Y', esc(n), l.color || 7, l.on === false ? 0 : 1, l.lock ? 1 : 0); }
  row('CL', esc(safeName(doc.cur || '0'))); row('H', f(st.textH || 2.5), f(st.scale || 1));
  const col = c => (c == null ? 256 : c);
  const put = (e, ly, co) => {
    ly = esc(safeName(ly || '0')); co = col(co);
    if (e.t === 'L') row('L', ly, co, f(e.x1), f(e.y1), f(e.x2), f(e.y2));
    else if (e.t === 'C') row('C', ly, co, f(e.cx), f(e.cy), f(e.r));
    else if (e.t === 'A') row('A', ly, co, f(e.cx), f(e.cy), f(e.r), f(e.a1), f(e.a2));
    else if (e.t === 'P') { if (e.pts.length < 2) return; const a = ['P', ly, co, e.closed ? 1 : 0, e.pts.length]; for (const v of e.pts) a.push(f(v.x), f(v.y), f(v.b || 0)); row(...a); }
    else if (e.t === 'T') {
      const lines = String(e.s).split('\n'), c = Math.cos(e.rot || 0), s = Math.sin(e.rot || 0);
      lines.forEach((t, i) => row('T', ly, co, f(e.x + s * i * e.h * 1.66), f(e.y - c * i * e.h * 1.66), f(e.h), f(e.rot || 0), e.ha || 0, e.va || 0, esc(encText(t))));
    } else if (e.t === 'SOLID') row('S', ly, co, f(e.p[0].x), f(e.p[0].y), f(e.p[1].x), f(e.p[1].y), f(e.p[2].x), f(e.p[2].y));
  };
  const ents = [...doc.ents.values()].filter(e => !e.sp);
  let di = 0;
  for (const e of ents) {
    if (e.t === 'V') continue;
    if (e.t !== 'D') { put(e, e.ly, e.co); continue; }
    const nm = '*D' + (++di), gm = dimGeom(e);
    row('B', nm);
    for (const l of gm.lines) put({ t: 'L', x1: l[0], y1: l[1], x2: l[2], y2: l[3] }, '0', 0);
    for (const a of gm.arrows) put({ t: 'SOLID', p: arrowPts(a) }, '0', 0);
    put(gm.text, '0', 0);
    row('E');
    const u = dimDir(e);
    row('D', esc(safeName(e.ly)), col(e.co), e.k === 'A' ? 'A' : 'L', nm, f(e.x1), f(e.y1), f(e.x2), f(e.y2), f(gm.d2.x), f(gm.d2.y), f(gm.text.x), f(gm.text.y),
      f(e.k === 'A' ? 0 : Math.atan2(u.y, u.x)), esc(e.txt ? encText(e.txt) : ''), f(dimValue(e)));
  }
  return out.join('\n') + '\n';
}

/* ---------- format DXF: baca ---------- */
function decText(s) {
  return String(s).replace(/%%[cC]/g, 'Ø').replace(/%%[dD]/g, '°').replace(/%%[pP]/g, '±').replace(/%%[uUoOkK]/g, '').replace(/%%%/g, '%')
    .replace(/\\U\+([0-9A-Fa-f]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
}
function mtextPlain(s) {
  s = String(s);
  s = s.replace(/\\P/g, '\n').replace(/\\~/g, ' ');
  s = s.replace(/\\[ACFHQTWfhcpqtwa][^;\\{}]*;/g, '');
  s = s.replace(/\\S([^;]*?)[\^#\/]([^;]*);/g, '$1/$2');
  s = s.replace(/\\[LlOoKkNX]/g, '');
  s = s.replace(/\\([{}\\])/g, '\u0000$1').replace(/[{}]/g, '').replace(/\u0000/g, '');
  return decText(s);
}
function parseDXF(text) {
  const L = text.split(/\r\n|\r|\n/);
  const pairs = []; for (let i = 0; i + 1 < L.length; i += 2) { const c = parseInt(L[i], 10); if (isNaN(c)) { i--; continue; } pairs.push([c, L[i + 1]]); }
  let i = 0; const header = {}, layers = [], blocks = new Map(), ents = [];
  const readEntity = () => { const e = { type: pairs[i][1].trim(), g: [] }; i++; while (i < pairs.length && pairs[i][0] !== 0) { e.g.push(pairs[i]); i++; } return e; };
  const readList = (stop) => {
    const list = [];
    while (i < pairs.length && !(pairs[i][0] === 0 && stop.includes(pairs[i][1].trim()))) {
      if (pairs[i][0] !== 0) { i++; continue; }
      const e = readEntity();
      if (e.type === 'POLYLINE') { e.verts = []; while (i < pairs.length && pairs[i][1].trim() === 'VERTEX') e.verts.push(readEntity()); if (i < pairs.length && pairs[i][1].trim() === 'SEQEND') readEntity(); }
      else if (e.type === 'INSERT' && gv(e, 66, 0) == 1) { e.attribs = []; while (i < pairs.length && pairs[i][1].trim() === 'ATTRIB') e.attribs.push(readEntity()); if (i < pairs.length && pairs[i][1].trim() === 'SEQEND') readEntity(); }
      list.push(e);
    }
    return list;
  };
  while (i < pairs.length) {
    if (pairs[i][0] === 0 && pairs[i][1].trim() === 'SECTION') {
      i++; const name = pairs[i] && pairs[i][1].trim(); i++;
      if (name === 'HEADER') { let v = null; while (i < pairs.length && !(pairs[i][0] === 0 && pairs[i][1].trim() === 'ENDSEC')) { if (pairs[i][0] === 9) { v = pairs[i][1].trim(); header[v] = []; } else if (v) header[v].push(pairs[i]); i++; } }
      else if (name === 'TABLES') {
        while (i < pairs.length && !(pairs[i][0] === 0 && pairs[i][1].trim() === 'ENDSEC')) {
          if (pairs[i][0] === 0 && pairs[i][1].trim() === 'LAYER') { const e = readEntity(); layers.push({ name: gs(e, 2, '0'), color: Math.abs(+gv(e, 62, 7)) || 7, on: +gv(e, 62, 7) >= 0 && !(gv(e, 70, 0) & 1), lock: !!(gv(e, 70, 0) & 4) }); }
          else i++;
        }
      } else if (name === 'BLOCKS') {
        while (i < pairs.length && !(pairs[i][0] === 0 && pairs[i][1].trim() === 'ENDSEC')) {
          if (pairs[i][0] === 0 && pairs[i][1].trim() === 'BLOCK') { const b = readEntity(); const list = readList(['ENDBLK', 'ENDSEC']); if (i < pairs.length && pairs[i][1].trim() === 'ENDBLK') readEntity(); blocks.set(gs(b, 2, '').toUpperCase(), { x: +gv(b, 10, 0), y: +gv(b, 20, 0), list }); }
          else i++;
        }
      } else if (name === 'ENTITIES') { ents.push(...readList(['ENDSEC'])); }
      else { while (i < pairs.length && !(pairs[i][0] === 0 && pairs[i][1].trim() === 'ENDSEC')) i++; }
    }
    i++;
  }
  // satuan
  const iu = header.$INSUNITS ? +header.$INSUNITS[0][1] : 0;
  const unitScale = { 1: 25.4, 2: 304.8, 4: 1, 5: 10, 6: 1000, 0: 1 }[iu] || 1;
  const dimscale = header.$DIMSCALE ? +header.$DIMSCALE[0][1] || 1 : 1, dimtxt = header.$DIMTXT ? +header.$DIMTXT[0][1] || 2.5 : 2.5;
  const out = []; let warn = new Set(), count = { skip: 0 };
  const base = unitScale === 1 ? [1, 0, 0, 1, 0, 0] : M.sc(unitScale);
  const conv = (raw, m, lyr, col, depth, ps) => {
    ps = ps || gv(raw, 67, 0) == 1; // paper space -> layout
    const tag = o => { if (ps) o.sp = '*PS'; return o; };
    let ly = gs(raw, 8, '0'), co = +gv(raw, 62, 256);
    if (lyr != null && ly === '0') ly = lyr;
    if (co === 0 && col != null) co = col;
    if (co === 0) co = 7;
    const ezn = +gv(raw, 230, 1); let mm = m;
    if (ezn < 0 && 'ARC CIRCLE LWPOLYLINE TEXT INSERT SOLID'.includes(raw.type)) mm = M.mul(m, [-1, 0, 0, 1, 0, 0]);
    const push = e => { e.ly = ly; e.co = co; out.push(tag(xform(e, mm))); };
    const x = c => +gv(raw, c, 0);
    switch (raw.type) {
      case 'LINE': push({ t: 'L', x1: x(10), y1: x(20), x2: x(11), y2: x(21) }); break;
      case 'CIRCLE': push({ t: 'C', cx: x(10), cy: x(20), r: x(40) }); break;
      case 'ARC': push({ t: 'A', cx: x(10), cy: x(20), r: x(40), a1: norm(x(50) * Math.PI / 180), a2: norm(x(51) * Math.PI / 180) }); break;
      case 'LWPOLYLINE': {
        const pts = []; for (const [c, v] of raw.g) { if (c === 10) pts.push({ x: +v, y: 0, b: 0 }); else if (c === 20 && pts.length) pts[pts.length - 1].y = +v; else if (c === 42 && pts.length) pts[pts.length - 1].b = +v; }
        if (pts.length > 1) push({ t: 'P', pts, closed: !!(x(70) & 1) }); break;
      }
      case 'POLYLINE': {
        const f = x(70); if (f & (16 | 64)) { warn.add('mesh 3D'); break; }
        const pts = (raw.verts || []).filter(v => !(gv(v, 70, 0) & 16)).map(v => ({ x: +gv(v, 10, 0), y: +gv(v, 20, 0), b: +gv(v, 42, 0) }));
        if (pts.length > 1) push({ t: 'P', pts, closed: !!(f & 1) }); break;
      }
      case 'TEXT': case 'ATTRIB': {
        if (raw.type === 'ATTRIB' && (gv(raw, 70, 0) & 1)) break;
        const ha = x(72), va = x(73); let px = x(10), py = x(20);
        if ((ha || va) && ha !== 3 && ha !== 5 && raw.g.some(p => p[0] === 11)) { px = x(11); py = x(21); }
        push({ t: 'T', x: px, y: py, h: x(40) || 2.5, rot: norm(x(50) * Math.PI / 180), s: decText(gs(raw, 1, '')), ha: [0, 1, 2, 0, 1, 0][ha] || 0, va: ha === 4 ? 2 : (va || 0) });
        break;
      }
      case 'MTEXT': {
        let s = ''; for (const [c, v] of raw.g) if (c === 3) s += v; s += gs(raw, 1, '');
        const at = x(71) || 1; let rot = x(50) * Math.PI / 180;
        if (raw.g.some(p => p[0] === 11)) rot = Math.atan2(x(21), x(11));
        const lines = mtextPlain(s).split('\n').length, h = x(40) || 2.5;
        const ha = (at - 1) % 3, row = Math.floor((at - 1) / 3);
        // letakkan titik baris pertama
        let yoff = row === 0 ? -h : row === 1 ? (lines * 1.66 * h) / 2 - h : (lines - 1) * 1.66 * h;
        const c = Math.cos(rot), sn = Math.sin(rot);
        push({ t: 'T', x: x(10) - sn * yoff, y: x(20) + c * yoff, h, rot: norm(rot), s: mtextPlain(s), ha, va: 0 });
        break;
      }
      case 'DIMENSION': {
        const dt = x(70) & 7;
        if ((dt === 0 || dt === 1) && raw.g.some(p => p[0] === 13)) {
          const rotd = x(50) * Math.PI / 180; let k = dt === 1 ? 'A' : 'R';
          const e = { t: 'D', k, x1: x(13), y1: x(23), x2: x(14), y2: x(24), x3: x(10), y3: x(20), th: dimtxt * dimscale, as: 2.5 * dimscale, pr: 0 };
          if (k === 'R') { const r = norm(rotd); if (Math.abs(Math.sin(r)) < 1e-9) e.k = 'H'; else if (Math.abs(Math.cos(r)) < 1e-9) e.k = 'V'; else e.rot = rotd; }
          const t = gs(raw, 1, ''); if (t && t !== '<>') e.txt = mtextPlain(t);
          push(e); break;
        }
        const bn = gs(raw, 2, '').toUpperCase(), blk = blocks.get(bn);
        if (blk && depth < 8) for (const r of blk.list) conv(r, m, ly, co, depth + 1, ps);
        break;
      }
      case 'INSERT': {
        const blk = blocks.get(gs(raw, 2, '').toUpperCase());
        if (!blk || depth > 8) { if (!blk) warn.add('blok hilang'); break; }
        const sx = +gv(raw, 41, 1) || 1, sy = +gv(raw, 42, 1) || 1, rot = x(50) * Math.PI / 180;
        const nc = Math.max(1, x(70) | 0), nr = Math.max(1, x(71) | 0), dc = x(44), dr = x(45);
        for (let ci = 0; ci < nc; ci++) for (let ri = 0; ri < nr; ri++) {
          const off = M.ap(M.rot(rot), ci * dc, ri * dr);
          const t = M.mul(M.tr(x(10) + off.x, x(20) + off.y), M.mul(M.rot(rot), M.mul([sx, 0, 0, sy, 0, 0], M.tr(-blk.x, -blk.y))));
          const mt = M.mul(mm, t);
          for (const r of blk.list) conv(r, mt, ly, co, depth + 1, ps);
        }
        if (raw.attribs) for (const a of raw.attribs) conv(a, mm, ly, co, depth + 1, ps);
        break;
      }
      case 'ELLIPSE': {
        const cx = x(10), cy = x(20), mx = x(11), my = x(21), ratio = x(40) || 1;
        let t0 = +gv(raw, 41, 0), t1 = +gv(raw, 42, TAU); if (t1 <= t0) t1 += TAU;
        const n = Math.max(16, Math.ceil((t1 - t0) / (Math.PI / 36))), pts = [];
        const ax = P(mx, my), bx = P(-my * ratio, mx * ratio);
        for (let k = 0; k <= n; k++) { const t = t0 + (t1 - t0) * k / n; pts.push({ x: cx + ax.x * Math.cos(t) + bx.x * Math.sin(t), y: cy + ax.y * Math.cos(t) + bx.y * Math.sin(t), b: 0 }); }
        const full = Math.abs(t1 - t0 - TAU) < 1e-6; if (full) pts.pop();
        out.push(tag(xform({ t: 'P', ly, co, pts, closed: full }, m))); break;
      }
      case 'SPLINE': {
        const pts = splinePts(raw); if (pts.length > 1) out.push(tag(xform({ t: 'P', ly, co, pts, closed: !!(x(70) & 1) && false }, m))); break;
      }
      case 'SOLID': case 'TRACE': {
        const q = [[x(10), x(20)], [x(11), x(21)], [x(13), x(23)], [x(12), x(22)]];
        const pts = q.filter((p, k) => k === 0 || p[0] !== q[k - 1][0] || p[1] !== q[k - 1][1]).map(p => ({ x: p[0], y: p[1], b: 0 }));
        push({ t: 'P', pts, closed: true }); break;
      }
      case 'POINT': break;
      case 'VIEWPORT': {
        const id = x(69); if (id === 1 || !ps) break;
        const w = x(40), h = x(41), pcx = x(10), pcy = x(20); let vcx, vcy, vh;
        if (raw.g.some(p => p[0] === 45)) { vcx = x(12); vcy = x(22); vh = x(45); }
        else { const f = raw.g.filter(p => p[0] === 1040).map(p => +p[1]); vh = f[1]; vcx = f[2]; vcy = f[3]; }
        if (!(w > 0 && h > 0 && vh > 0)) break;
        out.push({ t: 'V', ly, co, sp: '*PS', x1: pcx - w / 2, y1: pcy - h / 2, x2: pcx + w / 2, y2: pcy + h / 2, cx: (vcx || 0) * unitScale, cy: (vcy || 0) * unitScale, n: vh * unitScale / h });
        break;
      }
      default: count.skip++; warn.add(raw.type);
    }
  };
  for (const r of ents) conv(r, base, null, null, 0);
  const plim = header.$PLIMMAX ? [+((header.$PLIMMAX.find(p => p[0] === 10) || [0, 0])[1]), +((header.$PLIMMAX.find(p => p[0] === 20) || [0, 0])[1])] : null;
  return { ents: out, layers, unitScale, insunits: iu, skipped: [...warn], dimscale, plim };
}
function gv(e, code, def) { for (const p of e.g) if (p[0] === code) return p[1].trim(); return def; }
function gs(e, code, def) { for (const p of e.g) if (p[0] === code) return p[1]; return def; }
function splinePts(raw) {
  const deg = +gv(raw, 71, 3), knots = [], cps = [], fits = [], w = [];
  for (const [c, v] of raw.g) {
    if (c === 40) knots.push(+v); else if (c === 41) w.push(+v);
    else if (c === 10) cps.push({ x: +v, y: 0 }); else if (c === 20 && cps.length) cps[cps.length - 1].y = +v;
    else if (c === 11) fits.push({ x: +v, y: 0 }); else if (c === 21 && fits.length) fits[fits.length - 1].y = +v;
  }
  if (cps.length > deg && knots.length === cps.length + deg + 1) {
    const out = [], n = Math.max(32, cps.length * 8), a = knots[deg], b = knots[knots.length - deg - 1];
    for (let k = 0; k <= n; k++) {
      const t = Math.min(a + (b - a) * k / n, b - 1e-12);
      let s = deg; while (s < cps.length - 1 && t >= knots[s + 1]) s++;
      const d = []; for (let j = 0; j <= deg; j++) { const p = cps[s - deg + j], ww = w.length === cps.length ? w[s - deg + j] : 1; d.push([p.x * ww, p.y * ww, ww]); }
      for (let r = 1; r <= deg; r++) for (let j = deg; j >= r; j--) {
        const i = s - deg + j, al = (t - knots[i]) / ((knots[i + deg - r + 1] - knots[i]) || 1);
        for (let q = 0; q < 3; q++) d[j][q] = (1 - al) * d[j - 1][q] + al * d[j][q];
      }
      out.push({ x: d[deg][0] / d[deg][2], y: d[deg][1] / d[deg][2], b: 0 });
    }
    return out;
  }
  return (fits.length ? fits : cps).map(p => ({ x: p.x, y: p.y, b: 0 }));
}

/* ---------- PDF vektor sederhana ---------- */
function toPDF(doc, opt) {
  const LO = opt.layout ? doc.layoutOf(opt.layout) : null;
  let pw, ph;
  if (LO) [pw, ph] = paperSize(LO); else { [pw, ph] = PAPERS[opt.paper || 'A3']; if (opt.portrait) [pw, ph] = [ph, pw]; }
  const ptmm = 72 / 25.4, W = pw * ptmm, H = ph * ptmm, margin = 10;
  const lyrOn = e => { const l = doc.layers.find(l => l.name === e.ly); return !l || l.on !== false; };
  const model = [...doc.ents.values()].filter(e => !e.sp && lyrOn(e));
  const lyrColor = e => { if (e.co != null && e.co !== 256) return e.co; const l = doc.layers.find(l => l.name === e.ly); return l ? l.color : 7; };
  const rgb = c => { if (!opt.color || c === 7) return '0 0 0'; const h = aciColor(c); let r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255; if (r + g + b > 2.6) { r *= .3; g *= .3; b *= .3; } else if (r > .9 && g > .9 && b < .2) { r = g = .7; } return [r, g, b].map(v => v.toFixed(3)).join(' '); };
  const s = ['0.25 w 1 J 1 j'];
  const pdfStr = str => { let o = ''; for (const ch of str) { const c = ch.codePointAt(0); if (ch === '(' || ch === ')' || ch === '\\') o += '\\' + ch; else if (c >= 32 && c < 127) o += ch; else if (c >= 160 && c < 256) o += '\\' + c.toString(8).padStart(3, '0'); else o += '?'; } return o; };
  // gambar satu kumpulan entitas: k = mm kertas per unit, (ox,oy) = geser dalam mm kertas
  const emit = (ents, k, ox, oy) => {
    const tx = (x, y) => [((x * k + ox) * ptmm).toFixed(2), ((y * k + oy) * ptmm).toFixed(2)];
    const strokePrims = pr => { for (const p of pr) { const pts = p.k === 0 ? [primAt(p, 0), primAt(p, 1)] : arcToPts(p.cx, p.cy, p.r, p.a0, p.sw); s.push(tx(pts[0].x, pts[0].y).join(' ') + ' m'); for (let j = 1; j < pts.length; j++) s.push(tx(pts[j].x, pts[j].y).join(' ') + ' l'); s.push('S'); } };
    const drawText = t => {
      const lines = String(t.s).split('\n'), c = Math.cos(t.rot || 0), sn = Math.sin(t.rot || 0), hpt = t.h * k * ptmm;
      if (hpt < 0.3) return;
      lines.forEach((l, i) => {
        const w = l.length * t.h * 0.55;
        const dx = [0, -.5, -1][t.ha || 0] * w, dy = [0, 0, -.5, -1][t.va || 0] * t.h - i * t.h * 1.66;
        const x = t.x + dx * c - dy * sn, y = t.y + dx * sn + dy * c, [X, Y] = tx(x, y);
        s.push(`BT /F1 ${hpt.toFixed(2)} Tf ${c.toFixed(4)} ${sn.toFixed(4)} ${(-sn).toFixed(4)} ${c.toFixed(4)} ${X} ${Y} Tm (${pdfStr(l)}) Tj ET`);
      });
    };
    for (const e of ents) {
      const col = rgb(lyrColor(e)); s.push(col + ' RG ' + col + ' rg');
      if (e.t === 'T') { drawText(e); continue; }
      if (e.t === 'V') {
        if (opt.vpFrame !== false && !e.hide) strokePrims(prims(e));
        const kk = 1 / (e.n || 1), vox = (e.x1 + e.x2) / 2 - e.cx * kk, voy = (e.y1 + e.y2) / 2 - e.cy * kk;
        const a = tx(e.x1, e.y1), b = tx(e.x2, e.y2);
        s.push('q ' + a[0] + ' ' + a[1] + ' ' + (b[0] - a[0]).toFixed(2) + ' ' + (b[1] - a[1]).toFixed(2) + ' re W n');
        emit(model, kk * k, vox * k + ox, voy * k + oy);
        s.push('Q 0.25 w'); continue;
      }
      if (e.t === 'D') {
        const gm = dimGeom(e); strokePrims(gm.lines.map(l => ({ k: 0, x1: l[0], y1: l[1], x2: l[2], y2: l[3] })));
        for (const ar of gm.arrows) { const q = arrowPts(ar).map(p => tx(p.x, p.y).join(' ')); s.push(q[0] + ' m ' + q[1] + ' l ' + q[2] + ' l f'); }
        drawText(gm.text); continue;
      }
      strokePrims(prims(e));
    }
  };
  let scaleUsed = 1;
  if (LO) emit([...doc.ents.values()].filter(e => e.sp === LO.name && lyrOn(e)), 1, 0, 0);
  else {
    const all = newBox(); for (const e of model) { const b = bbox(e); if (isFinite(b[0])) { ext(all, b[0], b[1]); ext(all, b[2], b[3]); } }
    if (!isFinite(all[0])) { all[0] = all[1] = 0; all[2] = all[3] = 100; }
    const ew = Math.max(all[2] - all[0], 1e-6), eh = Math.max(all[3] - all[1], 1e-6);
    const k = opt.scale && opt.scale > 0 ? 1 / opt.scale : Math.min((pw - 2 * margin) / ew, (ph - 2 * margin) / eh);
    emit(model, k, pw / 2 - (all[0] + ew / 2) * k, ph / 2 - (all[1] + eh / 2) * k); scaleUsed = 1 / k;
  }
  const content = s.join('\n');
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W.toFixed(2)} ${H.toFixed(2)}] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
  let pdf = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xr = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
  const bytes = new Uint8Array(pdf.length); for (let j = 0; j < pdf.length; j++) bytes[j] = pdf.charCodeAt(j) & 255;
  return { bytes, scaleUsed };
}

/* ---------- layout ---------- */
const STD_SCALES = [1, 2, 5, 10, 20, 25, 50, 75, 100, 125, 150, 200, 250, 300, 400, 500, 750, 1000, 1250, 1500, 2000, 2500, 5000];
function fitScale(box, w, h) { const ew = Math.max(box[2] - box[0], 1e-6), eh = Math.max(box[3] - box[1], 1e-6), need = Math.max(ew / w, eh / h); return STD_SCALES.find(n => n >= need) || Math.ceil(need); }
function titleBlock(L) {
  const [w, h] = paperSize(L), out = [], R = (x1, y1, x2, y2) => out.push({ t: 'P', closed: true, pts: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]].map(([x, y]) => ({ x, y, b: 0 })) });
  const Ln = (x1, y1, x2, y2) => out.push({ t: 'L', x1, y1, x2, y2 }), T = (x, y, s, hh) => out.push({ t: 'T', x, y, h: hh || 2.5, rot: 0, s, ha: 0, va: 0 });
  const l = 20, m = 10; R(l, m, w - m, h - m);
  const bw = Math.min(180, w - l - m), bh = 40, x0 = w - m - bw, y0 = m;
  R(x0, y0, w - m, y0 + bh); Ln(x0, y0 + 30, w - m, y0 + 30); Ln(x0, y0 + 20, w - m, y0 + 20); Ln(x0, y0 + 10, w - m, y0 + 10); Ln(x0 + bw * .6, y0, x0 + bw * .6, y0 + 20);
  T(x0 + 2, y0 + 33, 'PROYEK :', 2.5); T(x0 + 2, y0 + 23, 'JUDUL GAMBAR :', 2.5); T(x0 + 2, y0 + 13, 'DIGAMBAR :', 2.5); T(x0 + bw * .6 + 2, y0 + 13, 'SKALA :', 2.5);
  T(x0 + 2, y0 + 3, 'TANGGAL :', 2.5); T(x0 + bw * .6 + 2, y0 + 3, 'NO. GAMBAR :', 2.5);
  return { ents: out, area: [l + 2, y0 + bh + 2, w - m - 2, h - m - 2] };
}

/* ---------- dokumen + undo ---------- */
class Doc {
  constructor() { this.reset(); }
  reset() {
    this.ents = new Map(); this.nextId = 1; this.undo = []; this.redo = []; this.tx = null;
    this.layers = [{ name: '0', color: 7, on: true, lock: false }]; this.cur = '0'; this.ver = (this.ver || 0) + 1;
    this.settings = { scale: 50, textH: 2.5, dimPr: 0, tick: false };
    this.layouts = []; this.space = null;
  }
  begin() { if (!this.tx) this.tx = new Map(); }
  _rec(id, before, after) { this.begin(); const r = this.tx.get(id); if (r) r.after = after; else this.tx.set(id, { before, after }); }
  add(e) { e = Object.assign({}, e); e.id = this.nextId++; if (e.sp === undefined && this.space) e.sp = this.space; if (!e.sp) delete e.sp; if (!e.ly) e.ly = this.cur; if (e.co == null) e.co = 256; this.ents.set(e.id, e); this._rec(e.id, null, e); return e; }
  replace(id, e) { const b = this.ents.get(id); if (!b) return; e = Object.assign({}, e, { id }); this.ents.set(id, e); this._rec(id, b, e); return e; }
  remove(id) { const b = this.ents.get(id); if (!b) return; this.ents.delete(id); this._rec(id, b, null); }
  commit(label) {
    const tx = this.tx; this.tx = null;
    if (!tx || !tx.size) return false;
    this.undo.push({ label, ch: [...tx.entries()].map(([id, r]) => ({ id, before: r.before, after: r.after })) });
    if (this.undo.length > 300) this.undo.shift();
    this.redo = []; this.ver++; return true;
  }
  _apply(ch, back) {
    // pulihkan dalam urutan id agar urutan gambar tetap wajar
    for (const c of ch) { const v = back ? c.before : c.after; if (v) this.ents.set(c.id, v); else this.ents.delete(c.id); }
    this.ver++;
  }
  doUndo() { if (this.tx) this.commit('auto'); const op = this.undo.pop(); if (!op) return null; this._apply(op.ch, true); this.redo.push(op); return op.label; }
  doRedo() { const op = this.redo.pop(); if (!op) return null; this._apply(op.ch, false); this.undo.push(op); return op.label; }
  layer(n) { return this.layers.find(l => l.name === n); }
  ensureLayer(n, color) { let l = this.layer(n); if (!l) { l = { name: n, color: color || 7, on: true, lock: false }; this.layers.push(l); } return l; }
  toJSON() { return { v: 1, ents: [...this.ents.values()], layers: this.layers, cur: this.cur, settings: this.settings, nextId: this.nextId, layouts: this.layouts }; }
  layoutOf(n) { return this.layouts.find(l => l.name === n); }
  inSpace(sp) { sp = sp || null; return [...this.ents.values()].filter(e => (e.sp || null) === sp); }
  load(o) {
    this.reset(); this.layers = o.layers && o.layers.length ? o.layers : this.layers; this.cur = o.cur || '0'; this.layouts = Array.isArray(o.layouts) ? o.layouts : [];
    Object.assign(this.settings, o.settings || {});
    for (const e of o.ents || []) { this.ents.set(e.id, e); }
    this.nextId = Math.max(o.nextId || 1, ...[...this.ents.keys()].map(k => k + 1), 1);
  }
  extents(filter) { const b = newBox(); for (const e of this.ents.values()) { if (filter && !filter(e)) continue; const q = bbox(e); if (isFinite(q[0])) { ext(b, q[0], q[1]); ext(b, q[2], q[3]); } } return b; }
}

const api = { TAU, norm, dist, P, aciColor, prims, primAt, primLen, primParam, primDist, intPP, intLL, bbox, newBox, ext, textCorners, textWidth, dimGeom, dimValue, dimDir, arrowPts, fmtNum, M, xform, flattenPoly, arcToPts, entLength, polyArea, trimEnt, extendEnt, offsetEnt, filletLines, explodeEnt, snapPoints, hitDist, boxInside, boxOverlap, crosses, Grid, toDXF, toCADWG, parseDXF, toPDF, Doc, angInSweep, bulgeArc, PAPERS, paperSize, STD_SCALES, fitScale, titleBlock };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CAD = api;
})(typeof self !== 'undefined' ? self : this);
