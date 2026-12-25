// Rambut Alex: lapisan-lapisan tipis yang tumbuh dari kulit kepala, tiap lapisan hanya menyisakan helai. Bentuknya diatur per gaya.
import * as THREE from 'three';
import { pasang } from './inti.js';
import { TB, matriksKulit } from './rig.js';
const hl = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, lem = (a, b, t) => a + (b - a) * t, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// f(p, n, atas, depan) -> [panjang, arah sisir, kuat sisir, jatuh]; cat = pekat rambut yang dilukis di kulit; ikal = kuat keriting; lapis = jumlah lapisan
export const GAYA = [
  { id: 'asli', n: 'Potongan Alex', h: 60, cat: 1 },
  { id: 'botak', n: 'Botak licin', h: 45, cat: 0 },
  { id: 'cepak', n: 'Cepak', h: 50, cat: .80, lapis: 5, f: (p, n, a) => [lem(.0035, .0065, a), null, 0, 0] },
  { id: 'undercut', n: 'Undercut', h: 120, cat: .62, lapis: 16, f: (p, n, a, d) => { const t = hl(.42, .66, a) * hl(.066, .050, Math.abs(p.x)); return [lem(.0028, .040 + .012 * hl(0, .7, d), t), [p.x * 3, .55 + .5 * hl(.2, .8, d), -1], .62 * t, .12 * t]; } },
  { id: 'belah', n: 'Belah samping', h: 110, cat: .92, lapis: 14, f: (p, n, a) => { const kn = p.x > .030, t = hl(.30, .62, a); return [lem(.009, kn ? .026 : .040, t) * (Math.abs(p.x - .030) < .0045 && t > .3 ? .25 : 1), kn ? [1, .12, -.25] : [-1, .22, -.12], .78 * hl(.1, .5, a) + .15, .25]; } },
  { id: 'klimis', n: 'Sisir belakang', h: 110, cat: .95, lapis: 12, f: (p, n, a, d) => [lem(.010, .024, hl(.2, .7, a)), [p.x * 2, .10 + .35 * hl(.3, .9, d), -1], .82, .1] },
  { id: 'mohawk', n: 'Mohawk', h: 160, cat: .22, lapis: 18, f: (p, n, a, d) => { const t = hl(.030, .017, Math.abs(p.x)) * hl(-.05, .22, a); return [t > .05 ? .066 * t * lem(.72, 1, hl(-.7, .3, d)) : 0, [-p.x * 14, 1, -.15 - .3 * hl(.3, 1, d)], .55, 0]; } },
  { id: 'keriting', n: 'Keriting', h: 130, cat: .95, lapis: 16, ikal: 1, padat: 105, f: (p, n, a) => [lem(.012, .032, hl(.05, .6, a)), null, 0, .05] },
  { id: 'kribo', n: 'Kribo', h: 180, cat: 1, lapis: 24, ikal: 1.5, padat: 95, f: (p, n, a, d) => [lem(.022, .074, hl(-.35, .35, a)) * lem(1, .72, hl(.6, 1, d)), [0, .5, -.12], .22, 0] },
  { id: 'gondrong', n: 'Gondrong', h: 150, cat: 1, lapis: 22, padat: 95, f: (p, n, a, d) => { const t = hl(-.5, .2, a), m = hl(.45, .8, d) * hl(.75, .35, a); return [lem(.054, .056, t) * (1 - .35 * m), p.x > .004 ? [.95, .10 + .25 * m, -.55 - .4 * m] : [-.95, .10 + .25 * m, -.55 - .4 * m], .66 + .2 * m, (.95 - .35 * hl(.4, .8, a)) * (1 - .55 * m)]; } },
  { id: 'cepol', n: 'Cepol', h: 140, cat: .95, lapis: 9, cepol: 1, f: (p, n, a, d) => [lem(.005, .011, hl(0, .6, a)), [p.x * 2, .35, -1], .85, 0] } ];
const uR = { uRw: { value: new THREE.Color(.012, .008, .006) }, uIk: { value: 0 }, uPd: { value: 140 } };
let mat = null; const bahan = () => mat ||= pasang(new THREE.MeshStandardMaterial({ roughness: .62, side: THREE.DoubleSide }), s => {
  Object.assign(s.uniforms, uR); s.vertexShader = 'attribute vec4 aR;varying vec4 vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=aR;');
  s.fragmentShader = 'varying vec4 vR;uniform vec3 uRw;uniform float uIk,uPd;\n' + s.fragmentShader.replace('#include <map_fragment>', `
{float h=vR.z;vec2 g=vR.xy*uPd;float a=h1(floor(g*.31)+7.)*6.283;g+=uIk*vec2(sin(h*7.+a),cos(h*6.+a*1.7))*1.35*(.35+h);vec2 c=floor(g),f=fract(g)-.5;float r=h1(c+3.7),r2=h1(c+19.1);
float pj=.52+.48*r;if(h>pj)discard;float tb=.78*(1.-.62*h/pj);if(h>.09&&length(f-(vec2(r2,h1(c+5.3))-.5)*.35)>tb)discard;
vec3 w=uRw*(.62+.70*r2);diffuseColor.rgb=w*(.34+.66*smoothstep(0.,.75,h));}`); }, 'rmb');
// bentuk rambut dari segitiga kulit kepala; topeng(u,v) = 0..1, daerah tumbuhnya rambut
export function bentuk(gy, D, topeng) {
  if (!gy.f) return null; const { pos: P, nor: N, uv: U, idx: I } = D, pusat = V(0, 1.690, -.018), vk = new Map(), T = [], at = [], tb = (u, v) => topeng(u, v) * (Math.abs(u - .5) < .30 ? hl(.345, .315, v) : 1), tp = i => tb((U[i * 2] - 2 / 3) * 3, U[i * 2 + 1] * 2);
  const titik = i => { let q = vk.get(i); if (q) return q; const p = V(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), n = V(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]).normalize(); q = { p, n, u: (U[i * 2] - 2 / 3) * 3, v: U[i * 2 + 1] * 2, t: tp(i) }; vk.set(i, q); return q; };
  const tengah = (a, b) => ({ p: a.p.clone().add(b.p).multiplyScalar(.5).addScaledVector(a.n.clone().add(b.n).normalize(), a.p.distanceTo(b.p) * .055), n: a.n.clone().add(b.n).normalize(), u: (a.u + b.u) / 2, v: (a.v + b.v) / 2, t: tb((a.u + b.u) / 2, (a.v + b.v) / 2) });
  for (let k = 0; k < I.length; k += 3) { const a = I[k], b = I[k + 1], c = I[k + 2]; if (U[a * 2] < .667 || U[a * 2 + 1] > .5) continue; const A = titik(a), B = titik(b), C = titik(c); if (A.t + B.t + C.t < .25) continue; const x = tengah(A, B), y = tengah(B, C), z = tengah(C, A); T.push([A, x, z], [x, B, y], [z, y, C], [x, y, z]); }
  // normal dihaluskan menurut letak supaya lapisan tidak terbelah di sambungan tekstur
  const nm = new Map(), kc = p => Math.round(p.x * 700) + ',' + Math.round(p.y * 700) + ',' + Math.round(p.z * 700); for (const t of T) for (const q of t) { const k = kc(q.p), m = nm.get(k); if (m) m.add(q.n); else nm.set(k, q.n.clone()); }
  const L = gy.lapis, ps = [], ns = [], ar = [], ix = []; const titikAkhir = new Map(); const hitung = q => { let r = titikAkhir.get(q); if (r) return r; const n = nm.get(kc(q.p)).clone().normalize(), d = q.p.clone().sub(pusat).normalize(), rel = V(q.p.x, q.p.y - pusat.y, q.p.z - pusat.z), [pj, arah, sisir, jatuh] = gy.f(rel, n, d.y, d.z); r = { n, pj: pj * hl(.15, .62, q.t), a: arah ? V(...arah).normalize() : null, sisir, jatuh }; if (r.a) r.a.addScaledVector(n, -Math.min(0, r.a.dot(n))); titikAkhir.set(q, r); return r; };
  for (let l = 0; l < L; l++) { const h = (l + .5) / L, id = new Map(); for (const t of T) { const R = t.map(hitung); if (R[0].pj + R[1].pj + R[2].pj < .003) continue; for (let e = 0; e < 3; e++) { const q = t[e], r = R[e]; let k = id.get(q); if (k === undefined) { k = ps.length / 3; id.set(q, k); const s = r.pj * h, o = q.p.clone(); if (r.a) { const m = r.sisir * hl(0, .5, h + .15); o.addScaledVector(r.n, s * (1 - m)).addScaledVector(r.a, s * m); } else o.addScaledVector(r.n, s); o.y -= r.jatuh * s * h; o.addScaledVector(r.n, .0012 + (r.jatuh ? s * .16 : 0)); ps.push(o.x, o.y, o.z); const nn = r.n.clone(); if (r.a) nn.addScaledVector(r.a, .35 * r.sisir).normalize(); ns.push(nn.x, nn.y, nn.z); ar.push(q.u, q.v, r.pj > .0004 ? h : 9, r.pj); } ix.push(k); } } }
  if (gy.cepol) { const c = V(0, 1.752, -.135), s = new THREE.SphereGeometry(.031, 18, 12), sp = s.attributes.position, si = s.index.array; for (let l = 0; l < 7; l++) { const h = (l + .5) / 7, o = ps.length / 3; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i), k = 1 + h * .22; ps.push(c.x + x * k * 1.12, c.y + y * k * .92, c.z + z * k); ns.push(x / .031, y / .031, z / .031); ar.push(s.attributes.uv.getX(i) * .42, s.attributes.uv.getY(i) * .22 + Math.sin(s.attributes.uv.getX(i) * 25) * .015, l ? h : .05, 1); } for (const i of si) ix.push(i + o); } }
  if (!ix.length) return null; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); G.setAttribute('aR', new THREE.Float32BufferAttribute(ar, 4)); G.setIndex(ix); return G;
}
let mesh = null; export function pasangRambut(scene, gy, geo, warna) { if (mesh) { mesh.geometry.dispose(); scene.remove(mesh); mesh = null; } if (!geo) return; uR.uRw.value.set(warna); uR.uIk.value = gy.ikal || 0; uR.uPd.value = gy.padat || 135; mesh = new THREE.Mesh(geo, bahan()); mesh.name = 'o_rambut'; mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; mesh.visible = false; scene.add(mesh); }
export const warnaRambut = w => uR.uRw.value.set(w);
export function gambar(o) { if (!mesh) return; mesh.visible = !!o.tampil && !!o.pernah && o.baris >= 0 && o.M.m.visible; if (mesh.visible) { matriksKulit(o, TB.Head, mesh.matrix); mesh.matrixWorldNeedsUpdate = true; } }
