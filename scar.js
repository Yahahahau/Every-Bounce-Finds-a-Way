/* Places where the picture is damaged. Two kinds:
     a nest  where one of EyE's processes lives: a still black puddle on the rock, the picture around it copied over itself,
             and the nearest trap broken, so that you can see from afar that something is there
     a burn  where a shot of SPIT hit something: sparks, chips, and the spot stays wrong for a moment
   The damage is cut out of the finished frame, on the same slow tick as everything pixelated, and only for what is on screen. */
const Scar=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,Q=6,R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const BREAK={sp:1,saw:1,press:1,beam:1,spin:1,mine:1,hole:1};
let L=null,nests=[],burns=[],bolts=[],chips=[],tick=0,acc=0,on=false;
/* the puddle: squares of rock and floor around the closest piece of wall, darker and wider near it, with a few drips */
function puddle(n){
  const S=22,c=document.createElement('canvas');c.width=c.height=S*2;const g=c.getContext('2d'),sd=(n.hx*7+n.hy*13)|0,G=[];
  for(let j=0;j<S*2;j++)for(let i=0;i<S*2;i++){const x=(i-S+.5)*Q,y=(j-S+.5)*Q,X=n.px+x,Y=n.py+y;let v=0;if(openAt(L,X,Y)){const along=x*-n.ny+y*n.nx,out=x*n.nx+y*n.ny,w=1-(along/112)**2;if(w>0){const lump=.5+.5*Math.sin(along*.09+sd)+.35*Math.sin(along*.23+sd*2),drip=h2((along/12)|0,sd,3)>.8?34*h2((along/12)|0,sd,4):0;if(out>-8&&out<(9+15*lump)*w+drip*w)v=1}const a=Math.hypot(along,out-16);if(!v&&a<105&&h2(i,j,sd)>.985)v=1}G.push(v)}
  const at=(i,j)=>i<0||j<0||i>=S*2||j>=S*2?0:G[j*S*2+i];for(let j=0;j<S*2;j++)for(let i=0;i<S*2;i++)if(at(i,j)){g.fillStyle='#050507';g.fillRect(i,j,1,1)}else if((at(i-1,j)||at(i+1,j)||at(i,j-1)||at(i,j+1))&&openAt(L,n.px+(i-S+.5)*Q,n.py+(j-S+.5)*Q)){g.fillStyle='rgba(255,255,255,.34)';g.fillRect(i,j,1,1)}
  return{c,S}}
function wallNear(x,y){let best=null,bd=1e9;for(const e of L.edges){const u=(x-e.ax)*e.ux+(y-e.ay)*e.uy;if(u<20||u>e.l-20)continue;const d=(x-e.ax)*e.nx+(y-e.ay)*e.ny;if(d>-6&&d<bd&&d<260){bd=d;best={x:e.ax+e.ux*u,y:e.ay+e.uy*u,nx:e.nx,ny:e.ny}}}return best}
function begin(m,o){L=m;nests=[];burns=[];bolts=[];chips=[];on=!!o.live;for(const e of m.ents){e.off=0;e.bug=0}if(!on)return;
  for(const p of o.posts){const w=wallNear(p.x,p.y);if(!w)continue;const n={hx:p.x,hy:p.y,px:w.x,py:w.y,nx:w.nx,ny:w.ny,k:1,to:1,e:p,own:null};n.pud=puddle(n);
    if(o.eye){n.quiet=1;nests.push(n);continue}
    let bd=430;for(const e of m.ents){if(!BREAK[e.k]||e.bug)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd&&o.clear(p.x,p.y,e.x+(e.sx||0)*20,e.y+(e.sy||0)*20)){bd=d;n.own=e}}
    if(n.own){n.own.bug=1;n.own.off=.001;n.own.bt=R(0,9)}nests.push(n)}}
/* the clock of a broken trap: stuck on one moment, twitching now and then */
const time=e=>e.bt+(!calm&&h2(tick>>1,e.x|0,1)>.8?(h2(tick>>1,e.y|0,2)-.5)*.5:0);
/* a shot broke here. nx,ny: which way is out of the wall */
function burn(x,y,nx,ny){
  burns.push({x,y,t:2.6,r:R(58,78),cut:[]});if(burns.length>4)burns.shift();
  for(let i=0;i<5;i++)bolts.push({x,y,a:Math.atan2(ny,nx)+(i-2)*.72+R(-.2,.2),l:R(46,104),t:R(.22,.5),s:Math.random()*1e5|0});
  for(let i=0;i<22;i++){const a=Math.atan2(ny,nx)+R(-1.35,1.35),v=R(70,380);chips.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:R(.35,.95),s:[4,6,6,8,10][i%5],c:['#050507','#ff2850','#050507','#fff'][i%4],b:1})}}
function step(real){acc+=real*12;while(acc>=1){acc--;tick++}for(const n of nests){n.to=n.e.gone?0:1;n.k+=(n.to-n.k)*(1-Math.exp(-real*2.4));}for(const b of burns)b.t-=real;burns=burns.filter(b=>b.t>0);
  for(const b of bolts)b.t-=real;bolts=bolts.filter(b=>b.t>0);
  for(const c of chips){c.t-=real;c.vy+=620*real;const X=c.x+c.vx*real,Y=c.y+c.vy*real;if(!openAt(L,X,Y)){if(c.b&&Math.abs(c.vy)>60){if(openAt(L,X,c.y))c.vy*=-.42;else c.vx*=-.5;c.b=Math.random()<.6?1:0}else c.vx=c.vy=0}else{c.x=X;c.y=Y}}chips=chips.filter(c=>c.t>0)}
/* on the floor, under everything that moves */
function floor(x,v){if(!on)return;x.save();x.imageSmoothingEnabled=false;for(const n of nests){if(n.k<.03||n.px<v[0]-140||n.px>v[2]+140||n.py<v[1]-140||n.py>v[3]+140)continue;const S=n.pud.S;x.globalAlpha=n.k>.97?1:h2(tick,3,3)<n.k?n.k:0;x.drawImage(n.pud.c,n.px-S*Q,n.py-S*Q,S*2*Q,S*2*Q)}x.restore()}
/* sparks and chips, in the world */
function sparks(x){if(!bolts.length&&!chips.length)return;x.save();
  for(const[c,w]of[['#050507',10],['#ff2850',6],['#fff',3]]){x.fillStyle=c;for(const b of bolts){let X=b.x,Y=b.y,a=b.a;const n=b.l/7|0;for(let i=0;i<n;i++){a+=(h2(i,tick,b.s)-.5)*2.1;a+=(b.a-a)*.3;X+=Math.cos(a)*7;Y+=Math.sin(a)*7;if(h2(i,tick,b.s+7)>.9)continue;const z=w*(1-i/n*.55);x.fillRect(Math.round(X/3)*3-z/2,Math.round(Y/3)*3-z/2,z,z)}}}
  for(const c of chips){x.globalAlpha=cl(c.t*4,0,1);x.fillStyle=c.c;x.fillRect(Math.round(c.x/2)*2-c.s/2,Math.round(c.y/2)*2-c.s/2,c.s,c.s)}x.restore()}
/* a broken trap says so */
function label(x,v){if(!on)return;for(const n of nests){const e=n.own;if(!e||n.k<.4||e.x<v[0]||e.x>v[2]||e.y<v[1]||e.y>v[3])continue;const X=e.x+(e.sx||0)*46,Y=e.y+(e.sy||0)*46;if(!calm&&h2(tick>>2,e.x|0,9)>.86)continue;x.save();x.font='700 13px ui-monospace,Menlo,Consolas,monospace';x.textAlign='center';x.textBaseline='middle';for(let i=calm?0:2;i>=0;i--){const a=X+i*9,b=Y-i*8;x.fillStyle='#050507';x.fillRect(a-47,b-13,94,26);x.fillStyle=i?'#fff':'#ff2850';x.fillRect(a-44,b-10,88,20)}x.fillStyle='#fff';x.fillText((e.k==='sp'?'SPIKE':e.k==='beam'?'LASER':e.k.toUpperCase())+' ERR',X,Y+1);x.restore()}}
/* the picture itself: a square around the place is kept for two or three ticks and laid back wrong. pos turns world into screen */
const mk=()=>{const c=document.createElement('canvas');return{c,g:c.getContext('2d',{alpha:false})}};
function hurt(x,cv,D,W,H,z,X,Y,r,k,S,cascade){
  const s=r*2*S*D|0,x0=(X-r*S)*D|0,y0=(Y-r*S)*D|0;if(x0+s<0||y0+s<0||x0>cv.width||y0>cv.height||s<8)return;const b=z.buf||(z.buf=mk());
  if(z.tk===undefined||tick-z.tk>=z.keep||b.c.width!==s){z.tk=tick;z.keep=1+(Math.random()*3|0);if(b.c.width!==s)b.c.width=b.c.height=s;b.g.fillStyle='#050507';b.g.fillRect(0,0,s,s);b.g.drawImage(cv,x0,y0,s,s,0,0,s,s);const A=z.cut=[];
    for(let i=0,n=3+k*7|0;i<n;i++){const h=R(.02,.09),w=R(.25,.8),u=R(0,1-w),v=R(.08,.9-h);A.push([u,v,w,h,u+R(-.2,.2)*k,v+(Math.random()<.2?R(-.06,.06):0)])}
    if(cascade&&Math.random()<.75){const w=R(.26,.38),h=R(.16,.26),u=R(.1,.6),v=R(.1,.6),dx=R(.028,.05)*(Math.random()<.5?-1:1),dy=R(.028,.05);for(let i=1;i<7;i++)A.push([u,v,w,h,u+dx*i,v+dy*i,1])}}
  const p=(a)=>Math.round(a*s);for(const[u,v,w,h,a,c,f]of z.cut){const X1=x0+p(a),Y1=y0+p(c),w1=Math.max(2,p(w)),h1=Math.max(2,p(h));if(f){x.fillStyle='#050507';x.fillRect(X1-2*D,Y1-2*D,w1+4*D,h1+4*D)}x.drawImage(b.c,p(u),p(v),w1,h1,X1,Y1,w1,h1)}
  const q=Math.max(3,Q*S*D|0);for(let i=0,n=5+k*12|0;i<n;i++){const j=tick>>1,a=h2(i,j,31)*TAU,d=h2(i,j,32)*s*.5;x.fillStyle=['#050507','#fff','#050507','#ff2850'][h2(i,j,33)*3.2|0];x.fillRect(x0+s/2+Math.round(Math.cos(a)*d/q)*q,y0+s/2+Math.round(Math.sin(a)*d/q)*q,q*(1+(h2(i,j,34)*4|0)),q)}}
function draw(x,cv,D,W,H,pos,S,tear){
  if(!on||calm||!tear)return;x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;let n=0;
  for(const b of burns){if(n>2)break;const[X,Y]=pos(b.x,b.y);if(X<-80||Y<-80||X>W+80||Y>H+80)continue;n++;const k=cl(b.t/1.4,0,1);if(k>.5||h2(tick,b.x|0,5)<k*1.6)hurt(x,cv,D,W,H,b,X,Y,b.r*(.6+.4*k),k,S)}
  for(const q of nests){if(q.quiet||q.k<.06||n>2)continue;const[X,Y]=pos((q.hx+q.px)/2,(q.hy+q.py)/2);if(X<-130*S||Y<-130*S||X>W+130*S||Y>H+130*S)continue;n++;if(h2(tick>>2,q.hx|0,6)>.9)continue;hurt(x,cv,D,W,H,q,X,Y,118,q.k*.8,S,1)}x.restore()}
return{begin,step,time,burn,floor,sparks,label,draw,get dbg(){return{nests,burns,bolts,chips}}};
})();
