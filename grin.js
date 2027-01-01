/* The third part: the town of smiley (its model is smiley.js, its words says.js, its films reel.js).
   ONE IDEA RUNS THROUGH ALL OF IT: a smile seen from behind is a sad mouth. smiley hangs behind the maze and turns. While it looks at you the world shows its front and yellow walls are hard;
   while it looks away everything is seen from behind and purple walls are hard. A wall that is not hard just now is only a drawing on the floor.
   What moves is a function of the maze's clock, as everywhere else (world.js), so the pilot can see it coming. What has a memory (a mask, a face, the boss) lives in here:
     PIECES   what the architect (plan.js) can put down here      level(i)  one of the twelve levels      begin step touch hit dread risk   the rules      rear under front over cam   the pictures
   two   wall of one side only          cam   counts 3 2 1: be still when it flashes, or a mask comes      mk   a mask that floats about: it turns your aim round, three knocks and it is off
   horn  laughs in rings that push      bite  two rows of teeth        flat  scenery: a wall without thickness is no wall       pface  a face that was taken        maw   smiley, rolling after you */
const Grin=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,PI=Math.PI,T2=PI*2,F=Deep.F,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sg=(t,a,b)=>cl((t-a)/(b-a)),io=u=>u<.5?4*u*u*u:1-(2-2*u)**3/2,out=u=>1-(1-u)**3,back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2,mod=(a,n)=>((a%n)+n)%n,h1=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)},hyp=Math.hypot;
const YEL='#fbd820',PUR='#8f7cc4',INK='#2b1d00',TOOTH='#fffdf3',GUM='#a3304f',Q=Smiley.Q;
let env=null,L=null,o=null,now=0,live=false,auto=false,ghost=false,mask=0,maskT=0,cool=0,fly=null,got={},cards=[],fl=[],told=new Set(),lastSide=0,fd=0,gp=0,shot=0,hide=0,B=null,tw=null,dt_=0,pop=[];
const quiet=()=>!env||!live||env.quiet();

/* ---------- which side ---------- */
/* f, b: how long each side lasts; tr: the turn itself. The walls change over exactly half way through it; how it looks on the way is Smiley.swing */
function turnAt(M,t){const c=M.turn;if(M.boss&&M.boss.on)return M.boss.cur;if(!c)return{yaw:0,side:M.side||0,since:99,next:99};const P=c.f+c.b,u=mod(t+(c.o||0),P),h=c.tr/2,side=u<c.f?0:1;
  return{side,since:t+(c.o||0)<c.f?99:side?u-c.f:u,next:side?P-u:c.f-u,yaw:(()=>{const w=c.tr,a=(u-c.f+h)/w,z=(u-P+h)/w,y=t+(c.o||0)>c.f?(u+h)/w:9;return a>-.4&&a<2?PI*Smiley.swing(a):z>-.4?PI+PI*Smiley.swing(z):y<2?PI*Smiley.swing(y)-PI:side?PI:0})()}}
/* how far a wall of side w is up: it needs a moment, so whoever stands in it is pushed out and not cut in two */
const RISE=.15,upOf=(c,w)=>c.none?0:c.side===w?Math.min(1,.12+c.since/RISE):0;
let ct=NaN,cM=null,cc=null;const cur=(M,t)=>t===ct&&cM===M?cc:(ct=t,cM=M,cc=turnAt(M,t));

/* ---------- things with a skin ---------- */
const box=(x,y,cx,cy,hw,hh)=>{const dx=x-cx,dy=y-cy,ax=Math.abs(dx)-hw,ay=Math.abs(dy)-hh;if(ax>0&&ay>0){const d=hyp(ax,ay);return{d,nx:ax/d*Math.sign(dx),ny:ay/d*Math.sign(dy)}}return ax>ay?{d:ax,nx:Math.sign(dx)||1,ny:0}:{d:ay,nx:0,ny:Math.sign(dy)||1}};
function touch(M,x,y,best){let c=null;const S=cur(M,env.time());for(const w of M.veils){if(w.gone||Math.abs(x-w.x)>w.hw+best||Math.abs(y-w.y)>w.hh+best)continue;const q=box(x,y,w.x,w.y,w.hw,w.hh);if(q.d<best){best=q.d;c=q;c.o=w}}
  if(!ghost)for(const w of M.two){if(w.gone>0||Math.abs(x-w.x)>w.hw+best||Math.abs(y-w.y)>w.hh+best)continue;const k=upOf(S,w.side);if(!k)continue;const q=box(x,y,w.x,w.y,w.hw<=w.hh?w.hw*k:w.hw,w.hw<=w.hh?w.hh:w.hh*k);if(q.d<best){best=q.d;c=q;c.o=w}}
  const b=M.boss;if(b&&b.on&&!b.soft){const dx=x-b.x,dy=y-b.y,q=hyp(dx,dy)||1;if(q-b.R<best)c={d:q-b.R,nx:dx/q,ny:dy/q,o:b}}return c}
/* for the pilot: will it be hard there, then? */
function risk(M,x,y,t){for(const w of M.two){if(Math.abs(x-w.x)>w.hw+BR+3||Math.abs(y-w.y)>w.hh+BR+3)continue;for(const a of[-.05,.1])if(turnAt(M,t+a).side===w.side)return true}return false}
/* a place where one wall or the other is always hard */const never=(M,x,y)=>{let m=0;for(const w of M.veils)if(!w.gone&&(w.side<0)&&Math.abs(x-w.x)<w.hw+BR+5&&Math.abs(y-w.y)<w.hh+BR+5)return true;for(const w of M.two)if(Math.abs(x-w.x)<w.hw+BR+4&&Math.abs(y-w.y)<w.hh+BR+4)m|=1<<w.side;return m===3};
const biteAt=(e,t)=>{const q=frac(t/e.per+e.ph);return q<.5?.16:q<.61?.2+.03*Math.sin(q*400):q<.65?mix(.2,1,(q-.61)/.04):q<.74?1:mix(1,.16,smooth((q-.74)/.2))};
function dread(e,x,y,t){if(e.k==='bite'){const a=Math.abs((x-e.x)*e.dx+(y-e.y)*e.dy),c=Math.abs((x-e.x)*e.nx+(y-e.y)*e.ny),g=e.half*(1-biteAt(e,t));if(c>e.half+30)return 1e9;return hyp(Math.max(0,a-e.len+4),Math.max(0,g-c+4))}
  if(e.k==='maw'){const p=e.go?along(e,e.s+e.v*Math.max(0,t-env.time())):[e.x,e.y];return Math.max(0,hyp(x-p[0],y-p[1])-e.r+6)}
  return e.bite>0?Math.max(0,hyp(x-e.x,y-e.y)-e.bite):1e9}

/* ---------- the pieces of the town, for the architect (plan.js): c.a..c.b is the floor of the piece, c.m its middle, c.H half its width; all in tiles ---------- */
const wall=(c,u,v,lu,lv,side)=>c.block('two',u,v,lu,lv,{side}),full=c=>c.H*2,rnd2=c=>c.r()<.5?1:0;
const lens=(c,u,l,o)=>{const p=c.pos(u,0),q=c.r()<.5?1:-1;return c.add('cam',u,q*(c.H+.22),{zx:p.x,zy:p.y,zw:c.s.dx?l*T/2:(c.H-.3)*T,zh:c.s.dx?(c.H-.3)*T:l*T/2,per:5.6,ph:c.r(),...o})};
const wish=(c,tag,o)=>c.door(c.b-.5,{tag,...o}),after=(c,d)=>c.leg(c.b+.7,0,{pass:d});
const PIECES={
  /* yellow only, one at a time: how it works */
  gate:{n:()=>3,make(c){wall(c,c.m,0,1,full(c),c.k===2?1:0)}},
  /* one after the other, always the other colour next */
  gates:{n:c=>(c.k=c.k||(c.d>.5?3:2))*3,make(c){const q=rnd2(c);for(let i=0;i<c.k;i++)wall(c,c.a+1.5+i*3,0,1,full(c),(i+q)%2)}},
  /* a thick one: through it in one go */
  slab:{n:()=>5,make(c){wall(c,c.m,0,3,full(c),rnd2(c))}},
  /* half of the way yellow, half of it purple, and the halves change places */
  weave:{h:[2],n:c=>(c.k=c.k||(c.d>.45?3:2))*3,make(c){const q=rnd2(c);for(let i=0;i<c.k;i++){const u=c.a+1.5+i*3,z=(i+q)%2;wall(c,u,-c.H/2,1,c.H,z);wall(c,u,c.H/2,1,c.H,1-z);c.via(u,(z?-1:1)*c.H/2)}}},
  /* wait for the wall, or go round it past the spikes */
  lane:{h:[2],n:()=>5,make(c){const q=c.r()<.5?1:-1;wall(c,c.m,q,1,3,rnd2(c));c.spikes(c.m,-q,2,34);c.via(c.m,-q*1.05)}},
  /* an island with a yellow way round it and a purple one */
  fork:{h:[2],n:()=>9,make(c){for(let u=c.a+1.5;u<c.b-1;u++)c.rock(u,0);const q=rnd2(c);wall(c,c.a+2.5,-1.5,1,2,q);wall(c,c.a+2.5,1.5,1,2,1-q);wall(c,c.b-2.5,-1.5,1,2,1-q);wall(c,c.b-2.5,1.5,1,2,q);const v=c.r()<.5?1.5:-1.5;c.via(c.a+1,v);c.via(c.b-1,v)}},
  /* walls of rock from either side, and the gap in each is yellow or purple: over, and back again */
  baffle:{h:[2],n:c=>(c.k=c.k||(c.d>.5?3:2))*3+1,make(c){const f=c.r()<.5?1:-1,z=rnd2(c);for(let i=0;i<c.k;i++){const u=c.a+2+i*3,q=i%2?-f:f;for(let v=0;v<3;v++)c.rock(u,q*(v-2));wall(c,u,q*1.5,.8,2,(i+z)%2);c.via(u,q*1.5)}}},
  /* gatehouses across the whole square: two gates at the sides, one in the middle, two at the sides */
  arch:{h:[3],n:c=>(c.k=c.k||(c.d>.45?3:2))*3+1,make(c){const z=rnd2(c),f=c.r()<.5?1:-1;for(let i=0;i<c.k;i++){const u=c.a+2+i*3;if(i%2){for(const v of[-3,-2,2,3])c.rock(u,v);wall(c,u,0,.9,3,z);c.via(u,0)}else{for(const v of[-1,0,1])c.rock(u,v);wall(c,u,-2.5,.9,2,z);wall(c,u,2.5,.9,2,1-z);c.via(u,2.5*(i%4?-f:f))}}}},
  /* walls of rock like the teeth of a comb down the middle, a lane on either side: change over when the lane shuts */
  cross:{h:[3],n:()=>10,make(c){for(const u of[c.a+1.5,c.a+2.5,c.a+7.5,c.a+8.5])for(const v of[-1,0,1])c.rock(u,v);const z=rnd2(c),f=c.r()<.5?1:-1;for(const v of[-2.5,2.5]){const s=v>0?z:1-z;wall(c,c.a+2,v,1,2,s);wall(c,c.a+8,v,1,2,1-s)}c.add('mine',c.m,0,{r:T*.4,bob:T*1.5,ph:c.r()});c.via(c.a+2,2.5*f);c.via(c.a+3.8,2.2*f);c.via(c.a+6.2,-2.2*f);c.via(c.a+8,-2.5*f)}},
  cam:{n:()=>5,make(c){lens(c,c.m,4.4)}},
  /* a wall comes up in the middle of the picture: stand to one side of it */
  camgate:{h:[2],n:()=>7,make(c){lens(c,c.m,6.4,{lu:2});wall(c,c.m,0,1,full(c),rnd2(c))}},
  photo:{n:()=>7,make(c){const d=wish(c,'photo');lens(c,c.a+2.6,4.4,{door:d});c.leg(c.a+2.6,0,{ok:()=>d.want});after(c,d)}},
  masks:{n:c=>(c.k=c.k||(c.d>.4?3:2))*3,make(c){const p=c.per(3.6,2.7);for(let i=0;i<c.k;i++){const v=(c.H-.55)*T;c.add('mk',c.a+1.5+i*3,0,{ax:-c.s.dy*v,ay:c.s.dx*v,per:p,ph:i*.5})}}},
  /* they dance round a pillar */
  dance:{h:[3],n:()=>7,make(c){c.rock(c.m,0);for(let i=0;i<3;i++)c.add('mk',c.m,0,{ax:0,ay:0,orb:T*2.05,per:c.per(5.4,4.2),ph:i/3});c.via(c.m-1.8,1.8);c.via(c.m,2.9);c.via(c.m+1.8,1.8)}},
  smile:{n:()=>6,make(c){const d=wish(c,'smile');c.add('mk',c.a+1.5,0,{ax:-c.s.dy*T*.45,ay:c.s.dx*T*.45,per:3,ph:0,free:1});c.leg(c.a+1.5,0,{ok:()=>mask>0||d.want});c.leg(c.b-2,0,{ok:()=>d.want});after(c,d)}},
  bare:{n:()=>7,make(c){const d=wish(c,'bare'),v=(c.H-.55)*T;c.add('mk',c.a+1.5,0,{ax:-c.s.dy*v,ay:c.s.dx*v,per:3.2,ph:c.r()});c.leg(c.b-2,0,{ok:()=>{if(auto)unmask();return d.want}});after(c,d)}},
  horn:{n:()=>8,make(c){c.add('horn',c.m,0,{R:T*4.6,per:c.per(3.6,2.9),ph:c.r()});const q=c.r()<.5?1:-1;c.spikes(c.a+1.2,q,2,T*.55);c.spikes(c.b-1.2,-q,2,T*.55);c.via(c.m-1,c.H*.45);c.via(c.m+1,c.H*.45)}},
  laugh:{n:()=>9,make(c){const d=wish(c,'brick',{brick:120});c.add('horn',c.a+1,0,{R:T*7,per:3,ph:c.r(),big:1});c.leg(c.a+3.2,0,{ok:()=>{if(auto&&!d.want)smash(d);return d.want}});after(c,d)}},
  bites:{n:c=>(c.k=c.k||(c.d>.45?3:2))*3,make(c){const p=c.per(3.1,2.5);for(let i=0;i<c.k;i++)c.add('bite',c.a+1.5+i*3,0,{len:T*.95,half:c.H*T,per:p,ph:i*.34})}},
  /* a wall that is only painted */
  flat:{h:[1,2,3],n:()=>2,make(c){c.block('flat',c.m,0,1,full(c),{id:c.ri(0,999)})}},
  fear:{n:()=>9,make(c){const d=wish(c,'fear');c.add('pface',c.a+1,0,{m:'fear'});c.leg(c.a+1,0,{ok:()=>got.fear});c.spikes(c.a+4.6,c.r()<.5?1:-1,3);c.leg(c.a+4.6,0,{ok:()=>{if(auto&&got.fear&&!d.want)env.open(d);return d.want}});after(c,d)}},
  anger:{n:()=>9,make(c){const d=wish(c,'anger');c.add('pface',c.a+1,0,{m:'anger'});c.leg(c.a+1,0,{ok:()=>got.anger});c.leg(c.b-2.4,0,{ok:()=>{if(auto&&got.anger&&!d.want)env.open(d);return d.want}});after(c,d)}},
  both:{n:()=>9,make(c){const d=wish(c,'both');c.spikes(c.a+2.4,1,3);c.spikes(c.a+2.4,-1,3);c.leg(c.a+2.4,0,{ok:()=>{if(auto&&!d.want)env.open(d);return d.want}});after(c,d)}},
  /* the looking glass. Two rooms of the same size, one tile of glass between them; everything over there is where it is here, only the other way up. What can be seen over there alone is here as well */
  glass:{h:[2],axis:'x',cp:1,n:()=>12,deep:5,gap:1,w:9,make(c){const q=c.side,d=wish(c,'glass'),A=c.pos(c.a,-c.H),Z=c.pos(c.a+9,c.H),ax=c.pos(0,q*3).y,W=(k,u,v,o)=>c.add(k,u,v,{veil:1,...o}),V=(u,v0,v1,side=-1)=>c.block('veil',u,(v0+v1)/2,.55,v1-v0,{side,seen:0}),z=c.r()<.5?1:-1,H=c.H,span=(u,s)=>V(u,s>0?-.5:-H,s>0?H:.5);
    let p;if(c.k===1)p=[c.a+6.5,-q*1.2];
    else if(c.k===2){span(c.a+2.7,z);span(c.a+5.9,-z);p=[c.a+8,-z*1.3]}
    else{span(c.a+2.2,z);for(const v of[-1.45,1.45])W('mine',c.a+4.6,v,{r:T*.32,bob:T*.12,ph:v>0?.3:.7});span(c.a+7,-z);p=[c.a+8.3,-z*1.3]}
    const r=c.pos(...p),m={g:c.g,x0:Math.min(A.x,Z.x),x1:Math.max(A.x,Z.x),y0:Math.min(A.y,Z.y),y1:Math.max(A.y,Z.y),ax,k:c.k,p:[r.x,r.y],q:[r.x,2*ax-r.y],door:d,done:0};c.M.mirrors.push(m);c.leg(p[0],p[1],{ok:()=>d.want});after(c,d)}},
  /* ---- down the throat ---- */
  fang:{h:[3],n:()=>6,make(c){const q=c.r()<.5?1:-1;c.spikes(c.a+1.5,q,3,46+34*c.d,{white:1});c.spikes(c.b-1.5,-q,3,46+34*c.d,{white:1});c.via(c.a+1.5,-q*1.2);c.via(c.b-1.5,q*1.2)}},
  chomp:{h:[3],n:()=>3,make(c){c.add('bite',c.m,0,{len:T*.95,half:c.H*T,per:3,ph:c.r()})}},
  lick:{h:[3],n:()=>3,make(c){const q=c.r()<.5?1:-1,p=c.pos(c.m,q*c.H);c.add('lick',c.m,q*c.H,{side:Math.sign(c.pos(0,0).x-c.pos(0,q).x),R:T*4.6,per:3.6,ph:c.r()});c.via(c.m,-q*2)}},
  pit:{h:[3],n:()=>4,make(c){for(const[u,v]of[[c.a+.8,-1.75],[c.a+.8,1.75],[c.b-.8,0]])c.add('mine',u,v,{r:T*.34,bob:T*.2,ph:h1(u*3+v)});c.via(c.a+.8,0);c.via(c.b-.8,1.6)}}};
/* what the town adds to a square: a yellow way round and a purple one */
const court=c=>{const z=rnd2(c);wall(c,c.m,-2.5,.9,2,z);wall(c,c.m,2.5,.9,2,1-z)};
/* the room beside the way is shut by a wall of its own, once it is known how they work */
const lockNook=c=>c.d>.22&&c.block('two',c.m,c.side*(c.h+1),3,1,{side:rnd2(c)});

/* ================= the twelve ================= */
/* f/b: seconds of front and back */
const TURN=[{f:3.9,b:3.6,tr:.8},{f:3.3,b:3.3,tr:.7},{f:3.8,b:3,tr:.7},{f:3.2,b:3.2,tr:.7},{f:3,b:3,tr:.65},{f:3,b:3,tr:.65},{f:1.7,b:6.4,tr:1.1,o:1.7,watch:1},{f:3.4,b:3.4,tr:.7},{f:2.8,b:2.8,tr:.6},null,{f:2.8,b:2.8,tr:.6},null];
/* what happens, straight by straight. The first is always level, the second always upright, and so on: a looking glass wants a level one */
/* what stands along the streets of each: a quarter has two or three kinds of house, not all of them */
const MOOD=[{},{mood:['cottage','tall','cottage','dome']},{mood:['shop','cottage','shop','tall']},{mood:['dome','shop','cottage'],green:['pop','oak','bench']},{mood:['shop','dome','shop'],big:['shop','tower'],green:['cones','bench','pop']},{mood:['dome','cottage','dome'],green:['oak','bench','pop']},{mood:['tall','cottage','shop']},{mood:['cottage','dome','tall'],green:['cones','pop','cones']},{mood:['tall','tall','cottage'],green:['pop','oak','cones'],big:['tower','tower']},{},{mood:['tall','dome','cottage'],big:['tower','tower'],green:['cones','pop','oak']},{mood:['cottage','dome','shop','tall']}];
const SPEC=[
 {d:.14,way:'stairs',s:['gate','gate','comb','gates:2','slab','court','gates:2','lane','jaws /1','gates:2']},
 {d:.28,way:'snake',s:['gates:2','comb','weave:2','slab','jaws /1','arch:2','fork','pops','baffle','court','weave']},
 {d:.32,way:'hook',s:['gate','cam','jaws /1','photo','weave:2','saws:2','cam','court','photo','comb','cam gates:2']},
 {d:.38,way:'hook',s:['cam','weave','camgate','pops /1','photo','baffle','arch:3','camgate','door','lane cam','court']},
 {d:.42,way:'hook',lock:1,s:['masks:2','comb','smile','gates','laser /1','bare','dance','baffle','smile','jaws masks:2','bare','cross']},
 {d:.44,way:'snake',s:['horn','jaws /1','laugh','mines','baffle','horn','court','laugh','cross','horn','saws','laugh']},
 {d:.46,way:'stairs',s:['flat','saws:2','flat laser:2','jaws /1','flat press:1','door','flat orbit','mines','flat saws:2','flat pops:2','laser','flat court']},
 {d:.42,way:'stairs',every:2,s:['gate','comb','glass:1','weave','jaws /1','gates','glass:2','lane','cam','court','glass:3','pops','gates:2']},
 {d:.42,way:'hook',maw:1,every:3,s:['jaws','bites:2','gate','comb','bites /1','weave:2','court','bites:2','fork','comb','bites /1','arch:3','jaws','bites']},
 {d:.5,way:'stairs',axes:['y','x'],first:[0,1],down:1,rock:3,fall:640,every:2,gems:0,s:['fang chomp','','chomp nook lick','','pit fang','','lick nook pit','','chomp pit','','fang nook lick','','pit chomp']},
 {d:.52,way:'hook',s:['bites:2','weave','fear','horn','camgate','anger','cross','bites:2 gate','cam /1','arch:3','both','gates']},
 null];
let SEEDS=[5,4,3,9,6,8,6,6,7,1,6,1]; // every one finished by the pilot without a death
function level(i){const c=SPEC[i],M=c?Plan.grow({ch:8+(i/6|0),seed:SEEDS[i],set:PIECES,court,...c,lock:i>1&&i!==9&&!c.maw?lockNook:0}):square();
  M.tw=i+1;M.turn=TURN[i];M.side=i===9?1:0;const of=k=>M.ents.filter(e=>e.k===k);M.two=of('two');M.cams=of('cam');M.mks=of('mk');M.horns=of('horn');M.flats=of('flat');M.pf=of('pface');M.veils=of('veil');M.mirrors=M.mirrors||[];if(c&&c.fall){M.fall=c.fall;M.licks=of('lick')}
  if(c&&c.maw){const s=M.segs,a=s[0],P=[[a.x*T-a.dx*1500,a.y*T-a.dy*1500],...s.map(q=>[q.x*T,q.y*T]),[(s.at(-1).x+s.at(-1).dx*s.at(-1).L)*T,(s.at(-1).y+s.at(-1).dy*s.at(-1).L)*T]],D=[0];for(let j=1;j<P.length;j++)D.push(D[j-1]+hyp(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]));M.maw={k:'maw',P,D,s:500,v:0,go:0,r:86,x:P[0][0],y:P[0][1],q:Q.id,per:1,ph:0};M.ents.push(M.maw)}
  /* houses in rows, as it likes them */M.decor=M.fall?[]:Plan.street(M,{seed:i+1,...MOOD[i]});return M}
const along=(e,s)=>{const{P,D}=e;s=cl(s,0,D.at(-1));let j=1;while(j<P.length-1&&s>D[j])j++;const u=(s-D[j-1])/(D[j]-D[j-1]||1);return[mix(P[j-1][0],P[j][0],u),mix(P[j-1][1],P[j][1],u)]};
/* ---- dug by hand ---- */
function dug(rects,exit,gems,coins,make){const open=new Set();for(const[x0,y0,x1,y1]of rects)for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)open.add(key(x+2048,y+2048));const M={sp:{},open,isOpen:(x,y)=>open.has(key(x+2048,y+2048)),segs:[],ents:[],doors:[],route:[],cps:[],coins:[],water:false,chase:0,gems:gems.map(([x,y])=>({x:x*T,y:y*T,got:0})),exit:{x:exit[0]*T,y:exit[1]*T},start:{x:0,y:0}};
  const add=(k,x,y,p={})=>{const e={k,x:x*T,y:y*T,dx:1,dy:0,nx:0,ny:1,...p};M.ents.push(e);return e},go=(...W)=>{for(const w of W)M.route.push(Array.isArray(w)?{x:w[0]*T,y:w[1]*T}:w)},door=(x,y,hw,hh,p)=>{const d={x:x*T,y:y*T,dir:1,hw:hw*T,hh:hh*T,open:0,want:0,t:0,shake:0,...p};M.doors.push(d);return d};
  make({M,add,go,door,cp:(x,y)=>M.cps.push({x:x*T,y:y*T,on:0}),two:(x0,y0,x1,y1,side)=>add('two',(x0+x1)/2,(y0+y1)/2,{side,hw:(x1-x0+1)*T/2,hh:(y1-y0+1)*T/2}),sp:(x,y,sx,sy,n=2,o={})=>add('sp',x,y,{dx:-sy,dy:sx,nx:0,ny:0,sx,sy,len:n*T,h:31,...o})});
  M.route.push({x:M.exit.x,y:M.exit.y,exit:1});outline(M);distances(M);for(const[x0,y0,x1,y1,n]of coins)for(let i=0;i<n;i++){const u=n>1?i/(n-1):0,x=(x0+(x1-x0)*u)*T,y=(y0+(y1-y0)*u)*T;M.coins.push({x,y,x0:x,y0:y,got:0,i:M.coins.length})}return M}
/* the square of the town */
const square=()=>dug([[-2,-2,2,2],[3,-1,8,1],[9,-9,33,9],[34,-1,36,1],[-1,3,1,5]],[21,0],[[0,4.6],[35.6,0],[10,-8]],[[3,0,7,0,5]],({M,go,door,cp,two})=>{M.gate=door(8,0,.22,1.5,{tag:'boss'});cp(11,0);two(14,-6,14,-3,0);two(14,3,14,6,1);two(28,-6,28,-3,1);two(28,3,28,6,0);two(19,-6,22,-6,1);two(19,6,22,6,0);go([7,0],[11,0],[11,6],[31,6],[31,-6],[11,-6]);M.segs=[{x:0,y:0,dx:1,dy:0,L:11,h:1,ph:2,i:0}];M.boss=newBoss()});

/* ================= the state of a run ================= */
function begin(M,o_){L=M;live=o_.live;auto=o_.auto;mask=0;fly=null;got={};cards=[];fl=[];pop=[];cool=0;fd=0;gp=0;hide=0;shot=-1;tw=null;ct=NaN;lastSide=turnAt(M,0).side;
  for(const w of M.two)w.gone=0;for(const w of M.veils)w.gone=w.seen=0;for(const e of M.ents)if(e.veil)e.off=e.seen=0;for(const e of M.pf)e.off=0;for(const e of M.flats)e.f=0;for(const m of M.mirrors)m.done=0;for(const e of M.mks)e.off=0;for(const e of M.horns)e.hit=-1;if(M.maw){M.maw.s=500;M.maw.go=0;M.maw.v=0;[M.maw.x,M.maw.y]=along(M.maw,500);M.maw.q=Q.id}
  B=M.boss||null;if(B){Object.assign(B,newBoss());M.gate.open=M.gate.want=1;M.exit.x=21*T;M.exit.y=live||auto?-9e3:0;if(live||auto)M.exit.s=0;else delete M.exit.s}if(live)paint(true)}
/* died: back at the last light */
function again(cp){mask=0;fly=null;hide=0;fd=0;gp=0;tw=null;if(L.maw){const d=(distAt(L,cp.x,cp.y)||0)*T;L.maw.s=Math.max(500,1500+d-780);L.maw.go=0}if(B&&B.on)rest()}
/* the colours of the side one is on */
function paint(hard){if(!live)return;const c=env.cfg();if(!c.cb)return;env.theme(cur(L,env.time()).side&&!L.fall&&(L.tw<7||L.tw===12)?c.cb:c.c,hard)}
const say_=(k,l)=>{if(!live||told.has(k))return;told.add(k);env.quick(l)};

/* ---------- masks ---------- */
function wear(x,y){if(mask||cool>0||fly||env.god())return;if(quiet()){mask=3;return}fly={x,y,t:0};env.play('dash',.4,1.5)}
function unmask(){mask=0;cool=1.2}
/* every knock against a wall (game.js, hitWall) */
function knock(hit){if(!mask||hit<170)return;mask--;maskT=1;if(quiet())return;if(!mask){cool=1.2;env.burst(env.ball().x,env.ball().y,20,2,1);env.wave(env.ball().x,env.ball().y,6,120);env.play('splat',.5,1.5);snd((k,t)=>{[0,4,7,12].forEach((n,i)=>k.bell(n+12,t+i*.05,.09,(i-1.5)*.3))})}else{env.play('tick',.7,.8+.2*(3-mask));snd((k,t)=>k.pluck(-5-mask*2,t,.16,.12))}}
function smash(d){if(d.want)return;env.open(d);if(quiet())return;env.shake(1);env.burst(d.x,d.y,40,2,1.6);env.play('splat',.8,.7);env.play('bass',.9,.8)}
/* the door it ran into, at this speed */
function ram(d,v){if(d.want)return;if(d.tag==='brick'){const p=Math.round(v/11.1);if(p>=d.brick)smash(d);else if(live&&v>200)env.say(p,d.x,d.y-60)}
  else if((d.tag==='anger'||d.tag==='both')&&v>860){if(!got.anger){nope(d);return}if(d.tag==='both'&&!d.half){nope(d);return}env.open(d);say_('ang',{w:'blue',p:'cheer',s:'นั่นแหละ! หน้าโกรธแบบนั้นแหละ'})}else if(d.tag&&v>300)nope(d)}
const nope=d=>{d.no=1;if(!quiet())snd((k,t)=>{k.slide(190,120,t,.16,.12,'triangle');k.slide(150,90,t+.14,.2,.12,'triangle')})};

/* ---------- one step of the clock ---------- */
function step(dt,b){dt_=dt;const t=env.time(),S=cur(L,t);cool=Math.max(0,cool-dt);
  if(B)bossStep(dt,b);
  if(S.side!==lastSide){lastSide=S.side;paint();turned(S.side,b)}
  if(live&&L.turn&&!B&&S.next<.95&&S.next+dt>=.95)snd((k,q)=>{for(let i=0;i<3;i++)k.blip(S.side?-5:2,q+i*.3,.035,.05)});
  /* whoever stood in a wall is popped out and wonders */for(const w of L.two){if(w.gone>0)w.gone-=dt}
  /* cameras */for(const e of L.cams){const q=frac(t/e.per+e.ph),p=frac((t-dt)/e.per+e.ph),in_=Math.abs(b.x-e.zx)<e.zw&&Math.abs(b.y-e.zy)<e.zh;if(live&&in_)for(const m of[.42,.6,.78])if(p<m&&q>=m)snd((k,z)=>k.blip(m>.7?12:7,z,.07,.08));if(p<.955&&q>=.955){e.f=1;if(in_)caught(b,e,e.door)}e.f=Math.max(0,(e.f||0)-dt*2.6)}
  /* it looks round: nobody may move */if(L.turn&&L.turn.watch&&live&&S.side===0&&S.since>.16&&S.next>.1&&!mask&&!fly&&hyp(b.vx,b.vy)>70&&b.hold<=0){const a=env.moon();wear(b.x+(a?a[0]:200),b.y-(a?a[1]:300));say_('seen',{w:'smiley',s:'เห็นนะ'})}
  /* masks */for(const e of L.mks){if(e.off>0){e.off-=dt;if(e.off<0)e.off=0;continue}const[X,Y]=sawAt(e,t);if(hyp(b.x-X,b.y-Y)<b.r+17&&!mask&&!fly&&cool<=0&&!env.god()){mask=3;maskT=1;e.off=e.free?.01:4;if(!quiet()){env.play('splat',.35,1.7);env.wave(b.x,b.y,8,90)}say_('mask',{w:'smiley',s:'เหมาะกับนายมากเลย ใส่ไว้ตลอดไปนะ'})}}
  if(fly&&(fly.t+=dt/.34)>=1){fly=null;mask=3;maskT=1;if(!quiet()){env.play('splat',.4,1.5);env.wave(b.x,b.y,8,100);env.shake(.4)}say_('mask',{w:'blue',p:'scared',s:'หน้ากากทำให้เล็งกลับด้าน! ชนผนังให้มันหลุด'})}
  /* laughter */for(const e of L.horns)wave(e,t,dt,b,e.big?760:640);
  /* doors with a wish */for(const d of L.doors){if(!d.tag)continue;d.no=Math.max(0,(d.no||0)-dt*2);if(d.want)continue;const q=hyp(b.x-d.x,b.y-d.y);if(d.tag==='smile'&&q<150&&mask)env.open(d);else if(d.tag==='bare'&&q<150&&!mask)env.open(d);
    else if((d.tag==='fear'||d.tag==='both')&&q<560&&got.fear){let m=1e9;for(const e of L.ents)if(e.k==='sp'&&hyp(e.x-b.x,e.y-b.y)<300)m=Math.min(m,dreadAll(e,b.x,b.y,t)-b.r);const near=m<52;d.fr=cl((d.fr||0)+(near?dt/.8:-dt*.6));if(d.fr>=1&&!d.half){d.half=1;if(!quiet())env.play('ping',.6,1.4);if(d.tag==='fear')env.open(d);say_('fear',{w:'blue',p:'cheer',s:'มันกลัวจริง ๆ แล้ว ประตูเลยเชื่อ!'})}}}
  for(const e of L.pf)if(!e.off&&hyp(b.x-e.x,b.y-e.y)<b.r+30){e.off=1;got[e.m]=1;if(!quiet()){env.burst(e.x,e.y,26,2,1);env.wave(e.x,e.y,8,170);snd((k,z)=>{[0,3,7,10,14].forEach((n,i)=>k.bell(n+7,z+i*.07,.09,(i-2)*.2))})}say_('pf'+e.m,e.m==='fear'?{w:'blue',p:'cheer',s:'หน้ากลัวของนาย! ไปทำให้มันกลัวจริง ๆ ข้างหนามสิ'}:{w:'blue',p:'cheer',s:'หน้าโกรธกลับมาแล้ว ยิงใส่ประตูให้สุดแรงเลย'})}
  for(const e of L.flats)if(!e.f&&Math.abs(b.x-e.x)<e.hw+b.r&&Math.abs(b.y-e.y)<e.hh+b.r){e.f=.001;if(!quiet()){env.play('tick',.6,.5);env.burst(e.x,e.y,12,1,.6)}}
  if(!sim_())for(const e of L.flats)if(e.f)e.f=Math.min(1,e.f+dt*2.2);
  glass(dt,b);fall(dt,b);
  const m=L.maw;if(m){if(!m.go&&env.moved())m.go=1;if(m.go){const d=1500+(distAt(L,b.x,b.y)||0)*T-m.s;m.v=cl(112+Math.max(0,d-430)*1.1,112,560);const x=m.x,y=m.y;m.s+=m.v*dt;[m.x,m.y]=along(m,m.s);if(live){m.q=Q.roll(m.q,m.x-x,m.y-y,m.r);m.d=hyp(b.x-m.x,b.y-m.y);if((m.b=(m.b||0)-dt)<0){m.b=mix(.3,.9,cl(m.d/700));if(m.d<900)snd((k,z)=>k.thump(z,.42*(1-m.d/1000),70))}}}}
  maskT=Math.max(0,maskT-dt*3)}
const sim_=()=>env.sim();
/* a ring that has reached the ball pushes it away from its middle */
function wave(e,t,dt,b,P){const k=Math.floor(t/e.per+e.ph),q=(t/e.per+e.ph-k)*e.per,R=q*600,d=hyp(b.x-e.x,b.y-e.y);if(live&&q<dt&&d<800)ha(e.x,e.y,cl(1-d/900));if(R>e.R||e.hit===k||d>R+8||d<R-600*dt-26||d<14)return;if(!env.clear(e.x,e.y,b.x,b.y))return;e.hit=k;const v=P*(1-.45*d/e.R),ux=(b.x-e.x)/d,uy=(b.y-e.y)/d;b.vx+=ux*v;b.vy+=uy*v;const s=hyp(b.vx,b.vy);if(s>1950){b.vx*=1950/s;b.vy*=1950/s}b.still=0;b.hold=0;b.rx=ux;b.ry=uy;b.rode=env.clock();if(!quiet()){env.play('dash',.4,1.1);env.wave(b.x,b.y,6,70)}}
/* a throw that leaves together with the wave, and the same way, takes some of it along. For the better part of a second, as the hand feels it */const ride=(b,dx,dy)=>{const u=b.rode===undefined?1:(env.clock()-b.rode)/.85;if(u>=1||u<0||dx!==undefined&&dx*b.rx+dy*b.ry<.6)return 0;return 1-u};
const ha=(x,y,v)=>{if(quiet()||v<.05)return;pop.push({x,y,t:0});snd((k,t)=>{for(let i=0;i<3;i++){const f=[330,290,250][i];k.slide(f*1.15,f*.8,t+i*.13,.11,.12*v,'square');k.air(t+i*.13,.08,.1*v,1400,700,.01)}})};
/* the flash. Still, or on its way to being still because a finger is down */
function caught(b,e,d){const mv=hyp(b.vx,b.vy)>45&&!env.aiming();if(!mv||mask&&!d){if(!mv){if(d&&!d.want)env.open(d);if(!quiet()&&!e.paid){e.paid=1;env.earn(3,b.x,b.y-40)}if(!quiet()){cards.push({t:0});snd((k,t)=>{k.bell(12,t,.07,0);k.bell(19,t+.08,.06,0)})}}}else{wear(e.x,e.y);if(d)nope(d)}if(!quiet()){env.play('tick',.9,1.9);snd((k,t)=>k.air(t,.18,.2,6000,2500,.002))}}
const LOST=()=>{/* which faces it has swallowed by now */const i=L&&L.tw;return i?{fear:i>4&&!got.fear&&i<12,anger:i>8&&!got.anger&&i<12,sad:i>9&&!got.sad}:null};

/* ---------- the looking glass: a true one. Who stands there is always exactly where you are, only the other way up ---------- */
function glass(dt,b){if(!L.mirrors.length)return;const m=L.mirrors.find(m=>!m.done&&b.x>m.x0-6&&b.x<m.x1+6&&b.y>m.y0&&b.y<m.y1);if(!m){tw=null;return}if(!tw||tw.m!==m)tw={m,k:0,on:0};
  tw.k=Math.min(1,tw.k+dt*4);tw.x=b.x;tw.y=2*m.ax-b.y;tw.r=b.r;const A=hyp(b.x-m.p[0],b.y-m.p[1])<36;m.a=A;if(!A){tw.on=Math.max(0,tw.on-dt*2);return}
  tw.on+=dt;if(tw.on>.35){m.done=1;env.open(m.door);for(const e of L.ents)if(e.veil&&e.g===m.g)e.off=1;for(const e of L.veils)if(e.g===m.g)e.gone=1;L.safe=null;if(!quiet()){env.burst(tw.x,tw.y,34,2,1.3);env.wave(tw.x,tw.y,8,200);env.wave(b.x,b.y,8,200);snd((k,t)=>{[0,4,7,12,16].forEach((n,i)=>k.bell(n+7,t+i*.06,.1,(i-2)*.25))});fl.push({k:'glass',t:0,m})}tw=null}}
/* ---------- down the throat ---------- */
function fall(dt,b){const G=L.fall;if(!G)return;if(shot!==env.dash()){shot=env.dash();fd=.34;gp=0}if(b.still||env.aiming()){gp+=dt*(env.aiming()?.4:1);if(gp>1&&!sim_()){const v=Math.min(210,(gp-1)*240);b.y+=v*dt;if(live&&Math.random()<dt*20)env.burst(b.x,b.y-10,1,1,.2)}return}
  fd-=dt;if(fd<0&&!sim_())b.vy+=G*dt*Math.min(1,-fd*4);if(b.vy>760)b.vy=760;
  const t=env.time();for(const e of L.licks){const p=lickAt(e,t);if(p<.1)continue;const x1=e.x+e.side*e.R*p,y=e.y+Math.sin(t*7+e.ph*9)*8;if(Math.abs(b.y-y)<b.r+17&&(b.x-e.x)*e.side>-20&&(x1-b.x)*e.side>-b.r-14&&!(e.c>t)){e.c=t+.6;b.vy=-430;b.vx=e.side*620;b.still=0;fd=.5;if(!quiet()){env.play('splat',.6,1.2);env.shake(.4);env.wave(b.x,b.y,6,110)}}}}
const lickAt=(e,t)=>{const q=frac(t/e.per+e.ph);return q<.5?0:q<.6?.12*Math.sin((q-.5)*31):q<.68?mix(.05,1,smooth((q-.6)/.08)):q<.82?1:1-smooth((q-.82)/.14)};

/* ---------- the sound of it. One little orchestra for the whole visit: making one takes time ---------- */
let KS=null,KT=0,KA=null;function snd(f){if(!env||!live)return;const a=env.audio();if(!a||a.state!=='running'||env.vol()<.01)return;if(KA!==a){KA=a;KS=synth(a,env.out()||a.destination,a.currentTime,-1);KT=a.currentTime}KS.M.gain.value=env.vol()*1.1;f(KS,a.currentTime-KT+.01)}
function turned(side,b){if(quiet())return;snd((k,t)=>{if(side){k.slide(520,180,t,.4,.1,'triangle');k.pad([-24,-13,-9],t,1.1,.05,500)}else{k.pluck(0,t,.09,.4);k.pluck(4,t+.06,.09,.4);k.pluck(7,t+.12,.09,.5)}});if(L.two.some(w=>w.side===side&&Math.abs(b.x-w.x)<w.hw+b.r&&Math.abs(b.y-w.y)<w.hh+b.r)){env.shake(.45);env.play('splat',.45,1.4);env.strain(.5)}}

/* ================= the boss: turn your back ================= */
/* s: what it is doing, t: since when. ph 1 the smile, 2 the mouth, 3 the wheel, 4 the back */
function newBoss(){return{k:'boss',on:0,x:21*T,y:-3*T,tx:21*T,ty:-3*T,R:100,vx:0,vy:0,yv:0,ph:0,s:'wait',t:0,hits:0,yaw:0,yt:0,flip:0,side:0,cur:{side:0,since:99,next:99,yaw:0},soft:0,bite:0,sh:[],jaw:0,face:'kind',q:Q.id,rq:Q.id,lx:0,ly:0,beat:0,beats:0,tooth:3,crack:0,n:0,cnt:0,fl:0,clk:0,hurt:0,last:-1,i:-1,ax:0,ay:0,v:0}}
const SEATS=[[25.5,-1],[17,1.5],[24,3.5],[21,-3.5],[17.5,-2],[26,2]];
const set=(s,o)=>{B.s=s;B.t=0;Object.assign(B,o)},seat=()=>{const b=env.ball();let i=0,m=-1;SEATS.forEach((q,j)=>{const d=hyp(q[0]*T-b.x,q[1]*T-b.y);if(d>240&&j!==B.i&&h1(j*7+B.n)*400+Math.min(d,500)>m){m=h1(j*7+B.n)*400+Math.min(d,500);i=j}});B.i=i;B.n++;B.tx=SEATS[i][0]*T;B.ty=SEATS[i][1]*T};
function rest(){B.cnt=0;B.bite=0;B.soft=0;B.sh=[];hide=0;B.beat=0;B.tx=B.x=25.5*T;B.ty=B.y=0;set(B.ph===4?'back':'rest',{yt:B.ph===4?PI:0,yaw:B.ph===4?PI:0});env.quietly()}
function bossStep(dt,b){const t=env.time(),C=B.cur;
  if(!B.on){if(live&&b.x>9.6*T&&Math.abs(b.y)<9.5*T&&!env.busy()){B.on=1;B.flip=t;env.shut(L.gate);env.light(11*T,0);env.bossTalk(()=>{B.ph=1;set('front');seat()})}B.yaw=0;return}
  if(!B.ph)return;B.t+=dt;/* it has a weight: it gets going, and it slows down before it is there. A lunge does not slow down */{const dx=B.tx-B.x,dy=B.ty-B.y,d=hyp(dx,dy),far=B.s==='lunge',top=B.ph===4?190:far?B.v:400,want=far?top:Math.min(top,d*4.6),a=Math.min(1,dt*(far?11:7));if(B.s!=='roll'){if(d<1.5||far&&d<=hyp(B.vx,B.vy)*dt){B.x=B.tx;B.y=B.ty;B.vx=B.vy=0}else{B.vx+=(dx/d*want-B.vx)*a;B.vy+=(dy/d*want-B.vy)*a;if(!far&&want<14){B.vx=dx/d*14;B.vy=dy/d*14}B.x+=B.vx*dt;B.y+=B.vy*dt}}else B.vx=B.vy=0}
  /* and so has its turning */{const k=B.s==='turn'?3.1:8.6,z=B.s==='turn'?.95:.8;for(let i=0;i<4;i++){const h=dt/4;B.yv+=(k*k*(B.yt-B.yaw)-2*z*k*B.yv)*h;B.yaw+=B.yv*h}if(Math.abs(B.yt-B.yaw)<.004&&Math.abs(B.yv)<.02){B.yaw=B.yt;B.yv=0}}
  if(B.ph!==3){const s=B.s==='ouch'?1:Math.cos(B.yaw)>-.02?0:1;if(s!==B.side){B.side=s;B.flip=t}B.next=99}else{B.clk=(B.clk||0)-dt;if(B.clk<=0){B.clk=3.3;B.side=1-B.side;B.flip=t}B.next=B.clk}
  B.cur={side:B.side,since:t-B.flip,next:B.next,yaw:B.yaw,none:B.ph===4||B.s==='turn'&&B.ph===2};ct=NaN;
  const d=hyp(b.x-B.x,b.y-B.y),ux=(b.x-B.x)/(d||1),uy=(b.y-B.y)/(d||1);B.lx+=(ux-B.lx)*Math.min(1,dt*6);B.ly+=(uy-B.ly)*Math.min(1,dt*6);B.hurt=Math.max(0,(B.hurt||0)-dt*2);
  const at=q=>B.t>=q&&B.t-dt<q;
  /* what it throws */for(const m of B.sh){m.t+=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.t>4.5||!openAt(L,m.x,m.y))m.off=1;else if(hyp(m.x-b.x,m.y-b.y)<b.r+18&&!mask&&cool<=0){m.off=1;mask=3;maskT=1;env.play('splat',.4,1.6)}}B.sh=B.sh.filter(m=>!m.off);
  switch(B.ph*10+0+'/'+B.s){
  case'10/rest':if(B.t>1.1){set('front');seat()}break;
  case'10/front':if(at(.5)){if(B.n%2){B.cnt=2.6}else for(let i=0;i<3;i++){const a=Math.atan2(uy,ux)+(i-1)*.5;B.sh.push({x:B.x+Math.cos(a)*B.R,y:B.y+Math.sin(a)*B.R,vx:Math.cos(a)*290,vy:Math.sin(a)*290,t:0})}}if(B.cnt>0){const c0=Math.ceil(B.cnt/.8);B.cnt-=dt;if(Math.ceil(B.cnt/.8)<c0&&B.cnt>0)snd((k,z)=>k.blip(B.cnt<.9?12:7,z,.08,.08));if(B.cnt<=0){B.cnt=0;B.fl=1;caught(b,B,null)}}if(B.t>3.4&&!(B.cnt>0))set('back',{yt:PI});break;
  case'10/back':if(at(.7))say_('b1',{w:'blue',p:'point',s:'มันหันหลังแล้ว ยิงใส่เส้นนั้นเลย!'});if(B.t>3.6){set('front',{yt:0});B.yaw=-PI;seat()}break;
  case'10/ouch':B.yaw=PI*(1+3*out(cl(B.t/.75)));B.yt=B.yaw;B.yv=0;if(B.t>.75){B.yaw=B.yt=0;if(B.hits>=3){B.ph=2;B.cnt=0;B.sh=[];B.tx=21*T;B.ty=0;set('turn',{yaw:0,yt:T2});env.quietly();snd((k,z)=>{k.pad([-29,-18,-17],z,2.6,.12,300);k.slide(90,40,z,2,.2)})}else{set('front');seat()}}break;
  /* the slow turn: when the face comes round again it is another one */
  case'20/turn':if(B.yaw>PI&&B.face==='kind'){B.face='grin'}if(at(2.2)){env.shake(.8);snd((k,z)=>{for(let i=0;i<12;i++)k.blip(-8+i,z+i*.045,.05,.04);k.thump(z+.5,.7,90)})}if(B.t>3)set('laugh',{yaw:0,yt:0,yv:0});break;
  case'20/rest':if(B.t>1.2)set('laugh');break;
  case'20/laugh':for(const q of[.35,1.05,1.75])if(at(q)){B.sh=[];fl.push({k:'ring',x:B.x,y:B.y,t:0,hit:0});ha(B.x,B.y-B.R*.4,1);env.shake(.3)}if(B.t>2.6)set('gape');break;
  case'20/gape':B.soft=B.t>.3?1:0;if(at(.3))say_('b2',{w:'blue',p:'scared',s:'ในปากมันมีหน้าเศร้าของนาย เข้าไปเอาคืนตอนมันอ้า!'});if(B.t>.3&&d<460&&d>10&&!b.still){b.vx-=ux*520*dt;b.vy-=uy*520*dt}if(B.t>.3&&d<B.R*.72){set('in',{soft:1});hide=1;b.vx=b.vy=0;b.x=B.x;b.y=B.y;b.still=1;got.sad=1;env.shake(1);env.play('splat',.8,.6);break}if(B.t>3){set('snap',{soft:0,bite:B.R+16});env.shake(.8);env.play('splat',.6,.5);snd((k,z)=>{k.thump(z,1,160);k.air(z,.08,.3,3000,800,.002)})}break;
  case'20/snap':if(B.t>.22)B.bite=0;if(B.t>.6){const l=Math.min(430,d);B.ax=ux;B.ay=uy;set('mark',{ax:ux,ay:uy,al:l})}break;
  case'20/mark':if(B.t<.45){B.ax=ux;B.ay=uy}if(B.t>.8){B.v=720;const p=reachTo(B.x,B.y,B.ax,B.ay,520);set('lunge',{tx:p[0],ty:p[1],bite:B.R-4});env.play('dash',.6,.6)}break;
  case'20/lunge':if(B.x===B.tx&&B.y===B.ty||B.t>1.2)set('laugh',{bite:0});break;
  case'20/in':b.x=B.x;b.y=B.y;b.vx=b.vy=0;b.still=1;b.safe=t;if(B.t>1.9){hide=0;B.ph=3;B.clk=3.3;const g=[21*T-B.x,-B.y],l=hyp(...g),a=l>30?Math.atan2(g[1],g[0]):PI;b.x=B.x+Math.cos(a)*(B.R+30);b.y=B.y+Math.sin(a)*(B.R+30);b.still=0;b.vx=Math.cos(a)*820;b.vy=Math.sin(a)*820;b.tr=[];set('spit',{soft:0,rq:Q.id});env.shake(1);env.play('splat',.8,.9);env.wave(B.x,B.y,8,300);say_('b3',{w:'blue',p:'point',s:'มันจะกลิ้งใส่แล้ว! ไปหลบหลังกำแพงที่แข็งอยู่'})}break;
  case'30/spit':if(B.t>1.3)set('aim');break;
  case'30/rest':if(B.t>1.2)set('aim');break;
  case'30/aim':B.bite=0;if(B.t<.75){B.ax=ux;B.ay=uy}if(at(.02))snd((k,z)=>k.slide(120,420,z,.9,.12,'sawtooth'));B.rq=Q.roll(B.rq,-B.ax*dt*330*sg(B.t,.35,.9),-B.ay*dt*330*sg(B.t,.35,.9),B.R);if(B.t>1){set('roll',{bite:B.R-6,v:820});env.play('dash',.7,.5)}break;
  case'30/roll':{const v_=B.v*(.25+.85*io(sg(B.t,0,.32))),x=B.x+B.ax*v_*dt,y=B.y+B.ay*v_*dt,c=wallFor(x,y);if(c){if(c.o&&c.o.k==='two'){c.o.gone=5;B.tooth--;B.crack=1-B.tooth/3;B.hurt=1;B.hits++;env.shake(1);env.burst(c.o.x,c.o.y,50,1,1.8);env.play('bass',1,.7);env.play('splat',.8,.6);snd((k,z)=>{for(let i=0;i<9;i++)k.blip(14-i*2+(i%3)*5,z+i*.035,.06,.05);k.thump(z,1,150)});if(B.tooth<=0){B.ph=4;B.tx=21*T;B.ty=0;set('back',{bite:0,yaw:0,yt:PI,face:'kind',beat:0});env.quietly();say_('b4',{w:'blue',p:'point2',s:'เดี๋ยว… ฟังสิ มันไม่ได้หัวเราะแล้ว อย่ายิงนะ'});break}set('stun',{bite:0})}else{env.shake(.6);env.play('bass',.6,1);B.x-=B.ax*30;B.y-=B.ay*30;set('bonk',{bite:0})}inner()}else{B.rq=Q.roll(B.rq,x-B.x,y-B.y,B.R);B.x=B.tx=x;B.y=B.ty=y}if(B.t>2.4){inner();set('bonk',{bite:0})}}break;
  case'30/stun':if(B.t>1.7)set('aim');break;
  case'30/bonk':if(B.t>.75)set('aim');break;
  /* and at last nothing is asked of you but to stay */
  case'40/back':{B.bite=0;const near=d<B.R+130&&hyp(b.vx,b.vy)<45&&!env.aiming();if(B.t>2.2)say_('b5',{w:'blue',p:'look',s:'แค่ไปหยุดอยู่ข้าง ๆ มันก็พอ'});if(shot!==env.dash()){shot=env.dash();if(B.beat>.15){B.beat=0;B.hurt=.6;fl.push({k:'ring',x:B.x,y:B.y,t:0,hit:0,soft:1});snd((k,z)=>k.slide(300,140,z,.5,.12,'triangle'))}}if(near&&B.x===B.tx&&B.y===B.ty){const o_=Math.floor(B.beat);B.beat+=dt/1.35;if(Math.floor(B.beat)>o_){snd((k,z)=>{[0,4,7].forEach((n,i)=>k.bell(n+[0,5,9][o_%3],z+i*.09,.1,(i-1)*.3));k.pad([-17,-12,-5],z,1.6,.06,800)});env.wave(B.x,B.y,8,220);env.wave(b.x,b.y,8,120)}if(B.beat>=3){set('free',{yt:T2,soft:1,face:'young',tx:21*T,ty:-3.6*T});env.earn(30,b.x,b.y-50);env.wave(B.x,B.y,8,520)}}else B.beat=Math.max(0,B.beat-dt*.5)}break;
  case'40/free':if(B.t>1.2){L.exit.y=0;L.exit.s=out(sg(B.t,1.2,2.1))}if(B.t>2.2){delete L.exit.s;set('gone',{})}break;}
  B.fl=Math.max(0,(B.fl||0)-dt*2.4);
  for(const f of fl)if(f.k==='ring'&&f.hit!==1){const R=B.R+f.t*640;if(!f.soft&&Math.abs(d-R)<30||f.soft&&d<R&&d>R-60){f.hit=1;const v=f.soft?360:620;b.vx+=ux*v;b.vy+=uy*v;b.still=0}}
}
/* it never sets off from a corner */const inner=()=>{B.tx=cl(B.x,11.4*T,30.6*T);B.ty=cl(B.y,-6.6*T,6.6*T)};
const reachTo=(x,y,ux,uy,m)=>{let d=0;while(d<m&&!wallFor(x+ux*(d+8),y+uy*(d+8),1))d+=8;return[x+ux*d,y+uy*d]};
function wallFor(x,y,rock){const R=B.R*.86;if(!rock)for(const w of L.two){if(w.gone>0||upOf(B.cur,w.side)<.6)continue;const q=box(x,y,w.x,w.y,w.hw,w.hh);if(q.d<R)return{o:w}}for(let i=0;i<16;i++){const a=i/16*T2;if(!openAt(L,x+Math.cos(a)*R,y+Math.sin(a)*R))return{o:null}}return null}
/* the ball has struck something of ours */
function hit(z,b,v,n,vx,vy,no){if(z&&z.k==='veil'){/* so there is something, after all */if(!z.seen&&!quiet()){env.play('tick',.8,.7);snd((k,t)=>{k.bell(19,t,.07,.2);k.bell(24,t+.05,.05,-.2)})}z.seen=1;say_('veil',{w:'blue',p:'point2',s:'ชนอะไรก็ไม่รู้ที่มองไม่เห็น… แต่ในกระจกมันมีอยู่นะ!'});return}if(z!==B||!B.on)return;if(B.last===no)return;B.last=no;if(B.ph===1&&B.s==='back'&&B.t>.35&&v>330){B.hits++;B.hurt=1;set('ouch');env.shake(.7);env.burst(b.x,b.y,22,2,1.2);env.play('bass',.6,1.1);snd((k,t)=>{k.slide(700,200,t,.4,.16,'square');k.bell(5+B.hits*4,t,.12,0)});env.say(B.hits+'/3',B.x,B.y-B.R-30)}else if(B.ph===1&&B.s==='front'&&v>330){wear(B.x,B.y);say_('b0',{w:'smiley',s:'ตีคนที่ยิ้มให้นายเหรอ ใจร้ายจัง'})}else if(B.ph===4&&v>240&&B.s==='back'){B.beat=0;B.hurt=.6}}
const share=()=>B&&B.on&&B.ph?((B.ph-1)+(B.ph===1?B.hits/3:B.ph===3?(3-B.tooth)/3:B.ph===4?cl(B.beat/3):.3))/4:0;
return{setup(e){env=e},PIECES,dug,level,begin,again,step,touch,hit,dread,risk:(x,y,t)=>risk(L,x,y,t),never:(x,y)=>never(L,x,y),along,knock,ram,ride,wear,unmask,snd,turnAt,cur:()=>cur(L,env.time()),share,lost:LOST,biteAt,lickAt,upOf,
  seeds(a){SEEDS=a},SPEC,get ghost(){return ghost},set ghost(v){ghost=v},get mask(){return mask},set mask(v){mask=v},get maskT(){return maskT},get fly(){return fly},get got(){return got},get L(){return L},get B(){return B},get tw(){return tw},get hidden(){return hide>0},get cards(){return cards},get fl(){return fl},get pop(){return pop},get back(){return!!(live&&L&&cur(L,env.time()).side&&!L.fall)},get dbg(){return{auto,live,told}},
  off(){live=false},C:{YEL,PUR,INK,TOOTH,GUM},U:{cl,mix,sg,io,out,back,mod,h1,hyp,PI,T2,F,Q,calm}}})();
