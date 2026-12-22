// R3D Mobile (dulu Bangun 3D) - aplikasi pemodelan 3D untuk iPad dan HP (satuan mm, sumbu Z ke atas)
import * as THREE from 'three';
import { Sky } from './vendor/Sky.js';
import { LineSegments2 } from './vendor/lines/LineSegments2.js';
import { LineSegmentsGeometry } from './vendor/lines/LineSegmentsGeometry.js';
import { LineMaterial } from './vendor/lines/LineMaterial.js';
import * as G from './geom.js';
import { solidFaces, csgGeometry } from './mesh.js';
import { MATS, matById, texFor, swatchURL } from './materials.js';

const V = G.V;
const $ = s => document.querySelector(s);
const IS_ANDROID = /Android/i.test(navigator.userAgent) || !!window.B3DAndroid;
const COARSE = matchMedia('(pointer:coarse)').matches;
const CW = () => canvas.clientWidth || innerWidth, CH = () => canvas.clientHeight || innerHeight;
const T3 = p => new THREE.Vector3(p[0], p[1], p[2]);
const A3 = v => [v.x, v.y, v.z];

// ================= status =================
let doc = G.newDoc();
const st = { mode: 'model', shadows: true, persp: true, grid: true, snapStep: 0, edgesReal: false, sel: new Set(), mat: 'bata', paintAll: false, sides: 24, polygon: false, copy: false, copyFace: false, ang15: true };
const undoS = [], redoS = [];
function snapshot() { return JSON.stringify(doc); }
function pushUndo(before) { undoS.push(before || snapshot()); if (undoS.length > 120) undoS.shift(); redoS.length = 0; updUndo(); autosave(); }
function undo() { if (!undoS.length) return; cancelTool(); redoS.push(snapshot()); doc = JSON.parse(undoS.pop()); afterDocLoad(false); updUndo(); autosave(); }
function redo() { if (!redoS.length) return; cancelTool(); undoS.push(snapshot()); doc = JSON.parse(redoS.pop()); afterDocLoad(false); updUndo(); autosave(); }
function updUndo() { $('#bUndo').disabled = !undoS.length; $('#bRedo').disabled = !redoS.length; }
let saveT = 0;
// penyimpanan otomatis: IndexedDB (muat model impor besar), cadangan localStorage
const IDB = {
  db: null,
  open() { if (this.db) return this.db; this.db = new Promise((ok, no) => { try { const r = indexedDB.open('bangun3d', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); return this.db; },
  async put(k, v) { const db = await this.open(); return new Promise((ok, no) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); },
  async get(k) { const db = await this.open(); return new Promise((ok, no) => { const r = db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
};
let touched = false; // halaman awal kosong tidak menimpa model terakhir sebelum ada perubahan
function saveNow() {
  if (!touched) return;
  const j = JSON.stringify(doc);
  if (typeof indexedDB !== 'undefined') IDB.put('auto', j).catch(() => { });
  try { localStorage.setItem('bangun3d-auto', j.length < 3e6 ? j : '{}'); } catch (e) { }
}
function autosave() { touched = true; clearTimeout(saveT); saveT = setTimeout(() => { saveNow(); try { localStorage.setItem('bangun3d-pref', JSON.stringify({ mode: st.mode, shadows: st.shadows, grid: st.grid, snapStep: st.snapStep, edgesReal: st.edgesReal })); } catch (e) { } }, 400); }
// model 3D hasil impor disimpan terpisah dari dokumen (tidak ikut riwayat batal)
const assets = new Map();        // id -> ArrayBuffer GLB (Z ke atas, mm)
const assetObj = new Map();      // id -> Promise<Object3D>
function addAsset(buf) { const id = 'a' + G.newId(); assets.set(id, buf); if (typeof indexedDB !== 'undefined') IDB.put('asset:' + id, buf).catch(() => { }); return id; }
async function ensureAssets() { for (const e of doc.ents) if (e.t === 'mesh' && !assets.has(e.asset)) { try { const b = typeof indexedDB !== 'undefined' ? await IDB.get('asset:' + e.asset) : null; if (b) assets.set(e.asset, b); } catch (er) { } } }
function loadAsset(id) {
  if (!assetObj.has(id)) assetObj.set(id, (async () => {
    const buf = assets.get(id); if (!buf) throw new Error('data model tidak ada');
    const { GLTFLoader } = await import('./vendor/jsm/loaders/GLTFLoader.js');
    const g = await new GLTFLoader().parseAsync(buf, ''); g.scene.updateMatrixWorld(true); return g.scene;
  })());
  return assetObj.get(id);
}
const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
const unb64 = str => { const s = atob(str), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
const entById = id => doc.ents.find(e => e.id === id);
const layerOn = name => { const l = doc.layers.find(x => x.name === name); return !l || l.on; };

// ================= three.js =================
const canvas = $('#c');
let renderer, NOGL = false;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (err) { // tanpa WebGL: antarmuka tetap jalan, gambar 3D tidak tampil
  NOGL = true; renderer = { shadowMap: {}, toneMappingExposure: 1, _pr: 1, setPixelRatio(p) { this._pr = p; }, getPixelRatio() { return this._pr; }, setSize() { }, render() { }, compile() { }, dispose() { } };
  setTimeout(() => { const d = document.createElement('div'); d.className = 'glass'; d.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);padding:16px 20px;border-radius:16px;z-index:9;max-width:88vw;text-align:center'; d.textContent = 'Browser ini tidak mendukung WebGL, jadi gambar 3D tidak bisa tampil. Coba buka di Safari atau Chrome terbaru.'; document.body.appendChild(d); }, 0);
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const persp = new THREE.PerspectiveCamera(45, 1, 10, 1e7); persp.up.set(0, 0, 1);
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, -1e7, 1e7); ortho.up.set(0, 0, 1);
let cam = persp;
const camS = { pos: new THREE.Vector3(14000, -16000, 11000), tgt: new THREE.Vector3(2500, 2000, 1200) };

const world = new THREE.Group(); scene.add(world);           // objek dokumen
const helpers = new THREE.Group(); scene.add(helpers);       // grid, sumbu
const preview = new THREE.Group(); scene.add(preview);       // garis bantu sementara

const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8f96, 1.6); hemi.up = new THREE.Vector3(0, 0, 1); hemi.position.set(0, 0, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; scene.add(sun); scene.add(sun.target);
sun.shadow.mapSize.set(COARSE ? 2048 : 4096, COARSE ? 2048 : 4096);
const moon = new THREE.DirectionalLight(0x9db4ff, 0); scene.add(moon); scene.add(moon.target);

const sky = new Sky(); sky.material.uniforms.up.value.set(0, 0, 1);
Object.assign(sky.material.uniforms, {}); sky.material.uniforms.turbidity.value = 8; sky.material.uniforms.rayleigh.value = 1.6; sky.material.uniforms.mieCoefficient.value = 0.005; sky.material.uniforms.mieDirectionalG.value = 0.8;
sky.visible = false; scene.add(sky);
let stars; { const g = new THREE.BufferGeometry(), p = []; const r = G.round; for (let i = 0; i < 1400; i++) { const z = Math.random() * 0.95 + 0.05, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - z * z); p.push(Math.cos(a) * s, Math.sin(a) * s, z); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.85, depthWrite: false })); stars.visible = false; stars.frustumCulled = false; scene.add(stars); }
const fogCol = new THREE.Color(0xc8d8e6), fog = new THREE.Fog(fogCol, 50000, 600000); fog.color = fogCol;
let pmrem = null, envRT = null, envDirty = true;
const skyScene = new THREE.Scene(); const sky2 = new Sky(); sky2.material.uniforms.up.value.set(0, 0, 1); for (const k of ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG']) sky2.material.uniforms[k].value = sky.material.uniforms[k].value; sky2.scale.setScalar(1000); skyScene.add(sky2);

// tanah
const groundGeo = new THREE.PlaneGeometry(4e6, 4e6); { const uv = groundGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4000, uv.getY(i) * 4000); }
const groundShadowMat = new THREE.ShadowMaterial({ opacity: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const groundRealMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, map: null, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const ground = new THREE.Mesh(groundGeo, groundShadowMat); ground.position.z = -3; ground.renderOrder = -1; ground.receiveShadow = true; scene.add(ground);
// grid
const grid = new THREE.Group(); helpers.add(grid);
{ // grid digambar paling dulu tanpa menulis kedalaman, jadi objek selalu menutupinya
  const g1 = new THREE.GridHelper(100000, 100, 0xc3ccd5, 0xd5dce3); g1.rotation.x = Math.PI / 2; g1.material.depthWrite = false; g1.renderOrder = -5; g1.position.z = -2; grid.add(g1);
  const g2 = new THREE.GridHelper(100000, 20, 0xa9b4bf, 0xa9b4bf); g2.rotation.x = Math.PI / 2; g2.material.depthWrite = false; g2.renderOrder = -4; g2.position.z = -2; grid.add(g2); }
const axisLines = []; { const mk = (a, b, col, dash) => { const g = new THREE.BufferGeometry().setFromPoints([T3(a), T3(b)]); const m = dash ? new THREE.LineDashedMaterial({ color: col, dashSize: 300, gapSize: 300, transparent: true, opacity: 0.7 }) : new THREE.LineBasicMaterial({ color: col }); const l = new THREE.Line(g, m); if (dash) l.computeLineDistances(); helpers.add(l); axisLines.push(l); };
  mk([0, 0, 0], [1e5, 0, 0], 0xe5484d); mk([0, 0, 0], [0, 1e5, 0], 0x30a46c); mk([0, 0, 0], [0, 0, 1e5], 0x3e63dd);
  mk([0, 0, 0], [-1e5, 0, 0], 0xe5484d, 1); mk([0, 0, 0], [0, -1e5, 0], 0x30a46c, 1); }

// ================= bahan three =================
const lineMats = new Set();
function lineMat(color, width, opts = {}) { const m = new LineMaterial({ color, linewidth: width, worldUnits: false, transparent: !!opts.transparent, opacity: opts.opacity ?? 1, depthTest: opts.depthTest ?? true, dashed: false }); m.resolution.set(innerWidth, innerHeight); lineMats.add(m); return m; }
const LM = { edge: lineMat(0x1d232b, 1.3), edgeReal: lineMat(0x2a2f36, 1, { transparent: true, opacity: 0.45 }), edgeX: lineMat(0x1d232b, 1.2), sel: lineMat(0x2f7dff, 2.6), line: lineMat(0x1d232b, 1.6), lineSel: lineMat(0x2f7dff, 3), dim: lineMat(0x2b4c7e, 1.2),
  rub: lineMat(0xff6a3a, 2.4, { depthTest: false, transparent: true }), rubX: lineMat(0xe5484d, 2.4, { depthTest: false, transparent: true }), rubY: lineMat(0x30a46c, 2.4, { depthTest: false, transparent: true }), rubZ: lineMat(0x3e63dd, 2.4, { depthTest: false, transparent: true }), guide: lineMat(0x9aa6b2, 1.2, { depthTest: false, transparent: true, opacity: 0.8 }) };
const matCache = new Map();
function faceMat(id, sel, dbl) {
  const key = st.mode + '|' + id + '|' + (sel ? 1 : 0) + '|' + (dbl ? 1 : 0);
  if (matCache.has(key)) return matCache.get(key);
  const m = matById(id); const side = dbl ? THREE.DoubleSide : THREE.FrontSide; let mat;
  const po = dbl ? { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 } : { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };
  if (st.mode === 'real') {
    const t = texFor(m);
    mat = new THREE.MeshStandardMaterial({ color: t ? 0xffffff : m.col, map: t, roughness: m.rough ?? 0.8, metalness: m.metal || 0, side, transparent: !!m.opacity, opacity: m.opacity || 1, envMapIntensity: 0.9, ...po });
    if (m.opacity) mat.depthWrite = false;
  } else if (st.mode === 'xray') {
    mat = new THREE.MeshLambertMaterial({ color: m.col, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, ...po });
  } else if (st.mode === 'wire') {
    mat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
  } else {
    mat = new THREE.MeshLambertMaterial({ color: m.col, side, transparent: !!m.opacity, opacity: m.opacity ? Math.max(0.4, m.opacity) : 1, ...po });
    if (m.opacity) mat.depthWrite = false;
  }
  if (sel && mat.emissive) { mat.emissive = new THREE.Color(0x2f6dff); mat.emissiveIntensity = 0.35; }
  matCache.set(key, mat); return mat;
}

// ================= bangun geometri objek =================
const objs = new Map(); // id -> {key, grp, mesh, triFace}
function solidMesh(s, sel) {
  const faces = solidFaces(s);
  // kelompokkan per bahan supaya panggilan gambar sedikit
  const byMat = new Map();
  for (const f of faces) { const m = s.fm[f.fid] || s.mat; if (!byMat.has(m)) byMat.set(m, []); byMat.get(m).push(f); }
  const pos = [], nor = [], uv = [], tri = [], mats = [];
  const geo = new THREE.BufferGeometry(); let start = 0, mi = 0;
  for (const [m, fl] of byMat) {
    let cnt = 0;
    for (const f of fl) { pos.push(...f.pos); nor.push(...f.nor); uv.push(...f.uv); const nt = f.pos.length / 9; for (let k = 0; k < nt; k++) tri.push([s.id, f.fid]); cnt += f.pos.length / 3; }
    geo.addGroup(start, cnt, mi); start += cnt; mats.push(faceMat(m, sel, s.h === 0)); mi++;
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  const mesh = new THREE.Mesh(geo, mats);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData = { id: s.id, tri };
  return mesh;
}
function csgMesh(host, cutters, sel) {
  const { geo, tags, tri } = csgGeometry(host, cutters);
  const mats = tags.map(t => faceMat(t.mat, sel, false));
  const mesh = new THREE.Mesh(geo, mats); mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData = { id: host.id, tri };
  return mesh;
}
function segLines(segs, mat) {
  const arr = []; for (const [a, b] of segs) arr.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  const g = new LineSegmentsGeometry(); g.setPositions(arr);
  const l = new LineSegments2(g, mat); l.computeLineDistances(); l.renderOrder = 1; return l;
}
function dimSegs(e) {
  const A = V.add(e.a, e.off), B = V.add(e.b, e.off), d = V.norm(V.sub(B, A)), o = V.norm(e.off.some(x => x) ? e.off : [0, 0, 1]);
  const ext = V.mul(o, 150), tk = V.mul(V.norm(V.add(d, o)), 120);
  return [[e.a, V.add(A, ext)], [e.b, V.add(B, ext)], [A, B], [V.sub(A, tk), V.add(A, tk)], [V.sub(B, tk), V.add(B, tk)]];
}
const cuttersOf = id => doc.ents.filter(c => c.t === 'solid' && c.cut === id && c.h > 0);
function entKey(e, sel) { const cs = e.t === 'solid' ? cuttersOf(e.id) : []; return st.mode + (st.edgesReal ? 1 : 0) + (sel ? 'S' : '') + JSON.stringify(e) + (cs.length ? JSON.stringify(cs) : ''); }
function buildEnt(e, sel) {
  const grp = new THREE.Group(); grp.userData.id = e.id; let mesh = null;
  if (e.t === 'solid' && e.cut && e.h > 0 && entById(e.cut)) { if (sel) grp.add(segLines(G.solidEdges(e), LM.sel)); return { grp, mesh: null }; } // lubang: digambar lewat induknya
  if (e.t === 'solid') {
    const cs = cuttersOf(e.id);
    mesh = cs.length ? csgMesh(e, cs, sel) : solidMesh(e, sel); grp.add(mesh);
    const showE = st.mode !== 'real' || st.edgesReal || sel;
    const em = sel ? LM.sel : st.mode === 'real' ? LM.edgeReal : st.mode === 'xray' ? LM.edgeX : LM.edge;
    if (showE) {
      if (cs.length) grp.add(segLines([...G.solidEdges(e), ...cs.flatMap(c => G.solidEdges(c))], em));
      else grp.add(segLines(G.solidEdges(e), em));
    }
  } else if (e.t === 'mesh') { return { grp, mesh: null, pending: true }; }
  else if (e.t === 'lines') { if (e.segs.length) grp.add(segLines(e.segs, sel ? LM.lineSel : LM.line)); }
  else if (e.t === 'line') grp.add(segLines([[e.a, e.b]], sel ? LM.lineSel : LM.line));
  else if (e.t === 'dim') grp.add(segLines(dimSegs(e), sel ? LM.lineSel : LM.dim));
  return { grp, mesh };
}
let snapPts = [], snapSegs = [];
function sync() {
  const seen = new Set();
  for (const e of doc.ents) {
    seen.add(e.id);
    const vis = layerOn(e.layer), sel = st.sel.has(e.id), key = entKey(e, sel);
    let o = objs.get(e.id);
    if (!o || o.key !== key) { if (o) disposeGrp(o.grp); const b = buildEnt(e, sel); o = { key, grp: b.grp, mesh: b.mesh, meshes: [] }; objs.set(e.id, o); world.add(o.grp); if (b.pending) fillMesh(o, e, sel); }
    o.grp.visible = vis;
    if (o.mesh) o.mesh.castShadow = st.shadows; for (const m of o.meshes) m.castShadow = st.shadows;
  }
  for (const [id, o] of objs) if (!seen.has(id)) { disposeGrp(o.grp); objs.delete(id); }
  // titik-titik snap
  snapPts = []; snapSegs = [];
  for (const e of doc.ents) {
    if (!layerOn(e.layer)) continue;
    if (e.t === 'solid') {
      const vs = G.solidVerts(e); for (const p of vs) snapPts.push({ p, k: 'end', id: e.id });
      for (const [a, b] of G.solidEdges(e)) { snapSegs.push({ a, b, id: e.id }); if (!e.curved) snapPts.push({ p: V.lerp(a, b, 0.5), k: 'mid', id: e.id }); }
      if (e.curved) { const c = G.centroid2(e.pts); snapPts.push({ p: G.toWorld(e, c[0], c[1], 0), k: 'cen', id: e.id }); if (e.h) snapPts.push({ p: G.toWorld(e, c[0], c[1], e.h), k: 'cen', id: e.id }); }
    } else if (e.t === 'mesh' && e.bb) { const cs = G.meshCorners(e); cs.forEach(p => snapPts.push({ p, k: 'end', id: e.id })); }
    else if (e.t === 'lines') { for (const [a, b] of e.segs) { snapPts.push({ p: a, k: 'end', id: e.id }, { p: b, k: 'end', id: e.id }); snapSegs.push({ a, b, id: e.id }); } }
    else if (e.t === 'line' || e.t === 'dim') { snapPts.push({ p: e.a, k: 'end', id: e.id }, { p: e.b, k: 'end', id: e.id }, { p: V.lerp(e.a, e.b, 0.5), k: 'mid', id: e.id }); snapSegs.push({ a: e.a, b: e.b, id: e.id }); }
  }
  fitShadow(); req();
}
function disposeGrp(g) { world.remove(g); g.traverse(o => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); }
// isi objek model impor (asinkron, setelah data GLB dibaca)
const hiddenMat = new THREE.MeshBasicMaterial({ visible: false });
async function fillMesh(o, e, sel) {
  let root; try { root = await loadAsset(e.asset); } catch (err) { toast('Model "' + (e.name || 'impor') + '" tidak bisa dibaca: ' + err.message); return; }
  if (objs.get(e.id) !== o) return; // sudah diganti
  const g = o.grp, inner = new THREE.Group();
  const m = new THREE.Matrix4().makeBasis(T3(e.u), T3(e.v), T3(e.n)).scale(new THREE.Vector3(e.s || 1, e.s || 1, e.s || 1)).setPosition(T3(e.o));
  inner.matrixAutoUpdate = false; inner.matrix.copy(m);
  let tris = 0; root.traverse(c => { if (c.isMesh) tris += (c.geometry.index ? c.geometry.index.count : c.geometry.attributes.position.count) / 3; });
  const edges = st.mode !== 'real' || st.edgesReal || sel ? tris < 150000 : false, segs = [];
  const over = e.mat ? faceMat(e.mat, sel, false) : null;
  root.traverse(c => {
    if (!c.isMesh) return;
    const mm = new THREE.Mesh(c.geometry, null); mm.userData = { id: e.id, shared: true };
    mm.matrixAutoUpdate = false; mm.matrix.copy(c.matrixWorld);
    const pick = mat => {
      if (st.mode === 'wire') return hiddenMat;
      if (over) return over;
      if (st.mode === 'xray') { if (!mat.userData.xray) { const x = mat.clone(); x.transparent = true; x.opacity = 0.3; x.depthWrite = false; mat.userData.xray = x; } return mat.userData.xray; }
      if (sel) { if (!mat.userData.sel) { const x = mat.clone(); if (x.emissive) { x.emissive = new THREE.Color(0x2f6dff); x.emissiveIntensity = 0.35; } mat.userData.sel = x; } return mat.userData.sel; }
      return mat;
    };
    mm.material = Array.isArray(c.material) ? c.material.map(pick) : pick(c.material);
    mm.castShadow = st.shadows; mm.receiveShadow = true;
    inner.add(mm); o.meshes.push(mm);
    if (edges) {
      if (!c.geometry.userData.edges) { const eg = new THREE.EdgesGeometry(c.geometry, 30); c.geometry.userData.edges = eg.attributes.position.array; eg.dispose(); }
      const p = c.geometry.userData.edges, v = new THREE.Vector3();
      for (let i = 0; i < p.length; i += 3) { v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(c.matrixWorld).applyMatrix4(m); segs.push(v.x, v.y, v.z); }
    }
  });
  g.add(inner); inner.updateMatrixWorld(true);
  if (segs.length) { const lg = new LineSegmentsGeometry(); lg.setPositions(segs); const l = new LineSegments2(lg, sel ? LM.sel : st.mode === 'real' ? LM.edgeReal : st.mode === 'xray' ? LM.edgeX : LM.edge); l.renderOrder = 1; g.add(l); }
  else if (sel) { const c = G.meshCorners(e), ix = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]; g.add(segLines(ix.map(([a, b]) => [c[a], c[b]]), LM.sel)); }
  fitShadow(); req();
}
function rebuildAll() { for (const [, o] of objs) disposeGrp(o.grp); objs.clear(); for (const [, m] of matCache) m.dispose(); matCache.clear(); sync(); }

// ================= matahari, langit, mode =================
let sunInfo = { el: 50, az: 90 };
function updateSun() {
  const s = doc.sun; sunInfo = G.sunPosition(s.lat, s.lon, s.tz, s.month, s.day, s.hour);
  const dir = G.sunDir(sunInfo.el, sunInfo.az, s.north);
  const day = Math.max(0, Math.min(1, (sunInfo.el + 2) / 10));       // 0 malam .. 1 siang
  const warm = Math.max(0, Math.min(1, sunInfo.el / 25));               // 0 dekat cakrawala .. 1 tinggi
  const sc = new THREE.Color().setRGB(1, 0.62 + 0.38 * warm, 0.38 + 0.6 * warm);
  sun.userData.dir = dir; sun.color.copy(sc);
  const real = st.mode === 'real';
  sun.intensity = (real ? 3.2 : 0.5) * day * (0.45 + 0.55 * warm);
  sun.visible = sunInfo.el > -1;
  const md = G.sunDir(42, (sunInfo.az + 180) % 360, s.north); moon.userData.dir = md;
  moon.intensity = (1 - day) * (real ? 0.7 : 0.3); moon.visible = day < 1; moon.castShadow = false;
  if (real) { hemi.color.setRGB(0.75 + 0.25 * day, 0.82 + 0.18 * day, 1); hemi.groundColor.setRGB(0.35 * (0.3 + 0.7 * day), 0.33 * (0.3 + 0.7 * day), 0.3 * (0.3 + 0.7 * day)); hemi.intensity = 0.35 + 0.55 * day; }
  else { hemi.color.set(0xffffff); hemi.groundColor.set(0xc8ccd0); hemi.intensity = 0.25 + 0.47 * day; }
  const sp = new THREE.Vector3(...dir);
  sky.material.uniforms.sunPosition.value.copy(sp); sky2.material.uniforms.sunPosition.value.copy(sp);
  renderer.toneMappingExposure = real ? (0.6 + 0.15 * day) : 1;
  fogCol.setRGB(0.05 + 0.73 * day, 0.08 + 0.76 * day, 0.14 + 0.76 * day).lerp(new THREE.Color(0xe2a57a), day * (1 - warm) * 0.8);
  stars.visible = real && sunInfo.el < -3; stars.material.opacity = Math.min(0.9, (-3 - sunInfo.el) / 6);
  const bg = $('#bg'); bg.classList.toggle('night', sunInfo.el < -4); bg.classList.toggle('dusk', sunInfo.el >= -4 && sunInfo.el < 8);
  envDirty = true; fitShadow();
  const hh = Math.floor(s.hour), mm = Math.round((s.hour - hh) * 60);
  const tt = String(hh % 24).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  $('#sunTime').textContent = tt; $('#tBig').textContent = tt; $('#tSlide').value = s.hour;
  const dirName = a => ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'][Math.round(a / 45) % 8];
  $('#sunInfo').textContent = sunInfo.el > 0 ? `Matahari: tinggi ${sunInfo.el.toFixed(0)}°, arah ${sunInfo.az.toFixed(0)}° (${dirName(sunInfo.az)}) · ${s.place}` : `Matahari sudah terbenam · ${s.place}`;
  req();
}
function fitShadow() {
  const bb = G.bbox(doc.ents.filter(e => layerOn(e.layer))) || { mn: [-5000, -5000, 0], mx: [5000, 5000, 3000] };
  const c = V.mul(V.add(bb.mn, bb.mx), 0.5), r0 = Math.max(4000, V.dist(bb.mn, bb.mx) * 0.6 + 1500);
  // matahari rendah: bayangan memanjang, jadi cakupan peta bayangan diperlebar
  const r = r0 + Math.min(r0 * 3, (bb.mx[2] - Math.min(0, bb.mn[2])) / Math.max(0.12, Math.tan(Math.max(0, sunInfo.el) * Math.PI / 180)));
  for (const L of [sun, moon]) {
    const d = L.userData.dir || [0.3, -0.4, 0.8];
    L.position.set(c[0] + d[0] * r * 3, c[1] + d[1] * r * 3, c[2] + d[2] * r * 3); L.target.position.set(...c); L.target.updateMatrixWorld();
  }
  const sc = sun.shadow.camera; sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = r * 0.5; sc.far = r * 6; sc.updateProjectionMatrix();
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = r / sun.shadow.mapSize.x * 2.2; sun.shadow.radius = 3;
  sun.castShadow = st.shadows && sunInfo.el > 0;
  ground.receiveShadow = st.shadows;
}
function applyMode() {
  const real = st.mode === 'real';
  renderer.toneMapping = real ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
  sky.visible = real; ground.material = real ? groundRealMat : groundShadowMat;
  if (real && !groundRealMat.map) { groundRealMat.map = texFor(matById('rumput')); groundRealMat.needsUpdate = true; }
  scene.environment = null;
  grid.visible = st.grid && !real; axisLines.forEach(l => l.visible = !real);
  scene.fog = real ? fog : null;
  $('#bg').style.opacity = real ? 0 : 1;
  document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.mode === st.mode));
  updateSun(); rebuildAll();
}
function updateEnv() {
  if (st.mode !== 'real' || !envDirty || NOGL) return;
  envDirty = false;
  if (envRT) envRT.dispose();
  if (!pmrem) pmrem = new THREE.PMREMGenerator(renderer);
  envRT = pmrem.fromScene(skyScene, 0, 0.1, 2000);
  scene.environment = envRT.texture; scene.environmentIntensity = 0.15 + 0.85 * Math.max(0, Math.min(1, (sunInfo.el + 2) / 10));
}

// ================= kamera =================
function viewDir() { return camS.tgt.clone().sub(camS.pos).normalize(); }
function camDist() { return camS.pos.distanceTo(camS.tgt); }
function applyCam() {
  const d = camDist();
  for (const c of [persp, ortho]) { c.position.copy(camS.pos); c.lookAt(camS.tgt); c.updateMatrixWorld(true); }
  persp.near = Math.max(5, d / 400); fog.near = d * 2.5; fog.far = d * 30; persp.far = Math.max(2e6, d * 400); persp.updateProjectionMatrix();
  const hh = d * Math.tan(persp.fov * Math.PI / 360), ww = hh * persp.aspect;
  ortho.left = -ww; ortho.right = ww; ortho.top = hh; ortho.bottom = -hh; ortho.near = -persp.far; ortho.far = persp.far; ortho.updateProjectionMatrix();
  cam = st.persp ? persp : ortho;
  sky.scale.setScalar(persp.far * 0.4); sky.position.copy(camS.pos);
  stars.scale.setScalar(persp.far * 0.38); stars.position.copy(camS.pos);
  // grid mengikuti ukuran pandangan
  const k = d > 120000 ? 10 : 1; grid.scale.setScalar(k);
  req();
}
function orbit(dx, dy, pivot) {
  const P = pivot || camS.tgt.clone(), Z = new THREE.Vector3(0, 0, 1);
  const rot = (v, axis, a) => v.sub(P).applyAxisAngle(axis, a).add(P);
  const da = -dx * 0.0065, de = -dy * 0.0065;
  rot(camS.pos, Z, da); rot(camS.tgt, Z, da);
  const vd = viewDir(), right = new THREE.Vector3().crossVectors(vd, Z).normalize();
  const nd = vd.clone().applyAxisAngle(right, de);
  if (Math.abs(nd.z) < 0.997) { rot(camS.pos, right, de); rot(camS.tgt, right, de); }
  applyCam();
}
function wpp() { const h = canvas.clientHeight || 1; return 2 * camDist() * Math.tan(persp.fov * Math.PI / 360) / h; }
function pan(dx, dy) {
  const vd = viewDir(), Z = new THREE.Vector3(0, 0, 1); let right = new THREE.Vector3().crossVectors(vd, Z); if (right.lengthSq() < 1e-6) right.set(1, 0, 0); right.normalize();
  const up = new THREE.Vector3().crossVectors(right, vd).normalize(), k = wpp();
  const m = right.multiplyScalar(-dx * k).add(up.multiplyScalar(dy * k));
  camS.pos.add(m); camS.tgt.add(m); applyCam();
}
function zoomAt(f, px, py) {
  const d = camDist(); f = Math.max(Math.min(f, 50 / Math.max(d, 1) * 1e5), 120 / d);
  let P = null;
  if (px !== undefined) { const h = rayHit(px, py); P = h ? h.point : null; if (!P) { const r = ray(px, py); const t = -r.origin.z / r.direction.z; if (t > 0 && t < d * 20) P = r.origin.clone().addScaledVector(r.direction, t); } }
  if (!P) P = camS.tgt.clone();
  // titik di bawah jari tetap di tempatnya
  const off = camS.pos.clone().sub(camS.tgt);
  camS.tgt.sub(P).multiplyScalar(f).add(P);
  camS.pos.copy(camS.tgt).add(off.multiplyScalar(f));
  // jaga target tidak tertinggal di belakang objek: geser target ke titik
  applyCam();
}
function setView(v) {
  const bb = G.bbox(doc.ents.filter(e => layerOn(e.layer))) || { mn: [-4000, -4000, 0], mx: [4000, 4000, 3000] };
  const c = V.mul(V.add(bb.mn, bb.mx), 0.5), r = Math.max(2500, V.dist(bb.mn, bb.mx) * 0.5);
  const dirs = { iso: [0.66, -0.74, 0.36], top: [0, -0.001, 1], front: [0, -1, 0.0001], back: [0, 1, 0.0001], left: [-1, 0, 0.0001], right: [1, 0, 0.0001] };
  const d = V.norm(dirs[v] || dirs.iso), dist = r / Math.tan(persp.fov * Math.PI / 360) / Math.min(1, persp.aspect) * 0.95;
  camS.tgt.set(...c); camS.pos.set(c[0] + d[0] * dist, c[1] + d[1] * dist, c[2] + d[2] * dist);
  if (v !== 'iso' && v !== undefined && st.persp && v !== 'fit') { /* tampak lurus terlihat baik dengan paralel */ }
  applyCam();
}
function fitAll() {
  const vd = viewDir().negate(); const bb = G.bbox(doc.ents.filter(e => layerOn(e.layer)));
  if (!bb) { setView('iso'); return; }
  const c = V.mul(V.add(bb.mn, bb.mx), 0.5), r = Math.max(1500, V.dist(bb.mn, bb.mx) * 0.5);
  const dist = r / Math.tan(persp.fov * Math.PI / 360) / Math.min(1, persp.aspect) * 0.95;
  camS.tgt.set(...c); camS.pos.set(c[0] + vd.x * dist, c[1] + vd.y * dist, c[2] + vd.z * dist); applyCam();
}

// ================= render =================
let needR = true, animating = false;
function req() { needR = true; }
function resize() {
  const w = CW(), h = CH(); renderer.setSize(w, h, false); persp.aspect = w / h;
  for (const m of lineMats) m.resolution.set(w, h);
  applyCam(); req();
}
addEventListener('resize', resize);
function frame() {
  requestAnimationFrame(frame);
  if (playing) stepPlay();
  if (!needR) return; needR = false;
  updateEnv();
  renderer.render(scene, cam);
  drawLabels(); drawAxes();
}
// label dimensi dan sumbu kecil
const labelsEl = $('#labels'); const labelPool = [];
let liveLabels = [];
function proj(p) { const v = T3(p).project(cam); return { x: (v.x + 1) / 2 * CW(), y: (1 - v.y) / 2 * CH(), z: v.z }; }
function drawLabels() {
  const items = [];
  for (const e of doc.ents) if (e.t === 'dim' && layerOn(e.layer)) { const A = V.add(e.a, e.off), B = V.add(e.b, e.off); items.push({ p: V.lerp(A, B, 0.5), t: G.fmt(V.dist(e.a, e.b)) }); }
  for (const l of liveLabels) items.push({ ...l, live: true });
  while (labelPool.length < items.length) { const d = document.createElement('div'); d.className = 'dl'; labelsEl.appendChild(d); labelPool.push(d); }
  labelPool.forEach((d, i) => {
    const it = items[i]; if (!it) { d.style.display = 'none'; return; }
    const q = proj(it.p); if (q.z > 1 || q.z < -1) { d.style.display = 'none'; return; }
    d.style.display = 'block'; d.style.left = q.x + 'px'; d.style.top = q.y + 'px'; d.textContent = it.t; d.classList.toggle('live', !!it.live);
  });
}
const axesEl = $('#axes');
function drawAxes() {
  const m = new THREE.Matrix4().extractRotation(cam.matrixWorldInverse); const ax = [[1, 0, 0, '#e5484d', 'X'], [0, 1, 0, '#30a46c', 'Y'], [0, 0, 1, '#3e63dd', 'Z']];
  let s = ''; for (const a of ax) { const v = new THREE.Vector3(a[0], a[1], a[2]).applyMatrix4(m); s += `<line x1="0" y1="0" x2="${v.x * 24}" y2="${-v.y * 24}" stroke="${a[3]}" stroke-width="3" stroke-linecap="round"/><text x="${v.x * 30}" y="${-v.y * 30 + 4}" fill="${a[3]}" font-size="11" font-weight="700" text-anchor="middle">${a[4]}</text>`; }
  const n = new THREE.Vector3(...G.sunDir(0, 0, doc.sun.north)).applyMatrix4(m); s += `<text x="${n.x * 30}" y="${-n.y * 30 + 18}" fill="#ffb347" font-size="10" text-anchor="middle">U</text>`;
  axesEl.innerHTML = s;
}

// ================= pengambilan titik (inferensi) =================
const raycaster = new THREE.Raycaster();
function ray(px, py) { raycaster.setFromCamera(new THREE.Vector2(px / CW() * 2 - 1, -(py / CH()) * 2 + 1), cam); return raycaster.ray; }
function rayHit(px, py) {
  ray(px, py);
  const meshes = []; for (const [, o] of objs) if (o.grp.visible) { if (o.mesh) meshes.push(o.mesh); for (const m of o.meshes) meshes.push(m); }
  const hits = raycaster.intersectObjects(meshes, false);
  let first = null;
  for (const h of hits) {
    const tr = triOf(h); if (excludeIds.has(h.object.userData.id) || (tr && excludeIds.has(tr[0]))) continue;
    if (!first) { first = h; const e = tr && entById(tr[0]); if (e && e.t === 'solid' && e.h === 0) return h; continue; }
    // muka datar yang menempel di permukaan lain didahulukan
    if (h.distance > first.distance + Math.max(3, first.distance * 2e-4)) break;
    const e = tr && entById(tr[0]); if (e && e.t === 'solid' && e.h === 0) return h;
  }
  return first;
}
let excludeIds = new Set();
const triOf = h => h.object.userData.tri ? h.object.userData.tri[h.faceIndex] : [h.object.userData.id, 'mesh'];
const SNAPR = COARSE ? 26 : 14;
function closestOnSegToRay(a, b, r) {
  const A = T3(a), B = T3(b), u = B.clone().sub(A), L = u.length(); if (L < 1e-6) return { p: a, s: 0 };
  u.divideScalar(L); const w0 = A.clone().sub(r.origin), bb = u.dot(r.direction), d = u.dot(w0), e = r.direction.dot(w0), den = 1 - bb * bb;
  let s = den < 1e-9 ? 0 : (bb * e - d) / den; s = Math.max(0, Math.min(L, s));
  return { p: A3(A.addScaledVector(u, s)), s };
}
function closestOnLineToRay(o, dir, r) {
  const u = T3(dir).normalize(), A = T3(o), w0 = A.clone().sub(r.origin), bb = u.dot(r.direction), d = u.dot(w0), e = r.direction.dot(w0), den = 1 - bb * bb;
  const s = den < 1e-9 ? 0 : (bb * e - d) / den; return { p: A3(A.addScaledVector(u, s)), s };
}
function rayPlane(r, f) {
  const n = T3(f.n), d = r.direction.dot(n); if (Math.abs(d) < 1e-9) return null;
  const t = T3(f.o).sub(r.origin).dot(n) / d; if (t < 0) return null;
  return A3(r.origin.clone().addScaledVector(r.direction, t));
}
function snapGrid(p, f) {
  if (!st.snapStep) return p; const l = G.toLocal(f, p), s = st.snapStep;
  return G.toWorld(f, Math.round(l[0] / s) * s, Math.round(l[1] / s) * s, l[2]);
}
// opts: {from: titik acuan, plane: kerangka bidang, axes: [..]}
function pick(px, py, opts = {}) {
  const r = ray(px, py).clone(); const hit = rayHit(px, py);
  const hitD = hit ? hit.distance : Infinity;
  let best = null, bd = SNAPR;
  for (const s of snapPts) {
    if (excludeIds.has(s.id)) continue;
    const q = proj(s.p); if (q.z > 1) continue;
    const dd = Math.hypot(q.x - px, q.y - py) + (s.k === 'mid' ? 4 : s.k === 'cen' ? 3 : 0);
    if (dd < bd) { const along = T3(s.p).sub(r.origin).dot(r.direction); if (along > hitD * 1.002 + 30) continue; bd = dd; best = { p: s.p.slice(), kind: s.k, id: s.id }; }
  }
  if (!best) {
    let be = SNAPR * 0.75;
    for (const s of snapSegs) {
      if (excludeIds.has(s.id)) continue;
      const c = closestOnSegToRay(s.a, s.b, r), q = proj(c.p); if (q.z > 1) continue;
      const dd = Math.hypot(q.x - px, q.y - py);
      if (dd < be) { const along = T3(c.p).sub(r.origin).dot(r.direction); if (along > hitD * 1.002 + 30) continue; be = dd; best = { p: c.p, kind: 'edge', id: s.id, seg: s }; }
    }
  }
  let face = null;
  if (hit) {
    const ud = hit.object.userData, tr = triOf(hit), e = tr && entById(tr[0]);
    if (e && e.t === 'mesh') { const nn = hit.face.normal.clone().transformDirection(hit.object.matrixWorld); if (nn.dot(raycaster.ray.direction) > 0) nn.negate(); face = { id: e.id, fid: 'mesh', p: A3(hit.point), frame: G.frameFromNormal(A3(hit.point), A3(nn), Math.abs(nn.z) > 0.9 ? [1, 0, 0] : undefined), host: ud.id }; }
    else if (e) face = { id: e.id, fid: tr[1], p: A3(hit.point), frame: G.faceFrame(e, tr[1], A3(hit.point)), host: ud.id };
  }
  if (!best && face) best = { p: face.p, kind: 'face', id: face.id };
  if (best && face && best.kind !== 'face') best.face = face;
  if (best && best.kind === 'face') best.face = face;
  // bidang kerja
  const plane = opts.plane;
  if (plane) {
    if (best && best.kind !== 'face') best.p = V.sub(best.p, V.mul(plane.n, V.dot(V.sub(best.p, plane.o), plane.n)));
    else { const q = rayPlane(r, plane); if (q) best = { p: snapGrid(q, plane), kind: best && best.kind === 'face' && Math.abs(G.toLocal(plane, best.p)[2]) < 2 ? 'face' : 'plane', face: best && best.face }; }
  }
  if (!best) { const q = rayPlane(r, G.GROUND); if (q) best = { p: snapGrid(q, G.GROUND), kind: 'ground' }; }
  if (!best) return null;
  if (best.kind === 'face' && !plane && best.face) best.p = snapGrid(best.p, best.face.frame);
  // inferensi sumbu dari titik acuan
  if (opts.from && !['end', 'mid', 'cen'].includes(best.kind)) {
    const axes = opts.axes || [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    let ba = SNAPR * 1.3, axp = null;
    axes.forEach((a, i) => {
      const c = closestOnLineToRay(opts.from, a, r); if (Math.abs(c.s) < 1) return;
      const q = proj(c.p), dd = Math.hypot(q.x - px, q.y - py);
      if (dd < ba) { ba = dd; axp = { p: c.p, ax: i }; }
    });
    if (axp) { best = { ...best, p: axp.p, kind: 'axis', ax: axp.ax }; if (st.snapStep) { const d = V.sub(best.p, opts.from), L = V.len(d), s = st.snapStep; best.p = V.add(opts.from, V.mul(V.norm(d), Math.round(L / s) * s)); } }
  }
  best.p = best.p.map(x => G.round(x));
  return best;
}
const SNAPNAME = { end: 'Titik ujung', mid: 'Titik tengah', cen: 'Titik pusat', edge: 'Pada tepi', face: 'Pada muka', axis: '', plane: '', ground: '' };
const AXNAME = ['Sumbu merah (X)', 'Sumbu hijau (Y)', 'Sumbu biru (Z)'];
function showSnap(pk) {
  const el = $('#snap'), tip = $('#snaptip');
  if (!pk || !['end', 'mid', 'cen', 'edge', 'face', 'axis'].includes(pk.kind)) { el.style.display = tip.style.display = 'none'; return; }
  const q = proj(pk.p); el.className = pk.kind === 'mid' || pk.kind === 'cen' ? 'mid' : pk.kind; el.style.display = 'block'; el.style.left = q.x + 'px'; el.style.top = q.y + 'px';
  const t = pk.kind === 'axis' ? (pk.axName || AXNAME[pk.ax]) : SNAPNAME[pk.kind];
  if (t) { tip.textContent = t; tip.style.display = 'block'; tip.style.left = q.x + 'px'; tip.style.top = q.y + 'px'; } else tip.style.display = 'none';
}

// ================= garis bantu sementara =================
function clearPreview() { preview.children.slice().forEach(o => { preview.remove(o); o.geometry && o.geometry.dispose(); }); liveLabels = []; req(); }
function prevSeg(a, b, mat) { const l = segLines([[a, b]], mat || LM.rub); l.renderOrder = 10; preview.add(l); }
function prevFace(f, pts) {
  if (pts.length < 3) return;
  const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); const g = new THREE.ShapeGeometry(sh);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xff7a45, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
  const mx = new THREE.Matrix4().makeBasis(T3(f.u), T3(f.v), T3(f.n)).setPosition(T3(f.o)); m.applyMatrix4(mx); m.renderOrder = 9; preview.add(m);
  const ws = pts.map(p => G.toWorld(f, p[0], p[1], 0)); for (let i = 0; i < ws.length; i++) prevSeg(ws[i], ws[(i + 1) % ws.length]);
}
const axisMat = ax => [LM.rubX, LM.rubY, LM.rubZ][ax] || LM.rub;

// ================= alat =================
const ICON = {
  pilih: '<path d="M5 3l14 8-6 1.5L10 19z"/>',
  garis: '<path d="M4 20 20 4"/><circle cx="4" cy="20" r="1.6"/><circle cx="20" cy="4" r="1.6"/>',
  persegi: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
  lingkaran: '<circle cx="12" cy="12" r="8"/><path d="M12 12h8"/>',
  dorong: '<path d="M5 15h10v5H5z"/><path d="M5 15l4-4h10l-4 4M19 11v5l-4 4"/><path d="M12 9V2M9 5l3-3 3 3"/>',
  pindah: '<path d="M12 3v18M3 12h18M12 3 9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  putar: '<path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M20 4v5h-5"/>',
  skala: '<rect x="3" y="11" width="10" height="10"/><path d="M13 11V3h8v8h-8M16 8l5-5"/>',
  ukur: '<path d="M3 17 17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
  dimensi: '<path d="M4 8v8M20 8v8M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3"/>',
  cat: '<path d="M4 11l7-7 8 8-7 7z"/><path d="M19 12c1.5 2 2 3.5 2 4.5a2 2 0 0 1-4 0c0-1 .5-2.5 2-4.5z"/>',
  hapus: '<path d="M8 20h11M4 15l9-11 7 6-8 10H8z"/><path d="M8 9l7 6"/>',
  orbit: '<ellipse cx="12" cy="12" rx="9" ry="4"/><path d="M12 3v18"/>'
};
const TOOLS = [
  ['pilih', 'Pilih', 'Space'], ['orbit', 'Orbit', 'O'], '|', ['garis', 'Garis', 'L'], ['persegi', 'Persegi', 'R'], ['lingkaran', 'Lingkaran', 'C'], ['dorong', 'Dorong', 'P'], '|',
  ['pindah', 'Pindah', 'M'], ['putar', 'Putar', 'Q'], ['skala', 'Skala', 'S'], '|', ['ukur', 'Ukur', 'T'], ['dimensi', 'Dimensi', 'D'], ['cat', 'Cat', 'B'], ['hapus', 'Hapus', 'E']
];
let tool = 'pilih', T = {};      // T: data alat yang sedang jalan
let typed = '', lastEdit = null, arrayFn = null, hoverP = null;  // lastEdit: fungsi untuk mengubah gambar terakhir dengan angka
function buildDock() {
  const d = $('#dock'); d.innerHTML = '';
  for (const t of TOOLS) {
    if (t === '|') { const s = document.createElement('div'); s.className = 'dsep'; d.appendChild(s); continue; }
    const b = document.createElement('button'); b.className = 'tool'; b.dataset.tool = t[0]; b.title = t[1] + ' (' + t[2] + ')';
    b.innerHTML = `<svg viewBox="0 0 24 24">${ICON[t[0]]}</svg><span>${t[1]}</span>`;
    b.onclick = () => setTool(t[0]); d.appendChild(b);
  }
}
function setTool(t) {
  cancelTool(); tool = t; lastEdit = null;
  document.querySelectorAll('.tool').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  closeSheets(t === 'cat' ? 'shPaint' : null);
  if (t === 'cat') openSheet('shPaint');
  canvas.style.cursor = t === 'pilih' || t === 'orbit' ? 'default' : 'crosshair';
  ui();
}
function cancelTool() { const r = T.restore; T = {}; hoverP = null; if (r) r(); excludeIds = new Set(); clearPreview(); showSnap(null); }
const busy = () => Object.keys(T).some(k => k !== 'multi');
function setPrompt(p, lab, val) { $('#prompt').textContent = p; $('#vlab').textContent = lab || 'Nilai'; if (!typed) $('#vval').textContent = val ?? ''; }
function chip(label, on, fn) { const b = document.createElement('button'); b.className = 'chip' + (on ? ' on' : ''); b.textContent = label; b.onclick = () => { fn(); ui(); }; return b; }
function ui() {
  const c = $('#chips'); c.innerHTML = '';
  const P = {
    pilih: ['Tap objek untuk memilih. Geser untuk memutar pandangan', 'Dipilih', st.sel.size ? st.sel.size + ' objek' : ''],
    orbit: ['Geser satu jari untuk memutar pandangan', '', ''],
    garis: [T.pts ? 'Tap titik berikutnya. Kembali ke titik awal untuk menutup bidang' : 'Tap titik awal garis', 'Panjang', ''],
    persegi: [T.p0 ? 'Tap sudut seberang, atau ketik panjang;lebar' : 'Tap sudut pertama persegi (di tanah atau di muka objek)', 'Ukuran', ''],
    lingkaran: [T.c ? 'Tap untuk jari-jari, atau ketik' : 'Tap titik pusat lingkaran', 'Jari-jari', ''],
    dorong: [T.ent ? 'Seret lalu lepas, atau ketik jaraknya' : 'Tekan sisi objek lalu seret', 'Jarak', ''],
    pindah: [st.sel.size ? (T.base ? 'Tap titik tujuan, atau ketik jarak' : 'Tap titik dasar pemindahan') : 'Tap objek yang akan dipindah', 'Jarak', ''],
    putar: [!st.sel.size ? 'Tap objek yang akan diputar' : !T.c ? 'Tap titik pusat putaran' : !T.r ? 'Tap arah awal' : 'Tap arah akhir, atau ketik sudut', 'Sudut', ''],
    skala: [!st.sel.size ? 'Tap objek yang akan diskala' : !T.c ? 'Tap titik dasar skala' : !T.r ? 'Tap titik acuan' : 'Tap titik baru, atau ketik faktor', 'Faktor', ''],
    ukur: [T.a ? 'Tap titik kedua' : 'Tap titik pertama untuk mengukur', 'Jarak', ''],
    dimensi: [!T.a ? 'Tap titik awal dimensi' : !T.b ? 'Tap titik akhir dimensi' : 'Tap posisi garis dimensi', 'Jarak', ''],
    cat: ['Tap sisi objek untuk mengecat dengan ' + matById(st.mat).name, '', ''],
    hapus: ['Tap objek atau garis untuk menghapus', '', '']
  }[tool];
  setPrompt(...P);
  if (tool === 'pilih' && st.sel.size) { c.append(chip('Hapus', false, delSel), chip('Duplikat', false, dupSel), chip('Info', false, () => openSheet('shInfo'))); }
  if (tool === 'garis' && T.pts) c.append(chip('Selesai', false, () => { T = {}; clearPreview(); }));
  if (tool === 'lingkaran') { [12, 24, 48].forEach(n => c.append(chip(n + ' sisi', st.sides === n, () => st.sides = n))); c.append(chip('Poligon', st.polygon, () => st.polygon = !st.polygon)); }
  if (tool === 'dorong') c.append(chip('Salin muka', st.copyFace, () => st.copyFace = !st.copyFace));
  if (tool === 'pindah') c.append(chip('Salin', st.copy, () => st.copy = !st.copy));
  if (tool === 'putar') { c.append(chip('Salin', st.copy, () => st.copy = !st.copy), chip('Snap 15°', st.ang15, () => st.ang15 = !st.ang15)); }
  if (tool === 'cat') { c.append(chip('Seluruh objek', st.paintAll, () => st.paintAll = !st.paintAll), chip('Ambil bahan', !!st.pickMat, () => st.pickMat = !st.pickMat), chip('Bahan', false, () => openSheet('shPaint'))); }
  if (['pindah', 'putar', 'skala'].includes(tool) && st.sel.size) c.append(chip('Ganti objek', false, () => { st.sel.clear(); cancelTool(); sync(); }));
  if (busy()) c.append(chip('Batal', false, () => { cancelTool(); sync(); }));
  $('#valbox').classList.toggle('typing', !!typed); if (typed) $('#vval').textContent = typed;
  if ($('#shInfo').classList.contains('show')) fillInfo();
}

// ----- penerjemah angka ketikan -----
function parseLen(s) {
  s = s.trim().toLowerCase().replace(/\s+/g, '');
  const m = s.match(/^(-?\d*[.,]?\d+)(mm|cm|m)?$/); if (!m) return NaN;
  const v = parseFloat(m[1].replace(',', '.')); return m[2] === 'm' ? v * 1000 : m[2] === 'cm' ? v * 10 : v;
}
function parsePair(s) {
  let parts = s.split(/[;x*]|\s+/).filter(Boolean);
  if (parts.length === 1 && /^\-?\d+,\-?\d+$/.test(s.trim())) parts = s.split(',');
  return parts.map(parseLen);
}
function commitTyped() {
  const s = typed; typed = ''; $('#pad').classList.remove('show');
  if (!s) { ui(); return; }
  const mArr = s.trim().match(/^[x*](\d+)$/i);
  try {
    if (mArr && arrayFn) arrayFn(+mArr[1]);
    else if (busy() && TOOL[tool].typed) TOOL[tool].typed(s);
    else if (lastEdit) lastEdit(s);
    else toast('Mulai gambar dulu, lalu ketik angkanya');
  } catch (e) { toast('Nilai tidak bisa dipakai: ' + s); }
  ui();
}

// ----- pembuat objek -----
function addEnt(e) { e.layer = doc.active; doc.ents.push(e); return e; }
function frameAt(f, p) { return { o: p.slice(), u: f.u.slice(), v: f.v.slice(), n: f.n.slice() }; }
function planeFromPick(pk) {
  if (pk.face && pk.kind === 'face') { const f = pk.face.frame; return { o: pk.p.slice(), u: f.u, v: f.v, n: f.n, onFace: pk.face }; }
  return { o: [pk.p[0], pk.p[1], pk.p[2]], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
}
function liveSel() { return doc.ents.filter(e => st.sel.has(e.id)); }
// tambahkan lubang milik objek induk yang ikut dipilih
function withCut(list) { const ids = new Set(list.map(e => e.id)); const out = list.slice(); for (const e of doc.ents) if (e.cut && ids.has(e.cut) && !ids.has(e.id)) { out.push(e); ids.add(e.id); } return out; }
// salin sekumpulan objek, hubungan lubang-induk ikut dipetakan ke salinan
function cloneSet(objs) { const map = new Map(), out = objs.map(o => { const c = G.clone(o); map.set(o.id, c.id); return c; }); for (const c of out) { if (c.cut && map.has(c.cut)) c.cut = map.get(c.cut); if (c.host && map.has(c.host)) c.host = map.get(c.host); } return out; }
function removeWithCut(ids) { const del = new Set(ids); for (const e of doc.ents) if (e.cut && del.has(e.cut)) del.add(e.id); doc.ents = doc.ents.filter(e => !del.has(e.id)); for (const id of del) st.sel.delete(id); }

// Peristiwa alat: click(pk) dipanggil saat titik ditetapkan, hover(pk) saat bergerak
const TOOL = {
  pilih: {
    tap(pk, ev) {
      const id = pk && ['end', 'mid', 'edge', 'face', 'cen'].includes(pk.kind) ? pk.id : null;
      if (!ev.shiftKey && !T.multi) st.sel.clear();
      if (id) { if (st.sel.has(id) && (ev.shiftKey || T.multi)) st.sel.delete(id); else st.sel.add(id); }
      sync(); ui();
    }
  },
  garis: {
    opts: () => T.pts ? { from: T.pts[T.pts.length - 1], plane: T.plane } : {},
    click(pk) {
      if (!T.pts) { T.pts = [pk.p]; T.made = []; T.plane = null; T.before = snapshot(); return; }
      const last = T.pts[T.pts.length - 1];
      if (V.dist(last, pk.p) < 1) { T = {}; clearPreview(); return; }
      const before = snapshot();
      if (T.pts.length >= 3 && V.dist(T.pts[0], pk.p) < 1) {
        const f = G.faceFromLoop(T.pts);
        if (f) { doc.ents = doc.ents.filter(e => !T.made.includes(e.id)); const s = addEnt(G.makeSolid(f.frame, f.pts, 0, { mat: 'putih' })); pushUndo(T.before); toast('Bidang terbentuk. Pakai Dorong untuk memberi tebal'); T = {}; clearPreview(); sync(); return; }
      }
      const ln = addEnt({ id: G.newId(), t: 'line', a: last.slice(), b: pk.p.slice() });
      T.made.push(ln.id); T.pts.push(pk.p); pushUndo(before); sync();
      const id = ln.id, ptsRef = T.pts;
      lastEdit = s => { const L = parseLen(s); const e = entById(id); if (!e || !(L > 0)) throw 0; const b0 = snapshot(); const d = V.norm(V.sub(e.b, e.a)); e.b = V.add(e.a, V.mul(d, L)).map(x => G.round(x)); if (ptsRef[ptsRef.length - 1]) ptsRef[ptsRef.length - 1] = e.b; pushUndo(b0); sync(); };
    },
    hover(pk) {
      clearPreview(); if (!T.pts || !pk) return;
      const a = T.pts[T.pts.length - 1]; prevSeg(a, pk.p, pk.kind === 'axis' ? axisMat(pk.ax) : LM.rub);
      liveLabels = [{ p: V.lerp(a, pk.p, 0.5), t: G.fmt(V.dist(a, pk.p)) }]; setPrompt($('#prompt').textContent, 'Panjang', G.fmt(V.dist(a, pk.p)));
    },
    typed(s) {
      if (!T.pts || !hoverP) { if (lastEdit) return lastEdit(s); throw 0; }
      const L = parseLen(s), a = T.pts[T.pts.length - 1]; if (!(L > 0)) throw 0;
      const d = V.norm(V.sub(hoverP, a)); TOOL.garis.click({ p: V.add(a, V.mul(d, L)).map(x => G.round(x)), kind: 'typed' });
    }
  },
  persegi: {
    opts: () => T.p0 ? { plane: T.plane } : {},
    click(pk) {
      if (!T.p0) { T.p0 = pk.p; T.plane = planeFromPick(pk); return; }
      const l = G.toLocal(T.plane, pk.p); if (Math.abs(l[0]) < 1 || Math.abs(l[1]) < 1) return;
      makeRect(l[0], l[1]); T = {}; clearPreview();
    },
    hover(pk) {
      clearPreview(); if (!T.p0 || !pk) return;
      const l = G.toLocal(T.plane, pk.p); prevFace(T.plane, [[0, 0], [l[0], 0], [l[0], l[1]], [0, l[1]]]);
      const t = G.fmt(Math.abs(l[0])).replace(' mm', '') + ' × ' + G.fmt(Math.abs(l[1]));
      liveLabels = [{ p: G.toWorld(T.plane, l[0] / 2, l[1] / 2, 0), t }]; setPrompt($('#prompt').textContent, 'Ukuran', t);
    },
    typed(s) {
      const [a, b] = parsePair(s); if (!(Math.abs(a) > 0 && Math.abs(b) > 0)) throw 0;
      if (!T.p0) { if (lastEdit) return lastEdit(s); throw 0; }
      const l = hoverP ? G.toLocal(T.plane, hoverP) : [1, 1];
      makeRect(Math.abs(a) * (l[0] < 0 ? -1 : 1) * Math.sign(a), Math.abs(b) * (l[1] < 0 ? -1 : 1) * Math.sign(b)); T = {}; clearPreview();
    }
  },
  lingkaran: {
    opts: () => T.c ? { plane: T.plane } : {},
    click(pk) {
      if (!T.c) { T.c = pk.p; T.plane = planeFromPick(pk); return; }
      const r = V.dist(T.c, pk.p); if (r < 1) return; makeCircle(r); T = {}; clearPreview();
    },
    hover(pk) {
      clearPreview(); if (!T.c || !pk) return; const r = V.dist(T.c, pk.p);
      prevFace(T.plane, G.circlePts(r, st.sides)); prevSeg(T.c, pk.p); liveLabels = [{ p: V.lerp(T.c, pk.p, 0.5), t: 'r ' + G.fmt(r) }]; setPrompt($('#prompt').textContent, 'Jari-jari', G.fmt(r));
    },
    typed(s) { const r = parseLen(s); if (!(r > 0)) throw 0; if (!T.c) { if (lastEdit) return lastEdit(s); throw 0; } makeCircle(r); T = {}; clearPreview(); }
  },
  dorong: {
    opts: () => ({}),
    click(pk) {
      if (!T.ent) {
        const f = pk && pk.face; arrayFn = null; if (!f) { toast('Tekan tepat di sisi sebuah objek'); return; }
        const e = entById(f.id); if (e && e.t === 'mesh') { toast('Model impor tidak bisa didorong/ditarik. Pakai Pindah, Putar atau Skala'); return; } if (!e || e.t !== 'solid') return;
        const axis = G.faceNormal(e, f.fid);
        T = { ent: e.id, fid: f.fid, axis, anchor: f.p, orig: JSON.stringify(e), before: snapshot(), copy: st.copyFace, d: 0 };
        if (T.copy) { const n = makeFaceCopy(e, f.fid); T.copyId = n.id; T.ent = n.id; T.fid = 'top'; T.orig = JSON.stringify(n); }
        excludeIds = new Set([T.ent]); arrayFn = null;
        const X = T; T.restore = () => { const i = doc.ents.findIndex(x => x.id === X.ent); if (i < 0) return; if (X.copyId) doc.ents.splice(i, 1); else doc.ents[i] = JSON.parse(X.orig); };
        return;
      }
      if (Math.abs(T.d) < 0.5) { cancelPush(); return; }
      finishPush();
    },
    hover(pk, px, py) {
      if (!T.ent) return;
      let d;
      if (pk && ['end', 'mid', 'cen', 'edge'].includes(pk.kind)) d = V.dot(V.sub(pk.p, T.anchor), T.axis);
      else d = V.dot(V.sub(closestOnLineToRay(T.anchor, T.axis, ray(px, py).clone()).p, T.anchor), T.axis);
      if (st.snapStep) d = Math.round(d / st.snapStep) * st.snapStep;
      applyPush(G.round(d));
    },
    typed(s) {
      const d = parseLen(s); if (isNaN(d)) throw 0;
      if (T.ent) { applyPush(d); finishPush(); return; }
      if (lastEdit) return lastEdit(s); throw 0;
    }
  },
  pindah: {
    opts: () => T.base ? { from: T.base } : {},
    click(pk) {
      if (!st.sel.size) { if (pk && pk.id) { st.sel.add(pk.id); T = { base: pk.p }; startXform(); sync(); } return; }
      if (!T.base) { T.base = pk.p; startXform(); return; }
      const d = V.sub(pk.p, T.base); applyMove(d); finishXform('pindah', d);
    },
    hover(pk) {
      if (!T.base || !pk) { clearPreview(); return; }
      clearPreview(); const d = V.sub(pk.p, T.base); applyMove(d);
      prevSeg(T.base, pk.p, pk.kind === 'axis' ? axisMat(pk.ax) : LM.rub); liveLabels = [{ p: V.lerp(T.base, pk.p, 0.5), t: G.fmt(V.len(d)) }];
      setPrompt($('#prompt').textContent, 'Jarak', G.fmt(V.len(d)));
    },
    typed(s) {
      const L = parseLen(s); if (!(Math.abs(L) > 0)) throw 0;
      if (T.base && hoverP) { const d = V.mul(V.norm(V.sub(hoverP, T.base)), L); applyMove(d); finishXform('pindah', d); return; }
      if (lastEdit) return lastEdit(s); throw 0;
    }
  },
  putar: {
    opts: () => T.c && !T.r ? { from: T.c } : {},
    click(pk) {
      if (!st.sel.size) { if (pk && pk.id) { st.sel.add(pk.id); sync(); } return; }
      if (!T.c) { T.c = pk.p; T.axis = pk.face && pk.kind === 'face' ? pk.face.frame.n.slice() : [0, 0, 1]; if (Math.abs(T.axis[2]) > 0.9) T.axis = [0, 0, 1]; T.pf = G.frameFromNormal(T.c, T.axis); return; }
      if (!T.r) { const l = G.toLocal(T.pf, pk.p); if (Math.hypot(l[0], l[1]) < 1) return; T.r = Math.atan2(l[1], l[0]); startXform(); return; }
      const a = rotAngle(pk.p); applyRot(a); finishXform('putar', a);
    },
    hover(pk) {
      clearPreview(); if (!T.c || !pk) return;
      prevSeg(T.c, pk.p, T.r === undefined ? LM.guide : LM.rub);
      if (T.r !== undefined) { const a = rotAngle(pk.p); applyRot(a); const deg = a * 180 / Math.PI; liveLabels = [{ p: pk.p, t: deg.toFixed(1).replace('.', ',') + '°' }]; setPrompt($('#prompt').textContent, 'Sudut', deg.toFixed(1).replace('.', ',') + '°'); }
    },
    typed(s) {
      const a = parseFloat(s.replace(',', '.')); if (isNaN(a)) throw 0;
      if (T.r !== undefined) { applyRot(a * Math.PI / 180); finishXform('putar', a * Math.PI / 180); return; }
      if (lastEdit) return lastEdit(s); throw 0;
    }
  },
  skala: {
    opts: () => T.c && !T.r ? { from: T.c } : {},
    click(pk) {
      if (!st.sel.size) { if (pk && pk.id) { st.sel.add(pk.id); sync(); } return; }
      if (!T.c) { T.c = pk.p; return; }
      if (!T.r) { const r = V.dist(T.c, pk.p); if (r < 1) return; T.r = r; startXform(); return; }
      const k = V.dist(T.c, pk.p) / T.r; applyScale(k); finishXform('skala', k);
    },
    hover(pk) {
      clearPreview(); if (!T.c || !pk) return; prevSeg(T.c, pk.p, LM.guide);
      if (T.r) { const k = Math.max(0.01, V.dist(T.c, pk.p) / T.r); applyScale(k); liveLabels = [{ p: pk.p, t: '× ' + k.toFixed(2).replace('.', ',') }]; }
    },
    typed(s) { const k = parseFloat(s.replace(',', '.')); if (!(k > 0)) throw 0; if (T.c) { if (!T.r) { T.r = 1; startXform(); } applyScale(k); finishXform('skala', k); return; } throw 0; }
  },
  ukur: {
    opts: () => T.a ? { from: T.a } : {},
    click(pk) {
      if (!T.a || T.done) { T = { a: pk.p }; clearPreview(); return; }
      const d = V.sub(pk.p, T.a); T.done = true;
      toast(`Jarak ${G.fmt(V.len(d))} · ΔX ${G.fmt(Math.abs(d[0]))} · ΔY ${G.fmt(Math.abs(d[1]))} · ΔZ ${G.fmt(Math.abs(d[2]))}`, 6000);
    },
    hover(pk) { if (!T.a || T.done || !pk) return; clearPreview(); prevSeg(T.a, pk.p, pk.kind === 'axis' ? axisMat(pk.ax) : LM.rub); liveLabels = [{ p: V.lerp(T.a, pk.p, 0.5), t: G.fmt(V.dist(T.a, pk.p)) }]; setPrompt($('#prompt').textContent, 'Jarak', G.fmt(V.dist(T.a, pk.p))); }
  },
  dimensi: {
    opts: () => T.a && !T.b ? { from: T.a } : {},
    click(pk) {
      if (!T.a) { T.a = pk.p; return; }
      if (!T.b) { if (V.dist(T.a, pk.p) < 1) return; T.b = pk.p; return; }
      const before = snapshot(); addEnt({ id: G.newId(), t: 'dim', a: T.a, b: T.b, off: dimOff(pk.p) }); pushUndo(before); T = {}; clearPreview(); sync();
    },
    hover(pk) {
      clearPreview(); if (!T.a || !pk) return;
      if (!T.b) { prevSeg(T.a, pk.p, pk.kind === 'axis' ? axisMat(pk.ax) : LM.rub); liveLabels = [{ p: V.lerp(T.a, pk.p, 0.5), t: G.fmt(V.dist(T.a, pk.p)) }]; return; }
      const e = { a: T.a, b: T.b, off: dimOff(pk.p) }; for (const s of dimSegs(e)) prevSeg(s[0], s[1], LM.rub);
      liveLabels = [{ p: V.lerp(V.add(T.a, e.off), V.add(T.b, e.off), 0.5), t: G.fmt(V.dist(T.a, T.b)) }];
    }
  },
  cat: {
    tap(pk) {
      const f = pk && pk.face; if (!f) return; const e = entById(f.id); if (e && e.t === 'mesh') { if (st.pickMat) return; const b0 = snapshot(); e.mat = st.mat; pushUndo(b0); sync(); return; } if (!e || e.t !== 'solid') return;
      if (st.pickMat) { st.mat = e.fm[f.fid] || e.mat; st.pickMat = false; buildPalette(); toast('Bahan diambil: ' + matById(st.mat).name); ui(); return; }
      const before = snapshot();
      const targets = st.sel.has(e.id) && st.paintAll ? liveSel().filter(x => x.t === 'solid') : [e];
      for (const x of targets) { if (st.paintAll) { x.mat = st.mat; x.fm = {}; } else x.fm[f.fid] = st.mat; }
      pushUndo(before); sync();
    }
  },
  hapus: {
    tap(pk) { if (!pk || !pk.id || ['ground', 'plane', 'axis'].includes(pk.kind)) return; const before = snapshot(); removeWithCut([pk.id]); pushUndo(before); sync(); }
  },
  orbit: {}
};
function dimOff(p) {
  const ab = V.norm(V.sub(T.b, T.a)), w = V.sub(p, T.a); const perp = V.sub(w, V.mul(ab, V.dot(w, ab)));
  return perp.map(x => G.round(x));
}
function makeRect(dx, dy) {
  const before = snapshot(); const f = frameAt(T.plane, T.p0);
  const pts = [[0, 0], [dx, 0], [dx, dy], [0, dy]].map(p => p.map(x => G.round(x)));
  const host = T.plane.onFace && entById(T.plane.onFace.id);
  const s = addEnt(G.makeSolid(f, pts, 0, { mat: host ? (host.fm[T.plane.onFace.fid] || host.mat) : 'putih' }));
  if (host && !host.cut) s.host = host.id;
  pushUndo(before); sync();
  const id = s.id, plane = T.plane, p0 = T.p0, sx = Math.sign(dx), sy = Math.sign(dy);
  lastEdit = str => { const [a, b] = parsePair(str); if (!(a > 0 && b > 0)) throw 0; const e = entById(id); if (!e) throw 0; const b0 = snapshot(); const n = G.makeSolid(frameAt(plane, p0), [[0, 0], [a * sx, 0], [a * sx, b * sy], [0, b * sy]], e.h, { mat: e.mat }); Object.assign(e, { o: n.o, u: n.u, v: n.v, n: n.n, pts: n.pts }); pushUndo(b0); sync(); };
  toast('Persegi ' + G.fmt(Math.abs(dx)).replace(' mm', '') + ' × ' + G.fmt(Math.abs(dy)) + '. Pilih Dorong untuk menaikkan', 3500);
}
function makeCircle(r) {
  const before = snapshot(); const f = frameAt(T.plane, T.c);
  const host = T.plane.onFace && entById(T.plane.onFace.id);
  const s = addEnt(G.makeSolid(f, G.circlePts(r, st.sides), 0, { curved: !st.polygon, mat: host ? (host.fm[T.plane.onFace.fid] || host.mat) : 'putih' }));
  if (host && !host.cut) s.host = host.id;
  pushUndo(before); sync();
  const id = s.id, sides = st.sides;
  lastEdit = str => { const rr = parseLen(str); if (!(rr > 0)) throw 0; const e = entById(id); if (!e) throw 0; const b0 = snapshot(); e.pts = G.circlePts(rr, sides); pushUndo(b0); sync(); };
}
function makeFaceCopy(e, fid) {
  const fr = G.faceFrame(e, fid);
  let pts;
  if (fid === 'top') pts = e.pts.map(p => p.slice());
  else if (fid === 'bot') pts = e.pts.map(p => [p[0], -p[1]]);
  else { const i = +fid.slice(1), a = e.pts[i], b = e.pts[(i + 1) % e.pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); pts = [[0, 0], [L, 0], [L, e.h], [0, e.h]]; }
  const n = G.makeSolid(fr, pts, 0, { mat: e.fm[fid] || e.mat, curved: fid === 'top' || fid === 'bot' ? e.curved : false });
  n.layer = doc.active; doc.ents.push(n); return n;
}
function applyPush(d) {
  T.d = d; const i = doc.ents.findIndex(x => x.id === T.ent); if (i < 0) return;
  const s = JSON.parse(T.orig); G.pushPull(s, T.fid, d); markCut(s, JSON.parse(T.orig), T.fid, d); doc.ents[i] = s;
  clearPreview(); liveLabels = [{ p: V.add(T.anchor, V.mul(T.axis, d)), t: G.fmt(d) }]; setPrompt('Seret lalu lepas, atau ketik jaraknya', 'Jarak', G.fmt(d));
  sync();
}
// muka yang digambar di atas objek lalu didorong ke dalam menjadi lubang pada objek itu
function markCut(s, o, fid, d) {
  if (!s.host || !entById(s.host) || o.h !== 0 || fid !== 'top') return;
  if (d < 0) s.cut = s.host; else delete s.cut;
}
function finishPush() {
  const id = T.ent, fid = T.fid, orig = T.orig, before = T.before;
  if (T.copyId && T.d < 0) { const e = entById(id); if (e && e.h === 0) { cancelPush(); return; } }
  pushUndo(before); excludeIds = new Set(); T = {}; clearPreview(); sync();
  lastEdit = s => { const d = parseLen(s); if (isNaN(d)) throw 0; const i = doc.ents.findIndex(x => x.id === id); if (i < 0) throw 0; const b0 = snapshot(); const n = JSON.parse(orig); G.pushPull(n, fid, d); markCut(n, JSON.parse(orig), fid, d); doc.ents[i] = n; pushUndo(b0); sync(); };
}
function cancelPush() { cancelTool(); sync(); }
function startXform() {
  const L0 = withCut(liveSel()); T.before = snapshot(); T.origs = L0.map(e => JSON.stringify(e)); T.ids = L0.map(e => e.id);
  excludeIds = new Set(T.ids); arrayFn = null;
  const X = T; T.restore = () => { X.ids.forEach((id, k) => { const i = doc.ents.findIndex(x => x.id === id); if (i >= 0) doc.ents[i] = JSON.parse(X.origs[k]); }); doc.ents = doc.ents.filter(e => !(X.copies || []).includes(e.id)); };
}
function xformPrep() {
  // kembalikan ke posisi awal lalu terapkan ulang
  T.ids.forEach((id, k) => { const i = doc.ents.findIndex(x => x.id === id); if (i >= 0) doc.ents[i] = JSON.parse(T.origs[k]); });
  doc.ents = doc.ents.filter(e => !(T.copies || []).includes(e.id)); T.copies = [];
  if (st.copy && tool !== 'skala') return cloneSet(T.origs.map(o => JSON.parse(o))).map(c => { doc.ents.push(c); T.copies.push(c.id); return c; });
  return T.ids.map(id => entById(id));
}
function applyMove(d) { if (!T.ids) return; xformPrep().forEach(e => G.translate(e, d)); T.last = d; sync(); }
function rotAngle(p) {
  const l = G.toLocal(T.pf, p); let a = Math.atan2(l[1], l[0]) - T.r;
  while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI;
  if (st.ang15) a = Math.round(a / (Math.PI / 12)) * Math.PI / 12; return a;
}
function applyRot(a) { if (!T.ids) return; xformPrep().forEach(e => G.rotateEnt(e, T.c, T.axis, a)); sync(); }
function applyScale(k) { if (!T.ids) return; xformPrep().forEach(e => G.scaleEnt(e, T.c, k)); sync(); }
function finishXform(kind, val) {
  const before = T.before, origs = T.origs, ids = T.ids, c = T.c, axis = T.axis, copies = T.copies || [], wasCopy = st.copy && kind !== 'skala';
  pushUndo(before);
  if (wasCopy) { st.sel = new Set(copies); }
  excludeIds = new Set(); T = {}; clearPreview(); sync();
  const redoWith = (v) => {
    const b0 = snapshot();
    doc.ents = doc.ents.filter(e => !copies.includes(e.id)); copies.length = 0;
    ids.forEach((id, k) => { const i = doc.ents.findIndex(x => x.id === id); if (i >= 0) doc.ents[i] = JSON.parse(origs[k]); });
    const targets = wasCopy ? cloneSet(origs.map(o => JSON.parse(o))).map(cc => { doc.ents.push(cc); copies.push(cc.id); return cc; }) : ids.map(id => entById(id));
    targets.forEach(e => kind === 'pindah' ? G.translate(e, v) : kind === 'putar' ? G.rotateEnt(e, c, axis, v) : G.scaleEnt(e, c, v));
    if (wasCopy) st.sel = new Set(copies);
    pushUndo(b0); sync();
  };
  lastEdit = s => {
    if (kind === 'pindah') { const L = parseLen(s); if (!(Math.abs(L) > 0)) throw 0; redoWith(V.mul(V.norm(val), L)); val = V.mul(V.norm(val), L); }
    else if (kind === 'putar') { const a = parseFloat(s.replace(',', '.')) * Math.PI / 180; if (isNaN(a)) throw 0; redoWith(a); val = a; }
    else { const k = parseFloat(s.replace(',', '.')); if (!(k > 0)) throw 0; redoWith(k); val = k; }
  };
  arrayFn = wasCopy ? (n => {
    if (n < 1 || n > 200) throw 0;
    const b0 = snapshot(); const add = [];
    for (let j = 2; j <= n; j++) cloneSet(origs.map(o => JSON.parse(o))).forEach(cc => { if (kind === 'pindah') G.translate(cc, V.mul(val, j)); else G.rotateEnt(cc, c, axis, val * j); doc.ents.push(cc); add.push(cc.id); });
    pushUndo(b0); sync(); toast(n + ' salinan berjajar'); arrayFn = null;
  }) : null;
}
function delSel() { if (!st.sel.size) return; const before = snapshot(); removeWithCut([...st.sel]); st.sel.clear(); pushUndo(before); sync(); ui(); }
function dupSel() {
  if (!st.sel.size) return; const before = snapshot(); const sel = liveSel(), all = withCut(sel);
  const cl = cloneSet(all); cl.forEach(c => { G.translate(c, [1000, 1000, 0]); doc.ents.push(c); });
  st.sel = new Set(cl.slice(0, sel.length).map(c => c.id)); pushUndo(before); sync(); ui(); toast('Salinan digeser 1000 mm. Pakai Pindah untuk menaruhnya');
}

// ================= masukan sentuh / mouse =================
const ptrs = new Map(); let gest = null, press = null, lastPk = null;
const tapTool = () => ['pilih', 'cat', 'hapus'].includes(tool);
function evXY(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
function doPick(x, y) { const fn = TOOL[tool].opts; const pk = pick(x, y, fn ? fn() : {}); return pk; }
canvas.addEventListener('pointerdown', e => {
  canvas.focus({ preventScroll: true });
  canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.pointerType });
  if (e.pointerType === 'mouse' && (e.button === 1 || e.button === 2)) { gest = { kind: 'morbit', x: e.clientX, y: e.clientY, pivot: pivotAt(...evXY(e)) }; return; }
  if (e.pointerType === 'mouse' && e.shiftKey && tool === 'pilih') { gest = { kind: 'mpan', x: e.clientX, y: e.clientY }; return; }
  if (ptrs.size >= 2) { // mulai gerakan dua/tiga jari: batalkan tekanan yang tertunda
    if (press && press.pending) { clearTimeout(press.timer); press = null; }
    else if (press && press.committed && press.startedStep) { cancelTool(); sync(); ui(); }
    press = null; startGesture(); return;
  }
  const [x, y] = evXY(e);
  press = { x, y, sx: e.clientX, sy: e.clientY, moved: false, pen: e.pointerType === 'pen', id: e.pointerId };
  if (tool === 'orbit' || (tapTool() && e.pointerType !== 'pen' && tool === 'pilih')) { press.orbitable = true; press.pivot = pivotAt(x, y); return; }
  if (tapTool()) { press.orbitable = tool !== 'cat' || true; press.pivot = pivotAt(x, y); return; }
  // alat gambar: tetapkan titik saat ditekan (tunda sebentar di layar sentuh, siapa tahu jari kedua menyusul)
  const pk = doPick(x, y);
  const commit = () => { if (!press) return; press.pending = false; press.committed = true; press.startedStep = !busy(); if (pk) { TOOL[tool].click(pk); lastPk = pk; } ui(); };
  if (e.pointerType === 'touch') { press.pending = true; press.timer = setTimeout(commit, 90); press.commit = commit; }
  else commit();
});
canvas.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (p) { p.px = p.x; p.py = p.y; p.x = e.clientX; p.y = e.clientY; }
  if (gest) { moveGesture(e); return; }
  const [x, y] = evXY(e);
  if (press && press.id === e.pointerId) {
    const dist = Math.hypot(e.clientX - press.sx, e.clientY - press.sy);
    if (!press.moved && dist > (e.pointerType === 'mouse' ? 4 : 9)) { press.moved = true; if (press.pending) { clearTimeout(press.timer); press.commit(); } if (press.orbitable) { gest = { kind: 'orbit1', x: e.clientX, y: e.clientY, pivot: press.pivot }; press = null; return; } }
  }
  if (tapTool() || tool === 'orbit') { if (e.pointerType === 'mouse' && !press) { const pk = pick(x, y); showSnap(pk && pk.kind !== 'ground' ? pk : null); } return; }
  if (press && press.pending) return;
  if (!press && e.pointerType === 'touch') return;
  const pk = doPick(x, y); lastPk = pk; hoverP = pk && pk.p; showSnap(pk);
  if (TOOL[tool].hover) TOOL[tool].hover(pk, x, y);
  req();
});
function endPtr(e) {
  const had = ptrs.has(e.pointerId); ptrs.delete(e.pointerId);
  if (gest) { if (ptrs.size === 0) gest = null; else if (gest.kind !== 'morbit' && gest.kind !== 'mpan') startGesture(); return; }
  if (!press || press.id !== e.pointerId) return;
  const [x, y] = evXY(e); const pr = press; press = null;
  if (tapTool()) { if (!pr.moved && TOOL[tool].tap) TOOL[tool].tap(pick(x, y), e); ui(); return; }
  if (tool === 'orbit') return;
  if (pr.pending) { clearTimeout(pr.timer); pr.commit(); }
  if (pr.moved && busy()) { const pk = doPick(x, y); if (pk) TOOL[tool].click(pk); }
  if (e.pointerType === 'touch') showSnap(null);
  ui(); req();
}
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = evXY(e); const k = e.ctrlKey ? 0.01 : 0.0015; zoomAt(Math.exp(e.deltaY * k), x, y); }, { passive: false });
// gestur pinch Safari di Mac/iPad dengan trackpad
canvas.addEventListener('gesturestart', e => e.preventDefault());
function pivotAt(x, y) { const h = rayHit(x, y); return h ? h.point.clone() : null; }
function startGesture() {
  const ps = [...ptrs.values()];
  if (ps.length >= 3) { const c = centroid(ps); gest = { kind: 'orbit3', x: c.x, y: c.y, pivot: null }; return; }
  if (ps.length === 2) { const c = centroid(ps); gest = { kind: 'two', cx: c.x, cy: c.y, d: Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y), a: Math.atan2(ps[1].y - ps[0].y, ps[1].x - ps[0].x) }; }
}
function centroid(ps) { let x = 0, y = 0; for (const p of ps) { x += p.x; y += p.y; } return { x: x / ps.length, y: y / ps.length }; }
function moveGesture(e) {
  if (gest.kind === 'orbit1' || gest.kind === 'morbit') { orbit(e.clientX - gest.x, e.clientY - gest.y, gest.pivot); gest.x = e.clientX; gest.y = e.clientY; return; }
  if (gest.kind === 'mpan') { pan(e.clientX - gest.x, e.clientY - gest.y); gest.x = e.clientX; gest.y = e.clientY; return; }
  const ps = [...ptrs.values()];
  if (gest.kind === 'orbit3' && ps.length >= 3) { const c = centroid(ps); orbit(c.x - gest.x, c.y - gest.y); gest.x = c.x; gest.y = c.y; return; }
  if (gest.kind === 'two' && ps.length === 2) {
    const c = centroid(ps), d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y), a = Math.atan2(ps[1].y - ps[0].y, ps[1].x - ps[0].x);
    pan(c.x - gest.cx, c.y - gest.cy);
    if (d > 10 && gest.d > 10) { const r = canvas.getBoundingClientRect(); zoomAt(gest.d / d, c.x - r.left, c.y - r.top); }
    let da = a - gest.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    if (Math.abs(da) > 0.004) orbit(da * 150, 0, camS.tgt.clone());
    gest.cx = c.x; gest.cy = c.y; gest.d = d; gest.a = a;
  }
}
// tombol bulat orbit
{ const op = $('#orbitpad'); let o = null;
  op.addEventListener('pointerdown', e => { op.setPointerCapture(e.pointerId); o = { x: e.clientX, y: e.clientY }; e.stopPropagation(); });
  op.addEventListener('pointermove', e => { if (!o) return; orbit((e.clientX - o.x) * 1.4, (e.clientY - o.y) * 1.4); o = { x: e.clientX, y: e.clientY }; });
  const end = () => o = null; op.addEventListener('pointerup', end); op.addEventListener('pointercancel', end); }

// ================= papan ketik =================
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,select,textarea')) return;
  const k = e.key;
  if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 's') { e.preventDefault(); saveFile(); return; }
  if (k === 'Escape') { typed = ''; cancelTool(); sync(); ui(); closeSheets(); return; }
  if (k === 'Enter') { e.preventDefault(); commitTyped(); return; }
  if (k === 'Backspace') { if (typed) { typed = typed.slice(0, -1); ui(); } else if (k === 'Backspace' && st.sel.size && tool === 'pilih') delSel(); e.preventDefault(); return; }
  if (k === 'Delete') { delSel(); return; }
  if (/^[0-9.,;\-xX*]$/.test(k) || (typed && /^[mc ]$/i.test(k))) { if (/^[xX*]$/.test(k) && !typed && !arrayFn) { /* lanjut ke pintasan */ } else { typed += k; ui(); return; } }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const map = { ' ': 'pilih', o: 'orbit', l: 'garis', r: 'persegi', c: 'lingkaran', p: 'dorong', m: 'pindah', q: 'putar', s: 'skala', t: 'ukur', d: 'dimensi', b: 'cat', e: 'hapus' };
  const t = map[k.toLowerCase()]; if (t) { e.preventDefault(); setTool(t); }
});
$('#valbox').onclick = () => $('#pad').classList.toggle('show');
$('#bKeys').onclick = () => $('#pad').classList.toggle('show');
$('#pad').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k || b.textContent;
  if (k === 'bs') typed = typed.slice(0, -1); else if (k === 'ent') { commitTyped(); return; } else if (k === 'close') { $('#pad').classList.remove('show'); typed = ''; }
  else if (k === 'x') typed += 'x'; else typed += k;
  ui();
});

// ================= panel =================
function openSheet(id) { closeSheets(id); const s = $('#' + id); s.classList.add('show'); if (id === 'shInfo') fillInfo(); if (id === 'shLayers') fillLayers(); }
function closeSheets(except) { document.querySelectorAll('.sheet.show').forEach(s => { if (s.id !== except) s.classList.remove('show'); }); }
function toggleSheet(id) { const s = $('#' + id); if (s.classList.contains('show')) s.classList.remove('show'); else openSheet(id); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.sheet').classList.remove('show'));
$('#bMenu').onclick = () => toggleSheet('shMenu');
$('#bSun').onclick = () => toggleSheet('shSun');
$('#bLayers').onclick = () => toggleSheet('shLayers');
$('#bInfo').onclick = () => toggleSheet('shInfo');
$('#bViews').onclick = () => toggleSheet('shViews');
$('#bFit').onclick = () => fitAll();
$('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
document.querySelectorAll('#modes button').forEach(b => b.onclick = () => { st.mode = b.dataset.mode; applyMode(); autosave(); });
function setShadows(on) { st.shadows = on; $('#bShadow').classList.toggle('on', on); $('#tShadow').classList.toggle('on', on); fitShadow(); sync(); autosave(); toast(on ? 'Bayangan nyala' : 'Bayangan mati', 1200); }
$('#bShadow').onclick = () => setShadows(!st.shadows); $('#tShadow').onclick = () => setShadows(!st.shadows);
// waktu
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
$('#tMonth').innerHTML = MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
$('#tPlace').innerHTML = G.PLACES.map(p => `<option>${p.name}</option>`).join('');
function fillSun() { $('#tMonth').value = doc.sun.month; $('#tDay').value = doc.sun.day; $('#tPlace').value = doc.sun.place; $('#tNorth').value = doc.sun.north; document.querySelectorAll('#tPre button').forEach(b => b.classList.toggle('on', Math.abs(+b.dataset.h - doc.sun.hour) < 0.01)); }
function setHour(h) { doc.sun.hour = Math.max(0, Math.min(23.99, h)); fillSun(); updateSun(); autosave(); }
document.querySelectorAll('#tPre button').forEach(b => b.onclick = () => setHour(+b.dataset.h));
$('#tSlide').oninput = e => setHour(+e.target.value);
$('#tMonth').onchange = e => { doc.sun.month = +e.target.value; updateSun(); autosave(); };
$('#tDay').onchange = e => { doc.sun.day = Math.max(1, Math.min(31, +e.target.value || 1)); updateSun(); autosave(); };
$('#tPlace').onchange = e => { const p = G.PLACES.find(x => x.name === e.target.value); Object.assign(doc.sun, { place: p.name, lat: p.lat, lon: p.lon, tz: p.tz }); updateSun(); autosave(); };
$('#tNorth').onchange = e => { doc.sun.north = ((+e.target.value || 0) % 360 + 360) % 360; updateSun(); req(); autosave(); };
let playing = false, playT = 0;
$('#bPlay').onclick = () => { playing = !playing; $('#bPlay').textContent = playing ? '❚❚ Berhenti' : '▶ Putar'; if (playing && (doc.sun.hour > 18.4 || doc.sun.hour < 5.5)) setHour(5.75); playT = performance.now(); };
function stepPlay() { const t = performance.now(), dt = (t - playT) / 1000; playT = t; let h = doc.sun.hour + dt * 0.9; if (h > 19) { h = 19; playing = false; $('#bPlay').textContent = '▶ Putar'; } doc.sun.hour = h; updateSun(); }
// tampak
document.querySelectorAll('#viewBtns button').forEach(b => b.onclick = () => { setView(b.dataset.v); if (b.dataset.v !== 'iso' && st.persp && COARSE) { } });
document.querySelectorAll('#projBtns button').forEach(b => b.onclick = () => { st.persp = b.dataset.p === 'persp'; document.querySelectorAll('#projBtns button').forEach(x => x.classList.toggle('on', x === b)); applyCam(); });
$('#tGrid').onclick = () => { st.grid = !st.grid; $('#tGrid').classList.toggle('on', st.grid); grid.visible = st.grid && st.mode !== 'real'; req(); autosave(); };
$('#tSnapStep').onchange = e => { st.snapStep = +e.target.value; autosave(); toast(st.snapStep ? 'Snap grid ' + st.snapStep + ' mm' : 'Snap grid mati', 1200); };
$('#tEdgesReal').onclick = () => { st.edgesReal = !st.edgesReal; $('#tEdgesReal').classList.toggle('on', st.edgesReal); sync(); autosave(); };
// palet bahan
function buildPalette() {
  const p = $('#pal'); p.innerHTML = '';
  for (const m of MATS) {
    const b = document.createElement('button'); b.className = st.mat === m.id ? 'on' : '';
    const u = swatchURL(m); b.innerHTML = `<i style="background:${u ? `url(${u})` : m.col}${m.opacity ? ';opacity:.7' : ''}"></i>${m.name}`;
    b.onclick = () => { st.mat = m.id; buildPalette(); if (tool !== 'cat') setTool('cat'); ui(); if (matchMedia('(max-width:720px)').matches) closeSheets(); };
    p.appendChild(b);
  }
}
// lapisan
function fillLayers() {
  const L = $('#layList'); L.innerHTML = '';
  const eye = on => `<svg viewBox="0 0 24 24">${on ? '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' : '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.4-1.1"/>'}</svg>`;
  for (const l of doc.layers) {
    const n = doc.ents.filter(e => e.layer === l.name).length;
    const r = document.createElement('div'); r.className = 'lay' + (doc.active === l.name ? ' act' : '');
    r.innerHTML = `<button aria-label="Tampil/sembunyi">${eye(l.on)}</button><div class="nm">${esc(l.name)} <span class="info">· ${n}</span></div><button aria-label="Ganti nama"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button>` + (doc.layers.length > 1 ? `<button aria-label="Hapus lapisan"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></button>` : '');
    const bs = r.querySelectorAll('button');
    bs[0].onclick = () => { const b = snapshot(); l.on = !l.on; if (!l.on) for (const e of doc.ents) if (e.layer === l.name) st.sel.delete(e.id); pushUndo(b); sync(); fillLayers(); };
    r.querySelector('.nm').onclick = () => { doc.active = l.name; l.on = true; sync(); fillLayers(); autosave(); };
    bs[1].onclick = () => { const nm = prompt('Nama lapisan', l.name); if (!nm || doc.layers.some(x => x.name === nm)) return; const b = snapshot(); for (const e of doc.ents) if (e.layer === l.name) e.layer = nm; if (doc.active === l.name) doc.active = nm; l.name = nm; pushUndo(b); fillLayers(); };
    if (bs[2]) bs[2].onclick = () => { if (!confirm('Hapus lapisan "' + l.name + '"? Objeknya pindah ke lapisan pertama yang lain.')) return; const b = snapshot(); doc.layers = doc.layers.filter(x => x !== l); const to = doc.layers[0].name; for (const e of doc.ents) if (e.layer === l.name) e.layer = to; if (doc.active === l.name) doc.active = to; pushUndo(b); sync(); fillLayers(); };
    L.appendChild(r);
  }
}
$('#bLayAdd').onclick = () => { let i = doc.layers.length, nm; do nm = 'Lapisan ' + i++; while (doc.layers.some(l => l.name === nm)); nm = prompt('Nama lapisan baru', nm) || nm; if (doc.layers.some(l => l.name === nm)) return; const b = snapshot(); doc.layers.push({ name: nm, on: true }); doc.active = nm; pushUndo(b); fillLayers(); };
$('#bLayMove').onclick = () => { if (!st.sel.size) { toast('Pilih objek dulu dengan alat Pilih'); return; } const b = snapshot(); for (const e of liveSel()) e.layer = doc.active; pushUndo(b); sync(); fillLayers(); toast(st.sel.size + ' objek dipindah ke ' + doc.active); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// info objek
function fillInfo() {
  const B = $('#infoBody'); const sel = liveSel();
  if (!sel.length) {
    const sol = doc.ents.filter(e => e.t === 'solid'); const vol = sol.reduce((a, s) => a + G.solidVolume(s), 0);
    B.innerHTML = `<div class="info">Belum ada objek dipilih. Pakai alat Pilih lalu tap objek.<br><br>Model ini: ${doc.ents.length} objek, ${sol.length} bentuk padat, volume total ${(vol / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 })} m³.</div>`; return;
  }
  if (sel.length > 1) { B.innerHTML = `<div class="info">${sel.length} objek dipilih.</div><div class="btns"><button class="btn" id="iDup">Duplikat</button><button class="btn dng" id="iDel">Hapus</button></div>`; $('#iDup').onclick = dupSel; $('#iDel').onclick = delSel; return; }
  const e = sel[0];
  if (e.t === 'solid') {
    const z = G.solidSize(e), elev = Math.min(...G.solidVerts(e).map(p => p[2]));
    B.innerHTML = `<div class="row"><label>Nama</label><input type="text" id="iName" value="${esc(e.name || '')}" placeholder="mis. Dinding"></div>
      <div class="row"><label>Lebar (mm)</label><input type="number" id="iW" value="${z.w}"></div>
      <div class="row"><label>Panjang (mm)</label><input type="number" id="iD" value="${z.d}"></div>
      <div class="row"><label>Tinggi (mm)</label><input type="number" id="iH" value="${e.h}"></div>
      <div class="row"><label>Elevasi bawah (mm)</label><input type="number" id="iZ" value="${G.round(elev)}"></div>
      <div class="row"><label>Bahan</label><select id="iMat">${MATS.map(m => `<option value="${m.id}" ${m.id === e.mat ? 'selected' : ''}>${m.name}</option>`).join('')}</select></div>
      <div class="row"><label>Lapisan</label><select id="iLay">${doc.layers.map(l => `<option ${l.name === e.layer ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></div>
      ${e.cut && entById(e.cut) ? `<div class="info">Ini lubang pada ${esc(entById(e.cut).name || 'objek')}. Hapus untuk menutup lubang.</div>` : ''}
      <div class="info">Luas alas ${(G.polyArea(e) / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 3 })} m² · volume ${(G.solidVolume(e) / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 3 })} m³ · ${e.pts.length} titik${e.curved ? ' (lengkung)' : ''}</div>
      <div class="btns"><button class="btn" id="iDup">Duplikat</button><button class="btn dng" id="iDel">Hapus</button></div>`;
    const ch = fn => () => { const b = snapshot(); fn(); pushUndo(b); sync(); fillInfo(); };
    $('#iName').onchange = ch(() => e.name = $('#iName').value);
    const rs = () => { const w = +$('#iW').value, d = +$('#iD').value, h = +$('#iH').value; if (w > 0 && d > 0 && h >= 0) G.resizeSolid(e, w, d, h); };
    $('#iW').onchange = ch(rs); $('#iD').onchange = ch(rs); $('#iH').onchange = ch(rs);
    $('#iZ').onchange = ch(() => { const dz = +$('#iZ').value - elev; G.translate(e, [0, 0, dz]); });
    $('#iMat').onchange = ch(() => { e.mat = $('#iMat').value; e.fm = {}; });
    $('#iLay').onchange = ch(() => e.layer = $('#iLay').value);
  } else if (e.t === 'mesh') {
    const k = e.s || 1, w = (e.bb[1][0] - e.bb[0][0]) * k, d = (e.bb[1][1] - e.bb[0][1]) * k, h = (e.bb[1][2] - e.bb[0][2]) * k;
    B.innerHTML = `<div class="row"><label>Nama</label><input type="text" id="iName" value="${esc(e.name || '')}"></div>
      <div class="info">Model impor · ${G.fmt(w)} × ${G.fmt(d)} × tinggi ${G.fmt(h)}</div>
      <div class="row"><label>Skala</label><input type="number" id="iS" step="0.1" value="${G.round(k)}"></div>
      <div class="row"><label>Bahan</label><select id="iMat"><option value="">Bahan asli</option>${MATS.map(m => `<option value="${m.id}" ${m.id === e.mat ? 'selected' : ''}>${m.name}</option>`).join('')}</select></div>
      <div class="row"><label>Lapisan</label><select id="iLay">${doc.layers.map(l => `<option ${l.name === e.layer ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></div>
      <div class="btns"><button class="btn" id="iDup">Duplikat</button><button class="btn dng" id="iDel">Hapus</button></div>`;
    const ch = fn => () => { const b0 = snapshot(); fn(); pushUndo(b0); sync(); fillInfo(); };
    $('#iName').onchange = ch(() => e.name = $('#iName').value);
    $('#iS').onchange = ch(() => { const v = +$('#iS').value; if (v > 0) e.s = v; });
    $('#iMat').onchange = ch(() => e.mat = $('#iMat').value);
    $('#iLay').onchange = ch(() => e.layer = $('#iLay').value);
  } else if (e.t === 'lines') {
    const L = e.segs.reduce((a, [p, q]) => a + V.dist(p, q), 0);
    B.innerHTML = `<div class="info">Garis denah · ${e.segs.length.toLocaleString('id-ID')} ruas, total ${G.fmt(L, 'm')}. Tap Hapus untuk membuang garis bantu ini setelah bidangnya didorong.</div><div class="row"><label>Lapisan</label><select id="iLay">${doc.layers.map(l => `<option ${l.name === e.layer ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></div><div class="btns"><button class="btn dng" id="iDel">Hapus</button></div>`;
    $('#iLay').onchange = () => { const b0 = snapshot(); e.layer = $('#iLay').value; pushUndo(b0); sync(); };
  } else {
    B.innerHTML = `<div class="info">${e.t === 'dim' ? 'Dimensi' : 'Garis'} · panjang ${G.fmt(V.dist(e.a, e.b))}</div><div class="row"><label>Lapisan</label><select id="iLay">${doc.layers.map(l => `<option ${l.name === e.layer ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></div><div class="btns"><button class="btn dng" id="iDel">Hapus</button></div>`;
    $('#iLay').onchange = () => { const b = snapshot(); e.layer = $('#iLay').value; pushUndo(b); sync(); };
  }
  if ($('#iDup')) $('#iDup').onclick = dupSel; $('#iDel').onclick = delSel;
}

// ================= file =================
function toast(t, ms = 2400) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), ms); }
const safeName = s => (s || 'model').replace(/[_\\/:*?"<>|]+/g, '-').trim() || 'model';
async function deliver(blob, name) {
  if (window.B3DAndroid) {
    const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
    window.B3DAndroid.saveFile(name, blob.type || 'application/octet-stream', b64); return;
  }
  const file = new File([blob], name, { type: blob.type });
  if (/iPad|iPhone|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
}
function saveFile() {
  doc.view = { pos: A3(camS.pos), tgt: A3(camS.tgt) };
  const used = new Set(doc.ents.filter(e => e.t === 'mesh').map(e => e.asset)), out = { ...doc, assets: {} };
  for (const id of used) if (assets.has(id)) out.assets[id] = b64(assets.get(id));
  deliver(new Blob([JSON.stringify(out)], { type: 'application/json' }), safeName(doc.name) + '.b3d');
}
function afterDocLoad(resetView = true) {
  doc = G.validateDoc(doc); st.sel.clear(); cancelTool(); $('#docname').textContent = doc.name; document.title = doc.name + ' · R3D Mobile';
  fillSun(); updateSun(); sync(); fillLayers();
  if (resetView) { if (doc.view && doc.view.pos) { camS.pos.set(...doc.view.pos); camS.tgt.set(...doc.view.tgt); applyCam(); } else setView('iso'); }
  ui();
}
const EXT3D = ['skp', 'glb', 'gltf', 'obj', 'stl', 'fbx', 'dae', 'kmz', '3ds', 'ply', '3mf', 'usdz'];
const extOf = n => (n.match(/\.([a-z0-9]+)$/i) || [, ''])[1].toLowerCase();
async function openAny(f) {
  const ext = extOf(f.name);
  if (ext === 'dwg') { await importDWG(await f.arrayBuffer(), f.name); return; }
  if (ext === 'dxf') { importDXF(decodeText(await f.arrayBuffer()), f.name); return; }
  if (EXT3D.includes(ext)) { await import3D(f); return; }
  if (ext === 'b3d' || ext === 'json') {
    const before = snapshot(); const d = JSON.parse(await f.text()); G.validateDoc(d);
    if (d.assets) { for (const [id, str] of Object.entries(d.assets)) { const buf = unb64(str); assets.set(id, buf); assetObj.delete(id); if (typeof indexedDB !== 'undefined') IDB.put('asset:' + id, buf).catch(() => { }); } delete d.assets; }
    doc = d; doc.name = doc.name || f.name.replace(/\.[^.]+$/, ''); undoS.push(before); afterDocLoad(); autosave(); toast('Dibuka: ' + doc.name); return;
  }
  toast('Jenis file .' + ext + ' belum bisa dibuka. Yang bisa: .b3d, SKP, DWG, DXF, GLB, OBJ, STL, FBX, DAE, KMZ, 3DS, PLY, 3MF, USDZ');
}
// R3D Mobile Android: file yang diketuk di aplikasi lain (WA, File) dibuka langsung di sini
const OPENABLE = ['b3d', 'json', 'dwg', 'dxf', ...EXT3D];
function guessExt(buf, name) {
  const e = extOf(name || ''); if (OPENABLE.includes(e)) return name;
  const u = new Uint8Array(buf, 0, Math.min(64, buf.byteLength)), asc = new TextDecoder('latin1').decode(u);
  const head = n => new TextDecoder('latin1').decode(new Uint8Array(buf, 0, Math.min(n, buf.byteLength)));
  let x = '';
  if (/SketchUp/i.test(new TextDecoder('utf-16le').decode(u.subarray(0, 40)))) x = 'skp';
  else if (/^AC10\d\d/.test(asc)) x = 'dwg';
  else if (asc.startsWith('glTF')) x = 'glb';
  else if (/^\s*\{/.test(asc) && /"app"\s*:\s*"Bangun3D"/.test(head(400))) x = 'b3d';
  else if (/^\s*0\s*[\r\n]+\s*SECTION/.test(asc)) x = 'dxf';
  else if (asc.startsWith('Kaydara FBX')) x = 'fbx';
  else if (asc.startsWith('ply')) x = 'ply';
  else if (/<COLLADA/i.test(head(1000))) x = 'dae';
  else if (/^solid\s/.test(asc) || (buf.byteLength > 84 && buf.byteLength === 84 + 50 * new DataView(buf).getUint32(80, true))) x = 'stl';
  else if (/^(#|v |o |g |mtllib)/m.test(asc)) x = 'obj';
  if (!x) throw new Error('jenis file tidak dikenali');
  return (name || 'file').replace(/\.[^.]*$/, '') + '.' + x;
}
let appReady = false, incomingBusy = false;
window.b3dOpenIncoming = async () => {
  const A = window.B3DAndroid;
  if (!appReady || incomingBusy || !A || !A.incomingName) return;
  const raw = A.incomingName(); if (!raw) return;
  incomingBusy = true;
  try {
    closeSheets(); toast('Membuka ' + raw + '…', 6000);
    const r = await fetch('/_masuk?' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('file tidak terbaca');
    const buf = await r.arrayBuffer(); try { A.incomingDone && A.incomingDone(); } catch (e) { }
    const name = guessExt(buf, raw);
    await openAny({ name, arrayBuffer: async () => buf, text: async () => decodeText(buf) });
  } catch (e) { console.error(e); toast('Gagal membuka ' + raw + ': ' + (e.message || e), 6000); }
  finally { incomingBusy = false; }
};
function decodeText(buf) { try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { return new TextDecoder('windows-1252').decode(buf); } }
$('#fileIn').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { await openAny(f); } catch (err) { console.error(err); toast('File tidak bisa dibuka: ' + (err.message || err), 5000); }
};
function pickFile(accept) { $('#fileIn').accept = accept; $('#fileIn').click(); }
// ----- DWG lewat LibreDWG (WASM), diubah ke DXF lalu dibaca -----
let dwgMod = null;
async function importDWG(buf, name) {
  const sig = new TextDecoder('latin1').decode(new Uint8Array(buf, 0, 6));
  if (!/^AC10\d\d/.test(sig)) throw new Error('bukan file DWG');
  toast('Membaca DWG ' + sig + '…', 8000);
  if (!dwgMod) { const mod = await import(new URL('vendor/libredwg-web.js', document.baseURI).href); dwgMod = await mod.default({ locateFile: f => new URL('vendor/' + f, document.baseURI).href }); }
  dwgMod.FS.writeFile('in.dwg', new Uint8Array(buf));
  const err = dwgMod.dwg_write_dxf('in.dwg', 'out.dxf');
  let out = null; try { out = dwgMod.FS.readFile('out.dxf'); } catch (e) { }
  try { dwgMod.FS.unlink('in.dwg'); dwgMod.FS.unlink('out.dxf'); } catch (e) { }
  if (!out) throw new Error('DWG tidak bisa dibaca (kode ' + err + ')');
  importDXF(decodeText(out.buffer), name);
}
async function importDXF(text, name) {
  const d = G.parseDXF(text); const before = snapshot();
  let nf = 0;
  const lay = 'Denah ' + name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').slice(0, 24);
  if (!doc.layers.some(l => l.name === lay)) doc.layers.push({ name: lay, on: true });
  const put = e => { e.layer = lay; doc.ents.push(e); return e; };
  const segs = d.lines.filter(([a, b]) => G.V.dist(a, b) >= 0.5).map(([a, b]) => [a.map(G.round), b.map(G.round)]);
  const MAXF = 400;
  for (const loop of d.loops) {
    const f = nf < MAXF ? G.faceFromLoop(loop) : null;
    if (f && f.pts.length >= 3) { put(G.makeSolid(f.frame, f.pts, 0)); nf++; }
    else for (let i = 0; i < loop.length; i++) segs.push([loop[i].map(G.round), loop[(i + 1) % loop.length].map(G.round)]);
  }
  for (const c of d.circles) { if (c.r <= 0) continue; if (nf < MAXF) { put(G.makeSolid(G.frameFromNormal(c.c, [0, 0, 1], [1, 0, 0]), G.circlePts(c.r, 24), 0, { curved: true })); nf++; } else { const p = G.circlePts(c.r, 24, c.c[0], c.c[1]).map(q => [q[0], q[1], c.c[2]]); p.forEach((q, i) => segs.push([q, p[(i + 1) % p.length]])); } }
  // garis dikumpulkan per 20.000 ruas supaya ringan
  for (let i = 0; i < segs.length; i += 20000) put({ id: G.newId(), t: 'lines', name: 'Garis denah', segs: segs.slice(i, i + 20000) });
  let nm = 0;
  if (d.faces.length) { // 3DFACE -> model impor
    const pos = []; for (const P of d.faces) { const q = V.dist(P[2], P[3]) < 1e-6 ? [[0, 1, 2]] : [[0, 1, 2], [0, 2, 3]]; for (const t of q) for (const k of t) pos.push(...P[k]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    const grp = new THREE.Group(); grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xd9d6cf, roughness: 0.8, side: THREE.DoubleSide })));
    const e = await meshEntFrom(grp, 'Muka 3D ' + name, false); e.layer = lay; e.o = [0, 0, 0]; doc.ents.push(e); nm = 1;
  }
  if (!segs.length && !nf && !nm) { toast('Tidak ada garis yang bisa dibaca di file ini'); return; }
  pushUndo(before); sync(); fitAll(); fillLayers();
  toast(`Denah masuk di lapisan "${lay}": ${nf} bidang tertutup, ${segs.length} garis${nm ? ', ' + d.faces.length + ' muka 3D' : ''}${d.blocksMissing ? ', ' + d.blocksMissing + ' blok tidak ditemukan' : ''}. Bidang tertutup bisa langsung didorong.`, 6000);
}
// ----- impor model 3D -----
const LOADERS = {
  skp: async b => { const glb = await skpToGLB(b); return (await new (await import('./vendor/jsm/loaders/GLTFLoader.js')).GLTFLoader().parseAsync(glb, '')).scene; },
  glb: async b => (await new (await import('./vendor/jsm/loaders/GLTFLoader.js')).GLTFLoader().parseAsync(b, '')).scene,
  gltf: async b => (await new (await import('./vendor/jsm/loaders/GLTFLoader.js')).GLTFLoader().parseAsync(decodeText(b), '')).scene,
  obj: async b => new (await import('./vendor/jsm/loaders/OBJLoader.js')).OBJLoader().parse(decodeText(b)),
  stl: async b => { const g = new (await import('./vendor/jsm/loaders/STLLoader.js')).STLLoader().parse(b); if (!g.attributes.normal) g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: g.hasColors ? 0xffffff : 0xcfd3d8, vertexColors: !!g.hasColors, roughness: 0.6 })); },
  fbx: async b => new (await import('./vendor/jsm/loaders/FBXLoader.js')).FBXLoader().parse(b, ''),
  dae: async b => new (await import('./vendor/jsm/loaders/ColladaLoader.js')).ColladaLoader().parse(decodeText(b), '').scene,
  kmz: async b => new (await import('./vendor/jsm/loaders/KMZLoader.js')).KMZLoader().parse(b).scene,
  '3ds': async b => new (await import('./vendor/jsm/loaders/TDSLoader.js')).TDSLoader().parse(b, ''),
  ply: async b => { const g = new (await import('./vendor/jsm/loaders/PLYLoader.js')).PLYLoader().parse(b); if (!g.attributes.normal) g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xcfd3d8, vertexColors: !!g.attributes.color, roughness: 0.6 })); },
  '3mf': async b => new (await import('./vendor/jsm/loaders/3MFLoader.js')).ThreeMFLoader().parse(b),
  usdz: async b => new (await import('./vendor/jsm/loaders/USDZLoader.js')).USDZLoader().parse(b)
};
// satuan & sumbu atas yang biasa dipakai tiap format
const FMT_DEF = { skp: ['m', 'y'], glb: ['m', 'y'], gltf: ['m', 'y'], fbx: ['cm', 'y'], dae: ['m', 'y'], kmz: ['m', 'y'], usdz: ['m', 'y'], obj: ['?', 'y'], stl: ['mm', 'z'], '3mf': ['mm', 'z'], '3ds': ['?', 'z'], ply: ['?', 'z'] };
const UNIT = { mm: 1, cm: 10, m: 1000, in: 25.4, ft: 304.8 };
async function import3D(f) {
  const ext = extOf(f.name); toast('Membaca ' + f.name + '…', 8000);
  const buf = await f.arrayBuffer();
  let obj; try { obj = await LOADERS[ext](buf); } catch (err) { if (ext === 'skp') { showSkp(err.message || String(err)); return; } throw new Error((ext === 'gltf' ? 'file .gltf harus berisi semua data di dalamnya, atau pakai .glb. ' : ext === 'usdz' ? 'USDZ biner belum didukung, coba ekspor ke GLB atau OBJ. ' : '') + (err.message || err)); }
  if (!obj) throw new Error('model kosong');
  obj.updateMatrixWorld(true);
  let tris = 0; obj.traverse(c => { if (c.isMesh) tris += (c.geometry.index ? c.geometry.index.count : c.geometry.attributes.position.count) / 3; });
  if (!tris) throw new Error('tidak ada permukaan 3D di file ini');
  const box = new THREE.Box3().setFromObject(obj), sz = box.getSize(new THREE.Vector3()), mx = Math.max(sz.x, sz.y, sz.z);
  let [u0, up0] = FMT_DEF[ext] || ['?', 'y']; if (u0 === '?') u0 = mx < 300 ? 'm' : 'mm';
  const name = f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ');
  const sh = $('#shImport'); openSheet('shImport');
  $('#imName').textContent = f.name + ' · ' + Math.round(tris).toLocaleString('id-ID') + ' segitiga' + (tris > 1.5e6 ? ' (besar, bisa berat di iPad/HP)' : '');
  $('#imUnit').value = u0; $('#imUp').value = up0;
  const fmt = x => (Math.round(x * 100) / 100).toLocaleString('id-ID');
  const upd = () => { const k = UNIT[$('#imUnit').value], upY = $('#imUp').value === 'y'; const w = sz.x * k, d = (upY ? sz.z : sz.y) * k, h = (upY ? sz.y : sz.z) * k; $('#imSize').textContent = `Di file: ${fmt(sz.x)} × ${fmt(sz.y)} × ${fmt(sz.z)}. Hasil: lebar ${G.fmt(w)}, panjang ${G.fmt(d)}, tinggi ${G.fmt(h)}.`; };
  $('#imUnit').onchange = upd; $('#imUp').onchange = upd; upd();
  await new Promise(ok => { $('#imGo').onclick = () => ok(true); $('#imCancel').onclick = () => ok(false); sh.querySelector('[data-close]').onclick = () => ok(false); }).then(async go => {
    sh.classList.remove('show'); if (!go) return;
    const before = snapshot();
    const e = await meshEntFrom(obj, name, $('#imUp').value === 'y', UNIT[$('#imUnit').value]);
    doc.ents.push(e); pushUndo(before); st.sel = new Set([e.id]); sync(); fitAll(); ui();
    toast('Model masuk. Pakai Pindah, Putar atau Skala untuk menaruhnya, dan Cat untuk mengganti bahan', 5000);
  });
}
// ubah objek three menjadi model Z ke atas dalam mm, simpan sebagai GLB, lalu buat objek dokumen
async function meshEntFrom(obj, name, upY, k = 1) {
  const root = new THREE.Group(); root.add(obj);
  if (upY) root.rotation.x = Math.PI / 2; root.scale.setScalar(k); root.updateMatrixWorld(true);
  const { GLTFExporter } = await import('./vendor/GLTFExporter.js');
  const glb = await new GLTFExporter().parseAsync(root, { binary: true });
  const id = addAsset(glb);
  const back = await loadAsset(id), box = new THREE.Box3().setFromObject(back);
  const c = camS.tgt, mn = box.min, mx = box.max;
  const o = [G.round(c.x - (mn.x + mx.x) / 2), G.round(c.y - (mn.y + mx.y) / 2), G.round(-mn.z)];
  return { id: G.newId(), t: 'mesh', name, layer: doc.active, asset: id, o, u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1], s: 1, bb: [A3(mn), A3(mx)], mat: '' };
}
// SKP dibaca dengan openskp (pembaca terbuka, tidak resmi) di Web Worker, hasilnya GLB
function skpToGLB(buf) {
  const sig = new TextDecoder('utf-16le').decode(new Uint8Array(buf, 0, Math.min(40, buf.byteLength)));
  if (!/SketchUp/i.test(sig)) throw new Error('bukan file SketchUp');
  const direct = async () => { const m = await import('./vendor/openskp.js'); return m.toGLB(m.buildScene(buf), { textures: true }).slice().buffer; };
  let w; try { w = new Worker(new URL('vendor/skp-worker.js', document.baseURI), { type: 'module' }); } catch (e) { return direct(); }
  return new Promise((ok, no) => {
    const tm = setTimeout(() => { w.terminate(); no(new Error('model terlalu berat atau rumit untuk dibaca di perangkat ini')); }, 120000);
    w.onmessage = e => { clearTimeout(tm); w.terminate(); e.data.ok ? ok(e.data.glb) : no(new Error(e.data.err)); };
    w.onerror = e => { clearTimeout(tm); w.terminate(); e.preventDefault && e.preventDefault(); direct().then(ok, no); };
    const cp = buf.slice(0); w.postMessage(cp, [cp]);
  });
}
function showSkp(err) {
  closeSheets(); $('#skpErr').textContent = err ? 'File ini tidak bisa dibaca: ' + err + '.' : ''; $('#skpErr').style.display = err ? '' : 'none'; openSheet('shSkp');
}
async function exportAs(kind) {
  const g = new THREE.Group();
  const prev = st.mode; if (kind === 'glb' && st.mode !== 'real') { st.mode = 'real'; }
  for (const e of doc.ents) if (e.t === 'solid' && layerOn(e.layer) && !(e.cut && entById(e.cut))) { const cs = cuttersOf(e.id); const m = cs.length ? csgMesh(e, cs, false) : solidMesh(e, false); m.name = e.name || 'objek'; g.add(m); }
  for (const e of doc.ents) if (e.t === 'mesh' && layerOn(e.layer) && assets.has(e.asset)) { const r = (await loadAsset(e.asset)).clone(); const w = new THREE.Group(); w.matrixAutoUpdate = false; w.matrix.makeBasis(T3(e.u), T3(e.v), T3(e.n)).scale(new THREE.Vector3(e.s || 1, e.s || 1, e.s || 1)).setPosition(T3(e.o)); w.add(r); w.updateMatrixWorld(true); r.traverse(c => { if (c.isMesh) { const mm = new THREE.Mesh(c.geometry.clone().applyMatrix4(c.matrixWorld), e.mat ? faceMat(e.mat, false, false) : c.material); mm.name = e.name || 'model'; g.add(mm); } }); }
  st.mode = prev;
  if (!g.children.length) { toast('Belum ada bentuk untuk diekspor'); return; }
  const base = safeName(doc.name);
  if (kind === 'glb') {
    const { GLTFExporter } = await import('./vendor/GLTFExporter.js');
    const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; root.scale.setScalar(0.001); root.add(g);
    const out = await new GLTFExporter().parseAsync(root, { binary: true });
    deliver(new Blob([out], { type: 'model/gltf-binary' }), base + '.glb');
  } else if (kind === 'obj') {
    const { OBJExporter } = await import('./vendor/OBJExporter.js');
    deliver(new Blob([new OBJExporter().parse(g)], { type: 'text/plain' }), base + '.obj');
  } else if (kind === 'stl') {
    const { STLExporter } = await import('./vendor/STLExporter.js');
    deliver(new Blob([new STLExporter().parse(g, { binary: true })], { type: 'model/stl' }), base + '.stl');
  }
  matCache.forEach(m => { }); // bahan dipakai ulang
  toast('Ekspor ' + kind.toUpperCase() + ' selesai');
}
function exportPNG() {
  const pr = renderer.getPixelRatio(); renderer.setPixelRatio(Math.min(3, pr * 1.5)); renderer.setSize(CW(), CH(), false);
  showSnap(null); clearPreview(); renderer.render(scene, cam);
  canvas.toBlob(b => { renderer.setPixelRatio(pr); resize(); if (b) deliver(b, safeName(doc.name) + '.png'); }, 'image/png');
}
document.querySelectorAll('#shMenu [data-act]').forEach(b => b.onclick = () => {
  const a = b.dataset.act; closeSheets();
  if (a === 'new') { if (doc.ents.length && !confirm('Mulai model baru? Model sekarang bisa dikembalikan dengan Batal.')) return; const before = snapshot(); doc = G.newDoc(); undoS.push(before); afterDocLoad(); autosave(); }
  if (a === 'open') pickFile('');
  if (a === 'dxf') pickFile('.dwg,.dxf');
  if (a === 'imp3d') pickFile(EXT3D.map(x => '.' + x).join(','));
  if (a === 'skp') pickFile('.skp');
  if (a === 'save') saveFile();
  if (a === 'rename') { const n = prompt('Nama model', doc.name); if (n) { doc.name = n.replace(/_/g, ' ').trim(); $('#docname').textContent = doc.name; autosave(); } }
  if (a === 'glb' || a === 'obj' || a === 'stl') exportAs(a).catch(e => toast('Ekspor gagal: ' + e.message));
  if (a === 'png') exportPNG();
  if (a === 'last') openLast();
  if (a === 'sample') { const before = snapshot(); doc = sampleDoc(); undoS.push(before); afterDocLoad(); autosave(); }
  if (a === 'help') $('#help').classList.add('show');
});
$('#bSkp3d').onclick = () => { closeSheets(); pickFile(EXT3D.map(x => '.' + x).join(',')); };
$('#bHelpOk').onclick = () => { $('#help').classList.remove('show'); try { localStorage.setItem('bangun3d-help', '1'); } catch (e) { } };

// ================= contoh rumah =================
async function keepLast(j) {
  if (typeof indexedDB !== 'undefined') await IDB.put('prev', j).catch(() => { });
  try { localStorage.setItem('bangun3d-prev', j.length < 3e6 ? j : '{}'); } catch (e) { }
}
async function readLast() {
  let a = null; try { if (typeof indexedDB !== 'undefined') a = await Promise.race([IDB.get('prev'), new Promise(r => setTimeout(() => r(null), 1500))]); } catch (e) { }
  if (!a) try { a = localStorage.getItem('bangun3d-prev'); } catch (e) { }
  try { const d = a && a !== '{}' ? JSON.parse(a) : null; return d && Array.isArray(d.ents) && d.ents.length ? d : null; } catch (e) { return null; }
}
async function showLast() { const d = await readLast(); $('#mLast').style.display = d ? '' : 'none'; $('#mLastName').textContent = d ? (d.name || 'Tanpa judul') : ''; }
async function openLast() {
  const d = await readLast(); if (!d) { toast('Belum ada model terakhir'); return; }
  G.validateDoc(d); const before = snapshot(); doc = d; await ensureAssets(); undoS.push(before); afterDocLoad(); autosave(); toast('Dibuka: ' + doc.name);
}
function sampleDoc() {
  const d = G.newDoc(); d.name = 'Contoh rumah'; d.layers = [{ name: 'Lapisan 0', on: true }, { name: 'Tapak', on: true }];
  const add = (e, layer = 'Lapisan 0', name = '') => { e.layer = layer; e.name = name; d.ents.push(e); return e; };
  const box = (x, y, z, w, l, h, mat, layer, name) => add(G.makeSolid({ o: [x, y, z], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, [[0, 0], [w, 0], [w, l], [0, l]], h, { mat }), layer, name);
  box(-6000, -7000, -120, 22000, 18000, 120, 'rumput', 'Tapak', 'Halaman');
  box(-600, -600, 0, 9200, 7400, 300, 'beton', 'Lapisan 0', 'Lantai');
  box(1500, -4800, -40, 3000, 4200, 60, 'paving', 'Tapak', 'Carport');
  // dinding
  const front = box(0, 0, 300, 8000, 150, 3000, 'krem', 'Lapisan 0', 'Dinding depan');
  // lubang jendela & pintu pada dinding depan (sama seperti menggambar persegi di dinding lalu didorong ke dalam)
  const hole = (x, z, w, h, name) => { const c = G.makeSolid({ o: [x, 150, z], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] }, [[0, 0], [w, 0], [w, h], [0, h]], 150, { mat: 'krem' }); c.cut = c.host = front.id; add(c, 'Lapisan 0', name); };
  hole(1000, 1100, 1800, 1300, 'Lubang jendela'); hole(5200, 1100, 1800, 1300, 'Lubang jendela'); hole(3500, 300, 1000, 2200, 'Lubang pintu');
  box(0, 6050, 300, 8000, 150, 3000, 'krem', 'Lapisan 0', 'Dinding belakang');
  box(0, 150, 300, 150, 5900, 3000, 'bata', 'Lapisan 0', 'Dinding kiri');
  box(7850, 150, 300, 150, 5900, 3000, 'krem', 'Lapisan 0', 'Dinding kanan');
  // kusen & kaca di depan
  box(1000, 60, 1100, 1800, 30, 1300, 'kaca', 'Lapisan 0', 'Kaca jendela'); box(5200, 60, 1100, 1800, 30, 1300, 'kaca', 'Lapisan 0', 'Kaca jendela');
  box(3500, 50, 300, 1000, 50, 2200, 'kayu', 'Lapisan 0', 'Daun pintu');
  // atap pelana
  const gable = add(G.makeSolid({ o: [-500, 6700, 3300], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] }, [[0, 0], [9000, 0], [4500, 2200]], 7600, { mat: 'genteng' }), 'Lapisan 0', 'Atap');
  gable.fm.s0 = 'kayu';
  // kolam
  box(9800, -2000, -119, 4000, 2500, 139, 'air', 'Tapak', 'Kolam');
  return d;
}

// ================= mulai =================
buildDock(); buildPalette();
try {
  const p = JSON.parse(localStorage.getItem('bangun3d-pref') || '{}'); Object.assign(st, { mode: p.mode || 'model', shadows: p.shadows !== false, grid: p.grid !== false, snapStep: p.snapStep || 0, edgesReal: !!p.edgesReal });
  // aplikasi selalu dibuka dengan halaman kosong; model sesi sebelumnya disimpan sebagai "model terakhir"
  let a = null; try { if (typeof indexedDB !== 'undefined') a = await Promise.race([IDB.get('auto'), new Promise(r => setTimeout(() => r(null), 1500))]); } catch (e) { }
  if (!a) a = localStorage.getItem('bangun3d-auto');
  let d = null; try { d = a && a !== '{}' ? JSON.parse(a) : null; } catch (e) { }
  if (d && Array.isArray(d.ents) && d.ents.length) await keepLast(a);
  await showLast();
} catch (e) { }
doc = G.newDoc();
$('#bShadow').classList.toggle('on', st.shadows); $('#tShadow').classList.toggle('on', st.shadows); $('#tGrid').classList.toggle('on', st.grid); $('#tEdgesReal').classList.toggle('on', st.edgesReal); $('#tSnapStep').value = String(st.snapStep);
resize(); applyMode(); afterDocLoad(true); setTool('pilih'); updUndo();
requestAnimationFrame(frame);
appReady = true; window.b3dOpenIncoming();
try { if (!localStorage.getItem('bangun3d-help')) $('#help').classList.add('show'); } catch (e) { }
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.B3DAndroid) { navigator.serviceWorker.register('sw.js').catch(() => { }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
window.b3dMsg = t => toast(String(t)); window.b3dPause = () => saveNow();
// tombol Kembali Android
window.b3dBack = () => { if (document.querySelector('.sheet.show')) { closeSheets(); return true; } if ($('#help').classList.contains('show')) { $('#help').classList.remove('show'); return true; } if (busy()) { cancelTool(); sync(); ui(); return true; } if (tool !== 'pilih') { setTool('pilih'); return true; } return false; };
// untuk uji otomatis
window.__b3d = { guessExt, openLast, readLast, get touched() { return touched; }, NOGL, G, openAny, assets, saveNow, IDB, get fileIn() { return $('#fileIn'); }, get doc() { return doc; }, st, setTool, TOOL, get T() { return T; }, get cam() { return cam; }, proj, sync, pick, camS, applyCam, setView, renderer, scene, objs, commitTyped, setTyped: s => typed = s, sampleDoc, updateSun, importDXF, undo, redo, get undoN() { return undoS.length; }, frame: () => { needR = true; frame(); } };
