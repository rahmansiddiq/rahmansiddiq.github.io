// Pegangan ikan: tangan depan menadah dada, tangan belakang memegang pangkal ekor. Jari menutup sampai menyentuh badan ikan.
import * as THREE from 'three';
const V=THREE.Vector3,Q=THREE.Quaternion,cl=THREE.MathUtils.clamp,lp=THREE.MathUtils.lerp,ss=THREE.MathUtils.smoothstep,NS=50,NL=13,NP=NL*2+2,LV=Array.from({length:NL},(_,k)=>(1-Math.cos(Math.PI*(k+.5)/NL))/2);
// penampang badan tanpa sirip (dihitung sumber/ikan-pindaian/irisan.py). s: 0 moncong, 1 ujung ekor. F: garis keliling tiap irisan (z,y), tertutup
export function penampang(pp){const b=Uint8Array.from(atob(pp),c=>c.charCodeAt(0)),A=new Int16Array(b.buffer),n=3+NL*2,T=[],F=new Float32Array((NS+1)*(NP+1)*2);for(let i=0;i<=NS;i++){const g=k=>A[i*n+k]/20000,yb=g(0),yt=g(1),o=i*(NP+1)*2;let j=o,m=0;const pt=(z,y)=>{F[j++]=z;F[j++]=y};pt((g(3)+g(4))/2,yb);
    for(let k=0;k<NL;k++){pt(g(4+k*2),lp(yb,yt,LV[k]));m=Math.max(m,g(4+k*2)-g(3+k*2))}pt((g(1+NL*2)+g(2+NL*2))/2,yt);for(let k=NL-1;k>=0;k--)pt(g(3+k*2),lp(yb,yt,LV[k]));pt(F[o],F[o+1]);T.push({yb,yt,y0:g(2),m:m/2})}T.F=F;return T}
const letak=s=>{const q=cl(s,0,1)*NS,i=Math.min(NS-1,q|0);return[i,q-i]};
const di=(T,s)=>{const[i,k]=letak(s),a=T[i],b=T[i+1];return{yb:lp(a.yb,b.yb,k),yt:lp(a.yt,b.yt,k),m:lp(a.m,b.m,k),y0:lp(a.y0,b.y0,k)}};
const rantai=(T,s)=>{const[i,k]=letak(s),A=i*(NP+1)*2,B=A+(NP+1)*2,o=[];for(let n=0;n<NP*2;n+=2)o.push([lp(T.F[A+n],T.F[B+n],k),lp(T.F[A+n+1],T.F[B+n+1],k)]);return o};
// jarak bertanda ke badan, satuan ikan
export function jarak(T,x,y,z){const F=T.F,[i,k]=letak(.5-x),A=i*(NP+1)*2,B=A+(NP+1)*2;let d=9,dl=false,ax=F[A]+(F[B]-F[A])*k,ay=F[A+1]+(F[B+1]-F[A+1])*k;
  for(let n=2;n<=NP*2;n+=2){const bx=F[A+n]+(F[B+n]-F[A+n])*k,by=F[A+n+1]+(F[B+n+1]-F[A+n+1])*k,ux=bx-ax,uy=by-ay;let m=((z-ax)*ux+(y-ay)*uy)/(ux*ux+uy*uy||1);m=m<0?0:m>1?1:m;const qx=ax+ux*m-z,qy=ay+uy*m-y,e=qx*qx+qy*qy;if(e<d)d=e;if((ay>y)!=(by>y)&&z<ax+ux*(y-ay)/uy)dl=!dl;ax=bx;ay=by}
  d=Math.sqrt(d);return dl?-d:d}
// salinan hitungan tulang punggung di kartu grafis: titik ikan sesudah melengkung, beserta putarannya
const sudut=(u,s)=>{const e=Math.max(0,s-.16);return u.x*e*(.55+1.5*e)*Math.sin(u.y-s*4.6)*2.1+u.z*(ss(s,.12,.95)-.36)};
export function lengkung(u,p,o,q){const s=.5-p.x,a=.36,h=(s-a)/9;let gx=0,gy=0;for(let i=0;i<9;i++){const k=sudut(u,a+h*(i+.5));gx+=Math.cos(k)*h;gy+=Math.sin(k)*h}const k=sudut(u,s);o.set(.14-gx+p.z*Math.sin(k),p.y-u.w*(s-.45)**2,gy+p.z*Math.cos(k));q?.setFromEuler(new THREE.Euler(0,k,Math.atan(2*u.w*(s-.45)),'YZX'));return o}
// pilih tempat pegang dan bentuk kedua tangan. sk: desimeter per satuan ikan
export function pegang(T,sk,rt){const hg=r=>r.yt-r.yb,mx=Math.max(...T.map(hg)),i0=T.findIndex(r=>hg(r)>.3*mx),mm=Math.max(...T.map(r=>r.m));let ip=NS>>1,b=9;for(let i=Math.round(NS*.56);i<=NS;i++)if(T[i].m>.17*mm&&hg(T[i])<b){b=hg(T[i]);ip=i}let ic=ip;while(ic<NS&&T[ic].m>.1*mm)ic++;
  const kc=1-ss(sk,2.8,5.4),s0=i0/NS,sp=ip/NS,nr=(s,a,b)=>lp(s0,sp,s),sirip=s=>{let f=0;for(const d of[-.32,0,.32]){const r=di(T,s+d/sk);f=Math.max(f,r.yb-r.y0)}return Math.min(.8,f*sk)},cari=(a,b,m,w,z)=>{let o=m,c=9;for(let s=a;s<=b+1e-6;s+=.01){const k=sirip(s)*z+Math.abs(s-m)*w;if(k<c){c=k;o=s}}return o};
  const sf=cari(nr(.32),nr(.46),nr(.39),2.5,1),mn=1.02/sk,bt=Math.max(sf+mn,Math.min(sp-.22/sk,ic/NS-.5/sk,sf+6.9/sk)),sb=cari(Math.max(sf+mn,Math.min(nr(.55),bt)),bt,bt,2.4,.3);
  const cx=-((.5-sf)+(.5-sb))/2*.85;
  return{T,di:s=>di(T,s),sf,sb,cx,sk,bawah:di(T,sf).yb,m:Math.max(di(T,sf).m,di(T,(sf+sb)/2).m)*sk,atas:Math.max(...T.map(r=>r.yt)),
    // kc: ikan kecil dibaringkan di tangan yang terbuka supaya badannya tidak tertutup jari
    // fi: arah datang telapak, 0 tepat dari bawah; ya: jari serong ke dalam
    tangan(sisi,s,fi,ya){fi=lp(fi,.16,kc);for(let i=0;i<7;i++){const h=this.coba(sisi,s,fi-i*.13,ya,i<6?.03:9);if(h.po.q)return{...h,fi:fi-i*.13}}},
    coba(sisi,s,fi,ya,batas){const R=rt[sisi],k=sisi=='.L'?1:-1,jx=k*(k>0?.3:.14)/sk,e=.35/sk,sl=(di(T,s-e).yb-di(T,s+e).yb)/(2*e)*Math.cos(fi),n=new V(0,Math.cos(fi),Math.sin(fi));let pc=null,d=9;for(const[z,y]of rantai(T,s)){const q=n.y*y+n.z*z;if(q<d){d=q;pc=new V(.5-s,y,z)}}
      const D=new V(k*Math.cos(Math.atan(sl)),k*Math.sin(Math.atan(sl)),0),F=new V(0,-Math.sin(fi),Math.cos(fi)).addScaledVector(new V(1,0,0),-k*Math.tan(ya));F.addScaledVector(D,-F.dot(D)).normalize();D.normalize();
      const mt=(f,d)=>new THREE.Matrix4().makeBasis(f,d,f.clone().cross(d)),Qh=new Q().setFromRotationMatrix(mt(F,D)).multiply(new Q().setFromRotationMatrix(mt(R.h,R.ac)).invert()),C=R.h.clone().multiplyScalar(.70+.25*kc).addScaledVector(R.pn,.215-.03*kc),up=R.pn.clone().applyQuaternion(Qh);
      let g=pc.clone().multiplyScalar(sk);const J=p=>{const q=p.clone().sub(C).applyQuaternion(Qh).add(g);return jarak(T,q.x/sk,q.y/sk,q.z/sk)*sk};
      // telapak tidak boleh menembus badan
      for(let it=0;it<4;it++){let m=9;for(const[a,b,c]of[[.25,-.2,.16],[.25,.2,.18],[.65,-.36,.17],[.65,0,.19],[.65,.3,.25],[1,-.34,.16],[1,.3,.18],[1,0,.18]])m=Math.min(m,J(new V().addScaledVector(R.h,a).addScaledVector(R.ac,b).addScaledVector(R.pn,c)));if(m>-.02&&m<.02)break;g.addScaledVector(up,m+.0)}
      // ibu jari menempel di sisi belakang badan
      const iQ=Qh.clone().invert(),lb=rantai(T,s-jx);let to=null,bs=9;for(const[z,y]of lb){const p=new V((.5-s+jx)*sk,y*sk,z*sk).sub(g).applyQuaternion(iQ).add(C),l=p.distanceTo(R.h.clone().multiplyScalar(.75).addScaledVector(R.ac,.55).addScaledVector(R.pn,.75));if(l<bs){bs=l;to=p}}
      const N=to.clone().sub(C);to.addScaledVector(R.pn,-.05);
      return{po:R.bungkus(J,C,to,batas,[lp(1.35,.2,kc),lp(1.55,.4,kc),lp(1.05,.3,kc)]),G:g.multiplyScalar(1/sk),D,F}}}}
