// Atmosfer, awan volumetrik (dipanggang sekali per ronde), kabut, dan cahaya
import * as THREE from 'three';
const V=(...a)=>new THREE.Vector3(...a);
export const U={uSun:{value:V(0,1,0)},uZen:{value:V()},uMid:{value:V()},uHor:{value:V()},uGlow:{value:V()},uSunL:{value:V()},uMistC:{value:V()},uAer:{value:.0004},uMist:{value:.01},uT:{value:0},uNight:{value:0},uCov:{value:.5},uSd:{value:0},uRain:{value:0},uLava:{value:0}};
export const ATMO=`
uniform vec3 uSun,uZen,uMid,uHor,uGlow,uSunL,uMistC;uniform float uAer,uMist,uT,uNight;
vec3 atmo(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uMid,1.-exp(-h*7.));c=mix(c,uZen,smoothstep(.08,.85,h));
 float s=max(dot(d,uSun),0.);float s2=max(dot(normalize(vec2(d.x,d.z)+1e-5),normalize(uSun.xz)),0.);
 return c+uGlow*(pow(s,7.)*.17+pow(s,40.)*.42+pow(s,260.)*1.3)+uGlow*exp(-h*8.)*pow(s2,4.)*.35;}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
vec3 applyFog(vec3 c,vec3 wp){if(any(isnan(c))||any(isinf(c)))c=vec3(0.);c=clamp(c,0.,40.);vec3 r=wp-cameraPosition;float d=length(r);vec3 v=r/d;float s=max(dot(v,uSun),0.);
 vec3 fc=atmo(normalize(vec3(v.x,max(v.y,0.)*.7+.012,v.z)));
 fc=mix(fc,uMid*vec3(.62,.78,1.05),.62*(1.-pow(s,3.)));c=mix(c,fc,1.-exp(-d*uAer));
 float H=2.6,a=max(cameraPosition.y,.0)/H,b=clamp(wp.y,0.,400.)/H,k=b-a;float av=abs(k)<.01?exp(-a):(exp(-a)-exp(-b))/k;
 float n=vn(wp.xz*.035+vec2(uT*.12,uT*.03))*.6+vn(wp.xz*.09-vec2(uT*.1,0.))*.4;
 float m=1.-exp(-uMist*av*max(d-16.,0.)*(.45+1.1*n));
 return mix(c,uMistC*(1.+pow(s,6.)*1.1)+uGlow*pow(s,10.)*.35,m*.93);}
`;

export const ROUNDS=[
 {n:'Fajar',az:30,el:5,zen:[.13,.17,.42],mid:[.47,.36,.52],hor:[.95,.6,.42],glow:[1.5,.72,.25],L:[4.6,2.5,1.15],mist:[.92,.66,.48],aer:.00042,md:.017,cov:.53,ex:1.0,sd:0,sun:[42,22,8]},
 {n:'Pagi',az:-58,el:40,zen:[.055,.17,.5],mid:[.22,.44,.8],hor:[.58,.74,.88],glow:[.34,.3,.24],L:[4.6,4.2,3.5],mist:[.68,.78,.84],aer:.00036,md:.009,cov:.52,ex:.86,sd:5.3,sun:[60,55,45]},
 {n:'Senja',az:-23,el:5.5,zen:[.15,.11,.36],mid:[.5,.26,.46],hor:[.98,.46,.3],glow:[1.6,.58,.18],L:[4.8,2.0,.8],mist:[.88,.5,.38],aer:.00045,md:.014,cov:.54,ex:1.0,sd:9.1,sun:[46,18,5]},
 {n:'Malam purnama',az:13,el:19,zen:[.007,.013,.036],mid:[.018,.034,.075],hor:[.045,.075,.12],glow:[.045,.06,.085],L:[.42,.55,.8],mist:[.06,.09,.135],aer:.0004,md:.017,cov:.5,ex:2.5,sd:14.7,sun:[.72,.74,.7],night:1},
 {n:'Badai',az:-35,el:38,zen:[.035,.05,.068],mid:[.1,.13,.155],hor:[.24,.29,.31],glow:[.03,.035,.04],L:[.62,.72,.8],mist:[.25,.3,.32],aer:.0008,md:.017,cov:.3,ex:1.75,sd:21,sun:[0,0,0],rain:1},
 {n:'Erupsi',az:-12.5,el:15,zen:[.02,.014,.024],mid:[.075,.034,.036],hor:[.3,.1,.05],glow:[.5,.15,.035],L:[1.7,.62,.22],mist:[.17,.075,.055],aer:.0003,md:.012,cov:.56,ex:1.75,sd:31,sun:[0,0,0],lava:1}];
export function setRound(r){const a=r.az*Math.PI/180,e=r.el*Math.PI/180;U.uSun.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));
 for(const[k,v]of[['uZen',r.zen],['uMid',r.mid],['uHor',r.hor],['uGlow',r.glow],['uSunL',r.L],['uMistC',r.mist]])U[k].value.set(...v);U.uAer.value=r.aer;U.uMist.value=r.md;U.uNight.value=r.night||0;U.uCov.value=r.cov;U.uSd.value=r.sd;U.uRain.value=r.rain||0;U.uLava.value=r.lava||0}

const fsv=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const CLOUD=`varying vec2 vUv;uniform float uFull,uCov,uSd;uniform int uSteps;`+ATMO+`
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float den(vec3 p,int o){float h=(p.y-1.)/.75;if(h<0.||h>1.)return 0.;
 float c=vn(p.xz*.72+vec2(3.7,8.1)+uSd)*.62+vn(p.xz*1.7+4.+uSd)*.38;c=smoothstep(uCov,uCov+.24,c);if(c<=0.)return 0.;
 float s=0.,a=.5;vec3 q=p*5.2;q+=.35*vec3(n3(p*9.),n3(p*9.+7.),n3(p*9.+13.));for(int i=0;i<o;i++){s+=a*n3(q);q=q*2.13+1.7;a*=.5;}
 float pr=smoothstep(0.,.1,h)*(1.-smoothstep(.25,1.,h/(.35+.75*c)));
 return clamp(s*1.32-(1.-c*pr)*.98-.06,0.,1.)*9.;}
void main(){vec3 d;if(uFull>.5){float az=(vUv.x-.5)*6.28318,el=(vUv.y-.5)*3.14159;d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));}
 else{float az=(vUv.x-.5)*2.6180,el=vUv.y*1.2;d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));}
 vec3 col=vec3(0.);float T=1.;
 if(d.y>.012){float t0=1./d.y,t1=min(1.75/d.y,t0+9.);float st=(t1-t0)/float(uSteps);float t=t0+st*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  float s=dot(d,uSun);float ph=.32+1.5*pow(max(s,0.),10.)+.35*max(s,0.);vec3 L=normalize(vec3(uSun.x,max(uSun.y,.22),uSun.z));
  for(int i=0;i<72;i++){if(i>=uSteps||T<.02)break;vec3 p=d*t;float e=den(p,5);
   if(e>.01){float od=0.;for(int j=1;j<=5;j++)od+=den(p+L*float(j)*.05,4)*.05;
    float h=(p.y-1.)/.75;vec3 amb=mix(uMid*.75+uHor*.25,uZen*.6+uMid*.7,h)*(.55+.5*h);
    vec3 li=uSunL*(exp(-od*4.2)*.8+exp(-od*.8)*.22)*ph*(1.-.55*exp(-e*3.))+amb;
    vec3 fc=atmo(d);li=mix(li,fc,1.-exp(-max(t-1.5,0.)*.075));
    float a=1.-exp(-e*st*7.);col+=li*a*T;T*=1.-a;}
   t+=st;}
  // cirrus tipis
  vec2 q=d.xz/(d.y+.06)*1.1;q=mat2(.86,.5,-.5,.86)*q;float w=vn(q*vec2(.5,2.6)+vn(q*1.3)*1.2)*.5+vn(q*vec2(1.2,6.)+3.)*.3+vn(q*vec2(3.,15.))*.2;
  float ci=smoothstep(.5,.85,w)*.42*smoothstep(.03,.22,d.y);vec3 cc=uSunL*(.12+.3*pow(max(s,0.),4.))+uMid*.7;col+=cc*ci*T;T*=1.-ci;
  float f=smoothstep(.012,.05,d.y);col*=f;T=mix(1.,T,f);}
 if(uFull>.5){vec3 g=mix(uHor*.18,vec3(.05,.07,.05)*(uMid+uSunL*.12),smoothstep(0.,-.25,d.y));vec3 a=d.y>0.?atmo(d)*T+col:g;gl_FragColor=vec4(min(a,vec3(8.)),1.);}
 else gl_FragColor=vec4(col,T);}`;
export class Sky{
 constructor(r,hi){this.r=r;const o={type:THREE.HalfFloatType,depthBuffer:false};this.W=hi?2560:1792;this.H=hi?1152:832;
  this.rt=new THREE.WebGLRenderTarget(this.W,this.H,o);this.rt.texture.wrapS=THREE.MirroredRepeatWrapping;
  this.env=new THREE.WebGLRenderTarget(256,128,o);this.env.texture.mapping=THREE.EquirectangularReflectionMapping;
  this.m=new THREE.ShaderMaterial({uniforms:{...U,uFull:{value:0},uSteps:{value:hi?56:40}},vertexShader:fsv,fragmentShader:CLOUD,depthTest:false});
  this.sc=new THREE.Scene();const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.m);q.frustumCulled=false;this.sc.add(q);this.cam=new THREE.Camera();this.pm=new THREE.PMREMGenerator(r);
  const D=this.dome=new THREE.Mesh(new THREE.SphereGeometry(5200,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,uC:{value:this.rt.texture},uDisc:{value:V()}},
   vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
   fragmentShader:`varying vec3 vD;uniform sampler2D uC;uniform vec3 uDisc;`+ATMO+`void main(){vec3 d=normalize(vD);vec3 c=atmo(d);float s=dot(d,uSun);
    if(uNight>.5){vec2 g=vec2(atan(d.x,-d.z),asin(d.y))*95.;vec2 i=floor(g);float h=hs(i+7.);vec2 o=vec2(hs(i+1.3),hs(i+5.1))*.7+.15;float k=smoothstep(.09,.0,length(fract(g)-o));
      c+=k*step(.86,h)*pow(hs(i+9.),4.)*vec3(.75,.85,1.)*(1.2+.5*sin(uT*3.+h*90.))*smoothstep(.02,.3,d.y);
      vec3 rx=normalize(cross(uSun,vec3(0,1,0))),ry=cross(rx,uSun);vec2 m=vec2(dot(d,rx),dot(d,ry))/.034;float r=length(m);
      if(s>0.&&r<1.){float cr=vn(m*2.1+4.)*.55+vn(m*5.)*.3+vn(m*13.)*.15;c+=uDisc*(.35+.85*smoothstep(.25,.7,cr))*smoothstep(1.,.93,r);}}
    else c+=uDisc*smoothstep(.99972,.99985,s);
    float az=atan(d.x,-d.z),el=asin(clamp(d.y,0.,1.));vec4 k=texture2D(uC,vec2(az/2.6180+.5+uT*.00045,min(el/1.2,.995)));
    if(d.y>0.)c=c*k.a+k.rgb;gl_FragColor=vec4(c,1.);}`}));D.frustumCulled=false;D.renderOrder=-10}
 async bake(rd,scene,prog,wait){setRound(rd);this.dome.material.uniforms.uDisc.value.set(...rd.sun);const r=this.r,m=this.m.uniforms,N=48,gl=r.getContext(),px=new Uint8Array(4);m.uFull.value=1;r.setRenderTarget(this.env);r.render(this.sc,this.cam);
  const e=this.pm.fromEquirectangular(this.env.texture);if(this.e)this.e.dispose();this.e=e;scene.environment=e.texture;
  m.uFull.value=0;this.rt.scissorTest=true;const ac=r.autoClear;r.autoClear=false;
  for(let i=0;i<N;i++){const y=Math.floor(this.H*i/N),y2=Math.floor(this.H*(i+1)/N);this.rt.scissor.set(0,y,this.W,y2-y);r.setRenderTarget(this.rt);r.render(this.sc,this.cam);r.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);prog((i+1)/N);if(i%2||!wait.ringan)await wait()}
  r.autoClear=ac;this.rt.scissorTest=false}}

// Bahan PBR dengan kabut, angin, dan cahaya tembus daun
export function M(mat,o={}){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='varying vec3 vWp;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  ${o.wind?`{vec3 ip=vec3(0.);
  #ifdef USE_INSTANCING
  ip=instanceMatrix[3].xyz;
  #endif
  float w=pow(max(${o.wt||'position.y'},0.),1.6)*${o.wind.toFixed(4)};float g=sin(uT*1.1+ip.x*.22+ip.z*.17)*.6+sin(uT*2.7+ip.x*.9+position.x*2.)*.3+.35;transformed.x+=w*g;transformed.z+=w*.4*sin(uT*1.7+ip.z*.6+position.z*3.);}`:''}`)
  .replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 q=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;
  #endif
  vWp=(modelMatrix*q).xyz;}`);
  if(o.nf)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
  s.fragmentShader='varying vec3 vWp;\n'+ATMO+s.fragmentShader.replace('#include <fog_fragment>',`${o.tr?`{float s=max(dot(normalize(vWp-cameraPosition),uSun),0.);gl_FragColor.rgb+=diffuseColor.rgb*uSunL*(pow(s,4.)*.5+.05)*${o.tr.toFixed(2)}*clamp(vWp.y*.9,.0,1.);}`:''}
  gl_FragColor.rgb=applyFog(gl_FragColor.rgb,vWp);${o.lava?`{float q=vLv*(.55+.9*vn(vec2(vWp.x*.02,vWp.y*.035+uT*.5)));gl_FragColor.rgb+=uLava*vec3(5.,1.05,.12)*smoothstep(.25,1.1,q)*(1.+.25*sin(uT*2.+vWp.y*.03));}`:''}`);if(o.lava){s.vertexShader='attribute float lv;varying float vLv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLv=lv;');s.fragmentShader='varying float vLv;uniform float uLava;\n'+s.fragmentShader}};mat.customProgramCacheKey=()=>JSON.stringify(o);return mat}
