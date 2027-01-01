/* The odd floors of the endless mode. Two ordinary floors, then one of these:
     doors   rooms with several doors, only one of which goes on. A wrong one leads back into the very same room. It never kills and there is always a clue
             fake   all alike; the ball itself knows, it keeps glancing at the right one        loop   the same room again, but one thing has changed: that is the one
             cups   the right one shows itself, then they trade places                         shy    it runs from whoever aims at it, so it has to be reached off a wall
             signs  one sign tells the truth, the others lie                                   back   none ahead is right: it is the one you came in by, which for once was not shut
     cell    one room, no way out until the clock has run down. Traps come in waves; each wave is seen coming, and breaks when its time is up
     fork    the long way round or straight through. The short way is mean and its coins are worth three
     smash   the immortal core and a hall full of things to break. Nothing in there can hurt
   All that changes lives in L.O, never in here: the workshop (Forge) tries out the next floor while this one is played. */
const Odd=(()=>{
const TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,ease=u=>u<.5?4*u*u*u:1-(2-2*u)**3/2,back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2;
const KINDS={doors:{n:'ประตูพิศวง',e:'Puzzling doors',t:['มีบานเดียวที่พาไปต่อ','Only one door leads on'],s:['เข้าผิดไม่เป็นไร แค่วนกลับห้องเดิม','A wrong one just leads back here']},
 cell:{n:'ห้องขัง',e:'The cell',t:['อยู่ให้รอดจนกว่าเวลาจะหมด','Stay alive until the clock runs out'],s:['อย่าอยู่นิ่ง ผู้คุมจ้องอยู่','Keep moving, the guard is watching']},
 fork:{n:'ทางแยก',e:'Two roads',t:['ทางอ้อมปลอดภัย ทางลัดเหรียญเยอะ','The long way is safe, the short one pays'],s:['เหรียญใหญ่นับเป็น 3','Big coins count for 3']},
 smash:{n:'ห้องพังยับ',e:'Smash hall',t:['เก็บแกน แล้วพังให้หมด','Take the core and break it all'],s:['ห้องนี้ไม่มีอะไรทำเราเจ็บได้','Nothing in here can hurt you']}};
/* rooms have a colour each, and it changes at the door, all at once: that is how one knows it is another room */
const PAL=[['#2a1650','#f3ecff','#ffd23f','#ff5c7a'],['#0c3b40','#e0fbff','#ffd86b','#ff6b6b'],['#4a1230','#ffe8f0','#ffcf4a','#ff7a5c'],['#16245e','#e8eeff','#ffc94a','#ff5c8a'],['#ffd66b','#2b1c00','#3a34e8','#c8143c'],['#123d2a','#e6fff0','#ffd95c','#ff6a6a'],['#bfeee0','#0f3a34','#2a4be0','#d61f55']];
const BASE={cell:['#2b1420','#ffece6','#ffcb3d','#ff4a3a'],fork:['#1c1f4a','#eef0ff','#ffd23f','#ff5c6c'],smash:['#3a1a78','#fff2ff','#ffd23f','#ff4f8b']};
const SYM=['tri','circle','square','star','moon','drop','cross'];
function spec(n,seed,last=[]){const r=rngOf(seed^0x5bd1),D=n-1,i=(D-2)/3|0,o=['cell','fork','smash'].filter(k=>!last.includes('odd_'+k)),kind=i%2===0?'doors':(o.length?o:['cell'])[r()*(o.length||1)|0],d=Math.min(1,.08+D*.068);return make(kind,D,seed,d)}
const make=(kind,D,seed,d)=>({seed,odd:kind,theme:'odd_'+kind,D,d,ch:{doors:4,cell:5,fork:0,smash:1}[kind],c:BASE[kind]||PAL[seed%4],n:9,p:[],g:d<.45?['spikes','pops','saw']:['pops','saw','laser','arc','pend'],risk:d<.45?['pops','saw','press','pend','arc','laser']:['press','arc','pend','aimer','laser','orbit','sweep','comb'],v:{shape:'free',main:['spikes'],all:['spikes','pops'],room:0,form:0}});

/* ================= building ================= */
const upright=()=>typeof View!=='undefined'&&View.W<View.H;
function blank(sp){const open=new Set();return{sp,odd:sp.odd,open,isOpen:(x,y)=>open.has(key(x+2048,y+2048)),segs:[],ents:[],doors:[],route:[],cps:[],gems:[],coins:[],exit:{x:0,y:0},start:{x:0,y:0},water:false,chase:0,dist:new Map(),total:1}}
const dig=(L,cx,cy,hw,hh,cut=0)=>{for(let x=-hw;x<=hw;x++)for(let y=-hh;y<=hh;y++)if(Math.abs(x)+Math.abs(y)<=hw+hh-cut)L.open.add(key(cx+x+2048,cy+y+2048))};
const coin=(L,x,y,v)=>L.coins.push({x,y,x0:x,y0:y,got:0,i:L.coins.length,...(v?{v}:{})}),ent=(L,k,x,y,dx,dy,o)=>{const e={k,x,y,dx,dy,nx:-dy,ny:dx,...o};L.ents.push(e);return e};
const WALLS=[[0,-1,0,1],[1,0,-1,0],[0,1,0,-1],[-1,0,1,0]];/* top right bottom left: where it is, which way it looks */
/* rooms stand so far apart that no screen ever shows two */const GAP=30;
const mix=(a,r)=>{a=a.slice();for(let i=a.length;i-->1;){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function grow(sp,seed){const r=rngOf(seed),L=blank(sp);(sp.odd==='doors'?rooms:sp.odd==='cell'?cell:smash)(L,sp,r);if(sp.odd!=='doors'){for(const k of L.open)L.dist.set(k,0);L.total=1}home(L);outline(L);return L}
/* every maze begins at 0,0: that is where a journey sets the ball down */
function home(L){const a=Math.round(L.start.x/T),b=Math.round(L.start.y/T),X=a*T,Y=b*T,at=k=>k-a*4096-b,mv=(o,x='x',y='y')=>{if(o[x]!==undefined){o[x]-=X;o[y]-=Y}};const O=new Set(),D=new Map();for(const k of L.open)O.add(at(k));for(const[k,v]of L.dist)D.set(at(k),v);L.open.clear();for(const k of O)L.open.add(k);L.dist=D;
  for(const e of L.ents){mv(e);mv(e,'ox','oy');mv(e,'cx','cy');if(e.P)for(const p of e.P){p[0]-=X;p[1]-=Y}}for(const q of[...L.doors,...L.gems,...L.cps,L.exit,...(L.core?[L.core]:[])])mv(q);for(const c of L.coins){mv(c);mv(c,'x0','y0')}for(const q of L.route)if(Object.getOwnPropertyDescriptor(q,'x').writable)mv(q);
  L.mid={x:-X,y:-Y};for(const q of L.rooms||[]){mv(q);mv(q.at);for(const d of q.D)mv(d);if(q.in)mv(q.in)}L.start={x:0,y:0}}

/* ---------- rooms ---------- */
function rooms(L,sp,r){const D=sp.D,K=3+(D>=8?1:0)+(D>=17?1:0),up=upright(),hw=up?4:6,hh=up?6:4,X=(hw+.5)*T,Y=(hh+.5)*T,C=mix(PAL.slice(0,4),r);/* now and then a bright one among the dark ones */if(r()<.6)C.splice(1+(r()*2|0),0,PAL[r()<.5?4:6]);
  let S=mix(['fake','loop','cups','shy','signs','back'],r);if(D<5)S=['fake','cups',r()<.5?'loop':'signs'];while(S[0]==='back'||S[0]==='loop')S.push(S.shift());
  L.rooms=[];const num=3+(D>=11?1:0);
  for(let k=0;k<K;k++){const cx=k*GAP*T,w=S[k%S.length],R={k,x:cx,y:0,X,Y,w,c:C[k%C.length],D:[],cut:r()<.55?1:0};dig(L,k*GAP,0,hw,hh,R.cut);
    const put=(i,u,o)=>{const q=WALLS[i],p={i,u,x:R.x+q[0]*X+(q[0]?0:u),y:R.y+q[1]*Y+(q[1]?0:u),nx:q[2],ny:q[3],o:1,oo:1,s:1,sym:'',...o};return p};R.put=put;
    R.in=put(2,0,{o:w==='back'?1:0,oo:w==='back'?1:0,entry:1});R.at={x:cx,y:(hh-2)*T};
    const spots=up?[[0,-135],[0,135],[3,-170],[1,-170],[3,110],[1,110]]:[[0,0],[0,-235],[0,235],[3,-30],[1,-30]];
    if(w==='fake'){const A=mix(spots,r).slice(0,num+(D>=6?1:0));A.forEach(a=>R.D.push(put(...a)));R.real=r()*A.length|0}
    else if(w==='loop'){const A=mix(spots,r).slice(0,num),q=mix(SYM,r);A.forEach((a,i)=>R.D.push(put(...a,{sym:q[i]})));R.real=r()*A.length|0;R.next=q[num]}
    else if(w==='cups'){const d=up?168:232;for(const i of[-1,0,1])R.D.push(put(0,i*d,{slot:i+1}));R.gap=d;R.real=r()*3|0;R.turns=3+Math.min(5,D/3|0)}
    else if(w==='shy'){R.A=up?[[0,0],[1,-150],[3,-150],[1,120],[3,120]]:[[0,0],[1,-40],[3,-40],[0,-240],[0,240]];R.D.push(put(...R.A[1+(r()*2|0)]));R.real=0}
    else if(w==='signs'){const q=mix(SYM.slice(0,5),r);(up?[[3,-90],[0,0],[1,-90]]:[[3,-30],[0,0],[1,-30]]).forEach((a,i)=>R.D.push(put(...a,{sym:q[i]})));riddle(R,r)}
    else{(up?[[3,-140],[0,0],[1,-140]]:[[3,-30],[0,0],[1,-30]]).forEach(a=>R.D.push(put(...a)));R.real=-1}
    /* a few thorns between the doors, further down */if(D>=6&&w!=='shy'){const q=mix([[1,Y-90],[3,Y-90],[0,-X+95],[0,X-95]],r);for(const[i,u]of q.slice(0,Math.min(4,1+(D>>2)))){const p=put(i,u);if([...R.D,R.in].some(d=>hyp(d.x-p.x,d.y-p.y)<130))continue;if(!rooted(L,{x:p.x,y:p.y,dx:-p.ny,dy:p.nx},0,p.nx,p.ny))continue;ent(L,'sp',p.x,p.y,Math.abs(p.ny),Math.abs(p.nx),{len:T*1.7,sx:p.nx,sy:p.ny,h:T*.5})}}
    for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;if(w==='signs'&&Math.sin(a)<.2)continue;coin(L,cx+Math.cos(a)*(up?176:232),(up?12:2)+Math.sin(a)*(up?104:74))}if(k<3)L.gems.push({x:cx+(k%2?-1:1)*(X-92),y:Y-96,got:0});
    if(k)L.cps.push({x:R.at.x,y:R.at.y,on:0});for(let a=-hw;a<=hw;a++)for(let b=-hh;b<=hh;b++)L.dist.set(key(k*GAP+a+2048,b+2048),k*10);
    L.rooms.push(R);const real=()=>R.real<0?R.in:R.D[R.real];L.route.push({get x(){const d=real();return d.x+d.nx*30},get y(){const d=real();return d.y+d.ny*30},warp:1})}
  /* and a last room with nothing in it but the way out */const ex=K*GAP;dig(L,ex,0,3,3,1);L.exit={x:ex*T,y:-36};L.rooms.push({k:K,x:ex*T,y:0,X:3.5*T,Y:3.5*T,w:'out',c:sp.c,D:[],at:{x:ex*T,y:120}});for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)L.dist.set(key(ex+a+2048,b+2048),K*10);L.total=K*10;for(let i=0;i<8;i++)coin(L,ex*T+(i-3.5)*36,82+Math.abs(i-3.5)*-9);
  L.start={x:L.rooms[0].at.x,y:L.rooms[0].at.y};L.route.push({x:L.exit.x,y:L.exit.y,exit:1,joint:1})}
/* three signs of which exactly one is true, and only one door for which that works out */
function riddle(R,r){const n=3,say=(k,i,j,w)=>k==='this'?w===i:k==='not'?w!==i:k==='go'?w===j:w!==j;for(let g=0;g<400;g++){const S=[0,1,2].map(i=>{const k=['this','not','go','avoid'][r()*4|0],j=(i+1+(r()*2|0))%3;return{k,j}});if(new Set(S.map(s=>s.k)).size<2)continue;const ok=[0,1,2].filter(w=>S.reduce((a,s,i)=>a+(say(s.k,i,s.j,w)?1:0),0)===1);if(ok.length!==1)continue;R.real=ok[0];R.D.forEach((d,i)=>d.sign=S[i]);return}R.real=0;R.D.forEach((d,i)=>d.sign={k:i?'not':'this',j:0})}
const words=(d,R)=>{const s=d.sign,y=R.D[s.j].sym;return s.k==='this'?[say('บานนี้แหละ')]:s.k==='not'?[say('ไม่ใช่บานนี้')]:s.k==='go'?[say('ไป'),{y}]:[say('อย่าไป'),{y}]};

/* ---------- the cell ---------- */
const WAVE={
 walls(L,w,X,Y,d){const S=(x,y,dx,dy,sx,sy,i)=>w('sp',x,y,dx,dy,{len:T*2,sx,sy,h:T*1.75,per:2.7-.5*d,ph:i%2*.5});let i=0;for(let u=-X+T*1.3;u<X-T;u+=T*2.35,i++){S(u,-Y,1,0,0,1,i);S(u,Y,1,0,0,-1,i+1)}for(let u=-Y+T*1.6;u<Y-T*1.2;u+=T*2.35,i++){S(-X,u,0,1,1,0,i);S(X,u,0,1,-1,0,i+1)}},
 sweep(L,w,X,Y,d){const wide=X>Y,n=3,p=3.3-.8*d;for(let i=0;i<n;i++){const u=(i-(n-1)/2)*(wide?X:Y)*.62;wide?w('saw',u,0,1,0,{r:T*.55,ax:0,ay:Y*.84,per:p,ph:i*.31}):w('saw',0,u,0,1,{r:T*.55,ax:X*.84,ay:0,per:p,ph:i*.31})}},
 grid(L,w,X,Y,d){const p=2.9-.6*d;for(const s of[-1,1]){w('beam',s*X*.36,0,1,0,{half:Y-4,per:p,ph:0});w('beam',0,s*Y*.36,0,1,{half:X-4,per:p,ph:.5})}},
 spin(L,w,X,Y,d){w('spin',0,0,1,0,{len:Math.min(X,Y)*.9,arms:d>.5?3:2,per:6-1.4*d})},
 bells(L,w,X,Y,d){for(const s of[-1,1])w('pend',s*X*.44,-Y,1,0,{l:Math.min(Y*1.42,300),r:T*.44,amp:X>Y?1:.62,per:2.7-.5*d,ph:s>0?.5:.12,sx:0,sy:1})},
 arc(L,w,X,Y,d){const P=[],n=5,wide=X>Y;for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*2*.84,q=i%2?1:-1;P.push(wide?[u*X,q*(Y-13),0,-q]:[q*(X-13),u*Y,-q,0])}w('arc',0,0,1,0,{P,per:(n-1)*(1.15-.25*d),ph:0})},
 echo(L,w,X,Y,d){w('echo',0,0,1,0,{lag:1.5-.35*d,hw:X,hh:Y,ux:1,uy:0,room:1,cx:0,cy:0})}};
const PAIR=[['grid','bells'],['walls','spin'],['sweep','arc'],['bells','echo'],['spin','echo'],['walls','arc']],CALM=1.7,LAST=s=>s.d>.6?8.5:7.5;
function cell(L,sp,r){const up=upright(),hw=up?4:7,hh=up?7:4,X=(hw+.5)*T,Y=(hh+.5)*T,d=sp.d;dig(L,0,0,hw,hh,0);L.arena={X,Y};const A=mix(Object.keys(WAVE).filter(k=>k!=='echo'),r),n=3;L.waves=[];for(let i=0;i<n;i++){const k=sp.D>=9||i===n-1&&sp.D>=5?PAIR[(r()*PAIR.length)|0]:[A[i]],E=[];for(const q of k)WAVE[q](L,(kind,x,y,dx,dy,o)=>{const e=ent(L,kind,x,y,dx,dy,o);e.wave=i;E.push(e)},X,Y,d);L.waves.push({k,E,a:i*(CALM+LAST(sp))+CALM,b:(i+1)*(CALM+LAST(sp))})}
  /* the guard: an eye that never goes away. Every wave has a corner where nothing comes; nobody stays there for long */{const G=sp.D>=6?[[-X,-Y*.2,1,0],[X,Y*.25,-1,0]]:[up?[X,0,-1,0]:[0,-Y,0,1]];L.guard=G.map(([x,y,sx,sy],i)=>ent(L,'aimer',x,y,Math.abs(sy),Math.abs(sx),{sx,sy,ox:x+sx*20,oy:y+sy*20,track:1.55-.5*d+i*.5,warn:.55,fire:.3,wave:-1,range:1300}))}
  L.time=L.waves[n-1].b;/* not in the middle: that is where things turn, and where the way out will open */L.start={x:0,y:(up?4:2)*T};L.cps=[];for(const[a,b]of[[-1,-1],[1,-1],[up?-1:1,1]])L.gems.push({x:a*X*.68,y:b*Y*.56,got:0});L.route.push({x:0,y:0,dodge:1},{x:0,y:0,exit:1,joint:1})}

/* ---------- the hall ---------- */
function smash(L,sp,r){const up=upright(),hw=up?5:8,hh=up?8:5,X=(hw+.5)*T,Y=(hh+.5)*T;dig(L,0,0,hw,hh,0);L.arena={X,Y};L.harmless=1;/* drawn up lying down; on a screen that stands, it is turned on its side */
  const P=(x,y)=>up?[y*X,x*Y]:[x*X,y*Y],V=(x,y)=>up?[y,x]:[x,y],put=(k,x,y,dx,dy,o={})=>{const[a,b]=P(x,y),[c,e]=V(dx,dy);return ent(L,k,a,b,c,e,o)};
  const wall=(i,u,o={})=>{const q=WALLS[i],long=q[0]?Y:X;return{x:q[0]*X+(q[0]?0:u*long),y:q[1]*Y+(q[1]?0:u*long),sx:q[2],sy:q[3],dx:Math.abs(q[3]),dy:Math.abs(q[2])}};
  const sp_=(i,u,l)=>{const w=wall(i,u);ent(L,'sp',w.x,w.y,w.dx,w.dy,{len:T*l,sx:w.sx,sy:w.sy,h:T*.8,hold:1})};for(const[i,u,l]of up?[[1,-.72,2.6],[1,-.2,2.6],[1,.42,2.6],[3,-.72,2.6],[3,.05,2.6],[3,.5,2.6],[0,0,2]]:[[0,-.72,2.6],[0,-.12,2.6],[0,.42,2.6],[2,-.74,2.6],[2,.52,2.6],[1,-.1,2],[3,0,2]])sp_(i,u,l);
  put('saw',-.56,-.1,1,0,{r:T*.62,ax:0,ay:0,per:3,ph:0});put('saw',.6,-.2,1,0,{r:T*.5,ax:0,ay:0,per:3,ph:0});put('saw',.3,.62,1,0,{r:T*.46,ax:0,ay:0,per:3,ph:0});
  for(const[x,y]of mix([[.78,.5],[.86,.3],[.7,.28],[.6,.5],[.92,.58],[.5,.3]],r).slice(0,5))put('mine',x,y,1,0,{r:T*.34,bob:T*.06,ph:r()});for(const[x,y]of[[-.86,-.56],[-.74,-.42],[-.9,-.3]])put('mine',x,y,1,0,{r:T*.34,bob:T*.06,ph:r()});
  {const w=wall(up?1:0,-.42);ent(L,'press',w.x,w.y,w.dx,w.dy,{w:T*1.5,full:T*3,side:0,per:2.6,ph:.2});const p=L.ents.at(-1);/* its side: the one whose way out is into the room */p.side=-(w.sx*p.nx+w.sy*p.ny)}{const w=wall(up?3:2,.22);ent(L,'press',w.x,w.y,w.dx,w.dy,{w:T*1.5,full:T*2.6,side:0,per:2.6,ph:.6});const p=L.ents.at(-1);p.side=-(w.sx*p.nx+w.sy*p.ny)}
  for(const[x,y,h]of[[-.28,-.5,.46],[.5,-.68,.3]]){const[a,b]=P(x,y),l=(up?X:Y)*h;ent(L,'beam',a,b,...(up?[0,1]:[1,0]),{half:l,per:2,ph:0,hold:1})}
  put('spin',.18,-.32,1,0,{len:T*1.9,arms:3,per:5});put('hole',-.62,.52,1,0,{r:T*.36,R:T*2.4,pull:0});
  {const w=wall(0,up?-.45:.66),l=up?150:170;ent(L,'pend',w.x,w.y,1,0,{l,r:T*.42,amp:.7,per:2.3,ph:0,sx:0,sy:1})}
  for(const[i,u]of up?[[1,.1],[3,-.35]]:[[1,.62],[3,-.55]]){const w=wall(i,u);ent(L,'aimer',w.x,w.y,w.dx,w.dy,{sx:w.sx,sy:w.sy,ox:w.x+w.sx*20,oy:w.y+w.sy*20,track:1,warn:.5,fire:.3})}
  {const Q=[];for(let i=0;i<4;i++){const w=wall(up?3:2,-.55+i*.17);Q.push([w.x+w.sx*13,w.y+w.sy*13,w.sx,w.sy])}const m=Q[1];ent(L,'arc',m[0],m[1],1,0,{P:Q,per:2.4,ph:0})}
  const slab=(x,y,v,o)=>{const[a,b]=P(x,y),s=v!==up;L.doors.push({x:a,y:b,hw:s?T*.22:T*1.1,hh:s?T*1.1:T*.22,dir:1,open:0,want:0,t:0,shake:0,t0:0,timed:0,...o})};slab(-.36,.36,true,{});slab(.02,-.72,true,{});slab(.8,-.52,false,{});slab(-.1,.3,false,{glass:1,hw:up?5:T*1.1,hh:up?T*1.1:5});slab(.44,.02,true,{glass:1,hw:up?T*1.1:5,hh:up?5:T*1.1});
  for(const[x,y]of[[-.15,.05],[.3,.22],[.72,0]]){const[a,b]=P(x,y);ent(L,'mimic',a,b,1,0,{i:0})}for(let i=0;i<26;i++){const[a,b]=P(-.9+1.8*r(),-.8+1.6*r());if(!L.ents.some(e=>hyp(e.x-a,e.y-b)<54)&&!L.doors.some(d=>Math.abs(d.x-a)<d.hw+24&&Math.abs(d.y-b)<d.hh+24))coin(L,a,b)}
  const s=P(up?.84:-.02,up?0:.8);L.start={x:0,y:(up?7:4)*T};L.core={x:0,y:L.start.y-(up?130:120)};/* nothing in the way of the first step */L.ents=L.ents.filter(e=>hyp(e.x-L.start.x,e.y-L.start.y)>95&&hyp(e.x-L.core.x,e.y-L.core.y)>(e.k==='sp'?60:88));L.doors=L.doors.filter(d=>hyp(d.x-L.core.x,d.y-L.core.y)>100);L.coreT=13;for(const[a,b]of[[-.9,-.8],[.9,-.84],[-.9,.82]]){const[x,y]=P(a,b);L.gems.push({x:cl(x,-X+46,X-46),y:cl(y,-Y+46,Y-46),got:0})}
  L.exit={x:0,y:0};L.route.push({x:0,y:0,exit:1,joint:1})}

/* ---------- two roads ---------- */
function way(sp,r){if(sp.odd!=='fork')return null;const S=[],n=sp.D<9?2:3;let x=0,side=r()<.5?1:-1;const seg=(X,Y,dx,dy,L,h,road,d,o)=>S.push({i:S.length,x:X,y:Y,dx,dy,L,h,ph:2,end:2,road,d,...o}),d=sp.d;seg(0,0,1,0,9,2,'',d*.4);x=9;
  for(let k=0;k<n;k++){const R=18+(r()*4|0),H=9;seg(x,0,0,side,H,2,'safe',d*.35);seg(x,side*H,1,0,R,2,'safe',d*.45);seg(x+R,side*H,0,-side,H,2,'safe',d*.35);seg(x,0,1,0,R,2,'risk',Math.min(1,d+.34),{cp:1});x+=R;seg(x,0,1,0,9,2,'',d*.6);x+=9;side=-side}sp.n=S.length;return S}
function roads(L){L.marks=[];for(const s of L.segs){if(s.road==='risk'){for(const c of L.coins){const u=(c.x/T-s.x)*s.dx+(c.y/T-s.y)*s.dy,v=(c.x/T-s.x)*-s.dy+(c.y/T-s.y)*s.dx;if(u>s.ph&&u<s.L-1&&Math.abs(v)<s.h+.5)c.v=3}L.marks.push({x:(s.x+3.8)*T,y:s.y*T,w:'risk'})}else if(s.road==='safe'&&s.dy&&L.segs[s.i+1]&&L.segs[s.i+1].road==='safe'&&L.segs[s.i+1].dx)L.marks.push({x:s.x*T,y:(s.y+s.dy*3.2)*T,w:'safe'})}}

/* ================= playing ================= */
let env=null;
function begin(L,o){L.O=null;if(!L.odd||L.odd==='fork')return;const O=L.O={t:0,k:0,wrong:0,auto:!!o.auto,go:null,wave:-1,done:0,seen:0,flick:0,n:0};
  if(L.odd==='doors'){for(const R of L.rooms){R.wrong=0;R.t=0;if(!R.put)continue;R.D.forEach((d,i)=>{if(d.u0===undefined){d.u0=d.u;d.sym0=d.sym;d.i0=d.i}Object.assign(d,R.put(d.i0,d.u0),{u0:d.u0,i0:d.i0,sym:d.sym0,sym0:d.sym0,sign:d.sign});if(R.w==='cups')d.slot=i;d.off=0});R.in.o=R.in.oo=R.w==='back'?1:0;R.once=0;R.ph='pick'}enter(L,0)}
  else{L.exit.shut=O.auto&&L.odd==='smash'?0:1;L.exit.s=L.exit.shut?0:undefined;if(!L.exit.shut)delete L.exit.s;for(const e of L.ents){e.soon=0;if(e.wave!==undefined)e.off=1}O.total=L.odd==='smash'?L.ents.length+L.doors.length:0}}
const room=L=>L.rooms[L.O.k];
function enter(L,k,again){const O=L.O,R=L.rooms[k];O.k=k;R.t=0;if(R.w==='cups'&&!O.auto){R.ph='show';R.pt=0;R.left=Math.max(2,R.turns-R.wrong);R.D.forEach((d,i)=>{d.o=i===R.real?1:0})}
  if(R.w==='loop'&&again&&!R.once){/* the same room. Nearly */R.once=1;R.D[R.real].sym=R.next}if(R.w==='shy')R.D[0].run=0}
/* true: the ball is not its own master just now */
function step(L,dt,b,o){const O=L.O;if(!O)return false;O.t+=dt;if(L.odd==='doors')return doors(L,dt,b,o);if(L.odd==='cell')wait(L,dt,b,o);else hall(L,dt,b,o);
  if(!L.exit.shut&&L.exit.s!==undefined){L.exit.s=Math.min(1,L.exit.s+dt*1.6);if(L.exit.s>=1)delete L.exit.s}return false}

function doors(L,dt,b,o){const O=L.O;let R=room(L);
  if(O.go){const g=O.go,t0=g.t;g.t+=dt;b.vx=b.vy=0;b.still=1;if(t0<.2){const k=1-Math.exp(-dt*16);b.x+=(g.d.x-b.x)*k;b.y+=(g.d.y-b.y)*k;b.r=Math.max(2,BR*(1-g.t/.2))}if(t0<.26&&g.t>=.26||O.auto){b.r=BR;if(g.ok)enter(L,O.k+1);else enter(L,O.k,true);R=room(L);b.x=R.at.x;b.y=R.at.y;b.tr=[];b.nope=0;o.arrived(R,g.ok);O.gone=0}if(g.t>=.5||O.auto)O.go=null;return true}
  R.t+=dt;if(R.w==='out')return false;const A=[...R.D,R.in];for(const d of A){d.oo+=(d.o-d.oo)*(1-Math.exp(-dt*12));if(d.hop){d.hop.t+=dt/.3;const h=d.hop;if(h.t<.5)d.s=1-ease(h.t*2);else{if(!h.did){h.did=1;const q=R.put(...h.to);d.x=q.x;d.y=q.y;d.nx=q.nx;d.ny=q.ny;d.at=h.at;o.snd('pop',d)}d.s=back(Math.min(1,h.t*2-1))}if(h.t>=1){d.hop=null;d.s=1}}}
  if(R.w==='cups'&&!O.auto)cups(R,dt,o);
  if(R.w==='shy'&&!O.auto){const d=R.D[0],a=o.aim();if(d.at===undefined)d.at=R.A.findIndex(q=>q[0]===d.i0&&q[1]===d.u0);if(a&&a.p>.06&&!d.hop){const X=d.x+d.nx*20-b.x,Y=d.y+d.ny*20-b.y,l=hyp(X,Y)||1,c=(X*a.dx+Y*a.dy)/l/(hyp(a.dx,a.dy)||1);if(c>Math.cos(.36)){/* as far from that look as it can get */let bi=-1,bc=2;R.A.forEach((q,i)=>{if(i===d.at)return;const p=R.put(...q),x=p.x-b.x,y=p.y-b.y,m=hyp(x,y)||1,z=(x*a.dx+y*a.dy)/m/(hyp(a.dx,a.dy)||1)+(m<150?1:0);if(z<bc){bc=z;bi=i}});d.hop={t:0,to:R.A[bi],at:bi};O.flick++;o.snd('flee',d)}}}
  /* the ball knows. Every few seconds it looks over there, and leans */
  if(!O.auto&&(R.w==='fake'||R.w==='back')){const d=R.real<0?R.in:R.D[R.real],per=R.wrong?2.5:3.3,u=R.t%per,on=u>per*.42&&u<per*.42+(R.wrong?1.25:.85);if(on&&!O.gl)o.lean(d.x+d.nx*20,d.y+d.ny*20);O.gl=on?d:null;if(on)o.draw(d,dt)}else O.gl=null;
  if(!O.armed){O.armed=hyp(b.x-R.at.x,b.y-R.at.y)>24?1:0}
  for(const d of A){if(d.oo<.6||d.s<.8||R.ph==='show'||R.ph==='mix'||d.entry&&R.w!=='back')continue;const X=d.x+d.nx*17-b.x,Y=d.y+d.ny*17-b.y,l=hyp(X,Y);if(l<39){pass(L,R,d,b,o);return true}if(l<96&&!o.aim()){const f=1500*(1-l/96)*dt/(l||1);b.vx+=X*f;b.vy+=Y*f;b.still=0}}
  return false}
function pass(L,R,d,b,o){const O=L.O,i=R.D.indexOf(d),first=R.w==='loop'&&!R.once&&!O.auto,ok=O.auto?true:!first&&(R.real<0?d===R.in:i===R.real);if(!ok&&!first){R.wrong++;O.wrong++}O.go={t:0,d,ok};O.armed=0;if(ok)O.n++;o.pass(ok,first,R,d);if(O.auto)o.warp()}
/* three doors trade places: two at a time, one passes in front of the other */
function cups(R,dt,o){R.pt+=dt;if(R.ph==='show'){if(R.pt>1.35){R.D.forEach(d=>d.o=0);if(R.pt>1.85){R.ph='mix';R.pt=0;R.sw=null}}}else if(R.ph==='mix'){const T0=Math.max(.3,.52-.025*R.turns);if(!R.sw){if(R.left--<=0){R.ph='open';R.pt=0;return}const a=Math.random()*3|0,b=(a+1+(Math.random()*2|0))%3;R.sw=[R.D.find(d=>d.slot===a),R.D.find(d=>d.slot===b),a,b];R.pt=0;o.snd('swap',R.D[0])}const[p,q,a,b]=R.sw,u=ease(Math.min(1,R.pt/T0)),x=s=>R.x+(s-1)*R.gap;p.x=x(a)+(x(b)-x(a))*u;q.x=x(b)+(x(a)-x(b))*u;p.dip=Math.sin(u*Math.PI)*46;q.dip=0;p.front=1;q.front=0;if(R.pt>=T0){p.slot=b;q.slot=a;p.dip=0;R.sw=null}}else if(R.ph==='open'&&R.pt>.25){R.D.forEach(d=>d.o=1);R.ph='pick';o.snd('open',R.D[1])}}

function wait(L,dt,b,o){const O=L.O;if(O.done)return;if(!o.moved()){O.t=0;return}const G0=L.waves[0].a-.4;for(const e of L.guard){e.off=O.t<G0?1:0;e.soon=O.t<G0?cl(O.t/G0,.01,1):0}let w=-1;for(let i=0;i<L.waves.length;i++){const q=L.waves[i];if(O.t>=q.b)continue;const on=O.t>=q.a,soon=!on&&O.t>q.a-1.25;for(const e of q.E){if(on&&e.off){e.off=0;e.soon=0}else if(!on){e.off=1;e.soon=soon?cl((O.t-q.a+1.25)/1.25,.01,1):0}}if(on||soon)w=i;if(on&&O.wave!==i){O.wave=i;o.snd('wave')}}
  for(let i=0;i<=O.wave;i++){const q=L.waves[i];if(O.t>=q.b&&!q.broke){q.broke=1;L.safe=null;const last=i===L.waves.length-1;for(const e of q.E){if(!e.off)o.smash(e);e.off=1;e.soon=0}if(last){for(const e of L.guard){o.smash(e);e.off=1}O.done=1;L.exit.shut=0;L.exit.s=0;o.open(15)}}}
  const s=Math.ceil(L.time-O.t);if(s!==O.sec){O.sec=s;if(s<=3&&s>0)o.snd('tick')}}
function hall(L,dt,b,o){const O=L.O;if(O.auto||O.done)return;O.n=L.ents.filter(e=>e.off&&e.smashed).length+L.doors.filter(d=>d.smash||d.want).length;const g=o.god();if(g)O.had=1;const all=O.n>=O.total;if(O.had&&(!g||all)){O.done=1;O.all=all;for(const e of L.ents)if(!e.off){o.smash(e);e.off=1}for(const d of L.doors)if(!d.want){d.want=1;d.open=1}L.exit.shut=0;L.exit.s=0;o.open(all?25:10,all)}}
/* the ball comes back: this wave begins again, the ones before stay broken */
function again(L){const O=L.O;if(!O)return;if(L.odd==='cell'&&!O.done){let i=0;while(i<L.waves.length-1&&O.t>=L.waves[i].b)i++;O.t=Math.max(0,L.waves[i].a-CALM+.2);O.wave=i-1;for(const e of L.waves[i].E){e.off=1;e.soon=0}}if(L.odd==='doors'){O.go=null;const R=room(L);R.t=0;O.armed=0}}
function reset(L){if(L.waves)for(const w of L.waves)w.broke=0;for(const e of L.ents)e.smashed=0}

/* the pilot in the cell: it stays where it is as long as that is well, and otherwise goes where it will be */
function dodge(L,b,P,t,fire){/* it also sees what is about to come */const S=[];for(const q of L.waves)if(L.O.t<q.a&&L.O.t>q.a-.7)for(const e of q.E)if(e.off){e.off=0;S.push(e)}try{return dodge_(L,b,P,t,fire)}finally{for(const e of S)e.off=1}}
function dodge_(L,b,P,t,fire){if(P.ok(b.x,b.y,b.x,b.y,t,.5)&&hyp(b.x-L.mid.x,b.y-L.mid.y)<Math.min(L.arena.X,L.arena.Y)*.8)return;for(const s of[.6,.3,.08]){let best=null,bs=1e9;for(let i=0;i<30;i++){const a=i*2.4+t,d=50+(i*37%5)*62,x=b.x+Math.cos(a)*d,y=b.y+Math.sin(a)*d;if(Math.abs(x-L.mid.x)>L.arena.X-34||Math.abs(y-L.mid.y)>L.arena.Y-34||!P.lane(b.x,b.y,x,y)||!P.ok(b.x,b.y,x,y,t,s))continue;const c=hyp(x-L.mid.x,y-L.mid.y)*.6+d*.4;if(c<bs){bs=c;best=[x,y]}}if(best)return fire(best)}}
const share=L=>{const O=L.O;return!O?0:L.odd==='doors'?O.k/(L.rooms.length-1):L.odd==='cell'?cl(O.t/L.time,0,1):O.total?O.n/O.total:0};

/* ================= how it looks ================= */
function cam(L,b,W,H,s){const O=L.O;if(!O||!O&&L.odd==='fork')return null;let X,Y,w,h;if(L.odd==='doors'){const R=room(L);X=R.x;Y=R.y;w=R.X*2+56;h=R.Y*2+50}else{X=L.mid.x;Y=L.mid.y;w=L.arena.X*2+56;h=L.arena.Y*2+50}const top=Math.min(86,H*.13),k=Math.min(W/w,(H-top-10)/h,s*1.15);/* the whole room, below the bar at the top. What is left over goes with the ball */const spare=(a,b)=>Math.max(0,a-b);return[X+(b.x-X)*.05,Y-(top*.5)/k+(b.y-Y)*.05+H*.02/k,k/s,O.cut>0?600:5]}
const sym=(x,k,r)=>{x.beginPath();if(k==='circle')x.arc(0,0,r*.9,0,TAU);else if(k==='tri')for(let i=0;i<3;i++)x.lineTo(Math.cos(i*TAU/3-TAU/4)*r*1.15,Math.sin(i*TAU/3-TAU/4)*r*1.15+r*.15);else if(k==='square')x.roundRect(-r*.82,-r*.82,r*1.64,r*1.64,r*.2);else if(k==='star')for(let i=0;i<10;i++){const q=i%2?r*.5:r*1.15,a=i*TAU/10-TAU/4;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}else if(k==='moon'){x.arc(0,0,r,.9,TAU-.9);x.quadraticCurveTo(-r*.35,0,Math.cos(.9)*r,Math.sin(.9)*r)}else if(k==='drop'){x.moveTo(0,-r*1.2);x.bezierCurveTo(r*1.3,r*.1,r*.8,r,0,r);x.bezierCurveTo(-r*.8,r,-r*1.3,r*.1,0,-r*1.2)}else for(let i=0;i<4;i++){const a=i*TAU/4,c=Math.cos(a),s=Math.sin(a),p=(u,v)=>x.lineTo((u*c-v*s)*r,(u*s+v*c)*r);p(1,-.34);p(1,.34);p(.34,.34)}x.closePath()};
const arch=(x,g)=>{const w=45+g;x.beginPath();x.moveTo(-w,-4);x.lineTo(-w,26);x.ellipse(0,26,w,44+g,0,Math.PI,0,true);x.lineTo(w,-4);x.closePath()};
function portal(x,d,now,C,i,o){if(d.s<.02)return;const A=Math.atan2(d.ny,d.nx)-Math.PI/2,beat=o.beat;x.save();x.translate(d.x+d.nx*(d.dip||0),d.y+d.ny*(d.dip||0));x.rotate(A);x.scale(d.s,d.s);if(d.dip){x.scale(1+d.dip*.002,1+d.dip*.002)}
  /* light on the floor in front of it */if(d.oo>.05){x.fillStyle=env.css('ac',.13*d.oo);x.beginPath();x.ellipse(0,40,86+5*beat,70+5*beat,0,0,TAU);x.fill()}
  x.fillStyle='rgba(6,3,20,.28)';x.translate(0,7);arch(x,10);x.fill();x.translate(0,-7);x.fillStyle=C.ac;arch(x,10);x.fill();x.fillStyle=C.deep;arch(x,0);x.fill();x.save();arch(x,0);x.clip();
  if(d.oo>.02){const sp=now*.55;for(let j=5;j>=0;j--){const k=j-(sp%1),r=6*1.62**k;if(r>130)continue;const n=5;x.fillStyle=(j+Math.floor(sp))%2?C.ac:C.deep;x.globalAlpha=(j+Math.floor(sp))%2?.5+.12*beat:1;x.beginPath();for(let q=0;q<n;q++){const a=q/n*TAU+now*.5+k*.32;x.lineTo(Math.cos(a)*r,30+Math.sin(a)*r)}x.closePath();x.fill()}x.globalAlpha=1}
  /* two leaves that slide shut */if(d.oo<.98)for(const s of[-1,1]){const w=47*(1-d.oo);x.fillStyle=C.hub;x.fillRect(s<0?-47:47-w,-10,w,92);x.fillStyle=C.deep;x.fillRect(s<0?-47+w-3:47-w,-10,3,92);if(w>20){x.fillRect(s<0?-47+w-15:47-w+9,26,6,12)}}x.restore();
  if(d.sym&&d.oo>.3){x.save();x.translate(0,31);x.rotate(-A);x.scale(d.oo,d.oo);x.fillStyle=C.deep;sym(x,d.sym,23);x.fill();x.fillStyle=C.ink;sym(x,d.sym,17);x.fill();x.restore()}x.restore()}
const font=(x,n,w=700)=>x.font=`${w} ${n}px Fredoka,Mitr,sans-serif`;
function plate(x,d,R,C){const A=words(d,R);font(x,24,600);let w=0;const P=A.map(a=>{const l=typeof a==='string'?x.measureText(a).width:30;const q=w;w+=l+8;return[a,q,l]});w-=8;const bw=w+34,side=d.nx!==0,X=d.x+d.nx*(side?96+bw/2:0),Y=d.y+d.ny*(side?0:116)+(side?0:0)+(side?-2:0);x.save();x.translate(X,Y);x.fillStyle=C.ink;x.beginPath();x.roundRect(-bw/2,-22,bw,44,14);x.fill();x.beginPath();if(side){const s=-Math.sign(d.nx);x.moveTo(s*(bw/2-2),-9);x.lineTo(s*(bw/2+12),0);x.lineTo(s*(bw/2-2),9)}else{x.moveTo(-9,-21);x.lineTo(0,-34);x.lineTo(9,-21)}x.fill();x.fillStyle=C.bg;x.textAlign='left';x.textBaseline='middle';for(const[a,q,l]of P){if(typeof a==='string')x.fillText(a,-w/2+q,2);else{x.save();x.translate(-w/2+q+14,0);sym(x,a.y,12);x.fill();x.restore()}}x.restore()}
const LINE={fake:['ลูกบอลรู้ว่าบานไหน','The ball knows which one'],loop:['จำห้องนี้ไว้ให้ดี','Remember this room'],loop2:['ห้องเดิม แต่มีอะไรเปลี่ยนไป','The same room, but something changed'],cups:['จ้องบานที่เปิดไว้','Watch the open one'],cups2:['บานไหนล่ะ','So, which one?'],shy:['มันหนีทุกคนที่เล็งใส่','It runs when you aim at it'],shy2:['ยิงใส่ผนัง ให้เด้งเข้าไปเอง','Bounce in off a wall'],signs:['มีป้ายเดียวที่พูดจริง','Only one sign tells the truth'],back:['ข้างหน้าผิดหมดทุกบาน','None of these ahead is right']};
const line=(R)=>{const k=R.w==='loop'&&R.once?'loop2':R.w==='cups'&&(R.ph==='pick'||R.ph==='open')?'cups2':R.w==='shy'&&R.t>14?'shy2':R.w,q=LINE[k];return q?LANG==='en'?q[1]:q[0]:''};
let rg=null;
/* on the floor, under everything that moves */
function under(x,L,now,C,o){if(L.odd==='fork'){for(const m of L.marks||[])if(Sight.hit(m.x,m.y,170)){const risk=m.w==='risk';x.save();x.translate(m.x,m.y);x.textAlign='center';x.textBaseline='middle';font(x,32);x.fillStyle=risk?C.hz:C.ink;x.globalAlpha=risk?.9:.6;x.fillText(say(risk?'ทางลัด':'ทางอ้อม'),0,-16);font(x,19,600);x.globalAlpha=.6;x.fillStyle=C.ink;x.fillText(say(risk?'โหด แต่เหรียญ x3':'ยาว แต่ปลอดภัย'),0,16);x.restore()}return}
  const O=L.O;if(!O)return;if(O.cut>0)O.cut-=o.real;
  if(L.odd==='doors'){const R=room(L);if(R.w==='out')return;const s=line(R),u=cl(R.t/.4,0,1);/* what is written on the floor: as wide as the room allows */font(x,34);const w=x.measureText(s).width,k=Math.min(1,(R.X*2-90)/w);x.save();x.translate(R.x,R.y+(R.w==='signs'&&!upright()?62:upright()?10:-2));x.scale(k,k);x.textAlign='center';x.textBaseline='middle';x.fillStyle=env.css('ink',.5*u);x.fillText(s,0,0);if(R.wrong){font(x,20,600);x.fillStyle=env.css('ink',.34*u);x.fillText(LANG==='en'?`Been here ${R.wrong+1} times`:`เข้าห้องนี้ครั้งที่ ${R.wrong+1}`,0,36)}x.restore();
    const A=[R.in,...R.D].sort((a,b)=>(a.front||0)-(b.front||0));A.forEach((d,i)=>portal(x,d,now,C,i,o));if(R.w==='signs')for(const d of R.D)plate(x,d,R,C);
    /* three times wrong: Blue leans out and points */if(R.wrong>=3&&typeof Rig!=='undefined'&&(R.w!=='cups'||R.ph==='pick')){const d=R.real<0?R.in:R.D[R.real],q=cl((R.t-.5)/.4,0,1);if(q>0){rg=rg||Rig.make();const tx=-d.ny,ty=d.nx,sd=d.nx?1:d.x>R.x+20?-1:1,X=d.x+d.nx*(d.nx?44:30)+Math.abs(tx)*sd*88,Y=d.y+d.ny*(d.ny?40:0)+Math.abs(ty)*92+18;x.save();rg.draw(x,X,Y+(1-back(q))*20,20*back(q),Rig.play('wave',now),{slot:'odd'});x.restore()}}return}
  /* the clock on the floor, or how much is still whole */const{X,Y}=L.arena,cellm=L.odd==='cell';if(O.done&&O.fade===undefined)O.fade=1;if(O.done)O.fade=Math.max(0,O.fade-o.real*2);const al=O.done?O.fade:1;if(al>0){const r=Math.min(X,Y)*.52;x.save();x.translate(L.mid.x,L.mid.y);x.textAlign='center';x.textBaseline='middle';x.lineCap='round';x.strokeStyle=env.css('ink',.1*al);x.lineWidth=14;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();const u=share(L);if(u>0){x.strokeStyle=env.css(cellm&&L.time-O.t<3?'ac':'ac',.5*al);x.beginPath();x.arc(0,0,r,-TAU/4,-TAU/4+TAU*(cellm?1-u:u));x.stroke()}font(x,Math.round(r*.82));x.fillStyle=env.css('ink',.2*al);const n=cellm?Math.max(0,Math.ceil(L.time-O.t)):O.total-O.n,q=1+.06*o.beat;x.scale(q,q);x.fillText(n,0,r*.05);font(x,Math.round(r*.16),600);x.fillStyle=env.css('ink',.34*al);x.fillText(say(cellm?o.moved?'อยู่ให้รอด':'ขยับเมื่อไร เวลาเริ่มเดิน':O.had?'ชิ้นที่ยังไม่พัง':'เก็บแกนก่อน'),0,r*.52);
    if(cellm)for(let i=0;i<L.waves.length;i++){x.fillStyle=env.css(O.t>=L.waves[i].b?'ac':'ink',(O.t>=L.waves[i].b?.8:O.wave===i?.6:.2)*al);x.beginPath();x.arc((i-(L.waves.length-1)/2)*r*.2,-r*.5,r*.05,0,TAU);x.fill()}x.restore()}}
/* over the whole picture: a polygon of the next room's colour closes over the door and opens round the ball */
function over(x,W,H,L,toS,css){const O=L.O;if(!O||!O.go&&!O.open_)return;let u,p,c;const far=hyp(W,H);if(O.go){u=O.go.t/.26;if(O.go.t<.26){p=toS(O.go.d.x,O.go.d.y);O.p=p;x.fillStyle=css;x.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU+O.go.t*2,r=far*1.1*cl(u,0,1)**2;x.lineTo(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r)}x.closePath();x.fill();return}O.open_=.0001}
  O.open_+=O.real||.016;const v=O.open_/.34;if(v>=1){O.open_=0;return}const R=room(L);p=toS(R.at.x,R.at.y);x.fillStyle=css;x.beginPath();x.rect(0,0,W,H);for(let i=8;i--;){const a=i/8*TAU+v*1.5,r=far*1.1*(1-(1-v)**2),X=p[0]+Math.cos(a)*r,Y=p[1]+Math.sin(a)*r;i===7?x.moveTo(X,Y):x.lineTo(X,Y)}x.closePath();x.fill('evenodd')}
const glance=L=>L.O&&L.O.gl&&!L.O.go?[L.O.gl.x,L.O.gl.y]:null;
return{KINDS,PAL,spec,make,grow,way,roads,begin,step,again,reset,dodge,share,cam,under,over,glance,room,setup(e){env=e},sym,portal}})();
