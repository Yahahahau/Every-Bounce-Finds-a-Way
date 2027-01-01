/* The maze: long zigzag corridors on a tile grid, filled with traps and locks.
   A level is grown from a seed, so the same number always gives the same maze. Everything that moves is a function of the
   world clock t, which lets the test pilot (and the slow-motion preview) know exactly where a trap will be. */
const T=60,TAU2=Math.PI*2,BR=15; // tile size, ball radius
const rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const key=(x,y)=>x*4096+y;

function growLevel(sp){for(let k=0;k<400;k++){const L=tryGrow(sp,sp.seed*7919+k*104729);if(L){L.tries=k;return L}}throw Error('no maze '+sp.seed)}
function tryGrow(sp,seed){
  const r=rngOf(seed),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=a=>a[Math.floor(r()*a.length)],V=sp.v,open=new Set(),segs=[],ents=[],doors=[],route=[],cps=[],gems=[];
  const carve=(x0,y0,x1,y1)=>{for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)open.add(key(x+2048,y+2048))},isOpen=(x,y)=>open.has(key(x+2048,y+2048));
  const free=(x0,y0,x1,y1)=>{for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)if(isOpen(x,y))return false;return true};
  let d=sp.d,cx=0,cy=0,dx=1,dy=0,ph=2;carve(-2,-2,2,2);const flip=V&&r()<.5?-1:1,WAY=V&&SHAPE[V.shape];
  /* 1. the zigzag */
  const F=sp.odd&&Odd.way(sp,r);/* two roads (odd.js): drawn up, not grown */
  if(F){for(const s of F){const X=(u,v)=>[s.x+s.dx*u-s.dy*v,s.y+s.dy*u+s.dx*v];carve(...X(0,-s.h),...X(s.L,s.h));const z=s.end;carve(s.x+s.dx*s.L-z,s.y+s.dy*s.L-z,s.x+s.dx*s.L+z,s.y+s.dy*s.L+z);segs.push(s);cx=s.x+s.dx*s.L;cy=s.y+s.dy*s.L}}else if(V){/* endless floors: a way with a character of its own, and halls where it turns */
    for(let i=0;i<sp.n;i++){let done=false;for(let k=0;k<30&&!done;k++){let nx,ny;const q0=WAY.side.length?WAY.side[i%WAY.side.length]*flip:0,sd=q0&&k<14?q0:r()<.5?1:-1;
      if(i===0){[nx,ny]=pick([[1,0],[1,0],[0,-1],[0,1]])}else if(r()<WAY.turn||k>20){nx=-dy*sd;ny=dx*sd}else{nx=dx;ny=dy}
      const h=r()<WAY.thin+(d>.6?.12:0)?1:2,H=i>0&&i<sp.n-1&&k<16&&r()<V.room?3:0,[l0,l1]=WAY.L[i%WAY.L.length],L=ri(l0,l1)+(H?2:0)+(ph>2?1:0),m=Math.max(h,ph),q=h+2,a=m+2,b=L+q+1,X=(u,v)=>[cx+nx*u-ny*v,cy+ny*u+nx*v];
      if(!free(...X(a,-q),...X(b,q))||H&&!free(...X(L-H-1,-H-2),...X(L+H+2,H+2)))continue;
      carve(...X(0,-h),...X(L,h));const s={i,x:cx,y:cy,dx:nx,dy:ny,L,h,ph,end:H||h};segs.push(s);cx+=nx*L;cy+=ny*L;const z=H||h;carve(cx-z,cy-z,cx+z,cy+z);if(H){s.hall=[cx,cy];const P=pick(PILLARS);s.pil=P.length;for(const[u,v]of P)open.delete(key(cx+u+2048,cy+v+2048))}dx=nx;dy=ny;ph=z;done=true}
    if(!done)return null}
  }else for(let i=0;i<sp.n;i++){let done=false;
    for(let k=0;k<26&&!done;k++){let nx,ny;if(i===0){[nx,ny]=pick([[1,0],[1,0],[0,-1]])}else if(r()<.86){const s=r()<.5?1:-1;nx=-dy*s;ny=dx*s}else{nx=dx;ny=dy}
      const h=r()<(d>.6?.62:.4)?1:2,L=ri(8,12),m=Math.max(h,ph),q=h+2,a=m+2,b=L+q+1; // new ground must be untouched, one wall thick all round
      const X=(u,v)=>[cx+nx*u-ny*v,cy+ny*u+nx*v];if(!free(...X(a,-q),...X(b,q)))continue;
      const p0=X(0,-h),p1=X(L,h);carve(...p0,...p1);const s={i,x:cx,y:cy,dx:nx,dy:ny,L,h,ph};segs.push(s);cx+=nx*L;cy+=ny*L;carve(cx-h,cy-h,cx+h,cy+h);dx=nx;dy=ny;ph=h;done=true}
    if(!done)return null}
  carve(cx-2,cy-2,cx+2,cy+2);const exit={x:cx*T,y:cy*T};
  /* 2. fill every corridor */
  const W=(s,u,v)=>[(s.x+s.dx*u-s.dy*v)*T,(s.y+s.dy*u+s.dx*v)*T],half=s=>s.h+.5,add=(k,s,u,v,o)=>{const[x,y]=W(s,u,v);const e={k,x,y,dx:s.dx,dy:s.dy,nx:-s.dy,ny:s.dx,...o};ents.push(e);return e};
  const alcove=(s,u,side,deep=3)=>{const f=(a,b)=>{const p=[s.x+s.dx*a-s.dy*b*side,s.y+s.dy*a+s.dx*b*side];return p},v0=s.h+1,v1=s.h+deep;if(!free(...f(u-3,v0+1),...f(u+3,v1+2))||!free(...f(u-2,v0),...f(u+2,v0)))return null;carve(...f(u-1,v0),...f(u+1,v1));const c=f(u,v1-1);return{x:c[0]*T,y:c[1]*T,mouth:f(u,v0)}};
  const spikes=(s,u,side,len,o={})=>add('sp',s,u,side*half(s),{len:len*T,sx:s.dy*side,sy:-s.dx*side,h:o.h||T*.52,...o});
  const per=(a,b)=>(a+(b-a)*d)*(.92+r()*.16);
  const GAD={
    spikes(s,a,b){let side=r()<.5?1:-1;for(let u=a+1;u<=b;u+=3.1-(d>.5?.4:0)){spikes(s,u,side,2);if(s.h===2&&d>.35&&r()<.4)spikes(s,u,-side,1.6);side=-side}},
    pops(s,a,b){let side=1,p=per(2.6,1.7),i=0;for(let u=a+.8;u<=b;u+=2.5){for(const q of s.h===1?[side]:[side,-side])spikes(s,u,q,1.8,{per:p,ph:i*.37+(q>0?0:.5),h:s.h===1?T*2.3:T*2.1});side=-side;i++}},
    saw(s,a,b){const n=b-a>4&&d>.25?2:1;for(let i=0;i<n;i++){const u=a+(b-a)*(i+.5)/n,v=half(s)*.86;add('saw',s,u,0,{r:T*(s.h===1?.46:.62),ax:-s.dy*v*T,ay:s.dx*v*T,per:per(3.1,1.9),ph:i*.5})}},
    rail(s,a,b){const u=(a+b)/2,l=(b-a)/2*T,v=(s.h===1?.95:1.15)*(r()<.5?1:-1);add('saw',s,u,v,{r:T*.5,ax:s.dx*l,ay:s.dy*l,per:per(4,2.7),ph:r()});if(s.h===2)add('saw',s,u,-v,{r:T*.5,ax:s.dx*l,ay:s.dy*l,per:per(4,2.7),ph:r()})},
    orbit(s,a,b){if(s.h===1)return GAD.saw(s,a,b);const u=(a+b)/2,n=d>.5?3:2;for(let i=0;i<n;i++)add('saw',s,u,0,{r:T*.42,orb:T*1.45,per:per(4.4,3),ph:i/n,cw:1})},
    press(s,a,b){const n=Math.max(1,Math.min(3,Math.floor((b-a+1)/2.8))),p=per(3,2.1);for(let i=0;i<n;i++)add('press',s,a+(b-a+1)*(i+.5)/n-.5,(i%2?1:-1)*half(s),{w:T*1.25,full:half(s)*2*T,side:i%2?1:-1,per:p,ph:i*.34})},
    laser(s,a,b){const n=Math.max(2,Math.floor((b-a+1)/1.7)),p=per(2.7,1.8);for(let i=0;i<n;i++)add('beam',s,a+(b-a+1)*(i+.5)/n-.5,0,{half:half(s)*T,per:p,ph:(i%2)*.5+(i>>1)*.12})},
    spin(s,a,b){const u=Math.round((a+b)/2),R=3;const f=(p,q)=>[s.x+s.dx*p-s.dy*q,s.y+s.dy*p+s.dx*q];if(s.h<R&&free(...f(u-R-1,s.h+1),...f(u+R+1,R+2))&&free(...f(u-R-1,-s.h-1),...f(u+R+1,-R-2)))carve(...f(u-R,-R),...f(u+R,R));else return GAD.laser(s,a,b);add('spin',s,u,0,{len:(R+.5)*T,arms:d>.6?3:2,per:per(6.4,4.4)*(r()<.5?1:-1)})},
    mines(s,a,b){let v=r()<.5?1:-1;for(let u=a+.4;u<=b;u+=s.h===1?2.4:1.75){add('mine',s,u,v*half(s)*.52,{r:T*.34,bob:T*.16,ph:r()});v=-v}},
    flow(s,a,b){const dir=r();const f=dir<.4?[s.dx,s.dy]:dir<.65?[-s.dx,-s.dy]:[-s.dy*(r()<.5?1:-1),s.dx*(r()<.5?1:-1)];const across=Math.abs(f[0]*s.dx+f[1]*s.dy)<.5;if(across&&f[0]*-s.dy+f[1]*s.dx===0)f[0]=-s.dy;add('flow',s,(a+b)/2,0,{hw:(b-a+2)/2*T,hh:half(s)*T,fx:f[0]*(520+300*d),fy:f[1]*(520+300*d)});const sd=across?Math.sign(f[0]*-s.dy+f[1]*s.dx)||1:1;if(across)spikes(s,(a+b)/2,sd,Math.min(4,b-a));else{spikes(s,a+1,1,2);spikes(s,b-1,-1,2)}},
    hole(s,a,b){const n=b-a>5&&d>.5?2:1;let v=r()<.5?1:-1;for(let i=0;i<n;i++){add('hole',s,a+(b-a)*(i+.5)/n,v*(s.h===1?.95:1.25),{r:T*.36,R:T*3.1,pull:1500+900*d});v=-v}},
    warp(s,a,b){const m=Math.round((a+b)/2);for(let v=-s.h;v<=s.h;v++)for(const u of[m]){const p=[s.x+s.dx*u-s.dy*v,s.y+s.dy*u+s.dx*v];open.delete(key(p[0]+2048,p[1]+2048))}const va=s.h===1?0:pick([-1.2,1.2]),vb=s.h===1?0:-va,g={r:T*.62},A=add('gate',s,m-1.05,va,g),B=add('gate',s,m+1.05,vb,g);A.to=B;B.to=A;A.back=1;s.warp=[A,B];s.legs.push({x:A.x,y:A.y,warp:A})},
    door(s,a,b,timed){const u=b+.6;let o=null;for(const sd of r()<.5?[1,-1]:[-1,1]){o=alcove(s,Math.round(a+1),sd,3);if(o)break}if(!o){const[x,y]=W(s,a,(r()<.5?1:-1)*(s.h-.1));o={x,y}}const dr=mkDoor(s,u);dr.timed=timed?7.5-2.2*d:0;add('sw',s,0,0,{x:o.x,y:o.y,door:dr});s.legs.push({x:o.x,y:o.y,sw:1},{x:W(s,u+1.2,0)[0],y:W(s,u+1.2,0)[1],pass:dr})},
    lock(s,a,b){const u=b+.6,dr=mkDoor(s,u);dr.sides=ri(4,7);s.legs.push({x:W(s,u-1.6,0)[0],y:W(s,u-1.6,0)[1],lock:dr},{x:W(s,u+1.2,0)[0],y:W(s,u+1.2,0)[1],after:dr});if(b-a>4)spikes(s,a+1.2,r()<.5?1:-1,1.8)}};
  GAD.timer=(s,a,b)=>GAD.door(s,a,b,1);
  /* only below, in the endless maze: a comb of spikes with a winding gap, and a row of small saws that runs like a wave */
  GAD.comb=(s,a,b)=>{const p=r()*6,W_=half(s)*2,gap=2.5-.5*d;if(s.h===1)return GAD.spikes(s,a,b);for(let u=a+.4;u<=b;u+=1.15){const c=Math.sin(u*.75+p)*(W_-gap)/2,up=W_/2+c-gap/2,dn=W_/2-c-gap/2;if(up>.45)spikes(s,u,-1,1,{h:up*T});if(dn>.45)spikes(s,u,1,1,{h:dn*T})}};
  GAD.sweep=(s,a,b)=>{const n=Math.max(2,Math.min(5,Math.round((b-a)/1.6))),p=per(3.4,2.3),v=half(s)*.8;for(let i=0;i<n;i++)add('saw',s,a+(b-a)*(i+.5)/n,0,{r:T*(s.h===1?.34:.42),ax:-s.dy*v*T,ay:s.dx*v*T,per:p,ph:i*.13})};
  const panes=[],mkPane=(s,u,v,hl,across)=>{const[x,y]=W(s,u,v),q=Math.sign(v),o=(half(s)-Math.abs(v))*T;panes.push({x,y,hw:s.dx?hl*T:5,hh:s.dx?5:hl*T,...(across?{hw:s.dx?5:hl*T,hh:s.dx?hl*T:5}:{}),glass:1,float:!across,to:[-s.dy*q*o,s.dx*q*o],open:0,want:0,t:0,shake:0,dir:s.dx+s.dy})};
  Object.assign(GAD,Fresh.gens({add,spikes,half,r,ri,pick,lvl:()=>d,W,per,panes,mkPane,GAD}));
  /* what the corridor itself does, before anything is put into it */
  const cell=(s,u,v)=>key(s.x+s.dx*u-s.dy*v+2048,s.y+s.dy*u+s.dx*v+2048),FORM={
    islands(s,a,b){let q=r()<.5?1:-1;for(let u=Math.ceil(a+.6);u<=b-.4;u+=3){const v=r()<.45?0:q;q=-q;open.delete(cell(s,u,v));if(r()<.4&&u+1<=b)open.delete(cell(s,u+1,v))}},
    slalom(s,a,b){let q=r()<.5?1:-1;for(let u=Math.ceil(a+.4);u<=b;u+=3){for(let v=0;v<=2;v++)open.delete(cell(s,u,v*q));q=-q}},
    neck(s,a,b){const m=Math.round((a+b)/2),w=b-a>6?2:1;for(let u=m-w;u<=m+w;u++)for(const v of[-2,2])open.delete(cell(s,u,v))},
    bulge(s,a,b){const m=Math.round((a+b)/2),f=(p,q)=>[s.x+s.dx*p-s.dy*q,s.y+s.dy*p+s.dx*q];let n=0;for(const q of[1,-1])if(free(...f(m-3,(s.h+1)*q),...f(m+3,(s.h+3)*q))){carve(...f(m-2,(s.h+1)*q),...f(m+2,(s.h+(s.h===1?2:1))*q));n++}return n}};
  const mkDoor=(s,u)=>{const[x,y]=W(s,u,0),q={x,y,dir:s.dx+s.dy,hw:s.dx?T*.22:half(s)*T,hh:s.dx?half(s)*T:T*.22,open:0,want:0,t:0,shake:0};doors.push(q);return q};
  let bag=[];const next=()=>{if(!bag.length){bag=sp.g.slice();for(let i=bag.length;i-->1;){const j=ri(0,i);[bag[i],bag[j]]=[bag[j],bag[i]]}}return bag.pop()};let puzzles=(sp.p||[]).slice(),every=Math.max(2,Math.floor(sp.n/(puzzles.length+1))),since=0,sinceCp=0;
  let was='',form0='';const plan=(s,i,a,b)=>{/* rises to two thirds of the way, breathes at the checkpoints, never the same twice running */
    const u=i/(sp.n-1||1),top=1-Math.abs(u-.68)/.68;d=Math.max(.03,Math.min(1,sp.d*(.6+.55*Math.max(0,top))-(sinceCp===0&&i?.12:0)));const long=b-a>=4.6;let f='';if(i>0&&long&&r()<V.form){const c=(s.h===2?['islands','slalom','neck','bulge','islands']:['bulge']).filter(q=>q!==form0);if(c.length)f=pick(c)}form0=f;
    if(f&&FORM[f](s,a,b)===0)f='';s.form=f;const fits=f?FITS[f].filter(q=>V.all.includes(q)):V.all;let c=(r()<.62?V.main:V.all).filter(q=>fits.includes(q)&&q!==was);if(!c.length)c=fits.filter(q=>q!==was);if(!c.length)c=f==='slalom'?['']:fits.length?fits:['spikes'];return was=pick(c)};
  const risky=[];segs.forEach((s,i)=>{s.legs=[];const a=s.ph+1.2,b=s.L-(s.end||s.h)-1.2-(i===sp.n-1?1:0);let g;
    if(i>0&&puzzles.length&&++since>=every&&s.L>=9){g=puzzles.shift();since=0;was=g}else g=V?plan(s,i,a,b):i===0?sp.g[0]:next();s.g=g;
    if(F){d=s.d;/* room for what is written at the fork */const fork=s.road==='risk'||s.road==='safe'&&segs[i+1].road==='safe'&&segs[i+1].dx,a=s.ph+1.2+(fork?1.7:0),Q=s.road==='risk'?Math.max(2,Math.round((b-a)/5.5)):1,w=(b-a)/Q;let last='';if(s.road||i)for(let j=0;j<Q;j++){const c=(s.road==='risk'?sp.risk:sp.g).filter(q=>q!==last),k=pick(c);last=k;GAD[k](s,a+w*j+(j?.45:0),a+w*(j+1)-(j<Q-1?.45:0))}}
    else if(b-a>=1.5&&g)GAD[g](s,a,b);if(s.hall&&!s.pil&&d>.12&&V.all.some(q=>/saw|rail|orbit|sweep/.test(q))){const n=d>.55?3:2,p=per(5.4,3.8)*(r()<.5?1:-1);for(let j=0;j<n;j++)add('saw',s,s.L,0,{r:T*.4,orb:T*2.45,per:p,ph:j/n,cw:1})}
    const J=[...s.legs,{x:(s.x+s.dx*s.L)*T,y:(s.y+s.dy*s.L)*T,joint:1}];if(s.road!=='risk')route.push(...J);if(s.road!=='safe')risky.push(...J);
    if(F?s.cp:++sinceCp>=(d<.4?3:4)&&i<sp.n-1){sinceCp=0;cps.push({x:(s.x+s.dx*s.L)*T,y:(s.y+s.dy*s.L)*T,on:0})}});
  /* 3. three gems, off the beaten track */
  const cand=segs.map((s,i)=>i).filter(i=>i>0);for(let i=cand.length;i-->1;){const j=ri(0,i);[cand[i],cand[j]]=[cand[j],cand[i]]}
  for(const want of[1,0])for(const i of cand){if(gems.length>=3)break;const s=segs[i];if(s.gem)continue;if(want){if(/door|timer|warp|spin|photo|smile|bare|laugh|fear|anger|both/.test(s.g)||s.form==='neck')continue;const u=Math.round(s.L*.5),o=alcove(s,u,r()<.5?1:-1,3)||alcove(s,u,1,3)||alcove(s,u,-1,3);if(!o)continue;s.gem=1;for(let k=ents.length;k--;){const e=ents[k];if(e.k==='sp'&&Math.hypot(e.x-o.mouth[0]*T,e.y-o.mouth[1]*T)<e.len/2+T*1.7)ents.splice(k,1);else if(e.k==='press'&&Math.hypot(e.x-o.mouth[0]*T,e.y-o.mouth[1]*T)<T*2.4)ents.splice(k,1);else if(e.k==='beam'&&Math.abs((e.x-o.x)*s.dx+(e.y-o.y)*s.dy)<T*1.7)ents.splice(k,1)}gems.push({x:o.x,y:o.y,got:0})}else{const[x,y]=W(s,s.L,0);s.gem=1;if(cps.some(c=>c.x===x&&c.y===y))continue;gems.push({x:x+(r()<.5?1:-1)*T*.6,y:y+(r()<.5?1:-1)*T*.6,got:0})}}
  if(gems.length<3)return null;
  for(const g of gems)for(const e of ents)if(e.k==='saw'&&Math.hypot(e.x-g.x,e.y-g.y)<T*1.2)return null;
  route.at(-1).exit=1;risky.at(-1).exit=1;if(V){const air=(x,y)=>isOpen(Math.round(x/T),Math.round(y/T));/* nothing may sit in the rock, or run through it */for(let k=ents.length;k--;){const e=ents[k];if(e.k==='sp'||e.k==='sw'||e.k==='gate'||e.k==='flow'||e.k==='press'||Fresh.K[e.k])continue;let ok=air(e.x,e.y);if(ok&&e.k==='saw'&&!e.orb)for(let q=-1;q<=1&&ok;q+=.125)ok=air(e.x+e.ax*q*.92,e.y+e.ay*q*.92);if(ok&&e.k==='mine')ok=['1,0','-1,0','0,1','0,-1'].every(p=>{const[a,b]=p.split(',');return air(e.x+a*e.r,e.y+b*e.r)});if(!ok&&e.k!=='spin')ents.splice(k,1)}}
  const L={sp,open,isOpen,segs,ents,doors,route,cps,gems,exit,start:{x:0,y:0},water:!!sp.water,chase:sp.chase||0};fitTraps(L);clearSpots(L);if(!sealDoors(L))return null;if(panes.length)setPanes(L,panes);if(F)L.roads=[route,risky];if(sp.odd)L.odd=sp.odd;outline(L);distances(L);strew(L,seed);if(V)Fresh.disguise(L);if(F)Odd.roads(L);return L;
}
/* ---------- what an endless floor can look like ---------- */
/* side: which way it turns, over and over ([]: as it likes). L: how long the straights are, in turn. thin: how often it is narrow */
const SHAPE={free:{side:[],turn:.86,L:[[8,12]],thin:.4},stairs:{side:[1,-1],turn:1,L:[[7,9]],thin:.35},snake:{side:[1,1,-1,-1],turn:1,L:[[12,15],[8,8]],thin:.3},hook:{side:[1,1,-1,1,-1,-1],turn:.95,L:[[8,11],[10,13]],thin:.4},long:{side:[],turn:.92,L:[[13,17],[9,11]],thin:.25},tight:{side:[1,-1,-1,1],turn:1,L:[[8,10]],thin:.85}};
const PILLARS=[[],[],[[2,2],[-2,2],[2,-2],[-2,-2]],[[2,0],[-2,0],[0,2],[0,-2]],[[2,2],[1,2],[2,1],[-2,-2],[-1,-2],[-2,-1]],[[2,2],[2,1],[-2,2],[-2,1],[2,-2],[2,-1],[-2,-2],[-2,-1]],[[2,2],[-2,-2]]];
/* what goes with a corridor that is not just straight */
const FITS={islands:['pops','spikes','laser','mines','flow','press'],slalom:['laser','flow','mines'],neck:['press','laser','spikes','pops','flow','mines'],bulge:['mines','hole','saw','laser','orbit','sweep']};
for(const[k,v]of Object.entries({islands:['arc','mimic','aimer'],slalom:['aimer'],neck:['arc','aimer'],bulge:['aimer','echo','pend']}))FITS[k].push(...v);
/* from: the first depth it can turn up at. main: what it is about. also: what else is found there. shapes, ch: whose colours and sounds */
const DEEP=[
 {id:'thorns',n:'สวนหนาม',e:'Thorn garden',from:0,ch:0,main:['spikes','comb'],also:['pops'],shapes:['free','stairs','hook'],room:.3,form:.5},
 {id:'teeth',n:'ปากเหว',e:'The teeth',from:1,ch:0,main:['pops','comb'],also:['spikes','press'],shapes:['snake','tight','stairs'],room:.2,form:.4},
 {id:'mill',n:'โรงเลื่อยร้าง',e:'Old sawmill',from:1,ch:1,main:['saw','rail','sweep'],also:['spikes'],shapes:['long','snake','free'],room:.4,form:.2},
 {id:'river',n:'ธารเชี่ยว',e:'Fast water',from:1,ch:2,main:['flow','mines'],also:['spikes','pops'],shapes:['hook','long','free'],room:.35,form:.5,water:true},
 {id:'pillars',n:'โถงเสาหิน',e:'Hall of pillars',from:2,ch:4,main:['mines','spikes'],also:['laser','saw'],shapes:['free','hook'],room:.75,form:.7},
 {id:'signal',n:'ห้องสัญญาณ',e:'Signal room',from:2,ch:3,main:['laser','spin'],also:['pops','mines'],shapes:['stairs','snake','long'],room:.3,form:.45},
 {id:'press',n:'สายพานบดหิน',e:'Stone crusher',from:3,ch:1,main:['press','sweep'],also:['rail','laser'],shapes:['long','snake'],room:.25,form:.4},
 {id:'void',n:'ห้วงดูดดาว',e:'Star sink',from:3,ch:4,main:['hole','warp'],also:['mines','laser'],shapes:['free','hook','long'],room:.45,form:.35},
 {id:'clock',n:'หอนาฬิกา',e:'Clock tower',from:4,ch:3,main:['orbit','spin','sweep'],also:['laser','saw'],shapes:['stairs','free'],room:.55,form:.15,puz:['timer']},
 {id:'flood',n:'หนีน้ำแดง',e:'Red tide',from:4,ch:5,main:['spikes','saw','comb'],also:['pops'],shapes:['stairs','long','hook'],room:.15,form:.3,chase:1.7},
 {id:'core',n:'เตาหลอม',e:'The furnace',from:5,ch:5,main:['press','spin','rail'],also:['comb','orbit','laser'],shapes:['tight','snake','free'],room:.4,form:.35},
 {id:'rift',n:'มิติซ้อน',e:'Folded space',from:6,ch:4,main:['warp','laser','sweep'],also:['hole','pops'],shapes:['free','tight','hook'],room:.4,form:.35},
 {id:'bells',n:'หอลูกตุ้ม',e:'Hall of pendulums',from:1,ch:1,main:['pend','pend','arc'],also:['spikes','sweep'],shapes:['long','snake','hook'],room:.3,form:.2},
 {id:'storm',n:'ห้องสายฟ้า',e:'Storm room',from:2,ch:3,main:['arc','laser'],also:['pend','mines'],shapes:['stairs','free','long'],room:.35,form:.3},
 {id:'watch',n:'ทางที่ถูกมอง',e:'The watched way',from:3,ch:0,main:['aimer','glass'],also:['spikes','pops'],shapes:['long','free','hook'],room:.35,form:.35},
 {id:'mirror',n:'โถงเงาตัวเอง',e:'Hall of echoes',from:4,ch:4,main:['echo','mimic','glass'],also:['arc','spikes'],shapes:['long','snake'],room:.35,form:.2}];
/* the new ones turn up in older places too, now and then */
for(const[id,k]of[['mill','pend'],['signal','arc'],['clock','pend'],['core','aimer'],['rift','mimic'],['void','echo'],['pillars','aimer'],['thorns','glass']])DEEP.find(t=>t.id===id).also.push(k);
/* how good a floor is, before anybody has walked it. Too plain, too much of the same, or half empty: below zero */
function gradeFloor(L){/* a pillar must never wall anything in */if([...L.gems,...L.cps,L.exit,...L.ents.filter(e=>e.k==='sw')].some(p=>distAt(L,p.x,p.y)===undefined))return-1;const S=L.segs,near=(s,e)=>{const u=(e.x/T-s.x)*s.dx+(e.y/T-s.y)*s.dy,v=(e.x/T-s.x)*-s.dy+(e.y/T-s.y)*s.dx;return u>s.ph&&u<s.L+1&&Math.abs(v)<s.h+3};let full=0,gap=0,run=0;const kinds=new Set(),forms=new Set();
  for(const s of S){const E=L.ents.filter(e=>e.k!=='sw'&&near(s,e));for(const e of E)kinds.add(e.k==='sp'?e.per?'pop':'sp':e.k==='saw'?e.orb?'orb':'saw':e.k);if(s.form)forms.add(s.form);if(s.hall)forms.add('hall'+s.pil);if(E.length||s.form){full++;run=0}else gap=Math.max(gap,++run)}
  const f=full/S.length;return f<.7||gap>1||kinds.size<2?-1:kinds.size*1.4+forms.size*1.2+f*4+new Set(S.map(s=>s.L)).size*.3}
/* Traps are placed first and side rooms are dug later, so a wall can vanish from under a trap. Once the digging is done every
   trap is measured against the real walls: trimmed to the wall it stands on, shortened to the room in front of it, moved, or dropped. */
const openAt=(L,x,y)=>L.isOpen(Math.round(x/T),Math.round(y/T));
const reach=(L,x,y,ux,uy,max=720)=>{let d=2;while(d<max&&openAt(L,x+ux*d,y+uy*d))d+=2;return d}; // free way ahead
const rooted=(L,e,a,sx,sy)=>{const x=e.x+e.dx*a,y=e.y+e.dy*a;return!openAt(L,x-sx*12,y-sy*12)&&openAt(L,x+sx*12,y+sy*12)}; // rock behind, air in front
function spikeRun(L,e,lo,hi,rim){let best=null,from=null;for(let a=lo;a<=hi+3.9;a+=4){const q=Math.min(a,hi),ok=rooted(L,e,q,e.sx,e.sy)&&rooted(L,e,q-rim,e.sx,e.sy)&&rooted(L,e,q+rim,e.sx,e.sy);if(ok){if(from===null)from=q;if(!best||q-from>best[1]-best[0])best=[from,q]}else from=null}return best}
/* glass is put in last. One that reaches right across has to fit from rock to rock */
function setPanes(L,A){for(const d of A){if(!openAt(L,d.x,d.y)){d.want=d.gone=1;continue}if(!d.float){const up=d.hh>d.hw,ux=up?0:1,uy=up?1:0,lo=reach(L,d.x,d.y,-ux,-uy,500),hi=reach(L,d.x,d.y,ux,uy,500);if(lo+hi>T*5.6){d.want=d.gone=1;continue}d.x+=ux*(hi-lo)/2;d.y+=uy*(hi-lo)/2;if(up)d.hh=(lo+hi)/2+3;else d.hw=(lo+hi)/2+3}
  if(spotsOf(L).some(([p])=>Math.abs(p.x-d.x)<d.hw+BR+8&&Math.abs(p.y-d.y)<d.hh+BR+8)){d.want=d.gone=1;continue}L.doors.push(d)}}
function fitTraps(L){
  const keep=[];for(const e of L.ents){if(Fresh.K[e.k]){if(Fresh.fit(L,e))keep.push(e);continue}
    if(e.k==='sp'){
      const run=spikeRun(L,e,-e.len/2,e.len/2,20);if(!run||run[1]-run[0]<36)continue;const m=(run[0]+run[1])/2;e.x+=e.dx*m;e.y+=e.dy*m;e.len=run[1]-run[0];
      let room=1e9;for(const a of[-e.len/2+4,-e.len/4,0,e.len/4,e.len/2-4])room=Math.min(room,reach(L,e.x+e.dx*a,e.y+e.dy*a,e.sx,e.sy));e.h=Math.min(e.h,room-BR*2-12,e.len*2.1)
    }else if(e.k==='beam'){const p=reach(L,e.x,e.y,e.nx,e.ny),q=reach(L,e.x,e.y,-e.nx,-e.ny);e.x+=e.nx*(p-q)/2;e.y+=e.ny*(p-q)/2;e.half=(p+q)/2}
    else if(e.k==='press'){
      const sx=-e.nx*e.side,sy=-e.ny*e.side,ok=s=>{for(let a=-e.w/2;a<=e.w/2+.1;a+=e.w/6)if(!rooted(L,e,s+a,sx,sy))return false;return!keep.some(o=>o.k==='press'&&Math.hypot(o.x-e.x-e.dx*s,o.y-e.y-e.dy*s)<e.w+20)};
      let s=null;for(const d of[0,15,-15,30,-30,45,-45,60,-60,80,-80,100,-100])if(ok(d)){s=d;break}if(s===null)continue;e.x+=e.dx*s;e.y+=e.dy*s;let room=1e9;for(const a of[-e.w/2+3,0,e.w/2-3])room=Math.min(room,reach(L,e.x+e.dx*a,e.y+e.dy*a,sx,sy));e.full=room}
    keep.push(e)}
  L.ents=keep;
}
/* The inspector. Every maze is checked before anyone sees it:
   1. the spots where the player has to be (start, checkpoints, keys, gems, warp exits, the way out) are never inside a trap's sweep
   2. a shut door really shuts the way: it is stretched from rock to rock, and a flood from the start must not find a way round
   3. the key of a door is always on the player's side of it
   What can be repaired is repaired; a maze that cannot be is thrown away and the next one is grown. */
const SAFE={start:58,cp:58,exit:52,key:34,gem:30,warp:42};
const spotsOf=L=>[[L.start,SAFE.start],[L.exit,SAFE.exit],...L.cps.map(c=>[c,SAFE.cp]),...L.ents.filter(e=>e.k==='sw').map(e=>[e,SAFE.key]),...L.gems.map(g=>[g,SAFE.gem]),...L.ents.filter(e=>e.k==='gate').map(e=>[e,SAFE.warp])];
function reaches(e,x,y,r){if(e.k==='sw'||e.k==='gate'||e.k==='flow'||Math.hypot(e.x-x,e.y-y)>1400)return false;const per=e.k==='mine'?TAU2/1.6:Math.abs(e.per||1);for(let i=0;i<72;i++)if(dread(e,x,y,per*i/72)<r)return true;return false} // over a whole cycle
function clearSpots(L){const spots=spotsOf(L);L.ents=L.ents.filter(e=>!spots.some(([p,r])=>reaches(e,p.x,p.y,r)))}
function flood(L,door){ // walk a 10px grid from the start with this one door shut
  const S=10,r=BR*.8,[x0,y0,x1,y1]=L.box,nx=Math.ceil((x1-x0)/S)+1,ny=Math.ceil((y1-y0)/S)+1,seen=new Uint8Array(nx*ny),q=new Int32Array(nx*ny),gates=L.ents.filter(e=>e.k==='gate');let n=0;
  const air=(x,y)=>openAt(L,x,y),push=(i,j)=>{if(i<0||j<0||i>=nx||j>=ny||seen[j*nx+i])return;const x=x0+i*S,y=y0+j*S;
    if(!air(x-r,y)||!air(x+r,y)||!air(x,y-r)||!air(x,y+r)||!air(x-r*.7,y-r*.7)||!air(x+r*.7,y+r*.7)||!air(x-r*.7,y+r*.7)||!air(x+r*.7,y-r*.7)||Math.abs(x-door.x)<door.hw+r&&Math.abs(y-door.y)<door.hh+r)return;seen[j*nx+i]=1;q[n++]=j*nx+i};
  const at=p=>push(Math.round((p.x-x0)/S),Math.round((p.y-y0)/S));at(L.start);
  for(let k=0;k<n;k++){const i=q[k]%nx,j=q[k]/nx|0,x=x0+i*S,y=y0+j*S;push(i+1,j);push(i-1,j);push(i,j+1);push(i,j-1);for(const g of gates)if(Math.hypot(x-g.x,y-g.y)<g.r*.5)at(g.to)}
  return p=>{const i=Math.round((p.x-x0)/S),j=Math.round((p.y-y0)/S);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(seen[(j+b)*nx+i+a])return true;return false}}
function stretchDoor(L,d,upright,shift){ // from rock to rock, across the whole width of the door
  let x=d.x0+(upright?shift:0),y=d.y0+(upright?0:shift),lo=0,hi=0;const ux=upright?0:1,uy=upright?1:0;
  for(const o of[-12,0,12]){const px=x+(upright?o:0),py=y+(upright?0:o);if(!openAt(L,px,py))continue;lo=Math.max(lo,reach(L,px,py,-ux,-uy,900));hi=Math.max(hi,reach(L,px,py,ux,uy,900))}
  const m=(hi-lo)/2,half=(hi+lo)/2+4;d.x=x+ux*m;d.y=y+uy*m;if(upright){d.hw=T*.22;d.hh=half}else{d.hh=T*.22;d.hw=half}}
function sealDoors(L){
  L.box=boundsOf(L);
  for(const d of L.doors){const upright=d.hh>d.hw,key=L.ents.find(e=>e.k==='sw'&&e.door===d),fit=[];d.x0=d.x;d.y0=d.y;
    /* a door that would sit in the mouth of the next turn is slid back into the straight, where the way is narrow */
    for(const off of[0,-30,-60,-90,-120,-150,-180,-210,-240,30,60]){stretchDoor(L,d,upright,off*d.dir);const len=Math.max(d.hw,d.hh)*2;if(len<=T*5.3)fit.push({off,len:Math.round(len/T),x:d.x,y:d.y,hw:d.hw,hh:d.hh})}
    fit.sort((a,b)=>a.len-b.len||Math.abs(a.off)-Math.abs(b.off));let ok=false;
    for(const q of fit){d.x=q.x;d.y=q.y;d.hw=q.hw;d.hh=q.hh;
      if(spotsOf(L).some(([p])=>Math.abs(p.x-d.x)<d.hw+BR+6&&Math.abs(p.y-d.y)<d.hh+BR+6))continue;
      const seen=flood(L,d);if(seen(L.exit)||key&&!seen(key))continue;
      for(const p of L.route)if(p.lock===d||p.pass===d||p.after===d){if(upright)p.x+=q.off*d.dir;else p.y+=q.off*d.dir} // the pilot's marks move with it
      ok=true;break}
    if(!ok)return false}
  return true}
const boundsOf=L=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const k of L.open){const x=Math.floor(k/4096)-2048,y=k%4096-2048;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return[(x0-.5)*T,(y0-.5)*T,(x1+.5)*T,(y1+.5)*T]};
/* coins along the way, with a random stream of their own so the maze itself never changes */
function strew(L,seed){const r=rngOf(seed^0x51ed);L.coins=[];L.segs.forEach((s,i)=>{const k=r()*3|0,A=s.h===1?.42:1.15,p=r()*6,w=.55+r()*.5;for(let u=i?s.ph+.4:1.8;u<=s.L-s.h-.2;u+=.82){const v=k===0?0:k===1?Math.sin(u*w*1.5+p)*A:(Math.floor(u/2.6+p)%2?1:-1)*A*.8,x=(s.x+s.dx*u-s.dy*v)*T,y=(s.y+s.dy*u+s.dx*v)*T;
    if(solid(L,x,y,19,1))continue;if(L.ents.some(e=>(e.k==='sp'&&!e.per||e.k==='hole')&&dread(e,x,y,0)<(e.k==='hole'?46:20)||(e.k==='gate'||e.k==='sw'||e.k==='mine'||e.k==='spin')&&Math.hypot(e.x-x,e.y-y)<64)||L.doors.some(d=>Math.abs(d.x-x)<d.hw+22&&Math.abs(d.y-y)<d.hh)||L.gems.some(g=>Math.hypot(g.x-x,g.y-y)<44))continue;L.coins.push({x,y,x0:x,y0:y,got:0,i:L.coins.length})}})}
/* wall outline: loops for drawing, straight edges for the soft ball to lean on */
function outline(L){
  const out=new Map(),add=(x,y,X,Y)=>{const k=key(x+2048,y+2048);(out.get(k)||out.set(k,[]).get(k)).push([x,y,X,Y])};let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const k of L.open){const x=Math.floor(k/4096)-2048,y=k%4096-2048;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);if(!L.isOpen(x,y-1))add(x,y,x+1,y);if(!L.isOpen(x+1,y))add(x+1,y,x+1,y+1);if(!L.isOpen(x,y+1))add(x+1,y+1,x,y+1);if(!L.isOpen(x-1,y))add(x,y+1,x,y)}
  L.box=[(x0-.5)*T,(y0-.5)*T,(x1+.5)*T,(y1+.5)*T];L.loops=[];L.edges=[];
  while(out.size){const[k0,a]=out.entries().next().value;let e=a.pop();if(!a.length)out.delete(k0);const pts=[[e[0],e[1]]],sx=e[0],sy=e[1];let g=0;while((e[2]!==sx||e[3]!==sy)&&g++<9999){pts.push([e[2],e[3]]);const k=key(e[2]+2048,e[3]+2048),q=out.get(k);if(!q)break;const ux=e[2]-e[0],uy=e[3]-e[1];let i=q.findIndex(z=>ux*(z[3]-z[1])-uy*(z[2]-z[0])>0);if(i<0)i=0;e=q.splice(i,1)[0];if(!q.length)out.delete(k)}
    const n=pts.length,c=pts.filter((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n];return(p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0])!==0}).map(p=>[(p[0]-.5)*T,(p[1]-.5)*T]);L.loops.push(c);
    const m=c.length,tip=i=>{const a=c[(i+m-1)%m],p=c[i%m],b=c[(i+1)%m];return(p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0])<0};
    for(let i=0;i<m;i++){const a=c[i],b=c[(i+1)%m],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;L.edges.push({ax:a[0],ay:a[1],ux,uy,nx:-uy,ny:ux,l,ta:tip(i),tb:tip((i+1)%m)})}}
}
function distances(L){ // walking distance from the start, for the progress bar and the flood that chases you
  const D=L.dist=new Map(),q=[key(2048,2048)],W=new Map();for(const e of L.ents)if(e.k==='gate')W.set(key(Math.round(e.x/T)+2048,Math.round(e.y/T)+2048),e.to);D.set(q[0],0);let far=0;
  for(let i=0;i<q.length;i++){const k=q[i],d=D.get(k);far=Math.max(far,d);const go=n=>{if(L.open.has(n)&&!D.has(n)){D.set(n,d+1);q.push(n)}};go(k+1);go(k-1);go(k+4096);go(k-4096);const w=W.get(k);if(w)go(key(Math.round(w.x/T)+2048,Math.round(w.y/T)+2048))}
  L.total=D.get(key(Math.round(L.exit.x/T)+2048,Math.round(L.exit.y/T)+2048))||far}
const distAt=(L,x,y)=>L.dist.get(key(Math.round(x/T)+2048,Math.round(y/T)+2048));

/* ---------- where each trap is at world time t ---------- */
const frac=x=>x-Math.floor(x),smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const popOut=(e,t)=>{if(!e.per||e.hold)return 1;const q=frac(t/e.per+e.ph);return q<.42?0:q<.52?.12:q<.58?.12+.88*smooth((q-.52)/.06):q<.84?1:1-smooth((q-.84)/.12)}; // rest, warn, shoot out, stay, draw back
const pressOut=(e,t)=>{const q=frac(t/e.per+e.ph);return q<.45?.1:q<.55?.1+.05*Math.sin((q-.45)*180)+.05:q<.61?.15+.85*smooth((q-.55)/.06)**2:q<.72?1:1-.9*smooth((q-.72)/.28)};
const beamOn=(e,t)=>{if(e.hold)return 1;const q=frac(t/e.per+e.ph);return q<.44?0:q<.56?-(q-.44)/.12:q<.97?1:0}; // negative = charging
const sawAt=(e,t)=>{const q=(t/e.per+e.ph)*TAU2;return e.orb?[e.x+Math.cos(q)*e.orb,e.y+Math.sin(q)*e.orb]:[e.x+e.ax*Math.sin(q),e.y+e.ay*Math.sin(q)]};
const mineAt=(e,t)=>[e.x+e.nx*Math.sin(t*1.6+e.ph*9)*e.bob,e.y+e.ny*Math.sin(t*1.6+e.ph*9)*e.bob];
const boxD=(px,py,x0,y0,x1,y1)=>Math.hypot(Math.max(x0-px,0,px-x1),Math.max(y0-py,0,py-y1));
const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-dx*u,py-ay-dy*u)};
/* distance from a point to the deadly part of trap e (big when it is asleep) */
function dread(e,x,y,t){if(e.off)return 1e9;switch(e.k){
  case'sp':{const h=popOut(e,t)*e.h-6;if(h<8)return 1e9;const l=e.len/2-7,a=(x-e.x)*e.dx+(y-e.y)*e.dy,b=(x-e.x)*e.sx+(y-e.y)*e.sy;return Math.hypot(Math.max(0,Math.abs(a)-l),Math.max(0,b-h,-b-20))}
  case'saw':{const[p,q]=sawAt(e,t);return Math.max(0,Math.hypot(x-p,y-q)-e.r+4)}
  case'mine':{const[p,q]=mineAt(e,t);return Math.max(0,Math.hypot(x-p,y-q)-e.r+3)}
  case'hole':return Math.max(0,Math.hypot(x-e.x,y-e.y)-e.r+4);
  case'press':{const o=pressOut(e,t)*e.full;const a=(x-e.x)*e.dx+(y-e.y)*e.dy,b=((x-e.x)*e.nx+(y-e.y)*e.ny)*-e.side;return Math.hypot(Math.max(0,Math.abs(a)-e.w/2+3),Math.max(0,b-o+3))}
  case'beam':return beamOn(e,t)>0?Math.max(0,segD(x,y,e.x-e.nx*e.half,e.y-e.ny*e.half,e.x+e.nx*e.half,e.y+e.ny*e.half)-3):1e9;
  case'spin':{let m=Math.hypot(x-e.x,y-e.y)-16;for(let i=0;i<e.arms;i++){const q=t/e.per*TAU2+i*TAU2/e.arms;m=Math.min(m,segD(x,y,e.x,e.y,e.x+Math.cos(q)*e.len,e.y+Math.sin(q)*e.len)-4)}return Math.max(0,m)}
  case'bite':case'maw':case'boss':return Grin.dread(e,x,y,t);
  case'pend':case'aimer':case'arc':case'echo':case'mimic':return Fresh.dread(e,x,y,t)}
  return 1e9}
const dreadAll=dread,still=e=>e.k==='sp'&&!e.per||e.k==='hole';
function deadly(L,x,y,t,r,front){if(L.harmless)return null;for(const e of L.ents){const m=e.range||420;if(Math.abs(e.x-x)>m||Math.abs(e.y-y)>m)continue;if(dread(e,x,y,t)<r)return e}if(front>0){const d=distAt(L,x,y);if(d!==undefined&&d<front)return{k:'flood'}}return null}
/* push a circle out of the walls and closed doors; returns the contact normal */
const HIT={x:0,y:0,nx:0,ny:0,door:null,pz:null};
function solid(L,x,y,r,bare){
  const tx=Math.round(x/T),ty=Math.round(y/T);let best=r,hit=null;HIT.pz=null;const test=(x0,y0,x1,y1,door)=>{const qx=Math.max(x0,Math.min(x1,x)),qy=Math.max(y0,Math.min(y1,y));let dx=x-qx,dy=y-qy,d=Math.hypot(dx,dy);if(d<best){if(d<1e-6){const a=[x-x0,x1-x,y-y0,y1-y],i=a.indexOf(Math.min(...a));dx=i===0?-1:i===1?1:0;dy=i===2?-1:i===3?1:0;d=-a[i];hit=HIT;HIT.nx=dx;HIT.ny=dy;HIT.x=x+dx*(r-d);HIT.y=y+dy*(r-d);HIT.door=door;best=d;return}best=d;hit=HIT;HIT.nx=dx/d;HIT.ny=dy/d;HIT.x=qx+dx/d*r;HIT.y=qy+dy/d*r;HIT.door=door}};
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(!L.isOpen(tx+i,ty+j))test((tx+i-.5)*T,(ty+j-.5)*T,(tx+i+.5)*T,(ty+j+.5)*T,null);
  if(!bare)for(const d of L.doors)if(d.open<.75&&Math.abs(d.x-x)<d.hw+90&&Math.abs(d.y-y)<d.hh+90)test(d.x-d.hw,d.y-d.hh,d.x+d.hw,d.y+d.hh,d);
  /* the things of the second part (puzzle.js) know their own skin */if(!bare&&L.pz){const c=Riddle.touch(L,x,y,best);if(c){hit=HIT;HIT.nx=c.nx;HIT.ny=c.ny;HIT.x=x+c.nx*(r-c.d);HIT.y=y+c.ny*(r-c.d);HIT.door=null;HIT.pz=c.o}}
  /* and so do those of the third (grin.js) */if(!bare&&L.tw){const c=Grin.touch(L,x,y,best);if(c){hit=HIT;HIT.nx=c.nx;HIT.ny=c.ny;HIT.x=x+c.nx*(r-c.d);HIT.y=y+c.ny*(r-c.d);HIT.door=null;HIT.pz=c.o}}
  /* in the fourth, slabs of shadow are hard while they are in the dark (night.js) */if(!bare&&L.nt&&L.umbs.length){const c=Night.touch(L,x,y,best);if(c){hit=HIT;HIT.nx=c.nx;HIT.ny=c.ny;HIT.x=x+c.nx*(r-c.d);HIT.y=y+c.ny*(r-c.d);HIT.door=null;HIT.pz=c.o}}
  return hit}

/* ---------- chapters and levels ---------- */
const CH=['ทางหนาม','โรงเลื่อย','ใต้น้ำ','ห้องแสง','มิติบิด','แกนกลาง','ประตูห้าแบบ','ห้องเครื่อง','เมืองยิ้ม','หลังรอยยิ้ม','เหมืองไร้แสง','ใต้เงา'];
/* four chapters, and the zones (CH) that belong to each */
const PARTS=[{name:'เขาวงกตของ EyE',from:0,to:6},{name:'ปริศนาของกุญแจ',from:6,to:8},{name:'ด้านหลังรอยยิ้ม',from:8,to:10},{name:'ที่ที่ไม่มีไฟ',from:10,to:12}],partOf=c=>c<6?0:c<8?1:c<10?2:3;
const PALS=[
 [['#1d1436','#f6efff','#ffd23f','#ff5468'],['#262b63','#eceeff','#ffb52e','#ff5c6c'],['#14342b','#e4fff4','#ffd86b','#ff5a5f']],
 [['#ffd23f','#2b1d00','#2a2af0','#d3175a'],['#33231a','#ffeeda','#ffc03d','#ff5436'],['#ff9a62','#2e0d05','#5b1bd1','#c40f3c']],
 [['#0b5a70','#e2f8ff','#ffd54d','#ff6b6b'],['#063a52','#d9f6ff','#ffa45c','#ff5c8a'],['#bfe4f4','#0e2f42','#1766d6','#d61a4c']],
 [['#101018','#f2f2f7','#5cf0c4','#ff2e63'],['#d9cdfa','#24104f','#2a2af0','#e0125c'],['#1b0f3b','#efe8ff','#ffe45c','#ff3d7f']],
 [['#08040d','#d9ccf5','#ff9d5c','#ff4d8d'],['#4b1670','#f8e8ff','#5cf0c4','#ff6a6a'],['#f6bfd0','#4a0f2e','#4b1fd1','#d3114a']],
 [['#2a0a12','#ffe9e2','#ffcb3d','#ff4a26'],['#0f0c0b','#ffe9e2','#ff9a50','#ff2e4d'],['#3b0d5a','#ffe8ff','#b9ff2e','#ff4d6d']],
 /* the second part */[['#1b0f3b','#efe8ff','#ffe45c','#ff3d7f'],['#46163a','#ffeaf4','#ffc94a','#ff5c5c'],['#12304a','#e6f6ff','#ffd23f','#ff5c8a']],
 [['#232a5e','#edf0ff','#ffce3a','#ff5c8a'],['#0f1030','#eeeaff','#ffe07a','#ff4d8d'],['#123c3a','#e6fff8','#ffd86b','#ff6a6a']],
 /* the third part: the town as it wants to be seen */[['#ffe49a','#3a2300','#1f5fff','#d61f45'],['#ffdccb','#41150e','#1766d6','#c9143f'],['#fff0cc','#33230c','#2a2af0','#c21a3a']],
 /* and what is behind it: every level has colours of its own */[['#4a4166','#ece6ff','#ffd23f','#ff6f8a'],['#cfeaf2','#12303c','#1f5fff','#d61f45'],['#f08a3c','#2e0c00','#2330d8','#8f0f3a'],['#5a1230','#ffe3e8','#ffd23f','#fff8e6'],['#2a0f2e','#ffe6f4','#ffd23f','#ff5c7a'],['#ffd84a','#2b1500','#1f4fff','#c3123c']],
 /* the fourth: what is written is light on black; LIT is what the lantern finds there */[['#1b1216','#ffe9cf','#ffc45a','#ff6468'],['#141318','#ffeeda','#ffb84a','#ff5f5f'],['#1e140f','#fff0d6','#ffd26e','#ff6a5a']],
 [['#15101f','#efe6ff','#ffc76a','#ff6480'],['#0f1120','#e8ecff','#ffd07a','#ff6076'],['#1a0f1c','#ffe9f6','#ffbf66','#ff5d78']]];
const LIT=[[['#5c3a2a','#ffe9cf','#ffc45a','#ff6468'],['#4f3a33','#ffeeda','#ffb84a','#ff5f5f'],['#614328','#fff0d6','#ffd26e','#ff6a5a']],[['#463650','#efe6ff','#ffc76a','#ff6480'],['#3a3e60','#e8ecff','#ffd07a','#ff6076'],['#4b3848','#ffe9f6','#ffbf66','#ff5d78']]];
const GADS=[
 [['spikes'],['spikes','pops'],['spikes','spikes','pops'],['spikes','pops'],['spikes','pops','pops'],['spikes','pops']],
 [['saw','spikes'],['saw','rail'],['press','saw'],['rail','press','spikes'],['orbit','saw','press'],['orbit','rail','press','saw']],
 [['flow','spikes'],['mines','flow'],['mines','spikes','flow'],['flow','mines','saw'],['mines','flow','pops'],['mines','flow','orbit','pops']],
 [['laser','spikes'],['laser','pops'],['spin','laser'],['laser','spin','spikes'],['spin','laser','saw'],['spin','laser','pops','press']],
 [['hole','spikes'],['warp','hole'],['hole','laser','warp'],['warp','rail','hole'],['hole','spin','warp','mines'],['hole','warp','laser','orbit']],
 [['saw','laser','spikes'],['spikes','pops','saw'],['press','spin','hole','mines'],['rail','laser','warp','pops'],['orbit','spin','press','hole','laser'],['saw','pops','laser','warp','rail','press']]];
const PUZ=[[[],[],['door'],['door'],['lock'],['door','lock']],[['door'],['timer'],['door'],['timer'],['lock','timer'],['door','timer','lock']],[[],['door'],['door'],['lock'],['timer'],['door','lock']],[['door'],['lock'],['door'],['timer','lock'],['door','timer'],['lock','door','timer']],[['lock'],['door'],['timer'],['lock','door'],['door','lock'],['timer','lock','door']],[['door','lock'],[],['timer','lock','door'],['door'],['lock','door','timer'],['lock','door']]];
const NAMES=[['ก้าวแรก','หนามโผล่','ลูกกุญแจ','บันไดหนาม','ห้าเหลี่ยม','ป่าหนาม'],['ใบแรก','ทางราง','เครื่องบด','สายพาน','วงเลื่อย','โรงงานใหญ่'],['ลงน้ำ','ทุ่นระเบิด','น้ำวน','แนวปะการัง','ร่องลึก','ก้นสมุทร'],['ลำแสง','สัญญาณไฟ','ประภาคาร','เขาวงกตแสง','ดิสโก้','ตาแมงมุม'],['แรงดูด','ประตูวาร์ป','รอยแยก','สองโลก','วงโคจร','ขอบจักรวาล'],['ใกล้แกน','น้ำท่วมไล่','ห้องเครื่อง','หนีสุดชีวิต','ใจกลาง','ทางออกสุดท้าย']];
const HOWS=['หลบหนาม ไปให้ถึงประตู','จับจังหวะใบเลื่อยกับเครื่องบด','กระแสน้ำจะพัดคุณไป','ผ่านตอนลำแสงดับ','อย่าให้หลุมดำดูด','รวมทุกอย่างไว้ที่นี่'];
const SEED=[1,2,3,4,5,6,101,102,103,104,1105,106,201,202,203,204,205,1206,301,302,303,2304,2305,2306,401,402,403,404,405,406,501,502,503,504,505,1506]; // every one finished by the pilot without a death
const specOf=(c,i,seed)=>({ch:c,i,seed,n:Math.round(9+i*1.5+c*.9),d:Math.min(1,.05+c*.11+i*.075),g:GADS[c][i],p:PUZ[c][i],water:c===2,chase:c===5&&i%2?1.9+.12*i:0});
const LV=[];for(let c=0;c<6;c++)for(let i=0;i<6;i++)LV.push({id:`c${c}l${i}`,ch:c,name:NAMES[c][i],how:c===5&&i%2?'น้ำสีแดงไล่หลังมา ห้ามหยุดนาน':PUZ[c][i].includes('lock')&&i===4&&c===0?'เด้งผนังให้จำนวนด้านตรงกับประตู':HOWS[c],c:PALS[c][i%3],spec:specOf(c,i,(SEED[c*6+i]??c*100+i+1))});
/* part two (puzzle.js): twelve rooms dug by hand */
const PART2=36,ROOM_=[
 ['ปริศนาของกุญแจ','ห้าประตู ห้ากุญแจ เริ่มจากบานไหนก่อนก็ได้'],['เสียงในกำแพง','ฟังมันเคาะ แล้วเคาะตอบให้แรงเท่ากัน'],['กังหัน','ผลักให้ช่องว่างหมุนมาหา แล้วลอดไป'],['ลูกกลิ้ง','เด้งจนรูปของเราตรงกับรูบนประตู'],['สวนรังผึ้ง','ชนก้อนไหน เพื่อนของมันพลิกตาม ทำให้สว่างหมด'],['หน้าปัด','ปล่อยให้สีตรงกับวง วงนั้นหมุนเข้าที่ ตรงแล้วล็อกเลย'],
 ['ลูกเต๋าหิน','ชนให้กลิ้งไปนอนบนแผ่นสี่เหลี่ยม'],['ทางของแสง','หมุนกระจก พาแสงไปหาคริสตัล'],['แม่พิมพ์','แท่นลอยเปลี่ยนรูปของเราได้ทันที'],['สองตะเกียง','แสงสองเส้นต้องถึงพร้อมกัน'],['เครื่องจักร','ทุกอย่างที่เคยเจอ ต่อกันเป็นเครื่องเดียว'],['หัวใจของประตู','คำถามเดิมห้าข้อ แต่คราวนี้มันไม่ออมมือ']];
ROOM_.forEach(([name,how],i)=>LV.push({id:`c${6+(i/6|0)}l${i%6}`,ch:6+(i/6|0),name,how,c:PALS[6+(i/6|0)][i%3],rid:i}));
/* part three (grin.js): the town of smiley. cb: the colours while it has its back turned */
const PART3=48,TOWN=[
 ['ยินดีต้อนรับ','มันหันหน้า ผนังเหลืองแข็ง มันหันหลัง เหลืองทะลุได้'],['ทุกคนยิ้ม','เหลืองกับม่วงสลับกันแข็ง ดูหน้ามันแทนนาฬิกา'],['ยิ้มหน่อย','นับถึงศูนย์เมื่อไร ต้องเบรกให้นิ่ง'],['รูปหมู่','หยุดให้ทันกล้อง แต่อย่าหยุดในผนัง'],['ร้านหน้ากาก','หน้ากากทำให้เล็งกลับด้าน ชนผนัง 3 ครั้งถึงหลุด'],['เสียงหัวเราะ','ยิงไปพร้อมคลื่น จะแรงกว่า 100'],
 ['หลังฉาก','ผนังที่ไม่มีความหนาคือฉากปลอม และอย่าขยับตอนมันหันมา'],['กระจก','เงาอยู่ตรงกับเราเสมอ ของที่เห็นแค่ในกระจกมีอยู่จริง'],['ยิ้มกว้างกว่านี้','มันกลิ้งตามมาแล้ว ห้ามหยุดนาน'],['ลงคอ','ในนี้มีแรงดึงลง เบรกเกาะได้แค่แป๊บเดียว'],['ที่เก็บสีหน้า','ประตูบางบานอยากเห็นหน้ากลัว บางบานอยากเห็นหน้าโกรธ'],['หันหลังมา','ดูให้ออกว่ามันกำลังยิ้ม หรือกำลังร้องไห้']];
TOWN.forEach(([name,how],i)=>{const ch=8+(i/6|0);LV.push({id:`c${ch}l${i%6}`,ch,name,how,c:PALS[ch][i<6?i%3:i-6],cb:Grin_BACK(i),gid:i})});
function Grin_BACK(i){return[['#54496f','#efe9ff','#ffd23f','#ff6f8a'],['#4a4a72','#e9edff','#ffce3a','#ff6b86'],['#5b4c66','#fbeaff','#7fe0ff','#ff7a8a']][i%3]}
/* part four (night.js): the road without a light */
const PART4=60,DUSK=[
 ['รับโคม','เล็งค้างไว้ ไฟจะรวมเป็นลำ เห็นไกลขึ้น'],['เงาเลื่อย','ดูเงาให้ดี มันมาถึงก่อนใบเลื่อยเสมอ'],['ประกายหนาม','แสงแดงวิบ ๆ คือปลายหนาม อย่าเข้าใกล้'],['เงาที่ตามช้า','เงาของเราเดินซ้ำทางเดิม ห้ามหยุดนาน'],['ฝูงแมงเม่า','แกว่งโคมแรง ๆ ให้มันหลุด หรือเล็งไฟล่อไป'],['เงาเกาะ','ส่องลำแสงใส่ มันถึงจะปล่อย'],
 ['แผ่นเงา','แข็งตอนมืด ละลายตอนโดนลำแสง'],['เงามีตา','มันขวางทางอยู่ เล็งไฟใส่จนหาย แล้วรีบผ่าน'],['กระจกส่งแสง','ส่องให้โดนดอกแก้ว ประตูถึงจะเปิด'],['ลมดับไฟ','หลบหลังหิน แตะเบรกแล้วลมพัดไม่ไป'],['โคมหาย','มีคนถือโคมวิ่งอยู่ข้างหน้า ตามแสงไป'],['nobody','จุดโคมให้ครบห้าใบ เงาจะได้ไม่มีที่ยืน']];
DUSK.forEach(([name,how],i)=>{const ch=10+(i/6|0);LV.push({id:`c${ch}l${i%6}`,ch,name,how,c:PALS[ch][i%3],lit:LIT[ch-10][i%3],nid:i})});
const mazeOf=l=>l.maze||(l.maze=l.nid!==undefined?Night.level(l.nid):l.gid!==undefined?Grin.level(l.gid):l.rid!==undefined?Riddle.level(l.rid):growLevel(l.spec));
/* endless: every depth has a theme, never one of the last few, and grows longer and meaner */
const deepSpec=(n,seed,last=[])=>{const r=rngOf(seed),pk=a=>a[r()*a.length|0],D=n-1;/* two ordinary floors, then one of another kind (odd.js) */if(D%3===2)return Odd.spec(n,seed,last);let c=DEEP.filter(t=>t.from<=D&&!last.includes(t.id));if(!c.length)c=DEEP.filter(t=>t.from<=D);/* what has just become possible comes up more often */const t=pk(c.concat(c.filter(q=>q.from>=D-1&&D>0))),P=t.puz||['door','lock','timer'],sh=pk(t.shapes),d=Math.min(1,.08+D*.068),m=Math.min(18,Math.round(7+D*.85)*(sh==='long'?.85:1)|0);
  return{seed,ch:t.ch,n:m,d,g:t.main,p:t.chase||n<2?[]:n>6&&m>11?[pk(P),pk(['door','lock','timer'])]:[pk(P)],water:!!t.water,chase:t.chase?t.chase+Math.min(.5,D*.04):0,theme:t.id,v:{shape:sh,main:t.main,all:[...t.main,...t.also],room:t.room,form:Math.min(.75,t.form+D*.02)}}};
const deepTheme=l=>l&&l.spec&&(l.spec.odd?Odd.KINDS[l.spec.odd]:DEEP.find(t=>t.id===l.spec.theme));
