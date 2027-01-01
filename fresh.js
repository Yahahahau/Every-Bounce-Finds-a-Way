/* Six traps that live in the endless mode only.
     pend   a spiked ball on a chain. It swings as a real pendulum does: slow at the ends, and slower the wider it goes
     aimer  an eye on the wall. It follows you, stops, and fires where it was looking
     arc    lamps in a row. Lightning jumps from one pair to the next
     echo   your own shadow. It does everything you did, a moment later. Standing still is what it waits for
     glass  a pane. It carries one bounce, then it is gone
     mimic  not a coin. It turns the wrong way round, casts no shadow, and bites
   Everything a trap remembers is kept in the trap itself, because the workshop (Forge) plays another floor in between.
     gens(k)            how each is put into a corridor, for world.js        fit(L,e)    does it have what it stands on?
     dread(e,x,y,t)     how far x,y is from what kills at time t             body(...)   how far from the thing itself (for the core)
     begin(L) step(L,dt,b,t,o) draw(x,e,t,now,C) */
const Fresh=(()=>{
const K={pend:1,aimer:1,arc:1,echo:1,mimic:1},TAU=Math.PI*2,fr=x=>x-Math.floor(x),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let env=null;
/* ---------- the pendulum: one swing worked out from its law (a'' = -sin a), then read off ---------- */
const SW=new Map(),N=128;function swing(A){const id=Math.round(A*50);let q=SW.get(id);if(q)return q;q=new Float32Array(N+1);const h=.002,P=[];let a=id/50,v=0,n=0;P.push(a);while(n<20000){v-=Math.sin(a)*h;a+=v*h;n++;P.push(a);if(a<=0)break}const Q=P.length-1;/* a quarter is enough, the rest is its mirror */for(let i=0;i<=N;i++){let u=i/N*4,s=1;if(u>2)u=4-u;if(u>1){u=2-u;s=-1}q[i]=s*P[Math.min(Q,Math.round(u*Q))]}SW.set(id,q);return q}
const angle=(e,t)=>{const q=swing(e.amp),u=fr(t/e.per+e.ph)*N,i=Math.floor(u);return q[i]+(q[i+1]-q[i])*(u-i)},bob=(e,t)=>{const a=angle(e,t);return[e.x+Math.sin(a)*e.l,e.y+Math.cos(a)*e.l]};
/* ---------- lightning ---------- */
const ON=.44,OFF=.93,pairs=(e,t)=>{const n=e.P.length-1,q=fr(t/e.per+e.ph)*n,i=Math.floor(q),A=[i];if(n>3)A.push((i+(n>>1))%n);return[A,q-i]};
/* ---------- the shadow: where the ball was ---------- */
const was=(e,t)=>{const r=e.rec;if(!r||!r.length||t<r[0])return null;let lo=0,hi=r.length/3-1;if(t>=r[hi*3])return[r[hi*3+1],r[hi*3+2]];while(hi-lo>1){const m=lo+hi>>1;r[m*3]<=t?lo=m:hi=m}const a=r[lo*3],b=r[hi*3],u=b>a?(t-a)/(b-a):0;return[r[lo*3+1]+(r[hi*3+1]-r[lo*3+1])*u,r[lo*3+2]+(r[hi*3+2]-r[lo*3+2])*u]};
/* ---------- the false coin. t0: when it woke ---------- */
const WAKE=.34,BITE=.17,HOLD=.16,BACK=.5,jaw=(e,t)=>{if(e.t0===undefined)return[e.x,e.y,0,0];const u=t-e.t0;if(u<0||u>WAKE+BITE+HOLD+BACK)return[e.x,e.y,0,0];const k=u<WAKE?0:u<WAKE+BITE?1-(1-(u-WAKE)/BITE)**2:u<WAKE+BITE+HOLD?1:1-smooth((u-WAKE-BITE-HOLD)/BACK);return[e.x+(e.ux||0)*k*(e.far||0),e.y+(e.uy||0)*k*(e.far||0),k,u]};

function dread(e,x,y,t){switch(e.k){
  case'pend':{const[a,b]=bob(e,t);return Math.max(0,hyp(x-a,y-b)-e.r+3)}
  case'aimer':return e.f0!==undefined&&t>=e.f0&&t<=e.f1?Math.max(0,segD(x,y,e.ox,e.oy,e.ox+e.fx*e.far,e.oy+e.fy*e.far)-5):1e9;
  case'arc':{const[A,f]=pairs(e,t);if(f<ON||f>OFF)return 1e9;let m=1e9;for(const i of A){const p=e.P[i],q=e.P[i+1];m=Math.min(m,segD(x,y,p[0],p[1],q[0],q[1])-5)}return Math.max(0,m)}
  case'echo':{const p=was(e,t-e.lag);return p?Math.max(0,hyp(x-p[0],y-p[1])-11):1e9}
  case'mimic':{const[a,b,k,u]=jaw(e,t);return u>WAKE&&u<WAKE+BITE+HOLD?Math.max(0,hyp(x-a,y-b)-13):1e9}}
  return 1e9}
/* how far to the thing itself, asleep or awake */
function body(e,x,y,t){switch(e.k){case'pend':{const[a,b]=bob(e,t);return Math.min(hyp(x-a,y-b)-e.r,segD(x,y,e.x,e.y,a,b)-4)}case'aimer':return hyp(x-e.x-e.sx*14,y-e.y-e.sy*14)-20;case'arc':{let m=1e9;for(const p of e.P)m=Math.min(m,hyp(x-p[0],y-p[1])-13);return m}case'mimic':return hyp(x-e.x,y-e.y)-13;case'echo':return dread(e,x,y,t)}return 1e9}

/* ---------- putting them in ---------- */
function gens({add,spikes,half,r,ri,pick,lvl,W,per,panes,mkPane,GAD}){const G={
  pend(s,a,b){if(!s.dx||b-a<1.5)return G.arc(s,a,b);const n=b-a>6?2:1,H=half(s)*2*T,up=-half(s)*s.dx;for(let i=0;i<n;i++){const u=a+(b-a)*(i+.5)/n;add('pend',s,u,up,{l:H*(s.h===1?.52:.62),r:T*(s.h===1?.3:.42),amp:1.02+.16*r(),per:per(2.9,2.05),ph:i*.5+r()*.1,sx:0,sy:1})}if(lvl()>.55&&s.h===2)spikes(s,(a+b)/2,s.dx,1.8)},
  aimer(s,a,b){const n=b-a>6.5&&lvl()>.5?2:1,q=r()<.5?1:-1;for(let i=0;i<n;i++){const v=(i%2?-q:q)*half(s);add('aimer',s,a+(b-a)*(n>1?.2+.6*i:.5),v,{sx:s.dy*Math.sign(v),sy:-s.dx*Math.sign(v),track:1.05-.4*lvl(),warn:.5-.1*lvl(),fire:.3})}if(lvl()>.3)spikes(s,a+1,-q,1.7)},
  arc(s,a,b){const n=Math.max(3,Math.min(6,Math.round((b-a)/1.7)+1)),h=half(s),P=[];let q=r()<.5?1:-1;for(let i=0;i<n;i++){const[x,y]=W(s,a+(b-a)*i/(n-1),q*h);P.push([x+s.dy*q*12,y-s.dx*q*12,s.dy*q,-s.dx*q]);q=-q}add('arc',s,(a+b)/2,0,{P,per:(n-1)*per(1.12,.8),ph:r()})},
  echo(s,a,b){if(b-a<4)return G.arc(s,a,b);const u=(a+b)/2,hl=(b-a)/2+.7;add('echo',s,u,0,{lag:1.5-.35*lvl(),hw:(s.dx?hl:half(s))*T,hh:(s.dx?half(s):hl)*T,ux:s.dx,uy:s.dy});if(s.h===2)GAD[lvl()>.45?'spikes':'islands_']?.(s,a+.6,b-.6)},
  glass(s,a,b){const h=half(s),q=r()<.5?1:-1;/* covers over thorns on both sides, and one pane right across */const m=(a+b)/2,z=s.h===1?.55:.72;if(b-a>3.6)for(const[u,v]of[[a+1,q],[b-.6,-q]]){spikes(s,u,v,2,{h:T*z});mkPane(s,u,v*(h-z-.17),1.15,false)}mkPane(s,m+.35,0,h,true);const[x,y]=W(s,m-.75,0),[X,Y]=W(s,m+1.25,0);s.legs.push({x,y,pane:panes[panes.length-1]},{x:X,y:Y})},
  mimic(s,a,b){if(s.h===1)return G.glass(s,a,b);const n=lvl()>.5?3:2;let q=r()<.5?1:-1;for(let i=0;i<n;i++){add('mimic',s,a+(b-a)*(i+.5)/n,q*.8,{i:i});q=-q}if(b-a>4)spikes(s,(a+b)/2,q,2)}};return G}
/* rock to hang from, air to swing in */
function fit(L,e){if(e.k==='pend'){if(openAt(L,e.x,e.y-12)||!openAt(L,e.x,e.y+12))return false;const d=reach(L,e.x,e.y+4,0,1);e.l=Math.min(e.l,d-e.r-10);if(e.l<60)return false;for(let i=0;i<=24;i++){const[a,b]=bob(e,i/24*e.per);if(!openAt(L,a-e.r*.7,b)||!openAt(L,a+e.r*.7,b))return e.amp>.7?(e.amp-=.12,fit(L,e)):false}return true}
  if(e.k==='aimer')return rooted(L,e,0,e.sx,e.sy)&&rooted(L,e,16,e.sx,e.sy)&&rooted(L,e,-16,e.sx,e.sy)?(e.ox=e.x+e.sx*20,e.oy=e.y+e.sy*20,true):false;
  if(e.k==='arc')return e.P.every(p=>openAt(L,p[0],p[1])&&!openAt(L,p[0]-p[2]*26,p[1]-p[3]*26));return true}
/* a false coin sits in the row of real ones, in the place of one of them. If there is no row, there is no use for it */
function disguise(L){L.ents=L.ents.filter(e=>{if(e.k!=='mimic')return true;let bi=-1,bd=130;L.coins.forEach((c,i)=>{const d=hyp(c.x-e.x,c.y-e.y);if(d<bd){bd=d;bi=i}});if(bi<0)return false;const c=L.coins[bi];e.x=c.x;e.y=c.y;L.coins.splice(bi,1);L.coins.forEach((q,i)=>q.i=i);return reach(L,e.x,e.y,1,0)>30&&!L.ents.some(o=>o!==e&&o.k==='mimic'&&hyp(o.x-e.x,o.y-e.y)<100)})}

/* ---------- what they do ---------- */
function begin(L){for(const e of L.ents)if(K[e.k]){e.f0=e.f1=e.t0=undefined;e.c=0;e.rec=null;e.seen=0;e.cool=0;e.in=0;if(e.k==='echo'){e.cx??=e.x;e.cy??=e.y;e.x=e.cx;e.y=e.cy}if(e.k==='aimer'){e.a=Math.atan2(e.sy,e.sx)}}}
/* the ball is back at the lantern: nobody remembers anything */
function again(L){begin(L)}
function step(L,dt,b,t,o){for(const e of L.ents){if(!K[e.k]||e.off)continue;
  if(e.k==='aimer'){const X=b.x-e.ox,Y=b.y-e.oy,d=hyp(X,Y);if(e.f0!==undefined){if(!e.shot&&t>=e.f0){e.shot=1;o.snd&&o.snd('fire',e)}if(t>e.f1+.75){e.f0=e.f1=undefined;e.c=0;e.shot=0}continue}
    const see=d<(e.range||400)&&X*e.sx+Y*e.sy>4&&o.clear(e.ox,e.oy,b.x,b.y),want=see?Math.atan2(Y,X):Math.atan2(e.sy,e.sx)+Math.sin(t*.9+e.x)*.5;let q=((want-e.a+Math.PI)%TAU+TAU)%TAU-Math.PI;e.a+=cl(q,-dt*4.2,dt*4.2);e.seen+=((see?1:0)-e.seen)*(1-Math.exp(-dt*10));e.c=see?e.c+dt:Math.max(0,e.c-dt*2);
    if(see&&e.c>e.track&&Math.abs(q)<.25){e.fx=Math.cos(e.a);e.fy=Math.sin(e.a);e.far=Math.min(e.range||430,o.reach(e.ox,e.oy,e.fx,e.fy,e.range||560));e.f0=t+e.warn;e.f1=e.f0+e.fire;e.shot=0;o.snd&&o.snd('lock',e)}}
  else if(e.k==='echo'){const inn=Math.abs(b.x-e.cx)<e.hw&&Math.abs(b.y-e.cy)<e.hh;if(inn){if(!e.in){e.in=1;e.rec=[];o.snd&&o.snd('echo',e)}const r=e.rec,n=r.length;if(!n||t-r[n-3]>1/70)r.push(t,b.x,b.y)}else if(e.in){e.in=0;e.end=e.rec?e.rec[e.rec.length-3]:0}
    if(e.rec){const p=was(e,t-e.lag);if(p){e.x=p[0];e.y=p[1];if(!e.up){e.up=1;e.born=t;o.puff&&o.puff(p[0],p[1],e)}/* it cannot leave its own place */if(!e.in&&t-e.lag>=e.end){o.puff&&o.puff(p[0],p[1],e,1);e.rec=null;e.up=0;e.x=e.cx;e.y=e.cy}}else e.up=0;if(e.rec&&e.rec.length>3600)e.rec.splice(0,900)}}
  else if(e.k==='mimic'){if(e.t0!==undefined&&t>e.t0+WAKE+BITE+HOLD+BACK+.5)e.t0=undefined;const X=b.x-e.x,Y=b.y-e.y,d=hyp(X,Y)||1;if(e.t0===undefined){if(d<104&&o.clear(e.x,e.y,b.x,b.y)){e.t0=t;e.set=0;o.snd&&o.snd('wake',e)}}else if(!e.set&&t-e.t0>=WAKE*.62){e.set=1;e.ux=X/d;e.uy=Y/d;e.far=Math.min(82,o.reach(e.x,e.y,e.ux,e.uy)-14)}else if(e.set===1&&t-e.t0>=WAKE){e.set=2;o.snd&&o.snd('bite',e)}}}}
/* what the pilot keeps away from even while it sleeps */
const shun=(e,x,y)=>e.k==='mimic'&&hyp(e.x-x,e.y-y)<64;

/* ---------- how they look. Danger is flat and in the colour of danger; what holds it is the colour of the building ---------- */
function links(x,a,b,c,d,col){const l=hyp(c-a,d-b),n=Math.max(2,Math.round(l/13)),ux=(c-a)/l,uy=(d-b)/l;x.strokeStyle=col;x.lineWidth=3.4;x.beginPath();for(let i=0;i<n;i++){const m=(i+.5)/n*l,X=a+ux*m,Y=b+uy*m,h=l/n*.62;if(i%2){x.moveTo(X-ux*h,Y-uy*h);x.lineTo(X+ux*h,Y+uy*h)}else{x.moveTo(X+ux*h,Y+uy*h);x.ellipse(X,Y,h,4,Math.atan2(uy,ux),0,TAU)}}x.stroke()}
const DRAW={
pend(x,e,t,now,C){const[X,Y]=bob(e,t),a=angle(e,t);/* the way it goes */x.strokeStyle=env.css('hz',.2);x.lineWidth=3;x.setLineDash([2,13]);x.beginPath();x.arc(e.x,e.y,e.l,Math.PI/2-e.amp,Math.PI/2+e.amp);x.stroke();x.setLineDash([]);links(x,e.x,e.y+6,X,Y,C.hub);x.fillStyle=C.hub;x.beginPath();x.roundRect(e.x-21,e.y-4,42,13,6);x.fill();
  x.fillStyle=C.hz;x.beginPath();for(let i=0;i<20;i++){const q=-a*1.6+i*TAU/20,r=e.r*(i%2?.78:1.16);i?x.lineTo(X+Math.cos(q)*r,Y+Math.sin(q)*r):x.moveTo(X+Math.cos(q)*r,Y+Math.sin(q)*r)}x.closePath();x.fill();x.fillStyle=C.bg;x.beginPath();x.arc(X,Y,e.r*.3,0,TAU);x.fill()},
aimer(x,e,t,now,C){const lock=e.f0!==undefined,f=lock&&t>=e.f0&&t<=e.f1,cool=lock&&t>e.f1,a=e.a,X=e.ox,Y=e.oy,c=Math.cos(a),s=Math.sin(a);
  if(!lock&&e.seen>.05){const k=cl(e.c/e.track,0,1),d=env.far(X,Y,c,s,e.range||400);x.strokeStyle=env.css('hz',e.seen*(.22+.45*k));x.lineWidth=2+2*k;x.setLineDash([3,15-7*k]);x.lineDashOffset=-now*60;x.beginPath();x.moveTo(X+c*16,Y+s*16);x.lineTo(X+c*d,Y+s*d);x.stroke();x.setLineDash([]);x.lineDashOffset=0}
  if(lock&&!cool){const bx=X+e.fx*e.far,by=Y+e.fy*e.far;x.beginPath();x.moveTo(X,Y);x.lineTo(bx,by);if(f){x.strokeStyle=env.css('hz',.28);x.lineWidth=24+4*Math.sin(now*40);x.stroke();x.strokeStyle=C.hz;x.lineWidth=10;x.stroke();x.strokeStyle=env.css('ink',.95);x.lineWidth=3.4;x.stroke();x.fillStyle=C.hz;x.beginPath();x.arc(bx,by,13+3*Math.sin(now*50),0,TAU);x.fill()}else{const u=1-(e.f0-t)/e.warn;x.strokeStyle=env.css('hz',Math.floor(u*9)%2?.95:.4);x.lineWidth=3+2*u;x.stroke();/* a ring closes in on the eye */x.strokeStyle=env.css('hz',.8);x.lineWidth=3;x.beginPath();x.arc(X,Y,20+34*(1-u),0,TAU);x.stroke()}}
  /* the eye in its socket */const B=Math.atan2(e.sy,e.sx);x.fillStyle=C.hub;x.beginPath();x.arc(e.x,e.y,31,B-Math.PI/2,B+Math.PI/2);x.fill();x.beginPath();x.arc(X,Y,20,0,TAU);x.fill();x.fillStyle=C.bg;x.beginPath();x.arc(X,Y,14.5,0,TAU);x.fill();const open=cool?.18:f?1.15:1-.1*Math.sin(now*3);x.fillStyle=lock&&!cool?C.hz:e.seen>.3?C.hz:C.ink;x.beginPath();x.ellipse(X+c*5.5,Y+s*5.5,8,8*open,a,0,TAU);x.fill();x.fillStyle=C.bg;x.beginPath();x.arc(X+c*7.5,Y+s*7.5,3*open,0,TAU);x.fill()},
arc(x,e,t,now,C){const[A,f]=pairs(e,t),warn=f<ON,on=f>=ON&&f<=OFF,tick=Math.floor(now*22),hot=new Set();for(const i of A){hot.add(i);hot.add(i+1)}
  for(const i of A){const p=e.P[i],q=e.P[i+1];if(on){x.strokeStyle=env.css('hz',.2);x.lineWidth=24;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.stroke();Break.bolt(x,p[0],p[1],q[0],q[1],17,7,C.hz,tick+i);Break.bolt(x,p[0],p[1],q[0],q[1],17,2.6,C.ink,tick+i);Break.bolt(x,p[0],p[1],q[0],q[1],26,2.2,env.css('hz',.8),tick*3+i+.5)}else if(warn&&f>.12){const k=(f-.12)/(ON-.12);x.strokeStyle=env.css('hz',.15+.6*k);x.lineWidth=2.5;x.setLineDash([2,13]);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.stroke();x.setLineDash([]);if(k>.45)for(const z of[p,q])Break.bolt(x,z[0],z[1],z[0]+(hash(tick+z[0])-.5)*46,z[1]+(hash(tick+z[1]+3)-.5)*46,5,2,C.hz,tick+z[0])}}
  e.P.forEach((p,i)=>{const h=hot.has(i),k=h?on?1:cl(f/ON,0,1):0;x.fillStyle=C.hub;x.beginPath();x.moveTo(p[0]-p[2]*14+p[3]*15,p[1]-p[3]*14-p[2]*15);x.lineTo(p[0]+p[3]*9,p[1]-p[2]*9);x.lineTo(p[0]-p[3]*9,p[1]+p[2]*9);x.lineTo(p[0]-p[2]*14-p[3]*15,p[1]-p[3]*14+p[2]*15);x.closePath();x.fill();if(k>.02){x.fillStyle=env.css('hz',.25*k);x.beginPath();x.arc(p[0],p[1],15+11*k,0,TAU);x.fill()}x.fillStyle=k>.5||h&&Math.floor(now*9)%2?C.hz:C.ink;x.beginPath();x.arc(p[0],p[1],10,0,TAU);x.fill();x.fillStyle=C.bg;x.beginPath();x.arc(p[0],p[1],3.4,0,TAU);x.fill()})},
echo(x,e,t,now,C){/* its place: two lines on the floor, one before, one after, each with the ball and what follows it */if(!e.room)for(const s of[-1,1]){const X=e.cx+e.ux*e.hw*s,Y=e.cy+e.uy*e.hh*s,w=e.ux?e.hh:e.hw,nx=-e.uy,ny=e.ux;x.strokeStyle=env.css('hz',e.in?.7:.4);x.lineWidth=4;x.setLineDash([9,11]);x.lineDashOffset=now*22*s;x.beginPath();x.moveTo(X-nx*(w-8),Y-ny*(w-8));x.lineTo(X+nx*(w-8),Y+ny*(w-8));x.stroke();x.setLineDash([]);x.lineDashOffset=0}
  const r=e.rec;if(!r||r.length<6)return;const p=was(e,t-e.lag);/* the way it still has to go */x.fillStyle=env.css('hz',.5);x.beginPath();let n=0;for(let i=r.length/3-1,X=1e9,Y=1e9;i>=0&&r[i*3]>t-e.lag&&n<40;i--){const a=r[i*3+1],b=r[i*3+2];if(hyp(a-X,b-Y)<19)continue;X=a;Y=b;n++;x.moveTo(a+2.6,b);x.arc(a,b,2.6,0,TAU)}x.fill();if(!p)return;
  const k=cl((t-e.born)/.3,0,1),q=was(e,t-e.lag-.03)||p,vx=p[0]-q[0],vy=p[1]-q[1],v=hyp(vx,vy),st=Math.min(.32,v*.011),a=Math.atan2(vy,vx),R=16*k*(1+.06*Math.sin(now*9));for(let i=3;i>0;i--){const o=was(e,t-e.lag-i*.045);if(!o)continue;x.fillStyle=env.css('hz',.09*(4-i));x.beginPath();x.arc(o[0],o[1],R*(1-.13*i),0,TAU);x.fill()}
  x.fillStyle=env.css('hz',.18);x.beginPath();x.arc(p[0],p[1],R+9+2*Math.sin(now*7),0,TAU);x.fill();x.fillStyle=C.dark;x.strokeStyle=C.hz;x.lineWidth=3.4;x.beginPath();x.ellipse(p[0],p[1],R*(1+st),R*(1-st*.8),a,0,TAU);x.fill();x.stroke();const b=env.ball(),d=hyp(b.x-p[0],b.y-p[1])||1,lx=(b.x-p[0])/d*4,ly=(b.y-p[1])/d*4;x.fillStyle=C.hz;const bl=fr(now*.37+e.cx*.01)>.95?.15:1;for(const s of[-1,1]){x.beginPath();x.ellipse(p[0]+lx+s*5,p[1]+ly-1,2.7,4.2*bl,s*.22,0,TAU);x.fill()}},
mimic(x,e,t,now,C){const[X,Y,k,u]=jaw(e,t),awake=u>0;if(!awake){/* nearly right */const g=Coin.geo(-(now*2.05+(e.i||0)*.9),0,0,11,1);for(const[q,f]of[['edge',C.edge],['face',C.ac],['mark',C.mark]]){x.fillStyle=f;x.beginPath();Coin[q](x,X,Y,g);x.fill()}return}
  const w=cl(u/WAKE,0,1),shut=u>WAKE+BITE?cl((u-WAKE-BITE)/.07,0,1):0,back=u>WAKE+BITE+HOLD?cl((u-WAKE-BITE-HOLD)/BACK,0,1):0,a=e.set?Math.atan2(e.uy,e.ux):Math.atan2(env.ball().y-Y,env.ball().x-X),op=(.95*w*(1-shut)+.1)*(1-back)+.02,R=11+6*w*(1-back),j=u<WAKE?Math.sin(now*80)*2.2*w:0;if(k>0&&k<1&&u<WAKE+BITE){x.strokeStyle=env.css('hz',.3);x.lineWidth=R*1.3;x.beginPath();x.moveTo(e.x,e.y);x.lineTo(X,Y);x.stroke()}
  x.save();x.translate(X+j,Y);x.rotate(a);for(const s of[-1,1]){x.save();x.rotate(s*op*.8);x.fillStyle=C.ac;x.beginPath();x.arc(0,0,R,0,Math.PI*s,s<0);x.closePath();x.fill();/* teeth along the cut */x.fillStyle=C.hz;x.beginPath();for(let i=0;i<4;i++){const q=R*(.95-i*.42);x.moveTo(q,0);x.lineTo(q-R*.2,-s*R*.38);x.lineTo(q-R*.4,0)}x.fill();x.restore()}x.fillStyle=C.bg;x.beginPath();x.arc(-R*.15,-R*.55-op*3,2.6,0,TAU);x.fill();x.restore()}};
/* panes: clear, a little of the light, two small feet */
function pane(x,d,now,C){if(d.want)return;const wide=d.hw>d.hh,l=Math.max(d.hw,d.hh),th=Math.min(d.hw,d.hh),j=Math.sin((d.shake||0)*30)*3*(d.shake||0);x.save();x.translate(d.x,d.y);if(!wide)x.rotate(Math.PI/2);x.translate(j,0);x.fillStyle=env.css('ink',.2);x.beginPath();x.roundRect(-l,-th,l*2,th*2,4);x.fill();x.strokeStyle=env.css('ink',.75);x.lineWidth=2.6;x.stroke();/* a light runs along it now and then */x.beginPath();x.roundRect(-l,-th,l*2,th*2,4);x.clip();x.strokeStyle=env.css('ink',.55);x.lineWidth=7;x.beginPath();const q=fr(now*.22+d.x*.0013)*(l*2+120)-l-60;for(const s of[0,17]){x.moveTo(q+s-10,th+6);x.lineTo(q+s+10,-th-6)}x.stroke();x.restore();if(d.float){x.fillStyle=C.hub;for(const s of[-1,1]){const X=d.x+(wide?s*(l-5):0),Y=d.y+(wide?0:s*(l-5)),a=d.to[0],b=d.to[1];x.beginPath();x.lineWidth=6;x.strokeStyle=C.hub;x.moveTo(X,Y);x.lineTo(X+a,Y+b);x.stroke()}}}
/* it has carried its bounce */
function crack(d,b,X,Y){if(d.want)return false;d.want=1;d.open=1;d.t=0;return true}
return{K,gens,fit,disguise,dread,body,begin,again,step,shun,bob,pane,crack,near:(P,X,Y)=>{let b=0,m=1e9;P.forEach((p,i)=>{const d=hyp(p[0]-X,p[1]-Y);if(d<m){m=d;b=i}});return b},draw(x,e,t,now,C){x.save();x.lineCap=x.lineJoin='round';DRAW[e.k](x,e,t,now,C);x.restore()},setup(e){env=e},times:{WAKE,BITE,HOLD,BACK}}})();
