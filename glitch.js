/* One recording, many noises. The strip has four parts: blast, chop, hum, die. Every use takes its own slice, speed, direction and filter. */
const Glitch=(()=>{
const PART={blast:[0,1.22],chop:[1.24,1.72],hum:[1.76,3.12],die:[3.15,4.1]};let ac=null,buf=null,rev=null,bedN=null,bedV=0;
const R=(a,b)=>a+Math.random()*(b-a);
function init(a){if(ac===a)return;if(ac){ac=a;bedN=null;bedV=0;return}ac=a;const b=atob(GLITCH_SND),u=Uint8Array.from(b,x=>x.charCodeAt(0));a.decodeAudioData(u.buffer,d=>{buf=d;rev=a.createBuffer(1,d.length,d.sampleRate);const s=d.getChannelData(0),t=rev.getChannelData(0);for(let i=0;i<s.length;i++)t[i]=s[s.length-1-i]},()=>{})}
const ready=()=>ac&&buf&&vol()>.01,vol=()=>Glitch.env?Glitch.env.vol():0;
function chain(v,o){const g=ac.createGain();g.gain.value=v*vol();let head=g;if(o.f){const f=ac.createBiquadFilter();f.type=o.f[0];f.frequency.value=o.f[1];f.Q.value=o.f[2]||.8;f.connect(g);head=f}g.connect(Glitch.env.out()||ac.destination);return[head,g]}
/* a slice: d seconds from somewhere inside the part, or the whole part */
function play(part,o={}){if(!ready())return;const[p0,p1]=PART[part],r=o.r||1,len=Math.min(p1-p0,(o.d||p1-p0)*r),from=o.d?R(p0,Math.max(p0,p1-len)):p0,s=ac.createBufferSource(),t=ac.currentTime+(o.at||0),[h,g]=chain(o.v??.4,o),V=g.gain.value;s.buffer=o.rev?rev:buf;s.playbackRate.value=r;if(o.to)s.playbackRate.linearRampToValueAtTime(o.to,t+len/r);
  s.connect(h);const off=o.rev?buf.duration-from-len:from,D=len/r;s.start(t,Math.max(0,off),len);g.gain.setValueAtTime(V,t);g.gain.setValueAtTime(V,t+Math.max(0,D-.012));g.gain.linearRampToValueAtTime(0,t+D)}
/* a stuck slice: cuts = [loop length, from second, speed] */
function stick(dur,cuts,o={}){if(!ready())return;const[p0,p1]=PART[o.part||'blast'];cuts.forEach(([l,s,r=1],i)=>{const e=i+1<cuts.length?cuts[i+1][1]:dur,n=ac.createBufferSource(),t=ac.currentTime+s,a=R(p0+.05,p1-l*r-.05),[h]=chain(o.v??.3,o);n.buffer=buf;n.loop=true;n.loopStart=a;n.loopEnd=a+l*r;n.playbackRate.value=r;n.connect(h);n.start(t,a);n.stop(ac.currentTime+e)})}
/* the hum that stays under everything while the thing is near */
function bed(v,r=1){if(!ready()){return}if(!bedN){if(v<.005)return;const s=ac.createBufferSource(),[h,g]=chain(0,{f:['lowpass',1500]});s.buffer=buf;s.loop=true;s.loopStart=PART.hum[0]+.05;s.loopEnd=PART.hum[1]-.05;s.connect(h);s.start(0,s.loopStart);bedN={s,g}}
  if(Math.abs(v-bedV)>.004||v===0&&bedV){bedV=v;bedN.g.gain.setTargetAtTime(v*vol(),ac.currentTime,.12)}bedN.s.playbackRate.setTargetAtTime(r,ac.currentTime,.1);if(v===0){const n=bedN;bedN=null;bedV=0;n.s.stop(ac.currentTime+.6)}}
/* a handful of ready-made characters, picked at random */
const KIT=[()=>play('blast',{d:R(.03,.12),r:R(.7,1.8),v:.3}),()=>play('chop',{r:R(.8,1.5),v:.34}),()=>play('blast',{d:R(.05,.2),r:R(1.2,2.4),v:.26,f:['highpass',1800]}),()=>play('die',{d:.3,r:R(.8,1.6),v:.34,rev:1}),()=>play('hum',{d:R(.1,.3),r:R(.5,2.2),v:.3,f:['bandpass',R(500,2400),3]}),()=>stick(R(.12,.3),[[R(.012,.05),0,R(.7,1.6)]],{v:.24}),()=>play('blast',{d:.25,r:1.6,to:.3,v:.3})];
return{init,play,stick,bed,any(k=1){const s=vol;KIT[Math.random()*KIT.length|0]()},env:null,get ready(){return!!buf}};
})();
