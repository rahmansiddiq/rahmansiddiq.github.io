// Greenfield Tales: dasar bersama. Matematika, seragam shader, bahan, dan perakit bentuk.
import * as THREE from '../lib/three.module.min.js';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W = h => new THREE.Color(h);
export const jepit = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, campur = (a, b, t) => a + (b - a) * t;
export const halus = (a, b, x) => { x = jepit((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const redam = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
export const PI = Math.PI, TAU = PI * 2, sudut = a => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI; };
export const redamSudut = (a, b, k, dt) => a + sudut(b - a) * (1 - Math.exp(-k * dt));
export function acak(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hash = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export class Pegas { constructor(x = 0, resp = .35, dam = 1) { this.x = x; this.v = 0; this.t = x; this.atur(resp, dam); } atur(resp, dam) { this.w = TAU / resp; this.z = dam; return this; } langkah(dt, t = this.t) { this.t = t; const n = Math.ceil(dt / .016) || 1, h = dt / n; for (let i = 0; i < n; i++) { this.v += (-2 * this.z * this.w * this.v - this.w * this.w * (this.x - t)) * h; this.x += this.v * h; } return this.x; } }

// ---------- seragam yang dipakai semua bahan
export const U = {
  uT: { value: 0 }, uAngin: { value: new THREE.Vector2(.8, .35) }, uDerau: { value: null }, uSalju: { value: 0 }, uBasah: { value: 0 }, uMalam: { value: 0 },
  uMatahari: { value: V(.4, .8, .3) }, uKabutA: { value: W('#cfe2f0') }, uKabutB: { value: W('#ffe6c0') }, uKabut: { value: .0021 }, uKabutY: { value: 0 },
  uTinggi: { value: null }, uPeta1: { value: null }, uPeta2: { value: null }, uPemain: { value: V() }, uTmbP: { value: 0 }, uTepi: { value: W('#ffffff') },
  uR1: { value: W('#7fb23f') }, uR2: { value: W('#5d9a3a') }, uR3: { value: W('#a9c957') }, uBunga: { value: 1 }, uTepiKuat: { value: .5 }, uLangit: { value: W('#6fa8dc') }, uRinci: { value: 1 },
};
export const LUAS = 704; // meter

// ---------- potongan shader bersama: cahaya dua tingkat yang lembut, kabut berwarna
const SC = THREE.ShaderChunk;
SC.lights_lambert_pars_fragment = `varying vec3 vViewPosition;
struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
float landai(float d){ return smoothstep(-.06,.30,d)*.74+smoothstep(.18,.95,d)*.26; }
void RE_Direct_Lambert(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
  float d=dot(geometryNormal,directLight.direction);
  #ifdef TEMBUS
    float b=pow(saturate(dot(-directLight.direction,geometryViewDir)),4.)*.55;
    float k=smoothstep(-.55,.75,d)*.86+b+.10;
  #else
    float k=landai(d);
  #endif
  reflectedLight.directDiffuse+=k*directLight.color*BRDF_Lambert(material.diffuseColor);
}
void RE_IndirectDiffuse_Lambert(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
  reflectedLight.indirectDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`;
export const GLKABUT = `uniform vec3 uKabutA,uKabutB,uMatahari;uniform float uKabut;
vec3 kabutkan(vec3 c,vec3 w){vec3 d=w-cameraPosition;float L=length(d);vec3 v=d/max(L,.001);
 float h=exp(-max(0.,(w.y+cameraPosition.y)*.5-4.)*.012);float f=1.-exp(-pow(L*uKabut*mix(.55,1.,h),1.35));
 float s=pow(max(dot(v,uMatahari),0.),5.);return mix(c,mix(uKabutA,uKabutB,s*.75),f);}`;
SC.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vDuniaK;\n#endif';
SC.fog_vertex = `#ifdef USE_FOG
 vec4 dk=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 dk=instanceMatrix*dk;
 #endif
 vDuniaK=(modelMatrix*dk).xyz;
#endif`;
SC.fog_pars_fragment = '#ifdef USE_FOG\nvarying vec3 vDuniaK;\n' + GLKABUT + '\n#endif';
SC.fog_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb=kabutkan(gl_FragColor.rgb,vDuniaK);\n#endif';

// bayangan lembut dengan 9 contoh, bukan 25
{ const a = SC.shadowmap_pars_fragment, i = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i); SC.shadowmap_pars_fragment = a.slice(0, i) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
 vec2 q=shadowCoord.xy*shadowMapSize,tk=floor(q)+.5,fk=q-floor(q);shadow=0.;for(int j=-1;j<2;j++){float wy=j<0?1.-fk.y:j>0?fk.y:1.;for(int i=-1;i<2;i++){float wx=i<0?1.-fk.x:i>0?fk.x:1.;shadow+=wx*wy*texture2DCompare(shadowMap,(tk+vec2(float(i),float(j)))/shadowMapSize,shadowCoord.z);}}shadow*=.25;
 ` + a.slice(j); }
export const GLDERAU = `uniform sampler2D uDerau;`;
// relief: arah permukaan dari tinggi (meter) tanpa berkas tambahan; langitR: warna langit dan awan untuk pantulan
export const GLRELIEF = `uniform vec3 uLangit;uniform float uRinci;float tgR=0.,kilap=0.,bayR=1.;
vec3 relief(vec3 n,vec3 vp,float h){vec3 a=dFdx(vp),b=dFdy(vp),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);return normalize(max(abs(d),1e-12)*n-sign(d)*(dFdx(h)*r1+dFdy(h)*r2));}
vec3 langitR(vec3 r,vec3 bawah){float y=max(r.y,0.);vec3 c=mix(bawah,uLangit,pow(y,.5));float w=texture2D(uDerau,r.xz/(y+.35)*.21).r*.65+texture2D(uDerau,r.xz/(y+.35)*.63).g*.35;return mix(c,bawah*1.12+.05,smoothstep(.50,.66,w)*smoothstep(.02,.3,y)*.8);}`;
const LAMPUR = SC.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\([^;]*\)) : 1\.0;/g, '{float sh=(directLight.visible&&receiveShadow)?$1:1.0;bayR=min(bayR,sh);directLight.color*=sh;}');
export const GLANGIN = `uniform float uT;uniform vec2 uAngin;
vec2 hembus(vec2 p){float a=sin(dot(p,vec2(.09,.13))+uT*1.1)+.6*sin(dot(p,vec2(-.17,.21))+uT*1.9);float g=.55+.45*sin(dot(p,uAngin)*.05-uT*.9);return uAngin*(.45+.4*a)*g;}\n`;
/* Bahan utama. opsi:
   derau  : kuat variasi warna, ukur: skala derau, tepi: cahaya tepi, angin: 'daun'|'kain'|0, tembus: 1, salju: kuat salju di sisi atas,
   warna  : pakai warna titik, sisi, tex (alpha) */
export function bahan(o = {}) {
  const m = new THREE.MeshLambertMaterial({ color: o.color ?? '#fff', vertexColors: o.warna !== 0, side: o.sisi ?? THREE.FrontSide, map: o.map || null, alphaTest: o.alphaTest || 0, transparent: !!o.bening, opacity: o.opacity ?? 1, depthWrite: o.depthWrite ?? true });
  m.defines = { ...(o.tembus ? { TEMBUS: 1 } : {}) }; if (o.a2c) { m.alphaToCoverage = true; }
  const u = m.userData.u = { ...(o.u || {}) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, u);
    s.vertexShader = 'attribute float aG;varying float vG;varying vec3 vDu,vNd;\n' + (o.vp || '') + '\n' + GLANGIN + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vG=aG;vec4 du=vec4(position,1.);vec3 nd=objectNormal;
      #ifdef USE_INSTANCING
      du=instanceMatrix*du;nd=mat3(instanceMatrix)*nd;
      #endif
      vNd=normalize(mat3(modelMatrix)*nd);vDu=(modelMatrix*du).xyz;
      ${o.angin === 'daun' ? `{vec2 h=hembus(vDu.xz);float k=clamp(position.y*.16,0.,1.);float fl=sin(uT*3.2+vDu.x*2.1+vDu.y*1.7+vDu.z*1.3)*.035;transformed.xz+=h*k*.16+fl*aG;transformed.y+=fl*aG*.7;}` : ''}
      ${o.angin === 'rendah' ? `{vec2 h=hembus(vDu.xz);float k=max(position.y,0.);transformed.xz+=h*k*.22;}` : ''}
      ${o.angin === 'kain' ? `transformed.z+=aG*sin(uT*4.+position.x*2.4+position.y*1.6+vDu.x)*.14*(.5+length(uAngin));` : ''}
      ${o.vm || ''}`);
    s.fragmentShader = 'varying float vG;varying vec3 vDu,vNd;uniform float uSalju,uMalam,uBasah,uTepiKuat;uniform vec3 uTepi;\n' + GLDERAU + (o.relief ? GLRELIEF : '') + (o.fp || '') + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 nD=normalize(vNd);
      ${o.derau ? `{${o.salju && o.nama === 'umum' ? `vec3 an=abs(nD);vec2 q=(an.y>.6?vDu.xz:an.x>an.z?vDu.zy:vDu.xy)*vec2(1.,1.35)*${(o.ukur || .16).toFixed(3)};` : `vec2 q=vDu.xz*${(o.ukur || .16).toFixed(3)}+vDu.y*vec2(.11,.17);`}float n=texture2D(uDerau,q).r*.6+texture2D(uDerau,q*3.7).g*.4;diffuseColor.rgb*=1.+(n-.5)*${o.derau.toFixed(3)};}` : ''}
      ${o.fw || ''}
      ${o.salju ? `{float n=texture2D(uDerau,vDu.xz*.21).g;float k=smoothstep(.28,.62,nD.y+(n-.5)*.5)*uSalju*${o.salju.toFixed(2)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.98),k);}` : ''}
      diffuseColor.rgb*=1.-.22*uBasah*smoothstep(-.2,.6,nD.y);`)
      .replace('#include <normal_fragment_begin>', o.kartu ? 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;' : '#include <normal_fragment_begin>')
      .replace('#include <normal_fragment_maps>', o.relief ? 'if(uRinci>.5)normal=relief(normal,-vViewPosition,tgR);' : '#include <normal_fragment_maps>')
      .replace('#include <lights_fragment_begin>', o.relief ? LAMPUR : '#include <lights_fragment_begin>')
      .replace('#include <opaque_fragment>', `${o.relief ? `
      #if NUM_DIR_LIGHTS>0
      if(uRinci>.5&&kilap>.02){vec3 vd=normalize(vViewPosition),hl=normalize(vd+directionalLights[0].direction);float f=pow(1.-saturate(dot(normal,vd)),4.);outgoingLight+=directionalLights[0].color*.3183*bayR*pow(saturate(dot(normal,hl)),mix(14.,130.,kilap))*kilap*(.35+f)*step(0.,dot(normal,directionalLights[0].direction));vec3 nw=inverseTransformDirection(normal,viewMatrix);outgoingLight=mix(outgoingLight,langitR(reflect(normalize(vDu-cameraPosition),nw),ambientLightColor*.3183+uTepi*.25),kilap*(.05+.70*f));}
      #endif` : ''}
      ${o.tepi ? `{float r=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.2);outgoingLight+=uTepi*r*${o.tepi.toFixed(2)}*uTepiKuat*(.25+diffuseColor.rgb);}` : ''}
      ${o.fa || ''}
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => JSON.stringify([o.derau, o.ukur, o.tepi, o.angin, o.tembus, o.salju, o.nama || '', o.a2c, o.kartu, o.relief]);
  return m;
}
// serat kulit kayu (dua arah tegak dicampur) dan permukaan batu atau tanah gembur
export const RINCIKAYU = `if(vG<.02&&uRinci>.5){vec3 an=abs(nD);float hd=1.-smoothstep(14.,40.,length(vDu-cameraPosition)),k=smoothstep(.3,.7,an.x/(an.x+an.z+1e-4)),b=mix(texture2D(uDerau,vDu.xy*vec2(1.5,.24)).g,texture2D(uDerau,vDu.zy*vec2(1.5,.24)).g,k),c=mix(texture2D(uDerau,vDu.xy*vec2(4.6,1.1)).b,texture2D(uDerau,vDu.zy*vec2(4.6,1.1)).b,k);diffuseColor.rgb*=mix(1.,.62+.62*b+.26*(c-.5),.35+.65*hd);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.24,.06),smoothstep(.55,.9,nD.y+(b-.5)*.8)*.45);tgR=((b-.5)*.045+(c-.5)*.014)*hd;}`;
export const RINCIBATU = k => `if(uRinci>.5){vec3 an=abs(nD);float hd=1.-smoothstep(12.,36.,length(vDu-cameraPosition));vec2 q=an.y>.6?vDu.xz:an.x>an.z?vDu.zy:vDu.xy;float a=texture2D(uDerau,q*.62).r,b=texture2D(uDerau,q*2.3).g,c=texture2D(uDerau,q*6.1).b;diffuseColor.rgb*=1.+((a-.5)*.34+(b-.5)*.24*hd+(c-.5)*.16*hd);tgR=((a-.5)*.05+(b-.5)*.026+(c-.5)*.008)*hd*${k};kilap=max(kilap,uBasah*.6*smoothstep(.4,.8,nD.y));}`;
// benda yang menutupi pemain memudar dengan pola titik
export const TEMBUSP = `if(uTmbP>.5){vec3 kp=uPemain+vec3(0.,.9,0.)-cameraPosition;float kt=clamp(dot(vDu-cameraPosition,kp)/dot(kp,kp),0.,1.),kd=length(vDu-cameraPosition-kp*kt),kr=mix(1.7,.8,kt/.86);if(kt<.86&&kd<kr&&vDu.y>uPemain.y+.25&&fract(dot(gl_FragCoord.xy,vec2(.7548,.5698)))<.92*smoothstep(kr,kr*.55,kd))discard;}`;
// bahan bangunan dan perabot: warna titik, jendela menyala saat malam (aG > .5)
// di luar rumah (uTmbP > 0): noda aliran air, tanah di kaki dinding, serat halus; kaca memantulkan langit dan awan
const RINCI = `if(uRinci>.5){vec3 an=abs(nD);float dk=length(vDu-cameraPosition),hd=1.-smoothstep(9.,30.,dk);vec2 q=an.y>.6?vDu.xz:an.x>an.z?vDu.zy:vDu.xy;float s1=texture2D(uDerau,q*1.55).g,s2=texture2D(uDerau,q*5.3).b;
 float cm=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));diffuseColor.rgb*=1.+((s1-.5)*.16+(s2-.5)*.20*hd);tgR=((s1-.5)*.010+(s2-.5)*.0045)*hd;kilap=.10+.10*smoothstep(.45,.7,s1);
 if(uTmbP>0.){float al=texture2D(uDerau,vec2(q.x*.93,q.y*.075)).r,te=1.-smoothstep(.35,.7,an.y);diffuseColor.rgb*=1.-smoothstep(.52,.78,al)*.17*te;float da=vDu.y-texture2D(uTinggi,(vDu.xz+353.)/706.).r;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.56,.44)+vec3(.012,.013,.004),smoothstep(.62,.04,da+(s1-.5)*.5)*step(-.6,da)*.72*te);kilap=mix(kilap,.75,uBasah*smoothstep(.3,.9,nD.y));}
 if(vG>.5&&diffuseColor.b>diffuseColor.r){kilap=0.;vec3 pj=normalize(vDu-cameraPosition);vec2 kt=fract(sin(floor(q*vec2(1.6,1.6))*vec2(127.1,311.7))*43758.5)-.5;vec3 nk=normalize(nD+vec3(kt.x,kt.y,kt.x)*.05),rk=reflect(pj,nk);float f=.30+.62*pow(1.-abs(dot(pj,nD)),3.);kacaR=vec4(langitR(rk,uKabA),f);diffuseColor.rgb*=.42;}}`;
export const bahanUmum = bahan({ nama: 'umum', derau: .26, ukur: .42, salju: 1, tepi: .16, relief: 1, fp: 'uniform float uTmbP;uniform vec3 uPemain;uniform sampler2D uTinggi;vec4 kacaR=vec4(0.);\n#define uKabA uTepi\n', fw: TEMBUSP + RINCI, fa: `outgoingLight=mix(outgoingLight,kacaR.rgb*(ambientLightColor*.3183+.12),kacaR.a);outgoingLight=mix(outgoingLight,vec3(1.75,1.02,.42)*(.75+.25*texture2D(uDerau,vDu.xy*.3).r),step(.5,vG)*uMalam);` });
export const bahanKain = bahan({ nama: 'kain', derau: .12, angin: 'kain', tembus: 1, sisi: THREE.DoubleSide });

// ---------- perakit bentuk: kumpulkan bagian berwarna jadi satu geometri
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = V(), _n = V(), _c = new THREE.Color(), _nm = new THREE.Matrix3();
// potong geometri besar jadi petak supaya yang di luar pandangan tidak digambar
export function petakkan(g, s) { const P = g.attributes.position.array, I = g.index.array, K = new Map(); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, k = Math.floor(P[a] / s) + ',' + Math.floor(P[a + 2] / s); let q = K.get(k); if (!q) K.set(k, q = []); q.push(I[i], I[i + 1], I[i + 2]); } return [...K.values()].map(L => { const m = new Map(), ix = L.map(v => { let q = m.get(v); if (q === undefined) m.set(v, q = m.size); return q; }), h = new THREE.BufferGeometry(); for (const n in g.attributes) { const a = g.attributes[n], u = a.itemSize, A = a.data?.array || a.array, S = a.data?.stride || u, O = a.offset || 0, w = n === 'normal' || n === 'color' ? 4 : u, z = new A.constructor(m.size * w); for (const [v, q] of m) for (let c = 0; c < u; c++) z[q * w + c] = A[v * S + O + c]; if (w !== u) { h.setAttribute(n, new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(z, 4), 3, 0, true)); continue; } h.setAttribute(n, new THREE.BufferAttribute(z, u, a.normalized)); } h.setIndex(ix); h.computeBoundingSphere(); return h; }); }
export class Rakit {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.i = []; this.M = new THREE.Matrix4(); this.tumpuk = []; }
  masuk(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { this.tumpuk.push(this.M.clone()); this.M.multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? V(s, s, s) : V(...s))); return this; }
  keluar() { this.M = this.tumpuk.pop(); return this; }
  // tambah geometri; warna bisa fungsi (x,y,z,nx,ny,nz) => hex/Color; gelap: bayang kaki 0..1
  geo(G, warna, o = {}) {
    const P = G.attributes.position, N = G.attributes.normal, b = this.p.length / 3, f = typeof warna === 'function', w0 = f ? null : (warna.isColor ? warna : W(warna));
    _m.copy(this.M); if (o.m) _m.multiply(o.m); _nm.getNormalMatrix(_m); G.computeBoundingBox(); const y0 = G.boundingBox.min.y, y1 = G.boundingBox.max.y, gl = o.gelap ?? .16;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); _n.fromBufferAttribute(N, i); const w = f ? _c.set(warna(_v.x, _v.y, _v.z, _n.x, _n.y, _n.z)) : _c.copy(w0), a = 1 - gl * (1 - halus(0, 1, (_v.y - y0) / (y1 - y0 || 1))); w.multiplyScalar(a * (o.k ?? 1));
      _v.applyMatrix4(_m); _n.applyMatrix3(_nm).normalize(); this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z); this.c.push(w.r, w.g, w.b); this.g.push(o.g ?? 0);
    }
    const balik = _m.determinant() < 0; if (G.index) { const I = G.index.array; for (let i = 0; i < I.length; i += 3) balik ? this.i.push(b + I[i], b + I[i + 2], b + I[i + 1]) : this.i.push(b + I[i], b + I[i + 1], b + I[i + 2]); } else for (let i = 0; i < P.count; i += 3) balik ? this.i.push(b + i, b + i + 2, b + i + 1) : this.i.push(b + i, b + i + 1, b + i + 2);
    return this;
  }
  mat(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { return new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz)); }
  // balok bertepi tumpul; pusat di x,z dan alas di y
  balok(x, y, z, w, h, d, warna, o = {}) { return this.geo(kotak(w, h, d, o.t ?? Math.min(.05, w * .22, h * .22, d * .22)), warna, { ...o, m: this.mat(x, y + h / 2, z, o.rx, o.ry, o.rz) }); }
  silinder(x, y, z, r0, r1, h, warna, o = {}) { return this.geo(new THREE.CylinderGeometry(r1, r0, h, o.s || 12, o.sh || 1, !!o.buka), warna, { ...o, m: this.mat(x, y + h / 2, z, o.rx, o.ry, o.rz) }); }
  bola(x, y, z, r, warna, o = {}) { return this.geo(new THREE.SphereGeometry(r, o.s || 14, o.t || 10), warna, { ...o, m: this.mat(x, y, z, o.rx, o.ry, o.rz, o.sx || 1, o.sy || 1, o.sz || 1) }); }
  bubut(x, y, z, prof, warna, o = {}) { return this.geo(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), o.s || 16), warna, { ...o, m: this.mat(x, y, z, o.rx, o.ry, o.rz) }); }
  pipa(titik, r, warna, o = {}) { const c = new THREE.CatmullRomCurve3(titik.map(p => V(...p))), g = new THREE.TubeGeometry(c, o.n || 10, 1, o.s || 7, !!o.tutup), P = g.attributes.position, k = (o.s || 7) + 1, m = (o.n || 10); for (let i = 0; i <= m; i++) { const ct = c.getPointAt(Math.min(1, i / m)), rr = typeof r === 'function' ? r(i / m) : r; for (let j = 0; j < k; j++) { const q = i * k + j; _v.fromBufferAttribute(P, q).sub(ct).multiplyScalar(rr).add(ct); P.setXYZ(q, _v.x, _v.y, _v.z); } } return this.geo(g, warna, o); }
  papan(a, b, w, t, warna, o = {}) { const A = V(...a), B = V(...b), L = A.distanceTo(B), d = B.clone().sub(A).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d); if (o.putar) q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), o.putar)); return this.geo(kotak(w, L, t, o.t ?? Math.min(.04, w * .2, t * .2)), warna, { gelap: 0, ...o, m: new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, V(1, 1, 1)) }); }
  jadi() {
    const g = new THREE.BufferGeometry(), n = this.p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    const N = new Int8Array(n * 4), H = new Uint16Array(n * 4);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { N[i * 4 + k] = Math.round(this.n[i * 3 + k] * 127); H[i * 4 + k] = Math.round(jepit(this.c[i * 3 + k]) * 65535); } N[i * 4 + 3] = Math.round(jepit(this.g[i]) * 127); }
    const ib = new THREE.InterleavedBuffer(N, 4), ih = new THREE.InterleavedBuffer(H, 4);
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 0, true)); g.setAttribute('aG', new THREE.InterleavedBufferAttribute(ib, 1, 3, true)); g.setAttribute('color', new THREE.InterleavedBufferAttribute(ih, 3, 0, true));
    g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
// balok 24 titik, tepi miring dengan normal yang mengalir
const KTK = new Map();
export function kotak(w, h, d, t = .04) {
  const key = [w, h, d, t].map(v => v.toFixed(3)).join(); if (KTK.has(key)) return KTK.get(key);
  const P = [], N = [], I = [], a = [w / 2, h / 2, d / 2], id = {}; let n = 0;
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) for (const u of [-1, 1]) for (const v of [-1, 1]) { const b = (ax + 1) % 3, c = (ax + 2) % 3, p = [0, 0, 0], q = [0, 0, 0]; p[ax] = s * a[ax]; p[b] = u * (a[b] - t); p[c] = v * (a[c] - t); q[ax] = s; const sg = [0, 0, 0]; sg[ax] = s; sg[b] = u; sg[c] = v; id[ax + ',' + sg.join()] = n++; P.push(...p); N.push(...q); }
  const at = (ax, sx, sy, sz) => id[ax + ',' + [sx, sy, sz].join()], tri = (A, B, C) => { const p = i => V(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), x = p(A), y = p(B), z = p(C), nn = y.clone().sub(x).cross(z.clone().sub(x)), m = x.add(y).add(z); nn.dot(m) > 0 ? I.push(A, B, C) : I.push(A, C, B); };
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const g = (u, v) => { const q = [0, 0, 0]; q[ax] = s; q[(ax + 1) % 3] = u; q[(ax + 2) % 3] = v; return at(ax, ...q); }; tri(g(-1, -1), g(1, -1), g(1, 1)); tri(g(-1, -1), g(1, 1), g(-1, 1)); }
  for (let ax = 0; ax < 3; ax++) { const b = (ax + 1) % 3, c = (ax + 2) % 3; for (const u of [-1, 1]) for (const v of [-1, 1]) { const g = (k, s) => { const q = [0, 0, 0]; q[ax] = s; q[b] = u; q[c] = v; return at(k, ...q); }; tri(g(b, -1), g(b, 1), g(c, 1)); tri(g(b, -1), g(c, 1), g(c, -1)); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(at(0, x, y, z), at(1, x, y, z), at(2, x, y, z));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); KTK.set(key, g); return g;
}
// lembaran dari kisi titik (untuk atap melengkung, kain, daun); f(u,v) => [x,y,z]
export function lembar(f, nu, nv, dua = 0) {
  const P = [], I = [], g = new THREE.BufferGeometry(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, c, b, b, c, d); if (dua) I.push(a, b, c, b, d, c); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export const ico = (r, d = 1) => { const g = new THREE.IcosahedronGeometry(r, d), P = g.attributes.position, m = new Map(), Q = [], I = []; for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(4)).join(); if (!m.has(k)) { m.set(k, Q.length / 3); Q.push(P.getX(i), P.getY(i), P.getZ(i)); } I.push(m.get(k)); } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); h.setIndex(I); h.computeVertexNormals(); return h; };
const G0 = new Float32Array(512).map((_, i) => hash(i, 3.3));
export const derau3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, s = t => t * t * (3 - 2 * t), u = s(f), v = s(g), w = s(h), q = (a, b, c) => hash(a * 1.7 + c * 9.1, b * 2.3 + c * 3.7); const l = (a, b, t) => a + (b - a) * t; return l(l(l(q(i, j, k), q(i + 1, j, k), u), l(q(i, j + 1, k), q(i + 1, j + 1, k), u), v), l(l(q(i, j, k + 1), q(i + 1, j, k + 1), u), l(q(i, j + 1, k + 1), q(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; };
export function gembung(g, k, f, seed = 0) { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = derau3(x * f + seed, y * f + seed * 1.3, z * f - seed) * k; P.setXYZ(i, x + N.getX(i) * d, y + N.getY(i) * d, z + N.getZ(i) * d); } g.computeVertexNormals(); return g; }
export const gambar2d = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };

// berkas biner: versi padat bila peramban sanggup membukanya, versi biasa sebagai cadangan
export async function ambilBin(n) {
  const B = globalThis.BERKAS?.[n]; if (B?.[0] && globalThis.DecompressionStream) try { const r = await fetch('aset/' + B[0]); if (r.ok) return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } catch { /* pakai cadangan */ }
  const r = await fetch('aset/' + n + (B?.[1] ? '?h=' + B[1] : '')); if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer();
}
