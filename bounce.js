/* The voice of the ball. Nothing here is picked by chance: every hit is worked out from what happened.
     how hard      which of the four recorded bounces is used, how much tap, body and thud, how bright, how far the pitch sags
     what was hit  each chapter is made of its own material, doors and slime have theirs: a few tuned resonances and a filter
     the angle     a glancing hit is more tap than body, a straight one the other way round
     the space     the wall on the other side answers, later the further away it is
     the run       bounces in quick succession walk through the scale of the song that is playing, up and back down
   Two equal hits still differ: the small offsets come from the golden ratio, which never lands twice in the same place. */
const Bounce=(()=>{
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,GOLD=.61803398875;
let ac=null,buf={},n=0,run=0,runT=-9,last=-1,ends=[],heat=0,heatT=0,crush=null,LOUD=null;
const buses=new Map();
/* every strike goes through one lift per output: about +8 dB, rounded off at the top so it never crackles */
const lift=out=>{let s=buses.get(out);if(!s){s=ac.createWaveShaper();s.curve=LOUD;s.oversample='2x';s.connect(out);buses.set(out,s)}return s};
/* res: [frequency, loudness] that ring along; q how long; lp brightness; t,b,d how much of tap, body, thud; bend how far the pitch falls; p pitch */
const MAT={
  rock:{res:[],q:1,lp:1,t:.8,b:1,d:1,bend:.2,p:1},
  steel:{res:[[523,.5],[1187,.42],[2093,.26]],q:26,lp:1.5,t:1,b:.72,d:.8,bend:.08,p:1.06},
  water:{res:[[310,.5]],q:7,lp:.42,t:.25,b:1,d:1.15,bend:-.42,p:.82},
  glass:{res:[[1568,.42],[2637,.34],[3951,.2]],q:38,lp:2.2,t:1.15,b:.6,d:.42,bend:.05,p:1.24},
  hollow:{res:[[147,.8],[392,.5]],q:15,lp:.6,t:.45,b:1,d:1.3,bend:.34,p:.74},
  ember:{res:[[196,.6]],q:5,lp:.85,t:1.1,b:.85,d:1.35,bend:.28,p:.88},
  door:{res:[[349,.7],[831,.6],[1319,.4],[2217,.22]],q:34,lp:1.7,t:1.1,b:.6,d:1.2,bend:.06,p:.92},
  slime:{res:[[180,.5]],q:4,lp:.24,t:.12,b:1,d:1.2,bend:.5,p:.62},
  core:{res:[[880,.4],[1760,.3]],q:22,lp:2,t:1.1,b:1,d:1.3,bend:-.12,p:1.12},
  soft:{res:[],q:1,lp:.55,t:.3,b:1,d:.6,bend:.16,p:1.1},
  land:{res:[[98,.7]],q:6,lp:.8,t:.7,b:.9,d:1.8,bend:.4,p:.7}};
const ROOM=['rock','steel','water','glass','hollow','ember'],WALK=[0,1,2,3,4,3,2,1];
function init(a){if(ac===a)return;if(ac){ac=a;ends=[];heat=heatT=0;runT=-9;return}ac=a;for(const k in window.BOUNCE||{}){const b=atob(BOUNCE[k]),u=Uint8Array.from(b,x=>x.charCodeAt(0));a.decodeAudioData(u.buffer,d=>{buf[k]=d},()=>{})}const c=new Float32Array(512);for(let i=0;i<512;i++)c[i]=Math.round((i/255.5-1)*5)/5;crush=c;LOUD=Float32Array.from({length:1024},(_,i)=>Math.tanh(2.6*(i/511.5-1)))}
/* o: mat, hit 0..1, size, x -1..1, vol, glance 0..1, room (distance to the far wall), scale, bug 0..1 */
function play(out,o){
  if(!ac||!buf.body0)return false;const now=ac.currentTime;ends=ends.filter(t=>t>now);heat=Math.max(0,heat-(now-heatT)*9);heatT=now;if(ends.length>=9||heat>7)return true;heat++;
  const m=MAT[o.mat]||MAT.rock,hit=cl(o.hit,0,1),gl=cl(o.glance||0,0,1),g1=(++n*GOLD)%1,g2=(n*GOLD*GOLD)%1;
  run=now-runT<1.15?run+1:0;runT=now;
  let take=Math.round((1-Math.pow(hit,.7))*3);if(take===last)take=take?take-1:1;last=take;
  const sc=o.scale||[0,2,4,7,9],step=sc[WALK[run%8]%sc.length]*(o.tune===false?0:1),semi=2**((step-3)/12),size=Math.pow(18/(o.size||18),.3),base=m.p*size*mix(.93,1.1,hit)*semi*(1+(g1-.5)*.045);
  const v=(o.vol??1)*(.62+.52*hit)*Math.pow(.86,Math.max(0,heat-1)),len=mix(.13,.3,hit)*(m.q>12?1.25:1);
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.Q.value=.6;const top=cl((2100+5200*hit*hit+900*gl)*m.lp*mix(.85,1.2,g2),240,15000);lp.frequency.setValueAtTime(top,now);lp.frequency.exponentialRampToValueAtTime(Math.max(180,top*.35),now+len);
  let head=lp;if(o.bug>0&&!Music.strained){const s=ac.createWaveShaper();s.curve=crush;const w=ac.createGain(),d=ac.createGain();w.gain.value=.5*o.bug;d.gain.value=1-.45*o.bug;const e=ac.createGain();lp.connect(s).connect(w).connect(e);lp.connect(d).connect(e);head=e}
  if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=cl((o.x||0)*.6,-.6,.6);head.connect(p);head=p}head.connect(lift(out));
  const strand=(k,rate,gain,at,dst,dur,bend)=>{const b=buf[k];if(!b||gain<.01)return null;const s=ac.createBufferSource(),g=ac.createGain(),t=now+at;s.buffer=b;const r=cl(rate,.3,3);s.playbackRate.setValueAtTime(cl(r*(1+bend),.3,3.4),t);s.playbackRate.exponentialRampToValueAtTime(r,t+dur*.4);g.gain.setValueAtTime(gain,t);g.gain.setValueAtTime(gain,t+dur*.4);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(g).connect(dst);s.start(t);s.stop(t+dur+.02);return g};
  const bend=m.bend*(.35+.65*hit),T=strand('tap'+take,mix(.82,1.3,g2)*Math.sqrt(m.p),v*m.t*(.3+.16*hit)*(1+.6*gl),0,lp,.09,0),B=strand('body'+take,base,v*m.b*.8*(1-.45*gl),0,lp,len,bend);
  strand('thud'+Math.max(0,take-1),Math.sqrt(base)*mix(.92,1.06,g1),v*m.d*(.34+.5*hit*hit)*(1-.35*gl),0,lp,len*1.1,bend*.6);
  /* the material rings along with the strike */
  const thin=Music.strained;if(!thin)for(const[f,a]of m.res){const r=ac.createBiquadFilter(),g=ac.createGain();r.type='bandpass';r.frequency.value=cl(f*semi*(1+(g2-.5)*.03),60,9000);r.Q.value=m.q;g.gain.value=a*(.6+m.q*.085)*(.4+.6*hit);if(T)T.connect(r);if(B)B.connect(r);r.connect(g).connect(lp)}
  /* the far wall answers */
  if(!thin&&o.room>70&&hit>.2){const at=cl(o.room/3600,.028,.17);strand('body'+Math.min(3,take+1),base*.97,v*.2*m.b*(1-o.room/900),at,lp,len*.7,0)}
  /* a broken place says it twice, or three times */
  if(!thin&&o.bug>.3)for(let i=1;i<2+(n%3===0);i++)strand('body'+take,base*(i%2?1.5:.75),v*.3*o.bug,.034*i+.012*g1,lp,.045,0);
  ends.push(now+len+.1);return true}
return{init,play,room:c=>ROOM[c]||'rock',MAT,get ready(){return!!buf.body0},get run(){return run}}})();
