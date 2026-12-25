// Pengolahan gambar akhir: cahaya melebar, berkas matahari, gradasi warna.
import * as THREE from 'three';
const VS=`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Sinema{
  constructor(ren){this.r=ren;const T=(o={})=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false,...o});this.a=T({depthBuffer:true,samples:4});this.b=[T(),T(),T(),T()];this.ray=T();
    this.c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.m=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.m.frustumCulled=false;this.s=new THREE.Scene();this.s.add(this.m);
    const M=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 q;'+f,uniforms:u,depthTest:false,depthWrite:false});
    this.dn=M(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(t,q+o*px).rgb,vec3(14.));}c+=min(texture2D(t,q).rgb,vec3(14.))*2.;c/=6.;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.72,th*1.7,l);}gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2},th:{value:0}});
    this.ry=M(`uniform sampler2D t;uniform vec2 s;uniform float k;void main(){vec3 c=vec3(0.);vec2 d=(s-q)/26.;float w=1.;vec2 p=q+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);for(int i=0;i<24;i++){vec2 e=step(vec2(0.),p)*step(p,vec2(1.));c+=texture2D(t,p).rgb*w*e.x*e.y;w*=.94;p+=d;}gl_FragColor=vec4(c/14.*k,1.);}`,{t:{value:null},s:{value:new THREE.Vector2},k:{value:0}});
    this.ak=M(`uniform sampler2D t,b0,b1,b2,b3,ry;uniform vec2 px;uniform float w,vg,dg;
      void main(){vec3 c=texture2D(t,q).rgb;vec3 n=texture2D(t,q+vec2(px.x,0.)).rgb+texture2D(t,q-vec2(px.x,0.)).rgb+texture2D(t,q+vec2(0.,px.y)).rgb+texture2D(t,q-vec2(0.,px.y)).rgb;c=max(c+clamp((c-n*.25)*.32,-.12,.12),0.);
       c+=texture2D(b1,q).rgb*.1+texture2D(b2,q).rgb*.1+texture2D(b3,q).rgb*.12+texture2D(ry,q).rgb;
       float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.17);c*=mix(vec3(.93,1.,1.07),vec3(1.035,1.,.955),smoothstep(.04,.8,l));c=mix(c,c*vec3(.86,.95,1.1),dg);
       c=pow(max(c,0.),vec3(1.07))*1.06;vec2 v=(q-.5)*vec2(1.05,1.);c*=1.-vg*smoothstep(.12,.62,dot(v,v)*1.35);
       c+=(fract(sin(dot(gl_FragCoord.xy+w,vec2(12.9898,78.233)))*43758.5453)-.5)*.008;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
      {t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},ry:{value:null},px:{value:new THREE.Vector2},w:{value:0},vg:{value:.42},dg:{value:0}});}
  ukur(w,h){this.a.setSize(w,h);let k=2;for(const b of this.b){k*=2;b.setSize(Math.max(2,w/k|0),Math.max(2,h/k|0))}this.ray.setSize(this.b[1].width,this.b[1].height)}
  go(m,t){this.m.material=m;this.r.setRenderTarget(t);this.r.render(this.s,this.c)}
  gambar(sc,cam,o){const r=this.r;r.setRenderTarget(this.a);r.render(sc,cam);const au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;let s=this.a.texture,sw=this.a.width,sh=this.a.height;
    this.b.forEach((b,i)=>{const u=this.dn.uniforms;u.t.value=s;u.px.value.set((i?1:1.5)/sw,(i?1:1.5)/sh);u.th.value=i?0:1.15;this.go(this.dn,b);s=b.texture;sw=b.width;sh=b.height});
    const p=o.sun.clone().multiplyScalar(1000).add(cam.position).project(cam),d=cam.getWorldDirection(new THREE.Vector3).dot(o.sun);const k=d>.15?Math.min(1,(d-.15)*2)*(1-Math.min(1,Math.max(0,Math.max(Math.abs(p.x),Math.abs(p.y))-1)*.9)):0;const R=this.ry.uniforms;R.t.value=this.b[1].texture;R.s.value.set(p.x*.5+.5,p.y*.5+.5);R.k.value=k*o.berkas;this.go(this.ry,this.ray);
    const u=this.ak.uniforms;u.t.value=this.a.texture;u.b0.value=this.b[0].texture;u.b1.value=this.b[1].texture;u.b2.value=this.b[2].texture;u.b3.value=this.b[3].texture;u.ry.value=this.ray.texture;u.px.value.set(1/this.a.width,1/this.a.height);u.w.value=o.t*60%97;u.dg.value=o.dingin||0;this.go(this.ak,null);r.shadowMap.autoUpdate=au}
}
