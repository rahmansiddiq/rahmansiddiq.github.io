// Polesan bahan dan cahaya (uji skill desain-realistis). Berdiri sendiri: menambah baris ke shader yang sudah ada lewat kait POLES.f di inti.js.
// KUAL.poles: 0 = mati (Hemat, Rendah), 1 = ringan (Sedang), 2 = penuh (Tinggi, Ultra). Tidak menambah tahap gambar maupun panggilan gambar.
import * as THREE from 'three';
import { U, KUAL, POLES } from './inti.js';
import { GL_ANGIN } from './angin.js';
const uKaus = { value: null };
// jaring cahaya air: sinar matahari dibelokkan permukaan bergelombang lalu dikumpulkan di dasar (dihitung, bukan pola siap pakai). Kotak 256 yang bisa diulang
function buatKaus(n = 256) {
  const G = [], a = new Float32Array(n * n), P = Math.PI * 2; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const t = r() * P, f = 1.2 + 4.6 * r(), x = Math.round(Math.cos(t) * f), y = Math.round(Math.sin(t) * f); if (x || y) G.push([x * P, y * P, r() * P, .0105 / Math.pow(Math.hypot(x, y), 1.55)]); }
  const m = n * 2, C = G.map(([x, y, p]) => { const cx = new Float32Array(m), sx = new Float32Array(m), cy = new Float32Array(m), sy = new Float32Array(m); for (let i = 0; i < m; i++) { const u = i / m; cx[i] = Math.cos(x * u + p); sx[i] = Math.sin(x * u + p); cy[i] = Math.cos(y * u); sy[i] = Math.sin(y * u); } return [cx, sx, cy, sy]; });
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { let dx = 0, dy = 0; for (let k = 0; k < G.length; k++) { const c = C[k], v = (c[1][i] * c[2][j] + c[0][i] * c[3][j]) * G[k][3]; dx += v * G[k][0]; dy += v * G[k][1]; } const X = (i / m + dx) * n, Y = (j / m + dy) * n, x = Math.floor(X), y = Math.floor(Y), u = X - x, v = Y - y, q = n - 1; a[(y & q) * n + (x & q)] += (1 - u) * (1 - v); a[(y & q) * n + (x + 1 & q)] += u * (1 - v); a[(y + 1 & q) * n + (x & q)] += (1 - u) * v; a[(y + 1 & q) * n + (x + 1 & q)] += u * v; }
  const o = new Uint8Array(n * n); for (let i = 0; i < o.length; i++) o[i] = Math.min(255, Math.sqrt(a[i] / 4 / 6) * 255); // akar: garis tipis tetap halus dalam 8 bit
  const t = new THREE.DataTexture(o, n, n, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
// lambung kapal: data memberi tiap bidang arah sendiri (patah 16 derajat di sudut haluan), jadi pantulan ikut patah 32 derajat. Titik yang berimpit dirata-rata kalau bedanya di bawah 40 derajat.
// Dipanggil sekali per petak saat dimuat, dari geo() di bumi.js. Kaca dan sudut tajam tidak tersentuh.
export function haluskanLambung(g) {
  const p = g.attributes.position.data.array, n = g.attributes.normal.data.array, c = g.attributes.aC.data.array, T = new Map(), nv = p.length >> 2;
  for (let i = 0, k = 0; i < nv; i++, k += 4) { const r = c[k] * c[k], h = c[k + 1] * c[k + 1], b = c[k + 2] * c[k + 2]; if (n[k + 3] !== 13 || b < 5000 || b > 13000 || b < r * 2.4 || b < h * 2 || Math.abs(n[k + 1]) > 64) continue; const q = p[k] + ',' + p[k + 1] + ',' + p[k + 2], a = T.get(q); if (a) a.push(k); else T.set(q, [k]); }
  for (const a of T.values()) { if (a.length < 2) continue; const N = a.map(k => { const x = n[k], y = n[k + 1], z = n[k + 2], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }); a.forEach((k, i) => { let x = 0, y = 0, z = 0; const A = N[i], U_ = []; for (const B of N) if (A[0] * B[0] + A[1] * B[1] + A[2] * B[2] > .766 && !U_.some(C => C[0] * B[0] + C[1] * B[1] + C[2] * B[2] > .9995)) { U_.push(B); x += B[0]; y += B[1]; z += B[2]; } const l = Math.hypot(x, y, z); n[k] = Math.round(x / l * 127); n[k + 1] = Math.round(y / l * 127); n[k + 2] = Math.round(z / l * 127); }); }
}
const KAUS = 'uniform sampler2D uKaus;\n';
export const hilang = []; // jangkar yang tidak ditemukan (kalau berkas lain berubah), untuk pemeriksaan
const tukar = (s, a, b, nm) => { if (!s.fragmentShader.includes(a)) { if (!hilang.includes(nm)) { hilang.push(nm); console.warn('poles: jangkar tidak ditemukan', nm); } return; } s.fragmentShader = s.fragmentShader.replace(a, () => b); };
const depan = (s, t) => { s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', () => '#include <fog_pars_fragment>\n' + t); }; // sesudah seragam bersama
const TANAH = k => k === 'tn' || k === 'tb';
export const TEKNIK = {
  // roughness map: cat, gelcoat, dan kaca gelap mengilap; bagian lain setengah kusam dengan bekas aus
  cat: { min: 1, f(k, s) { if (TANAH(k)) tukar(s, 'else{alb=vC*(.90+.16*vn(vWP.xz*1.7+vWP.y*2.3));kasar=.48;}', `else{float mx=max(vC.r,max(vC.g,vC.b)),au=vn(vec2((vWP.x+vWP.z)*2.1,vWP.y*1.9)),hl=vn(vec2((vWP.x-vWP.z)*9.,vWP.y*11.));alb=vC*(.92+.10*au);alb*=1.-.40*smoothstep(.45,.95,mx);kasar=.38+.16*au*au+.08*hl;
float kg=smoothstep(.20,.12,mx)*step(vC.r*1.6,vC.b);
#ifdef SSR
kasar=mix(kasar,.07+.05*hl,kg);alb*=1.-.45*kg*(1.-.8*uMalam);
#else
kasar=mix(kasar,.30+.05*hl,kg);alb*=1.-.20*kg;
#endif

if(abs(Nw.y)<.6&&jr<90.){float ls=smoothstep(.62,.92,vn(vec2((vWP.x+vWP.z)*3.3,vWP.y*.23))*.7+.3*au)*(1.-kg);alb*=1.-.20*ls*vec3(.8,1.,1.25);kasar+=.18*ls;}\nif(Nw.y<-.5)kasar=max(kasar,.55);}`, 'cat'); } },
  // procedural noise dan garis muka air: kaki dermaga, lambung, dan turap menyatu dengan laut
  garisair: { min: 1, f(k, s) { if (TANAH(k)) tukar(s, 'if((md||I==2||I==4)&&vWP.y<.5&&Nw.y>.25){', `if(!md&&I!=2&&I!=4&&vKh<.4&&vWP.y<1.4&&vWP.y>-4.){float wl=vWP.y+(vn(vec2((vWP.x+vWP.z)*.8,3.))-.5)*.16+(vn(vec2((vWP.x-vWP.z)*5.,vWP.y*5.))-.5)*.10,lb=smoothstep(.95,.55,wl),lm_=smoothstep(.62,.18,wl);alb=mix(alb*(1.-.50*lb),alb*vec3(.07,.085,.045)+vec3(.006,.010,.004),lm_*.94);kasar=mix(kasar,.18,lb);}
if((md||I==2||I==4)&&vWP.y<.5&&Nw.y>.25){`, 'garisair'); } },
  // batu lantai: tiap ubin beda warna dan kilap, noda dan jalur aus besar supaya tidak terlihat berulang
  ubin: { min: 1, f(k, s) { if (TANAH(k)) tukar(s, 'nW2=normalize(Nw+vec3(k.x,0.,-k.y));if(I==0){', `nW2=normalize(Nw+vec3(k.x,0.,-k.y));
if(I==11||I==1||I==5||I==10){float n6=I==11?6.:I==1?12.:I==5?2.:12.;vec2 sb=floor(uv*n6);float hs=h1(sb+3.7),dkt=1.-smoothstep(30.,110.,jr),bs=vn(xz*.021+5.)*.6+vn(xz*.055+31.)*.4,nd=smoothstep(.60,.80,vn(xz*.42+11.)*.6+vn(xz*1.7)*.4),au=smoothstep(.35,.75,vn(xz*.16+71.));alb*=(1.+(hs-.5)*.20*dkt)*mix(.80,1.14,bs)*(1.-.22*nd);alb=mix(alb,alb*vec3(1.05,.99,.90),bs);kasar=clamp(mix(kasar,kasar*.52,au*.8)+(hs-.5)*.16*dkt+.10*nd,.14,1.);nW2=normalize(mix(nW2,Nw,au*.35)+vec3(hs-.5,0.,fract(hs*7.)-.5)*.022*dkt);}
if(I==0){`, 'ubin'); } },
  // angin di rumput yang jauh: hembusan yang sama dengan pohon dan rumput dekat terlihat berjalan di lapangan
  ombakrumput: { min: 1, f(k, s) { if (k !== 'tn') return; depan(s, 'uniform float uAng;' + GL_ANGIN); tukar(s, 'if(uBasah>.01&&Nw.y>.5){float g=', 'if(I==2&&Nw.y>.5){float ga=gs(xz);alb*=mix(1.,.86+.42*ga,smoothstep(6.,26.,jr)*(1.-smoothstep(160.,420.,jr)));}\nif(uBasah>.01&&Nw.y>.5){float g=', 'ombakrumput'); } },
  // emissive bloom: inti lampu hampir putih, pendarnya hangat
  lampu: { min: 1, f(k, s) { if (k === 'tb' || k === 'tn') { if (s.fragmentShader.includes('emi+=alb*vS*.001*uLampuK*vec3(1.,.90,.76);')) tukar(s, 'emi+=alb*vS*.001*uLampuK*vec3(1.,.90,.76);', 'float tL=vS*.001;emi+=alb*min(tL,1.9)*uLampuK*mix(vec3(1.,.90,.76),vec3(1.,.80,.60),smoothstep(1.5,4.,tL));', 'lampu'); if (s.fragmentShader.includes('emi=vC*uLampuK*5.;')) tukar(s, 'emi=vC*uLampuK*5.;', 'emi=vC*uLampuK*1.9*vec3(1.,.82,.62);', 'lampu14'); } } },
  // air: kilau tidak berbintik, puncak ombak tembus cahaya, buih berenda, malam lebih gelap
  air: { min: 1, f(k, s) { if (k !== 'ar') return; s.uniforms.uKaus = uKaus; depan(s, KAUS);
    tukar(s, 'diffuseColor.rgb=mix(cr,vec3(.86,.9,.9),bu);', `float rd=texture2D(uKaus,w*.11+n*.05+uT*.006).r,rd2=texture2D(uKaus,w*.37-n*.04).r;bu*=mix(1.,smoothstep(.22,.62,rd*.75+rd2*.35),.85*smoothstep(1.,.55,bu)+.25);
float pc_=smoothstep(.42,.80,a.z*.45+c.z*.35+b.z*.20),bl=max(dot(-Vd,normalize(uSM+nW2*.35)),0.);cr*=mix(1.,.42,uMalam);cr+=vec3(.010,.115,.095)*(uWM*.30+uHor*.12)*pc_*(.16+bl*bl*bl*1.3)*(1.-uMalam);
diffuseColor.rgb=mix(cr,vec3(.80,.86,.87)*mix(1.,.40,uMalam),bu);vec2 dv=fwidth(n);float rV=min(dot(dv,dv)*.35,.16);`, 'air');
    tukar(s, '#include <aomap_fragment>', THREE.ShaderChunk.aomap_fragment.replace('La*F0_*((1.-kr)*.8)', 'La*F0_*.12'), 'airlampu');
    tukar(s, 'n*=mix(.9,.34,smoothstep(30.,900.,jr))*(1.+uBasah*.5);', 'n*=mix(.9,.34,smoothstep(30.,900.,jr))*(1.+uBasah*.5)*mix(.40,1.,smoothstep(14.,75.,e));', 'teduh');
    tukar(s, 'mix(.07+.10*smoothstep(80.,900.,jr),.7,bu)', 'sqrt(pow(mix(.07+.10*smoothstep(80.,900.,jr),.7,bu),2.)+rV)', 'airkasar'); } },
  // batang berbuku dan berserat, daun berlilin dengan warna yang tidak seragam
  pohon: { min: 1, f(k, s) { if (k !== 'dn') return; tukar(s, 'diffuseColor.rgb=c1;', `float hB=0.;if(dn>.5){float vr=vn(vWP.xz*.9+vWP.y*.7);c1=mix(c1,c1*vec3(1.16,1.05,.74),.55*vr)*(.84+.30*vr);}else hB=dot(q.rgb,vec3(.33))*.045;diffuseColor.rgb=c1;`, 'pohon');
    tukar(s, 'vec3 normal=normalize(vNormal);', `vec3 normal=normalize(vNormal);if(dn<.5&&jrK<45.){vec3 px_=dFdx(vWP),py_=dFdy(vWP),r1=cross(py_,normal),r2=cross(normal,px_);float dt=dot(px_,r1);vec3 g=sign(dt)*(dFdx(hB)*r1+dFdy(hB)*r2);normal=normalize(abs(dt)*normal-g*(1.-smoothstep(20.,45.,jrK)));}`, 'batang');
    tukar(s, 'reflectedLight.directSpecular*=.30;reflectedLight.indirectSpecular*=.18;', 'reflectedLight.directSpecular*=.50;reflectedLight.indirectSpecular*=.20;', 'lilin'); } },
  // fasad: noda tetes dan perubahan warna yang tidak ikut pola tekstur, percikan tanah di kaki dinding
  fasad: { min: 1, f(k, s) { if (k !== 'gd') return; tukar(s, 'float tinggi=vF.y;diffuseColor.rgb=dasar;', `if(wk<.5&&atp<.5){float uk=dot(vWP,Tw),dk=vWP.y-vKh,jf=1.-smoothstep(120.,320.,jr),b1=vn(vec2(uk*.045+3.,vWP.y*.035))*.6+vn(vec2(uk*.17,vWP.y*.11))*.4,tt=smoothstep(.55,.85,vn(vec2(uk*1.15,vWP.y*.07))*.65+vn(vec2(uk*4.3,vWP.y*.21))*.35),kk=smoothstep(1.7,.0,dk+(vn(vec2(uk*.9,1.))-.5)*1.1);dasar*=mix(.84,1.10,b1)*(1.-.24*tt*jf);dasar=mix(dasar,dasar*vec3(.58,.52,.44),kk*.65);kasar=clamp(kasar+.10*tt,.0,1.);}
dasar*=1.-.22*smoothstep(.5,.95,max(dasar.r,max(dasar.g,dasar.b)))*(1.-wk);float tinggi=vF.y;diffuseColor.rgb=dasar;`, 'fasad'); } },
  // fresnel rim light: tepi orang dan kendaraan mengambil warna cakrawala di belakangnya, atau warna lampu saat malam
  tepi: { min: 1, f(k, s) { if (!/^(og|og0|kd)$/.test(k)) return; tukar(s, '#include <opaque_fragment>', `{float rt=1.-NV;rt*=rt;rt*=rt;vec3 dB=normalize(vec3(-Vd.x,.02,-Vd.z));float vl=visL(vWP+normal*1.5);outgoingLight+=(cakra(dB)*.60*vl+uWM*max(dot(dB,uArah),0.)*.10*bygM+lampuL(vWP).rgb*uLampuK*.13)*rt*mix(vec3(1.),diffuseColor.rgb*3.,.6)*smoothstep(-.35,.35,normal.y+.35);}
#include <opaque_fragment>`, 'tepi'); } },
  // volumetric fog: jarak terbaca, warna diambil dari cakrawala
  jauh: { min: 1, f(k, s) { if (k !== 'kc') tukar(s, '#include <fog_fragment>', `#include <fog_fragment>
#ifdef USE_FOG
{vec3 dj=vWP-cameraPosition;float lj=length(dj);gl_FragColor.rgb=mix(gl_FragColor.rgb,cakra(normalize(vec3(dj.x,max(dj.y,0.),dj.z))),(1.-exp(-max(lj-120.,0.)*.00042))*exp(-max(vWP.y,0.)*.004)*(1.-.6*uMalam));}
#endif`, 'jauh'); } },
};
export const saring = { hanya: null }; // untuk uji: Set nama teknik yang dinyalakan
export function pasangPoles() { // tekstur buih baru dibuat kalau polesannya memang menyala
  POLES.f = (k, s) => { const p = KUAL.poles || 0; if (!p) return; uKaus.value ||= buatKaus(); for (const n in TEKNIK) if (TEKNIK[n].min <= p && (!saring.hanya || saring.hanya.has(n))) TEKNIK[n].f(k, s); };
}
