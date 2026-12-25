// Bentuk tangan: tiap jari dihitung sampai menyentuh gagang, bukan ditekuk dengan sudut tetap.
import * as THREE from 'three';
const V=THREE.Vector3,Q=THREE.Quaternion,JR=[2,3,4,5],TB=.078;
const put=(ax,a)=>new Q().setFromAxisAngle(ax,a);
export function rancang(jv,bi,nB,s){
  const w=jv(bi('wrist'+s)),P=n=>jv(bi(n+s)).sub(w),uj=a=>jv(nB+3+(s=='.L'?0:5)+a-1).sub(w);
  const J={};for(const a of[1,2,3,4,5])J[a]=[P(`finger${a}-1`),P(`finger${a}-2`),P(`finger${a}-3`),uj(a)];
  const Kc=J[2][0].clone().add(J[5][0]).multiplyScalar(.5),h=Kc.clone().normalize(),ac=J[2][0].clone().sub(J[5][0]);ac.addScaledVector(h,-ac.dot(h)).normalize();
  const pn=h.clone().cross(ac);if(pn.dot(J[3][3].clone().sub(J[3][0]))<0)pn.negate();
  const cx={};for(const a of JR){const d=J[a][1].clone().sub(J[a][0]);cx[a]=d.cross(pn).normalize()}
  const fk=(a,q1,t2,t3,ax)=>{const j=J[a],p1=j[0],p2=j[1].clone().sub(j[0]).applyQuaternion(q1).add(p1),q2=q1.clone().multiply(put(ax,t2)),p3=j[2].clone().sub(j[1]).applyQuaternion(q2).add(p2),q3=q2.clone().multiply(put(ax,t3)),p4=j[3].clone().sub(j[2]).applyQuaternion(q3).add(p3);return[p1,p2,p3,p4]};
  const tk=(c)=>{const o={};for(const a of JR){const g=(a-2)*.07*c;o[`finger${a}-1`]=put(cx[a],c*.72+g);o[`finger${a}-2`]=put(cx[a],c*.98+g);o[`finger${a}-3`]=put(cx[a],c*.62+g)}
    const dt=J[1][1].clone().sub(J[1][0]).normalize(),ax=dt.clone().cross(pn.clone().addScaledVector(h,.25).addScaledVector(ac,-.35)).normalize();o['finger1-1']=put(ax,c*.32);o['finger1-2']=put(ax,c*.42);o['finger1-3']=put(ax,c*.5);return o};
  // ibu jari: cari sudut yang membawa ujungnya ke sasaran tanpa menembus gagang
  const jempol=(to,jrk,R)=>{let sd=7;const rn=()=>((sd=(sd*16807)%2147483647)/2147483647-.5)*2,dt=J[1][1].clone().sub(J[1][0]).normalize(),ax=dt.clone().cross(to.clone().sub(J[1][0])).normalize(),rot=x=>{const v=new V(x[0],x[1],x[2]),l=v.length();return l<1e-5?new Q():put(v.multiplyScalar(1/l),l)};
    const biaya=x=>{const p=fk(1,rot(x),x[3],x[4],ax);let c=p[3].distanceToSquared(to)*3+.035*(x[0]*x[0]+x[1]*x[1]+x[2]*x[2])+.012*(x[3]*x[3]+x[4]*x[4]);for(let i=0;i<3;i++)for(const u of[.35,.7,1]){const g=R-jrk(p[i].clone().lerp(p[i+1],u));if(g>0&&(i||u>.5))c+=g*g*22}return c};
    let x=[0,0,0,.2,.2],b=biaya(x),st=.35;for(let i=0;i<900;i++){if(i%150==149)st*=.55;const y=x.map((v,k)=>v+rn()*st);y[3]=Math.max(-.15,Math.min(1.1,y[3]));y[4]=Math.max(-.1,Math.min(1.25,y[4]));const c=biaya(y);if(c<b){b=c;x=y}}
    return{'finger1-1':rot(x),'finger1-2':put(ax,x[3]),'finger1-3':put(ax,x[4]),tip:fk(1,rot(x),x[3],x[4],ax)[3]}};
  const genggam=r=>{const al=ac.clone().multiplyScalar(Math.cos(.3)).addScaledVector(h,Math.sin(.3)).normalize(),C=Kc.clone().addScaledVector(h,-.06).addScaledVector(pn,r+.11),R=r+TB,jrk=p=>{const d=p.clone().sub(C);return d.addScaledVector(al,-d.dot(al)).length()},o={};
    for(const a of JR){const aman=(q1,t2,t3,i)=>{const p=fk(a,q1,t2,t3,cx[a]);return[.45,.75,1].every(u=>jrk(p[i].clone().lerp(p[i+1],u))>=R-.004)};
      let t1=.1,t2=0,t3=0;while(t1<1.45&&aman(put(cx[a],t1+.03),0,0,0))t1+=.03;const q1=put(cx[a],t1);while(t2<1.75&&aman(q1,t2+.03,0,1))t2+=.03;while(t3<1.15&&aman(q1,t2,t3+.03,2))t3+=.03;
      o[`finger${a}-1`]=q1;o[`finger${a}-2`]=put(cx[a],t2);o[`finger${a}-3`]=put(cx[a],t3)}
    const s0=J[2][0].clone().sub(C).dot(al)+.02,hp=h.clone().addScaledVector(al,-h.dot(al)).normalize(),pp=pn.clone().addScaledVector(al,-pn.dot(al)).normalize(),to=C.clone().addScaledVector(al,s0).addScaledVector(pp,R*.8).addScaledVector(hp,-R*.55);
    const j=jempol(to,jrk,R);delete j.tip;return{q:{...o,...j},C,al,h}};
  // cubit gagang gulungan di antara ibu jari dan telunjuk
  const cubit=r=>{const o=tk(1.05);const S={2:[.62,.95,.5],3:[.72,1.05,.55]};for(const a of[2,3]){const[x,y,z]=S[a];o[`finger${a}-1`]=put(cx[a],x);o[`finger${a}-2`]=put(cx[a],y);o[`finger${a}-3`]=put(cx[a],z)}
    const ti=a=>fk(a,put(cx[a],S[a][0]),S[a][1],S[a][2],cx[a])[3],T=ti(2).lerp(ti(3),.35),ar=J[1][0].clone().sub(T).normalize(),C=T.clone().addScaledVector(ar,r+TB*.8),to=C.clone().addScaledVector(ar,r+TB*.8),j=jempol(to,p=>p.distanceTo(C),r+TB*.7);delete j.tip;return{q:{...o,...j},C,al:ac.clone(),h}};
  const cache={};return{h,ac,pn,Kc,tekuk:c=>cache[c=Math.round(c*20)/20]??={q:tk(c),C:Kc.clone().addScaledVector(pn,.3),al:ac,h},joran:genggam(.128),cubit:cubit(.1)}}
