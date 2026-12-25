// Ikan, joran, reel, dan umpan 3D.
import * as THREE from 'three';
import {penampang} from './pegang.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const C=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const TIER={biasa:['Biasa','#9fb0b3',1],langka:['Langka','#4fb8e8',2],epik:['Epik','#b48bff',3],legendaris:['Legendaris','#ffc23d',4],mitos:['Mitos','#ff6b5e',5]};
// tinggi: tebal badan / panjang; ekor: garpu, bulan, kipas
// baru:1 ikan tambahan (tidak mengurangi peluang ikan yang dicari cerita), dasar:1 ikan dasar, tidak melompat
export const IKAN={
 kerapu:{n:'Kerapu macan',r:'biasa',kg:[1,9],cm:[35,95],t:.34},
 kakap:{n:'Kakap merah',r:'biasa',kg:[1,8],cm:[30,85],t:.37},
 barakuda:{n:'Barakuda',r:'langka',kg:[3,20],cm:[70,160],t:.15},
 gt:{n:'Giant trevally',r:'epik',kg:[8,48],cm:[70,150],t:.38},
 tenggiri:{n:'Tenggiri',r:'biasa',kg:[2,18],cm:[60,150],t:.17},
 tuna:{n:'Tuna sirip kuning',r:'epik',kg:[15,95],cm:[90,200],t:.28},
 marlin:{n:'Marlin biru',r:'legendaris',kg:[80,380],cm:[210,420],t:.19},
 mahi:{n:'Mahi-mahi',r:'langka',kg:[4,24],cm:[70,150],t:.27},
 tarpon:{n:'Tarpon',r:'legendaris',kg:[25,120],cm:[120,230],t:.26},
 kod:{n:'Kod Atlantik',r:'biasa',kg:[2,25],cm:[50,130],t:.23,dasar:1},
 salmon:{n:'Salmon Atlantik',r:'langka',kg:[3,22],cm:[60,125],t:.23},
 halibut:{n:'Pollock emas',r:'epik',kg:[4,18],cm:[60,110],t:.25},
 trout:{n:'Trout pelangi',r:'biasa',kg:[1,9],cm:[30,80],t:.24},
 pike:{n:'Pike utara',r:'langka',kg:[3,18],cm:[60,130],t:.16},
 tembaga:{n:'Lake trout raksasa',r:'legendaris',kg:[15,32],cm:[95,135],t:.26},
 piranha:{n:'Piranha merah',r:'biasa',kg:[1,3],cm:[20,38],t:.56},
 bass:{n:'Peacock bass',r:'langka',kg:[2,12],cm:[40,85],t:.33},
 arapaima:{n:'Arapaima',r:'legendaris',kg:[50,200],cm:[150,300],t:.17},
 mas:{n:'Ikan mas',r:'biasa',kg:[2,16],cm:[40,95],t:.34},
 koi:{n:'Koi emas purba',r:'mitos',kg:[18,40],cm:[90,130],t:.32},
 sunu:{n:'Kerapu sunu',r:'langka',kg:[2,14],cm:[40,100],t:.29},
 kakatua:{n:'Ikan kakatua',r:'biasa',kg:[.6,6],cm:[30,75],t:.31,baru:1},
 cakalang:{n:'Cakalang',r:'biasa',kg:[2,12],cm:[45,85],t:.26,baru:1},
 layaran:{n:'Ikan layaran',r:'epik',kg:[18,65],cm:[170,280],t:.13,baru:1},
 redfish:{n:'Redfish Atlantik',r:'langka',kg:[1,7],cm:[35,75],t:.30,baru:1},
 halibutat:{n:'Halibut Atlantik',r:'legendaris',kg:[20,150],cm:[110,220],t:.31,baru:1,dasar:1},
 brook:{n:'Trout bintik',r:'biasa',kg:[.3,2.5],cm:[25,55],t:.22,baru:1},
 arowana:{n:'Arwana perak',r:'langka',kg:[1,5],cm:[50,90],t:.17,baru:1},
 redtail:{n:'Lele ekor merah',r:'epik',kg:[8,44],cm:[70,130],t:.21,baru:1,dasar:1},
 ekorkuning:{n:'Kakap ekor kuning',r:'langka',kg:[.5,4],cm:[35,75],t:.22,baru:1},
 permit:{n:'Permit',r:'epik',kg:[4,25],cm:[55,110],t:.38,baru:1},
 lmb:{n:'Bass mulut lebar',r:'langka',kg:[1,10],cm:[35,73],t:.27,baru:1},
 lele:{n:'Lele raksasa Biwa',r:'epik',kg:[6,17],cm:[80,118],t:.15,baru:1,dasar:1},
 barramundi:{n:'Barramundi',r:'epik',kg:[4,35],cm:[60,130],t:.27,baru:1},
 emperor:{n:'Red emperor',r:'langka',kg:[2,18],cm:[40,95],t:.37,baru:1}};
// Bentuk dan kulit tiap jenis diolah dari pindaian ikan asli oleh sumber/ikan (lihat LISENSI.txt), lalu dimuat saat dibutuhkan.
const TLi=new THREE.TextureLoader(),memo={},antre={};
const pecah=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
function susunG(m,b){const n=m.v,t=m.t;let o=0;const p=new Int16Array(b,o,n*3);o+=n*6;const u=new Uint16Array(b,o,n*2);o+=n*4;const ix=new Uint16Array(b,o,t*3);o+=t*6;const N=new Int8Array(b,o,n*3),P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=p[i]*m.sk;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('uv',new THREE.BufferAttribute(u,2,true));g.setIndex(new THREE.BufferAttribute(ix,1));return g}
// Tulang punggung melengkung utuh, kepala kaku. uL: kuat ayunan, fase, lengkung badan (C), lemas ke bawah. s: 0 moncong, 1 ujung ekor
const TULANG=`uniform vec4 uL;
float sudutI(float s){float e=max(0.,s-.16);return uL.x*e*(.55+1.5*e)*sin(uL.y-s*4.6)*2.1+uL.z*(smoothstep(.12,.95,s)-.36);}
vec2 garisI(float s){float a=.36,h=(s-a)/9.;vec2 p=vec2(0.);for(int i=0;i<9;i++){float k=sudutI(a+h*(float(i)+.5));p+=vec2(cos(k),sin(k))*h;}return p;}`;
function lentur(m,u,kulit,air){m.onBeforeCompile=s=>{s.uniforms.uL=u;if(kulit)Object.assign(s.uniforms,air);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+TULANG)
  .replace('#include <beginnormal_vertex>','float sI=.5-position.x,kI=sudutI(sI),cI=cos(kI),nI=sin(kI);vec3 objectNormal=vec3(normal.x*cI+normal.z*nI,normal.y,normal.z*cI-normal.x*nI);')
  .replace('#include <begin_vertex>',(kulit?'':'float sI=.5-position.x,kI=sudutI(sI),cI=cos(kI),nI=sin(kI);')+'vec2 gI=garisI(sI);vec3 transformed=vec3(.14-gI.x+position.z*nI,position.y-uL.w*(sI-.45)*(sI-.45),gI.y+position.z*cI);');
  if(kulit){s.vertexShader='varying float yI;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nyI=(modelMatrix*vec4(transformed,1.)).y;');s.fragmentShader='varying float yI;uniform vec4 uAir;uniform vec2 uAirY;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>','if(uAir.w>.5){float dI=max(0.,uAirY.x-yI);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(mix(uAir.rgb,vec3(dot(uAir.rgb,vec3(.3,.6,.1))),.45)*.5,gl_FragColor.rgb*.62*vec3(exp(-dI*.3),exp(-dI*.13),exp(-dI*.13)),exp(-dI*uAirY.y)),smoothstep(0.,.12,dI));}\n#include <tonemapping_fragment>')}
  if(kulit)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','vec3 pN=texture2D(normalMap,vNormalMapUv).rgb;float mtI=smoothstep(.93,.99,pN.b);float roughnessFactor=mix(mix(.62,roughness,pN.b),.08,mtI);').replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*pN.b*(1.-mtI);')
   .replace('#include <normal_fragment_maps>','vec2 pX=(pN.rg*2.-1.)*normalScale;normal=normalize(tbn*vec3(pX,sqrt(max(.05,1.-dot(pX,pX)))));')};m.customProgramCacheKey=()=>'ikan3'+kulit;return m}
export function siapIkan(k){if(!IKAN[k])return Promise.resolve();return antre[k]??=(async()=>{const[a,t,n]=await Promise.all([import(`../data/ikan/${k}.js`),TLi.loadAsync(`tex/ikan/${k}.webp`),TLi.loadAsync(`tex/ikan/${k}-n.webp`)]);
  await Promise.all([t,n].map(x=>x.image.decode?.().catch(()=>{})));t.colorSpace=THREE.SRGBColorSpace;for(const x of[t,n]){x.flipY=false;x.anisotropy=x==t?8:4}const u={value:new THREE.Vector4},air={uAir:{value:new THREE.Vector4},uAirY:{value:new THREE.Vector2}},o=IKAN[k];
  const M=[lentur(new THREE.MeshPhysicalMaterial({map:t,normalMap:n,roughness:o.ks??.4,metalness:o.kl??.12,clearcoat:.42,clearcoatRoughness:.2,envMapIntensity:.9,side:2}),u,1,air)];M[0].shadowSide=2;
  const bay=lentur(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:2}),u,0);memo[k]={g:[susunG(a.m,pecah(a.b64))],M,u,air,bay,m:a.m,pp:penampang(a.pp),T:[t,n]};
  return memo[k]})().catch(e=>{delete antre[k];throw e})}
// lepaskan ikan spot lain dari memori
export function sisaIkan(L){for(const k in memo)if(!L.includes(k)){const a=memo[k];a.g.forEach(g=>g.dispose());a.M.forEach(m=>m.dispose());a.bay.dispose();a.T.forEach(t=>{t.dispose();t.image=null});delete memo[k];delete antre[k]}}
// panjang 1 satuan dari moncong ke ujung ekor, kepala ke +x
export function ikan(k){const G=new THREE.Group(),isi=()=>{const a=memo[k];if(!a||G.children.length)return;const x=new THREE.Mesh(a.g[0],a.M[0]);x.castShadow=x.receiveShadow=true;x.customDepthMaterial=a.bay;x.layers.enable(2);G.add(x);G.userData.uL=a.u.value.set(0,0,0,0);a.air.uAir.value.w=0;G.userData.air=(c,y,k)=>{a.air.uAir.value.set(c.r,c.g,c.b,1);a.air.uAirY.value.set(y,k)};G.userData.m=a.m;G.userData.pp=a.pp;const b=a.g[0].boundingBox||(a.g[0].computeBoundingBox(),a.g[0].boundingBox);G.userData.atas=b.max.y;G.userData.bawah=b.min.y};
  if(memo[k])isi();else siapIkan(k).then(isi,()=>{});return G}

const std=(c,r=.4,m=0,e={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...e});
export const JORAN={
 bambu:{n:'Bambu kampung',r:'biasa',h:0,L:2.4,kuat:12,jarak:18,rasa:3,c:'#b08a3f',g:'#6d4a1f',c2:'#4a3416'},
 fiber:{n:'Fiber Pesisir 2.4',r:'biasa',h:650,L:2.5,kuat:22,jarak:26,rasa:4,c:'#23475a',g:'#2a2a2a',c2:'#d5dde0'},
 karbon:{n:'Karbon Ombak 2.7',r:'langka',h:2400,L:2.7,kuat:42,jarak:36,rasa:6,c:'#181c20',g:'#1c1c1c',c2:'#2ea3d6'},
 trolling:{n:'Trolling Samudra',r:'epik',h:7800,L:2.2,kuat:110,jarak:30,rasa:5,c:'#2a1640',g:'#101010',c2:'#a77bff'},
 titan:{n:'Titanium Badai',r:'legendaris',h:19500,L:2.8,kuat:190,jarak:46,rasa:8,c:'#8d9499',g:'#3a1a10',c2:'#ffb21f'},
 poseidon:{n:'Taring Laut Purba',r:'mitos',h:52000,L:3,kuat:360,jarak:58,rasa:10,c:'#5e1210',g:'#1a0a0a',c2:'#ff6b4a'}};
export const REEL={
 r1000:{n:'Teluk 1000',r:'biasa',h:0,tarik:4,cepat:1,c:'#5a6266',c2:'#22272a'},
 r3000:{n:'Teluk 3000',r:'biasa',h:900,tarik:8,cepat:1.15,c:'#c8ced1',c2:'#1d2a30'},
 r5000:{n:'Karang 5000 SW',r:'langka',h:3600,tarik:15,cepat:1.35,c:'#1a1f23',c2:'#2ea3d6'},
 r8000:{n:'Palung 8000',r:'epik',h:9800,tarik:24,cepat:1.5,c:'#3a2658',c2:'#cdb6ff'},
 r14000:{n:'Raja Palung 14000',r:'legendaris',h:24000,tarik:35,cepat:1.8,c:'#c58a18',c2:'#17120a'}};
export const SENAR={
 mono:{n:'Mono 12 lb',r:'biasa',h:0,lb:12,c:'#cfe3e6'},fluoro:{n:'Fluorokarbon 30 lb',r:'biasa',h:450,lb:30,c:'#f3f6ee'},
 pe:{n:'PE X8 60 lb',r:'langka',h:1900,lb:60,c:'#9be04a'},pe12:{n:'PE X12 130 lb',r:'epik',h:6200,lb:130,c:'#ff8a3c'},baja:{n:'Inti baja 300 lb',r:'legendaris',h:16000,lb:300,c:'#b9c4c9'}};
export const UMPAN={
 cacing:{n:'Cacing tanah',r:'biasa',h:0,f:{biasa:1,langka:.5,epik:.2,legendaris:.1,mitos:.05},ket:'Ikan kecil. Biarkan diam, tarik sedikit saja'},
 udang:{n:'Udang hidup',r:'biasa',h:350,f:{biasa:1,langka:.9,epik:.4,legendaris:.15,mitos:.05},ket:'Serbaguna. Tarik pelan dengan jeda'},
 sendok:{n:'Sendok perak',r:'langka',h:1400,f:{biasa:.8,langka:1.4,epik:.8,legendaris:.3,mitos:.1},ket:'Predator. Tarik pelan terus-menerus'},
 minnow:{n:'Minnow selam',r:'langka',h:2100,f:{biasa:.6,langka:1.5,epik:1.2,legendaris:.5,mitos:.15},ket:'Tarik pelan, selingi sentakan'},
 popper:{n:'Popper karang',r:'epik',h:5200,f:{biasa:.3,langka:1.2,epik:2,legendaris:1,mitos:.3},ket:'Kesukaan giant trevally. Sentak berirama'},
 cumi:{n:'Cumi trolling',r:'legendaris',h:13500,f:{biasa:.15,langka:.8,epik:1.8,legendaris:2.2,mitos:.8},ket:'Marlin dan tuna besar. Sentak lalu tarik pelan'}};

export function reel(k){const o=REEL[k],G=new THREE.Group(),a=std(o.c,.28,.75),b=std(o.c2,.35,.6),s=std('#d8dde0',.18,.95),A=(g,m,x=0,y=0,z=0,rx=0,rz=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,0,rz);q.castShadow=true;G.add(q);return q};
  const K=(r1,r2,h)=>new THREE.CylinderGeometry(r1,r2,h,28);
  A(K(.004,.004,.045),b,0,0,.03,Math.PI/2);A(new THREE.BoxGeometry(.016,.075,.008),b,0,0,.012);
  A(new THREE.SphereGeometry(.024,20,16),a,0,-.012,.062).scale.set(.8,1.15,1);
  A(K(.026,.022,.018),a,0,.018,.064);const sp=new THREE.Group();G.add(sp);sp.position.set(0,.045,.064);
  const L=(g,m,y=0)=>{const q=new THREE.Mesh(g,m);q.position.y=y;q.castShadow=true;sp.add(q);return q};
  L(K(.019,.019,.026),std('#e8f0e0',.7),0);L(K(.0245,.0245,.004),s,.014);L(K(.0255,.0255,.005),b,-.013);L(K(.011,.013,.008),a,.02);
  const bail=new THREE.Mesh(new THREE.TorusGeometry(.029,.0013,6,24,Math.PI),s);bail.rotation.x=-.5;sp.add(bail);
  const h=new THREE.Group();h.position.set(.02,-.012,.062);G.add(h);const H=(g,m,x,y,z,rz=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.z=rz;q.castShadow=true;h.add(q)};
  H(K(.0035,.0035,.03),s,.014,0,0,Math.PI/2);H(new THREE.BoxGeometry(.004,.05,.007),s,.03,-.022,0);H(new THREE.SphereGeometry(.0105,14,12),std('#1a1a1a',.6),.041,-.045,0);
  G.userData={h,sp};return G}
// joran di sepanjang +y, pangkal di y=0; lentur lewat uniform
export function joran(k,rk){const o=JORAN[k],u={value:new THREE.Vector3()},G=new THREE.Group(),L=o.L,gs=[],cc=[[.262,.052],[.3,.047]];
  const paint=(g,c)=>{const n=g.attributes.position.count,q=new THREE.Color(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));gs.push(g.index?g.toNonIndexed():g)};
  const cyl=(a,b,y0,y1,c,seg=1,rad=14)=>{const g=new THREE.CylinderGeometry(b,a,y1-y0,rad,seg);g.translate(0,(y0+y1)/2,0);paint(g,c)};
  cyl(.014,.013,0,.17,o.g);cyl(.0155,.0155,-.012,0,o.c2);cyl(.0125,.0125,.17,.185,o.c2);cyl(.0105,.011,.185,.33,'#222');cyl(.0125,.0125,.33,.345,o.c2);cyl(.0135,.0095,.345,.5,o.g);cyl(.0098,.0098,.5,.512,o.c2);
  cyl(.0075,.0014,.512,L,o.c,40,10);
  if(k=='bambu')for(let i=1;i<9;i++){const y=.5+i*(L-.6)/9;cyl(.0088-.006*y/L,.0088-.006*y/L,y,y+.01,'#6d4a1f')}
  for(let i=0;i<7;i++){const f=i/6,y=.72+(L-.735)*Math.pow(f,.8),r=.015*(1-f)+.0035;const g=new THREE.TorusGeometry(r,r*.13,6,18);g.rotateX(Math.PI/2);g.translate(0,y,r+.006*(1-f));paint(g,'#cfd6d9');cc.push([y,r+.006*(1-f)]);const w=.0075+(.0014-.0075)*(y-.512)/(L-.512);cyl(w*1.35,w*1.35,y-.018,y+.018,o.c2,1,8)}
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:k=='titan'?.7:.15});
  m.onBeforeCompile=s=>{s.uniforms.uL=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uL;').replace('#include <begin_vertex>',`vec3 transformed=position;float tt=clamp((position.y-.45)/${(L-.45).toFixed(3)},0.,1.);transformed+=uL*tt*tt;`)};
  const x=new THREE.Mesh(mergeGeometries(gs),m);x.castShadow=true;x.frustumCulled=false;G.add(x);
  const r=reel(rk);r.position.set(0,.26,.008);G.add(r);G.userData={u,L,reel:r,cincin:cc};return G}
export function umpan(k){const G=new THREE.Group(),A=(g,m,x=0,y=0,z=0,s=[1,1,1],r=[0,0,0])=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.scale.set(...s);q.rotation.set(...r);q.castShadow=true;G.add(q);return q};
  const kait=(x,y,s=1)=>{const h=std('#c4ccd0',.2,.95);for(let i=0;i<3;i++){const t=A(new THREE.TorusGeometry(.012*s,.0013*s,6,18,Math.PI*1.15),h,x,y-.02*s,0);t.rotation.set(0,i*2.094,Math.PI);A(new THREE.CylinderGeometry(.0013*s,.0013*s,.026*s,6),h,x,y-.008*s,0)}};
  const sp=new THREE.SphereGeometry(.5,28,20),mata=(x,y,z)=>{for(const s of[1,-1]){A(new THREE.SphereGeometry(.0055,12,10),std('#ffe27a',.2),x,y,s*z);A(new THREE.SphereGeometry(.0034,10,8),std('#050505',.1),x+.001,y,s*(z+.0033))}};
  if(k=='cacing'){const c=new THREE.CatmullRomCurve3([[-.05,0,0],[-.03,.02,.01],[-.005,-.008,.005],[.02,.018,-.008],[.045,-.004,0],[.06,-.03,.004]].map(p=>new THREE.Vector3(...p)));const g=new THREE.TubeGeometry(c,90,.0052,10);const p=g.attributes.position;A(g,std('#b0574a',.35));for(let i=1;i<26;i++){const q=c.getPoint(i/26);A(new THREE.TorusGeometry(.0052,.0007,4,12),std('#8a3d34',.4),q.x,q.y,q.z).quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),c.getTangent(i/26))}kait(.02,.004)}
  if(k=='udang'){for(let i=0;i<8;i++){const t=i/7;A(sp,std(i%2?'#e58a5c':'#f0a274',.3,0,{transparent:true,opacity:.93}),.04-t*.085,.012*Math.sin(t*2.7)-.022*t*t,0,[.03,.034*(1-t*.55),.026*(1-t*.5)])}for(let i=0;i<7;i++)A(new THREE.CylinderGeometry(.0009,.0005,.03,5),std('#d9764a'),.03-i*.009,-.022,(i%2-.5)*.012,[1,1,1],[0,0,.4]);for(const s of[1,-1]){A(new THREE.CylinderGeometry(.0007,.0002,.09,5),std('#d9764a'),.085,.03,s*.012,[1,1,1],[s*.2,0,-1]);A(new THREE.SphereGeometry(.0035,8,8),std('#0a0a0a',.1),.05,.015,s*.011);A(new THREE.CircleGeometry(.016,16),std('#e0704a',.4,0,{side:2}),-.062,-.026,s*.008,[1.3,.6,1],[1.2,0,.5])}kait(-.005,-.018)}
  if(k=='sendok'){const g=new THREE.SphereGeometry(.5,40,20,0,Math.PI*2,0,Math.PI*.35);A(g,std('#e8eef0',.12,1,{side:2}),0,-.02,0,[.13,.05,.055]);A(new THREE.TorusGeometry(.007,.0012,6,20),std('#d0d8dc',.2,.9),.062,0,0);A(new THREE.TorusGeometry(.007,.0012,6,20),std('#d0d8dc',.2,.9),-.062,0,0);kait(-.075,0,1.2);A(sp,std('#d6362a',.3),.02,.0045,0,[.05,.004,.03])}
  if(k=='minnow'||k=='popper'){const p=k=='popper',[c,x]=C(256,128),g=x.createLinearGradient(0,0,0,128);(p?[['0','#d8321e'],['.5','#ff8a3c'],['.62','#fff3e0'],['1','#fff']]:[['0','#12405e'],['.42','#2ea3c6'],['.55','#dff3f5'],['1','#ff9d5c']]).forEach(q=>g.addColorStop(+q[0],q[1]));x.fillStyle=g;x.fillRect(0,0,256,128);x.fillStyle='rgba(0,20,30,.5)';for(let i=0;i<12;i++)x.fillRect(20+i*18,14,6,40);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    A(sp,new THREE.MeshPhysicalMaterial({map:t,roughness:.2,metalness:.35,clearcoat:1}),0,0,0,p?[.13,.042,.038]:[.15,.034,.026]);if(p)A(new THREE.CylinderGeometry(.017,.012,.014,24,1,true),std('#d8321e',.3,0,{side:2}),.066,0,0,[1,1,1],[0,0,-Math.PI/2-.0]);else A(new THREE.CircleGeometry(.014,20),std('#dff3f8',.05,0,{side:2,transparent:true,opacity:.6}),.082,-.012,0,[1.5,1,1],[Math.PI/2,.6,0]);mata(p?.045:.056,.005,p?.0135:.0085);kait(.02,-.014,1.1);kait(-.062,-.004,1.1)}
  if(k=='cumi'){A(sp,new THREE.MeshPhysicalMaterial({color:'#e2459a',roughness:.2,clearcoat:1,metalness:.2}),.045,0,0,[.1,.045,.045]);mata(.03,.008,.02);for(let i=0;i<22;i++){const a=i/22*6.283,c=new THREE.CatmullRomCurve3([[.01,0,0],[-.03,Math.cos(a)*.02,Math.sin(a)*.02],[-.075,Math.cos(a)*.024+.004*Math.sin(i*3),Math.sin(a)*.026],[-.12-(i%4)*.006,Math.cos(a)*.017,Math.sin(a)*.02]].map(p=>new THREE.Vector3(...p)));A(new THREE.TubeGeometry(c,14,.0028,6),std(i%3?'#f58ac0':'#6b3fd0',.25,0,{transparent:true,opacity:.92}))}kait(-.1,-.01,1.7)}
  return G}
export function pelampung(){const G=new THREE.Group(),A=(g,c,y)=>{const m=new THREE.Mesh(g,std(c,.3));m.position.y=y;m.castShadow=true;G.add(m)};
  const s=new THREE.SphereGeometry(.05,20,10,0,7,0,Math.PI/2);A(s,'#ff4d2e',0);const b=s.clone();b.rotateX(Math.PI);A(b,'#f7f4ec',0);A(new THREE.CylinderGeometry(.007,.007,.15,8),'#ff4d2e',.1);return G}
