// Karakter: tubuh yang bisa dibentuk, pakaian, rambut, topi, dan pose.
import * as THREE from 'three';
import {GERAK} from '../data/gerak.js';
import {rancang} from './tangan.js';
import {meta,b64} from '../data/manusia.js';
const S=1/3000, B=meta.bones, bi=n=>B.indexOf(n), V3=THREE.Vector3, Q=THREE.Quaternion;
const buka=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const urai=(p,raw)=>({n:p.n,idx:new Uint16Array(raw,...p.idx),pos:new Int16Array(raw,...p.pos),mor:p.mor.map(m=>new Int16Array(raw,...m)),si:new Uint8Array(raw,...p.si),sw:new Uint8Array(raw,...p.sw),
  ei:p.ei&&new Uint16Array(raw,...p.ei),eks:p.eks&&p.eks.map(m=>new Int16Array(raw,...m)),las:p.las&&new Uint16Array(raw,...p.las),uv:p.uv&&new Int16Array(raw,...p.uv),asal:p.asal&&new Uint16Array(raw,...p.asal),tutup:p.tutup&&new Set(new Uint16Array(raw,...p.tutup))});
const part={};{const raw=buka(b64);for(const k in meta.parts)part[k]=urai(meta.parts[k],raw)}
// aset tambahan (rambut, baju, sepatu) diambil saat dipakai saja
const ASET={},antre={};
const ambil=id=>ASET[id]?Promise.resolve():antre[id]??=import(`../data/baju/${id}.js`).then(m=>{ASET[id]=urai(m.meta,buka(m.b64));ASET[id].g=new Float32Array(ASET[id].n*2)});
const TX={},pem=new THREE.TextureLoader();
const tx=(n,srgb=1,ul=0)=>{if(TX[n])return TX[n];const t=TX[n]=pem.load('tex/'+n);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(ul)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
// normal rata di sambungan uv
function normalLas(g,p){g.computeVertexNormals();if(!p.las)return;const N=g.attributes.normal.array,m=new Float32Array(p.n*3);for(let i=0;i<p.n;i++){const j=p.las[i]*3;for(let c=0;c<3;c++)m[j+c]+=N[i*3+c]}
  for(let i=0;i<p.n;i++){const j=p.las[i]*3,l=Math.hypot(m[j],m[j+1],m[j+2])||1;for(let c=0;c<3;c++)N[i*3+c]=m[j+c]/l}g.attributes.normal.needsUpdate=true}
export const EKS=meta.eks;
const J0=meta.joints[0], jr=(n)=>{const i=typeof n=='number'?n:bi(n);return new V3(J0[i*3],J0[i*3+1],J0[i*3+2])};
// koordinat pakaian: x = sepanjang lengan (0 bahu, 1 pergelangan), y = sepanjang kaki (0 pinggul, 1 mata kaki)
function koordinat(p){
  const g=new Float32Array(p.n*2), A=['upperarm01','lowerarm01','wrist'], L=['upperleg01','lowerleg01','foot'];
  const along=(q,js,s)=>{const a=jr(js[0]+s),b=jr(js[1]+s),c=jr(js[2]+s),l1=a.distanceTo(b),l2=b.distanceTo(c);
    const d1=b.clone().sub(a).normalize().dot(q.clone().sub(a)),d2=c.clone().sub(b).normalize().dot(q.clone().sub(b));
    return (d2>0?l1+d2:Math.min(d1,l1))/(l1+l2)};
  const arm=new Set,leg=new Set;['.L','.R'].forEach(s=>{['upperarm01','lowerarm01','wrist'].forEach(b=>arm.add(bi(b+s)));B.forEach((b,i)=>{if(/^(finger|lowerarm02)/.test(b)&&b.endsWith(s))arm.add(i)});['upperleg01','lowerleg01','foot','toe1-1'].forEach(b=>leg.add(bi(b+s)))});
  const q=new V3;
  for(let i=0;i<p.n;i++){q.set(p.pos[i*3]*S,p.pos[i*3+1]*S,p.pos[i*3+2]*S);let wa=0;
    for(let j=0;j<4;j++)if(arm.has(p.si[i*4+j]))wa+=p.sw[i*4+j]/255;
    const s=q.x>0?'.L':'.R';g[i*2]=wa>.35?along(q,A,s):-1;g[i*2+1]=q.y<1.6&&wa<.35?along(q,L,s):-1;}
  return g;}
for(const k in part)part[k].g=koordinat(part[k]);
export const RAMBUT={pendek:1,belah:1,rapi:1,afro:1,bob:1,panjang:1,kuncir:1,kepang:1},POTONG={kaos:1,panjang:1,overall:1,kimono:1};

// lipatan kain: guratan miring saat badan berputar, cincin di lutut dan siku, jatuhan di keliman
const LIPAT=`float gurat(vec2 p){vec2 q=p*9.;float n=sin(q.x*1.3+1.9*sin(q.y*1.1+.7))+sin(q.y*1.7+1.6*sin(q.x*.9+2.)),m=sin(q.x*2.1-q.y*1.3+1.4*sin(q.y*1.9))+sin(q.y*.8+q.x*.6+3.),f=.5+.5*sin((p.x+p.y)*50.+n*1.7);return f*f*smoothstep(-.9,.9,m);}
float lipat(vec3 r,vec2 g){float h=0.;vec2 w=.13*vec2(sin(r.y*.9+r.z*1.3+sin(r.x*1.7)),sin(r.x*1.2-r.y*.7+sin(r.z*1.9)));
 if(g.y>-.5&&r.y<1.3){float s=r.x>0.?uTk.x:uTk.y,ky=exp(-pow((r.y+3.55)*.62,2.)),dp=smoothstep(.5,-.7,r.z);
   h+=gurat(vec2(r.x*.05+w.x*.1,r.y*.2+w.y*.25+r.z*.1))*ky*(.35+1.5*s*dp+.6*s);
   h+=gurat(vec2(r.x*.05+.4,r.y*.24+w.y*.3))*smoothstep(-6.1,-7.3,r.y)*1.3;
   h+=gurat(vec2(abs(r.x)*.1+r.y*.13,r.y*.05-abs(r.x)*.09+w.x*.2))*smoothstep(-2.4,.2,r.y)*(.55+.9*s);
   h+=gurat(vec2(r.x*.13+r.z*.09,r.y*.035)+w*.2)*.35;}
 else if(g.x>.02){h+=gurat(vec2(g.x*.55+w.x*.2,r.y*.06+r.z*.05))*(.5+uTk.w)*smoothstep(.02,.16,g.x);}
 else{float t=uRn.z,u=abs(t);h+=gurat(vec2(r.x*.045-r.y*.07*sign(t+.001),r.y*.12+r.x*.1*sign(t+.001))+w*.25+r.z*.03)*(.25+2.2*u);
   h+=gurat(vec2(r.x*.12+r.z*.1,r.y*.03)+w*.3)*smoothstep(4.2,1.6,r.y)*(.55+.8*uRn.y);
   h+=gurat(vec2((abs(r.x)-1.6)*.1+r.y*.12,(r.y-5.)*.06+w.x*.2))*smoothstep(.9,1.7,abs(r.x))*smoothstep(3.,4.4,r.y);}
 return h;}`;
const BUMP=`vec3 benjol(vec3 n,float h){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);float x=dFdx(h),y=dFdy(h);vec3 r=cross(b,n),s=cross(n,a);float d=dot(a,r);return normalize(abs(d)*n-sign(d)*(x*r+y*s));}`;
export const bahan=(par,uni,fragHead,colorCode,normCode='',roughCode='')=>{
  const{kulit:_k,kain,...pr}=par;const m=new THREE.MeshStandardMaterial(pr);m.userData.u=uni;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aRest;attribute vec2 aG;attribute float aT;varying float vT;varying vec3 vR;varying vec2 vG;'+(kain?'\nuniform vec3 uAy;uniform vec4 uRn;':'')).replace('#include <skinning_vertex>','#include <skinning_vertex>'+(kain?`
{float hm=${kain};vec3 on=normalize(objectNormal);float q=atan(aRest.x,aRest.z-.2);float rp=sin(aRest.y*2.1+q*4.-uRn.x*11.)*.05+sin(aRest.y*3.7-q*3.-uRn.x*17.)*.025;transformed+=(on*(max(0.,dot(on,uAy))*.9+rp*uRn.y)+uAy*vec3(.35,.3,.35))*hm;}`:'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvR=aRest;vG=aG;vT=aT;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;varying vec2 vG;varying float vT;uniform sampler2D uN,uKn;uniform vec3 uRim;uniform float uFP;\n'+(kain?'uniform vec4 uRn,uTk;\n'+LIPAT:'')+fragHead)
      .replace('#include <normal_pars_fragment>','#include <normal_pars_fragment>\n'+BUMP)
      .replace('#include <color_fragment>','#include <color_fragment>\n'+colorCode+(kain?'\nfloat hL=lipat(vR,vG);diffuseColor.rgb*=.72+.36*smoothstep(0.,.7,hL);':'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normCode+(kain?'\nnormal=benjol(normal,hL*.023);':''))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+roughCode)
      .replace('#include <opaque_fragment>',`{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);float fr=pow(1.-nv,3.2);outgoingLight+=uRim*fr*(diffuseColor.rgb*${par.kulit?'vec3(1.1,.55,.4)*.9':'.75'}+.012);${par.kulit?`
      outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*vec3(.55,.13,.05)*(uRim*.7+.03);
      #if NUM_DIR_LIGHTS>0
      {vec3 Lm=directionalLights[0].direction,Lc=directionalLights[0].color;float nl=dot(normal,Lm),tm=smoothstep(-.42,.02,nl)*smoothstep(.5,.05,nl);outgoingLight+=diffuseColor.rgb*Lc*vec3(.03,.0055,.002)*tm;
       float tp=smoothstep(.93,1.08,abs(vR.x))*step(7.3,vR.y)*step(vR.y,8.7)+.35*smoothstep(1.55,1.75,vR.z)*step(7.4,vR.y);outgoingLight+=diffuseColor.rgb*Lc*vec3(.085,.014,.006)*tp*pow(max(0.,dot(-Lm,normalize(vViewPosition))*.5+.5),2.);}
      #endif
      `:''}}\n#include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>(par.kulit?'k':'')+(kain||'')+(par.map?'m':'')+(par.normalMap?'n':'')+fragHead.length+'|'+colorCode+normCode;return m;};

export const awal={wanita:0,berat:0,otot:.35,tinggi:.5,wajah:[.2,.1,0],kulit:'#b9805a',mata:'#4a2f1c',rambut:'pendek',wRambut:'#1c1411',jenggot:.0,potongan:'kaos',alas:'kulit',
  baju:'polos',wBaju:'#d8dcd6',wBaju2:'#2d5f73',lengan:.42,rompi:true,wRompi:'#6b6a45',celana:.52,wCelana:'#3d4a52',sepatu:.2,wSepatu:'#2b2a28',topi:'rimba',wTopi:'#8a7f57',kacamata:'tidak'};

const NK=22,sampel=(D,f,o)=>{const x=((f%1)+1)%1*48,i=x|0,u=x-i,a=i*NK,b=((i+1)%48)*NK;for(let k=0;k<NK;k++)o[k]=D[a+k]+(D[b+k]-D[a+k])*u;return o},_a=new Float32Array(NK),_b=new Float32Array(NK);
const siklus=(f,l,o)=>{sampel(GERAK.jalan.d,f,_a);if(l<.001){o.set(_a);return o}sampel(GERAK.lari.d,f,_b);for(let k=0;k<NK;k++)o[k]=_a[k]+(_b[k]-_a[k])*l;return o};
const _q=new Q(),_id=new Q();
export class Orang{
  constructor(noise,rim){
    this.g=new THREE.Group();this.in=new THREE.Group();this.g.add(this.in);this.o=structuredClone(awal);
    this.b=B.map(n=>{const b=new THREE.Bone();b.name=n;return b});
    B.forEach((n,i)=>{const p=meta.parent[i];(p<0?this.in:this.b[p]).add(this.b[i])});
    const uN={value:noise};
    const c=v=>({value:new THREE.Color(v)}),f=v=>({value:v});
    const u=this.u={uN,kulit:c('#b9805a'),alis:c('#1c1411'),jgt:f(0),lengan:f(.4),celana:f(.5),sepatu:f(.2),cepak:f(0),rompi:f(1),
      wB:c('#fff'),wB2:c('#000'),pola:f(0),wR:c('#666'),wC:c('#333'),wS:c('#222'),wH:c('#111'),ht:f(9.5),hb:f(0),mata:c('#432'),lirik:{value:new THREE.Vector2},uRim:rim||c('#445'),uFP:f(0),uKw:{value:tx('kulit_w.jpg')},uW:f(0),uKn:{value:tx('katun_n.jpg',0,1)},uAy:{value:new V3},uRn:{value:new THREE.Vector4},uTk:{value:new THREE.Vector4}};
    const T=`float nz(vec2 p){return texture2D(uN,p).r;}`;
    this.mat={
      badan:bahan({roughness:.55,kulit:1,map:tx('kulit_p.jpg')},u,T+`uniform sampler2D uKw;uniform float uW;uniform vec3 kulit,alis;uniform float jgt,lengan,celana,sepatu,cepak;
        float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}`,
      `if((uFP>.5&&vR.y>6.45)||vT>.99)discard;if(vG.x>-.5?vG.x<lengan-.05&&vG.x<.98:(vR.y<5.75&&vR.y>.6&&lengan>-1.))discard;
       if(vG.y>-.5&&vG.y<celana-.05)discard; if(vR.y<-8.25+sepatu*10.-.25)discard;
       float ax=abs(vR.x);vec3 pr=texture2D(map,vMapUv).rgb/vec3(.668,.436,.307),wn=texture2D(uKw,vMapUv).rgb/vec3(.692,.441,.301),dt=mix(pr,wn,smoothstep(.35,.65,uW));
       float gel=1.-dot(kulit,vec3(.3,.6,.1));dt=mix(dt,pow(max(dt,0.),vec3(1.25)),gel*.5);vec3 k=min(kulit*dt,vec3(1.))*.86;float lk=dot(dt,vec3(.4,.5,.1));
       if(vR.y>6.6&&vR.z>.2){float j=smoothstep(7.62,7.2,vR.y+(.62-ax)*.55*step(ax,.62))*smoothstep(6.72,6.95,vR.y);
         j=max(j,smoothstep(.09,.02,abs(vR.y-7.49))*smoothstep(.36,.26,ax)*step(1.2,vR.z));
         j*=1.-smoothstep(.1,.05,abs(vR.y-7.29))*smoothstep(.3,.2,ax)*step(1.,vR.z);
         k=mix(k,alis,clamp(j*jgt*(.55+.9*texture2D(uN,vR.xy*3.1).b),0.,.95));}
       k*=1.-.38*smoothstep(6.35,6.75,vR.y)*smoothstep(7.05,6.8,vR.y)*smoothstep(1.35,.7,vR.z);
       if(vG.x>.985){float bk=texture2D(uN,vR.xz*.7).b;k*=.9+.2*bk;}
       float sc=smoothstep(-.06,.06,vR.y-(8.85-smoothstep(1.35,.5,vR.z)*.75-smoothstep(.3,-.3,vR.z)*.55));
       k=mix(k,alis,sc*cepak*(.6+.5*texture2D(uN,vR.xz*2.7).b));
       if(vR.y>6.7&&vR.z>.4){float pp=exp(-(pow(ax-.52,2.)*7.+pow(vR.y-7.72,2.)*9.)),hd=exp(-(ax*ax*26.+pow(vR.y-7.72,2.)*14.))*smoothstep(1.3,1.65,vR.z);k*=mix(vec3(1.),vec3(1.05,.95,.93),clamp(pp*.8+hd,0.,1.));
         k*=1.-.22*exp(-(pow(ax-.3,2.)*22.+pow(vR.y-7.9,2.)*90.));float bt=texture2D(uN,vMapUv*7.).g;k*=.955+.09*bt;k*=1.-.16*smoothstep(.72,.78,texture2D(uN,vMapUv*13.+.3).r);}
       diffuseColor.rgb=k;`,`{float jr=smoothstep(26.,6.,length(vViewPosition)*10.);if(jr>0.){float po=texture2D(uN,vMapUv*46.).r+.6*texture2D(uN,vMapUv*83.+.4).g;normal=benjol(normal,po*.0002*jr);}}
        normal=benjol(normal,texture2D(uN,vR.xy*.9+vR.z*.5,1.).g*.0003+dot(texture2D(map,vMapUv).rgb,vec3(.0006)));`,`{float ax=abs(vR.x),mk=step(6.7,vR.y)*step(.3,vR.z);roughnessFactor=.5+.18*texture2D(uN,vMapUv*31.).g;roughnessFactor-=mk*.15*max(exp(-ax*ax*9.)*smoothstep(7.4,7.6,vR.y),exp(-(pow(ax-.5,2.)*16.+pow(vR.y-7.85,2.)*30.)));
        roughnessFactor-=mk*.2*exp(-(ax*ax*9.+pow(vR.y-7.3,2.)*130.));if(vG.x>.985)roughnessFactor+=.08;}`),
      baju:bahan({roughness:.92,side:2,kain:'(aG.x<-.5?smoothstep(3.9,1.2,aRest.y):smoothstep(.08,.3,aG.x)*.55)'},u,T+`uniform vec3 wB,wB2;uniform float lengan,pola;`,
      `if(vG.x>-.5?vG.x>lengan:(vR.y<.9||vR.y>6.32-.42*smoothstep(.0,1.3,vR.z)*smoothstep(1.,.1,abs(vR.x))))discard;
       vec3 k=wB;vec2 q=vR.xy;
       if(pola>.5&&pola<1.5){vec2 w=abs(fract(q*1.15)-.5);float a=step(.27,w.x),b=step(.27,w.y);k=mix(wB,wB2,(a+b)*.5);k=mix(k,vec3(.9),.35*(step(w.x,.03)+step(w.y,.03)));}
       else if(pola>1.5&&pola<2.5)k=mix(wB,wB2,step(.55,fract(q.y*1.05)));
       else if(pola>2.5&&pola<3.5){float a=texture2D(uN,q*.045+vR.z*.02,2.).r,b=texture2D(uN,q*.06+.37+vR.z*.03,2.).r;k=mix(wB,wB2,smoothstep(.5,.53,a));k=mix(k,wB*.42,smoothstep(.58,.61,b));}
       else if(pola>3.5){float a=smoothstep(3.6,5.4,q.y+nz(q*.1)*1.2);k=mix(wB,wB2,a);}
       k*=1.-.45*smoothstep(1.25,1.8,abs(vR.x))*smoothstep(3.6,4.5,vR.y)*smoothstep(5.2,4.7,vR.y)*step(vG.x,.25);k*=1.-.3*smoothstep(1.25,.9,vR.y)*step(vG.x,-.5);k*=.86+.2*texture2D(uN,vR.xy*3.).b;if(!gl_FrontFacing)k*=.45;diffuseColor.rgb=k;`,
      `normal=benjol(normal,(texture2D(uN,vR.xy*vec2(.1,.05)+vR.z*.04,3.5).r*.03+texture2D(uKn,vR.xy*1.3+vR.z*.6).g*.0035+texture2D(uN,vR.xy*vec2(.07,.13)+vR.z*.05,3.5).g*.012));`),
      rompi:bahan({roughness:.88,side:2,kain:'(smoothstep(4.6,1.3,aRest.y)*(1.15+.7*smoothstep(1.1,.2,abs(aRest.x))*step(.2,aRest.z)))'},u,T+`uniform vec3 wR;`,
      `float ax=abs(vR.x);if(vR.y<1.35||vR.y>6.1||(vR.y>4.1&&ax>1.74-.17*(vR.y-4.1))||(vR.z>.2&&ax<.12+.75*smoothstep(3.9,6.2,vR.y)))discard;
       vec3 k=wR;float s=0.;
       if(vR.z>.2){vec2 p=vec2(ax-1.08,vR.y-4.35),p2=vec2(ax-1.05,vR.y-2.35);
         vec2 d=abs(p)-vec2(.42,.42),e=abs(p2)-vec2(.55,.62);float a=max(d.x,d.y),b=max(e.x,e.y);
         s=smoothstep(.03,.0,abs(a))+smoothstep(.03,.0,abs(b))+step(a,0.)*smoothstep(.03,.0,abs(p.y-.18))+step(b,0.)*smoothstep(.03,.0,abs(p2.y-.3));
         k*=1.+.13*(step(a,0.)+step(b,0.));}
       k=mix(k,k*.45,clamp(s,0.,1.));k*=.85+.25*texture2D(uN,vR.xy*2.6).b;if(!gl_FrontFacing)k*=.4;diffuseColor.rgb=k;`,
      `normal=benjol(normal,texture2D(uN,vR.xy*.08+vR.z*.05,3.5).r*.02+texture2D(uKn,vR.xy*1.3+vR.z*.6).g*.0035);`),
      celana:bahan({roughness:.9,side:2,kain:'(smoothstep(.3,.95,aG.y)*.5)'},u,T+`uniform vec3 wC;uniform float celana;`,
      `if(vR.y>1.4||vG.y>celana||vG.x>-.5)discard;vec3 k=wC;float j=abs(vR.z-.25);
       k*=1.-.4*smoothstep(.035,.0,j)*step(1.2,abs(vR.x));k*=1.-.35*step(1.15,vR.y);
       k*=1.-.4*smoothstep(.9,.2,abs(vR.x))*smoothstep(-2.6,-.4,vR.y);k*=.84+.28*texture2D(uN,vR.xy*2.8).b;if(!gl_FrontFacing)k*=.4;diffuseColor.rgb=k;`,
      `normal=benjol(normal,texture2D(uN,vR.xy*vec2(.1,.05)+vR.z*.05,3.5).r*.034+texture2D(uKn,vR.xy*1.3+vR.z*.6).g*.0035);`),
      sepatu:bahan({roughness:.6},u,T+`uniform vec3 wS;uniform float sepatu;`,
      `if(vR.y>-8.25+sepatu*10.)discard;vec3 k=wS;k=mix(k,vec3(.78,.76,.7),step(vR.y,-7.98));
       float t=step(-7.55,vR.y)*step(vR.y,-6.9)*step(.4,vR.z);k=mix(k,vec3(.8),t*step(.62,fract(vR.y*7.))*step(sepatu,.3));
       k*=.88+.2*texture2D(uN,vR.xz*2.).b;diffuseColor.rgb=k;`),
      rambut:bahan({roughness:.52,side:2,map:tx('r_pendek.webp'),alphaTest:.38,alphaToCoverage:true},u,T+`uniform vec3 wH;uniform float ht;`,
      `if(vR.y>ht)discard;{float g=dot(diffuseColor.rgb,vec3(.34));diffuseColor.rgb=wH*(.16+1.05*g);if(!gl_FrontFacing)diffuseColor.rgb*=.6;}`,`normal=benjol(normal,dot(texture2D(map,vMapUv).rgb,vec3(.0025)));`),
      alis:bahan({roughness:.8,side:2,map:tx('alis.webp'),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2},u,T+`uniform vec3 alis;`,`diffuseColor.rgb=alis*.8;`),
      stel:bahan({roughness:.9,side:2,kain:'(aRest.y>.9?(aG.x<-.5?smoothstep(3.9,1.2,aRest.y):smoothstep(.08,.3,aG.x)*.55):smoothstep(.3,.95,aG.y)*.45)',map:tx('kaos.jpg'),normalMap:tx('kaos_n.jpg',0),normalScale:new THREE.Vector2(1.25,1.25)},u,T+`uniform vec3 wB,wC;`,
      `{float g=dot(diffuseColor.rgb,vec3(.333));bool at=vMapUv.y>.585;diffuseColor.rgb=at?wB*(g/.6):mix(wC*(g/.29),vec3(g),.12);diffuseColor.rgb*=.9+.18*texture2D(uKn,vMapUv*9.).r;if(!gl_FrontFacing)diffuseColor.rgb*=.4;}`),
      utuh:bahan({roughness:.88,side:2,kain:'(aRest.y>.9?.12:smoothstep(.2,.95,aG.y)*.6)',map:tx('overall.jpg'),normalMap:tx('overall_n.jpg',0)},u,T,`if(!gl_FrontFacing)diffuseColor.rgb*=.4;`),
      sutra:bahan({roughness:.6,side:2,kain:'(aG.x>-.5?smoothstep(.1,.8,aG.x)*1.4:smoothstep(1.8,-6.5,aRest.y)*2.1)',map:tx('kimono.jpg')},u,T+`uniform vec3 wB;`,`{float p=smoothstep(.1,.2,diffuseColor.b);diffuseColor.rgb=mix(vec3(.5,.42,.3),wB,p)*(.8+.35*texture2D(uKn,vR.xy*.7).r);if(!gl_FrontFacing)diffuseColor.rgb*=.4;}`),
      kulitS:bahan({roughness:.42,side:2,map:tx('sepatu.jpg'),normalMap:tx('sepatu_n.jpg',0)},u,T+`uniform vec3 wS;`,`diffuseColor.rgb=mix(diffuseColor.rgb*1.6,wS*(dot(diffuseColor.rgb,vec3(.33))/.018),.75);`),
      mata:bahan({roughness:.08},u,T+`uniform vec3 mata;uniform vec2 lirik;`,`float d=length(vec2(vR.x-sign(vR.x)*.3-lirik.x,vR.y-8.034-lirik.y));
       vec2 e=vec2(vR.x-sign(vR.x)*.3-lirik.x,vR.y-8.034-lirik.y);float sd=atan(e.y,e.x),sr=texture2D(uN,vec2(sd*.42,d*1.1),1.).r;
       vec3 k=mix(vec3(.56,.53,.51),vec3(.5,.36,.33),smoothstep(.09,.2,abs(e.x)));k=mix(k,vec3(.62,.3,.27),.4*smoothstep(.62,.7,texture2D(uN,vR.xy*vec2(.9,2.6)).g)*smoothstep(.08,.16,d));
       vec3 ir=mata*(.55+1.5*sr*smoothstep(.0,.055,d))*(1.+.9*smoothstep(.02,-.05,e.y));ir=mix(ir,mata*vec3(1.9,1.5,1.)+.02,smoothstep(.034,.026,d)*.5);
       k=mix(k,ir,smoothstep(.068,.06,d));k=mix(k,k*.22,smoothstep(.014,.0,abs(d-.063)));k=mix(k,vec3(.004),smoothstep(.029,.024,d));
       k*=.42+.58*smoothstep(8.145,8.04,vR.y);k+=vec3(.9)*smoothstep(.014,.007,length(e-vec2(.021,.026)))+vec3(.25)*smoothstep(.009,.004,length(e-vec2(-.02,-.024)));diffuseColor.rgb=k;`),
      gigi:bahan({roughness:.25},u,T,`diffuseColor.rgb=mix(vec3(.62,.58,.5),vec3(.5,.14,.13),step(abs(vR.x),.2)*step(vR.z,1.2));diffuseColor.rgb*=smoothstep(.6,1.4,vR.z)*.8+.2;`),
      bulu:bahan({roughness:.9,side:2,map:tx('bulu.webp'),transparent:true,depthWrite:false},u,T,`diffuseColor.rgb=vec3(.02);`)};
    this.m={};
    const pk={badan:'badan',baju:'kain',rompi:'kain',celana:'kain',sepatu:'kain',mata:'mata',gigi:'gigi'};
    for(const k in pk){const p=part[pk[k]];let idx=p.idx;const y=i=>p.pos[i*3+1]*S,sel=f=>{const o=[];for(let t=0;t<idx.length;t+=3)if(f(idx[t])&&f(idx[t+1])&&f(idx[t+2]))o.push(idx[t],idx[t+1],idx[t+2]);return new Uint16Array(o)};
      if(k=='baju')idx=sel(i=>y(i)>.2||p.g[i*2]>-.5);if(k=='rompi')idx=sel(i=>y(i)>1&&p.g[i*2]<.33);if(k=='celana')idx=sel(i=>y(i)<2.2&&p.g[i*2]<-.5);
      if(k=='sepatu')idx=sel(i=>y(i)<-3.6);this.jala(k,p,idx,this.mat[k])}
    this.s={};this.ph=0;this.mood='netral';this.mt=0;this.kd=2;
    this.topi=new THREE.Group();this.b[bi('head')].add(this.topi);
    this.pakai(this.o);
  }
  jala(k,p,idx,mat){const g=new THREE.BufferGeometry(),n=p.n;g.setIndex(new THREE.BufferAttribute(idx,1));g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
    const r=new Float32Array(n*3);for(let i=0;i<r.length;i++)r[i]=p.pos[i]*S;g.setAttribute('aRest',new THREE.BufferAttribute(r,3));g.setAttribute('aG',new THREE.BufferAttribute(p.g,2));
    if(p.uv){const u=new Float32Array(n*2);for(let i=0;i<u.length;i++)u[i]=p.uv[i]/32767;g.setAttribute('uv',new THREE.BufferAttribute(u,2))}if(k=='badan')g.setAttribute('aT',new THREE.BufferAttribute(new Float32Array(n),1));
    g.setAttribute('skinIndex',new THREE.BufferAttribute(p.si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(p.sw,4,true));
    const m=new THREE.SkinnedMesh(g,mat);m.castShadow=!['bulu','alis','gigi','mata'].includes(k);m.receiveShadow=true;m.frustumCulled=false;m.userData.p=p;this.in.add(m);this.m[k]=m;if(this.sk)m.layers.mask=this.m.badan.layers.mask;
    if(p.eks){g.morphAttributes.position=p.eks.map(e=>{const a=new Float32Array(n*3);p.ei.forEach((v,i)=>{for(let c=0;c<3;c++)a[v*3+c]=e[i*3+c]/8000});return new THREE.BufferAttribute(a,3)});g.morphTargetsRelative=true;m.updateMorphTargets()}return m}
  // unduh aset yang dibutuhkan tampilan sekarang, lalu pasang
  async siap(){const o=this.o,L=['alis','bulu'];if(RAMBUT[o.rambut])L.push('r_'+o.rambut);if(POTONG[o.potongan])L.push(o.potongan);if(o.alas=='kulit')L.push('sepatu');const k=L.join();if(this._sk==k)return;this._sk=k;await Promise.all(L.map(ambil));if(this._sk!=k)return;
    const ada=(slot,id,mat,t,nn)=>{const q=this.m[slot];if(q?.userData.id==id)return;if(q){this.in.remove(q);q.geometry.dispose();delete this.m[slot]}if(!id)return;if(t){mat.map=tx(t);if(nn!==undefined)mat.normalMap=nn?tx(nn,0):null}const m=this.jala(slot,ASET[id],ASET[id].idx,mat);m.userData.id=id};
    const M=this.mat;ada('alis','alis',M.alis);ada('bulu','bulu',M.bulu);const h=RAMBUT[o.rambut]?'r_'+o.rambut:null;ada('cukur',h,M.rambut,h&&h+'.webp');
    const b=POTONG[o.potongan]?o.potongan:null;ada('stel',b,b=='overall'?M.utuh:b=='kimono'?M.sutra:M.stel,b&&b!='overall'&&b!='kimono'?b+'.jpg':null,b&&b!='overall'&&b!='kimono'?b+'_n.jpg':undefined);
    ada('sepatuK',o.alas=='kulit'?'sepatu':null,M.kulitS);this.pakai({},true)}
  static garis(x,y,z){const a=THREE.MathUtils.smoothstep;return y-(8.86-(1-a(z,.5,1.35))*.75-(1-a(z,-.3,.3))*.55)}
  pakai(o,noSiap=false){Object.assign(this.o,o);o=this.o;const u=this.u;
    const w=[o.wanita,Math.max(0,o.berat)*.75,Math.max(0,-o.berat)*.8,o.otot*.8,...o.wajah];
    const hit=(p)=>{const n=p.n*3,r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=p.pos[i]*S;w.forEach((k,j)=>{if(k)for(let m=p.mor[j],i=0;i<n;i++)r[i]+=m[i]*S*k});return r};
    const J=this.J=J0.slice();w.forEach((k,j)=>{const m=meta.joints[j+1];for(let i=0;i<J.length;i++)J[i]+=m[i]*k});
    this.jv=i=>new V3(J[i*3],J[i*3+1],J[i*3+2]);
    const cache=new Map,ss=THREE.MathUtils.smoothstep;let min=0;
    for(const k in this.m){const m=this.m[k],p=m.userData.p,a=m.geometry.attributes.position;
      let src=cache.get(p);if(!src)cache.set(p,src=hit(p));a.array.set(src);
      if(k=='badan')for(let i=1;i<src.length;i+=3)min=Math.min(min,src[i]);
      normalLas(m.geometry,p);const N=m.geometry.attributes.normal.array,P=a.array,R=m.geometry.attributes.aRest.array;
      const topi=o.topi!='tidak';
      for(let i=0;i<p.n;i++){const j=i*3,x=R[j],y=R[j+1],z=R[j+2];let e=0,ar=p.g[i*2],lg=p.g[i*2+1];
        if(k=='baju')e=ar>-.5?.17+.16*ss(ar,.1,.5):.17+.22*(1-ss(y,1,3.6));
        else if(k=='rompi')e=.33+.2*(1-ss(y,1.4,3.6));
        else if(k=='celana')e=lg>.02?.15+.2*ss(lg,.15,.6):.13;
        else if(k=='sepatu')e=y<-7?.17:.14+.05*ss(y,-7,-5);
        else if(k=='stel'||k=='sepatuK')e=.015;
        P[j]+=N[j]*e;P[j+1]+=N[j+1]*e;P[j+2]+=N[j+2]*e;
        if(k=='sepatu'&&P[j+1]<min-.16)P[j+1]=min-.2;}
      a.needsUpdate=true;normalLas(m.geometry,p);m.geometry.boundingSphere=null;}
    B.forEach((n,i)=>{const pi=meta.parent[i],p=this.jv(i);if(pi>=0)p.sub(this.jv(pi));this.b[i].position.copy(p);this.b[i].quaternion.identity()});
    this.rt={'.L':rancang(this.jv,bi,B.length,'.L'),'.R':rancang(this.jv,bi,B.length,'.R')};for(const b of this.b)b._ok=0;
    {const D=(a,b)=>this.jv(bi(a)).distanceTo(this.jv(bi(b)));this.LM=D('upperleg01.L','lowerleg01.L')+D('lowerleg01.L','foot.L');this.AL=D('upperarm01.L','lowerarm01.L')+D('lowerarm01.L','wrist.L')}
    this.rootY=this.b[0].position.y;
    this.in.updateMatrixWorld(true);
    const inv=this.b.map((_,i)=>{const p=this.jv(i);return new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z)});
    const sk=this.sk=new THREE.Skeleton(this.b,inv);const I=new THREE.Matrix4();
    for(const k in this.m){this.m[k].bind(sk,I);this.m[k].bindMode='attached'}
    this.sc=.1*(.9+.2*o.tinggi);this.in.scale.setScalar(this.sc);this.in.position.y=-(min-.2)*this.sc;
    u.kulit.value.set(o.kulit);u.alis.value.set(o.wRambut).multiplyScalar(.7);u.jgt.value=o.jenggot;u.mata.value.set(o.mata);
    u.lengan.value=Math.max(.24,o.lengan);u.celana.value=Math.max(.34,o.celana);u.sepatu.value=o.sepatu;u.wB.value.set(o.wBaju);u.wB2.value.set(o.wBaju2);
    u.pola.value={polos:0,flanel:1,garis:2,kamuflase:3,gradasi:4}[o.baju];u.wR.value.set(o.wRompi);u.wC.value.set(o.wCelana);u.wS.value.set(o.wSepatu);u.wH.value.set(o.wRambut);
    const st=!!this.m.stel,sk2=!!this.m.sepatuK;this.m.rompi.visible=o.rompi&&!['overall','kimono'].includes(o.potongan);this.m.baju.visible=this.m.celana.visible=!st;this.m.sepatu.visible=!sk2;
    if(st){u.lengan.value=-9;u.celana.value=-9}if(sk2)u.sepatu.value=-9;u.uW.value=o.wanita;u.uBa&&0;
    {const a=this.m.badan.geometry.attributes.aT,A=part.badan.asal,t1=this.m.stel?.userData.p.tutup,t2=this.m.sepatuK?.userData.p.tutup;for(let i=0;i<A.length;i++)a.array[i]=t1?.has(A[i])||t2?.has(A[i])?1:0;a.needsUpdate=true}
    u.cepak.value=o.rambut=='botak'?0:RAMBUT[o.rambut]?.75:1;u.ht.value={rimba:8.5,cap:8.66,caping:8.75,kupluk:8.5}[o.topi]??99;if(!noSiap)this.siap();
    this.aksesori();clearTimeout(this._n);this._n=setTimeout(()=>this.normalEks(),220);}
  // normal untuk tiap ekspresi supaya lipatan pipi dan alis ikut tersinari
  normalEks(){const g=this.m.badan.geometry,P=g.attributes.position,N0=g.attributes.normal.array,q=new THREE.BufferGeometry(),a=new Float32Array(P.array.length);q.setIndex(g.index);q.setAttribute('position',new THREE.BufferAttribute(a,3));
    const nn=g.morphAttributes.position.map(e=>{for(let i=0;i<a.length;i++)a[i]=P.array[i]+e.array[i];normalLas(q,part.badan);const n=q.attributes.normal.array,o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=n[i]-N0[i];return new THREE.BufferAttribute(o,3)});g.morphAttributes.normal=nn;g.dispose()}
  aksesori(){const o=this.o,h=this.topi,c=new THREE.Color(o.wTopi);h.clear();
    const M=(col,r=.85,e={})=>new THREE.MeshStandardMaterial({color:col,roughness:r,side:2,normalMap:tx('katun_n.jpg',0,1),normalScale:new THREE.Vector2(.5,.5),...e});tx('katun_n.jpg',0,1).repeat.set(9,3);const hd=this.jv(bi('head')),top=this.jv(B.length+2);
    const lathe=(pts,m)=>{const x=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),48),m);x.castShadow=true;jahit(x);return x},jahit=x=>{const n=x.geometry.attributes.normal,k=pts0(x),c=n.count/49|0;for(let i=0;i<c;i++){const a=i,b=48*c+i,v=new V3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}},pts0=()=>0;
    const g=new THREE.Group();g.position.set(0,top.y-hd.y-.62,.42-hd.z);g.scale.set(1,1,1.16);h.add(g);
    const t=o.topi,m=M(c);
    if(t=='rimba'){const x=lathe([[1.62,-.42],[1.66,-.38],[1.3,-.2],[.93,-.08],[.9,.1],[.88,.45],[.82,.66],[.6,.75],[0,.77]],m);const p=x.geometry.attributes.position;
        for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i)),a=Math.atan2(p.getX(i),p.getZ(i));if(r>1)p.setY(i,p.getY(i)+(r-1)*(.35*Math.sin(a)**2-.12))}x.geometry.computeVertexNormals();jahit(x);g.add(x);
        g.add(lathe([[.945,-.05],[.925,.14]],M(c.clone().multiplyScalar(.42))));}
    if(t=='cap'){g.add(lathe([[.91,-.12],[.91,.15],[.84,.48],[.62,.68],[.3,.77],[0,.79]],m));
        const s=new THREE.SphereGeometry(1,28,8,Math.PI*.22,Math.PI*.56,0,Math.PI/2);const b=new THREE.Mesh(new THREE.CircleGeometry(1,40,Math.PI,Math.PI),M(c.clone().multiplyScalar(.8)));
        const q=b.geometry.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=-q.getY(i);q.setXYZ(i,X*.84,-.1-.22*X*X-.1*Y,.55+Y*.98)}b.geometry.computeVertexNormals();b.castShadow=true;g.add(b);}
    if(t=='caping'){const k=lathe([[2.25,-.35],[1.2,.35],[.35,.98],[0,1.12]],M('#c9a765',.9));k.material.bumpMap=null;g.add(k);for(let i=0;i<7;i++){const r=.4+i*.29,y=.95-(r-.35)*.7;const e=new THREE.Mesh(new THREE.TorusGeometry(r,.014,5,48),M('#8a6a34'));e.rotation.x=Math.PI/2;e.position.y=y;g.add(e)}}
    if(t=='kupluk'){g.add(lathe([[.96,-.2],[.99,-.02],[.95,.1]],M(c.clone().multiplyScalar(.75))));g.add(lathe([[.93,.05],[.93,.35],[.8,.66],[.45,.9],[0,.98]],m));}
    if(o.kacamata!='tidak'){const s=new THREE.Group();const f=M('#141414',.3),L=new THREE.MeshPhysicalMaterial({color:o.kacamata=='gelap'?'#0c1114':'#c8551c',roughness:.04,metalness:.75});
      const ex=w=>w-0;for(const x of[-.31,.31]){const l=new THREE.Mesh(new THREE.SphereGeometry(.25,24,12),L);l.scale.set(1,.74,.26);l.position.set(x,0,0);l.rotation.y=x*.55;s.add(l);
        const r=new THREE.Mesh(new THREE.TorusGeometry(.25,.026,8,32),f);r.scale.y=.76;r.position.copy(l.position);r.rotation.y=x*.55;s.add(r);
        const e=new THREE.Mesh(new THREE.BoxGeometry(.035,.05,1.05),f);e.position.set(Math.sign(x)*.62,.03,-.62);s.add(e);}
      const n=new THREE.Mesh(new THREE.BoxGeometry(.16,.035,.05),f);n.position.y=.05;s.add(n);
      const p=part.mata,a=this.m.mata.geometry.attributes.position;let y=0,z=0;for(let i=0;i<a.count;i++){y+=a.getY(i)/a.count;z=Math.max(z,a.getZ(i))}
      s.position.set(0,y-hd.y,z+.13-hd.z);h.add(s);}
  }
  bone(n){return this.b[bi(n)]}
  // tonjolan perut paling depan, untuk jarak ikan yang dipegang
  perut(){if(this._pr?.J===this.J)return this._pr.z;const P=this.m.badan.geometry.attributes.position.array,y=this.jv(bi('spine02')).y;let z=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i])<1.1&&P[i+1]>y-2.4&&P[i+1]<y+1.4)z=Math.max(z,P[i+2]);this._pr={J:this.J,z};return z}
  // ---- pegas: gerak luwes yang bisa disela kapan saja
  P(k,to,w,z,dt){const s=this.s[k]??={x:to,v:0};const n=Math.max(1,Math.ceil(dt*w/.35)),h=dt/n;for(let i=0;i<n;i++){s.v+=(w*w*(to-s.x)-2*z*w*s.v)*h;s.x+=s.v*h}return s.x}
  PV(k,to,w,z,dt,o=new V3){return o.set(this.P(k+'x',to.x,w,z,dt),this.P(k+'y',to.y,w,z,dt),this.P(k+'z',to.z,w,z,dt))}
  dorong(k,v){(this.s[k]??={x:0,v:0}).v+=v}
  ruang(b){b.updateWorldMatrix(true,false);const M=this._iv.clone().multiply(b.matrixWorld),p=new V3,q=new Q,s=new V3;M.decompose(p,q,s);return{M,p,q}}
  // IK dua ruas: ua-la-uj menuju T (ruang model), siku/lutut ke arah pole. Mengembalikan orientasi ruas kedua
  ik(ua,la,uj,T,pole){const R=this.ruang(ua.parent),A=ua.position.clone().applyMatrix4(R.M);(this.pangkal??={})[ua.name]=A.clone();const d1=la.position.clone(),d2=uj.position.clone(),l1=d1.length(),l2=d2.length();
    const v=T.clone().sub(A);const d=THREE.MathUtils.clamp(v.length(),Math.abs(l1-l2)+.15,(l1+l2)*.998);v.normalize();const a=Math.acos(THREE.MathUtils.clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
    const ax=pole.clone().addScaledVector(v,-pole.dot(v)).normalize(),aL=(this.arahS??={})[ua.name];if(aL){const k=1-Math.exp(-(this._dt||.016)*(ua.name[0]=='u'&&ua.name.includes('arm')?10:34));aL.lerp(ax,k);if(aL.lengthSq()<.01)aL.copy(ax);ax.copy(aL).addScaledVector(v,-aL.dot(v)).normalize();aL.copy(ax)}else this.arahS[ua.name]=ax.clone();const E=v.clone().multiplyScalar(Math.cos(a)*l1).addScaledVector(ax,Math.sin(a)*l1),H=v.multiplyScalar(d).sub(E).normalize();
    const q1=new Q().setFromUnitVectors(d1.normalize(),E.normalize()),q2=new Q().setFromUnitVectors(d2.normalize(),H);ua.quaternion.copy(R.q.invert().multiply(q1));la.quaternion.copy(q1.invert().multiply(q2));return q2}
  // tangan: o.G titik genggam atau o.W pergelangan; o.d arah ibu jari, o.f arah buku jari; o.pola 'joran' | 'cubit', selain itu o.curl
  tangan(s,o){const R=this.rt[s],wr=this.bone('wrist'+s),dt=this._dt||.016,po=o.po||(o.pola?R[o.pola]:R.tekuk(o.curl??.5));let Qw,W=o.W;
    if(o.f){const D=o.d.clone().normalize(),F=o.f.clone().normalize(),H=this.hasta?.[s];if(o.pola=='joran'&&H)F.multiplyScalar(.45).add(H);if(H||o.pola){const S=(this.fS??={})[s];if(S&&o.pola)F.copy(S.lerp(F.normalize(),1-Math.exp(-dt*12)));else(this.fS)[s]=F.clone()}
      F.addScaledVector(D,-F.dot(D)).normalize();const h=po.h.clone().addScaledVector(po.al,-po.h.dot(po.al)).normalize(),a=new THREE.Matrix4().makeBasis(h,po.al,h.clone().cross(po.al)),b=new THREE.Matrix4().makeBasis(F,D,F.clone().cross(D));
      Qw=new Q().setFromRotationMatrix(b).multiply(new Q().setFromRotationMatrix(a).invert());if(o.G)W=o.G.clone().sub(po.C.clone().applyQuaternion(Qw))}
    const la=this.bone('lowerarm01'+s),q2=this.ik(this.bone('upperarm01'+s),la,wr,W,o.pole),sb=wr.position.clone().normalize();(this.hasta??={})[s]=sb.clone().applyQuaternion(q2);
    if(Qw){const l=q2.invert().multiply(Qw);if(l.w<0)l.set(-l.x,-l.y,-l.z,-l.w);if(o.k!=null)l.copy(new Q().slerp(l,o.k));wr.quaternion.copy(l)}else wr.quaternion.identity();
    // puntiran dibagi ke lengan bawah supaya pergelangan tidak terpelintir
    {const l=wr.quaternion,d=l.x*sb.x+l.y*sb.y+l.z*sb.z,t=new Q(sb.x*d,sb.y*d,sb.z*d,l.w);if(t.lengthSq()>1e-6)t.normalize();else t.identity();this.bone('lowerarm02'+s).quaternion.slerpQuaternions(_id,t,.55)}
    const k=1-Math.exp(-dt*17);for(const n in po.q){const b=this.bone(n+s);if(b._ok)b.quaternion.slerp(po.q[n],k);else{b.quaternion.copy(po.q[n]);b._ok=1}}}
  static MOOD={netral:{senyum:.08},fokus:{sipit:.35,alisTurun:.3},kaget:{lebar:1,alisNaik:1,buka:.62},kuat:{sipit:.75,alisTurun:1,ringis:.85,buka:.22,cemberut:.2},senang:{senyum:1,sipit:.35,alisNaik:.35,buka:.3},ketawa:{senyum:1.05,sipit:.75,alisNaik:.5,buka:.8},kecewa:{alisDalam:1,cemberut:.95,sipit:.25,kedip:.12},ngeri:{alisDalam:.8,lebar:.7,ringis:.7,buka:.2},santai:{senyum:.35,kedip:.12},ngomong:{buka:.6,senyum:.35,alisNaik:.25}};
  muka(dt,k=1){const M=Orang.MOOD[this.mood]||{};this.kd-=dt;let kj=0;if(this.kd<.16){kj=Math.sin(Math.max(0,this.kd)/.16*Math.PI);if(this.kd<=0)this.kd=Math.random()<.18?.3:1.6+Math.random()*3.6}
    this.lk=(this.lk??0)-dt;if(this.lk<0){this.lk=.5+Math.random()*2.2;this.lx=(Math.random()-.5)*.07;this.ly=(Math.random()-.5)*.03}
    EKS.forEach((n,i)=>{let v=this.P('e'+n,(M[n]||0)*(n=='kedip'?1:k),n=='kedip'||n=='lebar'||n=='alisNaik'?20:11,.8,dt);if(n=='kedip')v=Math.min(1,Math.max(v,kj));if(n=='lebar'||n=='sipit')v*=1-kj;for(const m of['badan','bulu','gigi','alis'])if(this.m[m]?.morphTargetInfluences)this.m[m].morphTargetInfluences[i]=Math.max(0,v)});
    this.u.lirik.value.set(this.P('lx',THREE.MathUtils.clamp((this.gz||0)*.12,-.09,.09)+this.lx,40,1,dt),this.P('ly',this.ly+(this.gy||0)*.07,40,1,dt))}
  orangPertama(b){if(this.fp===b&&this._t===this.topi.children.length&&this._m===this.m.cukur)return;this._m=this.m.cukur;this.fp=b;this._t=this.topi.children.length;this.u.uFP.value=b?1:0;for(const k of['mata','bulu','gigi','alis','cukur'])if(this.m[k])this.m[k].visible=!b;this.topi.traverse(x=>{if(x.material){x.material.colorWrite=!b;x.material.depthWrite=!b}})}
  // p: vx,vz (m/dt, lokal) ; R,L (tangan) ; jongkok, condong, putar, miring, toleh, angguk, udara, tanah(x,z)
  gerak(dt,p){this._dt=dt;const B=n=>this.bone(n),ss=THREE.MathUtils.smoothstep,lp=THREE.MathUtils.lerp,sc=this.sc,t=this.tt=(this.tt||0)+dt;this.in.updateWorldMatrix(true,false);this._iv=this.in.matrixWorld.clone().invert();
    const v=Math.hypot(p.vx,p.vz),lari=ss(v,2,3.7),LM=this.LM??=1,vL=Math.max(.05,v/sc/LM),T=THREE.MathUtils.clamp(lp(GERAK.jalan.T*Math.pow(GERAK.jalan.v/vL,.5),GERAK.lari.T*Math.pow(GERAK.lari.v/vL,.38),lari),.5,1.5),duty=lp(.57,.24,lari),kz=vL*T/lp(GERAK.jalan.v*GERAK.jalan.T,GERAK.lari.v*GERAK.lari.T,lari);if(v>.12&&!this.jl0&&!p.udara&&(this.s.w?.x??0)<.35){const a=this.kk?.[0],b=this.kk?.[1],y=this.g.rotation.y,m=k=>k?.x==null?0:((k.x-this.g.position.x)*Math.sin(y)+(k.z-this.g.position.z)*Math.cos(y))*(p.vz<0?-1:1);this.ph=(duty-.03+(m(a)<=m(b)?0:.5))%1}this.jl0=v>.12;if(v>.08){this.ph=(this.ph+dt/T)%1;const q=1-Math.exp(-dt*10);this.dx=lp(this.dx??0,p.vx/v,q);this.dz=lp(this.dz??1,p.vz/v,q)}
    const w=this.P('w',v>.12&&!p.udara?1:0,11,1,dt),mb=(this.dz??1)<-.3,ML=siklus(mb?1-this.ph+duty:this.ph,lari,this._L??=new Float32Array(NK)),MR=siklus(mb?.5-this.ph+duty:this.ph+.5,lari,this._R??=new Float32Array(NK)),ph=this.ph*6.28319,ud=this.P('ud',p.udara?1:0,16,.9,dt),dg=this.s.dg?this.P('dg',0,13,.55,dt):(this.s.dg={x:0,v:0},0);
    const mata0=this.J[bi('foot.L')*3+1],lt=-(this.in.position.y/sc),ank=mata0-lt; // tinggi mata kaki dari tanah
    const jk=(p.jongkok||0)+Math.max(-.6,-dg);
    // panggul
    const c2=Math.cos(ph*2),sx=Math.sin(ph),nf=Math.sin(t*.47)+.5*Math.sin(t*.83+1),idle=1-w;
    const lbk=this.P('lbk',p.kuda||0,8,1,dt),tyl=k=>this.s['ty'+k]?.x??0,py=-(.075+.13*lbk*lbk+.05*lbk+.92*Math.max(0,-Math.min(tyl('.L'),tyl('.R'))))*idle-w*(1-lp(GERAK.jalan.tinggi,GERAK.lari.tinggi,lari)+.012)*LM+w*ML[1]*LM*lp(Math.min(1,kz*kz),1,lari)-jk*1.5+ud*.15,pxs=idle*nf*.26+w*ML[0]*LM;
    const co=(p.condong||0),r=B('root');r.position.set(this.J[0]+pxs,this.rootY+py,this.J[2]-co*(co<0?.45:.9)+w*(lari*.2+ML[2]*LM));
    const md=mb?-1:1;r.rotation.set(co*.35+w*(lari*.10+.02+ML[3])+jk*.12,w*ML[4]*md+(p.putar||0)*.3,idle*nf*.018+w*ML[5]*.8+(p.miring||0)*.4);const dY=w*(ML[7]-ML[4])*md,dZ=w*(ML[8]-ML[5]*.8),dX=w*(ML[6]-ML[3]),kY=w*(ML[10]-ML[7])*md;
    const pk=this.kk?.[0]?.x!=null&&!this.lepasKaki?idle*THREE.MathUtils.clamp((Math.sin(this.kk[0].y-this.g.rotation.y)+Math.sin(this.kk[1].y-this.g.rotation.y))*.5,-.6,.6)*.45:0;r.rotation.y+=pk;const nap=Math.sin(t*(1.5+(p.lelah||0)*2.6)),nd=.012+(p.lelah||0)*.03;
    B('spine04').rotation.set(co*.35+nap*nd*.5+w*lari*.09+jk*.1+dX*.45,(p.putar||0)*.35+dY*.45-pk*.6,(p.miring||0)*.4-idle*nf*.012+dZ*.45);
    B('spine02').rotation.set(co*.3-nap*nd+dX*.55,(p.putar||0)*.4+dY*.55,(p.miring||0)*.35+dZ*.55);
    const cl=nap*nd*.6+(p.bahu||0);for(const q of['.L','.R'])B('clavicle'+q).rotation.set(0,0,(q=='.L'?1:-1)*cl);
    const th=this.P('th',p.toleh||0,8,.85,dt),ag=this.P('ag',p.angguk||0,9,.8,dt);B('neck01').rotation.set(ag*.35-co*.2,th*.35-(p.putar||0)*.4+kY*.45,-(p.miring||0)*.4-w*ML[8]*.4);B('head').rotation.set(ag*.6-co*.35-w*lari*.12+w*(ML[9]-ML[6])*.8,th*.6-(p.putar||0)*.45+kY*.55,-(p.miring||0)*.4+idle*nf*.01+(p.miringK||0));
    // kaki: telapak terkunci di tanah selama menapak, melangkah sendiri saat berputar di tempat atau berhenti
    const kk=this.kk??=[{},{}],gp=this.g.position,yb=this.g.rotation.y,cb=Math.cos(yb),sb=Math.sin(yb),keD=(X,Z)=>[gp.x+(X*cb+Z*sb)*sc,gp.z+(Z*cb-X*sb)*sc],keM=(x,z)=>{const a=((x??0)-gp.x)/sc,b=((z??0)-gp.z)/sc;return[a*cb-b*sb,a*sb+b*cb]},pusing=a=>((a+Math.PI)%6.28319+6.28319)%6.28319-Math.PI;
    [['.L',1,0],['.R',-1,.5]].forEach(([q,sd,of],i)=>{const f=(this.ph+of)%1;const M=i?MR:ML,l=Math.max(0,M[13])*LM,pt=M[15],s=M[14]*LM*kz*(mb?-1:1);
      const lb=(p.kuda||0),ix=sd*(1.12+lb*.75),iz=sd*(.22+lb*1.5),wx=sd*Math.max(.18,Math.abs(M[12])*LM);
      const jln=v>.12&&!p.udara,K=kk[i],lain=kk[1-i],Dx=jln?wx+(this.dx||0)*s:ix,Dz=jln?(this.dz??1)*s+.12:iz,Dy=sd*(.16+lb*.25)*(jln?.4:1),pitch0=pt;
      let X=Dx,Z=Dz,yk=Dy,ang=0;const kxz=keM(K.x,K.z),kyw=pusing(K.y-yb),jauh=Math.hypot(kxz[0]-Dx,kxz[1]-Dz);
      if(this.lepasKaki||K.x==null||jauh>7){K.on=0;K.st=null;K.ex=K.ez=K.ey=0}
      else if(p.udara){const q=Math.exp(-dt*11);X=Dx+(kxz[0]-Dx)*q;Z=Dz+(kxz[1]-Dz)*q;yk=Dy+pusing(kyw-Dy)*q;K.on=0;K.st=null;K.ex=K.ez=K.ey=0}
      else if(jln){K.st=null;if(f<duty){K.on=1;const m=1.5,k=jauh>m?m/jauh:1;X=Dx+(kxz[0]-Dx)*k;Z=Dz+(kxz[1]-Dz)*k;yk=Dy+THREE.MathUtils.clamp(pusing(kyw-Dy),-.75,.75)}
        else{if(K.on!==2){K.on=2;K.ex=kxz[0]-Dx;K.ez=kxz[1]-Dz;K.ey=pusing(kyw-Dy)}const h=1-ss((f-duty)/(1-duty),0,.8);X=Dx+K.ex*h;Z=Dz+K.ez*h;yk=Dy+K.ey*h}}
      else{if(K.st==null){X=kxz[0];Z=kxz[1];yk=kyw;const ayun=K.on!==1;if((jauh>.5||Math.abs(pusing(kyw-Dy))>.42||ayun)&&(lain.st==null||ayun)){K.st=0;K.sx=K.x;K.sz=K.z;K.sy=K.y;K.jr=Math.min(1,.25+jauh*.22);K.on=1}}
        if(K.st!=null){K.st=Math.min(1,K.st+dt/.23);const u=K.st*K.st*(3-2*K.st),a=keM(K.sx,K.sz),y0=pusing(K.sy-yb);X=lp(a[0],Dx,u);Z=lp(a[1],Dz,u);yk=y0+pusing(Dy-y0)*u;ang=Math.sin(Math.PI*K.st)*K.jr*.75;if(K.st>=1){K.st=null;if(K.jr>.4)this.onLangkah?.(X*sc,Z*sc,-.6,sd)}}}
      {const c=keD(X,Z);K.x=c[0];K.z=c[1];K.y=yk+yb}
      const pitch=w*pitch0+ang*.35+ud*.5*(i?1:.5);
      const tn=p.tanah?THREE.MathUtils.clamp(p.tanah(X*sc,Z*sc)/sc,-2.6,2.6):0,yy=this.P('ty'+q,tn,18,1,dt);
      const Tk=new V3(X,lt+ank+yy+Math.max(jln?.55:0,w)*l*(jln?1:0)+ang+Math.max(0,pitch-w*pitch0)*1.25+ud*(i?1.7:.7),Z);
      const q2=this.ik(B('upperleg01'+q),B('lowerleg01'+q),B('foot'+q),Tk,new V3(Math.sin(yk*.7),0,1));
      const Qf=new Q().setFromEuler(new THREE.Euler(pitch,yk,0,'YXZ'));B('foot'+q).quaternion.copy(q2.invert().multiply(Qf));B('toe1-1'+q).rotation.set(-Math.max(0,pitch)*.75*(f<duty?1:.3),0,0);
      const tp=f<duty&&w>.5;if(tp&&!this['tp'+i])this.onLangkah?.(X*sc,Z*sc,lari,sd);this['tp'+i]=tp});
    // tangan bebas berayun mengikuti langkah berlawanan
    for(const[q,sd]of[['.L',1],['.R',-1]]){const o=q=='.L'?p.L:p.R;if(o){this.tangan(q,o);continue}
      const R=this.ruang(B('clavicle'+q)),S=B('upperarm01'+q).position.clone().applyMatrix4(R.M),M=q=='.L'?ML:MR,AL=this.AL||5,sg=mb?-1:1,W=new V3(S.x+sd*(M[16]*AL+.5+lari*.45),S.y+M[17]*AL*.97,S.z+M[18]*AL*sg+.15),E=new V3(sd*(M[19]+.16),M[20],M[21]).addScaledVector(new V3(sd*M[16],M[17],M[18]),-.55);
      const W0=new V3(S.x+sd*.62,S.y-4.82,S.z+.42);W0.lerp(W,w);W0.y+=ud*1.2;this.tangan(q,{W:W0,pole:new V3(sd*.35,-.1,-1).lerp(E.normalize(),w),curl:lp(.42,1.2,lari*w)})}
    {const u=this.u,U=u.uAy.value,ry=r.position.y,vy=this._ry==null?0:THREE.MathUtils.clamp((ry-this._ry)/Math.max(dt,.004),-9,9);this._ry=ry;const yw=this.g.rotation.y,wy=this._yw==null?0:THREE.MathUtils.clamp((((yw-this._yw+Math.PI)%6.28319+6.28319)%6.28319-Math.PI)/Math.max(dt,.004),-7,7);this._yw=yw;
      const an=Math.sin(t*.9)+.6*Math.sin(t*2.3+1);U.set(this.P('ayx',-p.vx*.085-wy*.05+an*.025,10,.32,dt),this.P('ayy',-vy*.03+(p.udara?.28:0),13,.3,dt),this.P('ayz',-p.vz*.085+an*.02,10,.32,dt));
      const lt2=k=>THREE.MathUtils.clamp(2*Math.acos(Math.min(1,Math.abs(B(k).quaternion.w)))/1.5,0,1.2);u.uRn.value.set(t%200,THREE.MathUtils.clamp(v*.2+Math.abs(wy)*.08,0,1)*.9+.06,(B('spine02').rotation.y+B('spine04').rotation.y)*1.6+dY,0);u.uTk.value.set(lt2('lowerleg01.L'),lt2('lowerleg01.R'),0,Math.max(lt2('lowerarm01.L'),lt2('lowerarm01.R'))*.6)}
    if(this.ine?.length)this.ine=this.ine.filter(n=>{n.t+=dt;const k=1-ss(n.t,0,n.d);n.b.forEach((b,i)=>{n.o[i]??=n.q[i].multiply(b.quaternion.clone().invert());b.quaternion.premultiply(_q.identity().slerp(n.o[i],k))});return n.t<n.d});
    this.muka(dt)}
  // peralihan halus: simpan pose terakhir, lalu luruhkan selisihnya ke pose baru
  inersia(d,pola){const b=this.b.filter(x=>pola.test(x.name));(this.ine??=[]).push({t:0,d,b,q:b.map(x=>x.quaternion.clone()),o:[]});if(this.ine.length>4)this.ine.shift()}
}
