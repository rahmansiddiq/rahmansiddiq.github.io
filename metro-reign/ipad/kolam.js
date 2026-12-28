// Kolam renang sungguhan: tanah dilubangi (lihat tambal.js), diberi dinding dan lantai mosaik, tangga masuk, tangga besi, air jernih, dan bisa direnangi.
import * as THREE from 'three';
import { U, pasang } from './inti.js';
import * as E from './efek.js';
const V = () => new THREE.Vector3(), rnd = Math.random, SEL = new Map(), UK = 48;
export const Kl = { L: [], grup: [], riak: [] }; let bunyi = () => { }, tr = 0;
// satu kolam: x, z pusat; y muka lantai lama; (ux, uz) arah panjang; hl, hw setengah panjang dan lebar; yw muka air; yf lantai
const D = 1.62, TANGGA = 4, TAPAK = .34;
export function siapkanKolam(J) { // dipanggil sekali sebelum tanah dan fisika dipasang
  Kl.L = J.map(([nm, x, z, y, ux, uz, hl, hw, tipe]) => { const l = Math.hypot(ux, uz), k = { nm, x, z, y, ux: ux / l, uz: uz / l, hl, hw, tipe, r: Math.hypot(hl, hw) }; k.yt = tipe === 'pancur' ? y + .05 : y + .03; k.yw = tipe === 'pancur' ? y - .06 : y - .10; k.yf = tipe === 'pancur' ? y - .54 : tipe === 'atap' ? k.yw - 1.25 : k.yw - D; k.lt = Math.min(hw, 1.7); return k; });
  for (const k of Kl.L) for (let i = Math.floor((k.x - k.r) / UK); i <= Math.floor((k.x + k.r) / UK); i++) for (let j = Math.floor((k.z - k.r) / UK); j <= Math.floor((k.z + k.r) / UK); j++) { const q = i + ',' + j; (SEL.get(q) || SEL.set(q, []).get(q)).push(k); }
  return Kl.L;
}
// kolam berbentuk bebas dari tempat lain (laguna resor): tanpa gambar dan tanpa lubang tanah di sini
export function tambahKolam(k) { k.r = Math.hypot(k.hl, k.hw); for (let i = Math.floor((k.x - k.r) / UK); i <= Math.floor((k.x + k.r) / UK); i++) for (let j = Math.floor((k.z - k.r) / UK); j <= Math.floor((k.z + k.r) / UK); j++) { const q = i + ',' + j; (SEL.get(q) || SEL.set(q, []).get(q)).push(k); } }
// kolam di titik ini (sampai m meter di luar tepinya), atau undefined
export function kolamDi(x, z, y, m = 0) { const a = SEL.get(Math.floor(x / UK) + ',' + Math.floor(z / UK)); if (!a) return; for (const k of a) { if (y < k.yf - .6 || y > k.yt + 2.4) continue; const dx = x - k.x, dz = z - k.z; if (Math.abs(dx * k.ux + dz * k.uz) < k.hl + m && Math.abs(dz * k.ux - dx * k.uz) < k.hw + m && (!k.isi || k.isi(x, z))) return k; } }
// tinggi muka air di titik ini: kolam, atau laut (0)
export const airDi = (x, z, y) => kolamDi(x, z, y)?.yw ?? 0;
// tanaman yang tumbuh di dalam kolam disingkirkan; kolam di atas bangunan tidak perlu pijakan
export function pasangKolam(K) {
  for (const n in K.perabot) { const d = K.perabot[n], o = []; for (let i = 0; i < d.length; i += 5) { const m = n === 'payung' || n === 'ranjang' ? .05 : 1; if (!kolamDi(d[i], d[i + 2], d[i + 1] + .1, m)) for (let j = 0; j < 5; j++) o.push(d[i + j]); } if (o.length < d.length) K.perabot[n] = o; }
  for (const k of Kl.L) if (k.tipe === 'kolam') { // ujung tangga dipilih yang tidak menempel bangunan
    const bebas = s => !K.kotak.some(b => { const x = k.x + k.ux * (k.hl + 1.3) * s - b[0], z = k.z + k.uz * (k.hl + 1.3) * s - b[2], c = Math.cos(b[6] || 0), q = Math.sin(b[6] || 0); return Math.abs(b[1] - k.y) < b[4] + 1.2 && Math.abs(x * c - z * q) < b[3] && Math.abs(x * q + z * c) < b[5]; }); if (!bebas(1) && bebas(-1)) { k.ux = -k.ux; k.uz = -k.uz; }
    const a = Math.atan2(-k.uz, k.ux), kot = (u, w, y0, y1, hu, hv) => K.kotak.push([k.x + k.ux * u - k.uz * w, (y0 + y1) / 2, k.z + k.uz * u + k.ux * w, hu, (y1 - y0) / 2, hv, a]), T = .3;
    kot(0, 0, k.yf - .5, k.yf, k.hl + T, k.hw + T); for (const s of [1, -1]) { kot(0, s * (k.hw + T / 2), k.yf - .5, k.yt, k.hl + T, T / 2); kot(s * (k.hl + T / 2), 0, k.yf - .5, k.yt, T / 2, k.hw + T); } for (let i = 1; i <= TANGGA; i++) kot(k.hl - TAPAK * i / 2, 0, k.yf, k.yt - (k.yt - k.yf) / (TANGGA + 1) * i, TAPAK * i / 2, k.lt);
  }
}
// ---------- gambar
const uR = { value: [...Array(6)].map(() => new THREE.Vector4(0, 0, -99, 0)) };
const RIAK = `uniform vec4 uRk[6];vec3 cincin(vec2 p){vec3 g=vec3(0.);for(int i=0;i<6;i++){vec4 r=uRk[i];float t=uT-r.z;if(t<0.||t>3.2)continue;vec2 d=p-r.xy;float L=length(d)+.001,w=L-t*1.35,a=r.w*exp(-w*w*7.)*exp(-t*1.15)*sin(w*15.);g.xy+=d/L*a;g.z+=abs(a);}return g;}
vec2 alun(vec2 p){return vec2(vn(p*1.7+uT*vec2(.55,.32))-vn(p*1.9-uT*vec2(.41,.52)+7.),vn(p*1.8+uT*vec2(-.37,.6)+21.)-vn(p*1.6+uT*vec2(.5,-.44)+33.))+.5*vec2(vn(p*4.6+uT*.9)-vn(p*4.9-uT*.8+3.),vn(p*4.4-uT*.85+11.)-vn(p*5.1+uT*.95+17.));}`;
let bhn = null; export const bahanKolam = () => bhn ||= material();
function material() {
  // dinding dan lantai: aA = (muka air, jenis, jarak ke tepi atas); jenis 0 mosaik, 1 bibir batu, 2 besi
  const lantai = pasang(new THREE.MeshStandardMaterial({ roughness: .3 }), s => {
    s.uniforms.uRk = uR; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aA;varying vec4 vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=aA;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vA;').replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + RIAK).replace('#include <map_fragment>', `
vec3 emK=vec3(0.);float kasK=.32,lgK=0.;vec3 Nk=normalize(vNormal);
if(vA.y>1.5){diffuseColor.rgb=vec3(.78,.80,.82);kasK=.18;lgK=1.;}
else if(vA.y>.5){float g=vn(vWP.xz*9.)*.5+vn(vWP.xz*31.)*.5;vec2 e=abs(fract(vA.zw)-.5);float sb=smoothstep(.485,.497,max(e.x,e.y))*(1.-smoothstep(12.,40.,jrK));diffuseColor.rgb=vec3(.80,.77,.71)*(.80+.26*g)*(1.-.35*sb);kasK=.62;}
else{float dl=max(vA.x-vWP.y,0.);vec3 V=normalize(cameraPosition-vWP);float at=step(vA.x,cameraPosition.y),jl=dl/max(at>.5?V.y:.55,.22);vec2 rb=(alun(vWP.xz)+cincin(vWP.xz).xy*2.)*min(dl,1.4)*.055*at*(1.-smoothstep(10.,60.,jrK));
vec2 q=(abs(Nk.y)>.5?vWP.xz:vec2(dot(vWP.xz,vec2(-Nk.z,Nk.x)),vWP.y))+rb;float ts=9.;vec2 tq=q*ts,ti=floor(tq),tf=abs(fract(tq)-.5);float jh=1.-smoothstep(5.,24.,jrK),nat=smoothstep(.40,.47,max(tf.x,tf.y))*jh,hs=h1(ti+13.);
vec3 mo=mix(vec3(.30,.66,.74),vec3(.52,.82,.86),mix(.55,hs,jh));mo=mix(mo,vec3(.10,.34,.56),step(.90,hs)*jh*.75);float pita=step(vA.x-.30,vWP.y)*step(abs(Nk.y),.5);mo=mix(mo,mix(vec3(.04,.20,.40),vec3(.10,.42,.62),hs),pita);
if(vA.z>.5)mo=mix(mo,vec3(.05,.20,.42),step(vA.w,.055));
diffuseColor.rgb=mix(mo,vec3(.70,.74,.74),nat*.55);
if(dl>0.){float a=1.-abs(vn(q*1.55+uT*vec2(.42,.27))-vn(q*1.75-uT*vec2(.33,.45)+9.)),b=1.-abs(vn(q*3.1-uT*vec2(.51,.22)+4.)-vn(q*2.8+uT*vec2(.29,.55)+19.));float ka=pow(a,13.)*.85+pow(b,15.)*.45;diffuseColor.rgb*=(.66+ka*1.15*smoothstep(0.,.35,dl))*exp(-jl*vec3(.30,.055,.035));emK=vec3(.03,.46,.60)*uMalam*(.30+.7*ka)*exp(-dl*.25)*(.55+.45*step(vA.x-1.7,vWP.y));kasK=.55;}}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kasK;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=lgK;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=emK;');
  }, 'klL');
  const air = pasang(new THREE.MeshStandardMaterial({ roughness: .05, transparent: true, depthWrite: false, side: THREE.DoubleSide }), s => {
    s.uniforms.uRk = uR; s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + RIAK).replace('#include <map_fragment>', `
float jh=1.-smoothstep(25.,120.,jrK);vec3 cc=cincin(vWP.xz);vec2 nn=(alun(vWP.xz)*.085+cc.xy*.40)*jh;vec3 nK=normalize(vec3(-nn.x,1.,-nn.y));float cv=clamp(abs(dot(nK,normalize(cameraPosition-vWP))),0.,1.),fr=.03+.97*pow(1.-cv,5.);
float bs=.62*smoothstep(.30,.62,cc.z*(.45+.9*vn(vWP.xz*13.+uT)));diffuseColor.rgb=mix(vec3(.05,.34,.40),vec3(.88,.95,.96),bs);diffuseColor.a=clamp(.10+fr*1.15+bs*.55+.22*(1.-jh),0.,.97);`).replace('#include <normal_fragment_maps>', 'normal=nK*(gl_FrontFacing?1.:-1.);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.05,.6,bs);');
  }, 'klA'); return [lantai, air];
}
export function initKolam(scene, B) {
  bunyi = B; const [mL, mA] = bahanKolam(), G = {}; for (const k of Kl.L) (G[k.nm + '|' + Math.floor(k.x / 400) + ',' + Math.floor(k.z / 400)] ||= []).push(k);
  for (const q in G) {
    const P = [], N = [], A = [], W = []; for (const k of G[q]) {
      const t = (u, w, y) => [k.x + k.ux * u - k.uz * w, y, k.z + k.uz * u + k.ux * w], ar = (u, w) => [k.ux * u - k.uz * w, 0, k.uz * u + k.ux * w]; const muka = (a, b, c, d, n, j, e = [[0, 9], [0, 9], [0, 9], [0, 9]]) => { const x = b.map((v, i) => v - a[i]), z = d.map((v, i) => v - a[i]), cr = [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]], s = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0; for (const i of s ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { P.push(...[a, b, c, d][i]); N.push(...n); A.push(k.yw, j, ...e[i]); } };
      const { hl, hw, yt, yf } = k, atas = [0, 1, 0], ada = k.tipe !== 'pancur', bb = ada ? .34 : .42, bt = yt + (ada ? .035 : .10);
      { const lj = hw > 3.2 && ada, e = lj ? 1 : 0; if (lj) { const n = Math.round(hw * 2 / 2.4), lb = hw * 2 / n; for (let i = 0; i < n; i++) { const a = -hw + i * lb, m = a + lb / 2; for (const [p, r] of [[a, m], [m, a + lb]]) { const d = v => Math.abs(v - m); /* garis lintasan di tengah tiap jalur */ muka(t(-hl, p, yf), t(hl, p, yf), t(hl, r, yf), t(-hl, r, yf), atas, 0, [[1, d(p)], [1, d(p)], [1, d(r)], [1, d(r)]]); } } } else muka(t(-hl, -hw, yf), t(hl, -hw, yf), t(hl, hw, yf), t(-hl, hw, yf), atas, 0); }
      for (const s of [1, -1]) { muka(t(-hl, s * hw, yf), t(hl, s * hw, yf), t(hl, s * hw, yt), t(-hl, s * hw, yt), ar(0, -s), 0); muka(t(s * hl, -hw, yf), t(s * hl, hw, yf), t(s * hl, hw, yt), t(s * hl, -hw, yt), ar(-s, 0), 0); }
      // bibir batu: muka atas, sisi dalam, sisi luar
      for (const s of [1, -1]) { const L = 2 * (hl + bb), W2 = 2 * hw, a = -.05, e4 = l => [[0, 0], [l / .8, 0], [l / .8, 1], [0, 1]]; muka(t(-hl - bb, s * (hw + a), bt), t(hl + bb, s * (hw + a), bt), t(hl + bb, s * (hw + bb), bt), t(-hl - bb, s * (hw + bb), bt), atas, 1, e4(L)); muka(t(s * (hl + a), -hw - a, bt), t(s * (hl + a), hw + a, bt), t(s * (hl + bb), hw + a, bt), t(s * (hl + bb), -hw - a, bt), atas, 1, e4(W2)); muka(t(-hl, s * (hw + a), yt - .05), t(hl, s * (hw + a), yt - .05), t(hl, s * (hw + a), bt), t(-hl, s * (hw + a), bt), ar(0, -s), 1); muka(t(s * (hl + a), -hw, yt - .05), t(s * (hl + a), hw, yt - .05), t(s * (hl + a), hw, bt), t(s * (hl + a), -hw, bt), ar(-s, 0), 1); muka(t(-hl - bb, s * (hw + bb), yt - .16), t(hl + bb, s * (hw + bb), yt - .16), t(hl + bb, s * (hw + bb), bt), t(-hl - bb, s * (hw + bb), bt), ar(0, s), 1); muka(t(s * (hl + bb), -hw - bb, yt - .16), t(s * (hl + bb), hw + bb, yt - .16), t(s * (hl + bb), hw + bb, bt), t(s * (hl + bb), -hw - bb, bt), ar(s, 0), 1); }
      if (ada) { const lt = k.lt, n = (yt - yf) / (TANGGA + 1); for (let i = 1; i <= TANGGA; i++) { const u1 = hl - TAPAK * (i - 1), u0 = hl - TAPAK * i, y = yt - n * i, y0 = y - n; muka(t(u0, -lt, y), t(u1, -lt, y), t(u1, lt, y), t(u0, lt, y), atas, 0, [[1, 0], [1, .5], [1, .5], [1, 0]]); muka(t(u0, -lt, y0), t(u0, lt, y0), t(u0, lt, y), t(u0, -lt, y), ar(-1, 0), 0); if (lt < hw - .05) for (const s of [1, -1]) muka(t(u0, s * lt, yf), t(u1, s * lt, yf), t(u1, s * lt, y), t(u0, s * lt, y), ar(0, s), 0); }
        // tangga besi di ujung lain, dan pegangan di tangga masuk
        const pipa = (a, b, r = .022) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1, e = d.map(v => v / l), p1 = Math.abs(e[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; const c = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], nm = v => { const m = Math.hypot(...v); return v.map(q => q / m); }, X = nm(c(e, p1)), Y = c(e, X); for (let i = 0; i < 6; i++) { const f = i / 6 * 6.2832, g = (i + 1) / 6 * 6.2832, o = h => X.map((v, j) => v * Math.cos(h) + Y[j] * Math.sin(h)), n1 = o(f), n2 = o(g), tb = (p, n) => p.map((v, j) => v + n[j] * r); muka(tb(a, n1), tb(b, n1), tb(b, n2), tb(a, n2), nm(n1.map((v, j) => v + n2[j])), 2); } };
        const lengkung = (w, u0, s) => { const T = [[u0 + .10 * s, yf + .5], [u0 + .10 * s, bt + .62], [u0 - .02 * s, bt + .78], [u0 - .22 * s, bt + .82], [u0 - .40 * s, bt + .74], [u0 - .48 * s, bt + .58], [u0 - .48 * s, bt]]; for (let i = 1; i < T.length; i++) pipa(t(T[i - 1][0], w, T[i - 1][1]), t(T[i][0], w, T[i][1])); }; const wl = hw - .75; for (const s of [-.25, .25]) lengkung(wl + s, -hl, 1); for (let i = 0; i < 4; i++) pipa(t(-hl + .10, wl - .25, yt - .28 - i * .28), t(-hl + .10, wl + .25, yt - .28 - i * .28), .026);
        if (hw > 3) for (const s of [-1, 1]) { const w = s * (k.lt - .06); pipa(t(hl + .3, w, bt), t(hl + .3, w, bt + .85)); pipa(t(hl + .3, w, bt + .85), t(hl - 1.3, w, bt + .05)); pipa(t(hl - 1.3, w, bt + .05), t(hl - 1.3, w, yf)); } }
      { const a = t(-hl, -hw, k.yw), b = t(hl, -hw, k.yw), c = t(hl, hw, k.yw), d = t(-hl, hw, k.yw); W.push(...a, ...c, ...b, ...a, ...d, ...c); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); const m = new THREE.Mesh(g, mL); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'kolam'; g.computeBoundingSphere(); scene.add(m);
    const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(W, 3)); w.setAttribute('normal', new THREE.Float32BufferAttribute(W.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); w.computeBoundingSphere(); const a = new THREE.Mesh(w, mA); a.renderOrder = 2.2; a.receiveShadow = false; a.matrixAutoUpdate = false; a.name = 'airkolam'; scene.add(a); Kl.grup.push({ m, a, c: g.boundingSphere.center, r: g.boundingSphere.radius });
  }
  return Kl.grup.map(q => q.a);
}
export function gambarKolam(cam) { const p = cam.position; for (const g of Kl.grup) g.m.visible = g.a.visible = p.distanceTo(g.c) < 620 + g.r; }
export function riak(x, z, a = .5) { const L = uR.value; tr = (tr + 1) % L.length; L[tr].set(x, z, U.uT.value, a); }
// percikan air ke segala arah
export function cipratan(x, y, z, n = 14, s = 1) { for (let i = 0; i < n; i++) { const h = rnd() * 6.283, v = (.6 + rnd() * 1.7) * s; E.pt(x + Math.sin(h) * .25, y, z + Math.cos(h) * .25, { vx: Math.sin(h) * v, vz: Math.cos(h) * v, vy: (1.6 + rnd() * 2.8) * s, u: .55 + rnd() * .35, s0: .07, s1: (.16 + rnd() * .22) * s, r: .92, g: .97, b: 1, a: .55, k: 0, g_: 9.5, d: .4 }); } riak(x, z, Math.min(1, .45 * s + .2)); }
let di = null, tl = 0, tn = 0;
export function updateKolam(dt, P) { // ombak kecil dan cipratan mengikuti badan pemain
  const p = P.pos, k = P.mode === 'mobil' ? null : kolamDi(p.x, p.z, p.y); const basah = k && p.y < k.yw - .06; if (basah && !di) { const v = Math.max(0, -(P.vyLalu || 0)); cipratan(p.x, k.yw + .04, p.z, v > 2.5 ? 34 : 8, v > 2.5 ? 1.35 : .7); if (v > 2.5) bunyi('cebur', p); } if (!basah && di && P.v2 > .3) cipratan(p.x, di.yw + .05, p.z, 5, .5); di = basah ? k : null; P.vyLalu = P.vy; if (basah) P.kuyup = 14; else P.kuyup = Math.max(0, (P.kuyup || 0) - dt);
  if (di) { tl -= dt; const v = P.v2; if (tl <= 0) { tl = v > .4 ? .32 : 1.25; riak(p.x + Math.sin(P.h) * .35, p.z + Math.cos(P.h) * .35, v > .4 ? .34 + v * .09 : .14); if (v > .6 && P.mode !== 'renang') { cipratan(p.x, k.yw + .03, p.z, 4, .55); } } } else if (P.kuyup > 0 && !P.mobil && P.tanah && (tn -= dt) <= 0) { tn = .16 + (14 - P.kuyup) * .05; E.pt(p.x + (rnd() - .5) * .4, p.y + .5 + rnd() * .8, p.z + (rnd() - .5) * .4, { vx: 0, vy: 0, vz: 0, u: .4, s0: .03, s1: .035, r: .8, g: .9, b: 1, a: .6, k: 0, g_: 9.8, d: 0 }); }
}
