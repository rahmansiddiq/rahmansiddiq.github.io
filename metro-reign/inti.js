// Inti gambar: seragam bersama, kabut & bayangan dua tingkat, cahaya lampu kota, langit, pantulan, dan pasca-proses.
import * as THREE from 'three';
export const U = {
  uSM: { value: new THREE.Vector3(0, 1, 0) }, uWM: { value: new THREE.Color() }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlo: { value: new THREE.Color() },
  uKab: { value: new THREE.Vector4(.00032, .012, 0, 1) }, uMalam: { value: 0 }, uBasah: { value: 0 }, uT: { value: 0 }, uAwan: { value: .45 }, uLangit: { value: null }, uLampu: { value: null }, uLampuK: { value: 0 }, uAng: { value: 1 }, uKilat: { value: 0 }, uPijar: { value: new THREE.Vector4(0, 0, 0, 0) }, uPijarW: { value: new THREE.Color(1, .7, .4) }, uSorP: { value: new THREE.Vector3() }, uSorD: { value: new THREE.Vector3(0, 0, 1) }, uSorI: { value: 0 },
};
export const BIT = `
uniform vec3 uSM,uWM,uZen,uHor,uGlo;uniform vec4 uKab;uniform float uMalam,uBasah,uT,uAwan,uKilat;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 cakra(vec3 d){float s=max(dot(d,uSM),0.);return uHor+uGlo*(.55*pow(s,6.)+.5*pow(s,2.)*.5);}
`;
const C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vWP;\n#endif';
C.fog_vertex = `#ifdef USE_FOG
vec4 wpF=vec4(transformed,1.);
#ifdef USE_INSTANCING
wpF=instanceMatrix*wpF;
#endif
vWP=(modelMatrix*wpF).xyz;
#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG
varying vec3 vWP;uniform highp sampler3D uLangit;uniform sampler2D uLampu;uniform float uLampuK,uSorI;uniform vec4 uPijar;uniform vec3 uPijarW,uSorP,uSorD;${BIT}
float visL(vec3 p){vec3 q=vec3((p.x+960.)/1760.,(p.y-2.)/132.,(p.z+700.)/1240.);if(q.x<0.||q.z<0.||q.x>1.||q.z>1.)return 1.;return mix(texture(uLangit,q).r,1.,smoothstep(.92,1.,q.y));}
vec4 lampuL(vec3 p){vec2 q=vec2((p.x+960.)/1760.,(p.z+700.)/1240.);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec4(0,0,0,1);vec4 t=texture2D(uLampu,q);t.rgb*=t.rgb*1.6;return t;}
vec3 kabut(vec3 c,vec3 wp){vec3 d=wp-cameraPosition;float L=length(d);d/=L;float hy=uKab.y,a=exp(-max(cameraPosition.y,0.)*hy),k=d.y*hy;float w=abs(k)>1e-4?(1.-exp(-L*k))/k:L;float f=1.-exp(-uKab.x*a*max(w,0.));vec3 fc=cakra(normalize(vec3(d.x,max(d.y,0.),d.z)));return mix(c,fc,clamp(f,0.,1.));}
#endif`;
C.fog_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb=kabut(gl_FragColor.rgb,vWP);\n#endif';
C.shadowmap_pars_fragment += `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
float tp(sampler2D m,vec2 u,float z){return step(z,unpackRGBAToDepth(texture2D(m,u)));}
float pcf(sampler2D m,vec2 u,float z,vec2 sz){vec2 p=u*sz-.5,f=fract(p),b=(floor(p)+.5)/sz,e=1./sz;
#ifdef BAYANG_HALUS
vec2 e2=e*2.;float a=tp(m,b-e,z),c=tp(m,b+vec2(0,-e.y),z),d=tp(m,b+vec2(e.x,-e.y),z),g=tp(m,b+vec2(e2.x,-e.y),z),h=tp(m,b+vec2(-e.x,0),z),i=tp(m,b,z),j=tp(m,b+vec2(e.x,0),z),k=tp(m,b+vec2(e2.x,0),z),l=tp(m,b+vec2(-e.x,e.y),z),n=tp(m,b+vec2(0,e.y),z),o=tp(m,b+e,z),q=tp(m,b+vec2(e2.x,e.y),z),r=tp(m,b+vec2(-e.x,e2.y),z),s=tp(m,b+vec2(0,e2.y),z),t=tp(m,b+vec2(e.x,e2.y),z),v=tp(m,b+e2,z);
vec4 x0=vec4(a+c,c+d,d+g,0),x1=vec4(h+i,i+j,j+k,0),x2=vec4(l+n,n+o,o+q,0),x3=vec4(r+s,s+t,t+v,0);vec4 y0=mix(vec4(a,c,d,0),vec4(c,d,g,0),f.x),y1=mix(vec4(h,i,j,0),vec4(i,j,k,0),f.x),y2=mix(vec4(l,n,o,0),vec4(n,o,q,0),f.x),y3=mix(vec4(r,s,t,0),vec4(s,t,v,0),f.x);vec4 z0=mix(y0,y1,f.y),z1=mix(y1,y2,f.y),z2=mix(y2,y3,f.y);return dot(z0+z1+z2,vec4(1))/9.;
#else
float a=tp(m,b,z),c=tp(m,b+vec2(e.x,0),z),d=tp(m,b+vec2(0,e.y),z),g=tp(m,b+e,z);return mix(mix(a,c,f.x),mix(d,g,f.x),f.y);
#endif
}
float bayang(){float r=1.;
vec3 a=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;vec2 q=abs(a.xy-.5);float w=smoothstep(.49,.44,max(q.x,q.y))*step(a.z,1.);
#if NUM_DIR_LIGHT_SHADOWS > 1
if(w<1.){vec3 b=vDirectionalShadowCoord[1].xyz/vDirectionalShadowCoord[1].w;vec2 g=abs(b.xy-.5);float v=smoothstep(.495,.46,max(g.x,g.y))*step(b.z,1.);if(v>0.)r=mix(1.,pcf(directionalShadowMap[1],b.xy,b.z+directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowMapSize),v);}
#endif
if(w>0.)r=mix(r,pcf(directionalShadowMap[0],a.xy,a.z+directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowMapSize),w);return r;}
#endif
`;
{ // satu matahari, bayangannya gabungan peta dekat + jauh
  const s = C.lights_fragment_begin, a = s.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = s.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
  C.lights_fragment_begin = s.slice(0, a) + `float bygM=1.;
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
DirectionalLight directionalLight=directionalLights[0];getDirectionalLightInfo(directionalLight,directLight);
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
if(receiveShadow&&dot(geometryNormal,directLight.direction)>-.4)bygM=bayang();directLight.color*=bygM;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
` + s.slice(b);
  C.aomap_fragment += `
#ifdef USE_FOG
{vec3 nW=inverseTransformDirection(normal,viewMatrix);float vs=visL(vWP+nW*2.5+vec3(0,1.,0));vec4 lm=lampuL(vWP+nW*1.2);float dk=vWP.y;
#ifdef AO_TANAH
float ag=mix(lm.a,1.,smoothstep(3.4,5.5,dk));
#else
float ag=mix(mix(lm.a,1.,.45),1.,smoothstep(3.4,5.5,dk));
#endif
#ifdef AOT
float at=AOT;
#else
float at=1.;
#endif
float o=vs*ag*at;reflectedLight.indirectDiffuse*=.22+.78*o;reflectedLight.indirectDiffuse+=uWM*(max(uSM.y,0.)*.42+.05)*(.35+.65*vs)*at*(.75-.25*nW.y)*BRDF_Lambert(material.diffuseColor);reflectedLight.indirectSpecular*=mix(o,1.,.15);
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=mix(vs*at,1.,.22);
#endif
float bk=step(60.,dk)*step(vWP.x,-690.)*step(vWP.z,-370.);float hf=exp(-max(dk-mix(3.4,88.,bk),0.)*.17)*max(step(dk,60.),bk);vec3 La=lm.rgb*uLampuK*hf*at*(.55+.45*max(nW.y,0.)+.25*abs(nW.x+nW.z)*.7);reflectedLight.directDiffuse+=La*BRDF_Lambert(material.diffuseColor);reflectedLight.directSpecular+=La*material.specularColor*(1.-material.roughness)*.8;
if(uPijar.w>0.){vec3 l=uPijar.xyz-vWP;float d2=dot(l,l);reflectedLight.directDiffuse+=uPijarW*uPijar.w*(.25+.75*max(dot(nW,l)/sqrt(d2+.01),0.))/(1.+d2*.10)*BRDF_Lambert(material.diffuseColor);}
if(uSorI>0.){vec3 l=uSorP-vWP;float d=length(l);l/=d;float c=dot(-l,uSorD),s=smoothstep(.80,.985,c)*(.35+.65*smoothstep(.02,-.10,-l.y-uSorD.y));vec3 q=vec3(1.,.93,.80)*uSorI*s/(1.+d*d*.0035)*smoothstep(110.,30.,d);reflectedLight.directDiffuse+=q*max(dot(nW,l),0.)*BRDF_Lambert(material.diffuseColor);vec3 H=normalize(l+normalize(cameraPosition-vWP));reflectedLight.directSpecular+=q*material.specularColor*pow(max(dot(nW,H),0.),mix(160.,8.,material.roughness))*(1.-material.roughness)*1.4;}
reflectedLight.indirectDiffuse+=uKilat*BRDF_Lambert(material.diffuseColor)*vs*(.4+.6*max(nW.y,0.));}
#endif`;
}
const asliBC = THREE.Material.prototype.onBeforeCompile;
// setiap material dunia memanggil ini supaya seragam bersama terpasang
export function pasang(m, f, kunci = '') { const l = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { if (l !== asliBC) l.call(m, s, r); for (const k of ['uSM', 'uWM', 'uZen', 'uHor', 'uGlo', 'uKab', 'uMalam', 'uBasah', 'uT', 'uAwan', 'uLangit', 'uLampu', 'uLampuK', 'uKilat', 'uAng', 'uPijar', 'uPijarW', 'uSorP', 'uSorD', 'uSorI']) s.uniforms[k] = U[k]; if (KUAL.halus) s.fragmentShader = '#define BAYANG_HALUS\n' + s.fragmentShader; f && f(s, r); }; m.customProgramCacheKey = () => kunci + (KUAL.halus ? 'h' : 'k'); return m; }
export const KUAL = { halus: true };
// ---------------- langit
const GL_LANGIT = `${BIT}varying vec3 vD;uniform float uMat,uBintang;uniform vec3 uBulan;
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<OKT;i++){s+=a*vn(p);p=p*2.03+vec2(3.1,1.7);a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 h=cakra(normalize(vec3(d.x,0.,d.z)));vec3 c=mix(h,uZen,1.-exp(-y*4.2));float s=max(dot(d,uSM),0.);c+=uGlo*(pow(s,48.)*.55+pow(s,350.)*1.2)*uMat;
if(d.y<0.)c=mix(h,uHor*.42+uZen*.12,smoothstep(0.,-.10,d.y));
if(uBintang>.01&&d.y>0.){vec3 g=floor(d*210.);float r=h3(g);vec3 f=fract(d*210.)-.5;c+=vec3(.9,.95,1.)*step(.9965,r)*smoothstep(.32,.0,length(f))*uBintang*(.5+.5*sin(uT*2.+r*900.))*smoothstep(0.,.25,d.y);float bl=dot(d,uBulan);c+=vec3(1.1,1.12,1.05)*smoothstep(.99955,.9997,bl)*uBintang*1.5*(.75+.25*vn(d.xy*140.))+vec3(.10,.13,.20)*pow(max(bl,0.),90.)*uBintang;}
if(d.y>.012){vec2 p=d.xz/(d.y+.12)*1.15+uT*vec2(.0032,.0014);float n=fb(p*1.35),k=1.-uAwan;float a=smoothstep(k*.92,k*.92+.30,n+.10*fb(p*5.)-.04);if(a>.003){float n2=fb(p*1.35+uSM.xz*.16);float l=clamp((n-n2)*2.6+.62,0.,1.);float te=smoothstep(.25,.95,n);vec3 g=mix(uZen*.75+uHor*.55,uHor+uWM*.10,.35);vec3 aw=mix(g*mix(.95,.42,te*uAwan),uWM*.30+uHor*.55+uGlo*pow(s,5.)*.8,l*(1.-.45*te));aw+=uKilat*vec3(.8,.85,1.)*te;a*=smoothstep(.012,.16,d.y);c=mix(c,aw,a*.94);
#ifndef PANTUL
c+=uGlo*pow(s,26.)*a*(1.-te)*.9*uMat;
#endif
}}
#ifndef PANTUL
c+=uWM*smoothstep(.99985,.99995,s)*14.*uMat;
#else
if(d.y<.24&&d.y>-.02){float a=atan(d.z,d.x)*12.7324;float i=floor(a*2.);float t=.03+.19*h1(vec2(i,3.))*step(.25,h1(vec2(i,9.)));if(d.y<t){vec3 b=(uHor*.35+uZen*.35+uWM*.05)*(.45+.5*h1(vec2(i,5.)));vec2 w=vec2(fract(a*2.)*7.,d.y*150.);b+=vec3(1.,.74,.42)*uMalam*.55*step(.62,h1(floor(w)+i));c=mix(b,c,.10);}}
if(d.y<0.){vec3 t=(uHor*.5+uZen*.5+uWM*max(uSM.y,0.)*.5)*vec3(.26,.25,.24);c=mix(t,c,smoothstep(-.03,0.,d.y)*.4);}
#endif
gl_FragColor=vec4(c,1.);}`;
const VS = 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}';
const lerp = (a, b, t) => a + (b - a) * t, KUNCI = [ // tinggi matahari: zenit, cakrawala, pijar, sinar(warna*kuat), langit->bola, ekspos
  [-20, [.013, .022, .054], [.050, .058, .092], [0, 0, 0], [.40, .54, .86], 1.0, 2.3], [-9, [.022, .037, .098], [.100, .084, .115], [.12, .045, .025], [.30, .39, .62], 1., 2.1], [-4, [.045, .078, .19], [.34, .19, .17], [.70, .24, .08], [.10, .08, .10], 1., 1.6],
  [0, [.10, .18, .40], [.74, .40, .25], [1.5, .56, .17], [1.5, .52, .17], 1., 1.40], [5, [.14, .27, .56], [.86, .60, .40], [1.5, .78, .32], [3.6, 1.85, .85], 1., 1.26], [13, [.14, .31, .68], [.76, .74, .72], [1.0, .76, .46], [4.5, 3.2, 2.1], 1., 1.14], [32, [.115, .30, .72], [.58, .74, .92], [.55, .52, .42], [4.7, 4.1, 3.3], 1., 1.02], [90, [.09, .26, .70], [.52, .72, .94], [.45, .45, .40], [4.9, 4.5, 3.9], 1., .96]];
export class Langit {
  constructor(R, scene) {
    this.R = R; this.scene = scene; this.jam = 16.6; const u = { uMat: { value: 1 }, uBintang: { value: 0 }, uBulan: { value: new THREE.Vector3(-.3, .7, .5).normalize() } }; this.u = u; for (const k in U) u[k] = U[k];
    const g = new THREE.SphereGeometry(1, 48, 32), m = p => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: `#define OKT ${p ? 3 : 5}\n${p ? '#define PANTUL\n' : ''}` + GL_LANGIT, side: 1, depthWrite: false, fog: false });
    this.kubah = new THREE.Mesh(g, m(false)); this.kubah.frustumCulled = false; this.kubah.renderOrder = -5; this.kubah.scale.setScalar(1000); scene.add(this.kubah);
    this.sk = new THREE.Scene(); const k2 = new THREE.Mesh(g, m(true)); k2.frustumCulled = false; this.sk.add(k2); this.cube = new THREE.WebGLCubeRenderTarget(KUAL.pantul || 128, { type: THREE.HalfFloatType, generateMipmaps: false }); this.cc = new THREE.CubeCamera(.1, 10, this.cube); this.pm = new THREE.PMREMGenerator(R); this.rt = null; this.tl = -99;
    this.L = [0, 1].map(i => { const l = new THREE.DirectionalLight(0xffffff, i ? 0 : 1); l.castShadow = true; scene.add(l, l.target); return l; }); this.atur = { dekat: 42, jauh: 380 };
    const [a, b] = this.L; a.shadow.mapSize.set(2048, 2048); b.shadow.mapSize.set(2048, 2048); b.shadow.autoUpdate = false; a.shadow.bias = -.0005; b.shadow.bias = -.0012; a.shadow.normalBias = .03; b.shadow.normalBias = .35;
    scene.fog = new THREE.FogExp2(0xffffff, .001); this.ekspos = 1; this.arah = new THREE.Vector3(); this.kab = 1; this.pusat = new THREE.Vector3(1e9, 0, 0); this.arahJ = new THREE.Vector3();
  }
  waktu(jam, hujan = 0) { // jam 0-24
    this.jam = jam; const t = (jam - 6.05) / 12 * Math.PI, e = Math.sin(t) * 78; const el = e * Math.PI / 180, az = Math.PI * .5 - (jam - 12) / 12 * Math.PI * .92; // terbit timur, terbenam barat (di balik jembatan)
    const d = U.uSM.value.set(Math.cos(el) * Math.sin(az) * 1, Math.sin(el), Math.cos(el) * .30 + .12).normalize(); let i = 0; while (i < KUNCI.length - 2 && e > KUNCI[i + 1][0]) i++; const A = KUNCI[i], B = KUNCI[i + 1], w = Math.min(1, Math.max(0, (e - A[0]) / (B[0] - A[0]))); const c = (k, o) => o.setRGB(lerp(A[k][0], B[k][0], w), lerp(A[k][1], B[k][1], w), lerp(A[k][2], B[k][2], w));
    c(1, U.uZen.value); c(2, U.uHor.value); c(3, U.uGlo.value); c(4, U.uWM.value); this.ekspos = lerp(A[6], B[6], w); this.scene.environmentIntensity = lerp(2.15, 1.35, Math.min(1, Math.max(0, (4 - e) / 9))); this.elev = e; const m = U.uMalam.value = Math.min(1, Math.max(0, (4 - e) / 9)); this.u.uBintang.value = Math.min(1, Math.max(0, (-5 - e) / 8)) * (1 - hujan); this.u.uMat.value = e > -3 ? 1 - hujan * .9 : 0; U.uLampuK.value = Math.min(1, Math.max(0, (6 - e) / 7)) * 3.4;
    if (hujan > 0) { const g = U.uZen.value, h = U.uHor.value, l = lerp(.30, .05, m); g.lerp(new THREE.Color(l * .55, l * .62, l * .72), hujan * .85); h.lerp(new THREE.Color(l * 1.05, l * 1.12, l * 1.2), hujan * .85); U.uGlo.value.multiplyScalar(1 - hujan * .85); U.uWM.value.multiplyScalar(1 - hujan * .82); }
    U.uAwan.value = lerp(.46, .86, hujan); U.uKab.value.x = lerp(.00026, .0016, hujan) * (1 + 1.1 * Math.max(0, 1 - Math.abs(e) / 9)) * this.kab; this.hujan = hujan;
    this.arah.copy(d); if (e < -3) this.arah.copy(this.u.uBulan.value); // cahaya utama = bulan di malam hari
    this.L[0].color.copy(U.uWM.value); this.L[0].intensity = 1; this.L[1].color.setRGB(0, 0, 0); this.L[1].intensity = 0;
  }
  pantulan(paksa) { if (!paksa && Math.abs(this.jam - this.tl) < .07) return; this.tl = this.jam; const x = this.R.autoClear; this.cc.update(this.R, this.sk); const n = this.pm.fromCubemap(this.cube.texture); this.rt && this.rt.dispose(); this.rt = n; this.scene.environment = n.texture; this.R.autoClear = x; }
  bayangan(f, sembunyi) { // f: titik fokus pemain
    const go = (l, r, step) => { const s = l.shadow, c = s.camera; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = r * 4 + 500; c.updateProjectionMatrix(); } const tx = 2 * r / s.mapSize.x * step; const z = this.arah, x = this._x ||= new THREE.Vector3(), y = this._y ||= new THREE.Vector3(); x.set(0, 1, 0).cross(z).normalize(); y.copy(z).cross(x); const u = Math.round(f.dot(x) / tx) * tx, v = Math.round(f.dot(y) / tx) * tx, w = f.dot(z); l.target.position.set(0, 0, 0).addScaledVector(x, u).addScaledVector(y, v).addScaledVector(z, w); l.position.copy(l.target.position).addScaledVector(z, r * 2 + 220); l.target.updateMatrixWorld(); l.updateMatrixWorld(); };
    go(this.L[0], this.atur.dekat, 1); if (!this.atur.jauh) return;
    if (this.pusat.distanceToSquared(f) > 3600 || this.arahJ.dot(this.arah) < .99996 || this.paksaJ) { this.paksaJ = false; this.pusat.copy(f); this.arahJ.copy(this.arah); go(this.L[1], this.atur.jauh, 4); const v = sembunyi.map(o => o.visible); sembunyi.forEach(o => o.visible = false); this.L[1].shadow.needsUpdate = true; this.L[0].shadow.autoUpdate = false; this.mini ||= new THREE.WebGLRenderTarget(4, 4); if (!this.kosong) { this.kosong = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, .2); this.kosong.position.y = 6000; this.kosong.rotation.x = Math.PI / 2; this.kosong.updateMatrixWorld(); } const kv = this.kubah.visible; this.kubah.visible = false; const rt = this.R.getRenderTarget(); this.R.setRenderTarget(this.mini); this.R.render(this.scene, this.kosong); this.R.setRenderTarget(rt); this.kubah.visible = kv; this.L[0].shadow.autoUpdate = true; sembunyi.forEach((o, i) => o.visible = v[i]); }
  }
}
// ---------------- pasca-proses
const QV = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
const qs = (f, u, d = {}) => new THREE.ShaderMaterial({ vertexShader: QV, fragmentShader: f, uniforms: u, defines: d, depthTest: false, depthWrite: false, toneMapped: false });
export class Pasca {
  constructor(R) {
    this.R = R; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.n = 5;
    this.turun = qs(`varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float amb;void main(){vec3 a=texture2D(t,vU+px*vec2(-1,-1)).rgb+texture2D(t,vU+px*vec2(1,-1)).rgb+texture2D(t,vU+px*vec2(-1,1)).rgb+texture2D(t,vU+px).rgb;a=a*.125+(texture2D(t,vU).rgb)*.5;if(amb>0.){float l=max(a.r,max(a.g,a.b));a*=smoothstep(amb*.6,amb*2.2,l);a=min(a,vec3(14.));}if(!(a.x+a.y+a.z<1e6))a=vec3(0.);gl_FragColor=vec4(a,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, amb: { value: 0 } });
    this.naik = qs(`varying vec2 vU;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 a=vec3(0);a+=texture2D(t,vU+px*vec2(-1,-1)).rgb+texture2D(t,vU+px*vec2(1,-1)).rgb+texture2D(t,vU+px*vec2(-1,1)).rgb+texture2D(t,vU+px).rgb;a+=2.*(texture2D(t,vU+px*vec2(0,-1)).rgb+texture2D(t,vU+px*vec2(0,1)).rgb+texture2D(t,vU+px*vec2(-1,0)).rgb+texture2D(t,vU+px*vec2(1,0)).rgb);a+=4.*texture2D(t,vU).rgb;gl_FragColor=vec4(texture2D(b,vU).rgb+a/16.*k,1.);}`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .9 } });
    this.ao = qs(`varying vec2 vU;uniform sampler2D d;uniform vec2 px;uniform vec4 pr;uniform float nr,fr,fase;float lz(vec2 u){float z=texture2D(d,u).r*2.-1.;return 2.*nr*fr/(fr+nr-z*(fr-nr));}vec3 vp(vec2 u){u=(floor(u/px+.001)+.5)*px;float z=lz(u);return vec3((u*2.-1.)*pr.xy*z,-z);}
void main(){vec3 p=vp(vU);if(-p.z>130.){gl_FragColor=vec4(1);return;}vec3 r=vp(vU+vec2(px.x,0))-p,l=p-vp(vU-vec2(px.x,0)),t=vp(vU+vec2(0,px.y))-p,b=p-vp(vU-vec2(0,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,o=0.;float R=clamp(.75/(-p.z*pr.y),.004,.16);for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,g=a+float(i)*2.4;vec2 u=vU+vec2(cos(g)*pr.y/pr.x,sin(g))*R*f;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;vec3 v=vp(u)-p;float q=dot(v,v);o+=max(0.,dot(v,n)-.012-(-p.z)*.0012)/(q+.03)*smoothstep(1.4,.2,sqrt(q));}gl_FragColor=vec4(clamp(1.-o*.17,0.,1.),-p.z*.01,0.,1.);}`, { d: { value: null }, px: { value: new THREE.Vector2() }, pr: { value: new THREE.Vector4() }, nr: { value: .1 }, fr: { value: 1 }, fase: { value: 0 } });
    this.aob = qs(`varying vec2 vU;uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture2D(t,vU);float s=c.r,w=1.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){if(x==0&&y==0)continue;vec4 q=texture2D(t,vU+vec2(x,y)*px);float k=max(0.,1.-abs(q.g-c.g)*60.);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.akhir = qs(`varying vec2 vU;uniform sampler2D t,b,ao;uniform vec2 px;uniform float ek,kb,waktu,cepat,sakit,gelap,jenuh,basah;uniform vec3 tir;
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(c*x,0.,1.);}
vec3 am(vec2 u){return texture2D(t,u).rgb;}float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}vec3 kc(vec3 c){return c/(1.+lu(c));}
void main(){vec2 u=vU,q=u-.5;vec3 c;
#ifdef FXAA
vec3 m=am(u),nw=am(u+px*vec2(-1,-1)),ne=am(u+px*vec2(1,-1)),sw=am(u+px*vec2(-1,1)),se=am(u+px);float L=lu(kc(m)),a=lu(kc(nw)),e=lu(kc(ne)),f=lu(kc(sw)),g=lu(kc(se)),mi=min(L,min(min(a,e),min(f,g))),ma=max(L,max(max(a,e),max(f,g)));vec2 d=vec2(-((a+e)-(f+g)),(a+f)-(e+g));float r=max((a+e+f+g)*.03125,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*px;vec3 A=.5*(am(u+d*(1./3.-.5))+am(u+d*(2./3.-.5))),B=A*.5+.25*(am(u-d*.5)+am(u+d*.5));float lB=lu(kc(B));c=(lB<mi||lB>ma)?A:B;
#else
c=am(u);
#endif
if(cepat>.01){float w=smoothstep(.12,.62,length(q))*cepat;for(int i=1;i<5;i++)c+=am(u-q*w*float(i)*.022);c/=5.;}
#ifdef PAKAI_AO
float o=texture2D(ao,u).r;c*=mix(vec3(o),vec3(1.),.12);
#endif
c+=texture2D(b,u).rgb*kb;c*=ek;c*=tir;c=aces(c*.86);float l=lu(c);c=mix(vec3(l),c,jenuh);c=mix(c,c*c*(3.-2.*c),.12);c+=vec3(.004,.004,.010)*(1.-l)*(1.-l);c*=1.-dot(q,q)*.42;c=mix(c,vec3(.45,.02,.01)*(.4+l),sakit*smoothstep(.2,.75,length(q)));c*=1.-gelap;
c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+waktu,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, ao: { value: null }, px: { value: new THREE.Vector2() }, ek: { value: 1 }, kb: { value: .075 }, waktu: { value: 0 }, cepat: { value: 0 }, sakit: { value: 0 }, gelap: { value: 0 }, jenuh: { value: 1.08 }, basah: { value: 0 }, tir: { value: new THREE.Color(1, 1, 1) } });
  }
  ukur(w, h, o) { // o: samples, ao
    this.w = w; this.h = h; this.rt?.dispose(); this.rt?.depthTexture?.dispose(); (this.tk || []).forEach(t => t.dispose()); this.ra?.dispose(); this.rb?.dispose(); const H = THREE.HalfFloatType; this.rt = new THREE.WebGLRenderTarget(w, h, { type: H, samples: o.samples, depthBuffer: true }); this.pakaiAO = !!o.ao; if (o.ao) { this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); const a = Math.ceil(w / 2), b = Math.ceil(h / 2); this.ra = new THREE.WebGLRenderTarget(a, b, { type: H, depthBuffer: false }); this.rb = new THREE.WebGLRenderTarget(a, b, { type: H, depthBuffer: false }); }
    const T = f => { this.tk = []; this.tn = []; let a = w, b = h; for (let i = 0; i < this.n; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.tk.push(new THREE.WebGLRenderTarget(a, b, { type: H, depthBuffer: false })); this.tn.push(new THREE.WebGLRenderTarget(a, b, { type: H, depthBuffer: false })); } }; T(); this.tk.push(...[]); const D = this.akhir.defines; const f = o.samples > 0 ? 0 : 1; if (!!D.FXAA !== !!f || !!D.PAKAI_AO !== !!o.ao) { this.akhir.defines = {}; if (f) this.akhir.defines.FXAA = 1; if (o.ao) this.akhir.defines.PAKAI_AO = 1; this.akhir.needsUpdate = true; }
  }
  jalan(m, rt) { this.q.material = m; this.R.setRenderTarget(rt); this.R.render(this.s, this.cam); }
  gambar(scene, cam, ek) {
    const R = this.R; R.setRenderTarget(this.rt); R.render(scene, cam); const sa = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; const ac = R.autoClear; R.autoClear = false;
    if (this.pakaiAO) { const u = this.ao.uniforms; u.d.value = this.rt.depthTexture; u.px.value.set(1 / this.w, 1 / this.h); u.nr.value = cam.near; u.fr.value = cam.far; const t = Math.tan(cam.fov * Math.PI / 360); u.pr.value.set(t * cam.aspect, t, 0, 0); this.jalan(this.ao, this.ra); const b = this.aob.uniforms; b.t.value = this.ra.texture; b.px.value.set(2 / this.w, 2 / this.h); this.jalan(this.aob, this.rb); this.akhir.uniforms.ao.value = this.rb.texture; }
    let s = this.rt.texture, a = this.w, b = this.h; const D = this.turun.uniforms; for (let i = 0; i < this.n; i++) { D.t.value = s; D.px.value.set(1 / a, 1 / b); D.amb.value = i === 0 ? 1.1 / ek : 0; this.jalan(this.turun, this.tk[i]); s = this.tk[i].texture; a = this.tk[i].width; b = this.tk[i].height; }
    const N = this.naik.uniforms; for (let i = this.n - 2; i >= 0; i--) { N.t.value = s; N.b.value = this.tk[i].texture; N.px.value.set(1 / a, 1 / b); this.jalan(this.naik, this.tn[i]); s = this.tn[i].texture; a = this.tn[i].width; b = this.tn[i].height; }
    const u = this.akhir.uniforms; u.t.value = this.rt.texture; u.b.value = s; u.px.value.set(1 / this.w, 1 / this.h); u.ek.value = ek; this.jalan(this.akhir, null); R.autoClear = ac; R.shadowMap.autoUpdate = sa;
  }
}
