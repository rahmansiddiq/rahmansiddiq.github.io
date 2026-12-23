// Inti gambar: seragam bersama, kabut & bayangan dua tingkat, cahaya lampu kota, langit, pantulan, dan pasca-proses.
import * as THREE from 'three';
export const U = {
  uSM: { value: new THREE.Vector3(0, 1, 0) }, uWM: { value: new THREE.Color() }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlo: { value: new THREE.Color() },
  uKab: { value: new THREE.Vector4(.00032, .012, 0, 1) }, uMalam: { value: 0 }, uBasah: { value: 0 }, uT: { value: 0 }, uAwan: { value: .45 }, uLangit: { value: null }, uLampu: { value: null }, uLampuK: { value: 0 }, uAng: { value: 1 }, uKilat: { value: 0 }, uPijar: { value: new THREE.Vector4(0, 0, 0, 0) }, uPijarW: { value: new THREE.Color(1, .7, .4) }, uSorP: { value: new THREE.Vector3() }, uSorD: { value: new THREE.Vector3(0, 0, 1) }, uSorI: { value: 0 },
  uDr: { value: null }, uIrr: { value: null }, uCermin: { value: null }, uCerL: { value: new THREE.Vector2(5, 0) }, uBy0: { value: null }, uBy1: { value: null }, uBy2: { value: null }, uByN: { value: new THREE.Vector3(2048, 2048, 2048) }, uLaluC: { value: null }, uLaluM: { value: new THREE.Matrix4() }, uSSR: { value: new THREE.Vector4(0, 60, 0, 0) }, uFase: { value: 0 },
};
export const BIT = `
uniform vec3 uSM,uWM,uZen,uHor,uGlo;uniform vec4 uKab;uniform float uMalam,uBasah,uT,uAwan,uKilat;uniform highp sampler2D uDr;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uDr,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}
vec3 cakra(vec3 d){float s=max(dot(d,uSM),0.);return uHor+uGlo*(.55*pow(s,6.)+.5*pow(s,2.)*.5);}
`;
const C = THREE.ShaderChunk;
// peta bayangan hanya butuh kedalaman, jadi warnanya tidak dihitung
THREE.ShaderLib.depth.fragmentShader = '#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main(){vec4 diffuseColor=vec4(1.);\n#include <map_fragment>\n#include <alphamap_fragment>\n#include <alphatest_fragment>\ngl_FragColor=vec4(1.);}';
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vWP;\n#endif';
C.fog_vertex = `#ifdef USE_FOG
vec4 wpF=vec4(transformed,1.);
#ifdef USE_INSTANCING
wpF=instanceMatrix*wpF;
#endif
vWP=(modelMatrix*wpF).xyz;
#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG
#ifndef SSR
varying vec3 vWP;
#endif
uniform highp sampler3D uLangit;uniform sampler2D uLampu;uniform float uLampuK,uSorI;uniform vec4 uPijar;uniform vec3 uPijarW,uSorP,uSorD;${BIT}
float visL(vec3 p){vec3 q=vec3((p.x+960.)/1760.,(p.y-2.)/132.,(p.z+700.)/1240.);if(q.x<0.||q.z<0.||q.x>1.||q.z>1.)return 1.;return mix(texture(uLangit,q).r,1.,smoothstep(.92,1.,q.y));}
vec4 lampuL(vec3 p){vec2 q=vec2((p.x+960.)/1760.,(p.z+1060.)/1600.);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec4(0,0,0,1);vec4 t=texture2D(uLampu,q);t.rgb*=t.rgb*1.6;return t;}
vec3 kabut(vec3 c,vec3 wp){vec3 d=wp-cameraPosition;float L=length(d);d/=L;float hy=uKab.y,a=exp(-max(cameraPosition.y,0.)*hy),k=d.y*hy;float w=abs(k)>1e-4?(1.-exp(-L*k))/k:L;float f=1.-exp(-uKab.x*a*max(w,0.));vec3 fc=cakra(normalize(vec3(d.x,max(d.y,0.),d.z)));return mix(c,fc,clamp(f,0.,1.));}
#endif`;
C.fog_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb=kabut(gl_FragColor.rgb,vWP);\n#endif';
C.shadowmap_pars_fragment += `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
uniform highp sampler2DShadow uBy0;uniform vec3 uByN;
#if NUM_DIR_LIGHT_SHADOWS > 1
uniform highp sampler2DShadow uBy1;
#endif
#if NUM_DIR_LIGHT_SHADOWS > 2
uniform highp sampler2DShadow uBy2;
#endif
float pcf(highp sampler2DShadow m,vec3 p,float n){
#if TAP == 9
vec2 u=p.xy*n,b=floor(u+.5),s=u+.5-b;b=(b-.5)/n;vec2 w0=4.-3.*s,w2=1.+3.*s,a=(3.-2.*s)/w0-2.,c=(3.+s)/7.,e=s/w2+2.;a/=n;c/=n;e/=n;float z=p.z;
return(w0.x*w0.y*texture(m,vec3(b+a,z))+7.*w0.y*texture(m,vec3(b+vec2(c.x,a.y),z))+w2.x*w0.y*texture(m,vec3(b+vec2(e.x,a.y),z))+w0.x*7.*texture(m,vec3(b+vec2(a.x,c.y),z))+49.*texture(m,vec3(b+c,z))+w2.x*7.*texture(m,vec3(b+vec2(e.x,c.y),z))+w0.x*w2.y*texture(m,vec3(b+vec2(a.x,e.y),z))+7.*w2.y*texture(m,vec3(b+vec2(c.x,e.y),z))+w2.x*w2.y*texture(m,vec3(b+e,z)))/144.;
#elif TAP == 4
vec2 u=p.xy*n,b=floor(u+.5),s=u+.5-b;b=(b-.5)/n;vec2 w0=3.-2.*s,w1=1.+2.*s,a=((2.-s)/w0-1.)/n,c=(s/w1+1.)/n;float z=p.z;
return(w0.x*w0.y*texture(m,vec3(b+a,z))+w1.x*w0.y*texture(m,vec3(b+vec2(c.x,a.y),z))+w0.x*w1.y*texture(m,vec3(b+vec2(a.x,c.y),z))+w1.x*w1.y*texture(m,vec3(b+c,z)))/16.;
#else
return texture(m,p);
#endif
}
float bayang(){float r=1.;
vec3 a=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;vec2 q=abs(a.xy-.5);float w=smoothstep(.49,.44,max(q.x,q.y))*step(a.z,1.);
#if NUM_DIR_LIGHT_SHADOWS > 1
if(w<1.){
#if NUM_DIR_LIGHT_SHADOWS > 2
vec3 c=vDirectionalShadowCoord[2].xyz/vDirectionalShadowCoord[2].w;vec2 h=abs(c.xy-.5);float t=smoothstep(.49,.45,max(h.x,h.y))*step(c.z,1.);if(t>0.)r=pcf(uBy2,vec3(c.xy,c.z+directionalLightShadows[2].shadowBias),uByN.z);if(t<1.){
#endif
vec3 b=vDirectionalShadowCoord[1].xyz/vDirectionalShadowCoord[1].w;vec2 g=abs(b.xy-.5);float v=smoothstep(.495,.46,max(g.x,g.y))*step(b.z,1.);float j=v>0.?mix(1.,pcf(uBy1,vec3(b.xy,b.z+directionalLightShadows[1].shadowBias),uByN.y),v):1.;
#if NUM_DIR_LIGHT_SHADOWS > 2
r=mix(j,r,t);}
#else
r=j;
#endif
}
#endif
if(w>0.)r=mix(r,pcf(uBy0,vec3(a.xy,a.z+directionalLightShadows[0].shadowBias),uByN.x),w);return r;}
#endif
`;
// cahaya langit: satu ambilan dari peta redam (uIrr) dan peta cermin bertingkat (uCermin); permukaan licin bisa memantulkan bingkai lalu
C.cube_uv_reflection_fragment = '';
C.envmap_physical_pars_fragment = `
#ifdef USE_ENVMAP
uniform highp samplerCube uIrr,uCermin;uniform vec2 uCerL;
#ifdef SSR
uniform highp sampler2D uLaluC;uniform mat4 uLaluM;uniform vec4 uSSR;uniform float uFase;varying vec3 vWP;
vec4 cerminLayar(vec3 o,vec3 r,float k){if(uSSR.x<.5)return vec4(0.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFase*5.588238,vec2(.06711056,.00583715)))),s=.35,t=s*(.35+j),l=0.;vec3 h=vec3(0.);bool kena=false;float jm=length(o-cameraPosition);s*=1.+jm*.05;
for(int i=0;i<LANGKAH_S;i++){vec3 p=o+r*t;vec4 c=uLaluM*vec4(p,1.);if(c.w<.1)break;vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float z=textureLod(uLaluC,u,0.).a,d=c.w-z;if(d>.02+c.w*.0015&&d<s*1.6+.25+c.w*.004){float a=l,b=t;for(int q=0;q<5;q++){float m=(a+b)*.5;vec4 e=uLaluM*vec4(o+r*m,1.);vec2 g=e.xy/e.w*.5+.5;if(e.w-textureLod(uLaluC,g,0.).a>.02)b=m;else a=m;}vec4 e=uLaluM*vec4(o+r*b,1.);h=vec3(e.xy/e.w*.5+.5,b);kena=true;break;}l=t;t+=s;s*=RASIO_S;}
if(!kena)return vec4(0.);vec2 f=smoothstep(vec2(0.),vec2(.10,.08),h.xy)*smoothstep(vec2(0.),vec2(.10,.06),1.-h.xy);return vec4(textureLod(uLaluC,h.xy,clamp(k*log2(1.+h.z*2.),0.,5.)).rgb,f.x*f.y*smoothstep(uSSR.y,uSSR.y*.5,h.z));}
#endif
vec3 getIBLIrradiance(const in vec3 normal){return PI*textureLod(uIrr,inverseTransformDirection(normal,viewMatrix),0.).rgb*envMapIntensity;}
vec3 getIBLRadiance(const in vec3 viewDir,const in vec3 normal,const in float roughness){vec3 r=reflect(-viewDir,normal);r=inverseTransformDirection(normalize(mix(r,normal,roughness*roughness)),viewMatrix);vec3 c=textureLod(uCermin,r,uCerL.x*roughness*(1.7-.7*roughness)).rgb*envMapIntensity;
#ifdef SSR
if(roughness<.32){vec4 s=cerminLayar(vWP+inverseTransformDirection(normal,viewMatrix)*.03,r,roughness*9.);c=mix(c,s.rgb,s.a*smoothstep(.32,.16,roughness));}
#endif
return c;}
#endif`;
C.opaque_fragment += `
#ifdef OPAQUE
#ifdef MILIK
gl_FragColor.a=MILIK;
#endif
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
export function pasang(m, f, kunci = '') { const l = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { if (l !== asliBC) l.call(m, s, r); for (const k of ['uSM', 'uWM', 'uZen', 'uHor', 'uGlo', 'uKab', 'uMalam', 'uBasah', 'uT', 'uAwan', 'uLangit', 'uLampu', 'uLampuK', 'uKilat', 'uAng', 'uPijar', 'uPijarW', 'uSorP', 'uSorD', 'uSorI', 'uDr', 'uIrr', 'uCermin', 'uCerL', 'uBy0', 'uBy1', 'uBy2', 'uByN', 'uLaluC', 'uLaluM', 'uSSR', 'uFase']) s.uniforms[k] = U[k]; s.fragmentShader = `#define TAP ${KUAL.tap || 4}\n` + (KUAL.ssr && !m.userData.tanpaSSR ? `#define SSR\n#define LANGKAH_S ${KUAL.ssr > 1 ? 26 : 16}\n#define RASIO_S ${KUAL.ssr > 1 ? 1.14 : 1.26}\n` : '') + s.fragmentShader; f && f(s, r); }; m.customProgramCacheKey = () => kunci + (KUAL.halus ? 'h' : 'k') + (KUAL.tap || 4) + (KUAL.ssr && !m.userData.tanpaSSR ? 's' + KUAL.ssr : ''); PASANG.add(m); return m; }
export const PASANG = new Set(); // semua material dunia, supaya bisa disusun ulang saat mutu diganti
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
const GL_IRR = `varying vec2 vU;uniform samplerCube s;uniform float muka,lod;vec3 arah(float f,vec2 q){return f<.5?vec3(1.,-q.y,-q.x):f<1.5?vec3(-1.,-q.y,q.x):f<2.5?vec3(q.x,1.,q.y):f<3.5?vec3(q.x,-1.,-q.y):f<4.5?vec3(q.x,-q.y,1.):vec3(-q.x,-q.y,-1.);}
void main(){vec3 n=normalize(arah(muka,vU*2.-1.)),a=vec3(0.);float w=0.;for(int f=0;f<6;f++)for(int y=0;y<8;y++)for(int x=0;x<8;x++){vec2 q=(vec2(x,y)+.5)/4.-1.;vec3 d=arah(float(f),q);float l=dot(d,d),k=max(dot(n,d),0.)/(l*l);if(k>0.){a+=min(textureLod(s,d,lod).rgb,vec3(30.))*k;w+=k;}}gl_FragColor=vec4(a/w,1.);}`;
const acakan = () => { const n = 256, d = new Uint8Array(n * n); let a = 1234567; for (let i = 0; i < d.length; i++) { a = Math.imul(a ^ a >>> 15, 2246822519) + 1013904223 | 0; d[i] = (a ^ a >>> 13) >>> 24; } const t = new THREE.DataTexture(d, n, n, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
export class Langit {
  constructor(R, scene) {
    { const f = R.shadowMap.render, w = R.state.buffers.color; R.shadowMap.render = function (...a) { w.setMask(false); w.setLocked(true); f.apply(this, a); w.setLocked(false); w.setMask(true); }; }
    this.R = R; this.scene = scene; this.jam = 16.6; U.uDr.value = acakan(); const u = { uMat: { value: 1 }, uBintang: { value: 0 }, uBulan: { value: new THREE.Vector3(-.3, .7, .5).normalize() } }; this.u = u; for (const k in U) u[k] = U[k];
    const g = new THREE.SphereGeometry(1, 48, 32), m = p => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: `#define OKT ${p ? 3 : 5}\n${p ? '#define PANTUL\n' : ''}` + GL_LANGIT, side: 1, depthWrite: false, fog: false });
    // kubah digambar paling akhir: hanya piksel yang benar-benar langit yang dihitung
    this.kubah = new THREE.Mesh(g, m(false)); this.kubah.frustumCulled = false; this.kubah.renderOrder = 6; this.kubah.scale.setScalar(1000); scene.add(this.kubah);
    this.sk = new THREE.Scene(); const k2 = new THREE.Mesh(g, m(true)); k2.frustumCulled = false; this.sk.add(k2); this.tl = -99; this.giliran = 0;
    // peta redam 16 px untuk cahaya sekitar, dihitung dari peta langit
    this.irr = new THREE.WebGLCubeRenderTarget(16, { type: THREE.HalfFloatType, generateMipmaps: false }); this.irrM = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: GL_IRR, uniforms: { s: { value: null }, muka: { value: 0 }, lod: { value: 3 } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending }); this.irrS = new THREE.Scene(); this.irrS.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.irrM)); this.irrS.children[0].frustumCulled = false; this.irrC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); U.uIrr.value = this.irr.texture;
    const d = new THREE.DataTexture(new Uint8Array(4 * 16), 1, 16); d.mapping = THREE.CubeUVReflectionMapping; d.needsUpdate = true; scene.environment = d; // penanda saja: menyalakan jalur cahaya sekitar di shader
    this.L = [0, 1, 2].map(i => { const l = new THREE.DirectionalLight(0xffffff, i ? 0 : 1); l.castShadow = true; return l; }); this.atur = { dekat: 42, jauh: 380, tengah: 128 }; const [a, b, c] = this.L; b.shadow.autoUpdate = c.shadow.autoUpdate = false; a.shadow.bias = -.0004; b.shadow.bias = -.0011; c.shadow.bias = -.0006; a.shadow.normalBias = .03; b.shadow.normalBias = .35; c.shadow.normalBias = .12;
    scene.fog = new THREE.FogExp2(0xffffff, .001); this.ekspos = 1; this.arah = new THREE.Vector3(); this.kab = 1; this.pusat = new THREE.Vector3(1e9, 0, 0); this.pusatT = new THREE.Vector3(1e9, 0, 0); this.arahJ = new THREE.Vector3(); this.arahT = new THREE.Vector3(); this.nT = 0; this.warna = { sorot: new THREE.Color(1, 1, 1), teduh: new THREE.Color(1, 1, 1) }; this.terapkan();
  }
  // sesuaikan ukuran bayangan dan peta pantulan dengan mutu yang dipilih; aman dipanggil saat bermain
  terapkan() {
    const n = KUAL.kaskade || 2, uk = [KUAL.bay, KUAL.bayJ, KUAL.bayT || 2048], S = this.scene; this.L.forEach((l, i) => { const pakai = i < n; if (pakai && !l.parent) S.add(l, l.target); else if (!pakai && l.parent) S.remove(l, l.target); const s = l.shadow; if (!pakai) { s.map?.depthTexture?.dispose(); s.map?.dispose(); s.map = null; U['uBy' + i].value = null; return; } if (s.map && s.map.width === uk[i]) return; s.map?.depthTexture?.dispose(); s.map?.dispose(); const d = new THREE.DepthTexture(uk[i], uk[i], THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; s.mapSize.setScalar(uk[i]); s.map = new THREE.WebGLRenderTarget(uk[i], uk[i], { depthTexture: d, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); U['uBy' + i].value = d; s.needsUpdate = true; this.siapB = false; }); U.uByN.value.set(...uk); this.pusat.x = this.pusatT.x = 1e9; this.paksaJ = true;
    const p = KUAL.pantul || 64; if (this.pk !== p) { this.pk = p; for (const c of this.kb || []) c.dispose(); this.kb = [0, 1].map(() => new THREE.WebGLCubeRenderTarget(p, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })); this.cc = new THREE.CubeCamera(.25, 1400, this.kb[0]); this.cc.coordinateSystem = this.R.coordinateSystem; this.cc.updateCoordinateSystem(); U.uCerL.value.x = Math.log2(p) - 1.6; this.irrM.uniforms.lod.value = Math.log2(p / 8); this.tl = -99; this.muka = 0; }
  }
  waktu(jam, hujan = 0) { // jam 0-24
    this.jam = jam; const t = (jam - 6.05) / 12 * Math.PI, e = Math.sin(t) * 78; const el = e * Math.PI / 180, az = Math.PI * .5 - (jam - 12) / 12 * Math.PI * .92; // terbit timur, terbenam barat (di balik jembatan)
    const d = U.uSM.value.set(Math.cos(el) * Math.sin(az) * 1, Math.sin(el), Math.cos(el) * .30 + .12).normalize(); let i = 0; while (i < KUNCI.length - 2 && e > KUNCI[i + 1][0]) i++; const A = KUNCI[i], B = KUNCI[i + 1], w = Math.min(1, Math.max(0, (e - A[0]) / (B[0] - A[0]))); const c = (k, o) => o.setRGB(lerp(A[k][0], B[k][0], w), lerp(A[k][1], B[k][1], w), lerp(A[k][2], B[k][2], w));
    c(1, U.uZen.value); c(2, U.uHor.value); c(3, U.uGlo.value); c(4, U.uWM.value); this.ekspos = lerp(A[6], B[6], w); this.scene.environmentIntensity = lerp(2.15, 1.35, Math.min(1, Math.max(0, (4 - e) / 9))); this.elev = e; const m = U.uMalam.value = Math.min(1, Math.max(0, (4 - e) / 9)); this.u.uBintang.value = Math.min(1, Math.max(0, (-5 - e) / 8)) * (1 - hujan); this.u.uMat.value = e > -3 ? 1 - hujan * .9 : 0; U.uLampuK.value = Math.min(1, Math.max(0, (6 - e) / 7)) * 3.4;
    if (hujan > 0) { const g = U.uZen.value, h = U.uHor.value, l = lerp(.30, .05, m); g.lerp(new THREE.Color(l * .55, l * .62, l * .72), hujan * .85); h.lerp(new THREE.Color(l * 1.05, l * 1.12, l * 1.2), hujan * .85); U.uGlo.value.multiplyScalar(1 - hujan * .85); U.uWM.value.multiplyScalar(1 - hujan * .82); }
    U.uAwan.value = lerp(.46, .86, hujan); U.uKab.value.x = lerp(.00026, .0016, hujan) * (1 + 1.1 * Math.max(0, 1 - Math.abs(e) / 9)) * this.kab; this.hujan = hujan;
    this.arah.copy(d); if (e < -3) this.arah.copy(this.u.uBulan.value); // cahaya utama = bulan di malam hari
    this.L[0].color.copy(U.uWM.value); this.L[0].intensity = 1; for (const l of [this.L[1], this.L[2]]) { l.color.setRGB(0, 0, 0); l.intensity = 0; }
    // rona akhir: senja hangat, siang netral, malam kebiruan
    const sj = Math.max(0, 1 - Math.abs(e - 3) / 13) * (1 - hujan), W = this.warna; W.sorot.setRGB(1.018 + .040 * sj - .015 * m, 1.0 + .002 * sj, .972 - .060 * sj + .035 * m); W.teduh.setRGB(.965 + .01 * sj - .03 * m, .995 - .012 * sj, 1.040 + .02 * sj + .05 * m);
  }
  redam(lap) { const r = this.R, a = r.getRenderTarget(); this.irrM.uniforms.s.value = lap; for (let i = 0; i < 6; i++) { this.irrM.uniforms.muka.value = i; r.setRenderTarget(this.irr, i); r.render(this.irrS, this.irrC); } r.setRenderTarget(a); }
  // pantulan langit saja (mutu rendah dan sedang)
  pantulan(paksa) { if (KUAL.sekitar) { if (!paksa || this.adaSekitar) return; } if (!paksa && Math.abs(this.jam - this.tl) < .07) return; this.tl = this.jam; const r = this.R, x = r.autoClear, t = r.getRenderTarget(), sa = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.autoClear = true; const k = this.kb[0]; k.texture.generateMipmaps = false; for (let i = 0; i < 6; i++) { if (i === 5) k.texture.generateMipmaps = true; r.setRenderTarget(k, i); r.render(this.sk, this.cc.children[i]); } r.setRenderTarget(t); r.shadowMap.autoUpdate = sa; r.autoClear = x; U.uCermin.value = k.texture; this.redam(k.texture); this.siapP = true; }
  // pantulan sekitar: gedung, jalan, dan langit di sekeliling kamera, satu sisi kubus per giliran
  sekitar(pos, sembunyi) { const r = this.R; if (!this.siapB || ++this.giliran % KUAL.sekitar) return; const k = this.kb[1], i = this.muka; if (i === 0) this.cc.position.copy(pos); this.cc.updateMatrixWorld(); const jr = KUAL.sekitar > 2 ? 150 : KUAL.sekitar > 1 ? 260 : 420, q = this.cc.position; for (const m of this.petak || []) if (m.visible && (m.userData.g === 2 || Math.hypot(m.position.x - q.x, m.position.z - q.z) > jr + m.userData.r)) { m.visible = false; sembunyi.push(m); m.userData.sm = 1; } const v = sembunyi.map(o => { const x = o.userData.sm ? true : o.visible; o.userData.sm = 0; return x; }); sembunyi.forEach(o => o.visible = false); const t = r.getRenderTarget(), sa = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; k.texture.generateMipmaps = i === 5; const s = U.uSSR.value.x; U.uSSR.value.x = 0; r.setRenderTarget(k, i); r.render(this.scene, this.cc.children[i]); U.uSSR.value.x = s; r.setRenderTarget(t); r.shadowMap.autoUpdate = sa; sembunyi.forEach((o, j) => o.visible = v[j]); this.muka = (i + 1) % 6; if (i === 5) { U.uCermin.value = k.texture; this.kb.reverse(); this.redam(k.texture); this.adaSekitar = true; } }
  bayangan(f, sembunyi) { // f: titik fokus pemain
    const go = (l, r, step, p) => { const s = l.shadow, c = s.camera; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = r * 4 + 500; c.updateProjectionMatrix(); } const tx = 2 * r / s.mapSize.x * step; const z = this.arah, x = this._x ||= new THREE.Vector3(), y = this._y ||= new THREE.Vector3(); x.set(0, 1, 0).cross(z).normalize(); y.copy(z).cross(x); const u = Math.round(p.dot(x) / tx) * tx, v = Math.round(p.dot(y) / tx) * tx, w = p.dot(z); l.target.position.set(0, 0, 0).addScaledVector(x, u).addScaledVector(y, v).addScaledVector(z, w); l.position.copy(l.target.position).addScaledVector(z, r * 2 + 220); l.target.updateMatrixWorld(); l.updateMatrixWorld(); };
    go(this.L[0], this.atur.dekat, 1, f); if (this.L[2].parent && (++this.nT % 3 === 0 || this.pusatT.distanceToSquared(f) > 900 || this.arahT.dot(this.arah) < .99999)) { this.pusatT.copy(f); this.arahT.copy(this.arah); go(this.L[2], this.atur.tengah, 1, f); this.L[2].shadow.needsUpdate = true; } if (!this.atur.jauh || !this.L[1].parent) return;
    if (this.pusat.distanceToSquared(f) > 3600 || this.arahJ.dot(this.arah) < .99996 || this.paksaJ) { this.paksaJ = false; this.pusat.copy(f); this.arahJ.copy(this.arah); go(this.L[1], this.atur.jauh, 4, f); const v = sembunyi.map(o => o.visible), nt = this.L[2].shadow.needsUpdate; sembunyi.forEach(o => o.visible = false); this.L[1].shadow.needsUpdate = true; if (this.siapB) { this.L[2].shadow.needsUpdate = false; this.L[0].shadow.autoUpdate = false; } this.mini ||= new THREE.WebGLRenderTarget(4, 4); if (!this.kosong) { this.kosong = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, .2); this.kosong.position.y = 6000; this.kosong.rotation.x = Math.PI / 2; this.kosong.updateMatrixWorld(); } const kv = this.kubah.visible; this.kubah.visible = false; const rt = this.R.getRenderTarget(); this.R.setRenderTarget(this.mini); this.R.render(this.scene, this.kosong); this.R.setRenderTarget(rt); this.kubah.visible = kv; this.L[0].shadow.autoUpdate = true; this.L[2].shadow.needsUpdate = nt; sembunyi.forEach((o, i) => o.visible = v[i]); }
  }
}
