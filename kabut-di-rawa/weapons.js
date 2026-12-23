// Rak senjata: tiap senapan dibangun dari bagian-bagian Laras Ganda, tangan dipindah antar senapan
import * as THREE from 'three';
import{M}from'./sky.js?v=5d06a51e';import{gun}from'./models.js?v=5d06a51e';import{wood}from'./world.js?v=5d06a51e';import{tex,fbm,n2,rbox,cap,smin,sdfMesh,cl,lerp,ss}from'./util.js?v=5d06a51e';
export function rack(cam){
 const base=gun(),{mat:m,geo,cy,bx}=base,W={};
 const add=(p,g,mt,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,mt);o.position.set(x,y,z);p.add(o);return o};
 const fin=G=>{G.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}o.layers.set(1)});cam.add(G);G.visible=false};
 const ring=(p,r0,r1,mt,y,z)=>{const r=add(p,new THREE.RingGeometry(r0,r1,28),mt,0,y,z);r.rotation.y=Math.PI};
 const barrel=(p,r0,r1,L,y,mt)=>{cy(r1,r0,L,mt,p,0,y,.03-L/2,true);const i=cy(r1*.78,r1*.78,.2,m.dark,p,0,y,.03-L+.1,true);i.material=ins;ring(p,r1*.78,r1,mt,y,.0298-L)};
 const ins=m.dark.clone();ins.side=THREE.BackSide;M(ins);
 const guard=(G,mt)=>{const t=add(G,new THREE.TorusGeometry(.024,.0024,8,28,Math.PI*1.15),mt,0,-.049,.075);t.rotation.set(0,Math.PI/2,Math.PI*.95);const q=add(G,new THREE.TorusGeometry(.012,.0018,6,12,1.7),mt,0,-.052,.074);q.rotation.set(0,Math.PI/2,2.6)};
 const poly=M(new THREE.MeshStandardMaterial({color:0x191b1f,roughness:.62,bumpMap:tex(128,128,(u,v)=>{const k=n2(u*64,v*64,64)*255;return[k,k,k]}),bumpScale:.5})),alu=M(new THREE.MeshStandardMaterial({color:0x4a4e55,metalness:.9,roughness:.38})),gold=M(new THREE.MeshStandardMaterial({color:0xe0a83c,metalness:1,roughness:.24})),goldE=M(new THREE.MeshStandardMaterial({color:0xf0b848,metalness:1,roughness:.27,bumpMap:m.eng,bumpScale:1.4,map:m.eng}));
 const uvF=p=>[p[2]*2.4,(p[1]+p[0]*.6)*7+.3];
 W.ganda={G:base.G,br:base.br,hp:base.br,mz:[0,.034,-.7],tipe:'break',shells:base.shells};base.G.removeFromParent();
 // garuda: salinan berlapis emas
 {const keep=[base.hand,base.rh];keep.forEach(k=>k.removeFromParent());const G=base.G.clone(true);G.traverse(o=>{if(!o.isMesh)return;if(o.material===m.silver)o.material=goldE;else if(o.material===m.steel)o.material=gold});
  const br=G.children.find(c=>c.type==='Group');W.garuda={G,br,hp:br,mz:[0,.034,-.7],tipe:'break',shells:br.children.filter(c=>c.type==='Group')};fin(G);base.br.add(base.hand);base.G.add(base.rh)}
 fin(base.G);
 const sh4=(G,x)=>{for(let i=0;i<5;i++){const s=base.mkS();s.rotation.x=-Math.PI/2;s.position.set(x,.012,-.018+i*.0215);G.add(s)}bx(.004,.02,.115,poly,G,x*.82,-.012,.025)};
 // pompa
 {const G=new THREE.Group(),pf=new THREE.Group();G.add(pf);pf.position.set(0,-.034,-.055);barrel(G,.0142,.012,.72,.006,m.steel);cy(.0125,.0125,.5,m.steel,G,0,-.026,-.25);cy(.0142,.0142,.026,m.steel,G,0,-.026,-.5);bx(.012,.03,.012,m.steel,G,0,-.01,-.47);
  const bd=add(G,new THREE.SphereGeometry(.003,12,8),m.brass,0,.021,-.675);
  add(pf,sdfMesh(p=>{const g=Math.sin(p[2]*420)*.0011*ss(.095,.075,Math.abs(p[2]+.17));return rbox(p,[0,.006,-.17],[.0262+g,.0235+g,.1],.016)},[-.034,-.024,-.28],[.034,.036,-.06],.0032,null,uvF),m.wm);bx(.004,.004,.14,m.steel,pf,.0105,.02,-.02);bx(.004,.004,.14,m.steel,pf,-.0105,.02,-.02);
  add(G,sdfMesh(p=>{let d=rbox(p,[0,-.013,.035],[.0235,.036,.085],.012);return Math.max(d,-rbox(p,[.03,.004,.015],[.016,.012,.032],.004))},[-.032,-.056,-.058],[.032,.032,.128],.003,null,(p,n)=>[p[2]*9,p[1]*14]),m.steel);guard(G,m.steel);add(G,geo.st,m.wm,0,0,.035);add(G,geo.pad,m.dark,0,0,.035);sh4(G,-.034);
  W.pompa={G,br:pf,hp:pf,mz:[0,.04,-.66],tipe:'tube',slide:pf,z0:-.055};fin(G)}
 // semi otomatis
 {const G=new THREE.Group(),pf=new THREE.Group();G.add(pf);pf.position.set(0,-.034,-.055);barrel(G,.015,.0125,.7,.004,m.steel);bx(.0085,.003,.67,m.steel,G,0,.0245,-.32);for(let i=0;i<22;i++)bx(.006,.007,.013,m.steel,G,0,.0205,-.02-i*.03);const fb=add(G,new THREE.CylinderGeometry(.0018,.0018,.02,8),new THREE.MeshBasicMaterial({color:new THREE.Color(4,.35,.1)}),0,.0285,-.65);fb.rotation.x=Math.PI/2;
  add(pf,geo.fe,m.wm,0,-.004,-.0);cy(.0135,.0135,.05,m.steel,G,0,-.018,-.385);
  add(G,sdfMesh(p=>{let d=rbox(p,[0,-.012,.03],[.0225,.0355,.1],.013);d=smin(d,cap(p,[0,.006,-.05,.02],[0,.006,.1,.017]),.01);return Math.max(d,-rbox(p,[.03,.008,.02],[.016,.01,.034],.004))},[-.032,-.056,-.078],[.032,.034,.138],.003,null,(p)=>[(p[2]+.05)*7,(p[1]+.05)*12]),alu);const bolt=new THREE.Group();G.add(bolt);cy(.0095,.0095,.06,m.steel,bolt,.012,.008,.02);const h=cy(.0035,.0042,.026,m.steel,bolt,.034,.008,.006);h.rotation.set(0,0,Math.PI/2);guard(G,m.steel);add(G,geo.st,m.wm,0,0,.05);add(G,geo.pad,m.dark,0,0,.05);
  W.semi={G,br:pf,hp:pf,mz:[0,.038,-.64],tipe:'tube',bolt};fin(G)}
 // runduk
 {const G=new THREE.Group(),pf=new THREE.Group();G.add(pf);pf.position.set(0,-.034,-.055);barrel(G,.0125,.0082,.86,.006,m.steel);cy(.0125,.0125,.05,m.steel,G,0,.006,-.8,false);
  add(pf,sdfMesh(p=>{const t=cl((p[2]+.38)/.36),w=lerp(.017,.0265,t);let d=rbox(p,[0,.012,-.19],[w,lerp(.016,.024,t),.2],.013);return Math.max(d,p[1]-.032)},[-.034,-.02,-.4],[.034,.042,.03],.0036,null,uvF),m.wm);
  add(G,sdfMesh(p=>{let d=cap(p,[0,.004,-.06,.0185],[0,.004,.1,.0175]);d=smin(d,rbox(p,[0,-.02,.02],[.016,.022,.075],.008),.012);return Math.max(d,-rbox(p,[.022,.014,.02],[.014,.01,.034],.004))},[-.03,-.05,-.085],[.03,.03,.125],.003,null,p=>[p[2]*8,p[1]*12]),alu);
  bx(.024,.05,.055,m.steel,G,0,-.058,-.01).rotation.x=.12;const bolt=new THREE.Group();bolt.position.set(0,.004,0);G.add(bolt);cy(.0085,.0085,.14,m.brass,bolt,0,0,.06);const hd=cy(.0036,.0044,.05,m.steel,bolt,.034,-.006,.088);hd.rotation.set(0,0,Math.PI/2-.25);add(bolt,new THREE.SphereGeometry(.0085,16,12),m.steel,.058,-.012,.088);
  const S=[0,.052];cy(.0128,.0128,.17,poly,G,0,S[1],.02);cy(.022,.0128,.04,poly,G,0,S[1],-.085);cy(.022,.022,.045,poly,G,0,S[1],-.127);cy(.0128,.0185,.03,poly,G,0,S[1],.12);cy(.0185,.0185,.035,poly,G,0,S[1],.152);cy(.0085,.0085,.022,poly,G,0,S[1]+.016,.02).rotation.x=0;for(const z of[-.03,.075]){cy(.0155,.0155,.014,m.steel,G,0,S[1],z);bx(.014,.024,.014,m.steel,G,0,.032,z)}
  const lens=M(new THREE.MeshPhysicalMaterial({color:0x0a1830,roughness:.04,metalness:.2,clearcoat:1,iridescence:1,iridescenceIOR:1.6}));for(const[z,r]of[[-.1497,.0205],[.1697,.017]]){const l=add(G,new THREE.CircleGeometry(r,28),lens,0,S[1],z+(z>0?.0002:-.0002));if(z<0)l.rotation.y=Math.PI}
  guard(G,m.steel);add(G,geo.st,m.wm,0,-.003,.045);add(G,geo.pad,m.dark,0,-.003,.045);W.runduk={G,br:pf,hp:pf,mz:[0,.04,-.78],tipe:'tube',bolt,putar:1};fin(G)}
 // aksesori pada laras
 const acc=new THREE.Group(),torch=new THREE.Group();acc.add(torch);cy(.0105,.0105,.075,poly,torch,-.031,.012,-.3);cy(.0145,.0115,.024,poly,torch,-.031,.012,-.35);const lg=new THREE.Mesh(new THREE.CircleGeometry(.0125,20),new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,1.85,1.6)}));lg.position.set(-.031,.012,-.3625);lg.rotation.y=Math.PI;torch.add(lg);
 const lbox=new THREE.Group();acc.add(lbox);bx(.014,.014,.05,poly,lbox,.03,.01,-.33);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.0011,.0011,1,6,1,true).translate(0,.5,0).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(.15,2.6,.35),transparent:true,opacity:.42,depthWrite:false,blending:THREE.AdditiveBlending}));beam.position.set(.03,.01,-.355);beam.scale.set(1,1,30);lbox.add(beam);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(3.4,24,32,1,true).translate(0,-12,0).rotateX(Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:.05}},vertexShader:'varying float vZ;varying vec3 vN,vV;void main(){vZ=-position.z/24.;vec4 v=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-v.xyz;gl_Position=projectionMatrix*v;}',fragmentShader:'varying float vZ;varying vec3 vN,vV;uniform float k;void main(){float e=pow(abs(dot(normalize(vN),normalize(vV))),2.);gl_FragColor=vec4(vec3(1.,.95,.8)*k*e*pow(1.-vZ,2.)*smoothstep(0.,.03,vZ),1.);}'}));cone.position.set(-.031,.012,-.365);torch.add(cone);
 acc.traverse(o=>{o.layers.set(1);o.frustumCulled=false});
 // corak
 const TX={jati:[m.wm.map,0xffd9b8,0,.42]},mk={hitam:()=>[tex(128,128,(u,v)=>{const k=40+n2(u*64,v*64,64)*18;return[k,k,k+3]},{srgb:1}),0xffffff,.1,.6],
  kamo:()=>[tex(512,512,(u,v)=>{const a=fbm(u*5,v*5,4,5),b=fbm(u*6+9,v*6+4,4,6),c=a>.53?[62,70,38]:b>.52?[104,92,58]:b<.4?[28,30,22]:[84,98,58];return c},{srgb:1}),0xffffff,0,.7],
  batik:()=>[tex(512,512,(x,w,h)=>{x.fillStyle='#2a140a';x.fillRect(0,0,w,h);x.save();x.translate(w/2,h/2);x.rotate(-Math.PI/4);for(let r=-8;r<8;r++){const y=r*w*Math.SQRT1_2/4;x.fillStyle=r%2?'#8a4b1e':'#c98f4a';x.fillRect(-w,y,w*2,w*.13);for(let i=-16;i<16;i++){const X=i*w*Math.SQRT1_2/8;x.fillStyle=r%2?'#ead2a0':'#3b1c0c';x.beginPath();x.ellipse(X,y+w*.065,w*.036,w*.02,-.6,0,7);x.fill();x.strokeStyle=r%2?'#ead2a0':'#3b1c0c';x.lineWidth=4;x.beginPath();x.arc(X+w*.03,y+w*.065,w*.032,.4,2.9);x.stroke()}x.strokeStyle='#ead2a0';x.lineWidth=3;x.beginPath();x.moveTo(-w,y-3);x.lineTo(w,y-3);x.moveTo(-w,y+w*.135);x.lineTo(w,y+w*.135);x.stroke()}x.restore()},{draw:1,srgb:1}),0xffffff,0,.4],
  emas:()=>[tex(4,4,()=>[240,180,75],{srgb:1}),0xffffff,1,.3]};
 let cur=null,curK='';
 return{W,base,torch,lbox,beam,cone,get cur(){return cur},get id(){return curK},pakai(k){if(cur)cur.G.visible=false;cur=W[k];curK=k;cur.G.visible=true;cur.hp.add(base.hand);cur.G.add(base.rh);cur.G.add(acc)},corak(k){const t=TX[k]||(TX[k]=mk[k]());const w=m.wm;w.map=t[0];w.color.set(t[1]);w.metalness=t[2];w.roughness=t[3];if(k==='jati')w.bumpMap=t[0];else w.bumpMap=k==='emas'?m.eng:t[0]},tangan(v){base.hand.visible=v;if(!v)base.rh.visible=false}}}
