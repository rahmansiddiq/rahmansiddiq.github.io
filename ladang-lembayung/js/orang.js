// Tokoh: kulit bertulang, wajah dan rambut dengan shader sendiri, gerak dari klip animator (gerak.js) dilebur dengan gerak hitungan (IK).
import { THREE, V, W, U, bahan, Rakit, jepit, campur, halus, redam, acak, hash, PI, TAU, ambilBin } from './inti.js'; import { bahanRupa, buatTopi } from './rupa.js'; import { KLIP, NP, contoh, baur, putar, lebih, ATAS, muatGerak } from './gerak.js';
const Q = () => new THREE.Quaternion(), sin = Math.sin, cos = Math.cos, abs = Math.abs;
export const GEO = {}, META = {};
// letak topi jerami pada ruang wajah (mm); harus sama dengan pahat3/bangun3.py
const GLTOPI = (() => { const [a, b, c] = [-9, 0, 4].map(x => x * PI / 180), X = [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)], Z = [cos(c), -sin(c), 0, sin(c), cos(c), 0, 0, 0, 1], k = (P, Q) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(P[i * 3] * Q[j] + P[i * 3 + 1] * Q[3 + j] + P[i * 3 + 2] * Q[6 + j]); return r; }, R = k(X, Z); void b; const f = x => x.toFixed(6), T = [0, 3, 6, 1, 4, 7, 2, 5, 8].map(i => f(R[i])); return { R: `mat3(${T.join(',')})`, ct: '0.,62.,4.', r: '103.', t: '70.', t1: '72.', t2: '61.' }; })();
export async function muatTokoh(url = 'aset/tokoh.bin') {
  const [b] = await Promise.all([ambilBin(url.replace(/^aset\//, '')), url.includes('tokoh') && !KLIP.diam && muatGerak()]), dv = new DataView(b), h = dv.getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h)));
  for (const n in J) { const m = J[n], o = 4 + h + m.o, N = m.nv, p = new Float32Array(N * 3), g = new Int16Array(N), nr = new Int8Array(N * 4), si = new Uint8Array(N * 4), sw = new Uint8Array(N * 4), s = new Uint8Array(N * 4), u8 = new Uint8Array(b);
    for (let i = 0; i < N; i++) { const q = o + i * 24; for (let k = 0; k < 3; k++) p[i * 3 + k] = dv.getInt16(q + k * 2, true) / 16000; g[i] = dv.getInt16(q + 6, true); for (let k = 0; k < 4; k++) { nr[i * 4 + k] = dv.getInt8(q + 8 + k); si[i * 4 + k] = u8[q + 12 + k]; sw[i * 4 + k] = u8[q + 16 + k]; s[i * 4 + k] = u8[q + 20 + k]; } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); { const ib = new THREE.InterleavedBuffer(nr, 4); G.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 0, true)); G.setAttribute('aT', new THREE.InterleavedBufferAttribute(ib, 1, 3, true)); } G.setAttribute('aG', new THREE.BufferAttribute(g, 1, true)); G.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); G.setAttribute('aS', new THREE.BufferAttribute(s, 4)); G.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o + N * 24, o + N * 24 + m.nt * 6)), 1)); G.boundingSphere = new THREE.Sphere(V(0, .8, 0), 2); GEO[n] = G; META[n] = m;
    if (m.mf) { G.morphTargetsRelative = true; const A = G.morphAttributes.position = [], B = G.morphAttributes.normal = []; for (const [, c, of] of m.mf) { const d = new Float32Array(N * 3), e = new Float32Array(N * 3); for (let i = 0; i < c; i++) { const q = o + of + i * 12, j = dv.getUint16(q, true) * 3; for (let k = 0; k < 3; k++) { d[j + k] = dv.getInt16(q + 2 + k * 2, true) / 16000; e[j + k] = dv.getInt8(q + 8 + k) / 63; } } A.push(new THREE.BufferAttribute(d, 3)); B.push(new THREE.BufferAttribute(e, 3)); } } }
}
// ---------- bahan tokoh
const FP = `varying vec3 vPb,vC1,vC2,vTh;varying vec4 vS;uniform vec4 uKep,uMt,uMata,uMul,uCe;uniform vec3 uIris,uKulitTua,uMl,uRm;uniform float uBotak;uniform float uTua,uBintik;uniform vec2 uEy;
float gar(float x,float w){float a=fwidth(x)+.0001;return (smoothstep(.5-w-a,.5-w+a,abs(fract(x)-.5))*clamp(1.2-a*2.4,0.,1.));}
vec3 polaKain(float k,vec3 p,vec3 a,vec3 b){float x=p.x,y=p.y,z=p.z;float an=atan(p.x,p.z);
  if(k<4.5){float w=fwidth(y)*70.;return mix(a,b,smoothstep(.15-w,.15+w,sin(y*88.)));}
  if(k<5.5){float u=an*7.,v=y*34.;float s1=smoothstep(.55,.62,abs(fract(u)-.5)*2.),s2=smoothstep(.55,.62,abs(fract(v)-.5)*2.);return mix(mix(a,b,(s1+s2)*.42),a*.62,(smoothstep(.93,.96,abs(fract(u+.5)-.5)*2.)+smoothstep(.93,.96,abs(fract(v+.5)-.5)*2.))*.5);}
  if(k<6.5){vec2 q=vec2(an*3.2+y*2.,y*21.);q=mat2(.707,-.707,.707,.707)*q*1.15;vec2 c=fract(q)-.5;float r=length(c),t=atan(c.y,c.x);float fl=r-.27-.10*cos(t*4.);float w=fwidth(r)+.01;float m=1.-smoothstep(-w,w,fl);m*=smoothstep(.07-w,.07+w,r);m=max(m,1.-smoothstep(.05,.05+w*2.,length(abs(c)-.5)));return mix(a,b,m*.92);}
  if(k<9.5){float s=sin(an*60.+sin(y*130.)*1.2)*.5+.5;float t=sin(y*150.+an*4.)*.5+.5;return a*(.84+.16*s*t+.08*t);}
  if(k<10.5){float n=texture2D(uDerau,vec2(an*.9,y*1.7)).r,m=texture2D(uDerau,vec2(an*4.1,y*7.3)).g;float d=(p.y+(an*.11))*900.;float w=clamp(1.3-fwidth(d)*.5,0.,1.);return a*(.90+.16*(n-.5)+.20*(m-.42)+.11*sin(d)*w);}
  if(k<12.5&&k>11.5){float w=fract((y+x*.6)*17.);return mix(a,b,smoothstep(.60,.64,w)*(1.-smoothstep(.80,.84,w))*.8);}
  return a;}
float setrip(float d,float w){float a=fwidth(d)+.004;return 1.-smoothstep(w-a,w+a,abs(d));}`;
const FW = `float po=floor(vS.z+.5),aoT=vS.w;vec3 cT=vC1;float kilap=0.,nyala=0.,uR=vS.y/255.,bibir=0.;
  vec3 f=(vPb-vec3(0.,uKep.x,0.))/uKep.y;
  if(po<.5){float m=texture2D(uDerau,vPb.xy*2.3+vPb.z*vec2(1.7,1.1)).g;cT*=.95+.10*m;}
  else if(po<1.5){ // kulit wajah
    float rona=max(-vG,0.);bibir=smoothstep(.25,.75,vG);
    cT=mix(cT,cT*vec3(1.10,.70,.64),rona*.55);
    cT*=1.+.05*smoothstep(.1,.5,f.y);
    if(uBintik>0.){vec2 q=f.xy*vec2(17.,19.);vec2 g=floor(q),c=fract(q)-.5;float h=fract(sin(dot(g,vec2(127.1,311.7)))*43758.5);vec2 o=vec2(h,fract(h*57.3))*.5-.25;float b=1.-smoothstep(.10,.17,length(c-o));b*=step(.45,h)*smoothstep(.62,.30,abs(f.x))*smoothstep(-.42,-.30,f.y)*smoothstep(.0,-.12,f.y)*step(.3,f.z);cT=mix(cT,cT*vec3(.80,.58,.46),b*uBintik);}
    cT=mix(cT,cT*vec3(.93,.52,.52),bibir*.85);cT=mix(cT,vec3(.23,.045,.05),mix(uR,smoothstep(.01,.14,uR),smoothstep(.0,.25,uMul.x)));kilap=bibir*.35;
    if(uBotak<.5){vec3 q=vec3((abs(f.x)-.98)/.15,(f.y+.13)/.30,(f.z+.05)/.24);float kp=max(smoothstep(.16,.04,f.z)*smoothstep(-.42,-.26,f.y),smoothstep(.76,.86,f.y+f.z*-.12))*step(1.,dot(q,q));if(f.y>-.6)cT=mix(cT,uRm*.72,kp);}
    if(f.z>.2){float t=abs(f.x)/uMl.z,gm=uMl.x+uMl.y*min(t,1.25)*min(t,1.25),d=abs(f.y-gm),a=fwidth(f.y)*.9+.002,bk=smoothstep(.03,.30,uMul.x),w=(.0135+.050*bk)*smoothstep(mix(1.13,1.22,bk),mix(.80,1.02,bk),t);float l=(1.-smoothstep(w-a,w+a,d))*step(t,1.22)*min(1.,w/(a*.55));cT=mix(cT,vec3(.20,.040,.036),l*mix(.92,1.,bk));}}
  else if(po<2.5){ // bola mata
    float sg=sign(vPb.x);vec3 e=normalize(vPb-vec3(uCe.x*sg,uCe.yz));vec3 g=normalize(vec3(sin(uMata.y*1.25+sg*(uEy.x-.035)),sin(uMata.z*1.1)+.02,.95*cos(uEy.x)));vec3 gx=normalize(cross(vec3(0.,1.,0.),g)),gy=cross(g,gx);vec2 q=vec2(dot(e,gx),dot(e,gy))/(.60*uEy.y);if(dot(e,g)<0.)q*=9.;float r=length(q),aa=fwidth(r)+.008,t=atan(q.y,q.x);
    vec3 pt=mix(vec3(.93,.915,.92),vec3(.99,.985,.97),smoothstep(-.9,.3,e.y));pt=mix(pt,vec3(.95,.72,.68),smoothstep(.55,.95,abs(e.x*1.02))*.35);
    float sr=.5+.5*sin(t*23.+sin(t*7.)*2.);sr=mix(sr,.5+.5*sin(t*41.+1.7),.4);
    vec3 ir=mix(uIris*.75,uIris*2.3,smoothstep(.55,-.85,q.y));ir*=.82+.36*sr*smoothstep(.30,.75,r);ir+=uIris*vec3(1.1,.95,.7)*.55*exp(-pow((r-.60)*4.4,2.))*smoothstep(.35,-.8,q.y);ir=mix(ir,uIris*.22,smoothstep(.78,.97,r));ir=mix(ir,vec3(.022,.014,.018),1.-smoothstep(.44-aa,.48+aa,r));
    pt=mix(pt,ir,1.-smoothstep(1.-aa*1.5,1.+aa,r));
    float bk=clamp(uMata.x,0.,1.2);pt*=mix(.50,1.,smoothstep(.82,.30,e.y+(1.-bk)*.55));
    float kl=1.-smoothstep(.20-aa,.23+aa,length((q-vec2(-.32,.40))*vec2(1.12,1.)));kl=max(kl,(1.-smoothstep(.09-aa,.12+aa,length(q-vec2(.34,-.38))))*.55);
    pt=mix(pt,vec3(1.),kl);nyala=kl;kilap=.8;cT=pt;aoT=mix(aoT,1.,.75);}
  else if(po<3.5)cT=vC1*.80;
  else if(po<6.5||(po>8.5&&po<10.5)||(po>11.5&&po<12.5))cT=polaKain(po,vPb,vC1,vC2);
  else if(po<7.5){float n=texture2D(uDerau,vec2(uR*.9+vS.x*.13,vG*.10+uR*.07)).r,m=texture2D(uDerau,vec2(uR*2.6,vG*.22)).g;cT=vC1*(.93+.10*n+.05*m)*mix(.80,1.14,smoothstep(.0,.85,vG));kilap=.0;}
  else if(po<8.5){cT=mix(cT,cT*vec3(1.05,.84,.80),smoothstep(.35,1.,vG)*.6);}
  else if(po>10.5&&po<11.5)kilap=1.;
  else if(po>19.5&&po<20.5){float d=fract(vG*2./.0092);float w=clamp(1.4-fwidth(vG*2./.0092),0.,1.);float k=smoothstep(.0,.06,d)*(1.-smoothstep(.64,.72,d));cT=mix(vC1*.66,vC2,mix(.5,k,w));}
  else if(po>20.5&&po<21.5){cT=vec3(.028,.017,.018);aoT=1.;}
  else if(po>21.5&&po<22.5){cT=vec3(1.0,.94,.82)*mix(vec3(1.),vec3(.34,.16,.16),smoothstep(.55,1.,vG));aoT=mix(aoT,1.,.35);kilap=.5*(1.-vG);}
  else if(po>22.5&&po<23.5){cT=vec3(.78,.27,.27);aoT=mix(aoT,1.,.3);kilap=.4;}
  else if(po>23.5&&po<24.5){ // anyaman jerami
    float a=atan(f.x,f.z+.02),rw=vG*30.,v=fract(rw),ro=mod(floor(rw),2.)*2.-1.;float s=a*150./6.2832*6.2832*.5+ro*(v-.5)*4.2;float w=clamp(1.5-fwidth(s)*.45,0.,1.),h=fract(sin(floor(rw)*17.3+floor(s/3.1416)*7.1)*913.7);float b=.5+.5*sin(s*2.);
    cT=vC1*(.90+.20*(h-.5)*w+.20*(b-.5)*w);cT*=1.-.34*(1.-smoothstep(.0,.16,min(v,1.-v)))*clamp(1.4-fwidth(rw)*1.6,0.,1.);cT*=.93+.16*texture2D(uDerau,f.xz*.21).r;}
  else if(po>24.5&&po<25.5){float n=texture2D(uDerau,vPb.zy*3.1+vPb.x).r;cT=vC1*(.82+.36*n);kilap=.28;}
  else if(po>25.5&&po<26.5){float an=atan(vPb.x,vPb.z+.05);vec2 q=mat2(.707,-.707,.707,.707)*vec2(an*.075,vPb.y)/.0165;vec2 c=fract(q)-.5;float r=length(c),w=fwidth(r)+.02;float d=1.-smoothstep(.13-w,.13+w,r);vec2 c2=fract(q+.5)-.5;float r2=length(c2);d=max(d,(1.-smoothstep(.045-w,.045+w,r2)));d*=clamp(1.6-fwidth(q.x)*1.2,0.,1.);cT=mix(vC1*(.92+.12*texture2D(uDerau,vPb.xy*3.).g),vC2,d*.85);}
  if(po>12.5&&po<18.5){vec3 b=vPb;float n1=texture2D(uDerau,b.xy*.62+b.z*vec2(.41,.23)).g*.5+texture2D(uDerau,b.zy*.55+b.x*vec2(.37,.31)).g*.5;
    if(po<13.5)cT=vC1;
    else if(po<14.5){float v=sin(b.x*6.5+sin(b.z*4.2+.8)*1.3+.9)*sin(b.y*5.6+sin(b.x*5.)*.9+.3)+sin(b.z*6.1+b.y*2.7+1.9)*.75+(n1-.5)*.35;cT=mix(vC1,vC2,smoothstep(.30,.34,v)*smoothstep(.16,.20,b.y+(n1-.5)*.1));}
    else if(po<15.5)cT=mix(vC1,vC2,max(smoothstep(.27,.20,b.y+(n1-.5)*.12),smoothstep(.20,.26,b.z+(n1-.5)*.1)*smoothstep(.46,.38,b.y)));
    else if(po<16.5)cT=mix(vC1,vC2,max(smoothstep(.57,.545,b.y-abs(b.x)*.15+(n1-.5)*.05),smoothstep(.030,.018,abs(b.x))*smoothstep(.36,.40,b.z)));
    else if(po<17.5){float s=sin(b.z*95.+sin(b.y*40.)*1.2);cT=mix(vC1,vC2,smoothstep(.25,.6,s)*.8);}
    else if(po<18.5){float s=sin(b.z*120.+sin(b.y*110.+b.x*60.)*1.3);cT=vC1*(.90+.14*s);}
    float hl=texture2D(uDerau,vec2(b.x*3.1+b.z*4.3,b.y*1.7)).r*.6+texture2D(uDerau,vec2(b.x*9.+b.z*11.,b.y*4.)).r*.4;cT*=.84+.32*hl;}
  else if(po>18.5&&po<19.5){float n=texture2D(uDerau,vPb.xy*7.).g;cT=mix(vC1*(.88+.2*n),vec3(.030,.018,.018),smoothstep(.86,.95,vG));aoT=mix(aoT,1.,.5);}
  else if(po>26.5&&po<33.5){vec3 b=vPb;float n1=texture2D(uDerau,b.xy*.9+b.z*vec2(.41,.23)).g-.5,hl=texture2D(uDerau,vec2(b.x*3.1+b.z*4.3,b.y*1.7)).r*.6+texture2D(uDerau,vec2(b.x*9.+b.z*11.,b.y*4.)).r*.4;float ax=abs(b.x);
    if(po<27.5){float bl=.034+.050*smoothstep(1.36,1.24,b.y)+.018*sin(b.y*24.)+n1*.03;cT=mix(vC1,vC2,smoothstep(bl-.006,bl+.006,ax)*smoothstep(1.165,1.185,b.y+n1*.05-ax*.10));}
    else if(po<28.5)cT=vC1;
    else if(po<29.5){cT=vC1*(1.03-.20*smoothstep(.45,.75,hl));cT=mix(cT,cT*vec3(.80,.52,.52),smoothstep(1.10,1.05,b.y)*.5);kilap=.30;}
    else if(po<30.5){float m=texture2D(uDerau,b.xy*1.7+b.z*vec2(1.3,.9)).r;cT=vC1*(.93+.12*m);}
    else if(po<31.5){cT=vC1*mix(.70,1.04,smoothstep(.12,.62,b.y+n1*.1));cT=mix(cT,vC2*.9+vC1*.1,smoothstep(.36,.20,b.y+n1*.12)*.85);}
    else if(po<32.5){cT=vC1*mix(.80,1.12,smoothstep(0.,.9,vG));}
    else{float s1=sin(b.z*95.+sin(b.y*40.)*1.2),kn=smoothstep(.415,.44,b.y)*(1.-smoothstep(.004,.012,abs(ax-.018-.020*smoothstep(.43,.50,b.y))))+smoothstep(.435,.45,b.y)*(1.-smoothstep(.003,.009,ax));cT=mix(vC1,vC2,clamp(kn+smoothstep(.35,.7,s1)*smoothstep(.075,.095,ax),0.,1.)*.85);cT=mix(cT,vC1*.35+vec3(.62,.58,.52),smoothstep(.36,.335,b.y-ax*.12+n1*.03)*smoothstep(.17,.20,b.z)*.9);}
    if(po<29.5||po>30.5)cT*=.86+.28*hl;}
  bool kulit=(po>.5&&po<1.5)||(po>7.5&&po<8.5);
  diffuseColor.rgb=cT*(kulit?mix(vec3(.74,.48,.43),vec3(1.),aoT):mix(vec3(.46,.38,.46),vec3(1.),aoT));`;
const FA = `{vec3 vd=normalize(vViewPosition);vec3 nv=normalize(normal);if(!(dot(nv,nv)>.5))nv=vd;if(!(dot(outgoingLight,vec3(1.))<1e4))outgoingLight=cT*.4;float nd=saturate(dot(nv,vd));
  float lit=clamp(dot(reflectedLight.directDiffuse,vec3(1.))/max(dot(diffuseColor.rgb,vec3(1.)),.03),0.,1.6);
  #if NUM_DIR_LIGHTS>0
  vec3 Lc=directionalLights[0].color*.3183,Ld=directionalLights[0].direction;
  #else
  vec3 Lc=vec3(.3),Ld=vec3(0.,1.,0.);
  #endif
  vec3 hv=normalize(Ld+vd);
  if(po>6.5&&po<7.5){vec3 T=normalize(vTh-nv*dot(vTh,nv)+1e-5);
    float g=(texture2D(uDerau,vec2(uR*1.7+vS.x*.31,vG*.12)).g-.5)*.45;vec3 kv=normalize(vec3(-.25,.85,.55));vec3 hh=normalize(kv+vd);
    float a1=dot(normalize(T+nv*(.10+g*.55)),hv),a2=dot(normalize(T+nv*(-.12+g*.75)),hh);float s1=pow(sqrt(max(0.,1.-a1*a1)),90.),s2=pow(sqrt(max(0.,1.-a2*a2)),26.);float dl=smoothstep(-.35,.5,dot(nv,Ld));
    outgoingLight+=(vC1*.55+.06)*s1*Lc*dl*lit*1.5+vC1*s2*.62*(.30+.70*uSg0)*aoT*smoothstep(-.2,.6,nv.y+.3);outgoingLight+=vC1*pow(1.-nd,3.)*.35*(.3+.7*uSg0)*aoT;}
  else if(kulit){float nl=dot(nv,Ld);outgoingLight+=diffuseColor.rgb*(.05+.11*uSg0)*(.55+.45*nd);float bd=exp(-pow((nl-.10)/.30,2.));outgoingLight+=diffuseColor.rgb*vec3(.50,.14,.07)*bd*Lc*.30;float r=1.-nd;outgoingLight+=diffuseColor.rgb*vec3(.40,.13,.08)*r*r*(.3+.7*uSg0);
    float s=pow(saturate(dot(nv,hv)),26.)*.10+pow(saturate(dot(nv,normalize(vd+vec3(-.3,.7,.3)))),18.)*.035;outgoingLight+=vec3(1.,.95,.88)*s*(Lc*lit*1.6+.05*uSg0)*(1.+bibir*1.6)*(1.-uR*step(po,1.5));vec3 mn=diffuseColor.rgb*vec3(1.04,.93,.88)*(.62*uSg0+.10)*(.80+.20*nd)*mix(.72,1.,smoothstep(-.9,.35,nv.y));{vec3 e=vPb-vec3(uCe.x*sign(vPb.x),uCe.yz);float L=length(e)/uCe.w,kt=(1.-smoothstep(1.25,1.95,L))*smoothstep(.10,-.45,e.y/uCe.w)*step(po,1.5);mn*=1.+.42*kt;outgoingLight=max(outgoingLight,mix(vec3(0.),mn*1.25,kt));}outgoingLight=pow(pow(max(outgoingLight,vec3(0.)),vec3(3.))+pow(mn,vec3(3.)),vec3(.3333));}
  else if(kilap>.01){float s=pow(saturate(dot(nv,normalize(vd+vec3(-.35,.8,.45)))),60.);outgoingLight+=vec3(.55)*s*kilap*(.25+uSg0);}
  if(po<.5||(po>3.5&&po<6.5)||(po>8.5&&po<10.5)||(po>25.5&&po<26.5)){outgoingLight+=(cT*.55+.05)*pow(1.-nd,2.6)*.42*(.25+.75*uSg0)*aoT;}
  if((po>12.5&&po<19.5)||po>26.5){float nl=dot(nv,Ld),r=1.-nd;outgoingLight+=cT*(pow(r,2.2)*.62*(.25+.75*uSg0)*aoT+.06*uSg0);outgoingLight+=cT*vec3(1.05,.85,.70)*exp(-pow((nl-.05)/.32,2.))*Lc*.22;}
  outgoingLight=mix(outgoingLight,vec3(1.05)*(.35+.65*uSg0),nyala*.9);}`;
// bayangan di kulit dibuat ringan supaya wajah di bawah topi tetap terbaca
const LAMPU = 'float ringan=kulit?.52:po>1.5&&po<2.5?.45:0.;\n' + THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\([^;]*\)) : 1\.0;/g, 'directLight.color *= ( directLight.visible && receiveShadow ) ? mix( $1, 1.0, ringan ) : 1.0;');
// kelopak mata tidak pernah menembus bola mata; dijalankan setelah bentuk ekspresi
const KELOPAK = `#include <morphtarget_vertex>
  #ifdef USE_MORPHTARGETS
  if(aS.z<1.5||abs(aS.z-21.)<.4){vec3 ce=vec3(uCe.x*sign(position.x),uCe.yz),d=transformed-ce;float L=length(d),L0=length(position-ce);if(d.z>0.&&L0<uCe.w*1.6){float mn=aS.z>1.5?L0+uCe.w*.10*clamp(1.-uTutup,0.,1.):min(L0,uCe.w*1.045);if(L<mn)transformed=ce+d/L*mn;}}
  #endif`;
export function bahanTokoh(pal, M, o = {}) {
  const u = { uPal: { value: pal.map(c => W(c)) }, uKep: { value: new THREE.Vector4(M.hd, M.R, M.sk || .001, 0) }, uMt: { value: new THREE.Vector4(...M.mata) }, uCe: { value: new THREE.Vector4(...(M.ce || [0, 0, 0, 0])) }, uMata: { value: new THREE.Vector4(1, 0, 0, 0) }, uMul: { value: new THREE.Vector4(0, .6, .26, 0) }, uAlis: { value: new THREE.Vector4(0, 0, 0, 0) }, uIris: { value: W(o.iris || '#7a4a28') }, uTua: { value: o.tua || 0 }, uBintik: { value: o.bintik || 0 }, uEy: { value: new THREE.Vector2(...(M.ey || [0, 1])) }, uGerak: { value: 0 }, uTutup: { value: 1 }, uTopi: { value: 0 }, uMl: { value: V(...(M.mul || [-.555, .04, .235])) }, uRm: { value: null }, uBotak: { value: o.botak || 0 } }; u.uRm.value = u.uPal.value[6];
  const m = bahan({ nama: 'tokoh', warna: 0, tepi: .30, u, vp: `attribute vec4 aS;attribute float aT;varying vec3 vPb,vC1,vC2,vTh;varying vec4 vS;uniform vec3 uPal[13];uniform vec4 uKep,uMt,uAlis,uCe;uniform float uGerak,uTopi,uTutup;uniform vec4 uMata;uniform vec2 uEy;const mat3 TPR=${GLTOPI.R};`, vm: `
      if(uTopi>.5&&abs(aS.z-7.)<.4){vec3 ct=vec3(${GLTOPI.ct}),or=vec3(0.,uKep.x,0.);vec3 q=((transformed-or)/uKep.z-ct)*TPR;float k=smoothstep(-14.,6.,q.y),r=length(q.xz),y=clamp(q.y,0.,${GLTOPI.t})/${GLTOPI.t1};float mx=${GLTOPI.r}*sqrt(max(.02,1.-pow(y,2.6)));vec3 q2=vec3(q.xz*min(1.,mx/max(r,1.)),min(q.y,${GLTOPI.t2})).xzy;q=mix(q,q2,k);transformed=(TPR*q+ct)*uKep.z+or;}
      vTh=vec3(0.);if(abs(aS.z-7.)<.4){vec3 xt=normalize(cross(vec3(.001,1.,.001),normal)),yt=cross(normal,xt);vec3 th=xt*cos(aT*3.14159)+yt*sin(aT*3.14159);
#ifdef USE_SKINNING
th=(skinMatrix*vec4(th,0.)).xyz;
#endif
vTh=normalize((modelViewMatrix*vec4(th,0.)).xyz);}
      vPb=position;vS=vec4(aS.xyz,aS.w/255.);vC1=uPal[int(min(aS.x,12.)+.5)];vC2=uPal[int(min(aS.y,12.)+.5)];if(abs(aS.z-3.)<.4){float s=sign(position.x);vec2 c=vec2(uMt.x*uKep.y*s,uKep.x+uMt.y*uKep.y);vec2 d=position.xy-c;float a=-(s>0.?uAlis.z:uAlis.w)*s;transformed.xy=c+mat2(cos(a),sin(a),-sin(a),cos(a))*d+vec2(0.,(s>0.?uAlis.x:uAlis.y)*uKep.y);}
      if(abs(aS.z-19.)<.4){float sg=sign(position.x);vec3 c=vec3(uCe.x*sg,uCe.yz),ax=normalize(cross(vec3(0.,1.,0.),vec3(sin(uEy.x)*sg,0.,cos(uEy.x)))),d=transformed-c;float a=(1.-uMata.x)*1.30;transformed=c+d*cos(a)+cross(ax,d)*sin(a)+ax*dot(ax,d)*(1.-cos(a));}
      if(aS.z<.5||(aS.z>3.5&&aS.z<6.5)||(aS.z>8.5&&aS.z<12.5))transformed+=objectNormal*aG*(sin(uT*5.+position.x*9.+position.z*7.)*.010*(.4+uGerak));`, fp: 'uniform float uSg0;' + FP, fw: FW, fa: FA });
  const lama = m.onBeforeCompile; m.onBeforeCompile = s => { lama(s); s.vertexShader = s.vertexShader.replace('#include <normal_vertex>', THREE.ShaderChunk.normal_vertex.replace('normalize( transformedNormal )', 'transformedNormal/max(length(transformedNormal),1e-4)')); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('vec3 normal = normalize( vNormal );', 'vec3 nq=vNormal;if(dot(nq,nq)<1e-4)nq=normalize(vViewPosition);vec3 normal=normalize(nq);')); s.vertexShader = s.vertexShader.replace('#include <morphtarget_vertex>', KELOPAK); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', LAMPU); }; u.uSg0 = USG; return m;
}
export const USG = { value: 1 };
// ---------- pose
const NB = 21, IND = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 0, 13, 14, 3, 6, 17, 9, 19];
export class Pose { constructor() { this.a = new Float32Array(44); } salin(p) { this.a.set(p.a); return this; } }
// indeks: pinggul geser(0-2) putar(3-5), perut(6-8), dada(9-11), kepala(12-14), tangan kiri xyz(15-17) kanan(18-20) dalam ruang badan, kutub siku kiri(21) kanan(22), kaki kiri xyz(23-25) putar(26), kanan(27-29)(30), putar tangan kiri(31-33) kanan(34-36), alat: pegangan xyz(37-39) arah pitch yaw(40,41) guling(42)
export const I = { gx: 0, gy: 1, gz: 2, px: 3, py: 4, pz: 5, tx: 6, ty: 7, tz: 8, dx: 9, dy: 10, dz: 11, kx: 12, ky: 13, kz: 14, L: 15, R: 18, sL: 21, sR: 22, fL: 23, fR: 27, hL: 31, hR: 34, al: 37, ap: 40, ay: 41, ar: 42 };
const _v = Array.from({ length: 24 }, () => V()), _q = Array.from({ length: 24 }, Q), _e = new THREE.Euler(0, 0, 0, 'YXZ'), SX = V(1, 0, 0), SY = V(0, 1, 0), SZ = V(0, 0, 1);
const eul = (q, x, y, z) => q.setFromEuler(_e.set(x, y, z, 'YXZ'));
// ujung tumit dan ujung sepatu (z) dari jala tokoh
const ukurSol = g => { const p = g.attributes.position, z = []; for (let i = 0; i < p.count; i++) if (p.getY(i) < .02) z.push(p.getZ(i)); z.sort((a, b) => a - b); return z.length ? [z[z.length * .06 | 0], z[z.length * .94 | 0]] : [-.05, .12]; };
// badan klip yang terlalu membungkuk ditegakkan, kepala tetap memandang ke depan (radian)
const TEGAK = { jalan: .17, jalanresmi: .15, jalanbawa: .06, jalanriang: -.08, lariputri: .16, joging: .40, lari: .52 }, _tg = new Map(); const tegak = (p, k) => { if (!_tg.size) for (const n in TEGAK) if (KLIP[n]) _tg.set(KLIP[n], TEGAK[n]); const a = _tg.get(k); if (a) { putar(p, 1, -a * .6, 0, 0); putar(p, 2, -a * .4, 0, 0); putar(p, 3, a * .85, 0, 0); } return p; };
// tinggi tanah di titik (x, z) untuk telapak; diisi game
export const TANAH = { f: null };
export class Orang {
  constructor(nama, o = SIFAT[nama] || {}) {
    this.nama = nama; const M = this.M = META[nama]; this.grup = new THREE.Group(); this.bahan = bahanRupa(M); this.u = this.bahan.userData.u;
    this.tulang = new Float32Array(12 * 12 * 4); this.tex = new THREE.DataTexture(this.tulang, 12, 12, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true; this.skel = { bones: [], boneMatrices: this.tulang, boneTexture: this.tex, boneInverses: [], update() { }, dispose() { } };
    this.piv = M.piv.map(p => V(...p)); this.P = this.piv.map(p => p.clone()); this.Q = this.piv.map(Q); this.kulit = [this.pasang(nama)]; this.sol = M.sol ||= ukurSol(GEO[nama]); this.kepala = GEO[nama + '_k'] ? this.pasang(nama + '_k') : null; this.jauh = GEO[nama + '_j'] ? this.pasang(nama + '_j') : null; if (this.jauh) this.jauh.visible = false; this.gg = [0, 0]; this.pose = new Pose(); this.HP = M.hp - M.ak; for (const k of ['p', 'akhir', 'beku', '_pl', '_pb', '_pc']) this[k] = new Float32Array(NP); this.tr = 1; this.trD = .2; this.nomor = 0; this.tg = 4 + Math.random() * 8; this.fase = hash(nama.length * 7, nama.charCodeAt(0)) * 6; this.t = this.fase * 3; this.v = 0; this.condong = 0; this.belok = 0; this.w = 0; this.aksi = null; this.ka = 0; this.rb = [0, 0, 0, 0]; this.kedip = 2; this.buka = 1; this.lk = [0, 0, 0, 0]; this.rasa = 'biasa'; this.bic = 0; this.ucap = 0; this.skala = o.skala || 1; this.grup.scale.setScalar(this.skala); this.alat = null; this.sifat = { bungkuk: 0, diam: 'diam2', jalan: nama.startsWith('pemainP') ? 'jalanputri' : 'jalanresmi', lari: 'lariputri', iseng: ['gerakkaki', 'dengar', 'lipattangan'], ...(o.sifat || {}) }; this.langkah(.001); if (o.topi) this.pakaiTopi(o.topi);
  }
  pasang(n) { const m = new THREE.SkinnedMesh(GEO[n], this.bahan); m.bindMode = 'detached'; m.skeleton = this.skel; m.boundingSphere = new THREE.Sphere(V(0, .8, 0), 1.7); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = true; this.grup.add(m); return m; }
  // jenis: 'jerami', 'peci', atau kosong
  pakaiTopi(jenis) { if (this.topi) this.grup.remove(this.topi); this.topi = null; this.u.uTq.value.x = 0; if (!jenis) return; const m = this.topi = buatTopi(this.nama, jenis), d = m.userData; this.u.uTp.value.set(d.p.x, d.p.y, d.p.z, d.a); this.u.uTq.value.set(...d.u); this.grup.add(m); }
  // jarak kamera menentukan jala lengkap atau jala ringan
  lod(d) { if (!this.jauh) return; const j = this.jauh.visible ? d > 13 : d > 15; if (j === this.jauh.visible) return; this.jauh.visible = j; for (const k of this.kulit) k.visible = !j; if (this.kepala) this.kepala.visible = !j; }
  mainkan(nama, o = {}) {
    const a = KL[nama] || AKSI[nama]; if (!a) return; const L = a.k && (Array.isArray(a.k) ? a.k : [a.k]), k = L && KLIP[L[(this.urut = (this.urut || 0) + 1) % L.length]], [p, q] = a.r || [0, 1], d = o.d ?? a.d ?? k.d * (q - p) / (a.laju || 1);
    this.aksi = { n: nama, D: a, k, p, q, f: a.f, d, ulang: o.ulang ?? a.ulang ?? false, kena: a.kena ?? .5, t: 0, sudah: 0, saat: o.saat, usai: o.usai, x: o.x || {}, id: ++this.nomor };
  }
  henti() { if (this.aksi) this.aksi.ulang = false, this.aksi.t = Math.max(this.aksi.t, this.aksi.d); }
  // kaki dan badan untuk gerak yang dihitung (memancing, menyapu, melukis, mengelus)
  diamIK(a) { const M = this.M, t = this.t, n0 = sin(t * 1.7), n1 = sin(t * .63 + 1); a.fill(0); a[I.gy] = -.012 - .004 * n0; a[I.gx] = n1 * .013; a[I.pz] = -n1 * .035; a[I.tx] = .012 * n0; a[I.tz] = n1 * .03; a[I.kz] = sin(t * .41) * .03; for (let i = 0; i < 2; i++) { const o = i ? I.fR : I.fL; a[o] = (i ? -1 : 1) * M.hw * 1.1; a[o + 1] = M.ak; a[o + 2] = i ? -.018 : .022; this.fk(a, i, .05, .18, .22); } }
  // letak pergelangan dari sudut bahu (maju, keluar) dan tekukan siku; ditulis di ruang badan (sebelum putaran dada)
  fk(a, i, maju, luar, tekuk) { const M = this.M, sd = i ? -1 : 1, o = i ? I.R : I.L, cz = sin(maju), cy = -cos(maju), x = sd * sin(luar), k = cos(luar); const ex = x * M.al, ey = cy * k * M.al, ez = cz * k * M.al, b = maju + tekuk, x2 = sd * sin(luar * .4 - tekuk * .10), y2 = -cos(b), z2 = sin(b); a[o] = sd * M.sw + ex + x2 * M.fl; a[o + 1] = M.sh - .025 + ey + y2 * M.fl; a[o + 2] = ez + z2 * M.fl; }
  lt(a, i, x, y, z, s = 0) { const o = i ? I.R : I.L; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[i ? I.sR : I.sL] = s; }
  // gerak dasar dari klip: diam, jalan, lari kecil, lari, duduk, naik kuda. Hasil: kunci sumber gerak
  dasarKlip(o, dt, s) {
    const S = this.sifat, A = this.aksi, vn = this.v / this.skala / this.HP;
    if (s.kuda) { contoh(KLIP.kuda, this.t, o); const k = s.kudaA || 0, c = jepit((s.kudaV || 0) / 8); o[65] += sin(k * 2) * (.03 + .10 * c); putar(o, 1, .06 + c * .30 + .06 * sin(k * 2 + .6), 0, 0); putar(o, 3, -c * .24, 0, 0); return 'kuda'; }
    if (s.duduk) { const b = A?.n === 'bicara'; contoh(b ? KLIP.dudukbicara : KLIP.duduk, this.t, o); o[65] = ((s.duduk + .055) / this.skala - this.M.hp) / this.HP; if (this.goyangKaki) for (const i of [11, 14]) putar(o, i, .22 * sin(this.t * 3.2 + (i > 12 ? PI : 0)), 0, 0); return b ? 'dudukb' : 'duduk'; }
    if (s.tidur) { contoh(KLIP.tidur, this.t, o); return 'tidur'; }
    const jl = halus(.04, .9, vn); let kn = 'jalan';
    if (jl < 1) { let k = KLIP[S.diam], t = this.t; const g = this.gk; if (g) { g.t += dt; if (g.t > g.k.d || vn > .2 || A) { this.gk = null; } else { k = g.k; t = g.t; } } else if (!A && vn < .05) { this.tg -= dt; if (this.tg < 0) { this.tg = 7 + Math.random() * 9; const L = S.iseng; this.gk = { k: KLIP[L[Math.random() * L.length | 0]], t: 0 }; } } contoh(k, t, o); kn = 'diam' + (g ? g.k.o : ''); }
    if (jl > 0) {
      const bw = s.bawa ? 'jalanbawa' : S.jalan, a = KLIP[bw], b = KLIP.lariputri, c = KLIP[S.lari], w1 = s.bawa ? 0 : halus(2.3, 4.4, vn), w2 = s.bawa ? 0 : halus(6.6, 9.2, vn), R = 1.22, lj = this.ukurLangkah(a, R), lk = campur(lj * Math.pow(this.ukurLangkah(b, 1) / lj, w1), this.ukurLangkah(c, 1), w2);
      this.fase += vn * dt / lk * TAU; const f = this.fase / TAU, P = this._pl;
      if (w1 < 1) { contoh(a, (f + a.f) * a.d, P); for (const i of LEBAR) lebih(P, i, R); tegak(P, a); if (w1 > 0) baur(P, tegak(contoh(b, (f + b.f) * b.d, this._pb), b), w1); } else tegak(contoh(b, (f + b.f) * b.d, P), b);
      if (w2 > 0) baur(P, tegak(contoh(c, (f + c.f) * c.d, this._pb), c), w2); this.udara = w1; if (jl < 1) baur(o, P, jl); else o.set(P); if (jl > .5) kn = 'jalan';
    } else this.udara = 0;
    return kn;
  }
  // panjang satu putaran langkah (satuan tinggi pinggul) menurut kaki tokoh ini, supaya telapak tidak meluncur
  ukurLangkah(k, R) {
    const C = this.M.lk ||= new Map(); let v = C.get(k); if (v) return v; const pv = this.piv, M = this.M, p = new Float32Array(NP), N = 96, q = _q[6], r = _q[7], T = _v[13], X = _v[14], L = []; let sm = 0, n = 0;
    for (let i = 0; i <= N; i++) { contoh(k, i / N * k.d * .99999, p); if (R !== 1) for (const j of LEBAR) lebih(p, j, R); const S = []; for (const b of [10, 13]) { q.set(p[0], p[1], p[2], p[3]); T.copy(pv[b]).sub(pv[0]).applyQuaternion(q); T.z += p[66] * this.HP; T.y += p[65] * this.HP; for (let j = b; j < b + 3; j++) { q.multiply(r.set(p[j * 4], p[j * 4 + 1], p[j * 4 + 2], p[j * 4 + 3])); if (j < b + 2) T.add(X.copy(pv[j + 1]).sub(pv[j]).applyQuaternion(q)); } for (const z of this.sol) { X.set(0, -M.ak, z).applyQuaternion(q).add(T); S.push(X.y, X.z); } } L.push(S); }
    const y0 = Math.min(...L.map(S => Math.min(S[0], S[2], S[4], S[6]))); for (let i = 1; i <= N; i++) { const A = L[i - 1], B = L[i], y = Math.min(B[0], B[2], B[4], B[6]); if (y < y0 + .052 * this.HP) for (let j = 0; j < 8; j += 2) if (B[j] < y + .018 * this.HP) { const d = A[j + 1] - B[j + 1]; if (d > 0) { sm += d; n++; } } }
    v = jepit(sm / Math.max(1, n) * N / this.HP, k.v * k.d * .4, k.v * k.d * 1.45); C.set(k, v); return v;
  }
  langkah(dt, s = {}) {
    dt = Math.min(dt, .1); this.t += dt; const v = s.v || 0; this.condong = redam(this.condong, jepit((v - this.v) / Math.max(dt, .001) * .06, -1, 1), 6, dt); this.v = redam(this.v, v, 14, dt); if (this.v < .01) this.v = 0; this.belok = redam(this.belok, jepit((s.belok || 0) * .35, -1, 1), 7, dt); this.kudaK = s.kuda ? 1 : 0;
    const p = this.p; let kn = this.dasarKlip(p, dt, s); const A = this.aksi, diam = this.v < .25 && !s.duduk && !s.kuda; this.alatK = 0; this.ikAlat = 0;
    if (A) {
      A.t += dt; if (!A.sudah && A.t / A.d >= A.kena) { A.sudah = 1; A.saat?.(); }
      if (A.t >= A.d) { if (A.ulang) { A.t -= A.d; A.sudah = 0; const L = A.D.selang && (SELANG[this.rasa] || A.D.selang); if (L && Math.random() < .6) { const n = L[Math.random() * L.length | 0]; A.k = KLIP[n]; A.d = A.k.d * (A.D.selangD || 1); A.id = ++this.nomor; } else if (Array.isArray(A.D.k)) { A.k = KLIP[A.D.k[Math.random() * A.D.k.length | 0]]; A.d = A.k.d * (A.q - A.p) / (A.D.laju || 1); A.id = ++this.nomor; } } else { this.aksi = null; A.usai?.(); } }
      if (this.aksi === A && kn !== 'dudukb') {
        const k = jepit(A.t / A.d), T = A.D.topeng ? A.D.topeng : diam ? null : ATAS, q = this._pb; if (A.k) { contoh(A.k, (A.p + (A.q - A.p) * k) * A.k.d, q); if (A.D.ubah) A.D.ubah(q, k, this); } else { const a = this.pose.a; this.diamIK(a); A.f(a, k, this, A.x); this.dariIK(a, q); this.ikAlat = 1; }
        baur(p, q, 1, T); this.udara = A.D.udara || 0; this.alatK = 1; kn = 'a' + A.id;
      }
    }
    // pergantian gerak: pose lama dibekukan lalu dilebur, jadi tidak pernah ada lompatan
    if (kn !== this.kn) { if (this.kn) { this.beku.set(this.akhir); this.tr = 0; this.trD = A && this.aksi === A ? A.D.masuk || .20 : kn === 'jalan' ? .16 : .30; this.duduk0 = 0; } this.kn = kn; } if (this.tr < 1) { this.tr = Math.min(1, this.tr + dt / this.trD); const e = halus(0, 1, this.tr); if (e < 1) { const b = this._pc; b.set(this.beku); baur(b, p, e); p.set(b); } } this.akhir.set(p);
    // napas, condong, dan pandangan ditambahkan di atas klip
    const S = this.sifat, n0 = sin(this.t * 1.9), jl = jepit(this.v * 2), c = this.condong, L = this.lk; putar(p, 1, S.bungkuk * .16 + c * .10 * jl, 0, -this.belok * .09 * jl); putar(p, 2, S.bungkuk * .14 - .014 * n0 * (1 - jl), 0, -this.belok * .05 * jl); p[68] += .012 * n0; p[71] += .012 * n0; putar(p, 3, -S.bungkuk * .22 + .008 * n0, 0, -this.belok * .07 * jl);
    let lx = 0, ly = 0; if (s.lihat) { const g = this.grup, dx = s.lihat.x - g.position.x, dz = s.lihat.z - g.position.z, dy = s.lihat.y - (g.position.y + this.M.hd * this.skala), r = g.rotation.y, q = Math.atan2(dx, dz) - r, y = Math.atan2(sin(q), cos(q)); if (abs(y) < 2.0) { lx = jepit(y, -1.15, 1.15); ly = jepit(-Math.atan2(dy, Math.hypot(dx, dz)), -.5, .5); } } else { this.lirik = (this.lirik || 0) - dt; if (this.lirik < 0) { this.lirik = 1.2 + Math.random() * 3; this.lx = (Math.random() - .5) * (this.v > .3 ? .2 : .8); this.ly = (Math.random() - .5) * .2; } lx = this.lx || 0; ly = this.ly || 0; }
    L[0] = redam(L[0], lx * .72, 5, dt); L[1] = redam(L[1], ly * .7, 5, dt); L[2] = redam(L[2], jepit((lx - L[0]) * .8, -.34, .34), 16, dt); L[3] = redam(L[3], jepit((L[1] - ly) * .8, -.25, .25), 16, dt); putar(p, 1, 0, L[0] * .10, 0); putar(p, 2, 0, L[0] * .14, 0); putar(p, 3, L[1], L[0] * .76, L[0] * .10);
    this.wajah(dt, s); this.susun(dt, s); return this;
  }
  // wajah versi 4: tiap rasa adalah campuran bentuk; kedip, lirik, dan bicara ditumpuk di atasnya
  wajah(dt, s) {
    const R = RASA4[this.rasa] || RASA4.biasa, F = this.f4 ||= {}, I_ = this.kepala?.morphTargetInfluences, mi = META[this.nama + '_k']?.mi, k = 1 - Math.exp(-dt * 9), t = this.t; if (!I_ || !mi) return; for (const n of BENTUK) F[n] = (F[n] || 0) + ((R[n] || 0) - (F[n] || 0)) * k;
    this.kedip -= dt; if (this.kedip < 0) this.kedip = Math.random() < .16 ? .34 : 1.8 + Math.random() * 3.4; const x = this.kedip, kd = x < .20 ? x > .12 ? halus(.20, .12, x) : halus(0, .12, x) : 0, tid = s.tidur ? 1 : 0;
    const vo = this.vokal, vb = vo?.buka || 0; this.ucap = redam(this.ucap, vo ? jepit(vb * 2.2) : this.bic > 0 ? 1 : 0, vo ? 20 : 12, dt); if (this.bic > 0) this.bic -= dt; this.vb = redam(this.vb || 0, vb, 24, dt);
    const bk = (vo ? this.vb * .80 : this.ucap * (.18 + .42 * abs(sin(t * 12.1)) * abs(sin(t * 4.7 + 1)))) + (this.nganga || 0); this.nganga = 0; const u = this.ucap, ln = .5 + .5 * sin(t * 8.3 + 2) * sin(t * 3.1), ds = vo?.desis || 0;
    const L = this.lk, ly = L[3], tr = Math.max(0, ly) * .8, S = (n, v) => { I_[mi[n]] = v; };
    for (const n in mi) S(n, F[n]); S('buka', jepit(F.buka * (1 - u * .6) + bk)); S('moncong', jepit(F.moncong + u * ln * .42 * (1 - ds))); S('gigi', F.gigi * (1 - u * .55) + u * (.16 + .20 * ds)); S('senyum', F.senyum * (1 - u * .30)); S('rapat', F.rapat + (vo && vb < .06 ? u * .5 : 0)); S('alisNaik', F.alisNaik + u * .16 * jepit(sin(t * 2.3) + .3) + Math.max(0, -ly) * .5);
    this.u.uMata.value.set((1 + F.lebar * .16 * (1 - kd)) * (1 - Math.max(jepit(F.kedip + tr, 0, .85), kd, tid)), L[2], L[3], F.picing * (1 - kd)); this.u.uGerak.value = this.v * .8;
  }
  // pose IK (ruang badan) menjadi 16 putaran lokal
  dariIK(a, out) {
    const P = this.P, q = this.Q, pv = this.piv, M = this.M; P[0].set(pv[0].x + a[0], pv[0].y + a[1], pv[0].z + a[2]); eul(q[0], a[3], a[4], a[5]);
    const anak = (i, x, y, z) => { const p = IND[i]; q[i].copy(q[p]).multiply(eul(_q[0], x, y, z)); P[i].copy(pv[i]).sub(pv[p]).applyQuaternion(q[p]).add(P[p]); }; anak(1, a[6], a[7], a[8]); anak(2, a[9], a[10], a[11]); anak(3, a[12], a[13], a[14]);
    for (let i = 0; i < 2; i++) { const o = i ? I.R : I.L, h = i ? I.hR : I.hL; const T = _v[0].set(a[o], a[o + 1], a[o + 2]); T.sub(pv[2]).applyQuaternion(q[2]).add(P[2]); this.lenganIK(i, T, a[i ? I.sR : I.sL]); q[i ? 9 : 6].copy(q[i ? 8 : 5]).multiply(eul(_q[3], a[h], a[h + 1], a[h + 2])); }
    for (let i = 0; i < 2; i++) { const b = i ? 13 : 10, o = i ? I.fR : I.fL; P[b].copy(pv[b]).sub(pv[0]).applyQuaternion(q[0]).add(P[0]); this.kakiIK(i, _v[0].set(a[o], a[o + 1], a[o + 2]), a[I.py] * .5); q[b + 2].setFromAxisAngle(SX, a[o + 3]); }
    for (let i = 0; i < 16; i++) { const o = i * 4, w = i ? _q[5].copy(q[IND[i]]).conjugate().multiply(q[i]) : q[0]; out[o] = w.x; out[o + 1] = w.y; out[o + 2] = w.z; out[o + 3] = w.w; } out.fill(0, 64); out[64] = a[0] / this.HP; out[65] = a[1] / this.HP; out[66] = a[2] / this.HP; return out;
  }
  // lengan mengejar titik T (ruang tokoh); sk = seberapa jauh siku keluar
  lenganIK(i, T, sk) {
    const M = this.M, P = this.P, q = this.Q, pv = this.piv, b = i ? 7 : 4, sd = i ? -1 : 1, S = P[b]; S.copy(pv[b]).sub(pv[2]).applyQuaternion(q[2]).add(P[2]); const d = _v[1].copy(T).sub(S); let L = d.length(); const l1 = M.al, l2 = M.fl, mx = (l1 + l2) * .995; if (L > mx) L = mx; if (L < abs(l1 - l2) + .02) L = abs(l1 - l2) + .02; d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pol = _v[2].set(sd * (.35 + sk), -.55, -.75).applyQuaternion(q[2]); pol.addScaledVector(d, -pol.dot(d)).normalize(); const E = _v[3].copy(S).addScaledVector(d, x).addScaledVector(pol, h), W2 = _v[4].copy(S).addScaledVector(d, L), bd = _v[5].set(sd * .6428, -.766, 0), u1 = _v[6].copy(E).sub(S).normalize(), u2 = _v[7].copy(W2).sub(E).normalize();
    q[b].setFromUnitVectors(_v[8].copy(bd).applyQuaternion(q[2]), u1).multiply(q[2]); q[b + 1].setFromUnitVectors(_v[8].copy(bd).applyQuaternion(q[b]), u2).multiply(q[b]); P[b + 1].copy(E); P[b + 2].copy(W2);
  }
  kakiIK(i, T, put = 0) {
    const P = this.P, q = this.Q, pv = this.piv, b = i ? 13 : 10, S = P[b], d = _v[1].copy(T).sub(S), l1 = pv[b].y - pv[b + 1].y, l2 = pv[b + 1].y - pv[b + 2].y; let L = d.length(); const mx = (l1 + l2) * .999; if (L > mx) L = mx; if (L < .08) L = .08; d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pol = _v[2].set((i ? -1 : 1) * .12, 0, 1); pol.addScaledVector(d, -pol.dot(d)).normalize(); const E = _v[3].copy(S).addScaledVector(d, x).addScaledVector(pol, h), W2 = _v[4].copy(S).addScaledVector(d, L), dn = _v[5].set(0, -1, 0), u1 = _v[6].copy(E).sub(S).normalize(), u2 = _v[7].copy(W2).sub(E).normalize();
    q[b].setFromUnitVectors(_v[8].copy(dn).applyQuaternion(_q[4].setFromAxisAngle(SY, put)), u1).multiply(_q[4]); q[b + 1].setFromUnitVectors(_v[8].copy(dn).applyQuaternion(q[b]), u2).multiply(q[b]); P[b + 1].copy(E); P[b + 2].copy(W2);
  }
  // rangka akhir dari pose lokal: kaki menapak, rambut berayun, alat di tangan, lalu matriks tulang
  susun(dt = 0, s = {}) {
    const p = this.p, P = this.P, q = this.Q, pv = this.piv, M = this.M, HP = this.HP; P[0].set(pv[0].x + p[64] * HP, pv[0].y + p[65] * HP, pv[0].z + p[66] * HP); q[0].set(p[0], p[1], p[2], p[3]);
    for (let i = 1; i < 16; i++) { const r = IND[i], o = i * 4; q[i].set(p[o], p[o + 1], p[o + 2], p[o + 3]).premultiply(q[r]); const V1 = P[i].copy(pv[i]).sub(pv[r]); if (i === 4 || i === 7) { const k = i === 4 ? 67 : 70; V1.x += p[k] * M.sw; V1.y += p[k + 1] * M.sw; V1.z += p[k + 2] * M.sw; } V1.applyQuaternion(q[r]).add(P[r]); }
    // titik terendah tapak (tumit dan ujung) menempel tanah
    if (!s.kuda && !s.duduk && !s.tidur) { let y = 9; for (const b of [12, 15]) for (const z of this.sol) y = Math.min(y, _v[0].set(0, -M.ak, z).applyQuaternion(q[b]).y + P[b].y); const k = y < 0 ? 1 : 1 - (this.udara || 0), c = -y * k; this.nk = dt > 0 ? redam(this.nk || 0, c, c > (this.nk || 0) ? 40 : 14, dt) : c; for (let i = 0; i < 16; i++) P[i].y += this.nk; } else this.nk = 0;
    this.kunciTapak(dt, s);
    const anak = (i, x, y, z) => { const r = IND[i]; q[i].copy(q[r]).multiply(eul(_q[0], x, y, z)); P[i].copy(pv[i]).sub(pv[r]).applyQuaternion(q[r]).add(P[r]); };
    { const r = this.rb, y = P[3].y, vy = dt > 0 ? jepit((y - (this.yk ?? y)) / dt, -2, 2) : 0; this.yk = y; const f = _v[0].set(0, 0, 1).applyQuaternion(q[3]), dg = Math.asin(jepit(f.y, -1, 1)), sm = _v[1].set(1, 0, 0).applyQuaternion(q[3]).y, kx = jepit(this.condong * .5 + (this.v + (s.kudaV || 0) * .6) * .07 - vy * .28 + dg * .6, -.25, .8), kz = -this.belok * .35 - sm * .8; if (dt > 0) { const n = dt > .034 ? 3 : 1, h = dt / n; for (let i = 0; i < n; i++) { r[2] += ((kx - r[0]) * 80 - r[2] * 8) * h; r[3] += ((kz - r[1]) * 80 - r[3] * 8) * h; r[0] = jepit(r[0] + r[2] * h, -.5, 1.0); r[1] = jepit(r[1] + r[3] * h, -.7, .7); } } anak(16, r[0], 0, r[1]); }
    const al = this.alat, vis = al && (this.alatK > 0 && !this.aksi?.D.kosong || this.genggam) && !this.simpanAlat, D2 = al?.userData.dua && this.alatK > 0;
    // tangan kiri memegang batang alat dua tangan
    if (vis) { const T = al.position, d = _v[11]; if (this.ikAlat && D2) { const a = this.pose.a; T.set(a[I.al], a[I.al + 1], a[I.al + 2]); this.arahAlat(d); al.quaternion.setFromUnitVectors(SY, d); al.rotateY(a[I.ar]); } else { this.titikTangan(1, T); if (this.ikAlat) { this.arahAlat(d); al.quaternion.setFromUnitVectors(SY, d); al.rotateY(this.pose.a[I.ar]); } else { const D = this.aksi?.D, g = D?.pegang || PG; if (D?.arah) { const [u, w] = D.arah(jepit(this.aksi.t / this.aksi.d)); d.set(sin(u) * sin(w), cos(u), sin(u) * cos(w)); } else d.set(-.6428 * g[0], -.766 * g[0], 1).normalize().applyQuaternion(q[9]); if (D2 && !D?.arah) { const k = this.titikTangan(0, _v[12]).sub(T); const l = k.length(); if (l > .05) d.lerp(k.multiplyScalar((g[2] || 1) / l), g[3] ?? .9).normalize(); } al.quaternion.setFromUnitVectors(SY, d); al.rotateY(g[1]); } } }
    if (al) al.visible = !!vis;
    { const pg = vis ? 1 : this.jariK || 0, k = dt > 0 ? 1 - Math.exp(-dt * 14) : 1; this.gg[0] += (Math.max(p[73], D2 && vis ? 1 : 0) - this.gg[0]) * k; this.gg[1] += (Math.max(p[74], pg) - this.gg[1]) * k; } for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, g = this.gg[i]; anak(17 + i * 2, 0, 0, sd * g * 1.02); anak(18 + i * 2, 0, 0, sd * g * 1.25); }
    if (this.topi) { const d = this.topi.userData; this.topi.position.copy(d.p).sub(pv[3]).applyQuaternion(q[3]).add(P[3]); this.topi.quaternion.copy(q[3]).multiply(d.q); }
    const T = this.tulang; for (let i = 0; i < NB; i++) { const Qx = q[i], x = Qx.x, y = Qx.y, z = Qx.z, w = Qx.w, p = P[i], c = pv[i], x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2, m0 = 1 - yy - zz, m1 = xy + wz, m2 = xz - wy, m4 = xy - wz, m5 = 1 - xx - zz, m6 = yz + wx, m8 = xz + wy, m9 = yz - wx, m10 = 1 - xx - yy, o = i * 16; T[o] = m0; T[o + 1] = m1; T[o + 2] = m2; T[o + 3] = 0; T[o + 4] = m4; T[o + 5] = m5; T[o + 6] = m6; T[o + 7] = 0; T[o + 8] = m8; T[o + 9] = m9; T[o + 10] = m10; T[o + 11] = 0; T[o + 12] = p.x - m0 * c.x - m4 * c.y - m8 * c.z; T[o + 13] = p.y - m1 * c.x - m5 * c.y - m9 * c.z; T[o + 14] = p.z - m2 * c.x - m6 * c.y - m10 * c.z; T[o + 15] = 1; } this.tex.needsUpdate = true;
  }
  // telapak yang menapak terkunci di tanah dan mengikuti tinggi tanah di bawahnya; lutut menyesuaikan
  kunciTapak(dt, s) {
    const P = this.P, q = this.Q, M = this.M, g = this.grup, K = this.kt ||= [0, 1].map(() => ({ j: -1, x: 0, z: 0, ox: 0, oz: 0, oy: 0 })), on = dt > 0 && !s.kuda && !s.duduk && !s.tidur && !this.jauh?.visible; if (!on) { for (const k of K) { k.j = -1; k.ox = k.oz = k.oy = 0; } this.nt = 0; return; }
    const sk = this.skala, c = Math.cos(g.rotation.y) * sk, n = Math.sin(g.rotation.y) * sk, gx = g.position.x, gy = g.position.y, gz = g.position.z, jl = this.v > .05, mx = .20 * this.HP, H = TANAH.f; let tr = 0;
    for (let i = 0; i < 2; i++) {
      const b = i ? 15 : 12, k = K[i]; let j = -1, y = .033 * this.HP, sx = 0, sz = 0; for (let t = 0; t < 2; t++) { const T = _v[0].set(0, -M.ak, this.sol[t]).applyQuaternion(q[b]).add(P[b]); if (T.y < y) { y = T.y; j = t; sx = T.x; sz = T.z; } }
      const mundur = (P[b].z - (k.z0 ?? P[b].z)) / dt < .9 * this.v / sk; k.z0 = P[b].z; if (jl && j >= 0 && mundur) { const wx = gx + c * sx + n * sz, wz = gz - n * sx + c * sz, a = c * k.ox + n * k.oz, d = c * k.oz - n * k.ox; if (j !== k.j) { k.j = j; k.x = wx + a; k.z = wz + d; } const dx = (k.x - wx) / (sk * sk), dz = (k.z - wz) / (sk * sk); let ox = c * dx - n * dz, oz = n * dx + c * dz; const l = Math.hypot(ox, oz); if (l > mx) { ox *= mx / l; oz *= mx / l; k.x = wx + c * ox + n * oz; k.z = wz + c * oz - n * ox; } k.ox = ox; k.oz = oz; } else { k.j = -1; const e = Math.exp(-dt * 11); k.ox *= e; k.oz *= e; }
      const px = P[b].x + k.ox, pz = P[b].z + k.oz, h = H ? jepit((H(gx + c * px + n * pz, gz - n * px + c * pz, gy) - gy) / sk, -.24, .24) : 0; k.oy = redam(k.oy, h, 22, dt); tr = Math.min(tr, k.oy);
    }
    this.nt = redam(this.nt || 0, tr, 16, dt); if (Math.abs(this.nt) > 5e-4) for (let i = 0; i < 16; i++) P[i].y += this.nt;
    for (let i = 0; i < 2; i++) { const k = K[i], x = k.ox, z = k.oz, y = k.oy - this.nt; if (x * x + y * y + z * z > 1e-6) this.geserKaki(i, x, y, z); }
  }
  // geser pergelangan kaki, lutut tetap di bidang tekuknya, arah telapak tidak berubah
  geserKaki(i, x, y, z) {
    const P = this.P, q = this.Q, b = i ? 13 : 10, S = P[b], E = P[b + 1], W3 = P[b + 2], u = _v[0].copy(E).sub(S), w = _v[1].copy(W3).sub(E), l1 = u.length(), l2 = w.length(), d = _v[2].copy(W3).sub(S); d.x += x; d.y += y; d.z += z; let L = d.length(); const f = _v[3].set(0, 0, .15).applyQuaternion(q[b]).add(u); d.multiplyScalar(1 / L); L = jepit(L, Math.abs(l1 - l2) + .02, (l1 + l2) * .9995); f.addScaledVector(d, -f.dot(d)).normalize();
    const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); E.copy(S).addScaledVector(d, a).addScaledVector(f, h); W3.copy(S).addScaledVector(d, L); q[b].premultiply(_q[0].setFromUnitVectors(u.normalize(), _v[4].copy(E).sub(S).normalize())); q[b + 1].premultiply(_q[0].setFromUnitVectors(w.normalize(), _v[4].copy(W3).sub(E).normalize()));
  }
  arahAlat(v) { const a = this.pose.a, p = a[I.ap], y = a[I.ay]; return v.set(sin(p) * sin(y), cos(p), sin(p) * cos(y)); }
  titikTangan(i, v) { const b = i ? 9 : 6, sd = i ? -1 : 1; return v.set(sd * .6428 * .045, -.766 * .045, 0).applyQuaternion(this.Q[b]).add(this.P[b]); }
  titikKepala(v) { v.set(0, this.M.R * .8, 0).applyQuaternion(this.Q[3]).add(this.P[3]); return v.multiplyScalar(this.skala).applyAxisAngle(SY, this.grup.rotation.y).add(this.grup.position); }
}
const BENTUK = ['kedip', 'picing', 'lebar', 'senyum', 'murung', 'buka', 'gigi', 'moncong', 'rapat', 'alisNaik', 'alisTurun', 'alisSedih'];
export const RASA4 = { biasa: { senyum: .22 }, senang: { senyum: .88, gigi: .22, picing: .22, alisNaik: .30, buka: .36 }, tawa: { senyum: .85, gigi: .7, buka: .55, picing: .50, kedip: .06, alisNaik: .35 }, kaget: { lebar: .8, alisNaik: .95, buka: .85, moncong: .45, senyum: -.25 }, sedih: { alisSedih: 1, murung: .85, kedip: .14 }, kesal: { alisTurun: .95, murung: .55, rapat: .25, picing: .28 }, pikir: { alisTurun: .30, alisNaik: .25, moncong: .22, picing: .20 }, malu: { senyum: .55, alisSedih: .55, kedip: .22, picing: .2 }, lelah: { kedip: .38, alisSedih: .5, murung: .3, buka: .08 }, usaha: { alisTurun: .7, gigi: .35, picing: .5 } };
// ---------- gerak dari klip: k klip (atau pilihan), r bagian yang dipakai, kena saat alat mengenai, pegang [miring, guling, arah tangan kiri, kuat]
const LEBAR = [10, 13], PG = [.3, 0, 1, .9], TANGAN = [0, .2, .5, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1];
const SELANG = { senang: ['ya', 'tepuk', 'bicara', 'akting'], tawa: ['tepuk', 'kepalmenang', 'bicara'], sedih: ['tidak', 'bicara', 'dengar'], pikir: ['bingung', 'dengar', 'bicara'], kaget: ['akting', 'bicara'], malu: ['dengar', 'bicara', 'angguk'] };
const RINGAN = q => { lebih(q, 0, .72); lebih(q, 1, .7); lebih(q, 2, .7); lebih(q, 3, .6); };
const KL = {
  lambai: { k: 'sapa', r: [.04, .80], laju: 1.5, kosong: 1 }, bicara: { k: 'bicara', ulang: true, selang: ['ya', 'angguk', 'bingung', 'bicara', 'dengar'], kosong: 1 },
  sorak: { k: ['sorak1', 'sorak2', 'menang', 'kepalmenang'], laju: 1.25, udara: 1, kosong: 1 }, joget: { k: ['joget1', 'joget2', 'joget3', 'joget4'], ulang: true, udara: 1, kosong: 1 },
  petik: { k: 'panen', r: [.05, .85], laju: 1.9, kena: .45, ubah: RINGAN, kosong: 1 }, tabur: { k: 'tanam', r: [.05, .82], laju: 2.2, kena: .45, ubah: RINGAN, kosong: 1 }, siram: { k: 'siram', r: [.05, .85], laju: 2.1, kena: .30, arah: k => [1.45 + .75 * kurva(k, [0, 0], [.22, 1], [.85, 1], [1, 0]), .12 * sin(k * 9)] },
  cangkul: { k: 'tambang', laju: 1.55, kena: .43, ubah: RINGAN, pegang: [0, 0, -1, .95] }, kapak: { k: 'tebang', laju: 1.15, kena: .30, pegang: [0, 1.57], arah: k => [cepat(k, [0, 1.0], [.10, .9, 2], [.32, 1.45, 1], [.55, 1.4], [1, 1.0]), cepat(k, [0, -1.6], [.10, -1.9, 2], [.32, .35, 1], [.55, .25], [1, -1.6])] }, palu: { k: 'tambang', laju: 1.6, kena: .43, ubah: RINGAN, pegang: [0, 0, -1, .95] }, tempa: { k: 'tempa', ulang: true, kena: .4, pegang: [0, 0, 0, 0] },
  lempar: { k: 'lempar', r: [.05, .62], laju: 1.9, kena: .80, arah: k => [cepat(k, [0, .8], [.40, -.75, 2], [.60, -.95], [.80, 1.25, 1], [1, 1.02]), 0] }, makan: { k: 'makan', kosong: 1 }, dorong: { k: 'dorong', d: .9, kosong: 1 }, lompat: { k: ['joget1', 'sorak2', 'joget3', 'tepuk'], ulang: true, udara: 1, kosong: 1 }, main: { k: ['joget3', 'lemparbola', 'jongkok', 'sorak2', 'joget1'], ulang: true, udara: 1, kosong: 1 }, jaga: { k: ['dengar', 'diam2', 'lipattangan', 'dengar'], ulang: true, kosong: 1 }, lentera: { k: 'lentera', ulang: true, kosong: 1 }, ambil: { k: 'ambil', laju: 1.4, kosong: 1 }, tidur: { k: 'tidur', ulang: true, kosong: 1 },
  ya: { k: 'ya', kosong: 1 }, tidak: { k: 'tidak', kosong: 1 }, bingung: { k: 'bingung', kosong: 1 }, tepuk: { k: 'tepuk', ulang: true, kosong: 1 }, nyanyi: { k: 'nyanyi', ulang: true, kosong: 1 }, doa: { k: 'doa', kosong: 1 }, hormat: { k: 'hormat', kosong: 1 }, lelah: { k: 'lelah', ulang: true, kosong: 1 }
};
// ---------- gerak yang dihitung: f(pose, k 0..1, tokoh, x)
const kurva = (k, ...T) => { for (let i = 1; i < T.length; i++) if (k <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i], t = halus(0, 1, (k - a) / (b - a || 1)); return x + (y - x) * t; } return T[T.length - 1][1]; };
const cepat = (k, ...T) => { for (let i = 1; i < T.length; i++) if (k <= T[i][0]) { const [a, x] = T[i - 1], [b, y, m = 0] = T[i]; let t = (k - a) / (b - a || 1); t = m === 1 ? t * t * t : m === 2 ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t); return x + (y - x) * t; } return T[T.length - 1][1]; };
// alat dua tangan: letak pegangan kanan, arah batang, jarak tangan kiri
function dua(o, a, px, py, pz, pitch, yaw, jr, gul = 0) { a[I.al] = px; a[I.al + 1] = py; a[I.al + 2] = pz; a[I.ap] = pitch; a[I.ay] = yaw; a[I.ar] = gul; const d = _v[10].set(sin(pitch) * sin(yaw), cos(pitch), sin(pitch) * cos(yaw)); o.lt(a, 1, px, py, pz, .15); o.lt(a, 0, px + d.x * jr, py + d.y * jr, pz + d.z * jr, .15); }
export const AKSI = {
  cangkul: { d: .80, kena: .50, f(a, k, o) { const M = o.M, p = cepat(k, [0, .9], [.30, -.75, 2], [.50, 1.95, 1], [.66, 1.86], [1, 1.0]), y = cepat(k, [0, M.sh - .20], [.30, M.sh + .12, 2], [.50, M.sh - .34, 1], [.7, M.sh - .32], [1, M.sh - .24]), z = cepat(k, [0, .24], [.30, .13], [.50, .36, 1], [1, .26]); a[I.tx] = cepat(k, [0, .05], [.30, -.22, 2], [.50, .48, 1], [.7, .44], [1, .1]); a[I.dx] = a[I.tx] * .5; a[I.gy] += cepat(k, [0, 0], [.3, .02], [.5, -.09, 1], [.7, -.08], [1, 0]); a[I.kx] = -a[I.tx] * .5; a[I.fL + 2] += .10; a[I.fR + 2] -= .08; const T = a[I.tx] + a[I.dx]; dua(o, a, -.05, y, z, p, 0, .30); void T; } },
  kapak: { d: .74, kena: .48, f(a, k, o) { const M = o.M, r = cepat(k, [0, -.4], [.30, -1.05, 2], [.48, .62, 1], [.62, .55], [1, -.2]); a[I.ty] = r * .45; a[I.dy] = r * .5; a[I.py] = r * .28; a[I.tx] = .12; a[I.ky] = -r * .75; a[I.gy] -= .05; a[I.fL + 2] += .13; a[I.fR + 2] -= .10; a[I.fL] += .03; const an = cepat(k, [0, -.9], [.30, -1.75, 2], [.48, .15, 1], [.62, .1], [1, -.7]); dua(o, a, -.04 + .10 * sin(an), M.sh - .16 + .05 * cos(an), .22 + .06 * cos(an), 1.42, an, .26, PI / 2); } },
  palu: { d: .72, kena: .50, f(a, k, o) { const M = o.M, p = cepat(k, [0, .7], [.32, -.55, 2], [.50, 1.72, 1], [.64, 1.55], [1, .8]); a[I.tx] = cepat(k, [0, .05], [.32, -.18, 2], [.5, .36, 1], [1, .08]); a[I.dx] = a[I.tx] * .4; a[I.gy] += cepat(k, [0, 0], [.32, .01], [.5, -.07, 1], [1, 0]); a[I.kx] = -a[I.tx] * .4; a[I.fL + 2] += .11; a[I.fR + 2] -= .07; dua(o, a, -.07, cepat(k, [0, M.sh - .15], [.32, M.sh + .16, 2], [.5, M.sh - .26, 1], [1, M.sh - .2]), cepat(k, [0, .22], [.32, .10], [.5, .32, 1], [1, .24]), p, 0, .24); } },
  siram: { d: 1.05, kena: .40, f(a, k, o) { const M = o.M, e = kurva(k, [0, 0], [.28, 1], [.78, 1], [1, 0]), g = sin(k * TAU * 1.5) * .10 * e; a[I.tx] = .16 * e; a[I.dy] = g * 1.4; a[I.kx] = .18 * e; a[I.ap] = PI / 2 + .62 * e; a[I.ay] = g; a[I.fL + 2] += .07 * e; o.lt(a, 1, -.06 + g * .8, M.sh - .20 + .05 * e, .24 + .05 * e, .3); o.lt(a, 0, .05 + g * .8, M.sh - .16 + .05 * e, .20 + .05 * e, .3); } },
  sabit: { d: .56, kena: .42, f(a, k, o) { const M = o.M, r = cepat(k, [0, -.6], [.24, -1.25, 2], [.55, .95, 1], [.7, .9], [1, 0]); a[I.ty] = r * .35; a[I.dy] = r * .35; a[I.tx] = .34; a[I.dx] = .16; a[I.gy] -= .12; a[I.kx] = -.15; a[I.fL + 2] += .12; a[I.fR + 2] -= .08; o.lt(a, 1, .10 * r - .06, M.hp + .02, .30 - .04 * abs(r), .4); a[I.ap] = 1.5; a[I.ay] = r * 1.1; } },
  tabur: { d: .60, kena: .45, f(a, k, o) { const M = o.M, r = cepat(k, [0, -.2], [.25, -.7, 2], [.6, .8, 2], [1, 0]); a[I.tx] = .14; a[I.dy] = r * .3; o.lt(a, 1, -.12 + .22 * r, M.sh - .20 + .04 * abs(r), .24 + .05 * cos(r), .3); o.lt(a, 0, .10, M.sh - .24, .14, .2); a[I.kx] = .16; } },
  petik: { d: .72, kena: .55, f(a, k, o) { const M = o.M, e = kurva(k, [0, 0], [.35, 1], [.52, 1], [.80, 0], [1, 0]), n = cepat(k, [0, 0], [.55, 0], [.80, 1, 2], [1, .8]); a[I.gy] -= .20 * e; a[I.gz] -= .06 * e; a[I.px] = .30 * e; a[I.tx] = .52 * e - .10 * n; a[I.dx] = .28 * e; a[I.kx] = -.25 * e; a[I.fL + 2] += .09 * e; a[I.fR + 2] -= .09 * e; const y = campur(M.sh - .30, .30, e) + .12 * n, z = campur(.22, .30, e); o.lt(a, 0, .08, y, z, .2); o.lt(a, 1, -.08, y, z, .2); } },
  pamer: { d: 2.4, kena: .2, kosong: 1, f(a, k, o) { const M = o.M, e = kurva(k, [0, 0], [.10, 1], [.90, 1], [1, 0]), b = sin(o.t * 5) * .012 * e; for (const i of [0, 1]) { const s = i ? -1 : 1; o.lt(a, i, s * campur(.14, .15, e), campur(M.sh - .36, M.sh - .29, e) + b, campur(.10, .27, e), .35); a[i ? I.hR : I.hL] = -1.1 * e; a[(i ? I.hR : I.hL) + 2] = s * .5 * e; } a[I.tx] = -.05 * e; a[I.kx] = .06 * e; } },
  angkat: { d: 1.5, kena: .2, kosong: 1, f(a, k, o) { const M = o.M, e = kurva(k, [0, 0], [.16, 1], [.82, 1], [1, 0]), b = sin(k * 14) * .015 * e; o.lt(a, 1, campur(-.10, -.13, e), campur(M.sh - .2, M.hd + M.R * 1.35, e) + b, campur(.24, .14, e), .5); o.lt(a, 0, campur(.10, .13, e), campur(M.sh - .2, M.hd + M.R * 1.35, e) + b, campur(.24, .14, e), .5); a[I.tx] = -.08 * e; a[I.kx] = -.20 * e; a[I.gy] += b; } },
  lempar: { d: .85, kena: .62, f(a, k, o) { const M = o.M, p = cepat(k, [0, .9], [.42, -1.0, 2], [.62, 1.25, 1], [1, 1.05]); a[I.dy] = cepat(k, [0, 0], [.42, -.45], [.62, .25, 1], [1, 0]); a[I.tx] = cepat(k, [0, 0], [.42, -.12], [.62, .20, 1], [1, .05]); a[I.fL + 2] += .12; a[I.fR + 2] -= .08; o.lt(a, 1, -.12, cepat(k, [0, M.sh - .16], [.42, M.sh + .16], [.62, M.sh - .06, 1], [1, M.sh - .16]), cepat(k, [0, .24], [.42, .02], [.62, .34, 1], [1, .26]), .5); a[I.ap] = p; a[I.ay] = 0; } },
  tunggu: { d: 3.4, ulang: true, f(a, k, o) { const M = o.M, g = sin(k * TAU) * .02; o.lt(a, 1, -.10, M.sh - .18 + g * .5, .25, .4); o.lt(a, 0, .02, M.sh - .23 + g * .5, .20, .3); a[I.ap] = 1.02 + g; a[I.ay] = .05; a[I.kx] = .06; } },
  tarik: { d: .42, ulang: true, f(a, k, o, x) { const M = o.M, g = sin(k * TAU), T = o.tegang || 0; a[I.tx] = -.16 - .10 * T; a[I.gy] -= .06; a[I.fL + 2] += .16; a[I.fR + 2] -= .12; o.lt(a, 1, -.10, M.sh - .13, .22, .5); o.lt(a, 0, .04 + .045 * cos(k * TAU), M.sh - .20 + .045 * g, .21, .3); a[I.ap] = .62 - .22 * T + g * .05; a[I.ay] = sin(o.t * 2.3) * .22; void x; } },
  makan: { d: 1.25, kena: .5, f(a, k, o) { const M = o.M, e = kurva(k, [0, 0], [.25, 1], [.8, 1], [1, 0]), g = sin(k * 26) * .012 * e; o.lt(a, 1, -.05, campur(M.sh - .25, M.hd - M.R * .56, e) + g, campur(.2, M.R + .06, e), .4); o.lt(a, 0, .05, campur(M.sh - .25, M.hd - M.R * .62, e) + g, campur(.2, M.R + .06, e), .4); a[I.kx] = .10 * e + g; o.nganga = e * abs(sin(k * 20)) * .4 * (k < .95 ? 1 : 0); } },
  lambai: { d: 1.5, kena: .2, f(a, k, o) { const M = o.M, e = kurva(k, [0, 0], [.2, 1], [.8, 1], [1, 0]), g = sin(k * 26) * .075 * e; o.lt(a, 1, campur(-M.sw - .08, -M.sw - .14, e) - g, campur(M.hp, M.sh + .22, e), .10, .6 * e); a[I.hR + 2] = g * 3; a[I.dz] = -.06 * e; a[I.kz] = -.08 * e; } },
  beri: { d: 1.2, kena: .45, f(a, k, o) { const M = o.M, e = kurva(k, [0, 0], [.3, 1], [.72, 1], [1, 0]); o.lt(a, 0, .08, campur(M.sh - .3, M.sh - .17, e), campur(.16, .36, e), .2); o.lt(a, 1, -.08, campur(M.sh - .3, M.sh - .17, e), campur(.16, .36, e), .2); a[I.tx] = .12 * e; a[I.kx] = -.05 * e; } },
  elus: { d: 1.4, kena: .4, f(a, k, o, x) { const M = o.M, e = kurva(k, [0, 0], [.2, 1], [.85, 1], [1, 0]), g = sin(k * 20) * .06, h = x.h ?? .55; const j = jepit((M.sh - .2 - h) / .5); a[I.gy] -= .20 * e * j; a[I.gz] -= .05 * e * j; a[I.tx] = (.16 + .45 * j) * e; a[I.dx] = .16 * j * e; a[I.kx] = -.10 * e; a[I.fL + 2] += .08 * e; o.lt(a, 1, -.05 + g * e, campur(M.sh - .3, h, e), .34, .3); } },
  peluk: { d: 1.5, kena: .3, f(a, k, o) { const M = o.M, e = kurva(k, [0, 0], [.25, 1], [.8, 1], [1, 0]); o.lt(a, 0, .04, campur(M.hp, M.sh - .16, e), campur(.1, .19, e), .6); o.lt(a, 1, -.04, campur(M.hp, M.sh - .20, e), campur(.1, .20, e), .6); a[I.dz] = sin(k * 9) * .08 * e; a[I.pz] = sin(k * 9) * .04 * e; } },
  sorak: { d: 1.1, kena: .3, f(a, k, o) { const M = o.M, l = Math.max(0, sin(jepit((k - .18) / .42) * PI)), e = kurva(k, [0, 0], [.15, 1], [.8, 1], [1, 0]), t = kurva(k, [0, 0], [.16, 1], [.26, 0], [.6, 0], [.68, .8], [.85, 0]); a[I.gy] += l * .26 - t * .10; for (const o2 of [I.fL, I.fR]) { a[o2 + 1] += l * .26; a[o2 + 3] += l * .5; } o.lt(a, 0, M.sw + .10, campur(M.hp, M.hd + .16, e), .06, .6); o.lt(a, 1, -M.sw - .10, campur(M.hp, M.hd + .16, e), .06, .6); a[I.kx] = -.15 * e; } },
  pikir: { d: 2.6, ulang: true, f(a, k, o) { const M = o.M; o.lt(a, 1, -.03, M.hd - M.R * 1.02, M.R * .85, .3); o.lt(a, 0, -.06, M.sh - .22, .15, .4); a[I.kz] = .12 + .03 * sin(k * TAU); a[I.kx] = -.06; } },
  bicara: { d: 2.4, ulang: true, f(a, k, o) { const M = o.M, s = sin(k * TAU), c = sin(k * TAU * 2 + 1); o.lt(a, 1, -.16 - .05 * c, M.sh - .20 + .07 * s, .20 + .05 * c, .5); o.lt(a, 0, .16 + .05 * s, M.sh - .24 + .06 * c, .18 + .04 * s, .5); a[I.kx] = .04 * c; a[I.kz] = .05 * s; a[I.dy] = .08 * s; a[I.hR] = .3; } },
  tempa: { d: .95, ulang: true, kena: .42, f(a, k, o) { const M = o.M, p = cepat(k, [0, .3], [.26, -.35, 2], [.42, 1.45, 1], [.52, 1.2, 2], [1, .3]); a[I.tx] = .20 + .06 * p; o.lt(a, 0, .12, M.sh - .36, .32, .3); o.lt(a, 1, -.10, M.sh - .20 + (1.2 - p) * .14, .24 + p * .04, .5); a[I.ap] = p; a[I.ay] = .15; a[I.kx] = .20; } },
  sapu: { d: 1.5, ulang: true, f(a, k, o) { const M = o.M, s = sin(k * TAU); a[I.tx] = .14; a[I.dy] = s * .22; a[I.ty] = s * .14; dua(o, a, -.07 + .06 * s, M.sh - .10, .20, PI - .32, .5 * s, .30); a[I.kx] = .18; } },
  lukis: { d: 2.8, ulang: true, f(a, k, o) { const M = o.M, s = sin(k * TAU * 2), c = cos(k * TAU * 3); o.lt(a, 1, -.10 + .07 * s, M.sh - .08 + .06 * c, .34, .5); o.lt(a, 0, .14, M.sh - .26, .20, .5); a[I.ap] = 1.2; a[I.ay] = 0; a[I.kz] = .06 * sin(k * TAU); a[I.kx] = .04; } },
  aduk: { d: 1.2, ulang: true, f(a, k, o) { const M = o.M; o.lt(a, 1, -.06 + .05 * cos(k * TAU), M.sh - .22, .26 + .04 * sin(k * TAU), .5); o.lt(a, 0, .12, M.sh - .28, .22, .4); a[I.ap] = PI - .4; a[I.ay] = k * TAU; a[I.kx] = .22; } },
  lompat: { d: 1.0, ulang: true, f(a, k, o) { const l = abs(sin(k * TAU)), M = o.M; a[I.gy] += l * .13 - .03; a[I.fL + 1] += l * .13; a[I.fR + 1] += l * .13; o.fk(a, 0, .3 * sin(k * TAU), .7 + .3 * l, .5); o.fk(a, 1, -.3 * sin(k * TAU), .7 + .3 * l, .5); a[I.dz] = .06 * sin(k * TAU); void M; } },
  joget: { d: 1.9, ulang: true, f(a, k, o) { const M = o.M, s = sin(k * TAU), c = cos(k * TAU), b = abs(sin(k * TAU * 2)); a[I.gx] += s * .06; a[I.gy] -= b * .05; a[I.pz] = -s * .12; a[I.py] = s * .25; a[I.dz] = s * .16; a[I.dy] = -s * .25; a[I.kz] = s * .12; o.lt(a, 0, M.sw + .06 + .06 * c, M.sh - .02 + .13 * s, .18, .7); o.lt(a, 1, -M.sw - .06 + .06 * c, M.sh - .02 - .13 * s, .18, .7); a[I.fL + 1] += Math.max(0, s) * .06; a[I.fR + 1] += Math.max(0, -s) * .06; } },
  tidur: { d: 4, ulang: true, f(a, k) { a[I.kx] = .1 + .02 * sin(k * TAU); a[I.tx] = .02 * sin(k * TAU); } },
  dorong: { d: .8, kena: .4, f(a, k, o) { const M = o.M, e = kurva(k, [0, 0], [.3, 1], [.7, 1], [1, 0]); o.lt(a, 0, .10, M.sh - .15, .20 + .16 * e, .3); o.lt(a, 1, -.10, M.sh - .15, .20 + .16 * e, .3); a[I.tx] = .22 * e; } }
};
// ---------- alat genggam: batang sepanjang +y, mata alat di ujung
export const WARNA_ALAT = ['#8b8d98', '#c67b4a', '#b9c2cf', '#8fd6e8'];
export function buatAlat(j, tk = 0) {
  const P = new Rakit(), k = '#9a6a42', b = WARNA_ALAT[tk], g = '#5a4436'; let dua = 1;
  if (j === 'cangkul') { P.silinder(0, -.16, 0, .016, .014, .98, k, { s: 8 }); P.balok(0, .78, .0, .05, .06, .07, g); P.papan([0, .80, .02], [0, .66, .22], .17, .022, b, {}); P.papan([0, .665, .215], [0, .64, .255], .18, .012, '#dfe5ea'); }
  if (j === 'kapak') { P.silinder(0, -.14, 0, .017, .015, .80, k, { s: 8 }); P.balok(0, .52, .02, .035, .10, .09, g); const s = new THREE.Shape(); s.moveTo(.03, .53); s.lineTo(.17, .45); s.quadraticCurveTo(.215, .57, .17, .69); s.lineTo(.03, .62); P.geo(new THREE.ExtrudeGeometry(s, { depth: .026, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1 }), b, { m: P.mat(.013, 0, 0, 0, -PI / 2) }); }
  if (j === 'palu') { P.silinder(0, -.14, 0, .017, .016, .74, k, { s: 8 }); P.geo(new THREE.CylinderGeometry(.062, .062, .24, 10), b, { m: P.mat(0, .60, 0, PI / 2) }); for (const z of [-.11, .11]) P.geo(new THREE.CylinderGeometry(.07, .07, .025, 10), g, { m: P.mat(0, .60, z, PI / 2) }); }
  if (j === 'sabit') { dua = 0; P.silinder(0, -.05, 0, .016, .014, .20, k, { s: 8 }); P.pipa([[0, .14, 0], [0, .26, .02], [0, .34, .13], [0, .31, .27], [0, .22, .34]], t => .018 * (1 - t * .8) + .004, b, { n: 14, s: 6 }); }
  if (j === 'siram') { dua = 0; P.masuk(0, 0, 0, 0, -PI / 2); P.bubut(0, -.24, .02, [[0, 0], [.11, 0], [.12, .02], [.105, .20], [.09, .22], [0, .22]], b, { s: 14 }); P.geo(new THREE.TorusGeometry(.115, .010, 5, 14), g, { m: P.mat(0, -.21, .02, PI / 2) }); P.pipa([[0, -.20, .11], [0, -.12, .20], [0, .02, .30]], t => .026 * (1 - t * .4), b, { n: 8, s: 7 }); P.geo(new THREE.CylinderGeometry(.052, .02, .05, 10), '#e2ad4b', { m: P.mat(0, .035, .315, .75) }); P.pipa([[0, -.04, .08], [0, .035, .05], [0, .03, -.05], [0, -.10, -.11]], .011, g, { n: 10, s: 5 }); P.keluar(); }
  if (j === 'pancing') { dua = 0; P.silinder(0, -.14, 0, .017, .015, .30, g, { s: 8 }); P.silinder(0, .16, 0, .011, .004, 1.55, k, { s: 6 }); P.geo(new THREE.CylinderGeometry(.035, .035, .035, 10), b, { m: P.mat(0, .10, .035, 0, 0, PI / 2) }); for (const y of [.5, .95, 1.4]) P.geo(new THREE.TorusGeometry(.012, .003, 4, 8), b, { m: P.mat(0, y, .014, PI / 2) }); }
  if (j === 'tempa') { dua = 0; P.silinder(0, -.05, 0, .014, .013, .30, k, { s: 8 }); P.balok(0, .24, 0, .06, .06, .13, '#5b5863'); }
  if (j === 'sapu') { P.silinder(0, -.45, 0, .013, .013, 1.15, k, { s: 7 }); P.geo(new THREE.ConeGeometry(.12, .30, 10), '#dfb95a', { m: P.mat(0, .80, 0, PI) }); }
  if (j === 'kuas') { dua = 0; P.silinder(0, -.03, 0, .007, .006, .20, k, { s: 6 }); P.bola(0, .19, 0, .014, '#c06ba6', { sy: 1.8, s: 6, t: 5 }); }
  if (j === 'sendok') { dua = 0; P.silinder(0, -.03, 0, .008, .008, .30, k, { s: 6 }); P.bola(0, .29, 0, .026, k, { sz: .5, s: 8, t: 5 }); }
  if (j === 'tongkat') { dua = 0; P.silinder(0, -.62, 0, .014, .016, .70, g, { s: 7 }); P.pipa([[0, .06, 0], [0, .12, 0], [0, .15, .05], [0, .10, .09]], .016, g, { n: 8, s: 6 }); }
  const g2 = P.jadi(); g2.userData = { dua }; return g2;
}
// ---------- warna pilihan pemain (urutan pertama = warna asli tokoh, kecuali kulit dan rambut) dan sifat gerak warga
export const KULIT = ['#e6ab82', '#f8d9c0', '#f0c6a4', '#cf9670', '#b17a56', '#8a5b40'], RAMBUT = ['#2b1c1a', '#452a1c', '#8a4c26', '#a86a32', '#d9a552', '#8d2f28', '#5c4a7a', '#d6d2cc'], BAJU = ['', '#d9684a', '#e2a23c', '#6f9a4a', '#3f8f92', '#4c6fb0', '#8a5aa8', '#d47f9f'], CELANA = ['', '#7a5239', '#59714a', '#6c4a86', '#8f4038', '#53545f'];
// setelan pemain per tubuh: [nama, warna contoh baju, warna contoh celana]; yang pertama setelan asli
export const SETELAN = { P: [['Baju terusan', '#6b6b3f', '#6b6b3f'], ['Jaket hujan', '#6fa596', '#50525c'], ['Sweter rajut', '#a59c92', '#4d5f7c'], ['Blus celemek', '#efece6', '#b5482f'], ['Jubah kuning', '#e0a63a', '#4f6f9c']], L: [['Jaket denim', '#4f7396', '#c8973a'], ['Rompi rajut', '#d39b2c', '#b39b7c'], ['Baju kerja', '#3f6455', '#5d7391'], ['Kardigan', '#c9b9a3', '#5f6066'], ['Kaus santai', '#ece7dc', '#53597a']] };
export const namaRupa = r => { const b = r.badan === 'L' ? 'L' : 'P'; return 'pemain' + b + (SETELAN[b][r.setelan] && r.setelan > 0 ? r.setelan : ''); };
export const warnaPemain = c => ({ kulit: KULIT[c.kulit], rambut: c.badan === 'L' && c.rambut === 1 ? '' : RAMBUT[c.rambut], baju: BAJU[c.baju], celana: CELANA[c.celana] });
export const SIFAT = {
  ningrum: { sifat: { diam: 'dengar', jalan: 'jalanputri', lari: 'lariputri' } },
  wiryo: { sifat: { jalan: 'jalan', iseng: ['lipattangan', 'gerakkaki'] } },
  raka: { sifat: { jalan: 'jalanriang', iseng: ['gerakkaki', 'sorak2', 'joget1'] } },
  melati: { sifat: { jalan: 'jalanriang', lari: 'lariputri', iseng: ['gerakkaki', 'joget1', 'tepuk'] } },
  laras: { sifat: { jalan: 'jalanputri', lari: 'lariputri' } },
  bima: { sifat: { jalan: 'jalanresmi', iseng: ['gerakkaki', 'lipattangan'] } },
  darma: { sifat: { bungkuk: .7, diam: 'diam2', jalan: 'jalan', iseng: ['dengar', 'doa'] } },
  sekar: { sifat: { jalan: 'jalanriang', lari: 'lariputri' } },
  jaka: { sifat: { jalan: 'jalanresmi', iseng: ['lipattangan', 'gerakkaki'] } },
  tirta: { sifat: { jalan: 'jalanresmi', iseng: ['dengar', 'gerakkaki', 'bingung'] } },
  hadi: { topi: 'peci', sifat: { diam: 'dengar', jalan: 'jalanresmi', iseng: ['lipattangan', 'hormat'] } },
  suri: { sifat: { bungkuk: 1, diam: 'diam2', jalan: 'jalan', iseng: ['dengar', 'doa'] } },
  ratri: { topi: 'jerami', sifat: { diam: 'dengar', jalan: 'jalanputri' } }
};
