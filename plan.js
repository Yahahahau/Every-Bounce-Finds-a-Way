/* Plan: the architect. It builds a level from a list of what should happen in it, and nothing it builds stands in the way of anything else.
   The old grower (world.js) digs first and then squeezes traps into what it has dug. This one works the other way round:
     1. SCORE    what happens, straight by straight:  ['gate comb','cam','photo', …]   or let  Plan.compose({main,also,n,d,seed})  write it: teach, build, twist, rest
     2. MEASURE  every piece says how much floor it needs; a straight is made exactly as long as its pieces and the pauses between them. All of it on the tile grid
     3. WAY      the straights are laid out so that they, their side rooms and mirror rooms keep a wall of solid rock between them (a search with backtracking; the best shape of several wins)
     4. FURNISH  the pieces put their things down in the middle of their own floor. Corners, checkpoints, keys and gems keep clear floor around them
     5. INSPECT  audit(M) measures everything against everything over its whole travel, whoever built the level. A level with a fault is not used; the next one is drawn
   Use:   const M=Plan.grow({seed,d,s:[…],way:'stairs',set:{more pieces}});  Plan.audit(M) → [] when nothing overlaps   Plan.street(M) → houses in rows, for the scenery
   A piece:  name:{n:(c)=>tiles, h:[1,2] (half widths it fits), side:depth of a side room it wants, axis:'x' only in a level straight, make(c){…}}
             c: a b m (from, to, middle; tiles along the straight), H half the width, d how hard 0..1, r() ri() pick()   add wall spikes beam door leg cam … see TOOLS */
const Plan=(()=>{
const hyp=Math.hypot,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),K=(x,y)=>x*4096+y;
/* solid rock between two streets: enough for one row of houses */const ROCK=4;

/* ================= 5. the inspector ================= */
/* the floor a thing covers in its whole life, and as what: hard (stops the ball), harm (hurts it), thing (stands there), view (watches a piece of floor), spot (the player has to be there) */
const around=(x,y,w,h,l)=>({l,x0:x-w,y0:y-h,x1:x+w,y1:y+h});
function foot(e){const v=Math.abs(e.dy||0)>.5,R=(x,y,a,b,l)=>v?around(x,y,b,a,l):around(x,y,a,b,l);switch(e.k){
  case'sp':return e.sx?around(e.x+e.sx*e.h/2,e.y,e.h/2,e.len/2,'harm'):around(e.x,e.y+e.sy*e.h/2,e.len/2,e.h/2,'harm');
  case'saw':return e.orb?around(e.x,e.y,e.orb+e.r,e.orb+e.r,'harm'):around(e.x,e.y,Math.abs(e.ax)+e.r,Math.abs(e.ay)+e.r,'harm');
  case'mk':return e.orb?around(e.x,e.y,e.orb+18,e.orb+18,'harm'):around(e.x,e.y,Math.abs(e.ax)+18,Math.abs(e.ay)+18,e.free?'thing':'harm');
  case'mine':return R(e.x,e.y,e.r,e.r+e.bob,'harm');case'beam':return R(e.x,e.y,5,e.half,'harm');case'hole':return around(e.x,e.y,e.r,e.r,'harm');case'spin':return around(e.x,e.y,e.len,e.len,'harm');
  case'press':return R(e.x-e.nx*e.side*e.full/2,e.y-e.ny*e.side*e.full/2,e.w/2,e.full/2,'harm');case'bite':return R(e.x,e.y,e.len+8,e.half,'harm');
  case'lick':return around(e.x+e.side*e.R/2,e.y,e.R/2,26,'harm');case'two':case'umb':case'flat':case'veil':return around(e.x,e.y,e.hw,e.hh,'hard');
  case'horn':return around(e.x,e.y,34,34,'thing');case'cam':return around(e.zx,e.zy,e.zw,e.zh,'view');case'pface':return around(e.x,e.y,26,26,'spot');case'sw':return around(e.x,e.y,24,24,'spot');case'gate':return around(e.x,e.y,e.r,e.r,'thing');case'rcv':return around(e.x,e.y,26,26,'spot')}
  return null}
/* how much floor has to be left between two of them, in pixels (the ball is 30 across). g: they belong to one piece and are meant to stand together */
const GAP={hard:{hard:76,harm:44,thing:44,view:24,spot:44},harm:{harm:34,thing:34,view:24,spot:44},thing:{thing:40,view:0,spot:36},view:{view:40,spot:-1e9},spot:{spot:36}};
const need=(a,b,g)=>{const v=(GAP[a]&&GAP[a][b])??(GAP[b]&&GAP[b][a])??0;return g?a==='view'||b==='view'?-1e9:v<0?v:0:v};
const between=(a,b)=>{const x=Math.max(a.x0-b.x1,b.x0-a.x1),y=Math.max(a.y0-b.y1,b.y0-a.y1);return x>0&&y>0?hyp(x,y):Math.max(x,y)};
function feet(M){const F=[];for(const e of M.ents){const f=foot(e);if(f)F.push(Object.assign(f,{e,n:e.k,g:e.g}))}for(const d of M.doors)F.push({...around(d.x,d.y,d.hw,d.hh,'hard'),e:d,n:'door',g:d.g,door:d});
  const S=(p,r,n)=>F.push({...around(p.x,p.y,r,r,'spot'),e:p,n,g:p.g});M.cps.forEach(p=>S(p,40,'cp'));M.gems.forEach(p=>S(p,24,'gem'));S(M.start,60,'start');if(!M.boss)S(M.exit,60,'exit');for(const m of M.mirrors||[])S({x:m.p[0],y:m.p[1],g:m.g},34,'ring');return F}
function audit(M){const F=feet(M),B=[],bad=(a,b,gap,want)=>B.push({a,b,gap:Math.round(gap),want});
  for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const a=F[i],b=F[j],g=a.g!==undefined&&a.g===b.g,w=need(a.l,b.l,g);if(w<-1e8||g&&a.e.orb&&b.e.orb===a.e.orb)continue;const q=between(a,b);if(q<w-.5)bad(a.n,b.n,q,w)}
  /* everybody stands on the floor, spikes stand on rock, and nobody stands in a corner of the way */
  for(const f of F){if(f.n==='maw'||f.n==='lick')continue;const c=[(f.x0+f.x1)/2,(f.y0+f.y1)/2];if(!openAt(M,...c)&&f.e.k!=='sp'&&!f.e.orb)bad(f.n,'rock',0,0);
    if(f.l==='hard'||f.l==='harm')for(const c of M.joints||[]){const q=between(f,c);if(q<-1)bad(f.n,'corner',q,0)}}
  for(const e of M.ents)if(e.k==='sp')for(const a of[-e.len/2+3,0,e.len/2-3])if(!rooted(M,e,a,e.sx,e.sy)){bad('sp','air',0,0);break}
  if(M.dist)for(const p of[...M.gems,...M.cps,M.exit,...M.ents.filter(e=>e.k==='sw'||e.k==='pface')])if(distAt(M,p.x,p.y)===undefined)bad('spot','unreachable',0,0);
  return B}

/* ================= 3. the way ================= */
/* which side it turns to, over and over; empty: as it likes */
const WAYS={free:[],stairs:[1,-1],snake:[1,1,-1,-1],hook:[1,1,-1,1,-1,-1],coil:[1,1,1,-1,-1,-1]};
function layOut(S,o,r){
  const used=new Map(),put=(x0,y0,x1,y1,t,log)=>{for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++){const k=K(x+2048,y+2048);if(!used.has(k)){used.set(k,t);log.push(k)}}};
  const clear=(x0,y0,x1,y1,own)=>{for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++){const t=used.get(K(x+2048,y+2048));if(t!==undefined&&!own(t))return false}return true};
  const h0=S[0].h,out=[];let budget=1400;const W=WAYS[o.way]||[],flip=r()<.5?-1:1;
  const rock=o.rock??ROCK;put(-3,-3,3,3,'s',[]);
  const step=(i,cx,cy,dx,dy)=>{if(i===S.length)return true;if(--budget<0)return false;const s=S[i],hp=s.j0,hn=s.j1,h=s.h,q1=s.jq;
    let D;if(!i)D=o.first?[o.first]:s.axis==='y'?[[0,1],[0,-1]]:[[1,0]];else{const w=W.length?W[i%W.length]*flip:0,q=w?(r()<.9?w:-w):r()<.5?1:-1;D=[[-dy*q,dx*q],[dy*q,-dx*q]]}
    if(o.down)D=D.filter(d=>d[1]>=0);if(s.axis)D=D.filter(d=>s.axis==='x'?d[0]:d[1]);
    for(const[nx,ny]of D){const X=(u,v)=>[cx+nx*u-ny*v,cy+ny*u+nx*v],own=t=>t===i-1||t==='s'&&!i;
      if(!clear(...X(hp+1,-h-rock),...X(s.L+hn+rock,h+rock),own)||q1>h&&!clear(...X(s.L-q1-rock,-q1-rock),...X(s.L+q1+rock,q1+rock),own))continue;
      /* side rooms: each on the side where there is room for it */const log=[];put(...X(-hp,-h),...X(s.L+hn,h),i,log);if(q1>h)put(...X(s.L-q1,-q1),...X(s.L+q1,q1),i,log);const sides=[];let ok=true;
      for(const p of s.p)if(p.deep){const gap=p.gap||0,f=r()<.5?1:-1;let d=0;for(const q of[f,-f]){const g=p.gap?2:2;if(clear(...X(p.u0-g,q*(h+1)),...X(p.u1+g,q*(h+gap+p.deep+g)),t=>t===i||t===i-1)){d=q;break}}if(!d){ok=false;break}sides.push(d);put(...X(p.u0,d*(h+1)),...X(p.u1,d*(h+gap+p.deep)),'n'+i,log)}
      if(ok){let k=0;s.p.forEach(p=>{if(p.deep)p.side=sides[k++]});Object.assign(s,{x:cx,y:cy,dx:nx,dy:ny});if(step(i+1,...X(s.L,0),nx,ny))return true}
      for(const k of log)used.delete(k)}
    return false};
  if(!step(0,0,0,1,0))return null;
  /* a good shape is compact, and neither a tower nor a ribbon */let x0=0,y0=0,x1=0,y1=0;for(const s of S){const X=s.x+s.dx*s.L,Y=s.y+s.dy*s.L;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
  const w=x1-x0+7,h=y1-y0+7,len=S.reduce((a,s)=>a+s.L,0);return{at:S.map(s=>({x:s.x,y:s.y,dx:s.dx,dy:s.dy,side:s.p.map(p=>p.side)})),q:-Math.abs(Math.log(w/h))*(o.down?0:1.2)-w*h/(len*34)}}

/* ================= 4. what there is to put down: the ordinary pieces ================= */
const rows=(c,g)=>{for(let i=0;i<c.k;i++)g(c.a+c.pitch*(i+.5),i)},many=(lo,hi,p)=>({n:c=>{c.k=c.k||c.ri(lo,Math.max(lo,Math.round(lo+(hi-lo)*(.35+c.d))));c.k=Math.min(hi,c.k);c.pitch=p;return c.k*p}});
const BASE={
  /* spikes by turns on either wall; the way winds between them */
  comb:{...many(2,3,3),make(c){const q=c.r()<.5?1:-1;rows(c,(u,i)=>{const s=i%2?-q:q;c.spikes(u,s,2,c.h>1?T*(1.1+.5*c.d):T*.55);c.via(u,-s*(c.h>1?1:.55))})}},
  /* two facing each other: straight through the middle */
  jaws:{...many(1,2,4),make(c){rows(c,u=>{const h=(c.H*T-62+14*c.d)*(c.h>1?.8:.72);c.spikes(u,1,2,h);c.spikes(u,-1,2,h);c.via(u,0)})}},
  pops:{...many(2,3,3),make(c){const p=c.per(2.7,1.9);rows(c,(u,i)=>{const s=i%2?1:-1;if(c.h>1){c.spikes(u,s,2,T*2.1,{per:p,ph:i*.36});c.spikes(u,-s,2,T*2.1,{per:p,ph:i*.36+.5})}else c.spikes(u,s,2,T*1.9,{per:p,ph:i*.4})})}},
  saws:{...many(1,3,3),make(c){const p=c.per(3.1,2.1);rows(c,(u,i)=>c.add('saw',u,0,{r:T*(c.h>1?.6:.44),ax:-c.s.dy*(c.H-.5)*T,ay:c.s.dx*(c.H-.5)*T,per:p,ph:i*.5}))}},
  laser:{...many(2,4,2),make(c){const p=c.per(2.8,1.9);rows(c,(u,i)=>c.beam(u,{per:p,ph:(i%2)*.5+(i>>1)*.12}))}},
  mines:{...many(2,4,2),make(c){const f=c.r();rows(c,(u,i)=>{for(const v of c.h>1?(i%2?[0]:[-1.35,1.35]):[i%2?.75:-.75])c.add('mine',u,v,{r:T*.32,bob:T*.13,ph:f+i*.17+(v>0?.4:0)})})}},
  press:{...many(1,3,3),make(c){const p=c.per(3.1,2.2);rows(c,(u,i)=>{const s=i%2?1:-1;c.add('press',u,s*c.H,{w:T*1.3,full:c.H*2*T,side:s,per:p,ph:i*.34})})}},
  /* a pillar with saws going round it */
  orbit:{h:[3],n:()=>7,make(c){c.rock(c.m,0);const n=c.d>.45?3:2,p=c.per(5,3.6);for(let i=0;i<n;i++)c.add('saw',c.m,0,{r:T*.4,orb:T*2.05,per:p,ph:i/n,cw:1});c.via(c.m-1.8,1.8);c.via(c.m,2.9);c.via(c.m+1.8,1.8)}},
  /* an island: two narrow ways, and spikes in each at another place */
  isle:{h:[2],n:()=>8,make(c){for(let u=c.a+1.5;u<c.b-1;u++)c.rock(u,0);const q=c.r()<.5?1:-1;c.spikes(c.m-1.5,q,1.6,T*.6);c.spikes(c.m+1.5,-q,1.6,T*.6);c.via(c.a+1,-1.5*q);c.via(c.b-1,-1.5*q)}},
  /* a square with something in the middle of it that everybody has to go round */
  court:{h:[3],n:()=>9,make(c){for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)c.rock(c.m+u,v);c.mark(c.m,0,c.r()<.5?'idol':'fount');const q=c.r()<.5?1:-1;c.spikes(c.m-1.6,q,1.8,T*.62);c.spikes(c.m+1.6,-q,1.8,T*.62);if(c.o.court)c.o.court(c,q);c.via(c.a+1,-q*2.4);c.via(c.b-1,-q*2.4)}},
  /* a room beside the way with a gem in it */
  nook:{h:[1,2,3],n:()=>3,deep:3,make(c){c.gem(c.m,c.side*(c.h+2.5));if(c.o.lock)c.o.lock(c)}},
  /* the key in a room at the side, and the door further on */
  door:{n:()=>6,deep:3,w:3,make(c){const d=c.door(c.b-.5);c.key(c.a+1.5,c.side*(c.h+2.5),d);c.leg(c.b+.9,0,{pass:d})}},
};

/* ================= the builder ================= */
function grow(o){for(let k=0;k<60;k++){const M=attempt(o,o.seed*7919+k*104729);if(!M)continue;M.tries=k;const B=o.unchecked?[]:audit(M);if(!B.length)return M;(grow.faults=grow.faults||[]).push([o.seed,k,B.slice(0,4)])}throw Error('Plan: no way for '+o.seed)}
function attempt(o,seed){
  const r=rngOf(seed),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=a=>a[Math.floor(r()*a.length)],SET={...BASE,...o.set},N=o.s.length;
  /* 2. measure. d rises to two thirds of the way and lets go a little at the end */
  let nooks=o.gems??3;const words=o.s.map(w=>w.split(' ').filter(Boolean)),can=words.map((w,i)=>i>0&&!w.some(n=>SET[n.split(':')[0]]?.deep)&&!w.includes('nook')&&w.length<3?i:-1).filter(i=>i>0);nooks-=words.flat().filter(w=>w==='nook').length;
  for(let k=0;k<nooks&&can.length;k++){const j=Math.min(can.length-1,Math.floor((k+.5)/nooks*can.length+r()*.8-.4+.001));const i=can.splice(Math.max(0,j),1)[0];if(r()<.5)words[i].push('nook');else words[i].unshift('nook')}
  let grp=0,ph=3,since=0;/* a light stands in the middle of a square of its own */const lights=words.map((w,i)=>i<N-1&&(++since>=(o.every||3)||w.some(q=>SET[q.split(':')[0]]?.cp))?(since=0,1):0);if(N>2)lights[N-2]=lights[N-2]&&lights[N-3]?0:lights[N-2];
  const S=words.map((w,i)=>{const u=i/(N-1||1),d=cl(o.d*(.62+.55*Math.max(0,1-Math.abs(u-.68)/.68)),.03,1),P=w.filter(q=>q[0]!=='/').map(q=>{const[n,k]=q.split(':');return{name:n,def:SET[n],k:k?+k:0}});
    /* pieces share a straight only when they fit the same width; the later one gives way */let H=[1,2,3];for(let j=0;j<P.length;j++){const q=H.filter(h=>(P[j].def.h||[1,2]).includes(h));if(q.length)H=q;else P.splice(j--,1)}/* one width for the whole town, and an alley where the score says '/1' */const a=w.find(q=>q[0]==='/'),h=a?+a[1]:H.includes(o.h||2)?o.h||2:H[0];
    let axis=P.map(p=>p.def.axis).find(Boolean);if(o.axes)axis=o.axes[i%o.axes.length]||axis;const s={i,h,d,p:P,axis,u};let at=ph+1.5;
    P.forEach((p,j)=>{Object.assign(p,{h,H:h+.5,d,r,ri,pick,g:++grp,o});const n=p.def.n(p);if(j)at+=o.rest??1;p.a=at;p.b=at+n;p.m=(p.a+p.b)/2;at=p.b;if(p.def.deep){p.deep=p.def.deep;p.gap=p.def.gap||0;const w=p.def.w||n;p.u0=p.a+.5;p.u1=p.a+w-.5}});
    s.end=at;s.jq=i===N-1?3:lights[i]?Math.max(3,h):h;ph=s.jq;return s});
  S.forEach((s,i)=>{const hn=s.j1=i===N-1?3:lights[i]?Math.max(3,s.h,S[i+1].h):S[i+1].h;s.j0=i?S[i-1].jq=lights[i-1]?S[i-1].j1:S[i-1].h:3;if(lights[i]||i===N-1)s.jq=hn});
  /* the lead-in was measured from a square that may have grown since */S.forEach(s=>{const k=s.j0+1.5-(s.p.length?s.p[0].a:s.end);if(k>0){s.end+=k;for(const p of s.p){p.a+=k;p.b+=k;p.m+=k;if(p.deep){p.u0+=k;p.u1+=k}}}});
  S.forEach((s,i)=>{const hn=s.j1;s.L=Math.round(Math.max(s.end+1.5+hn,s.j0+hn+4));/* what is left over goes evenly before and after */const slack=Math.floor((s.L-hn-1.5-s.end)/2);if(slack>0)for(const p of s.p){p.a+=slack;p.b+=slack;p.m+=slack;if(p.deep){p.u0+=slack;p.u1+=slack}}});
  let best=null;for(let k=0;k<(o.looks||10);k++){const w=layOut(S,o,r);if(w&&(!best||w.q>best.q))best=w}if(!best)return null;
  S.forEach((s,i)=>{const w=best.at[i];s.x=w.x;s.y=w.y;s.dx=w.dx;s.dy=w.dy;s.p.forEach((p,j)=>p.side=w.side[j])});
  /* dig */
  const open=new Set(),carve=(x0,y0,x1,y1)=>{for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)open.add(key(x+2048,y+2048))};carve(-3,-3,3,3);
  const M={sp:{ch:o.ch||0,...o.sp},open,isOpen:(x,y)=>open.has(key(x+2048,y+2048)),segs:[],ents:[],doors:[],route:[],cps:[],gems:[],joints:[],coins:[],mirrors:[],beds:[],marks:[],squares:[{x:0,y:0,r:3,k:'start'}],start:{x:0,y:0},water:false,chase:0,score:o.s};
  S.forEach((s,i)=>{const X=(u,v)=>[s.x+s.dx*u-s.dy*v,s.y+s.dy*u+s.dx*v],hp=s.j0,hn=s.j1;carve(...X(-hp,-s.h),...X(s.L+hn,s.h));for(const p of s.p)if(p.deep){if(!p.gap)carve(...X(p.u0,p.side*(s.h+1)),...X(p.u1,p.side*(s.h+p.deep)));else carve(...X(p.u0,p.side*(s.h+p.gap+1)),...X(p.u1,p.side*(s.h+p.gap+p.deep)))}
    const e=X(s.L,0),jx=(s.dx?hn:s.jq)+.5,jy=(s.dx?s.jq:hn)+.5;if(s.jq>s.h||lights[i]||i===N-1)carve(e[0]-hn,e[1]-hn,e[0]+hn,e[1]+hn);M.squares.push({x:e[0]*T,y:e[1]*T,rx:jx,ry:jy,r:Math.min(jx,jy)-.5,k:i===N-1?'exit':lights[i]?'light':'corner'});M.joints.push({x0:(e[0]-jx)*T,x1:(e[0]+jx)*T,y0:(e[1]-jy)*T,y1:(e[1]+jy)*T});if(!i)M.joints.push({x0:-3.5*T,y0:-3.5*T,x1:3.5*T,y1:3.5*T})});
  const last=S[N-1];M.exit={x:(last.x+last.dx*last.L)*T,y:(last.y+last.dy*last.L)*T};
  /* furnish */
  S.forEach((s,i)=>{const W=(u,v)=>[(s.x+s.dx*u-s.dy*v)*T,(s.y+s.dy*u+s.dx*v)*T],line=[];s.legs=[];
    for(const c of s.p){Object.assign(c,TOOLS(M,s,c,W,line));c.def.make(c)}
    M.segs.push({i,x:s.x,y:s.y,dx:s.dx,dy:s.dy,L:s.L,h:s.h,ph:s.j0,g:s.p.map(p=>p.name).join('+'),legs:s.legs,line});s.legs.sort((a,b)=>a.u-b.u);const[x,y]=W(s.L,0);M.route.push(...s.legs,{x,y,joint:1});
    if(lights[i])M.cps.push({x,y,on:0})});
  M.route.at(-1).exit=1;
  outline(M);distances(M);M.box=boundsOf(M);coins(M);return M}
/* what a piece can do. u along the straight, v across it, in tiles */
function TOOLS(M,s,c,W,line){const g=c.g,per=(a,b)=>(a+(b-a)*c.d)*(.95+c.r()*.1),add=(k,u,v,o)=>{const[x,y]=W(u,v),e={k,x,y,dx:s.dx,dy:s.dy,nx:-s.dy,ny:s.dx,g,...o};M.ents.push(e);return e};
  return{M,s,per,add,W,pos:(u,v)=>{const[x,y]=W(u,v);return{x,y}},spikes:(u,q,len,h,o={})=>add('sp',u,q*c.H,{len:len*T,sx:s.dy*q,sy:-s.dx*q,h:h||T*.52,...o}),beam:(u,o)=>add('beam',u,0,{half:c.H*T,...o}),
    /* lu along, lv across */block:(k,u,v,lu,lv,o)=>add(k,u,v,{hw:(s.dx?lu:lv)*T/2,hh:(s.dx?lv:lu)*T/2,...o}),
    rock(u,v){const x=Math.round(s.x+s.dx*u-s.dy*v),y=Math.round(s.y+s.dy*u+s.dx*v);M.open.delete(key(x+2048,y+2048));M.beds.push({x:x*T,y:y*T,g})},mark(u,v,k){const[x,y]=W(u,v);M.marks.push({x,y,k,g})},
    door(u,o){const[x,y]=W(u,0),d={x,y,dir:s.dx+s.dy,hw:s.dx?T*.22:c.H*T+4,hh:s.dx?c.H*T+4:T*.22,open:0,want:0,t:0,shake:0,g,...o};M.doors.push(d);return d},
    key(u,v,d){const[x,y]=W(u,v);M.ents.push({k:'sw',x,y,dx:1,dy:0,nx:0,ny:1,door:d,g});s.legs.push({x,y,u,sw:1})},gem(u,v){const[x,y]=W(u,v);M.gems.push({x,y,got:0,g})},
    leg(u,v,o){const[x,y]=W(u,v);s.legs.push({x,y,u,...o})},via(u,v){line.push([u,v])}}}
/* coins mark the way that is meant: evenly spaced, round the corners as well, and never under anything */
function coins(M){const P=[[0,0]];M.segs.forEach((s,i)=>{const W=(u,v)=>[(s.x+s.dx*u-s.dy*v)*T,(s.y+s.dy*u+s.dx*v)*T];s.line.sort((a,b)=>a[0]-b[0]).forEach(([u,v])=>P.push(W(u,v)));P.push(W(s.L,0))});
  const F=feet(M).filter(f=>f.l!=='view'&&f.n!=='exit');let d=T*1.6;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=hyp(b[0]-a[0],b[1]-a[1])||1;while(d<l){const u=d/l,w=(P.length>2?u*u*(3-2*u)-u:0)*.0+u,x=a[0]+(b[0]-a[0])*w,y=a[1]+(b[1]-a[1])*w;d+=52;if(solid({isOpen:M.isOpen,doors:[]},x,y,19,1)||F.some(f=>x>f.x0-16&&x<f.x1+16&&y>f.y0-16&&y<f.y1+16&&!(f.e.per&&f.l==='harm'&&f.n!=='mine')))continue;M.coins.push({x,y,x0:x,y0:y,got:0,i:M.coins.length})}d-=l}}

/* ================= 1. a score of its own making ================= */
/* teach one thing, do it again harder, bring in the second, put them together, breathe; never the same twice running */
function compose({main,also=[],n=11,d=.4,seed=1,pairs=true}){const r=rngOf(seed*31+7),pk=a=>a[Math.floor(r()*a.length)],S=[],all=[...main,...also];let was='';for(let i=0;i<n;i++){const u=i/(n-1),src=u<.2?main.slice(0,1):u<.45?main:all;let a=pk(src);for(let k=0;k<6&&a===was;k++)a=pk(all);let w=a;if(pairs&&u>.45&&i%2&&r()<.35+.5*d){const b=pk(all.filter(q=>q!==a));if(b)w=a+' '+b}was=a;S.push(w)}return S}

/* ================= the scenery ================= */
/* rows of houses along the way: the same distance from the wall, the same distance from each other, each row centred on its piece of wall and the same from its left as from its right.
   The big one stands in the middle, trees at the ends; behind them it gets green; what is left over in between gets lamps and bushes. t: a model of townkit.js, x y: the middle of its foot */
function street(M,{w=3.1,h=3.5,gap=.42,off=.72,seed=1,mood=['cottage','dome','tall','shop'],green=['oak','pop','cones','bench'],big=['tower','tall'],small=['lamp','bush','post','bush']}={}){const D=[],r=rngOf(seed*977+13),hit=(x0,y0,x1,y1)=>{for(let x=Math.floor(x0/T);x<=Math.ceil(x1/T);x++)for(let y=Math.floor(y0/T);y<=Math.ceil(y1/T);y++)if(M.isOpen(x,y)&&x*T+T/2>x0&&x*T-T/2<x1&&y*T+T/2>y0&&y*T-T/2<y1)return true;return D.some(q=>x0<q.x1&&x1>q.x0&&y0<q.y1&&y1>q.y0)};
  const E=M.edges.filter(e=>e.l>=T*1.5).sort((a,b)=>b.l-a.l),rowOf=(e,w,h,gap,off,ring,name)=>{const ax=Math.abs(e.ux)>.5,S=(ax?w:h)*T,G=gap*T,k=Math.floor((e.l+G+T*.3)/(S+G));if(k<1)return;const a0=(e.l-(k*S+(k-1)*G))/2,deep=(ax?h:w)*T,m=off*T+ring*(deep+G);
    /* which side of the wall is rock */const px=e.ax+e.ux*e.l/2,py=e.ay+e.uy*e.l/2,q=openAt(M,px+e.nx*T*.4,py+e.ny*T*.4)?-1:1,s0=Math.floor(r()*97),L=[];
    for(let i=0;i<k;i++){const a=a0+i*(S+G)+S/2,x=e.ax+e.ux*a+e.nx*q*(m+deep/2),y=e.ay+e.uy*a+e.ny*q*(m+deep/2),x0=x-w*T/2,y0=y-h*T/2,x1=x+w*T/2,y1=y+h*T/2,z=G*.4;if(hit(x0-z,y0-z,x1+z,y1+z))continue;L.push({x,y:y1-6,x0,y0,x1,y1,ring,...name(Math.min(i,k-1-i),k,s0,i)})}D.push(...L)};
  /* what was put up on purpose comes first */for(const m of M.marks||[])D.push({x:m.x,y:m.y+T*1.38,x0:m.x-T*1.5,y0:m.y-T*1.5,x1:m.x+T*1.5,y1:m.y+T*1.5,t:m.k,v:0,mark:1});for(const b of M.beds||[])if(!D.some(q=>q.mark&&b.x>q.x0&&b.x<q.x1&&b.y>q.y0&&b.y<q.y1))D.push({x:b.x,y:b.y+T*.47,x0:b.x-T/2,y0:b.y-T/2,x1:b.x+T/2,y1:b.y+T/2,t:'hedge',v:(Math.round(b.x/T)+Math.round(b.y/T))&3,mark:1});
  for(const e of E)rowOf(e,w,h,gap,off,0,(d,k,s,i)=>{const mid=k%2&&i===(k-1)/2;if(k>=5&&mid)return{t:big[s%big.length],v:s&3};if(k>=4&&d===0||k<3&&s%3===0)return{t:green[(s+k)%green.length],v:s&3};return{t:mood[(s+d)%mood.length],v:(s+d*3)&3,flip:i>(k-1)/2?1:0}});
  for(const e of E)rowOf(e,w,h,gap,off,1,(d,k,s)=>(s+d)%3===1?{t:mood[(s+d)%mood.length],v:(s+d)&3}:{t:green[(s+d)%3],v:(s+d)&3});
  for(const e of E)rowOf(e,1,1.75,1.1,.62,0,(d,k,s)=>({t:small[(s+d)%small.length],v:(s+d)&3}));
  /* nothing is taller than its lot */for(const q of D){const k=typeof TownKit==='undefined'?0:TownKit.KIT[q.t];if(k&&!q.mark)q.size=Math.min(1,(q.y1-q.y0-2)/k.h,(q.x1-q.x0+8)/k.w);if(q.ring)q.alpha=.84}
  return D.sort((a,b)=>a.y-b.y)}
return{grow,audit,compose,street,foot,feet,between,GAP,BASE,WAYS}})();
