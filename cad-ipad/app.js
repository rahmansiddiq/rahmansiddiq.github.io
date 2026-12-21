/* RCAD Mobile (dulu CAD iPad) - antarmuka, input sentuh/Pencil, perintah ala AutoCAD */
(() => {
'use strict';
const C = window.CAD, TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const cv = $('cv'); let ctx = cv.getContext('2d');
const doc = new C.Doc();
let W = 0, H = 0, dpr = 1;
const view = { x: 0, y: 0, s: 2 };
const S = {
  sel: new Set(), cur: null, scr: null, snap: null, ortho: false, gridShow: true, osnap: true, gsnap: false,
  modes: { end: 1, mid: 1, cen: 1, int: 1, per: 1, qua: 1, ins: 1, nea: 0 },
  typed: '', win: null, light: false, fileName: 'Tanpa judul', lastCmd: null, lastOffset: 100, filletR: 0,
};
let cmd = null, needDraw = true, dlCap = null;
const LS = { get(k, d) { try { const v = localStorage.getItem('cadipad.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cadipad.' + k, JSON.stringify(v)); } catch (e) { } } };
Object.assign(S.modes, LS.get('modes', {})); S.ortho = LS.get('ortho', false); S.light = LS.get('light', false); S.gridShow = LS.get('grid', true);
const redraw = () => { needDraw = true; };

/* ---------- koordinat ---------- */
const IS_ANDROID = /Android/i.test(navigator.userAgent) || !!window.CADAndroid, DEV = IS_ANDROID ? 'HP' : 'iPad';
if (IS_ANDROID) { document.title = 'RCAD Mobile'; for (const id of ['mOpen', 'mSave']) { const b = document.getElementById(id); if (b) b.textContent = b.textContent.replace('iPad', 'HP'); } document.querySelectorAll('#filemenu .muted').forEach(p => { p.textContent = p.textContent.replace(/iPad/g, 'HP').replace(' atau Apple Pencil', '').replace('jari atau Apple Pencil', 'jari'); }); }
const toScr = (x, y) => ({ x: (x - view.x) * view.s + W / 2, y: (view.y - y) * view.s + H / 2 });
const toW = (sx, sy) => ({ x: (sx - W / 2) / view.s + view.x, y: view.y - (sy - H / 2) / view.s });
const fmt = v => C.fmtNum(v, Math.abs(v) < 100 ? 2 : 1);
const deg = a => a * 180 / Math.PI;
function resize() {
  const r = cv.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 3);
  W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); redraw();
}
window.addEventListener('resize', resize);

/* ---------- indeks & visibilitas ---------- */
const grids = new Map(), views = {};
const inSp = e => (e.sp || null) === (S.space || null);
const layerOn = e => { const l = doc.layer(e.ly); return !l || l.on !== false; };
const layerLocked = e => { const l = doc.layer(e.ly); return l && l.lock; };
function gridFor(sp) { sp = sp || null; const k = sp || ''; let c = grids.get(k); if (!c || c.ver !== doc.ver) { c = { g: new C.Grid([...doc.ents.values()].filter(e => (e.sp || null) === sp)), ver: doc.ver }; grids.set(k, c); } return c.g; }
function index() { return gridFor(S.space); }
function colorOf(e) {
  let c = e.co; if (c == null || c === 256) { const l = doc.layer(e.ly); c = l ? l.color : 7; }
  const lite = S.light || !!S.space;
  if (c === 7 || c === 0) return lite ? '#111111' : '#f2f2f2';
  const h = C.aciColor(c);
  if (lite && (c === 2 || c === 4 || c === 3)) return { 2: '#b39b00', 3: '#00a000', 4: '#00a0a8' }[c];
  return h;
}

/* ---------- gambar ---------- */
function pathEnt(p, e) {
  if (e.t === 'L') { p.moveTo(e.x1, e.y1); p.lineTo(e.x2, e.y2); return; }
  if (e.t === 'C') { p.moveTo(e.cx + e.r, e.cy); p.arc(e.cx, e.cy, e.r, 0, TAU); return; }
  if (e.t === 'A') { p.moveTo(e.cx + e.r * Math.cos(e.a1), e.cy + e.r * Math.sin(e.a1)); p.arc(e.cx, e.cy, e.r, e.a1, e.a2, false); return; }
  if (e.t === 'P') {
    const pr = C.prims(e); if (!pr.length) return;
    const s = C.primAt(pr[0], 0); p.moveTo(s.x, s.y);
    for (const q of pr) { if (q.k === 0) p.lineTo(q.x2, q.y2); else p.arc(q.cx, q.cy, q.r, q.a0, q.a0 + q.sw, q.sw < 0); }
    if (e.closed) p.closePath(); return;
  }
  if (e.t === 'D') {
    const g = C.dimGeom(e); for (const l of g.lines) { p.moveTo(l[0], l[1]); p.lineTo(l[2], l[3]); }
  }
}
function worldT() { ctx.setTransform(dpr * view.s, 0, 0, -dpr * view.s, dpr * (W / 2 - view.x * view.s), dpr * (H / 2 + view.y * view.s)); }
function screenT() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
function curM() { return { k: view.s, bx: W / 2 - view.x * view.s, by: H / 2 + view.y * view.s }; }
function setM(M) { ctx.setTransform(dpr * M.k, 0, 0, -dpr * M.k, dpr * M.bx, dpr * M.by); }
function drawText(t, col, M) {
  M = M || curM();
  const hp = t.h * M.k; if (hp < 1.2) { return hp > 0.25 ? 'tiny' : null; }
  const p = { x: M.k * t.x + M.bx, y: -M.k * t.y + M.by }; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-(t.rot || 0));
  ctx.fillStyle = col; ctx.font = `${hp}px "Helvetica Neue",Arial,sans-serif`;
  ctx.textAlign = ['left', 'center', 'right'][t.ha || 0];
  ctx.textBaseline = ['alphabetic', 'bottom', 'middle', 'top'][t.va || 0];
  const lines = String(t.s).split('\n');
  const off = (t.va || 0) === 3 ? 0 : (t.va === 2 ? -(lines.length - 1) * 1.66 * hp / 2 : 0);
  lines.forEach((l, i) => ctx.fillText(l, 0, off + i * 1.66 * hp));
  ctx.restore(); return 'ok';
}
function drawGrid() {
  if (!S.gridShow) return;
  let step = 1; const minPx = 14; while (step * view.s < minPx) step *= (String(step)[0] === '2' ? 2.5 : 2);
  const big = step * 5, tl = toW(0, 0), br = toW(W, H);
  const lines = (st, col) => {
    ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = 1;
    for (let x = Math.ceil(tl.x / st) * st; x <= br.x; x += st) { const sx = Math.round(toScr(x, 0).x) + .5; ctx.moveTo(sx, 0); ctx.lineTo(sx, H); }
    for (let y = Math.ceil(br.y / st) * st; y <= tl.y; y += st) { const sy = Math.round(toScr(0, y).y) + .5; ctx.moveTo(0, sy); ctx.lineTo(W, sy); }
    ctx.stroke();
  };
  if ((br.x - tl.x) / step < 400) lines(step, S.light ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.04)');
  lines(big, S.light ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.09)');
  const o = toScr(0, 0); ctx.beginPath(); ctx.strokeStyle = S.light ? 'rgba(200,40,40,.35)' : 'rgba(255,90,90,.35)'; ctx.moveTo(o.x, 0); ctx.lineTo(o.x, H); ctx.stroke();
  ctx.beginPath(); ctx.strokeStyle = S.light ? 'rgba(40,150,40,.35)' : 'rgba(90,220,90,.35)'; ctx.moveTo(0, o.y); ctx.lineTo(W, o.y); ctx.stroke();
}
function renderSet(list, boxes, vb, M) {
  const batches = new Map(), texts = [], arrows = [], vps = [], pxTiny = 0.6 / M.k;
  for (const e of list) {
    const b = boxes.get(e.id); if (!b || b[0] > vb[2] || b[2] < vb[0] || b[1] > vb[3] || b[3] < vb[1]) continue;
    if (!layerOn(e)) continue;
    const col = colorOf(e);
    if (e.t === 'T') { texts.push([e, col]); continue; }
    if (e.t === 'V') { vps.push([e, col]); continue; }
    if (b[2] - b[0] < pxTiny && b[3] - b[1] < pxTiny) continue;
    let p = batches.get(col); if (!p) batches.set(col, p = new Path2D());
    pathEnt(p, e);
    if (e.t === 'D') { const gm = C.dimGeom(e); texts.push([gm.text, col]); for (const a of gm.arrows) arrows.push([a, col]); }
  }
  for (const [v] of vps) drawViewportContent(v, M);
  setM(M); ctx.lineWidth = 1.1 / M.k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [col, p] of batches) { ctx.strokeStyle = col; ctx.stroke(p); }
  for (const [a, col] of arrows) { const q = C.arrowPts(a); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); ctx.lineTo(q[1].x, q[1].y); ctx.lineTo(q[2].x, q[2].y); ctx.fill(); }
  for (const [v, col] of vps) { if (S.exporting && v.hide) continue; ctx.setLineDash(v.hide ? [4 / M.k, 3 / M.k] : []); ctx.strokeStyle = col; ctx.lineWidth = 1.1 / M.k; ctx.strokeRect(v.x1, v.y1, v.x2 - v.x1, v.y2 - v.y1); ctx.setLineDash([]); }
  screenT();
  for (const [t, col] of texts) {
    if (drawText(t, col, M) === 'tiny') { const c = C.textCorners(t); setM(M); ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(c[0].x, c[0].y); ctx.lineTo(c[1].x, c[1].y); ctx.stroke(); screenT(); }
  }
}
function drawViewportContent(v, M) {
  const n = v.n || 1, kk = 1 / n, cxp = (v.x1 + v.x2) / 2, cyp = (v.y1 + v.y2) / 2;
  const M2 = { k: M.k * kk, bx: M.bx + M.k * (cxp - v.cx * kk), by: M.by - M.k * (cyp - v.cy * kk) };
  ctx.save(); screenT(); ctx.beginPath(); ctx.rect(M.k * v.x1 + M.bx, -M.k * v.y2 + M.by, M.k * (v.x2 - v.x1), M.k * (v.y2 - v.y1)); ctx.clip();
  const mvb = [v.cx + (v.x1 - cxp) * n, v.cy + (v.y1 - cyp) * n, v.cx + (v.x2 - cxp) * n, v.cy + (v.y2 - cyp) * n];
  const g = gridFor(null); renderSet(g.query(mvb), g.boxes, mvb, M2);
  ctx.restore();
}
function draw() {
  needDraw = false;
  screenT(); ctx.fillStyle = S.light ? '#ffffff' : '#1d2329'; ctx.fillRect(0, 0, W, H);
  const tl = toW(0, 0), br = toW(W, H), vb = [tl.x, br.y, br.x, tl.y];
  const LO = S.space ? doc.layoutOf(S.space) : null;
  if (LO) {
    const [pw, ph] = C.paperSize(LO), a = toScr(0, ph), b = toScr(pw, 0);
    screenT();
    if (S.exporting) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); }
    else { ctx.fillStyle = S.light ? '#c9ced4' : '#3b4249'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(a.x + 4, a.y + 4, b.x - a.x, b.y - a.y); ctx.fillStyle = '#ffffff'; ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); }
  } else drawGrid();
  const g = index();
  renderSet(g.query(vb), g.boxes, vb, curM());
  screenT();
  // seleksi
  if (S.sel.size) {
    worldT(); const p = new Path2D(); let k = 0;
    for (const id of S.sel) { const e = doc.ents.get(id); if (!e) continue; if (e.t === 'T') { const c = C.textCorners(e); p.moveTo(c[0].x, c[0].y); for (const q of c.slice(1)) p.lineTo(q.x, q.y); p.closePath(); } else pathEnt(p, e); if (++k > 20000) break; }
    ctx.setLineDash([6 / view.s, 4 / view.s]); ctx.lineWidth = 2.2 / view.s; ctx.strokeStyle = '#3fb4ff'; ctx.stroke(p); ctx.setLineDash([]);
    screenT();
    if (!cmd) for (const gp of grips()) { const s = toScr(gp.x, gp.y); ctx.fillStyle = gp.hot ? '#ff4040' : '#1e6fff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.fillRect(s.x - 6, s.y - 6, 12, 12); ctx.strokeRect(s.x - 6, s.y - 6, 12, 12); }
  }
  // pratinjau perintah
  if (cmd && cmd.preview && S.cur) {
    const pv = []; cmd.preview(S.cur, pv);
    worldT(); ctx.lineWidth = 1.2 / view.s; ctx.strokeStyle = S.light ? '#d06000' : '#ffb347'; ctx.setLineDash([]);
    const p = new Path2D(); const tx = [];
    for (const e of pv) { if (e.t === 'T') tx.push(e); else if (e.t === 'D') { pathEnt(p, e); tx.push(C.dimGeom(e).text); } else pathEnt(p, e); }
    ctx.stroke(p); screenT(); for (const t of tx) drawText(t, S.light ? '#d06000' : '#ffb347');
    if (cmd.from) { // garis bantu
      const a = toScr(cmd.from.x, cmd.from.y), b = toScr(S.cur.x, S.cur.y);
      ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(160,200,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // jendela seleksi
  if (S.win && S.win.b) {
    const a = toScr(S.win.a.x, S.win.a.y), b = toScr(S.win.b.x, S.win.b.y), cross = b.x < a.x;
    ctx.fillStyle = cross ? 'rgba(60,200,90,.12)' : 'rgba(60,140,255,.12)'; ctx.strokeStyle = cross ? '#3cc85a' : '#3c8cff';
    ctx.setLineDash(cross ? [5, 4] : []); ctx.lineWidth = 1;
    ctx.fillRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    ctx.strokeRect(Math.min(a.x, b.x) + .5, Math.min(a.y, b.y) + .5, Math.abs(b.x - a.x), Math.abs(b.y - a.y)); ctx.setLineDash([]);
  }
  // snap & kursor
  if (S.snap) drawSnapMark(S.snap);
  if (S.cur && (S.showCursor || cmd)) {
    const c = toScr(S.cur.x, S.cur.y); ctx.strokeStyle = S.light ? 'rgba(0,0,0,.7)' : 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(c.x - 22, c.y); ctx.lineTo(c.x - 5, c.y); ctx.moveTo(c.x + 5, c.y); ctx.lineTo(c.x + 22, c.y);
    ctx.moveTo(c.x, c.y - 22); ctx.lineTo(c.x, c.y - 5); ctx.moveTo(c.x, c.y + 5); ctx.lineTo(c.x, c.y + 22); ctx.stroke();
    ctx.strokeRect(c.x - 4, c.y - 4, 8, 8);
    if (cmd && cmd.from) {
      const dx = S.cur.x - cmd.from.x, dy = S.cur.y - cmd.from.y, L = Math.hypot(dx, dy);
      const label = `${fmt(L)}  ∠${C.fmtNum(((deg(Math.atan2(dy, dx)) % 360) + 360) % 360, 1)}°`;
      ctx.font = '12px -apple-system,Helvetica,sans-serif'; const w = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(20,30,45,.85)'; ctx.fillRect(c.x + 18, c.y + 14, w, 22); ctx.fillStyle = '#cfe6ff'; ctx.fillText(label, c.x + 24, c.y + 29);
    }
  }
  // ikon sumbu
  if (S.exporting) return;
  const ox = 18, oy = H - 52; ctx.lineWidth = 1.5; ctx.strokeStyle = '#e05050'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + 36, oy); ctx.stroke();
  ctx.strokeStyle = '#50c050'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy - 36); ctx.stroke();
  ctx.fillStyle = S.light ? '#333' : '#bbb'; ctx.font = '10px sans-serif'; ctx.fillText('X', ox + 38, oy + 4); ctx.fillText('Y', ox - 3, oy - 40);
  $('stEnt').textContent = doc.ents.size + ' objek';
}
function drawSnapMark(s) {
  const p = toScr(s.x, s.y), r = 8; ctx.strokeStyle = '#ffd400'; ctx.lineWidth = 2; ctx.beginPath();
  switch (s.k) {
    case 'end': ctx.rect(p.x - r, p.y - r, 2 * r, 2 * r); break;
    case 'mid': ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r, p.y + r * .8); ctx.lineTo(p.x - r, p.y + r * .8); ctx.closePath(); break;
    case 'cen': ctx.arc(p.x, p.y, r, 0, TAU); break;
    case 'qua': ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x, p.y + r); ctx.lineTo(p.x - r, p.y); ctx.closePath(); break;
    case 'int': ctx.moveTo(p.x - r, p.y - r); ctx.lineTo(p.x + r, p.y + r); ctx.moveTo(p.x + r, p.y - r); ctx.lineTo(p.x - r, p.y + r); break;
    case 'per': ctx.moveTo(p.x - r, p.y - r); ctx.lineTo(p.x - r, p.y + r); ctx.lineTo(p.x + r, p.y + r); ctx.moveTo(p.x - r, p.y); ctx.lineTo(p.x, p.y); ctx.lineTo(p.x, p.y + r); break;
    case 'ins': ctx.rect(p.x - r, p.y - r, 2 * r, 2 * r); ctx.moveTo(p.x - r, p.y); ctx.lineTo(p.x + r, p.y); break;
    default: ctx.moveTo(p.x - r, p.y - r); ctx.lineTo(p.x + r, p.y - r); ctx.lineTo(p.x - r, p.y + r); ctx.lineTo(p.x + r, p.y + r); ctx.closePath();
  }
  ctx.stroke();
  const names = { end: 'Endpoint', mid: 'Midpoint', cen: 'Center', qua: 'Quadrant', int: 'Intersection', per: 'Perpendicular', ins: 'Insert', nea: 'Nearest' };
  ctx.font = '11px sans-serif'; ctx.fillStyle = '#ffd400'; ctx.fillText(names[s.k] || '', p.x + 12, p.y - 10);
}
function loop() { if (needDraw) draw(); requestAnimationFrame(loop); }

/* ---------- snap ---------- */
function findSnap(sx, sy, tolPx) {
  if (!S.osnap) return null;
  const w = toW(sx, sy), tol = tolPx / view.s;
  const cands = index().query([w.x - tol, w.y - tol, w.x + tol, w.y + tol]).filter(layerOn).slice(0, 80);
  let best = null, bd = Infinity;
  const take = (x, y, k, bias) => { const d = Math.hypot(x - w.x, y - w.y) - (bias || 0) * tol; if (d < bd && Math.hypot(x - w.x, y - w.y) <= tol) { bd = d; best = { x, y, k }; } };
  const md = S.modes;
  for (const e of cands) {
    for (const sp of C.snapPoints(e)) if (md[sp.k]) take(sp.x, sp.y, sp.k, sp.k === 'mid' ? .1 : .25);
    if (md.cen && (e.t === 'C' || e.t === 'A') && C.hitDist(e, w) < tol) { const d = Math.hypot(e.cx - w.x, e.cy - w.y); if (d > tol) { const dd = C.hitDist(e, w) + tol * .55; if (dd < bd) { bd = dd; best = { x: e.cx, y: e.cy, k: 'cen' }; } } }
  }
  const pr = cands.slice(0, 40).filter(e => e.t !== 'T' && e.t !== 'D').map(e => C.prims(e));
  if (md.int) for (let i = 0; i < pr.length; i++) for (let j = i + 1; j < pr.length; j++) for (const a of pr[i]) for (const b of pr[j]) for (const r of C.intPP(a, b, false, false)) take(r.x, r.y, 'int', .3);
  if (md.int) for (const ps of pr) if (ps.length > 2) for (let i = 0; i < ps.length; i++) for (let j = i + 2; j < ps.length; j++) for (const r of C.intPP(ps[i], ps[j], false, false)) if (!(i === 0 && j === ps.length - 1)) take(r.x, r.y, 'int', .3);
  const from = cmd && cmd.from;
  if (md.per && from) for (const ps of pr) for (const p of ps) {
    let q; if (p.k === 0) { const dx = p.x2 - p.x1, dy = p.y2 - p.y1, L = dx * dx + dy * dy; if (L < 1e-12) continue; const u = ((from.x - p.x1) * dx + (from.y - p.y1) * dy) / L; if (u < -1e-9 || u > 1 + 1e-9) continue; q = { x: p.x1 + dx * u, y: p.y1 + dy * u }; }
    else { const a = Math.atan2(from.y - p.cy, from.x - p.cx); if (C.angInSweep(a, p.a0, p.sw) < 0) continue; q = { x: p.cx + p.r * Math.cos(a), y: p.cy + p.r * Math.sin(a) }; }
    take(q.x, q.y, 'per', .05);
  }
  if (md.nea && !best) for (const ps of pr) for (const p of ps) { const q = C.primAt(p, C.primParam(p, w)); take(q.x, q.y, 'nea', 0); }
  return best;
}
function resolvePoint(sx, sy, tolPx) {
  const sn = findSnap(sx, sy, tolPx); S.snap = sn;
  let p = sn ? { x: sn.x, y: sn.y } : toW(sx, sy);
  if (!sn && S.gsnap) { const st = doc.settings.snapStep || 10; p = { x: Math.round(p.x / st) * st, y: Math.round(p.y / st) * st }; }
  if (!sn && S.ortho && cmd && cmd.from && !cmd.noOrtho) { const dx = p.x - cmd.from.x, dy = p.y - cmd.from.y; p = Math.abs(dx) >= Math.abs(dy) ? { x: p.x, y: cmd.from.y } : { x: cmd.from.x, y: p.y }; }
  return p;
}

/* ---------- seleksi ---------- */
function hitEntity(w, tolPx) {
  const tol = tolPx / view.s; let best = null, bd = tol;
  for (const e of index().query([w.x - tol, w.y - tol, w.x + tol, w.y + tol])) { if (!layerOn(e)) continue; const d = C.hitDist(e, w); if (d <= bd) { bd = d; best = e; } }
  return best;
}
function selectWindow(a, b) {
  const cross = toScr(b.x, b.y).x < toScr(a.x, a.y).x, w = [Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(a.x, b.x), Math.max(a.y, b.y)];
  let n = 0;
  for (const e of index().query(w)) { if (!layerOn(e) || layerLocked(e)) continue; const bx = index().boxes.get(e.id); if (cross ? C.crosses(e, w) : C.boxInside(bx, w)) { S.sel.add(e.id); n++; } }
  return n;
}
function selTap(w, tolPx) {
  const e = hitEntity(w, tolPx);
  if (e) { if (layerLocked(e)) { msg('Layer "' + e.ly + '" terkunci'); return; } if (S.sel.has(e.id)) S.sel.delete(e.id); else S.sel.add(e.id); S.win = null; onSelChange(); return; }
  if (!S.win) { S.win = { a: w, b: null }; setPrompt(cmd ? cmd.selPrompt || 'Pilih objek' : 'Titik sudut lawan jendela'); }
  else { const n = selectWindow(S.win.a, w); S.win = null; if (!n && !cmd) { S.sel.clear(); } onSelChange(); }
  redraw();
}
function onSelChange() { refreshPrompt(); if ($('props').classList.contains('open')) showProps(); redraw(); }
const selEnts = () => [...S.sel].map(id => doc.ents.get(id)).filter(Boolean);

/* ---------- grip ---------- */
function grips() {
  const out = []; if (S.sel.size > 150) return out;
  for (const e of selEnts()) {
    const g = (x, y, kind, i) => out.push({ x, y, e, kind, i });
    if (e.t === 'L') { g(e.x1, e.y1, 'p', 0); g(e.x2, e.y2, 'p', 1); g((e.x1 + e.x2) / 2, (e.y1 + e.y2) / 2, 'mid'); }
    else if (e.t === 'P') e.pts.forEach((v, i) => g(v.x, v.y, 'v', i));
    else if (e.t === 'C') { g(e.cx, e.cy, 'c'); for (let q = 0; q < 4; q++) g(e.cx + e.r * Math.cos(q * Math.PI / 2), e.cy + e.r * Math.sin(q * Math.PI / 2), 'r'); }
    else if (e.t === 'A') { g(e.cx, e.cy, 'c'); g(e.cx + e.r * Math.cos(e.a1), e.cy + e.r * Math.sin(e.a1), 'a1'); g(e.cx + e.r * Math.cos(e.a2), e.cy + e.r * Math.sin(e.a2), 'a2'); const m = e.a1 + C.norm(e.a2 - e.a1) / 2; g(e.cx + e.r * Math.cos(m), e.cy + e.r * Math.sin(m), 'r'); }
    else if (e.t === 'T') g(e.x, e.y, 'ins');
    else if (e.t === 'D') { g(e.x1, e.y1, 'd1'); g(e.x2, e.y2, 'd2'); g(e.x3, e.y3, 'd3'); }
    else if (e.t === 'V') { g(e.x1, e.y1, 'vc', 0); g(e.x2, e.y1, 'vc', 1); g(e.x2, e.y2, 'vc', 2); g(e.x1, e.y2, 'vc', 3); }
  }
  return out;
}
function gripApply(gp, p) {
  const e = gp.e, o = JSON.parse(JSON.stringify(e));
  switch (gp.kind) {
    case 'p': if (gp.i === 0) { o.x1 = p.x; o.y1 = p.y; } else { o.x2 = p.x; o.y2 = p.y; } break;
    case 'mid': return C.xform(e, C.M.tr(p.x - gp.x, p.y - gp.y));
    case 'v': o.pts[gp.i].x = p.x; o.pts[gp.i].y = p.y; break;
    case 'c': return C.xform(e, C.M.tr(p.x - gp.x, p.y - gp.y));
    case 'r': o.r = Math.max(1e-6, Math.hypot(p.x - e.cx, p.y - e.cy)); break;
    case 'a1': o.a1 = C.norm(Math.atan2(p.y - e.cy, p.x - e.cx)); break;
    case 'a2': o.a2 = C.norm(Math.atan2(p.y - e.cy, p.x - e.cx)); break;
    case 'ins': o.x = p.x; o.y = p.y; break;
    case 'd1': o.x1 = p.x; o.y1 = p.y; break;
    case 'd2': o.x2 = p.x; o.y2 = p.y; break;
    case 'd3': o.x3 = p.x; o.y3 = p.y; break;
    case 'vc': { const xs = [gp.i === 0 || gp.i === 3 ? p.x : e.x1, gp.i === 1 || gp.i === 2 ? p.x : e.x2], ys = [gp.i < 2 ? p.y : e.y1, gp.i >= 2 ? p.y : e.y2]; o.x1 = Math.min(...xs); o.x2 = Math.max(...xs); o.y1 = Math.min(...ys); o.y2 = Math.max(...ys); break; }
  }
  return o;
}
function hitGrip(sx, sy, tol) { for (const gp of grips()) { const s = toScr(gp.x, gp.y); if (Math.abs(s.x - sx) <= tol && Math.abs(s.y - sy) <= tol) return gp; } return null; }

/* ---------- pesan & prompt ---------- */
let histLines = [];
function msg(t) { histLines.push(t); histLines = histLines.slice(-40); const h = $('hist'); h.textContent = histLines.slice(-3).join('\n'); h.scrollTop = 1e6; toast(t); }
let toastT = null;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }
function setPrompt(t) { $('prompt').textContent = t; }
function refreshPrompt() {
  if (cmd) {
    if (cmd.selecting) setPrompt(`${cmd.label}: pilih objek (${S.sel.size} terpilih), lalu Enter`);
    else setPrompt(cmd.label + ': ' + (typeof cmd.prompt === 'function' ? cmd.prompt() : cmd.prompt));
  } else setPrompt(S.sel.size ? `${S.sel.size} objek terpilih. Ketuk perintah, geser grip biru, atau Esc` : 'Perintah:');
  const ti = $('typed'); if (ti.value !== S.typed) ti.value = S.typed;
  const opts = cmd ? (cmd.selecting ? [['ENTER', 'Selesai pilih']] : (typeof cmd.opts === 'function' ? cmd.opts() : cmd.opts || [])) : [];
  const box = $('opts'); box.innerHTML = '';
  for (const [k, l] of opts) { const b = document.createElement('button'); b.className = 'chip'; b.textContent = l; b.onclick = () => { if (k === 'ENTER') doEnter(); else handleText(k); }; box.appendChild(b); }
  document.querySelectorAll('[data-cmd]').forEach(b => b.classList.toggle('on', !!cmd && b.dataset.cmd === cmd.name));
}

/* ---------- penerusan input ke perintah ---------- */
function startCmd(name) {
  name = name.toUpperCase(); const real = ALIAS[name] || name; const f = CMDS[real];
  if (!f) { msg('Perintah tidak dikenal: ' + name); return; }
  if (cmd) endCmd(true);
  S.lastCmd = real; S.win = null;
  const c = f(); if (!c) { refreshPrompt(); return; }
  c.name = real; c.label = c.label || real; cmd = c;
  if (c.needSel) { if (S.sel.size) { c.selecting = false; c.begin && c.begin(); } else c.selecting = true; }
  else c.begin && c.begin();
  if (cmd === c) msg('Perintah: ' + c.label);
  refreshPrompt(); redraw();
}
function endCmd(silent) {
  if (cmd && cmd.end) cmd.end();
  if (doc.tx) doc.commit(cmd ? cmd.label : 'edit');
  cmd = null; S.win = null; S.snap = null; refreshPrompt(); redraw(); autosave();
}
function commit(label) { if (doc.commit(label)) { autosave(); } redraw(); }
function inputPoint(p) {
  if (!cmd) return;
  cmd.point && cmd.point(p);
  refreshPrompt(); redraw();
}
function parseNum(s) {
  if (!/^[-+*/().\d\s]+$/.test(s)) return NaN;
  try { const v = Function('"use strict";return (' + s + ')')(); return typeof v === 'number' && isFinite(v) ? v : NaN; } catch (e) { return NaN; }
}
function parseCoord(s) {
  s = s.replace(/\s+/g, ''); const rel = s[0] === '@'; if (rel) s = s.slice(1);
  const base = rel ? (cmd && cmd.from) || { x: 0, y: 0 } : { x: 0, y: 0 };
  let m = s.match(/^([^,<]+)<([^,<]+)$/);
  if (m) { const L = parseNum(m[1]), a = parseNum(m[2]) * Math.PI / 180; if (isFinite(L) && isFinite(a)) return { x: base.x + L * Math.cos(a), y: base.y + L * Math.sin(a) }; }
  m = s.match(/^([^,<]+),([^,<]+)$/);
  if (m) { const x = parseNum(m[1]), y = parseNum(m[2]); if (isFinite(x) && isFinite(y)) return { x: base.x + x, y: base.y + y }; }
  if (rel && s === '') return { x: base.x, y: base.y };
  return null;
}
function handleText(raw) {
  const s = raw.trim(); S.typed = ''; if (!s) { doEnter(); return; }
  if (!cmd) { startCmd(s); return; }
  if (cmd.selecting) { if (s.toUpperCase() === 'ALL' || s.toUpperCase() === 'SEMUA') { for (const e of doc.ents.values()) if (inSp(e) && layerOn(e) && !layerLocked(e)) S.sel.add(e.id); onSelChange(); return; } msg('Pilih objek di gambar, lalu Enter'); refreshPrompt(); return; }
  if (cmd.text && cmd.text(s)) { refreshPrompt(); redraw(); return; }
  const up = s.toUpperCase(), opts = (typeof cmd.opts === 'function' ? cmd.opts() : cmd.opts) || [];
  const o = opts.find(([k]) => k === up); if (o && cmd.opt) { cmd.opt(up); refreshPrompt(); redraw(); return; }
  const v = parseNum(s);
  if (isFinite(v)) {
    if (cmd.num) { cmd.num(v); refreshPrompt(); redraw(); return; }
    if (cmd.from && S.cur) { // input jarak langsung
      let dx = S.cur.x - cmd.from.x, dy = S.cur.y - cmd.from.y;
      if (S.ortho) { if (Math.abs(dx) >= Math.abs(dy)) dy = 0; else dx = 0; }
      const L = Math.hypot(dx, dy) || 1; inputPoint({ x: cmd.from.x + dx / L * v, y: cmd.from.y + dy / L * v }); return;
    }
  }
  const p = parseCoord(s); if (p && cmd.point) { inputPoint(p); return; }
  if (/^[A-Za-z]+$/.test(s) && (CMDS[up] || ALIAS[up])) { startCmd(up); return; }
  msg('Masukan tidak dikenali: ' + s); refreshPrompt();
}
function doEnter() {
  if (S.typed.trim()) { handleText(S.typed); return; }
  if (!cmd) { if (S.lastCmd) startCmd(S.lastCmd); return; }
  if (cmd.selecting) { if (!S.sel.size) { endCmd(); return; } cmd.selecting = false; S.win = null; cmd.begin && cmd.begin(); refreshPrompt(); redraw(); return; }
  if (cmd.enter) cmd.enter(); else endCmd();
  refreshPrompt(); redraw();
}
function doEsc() {
  if (S.typed) { S.typed = ''; refreshPrompt(); return; }
  if (S.win) { S.win = null; redraw(); refreshPrompt(); return; }
  if (cmd) { endCmd(); msg('*Batal*'); return; }
  S.sel.clear(); onSelChange();
}

/* ---------- pembantu perintah ---------- */
const st = () => doc.settings;
const annoH = () => S.space ? st().textH : st().textH * st().scale;
function ghost(ents, m, out) { let k = 0; for (const e of ents) { out.push(C.xform(e, m)); if (++k > 1500) break; } }
function threePointArc(a, b, c) {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y)); if (Math.abs(d) < 1e-12) return null;
  const ux = ((a.x * a.x + a.y * a.y) * (b.y - c.y) + (b.x * b.x + b.y * b.y) * (c.y - a.y) + (c.x * c.x + c.y * c.y) * (a.y - b.y)) / d;
  const uy = ((a.x * a.x + a.y * a.y) * (c.x - b.x) + (b.x * b.x + b.y * b.y) * (a.x - c.x) + (c.x * c.x + c.y * c.y) * (b.x - a.x)) / d;
  const r = Math.hypot(a.x - ux, a.y - uy);
  let a1 = Math.atan2(a.y - uy, a.x - ux), a3 = Math.atan2(c.y - uy, c.x - ux), a2 = Math.atan2(b.y - uy, b.x - ux);
  const ccw = C.norm(a2 - a1) < C.norm(a3 - a1);
  if (!ccw) [a1, a3] = [a3, a1];
  return { t: 'A', cx: ux, cy: uy, r, a1: C.norm(a1), a2: C.norm(a3) };
}
function dimKind(p1, p2, p3) {
  const x0 = Math.min(p1.x, p2.x), x1 = Math.max(p1.x, p2.x), y0 = Math.min(p1.y, p2.y), y1 = Math.max(p1.y, p2.y);
  const ox = p3.x < x0 ? x0 - p3.x : p3.x > x1 ? p3.x - x1 : 0, oy = p3.y < y0 ? y0 - p3.y : p3.y > y1 ? p3.y - y1 : 0;
  if (oy > 0 && ox === 0) return 'H'; if (ox > 0 && oy === 0) return 'V';
  if (ox === 0 && oy === 0) return (x1 - x0) >= (y1 - y0) ? 'H' : 'V';
  return oy >= ox ? 'H' : 'V';
}
function cutters(e) {
  const b = index().boxes.get(e.id) || C.bbox(e), pad = Math.max(b[2] - b[0], b[3] - b[1]) * 0.01 + 1e-6;
  return index().query([b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad]).filter(o => o.id !== e.id && layerOn(o) && o.t !== 'T').map(o => o.t === 'D' ? C.dimGeom(o).lines.map(l => ({ k: 0, x1: l[0], y1: l[1], x2: l[2], y2: l[3] })) : C.prims(o));
}
function allBounds(e) { // untuk extend: semua objek terlihat
  return [...doc.ents.values()].filter(o => o.id !== e.id && inSp(o) && layerOn(o) && o.t !== 'T' && o.t !== 'D').map(o => C.prims(o));
}
function pickAt(p) { return hitEntity(p, S.lastTol || 16); }

/* ---------- daftar perintah ---------- */
const ALIAS = { L: 'LINE', GARIS: 'LINE', PL: 'PLINE', REC: 'RECTANG', RECTANGLE: 'RECTANG', C: 'CIRCLE', A: 'ARC', T: 'TEXT', DT: 'TEXT', MT: 'TEXT', MTEXT: 'TEXT', DTEXT: 'TEXT', DLI: 'DIMLINEAR', DAL: 'DIMALIGNED', DI: 'DIST', M: 'MOVE', CO: 'COPY', CP: 'COPY', RO: 'ROTATE', MI: 'MIRROR', SC: 'SCALE', O: 'OFFSET', TR: 'TRIM', EX: 'EXTEND', X: 'EXPLODE', E: 'ERASE', DEL: 'ERASE', F: 'FILLET', POL: 'POLYGON', AA: 'AREA', Z: 'ZOOM', ZE: 'ZOOM', LA: 'LAYER', PR: 'PROPERTIES', PROPS: 'PROPERTIES', LI: 'PROPERTIES', LIST: 'PROPERTIES', U: 'UNDO', ID: 'ID', XL: 'XLINE', ST: 'SETTINGS', MV: 'MVIEW', MS: 'MODEL', PS: 'LAYOUT', LO: 'LAYOUT' };
const CMDS = {
  LINE() {
    const pts = [], ids = [];
    return {
      label: 'LINE', get from() { return pts[pts.length - 1]; },
      prompt: () => pts.length ? 'Titik berikutnya (ketik panjang / @x,y / @L<sudut)' : 'Titik pertama',
      opts: () => pts.length >= 3 ? [['C', 'Tutup'], ['U', 'Urung']] : pts.length ? [['U', 'Urung']] : [],
      point(p) { if (pts.length) { const e = doc.add({ t: 'L', x1: pts[pts.length - 1].x, y1: pts[pts.length - 1].y, x2: p.x, y2: p.y }); ids.push(e.id); commit('LINE'); } pts.push(p); },
      opt(k) { if (k === 'U' && pts.length) { pts.pop(); const id = ids.pop(); if (id) { doc.remove(id); commit('LINE urung'); } } if (k === 'C' && pts.length >= 3) { this.point(pts[0]); endCmd(); } },
      preview(c, out) { if (pts.length) out.push({ t: 'L', x1: pts[pts.length - 1].x, y1: pts[pts.length - 1].y, x2: c.x, y2: c.y }); },
    };
  },
  XLINE() { msg('XLINE belum tersedia, pakai LINE yang panjang'); return null; },
  PLINE() {
    const pts = [];
    const finish = (closed) => { if (pts.length >= 2) { doc.add({ t: 'P', pts: pts.map(p => ({ x: p.x, y: p.y, b: 0 })), closed }); commit('PLINE'); } endCmd(); };
    return {
      label: 'PLINE', get from() { return pts[pts.length - 1]; },
      prompt: () => pts.length ? 'Titik berikutnya, Enter untuk selesai' : 'Titik awal',
      opts: () => pts.length >= 3 ? [['C', 'Tutup'], ['U', 'Urung'], ['ENTER', 'Selesai']] : pts.length >= 2 ? [['U', 'Urung'], ['ENTER', 'Selesai']] : [],
      point(p) { pts.push(p); }, opt(k) { if (k === 'U') pts.pop(); if (k === 'C') finish(true); },
      enter() { finish(false); },
      preview(c, out) { if (pts.length) out.push({ t: 'P', pts: pts.concat([c]).map(p => ({ x: p.x, y: p.y, b: 0 })), closed: false }); },
    };
  },
  RECTANG() {
    let a = null;
    const rect = (a, b) => ({ t: 'P', closed: true, pts: [[a.x, a.y], [b.x, a.y], [b.x, b.y], [a.x, b.y]].map(([x, y]) => ({ x, y, b: 0 })) });
    return { label: 'RECTANG', noOrtho: true, get from() { return a; }, prompt: () => a ? 'Sudut lawan (atau @panjang,lebar)' : 'Sudut pertama',
      point(p) { if (!a) a = p; else { doc.add(rect(a, p)); commit('RECTANG'); endCmd(); } },
      preview(c, out) { if (a) out.push(rect(a, c)); } };
  },
  POLYGON() {
    let n = LS.get('polyN', 6), c = null, inscribed = true;
    const make = (r, ang) => ({ t: 'P', closed: true, pts: [...Array(n)].map((_, i) => { const a = ang + i * TAU / n, rr = inscribed ? r : r / Math.cos(Math.PI / n); return { x: c.x + rr * Math.cos(a), y: c.y + rr * Math.sin(a), b: 0 }; }) });
    return { label: 'POLYGON', get from() { return c; }, prompt: () => c ? `Titik sudut / jari-jari (${inscribed ? 'di dalam' : 'di luar'} lingkaran)` : `Pusat poligon (${n} sisi, ketik angka untuk ubah sisi)`,
      opts: () => c ? [['I', 'Di dalam'], ['K', 'Di luar']] : [],
      num(v) { if (!c) { n = Math.max(3, Math.min(1024, Math.round(v))); LS.set('polyN', n); } else { doc.add(make(v, Math.PI / 2)); commit('POLYGON'); endCmd(); } },
      opt(k) { inscribed = k === 'I'; },
      point(p) { if (!c) c = p; else { doc.add(make(Math.hypot(p.x - c.x, p.y - c.y), Math.atan2(p.y - c.y, p.x - c.x))); commit('POLYGON'); endCmd(); } },
      preview(p, out) { if (c) out.push(make(Math.hypot(p.x - c.x, p.y - c.y), Math.atan2(p.y - c.y, p.x - c.x))); } };
  },
  CIRCLE() {
    let c = null, dia = false;
    const add = r => { if (r > 0) { doc.add({ t: 'C', cx: c.x, cy: c.y, r }); commit('CIRCLE'); } endCmd(); };
    return { label: 'CIRCLE', get from() { return c; }, prompt: () => c ? (dia ? 'Diameter' : 'Jari-jari (ketik angka atau ketuk titik)') : 'Titik pusat',
      opts: () => c ? [['D', dia ? 'Pakai jari-jari' : 'Pakai diameter']] : [],
      opt(k) { if (k === 'D') dia = !dia; },
      point(p) { if (!c) c = p; else add(Math.hypot(p.x - c.x, p.y - c.y) / (dia ? 2 : 1)); },
      num(v) { if (c) add(dia ? v / 2 : v); },
      preview(p, out) { if (c) out.push({ t: 'C', cx: c.x, cy: c.y, r: Math.hypot(p.x - c.x, p.y - c.y) / (dia ? 2 : 1) }); } };
  },
  ARC() {
    const pts = []; let mode = '3P';
    const mk = (c) => {
      if (mode === '3P') return pts.length === 2 ? threePointArc(pts[0], pts[1], c) : null;
      if (pts.length === 1) return { t: 'C', cx: pts[0].x, cy: pts[0].y, r: Math.hypot(c.x - pts[0].x, c.y - pts[0].y) };
      if (pts.length === 2) { const ce = pts[0], r = Math.hypot(pts[1].x - ce.x, pts[1].y - ce.y); return { t: 'A', cx: ce.x, cy: ce.y, r, a1: C.norm(Math.atan2(pts[1].y - ce.y, pts[1].x - ce.x)), a2: C.norm(Math.atan2(c.y - ce.y, c.x - ce.x)) }; }
      return null;
    };
    return { label: 'ARC', get from() { return pts[pts.length - 1]; },
      prompt: () => mode === '3P' ? ['Titik awal busur', 'Titik kedua busur', 'Titik akhir busur'][pts.length] : ['Pusat busur', 'Titik awal', 'Titik akhir (berlawanan jarum jam)'][pts.length],
      opts: () => pts.length === 0 ? [['C', mode === '3P' ? 'Pusat-awal-akhir' : '3 titik']] : [],
      opt(k) { if (k === 'C') mode = mode === '3P' ? 'CSE' : '3P'; },
      point(p) { if (pts.length < 2) { pts.push(p); return; } const a = mk(p); if (a && a.t === 'A') { doc.add(a); commit('ARC'); } endCmd(); },
      preview(c, out) { const a = mk(c); if (a) out.push(a); } };
  },
  TEXT() {
    return { label: 'TEXT', prompt: 'Titik sisip teks (kiri bawah)',
      point(p) { const e0 = { x: p.x, y: p.y }; endCmd(true); textDialog(null, e0); } };
  },
  DIMLINEAR() { return dimCmd(false); },
  DIMALIGNED() { return dimCmd(true); },
  DIST() {
    let a = null;
    return { label: 'DIST', get from() { return a; }, prompt: () => a ? 'Titik kedua' : 'Titik pertama',
      point(p) { if (!a) { a = p; return; } const dx = p.x - a.x, dy = p.y - a.y; msg(`Jarak = ${fmt(Math.hypot(dx, dy))} mm   ΔX = ${fmt(dx)}   ΔY = ${fmt(dy)}   Sudut = ${C.fmtNum(((deg(Math.atan2(dy, dx)) % 360) + 360) % 360, 2)}°`); endCmd(); },
      preview(c, out) { if (a) out.push({ t: 'L', x1: a.x, y1: a.y, x2: c.x, y2: c.y }); } };
  },
  ID() { return { label: 'ID', prompt: 'Tentukan titik', point(p) { msg(`X = ${fmt(p.x)}   Y = ${fmt(p.y)}`); endCmd(); } }; },
  AREA() {
    const pts = [];
    const report = (area, per) => msg(`Luas = ${fmt(area)} mm² (${C.fmtNum(area / 1e6, 3)} m²)   Keliling = ${fmt(per)} mm`);
    return { label: 'AREA', get from() { return pts[pts.length - 1]; }, prompt: () => pts.length ? 'Titik berikutnya, Enter untuk hitung' : 'Titik pertama, atau O untuk pilih objek',
      opts: () => pts.length ? [['ENTER', 'Hitung']] : [['O', 'Pilih objek']],
      get pickMode() { return this.obj; },
      opt(k) { if (k === 'O') this.obj = true; },
      pick(e) { report(C.polyArea(e), C.entLength(e)); endCmd(); },
      point(p) { pts.push(p); },
      enter() { if (pts.length >= 3) { const e = { t: 'P', closed: true, pts: pts.map(p => ({ x: p.x, y: p.y, b: 0 })) }; report(C.polyArea(e), C.entLength(e)); } endCmd(); },
      preview(c, out) { if (pts.length) out.push({ t: 'P', closed: true, pts: pts.concat([c]).map(p => ({ x: p.x, y: p.y, b: 0 })) }); } };
  },
  MOVE() { return xfCmd('MOVE', false); },
  COPY() { return xfCmd('COPY', true); },
  ROTATE() {
    let base = null, copy = false;
    const apply = a => { const m = C.M.rot(a, base.x, base.y); for (const e of selEnts()) { if (copy) doc.add(C.xform(e, m)); else doc.replace(e.id, C.xform(e, m)); } commit('ROTATE'); endCmd(); };
    return { label: 'ROTATE', needSel: true, get from() { return base; }, prompt: () => base ? 'Sudut putar (derajat, berlawanan jarum jam) atau ketuk titik' : 'Titik dasar',
      opts: () => base ? [['C', copy ? 'Salin: ya' : 'Salin: tidak']] : [], opt(k) { if (k === 'C') copy = !copy; },
      point(p) { if (!base) base = p; else apply(Math.atan2(p.y - base.y, p.x - base.x)); },
      num(v) { if (base) apply(v * Math.PI / 180); },
      preview(c, out) { if (base) ghost(selEnts(), C.M.rot(Math.atan2(c.y - base.y, c.x - base.x), base.x, base.y), out); } };
  },
  SCALE() {
    let base = null, ref = null;
    const apply = k => { if (!(k > 0)) return; const m = C.M.sc(k, base.x, base.y); for (const e of selEnts()) doc.replace(e.id, C.xform(e, m)); commit('SCALE'); endCmd(); };
    return { label: 'SCALE', needSel: true, get from() { return base; }, prompt: () => !base ? 'Titik dasar' : ref == null ? 'Faktor skala (ketik angka) atau R untuk referensi' : ref === 0 ? 'Panjang referensi' : 'Panjang baru',
      opts: () => base && ref == null ? [['R', 'Referensi']] : [], opt(k) { if (k === 'R') ref = 0; },
      point(p) { if (!base) base = p; else if (ref == null) apply(Math.hypot(p.x - base.x, p.y - base.y)); else if (ref > 0) apply(Math.hypot(p.x - base.x, p.y - base.y) / ref); },
      num(v) { if (!base) return; if (ref === 0) ref = v; else if (ref > 0) apply(v / ref); else apply(v); },
      preview(c, out) { if (base && ref == null) { const k = Math.hypot(c.x - base.x, c.y - base.y); if (k > 0) ghost(selEnts(), C.M.sc(k, base.x, base.y), out); } } };
  },
  MIRROR() {
    let a = null, b = null;
    const fin = del => { const m = C.M.mirror(a, b); for (const e of selEnts()) { if (del) doc.replace(e.id, C.xform(e, m)); else doc.add(C.xform(e, m)); } commit('MIRROR'); endCmd(); };
    return { label: 'MIRROR', needSel: true, get from() { return b ? null : a; }, prompt: () => !a ? 'Titik pertama garis cermin' : !b ? 'Titik kedua garis cermin' : 'Hapus objek asal? (Enter = Tidak)',
      opts: () => b ? [['Y', 'Ya, hapus'], ['N', 'Tidak']] : [], opt(k) { fin(k === 'Y'); }, enter() { if (b) fin(false); else endCmd(); },
      point(p) { if (!a) a = p; else if (!b) b = p; },
      preview(c, out) { if (a && !b && Math.hypot(c.x - a.x, c.y - a.y) > 1e-9) { out.push({ t: 'L', x1: a.x, y1: a.y, x2: c.x, y2: c.y }); ghost(selEnts(), C.M.mirror(a, c), out); } } };
  },
  OFFSET() {
    let d = null, ent = null;
    return { label: 'OFFSET', noOrtho: true, prompt: () => d == null ? `Jarak offset <${fmt(S.lastOffset)}>` : !ent ? 'Ketuk objek yang di-offset' : 'Ketuk sisi offset',
      get pickMode() { return d != null && !ent; },
      begin() { },
      num(v) { if (d == null && v > 0) { d = v; S.lastOffset = v; } },
      enter() { if (d == null) { d = S.lastOffset; } else endCmd(); },
      pick(e) { if (!'LCAP'.includes(e.t)) { msg('Offset hanya untuk garis, lingkaran, busur, polyline'); return; } ent = e; S.sel.clear(); S.sel.add(e.id); },
      point(p) { if (d == null) { d = Math.hypot(p.x - (this._p || p).x, p.y - (this._p || p).y); if (!this._p) { this._p = p; d = null; return; } S.lastOffset = d; return; } if (ent) { const o = C.offsetEnt(ent, d, p); if (o) { delete o.id; doc.add(o); commit('OFFSET'); } else msg('Offset tidak bisa untuk jarak ini'); ent = null; S.sel.clear(); } },
      preview(c, out) { if (ent && d) { const o = C.offsetEnt(ent, d, c); if (o) out.push(o); } },
      end() { S.sel.clear(); } };
  },
  TRIM() {
    return { label: 'TRIM', prompt: 'Ketuk bagian objek yang mau dipotong (Enter untuk selesai)', pickMode: true,
      pick(e, p) {
        const pieces = C.trimEnt(e, p, cutters(e));
        if (!pieces) { msg('Tidak ada perpotongan, tidak dipotong'); return; }
        doc.remove(e.id); for (const q of pieces) if (q) doc.add(q); commit('TRIM');
      } };
  },
  EXTEND() {
    return { label: 'EXTEND', prompt: 'Ketuk dekat ujung objek yang mau diperpanjang', pickMode: true,
      pick(e, p) { const o = C.extendEnt(e, p, allBounds(e)); if (!o) { msg('Tidak ada batas di arah itu'); return; } doc.replace(e.id, o); commit('EXTEND'); } };
  },
  FILLET() {
    let first = null, fp = null;
    return { label: 'FILLET', pickMode: true, prompt: () => `${first ? 'Ketuk garis kedua' : 'Ketuk garis pertama'} (R = ${fmt(S.filletR)})`,
      opts: () => [['R', 'Ubah radius']], opt(k) { if (k === 'R') this.wantR = true; },
      num(v) { if (v >= 0) { S.filletR = v; this.wantR = false; } },
      pick(e, p) {
        if (e.t !== 'L') { msg('Fillet hanya untuk garis'); return; }
        if (!first) { first = e; fp = p; S.sel.clear(); S.sel.add(e.id); return; }
        if (e.id === first.id) return;
        const r = C.filletLines(first, fp, e, p, S.filletR);
        if (!r) { msg('Fillet tidak bisa (garis sejajar atau radius terlalu besar)'); first = null; S.sel.clear(); return; }
        doc.replace(first.id, r.l1); doc.replace(e.id, r.l2); if (r.arc) doc.add(r.arc); commit('FILLET'); S.sel.clear(); endCmd();
      }, end() { S.sel.clear(); } };
  },
  EXPLODE() {
    return { label: 'EXPLODE', needSel: true, begin() { let n = 0; for (const e of selEnts()) { const parts = C.explodeEnt(e); if (!parts) continue; doc.remove(e.id); for (const q of parts) { delete q.id; doc.add(q); } n++; } commit('EXPLODE'); S.sel.clear(); msg(n + ' objek dipecah'); endCmd(); } };
  },
  ERASE() {
    return { label: 'ERASE', needSel: true, begin() { const n = S.sel.size; for (const id of S.sel) doc.remove(id); commit('ERASE'); S.sel.clear(); msg(n + ' objek dihapus'); endCmd(); } };
  },
  ZOOM() { zoomExt(); return null; },
  UNDO() { undo(); return null; },
  REDO() { redo(); return null; },
  LAYER() { openPanel('layers'); return null; },
  PROPERTIES() { openPanel('props'); return null; },
  SETTINGS() { openPanel('settings'); return null; },
  ORTHO() { toggle('ortho'); return null; },
  OSNAP() { openPanel('snapmenu'); return null; },
  SAVE() { saveDrawing(false); return null; }, DWGOUT() { exportDWG(); return null; }, SIMPANDWG() { exportDWG(); return null; }, SAVEAS() { saveDrawing(true); return null; },
  OPEN() { openPanel('files'); return null; }, NEW() { newDrawing(); return null; },
  GRIP() { return null; },
  LAYOUT() { if (!S.space) { if (doc.layouts.length) switchSpace(doc.layouts[0].name); else newLayout(); } else openPanel('layoutpanel'); return null; },
  MODEL() { switchSpace(null); return null; },
  MVIEW() {
    if (!S.space) { msg('Viewport dibuat di tab Layout. Ketuk tab Layout dulu'); return null; }
    let a = null;
    const mk = (p, q) => { const box = doc.extents(e => !e.sp && layerOn(e)), w = Math.abs(q.x - p.x), h = Math.abs(q.y - p.y); const has = isFinite(box[0]); const n = has ? C.fitScale(box, w * .95, h * .95) : 50; return { t: 'V', ly: doc.ensureLayer('VIEWPORT', 8).name, x1: Math.min(p.x, q.x), y1: Math.min(p.y, q.y), x2: Math.max(p.x, q.x), y2: Math.max(p.y, q.y), cx: has ? (box[0] + box[2]) / 2 : 0, cy: has ? (box[1] + box[3]) / 2 : 0, n }; };
    return { label: 'MVIEW', noOrtho: true, get from() { return a; }, prompt: () => a ? 'Sudut lawan viewport' : 'Sudut pertama viewport, atau F untuk isi kertas',
      opts: () => a ? [] : [['F', 'Isi kertas']],
      opt(k) { if (k === 'F') { const [pw, ph] = C.paperSize(doc.layoutOf(S.space)); const e = doc.add(mk({ x: 10, y: 10 }, { x: pw - 10, y: ph - 10 })); commit('MVIEW'); msg('Viewport skala 1:' + e.n); endCmd(); } },
      point(p) { if (!a) { a = p; return; } if (Math.abs(p.x - a.x) < 1 || Math.abs(p.y - a.y) < 1) { msg('Viewport terlalu kecil'); return; } const e = doc.add(mk(a, p)); commit('MVIEW'); msg('Viewport skala 1:' + e.n); endCmd(); },
      preview(c, out) { if (a) out.push({ t: 'P', closed: true, pts: [[a.x, a.y], [c.x, a.y], [c.x, c.y], [a.x, c.y]].map(([x, y]) => ({ x, y, b: 0 })) }); } };
  },
  VPAN() {
    const v = selEnts().find(e => e.t === 'V'); if (!v) { msg('Pilih satu viewport dulu'); return null; }
    let a = null;
    return { label: 'Geser isi viewport', noOrtho: true, get from() { return a; }, prompt: () => a ? 'Titik tujuan (isi viewport ikut bergeser)' : 'Titik awal di dalam viewport',
      point(p) { if (!a) { a = p; return; } const n = v.n || 1; doc.replace(v.id, Object.assign({}, v, { cx: v.cx - (p.x - a.x) * n, cy: v.cy - (p.y - a.y) * n })); commit('Geser viewport'); endCmd(); if ($('props').classList.contains('open')) showProps(); } };
  },
};
function dimCmd(aligned) {
  const pts = []; let force = null;
  const mk = c => {
    const [p1, p2] = pts, k = aligned ? 'A' : (force || dimKind(p1, p2, c));
    return { t: 'D', k, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, x3: c.x, y3: c.y, th: annoH(), as: annoH(), tick: !!st().tick, pr: st().dimPr };
  };
  return { label: aligned ? 'DIMALIGNED' : 'DIMLINEAR', get from() { return pts[pts.length - 1]; }, noOrtho: false,
    prompt: () => ['Titik asal garis bantu pertama', 'Titik asal garis bantu kedua', 'Letak garis dimensi'][pts.length],
    opts: () => !aligned && pts.length === 2 ? [['H', 'Horizontal'], ['V', 'Vertikal']] : [],
    opt(k) { force = k; },
    num(v) { if (pts.length === 2) { const d = mk(S.cur || pts[1]); const g = C.dimGeom(Object.assign({}, d)); const u = C.dimDir(d), n = { x: -u.y, y: u.x }; const side = ((S.cur.x - pts[0].x) * n.x + (S.cur.y - pts[0].y) * n.y) >= 0 ? 1 : -1; this.point({ x: pts[0].x + n.x * v * side, y: pts[0].y + n.y * v * side }); } },
    point(p) { if (pts.length < 2) { pts.push(p); return; } doc.add(mk(p)); commit('DIM'); endCmd(); },
    preview(c, out) { if (pts.length === 1) out.push({ t: 'L', x1: pts[0].x, y1: pts[0].y, x2: c.x, y2: c.y }); if (pts.length === 2) out.push(mk(c)); } };
}
function xfCmd(name, copy) {
  let base = null;
  return { label: name, needSel: true, get from() { return base; },
    prompt: () => base ? (copy ? 'Titik kedua (Enter untuk selesai)' : 'Titik kedua (atau @dx,dy)') : 'Titik dasar',
    point(p) {
      if (!base) { base = p; return; }
      const m = C.M.tr(p.x - base.x, p.y - base.y);
      for (const e of selEnts()) { if (copy) doc.add(C.xform(e, m)); else doc.replace(e.id, C.xform(e, m)); }
      commit(name); if (!copy) endCmd();
    },
    preview(c, out) { if (base) ghost(selEnts(), C.M.tr(c.x - base.x, c.y - base.y), out); } };
}
function gripCmd(gp) {
  return { name: 'GRIP', label: 'Grip', from: { x: gp.x, y: gp.y }, prompt: 'Ketuk titik baru untuk grip (Esc batal)',
    point(p) { doc.replace(gp.e.id, gripApply(gp, p)); commit('Grip'); endCmd(); },
    preview(c, out) { out.push(gripApply(gp, c)); } };
}

/* ---------- undo / zoom ---------- */
function fixLayouts() { for (const e of doc.ents.values()) if (e.sp && !doc.layoutOf(e.sp)) doc.layouts.push({ name: e.sp, paper: 'A3', portrait: false }); renderTabs(); }
function undo() { if (cmd) endCmd(true); const l = doc.doUndo(); msg(l ? 'Urung: ' + l : 'Tidak ada yang diurungkan'); fixLayouts(); pruneSel(); redraw(); autosave(); }
function redo() { if (cmd) endCmd(true); const l = doc.doRedo(); msg(l ? 'Ulang: ' + l : 'Tidak ada yang diulang'); fixLayouts(); pruneSel(); redraw(); autosave(); }
function pruneSel() { for (const id of [...S.sel]) if (!doc.ents.has(id)) S.sel.delete(id); refreshPrompt(); }
function zoomExt() {
  const b = doc.extents(e => inSp(e) && layerOn(e));
  if (S.space) { const L = doc.layoutOf(S.space); if (L) { const [pw, ph] = C.paperSize(L); C.ext(b, 0, 0); C.ext(b, pw, ph); } } if (!isFinite(b[0])) { view.x = 0; view.y = 0; view.s = 0.5; redraw(); return; }
  const w = Math.max(b[2] - b[0], 1), h = Math.max(b[3] - b[1], 1);
  view.x = (b[0] + b[2]) / 2; view.y = (b[1] + b[3]) / 2; view.s = Math.min(W / w, H / h) * 0.9; redraw();
}
function zoomAt(sx, sy, f) {
  const w = toW(sx, sy); view.s = Math.min(Math.max(view.s * f, 1e-7), 1e5);
  view.x = w.x - (sx - W / 2) / view.s; view.y = w.y + (sy - H / 2) / view.s; redraw();
}

/* ---------- pointer: jari, Pencil, mouse ---------- */
const ptrs = new Map(); let gesture = null, tapCount2 = null;
function scrPt(ev) { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }
function hover(sp, tol) { S.scr = sp; S.cur = (cmd && !cmd.selecting && !cmd.pickMode) ? resolvePoint(sp.x, sp.y, tol) : toW(sp.x, sp.y); if (!cmd || cmd.selecting || cmd.pickMode) S.snap = null; if (S.win) S.win.b = S.cur; updateCoords(); redraw(); }
function updateCoords() { if (S.cur) $('stXY').textContent = `${fmt(S.cur.x)}, ${fmt(S.cur.y)}`; }
function tapAt(sp, tol) {
  S.lastTol = tol;
  if (cmd && !cmd.selecting && !cmd.pickMode) { const p = resolvePoint(sp.x, sp.y, tol); S.cur = p; inputPoint(p); return; }
  const w = toW(sp.x, sp.y);
  if (cmd && cmd.pickMode && !cmd.selecting) { const e = pickAt(w); if (e) { if (layerLocked(e)) { msg('Layer terkunci'); return; } cmd.pick(e, w); refreshPrompt(); redraw(); } else msg('Tidak ada objek di situ'); return; }
  if (!cmd && S.sel.size && !S.win) { const gp = hitGrip(sp.x, sp.y, Math.max(tol * .6, 12)); if (gp) { cmd = gripCmd(gp); S.cur = { x: gp.x, y: gp.y }; refreshPrompt(); redraw(); return; } }
  selTap(w, tol);
}
cv.addEventListener('pointerdown', ev => {
  ev.preventDefault(); cv.setPointerCapture(ev.pointerId);
  const sp = scrPt(ev); const t = ev.pointerType;
  ptrs.set(ev.pointerId, { sp, start: sp, t, time: performance.now(), moved: false });
  if (t === 'mouse' && ev.button === 2) { doEnter(); ptrs.delete(ev.pointerId); return; }
  if (t === 'mouse' && ev.button === 1) { gesture = { kind: 'pan', id: ev.pointerId, last: sp }; return; }
  const touches = [...ptrs.values()].filter(p => p.t === 'touch');
  if (t === 'touch' && touches.length >= 2) {
    clearTimeout(gesture && gesture.timer);
    const [a, b] = touches; gesture = { kind: 'pinch', last: [a.sp, b.sp], time: performance.now(), moved: false, n: touches.length };
    S.showCursor = false; return;
  }
  const gp0 = (!cmd && S.sel.size) ? hitGrip(sp.x, sp.y, t === 'touch' ? 20 : 12) : null;
  if (gp0) { cmd = gripCmd(gp0); S.cur = { x: gp0.x, y: gp0.y }; refreshPrompt(); gesture = { kind: 'grip', id: ev.pointerId, t }; S.showCursor = true; redraw(); return; }
  if (t === 'touch') {
    gesture = { kind: 'touch', id: ev.pointerId, last: sp, precise: false };
    gesture.timer = setTimeout(() => { if (gesture && gesture.kind === 'touch' && !gesture.pan) { gesture.precise = true; S.showCursor = true; hover({ x: sp.x, y: sp.y - 70 }, 14); } }, 320);
  } else { gesture = { kind: 'pen', id: ev.pointerId, last: sp }; S.showCursor = true; hover(sp, t === 'pen' ? 14 : 10); }
});
cv.addEventListener('pointermove', ev => {
  const sp = scrPt(ev), p = ptrs.get(ev.pointerId);
  if (!p) { if (ev.pointerType !== 'touch') { S.showCursor = true; hover(sp, ev.pointerType === 'pen' ? 14 : 10); } return; }
  const prev = p.sp; p.sp = sp; if (Math.hypot(sp.x - p.start.x, sp.y - p.start.y) > 8) p.moved = true;
  if (!gesture) return;
  if (gesture.kind === 'pan' && gesture.id === ev.pointerId) { view.x -= (sp.x - gesture.last.x) / view.s; view.y += (sp.y - gesture.last.y) / view.s; gesture.last = sp; redraw(); return; }
  if (gesture.kind === 'pinch') {
    const touches = [...ptrs.values()].filter(q => q.t === 'touch'); if (touches.length < 2) return;
    const [a, b] = touches, [la, lb] = gesture.last;
    const m0 = { x: (la.x + lb.x) / 2, y: (la.y + lb.y) / 2 }, m1 = { x: (a.sp.x + b.sp.x) / 2, y: (a.sp.y + b.sp.y) / 2 };
    const d0 = Math.hypot(la.x - lb.x, la.y - lb.y), d1 = Math.hypot(a.sp.x - b.sp.x, a.sp.y - b.sp.y);
    if (Math.abs(d1 - d0) > 1 || Math.hypot(m1.x - m0.x, m1.y - m0.y) > 1) gesture.moved = gesture.moved || Math.abs(d1 - d0) > 6 || Math.hypot(m1.x - m0.x, m1.y - m0.y) > 6;
    view.x -= (m1.x - m0.x) / view.s; view.y += (m1.y - m0.y) / view.s;
    if (d0 > 10) zoomAt(m1.x, m1.y, d1 / d0);
    gesture.last = [a.sp, b.sp]; redraw(); return;
  }
  if (gesture.kind === 'grip' && gesture.id === ev.pointerId) { if (p.moved) hover(sp, gesture.t === 'touch' ? 22 : 12); return; }
  if (gesture.kind === 'touch' && gesture.id === ev.pointerId) {
    if (gesture.precise) { hover({ x: sp.x, y: sp.y - 70 }, 14); return; }
    if (p.moved) { clearTimeout(gesture.timer); gesture.pan = true; view.x -= (sp.x - prev.x) / view.s; view.y += (sp.y - prev.y) / view.s; redraw(); }
    return;
  }
  if (gesture.kind === 'pen' && gesture.id === ev.pointerId) {
    if (p.moved && (!cmd || cmd.selecting) && !S.win && !hitGrip(p.start.x, p.start.y, 12)) { gesture.drag = true; }
    if (gesture.drag) { if (!S.win || !S.win.drag) S.win = { a: toW(p.start.x, p.start.y), b: null, drag: true }; S.win.b = toW(sp.x, sp.y); redraw(); }
    else hover(sp, ev.pointerType === 'pen' ? 14 : 10);
  }
});
function endPtr(ev, cancel) {
  const p = ptrs.get(ev.pointerId); ptrs.delete(ev.pointerId); if (!p || !gesture) return;
  const sp = scrPt(ev);
  if (gesture.kind === 'pinch') {
    const left = [...ptrs.values()].filter(q => q.t === 'touch');
    if (!left.length) {
      if (!gesture.moved && performance.now() - gesture.time < 300 && !cancel) { if (gesture.n >= 3) redo(); else undo(); }
      gesture = null;
    }
    return;
  }
  if (gesture.kind === 'pan') { gesture = null; return; }
  if (gesture.kind === 'grip' && gesture.id === ev.pointerId) { const g = gesture; gesture = null; if (!cancel && p.moved && cmd && cmd.name === 'GRIP') tapAt(sp, g.t === 'touch' ? 22 : 12); S.showCursor = g.t !== 'touch'; redraw(); return; }
  if (gesture.kind === 'touch' && gesture.id === ev.pointerId) {
    clearTimeout(gesture.timer); const g = gesture; gesture = null;
    if (cancel) return;
    if (g.precise) { tapAt({ x: sp.x, y: sp.y - 70 }, 14); S.showCursor = false; redraw(); return; }
    if (!g.pan) { S.cur = toW(sp.x, sp.y); tapAt(sp, 26); S.showCursor = false; redraw(); }
    return;
  }
  if (gesture.kind === 'pen' && gesture.id === ev.pointerId) {
    const g = gesture; gesture = null; if (cancel) return;
    if (g.drag && S.win) { const n = selectWindow(S.win.a, toW(sp.x, sp.y)); S.win = null; if (!n && !cmd) S.sel.clear(); onSelChange(); return; }
    tapAt(sp, p.t === 'pen' ? 14 : 10);
  }
}
cv.addEventListener('pointerup', e => endPtr(e, false));
cv.addEventListener('pointercancel', e => endPtr(e, true));
cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && !ptrs.has(e.pointerId)) { S.showCursor = false; redraw(); } });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); const sp = scrPt(e); if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaMode === 0 && !e.shiftKey) zoomAt(sp.x, sp.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018))); else { view.x += e.deltaX / view.s; view.y -= e.deltaY / view.s; redraw(); } }, { passive: false });
for (const n of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.target === cv || e.touches.length > 1) e.preventDefault(); }, { passive: false });

/* ---------- keyboard fisik & keypad ---------- */
window.addEventListener('keydown', e => {
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT')) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveDrawing(false); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); for (const x of doc.ents.values()) if (inSp(x) && layerOn(x) && !layerLocked(x)) S.sel.add(x.id); onSelChange(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'F8') { e.preventDefault(); toggle('ortho'); return; }
  if (e.key === 'F3') { e.preventDefault(); toggle('osnap'); return; }
  if (e.key === 'F7') { e.preventDefault(); toggle('grid'); return; }
  if (e.key === 'F9') { e.preventDefault(); toggle('gsnap'); return; }
  if (e.key === 'Escape') { e.preventDefault(); doEsc(); return; }
  if (e.key === 'Enter' || (e.key === ' ' && !cmd?.textMode)) { e.preventDefault(); doEnter(); return; }
  if (e.key === 'Backspace') { e.preventDefault(); S.typed = S.typed.slice(0, -1); refreshPrompt(); return; }
  if (e.key === 'Delete') { e.preventDefault(); if (S.sel.size && !cmd) startCmd('ERASE'); return; }
  if (e.key.length === 1) { e.preventDefault(); S.typed += e.key.toUpperCase(); refreshPrompt(); }
});
const tIn = $('typed');
tIn.addEventListener('input', () => {
  const v = tIn.value;
  if (/\s$/.test(v) && !(cmd && cmd.textMode)) { S.typed = v.trim(); tIn.value = S.typed; doEnter(); return; }
  S.typed = v; refreshPrompt();
});
tIn.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); S.typed = tIn.value; doEnter(); return; }
  if (e.key === 'Escape') { e.preventDefault(); doEsc(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !tIn.value) { e.preventDefault(); e.shiftKey ? redo() : undo(); }
});
$('btnEnter').onclick = doEnter; $('btnEsc').onclick = doEsc;
$('btnType').onclick = () => { tIn.focus(); try { tIn.setSelectionRange(tIn.value.length, tIn.value.length); } catch (e) { } };


/* ---------- toggle status ---------- */
function toggle(k) {
  if (k === 'ortho') { S.ortho = !S.ortho; LS.set('ortho', S.ortho); msg('Ortho ' + (S.ortho ? 'aktif' : 'mati')); }
  if (k === 'osnap') { S.osnap = !S.osnap; msg('Osnap ' + (S.osnap ? 'aktif' : 'mati')); }
  if (k === 'grid') { S.gridShow = !S.gridShow; LS.set('grid', S.gridShow); }
  if (k === 'gsnap') { S.gsnap = !S.gsnap; msg('Snap grid ' + (S.gsnap ? 'aktif (' + (st().snapStep || 10) + ' mm)' : 'mati')); }
  syncStatus(); redraw();
}
function syncStatus() { $('tgOrtho').classList.toggle('on', S.ortho); $('tgOsnap').classList.toggle('on', S.osnap); $('tgGrid').classList.toggle('on', S.gridShow); $('tgSnap').classList.toggle('on', S.gsnap); }
$('tgOrtho').onclick = () => toggle('ortho'); $('tgOsnap').onclick = () => toggle('osnap'); $('tgGrid').onclick = () => toggle('grid'); $('tgSnap').onclick = () => toggle('gsnap');
$('tgOsnapMenu').onclick = () => openPanel('snapmenu');
document.querySelectorAll('[data-cmd]').forEach(b => b.addEventListener('click', () => { if (cmd && cmd.name === b.dataset.cmd) { doEsc(); return; } startCmd(b.dataset.cmd); }));
$('btnUndo').onclick = undo; $('btnRedo').onclick = redo; $('btnZoom').onclick = zoomExt;

/* ---------- panel ---------- */
function openPanel(id) {
  document.querySelectorAll('.panel.open').forEach(p => { if (p.id !== id) p.classList.remove('open'); });
  const p = $(id); p.classList.add('open');
  ({ layers: renderLayers, props: showProps, settings: renderSettings, snapmenu: renderSnapMenu, files: renderFiles, filemenu: () => { }, layoutpanel: renderLayoutPanel, pdfopt: renderPdfOpt })[id]();
}
function closePanels() { document.querySelectorAll('.panel.open').forEach(p => p.classList.remove('open')); }
document.querySelectorAll('.panel .close').forEach(b => b.onclick = closePanels);
$('btnLayers').onclick = () => openPanel('layers'); $('btnProps').onclick = () => openPanel('props'); $('btnSettings').onclick = () => openPanel('settings'); $('btnFile').onclick = () => openPanel('filemenu');
const PALETTE = [7, 1, 2, 3, 4, 5, 6, 8, 9, 30, 40, 140, 150, 200, 210, 250, 252, 254];
function colorPicker(cur, cb, allowBylayer) {
  const box = $('colorpick'); box.innerHTML = ''; box.classList.add('open');
  const add = (c, label) => { const b = document.createElement('button'); b.className = 'sw' + (c === cur ? ' cur' : ''); b.style.background = c === 256 ? 'linear-gradient(135deg,#888 50%,#444 50%)' : C.aciColor(c); b.title = label || ('Warna ' + c); b.textContent = c === 256 ? 'BL' : c; b.onclick = () => { box.classList.remove('open'); cb(c); }; box.appendChild(b); };
  if (allowBylayer) add(256, 'ByLayer'); PALETTE.forEach(c => add(c));
  const inp = document.createElement('input'); inp.type = 'number'; inp.min = 1; inp.max = 255; inp.placeholder = 'ACI 1-255'; inp.onchange = () => { const v = +inp.value; if (v >= 1 && v <= 255) { box.classList.remove('open'); cb(v); } }; box.appendChild(inp);
  const x = document.createElement('button'); x.className = 'chip'; x.textContent = 'Batal'; x.onclick = () => box.classList.remove('open'); box.appendChild(x);
}
function renderLayers() {
  const list = $('layerList'); list.innerHTML = '';
  const counts = new Map(); for (const e of doc.ents.values()) counts.set(e.ly, (counts.get(e.ly) || 0) + 1);
  for (const l of doc.layers) {
    const row = document.createElement('div'); row.className = 'lrow' + (l.name === doc.cur ? ' cur' : '');
    const cur = document.createElement('button'); cur.className = 'ico'; cur.textContent = l.name === doc.cur ? '●' : '○'; cur.title = 'Jadikan layer aktif'; cur.onclick = () => { doc.cur = l.name; if (l.on === false) l.on = true; renderLayers(); syncLayerBtn(); redraw(); autosave(); };
    const sw = document.createElement('button'); sw.className = 'sw'; sw.style.background = C.aciColor(l.color); sw.onclick = () => colorPicker(l.color, c => { l.color = c; renderLayers(); syncLayerBtn(); redraw(); autosave(); });
    const nm = document.createElement('button'); nm.className = 'lname'; nm.textContent = l.name; nm.onclick = () => { if (l.name === '0') return; askText('Nama layer baru', l.name, v => { v = (v || '').trim(); if (!v || doc.layer(v)) return; for (const e of [...doc.ents.values()]) if (e.ly === l.name) doc.replace(e.id, Object.assign({}, e, { ly: v })); commit('Ganti nama layer'); if (doc.cur === l.name) doc.cur = v; l.name = v; renderLayers(); syncLayerBtn(); }); };
    const cnt = document.createElement('span'); cnt.className = 'cnt'; cnt.textContent = counts.get(l.name) || 0;
    const on = document.createElement('button'); on.className = 'ico' + (l.on === false ? ' off' : ''); on.textContent = l.on === false ? 'Mati' : 'Nyala'; on.onclick = () => { l.on = l.on === false; if (!l.on && doc.cur === l.name) msg('Layer aktif dimatikan'); renderLayers(); redraw(); autosave(); };
    const lk = document.createElement('button'); lk.className = 'ico' + (l.lock ? ' off' : ''); lk.textContent = l.lock ? 'Kunci' : 'Buka'; lk.onclick = () => { l.lock = !l.lock; renderLayers(); autosave(); };
    const del = document.createElement('button'); del.className = 'ico'; del.textContent = 'Hapus'; del.onclick = () => { if (l.name === '0' || l.name === doc.cur) { msg('Layer 0 dan layer aktif tidak bisa dihapus'); return; } if (counts.get(l.name)) { msg('Layer masih berisi objek'); return; } doc.layers = doc.layers.filter(x => x !== l); renderLayers(); autosave(); };
    row.append(cur, sw, nm, cnt, on, lk, del); list.appendChild(row);
  }
}
$('btnLayerAdd').onclick = () => askText('Nama layer', 'Layer' + doc.layers.length, v => { v = (v || '').trim(); if (!v) return; if (doc.layer(v)) { msg('Layer sudah ada'); return; } doc.layers.push({ name: v, color: PALETTE[doc.layers.length % PALETTE.length], on: true, lock: false }); doc.cur = v; renderLayers(); syncLayerBtn(); autosave(); });
$('btnSelToLayer').onclick = () => { if (!S.sel.size) { msg('Pilih objek dulu'); return; } for (const e of selEnts()) doc.replace(e.id, Object.assign({}, e, { ly: doc.cur })); commit('Pindah layer'); renderLayers(); redraw(); };
function syncLayerBtn() { const l = doc.layer(doc.cur) || { name: '0', color: 7 }; $('layerName').textContent = l.name; $('layerSw').style.background = C.aciColor(l.color); }

function showProps() {
  const box = $('propBody'), ents = selEnts(); box.innerHTML = '';
  if (!ents.length) { box.innerHTML = '<p class="muted">Belum ada objek terpilih. Ketuk objek atau buat jendela seleksi.</p>'; return; }
  const row = (k, v) => { const r = document.createElement('div'); r.className = 'prow'; const a = document.createElement('span'); a.textContent = k; const b = document.createElement('b'); b.textContent = v; r.append(a, b); box.appendChild(r); };
  const names = { L: 'Garis', P: 'Polyline', C: 'Lingkaran', A: 'Busur', T: 'Teks', D: 'Dimensi', V: 'Viewport' };
  if (ents.length > 1) { const by = {}; ents.forEach(e => by[names[e.t]] = (by[names[e.t]] || 0) + 1); row('Terpilih', ents.length + ' objek'); row('Jenis', Object.entries(by).map(([k, v]) => k + ' ' + v).join(', ')); row('Total panjang', fmt(ents.reduce((s, e) => s + C.entLength(e), 0)) + ' mm'); }
  else {
    const e = ents[0]; row('Jenis', names[e.t]);
    if (e.t === 'L') { row('Panjang', fmt(C.entLength(e)) + ' mm'); row('Sudut', C.fmtNum(((deg(Math.atan2(e.y2 - e.y1, e.x2 - e.x1)) % 360) + 360) % 360, 2) + '°'); row('ΔX / ΔY', fmt(e.x2 - e.x1) + ' / ' + fmt(e.y2 - e.y1)); row('Awal', fmt(e.x1) + ', ' + fmt(e.y1)); row('Akhir', fmt(e.x2) + ', ' + fmt(e.y2)); }
    if (e.t === 'C') { row('Pusat', fmt(e.cx) + ', ' + fmt(e.cy)); row('Jari-jari', fmt(e.r)); row('Diameter', fmt(e.r * 2)); row('Keliling', fmt(C.entLength(e))); row('Luas', fmt(C.polyArea(e)) + ' mm²'); }
    if (e.t === 'A') { row('Pusat', fmt(e.cx) + ', ' + fmt(e.cy)); row('Jari-jari', fmt(e.r)); row('Sudut awal/akhir', C.fmtNum(deg(e.a1), 2) + '° / ' + C.fmtNum(deg(e.a2), 2) + '°'); row('Panjang busur', fmt(C.entLength(e))); }
    if (e.t === 'P') { row('Titik', e.pts.length); row('Tertutup', e.closed ? 'Ya' : 'Tidak'); row('Panjang', fmt(C.entLength(e)) + ' mm'); if (e.closed) row('Luas', fmt(C.polyArea(e)) + ' mm² (' + C.fmtNum(C.polyArea(e) / 1e6, 3) + ' m²)'); }
    if (e.t === 'T') { row('Isi', e.s); row('Tinggi', fmt(e.h)); row('Rotasi', C.fmtNum(deg(e.rot || 0), 2) + '°'); const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Ubah teks'; b.onclick = () => textDialog(e); box.appendChild(b); }
    if (e.t === 'D') { row('Nilai', C.fmtNum(C.dimValue(e), 2) + ' mm'); row('Tinggi teks', fmt(e.th)); const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Ganti teks dimensi'; b.onclick = () => askText('Teks dimensi (<> = nilai ukur, kosong = otomatis)', e.txt || '', v => { if (v == null) return; doc.replace(e.id, Object.assign({}, e, { txt: v.trim() })); commit('Teks dimensi'); showProps(); }); box.appendChild(b); }
    if (e.t === 'V') {
      row('Ukuran di kertas', fmt(e.x2 - e.x1) + ' x ' + fmt(e.y2 - e.y1) + ' mm'); row('Pusat gambar', fmt(e.cx) + ', ' + fmt(e.cy));
      const r = document.createElement('div'); r.className = 'prow'; const a = document.createElement('span'); a.textContent = 'Skala 1 :';
      const sel = document.createElement('select'); const list = C.STD_SCALES.includes(e.n) ? C.STD_SCALES : C.STD_SCALES.concat([e.n]).sort((x, y) => x - y);
      for (const n of list) { const o = document.createElement('option'); o.value = n; o.textContent = '1:' + C.fmtNum(n, 2); if (n === e.n) o.selected = true; sel.appendChild(o); }
      const o2 = document.createElement('option'); o2.value = 'x'; o2.textContent = 'Ketik sendiri…'; sel.appendChild(o2);
      const setN = n => { if (!(n > 0)) return; doc.replace(e.id, Object.assign({}, e, { n })); commit('Skala viewport'); showProps(); redraw(); };
      sel.onchange = () => { if (sel.value === 'x') askText('Skala 1 : berapa?', String(e.n), v => setN(+v)); else setN(+sel.value); };
      r.append(a, sel); box.appendChild(r);
      const b1 = document.createElement('button'); b1.className = 'btn'; b1.textContent = 'Pas ke seluruh gambar model'; b1.onclick = () => { const bx = doc.extents(x => !x.sp && layerOn(x)); if (!isFinite(bx[0])) { msg('Model masih kosong'); return; } doc.replace(e.id, Object.assign({}, e, { cx: (bx[0] + bx[2]) / 2, cy: (bx[1] + bx[3]) / 2, n: C.fitScale(bx, (e.x2 - e.x1) * .95, (e.y2 - e.y1) * .95) })); commit('Pas viewport'); showProps(); redraw(); }; box.appendChild(b1);
      const b2 = document.createElement('button'); b2.className = 'btn'; b2.textContent = 'Geser isi viewport'; b2.onclick = () => { closePanels(); startCmd('VPAN'); }; box.appendChild(b2);
      const b3 = document.createElement('button'); b3.className = 'btn'; b3.textContent = 'Atur pusat gambar (X,Y)'; b3.onclick = () => askText('Pusat gambar model di viewport (X,Y dalam mm)', fmt(e.cx) + ',' + fmt(e.cy), v => { const m = String(v || '').split(',').map(Number); if (m.length === 2 && m.every(isFinite)) { doc.replace(e.id, Object.assign({}, e, { cx: m[0], cy: m[1] })); commit('Pusat viewport'); showProps(); redraw(); } }); box.appendChild(b3);
      const lb = document.createElement('label'); lb.className = 'chk'; const ck = document.createElement('input'); ck.type = 'checkbox'; ck.checked = !!e.hide; ck.onchange = () => { doc.replace(e.id, Object.assign({}, e, { hide: ck.checked })); commit('Bingkai viewport'); redraw(); }; lb.append(ck, document.createTextNode(' Sembunyikan garis bingkai saat dicetak')); box.appendChild(lb);
    }
    if (e.t === 'P' && !e.closed && e.pts.length > 2) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Tutup polyline'; b.onclick = () => { doc.replace(e.id, Object.assign({}, e, { closed: true })); commit('Tutup'); showProps(); }; box.appendChild(b); }
  }
  // layer & warna
  const lr = document.createElement('div'); lr.className = 'prow';
  const ll = document.createElement('span'); ll.textContent = 'Layer'; const sel = document.createElement('select');
  const lys = new Set(ents.map(e => e.ly));
  if (lys.size > 1) { const o = document.createElement('option'); o.textContent = '(campuran)'; o.value = ''; sel.appendChild(o); }
  for (const l of doc.layers) { const o = document.createElement('option'); o.value = l.name; o.textContent = l.name; if (lys.size === 1 && lys.has(l.name)) o.selected = true; sel.appendChild(o); }
  sel.onchange = () => { if (!sel.value) return; for (const e of selEnts()) doc.replace(e.id, Object.assign({}, e, { ly: sel.value })); commit('Layer'); redraw(); };
  lr.append(ll, sel); box.appendChild(lr);
  const cb = document.createElement('button'); cb.className = 'btn'; const co = ents[0].co == null ? 256 : ents[0].co; cb.textContent = 'Warna: ' + (co === 256 ? 'ByLayer' : co); cb.onclick = () => colorPicker(co, c => { for (const e of selEnts()) doc.replace(e.id, Object.assign({}, e, { co: c })); commit('Warna'); showProps(); redraw(); }, true); box.appendChild(cb);
}
function renderSettings() {
  const s = st();
  $('setScale').value = s.scale; $('setTextH').value = s.textH; $('setDimPr').value = s.dimPr; $('setTick').checked = !!s.tick; $('setLight').checked = S.light; $('setSnapStep').value = s.snapStep || 10;
  $('setInfo').textContent = `Tinggi teks dan dimensi di gambar = ${fmt(annoH())} mm (skala 1:${s.scale}).`;
}
for (const id of ['setScale', 'setTextH', 'setDimPr', 'setTick', 'setLight', 'setSnapStep']) $(id).addEventListener('change', () => {
  const s = st(); s.scale = Math.max(0.0001, +$('setScale').value || 1); s.textH = Math.max(0.01, +$('setTextH').value || 2.5); s.dimPr = +$('setDimPr').value || 0; s.tick = $('setTick').checked; s.snapStep = Math.max(0.001, +$('setSnapStep').value || 10);
  S.light = $('setLight').checked; LS.set('light', S.light); document.body.classList.toggle('light', S.light); renderSettings(); redraw(); autosave();
});
function renderSnapMenu() {
  const box = $('snapList'); box.innerHTML = '';
  const names = { end: 'Endpoint (ujung)', mid: 'Midpoint (tengah)', cen: 'Center (pusat)', int: 'Intersection (potong)', per: 'Perpendicular (tegak lurus)', qua: 'Quadrant (kuadran)', ins: 'Insert (titik teks)', nea: 'Nearest (terdekat)' };
  for (const k of Object.keys(names)) { const l = document.createElement('label'); l.className = 'chk'; const c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!S.modes[k]; c.onchange = () => { S.modes[k] = c.checked ? 1 : 0; LS.set('modes', S.modes); }; l.append(c, document.createTextNode(' ' + names[k])); box.appendChild(l); }
}

/* ---------- dialog ---------- */
function askText(title, def, cb, ph) {
  const d = $('dlg'); $('dlgTitle').textContent = title; const inp = $('dlgInput'); inp.value = def || ''; inp.placeholder = ph || ''; d.classList.add('open');
  setTimeout(() => { inp.focus(); inp.select(); }, 30);
  const done = v => { d.classList.remove('open'); $('dlgOk').onclick = $('dlgCancel').onclick = inp.onkeydown = null; cb(v); };
  $('dlgOk').onclick = () => done(inp.value); $('dlgCancel').onclick = () => done(null);
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); done(inp.value); } if (e.key === 'Escape') done(null); };
}
function textDialog(ent, at) {
  const d = $('tdlg'); d.classList.add('open');
  $('tdText').value = ent ? ent.s : ''; $('tdH').value = C.fmtNum(ent ? ent.h : annoH(), 3); $('tdRot').value = ent ? C.fmtNum(deg(ent.rot || 0), 2) : 0; $('tdAlign').value = ent ? String(ent.ha || 0) + (ent.va || 0) : '00';
  setTimeout(() => $('tdText').focus(), 30);
  $('tdOk').onclick = () => {
    const s = $('tdText').value.replace(/\r/g, ''); d.classList.remove('open'); if (!s.trim()) return;
    const a = $('tdAlign').value, o = { t: 'T', s, h: Math.max(0.01, +$('tdH').value || annoH()), rot: (+$('tdRot').value || 0) * Math.PI / 180, ha: +a[0], va: +a[1] };
    if (ent) doc.replace(ent.id, Object.assign({}, ent, o)); else doc.add(Object.assign(o, { x: at.x, y: at.y }));
    commit('TEXT'); if (ent) showProps(); redraw();
  };
  $('tdCancel').onclick = () => d.classList.remove('open');
}

/* ---------- penyimpanan ---------- */
const store = {
  db: null,
  async open() { if (this.db !== null) return this.db; try { this.db = await new Promise((res, rej) => { const r = indexedDB.open('cadipad', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); } catch (e) { this.db = false; } return this.db; },
  mem: new Map(),
  async tx(mode, fn) { const db = await this.open(); if (!db) return fn(null); return new Promise((res, rej) => { const t = db.transaction('files', mode), s = t.objectStore('files'); const r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); },
  async put(k, v) { try { return await this.tx('readwrite', s => s ? s.put(v, k) : this.mem.set(k, v)); } catch (e) { this.mem.set(k, v); } },
  async get(k) { try { const db = await this.open(); if (!db) return this.mem.get(k); return await new Promise(res => { const r = db.transaction('files').objectStore('files').get(k); r.onsuccess = () => res(r.result); r.onerror = () => res(undefined); }); } catch (e) { return this.mem.get(k); } },
  async del(k) { try { return await this.tx('readwrite', s => s ? s.delete(k) : this.mem.delete(k)); } catch (e) { this.mem.delete(k); } },
  async keys() { try { const db = await this.open(); if (!db) return [...this.mem.keys()]; return await new Promise(res => { const r = db.transaction('files').objectStore('files').getAllKeys(); r.onsuccess = () => res(r.result); r.onerror = () => res([]); }); } catch (e) { return [...this.mem.keys()]; } },
};
let saveT = null;
function autosave() { clearTimeout(saveT); saveT = setTimeout(() => { store.put('__auto__', { name: S.fileName, data: doc.toJSON(), t: Date.now() }); }, 800); $('fileName').textContent = S.fileName; }
async function saveDrawing(as) {
  closePanels();
  const go = async name => { S.fileName = name; await store.put('f:' + name, { name, data: doc.toJSON(), t: Date.now() }); $('fileName').textContent = name; msg('Tersimpan di ' + DEV + ': ' + name); };
  if (as || S.fileName === 'Tanpa judul') askText('Nama gambar', S.fileName === 'Tanpa judul' ? 'Gambar 1' : S.fileName, v => { v = (v || '').trim().replace(/[_\/\\]/g, ' '); if (v) go(v); });
  else go(S.fileName);
}
async function renderFiles() {
  const box = $('fileList'); box.innerHTML = '<p class="muted">Memuat…</p>';
  const keys = (await store.keys()).filter(k => String(k).startsWith('f:'));
  box.innerHTML = keys.length ? '' : '<p class="muted">Belum ada gambar tersimpan di ' + DEV + ' ini.</p>';
  for (const k of keys.sort()) {
    const rec = await store.get(k); if (!rec) continue;
    const row = document.createElement('div'); row.className = 'lrow';
    const o = document.createElement('button'); o.className = 'lname'; o.textContent = rec.name; o.onclick = () => { loadJSON(rec.data, rec.name); closePanels(); };
    const t = document.createElement('span'); t.className = 'cnt'; t.textContent = new Date(rec.t).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
    const d = document.createElement('button'); d.className = 'ico'; d.textContent = 'Hapus'; d.onclick = () => askText('Ketik HAPUS untuk menghapus "' + rec.name + '"', '', async v => { if ((v || '').trim().toUpperCase() === 'HAPUS') { await store.del(k); renderFiles(); } });
    row.append(o, t, d); box.appendChild(row);
  }
}
function loadJSON(data, name) { if (cmd) endCmd(true); doc.load(data); S.space = null; for (const k in views) delete views[k]; renderTabs(); S.sel.clear(); S.fileName = name || 'Tanpa judul'; $('fileName').textContent = S.fileName; syncLayerBtn(); zoomExt(); refreshPrompt(); autosave(); }
function newDrawing() { askText('Mulai gambar baru? Ketik YA (gambar sekarang tetap ada di tersimpan bila sudah disimpan)', '', v => { if ((v || '').trim().toUpperCase() !== 'YA') return; doc.reset(); S.space = null; renderTabs(); S.sel.clear(); S.fileName = 'Tanpa judul'; view.x = 0; view.y = 0; view.s = 0.2; syncLayerBtn(); refreshPrompt(); redraw(); autosave(); closePanels(); }); }

/* ---------- ekspor / impor ---------- */
try { if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { dlCap = d; }).catch(() => { }); } catch (e) { }
async function saveFile(name, data, mime) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  if (dlCap) { try { await dlCap.save({ filename: name, data: blob }); msg('Disimpan: ' + name); return; } catch (e) { msg('Simpan dibatalkan'); return; } }
  if (window.CADAndroid) {
    const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
    window.CADAndroid.saveFile(name, mime || blob.type || 'application/octet-stream', b64); return;
  }
  try {
    const file = new File([blob], name, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
  msg('Diunduh: ' + name);
}
const baseName = () => (S.fileName === 'Tanpa judul' ? 'gambar' : S.fileName).replace(/[_\/\\:*?"<>|]+/g, ' ').trim() || 'gambar';
$('mExpDXF').onclick = () => {
  closePanels(); const lo = S.space || (doc.layouts[0] && doc.layouts[0].name) || null;
  if (lo && doc.layouts.length > 1) msg('DXF R12 hanya memuat satu layout: ' + lo + ' ikut tersimpan, layout lain tidak');
  saveFile(baseName() + '.dxf', C.toDXF(doc, { layout: lo }), 'application/dxf');
};
let cadwgP = null;
function loadCADWG() {
  if (window.CADWG) return Promise.resolve(window.CADWG);
  if (!cadwgP) cadwgP = new Promise((ok, no) => {
    window.CADWG_URL = new URL('vendor/cadwg.wasm', document.baseURI).href;
    const sc = document.createElement('script'); sc.src = 'vendor/cadwg.js';
    sc.onload = () => window.CADWG ? ok(window.CADWG) : no(new Error('penulis DWG tidak termuat'));
    sc.onerror = () => { cadwgP = null; no(new Error('penulis DWG tidak termuat')); };
    document.head.appendChild(sc);
  });
  return cadwgP;
}
async function exportDWG() {
  closePanels();
  const model = [...doc.ents.values()].filter(e => !e.sp);
  if (!model.length) { msg('Model space masih kosong, belum ada yang disimpan ke DWG'); return; }
  const hasPaper = [...doc.ents.values()].some(e => e.sp);
  msg('Menyiapkan DWG…');
  try {
    const W = await loadCADWG();
    const bytes = await W.write(C.toCADWG(doc));
    await saveFile(baseName() + '.dwg', bytes, 'application/acad');
    if (hasPaper) toast('DWG berisi model space. Layout simpan lewat DXF atau PDF.');
  } catch (e) {
    msg('Gagal menyimpan DWG (' + (e && e.message || e) + '). Pakai Ekspor DXF.');
  }
}
$('mExpDWG').onclick = () => { exportDWG(); };
$('mExpPNG').onclick = () => { closePanels(); exportPNG(); };
$('mExpPDF').onclick = () => openPanel('pdfopt');
$('pdfGo').onclick = () => { if (S.space) { const r = C.toPDF(doc, { layout: S.space, color: $('pdfColor').checked }); closePanels(); msg('PDF layout ' + S.space + ' (skala kertas 1:1)'); saveFile(baseName() + ' ' + S.space + '.pdf', r.bytes, 'application/pdf'); return; } const r = C.toPDF(doc, { paper: $('pdfPaper').value, portrait: $('pdfOri').value === 'P', scale: +$('pdfScale').value || 0, color: $('pdfColor').checked }); closePanels(); msg('PDF skala 1:' + C.fmtNum(r.scaleUsed, 1)); saveFile(baseName() + '.pdf', r.bytes, 'application/pdf'); };
$('mSave').onclick = () => saveDrawing(false); $('mSaveAs').onclick = () => saveDrawing(true); $('mOpen').onclick = () => openPanel('files'); $('mNew').onclick = newDrawing;
$('mImport').onclick = () => $('fileIn').click();
$('mDemo').onclick = () => { closePanels(); demo(); };
function exportPNG() {
  let b = doc.extents(e => inSp(e) && layerOn(e));
  if (S.space) { const L = doc.layoutOf(S.space); if (L) { const [pw, ph] = C.paperSize(L); b = [0, 0, pw, ph]; } } if (!isFinite(b[0])) { msg('Gambar masih kosong'); return; }
  const save = { x: view.x, y: view.y, s: view.s, W, H, dpr, light: S.light, sel: new Set(S.sel), grid: S.gridShow };
  const w = Math.max(b[2] - b[0], 1), h = Math.max(b[3] - b[1], 1), maxPx = 4000, k = Math.min(maxPx / w, maxPx / h);
  W = Math.ceil(w * k * 1.05) + 20; H = Math.ceil(h * k * 1.05) + 20; dpr = 1; view.x = (b[0] + b[2]) / 2; view.y = (b[1] + b[3]) / 2; view.s = k;
  const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; S.light = true; S.sel.clear(); S.gridShow = false;
  const keep = ctx, c0 = cmd, sc = S.cur, sn = S.snap; ctx = c2.getContext('2d'); cmd = null; S.cur = null; S.snap = null; S.exporting = true;
  try { draw(); } finally { S.exporting = false; ctx = keep; cmd = c0; S.cur = sc; S.snap = sn; }
  Object.assign(view, { x: save.x, y: save.y, s: save.s }); W = save.W; H = save.H; dpr = save.dpr; S.light = save.light; S.sel = save.sel; S.gridShow = save.grid; redraw();
  const url = c2.toDataURL('image/png'), bin = atob(url.split(',')[1]), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  saveFile(baseName() + '.png', arr, 'image/png');
}
$('fileIn').onchange = async ev => {
  const f = ev.target.files[0]; ev.target.value = ''; if (!f) return; closePanels();
  try { await openFileBuf(await f.arrayBuffer(), f.name); } catch (e) { console.error(e); msg('Gagal membuka file: ' + (e.message || e)); }
};
async function openFileBuf(buf, fname) {
  const nm = String(fname || 'gambar').replace(/\.[^.]+$/, '');
  const head = new Uint8Array(buf.slice(0, 6)), sig = String.fromCharCode(...head); let text;
  if (/^AC10\d\d/.test(sig)) { msg('Membaca DWG ' + sig + '…'); text = await dwgToDxf(buf); }
  else if (/\.json$/i.test(fname || '')) { loadJSON(JSON.parse(new TextDecoder().decode(buf)), nm); return; }
  else {
    text = decodeDXF(buf);
    if (!/\.dxf$/i.test(fname || '') && !/^\s*0\s*[\r\n]+\s*SECTION/.test(text.slice(0, 200))) throw new Error('bukan file DWG atau DXF');
  }
  importDXF(text, nm);
}
/* RCAD Mobile Android: file DWG/DXF yang dibuka dari aplikasi lain (WA, File) */
let appReady = false, incomingBusy = false;
window.cadOpenIncoming = async () => {
  if (!appReady || incomingBusy || !window.CADAndroid || !window.CADAndroid.incomingName) return;
  const name = window.CADAndroid.incomingName(); if (!name) return;
  incomingBusy = true;
  try {
    closePanels(); msg('Membuka ' + name + '…');
    const r = await fetch('/_masuk?' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('file tidak terbaca');
    await openFileBuf(await r.arrayBuffer(), name);
  } catch (e) { console.error(e); msg('Gagal membuka ' + name + ': ' + (e.message || e)); }
  finally { incomingBusy = false; }
};
function decodeDXF(buf) {
  const u8 = new Uint8Array(buf); let t;
  try { t = new TextDecoder('utf-8', { fatal: true }).decode(u8); } catch (e) { t = new TextDecoder('windows-1252').decode(u8); }
  if (t.startsWith('AutoCAD Binary DXF')) throw new Error('DXF biner belum didukung, simpan sebagai DXF ASCII');
  return t;
}
let dwgMod = null;
async function dwgToDxf(buf) {
  if (!dwgMod) { const mod = await import(new URL('vendor/libredwg-web.js', document.baseURI).href); dwgMod = await mod.default({ locateFile: f => new URL('vendor/' + f, document.baseURI).href }); }
  dwgMod.FS.writeFile('in.dwg', new Uint8Array(buf));
  const err = dwgMod.dwg_write_dxf('in.dwg', 'out.dxf');
  let out = null; try { out = dwgMod.FS.readFile('out.dxf'); } catch (e) { }
  try { dwgMod.FS.unlink('in.dwg'); dwgMod.FS.unlink('out.dxf'); } catch (e) { }
  if (!out) throw new Error('DWG tidak bisa dibaca (kode ' + err + ')');
  return decodeDXF(out.buffer);
}
function importDXF(text, name) {
  const t0 = performance.now(); const r = C.parseDXF(text);
  const fresh = doc.ents.size === 0;
  const go = (replace) => {
    if (cmd) endCmd(true);
    if (replace) { doc.reset(); S.fileName = name; S.space = null; for (const k in views) delete views[k]; }
    for (const l of r.layers) { const ex = doc.layer(l.name); if (!ex) doc.layers.push(l); }
    let psName = null;
    if (r.ents.some(e => e.sp === '*PS')) {
      let i = 1; while (doc.layoutOf('Layout' + i)) i++; psName = 'Layout' + i;
      let paper = 'A3', portrait = false;
      if (r.plim && r.plim[0] > 0 && r.plim[1] > 0) { const [w, h] = r.plim; portrait = h > w; const big = Math.max(w, h); paper = Object.keys(C.PAPERS).reduce((b, k) => Math.abs(C.PAPERS[k][0] - big) < Math.abs(C.PAPERS[b][0] - big) ? k : b, 'A3'); }
      doc.layouts.push({ name: psName, paper, portrait });
    }
    const keepSp = doc.space; doc.space = null;
    const ids = []; for (const e of r.ents) { if (!doc.layer(e.ly)) doc.ensureLayer(e.ly, 7); const o = Object.assign({}, e); if (o.sp === '*PS') o.sp = psName; else delete o.sp; ids.push(doc.add(o).id); }
    doc.space = keepSp; renderTabs();
    commit('Impor ' + name);
    if (replace) { doc.undo = []; }
    S.sel.clear(); syncLayerBtn(); zoomExt(); refreshPrompt();
    const ms = Math.round(performance.now() - t0);
    msg(`${r.ents.length} objek dibaca dari ${name} (${ms} ms)` + (r.unitScale !== 1 ? `, satuan diubah ke mm (×${r.unitScale})` : '') + (r.skipped.length ? '. Dilewati: ' + r.skipped.slice(0, 6).join(', ') : ''));
    $('fileName').textContent = S.fileName;
  };
  if (fresh) go(true); else askText('Gambar sekarang tidak kosong. Ketik G untuk Ganti gambar, atau T untuk Tambahkan ke gambar ini', 'G', v => { v = (v || '').trim().toUpperCase(); if (v === 'G') go(true); else if (v === 'T') go(false); });
}

/* ---------- tab Model / Layout ---------- */
function switchSpace(sp) {
  sp = sp || null; if (sp && !doc.layoutOf(sp)) return;
  if (cmd) endCmd(true);
  views[S.space || ''] = { x: view.x, y: view.y, s: view.s };
  S.space = sp; doc.space = sp; S.sel.clear(); S.win = null; S.snap = null;
  const v = views[sp || '']; if (v) Object.assign(view, v); else zoomExt();
  renderTabs(); refreshPrompt(); redraw();
  $('fileName').parentElement.querySelector('small').textContent = sp ? '· mm · layout ' + sp : '· mm · model';
}
function newLayout() {
  let i = 1; while (doc.layoutOf('Layout' + i)) i++;
  const L = { name: 'Layout' + i, paper: 'A3', portrait: false }; doc.layouts.push(L);
  const [pw, ph] = C.paperSize(L), box = doc.extents(e => !e.sp && layerOn(e)), has = isFinite(box[0]);
  const keep = doc.space; doc.space = L.name;
  doc.add({ t: 'V', ly: doc.ensureLayer('VIEWPORT', 8).name, x1: 10, y1: 10, x2: pw - 10, y2: ph - 10, cx: has ? (box[0] + box[2]) / 2 : 0, cy: has ? (box[1] + box[3]) / 2 : 0, n: has ? C.fitScale(box, (pw - 20) * .95, (ph - 20) * .95) : 50 });
  doc.space = keep; commit('Layout baru');
  switchSpace(L.name); msg(L.name + ' dibuat: kertas A3 lanskap dengan satu viewport'); autosave();
}
function renderTabs() {
  const box = $('tabs'); if (!box) return; box.innerHTML = '';
  const mk = (label, sp) => { const b = document.createElement('button'); b.className = 'tab' + ((S.space || null) === sp ? ' on' : ''); b.textContent = label; b.onclick = () => { if ((S.space || null) === sp) { if (sp) openPanel('layoutpanel'); return; } switchSpace(sp); }; box.appendChild(b); };
  mk('Model', null); for (const L of doc.layouts) mk(L.name, L.name);
  const add = document.createElement('button'); add.className = 'tab add'; add.textContent = '+'; add.setAttribute('aria-label', 'Layout baru'); add.onclick = newLayout; box.appendChild(add);
}
function renderLayoutPanel() {
  const L = doc.layoutOf(S.space); if (!L) { closePanels(); return; }
  $('loName').textContent = L.name; $('loPaper').value = L.paper || 'A3'; $('loOri').value = L.portrait ? 'P' : 'L';
  const [pw, ph] = C.paperSize(L); $('loInfo').textContent = `Kertas ${pw} x ${ph} mm. Gambar di layout memakai ukuran kertas (mm, 1:1). Ketuk tab layout yang aktif untuk membuka panel ini.`;
}
function renderPdfOpt() {
  const lay = !!S.space; document.querySelectorAll('#pdfopt .mOnly').forEach(el => el.style.display = lay ? 'none' : '');
  $('pdfNote').textContent = lay ? 'Mencetak ' + S.space + ' sesuai kertas layout, skala 1:1 (isi viewport memakai skala masing-masing).' : 'Mencetak tab Model.';
}
$('loPaper').onchange = $('loOri').onchange = () => { const L = doc.layoutOf(S.space); if (!L) return; L.paper = $('loPaper').value; L.portrait = $('loOri').value === 'P'; renderLayoutPanel(); zoomExt(); autosave(); };
$('loRename').onclick = () => { const L = doc.layoutOf(S.space); if (!L) return; askText('Nama layout', L.name, v => { v = (v || '').trim().replace(/[_\/\\]/g, ' '); if (!v || v === L.name) return; if (doc.layoutOf(v) || v.toUpperCase() === 'MODEL') { msg('Nama sudah dipakai'); return; } const old = L.name; for (const e of [...doc.ents.values()]) if (e.sp === old) doc.replace(e.id, Object.assign({}, e, { sp: v })); commit('Ganti nama layout'); L.name = v; views[v] = views[old]; S.space = v; doc.space = v; renderTabs(); renderLayoutPanel(); switchSpace(v); }); };
$('loFrame').onclick = () => {
  const L = doc.layoutOf(S.space); if (!L) return; const tb = C.titleBlock(L);
  const kop = doc.ensureLayer('KOP', 7).name; for (const e of tb.ents) doc.add(Object.assign({}, e, { ly: kop }));
  const vps = doc.inSpace(S.space).filter(e => e.t === 'V');
  if (vps.length === 1) { const v = vps[0], a = tb.area, box = doc.extents(e => !e.sp && layerOn(e)); doc.replace(v.id, Object.assign({}, v, { x1: a[0], y1: a[1], x2: a[2], y2: a[3] }, isFinite(box[0]) ? { n: C.fitScale(box, (a[2] - a[0]) * .95, (a[3] - a[1]) * .95) } : {})); }
  commit('Bingkai dan kop'); closePanels(); redraw(); msg('Bingkai dan kop ditambahkan. Ketuk teks kop lalu Properti untuk mengisi');
};
$('loVport').onclick = () => { closePanels(); startCmd('MVIEW'); };
$('loDelete').onclick = () => { const L = doc.layoutOf(S.space); if (!L) return; askText('Ketik HAPUS untuk menghapus ' + L.name + ' beserta isinya', '', v => { if ((v || '').trim().toUpperCase() !== 'HAPUS') return; for (const e of [...doc.ents.values()]) if (e.sp === L.name) doc.remove(e.id); commit('Hapus layout'); doc.layouts = doc.layouts.filter(x => x !== L); delete views[L.name]; closePanels(); switchSpace(null); autosave(); }); };
$('loPdf').onclick = () => openPanel('pdfopt');

function demo() {
  if (S.space) switchSpace(null);
  doc.begin();
  const R = (x, y, w, h) => doc.add({ t: 'P', closed: true, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => ({ x: a, y: b, b: 0 })) });
  doc.ensureLayer('DINDING', 7); doc.ensureLayer('PINTU', 4); doc.ensureLayer('DIMENSI', 3); doc.ensureLayer('TEKS', 2); doc.ensureLayer('LAMPU', 1);
  const cur = doc.cur; doc.cur = 'DINDING'; R(0, 0, 6000, 4000); R(150, 150, 5700, 3700);
  doc.cur = 'PINTU'; doc.add({ t: 'A', cx: 900, cy: 150, r: 900, a1: 0, a2: Math.PI / 2 }); doc.add({ t: 'L', x1: 900, y1: 150, x2: 900, y2: 1050 });
  doc.cur = 'LAMPU'; for (const [x, y] of [[1500, 2000], [3000, 2000], [4500, 2000]]) { doc.add({ t: 'C', cx: x, cy: y, r: 150 }); doc.add({ t: 'L', x1: x - 106, y1: y - 106, x2: x + 106, y2: y + 106 }); doc.add({ t: 'L', x1: x - 106, y1: y + 106, x2: x + 106, y2: y - 106 }); }
  doc.cur = 'DIMENSI'; const h = annoH(); doc.add({ t: 'D', k: 'H', x1: 0, y1: 4000, x2: 6000, y2: 4000, x3: 3000, y3: 4800, th: h, as: h, pr: 0 }); doc.add({ t: 'D', k: 'V', x1: 6000, y1: 0, x2: 6000, y2: 4000, x3: 6800, y3: 2000, th: h, as: h, pr: 0 });
  doc.cur = 'TEKS'; doc.add({ t: 'T', x: 3000, y: 1000, h: h * 1.4, rot: 0, s: 'RUANG KERJA', ha: 1, va: 0 });
  doc.cur = cur; commit('Contoh'); zoomExt(); syncLayerBtn();
}

/* ---------- mulai ---------- */
(async () => {
  resize(); syncStatus(); document.body.classList.toggle('light', S.light);
  const rec = await store.get('__auto__');
  if (rec && rec.data && rec.data.ents && rec.data.ents.length) { doc.load(rec.data); S.fileName = rec.name || 'Tanpa judul'; }
  $('fileName').textContent = S.fileName; renderTabs(); syncLayerBtn(); zoomExt(); if (!doc.ents.size) { view.s = Math.min(W, H) / 12000; }
  refreshPrompt(); msg('Siap. Ketuk alat gambar, atau ketik perintah seperti L, C, REC, TR');
  requestAnimationFrame(loop);
  appReady = true; window.cadOpenIncoming();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.CADAndroid) { try { navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { } }
})();
/* ---------- tombol Kembali Android ---------- */
function cadBack() {
  if (document.activeElement === $('typed')) { $('typed').blur(); return true; }
  const cp = $('colorpick'); if (cp.classList.contains('open')) { cp.classList.remove('open'); return true; }
  if ($('tdlg').classList.contains('open')) { $('tdCancel').click(); return true; }
  if ($('dlg').classList.contains('open')) { $('dlgCancel').click(); return true; }
  if (document.querySelector('.panel.open')) { closePanels(); return true; }
  if (S.typed || S.win || cmd || S.sel.size) { doEsc(); return true; }
  return false;
}
window.cadPause = () => { clearTimeout(saveT); try { store.put('__auto__', { name: S.fileName, data: doc.toJSON(), t: Date.now() }); } catch (e) { } };
document.addEventListener('visibilitychange', () => { if (document.hidden) window.cadPause(); });
window.cadBack = cadBack; window.cadMsg = t => msg(String(t));
if (!window.CADAndroid && IS_ANDROID && window.matchMedia && matchMedia('(display-mode: standalone)').matches) {
  let armed = 0; history.pushState({ cad: 1 }, '');
  window.addEventListener('popstate', () => {
    if (cadBack()) { history.pushState({ cad: 1 }, ''); return; }
    if (Date.now() - armed < 2200) { history.back(); return; }
    armed = Date.now(); msg('Tekan Kembali sekali lagi untuk keluar'); history.pushState({ cad: 1 }, '');
  });
}
window.CADAPP = { switchSpace, newLayout, gridFor, doc, view, S, startCmd, handleText, doEnter, doEsc, inputPoint, importDXF, zoomExt, draw, undo, redo, findSnap, toScr, toW, get cmd() { return cmd; } };
})();
