// Tempat yang bisa dimasuki: memuat ruangan saat pintunya dibuka, cahaya panggang, pantulan, kolider, orang di dalamnya, lalu kembali ke jalan.
import { naik as tanahNaik } from './kontur.js';
import * as THREE from 'three';
import { U, KUAL, pasang } from './inti.js';
import * as Bm from './bumi.js';
import * as Fs from './fisika.js';
import * as Wl from './wilayah.js';
import { GRUP, grup, kendaraan } from './kendaraan.js';
import { P, kam, pindah, pakai } from './pemain.js';
import { hp } from './mutu.js';
import * as Pl from './polisi.js';
import * as UI from './antarmuka.js';
import * as Sr from './suara.js';
export const OX = 6000, OY = 3, OZ = 6000; // letak ruangan: jauh di luar peta, setinggi jalan
export const Dm = { kini: null, sibuk: false, luar: null, titik: [], t: 0, R: null, catat: null, kegiatan: {} };
let G, J = null, mat = null, matK = null, T = null; const simpan = new Map(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), grupR = new THREE.Group(); grupR.name = 'ruang'; const kol = []; let disembunyikan = [], bangun = [];
export const pakaiKegiatan = o => Object.assign(Dm.kegiatan, o);
// ---------- bahan: tekstur larik, cetakan, peta cahaya, dan cermin kotak
const uR = { tRA: { value: null }, tRB: { value: null }, tRP: { value: null }, tRL: { value: null }, tRM: { value: null }, tRW: { value: null }, tLy: { value: null }, uKt0: { value: new THREE.Vector3() }, uKt1: { value: new THREE.Vector3() }, uKtP: { value: new THREE.Vector3() }, uDt: { value: 0 }, uKR: { value: 1 }, uPan: { value: new THREE.Vector4() } };
export const seragam = uR;
const VP = 'attribute vec2 aU,aLm;attribute float aL;attribute vec4 aC,aE;\n#ifdef KEL\nattribute vec4 aFz;varying vec3 vFz;\n#endif\nvarying vec2 vF,vLm;varying vec3 vC;varying vec4 vE;varying float vL,vP;\n', VB = '#include <begin_vertex>\nvL=aL;vF=aU/(aL>15.5?16384.:256.);vLm=aLm;vC=aC.rgb*aC.rgb;vP=aC.a;vE=vec4(aE.rgb*aE.rgb*8.,aE.a*255.);\n#ifdef KEL\nvFz=aFz.rgb*aFz.rgb*8.;\n#endif';
const FP = `#define KOTAKP\nuniform highp sampler2DArray tRA,tRB;uniform sampler2D tRP,tRL,tRM,tRW,tLy;uniform vec3 uKt0,uKt1,uKtP;uniform float uDt,uKR;uniform vec4 uPan;varying vec2 vF,vLm;varying vec3 vC;varying vec4 vE;varying float vL,vP;\n#ifdef KEL\nvarying vec3 vFz;\n#endif\n`;
const warnaR = `
int I=int(vL+.5);vec3 Nw=normalize(vNormal),alb=vC,emi=vec3(0.),nW2=Nw;float kasar=vP,logam=0.;vec3 gr=vE.a<.5?vec3(1.):vE.a<1.5?uG1:vE.a<2.5?uG2:uG3;
if(I<16){vec3 q=vec3(vF,vL),n0=texture(tRB,q).rgb;alb*=texture(tRA,q).rgb;kasar=clamp(n0.z*vP*2.,.05,1.);vec2 k=n0.xy*2.-1.,ax=dFdx(vF),ay=dFdy(vF);vec3 qx=dFdx(vWP),qy=dFdy(vWP);float dt2=ax.x*ay.y-ay.x*ax.y;vec3 T1=normalize((qx*ay.y-qy*ax.y)*sign(dt2)+1e-6),B1=normalize((-qx*ay.x+qy*ax.x)*sign(dt2)+1e-6);k*=1.-smoothstep(7.,22.,jrK)*.8;nW2=normalize(Nw+T1*k.x-B1*k.y);}
else if(I==16)alb*=texture2D(tRP,vF).rgb;
else if(I==18)logam=1.;
else if(I==19){emi=vE.rgb*gr;alb=vec3(0.);kasar=.6;}
else if(I==20){emi=texture2D(tRP,vF).rgb*vE.rgb*gr;alb=vec3(0.);kasar=.25;}
else if(I==21&&uPan.x>.5){vec3 d=normalize(vWP-cameraPosition);vec2 q=vec2(fract((atan(d.x,-d.z)-uPan.y)*.15915494+.5),clamp(.5-(atan(d.y,length(d.xz))-uPan.z)*uPan.w,.004,.996)*.5);vec2 gx=dFdx(q),gy=dFdy(q);gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);emi=mix(textureGrad(tRW,q,gx,gy).rgb*uG1*1.5,textureGrad(tRW,q+vec2(0.,.5),gx,gy).rgb*.8,uMalam);alb=vec3(0.);kasar=.06;}
else if(I==21){vec2 q=vec2(clamp(vF.x,.004,.996)*.5,vF.y);emi=mix(texture2D(tRW,q).rgb*uG1*1.5,texture2D(tRW,q+vec2(.5,0.)).rgb*.8,uMalam);alb=vec3(0.);kasar=.06;}
else if(I==22){vec3 c=texture2D(tLy,vF).rgb;emi=c*vE.rgb;alb=vec3(.01);kasar=.12;}
else if(I==23){vec2 g=vC.r<.5?vec2(vF*8.):vF*vec2(40.,22.),s=floor(g),f=fract(g);float b=floor(uDt),r=h1(s+b*7.3),pl=exp(-3.*fract(uDt));vec3 w;if(vC.r<.5){float h=fract(h1(s*1.7+b)+uT*.03);w=clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);float e=smoothstep(.0,.05,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));emi=w*e*(step(.45,r)*(.35+1.5*pl)+.05)*vE.rgb;alb=vec3(.02);kasar=.10;}
else{float m=floor(mod(uDt/8.,4.));vec2 c=vF*2.-1.;c.x*=1.8;float l=length(c),an=atan(c.y,c.x),v;if(m<.5){float k=vn(vec2(s.x*.6,b*1.7))*.95;v=step(vF.y>.5?1.-vF.y:vF.y,k*.5)*(.5+.5*pl);w=mix(vec3(1.,.15,.45),vec3(.1,.85,.8),vF.y);}else if(m<1.5){v=smoothstep(.12,.0,abs(fract(l*2.2-uDt*.5)-.5)-.1);w=mix(vec3(1.,.55,.1),vec3(.9,.1,.6),fract(l+uT*.1));}else if(m<2.5){v=smoothstep(.2,.9,sin(an*6.+uDt*1.57)*.5+.5)*smoothstep(1.9,.2,l);w=mix(vec3(.2,.5,1.),vec3(.6,.1,1.),l);}else{v=smoothstep(.35,.75,vn(c*2.6+vec2(uDt*.6,0.)));w=mix(vec3(.05,.9,.7),vec3(1.,.8,.2),vn(c*3.-uDt*.4));}emi=w*v*(.35+.9*pl)*vE.rgb*smoothstep(.62,.35,length(f-.5));alb=vec3(.01);kasar=.4;}}
else if(I==24){logam=1.;alb=vec3(.93);kasar=.03;}
diffuseColor.rgb=alb;`;
// cahaya dari peta panggang; tokoh menebarkan bayangan lembut di atasnya
const cahayaR = `
{vec3 E;if(vLm.x>1e-4){E=textureLod(tRL,vLm,0.).rgb;E*=E*8.;}else E=vE.rgb;if(vL>18.5)E=vec3(.6);
#ifdef KEL
vec3 g;if(vLm.x>1e-4){g=textureLod(tRM,vLm,0.).rgb;g*=g*8.;}else g=vFz;if(vL<18.5)E+=g.x*uG1+g.y*uG2+g.z*uG3;
#endif
E*=1.-.62*(1.-bygM)*smoothstep(.1,.9,NL);float tg=.82+.36*clamp(dot(normal,normalize(normalize(vNormal)+vec3(.3,.5,.2))),0.,1.)-.18*0.;
if(uPijar.w>0.){vec3 l=uPijar.xyz-vWP;float d2=dot(l,l);E+=uPijarW*(uPijar.w*(.25+.75*max(dot(normal,l)*inversesqrt(d2+.01),0.))/(1.+d2*.10));}
reflectedLight.directDiffuse=E*albP*tg;reflectedLight.indirectDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);float le=dot(E,vec3(.3,.55,.15));reflectedLight.indirectSpecular*=uKR*mix(1.,clamp(le*.55,.12,1.6),.75*smoothstep(.05,.5,kr));}
`;
function pasangBahan(m, kaca) { return s => { Object.assign(s.uniforms, uR); s.vertexShader = VP + s.vertexShader.replace('#include <begin_vertex>', VB); s.fragmentShader = FP + s.fragmentShader.replace('#include <map_fragment>', warnaR).replace('#include <color_fragment>', '').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kasar;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=logam;').replace('#include <normal_fragment_maps>', 'normal=nW2;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=emi;').replace('#include <aomap_fragment>', cahayaR + (kaca ? 'float fk=1.-NV;fk=fk*fk*fk*fk*fk;diffuseColor.a=clamp(.10+fk*.7,0.,.8);reflectedLight.directDiffuse*=.4;reflectedLight.indirectSpecular*=1.+fk*6.;' : '')); }; }
const bahan = {}; function ambilBahan(kel, kaca) { const k = (kel ? 'k' : '') + (kaca ? 'c' : 'p'); return bahan[k] ||= (() => { const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, transparent: !!kaca, depthWrite: !kaca, side: kaca ? THREE.DoubleSide : THREE.FrontSide }); if (kel) m.defines = { ...m.defines, KEL: '' }; return pasang(m, pasangBahan(m, kaca), 'rg' + k); })(); }
function geo(B, [off, nv, ni, big], kel) { const g = new THREE.BufferGeometry(); let o = off; const at = (n, T_, k, nm) => { g.setAttribute(n, new THREE.BufferAttribute(new T_(B, o, nv * k), k, nm)); o += nv * k * T_.BYTES_PER_ELEMENT; }; const p = new Int16Array(B, o, nv * 4); g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(p, 4), 3, 0)); o += nv * 8; at('aU', Int16Array, 2); at('aLm', Uint16Array, 2, true); const n = new THREE.InterleavedBuffer(new Int8Array(B, o, nv * 4), 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(n, 3, 0, true)); g.setAttribute('aL', new THREE.InterleavedBufferAttribute(n, 1, 3)); o += nv * 4; at('aC', Uint8Array, 4, true); at('aE', Uint8Array, 4, true); if (kel) at('aFz', Uint8Array, 4, true); g.setIndex(new THREE.BufferAttribute(big ? new Uint32Array(B, o, ni) : new Uint16Array(B, o, ni), 1)); return g; }
async function siapTekstur() { if (T) return T; return T = (async () => { const R = G.R, s = KUAL.tek >= 512 ? 512 : 256, k = hp ? .5 : 1, [ra, rb, rp, rw] = await Promise.all([Bm.larik(R, 'ra', 16, s, true), Bm.larik(R, 'rb', 16, s), Bm.tekstur('rp.webp', { srgb: true, w: 2048 * k, h: 1536 * k }), Bm.tekstur('rw.webp', { srgb: true })]); uR.tRA.value = ra; uR.tRB.value = rb; uR.tRP.value = rp; uR.tRW.value = rw; })().catch(e => { T = null; throw e; }); }
const petaL = async (n, o) => { const t = await Bm.tekstur(n, o); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 1; return t; };
// ambil satu ruangan; yang sudah pernah dibuka disimpan paling banyak tiga
const janji = new Map(); function muat(id) { let p = janji.get(id); if (!p) { p = muatR(id).finally(() => janji.delete(id)); janji.set(id, p); } return p; }
// ruangan di dekat pemain dimuat lebih dulu supaya pintunya langsung terbuka
export function dekati(x, z) { if (Dm.kini || Dm.sibuk || janji.size) return; let b = null, bd = 28; for (const q of G.D.K.pintu) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd && !simpan.has(q.r)) { bd = d; b = q; } } if (!b || b.t0 > performance.now() - 20000) return; b.t0 = performance.now(); muat(b.r).then(() => { const k = Dm.kegiatan[b.r]; if (!hp && k?.perlu) return G.siapModel(k.perlu); }).catch(() => { }); }
// gambar khusus rumah: lukisan, karpet, dan layar; dimuat sekali saat rumah pertama dibuka
let gb = null; const siapGambar = () => gb ||= Bm.tekstur('rq.webp', { srgb: true, w: hp ? 1024 : 2048, h: hp ? 768 : 1536 }).then(t => uR.tRP.rumah = t).catch(e => { gb = null; throw e; });
async function muatR(id) {
  J ||= await Bm.ambil('ruang.json', 'json'); await siapTekstur(); const D = J[id]; if (simpan.has(id)) { const r = simpan.get(id); simpan.delete(id); simpan.set(id, r); return r; }
  const [B, L, C, M] = await Promise.all([Bm.ambil('r_' + id + '.bin'), petaL('rl_' + id + '.webp'), petaL('rt_' + id + '.webp'), D.b ? petaL('rm_' + id + '.webp') : null, D.gambar ? siapGambar() : null]), Pn = D.pandang ? await Bm.tekstur('rw_' + (D.pandang[3] || id) + '.webp', { srgb: true, ulang: true }).catch(() => null) : null, g = new THREE.Group(); D.g.forEach((q, i) => { if (!q) return; const m = new THREE.Mesh(geo(B, q, D.b), ambilBahan(D.b, i)); m.scale.setScalar(.001); m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = i ? 5 : 0; g.add(m); });
  const r = { id, D, g, L, C, M, Pn }; simpan.set(id, r); while (simpan.size > 3) { const [k, q] = simpan.entries().next().value; if (k === Dm.kini) break; simpan.delete(k); q.g.traverse(o => o.geometry?.dispose()); q.L.dispose(); q.C.dispose(); q.M?.dispose(); q.Pn?.dispose(); } return r;
}
export const dunia = (x, y, z, o = V()) => o.set(OX + x, OY + y, OZ + z);
export function init(g) { G = Dm.G = g; Dm.grup = grupR; g.scene.add(grupR); grupR.position.set(OX, OY, OZ); grupR.visible = false; }
// ---------- pasang dan bongkar
// penahan yang belum ada di data ruangan: pilar gelanggang, panel meja DJ, TV gantung, etalase: [x, y, z, setengah lebar, setengah tinggi, setengah tebal, putar]
const TAMBAH = { arena: [-6, -2, 2, 6].flatMap(x => [[x, 2.9, 7.86, .13, 2.9, .12, 0], [x, 2.9, -7.86, .13, 2.9, .12, 0]]), kelab: [[0, 1.2, -4.75, 1.25, .5, .38, 0], ...[-2.6, -.27, 2.07, 4.4].map(z => [7.62, 1.6, z, .16, 1.6, .04, 0])], kafe: [[.8, 1.27, -2.57, .36, .16, .23, 0], [3.2, 1.14, -3.96, .13, .2, .15, 0]], toko: [[4.35, 1.21, .82, .22, .2, .21, 0], [5.65, 1.28, -3.75, .22, .3, .21, 0]], butik: [[3.72, 1.19, -1.85, .05, 1.13, .6, 0]], apartemen: [[1.15, 1.05, -2.45, .76, .46, .03, 0], [-4.52, .78, 2.29, .28, .72, .02, 0]], vila: [[1.2, 1.12, -3.2, .88, .53, .03, 0], [-5.95, .78, 2.3, .3, .72, .02, 0]], petak: [[-3.37, .88, 1.89, .25, .6, .04, 0]] };
const tetap = o => o === grupR || o.isLight || o.name.startsWith('o_') || o.userData.dalam || !o.isMesh && !o.isGroup && !o.isLineSegments;
function pasangRuang(r) {
  const D = r.D, [x0, z0, W, L, H] = D.o; Dm.R = r; Dm.kini = r.id; grupR.clear(); grupR.add(r.g); grupR.visible = true; grupR.updateMatrixWorld(true); uR.tRL.value = r.L; uR.tRM.value = r.M; uR.tRP.asli ||= uR.tRP.value; uR.tRP.value = D.gambar ? uR.tRP.rumah : uR.tRP.asli; uR.tRW.asli ||= uR.tRW.value; uR.tRW.value = r.Pn || uR.tRW.asli; if (r.Pn) uR.uPan.value.set(1, D.pandang[0], D.pandang[1], D.pandang[2]); else uR.uPan.value.x = 0; U.uLampuB.value = r.C; U.uWB.value.set(OX + x0, OZ + z0, 1 / W, 1 / (L * (D.b ? 2 : 1))); uR.uKt0.value.set(OX + x0, OY, OZ + z0); uR.uKt1.value.set(OX + x0 + W, OY + H, OZ + z0 + L); uR.uKtP.value.set(OX + (D.pusat?.[0] ?? 0), OY + 1.7, OZ + (D.pusat?.[1] ?? 0));
  const g = grup(GRUP.statis, 0xffff), q = new THREE.Quaternion(), y = V(0, 1, 0), C = Fs.RP.ColliderDesc; for (const [x, y1, z, hx, hy, hz, h] of [...D.kol, ...(TAMBAH[r.id] || [])]) kol.push(Fs.W.createCollider(C.cuboid(hx, hy, hz).setTranslation(OX + x, OY + y1, OZ + z).setRotation(q.setFromAxisAngle(y, h || 0)).setFriction(.5).setCollisionGroups(g))); Fs.W.step();
  disembunyikan = G.scene.children.filter(o => !tetap(o) && o.visible); for (const o of disembunyikan) o.visible = false; bangun = kendaraan.filter(k => k.fisik); for (const k of bangun) k.tidur(); Dm.titik = []; Dm.t = 0; G.dalam = Dm; P.dalam = true; P.tanpaSenjata = !D.senjata;
}
export function bongkar() { if (!Dm.kini) return; Dm.beres?.(); const kg = Dm.kegiatan[Dm.kini]; kg?.selesai?.(); if (hp && kg?.perlu) G.lepasModel(kg.perlu); Dm.titik = []; for (const c of kol) Fs.W.removeCollider(c, false); kol.length = 0; grupR.clear(); grupR.visible = false; for (const o of disembunyikan) o.visible = true; disembunyikan = []; Dm.kini = Dm.R = null; G.dalam = null; P.dalam = P.tanpaSenjata = P.damai = false; Wl.pulihkan(); G.L.siapP = false; G.L.adaSekitar = false; G.L.tl = -99; G.L.pusat.x = G.L.pusatT.x = 1e9; G.L.paksaJ = true; G.L.atur.jauh = 380; G.PB.last.x = 1e9; Sr.dalam(null); if (G.PP) G.PP.baru = true; }
const tunggu = d => new Promise(r => setTimeout(r, d * 1000));
export async function masuk(id, tempat, o = {}) {
  if (Dm.sibuk || Dm.kini || P.mode !== 'kaki') return false; Dm.sibuk = true; G.kunci = true; Sr.bunyi('pintub'); const catat = G.catatTempat?.(); await UI.gelap(1, .32); let r; try { const t0 = setTimeout(() => UI.muatTempat?.(true), 700); try { r = await muat(id); } finally { clearTimeout(t0); UI.muatTempat?.(false); } } catch (e) { console.warn(e); await UI.gelap(0, .3); G.kunci = false; Dm.sibuk = false; UI.pesan('Tempat ini belum bisa dibuka. Periksa sambungan internet.'); return false; }
  Dm.tempat = tempat; Dm.luar = { x: tempat.x, y: P.pos.y, z: tempat.z, h: tempat.h ?? P.h + Math.PI }; Dm.catat = catat || { x: +P.pos.x.toFixed(2), y: +P.pos.y.toFixed(2), z: +P.pos.z.toFixed(2), h: +(P.h).toFixed(3), n: 100, hj: 0, hujan: 0 }; pasangRuang(r); const m = r.D.t.masuk[0]; pindah(OX + m[0], OY + .03, OZ + m[2], m[3]); kam.pitch = -.12; Dm.senjata = P.senjata; if (P.senjata !== 'tangan' && !r.D.senjata) pakai('tangan'); const kg = Dm.kegiatan[id]; if (kg?.perlu) await Promise.race([G.siapModel(kg.perlu), tunggu(4)]); try { kg?.siap?.(r.D, o); } catch (e) { console.error(e); }
  G.L.scene.environmentIntensity = 0; cahaya(G.L); G.L.scene.environmentIntensity = 0; G.L.ruang(uR.uKtP.value, G.scene.children.filter(q => q !== grupR && !q.isLight)); Sr.dalam(r.D.suara || 'ruang', r.D.suaraK ?? .5); if (G.PP) G.PP.baru = true; await tunggu(.12); G.kunci = false; Dm.sibuk = false; UI.tempatBaru?.(tempat.nama); await UI.gelap(0, .45); return true;
}
export async function keluar() {
  if (Dm.sibuk || !Dm.kini || P.acara) return; Dm.sibuk = true; G.kunci = true; Sr.bunyi('pintub'); await UI.gelap(1, .32); const L = Dm.luar, lb = Dm.bintang || 0, sj = Dm.senjata; bongkar(); if (sj !== 'tangan' && P.senjata === 'tangan' && P.punya[sj] && !lb) pakai(sj); Fs.segarkan(L.x, L.z, true); pindah(L.x, Fs.lantai(L.x, L.z, L.y && Math.abs(L.y - 3 - tanahNaik(L.x, L.z)) < 9 ? L.y + 1 : 5 + tanahNaik(L.x, L.z)) + .04, L.z, L.h); for (const k of bangun) if (!k.dibuang && !k.lalu && !k.supir && Math.hypot(k.pos.x - L.x, k.pos.z - L.z) < 60) k.hidup(); bangun = []; G.segarLuar?.(); Dm.bintang = 0; if (lb) Pl.naikkan(lb); await tunggu(.12); G.kunci = false; Dm.sibuk = false; await UI.gelap(0, .45);
}
// ---------- cahaya ruangan menggantikan matahari
export function cahaya(L) {
  const D = Dm.R.D, k = D.kunci || [.2, 1, .2, .9, .8, .7], W = L.warna, m = U.uMalam.value, n = D.nada || [1, 1, 1]; U.uKab.value.z = 0; U.uKilat.value = 0; U.uArah.value.set(k[0], k[1], k[2]).normalize(); L.arah.copy(U.uArah.value); U.uSM.value.set(0, -1, 0); { const r = (k[3] + k[4] + k[5]) / 3, w = v => (v + (r - v) * .28) * .86; U.uWM.value.setRGB(w(k[3]), w(k[4]), w(k[5])); } U.uByN.value.x = KUAL.bay * .40; /* bayangan lampu ruangan lebih lunak */ L.L[0].color.copy(U.uWM.value); U.uLampuK.value = 1; U.uWB2.value.x = 8 * (D.tokoh ?? .62); U.uWB2.value.y = D.b ? 1 : 0; U.uWB2.value.w = 2 / (Dm.R.C?.image?.height || 64); /* tepi peta cahaya rumah: jangan membaca separuh bawahnya, itu bukan warna */ U.uWB2.value.z = Dm.rapat || 0; /* di dekat dinding cahaya diambil dari titik yang lebih dekat, supaya tidak terbaca dari balik dinding */ L.scene.environmentIntensity = .58; uR.uKR.value = 2 * (D.pantul ?? 1); L.ekspos = (D.ekspos ?? 1) * (Dm.redup ?? 1); W.sorot.setRGB(...n); W.teduh.setRGB(1, 1, 1); if (!D.kel1) { const s = Math.max(0, Math.min(1, (L.elev + 4) / 26)) * (1 - G.hujan * .5); U.uG1.value.setRGB(.05 + 1.05 * s, .06 + 1.0 * s, .09 + .95 * s); } L.atur.jauh = 0; L.atur.dekat = KUAL.bay > 1500 ? 9 : 7.5; L.atur.tengah = 14; L.u.uMat.value = 0;
}
export function update(dt, boleh) {
  Dm.t += dt; uR.uDt.value += dt * 2.0667; Dm.langkah?.(dt, boleh); const K = Dm.kegiatan[Dm.kini]; K?.update?.(dt, boleh); // 124 ketukan per menit
  if (Pl.S.level && !Dm.bintang && (Dm.sembunyi = (Dm.sembunyi || 0) + dt) > 10 + Pl.S.level * 7) { Dm.sembunyi = 0; Pl.bersih(); }
}
