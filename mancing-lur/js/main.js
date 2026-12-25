// Mancing Lur: alur permainan, kamera, kontrol, peta, toko, dan karakter.
import {Renang,ronta,JendelaAir,Semburan} from './renang.js';import {pegang,lengkung} from './pegang.js';
import * as THREE from 'three';
import {Dunia,SPOT,CUACA} from './dunia.js';
import {Orang,awal} from './orang.js';
import {IKAN,TIER,JORAN,REEL,SENAR,UMPAN,ikan,siapIkan,sisaIkan,joran,reel,umpan,pelampung} from './ikan.js';
import {I} from './ikon.js';
import {Suara} from './suara.js';
import {Sinema} from './sinema.js';
import {Cerita,BAB,SISI,RAHASIA,NPC,KAKEK,awalC} from './cerita.js';
import {benda} from './rahasia.js';
const $=i=>document.getElementById(i),V=THREE.Vector3,cl=THREE.MathUtils.clamp,ss=THREE.MathUtils.smoothstep,lerp=THREE.MathUtils.lerp,rp=n=>Math.round(n).toLocaleString('id-ID');
const pg=$('pg'),cv=$('gl');
const muat=(p,t)=>{$('muatB').style.width=p+'%';if(t)$('muatT').textContent=t;return new Promise(r=>setTimeout(r,30))};

// ---------- simpanan
// kunci lama dipertahankan supaya simpanan pemain tidak hilang
const KEY='kail-samudra-1';
let baru=1;let S={koin:6500,xp:0,spot:'raja',cuaca:'cerah',sulit:'normal',mutu:'otomatis',oto:'tinggi',g:null,fps:60,fpsl:0,sens:1,balik:0,guncang:1,getar:1,vs:1,vm:.6,teriak:1,vr:.6,suara:1,musik:1,c:awalC(),joran:'fiber',reel:'r1000',senar:'fluoro',umpan:'udang',punya:['bambu','fiber','r1000','mono','fluoro','cacing','udang','rimba','tidak'],kar:structuredClone(awal)};
const S0=structuredClone(S);
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)baru=0,S={...S,...s,kar:{...S.kar,...s.kar},c:{...awalC(),...s.c}}}catch{}
if(baru&&matchMedia('(pointer:coarse)').matches)S.oto='sedang';if(['hemat','halus','hd'].includes(S.mutu))S.mutu='otomatis';
if(S.kar.rambut=='jabrik')S.kar.rambut='pendek';
if(window.claude?.hot?.data?.S)S={...S,...window.claude.hot.data.S};
const simpan=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
window.claude?.hot?.snapshot?.(()=>({S}));
const lv=()=>1+Math.floor(Math.sqrt(S.xp/60));

// ---------- mesin
await muat(8);
const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',alpha:false});
ren.toneMapping=THREE.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,2,.08,6000);sc.add(cam);
const TL=new THREE.TextureLoader(),muatT=f=>TL.loadAsync('img/'+f);
const [derau,ombak,awan]=await Promise.all([muatT('derau.png'),muatT('ombak.png'),muatT('awan.png')]);for(const t of[derau,ombak,awan]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4}
const kc=document.createElement('canvas');kc.width=kc.height=64;const kx=kc.getContext('2d',{willReadFrequently:true});kx.drawImage(derau.image,0,0,64,64);
await muat(35,'Membentuk karakter');
const D=new Dunia(sc,{derau,ombak,awan,derauData:kx.getImageData(0,0,64,64).data},ren);
const O=new Orang(derau,D.u.uRim);O.pakai(S.kar);sc.add(O.g);const sin=new Sinema(ren);
await muat(55,'Menanam pohon dan menata pantai');

// studio untuk toko dan karakter
const st=new THREE.Scene();{const c=document.createElement('canvas');c.width=8;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#0f2f57');g.addColorStop(.62,'#2f7fb8');g.addColorStop(.64,'#1f5f92');g.addColorStop(1,'#0c2342');x.fillStyle=g;x.fillRect(0,0,8,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;st.background=t;
 st.add(new THREE.HemisphereLight('#dff2f5','#4a5a50',1.3));const k=new THREE.DirectionalLight('#fff0dc',3);k.position.set(2.2,4,3.4);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-2,right:2,top:2.4,bottom:-1,near:.5,far:12});k.shadow.normalBias=.02;st.add(k);const b=new THREE.DirectionalLight('#8fd8ff',2.2);b.position.set(-3,2.5,-3);st.add(b);
 const l=new THREE.Mesh(new THREE.CylinderGeometry(.95,1.02,.1,64),new THREE.MeshStandardMaterial({map:D.kayu('#b98d5c','#8f673d',7),roughness:.6}));l.position.y=-.05;l.receiveShadow=true;st.add(l);st.userData.lantai=l}
const sCam=new THREE.PerspectiveCamera(28,2,.05,40),pajang=new THREE.Group();st.add(pajang);

// bola dunia
const bumi=new THREE.Scene(),bCam=new THREE.PerspectiveCamera(32,2,.1,60),bola=new THREE.Group();bumi.add(bola);let bumiSiap=0;
async function siapBumi(){if(bumiSiap)return;bumiSiap=1;const[a,h]=await Promise.all([muatT('bumi.jpg'),muatT('relief.jpg')]);a.colorSpace=THREE.SRGBColorSpace;a.anisotropy=8;
 const u=bumi.userData.u={a:{value:a},h:{value:h},n:{value:derau},t:{value:0},L:{value:new V(-.55,.5,.75).normalize()}};
 const vs=`varying vec2 q;varying vec3 N,P;void main(){q=uv;N=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*p;}`;
 bola.add(new THREE.Mesh(new THREE.SphereGeometry(1,128,80),new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:`uniform sampler2D a,h,n;uniform float t;uniform vec3 L;varying vec2 q;varying vec3 N,P;
  void main(){vec3 c=texture2D(a,q).rgb;float H=texture2D(h,q).r;vec3 dx=dFdx(P),dy=dFdy(P);float x=dFdx(H)*.035,y=dFdy(H)*.035;vec3 r=cross(dy,N),s=cross(N,dx);float d=dot(dx,r);vec3 m=normalize(abs(d)*N-sign(d)*(x*r+y*s));
  vec3 v=normalize(-P);float laut=smoothstep(.02,.0,H)*smoothstep(.25,.1,c.r);c=mix(c*1.25,c*1.5+vec3(.0,.035,.055),laut);
  float l=max(dot(m,L),0.);vec3 k=c*(.16+1.55*l);k+=laut*pow(max(dot(normalize(L+v),N),0.),70.)*.55*vec3(1.,.92,.8);
  float w=texture2D(n,q*vec2(2.,1.)+t*.0009,.5).r*.66+texture2D(n,q*vec2(6.,3.)-t*.0006,.5).g*.34;float aw=smoothstep(.55,.82,w);k=mix(k,vec3(.95)*(.15+1.1*l),aw*.8);
  float f=pow(1.-max(dot(N,v),0.),2.6);k+=vec3(.2,.55,.95)*f*(.25+l);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`})));
 const at=new THREE.Mesh(new THREE.SphereGeometry(1.09,96,60),new THREE.ShaderMaterial({uniforms:u,side:1,transparent:true,depthWrite:false,blending:2,vertexShader:vs,fragmentShader:`uniform vec3 L;varying vec3 N,P;void main(){float f=pow(clamp(dot(-N,normalize(-P))*2.35,0.,1.),2.6);gl_FragColor=vec4(vec3(.25,.6,1.)*f*(.3+.9*max(dot(-N,L)*.5+.5,0.)),f);}`}));bumi.add(at);
 bumi.background=new THREE.Color('#04141a');const p=[];for(let i=0;i<900;i++){const v=new V().randomDirection().multiplyScalar(30);p.push(v.x,v.y,v.z)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));bumi.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#bfe0ea',size:1.6,sizeAttenuation:false,transparent:true,opacity:.7})))}
const titik=(la,lo,r=1)=>{const a=la*Math.PI/180,b=lo*Math.PI/180;return new V(Math.cos(a)*Math.cos(b)*r,Math.sin(a)*r,-Math.cos(a)*Math.sin(b)*r)};

// ---------- ukuran layar; bila tegak, panggung diputar
let W=2,H=1,put=false,mode='main';
function ukur(){const w=innerWidth,h=innerHeight;put=h>w;pg.classList.toggle('putar',put);W=pg.offsetWidth||(put?h:w);H=pg.offsetHeight||(put?w:h);const g=G(),q=[g.res,g.pantul,g.bayang];ren.setPixelRatio(Math.min(devicePixelRatio||1,q[0]));ren.setSize(W,H,false);
 const db=ren.getDrawingBufferSize(new THREE.Vector2);sin.ukur(db.x,db.y);D.u.uRefOn.value=q[1]?1:0;D.rt.setSize(Math.max(2,db.x*q[1]|0),Math.max(2,db.y*q[1]|0));if(D.sun.shadow.mapSize.x!=q[2]){D.sun.shadow.mapSize.set(q[2],q[2]);D.sun.shadow.map?.dispose();D.sun.shadow.map=null}
 cam.aspect=bCam.aspect=sCam.aspect=W/H;for(const c of[cam,bCam,sCam])c.updateProjectionMatrix();sCam.setViewOffset(W,H,W*.29,0,W,H);bCam.setViewOffset(W,H,Math.min(W*.43,450)*.5,0,W,H)}
addEventListener('resize',ukur);
// iPad dan iPhone memberi ukuran baru terlambat setelah layar diputar
addEventListener('orientationchange',()=>{for(const t of[120,400,900])setTimeout(ukur,t)});
// Safari: cubitan dan ketuk ganda jangan memperbesar halaman
for(const n of['gesturestart','gesturechange','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
const PT=e=>put?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};

// ---------- suara
let AC,SU=null;function suara(){if(!S.suara)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();SU=new Suara(AC);SU.siapkan();SU.vokal=S.teriak;SU.volR=S.vr;SU.master.gain.value=1.5;SU.fx.gain.value=S.vs;SU.volA=S.vs;SU.volM=S.vm}if(AC.state!='running')AC.resume()}catch{}}
// iOS hanya membuka suara setelah jari diangkat
for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,suara,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
D.guruh=()=>{kam.gc=.7;setTimeout(()=>SU?.guruh(),500+Math.random()*900)};
const sisi=()=>{const p=kail.position.clone().project(cam);return cl(p.x,-1,1)*.8};

// ---------- efek heboh di layar dan pilihan lagu
let lambatT=0,lambS=1,jam=0,zT=9,sar=0,bhy=0,sru=false,hbT=0;
const pilihLagu=()=>{if(menu)return'menu';if(g.s=='tarik'){const f=g.ik;return f.khusus||TIER[f.o.r][2]>=3||f.kg>25?'besar':'lawan'}if(D.w.mlm>.5)return'malam';return{tropis:'pantai',rimba:'tropis',laut:'tropis'}[D.sp.bio]||'santai'};
const SINAR=Array.from({length:44},(_,i)=>{const a=i/44*6.2832+(i*7%5)*.02,w=.012+(i*13%7)*.006,p=(q,r)=>`${(Math.cos(q)*r).toFixed(1)} ${(Math.sin(q)*r).toFixed(1)}`;return`M${p(a,16+i*11%9)}L${p(a-w,100)}L${p(a+w,100)}Z`}).join('');
function heboh(a,b,kuat,lama,kiri,kertas=0){const e=$('heboh'),L=a.length*66+50;clearTimeout(hbT);e.innerHTML=`${kuat?`<i class="kl"></i><svg class="sn" viewBox="-100 -100 200 200"><path d="${SINAR}"/></svg>`:''}<div class="hb${kiri?' ki':''}"><svg class="tx" viewBox="0 0 ${L} 136" style="aspect-ratio:${L}/136"><defs><linearGradient id="gE" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="#fff9dc"/><stop offset=".5" stop-color="#ffd15c"/><stop offset=".95" stop-color="#f08a1d"/></linearGradient></defs><text class="ts" x="${L/2}" y="104">${a}</text><text x="${L/2}" y="104" fill="url(#gE)">${a}</text></svg>${b?`<span>${b}</span>`:''}</div>`+Array.from({length:kertas},(_,i)=>`<u style="left:${Math.random()*62}%;--w:${['#ffd15c','#f4f7f2','#4fb8e8','#ff8a3c'][i%4]};--x:${(Math.random()*8-4).toFixed(1)}em;--r:${Math.random()*900|0}deg;animation-delay:${(Math.random()*.7).toFixed(2)}s"></u>`).join('');e.style.setProperty('--l',lama+'ms');e.classList.remove('hid');hbT=setTimeout(()=>{e.classList.add('hid');e.innerHTML=''},lama)}

// ---------- pemain
const pl={x:0,z:0,y:0,yaw:Math.PI,v:0,f:0,ang:0,tj:0,lari:0},kam={yaw:0,pit:.16,d:4.3,p:new V,l:new V,init:1};
let rn=null,jnd=new JendelaAir(sc,D),smr=new Semburan(sc,D);
let jo,kail=pelampung(),kum=null,ikG=null;sc.add(kail);
const gN=40,gL=new THREE.BufferGeometry();gL.setAttribute('position',new THREE.BufferAttribute(new Float32Array(gN*3),3));const tali=new THREE.Line(gL,new THREE.LineBasicMaterial({transparent:true,opacity:.85}));tali.frustumCulled=false;tali.renderOrder=4;sc.add(tali);
const nR=61,gR=new THREE.BufferGeometry();gR.setAttribute('position',new THREE.BufferAttribute(new Float32Array(nR*3),3));const taliR=new THREE.Line(gR,tali.material);taliR.frustumCulled=false;
function senarJoran(){const u=jo.userData,c=u.cincin,b=u.u.value,p=gR.attributes.position,L=u.L;for(let i=0;i<nR;i++){const q=i/(nR-1)*(c.length-1),k=Math.min(c.length-2,q|0),f=q-k,y=c[k][0]+(c[k+1][0]-c[k][0])*f,z=c[k][1]+(c[k+1][1]-c[k][1])*f,t=cl((y-.45)/(L-.45),0,1)**2;p.setXYZ(i,b.x*t,y+b.y*t,z+b.z*t)}p.needsUpdate=true}
const sudut=()=>{pl.fp=!pl.fp;S.fp=pl.fp?1:0;kam.init=1;kam.pit=pl.fp?.2:.16;if(!pl.fp)O.orangPertama(false);simpan();segar();SU?.ui()};
function gearBaru(){if(jo)jo.removeFromParent();jo=joran(S.joran,S.reel);O.g.add(jo);jo.add(taliR);tali.material.color.set(SENAR[S.senar].c);kum?.removeFromParent();kum=umpan(S.umpan);kum.scale.setScalar(1.25);sc.add(kum);lapis()}
const hit=jo=>jo.localToWorld(new V(jo.userData.u.value.x,jo.userData.L+jo.userData.u.value.y,jo.userData.u.value.z));
// riak dan percikan
const riak=[];{const g=new THREE.RingGeometry(.86,1,48);g.rotateX(-Math.PI/2);for(let i=0;i<16;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,depthWrite:false}));m.renderOrder=3;m.userData.t=9;sc.add(m);riak.push(m)}}let ri=0;
const cincin=(x,z,s=1,n=1)=>{for(let i=0;i<n;i++){const m=riak[ri++%16];m.position.set(x,D.tinggi(x,z)+.03,z);m.userData={t:-i*.22,s}}};
const cN=300,cP=new Float32Array(cN*3),cV=[],cG=new THREE.BufferGeometry();cG.setAttribute('position',new THREE.BufferAttribute(cP,3));for(let i=0;i<cN;i++){cP[i*3+1]=-99;cV.push([0,0,0,9])}const cM=new THREE.PointsMaterial({color:'#f2fbff',size:.055,transparent:true,opacity:.85,depthWrite:false}),cik=new THREE.Points(cG,cM);cik.frustumCulled=false;cik.renderOrder=4;sc.add(cik);let ci=0;
const percik=(p,n=24,k=1)=>{for(let i=0;i<n;i++){const j=ci++%cN,a=Math.random()*6.28,r=Math.random()*1.1*k;cP.set([p.x,p.y+.03,p.z],j*3);cV[j]=[Math.cos(a)*r,(1.4+Math.random()*2.2)*k,Math.sin(a)*r,0]}};

// ---------- permainan: siap, ayun, terbang, tunggu, sambar, tarik, dapat
const SULIT={santai:{n:'Santai',j:2.6,k:.62,h:.8},normal:{n:'Normal',j:1.5,k:1,h:1},ahli:{n:'Ahli',j:.85,k:1.45,h:1.6}};
$('aT').textContent='';let g={s:'siap',t:0,daya:0,ayun:0},tekan=false,teks='',pesan2='';
const pesan=t=>{if(t!==teks){teks=t;$('pesan').textContent=t;$('pesan').classList.toggle('hid',!t)}};
const aksi=(t,i,ya)=>{if($('aT').textContent!=t){$('aT').textContent=t;$('aI').innerHTML=I(i)}$('aksi').classList.toggle('ya',!!ya)};
const ganti=(s,x={})=>{if(s!='tarik'&&rn){rn.G.removeFromParent();rn=null;jnd.atur(null)}g={ayun:g.ayun,...x,s,t:0};if(s=='siap'){aksi('Lempar','joran');pesan('Tahan untuk isi tenaga, lalu lepas.')}$('teg').classList.toggle('hid',s!='tarik');$('joy').classList.toggle('sentak',s=='tarik'||s=='tunggu');if(s!='tarik'&&sar){sar=0;$('pKi').classList.remove('on');$('pKa').classList.remove('on')}$('bUmpan').classList.toggle('hid',s!='siap');$('bAngkat').classList.toggle('hid',s!='tunggu');if(s!='ayun')$('lkc').setAttribute('stroke-dasharray','0 100')};
function gigit(){if(C.tugas?.j=='sibiru'&&D.sp.id=='karang'&&D.ck=='senja')return{k:'marlin',o:{...IKAN.marlin,n:'Si Biru',r:'mitos'},kg:214,cm:365,khusus:1};if(Math.random()<.035)return{k:'bot',o:{n:'Sepatu bot tua',r:'biasa',kg:[1,1],cm:[30,30],t:.24},kg:1.2,cm:30,sampah:1};return pilihIkan()}
function pilihIkan(sp=D.sp){const u=UMPAN[S.umpan].f,b={biasa:60,langka:24,epik:9,legendaris:3,mitos:1},w=sp.ikan.map(k=>b[IKAN[k].r]*u[IKAN[k].r]*(['epik','legendaris','mitos'].includes(IKAN[k].r)?(D.w.gigit??1)*(1+(g.minat||0)*.6):1)),j=C.bab?.spot==sp.id?sp.ikan.indexOf(C.tugas?.s?.k):-1;if(j>=0){const a=w.reduce((x,y,i)=>x+(IKAN[sp.ikan[i]].baru?0:y),0),p=w[j]/a;w[j]=p/(1-p)*(w.reduce((x,y)=>x+y)-w[j])}let r=Math.random()*w.reduce((a,b)=>a+b),i=0;while((r-=w[i])>0)i++;const k=sp.ikan[i],o=IKAN[k],q=Math.pow(Math.random(),1.9);return{k,o,kg:lerp(...o.kg,q),cm:lerp(...o.cm,Math.pow(q,.45))}}
function turun(){suara();if(dlg){dlgLanjut();return}if(menu)return;tekan=true;
 if(g.s=='siap'){ganti('ayun',{daya:0,naik:1});aksi('Lepas','joran');SU?.ayun();pl.is=null;pesan('Geser jempol untuk membidik, lalu lepas.')}
 else if(g.s=='sambar'){const f=g.ik,d=Math.hypot(kail.position.x-pl.wx,kail.position.z-pl.wz);{const r=f.khusus?4:TIER[f.o.r][2];SU?.strike(r);heboh('STRIKE!',r>=3?'Ikan besar!':'',1,r>=3?1700:1250);if(S.guncang){lambatT=r>=3?.55:.36;zT=0}}kam.gc=1.15;O.dorong('jk',5);{tmp.copy(kail.position).setY(D.tinggi(kail.position.x,kail.position.z));percik(tmp,46,1.5);smr.sembur(tmp,.7)}cincin(kail.position.x,kail.position.z,2.6,4);cincin(kail.position.x,kail.position.z,1.4,3);ganti('tarik',{ik:f,d,d0:d,teg:.38,st:1,lari:1.2,jl:0,sudut:Math.atan2(kail.position.x-pl.wx,-(kail.position.z-pl.wz)),kend:0,pts:0,lm:0});if(!f.sampah){const G=ikan(f.k);sc.add(G);rn=new Renang(G,Math.min(2.4,f.cm/100),{lon:LON[f.k]??.35,dsr:f.o.dasar})}S.getar&&navigator.vibrate?.([120,40,60]);aksi('Gulung','reel');$('tN').textContent=f.o.n}
 else if(g.s=='tunggu'){g.tk=0;g.tkn=1}}
// umpan di air: ketuk untuk menyentak, tahan untuk menarik pelan. Tiap umpan punya irama kesukaan ikan
// kesukaan melompat tiap jenis
const LON={tarpon:1,marlin:1,layaran:1,mahi:.8,salmon:.7,trout:.7,arowana:.8,barakuda:.6,lmb:.6,bass:.6,tuna:.15,cakalang:.2,gt:.15,tenggiri:.5};
const SUKA={cacing:{t:.35,s:.12},udang:{t:.65,s:.35},sendok:{t:1,s:.5},minnow:{t:.95,s:.75},popper:{t:.3,s:1.1},cumi:{t:.95,s:.95}};
function sentak(){const p=kail.position,pop=S.umpan=='popper',jd=g.t-(g.ts??-9);g.ts=g.t;g.vu=pop?4.4:3.7;g.pls=1;kam.gc=Math.max(kam.gc||0,.22);O.dorong('jk',1.6);
 if(jd<.45){g.minat=Math.max(0,(g.minat||0)-.22);pesan('Terlalu cepat. Beri jeda antar sentakan.')}else{g.minat=Math.min(1,(g.minat||0)+.25*SUKA[S.umpan].s);pesan(g.minat>.65?'Ikan mulai tertarik. Teruskan iramanya.':'Sentakan masuk. Beri jeda, lalu ulangi.')}
 percik(p,pop?30:11,pop?1:.55);cincin(p.x,p.z,pop?1:.5,pop?3:2);SU?.d({f:700,f1:2600,a:.03,d:.1,v:.32,q:1.3});if(pop)SU?.plop(sisi());else SU?.percik(.22,sisi());S.getar&&navigator.vibrate?.(18)}
const angkat=()=>{if(g.s=='tunggu'){pesan('Umpan ditarik kembali.');SU?.ui();ganti('gulung0')}};
const bacaSamping=()=>{const jx=joy.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);if(Math.abs(jx)<.3)g.siapS=1;else if(Math.abs(jx)>.6&&g.siapS){g.siapS=0;sentakS(Math.sign(jx))}};
// sentak samping saat menarik: lawan arah lari ikan supaya cepat lelah
function sentakS(k){if(dlg||menu)return;if(g.s=='tunggu'){const n=g.t-(g.tsm??-9);if(n<.42)return;const sl=g.sk&&g.sk!=k&&n<2.2,p=kail.position,pop=S.umpan=='popper';g.tsm=g.t;g.ss=.3;g.sk=k;g.vl=k*(pop?3.6:3);g.pls=Math.max(g.pls||0,.45);g.minat=Math.min(1,(g.minat||0)+(sl?.24:.13)*SUKA[S.umpan].s);
  kam.gc=Math.max(kam.gc||0,.25);O.dorong('jk',1);percik(p,pop?26:10,pop?.9:.5);cincin(p.x,p.z,pop?1:.55,2);SU?.d({f:650,f1:2200,a:.03,d:.1,v:.24,q:1.2,pan:k*.4});SU?.percik(.22,sisi());S.getar&&navigator.vibrate?.(18);pesan(g.minat>.65?'Ikan mulai tertarik. Teruskan kiri-kanan.':sl?'Bagus. Umpan zig-zag seperti ikan kecil.':'Umpan bergeser. Balas ke arah sebaliknya.');return}
 if(g.s!='tarik')return;const n=g.t-(g.tsm??-9);if(g.t<.45||n<.5)return;g.tsm=g.t;g.ss=.34;g.sk=k;const v=g.vs||0,pas=Math.abs(v)>.12&&Math.sign(v)!=k,salah=Math.abs(v)>.12&&!pas,p=kail.position;
 g.sv=(g.sv||0)+k*(pas?.5:.28);O.dorong('jk',1.8);kam.gc=Math.max(kam.gc||0,pas?.75:.45);percik(p,pas?40:20,pas?1.5:.9);cincin(p.x,p.z,pas?1.7:1,3);
 if(pas){g.st=Math.max(.12,g.st-.13);g.d=Math.max(3.4,g.d-1.3);g.teg=Math.min(.9,g.teg+.05);g.ar=k;g.at=1.6+Math.random()*1.8;g.lari=Math.min(g.lari,.15);g.info='Pas! Ikan berbelok dan mulai lelah.'}
 else if(salah){g.teg+=.17;g.info=`Salah arah. Ikan lari ke ${v>0?'kanan':'kiri'}, sentak ke ${v>0?'kiri':'kanan'}.`}else{g.d=Math.max(3.4,g.d-.6);g.teg+=.06;g.info='Sentakan masuk. Tunggu ikan lari, lalu lawan arahnya.'}
 g.it=1.3;SU?.d({f:600,f1:2300,a:.03,d:.12,v:.26,q:1.2,pan:k*.4});SU?.percik(pas?.6:.3,sisi());S.getar&&navigator.vibrate?.(pas?[30,20,45]:25)}
function naik(){if(!tekan)return;tekan=false;if(g.s=='tunggu'&&g.tkn){if(g.tk<.24)sentak();g.tkn=0;return}if(g.s=='ayun'){const p=Math.max(.12,g.daya);ganti('lontar',{p});}}
function lontar(p){const a=kam.yaw,T=hit(jo),r=5+p*JORAN[S.joran].jarak,to=new V(T.x-Math.sin(a)*r,0,T.z-Math.cos(a)*r);to.y=0;SU?.lontar(.45+p*.55);kam.gc=.35;ganti('terbang',{a:T.clone(),b:to,dur:.75+r*.022});pesan('')}
function mendarat(){const p=kail.position,h=D.H(p.x,p.z);if(h>-.22){pesan('Umpan jatuh di darat. Arahkan ke air, lalu lempar lagi.');SU?.langkah('pasir',1.3,sisi());ganti('gulung0');return}
 percik(p,22,.8);cincin(p.x,p.z,.7,3);SU?.plop(sisi());{const m=Math.hypot(p.x-pl.wx,p.z-pl.wz);C.lapor('lempar',D2({m}));if(m>=25)pesan2=`Lemparan ${Math.round(m)} meter. `}ganti('tunggu',{sisa:(2.4+Math.random()*5)/((D.w.gigit??1))*(S.umpan=='cacing'?.75:1),cuil:1+Math.random()*2|0});aksi('Mainkan','reel');pesan(pesan2+'Ketuk: sentak. Tahan: tarik. Joystick kiri-kanan: sentak samping.');pesan2=''}
function lepas(t,put){pesan(t);C.lapor('gagal',D2({}));if(put){SU?.putus();kam.gc=.9;O.dorong('co',-5);O.dorong('dg',-4)}SU?.kalah();pl.sedih=3.2;ganti('gulung0',{lama:1.6})}
// muat bentuk dan kulit ikan lebih dulu, lalu kirim ke kartu grafis sebelum dipakai
const panasIkan=k=>siapIkan(k).then(a=>{if(a)a.T.forEach((t,i)=>setTimeout(()=>ren.initTexture(t),i*120))},()=>{}),muatIkan=async sp=>{sisaIkan(sp.ikan);for(const k of sp.ikan){await siapIkan(k).catch(()=>{});if(k==sp.ikan[0]&&D.sp==sp){const G=ikan(k);G.scale.setScalar(.001);G.position.set(pl.x,(pl.y||0)-9,pl.z);G.children.forEach(m=>m.frustumCulled=false);sc.add(G);setTimeout(()=>G.removeFromParent(),900)}}};
// ikan pertama digambar sekali sangat kecil di bawah tanah supaya kartu grafis siap sebelum tangkapan pertama
function dapat(){const f=g.ik;ikG=f.sampah?benda.bot():ikan(f.k);const L=f.sampah?.4:cl(f.cm/100,.26,f.khusus?1.7:1.35);ikG.scale.setScalar(f.sampah?1.25:L);if(f.sampah)C.temu('bot');else if(!f.khusus)C.lapor('tangkap',D2({k:f.k,r:f.o.r,kg:f.kg}));O.g.add(ikG);ikG.position.set(0,1.13*O.o.tinggi*.1+1.06,.5);ikG.userData.L=L;O.s.hk={x:1,v:0};pl.hkg=cl(f.kg/45,0,1);ikG.userData.t=f.o.t*L*.5/O.sc*.8;ikG.traverse(o=>o.layers.enable(2));const h=f.sampah?5:Math.round((35+f.kg*14)*Math.pow(2.1,TIER[f.o.r][2]-1)*SULIT[S.sulit].h/5)*5,xp=Math.round((14+f.kg)*TIER[f.o.r][2]*SULIT[S.sulit].h);
 {const r=TIER[f.o.r][2];if(f.sampah){SU?.kalah();heboh('ZONK!','',0,1500,1)}else if(f.khusus)SU?.menang();else{SU?.menang(r);heboh(['','DAPAT!','MANTAP!','LUAR BIASA!','LEGENDARIS!','MITOS!'][r],'',r>=2,r>=4?3600:2200,1,r>=3?(r-2)*26:0)}}SU?.percik(.7);percik(kail.position,44,1.3);ganti('dapat',{ik:f});pl.tj=kam.yaw;kam.pit=.08;$('main').classList.add('hid');
 const k=$('kartu');k.innerHTML=`<span class="tier" style="--c:${TIER[f.o.r][1]}">${TIER[f.o.r][0]}</span><h2>${f.o.n}</h2><dl><div><dt>Berat</dt><dd>${f.kg.toFixed(1).replace('.',',')} kg</dd></div><div><dt>Panjang</dt><dd>${Math.round(f.cm)} cm</dd></div><div><dt>Harga</dt><dd class="koin">${rp(h)}</dd></div></dl>${f.khusus?`<p>Cincin perak di siripnya bertuliskan dua nama: Samad dan ayahmu.</p><div><button class="btn u" id="kL" style="width:100%">Lepaskan Si Biru</button><button id="kJ" class="hid"></button></div>`:`<div class="dua"><button class="btn" id="kL">Lepas</button><button class="btn u" id="kJ">${f.sampah?'Jual sepatu':'Jual ikan'}</button></div><p style="color:var(--redup)">${f.sampah?'Ukuran 43, sebelah kiri. Kepiting di dalamnya tidak ikut dijual.':`Lepas memberi pengalaman dua kali lipat (${xp*2}). Jual memberi koin.`}</p>`}`;k.classList.remove('hid');
 const end=j=>{const a=lv();if(j){S.koin+=h;SU?.uang()}else SU?.percik(.8);pl.gembira=2.4;if(f.khusus)C.lapor('sibiru',D2({}));else if(!j&&!f.sampah)C.lapor('lepas',D2({}));S.xp+=j?xp:xp*2;simpan();segar();k.classList.add('hid');ikG.removeFromParent();ikG=null;$('main').classList.remove('hid');ganti('siap');isyarat('kepal');if(lv()>a){pesan(`Naik ke level ${lv()}.`);SU?.tugas(1);heboh(`LEVEL ${lv()}`,'Naik level!',1,1900)};kam.pit=.16};$('kL').onclick=()=>end(0);$('kJ').onclick=()=>end(1)}

// kendali
const joy={id:null,x:0,y:0},drag={id:null},keys={};
const jE=$('joy'),stik=$('stik');let jr=[0,0,50];
jE.addEventListener('pointerdown',e=>{joy.id=e.pointerId;try{jE.setPointerCapture(e.pointerId)}catch{}const b=jE.getBoundingClientRect(),c=PT({clientX:b.left+b.width/2,clientY:b.top+b.height/2});jr=[c.x,c.y,b.width*.36];jm(e);suara()});
const jm=e=>{const p=PT(e);let x=(p.x-jr[0])/jr[2],y=(p.y-jr[1])/jr[2],l=Math.hypot(x,y);if(l>1){const q=1+(1-1/l)*.18;x=x/l*q;y=y/l*q}joy.x=x;joy.y=y;stik.style.transform=`translate(${x*jr[2]}px,${y*jr[2]}px)`};
jE.addEventListener('pointermove',e=>{if(e.pointerId==joy.id)jm(e)});const ju=e=>{if(e.pointerId==joy.id){joy.id=null;joy.x=joy.y=0;stik.animate?.([{transform:stik.style.transform},{transform:'none'}],{duration:180,easing:'cubic-bezier(.2,.9,.3,1)'});stik.style.transform='none'}};jE.addEventListener('pointerup',ju);jE.addEventListener('pointercancel',ju);
$('aksi').addEventListener('pointerdown',e=>{try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}drag.aim={id:e.pointerId,...PT(e)};turun()});for(const n of['pointerup','pointercancel'])$('aksi').addEventListener(n,()=>{drag.aim=null;naik()});
$('aksi').addEventListener('pointermove',e=>{const a=drag.aim;if(a&&(g.s=='tarik'||g.s=='tunggu')){const p=PT(e),d=p.x-(a.gx??=p.x);if(Math.abs(d)>34){sentakS(Math.sign(d));a.gx=p.x;if(g.tkn)g.tk=Math.max(g.tk||0,.25)}}if(a&&g.s=='ayun'){const p=PT(e);kam.yaw-=(p.x-a.x)*.005;a.x=p.x;if(pl.fp){kam.pit=cl(kam.pit+(p.y-(a.y??p.y))*.003,-1,1.2)}a.y=p.y}});
$('aksi').addEventListener('click',e=>{if(e.detail===0){if(g.s=='siap'){turun();g.daya=.6;naik()}else turun(),setTimeout(naik,200)}});
const pts=new Map;let sv=0,cubit=0;
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,PT(e));sv=0;tutupC();suara()});
cv.addEventListener('pointermove',e=>{const a=pts.get(e.pointerId);if(!a)return;const p=PT(e),dx=p.x-a.x,dy=p.y-a.y;pts.set(e.pointerId,p);
 if(pts.size==2){const[q,r]=[...pts.values()],d=Math.hypot(q.x-r.x,q.y-r.y);if(cubit){const k=cubit/d;kam.d=cl(kam.d*k,2.4,8);gb.d=cl(gb.d*k,2.6,6);sk.d=cl(sk.d*k,.45,1.3)}cubit=d;return}
 if(mode=='main'){kam.yaw-=dx*.0056*S.sens;kam.pit=cl(kam.pit+dy*.004*S.sens*(S.balik?-1:1),pl.fp?-1:-.22,pl.fp?1.2:1.1)}else if(mode=='peta'){gb.y-=dx*.0032*(gb.d-1);gb.x=cl(gb.x+dy*.0032*(gb.d-1),-1.2,1.2);gb.vy=-dx*.0032*(gb.d-1);gb.auto=0}else{sk.y+=dx*.011;if(mode=='kar')sk.h=cl(sk.h+dy*.003,.15,1.65)}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{pts.delete(e.pointerId);cubit=0});
cv.addEventListener('wheel',e=>{const k=1+e.deltaY*.001;kam.d=cl(kam.d*k,2.4,8);gb.d=cl(gb.d*k,2.6,6);sk.d=cl(sk.d*k,.45,1.3)},{passive:true});
addEventListener('keydown',e=>{keys[e.code]=1;if(!e.repeat&&mode=='main'){if(e.code=='KeyV')sudut();if(e.code=='KeyJ')lompat();if(e.code=='KeyE'&&dekat)dekat.f?.();if(e.code=='Enter'&&dlg)dlgLanjut()}if(e.code=='Space'&&!e.repeat&&mode=='main'&&document.activeElement?.tagName!='INPUT'&&g.s!='dapat'){e.preventDefault();turun()}});addEventListener('keyup',e=>{keys[e.code]=0;if(e.code=='Space')naik()});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;naik()});document.addEventListener('contextmenu',e=>e.preventDefault());

const tmp=new V,q1=new THREE.Quaternion;
// ---------- gerak pemain dan joran
const ke=(x,y,z)=>new V(x,y,z);let fpT=0;
function tanahLokal(lx,lz){if(pl.lt>.02||D.kapal)return 0;const c=Math.cos(pl.yaw),s=Math.sin(pl.yaw),h=D.pijak(pl.x+lx*c+lz*s,pl.z-lx*s+lz*c);return h==null?0:h-pl.y}
O.onLangkah=(lx,lz,lari,sd)=>{if(mode!='main'||pl.lt>.02)return;const c=Math.cos(pl.yaw),s=Math.sin(pl.yaw),x=pl.x+lx*c+lz*s,z=pl.z-lx*s+lz*c,m=D.sp.mode,k=.55+.45*lari;let j=m=='kapal'?'dek':'kayu';if(m!='kapal'){const h=D.H(x,z),pj=D.pijak(x,z);if(pj!=null&&pj-h<.06)j=h<.015?'air':D.sp.bio=='tropis'?(h>1.7?'rumput':'pasir'):h>.7?'rumput':'pasir'}
 SU?.langkah(j,k,sd*-.25);if(j=='air'){cincin(x,z,.55,2);percik(ke(x,D.tinggi(x,z),z),7+lari*12|0,.45+lari*.35)}if(j=='pasir'){D.tapak(x,z,pl.yaw);if(lari>.5)pasirP(x,D.H(x,z),z)}};
const ISY={topi:[2.1,(q,h)=>({W:ke(1.25,h+1.25,2.35),pole:ke(1,-.6,-.2),f:ke(-.75,.35,-.25),d:ke(0,.2,-1),curl:.55})],teduh:[2.8,(q,h)=>({W:ke(1.35,h+.7,2.7),pole:ke(1,-.7,.1),f:ke(-1,.08,.05),d:ke(0,.15,-1),curl:.12})],lap:[2.2,(q,h)=>({W:ke(1.75-Math.sin(q*3.1)*1.0,h+.72,2.2),pole:ke(1,-.6,.1),f:ke(-1,.15,-.1),d:ke(0,-.1,1),curl:.4})],garuk:[2.3,(q,h)=>({W:ke(1.45,h-.55+Math.sin(q*30)*.13,-.55),pole:ke(1,.1,.1),f:ke(-.7,.3,-.5),d:ke(0,1,0),curl:.9})],lambai:[2.4,(q,h)=>({W:ke(3.1+Math.sin(q*24)*.75,h+.6,1.7),pole:ke(.6,-1,-.3),f:ke(Math.sin(q*24)*.4,1,0),d:ke(-1,0,0),curl:.1})],kepal:[1.5,(q,h)=>({W:ke(2.5,h-.9+Math.abs(Math.sin(q*9))*1.4,2.2),pole:ke(.8,-1,-.2),f:ke(0,1,.15),d:ke(-1,0,0),curl:1.5})]};
const isyarat=n=>{pl.is=n;pl.iw=0};
function pose(dt,t){const fp=pl.fpA,S=g.s,sc1=O.sc,teg=g.teg||0,tgT=S=='sambar'?1:S=='tarik'&&rn&&!rn.j?.35+.65*(rn.ker||0):0,tg=O.P('tg',tgT*Math.max(0,Math.sin(t*7.1)*.55+Math.sin(t*11.7+1)*.45)**2*1.6,17,.7,dt),up=fp?(S=='tarik'?ke(-.25,1.75-teg*.5,1.75):ke(-.15,2.35-kam.pit*1.5,1.5)):ke(0,0,0),lr=S=='tarik'&&g.lari>0;let G=ke(-1.55,2.75,2.25),e=.78,w=13,z=.72,dua=S!='siap',co=0,mr=0,pt=0,jk=0,kd=0,ang=.02,mood='netral',tol=0,bahu=0;
 const sp=Math.hypot(pl.lx||0,pl.lz||0),lr2=ss(sp,2,3.7);pl.lelah=cl((pl.lelah||0)+dt*(lr2*.12+(S=='tarik'&&tekan?.09:0)-.05),0,1);
 if(S=='siap'){G.lerp(ke(-2.2,2.2,1.5),lr2);e=lerp(.78,.34,lr2);if(pl.lelah>.5)mood='santai';if(pl.sedih>0){mood='kecewa';ang=.32;pl.sedih-=dt;co=.12;tol=Math.sin(g.t*7)*.22*ss(pl.sedih,0,1)}if(pl.gembira>0){mood='ketawa';pl.gembira-=dt}
  pl.diam=sp<.1&&!pl.is?(pl.diam||0)+dt:0;if(pl.diam>6.5&&!fp){pl.diam=0;const k=['topi','teduh','lap','garuk'];isyarat(k[Math.random()*4|0])}}
 if(S=='ayun'){const a=.35+.65*g.daya;G=fp?ke(-2.5,5.9,2.5):ke(-1.85,3.4+a*3.1,1.6-a*1.7);e=.9+a*(fp?.75:1.75);w=10;z=.85;pt=-.55*a;co=-.18*a;kd=.75;jk=.12*a;mood='fokus';bahu=.12*a}
 if(S=='lontar'){const u=ss(g.t,0,.2);G=ke(-1.0,6.3,1.6).lerp(ke(-.7,5.5,4.5),u);e=lerp(1.35,.42,u);w=21;z=.7;pt=.35;co=.3;kd=1;mood='kuat'}
 if(S=='terbang'){G=ke(-.8,4.6,4.0).lerp(ke(-1,3,2.9),ss(g.t,.3,1));e=lerp(.38,.6,ss(g.t,.2,1));w=13;pt=lerp(.25,0,ss(g.t,.2,.9));co=lerp(.22,.03,ss(g.t,.2,.9));kd=.7;mood='fokus'}
 if(S=='tunggu'){G=ke(-1,2.75+Math.sin(t*.9)*.05,2.75);e=.64+Math.sin(t*.7)*.02;kd=.3;mood=g.sisa<1.2||g.dip>0?'fokus':'santai';if(g.dip>0){co=.12;mood='kaget'}const q=Math.sin(Math.min(1,(g.pls||0))*Math.PI*.5),tr=g.trk||0;e+=q*(fp?.5:.72)+tr*(.1+Math.sin(t*2.6)*.05);G.y+=q*.75+tr*.18;G.z-=q*.65+tr*.15;G.x-=q*.2;co-=q*.2+tr*.05;pt=-q*.22;jk+=q*.14;kd=.3+q*.5;bahu=q*.08;if(q>.05){w=22;z=.55;mood='fokus'}{const q=g.sm||0;G.x-=q*(fp?.5:1.1);G.y-=Math.abs(q)*.2;e-=Math.abs(q)*(fp?.15:.3);pt-=q*.42;mr+=q*.12}}
 if(S=='sambar'){G=ke(-1,2.85-tg*.14,2.65+tg*.10);e=.58-tg*.10;co=.07;kd=.55;jk=.08;mood='kaget';w=13}
 if(S=='tarik'){const h=ss(g.t,.0,.08)*(1-ss(g.t,.35,.7));g.pm=(g.pm||0)+dt*(tekan?2.5+.9*Math.max(0,-Math.cos(g.pm||0)):1.1);const pmp=(Math.sin(g.pm)+.18*Math.sin(2*g.pm))*(tekan?.17:.05);g.pmv=Math.cos(g.pm);G=ke(-.85,2.75+teg*.35+pmp*1.5+h*(fp?.35:.6)-tg*.12*teg,2.45-teg*.25-pmp*.55-h*.3+tg*.16*teg);e=.92+teg*.24+pmp+h*(fp?.3:.36)-tg*.09*teg;if(fp)e-=.18;w=h?19:9;z=.72;co=-.03-teg*.15-pmp*.28-h*.10+tg*.05*teg;kd=.85;jk=.08+teg*.20-pmp*.12;mr=cl(-(g.vs||0)*.16,-.11,.11);pt=cl((g.vs||0)*.24,-.22,.22);mood=teg>.62||h?'kuat':lr?'ngeri':'fokus';bahu=.05+teg*.12;{const q=g.sm||0;G.x-=q*(fp?.55:1.25);G.y-=Math.abs(q)*.35;G.z-=Math.abs(q)*.3;e-=Math.abs(q)*(fp?.28:.5);pt-=q*.42;mr+=q*.09;jk+=Math.abs(q)*.14;kd=.95+Math.abs(q)*.2;if(g.ss>0){w=17;z=.7;mood='kuat'}}}
 if(S=='gulung0'){G=ke(-1,2.8,2.6);e=.8;mood=g.lama?'kecewa':'netral';if(g.lama){ang=.3;co=.08}}
 if(!['ayun','lontar'].includes(S))G.add(up);if(pl.lt>.02){G.y+=.5;mood=S=='siap'?'senang':mood}
 const o={vx:pl.lx||0,vz:pl.lz||0,udara:pl.lt>.03,jongkok:O.P('jk',jk,12,.8,dt),condong:O.P('co',co+cl((pl.az||0)*.022,-.24,.22),12,.62,dt),putar:O.P('pt',pt+(S=='siap'?cl((pl.w||0)*-.035,-.3,.3):0),S=='lontar'?22:S=='tarik'?16:11,.65,dt),miring:O.P('mr',mr+cl((pl.ax||0)*-.02-(pl.w||0)*sp*.016,-.22,.22)*(S=='tarik'?.5:1),S=='tarik'?14:9,.62,dt),kuda:O.P('kd',kd,8,1,dt),bahu,angguk:ang,toleh:tol,lelah:pl.lelah,tanah:tanahLokal};O.mood=pl.paksa||mood;if(fp){o.condong*=.25;o.miring*=.4;o.jongkok*=.4}
 if(S=='siap'&&sp>.3&&!fp)o.toleh+=cl((pl.da||0)*.6,-.7,.7);
 {const md=S=='dapat',ml=md?'d':dua?(S=='ayun'||S=='lontar'||(S=='terbang'&&g.t<.25)?'b':'r'):pl.is?'i':'f';if(pl.md!=null&&md!=pl.md)O.inersia(md?.2:.42,/^(?!upperleg|lowerleg|foot|toe)/);else if(pl.ml&&ml!=pl.ml)O.inersia(.3,/^(upperarm|lowerarm|wrist|lowerarm02).*\.L$/);pl.md=md;pl.ml=ml}
 if(S!='siap'||fp){const K=kail.position,a=Math.atan2(K.x-pl.wx,K.z-pl.wz)-pl.yaw,d=((a+Math.PI)%6.28319+6.28319)%6.28319-Math.PI;o.toleh+=S=='siap'?0:cl(d,-.8,.8);if(fp)o.angguk=kam.pit*.4}else if(sp<.2){pl.lt2=(pl.lt2||0)-dt;if(pl.lt2<0){pl.lt2=1.5+Math.random()*4;pl.th=(Math.random()-.5)*1.1;pl.ag=(Math.random()-.4)*.2}o.toleh+=pl.th||0;o.angguk+=pl.ag||0;O.gz=(pl.th||0)*.5}
 if(S=='dapat'){const f0=g.ik?.sampah,L=Math.min(ikG.userData.L*4.2,3.1),Lb=ikG.userData.L,R0=f0?{E:0,b:0,r:0}:ronta(g.t,Lb),hk=g.t<.12?1:O.P('hk',0,5.6-2.1*(pl.hkg||0),.74,dt),yT=(Lb>1.4?2.35:3.0)-hk*1.75+Math.sin(t*1.5)*.035,gx=Math.sin(t*.55)*.07-R0.r*.045;
  // ikan ditaruh dulu, lalu kedua tangan ditempelkan ke dada dan pangkal ekornya
  const u=ikG.userData,hg=pl.hkg||0;Object.assign(o,{condong:hk*.42-.05-.07*hg-R0.E*.05,putar:gx,miring:R0.r*.02,kuda:.3+.2*hg,jongkok:.05+hk*.30+R0.E*.04,toleh:Math.sin(t*.45)*.14,angguk:g.t<1.5||(g.t%8.5)<1.5?.24:-.03,bahu:hk*.05+R0.E*.05,vx:0,vz:0});O.mood=pl.paksa||(g.t<1.7?'ketawa':'senang');jo.visible=false;
  if(!u.m){const B=u.kotak??=(()=>{const r=ikG.rotation.clone(),p=ikG.position.clone(),P=ikG.parent;ikG.rotation.set(0,0,0);ikG.position.set(0,0,0);P.remove(ikG);const b=new THREE.Box3().setFromObject(ikG);P.add(ikG);ikG.rotation.copy(r);ikG.position.copy(p);return{y:b.min.y/sc1,x:Math.min(1.6,(b.max.x-b.min.x)/2/sc1*.62),cx:(b.max.x+b.min.x)/2/sc1,cz:(b.max.z+b.min.z)/2/sc1}})(),y=yT-.5,z=3.3-hk*.25;
   o.R={G:ke(-B.x,y,z),f:ke(.2,0,1),d:ke(-1,0,0),pole:ke(-.9,-1,-.2),curl:.2};o.L={G:ke(B.x,y,z),f:ke(-.2,0,1),d:ke(1,0,0),pole:ke(.9,-1,-.2),curl:.2};O.gerak(dt,o);ikG.position.set(-B.cx*sc1,O.in.position.y+(y-.1-B.y)*sc1,(z-B.cz)*sc1);ikG.rotation.set(0,gx*.5,0);return}
  const pg=u.pg??=(()=>{const p=pegang(u.pp,ikG.scale.x/sc1,O.rt),k=p.sk,yb=s=>p.di(s).yb*k,a=yb(p.sf),b=yb(p.sb);p.rz=Math.atan2(b-a,(p.sb-p.sf)*k)*.35;const xf=(.5-p.sf)*k,xb=(.5-p.sb)*k,c=Math.cos(p.rz),n=Math.sin(p.rz),fy=xf*n+a*c,by=xb*n+b*c;p.y=Math.max(.6,Math.min(2.8,6.3-(Math.max(p.atas,u.atas*.86)*k-(fy+by)/2)))-(fy+by)/2;p.z=Math.max(3.35-.5*hg,O.perut()+.5+p.m);
   const fi=y=>Math.atan2(3.1-y,p.z-.5);p.L=p.tangan('.L',p.sf,cl(fi(p.y+fy)+.2,.15,.75),.25);p.R=p.tangan('.R',p.sb,cl(fi(p.y+by)+.45,.4,1.05),.1);return p})();
  u.fz=(u.fz||0)+dt*(2+R0.E*16);u.uL.set(.022+.05*R0.E,u.fz,R0.b*.85+Math.sin(t*.8)*.05,.07+.10*cl(Lb/1.3,0,1));ikG.rotation.set(.10+R0.r*.05,gx*.5,pg.rz-R0.r*.06);
  const pI=ke(pg.cx*pg.sk,pg.y-hk*1.75+Math.sin(t*1.5)*.035+R0.r*.05,pg.z-hk*.25),qI=new THREE.Quaternion().setFromEuler(ikG.rotation),pasangT=(h,sd)=>{const q=new THREE.Quaternion(),G=lengkung(u.uL,h.G,ke(0,0,0),q).multiplyScalar(pg.sk).applyQuaternion(qI).add(pI);q.premultiply(qI);return{po:h.po,G,d:h.D.clone().applyQuaternion(q),f:h.F.clone().applyQuaternion(q),pole:ke(sd*.9,-1,-.2)}};
  o.L=pasangT(pg.L,1);o.R=pasangT(pg.R,-1);O.gerak(dt,o);ikG.position.set(pI.x*sc1,O.in.position.y+pI.y*sc1,pI.z*sc1);return}
 jo.visible=!dlg;const e1=O.P('e',e,w*1.05,z,dt),Gp=O.PV('G',G,w,z+.1,dt);
 // ikut goyangan panggul
 {const B=O.pangkal?.['upperarm01.R'];if(B){const v=Gp.clone().sub(B),m=5.25;if(v.length()>m)Gp.copy(B).addScaledVector(v.normalize(),m)}}
 const goy=Math.sin(O.ph*12.566)*.07*ss(sp,.3,1);Gp.y+=goy;Gp.x+=Math.sin(O.ph*6.283)*.1*ss(sp,.3,1);
 const ys=O.P('ys',S=='tarik'||S=='tunggu'?-(g.sm||0)*(fp?.75:1.05):0,17,.62,dt),d=ke(Math.sin(ys)*Math.cos(e1),Math.sin(e1),Math.cos(ys)*Math.cos(e1)),yo=O.in.position.y;const Gm=Gp.clone().multiplyScalar(sc1);Gm.y+=yo;const grip=.245;jo.rotation.set(Math.PI/2-e1,ys,O.P('rl',S=='tarik'&&!g.sm?mr*.8:0,8,.8,dt),'YXZ');d.set(0,1,0).applyEuler(jo.rotation);jo.position.copy(Gm).addScaledVector(d,-grip);
 const gl=(S=='tarik'&&tekan)||S=='gulung0';pl.gv=lerp(pl.gv||0,gl?(S=='tarik'?13.5-5.5*cl(g.pmv||0,-1,1):14):S=='tunggu'?(g.trk||0)*5.2+((g.ts??-9)>g.t-.55&&g.t-g.ts>.2?9:0):0,1-Math.exp(-dt*12));pl.gl=(pl.gl||0)+pl.gv*dt;const u=jo.userData,rh=u.reel.userData;rh.h.rotation.x=-pl.gl;rh.sp.rotation.y=pl.gl*2.4+(lr&&!tekan?t*30:0);O.g.updateWorldMatrix(true,false);jo.updateWorldMatrix(true,true);
 o.R={G:Gp,d,f:ke(.28,-.25,1),pole:ke(S=='ayun'?-1:-.75,S=='ayun'?.1:-1,-.35),pola:'joran'};
 if(dua){if(S=='ayun'||S=='lontar'||(S=='terbang'&&g.t<.25)){const b=Gp.clone().addScaledVector(d,-1.9);o.L={G:b,d,f:ke(-.35,-.2,1),pole:ke(.8,-1,-.2),pola:'joran'}}else{const k=O.in.worldToLocal(rh.h.localToWorld(ke(.043,-.045,0)));o.L={G:O.PV('Lh',k,40,1,dt),f:ke(-.72,-.12,.62),d:ke(.1,1,.12),pole:ke(1,-.75,-.25),pola:'cubit'}}}
 else{O.s.Lhx=O.s.Lhy=O.s.Lhz=undefined;if(pl.is){const[n,f]=ISY[pl.is];pl.iw+=dt;const h=7.4*(O.jv(5).y/7.62),q=pl.iw/n,b=ss(q,0,.2)*(1-ss(q,.78,1)),tg=f(pl.iw,h),rs=ke(2.3,1.3,.7);tg.W=O.PV('Wi',rs.lerp(tg.W,b),16,.8,dt);tg.k=b;tg.pole=ke(.42,-1,-.35).lerp(tg.pole,ss(b,.45,1));o.L=tg;if(pl.is=='lambai')O.mood='senang';if(pl.is=='kepal')O.mood='ketawa';if(q>=1||sp>.6)pl.is=null}else O.s.Wix=O.s.Wiy=O.s.Wiz=undefined}
 O.gerak(dt,o);
 const wT=jo.localToWorld(ke(0,u.L,0)),k=S=='tarik'?.14+teg*.62:S=='sambar'?.2:S=='ayun'?0:S=='tunggu'?.03+(g.trk||0)*.07+(g.pls||0)*.3:.022,dir=kail.position.clone().sub(wT).normalize();jo.getWorldQuaternion(q1).invert();dir.applyQuaternion(q1);const ev=O.s.e.v,x=ke(dir.x,0,dir.z).multiplyScalar(u.L*k);x.z+=cl(ev*.075,-.38,.38)*u.L*.55;
 const bx=O.P('bx',x.x,32,.32,dt),bz=O.P('bz',x.z,32,.32,dt);u.u.value.set(bx,-(bx*bx+bz*bz)*.4/u.L,bz)}
// debu pasir saat berlari
const pasirP=(x,y,z)=>{for(let i=0;i<5;i++){const j=pi++%60;pP.set([x,y+.03,z],j*3);pV[j]=[(Math.random()-.5)*.9-(pl.ux||0)*.12,.5+Math.random()*.9,(Math.random()-.5)*.9-(pl.uz||0)*.12,0]}};
const pP=new Float32Array(180).fill(-99),pV=Array.from({length:60},()=>[0,0,0,9]),pG=new THREE.BufferGeometry();pG.setAttribute('position',new THREE.BufferAttribute(pP,3));const pasirT=new THREE.Points(pG,new THREE.PointsMaterial({color:'#d8c094',size:.045,transparent:true,opacity:.75,depthWrite:false}));pasirT.frustumCulled=false;sc.add(pasirT);let pi=0;
const noda=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,.62)');r.addColorStop(.5,'rgba(0,0,0,.28)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.renderOrder=1;O.g.add(m);return m})();
function lompat(){if(pl.lt>0||!['siap','tunggu'].includes(g.s)||mode!='main')return;pl.vy=3.55;pl.lt=.001;O.dorong('dg',-3);SU?.lompat();C.lapor('lompat',D2({}));if(D.sp.id=='biwa'&&!pl.kucing){pl.lk=(pl.lk||0)+1;if(pl.lk>=5){pl.kucing=1;susunBenda();for(let i=0;i<2;i++)SU?.n({t:i*.5,f:560,f1:820,a:.08,d:.3,v:.22,type:'triangle',gema:.3});kabar('Meong?','Ada yang terbangun di dermaga.')}}}

const redam=(x,v,to,w,dt)=>{const e=Math.exp(-w*dt),j=x-to,k=(v+w*j)*dt;return[to+(j+k)*e,(v-w*k)*e]};
function main(dt,t){
 let x=joy.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),y=joy.y+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),l=Math.min(1,Math.hypot(x,y));if(g.s=='tarik'||g.s=='tunggu'){x=0;l=Math.min(1,Math.abs(y))}if(l<.12)l=0;if(!['siap','ayun','tunggu','sambar','tarik'].includes(g.s)||dlg||menu)l=0;
 pl.fpA=pl.fp&&g.s!='dapat'&&!dlg&&!menu;if(dlg&&npc)pl.tj=Math.atan2(npc.x-pl.x,npc.z-pl.z);
 // kecepatan: setengah tuas berjalan, penuh berlari
 const dlm=D.kapal||D.sp.mode=='dermaga'?0:cl(-D.H(pl.x,pl.z)*1.5,0,.6);let vm=g.s=='siap'?(l<.6?l/.6*1.55:lerp(1.55,D.kapal?2.9:4.9,(l-.6)/.4)):l*1.35;vm*=1-dlm*.75;
 const a=kam.yaw-(l?Math.atan2(x,-y):0),tx=-Math.sin(a)*vm*(l?1:0),tz=-Math.cos(a)*vm*(l?1:0),kq=(l?17:21)*(pl.lt?.3:1),v0=Math.hypot(pl.ux||0,pl.uz||0);if(!pl.lt&&g.s=='siap'&&(pl.rem=Math.max(0,(pl.rem||0)-dt))==0&&v0>2.6&&(l?(pl.ux*tx+pl.uz*tz)<-.25*v0*vm:pl.l0)){pl.rem=.45;O.dorong('jk',l?3.4:2.2);O.dorong('co',l?-1.6:-2.6);if(!D.kapal&&D.sp.mode!='dermaga')pasirP(pl.x,D.H(pl.x,pl.z),pl.z)}pl.l0=l>0;[pl.ux,pl.qx]=redam(pl.ux||0,pl.qx||0,tx,kq,dt);[pl.uz,pl.qz]=redam(pl.uz||0,pl.qz||0,tz,kq,dt);
 const nx=pl.ux*dt,nz=pl.uz*dt;if(Math.hypot(pl.ux,pl.uz)>.03){const ok=(X,Z)=>{const h=D.pijak(X,Z);return h!=null&&h-(pl.y+pl.lt)<.45};if(ok(pl.x+nx,pl.z+nz)){pl.x+=nx;pl.z+=nz}else if(ok(pl.x+nx,pl.z)){pl.x+=nx;pl.uz*=.7}else if(ok(pl.x,pl.z+nz)){pl.z+=nz;pl.ux*=.7}else{pl.ux*=.5;pl.uz*=.5}}
 pl.v=Math.hypot(pl.ux,pl.uz);
 if(pl.fpA)pl.tj=kam.yaw+Math.PI;else if(g.s=='siap'){if(dlg&&npc)pl.tj=Math.atan2(npc.x-pl.x,npc.z-pl.z);if(l)pl.tj=Math.atan2(pl.ux,pl.uz)}else if(g.s=='dapat')pl.tj=kam.yaw+.3;else pl.tj=(g.s=='ayun'||g.s=='lontar')?kam.yaw+Math.PI:Math.atan2(kail.position.x-pl.wx,kail.position.z-pl.wz);
 const da=((pl.tj-pl.yaw+Math.PI)%6.28319+6.28319)%6.28319-Math.PI,py=pl.yaw;{const[a1,v1]=redam(0,pl.w||0,da,pl.fpA?40:g.s=='siap'?(l?17:12):13,dt);pl.yaw+=a1;pl.w=v1}pl.da=da;
 const cy=Math.cos(pl.yaw),sy=Math.sin(pl.yaw),lz=pl.ux*sy+pl.uz*cy,lx=pl.ux*cy-pl.uz*sy,q9=1-Math.exp(-dt*8);pl.az=lerp(pl.az||0,(lz-(pl.lz||0))/dt,q9);pl.ax=lerp(pl.ax||0,(lx-(pl.lx||0))/dt,q9);pl.lx=lx;pl.lz=lz;
 if(pl.lt>0){pl.vy-=9.8*dt;pl.lt+=pl.vy*dt;if(pl.lt<=0){pl.lt=0;O.dorong('dg',-9);O.onLangkah(.1,.05,1,1);O.onLangkah(-.1,-.05,1,-1)}}
 pl.y=lerp(pl.y,D.pijak(pl.x,pl.z)??pl.y,1-Math.exp(-dt*14));O.g.position.set(pl.x,pl.y+pl.lt,pl.z);O.g.rotation.y=pl.yaw;noda.position.y=.02-pl.lt;noda.scale.setScalar(.95+pl.lt*.5);noda.material.opacity=(.8-pl.lt*.5)*(D.w.mlm>.5?.5:1);
 const w=O.g.getWorldPosition(new V);pl.wx=w.x;pl.wz=w.z;D.langkah(dt,w);O.g.updateWorldMatrix(true,true);O.g.getWorldPosition(w);
 O.orangPertama(!!pl.fpA);
 g.t+=dt;pose(dt,t);hidupkan(dt,t,w);dlgF(dt);const T=hit(jo),K=kail.position,sul=SULIT[S.sulit];let sag=.25,mk=!dlg;
 if(g.s=='siap'||g.s=='ayun'){const q=1-Math.exp(-dt*9);tmp.set(T.x,T.y-.55,T.z);if(g.s=='ayun')tmp.y=T.y-.35;K.lerp(tmp,q);if(K.distanceTo(T)>1.6)K.copy(tmp);sag=0;
  if(g.s=='ayun'){g.daya+=dt*.75*g.naik;if(g.daya>1){g.daya=1;g.naik=-1}if(g.daya<0){g.daya=0;g.naik=1}$('lkc').setAttribute('stroke-dasharray',`${g.daya*100} 100`)}}
 else if(g.s=='lontar'){tmp.set(T.x,T.y-.3,T.z);K.lerp(tmp,.5);sag=0;if(g.t>.23)lontar(g.p)}
 else if(g.s=='terbang'){const q=Math.min(1,g.t/g.dur);K.lerpVectors(g.a,g.b,q);K.y=lerp(g.a.y,0,q)+Math.sin(q*Math.PI)*(1.2+g.dur*1.9);sag=.1;if(q>=1)mendarat()}
 else if(g.s=='tunggu'){const h=D.tinggi(K.x,K.z);let dip=0;const trk=tekan&&g.tkn&&g.tk>=.24;if(tekan&&g.tkn)g.tk+=dt;g.trk=lerp(g.trk||0,trk?1:0,1-Math.exp(-dt*6));g.pls=Math.max(0,(g.pls||0)-dt*2.6);g.vu=(g.vu||0)*Math.exp(-dt*5.2);
  g.ss=Math.max(0,(g.ss||0)-dt);g.sm=g.ss>0?g.sk:0;bacaSamping();if(Math.abs(g.vl||0)>.03){const X=pl.wx-K.x,Z=pl.wz-K.z,d=Math.hypot(X,Z)||1,nx=K.x+Z/d*g.vl*dt,nz=K.z-X/d*g.vl*dt;if(D.H(nx,nz)<-.3){K.x=nx;K.z=nz}g.vl*=Math.exp(-dt*3.4)}
  {const v=g.vu+g.trk*.85*REEL[S.reel].cepat,dx=pl.wx-K.x,dz=pl.wz-K.z,d=Math.hypot(dx,dz)||1;if(v>.02){K.x+=dx/d*v*dt;K.z+=dz/d*v*dt}
   if(trk){if(g.minat<.65)pesan('Tarik pelan. Lepas sesekali supaya umpan turun.');else pesan('Ikan mengikuti umpan. Tetap pelan.');g.minat=Math.min(1,(g.minat||0)+dt*.2*SUKA[S.umpan].t);g.kl=(g.kl||0)+dt;if(g.kl>.17){g.kl=0;SU?.klik(.05)}if(Math.random()<dt*3)cincin(K.x,K.z,.3)}else g.minat=Math.max(0,(g.minat||0)-dt*.035);
   $('lkc').setAttribute('stroke-dasharray',`${g.minat*100} 100`);
   if(d<3.4||D.H(K.x,K.z)>-.2){pesan('Umpan sampai di tepi. Lempar lagi.');ganti('gulung0');}}
  if(g.s=='tunggu')g.sisa-=dt*(1+(g.minat||0)*2.4);if(g.s=='tunggu'&&g.sisa<0){if(g.cuil>0){g.cuil--;g.sisa=.7+Math.random()*1.3;g.dip=.45;cincin(K.x,K.z,.45);SU?.tetes(sisi(),1.6)}else{const f=gigit();panasIkan(f.k);ganti('sambar',{ik:f});aksi('Sentak!','tarik',1);pesan('Ikan menyambar. Tekan sekarang!');SU?.sambar(sisi());percik(K,22,1);cincin(K.x,K.z,1,3);S.getar&&navigator.vibrate?.([80,40,80])}}
  g.dip=Math.max(0,(g.dip||0)-dt);dip=Math.sin(g.dip/.45*Math.PI)*.07;K.y+=(h-.012-dip-K.y)*(1-Math.exp(-dt*16));if(Math.random()<dt*.5)cincin(K.x,K.z,.22);sag=.9*(1-.7*(g.trk||0))*(1-(g.pls||0))}
 else if(g.s=='sambar'){K.y=D.tinggi(K.x,K.z)-.16-.06*Math.sin(g.t*22);if(Math.random()<dt*7)cincin(K.x,K.z,.55);sag=.08;if(g.t>sul.j){lepas('Terlambat. Ikan mengambil umpan dan pergi.')}}
 else if(g.s=='tarik'){const f=g.ik,mx=Math.min(JORAN[S.joran].kuat,SENAR[S.senar].lb/2.2,REEL[S.reel].tarik*7),r=cl(f.kg/mx,.25,f.khusus?1.25:2.6),lr=g.lari>0;g.lari-=dt;if(g.lari<-(1.3+1.6*(1-g.st)))g.lari=(.8+Math.random()*1.5)*g.st+.15;
  g.st=Math.max(.12,g.st-dt*(g.teg>.22?.055/Math.max(.6,r):-.02));const gay=(lr?1:.32)*g.st*sul.k*Math.sqrt(r);
  g.teg+=dt*((tekan?.34+gay*.75:-.62+gay*.28));g.teg=cl(g.teg,0,1.05);g.d+=dt*(tekan?-1.75*REEL[S.reel].cepat*(1-.55*gay):(lr?1.9*g.st*Math.min(1.3,r+.3):.12));
  g.at=(g.at??1.2)-dt;if(g.at<0){g.ar=-(g.ar??(Math.random()<.5?1:-1));g.at=1.9+Math.random()*2.2}g.ar??=1;g.vs=lerp(g.vs||0,g.ar*g.st*(lr?1.7:.7),1-Math.exp(-dt*4));g.sv=(g.sv||0)*Math.exp(-dt*5);g.sudut+=dt*(g.vs*.22+g.sv);g.ss=Math.max(0,(g.ss||0)-dt);g.sm=(g.ss>0?g.sk:0);g.it=Math.max(0,(g.it||0)-dt);bacaSamping();{const sr=Math.abs(g.vs)>.16?-Math.sign(g.vs):0;if(sr!==sar){sar=sr;$('pKi').classList.toggle('on',sr<0);$('pKa').classList.toggle('on',sr>0)}}if(Math.random()<dt*g.teg*.9)SU?.derit(.05+g.teg*.12);g.d=Math.min(g.d,g.d0+16);
  K.x=pl.wx+Math.sin(g.sudut)*g.d;K.z=pl.wz-Math.cos(g.sudut)*g.d;let hh=D.tinggi(K.x,K.z);
  if(rn){const d={x:K.x,z:K.z,ax:pl.wx,az:pl.wz,lari:lr,gulung:tekan,tn:g.st,sisi:Math.abs(g.sv||0)>.05?g.sv:g.vs,muka:hh,jrk:g.d,dsr:Math.max(.2,hh-D.H(K.x,K.z))};
   if(!rn.j&&lr&&g.d>6&&g.t>1&&!f.o.dasar&&d.dsr>rn.L*.6&&(g.lj=(g.lj||0)-dt)<=0&&Math.random()<dt*(.25+.9*rn.o.lon)*g.st){rn.lompat(d);g.lj=3.5}
   const e=rn.maju(dt,t,d),kc=rn.L;K.copy(rn.mulut);g.jl=rn.j?rn.j.T-rn.j.t:0;
   if(e=='keluar'){tmp.copy(rn.G.position).setY(hh);percik(tmp,34+kc*26|0,.85+kc*.16);smr.sembur(tmp,.65+kc*.5);cincin(tmp.x,tmp.z,1.2+kc*.5,3);SU?.percik(.7+kc*.25,sisi())}
   if(e=='masuk'){tmp.copy(rn.G.position).setY(hh);percik(tmp,54+kc*40|0,.95+kc*.18);smr.sembur(tmp,.9+kc*.6);cincin(tmp.x,tmp.z,1.7+kc*.8,4);SU?.percik(1.1+kc*.3,sisi());kam.gc=Math.max(kam.gc||0,.4)}
   if(e=='selesai'){const X=K.x-pl.wx,Z=K.z-pl.wz;g.d=Math.hypot(X,Z);g.sudut+=((Math.atan2(X,-Z)-g.sudut+Math.PI)%6.28319+6.28319)%6.28319-Math.PI}
   // air: kucuran saat di udara, alur dan kibasan ekor saat dekat permukaan
   if(rn.j){if(rn.ekor.y>hh+.1&&Math.random()<dt*26)percik(rn.ekor,2,.22)}else{const at=rn.dal-(rn.G.userData.atas||.15)*kc,dg=1-ss(at,.02,.34);if(Math.random()<dt*Math.min(3.2,.7+rn.v*1.1)*(.3+.7*dg)){tmp.copy(rn.G.position);cincin(tmp.x,tmp.z,(.35+kc*.45)*(.5+dg*.5))}
    if(dg>.35&&Math.random()<dt*(1.5+rn.ker*9)*dg){tmp.copy(rn.ekor).setY(hh);percik(tmp,3+rn.ker*9|0,.35+rn.ker*.55);if(rn.ker>.35&&Math.random()<.35)smr.sembur(tmp,.18+rn.ker*.32*Math.min(1.6,kc));else if(Math.random()<.3)smr.buih(tmp,.3+kc*.35,1.3);if(rn.ker>.4&&Math.random()<.3)SU?.percik(.22,sisi())}}
   jnd.atur(rn,hh,dt)}
  else{K.y=hh-.06;if(Math.random()<dt*(lr?9:3)){cincin(K.x,K.z,lr?1:.5);if(lr)percik(K,9,.8)}}
  if(tekan){g.kl=(g.kl||0)+dt;if(g.kl>.075){g.kl=0;SU?.klik(g.teg)}}else if(lr){g.kl=(g.kl||0)+dt;if(g.kl>.045){g.kl=0;SU?.drag(.5+g.teg)}}
  g.pts=g.teg>=1?g.pts+dt:0;g.lm=g.teg<.03?g.lm+dt:0;$('tB').style.left=cl(g.teg,0,1)*100+'%';$('tJ').textContent=Math.max(0,g.d-2).toFixed(0)+' m';
  pesan(g.teg>.82?'Lepas dulu! Senar hampir putus.':g.it>0?g.info:!lr&&g.t>1.6&&sar?`Ikan ke ${sar<0?'kanan':'kiri'}. Sentak ke ${sar<0?'kiri':'kanan'}!`:lr&&tekan&&g.teg>.6?'Ikan melawan. Kendurkan sebentar.':g.teg<.15?'Senar kendur. Tahan Gulung.':'Tahan Gulung, jaga jarum di hijau.');sag=.35*(1-g.teg);
  const an=()=>{};if(rn?.j){}else if(g.pts>.22){an();lepas(`Senar putus. ${f.o.n} terlalu kuat untuk alat ini.`,1)}else if(g.lm>2.6){an();lepas('Senar terlalu kendur. Ikan lepas.')}else if(g.d<3.1||(D.H(K.x,K.z)>-.12&&g.d<9)){an();dapat()}}
 else if(g.s=='gulung0'){g.kl=(g.kl||0)+dt;if(g.kl>.07){g.kl=0;SU?.klik(.2)}tmp.set(T.x,T.y-.5,T.z);const d=K.distanceTo(tmp);K.lerp(tmp,Math.min(1,dt*Math.max(16,d*2)/Math.max(d,.01)*.9));if(D.H(K.x,K.z)<0&&d>3)K.y=Math.max(K.y,D.tinggi(K.x,K.z));if(d<.4&&g.t>(g.lama||0.9))ganti('siap');sag=.1}
 if(g.s=='dapat')mk=false;kail.visible=mk&&g.s!='tarik';tali.visible=mk;const air=['tunggu','sambar','tarik'].includes(g.s);kum.visible=mk&&!air;kum.position.set(K.x,K.y-.2,K.z);kum.rotation.set(0,pl.yaw,Math.sin(t*3)*.1-(g.s=='terbang'?0:1.2));
 kail.scale.setScalar(air||g.s=='terbang'?Math.max(1,K.distanceTo(cam.position)/7.5):1);kail.rotation.set(air?Math.sin(t*1.3)*.13:0,0,air?Math.cos(t*1.7)*.13:0);
 if(mk){senarJoran();const T2=hit(jo),R0=T2,p=gL.attributes.position,L=T2.distanceTo(K);p.setXYZ(0,R0.x,R0.y,R0.z);for(let i=1;i<gN;i++){const q=(i-1)/(gN-2);let yy=lerp(T2.y,K.y+(rn?0:.06*kail.scale.x),q)-Math.sin(q*Math.PI)*sag*Math.min(1.1,L*.045)*(1-q*.6);if(air&&!rn&&q>.3)yy=Math.max(yy,.05);p.setXYZ(i,lerp(T2.x,K.x,q),yy,lerp(T2.z,K.z,q))}p.needsUpdate=true}
 for(const m of riak){const d=m.userData;d.t+=dt;const q=d.t/1.5;m.visible=q>0&&q<1;if(m.visible){m.scale.setScalar(.12+q*d.s*1.15);m.material.opacity=(1-q)*.38*(D.w.mlm>.5?.4:1)}}
 for(let i=0;i<cN;i++){const v=cV[i];if(v[3]<1.4){v[3]+=dt;v[1]-=9.8*dt;cP[i*3]+=v[0]*dt;cP[i*3+1]+=v[1]*dt;cP[i*3+2]+=v[2]*dt;if(cP[i*3+1]<-.1){cP[i*3+1]=-99;v[3]=9}}}smr.maju(dt);cG.attributes.position.needsUpdate=true;cM.opacity=D.w.mlm>.5?.35:.85;
 if(g.s=='siap'&&Math.random()<dt*.12){const a=kam.yaw+(Math.random()-.5),r=10+Math.random()*16,X=pl.wx-Math.sin(a)*r,Z=pl.wz-Math.cos(a)*r;if(D.H(X,Z)<-1){cincin(X,Z,.9,3);percik(new V(X,0,Z),9,.8)}}
 // kamera
 for(let i=0;i<60;i++){const v=pV[i];if(v[3]<.7){v[3]+=dt;v[1]-=6*dt;for(let c=0;c<3;c++)pP[i*3+c]+=v[c]*dt;if(v[3]>=.7)pP[i*3+1]=-99}}pG.attributes.position.needsUpdate=true;
 const dp=g.s=='dapat',ftk=['tunggu','sambar','tarik'].includes(g.s);let yw=kam.yaw;
 if(ftk){let a=Math.atan2(-(K.x-w.x),-(K.z-w.z)),d=((a-kam.yaw+Math.PI)%6.28319+6.28319)%6.28319-Math.PI;if(!pts.size&&!l)kam.yaw+=d*(1-Math.exp(-dt*(g.s=='tarik'?2:.9)))}
 kam.gc=Math.max(0,(kam.gc||0)-dt*2.2);const gn=S.guncang*(kam.gc**2*.02+(g.s=='tarik'?g.teg*.006:0)+(D.w.amp>2?.004:0)),gx=Math.sin(t*37)*gn,gy=Math.sin(t*43+1)*gn,lrk=ss(pl.v,2.2,4.2);
 if(dlg&&npc){const h=npc.bone('head').getWorldPosition(new V),a=Math.atan2(w.x-h.x,w.z-h.z)+.62;h.y+=.02;const P=ke(h.x+Math.sin(a)*1.5,h.y+.03,h.z+Math.cos(a)*1.5),q=kam.dl?1-Math.exp(-dt*5):1;kam.dl=1;const kn=ke(Math.cos(a),0,-Math.sin(a)).multiplyScalar(-.12);kam.p.lerp(P,q);kam.l.lerp(h.add(kn).setY(h.y-.2),q);cam.position.copy(kam.p);cam.lookAt(kam.l);cam.fov=lerp(cam.fov,34,q)}
 else if(menu){kam.dl=0;const a=t*.05+.5,P=ke(w.x+Math.sin(a)*2.9,w.y+1.35+Math.sin(t*.2)*.12,w.z+Math.cos(a)*2.9);if(!D.kapal)P.y=Math.max(P.y,D.H(P.x,P.z)+.4);kam.p.lerp(P,1-Math.exp(-dt*3));cam.position.copy(kam.p);cam.lookAt(w.x-Math.cos(a)*.75,w.y+1.25,w.z+Math.sin(a)*.75);cam.fov=lerp(cam.fov,40,.05)}
 else if(pl.fpA){kam.dl=0;const h=O.bone('head').localToWorld(ke(0,.42,1.05)),y0=w.y+O.jv(5).y*O.sc+O.in.position.y+.045,q=1-Math.exp(-dt*(kam.init?999:30));kam.eye??=new V;tmp.set(lerp(w.x+Math.sin(pl.yaw)*.1,h.x,.55),lerp(y0,h.y,.55),lerp(w.z+Math.cos(pl.yaw)*.1,h.z,.55));kam.eye.lerp(tmp,kam.init||kam.eye.distanceTo(tmp)>1.5?1:q);kam.init=0;cam.position.copy(kam.eye);kam.p.copy(kam.eye);
  const pt=cl(kam.pit,-1.1,1.25),cp=Math.cos(pt);kam.l.set(kam.eye.x-Math.sin(yw)*cp,kam.eye.y-Math.sin(pt),kam.eye.z-Math.cos(yw)*cp);cam.position.add(tmp.set(0,gy*.5,0));cam.lookAt(kam.l);cam.rotateZ(gx+Math.sin(O.ph*6.283)*.007*ss(pl.v,.3,3)+(D.kapal?D.kapal.rotation.z*.35*Math.sin(yw)+D.kapal.rotation.x*.35*Math.cos(yw):0));cam.fov=lerp(cam.fov,g.s=='tarik'?60:66+lrk*6,1-Math.exp(-dt*5))}
 else{kam.dl=0;let ty=w.y+1.4,ds2=kam.d*(1+lrk*.1),px=.55,pt=kam.pit;if(dp){const m=ss(g.t,.0,1.6);yw=kam.yaw+lerp(.75,0,m)+Math.sin(t*.35)*.1;ds2=lerp(2.3,2.85,m);px=.74;ty=w.y+1.2;pt=lerp(-.02,.07,m)}else if(g.s=='tarik'){ds2*=.86;px=.8}
  const cp=Math.cos(pt),r=ke(Math.cos(yw),0,-Math.sin(yw)),f=ke(-Math.sin(yw)*cp,-Math.sin(pt),-Math.cos(yw)*cp),L=ke(w.x,ty+pl.lt*-.5,w.z).addScaledVector(r,px),P=L.clone().addScaledVector(f,-ds2),gh=D.kapal?-9:D.H(P.x,P.z);P.y=Math.max(P.y,gh+.4,D.tinggi(P.x,P.z)+.35);
  const q=kam.init?1:1-Math.exp(-dt*(dp?5:11));kam.init=0;kam.p.lerp(P,q);kam.l.lerp(L.addScaledVector(f,6),kam.p===P?1:q);cam.position.copy(kam.p);cam.lookAt(kam.l);cam.rotateX(gy);cam.rotateZ(gx+O.P('kr',g.s=='tarik'?(g.sm||0)*-.03:0,10,.7,dt));cam.fov=lerp(cam.fov,g.s=='tarik'?45:dp?37:50+lrk*7,1-Math.exp(-dt*4))}
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 SU?.suasana(dt,{t,mode:D.sp.mode,bio:D.sp.bio,amp:D.w.amp,hujan:D.w.hujan,malam:D.w.mlm>.5,lari:lrk,teg:g.s=='tarik'?g.teg:0,musik:S.vm>0,lagu:pilihLagu(),ril:g.s=='tarik'?(g.lari>0&&!tekan?[.8,1.25]:g.lari>0?[.6,1.12]:tekan?[.42,.95]:[0,1]):g.s=='gulung0'?[.28,1.05]:g.s=='tunggu'&&g.trk>.3?[.2,.6]:0});{const b=g.s=='tarik'?cl((g.teg-.74)/.2,0,1)*(.75+.25*Math.sin(t*9)):0;if(b!=bhy)$('bahaya').style.opacity=bhy=b;const e=$('seru'),q=g.s=='sambar';if(q!=sru){sru=q;e.classList.toggle('hid',!q)}if(q){tmp.copy(kail.position);tmp.y+=.35;tmp.project(cam);e.style.transform=`translate(${cl(tmp.x*.5+.5,.06,.94)*W}px,${cl(-tmp.y*.5+.5,.2,.85)*H}px)`}}
 D.pantul(cam);tampil(t);
 // wajah pemain di sudut layar selama menunggu dan menarik
 const mk2=ftk||(g.s=='gulung0'&&g.lama)||(g.s=='siap'&&(pl.sedih>0||pl.gembira>0)&&pl.fp);if(mk2!=muka0){muka0=mk2;$('muka').classList.toggle('hid',!mk2)}if(mk2)potret(w)}
let muka0=false;const fc=new THREE.PerspectiveCamera(24,1,.74,20);fc.layers.set(2);const fBg=new THREE.Color('#1f6ba3');
function potret(){const e=$('muka'),x=e.offsetLeft+3,y=e.offsetTop+3,ww=e.offsetWidth-6,hh=e.offsetHeight-6;if(ww<10)return;const h=O.bone('head').localToWorld(ke(0,.32,.25)),a=pl.yaw+.42;fc.aspect=ww/hh;fc.updateProjectionMatrix();fc.position.set(h.x+Math.sin(a)*1.02,h.y+.02,h.z+Math.cos(a)*1.02);fc.up.set(0,1,0);fc.lookAt(h.x,h.y,h.z);const fp=pl.fpA;if(fp)O.orangPertama(false);
 const s=ren.shadowMap.autoUpdate,c=ren.getClearColor(new THREE.Color),al=ren.getClearAlpha(),f=sc.fog,q=ren.toneMappingExposure;sc.fog=null;ren.shadowMap.autoUpdate=false;ren.toneMappingExposure=Math.max(1,q);ren.setClearColor(D.w.mlm>.5?'#12294a':fBg,1);ren.setScissorTest(true);ren.setScissor(x,H-y-hh,ww,hh);ren.setViewport(x,H-y-hh,ww,hh);ren.render(sc,fc);ren.setScissorTest(false);ren.setViewport(0,0,W,H);ren.setClearColor(c,al);ren.shadowMap.autoUpdate=s;ren.toneMappingExposure=q;sc.fog=f;if(fp)O.orangPertama(true)}
function tampil(t){if(!G().sinema)ren.render(sc,cam);else sin.gambar(sc,cam,{t,sun:D.u.uSun.value,berkas:(D.w.mlm>.5?.1:.3)*(1-D.w.hujan*.8),dingin:D.w.mlm*.7+D.w.hujan*.45})}
const lapis=()=>{O.g.traverse(o=>{if(o!==jo&&o!==noda)o.layers.enable(2)});jo?.traverse(o=>o.layers.disable(2));for(const l of[D.sun,D.hemi,D.lampu])l.layers.enable(2)};

// ---------- cerita: tokoh, benda, percakapan, jurnal
const namaS=id=>SPOT.find(s=>s.id==id).n;let npc=null,bd=[],dekat=null,dlg=null,menu=false,tj=null,lihatT={};
const C=new Cerita(()=>S,(j,d)=>{if(j=='maju')kabar('Tugas',d,1);if(j=='tugas'){kabar('Tugas berikutnya',d);SU?.marimba(523,0,.2);SU?.marimba(784,.12,.2);if(C.bab?.akhir&&!C.tugas)setTimeout(()=>tokoh(),50);susunBenda()}
 if(j=='sisi'){S.koin+=d.koin;kabar('Misi sampingan selesai',`${d.judul}. +${rp(d.koin)} koin`);SU?.tugas()}if(j=='rahasia'){S.koin+=d.koin;kabar(`Rahasia ditemukan: ${d.n}`,`${d.c} +${rp(d.koin)} koin`,0,6500);SU?.tugas();pl.gembira=2}simpan();segar()});
const D2=x=>({spot:D.sp.id,cuaca:D.ck,umpan:S.umpan,...x});
let antriK=[],kT=0;function kabar(a,b,kecil,lama=3800){antriK.push([a,b,lama,kecil]);if(!kT)kabarN()}
function kabarN(){const k=antriK.shift(),e=$('kabar');if(!k){kT=0;e.classList.remove('on');return}e.innerHTML='<b></b><span></span>';e.children[0].textContent=k[0];e.children[1].textContent=k[1];e.classList.add('on');kT=setTimeout(()=>{e.classList.remove('on');kT=setTimeout(kabarN,260)},antriK.length?Math.min(k[2],2600):k[2])}
function tokoh(){const id=D.sp.id,kk=C.bab?.akhir&&C.bab.spot==id&&!C.tugas&&S.c.l>=0,d=kk?KAKEK:NPC[id];if(!npc)npc=new Orang(derau,D.u.uRim);npc.g.removeFromParent();npc.nm=d.n;npc.pakai({...structuredClone(awal),...structuredClone(d.l)});(D.kapal||sc).add(npc.g);
 const m=D.sp.mode,p=m=='kapal'?[-4.4,-.5]:m=='dermaga'?[2.5,-12.5]:m=='sungai'?[3.2,D.garis(3.2)+2.4]:[3.6,D.garis(3.6)+2.8];npc.x=p[0];npc.z=p[1];npc.y=pj0(p[0],p[1])??D.dekY??1;npc.g.position.set(npc.x,npc.y,npc.z);npc.yw=m=='kapal'?1.2:2.6;npc.sapa=0;npc.iw=null}
const pj0=D.pijak.bind(D);D.pijak=(x,z)=>npc&&npc.g.parent&&Math.hypot(x-npc.x,z-npc.z)<.55?null:pj0(x,z);
function susunBenda(){for(const b of bd)b.m?.removeFromParent();bd=[];const id=D.sp.id,o=C.tugas&&C.bab.spot==id&&C.tugas.s.o,ada=k=>S.c.rahasia.includes(k),tr=(k,x,z,l,f,r=1.5,e={})=>{const m=benda[k]?.()||null;if(m){(D.kapal||sc).add(m);m.position.set(x,e.y??(D.kapal?D.dekY:D.H(x,z)),z);if(e.ry)m.rotation.y=e.ry}bd.push({k,x,z,l,f,r,m,...e})};
 const amb=k=>()=>{SU?.uang();isyarat('kepal');C.lapor('cari',D2({o:k}));susunBenda();segar()};
 if(o=='halaman')tr('halaman',-10,D.garis(-10)+3.4,'Ambil halaman',amb('halaman'),1.5,{q:1});if(o=='peti_biru')tr('peti_biru',2.9,-9.75,'Buka peti biru',amb('peti_biru'),1.6,{q:1});if(o=='surat')tr('surat',2.6,12.2,'Ambil surat',amb('surat'),1.7,{q:1});
 const rh=k=>()=>{C.temu(k);susunBenda()};
 if(id=='raja'&&!ada('botol'))tr('botol',-17,D.garis(-17)+.9,'Ambil botol',rh('botol'),1.5,{ry:1});
 if(id=='florida')tr('radio',4.1,0,'Putar radio',()=>{const s='-.- .- .. .-..';let t=0;for(const c of s){if(c==' '){t+=.22;continue}const d=c=='-'?.21:.07;SU?.n({t,f:760,d,a:.005,v:.2});t+=d+.08}C.temu('radio')},1.3,{ry:-1.2});
 if(id=='karang'&&!ada('peti'))tr('peti',25,D.garis(25)+9,'Buka peti',()=>{const b=bd.find(b=>b.k=='peti');b.bk=1;b.l=null;SU?.derit(.3);setTimeout(rh('peti'),1700)},1.8,{ry:2.6});
 if(id=='biwa'&&(ada('kucing')||pl.kucing))tr('kucing',-1.7,-11.9,'Elus kucing',()=>{pl.is=null;O.mood='senang';for(let i=0;i<9;i++)SU?.d({t:i*.13,f:95,d:.09,v:.5,q:3,b:'cokelat'});C.temu('kucing')},1.2,{ry:-2});
 if(id=='karang'&&D.ck=='malam')tr('penyu',-9,D.garis(-9)+3.2,'Amati penyu',rh('penyu'),2.2,{gerak:'penyu'});
 if(id=='amazon')tr('bebek',-6,D.garis(-6)-7,null,null,0,{gerak:'bebek',y:0});
 if(id=='moraine'&&D.ck=='malam'&&!ada('ufo'))tr('ufo',-60,-190,null,null,0,{y:95,gerak:'ufo',lihat:'ufo'});if(id=='lofoten'&&D.ck=='kabut')tr('naga',-20,-46,null,null,0,{y:-2,gerak:'naga',lihat:'naga'});if(id=='natuna'&&D.ck=='senja')tr('paus',-30,-85,null,null,0,{y:-9,gerak:'paus',lihat:'paus'});
 for(const b of bd)if(['ufo','naga','paus','bebek'].includes(b.k)&&b.m&&D.kapal){b.m.removeFromParent();sc.add(b.m)}}
const arahK=new V,ar2=new V;
function hidupkan(dt,t,w){ // tokoh dan benda
 if(npc?.g.parent){const dx=pl.x-npc.x,dz=pl.z-npc.z,d=Math.hypot(dx,dz),me=Math.atan2(dx,dz),dkt=d<4.2||dlg,ty=dkt?me:(D.kapal?1.2:2.6);let a=((ty-npc.yw+Math.PI)%6.28319+6.28319)%6.28319-Math.PI;const q=1-Math.exp(-dt*3.2),dl=a*q;npc.yw+=dl;npc.g.rotation.y=npc.yw;
  const o={vx:0,vz:0,toleh:dkt?cl(a,-.7,.7):Math.sin(t*.4)*.4,angguk:dlg?.03+Math.sin(t*2.3)*.03:0,putar:dlg?Math.sin(t*1.1)*.08:0};if(d<6&&!npc.sapa&&!dlg){npc.sapa=1;npc.iw=0}if(d>12)npc.sapa=0;
  if(npc.iw!=null){npc.iw+=dt;const h=7.4*(npc.jv(5).y/7.62),q=npc.iw/2.4,b=ss(q,0,.2)*(1-ss(q,.78,1)),tg=ISY.lambai[1](npc.iw,h);tg.W=npc.PV('Wi',ke(2.3,1.3,.7).lerp(tg.W,b),16,.8,dt);tg.k=b;o.L=tg;if(q>=1)npc.iw=null}
  else if(dlg&&dlg.ketik){const g=Math.sin(t*2.1),k=ke(1.9,3.0+g*.5,2.5);o.L={W:npc.PV('Wi',k,9,.8,dt),f:ke(-.2,.35,1),d:ke(.2,1,-.2),pole:ke(1,-.8,-.2),curl:.35+.2*g}}else npc.s.Wix=npc.s.Wiy=npc.s.Wiz=undefined;
  npc.mood=dlg?.ketik?(Math.sin(t*21)+Math.sin(t*13)>.1?'ngomong':'santai'):d<5?'senang':'santai';npc.gerak(dt,o)}
 dekat=null;let mn=9;if(!dlg&&!menu&&g.s=='siap'){const dn=npc?.g.parent?Math.hypot(pl.x-npc.x,pl.z-npc.z):9;if(dn<2.3){dekat={l:'Bicara',f:bicaraN};mn=dn}for(const b of bd)if(b.l){const d=Math.hypot(pl.x-b.x,pl.z-b.z);if(d<b.r&&d<mn){mn=d;dekat=b}}}
 const lb=dekat?.l||'';if(lb!==hidupkan.l){hidupkan.l=lb;$('bAjak').classList.toggle('hid',!lb);$('bAjak').innerHTML=lb?I(lb=='Bicara'?'ngobrol':'tangan')+lb:''}
 cam.getWorldDirection(arahK);
 for(const b of bd){const m=b.m;if(b.bk){b.bk=Math.min(2.4,b.bk+dt);m.userData.tutup.rotation.x=-ss(b.bk,1,2.2)*1.75}if(!b.gerak&&b.k=='halaman'){m.rotation.z=Math.sin(t*3)*.05;m.position.y=D.H(b.x,b.z)+.03+Math.abs(Math.sin(t*2.2))*.03}if(b.k=='kucing'){m.userData.H.rotation.y=Math.sin(t*.6)*.5;m.userData.E.rotation.y=Math.sin(t*1.7)*.35;m.scale.set(1,1+Math.sin(t*2.4)*.015,1)}
  if(b.gerak=='penyu'){const s=Math.sin(t*2.2);m.userData.F.forEach((f,i)=>f.rotation.y=(i%2?1:-1)*(.5+s*.45*(i<2?1:-1)));b.z-=dt*.05*Math.max(0,s);m.position.set(b.x,D.H(b.x,b.z),b.z);m.rotation.y=Math.PI/2}
  if(b.gerak=='bebek'){const a=t*.22;b.x=-6+Math.cos(a)*2.6;b.z=D.garis(-6)-6.5+Math.sin(a)*1.7;m.position.set(b.x,D.tinggi(b.x,b.z)-.03,b.z);m.rotation.y=-a-Math.PI/2;if(Math.random()<dt*.8)cincin(b.x,b.z,.35);if(!b.kw&&['tunggu'].includes(g.s)&&Math.hypot(kail.position.x-b.x,kail.position.z-b.z)<2.8){b.kw=1;for(let i=0;i<3;i++)SU?.n({t:i*.24,f:520,f1:330,d:.14,v:.3,type:'sawtooth',fm:120,fr:60,gema:.2});percik(m.position,20,.7);C.temu('bebek')}}
  if(b.gerak=='ufo'){b.tw=(b.tw||0)+(b.lr?dt:0);m.position.set(b.x+Math.sin(t*.5)*6+(b.tw||0)**4*90,95+Math.sin(t*1.3)*2+(b.tw||0)**4*60,b.z);m.rotation.y=t*2;m.scale.setScalar(2.2);if(b.tw>4)m.visible=false}
  if(b.gerak=='naga'){const s=b.lr?Math.max(-4,-2-(b.lr-1)*0-(t-b.lt)*1.1):-1.1+Math.sin(t*.35)*.7;m.position.set(-20+Math.sin(t*.06)*18,s,-46);m.userData.B.forEach((x,i)=>x.position.y=(i<2?[0,3.1][i]:0)+Math.sin(t*1.1-i*.8)*.35);if(s>-3&&Math.random()<dt*3)cincin(m.position.x+Math.random()*12-9,-46,3)}
  if(b.gerak=='paus'){const T=(t+9)%22,q=T/3.4;if(q<1){m.visible=true;m.position.set(-30+q*13,-7+Math.sin(q*Math.PI)*13.5,-85);m.rotation.z=1.05-q*2.1;m.rotation.x=q*1.2;b.up=q>.2&&q<.85;if(!b.p1&&q>.15){b.p1=1;cincin(-29,-85,9,4);SU?.percik(.9,-.2)}if(!b.p2&&q>.9){b.p2=1;cincin(-17,-85,12,5);SU?.percik(1.5,-.1);SU?.d({f:140,f1:50,d:1.1,v:.8,b:'cokelat',type:'lowpass'})}}else{m.visible=false;b.up=false;b.p1=b.p2=0}}
  if(b.lihat&&!b.lr&&!menu&&!dlg){ar2.copy(m.position).sub(cam.position);const jauh=ar2.normalize().dot(arahK);if(jauh>.955&&(b.k!='paus'||b.up)){b.lh=(b.lh||0)+dt;if(b.lh>(b.k=='paus'?.35:1.7)){b.lr=1;b.lt=t;C.temu(b.lihat)}}}}
 // penunjuk tujuan
 const T=S.c.mode=='cerita'&&!dlg&&!menu&&C.bab?.spot==D.sp.id?((S.c.l<0||!C.tugas)&&npc?npc.g:bd.find(b=>b.q)?.m||(bd.find(b=>b.q)&&{q:bd.find(b=>b.q)})):null,e=$('tanda');
 if(T&&g.s=='siap'){if(T.q)tmp.set(T.q.x,D.dekY+.5,T.q.z);else{T.getWorldPosition(tmp);tmp.y+=T==npc?.g?2.15:.55}const d=Math.hypot(tmp.x-w.x,tmp.z-w.z);tmp.project(cam);const blk=tmp.z>1;let X=(blk?-tmp.x:tmp.x)*.5+.5,Y=blk?.8:-tmp.y*.5+.5;X=cl(X,.05,.95);Y=cl(Y,.2,.78);if(blk)X=X>.5?.95:.05;e.style.transform=`translate(${X*W}px,${Y*H}px)`;e.lastChild.textContent=Math.round(d)+' m';e.classList.toggle('hid',d<2.2)}else e.classList.add('hid')}
// percakapan
function bicara(nama,baris,usai,pilih){dlg={nama,b:baris,i:0,n:0,usai,pilih,ketik:true};$('main').classList.add('bincang');$('dlg').classList.remove('hid');$('dN').textContent=nama;$('dP').innerHTML='';$('dL').classList.remove('hid');$('dT').textContent=''}
function dlgF(dt){if(!dlg)return;const s=dlg.b[dlg.i];if(dlg.ketik){const a=dlg.n|0;dlg.n+=dt*46;if((dlg.n|0)!=a){$('dT').textContent=s.slice(0,dlg.n|0);if((dlg.n|0)%3==0&&/\w/.test(s[dlg.n|0]||''))SU?.ngomong(npc?.o.wanita>.5?235:135)}if(dlg.n>=s.length){dlg.ketik=false;$('dT').textContent=s;if(dlg.i==dlg.b.length-1&&dlg.pilih){$('dL').classList.add('hid');$('dP').innerHTML=dlg.pilih.map((p,i)=>`<button class="btn ${i?'':'u'}" data-p="${i}">${p[0]}</button>`).join('')}}}}
function dlgLanjut(){if(!dlg)return;if(dlg.ketik){dlg.n=1e4;return}if(dlg.i<dlg.b.length-1){dlg.i++;dlg.n=0;dlg.ketik=true;$('dT').textContent='';return}if(!dlg.pilih)dlgTutup(dlg.usai)}
function dlgTutup(f){dlg=null;$('dlg').classList.add('hid');$('main').classList.remove('bincang');kam.init=1;f?.();segar()}
$('dlg').onclick=e=>{const b=e.target.closest('[data-p]');SU?.ui();if(b){const f=dlg.pilih[b.dataset.p][1];dlgTutup(f)}else dlgLanjut()};
const OBROL=['Umpan yang pas lebih berguna daripada joran mahal.','Kalau senar menjerit, lepas dulu. Ikan juga butuh napas.','Cuaca buruk membuat ikan besar lebih berani.','Tidak semua yang menyambar itu ikan.','Lihat air lebih lama daripada kamu melihat pelampung.'];
function bicaraN(){pl.is=null;const c=S.c,b=C.bab,id=D.sp.id,di=b&&b.spot==id;if(di&&c.l<0){bicara(npc.nm,b.buka,()=>{c.l=0;c.n=0;kabar(b.judul,C.tugas.t);susunBenda();simpan()});return}
 if(di&&!C.tugas){bicara(npc.nm,b.tutup,()=>{const h=b.hadiah;S.koin+=h.koin;const br=[];for(const it of[h.item,h.item2])if(it){if(!S.punya.includes(it[1]))S.punya.push(it[1]);br.push(TK[it[0]][2][it[1]].n)}SU?.tugas();if(b.akhir){c.tamat=1;c.mode='bebas';tamat()}else{c.bab++;c.maks=Math.max(c.maks||0,c.bab);c.l=-1;c.n=0;kabar(`Bab selesai: ${b.judul}`,`+${rp(h.koin)} koin${br.length?', '+br.join(', '):''}. Berikutnya: ${namaS(BAB[c.bab].spot)}`,0,6500)}simpan()});return}
 const sd=SISI.find(m=>m.spot==id&&c.sisi[m.id]==null);if(sd){bicara(npc.nm,[...(di?[`Jangan lupa: ${C.tugas.t.toLowerCase()}.`]:[]),sd.ajak],null,[[`Terima, ${rp(sd.koin)} koin`,()=>{c.sisi[sd.id]=0;kabar(sd.judul,sd.t);simpan()}],['Nanti saja',()=>{}]]);return}
 const jl=SISI.find(m=>m.spot==id&&c.sisi[m.id]>=0);bicara(npc.nm,[jl?`${jl.judul}? ${jl.t}. Baru ${Math.floor(c.sisi[jl.id])} dari ${jl.n}.`:OBROL[Math.random()*OBROL.length|0]])}
function tamat(){const e=$('tamat');e.classList.remove('hid');e.style.opacity=0;requestAnimationFrame(()=>e.style.opacity=1)}
$('tamatB').onclick=()=>{$('tamat').classList.add('hid');segar()};
// jurnal
let jt='utama';function jurnalUI(){const c=S.c,T={utama:['Utama','buku'],sisi:['Sampingan','ngobrol'],rahasia:['Rahasia','bintang']};$('jTab').innerHTML=Object.entries(T).map(([k,v])=>`<button data-t="${k}" class="${k==jt?'on':''}">${I(v[1])}${v[0]}</button>`).join('');
 $('jI').innerHTML=jt=='utama'?BAB.map((b,i)=>{const s=c.tamat||i<c.bab?2:i==c.bab?1:0;return`<article class="${['kunci','jalan','beres'][s]}">${I(s==2?'cek':s?'peta':'kunci')}<div><h3>${s?b.judul:'Terkunci'}</h3><p>${namaS(b.spot)}, bersama ${NPC[b.spot].n}</p>${s==1?`<ul>${c.l<0?`<li>Temui ${NPC[b.spot].n}</li>`:b.tugas.map((t,k)=>`<li class="${k<c.l?'ok':''}">${t.t}${t.n>1?` (${k<c.l?t.n:k==c.l?Math.floor(c.n):0}/${t.n})`:''}</li>`).join('')}</ul>`:''}</div></article>`}).join('')
 :jt=='sisi'?SISI.map(m=>{const v=c.sisi[m.id],s=v==null?0:v<0?2:1;return`<article class="${['kunci','jalan','beres'][s]}">${I(s==2?'cek':s?'ikan':'ngobrol')}<div><h3>${m.judul}</h3><p>${s?m.t+(s==1?` (${Math.floor(v)}/${m.n})`:''):`Bicara dengan ${NPC[m.spot].n} di ${namaS(m.spot)}`}</p></div><span class="koin">${rp(m.koin)}</span></article>`}).join('')
 :`<p class="ket">${c.rahasia.length} dari ${Object.keys(RAHASIA).length} ditemukan. Petunjuk tersedia di tiap baris.</p>`+Object.entries(RAHASIA).map(([k,r])=>{const a=c.rahasia.includes(k);return`<article class="${a?'beres':'kunci'}">${I(a?'bintang':'kunci')}<div><h3>${a?r.n:'???'}</h3><p>${a?r.c:r.p}</p></div></article>`}).join('')}
$('jTab').onclick=e=>{const b=e.target.closest('[data-t]');if(b){jt=b.dataset.t;jurnalUI();$('jI').scrollTop=0}};
const jurnal=b=>{if(b)jurnalUI();$('jurnal').classList.toggle('hid',!b);SU?.ui()};$('bJurnal').onclick=()=>jurnal(1);$('jTutup').onclick=()=>jurnal(0);$('lacak').onclick=()=>{jt='utama';C.tujuan(D.sp.id,namaS)?.peta?buka('peta'):jurnal(1)};
$('bAjak').addEventListener('click',()=>{suara();dekat?.f?.()});
// menu awal
function menuUI(b){menu=b;$('menu').classList.toggle('hid',!b);$('main').classList.toggle('sembunyi',b);if(b){const c=S.c;$('mC').innerHTML=`${I('buku')}<span><b>${c.tamat?'Cerita tamat':c.bab||c.l>=0?'Lanjutkan cerita':'Mulai cerita'}</b><small>${c.tamat?'Main lagi dari bab 1':`Bab ${c.bab+1}: ${BAB[c.bab].judul}`}</small></span>`;$('mB').innerHTML=`${I('joran')}<span><b>Mancing bebas</b><small>${(n=>n==SPOT.length?'Semua spot terbuka':`${n} dari ${SPOT.length} spot terbuka`)(SPOT.filter(s=>C.terbuka(s.id)).length)}</small></span>`;$('mA').innerHTML=`${I('atur')}<span><b>Pengaturan</b><small>Kualitas, FPS, suara, simpanan</small></span>`}else kam.init=1}
const pindah=async(sp,cu)=>{$('muat').classList.remove('hid');$('muat').style.opacity=1;await muat(35,`Menuju ${sp.n}`);S.spot=sp.id;S.cuaca=cu;await D.siapTex(sp);await muat(75);ke_spot(sp,cu);muatIkan(sp);simpan();buka('main');await muat(100);setTimeout(tutupMuat,250)};
$('mC').onclick=async()=>{suara();const c=S.c;if(c.tamat)Object.assign(c,{bab:0,l:-1,n:0,tamat:0,maks:BAB.length-1});c.mode='cerita';const sp=SPOT.find(s=>s.id==BAB[c.bab].spot);menuUI(false);if(D.sp!=sp)await pindah(sp,sp.cu);else{tokoh();susunBenda()}segar();simpan();kabar(`Bab ${c.bab+1}: ${C.bab.judul}`,C.tujuan(D.sp.id,namaS).t)};
$('mB').onclick=()=>{suara();S.c.mode='bebas';menuUI(false);tokoh();susunBenda();segar();simpan()};$('mA').onclick=()=>$('bAtur').click();

// ---------- peta
const gb={y:0,x:0,d:4,vy:0,auto:0};let sel=SPOT.find(s=>s.id==S.spot)||SPOT[0];const pins={};
function arah(sp){const lo=sp.lon*Math.PI/180;gb.ty=-lo-Math.PI/2+Math.PI;gb.tx=sp.lat*Math.PI/180*.85;gb.auto=1}
function petaF(dt,t){if(gb.auto){let a=((lonY(sel)-gb.y+Math.PI)%6.28319+6.28319)%6.28319-Math.PI;const q=1-Math.exp(-dt*4);gb.y+=a*q;gb.x+=(sel.lat*Math.PI/180*.8-gb.x)*q}else if(!pts.size){gb.y+=gb.vy;gb.vy*=Math.exp(-dt*3)}
 if(bumi.userData.u)bumi.userData.u.t.value=t;const c=Math.cos(gb.x);bCam.position.set(Math.sin(gb.y)*c*gb.d,Math.sin(gb.x)*gb.d,Math.cos(gb.y)*c*gb.d);bCam.lookAt(0,0,0);bCam.updateMatrixWorld();ren.toneMappingExposure=1;ren.render(bumi,bCam);
 for(const s of SPOT){const p=titik(s.lat,s.lon,1.004),n=p.clone().normalize(),vis=n.dot(bCam.position.clone().sub(p).normalize())>.12;p.project(bCam);const e=pins[s.id];e.style.visibility=vis?'visible':'hidden';e.style.transform=`translate(${(p.x*.5+.5)*W}px,${(-p.y*.5+.5)*H}px)`}}
// kamera pada sudut y melihat titik bujur: posisi kamera (sin y, cos y) = (cos lon, -sin lon)
const lonY=s=>Math.PI/2+s.lon*Math.PI/180;
const MODE={pantai:'Pantai',kapal:'Kapal',dermaga:'Dermaga',sungai:'Tepi sungai'};
function petaUI(){$('spotL').innerHTML=SPOT.map(s=>`<button data-s="${s.id}" class="${s==sel?'on':''}">${s.n}</button>`).join('');$('sN').textContent=`${sel.n}, ${sel.neg}`;$('sK').textContent=`${MODE[sel.mode]}. ${sel.ket}`;
 $('ikL').innerHTML=sel.ikan.map(k=>`<div><img alt="" src="img/ikan/${k}.webp" width="400" height="200"><b>${IKAN[k].n}</b><span class="tier" style="--c:${TIER[IKAN[k].r][1]}">${TIER[IKAN[k].r][0]}</span></div>`).join('');const bk=C.terbuka(sel.id);$('pergi').disabled=!bk;$('pergi').textContent=!bk?`Buka lewat cerita bab ${BAB.findIndex(b=>b.spot==sel.id)+1}`:D.sp==sel?'Kembali mancing di sini':`Berangkat ke ${sel.n}`;
 for(const s of SPOT){pins[s.id].classList.toggle('on',s==sel);pins[s.id].classList.toggle('kc',!C.terbuka(s.id));pins[s.id].classList.toggle('mq',C.bab?.spot==s.id)}$('spotL').querySelector('.on')?.scrollIntoView({inline:'center',block:'nearest'})}
const pilih=s=>{sel=s;gb.auto=1;petaUI()};
for(const s of SPOT){const b=document.createElement('button');b.className='pin';b.innerHTML=`<i></i><span>${s.n}</span>`;b.onclick=()=>pilih(s);$('pinL').append(b);pins[s.id]=b}
$('spotL').onclick=e=>{const b=e.target.closest('[data-s]');if(b)pilih(SPOT.find(s=>s.id==b.dataset.s))};
$('pergi').onclick=()=>{if(D.sp!=sel)pindah(sel,sel.cu);else buka('main')};
function ke_spot(sp,cu){if(dlg)dlgTutup();O.g.removeFromParent();D.ck=cu;D.bangun(sp);(D.kapal||sc).add(O.g);const[x,z]=D.mulai();pl.x=x;pl.z=z;pl.y=D.pijak(x,z)??1;pl.yaw=pl.tj=Math.PI;pl.v=0;kam.yaw=0;pl.fp=!!S.fp;kam.pit=pl.fp?.2:.16;kam.init=1;pl.lt=0;pl.ux=pl.uz=0;pl.is=null;O.s.Gx=O.s.Gy=O.s.Gz=undefined;ganti('siap');segar();for(let i=0;i<8;i++)D.langkah(.2,O.g.position);kail.position.set(x,1.5,z-2);pl.kucing=0;pl.lk=0;tokoh();susunBenda();segar()}

// ---------- foto barang (dirender sekali dari model 3D)
const FT={};function foto(j,k){const id=j+k;if(FT[id])return FT[id];const s=new THREE.Scene();s.environment=sc.environment;s.add(new THREE.HemisphereLight('#fff','#667',1.4));const d=new THREE.DirectionalLight('#fff',3);d.position.set(1,2,3);s.add(d);
 const m=buat(j,k),G=new THREE.Group();G.add(m);s.add(G);if(j=='joran')m.rotation.z=-1.05;if(j=='reel')m.rotation.y=-1;G.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(G),c=b.getCenter(new V),z=b.getSize(new V),a=1.8;let h=Math.max(z.y,z.x/a)*1.06;if(j=='joran'){h=.34;c.set(.3,.17,0)}const o=new THREE.OrthographicCamera(-h*a/2,h*a/2,h/2,-h/2,-20,20);o.position.copy(c);
 const w=240,H2=w/a|0,rt=new THREE.WebGLRenderTarget(w,H2,{samples:4,colorSpace:THREE.SRGBColorSpace});const bg=ren.getClearAlpha();ren.setClearColor(0,0);ren.setRenderTarget(rt);ren.clear();ren.render(s,o);const px=new Uint8Array(w*H2*4);ren.readRenderTargetPixels(rt,0,0,w,H2,px);ren.setRenderTarget(null);ren.setClearColor(0,bg);rt.dispose();
 const q=document.createElement('canvas');q.width=w;q.height=H2;const x=q.getContext('2d'),im=x.createImageData(w,H2),G2=v=>255*Math.pow(v/255,1/2.2);for(let y=0;y<H2;y++)for(let i=0;i<w;i++){const f=((H2-1-y)*w+i)*4,e=(y*w+i)*4,A=px[f+3]/255||1;for(let n=0;n<3;n++)im.data[e+n]=Math.min(255,G2(px[f+n]/A));im.data[e+3]=px[f+3]}x.putImageData(im,0,0);return FT[id]=q.toDataURL('image/png')}
function gulungan(k){const G=new THREE.Group(),c=SENAR[k].c,a=new THREE.MeshStandardMaterial({color:'#16282e',roughness:.4}),b=new THREE.MeshStandardMaterial({color:c,roughness:.45,bumpMap:null});for(const y of[-.032,.032]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.006,48),a);m.position.y=y;m.castShadow=true;G.add(m)}const n=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.06,48),b);G.add(n);for(let i=0;i<18;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.0455,.0014,5,48),b);t.rotation.x=Math.PI/2+.02*(i%2);t.position.y=-.028+i*.0033;G.add(t)}G.rotation.set(.9,0,.35);const w=new THREE.Group();w.add(G);return w}
const buat=(j,k)=>j=='joran'?joran(k,S.reel):j=='reel'?reel(k):j=='senar'?gulungan(k):umpan(k);

// ---------- toko
const TK={joran:['Joran','joran',JORAN],reel:['Reel','reel',REEL],senar:['Senar','senar',SENAR],umpan:['Umpan','umpan',UMPAN]};let tb='joran',tp=null;const sk={y:.5,h:.9,d:1};
function tokoUI(ul){const[,,L]=TK[tb];tp??=S[tb];if(!L[tp])tp=S[tb];$('tTab').innerHTML=Object.entries(TK).map(([k,v])=>`<button data-t="${k}" class="${k==tb?'on':''}">${I(v[1])}${v[0]}</button>`).join('');
 const sc0=$('barang').scrollTop;$('barang').innerHTML=Object.entries(L).map(([k,o])=>`<button data-b="${k}" class="${k==tp?'on':''}" style="--c:${TIER[o.r][1]}"><img alt="" src="${foto(tb,k)}"><small>${TIER[o.r][0]}</small><b>${o.n}</b><span class="h ${S.punya.includes(k)?'':'koin'}">${S[tb]==k?'Dipakai':S.punya.includes(k)?'Milikmu':rp(o.h)}</span></button>`).join('');$('barang').scrollTop=ul?0:sc0;
 const o=L[tp],pn=S.punya.includes(tp),bar=(n,v,m,t)=>`<div class="st"><span>${n}</span><i><b style="width:${cl(v/m*100,3,100)}%"></b></i><span>${t}</span></div>`;
 $('tInfo').innerHTML=`<h2>${o.n}</h2>`+(tb=='joran'?bar('Kekuatan',Math.sqrt(o.kuat),19,o.kuat+' kg')+bar('Lempar',o.jarak,58,o.jarak+' m')+bar('Peka',o.rasa,10,o.rasa):tb=='reel'?bar('Tarikan',o.tarik,35,o.tarik+' kg')+bar('Gulung',o.cepat,1.8,o.cepat.toLocaleString('id-ID')+'x'):tb=='senar'?bar('Kekuatan',Math.sqrt(o.lb),17.4,o.lb+' lb'):`<p>${o.ket}</p>`)+`<button class="btn u" id="beli" ${S[tb]==tp||(!pn&&S.koin<o.h)?'disabled':''}>${S[tb]==tp?'Sedang dipakai':pn?'Pakai':S.koin<o.h?`Kurang ${rp(o.h-S.koin)} koin`:`Beli ${rp(o.h)} koin`}</button>`;
 $('beli').onclick=()=>{if(!pn){S.koin-=o.h;S.punya.push(tp);SU?.uang()}S[tb]=tp;simpan();gearBaru();segar();tokoUI()};
 pajang.clear();const m=buat(tb,tp);const G=new THREE.Group();G.add(m);if(tb=='joran'){m.position.y=-.52;const q=new THREE.Group();q.add(m);q.rotation.z=-.38;G.add(q);G.scale.setScalar(1.75)}else G.scale.setScalar({reel:7.5,senar:6,umpan:5.6}[tb]);pajang.add(G);pajang.position.set(0,tb=='joran'?1.13:1.22,0)}
$('tTab').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tb=b.dataset.t;tp=S[tb];tokoUI(1)}};$('barang').onclick=e=>{const b=e.target.closest('[data-b]');if(b){tp=b.dataset.b;tokoUI()}};

// ---------- karakter
const HARGA={cap:250,caping:400,kupluk:350,flanel:500,garis:300,kamuflase:900,gradasi:650,gelap:700,polar:1200,kuncir:200,bob:200,afro:200,kepang:300,overall:1500,kimono:2800};
const Wk=['#f1cdb0','#e0ac86','#c98f66','#b9805a','#96613f','#744830','#54321f','#3a2217'],Wr=['#120d0b','#2e1c12','#5a3520','#8b5a2b','#c79a55','#e6d3a3','#8d8f90','#d8d8d6','#8c2f1c','#275a8c','#a34a7c'],Wb=['#f0efe8','#1c2226','#2d5f73','#1f7a86','#d8542f','#c93a35','#e0a52a','#4f6b3a','#6b6a45','#7c5b3a','#6d4a8c','#d98aa4'],Wm=['#3a2214','#6b4423','#7d6a2f','#3f6b3f','#3f6f96','#6f7f88'];
const KT={Tubuh:[['s','wanita','Pria ke wanita',0,1],['s','berat','Kurus ke gemuk',-1,1],['s','otot','Otot',0,1],['s','tinggi','Tinggi',0,1],['w','kulit','Warna kulit',Wk]],
 Wajah:[['f',0,'Bentuk A'],['f',1,'Bentuk B'],['f',2,'Bentuk C'],['w','mata','Warna mata',Wm],['s','jenggot','Jenggot',0,1]],
 Gaya:[['e','eks','Ekspresi',{senang:'Senyum',ketawa:'Tertawa',kaget:'Kaget',kuat:'Mengejan',kecewa:'Kecewa',fokus:'Fokus'}],['g','is','Coba gerak',{lambai:'Melambai',kepal:'Rayakan',teduh:'Melihat jauh',topi:'Topi',lap:'Usap dahi',garuk:'Garuk leher'}]],
 Rambut:[['p','rambut','Model',{pendek:'Pendek',belah:'Belah',rapi:'Rapi',cepak:'Cepak',botak:'Botak',afro:'Afro',bob:'Bob',kuncir:'Kuncir',panjang:'Panjang',kepang:'Kepang'}],['w','wRambut','Warna',Wr]],
 Baju:[['p','potongan','Potongan',{kaos:'Kaus dan jins',panjang:'Lengan panjang',overall:'Overall',kimono:'Kimono',bebas:'Racik sendiri'}],['p','baju','Motif',{polos:'Polos',garis:'Garis',flanel:'Flanel',gradasi:'Dua warna',kamuflase:'Kamuflase'}],['w','wBaju','Warna utama',Wb],['w','wBaju2','Warna kedua',Wb],['s','lengan','Panjang lengan',.24,1],['p','rompi','Rompi pancing',{true:'Pakai',false:'Lepas'}],['w','wRompi','Warna rompi',Wb]],
 Celana:[['p','alas','Alas kaki',{kulit:'Sepatu kulit',kets:'Sepatu kets'}],['s','celana','Panjang celana',.34,1.06],['w','wCelana','Warna celana',Wb],['s','sepatu','Tinggi sepatu',.09,.42],['w','wSepatu','Warna sepatu',Wb]],
 Aksesori:[['p','topi','Topi',{tidak:'Tanpa',rimba:'Rimba',cap:'Cap',caping:'Caping',kupluk:'Kupluk'}],['w','wTopi','Warna topi',Wb],['p','kacamata','Kacamata',{tidak:'Tanpa',gelap:'Gelap',polar:'Polar oranye'}]]};
let kt='Tubuh';
function karUI(){const o=S.kar;$('kTab').innerHTML=Object.keys(KT).map(k=>`<button data-t="${k}" class="${k==kt?'on':''}">${k}</button>`).join('');
 const bb=o.potongan=='bebas',hd=k=>(!bb&&['baju','wBaju2','lengan','celana'].includes(k))||(['overall','kimono'].includes(o.potongan)&&['rompi','wRompi','wCelana',...(o.potongan=='overall'?['wBaju']:[])].includes(k))||(o.alas=='kulit'&&k=='sepatu')||(k=='wRompi'&&!o.rompi);
 $('kIsi').innerHTML=KT[kt].map((r,i)=>{const[t,k,n,a,b]=r;if(t!='f'&&hd(k))return'';if(t=='s'||t=='f'){const v=t=='f'?o.wajah[k]:o[k];return`<div class="br"><label for="r${i}">${n}</label><input id="r${i}" type="range" min="${a??0}" max="${b??1}" step=".01" value="${v}" data-i="${i}"></div>`}
  if(t=='w')return`<div class="br"><span>${n}</span><div class="wr">${a.map((c,j)=>`<button style="--w:${c}" aria-label="${n} ${j+1}" data-i="${i}" data-v="${c}" class="${o[k]==c?'on':''}"></button>`).join('')}</div></div>`;
  return`<div class="br"><span>${n}</span><div class="pl">${Object.entries(a).map(([v,l])=>`<button data-i="${i}" data-v="${v}" class="${String(t=='e'?pl.paksa:o[k])==v?'on':''}">${l}${HARGA[v]&&!S.punya.includes(v)?`<span class="koin">${rp(HARGA[v])}</span>`:''}</button>`).join('')}</div></div>`}).join('')}
let kb=0;const kUbah=()=>{if(!kb)kb=requestAnimationFrame(()=>{kb=0;O.pakai(S.kar)})};
$('kTab').onclick=e=>{const b=e.target.closest('[data-t]');if(b){kt=b.dataset.t;sk.th={Tubuh:.92,Wajah:1.58,Rambut:1.58,Baju:1.2,Celana:.55,Aksesori:1.58,Gaya:1.32}[kt];sk.td={Tubuh:1,Wajah:.42,Rambut:.48,Baju:.72,Celana:.72,Aksesori:.5,Gaya:.62}[kt];karUI();$('kIsi').scrollTop=0}};
$('kIsi').addEventListener('input',e=>{const r=KT[kt][e.target.dataset.i];if(!r)return;if(r[0]=='f')S.kar.wajah[r[1]]=+e.target.value;else S.kar[r[1]]=+e.target.value;kUbah()});$('kIsi').addEventListener('change',simpan);
$('kIsi').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=KT[kt][b.dataset.i];let v=b.dataset.v;if(r[0]=='g'){isyarat(v);return}if(r[0]=='e'){pl.paksa=pl.paksa==v?null:v;karUI();return}if(HARGA[v]&&!S.punya.includes(v)){if(S.koin<HARGA[v]){b.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:180});return}S.koin-=HARGA[v];S.punya.push(v);SU?.uang();segar()}if(r[1]=='rompi')v=v=='true';S.kar[r[1]]=v;simpan();O.pakai(S.kar);const s=$('kIsi').scrollTop;karUI();$('kIsi').scrollTop=s};
$('acak').onclick=()=>{const q=a=>a[Math.random()*a.length|0],r=Math.random,o=S.kar,m=(r1)=>q(Object.keys(r1).filter(k=>!HARGA[k]||S.punya.includes(k)));Object.assign(o,{wanita:r()<.5?r()*.15:.85+r()*.15,berat:(r()+r()-1)*.9,otot:r(),tinggi:r(),wajah:[r()*.9,r()*.7,r()*.7],kulit:q(Wk),mata:q(Wm),rambut:m(KT.Rambut[0][3]),wRambut:q(Wr),potongan:m(KT.Baju[0][3]),baju:m(KT.Baju[1][3]),wBaju:q(Wb),wBaju2:q(Wb),lengan:.24+r()*.76,rompi:r()<.5,wRompi:q(Wb),celana:.36+r()*.7,wCelana:q(Wb),sepatu:.1+r()*.25,wSepatu:q(Wb),topi:m(KT.Aksesori[0][3]),wTopi:q(Wb)});o.jenggot=o.wanita>.5?0:r()<.5?0:r();O.pakai(o);simpan();karUI()};
function studio(dt,t){st.environment=sc.environment;sk.h=lerp(sk.h,sk.th??sk.h,1-Math.exp(-dt*7));if(Math.abs(sk.h-(sk.th??0))<.01)sk.th=undefined;sk.d=lerp(sk.d,sk.td??sk.d,1-Math.exp(-dt*7));if(Math.abs(sk.d-(sk.td??0))<.004)sk.td=undefined;
 if(mode=='kar'){O.orangPertama(false);O.g.position.set(0,0,0);O.g.rotation.y=sk.y;O.g.updateWorldMatrix(true,true);O.mood=pl.paksa||'santai';{const o={vx:0,vz:0,toleh:Math.sin(t*.5)*.14-sk.y*.0,angguk:0};if(pl.is){const[n,f]=ISY[pl.is];pl.iw+=dt;const h=7.4*(O.jv(5).y/7.62),q=pl.iw/n,b=ss(q,0,.2)*(1-ss(q,.78,1)),tg=f(pl.iw,h);tg.W=O.PV('Wi',ke(2.3,1.3,.7).lerp(tg.W,b),16,.8,dt);tg.k=b;o.L=tg;if(q>=1)pl.is=null}O.gerak(dt,o)}const D0=4.6*sk.d;sCam.position.set(0,sk.h+.12,D0);sCam.lookAt(0,sk.h,0)}
 else{pajang.rotation.y=sk.y+=pts.size?0:dt*.35;sCam.position.set(0,1.2,4.9*Math.max(.6,sk.d));sCam.lookAt(0,.98,0)}
 st.userData.lantai.visible=mode=='kar';pajang.visible=mode=='toko';ren.toneMappingExposure=.95;ren.render(st,sCam)}

// ---------- pindah layar
function buka(m){if(mode=='main'&&m!='main'&&g.s!='siap'){if(ikG&&g.s!='dapat'){ikG.removeFromParent();ikG=null}ganti('siap')}
 if(m!='kar')pl.paksa=null;mode=m;O.lepasKaki=m!='main';if(m!='main')cam.zoom=1;for(const s of['main','peta','toko','kar'])$(s).classList.toggle('hid',s!=m);tutupC();pts.clear();O.g.removeFromParent();jo.visible=m!='kar';if(SU){SU.vol=m=='main'?1:.25;SU.amb.gain.value=SU.vol}SU?.ui();noda.visible=m=='main';
 if(m!='main'){muka0=false;$('muka').classList.add('hid')}
 if(m=='main'){(D.kapal||sc).add(O.g);lapis();O.g.rotation.y=pl.yaw;kam.init=1;ren.toneMappingExposure=D.w.ex;segar()}
 if(m=='peta'){siapBumi();sel=D.sp;gb.y=lonY(sel)-1.1;gb.auto=1;gb.vy=0;gb.d=cl(3.9*Math.max(1,H*1.04/(W-Math.min(W*.43,450))),3.9,6);petaUI()}
 if(m=='toko'){sk.y=.4;sk.d=1;sk.td=sk.th=undefined;tp=S[tb];tokoUI(1)}
 if(m=='kar'){st.add(O.g);sk.y=.35;sk.h=.92;sk.d=1;kt='Tubuh';karUI()}}
document.querySelectorAll('[data-ke]').forEach(b=>b.addEventListener('click',()=>buka(b.dataset.ke)));
const tutupC=()=>{$('cpanel').classList.add('hid');$('bCuaca').setAttribute('aria-expanded','false')};
$('bCuaca').onclick=()=>{const h=$('cpanel').classList.toggle('hid');$('bCuaca').setAttribute('aria-expanded',!h);$('cpanel').style.right='1em'};
$('cpanel').onclick=e=>{const b=e.target.closest('[data-c]');if(b){S.cuaca=b.dataset.c;D.cuaca(S.cuaca);susunBenda();simpan();segar()}};
$('bLihat').onclick=sudut;$('bAngkat').onclick=angkat;$('bLompat').addEventListener('pointerdown',lompat);$('bUmpan').onclick=()=>{const L=Object.keys(UMPAN).filter(k=>S.punya.includes(k));S.umpan=L[(L.indexOf(S.umpan)+1)%L.length];simpan();gearBaru();segar();pesan(`Umpan: ${UMPAN[S.umpan].n}. ${UMPAN[S.umpan].ket}.`)};
// ---------- pengaturan
const PRE={rendah:{res:.9,pantul:0,bayang:512,sinema:0,tanaman:.45},sedang:{res:1.2,pantul:0,bayang:1024,sinema:1,tanaman:.7},tinggi:{res:1.6,pantul:.4,bayang:2048,sinema:1,tanaman:1},ultra:{res:2.5,pantul:.65,bayang:4096,sinema:1,tanaman:1.35}};
const AT=[['h','Grafis'],['c','mutu','Kualitas',{otomatis:'Otomatis',rendah:'Rendah',sedang:'Sedang',tinggi:'Tinggi',ultra:'Ultra'}],['c','fps','Batas FPS',{30:'30',45:'45',60:'60',90:'90',120:'120',999:'Tanpa batas'}],['c','fpsl','Tampilkan FPS',{1:'Ya',0:'Tidak'}],
 ['g','res','Resolusi',{.9:'Rendah',1.2:'Sedang',1.6:'Tinggi',2.5:'Penuh'}],['g','bayang','Bayangan',{512:'Kasar',1024:'Sedang',2048:'Halus',4096:'Sangat halus'}],['g','pantul','Pantulan air',{0:'Langit saja',.4:'Sedang',.65:'Tajam'}],['g','tanaman','Tumbuhan',{.45:'Jarang',.7:'Sedang',1:'Rapat',1.35:'Lebat'}],['g','sinema','Cahaya sinematik',{1:'Nyala',0:'Mati'}],
 ['h','Permainan'],['c','sulit','Kesulitan',{santai:'Santai',normal:'Normal',ahli:'Ahli'}],['c','fp','Sudut pandang',{0:'Orang ketiga',1:'Orang pertama'}],['s','sens','Kecepatan kamera',.4,2],['c','balik','Balik atas-bawah',{0:'Tidak',1:'Ya'}],['c','guncang','Guncangan kamera',{1:'Nyala',0:'Mati'}],['c','getar','Getaran HP',{1:'Nyala',0:'Mati'}],
 ['h','Suara'],['s','vs','Efek dan alam',0,1],['s','vm','Musik',0,1],['s','vr','Suara pancingan',0,1],['c','teriak','Teriakan (Inggris)',{1:'Nyala',0:'Mati'}],['h','Simpanan']];
const G=()=>S.mutu=='kustom'&&S.g?S.g:PRE[S.mutu=='otomatis'?S.oto:S.mutu]||PRE.tinggi;
const teksM=()=>S.mutu=='otomatis'?`Sekarang memakai ${S.oto}. Turun sendiri bila gambar tersendat.`:S.mutu=='kustom'?'Setelan racikan sendiri.':'';
const aturUI=()=>{const g=G(),t=$('aIsi').scrollTop;$('aIsi').innerHTML=AT.map(r=>{const[j,k,n,o,b]=r;if(j=='h')return`<h3>${k}</h3>`;if(j=='s')return`<div class="br"><label for="s_${k}">${n}</label><input id="s_${k}" data-s="${k}" type="range" min="${o}" max="${b}" step=".05" value="${S[k]}"></div>`;const v=j=='g'?g[k]:S[k]??0,ks=Object.keys(o).sort((a,b)=>j=='g'&&k!='sinema'?a-b:0);return`<div class="br"><span>${n}</span><div class="pl">${ks.map(x=>`<button data-j="${j}" data-k="${k}" data-v="${x}" class="${String(v)==x||+v===+x?'on':''}">${o[x]}</button>`).join('')}</div></div>${k=='mutu'&&teksM()?`<p class="ket">${teksM()}</p>`:''}`}).join('')
  +`<p class="ket">Tersimpan otomatis di perangkat ini. Pakai kode untuk pindah ke HP atau iPad lain.</p><textarea id="kode" aria-label="Kode simpanan" spellcheck="false" autocomplete="off" placeholder="Tempel kode simpanan di sini"></textarea><p class="ket" id="kodeT" role="status"></p><div class="pl"><button data-x="salin">Buat dan salin kode</button><button data-x="muat">Muat kode</button><button data-x="hapus">Hapus semua data</button><button data-x="menu">Menu utama</button></div><p class="ket">Tekstur alam: Poly Haven. Tubuh, rambut, dan baju: MakeHuman. Gerak jalan dan lari: rekaman CMU Graphics Lab (mocap.cs.cmu.edu). Citra Bumi: NASA. Ikan: pindaian 3D ikan asli dari ffish.asia dan floraZia.com, model piranha dan arwana dari Polyy.AI, barramundi dari Khronos Group, semuanya CC0, disesuaikan bentuk dan warnanya untuk tiap jenis (daftar lengkap di LISENSI.txt). Musik: Memoraphile, HydroGene, Pro Sensory (Alex McCulloch), Juhani Junkala, Komiku, dan lainnya. Teriakan: suara sintetis Kokoro (Apache 2.0). Efek suara: You’re Perfect Studio, Kenney, Joth, Almitory, AuraVoice, Eldritch Grim, dan lainnya (CC0). Semuanya bebas pakai.</p>`;$('aIsi').scrollTop=t};
let padatL=1;function terapG(){const q=G();D.padat=q.tanaman;ukur();if(padatL!=q.tanaman&&D.sp){padatL=q.tanaman;const p=[pl.x,pl.z,pl.y];O.g.removeFromParent();D.bangun(D.sp);(D.kapal||sc).add(O.g);tokoh();susunBenda();[pl.x,pl.z,pl.y]=p}}
$('bAtur').onclick=()=>{aturUI();$('atur').classList.remove('hid')};$('aTutup').onclick=()=>$('atur').classList.add('hid');
$('aIsi').addEventListener('input',e=>{const k=e.target.dataset.s;if(!k)return;S[k]=+e.target.value;if(SU){SU.master.gain.value=1.5;SU.fx.gain.value=S.vs;SU.volA=S.vs;SU.volM=S.vm;SU.volR=S.vr}});$('aIsi').addEventListener('change',simpan);
$('aIsi').onclick=async e=>{const b=e.target.closest('button');if(!b)return;SU?.ui();const{j,k,v,x}=b.dataset;
 if(x=='menu'){$('atur').classList.add('hid');if(mode!='main')buka('main');menuUI(true);return}
 if(x=='salin'){simpan();const s=btoa(unescape(encodeURIComponent(JSON.stringify(S))));$('kode').value=s;try{await navigator.clipboard.writeText(s);$('kodeT').textContent='Kode disalin.'}catch{$('kode').select();$('kodeT').textContent='Kode siap. Salin dari kotak di atas.'}return}
 if(x=='muat'){try{const s=JSON.parse(decodeURIComponent(escape(atob($('kode').value.trim()))));if(typeof s.koin!='number'||!s.kar)throw 0;Object.assign(S,s,{kar:{...structuredClone(awal),...s.kar},c:{...awalC(),...s.c}});simpan();$('kodeT').textContent='Berhasil dimuat. Memulai ulang.';setTimeout(()=>{O.pakai(S.kar);gearBaru();$('atur').classList.add('hid');const sp=SPOT.find(q=>q.id==S.spot)||SPOT[0];pindah(sp,S.cuaca)},500)}catch{$('kodeT').textContent='Kode tidak dikenali. Tempel kode lengkap tanpa terpotong.'}return}
 if(x=='hapus'){if(!b.dataset.ya){b.dataset.ya=1;b.textContent='Yakin? Tekan sekali lagi';b.style.background='#c23c22';return}Object.assign(S,structuredClone(S0));simpan();O.pakai(S.kar);gearBaru();$('atur').classList.add('hid');await pindah(SPOT[0],'cerah');menuUI(true);return}
 if(k=='fp'){if(!!+v!=!!pl.fp)sudut();aturUI();return}
 if(j=='g'){const g={...G()};g[k]=+v;S.g=g;S.mutu='kustom';terapG()}else{S[k]=isNaN(+v)?v:+v;if(k=='mutu'){if(v=='otomatis')S.oto='tinggi';auto=1;terapG()}if(k=='teriak'&&SU)SU.vokal=S.teriak;if(k=='fpsl')$('fps').classList.toggle('hid',!S.fpsl)}simpan();aturUI()};
function segar(){document.querySelectorAll('[data-koin]').forEach(e=>e.innerHTML=I('koin')+rp(S.koin));$('bPeta').innerHTML=I('peta')+'Peta';$('bToko').innerHTML=I('toko')+'Toko';$('bKar').innerHTML=I('orang')+'Karakter';for(const i of['pK','tK','kK'])$(i).innerHTML=I('balik')+'Mancing';$('acak').innerHTML=I('acak')+'Acak';$('bAtur').innerHTML=I('atur');$('bLihat').innerHTML=I(pl.fp?'orang':'mata');$('bLompat').innerHTML=I('lompat');$('bAngkat').innerHTML=I('tarik')+'Angkat';
 $('bCuaca').innerHTML=I(D.ck)+CUACA[D.ck].n;$('bJurnal').innerHTML=I('buku')+'Jurnal';{const t=C.tujuan(D.sp.id,namaS);$('lacak').classList.toggle('hid',!t);if(t){$('lacak').innerHTML='<b></b><span></span>';$('lacak').children[0].textContent=t.j;$('lacak').children[1].textContent=t.t}};$('cpanel').innerHTML=Object.entries(CUACA).map(([k,c])=>`<button data-c="${k}" class="${k==D.ck?'on':''}">${I(k)}${c.n}</button>`).join('');$('bUmpan').innerHTML=`<img alt="" src="${foto('umpan',S.umpan)}">${UMPAN[S.umpan].n}`}
const tutupMuat=()=>{$('muat').style.opacity=0;setTimeout(()=>$('muat').classList.add('hid'),600)};

// ---------- mulai
ukur();gearBaru();await muat(70);{const sp=SPOT.find(s=>s.id==S.spot&&C.terbuka(s.id))||SPOT[0];D.padat=padatL=G().tanaman;await Promise.all([D.siapTex(sp),O.siap()]);ke_spot(sp,S.cuaca);muatIkan(sp)}await muat(90,'Sebentar lagi');$('fps').classList.toggle('hid',!S.fpsl);lapis();$('main').classList.remove('hid');buka('main');menuUI(location.search!='?uji'&&!window.claude?.hot?.data?.S);
let dtS=.016,lastN=0,fF=0,fT=0,last=0,auto=1,ac=0,fr=0;const gambar=(dt,t)=>{if(mode!='main'&&S.vm>0){SU?.rk?.lagu('menu');if(SU?.rk?.ril)SU.rk.ril.g.value=0}if(mode=='main'){zT+=dt;lambatT-=dt;const k=lambatT>0?.32:1;lambS+=(k-lambS)*(1-Math.exp(-dt*(k<1?26:8)));dt*=lambS;jam=jam?jam+dt:t;cam.zoom=1+.2*ss(zT,0,.13)*(1-ss(zT,.3,1.05));main(dt,jam)}else if(mode=='peta')petaF(dt,t);else studio(dt,t)};
window.T7={heboh,get rn(){return rn},get jo(){return jo},sentakS,get SU(){return SU},gambar,buka,g:()=>g,set:x=>Object.assign(g,x),D,S,kam,pl,sk,gb,ke_spot,SPOT,O,sudut,lompat,isyarat,lepas,joy,keys,K:kail,cam,sc,ren,sin,turun,naik,ganti,pilihIkan,dapat,C,bicaraN,susunBenda,tokoh,menuUI,jurnal,pindah,hidup:()=>({npc,bd,dekat,dlg}),dlgLanjut,tokoTab:(a,b)=>{tb=a;tp=b;tokoUI(1)},stop:0};
const putaran=n=>{requestAnimationFrame(putaran);if(T7.stop)return;if(S.fps&&n-lastN<1000/S.fps-1.5)return;lastN=n;const t=n/1000,d0=Math.min(.05,t-last||.016),dt=dtS+=(d0-dtS)*(Math.abs(d0-dtS)>.012?1:.25);const rd=t-last;last=t;gambar(dt,t);fF++;fT+=rd;if(fT>.5){if(S.fpsl)$('fps').textContent=Math.round(fF/fT)+' FPS';fF=fT=0}
 if(auto&&S.mutu=='otomatis'&&mode=='main'&&rd<.5){ac+=rd;fr++;if(ac>4){const ms=ac/fr*1000,bt=1000/Math.min(S.fps||60,60)*1.35,L=['rendah','sedang','tinggi'];ac=fr=0;if(ms>bt&&S.oto!='rendah'){S.oto=L[Math.max(0,L.indexOf(S.oto)-1)];terapG();simpan()}else auto=ms>bt?1:0}}};
if(location.search!='?uji')requestAnimationFrame(putaran);await muat(100);tutupMuat();window.ok=1;
