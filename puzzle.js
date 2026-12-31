/* The second part: rooms whose doors have to be talked open. Nothing in here kills and nothing runs out of time.
   A room is dug by hand and holds things with a will of their own (L.pz). All of them share one small language:
     reset()            as it was                         step(dt,b)     its own movement, never faster than the ball's clock
     touch(x,y)         how far a point is from its skin, and which way is out      hit(b,s)   the ball has struck it: s.p is how hard, 1 2 3
     floor(g) draw(g)   under the ball, over the floor    hint(b)        what to do next, as a throw: used by the bot and by the blue dot
   One throw counts once, whatever the ball does afterwards. Every blow can be undone, so a room can never be spoilt.
   What turns is a real solid, made the way the keys are (key.js): a flat outline with a thickness, moved in space, drawn as vector. */
const Riddle=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,PI=Math.PI,Q=PI/2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sg=(t,a,b)=>cl((t-a)/(b-a)),io=u=>u<.5?4*u*u*u:1-(2-2*u)**3/2,out=u=>1-(1-u)**3,back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2,mod=(a,n)=>((a%n)+n)%n;
const C={gold:'#ffd23f',pink:'#ff5c8a',cyan:'#7fd8ff',green:'#5cf0c4',white:'#fffdf5',blue:'#395cff',ink:'#15152b',deep:'#130a30'},KEYC={3:C.pink,4:C.cyan,5:C.gold,6:C.green,8:C.white};
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),tint=(a,b,k)=>{const p=hx(a),q=hx(b);k=cl(k);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('')},rgba=(c,a)=>`rgba(${hx(c)},${a})`;
let env=null,L=null,o=null,now=0,t=0,live=false,ver=0,busy=null,intro=null,dot=null,idle=0,shots=0,ghost=0;
const quiet=()=>!env||env.quiet();
/* 1 soft, 2 middling, 3 hard: from how fast the ball was going */
let thrown=0;const force=v=>v<400?1:v<760?2:3,SPEED=[0,250,570,960],POWER=[0,.3,.62,.92];
const spring=(x,k=170,d=14)=>({x,to:x,v:0,step(dt){for(let q=dt;q>1e-6;q-=1/240){const h=Math.min(q,1/240);this.v+=((this.to-this.x)*k-this.v*d)*h;this.x+=this.v*h}},set(v){this.x=this.to=v;this.v=0}});
const gon=(x,y,r,n,a=-Q)=>{o.beginPath();const m=n||40;for(let i=0;i<m;i++)o.lineTo(x+Math.cos(a+i/m*TAU2)*r,y+Math.sin(a+i/m*TAU2)*r);o.closePath()},disc=(x,y,r,c)=>{if(!Sight.hit(x,y,r+40))return;o.fillStyle=c;o.beginPath();o.arc(x,y,r,0,TAU2);o.fill()},glow=(x,y,r,c,a)=>{if(a<.01)return;const g=o.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(c,a));g.addColorStop(1,rgba(c,0));o.fillStyle=g;o.fillRect(x-r,y-r,r*2,r*2)};
/* ---------- sound: the game's own samples, and its small synth for chords ---------- */
const snd=(k,v,r)=>{if(!quiet())env.play(k,v,r)},score=f=>{if(!quiet())env.score(f)},NOTE=[0,3,7,10,12,15,19,22,24,27];
const thud=(p,v=1)=>score(k=>{k.thump(0,.35*v+.2*p*v,90+55*p);k.pluck(-17+p*5,0,.12*v,.25,0,.2)}),chime=(i,v=.1)=>score(k=>k.bell(NOTE[i%10]+7,0,v,0)),nope=()=>score(k=>{k.slide(190,120,0,.16,.16,'triangle');k.slide(150,90,.14,.2,.16,'triangle')}),done_=()=>score(k=>{[0,7,12,16,19].forEach((n,i)=>k.bell(n,i*.07,.085,(i-2)*.25));k.pad([-24,-12,-5,4],.05,1.6,.08,1200)}),click=(r=1)=>snd('tick',.5,r);
const puff=(x,y,n=10)=>{if(!quiet()){env.burst(x,y,n,2,.7)}},ring=(x,y,n,r)=>{if(!quiet())env.wave(x,y,n,r)};
function finish(z){if(z.done)return;z.done=true;z.t1=t;ver++;done_();ring(z.x,z.y,z.n||6,240);ring(z.x,z.y,z.n||6,150);puff(z.x,z.y,18);if(!quiet())env.shake(.35)}
/* ---------- shapes the ball can touch: distance to the skin, and the way out ---------- */
const box=(x,y,cx,cy,hw,hh)=>{const dx=x-cx,dy=y-cy,ax=Math.abs(dx)-hw,ay=Math.abs(dy)-hh;if(ax>0&&ay>0){const d=Math.hypot(ax,ay);return{d,nx:ax/d*Math.sign(dx),ny:ay/d*Math.sign(dy)}}return ax>ay?{d:ax,nx:Math.sign(dx)||1,ny:0}:{d:ay,nx:0,ny:Math.sign(dy)||1}},round=(x,y,cx,cy,r)=>{const dx=x-cx,dy=y-cy,q=Math.hypot(dx,dy)||1;return{d:q-r,nx:dx/q,ny:dy/q}},near=(a,b)=>!b||a&&a.d<b.d?a:b;
/* along the way (u) and across it (v). a 0: you travel left and right, 1: up and down */
const uv=(z,x,y)=>z.a?[y-z.y,x-z.x]:[x-z.x,y-z.y],xy=(z,u,v)=>z.a?[z.x+v,z.y+u]:[z.x+u,z.y+v];
const flash=z=>z.fl=1,dim=(z,dt)=>{z.fl=Math.max(0,(z.fl||0)-dt*3);z.no=Math.max(0,(z.no||0)-dt*2.2)};
/* which way round a blow turns something: the part of the speed that goes past the middle. y points down, so 1 is clockwise */
const twist=(z,s)=>{const c=(s.x-z.x)*s.vy-(s.y-z.y)*s.vx;return Math.abs(c)<12*s.v?(z.flip=-(z.flip||-1)):Math.sign(c)};

/* ================= the five kinds of door ================= */
const KIND={
/* it knocks on itself, and wants to be answered: want is a row of 1 2 3. shy: its buttons are behind shutters, and each one shows itself only while it knocks */
knock:{n:3,
 reset(){this.got=0;this.done=false;this.op=0;this.say=-9;this.wait=.6;const m=this.want.length;this.bul=this.want.map(()=>spring(0,240,10));this.tip=this.want.map(()=>spring(0,190,9));this.sh=this.want.map(()=>spring(0,260,24));this.lit=this.want.map(()=>0);this.dent=spring(0,220,9);this.dv=0},
 hit(b,s){if(this.done)return;const[u,v]=uv(this,s.x,s.y);this.dv=v;this.side=Math.sign(u)||-1;this.dent.v+=(80+110*s.p)*-this.side;const i=this.got;this.wait=2.6;thud(s.p);flash(this);
  if(s.p===this.want[i]){this.got++;this.tip[i].v+=16;chime(i*2,.12);puff(...xy(this,this.side*42,v),6);if(this.got===this.want.length)finish(this)}else{this.got=0;this.no=1;this.wait=1.5;nope()}},
 step(dt,b){dim(this,dt);this.bul.forEach(s=>s.step(dt));this.tip.forEach(s=>s.step(dt));this.dent.step(dt);if(this.shy)this.sh.forEach((s,i)=>{const u=t-this.say-i*.52;s.to=this.got>i||this.done||u>-.12&&u<.5?1:0;s.step(dt)});this.lit=this.lit.map((v,i)=>v+((this.got>i||this.done?1:0)-v)*Math.min(1,dt*12));if(this.done){this.op=Math.min(1,this.op+dt*1.6);return}
  const u=t-this.say,n=this.want.length;for(let i=0;i<n;i++){const T=i*.52;if(u>=T&&u-dt<T){this.bul[i].v+=[0,95,250,460][this.want[i]];if(Math.hypot(b.x-this.x,b.y-this.y)<620)thud(this.want[i],.55)}}
  if(u>n*.52+.4&&!this.got&&(this.wait-=dt)<0&&Math.hypot(b.x-this.x,b.y-this.y)<560){this.say=t;this.wait=2.3}},
 hint(b){const u=uv(this,b.x,b.y)[0],s=Math.sign(u)||-1,f=xy(this,s*120,0);return{from:f,to:xy(this,s*38,0),p:this.want[this.got]}}},
/* a wheel with room for four wings and one of them gone, so that one half of it is open. r: which way the gap looks, 0 between right and down, then clockwise */
turn:{n:4,R:148,
 reset(){this.done=false;this.r=this.r0;this.A=spring(this.r*Q+PI/4,62,13);this.seen={}},
 ang(){return this.A.x},
 touch(x,y){const X=x-this.x,Y=y-this.y,q=Math.hypot(X,Y);if(q>230)return null;const a=this.A.x,ux=Math.cos(a),uy=Math.sin(a),h=X*ux+Y*uy-13;let c;if(h>q-this.R)c={d:h,nx:ux,ny:uy};else c={d:q-this.R,nx:X/(q||1),ny:Y/(q||1)};if(q-35<c.d)c={d:q-35,nx:X/(q||1),ny:Y/(q||1)};
  if(Math.abs(X)<151&&Math.abs(Y)<151){const e=(238-Math.abs(X)-Math.abs(Y))*.7071;if(e<c.d)c={d:e,nx:-Math.sign(X)*.7071,ny:-Math.sign(Y)*.7071}}return c},
 hit(b,s){const X=s.x-this.x,Y=s.y-this.y;if(Math.abs(X)+Math.abs(Y)>232||Math.hypot(X,Y)<42)return;const d=twist(this,s);this.spin(d);puff(s.x,s.y,6);score(k=>{k.thump(0,.6,120);k.slide(d>0?150:210,d>0?250:120,0,.34,.13,'triangle');k.pluck(-5,.36,.14,.12)});if(this.link)for(const z of this.link)if(!z.busy)z.spin(-d)},
 spin(d){this.r+=d;this.A.to=this.r*Q+PI/4;ver++;flash(this)},
 step(dt,b){dim(this,dt);this.A.step(dt);const X=b.x-this.x,Y=b.y-this.y,q=Math.hypot(X,Y);/* a wing on the move takes the ball along */if(q<172&&Math.abs(this.A.v)>.6){const c=this.touch(b.x,b.y);if(c&&c.d<b.r+2&&q>40){const w=this.A.v,vx=-Y*w,vy=X*w,k=vx*c.nx+vy*c.ny,vn=b.vx*c.nx+b.vy*c.ny;if(k>vn){b.vx+=(k-vn)*c.nx;b.vy+=(k-vn)*c.ny;b.still=0}}}
  const e=this.cell(b);if(this.goal!==undefined&&!this.done&&q>165&&q<330&&e===this.goal&&this.used)finish(this);if(q<120)this.used=true},
 cell(b){return mod(Math.round(Math.atan2(b.y-this.y,b.x-this.x)/Q),4)},
 /* how to bring the gap round: every state is (gap, place of the ball), and a blow either way is always possible */
 hint(b,goal=this.goal){const q=Math.hypot(b.x-this.x,b.y-this.y),c0=this.cell(b),r0=mod(this.r,4),op=(r,c)=>c===r||c===(r+1)%4,key=(r,c)=>r*4+c,from=new Map([[key(r0,c0),null]]),Qu=[[r0,c0]];let end=null;if(Math.abs(this.A.to-this.A.x)>.1)return null;
  while(Qu.length&&!end){const[r,c]=Qu.shift();if(c===goal&&op(r,c)){end=[r,c];break}const N=[];if(op(r,c))N.push([r,c===r?(r+1)%4:r,0]);for(const d of[1,-1]){const R=mod(r+d,4);N.push([R,op(R,c)?c:d>0?mod(c+1,4):mod(c-1,4),d])}for(const[R,k,d]of N)if(!from.has(key(R,k))){from.set(key(R,k),[r,c,d]);Qu.push([R,k])}}
  if(!end)return null;let step=null,k=end;for(let p=from.get(key(...k));p;p=from.get(key(...k))){step=[p[2],k];k=[p[0],p[1]]}const at=(c,r)=>[this.x+Math.cos(c*Q)*r,this.y+Math.sin(c*Q)*r];
  if(!step)return{go:at(goal,250)};if(!step[0])return{go:at(step[1][1],98)};const d=step[0],inside=op(r0,c0);
  if(!inside){const a=c0*Q+d*.42;return{from:at(c0,205),to:[this.x+Math.cos(a)*(this.R-8),this.y+Math.sin(a)*(this.R-8)],p:2}}
  /* from inside: at the end of the flat side that is on the ball's own half, or at the far one */const A=r0*Q+PI/4,e=[A+Q,A-Q].map(a=>[this.x+Math.cos(a)*92+Math.cos(A)*13,this.y+Math.sin(a)*92+Math.sin(A)*13]),g=e[d>0?0:1],f=[this.x+Math.cos(A)*92+(g[0]-this.x)*.55,this.y+Math.sin(A)*92+(g[1]-this.y)*.55];return{from:f,to:g,p:2}}},
/* a five-sided drum: every blow rolls it on by a face, and it lets through whoever has the shape of the hole in front */
drum:{n:5,R:88,
 reset(){this.i=this.i0||0;this.rot=spring(-this.i*TAU2/5,84,10);this.done=false;this.m=0;this.pass=false},
 fits(b){return this.done||this.F[mod(this.i,5)]===b.n},
 roll(d){this.i+=d;this.rot.to-=d*TAU2/5;this.rot.v-=d*2.4;flash(this);ver++},
 hit(b,s){const d=Math.sign(uv(this,s.x,s.y)[0])>0?-1:1;this.roll(d);score(k=>{k.thump(0,.6,105);for(let i=0;i<4;i++)k.pluck(-12+i*2,i*.06,.09,.06)});if(this.link)for(const z of this.link)if(!z.done)z.roll(-d);puff(s.x,s.y,5)},
 step(dt,b){dim(this,dt);this.rot.step(dt);const ok=this.fits(b);if(ok&&!this.was&&!this.done&&!quiet()&&Math.hypot(b.x-this.x,b.y-this.y)<500){chime(4,.12);chime(7,.08)}this.was=ok;this.pass=ok;this.m+=((ok?1:0)-this.m)*Math.min(1,dt*9);
  if(ok){const[u,v]=uv(this,b.x,b.y);if(Math.abs(u)<150&&Math.abs(v)<this.len/2+4){const w=this.a?b.vx:b.vy,k=cl((150-Math.abs(u))/70),f=(-v*150-w*17)*k*dt;if(this.a)b.vx+=f;else b.vy+=f;if(Math.abs(u)<46)finish(this)}}},
 hint(b){const s=Math.sign(uv(this,b.x,b.y)[0])||-1,d=s>0?-1:1;if(this.fits(b))return{from:xy(this,s*(this.R+75),0),to:xy(this,-s*170,0),p:2,thru:1};const seen=new Set(),Qu=[[mod(this.i,5),b.n,null]];while(Qu.length){const[i,n,f]=Qu.shift(),k=i*9+n;if(seen.has(k))continue;seen.add(k);if(this.F[i]===n&&f)return f==='w'?{wall:1,from:xy(this,s*(this.R+75),0),p:2}:{from:xy(this,s*(this.R+75),0),to:xy(this,s*84,0),p:2};const m=n>=8?3:n+1;Qu.push([mod(i+d,5),m,f||'d'],[i,m,f||'w'])}return null}},
/* seven stones in a comb. A blow turns one over, and with it everyone it is tied to. All of them bright: they sink. dead: too cracked to be struck, the others have to do it.
   P: the stones still to be struck, in any order. It stays true whatever one does: a stone struck once too often simply has to be struck again. easy: a comb that teaches. It marks those stones, and no other will turn. The rest mark them once somebody has struck six times in vain */
hive:{n:6,G:114,R:33,
 reset(){this.dead=this.dead||[];this.S=[1,1,1,1,1,1,1];for(const i of this.mix)for(const j of this.near(i))this.S[j]^=1;this.Y=this.S.map(v=>spring(v?PI:0,105,12));this.Qe=[];this.done=false;this.sink=0;this.B=this.S.map(()=>0);this.P=this.plan()||[];this.tries=0;this.aid=!!this.easy;this.pv=-1;this.gl=0},
 near:i=>i?[i,0,i%6+1,(i+4)%6+1]:[0,1,2,3,4,5,6],
 at(i){return i?[this.x+Math.cos((i-1)*TAU2/6)*this.G,this.y+Math.sin((i-1)*TAU2/6)*this.G]:[this.x,this.y]},
 touch(x,y){if(this.sink>.5||Math.abs(x-this.x)>210||Math.abs(y-this.y)>210)return null;let c=null;for(let i=0;i<7;i++){const p=this.at(i);c=near(round(x,y,p[0],p[1],this.R),c)}return c},
 hit(b,s){if(this.done)return;let m=0,d=1e9;for(let i=0;i<7;i++){const p=this.at(i),q=Math.hypot(p[0]-s.x,p[1]-s.y);if(q<d){d=q;m=i}}this.B[m]=1;if(this.stuck(m)){nope();return}this.press(m);if(!this.done&&++this.tries>5&&!this.aid){this.aid=true;this.P=this.plan()||[];chime(4,.3);chime(7,.42)}},
 stuck(m){return this.dead.includes(m)||!!this.easy&&!this.P.includes(m)},
 press(m){const p=this.at(m);this.P=this.P.includes(m)?this.P.filter(i=>i!==m):[...this.P,m];for(const j of this.near(m)){this.S[j]^=1;const q=this.at(j);this.Qe.push([t+Math.hypot(q[0]-p[0],q[1]-p[1])/700,j])}puff(...p,8);thud(2,.8);ver++;if(this.S.every(v=>v))finish(this)},
 step(dt){dim(this,dt);this.gl+=((this.aid&&!this.done?1:0)-this.gl)*Math.min(1,dt*5);this.B=this.B.map(v=>Math.max(0,v-dt*4));this.Qe=this.Qe.filter(([T,j])=>{if(t<T)return true;this.Y[j].to+=PI;chime(j,.05);return false});this.Y.forEach(s=>s.step(dt));if(this.done&&t-this.t1>.65)this.sink=Math.min(1,this.sink+dt*1.6)},
 plan(){let best=null;for(let m=0;m<128;m++){const S=this.S.slice(),P=[];for(let i=0;i<7;i++)if(m>>i&1){P.push(i);for(const j of this.near(i))S[j]^=1}if(S.every(v=>v)&&!P.some(i=>this.dead.includes(i))&&(!best||P.length<best.length))best=P}return best},
 hint(b){const P=this.aid?this.P:this.plan();if(!P||!P.length||this.Qe.length)return null;/* the one that can be reached in the straightest way */let r=null;for(const i of P){const p=this.at(i);for(let k=0;k<24;k++){const a=k/24*TAU2,f=[p[0]+Math.cos(a)*(this.R+(i?74:152)),p[1]+Math.sin(a)*(this.R+(i?74:152))];if(Math.hypot(f[0]-this.x,f[1]-this.y)<172||solid(L,f[0],f[1],17)||!free(f[0],f[1],p[0]+Math.cos(a)*(this.R+18),p[1]+Math.sin(a)*(this.R+18)))continue;const d=Math.hypot(f[0]-b.x,f[1]-b.y);if(!r||d<r.d)r={d,from:f,to:[p[0]+Math.cos(a)*this.R,p[1]+Math.sin(a)*this.R],p:2}}}return r}},
/* three rings, a gap on two sides of each. How hard you strike is how many turn, from the outside in; where you strike is which way */
dial:{n:8,R:148,
/* three rings, each as big and as coloured as the strength that turns it: hard the big one outside, softly the small one inside. A blow turns that one ring by a notch, always the short way round, and a ring that is right stays where it is */
 reset(){this.s=this.s0.map(v=>v>2?v-4:v);this.done=false;this.A=this.s.map(v=>spring(v*PI/4,120,12));this.L=this.s.map(v=>v?0:1);this.K=[0,0,0];this.pre=0;this.op=0},
 touch(x,y){const[u,v]=uv(this,x,y),q=Math.hypot(u,v);if(q>230)return null;let c=round(x,y,this.x,this.y,this.R);if(this.op>.5){const s=Math.sign(v)||1,h=50-Math.abs(v);c=h>c.d?this.a?{d:h,nx:-s,ny:0}:{d:h,nx:0,ny:-s}:c}const X=x-this.x,Y=y-this.y;if(Math.abs(X)<151&&Math.abs(Y)<151){const e=(238-Math.abs(X)-Math.abs(Y))*.7071;if(e<c.d)c={d:e,nx:-Math.sign(X)*.7071,ny:-Math.sign(Y)*.7071}}return c},
 hit(b,s){if(this.done||Math.abs(s.x-this.x)+Math.abs(s.y-this.y)>232)return;const i=3-s.p;puff(s.x,s.y,5);if(!this.s[i]){/* already right: it only rings */this.K[i]=1;click(1.7);chime(i*2,.05);return}
  this.s[i]-=Math.sign(this.s[i]);this.A[i].to=this.s[i]*PI/4;this.K[i]=1;ver++;flash(this);thud(s.p,.8);click(.8+.25*i);if(!this.s[i]){const n=this.s.filter(v=>!v).length;chime(n*2+1,.14);ring(this.x,this.y,[8,6,5][i],[210,150,100][i])}if(this.s.every(v=>!v))this.win=t+.75},
 step(dt){dim(this,dt);for(let i=0;i<3;i++){this.K[i]=Math.max(0,this.K[i]-dt*2.6);const u=this.s[i]?0:1;if(u>this.L[i])this.L[i]=Math.min(1,this.L[i]+dt*3.2)}this.A.forEach(s=>s.step(dt));if(this.win&&t>this.win){this.win=0;finish(this)}if(this.done)this.op=Math.min(1,this.op+dt*2.2)},
 hint(b){if(this.win)return null;const i=this.s.findIndex(v=>v);if(i<0)return null;const s=Math.sign(uv(this,b.x,b.y)[0])||-1,v=(this.a?-1:1)*s*70;return{from:xy(this,s*205,v),to:xy(this,s*Math.sqrt(this.R**2-70*70),v),p:3-i}}},
/* ================= the great door ================= */
vault:{n:5,R:150,
 reset(){this.done=false;this.lit=[0,0,0,0,0];this.op=0;this.tn=0;this.hot=0;this.T=-1;L.exit.s=0},
 touch(x,y){if(this.op>.75)return null;const c=round(x,y,this.x,this.y,this.R);const X=x-this.x,Y=y-this.y;if(Math.abs(X)<151&&Math.abs(Y)<151){const e=(238-Math.abs(X)-Math.abs(Y))*.7071;if(e<c.d)return{d:e,nx:-Math.sign(X)*.7071,ny:-Math.sign(Y)*.7071}}return c},
 hit(){this.no=1;thud(3,.6)},
 step(dt,b){dim(this,dt);const K=L.pz.filter(z=>z.k==='key');if(this.T<0&&K.length&&K.every(z=>z.got)&&this.sees(b)){this.T=0;busy=this;env.hold(b)}if(this.T>=0&&!this.done){this.T+=dt;const u=this.T;SOCK.forEach(([n],i)=>{const k=K.find(z=>z.n===n);if(!k)return;const T=.5+i*.34;if(u>=T&&!k.fly){k.fly=1;k.f0=[k.px,k.py];k.fT=0;snd('dash',.35,1.3)}if(k.fly&&k.fT<1){k.fT=Math.min(1,k.fT+dt/.5);if(k.fT>=1){this.lit[i]=1;k.in=1;chime(i*2,.14);click(1.4);ring(...this.sock(i),n||6,90)}}});
   this.hot=sg(u,2.5,2.9);this.tn=back(sg(u,2.75,3.35));if(u>=2.75&&u-dt<2.75){score(k=>{k.thump(0,1,120);k.slide(70,140,0,.6,.3,'sawtooth')});env.shake(.6)}if(u>=3.5&&u-dt<3.5){score(k=>{k.thump(0,1,170);k.pad([-24,-17,-12,-5,2,7],0,3.2,.15,1600);k.air(0,1.4,.16,300,4200,.8,.6)});env.shake(1);ring(this.x,this.y,5,520);ring(this.x,this.y,8,360);puff(this.x,this.y,40)}
   this.op=io(sg(u,3.5,4.7));L.exit.s=.001+out(sg(u,3.7,4.6));if(u>4.8){this.done=true;delete L.exit.s;busy=null;env.free()}}},
 sees(b){const q=Math.hypot(b.x-this.x,b.y-this.y),k=172/q;return q<430&&(q<176||free(b.x,b.y,this.x+(b.x-this.x)*k,this.y+(b.y-this.y)*k))},
 sock(i){const a=-Q+i*TAU2/5+this.tn*TAU2/5;return[this.x+Math.cos(a)*84,this.y+Math.sin(a)*84]},
 hint(){return null}},
/* a door without a will: open while everything it is wired to is on */
gate:{n:4,
 reset(){this.done=false;this.g=0},on(){return this.src.every(z=>z.on===undefined?z.done:z.on)},
 hit(){this.no=1;nope()},
 step(dt){dim(this,dt);const on=this.done||this.on();if(on&&!this.done)finish(this);this.g+=((on?1:0)-this.g)*(1-Math.exp(-dt*7))},
 hint(){return null}},
/* ================= things that open doors from afar ================= */
/* a die of stone that rolls one square at a time. In a corner it can never leave, it sinks and comes back to where it began */
cube:{n:4,H:27,
 reset(){this.tx=this.x0;this.ty=this.y0;this.x=this.tx*T;this.y=this.ty*T;this.M=[[1,0,0],[0,1,0],[0,0,1]];this.ro=null;this.stuck=0;this.gone=0;this.done=false;this.home=false},
 mid(){if(!this.ro)return[this.x,this.y];const u=io(this.ro.u);return[this.x+this.ro.d[0]*T*u,this.y+this.ro.d[1]*T*u]},
 touch(x,y){if(this.gone>.4)return null;const[a,b]=this.mid();return box(x,y,a,b,this.H,this.H)},
 can(dx,dy){const X=(this.tx+dx)*T,Y=(this.ty+dy)*T;if(!L.isOpen(this.tx+dx,this.ty+dy))return false;for(const z of L.pz)if(z!==this&&z.touch&&z.k!=='key'){const c=z.touch(X,Y);if(c&&c.d<20)return false}return!L.gems.some(g=>!g.got&&Math.hypot(g.x-X,g.y-Y)<40)},
 hit(b,s){if(this.ro||this.gone||this.home)return;const d=Math.abs(s.nx)>Math.abs(s.ny)?[-Math.sign(s.nx),0]:[0,-Math.sign(s.ny)];if(s.v<140||!this.can(...d)){this.no=1;thud(1,.7);return}this.ro={d,u:0};ver++;thud(2,.7)},
 step(dt){dim(this,dt);if(this.ro){this.ro.u+=dt/.3;if(this.ro.u>=1){const d=this.ro.d;this.tx+=d[0];this.ty+=d[1];this.x=this.tx*T;this.y=this.ty*T;this.M=mul(turnM(d,Q),this.M);this.ro=null;ver++;thud(3,.55);if(!quiet())env.shake(.18);ring(this.x,this.y,4,70);const p=L.pz.find(z=>z.k==='plate'&&z.tx===this.tx&&z.ty===this.ty);if(p&&!p.by){p.by=this;this.home=true;chime(5,.14);chime(8,.1)}}}
  else if(!this.home&&!this.gone){const b=(x,y)=>!this.can(x,y);/* two walls that meet */const c=(b(1,0)||b(-1,0))&&(b(0,1)||b(0,-1))&&!this.way();this.stuck=c?this.stuck+dt:0;if(this.stuck>.9){this.gone=.01;snd('tick',.4,.5)}}
  if(this.gone){this.gone+=dt*1.8;if(this.gone>=1&&this.gone-dt*1.8<1){this.tx=this.x0;this.ty=this.y0;this.x=this.tx*T;this.y=this.ty*T;this.stuck=0;ver++}if(this.gone>=2)this.gone=0}},
 /* squares to a free plate, by pushes that leave room for the ball behind */
 way(){const ps=L.pz.filter(z=>z.k==='plate'&&!z.by);if(!ps.length)return[];const k=(x,y)=>x*999+y,from=new Map([[k(this.tx,this.ty),null]]),Qu=[[this.tx,this.ty]],fr=(x,y)=>{if(!L.isOpen(x,y))return false;for(const z of L.pz)if(z!==this&&z.touch&&z.k!=='key'){const c=z.touch(x*T,y*T);if(c&&c.d<20)return false}return true};while(Qu.length){const[x,y]=Qu.shift();if(ps.some(p=>p.tx===x&&p.ty===y)){const W=[];let q=[x,y];for(let p=from.get(k(...q));p;p=from.get(k(...q))){W.unshift(p[2]);q=[p[0],p[1]]}return W}for(const d of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+d[0],Y=y+d[1];if(from.has(k(X,Y))||!fr(X,Y)||!fr(x-d[0],y-d[1]))continue;from.set(k(X,Y),[x,y,d]);Qu.push([X,Y])}}return null},
 hint(b){if(this.ro||this.gone||this.home)return null;const W=this.way();if(!W||!W.length)return null;const d=W[0];return{from:[this.x-d[0]*92,this.y-d[1]*92],to:[this.x-d[0]*this.H,this.y-d[1]*this.H],p:2}}},
plate:{n:4,reset(){this.by=null;this.x=this.tx*T;this.y=this.ty*T;this.k0=0},get on(){return!!this.by},get done(){return!!this.by},step(dt){this.k0+=((this.by?1:0)-this.k0)*Math.min(1,dt*8)},
 hint(){return null}},
/* light that does no harm: from a lamp, by way of the mirrors, into a crystal */
lamp:{n:8,reset(){},hit(){click(.6)},step(dt){dim(this,dt)},
 hint(){return null}},
mirror:{n:4,reset(){this.m=this.m0;this.A=spring(this.m*PI/4,130,12)},get done(){return this.want===undefined||mod(this.m,4)===this.want},touch(x,y){return round(x,y,this.x,this.y,30)},
 hit(b,s){const d=twist(this,s);this.m+=d;this.A.to=this.m*PI/4;ver++;flash(this);score(k=>{k.bell(NOTE[mod(this.m,4)*2]+12,0,.09,0);k.thump(0,.35,140)});puff(s.x,s.y,4)},step(dt){dim(this,dt);this.A.step(dt)},
 hint(b){if(this.done)return null;const k=mod(this.want-this.m,4),d=k===3?-1:1;let r=null;for(let i=0;i<16;i++){const a=i/16*TAU2,f=[this.x+Math.cos(a)*112,this.y+Math.sin(a)*112];if(solid(L,f[0],f[1],18))continue;/* past the middle, on the side that turns it the right way */const g=[this.x+Math.cos(a+d*1.05)*30,this.y+Math.sin(a+d*1.05)*30];const q=Math.hypot(f[0]-b.x,f[1]-b.y);if(!r||q<r.d)r={d:q,from:f,to:g,p:2}}return r}},
crystal:{n:6,reset(){this.on=false;this.k0=0},get done(){return this.on},touch(x,y){return round(x,y,this.x,this.y,24)},hit(){chime(6,.06)},step(dt){dim(this,dt);this.k0+=((this.on?1:0)-this.k0)*Math.min(1,dt*7)},
 hint(){return null}},
/* gives the ball a shape, there and then */
pad:{reset(){this.in=false;this.p0=0},step(dt,b){this.p0=Math.max(0,this.p0-dt*2);const q=Math.hypot(b.x-this.x,b.y-this.y)<44;if(q&&!this.in&&b.n!==this.n){b.n=this.n;b.on=0;this.p0=1;ver++;ring(this.x,this.y,this.n,130);chime(this.n-3,.13);if(!quiet())env.say(this.n,this.x,this.y-60)}this.in=q},
 hint(){return null}},
/* what it is all about */
key:{reset(){this.got=this.free=this.fly=this.in=0;this.fT=0;this.px=this.x;this.py=this.y;this.pz=0;this.s0=0},step(dt,b){const vis=!this.from||this.from.done&&this.from.sink>.4||0;this.vis=!this.from||vis;this.s0+=((this.vis?1:0)-this.s0)*Math.min(1,dt*7);if(this.in)return;if(this.fly){const v=L.pz.find(z=>z.k==='vault'),i=SOCK.findIndex(q=>q[0]===this.n),p=v.sock(i),u=io(this.fT);this.px=mix(this.f0[0],p[0],u);this.py=mix(this.f0[1],p[1],u)-120*Math.sin(u*PI);return}
   if(!this.got){if(this.vis&&Math.hypot(b.x-this.x,b.y-this.y)<52){this.got=1;ver++;this.i=L.pz.filter(z=>z.k==='key'&&z.got).length-1;score(k=>{[0,4,7,12,16,19].forEach((n,i)=>k.bell(n+5,i*.06,.1,(i-2)*.2));k.pad([-19,-7,0,5],.05,2,.1,1500)});ring(this.x,this.y,this.n,300);puff(this.x,this.y,26);if(!quiet())env.shake(.4)}return}
   const K=L.pz.filter(z=>z.k==='key'&&z.got&&!z.in&&!z.fly),m=K.length,a=t*1.5+K.indexOf(this)*TAU2/m,k=1-Math.exp(-dt*9),dv=depth(b)/DR.z,r=1-.62*dv;/* inside a drum they draw close, so as to fit through the hole with the ball */
   this.px+=(b.x+Math.cos(a)*47*r-this.px)*k;this.py+=(b.y+Math.sin(a)*24*r-6*r-this.py)*k;this.pz=Math.sin(a)*34*r+DR.z*dv},
 get done(){return!!this.got},
 hint(){return this.vis?{go:[this.x,this.y]}:null}}};
const TRI=Solid.make({out:Solid.round(Solid.gon(3,1),.16,4),th:.5}),SQ=Solid.make({out:Solid.round(Solid.gon(4,1),.14,4),th:.5}),HEX=Solid.make({out:Solid.round(Solid.gon(6,1),.14,4),th:.42}),OCT=Solid.make({out:Solid.round(Solid.gon(8,1),.08,3),th:.5}),GEM=Solid.make({out:[[0,-1],[.62,-.35],[.62,.35],[0,1],[-.62,.35],[-.62,-.35]],marks:[[[0,-1],[.2,-.3],[.2,.3],[0,1],[-.2,.3],[-.2,-.3]]],th:.6}),GON={},PADC={3:C.pink,4:C.cyan,5:C.gold,6:C.green,7:'#ff9a2e',8:'#b79bff'},SOCK=[[5,C.gold],[3,C.pink],[6,C.green],[4,C.cyan],[8,C.white]];

/* ---------- turning in space. x right, y down the screen, z up towards you ---------- */
const mul=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j])),turnM=([dx,dy],a)=>{const c=Math.cos(a),s=Math.sin(a);return dx?[[c,0,s*dx],[0,1,0],[-s*dx,0,c]]:[[1,0,0],[0,c,s*dy],[0,-s*dy,c]]};

/* ================= how it all looks: solids and holes with real depth (deep.js) =================
   Everything that can be touched ends in the plane z = 0 with exactly the outline that touch() measures. floor() and draw() come before the ball, mid() right after it, front() after the walls of the room */
const FL=Deep.F,EV='evenodd',W3=(z,u,v,h)=>z.a?[z.x+v,z.y+u,h]:[z.x+u,z.y+v,h],vec=(z,u,v,h)=>z.a?[v,u,h]:[u,v,h],LP=(z,P)=>P.map(([u,v])=>z.a?[z.x+v,z.y+u]:[z.x+u,z.y+v]),turned=(P,x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return P.map(p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c])};
const at=(z,f)=>Deep.at(o,z,f),gem=(s,x,y,z,r,q)=>{const p=Deep.P(x,y,z);Solid.draw(o,s,p[0],p[1],r*Deep.k(z),q)},/* light in the air is a flat disc, as round the gems */halo=(x,y,z,r,c,a)=>{if(a<.02)return;const p=Deep.P(x,y,z);disc(p[0],p[1],r*.7*Deep.k(z),rgba(c,a*.42))};
const {tone,lum,slab,pit,lip,rrect,soft,ring:circ,gon:poly}=Deep,TOP=lum(0,0,1);
/* how hard: one colour and one size each, the same on every door and in the three dots beside the ball */
const HOW=['',C.green,C.gold,'#ff8fb0'],SIZE=[0,10,14.5,19];
/* the corners of a round room are rock; they end where touch() says */
const corners=z=>{const A=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[z.x+a*152,z.y+b*152],[z.x+a*152,z.y+b*86],[z.x+a*86,z.y+b*152]]);Deep.slabs(o,A,0,FL,env.rock(),env.wall());o.strokeStyle=env.ink();o.lineWidth=4;o.beginPath();for(const P of A){o.moveTo(...P[1]);o.lineTo(...P[2])}o.stroke()};
/* a turntable let into the floor */
const table=(z,r,fn)=>pit(o,circ(z.x,z.y,r,52),FL,FL-16,'#6a58b0','#140b33',()=>at(FL-16,()=>{o.strokeStyle='rgba(160,140,230,.22)';o.lineWidth=3;o.beginPath();for(const q of[.36,.66,.93]){o.moveTo(z.x+r*q,z.y);o.arc(z.x,z.y,r*q,0,TAU2)}o.stroke();o.fillStyle='rgba(190,175,255,.35)';o.beginPath();for(let i=0;i<24;i++){const a=i/24*TAU2,X=z.x+Math.cos(a)*r*.93,Y=z.y+Math.sin(a)*r*.93;o.moveTo(X+2.6,Y);o.arc(X,Y,2.6,0,TAU2)}o.fill();fn&&fn()}),1);
const smooth_=u=>u*u*(3-2*u);

Object.assign(KIND.knock,{
/* half the width of the slab at this height, and how far it has been pushed aside: panels swell while they knock, and one that is struck gives way */
skin(v){const n=this.want.length,w=this.len/n,i=cl(Math.floor((v+this.len/2)/w),0,n-1),m=(i+.5)*w-this.len/2,s=1-cl(Math.abs(v-m)/(w/2))**2;return[38+Math.max(-9,this.bul[i].x)*s,this.dent.x*Math.exp(-(((v-this.dv)/60)**2))*.55]},
touch(x,y){if(this.op>.55)return null;const[u,v]=uv(this,x,y),[h,d]=this.skin(v),c=box(u-d,v,0,0,h,this.len/2);return this.a?{d:c.d,nx:c.ny,ny:c.nx}:c},
draw(){const n=this.want.length,w=this.len/n,sx=Math.sin(this.no*26)*7*this.no;
 const PN=this.want.map((_,i)=>{const e=io(cl(this.op*1.5-.5*((i*2)%n)/n)),m=(i+.5)*w-this.len/2,A=[],B=[];for(let j=0;j<=8;j++){const v=m-w/2+1.2+(w-2.4)*j/8,[h,d]=this.skin(v),q=j===0||j===8?2.5:0;A.push([sx+d+h-q,v]);B.push([sx+d-h+q,v])}return[LP(this,[...A,...B.reverse()]),e,m]});Deep.group(o,PN.filter(q=>q[1]<.985).map(([P,e])=>[P,FL*e,FL,'#d8386e']));
 for(let i=0;i<n;i++){const[P,e,m]=PN[i],z0=FL*e,face=tint('#f0578a','#ffffff',this.fl*.25);
  if(e>.985){at(FL,()=>{o.fillStyle='#7a2550';Deep.path(o,P,0);o.fill()});continue}
  o.fillStyle=tone(face,1);Deep.path(o,P,z0);o.fill();lip(o,P,z0,'rgba(255,210,226,.55)',2.4);
  const hh=Math.min(20.4,w/2-2.8),[,d]=this.skin(m),X=sx+d,p=this.want[i],k=this.lit[i],r=SIZE[p],c=HOW[p],[cx,cy]=xy(this,X,m),R=LP(this,rrect(X,m,31,hh,7)),b=this.bul[i].x;
  pit(o,R,z0,z0-9,'#a3235a','#4a1036',()=>{
   /* as many lamps on either side as the strength it wants */at(z0-9,()=>{const A=[];for(const s of[-1,1])for(let j=0;j<p;j++)A.push(xy(this,X+s*25,m+(j-(p-1)/2)*10.5));for(const[q,f]of[[4,'#22071c'],[2.9,k>.5?c:tint('#5e2348',c,.38)]]){o.fillStyle=f;o.beginPath();for(const v of A){o.moveTo(v[0]+q,v[1]);o.arc(v[0],v[1],q,0,TAU2)}o.fill()}});
   /* the socket, and in it a three-sided key that stands out when it has been answered */const y=cy+r*.22,T3=soft(poly(cx,y,r,3),r*.16,3);pit(o,soft(poly(cx,y,r+4.2,3),4,3),z0-9,z0-30,'#7a1a48','#120414',k>.05?()=>halo(cx,y,z0-28,r+22,c,.8*k):0);
   const zt=z0-12+cl(b*.55,-8,12)+k*13+this.tip[i].x*3,W=turned(T3.map(q=>[q[0]-cx,q[1]-y]),cx,y,this.tip[i].x*.5);slab(o,W,zt,z0-30,tone(tint(c,'#ffffff',.12+.25*k),.8+.25*k),c);o.fillStyle=`rgba(255,255,255,${.2+.3*k})`;Deep.path(o,turned(soft(poly(0,0,r*.5,3),r*.1,2),cx,y,this.tip[i].x*.5),zt);o.fill();
   /* shutters: a door that does not like to talk shows each one only while it knocks */if(this.shy){const q=cl(this.sh[i].x),S=(s,x0,x1)=>{const P=LP(this,rrect(X+s*((x0+x1)/2+q*31),m,(x1-x0)/2,hh+1,2,1));slab(o,P,z0-1.5,z0-8,tone('#e24a80',.92),'#b02a5e');at(z0-1.5,()=>{o.strokeStyle='rgba(90,16,52,.7)';o.lineWidth=2.2;o.beginPath();for(let j=1;j<4;j++){const a=xy(this,X+s*(j*7.6+q*31),m-hh+5),b=xy(this,X+s*(j*7.6+q*31),m+hh-5);o.moveTo(...a);o.lineTo(...b)}o.stroke()})};if(q<.97){S(-1,0,31.5);S(1,0,31.5)}}},!this.shy);
  if(k>.05)halo(cx,cy,z0,46,c,.35*k)}}});

Object.assign(KIND.turn,{
floor(){table(this,this.R+7,()=>{/* the place of the wing that is not there */const P=turned(rrect(84,0,46,11,9),this.x,this.y,this.A.x);o.setLineDash([9,9]);o.strokeStyle='rgba(127,216,255,.6)';o.lineWidth=3;o.beginPath();P.forEach(p=>o.lineTo(...p));o.closePath();o.stroke();o.setLineDash([])});corners(this)},
draw(){const a=this.A.x,x=this.x,y=this.y,R=this.R,t0=Math.acos(13/R),B=FL-16,H=Deep.arc(x,y,R,a+t0,a+TAU2-t0,44);const U=circ(x,y,35,30);Deep.group(o,[[H,0,B,'#4aa3d4'],[U,0,B,'#4aa3d4']]);o.fillStyle=tone('#3a86b8',.95);Deep.path(o,H,0);o.fill();lip(o,H,0,'rgba(214,244,255,.75)',3);
 /* two chambers under glass, with something turning in each */for(const s of[1,-1]){const ro=R-15,ri=50,g=18.5,A=(r,q)=>q?PI-Math.asin(g/r):Q+Math.asin(g/r),Pt=[...Deep.arc(0,0,ro,A(ro,0),A(ro,1),12),...Deep.arc(0,0,ri,A(ri,1),A(ri,0),5)].map(p=>[p[0],p[1]*s]),W=turned(soft(Pt,7,2),x,y,a),mid=turned([[-68,68*s]],x,y,a)[0];
  pit(o,W,0,-38,'#2f7fae','#081c36',()=>{at(-38,()=>{o.strokeStyle='rgba(127,216,255,.25)';o.lineWidth=4;o.beginPath();for(const r of[14,26,38]){o.moveTo(mid[0]+r,mid[1]);o.arc(mid[0],mid[1],r,0,TAU2)}o.stroke();});gem(SQ,mid[0],mid[1],-20,17,{yaw:now*1.4*s,pit:.6,rol:a*2,face:tint('#7fd8ff','#ffffff',this.fl*.6),edge:'#2a6f9a'});/* the pane */o.fillStyle='rgba(160,225,255,.13)';Deep.path(o,W,0);o.fill();o.strokeStyle='rgba(255,255,255,.2)';o.lineWidth=9;const q=26*Math.sin(now*.4);o.beginPath();for(const d of[-26,-8]){o.moveTo(mid[0]-60+d+q,mid[1]+60);o.lineTo(mid[0]+60+d+q,mid[1]-60)}o.stroke();});lip(o,W,0,'rgba(10,30,60,.55)',2)}
 Deep.slabs(o,[1,2,3].map(i=>turned(rrect(88,0,54,9.5,9),x,y,a+i*Q)),9,0,tint(C.cyan,'#ffffff',this.fl*.5),'#4aa3d4');Deep.holes(o,Deep.FLAT,[1,2,3].map(i=>turned([[R-26,0]],x,y,a+i*Q)[0]),6.5,9,7,'#2a6f9a','#0b2440');
 slab(o,U,15,0,tone('#8fdcff',1),'#4aa3d4');lip(o,U,15,'rgba(255,255,255,.7)',2.5);pit(o,turned(soft(poly(0,0,22,4),4,3),x,y,a+PI/4),15,-8,'#3c97c4','#0b1a34',()=>gem(SQ,x,y,4,15,{yaw:.5*Math.sin(now),pit:.4,rol:a,face:'#16305a',edge:'#0b1a34'}),1)}});

/* the drum is hollow. What is seen, from the back to the front: the trough it lies in, the inside of the far walls with the light falling through their holes, the ball on its way through, the near walls, and the wheels at the ends */
const DR={z:-40,sh:12.5,h:79,wo:88*Math.sin(PI/5),ap:88*Math.cos(PI/5)};DR.ir=DR.ap-DR.sh;DR.wi=DR.ir*Math.tan(PI/5);
Object.assign(KIND.drum,{
touch(x,y,b){if(this.pass)return null;const[u,v]=uv(this,x,y),c=box(u,v,0,0,84,this.len/2);return this.a?{d:c.d,nx:c.ny,ny:c.nx}:c},
/* frame of wall j: a goes round the drum, b along it, n out of it */
wall(j){const a=this.rot.x+j*TAU2/5,s=Math.sin(a),c=Math.cos(a);return{j,c:W3(this,s*DR.ap,0,DR.z+c*DR.ap),a:vec(this,c,0,-s),b:vec(this,0,1,0),n:vec(this,s,0,c),up:c}},
hole(j,k=1){const n=this.F[j];return poly(0,0,(n===3?42:39)*k,n,this.a?PI:-Q).map(p=>n===3?[p[0]+(this.a?8:0),p[1]+(this.a?0:8)]:p)},
/* the ball dives as it goes in */
dive(b){if(!this.pass)return 0;const[u,v]=uv(this,b.x,b.y);return Math.abs(v)>this.len/2?0:DR.z*(1-smooth_(cl((Math.abs(u)-80)/44)))},
draw(){const g=this.m,beat=.5+.5*Math.sin(now*7),x=this.x,y=this.y;
 pit(o,LP(this,rrect(0,0,103,this.len/2,6)),FL,-146,'#5b4a9c','#04020c',()=>{at(-146,()=>{for(let i=-3;i<4;i++){const p=xy(this,-70,i*26),q=xy(this,70,i*26);o.strokeStyle='rgba(140,120,220,.16)';o.lineWidth=6;o.beginPath();o.moveTo(...p);o.lineTo(...q);o.stroke()}})});
 const A=[0,1,2,3,4].map(j=>this.wall(j)).sort((p,q)=>p.up-q.up);
 /* the two ends, from inside */for(const s of[-1,1]){const M={c:W3(this,0,s*DR.h,DR.z),a:vec(this,1,0,0),b:vec(this,0,0,1),n:vec(this,0,-s,0)};if(!Deep.sees(M))continue;const P=[0,1,2,3,4].map(j=>{const a=this.rot.x+(j+.5)*TAU2/5,r=DR.ir/Math.cos(PI/5);return[Math.sin(a)*r,Math.cos(a)*r]});Deep.top3(o,M,P,0,'#8a5a14',.62);Deep.top3(o,M,circ(0,0,30,20),0,'#4a2c08',.8);Deep.top3(o,M,circ(0,0,13,14),0,C.gold,.75)}
 for(const W of A){const M={...W,n:W.n.map(v=>-v)},h=DR.sh;if(!Deep.sees(M,0,0,h))continue;const H=this.hole(W.j),P=[[-DR.wi,-DR.h],[DR.wi,-DR.h],[DR.wi,DR.h],[-DR.wi,DR.h]];Deep.wall3(o,M,H,h,0,'#b8780f',true,.9);o.fillStyle=tone(tint('#a8701a',C.green,g*.35),.42+.2*lum(...M.n)+.16*g*beat);o.beginPath();Deep.path3(o,M,P,h,1);Deep.path3(o,M,H,h,1);o.fill(EV);
  /* ribs, and a row of rivets */o.strokeStyle='rgba(40,20,4,.55)';o.lineWidth=3;for(const v of[-60,60]){const p=Deep.Q(M,-DR.wi,v,h),q=Deep.Q(M,DR.wi,v,h);o.beginPath();o.moveTo(...p);o.lineTo(...q);o.stroke()}o.fillStyle='rgba(255,214,110,.35)';o.beginPath();for(const v of[-69,-50,50,69])for(const u of[-30,0,30]){const p=Deep.Q(M,u,v,h);o.moveTo(p[0]+2.4,p[1]);o.arc(p[0],p[1],2.4,0,TAU2)}o.fill();
  o.strokeStyle=`rgba(255,226,140,${.25+.4*g})`;o.lineWidth=2;Deep.path3(o,M,H,h);o.stroke()}
 if(g>.02)halo(x,y,DR.z,105,C.green,.5*g*(.7+.3*beat))},
rim(s){const M={c:W3(this,0,s*(DR.h+7),DR.z),a:vec(this,1,0,0),b:vec(this,0,0,1),n:vec(this,0,s,0)},I={...M,n:vec(this,0,-s,0)},C1=circ(0,0,94,40),z0=-DR.z;Deep.wall3(o,M,C1,6.6,-6.6,'#ffcf38',false,1.12);
 /* outwards only what rises above the rock can be seen */if(Deep.sees(M,0,z0,6.6)){const t0=Math.asin(z0/94);Deep.top3(o,M,Deep.arc(0,0,94,t0,PI-t0,24),6.6,'#e0a41e',.72)}else if(Deep.sees(I,0,0,6.6))Deep.top3(o,I,C1,6.6,'#e0a41e',.6);
 /* cogs on the tread, so that one sees it roll */const a0=-this.rot.x;o.fillStyle='#6b4308';o.beginPath();for(let i=0;i<20;i++){const a=a0+i*TAU2/20,c=Math.cos(a),q=Math.sin(a);if(q<.05)continue;const K={c:W3(this,c*94,s*(DR.h+7),DR.z+q*94),a:vec(this,-q,0,c),b:vec(this,0,1,0),n:vec(this,c,0,q)};if(Deep.sees(K))Deep.path3(o,K,rrect(0,0,4.6,4.2,1.5,1),0,1)}o.fill()},
front(){const e=Deep.e,far=(this.a?e[0]-this.x:e[1]-this.y)>0?-1:1,f0=mod(this.i,5),beat=.35+.35*Math.sin(now*8);this.rim(far);
 for(const M of[0,1,2,3,4].map(j=>this.wall(j)).sort((p,q)=>p.up-q.up)){if(!Deep.sees(M))continue;const H=this.hole(M.j),h=DR.h+.4,P=[[-DR.wo,-h],[DR.wo,-h],[DR.wo,h],[-DR.wo,h]],l=lum(...M.n),c=tint('#ffcf38','#ffffff',this.fl*.4),on=M.j===f0?this.m:0;
  Deep.wall3(o,M,H,0,-DR.sh,tint('#ffb92a',C.green,on*.7),true,1.05);
  o.fillStyle=tone(c,.22+.92*l);o.beginPath();Deep.path3(o,M,P,0,1);Deep.path3(o,M,H,0,1);o.fill(EV);
  /* a frame let into the plate */const I=[[-DR.wo+6,-h+7],[DR.wo-6,-h+7],[DR.wo-6,h-7],[-DR.wo+6,h-7]];o.lineJoin='round';o.strokeStyle=tone('#7a4c08',.5+l*.6);o.lineWidth=2.4;Deep.path3(o,M,I,0);o.stroke();o.strokeStyle=tone('#fff0a8',.35+l*.8);o.lineWidth=1.4;Deep.path3(o,M,I.map(p=>[p[0]+1.4,p[1]+1.6]),0);o.stroke();
  Deep.heads(o,M,[[-DR.wo+14,-h+16],[DR.wo-14,-h+16],[-DR.wo+14,h-16],[DR.wo-14,h-16]],5.4,6,0,5,tone('#ffe99a',.2+l),tone('#8a5a0a',.4+l*.6));
  /* the lip of the hole */const J=this.hole(M.j,1.13);o.strokeStyle=tone('#fff0a8',.3+l*.85);o.lineWidth=5;Deep.path3(o,M,J,0);o.stroke();if(on>.03){o.strokeStyle=rgba(C.green,on*(.55+beat));o.lineWidth=7;Deep.path3(o,M,this.hole(M.j,1.06),0);o.stroke();o.strokeStyle=`rgba(240,255,250,${on})`;o.lineWidth=2.4;o.stroke()}
  /* light along the ridge */const p=Deep.Q(M,-DR.wo,-h,0),q=Deep.Q(M,-DR.wo,h,0);o.strokeStyle=`rgba(255,246,200,${.25+.5*Math.max(0,l-.4)})`;o.lineWidth=2;o.beginPath();o.moveTo(...p);o.lineTo(...q);o.stroke()}
 this.rim(-far)}});

Object.assign(KIND.hive,{
floor(){const k=1-this.sink;if(k>0)at(FL,()=>{o.globalAlpha=k;const A=[[],[]];for(let i=1;i<7;i++){const p=this.at(i),q=this.at(i%6+1);for(const[a,b,j]of[[p,[this.x,this.y],0],[p,q,i%6+1]])A[this.S[i]&&this.S[j]?1:0].push([a,b])}for(const[w,c,G]of[[15,'rgba(6,3,20,.45)',[...A[0],...A[1]]],[5,'rgba(150,135,215,.35)',A[0]],[5,C.green,A[1]]]){o.strokeStyle=c;o.lineWidth=w;o.beginPath();for(const[a,b]of G){o.moveTo(...a);o.lineTo(...b)}o.stroke()}o.globalAlpha=1})},
stone(i,z){const p=this.at(i),y=this.Y[i].x,r=(i%3)*PI/3,cy=Math.cos(y),sy=Math.sin(y),cr=Math.cos(r),sr=Math.sin(r),dead=this.dead.includes(i),c=[p[0],p[1],z],b=[-sr,cr,0],P=soft(poly(0,0,36.5,6),6,3),T=13,lit=cy<0;
 const A={c,a:[cr*cy,sr*cy,-sy],b,n:[cr*sy,sr*sy,cy]},B={c,a:A.a.map(v=>-v),b,n:A.n.map(v=>-v)};if(lit)halo(p[0],p[1],z,80,C.green,.4);Deep.wall3(o,A,P,T,-T,dead?'#6a648a':tint('#2b8f86',C.green,lit?.6:.1),false,1.05);
 for(const[M,on]of[[A,0],[B,1]]){if(!Deep.sees(M,0,0,T))continue;const f=on?C.green:dead?'#7a7498':'#2a7476',l=.28+.86*lum(...M.n);Deep.top3(o,M,P,T,f,l);o.strokeStyle=on?'rgba(230,255,248,.7)':'rgba(170,220,220,.28)';o.lineWidth=2;Deep.path3(o,M,P,T);o.stroke();
  Deep.pit3(o,M,soft(poly(0,0,21,6),3,2),T,T-11,on?'#25b893':dead?'#4c4668':'#185054',tone(on?'#eafff8':dead?'#2b2742':'#0a2a2e',.4+.65*l),on?()=>{const q=Deep.Q(M,0,0,T-4);Solid.draw(o,HEX,q[0],q[1],9,{yaw:.7*Math.sin(now*1.3+i),pit:.45,face:'#ffffff',edge:'#1f9f80'})}:0,1);
  if(dead){o.strokeStyle=on?'#12664f':'#1b172e';o.lineWidth=3.6;o.lineJoin='miter';for(const S of[[[-30,-12],[-9,6],[2,-10],[29,15]],[[2,-10],[9,-29]],[[-9,6],[-13,29]]]){o.beginPath();S.forEach((q,j)=>{const v=Deep.Q(M,q[0],q[1],T);j?o.lineTo(...v):o.moveTo(...v)});o.stroke()}o.lineJoin='round'}}},
draw(){const E=Deep.e,far=i=>{const p=this.at(i);return(p[0]-E[0])**2+(p[1]-E[1])**2};for(const i of[0,1,2,3,4,5,6].sort((a,b)=>far(b)-far(a))){const p=this.at(i),e=io(cl(this.sink*1.5-(i?.3:0))),z=-14-6*Math.sin(this.B[i]*PI)-150*e,H=soft(poly(p[0],p[1],43,6,(i%3)*PI/3),6,3);pit(o,H,FL,FL-26-110*e,'#7a68c4','#0b0620',e>.02&&e<.98?()=>this.stone(i,z):null);if(e<=.02)this.stone(i,z)}if(this.done)return;
 const hex=(i,q,f)=>{const p=this.at(i);o.beginPath();Deep.path(o,soft(poly(p[0],p[1],q,6,(i%3)*PI/3),5,3),-1);f()};
 /* gold: strike this one */if(this.gl>.02)for(const i of this.P){const w=.5+.5*Math.sin(now*5+i);hex(i,29+2*w,()=>{o.strokeStyle=rgba('#ffe45c',this.gl);o.lineWidth=5;o.stroke()});const p=Deep.P(...this.at(i),0);disc(p[0],p[1],(8+2.5*w)*this.gl+3,C.ink);disc(p[0],p[1],(8+2.5*w)*this.gl,'#ffe45c')}
 /* what the throw that is being aimed would do: green ones come on, pink ones go out, all gold: that is it */const m=this.pv;if(m<0)return;const w=.5+.5*Math.sin(now*11);if(this.stuck(m)){o.setLineDash([6,7]);hex(m,44,()=>{o.strokeStyle='rgba(200,195,225,.9)';o.lineWidth=4;o.stroke()});o.setLineDash([]);return}
 const N=this.near(m),win=this.S.every((v,j)=>v!=N.includes(j));for(const j of N){const on=!this.S[j],c=win?'#ffe45c':on?C.green:'#ff6f9c';hex(j,42+3*w,()=>{o.fillStyle=on?rgba(c,.2+.3*w):rgba('#120a2e',.3+.3*w);o.fill();if(!on)o.setLineDash([8,8]);o.strokeStyle=c;o.lineWidth=j===m?7:4.5;o.stroke();o.setLineDash([])})}}});

Object.assign(KIND.dial,{
floor(){table(this,this.R+7,()=>{const k=this.done?1:this.win?.6+.4*Math.sin(now*12):0;if(k){o.fillStyle=rgba('#ffe45c',.13*k);const P=LP(this,rrect(0,0,this.R,40,10));o.beginPath();P.forEach(p=>o.lineTo(...p));o.fill();/* arrows of light run through the tunnel */o.lineWidth=6;for(let i=-3;i<4;i++){const u=i*44+(now*70)%44;if(Math.abs(u)>this.R-14)continue;o.strokeStyle=rgba('#ffe45c',.75*k*(1-Math.abs(u)/this.R));o.beginPath();for(const[a,b]of[[-9,-17],[5,0],[-9,17]])o.lineTo(...xy(this,u+a,b));o.stroke()}}});corners(this)},
draw(){const all=this.s.every(v=>!v),x=this.x,y=this.y,B=FL-16,RG=[[148,112],[110,74],[72,0]],W=[];
 RG.forEach(([ro,ri],i)=>{const a=this.A[i].x+(this.a?Q:0);for(const h of[0,PI]){const g=Math.asin(51/ro),P=Deep.arc(x,y,ro,a+h+g,a+h+PI-g,i===2?12:20);if(ri){const q=Math.asin(51/ri);P.push(...Deep.arc(x,y,ri,a+h+PI-q,a+h+q,14))}W.push([P,i,a+h])}});
 const k=1-this.op,z=mix(B,0,k),U=circ(x,y,27,24);Deep.group(o,[...W.map(([P,i])=>[P,0,B,HOW[3-i],.8]),...(k>.02?[[U,z,B,'#6a58b0']]:[])]);
 if(k>.02){o.fillStyle='#7a67c4';Deep.path(o,U,z);o.fill();lip(o,U,z,'rgba(220,210,255,.6)',2);pit(o,soft(poly(x,y,18,8),2,2),z,z-16,'#43367c','#0d0722');gem(OCT,x,y,z+8,14*k,{yaw:now*.9,pit:.5,face:C.white,edge:'#8f86b8'})}
 for(const[P,i,a]of W){const c=HOW[3-i],l=this.L[i],pre=this.pre===3-i&&!l?.5+.5*Math.sin(now*9):0,f=all?tint('#fff6d8','#ffe45c',.5+.5*Math.sin(now*7)):tint(tint(c,'#120a2e',.16*(1-pre)),'#fff6d8',Math.max(l*.82,this.K[i]*.6));o.fillStyle=f;Deep.path(o,P,0);o.fill();lip(o,P,0,pre?'#ffffff':'rgba(255,255,255,.6)',pre?3+2.5*pre:2);
  const[ro,ri]=RG[i],rm=i===2?61:(ro+ri)/2,A=j=>a+PI/2+j*(i===2?.36:.62),D=[-1,0,1].map(j=>[x+Math.cos(A(j))*rm,y+Math.sin(A(j))*rm]);
  /* it says which way it will turn, and by how many notches; when it is right it says that */if(l<1){const n=Math.abs(this.s[i]),d=-Math.sign(this.s[i]);o.strokeStyle=rgba('#120a2e',.8*(1-l));o.lineWidth=i===2?3.6:5.5;o.lineCap=o.lineJoin='round';const q=i===2?4.5:8.5;for(let m=0;m<n;m++)for(const e of i===2?[0]:[-1,1]){const w=a+PI/2+e*.5+(m-(n-1)/2)*(i===2?.2:.15),X=x+Math.cos(w)*rm,Y=y+Math.sin(w)*rm,ux=-Math.sin(w)*d,uy=Math.cos(w)*d;o.beginPath();o.moveTo(X-ux*q*.6-uy*q,Y-uy*q*.6+ux*q);o.lineTo(X+ux*q*.6,Y+uy*q*.6);o.lineTo(X-ux*q*.6+uy*q,Y-uy*q*.6-ux*q);o.stroke()}}
  if(l>.3){const S=i===2?[D[1]]:D;Deep.holes(o,Deep.FLAT,S,i===2?6:8,0,9,'#8a7a4a','#2a1c0a');o.fillStyle=rgba(c,l);o.beginPath();for(const q of S){const r=(i===2?4:5.6)*l;o.moveTo(q[0]+r,q[1]);o.arc(q[0],q[1],r,0,TAU2)}o.fill()}}
 /* where the ring that one is about to turn would come to stand */const i=3-this.pre;if(this.pre&&this.s[i]){const n=this.s[i]-Math.sign(this.s[i]),a=n*PI/4+(this.a?Q:0),[ro,ri]=RG[i];o.strokeStyle='rgba(255,255,255,.95)';o.lineWidth=3;o.setLineDash([7,8]);o.lineDashOffset=-now*30;for(const h of i===2?[0]:[0,PI]){const g=Math.asin(45/ro),P=ri?[...Deep.arc(x,y,ro-5,a+h-g,a+h+g,8),...Deep.arc(x,y,ri+5,a+h+Math.asin(45/ri),a+h-Math.asin(45/ri),8)]:[...Deep.arc(x,y,ro-5,a-g,a+g,8),...Deep.arc(x,y,ro-5,a+PI-g,a+PI+g,8)];Deep.path(o,P,0);o.stroke()}o.setLineDash([])}}});

/* ---------- the great door ---------- */
Object.assign(KIND.vault,{floor(){corners(this)},draw(){vaultArt(o,this.x,this.y,this)}});
/* the film also says how bright each lock (rim) and each channel (way) is, and how far the bolts have turned */
function vaultArt(g,x,y,s){const o0=o,e0=Deep.e;o=g;if(!s.k)Deep.eye(x,y+330);const R=150,beat=.5+.5*Math.sin(now*2.6),tn=s.tn*TAU2/5,op=s.op,LZ=-16,X0=x+Math.sin((s.no||0)*26)*4*(s.no||0);
 halo(X0,y,0,R*1.75,'#ffe45c',.1+.12*s.hot);const Ro=circ(X0,y,R,56),Ri=circ(X0,y,R-29,52);
 Deep.wall3(o,Deep.FLAT,Ro,0,FL,'#d9a01c',false,.95);
 /* what is left of the leaves slides away under the frame */o.save();Deep.path(o,Ri,LZ);o.clip();const shut=op<=0;if(shut){o.fillStyle='#44309a';o.fill();o.strokeStyle='rgba(170,150,255,.45)';o.lineWidth=2;o.beginPath();for(let i=0;i<5;i++){const a=-Q+(i+.5)*TAU2/5+tn,p=Deep.P(X0,y,LZ),q=Deep.P(X0+Math.cos(a)*R,y+Math.sin(a)*R,LZ);o.moveTo(...p);o.lineTo(...q)}o.stroke()}
 for(let i=0;i<5;i++){const a=-Q+i*TAU2/5+tn,[n,c]=SOCK[i],k=s.lit[i],ux=Math.cos(a),uy=Math.sin(a),T=P=>turned(P,X0+ux*op*R*1.02,y+uy*op*R*1.02,op*.6),m=op>0||s.hot>0?.02:.006;if(op>.995)continue;
  if(!shut){const S=T([[ux*3,uy*3],...Deep.arc(0,0,R,a-TAU2/10+m,a+TAU2/10-m,14)]);slab(o,S,LZ,LZ-24,'#44309a','#5a42a8');lip(o,S,LZ,'rgba(170,150,255,.35)',2)}
  /* a channel from the middle to its lock */const N=T([[ux*30-uy*4.5,uy*30+ux*4.5],[ux*62-uy*4.5,uy*62+ux*4.5],[ux*62+uy*4.5,uy*62-ux*4.5],[ux*30+uy*4.5,uy*30-ux*4.5]]);pit(o,N,LZ,LZ-8,'#2a1a66',tint('#160c3a',c,.15+.85*(s.way?s.way[i]:k)));
  const[X,Y]=T([[ux*84,uy*84]])[0],Z=soft(poly(X,Y,27,n,-Q+op*.6+(n===4?PI/4:0)*0),n===3?4:3,2);if(k)halo(X,Y,LZ,62,c,.5);pit(o,Z,LZ,LZ-30,tint('#5a42a8',c,.35+.5*k),tint('#0b0524',c,.22*k),k?()=>{const p=Deep.P(X,Y,LZ-20);Key.draw(o,p[0],p[1],17.5,n,{yaw:.35*Math.sin(now*1.5+i),pit:0,rol:a+Q+op*.6,face:c})}:0);lip(o,Z,LZ,k?c:tint('#20143f',c,s.rim?s.rim[i]:.5+.25*beat),3.4)}
 o.restore();Deep.wall3(o,Deep.FLAT,Ri,0,LZ-(op>0?26:0),'#b8790f',true,.95);
 /* the frame itself: a ring, so that whatever lies in it is seen through it */o.fillStyle='#f0bf34';o.beginPath();Deep.path3(o,Deep.FLAT,Ro,0,1);Deep.path3(o,Deep.FLAT,Ri,0,1);o.fill(EV);lip(o,Ro,0,'#ffe99a',2.6);lip(o,circ(X0,y,R-6,48),0,'rgba(122,76,8,.55)',2);lip(o,circ(X0,y,R-24,48),0,'rgba(122,76,8,.55)',2);
 Deep.heads(o,Deep.FLAT,Array.from({length:12},(_,i)=>{const a=(s.bolt||s.tn*TAU2/12)+i/12*TAU2;return[X0+Math.cos(a)*(R-15),y+Math.sin(a)*(R-15),a]}),7,6,0,8,'#fff0a8','#a8700c');
 const h=1-op;if(h>.02){const z=8-44*op,U=circ(X0,y,34*h,30);slab(o,U,z,Math.min(z,LZ),'#f0bf34','#c98f17');lip(o,U,z,'#ffe99a',2);pit(o,circ(X0,y,28*h,26),z,z-10,'#b8790f','#1b0f3b');if(s.hot>0)halo(X0,y,z,80,'#7fd8ff',.6*s.hot);const K=turned([...Deep.arc(0,-6,8.4,PI*.68,PI*2.32,14),[8,15],[-8,15]].map(p=>[p[0]*h,p[1]*h]),X0,y,tn*2.5);pit(o,K,z-10,z-34,tint('#5a6a88','#cfeeff',s.hot),tint('#0a0620','#cfeeff',.12+.88*s.hot))}
 Deep.eye(...e0);o=o0}

Object.assign(KIND.gate,{
touch(x,y){if(this.g>.6)return null;const[u,v]=uv(this,x,y),c=box(u,v,0,0,17,this.len/2);return near(round(x,y,this.x,this.y,26*(1-this.g)),this.a?{d:c.d,nx:c.ny,ny:c.nx}:c)},
floor(){at(FL,()=>{for(const z of this.src){const on=z.on===undefined?z.done:z.on,P=[[z.x,z.y],...(z.via||[]),[this.x,this.y]];o.lineJoin='round';for(const[w,c]of[[17,'rgba(6,3,20,.5)'],[11,'rgba(150,135,215,.22)'],[6,on?C.gold:'#2a1c55']]){o.strokeStyle=c;o.lineWidth=w;o.beginPath();P.forEach(p=>o.lineTo(...p));o.stroke()}if(on){let l=0;const S=P.slice(1).map((p,i)=>{const d=Math.hypot(p[0]-P[i][0],p[1]-P[i][1]);l+=d;return d});for(let j=0;j<3;j++){let q=(now*300+j*l/3)%l;for(let i=0;i<S.length;i++){if(q<S[i]){const k=q/S[i];disc(mix(P[i][0],P[i+1][0],k),mix(P[i][1],P[i+1][1],k),7,'#fffdf5');break}q-=S[i]}}}}})},
draw(){const h=this.len/2,e=smooth(this.g),l=h*(1-e),sx=Math.sin(this.no*26)*6*this.no;pit(o,LP(this,rrect(0,0,20,h,3)),FL,FL-12,'#5b4a9c',Deep.dim(env.wall(),.42-.1*(1-e)));const HV=l<3?[]:[-1,1].map(s=>LP(this,rrect(sx,s<0?-h+l/2:h-l/2,17,l/2,5,3))),hz=mix(0,FL,e),HU=circ(...xy(this,sx,0),26,26);Deep.group(o,[...HV.map(P=>[P,0,FL-12,'#8b7fc8']),...(e<.95?[[HU,hz,FL-12,'#a796e6']]:[])]);for(const s of[-1,1]){if(l<3)continue;const P=HV[s<0?0:1];o.fillStyle='#d9cffa';Deep.path(o,P,0);o.fill();lip(o,P,0,'rgba(255,255,255,.7)',2);const S=[];for(let i=1;i*31<l-6;i++){const w=s<0?-h+l-i*31-8:h-l+i*31+8;if(Math.abs(w)>h-9||Math.abs(w)<33)continue;S.push(LP(this,rrect(sx,w,9,7,3,2)))}for(const[z,c]of[[0,'#8b7fc8'],[-9,'#3b2d72']]){o.fillStyle=c;o.beginPath();for(const P of S)Deep.path3(o,Deep.FLAT,P,z,1);o.fill()}}
 const m=this.src.length;if(e<.95){const z=mix(8,FL,e),[x,y]=xy(this,sx,0),U=circ(x,y,26,26);slab(o,U,z,hz,'#f4efff','#a796e6');lip(o,U,z,'#ffffff',2);for(let i=0;i<m;i++){const a=-Q+i*TAU2/m,q=this.src[i],on=q.on===undefined?q.done:q.on,r=m>1?12.5:0,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r,s=m>1?8:15;if(on)halo(X,Y,z,s*3,C.gold,.6);pit(o,circ(X,Y,s,18),z,z-14,'#8b7fc8',on?C.gold:'#2a1c55',()=>{if(on){const p=Deep.P(X,Y,z-14);disc(p[0]-s*.2,p[1]-s*.2,s*.35,'#fffbe0')}},1)}}}});

/* ---------- stone, light, moulds, keys ---------- */
Object.assign(KIND.cube,{
floor(){const[a,b]=this.mid(),k=1-Math.min(1,this.gone>1?2-this.gone:this.gone);for(const[s,q]of[[31,.38]])at(FL,()=>{o.fillStyle=`rgba(6,3,20,${q*k})`;o.beginPath();o.roundRect(a-s,b-s+4,s*2,s*2,9);o.fill()})},
draw(){const z=this.gone?this.gone<1?1-io(this.gone):back(cl(this.gone-1)):1;if(z<.02)return;const h=this.H*z,sx=Math.sin(this.no*26)*5*this.no;let R=this.M,c=[this.x+sx,this.y,h];if(this.ro){const u=io(this.ro.u),d=this.ro.d,a=u*Q;R=mul(turnM(d,a),this.M);c=[this.x+d[0]*T*u,this.y+d[1]*T*u,h*Math.SQRT2*Math.sin(PI/4+a)]}solidCube([c[0],c[1],FL+c[2]],h,R,this.home?C.gold:'#9fb4ff',this.fl)}});
function solidCube(c,h,R,col,fl=0){const V=(x,y,z)=>R.map(r=>r[0]*x+r[1]*y+r[2]*z);for(const[x,y,z,n]of[[0,0,1,4],[0,0,-1,4],[1,0,0,3],[-1,0,0,3],[0,1,0,6],[0,-1,0,6]]){const a=z?[1,0,0]:[0,0,1],b=[y*a[2]-z*a[1],z*a[0]-x*a[2],x*a[1]-y*a[0]],N=V(x,y,z),M={c:c.map((v,i)=>v+N[i]*h),a:V(...a),b:V(...b),n:N};if(!Deep.sees(M))continue;const l=.3+.86*lum(...N),f=tint(col,'#ffffff',fl*.4),P=rrect(0,0,h,h,h*.13,3);o.fillStyle=o.strokeStyle=tone(f,l);o.lineWidth=1.6;o.lineJoin='round';Deep.path3(o,M,P,0);o.fill();o.stroke();
  Deep.pit3(o,M,soft(poly(0,0,h*.6,n,PI/n),h*.09,2),0,-h*.34,tint(col,C.deep,.25),Deep.dim(col,.34),0,.6+.5*l);o.strokeStyle=`rgba(255,255,255,${.16+.3*l})`;o.lineWidth=1.8;Deep.path3(o,M,rrect(0,0,h*.9,h*.9,h*.1,3),0);o.stroke()}}

Object.assign(KIND.plate,{floor(){const k=this.k0,x=this.x,y=this.y,c=tint('#8f86d8',C.gold,k);pit(o,rrect(x,y,35,35,11),FL,FL-13,c,tint('#1a1040',C.gold,.45*k),()=>at(FL-13,()=>{o.strokeStyle=c;o.lineWidth=4.5;o.setLineDash(k>.5?[]:[12,9]);o.lineDashOffset=-now*18;o.beginPath();o.roundRect(x-24,y-24,48,48,8);o.stroke();o.setLineDash([])}),1);lip(o,rrect(x,y,35,35,11),FL,rgba(c,.8),2.5);if(k>.05)halo(x,y,FL,95,C.gold,.4*k)}});

Object.assign(KIND.lamp,{
touch(x,y){const a=this.dir*PI/4;return near(round(x,y,this.x+Math.cos(a)*24,this.y+Math.sin(a)*24,13),round(x,y,this.x,this.y,26))},
floor(){at(-10,()=>{for(const s of this.ray||[]){for(const[w,c]of[[17,rgba('#ffe88a',.3)],[6,'#fffbe0']]){o.strokeStyle=c;o.lineWidth=w+(w>20?4*Math.sin(now*5):0);o.beginPath();o.moveTo(s[0],s[1]);o.lineTo(s[2],s[3]);o.stroke()}const l=Math.hypot(s[2]-s[0],s[3]-s[1]);for(let i=0;i<l/90;i++){const k=((i*90+now*220)%l)/l;disc(mix(s[0],s[2],k),mix(s[1],s[3],k),3.4,'#ffffff')}}});},
draw(){const a=this.dir*PI/4,x=this.x,y=this.y,W=turned(rrect(24,0,13,12,4,2),x,y,a);const U=circ(x,y,26,28);Deep.group(o,[[W,0,-26,'#c98f17'],[U,0,FL,'#c98f17']]);for(const[P,c]of[[W,'#e8b82e'],[U,'#ffd23f']]){o.fillStyle=c;Deep.path(o,P,0);o.fill()}lip(o,circ(x,y,26,28),0,'#fff0a8',2);pit(o,circ(x,y,18.5,22),0,-20,'#b8870f','#93702f');gem(OCT,x,y,5,12.5,{yaw:now*1.6,pit:.4,face:'#fffbe0',edge:'#d9a820'})}});

Object.assign(KIND.mirror,{
floor(){const x=this.x,y=this.y,U=circ(x,y,30,30);slab(o,U,-4,FL,'#5a4a9c','#4b3f86');lip(o,U,-4,'#a99fe6',2.5);pit(o,circ(x,y,24,26),-4,-16,'#4b3f86','#1b1140',()=>at(-16,()=>{o.strokeStyle='rgba(160,150,230,.5)';o.lineWidth=2;o.beginPath();for(let i=0;i<8;i++){const a=i*PI/4;o.moveTo(x+Math.cos(a)*17,y+Math.sin(a)*17);o.lineTo(x+Math.cos(a)*22,y+Math.sin(a)*22)}o.stroke()}),1)},
draw(){const a=this.A.x,x=this.x,y=this.y,W=turned(rrect(0,0,30,5.2,3,2),x,y,a),G=turned(rrect(0,0,26,2,1,1),x,y,a);slab(o,W,30,-16,'#eaf6ff',tint('#8fc4f4','#ffffff',this.fl*.6),1.45);o.fillStyle='#8fd0ff';Deep.path(o,G,30);o.fill();for(const s of[-1,1])slab(o,circ(...turned([[s*27,0]],x,y,a)[0],6.4,14),33,-16,'#c9bcff','#6a5fa0');const q=turned([[-14,0],[4,0]],x,y,a).map(p=>Deep.P(p[0],p[1],30));o.strokeStyle='#ffffff';o.lineWidth=2.6;o.beginPath();o.moveTo(...q[0]);o.lineTo(...q[1]);o.stroke()}});

Object.assign(KIND.crystal,{draw(){const k=this.k0,x=this.x,y=this.y,c=tint('#8f7fe0','#ffe45c',k),U=circ(x,y,24,26);halo(x,y,0,120,'#ffe88a',.6*k);slab(o,U,-2,FL,tint('#6a58b0','#ffd23f',k*.6),'#4b3f86');lip(o,U,-2,c,3);pit(o,soft(poly(x,y,18,6),3,2),-2,-24,tint('#4b3f86','#e0a91f',k),tint('#0d0722','#fff3b0',k*.8));gem(GEM,x,y,12+4*Math.sin(now*2)*(.4+k),27,{yaw:now*(.7+2*k),pit:.25,face:tint('#b9b0ff','#fff3b0',k),edge:tint('#6f61b8','#e0a91f',k)})}});

Object.assign(KIND.pad,{floor(){const c=PADC[this.n],P=soft(poly(this.x,this.y,45+10*this.p0,this.n,-Q),5,3);halo(this.x,this.y,FL,90,c,.18+.5*this.p0);pit(o,P,FL,FL-24,c,tint('#0d0722',c,.16+.5*this.p0),()=>at(FL-24,()=>{o.strokeStyle=rgba(c,.6);o.lineWidth=3;gon(this.x,this.y,26,this.n,-Q+now*.6);o.stroke()}),1);lip(o,P,FL,c,3.5)},
draw(){const c=PADC[this.n],s=GON[this.n]||(GON[this.n]=Solid.make({out:Solid.round(Solid.gon(this.n,1),.12,3),holes:[Solid.round(Solid.gon(this.n,.5),.06,3)],th:.42}));Deep.shade(o,this.x,this.y,13,.5,FL-24);gem(s,this.x,this.y,8+6*Math.sin(now*2.2),19*(1+.4*this.p0),{yaw:now*1.7,pit:.35,face:c})}});

/* a key that has been found goes round the ball on a slanted ring: half of the way behind it, half in front. It is drawn where it is, not where it was found */
Object.assign(KIND.key,{
look(){const c=KEYC[this.n],y=this.got?0:5*Math.sin(now*2.2),s=(this.fly?mix(17,26,Math.sin(this.fT*PI)*.6+this.fT*.4):this.got?14:27)*this.s0,z=this.got?this.pz||0:16+y,p=Deep.P(this.px,this.py,z);Key.draw(o,p[0],p[1],s*Deep.k(z)*(this.got&&!this.fly?1+(this.pz||0)/170:1),this.n,{yaw:now*1.7+(this.fly?this.fT*7:0)+(this.i||0),pit:.28*Math.sin(now*1.3),rol:.2,face:c})},
floor(){if(this.in||this.s0<.02||this.got)return;const c=KEYC[this.n],x=this.x,y=this.y;if(this.from){halo(x,y,0,110,c,.35);return}const P=soft(poly(x,y,44,this.n),6,3);halo(x,y,FL,120,c,.32);pit(o,P,FL,FL-18,c,tint('#0d0722',c,.2),0,.8);lip(o,P,FL,c,3);Deep.shade(o,x,y,15,.5,FL-18)},
draw(){if(this.in||this.s0<.02||this.got&&!this.fly&&(this.pz||0)>=0)return;if(!this.fly)this.look()},
mid(){if(!this.in&&this.got&&!this.fly&&(this.pz||0)>=0)this.look()},
front(){if(this.fly&&!this.in)this.look()}});

/* ================= light ================= */
const D8=[[1,0],[.7071,.7071],[0,1],[-.7071,.7071],[-1,0],[-.7071,-.7071],[0,-1],[.7071,-.7071]];
function shine(){for(const z of L.pz)if(z.k==='crystal')z.hitBy=0;for(const z of L.pz)if(z.k==='lamp'){z.ray=[];let[dx,dy]=D8[z.dir],x=z.x+dx*30,y=z.y+dy*30,sx=z.x,sy=z.y,last=z;for(let n=0,b=0;n<900&&b<12;n++){x+=dx*6;y+=dy*6;if(!openAt(L,x,y)){z.ray.push([sx,sy,x,y]);sx=null;break}let end=0;for(const q of L.pz){if(q===last||q===z)continue;if(q.k==='mirror'){if(Math.hypot(q.x-x,q.y-y)<7){const m=mod(q.m,4)*PI/4,lx=Math.cos(m),ly=Math.sin(m),d=dx*lx+dy*ly;z.ray.push([sx,sy,q.x,q.y]);sx=x=q.x;sy=y=q.y;const nx=2*d*lx-dx,ny=2*d*ly-dy;if(nx*dx+ny*dy<-.99){end=1;sx=null}dx=nx;dy=ny;last=q;b++;break}}else if(q.k==='crystal'){if(Math.hypot(q.x-x,q.y-y)<16){q.hitBy=1;z.ray.push([sx,sy,q.x,q.y]);sx=null;end=1;break}}else if(q.touch&&q.k!=='lamp'&&q.k!=='key'){const c=q.touch(x,y);if(c&&c.d<1){z.ray.push([sx,sy,x,y]);sx=null;end=1;break}}}if(last&&last.k==='mirror'&&Math.hypot(last.x-x,last.y-y)>20)last=null;if(end)break}if(sx!==null)z.ray.push([sx,sy,x,y])}
 for(const z of L.pz)if(z.k==='crystal'){const on=!!z.hitBy;if(on!==z.on){z.on=on;ver++;if(on){chime(4,.14);chime(6,.12);chime(8,.1);ring(z.x,z.y,6,170);puff(z.x,z.y,14)}}}}


/* ================= the rooms. Squares of 60, dug by hand ================= */
const dig=R=>{const open=new Set();for(const[x0,y0,x1,y1]of R)for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)open.add(key(x+2048,y+2048));return{open,isOpen:(x,y)=>open.has(key(x+2048,y+2048))}};
/* z('knock',x,y,{..}) puts a thing at a square. walk: where the bot goes, in order. A thing in that list means: stay until it is solved. [thing,side] is a wheel to be left by that side */
function room(rects,exit,gems,coins,make){const M={sp:{},segs:[],ents:[],doors:[],route:[],cps:[],coins:[],water:false,chase:0,core:null,...dig(rects),gems:gems.map(([x,y])=>({x:x*T,y:y*T,got:0})),exit:{x:exit[0]*T,y:exit[1]*T},start:{x:0,y:0},pz:[]};
 const z=(k,x,y,p={})=>{const e=Object.assign(KIND_(k),{k,x:x*T,y:y*T,x0:x,y0:y,tx:x,ty:y},p);M.pz.push(e);return e},walk=(...W)=>{for(const w of W){if(Array.isArray(w)&&w[0].k){const[q,g]=w;M.route.push({x:q.x,y:q.y,ok:b=>{const d=Math.hypot(b.x-q.x,b.y-q.y);return q.cell(b)===g&&d>165&&d<330},hint:b=>q.hint(b,g),pz:q})}else if(Array.isArray(w))M.route.push({x:w[0]*T,y:w[1]*T});else if(w.k==='key')M.route.push({x:w.x,y:w.y,ok:()=>w.got,hint:()=>({go:[w.x,w.y]}),pz:w});else M.route.push({x:w.x,y:w.y,ok:()=>w.done,hint:b=>w.hint(b),pz:w})}};
 make(z,walk,M);M.route.push({x:M.exit.x,y:M.exit.y,exit:1});M.shape=M.pz.some(q=>q.k==='drum');outline(M);distances(M);
 for(const[x0,y0,x1,y1,n]of coins)for(let i=0;i<n;i++){const u=n>1?i/(n-1):0,x=(x0+(x1-x0)*u)*T,y=(y0+(y1-y0)*u)*T;M.coins.push({x,y,x0:x,y0:y,got:0,i:M.coins.length})}return M}
/* a copy that keeps its getters */
const KIND_=k=>Object.defineProperties({},Object.getOwnPropertyDescriptors(KIND[k])),link=(...Z)=>Z.forEach(z=>z.link=Z.filter(q=>q!==z));
const DIE=c=>({k:'die',x:c.x0*T,y:c.y0*T,get done(){return c.home},hint:b=>c.hint(b)});
const ROOMS=[
/* the hall the film ends in: the great door above, and one of each kind round it, every one with a key behind */
()=>room([[-2,-5,2,-1],[-15,0,15,4],[-16,1,-16,3],[-21,0,-17,4],[-25,1,-22,3],[16,1,16,3],[17,0,21,4],[22,1,25,3],[-10,5,-8,10],[-11,8,-7,11],[-1,5,1,5],[-4,6,4,14],[8,5,10,10],[7,9,11,12],[-13,-3,-11,-1],[11,-3,13,-1]],[0,-3],[[-12,-2],[12,-2],[3.4,13.4]],[[-13,2,-4,2,9],[4,2,13,2,9],[-1,3,1,3,3]],(z,walk)=>{
 const v=z('vault',0,-3),kn=z('knock',-9,6.3,{a:1,len:186,want:[1,3,2]}),tu=z('turn',-19,2,{r0:2,goal:2,n:4}),dr=z('drum',9,6.7,{a:1,len:186,F:[8,3,6,4,5]}),hi=z('hive',0,10,{mix:[4,2],easy:1}),di=z('dial',19,2,{s0:[2,3,3]});
 const K=[z('key',-9,9.6,{n:3}),z('key',-23.7,2,{n:4}),z('key',9,10.6,{n:5}),z('key',0,10,{n:6,from:hi}),z('key',23.7,2,{n:8})];
 walk([-6,2],[-9,3],kn,K[0],[-9,3],[-14.6,2],tu,K[1],[tu,0],[0,3],[0,5],hi,K[3],[0,5],[9,2.6],dr,K[2],[9,3],[14.6,2],di,K[4],[15,2],[0,1.4])}),
/* what the walls say: the second pair is shy, its buttons are all alike */
()=>room([[-2,-2,2,2],[3,-1,17,1],[18,-2,22,2],[19,3,21,12],[16,13,22,17],[2,14,15,16],[-3,12,1,18],[8,-5,10,-2],[11,17,13,20],[17,18,19,20]],[-1,15],[[9,-4],[12,19.3],[18,19.6]],[[4,0,6,0,3],[9,0,12,0,4],[20,3,20,5,3],[20,9,20,11,3],[12,15,14,15,3]],(z,walk)=>{const g={len:186};walk(z('knock',7.5,0,{...g,want:[1,3]}),[10,0],z('knock',14,0,{...g,want:[2,1,3]}),[20,0],z('knock',20,7,{...g,a:1,want:[1,1,2],shy:1}),[20,10],[19,15],z('knock',8,15,{...g,want:[3,1,2,3],shy:1}))}),
/* wheels. The two in the middle are on one chain: turn the one and the other goes back */
()=>room([[-2,-1,3,1],[4,-2,8,2],[5,3,7,6],[9,-1,12,1],[13,-2,17,2],[18,-1,21,1],[14,3,16,6],[13,7,17,11],[9,8,12,10],[4,7,8,11],[5,12,7,14],[3,15,9,19],[14,12,16,15]],[6,17],[[6,5.6],[20.6,0],[15,14.6]],[[0,0,3,0,4],[9.5,0,12,0,3],[15,3.5,15,6,3],[9,9,12,9,4],[6,12.5,6,14,2]],(z,walk)=>{const A=z('turn',6,0,{r0:0,goal:0}),B=z('turn',15,0,{r0:0,goal:1}),C_=z('turn',15,9,{r0:1,goal:2}),D=z('turn',6,9,{r0:2,goal:1});link(B,C_);walk([2,0],A,B,C_,D)}),
/* drums, and the plates that give you a shape. The last two are geared to each other */
()=>room([[-2,-2,2,2],[3,-1,6,1],[7,-1,9,1],[10,-3,16,3],[17,-1,19,1],[20,-3,26,3],[22,4,24,7],[22,8,24,10],[22,11,24,13],[19,14,27,19],[12,4,14,7],[-1,3,1,6],[27,-1,29,1]],[23,17],[[13,6.6],[0,5.6],[28.6,0]],[[3,0,5,0,3],[11,0,15,0,5],[21,0,25,0,5],[23,11.5,23,13,2]],(z,walk)=>{const g={len:186},a=z('drum',8,0,{...g,F:[6,3,8,5,4]}),b=z('drum',18,0,{...g,F:[4,7,5,3,6],i0:1}),c=z('drum',23,8.6,{...g,a:1,F:[8,5,3,7,4]});z('pad',13,-2,{n:5});z('pad',22,2,{n:4});z('pad',25,-2,{n:7});link(b,c);walk(a,[13,0],b,[23,0],c)}),
/* combs. The first one shows how, in the third a stone is cracked */
()=>room([[-2,-2,2,2],[3,-1,4,1],[5,-4,13,4],[14,-1,18,1],[19,-4,27,4],[22,5,24,9],[19,10,27,18],[14,13,18,15],[8,11,13,17],[8,5,10,7],[28,-1,30,1]],[10.5,14],[[9,6.6],[29.6,0],[26.6,17.6]],[[3,0,5,0,3],[14.5,0,18,0,3],[23,5.5,23,9,3],[14,14,18,14,4]],(z,walk)=>{const g={len:186},h1=z('hive',9,0,{mix:[0],easy:1}),h2=z('hive',23,0,{mix:[1,3]}),h3=z('hive',23,14,{mix:[2,5],dead:[3]});z('gate',16,0,{...g,src:[h1]});z('gate',23,7,{...g,a:1,src:[h2]});z('gate',16,14,{...g,src:[h3]});walk([4,0],h1,[13,0],[18,0],h2,[23,4],[23,9.6],h3,[19,14])}),
/* dials, each further from home than the last */
()=>room([[-2,-1,5,1],[6,-2,10,2],[11,-1,15,1],[16,-2,20,2],[21,-1,24,1],[25,-2,29,2],[26,3,28,5],[25,6,29,10],[26,11,28,13],[24,14,30,18],[12,2,14,4],[30,-1,31,1],[1,2,3,4]],[27,16],[[13,3.6],[31,0],[2,3.6]],[[0,0,5,0,5],[11,0,15,0,4],[21,0,24,0,4],[27,3,27,5,2],[27,11.5,27,13,2]],(z,walk)=>{walk(z('dial',8,0,{s0:[3,3,0]}),[13,0],z('dial',18,0,{s0:[1,3,2]}),[23,0],[27,0],z('dial',27,8,{a:1,s0:[2,0,1]}))}),
/* stone dice */
()=>room([[-2,-3,9,3],[10,-1,14,1],[15,-5,25,5],[19,6,21,10],[14,11,26,19],[9,14,13,16],[2,12,8,18],[3,4,5,6],[26,-1,28,1]],[4,15],[[4,5.6],[27.6,0],[25.4,18.4]],[[-1,0,1,0,3],[10.5,0,14,0,4],[20,7,20,10,3],[9,15,13,15,4]],(z,walk)=>{const g={len:186},a=z('cube',3,0),p=z('plate',7,0),b=z('cube',18,-2),q=z('plate',22,2),c=z('cube',17,14),d=z('cube',23,16),u=z('plate',20,17),v=z('plate',20,13);z('gate',12,0,{...g,src:[p]});z('gate',20,8,{...g,a:1,src:[q]});z('gate',11,15,{...g,src:[u,v]});walk(DIE(a),[9,0],[15,0],DIE(b),[20,5],[20,10.4],DIE(c),DIE(d),[14,15])}),
/* light that does no harm */
()=>room([[-2,-4,11,4],[12,-1,16,1],[17,-5,29,5],[22,6,24,10],[17,11,29,19],[12,14,16,16],[5,12,11,18],[-2,5,0,7],[30,-1,32,1]],[7,15],[[-1,6.6],[31.6,0],[28.4,18.4]],[[1,0,6,0,5],[12.5,0,16,0,3],[23,7,23,10,3],[12,15,16,15,4]],(z,walk)=>{const g={len:186},m=(x,y,m0,want)=>z('mirror',x,y,{m0,want});z('lamp',-1,-3,{dir:0});const a=m(8,-3,3,1),c1=z('crystal',8,3);z('gate',14,0,{...g,src:[c1]});
 z('lamp',18,-4,{dir:2});const b=m(18,3,0,1),c=m(28,3,1,3),d=m(28,-4,2,1),c2=z('crystal',21.5,-4);z('gate',23,8,{...g,a:1,src:[c2]});
 z('lamp',18,13,{dir:0});const e=m(28,13,3,1),f=m(28,18,1,3),c3=z('crystal',20,18),cu=z('cube',24,13),pl=z('plate',24,16);z('gate',14,15,{...g,src:[c3,pl]});walk([1,0],a,[10,0],[18,0],b,c,d,[23,5],[23,10.4],DIE(cu),e,f,[17,15])}),
/* shapes and voices */
()=>room([[-2,-2,2,2],[3,-1,13,1],[14,-3,20,3],[16,4,18,6],[15,7,19,11],[16,12,18,18],[12,19,22,24],[5,20,11,22],[-1,18,4,24],[21,-1,23,1],[7,2,9,4],[23,20,25,22]],[1,21],[[22.6,0],[8,3.6],[24.6,21]],[[3,0,4.6,0,2],[8,0,9,0,2],[17,4,17,6,2],[17,16.6,17,18,2],[9.6,21,11,21,2]],(z,walk)=>{const g={len:186};walk(z('knock',6,0,{...g,want:[2,3,1],shy:1}),[8.5,0],z('drum',11.4,0,{...g,F:[7,4,8,3,6]}),[15,0]);z('pad',19,-2,{n:8});z('pad',15,2,{n:3});walk(z('dial',17,9,{a:1,s0:[3,2,3]}),[17,12],z('drum',17,14.6,{...g,a:1,F:[5,3,7,4,6],i0:2}),[17,19]);z('pad',13,23,{n:6});walk(z('knock',8,21,{...g,want:[1,3,1,2],shy:1}))}),
/* a wheel, two lamps, and a comb behind them */
()=>room([[-2,-1,3,1],[4,-2,8,2],[9,-1,11,1],[5,3,7,5],[0,6,14,16],[15,9,18,11],[19,6,27,14],[22,15,24,18],[19,19,27,24],[-3,9,-1,11],[28,9,30,11]],[23,22],[[10.6,0],[-2.6,10],[29.6,10]],[[0,0,3,0,4],[6,3,6,5,3],[15,10,18,10,3],[23,17.6,23,18.6,2]],(z,walk)=>{const g={len:186},m=(x,y,m0,want)=>z('mirror',x,y,{m0,want}),A=z('turn',6,0,{r0:2,goal:1});z('lamp',1,7,{dir:0});const a=m(13,7,2,1),b=m(13,15,1,3),c=m(8,15,3,1),c1=z('crystal',8,11);z('lamp',1,13,{dir:0});const d=m(4,13,0,3),c2=z('crystal',4,9.5);z('gate',16.5,10,{...g,src:[c1,c2]});const h=z('hive',23,10,{mix:[1,2,4],dead:[3]});z('gate',23,16.4,{...g,a:1,src:[h]});walk(A,[6,6],d,c,a,b,[12,10],[18,10],h,[23,14])}),
/* one of nearly everything */
()=>room([[-2,-2,2,2],[3,-1,5,1],[6,-5,18,5],[19,-1,22,1],[23,-2,27,2],[28,-1,30,1],[31,-2,35,2],[32,3,34,9],[29,10,37,18],[25,13,28,15],[18,11,24,17],[11,6,13,8],[36,-1,38,1],[-1,3,1,5]],[21,14],[[12,7.6],[37.6,0],[0,4.6]],[[3,0,5,0,3],[21.6,0,22,0,1],[28,0,30,0,3],[33,3,33,4,2],[25.4,14,25.4,14,1]],(z,walk)=>{const g={len:186},cu=z('cube',9,-2),p=z('plate',15,2);z('lamp',7,-4,{dir:2});const a=z('mirror',7,4,{m0:3,want:1}),c1=z('crystal',17.4,4);z('gate',20.5,0,{...g,src:[p,c1]});const di=z('dial',25,0,{s0:[1,2,2]}),k=z('knock',33,6,{...g,a:1,want:[3,3,1,2],shy:1}),h=z('hive',33,14,{mix:[1,4,6],dead:[0]});z('gate',26.6,14,{...g,src:[h]});walk([6,0],DIE(cu),a,[18,0],[21.8,0],di,[30,0],[33,0],k,[33,10],h,[29,14])}),
/* the heart of it: the same five questions, asked by somebody who no longer goes easy on you */
()=>room([[-2,-2,2,26],[-2,27,2,31],[-9,1,-3,3],[-14,0,-10,4],[3,1,3,3],[4,0,8,4],[9,1,12,3],[-4,11,-3,13],[-13,8,-5,16],[3,11,3,13],[4,10,8,14],[9,11,10,13],[11,10,15,14],[12,15,14,18],[3,21,13,23],[14,20,17,24],[-6,21,-3,23]],[0,29],[[-5.4,22],[-13.4,.8],[16.6,20.6]],[[0,3,0,9,7],[0,14,0,20,7]],(z,walk)=>{const g={len:186},v=z('vault',0,29),kn=z('knock',-6,2,{...g,want:[2,1,3,2],shy:1}),di=z('dial',6,2,{s0:[1,0,2]}),hi=z('hive',-9,12,{mix:[1,3,5],dead:[0,6]}),A=z('turn',6,12,{r0:1,goal:0}),B=z('turn',13,12,{r0:2,goal:1}),d1=z('drum',5.6,22,{...g,F:[7,5,8,4,6]}),d2=z('drum',11,22,{...g,F:[3,6,4,8,5],i0:3});link(A,B);link(d1,d2);z('pad',-1.2,17,{n:6});z('pad',1.2,17,{n:4});
 const K=[z('key',-12,2,{n:3}),z('key',11,2,{n:8}),z('key',-9,12,{n:6,from:hi}),z('key',13,17.2,{n:4}),z('key',15.5,22,{n:5})];walk([-2,2],kn,K[0],[-2,2],[2,2],di,K[1],[2,2],[-2,12],hi,K[2],[-2,12],[2,12],A,B,K[3],[B,2],[A,2],[0,12],[0,20],[2,22],d1,d2,K[4],[2,22],[0,25])}),
];

/* ================= the frame round it all ================= */
/* nothing between two points, not even a stone */
const free=(x0,y0,x1,y1,r=13)=>{const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/14));for(let i=0;i<=n;i++)if(solid(L,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,r))return false;return true};
function begin(M,on){L=M;thrown=0;arr=0;live=on;busy=null;intro=null;ghost=0;idle=0;t=0;dot=null;ver++;if(!L.pz)return;for(const z of L.pz){z.last=-1;z.no=z.fl=0;z.used=false;z.t1=undefined}for(const z of L.pz)z.reset();if(L.pz.some(z=>z.k==='lamp'))shine()}
function touch(M,x,y,best,ball){let c=null;for(const z of M.pz){if(!z.touch||Math.abs(z.x-x)>260||Math.abs(z.y-y)>260)continue;const q=z.touch(x,y,ball);if(q&&q.d<best){best=q.d;c=q;c.o=z}}return c}
/* the ball has struck z. shot: the number of the throw; the first touch of each throw is the one that counts */
/* how hard a blow counts is how hard the ball was thrown, the same number that the three dots show while one aims: a wall on the way takes nothing off it */
function hit(z,b,v,h,vx,vy,shot){if(z.last===shot||v<45||busy)return;if(!z.hit)return;const l=z.last;z.last=shot;idle=0;z.hit(b,{v,p:force(thrown||v),x:b.x-h.nx*b.r,y:b.y-h.ny*b.r,nx:h.nx,ny:h.ny,vx,vy},l)}
function step(dt,b){if(!L||!L.pz)return;t+=dt;const v0=ver;for(const z of L.pz){z.step&&z.step(dt,b);/* a way that is just opening: the bot has to look again */if(z.t1!==undefined&&z.done&&t-z.t1<2.2&&(t*4|0)!==((t-dt)*4|0))ver++}if(L.lit===undefined)L.lit=L.pz.some(z=>z.k==='lamp');if(L.lit&&(ver!==v0||(L.li=(L.li||0)+dt)>.05)){L.li=0;shine()}}
const FAR={vault:[190,190],turn:[180,190],dial:[180,190],hive:[180,180],drum:[125,125],knock:[110,110],gate:[110,2000],lamp:[60,3000],cube:[60,60]};
/* seen: where a thing is now. A key that is carried is with the ball, however far away it was found */
const drawAll=(g,f)=>{o=g;for(const z of L.pz)if(z[f]&&(z.px===undefined?env.seen(z.x,z.y,f==='floor'&&FAR[z.k]?FAR[z.k][1]:FAR[z.k]?FAR[z.k][0]:60):env.seen(z.px,z.py,70))){o.save();o.lineJoin=o.lineCap='round';z[f]();o.restore()}};
/* what is under the ball, and what hangs over it */
/* what floats throws a shadow on the floor */
function shades(g){o=g;const A=[];for(const c of L.coins)if(!c.got&&env.seen(c.x,c.y,30))A.push([c.x,c.y,8]);for(const q of L.gems)if(!q.got&&env.seen(q.x,q.y,30))A.push([q.x,q.y,15]);Deep.shades(o,A,.36)}
function under(g,n,b){if(!L.pz)return;now=n;drawAll(g,'floor');if(b&&!depth(b))Deep.shade(o,b.x,b.y,15,.55);drawAll(g,'draw')}
function mid(g,n){if(L.pz){now=n;drawAll(g,'mid')}}
function front(g,n){if(L.pz){now=n;drawAll(g,'front')}}
/* how deep the ball is: it dives while it passes through a drum */
function depth(b){let d=0;for(const z of L.pz)if(z.dive&&Math.abs(z.x-b.x)<140&&Math.abs(z.y-b.y)<140)d=Math.min(d,z.dive(b));return d}
/* the blue pixel that came along: it keeps close, and when the ball has not moved for a while it shows a throw that would help */
function next(b){let r=null;for(const z of L.pz){if(z.done||!z.hint||z.k==='key'&&z.got)continue;const d=Math.hypot(z.x-b.x,z.y-b.y);if(d>620||r&&d>r.d)continue;const h=z.hint(b);if(h)r={d,z,h}}return r}
/* which stone of a comb the throw would strike: the flight as the dotted line shows it, one wall on the way allowed */
function foresee(b,A){const hv=L.pz.filter(z=>z.k==='hive'&&!z.done&&Math.hypot(z.x-b.x,z.y-b.y)<720);if(!hv.length)return;let X=b.x,Y=b.y,vx=A.dx/A.p,vy=A.dy/A.p,left=100+A.v*.6,hop=0;while(left>0){X+=vx*6;Y+=vy*6;left-=6;const h=solid(L,X,Y,b.r);if(!h)continue;const z=h.pz,nx=h.nx,ny=h.ny;X=h.x;Y=h.y;if(vx*nx+vy*ny>=0)continue;if(z){if(hv.includes(z)){let m=0,d=1e9;for(let i=0;i<7;i++){const p=z.at(i),q=Math.hypot(p[0]-X+nx*b.r,p[1]-Y+ny*b.r);if(q<d){d=q;m=i}}z.pv=m}return}if(++hop>1)return;const vn=vx*nx+vy*ny;vx-=2*vn*nx;vy-=2*vn*ny}}
function over(g,n,real,b,aim,s){if(!L.pz)return;o=g;now=n;o.save();let nd=null,nq=620;for(const z of L.pz)if(z.k==='dial'){z.pre=0;const q=Math.hypot(z.x-b.x,z.y-b.y);if(!z.done&&q<nq){nq=q;nd=z}}if(nd&&aim&&aim.f>0)nd.pre=force(60+1050*aim.f**1.5);for(const z of L.pz)if(z.k==='hive')z.pv=-1;if(aim&&aim.p>.06)foresee(b,aim);if(aim&&aim.f>0&&L.pz.some(z=>(z.k==='knock'||z.k==='dial')&&!z.done&&Math.hypot(z.x-b.x,z.y-b.y)<480)){const p=force(60+1050*aim.f**1.5);for(let i=1;i<=3;i++){const a=PI*.5+(i-2)*.42,x=b.x+Math.cos(a)*50,y=b.y+Math.sin(a)*50;o.globalAlpha=i<=p?1:.35;disc(x,y,[0,5,7.5,10][i]+2,C.ink);disc(x,y,[0,5,7.5,10][i],i<=p?HOW[p]:'#8f86b8')}o.globalAlpha=1}
 if(live&&!busy){const still=Math.hypot(b.vx,b.vy)<40&&!aim;idle=still?idle+real:0;if(!dot)dot={x:b.x-26,y:b.y-40};let tx=b.x-27+3*Math.sin(n*1.7),ty=b.y-32+4*Math.cos(n*2.1),k=5;ghost=0;if(idle>8){const r=next(b);if(r){const h=r.h,q=(idle-8)%3.4;const A=h.from&&Math.hypot(h.from[0]-b.x,h.from[1]-b.y)>60?h.from:[b.x,b.y],B=h.wall?[b.x,b.y-110]:h.to||h.go;const P=[[b.x,b.y],A,B];const l1=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),l2=Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]),f=cl(q/2)*(l1+l2);const at=f<l1&&l1>1?[mix(P[0][0],P[1][0],f/l1),mix(P[0][1],P[1][1],f/l1)]:[mix(P[1][0],P[2][0],l2?(f-l1)/l2:1),mix(P[1][1],P[2][1],l2?(f-l1)/l2:1)];tx=at[0];ty=at[1];k=14;ghost=1;o.setLineDash([3,13]);o.strokeStyle=rgba(C.cyan,.75);o.lineWidth=5;o.beginPath();P.forEach(p=>o.lineTo(...p));o.stroke();o.setLineDash([]);if(h.p&&q>1.5&&!h.wall)for(let i=1;i<=3;i++){o.globalAlpha=i<=h.p?1:.25;disc(B[0]-20+(i-1)*20,B[1]-40,[0,5,7,9][i],i<=h.p?HOW[h.p]:'#8f86b8')}o.globalAlpha=1}}
  const e=1-Math.exp(-real*k);dot.x+=(tx-dot.x)*e;dot.y+=(ty-dot.y)*e;disc(dot.x,dot.y,21,rgba(C.blue,.26));o.fillStyle=C.blue;const q=8,G=2;o.fillRect(Math.round((dot.x-q/2)/G)*G,Math.round((dot.y-q/2)/G)*G,q,q)}o.restore()}
/* where the camera looks: at the great door while it opens, and on the way in from the film */
/* the film ends on the great door; the maze begins on it, from the same distance, and then draws back to the ball */
let arr=0,arrA=0;const arrive=tall=>{const v=L.pz.find(z=>z.k==='vault');if(!v)return null;arr=.001;arrA=tall?1:0;return[v.x,v.y+(tall?-40:11),tall?[350,780]:[350,610]]};
function arrCam(b,real,fit){const v=L.pz.find(z=>z.k==='vault'),k=io(sg(arr,.7,2.5)),y=v.y+(arrA?-40:11);arr+=real;if(arr>2.6)arr=0;return[mix(v.x,b.x,k),mix(y,b.y,k),mix(fit(350,arrA?780:610),1,k),60]}
function cam(b){if(busy){const z=busy,u=z.T,k=sg(u,3.4,4.4);return[z.x+(b.x-z.x)*.15,z.y+(b.y-z.y)*.22,mix(1.05,.95,k),3.2]}return null}
/* how much of it is done, for the bar on top */
const share=M=>{const A=M.pz.filter(z=>z.done!==undefined&&!['mirror','crystal','plate'].includes(z.k)&&!(z.k==='turn'&&z.goal===undefined)&&!(z.k==='cube'));return A.length?A.filter(z=>z.done).length/A.length:0};
return{KIND,shot(v){thrown=v},share,arrive,arrCam,get arriving(){return arr>0},stopArrive(){arr=0},setup(e){env=e},level:i=>ROOMS[i](),begin,touch,hit,step,shades,under,mid,front,depth,over,cam,force,free,vaultArt,SOCK,next,POWER,get ver(){return ver},get busy(){return busy},get dbg(){return{t,idle,dot,ghost}},get L(){return L}}})();
