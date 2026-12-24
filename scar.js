/* Places where the picture is damaged. Two kinds:
     a nest  where one of EyE's processes lives: a piece of EyE's own slime with its eyes in it, the picture around it copied over itself,
             the nearest trap broken, walls without texture. Deleting the process shuts the eyes; everything else stays
     a burn  where a shot of SPIT hit something: sparks, chips, and the spot stays wrong for a moment
   The damage is cut out of the finished frame, on the same slow tick as everything pixelated, and only for what is on screen. */
const Scar=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,Q=6,R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const BREAK={sp:1,saw:1,press:1,beam:1,spin:1,mine:1,hole:1};
let L=null,nests=[],stains=[],burns=[],bolts=[],chips=[],tick=0,acc=0,on=false;
/* the slime: a piece of EyE itself, the very same stuff drawn by the very same rule (EyE.ooze), only that here it has nowhere to go.
   How far every square is from the spot is measured along the corridor, so it hugs the walls and creeps into the corners like the flood does */
const N=44,C8=8;
function pool(px,py,F){
  const i0=Math.floor(px/C8)-N/2,j0=Math.floor(py/C8)-N/2,n=N*N,air=new Uint8Array(n),wd=new Float32Array(n).fill(1e3),D=new Float32Array(n).fill(1e6),G=new Float32Array(n);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)air[j*N+i]=openAt(L,(i0+i+.5)*C8,(j0+j+.5)*C8)?1:0;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;for(const o of[i?-1:0,i<N-1?1:0,j?-N:0,j<N-1?N:0])if(air[k+o]!==air[k])wd[k]=4}
  const rel=(k,o,c)=>{if(wd[o]+c<wd[k])wd[k]=wd[o]+c};for(let j=1;j<N;j++)for(let i=1;i<N;i++){const k=j*N+i;rel(k,k-1,8);rel(k,k-N,8);rel(k,k-N-1,11.3)}for(let j=N-2;j>=0;j--)for(let i=N-2;i>=0;i--){const k=j*N+i;rel(k,k+1,8);rel(k,k+N,8);rel(k,k+N+1,11.3)}
  const q=[(N/2)*N+N/2];D[q[0]]=0;for(let m=0;m<q.length;m++){const k=q[m],i=k%N,j=k/N|0;for(const[a,b,c]of[[1,0,8],[-1,0,8],[0,1,8],[0,-1,8],[1,1,11.3],[-1,1,11.3],[1,-1,11.3],[-1,-1,11.3]]){const I=i+a,J=j+b;if(I<0||J<0||I>=N||J>=N)continue;const o=J*N+I,d=D[k]+c*(air[o]?1:2.3);if(d<D[o]-.01&&d<260){D[o]=d;q.push(o)}}}
  for(let k=0;k<n;k++){const u=Math.max(0,1-wd[k]/60);G[k]=air[k]?D[k]-96*u*u:D[k]-96+wd[k]*1.2}
  const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N);
  /* a few eyes where it is thick */
  const E=[];for(let t=0;t<260&&E.length<3;t++){const k=h2(t,i0,j0)*n|0,i=k%N,j=k/N|0,r=E.length?h2(t,3,i0)*8+15:30;if(G[k]>F-r*.55||!air[k]&&wd[k]>14)continue;const X=(i0+i+.5)*C8,Y=(j0+j+.5)*C8;if(E.some(e=>Math.hypot(e.x-X,e.y-Y)<(e.r+r)*.95))continue;E.push({x:X,y:Y,r,s:t})}
  return{i0,j0,G,F,f:-150,c,g,im,u:new Uint32Array(im.data.buffer),k:-9,E,x:px,y:py}}
function wallNear(x,y){let best=null,bd=1e9;for(const e of L.edges){const u=(x-e.ax)*e.ux+(y-e.ay)*e.uy;if(u<20||u>e.l-20)continue;const d=(x-e.ax)*e.nx+(y-e.ay)*e.ny;if(d>-6&&d<bd&&d<260){bd=d;best={x:e.ax+e.ux*u,y:e.ay+e.uy*u,nx:e.nx,ny:e.ny}}}return best}
function begin(m,o){L=m;nests=[];stains=[];burns=[];bolts=[];chips=[];on=!!o.live;for(const e of m.ents){e.off=0;e.bug=0}if(!on)return;
  for(const p of o.posts){const w=wallNear(p.x,p.y);if(!w)continue;const n={hx:p.x,hy:p.y,px:w.x,py:w.y,nx:w.nx,ny:w.ny,k:1,to:1,e:p,own:null};n.pud=pool(w.x+w.nx*6,w.y+w.ny*6,58);n.pud.f=58;
    if(o.eye){n.quiet=1;nests.push(n);continue}
    let bd=430;for(const e of m.ents){if(!BREAK[e.k]||e.bug)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd&&o.clear(p.x,p.y,e.x+(e.sx||0)*20,e.y+(e.sy||0)*20)){bd=d;n.own=e}}
    if(n.own){n.own.bug=1;n.own.off=.001;n.own.bt=R(0,9)}nests.push(n)}}
/* the clock of a broken trap: stuck on one moment, twitching now and then */
const time=e=>e.bt+(!calm&&h2(tick>>1,e.x|0,1)>.8?(h2(tick>>1,e.y|0,2)-.5)*.5:0);
/* what stays behind for good: where one was deleted (big) or where a shot of slime hit (small) */
function stain(x,y,F=30){if(!on)return;const w=wallNear(x,y)||{x,y,nx:0,ny:0};if(stains.concat(nests.map(n=>n.pud)).some(p=>Math.hypot(p.x-w.x,p.y-w.y)<70&&p.F>=F))return;stains.push(Object.assign(pool(w.x+w.nx*4,w.y+w.ny*4,F),{dead:1}));if(stains.length>14)stains.splice(Math.max(0,stains.findIndex(p=>p.F<20)),1)}
/* how broken the place is, 0 to 1: the sound of a bounce asks */
const near=(x,y)=>{let v=0;for(const n of nests)v=Math.max(v,1-Math.hypot(n.hx-x,n.hy-y)/230);return cl(v*1.3,0,1)*(on?1:0)};
/* a shot broke here. nx,ny: which way is out of the wall */
function burn(x,y,nx,ny){stain(x,y,12);
  burns.push({x,y,t:2.6,r:R(58,78),cut:[]});if(burns.length>4)burns.shift();
  for(let i=0;i<5;i++)bolts.push({x,y,a:Math.atan2(ny,nx)+(i-2)*.72+R(-.2,.2),l:R(46,104),t:R(.22,.5),s:Math.random()*1e5|0});
  for(let i=0;i<22;i++){const a=Math.atan2(ny,nx)+R(-1.35,1.35),v=R(70,380);chips.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:R(.35,.95),s:[4,6,6,8,10][i%5],c:['#050507','#ff2850','#050507','#fff'][i%4],b:1})}}
function step(real){acc+=real*12;while(acc>=1){acc--;tick++}for(const n of nests){if(n.e.gone&&!n.left){n.left=1;stain(n.e.x,n.e.y,34)}n.to=n.e.gone?.62:1;n.k+=(n.to-n.k)*(1-Math.exp(-real*2.4));}for(const b of burns)b.t-=real;burns=burns.filter(b=>b.t>0);
  for(const b of bolts)b.t-=real;bolts=bolts.filter(b=>b.t>0);for(const p of stains)p.f+=(p.F-p.f)*(1-Math.exp(-real*2.6));
  for(const c of chips){c.t-=real;c.vy+=620*real;const X=c.x+c.vx*real,Y=c.y+c.vy*real;if(!openAt(L,X,Y)){if(c.b&&Math.abs(c.vy)>60){if(openAt(L,X,c.y))c.vy*=-.42;else c.vx*=-.5;c.b=Math.random()<.6?1:0}else c.vx=c.vy=0}else{c.x=X;c.y=Y}}chips=chips.filter(c=>c.t>0)}
/* on the floor, under everything that moves. rim: a colour for its edge where black would not show */
function wet(x,p,rim,alive,b){if(p.k!==tick){p.k=tick;EyE.ooze(p.u,N,N,p.G,p.f,p.i0,p.j0,tick,rim);p.g.putImageData(p.im,0,0)}
  x.drawImage(p.c,p.i0*C8,p.j0*C8,N*C8,N*C8);if(p.f<p.F*.7)return;
  for(const e of p.E){const T=tick/12*(.2+.1*h2(e.s,1,1))+h2(e.s,2,2)*7,f=T%1,X=b.x-e.x,Y=b.y-e.y,g=1+((Math.round(Math.atan2(Y,X)/TAU*8)%8)+8)%8,o=!alive?0:calm?3:f<.03||f>.96?0:f<.06||f>.93?1:f<.09?2:3,z=e.r*2.1;x.drawImage(EyE.look(o,o?g:0,alive?'#ffffff':'#8c8c94'),Math.round((e.x-z/2)/4)*4,Math.round((e.y-z/2)/4)*4,z,z)}}
function floor(x,v,b,rim){if(!on)return;x.save();x.imageSmoothingEnabled=false;const out=p=>p.x<v[0]-190||p.x>v[2]+190||p.y<v[1]-190||p.y>v[3]+190;for(const p of stains)if(!out(p))wet(x,p,rim,0,b);for(const n of nests)if(!out(n.pud))wet(x,n.pud,rim,!n.e.gone,b);x.restore()}
/* sparks and chips, in the world */
function sparks(x){if(!bolts.length&&!chips.length)return;x.save();
  for(const[c,w]of[['#050507',10],['#ff2850',6],['#fff',3]]){x.fillStyle=c;for(const b of bolts){let X=b.x,Y=b.y,a=b.a;const n=b.l/7|0;for(let i=0;i<n;i++){a+=(h2(i,tick,b.s)-.5)*2.1;a+=(b.a-a)*.3;X+=Math.cos(a)*7;Y+=Math.sin(a)*7;if(h2(i,tick,b.s+7)>.9)continue;const z=w*(1-i/n*.55);x.fillRect(Math.round(X/3)*3-z/2,Math.round(Y/3)*3-z/2,z,z)}}}
  for(const c of chips){x.globalAlpha=cl(c.t*4,0,1);x.fillStyle=c.c;x.fillRect(Math.round(c.x/2)*2-c.s/2,Math.round(c.y/2)*2-c.s/2,c.s,c.s)}x.restore()}
/* a broken trap says so */
function label(x,v){if(!on)return;for(const n of nests){const e=n.own;if(!e||e.x<v[0]||e.x>v[2]||e.y<v[1]||e.y>v[3])continue;const X=e.x+(e.sx||0)*46,Y=e.y+(e.sy||0)*46;if(!calm&&h2(tick>>2,e.x|0,9)>.86)continue;x.save();x.font='700 13px ui-monospace,Menlo,Consolas,monospace';x.textAlign='center';x.textBaseline='middle';for(let i=calm?0:2;i>=0;i--){const a=X+i*9,b=Y-i*8;x.fillStyle='#050507';x.fillRect(a-47,b-13,94,26);x.fillStyle=i?'#fff':'#ff2850';x.fillRect(a-44,b-10,88,20)}x.fillStyle='#fff';x.fillText((e.k==='sp'?'SPIKE':e.k==='beam'?'LASER':e.k.toUpperCase())+' ERR',X,Y+1);x.restore()}}
/* the picture itself: a square around the place is kept for two or three ticks and laid back wrong. pos turns world into screen */
/* besides the slipped strips, blocks of an older picture stay behind and are replaced one at a time */
function stale(x,cv,D,z,x0,y0,s,k){const M=9,q=Math.ceil(s/M),o=z.old||(z.old=mk());if(o.tk===undefined||tick-o.tk>=o.keep||o.c.width!==s){o.tk=tick;o.keep=10+(Math.random()*12|0);o.seed=Math.random()*1e5|0;if(o.c.width!==s)o.c.width=o.c.height=s;o.g.drawImage(z.buf.c,0,0)}
  const age=(tick-o.tk)/o.keep;for(let j=0;j<M;j++)for(let i=0;i<M;i++){const d=Math.hypot(i-4,j-4)/5.4;if(d>1||h2(i,j,o.seed)>k*(1.15-d*.7))continue;const due=.25+.75*h2(i>>1,j,o.seed+1);if(age>due)continue;const w=h2(j,o.seed,3),a=age*q*1.6,u=cl(i*q+(h2(i,j,o.seed+5)>.8?(h2(i,j,o.seed+6)*5-2.5|0)*q:0),0,s-q),v=cl(j*q,0,s-q);x.drawImage(o.c,u,v,q,q,x0+i*q+(w>.5?1:-1)*a*(w>.75||w<.25?1:.2)|0,y0+j*q+(w>.4&&w<.6?a:0)|0,q,q)}}
const mk=()=>{const c=document.createElement('canvas');return{c,g:c.getContext('2d',{alpha:false})}};
function hurt(x,cv,D,W,H,z,X,Y,r,k,S,cascade){
  const s=r*2*S*D|0,x0=(X-r*S)*D|0,y0=(Y-r*S)*D|0;if(x0+s<0||y0+s<0||x0>cv.width||y0>cv.height||s<8)return;const b=z.buf||(z.buf=mk());
  if(z.tk===undefined||tick-z.tk>=z.keep||b.c.width!==s){z.tk=tick;z.keep=2+(Math.random()*3|0);if(b.c.width!==s)b.c.width=b.c.height=s;b.g.fillStyle='#050507';b.g.fillRect(0,0,s,s);b.g.drawImage(cv,x0,y0,s,s,0,0,s,s);const A=z.cut=[];
    for(let i=0,n=3+k*7|0;i<n;i++){const h=R(.02,.09),w=R(.25,.8),u=R(0,1-w),v=R(.08,.9-h);A.push([u,v,w,h,u+R(-.2,.2)*k,v+(Math.random()<.2?R(-.06,.06):0)])}
    if(cascade&&Math.random()<.75){const w=R(.26,.38),h=R(.16,.26),u=R(.1,.6),v=R(.1,.6),dx=R(.028,.05)*(Math.random()<.5?-1:1),dy=R(.028,.05);for(let i=1;i<7;i++)A.push([u,v,w,h,u+dx*i,v+dy*i,1])}}
  stale(x,cv,D,z,x0,y0,s,k);
  const p=(a)=>Math.round(a*s);for(const[u,v,w,h,a,c,f]of z.cut){const X1=x0+p(a),Y1=y0+p(c),w1=Math.max(2,p(w)),h1=Math.max(2,p(h));if(f){x.fillStyle='#050507';x.fillRect(X1-2*D,Y1-2*D,w1+4*D,h1+4*D)}x.drawImage(b.c,p(u),p(v),w1,h1,X1,Y1,w1,h1)}
  const q=Math.max(3,Q*S*D|0);for(let i=0,n=5+k*12|0;i<n;i++){const j=tick>>1,a=h2(i,j,31)*TAU,d=h2(i,j,32)*s*.5;x.fillStyle=['#050507','#fff','#050507','#ff2850'][h2(i,j,33)*3.2|0];x.fillRect(x0+s/2+Math.round(Math.cos(a)*d/q)*q,y0+s/2+Math.round(Math.sin(a)*d/q)*q,q*(1+(h2(i,j,34)*4|0)),q)}}
function draw(x,cv,D,W,H,pos,S,tear){
  if(!on||calm||!tear)return;x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;let n=0;
  for(const b of burns){if(n>2)break;const[X,Y]=pos(b.x,b.y);if(X<-80||Y<-80||X>W+80||Y>H+80)continue;n++;const k=cl(b.t/1.4,0,1);if(k>.5||h2(tick,b.x|0,5)<k*1.6)hurt(x,cv,D,W,H,b,X,Y,b.r*(.6+.4*k),k,S)}
  for(const q of nests){if(q.quiet||q.k<.06||n>2)continue;const[X,Y]=pos((q.hx+q.px)/2,(q.hy+q.py)/2);if(X<-130*S||Y<-130*S||X>W+130*S||Y>H+130*S)continue;n++;if(h2(tick>>2,q.hx|0,6)>.9)continue;hurt(x,cv,D,W,H,q,X,Y,118,q.k*.8,S,1)}x.restore()}
return{begin,step,time,burn,stain,near,floor,/* where the walls lose their texture: [x,y,radius,how much] */get src(){return on?nests.filter(n=>!n.quiet).map(n=>[n.px,n.py,n.e.gone?190:270,n.e.gone?.34:.6]):[]},sparks,label,draw,get dbg(){return{nests,stains,burns,bolts,chips}}};
})();
