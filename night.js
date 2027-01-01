/* The fourth part: the road without a light. Blue lends a hand, and the hand holds a lantern (lamp.js); what it lights and what stays black is worked out in dark.js.
   ONE IDEA RUNS THROUGH ALL OF IT: light is the tool. Aim, and the flame draws itself together into a beam that reaches far, while it gets dark on all other sides.
   WHATEVER KILLS SAYS SO IN THE DARK: points glint, blades throw sparks, mines blink, a laser lights the place by itself. Creatures of shadow do not kill, they eat the flame; only when it is down does the next bite count.
     PIECES  what the architect (plan.js) can put down here       level(i)  one of the twelve levels       begin again step touch hit   the rules
     frame   once a picture, in real time: the lantern swings, the beam turns, what it shines on gets warm           floor under over   the pictures
   umb    a slab of shadow: hard in the dark, it melts in the beam and comes back         cling  a shadow that is stuck to a wall and stretches after you: slow in the light, it lets go in the beam
   moth   they love the lamp and sit on it; swing it hard and they fall off               nob    he stands in the way, and comes nearer when he is not looked at
   mir rcv  a mirror, and a flower of glass that opens a door when light falls on it       wind   blows the lantern about and the flame down
   tail   our own shadow, which walks where we have walked, too late                      boss   the same one, when he has had enough of walking behind */
const Night=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,PI=Math.PI,TAU=PI*2,hyp=Math.hypot,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,out=u=>1-(1-u)**3,sg=(t,a,b)=>cl((t-a)/(b-a)),wrap=a=>a-TAU*Math.round(a/TAU),h1=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)},rnd=(a,b)=>a+Math.random()*(b-a),h2=Lamp.h2;
const R0=395,RB=760,CW=.6,GLOW='#eef0ff';
let env=null,L=null,live=false,auto=false,T_=0,now=0;
/* the lantern */const rig=new Lamp.Rig({loose:calm?0:1});let fuel=1,show=1,cone=0,ca=0,side=-1,cover=0,inv=0,low=0,dusk=0,lead=[0,0],wind=[0,0],gest='',gestT=0,gdir=[1,0],idle=0,tremble=0,has=true,adapt=0,beatK=0,rayP=null,humT=3,ringT=0;
let sig='',B=null,tail=null,thief=null,told=new Set(),pal=0,fx=[];
const ON=()=>!!L&&!!L.nt;
/* ---------- sound ---------- */
let k_=null;const snd=f=>{if(!live||env.quiet())return;const a=env.audio();if(!a||a.state!=='running'||env.vol()<.01)return;if(!k_)k_=synth(a,env.out()||a.destination,0,-1);k_.M.gain.value=env.vol();f(k_,a.currentTime+.01)};

/* ================= light as a rule ================= */
const reachOf=()=>R0*(.46+.54*show)*(1-.46*cover)*(env.kin()?1.16:1),beamR=()=>RB*(.62+.38*show)*(1-.5*cover);
/* does the beam fall on a thing of size r? Blades that pass between cut it off */
function beam(x,y,r=20){if(!has||cone<.62)return false;const dx=x-rig.lx,dy=y-rig.ly,d=hyp(dx,dy);if(d>beamR()*.94)return false;if(d>r&&Math.abs(wrap(Math.atan2(dy,dx)-ca))>CW*.62+Math.atan(r/d)*.6)return false;const k=Math.max(0,d-r)/(d||1);return env.clear(rig.lx,rig.ly,rig.lx+dx*k,rig.ly+dy*k)}
const posts=()=>L.posts||[],home=(x,y)=>{for(const p of posts())if(p.on&&hyp(p.x-x,p.y-y)<p.r*.74&&env.clear(p.x,p.y,x,y))return p;return null};
const lit=(x,y)=>home(x,y)?2:has&&hyp(rig.lx-x,rig.ly-y)<reachOf()*(1-.6*cone)*.9&&env.clear(rig.lx,rig.ly,x,y)?1:0;
const cut=(x0,y0,x1,y1)=>{for(const e of L.ents)if(e.k==='saw'||e.k==='mine'){const[a,b]=e.k==='saw'?sawAt(e,T_):mineAt(e,T_);if(segD(a,b,x0,y0,x1,y1)<e.r*.8)return e}return null};

/* ================= the pieces, for the architect: c.a..c.b is the floor of the piece, c.m its middle, c.H half its width; all in tiles ================= */
const slab=(c,u,v,lu,lv,o)=>c.block('umb',u,v,lu,lv,{gone:0,heat:0,sd:c.ri(0,999),...o}),openUp=e=>{e.gone=auto?99:3.6;e.heat=0};
const flower=(c,d,u,v,o={})=>{const p=c.pos(u,v),e=c.add('rcv',u,v,{door:d,heat:0,on:0,r:25,...o});return e};
const PIECES={
  /* a slab across the whole way: shine, then go */
  umb:{n:c=>(c.k=c.k||1)*3,make(c){for(let i=0;i<c.k;i++){const u=c.a+1.5+i*3,e=slab(c,u,0,1,c.H*2);c.leg(u-1.3,0,{ok:()=>{if(auto&&e.gone<=0)openUp(e);return e.gone>.4}});c.leg(u+1.3,0,{})}}},
  /* shadow on one side, spikes on the other */
  split:{h:[2],n:()=>6,make(c){const q=c.r()<.5?1:-1;for(let i=0;i<2;i++){const u=c.a+1.5+i*3,s=i?-q:q,e=slab(c,u,-s*c.H/2,1,c.H);c.spikes(u,s,2,52);c.via(u,-s*1.2);c.leg(u-1.35,-s*1.2,{ok:()=>{if(auto&&e.gone<=0)openUp(e);return e.gone>.4}});c.leg(u+1.35,-s*1.2,{})}}},
  moths:{h:[1,2,3],n:()=>4,make(c){const q=c.r()<.5?1:-1;c.add('moth',c.m,q*(c.H-.5),{n:c.d>.4?11:8,sd:c.ri(0,99)})}},
  cling:{h:[1,2,3],n:c=>(c.k=c.k||1)*3,make(c){let q=c.r()<.5?1:-1;for(let i=0;i<c.k;i++){c.add('cling',c.a+1.5+i*3,q*c.H,{sx:c.s.dy*q,sy:-c.s.dx*q,far:T*(c.h>1?5.2:4)});q=-q}}},
  nob:{h:[1,2],n:()=>7,make(c){const e=c.add('nob',c.b-2,0,{R:c.H*T*.8,ux:c.s.dx,uy:c.s.dy,back:T*3.6});c.leg(c.a+1,0,{ok:()=>{if(auto)e.gone=99;return e.gone>0}});c.leg(c.b,0,{})}},
  /* a flower of glass behind bars. 1: in plain sight. 2: a blade goes up and down in front of it, and its shadow with it */
  crystal:{h:[2],n:()=>8,make(c){const d=c.door(c.a+4.5,{bars:1,tag:'light'}),q=c.r()<.5?1:-1,f=flower(c,d,c.b-.6,q*(c.H-.75));if(c.k===2)c.add('saw',c.a+2.4,0,{r:T*.55,ax:-c.s.dy*(c.H-.5)*T,ay:c.s.dx*(c.H-.5)*T,per:3.4,ph:c.r()});glassLeg(c,d,c.a+.8)}},
  /* the flower sits round the corner, and the only way there is over the mirror */
  mirror:{h:[2],n:()=>9,make(c){const u=c.a+3.5,d=c.door(u,{bars:1,tag:'light'}),q=c.r()<.5?1:-1;for(const v of[-2,-1])c.rock(u+2,v*q);const e=c.add('mir',u+1.5,q*(c.H-.06),{len:T*2.3,mx:c.s.dy*q,my:-c.s.dx*q});flower(c,d,u+4.05,-q*2.02,{mir:e});c.via(u+2,q*1.1);{/* a ring in chalk: from here it can be done */const p=c.pos(c.a+2.7,0);(c.M.spots=c.M.spots||[]).push({k:'chalk',t:'spot',x:p.x,y:p.y,dx:c.s.dx,dy:c.s.dy,a:0})}glassLeg(c,d,c.a+2.7)}},
  /* against the wind, from one stone to the next. k 1: across it, and there are spikes on the far side */
  gust:{h:[2],n:()=>9,make(c){const w=(c.b-c.a)/2*T,x=c.k===1,q=c.r()<.5?1:-1,f=560+260*c.d,fx=x?-c.s.dy*q*f:-c.s.dx*f,fy=x?c.s.dx*q*f:-c.s.dy*f;c.add('flow',c.m,0,{hw:w,hh:c.H*T,fx,fy,wind:1});if(x){c.spikes(c.a+2.2,q,2,48);c.spikes(c.b-2.2,q,2,48);c.via(c.m,-q*1.1)}else for(const[u,v]of[[c.a+2,q],[c.a+2,q*2],[c.b-2.2,-q],[c.b-2.2,-q*2]])c.rock(u,v);if(!x){c.via(c.a+2,-q*1.1);c.via(c.b-2.2,q*1.1)}}}};
function glassLeg(c,d,u){c.leg(u,0,{ok:()=>{if(auto&&!d.want)env.open(d);return d.want}});c.leg(c.b+.7,0,{pass:d})}

/* ================= the twelve ================= */
const SPEC=[
 {d:.16,way:'stairs',s:['comb','jaws','saws','comb nook','court','pops /1','comb jaws','mines']},
 {d:.3,way:'snake',s:['saws','saws:2','orbit','jaws /1','saws:3','court','saws comb','orbit','saws:2']},
 {d:.36,way:'hook',s:['comb','pops','laser','mines','pops /1','jaws comb','laser:3','court','pops mines','laser']},
 {d:.3,way:'hook',tail:2.9,s:['comb','door','jaws','door','saws','court','door','comb','door']},
 {d:.38,way:'stairs',s:['moths','comb','moths saws','jaws /1','comb moths','court','moths laser','pops','moths comb','saws']},
 {d:.4,way:'snake',s:['cling','comb','cling:2','jaws /1','cling saws','court','cling:2','pops','cling laser','cling:2']},
 {d:.42,way:'stairs',s:['umb','comb','split','jaws /1','umb saws','court','umb:2','mines','split','umb pops']},
 {d:.42,way:'hook',s:['nob','comb','nob','saws','nob /1','court','jaws','nob','laser','nob']},
 {d:.42,way:'stairs',s:['crystal','comb','mirror','jaws /1','crystal:2','court','mirror','pops','crystal:2','mirror']},
 {d:.44,way:'snake',s:['gust','comb','gust:1','saws','gust','court','pops /1','gust:1','umb','gust']},
 {d:.4,way:'hook',stolen:1,s:['comb','jaws','saws','comb','court','pops','jaws','mines','saws comb','cling','comb']},
 null];
const SEEDS=[3,1,1,1,1,1,1,1,1,3,1,0]; // every one finished by the pilot without a death
function level(i){const c=SPEC[i],M=c?Plan.grow({ch:10+(i/6|0),seed:SEEDS[i],set:PIECES,...c}):arena();M.nt=i+1;const of=k=>M.ents.filter(e=>e.k===k);M.umbs=of('umb');M.moths=of('moth');M.clings=of('cling');M.nobs=of('nob');M.mirs=of('mir');M.rcvs=of('rcv');M.winds=of('flow').filter(e=>e.wind);M.optic=M.rcvs.length>0;M.tail=c&&c.tail||0;M.stolen=c&&c.stolen||0;
  M.posts=[...M.cps.map(p=>({x:p.x,y:p.y,cp:p,r:330,on:0,keep:{}})),...(M.more||[])];M.crys=glints(M,i);M.dec=decor(M,i);return M}
/* little stones that shine by themselves at the foot of the walls: cold, where the lamp is warm */
function glints(M,i){const r=rngOf(i*331+7),O=[];for(const e of M.edges){if(e.l<T*1.6||r()<.62)continue;const a=T*.7+r()*(e.l-T*1.4),x=e.ax+e.ux*a,y=e.ay+e.uy*a,X=x+e.nx*26,Y=y+e.ny*26;if(M.ents.some(q=>q.k==='sp'&&hyp(q.x-X,q.y-Y)<q.len/2+34||(q.k==='press'||q.k==='beam')&&Math.min(Math.abs(q.x-X),Math.abs(q.y-Y))<44&&hyp(q.x-X,q.y-Y)<220||['mir','rcv','cling','moth'].includes(q.k)&&hyp(q.x-X,q.y-Y)<130)||M.doors.some(d=>Math.abs(d.x-X)<d.hw+30&&Math.abs(d.y-Y)<d.hh+30)||O.some(q=>hyp(q.x-x,q.y-y)<330)||hyp(M.exit.x-X,M.exit.y-Y)<170)continue;O.push({x,y,nx:e.nx,ny:e.ny,ux:e.ux,uy:e.uy,s:Math.floor(r()*99),n:2+(r()*2|0)})}return O}
/* what is left lying about: rails and a turntable in the mine, chalk on the ground behind it. Drawings of children, and somebody who is always in the corner of them */
function decor(M,i){const r=rngOf(i*77+3),O=[];for(const s of M.segs){if(!s.L)continue;const a=(s.ph||2)+.6,b=s.L-3.2;if(i<6){if(b>a)O.push({k:'rail',x:s.x*T,y:s.y*T,dx:s.dx,dy:s.dy,a:a*T,b:(s.L-1.15)*T,sd:Math.floor(r()*999)});O.push({k:'turn',x:(s.x+s.dx*s.L)*T,y:(s.y+s.dy*s.L)*T,a:r()*3})}
    else if(b-a>3){const u=a+r()*(b-a),v=(r()-.5)*1.6,x=(s.x+s.dx*u-s.dy*v)*T,y=(s.y+s.dy*u+s.dx*v)*T;if(!M.ents.some(e=>['umb','nob','flow'].includes(e.k)===false&&hyp(e.x-x,e.y-y)<80))O.push({k:'chalk',x,y,t:['us','sun','hop','arrow','us','house'][Math.floor(r()*6)],a:(r()-.5)*.3,dx:s.dx,dy:s.dy})}}
  if(M.boss)O.push({k:'ring',x:21*T,y:0});for(const q of M.spots||[]){for(let j=O.length;j--;)if(O[j].k==='chalk'&&hyp(O[j].x-q.x,O[j].y-q.y)<150)O.splice(j,1);O.push(q)}return O}
/* ---- the last one is dug by hand: five lanterns round a hall, and stones to stand behind ---- */
const arena=()=>Grin.dug([[-2,-2,2,2],[3,-1,8,1],[9,-9,33,9],[-1,3,1,5],[20,10,22,12]],[21,0],[[0,4.6],[21,11.4],[32.2,-8.2]],[[3,0,7,0,5]],({M,go,door,cp})=>{M.gate=door(8,0,.22,1.5,{tag:'boss'});cp(11,0);for(const[x,y]of[[16,-3],[25,-3],[16,2],[25,2]])for(let a=0;a<2;a++)for(let b=0;b<2;b++)M.open.delete(key(x+a+2048,y+b+2048));
  M.more=[[12.2,-6.6],[29.8,-6.6],[12.2,6.6],[29.8,6.6],[21,-7.4]].map(([x,y])=>({x:x*T,y:y*T,r:390,on:0,big:1,keep:{}}));go([7,0],[11,0],[12.2,6.2],[29.8,6.2],[29.8,-6.2],[21,-7],[12.4,-6.4],[20.5,-6]);M.segs=[{x:0,y:0,dx:1,dy:0,L:11,h:1,ph:2,i:0}];M.boss=1});
const newBoss=()=>({k:'dark',x:21*T,y:-2*T,s:0,st:'wait',t:0,n:0,heat:0,i:0,arm:null,open:0,on:0,look:[0,0],to:null,ax:0,ay:0,sm:0,done:0,put:0,twice:0});

/* ================= a run ================= */
function begin(M,o){L=M;live=o.live;auto=o.auto;fuel=show=1;cone=cover=inv=low=0;dusk=live?0:1;lead=[0,0];wind=[0,0];gest='';idle=0;has=true;rayP=null;T_=0;fx=[];tail=null;thief=null;sig='';
  for(const e of M.umbs){e.gone=0;e.heat=0}for(const e of M.clings)Object.assign(e,{hx:e.x,hy:e.y,X:e.x,Y:e.y,ext:0,heat:0,gone:0,see:0});for(const e of M.nobs)Object.assign(e,{s:0,heat:0,gone:0,X:e.x,Y:e.y,up:0});
  for(const e of M.moths){e.gr=0;e.f=Array.from({length:e.n},(_,i)=>({x:e.x+(h1(i+e.sd)-.5)*50,y:e.y+(h1(i+9+e.sd)-.5)*50,vx:0,vy:0,ph:h1(i*3+e.sd)*9,on:0,off:0,ax:(h1(i+5)-.5)*34,ay:h1(i+7)*40-4}))}
  for(const e of M.rcvs){e.heat=0;e.on=0}for(const p of M.posts){p.on=0;p.u=0;p.keep={}}
  B=null;if(M.boss){B=newBoss();M.gate.open=M.gate.want=1;M.exit.x=21*T;M.exit.y=live?-9e3:0;if(live)M.exit.s=0;else delete M.exit.s}
  if(M.tail)tail={P:[],tp:0,x:0,y:0,on:0,gap:M.tail,gone:0,open:0,near:0};if(M.stolen&&!auto){has=false;thief={s:0,x:M.route[0].x,y:M.route[0].y,out:0,t:0,W:walk(M),done:0,v:0}}
  const b=env.ball();rig.put(-34,-52)}
function again(cp){fuel=Math.max(fuel,.75);cone=cover=0;inv=1.2;rig.put(cp.x-34,cp.y-52);for(const e of L.clings){e.ext=0;e.heat=0;e.gone=Math.max(e.gone,1.5)}for(const e of L.nobs)e.s=0;for(const e of L.moths)for(const m of e.f)if(m.on){m.on=0;m.off=2}if(tail){tail.P=[];tail.on=0;tail.gone=0}if(B&&B.on&&!B.done){B.arm=null;set('roam')}}
/* the line that the thief takes: along the route, as one long way */
const walk=M=>{const P=[[0,0]];for(const s of M.segs)P.push([(s.x+s.dx*s.L)*T,(s.y+s.dy*s.L)*T]);const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return{P,D,all:D.at(-1)}};
const along=(w,s)=>{s=cl(s,0,w.all);let i=1;while(i<w.P.length-1&&s>w.D[i])i++;const u=(s-w.D[i-1])/(w.D[i]-w.D[i-1]||1);return[mix(w.P[i-1][0],w.P[i][0],u),mix(w.P[i-1][1],w.P[i][1],u)]},near=(w,x,y,from=0)=>{let bd=1e9,bs=0;for(let i=1;i<w.P.length;i++){const a=w.P[i-1],b=w.P[i],l=w.D[i]-w.D[i-1]||1,u=cl(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l/l),d=hyp(a[0]+(b[0]-a[0])*u-x,a[1]+(b[1]-a[1])*u-y)+(w.D[i]<from-400?300:0);if(d<bd-1){bd=d;bs=w.D[i-1]+l*u}}return bs};

/* something made of shadow has caught us: it eats from the flame. Without a flame there is nothing left to eat but us */
function bite(x,y,amt=.42){if(inv>0||!live||env.god())return false;const b=env.ball();inv=1.7;if(fuel<=.03){env.kill({k:'shade'});return true}fuel=Math.max(0,fuel-amt);rig.flick=1;const dx=b.x-x,dy=b.y-y,d=hyp(dx,dy)||1;b.vx=dx/d*430;b.vy=dy/d*430;b.still=0;rig.kick(dx/d*500,-200);env.shake(.55);env.wave(b.x,b.y,8,150,[120,110,170]);puff(b.x,b.y,16);
  snd((k,t)=>{k.slide(420,70,t,.5,.26,'triangle');k.air(t,.45,.3,1800,260,.01);k.bass(-31,t,.5,.16,3)});say_('bite',{w:'blue',p:'scared',s:'เงากินไฟเราไป! ไปเติมที่โคมจุดเซฟ ถ้าไฟหมดแล้วโดนอีก จบนะ'});return true}
const puff=(x,y,n,c='#000')=>{if(env.quiet())return;for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(30,210);fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rnd(.3,.9),z:rnd(3,9),c})}};
const spark=(x,y,n,up=1)=>{if(env.quiet()||calm)return;for(let i=0;i<n;i++)fx.push({x:x+rnd(-4,4),y,vx:rnd(-50,50),vy:-rnd(40,170)*up,t:rnd(.3,.8),z:rnd(2,4),c:'#ffc35a',g:220,lit:1})};
function say_(id,l){if(told.has(id)||!live||env.busy())return;told.add(id);env.quick(l)}
const gesture=(g,t,dir)=>{gest=g;gestT=t;if(dir)gdir=dir};

/* ---------- the clock of the maze: everything that walks ---------- */
function step(dt,b){T_=env.time();if(inv>0)inv-=dt;const moved=env.moved();
  /* lanterns: whoever touches one has light again */
  for(const p of L.posts){if(p.cp&&p.cp.on&&!p.on||p.big&&!p.on&&B&&B.on&&!B.done&&hyp(b.x-p.x,b.y-p.y)<52){p.on=1;p.u=0;fuel=1;if(live){gesture('up',1.5);spark(p.x,p.y-16,16);env.wave(p.x,p.y,8,p.r,[255,190,90]);snd((k,t)=>{k.air(t,.4,.22,500,4200,.02);[0,7,12,16].forEach((n,i)=>k.bell(n+(p.big?B.n*2:0),t+.06+i*.07,.07,(i-1.5)*.3))});if(p.big){env.light(p.x,p.y);B.n=L.more.filter(q=>q.on).length;env.say(B.n+'/5',p.x,p.y-70);if(B.n===1)say_('b1',{w:'blue',p:'cheer',s:'จุดติดแล้ว! จุดให้ครบห้าใบ เงาจะได้ไม่มีที่ยืน'})}}}}
  if(moved&&has&&!auto)fuel=Math.max(0,fuel-dt/88*(1+5*low_(b)));
  /* shadow slabs close again, but never on somebody */
  for(const e of L.umbs)if(e.gone>0){const was=e.gone;e.gone-=dt;if(e.gone<=0){if(Math.abs(b.x-e.x)<e.hw+b.r+4&&Math.abs(b.y-e.y)<e.hh+b.r+4)e.gone=.05;else if(live&&env.seen(e.x,e.y,0))snd((k,t)=>k.thump(t,.35,90))}}
  if(auto)return;
  for(const e of L.clings)clingStep(e,dt,b);for(const e of L.nobs)nobStep(e,dt,b);if(tail)tailStep(dt,b,moved);if(thief)thiefStep(dt,b);if(B)bossStep(dt,b)}
/* how much wind there is at the ball, 0..1; what it does to the lamp is in frame() */
const low_=b=>{for(const e of L.winds)if(Math.abs((b.x-e.x)*e.dx+(b.y-e.y)*e.dy)<e.hw&&Math.abs((b.x-e.x)*e.nx+(b.y-e.y)*e.ny)<e.hh)return env.clear(b.x,b.y,b.x-e.fx*.14,b.y-e.fy*.14)?1:.15;return 0};
function clingStep(e,dt,b){if(e.gone>0){e.gone-=dt;e.ext*=Math.exp(-dt*6);if(e.gone<=0)e.heat=0;grow(e);return}const d=hyp(b.x-e.hx,b.y-e.hy),sees=d<e.far+40&&env.clear(e.hx+e.sx*14,e.hy+e.sy*14,b.x,b.y)&&!home(b.x,b.y)&&!env.dead();e.see+=((sees?1:0)-e.see)*(1-Math.exp(-dt*(sees?3:2)));
  const l=lit(e.X,e.Y),v=!sees?-150:e.heat>.05?0:l===2?-120:l===1?64:150,tx=b.x-e.hx,ty=b.y-e.hy,q=hyp(tx,ty)||1;e.ext=cl(e.ext+v*dt,0,Math.min(e.far,q));if(sees&&e.ext>6){const a=Math.atan2(ty,tx),o=e.a===undefined?a:e.a;e.a=o+wrap(a-o)*(1-Math.exp(-dt*3.4))}else if(e.a===undefined||e.ext<6)e.a=Math.atan2(e.sy,e.sx);grow(e);
  if(e.ext>20&&hyp(b.x-e.X,b.y-e.Y)<b.r+15&&bite(e.X,e.Y)){e.gone=6}}
const grow=e=>{let x=Math.cos(e.a??0),y=Math.sin(e.a??0),d=e.ext;e.X=e.hx+x*d;e.Y=e.hy+y*d};
function nobStep(e,dt,b){const q=e.ux*(b.x-e.x)+e.uy*(b.y-e.y),d=hyp(b.x-e.X,b.y-e.Y);if(e.gone>0){e.gone-=dt;e.up=Math.max(0,e.up-dt*3);if(e.gone<=0){if(d<e.R+70)e.gone=.3;else{e.s=0;e.heat=0}}return}
  const sees=d<560&&env.clear(e.X,e.Y,b.x,b.y);e.up=cl(e.up+dt*(sees||d<700?1.6:-.6));const beamed=e.heat>.02;if(sees&&!beamed&&!env.dead())e.s=Math.min(e.back,e.s+dt*(home(b.x,b.y)?0:42));else if(beamed||!sees)e.s=Math.max(0,e.s-dt*70);const z=q<0?-1:1;e.X=e.x+e.ux*e.s*z;e.Y=e.y+e.uy*e.s*z;
  if(sees)say_('nob',{w:'blue',p:'scared',s:'มีคนยืนขวางทางอยู่… เล็งไฟใส่มันค้างไว้จนมันหาย แล้วรีบผ่าน'});
  if(d<e.R*.9+b.r&&e.up>.7&&bite(e.X,e.Y)){const X=e.ux*z,Y=e.uy*z;b.vx=X*480;b.vy=Y*480}}
/* our shadow: where we were, a while ago */
function tailStep(dt,b,moved){const q=tail,P=q.P;if(!moved||env.dead())return;if(!P.length||hyp(P.at(-1)[1]-b.x,P.at(-1)[2]-b.y)>5)P.push([T_,b.x,b.y]);if(q.gone>0){q.gone-=dt;if(q.gone<=0){q.on=0;const keep=P.at(-1);q.P=[keep]}return}
  if(!q.on){if(P.length>1&&T_-P[0][0]>q.gap&&hyp(b.x-P[0][1],b.y-P[0][2])>60){q.on=1;q.i=0;q.x=P[0][1];q.y=P[0][2];q.u=0;q.hold=0}return}
  const beamed=beam(q.x,q.y,26),d=hyp(b.x-q.x,b.y-q.y);q.heat=cl((q.heat||0)+(beamed?0:-dt*.8));let v=beamed?0:mix(150,330,cl((P.length-q.i-26)/60));const n=P[Math.min(P.length-1,q.i+1)];if(home(n[1],n[2]))v=0;/* lit places are ours */
  while(v>0&&q.i<P.length-1){const a=P[q.i+1],l=hyp(a[1]-q.x,a[2]-q.y),m=v*dt;if(l>m){q.x+=(a[1]-q.x)/l*m;q.y+=(a[2]-q.y)/l*m;break}q.x=a[1];q.y=a[2];q.i++;dt-=l/v;if(dt<=0)break}
  if(q.i>300){P.splice(0,q.i-20);q.i=20}q.open+=((d<330?1:0)-q.open)*.06;if(d<250)say_('tail',{w:'blue',p:'scared',s:'อย่าหันไปนะ… เงานายเดินช้ากว่านาย มันเดินซ้ำทางเดิม ห้ามหยุดนาน'});
  if(d<b.r+17&&q.i>=1&&bite(q.x,q.y)){q.gone=3.2;q.on=0}}
/* somebody has the lamp, and it is not us: its light goes before us */
function thiefStep(dt,b){const q=thief,w=q.W;q.t+=dt;if(q.out){if(hyp(b.x-q.x,b.y-q.y)<48&&q.t>.4){has=true;thief=null;fuel=1;rig.put(q.x,q.y-60);rig.kick(200,0);gesture('up',2);spark(q.x,q.y,26);env.wave(q.x,q.y,8,360,[255,190,90]);snd((k,t)=>[0,4,7,12,16,19].forEach((n,i)=>k.bell(n,t+i*.07,.08,(i-2)*.25)));env.say('ได้โคมคืน!',q.x,q.y-70);env.quick({w:'blue',p:'cheer',s:'ได้โคมคืนแล้ว! ว่าแต่… มันแค่อยากรู้หรือเปล่านะว่าถือไฟแล้วรู้สึกยังไง'})}return}
  const me=near(w,b.x,b.y,q.me||0);q.me=me;const want=me+330,stop=w.all-T*9;q.v+=((cl((want-q.s)*3,0,560))-q.v)*(1-Math.exp(-dt*5));q.s=Math.min(stop,q.s+q.v*dt);const p=along(w,q.s);q.x=p[0];q.y=p[1];if(q.s>=stop-2&&me>stop-330){q.out=1;q.t=0;snd((k,t)=>{k.slide(700,140,t,.5,.16,'triangle');k.bell(-5,t+.35,.14,0)});puff(q.x+20,q.y,20)}}

/* ================= the last one ================= */
const set=(s,o)=>{B.st=s;B.t=0;B.arm=s==='arm'||s==='strike'?B.arm:null;Object.assign(B,o)};
function bossStep(dt,b){const S=B;S.t+=dt;if(!S.on){if(live&&b.x>9.6*T&&!env.busy()){S.on=1;env.shut(L.gate);env.light(11*T,0);S.x=b.x+70;S.y=b.y+34;env.nobodyTalk(()=>set('rise'))}return}
  const n=S.n,sz=[3.3,3,2.7,2.35,2,1.2][n],far=(x,y,v)=>{const dx=x-S.x,dy=y-S.y,d=hyp(dx,dy)||1,m=Math.min(d,v*dt);S.x+=dx/d*m;S.y+=dy/d*m;return d-m};S.look=[cl((b.x-S.x)/260,-1,1),cl((b.y-S.y)/260,-1,1)];S.open+=((S.st==='daze'?.3:1)-S.open)*(1-Math.exp(-dt*8));S.s+=((S.st==='end'?S.s:sz)-S.s)*(1-Math.exp(-dt*2.4));
  if(n>=5&&S.st!=='end'){set('end');S.done=1;env.shake(.7);env.wave(21*T,0,8,900,[255,200,110]);snd((k,t)=>{k.pad([-24,-12,-5,0,4],t,4.5,.12,1400);[0,4,7,12,16,19,24].forEach((q,i)=>k.bell(q,t+.3+i*.12,.08,(i-3)*.22))})}
  switch(S.st){
   case'rise':far(21*T,-1.2*T,260);if(S.t>2){set('roam');env.quick({w:'blue',p:'point',s:'ไฟรวมทุกทิศเมื่อไร เงาก็ไม่มีที่ยืน! แตะโคมทั้งห้าใบให้ติด'})}break;
   case'roam':{/* he keeps to the side that is dark */const a=Math.atan2(S.y-b.y,S.x-b.x)+.5*Math.sin(T_*.7);far(cl(b.x+Math.cos(a)*330,10.5*T,31.5*T),cl(b.y+Math.sin(a)*330,-7.6*T,7.6*T),120+18*n);if(S.t>(n>2?1.1:1.7)&&!env.dead()){S.i++;const on=L.more.filter(p=>p.on);if(S.i%3===0&&on.length){on.sort((p,q)=>hyp(q.x-b.x,q.y-b.y)-hyp(p.x-b.x,p.y-b.y));set('snuff',{to:on[0],put:0})}else{S.twice=n>2?1:0;set('arm',{arm:{x:b.x,y:b.y,p:0}})}}break}
   case'arm':{const A=S.arm;if(S.t<.62){A.x+=(b.x+b.vx*.1-A.x)*(1-Math.exp(-dt*9));A.y+=(b.y+b.vy*.1-A.y)*(1-Math.exp(-dt*9))}A.p=sg(S.t,0,.95);const a=Math.atan2(A.y-S.y,A.x-S.x);A.a=a;if(S.t>.95){A.l=reachOut(S.x,S.y,a);set('strike',{arm:A});snd((k,t)=>{k.air(t,.3,.34,300,3200,.01);k.slide(160,46,t,.34,.3)});env.shake(.3)}break}
   case'strike':{const A=S.arm,u=sg(S.t,0,.14)*(1-sg(S.t,.3,.5)),X=S.x+Math.cos(A.a)*A.l*u,Y=S.y+Math.sin(A.a)*A.l*u;A.u=u;if(u>.2&&S.t<.34&&segD(b.x,b.y,S.x,S.y,X,Y)<b.r+15)bite(S.x,S.y);if(S.t>.52){if(S.twice){S.twice=0;set('arm',{arm:{x:b.x,y:b.y,p:0}});S.t=.3}else set('roam')}break}
   case'snuff':{const p=S.to;if(!p.on){set('roam');break}const d=far(p.x,p.y-10,250);if(d<8){S.put+=dt/2.7;say_('snuff',{w:'blue',p:'scared',s:'มันกำลังจะดับไฟ! เล็งแสงใส่มันเร็ว!'});if(S.put>=1){p.on=0;S.n=L.more.filter(q=>q.on).length;puff(p.x,p.y,18,'#4a4458');snd((k,t)=>{k.air(t,.6,.24,2600,300,.01);k.slide(300,90,t,.5,.14)});set('roam',{sm:1})}}break}
   case'daze':if(S.t>2.3)set('roam');break;
   case'end':{/* there is light from every side. He gets small, and comes to the only place where a shadow can still be */S.s=mix(1.2,.62,out(sg(S.t,.3,2.2)));if(S.t>1.2)far(b.x+14,b.y+12,420);if(S.t>2.6){L.exit.y=0;L.exit.s=out(sg(S.t,2.6,3.5))}if(S.t>3.6&&L.exit.s!==undefined){delete L.exit.s;env.quick({w:'nobody',s:'…ขออยู่ข้างหลังนายเหมือนเดิมได้ไหม'})}break}}
  S.sm=Math.max(0,S.sm-dt*.5);if(S.st!=='end'&&S.st!=='rise'&&S.st!=='daze'&&hyp(b.x-S.x,b.y-S.y)<22*S.s*1.3+b.r)bite(S.x,S.y)}
function reachOut(x,y,a){let d=40;while(d<900&&openAt(L,x+Math.cos(a)*d,y+Math.sin(a)*d))d+=12;return Math.max(d,120)}

/* ================= one picture ================= */
/* where the hand wants to be: up and to one side of the ball, on the side where there is room */
function place(b){const free=(ox,oy)=>openAt(L,b.x+ox,b.y+oy)&&env.clear(b.x,b.y,b.x+ox,b.y+oy),am=L.optic&&env.aim(),want=/* where glass has to be hit, the lamp is held out in front */am&&am.p>.06&&Math.abs(am.dx)>.25?Math.sign(am.dx):b.vx>140?-1:b.vx<-140?1:side;for(const s of side===want?[side,-side]:[want,side]){if(free(s*52,0)&&free(s*36,-20)){side=s;break}}let x=36*side;if(!free(x+side*14,0))x=free(0,-46)?0:x*.4;let y=-52;if(!openAt(L,b.x+x,b.y+y-10)){y=-14;while(y>-52&&openAt(L,b.x+x,b.y+y-14))y-=4}return[b.x+x,b.y+y]}
function frame(real,b,W){if(!ON())return;now+=real;const aim=env.aim(),dt=Math.min(real,.05),want=aim&&aim.p>.06&&has?1:0;dusk=cl(dusk+dt/(live?1.5:.2));T_=env.time();
  show+=(fuel-show)*(1-Math.exp(-dt*3));cone+=(want-cone)*(1-Math.exp(-dt*(want?8:6)));if(want){const a=Math.atan2(aim.dy,aim.dx);ca=cone<.1?a:ca+wrap(a-ca)*(1-Math.exp(-dt*26))}beatK+=(env.beat()-beatK)*(1-Math.exp(-dt*14));
  /* wind: what the corridor does, as a speed of the air */let wx=0,wy=0;for(const e of L.winds){const a=(rig.lx-e.x)*e.dx+(rig.ly-e.y)*e.dy,c=(rig.lx-e.x)*e.nx+(rig.ly-e.y)*e.ny;if(Math.abs(a)<e.hw&&Math.abs(c)<e.hh){const k=(1.15+.5*Math.sin(now*2.3)+.3*Math.sin(now*5.9+1))*low_({x:rig.lx,y:rig.ly});wx+=e.fx*k;wy+=e.fy*k}}wind[0]+=(wx-wind[0])*(1-Math.exp(-dt*6));wind[1]+=(wy-wind[1])*(1-Math.exp(-dt*6));
  if(thief){const q=thief;rig.step(dt,q.x+(q.out?0:-20),q.y-(q.out?66:58),{k:q.out?6:11})}
  else{const p=place(b),e=1-Math.exp(-dt/.16);lead[0]+=(b.vx*.05-lead[0])*e;lead[1]+=(b.vy*.05-lead[1])*e;if(!env.dead())rig.step(dt*(aim?.6:1),p[0]+lead[0],p[1]+lead[1],{wind,rock:(x,y,r)=>solid(L,x,y,r),ring:v=>{ringT=.3;snd((k,t)=>{const q=cl(v/1100);k.bell(26+rnd(-1,1),t,.02+.07*q,0);k.bell(31.4,t+.004,.01+.04*q,0);k.air(t,.05,.06*q,5200,3000,.002)})}});else rig.step(dt,rig.hx,rig.hy,{wind})}
  /* the light itself never stands in the rock: it is drawn back to where the ball can see it */if(has){let u=1;while(u>.05&&!env.clear(b.x,b.y,b.x+(rig.lx-b.x)*u,b.y+(rig.ly-b.y)*u))u-=.12;if(u<1){rig.lx=b.x+(rig.lx-b.x)*u;rig.ly=b.y+(rig.ly-b.y)*u}}
  mothFrame(dt,b);if(!real)return;
  /* what the beam rests on gets warm. In real time: the maze runs slowly while one aims */
  let hum=0;const warm=(e,x,y,r,s)=>{if(beam(x,y,r)){e.heat=Math.min(1.01,e.heat+dt/s);hum=Math.max(hum,e.heat);return true}e.heat=Math.max(0,e.heat-dt*1.4);return false};
  for(const e of L.umbs)if(e.gone<=0&&env.seen(e.x,e.y,300)){const px=cl(rig.lx,e.x-e.hw,e.x+e.hw),py=cl(rig.ly,e.y-e.hh,e.y+e.hh);let hit=warm(e,px,py,26,.55);if(e.heat>=1){openUp(e);puff(e.x,e.y,22);poof(e.x,e.y)}}
  for(const e of L.clings)if(e.gone<=0&&(warm(e,e.X,e.Y,24,.5)||1)&&e.heat>=1){puff(e.X,e.Y,14);poof(e.X,e.Y);e.gone=7;e.heat=0}
  for(const e of L.nobs)if(e.gone<=0&&e.up>.5&&(warm(e,e.X,e.Y,e.R*.7,.8)||1)&&e.heat>=1){puff(e.X,e.Y,34);poof(e.X,e.Y);e.gone=3.4;e.heat=0}
  if(tail&&tail.on&&beam(tail.x,tail.y,26)){tail.heat=(tail.heat||0)+dt/.8;hum=Math.max(hum,tail.heat);if(tail.heat>=1){puff(tail.x,tail.y,18);poof(tail.x,tail.y);tail.gone=4;tail.on=0;tail.heat=0}}
  if(B&&B.on&&['roam','arm','snuff'].includes(B.st)){warm(B,B.x,B.y,24*B.s,.75);if(B.heat>=1){B.heat=0;set('daze');poof(B.x,B.y);puff(B.x,B.y,26);env.shake(.35)}}
  rayP=null;if(L.optic&&cone>.5)rays(dt,v=>hum=Math.max(hum,v));else for(const e of L.rcvs)if(!e.on)e.heat=Math.max(0,e.heat-dt*1.2);
  /* the hand: what it knows, it shows */if(gestT>0&&(gestT-=dt)<=0)gest='';const still=hyp(b.vx,b.vy)<40&&!aim&&!env.busy()&&!env.dead();idle=still?idle+dt:0;if(idle>2.4&&has&&!B&&gestT<=0){const g=heading(b);if(g)gesture('point',.4,g)}
  let nr=1e9;for(const e of L.clings)if(e.gone<=0&&e.ext>10)nr=Math.min(nr,hyp(e.X-b.x,e.Y-b.y));for(const e of L.nobs)if(e.gone<=0&&e.up>.3)nr=Math.min(nr,hyp(e.X-b.x,e.Y-b.y)-e.R);if(tail&&tail.on)nr=Math.min(nr,hyp(tail.x-b.x,tail.y-b.y));if(B&&B.on&&!B.done)nr=Math.min(nr,hyp(B.x-b.x,B.y-b.y)-90);tremble+=(cl(1.25-nr/260)-tremble)*(1-Math.exp(-dt*5));
  low+=((fuel<.22&&has?1:0)-low)*(1-Math.exp(-dt*4));if(ringT>0)ringT-=dt;
  for(const p of L.posts)p.u=cl((p.u||0)+(p.on?dt*2.2:-dt*3));for(const q of fx){q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.exp(-dt*2.5);q.vy=q.vy*Math.exp(-dt*2.5)+(q.g||0)*dt*-.2}fx=fx.filter(q=>q.t>0).slice(-160);
  ambience(dt,hum)}
const poof=(x,y)=>snd((k,t)=>{k.air(t,.5,.22,900,5200,.02);k.bell(16,t,.05,-.2);k.bell(23,t+.07,.04,.2)});
let warmT=0;function ambience(dt,hum){/* a drop somewhere, a stone; and the glass sings while it works */if((humT-=dt)<0&&live){humT=rnd(3.5,9);const p=rnd(-.8,.8);snd((k,t)=>{if(Math.random()<.65){const n=rnd(8,20)|0;k.pop(n,t,.035,p);k.pop(n-5,t+.19,.016,-p)}else k.air(t,.9,.03,300,160,.3)})}
  if(hum>.05&&(warmT-=dt)<0){warmT=.07;snd((k,t)=>k.pluck(-5+hum*19,t,.022+.03*hum,.18,rnd(-.3,.3),.4))}
  if(low>.5&&has&&(now%1.1)<dt)snd((k,t)=>{k.air(t,.08,.07,1400,700,.01)})}
/* which way the maze goes from here */
function heading(b){const w=L.way||(L.way=walk(L)),s=near(w,b.x,b.y),p=along(w,s+150),dx=p[0]-b.x,dy=p[1]-b.y,d=hyp(dx,dy);return d>30?[dx/d,dy/d]:null}
/* a single ray down the middle of the beam, for glass: it goes on from mirror to mirror */
function rays(dt,tell){const M=L;let x=rig.lx,y=rig.ly,dx=Math.cos(ca),dy=Math.sin(ca),left=1500;const P=[[x,y]];let got=null,last=null,bent=0;const S=Dark.seg(M,x,y,1500,T_,true);
  for(let k=0;k<4&&left>0;k++){let m=Dark.cast(x,y,dx,dy,S,left),what=null;for(const e of L.ents)if(e.k==='saw'){const[a,c]=sawAt(e,T_),wx=a-x,wy=c-y,u=wx*dx+wy*dy,q=Math.abs(wx*dy-wy*dx);if(u>0&&q<e.r*.9){const t=u-Math.sqrt(e.r*e.r*.81-q*q);if(t>0&&t<m){m=t;what=null}}}
    for(const e of L.mirs){if(e===last)continue;const cx=e.mx*dx+e.my*dy;if(cx>-.04)continue;const t=((e.x-x)*e.mx+(e.y-y)*e.my)/cx;if(t<=2||t>m+14)continue;const X=x+dx*t,Y=y+dy*t;if(Math.abs((X-e.x)*-e.my+(Y-e.y)*e.mx)<e.len/2){m=t;what=e}}
    for(const e of L.rcvs){const wx=e.x-x,wy=e.y-y,u=wx*dx+wy*dy,q=Math.abs(wx*dy-wy*dx);if(u>0&&q<e.r+7&&u-10<m){m=u-4;what=e}}
    x+=dx*m;y+=dy*m;P.push([x,y]);left-=m;if(what&&what.k==='mir'){const q=2*(dx*what.mx+dy*what.my);dx-=q*what.mx;dy-=q*what.my;x+=dx*2;y+=dy*2;last=what;bent=1;what.gl=1;continue}got=what;break}
  for(const e of L.rcvs){if(e.on)continue;if(e===got){e.heat+=dt/.7;tell(e.heat);if(e.heat>=1){e.on=1;env.open(e.door);env.burst(e.x,e.y,14,2,.8);snd((k,t)=>[0,7,12,19,24].forEach((n,i)=>k.bell(n,t+i*.06,.07,(i-2)*.2)))}}else e.heat=Math.max(0,e.heat-dt*1.2)}
  rayP=P}
/* moths: each one is led by what shines most. A lit post is as good as a lamp, and it does not run away */
function mothFrame(dt,b){let n=0,all=0;const sp=rig.sp;for(const e of L.moths){const near_=has&&hyp(e.f[0].x-rig.lx,e.f[0].y-rig.ly)<900;if(!near_&&!env.seen(e.x,e.y,500))continue;const beamEnd=cone>.6?[rig.lx+Math.cos(ca)*Math.min(330,beamR()*.5),rig.ly+Math.sin(ca)*Math.min(330,beamR()*.5)]:null;
    for(const m of e.f){let tx=e.x,ty=e.y,pull=5,pst=null;for(const p of L.posts)if(p.on&&hyp(p.x-m.x,p.y-m.y)<360){pst=p;break}const dl=hyp(rig.lx-m.x,rig.ly-m.y),see=has&&dl<(m.on?700:370)&&env.clear(m.x,m.y,rig.lx,rig.ly);if(m.off>0)m.off-=dt;
      if(m.home){tx=m.home.x+m.ax*1.2;ty=m.home.y-10+m.ay*.6;m.on=0;if(!m.home.on)m.home=null}else if(pst&&!m.on){m.home=pst}else if(see&&beamEnd&&!calm){tx=beamEnd[0]+m.ax*3;ty=beamEnd[1]+m.ay*3-50;m.on=0;pull=7}else if(see&&m.off<=0){tx=rig.lx+m.ax*.55;ty=rig.ly-6+m.ay*.55-8;pull=dl<60?22:8;m.on=dl<46?1:m.on}else m.on=0;
      /* hard swings throw them off */if(m.on){if(sp>640&&Math.random()<dt*16){m.on=0;m.off=rnd(6,10);m.vx+=rig.bvx*.7;m.vy+=rig.bvy*.5-160}if(pst&&Math.random()<dt*3){m.on=0;m.home=pst}}
      const j=m.on?60:260;m.vx+=((tx-m.x)*pull*(m.on?6:1)-m.vx*(m.on?14:3.2)+Math.sin(now*7+m.ph)*j+rnd(-j,j))*dt;m.vy+=((ty-m.y)*pull*(m.on?6:1)-m.vy*(m.on?14:3.2)+Math.cos(now*9+m.ph*2)*j+rnd(-j,j))*dt;const v=hyp(m.vx,m.vy),mx=m.on?900:330;if(v>mx){m.vx*=mx/v;m.vy*=mx/v}m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.on)n++}
    all=Math.max(all,e.f.length)}
  cover+=(cl(n/9)-cover)*(1-Math.exp(-dt*5));if(n>4){say_('moth',{w:'blue',p:'look',s:'แมงเม่า! แกว่งโคมแรง ๆ ให้มันหลุด หรือเล็งไฟล่อไปทางอื่น'})}}

/* ================= the pictures ================= */
/* on the ground, before anything stands on it. c: colour of chalk and rails */
function floor(x,col,ok){const ink=`rgba(${col[1].map(v=>v|0).join()},`;for(const d of L.dec){if(d.k==='rail'){const l=d.b-d.a,nx=-d.dy,ny=d.dx;if(!env.box(Math.min(d.x+d.dx*d.a,d.x+d.dx*d.b)-60,Math.min(d.y+d.dy*d.a,d.y+d.dy*d.b)-60,Math.max(d.x+d.dx*d.a,d.x+d.dx*d.b)+60,Math.max(d.y+d.dy*d.a,d.y+d.dy*d.b)+60))continue;const P=(u,v)=>[d.x+d.dx*u+nx*v,d.y+d.dy*u+ny*v];x.lineCap='butt';x.strokeStyle='rgba(84,46,26,.62)';x.lineWidth=13;x.beginPath();for(let u=d.a+12,i=0;u<d.b-6;u+=32,i++){if(h1(i+d.sd)<.13)continue;const q=(h1(i*3+d.sd)-.5)*7,a=P(u+q,-37),b=P(u-q,37);x.moveTo(...a);x.lineTo(...b)}x.stroke();for(const[c,w]of[['rgba(20,12,16,.75)',8],['rgba(190,160,150,.55)',3.4]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(const v of[-24,24]){x.moveTo(...P(d.a,v));x.lineTo(...P(d.b,v))}x.stroke()}x.lineCap='round'}
    else if(d.k==='turn'){if(!env.seen(d.x,d.y,90))continue;x.fillStyle='rgba(60,34,26,.6)';x.beginPath();x.arc(d.x,d.y,58,0,TAU);x.fill();x.strokeStyle='rgba(190,160,150,.4)';x.lineWidth=4;x.stroke();x.beginPath();for(const v of[-20,20]){const c=Math.cos(d.a),s=Math.sin(d.a),q=Math.sqrt(54*54-400);x.moveTo(d.x-c*q-s*v,d.y-s*q+c*v);x.lineTo(d.x+c*q-s*v,d.y+s*q+c*v)}x.stroke()}
    else if(d.k==='chalk'||d.k==='ring'){if(!env.seen(d.x,d.y,230))continue;x.save();x.translate(d.x,d.y);x.rotate(d.a||0);x.strokeStyle=ink+'.42)';x.lineWidth=4;x.lineCap='round';chalk(x,d);x.restore()}}}
function chalk(x,d){const L_=(...p)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()},C=(a,b,r,s=0,e=TAU)=>{x.beginPath();x.arc(a,b,r,s,e);x.stroke()};const f=x.strokeStyle;
  if(d.k==='ring'){for(let i=0;i<5;i++){const a=-PI/2+i*TAU/5;C(Math.cos(a)*120,Math.sin(a)*120,15);L_([Math.cos(a)*100,Math.sin(a)*100],[Math.cos(a)*40,Math.sin(a)*40])}C(0,0,26);return}
  if(d.t==='us'){/* two of us hand in hand; the third stands a little behind */C(-26,0,17);C(22,0,17);L_([-9,2],[5,2]);for(const a of[-26,22]){L_([a-5,-4],[a-5,-1]);L_([a+5,-4],[a+5,-1]);C(a,2,7,.3,2.8)}x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.arc(62,7,21,0,TAU);x.fill();x.fillStyle=f;x.fillRect(54,1,4,6);x.fillRect(65,1,4,6)}
  else if(d.t==='sun'){C(0,0,20);for(let i=0;i<9;i++){const a=i*TAU/9;L_([Math.cos(a)*28,Math.sin(a)*28],[Math.cos(a)*40,Math.sin(a)*40])}L_([-30,34],[34,-36]);L_([-34,-30],[32,36])}
  else if(d.t==='hop'){x.rotate(Math.atan2(d.dy,d.dx));[[-90,0],[-54,-18],[-54,18],[-18,0],[18,-18],[18,18],[54,0]].forEach(([a,b])=>x.strokeRect(a-17,b-17,34,34))}
  else if(d.t==='spot'){for(let i=0;i<8;i++)C(0,0,30,i*TAU/8+.12,(i+1)*TAU/8-.12);x.globalAlpha=.6;for(const a of[-10,10]){x.beginPath();x.ellipse(a,0,5,9,0,0,TAU);x.stroke()}}
  else if(d.t==='arrow'){x.rotate(Math.atan2(d.dy,d.dx));L_([-40,0],[34,0]);L_([16,-16],[36,0],[16,16])}
  else{L_([-30,26],[-30,-8],[0,-34],[30,-8],[30,26],[-30,26]);x.strokeRect(-8,4,16,22);x.fillStyle=f;x.fillRect(-4,10,3,5);x.fillRect(3,10,3,5)}}
/* things that stand there and are lit like everything else */
function under(x,t){
  for(const c of L.crys){if(!env.seen(c.x,c.y,60))continue;const A=pal?['#8d6bff','#d9c6ff','#5a3bc4']:['#2fb8a8','#b8fff2','#1c6f78'];for(let i=0;i<c.n;i++){const o=(i-(c.n-1)/2)*15,h=17+15*h1(c.s+i*3),w=7+2*h1(c.s+i),a=(i-(c.n-1)/2)*.3,bx=c.x+c.ux*o,by=c.y+c.uy*o,ux=c.nx*Math.cos(a)+c.ux*Math.sin(a),uy=c.ny*Math.cos(a)+c.uy*Math.sin(a),px=-uy,py=ux;const q=(u,v)=>[bx+ux*u+px*v,by+uy*u+py*v],F=(col,...P)=>{x.fillStyle=col;x.beginPath();P.forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill()};F(A[0],q(-4,-w),q(h*.7,-w),q(h,0),q(h*.7,w),q(-4,w));F(A[1],q(-4,-w),q(h*.7,-w),q(h,0),q(h*.55,-w*.1),q(-4,-w*.2));F(A[2],q(-4,w*.45),q(h*.6,w*.45),q(h*.7,w),q(-4,w))}}
  for(const e of L.mirs)if(env.seen(e.x,e.y,120)){const tx=-e.my,ty=e.mx,h=e.len/2,P=(u,v)=>[e.x+tx*u+e.mx*v,e.y+ty*u+e.my*v],Q=(c,a,b,m,n)=>{x.fillStyle=c;x.beginPath();x.moveTo(...P(a,m));x.lineTo(...P(b,m));x.lineTo(...P(b,n));x.lineTo(...P(a,n));x.fill()};Q('#4a2f1c',-h-7,h+7,-5,9);Q('#c9822f',-h-3,h+3,-3,7);Q('#9fd6ff',-h+4,h-4,2,10);x.fillStyle='rgba(255,255,255,.75)';for(const u of[-h*.5,h*.2]){x.beginPath();x.moveTo(...P(u,10));x.lineTo(...P(u+14,10));x.lineTo(...P(u+6,2));x.lineTo(...P(u-8,2));x.fill()}if(e.gl>0){e.gl-=.06;x.strokeStyle=`rgba(255,246,210,${cl(e.gl)})`;x.lineWidth=4;x.beginPath();x.moveTo(...P(-h+4,10));x.lineTo(...P(h-4,10));x.stroke()}}
  for(const d of L.doors)if(d.bars&&env.seen(d.x,d.y,90+Math.max(d.hw,d.hh))){const v=d.hh>d.hw,len=(v?d.hh:d.hw)*2,o=d.open<.02?0:d.open,n=Math.round(len/30);x.strokeStyle='#1a1420';x.lineCap='round';for(const[c,w]of[['#1a1420',13],[d.want?'#ffe1a0':'#b9792f',7]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let i=0;i<n;i++){const a=-len/2+(i+.5)*len/n,z=(v?d.hw:d.hh)*(1-o)+.1;/* bars that stand across the way; they sink */x.moveTo(d.x+(v?-z:a),d.y+(v?a:-z));x.lineTo(d.x+(v?z:a),d.y+(v?a:z))}x.stroke()}if(o<.9){x.strokeStyle='#7c4a22';x.lineWidth=8*(1-o);x.beginPath();x.moveTo(d.x-(v?0:len/2),d.y-(v?len/2:0));x.lineTo(d.x+(v?0:len/2),d.y+(v?len/2:0));x.stroke()}}
  for(const e of L.winds)if(env.box(e.x-e.hw-e.hh,e.y-e.hw-e.hh,e.x+e.hw+e.hh,e.y+e.hw+e.hh)){const f=hyp(e.fx,e.fy),ux=e.fx/f,uy=e.fy/f,W=Math.abs(e.dx)*e.hw+Math.abs(e.nx)*e.hh,H=Math.abs(e.dy)*e.hw+Math.abs(e.ny)*e.hh,hz=Math.abs(ux)>.5,Ln=(hz?W:H)*2,Wd=(hz?H:W);x.lineCap='round';for(let i=0;i<22;i++){const s=h1(i*7+3),p=((t*(.55+.5*s)+h1(i))%1),u=-Ln/2+p*Ln,v=(h1(i*3+1)*2-1)*(Wd-14)+Math.sin(t*3+i)*8,l=40+60*s,a=Math.sin(p*PI)*.55;x.strokeStyle=`rgba(226,232,255,${a.toFixed(2)})`;x.lineWidth=2+2*s;x.beginPath();const X=e.x+ux*u-uy*v,Y=e.y+uy*u+ux*v;if(!openAt(L,X,Y))continue;x.moveTo(X,Y);x.quadraticCurveTo(X+ux*l*.5-uy*7*Math.sin(t*4+i),Y+uy*l*.5+ux*7*Math.sin(t*4+i),X+ux*l,Y+uy*l);x.stroke()}}}
/* a slab of shadow: rows of black that never keep still */
function slabArt(x,e,t){const g=e.gone>0?1-sg(e.gone,0,.7):1;if(g<=0){x.strokeStyle='rgba(150,140,210,.35)';x.lineWidth=2.5;x.setLineDash([4,12]);x.strokeRect(e.x-e.hw,e.y-e.hh,e.hw*2,e.hh*2);x.setLineDash([]);return}const k=g*(1-.45*e.heat),tk=Math.floor(t*10),hz=e.hw>e.hh,W=hz?e.hh:e.hw,N=Math.round((hz?e.hw:e.hh)*2/8),l=(hz?e.hw:e.hh)*2/N;for(const[c,z]of[['rgba(112,96,190,.75)',3],['#000',0]]){x.fillStyle=c;x.beginPath();for(let i=0;i<N;i++){const a=(hz?e.x-e.hw:e.y-e.hh)+i*l,o=(h2(i,tk,e.sd)-.5)*12,gap=e.heat>0&&h2(i,tk>>1,e.sd+5)<e.heat*.75||g<1&&h2(i,3,e.sd)>g;if(gap)continue;const w=(W+o)*k+z;hz?x.rect(a-z*.2,e.y-w,l+z*.4,w*2):x.rect(e.x-w,a-z*.2,w*2,l+z*.4)}x.fill()}}
function post(x,p,t,P2){const q=p.u||0,s=p.big?2.5:2.1,y=p.y-26*s/2.1;x.save();/* a stake with an arm, and a lantern on it that is waiting */x.fillStyle='#1a1420';x.fillRect(p.x-3.5*s,p.y-8*s,2.6*s,26*s);x.fillRect(p.x-3.5*s,p.y-9*s-10,13*s,2.4*s);x.fillStyle='#7c4a22';x.fillRect(p.x-3*s,p.y-7.5*s,1.5*s,25*s);x.fillRect(p.x-3*s,p.y-8.6*s-10,12*s,1.3*s);x.translate(p.x+5*s,p.y-7*s-10);x.rotate(Math.sin(t*1.3+p.x)*.07);Lamp.art(x,0,2*s,s,{t:t+p.x,fuel:q,beat:beatK,lean:0});x.restore()}

/* black, light, and then whatever is seen in spite of it */
function over(x,o){if(!ON())return;const{D,W,H,ox,oy,S,b,pn}=o,t=now;T_=env.time();pal=L.nt>6?1:0;const lev=env.level()*dusk*(env.kin()?.965:1);
  const fl=1+(calm?0:.02*Math.sin(t*11)+.014*Math.sin(t*17.3))+.05*beatK-.16*rig.flick,R=reachOf()*fl,RB_=beamR()*fl,lx=rig.lx,ly=rig.ly,lamp=has||thief;
  let s='';for(const d of L.doors)s+=d.open<.7&&!d.bars?1:0;for(const e of L.umbs)s+=e.gone<=0?1:0;Dark.begin(W,H,ox,oy,S);const lite=env.lite(),n=lite?2:4;/* two lights in one place do not blind: ours steps back a little beside a lantern */let shine=0;if(cone<.5)for(const p of L.posts)if(p.u)shine=Math.max(shine,p.u*cl(1.1-hyp(p.x-lx,p.y-ly)/p.r));
  if(lamp){const far=Math.max(R,cone>.03?RB_:0);Dark.shine({x:lx,y:ly,r:cone>.03?mix(R,RB_,cone):R,r0:R,p:1.06*(.55+.45*show)*(1-.5*shine),n,z:9,S:Dark.seg(L,lx,ly,far+40,T_),cone:cone>.03?{a:ca,w:mix(PI,CW,Math.sqrt(cone)),lo:mix(1,.3,cone)}:null})}
  if(lamp)Dark.warm(lx,ly,(cone>.03?mix(R,RB_*.8,cone):R)*.95,'255,128,36',.2+.1*show);
  for(const p of L.posts){if(!p.u||!env.seen(p.x,p.y,p.r))continue;const k=p.u,r=p.r*(.5+.5*k);if(k>=1)Dark.shine({x:p.x+8,y:p.y-16,r,p:.62*(1+.03*Math.sin(t*9+p.x)),n:lite?1:3,z:8,S:p.keep.sig===s&&p.keep.P?null:Dark.seg(L,p.x+8,p.y-16,r+40,T_,true),sig:s,keep:p.keep});else Dark.shine({x:p.x+8,y:p.y-16,r,p:.62*k,n:1,S:Dark.seg(L,p.x+8,p.y-16,r+40,T_,true)})}
  for(const p of L.posts)if(p.u&&env.seen(p.x,p.y,p.r))Dark.warm(p.x+8,p.y-16,p.r*.95,'255,128,36',.28*p.u);
  /* whatever burns by itself */
  for(const c of L.crys)if(env.seen(c.x,c.y,90))Dark.glow(c.x+c.nx*16,c.y+c.ny*16,74+6*Math.sin(t*1.3+c.s),pal?'128,84,255':'40,210,190',.5,.9);
  for(const g of L.gems)if(!g.got&&env.seen(g.x,g.y,100))Dark.glow(g.x,g.y,88+8*Math.sin(t*2.4+g.x),'255,206,110',.4,1.5);
  const ex=L.exit,es=ex.s??1;if(es>.02&&env.seen(ex.x,ex.y,280)){Dark.glow(ex.x,ex.y,250*es,null,.95);Dark.glow(ex.x,ex.y,190*es,'255,190,90',.22,0)}
  for(const e of L.ents){if(e.off>=1||!env.seen(e.x,e.y,Sight.reach(e)+90))continue;if(e.k==='beam'){const q=beamOn(e,T_);if(q>0){const m=Math.max(1,Math.round(e.half/70));for(let i=-m;i<=m;i++)Dark.glow(e.x+e.nx*e.half*i/m,e.y+e.ny*e.half*i/m,118,'255,40,80',.34,1.3)}else if(q<0)for(const i of[-1,1])Dark.glow(e.x+e.nx*e.half*i,e.y+e.ny*e.half*i,52,'255,40,80',.5*-q,1)}
    else if(e.k==='saw'){const[a,c]=sawAt(e,T_);Dark.glow(a,c,e.r+26,'255,96,50',.13,1.2)}else if(e.k==='mine'){const[a,c]=mineAt(e,T_),q=Math.max(0,Math.sin(T_*3+e.ph*9))**4;Dark.glow(a,c,62,'255,50,70',.1+.55*q,1)}
    else if(e.k==='rcv')Dark.glow(e.x,e.y,e.on?190:58+40*e.heat,'90,230,255',e.on?.35:.24+.4*e.heat,1.5);else if(e.k==='sp'&&e.per){const q=frac(T_/e.per+e.ph);if(q>.4&&q<.86)Dark.glow(e.x+e.sx*e.h*.4,e.y+e.sy*e.h*.4,Math.max(50,e.len*.6),'255,60,80',.22,.9)}}
  if(rayP){Dark.line(rayP,26,.5);Dark.line(rayP,12,.4)}
  const nl=hyp(b.vx,b.vy);if(!env.dead()||o.ghost)Dark.glow(b.x,b.y,b.r*(lamp&&has?3:4.6)+Math.min(40,nl*.03),has?null:'255,190,90',has?.95:.3,has?1:3);if(has&&!env.dead())Dark.shadow(lx,ly,b.x,b.y,b.r*.96,R*.9,.46);
  Dark.end(x,D,W,H,lev,'255,140,50',.085,env.dead()?null:[b.x,b.y,b.r*1.9]);
  /* ---- on top of the dark ---- */
  x.save();x.setTransform(D*S,0,0,D*S,ox*D,oy*D);x.lineJoin=x.lineCap='round';
  if(rayP){x.globalCompositeOperation='lighter';for(const[c,w]of[['rgba(255,170,70,.16)',20],['rgba(255,214,130,.35)',8],['rgba(255,248,224,.75)',2.4]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();rayP.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()}x.globalCompositeOperation='source-over'}
  if(lev>.3)warn(x,b,t,lx,ly);
  for(const e of L.umbs)if(env.seen(e.x,e.y,Math.max(e.hw,e.hh)+20))slabArt(x,e,t);
  for(const e of L.rcvs)if(env.seen(e.x,e.y,60))flowerArt(x,e,t);
  for(const p of L.posts)if(env.seen(p.x,p.y,90))post(x,p,t);
  for(const e of L.clings)if(env.seen(e.hx,e.hy,e.far+60))clingArt(x,e,b,t);
  for(const e of L.nobs)if(e.up>.02&&env.seen(e.X,e.Y,160)){const j=e.heat*4;Lamp.nobody(x,{x:e.X+rnd(-j,j),y:e.Y,s:e.R/(b.r*1.5)*out(e.up)*(1-.3*e.heat),fray:.7+e.heat,open:e.heat>.05?.35:1,look:[cl((b.x-e.X)/200,-1,1),cl((b.y-e.Y)/200,-1,1)]},b.r,t)}
  if(tail&&tail.on)Lamp.nobody(x,{x:tail.x,y:tail.y,s:.72,fray:.35+(tail.heat||0),open:tail.open,a:.95},b.r,t);
  if(thief&&!thief.out)Lamp.nobody(x,{x:thief.x+16,y:thief.y-4,s:1,fray:.5,open:1,smile:1,look:[-1,0]},b.r,t);
  if(B&&B.on)bossArt(x,b,t);
  eyes(x,b,t);
  /* the lantern, then those who sit on it */
  if(lamp&&(!env.dead()||thief)){const gl=x.createRadialGradient(lx,ly,0,lx,ly,64);gl.addColorStop(0,`rgba(255,190,90,${(.12+.22*show).toFixed(2)})`);gl.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=gl;x.fillRect(lx-64,ly-64,128,128);const j=tremble>.25&&!calm?(Math.floor(t*24)%2?1:-1)*tremble*1.6:0;rig.draw(x,{t,fuel:show*(1-.5*cover),beat:beatK*pn,hand:!thief,how:gest||(tremble>.9?'':low>.6?'':''),s:side<0?1:-1,dir:gdir,jx:j,face:L.boss&&B&&B.done?'hint':''});if(low>.4&&!thief){/* the other side of the glass is shielded by nothing: he cups it */}}
  for(const e of L.moths)for(const m of e.f)if(env.seen(m.x,m.y,10))mothArt(x,m,t);
  for(const q of fx){x.globalAlpha=Math.min(1,q.t*3);x.fillStyle=q.c;const z=q.z*(q.lit?1:.6+q.t);x.fillRect(Math.round(q.x-z/2),Math.round(q.y-z/2),z,z)}x.globalAlpha=1;
  x.restore()}
/* the signs */
function warn(x,b,t,lx,ly){x.save();for(const e of L.ents){if(e.off>=1||Math.abs(e.x-b.x)>1000||Math.abs(e.y-b.y)>1000||!env.seen(e.x,e.y,Sight.reach(e)))continue;const near_=cl(1.15-hyp(e.x-b.x,e.y-b.y)/820);if(near_<=0)continue;
    if(e.k==='sp'){const q=e.per?popOut(e,T_):1,n=Math.max(2,Math.round(e.len/27)),w=e.len/n,h=e.h*q;if(h>6)for(let i=0;i<n;i++){const a=-e.len/2+(i+.5)*w,z=h*(i%2?1:.86)-3,X=e.x+e.dx*a+e.sx*z,Y=e.y+e.dy*a+e.sy*z,g=near_*(.4+.6*Math.max(0,Math.sin(t*2.2+i*1.3+e.x)));x.fillStyle=`rgba(255,120,130,${g.toFixed(2)})`;x.fillRect(X-2,Y-2,4,4)}}
    else if(e.k==='saw'){const[a,c]=sawAt(e,T_);x.strokeStyle=`rgba(255,104,74,${(.7*near_).toFixed(2)})`;x.lineWidth=2.4;x.setLineDash([5,9]);x.lineDashOffset=-t*160;x.beginPath();x.arc(a,c,e.r*1.03,0,TAU);x.stroke();x.setLineDash([])}
    else if(e.k==='mine'){const[a,c]=mineAt(e,T_),g=(.25+.75*Math.max(0,Math.sin(T_*3+e.ph*9))**4)*near_;x.fillStyle=`rgba(255,160,160,${g.toFixed(2)})`;x.fillRect(a-3,c-3,6,6)}
    else if(e.k==='beam'&&beamOn(e,T_)>0){for(const[c,z]of[['rgba(255,46,99,.35)',18],['#ff2e63',7],['#fff',2.4]]){x.strokeStyle=c;x.lineWidth=z;x.beginPath();x.moveTo(e.x-e.nx*e.half,e.y-e.ny*e.half);x.lineTo(e.x+e.nx*e.half,e.y+e.ny*e.half);x.stroke()}}}
  for(const c of L.coins)if(!c.got&&env.seen(c.x,c.y,10)){const g=Math.max(0,Math.sin(t*1.9+c.x*.7+c.y))**10;if(g>.03){x.fillStyle=`rgba(255,226,140,${g.toFixed(2)})`;x.fillRect(c.x-2.5,c.y-2.5,5,5);x.fillRect(c.x-7,c.y-.8,14,1.6);x.fillRect(c.x-.8,c.y-7,1.6,14)}}x.restore()}
function flowerArt(x,e,t){const on=e.on||e.heat>.01,k=e.on?1:cl(e.heat);x.save();x.translate(e.x,e.y);x.rotate(t*(.2+.9*k));for(let i=0;i<6;i++){x.rotate(TAU/6);x.fillStyle=i%2?'#1b5f78':'#2a86a3';x.beginPath();x.moveTo(-6,-6);x.lineTo(0,-19-5*k);x.lineTo(6,-6);x.closePath();x.fill();if(k>0){x.fillStyle=`rgba(190,250,255,${(.85*k).toFixed(2)})`;x.beginPath();x.moveTo(-3,-7);x.lineTo(0,-16-5*k);x.lineTo(3,-7);x.closePath();x.fill()}}x.restore();x.fillStyle=e.on?'#f2ffff':'#9fe9ff';x.beginPath();x.arc(e.x,e.y,8+2*k,0,TAU);x.fill();x.strokeStyle='#0c2b3a';x.lineWidth=2.5;x.stroke();if(!e.on&&e.heat>.02){x.strokeStyle='#eaffff';x.lineWidth=4;x.beginPath();x.arc(e.x,e.y,33,-PI/2,-PI/2+TAU*cl(e.heat));x.stroke()}}
function mothArt(x,m,t){const f=Math.sin(t*34+m.ph*7)>0,z=2,a=m.on;x.fillStyle=a?'#3a2a1c':'#e8dcc2';const X=Math.round(m.x),Y=Math.round(m.y);if(f){x.fillRect(X-4*z/2-z,Y-z*2,z*1.6,z*2);x.fillRect(X+z,Y-z*2,z*1.6,z*2)}else{x.fillRect(X-4*z/2-z*.6,Y-z*.4,z*1.6,z*1.4);x.fillRect(X+z*.6,Y-z*.4,z*1.6,z*1.4)}x.fillStyle=a?'#1a120c':'#a98f6a';x.fillRect(X-z/2,Y-z,z,z*2.4)}
function clingArt(x,e,b,t){const k=e.gone>0?cl(1-e.gone/2):1,s=.52*(1-.35*e.heat),pud=20*k;/* where it is stuck: a stain on the wall */x.fillStyle='#000';x.beginPath();x.ellipse(e.hx+e.sx*5,e.hy+e.sy*5,Math.abs(e.sy)*(pud+12)+9,Math.abs(e.sx)*(pud+12)+9,0,0,TAU);x.fill();if(e.gone>1.2)return;const j=e.heat*3;if(e.ext<16){const o=e.see>.05?1:0;if(o){x.fillStyle=GLOW;for(const q of[-1,1])x.fillRect(e.hx+e.sx*9+e.sy*q*6-1.5,e.hy+e.sy*9+e.sx*q*6-2,3,(t*1.1+e.hx)%3<.12?1:4)}return}
  Lamp.nobody(x,{x:e.X+rnd(-j,j),y:e.Y+rnd(-j,j),s,fray:.5+e.heat,open:e.heat>.05?.3:1,tail:[e.hx,e.hy,13],look:[Math.cos(e.a),Math.sin(e.a)]},b.r,t);/* fingers */x.fillStyle='#000';const a=e.a;for(const q of[-.75,0,.75]){const l=15+3*Math.sin(t*6+q*5);for(let d=8;d<l+6;d+=4)x.fillRect(e.X+Math.cos(a+q)*d-2.5,e.Y+Math.sin(a+q)*d-2.5,5,5)}}
function bossArt(x,b,t){const S=B,A=S.arm,end=S.st==='end',k=S.st==='wait'?0:1;if(!k){/* he is talking: as tall as we are, and still fast to our feet */Lamp.nobody(x,{x:S.x,y:S.y-26,s:1.5,fray:.5,tail:[b.x,b.y+8,9],look:[-1,0],open:1},b.r,t);return}
  if(A&&S.st==='arm'){/* where the arm will go */const l=reachOut(S.x,S.y,A.a??0);x.strokeStyle=`rgba(0,0,0,${.35+.5*A.p})`;x.lineWidth=6+20*A.p;x.setLineDash([16,13]);x.lineDashOffset=-t*80;x.beginPath();x.moveTo(S.x,S.y);x.lineTo(S.x+Math.cos(A.a)*l,S.y+Math.sin(A.a)*l);x.stroke();x.strokeStyle=`rgba(222,216,255,${.2+.55*A.p})`;x.lineWidth=2.5;x.stroke();x.setLineDash([])}
  const sq=S.st==='daze'?1+.08*Math.sin(t*22):1;Lamp.nobody(x,{x:S.x,y:S.y,s:S.s*out(sg(S.st==='rise'?S.t:9,0,1.4)),fray:.9+S.heat,open:S.st==='daze'?.28:S.st==='arm'?.6:S.open,look:S.look,tail:S.st==='end'&&S.t<1.2||S.st==='rise'?[b.x,b.y]:null,smile:end&&S.t<3||S.sm>0,sx:sq},b.r,t);
  if(A&&S.st==='strike'&&A.u>0){x.fillStyle='#000';const l=A.l*A.u,c=Math.cos(A.a),s=Math.sin(A.a);for(let d=20;d<l;d+=8){const w=mix(21,9,d/l)*(1+.2*Math.sin(d*.07-t*20));x.fillRect(Math.round((S.x+c*d-w)/2)*2,Math.round((S.y+s*d-w)/2)*2,w*2,w*2)}for(const q of[-.5,-.17,.17,.5])for(let d=0;d<46;d+=6)x.fillRect(S.x+c*l+Math.cos(A.a+q)*d-5,S.y+s*l+Math.sin(A.a+q)*d-5,10-d*.1,10-d*.1)}
  if(S.st==='snuff'&&S.put>0){const p=S.to;x.strokeStyle='#eef0ff';x.lineWidth=5;x.beginPath();x.arc(p.x,p.y-10,58,-PI/2,-PI/2+TAU*(1-S.put));x.stroke()}
  if(S.heat>.03){x.strokeStyle='#ffcf6e';x.lineWidth=5;x.beginPath();x.arc(S.x,S.y,26*S.s+14,-PI/2,-PI/2+TAU*S.heat);x.stroke()}}
/* pairs of eyes, far off in the rock. They do nothing at all */
function eyes(x,b,t){if(L.nt<4||L.boss)return;const N=L.nt>=8?7:3,cell=430,bx=Math.round(b.x/cell),by=Math.round(b.y/cell);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const u=bx+i,v=by+j,q=h2(u,v,L.nt);if(q*25>N*1.6)continue;const X=(u+(h2(u,v,3)-.5)*.8)*cell,Y=(v+(h2(u,v,4)-.5)*.8)*cell;if(openAt(L,X,Y)||openAt(L,X+30,Y)||openAt(L,X-30,Y)||hyp(X-b.x,Y-b.y)<170||!env.seen(X,Y,20))continue;const c=(t*.13+q*40)%1;if(c>.42||(t*1.3+q*9)%2.7<.12)continue;const a=Math.min(1,c*9,(.42-c)*9),z=3+Math.round(q*40%2),dx=cl((b.x-X)*.02,-3,3);x.fillStyle=`rgba(222,226,255,${(.75*a).toFixed(2)})`;for(const k of[-1,1])x.fillRect(Math.round(X+k*z*1.7+dx-z/2),Math.round(Y-z/2),z,q*70%3<1?z*1.7:z)}}
/* for the last hall the eye goes back a little */
function cam(b,W,H,s){if(!B||!B.on||B.st==='wait')return null;const z=Math.min(.82,Math.max(.56,Math.min(W/(15*T),H/(15*T))/s)),x=mix(b.x,B.done?b.x:B.x,.3),y=mix(b.y,B.done?b.y:B.y,.3);return[x,y,z,3]}
return{setup(e){env=e},PIECES,SPEC,SEEDS,level,begin,again,step,frame,floor,under,over,cam,bite,beam,lit,
  touch(M,x,y,best){let c=null;for(const w of M.umbs){if(w.gone>0||Math.abs(x-w.x)>w.hw+best||Math.abs(y-w.y)>w.hh+best)continue;const dx=x-w.x,dy=y-w.y,ax=Math.abs(dx)-w.hw,ay=Math.abs(dy)-w.hh;let q;if(ax>0&&ay>0){const d=hyp(ax,ay);q={d,nx:ax/d*Math.sign(dx),ny:ay/d*Math.sign(dy)}}else q=ax>ay?{d:ax,nx:Math.sign(dx)||1,ny:0}:{d:ay,nx:0,ny:Math.sign(dy)||1};if(q.d<best){best=q.d;c=q;c.o=w}}return c},
  hit(z){if(z&&z.k==='umb'){z.sd=(z.sd+1)%999;snd((k,t)=>k.thump(t,.3,80));say_('umb',{w:'blue',p:'look',s:'แข็งเฉพาะตอนมืดนี่เอง เล็งไฟใส่มันค้างไว้แป๊บหนึ่งสิ'})}},
  quip:i=>QUIP[i],off(){L=null;live=false;B=null},get on(){return ON()},get L(){return L},get B(){return B},get rig(){return rig},get lamp(){return has},get bright(){/* how much light there is, for the song: 0 in the dark, 1 among lanterns */const n=L?L.posts.filter(p=>p.on).length:0;return cl(.35*show+(n?.25:0)+(B?B.n*.13:0))},
  get dusk(){return dusk},set dusk(v){dusk=v},get fuel(){return fuel},set fuel(v){fuel=v},get dbg(){return{fuel,show,cone,ca,cover,low,wind,tail,thief,rayP,fx,dusk,tremble,gest,told,setBoss:set}}}})();
/* ---------- what is said, in both languages ---------- */
const QUIP=(()=>{const _=(th,en)=>{EN[th]=en;return th},bl=(p,th,en)=>({w:'blue',p,s:_(th,en)});
Object.assign(EN,{'เงากินไฟเราไป! ไปเติมที่โคมจุดเซฟ ถ้าไฟหมดแล้วโดนอีก จบนะ':'A shadow ate some of our flame! Fill it up at a checkpoint lantern. If you are caught with no flame, it is over.','จุดติดแล้ว! จุดให้ครบห้าใบ เงาจะได้ไม่มีที่ยืน':'It burns! Light all five, and a shadow has nowhere left to stand.','มีคนยืนขวางทางอยู่… เล็งไฟใส่มันค้างไว้จนมันหาย แล้วรีบผ่าน':'Somebody is standing in the way… Keep the beam on him until he is gone, then hurry past.','อย่าหันไปนะ… เงานายเดินช้ากว่านาย มันเดินซ้ำทางเดิม ห้ามหยุดนาน':'Do not turn round… Your shadow is late. It walks exactly where you walked. Do not stop for long.','ได้โคมคืน!':'The lantern is back!','ได้โคมคืนแล้ว! ว่าแต่… มันแค่อยากรู้หรือเปล่านะว่าถือไฟแล้วรู้สึกยังไง':'We have the lantern back! But… maybe he only wanted to know what it is like to hold a light.','ไฟรวมทุกทิศเมื่อไร เงาก็ไม่มีที่ยืน! แตะโคมทั้งห้าใบให้ติด':'With light from every side a shadow cannot stand anywhere! Touch all five lanterns.','มันกำลังจะดับไฟ! เล็งแสงใส่มันเร็ว!':'He is putting out a light! Aim the beam at him, quick!','…ขออยู่ข้างหลังนายเหมือนเดิมได้ไหม':'…May I stay behind you, like before?','แมงเม่า! แกว่งโคมแรง ๆ ให้มันหลุด หรือเล็งไฟล่อไปทางอื่น':'Moths! Swing the lantern hard to shake them off, or lure them away with the beam.','แข็งเฉพาะตอนมืดนี่เอง เล็งไฟใส่มันค้างไว้แป๊บหนึ่งสิ':'It is only hard in the dark. Keep the beam on it for a moment.'});
return[bl('look','กดเล็งค้างไว้ ไฟจะรวมเป็นลำไปทางนั้น เห็นได้ไกลขึ้นเยอะเลย','Hold your aim, and the light becomes a beam in that direction. You will see much further.'),
 bl('look','เห็นเงาเลื่อยก่อนเห็นตัวเลื่อยอีก ดูเงาไว้ดี ๆ','You see the shadow of a blade before the blade. Watch the shadows.'),
 bl('point','แสงวิบ ๆ ตรงนั้นไม่ใช่เหรียญนะ นั่นปลายหนาม','Those red glints are not coins. They are the points of spikes.'),
 bl('scared','เมื่อกี้… เงานายขยับช้าไปนิดหนึ่งหรือเปล่า','Just now… did your shadow move a little late?'),
 bl('look','ได้ยินเสียงปีกไหม อะไรสักอย่างชอบไฟของเรามากเลย','Do you hear wings? Something likes our light very much.'),
 bl('scared','เงาที่เกาะกำแพงยืดตัวได้ ส่องไฟใส่ มันถึงจะปล่อย','Shadows on the walls can stretch. They let go when you shine on them.'),
 bl('point','กำแพงสีดำนั่นไม่ใช่หิน ลองส่องดูสิ','That black wall is not rock. Shine on it.'),
 bl('scared','มีตา… ในกำแพงก็มี ข้างหน้าก็มี','Eyes… in the walls, and in front of us.'),
 bl('point','ดอกแก้วนั่นชอบแสง ส่องให้โดน ถ้าโดนตรง ๆ ไม่ได้ก็ใช้กระจก','That glass flower loves light. Shine on it, and if you cannot reach it, use the mirror.'),
 bl('scared','ลมแรง! หลบหลังหินก่อน ไฟจะดับแล้ว แตะเบรกไว้ลมพัดไม่ไป','What a wind! Hide behind the stones or the flame goes out. While you brake, it cannot move you.'),
 bl('scared','โคมหาย! มีคนถือวิ่งไปข้างหน้า ตามแสงนั่นไป!','The lantern is gone! Somebody is running ahead with it. Follow that light!'),null]})();
Object.assign(EN,{'รับโคม':'The lantern','เงาเลื่อย':'Saw shadows','ประกายหนาม':'Red glints','เงาที่ตามช้า':'The late shadow','ฝูงแมงเม่า':'Moths','เงาเกาะ':'Clinging shadows','แผ่นเงา':'Slabs of shadow','เงามีตา':'Shadow with eyes','กระจกส่งแสง':'Mirror light','ลมดับไฟ':'The wind','โคมหาย':'The lantern is gone',
'เล็งค้างไว้ ไฟจะรวมเป็นลำ เห็นไกลขึ้น':'Hold your aim: the light becomes a beam and reaches further','ดูเงาให้ดี มันมาถึงก่อนใบเลื่อยเสมอ':'Watch the shadows. They always come before the blade','แสงแดงวิบ ๆ คือปลายหนาม อย่าเข้าใกล้':'Red glints are the points of spikes. Stay away','เงาของเราเดินซ้ำทางเดิม ห้ามหยุดนาน':'Your shadow walks where you walked. Do not stop for long','แกว่งโคมแรง ๆ ให้มันหลุด หรือเล็งไฟล่อไป':'Swing the lantern hard to shake them off, or lure them with the beam','ส่องลำแสงใส่ มันถึงจะปล่อย':'They only let go in the beam','แข็งตอนมืด ละลายตอนโดนลำแสง':'Hard in the dark, gone in the beam','มันขวางทางอยู่ เล็งไฟใส่จนหาย แล้วรีบผ่าน':'He stands in the way. Keep the beam on him, then hurry past','ส่องให้โดนดอกแก้ว ประตูถึงจะเปิด':'Shine on the glass flower to open the door','หลบหลังหิน แตะเบรกแล้วลมพัดไม่ไป':'Hide behind the stones. While you brake, the wind cannot move you','มีคนถือโคมวิ่งอยู่ข้างหน้า ตามแสงไป':'Somebody runs ahead with the lantern. Follow the light','จุดโคมให้ครบห้าใบ เงาจะได้ไม่มีที่ยืน':'Light all five lanterns, so that a shadow has nowhere to stand',
'ฉากเปิดบทที่ 4':'Chapter 4 opening','ฉากจบบทที่ 4':'Chapter 4 ending','ไปบทที่ 4':'To chapter 4','ความสว่างในที่มืด':'Brightness in the dark','เหมืองไร้แสง':'The mine without light','ใต้เงา':'Under the shadow','ที่ที่ไม่มีไฟ':'Where there is no light'});
