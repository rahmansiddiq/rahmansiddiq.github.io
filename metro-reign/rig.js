// Karakter: pose tulang dihitung di typed array, matriksnya disimpan di satu tekstur, lalu tiap model digambar sekali untuk semua orangnya.
import * as THREE from 'three';
const MAX = 190, NF = new Float32Array(4);
let INFO, KB, NB, IND, texArr, tex, LT; const model = {}, slot = [];
export const TB = {}; // nama tulang -> indeks
export const orang = [];
const uni = { uTulang: { value: null } };
const HEAD = `attribute vec4 sI,sW;attribute float aBaris;uniform highp sampler2D uTulang;varying vec3 vBaju;
mat4 tl(float i){int y=int(aBaris+.5),x=int(i+.5)*3;vec4 a=texelFetch(uTulang,ivec2(x,y),0),b=texelFetch(uTulang,ivec2(x+1,y),0),c=texelFetch(uTulang,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 tm(){return tl(sI.x)*sW.x+tl(sI.y)*sW.y+tl(sI.z)*sW.z+tl(sI.w)*sW.w;}
`;
export function pasangRig(m) {
  const lama = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    lama && lama.call(m, s, r); s.uniforms.uTulang = uni.uTulang;
    const depth = m.isMeshDepthMaterial || m.isMeshDistanceMaterial;
    s.vertexShader = '#define BARIS_W ' + NB * 3 + '\n' + HEAD + s.vertexShader;
    if (depth) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=(tm()*vec4(transformed,1.)).xyz;');
    else s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvBaju=texelFetch(uTulang,ivec2(BARIS_W,int(aBaris+.5)),0).rgb;mat4 rb=tm();objectNormal=mat3(rb)*objectNormal;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=(rb*vec4(transformed,1.)).xyz;');
  };
  const k = m.customProgramCacheKey?.bind(m); m.customProgramCacheKey = () => 'rig' + (k ? k() : ''); return m;
}
// bentuk ringkas untuk orang yang jauh: titik dalam sel s meter digabung selama arah permukaan dan letak teksturnya mirip
function ringkas(g, s) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, T = g.attributes.uv.array, SI = g.attributes.sI.array, SW = g.attributes.sW.array, I = g.index.array, n = P.length / 3, sel = new Map(), ti = new Map(), cs = new Uint32Array(n), vb = new Uint32Array(n), C = [], V = [], kc = v => Math.floor(v / s + .5) + 512;
  for (let i = 0; i < n; i++) { const k = kc(P[i * 3]) | kc(P[i * 3 + 1]) << 10 | kc(P[i * 3 + 2]) << 20; let c = sel.get(k); if (c === undefined) { sel.set(k, c = C.length); C.push([0, 0, 0, 0, i]); } const j = C[c]; for (let e = 0; e < 3; e++) j[e] += P[i * 3 + e]; j[3]++; cs[i] = c; const x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2], ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), ar = ax > ay && ax > az ? (x > 0 ? 0 : 1) : ay > az ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5, k2 = c + ':' + ar + ':' + (T[i * 2] >> 13) + ':' + (T[i * 2 + 1] >> 13); let v = ti.get(k2); if (v === undefined) { ti.set(k2, v = V.length); V.push([c, 0, 0, 0, i]); } const w = V[v]; w[1] += x; w[2] += y; w[3] += z; vb[i] = v; }
  const X = [], ada = new Set(); for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (cs[a] === cs[b] || cs[b] === cs[c] || cs[a] === cs[c]) continue; const t = [vb[a], vb[b], vb[c]], m = t.indexOf(Math.min(...t)), u = [t[m], t[(m + 1) % 3], t[(m + 2) % 3]], k = u.join(); if (ada.has(k)) continue; ada.add(k); X.push(...u); }
  const m = V.length, h = new THREE.InstancedBufferGeometry(), p = new Float32Array(m * 3), u = new Uint16Array(m * 2), nn = new Int8Array(m * 3), si = new Uint8Array(m * 4), sw = new Uint8Array(m * 4); V.forEach((w, i) => { const j = C[w[0]], l = Math.hypot(w[1], w[2], w[3]) || 1, r = w[4], r0 = j[4]; for (let k = 0; k < 3; k++) { p[i * 3 + k] = j[k] / j[3]; nn[i * 3 + k] = Math.round(w[k + 1] / l * 127); } u[i * 2] = T[r * 2]; u[i * 2 + 1] = T[r * 2 + 1]; for (let k = 0; k < 4; k++) { si[i * 4 + k] = SI[r0 * 4 + k]; sw[i * 4 + k] = SW[r0 * 4 + k]; } });
  h.setAttribute('position', new THREE.BufferAttribute(p, 3)); h.setAttribute('uv', new THREE.BufferAttribute(u, 2, true)); h.setAttribute('normal', new THREE.BufferAttribute(nn, 3, true)); h.setAttribute('sI', new THREE.BufferAttribute(si, 4)); h.setAttribute('sW', new THREE.BufferAttribute(sw, 4, true)); h.setIndex(new THREE.BufferAttribute(new Uint16Array(X), 1)); return h;
}
function muatMesh(daftar, mesh) {
  for (const nm in daftar) {
    const d = daftar[nm], g = new THREE.InstancedBufferGeometry(); let o = d.o; const n = d.nv;
    const p16 = new Int16Array(mesh, o, n * 3), pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = p16[i] / 16384; o += n * 6;
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(mesh.slice(o, o + n * 4)), 2, true)); o += n * 4;
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(mesh.slice(o, o + n * 3)), 3, true)); o += n * 3;
    g.setAttribute('sI', new THREE.BufferAttribute(new Uint8Array(mesh.slice(o, o + n * 4)), 4)); o += n * 4; g.setAttribute('sW', new THREE.BufferAttribute(new Uint8Array(mesh.slice(o, o + n * 4)), 4, true)); o += n * 4; o += (4 - (o - d.o) % 4) % 4;
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(mesh.slice(o, o + d.ni * 2)), 1));
    const b = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aBaris', b); g.instanceCount = 0;
    d.ofs = new Float32Array(d.ofs); d.inv = new Float32Array(d.inv);
    model[nm] = { d, g, b, nm, m: null };
  }
}
export const bentukModel = nm => model[nm];
// matriks akhir satu tulang (ruang bentuk asal ke dunia), sama persis dengan yang dipakai kartu grafis; berlaku juga saat badan terkulai
export function matriksKulit(o, j, M) { const r = o.baris * LT + j * 12, a = texArr; return M.set(a[r], a[r + 1], a[r + 2], a[r + 3], a[r + 4], a[r + 5], a[r + 6], a[r + 7], a[r + 8], a[r + 9], a[r + 10], a[r + 11], 0, 0, 0, 1); }
export const adaModel = nm => !!model[nm];
export function initRig(info, gerak, mesh, scene, buatMat) {
  INFO = info; NB = info.tulang.length; IND = info.induk; info.tulang.forEach((n, i) => TB[n] = i);
  KB = new Int16Array(gerak); LT = NB * 12 + 4; texArr = new Float32Array(MAX * LT); tex = new THREE.DataTexture(texArr, NB * 3 + 1, MAX, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; uni.uTulang.value = tex; for (let i = MAX - 1; i >= 0; i--) slot.push(i);
  muatMesh(info.orang, mesh); initRig.tambah = muatMesh;   // tekstur dan material dibuat saat model pertama kali dipakai
  initRig.siap = nm => { const M = model[nm]; if (M.m) return M; const { mat, depth } = buatMat(nm); pasangRig(mat); pasangRig(depth); M.m = new THREE.Mesh(M.g, mat); M.m.customDepthMaterial = depth; M.m.castShadow = M.m.receiveShadow = true; M.m.frustumCulled = false; M.m.name = 'o_' + nm; scene.add(M.m); M.T = [{ m: M.m, g: M.g, b: M.b }]; for (const [i, s] of [[1, .030], [2, .062]]) { const g = ringkas(M.g, s), b = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aBaris', b); g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.customDepthMaterial = depth; m.castShadow = i < 2; m.receiveShadow = true; m.frustumCulled = false; m.visible = false; m.name = 'o_' + nm; scene.add(m); M.T.push({ m, g, b }); } return M; };
}
// kuaternion di array datar
const qm = (o, i, a, j, b, k) => { const ax = a[j], ay = a[j + 1], az = a[j + 2], aw = a[j + 3], bx = b[k], by = b[k + 1], bz = b[k + 2], bw = b[k + 3]; o[i] = ax * bw + aw * bx + ay * bz - az * by; o[i + 1] = ay * bw + aw * by + az * bx - ax * bz; o[i + 2] = az * bw + aw * bz + ax * by - ay * bx; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz; };
const rot = (o, i, q, j, x, y, z) => { const a = q[j], b = q[j + 1], c = q[j + 2], w = q[j + 3], ix = w * x + b * z - c * y, iy = w * y + c * x - a * z, iz = w * z + a * y - b * x, iw = -a * x - b * y - c * z; o[i] = ix * w + iw * -a + iy * -c - iz * -b; o[i + 1] = iy * w + iw * -b + iz * -a - ix * -c; o[i + 2] = iz * w + iw * -c + ix * -b - iy * -a; };
const nlerp = (o, i, a, j, b, k, t) => { const s = a[j] * b[k] + a[j + 1] * b[k + 1] + a[j + 2] * b[k + 2] + a[j + 3] * b[k + 3] < 0 ? -t : t, u = 1 - t; const x = a[j] * u + b[k] * s, y = a[j + 1] * u + b[k + 1] * s, z = a[j + 2] * u + b[k + 2] * s, w = a[j + 3] * u + b[k + 3] * s, l = 1 / Math.hypot(x, y, z, w); o[i] = x * l; o[i + 1] = y * l; o[i + 2] = z * l; o[i + 3] = w * l; };
const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), q0 = new THREE.Quaternion(), qa = new Float32Array(4), pa = new Float32Array(3);
let QA, QB;
export class Orang { get siap() { return this.M.m.material.userData.siap !== false; } // tekstur sudah termuat
  constructor(nm) {
    this.M = initRig.siap(nm); this.nm = nm; this.d = this.M.d; this.baris = slot.pop() ?? -1; this.pos = new THREE.Vector3(); this.arah = 0; this.skala = 1; this.miring = null; // miring: kuaternion badan (mis. di kendaraan)
    this.L = new Float32Array(NB * 4); this.S = new Float32Array(NB * 4); this.G = new Float32Array(NB * 4); this.X = new Float32Array(NB * 3); this.T = new Float32Array(3); this.TS = new Float32Array(3);
    this.k = null; this.t = 0; this.laju = 1; this.ulang = true; this.bl = 1; this.lama = .2; this.k2 = null; this.w2 = 0; this.mod = null; this.tampil = true; this.selesai = false; this.lewat = 0; this.acak = Math.random(); this.wanita = !!(this.d.w ?? ('plm'.includes(nm[0]) && nm !== 'polisi'));
    QA ||= new Float32Array(NB * 4); QB ||= new Float32Array(NB * 4); orang.push(this);
  }
  buang() { const i = orang.indexOf(this); if (i >= 0) orang.splice(i, 1); if (this.baris >= 0) slot.push(this.baris); this.baris = -1; }
  main(k, lama = .22, laju = 1, ulang = true, mulai = 0) { this.laju = laju; if (this.k === k) return; if (this.k) { this.S.set(this.L); this.TS.set(this.T); this.bl = lama > 0 ? 0 : 1; this.lama = lama || .01; } this.k = k; this.t = mulai * INFO.klip[k].n; this.ulang = ulang; this.selesai = false; this.akar = false; }
  // mainkan klip sekali dari awal walaupun klipnya sama (pukulan beruntun, terpukul lagi). akar: langkah maju di dalam klip dipindahkan ke badan lewat ambilAkar()
  aksi(k, lama = .1, laju = 1, mulai = 0, akar = true) { this.S.set(this.L); this.TS.set(this.T); this.bl = lama > 0 && this.k ? 0 : 1; this.lama = lama || .01; this.k = k; this.k2 = null; this.t = mulai * INFO.klip[k].fps; this.laju = laju; this.ulang = false; this.selesai = false; this.akar = akar; this.ax = null; this.gx = this.gz = 0; }
  // pergeseran badan (dunia) sejak pengambilan terakhir
  ambilAkar(out) { const c = Math.cos(this.arah), s = Math.sin(this.arah), x = (this.gx || 0) * this.skala, z = (this.gz || 0) * this.skala; this.gx = this.gz = 0; out[0] = x * c + z * s; out[1] = -x * s + z * c; return out; }
  get fase() { const n = INFO.klip[this.k]?.n; return n ? (this.t / n) % 1 : 0; }
  get detik() { return this.t / INFO.klip[this.k].fps; }
  // lapisan tubuh atas: tangan dan badan mengikuti klip lain sementara kaki tetap berjalan
  atas(k, o = {}) { if (this.ka !== k || o.paksa) { this.ka = k; this.ta = (o.mulai || 0) * INFO.klip[k].fps; } this.la = o.laju ?? 1; this.ua = o.ulang ?? true; this.wt = o.w ?? 1; this.fa = 1 / (o.lama || .18); }
  lepasAtas(lama = .22) { this.wt = 0; this.fa = 1 / lama; }
  // badan tersentak ke arah (x,z) ruang badan, meluruh sendiri
  sentak(x, z, a = .5) { this.sn = [x, z, Math.min(.9, a), 0]; }
  // campuran dua klip sefase (mis. jalan <-> lari)
  campur(k2, w) { this.k2 = k2; this.w2 = w; }
  contoh(k, t, Q, T) {
    const c = INFO.klip[k], base = c.o >> 1, n = c.n; let f = t; if (this.ulang) { f %= n; if (f < 0) f += n; } else if (f >= n - 1) { f = n - 1.001; this.selesai = true; }
    const i = Math.floor(f), j = this.ulang ? (i + 1) % n : Math.min(n - 1, i + 1), u = f - i, a = base + i * NB * 4, b = base + j * NB * 4;
    for (let x = 0; x < NB * 4; x += 4) nlerp(Q, x, KB, a + x, KB, b + x, u);
    const p = base + n * NB * 4, h = this.d.ofs[1] / (k[0] === 'w' ? .919 : .895); if (c.dz === undefined) { const d = (KB[p + (n - 1) * 3 + 2] - KB[p + 2]) * n / (n - 1); c.dz = Math.abs(d) > 3000 ? d : 0; } // langkah maju klip dibuang: tubuh tetap di posisi fisiknya
    for (let x = 0; x < 3; x++) { const g = x === 2 && this.ulang ? c.dz : 0; T[x] = ((KB[p + i * 3 + x] - g * (i / n - .5)) * (1 - u) + (KB[p + j * 3 + x] - g * (j / n - .5)) * u) / 8192 * h; }
  }
  hitung(dt) {
    const c = INFO.klip[this.k]; this.t += dt * c.fps * this.laju; this.contoh(this.k, this.t, this.L, this.T); if (this.akar) { const T = this.T; if (this.ax === null) { this.ax = T[0]; this.az = T[2]; } this.gx += T[0] - this.ax; this.gz += T[2] - this.az; this.ax = T[0]; this.az = T[2]; T[0] = T[2] = 0; }
    if (this.k2 && this.w2 > .001) { const c2 = INFO.klip[this.k2]; const y = this.T[1]; this.contoh(this.k2, this.t / c.n * c2.n, QA, pa); for (let x = 0; x < NB * 4; x += 4) nlerp(this.L, x, this.L, x, QA, x, this.w2); for (let x = 0; x < 3; x++) this.T[x] += (pa[x] - this.T[x]) * this.w2; }
    if (this.bl < 1) { this.bl = Math.min(1, this.bl + dt / this.lama); const e = this.bl * this.bl * (3 - 2 * this.bl); for (let x = 0; x < NB * 4; x += 4) nlerp(this.L, x, this.S, x, this.L, x, e); for (let x = 0; x < 3; x++) this.T[x] = this.TS[x] + (this.T[x] - this.TS[x]) * e; }
    if (this.ka) { this.wa = (this.wa || 0) + Math.max(-dt * this.fa, Math.min(dt * this.fa, this.wt - (this.wa || 0))); const c3 = INFO.klip[this.ka]; this.ta += dt * c3.fps * this.la; if (this.wa <= .001 && !this.wt) { this.ka = null; this.wa = 0; } else { const u0 = this.ulang, s0 = this.selesai; this.ulang = this.ua; this.contoh(this.ka, this.ta, QA, pa); if (!this.ua && this.selesai) this.lepasAtas(); this.ulang = u0; this.selesai = s0; const e = this.wa * this.wa * (3 - 2 * this.wa); for (let j = 1; j < 21; j++) nlerp(this.L, j * 4, this.L, j * 4, QA, j * 4, e * (j === 1 ? .55 : j === 2 ? .8 : 1)); } }
  }
  fk(dari = 0) {
    const { L, G, X, T } = this, o = this.d.ofs;
    for (let j = dari; j < NB; j++) { const p = IND[j]; if (p < 0) { G.set(L.subarray(0, 4), 0); X[0] = T[0]; X[1] = T[1]; X[2] = T[2]; continue; } qm(G, j * 4, G, p * 4, L, j * 4); rot(X, j * 3, G, p * 4, o[j * 3], o[j * 3 + 1], o[j * 3 + 2]); X[j * 3] += X[p * 3]; X[j * 3 + 1] += X[p * 3 + 1]; X[j * 3 + 2] += X[p * 3 + 2]; }
  }
  titik(j, out) { return out.fromArray(this.X, j * 3); }
  // putar tulang secara global (radian, sumbu di ruang badan) lalu hitung ulang anak-anaknya
  putar(j, x, y, z, a) { const s = Math.sin(a / 2); NF[0] = x * s; NF[1] = y * s; NF[2] = z * s; NF[3] = Math.cos(a / 2); qm(this.G, j * 4, NF, 0, this.G, j * 4); this.lokal(j); }
  lokal(j) { const p = IND[j]; if (p < 0) { this.L.set(this.G.subarray(0, 4), 0); return; } qa[0] = -this.G[p * 4]; qa[1] = -this.G[p * 4 + 1]; qa[2] = -this.G[p * 4 + 2]; qa[3] = this.G[p * 4 + 3]; qm(this.L, j * 4, qa, 0, this.G, j * 4); }
  setG(j, q) { q.toArray(this.G, j * 4); this.lokal(j); }
  // IK dua ruas: a pangkal, b siku, c ujung; target & arah siku di ruang badan
  ik(a, b, c, target, siku, w = 1) {
    const A = this.titik(a, v0), B = this.titik(b, v1), E = this.titik(c, v2); const la = A.distanceTo(B), lb = B.distanceTo(E); const T = v3.copy(target); if (w < 1) T.lerpVectors(E, target, w);
    const D = T.sub(A); let d = Math.min(D.length(), (la + lb) * .999); d = Math.max(d, Math.abs(la - lb) * 1.01 + .001); D.normalize(); const ca = (la * la + d * d - lb * lb) / (2 * la * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
    const P = v4.copy(siku).addScaledVector(D, -siku.dot(D)).normalize(); const nb = P.multiplyScalar(sa * la).addScaledVector(D, ca * la); // siku baru relatif A
    const d1 = B.sub(A).normalize(); q0.setFromUnitVectors(d1, v2.copy(nb).normalize()); q0.toArray(NF); qm(this.G, a * 4, NF, 0, this.G, a * 4); this.lokal(a); this.fk1(b);
    this.titik(b, v1); rot(pa, 0, this.G, b * 4, this.d.ofs[c * 3], this.d.ofs[c * 3 + 1], this.d.ofs[c * 3 + 2]); const e1 = v2.fromArray(pa).normalize(); const e2 = v4.copy(D).multiplyScalar(d).add(this.titik(a, v0)).sub(v1).normalize(); q0.setFromUnitVectors(e1, e2); q0.toArray(NF); qm(this.G, b * 4, NF, 0, this.G, b * 4); this.lokal(b); this.fk1(c);
  }
  fk1(j) { const p = IND[j], o = this.d.ofs; qm(this.G, j * 4, this.G, p * 4, this.L, j * 4); rot(this.X, j * 3, this.G, p * 4, o[j * 3], o[j * 3 + 1], o[j * 3 + 2]); for (let x = 0; x < 3; x++) this.X[j * 3 + x] += this.X[p * 3 + x]; }
  tulis() {
    if (this.baris < 0) return; const { G, X } = this, I = this.d.inv, s = this.skala, sl = s * (this.lebar || 1), cy = Math.cos(this.arah), sy = Math.sin(this.arah), P = this.pos; let r = this.baris * LT, R = null; { const w = this.warna, q = r + NB * 12; texArr[q] = w ? w[0] : 1; texArr[q + 1] = w ? w[1] : 1; texArr[q + 2] = w ? w[2] : 1; }
    if (this.miring) { const q = this.miring, x = q.x, y = q.y, z = q.z, w = q.w; R = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; }
    else R = RY; if (R === RY) { RY[0] = cy; RY[2] = sy; RY[6] = -sy; RY[8] = cy; }
    for (let j = 0; j < NB; j++, r += 12) {
      const x = G[j * 4], y = G[j * 4 + 1], z = G[j * 4 + 2], w = G[j * 4 + 3], xx = x * x, yy = y * y, zz = z * z;
      const a0 = 1 - 2 * (yy + zz), a1 = 2 * (x * y - z * w), a2 = 2 * (x * z + y * w), b0 = 2 * (x * y + z * w), b1 = 1 - 2 * (xx + zz), b2 = 2 * (y * z - x * w), c0 = 2 * (x * z - y * w), c1 = 2 * (y * z + x * w), c2 = 1 - 2 * (xx + yy), k = j * 12;
      for (let c = 0; c < 4; c++) {
        const i0 = I[k + c], i1 = I[k + 4 + c], i2 = I[k + 8 + c]; let m0 = a0 * i0 + a1 * i1 + a2 * i2, m1 = b0 * i0 + b1 * i1 + b2 * i2, m2 = c0 * i0 + c1 * i1 + c2 * i2;
        if (c === 3) { m0 += X[j * 3]; m1 += X[j * 3 + 1]; m2 += X[j * 3 + 2]; } m0 *= sl; m1 *= s; m2 *= sl;
        texArr[r + c] = R[0] * m0 + R[1] * m1 + R[2] * m2 + (c === 3 ? P.x : 0); texArr[r + 4 + c] = R[3] * m0 + R[4] * m1 + R[5] * m2 + (c === 3 ? P.y : 0); texArr[r + 8 + c] = R[6] * m0 + R[7] * m1 + R[8] * m2 + (c === 3 ? P.z : 0);
      }
    }
  }
  // posisi & arah tulang di dunia
  dunia(j, out) { out.fromArray(this.X, j * 3).multiplyScalar(this.skala); if (this.miring) out.applyQuaternion(this.miring); else { const c = Math.cos(this.arah), s = Math.sin(this.arah), x = out.x, z = out.z; out.x = x * c + z * s; out.z = -x * s + z * c; } return out.add(this.pos); }
  duniaQ(j, out) { out.fromArray(this.G, j * 4); if (this.miring) out.premultiply(this.miring); else out.premultiply(q0.setFromAxisAngle(YY, this.arah)); return out; }
}
const RY = [1, 0, 0, 0, 1, 0, 0, 0, 1], YY = new THREE.Vector3(0, 1, 0);
export function updateRig(dt, cam, jauh = 120, jk = 1, fx = 0, fz = 0, zm = 1) { jk *= zm; const z2 = zm * zm; if (zm > 1.5) jauh = Math.max(jauh, 240);
  for (const n in model) model[n].T?.forEach(t => t.g.instanceCount = 0); const j1 = (11 * jk) ** 2, j2 = Math.max(30, 32 * jk) ** 2;
  for (const o of orang) {
    if (!o.tampil || o.baris < 0) continue; if (o.k_) o.pos.copy(o.k_.pos); const dx = (o.bebas ? o.T[0] * o.skala : o.pos.x) - cam.x, dz = (o.bebas ? o.T[2] * o.skala : o.pos.z) - cam.z, d2 = dx * dx + dz * dz; if (d2 > jauh * jauh) continue;
    o.lewat += dt; const langkah = d2 > 3600 * z2 ? 3 : d2 > 900 * z2 ? 2 : 1; o.fr = (o.fr || 0) + 1;
    if (o.fr % langkah === 0 || !o.pernah) { if (!o.bebas) { if (o.bidik) o.bidik.muncul = null; o.hitung(o.lewat); o.fk(); o.mod && o.mod(o, o.lewat); if (o.sn) goyah(o, o.lewat); if (o.bc) rahang(o); } o.lewat = 0; o.pernah = true; o.tulis(); }
    if (d2 > 60 && dx * fx + dz * fz < -3) continue; const M = o.M.T[o.nm === 'raka' || d2 < j1 ? 0 : d2 < j2 ? 1 : 2]; M.b.array[M.g.instanceCount++] = o.baris;
  }
  for (const n in model) for (const M of model[n].T || []) { M.m.visible = M.g.instanceCount > 0 && M.m.material.userData.siap !== false; if (M.m.visible) { M.b.clearUpdateRanges(); M.b.addUpdateRange(0, M.g.instanceCount); M.b.needsUpdate = true; } }
  tex.needsUpdate = true;
}
// rahang dan anggukan kecil mengikuti keras suara yang sedang diputar
function rahang(o) { const b = o.bc, i = (performance.now() - b.t) / 33.3 | 0; if (i >= b.e.length) { o.bc = null; return; } if (i < 0) return; const v = o.rh = (o.rh || 0) + (b.e[i] - (o.rh || 0)) * .6; const sk = b.em === 'S' || b.em === 'W' ? .20 : b.em === 'R' ? .07 : b.em === 'M' || b.em === 'P' ? .05 : b.em === 'G' || b.em === 'L' ? -.05 : 0; o.kpl = (o.kpl || 0) + (sk - (o.kpl || 0)) * .12; o.putar(TB.Head, 1, 0, 0, (v - .3) * (b.em === 'M' || b.em === 'P' ? .11 : .06) + o.kpl); if (b.em === 'G' || b.em === 'I') o.putar(TB.Head, 0, 0, 1, .07); o.fk(TB.Head + 1); o.putar(TB.MJaw, 1, 0, 0, v * .18); }
function goyah(o, dt) { const n = o.sn; n[3] += dt; const u = n[3] / .42; if (u >= 1) { o.sn = null; return; } const a = n[2] * Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u) * (1 - u) * (1 + .3 * Math.sin(u * 22)); for (const [j, w] of [[TB.Spine, .4], [TB.Spine1, .5], [TB.Neck, .55]]) { o.putar(j, n[1], 0, -n[0], a * w); o.fk(j + 1); } }
export function lepasModel(nm) { const M = model[nm]; if (!M?.m || orang.some(o => o.nm === nm)) return false; for (const t of M.T) { t.m.parent?.remove(t.m); if (t.g !== M.g) t.g.dispose(); } const m = M.m.material; m.map?.dispose(); m.normalMap?.dispose(); m.dispose(); M.m.customDepthMaterial?.dispose(); M.m = null; M.T = null; return true; }
export const klip = () => INFO.klip;
// dari boneka kain kembali ke animasi: bangun dari telentang atau tengkurap. Hasil: lama bangun (detik)
export function bangkit(o, x, y, z, B, laju = 1.25) {
  const P = B.P, up = new THREE.Vector3().copy(P[1]).sub(P[3]), kiri = new THREE.Vector3().copy(P[4]).sub(P[7]), depan = kiri.cross(up).normalize(), telentang = depan.y > -.05, dx = P[0].x - P[3].x, dz = P[0].z - P[3].z, h = telentang ? Math.atan2(-dx, -dz) : Math.atan2(dx, dz), klip = telentang ? 'bangun1' : 'bangun2';
  const q = new THREE.Quaternion().setFromAxisAngle(YY, -h), t = new THREE.Vector3(o.T[0], o.T[1], o.T[2]).multiplyScalar(o.skala); t.x -= x; t.y -= y; t.z -= z; t.applyQuaternion(q).multiplyScalar(1 / o.skala); o.T[0] = t.x; o.T[1] = t.y; o.T[2] = t.z; const g = new THREE.Quaternion().fromArray(o.G, 0).premultiply(q); g.toArray(o.L, 0); o.bebas = false; o.pos.set(x, y, z); o.arah = h; o.miring = null; o.S.set(o.L); o.TS.set(o.T); o.k = klip; o.t = 0; o.bl = 0; o.lama = .45; o.laju = laju; o.ulang = false; o.selesai = false; o.akar = true; o.ax = null; o.gx = o.gz = 0; o.ka = null; o.wa = 0; o.sn = null; o.fk(); /* titik tulang kembali ke ruang badan; tanpa ini tabrakan berikutnya menghitung letaknya dobel */ return [h, INFO.klip[klip].n / INFO.klip[klip].fps / laju];
}
// ---- boneka kain (verlet) untuk orang yang terpental atau roboh
const PJ = ['Head', 'Neck', 'Spine2', 'Pelvis', 'L UpperArm', 'L Forearm', 'L Hand', 'R UpperArm', 'R Forearm', 'R Hand', 'L Thigh', 'L Calf', 'L Foot', 'R Thigh', 'R Calf', 'R Foot'];
const IK = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [7, 8], [8, 9], [10, 11], [11, 12], [13, 14], [14, 15], [4, 7], [4, 2], [7, 2], [10, 13], [10, 3], [13, 3], [4, 10], [7, 13], [4, 13], [7, 10], [1, 4], [1, 7], [0, 4], [0, 7]]; const MN = [[6, 4, .24], [9, 7, .24], [12, 10, .42], [15, 13, .42], [0, 3, .55], [11, 14, .14], [12, 15, .14], [5, 2, .2], [8, 2, .2]];
const xa = new THREE.Vector3(), xb = new THREE.Vector3(), xc = new THREE.Vector3(), mB = new THREE.Matrix4(), qB = new THREE.Quaternion(), qR = new THREE.Quaternion(), qI = new THREE.Quaternion();
function rehat(d) { if (d.GR) return d.GR; const G = d.GR = new Float32Array(NB * 4), X = d.XR = new Float32Array(NB * 3), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(); for (let j = 0; j < NB; j++) { const i = d.inv, k = j * 12; m.set(i[k], i[k + 1], i[k + 2], i[k + 3], i[k + 4], i[k + 5], i[k + 6], i[k + 7], i[k + 8], i[k + 9], i[k + 10], i[k + 11], 0, 0, 0, 1).invert().decompose(p, q, s); q.toArray(G, j * 4); p.toArray(X, j * 3); } return G; }
export const siapkanRehat = o => rehat(o.d);
export class Boneka {
  constructor(o, vx, vy, vz, puntir = 2) { this.o = o; rehat(o.d); this.j = PJ.map(n => TB[n]); this.P = []; this.Q = []; const v = new THREE.Vector3(); this.j.forEach((j, i) => { o.dunia(j, v); this.P.push(v.clone()); const h = (v.y - o.pos.y) / 1.7; this.Q.push(v.clone().sub(new THREE.Vector3(vx * (.6 + h * .5) + (Math.random() - .5) * puntir, vy * (.7 + h * .4), vz * (.6 + h * .5) + (Math.random() - .5) * puntir).multiplyScalar(1 / 60))); }); const L = (a, b) => xa.fromArray(o.d.XR, this.j[a] * 3).distanceTo(xb.fromArray(o.d.XR, this.j[b] * 3)) * o.skala; this.K = IK.map(([a, b]) => [a, b, L(a, b)]); this.y = o.pos.y; this.t = 0; this.sisa = 0; o.miring = null; o.bebas = true; o.arah = 0; o.pos.set(0, 0, 0); this.sk = o.skala; this.tanah = null; this.diam = 0; this.darat = o.pos_ ? o.pos_ > -.5 : this.y > -.5; }
  update(dt, lantai, sinar) {
    this.t += dt; if (sinar && this.diam < .5) this.dinding(sinar); if (this.diam > 1.2) { this.pose(); return; } this.sisa += Math.min(dt, .05); let n = 0; const c = this.P[3]; if (!this.tanah || this.t > (this.tn || 0)) { this.tn = this.t + .1; const g = lantai(c.x, c.z, c.y + .4); this.tanah = g < c.y - 60 ? this.y : g; } if (this.darat && this.tn === this.t + .1) this.tepi(lantai); const G = this.tanah; while (this.sisa > 1 / 60 && n++ < 4) { this.sisa -= 1 / 60; let mv = 0; for (let i = 0; i < 16; i++) { const p = this.P[i], q = this.Q[i], r = i === 0 ? .12 : i < 4 ? .13 : .06; const vx = (p.x - q.x) * .992, vy = (p.y - q.y) * .995 - 13 / 3600, vz = (p.z - q.z) * .992; q.copy(p); p.x += vx; p.y += vy; p.z += vz; mv += Math.abs(vx) + Math.abs(vz); if (p.y < G + r) { p.y = G + r; q.x += (p.x - q.x) * .42; q.z += (p.z - q.z) * .42; q.y = p.y + vy * .12; } } for (let k = 0; k < 5; k++) { for (const [a, b, l] of this.K) { const A = this.P[a], B = this.P[b]; xa.copy(B).sub(A); const d = xa.length() || 1e-4; xa.multiplyScalar((d - l) / d * .5); A.add(xa); B.sub(xa); } for (const [a, b, l] of MN) { const A = this.P[a], B = this.P[b]; xa.copy(B).sub(A); const d = xa.length() || 1e-4, m = l * this.sk; if (d < m) { xa.multiplyScalar((d - m) / d * .5); A.add(xa); B.sub(xa); } } } this.diam = mv < .03 ? this.diam + 1 / 60 : 0; } if (!isFinite(this.P[0].x + this.P[3].x + this.P[3].y + this.P[3].z + this.P[12].x)) { if (this.baik) for (let i = 0; i < 16; i++) { this.P[i].copy(this.baik[i]); this.Q[i].copy(this.baik[i]); } } else if (!this.baik) this.baik = this.P.map(p => p.clone()); else for (let i = 0; i < 16; i++) this.baik[i].copy(this.P[i]); this.pose();
  }
  pose() { const o = this.o, P = this.P, X = o.d.XR, GR = o.d.GR, s = 1 / this.sk; const bas = (n, p, hl, hr, out) => { xb.copy(n).sub(p).normalize(); xa.copy(hl).sub(hr); xa.addScaledVector(xb, -xa.dot(xb)).normalize(); xc.crossVectors(xa, xb); mB.makeBasis(xa, xb, xc); return out.setFromRotationMatrix(mB); }; const r3 = j => new THREE.Vector3().fromArray(X, j * 3), J = this.j; bas(P[1], P[3], P[4], P[7], qB); bas(r3(J[1]), r3(J[3]), r3(J[4]), r3(J[7]), qR).invert(); qB.multiply(qR); // rotasi badan dari pose rehat
    const T = o.T; T[0] = P[3].x * s; T[1] = P[3].y * s; T[2] = P[3].z * s; for (let j = 0; j < NB; j++) { qR.fromArray(GR, j * 4).premultiply(qB); qR.toArray(o.G, j * 4); } for (let j = 0; j < NB; j++) o.lokal(j); const luruskan = (a, b, pa, pb) => { o.fk1(J[a]); xa.fromArray(o.d.ofs, J[b] * 3).applyQuaternion(qI.fromArray(o.G, J[a] * 4)).normalize(); xb.copy(pb).sub(pa).normalize(); qR.setFromUnitVectors(xa, xb).multiply(qI); qR.toArray(o.G, J[a] * 4); o.lokal(J[a]); }; o.fk(); for (const [a, b] of [[4, 5], [5, 6], [7, 8], [8, 9], [10, 11], [11, 12], [13, 14], [14, 15]]) luruskan(a, b, P[a], P[b]); o.fk(); }
  dinding(sinar) { // badan dan kepala tidak menembus tembok
    for (const i of [3, 0]) { const c = this.P[i], k = i ? 'pk' : 'pl', p = this[k]; if (!p) { this[k] = c.clone(); continue; } xa.copy(c).sub(p); const L = xa.length(); if (L > .02) { xa.divideScalar(L); const h = sinar(p, xa, L + .16); if (h && Math.abs(h.normal.y) < .55) { const n = xb.set(h.normal.x, 0, h.normal.z).normalize(), g = Math.max(0, .18 - (h.timeOfImpact - L) * -xa.dot(n)); for (let j = 0; j < 16; j++) { const P = this.P[j], Q = this.Q[j], vx = P.x - Q.x, vz = P.z - Q.z, d = vx * n.x + vz * n.z; P.x += n.x * g; P.z += n.z * g; Q.x = P.x - (vx - n.x * d * 1.3) * .8; Q.z = P.z - (vz - n.z * d * 1.3) * .8; } } } this[k].copy(this.P[i]); }
  }
  // orang yang terpental dari darat berhenti di tepi, tidak meluncur sampai ke laut
  tepi(lantai) { const c = this.P[3], q = this.Q[3], vx = (c.x - q.x) * 60, vz = (c.z - q.z) * 60, v = Math.hypot(vx, vz); if (v < .8) return; const g = lantai(c.x + vx * .28, c.z + vz * .28, c.y + 1); if (g > -.6) return; for (let i = 0; i < 16; i++) { const p = this.P[i], o = this.Q[i]; o.x = p.x + (p.x - o.x) * .12; o.z = p.z + (p.z - o.z) * .12; } }
  pusat(v) { return v.copy(this.P[3]); }
  dorong(x, y, z) { for (const q of this.Q) { q.x -= x / 60; q.y -= y / 60; q.z -= z / 60; } this.diam = 0; }
}
