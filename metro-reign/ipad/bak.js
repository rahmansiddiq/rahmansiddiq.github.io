// Pot dan bak tanam: pohon yang berdiri di trotoar, alun-alun, dan lantai batu tumbuh dari wadahnya sendiri, bukan langsung dari ubin.
// Palem di pot beton bundar, trembesi dan ketapang di bak bata, pinus di tong kayu. Letaknya di aset/bak (sudah diperiksa tidak menutup jalan dan bangku).
import * as THREE from 'three';
import { pasang, KUAL } from './inti.js';
export const BAK = []; const SEL = new Map(), T_ = { value: 0 }; let J = null; const TG = [.50, .44, .44, .48];
const kunci = (x, z) => Math.floor(x / 8) * 8192 + Math.floor(z / 8);
export async function muatBak(ambil, K) {
  const B = await ambil('bak.bin'), v = new DataView(B), n = B.byteLength / 8, P = K.perabot, L = [];
  const kx = (x, z) => Math.round(x * 4) * 65536 + Math.round(z * 4), TI = new Map(); for (const k of ['palem', 'trembesi', 'ketapang', 'pinus']) { const d = P[k] || []; for (let i = 0; i < d.length; i += 5) TI.set(kx(d[i], d[i + 2]), [d, i + 1]); } // pohonnya ikut naik, tumbuh dari permukaan tanah di dalam bak
  for (let i = 0; i < n; i++) { const o = i * 8, t = v.getUint8(o), r = v.getUint8(o + 1) / 100, x = v.getInt16(o + 2, true) / 8, y = v.getInt16(o + 4, true) / 64, z = v.getInt16(o + 6, true) / 8, b = { t, r, x, y, z }, k = kunci(x, z); BAK.push(b); (SEL.get(k) || SEL.set(k, []).get(k)).push(b); L.push({ x, y, z, r: r * .98, t: .4 }); { let q = null; for (const a of [0, .13, -.13]) for (const b_ of [0, .13, -.13]) q ||= TI.get(kx(x + a, z + b_)); if (q) q[0][q[1]] += TG[t] - .08; else L.lepas = (L.lepas || 0) + 1; }
    // tanaman penutup tanah di sekeliling batang
    const m = r > .8 ? 4 : 3; for (let a = 0; a < m; a++) { const u = a / m * 6.283 + x * 1.7 + z, q = r * .60, s = (.30 + .09 * Math.abs(Math.sin(x + a * 2.1))) * r / .85, d = (i + a) % 5 === 0 ? P.bunga : P.semak; d?.push(x + Math.sin(u) * q, y + TG[t] - .10, z + Math.cos(u) * q, u * 2, s); } }
  K.bak = L;
}
// titik (x,z) digeser keluar dari bak terdekat. cx,cz: garis tengah trotoar, supaya orang lewat di sisi trotoar, bukan di sisi jalan
export function hindariBak(p, cx, cz, j = .42) {
  const i0 = Math.floor((p.x - 1.5) / 8), i1 = Math.floor((p.x + 1.5) / 8), k0 = Math.floor((p.z - 1.5) / 8), k1 = Math.floor((p.z + 1.5) / 8); let n = 0;
  for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) for (const b of SEL.get(i * 8192 + k) || []) { let dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), R = b.r + j; if (d > R) continue; n++; if (cx !== undefined) { const ex = cx - b.x, ez = cz - b.z, e = Math.hypot(ex, ez); if (e > .08 && (dx * ex + dz * ez < 0 || d < .05)) { dx = ex; dz = ez; d = e; } } if (d < .02) { dx = 1; dz = 0; d = 1; } p.x = b.x + dx / d * R; p.z = b.z + dz / d * R; }
  return n;
}
function bentuk(t) { // jari-jari 1, tinggi dalam meter
  const H = TG[t], A = t === 0 ? [[.70, 0], [.74, .03], [.93, H - .10], [1, H - .09], [1, H], [.88, H], [.86, H - .09], [0, H - .07]] : t === 3 ? [[.84, 0], [.95, H * .5], [.90, H], [.80, H], [.79, H - .09], [0, H - .07]] : [[.94, 0], [.94, H - .07], [1, H - .065], [1, H], [.80, H], [.79, H - .09], [0, H - .07]], n = 24, P = [], N = [], O = [], I = []; let v = 0;
  for (let s = 0; s < A.length - 1; s++) { const [r0, y0] = A[s], [r1, y1] = A[s + 1], l = Math.hypot(r1 - r0, y1 - y0), nr = (y1 - y0) / l, ny = -(r1 - r0) / l, tanah = s === A.length - 2; for (let i = 0; i <= n; i++) { const a = i / n * 6.28318, x = Math.sin(a), z = Math.cos(a); P.push(x * r0, y0, z * r0, x * r1, y1, z * r1); for (let q = 0; q < 2; q++) { if (tanah) N.push(x * .1, .99, z * .1); else N.push(x * nr, ny, z * nr); O.push(i / n, tanah ? -1 : t); } if (i < n) I.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); v += 2; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aO', new THREE.Float32BufferAttribute(O, 2)); g.setIndex(I); return g;
}
function bahan() {
  return pasang(new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide }), s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aO;varying vec4 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=vec4(aO.x*6.28318*length(instanceMatrix[0].xyz),position.y,aO.y,length(position.xz));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vO;').replace('#include <map_fragment>', `vec3 wa;float kb=.85,tn=vO.z,n1=vn(vWP.xz*3.1+vWP.y*2.7),n2=vn(vec2(vO.x*13.,vO.y*15.)),jb=1.-smoothstep(12.,45.,1./gl_FragCoord.w);
if(tn<-.01){float g=vn(vWP.xz*17.)*.6+vn(vWP.xz*41.)*.4;wa=mix(vec3(.040,.026,.016),vec3(.115,.078,.048),g);kb=1.;}
else if(tn<.5){wa=vec3(.50,.48,.44)*(.80+.26*n1+.16*(n2-.5)*jb);wa*=1.-.35*smoothstep(.13,.0,vO.y)*(.5+n1);float ls=vn(vec2(vO.x*6.,vO.y*.9+3.));wa*=1.-.28*smoothstep(.58,.85,ls);kb=.78;}
else if(tn<2.5){if(vO.y>.368){wa=vec3(.44,.42,.385)*(.82+.28*n1+.14*(n2-.5)*jb);float sb=abs(fract(vO.x/.62)-.5);wa*=1.-.45*smoothstep(.485,.497,sb)*jb;}else{vec2 b=vec2(vO.x/.215,vO.y/.0735);float br=floor(b.y);b.x+=.5*mod(br,2.);vec2 f=abs(fract(b)-.5);float h=fract(sin(dot(vec2(floor(b.x),br),vec2(12.99,78.23)))*43758.5);vec3 bt=mix(vec3(.215,.072,.040),vec3(.36,.145,.085),h)*(.82+.34*n2);float m=max(smoothstep(.455,.485,f.x),smoothstep(.40,.46,f.y));wa=mix(bt,vec3(.36,.335,.30)*(.8+.3*n1),m*(.25+.75*jb));wa*=1.-.35*smoothstep(.11,.0,vO.y)*(.4+n1);}}
else{float st=vO.x/.115,h=fract(sin(floor(st)*91.7)*437.5),f=abs(fract(st)-.5),s2=vn(vec2(vO.x*46.,vO.y*3.5+h*9.));wa=mix(vec3(.155,.082,.040),vec3(.30,.175,.092),h*.6+.4*s2);wa*=1.-.6*smoothstep(.44,.5,f)*jb;float pt=max(smoothstep(.030,.024,abs(vO.y-.10)),smoothstep(.030,.024,abs(vO.y-.385)));wa=mix(wa,vec3(.070,.070,.074)*(.8+.5*n1),pt);kb=mix(.80,.45,pt);}
wa*=mix(1.,.62,uBasah);kb=mix(kb,kb*.55,uBasah);diffuseColor.rgb=wa;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kb;');
  }, 'bk');
}
export function initBak(scene) {
  if (!BAK.length) return; const m = bahan(); J = [0, 1, 3].map(t => { const A = BAK.filter(b => t === 1 ? b.t === 1 || b.t === 2 : b.t === t), h = new THREE.InstancedMesh(bentuk(t), m, Math.min(A.length, 420)); h.name = 'bak' + t; h.castShadow = h.receiveShadow = true; h.frustumCulled = false; h.count = 0; scene.add(h); return { h, A }; }); J.x = J.z = 1e9;
}
const M4 = new THREE.Matrix4();
export function gambarBak(cam) { // hanya yang dekat, disusun ulang tiap kamera bergeser 10 m
  if (!J) return; const c = cam.position; if (Math.hypot(c.x - J.x, c.z - J.z) < 10) return; J.x = c.x; J.z = c.z; const R = 165 * Math.max(.6, KUAL.jarak || 1);
  for (const { h, A } of J) { let n = 0; for (const b of A) { if (Math.abs(b.x - c.x) > R || Math.abs(b.z - c.z) > R || n >= h.instanceMatrix.count) continue; M4.makeScale(b.r, 1, b.r).setPosition(b.x, b.y, b.z).toArray(h.instanceMatrix.array, n++ * 16); } h.count = n; h.visible = n > 0; h.instanceMatrix.needsUpdate = true; }
}
export const bakTampil = () => J ? J.map(j => j.h) : [];
