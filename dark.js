/* Light in the dark, and the shadows it throws. Real ones: from every lamp the eye of the light looks round, and what it cannot see stays black.
     WALLS    the same rounded outline that is drawn (game.js, wallPath), a hair's breadth inside the rock. So a shadow begins exactly where a wall ends, in the curves as well, and the line of the wall is lit
     THINGS   blades, spikes, doors: light goes in and lights them, and the shadow begins behind them
     EDGES    the flame is small, so an edge is sharp close to what throws it and a little softer further away, as it is with a real flame
     FALLOFF  how light gets weaker lies in a picture of its own, made once, with a grain finer than the eye: no rings
     Dark.seg(L,X,Y,R,t)      everything near a light that stops it, as lines [x0,y0,x1,y1, 1: goes on before, 1: goes on after]
     Dark.shine({x,y,n,z,S,halo:{r,p,rot},beam:{r,p,a},shade:{x,y,r,k}})      a lamp that moves      Dark.stand(post,S,sig,p)   one that stands still: worked out once, then only put down
     Dark.glow(x,y,r,c,a)     something that burns by itself      Dark.warm(x,y,r,a)   the colour of a flame, only where there is light      Dark.line   a ray
     Dark.begin(...) … Dark.end(...)     one picture      Dark.quality = 'auto' | 'low' | 'high' | 'ultra'   how fine it is
     Nothing is ever read back from a canvas: who is in the light is worked out (night.js) */
const Dark=(()=>{
const TAU=Math.PI*2,PI=Math.PI,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
/* picture elements for all of it, points of the flame, the finest grain there may be, and how large the picture of a standing lamp is */const LEVEL={low:[.3e6,2,1,420],auto:[.85e6,4,1.8,760],high:[1.5e6,6,2.4,1100],ultra:[3.2e6,8,3,1500]};
const mk=()=>{const c=document.createElement('canvas');return{c,g:c.getContext('2d')}};
let M=null,B_=null,w=0,h=0,K=1,T_=[1,0,0,1,0,0],hot=[],tint=[],soft=[],quality='auto',lite=false;
/* ---------- what is in the way ---------- */
/* the walls of a maze as short straight pieces, curves and all. Made once for every maze */
const WALLS=new WeakMap(),IN=3.4;function walls(L){let W=WALLS.get(L);if(W)return W;W=[];const R=23,Q=5,N=5;for(const c of L.loops){const n=c.length,P=[];for(let i=0;i<n;i++){const z=c[(i+n-1)%n],a=c[i],b=c[(i+1)%n],d=Math.hypot(a[0]-z[0],a[1]-z[1]),e=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(a[0]-z[0])/d,uy=(a[1]-z[1])/d,vx=(b[0]-a[0])/e,vy=(b[1]-a[1])/e;
      for(let j=0;j<=N;j++){const t=j/N,m=1-t,q0=m*m*m,q1=3*m*m*t,q2=3*m*t*t,q3=t*t*t;/* the way it runs here, turned a quarter: out of the rock */let dx=ux*(1-t)+vx*t,dy=uy*(1-t)+vy*t;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;P.push([a[0]-ux*(R*q0+Q*q1)+vx*(Q*q2+R*q3)+dy*IN,a[1]-uy*(R*q0+Q*q1)+vy*(Q*q2+R*q3)-dx*IN])}}
    const m=P.length,at=W.length;for(let i=0;i<m;i++){const a=P[i],b=P[(i+1)%m],l=Math.hypot(b[0]-a[0],b[1]-a[1]);W.push({a,b,nx:-(b[1]-a[1])/(l||1),ny:(b[0]-a[0])/(l||1),x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),y0:Math.min(a[1],b[1]),y1:Math.max(a[1],b[1]),p:at+(i+m-1)%m,q:at+(i+1)%m,f:0})}}
  WALLS.set(L,W);return W}
/* the same outline to cut with */const ROOM=new WeakMap(),room=L=>{let p=ROOM.get(L);if(p)return p;const W=walls(L);p=new Path2D();let from=-1;W.forEach((e,i)=>{if(from<0){p.moveTo(...e.a);from=i}if(e.q===from){p.closePath();from=-1}else p.lineTo(...e.b)});ROOM.set(L,p);return p};
/* something round: the light goes through it and stops at its far side */
const round=(S,x,y,r,X,Y)=>{const dx=X-x,dy=Y-y,d=Math.hypot(dx,dy);if(d<r+1)return;const a=Math.atan2(dy,dx),q=Math.acos(r/d),n=7,s=(TAU-2*q)/n;let px=x+Math.cos(a+q)*r,py=y+Math.sin(a+q)*r;for(let i=1;i<=n;i++){const u=a+q+s*i,nx=x+Math.cos(u)*r,ny=y+Math.sin(u)*r;S.push([px,py,nx,ny,i>1?1:0,i<n?1:0]);px=nx;py=ny}};
function seg(L,X,Y,R,t,still){const S=[],W=walls(L),all=still==='all',on=e=>e.x1>X-R&&e.x0<X+R&&e.y1>Y-R&&e.y0<Y+R&&(all||(X-e.a[0])*e.nx+(Y-e.a[1])*e.ny>-7);
  /* every wall piece knows the one before it and the one after: where the next one turns away, the shadow begins */for(const e of W)e.f=on(e)?1:0;for(const e of W)if(e.f){const p=W[e.p],q=W[e.q];S.push([e.a[0],e.a[1],e.b[0],e.b[1],p.f?2:0,q.f?2:0,p.a[0],p.a[1],q.b[0],q.b[1]])}
  const box=(x,y,a,b)=>{if(Math.abs(x-X)>R+a||Math.abs(y-Y)>R+b||Math.abs(x-X)<a&&Math.abs(y-Y)<b)return;const l=x-a,r=x+a,u=y-b,d=y+b;if(all){S.push([l,u,r,u],[l,d,r,d],[l,u,l,d],[r,u,r,d]);return}if(Y>u)S.push([l,u,r,u,0,0]);if(Y<d)S.push([l,d,r,d,0,0]);if(X>l)S.push([l,u,l,d,0,0]);if(X<r)S.push([r,u,r,d,0,0])};
  for(const d of L.doors)if(d.open<.7&&!d.bars)box(d.x,d.y,d.hw,d.hh);
  for(const e of L.ents){if(e.k==='umb'){if(e.gone<=0)box(e.x,e.y,e.hw-3,e.hh);continue}if(still||Math.abs(e.x-X)>R+220||Math.abs(e.y-Y)>R+220||e.off>=1)continue;
    if(e.k==='saw'){const[a,b]=sawAt(e,t);if(Math.abs(a-X)<R&&Math.abs(b-Y)<R)round(S,a,b,e.r*.95,X,Y)}else if(e.k==='mine'){const[a,b]=mineAt(e,t);if(Math.abs(a-X)<R&&Math.abs(b-Y)<R)round(S,a,b,e.r*.84,X,Y)}
    else if(e.k==='sp'){const q=e.per?popOut(e,t):1,n=Math.max(2,Math.round(e.len/27)),c=e.len/n,z=e.h*q;if(z>6)for(let i=0;i<n;i++){const a=-e.len/2+i*c,m=a+c/2,f=z*(i%2?1:.86),px=e.x+e.dx*m+e.sx*f,py=e.y+e.dy*m+e.sy*f;/* of each point only the side that looks away */for(const[u,s]of[[a,-1],[a+c,1]]){const bx=e.x+e.dx*u,by=e.y+e.dy*u,vx=px-bx,vy=py-by;let nx=-vy,ny=vx;if((nx*e.dx+ny*e.dy)*s<0){nx=-nx;ny=-ny}if((X-bx)*nx+(Y-by)*ny<0)S.push([bx,by,px,py,0,0])}}}
    else if(e.k==='press'){const o=pressOut(e,t)*e.full,sx=-e.nx*e.side,sy=-e.ny*e.side;box(e.x+sx*o/2,e.y+sy*o/2,Math.abs(sx)*o/2+Math.abs(e.dx)*e.w/2,Math.abs(sy)*o/2+Math.abs(e.dy)*e.w/2)}}
  return S}
/* ---------- looking round ----------
   the corners are sorted by their angle; a line can only hide those that lie between its own two ends, so only those are asked */
let A=new Float64Array(4096),V=new Float64Array(4096),I_=new Int32Array(4096);const EPS=.0004;
function look(px,py,S,R){let n=0;const need=S.length*6+60;if(A.length<need){A=new Float64Array(need*2);V=new Float64Array(need*2);I_=new Int32Array(need*2)}const put=a=>{A[n++]=a>PI?a-TAU:a<-PI?a+TAU:a},E=[],far=R*1.06;
  for(const s of S){const ax=s[0]-px,ay=s[1]-py,bx=s[2]-px,by=s[3]-py,a=Math.atan2(ay,ax),b=Math.atan2(by,bx);let d=b-a;if(d>PI)d-=TAU;else if(d<-PI)d+=TAU;if(Math.abs(d)<1e-7)continue;let p=s[4],q=s[5];
    if(s.length>6){/* a wall: seen only from the open side, and by every point of the flame for itself */if(ax*by-ay*bx<=0)continue;if(p){const u=s[6]-px,v=s[7]-py;p=u*ay-v*ax>0}if(q){const u=s[8]-px,v=s[9]-py;q=bx*v-by*u>0}}
    E.push(ax,ay,bx-ax,by-ay,d>0?a:b,Math.abs(d));put(a);if(!p){put(a-EPS);put(a+EPS)}if(!q){put(b);put(b-EPS);put(b+EPS)}}
  for(let i=0;i<24;i++)put(-PI+(i+.5)*TAU/24);const Q=A.subarray(0,n);Q.sort();V.fill(far,0,n);I_.fill(-1,0,n);
  const from=v=>{let l=0,r=n;while(l<r){const m=l+r>>1;if(Q[m]<v)l=m+1;else r=m}return l};
  for(let i=0;i<E.length;i+=6){const wx=E[i],wy=E[i+1],ex=E[i+2],ey=E[i+3],c=wx*ey-wy*ex,lo=E[i+4]-1e-6,hi=lo+E[i+5]+2e-6,go=(u,v)=>{for(let j=from(u);j<n&&Q[j]<=v;j++){const d=Math.cos(Q[j])*ey-Math.sin(Q[j])*ex;if(d<1e-9&&d>-1e-9)continue;const t=c/d;if(t>0&&t<V[j]){V[j]=t;I_[j]=i}}};if(hi>PI){go(lo,PI);go(-PI,hi-TAU)}else if(lo<-PI){go(lo+TAU,PI);go(-PI,hi)}else go(lo,hi)}
  return n}
/* only the corners: what lies in the middle of one straight piece adds nothing */
const path=(px,py,n)=>{const p=new Path2D();let k=0;for(let i=0;i<n;i++){const h=I_[i];if(h>=0&&h===I_[(i+n-1)%n]&&h===I_[(i+1)%n])continue;const x=px+Math.cos(A[i])*V[i],y=py+Math.sin(A[i])*V[i];k++?p.lineTo(x,y):p.moveTo(x,y)}p.closePath();return p};
function cast(x,y,dx,dy,S,max=3000){let m=max;for(const s of S){const ex=s[2]-s[0],ey=s[3]-s[1],d=dx*ey-dy*ex;if(Math.abs(d)<1e-9)continue;const wx=s[0]-x,wy=s[1]-y,t=(wx*ey-wy*ex)/d,u=(wx*dy-wy*dx)/d;if(t>.5&&t<m&&u>=0&&u<=1)m=t}return m}
/* ---------- how light falls off ----------
   HALO   all round, weaker with the square of the way      BEAM  a cone with a bright heart, a soft rim and the flaws of old glass */
let HALO=null,BEAM=null;const grain=()=>Math.random()+Math.random()-1;
function textures(){if(HALO)return;const pic=(W,H,f)=>{const q=mk();q.c.width=W;q.c.height=H;const im=q.g.createImageData(W,H),D=im.data;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){D[i]=D[i+1]=D[i+2]=255;const v=f(x+.5,y+.5)*255;D[i+3]=v<=0?0:cl(Math.round(v+grain()*.9),0,255)}q.g.putImageData(im,0,0);return q.c};
  const fall=u=>u>=1?0:(1-u*u)**2/(1+1.5*u*u),N=440;
  HALO=pic(N,N,(x,y)=>{const X=(x/N-.5)*2,Y=(y/N-.5)*2,u=Math.hypot(X,Y);if(u>=1)return 0;return fall(u)*1.34});
  /* x: from the lamp to the end of the beam, y: across; the angle is real */const BW=560,BH=720;BEAM=pic(BW,BH,(x,y)=>{const X=x/BW,Y=(y/BH-.5)*1.3,u=Math.hypot(X,Y),a=Math.abs(Math.atan2(Y,X));if(u>=1||a>.68)return 0;const s=Math.atan2(Y,X);return 1.42*(1-u*u)**1.15/(1+.7*u*u)*(1-ss(.5,.66,a))*(1-.3*(a/.6)**2)*(1+.05*Math.sin(s*31+1)+.04*Math.sin(s*57))*ss(0,.03,u)})}
/* ---------- painting it ---------- */
const lv=()=>LEVEL[lite&&quality==='auto'?'low':quality]||LEVEL.auto;
function size(W,H,D){const q=lv();K=Math.min(D,q[2],Math.sqrt(q[0]/(W*H)));return q}
function begin(W,H,ox,oy,S,D=1,low=false){lite=low;textures();M=M||mk();size(W,H,D);w=Math.ceil(W*K);h=Math.ceil(H*K);for(const q of[M])if(q.c.width!==w||q.c.height!==h){q.c.width=w;q.c.height=h}T_=[S*K,0,0,S*K,ox*K,oy*K];hot=[];tint=[];soft=[];const g=M.g;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter'}
const fresh=q=>{const g=q.g;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,q.c.width,q.c.height);return g};
/* what the lamp can see, white. The flame is a few points close together, and every one sees a little more on one side and a little less on the other */
function sees(g,q,n,T){g.setTransform(...T);g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,255,255,${(1/n+.002).toFixed(4)})`;const z=n>1?q.z||1.9:0;for(let i=0;i<n;i++){const a=i/n*TAU+.4,x=q.x+Math.cos(a)*z,y=q.y+Math.sin(a)*z;g.fill(path(x,y,look(x,y,q.S,q.r)));}
  /* whoever carries it stands in the way himself: a light shadow that fades */const o=q.shade;if(o&&o.k>0){const d=Math.hypot(o.x-q.x,o.y-q.y);if(d>o.r+1){g.globalCompositeOperation='destination-out';const m=Math.max(3,n),y_=z*.34,F=q.r,f=g.createRadialGradient(q.x,q.y,d,q.x,q.y,Math.max(d+1,F*.95));f.addColorStop(0,`rgba(0,0,0,${o.k/m*1.25})`);f.addColorStop(.5,`rgba(0,0,0,${o.k/m*.8})`);f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;for(let i=0;i<m;i++){const s=i/m*TAU+.4,X=q.x+Math.cos(s)*y_,Y=q.y+Math.sin(s)*y_,D=Math.hypot(o.x-X,o.y-Y),a=Math.atan2(o.y-Y,o.x-X),b=Math.asin(Math.min(.95,o.r/D)),l=Math.sqrt(D*D-o.r*o.r);g.beginPath();g.moveTo(X+Math.cos(a-b)*l,Y+Math.sin(a-b)*l);g.lineTo(X+Math.cos(a-b)*F*1.1,Y+Math.sin(a-b)*F*1.1);g.lineTo(X+Math.cos(a+b)*F*1.1,Y+Math.sin(a+b)*F*1.1);g.lineTo(X+Math.cos(a+b)*l,Y+Math.sin(a+b)*l);/* round its far side */g.arc(o.x,o.y,o.r,a+PI/2+b,a-PI/2-b,true);g.closePath();g.fill()}}}}
const stamp=(g,pic,x,y,rot,T,f)=>{g.setTransform(...T);g.translate(x,y);g.rotate(rot);f(pic)};
/* the first light of a picture: it is painted straight into it. With a beam the same view is taken twice: once for the cone, once for what is left about the lamp */
function shine(q){const n=lv()[1],g=M.g,hl=q.halo,bm=q.beam;sees(g,q,n,T_);let b=null;
  if(bm&&bm.p>.01){B_=B_||mk();if(B_.c.width!==w||B_.c.height!==h){B_.c.width=w;B_.c.height=h}b=B_.g;b.setTransform(1,0,0,1,0,0);b.globalAlpha=1;b.globalCompositeOperation='copy';b.drawImage(M.c,0,0);b.globalCompositeOperation='destination-in';b.globalAlpha=cl(bm.p);stamp(b,BEAM,q.x,q.y,bm.a,T_,p=>b.drawImage(p,0,-.65*bm.r,bm.r,1.3*bm.r))}
  g.globalCompositeOperation='destination-in';g.globalAlpha=cl(hl.p);stamp(g,HALO,q.x,q.y,0,T_,p=>g.drawImage(p,-hl.r,-hl.r,hl.r*2,hl.r*2));g.globalAlpha=1;g.globalCompositeOperation='lighter';if(b){g.setTransform(1,0,0,1,0,0);g.drawImage(B_.c,0,0)}}
/* a lamp that stands still: its light is a little picture that stays good until a door moves or the picture gets much finer */
function stand(o,x,y,r,S,sig,p){const k=Math.min(T_[0],lv()[3]/(r*2));let c=o.pic;if(!c||c.sig!==sig||k>c.k*1.25||k<c.k*.6){const Q=c&&c.q||mk(),N=Math.ceil(r*2*k);if(Q.c.width!==N){Q.c.width=N;Q.c.height=N}const g=fresh(Q),T=[k,0,0,k,(r-x)*k,(r-y)*k],L_=typeof S==='function'?S():S;sees(g,{x,y,r,S:L_,z:1.9},Math.min(6,lv()[1]),T);g.globalCompositeOperation='destination-in';stamp(g,HALO,x,y,.3,T,q=>g.drawImage(q,-r,-r,r*2,r*2));c=o.pic={q:Q,k,sig}}
  const m=M.g;m.globalCompositeOperation='lighter';m.globalAlpha=cl(p);m.setTransform(...T_);m.drawImage(c.q.c,x-r,y-r,r*2,r*2);m.globalAlpha=1}
/* the round glow: one little picture for every colour, smooth and with a grain, used over and over */
const SP=new Map();function sprite(c){let s=SP.get(c);if(s)return s;const q=mk(),N=128;q.c.width=q.c.height=N;const im=q.g.createImageData(N,N),D=im.data,C=c.split(';').map(v=>v.split(',').map(Number)),k=C.length-1;for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){const u=Math.hypot(x+.5-N/2,y+.5-N/2)/(N/2);if(u>=1)continue;const t=u*k,j=Math.min(k-1,t|0),f=k?t-j:0,a=C[Math.max(0,j)],b=C[Math.min(k,Math.max(0,j)+1)]||a;for(let z=0;z<3;z++)D[i+z]=a[z]+(b[z]-a[z])*f;const v=k?(1-u**3)**1.5:(1-u*u)**2/(1+2.2*u*u);D[i+3]=cl(Math.round(v*255+grain()),0,255)}q.g.putImageData(im,0,0);SP.set(c,s=q.c);return s}
function glow(x,y,r,c,a=1,lit=1){if(a<=.01)return;if(lit)soft.push([x,y,r,Math.min(1,a*lit)]);if(c)hot.push([x,y,r,c,a])}
/* near the flame it is gold, further off amber, and at the rim a dark red */const FIRE='255,186,92;255,156,62;240,112,38;176,58,26;120,34,24',warm=(x,y,r,a)=>tint.push([x,y,r,a]);
/* a ray of light between mirrors */const line=(P,wd,a)=>{const g=M.g;g.setTransform(...T_);g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=wd;g.lineCap='butt';g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
let NOISE=null;const noise=g=>{if(!NOISE){const q=mk(),N=96;q.c.width=q.c.height=N;const im=q.g.createImageData(N,N);for(let i=3;i<im.data.length;i+=4)im.data[i]=Math.random()*7;q.g.putImageData(im,0,0);NOISE=g.createPattern(q.c,'repeat')}return NOISE};
/* black over everything, the light taken out of it, and in the light a breath of its colour: a single picture laid over the game.
   room: the outline of the maze. What burns by itself stays inside it. keep: whoever carries the lamp has his own colours */
function end(x,D,W,H,level,{room=null,keep=null}={}){const d=M.g,put=(s,X,Y,r,a)=>{d.globalAlpha=cl(a);d.drawImage(s,X-r,Y-r,r*2,r*2)};
  if(soft.length){d.setTransform(...T_);d.globalCompositeOperation='lighter';const s=sprite('255,255,255');for(const q of soft)put(s,...q)}
  /* turned inside out: where there was light there is nothing now, and everywhere else it is black */d.setTransform(1,0,0,1,0,0);d.globalAlpha=1;d.globalCompositeOperation='source-out';const black=`rgba(4,4,12,${level})`;d.fillStyle=black;d.fillRect(0,0,w,h);if(lv()[2]>2){d.globalCompositeOperation='source-atop';d.fillStyle=noise(d);d.fillRect(0,0,w,h)}
  d.setTransform(...T_);d.globalCompositeOperation='destination-over';const s=sprite(FIRE);for(const[X,Y,r,a]of tint)put(s,X,Y,r,a*level);
  if(keep){d.globalCompositeOperation='destination-out';const q=sprite('0,0,0');for(let i=0;i<2;i++)put(q,...keep,1)}
  if(hot.length){d.globalCompositeOperation='lighter';for(const[X,Y,r,c,a]of hot)put(sprite(c),X,Y,r,a*.4*level)}d.globalAlpha=1;
  /* rock stays rock: whatever fell into it is painted over, along the true outline */if(room){d.globalCompositeOperation='source-over';d.fillStyle=black;d.fill(outside(room),'evenodd')}
  x.save();x.setTransform(D,0,0,D,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='medium';x.drawImage(M.c,0,0,w/K,h/K);x.restore()}
const OUT=new WeakMap(),outside=p=>{let o=OUT.get(p);if(!o){o=new Path2D();o.rect(-1e5,-1e5,2e5,2e5);o.addPath(p);OUT.set(p,o)}return o};
return{seg,room,look,cast,begin,shine,stand,glow,warm,line,end,sprite,walls,get quality(){return quality},set quality(v){quality=LEVEL[v]?v:'auto'},get mask(){return M},get size(){return[w,h,+K.toFixed(2)]}}})();
