/* Places where the picture is damaged. Two kinds:
     a nest  where one of EyE's processes lives: EyE's own slime with an eye of EyE's in it, the picture around it copied over itself,
             the nearest trap broken, walls without texture. Deleting the process shuts the eye and hangs its error window; everything stays
     a burn  where a shot of SPIT hit something: sparks, chips, and the spot stays wrong for a moment
   The damage is cut out of the finished frame, on the same slow tick as everything pixelated, and only for what is on screen. */
const Scar=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,Q=6,R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const BREAK={sp:1,saw:1,press:1,beam:1,spin:1,mine:1,hole:1};
let L=null,nests=[],stains=[],burns=[],bolts=[],chips=[],tick=0,acc=0,on=false;
/* the slime: EyE's own. Same distances (EyE.field), same flood (EyE.flood), same eye (EyE.mind, EyE.iris), in front of the maze like EyE is.
   Only the will is different: it does not hunt, it stays. It leaves room for traps, coins and doors, and draws back from the ball, so it never hides what matters */
const N=76,C8=8;
function pool(px,py,F){
  const x0=(Math.floor(px/C8)-N/2)*C8,y0=(Math.floor(py/C8)-N/2)*C8,f=EyE.field(L,{box:[x0,y0,x0+N*C8,y0+N*C8],x:px,y:py}),n=f.w*f.h;
  /* what must stay in sight */
  const S=[...L.coins,...L.gems].map(c=>[c.x,c.y,34]).concat([...L.cps,L.exit].map(c=>[c.x,c.y,120])).filter(c=>Math.abs(c[0]-px)<420&&Math.abs(c[1]-py)<420),E=L.ents.filter(e=>!e.bug&&Math.hypot(e.x-px,e.y-py)<700),D=L.doors.filter(d=>Math.abs(d.x-px)<500&&Math.abs(d.y-py)<500);
  for(let j=0;j<f.h;j+=2)for(let i=0;i<f.w;i+=2){const x=f.x0+(i+1)*C8,y=f.y0+(j+1)*C8;if(f.G[j*f.w+i]>F+140)continue;
    if(S.some(c=>Math.hypot(c[0]-x,c[1]-y)<c[2])||D.some(d=>Math.abs(d.x-x)<d.hw+26&&Math.abs(d.y-y)<d.hh+26)||E.some(e=>(e.k==='sw'||e.k==='gate')?Math.hypot(e.x-x,e.y-y)<60:reaches(e,x,y,20)))for(const o of[0,1,f.w,f.w+1])if(j*f.w+i+o<n)f.G[j*f.w+i+o]=Math.max(f.G[j*f.w+i+o],F+75)}
  const c=document.createElement('canvas');c.width=f.w;c.height=f.h;const g=c.getContext('2d'),im=g.createImageData(f.w,f.h);
  return{f0:f,F,f:F-150,c,g,im,u:new Uint32Array(im.data.buffer),t:new Float32Array(n),k:-9,x:px,y:py}}
function wallNear(x,y){let best=null,bd=1e9;for(const e of L.edges){const u=(x-e.ax)*e.ux+(y-e.ay)*e.uy;if(u<20||u>e.l-20)continue;const d=(x-e.ax)*e.nx+(y-e.ay)*e.ny;if(d>-6&&d<bd&&d<260){bd=d;best={x:e.ax+e.ux*u,y:e.ay+e.uy*u,nx:e.nx,ny:e.ny}}}return best}
/* where along the wall the eye sits: not on top of the one that lives here */
function seat(n){n.sx=n.px;n.sy=n.py;if(Math.hypot(n.hx-n.px,n.hy-n.py)<88)for(const a of[96,-96,72,-72]){const x=n.px-n.ny*a,y=n.py+n.nx*a;if(openAt(L,x+n.nx*14,y+n.ny*14)&&!openAt(L,x-n.nx*14,y-n.ny*14)){n.sx=x;n.sy=y;break}}n.eye=EyE.still(n.sx-n.nx*4,n.sy-n.ny*4)}
/* the error window of a nest: it hangs over the rock beside it, wherever it covers the least of the way */
function desk(n){const s=h2(n.px|0,n.py|0,7),o=n.own||n.e,w=300,h=200;let best=null,bv=1e9;for(let a=0;a<20;a++)for(const r of[150,205,260]){const X=n.px+Math.cos(a*TAU/20)*r,Y=n.py+Math.sin(a*TAU/20)*r;let v=r/900;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(openAt(L,X+i*w/6,Y+j*h/6))v+=1/14;if(nests.some(q=>q.win&&Math.hypot(q.win.x-X,q.win.y-Y)<330))v+=9;if(v<bv){bv=v;best=[X,Y]}}
  const name=({sp:'SPIKES',saw:'SAWBLADE',press:'PRESS',beam:'LASER',spin:'LASER2',mine:'MINES',hole:'GRAVITY'}[o.k]||String(o.k).toUpperCase())+'.EXE';return{x:best[0],y:best[1],t:new Win.Trail(Win.error(name,s),s,340,bv>1.6?170:215)}}
function begin(m,o){L=m;nests=[];stains=[];burns=[];bolts=[];chips=[];on=!!o.live;for(const e of m.ents){e.off=0;e.bug=0}if(!on)return;
  for(const p of o.posts){const w=wallNear(p.x,p.y);if(!w)continue;const n={hx:p.x,hy:p.y,px:w.x,py:w.y,nx:w.nx,ny:w.ny,k:1,to:1,e:p,own:null};seat(n);n.pud=pool(n.sx+w.nx*8,n.sy+w.ny*8,52);n.pud.f=52;n.pud.own=n.eye;
    if(o.eye){n.quiet=1;nests.push(n);continue}
    let bd=430;for(const e of m.ents){if(!BREAK[e.k]||e.bug)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd&&o.clear(p.x,p.y,e.x+(e.sx||0)*20,e.y+(e.sy||0)*20)){bd=d;n.own=e}}
    if(n.own){n.own.bug=1;n.own.off=.001;n.own.bt=R(0,9)}nests.push(n);n.win=desk(n)}}
/* the clock of a broken trap: stuck on one moment, twitching now and then */
const time=e=>e.bt+(!calm&&h2(tick>>1,e.x|0,1)>.8?(h2(tick>>1,e.y|0,2)-.5)*.5:0);
/* what stays behind for good: where one was deleted (big) or where a shot of slime hit (small) */
function stain(x,y,F=-40){if(!on)return;const w=wallNear(x,y)||{x,y,nx:0,ny:0};if(stains.concat(nests.map(n=>n.pud)).some(p=>Math.hypot(p.x-w.x,p.y-w.y)<70&&p.F>=F))return;stains.push(Object.assign(pool(w.x+w.nx*4,w.y+w.ny*4,F),{}));if(stains.length>14)stains.splice(Math.max(0,stains.findIndex(p=>p.F<-90)),1)}
/* how broken the place is, 0 to 1: the sound of a bounce asks */
const near=(x,y)=>{let v=0;for(const n of nests)v=Math.max(v,1-Math.hypot(n.hx-x,n.hy-y)/230);return cl(v*1.3,0,1)*(on?1:0)};
/* a shot broke here. nx,ny: which way is out of the wall */
function burn(x,y,nx,ny){stain(x,y,-118);zap(x,y,nx,ny)}
/* the short circuit alone: lightning, chips, the picture broken for a moment */
function zap(x,y,nx,ny){
  burns.push({x,y,t:2.6,r:R(58,78),cut:[]});if(burns.length>4)burns.shift();
  for(let i=0;i<5;i++)bolts.push({x,y,a:Math.atan2(ny,nx)+(i-2)*.72+R(-.2,.2),l:R(46,104),t:R(.22,.5),s:Math.random()*1e5|0});
  for(let i=0;i<22;i++){const a=Math.atan2(ny,nx)+R(-1.35,1.35),v=R(70,380);chips.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:R(.35,.95),s:[4,6,6,8,10][i%5],c:['#050507','#ff2850','#050507','#fff'][i%4],b:1})}}
function step(real){acc+=real*12;while(acc>=1){acc--;tick++}for(const n of nests){if(n.e.gone&&!n.left){n.left=1;stain(n.e.x,n.e.y,-30)}n.to=n.e.gone?.62:1;n.k+=(n.to-n.k)*(1-Math.exp(-real*2.4));}for(const b of burns)b.t-=real;burns=burns.filter(b=>b.t>0);
  for(const b of bolts)b.t-=real;bolts=bolts.filter(b=>b.t>0);for(const p of stains)p.f+=(p.F-p.f)*(1-Math.exp(-real*2.6));
  for(const c of chips){c.t-=real;c.vy+=620*real;const X=c.x+c.vx*real,Y=c.y+c.vy*real;if(!openAt(L,X,Y)){if(c.b&&Math.abs(c.vy)>60){if(openAt(L,X,c.y))c.vy*=-.42;else c.vx*=-.5;c.b=Math.random()<.6?1:0}else c.vx=c.vy=0}else{c.x=X;c.y=Y}}chips=chips.filter(c=>c.t>0)}
function wet(x,p,b){const f=p.f0;if(p.k!==tick){p.k=tick;let q=f;const vx=cl((b.vx||0)*.11,-110,110),vy=cl((b.vy||0)*.11,-110,110),ll=vx*vx+vy*vy||1;
    if(Math.abs(b.x-p.x)<470&&Math.abs(b.y-p.y)<470){p.t.set(f.G);const i0=Math.max(0,Math.floor((Math.min(b.x,b.x+vx)-110-f.x0)/C8)),i1=Math.min(f.w,Math.ceil((Math.max(b.x,b.x+vx)+110-f.x0)/C8)),j0=Math.max(0,Math.floor((Math.min(b.y,b.y+vy)-110-f.y0)/C8)),j1=Math.min(f.h,Math.ceil((Math.max(b.y,b.y+vy)+110-f.y0)/C8));
      for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const X=f.x0+(i+.5)*C8-b.x,Y=f.y0+(j+.5)*C8-b.y,u=cl((X*vx+Y*vy)/ll,0,1),d=Math.hypot(X-vx*u,Y-vy*u);if(d<100)p.t[j*f.w+i]=Math.max(p.t[j*f.w+i],p.f+(100-d)*2.4-40)}q={w:f.w,G:p.t}}
    const w=f.w,h=f.h,u=p.u;EyE.flood(u,w,h,q,p.f,0,0,tick,1);p.g.putImageData(p.im,0,0)}
  x.drawImage(p.c,f.x0,f.y0,f.w*C8,f.h*C8)}
function front(x,v,b,real){if(!on)return;x.save();x.imageSmoothingEnabled=false;const out=p=>p.x<v[0]-230||p.x>v[2]+230||p.y<v[1]-230||p.y>v[3]+230;for(const p of stains)if(!out(p))wet(x,p,b);
  for(const n of nests)if(!out(n.pud)){wet(x,n.pud,b);const E=n.eye,d=Math.hypot(b.x-n.sx,b.y-n.sy),k=cl((150-d)/70,0,1);n.shy=(n.shy||0)+(k-(n.shy||0))*(1-Math.exp(-real*14));/* it pulls back into the rock when the ball comes close */E.x=n.sx-n.nx*(4+62*n.shy);E.y=n.sy-n.ny*(4+62*n.shy);EyE.mind(E,b,real,cl(1.1-d/500,0,1),n.e.gone);if(Sight.hit(E.x+E.gx,E.y+E.gy,190))EyE.iris(x,E,tick,n.e.gone?.1:.35,n.px&63)}x.restore()}
/* the error windows, over everything. One that would lie on the ball is not there */
function windows(x,v,b){if(!on)return;for(const n of nests){const w=n.win;if(!w||w.x<v[0]-200||w.x>v[2]+200||w.y<v[1]-160||w.y>v[3]+160)continue;w.t.step(tick,n.e.gone);const u=Win.unit(x),a=Math.abs(b.x-w.x)<w.t.c.width*u/2+34&&Math.abs(b.y-w.y)<w.t.c.height*u/2+34;w.a=(w.a??1)+((a?0:1)-(w.a??1))*.2;if(w.a>.04)Win.put(x,w.t.c,w.x,w.y,w.a>.96?1:w.a)}}
/* sparks and chips, in the world */
function sparks(x){if(!bolts.length&&!chips.length)return;x.save();
  for(const[c,w]of[['#050507',10],['#ff2850',6],['#fff',3]]){x.fillStyle=c;for(const b of bolts){let X=b.x,Y=b.y,a=b.a;const n=b.l/7|0;for(let i=0;i<n;i++){a+=(h2(i,tick,b.s)-.5)*2.1;a+=(b.a-a)*.3;X+=Math.cos(a)*7;Y+=Math.sin(a)*7;if(h2(i,tick,b.s+7)>.9)continue;const z=w*(1-i/n*.55);x.fillRect(Math.round(X/3)*3-z/2,Math.round(Y/3)*3-z/2,z,z)}}}
  for(const c of chips){x.globalAlpha=cl(c.t*4,0,1);x.fillStyle=c.c;x.fillRect(Math.round(c.x/2)*2-c.s/2,Math.round(c.y/2)*2-c.s/2,c.s,c.s)}x.restore()}
/* the picture itself: a square around the place is kept for two or three ticks and laid back wrong. pos turns world into screen */
/* besides the slipped strips, blocks of an older picture stay behind and are replaced one at a time */
function stale(x,cv,D,z,x0,y0,s,k){const M=9,q=Math.ceil(s/M),o=z.old||(z.old=mk());if(o.tk===undefined||tick-o.tk>=o.keep||o.c.width!==s){o.tk=tick;o.keep=10+(Math.random()*12|0);o.seed=Math.random()*1e5|0;if(o.c.width!==s)o.c.width=o.c.height=s;o.g.drawImage(z.buf.c,0,0)}
  const age=(tick-o.tk)/o.keep;for(let j=0;j<M;j++)for(let i=0;i<M;i++){const d=Math.hypot(i-4,j-4)/5.4;if(d>1||h2(i,j,o.seed)>k*(1.15-d*.7))continue;const due=.25+.75*h2(i>>1,j,o.seed+1);if(age>due)continue;/* a block that would land outside the picture */{const X=x0+i*q,Y=y0+j*q,a=q*2.7;if(!Sight.all&&(X+a<0||Y+a<0||X-a>cv.width||Y-a>cv.height))continue}const w=h2(j,o.seed,3),a=age*q*1.6,u=cl(i*q+(h2(i,j,o.seed+5)>.8?(h2(i,j,o.seed+6)*5-2.5|0)*q:0),0,s-q),v=cl(j*q,0,s-q);x.drawImage(o.c,u,v,q,q,x0+i*q+(w>.5?1:-1)*a*(w>.75||w<.25?1:.2)|0,y0+j*q+(w>.4&&w<.6?a:0)|0,q,q)}}
const mk=()=>{const c=document.createElement('canvas');return{c,g:c.getContext('2d',{alpha:false})}};
function hurt(x,cv,D,W,H,z,X,Y,r,k,S,cascade){
  const s=r*2*S*D|0,x0=(X-r*S)*D|0,y0=(Y-r*S)*D|0;if(x0+s<0||y0+s<0||x0>cv.width||y0>cv.height||s<8)return;const b=z.buf||(z.buf=mk());
  if(z.tk===undefined||tick-z.tk>=z.keep||b.c.width!==s){z.tk=tick;z.keep=2+(Math.random()*3|0);if(b.c.width!==s)b.c.width=b.c.height=s;b.g.fillStyle='#050507';b.g.fillRect(0,0,s,s);b.g.drawImage(cv,x0,y0,s,s,0,0,s,s);const A=z.cut=[];
    for(const q of Tear.clump(Math.random()*1e9|0,0,0,1000,840,{cell:62,unit:7,fill:.3+.3*k,far:200*k}))A.push([q.x/1000,.08+q.y/1000,q.w/1000,q.h/1000,(q.x+q.dx)/1000,.08+(q.y+q.dy)/1000]);if(A.length>34)A.length=34;
    if(cascade&&Math.random()<.75){const w=R(.26,.38),h=R(.16,.26),u=R(.1,.6),v=R(.1,.6),dx=R(.028,.05)*(Math.random()<.5?-1:1),dy=R(.028,.05);for(let i=1;i<7;i++)A.push([u,v,w,h,u+dx*i,v+dy*i,1])}}
  stale(x,cv,D,z,x0,y0,s,k);
  const p=(a)=>Math.round(a*s);for(const[u,v,w,h,a,c]of z.cut){const X1=x0+p(a),Y1=y0+p(c),w1=Math.max(2,p(w)),h1=Math.max(2,p(h));if(!Sight.all&&(X1+w1+9<0||Y1+h1+9<0||X1-9>cv.width||Y1-9>cv.height))continue;x.drawImage(b.c,p(u),p(v),w1,h1,X1,Y1,w1,h1)}
  const q=Math.max(3,Q*S*D|0);for(let i=0,n=5+k*12|0;i<n;i++){const j=tick>>1,a=h2(i,j,31)*TAU,d=h2(i,j,32)*s*.5,X1=x0+s/2+Math.round(Math.cos(a)*d/q)*q,Y1=y0+s/2+Math.round(Math.sin(a)*d/q)*q,w1=q*(1+(h2(i,j,34)*6|0));/* one column of the picture, read again and again */x.drawImage(b.c,cl(X1-x0-h2(i,j,33)*q*5,0,s-2)|0,cl(Y1-y0,0,s-q-1)|0,1,q,X1|0,Y1|0,w1,q)}}
function draw(x,cv,D,W,H,pos,S,tear){
  if(!on||calm||!tear)return;x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;let n=0;
  for(const b of burns){if(n>2)break;const[X,Y]=pos(b.x,b.y);if(X<-80||Y<-80||X>W+80||Y>H+80)continue;n++;const k=cl(b.t/1.4,0,1);if(k>.5||h2(tick,b.x|0,5)<k*1.6)hurt(x,cv,D,W,H,b,X,Y,b.r*(.6+.4*k),k,S)}
  for(const q of nests){if(q.quiet||q.k<.06||n>2)continue;const[X,Y]=pos((q.hx+q.px)/2,(q.hy+q.py)/2);if(X<-130*S||Y<-130*S||X>W+130*S||Y>H+130*S)continue;n++;if(h2(tick>>2,q.hx|0,6)>.9)continue;hurt(x,cv,D,W,H,q,X,Y,118,q.k*.8,S,1)}x.restore()}
/* the slime that is in the picture, for rift.js */
const pools=v=>on?stains.concat(nests.map(n=>n.pud)).filter(p=>!(p.x<v[0]-330||p.x>v[2]+330||p.y<v[1]-330||p.y>v[3]+330)&&p.k>=0).map(p=>({u:p.u,w:p.f0.w,h:p.f0.h,x0:p.f0.x0,y0:p.f0.y0,q:C8,c:p.c,a:0,b:0,aw:p.f0.w,ah:p.f0.h,eye:p.own?[p.own.x+p.own.gx,p.own.y+p.own.gy,62]:null})):[];
return{begin,step,time,pools,burn,zap,stain,near,front,windows,/* where the walls lose their texture: [x,y,radius,how much] */get src(){return on?nests.filter(n=>!n.quiet).map(n=>[n.px,n.py,n.e.gone?190:270,n.e.gone?.34:.6]):[]},sparks,draw,get dbg(){return{nests,stains,burns,bolts,chips}}};
})();
