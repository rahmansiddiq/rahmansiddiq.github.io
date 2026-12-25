// Semua suara disintesis langsung: laut, angin, hujan, satwa, langkah, alat pancing, musik.
import{Rekaman}from'./rekaman.js';
export class Suara{
  constructor(ctx){this.c=ctx;const c=ctx,G=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};
    const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;k.attack.value=.004;k.release.value=.2;k.connect(c.destination);
    this.master=G(1,k);this.fx=G(1,this.master);this.amb=G(1,this.master);this.mus=G(0,this.master);
    const sr=c.sampleRate,buf=(s,f)=>{const n=sr*s|0,b=c.createBuffer(1,n,sr),d=b.getChannelData(0);f(d,n);return b};
    this.putih=buf(3,(d,n)=>{for(let i=0;i<n;i++)d[i]=Math.random()*2-1});
    this.cokelat=buf(6,(d,n)=>{let l=0,m=0;for(let i=0;i<n;i++){l+=(Math.random()*2-1)*.05;l*=.996;d[i]=l;m=Math.max(m,Math.abs(l))}for(let i=0;i<n;i++)d[i]/=m;const f=sr*.05|0;for(let i=0;i<f;i++){const q=i/f;d[i]=d[i]*q+d[n-f+i]*(1-q)}});
    const ir=c.createBuffer(2,sr*2.2,sr);for(let h=0;h<2;h++){const d=ir.getChannelData(h);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.2)}
    const cv=c.createConvolver();cv.buffer=ir;this.gema=G(.35,cv);cv.connect(G(.5,this.master));
    this.L={};this.tm={};this.on=true;
    const loop=(id,b,type,f,q=.7,rate=1)=>{const s=c.createBufferSource(),b2=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner();s.buffer=b;s.loop=true;s.playbackRate.value=rate;b2.type=type;b2.frequency.value=f;b2.Q.value=q;g.gain.value=0;s.connect(b2).connect(g).connect(p).connect(this.amb);s.start();this.L[id]={g:g.gain,f:b2.frequency,p:p.pan}};
    loop('deru',this.cokelat,'lowpass',260);loop('desir',this.putih,'bandpass',900,.5);loop('desir2',this.putih,'bandpass',1500,.4,.8);loop('angin',this.cokelat,'bandpass',420,.9,1.2);loop('siul',this.putih,'bandpass',760,9);
    loop('hujan',this.putih,'highpass',2600,.4);loop('hujanB',this.cokelat,'lowpass',900,.5,1.7);loop('kali',this.putih,'bandpass',620,1.1,.7);loop('serangga',this.putih,'bandpass',5200,14);
    const o=c.createOscillator(),o2=c.createOscillator(),bf=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o2.type='triangle';bf.type='bandpass';bf.Q.value=7;g.gain.value=0;o.connect(bf);o2.connect(bf);bf.connect(g).connect(this.fx);o.start();o2.start();this.sn={o,o2,bf,g};}
  m(n,v=1,pan=0,t=0,rate=1){return !!this.rk?.putar(n,v,pan,t,rate)}
  siapkan(){this.rk=new Rekaman(this)}
  get t(){return this.kini??this.c.currentTime}
  out(g,pan=0,gema=0,ke=this.fx){const p=this.c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p).connect(ke);if(gema){const q=this.c.createGain();q.gain.value=gema;p.connect(q).connect(this.gema)}}
  // derau pendek: frekuensi f0 ke f1
  d({t=0,a=.004,d=.15,f=1000,f1=f,q=1,v=.3,type='bandpass',pan=0,gema=0,b='putih',ke}){if(!this.on)return;const c=this.c,s=c.createBufferSource(),bi=c.createBiquadFilter(),g=c.createGain(),n=this.t+t;s.buffer=this[b];bi.type=type;bi.Q.value=q;bi.frequency.setValueAtTime(f,n);bi.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+a+d);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+a);g.gain.exponentialRampToValueAtTime(.0001,n+a+d);s.connect(bi).connect(g);this.out(g,pan,gema,ke);s.start(n,Math.random()*2);s.stop(n+a+d+.05)}
  n({t=0,a=.004,d=.2,f=440,f1=f,v=.2,type='sine',pan=0,gema=0,fm=0,fr=0,ke}){if(!this.on)return;const c=this.c,o=c.createOscillator(),g=c.createGain(),n=this.t+t;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(15,f1),n+a+d);if(fm){const m=c.createOscillator(),mg=c.createGain();m.frequency.value=fr;mg.gain.value=fm;m.connect(mg).connect(o.frequency);m.start(n);m.stop(n+a+d)}g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+a);g.gain.exponentialRampToValueAtTime(.0001,n+a+d);o.connect(g);this.out(g,pan,gema,ke);o.start(n);o.stop(n+a+d+.05)}
  // ---- efek
  langkah(j,k=1,pan=0){const r=.85+Math.random()*.3;if(j=='pasir'){this.d({f:1500*r,f1:700,d:.07,v:.34*k,q:.8,pan});this.d({t:.045,f:2600*r,f1:1300,a:.012,d:.1,v:.2*k,q:.7,pan})}
    else if(j=='air'){this.percik(.28*k,pan);this.d({f:420,f1:190,d:.12,v:.35*k,q:1.2,pan})}
    else if(j=='rumput'){this.d({f:3200*r,f1:1800,a:.015,d:.12,v:.16*k,q:.6,pan});this.d({f:260,d:.06,v:.3*k,pan})}
    else{const l=j=='dek';this.n({f:(l?150:118)*r,f1:62,d:.11,v:.42*k,gema:.12,pan});this.d({f:l?900:620,f1:300,d:.045,v:.3*k,q:1.6,pan,gema:.1});if(Math.random()<.2)this.derit(.05)}}
  percik(k=1,pan=0){if(k>=.65)this.m('percikB',Math.min(1,k*.62),pan,0,.92+Math.random()*.16);else if(k>=.25)this.m('percikS',k,pan,0,.9+Math.random()*.25);this.d({f:1100,f1:480,a:.01,d:.24+.3*k,v:.5*k,q:.5,pan,gema:.12});this.d({f:4200,f1:2300,a:.02,d:.2+.35*k,v:.22*k,q:.6,pan});const n=3+k*9|0;for(let i=0;i<n;i++)this.n({t:.08+Math.random()*(.2+.45*k),f:900+Math.random()*1500,f1:1700+Math.random()*1500,d:.035,v:.05*k+.02,pan:pan+Math.random()*.3-.15})}
  plop(pan=0){this.n({f:210,f1:560,d:.09,v:.5,pan,gema:.15});this.d({f:900,f1:380,d:.16,v:.34,q:.8,pan});this.n({t:.09,f:420,f1:900,d:.06,v:.2,pan})}
  tetes(pan=0,k=1){this.n({f:700+Math.random()*500,f1:1500,d:.045,v:.11*k,pan})}
  ayun(){this.d({f:500,f1:900,a:.18,d:.16,v:.14,q:1})}
  lontar(p=1){this.d({f:700,f1:3400,a:.07,d:.16,v:.75*p,q:1.4});this.d({t:.05,f:2600,f1:900,a:.03,d:.22,v:.4*p,q:1.1});const n=22+p*26|0;for(let i=0;i<n;i++)this.d({t:.1+Math.pow(i/n,1.35)*(1.05),f:2900-i*24,d:.014,v:.13*(1-i/n)+.03,q:5})}
  klik(teg=0){if(this.rk?.ril)return;this.d({f:3300+teg*700,d:.012,v:.6,q:6});this.d({t:.007,f:1700,d:.016,v:.5,q:5})}
  drag(k=1){if(this.rk?.ril)return;this.d({f:4700,d:.014,v:.7*k,q:9});this.n({f:2350,f1:2200,d:.012,v:.13*k,type:'square'})}
  derit(v=.14){v*=.7*(this.volR??.6);const f=170+Math.random()*120;this.n({f,f1:f*1.5,a:.09,d:.24,v,type:'sawtooth',fm:28,fr:31,gema:.3});}
  sambar(pan=0){this.percik(.8,pan);if(this.m('sambar',1,pan)){this.rk.redam(.35,1.2);return}this.n({f:130,f1:48,d:.22,v:.8});this.n({t:.02,f:1318,d:.3,v:.16,type:'triangle',gema:.4});this.n({t:.12,f:1760,d:.42,v:.16,type:'triangle',gema:.4})}
  strike(r=1){this.derit(.24);if(!this.m('strike',1.15)){this.sentak();return}if(this.vokal!==0){this.tr=((this.tr??Math.random()*3|0)+1+(Math.random()*2|0))%3;this.m('teriak'+(this.tr+1),r>=3?1.25:1.1,0,.05)}this.rk.redam(.5,.5);if(r>=3)this.m('sorak',.75,0,.35)}
  sentak(){this.d({f:900,f1:3800,a:.03,d:.12,v:.65,q:1.2});this.derit(.24);this.n({f:92,f1:52,d:.18,v:.6})}
  putus(){if(this.m('putus',1)){this.rk.redam(.1,1.6);return}this.d({f:5200,f1:1200,d:.07,v:.9,q:1});this.n({f:1900,f1:160,d:.3,v:.32,type:'triangle',gema:.4})}
  menang(r=1){if(this.vokal!==0&&this.rk)this.m(r>=4?'monster':r>=2?'great':'nice',1.05,0,.12);if(r>=4&&this.m('khusus',1)){this.rk.redam(.12,7);return}if(this.m('menang',.95)){if(r>=2)this.m('sorak',r>=3?.9:.6,0,.25);this.rk.redam(.12,4.6);return}[0,4,7,12,16,19].forEach((s,i)=>this.marimba(392*Math.pow(2,s/12),i*.095,.34));[0,4,7].forEach(s=>this.n({t:.62,a:.05,d:1.5,f:392*Math.pow(2,s/12),v:.09,type:'triangle',gema:.6}))}
  tugas(lv){if(lv&&this.vokal!==0)this.m('level',1,0,.15);if(this.m('naik',.8)){this.rk.redam(.4,2.2);return}this.menang()}
  kalah(){if(this.vokal!==0)this.m('lolos',.95,0,.45);if(this.m('kalah',.55,0,.2))return;[7,3,0].forEach((s,i)=>this.marimba(262*Math.pow(2,s/12),i*.2,.28))}
  uang(){if(this.m('koin',1))return;for(let i=0;i<5;i++){this.n({t:i*.055,f:2093+i*190,d:.24,v:.11,type:'triangle',gema:.25});this.n({t:i*.055,f:5200+i*300,d:.07,v:.05})}}
  ngomong(f){const k=f*(.85+Math.random()*.4);this.n({f:k,f1:k*(.9+Math.random()*.25),a:.012,d:.05,v:.1,type:'sawtooth',fm:14,fr:28});this.d({f:900+Math.random()*900,d:.04,v:.05,q:5})}
  ui(){this.n({f:640,f1:880,d:.05,v:.13,type:'triangle'})}
  lompat(){this.d({f:380,f1:900,a:.03,d:.12,v:.22,q:.9})}
  marimba(f,t=0,v=.3,ke){this.n({t,f,d:.7,v,gema:.4,ke});this.n({t,f:f*3.98,d:.1,v:v*.35,ke});this.d({t,f:1800,d:.014,v:v*.3,q:2,ke})}
  guruh(){const v=1.1;this.d({f:3200,f1:300,d:.35,v:.35,q:.5,gema:.5});for(let i=0;i<5;i++)this.d({t:i*(.28+Math.random()*.35),f:170,f1:55,a:.06+i*.08,d:1.1+Math.random(),v:v*(1-i*.15),q:.7,type:'lowpass',b:'cokelat',gema:.6,pan:Math.random()-.5})}
  camar(){const p=Math.random()*1.6-.8,n=2+Math.random()*4|0,k=.85+Math.random()*.3,v=.035+Math.random()*.06;for(let i=0;i<n;i++){const t=i*(.3+Math.random()*.06);this.n({t,a:.04,d:.09,f:950*k,f1:1650*k,v,type:'sawtooth',pan:p,gema:.6});this.n({t:t+.1,a:.02,d:.17,f:1620*k,f1:830*k,v,type:'sawtooth',pan:p,gema:.6})}}
  kicau(){const p=Math.random()*1.8-.9,j=Math.random(),b=2300+Math.random()*2200,v=.03+Math.random()*.05;if(j<.4)for(let i=0;i<7;i++)this.n({t:i*.085,f:b,f1:b*1.35,d:.05,v,pan:p,gema:.5});else if(j<.75){[1,.8,1.18].forEach((s,i)=>this.n({t:i*.24,a:.03,d:.17,f:b*s*.7,f1:b*s*.76,v:v*1.2,pan:p,gema:.6}))}else this.n({a:.05,d:.55,f:b*.6,f1:b*.8,fm:220,fr:19,v,pan:p,gema:.6})}
  jangkrik(){const p=Math.random()*1.6-.8,f=4100+Math.random()*700;for(let i=0;i<3;i++)this.n({t:i*.05,a:.008,d:.026,f,v:.035,pan:p})}
  katak(){const p=Math.random()*1.6-.8;for(let i=0;i<2;i++)this.n({t:i*.33,a:.03,d:.19,f:210,f1:165,fm:80,fr:47,v:.09,type:'square',pan:p,gema:.4})}
  // ---- suasana, dipanggil tiap bingkai
  suasana(dt,o){if(!this.on)return;const L=this.L,n=this.t,S=(k,v,f)=>{L[k].g.setTargetAtTime(v,n,.25);if(f)L[k].f.setTargetAtTime(f,n,.3)},t=o.t,m=o.mode,A=o.amp,gl=v=>Math.sin(t*v)*.5+.5;
    const laut=m=='pantai'?1:m=='kapal'?.85:.16;
    // debur: dua ayunan bergantian menyapu pantai
    const b1=Math.pow(gl(.78),3.2),b2=Math.pow(gl(.61+.02),4)*(.6+.4*gl(.23));
    this.amb.gain.setTargetAtTime((this.vol??1)*(this.volA??1)*(m=='pantai'?1:m=='kapal'?1.05:2.1),n,.3);S('deru',laut*(.2+.16*A)*(.75+.4*b1));S('desir',laut*(m=='pantai'?.03+.2*b1:.03+.07*b1)*(.6+.4*A),520+1500*b1);S('desir2',laut*(m=='pantai'?.015+.13*b2:.02)*(.6+.4*A),900+1700*b2);L.desir.p.setTargetAtTime(Math.sin(t*.4)*.5,n,.4);L.desir2.p.setTargetAtTime(-Math.sin(t*.33)*.6,n,.4);
    const an=(.5+.5*gl(.31))*(.6+.4*gl(.87));S('angin',(.09+.2*Math.max(0,A-.6)+(m=='kapal'?.07:0)+(o.lari||0)*.12)*an,300+260*an);S('siul',Math.max(0,A-1.4)*.07*an,600+500*an);
    S('hujan',o.hujan*.16);S('hujanB',o.hujan*.5);S('kali',m=='sungai'?.13+.03*gl(1.9):m=='dermaga'?.018:0,520+160*gl(.7));S('serangga',o.bio=='rimba'?.05*(.4+.6*gl(.21))*(o.hujan?0:1):0);
    this.L.serangga.f.setTargetAtTime(5200+300*Math.sin(t*40),n,.01);
    const tiap=(k,a,b,f)=>{this.tm[k]=(this.tm[k]??Math.random()*b)-dt;if(this.tm[k]<0){this.tm[k]=a+Math.random()*(b-a);f()}},r=()=>Math.random()*1.6-.8;
    const siang=!o.malam&&o.hujan<.4;if(siang&&(o.bio=='tropis'||o.bio=='laut'||o.bio=='fjord'))tiap('camar',5,15,()=>this.camar());if(siang&&o.bio!='laut')tiap('kicau',o.bio=='rimba'?1.2:3.5,o.bio=='rimba'?4:11,()=>this.kicau());
    if(o.malam&&m!='kapal'){tiap('jang',.35,.8,()=>this.jangkrik());tiap('katak',2.5,8,()=>this.katak())}if(o.bio=='rimba')tiap('katak',5,13,()=>this.katak());
    if(m!='pantai')tiap('kecipak',.7,2.6,()=>{this.d({f:480+Math.random()*300,f1:230,a:.03,d:.17,v:(m=='kapal'?.2:.09)*(.6+A*.5),q:1.1,pan:r()});if(Math.random()<.5)this.tetes(r(),.6)});
    if(m=='kapal'||m=='dermaga')tiap('derit',4,12,()=>this.derit((m=='kapal'?.045:.028)*(.7+A*.6)));if(m=='sungai')tiap('gelembung',.12,.5,()=>this.tetes(r(),.35));if(o.hujan>.3)tiap('rintik',.03,.11,()=>this.d({f:2500+Math.random()*3500,d:.012,v:.07,q:4,pan:r()}));
    const g=o.teg||0,s=this.sn;s.g.gain.setTargetAtTime(g>.3?(g-.3)*.09*(this.volR??.6):0,n,.06);s.o.frequency.setTargetAtTime(95+g*120+Math.sin(t*23)*5*g,n,.03);s.o2.frequency.setTargetAtTime(191+g*245,n,.03);s.bf.frequency.setTargetAtTime(500+g*1500,n,.05);
    this.mus.gain.setTargetAtTime(o.musik?(this.rk&&!this.rk.gagal?1.15:2)*(this.volM??.6):0,n,.4);if(o.musik&&this.rk)this.rk.lagu(o.lagu);const R=this.rk?.ril;if(R){R.g.setTargetAtTime((o.ril?.[0]||0)*(this.volR??.6),n,.09);R.r.setTargetAtTime(o.ril?.[1]||1,n,.06)}if(g>.82)tiap('bahaya',.42,.44,()=>this.n({a:.02,f:880,d:.13,v:.055,type:'sine'}));if(o.musik&&(!this.rk||this.rk.gagal))tiap('nada',.42,.44,()=>{this.br=(this.br||0)+1;const K=[[0,7,12,16],[-3,4,9,12],[-7,5,9,12],[-5,2,7,14]][(this.br>>4)%4],b=this.br%16;if([0,3,6,8,11,14].includes(b)||Math.random()<.18)this.marimba(261.6*Math.pow(2,K[(Math.random()*4)|0]/12)*(Math.random()<.25?2:1),0,.1,this.mus);if(b==0)K.slice(0,3).forEach(k=>this.n({a:1.4,d:5,f:130.8*Math.pow(2,k/12),v:.045,type:'triangle',ke:this.mus,gema:.3}))});}
}
