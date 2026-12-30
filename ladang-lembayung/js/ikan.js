// Dua belas tangkapan: jala dan kulit dari aset/ikan.bin dan ikan.webp, dan ikan yang berenang di sekitar pemain.
import { THREE, U, bahan, jepit, redam, sudut, redamSudut, PI, TAU, ambilBin } from './inti.js'; import { airDi, tinggi } from './dunia.js'; import { IKAN } from './data.js'; import * as N from './negara.js';
export const IKG = {};
const peta = new THREE.Texture(); peta.colorSpace = THREE.SRGBColorSpace; peta.flipY = false; peta.anisotropy = 4; peta.minFilter = THREE.LinearMipmapLinearFilter;
// aG = letak dari moncong (0) ke ujung ekor (1): ekor mengayun, kepala tenang
const LENGGOK = `{float s=aG*aG,f=uT*uLg.y-aG*4.4+modelMatrix[3].x*2.;transformed.z+=s*uLg.x*.075*sin(f);transformed.x+=s*uLg.x*.012*cos(f*2.);}`;
const KILAP = `#if NUM_DIR_LIGHTS>0
  {vec3 vd=normalize(vViewPosition),hl=normalize(vd+directionalLights[0].direction);float nh=saturate(dot(normal,hl)),fr=pow(1.-saturate(dot(normal,vd)),4.);outgoingLight+=directionalLights[0].color*.3183*(pow(nh,90.)*.75+pow(nh,14.)*.14)*step(0.,dot(normal,directionalLights[0].direction));outgoingLight=mix(outgoingLight,ambientLightColor*.42,fr*.30);}
  #endif
`;
const buat = (o = {}) => bahan({ warna: 0, sisi: THREE.DoubleSide, map: peta, tepi: .14, vp: 'uniform vec2 uLg;', vm: LENGGOK, ...o });
const LG = { uLg: { value: new THREE.Vector2(1, 11) } };
export const bahanIkan = buat({ nama: 'ikan', u: LG, fa: KILAP + 'outgoingLight+=diffuseColor.rgb*ambientLightColor*.20;' });
// di dalam air: makin dalam makin larut ke warna air
const bahanRenang = () => { const u = { uLg: { value: new THREE.Vector2(1, 7) }, uAirY: { value: 0 }, uPudar: { value: 1 } }; const m = buat({ nama: 'renang', bening: 1, depthWrite: false, u, fp: 'uniform float uAirY,uPudar;', fa: KILAP + `{float d=max(0.,uAirY-vDu.y),k=exp(-d*1.5);outgoingLight=mix(vec3(.16,.60,.70)*(ambientLightColor*.42+.08),outgoingLight*vec3(1.05,1.18,1.18)+diffuseColor.rgb*ambientLightColor*.16,k);diffuseColor.a*=mix(.95,.95*exp(-max(0.,d-.06)*1.3),step(.001,d))*uPudar;}` }); m.userData.v = u; return m; };
export async function muatIkan() {
  const [b, w] = await Promise.all([ambilBin('ikan.bin'), ambilBin('ikan.webp')]), h = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h)));
  peta.image = await createImageBitmap(new Blob([w], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); peta.needsUpdate = true;
  for (const k in J) { const m = J[k], o = 4 + h + m.o, S = new Int16Array(b, o, m.v * 8), T = new Uint16Array(b, o, m.v * 8), B = new Int8Array(b, o, m.v * 16), P = new Float32Array(m.v * 3), A = new Float32Array(m.v), I = new THREE.InterleavedBuffer(T, 8); for (let i = 0; i < m.v; i++) { for (let q = 0; q < 3; q++) P[i * 3 + q] = S[i * 8 + q] * m.k; A[i] = T[i * 8 + 3] / 65535; } const g = IKG[k] = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(B, 16), 3, 12, true)); g.setAttribute('uv', new THREE.InterleavedBufferAttribute(I, 2, 4, true)); g.setAttribute('aG', new THREE.BufferAttribute(A, 1)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, o + m.v * 16, m.t * 3), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += .08; }
}
// ---------- ikan yang berenang di dekat pemain, sesekali melompat, dan yang mendekati umpan
const dalam = (x, z) => { const w = airDi(x, z); return w && w.y - tinggi(x, z) > .75 ? w : null; };
export class Renang {
  constructor(G) { this.G = G; const satu = () => { const b = bahanRenang(), m = new THREE.Mesh(new THREE.BufferGeometry(), b); m.visible = false; m.renderOrder = 3; m.rotation.order = 'YZX'; G.scene.add(m); return { m, b, v: b.userData.v, ada: 0, t: Math.random() * 1.5, r: 0, ds: .3 }; }; this.L = Array.from({ length: 6 }, satu); this.K = satu(); this.tl = 6; }
  pasang(q, k, x, z, y) { q.k = k; q.m.geometry = IKG[k]; q.m.material = q.b; q.x = x; q.z = z; q.wy = y; q.v.uAirY.value = y; q.ada = 1; q.lp = 0; q.m.castShadow = false; q.m.visible = true; }
  letak(q, y, p = 0) { q.m.position.set(q.x, y, q.z); q.m.rotation.set(0, q.r - PI / 2, p); }
  langkah(dt) {
    const G = this.G, P = G.p, on = G.mode === 'main' || G.mode === 'judul'; if (!on || !IKG.mas) { for (const q of this.L) { q.ada = 0; q.m.visible = false; } this.K.m.visible = false; return; }
    this.tl -= dt; for (const q of this.L) {
      if (!q.ada) { if ((q.t -= dt) > 0) continue; q.t = .7 + Math.random() * 1.6; const a = Math.random() * TAU, r = 5 + Math.random() * 13, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r, w = dalam(x, z); if (!w) continue; const mu = N.musimKe(), C = Object.keys(IKAN).filter(k => k !== 'udang' && k !== 'layar' && IKAN[k].a === w.jenis && IKAN[k].m.includes(mu) && (IKAN[k].l < 2 || Math.random() < .3)); if (!C.length) continue; const k = C[Math.random() * C.length | 0]; this.pasang(q, k, x, z, w.y); q.r = q.rt = Math.random() * TAU; q.ds = 1.6; q.dt = .08 + Math.random() * .20; q.u = 14 + Math.random() * 16; q.kc = .45 + Math.random() * .45; q.s = 1.5 + Math.random() * .55; q.tb = 0; continue; }
      q.u -= dt; const jr = Math.hypot(q.x - P.x, q.z - P.z), pergi = q.u < 0 || jr > 24;
      if (q.lp) { q.lp += dt / q.T; const k = q.lp, y = q.wy - .1 + 4 * q.h * k * (1 - k); q.x += Math.sin(q.r) * dt * 2.1; q.z += Math.cos(q.r) * dt * 2.1; this.letak(q, y, (1 - 2 * k) * 1.05); if (k >= 1) { q.lp = 0; q.ds = .1; q.m.material = q.b; q.m.castShadow = false; this.cebur(q); } continue; }
      if ((q.tb -= dt) < 0) { q.tb = .35; const f = d => { const x = q.x + Math.sin(d) * 1.8, z = q.z + Math.cos(d) * 1.8, w = dalam(x, z); return w && Math.abs(w.y - q.wy) < .25; }; if (!f(q.rt)) { let ok = 0; for (const d of [.6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6, PI]) if (f(q.r + d)) { q.rt = q.r + d; ok = 1; break; } if (!ok) q.u = Math.min(q.u, .3); } else if (Math.random() < .18) q.rt += (Math.random() - .5) * 1.5; if (jr < 1.7 && !pergi) q.rt = Math.atan2(q.x - P.x, q.z - P.z); const w = dalam(q.x, q.z); if (w) q.wt = w.y; else { q.rt += PI; q.x -= Math.sin(q.r) * .3; q.z -= Math.cos(q.r) * .3; } }
      q.wy = redam(q.wy, q.wt ?? q.wy, 3, dt); q.v.uAirY.value = q.wy; const bl = sudut(q.rt - q.r); q.r = redamSudut(q.r, q.rt, 2.2, dt); const v = q.kc * (1 + Math.min(1.4, Math.abs(bl))); q.x += Math.sin(q.r) * v * dt; q.z += Math.cos(q.r) * v * dt; q.ds = redam(q.ds, pergi ? 1.7 : q.dt, 1.1, dt); q.v.uLg.value.x = .55 + v * .55; q.v.uPudar.value = jepit((1.5 - q.ds) * 1.6); q.m.scale.setScalar(q.s); this.letak(q, q.wy - q.ds - .05 * q.s); q.m.visible = q.ds < 1.5 || !pergi; if (pergi && q.ds > 1.5) { q.ada = 0; q.m.visible = false; q.t = 1 + Math.random() * 3; continue; }
      if (this.tl < 0 && !pergi && jr > 3.5 && jr < 15 && !G.mancing.tampil) { this.tl = 7 + Math.random() * 11; q.lp = .001; q.T = .85 + Math.random() * .2; q.h = .75 + Math.random() * .45; q.m.material = bahanIkan; q.m.castShadow = true; this.cebur(q); }
    }
  }
  cebur(q) { const G = this.G; G.percik.riak(q.x, q.wy + .03, q.z, 1); G.percik.air(q.x, q.wy, q.z, 9, 1.1); G.bunyiDi('cicip', q.x, q.wy, q.z, .5); }
  // ikan di ujung senar: k jenis, (x, z) letak umpan, d jarak dari umpan, j dalamnya
  umpan(k, x, z, y, r, d, j, dt, ayun = 1) { const q = this.K; if (!IKG[k]) { q.m.visible = false; return; } if (q.k !== k || !q.m.visible) this.pasang(q, k, x, z, y); q.r = redamSudut(q.r, r, 9, dt); q.x = x - Math.sin(q.r) * (d + .25); q.z = z - Math.cos(q.r) * (d + .25); q.v.uAirY.value = y; q.v.uLg.value.x = ayun; q.v.uPudar.value = 1; q.m.scale.setScalar(1.5); this.letak(q, y - j); q.m.visible = true; }
  tanpaUmpan() { this.K.m.visible = false; this.K.k = null; }
}
