/* The processes EyE leaves running in a maze. They wait at their posts, wake when you come near, and attack:
     BLINK   sleeps, opens, aims, dashes in a straight line, and has to rest
     STATIC  never walks; it skips from place to place, and shows where it will land a moment before
     SPIT    sits on the rock and fires slow blocks
     LEAK    a memory leak: it opens copies of itself until the corridor is full, runs out of memory, and collapses. Pass while it is small
     LAG     a bad connection: a black copy of you that replays the way you came, late. Keep moving and it only follows; wait too long and it catches up
   With the power Blue gives, a ball that is fast enough does not get hurt by them: it deletes them, the way a system would. */
const Imps=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,FAST=500,P=3,N=30,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const NAME={blink:'BLINK.EXE',static:'STATIC.EXE',spit:'SPIT.EXE',leak:'LEAK.EXE',lag:'LAG.EXE'};
let L=null,env=null,list=[],shots=[],dels=[],bytes=[],on=false,tick=0,acc=0,chain=0,chainT=0,stop=0,sweep=null,now=0,view=[0,0,0,0],aura=0,killed=0,grace=0,H=.4;const lerp=(a,b)=>a+(b-a)*H; // H: how hard, 0 to 1

/* ---- posts: the same ones every time for one maze, never inside a trap's reach or near a safe place ---- */
function plan(m,n,kinds,o0=0){
  const out=[],S=m.segs,line=[];let d=0;const quiet=(x,y,R)=>[{x:0,y:0},...m.cps].every(c=>{const q=Math.hypot(c.x-x,c.y-y);return q>R||!env.clear(c.x,c.y,x,y)});/* nobody watches a place where you come back to life */for(const g of S)for(let u=0;u<g.L;u+=.5)line.push([(g.x+g.dx*u)*T,(g.y+g.dy*u)*T,d+=T/2]);
  const total=d,ok=(x,y,r)=>openAt(m,x,y)&&Math.hypot(x,y)>560&&Math.hypot(x-m.exit.x,y-m.exit.y)>230&&!m.cps.some(c=>Math.hypot(c.x-x,c.y-y)<170)&&!m.doors.some(q=>Math.abs(q.x-x)<q.hw+90&&Math.abs(q.y-y)<q.hh+90)&&!m.ents.some(e=>(e.k==='gate'||e.k==='sw')&&Math.hypot(e.x-x,e.y-y)<120||reaches(e,x,y,r))&&!out.some(o=>Math.hypot(o.x-x,o.y-y)<340),K=kinds||['blink','spit','static'];
  for(let i=0;i<n;i++){const want=total*(.1+.84*(i+.5)/n),near=line.slice().sort((a,b)=>Math.abs(a[2]-want)-Math.abs(b[2]-want)).slice(0,44);let k=K[(i+o0)%K.length],done=0;
    for(let t=0;t<K.length&&!done;t++,k=K[(K.indexOf(k)+1)%K.length])for(const p of near){if(k==='spit'){const s=Blue.best(m,p[0],p[1],260,false,110);if(s&&ok(s.x+s.nx*30,s.y+s.ny*30,34)&&quiet(s.x+s.nx*30,s.y+s.ny*30,560)){out.push({k,x:s.x+s.nx*24,y:s.y+s.ny*24,nx:s.nx,ny:s.ny});done=1;break}}else if(ok(p[0],p[1],k==='leak'?52:34)&&quiet(p[0],p[1],k==='static'||k==='lag'?440:380)){out.push({k,x:p[0],y:p[1]});done=1;break}}}
  return out}
const make=(p,i)=>({...p,i,hx:p.x,hy:p.y,s:'idle',t:rnd(0,1),open:0,lx:0,ly:0,r:p.k==='static'?21:p.k==='lag'?16:20,c:null,key:'',seen:0});
function begin(m,o){L=m;env=o.env;list=[];shots=[];dels=[];bytes=[];chain=chainT=stop=0;sweep=null;killed=0;on=o.live&&o.n>0;if(!on)return;H=cl(o.hard??.4,0,1);const id=o.n+(o.kinds||[]).join()+(o.turn||0),q=m.posts&&m.posts.n===id?m.posts:(m.posts=Object.assign(plan(m,o.n,o.kinds,o.turn),{n:id}));list=q.map(make)}
const reset=()=>{shots=[];chain=0;for(const e of list){e.x=e.hx;e.y=e.hy;e.s='idle';e.t=e.k==='lag'?-1.5:0;e.path=null;if(e.k==='leak')e.r=20}};

/* what a shot or a process cannot pass: rock, a door that is shut (any kind), the iron of a press, the disc of a saw */
const shut=(x,y,r)=>{const h=solid(L,x,y,r);return h?{x:h.x,y:h.y,nx:h.nx,ny:h.ny}:null};
const metal=(x,y,t)=>{for(const e of L.ents)if((e.k==='press'||e.k==='saw')&&!e.off&&Math.abs(e.x-x)<260&&Math.abs(e.y-y)<260&&dread(e,x,y,t)<6)return e;return null};
/* ---- behaviour, on game time ---- */
function hurt(b,x,y,r){return Math.hypot(b.x-x,b.y-y)<r+b.r*.8}
function step(dt,b){
  if(!on)return null;const v=Math.hypot(b.vx,b.vy),god=!!(env.god&&env.god()),armed=env.pow()&&v>FAST;let bad=null;grace-=dt;
  for(const e of list){if(e.gone)continue;const X=b.x-e.x,Y=b.y-e.y,d=Math.hypot(X,Y)||1;e.t+=dt;if(d<900){e.lx+=(X/d-e.lx)*Math.min(1,dt*9);e.ly+=(Y/d-e.ly)*Math.min(1,dt*9)}
    const see=d<(e.k==='spit'?540:e.k==='static'||e.k==='leak'?430:360)&&(e.sc=(e.sc||0)-dt)<0?(e.sc=.08,e.sv=env.clear(e.x,e.y,b.x,b.y)):d<540&&e.sv;
    if(see&&e.s==='idle'&&e.k!=='lag'&&!(e.met>=1)&&env.kin&&env.kin()){if(!e.met)env.snd('huh');e.met=(e.met||0)+dt/1.2;e.t=Math.min(e.t,0)}
    if(e.k==='blink'){
      if(e.s==='idle'){if(see&&d<360&&e.t>.3){e.s='wake';e.t=0;env.snd('wake')}else{const hx=e.hx-e.x,hy=e.hy-e.y,h=Math.hypot(hx,hy);if(h>4){e.x+=hx/h*95*dt;e.y+=hy/h*95*dt}}}
      else if(e.s==='wake'){if(e.t<lerp(.62,.46)){e.ux=X/d;e.uy=Y/d}if(e.t>lerp(.92,.68)){e.s='dash';e.t=0;env.snd('dash')}}
      else if(e.s==='dash'){const nx=e.x+e.ux*lerp(540,670)*dt,ny=e.y+e.uy*lerp(540,670)*dt;if(e.t>.62||shut(nx,ny,19)){e.s='rest';e.t=0}else{e.x=nx;e.y=ny}}
      else if(e.t>lerp(1.6,1.15)){e.s='idle';e.t=0}}
    else if(e.k==='static'){
      if(e.s==='idle'){if(see&&e.t>lerp(.62,.42)){const l=Math.min(lerp(78,94),Math.max(0,d-8)),x=e.x+X/d*l,y=e.y+Y/d*l;if(Math.hypot(x-e.hx,y-e.hy)<430&&!shut(x,y,16)&&env.clear(e.x,e.y,x,y)){e.s='mark';e.t=0;e.tx=x;e.ty=y}else e.t=0}else if(!see&&e.t>1.6&&Math.hypot(e.x-e.hx,e.y-e.hy)>10){e.x=e.hx;e.y=e.hy;e.t=0}}
      else if(e.t>lerp(.46,.32)){e.ox=e.x;e.oy=e.y;e.x=e.tx;e.y=e.ty;e.s='idle';e.t=0;e.jump=1;env.snd('hop')}}
    else if(e.k==='leak'){
      if(e.s==='idle'){e.r+=(20-e.r)*Math.min(1,dt*9);if(see&&e.t>.7){e.s='fill';e.t=0;e.n=0}}
      else if(e.s==='fill'){const n=Math.min(9,e.t/lerp(3.3,2.4)*9|0);if(n!==e.n){e.n=n;env.snd('leak',n)}e.r=20+n*6.4;if(e.t>lerp(3.3,2.4)){e.s='full';e.t=0}}
      else if(e.s==='full'){if(e.t>.6){e.s='rest';e.t=0;env.snd('oom');for(let i=0;i<3;i++)puff(e.x+rnd(-50,50),e.y+rnd(-50,50),9);env.oom(e.x,e.y)}}
      else{e.r+=(15-e.r)*Math.min(1,dt*16);if(e.t>lerp(2.4,1.7)){e.s='idle';e.t=.3}}}
    else if(e.k==='lag')lag(e,b,d,see,dt);
    else{if(e.s==='idle'){if(see&&e.t>lerp(2,1.3)){e.s='wake';e.t=0}}else if(e.t>lerp(.75,.58)){e.s='idle';e.t=0;if(env.clear(e.x,e.y,b.x,b.y)){shots.push({x:e.x+X/d*26,y:e.y+Y/d*26,vx:X/d*lerp(205,275),vy:Y/d*lerp(205,275),t:0});env.snd('spit')}}}
    if(!(e.k==='lag'&&(e.s==='idle'||e.s==='wake'||e.s==='out'))&&hurt(b,e.x,e.y,(e.k==='leak'?e.r*.92:e.r)+(god?8:0))||e.k==='lag'&&(armed||god)&&e.s!=='out'&&hurt(b,e.x,e.y,e.r)){if(god){if(e.k==='static'){e.gone=1;for(let i=0;i<4;i++)puff(e.x+rnd(-20,20),e.y+rnd(-20,20),6);env.broke();return null}del(e,b);continue}if(armed){del(e,b);continue}bad={k:'imp',by:e.k}}}
  for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;const w=shut(s.x,s.y,9),m=!w&&metal(s.x,s.y,env.time()),v=Math.hypot(s.vx,s.vy);if(w||m||s.t>4){s.dead=1;env.burn(w?w.x-w.nx*9:s.x,w?w.y-w.ny*9:s.y,w?w.nx:-s.vx/v,w?w.ny:-s.vy/v)}else if(hurt(b,s.x,s.y,8)){s.dead=1;if(armed||god){env.burn(s.x,s.y,-s.vx/v,-s.vy/v);env.snd('pop')}else bad={k:'imp',by:'spit'}}}
  if(shots.some(s=>s.dead))shots=shots.filter(s=>!s.dead);return grace>0?null:bad}
/* the late copy. It walks along the points you left behind, never through a wall, because you did not either */
function lag(e,b,d,see,dt){
  if(e.s==='idle'){if(see&&d<340&&e.t>.4){e.s='wake';e.t=0;e.path=[[b.x,b.y]];e.len=d;env.snd('lag')}return}
  if(e.s==='out'){if(e.t>.9){puff(e.x,e.y,10);e.x=e.hx;e.y=e.hy;e.s='idle';e.t=-3.5;e.path=null}return}
  const p=e.path,q=p[p.length-1],g=Math.hypot(b.x-q[0],b.y-q[1]);if(g>7){p.push([b.x,b.y]);e.len+=Math.min(g,60);e.still=Math.max(0,(e.still||0)-dt*4)}else e.still=(e.still||0)+dt;
  if(e.s==='wake'){if(e.t>lerp(1.15,.85)){e.s='run';e.t=0;e.still=0;e.beat=.9}return}
  if(e.t>lerp(6,7.5)||e.len>950){e.s='out';e.t=0;env.snd('timeout');return}
  const wait=lerp(3,2.2);e.hot=e.still>wait-.7;let v=e.len>118?Math.min(lerp(380,500),(e.len-118)*3+50):e.still>wait?100:0;
  if((e.beat-=dt)<0){e.beat=rnd(.8,1.7);if(e.len>210){e.ox=e.x;e.oy=e.y;e.jump=1;v+=58/dt;env.snd('hop')}} // rubber-banding
  let m=v*dt;while(m>0&&p.length){const[X,Y]=p[0],l=Math.hypot(X-e.x,Y-e.y);if(l>200&&p.length>1){e.ox=e.x;e.oy=e.y;e.jump=1;e.x=X;e.y=Y;p.shift();continue}if(l<=m){e.x=X;e.y=Y;m-=l;e.len-=l;if(p.length===1)break;p.shift()}else{e.x+=(X-e.x)/l*m;e.y+=(Y-e.y)/l*m;e.len-=m;m=0}}
  e.len=Math.max(0,e.len)}
const puff=(x,y,n)=>{for(let i=0;i<n;i++)bytes.push({x,y,vx:rnd(-120,120),vy:rnd(-150,60),t:rnd(.2,.5),c:'#000',s:6})};

/* ---- deletion: the world stops, the file is selected, a bar runs, and it is shredded into bits ---- */
function del(e,b,quick){
  e.gone=1;killed++;grace=.7;chain=chainT>0?chain+1:1;chainT=3.6;dels.push({e,t:quick||0,d:0,x:e.x,y:e.y,n:chain,a:b?Math.atan2(b.vy,b.vx):rnd(0,TAU)});stop=Math.max(stop,chain>=3?.42:.3);env.shake(.6);env.snd('select',chain);
  if(chain>=3&&!sweep){const q=list.filter(o=>!o.gone&&o.x>view[0]&&o.x<view[2]&&o.y>view[1]&&o.y<view[3]);sweep={t:0,x:e.x,y:e.y,q,n:q.length};env.snd('all')}}
function shred(q){const e=q.e;q.d=1;env.snd('gone',q.n);env.earn(3,q.x,q.y-34);env.hit(q.n);const pic=sprite(e,1);for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2)if(pic[j*N+i]){const a=rnd(-1,1);bytes.push({x:q.x+(i-N/2)*P,y:q.y+(j-N/2)*P,vx:Math.cos(q.a)*rnd(60,340)+a*60,vy:Math.sin(q.a)*rnd(60,340)-rnd(20,190),t:rnd(.5,1.25),c:pic[j*N+i]===2?'#fff':'#000',s:6,b:Math.random()<.4?(Math.random()<.5?'0':'1'):''})}}

/* ---- pictures: 0 nothing, 1 black, 2 white, 3 red ---- */
function sprite(e,flat){
  const G=new Uint8Array(N*N),C=N/2-.5,k=e.k,o=flat?1:e.open,tk=tick,set=(x,y,v)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<N&&y<N)G[y*N+x]=v},eye=(cx,cy,a,h,pr,red)=>{for(let y=-a;y<=a;y++)for(let x=-a;x<=a;x++){if(Math.abs(y)<=h*o*(1-(x/(a+.6))**2)+.01)set(cx+x+.5,cy+y+.5,Math.hypot(x-e.lx*a*.32,y-e.ly*h*.35)<pr?(red?3:1):2)}};
  if(k==='blink'){ // an eye with torn fins, folded while it sleeps
    const f=e.s==='dash'?1:e.s==='wake'?.7:.35+.12*Math.sin(tk*.9);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x-C,Y=y-C,body=(X/9.2)**2+(Y/6.6)**2<1,w=Math.abs(X)-7,fin=w>0&&w<7&&Y>-3-f*7+w*.4&&Y<1+f*4-w*(1.3-f)&&((x+(tk>>1))%3||w<3);if(body||fin)set(x,y,1)}
    if(o>.08)eye(C,C,7,5.4,2.6,e.s==='wake'||e.s==='dash');else for(let x=-6;x<=6;x++)set(C+x+.5,C+1,2)}
  else if(k==='static'){ // a screen that lost its place: strips, and two eyes that do not agree
    for(let y=4;y<N-4;){const h=2+(h2(y,tk>>1,e.i)*3|0),s=Math.round((h2(y,tk>>1,e.i+9)-.5)*(e.s==='mark'?12:5));for(let j=y;j<Math.min(N-4,y+h);j++)for(let x=6;x<N-6;x++)if(h2(x>>1,j,tk+3)>.1)set(x+s,j,1);y+=h}
    eye(C-4+(tk>>2)%2,C-2,3,3,1.3);eye(C+5,C+3-(tk>>3)%2,3,3,1.3,e.s==='mark')}
  else if(k==='leak'){ // a window with an eye for contents; the copies are drawn round it
    for(let y=5;y<25;y++)for(let x=3;x<27;x++)set(x,y,y===8&&x>4&&x<21||(x===24||x===22)&&(y===7||y===6)&&(tk>>2)%5?2:1);eye(C,C+2,8,e.s==='fill'?4+(e.n||0)*.25:4.6,2.6+(e.n||0)*.12,e.s==='full')}
  else if(k==='lag'){ // you, in black, a moment ago
    const wk=e.s==='wake'||e.s==='idle';for(let y=0;y<N;y++){const s=h2(y>>1,tk>>1,e.i+5)>.8?((h2(y>>1,tk,3)-.5)*(e.hot?11:6)|0):0;for(let x=0;x<N;x++)if(Math.hypot(x-C,y-C)<6.3&&!(wk&&h2(x>>1,y>>1,tk>>2)>.72))set(x+s,y,1)}
    for(const a of[-1,1])for(let y=0;y<3;y++)for(let x=0;x<2;x++)set(C+a*2.6+x-.2+e.lx*1.6,C-2+y+e.ly*1.4,e.hot?3:2);for(let x=-2;x<=2;x++)set(C+x+.5+e.lx*1.2,C+3+(Math.abs(x)===2?(e.hot?1:-1):0)+e.ly,e.hot?3:2);
    if(wk||e.s==='out')for(let i=0;i<8;i++)if((tk+i)%8<5||e.s==='idle'){const a=-i*TAU/8;for(let y=0;y<2;y++)for(let x=0;x<2;x++)set(C+Math.cos(a)*11+x,C+Math.sin(a)*11+y,(tk+i)%8<2?2:1)}}
  else{ // a lump on the rock with a neck that follows you
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x-C,Y=y-C,u=X*-e.ny+Y*e.nx,v=X*e.nx+Y*e.ny;if(v>-10&&v<1-(u/9)**2*6+(h2(x>>1,y>>1,tk>>2)>.6?1:0)&&Math.abs(u)<10)set(x,y,1)}
    const p=e.s==='wake'?3-e.t*8:0;for(let i=0;i<11+p;i++)for(let a=-2;a<=2;a++)set(C+e.lx*i-e.ly*a+.5,C+e.ly*i+e.lx*a+.5,1);const mx=C+e.lx*(11+p),my=C+e.ly*(11+p);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const q=a*a+b*b;if(q<12)set(mx+a+.5,my+b+.5,q<4?(e.s==='wake'?3:2):1)}
    const bx=-e.nx*3,by=-e.ny*3;for(const a of[-5,0,5])for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]])set(C+bx-e.ny*a+i,C+by+e.nx*a+j,(tk+a*7)%37<2?1:2)}
  return G}
function pic(e,ink){const key=tick+ink;if(e.key===key)return e.c;e.key=key;const c=e.c||(e.c=document.createElement('canvas'));c.width=c.height=N;const g=c.getContext('2d'),G=sprite(e),C=['','#000','#fff','#ff2850'];if(ink!=='dark')for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++)if(!G[y*N+x]&&(G[y*N+x-1]%4||G[y*N+x+1]%4||G[(y-1)*N+x]%4||G[(y+1)*N+x]%4)&&![G[y*N+x-1],G[y*N+x+1],G[(y-1)*N+x],G[(y+1)*N+x]].includes(4)){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(x,y,1,1)}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=G[y*N+x];if(v){g.fillStyle=C[v];g.fillRect(x,y,1,1)}}return c}
/* everything written here is a real window (win.js), and windows lie over the whole picture: they wait in this list until the rest is drawn */
let late=[];const tag=(x,s,X,Y,bg)=>{late.push(x=>Win.put(x,Win.tag(s,bg==='#ff2850'),X,Y))},box=(o,X,Y)=>{late.push(x=>Win.put(x,Win.dialog(o),X,Y))};
const arrow=(x,X,Y)=>{x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=2.5;x.lineJoin='miter';x.beginPath();for(const[a,b]of[[0,0],[0,20],[5,15.5],[8.5,23],[12,21.5],[8.6,14],[15,14]])x.lineTo(X+a,Y+b);x.closePath();x.fill();x.stroke()};
const march=(x,X,Y,w,h)=>{x.setLineDash([7,5]);x.lineDashOffset=-now*46;x.lineWidth=2.5;x.strokeStyle='#fff';x.strokeRect(X,Y,w,h);x.lineDashOffset=-now*46+6;x.strokeStyle='#3a5fff';x.strokeRect(X,Y,w,h);x.setLineDash([]);x.fillStyle='#3a5fff';for(const a of[0,1])for(const b of[0,1])x.fillRect(X+a*w-4,Y+b*h-4,8,8)};

/* the copies: the same message again and again, each one opened over the last, filling a square as large as the reach of the thing */
const FULLMSG={title:'LEAK.EXE',icon:'x',small:1,text:'Out of memory.',buttons:['OK']},SMALL={title:'LEAK.EXE',icon:'!',small:1,text:'Low on memory.'};
function copies(x,e,c){const u=Win.unit(x),s=e.r*.92,full=e.s==='full',n=(e.n||0)*2+2,z=e.s==='rest'?1:n;for(let i=0;i<z;i++){const d=i<3?null:Win.dialog(i%3||full?FULLMSG:SMALL),t=d||Win.tag('LEAK',i%2),w=t.width*u/2,h=t.height*u/2,rx=Math.max(8,s-w+12),ry=Math.max(8,s-h+12),q=i*2.4,X=e.x+Math.cos(q)*rx*Math.sqrt((i+1)/z),Y=e.y+Math.sin(q)*ry*Math.sqrt((i+1)/z);for(let m=2;m>=0;m--)Win.put(x,t,X-m*5*u,Y-m*5*u)}
  const z2=N*P*.8;x.save();x.imageSmoothingEnabled=false;x.drawImage(c,e.x-z2/2,e.y-z2/2,z2,z2);x.restore()}
function draw(x,real,b,dark,vis){
  late=[];if(!on)return;view=vis;now+=real;acc+=real*12;while(acc>=1){acc--;tick++}chainT-=real;if(chainT<=0&&!sweep)chain=0;stop=Math.max(0,stop-real);
  x.save();x.imageSmoothingEnabled=false;const z=N*P;
  for(const e of list){if(e.gone&&!dels.some(q=>q.e===e&&!q.d))continue;if(e.x<vis[0]-80||e.x>vis[2]+80||e.y<vis[1]-80||e.y>vis[3]+80)continue;const w=e.k==='blink'?(e.s==='idle'?0:e.s==='rest'?.35:1):1;e.open+=(w-e.open)*(1-Math.exp(-real*16));const c=pic(e,dark?'dark':'light'),j=!calm&&(e.s==='wake'||e.s==='mark')?(h2(tick,e.i,3)-.5)*6:0;
    if(e.k==='leak'&&e.r>24)late.push(x=>copies(x,e,c));
    if(e.k==='lag'&&e.s==='run'&&e.path){x.fillStyle=e.hot?'#ff2850':dark?'#000':'#fff';for(let i=2;i<e.path.length;i+=3)if((i+tick)%2)x.fillRect(e.path[i][0]-2.5,e.path[i][1]-2.5,5,5)}
    if(e.k==='blink'&&e.s==='wake'){x.fillStyle='#ff2850';for(let d=34;d<300;d+=16)if(h2(d,tick,1)>.35)x.fillRect(e.x+e.ux*d-3,e.y+e.uy*d-3,6,6)}
    if(e.k==='static'&&e.s==='mark'){x.globalAlpha=.35+.3*(tick%2);x.strokeStyle='#ff2850';x.lineWidth=3;x.strokeRect(Math.round(e.tx-24),Math.round(e.ty-24),48,48);x.globalAlpha=1}
    if(e.jump>0){e.jump-=real*4;x.globalAlpha=Math.max(0,e.jump)*.6;x.drawImage(c,e.ox-z/2,e.oy-z/2,z,z);x.drawImage(c,(e.ox+e.x)/2-z/2,(e.oy+e.y)/2-z/2,z,z);x.globalAlpha=1}
    if(e.k==='blink'&&e.s==='dash')for(let i=3;i>0;i--){x.globalAlpha=.16*(4-i);x.drawImage(c,e.x-e.ux*i*24-z/2,e.y-e.uy*i*24-z/2,z,z)}x.globalAlpha=1;
    x.drawImage(c,Math.round((e.x+j)/P)*P-z/2,Math.round(e.y/P)*P-z/2+(e.k==='blink'?Math.round(Math.sin(now*2.2+e.i)*2)*P*.6:0),z,z);if(env.god&&env.god()&&e.k==='static'&&!e.gone){const r=40+(tick%3)*4;x.strokeStyle='#ff2850';x.lineWidth=4;x.setLineDash([14,8]);x.lineDashOffset=-now*60;x.strokeRect(e.x-r,e.y-r,r*2,r*2);x.setLineDash([]);tag(x,'Access denied',e.x,e.y-r-14,'#ff2850')}else if(e.k==='leak'&&e.s!=='idle'&&!e.gone){const m=64<<Math.min(9,e.n||0);tag(x,e.s==='full'?'Out of memory':e.s==='rest'?'Memory freed':NAME.leak+'  '+(m>=1024?m/1024+' MB':m+' KB'),e.x,e.y-e.r-22,e.s==='full'?'#ff2850':'#000')}
    else if(e.k==='lag'&&e.s!=='idle'&&!e.gone)tag(x,e.s==='wake'?'Connecting... '+Math.min(99,e.t*100|0)+'%':e.s==='out'?'Connection timed out':e.hot?'Reconnected':'LAG.EXE (Not Responding)  '+Math.round(e.len*.042)*100+' ms',e.x,e.y-44,e.hot&&e.s==='run'?'#ff2850':'#000');
    else if(e.s!=='idle'&&!e.gone)tag(x,NAME[e.k],e.x,e.y-52)}
  for(const s of shots){const q=tick%2?9:11;x.fillStyle=dark?'#000':'#fff';x.fillRect(s.x-q-2,s.y-q-2,q*2+4,q*2+4);x.fillStyle='#000';x.fillRect(s.x-q,s.y-q,q*2,q*2);x.fillStyle='#ff2850';x.fillRect(s.x-4,s.y-4,8,8);x.fillStyle='#000';x.globalAlpha=.4;for(let i=1;i<4;i++)x.fillRect(s.x-s.vx*.03*i-5,s.y-s.vy*.03*i-5,10-i*2,10-i*2);x.globalAlpha=1}
  for(const q of dels){q.t+=real;const t=q.t,s=78,k=cl((t-.14)/.26,0,1);if(!q.d){march(x,q.x-s/2,q.y-s/2,s,s);box({title:'Deleting...',text:NAME[q.e.k],bar:Math.round(k*16)/16,w:210},q.x,q.y-104);arrow(x,q.x+cl(60-t*280,16,60),q.y+cl(90-t*200,30,90));if(t>.42)shred(q)}
    else if(t<1.5){const u=cl((t-.42)/1.08,0,1);x.globalAlpha=1-u*u;tag(x,NAME[q.e.k]+' deleted',q.x,q.y-60-u*22);if(q.n>1)tag(x,'x'+q.n,q.x,q.y-84-u*22,'#3a5fff');x.globalAlpha=1}}dels=dels.filter(q=>q.t<1.5);
  for(const p of bytes){p.t-=real;p.vy+=520*real;p.x+=p.vx*real;p.y+=p.vy*real;x.globalAlpha=cl(p.t*3,0,1);if(p.b){x.fillStyle=dark?p.c==='#fff'?'#3a5fff':'#000':p.c==='#fff'?'#fff':'#3a5fff';x.font='700 15px ui-monospace,Menlo,monospace';x.textAlign='center';x.fillText(p.b,p.x,p.y)}else{x.fillStyle=p.c;x.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}}x.globalAlpha=1;bytes=bytes.filter(p=>p.t>0).slice(-500);
  if(sweep){const w=sweep;w.t+=real;const u=1-(1-cl(w.t/.45,0,1))**3,x0=w.x+(vis[0]+18-w.x)*u,y0=w.y+(vis[1]+18-w.y)*u,x1=w.x+(vis[2]-18-w.x)*u,y1=w.y+(vis[3]-18-w.y)*u;x.globalAlpha=.13*(1-cl((w.t-1.1)/.4,0,1));x.fillStyle='#3a5fff';x.fillRect(x0,y0,x1-x0,y1-y0);x.globalAlpha=1-cl((w.t-1.1)/.4,0,1);march(x,x0,y0,x1-x0,y1-y0);if(w.t<1.25)box({title:'Confirm Multiple File Delete',icon:'!',text:`Are you sure you want to delete these ${w.n+1} items?`,buttons:['Yes','No']},(vis[0]+vis[2])/2,vis[1]+(vis[3]-vis[1])*.24);x.globalAlpha=1;if(w.t>.5&&w.q.length&&w.t>.5+.11*(w.n-w.q.length)){const e=w.q.shift();if(!e.gone)del(e,null,.12)}if(!w.did&&w.t>.6){w.did=1;env.wipe()}if(w.t>1.5){sweep=null;chain=0}}
  x.restore()}
/* the power around the ball: loose blue pixels, close and bright when it is fast enough to delete */
function glow(x,b,real){if(!on||!env.pow())return;const v=Math.hypot(b.vx,b.vy),a=v>FAST?1:0;aura+=(a-aura)*(1-Math.exp(-real*14));x.save();x.fillStyle='#3a5fff';const R=b.r*(1.95-.35*aura);for(let i=0;i<6;i++){const q=now*(2.2+aura*7)+i*TAU/6,s=3+aura*3+(h2(i,tick,4)>.6?2:0);x.globalAlpha=.55+.45*aura;x.fillRect(Math.round((b.x+Math.cos(q)*R)/2)*2-s/2,Math.round((b.y+Math.sin(q)*R)/2)*2-s/2,s,s)}if(aura>.3){const ux=b.vx/(v||1),uy=b.vy/(v||1);x.globalAlpha=aura*.9;for(let i=-2;i<=2;i++){const d=b.r+9-Math.abs(i)*4;x.fillRect(b.x+ux*d-uy*i*7-4,b.y+uy*d+ux*i*7-4,8,8)}}x.restore()}
return{begin,step,draw,windows(x){for(const f of late)f(x)},glow,reset,plan,sprite,make,NAME,FAST,N,get slow(){return stop>0?.12:1},get on(){return on},get posts(){return list},get left(){return list.filter(e=>!e.gone).length},get dbg(){return{list,shots,dels,chain,sweep,killed}}};
})();
