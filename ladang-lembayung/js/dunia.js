// Tanah, air, langit, rumput, cahaya, dan musim.
import { THREE, V, W, U, LUAS, jepit, campur, halus, redam, bahan, GLKABUT, GLANGIN, GLDERAU, GLRELIEF, hash, acak, PI, TAU, ambilBin } from './inti.js';
export const R = LUAS / 2, SEL = 2, NG = 353; export let TG, P1, P2, DENAH, JALUR, TANAMAN; const NP = 704;
export const LAUT = 0; let DN;
export async function muatPulau() {
  const [a, t, d, j] = await Promise.all(['pulau.bin', 'tanaman.bin'].map(f => ambilBin(f)).concat(['denah.json', 'jalur.json'].map(f => ambilBin(f).then(b => JSON.parse(new TextDecoder().decode(b))))));
  const h = new Uint16Array(a, 0, NG * NG); TG = new Float32Array(NG * NG); for (let i = 0; i < TG.length; i++) TG[i] = h[i] / 400 - 20;
  P1 = new Uint8Array(a, NG * NG * 2, NP * NP * 4); P2 = new Uint8Array(a, NG * NG * 2 + NP * NP * 4, NP * NP * 4); TANAMAN = new Float32Array(t); DENAH = d; JALUR = j; DN = d.danau; JALUR.S = j.sungai;
}
// tinggi tanah persis seperti segitiga yang digambar
export function tinggi(x, z) { const u = jepit((x + R) / SEL, 0, NG - 1.001), v = jepit((z + R) / SEL, 0, NG - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * NG + i, a = TG[k], b = TG[k + 1], c = TG[k + NG], d = TG[k + NG + 1]; return f + g < 1 ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g); }
export function lereng(x, z, o = V()) { const e = 1; o.set(tinggi(x - e, z) - tinggi(x + e, z), 2 * e, tinggi(x, z - e) - tinggi(x, z + e)); return o.normalize(); }
const petaAt = (P, x, z, k) => { const i = jepit(Math.round(x + R), 0, NP - 1), j = jepit(Math.round(z + R), 0, NP - 1); return P[(j * NP + i) * 4 + k] / 255; };
export const jalanDi = (x, z) => petaAt(P1, x, z, 0), pasirDi = (x, z) => petaAt(P1, x, z, 1), batuDi = (x, z) => petaAt(P1, x, z, 2), pavingDi = (x, z) => petaAt(P1, x, z, 3), rumputDi = (x, z) => petaAt(P2, x, z, 3);
// muka air di titik ini: {y, jenis} atau null
export function airDi(x, z) {
  const h = tinggi(x, z); if (DN) { const d = Math.hypot((x - DN.x) / DN.rx, (z - DN.z) / DN.rz); if (d < 1.25 && h < DN.y - .02) return { y: DN.y, jenis: 'danau' }; }
  if (z > -124 && z < 252) { let b = 1e9, q = null; const S = JALUR.S; for (let i = 0; i < S.length; i++) { const e = (S[i][0] - x) ** 2 + (S[i][1] - z) ** 2; if (e < b) { b = e; q = S[i]; } } if (b < (q[3] * 1.5 + 2) ** 2 && h < q[2] - .02) return { y: q[2], jenis: z > 225 ? 'laut' : 'sungai' }; }
  return h < LAUT - .02 ? { y: LAUT, jenis: 'laut' } : null;
}
// ---------- musim dan jam
export const MUSIM = ['Semi', 'Panas', 'Gugur', 'Salju'];
const PM = [ // rumput terang, rumput gelap, rumput pucuk, tepi daun ek, birch, lembayung, maple, semak, bunga
  { r: ['#93b353', '#6c9748', '#c4cc72'], ek: '#739a48', birch: '#a7bd58', lem: '#f2a5b8', maple: '#8fae52', semak: '#7fa150', pinus: '#4a7f5c', bunga: ['#ffffff', '#ffd84d', '#ff8fb8', '#b48cff'] },
  { r: ['#7ea648', '#54883f', '#b3bf5a'], ek: '#568642', birch: '#86a84a', lem: '#e58ca6', maple: '#68954a', semak: '#648f45', pinus: '#3b7253', bunga: ['#ffd23d', '#ff7a3d', '#ffffff', '#ff5b7f'] },
  { r: ['#c2a254', '#a08548', '#dcc078'], ek: '#cf8b41', birch: '#e2bd55', lem: '#b84f5e', maple: '#cf5f3a', semak: '#bd8a48', pinus: '#4f7857', bunga: ['#ff9d3d', '#e85d75', '#ffe9b8', '#a35bd1'] },
  { r: ['#c9d2cf', '#aebcbb', '#e6ecee'], ek: '#8d7f6f', birch: '#b9b3a6', lem: '#a583a5', maple: '#93705c', semak: '#8ea08e', pinus: '#3c7a5c', bunga: ['#cfe3ff', '#ffffff', '#e7d3ff', '#ffffff'] }];
export const palet = { ek: W('#fff'), birch: W('#fff'), lem: W('#fff'), maple: W('#fff'), semak: W('#fff'), pinus: W('#fff'), bunga: [0, 1, 2, 3].map(() => W('#fff')), daun: { value: 1 } };
export let musim = 0; export function aturMusim(m) {
  musim = m; const p = PM[m]; U.uR1.value.set(p.r[0]); U.uR2.value.set(p.r[1]); U.uR3.value.set(p.r[2]); for (const k of ['ek', 'birch', 'lem', 'maple', 'semak', 'pinus']) palet[k].set(p[k]); p.bunga.forEach((b, i) => palet.bunga[i].set(b)); palet.daun.value = m === 3 ? .0 : 1; U.uSalju.value = m === 3 ? 1 : 0; U.uBunga.value = [1, .8, .55, .0][m];
}
// jam, langit atas, langit bawah, warna matahari, kuat, cahaya langit, cahaya tanah, kuat sekitar, kabut dekat matahari
const JAM = [
  [0, '#101b46', '#2f4180', '#a3b8ff', 1.05, '#7587d6', '#3a4170', 1.45, '#46589a'],
  [4.6, '#1e2a5c', '#535793', '#aab9ff', .95, '#7d89d2', '#44446e', 1.4, '#7469a4'],
  [5.7, '#4a6fb8', '#f3b79a', '#ffb27a', 1.5, '#a99fd6', '#7a6a72', 1.35, '#ffc79c'],
  [7.2, '#4f93dc', '#cfe4ee', '#ffe0ae', 3.0, '#b4c8ee', '#8f8a68', 1.55, '#ffe9c4'],
  [11, '#3f8ee6', '#bfe0f4', '#fff3dc', 3.7, '#b9d2f6', '#97955f', 1.6, '#fff4da'],
  [15, '#448fe0', '#cbe2ee', '#ffeccb', 3.5, '#b8cdf2', '#98905f', 1.58, '#ffecc8'],
  [16.6, '#5688d2', '#ffe2ba', '#ffd3a0', 3.2, '#b9bbe4', '#9a8468', 1.62, '#ffd7a0'],
  [18.0, '#5a62b4', '#ffb091', '#ffb48e', 2.2, '#aca0dc', '#8a7280', 1.62, '#ffa77c'],
  [19.0, '#3c4090', '#c07cb0', '#cf9fd6', .9, '#7a6cc0', '#4a3f68', 1.15, '#c06fa0'],
  [20.4, '#172354', '#3b4a8c', '#a3b8ff', 1.05, '#7587d6', '#3e4173', 1.45, '#505c9c'],
  [24, '#101b46', '#2f4180', '#a3b8ff', 1.05, '#7587d6', '#3a4170', 1.45, '#46589a']].map(j => j.map(v => typeof v === 'string' ? W(v) : v));
export const suasana = { atas: W('#fff'), bawah: W('#fff'), mat: W('#fff'), kuat: 1, langit: W('#fff'), tanah: W('#fff'), sek: 1, kab: W('#fff'), siang: 1 };
U.uLangit.value = suasana.atas; export let mata, sek, sc; const arahM = V();
// cuaca 0..1 : mendung, hujan, kabut
export const cuaca = { mendung: 0, hujan: 0, salju: 0, kilat: 0 }; const _a = W('#fff'), ABU = W('#9fb0bf'), ABUG = W('#7f8fa0');
export function aturJam(j) {
  let i = 0; while (JAM[i + 1][0] < j) i++; const A = JAM[i], B = JAM[i + 1], t = halus(0, 1, (j - A[0]) / (B[0] - A[0])), S = suasana, q = (o, k) => o.copy(A[k]).lerp(B[k], t);
  q(S.atas, 1); q(S.bawah, 2); q(S.mat, 3); S.kuat = campur(A[4], B[4], t); q(S.langit, 5); q(S.tanah, 6); S.sek = campur(A[7], B[7], t); q(S.kab, 8); const m = cuaca.mendung;
  if (m > 0) { const g = .35 + .65 * halus(4.8, 7.5, j) * (1 - halus(17, 20, j)); _a.copy(ABU).multiplyScalar(g); S.atas.lerp(_a, m * .8); S.bawah.lerp(_a.copy(ABU).multiplyScalar(g * 1.12), m * .8); S.kab.lerp(S.bawah, m); S.kuat *= 1 - m * .72; S.mat.lerp(_a.set('#dfe6f2'), m * .6); S.sek *= 1 + m * .12; S.langit.lerp(ABU, m * .5); }
  if (musim === 3) { S.langit.lerp(_a.set('#cfdcff'), .3); S.tanah.lerp(_a.set('#aab4cc'), .5); S.kuat *= .86; S.sek *= .92; }
  if (cuaca.kilat > 0) S.sek += cuaca.kilat * 3;
  const siang = j > 5.2 && j < 18.9; S.siang = halus(5, 6.6, j) * (1 - halus(18, 19.4, j)); let u = siang ? (j - 5.2) / 13.7 : ((j < 5.2 ? j + 24 : j) - 18.9) / 10.3; const el = Math.sin(u * PI), az = campur(1.25, -1.25, u); // timur ke barat, miring dari selatan
  arahM.set(Math.sin(az) * 1, Math.max(.30, el * 1.12), .62 * Math.cos(az) + .28).normalize(); U.uMatahari.value.copy(arahM);
  mata.color.copy(S.mat); mata.intensity = S.kuat; sek.color.copy(S.langit); sek.groundColor.copy(S.tanah); sek.intensity = S.sek * 1.12; U.uKabutA.value.copy(S.bawah).lerp(S.atas, .16); U.uKabutB.value.copy(S.kab); U.uKabut.value = campur(.00145, .0046, m * .7 + cuaca.hujan * .3); U.uMalam.value = 1 - halus(5.4, 6.4, j) * (1 - halus(17.6, 18.8, j)); U.uTepi.value.copy(S.kab).multiplyScalar(.9 + .5 * S.kuat); U.uTepiKuat.value = .9;
}
// ---------- cahaya
export function buatCahaya(scene, mutu) {
  sc = scene; sek = new THREE.HemisphereLight('#fff', '#888', 1); mata = new THREE.DirectionalLight('#fff', 3); mata.castShadow = true; scene.add(sek, mata, mata.target); aturBayang(mutu); scene.fog = new THREE.Fog('#ffffff', 1, 2);
}
export function aturBayang(b) { mata.castShadow = b > 0; const n = b || 512; mata.shadow.map?.dispose(); mata.shadow.map = null; mata.shadow.mapSize.set(n, n); const r = n > 1500 ? 46 : 36; Object.assign(mata.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 220 }); mata.shadow.camera.updateProjectionMatrix(); mata.shadow.normalBias = .07; mata.shadow.radius = 1.7; mata.shadow.bias = -.0006; mata.userData.r = r; }
const _f = V(), _x = V(), _y = V(), _z = V();
export function ikutiCahaya(p, maju) { const r = mata.userData.r, n = mata.shadow.mapSize.x, s = 2 * r / n; _f.copy(p).addScaledVector(maju, r * .5); _z.copy(arahM); _x.set(0, 1, 0).cross(_z).normalize(); _y.copy(_z).cross(_x); const a = Math.round(_f.dot(_x) / s) * s, b = Math.round(_f.dot(_y) / s) * s, c = _f.dot(_z); _f.set(0, 0, 0).addScaledVector(_x, a).addScaledVector(_y, b).addScaledVector(_z, c); mata.target.position.copy(_f); mata.position.copy(_f).addScaledVector(arahM, 110); mata.target.updateMatrixWorld(); }
// ---------- tanah
const GLRUMPUT = `uniform vec3 uR1,uR2,uR3;
vec3 warnaRumput(vec2 p){float a=texture2D(uDerau,p*.0055).r,b=texture2D(uDerau,p*.031+.3).g,c=texture2D(uDerau,p*.21).b;float k=smoothstep(.30,.70,a*.65+b*.35);vec3 w=mix(uR2,uR1,k);w=mix(w,uR3,smoothstep(.56,.86,b*.6+c*.4)*.42);return w*(.93+.14*c);}`;
export const teksturData = {};
export function buatTanah(scene, derau) {
  derau.wrapS = derau.wrapT = THREE.RepeatWrapping; derau.anisotropy = 4; derau.generateMipmaps = true; derau.minFilter = THREE.LinearMipmapLinearFilter; U.uDerau.value = derau;
  const hf = new Uint16Array(NG * NG); for (let i = 0; i < hf.length; i++) hf[i] = THREE.DataUtils.toHalfFloat(TG[i]); const th = new THREE.DataTexture(hf, NG, NG, THREE.RedFormat, THREE.HalfFloatType); th.minFilter = th.magFilter = THREE.LinearFilter; th.needsUpdate = true; U.uTinggi.value = th;
  const tp = P => { const t = new THREE.DataTexture(P, NP, NP, THREE.RGBAFormat); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }; U.uPeta1.value = tp(P1); U.uPeta2.value = tp(P2);
  const ld = DENAH.ladang; const m = bahan({ nama: 'tanah', warna: 0, relief: 1, u: { uPT1: U.uPeta1, uPT2: U.uPeta2, uLd: { value: new THREE.Vector4(ld.x0, ld.z0, ld.nx * ld.s, ld.nz * ld.s) } }, fp: `uniform sampler2D uPT1,uPT2;uniform vec4 uLd;uniform float uT;` + GLRUMPUT + `
   vec2 sel2(vec2 p,out float id){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=i+g;vec2 h=fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5);float d=length(g+.5+(h-.5)*.62-f);if(d<a){b=a;a=d;id=h.x;}else if(d<b)b=d;}return vec2(a,b);}`,
    fw: `{vec2 p=vDu.xz;vec2 q=(p+352.5)/704.;vec4 a=texture2D(uPT1,q),b=texture2D(uPT2,q);float n1=texture2D(uDerau,p*.11).r,n2=texture2D(uDerau,p*.47).g,n3=texture2D(uDerau,p*1.7).b;
     vec3 r=warnaRumput(p);r=mix(r,r*vec3(.80,.74,.62),b.g*smoothstep(.25,.7,n1)*.8);r*=mix(.80,1.,b.a);
     float dk=length(vDu-cameraPosition),hd=uRinci>.5?1.-smoothstep(16.,55.,dk):0.,n4=texture2D(uDerau,mat2(.80,.60,-.60,.80)*p*1.13).g*.5+texture2D(uDerau,mat2(.39,-.92,.92,.39)*p*1.71+.37).b*.5,tR=0.,tT=0.,tP=0.,tB=0.,tV=0.,kT=0.,kP=0.,kV=0.;if(uRinci>.5){float hl=texture2D(uDerau,p*vec2(1.05,.92)+n1*.2).b;r*=1.+(n4-.5)*.40*hd+(hl-.5)*.34*(1.-smoothstep(60.,160.,dk));r=mix(r,r*vec3(1.22,1.08,.70),smoothstep(.62,.86,n1*.6+hl*.4)*.35);tR=(n4-.5)*.018*hd;}
     float jl=smoothstep(.40,.60,a.r+(n2-.5)*.34),ps=smoothstep(.36,.64,a.g+(n2-.5)*.30),bt=smoothstep(.38,.60,a.b+(n1-.5)*.30+(n2-.5)*.2),pv=smoothstep(.42,.58,a.a+(n2-.5)*.22);
     vec3 tn=mix(vec3(.50,.325,.185),vec3(.64,.45,.27),n1);tn*=.88+.24*n3;tn=mix(tn,tn*1.28,smoothstep(.70,.78,n2)*.6);
     vec3 pr=mix(vec3(.86,.70,.44),vec3(.95,.82,.56),n1)*(.94+.1*sin((p.y+n1*3.)*5.+n2*4.));
     float st=texture2D(uDerau,vec2(vDu.y*.09+n1*.05,dot(p,vec2(.012,.01)))).g;vec3 ba=mix(vec3(.36,.335,.37),vec3(.60,.55,.52),smoothstep(.25,.75,st*.6+texture2D(uDerau,vec2(dot(p,vec2(.7,.7)),vDu.y)*.13).r*.4));ba=mix(ba,ba*vec3(.86,1.0,.80),smoothstep(.55,.8,n2)*smoothstep(.3,.9,nD.y));
     if(uRinci>.5){
      if(jl>.05&&hd>.02){float id;vec2 s=sel2(p*4.6,id);float ku=s.x+(n4-.5)*.08,kk=step(.80,id)*(1.-smoothstep(.13,.19,ku)),kb=step(.80,id)*sqrt(max(0.,1.-ku*ku*28.));tn=mix(tn,mix(vec3(.36,.29,.22),vec3(.62,.52,.40),fract(id*37.)),kk*hd*.9);tT=(kb*.022+(n3-.5)*.0055)*hd;tn*=1.+(n4-.5)*.22*hd;kT=.04;}
      if(ps>.05){float bk=texture2D(uDerau,p*.035).r,ri=sin(p.x*2.1+p.y*7.6+bk*17.+n2*2.2),h2=smoothstep(26.,5.,dk);tP=(ri*.020+(n4-.5)*.022)*max(h2,.3*hd);pr*=1.+ri*.055*hd+(n4-.5)*.20*hd;pr=mix(pr,vec3(.97,.93,.84),step(.80,n4)*step(.62,n3)*.55*h2);
       float bsh=smoothstep(.36,.06,vDu.y+(bk-.5)*.30+(n1-.5)*.10);pr=mix(pr,pr*vec3(.66,.62,.60),bsh);kP=bsh*.85;tP*=1.-bsh*.8;}
      tB=((st-.5)*.16+(n4-.5)*.05)*hd;ba*=1.+(n4-.5)*.25*hd;}
     r=mix(r,pr,ps);r=mix(r,tn,jl);r=mix(r,ba,bt);
     if(pv>.01){float id;vec2 s=sel2(p*1.15,id);float cl=smoothstep(.03,.16,s.y-s.x);vec3 k=mix(vec3(.60,.52,.47),vec3(.78,.70,.60),id)*(.90+.2*n2);k=mix(vec3(.40,.37,.27),k,cl);if(uRinci>.5){tV=(smoothstep(.02,.22,s.y-s.x)*.030+(n4-.5)*.010)*hd;k*=1.+(n4-.5)*.22*hd;kV=cl*.16;}r=mix(r,k,pv);}
     vec2 lu=(p-uLd.xy)/uLd.zw;vec2 ld=min(lu,1.-lu)*uLd.zw;float la=smoothstep(-.35,.25,min(ld.x,ld.y)+(n2-.5)*.6);r=mix(r,mix(vec3(.47,.325,.19),vec3(.57,.41,.245),n1)*(.90+.2*n3),la*.92);
     r*=1.-b.r*.46;float bs=smoothstep(.9,.05,vDu.y)*step(vDu.y,2.);r*=1.-.32*bs*(1.-bt);diffuseColor.rgb=r;
     float kj=smoothstep(.34,.60,nD.y+(n2-.5)*.45)*uSalju*(1.-.82*jl*smoothstep(.2,.7,n1))*(1.-.75*la)*smoothstep(-.1,1.1,vDu.y+n2*.8)*(1.-b.r*.28);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.885,.97)*(.95+.08*n3),kj);
     tgR=mix(mix(mix(mix(tR,tP,ps),tT,jl),tB,bt),tV,pv)*(1.-kj);kilap=mix(mix(mix(mix(0.,kP,ps),kT,jl),.10,bt),kV,pv);kilap=max(kilap,uBasah*max(max(jl,pv),la)*.55*smoothstep(.35,.7,n1))*(1.-kj);}` });
  const PT = 32, nk = (NG - 1) / PT, gr = new THREE.Group(); gr.name = 'tanah'; const nor = (i, j) => { const a = TG[j * NG + Math.max(0, i - 1)], b = TG[j * NG + Math.min(NG - 1, i + 1)], c = TG[Math.max(0, j - 1) * NG + i], d = TG[Math.min(NG - 1, j + 1) * NG + i]; return V(a - b, 4, c - d).normalize(); };
  const petak = (ci, cj, lk) => { const n = PT / lk, P = [], N = [], I = [], w = n + 1; const tk = (i, j, tr) => { const gi = Math.min(NG - 1, ci * PT + i * lk), gj = Math.min(NG - 1, cj * PT + j * lk), q = nor(gi, gj); P.push(gi * SEL - R, TG[gj * NG + gi] - tr, gj * SEL - R); N.push(q.x, q.y, q.z); };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) tk(i, j, 0); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; I.push(a, c, b, b, c, d); }
    // rok di tepi supaya sambungan antar tingkat tidak bolong
    const rk = (F, balik) => { const s = P.length / 3; for (let i = 0; i <= n; i++) { const [x, y] = F(i); tk(x, y, 1.2 * lk); } for (let i = 0; i < n; i++) { const [x, y] = F(i), [x2, y2] = F(i + 1), a = y * w + x, b = y2 * w + x2, c = s + i, d = c + 1; balik ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); } }; rk(i => [i, 0], 1); rk(i => [i, n], 0); rk(i => [0, i], 0); rk(i => [n, i], 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aG', new THREE.Uint8BufferAttribute(new Uint8Array(P.length / 3), 1)); g.setIndex(I); g.computeBoundingSphere(); return g; };
  const daf = []; for (let cj = 0; cj < nk; cj++) for (let ci = 0; ci < nk; ci++) { let mx = -99; for (let j = 0; j <= PT; j += 4) for (let i = 0; i <= PT; i += 4) mx = Math.max(mx, TG[Math.min(NG - 1, cj * PT + j) * NG + Math.min(NG - 1, ci * PT + i)]); const a = new THREE.Mesh(petak(ci, cj, 1), m), b = new THREE.Mesh(petak(ci, cj, 4), m); a.receiveShadow = true; a.castShadow = mx > 14; b.receiveShadow = false; b.visible = false; a.matrixAutoUpdate = b.matrixAutoUpdate = false; gr.add(a, b); daf.push({ a, b, x: (ci + .5) * PT * SEL - R, z: (cj + .5) * PT * SEL - R }); }
  scene.add(gr); return { g: gr, m, segar(p, jauh = 130) { for (const d of daf) { const q = Math.hypot(d.x - p.x, d.z - p.z) < jauh; d.a.visible = q; d.b.visible = !q; } } };
}
// ---------- air: laut, danau, sungai
const CERMIN = { uCm: { value: null }, uCmM: { value: new THREE.Matrix4() }, uCmY: { value: new THREE.Vector2(0, 0) } };
// pantulan di laut dan danau: adegan digambar sekali lagi dari bawah muka air, hanya saat air datar benar-benar terlihat
export class Cermin {
  constructor(air, sembunyi) { this.air = air; this.sem = sembunyi; this.cam = new THREE.PerspectiveCamera(); this.n = 0; this.k = 0; }
  ukur(w) { if (this.rt?.width === w) return; this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(w, w * .75 | 0, { type: THREE.HalfFloatType }); CERMIN.uCm.value = this.rt.texture; }
  // muka air mana yang terlihat: susuri tanah sepanjang 9 arah pandang, berhenti di balik bukit
  cari(cam) { const p = cam.position, d = cam.getWorldDirection(V()), yw = Math.atan2(d.x, d.z), lb = Math.atan(Math.tan(cam.fov * PI / 360) * cam.aspect); const L = { laut: [0, 0], danau: [0, 0], sungai: [0, 0] }; for (let i = -4; i <= 4; i++) { const a = yw + i / 4 * lb, s = Math.sin(a), c = Math.cos(a); let m = -9; for (const r of [2.5, 5, 9, 15, 23, 34, 50, 72, 100]) { const x = p.x + s * r, z = p.z + c * r, w = Math.abs(x) < R && Math.abs(z) < R ? airDi(x, z) : { y: LAUT, jenis: 'laut' }, h = ((w ? w.y : tinggi(x, z)) - p.y) / r; if (w && h > m - .01) { const q = L[w.jenis], b = 1 / r / r; q[0] += 1 / r; q[1] += b; q[2] = (q[2] || 0) + w.y * b; } m = Math.max(m, h); } } const q = Object.values(L).sort((a, b) => b[0] - a[0])[0]; return q[0] < .03 ? null : q[2] / q[1]; }
  segar(Rd, scene, cam, w) { if (!w) { CERMIN.uCmY.value.y = 0; return; } if (this.n++ % 12 === 0) this.y = this.cari(cam); this.k += ((this.y === null ? 0 : 1) - this.k) * .12; if (this.y !== null) this.yp = Math.abs((this.yp ?? 99) - this.y) > 1.2 || this.k < .1 ? this.y : this.yp + (this.y - this.yp) * .06; if (this.k < .02 || this.yp > cam.position.y - .05) { CERMIN.uCmY.value.y = 0; return; }
    this.ukur(w); const y = this.yp, c = this.cam, t = cam.getWorldDirection(V()).add(cam.position), u = V(0, 1, 0).applyQuaternion(cam.quaternion); c.position.set(cam.position.x, 2 * y - cam.position.y, cam.position.z); c.up.set(u.x, -u.y, u.z); c.lookAt(t.x, 2 * y - t.y, t.z); c.near = cam.near; c.far = cam.far; c.updateMatrixWorld(); c.projectionMatrix.copy(cam.projectionMatrix);
    const M = CERMIN.uCmM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); void M;
    // bidang potong miring: benda di bawah muka air tidak ikut
    const b = new THREE.Plane().setFromNormalAndCoplanarPoint(V(0, 1, 0), V(0, y - .02, 0)).applyMatrix4(c.matrixWorldInverse), q = new THREE.Vector4(b.normal.x, b.normal.y, b.normal.z, b.constant), e = c.projectionMatrix.elements, z = new THREE.Vector4((Math.sign(q.x) + e[8]) / e[0], (Math.sign(q.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); q.multiplyScalar(2 / q.dot(z)); e[2] = q.x; e[6] = q.y; e[10] = q.z + 1; e[14] = q.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const L = [this.air, ...this.sem].map(o => [o, o.visible]), tm = U.uTmbP.value, rc = U.uRinci.value; for (const [o] of L) o.visible = false; U.uTmbP.value = .001; U.uRinci.value = 0; CERMIN.uCmY.value.set(y, 0); Rd.setRenderTarget(this.rt); Rd.autoClear = true; Rd.render(scene, c); Rd.setRenderTarget(null); for (const [o, v] of L) o.visible = v; U.uTmbP.value = tm; U.uRinci.value = rc; CERMIN.uCmY.value.y = this.k; }
}
export function buatAir(scene) {
  const fr = `uniform float uT,uSalju,uMalam;uniform sampler2D uDerau,uTinggi;uniform vec3 uLA,uLB,uMw,uD1,uD2,uD3;uniform float uTenang;uniform sampler2D uCm;uniform mat4 uCmM;uniform vec2 uCmY;varying vec3 vP;varying vec2 vA;` + GLKABUT + `
   vec4 dr(vec2 q,float k){
    #ifdef ARUS
    float f=fract(uT*.16),g=fract(f+.5);return mix(texture2D(uDerau,q-vA*k*(f-.5)*6.25),texture2D(uDerau,q+.37-vA*k*(g-.5)*6.25),abs(1.-2.*f));
    #else
    return texture2D(uDerau,q);
    #endif
   }
   void main(){vec2 p=vP.xz;float t=uT;vec2 q=(p+352.)/706.;vec2 iq=q;float dal;if(iq.x>.001&&iq.x<.999&&iq.y>.001&&iq.y<.999)dal=vP.y-texture2D(uTinggi,(p+353.)/706.).r;else dal=13.;
    float a=dr(p*.021+vec2(t*.006,t*.004),.02).r,b=dr(p*.057+vec2(-t*.011,t*.008),.05).g,c=dr(p*.17+vec2(t*.02,-t*.017),.17).b;
    vec2 e=vec2(.35,0.);float h0=dr(p*.05+t*.01,.05).g+dr(p*.13-t*.016,.13).b*.6,hx=dr((p+e.xy)*.05+t*.01,.05).g+dr((p+e.xy)*.13-t*.016,.13).b*.6,hz=dr((p+e.yx)*.05+t*.01,.05).g+dr((p+e.yx)*.13-t*.016,.13).b*.6;
    vec3 v=normalize(cameraPosition-vP);float jr=length(cameraPosition-vP);vec3 n=normalize(vec3((h0-hx)*.55,1.,(h0-hz)*.55)*vec3(uTenang/(1.+jr*.012),1.,uTenang/(1.+jr*.012)));
    float d1=smoothstep(.0,1.5,dal),d2=smoothstep(1.,6.5,dal);vec3 w=mix(uD1,uD2,d1);w=mix(w,uD3,d2);w*=.92+.16*a;
    float ca=texture2D(uDerau,p*.11+vec2(a,b)*.35+t*.012).a;w+=uD1*(1.-smoothstep(.0,.20,ca))*.35*(1.-d1*.75)*(1.-uMalam*.8);
    vec3 cah=mix(uLB,uMw,.45);w*=.22+cah*.80;
    float f=pow(1.-max(dot(n,v),0.),3.6);vec3 r=reflect(-v,n);vec3 lg=mix(uLB,uLA,pow(clamp(r.y,0.,1.),.55));float cm=uCmY.y*smoothstep(.75,.15,abs(vP.y-uCmY.x));if(cm>0.){vec4 pj=uCmM*vec4(p.x,uCmY.x,p.y,1.);vec2 s=pj.xy/pj.w+n.xz*vec2(.10,.16)/(1.+jr*.02);vec3 rc=texture2D(uCm,clamp(s,.003,.997)).rgb;lg=mix(lg,rc,cm);}w=mix(w,lg,.10+.72*f+.14*cm*(1.-f));
    vec3 hf=normalize(uMatahari+v);float sp=pow(max(dot(n,hf),0.),220.);w+=uMw*sp*1.6*(.4+.6*step(.42,c));float kl=smoothstep(.80,.86,dr(p*.09+n.xz*.6,.09).b*.55+c*.45)*(.12+.5*f);w+=uMw*kl*.35;
    float gl=sin(dal*5.2-t*1.15+a*5.)*.5+.5;float bi=smoothstep(.62,.0,dal+(b-.5)*.55)*.0;float tp=1.-smoothstep(.05,.22,dal+(c-.5)*.16);float ga=smoothstep(.72,.93,gl+(c-.5)*.6)*(1.-smoothstep(.15,1.05,dal));float arus=0.;
    #ifdef ARUS
    {float lv=length(vA);if(lv>.02){vec2 da=vA/lv,s2=vec2(dot(p,da),dot(p,vec2(-da.y,da.x)));float f=fract(uT*.16),g=fract(f+.5);
     #define PITA(o,q) (texture2D(uDerau,vec2(s2.x*.035-lv*(q-.5)*.34,s2.y*.21)+o).g*.6+texture2D(uDerau,vec2(s2.x*.09-lv*(q-.5)*.75,s2.y*.5)+o).b*.4)
     float k=mix(PITA(0.,f),PITA(.37,g),abs(1.-2.*f));arus=smoothstep(.60,.78,k)*.42;}}
    #endif
    
    float bh=clamp(max(tp,ga*.75)+arus,0.,1.);w=mix(w,(vec3(.93,.97,1.)*(.30+cah*.80)),bh*.86);w=mix(w,vec3(.80,.88,.97)*(.25+cah*.8),uSalju*.28*(1.-f));
    float al2=clamp(.58+d1*.42+f*.3+bh,0.,1.);al2*=smoothstep(-.02,.05,dal);gl_FragColor=vec4(kabutkan(w,vP),al2);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`;
  const vs = `attribute vec2 aAl;varying vec3 vP;varying vec2 vA;uniform float uT;uniform float uOmbak;void main(){vA=aAl;vec4 p=modelMatrix*vec4(position,1.);p.y+=(sin(p.x*.05+uT*.8)+sin(p.z*.07-uT*.65))*.06*uOmbak;vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
  const mk = (d, ten, om, arus) => new THREE.ShaderMaterial({ defines: arus ? { ARUS: 1 } : {}, uniforms: { ...U, uLA: { value: suasana.atas }, uLB: { value: suasana.bawah }, uMw: { value: suasana.mat }, uD1: { value: W(d[0]) }, uD2: { value: W(d[1]) }, uD3: { value: W(d[2]) }, ...CERMIN, uTenang: { value: ten }, uOmbak: { value: om } }, vertexShader: vs, fragmentShader: fr, transparent: true, depthWrite: false });
  const g = new THREE.Group(), beri = (G, f) => { const n = G.attributes.position.count, a = new Float32Array(n * 2); if (f) for (let i = 0; i < n; i++) a.set(f(i), i * 2); G.setAttribute('aAl', new THREE.BufferAttribute(a, 2)); return G; };
  // laut: cincin rapat di dekat pulau, jarang di kejauhan
  { const P = [], I = [], rr = [0, 150, 220, 260, 290, 320, 350, 400, 520, 800, 1500], ns = 72; for (const r of rr) for (let i = 0; i < ns; i++) { const a = i / ns * TAU; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); } for (let k = 0; k < rr.length - 1; k++) for (let i = 0; i < ns; i++) { const a = k * ns + i, b = k * ns + (i + 1) % ns, c = a + ns, d = b + ns; I.push(a, b, c, b, d, c); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); const m = new THREE.Mesh(beri(G), mk(['#7fe0d2', '#2fa9c4', '#1f6fa8'], 1, 1)); m.position.y = LAUT; m.renderOrder = 1; m.frustumCulled = false; g.add(m); }
  { const L = DENAH.danau, P = [0, 0, 0], I = [], ns = 48, K = 4; for (let k = 1; k <= K; k++) for (let i = 0; i < ns; i++) { const a = i / ns * TAU, r = k / K * 1.2; P.push(Math.cos(a) * L.rx * r, 0, Math.sin(a) * L.rz * r); } for (let i = 0; i < ns; i++) I.push(0, 1 + (i + 1) % ns, 1 + i); for (let k = 0; k < K - 1; k++) for (let i = 0; i < ns; i++) { const a = 1 + k * ns + i, b = 1 + k * ns + (i + 1) % ns, c = a + ns, d = b + ns; I.push(a, b, c, b, d, c); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); const m = new THREE.Mesh(beri(G), mk(['#8fdcc4', '#3f9fb4', '#235f8a'], .75, 0)); m.position.set(L.x, L.y, L.z); m.renderOrder = 1; g.add(m); }
  { const S = JALUR.S, P = [], I = [], A = [], nx = 6; for (let i = 0; i < S.length; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const cp = jepit((a[2] - b[2]) / l * 14 + .55, .4, 2.2); for (let k = 0; k <= nx; k++) { const o = (k / nx * 2 - 1) * (S[i][3] * 1.25 + 1.2); P.push(S[i][0] - dz * o, S[i][2] - (i === S.length - 1 ? .05 : 0), S[i][1] + dx * o); A.push(dx * cp, dz * cp); } } for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < nx; k++) { const a = i * (nx + 1) + k, b = a + 1, c = a + nx + 1, d = c + 1; I.push(a, b, c, b, d, c); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeBoundingSphere(); const m = new THREE.Mesh(beri(G, i => [A[i * 2], A[i * 2 + 1]]), mk(['#93dfc9', '#46a9b8', '#2f7f9c'], .9, 0, 1)); m.material.side = THREE.DoubleSide; m.renderOrder = 2; g.add(m); }
  scene.add(g); return g;
}
// ---------- langit
export function buatLangit(scene, awanT) {
  const u = { ...U, uLA: { value: suasana.atas }, uLB: { value: suasana.bawah }, uMw: { value: suasana.mat }, uSg: { value: 1 }, uMd: { value: 0 }, uAw: { value: awanT } }; awanT.generateMipmaps = true; awanT.minFilter = THREE.LinearMipmapLinearFilter; awanT.anisotropy = 4;
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: true, vertexShader: 'varying vec3 vA;void main(){vA=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `varying vec3 vA;uniform vec3 uLA,uLB,uMw,uMatahari,uKabutA,uKabutB;uniform float uSg,uMd,uT;uniform sampler2D uDerau;
   float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
   void main(){vec3 d=normalize(vA);float y=max(d.y,0.);vec3 c=mix(uLB,uLA,pow(y,.52));float s=max(dot(d,uMatahari),0.);c=mix(c,uKabutB,pow(s,5.)*.40*(1.-y*.5));c=mix(c,mix(uKabutA,uKabutB,pow(s,5.)*.75),smoothstep(.10,-.01,d.y));
    float ci=smoothstep(.007,.0,abs(s-1.)-.0006);if(uSg>.4){c+=uMw*(smoothstep(.99915,.9994,s)*3.+pow(s,900.)*.8+pow(s,60.)*.16)*(1.-uMd*.95);}
    else{float b=smoothstep(.99935,.99955,s);float gb=texture2D(uDerau,d.xz*4.).r;c=mix(c,vec3(1.5,1.45,1.25)*(.8+.3*gb),b*(1.-uMd));c+=vec3(.5,.6,1.)*pow(s,120.)*.25*(1.-uMd);}
    float ml=1.-uSg;if(ml>.02&&d.y>0.){vec3 q=d*150.;vec3 i=floor(q);float h=hs(i);vec3 f=fract(q)-.5;float st=step(.9925,h)*smoothstep(.42,.0,length(f))*(.6+.4*sin(uT*2.+h*900.));c+=vec3(.9,.95,1.)*st*1.5*ml*(1.-uMd)*smoothstep(.02,.25,d.y);float bm=texture2D(uDerau,d.xz/(d.y+.35)*.35).r*smoothstep(.5,.0,abs(d.x*.7+d.z*.4-.1));c+=vec3(.20,.22,.42)*smoothstep(.45,.9,bm+.15)*ml*.55*(1.-uMd);}
    vec2 q=d.xz/(d.y+.16);float w=texture2D(uDerau,q*.055+uT*.0009).r*.6+texture2D(uDerau,q*.16-uT*.0013).g*.4;float cr=smoothstep(.56,.86,w)*smoothstep(.06,.35,d.y)*(.34+.3*uMd);c=mix(c,mix(uLB,uMw,.35)*(.75+.35*uSg),cr*.62);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }` });
  const kubah = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); kubah.frustumCulled = false; kubah.renderOrder = -2; scene.add(kubah);
  // awan kumulus melingkari cakrawala
  const r = acak(21), n = 26, G = new THREE.PlaneGeometry(1, 1), A = new Float32Array(n * 4), B = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .2, bs = r() < .45; A.set([a, bs ? .05 + r() * .05 : .15 + r() * .22, bs ? .62 + r() * .4 : .34 + r() * .26, i % 3], i * 4); B.set([.6 + r() * .8, r() < .5 ? -1 : 1], i * 2); }
  G.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); G.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 2)); const ig = new THREE.InstancedBufferGeometry(); ig.index = G.index; ig.attributes = G.attributes; ig.instanceCount = n;
  const aw = new THREE.Mesh(ig, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aA;attribute vec2 aB;varying vec2 vU;varying float vS;varying vec3 vA;uniform float uT;void main(){float a=aA.x+uT*.0011*aB.x;vec3 d=vec3(cos(a),aA.y,sin(a));vec3 k=vec3(-sin(a),0.,cos(a));vec3 p=d*10.+k*position.x*aA.z*10.+vec3(0.,1.,0.)*(position.y+.36)*aA.z*3.75;vA=p;vU=vec2(aB.y>0.?uv.x:1.-uv.x,(uv.y+(2.-aA.w))/3.);vS=aB.y;vec4 q=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(p,1.);gl_Position=q.xyww;}`, fragmentShader: `uniform sampler2D uAw;uniform vec3 uLA,uLB,uMw,uMatahari,uKabutA,uKabutB;uniform float uSg,uMd;varying vec2 vU;varying float vS;varying vec3 vA;void main(){vec4 t=texture2D(uAw,vU);vec3 d=normalize(vA);float s=max(dot(d,uMatahari),0.);vec3 te=mix(uMw,vec3(1.),.35)*(.26+.86*uSg),gl=mix(mix(uLA,uLB,.5),vec3(.62,.60,.80),.62*uSg)*(.62+.20*uSg);float l=smoothstep(.12,.92,t.r)*mix(.7,1.,t.g);vec3 c=mix(gl,te,l*(1.-uMd*.55));c+=uKabutB*pow(s,7.)*(1.-t.b*.4)*.55*(1.-uMd);c=mix(c,mix(uKabutA,uKabutB,pow(s,5.)*.7),smoothstep(.13,.0,d.y)*.75);gl_FragColor=vec4(c,t.a*smoothstep(-.005,.035,d.y)*.97);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }` })); aw.frustumCulled = false; aw.renderOrder = -1; scene.add(aw);
  return { kubah, aw, u, langkah() { u.uSg.value = suasana.siang; u.uMd.value = cuaca.mendung; } };
}
// ---------- rumput dan bunga: satu panggilan gambar tiap lapis, mengikuti pemain
export function buatRumput(scene, jumlah = 130, bunga = 0) {
  const P = [], N = [], K = [], I = [], F = [], r = acak(5), nb = bunga ? 2 : 5; for (let b = 0; b < nb; b++) { const a = b / nb * TAU + r() * .9, jr = .05 + r() * .13, x = Math.cos(a) * jr, z = Math.sin(a) * jr, h = .24 + r() * .22, w = .030 + r() * .016, k = .10 + r() * .16, c = Math.cos(a + .8), s = Math.sin(a + .8), o = P.length / 3; for (const [t, l] of [[0, 1], [.55, .82], [1, 0]]) { const y = h * t, m = k * t * t, px = x + Math.cos(a) * m, pz = z + Math.sin(a) * m; if (l) { P.push(px - s * w * l, y, pz + c * w * l, px + s * w * l, y, pz - c * w * l); K.push(t, t); F.push(0, 0); } else { P.push(px, y, pz); K.push(1); F.push(0); } } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  if (bunga) for (const [bx, bz, bh, s] of [[0, 0, .46, 1], [.17, .10, .34, .8], [-.12, .16, .28, .72]]) { const o = P.length / 3; P.push(bx - .012, 0, bz, bx + .012, 0, bz, bx, bh, bz); K.push(0, 0, .8); F.push(0, 0, 0); I.push(o, o + 1, o + 2); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + bx * 9, c = Math.cos(a), q = Math.sin(a), e = P.length / 3, R0 = .012, R1 = .085 * s, w = .042 * s; P.push(bx + c * R0, bh, bz + q * R0, bx + c * R1 * .6 - q * w, bh + .022, bz + q * R1 * .6 + c * w, bx + c * R1, bh + .012, bz + q * R1, bx + c * R1 * .6 + q * w, bh + .022, bz + q * R1 * .6 - c * w); K.push(.8, .8, .8, .8); F.push(.55, .9, 1, .9); I.push(e, e + 1, e + 2, e, e + 2, e + 3); } { const e = P.length / 3, R0 = .024 * s; P.push(bx - R0, bh + .02, bz - R0, bx + R0, bh + .02, bz - R0, bx + R0, bh + .02, bz + R0, bx - R0, bh + .02, bz + R0); K.push(.8, .8, .8, .8); F.push(-1, -1, -1, -1); I.push(e, e + 2, e + 1, e, e + 3, e + 2); } }
  // rumput dikirim per petak 8x8 rumpun: petak di luar pandangan tidak pernah diolah
  const BL = 8, s = bunga ? .62 : .40, vn = P.length / 3; let n = Math.max(1, Math.round(jumlah / BL)) * BL; const gabung = (jarang) => { const p = [], k = [], f = [], l = [], ix = []; let v = 0; for (let j = 0; j < BL; j++) for (let i = 0; i < BL; i++) { const nv = jarang ? 10 : vn; for (let q = 0; q < nv; q++) { p.push(P[q * 3] * (jarang ? 1.7 : 1), P[q * 3 + 1], P[q * 3 + 2] * (jarang ? 1.7 : 1)); k.push(K[q]); f.push(F[q]); l.push(i, j); } for (const q of I) if (q < nv) ix.push(v + q); v += nv; } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(k, 1)); g.setAttribute('aF', new THREE.Float32BufferAttribute(f, 1)); g.setAttribute('aL', new THREE.Uint8BufferAttribute(l, 2)); g.setIndex(ix); const a = new THREE.InstancedBufferAttribute(new Float32Array(1024), 2); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aI', a); g.instanceCount = 0; return g; };
  const g = gabung(0), g2 = bunga ? null : gabung(1);
  const u = { uPus: { value: new THREE.Vector2() }, uN: { value: n }, uS: { value: s }, uB: { value: palet.bunga }, uPT1: U.uPeta1, uPT2: U.uPeta2, uInjak: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 0)) } };
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.defines = { TEMBUS: 1 };
  m.onBeforeCompile = q => { Object.assign(q.uniforms, U, u); q.vertexShader = `attribute vec2 aI,aL;attribute float aT,aF;uniform vec2 uPus;uniform float uN,uS,uBunga,uSalju;uniform sampler2D uTinggi,uPT2,uPT1,uDerau;uniform vec3 uPemain;uniform vec4 uInjak[4];uniform vec3 uB[4];varying float vT;varying vec3 vW;\n` + GLRUMPUT + GLANGIN + `
     vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}\n` + q.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>', `
     vec2 cl=aI+aL;vec2 h=h2(cl),hh=h2(cl+7.7);vec2 b=(cl+h)*uS;float jr=distance(b,uPus)/(uN*uS*.5);
     vec2 q=(b+352.5)/704.;vec4 pt=texture2D(uPT2,q);float n1=texture2D(uDerau,b*.047).r;float tb=pt.a*step(.35,pt.a+(hh.x-.5)*.5);float bu=${bunga ? 'step(1.-(pt.b*.72+.012)*uBunga,hh.y)' : '0.'};
     float sk=(.62+.75*n1)*(.75+.5*h.x)*tb*(1.-smoothstep(.72,1.,jr))*mix(1.,.62,uSalju);${bunga ? 'sk=bu>.5?(.8+.5*h.x)*step(.5,pt.a)*(1.-smoothstep(.72,1.,jr)):0.;' : ''}float a=h.y*6.283;float ca=cos(a),sa=sin(a);vec3 p=position;p.xz=mat2(ca,sa,-sa,ca)*p.xz;p*=vec3(1.15,1.,1.15)*sk;
     float y=texture2D(uTinggi,(b+353.)/706.).r;vec2 w=hembus(b);p.xz+=w*aT*aT*.20*sk;p.xz+=vec2(sin(uT*4.+b.x*3.),cos(uT*3.6+b.y*3.))*.014*aT;
     for(int i=0;i<4;i++){vec2 dd=b-uInjak[i].xz;float dl=length(dd);float k=(1.-smoothstep(.1,uInjak[i].w,dl))*step(abs(uInjak[i].y-y),1.2)*step(.01,uInjak[i].w);p.xz+=dd/max(dl,.05)*k*.34*aT;p.y*=1.-k*.62;}
     vec3 transformed=vec3(b.x+p.x,y+p.y-.02,b.y+p.z);vT=aT;vec3 gr=warnaRumput(b);gr*=1.-pt.r*.46;gr*=mix(.80,1.,pt.a);gr=mix(gr,vec3(.84,.885,.97),uSalju*.8);
     vW=gr*mix(.80,1.24,aT)+vec3(.02,.03,0.)*aT;if(aF!=0.){int i=int(floor(fract(n1*3.+hh.x*.35)*4.));vec3 bw=i==0?uB[0]:i==1?uB[1]:i==2?uB[2]:uB[3];vW=aF<0.?vec3(.95,.62,.12):bw*bw*(.55+.45*aF);}
     if(sk<.02)transformed=vec3(0.,-999.,0.);`); q.fragmentShader = 'varying vec3 vW;varying float vT;\n' + q.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vW;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
  m.customProgramCacheKey = () => 'rumput' + bunga; const M = [g, g2].filter(Boolean).map(q => { const x = new THREE.Mesh(q, m); x.frustumCulled = false; x.receiveShadow = true; scene.add(x); return x; }), pf = new THREE.Frustum(), pm = new THREE.Matrix4(), bola = new THREE.Sphere(V(), BL * s * .72 + .6);
  return { M: M[0], jala: M, u, atur(k) { n = Math.round((k | 0) / BL) * BL; u.uN.value = Math.max(1, n - BL); for (const q of M) q.visible = n > 0; }, segar(p, injak, cam) { u.uPus.value.set(p.x, p.z); for (let i = 0; i < 4; i++) { const q = injak?.[i]; q ? u.uInjak.value[i].set(q.x, q.y, q.z, q.r) : u.uInjak.value[i].set(0, -99, 0, 0); }
    if (!n) return; if (cam) pf.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const W0 = BL * s, h = n / BL / 2, R = (n - BL) * s / 2 + W0 * .72, bx = Math.floor(p.x / W0), bz = Math.floor(p.z / W0), A = M.map(q => q.geometry.attributes.aI), C = [0, 0]; for (let j = Math.floor(bz - h); j <= bz + h; j++) for (let i = Math.floor(bx - h); i <= bx + h; i++) { const x = (i + .5) * W0, z = (j + .5) * W0, d = Math.hypot(x - p.x, z - p.z); if (d > R) continue; bola.center.set(x, tinggi(x, z) + .3, z); if (cam && !pf.intersectsSphere(bola)) continue; const l = M[1] && Math.hypot(x - (cam?.position.x ?? p.x), z - (cam?.position.z ?? p.z)) > 12 ? 1 : 0; if (C[l] >= 512) continue; A[l].array[C[l] * 2] = i * BL; A[l].array[C[l] * 2 + 1] = j * BL; C[l]++; } M.forEach((q, l) => { q.geometry.instanceCount = C[l]; q.visible = C[l] > 0; A[l].clearUpdateRanges(); A[l].addUpdateRange(0, C[l] * 2); A[l].needsUpdate = true; }); } };
}
// ---------- hujan, salju, kelopak, daun gugur, kunang-kunang
export function buatCuaca(scene) {
  const n = 1300, g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); const a = new Float32Array(n * 4), r = acak(8); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = 0;
  const u = { ...U, uJ: { value: 0 }, uC: { value: W('#fff') }, uK: { value: V(26, 16, 26) }, uCh: { value: W('#fff') } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aI;uniform float uT,uJ;uniform vec3 uK;uniform vec2 uAngin;varying vec2 vU;varying float vA,vR;void main(){vU=uv;vR=aI.w;vec3 v;float sz=1.;if(uJ<.5)v=vec3(uAngin.x*1.5,-19.,uAngin.y*1.5);else if(uJ<1.5)v=vec3(uAngin.x*.8,-1.5-aI.w,uAngin.y*.8);else if(uJ<2.5)v=vec3(uAngin.x*1.1,-.75-aI.w*.4,uAngin.y*1.1);else v=vec3(0.);
    vec3 q=aI.xyz*uK+v*uT;if(uJ>.5)q.xz+=vec2(sin(uT*(.8+aI.w)+aI.x*40.),cos(uT*(.7+aI.w)+aI.z*40.))*(uJ<1.5?.35:.8);if(uJ>2.5)q.y+=sin(uT*.6+aI.x*50.)*.6;vec3 o=mod(q-cameraPosition+uK*.5,uK)-uK*.5;vec3 c=cameraPosition+o;vA=1.-smoothstep(.36,.5,max(abs(o.x)/uK.x,abs(o.z)/uK.z));vA*=smoothstep(.6,1.6,length(o));
    vec4 p=viewMatrix*vec4(c,1.);if(uJ<.5){vec3 d=(viewMatrix*vec4(normalize(v),0.)).xyz;p.xyz+=d*position.y*.75+vec3(position.x*.02,0.,0.);}else if(uJ<1.5)p.xy+=position.xy*(.05+.05*aI.w);else if(uJ<2.5){float an=uT*(1.5+aI.w*2.)+aI.x*30.;vec2 s=position.xy*(.10+.06*aI.w);s=mat2(cos(an),sin(an),-sin(an),cos(an))*s;s.x*=.45+.55*abs(sin(an*1.3));p.xy+=s;}else{p.xy+=position.xy*.16;vA*=smoothstep(.1,.9,sin(uT*1.7+aI.x*70.));}gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 vU;varying float vA,vR;uniform float uJ;uniform vec3 uC,uCh;void main(){vec2 p=vU*2.-1.;float a;vec3 c=uC*uCh;if(uJ<.5){a=(1.-abs(p.x))*(1.-p.y*p.y)*.5;}else if(uJ<1.5)a=smoothstep(1.,.35,length(p))*.9;else if(uJ<2.5){float l=length(vec2(p.x*1.5,p.y));a=smoothstep(1.,.86,l+max(0.,p.y)*.18);c*=.78+.34*vR+.14*p.y;}else{float l=length(p);a=smoothstep(1.,.0,l);a*=a;c=vec3(1.6,1.5,.55);a=a*.9;}a*=vA;if(a<.01)discard;gl_FragColor=vec4(c,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }` }); const M = new THREE.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 6; M.visible = false; scene.add(M);
  return { M, atur(j, k) { const N = { hujan: 0, salju: 1, kelopak: 2, daun: 2, kunang: 3 }[j]; M.visible = k > .01 && N !== undefined; if (!M.visible) return; u.uJ.value = N; g.instanceCount = Math.floor(n * jepit(k) * (N === 2 ? .085 : N === 3 ? .065 : 1)); u.uC.value.set({ hujan: '#dfeaff', salju: '#ffffff', kelopak: '#f3a6d8', daun: '#e08a34', kunang: '#fff2a0' }[j]); u.uCh.value.copy(suasana.mat).multiplyScalar(.35 + .22 * suasana.kuat).lerp(suasana.langit, .3); u.uK.value.y = N === 3 ? 6 : 16; } };
}
// ---------- benda kecil yang membuat tanah tidak kosong: kerang, bintang laut, dan kayu hanyut di pasir, kerikil di tepi jalan
export function buatSerakan(scene, Rakit, bahanUmum, ico) {
  const r = acak(77), G = {
    kerang(P) { for (let i = 0; i < 7; i++) { const a = (i - 3) * .27; P.papan([0, .012, 0], [Math.sin(a) * .075, .020, Math.cos(a) * .080], .026, .014, i & 1 ? '#f3d9c8' : '#e9b7a0', { putar: PI / 2 }); } P.bola(0, .012, -.004, .018, '#d99c86', { s: 6, t: 4 }); },
    bintang(P) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; P.pipa([[0, .018, 0], [Math.sin(a) * .06, .020, Math.cos(a) * .06], [Math.sin(a) * .115, .008, Math.cos(a) * .115]], t => .026 * (1 - t * .78), '#e8743f', { n: 4, s: 5 }); } P.bola(0, .016, 0, .030, '#ee8a50', { sy: .6, s: 8, t: 5 }); },
    kerikil(P) { for (const [x, z, k, w] of [[0, 0, .062, '#a39a92'], [.13, .05, .040, '#8b837d'], [-.07, .12, .034, '#c0b3a4']]) P.geo(ico(k, 1), w, { m: P.mat(x, k * .30, z, r(), r() * 6, r(), 1.25, .62, 1) }); },
    kayu(P) { P.pipa([[-.62, .05, 0], [-.2, .085, .05], [.25, .07, -.03], [.66, .10, .07]], t => .052 * (1 - t * .5), '#b9a48c', { n: 9, s: 7 }); P.pipa([[.1, .08, 0], [.22, .16, .10], [.28, .25, .22]], t => .024 * (1 - t * .6), '#a8937b', { n: 5, s: 5 }); } };
  const cari = (n, ok, jarak) => { const L = []; for (let c = 0; c < 60000 && L.length < n; c++) { const x = (r() - .5) * 2 * (R - 6), z = (r() - .5) * 2 * (R - 6), y = tinggi(x, z); if (ok(x, z, y) && !L.some(q => Math.hypot(q[0] - x, q[2] - z) < jarak)) L.push([x, y, z]); } return L; };
  const pasir = (a, b) => (x, z, y) => y > a && y < b && pasirDi(x, z) > .75 && jalanDi(x, z) < .1 && pavingDi(x, z) < .1, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), n = V(), grup = new THREE.Group();
  for (const [k, L, s0] of [['kerang', cari(240, pasir(.12, 1.3), 1.8), 1], ['bintang', cari(40, pasir(.1, .7), 6), 1], ['kerikil', [...cari(120, pasir(.2, 2.2), 2.5), ...cari(420, (x, z) => { const j = jalanDi(x, z); return j > .22 && j < .55 && pavingDi(x, z) < .2; }, 1.1)], 1], ['kayu', cari(26, pasir(.35, 1.1), 16), 1]]) { const P = new Rakit(); G[k](P); const M = new THREE.InstancedMesh(P.jadi(), bahanUmum, L.length); L.forEach(([x, y, z], i) => { lereng(x, z, n); q.setFromUnitVectors(V(0, 1, 0), n).multiply(new THREE.Quaternion().setFromEuler(e.set(0, r() * TAU, 0))); const s = s0 * (.75 + r() * .7); m.compose(V(x, y - .006, z), q, V(s, s, s)); M.setMatrixAt(i, m); }); M.receiveShadow = true; M.castShadow = k === 'kayu'; M.computeBoundingSphere(); grup.add(M); }
  scene.add(grup); return grup;
}
