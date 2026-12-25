// gerak ikan: berenang di bawah permukaan, melompat, dan meronta di tangan
import * as THREE from 'three';
const V=THREE.Vector3,cl=THREE.MathUtils.clamp,lp=THREE.MathUtils.lerp,ss=THREE.MathUtils.smoothstep,TAU=Math.PI*2,sb=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI,redam=(k,dt)=>1-Math.exp(-k*dt);
export class Renang{
  // L panjang (m); lon kesukaan melompat 0..1; dsr ikan dasar
  constructor(G,L,o={}){Object.assign(this,{G,L,o,yaw:null,w:0,f:Math.random()*6,a:.08,c:0,dal:.35+L*.25,vd:0,rol:0,pit:0,v:0,ker:.4,j:null,sis:1,kb:0,mulut:new V,ekor:new V,pusat:new V});G.rotation.order='YZX';G.scale.setScalar(L)}
  // d: x,z letak mulut; ax,az pemancing; lari,gulung; tn tenaga 0..1; sisi arah samping; muka tinggi air; jrk jarak; dsr kedalaman air
  maju(dt,t,d){const L=this.L;if(this.j)return this.udara(dt,t,d);const vx=(d.x-(this.x??d.x))/Math.max(dt,.004),vz=(d.z-(this.z??d.z))/Math.max(dt,.004);this.x=d.x;this.z=d.z;this.v=lp(this.v,Math.min(6,Math.hypot(vx,vz)),redam(6,dt));
    if(Math.abs(d.sisi)>.1)this.sis=Math.sign(d.sisi);const jauh=Math.atan2(-(d.z-d.az),d.x-d.ax),dl=d.lari?.62:d.gulung?2.25:1.45,yT=jauh-this.sis*dl+Math.sin(t*.9)*.18;this.yaw??=yT;
    // menoleh dengan pegas: ikan besar lebih lambat berbelok
    const wn=5.4/(.62+L);{const n=Math.max(1,Math.ceil(dt*wn/.3)),h=dt/n;for(let i=0;i<n;i++){this.w+=(wn*wn*sb(yT-this.yaw)-1.7*wn*this.w)*h;const m=4.6/(.55+L);this.w=cl(this.w,-m,m);this.yaw+=this.w*h}}
    // kibasan ekor: sering dan lebar saat lari, jarang saat lelah, dengan jeda meluncur
    const u=d.lari?.35+.65*d.tn:d.gulung?.12+.42*d.tn:.10+.25*d.tn,sel=d.lari?1:.55+.45*Math.sin(t*1.7+Math.sin(t*.6)*2);this.ker=lp(this.ker,u*sel,redam(d.lari?7:2.6,dt));const fr=cl(.75+2.3*this.ker+.35*this.v/L,.7,4.2)*Math.pow(.8/L,.36);this.f+=TAU*Math.min(5.4,fr)*dt;this.a=lp(this.a,.055+.17*this.ker,redam(5,dt));
    // kepala menggeleng melawan kail
    this.kb=Math.max(0,this.kb-dt);if(d.gulung&&d.tn>.3&&this.kb<=0&&Math.random()<dt*.5)this.kb=.9;const gl=this.kb>0?Math.sin((.9-this.kb)/.9*Math.PI)*Math.sin(t*TAU*Math.min(3.2,2.3*Math.pow(.8/L,.3)))*.42:0;
    this.c=lp(this.c,cl(-this.w*.24,-1.05,1.05)+gl,redam(11,dt));
    const lls=1-d.tn,dkt=1-ss(d.jrk,4,10),pi=this.G.userData.m?.pi?1:0,ts=pi?.05:this.G.userData.atas??.15;let dT=(this.o.dsr?.32:.10)+ts*L*.95+(d.lari?.16*L*d.tn+.10:0);dT*=1-.45*dkt*lls;if(d.gulung)dT-=ts*L*(.45+.45*dkt);dT=Math.min(dT,Math.max(.05,d.dsr-.12));const d0=this.dal;this.dal=lp(this.dal,dT,redam(d.lari?1.5:1.1,dt));const vy=-(this.dal-d0)/Math.max(dt,.004);
    this.pit=lp(this.pit,cl(vy*.32,-.5,.5)+(d.gulung?.10+.16*dkt:0),redam(4,dt));
    // ikan yang lelah rebah ke samping
    this.rol=lp(this.rol,cl(this.w*.16,-.4,.4)+ss(lls,.62,.86)*(.35+.65*dkt)*1.05*this.sis+Math.sin(t*1.1)*.05,redam(2.2,dt));
    this.G.rotation.set(this.rol*(pi?.35:1)-pi*1.42,this.yaw,this.pit);this.G.userData.uL?.set(this.a,this.f,this.c,0);this.mulut.set(d.x,d.muka-this.dal,d.z);this.taruh();return''}
  taruh(){const h=this.pusat.set(1,0,0).applyEuler(this.G.rotation);this.G.position.copy(this.mulut).addScaledVector(h,-.49*this.L);this.ekor.copy(this.mulut).addScaledVector(h,-.92*this.L);this.pusat.copy(this.G.position)}
  // lompatan: lintasan jatuh bebas, badan melengkung kiri-kanan, jatuh miring
  lompat(d){const L=this.L,h=cl(.42+.42*L*(.7+.6*(this.o.lon??.5)),.55,1.75)*(.85+Math.random()*.3),th=1.0+Math.random()*.22,y0=-.52*L*Math.sin(th)-.08,vy=Math.sqrt(2*9.8*(h-y0)),jauh=Math.atan2(-(d.z-d.az),d.x-d.ax),yw=jauh-this.sis*(1.05+Math.random()*.4),vh=Math.min(3.2,vy/Math.tan(th)*.72),T=2*vy/9.8*.97;
    this.j={t:0,T,vy,y0,th,vh,yw,y1:this.yaw??yw,sg:Math.random()<.5?1:-1,k:0,p:new V(this.G.position.x,0,this.G.position.z),muka:d.muka,fr:cl(2.7*Math.pow(.9/L,.32),1.7,3.4),rl:.9+Math.random()*.6}}
  udara(dt,t,d){const j=this.j,L=this.L;j.t+=dt;const q=Math.min(1,j.t/j.T),y=j.y0+j.vy*j.t-4.9*j.t*j.t,yw=lp(j.y1,j.y1+sb(j.yw-j.y1),ss(q,0,.12));let e='';
    const at=y>-.12*L,am=ss(q,.10,.24)*(1-ss(q,.86,1)*.6),b=Math.sin(j.t*TAU*j.fr)*j.sg;this.c=lp(this.c,am*b*1.15,redam(26,dt));this.a=lp(this.a,at?.07:.26,redam(10,dt));this.f+=TAU*(at?j.fr:4.2*Math.pow(.8/L,.36))*dt;
    // badan berputar tetap di udara; kepala dan ekor saling mengimbangi
    this.pit=lp(j.th,-.62-.25*j.th,Math.pow(q,1.25));this.rol=j.sg*j.rl*ss(q,.12,.9);this.yaw=yw-this.c*.30;
    j.p.x+=Math.cos(yw)*j.vh*dt;j.p.z-=Math.sin(yw)*j.vh*dt;this.G.rotation.set(this.rol-(this.G.userData.m?.pi?1.42:0),this.yaw,this.pit);this.G.position.set(j.p.x,j.muka+y,j.p.z);this.G.userData.uL?.set(this.a,this.f,this.c,0);
    const h=this.pusat.set(1,0,0).applyEuler(this.G.rotation);this.mulut.copy(this.G.position).addScaledVector(h,.49*L);this.ekor.copy(this.G.position).addScaledVector(h,-.43*L);this.pusat.copy(this.G.position);
    if(!j.k&&y>-.32*L){j.k=1;e='keluar'}else if(j.k==1&&j.t>j.T*.5&&y<.10*L){j.k=2;e='masuk'}
    if(q>=1){this.j=null;this.dal=cl(j.muka-this.mulut.y,.05,L);this.w=0;this.x=this.mulut.x;this.z=this.mulut.z;this.v=j.vh;e='selesai'}return e}
}
// rontaan di tangan: beberapa hentakan yang makin lemah, diselingi diam
const HT=[[.38,.85,1],[1.75,.7,.8],[3.5,.6,.5],[6.2,.5,.32]];
export function ronta(t,L){let E=0;for(const[a,d,k]of HT)if(t>a&&t<a+d)E=k*Math.sin((t-a)/d*Math.PI)**2;if(t>9){const q=(t-9)%7.5;if(q<.6)E=.28*Math.sin(q/.6*Math.PI)**2}const f=cl(3.1*Math.pow(.6/L,.34),1.7,3.8);return{E,b:Math.sin(t*TAU*f)*E,r:Math.sin(t*TAU*f-.9)*E,f}}
// jendela air: permukaan di sekitar ikan dibuat tembus supaya badannya terlihat dari atas
export class JendelaAir{
  constructor(s,D){this.D=D;this.u={value:0};this.c=new THREE.Color;const g=new THREE.SphereGeometry(1,24,8,0,TAU,Math.PI/2,Math.PI/2);this.b=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,uniforms:{uDangkal:D.u.uDangkal,uDalam:D.u.uDalam,uHor:D.u.uHor,uZen:D.u.uZen,uSunC:D.u.uSunC,uSun:D.u.uSun,uMk:this.u,uD:D.u.uD,uKeruh:D.u.uKeruh,uIkan:D.u.uIkan,uIkanD:D.u.uIkanD},vertexShader:'varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`uniform vec3 uDangkal,uDalam,uHor,uZen,uSunC,uSun;uniform vec4 uIkan;uniform float uIkanD,uKeruh,uMk;uniform sampler2D uD;varying vec3 P;void main(){vec3 v=normalize(cameraPosition-P);float y=max(v.y,.04);vec2 p=P.xz+v.xz*max(0.,uMk-P.y)/y;float de=max(texture2D(uD,p/200.+.5).r*-1.,0.);
      float mi=uIkan.w*(1.-smoothstep(uIkan.z*.35,uIkan.z,length(p-v.xz*min(uIkanD/y,uIkanD*9.)-uIkan.xy)))*smoothstep(.02,.3,de);if(mi<.004)discard;float tr=exp(-de*mix(.42,2.2,uKeruh));vec3 lit=uHor*.42+uZen*.3+uSunC*max(uSun.y,.08)*.75;gl_FragColor=vec4((mix(uDangkal,uDalam,1.-exp(-de*.24))+uDangkal*.04)*lit,(1.-tr)*mi/(tr+(1.-tr)*mi));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));this.b.renderOrder=1;this.b.visible=false;this.b.frustumCulled=false;s.add(this.b)}
  // warna air sama dengan rumus di permukaan
  atur(r,muka,dt,on=1){const D=this.D,u=D.u,U=this.D.u.uIkan.value,n=k=>{const v=u[k].value;return v.isColor?[v.r,v.g,v.b]:[v.x,v.y,v.z]};U.w=lp(U.w,on,redam(3,dt));if(!r){U.w=0;this.b.visible=false;return}
    const p=r.pusat,h=n('uHor'),z=n('uZen'),s=n('uSunC'),a=n('uDangkal'),b=n('uDalam'),sy=Math.max(u.uSun.value.y,.08),de=Math.max(0,-D.H(p.x,p.z)),q=1-Math.exp(-de*.24),W=[0,1,2].map(i=>{const l=h[i]*.42+z[i]*.3+s[i]*sy*.75;return(lp(a[i],b[i],q)+a[i]*.04)*l});this.c.setRGB(...W,THREE.LinearSRGBColorSpace);this.u.value=muka;
    const R=.4+r.L*.85;U.set(p.x,p.z,R,U.w);u.uIkanD.value=Math.max(.02,muka-p.y);this.b.visible=U.w>.02;const Rb=R*2.6+.8,dm=Math.min(de,...[[1,0],[-1,0],[0,1],[0,-1]].map(([x,z])=>-D.H(p.x+x*R,p.z+z*R)));this.b.scale.set(Rb,cl(Math.max((dm-.1)*.88,muka-p.y+.12*r.L),.2,Rb),Rb);this.b.position.set(p.x,muka-.10,p.z);r.G.userData.air?.(this.c,muka,.1+1.2*(u.uKeruh.value||0))}
}
// semburan air dan buih saat ikan memecah permukaan
const kanvas=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
export class Semburan{
  constructor(s,D){this.D=D;const T=[0,1].map(()=>kanvas(128,(x,n)=>{for(const[r,a,sy]of[[.40,.62,1.25],[.26,.5,1.9]]){const g=x.createRadialGradient(0,0,0,0,0,n*r);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.55,`rgba(255,255,255,${a*.38})`);g.addColorStop(1,'rgba(255,255,255,0)');x.save();x.translate(n/2,n*.97);x.scale(1,sy);x.fillStyle=g;x.beginPath();x.arc(0,0,n*r,Math.PI,0);x.fill();x.restore()}for(let i=0;i<46;i++){const a=(Math.random()-.5)*1.5,r=n*(.30+.62*Math.random()),X=n/2,Y=n*.97,g=x.createLinearGradient(X,Y,X+Math.sin(a)*r,Y-Math.cos(a)*r);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');x.strokeStyle=g;x.lineWidth=1.5+Math.random()*5;x.beginPath();x.moveTo(X+(Math.random()-.5)*n*.3,Y);x.quadraticCurveTo(X+Math.sin(a)*r*.4,Y-r*.6,X+Math.sin(a)*r,Y-Math.cos(a)*r);x.stroke()}
      for(let i=0;i<240;i++){const a=(Math.random()-.5)*2.1,r=n*(.08+.86*Math.random()**.8);x.fillStyle=`rgba(255,255,255,${.25+.7*Math.random()})`;x.beginPath();x.arc(n/2+Math.sin(a)*r*.62,n*.97-Math.cos(a)*r,.4+Math.random()**3*2.4,0,7);x.fill()}}));
    const B=kanvas(128,(x,n)=>{for(let i=0;i<620;i++){const a=Math.random()*6.283,q=Math.random()**.62,r=q*n*.47;x.fillStyle=`rgba(255,255,255,${(1-q)*.42+.05})`;x.beginPath();x.arc(n/2+Math.cos(a)*r,n/2+Math.sin(a)*r,1+Math.random()*4.5*(1.1-q),0,7);x.fill()}x.globalCompositeOperation='destination-out';for(let i=0;i<170;i++){const a=Math.random()*6.283,r=Math.random()**.5*n*.48;x.fillStyle=`rgba(0,0,0,${.35+Math.random()*.5})`;x.beginPath();x.arc(n/2+Math.cos(a)*r,n/2+Math.sin(a)*r,1+Math.random()*4.2,0,7);x.fill()}});
    this.S=Array.from({length:8},(_,i)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:T[i%2],transparent:true,depthWrite:false,opacity:0}));m.center.set(.5,.03);m.visible=false;m.renderOrder=4;s.add(m);return{m,t:9,d:1}});const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);
    this.B=Array.from({length:6},()=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:B,transparent:true,depthWrite:false,opacity:0}));m.visible=false;m.renderOrder=3;s.add(m);return{m,t:9,d:1}});this.i=this.j=0;this.w=new THREE.Color}
  buih(p,k,lama=2.2){const b=this.B[this.j++%6];b.t=0;b.d=lama;b.k=k;b.m.position.copy(p);b.m.rotation.y=Math.random()*6}
  sembur(p,k){for(let i=0;i<3;i++){const b=this.S[this.i++%8];b.t=-i*.045;b.d=.62+.12*k+Math.random()*.15;b.k=k*(1-.2*i);b.a=(i-1)*.34*(Math.random()<.5?1:-1);b.m.position.copy(p);b.m.position.x+=(Math.random()-.5)*.3*k;b.m.position.z+=(Math.random()-.5)*.3*k;b.y=p.y}this.buih(p,1.5*k,2.4)}
  maju(dt){let ada=0;for(const b of this.S)if(b.t<b.d){b.t+=dt;ada=1}for(const b of this.B)if(b.t<b.d){b.t+=dt;ada=1}if(!ada&&!this.ad)return;this.ad=ada;const u=this.D.u,h=u.uHor.value,s=u.uSunC.value,y=Math.max(u.uSun.value.y,.05),c=this.w.setRGB(h.r*.62+s.r*y*.62,h.g*.62+s.g*y*.62,h.b*.62+s.b*y*.62,THREE.LinearSRGBColorSpace);
    for(const b of this.S){const q=b.t/b.d,on=q>0&&q<1;b.m.visible=on;if(!on)continue;const t=b.t,H=Math.max(.02,b.k*(3.1*t/b.d-2.55*(t/b.d)**2)*.98);b.m.scale.set(b.k*(.62+.75*q),H+.25*b.k*(1-q),1);b.m.material.rotation=b.a*.5;b.m.material.opacity=Math.min(1,q*9)*(1-q)**1.1*.95;b.m.material.color.copy(c)}
    for(const b of this.B){const q=b.t/b.d,on=q>=0&&q<1;b.m.visible=on;if(!on)continue;const p=b.m.position;p.y=this.D.tinggi(p.x,p.z)+.025;b.m.scale.setScalar(b.k*(.75+.7*Math.sqrt(q)));b.m.material.opacity=Math.min(1,q*8)*(1-q)**1.4*.85;b.m.material.color.copy(c)}}
}
