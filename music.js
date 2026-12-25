/* Background music, the mix between music and effects, and the numbers the visuals dance to.
   Beat follower adapted from AudioReactive in Yahahahau/Cash-Factory- (src/audio-reactive.js). */
const Music=(()=>{
/* bpm, off (first beat, seconds) and w (weight of each beat in a bar) were measured from the files */
const TR=window.SONGS,Q=[...TR,...(window.EXTRA||[])]; // the extra ones are only played where they belong: enter() and leave()
const FOCUS={even:{m:1,s:1,duck:1,eq:-3},music:{m:1.2,s:.6,duck:.3,eq:0},fx:{m:.6,s:1.2,duck:1.5,eq:-5}}; // who gives way to whom
const HIT={win:.6,boom:.6,splat:.5,bass:.45,whistle:.45,fall:.4,dash:.25,spring:.14,ping:.09};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),k=(dt,tau)=>1-Math.exp(-dt/tau);
/* a song that was edited can shift its beat on the way: cue = [[from second, off], ...] */
const offAt=(q,t)=>{let o=q.off;for(const c of q.cue||[])if(t>=c[0])o=c[1];return o};
const blobs={},EMPTY='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
let back=null,held=false,restTo=0,heldT;
let S=null,ac=null,el=null,an=null,db=null,bus={},cur=-1,on=false,duckV=0,muffled=false,fade=1,hushed=false,hushK=1,next=-1,wantPlay=false,first=0,shown=()=>{};
const W={t:0,at:-1,still:0,quiet:0,load:0,n:0};
const N=28,bars=new Float32Array(N),slow=new Float32Array(N),hi=new Float32Array(N).fill(-60);
let beatN=-1,loud=0;
const R={lo:-120,hi:-120,slow:-120,warm:0,init:true,env:0,trans:0};
const load=i=>blobs[i]||(blobs[i]=fetch(Q[i].src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b)).catch(()=>Q[i].src));
function graph(){
  const G=v=>{const g=ac.createGain();g.gain.value=v;return g},Q=(t,f,q,g)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;if(g!=null)b.gain.value=g;return b};
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=10;lim.attack.value=.003;lim.release.value=.16;
  bus={sfx:G(1),mus:G(0),duck:G(1),eq:Q('peaking',1300,.7,-3),low:Q('lowpass',20000,.6),out:G(1)};
  bus.mus.connect(bus.eq).connect(bus.low).connect(bus.duck).connect(bus.out);bus.sfx.connect(bus.out);
  /* the last thing before the limiter: where the sound itself can break (shatter.js) */if(typeof Shatter!=="undefined")Shatter.boot(ac,n=>{for(const q of[bus.duck,bus.sfx])q.disconnect();if(n){bus.duck.connect(n,0,0);bus.sfx.connect(n,0,1);n.connect(bus.out)}else{bus.duck.connect(bus.out);bus.sfx.connect(bus.out)}});bus.out.connect(lim).connect(ac.destination);
  el=new Audio();el.preload='auto';el.setAttribute('playsinline','');el.src=EMPTY;
  an=ac.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=.55;db=new Float32Array(an.frequencyBinCount);
  try{ac.createMediaElementSource(el).connect(an);an.connect(bug.build(ac));bug.out.connect(bus.mus)}catch{}
  el.addEventListener('ended',()=>{if(cur<0||!wantPlay)return;over()});
}
const over=()=>S.track==='all'&&cur<TR.length?go((cur+1)%TR.length):go(cur);
async function go(i,from){ // change song: short fade, then swap
  next=i;const u=await load(i);if(next!==i)return;if(cur>=0&&!el.paused&&cur!==i){fade=0;await new Promise(r=>setTimeout(r,260));if(next!==i)return}
  const fresh=cur!==i;cur=i;next=-1;el.src=u;if(from>0)el.addEventListener('loadedmetadata',()=>{try{if(from<el.duration-2)el.currentTime=from}catch{}},{once:true});R.warm=3;R.init=true;fade=1;if(wantPlay)el.play().catch(()=>{});if(fresh&&!(from>=0))shown(Q[i]);if(i<TR.length)load((i+1)%TR.length);
}
/* the song breaking down: a short delay line that can be frozen (a skipping disc), a gate (drop-outs), playback speed (a bent tape), a rough shaper (grit) */
const bug=(()=>{let ac,dry,din,dl,fb,wet,cr,rough,wowD,wowG,mash,ring,warpG,carrier,until=0,on=false,sagT;const set=(p,v,t)=>{p.cancelScheduledValues(t);p.setTargetAtTime(v,t,.002)};
  return{out:null,build(a){ac=a;const G=v=>{const g=a.createGain();g.gain.value=v;return g},inp=G(1);bug.out=G(1);dry=G(1);din=G(1);dl=a.createDelay(.5);fb=G(0);wet=G(0);cr=a.createWaveShaper();rough=G(0);const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const v=i/(n-1)*2-1;c[i]=Math.round(Math.tanh(v*3.4)*5)/5*.42}cr.curve=c;
    /* a worn tape: the whole song runs through a delay whose length sways, slowly and then with a flutter */
    const raw=G(1);wowD=a.createDelay(.2);wowD.delayTime.value=0;wowG=G(0);for(const[f,v]of[[.43,1],[1.15,.42],[5.7,.035]]){const o=a.createOscillator(),q=G(v);o.frequency.value=f;o.connect(q).connect(wowG);o.start()}wowG.connect(wowD.delayTime);raw.connect(wowD).connect(inp);
    inp.connect(dry).connect(bug.out);inp.connect(din).connect(dl);dl.connect(fb).connect(dl);dl.connect(wet).connect(bug.out);inp.connect(cr).connect(rough).connect(bug.out);
    /* heavy damage laid over the song, never in place of it: a bit-crusher, a metal ring and a fast pitch shake */
    const hard=a.createWaveShaper(),h=new Float32Array(n);for(let i=0;i<n;i++){const v=i/(n-1)*2-1;h[i]=Math.round(Math.max(-1,Math.min(1,v*7))*3)/3*.34}hard.curve=h;mash=G(0);inp.connect(hard).connect(mash).connect(bug.out);
    const rm=G(0);ring=G(0);carrier=a.createOscillator();carrier.type='square';carrier.frequency.value=55;carrier.connect(rm.gain);carrier.start();inp.connect(rm).connect(ring).connect(bug.out);
    const lfo=a.createOscillator();warpG=G(0);lfo.type='triangle';lfo.frequency.value=13;lfo.connect(warpG).connect(wowD.delayTime);lfo.start();return raw},
  smash(len){if(!ac)return;if(Shatter.ready){Shatter.hit(['crush','ring','comb','xor','bytes','wrap','stuck'][Math.random()*7|0],{len,q:.7});return}on=true;const t=ac.currentTime+.005,e=t+len,q=Math.random();carrier.frequency.setValueAtTime(28+Math.random()*150,t);if(q>.5)carrier.frequency.setValueAtTime(28+Math.random()*320,t+len*.5);
    for(const[g,v]of[[mash,1],[ring,q<.7?.85:0],[warpG,q>.35?.0042:0],[dry,.6]]){const p=g.gain;p.cancelScheduledValues(t);p.setTargetAtTime(v,t,.003);p.setTargetAtTime(g===dry?1:0,e,.012)}},
  stutter(len,n){if(!ac||ac.currentTime<until)return;if(Shatter.ready){until=ac.currentTime+len*n+.05;Shatter.hit(Math.random()<.7?'loop':'skip',{len:len*(n+1),l:len});return}on=true;const t=ac.currentTime+.01,e=t+len*(n+1);until=e+.05;dl.delayTime.setValueAtTime(len,t);for(const[g,a,b]of[[din,0,1],[fb,1,0],[dry,.35,1],[wet,1.15,0]]){g.gain.setTargetAtTime(a,t+len*.98,.002);g.gain.setTargetAtTime(b,e,.002)}},
  drop(len){if(!ac||ac.currentTime<until)return;if(Shatter.ready){Shatter.hit('plc',{len:len+.08,q:1});return}on=true;const t=ac.currentTime+.01;until=t+len+.03;dry.gain.setTargetAtTime(0,t,.002);dry.gain.setTargetAtTime(1,t+len,.002)},
  bend(r,len){if(Shatter.ready){if(r<1){Shatter.motor(r);clearTimeout(bug.tm);bug.tm=setTimeout(()=>Shatter.motor(1),len*1000)}else Shatter.hit('rate',{len,q:.6});return}if(!el)return;on=true;el.preservesPitch=el.mozPreservesPitch=el.webkitPreservesPitch=false;el.playbackRate=r;clearTimeout(bug.tm);bug.tm=setTimeout(()=>{el.playbackRate=1},len*1000)},
  grit(v){if(ac&&Math.abs(v-(bug.g||0))>.02){on=true;bug.g=v;rough.gain.setTargetAtTime(v,ac.currentTime,.08)}},
  wow(d){if(!ac||Math.abs(d-(bug.w||0))<.0008)return;on=true;bug.w=d;const t=ac.currentTime;wowD.delayTime.setTargetAtTime(d*1.5,t,.25);wowG.gain.setTargetAtTime(d,t,.25)}, // d in seconds: .02 is about a semitone and a half
  /* the motor, held at one speed (1 = right) */
  rate(r){if(Shatter.motor(r))return;if(!el||Math.abs(r-(bug.rt||1))<.006)return;on=true;bug.rt=r;clearTimeout(bug.tm);clearInterval(sagT);el.preservesPitch=el.mozPreservesPitch=el.webkitPreservesPitch=false;el.playbackRate=r},
  /* the motor gives up and slowly finds its speed again */
  sag(low,len){if(!el)return;on=true;clearInterval(sagT);clearTimeout(bug.tm);if(Shatter.ready){const t0=performance.now();sagT=setInterval(()=>{const u=(performance.now()-t0)/len/1000;if(u>=1){clearInterval(sagT);Shatter.motor(1);return}Shatter.motor(1-(1-low)*Math.sin(Math.PI*Math.min(1,u))**.7)},60);return}el.preservesPitch=el.mozPreservesPitch=el.webkitPreservesPitch=false;const t0=performance.now();sagT=setInterval(()=>{const u=(performance.now()-t0)/len/1000;if(u>=1){clearInterval(sagT);el.playbackRate=1;return}el.playbackRate=1-(1-low)*Math.sin(Math.PI*Math.min(1,u))**.7},60)},
  /* the chip hangs: the last few hundredths of a second, over and over, for as long as the picture stands still. cuts = [length, from second] */
  jam(dur,cuts=[[.09,0]]){if(!ac)return;on=true;const t=ac.currentTime+.004,e=t+dur;until=e+.05;for(const g of[din,fb,dry,wet])g.gain.cancelScheduledValues(t);dl.delayTime.cancelScheduledValues(t);for(const[l,s]of cuts)dl.delayTime.setValueAtTime(l,t+s);for(const[g,a,b]of[[din,0,1],[fb,1,0],[dry,.3,1],[wet,1.25,0]]){g.gain.setTargetAtTime(a,t,.0015);g.gain.setTargetAtTime(b,e,.002)}},
  reset(){clearInterval(sagT);bug.rt=1;Shatter.reset();if(!ac||!on)return;on=false;until=0;bug.g=0;clearTimeout(bug.tm);el.playbackRate=1;const t=ac.currentTime;set(dry.gain,1,t);set(din.gain,1,t);set(fb.gain,0,t);set(wet.gain,0,t);set(rough.gain,0,t);bug.w=0;set(wowG.gain,0,t);set(mash.gain,0,t);set(ring.gain,0,t);set(warpG.gain,0,t);set(wowD.delayTime,0,t)}}})();
const api={dbg(){return{el,t:el&&el.currentTime,dur:el&&el.duration,rate:el&&el.playbackRate,paused:el&&el.paused,ended:el&&el.ended,mus:bus.mus&&bus.mus.gain.value,duck:bus.duck.gain.value,low:bus.low.frequency.value,hushK,fade,cur,next}},bug,TR,N,bars,slow,env:0,hit:0,get now(){return cur>=0?Q[cur]:null},get healed(){return W.n},get playing(){return!!el&&!el.paused&&cur>=0},get sfx(){return bus.sfx},get mix(){return bus.out},
  setup(settings,onShow){S=settings;shown=onShow;if(S.track!=='all'&&!TR.some(t=>t.id===S.track))S.track='all';first=Math.floor(Math.random()*TR.length);load(S.track==='all'?first:Math.max(0,TR.findIndex(t=>t.id===S.track)))},
  /* call inside a tap: browsers only allow sound after one */
  start(ctx){if(!ac){ac=ctx;graph()}wantPlay=!document.hidden;if(cur<0&&next<0){el.play().catch(()=>{});go(S.track==='all'?first:Math.max(0,TR.findIndex(t=>t.id===S.track)))}else if(el.paused&&cur>=0&&wantPlay&&S.mus>0)el.play().catch(()=>{})},
  prime(ctx){if(!ac){ac=ctx;graph();el.play().catch(()=>{})}}, // unlock the player inside the tap, stay silent until the opening is over
  pick(id){S.track=id;if(!ac)return;const i=TR.findIndex(t=>t.id===id);if(back){if(i>=0)back={i,t:0};return}if(i>=0&&i!==cur)go(i)},
  /* a place with a song of its own: the other one steps aside where it is, and carries on from there afterwards */
  ready(id){const i=Q.findIndex(t=>t.id===id);if(i>=0)load(i)},
  enter(id,wait=0){const i=Q.findIndex(t=>t.id===id);if(i<0||!ac||!S)return false;if(!back)back={i:cur>=0&&cur<TR.length?cur:first,t:cur>=0&&cur<TR.length?el.currentTime:0};held=wait>0;load(i);clearTimeout(heldT);heldT=setTimeout(()=>{held=false;go(i)},wait*1000);return true},
  leave(){clearTimeout(heldT);held=false;restTo=0;if(!back)return;const b=back;back=null;if(cur!==b.i||next>=0)go(b.i,b.t)},
  rest(s){if(ac)restTo=ac.currentTime+s},
  skip(){if(ac&&!back)go((Math.max(0,cur)+1)%TR.length)},
  duck(name,vol){if(S)duckV=Math.max(duckV,(HIT[name]||0)*cl(vol,0,1.2)*FOCUS[S.focus].duck)},
  muffle(v){muffled=v},
  hush(v){hushed=v}, // step aside completely while a film plays its own score
  visible(v){wantPlay=v;if(!el||cur<0)return;v?el.play().catch(()=>{}):el.pause()},
  /* somebody has to notice when the song is gone. Twice a second: is it meant to play, is it playing, does it move on, does anything come out? If not, the player is started again where it was */
  watch(dt){if(!el||cur<0||!S)return;W.t+=dt;if(W.t<.5)return;const d=W.t;W.t=0;if(!wantPlay||document.hidden||S.mute||!(S.mus>0)){W.still=W.quiet=0;return}
    if(ac.state!=='running'){ac.resume().catch(()=>{});return}
    if(next>=0){W.load+=d;if(W.load>9){W.load=0;const i=next;delete blobs[i];next=-1;go(i)}return}W.load=0;if(fade<1)fade=1;
    if(el.ended){W.still=0;over();return}
    if(el.paused){el.play().catch(()=>{});W.still+=d}else if(Math.abs(el.currentTime-W.at)<.02)W.still+=d;else W.still=0;W.at=el.currentTime;
    let hi=-200;if(!el.paused){an.getFloatFrequencyData(db);for(let i=1;i<db.length;i+=3)if(db[i]>hi)hi=db[i]}W.quiet=el.paused||hi>-95||el.duration-el.currentTime<4?0:W.quiet+d;
    if(W.still>=1.5||W.quiet>=3){W.still=W.quiet=0;W.n++;const t=el.currentTime,u=W.n%2?el.src:Q[cur].src;bug.reset();el.pause();el.playbackRate=1;el.src=u;el.addEventListener('loadedmetadata',()=>{try{if(t>1&&t<el.duration-5)el.currentTime=t}catch{}},{once:true});el.load();el.play().catch(()=>{})}},
  frame(dt){api.watch(dt);
    if(ac&&S){const t=ac.currentTime,f=FOCUS[S.focus],set=(p,v,c)=>p.setTargetAtTime(v,t,c);duckV*=Math.exp(-dt/.3);hushK+=((hushed||held||t<restTo?0:1)-hushK)*(1-Math.exp(-dt/(hushed?.12:.5)));
      set(bus.duck.gain,1-Math.min(.75,duckV),duckV>.05?.012:.09);set(bus.mus.gain,S.mute?0:S.mus*S.mus*1.15*f.m*fade*hushK,.07);set(bus.sfx.gain,S.mute?0:f.s,.05);set(bus.eq.gain,f.eq,.1);set(bus.low.frequency,muffled?620:20000,muffled?.09:.16)}
    const live=api.playing&&S.mus>0&&!S.mute;let hit=0,drive=0;
    if(live){an.getFloatFrequencyData(db);const hz=ac.sampleRate/an.fftSize;
      // bars: log-spaced bands, each one measured against its own recent peak so the treble moves as much as the bass
      for(let b=0;b<N;b++){const f0=42*Math.pow(230,b/N),f1=42*Math.pow(230,(b+1)/N),i0=Math.max(1,Math.floor(f0/hz)),i1=Math.max(i0+1,Math.ceil(f1/hz));let x=-120;for(let i=i0;i<i1;i++)if(db[i]>x)x=db[i];
        hi[b]+=(x-hi[b])*k(dt,x>hi[b]?.05:6);const v=Math.pow(cl((x-hi[b]+27)/27,0,1),1.7);bars[b]+=(v-bars[b])*k(dt,v>bars[b]?.022:.13);slow[b]=Math.max(bars[b],slow[b]-dt*.55*(1.1-slow[b]*.5))}
      // punch: 40-220 Hz energy against its own rolling range, plus how suddenly it rose
      let sw=0,sp=0;const a=Math.max(1,Math.round(40/hz)),z=Math.round(220/hz);for(let i=a;i<=z;i++){const w=.5-.5*Math.cos(2*Math.PI*(i-a+.5)/(z-a+1)),q=Math.pow(10,Math.max(-120,db[i])/20);sp+=w*q*q;sw+=w}const x=20*Math.log10(Math.sqrt(sp/sw)+1e-6);
      if(R.init){R.hi=R.lo=R.slow=x;R.init=false}const w=R.warm>0;R.warm=Math.max(0,R.warm-dt);R.hi+=(x-R.hi)*k(dt,x>R.hi?.04:w?1.2:7);R.lo+=(x-R.lo)*k(dt,x<R.lo?.04:w?1.8:9);
      const range=Math.max(R.hi-R.lo,9),norm=cl((x-R.lo)/range,0,1);R.slow+=(x-R.slow)*k(dt,.16);R.trans=R.hi<-95?0:cl((x-R.slow)/(range*.26),0,1);drive=cl(.4*Math.pow(norm,1.5)+.85*R.trans,0,1);loud+=(norm-loud)*k(dt,norm>loud?.05:1.2);
      const q=Q[cur],n=Math.floor((el.currentTime-offAt(q,el.currentTime)+.012)*q.bpm/60);if(n!==beatN){if(n===beatN+1&&n>=0)hit=q.w[n%4]*(.35+.65*loud);beatN=n}
    }else for(let b=0;b<N;b++){bars[b]*=1-k(dt,.18);slow[b]*=1-k(dt,.3)}
    R.env+=(drive-R.env)*k(dt,drive>R.env?.025:.17);if(R.env<.0005)R.env=0;api.env=R.env;api.hit=hit;
  }};
return api;
})();
