// Rumput 3D di sekitar kamera: petak 4 m digambar berulang dengan tiga tingkat kerapatan; letak, tinggi, dan jenisnya dibaca shader dari peta.
import * as THREE from 'three';
import { U, KUAL, pasang } from './inti.js';
import { gambar as muatGambar, tw } from './bumi.js';
import { naik } from './kontur.js';
const X0 = -960, Z0 = -1060, NX = 1760, NZ = 1600, S = 4, PX = NX / S, PZ = NZ / S;
// tiap mutu: [jari-jari, rumpun per sisi petak, helai per rumpun, ruas, lebar] untuk dekat, tengah, jauh
const SUSUN = { 1: [[7, 17, 5, 1, .012], [20, 11, 4, 1, .019]], 2: [[7.5, 20, 7, 2, .0095], [20, 11, 5, 1, .021], [46, 6, 4, 1, .048]], 3: [[10, 24, 9, 2, .0095], [28, 15, 6, 1, .020], [82, 7, 4, 1, .048]] };
let ada = null, grup, lapis = [], isi = null, siap = null, sc; const uTk = { value: [0, 1, 2].map(() => new THREE.Vector4(0, -99, 0, 1)) }, uR = { value: 40 }, uTg = { value: 1 }, tM = { value: null }, tT = { value: null };
const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), acak = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function bidang(n, helai, ruas, lebar, benih) { // satu petak 4 x 4 m berisi n x n rumpun
  const P = [], B = [], I = []; let v = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let h = 0; h < helai; h++) {
    const s = benih + (i * n + j) * 13 + h * 3.7, cx = (i + .5 + (acak(s * .37) - .5) * .95) / n, cz = (j + .5 + (acak(s * .71) - .5) * .95) / n, r = acak(s + 1.3) * .62 / n, a = acak(s + 2.1) * 6.283, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, arah = acak(s + 3.7) * 6.283, tg = .55 + acak(s + 4.9) * .75, lk = .25 + acak(s + 5.3) * .75;
    for (let k = 0; k <= ruas; k++) { const t = k / ruas; if (k < ruas) for (const e of [-1, 1]) { P.push(x, z, arah); B.push(e * lebar * (1 - t * .55), t, tg, lk); } else { P.push(x, z, arah); B.push(0, 1, tg, lk); } if (k < ruas - 1) I.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); else if (k === ruas - 1) I.push(v, v + 1, v + 2); v += k < ruas ? 2 : 1; } }
  return { P: new Float32Array(P), B: new Float32Array(B), I: v > 65535 ? new Uint32Array(I) : new Uint16Array(I) };
}
const HEAD = `attribute vec3 aP;attribute vec4 aB,iT;uniform highp sampler2D tM,tT;uniform highp sampler2DArray tG;uniform float uT,uAng,uR,uTg;uniform vec4 uTk[3];varying vec4 vR;varying vec3 vWr;
float vnv(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uDr,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}`;
const BODY = `
float ct=cos(iT.z*1.5707963),st=sin(iT.z*1.5707963);vec2 q0=aP.xy-.5,rp=(iT.xy+mat2(ct,st,-st,ct)*q0+.5)*4.+vec2(-960.,-1060.);vec2 uvM=(rp-vec2(-960.,-1060.))/vec2(1760.,1600.);
float jn=textureLod(tM,uvM,0.).r,ac=fract(sin(dot(floor(aP.xy*37.)+iT.xy*3.1,vec2(12.9898,78.233)))*43758.5453);float liar=smoothstep(.45,.80,jn),jr=distance(rp,cameraPosition.xz);
float m1=vnv(rp*.05),m2=vnv(rp*.21),mm=m1*.6+m2*.4;vec3 g2=textureLod(tG,vec3(rp/3.,2.),6.).rgb*1.15,g4=textureLod(tG,vec3(rp/3.,4.),6.).rgb;vWr=mix(g2*(.75+.5*vnv(rp*.02)),mix(g2*(.72+.6*vnv(rp*.013))*vec3(1.04,1.,.92),g4*1.1,smoothstep(.60,.78,mm)*.7),liar);
float tb=mix(mix(.058,.105,m2),mix(.12,.32,m2*m1*1.6)*uTg,liar)*aB.z*(1.-.75*smoothstep(.60,.76,mm));tb*=step(.30,jn)*(1.-smoothstep(uR*.72,uR,jr+ac*uR*.18))*step(iT.w,jr+2.8+ac*1.6);tb*=step(ac*.9,mix(1.,jn*1.25,liar));
float yT=textureLod(tT,uvM,0.).r,t=aB.y;float ar=aP.z+iT.z*1.5707963;vec2 hd=vec2(cos(ar),sin(ar));vec2 ka=normalize(rp-cameraPosition.xz+1e-4),sm=normalize(mix(vec2(-hd.y,hd.x),vec2(-ka.y,ka.x)*(dot(vec2(-hd.y,hd.x),vec2(-ka.y,ka.x))<0.?-1.:1.),.55));
float ang=(sin(uT*1.9+rp.x*.35+rp.y*.21)+.6*sin(uT*3.7+rp.x*.9-rp.y*.6))*.10*uAng+.10*(uAng-1.);vec2 lg=hd*aB.w*.55+vec2(.8,.45)*ang;float rb=0.;
for(int i=0;i<3;i++){vec2 d=rp-uTk[i].xz;float r=length(d)/uTk[i].w;if(r<1.&&abs(uTk[i].y-yT)<1.6){float k=1.-r*r;lg+=d/max(length(d),.05)*k*1.3;rb=max(rb,k);}}
float lb=max(abs(aB.x),jr*.00075)*sign(aB.x);vec2 gs=lg*tb*t*t;vec3 dp=vec3(rp.x+sm.x*lb+gs.x,yT-.012+tb*t*(1.-.38*min(1.,dot(lg,lg)))*(1.-.6*rb),rp.y+sm.y*lb+gs.y);
if(tb<.012)dp=vec3(rp.x,-60.,rp.y);vR=vec4(t,liar,mm,ac);`;
function materi() {
  const m = pasang(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), s => {
    s.uniforms.tM = tM; s.uniforms.tT = tT; s.uniforms.tG = tw('ta'); s.uniforms.uTk = uTk; s.uniforms.uR = uR; s.uniforms.uTg = uTg; s.vertexShader = 'uniform highp sampler2D uDr;\n' + HEAD + '\n' + s.vertexShader.replace('#include <beginnormal_vertex>', BODY + '\nvec3 objectNormal=normalize(vec3(hd.x*(.35+t*.4)+lg.x*.3,1.,hd.y*(.35+t*.4)+lg.y*.3));').replace('#include <begin_vertex>', 'vec3 transformed=dp;');
    s.fragmentShader = '#define AMBANG_B -2.\n#define KASAR\n' + s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vR;varying vec3 vWr;').replace('#include <map_fragment>', `float gd=vR.x;diffuseColor.rgb=mix(vWr,vec3(.30,.26,.11),step(.93,vR.w)*.36)*mix(.80,2.05,gd*gd*.5+gd*.5)*(.82+.42*vR.w);`).replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);').replace('#include <aomap_fragment>', `reflectedLight.directSpecular*=.35;reflectedLight.indirectSpecular*=.25;{float tl=max(-LV,0.);tl=tl*tl*tl*1.5+.10;reflectedLight.directDiffuse+=uWM*bygM*diffuseColor.rgb*vec3(1.1,1.12,.5)*tl*(.2+.8*gd)*.55;}reflectedLight.indirectDiffuse*=.62+.5*gd;\n#include <aomap_fragment>`);
  }, 'rp'); m.userData.tanpaSSR = true; return m;
}
export async function initRumput(scene) { sc = scene; grup = new THREE.Group(); grup.name = 'rumput'; scene.add(grup); terapkan(); return grup; }
async function muatPeta() {
  const [a, b] = await Promise.all([muatGambar('rumput.webp'), muatGambar('rumputh.webp')]), d = a.data(), e = b.data(), n = a.w * a.h, M = new Uint8Array(n); for (let i = 0; i < n; i++) M[i] = d[i * 4]; ada = new Uint8Array(PX * PZ); for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) if (M[z * NX + x]) ada[(z / S | 0) * PX + (x / S | 0)] = 1;
  const t = new THREE.DataTexture(M, a.w, a.h, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.unpackAlignment = 1; t.needsUpdate = true; tM.value = t; const h = new Uint16Array(b.w * b.h); isi = new Float32Array(b.w * b.h); for (let i = 0; i < h.length; i++) { const v = (e[i * 4] * 256 + e[i * 4 + 1]) / 256 - 8 + naik(X0 + (i % b.w + .5) * NX / b.w, Z0 + ((i / b.w | 0) + .5) * NZ / b.h); isi[i] = v; h[i] = THREE.DataUtils.toHalfFloat(v); } const q = new THREE.DataTexture(h, b.w, b.h, THREE.RedFormat, THREE.HalfFloatType); q.minFilter = q.magFilter = THREE.LinearFilter; q.needsUpdate = true; tT.value = q;
}
export function terapkan() {
  for (const l of lapis) { grup.remove(l.m); l.m.geometry.dispose(); } lapis = []; const A = SUSUN[KUAL.rumput]; if (!A || !grup) return; (siap ||= muatPeta().catch(() => { siap = null; })).then(() => {
    if (!tM.value || lapis.length || SUSUN[KUAL.rumput] !== A) return; grup.mt ||= materi(); uR.value = A[A.length - 1][0]; uTg.value = KUAL.rumput < 2 ? .66 : 1; let dalam = 0; A.forEach(([r, n, hl, ru, lb], i) => { const b = bidang(n, hl, ru, lb, i * 97 + 5), g = new THREE.InstancedBufferGeometry(), nmax = Math.ceil((2 * r / S + 3) ** 2); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.P.length), 3)); g.setAttribute('aP', new THREE.BufferAttribute(b.P, 3)); g.setAttribute('aB', new THREE.BufferAttribute(b.B, 4)); g.setIndex(new THREE.BufferAttribute(b.I, 1)); const t = new THREE.InstancedBufferAttribute(new Float32Array(nmax * 4), 4); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iT', t); g.instanceCount = 0; const m = new THREE.Mesh(g, grup.mt); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; grup.add(m); lapis.push({ m, t, r, r0: dalam }); dalam = r; });
  });
}
const tinggiDi = (x, z) => { const i = Math.max(0, Math.min(NX / 2 - 1, (x - X0) / 2 | 0)), j = Math.max(0, Math.min(NZ / 2 - 1, (z - Z0) / 2 | 0)); return isi[j * NX / 2 + i]; };
export function gambar(cam, dt, P) {
  if (!lapis.length) return; const c = cam.position, R = lapis[lapis.length - 1].r; grup.visible = c.y < 60; if (!grup.visible) return; uTk.value[0].set(P.pos.x, P.pos.y, P.pos.z, P.mobil ? P.mobil.D.W * .75 : .55); uTk.value[1].set(0, -99, 0, 1); uTk.value[2].set(0, -99, 0, 1); if (P.mobil) { const k = P.mobil, h = k.h, L = k.D.L * .36; uTk.value[0].w = k.D.W * .72; uTk.value[1].set(k.pos.x + Math.sin(h) * L, k.pos.y, k.pos.z + Math.cos(h) * L, k.D.W * .72); uTk.value[2].set(k.pos.x - Math.sin(h) * L, k.pos.y, k.pos.z - Math.cos(h) * L, k.D.W * .72); }
  pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()); fr.setFromProjectionMatrix(pm); const F = fr.planes, i0 = Math.max(0, Math.floor((c.x - R - X0) / S)), i1 = Math.min(PX - 1, Math.floor((c.x + R - X0) / S)), j0 = Math.max(0, Math.floor((c.z - R - Z0) / S)), j1 = Math.min(PZ - 1, Math.floor((c.z + R - Z0) / S)), n = lapis.map(() => 0), rs = S * .72;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (!ada[j * PX + i]) continue; const x = X0 + (i + .5) * S, z = Z0 + (j + .5) * S, d = Math.hypot(x - c.x, z - c.z); if (d > R + rs) continue; const y = tinggiDi(x, z); let lu = false; for (let p = 0; p < 5; p++) { const f = F[p]; if (f.normal.x * x + f.normal.y * y + f.normal.z * z + f.constant < -rs - 1.4) { lu = true; break; } } if (lu) continue; for (let l = 0; l < lapis.length; l++) { const q = lapis[l]; if (d - rs > q.r || d + rs < q.r0 - .8) continue; const k = n[l]++; if (k * 4 >= q.t.array.length) { n[l]--; continue; } q.t.array.set([i, j, (i * 7 + j * 13) & 3, q.r0], k * 4); } }
  lapis.forEach((l, i) => { l.m.geometry.instanceCount = n[i]; l.m.visible = n[i] > 0; if (n[i]) { l.t.clearUpdateRanges(); l.t.addUpdateRange(0, n[i] * 4); l.t.needsUpdate = true; } });
}
