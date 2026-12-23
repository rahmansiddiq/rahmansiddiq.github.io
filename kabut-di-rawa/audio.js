// Suara sintetis (WebAudio), tanpa berkas audio
let A,out,rev,nb,rg2,mood=0;export let on=true;
const nz=(d,f,t,g,ty='bandpass',q=1,w=0)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),a=A.createGain();s.buffer=nb;s.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;const n=A.currentTime+t;a.gain.setValueAtTime(0,n);a.gain.linearRampToValueAtTime(g,n+.003);a.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(b).connect(a).connect(out);if(w)a.connect(rev);s.start(n,Math.random());s.stop(n+d+.05);return b};
const tone=(f0,f1,d,t,g,ty='sine',w=0)=>{const o=A.createOscillator(),a=A.createGain(),n=A.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+d);a.gain.setValueAtTime(0,n);a.gain.linearRampToValueAtTime(g,n+Math.min(.01,d*.2));a.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(a).connect(out);if(w)a.connect(rev);o.start(n);o.stop(n+d+.05)};
export function init(){if(A){A.resume();return}try{A=new(window.AudioContext||webkitAudioContext)()}catch{return}
 out=A.createGain();out.gain.value=on?1:0;const c=A.createDynamicsCompressor();out.connect(c).connect(A.destination);nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 rev=A.createConvolver();const ib=A.createBuffer(2,A.sampleRate*2.6,A.sampleRate);for(let k=0;k<2;k++){const q=ib.getChannelData(k);let l=0;for(let i=0;i<q.length;i++){const t=i/q.length;l+=((Math.random()*2-1)-l)*(.35-.3*t);q[i]=l*(1-t)**3.2*(1+.8*(i%9000<900?1:0))}}rev.buffer=ib;const rg=A.createGain();rg.gain.value=1.1;rev.connect(rg).connect(out);
 const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();s.buffer=nb;s.loop=true;b.type='lowpass';b.frequency.value=420;g.gain.value=.035;l.frequency.value=.11;lg.gain.value=.016;l.connect(lg).connect(g.gain);l.start();s.connect(b).connect(g).connect(out);s.start();const s2=A.createBufferSource(),b2=A.createBiquadFilter();rg2=A.createGain();s2.buffer=nb;s2.loop=true;b2.type='bandpass';b2.frequency.value=1900;b2.Q.value=.35;rg2.gain.value=mood===4?.16:0;s2.connect(b2).connect(rg2).connect(out);s2.start();amb()}
function amb(){if(on&&A.state==='running'){const r=Math.random();if(mood>3){}else if(mood===3||mood===2){for(let i=0;i<4;i++)tone(4300,4250,.045,i*.07,.012,'sine');if(r<.4)for(let i=0;i<3;i++)tone(190,120,.13,i*.2+.1,.05,'sawtooth',1)}else if(r<.6){const f=2200+Math.random()*1800;for(let i=0;i<3+r*4;i++)tone(f*(1+Math.random()*.2),f*(.8+Math.random()*.4),.09,i*.13,.018,'sine',1)}}setTimeout(amb,700+Math.random()*1900)}
const ok=f=>(...a)=>{if(A&&on)f(...a)};
export const setMood=m=>{mood=m;if(rg2)rg2.gain.setTargetAtTime(m===4?.16:0,A.currentTime,.5)};
export const thunder=ok((d=.8)=>{nz(2.8,110,d,1.1,'lowpass',.6,1);nz(1.2,260,d,.5,'lowpass',.7,1);nz(1.8,70,d+.7,.9,'lowpass',.7,1)});
export const rumble=ok(()=>nz(3.2,60,0,.7,'lowpass',.8));
export const coin=ok((n=2)=>{for(let i=0;i<n;i++){tone(1250+i*320,1250+i*320,.12,i*.07,.07,'triangle');tone(2500+i*640,2500+i*640,.08,i*.07,.025)}});
export const ui=ok(()=>tone(620,760,.06,0,.06,'triangle'));
export const no=ok(()=>tone(180,140,.16,0,.1,'square'));
export const roar=ok(()=>{for(let i=0;i<3;i++){tone(190,95,.4,i*.32,.2,'sawtooth',1);nz(.35,500,i*.32,.2,'bandpass',3,1)}});
export const whistle=ok(()=>{for(let i=0;i<4;i++){tone(420,300,.16,i*.2,.12,'sawtooth',1);nz(.15,1200,i*.2,.08,'bandpass',5)}});
export const atur=v=>{on=v;if(out)out.gain.value=on?1:0};
export const toggle=()=>{on=!on;if(out)out.gain.value=on?1:0;return on};
export const shot=ok(()=>{nz(.2,1400,0,1.1,'lowpass',.5,1);nz(.05,4200,0,.8,'highpass',.7,1);nz(.55,320,.01,.9,'lowpass',.6,1);tone(140,34,.24,0,1,'sine')});
export const click=ok((f=2600,g=.25)=>{nz(.03,f,0,g,'bandpass',3);tone(f*.3,f*.15,.04,0,g*.4,'square')});
export const quack=ok((v=.1)=>{for(let i=0;i<2+Math.random()*3;i++){tone(480,300,.13,i*.19,v,'sawtooth',1);nz(.12,1300,i*.19,v*.7,'bandpass',5)}});
export const hit=ok(()=>{nz(.1,700,0,.35,'bandpass',1.4);tone(880,1320,.12,.02,.06)});
export const splash=ok(v=>{nz(.5,900,0,.35*v,'lowpass',.7,1);nz(.35,3200,.05,.13*v,'bandpass',.8)});
export const flap=ok(v=>nz(.09,600,0,v,'bandpass',1.2));
export const jingle=ok(w=>(w?[523,659,784,1046]:[392,330,262]).forEach((f,i)=>tone(f,f,.35,i*.13,.11,'triangle',1)));
export const tidur=b=>{if(A)b?A.suspend():A.resume()};
