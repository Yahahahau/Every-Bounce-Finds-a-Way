/* Soft bounce voices. Each hit picks a sample (never the same twice in a row) and bends it like a slack tape:
   droop, rise, wobble, yawn or double. Big balls are lower, hard hits are longer and brighter. Everything goes through a
   closing low-pass with a soft start, and the bends stay small, so it sounds plump and never eerie. */
const Squish=(()=>{
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),R=(a,b)=>a+Math.random()*(b-a);
let names=[],bag=[],last='',ends=[],heat=0,heatT=0;
const BEND={ // playback speed over the life of the sound, u = 0..1
  droop:()=>{const d=R(.18,.34);return u=>1+d*.45-d*Math.pow(u,.7)},
  rise:()=>{const d=R(.14,.3);return u=>1-d*.5+d*u*u},
  wobble:()=>{const f=R(2.2,3.8),d=R(.06,.13),p=R(0,6.28);return u=>1+d*Math.sin(p+u*f*6.283)*(1-u*.6)},
  yawn:()=>{const d=R(.16,.28);return u=>.86+d*Math.sin(Math.PI*Math.min(1,u*1.05))},
  double:()=>{const d=R(.14,.24);return u=>1+(u<.42?-d*u/.42:d*.9-d*1.3*(u-.42)/.58)}};
const KIND=['droop','droop','rise','wobble','wobble','yawn','double'];
function pick(){if(!bag.length){bag=[...names].sort(()=>Math.random()-.5);if(bag[bag.length-1]===last&&bag.length>1)bag.unshift(bag.pop())}return last=bag.pop()}
return{
  use(list){names=list;bag=[]},
  /* o: hit 0..1, size ball radius, x -1..1 across the screen, vol, when (seconds from now) */
  play(ctx,out,buf,o){
    if(!names.length)return;const now=ctx.currentTime+(o.when||0);ends=ends.filter(t=>t>now);heat=Math.max(0,heat-(now-heatT)*9);heatT=now;if(ends.length>=9||heat>7)return;heat++;
    const b=buf[pick()];if(!b)return;const hit=cl(o.hit,0,1),kind=KIND[Math.random()*KIND.length|0],bend=BEND[kind](),base=cl(Math.pow(18/(o.size||17),.34)*R(.84,1.2)*(1.06-.12*hit),.6,1.65);
    const dur=cl(b.duration/base*(kind==='yawn'?1.25:1),.09,.62),N=24,curve=new Float32Array(N);for(let i=0;i<N;i++)curve[i]=cl(base*bend(i/(N-1)),.5,1.85);
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;
    try{s.playbackRate.setValueCurveAtTime(curve,now,dur)}catch{s.playbackRate.value=base}
    f.type='lowpass';f.Q.value=R(.4,1.3);const top=(700+1900*hit)*R(.85,1.2);f.frequency.setValueAtTime(top,now);f.frequency.exponentialRampToValueAtTime(Math.max(260,top*.42),now+dur);
    const v=(o.vol??1)*(.34+.66*hit)*Math.pow(.86,Math.max(0,heat-1));g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(v,now+.005+.006*(1-hit));g.gain.setValueAtTime(v,now+dur*.55);g.gain.linearRampToValueAtTime(0,now+dur);
    let n=s.connect(f).connect(g);if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=cl((o.x||0)*.55,-.55,.55);n=n.connect(p)}n.connect(out);s.start(now);s.stop(now+dur+.02);ends.push(now+dur);return kind;
  }};
})();
