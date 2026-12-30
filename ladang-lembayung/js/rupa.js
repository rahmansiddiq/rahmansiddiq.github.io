// Rupa tokoh versi 4: jala + tekstur dari model jadi (OpenGame). Mata digambar di shader supaya bisa melirik dan berkedip; cahaya dihitung lembut seperti film animasi.
import { THREE, V, W, bahan, ambilBin, Rakit, acak } from './inti.js'; import { GEO, META, USG } from './orang.js';
const gbr = async (f, warna) => { const im = await createImageBitmap(new Blob([await ambilBin(f)], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), t = new THREE.Texture(im); t.flipY = false; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; if (warna) t.colorSpace = THREE.SRGBColorSpace; t.onUpdate = () => { im.close(); t.onUpdate = null; }; t.needsUpdate = true; return t; };
const unduh = {}; // yang sudah atau sedang diunduh; gagal boleh dicoba lagi
export const muatRupa = nama => unduh[nama] ||= ambilRupa(nama).catch(e => { delete unduh[nama]; throw e; });
export function bebasRupa(nama) { delete unduh[nama]; META[nama]?.peta.forEach(t => t.dispose()); for (const n of [nama, nama + '_k', nama + '_j']) { GEO[n]?.dispose(); delete GEO[n]; delete META[n]; } }
async function ambilRupa(nama) {
  const [b, w, nr, tp] = await Promise.all([ambilBin(`tokoh/${nama}.bin`), gbr(`tokoh/${nama}_w.webp`, 1), gbr(`tokoh/${nama}_n.webp`), gbr(`tokoh/${nama}_t.webp`)]), dv = new DataView(b), h = dv.getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h)));
  for (const n in J) {
    const m = J[n], o = 4 + h + m.o, N = m.nv, i16 = new THREE.InterleavedBuffer(new Int16Array(b.slice(o, o + N * 32)), 16), u8 = new THREE.InterleavedBuffer(new Uint8Array(i16.array.buffer), 32), u16 = new THREE.InterleavedBuffer(new Uint16Array(i16.array.buffer), 16), A = (B, k, of, nz) => new THREE.InterleavedBufferAttribute(B, k, of, nz);
    const p = new Float32Array(N * 3); for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = i16.array[i * 16 + k] / 16000;
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', A(i16, 3, 4, true)); G.setAttribute('aUv', A(u16, 2, 8, false)); G.setAttribute('skinIndex', A(u8, 4, 20, false)); G.setAttribute('skinWeight', A(u8, 4, 24, true)); G.setAttribute('aS', A(u8, 4, 28, false));
    G.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o + N * 32, o + N * 32 + m.nt * 6)), 1)); G.boundingSphere = new THREE.Sphere(V(0, .8, 0), 2); GEO[n] = G; META[n] = m; if (m.mt) m.peta = [w, nr, tp];
    if (m.mf) { G.morphTargetsRelative = true; const P = G.morphAttributes.position = [], Q = G.morphAttributes.normal = []; m.mi = {}; m.mf.forEach(([nm, c, of], j) => { m.mi[nm] = j; const d = new Float32Array(N * 3), e = new Float32Array(N * 3); for (let i = 0; i < c; i++) { const q = o + of + i * 12, w = dv.getUint16(q, true) * 3; for (let k = 0; k < 3; k++) { d[w + k] = dv.getInt16(q + 2 + k * 2, true) / 32000; e[w + k] = dv.getInt8(q + 8 + k) / 127; } } P.push(new THREE.BufferAttribute(d, 3)); Q.push(new THREE.BufferAttribute(e, 3)); }); }
  }
}
const FP = `float kt(float x,float e){return x<1.?pow(max(x,0.),e):1.+(x-1.)/(1.+2.4*(x-1.));}
varying vec3 vPb;varying vec4 vS;varying vec2 vU;uniform sampler2D uWarna,uNorm,uTopeng;uniform vec4 uMata,uMt[10];uniform vec3 uLid[2],uIris,uWk;uniform vec4 uWr,uWb,uWc;uniform float uSg0;float bay=1.;vec4 tp=vec4(0.);
// satu mata: kembalian (tutup mata, kilap)
vec2 gambarMata(int i,inout vec3 c){vec4 a=uMt[i*5],b=uMt[i*5+1],d=uMt[i*5+2],ir=uMt[i*5+3],kl=uMt[i*5+4];vec2 p=vPb.xy;float t=(p.x-a.x)/a.y;if(abs(t)>1.||abs(p.y-a.z)>a.y*1.7||vPb.z<uMt[4].w)return vec2(0.);
  float ct=-t,st=sqrt(max(0.,1.-ct*ct));vec3 sn=vec3(st,2.*st*ct,st*(3.-4.*st*st));float bs=a.z+a.w*ct,yu=bs+dot(b.xyz,sn),yl=bs+dot(d.xyz,sn),hh=yu-yl,w=fwidth(p.y)*.75+1e-6,bk=uMata.x,pc=uMata.w;
  float y0=yl+hh*.13,yk=bk<1.?mix(y0,yu,bk):yu+(bk-1.)*hh*.6,yb=max(mix(yl,yu,pc*.24),mix(y0,yl,smoothstep(0.,.30,bk))),ge=smoothstep(0.,.06,abs(bk-1.)+pc),th=b.w*(.35+.65*sqrt(st))*mix(1.9,1.,smoothstep(.1,.6,uMata.x));
  // kulit kelopak menutup bulu mata lama dan bola mata
  float atas=smoothstep(-w,w,p.y-yk)*smoothstep(th*2.6,th*1.5,p.y-yu)*ge,bwh=smoothstep(-w,w,yb-p.y)*smoothstep(-th*1.2,-th*.2,p.y-yl)*ge;float k=clamp((p.y-yk)/max(yu-yk+th,1e-5),0.,1.);
  c=mix(c,uLid[i]*mix(.90,1.05,smoothstep(0.,.5,k))*mix(1.,.86,smoothstep(.72,1.,k)*(1.-bk)),max(atas,bwh));
  float m=smoothstep(-w,w,p.y-yb)*smoothstep(-w,w,yk-p.y);
  if(m>0.){vec2 g=vec2(uMata.y,-uMata.z)*a.y*.85;vec2 q=(p-ir.xy-g)/ir.z;float r=length(q),aa=fwidth(r)*.8+1e-4;vec3 s=vec3(.83,.785,.75)*mix(1.,.80,smoothstep(.45,1.,abs(t)));
    float g1=smoothstep(.75,-.9,q.y),rg=smoothstep(ir.w-.10,ir.w+.10,r);vec3 iw=mix(vec3(.0045,.003,.003),uIris*mix(.45,1.55,g1),rg);iw*=mix(1.,.16,smoothstep(.84,.97,r));s=mix(s,iw,1.-smoothstep(1.-aa,1.+aa,r));
    s*=mix(.50,1.,smoothstep(-th*.2,hh*.26,yk-p.y));vec2 h=(p-kl.xy-g*.72)/kl.z;float L=length(h),al=fwidth(L)*.8;float n=1.-smoothstep(1.-al,1.+al,L);vec2 h2=(p-ir.xy-g*.8+(kl.xy-ir.xy)*.85)/kl.z*1.9;n=max(n,.40*(1.-smoothstep(.7,1.15,length(h2))));c=mix(c,s,m);n*=m;
    float bl=ge*smoothstep(-w-th*.25,w,p.y-yk+th*.22);c=mix(c,vec3(.030,.013,.010),bl*m*.9);
    return vec2(m,n);}
  float bl=ge*smoothstep(-w,w,p.y-yk+th*.2)*smoothstep(w,-w,p.y-yk-th*.9);c=mix(c,vec3(.030,.013,.010),bl);return vec2(0.);}`;
const FW = `float po=floor(vS.z+.5),aoT=1.,nyala=0.,mt=0.;vec3 cT=vec3(.5);vec2 nU=vec2(.5);
  if(po>39.5&&po<41.){vec2 uv=vU/5.9;cT=texture2D(uWarna,uv).rgb;vec3 q=texture2D(uNorm,uv).xyz;nU=q.xy;aoT=q.z;{vec3 k=texture2D(uTopeng,uv).rgb;float c=clamp(min(k.r,k.g)*2.-1.,0.,1.);tp=vec4(clamp(k.r-k.g,0.,1.),clamp(k.g-k.r,0.,1.),k.b,c);}cT*=mix(vec3(1.),uWk,tp.r);float lm=dot(cT,vec3(.3,.59,.11));cT=mix(cT,uWr.rgb*kt(lm*uWr.w,.6),tp.g*step(.001,uWr.w));cT=mix(cT,uWb.rgb*kt(lm*uWb.w,.85),tp.b*step(.001,uWb.w));cT=mix(cT,uWc.rgb*kt(lm*uWc.w,.85),tp.a*step(.001,uWc.w));
    vec2 e=gambarMata(0,cT)+gambarMata(1,cT);mt=e.x;nyala=e.y;}
  else if(po>41.5){float a=vS.w/255.;cT=mix(mix(vec3(.36,.105,.075),vec3(.16,.022,.018),smoothstep(.05,.35,a)),vec3(.020,.004,.004),smoothstep(.3,.9,a));aoT=1.-a*.8;tp.r=1.;}
  else if(po<22.5){float a=(vS.w-127.)/120.;cT=vec3(.92,.83,.73)*mix(1.,.5,smoothstep(.45,1.,abs(a)));aoT=1.;}
  else{cT=vec3(.50,.115,.10);aoT=.55;tp.r=1.;}
  diffuseColor.rgb=cT;`;
const FN = `#include <normal_fragment_maps>
  if(po>39.5&&po<41.){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vU),s1=dFdy(vU);vec3 a=cross(q1,normal),b=cross(normal,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B));float k=d==0.?0.:inversesqrt(d);vec2 n=(nU*2.-1.)*(1.-mt)*mix(1.,.72,tp.r);normal=normalize(T*k*n.x+B*k*n.y+normal*sqrt(max(.04,1.-dot(n,n))));}`;
const FA = `{vec3 vd=normalize(vViewPosition),nv=normalize(normal);if(!(dot(nv,nv)>.5))nv=vd;vec3 alb=diffuseColor.rgb;
  #if NUM_DIR_LIGHTS>0
  vec3 Lc=directionalLights[0].color*.3183,Ld=directionalLights[0].direction;
  #else
  vec3 Lc=vec3(0.),Ld=vec3(0.,1.,0.);bay=1.;
  #endif
  float nl=dot(nv,Ld),nd=saturate(dot(nv,vd)),fr=1.-nd,kl=tp.r*(1.-mt),rb=tp.g;vec3 amb=reflectedLight.indirectDiffuse/max(alb,vec3(.004)),pt=max(reflectedLight.directDiffuse-alb*Lc*max(nl,0.)*bay,vec3(0.));
  vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),hv=normalize(Ld+vd);float al=dot(amb,vec3(.33)),ao=mix(aoT,1.,.12);
  float isi=pow(.5+.5*dot(nv,normalize(vd*.75+up*.45+vec3(-.45,0.,0.))),1.6);vec3 iL=mix(amb,vec3(al)*vec3(1.05,1.,.94),.6)*isi;
  // kulit: cahaya merembes hangat di batas terang; kain dan rambut: batas lembut
  vec3 w=mix(vec3(.18),vec3(.46,.25,.19),kl),d=clamp((nl+w)/(1.+w),0.,1.);d*=mix(d,vec3(1.),mix(.55,.30,kl));vec3 bs=mix(vec3(bay),vec3(pow(bay,.65),bay,bay),kl);vec3 ax=mix(vec3(ao),vec3(1.),vec3(.42,.18,.14)*(1.-ao)*kl);
  vec3 o=alb*(d*Lc*bs*mix(vec3(1.),ax,.5)*1.10+amb*mix(vec3(.92),vec3(.98,.86,.78),kl)*ax*mix(.88,.72,kl)+iL*mix(vec3(1.),vec3(1.,.93,.86),kl)*.36*ax);o+=alb*alb*vec3(1.2,.35,.18)*(Lc*.09+amb*.10)*ax*kl;
  // sisi teduh diberi cahaya isi seperti di film supaya wajah tetap terbaca saat membelakangi matahari
  o+=alb*(Lc*.13+amb*.42)*(1.-d*bs)*mix(vec3(1.),ax,.7)*vec3(1.,.99,.97)*(.55+.45*nd);
  float s1=pow(saturate(dot(nv,hv)),30.),s2=pow(saturate(dot(nv,hv)),8.);vec3 rf=reflect(-vd,nv);float sb=smoothstep(.40,1.,dot(rf,normalize(up*.75+vd*.35+vec3(-.45,0.,0.))));
  o+=Lc*bay*(s1*mix(.035,.13,max(kl,rb*.8))+s2*mix(.012,.040,kl)+rb*alb*s2*1.1)+amb*(sb*(mix(.012,.050,kl)+rb*(.02+alb*.55))+pow(fr,4.)*.16*kl)*ao;
  o+=alb*(Lc*bay*max(nl+.3,0.)*.30+amb*ao)*pow(fr,2.4)*mix(.60,.25,kl);
  if(mt>0.){float e=clamp((nl+.6)/1.6,0.,1.);vec3 m=alb*(Lc*e*mix(bay,1.,.45)*.85+amb*(.55+.45*isi)*1.1+iL*.35);m=mix(m,vec3(1.12)*(.35+.65*uSg0),nyala)+amb*pow(fr,4.)*.2;o=mix(o,m,mt);}
  outgoingLight=o+pt+totalEmissiveRadiance;if(!(dot(outgoingLight,vec3(1.))<1e4))outgoingLight=alb*.4;
  outgoingLight+=uTepi*pow(fr,3.2)*.26*uTepiKuat*(.15+alb)*ao*(1.-mt);}`;
const LAMPU = THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\([^;]*\)) : 1\.0;/g, '{float sh=(directLight.visible&&receiveShadow)?$1:1.0;bay=min(bay,sh);directLight.color*=sh;}');
// ---------- topi: benda lepas di tulang kepala; rambut di dalamnya dimampatkan supaya tidak menembus
// letak per tokoh: [y, z, miring, skala] alas topi di ruang diam tokoh
const LETAK = { pemainL: [1.462, .002, -.15, 1.16], pemainP: [1.418, -.018, -.15, 1.10], ratri: [1.33, -.01, -.15, 1.12], hadi: [1.45, 0, -.10, 1.2] };
// ukuran bagian dalam: jari-jari, tinggi, kebulatan, perbandingan panjang ke lebar
const JENIS = { jerami: [.118, .100, 2.6, 1.08], peci: [.098, .066, 9, 1.16] };
const TEKAN = `if(uTq.x>0.){float a=uTp.w;vec3 up=vec3(0.,cos(a),sin(a)),fw=vec3(0.,-sin(a),cos(a)),q=transformed-uTp.xyz;float h=dot(q,up);vec2 r=vec2(q.x,dot(q,fw)/uTq.w);float k=smoothstep(-.028,.004,h),L=length(r),t=clamp(h/uTq.y,0.,1.),mx=uTq.x*pow(max(.02,1.-pow(t,uTq.z)),1./uTq.z);r*=mix(1.,min(1.,mx*.96/max(L,1e-4)),k);h=mix(h,min(h,uTq.y*.96),k);transformed=uTp.xyz+vec3(1.,0.,0.)*r.x+fw*r.y*uTq.w+up*h;}`;
let bahanTopi; const geoTopi = {};
export function buatTopi(nama, jenis) {
  const [y, z, a, s] = LETAK[nama.slice(0, 7)], [R, H, e, w] = JENIS[jenis]; bahanTopi ||= bahan({ nama: 'topi', tepi: .16, sisi: THREE.DoubleSide });
  const g = geoTopi[jenis] ||= (() => { const P = new Rakit(), ac = acak(7), h = new Map(), bn = k => { let v = h.get(k); if (v === undefined) h.set(k, v = ac()); return v; };
    const bubut = (T, n, m, f) => { const c = new THREE.CatmullRomCurve3(T.map(p => V(p[0], p[1], 0)), false, 'centripetal'), L = c.getSpacedPoints(m).map(p => new THREE.Vector2(Math.max(p.x, 0), p.y)), G = new THREE.LatheGeometry(L, n), q = G.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), Z = q.getZ(i), r = Math.hypot(x, Z), t = Math.atan2(x, Z); q.setXYZ(i, x, q.getY(i) + (jenis === 'jerami' && r > .125 ? ((r - .125) / .12) ** 1.6 * (.020 * Math.cos(2 * t + Math.PI) + .006 * Math.sin(3 * t + 1)) : jenis === 'peci' && q.getY(i) > .07 ? -.010 * Math.exp(-((x / .022) ** 2)) : 0), Z * w); } G.computeVertexNormals(); const N = G.attributes.normal, k = L.length; for (let j = 0; j < k; j++) { const b = n * k + j, v = V().fromBufferAttribute(N, j).add(V().fromBufferAttribute(N, b)).normalize(); N.setXYZ(j, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } let i = 0; P.geo(G, () => { const j = i % k, u = i / k | 0; i++; return f(u % n, j); }, { gelap: 0 }); };
    if (jenis === 'jerami') { const C = new THREE.Color(); bubut([[0, .110], [.04, .109], [.075, .102], [.099, .088], [.112, .066], [.120, .040], [.125, .012], [.129, .001], [.142, -.003], [.170, -.006], [.200, -.006], [.226, -.002], [.246, .005], [.250, .002], [.244, -.002], [.222, -.010], [.190, -.013], [.150, -.010], [.122, -.004]], 84, 46, (u, j) => C.set('#dfb566').multiplyScalar((((u >> 1) + j) & 1 ? 1.06 : .80) * (.90 + .2 * bn(u * 50 + j)) * (j > 43 ? .7 : 1)).getHex()); bubut([[.1285, .000], [.1290, .006], [.1275, .018], [.1240, .032], [.1215, .034]], 60, 8, () => '#b8392c'); }
    else bubut([[0, .082], [.05, .082], [.083, .081], [.0945, .077], [.0985, .068], [.1005, .040], [.1025, .002], [.1015, -.002], [.097, -.001]], 56, 26, () => '#17151d');
    return P.jadi(); })();
  const m = new THREE.Mesh(g, bahanTopi); m.castShadow = m.receiveShadow = true; m.scale.setScalar(s); m.userData = { p: V(0, y, z), q: new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a), a, u: [R * s, H * s, e, w] }; return m;
}
export function bahanRupa(M) {
  const u = { uWarna: { value: M.peta[0] }, uNorm: { value: M.peta[1] }, uTopeng: { value: M.peta[2] }, uMt: { value: M.mt.map(q => new THREE.Vector4(...q)) }, uLid: { value: M.lid.map(q => new THREE.Color().setRGB(...q, THREE.SRGBColorSpace)) }, uIris: { value: W(M.ir) }, uMata: { value: new THREE.Vector4(1, 0, 0, 0) }, uWk: { value: V(1, 1, 1) }, uWr: { value: new THREE.Vector4(0, 0, 0, 0) }, uWb: { value: new THREE.Vector4(0, 0, 0, 0) }, uWc: { value: new THREE.Vector4(0, 0, 0, 0) }, uGerak: { value: 0 }, uTp: { value: new THREE.Vector4() }, uTq: { value: new THREE.Vector4(0, .1, .1, 1) }, uSg0: USG };
  const m = bahan({ nama: 'rupa', warna: 0, sisi: THREE.DoubleSide, u, vp: 'attribute vec4 aS;attribute vec2 aUv;varying vec3 vPb;varying vec4 vS;varying vec2 vU;uniform vec4 uTp,uTq;', vm: 'vPb=position;vS=aS;vU=aUv/8192.-2.;' + TEKAN, fp: FP, fw: FW, fa: FA });
  const lama = m.onBeforeCompile; m.onBeforeCompile = s => { lama(s);
    s.vertexShader = s.vertexShader.replace('#include <normal_vertex>', THREE.ShaderChunk.normal_vertex.replace('normalize( transformedNormal )', 'transformedNormal/max(length(transformedNormal),1e-4)'));
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('vec3 normal = normalize( vNormal );', 'vec3 nq=vNormal;if(dot(nq,nq)<1e-4)nq=normalize(vViewPosition);vec3 normal=normalize(nq);')).replace('#include <normal_fragment_maps>', FN).replace('#include <lights_fragment_begin>', LAMPU); };
  return m;
}
// warna pilihan pemain: null berarti warna asli model
export function warnai(o, { kulit, rambut, baju, celana } = {}) {
  const u = o.u, M = o.M, c = new THREE.Color(); if (!u.uWk) return; const D = new THREE.Color().setRGB(...M.wk, THREE.SRGBColorSpace); if (kulit) { c.set(kulit); u.uWk.value.set(c.r / D.r, c.g / D.g, c.b / D.b); } else u.uWk.value.set(1, 1, 1);
  [[u.uWr, rambut], [u.uWb, baju], [u.uWc, celana]].forEach(([v, w], i) => { if (w) { c.set(w); if (i) c.multiplyScalar(.62); v.value.set(c.r, c.g, c.b, 1 / M.lb[i]); } else v.value.set(0, 0, 0, 0); }); M.lid.forEach((q, i) => u.uLid.value[i].setRGB(...q, THREE.SRGBColorSpace)); for (const l of u.uLid.value) { l.r *= u.uWk.value.x; l.g *= u.uWk.value.y; l.b *= u.uWk.value.z; }
}
