// Pasca-proses: teduhan sudut (AO), penghalusan antarbingkai (TAA), pantulan layar, cahaya mekar, sinar matahari, fokus lensa, warna akhir, pembesaran tajam.
import * as THREE from 'three';
import { U, KUAL } from './inti.js';
const QV = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
const qs = (f, u, d = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: o.vertexShader || QV, fragmentShader: f, uniforms: u, defines: d, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending });
const T1 = () => ({ value: null }), V2 = () => ({ value: new THREE.Vector2() }), F = v => ({ value: v });
const LIN = 'uniform float nr,fr;float lz(float z){return 2.*nr*fr/(fr+nr-(z*2.-1.)*(fr-nr));}\n', IGN = 'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
// ---------- teduhan sudut berbasis cakrawala, setengah resolusi
const AO = `varying vec2 vU;uniform sampler2D d;uniform vec2 px;uniform vec4 pr;uniform float fase;${LIN}${IGN}
vec3 vp(vec2 u){float z=lz(textureLod(d,u,0.).r);return vec3((u*2.-1.)*pr.xy*z,-z);}
float ac(float x){float y=abs(x);y=(-.156583*y+1.5707963)*sqrt(1.-y);return x<0.?3.1415927-y:y;}
void main(){vec2 u0=(floor(vU/px+.001)+.5)*px;vec3 P=vp(u0);if(-P.z>160.){gl_FragColor=vec4(1.,1.,0.,1.);return;}
vec3 r=vp(u0+vec2(px.x,0))-P,l=P-vp(u0-vec2(px.x,0)),t=vp(u0+vec2(0,px.y))-P,b=P-vp(u0-vec2(0,px.y));vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b)),V=normalize(-P);
float g=ign(gl_FragCoord.xy+fase*5.588238),h=ign(gl_FragCoord.yx+fase*7.123+31.),R=clamp(JARI/(-P.z*pr.y*2.),.006,.22),R2=JARI*JARI*1.6,vis=0.;P*=.9985;
for(int s=0;s<IRIS;s++){float f=(float(s)+g)*3.1415927/float(IRIS);vec2 w=vec2(cos(f),sin(f)),du=w*vec2(pr.y/pr.x,1.)*R;vec3 D=vec3(w,0.),O=D-dot(D,V)*V,A=normalize(cross(D,V)),pn=N-A*dot(N,A);float lp=length(pn)+1e-5,cn=clamp(dot(pn,V)/lp,-1.,1.),n=sign(dot(O,pn))*ac(cn);vec2 H=vec2(-1.);
for(int k=0;k<LANGKAH;k++){float q=(float(k)+h)/float(LANGKAH);q=q*q+.02;vec2 o=du*q;vec3 a=vp(u0+o)-P,c=vp(u0-o)-P;float la=dot(a,a),lc=dot(c,c);H.x=max(H.x,mix(-1.,dot(a,V)/sqrt(la),clamp(1.-la/R2,0.,1.)));H.y=max(H.y,mix(-1.,dot(c,V)/sqrt(lc),clamp(1.-lc/R2,0.,1.)));}
float a=n+clamp(ac(clamp(H.x,-1.,1.))-n,-1.5707963,1.5707963),c=n+clamp(-ac(clamp(H.y,-1.,1.))-n,-1.5707963,1.5707963),sn=sin(n);vis+=lp*.25*((cn+2.*a*sn-cos(2.*a-n))+(cn+2.*c*sn-cos(2.*c-n)));}
vis/=float(IRIS);vis=mix(clamp(vis,0.,1.),1.,smoothstep(110.,160.,-P.z));gl_FragColor=vec4(vis,sqrt(clamp(-P.z/160.,0.,1.)),0.,1.);}`;
const AOB = `varying vec2 vU;uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture2D(t,vU);float s=c.r*1.5,w=1.5;for(int i=0;i<8;i++){vec2 o=i<4?vec2(i<2?-1.5:1.5,(i==0||i==2)?-.5:1.5)*vec2(1.,1.):vec2((i==4||i==6)?-.5:.5,i<6?-1.5:1.5);vec4 q=texture2D(t,vU+o*px);float k=max(0.,1.-abs(q.g-c.g)*42.);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`;
// ---------- penghalusan antarbingkai: bingkai lalu diproyeksikan ulang lewat kedalaman, dijepit ke tetangga
const TAA = `varying vec2 vU;uniform sampler2D tC,tD,tH,tA;uniform mat4 uB,uL;uniform vec2 px,jit;uniform float mula,bw[9];
vec3 K(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 iK(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.001);}vec3 Y(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 iY(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}vec3 Y_(vec3 c){return Y(K(clamp(c,0.,400.)));}
vec3 lalu(vec2 u){vec2 s=u/px,c=floor(s-.5)+.5,f=s-c,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),e=f*(.5+f*(2.-1.5*f)),g=f*f*(-.5+.5*f),m=b+e,o=e/m,p0=(c-1.)*px,p3=(c+2.)*px,p1=(c+o)*px;vec4 r=vec4(textureLod(tH,vec2(p1.x,p0.y),0.).rgb,1.)*(m.x*a.y)+vec4(textureLod(tH,vec2(p0.x,p1.y),0.).rgb,1.)*(a.x*m.y)+vec4(textureLod(tH,p1,0.).rgb,1.)*(m.x*m.y)+vec4(textureLod(tH,vec2(p3.x,p1.y),0.).rgb,1.)*(g.x*m.y)+vec4(textureLod(tH,vec2(p1.x,p3.y),0.).rgb,1.)*(m.x*g.y);return max(r.rgb/r.a,vec3(0.));}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),b=ivec2(1./px+.5)-1;vec3 m1=vec3(0.),m2=vec3(0.),fc=vec3(0.);float zd=1.;ivec2 pd=p;vec4 s0=texelFetch(tC,p,0);float mk=s0.a;
#define AMB(X,Y,I) {vec3 c=texelFetch(tC,clamp(p+ivec2(X,Y),ivec2(0),b),0).rgb;c=Y_(c);m1+=c;m2+=c*c;fc+=c*bw[I];}
#define DLM(X,Y) {ivec2 q=clamp(p+ivec2(X,Y),ivec2(0),b);float z=texelFetch(tD,q,0).r;if(z<zd){zd=z;pd=q;}}
{vec3 c=Y_(s0.rgb);m1+=c;m2+=c*c;fc+=c*bw[4];}AMB(0,-1,1)AMB(-1,0,3)AMB(1,0,5)AMB(0,1,7)
#ifdef PENUH_
AMB(-1,-1,0)AMB(1,-1,2)AMB(-1,1,6)AMB(1,1,8)
#define NT 9.
#else
#define NT 5.
#endif
DLM(0,0)DLM(-1,-1)DLM(1,-1)DLM(-1,1)DLM(1,1)
vec3 c=fc;m1/=NT;vec3 sg=sqrt(max(m2/NT-m1*m1,0.));
#ifdef AO_
{vec3 e=iK(max(iY(c),vec3(0.)));float a=mix(1.,texture2D(tA,vU).r,1.-.62*smoothstep(.25,1.6,dot(e,vec3(.3333))));vec3 g=Y(K(e*a));sg=sg*(g.x/max(c.x,1e-4))+vec3(.035,.004,.004)*g.x;c=g;m1=Y(K(iK(max(iY(m1),vec3(0.)))*a));}
#endif
vec2 ud=(vec2(pd)+.5)*px;vec4 w=uB*vec4((ud*2.-1.)-jit*2.*px,zd*2.-1.,1.);vec4 q=uL*vec4(w.xyz/w.w,1.);vec2 gr=mk<.5?vec2(0.):q.xy/q.w*.5+.5-ud,hu=vU+gr;
float cp=length(gr/px),al=mula>.5||hu.x<0.||hu.y<0.||hu.x>1.||hu.y>1.?1.:mix(.07,.16,clamp(cp*.04,0.,1.));
if(al<1.){vec3 h=Y(K(cp<.01?texelFetch(tH,p,0).rgb:lalu(hu))),v=h-m1,e=abs(v)/max(sg*mix(1.35,.95,clamp(cp*.12,0.,1.)),vec3(.0025));float k=max(e.x,max(e.y,e.z));if(k>1.)h=m1+v/k;c=mix(h,c,al);}
gl_FragColor=vec4(iK(max(iY(c),vec3(0.))),mk);}`;
// ---------- bingkai lalu untuk pantulan jalan basah dan air: warna setengah resolusi + jarak
const SAL = `varying vec2 vU;uniform sampler2D t,d;${LIN}void main(){vec3 c=min(texture2D(t,vU).rgb,vec3(24.));gl_FragColor=vec4(c.r<1e6?c:vec3(0.),lz(texture2D(d,vU).r));}`;
const TURUN = `varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float amb;void main(){vec3 a=texture2D(t,vU+px*vec2(-1,-1)).rgb+texture2D(t,vU+px*vec2(1,-1)).rgb+texture2D(t,vU+px*vec2(-1,1)).rgb+texture2D(t,vU+px).rgb;a=a*.125+texture2D(t,vU).rgb*.5;if(amb>0.){float l=max(a.r,max(a.g,a.b));a*=smoothstep(amb*.55,amb*2.4,l);a=min(a,vec3(14.));}if(!(a.x+a.y+a.z<1e6))a=vec3(0.);gl_FragColor=vec4(a,1.);}`;
const NAIK = `varying vec2 vU;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 a=texture2D(t,vU+px*vec2(-1.,-.5)).rgb+texture2D(t,vU+px*vec2(.5,-1.)).rgb+texture2D(t,vU+px*vec2(1.,.5)).rgb+texture2D(t,vU+px*vec2(-.5,1.)).rgb;gl_FragColor=vec4(texture2D(b,vU).rgb+a*.25*k,1.);}`;
// ---------- sinar matahari menembus celah: langit yang terlihat disapu ke arah matahari
const SINAR0 = 'varying vec2 vU;uniform sampler2D t,d;uniform vec2 pm;uniform float asp;void main(){float z=texture2D(d,vU).r;vec2 q=(vU-pm)*vec2(asp,1.);float r=dot(q,q);vec3 c=min(texture2D(t,vU).rgb,vec3(6.))*step(.99999,z)*exp(-r*5.5);gl_FragColor=vec4(c,1.);}';
const SINAR1 = `varying vec2 vU;uniform sampler2D t;uniform vec2 pm;uniform float pj,fase;${IGN}void main(){vec2 s=(pm-vU)*pj/10.;float j=ign(gl_FragCoord.xy+fase*5.588238);vec3 a=vec3(0.);float w=1.,n=0.;for(int i=0;i<10;i++){a+=texture2D(t,vU+s*(float(i)+j)).rgb*w;n+=w;w*=.93;}gl_FragColor=vec4(a/n,1.);}`;
// ---------- fokus lensa untuk adegan cerita dan saat membidik
const FOKUS = `varying vec2 vU;uniform sampler2D t,d;uniform vec2 px;uniform float jf,kuat;${LIN}${IGN}float coc(float z){float c=(z-jf)/max(z,.1)*(z<jf?1.4:1.);return clamp(sign(c)*max(abs(c)-.13,0.)*1.15*kuat,-1.,1.);}
void main(){float z=lz(textureLod(d,vU,0.).r),c=coc(z);vec3 a=min(texture2D(t,vU).rgb,vec3(12.));float n=1.,r0=ign(gl_FragCoord.xy)*6.2831;for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.),g=r0+float(i)*2.39996;vec2 u=vU+vec2(cos(g),sin(g))*r*px*10.;float q=coc(lz(textureLod(d,u,0.).r)),k=q<0.?-q:min(q,abs(c)+.02);k=smoothstep(r-.12,r+.02,k);a+=min(texture2D(t,u).rgb,vec3(12.))*k;n+=k;}gl_FragColor=vec4(a/n,smoothstep(.04,.30,max(abs(c),(n-1.)/22.*.9)));}`;
// ---------- terang rata-rata: mata menyesuaikan diri
const TERANG = `varying vec2 vU;uniform sampler2D t,h;uniform float ek,al;void main(){float s=0.,w=0.;for(int y=0;y<7;y++)for(int x=0;x<9;x++){vec2 u=(vec2(x,y)+.5)/vec2(9.,7.);float k=1.-.55*length(u-.5);s+=log(max(dot(min(textureLod(t,u,0.).rgb,vec3(20.)),vec3(.25,.6,.15))*ek,.004))*k;w+=k;}float l=exp(s/w),p=texelFetch(h,ivec2(0),0).r;gl_FragColor=vec4(p>0.&&p<99.?mix(p,l,al):l,0.,0.,1.);}`;
// ---------- warna akhir. Kurva film, rona, dan gamma dihitung ke tabel 3D kecil; tiap piksel layar cukup membaca tabelnya
const TB = 32, TBA = '.9';
const TABEL = `varying vec2 vU;uniform float jenuh,lapis,kontras;uniform vec3 tir,sorot,teduh;float lu(vec3 c){return dot(c,vec3(.2627,.678,.0593));}
vec3 kurva(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(c*x,0.,1.);}
void main(){vec3 y=min(vec3((vU*${TB}.-.5)/${TB - 1}.,lapis/${TB - 1}.),.9995);y*=y;vec3 c=${TBA}*y/(1.-y);c*=tir;c=kurva(c*.95);float l=lu(c);
c=mix(vec3(l),c,jenuh+.16*(1.-smoothstep(0.,.35,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)))));c*=mix(teduh,sorot,smoothstep(.02,.72,l));c=mix(c,c*c*(3.-2.*c),.05);c+=.012*c*(1.-c)*(1.-c)*4.;c+=vec3(.003,.004,.009)*(1.-l)*(1.-l);c=clamp(c,0.,1.);
c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
// warna akhir: hitam lebih pekat dan kontras naik di sekitar abu-abu tengah, gelap sedikit dingin, terang sedikit hangat. Masuk tabel, jadi tidak menambah beban
vec3 k0=.40*pow(c/.40,vec3(1.6)),k1=1.-.60*pow((1.-c)/.60,vec3(1.55));c=mix(c,mix(k0,k1,step(.40,c)),kontras);float lk=dot(c,vec3(.2126,.7152,.0722));c+=kontras*(pow(1.-lk,2.2)*vec3(-.010,.001,.012)*smoothstep(0.,.10,lk)+pow(lk,1.6)*vec3(.018,.004,-.024));gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
const AKHIR_V = 'varying vec2 vU;varying float vEk;uniform highp sampler2D te;uniform float ek,adaptasi;void main(){vU=uv;vEk=ek*clamp(pow(.30/max(texelFetch(te,ivec2(0),0).r,.01),adaptasi),.72,1.55);gl_Position=vec4(position.xy,0.,1.);}';
const AKHIR = `varying vec2 vU;varying float vEk;uniform sampler2D t,b,ao,sn,fk;uniform highp sampler3D lut;uniform vec2 px;uniform float kb,waktu,cepat,sakit,gelap,ks,tajam;
vec3 am(vec2 u){return texture2D(t,u).rgb;}float lu(vec3 c){return dot(c,vec3(.2627,.678,.0593));}vec3 kc(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 ikc(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.002);}
void main(){vec2 u=vU,q=u-.5;vec3 c=am(u);
#ifdef FXAA
{vec3 e=kc(c),nw=kc(am(u-px)),ne=kc(am(u+vec2(px.x,-px.y))),sw=kc(am(u+vec2(-px.x,px.y))),se=kc(am(u+px)),mn=min(min(nw,ne),min(sw,se)),mx=max(max(nw,ne),max(sw,se));float L=lu(e),a=lu(nw),h=lu(ne),f=lu(sw),g=lu(se),mi=min(L,min(min(a,h),min(f,g))),ma=max(L,max(max(a,h),max(f,g)));
if(ma-mi>max(.012,ma*.10)){vec2 d=vec2(-((a+h)-(f+g)),(a+f)-(h+g));float r=max((a+h+f+g)*.03125,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*px;vec3 A=.5*(kc(am(u-d*.16667))+kc(am(u+d*.16667))),B=A*.5+.25*(kc(am(u-d*.5))+kc(am(u+d*.5)));float lB=lu(B);e=lB<mi||lB>ma?A:B;}
#ifdef TAJAM
else{vec3 w=(mx-mn)*.1;e=clamp(e+(e-(nw+ne+sw+se)*.25)*tajam,min(mn,e)-w,max(mx,e)+w);}
#endif
c=ikc(clamp(e,0.,.995));}
#elif defined(TAJAM)
{vec3 e=kc(c),n=kc(am(u-vec2(0.,px.y))),s=kc(am(u+vec2(0.,px.y))),w=kc(am(u-vec2(px.x,0.))),r=kc(am(u+vec2(px.x,0.))),mi=min(min(n,s),min(w,r)),ma=max(max(n,s),max(w,r)),v=(ma-mi)*.14;c=ikc(clamp(e+(e-(n+s+w+r)*.25)*tajam*1.5,max(min(mi,e)-v,vec3(0.)),min(max(ma,e)+v,vec3(.995))));}
#endif
float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(waktu*60.)*5.588,vec2(.06711056,.00583715))));
if(cepat>.01){float w=smoothstep(.14,.66,length(q))*cepat;if(w>.02){for(int i=0;i<6;i++)c+=am(u-q*w*(float(i)+j)*.0125);c/=7.;}}
#ifdef FOKUS_
vec4 bk=texture2D(fk,u);c=mix(c,bk.rgb,bk.a);
#endif
#ifdef PAKAI_AO
c*=mix(1.,texture2D(ao,u).r,1.-.62*smoothstep(.25,1.6,dot(c,vec3(.3333))));
#endif
c+=texture2D(b,u).rgb*kb;
#ifdef SINAR
c+=texture2D(sn,u).rgb*ks;
#endif
c=max(c*vEk,0.)+1e-5;c*=inversesqrt(c*(c+${TBA}));c=texture(lut,c*${((TB - 1) / TB).toFixed(6)}+${(.5 / TB).toFixed(6)}).rgb;
c*=(1.-dot(q,q)*.19)*gelap;if(sakit>0.)c=mix(c,vec3(.70,.15,.10)*(.63+.5*c.g),sakit*smoothstep(.2,.75,length(q)));gl_FragColor=vec4(c+(j-.5)*.012,1.);}`;
// ---------- pembesaran mengikuti arah tepi lalu penajaman (menurut AMD FidelityFX Super Resolution 1.0, lisensi MIT)
const BESAR = `varying vec2 vU;uniform sampler2D t;uniform vec2 uk;vec3 A(ivec2 p){return texelFetch(t,clamp(p,ivec2(0),ivec2(uk)-1),0).rgb;}float L(vec3 c){return c.b*.5+(c.r*.5+c.g);}
void S(inout vec2 d,inout float n,float w,float a,float b,float c,float e,float f){float x=max(abs(e-c),abs(c-b)),g=e-b;d.x+=g*w;x=clamp(abs(g)/max(x,1e-5),0.,1.);n+=x*x*w;float y=max(abs(f-c),abs(c-a)),h=f-a;d.y+=h*w;y=clamp(abs(h)/max(y,1e-5),0.,1.);n+=y*y*w;}
void P(inout vec3 a,inout float w,vec2 o,vec2 d,vec2 l,float lb,float cl,vec3 c){vec2 v=vec2(dot(o,d),dot(o,vec2(-d.y,d.x)))*l;float q=min(dot(v,v),cl),x=.4*q-1.,y=lb*q-1.;x*=x;y*=y;x=1.5625*x-.5625;float k=x*y;a+=c*k;w+=k;}
void main(){vec2 pp=vU*uk-.5,fp=floor(pp);pp-=fp;ivec2 i0=ivec2(fp);vec3 b=A(i0+ivec2(0,-1)),c=A(i0+ivec2(1,-1)),e=A(i0+ivec2(-1,0)),f=A(i0),g=A(i0+ivec2(1,0)),h=A(i0+ivec2(2,0)),i=A(i0+ivec2(-1,1)),j=A(i0+ivec2(0,1)),k=A(i0+ivec2(1,1)),l=A(i0+ivec2(2,1)),n=A(i0+ivec2(0,2)),o=A(i0+ivec2(1,2));
float bL=L(b),cL=L(c),eL=L(e),fL=L(f),gL=L(g),hL=L(h),iL=L(i),jL=L(j),kL=L(k),lL=L(l),nL=L(n),oL=L(o);vec2 d=vec2(0.);float s=0.;S(d,s,(1.-pp.x)*(1.-pp.y),bL,eL,fL,gL,jL);S(d,s,pp.x*(1.-pp.y),cL,fL,gL,hL,kL);S(d,s,(1.-pp.x)*pp.y,fL,iL,jL,kL,nL);S(d,s,pp.x*pp.y,gL,jL,kL,lL,oL);
float r=dot(d,d);bool z=r<1./32768.;d=z?vec2(1.,0.):d*inversesqrt(r);s*=.5;s*=s;float st=1./max(abs(d.x),abs(d.y));vec2 l2=vec2(1.+(st-1.)*s,1.-.5*s);float lb=.5-.29*s,cl=1./lb;vec3 mi=min(min(f,g),min(j,k)),ma=max(max(f,g),max(j,k)),a=vec3(0.);float w=0.;
P(a,w,vec2(0.,-1.)-pp,d,l2,lb,cl,b);P(a,w,vec2(1.,-1.)-pp,d,l2,lb,cl,c);P(a,w,vec2(-1.,1.)-pp,d,l2,lb,cl,i);P(a,w,vec2(0.,1.)-pp,d,l2,lb,cl,j);P(a,w,-pp,d,l2,lb,cl,f);P(a,w,vec2(-1.,0.)-pp,d,l2,lb,cl,e);P(a,w,vec2(1.,1.)-pp,d,l2,lb,cl,k);P(a,w,vec2(2.,1.)-pp,d,l2,lb,cl,l);P(a,w,vec2(2.,0.)-pp,d,l2,lb,cl,h);P(a,w,vec2(1.,0.)-pp,d,l2,lb,cl,g);P(a,w,vec2(1.,2.)-pp,d,l2,lb,cl,o);P(a,w,vec2(0.,2.)-pp,d,l2,lb,cl,n);gl_FragColor=vec4(min(ma,max(mi,a/w)),1.);}`;
const RCAS = `varying vec2 vU;uniform sampler2D t;uniform float tajam;void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(t,0)-1;vec3 e=texelFetch(t,p,0).rgb,b=texelFetch(t,max(p-ivec2(0,1),ivec2(0)),0).rgb,d=texelFetch(t,max(p-ivec2(1,0),ivec2(0)),0).rgb,f=texelFetch(t,min(p+ivec2(1,0),m),0).rgb,h=texelFetch(t,min(p+ivec2(0,1),m),0).rgb,mi=min(min(b,d),min(f,h)),ma=max(max(b,d),max(f,h)),h0=min(mi,e)/(4.*ma+1e-4),h1=(1.-max(ma,e))/(4.*mi-4.0001),l3=max(-h0,h1);float lb=max(-.1875,min(max(l3.r,max(l3.g,l3.b)),0.))*tajam;gl_FragColor=vec4((lb*(b+d+f+h)+e)/(4.*lb+1.),1.);}`;
const HALTON = [...Array(8)].map((_, i) => { const h = (n, b) => { let f = 1, r = 0; while (n > 0) { f /= b; r += f * (n % b); n = Math.floor(n / b); } return r; }; return [h(i + 1, 2) - .5, h(i + 1, 3) - .5]; });
export class Pasca {
  constructor(R) {
    this.R = R; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)); this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.s.matrixWorldAutoUpdate = false; this.n = 5; this.bk = 0; this.o = {}; this.vp = new THREE.Matrix4(); this.vpL = new THREE.Matrix4(); this.inv = new THREE.Matrix4(); this.baru = true; this.fokus = 0; this.jarakFokus = 4; this.warna = { sorot: new THREE.Color(1, 1, 1), teduh: new THREE.Color(1, 1, 1) }; this.sinar = { arah: U.uSM, kuat: 1 };
    const gl = R.getContext(); this.apung = !!gl.getExtension('EXT_color_buffer_float'); const NF = () => ({ nr: F(.1), fr: F(1) });
    this.ao = qs(AO, { d: T1(), px: V2(), pr: { value: new THREE.Vector4() }, fase: F(0), ...NF() }, { IRIS: 2, LANGKAH: 4, JARI: '1.5' }); this.aob = qs(AOB, { t: T1(), px: V2() });
    this.taa = qs(TAA, { tC: T1(), tD: T1(), tH: T1(), tA: T1(), uB: { value: this.inv }, uL: { value: this.vpL }, px: V2(), jit: V2(), mula: F(1), bw: { value: new Float32Array(9) } }); this.sal = qs(SAL, { t: T1(), d: T1(), ...NF() });
    this.turun = qs(TURUN, { t: T1(), px: V2(), amb: F(0) }); this.naik = qs(NAIK, { t: T1(), b: T1(), px: V2(), k: F(.9) }); this.sn0 = qs(SINAR0, { t: T1(), d: T1(), pm: V2(), asp: F(1) }); this.sn1 = qs(SINAR1, { t: T1(), pm: V2(), pj: F(.5), fase: F(0) });
    this.fk = qs(FOKUS, { t: T1(), d: T1(), px: V2(), jf: F(4), kuat: F(1), ...NF() }); this.tr = qs(TERANG, { t: T1(), h: T1(), ek: F(1), al: F(1) });
    this.akhir = qs(AKHIR, { t: T1(), b: T1(), ao: T1(), sn: T1(), fk: T1(), te: T1(), lut: T1(), px: V2(), ek: F(1), kb: F(.075), ks: F(0), waktu: F(0), cepat: F(0), sakit: F(0), gelap: F(1), adaptasi: F(.30), tajam: F(.5) }, {}, { vertexShader: AKHIR_V });
    this.tabel = qs(TABEL, { lapis: F(0), jenuh: F(1.06), kontras: U.uKontras, tir: { value: new THREE.Color(1, 1, 1) }, sorot: { value: this.warna.sorot }, teduh: { value: this.warna.teduh } }); this.lut = new THREE.WebGL3DRenderTarget(TB, TB, TB, { depthBuffer: false }); { const x = this.lut.texture; x.minFilter = x.magFilter = THREE.LinearFilter; x.wrapS = x.wrapT = x.wrapR = THREE.ClampToEdgeWrapping; x.generateMipmaps = false; } this.akhir.uniforms.lut.value = this.lut.texture; this.iT = 0; this.penuhT = true;
    this.besar = qs(BESAR, { t: T1(), uk: V2() }); this.rcas = qs(RCAS, { t: T1(), tajam: F(.6) }); this.te = [0, 1].map(() => this.rt1(1, 1, { r: 1 }));
  }
  rt1(w, h, o = {}) { // o.a: butuh kanal alfa, o.r: satu kanal, o.b: 8 bit, o.d: tekstur kedalaman, o.s: sampel
    const p = { depthBuffer: !!(o.d || o.db), stencilBuffer: false, samples: o.s || 0, minFilter: o.mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: !!o.mip }; if (o.b) p.type = THREE.UnsignedByteType; else if (o.r) Object.assign(p, { type: THREE.HalfFloatType, format: THREE.RedFormat }); else if (o.a || !this.apung) p.type = THREE.HalfFloatType; else Object.assign(p, { type: THREE.HalfFloatType, format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F' });
    const t = new THREE.WebGLRenderTarget(w, h, p); if (o.d) { t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); } return t;
  }
  buangSemua() { for (const k of ['rt', 'ra', 'rb', 'lalu', 'rs0', 'rs1', 'rf', 'ldr', 'ldr2']) { this[k]?.depthTexture?.dispose(); this[k]?.dispose(); this[k] = null; } for (const L of [this.tk, this.tn, this.rh]) (L || []).forEach(t => t.dispose()); this.tk = this.tn = this.rh = null; }
  // w,h: ukuran gambar 3D; W,H: ukuran kanvas
  ukur(w, h, o, W = w, H = h) {
    this.buangSemua(); this.w = w; this.h = h; this.W = W; this.H = H; this.o = o; const taa = o.aa === 'taa', s = o.aa === 'msaa4' ? 4 : o.aa === 'msaa2' ? 2 : 0; this.pakaiTaa = taa; const dalam = o.ao || taa || o.ssr || o.sinar || o.fokus; this.rt = this.rt1(w, h, { a: taa || o.bagus, s, d: dalam, db: true }); const a = Math.ceil(w / 2), b = Math.ceil(h / 2);
    if (o.ao) { this.ra = this.rt1(a, b, { b: 1 }); this.rb = this.rt1(a, b, { b: 1 }); const D = this.ao.defines, i = o.ao > 1 ? 2 : 1, l = o.ao > 1 ? 5 : 4; if (D.IRIS !== i || D.LANGKAH !== l) { D.IRIS = i; D.LANGKAH = l; this.ao.needsUpdate = true; } }
    if (taa) this.rh = [0, 1].map(() => this.rt1(w, h, { a: o.bagus })); if (o.ssr) this.lalu = this.rt1(a, b, { a: 1, mip: 1 }); if (o.sinar) { this.rs0 = this.rt1(w >> 2, h >> 2); this.rs1 = this.rt1(w >> 2, h >> 2); } if (o.fokus) this.rf = this.rt1(a, b, { a: 1 });
    this.tk = []; this.tn = []; let x = w, y = h; const n = this.n = o.mekar || 5; for (let i = 0; i < n; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); this.tk.push(this.rt1(x, y)); if (i < n - 1) this.tn.push(this.rt1(x, y)); }
    this.kecil = w < W * .97; if (this.kecil) { this.ldr = this.rt1(w, h, { b: 1 }); if (o.besar) this.ldr2 = this.rt1(W, H, { b: 1 }); }
    const d = {}; if (!taa && !s && o.aa === 'fxaa') d.FXAA = 1; if (o.ao && !taa) d.PAKAI_AO = 1; if (!this.kecil && o.tajam > 0) d.TAJAM = 1; if (o.sinar) d.SINAR = 1; this.dasar = d; this.pasangD(false); { const e = {}; if (o.bagus) e.PENUH_ = 1; if (o.ao) e.AO_ = 1; const k = Object.keys(e).join(); if (this.kT !== k) { this.kT = k; this.taa.defines = e; this.taa.needsUpdate = true; } } this.baru = true;
  }
  pasangD(fokus) { const d = fokus ? { ...this.dasar, FOKUS_: 1 } : this.dasar, k = Object.keys(d).join(); if (k === this.kD) return; this.kD = k; this.akhir.defines = { ...d }; this.akhir.needsUpdate = true; }
  jalan(m, rt, l = 0) { this.q.material = m; this.R.setRenderTarget(rt, l); this.R.render(this.s, this.cam); }
  // tabel warna disegarkan sedikit demi sedikit; penuh sekaligus saat adegan berganti
  isiTabel(n) { const u = this.tabel.uniforms; for (let i = 0; i < n; i++) { u.lapis.value = this.iT; this.jalan(this.tabel, this.lut, this.iT); this.iT = (this.iT + 1) % TB; } }
  gambar(scene, cam, ek, dt = .016) {
    const R = this.R, w = this.w, h = this.h, o = this.o, P = cam.projectionMatrix.elements; this.bk = (this.bk + 1) % 4096; const fase = this.pakaiTaa ? this.bk % 64 : 0; U.uFase.value = fase; cam.updateMatrixWorld(); this.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); let jx = 0, jy = 0; const a8 = P[8], a9 = P[9]; if (this.pakaiTaa) { [jx, jy] = HALTON[this.bk % 8]; P[8] -= jx * 2 / w; P[9] -= jy * 2 / h; }
    U.uSSR.value.x = o.ssr && this.adaLalu ? o.ssr : 0; if (o.ssr) { U.uLaluC.value = this.lalu.texture; U.uLaluM.value.copy(this.vpS || this.vp); }
    R.setRenderTarget(this.rt); R.render(scene, cam); P[8] = a8; P[9] = a9; const sa = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; const ac = R.autoClear; R.autoClear = false; const D = this.rt.depthTexture, NF = u => { u.nr.value = cam.near; u.fr.value = cam.far; };
    if (o.ao) { const u = this.ao.uniforms, t = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; NF(u); u.d.value = D; u.px.value.set(1 / w, 1 / h); u.pr.value.set(t * cam.aspect, t, 0, 0); u.fase.value = fase; this.jalan(this.ao, this.ra); const b = this.aob.uniforms; b.t.value = this.ra.texture; b.px.value.set(2 / w, 2 / h); this.jalan(this.aob, this.rb); this.akhir.uniforms.ao.value = this.rb.texture; }
    let src = this.rt.texture; if (this.pakaiTaa) { const u = this.taa.uniforms, [A, B] = this.rh; this.inv.copy(this.vp).invert(); u.tC.value = src; u.tD.value = D; u.tH.value = B.texture; u.tA.value = o.ao ? this.rb.texture : null; u.px.value.set(1 / w, 1 / h); u.jit.value.set(jx, jy); { const W = u.bw.value; let n = 0; for (let i = 0; i < 9; i++) { const x = i % 3 - 1 - jx, y = (i / 3 | 0) - 1 - jy, k = !o.bagus && i % 2 === 0 && i !== 4 ? 0 : Math.exp(-2.4 * (x * x + y * y)); W[i] = k; n += k; } for (let i = 0; i < 9; i++) W[i] /= n; } u.mula.value = this.baru ? 1 : 0; this.jalan(this.taa, A); this.rh = [B, A]; src = A.texture; } this.vpL.copy(this.vp);
    if (o.ssr) { const u = this.sal.uniforms; NF(u); u.t.value = src; u.d.value = D; this.jalan(this.sal, this.lalu); (this.vpS ||= new THREE.Matrix4()).copy(this.vp); this.adaLalu = true; } else this.adaLalu = false;
    { const u = this.tr.uniforms, [A, B] = this.te; u.t.value = src; u.h.value = B.texture; u.ek.value = ek; u.al.value = this.baru ? 1 : 1 - Math.exp(-Math.max(dt, .001) * 1.6); this.jalan(this.tr, A); this.te = [B, A]; this.akhir.uniforms.te.value = A.texture; }
    const pf = o.fokus && this.fokus > .02; if (pf) { const u = this.fk.uniforms; NF(u); u.t.value = src; u.d.value = D; u.px.value.set(h / 900 / w, 1 / 900); u.jf.value = this.jarakFokus; u.kuat.value = this.fokus; this.jalan(this.fk, this.rf); this.akhir.uniforms.fk.value = this.rf.texture; } this.pasangD(!!pf);
    let s = src, a = w, b = h; const T = this.turun.uniforms; for (let i = 0; i < this.n; i++) { T.t.value = s; T.px.value.set(1 / a, 1 / b); T.amb.value = i === 0 ? 1.1 / ek : 0; this.jalan(this.turun, this.tk[i]); s = this.tk[i].texture; a = this.tk[i].width; b = this.tk[i].height; }
    const N = this.naik.uniforms; for (let i = this.n - 2; i >= 0; i--) { N.t.value = s; N.b.value = this.tk[i].texture; N.px.value.set(1.4 / a, 1.4 / b); this.jalan(this.naik, this.tn[i]); s = this.tn[i].texture; a = this.tn[i].width; b = this.tn[i].height; }
    this.isiTabel(this.baru || this.penuhT ? TB : 2); this.penuhT = false; const u = this.akhir.uniforms; u.ks.value = 0; if (o.sinar) { const m = this._m ||= new THREE.Vector4(), S = this.sinar; m.set(S.arah.value.x, S.arah.value.y, S.arah.value.z, 0).applyMatrix4(this.vp); if (m.w > 0 && S.kuat > .01) { const x = m.x / m.w * .5 + .5, y = m.y / m.w * .5 + .5, lu = Math.max(Math.abs(x - .5), Math.abs(y - .5)), k = S.kuat * Math.max(0, Math.min(1, (1.15 - lu) / .5)); if (k > .01) { const p = this.sn0.uniforms; p.t.value = src; p.d.value = D; p.pm.value.set(x, y); p.asp.value = w / h; this.jalan(this.sn0, this.rs0); const v = this.sn1.uniforms; v.pm.value.set(x, y); v.fase.value = fase; v.t.value = this.rs0.texture; v.pj.value = .22; this.jalan(this.sn1, this.rs1); v.t.value = this.rs1.texture; v.pj.value = .75; this.jalan(this.sn1, this.rs0); u.sn.value = this.rs0.texture; u.ks.value = k; } } }
    u.t.value = src; u.b.value = s; u.px.value.set(1 / w, 1 / h); u.ek.value = ek; u.tajam.value = o.tajam || 0; if (!this.kecil) this.jalan(this.akhir, null); else { this.jalan(this.akhir, this.ldr); let t = this.ldr.texture; if (this.ldr2) { const e = this.besar.uniforms; e.t.value = t; e.uk.value.set(w, h); this.jalan(this.besar, this.ldr2); t = this.ldr2.texture; } this.rcas.uniforms.t.value = t; this.rcas.uniforms.tajam.value = Math.max(.35, o.tajam || 0); this.jalan(this.ldr2 ? this.rcas : this.lurus(t), null); }
    this.baru = false; R.autoClear = ac; R.shadowMap.autoUpdate = sa;
  }
  lurus(t) { this.lr ||= qs('varying vec2 vU;uniform sampler2D t;uniform vec2 px;void main(){vec3 e=texture2D(t,vU).rgb,b=texture2D(t,vU-vec2(0.,px.y)).rgb,d=texture2D(t,vU-vec2(px.x,0.)).rgb,f=texture2D(t,vU+vec2(px.x,0.)).rgb,h=texture2D(t,vU+vec2(0.,px.y)).rgb,mi=min(min(b,d),min(f,h)),ma=max(max(b,d),max(f,h)),h0=min(mi,e)/(4.*ma+1e-4),h1=(1.-max(ma,e))/(4.*mi-4.0001),l3=max(-h0,h1);float lb=max(-.1875,min(max(l3.r,max(l3.g,l3.b)),0.))*.7;gl_FragColor=vec4((lb*(b+d+f+h)+e)/(4.*lb+1.),1.);}', { t: T1(), px: V2() }); this.lr.uniforms.t.value = t; this.lr.uniforms.px.value.set(.8 / this.w, .8 / this.h); return this.lr; }
}
