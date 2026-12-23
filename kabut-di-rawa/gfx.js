// Mesin gambar ringan: tanaman dihitung per titik sudut, pemandangan jauh dipanggang jadi satu lapisan, efek cahaya hemat
import * as THREE from 'three';
import{U,ATMO}from'./sky.js?v=5d06a51e';
U.uTor={value:new THREE.Vector4(0,0,-1,0)};
// Bahan tanaman: cahaya & kabut dihitung di vertex, pixelnya nyaris gratis
export function veg(o={}){const tint=new THREE.Color(1,1,1);const m=new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,uniforms:{...U,uTint:{value:tint},uMap:{value:o.map||null}},
 vertexShader:`varying vec3 vC;${o.map?'varying vec2 vU2;':''}uniform vec3 uTint;uniform vec4 uTor;`+ATMO+`
 void main(){vec3 p=position,n=normal,c=color*uTint;vec3 ip=vec3(0.);
 #ifdef USE_INSTANCING
 ip=instanceMatrix[3].xyz;
 #endif
 #ifdef USE_INSTANCING_COLOR
 c*=instanceColor;
 #endif
 ${o.wind?`{float w=pow(max(position.y,0.),1.6)*${o.wind.toFixed(4)};float g=sin(uT*1.1+ip.x*.22+ip.z*.17)*.6+sin(uT*2.7+ip.x*.9+position.x*2.)*.3+.35;p.x+=w*g;p.z+=w*.4*sin(uT*1.7+ip.z*.6+position.z*3.);}`:''}
 vec4 q=vec4(p,1.);
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
 #endif
 vec4 w=modelMatrix*q;n=normalize(mat3(modelMatrix)*n);vec3 v=normalize(w.xyz-cameraPosition);
 float nd=dot(n,uSun);vec3 amb=mix(uHor*.18+uMid*.12,uMid*.62+uHor*.3+uZen*.2,n.y*.5+.5)*1.08;
 vec3 l=c*(uSunL*max(nd,${o.flat?'0.':'.12'})*.334+amb);
 ${o.spec?`vec3 h=normalize(uSun-v);l+=uSunL*pow(max(dot(n,h),0.),22.)*${o.spec.toFixed(3)}+(uMid*.5+uHor*.5)*pow(1.-max(dot(n,-v),0.),4.)*${(o.spec*1.2).toFixed(3)};`:''}
 ${o.tr?`{float s=max(dot(v,uSun),0.);l+=c*uSunL*(pow(s,4.)*.5+.05)*${o.tr.toFixed(2)}*clamp(w.y*.9,0.,1.);}`:''}
 if(uTor.w>0.){float d=length(w.xyz-cameraPosition);l+=c*uTor.w*smoothstep(.955,.995,dot(v,uTor.xyz))/(d+2.);}
 vC=applyFog(l,w.xyz);${o.map?'vU2=uv;':''}gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 vC;${o.map?`varying vec2 vU2;uniform sampler2D uMap;void main(){vec4 t=texture2D(uMap,vU2);if(t.a<.42)discard;gl_FragColor=vec4(vC*t.rgb,1.);}`:'void main(){gl_FragColor=vec4(vC,1.);}'}`});m.color=tint;return m}

// Gabungkan semua mesh diam dengan bahan & lapisan sama menjadi satu
export function gabung(root,skip=[]){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),B=new Map();
 const jalan=o=>{for(const c of[...o.children]){if(skip.includes(c)||c.userData.gabung)continue;if(c.isMesh&&!c.isInstancedMesh&&c.material.isMaterial&&!c.material.isShaderMaterial&&!c.geometry.isInstancedBufferGeometry){const k=c.material.uuid+c.layers.mask;if(!B.has(k))B.set(k,[]);B.get(k).push(c)}else jalan(c)}};jalan(root);
 for(const L of B.values()){if(L.length<2)continue;const P=[],N=[],T=[],I=[],v=new THREE.Vector3(),m=new THREE.Matrix4(),nm=new THREE.Matrix3();let b=0;
  for(const o of L){m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);T.push(u?u.getX(i):0,u?u.getY(i):0)}
   if(g.index)for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+b);else for(let i=0;i<p.count;i++)I.push(i+b);b+=p.count;o.removeFromParent()}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));G.setIndex(I);const M=new THREE.Mesh(G,L[0].material);M.layers.mask=L[0].layers.mask;M.receiveShadow=L[0].receiveShadow;M.userData.gabung=1;root.add(M)}}

// Panorama jauh: gunung, daratan, pohon > 60 m digambar sekali per level ke silinder (lapisan 2)
export class Jauh{
 constructor(r,sc,W){this.r=r;this.sc=sc;this.N=26;this.A=78*Math.PI/180;this.a=-.035;this.b=.31;this.W=W;this.H=Math.round(W*(this.b-this.a)/(2*this.A)/2)*2;
  this.rt=new THREE.WebGLRenderTarget(W,this.H,{type:THREE.HalfFloatType,generateMipmaps:false});const R=61,n=64,P=[],T=[],I=[];
  for(let i=0;i<=n;i++){const z=-this.A+2*this.A*i/n;for(const[h,v]of[[this.a,0],[this.b,1]]){P.push(R*Math.sin(z),1.32+R*h,-R*Math.cos(z));T.push(i/n,v)}if(i<n){const k=i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);
  this.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{t:{value:this.rt.texture}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);if(gl_FragColor.a<.004)discard;}'}));this.mesh.frustumCulled=false;this.mesh.renderOrder=1;sc.add(this.mesh);
  const w=this.air=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({colorWrite:false}));w.layers.set(2);w.renderOrder=-20;sc.add(w);
  this.cam=new THREE.PerspectiveCamera();this.cam.layers.set(2);this.cam.position.set(0,1.32,0)}
 async bake(tunggu){const r=this.r,s=this.A/this.N,n=60,c=this.cam,rt=this.rt,cc=r.getClearColor(new THREE.Color()),ca=r.getClearAlpha(),sh=r.shadowMap.autoUpdate;
  c.projectionMatrix.makePerspective(-Math.tan(s)*n,Math.tan(s)*n,this.b*n,this.a*n,n,7000);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  for(let i=0;i<this.N;i++){const x=Math.round(this.W*i/this.N),x2=Math.round(this.W*(i+1)/this.N);c.rotation.set(0,this.A-s*(2*i+1),0);c.updateMatrixWorld(true);rt.viewport.set(x,0,x2-x,this.H);rt.scissor.set(x,0,x2-x,this.H);rt.scissorTest=true;
   r.shadowMap.autoUpdate=false;r.setClearColor(0,0);r.setRenderTarget(rt);r.clear();r.render(this.sc,c);r.setRenderTarget(null);r.setClearColor(cc,ca);r.shadowMap.autoUpdate=sh;const gl=r.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));if(i%2)await tunggu()}}}

// Efek akhir: cahaya menyebar (bloom), sinar matahari, warna, penajaman
const fv='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Efek{
 constructor(r){this.r=r;const o={type:THREE.HalfFloatType,depthBuffer:false};this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});this.L=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,o));this.ray=new THREE.WebGLRenderTarget(4,4,o);
  const mk=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:fv,fragmentShader:'varying vec2 vUv;'+f,depthTest:false,depthWrite:false});
  const t=()=>({t:{value:null},p:{value:new THREE.Vector2}});
  this.mA=mk(t(),`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=texture2D(t,vUv+o*p).rgb;if(any(isnan(s))||any(isinf(s)))s=vec3(0.);c+=min(s,vec3(12.));}c*=.25;float l=dot(c,vec3(.3,.59,.11));gl_FragColor=vec4(c*smoothstep(1.15,1.75,l),1.);}`);
  this.mD=mk(t(),`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=texture2D(t,vUv+p).rgb+texture2D(t,vUv-p).rgb+texture2D(t,vUv+vec2(p.x,-p.y)).rgb+texture2D(t,vUv+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/8.,1.);}`);
  this.mU=mk(t(),`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,vUv+vec2(p.x*2.,0.)).rgb+texture2D(t,vUv-vec2(p.x*2.,0.)).rgb+texture2D(t,vUv+vec2(0.,p.y*2.)).rgb+texture2D(t,vUv-vec2(0.,p.y*2.)).rgb;c+=2.*(texture2D(t,vUv+p).rgb+texture2D(t,vUv-p).rgb+texture2D(t,vUv+vec2(p.x,-p.y)).rgb+texture2D(t,vUv+vec2(-p.x,p.y)).rgb);gl_FragColor=vec4(c/12.*.85,1.);}`);this.mU.blending=THREE.AdditiveBlending;this.mU.transparent=true;
  this.u={tDiffuse:{value:null},tB:{value:null},tR:{value:null},uE:{value:1},uS:{value:new THREE.Vector3},uT:{value:0},uF:{value:0},uL:{value:0},uA:{value:1},uB:{value:.2},uP:{value:new THREE.Vector3}};
  this.mR=mk({t:{value:null},uS:this.u.uS,uA:this.u.uA},`uniform sampler2D t;uniform vec3 uS;uniform float uA;void main(){float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec2 d=(uS.xy-vUv)/12.;vec3 g=vec3(0.);float w=1.;for(int i=0;i<12;i++){g+=min(texture2D(t,vUv+d*(float(i)+n)).rgb,vec3(4.))*w;w*=.92;}gl_FragColor=vec4(g/12.*exp(-length((uS.xy-vUv)*vec2(uA,1.))*2.6),1.);}`);
  this.mF=mk(this.u,`uniform sampler2D tDiffuse,tB,tR;uniform float uE,uT,uF,uL,uB;uniform vec3 uS,uP;
   vec3 aces(vec3 c){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(b*c,0.,1.);}
   void main(){vec2 q=vUv-.5;vec3 c=texture2D(tDiffuse,vUv).rgb;
   if(uP.z>0.){vec2 e=uP.xy;const vec3 k=vec3(.3,.59,.11);vec3 A=texture2D(tDiffuse,vUv+vec2(-e.x,-e.y)*.75).rgb,B=texture2D(tDiffuse,vUv+vec2(e.x,-e.y)*.75).rgb,C=texture2D(tDiffuse,vUv+vec2(-e.x,e.y)*.75).rgb,D=texture2D(tDiffuse,vUv+e*.75).rgb;
    float a=sqrt(dot(A,k)),b=sqrt(dot(B,k)),d=sqrt(dot(C,k)),f=sqrt(dot(D,k)),m=sqrt(dot(c,k)),mn=min(m,min(min(a,b),min(d,f))),mx=max(m,max(max(a,b),max(d,f)));
    if(mx-mn>max(.045,mx*.11)){vec2 g=vec2(-((a+b)-(d+f)),(a+d)-(b+f));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+d+f)*.03,.006)),-5.,5.)*e;vec3 r=.5*(texture2D(tDiffuse,vUv+g*-.1667).rgb+texture2D(tDiffuse,vUv+g*.1667).rgb),r2=r*.5+.25*(texture2D(tDiffuse,vUv-g*.5).rgb+texture2D(tDiffuse,vUv+g*.5).rgb);float l=sqrt(dot(r2,k));c=l<mn||l>mx?r:r2;}
    else c=clamp(c+(c-(A+B+C+D)*.25)*.35,c*.7,c*1.3);}
   if(any(isnan(c)))c=vec3(0.);c+=texture2D(tB,vUv).rgb*uB;if(uS.z>0.)c+=texture2D(tR,vUv).rgb*uS.z*.4;
   float n=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453);
   c*=uE*(1.-dot(q,q)*.55);c+=uF*vec3(.5,.3,.12);c*=1.+uL*2.4;c+=uL*vec3(.05,.06,.08);c=aces(c*1.12);float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,1.2);c=mix(c,c*c*(3.-2.*c),.35);
   c=mix(c*12.92,1.055*pow(max(c,1e-4),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(n-.5)*.012,1.);}`);
  this.sc=new THREE.Scene();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));this.q=new THREE.Mesh(g,this.mF);this.q.frustumCulled=false;this.sc.add(this.q);this.cam=new THREE.Camera();this.sinar=true;this.S=1}
 ukuran(w,h,s,ms){if(this.rt.samples!==ms){this.rt.dispose();this.rt.samples=ms}this.rt.setSize(w,h);let a=w,b=h;for(let i=0;i<4;i++){const k=i?2:4;a=Math.max(2,a/k|0);b=Math.max(2,b/k|0);this.L[i].setSize(a,b)}this.ray.setSize(this.L[0].width,this.L[0].height);this.u.uP.value.set(1/w,1/h,s)}
 pas(m,rt){this.q.material=m;this.r.setRenderTarget(rt);this.r.render(this.sc,this.cam)}
 gambar(sc,cam){const r=this.r,L=this.L,ac=r.autoClear;r.setRenderTarget(this.rt);r.clear();r.render(sc,cam);r.autoClear=false;const px=(m,t)=>{m.uniforms.t.value=t.texture;m.uniforms.p.value.set(1/t.width,1/t.height)};
  px(this.mA,this.rt);this.pas(this.mA,L[0]);if(this.sinar&&this.u.uS.value.z>0){this.mR.uniforms.t.value=L[0].texture;this.pas(this.mR,this.ray);this.u.tR.value=this.ray.texture}
  for(let i=1;i<4;i++){px(this.mD,L[i-1]);this.pas(this.mD,L[i])}for(let i=3;i>0;i--){px(this.mU,L[i]);this.pas(this.mU,L[i-1])}
  this.u.tDiffuse.value=this.rt.texture;this.u.tB.value=L[0].texture;if(!this.sinar)this.u.uS.value.z=0;this.pas(this.mF,null);r.autoClear=ac}}
