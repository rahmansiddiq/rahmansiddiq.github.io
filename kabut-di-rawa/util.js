// Noise, pembuat mesh dari SDF (surface nets), dan tekstur prosedural
import * as THREE from 'three';
let sd=7;export const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
export const rr=(a,b)=>a+(b-a)*R(),lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const h3=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647-71);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
export function n2(x,y,p=0){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),m=a=>p?((a%p)+p)%p:a;
 return lerp(lerp(h3(m(i),m(j),3),h3(m(i+1),m(j),3),u),lerp(h3(m(i),m(j+1),3),h3(m(i+1),m(j+1),3),u),v)}
export function fbm(x,y,o=5,p=0){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*n2(x,y,p);x*=2;y*=2;p*=2;a*=.5}return s}

// ---- SDF
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
export const cap=(p,a,b)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2],t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz+1e-9));return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-lerp(a[3],b[3],t)};
export const chain=(p,c,k)=>{let d=9;for(let i=1;i<c.length;i++)d=i>1?smin(d,cap(p,c[i-1],c[i]),k):cap(p,c[0],c[1]);return d};
export const rbox=(p,c,h,r)=>{const x=Math.abs(p[0]-c[0])-h[0]+r,y=Math.abs(p[1]-c[1])-h[1]+r,z=Math.abs(p[2]-c[2])-h[2]+r;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r};
let kasar=1;export const setKasar=k=>kasar=k;
export function sdfMesh(f,mn,mx,st,col,uvf){st*=kasar;
 const n=[0,1,2].map(i=>Math.ceil((mx[i]-mn[i])/st)+1),[X,Y,Z]=n,V=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)V[id(i,j,k)]=f([mn[0]+i*st,mn[1]+j*st,mn[2]+k*st]);
 const vi=new Int32Array(X*Y*Z).fill(-1),P=[],N=[],C=[],U=[],I=[],e=st*.4;
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
  let c=0,s=[0,0,0];
  for(let a=0;a<3;a++)for(let q=0;q<4;q++){const o=[0,0,0];o[(a+1)%3]=q&1;o[(a+2)%3]=q>>1;const A=V[id(i+o[0],j+o[1],k+o[2])],o2=[...o];o2[a]=1;const B=V[id(i+o2[0],j+o2[1],k+o2[2])];
   if(A<0!==B<0){const t=A/(A-B);c++;for(let m=0;m<3;m++)s[m]+=o[m]+(m===a?t:0)}}
  if(!c)continue;
  let p=[mn[0]+(i+s[0]/c)*st,mn[1]+(j+s[1]/c)*st,mn[2]+(k+s[2]/c)*st],g;
  for(let r=0;r<2;r++){g=[0,1,2].map(m=>{const a=[...p],b=[...p];a[m]+=e;b[m]-=e;return(f(a)-f(b))/(2*e)});if(!r){const d=cl(f(p),-st,st),l=g[0]**2+g[1]**2+g[2]**2+1e-6;p=p.map((v,m)=>v-g[m]*d/l)}}
  const l=Math.hypot(...g)||1;vi[id(i,j,k)]=P.length/3;P.push(...p);g=g.map(v=>v/l);N.push(...g);if(col)C.push(...col(p,g));if(uvf)U.push(...uvf(p,g));}
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++)for(let a=0;a<3;a++){
  const o=[0,0,0];o[a]=1;const A=V[id(i,j,k)],B=V[id(i+o[0],j+o[1],k+o[2])];if(A<0===B<0)continue;
  const b=[0,0,0],c=[0,0,0];b[(a+1)%3]=1;c[(a+2)%3]=1;const g=(x,y)=>vi[id(i-b[0]*x-c[0]*y,j-b[1]*x-c[1]*y,k-b[2]*x-c[2]*y)],q=[g(1,1),g(0,1),g(0,0),g(1,0)];if(A>=0)q.reverse();
  I.push(q[0],q[1],q[2],q[0],q[2],q[3])}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
 if(col)G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));if(uvf)G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);return G}

// ---- Pembangun segitiga manual
export class Geo{constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
 v(p,n,c,u){this.p.push(...p);this.n.push(...n);this.c.push(...c);this.u.push(...(u||[0,0]))}
 q(a,b,c,d,n,k0,k1,u=[[0,0],[1,0],[1,1],[0,1]]){k1=k1||k0;const V=[[a,k0,u[0]],[b,k0,u[1]],[c,k1,u[2]],[d,k1,u[3]]];for(const i of[0,1,2,0,2,3])this.v(V[i][0],Array.isArray(n[0])?n[i]:n,V[i][1],V[i][2])}
 done(){const H=new Map(),P=[],N=[],C=[],T=[],I=[],n=this.p.length/3;for(let i=0;i<n;i++){const a=this.p.slice(i*3,i*3+3),b=this.n.slice(i*3,i*3+3),c=this.c.slice(i*3,i*3+3),u=this.u.slice(i*2,i*2+2),k=[...a,...b,...c,...(this.uv?u:[])].map(v=>Math.round(v*2e3)).join();let j=H.get(k);if(j==null){j=P.length/3;H.set(k,j);P.push(...a);N.push(...b);C.push(...c);T.push(...u)}I.push(j)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));if(this.uv)G.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));G.setIndex(I);return G}}

// ---- Tekstur
export function tex(w,h,fn,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 if(o.draw)fn(x,w,h);else{const d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=fn(i/w,j/h),q=(j*w+i)*4;d.data[q]=v[0];d.data[q+1]=v[1];d.data[q+2]=v[2];d.data[q+3]=v[3]??255}x.putImageData(d,0,0)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(o.srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
export function normalTex(S){const H=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i/S,y=j/S;let a=0;
  for(const[f,g]of[[4,.5],[8,.32],[16,.18],[32,.09],[64,.04]]){const n=n2(x*f+f*3,y*f*1.0,f);a+=g*(1-Math.abs(2*n-1))}H[j*S+i]=a}
 return tex(S,S,(u,v)=>{const i=Math.round(u*S),j=Math.round(v*S),g=(a,b)=>H[((b+S)%S)*S+(a+S)%S],s=S/46,x=(g(i-1,j)-g(i+1,j))*s,y=(g(i,j-1)-g(i,j+1))*s,l=Math.hypot(x,y,1);return[(x/l*.5+.5)*255,(y/l*.5+.5)*255,(1/l*.5+.5)*255,H[j*S+i]*230]})}
