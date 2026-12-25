// Dunia: langit, laut, darat, tumbuhan, perahu, dermaga, cuaca.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V3=THREE.Vector3,ss=THREE.MathUtils.smoothstep,lerp=THREE.MathUtils.lerp,Col=THREE.Color;
export const CUACA={
 cerah:{n:'Cerah',el:46,az:118,zen:'#1450a4',hor:'#9fc6de',sun:'#ffeccb',is:4.6,ih:.52,awan:.47,wA:'#ffffff',wB:'#8fa3b5',fog:.0006,amp:1,hujan:0,ex:1.02,gigit:1},
 senja:{n:'Senja',el:7,az:-24,zen:'#33467e',hor:'#f09a5c',sun:'#ff8f3c',is:4.2,ih:.5,awan:.5,wA:'#ffb27a',wB:'#6d5673',fog:.0022,amp:.8,hujan:0,ex:.95,gigit:1.5},
 mendung:{n:'Mendung',el:42,az:90,zen:'#75838f',hor:'#b3bec4',sun:'#e6ecf0',is:1.1,ih:1.15,awan:.86,wA:'#c6ced3',wB:'#77838c',fog:.003,amp:1.25,hujan:0,ex:.9,gigit:1.25},
 badai:{n:'Badai',el:35,az:60,zen:'#2b353e',hor:'#66747c',sun:'#b9c8d4',is:.55,ih:.95,awan:1,wA:'#7b8890',wB:'#262f36',fog:.0085,amp:2.5,hujan:1,ex:.95,gigit:1.7},
 kabut:{n:'Berkabut',el:16,az:-50,zen:'#a9b7bd',hor:'#ccd3d2',sun:'#ffe2b4',is:2.1,ih:.95,awan:.6,wA:'#dfe4e4',wB:'#b3bcbf',fog:.017,amp:.4,hujan:0,ex:.86,gigit:1.35},
 malam:{n:'Malam',el:33,az:-18,zen:'#050a1c',hor:'#1d3358',sun:'#a9c4ff',is:1.25,ih:1.1,awan:.36,wA:'#33425f',wB:'#0c1426',fog:.0016,amp:.7,hujan:0,ex:1.35,gigit:1.6}};
export const SPOT=[
 {id:'raja',n:'Raja Ampat',neg:'Indonesia',lat:-.5,lon:130.6,mode:'pantai',bio:'tropis',lv:1,air:['#03435c','#1fb5b0'],cu:'cerah',ikan:['kerapu','kakap','kakatua','barakuda','gt'],ket:'Jalan bebas di pasir putih, bisa masuk air sampai lutut.'},
 {id:'natuna',n:'Laut Natuna',neg:'Indonesia',lat:4.2,lon:108.3,mode:'kapal',bio:'laut',lv:4,air:['#03304f','#0e7c96'],cu:'senja',ikan:['tenggiri','cakalang','barakuda','tuna','layaran','marlin'],ket:'Mancing dari kapal nelayan. Geser ke haluan, buritan, kiri, atau kanan.'},
 {id:'lofoten',n:'Lofoten',neg:'Norwegia',lat:68.1,lon:13.7,mode:'dermaga',bio:'fjord',lv:7,air:['#052c38','#1b5f66'],cu:'mendung',ikan:['kod','salmon','redfish','halibut','halibutat'],ket:'Dermaga kayu di fjord bersalju.'},
 {id:'moraine',n:'Danau Moraine',neg:'Kanada',lat:51.3,lon:-116.2,mode:'dermaga',bio:'pinus',lv:3,air:['#046079','#2cc3c4'],cu:'cerah',ikan:['trout','brook','pike','tembaga'],ket:'Danau tenang dikelilingi pinus. Ikan mudah terlihat menyambar.'},
 {id:'amazon',n:'Sungai Amazon',neg:'Brasil',lat:-3.3,lon:-60.2,mode:'sungai',bio:'rimba',lv:9,air:['#2b2410','#7a6430'],cu:'kabut',ikan:['piranha','bass','arowana','redtail','arapaima'],ket:'Tepi sungai berlumpur. Senar mudah putus oleh gigi piranha.'},
 {id:'florida',n:'Florida Keys',neg:'Amerika Serikat',lat:24.6,lon:-81.3,mode:'kapal',bio:'laut',lv:12,air:['#045a78','#22b9bd'],cu:'cerah',ikan:['ekorkuning','mahi','barakuda','permit','tarpon'],ket:'Perairan dangkal biru muda, tarpon melompat saat ditarik.'},
 {id:'biwa',n:'Danau Biwa',neg:'Jepang',lat:35.3,lon:136.1,mode:'dermaga',bio:'gugur',lv:15,air:['#0c3a44','#3d8a86'],cu:'kabut',ikan:['mas','bass','lmb','lele','koi'],ket:'Musim gugur. Kabarnya ada koi emas purba di sini.'},
 {id:'karang',n:'Great Barrier Reef',neg:'Australia',lat:-16.9,lon:146.2,mode:'pantai',bio:'tropis',lv:18,air:['#04517a','#2ccfc6'],cu:'senja',ikan:['sunu','emperor','barakuda','barramundi','gt','marlin'],ket:'Pantai karang dengan ikan besar dekat tepi.'}];

const LANGIT=`uniform vec3 uSun,uZen,uHor,uSunC,uWA,uWB;uniform float uAwan,uT,uMalam;uniform sampler2D uN,uAw;
vec3 langit(vec3 d,float halus){float y=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(clamp(y*1.25,0.,1.),.52));
 float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,6.)*.1*(1.-uMalam*.6)+pow(s,48.)*.2+pow(s,400.)*.4);
 float disc=smoothstep(uMalam>.5?.99972:.9996,uMalam>.5?.99978:.9999,s);
 if(uMalam>.02){vec2 q=d.xz/(d.y+.35)*5.;vec2 i=floor(q*18.),f=fract(q*18.)-.5;float h=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453);c+=uMalam*step(.965,h)*smoothstep(.16,.0,length(f+(h-.98)*8.))*(.5+.5*sin(uT*2.+h*900.))*smoothstep(.02,.3,d.y)*.9;}
 float a=0.;if(d.y>.004){vec2 p=d.xz/(d.y+.2)*.2+vec2(.13,.21)+uT*vec2(.002,.0009);
  float ci=texture2D(uAw,p*vec2(.2,.6)+.3+uT*.0004).b;c=mix(c,mix(uHor,uWA,.75),smoothstep(.62,1.,ci)*.34*smoothstep(.05,.4,d.y)*(1.-uAwan*.6));
  float er=(texture2D(uN,p*2.6-uT*.002).g-.5)*.16*halus,n=texture2D(uAw,p).r+er,th=1.-uAwan*1.06;a=smoothstep(th,th+.17+uAwan*.12,n)*smoothstep(.004,.1,d.y);
  vec2 l=normalize(uSun.xz+1e-3)*.035;float dl=texture2D(uAw,p+l).g,dd=texture2D(uAw,p+l*2.2).g;
  float t=clamp(.98-(n-th)*1.05-(dl*.6+dd*.4-n)*1.25,0.,1.);t=t*t*(3.-2.*t);
  vec3 w=mix(uWB,uWA,t)+uSunC*(pow(s,9.)*.55*(1.-smoothstep(th,th+.5,n)))*(1.-uMalam*.5);c=mix(c,mix(w,uHor,.38*smoothstep(.3,.0,d.y)),a*.97);}
 c+=uSunC*disc*(uMalam>.5?3.:22.)*(1.-a*.92);return c;}`;

const pem=new THREE.TextureLoader(),TX={};
// tekstur pindaian Poly Haven (CC0)
const tx=(n,srgb=1)=>{if(TX[n])return TX[n];const t=TX[n]=pem.load('tex/'+n,()=>t.userData.ok?.(),undefined,()=>t.userData.ok?.());t.userData.p=new Promise(r=>t.userData.ok=r);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const TANAH={tropis:['pasir','rumput',[.231,.176,.109],[.326,.24,.105],'#e6cfa2','#7f8f45'],fjord:['kerikil','hutan',[.233,.163,.097],[.297,.253,.119],'#77746e','#66743c'],pinus:['kerikil','hutan',[.233,.163,.097],[.297,.253,.119],'#918a7b','#66743a'],rimba:['lumpur','hutan',[.139,.098,.034],[.297,.253,.119],'#7b5d3b','#4f6b2a'],gugur:['kerikil','gugur',[.233,.163,.097],[.2,.118,.043],'#857866','#a8733a']};
const KULIT={palem:'k_palem',pinus:'k_pinus',rimbun:'k_daun'};
export class Dunia{
  // unduh dulu semua tekstur yang dipakai spot ini supaya tidak muncul bertahap
  siapTex(sp){const L=[],b=TANAH[sp.bio];if(b)L.push(tx(b[0]+'.jpg'),tx(b[0]+'_n.jpg',0),tx(b[1]+'.jpg'),tx(b[1]+'_n.jpg',0));L.push(tx('tebing.jpg'),tx('gunung.jpg'),tx('batu.jpg'),tx('batu_n.jpg',0),tx('riak_n.jpg',0));if(sp.mode=='kapal')L.push(tx('dek.jpg'),tx('dek_n.jpg',0));if(sp.mode=='dermaga')L.push(tx('papan.jpg'),tx('papan_n.jpg',0));
    const v={tropis:['palem','daun','rumpun'],pinus:['cemara','rumpun'],fjord:['cemara','rumpun'],gugur:['daun_gugur','rumpun'],rimba:['daun','palem','rumpun']}[sp.bio]||[];v.forEach(x=>L.push(tx(x+'.webp')));for(const k of{tropis:['k_palem','k_daun'],pinus:['k_pinus'],fjord:['k_pinus'],gugur:['k_daun'],rimba:['k_daun','k_palem']}[sp.bio]||[])L.push(tx(k+'.jpg'),tx(k+'_n.jpg',0));return Promise.all(L.map(t=>t.userData.p))}

  constructor(scene,tex,ren){this.s=scene;this.ren=ren;this.tex=tex;const c=v=>({value:new Col(v)}),f=v=>({value:v});
    this.u={uSun:{value:new V3(0,1,0)},uZen:c('#000'),uHor:c('#000'),uSunC:c('#000'),uWA:c('#000'),uWB:c('#000'),uAwan:f(.4),uT:f(0),uMalam:f(0),uN:f(tex.derau),uAw:f(tex.awan),uO:f(tex.ombak),uAmp:f(1),uHujan:f(0),uFog:f(.001),
      uDalam:c('#034'),uDangkal:c('#2bb'),uD:f(null),uRef:f(null),uRM:f(new THREE.Matrix4()),uRefOn:f(0),uKeruh:f(0),uTenang:f(1),uAngin:f(1),uKilat:f(0),uRim:c('#345'),uIkan:f(new THREE.Vector4(0,0,1,0)),uIkanD:f(.3)};
    this.sky=new THREE.Mesh(new THREE.SphereGeometry(3500,48,32),new THREE.ShaderMaterial({uniforms:this.u,side:1,depthWrite:false,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:LANGIT+`uniform float uKilat;varying vec3 d;void main(){gl_FragColor=vec4(langit(normalize(d),1.)+uKilat*vec3(.5,.55,.65),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));
    this.sky.frustumCulled=false;this.sky.renderOrder=-10;scene.add(this.sky);
    this.envS=new THREE.Scene();this.pm=new THREE.PMREMGenerator(ren);
    this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=true;const h=this.sun.shadow;h.mapSize.set(2048,2048);h.bias=-.0004;h.normalBias=.03;Object.assign(h.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:140});scene.add(this.sun,this.sun.target);
    this.hemi=new THREE.HemisphereLight('#fff','#665',1);scene.add(this.hemi);scene.fog=new THREE.FogExp2('#fff',.001);
    this.w={...CUACA.cerah};for(const k in this.w)if(typeof this.w[k]=='string'&&k!='n')this.w[k]=new Col(this.w[k]);this.w.mlm=0;
    this.air();this.hujan();this.burung();this.isi=new THREE.Group();scene.add(this.isi);this.t=0;this.lampu=new THREE.PointLight('#ffb866',0,22,1.6);scene.add(this.lampu);
    this.rt=new THREE.WebGLRenderTarget(640,360,{type:THREE.HalfFloatType});this.rc=new THREE.PerspectiveCamera();this.u.uRef.value=this.rt.texture;}
  // ---------- cuaca
  cuaca(k,cepat){this.ck=k;this.tj={...CUACA[k],mlm:k=='malam'?1:0};if(cepat)this.geser(1);this.sisa=cepat?0:4;this.env()}
  geser(a){const w=this.w,t=this.tj;for(const k in t){if(k=='n')continue;if(w[k]instanceof Col)w[k].lerp(new Col(t[k]),a);else w[k]=lerp(w[k],t[k],a)}
    const el=w.el*Math.PI/180,az=w.az*Math.PI/180,u=this.u;u.uSun.value.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
    u.uZen.value.copy(w.zen);u.uHor.value.copy(w.hor);u.uSunC.value.copy(w.sun).multiplyScalar(w.is/3);u.uWA.value.copy(w.wA);u.uWB.value.copy(w.wB);u.uAwan.value=w.awan;u.uMalam.value=w.mlm;u.uAmp.value=w.amp*(this.sp?.mode=='kapal'?1:this.sp?.mode=='pantai'?.8:.3);u.uHujan.value=w.hujan;u.uFog.value=w.fog;u.uAngin.value=.5+w.amp*.7;
    this.sun.color.copy(w.sun);this.sun.intensity=w.is;this.hemi.intensity=w.ih*.75;this.hemi.color.copy(w.zen).lerp(w.hor,.5).lerp(new Col('#fff'),.25);this.hemi.groundColor.copy(w.hor).multiplyScalar(.45);
    this.s.fog.color.copy(w.hor);this.s.fog.density=w.fog;this.ren.toneMappingExposure=w.ex;this.lampu.intensity=w.mlm*14+(w.hujan+Math.max(0,w.fog-.01)*40)*3;if(this.bola)this.bola.emissiveIntensity=.2+w.mlm*7+w.hujan*3;}
  env(){this.envS.add(this.sky);const r=this.pm.fromScene(this.envS,.02,1,5000);this.s.add(this.sky);this.s.environment?.dispose?.();this.er?.dispose();this.er=r;this.s.environment=r.texture}
  // ---------- ombak (sama di CPU dan GPU)
  static G=[[.18,-.98,21,.17,.0],[.62,-.78,11.5,.085,1.3],[-.45,-.9,6.8,.045,2.1],[.95,-.3,4.1,.022,.6]];
  tinggi(x,z){let h=0;const t=this.t;for(const[a,b,l,A,p]of Dunia.G){const k=6.2832/l;h+=A*Math.sin((a*x+b*z)*k+Math.sqrt(9.8*k)*t+p)}return h*this.u.uAmp.value*this.redam(x,z)}
  redam(x,z){return this.D?ss(-this.H(x,z),-.1,3.5)*.92+.08:1}
  air(){const G=Dunia.G.map(([a,b,l,A,p])=>{const k=6.2832/l;return`{float q=(${a.toFixed(3)}*p.x+${b.toFixed(3)}*p.y)*${k.toFixed(5)}+${Math.sqrt(9.8*k).toFixed(5)}*uT+${p.toFixed(2)};h+=${A.toFixed(4)}*sin(q);n+=vec2(${a.toFixed(3)},${b.toFixed(3)})*${(A*k).toFixed(5)}*cos(q);}`}).join('');
    const P=[],I=[],na=144,nr=120;for(let r=0;r<=nr;r++){const R=r?.35*Math.pow(1.079,r)+r*.32:0;for(let a=0;a<=na;a++){const t=a/na*6.28319;P.push(Math.cos(t)*R,0,Math.sin(t)*R)}}
    for(let r=0;r<nr;r++)for(let a=0;a<na;a++){const i=r*(na+1)+a;I.push(i,i+1,i+na+1,i+1,i+na+2,i+na+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
    this.laut=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:true,vertexShader:`uniform float uT,uAmp;uniform sampler2D uD;varying vec3 P;varying vec2 S;varying float D,Hh;varying vec4 R;uniform mat4 uRM;
      void main(){vec4 w=modelMatrix*vec4(position,1.);vec2 p=w.xz;D=-texture2D(uD,p/200.+.5).r;float h=0.;vec2 n=vec2(0.);${G}
      float f=uAmp*(smoothstep(-.1,3.5,D)*.92+.08)*(1.-smoothstep(120.,700.,length(p)));h*=f;S=n*f;Hh=h;w.y=h;P=w.xyz;R=uRM*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:LANGIT+`uniform vec4 uIkan;uniform float uIkanD;uniform sampler2D uO,uD,uRef;uniform vec3 uDalam,uDangkal;uniform float uAmp,uHujan,uFog,uRefOn,uKeruh,uTenang,uKilat;varying vec3 P;varying vec2 S;varying float D,Hh;varying vec4 R;
      vec2 s(vec2 p){return texture2D(uO,p).rg-.502;}
      void main(){vec3 v=cameraPosition-P;float L=length(v);v/=L;vec2 p=P.xz;float d=-texture2D(uD,p/200.+.5).r;if(d<-.6)discard;
       vec2 q=s(p*.021+uT*vec2(.004,.007))*1.1+s(p.yx*.057+uT*vec2(-.011,.006))*.9+s(p*.17+uT*vec2(.021,.017))*.62+s(p.yx*.47-uT*vec2(.03,.041))*.42;
       float am=mix(.22,.5,clamp(uAmp*.6,0.,1.4))*uTenang;q=q*am;
       if(uHujan>.01){vec2 g=p*2.6,i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec2(41.3,289.1)))*4375.5),t=fract(uT*1.3+h);float r=length(f+(h-.5)*.5);q+=normalize(f+1e-3)*sin((r-t*.5)*42.)*smoothstep(.12,.0,abs(r-t*.5))*(1.-t)*.5*uHujan*smoothstep(26.,4.,L);}
       q+=S;q*=1./(1.+L*.0035);vec3 N=normalize(vec3(-q.x,1.,-q.y));float nv=max(dot(N,v),.0);float F=.02+.98*pow(1.-nv,5.);F*=1.-.35*smoothstep(60.,600.,L)*step(.5,uTenang);
       vec3 r=reflect(-v,N);r.y=abs(r.y)+.004;vec3 sk=langit(normalize(r),0.);sk=min(sk,vec3(9.));
       if(uRefOn>.5){vec2 c=R.xy/R.w+N.xz*vec2(.07,.13)*(1.-exp(-L*.09));vec4 t=texture2D(uRef,clamp(c,.002,.998));sk=mix(sk,t.rgb,clamp(t.a,0.,1.));}
       vec3 lit=uHor*.42+uZen*.3+uSunC*max(uSun.y,.08)*.75;float de=max(d,0.);
       vec3 body=mix(uDangkal,uDalam,1.-exp(-de*.24))*lit;body+=uDangkal*lit*clamp(Hh*1.1+.06,0.,.5)*(.4+.6*pow(max(dot(-v,uSun),0.),2.));
       float tr=exp(-de*mix(.42,2.2,uKeruh));
       vec3 h=normalize(v+uSun);float sp=pow(max(dot(N,h),0.),420.)*7.+pow(max(dot(N,h),0.),70.)*.16;
       vec3 c=mix(body,sk,F)+uSunC*sp*smoothstep(-.02,.06,uSun.y);float A=1.-tr*(1.-F);{float mi=uIkan.w*(1.-smoothstep(uIkan.z*.35,uIkan.z,length(p-v.xz*min(uIkanD/max(v.y,.04),uIkanD*9.)-uIkan.xy)))*smoothstep(.02,.3,de);if(mi>.001){float g2=min(1.,sp*.5),a2=clamp(F+g2*(1.-F),0.,1.),a3=mix(A,a2,mi);c=mix(c*A,sk*F+uSunC*sp,mi)/max(a3,.02);A=a3;}}
       float b=texture2D(uO,p*.09+uT*.01).b,b2=texture2D(uN,p*.31-uT*.012).b;
       float w=sin(de*5.2-uT*1.05+b*5.)*.5+.5;float bu=smoothstep(.62,.0,de)*smoothstep(.35,.75,w*.65+b2*.5)*.85+smoothstep(.1,.0,de)*.7*step(-.02,d);
       bu+=smoothstep(.34,.75,Hh*.75+(b-.5)*.9*uAmp*.55)*smoothstep(1.2,2.4,uAmp)*smoothstep(.4,.66,b2);
       bu*=uTenang>.8?1.:.35;bu=clamp(bu,0.,1.)*smoothstep(.22,.5,b2+.12);
       c=mix(c,vec3(.95)*(uHor*.55+uSunC*max(uSun.y,.12)*.75),bu);A=max(A,bu)*smoothstep(-.12,.03,d+.05);
       float fg=1.-exp(-pow(uFog*L,2.));vec3 fc=langit(normalize(vec3(-v.x,.012,-v.z)),0.);c=mix(c,min(fc,vec3(3.))+uKilat*.2,fg);A=max(A,fg*step(0.,d));
       gl_FragColor=vec4(c,A);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));
    this.laut.renderOrder=2;this.laut.frustumCulled=false;this.s.add(this.laut);}
  pantul(cam){ // pantulan planar
    if(!this.u.uRefOn.value)return;const c=this.rc;c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=cam.far;
    const p=cam.getWorldPosition(new V3),d=cam.getWorldDirection(new V3);c.position.set(p.x,-p.y,p.z);c.up.set(0,1,0);c.lookAt(p.x+d.x,-(p.y+d.y),p.z+d.z);c.updateMatrixWorld();c.projectionMatrix.copy(cam.projectionMatrix);
    this.u.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const pl=new THREE.Plane(new V3(0,1,0),.02).applyMatrix4(c.matrixWorldInverse),q=new THREE.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),m=c.projectionMatrix,e=m.elements;
    const w=new THREE.Vector4((Math.sign(q.x)+e[8])/e[0],(Math.sign(q.y)+e[9])/e[5],-1,(1+e[10])/e[14]);q.multiplyScalar(2/q.dot(w));e[2]=q.x;e[6]=q.y;e[10]=q.z+1;e[14]=q.w;
    const r=this.ren,a=r.shadowMap.autoUpdate;this.laut.visible=this.sky.visible=false;const hv=this.rain.visible;this.rain.visible=false;r.shadowMap.autoUpdate=false;const cc=r.getClearColor(new Col),ca=r.getClearAlpha();r.setClearColor(0,0);
    r.setRenderTarget(this.rt);r.clear();r.render(this.s,c);r.setRenderTarget(null);r.setClearColor(cc,ca);r.shadowMap.autoUpdate=a;this.laut.visible=this.sky.visible=true;this.rain.visible=hv;}
  hujan(){const n=2600,P=new Float32Array(n*6);for(let i=0;i<n;i++){const x=Math.random()*24-12,y=Math.random()*14,z=Math.random()*24-12;P.set([x,y,z,x+.05,y+.55,z],i*6)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));
    this.rain=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:{...this.u,uC:{value:new V3}},transparent:true,depthWrite:false,vertexShader:`uniform float uT;uniform vec3 uC;varying float a;void main(){vec3 p=position;float o=mod(position.y,.55);p.y=mod(p.y-uT*13.,14.);vec3 w=p+vec3(uC.x,uC.y-6.,uC.z);a=smoothstep(12.,3.,length(p.xz));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`uniform float uHujan;varying float a;void main(){gl_FragColor=vec4(.75,.82,.88,a*.26*uHujan);}`}));
    this.rain.frustumCulled=false;this.rain.renderOrder=5;this.s.add(this.rain)}
  burung(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.35,0,0,-.4,.6,.05,-.05, .6,.05,-.05,0,0,-.4,1.25,0,-.32, 0,0,-.4,0,0,.35,-.6,.05,-.05, 0,0,-.4,-.6,.05,-.05,-1.25,0,-.32],3));g.computeVertexNormals();
    this.bur=[];const m=new THREE.MeshStandardMaterial({color:'#f2f3f1',side:2,roughness:.8});for(let i=0;i<9;i++){const b=new THREE.Mesh(g.clone(),m);b.userData={r:24+i*7,y:11+i*1.7,s:.1+.015*i,p:i*1.4};this.s.add(b);this.bur.push(b)}}
  // ---------- pembangunan spot
  bangun(sp){this.sp=sp;this.isi.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.isi.clear();this.batang=[];this.kapal=null;this.bola=null;const m=sp.mode,u=this.u;
    let s=sp.lat*7.7+sp.lon;this.R=()=>(s=Math.abs(Math.sin(s*12.9898+4.1)*43758.5453)%1);
    const nz=(x,z)=>Math.sin(x*.21+z*.13)*.5+Math.sin(x*.07-z*.19+2)*.7+Math.sin(x*.53+z*.41)*.2;
    this.garis=x=>m=='pantai'?4*Math.sin(x*.035+1)-3.3+2*Math.sin(x*.09):m=='dermaga'?9+3*Math.sin(x*.05)+1.2*Math.sin(x*.17):1.5*Math.sin(x*.06)+.6*Math.sin(x*.23);
    this.H=(x,z)=>{if(m=='kapal')return-26;const a=z-this.garis(x);let h=m=='pantai'?(a>0?2.7*(1-Math.exp(-a*.05))+nz(x,z)*.09*ss(a,2,14):-7.5*(1-Math.exp(a*.04))):m=='dermaga'?(a>0?3.2*(1-Math.exp(-a*.09))+nz(x,z)*.25*ss(a,1,9):-10*(1-Math.exp(a*.07))):(a>0?1.9*(1-Math.exp(-a*.16))+nz(x,z)*.16*ss(a,1,8):-6*(1-Math.exp(a*.09)));
      if(m=='sungai'){const b=-46-z+4*Math.sin(x*.04);h=Math.max(h,b>0?2.6*(1-Math.exp(-b*.12)):-6*(1-Math.exp(b*.09)))}return h};
    const n=256,d=new Uint16Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)d[j*n+i]=THREE.DataUtils.toHalfFloat(this.H((i+.5)/n*200-100,(j+.5)/n*200-100));
    this.D?.dispose();this.D=new THREE.DataTexture(d,n,n,THREE.RedFormat,THREE.HalfFloatType);this.D.minFilter=this.D.magFilter=THREE.LinearFilter;this.D.needsUpdate=true;u.uD.value=this.D;
    u.uDalam.value.set(sp.air[0]);u.uDangkal.value.set(sp.air[1]);u.uKeruh.value=sp.bio=='rimba'?1:0;u.uTenang.value=m=='dermaga'?.42:m=='sungai'?.5:1;
    if(m!='kapal')this.tanah();this.jauh();
    if(m=='kapal')this.buatKapal();if(m=='dermaga')this.dermaga();if(m=='pantai'){this.hias();this.jejakBaru()}else this.jejak=null
    this.tanam();this.cuaca(this.ck||sp.cu,true);}
  add(g,m,sh=1){const x=new THREE.Mesh(g,m);x.castShadow=!!sh;x.receiveShadow=true;this.isi.add(x);return x}
  std(c,r=.85,e={}){return new THREE.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.6,...e})}
  tanah(){const b=this.sp.bio,W=200,n=200,g=new THREE.PlaneGeometry(W,W,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,this.H(p.getX(i),p.getZ(i)));g.computeVertexNormals();
    const Z=TANAH[b],m=new THREE.MeshStandardMaterial({roughness:.95,envMapIntensity:.5});const u={uN:this.u.uN,uO:this.u.uO,uT:this.u.uT,uSunC:this.u.uSunC,cA:{value:new Col(Z[4])},cB:{value:new Col(Z[5])},uPas:{value:b=='tropis'?1:0},tA:{value:tx(Z[0]+'.jpg')},tAn:{value:tx(Z[0]+'_n.jpg',0)},tB:{value:tx(Z[1]+'.jpg')},tBn:{value:tx(Z[1]+'_n.jpg',0)},tR:{value:tx('riak_n.jpg',0)},mA:{value:new V3(...Z[2])},mB:{value:new V3(...Z[3])}};
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 W;').replace('#include <begin_vertex>','#include <begin_vertex>\nW=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
        varying vec3 W;uniform sampler2D uN,uO,tA,tAn,tB,tBn,tR;uniform float uT,uPas;uniform vec3 cA,cB,uSunC,mA,mB;float ba,gr;vec3 nm;
        // dua skala berputar dicampur supaya ulangan tidak terlihat
        vec3 cmp(sampler2D t,vec2 p){float q=smoothstep(.38,.62,texture2D(uN,p*.045).r);return mix(texture2D(t,p).rgb,texture2D(t,vec2(-p.y,p.x)*.73+.37).rgb,q);}`).replace('#include <color_fragment>',`#include <color_fragment>
        vec3 a=texture2D(uN,W.xz*.045).rgb,b=texture2D(uN,W.xz*.31).rgb;float dd=length(vViewPosition);
        vec2 pA=W.xz*(uPas>.5?.38:.5),pB=W.xz*.42;vec3 kA=cmp(tA,pA)/mA,kB=cmp(tB,pB)/mB;
        vec3 k=cA*mix(vec3(dot(kA,vec3(.33))),kA,uPas>.5?.35:.8)*(.86+.28*a.g);
        gr=smoothstep(uPas>.5?1.45:.4,uPas>.5?2.15:1.05,W.y+(a.g-.5)*1.5+(b.r-.5)*.6+(dot(kB,vec3(.33))-1.)*.35);
        k=mix(k,cB*mix(vec3(dot(kB,vec3(.33))),kB,.75)*(.75+.5*a.r),gr);
        ba=smoothstep(.42,.05,W.y+(a.r-.5)*.25);k*=mix(1.,.5,ba);
        if(W.y<.05){float q=texture2D(uO,W.xz*.13+uT*.02).b,r=texture2D(uO,W.zx*.15-uT*.023).b;float z=pow(max(1.-abs(q-r)*3.2,0.),5.);k+=k*z*1.3*uSunC*smoothstep(-6.,-.3,W.y)*smoothstep(.05,-.15,W.y);}
        nm=mix(cmp(tAn,pA),cmp(tBn,pB),gr)*2.-1.;if(uPas>.5)nm=mix(nm,texture2D(tR,W.xz*.21).rgb*2.-1.+nm*.4,(1.-gr)*.55);
        diffuseColor.rgb=k;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.94,.24,ba*step(0.,W.y+.02));')
        .replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(nm.x,0.,-nm.y,0.)).xyz*1.1*(1.-.72*ba)*smoothstep(60.,6.,length(vViewPosition)));');};
    const x=this.add(g,m,0);x.receiveShadow=true;}
  jauh(){const b=this.sp.bio,m=this.sp.mode;const cap={fjord:1,pinus:1,gugur:1,rimba:.0,tropis:0,laut:0}[b];const R=this.R,no=this.tex.derauData;
    const nz=(x,y)=>{const n=64;x=((x%1)+1)%1*n;y=((y%1)+1)%1*n;const i=x|0,j=y|0,f=x-i,g=y-j,q=(a,b)=>no[((b&63)*n+(a&63))*4]/255;return lerp(lerp(q(i,j),q(i+1,j),f),lerp(q(i,j+1),q(i+1,j+1),f),g)};
    const mat=(o,kars)=>{const x=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.45});x.onBeforeCompile=s=>{s.uniforms.uN=this.u.uN;s.uniforms.tG={value:tx('gunung.jpg')};s.uniforms.tT={value:tx('tebing.jpg')};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 W,Nw;').replace('#include <begin_vertex>','#include <begin_vertex>\nW=(modelMatrix*vec4(position,1.)).xyz;Nw=mat3(modelMatrix)*normal;');
        s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
          varying vec3 W,Nw;uniform sampler2D uN,tG,tT;vec3 tri(sampler2D t,float s){vec3 w=pow(abs(normalize(Nw)),vec3(4.));w/=w.x+w.y+w.z;return texture2D(t,W.zy*s).rgb*w.x+texture2D(t,W.xz*s).rgb*w.y+texture2D(t,W.xy*s).rgb*w.z;}`).replace('#include <color_fragment>',`#include <color_fragment>
          {vec3 vc=diffuseColor.rgb;float hj=smoothstep(.0,.05,vc.g-vc.r),sj=smoothstep(.6,.75,vc.b);vec3 t=mix(tri(tT,${kars?'.045':'.012'}),tri(tT,${kars?'.16':'.05'}),.45)/vec3(.445,.301,.203),g=mix(tri(tG,${kars?'.07':'.02'}),tri(tG,.21),.4)/vec3(.175,.122,.05);float lg=dot(g,vec3(.33)),lt=dot(t,vec3(.33));
          vec3 bt=vc*mix(vec3(lt),t,.55)*mix(1.,lt,.5);float no=texture2D(uN,W.xz*.06+W.y*.04).b;vec3 ht=vc*(.35+.55*lg+.35*no);diffuseColor.rgb=mix(mix(bt,ht,hj),vc*(.86+.14*lt),sj);}`)};return x};
    if(cap){const na=260,nr=54,P=[],I=[],K=[],c=new Col,hi={fjord:330,pinus:380,gugur:150}[b];
      const snow=new Col('#eef3f7'),rock=new Col(b=='gugur'?'#5b6048':'#6e727a'),hut=new Col({fjord:'#59683f',pinus:'#23402a',gugur:'#6a4a2c'}[b]),hut2=new Col({fjord:'#7a7a4a',pinus:'#2f5232',gugur:'#8d6a36'}[b]);
      for(let r=0;r<=nr;r++){const q=r/nr,D=105+q*q*1150;for(let a=0;a<=na;a++){const t=a/na*6.28319,x=Math.cos(t)*D,z=Math.sin(t)*D;
        const f1=nz(x*.00055+.3,z*.00055+.1),f2=1-Math.abs(nz(x*.0011+.7,z*.0011)-.5)*3.4,f3=nz(x*.0031,z*.0031);let bk=ss(Math.abs(Math.atan2(x,-z)),.05,.6)*.55+.45;if(b=='gugur')bk=1;
        let h=-14+hi*ss(D,130,1120)*bk*(.35+.75*f1+.55*Math.max(0,f2)*f1*1.5+.22*(f3-.5));if(z>60&&D<260)h=Math.max(h,3+nz(x*.004,z*.004)*9);
        P.push(x,h,z);const sl=f2*.4+f3*.7;const y=h/hi;c.copy(hut).lerp(hut2,ss(f3,.4,.62));if(b!='gugur'){c.lerp(rock,ss(y+sl*.16,.42,.58));c.lerp(snow,ss(y+(f3-.5)*.5,b=='fjord'?.5:.66,b=='fjord'?.62:.8))}else c.lerp(rock,ss(y,.75,1));K.push(c.r,c.g,c.b)}}
      for(let r=0;r<nr;r++)for(let a=0;a<na;a++){const i=r*(na+1)+a;I.push(i,i+1,i+na+1,i+1,i+na+2,i+na+1)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();this.add(g,mat(.014),0);
      const gg=[0,1.57].map(a=>{const p=new THREE.PlaneGeometry(b=='gugur'?1.1:.62,1);p.translate(0,.5,0);p.rotateY(a);const N=p.attributes.normal;for(let i=0;i<4;i++)N.setXYZ(i,.2,.9,.3);return p}),Lp=[];
      const jml={pinus:2600,fjord:900,gugur:0}[b]*(this.padat??1)|0;for(let i=0;i<jml*3&&Lp.length<jml;i++){const r=1+Math.floor(Math.pow(R(),1.3)*23),a=Math.floor(R()*na),k=(r*(na+1)+a)*3,y=P[k+1];if(y<1||y>hi*.42)continue;const s=(b=='gugur'?7:9)+R()*(b=='gugur'?6:11);Lp.push([P[k]+R()*3-1.5,y-1.6,P[k+2]+R()*3-1.5,s,R()*3])}
      this.inst(mergeGeometries(gg),this.md(b=='gugur'?'jauhG':'jauhP'),Lp,0)}
    if(b=='tropis'||b=='laut'){const M=mat(.06,1);const n=b=='laut'?6:13;for(let i=0;i<n;i++){const a=(b=='laut'?R()*6.28:-1.25+i/(n-1)*2.5+R()*.12),D=b=='laut'?620+R()*700:150+R()*330,r=(b=='laut'?60:16)+R()*(b=='laut'?90:30),H=r*(b=='laut'?.55:.75+R()*.9);
        const g=new THREE.SphereGeometry(1,96,60,0,6.2832,0,1.75),p=g.attributes.position,K=[],c=new Col,sd=R()*9;
        for(let j=0;j<p.count;j++){let x=p.getX(j),y=p.getY(j),z=p.getZ(j);const u2=Math.atan2(z,x)/6.28319,f=nz(u2+sd,y*.12+.2),f2=nz(u2*3+sd,y*.3+.6);let e=1+(f-.5)*.75+(f2-.5)*.24;const un=y<.12?.86+ss(y,-.1,.12)*.14:1;const yy=Math.pow(Math.max(0,y),.62)*Math.sign(y||1);
          p.setXYZ(j,x*r*e*un,(y<0?y*r*.3:yy*H*(.8+.45*f))-.3,z*r*e*un);const g2=ss(y+(f2-.5)*.9,.1,.42);c.set('#9a9486').lerp(new Col('#5d5a50'),f2).lerp(new Col(f2>.5?'#3c5f28':'#25461e'),b=='laut'?1:g2);K.push(c.r,c.g,c.b)}
        g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.computeVertexNormals();const x=this.add(g,M,0);x.position.set(Math.sin(a)*D,0,-Math.cos(a)*D)}}
  }
  // ---------- tumbuhan dari daun hasil foto
  md(k){const m=new THREE.MeshStandardMaterial({map:tx({palem:'palem',pinus:'cemara',daun:'daun',gugur:'daun_gugur',rumput:'rumpun',jauhP:'cemara',jauhG:'daun_gugur'}[k]+'.webp'),color:{palem:'#e8f0c8',pinus:'#d5e2c4',daun:'#c9d6a6',gugur:'#ffffff',rumput:'#8fa35c',jauhP:'#8ea08a',jauhG:'#d8c0a8'}[k],alphaTest:k=='jauhP'?.2:.35,side:2,roughness:.75,envMapIntensity:.5,alphaToCoverage:true});
    m.onBeforeCompile=s=>{s.uniforms.uT=this.u.uT;s.uniforms.uAngin=this.u.uAngin;s.uniforms.uSun=this.u.uSun;s.uniforms.uSunC=this.u.uSunC;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSun,uSunC;').replace('#include <opaque_fragment>','{float tl=max(0.,dot(-normalize(vViewPosition),(viewMatrix*vec4(uSun,0.)).xyz));outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*vec3(1.5,1.6,.7)*uSunC*(pow(tl,3.)*1.3+.14);}\n#include <opaque_fragment>');s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uAngin;').replace('#include <project_vertex>',`
      #ifdef USE_INSTANCING
      float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;
      #else
      float ph=0.;
      #endif
      float kk=transformed.y*${k=='rumput'?'.09':'.011'}*uAngin;transformed.x+=sin(uT*1.4+ph+transformed.z*.6)*kk+sin(uT*3.7+ph*2.+transformed.x*2.)*kk*.25;transformed.z+=cos(uT*1.1+ph)*kk*.6;
      #include <project_vertex>`);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);nonPerturbedNormal=normal;')};return m}
  inst(g,m,L,sh=1){const q=new THREE.InstancedMesh(g,m,L.length),o=new THREE.Object3D;L.forEach((l,i)=>{o.position.set(l[0],l[1],l[2]);o.rotation.set(l[5]||0,l[4],0);o.scale.setScalar(l[3]);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.castShadow=!!sh;q.receiveShadow=true;q.frustumCulled=false;this.isi.add(q);return q}
  kartu(w,h){const g=new THREE.PlaneGeometry(w,h,3,2);return g}
  pohon(k){const R=this.R,T=[],D=[],m4=new THREE.Matrix4,V=(x,y,z)=>new V3(x,y,z);
    if(k=='palem'){const c=new THREE.CatmullRomCurve3([V(0,-.3,0),V(.35,2.2,0),V(1.1,4.8,0),V(2.2,7.1,0)]);const t=new THREE.TubeGeometry(c,26,.15,9);const p=t.attributes.position;for(let i=0;i<=26;i++){const q=c.getPoint(i/26),s=(1.45-.6*i/26)*(i%2?1.06:.96);for(let j=0;j<=9;j++){const n=i*10+j;p.setXYZ(n,q.x+(p.getX(n)-q.x)*s,q.y+(p.getY(n)-q.y)*s,q.z+(p.getZ(n)-q.z)*s)}}t.computeVertexNormals();T.push(t);
      for(let i=0;i<6;i++){const s=new THREE.SphereGeometry(.14,10,8);s.translate(2.2+Math.cos(i)*.2,6.95,Math.sin(i)*.2);T.push(s)}
      for(let i=0;i<21;i++){const a=i*2.4,e=.95-(i/21)*1.35,L=3+R()*.6,g=new THREE.PlaneGeometry(1.75,L,4,9);g.translate(0,L/2,0);const q=g.attributes.position;for(let j=0;j<q.count;j++){const x=q.getX(j),y=q.getY(j),t=y/L;const an=e-t*t*1.35;q.setXYZ(j,x*.93,0,0);const r=y*(1-.12*t);q.setXYZ(j,x,Math.sin(e)*r-t*t*L*.42-Math.abs(x)*.38,Math.cos(e)*r)}g.rotateY(a);g.translate(2.2,7.1,0);g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<N.count;j++)if(N.getY(j)<0)N.setXYZ(j,-N.getX(j),-N.getY(j),-N.getZ(j));D.push(g)}}
    if(k=='pinus'){const H=11;const t=new THREE.CylinderGeometry(.03,.24,H,8);t.translate(0,H/2-.3,0);T.push(t);for(let i=0;i<17;i++){const f=i/17,y=1.1+f*(H-1.6),L=(1-f)*2.9+.45;for(let j=0;j<6;j++){const g=new THREE.PlaneGeometry(L*.95,L,2,3);g.translate(0,L/2,0);const q=g.attributes.position;for(let n=0;n<q.count;n++){const x=q.getX(n),r=q.getY(n);q.setXYZ(n,x,-r*.22-r*r*.05-Math.abs(x)*.25+(1-f)*.05,r)}g.rotateY(j*1.047+i*.7+R()*.3);g.translate(0,y,0);g.computeVertexNormals();const N=g.attributes.normal;for(let n=0;n<N.count;n++){const v=V(q.getX(n),1.1+.5*f,q.getZ(n)).normalize();N.setXYZ(n,v.x,v.y,v.z)}D.push(g)}}
      const g=new THREE.PlaneGeometry(.5,1);g.translate(0,H-.1,0);D.push(g)}
    if(k=='rimbun'){const t=new THREE.CylinderGeometry(.13,.28,4.6,9);t.translate(0,2.1,0);T.push(t);for(let i=0;i<5;i++){const b=new THREE.CylinderGeometry(.04,.1,2.4,6);b.translate(0,1.2,0);b.rotateZ(.75);b.rotateY(i*1.26);b.translate(0,3.7,0);T.push(b)}
      for(let i=0;i<120;i++){const a=R()*6.283,u=R()*1.7-.7,r=.6+.42*R(),h=Math.sqrt(1-Math.min(1,u*u)),c=V(Math.cos(a)*h*r*2.7,5.4+u*r*1.9,Math.sin(a)*h*r*2.7),s=1.35+R()*.8;const g=new THREE.PlaneGeometry(s,s);g.rotateX(R()*3);g.rotateY(R()*6.3);g.translate(c.x,c.y,c.z);const N=g.attributes.normal,q=g.attributes.position;for(let n=0;n<4;n++){const v=V(q.getX(n),(q.getY(n)-4.7)*1.2,q.getZ(n)).normalize();N.setXYZ(n,v.x,v.y,v.z)}D.push(g)}}
    return[mergeGeometries(T.map(g=>g.toNonIndexed())),mergeGeometries(D.map(g=>g.toNonIndexed()))]}
  kulitKayu(k){const n=KULIT[k],a=tx(n+'.jpg').clone(),b=tx(n+'_n.jpg',0).clone();for(const t of[a,b]){t.needsUpdate=true;if(k=='palem'){t.rotation=Math.PI/2;t.repeat.set(5,1)}else t.repeat.set(1,k=='pinus'?5:3)}return this.std('#fff',.92,{map:a,normalMap:b,normalScale:new THREE.Vector2(1.4,1.4)})}
  tanam(){const kp=this.padat??1;const b=this.sp.bio,m=this.sp.mode,R=this.R;if(m=='kapal')return;const put=(n,z0,z1,smin,smax,xw=88)=>{n=Math.round(n*(smin<.6?kp:.5+.5*kp));const L=[];let g=0;while(L.length<n&&g++<n*6){const x=(R()*2-1)*xw,a=z0+R()*R()*(z1-z0),z=this.garis(x)+a;if(m=='dermaga'&&Math.abs(x)<4)continue;if(L.some(l=>Math.hypot(l[0]-x,l[2]-z)<(smin<.6?.3:1.8)))continue;L.push([x,this.H(x,z)-.08,z,smin+R()*(smax-smin),R()*6.28])}return L};
    const tree=(k,tx,L,c)=>{const[t,d]=this.pohon(k);this.inst(t,this.kulitKayu(k),L);this.inst(d,this.md(tx),L);L.forEach(l=>this.batang.push([l[0],l[2],.45*l[3]]))};
    if(b=='tropis'){tree('palem','palem',put(46,11,46,.75,1.25),'#8a7458');tree('rimbun','daun',put(34,24,52,.6,1.1),'#5d4a36')}
    if(b=='pinus')tree('pinus','pinus',put(120,6,70,.6,1.35),'#4a3727');
    if(b=='fjord')tree('pinus','pinus',put(26,12,70,.4,.8),'#4a3727');
    if(b=='gugur')tree('rimbun','gugur',put(62,6,60,.7,1.25),'#40332a');
    if(b=='rimba'){tree('rimbun','daun',put(60,8,50,.8,1.6),'#54422f');tree('palem','palem',put(18,7,30,.6,1),'#6d5b43');const L=[];for(let i=0;i<70;i++){const x=(R()*2-1)*95,z=-47-R()*26+4*Math.sin(x*.04)*-1;L.push([x,1.2,z-3,.9+R()*.8,R()*6])}const[t,d]=this.pohon('rimbun');this.inst(t,this.kulitKayu('rimbun'),L,0);this.inst(d,this.md('daun'),L,0);const B=[];for(let i=0;i<90;i++)B.push([(R()*2-1)*95,-2.6-R()*1.4,-52-R()*9,.9+R()*.6,R()*6]);this.inst(d,this.md('daun'),B,0)}
    {const g=[0,1.05,2.1].map(a=>{const p=new THREE.PlaneGeometry(.9,.75,1,2);p.translate(0,.34,0);p.rotateY(a);const N=p.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);return p});const n=b=='tropis'?230:820;this.inst(mergeGeometries(g),this.md('rumput'),put(n,b=='tropis'?10:3,b=='tropis'?28:24,.38,.95,46),0)}
    {const L=[];const n={tropis:26,fjord:130,pinus:90,rimba:14,gugur:60}[b];for(let i=0;i<n;i++){const x=(R()*2-1)*60,a=(m=='pantai'?-9:-3.5)+R()*(m=='pantai'?22:7),z=this.garis(x)+a;if(m=='pantai'&&(Math.abs(x)<7||(a>-1&&R()<.6)))continue;const besar=!(m=='pantai'&&a<-1);if(m=='dermaga'&&Math.abs(x)<2.6)continue;const s=.18+Math.pow(R(),3)*(besar?1:.35)*(b=='tropis'?1.5:1.3);L.push([x,Math.max(this.H(x,z)+s*.12,-s*.18),z,s,R()*6,R()*3]);if(s>.4)this.batang.push([x,z,s*1.05])}
      const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=1+.2*Math.sin(x*3.1+y*2)+.14*Math.sin(z*4.7-x*3)+.06*Math.sin(y*9+z*7);p.setXYZ(i,x*e,y*e*.72,z*e)}g.computeVertexNormals();if(L.length)this.inst(g,this.std(b=='tropis'?'#cfc6b6':'#a9a8a4',.86,{map:this.ul('batu.jpg',2,1.4),normalMap:this.ul('batu_n.jpg',2,1.4,0),normalScale:new THREE.Vector2(1.5,1.5)}),L)}}
  ul(n,x,y,srgb=1){const t=tx(n,srgb).clone();t.repeat.set(x,y);t.needsUpdate=true;return t}
  kayu(c1,c2,n=6){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');const a=new Col(c1),b=new Col(c2),q=new Col;for(let i=0;i<n;i++){const y=i*512/n,h=512/n;q.copy(a).lerp(b,Math.random());x.fillStyle='#'+q.getHexString();x.fillRect(0,y,512,h);for(let j=0;j<46;j++){x.strokeStyle=`rgba(${Math.random()<.6?'20,12,6':'255,240,215'},${Math.random()*.16})`;x.lineWidth=.6+Math.random()*2;const Y=y+Math.random()*h;x.beginPath();x.moveTo(0,Y);x.bezierCurveTo(170,Y+Math.random()*7-3,340,Y+Math.random()*7-3,512,Y);x.stroke()}x.fillStyle='rgba(12,7,3,.75)';x.fillRect(0,y,512,3)}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
  // jejak kaki di pasir
  jejakBaru(){const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.filter='blur(3px)';x.fillStyle='#000';x.beginPath();x.ellipse(32,40,19,31,0,0,7);x.fill();x.beginPath();x.ellipse(33,98,14,20,0,0,7);x.fill();
    const g=new THREE.PlaneGeometry(.15,.32);g.rotateX(-Math.PI/2);const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),color:'#4a3620',transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),90);m.frustumCulled=false;m.count=0;m.renderOrder=1;this.isi.add(m);this.jejak=m;this.ji=0}
  tapak(x,z,yaw){const m=this.jejak,h=this.H(x,z);if(!m||h<.02)return;const o=new THREE.Object3D,e=.12;o.position.set(x,h+.012,z);const n=new V3(this.H(x-e,z)-this.H(x+e,z),2*e,this.H(x,z-e)-this.H(x,z+e)).normalize();o.quaternion.setFromUnitVectors(new V3(0,1,0),n).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),yaw+Math.PI));o.updateMatrix();m.setMatrixAt(this.ji++%90,o.matrix);m.count=Math.min(90,this.ji);m.instanceMatrix.needsUpdate=true}
  hias(){const k=this.kayu('#8a7a62','#6b5c48',3);
    // perahu jukung di pasir
    const G=new THREE.Group(),h=this.lambung(4.6,.52,.62,'#2f7f86','#f3efe3','#c9462c');G.add(h);G.position.set(9,this.H(9,this.garis(9)+5)+.12,this.garis(9)+5);G.rotation.set(0,.5,.13);this.isi.add(G);this.batang.push([9,this.garis(9)+5,1.2])}
  lambung(L,W,D,c1,c2,c3){const n=40,m=48,P=[],K=[],I=[],q=new Col,A=new Col(c1),B=new Col(c2),Cc=new Col(c3);for(let i=0;i<=n;i++){const t=i/n,x=(t-.5)*L,b=Math.pow(Math.max(0,1-Math.pow(Math.max(0,(t-.45)/.55),2.3)),.8)*(t<.45?.86+.14*Math.sin(t/.45*1.57):1),k=.16*Math.pow(Math.max(0,(t-.55)/.45),2)*L*.32;
      for(let j=0;j<=m;j++){const a=(j/m*2-1),s=Math.abs(a),y=-D+Math.pow(s,2.1)*(D*1.0)+k*(.25+.75*s),z=Math.sign(a)*Math.pow(s,.62)*W*b*(.8+.2*s);P.push(x,y,z);q.copy(s>.9?Cc:s>.45?A:B);if(s<.45)q.set('#7a2a1e');else if(s>.8&&s<=.9)q.copy(B);K.push(q.r,q.g,q.b)}}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;I.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)}const k=P.length/3;P.push(-L/2,-D*.3,0);K.push(A.r,A.g,A.b);for(let j=0;j<m;j++)I.push(k,j+1,j);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();const x=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,side:2}));x.castShadow=x.receiveShadow=true;return x}
  buatKapal(){const G=this.kapal=new THREE.Group();this.isi.add(G);const A=(g,m,x,y,z,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;G.add(q);return q},B=(x,y,z)=>new THREE.BoxGeometry(x,y,z),Y=(r,h,n=10)=>new THREE.CylinderGeometry(r,r,h,n);
    // sumbu panjang kapal = x (haluan +x), pemancing menghadap -z
    const h=this.lambung(12,2.05,1.35,'#1f5d74','#f4f1e8','#d8542f');h.position.y=1.05;G.add(h);
    const kd=this.ul('dek.jpg',.42,.42),kn=this.ul('dek_n.jpg',.42,.42,0);const s=new THREE.Shape();s.moveTo(-5.85,0);const w=t=>2.0*.985*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(t-.45)/.55),2.3)),.8)*(t<.45?.86+.14*Math.sin(t/.45*1.57):1);
    for(let i=0;i<=30;i++)s.lineTo((i/30-.5)*11.7,w(i/30));for(let i=30;i>=0;i--)s.lineTo((i/30-.5)*11.7,-w(i/30));const d=new THREE.ShapeGeometry(s);d.rotateX(-Math.PI/2);A(d,this.std('#fff4e6',.5,{map:kd,normalMap:kn}),0,.62,0);
    const put=this.std('#f1efe7',.42),tr=this.std('#d8542f',.45),bs=this.std('#cfd6da',.22,{metalness:.9}),kc=new THREE.MeshPhysicalMaterial({color:'#0d2730',roughness:.05,metalness:.6}),hj=this.std('#1f5d74',.4);
    A(B(2.5,1.0,2.1),put,1.9,1.12,0);A(B(2.44,.72,2.04),kc,1.9,1.95,0);for(const x of[.7,1.52,2.34,3.1])for(const z of[1.03,-1.03])A(B(.09,.76,.06),put,x,1.95,z);for(const z of[-.45,.45])for(const x of[.67,3.12])A(B(.06,.76,.09),put,x,1.95,z);
    A(B(3.1,.11,2.5),put,1.75,2.38,0);A(B(3.14,.05,2.54),tr,1.75,2.33,0);A(B(2.52,.1,2.12),tr,1.9,.72,0);
    A(Y(.03,1.9),bs,1.5,3.3,0);A(B(.05,.05,1.1),bs,1.5,3.75,0);A(new THREE.CylinderGeometry(.24,.24,.12,24),put,2.4,2.5,0);A(B(1,.09,.12),put,2.4,2.62,0);
    const lm=this.bola=new THREE.MeshStandardMaterial({color:'#fff0cc',emissive:'#ffbe6a',emissiveIntensity:.3});for(const z of[-.5,.5])A(new THREE.SphereGeometry(.085,16,12),lm,1.5,3.66,z);A(new THREE.SphereGeometry(.07,12,10),lm,.55,2.24,-.6);
    // pagar
    const rl=(y,z0)=>{for(const q of[1,-1]){const p=[];for(let i=0;i<=26;i++){const t=.02+i/26*.95;p.push(new V3((t-.5)*11.7,y+.55*Math.pow(Math.max(0,(t-.6)/.4),2),q*Math.max(.02,w(t)*.96)))}A(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),60,.021,7),bs,0,0,0)}};rl(1.62);rl(1.36);
    for(let i=0;i<=11;i++)for(const q of[1,-1]){const t=.02+i/11*.93,y=.55*Math.pow(Math.max(0,(t-.6)/.4),2);A(Y(.018,.62+y),bs,(t-.5)*11.7,1.32+y/2,q*w(t)*.96)}
    // perlengkapan
    A(B(.85,.5,.55),this.std('#f5f6f4',.5),-4.6,.88,1.1);A(B(.88,.1,.58),this.std('#2a8fb0',.45),-4.6,1.17,1.1);const bn=new THREE.TorusGeometry(.27,.075,12,28);A(bn,tr,.64,1.35,.5,0,Math.PI/2);A(B(.5,.34,.36),this.std('#c9462c',.5),.2,.8,1.35);
    const ol=new THREE.TorusGeometry(.26,.03,8,26);for(let i=0;i<4;i++)A(ol,this.std('#c9b27a',.95),-1.2,.65+i*.045,1.45,Math.PI/2,0,i);for(let i=0;i<4;i++){const e=new THREE.CylinderGeometry(.13,.13,.34,14);A(e,this.std(i%2?'#e8e4d8':'#e06a34',.6),-3.4+i*2.1,.75,2.06,0,0,0)}
    A(B(.5,.95,.42),this.std('#1b1f22',.35),-6.15,.95,0);A(B(.44,.2,.46),this.std('#d9dee0',.3),-6.15,1.5,0);
    this.dekY=.63;this.boleh=(x,z)=>{const t=x/11.7+.5;if(t<.045||t>.9)return false;if(Math.abs(z)>w(t)*.96-.34)return false;return!(x>.35&&x<3.45&&Math.abs(z)<1.32)}}
  dermaga(){const k=this.ul('papan.jpg',1,1),kn=this.ul('papan_n.jpg',1,1,0),R=this.R,M=this.std('#ffe8d2',.82,{map:k,normalMap:kn}),L=[],T=this.std('#8d7a66',.95,{map:this.ul('papan.jpg',.6,.6)});
    // satu bilah tekstur jatuh tepat pada satu papan
    M.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      {vec3 wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vec2 q=vec2(wp.x*.33+floor(wp.z/.225)*.37,wp.z/.225/13.);vMapUv=q;vNormalMapUv=q;}`)};const y=.78;
    const g=new THREE.BoxGeometry(2.7,.055,.21),g2=new THREE.BoxGeometry(7.6,.055,.21);const A=[],Bb=[];for(let z=15;z>-9;z-=.225)A.push([(R()-.5)*.05,y+(R()-.5)*.012,z,1,(R()-.5)*.012]);for(let z=-9;z>-14;z-=.225)Bb.push([(R()-.5)*.06,y+(R()-.5)*.012,z,1,(R()-.5)*.006]);
    this.inst(g,M,A);this.inst(g2,M,Bb);const P=[];for(let z=13;z>-9;z-=2.7)for(const x of[-1.25,1.25])P.push([x,-1.6,z,1,0]);for(const z of[-9.2,-13.8])for(const x of[-3.6,-1.2,1.2,3.6])P.push([x,-1.6,z,1,0]);const c=new THREE.CylinderGeometry(.115,.13,6,12);this.inst(c,T,P);
    for(const x of[-1.1,1.1]){const q=this.add(new THREE.BoxGeometry(.12,.18,24),T);q.position.set(x,y-.12,3)}for(const z of[-9.3,-11.5,-13.7]){const q=this.add(new THREE.BoxGeometry(7.5,.18,.12),T);q.position.set(0,y-.12,z)}
    const tl=this.add(new THREE.CylinderGeometry(.05,.06,2.6,10),this.std('#2a2e30',.5));tl.position.set(-3.55,2.05,-9.3);const lg=this.add(new THREE.BoxGeometry(.22,.3,.22),this.bola=new THREE.MeshStandardMaterial({color:'#ffe9bd',emissive:'#ffb45a',emissiveIntensity:.3}));lg.position.set(-3.55,3.45,-9.3);const at=this.add(new THREE.ConeGeometry(.24,.17,4),this.std('#2a2e30',.5));at.position.set(-3.55,3.68,-9.3);at.rotation.y=.785;
    const pt=this.add(new THREE.BoxGeometry(.72,.42,.46),this.std('#2f6a72',.55));pt.position.set(2.9,1.02,-9.75);const pu=this.add(new THREE.BoxGeometry(.74,.08,.48),this.std('#e9e6da',.5));pu.position.set(2.9,1.27,-9.75);
    const em=this.add(new THREE.CylinderGeometry(.17,.13,.33,18,1,true),this.std('#c9502f',.5,{side:2}));em.position.set(2.2,.97,-9.7);
    // perahu dayung
    const h=this.lambung(3.9,.66,.5,'#8c3b26','#e9e1cc','#5a4029');h.position.set(-3.1,.18,-4.6);h.rotation.y=1.5;this.isi.add(h);this.perahu=h;this.dekY=y+.03}
  // tinggi pijakan; null = tidak bisa
  pijak(x,z){const m=this.sp.mode;if(m=='kapal')return this.boleh(x,z)?this.dekY:null;
    if(m=='dermaga'){if((Math.abs(x)<1.15&&z<14&&z>-9.2)||(Math.abs(x)<3.55&&z<=-9.1&&z>-13.7)){if(Math.hypot(x-2.7,z+9.7)<.72)return null;return Math.max(this.dekY,this.H(x,z))}}
    const h=this.H(x,z);if(h<(m=='pantai'?-.55:-.25)||Math.abs(x)>52||z-this.garis(x)>38)return null;for(const b of this.batang)if(Math.hypot(b[0]-x,b[1]-z)<b[2]+.22)return null;return h}
  mulai(){return{pantai:[0,this.garis(0)+.9],kapal:[-2.6,-1.25],dermaga:[.6,-12.6],sungai:[0,this.garis(0)+.5]}[this.sp.mode]}
  langkah(dt,fok){this.t+=dt;const u=this.u;u.uT.value=this.t;if(this.sisa>0){this.sisa-=dt;this.geser(1-Math.exp(-dt*1.6));this._e=(this._e||0)+dt;if(this._e>1.1||this.sisa<=0){this._e=0;this.env()}}
    if(this.w.hujan>.6){this.kt=(this.kt??4)-dt;if(this.kt<0){this.kt=5+Math.random()*9;this.kl=1;this.guruh?.()}}this.kl=Math.max(0,(this.kl||0)-dt*3.2);u.uKilat.value=this.kl*(.5+.5*Math.sin(this.t*70));this.hemi.intensity=this.w.ih*.75+u.uKilat.value*1.6;
    this.rain.visible=this.w.hujan>.02;this.rain.material.uniforms.uC.value.copy(fok);
    u.uRim&&u.uRim.value.copy(this.w.hor).multiplyScalar(.5).lerp(u.uSunC.value,.2);this.sun.target.position.copy(fok);this.sun.position.copy(fok).addScaledVector(u.uSun.value,60);
    for(const b of this.bur){const d=b.userData,a=this.t*d.s+d.p;b.position.set(Math.cos(a)*d.r+6,d.y+Math.sin(a*2.3),Math.sin(a)*d.r-26);b.rotation.set(0,-a,.3,'YXZ');const p=b.geometry.attributes.position,f=Math.sin(this.t*5+d.p*3)*(.5+.5*Math.sin(this.t*.6+d.p));for(const i of[2,3,8,10])p.setY(i,.05+f*.18);for(const i of[5,11])p.setY(i,f*.5);p.needsUpdate=true;b.visible=this.w.hujan<.5&&this.w.mlm<.5}
    if(this.kapal){const k=this.kapal,h=(x,z)=>this.tinggi(x,z),a=h(4.5,0),b=h(-4.5,0),c=h(0,1.6),d=h(0,-1.6),q=1-Math.exp(-dt*2.6);k.position.y+=((a+b+c+d)/4-k.position.y)*q;k.rotation.z+=(Math.atan2(a-b,9)*.9-k.rotation.z)*q;k.rotation.x+=(Math.atan2(d-c,3.2)*.4+Math.sin(this.t*.7)*.012*this.u.uAmp.value-k.rotation.x)*q;}
    if(this.perahu)this.perahu.rotation.x=Math.sin(this.t*.9)*.03;
    const L=this.sp.mode=='kapal'?[.5,2.6,-.9]:[-3.4,3.3,-9.4];this.lampu.position.set(...L);if(this.sp.mode=='pantai'||this.sp.mode=='sungai')this.lampu.position.set(3,2.2,this.garis(3)+4);}
}
