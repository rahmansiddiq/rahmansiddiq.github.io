// Ikan, joran, reel, dan umpan 3D.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const C=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const TIER={biasa:['Biasa','#9fb0b3',1],langka:['Langka','#4fb8e8',2],epik:['Epik','#b48bff',3],legendaris:['Legendaris','#ffc23d',4],mitos:['Mitos','#ff6b5e',5]};
// tinggi: tebal badan / panjang; ekor: garpu, bulan, kipas
export const IKAN={
 kerapu:{n:'Kerapu macan',r:'biasa',kg:[1,9],cm:[35,95],t:.34,w:.5,ekor:'kipas',a:'#5b3a24',b:'#b98f63',pola:'bintik',p:'#33190c',har:28},
 kakap:{n:'Kakap merah',r:'biasa',kg:[1,8],cm:[30,85],t:.37,w:.42,ekor:'garpu',a:'#b3301f',b:'#f0b09c',pola:'polos',p:'#8e1f14',har:34},
 barakuda:{n:'Barakuda',r:'langka',kg:[3,20],cm:[70,160],t:.15,w:.75,ekor:'garpu',a:'#34474e',b:'#dfe8e8',pola:'belang',p:'#1d2b30',har:26},
 gt:{n:'Giant trevally',r:'epik',kg:[8,48],cm:[70,150],t:.38,w:.4,ekor:'bulan',a:'#4c5a63',b:'#dfe5e6',pola:'polos',p:'#20282c',har:42},
 tenggiri:{n:'Tenggiri',r:'biasa',kg:[2,18],cm:[60,150],t:.17,w:.62,ekor:'bulan',a:'#1f4b63',b:'#e8eef0',pola:'belang',p:'#27556b',har:30},
 tuna:{n:'Tuna sirip kuning',r:'epik',kg:[15,95],cm:[90,200],t:.28,w:.72,ekor:'bulan',a:'#12283f',b:'#e4e4dc',pola:'polos',p:'#d9a514',sirip:'#f0b81c',har:48},
 marlin:{n:'Marlin biru',r:'legendaris',kg:[80,380],cm:[210,420],t:.19,w:.7,ekor:'bulan',a:'#10305c',b:'#d9e3ea',pola:'belang',p:'#2b6ea8',paruh:1,layar:1,har:36},
 mahi:{n:'Mahi-mahi',r:'langka',kg:[4,24],cm:[70,150],t:.27,w:.36,ekor:'garpu',a:'#0f7f8c',b:'#e6d23a',pola:'bintik',p:'#1b5fa8',layar:.6,sirip:'#2a86b8',har:33},
 tarpon:{n:'Tarpon',r:'legendaris',kg:[25,120],cm:[120,230],t:.26,w:.45,ekor:'garpu',a:'#40545c',b:'#f2f5f4',pola:'sisik',p:'#8a9aa0',har:22},
 kod:{n:'Kod Atlantik',r:'biasa',kg:[2,25],cm:[50,130],t:.23,w:.7,ekor:'kipas',a:'#6b5a34',b:'#d9cfae',pola:'bintik',p:'#4a3a1c',har:20},
 salmon:{n:'Salmon Atlantik',r:'langka',kg:[3,22],cm:[60,125],t:.23,w:.58,ekor:'garpu',a:'#3f5560',b:'#e9ecea',pola:'titik',p:'#141c20',har:38},
 halibut:{n:'Pollock emas',r:'epik',kg:[4,18],cm:[60,110],t:.25,w:.55,ekor:'garpu',a:'#7a6a1e',b:'#f0dc86',pola:'polos',p:'#4a4010',har:60},
 trout:{n:'Trout pelangi',r:'biasa',kg:[1,9],cm:[30,80],t:.24,w:.55,ekor:'kipas',a:'#56683a',b:'#e6dcc4',pola:'titik',p:'#1d2413',strip:'#d8566a',har:24},
 pike:{n:'Pike utara',r:'langka',kg:[3,18],cm:[60,130],t:.16,w:.62,ekor:'garpu',a:'#455226',b:'#d8d49a',pola:'bintik',p:'#c8c67a',har:27},
 tembaga:{n:'Lake trout raksasa',r:'legendaris',kg:[15,32],cm:[95,135],t:.26,w:.62,ekor:'garpu',a:'#33424a',b:'#e2b58a',pola:'titik',p:'#e8e4cf',sirip:'#d9763a',har:70},
 piranha:{n:'Piranha merah',r:'biasa',kg:[1,3],cm:[20,38],t:.56,w:.32,ekor:'garpu',a:'#4a5358',b:'#d6432a',pola:'titik',p:'#9ab0b8',har:36},
 bass:{n:'Peacock bass',r:'langka',kg:[2,12],cm:[40,85],t:.33,w:.46,ekor:'kipas',a:'#5d7a1e',b:'#f0c63a',pola:'belang',p:'#1c2408',sirip:'#e0552a',har:35},
 arapaima:{n:'Arapaima',r:'legendaris',kg:[50,200],cm:[150,300],t:.17,w:.72,ekor:'kipas',a:'#33443f',b:'#c9553c',pola:'sisik',p:'#a83222',har:24},
 mas:{n:'Ikan mas',r:'biasa',kg:[2,16],cm:[40,95],t:.34,w:.6,ekor:'garpu',a:'#6b5226',b:'#e2c27a',pola:'sisik',p:'#3f2f12',har:18},
 koi:{n:'Koi emas purba',r:'mitos',kg:[18,40],cm:[90,130],t:.32,w:.62,ekor:'garpu',a:'#f0a51a',b:'#fff0c8',pola:'koi',p:'#e8421c',sirip:'#ffe2a0',har:160},
 sunu:{n:'Kerapu sunu',r:'langka',kg:[2,14],cm:[40,100],t:.29,w:.52,ekor:'kipas',a:'#c43a22',b:'#f2a88c',pola:'titik',p:'#3fa0e0',har:46}};
function kulit(k){const o=IKAN[k],[c,x]=C(1024,512),[b,y]=C(1024,512);const g=x.createLinearGradient(0,0,0,512);
  g.addColorStop(0,o.a);g.addColorStop(.32,o.a);g.addColorStop(.62,o.b);g.addColorStop(1,o.b);x.fillStyle=g;x.fillRect(0,0,1024,512);
  const R=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})();
  if(o.strip){x.globalAlpha=.6;const s=x.createLinearGradient(0,210,0,310);s.addColorStop(0,o.strip+'00');s.addColorStop(.5,o.strip);s.addColorStop(1,o.strip+'00');x.fillStyle=s;x.fillRect(0,210,1024,100);x.globalAlpha=1}
  x.fillStyle=o.p;x.strokeStyle=o.p;
  if(o.pola=='bintik')for(let i=0;i<230;i++){x.globalAlpha=.25+R()*.5;x.beginPath();x.ellipse(R()*1024,R()*400,6+R()*20,5+R()*12,R()*3,0,7);x.fill()}
  if(o.pola=='titik')for(let i=0;i<420;i++){x.globalAlpha=.75;x.beginPath();x.arc(R()*1024,R()*R()*470,2+R()*4.5,0,7);x.fill()}
  if(o.pola=='belang')for(let i=0;i<20;i++){x.globalAlpha=.5;x.lineWidth=10+R()*10;x.beginPath();const a=90+i*46;x.moveTo(a,20);x.bezierCurveTo(a-14,110,a+16,170,a-6,260+R()*60);x.stroke()}
  if(o.pola=='koi')for(let i=0;i<11;i++){x.globalAlpha=.92;x.beginPath();const a=60+i*88,h=60+R()*150;for(let j=0;j<=14;j++){const t=j/14*6.283,r=38+R()*30;x.lineTo(a+Math.cos(t)*r*1.4,h+Math.sin(t)*r)}x.fill()}
  x.globalAlpha=1;y.fillStyle='#808080';y.fillRect(0,0,1024,512);
  const u=o.pola=='sisik'?26:13;for(let j=0;j*u*.5<512;j++)for(let i=0;i<1024/u+1;i++){const px=i*u+(j%2)*u/2,py=j*u*.5;if(px>830)continue;
    x.strokeStyle=o.pola=='sisik'?o.p+'99':'rgba(0,0,0,.13)';x.lineWidth=o.pola=='sisik'?2:1;x.beginPath();x.arc(px,py,u*.55,-1.3,1.3);x.stroke();
    y.strokeStyle='#3a3a3a';y.lineWidth=1.6;y.beginPath();y.arc(px,py,u*.55,-1.3,1.3);y.stroke()}
  // tutup insang, mulut
  x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=5;x.beginPath();x.ellipse(850,250,38,150,0,-1.35,1.35,true);x.stroke();y.strokeStyle='#111';y.lineWidth=7;y.beginPath();y.ellipse(850,250,38,150,0,-1.35,1.35,true);y.stroke();
  x.strokeStyle='rgba(20,5,5,.75)';x.lineWidth=4;x.beginPath();x.moveTo(1024,292);x.quadraticCurveTo(985,300,962,330);x.stroke();
  const T=(q,s)=>{const t=new THREE.CanvasTexture(q);if(s)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};return[T(c,1),T(b)]}
function siripTex(col){const[c,x]=C(128,128);x.fillStyle=col;x.globalAlpha=.86;x.fillRect(0,0,128,128);x.globalAlpha=.5;x.strokeStyle='#1a1410';for(let i=0;i<18;i++){x.lineWidth=1.4;x.beginPath();x.moveTo(i*7.4,0);x.lineTo(i*7.4,128);x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const memo={};
// panjang 1 satuan, kepala ke +x
export function ikan(k){if(!memo[k]){const o=IKAN[k],n=44,m=28,P=[],U=[],I=[];
  const prof=t=>{const f=Math.pow(Math.sin(Math.PI*Math.pow(t,1.32)),.72);return Math.max(.075*(1-THREE.MathUtils.smoothstep(t,.1,.5))+.02,f)*(1)};
  for(let i=0;i<=n;i++){const t=i/n,h=prof(t)*o.t*.5*(t>.985?.55:1),w=h*o.w*(.55+.6*Math.min(1,t*1.8));
    for(let j=0;j<=m;j++){const a=j/m*Math.PI*2,c=Math.cos(a),s=Math.sin(a);P.push(t-.5,c*h+(c<0?-.0:.0)-h*.06,Math.sign(s)*Math.pow(Math.abs(s),.85)*w);U.push(t,1-(1-c)/2)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;I.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const tail=new THREE.SphereGeometry(o.t*.012+.004,4,4);
  const fin=(pts,z=0)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const q=new THREE.ShapeGeometry(s,6);const a=q.attributes.position,u=q.attributes.uv;q.computeBoundingBox();const b=q.boundingBox;for(let i=0;i<a.count;i++)u.setXY(i,(a.getX(i)-b.min.x)/(b.max.x-b.min.x)*.9,(a.getY(i)-b.min.y)/(b.max.y-b.min.y));return q};
  const curve=(p)=>{const c=new THREE.SplineCurve(p.map(q=>new THREE.Vector2(...q)));return c.getPoints(24).map(v=>[v.x,v.y])};
  const H=o.t*.5,top=t=>prof(t)*H*.93,F=[];const L=o.layar||0;
  F.push(fin([[-.2,top(.3)*.8],...curve([[-.2,top(.3)],[-.02,top(.48)+H*.32],[.13,top(.63)+H*(.55+L*1.5)],[.2,top(.7)+H*(.42+L*1.3)],[.26,top(.76)]]),[.2,top(.7)*.7]]));
  F.push(fin([[-.33,-top(.17)*.7],...curve([[-.36,-top(.14)*.9],[-.27,-top(.23)-H*.5],[-.16,-top(.34)*.95]])]));
  const e={garpu:[[-.44,.03],[-.56,H*.78],[-.68,H*1.05],[-.585,0],[-.68,-H*1.05],[-.56,-H*.78],[-.44,-.03]],bulan:[[-.45,.018],[-.53,H*.75],[-.62,H*1.35],[-.54,0],[-.62,-H*1.35],[-.53,-H*.75],[-.45,-.018]],kipas:[[-.43,.05],[-.53,H*.6],[-.62,H*.55],[-.655,0],[-.62,-H*.55],[-.53,-H*.6],[-.43,-.05]]}[o.ekor];
  F.push(fin(e));
  for(const s of[1,-1]){const q=fin(curve([[0,.02],[-.07,.036],[-.14,0],[-.08,-.024],[0,-.02]]));q.scale(1,Math.min(1.1,o.t*2.8),1);q.rotateY(-s*.45);q.translate(.21,-H*.34,s*H*o.w*1.02);F.push(q);
    const v=fin([[0,0],[-.05,-H*.5],[-.11,-H*.35],[-.08,0]]);v.rotateX(-s*.4);v.translate(.12,-top(.6)*.93,s*.012);F.push(v)}
  const[mp,bp]=kulit(k);const M=[new THREE.MeshPhysicalMaterial({map:mp,bumpMap:bp,bumpScale:1.2,roughness:.34,metalness:.28,clearcoat:.7,clearcoatRoughness:.2}),new THREE.MeshStandardMaterial({map:siripTex(o.sirip||o.a),side:2,roughness:.45,transparent:true})];
  memo[k]={g,f:mergeGeometries(F.map(q=>q.index?q.toNonIndexed():q)),M,o,H,prof}}
  const{g,f,M,o,H,prof}=memo[k],G=new THREE.Group();for(const[a,m]of[[g,M[0]],[f,M[1]]]){const x=new THREE.Mesh(a,m);x.castShadow=true;G.add(x)}
  const ex=.385,hh=prof(ex+.5)*H,r=Math.min(.02,hh*.24);for(const s of[1,-1]){const a=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshStandardMaterial({color:o.r=='mitos'?'#fff':'#d9c06a',roughness:.1}));a.position.set(ex,hh*.28,s*hh*o.w*1.02);a.scale.z=.6;G.add(a);const b=new THREE.Mesh(new THREE.SphereGeometry(r*.62,12,10),new THREE.MeshStandardMaterial({color:'#050505',roughness:.05}));b.position.copy(a.position);b.position.z+=s*r*.34;b.scale.z=.6;G.add(b)}
  if(o.paruh){const p=new THREE.Mesh(new THREE.ConeGeometry(.013,.3,10),M[0]);p.rotation.z=-Math.PI/2;p.position.set(.62,0,0);p.castShadow=true;G.add(p)}
  return G}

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
