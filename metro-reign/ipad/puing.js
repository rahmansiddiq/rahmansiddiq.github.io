// Sisa kerusuhan di jalan: barikade ban, tong terbakar, serakan, barang bawaan massa, serta api dan asapnya.
// Api dan asap digerakkan seluruhnya di kartu grafis, jadi puluhan titik api tidak membebani prosesor.
import { naik as tanahNaik } from './kontur.js';
import * as THREE from 'three';
import { U, pasang } from './inti.js';
import { W, RP, lantai } from './fisika.js';
import { GRUP, grup } from './kendaraan.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M = new THREE.Matrix4(), q = new THREE.Quaternion(), YY = V(0, 1, 0), S1 = V(1, 1, 1), ps = V(), w = new THREE.Color();
const acak = n => { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
// gabungkan potongan berwarna menjadi satu bentuk
function rangkai(L) { const P = [], N = [], C = [], I = []; let o = 0; for (const [g, c] of L) { const p = g.attributes.position, n = g.attributes.normal; w.set(c); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(w.r, w.g, w.b); } for (const i of g.index.array) I.push(i + o); o += p.count; g.dispose(); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); return G; }
const letak = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(M.compose(ps.set(x, y, z), q.setFromEuler(new THREE.Euler(rx, ry, rz)), S1));
const ban = (r = .31) => new THREE.TorusGeometry(r, .115, 7, 14), kt = (a, b, c) => new THREE.BoxGeometry(a, b, c), tb = (r, h, n = 12) => new THREE.CylinderGeometry(r, r, h, n);
const HITAM = 0x17181a, KAYU = 0x7a5a36, KAYU2 = 0x5c4329;
const BENTUK = {
  barikade() { const r = acak(77), L = [], D = [[-1.05, 0], [-.35, .12], [.38, -.06], [1.08, .08], [-.72, -.55], [.05, -.62], [.78, -.5]]; for (const [x, z] of D) L.push([letak(ban(), x, .115, z, Math.PI / 2 + (r() - .5) * .16, 0, r() * 3), HITAM]); for (const [x, z] of [[-.70, .02], [.02, -.10], [.74, -.06], [-.32, -.46], [.44, -.44]]) L.push([letak(ban(), x, .345, z, Math.PI / 2 + (r() - .5) * .3, 0, r() * 3), HITAM]); for (const [x, z] of [[-.34, -.1], [.38, -.16]]) L.push([letak(ban(), x, .57, z, Math.PI / 2 + (r() - .5) * .5, 0, r() * 3), HITAM]);
    L.push([letak(ban(), 1.5, .40, .28, .22, .5, 0), HITAM], [letak(ban(), -1.48, .40, -.22, -.25, -.7, 0), HITAM]); for (const [x, y, z, l, a, b] of [[-.4, .74, .15, 2.4, .18, .22], [.5, .82, -.1, 2.1, -.3, -.28], [.05, .62, .55, 1.9, .5, .75]]) L.push([letak(kt(l, .035, .15), x, y, z, 0, a, b), r() < .5 ? KAYU : KAYU2]);
    for (let i = 0; i < 5; i++) L.push([letak(kt(.95, .022, .11), -1.2 + .02 * i, .30 + .16 * i, .62 - .05 * i, -.34, .16, 0), KAYU]); L.push([letak(tb(.29, .86, 14), 1.28, .43, -.55, 0, 0, .06), 0x2d5b86], [letak(tb(.30, .03, 14), 1.28, .28, -.55, 0, 0, .06), 0x1d3d5c], [letak(tb(.30, .03, 14), 1.26, .62, -.55, 0, 0, .06), 0x1d3d5c]); return L; },
  tong() { const L = [[letak(tb(.30, .80, 14), 0, .30, 0, 0, .3, Math.PI / 2 - .06), 0x3a4a40], [letak(tb(.31, .04, 14), -.28, .315, 0, 0, .3, Math.PI / 2 - .06), 0x26332c]], r = acak(31); for (let i = 0; i < 6; i++) L.push([letak(new THREE.SphereGeometry(.17 + r() * .10, 8, 6).scale(1, .72, 1), .52 + r() * .75, .12, (r() - .5) * .95, 0, r() * 3, 0), i % 3 ? 0x1b1d20 : 0x2d3a6b]); for (let i = 0; i < 8; i++) L.push([letak(kt(.16, .004, .22), .4 + r() * 1.5, .012 + i * .002, (r() - .5) * 1.7, 0, r() * 3, 0), i % 2 ? 0xd9d4c6 : 0xb9a37c]); return L; },
  serakan() { const r = acak(913), L = []; for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 2.9; L.push([letak(kt(.17 + r() * .09, .003, .25), Math.cos(a) * d, .012 + (i % 5) * .002, Math.sin(a) * d, (r() - .5) * .14, r() * 3, (r() - .5) * .14), [0xdcd8cc, 0xc9c2b0, 0xe6e2d8, 0x8fa2b0][i % 4]]); } for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 2.7; L.push([letak(kt(.20, .075, .10), Math.cos(a) * d, .037, Math.sin(a) * d, 0, r() * 3, r() < .25 ? .6 : 0), i % 3 ? 0x9a5138 : 0x8b8a86]); }
    for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 2.6; L.push([letak(tb(.032, .20, 7), Math.cos(a) * d, .032, Math.sin(a) * d, Math.PI / 2, 0, r() * 3), i % 2 ? 0x3d6b45 : 0x6b3f16]); } for (let i = 0; i < 3; i++) { const a = r() * 6.28; L.push([letak(kt(.42, .30, .34), Math.cos(a) * 1.7, .15, Math.sin(a) * 1.7, 0, r() * 3, 0), 0xa9824f]); } L.push([letak(new THREE.ConeGeometry(.16, .46, 10), 1.3, .13, -1.5, Math.PI / 2 - .3, .8, 0), 0xd9531e]); return L; },
  pagar() { const L = []; for (const [x, z, a, b] of [[0, 0, .3, -1.42], [1.6, .5, -.4, -1.36]]) { const g = [[kt(2.0, .05, .05), 0, 1.0], [kt(2.0, .05, .05), 0, .22], ...[-.96, -.64, -.32, 0, .32, .64, .96].map(u => [kt(.03, .78, .03), u, .61])]; for (const [k, u, v] of g) { k.translate(u, v, 0); L.push([letak(k, x, .05, z, b, a, 0), 0x9aa3a8]); } } return L; }
};
const J = {}, MAKS = 44; let api = null, aP, aQ, benda = [], kotor = false; const NA = 860;
export function init(scene) {
  const m = pasang(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, side: THREE.DoubleSide }), null, 'puing');
  for (const n in BENTUK) { const I = J[n] = new THREE.InstancedMesh(rangkai(BENTUK[n]()), m, MAKS); I.count = 0; I.visible = false; I.frustumCulled = false; I.castShadow = n !== 'serakan'; I.receiveShadow = true; I.name = 'puing_' + n; scene.add(I); }
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(2, 2); g.index = b.index; g.setAttribute('position', b.attributes.position); aP = new THREE.InstancedBufferAttribute(new Float32Array(NA * 4), 4); aQ = new THREE.InstancedBufferAttribute(new Float32Array(NA * 4), 4); g.setAttribute('aP', aP); g.setAttribute('aQ', aQ); g.instanceCount = 0;
  api = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uT: U.uT, uWM: U.uWM, uHor: U.uHor, uZen: U.uZen },
    vertexShader: `attribute vec4 aP,aQ;uniform float uT;varying vec2 vU;varying float vA,vJ,vF,vD,vS;
void main(){float j=aQ.y,f=fract(aQ.x+uT*(j<.5?.95+aQ.z*.5:j<1.5?.17:.036)),r=aP.w,s;vec3 c=aP.xyz;vec2 k=vec2(.86,.38),a=vec2(aQ.z,aQ.w)*2.-1.;
if(j<.5){c.xz+=a*r*.78*(1.-.75*f);c.y+=r*(f*(1.35+.75*aQ.w)-.08);c.x+=sin(uT*7.+aQ.z*40.)*.07*f;s=r*(.74-.50*f)*(.72+.5*aQ.w);vA=smoothstep(0.,.10,f)*(1.-f*f)*.86;}
else if(j<1.5){c.y+=r*.9+f*(12.+r*7.);c.xz+=k*f*f*9.+a*(.25+f*1.2)*r;s=r*.8+f*(2.6+r*2.);vA=.97*smoothstep(0.,.06,f)*pow(1.-f,.6);}
else{c.y+=f*(120.+r*16.);c.xz+=k*f*f*(70.+30.*aQ.z)+a*r*(.7+f*2.4);s=r*1.9+f*(15.+r*4.);vA=.95*smoothstep(0.,.04,f)*pow(1.-f,.8);}
vec4 p=viewMatrix*vec4(c,1.);vD=-p.z;if(j<1.5)vA*=1.-smoothstep(100.,150.,vD);float u=aQ.z*6.3+(j<.5?0.:f*1.6*(aQ.w-.5));mat2 R=mat2(cos(u),sin(u),-sin(u),cos(u));vU=position.xy;vec2 e=R*position.xy*s;if(j<.5){e=position.xy*s*vec2(.80,1.25);}p.xy+=e;vJ=j;vF=f;vS=aQ.w*17.+aQ.z*31.;gl_Position=vA<.003?vec4(2.,2.,2.,1.):projectionMatrix*p;}`,
    fragmentShader: `varying vec2 vU;varying float vA,vJ,vF,vD,vS;uniform vec3 uHor,uWM,uZen;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(vU);if(r>1.)discard;
if(vJ<.5){float q=n(vU*2.4+vS);float a=smoothstep(1.,.0,r+q*.6-.12)*vA;vec3 c=mix(vec3(4.2,1.9,.42),vec3(2.4,.42,.05),vF);gl_FragColor=vec4(c*a*(.75+2.2*smoothstep(.55,0.,r)),a*.30);}
else{float q=n(vU*2.+vS)*.6+n(vU*4.6+vS*1.7)*.4;float a=(1.-smoothstep(.30,1.,r+q*.7-.28))*vA;vec3 l=uHor*.8+uZen*.6+uWM*.16*(1.+.6*vU.y);vec3 c=mix(vec3(.007,.0065,.0065),vec3(.024,.0235,.023),vF)*l*(.8+.4*vU.y);if(vJ<1.5)c+=vec3(1.1,.36,.07)*exp(-vF*22.)*.7;float k=1.-exp(-vD*.0011);c=mix(c,uHor*.5,k*.55);gl_FragColor=vec4(c*a,a);}}` }));
  api.frustumCulled = false; api.visible = false; api.renderOrder = 7; scene.add(api); return [...Object.values(J), api];
}
// satu benda: { n, x, y, z, h, s, api (besar nyala), jauh, W (jumlah asap) }
export function taruh(b) { b.y ??= lantai(b.x, b.z, 6 + tanahNaik(b.x, b.z)); b.h ??= 0; if (b.n === 'barikade') { b.kol = W.createCollider(RP.ColliderDesc.cuboid(1.45, .42, .60).setTranslation(b.x, b.y + .42, b.z).setRotation(q.setFromAxisAngle(YY, b.h)).setFriction(.6).setCollisionGroups(grup(GRUP.statis, 0xffff))); } benda.push(b); kotor = true; return b; }
export function angkat(b) { const i = benda.indexOf(b); if (i < 0) return; benda.splice(i, 1); if (b.kol) { W.removeCollider(b.kol, true); b.kol = null; } kotor = true; }
export const bersih = () => { for (const b of [...benda]) angkat(b); };
export const semuaBenda = () => benda;
export const titikApi = (x, z, R) => { let r = null, bd = R; for (const b of benda) if (b.api && !b.jauh) { const d = Math.hypot(b.x - x, b.z - z); if (d < bd) { bd = d; r = b; } } return r; };
let ad = null; export const segar = () => kotor = true;
export function gambar() {
  if (!kotor || !api) return; kotor = false; const n = {}; for (const k in J) n[k] = 0; let i = 0; const r = acak(4177), A = aP.array, B = aQ.array, isi = (x, y, z, s, j, f) => { if (i >= NA) return; A.set([x, y, z, s], i * 4); B.set([f, j, r(), r()], i * 4); i++; };
  for (const b of benda) if (b.n && J[b.n] && n[b.n] < MAKS) J[b.n].setMatrixAt(n[b.n]++, M.compose(ps.set(b.x, b.y, b.z), q.setFromAxisAngle(YY, b.h), S1));
  for (const j of [2, 1, 0]) for (const b of benda) { if (!b.api) continue; if (b.jauh) { if (j === 2) for (let k = 0; k < 16; k++) isi(b.x, b.y, b.z, b.api, 2, k / 16 + r() * .03); } else if (j === 1) for (let k = 0, m = (b.W ?? 6) + 2; k < m; k++) isi(b.x, b.y, b.z, b.api, 1, k / m + r() * .05); else if (!j) for (let k = 0; k < 13; k++) isi(b.x, b.y + (b.ya ?? .25), b.z, b.api, 0, k / 13 + r() * .06); }
  for (const k in J) { J[k].count = n[k]; J[k].visible = n[k] > 0; J[k].instanceMatrix.needsUpdate = true; } api.geometry.instanceCount = i; api.visible = i > 0; aP.needsUpdate = aQ.needsUpdate = true;
}
