// Musik dan efek rekaman (CC0). Bila gagal dimuat, sintesis di suara.js tetap berbunyi.
export const LAGU={menu:71.88,santai:107.712,lawan:113.6689,besar:96,tropis:53.3334,pantai:80,malam:84},FX=['strike','sambar','percikB','percikS','putus','kalah','menang','naik','koin','khusus','sorak','ril','teriak1','teriak2','teriak3','nice','great','monster','lolos','level'];
const ambil=n=>fetch(`audio/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});
const awalBunyi=b=>{const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.008)i++;return Math.max(0,i/b.sampleRate-.002)};
export class Rekaman{
  constructor(su){this.su=su;const c=this.c=su.c;this.fx={};this.lg={};this.pos={};this.main=null;this.mau=null;this.gagal=false;
    this.duk=c.createGain();this.duk.connect(su.mus);
    for(const n of FX)ambil(n).then(a=>c.decodeAudioData(a)).then(b=>{this.fx[n]={b,o:awalBunyi(b)};if(n=='ril')this.pasangRil()}).catch(()=>{})}
  pasangRil(){const c=this.c,s=c.createBufferSource(),g=c.createGain(),k=this.fx.ril.b;s.buffer=k;s.loop=true;const o=k.duration-6>.02?.0251:0;s.loopStart=o;s.loopEnd=o+6;g.gain.value=0;s.connect(g).connect(this.su.fx);s.start();this.ril={g:g.gain,r:s.playbackRate}}
  putar(n,v=1,pan=0,t=0,rate=1){const f=this.fx[n];if(!f)return false;const c=this.c,s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner();s.buffer=f.b;s.playbackRate.value=rate;g.gain.value=v;p.pan.value=Math.max(-1,Math.min(1,pan));s.connect(g).connect(p).connect(this.su.fx);s.start(c.currentTime+t,f.o);return true}
  redam(v,lama){const g=this.duk.gain,n=this.c.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(v,n,.03);g.setTargetAtTime(1,n+lama,.5)}
  muat(n){return this.lg[n]??=ambil(n).then(a=>new OfflineAudioContext(2,1,32000).decodeAudioData(a)).catch(()=>{delete this.lg[n];this.gagal=true;this.jeda=this.c.currentTime+20;return null})}
  lagu(n){if(n==this.mau||this.gagal&&this.c.currentTime<this.jeda)return;this.gagal=false;this.mau=n;const cepat=n=='lawan'||n=='besar';if(this.main&&(cepat||this.main.n=='lawan'||this.main.n=='besar'))this.henti(.25);
    this.muat(n).then(b=>{if(this.mau!=n)return;if(!b){this.mau=null;return}const c=this.c;this.henti(.7);const s=c.createBufferSource(),g=c.createGain(),d=LAGU[n],o=b.duration-d>.02?.0251:0,p=cepat?0:this.pos[n]||0,t=c.currentTime;s.buffer=b;s.loop=true;s.loopStart=o;s.loopEnd=Math.min(b.duration,o+d);g.gain.setValueAtTime(.0001,t);g.gain.setTargetAtTime(1,t,cepat?.03:.6);s.connect(g).connect(this.duk);s.start(t,o+p);this.main={n,s,g,t,p,d};
      for(const k in this.lg)if(k!=n&&k!='lawan')delete this.lg[k];if(n!='lawan')setTimeout(()=>this.muat('lawan'),2500)})}
  henti(f){const m=this.main;if(!m)return;const n=this.c.currentTime;this.pos[m.n]=(m.p+n-m.t)%m.d;m.g.gain.cancelScheduledValues(n);m.g.gain.setTargetAtTime(0,n,f);m.s.stop(n+f*6);this.main=null}
}
