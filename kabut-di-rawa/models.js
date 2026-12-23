// Senapan laras ganda, tangan, dan burung — semua bentuk organik dari SDF
import * as THREE from 'three';
import{M}from'./sky.js?v=b3684c78';import{wood}from'./world.js?v=b3684c78';import{rr,lerp,cl,ss,n2,fbm,smin,cap,chain,rbox,sdfMesh,Geo,tex}from'./util.js?v=b3684c78';
const mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
export function gun(){
 const G=new THREE.Group(),br=new THREE.Group();G.add(br);const HZ=[0,-.034,-.055];br.position.set(...HZ);
 const wt=wood(),scr=tex(128,128,(u,v)=>{const a=n2(u*64,v*5,0)*50+n2(u*9,v*9)*40+120;return[a,a,a]});
 const steel=M(new THREE.MeshStandardMaterial({color:0x23262d,metalness:.92,roughness:.42,roughnessMap:scr,envMapIntensity:1.25})),dark=M(new THREE.MeshStandardMaterial({color:0x050505,roughness:.9})),
  wm=M(new THREE.MeshPhysicalMaterial({map:wt,color:0xffd9b8,roughness:.42,bumpMap:wt,bumpScale:.6,clearcoat:.45,clearcoatRoughness:.3})),brass=M(new THREE.MeshStandardMaterial({color:0xd9a441,metalness:1,roughness:.28})),
  eng=tex(1024,512,(x,w,h)=>{x.fillStyle='#b4b4b4';x.fillRect(0,0,w,h);x.lineCap='round';const sp=(a,b,r,d,s,n)=>{x.beginPath();for(let i=0;i<60;i++){const t=i/59,q=r*(1-t)**.8,an=s+d*t*9;x[i?'lineTo':'moveTo'](a+Math.cos(an)*q,b+Math.sin(an)*q)}x.lineWidth=Math.max(1.5,r*.12);x.stroke();if(n)for(let k=0;k<4;k++){const an=s+d*k*1.1+.4;sp(a+Math.cos(an)*r*1.25,b+Math.sin(an)*r*1.25,r*.42,-d,an+2.5,0)}};
   x.strokeStyle='#3c3c3c';for(let j=0;j<4;j++)for(let i=0;i<8;i++)sp(70+i*128+(j%2)*50,66+j*126,44,(i+j)%2?1:-1,i*1.7+j,1);x.lineWidth=7;x.strokeRect(9,9,w-18,h-18)},{draw:1}),
  silver=M(new THREE.MeshStandardMaterial({color:0xb9b4a8,metalness:.95,roughness:.36,bumpMap:eng,bumpScale:1.1,map:eng}));
 const cy=(r,r2,l,m,p,x,y,z,o=false,s=24)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r2,l,s,1,o),m);c.rotation.x=-Math.PI/2;c.position.set(x,y,z);p.add(c);return c};
 // laras (koordinat relatif engsel)
 const oy=.034,L=.7;for(const s of[-1,1]){cy(.0113,.0142,L,steel,br,s*.0128,oy,-L/2+.03,true);const i=cy(.0092,.0096,L-.002,dark,br,s*.0128,oy,-L/2+.03,true);i.material=dark.clone();i.material.side=THREE.BackSide;M(i.material);
  for(const z of[.0302,-L+.0298]){const r=new THREE.Mesh(new THREE.RingGeometry(z>0?.0096:.0092,z>0?.0142:.0113,28),steel);r.position.set(s*.0128,oy,z);if(z<0)r.rotation.y=Math.PI;br.add(r)}}
 const bx=(w,h,d,m,p,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b};
 bx(.007,.0025,L-.01,steel,br,0,oy+.0165,-L/2+.03);for(let i=0;i<24;i++)bx(.005,.006,.012,steel,br,0,oy+.0125,-i*.0285-.005);bx(.012,.016,L-.02,steel,br,0,oy-.004,-L/2+.03);
 const bead=new THREE.Mesh(new THREE.SphereGeometry(.0028,12,8),brass);bead.position.set(0,oy+.019,-L+.045);br.add(bead);
 const mono=sdfMesh(p=>{let d=rbox(p,[0,oy-.004,-.012],[.028,.019,.042],.009);for(const s of[-1,1])d=Math.max(d,.0098-Math.hypot(p[0]-s*.0128,p[1]-oy));return d},[-.034,-.0,-.062],[.034,.066,.036],.0022);br.add(new THREE.Mesh(mono,steel));
 const fe=sdfMesh(p=>{const t=cl((p[2]+.31)/.27),w=lerp(.0215,.0275,t),h=lerp(.013,.022,t);let d=rbox(p,[0,oy-.016-.004*t,-.17],[w,h,.14],.012);const a=[p[0]*1.15,(p[1]-oy+.02),0];d=smin(d,Math.max(Math.hypot(a[0],a[1])-lerp(.022,.03,t),Math.abs(p[2]+.17)-.138),.008);return Math.max(d,p[1]-oy+.003)},[-.036,-.03,-.33],[.036,.04,-.02],.0034,null,(p)=>[p[2]*2.4,(p[1]+p[0]*.6)*7+.3]);br.add(new THREE.Mesh(fe,wm));
 // receiver + popor
 const rc=sdfMesh(p=>{let d=rbox(p,[0,-.014,.022],[.0265,.032,.066],.011);d=smin(d,cap(p,[0,.004,-.02,.0275],[0,.0,.075,.0245]),.012);return Math.max(d,-(rbox(p,[0,.024,-.034],[.05,.03,.026],.002)))},[-.036,-.056,-.055],[.036,.036,.1],.0028,null,(p,n)=>[(p[2]+.05)*10,Math.abs(n[1])>.7?(p[0]+.05)*12:(p[1]+.05)*20]);G.add(new THREE.Mesh(rc,silver));
 bx(.006,.004,.05,steel,G,0,.028,.06).rotation.x=.1;bx(.012,.004,.014,steel,G,.004,.031,.034);
 const sp=z=>{const t=cl((z-.13)/.33);return{t,top:lerp(-.004,-.034,ss(0,.35,t))-.018*t,h:lerp(.0205,.0585,ss(.12,.8,t)*.75+.25*t),w:lerp(.0185,.0215,ss(0,.6,t))}};
 const st=sdfMesh(p=>{const z=p[2],q=sp(z),g=ss(.13,.07,z),h=q.h+g*.006,w=q.w+g*.005,c=q.top-q.h+g*.004,r=(Math.abs(p[0]/w)**2.5+Math.abs((p[1]-c)/h)**2.5)**.4;return Math.max((r-1)*Math.min(w,h)*.9,z-.452-(p[1]+.1)*.08,.072-z)},[-.032,-.19,.062],[.032,.03,.475],.006,null,p=>[p[2]*2.2,p[1]*6+p[0]*3]);
 const pad=new THREE.Mesh(sdfMesh(p=>{const q=sp(.46);return Math.max(((Math.abs(p[0]/(q.w+.0012))**2.5+Math.abs((p[1]-q.top+q.h)/(q.h+.0012))**2.5)**.4-1)*q.w*.9,Math.abs(p[2]-.462-(p[1]+.1)*.08)-.011)},[-.032,-.19,.435],[.032,.0,.49],.0045),dark);G.add(pad);
 G.add(new THREE.Mesh(st,wm));
 const tg=new THREE.Mesh(new THREE.TorusGeometry(.026,.0024,8,28,Math.PI*1.15),steel);tg.rotation.set(0,Math.PI/2,0);tg.rotation.z=Math.PI*.95;tg.position.set(0,-.047,.06);G.add(tg);for(const z of[.05,.066]){const t=new THREE.Mesh(new THREE.TorusGeometry(.012,.0018,6,12,1.7),steel);t.rotation.set(0,Math.PI/2,2.6);t.position.set(0,-.05,z);G.add(t)}
 // peluru
 const shM=M(new THREE.MeshStandardMaterial({color:0xb5251c,roughness:.4})),mkS=()=>{const g=new THREE.Group();cy(.0088,.0088,.05,shM,g,0,0,-.027);cy(.0091,.0091,.014,brass,g,0,0,-.004);cy(.0105,.0105,.002,brass,g,0,0,.004);cy(.003,.003,.0022,dark,g,0,0,.0045,false,10);return g};
 const shells=[-1,1].map(s=>{const g=mkS();g.position.set(s*.0128,oy,.027);br.add(g);return g});
 // tangan
 const bump=tex(256,256,(u,v)=>{const a=fbm(u*40,v*40,3,40),w=1-Math.abs(2*n2(u*34,v*20,0)-1);const k=90+a*90-w**7*60;return[k,k,k]});
 const skin=M(new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.6,bumpMap:bump,bumpScale:.9,sheen:.4,sheenRoughness:.5,sheenColor:new THREE.Color(.5,.2,.12)})),nail=M(new THREE.MeshStandardMaterial({color:0xc98f78,roughness:.3})),
  cloth=M(new THREE.MeshStandardMaterial({color:0x4b5238,roughness:.95,bumpMap:tex(128,128,(u,v)=>{const k=(Math.sin(u*400)*.5+.5)*70+(Math.sin(v*400)*.5+.5)*70+60;return[k,k,k]}),bumpScale:1.2}));
 const sk=(tips,kn)=>p=>{let t=0,q=0;for(const a of tips)t=Math.max(t,ss(.022,.004,Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])));for(const a of kn)q=Math.max(q,ss(.012,.003,Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])));const m=fbm(p[0]*60+5,p[1]*60+p[2]*50,3);let c=mix3([.4,.2,.115],[.5,.24,.16],t);c=mix3(c,[.3,.13,.075],q*.55);return c.map(v=>v*(.8+.42*m))},suv=p=>[(p[0]+p[2])*7,(p[1]-p[2]*.4)*7];
 // kiri: menggenggam fore-end; koordinat relatif engsel
 const hand=new THREE.Group();br.add(hand);
 const th=[[-.034,-.03,-.13,.0195],[-.0415,.002,-.155,.0145],[-.0385,.03,-.185,.0125],[-.034,.043,-.2,.0105]],fg=[0,1,2,3].map(i=>{const z=-.135-i*.0215,r=[.0112,.0117,.0112,.0098][i],y=-.004*(i===3?0:1);return[[-.022,-.042+y,z,r*1.15],[.012,-.046+y,z-.003,r*1.08],[.035,-.028,z-.005,r],[.0385,-.002,z-.006,r*.92],[.033,.017,z-.006,r*.8]]});
 const lh=p=>{let d=chain(p,[[-.028,-.045,-.135,.0225],[-.03,-.047,-.19,.0185]],.02);d=smin(d,cap(p,[-.034,-.05,-.12,.024],[-.052,-.1,-.075,.0235]),.03);d=smin(d,chain(p,[[-.052,-.1,-.075,.0235],[-.075,-.165,-.03,.027],[-.13,-.33,.09,.041]],.03),.02);d=smin(d,chain(p,th,.006),.016);let f=9;for(const c of fg)f=smin(f,chain(p,c,.005),.003);d=smin(d,f,.012);return d-(n2(p[0]*90,p[1]*90+p[2]*70)-.5)*.0008};
 const hm=new THREE.Mesh(sdfMesh(lh,[-.18,-.32,-.225],[.056,.062,.12],.0044,sk([th[3],...fg.map(f=>f[4])],[[-.0415,.002,-.155],[-.0365,.032,-.187]]),suv),skin);hand.add(hm);
 const nl=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),nail);nl.scale.set(.0032,.0078,.0072);nl.position.set(-.0432,.0435,-.2005);nl.rotation.set(.7,0,.18);hand.add(nl);
 const slv=(a,b,c)=>new THREE.Mesh(sdfMesh(p=>{const f=(n2(p[1]*38+p[0]*22,p[2]*30)-.5)*.008;return Math.max(chain(p,[a,b,c],.02)+f,-chain(p,[[...a.slice(0,3),a[3]-.006],b],.01))},[0,1,2].map(i=>Math.min(a[i],b[i],c[i])-.085),[0,1,2].map(i=>Math.max(a[i],b[i],c[i])+.085),.0085,null,p=>[(p[0]+p[2])*5,p[1]*5]),cloth);
 hand.add(slv([-.098,-.235,.022,.043],[-.14,-.36,.11,.054],[-.2,-.52,.23,.064]));
 // kanan: memegang peluru saat mengisi
 const rh=new THREE.Group();const rt=[[.018,.0,.03,.0135],[.012,.014,.0,.012],[.003,.01,-.024,.0095]],rf=[0,1,2,3].map(i=>[[.032+i*.004,-.004-i*.018,.058,.0125],[.012,-.016-i*.018,.016+i*.004,.0115],[-.006,-.013-i*.017,-.0+i*.012,.0105],[-.002+i*.004,-.006-i*.016,-.018+i*.02,.009]]);
 const rs=p=>{let d=chain(p,[[.032,-.01,.062,.021],[.044,-.045,.064,.0205]],.02);d=smin(d,chain(p,[[.05,-.035,.085,.024],[.08,-.085,.13,.0255],[.14,-.25,.225,.04]],.03),.025);d=smin(d,chain(p,rt,.006),.014);let f=9;for(const c of rf)f=smin(f,chain(p,c,.005),.003);return smin(d,f,.01)};
 rh.add(new THREE.Mesh(sdfMesh(rs,[-.024,-.28,-.042],[.18,.045,.25],.0048,sk([rt[2],...rf.map(f=>f[3])],[]),suv),skin));rh.add(slv([.112,-.175,.187,.042],[.15,-.28,.24,.054],[.21,-.45,.33,.064]));const rsh=[-1,1].map(s=>{const g=mkS();g.position.set(s*.0128-.004,.002,-.03);rh.add(g);return g});G.add(rh);
 G.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}o.layers.set(1)});
 return{G,br,shells,rh,rsh,mkS,hand,mat:{steel,dark,wm,brass,silver,eng},geo:{st,fe,pad:pad.geometry},cy,bx,oy}}

// ---- burung
const SI=[[0,.03,-.33,.012],[0,.012,-.2,.062],[0,-.004,-.05,.093],[0,-.008,.08,.09],[0,.016,.18,.052],[0,.045,.29,.034],[0,.062,.345,.041],[0,.055,.375,.034]],SB=[[0,.046,.4,.017],[0,.034,.455,.0125]];
const SP={
 emas:{s:1.4,name:'Bebek emas',b:SI,bill:SB,c:p=>{const m=.75+.5*n2(p[2]*80,p[0]*60+p[1]*60);if(p[2]>.392)return[.8,.25,.03];return[1.25*m,.74*m,.13*m]},w:[1.1,.62,.1],w2:[.7,.34,.05],sp:[1.3,.95,.35],ln:1},
 angsa:{s:2.05,name:'Angsa liar',b:[[0,.02,-.3,.012],[0,.01,-.18,.06],[0,0,-.03,.09],[0,0,.09,.082],[0,.02,.18,.045],[0,.035,.29,.027],[0,.05,.4,.025],[0,.06,.44,.032],[0,.055,.46,.027]],bill:[[0,.05,.47,.014],[0,.043,.5,.008]],
  c:p=>{const z=p[2],y=p[1],m=.8+.4*n2(z*70,p[0]*50+y*60);if(z>.478)return[.03,.03,.03];if(z>.2)return z>.415&&y<.055?[.75,.75,.72]:[.03,.028,.026];if(z<-.2)return[.7,.7,.67];return(y>.02?[.2,.15,.1]:[.5,.44,.36]).map(v=>v*m)},w:[.2,.15,.105],w2:[.05,.04,.035],sp:[.17,.125,.09],ln:1.2},
 raja:{s:5,name:'Raja Rawa',b:SI,bill:SB,c:p=>{const z=p[2],y=p[1],m=.7+.6*n2(z*90,p[0]*60+y*70);if(z>.392)return[.85,.12,.03];if(z>.235)return y>.085?[1.2,.7,.12]:[.05*m,.02,.09*m];if(z>.205)return[1.2,.7,.12];return(y>.02?[.045,.03,.06]:[.2,.07,.09]).map(v=>v*m)},w:[.06,.035,.075],w2:[.025,.02,.03],sp:[.9,.5,.08],ln:1.1},
 itik:{s:1.55,name:'Itik',b:[[0,.03,-.33,.012],[0,.012,-.2,.062],[0,-.004,-.05,.093],[0,-.008,.08,.09],[0,.016,.18,.052],[0,.045,.29,.034],[0,.062,.345,.041],[0,.055,.375,.034]],bill:[[0,.046,.4,.017],[0,.034,.455,.0125]],
  c:(p)=>{const z=p[2],y=p[1],m=.85+.3*n2(z*90,p[0]*60+y*70);if(z>.392)return[.62,.42,.05];if(z>.235)return mix3([.012,.075,.035],[.02,.05,.08],n2(z*30,y*40));if(z>.215)return[.75,.75,.72];if(z>.06)return[.14*m,.055*m,.03*m];if(z<-.21)return z<-.27?[.6,.58,.54]:[.02,.022,.02];const k=y>.03?[.17,.14,.11]:[.42,.4,.37];return k.map(v=>v*m)},w:[.15,.13,.11],w2:[.07,.06,.055],sp:[.05,.1,.4],ln:1},
 belibis:{s:1.25,name:'Belibis',b:[[0,.02,-.27,.012],[0,.01,-.17,.055],[0,0,-.03,.082],[0,-.002,.08,.078],[0,.022,.17,.042],[0,.055,.27,.027],[0,.07,.32,.034],[0,.064,.345,.028]],bill:[[0,.056,.37,.014],[0,.046,.413,.01]],
  c:p=>{const z=p[2],y=p[1],m=.8+.4*n2(z*80,p[0]*60+y*60);if(z>.362)return[.05,.045,.045];if(z>.2)return y>.075?[.09,.045,.02]:[.38,.22,.11];return(y>.025?[.12,.065,.03]:[.34,.135,.045]).map(v=>v*m)},w:[.15,.075,.03],w2:[.035,.028,.025],sp:[.16,.05,.02],ln:.88},
 kuntul:{s:1.7,name:'Kuntul',b:[[0,.02,-.26,.012],[0,.012,-.16,.045],[0,0,-.02,.07],[0,-.01,.09,.066],[0,-.045,.17,.036],[0,-.03,.23,.026],[0,.025,.2,.022],[0,.05,.25,.026],[0,.05,.28,.022]],bill:[[0,.046,.3,.011],[0,.036,.43,.0035]],
  c:p=>p[2]>.3?[.75,.5,.06]:[.82,.82,.8],w:[.84,.84,.82],w2:[.8,.8,.79],sp:[.84,.84,.82],ln:1.25,legs:1}};
export function birds(){const bm=M(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62})),wm=M(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide}),{tr:.35}),T={};
 for(const k in SP){const s=SP[k];
  const body=sdfMesh(p=>{const q=[p[0]*.94,p[1]*(p[2]<.12?1.1:1),p[2]];let d=chain(q,s.b,.035);const b=[p[0]*.62,p[1]*1.5-.5*s.bill[0][1],p[2]];return smin(d,cap(b,[0,s.bill[0][1],s.bill[0][2],s.bill[0][3]],[0,s.bill[1][1]*1.5-.5*s.bill[0][1],s.bill[1][2],s.bill[1][3]]),.008)},[-.11,-.12,-.36],[.11,.12,.48],.0095,s.c);
  const fe=(g,b,d,L,W,y,c,ti)=>{const l=Math.hypot(...d),D=d.map(v=>v/l),S=[-D[2],0,D[0]],N=5,w=t=>W*(.55+.55*Math.sin(Math.min(1,t*1.15)*2.2))*(t>.95?.35:1),P=(t,q)=>[b[0]+D[0]*L*t+S[0]*w(t)*q,b[1]+y-.012*t*t-(q*q)*.003,b[2]+D[2]*L*t+S[2]*w(t)*q];for(let i=0;i<N;i++){const a=i/N,e=(i+1)/N;g.q(P(a,-1),P(a,1),P(e,1),P(e,-1),[0,1,0],mix3(c,ti,a),mix3(c,ti,e))}};
  const I=new Geo(),O=new Geo(),A=.2*s.ln,j=()=>rr(.8,1.2),k1=(c)=>{const q=j();return c.map(v=>v*q)};
  for(let i=0;i<11;i++)fe(I,[.015+A*i/10,0,.05-.01*i/10],[.05+.012*i,0,-1],.165,.021,-.003,k1(i>4?s.sp:s.w),i>4?s.sp.map(v=>v*.8+.05):s.w2);
  for(const[L,y,m]of[[.105,.004,1],[.065,.01,1.15]])for(let i=0;i<10;i++)fe(I,[.012+A*i/9,0,.056],[.05,0,-1],L,.02,y,k1(s.w.map(v=>v*m)),s.w.map(v=>v*m*.75));
  const B=.12*s.ln;for(let i=0;i<10;i++){const t=i/9,a=lerp(.12,1.28,t**1.1);fe(O,[B*t*1.05,0,.04-.012*t],[Math.sin(a),0,-Math.cos(a)],(.165+.115*Math.sin(t*2.3))*s.ln**.5,.0155,-.003+t*.002,k1(mix3(s.w,s.w2,.5)),s.w2)}
  for(let i=0;i<8;i++){const t=i/7,a=lerp(.1,1.1,t);fe(O,[B*t,0,.047-.014*t],[Math.sin(a),0,-Math.cos(a)],.085,.018,.005,k1(s.w),s.w.map(v=>v*.7))}
  const tail=new Geo();for(let i=0;i<7;i++){const a=(i-3)*.16;fe(tail,[(i-3)*.006,.022,-.24],[Math.sin(a),0,-Math.cos(a)],.13,.015,.001*Math.abs(i-3),k1(k==='itik'?[.5,.48,.45]:s.w),s.w2)}
  if(s.legs)for(const x of[-.018,.018])tail.q([x-.005,-.0,-.18],[x+.005,0,-.18],[x+.004,.0,-.52],[x-.004,.0,-.52],[0,1,0],[.05,.05,.04]);
  T[k]={body,I:I.done(),O:O.done(),tail:tail.done(),A,s}}
 return Object.assign((k)=>{const t=T[k],g=new THREE.Group(),q=new THREE.Group();g.add(q);q.scale.setScalar(t.s.s);q.add(new THREE.Mesh(t.body,bm),new THREE.Mesh(t.tail,wm));const w=[1,-1].map(d=>{const f=new THREE.Group();f.scale.x=d;const a=new THREE.Group(),b=new THREE.Group();a.position.set(.03,.035,.03);b.position.set(t.A,0,-.004);a.add(new THREE.Mesh(t.I,wm),b);b.add(new THREE.Mesh(t.O,wm));f.add(a);q.add(f);return[a,b]});
  const cap3=new THREE.Mesh(new THREE.SphereGeometry(.0065,8,6),new THREE.MeshBasicMaterial({color:0x020202}));for(const d of[-1,1]){const e=cap3.clone(),h=t.s.b[t.s.b.length-2];e.position.set(d*h[3]*.88,h[1]+.008,h[2]+.012);q.add(e)}
  return{g,q,sp:k,name:t.s.name,size:.36*t.s.s,flap(ph,am,gl=0){const u=Math.sin(ph),v=Math.sin(ph-1.15);for(const[a,b]of w){a.rotation.z=.12+u*am*.8+gl;b.rotation.z=v*am*.75-.12*Math.max(0,-u);b.rotation.y=-Math.max(0,v)*.35*am;a.rotation.x=-u*.12}q.position.y=-u*.035*am}}},{mats:[bm,wm]})}
