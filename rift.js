/* Short circuits. One workshop for everything in the game that is broken: our window on the old desktop, traps whose data is damaged,
   the picture around EyE's slime, and the bars of the game when they come back.

     Rift.plan(e, box, o)                a way to break a picture: one to three kinds mixed, each with its own angle, strength and place. e: 0 to 1
     Rift.run(from, to, w, h, plan)      breaks it (two 2d contexts of small canvases)
     Rift.thing(g, key, x, y, r, paint)  something in the maze that is broken for good
     Rift.veil(...)                      the picture around slime
     Rift.arc(g, a, b, o)                a discharge in square pixels

   The rule for all of it: nothing is ever painted into a picture. Every pixel that is wrong is a pixel of the same picture from somewhere else,
   so a tear shows double images and never lines of one colour. */
const Rift=(()=>{
const TAU=Math.PI*2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),hit=p=>Math.random()<p;
const mk=(w,h,o)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return{c,g:c.getContext('2d',o)}},SOFT={willReadFrequently:true};

/* ---------- the kinds. Each one reads S and writes D, one number per pixel ---------- */
/* slices across the picture at any angle, every slice slid along itself. t: how far each of them */
function cut(S,D,w,h,p){const c=p.c,s=p.s,T=p.t,o=p.o;for(let y=0,i=0;y<h;y++){let u=y*s+o;for(let x=0;x<w;x++,i++,u+=c){const v=T[u|0];if(!v){D[i]=S[i];continue}const X=Math.round(x+s*v),Y=Math.round(y-c*v);D[i]=X<0||Y<0||X>=w||Y>=h?0:S[Y*w+X]}}}
/* red goes one way, blue the other. t: how far, for each slice; a b: which way */
function split(S,D,w,h,p){const c=p.c,s=p.s,T=p.t,o=p.o,a=p.a,b=p.b;for(let y=0,i=0;y<h;y++){let u=y*s+o;for(let x=0;x<w;x++,i++,u+=c){const v=T[u|0],q=S[i];if(!v){D[i]=q;continue}const dx=Math.round(a*v),dy=Math.round(b*v),X=x+dx,Y=y+dy,X2=x-dx,Y2=y-dy,r=X<0||Y<0||X>=w||Y>=h?0:S[Y*w+X],l=X2<0||Y2<0||X2>=w||Y2>=h?0:S[Y2*w+X2];D[i]=(r&255)|(q&0xff00)|(l&0xff0000)|((r|q|l)&0xff000000)}}}
/* the picture has lost its hold and rolls through its own frame */
function roll(S,D,w,h,p){D.set(S);const{x,y,w:W,h:H}=p.q,f=p.d|0;for(let j=0;j<H;j++){const k=((j+f)%H+H)%H;for(let i=x;i<x+W;i++)D[(y+j)*w+i]=S[(y+k)*w+i]}}
/* pieces that show another part of the memory: [x y w h from-x from-y, kind]. kind 0 as it is, 1 twice as large, 2 the wrong way round, 3 colours in the wrong order, 4 inside out */
function bits(S,D,w,h,p){D.set(S);for(const[x,y,W,H,a,b,k]of p.l)for(let j=0;j<H;j++){const Y=y+j;if(Y<0||Y>=h)continue;for(let i=0;i<W;i++){const X=x+i;if(X<0||X>=w)continue;const u=a+(k===1?i>>1:k===2?W-1-i:i),v=b+(k===1?j>>1:j);if(u<0||v<0||u>=w||v>=h)continue;const q=S[v*w+u];if(!(q>>>24))continue;D[Y*w+X]=k===3?(q&0xff000000)|(q&255)<<16|(q&0xff00)>>>8|(q&0xff0000)>>>8:k===4?q^0xffffff:q}}}
/* the mosaic: every block shows the average of what lies under it */
function tile(S,D,w,h,p){D.set(S);const n=p.n,{x,y,w:W,h:H}=p.q;for(let j=y;j<y+H;j+=n)for(let i=x;i<x+W;i+=n){let r=0,g=0,b=0,m=0;const X=Math.min(w,i+n),Y=Math.min(h,j+n);for(let v=Math.max(0,j);v<Y;v++)for(let u=Math.max(0,i);u<X;u++){const q=S[v*w+u];if(q>>>24){r+=q&255;g+=q>>8&255;b+=q>>16&255;m++}}const q=m*2<n*n?0:0xff000000|(b/m|0)<<16|(g/m|0)<<8|(r/m|0);for(let v=Math.max(0,j);v<Y;v++)for(let u=Math.max(0,i);u<X;u++)D[v*w+u]=q}}
/* copies of it lie behind it, each a step further and thinner than the one before */
function echo(S,D,w,h,p){const{dx,dy,n}=p;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let q=S[i];if(!(q>>>24))for(let k=1;k<=n;k++){if(k>1&&(x+y*(k&1?1:3)+k)%k)continue;const X=x-dx*k,Y=y-dy*k;if(X<0||Y<0||X>=w||Y>=h)break;const v=S[Y*w+X];if(v>>>24){q=v;break}}D[i]=q}}
/* one column (or row) is read again and again: its colours run on as lines. l: [row, height, from, length] */
function smear(S,D,w,h,p){D.set(S);for(const[y,H,x,n]of p.l)for(let j=y;j<y+H;j++){if(p.v){if(j<0||j>=w||x<0||x>=h)continue;const q=S[x*w+j];if(q>>>24)for(let i=Math.max(0,x),e=Math.min(h,x+n);i<e;i++)D[i*w+j]=q}else{if(j<0||j>=h||x<0||x>=w)continue;const q=S[j*w+x];if(q>>>24)for(let i=Math.max(0,x),e=Math.min(w,x+n);i<e;i++)D[j*w+i]=q}}}
/* rows that were never read: there is nothing there */
function gone(S,D,w,h,p){D.set(S);for(const[y,H,x,n]of p.l)for(let j=Math.max(0,y);j<Math.min(h,y+H);j++)D.fill(0,j*w+Math.max(0,x),j*w+Math.max(0,Math.min(w,x+n)))}

/* ---------- how they are set up. b: the box the thing fills, e: how strong ---------- */
const ends=(b,a)=>{const c=Math.cos(a),s=Math.sin(a),W=b.W,H=b.H;return{c:Math.abs(c)<1e-6?0:c,s:Math.abs(s)<1e-6?0:s,o:-Math.min(0,c*W)-Math.min(0,s*H)+.5,L:Math.ceil(Math.abs(c)*W+Math.abs(s)*H)+3}};
/* slices of very unequal thickness; neighbours often go the same way, and some stay where they are */
function slips(L,far,dens,u){const T=new Int16Array(L+2);let y=0,f=rnd(-far,far);while(y<L){const n=Tear.thick(Math.random,u);if(hit(.34))f=rnd(-far,far)*(hit(.16)?1.7:1);if(hit(dens))T.fill(Math.round(f+(hit(.25)?rnd(-.4,.4)*far:0)),y,Math.min(L,y+n));y+=n}return T}
/* the same, but only between two edges */
function band(L,v,m){const T=new Int16Array(L+2),n=Math.max(3,L*rnd(.08,.34)|0),y=rnd(L-n)|0;T.fill(Math.max(1,Math.round(v)),y,y+n);if(m)for(let i=0;i<m;i++){const k=Tear.thick(Math.random,1.4),a=rnd(L-k)|0;T.fill(Math.round(v*rnd(.6,1.8))||1,a,a+k)}return T}
const some=(b,e,m,M)=>{const l=[];for(let i=0,n=Math.round(rnd(m,M)*(.5+e));i<n;i++)l.push(i);return l},part=(b,a,c)=>{const w=cl(b.w*rnd(.3,1)|0,6,b.w),h=cl(b.h*rnd(a,c)|0,4,b.h);return{x:b.x+rnd(b.w-w)|0,y:b.y+rnd(b.h-h)|0,w,h}};
const KIND={
 rows:[3,(b,e)=>{const q=ends(b,Math.PI/2);return[cut,{...q,t:slips(q.L,3+b.w*.16*e,.3+.4*e,1)}]}],
 cols:[1.5,(b,e)=>{const q=ends(b,0);return[cut,{...q,t:slips(q.L,3+b.h*.24*e,.3+.35*e,1.3)}]}],
 slant:[3.4,(b,e)=>{const q=ends(b,rnd(TAU));return[cut,{...q,t:slips(q.L,3+b.w*.14*e,.34+.34*e,1.7)}]}],
 /* large splinters: two long cuts that cross */
 shard:[2,(b,e)=>{const a=rnd(TAU),f=k=>{const q=ends(b,a+k),T=new Int16Array(q.L+2);let y=rnd(q.L*.3)|0;while(y<q.L){const n=q.L*rnd(.12,.4)|0;T.fill(Math.round(rnd(-1,1)*(3+b.w*.1*e)),y,Math.min(q.L,y+n));y+=n+1}return[cut,{...q,t:T}]};return[f(0),f(rnd(.9,1.9))]}],
 split:[3,(b,e)=>{const q=ends(b,rnd(TAU)),a=rnd(TAU);return[split,{...q,t:hit(.35)?new Int16Array(q.L+2).fill(1+Math.round(rnd(.4,1)*(1+2.6*e))):band(q.L,1.4+4*e*rnd(.5,1),4*e),a:Math.cos(a),b:Math.sin(a)*.7}]}],
 wave:[1.2,(b,e)=>{const q=ends(b,hit(.7)?Math.PI/2:0),T=new Int16Array(q.L+2),f=rnd(.05,.24),p=rnd(TAU),A=1.5+6*e,g=rnd(.4,1.1);for(let i=0;i<T.length;i++)T[i]=Math.round(A*Math.sin(i*f+p)*Math.sin(i*f*g*.37+p*2));return[cut,{...q,t:T}]}],
 lean:[.9,(b,e)=>{const v=hit(.65),q=ends(b,v?Math.PI/2:0),T=new Int16Array(q.L+2),k=rnd(.1,.34)*e*(hit(.5)?1:-1),m=v?b.y+b.h/2:b.x+b.w/2;for(let i=0;i<T.length;i++)T[i]=Math.round((i-m)*k);return[cut,{...q,t:T}]}],
 /* every second line comes from another moment */
 lace:[1.5,(b,e)=>{const q=ends(b,hit(.75)?Math.PI/2:0),T=band(q.L,1,0),d=Math.round(2+9*e*rnd(.4,1)),n=hit(.6)?1:2;for(let i=0;i<T.length;i++)T[i]=T[i]?((i/n|0)&1?d:-d):0;return[cut,{...q,t:T}]}],
 bits:[2.6,(b,e)=>[bits,{l:some(b,e,3,11).map(()=>{const n=hit(.7)?8:4,W=n*(1+(rnd()*rnd()*5|0)),H=hit(.5)?4:n*(1+rnd(2)|0),s=v=>(v/4|0)*4;return[b.x+s(rnd(b.w-W/2)),b.y+s(rnd(b.h-H/2)),W,H,b.x+s(rnd(Math.max(4,b.w-W))),b.y+s(rnd(Math.max(4,b.h-H))),hit(.78)?0:2+rnd(2)|0]})}]],
 grow:[1.1,(b,e)=>{const l=[];for(let i=0;i<1+2*e;i++){const q=part(b,.14,.5);l.push([q.x,q.y,q.w,q.h,q.x+rnd(q.w/2)|0,q.y+rnd(q.h/2)|0,1])}return[bits,{l}]}],
 wrong:[1,(b,e)=>{const l=[];for(let i=0;i<1+2*e;i++){const q=part(b,.05,.24);l.push([q.x,q.y,q.w,q.h,q.x+(rnd(-9,9)|0),q.y,hit(.7)?3:4])}return[bits,{l}]}],
 flip:[.6,b=>{const q=part(b,.14,.5);return[bits,{l:[[q.x,q.y,q.w,q.h,q.x,q.y,2]]}]}],
 tile:[1.7,(b,e)=>[tile,{n:hit(.6)?3:hit(.6)?4:6,q:hit(.3)?b:part(b,.25,.7)}]],
 echo:[2.2,(b,e)=>{const a=rnd(TAU),d=3+rnd(3,9)*e;return[echo,{dx:Math.round(Math.cos(a)*d)||2,dy:Math.round(Math.sin(a)*d*.7),n:2+(e*3|0)}]}],
 smear:[2,(b,e)=>{const v=hit(.3),l=[],H=v?b.w:b.h,W=v?b.h:b.w;for(let i=0,n=3+9*e;i<n;i++){const k=Math.min(H,Tear.thick(Math.random,1));l.push([(v?b.x:b.y)+rnd(H-k)|0,k,(v?b.y:b.x)+rnd(W*.9)|0,W*rnd(.08,.5)|0])}return[smear,{l,v}]}],
 roll:[.8,(b,e)=>[roll,{q:{x:b.x,y:b.y,w:b.w,h:b.h},d:rnd(-1,1)*b.h*.5*e}]]},NAMES=Object.keys(KIND);
function plan(e,box,o={}){const b={...box,W:o.W,H:o.H},R=[],used={};let n=1+(hit(.35+.5*e)?1:0)+(hit(e*e*.75)?1:0);const not=o.not||[];
  while(n-->0){let sum=0;const L=NAMES.filter(k=>!used[k]&&!not.includes(k));for(const k of L)sum+=KIND[k][0];let r=rnd(sum),k=L[0];for(const q of L)if((r-=KIND[q][0])<=0){k=q;break}used[k]=1;const q=KIND[k][1](b,cl(e*rnd(.7,1.15),.08,1));if(Array.isArray(q[0]))R.push(...q);else R.push(q)}
  if(o.gone)R.push([gone,{l:some(b,1,o.gone*.5,o.gone).map(()=>{const k=Math.min(3,Tear.thick(Math.random,1)),w=hit(.4)?b.w:b.w*rnd(.2,.7)|0;return[b.y+rnd(b.h)|0,k,b.x+rnd(b.w-w)|0,w]})}]);
  return R}
/* a plan is carried out on two sheets that change places */
const SHEETS=new Map();
function run(from,to,w,h,ops){const im=from.getImageData(0,0,w,h);let A=new Uint32Array(im.data.buffer),q=SHEETS.get(w*4096+h);if(!q){if(SHEETS.size>24)SHEETS.clear();const m=new ImageData(w,h);q={m,u:new Uint32Array(m.data.buffer)};SHEETS.set(w*4096+h,q)}let B=q.u,a=im,b=q.m;for(const[f,p]of ops||[]){f(A,B,w,h,p);let t=A;A=B;B=t;t=a;a=b;b=t}to.putImageData(a,0,0);return A}

/* ---------- a discharge: a line broken in half again and again, in square pixels of size px ---------- */
function zig(a,b,f,n){let p=[a,b];for(let i=0;i<n;i++){const o=[p[0]];for(let j=1;j<p.length;j++){const[x0,y0]=p[j-1],[x1,y1]=p[j],l=Math.hypot(x1-x0,y1-y0)||1,e=rnd(-.5,.5)*l*f;o.push([(x0+x1)/2-(y1-y0)/l*e,(y0+y1)/2+(x1-x0)/l*e],p[j])}p=o}return p}
const trace=(a,b,o={})=>{const L=[zig(a,b,o.f||.6,o.n||5)];for(let i=0;i<(o.twigs??2);i++){const m=L[0][rnd(.2,.85)*L[0].length|0],q=rnd(TAU),l=Math.hypot(a[0]-b[0],a[1]-b[1])*rnd(.12,.34);L.push(zig(m,[m[0]+Math.cos(q)*l,m[1]+Math.sin(q)*l],.7,3))}return L};
const HOT=['#2b6bff','#8fe0ff','#ffffff'],HOT2=['#9fd0ff','#2f7bff','#0b2a8f'];
function arc(g,L,px,o={}){const C=o.light?HOT2:HOT;for(const[k,z]of o.thin?[[1,2],[2,1]]:[[0,4],[1,2.4],[2,1]]){g.fillStyle=C[k];g.globalAlpha=k?1:.34;L.forEach((p,n)=>{if(n&&!k)return;const s=Math.max(px,z*px*(n?.6:1)),h=s/2;for(let j=1;j<p.length;j++){const[x0,y0]=p[j-1],[x1,y1]=p[j],m=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/px));for(let i=0;i<m;i++)g.fillRect(Math.round((x0+(x1-x0)*i/m)/px)*px-h,Math.round((y0+(y1-y0)*i/m)/px)*px-h,s,s)}})}g.globalAlpha=1}

/* ---------- something that is broken for good ----------
   It is drawn small, broken, and put where it belongs in square pixels. It never looks whole: between two strikes rows are missing and the colours lie beside each other, so one look is enough to know it from one that works */
const THINGS=new WeakMap(),now=()=>performance.now()/1000;
function thing(g,key,x,y,r,paint,o={}){let q=THINGS.get(key);if(!q){const u=Math.max(3,r*1.32/150),n=Math.ceil(r*1.32/u)*2;q={u,n,a:mk(n,n,SOFT),b:mk(n,n),k:-1,p:0,z:[],s:rnd(9)};THINGS.set(key,q)}
  /* who has switched the tearing off sees one broken picture that holds still */const T=o.still?1e9:Math.floor((now()+q.s)*15),n=q.n,u=q.u;if(q.k!==T){q.k=T;const a=q.a.g;a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,n,n);a.setTransform(1/u,0,0,1/u,n/2-x/u,n/2-y/u);a.globalAlpha=1;paint(a);
    if(--q.p<=0){const m=n*.12|0,B={x:m,y:m,w:n-m*2,h:n-m*2};q.hard=!o.still&&hit(.3);q.p=q.hard?1+rnd(3)|0:2+rnd(5)|0;q.e=q.hard?rnd(.65,1):rnd(.22,.42);q.ops=[[split,{...ends({W:n,H:n},0),t:new Int16Array(Math.ceil(n)+6).fill(q.hard?3:hit(.5)?2:1),a:1,b:hit(.3)?.5:0}],...plan(q.e,B,{W:n,H:n,not:['roll','lean'],gone:n*.12})];q.al=q.hard?hit(.3)?.42:1:rnd(.7,.92)}
    const P=run(a,q.b.g,n,n,q.ops);/* current between two places of it */if(!o.still&&(q.hard&&hit(.8)||hit(.12))){const at=()=>{for(let i=0;i<40;i++){const j=rnd(n*n)|0;if(P[j]>>>24>90)return[x+(j%n-n/2)*u,y+((j/n|0)-n/2)*u]}return null},A=at(),C=at();if(A&&C){const d=Math.hypot(A[0]-C[0],A[1]-C[1]),l=Math.min(1,110/(d||1));q.z.push({L:trace(A,[A[0]+(C[0]-A[0])*l,A[1]+(C[1]-A[1])*l],{twigs:1,n:4}),t:1+rnd(2)|0})}}else q.z=q.z.filter(e=>--e.t>0)}
  g.save();g.imageSmoothingEnabled=false;g.globalAlpha=q.al;g.drawImage(q.b.c,x-n*u/2,y-n*u/2,n*u,n*u);g.globalAlpha=1;for(const e of q.z)arc(g,e.L,u*.67,{light:o.light,thin:true});g.restore()}

/* ---------- the picture around slime ----------
   EyE's slime is current without a wire. Close to it the picture falls into small blocks, rows of it lie beside their place, twice, or run on, and sparks jump over to the ball.
   pools: [{u,w,h: which squares are wet, x0,y0,q: where the first one lies and how large one is, c: the same as a canvas, a,b,aw,ah: the part of it that is not empty, eye: [x,y,r], if one sits in it}] */
const LP=2,BL=2.5;let lo=null,mo=null,ma=null,mb=null,tp=null,grain=null,strips=[],held=0,arcs=[],arcT=.4,near=0,vt=0,vk=-1,rim=[],best=null,shot=null;
const sized=(q,w,h)=>{if(q.c.width!==w||q.c.height!==h){q.c.width=w;q.c.height=h}return q.g};
/* places on the edge of the slime near the ball, and the nearest of all */
function look(pools,b){rim=[];best=null;let bd=1e9,seen=0;for(const p of pools){const R=Math.ceil(300/p.q),I=Math.floor((b[0]-p.x0)/p.q),J=Math.floor((b[1]-p.y0)/p.q);for(let j=Math.max(1,J-R);j<Math.min(p.h-1,J+R);j++)for(let i=Math.max(1,I-R);i<Math.min(p.w-1,I+R);i++){const k=j*p.w+i;if(!p.u[k]||p.u[k-1]&&p.u[k+1]&&p.u[k-p.w]&&p.u[k+p.w])continue;const x=p.x0+(i+.5)*p.q,y=p.y0+(j+.5)*p.q,d=Math.hypot(x-b[0],y-b[1]);if(d>300)continue;if(d<bd){bd=d;best=[x,y,d]}seen++;if(rim.length<14)rim.push([x,y,d]);else if(Math.random()*seen<14)rim[Math.random()*14|0]=[x,y,d]}}
  /* the nearer ones first */rim.sort((a,c)=>a[2]-c[2])}
function veil(x,cv,D,W,H,o){const{pools,ball:b,org,S,real,light}=o;if(calm||!pools.length){near=0;strips=[];arcs=[];shot=null;return}if(!lo){lo=mk(8,8);mo=mk(8,8);ma=mk(8,8);mb=mk(8,8);tp=mk(8,8);grain=[.78,.56,.38,.24,.13,.06].map(k=>{const c=mk(64,64),im=c.g.createImageData(64,64);for(let i=0;i<4096;i++)im.data[i*4+3]=hit(k)?255:0;c.g.putImageData(im,0,0);return c.c})}
  vt+=real;const k12=Math.floor(vt*12);if(k12!==vk){vk=k12;look(pools,b)}const want=best?cl(1-(best[2]-26)/185,0,1):0;near+=(want-near)*(1-Math.exp(-real*9));const at=(a,c)=>[org[0]+a*S,org[1]+c*S],[BX,BY]=at(b[0],b[1]),BRd=b[2]*S,C=LP*BL;
  /* the picture, small; and once more, as small as the blocks are large. The blocks lie on the maze, not on the glass, so they stay where they are when the camera moves. That is also why it is enough to read the picture
     two dozen times a second: in between it is only moved along with the maze */
  const w=Math.ceil(W/LP),h=Math.ceil(H/LP);if(!shot||(shot.t-=real)<=0||shot.w!==w||shot.h!==h||Math.abs(shot.S/S-1)>.004||Math.hypot(org[0]-shot.o[0],org[1]-shot.o[1])>90){shot={t:near>.3?.038:.07,w,h,S,o:[org[0],org[1]]};const lg=sized(lo,w,h);lg.imageSmoothingEnabled=true;lg.imageSmoothingQuality='medium';lg.drawImage(cv,0,0,cv.width,cv.height,0,0,W/LP,H/LP);
  shot.gx=((org[0]%C)+C)%C-C;shot.gy=((org[1]%C)+C)%C-C;shot.mw=Math.ceil(W/C)+2;shot.mh=Math.ceil(H/C)+2;const{gx,gy,mw,mh}=shot,mg=sized(mo,mw,mh),ag=sized(ma,mw,mh),bg=sized(mb,mw,mh);mg.globalCompositeOperation='copy';mg.imageSmoothingEnabled=true;mg.imageSmoothingQuality='medium';mg.drawImage(lo.c,-gx/C,-gy/C,w*LP/C,h*LP/C);
  ag.globalCompositeOperation='source-over';ag.clearRect(0,0,mw,mh);
  /* where: rings around the slime, thick with blocks at its edge and thinner further out; it reaches further when the ball is near */
  const reach=(3+5.5*near)*7*S/C,thin=near>.55?0:near>.2?1:2;for(let i=0;i<3;i++){const r=reach*[.34,.72,1.2][i];bg.globalCompositeOperation='source-over';bg.clearRect(0,0,mw,mh);bg.imageSmoothingEnabled=false;for(const p of pools){if(!(p.aw>0))continue;const[X,Y]=at(p.x0+p.a*p.q,p.y0+p.b*p.q),wd=p.aw*p.q*S/C,hd=p.ah*p.q*S/C;for(let a=0;a<8;a++)bg.drawImage(p.c,p.a,p.b,p.aw,p.ah,(X-gx)/C+Math.cos(a*TAU/8)*r,(Y-gy)/C+Math.sin(a*TAU/8)*r,wd,hd)}
    bg.globalCompositeOperation='destination-in';const P=bg.createPattern(grain[i+thin+(i>1?1:0)],'repeat'),j=(vk>>1)*7+i*23;bg.save();bg.translate(j%64,j*5%64);bg.fillStyle=P;bg.fillRect(-64,-64,mw+128,mh+128);bg.restore();ag.drawImage(mb.c,0,0)}
  /* never over the ball, and the eyes in the slime stay sharp */ag.globalCompositeOperation='destination-out';ag.fillStyle='#000';const clear=(X,Y,r)=>{ag.beginPath();ag.arc((X-gx)/C,(Y-gy)/C,r/C,0,TAU);ag.fill()};clear(BX,BY,BRd*1.35);for(const p of pools)if(p.eye)clear(...at(p.eye[0],p.eye[1]),p.eye[2]*S);mg.globalCompositeOperation='destination-in';mg.drawImage(ma.c,0,0);}
  const mx=org[0]-shot.o[0],my=org[1]-shot.o[1],{gx,gy,mw,mh}=shot;
  x.save();x.setTransform(D,0,0,D,0,0);x.imageSmoothingEnabled=false;x.drawImage(mo.c,gx+mx,gy+my,mw*C,mh*C);
  /* rows out of their place. They strike, and then they hold still or are gone for a moment */
  held-=real;if(held<=0){const rest=hit(.34-.22*near);held=rest?rnd(.05,.3-.16*near):rnd(.045,.13);strips=[];if(!rest&&rim.length)for(let i=0,n=1+Math.round(rnd(1,3.2)*(.35+near));i<n;i++){const q=rim[Math.min(rim.length-1,rnd()*rnd()*rim.length|0)],wd=rnd(50,130)*(.7+near*.8)*S*1.5,hd=rnd(16,58)*(.7+near*.6)*S*1.5,l=Math.min(1,44/(q[2]||1)),[X,Y]=at(q[0]+(b[0]-q[0])*l,q[1]+(b[1]-q[1])*l);/* a little to the side of the ball: there is more picture to be torn there than in the black */for(const s of Tear.clump(rnd(1e9)|0,X-wd/2,Y-hd/2,wd,hd,{cell:9,unit:LP*.9,fill:.38+.3*near,far:12+46*near}))strips.push({...s,x:Math.round(s.x/LP)*LP,y:Math.round(s.y/LP)*LP,w:Math.max(LP*2,Math.round(s.w/LP)*LP),h:Math.max(LP,Math.round(s.h/LP)*LP),dx:Math.round(s.dx/LP)*LP||LP*3})}if(strips.length>130)strips.length=130}
  if(strips.length){x.beginPath();x.rect(0,0,W,H);x.arc(BX,BY,BRd*1.22,0,TAU,true);x.clip('evenodd');for(const s of strips){const a=(s.x-mx)/LP,c=(s.y-my)/LP,e=s.w/LP,f=s.h/LP;if(a+e<1||c+f<1||a>w-1||c>h-1)continue;
      if(s.k<.58)x.drawImage(lo.c,a,c,e,f,s.x+s.dx,s.y+s.dy,s.w,s.h);/* the same once more, and a third time, thinner */
      else if(s.k<.74){x.drawImage(lo.c,a,c,e,f,s.x+s.dx,s.y,s.w,s.h);x.globalAlpha=.55;x.drawImage(lo.c,a,c,e,f,s.x-s.dx*.6,s.y+LP,s.w,s.h);x.globalAlpha=1}
      else if(s.k<.88){/* one column of it, drawn out */const d=Math.min(1,f);x.drawImage(lo.c,cl(a,0,w-1),c,1,f,s.x+(s.dx<0?-s.w*.5:0),s.y,s.w*1.3,s.h)}
      else if(!light){/* red on one side, blue on the other */const W_=Math.max(1,Math.ceil(e)),H_=Math.max(1,Math.ceil(f)),t=sized(tp,Math.max(tp.c.width,W_),Math.max(tp.c.height,H_));x.globalCompositeOperation='lighter';for(const[v,k]of[['#ff2a50',1],['#1fb4ff',-1]]){t.globalCompositeOperation='copy';t.drawImage(lo.c,a,c,e,f,0,0,e,f);t.globalCompositeOperation='multiply';t.fillStyle=v;t.fillRect(0,0,e,f);x.drawImage(tp.c,0,0,e,f,s.x+k*(3+5*near),s.y,s.w,s.h)}x.globalCompositeOperation='source-over'}
      else x.drawImage(lo.c,a,c,e/2,f/2,s.x+s.dx*.5,s.y,s.w,s.h)}}
  x.restore();
  /* sparks: along the edge from time to time, over to the ball when it is close */
  arcT-=real;if(arcT<=0&&rim.length&&near>.06){const to=best&&near>.42&&hit(.3+.6*near);arcT=rnd(.5,1.7)*(1.15-near);const q=to?best:rim[rnd(Math.min(6,rim.length))|0];let e;if(to){const a=Math.atan2(q[1]-b[1],q[0]-b[0])+rnd(-.5,.5);e={ball:a}}else{const q2=rim[rnd(rim.length)|0],d=Math.hypot(q2[0]-q[0],q2[1]-q[1])||1,l=Math.min(1,90/d);e={p:[q[0]+(q2[0]-q[0])*l,q[1]+(q2[1]-q[1])*l]}}arcs.push({a:[q[0],q[1]],...e,t:rnd(.1,.26),k:-1});if(hit(.5))arcT=Math.min(arcT,rnd(.06,.16));if(o.zap)o.zap(to?near:near*.5)}
  for(const e of arcs)e.t-=real;arcs=arcs.filter(e=>e.t>0);if(arcs.length){const j=Math.floor(vt*20);x.save();x.setTransform(D*S,0,0,D*S,org[0]*D,org[1]*D);for(const e of arcs){if(e.k!==j){e.k=j;const p=e.p||[b[0]+Math.cos(e.ball)*b[2],b[1]+Math.sin(e.ball)*b[2]];e.L=trace(e.a,p,{twigs:e.p?1:3})}arc(x,e.L,LP/S,{light,thin:!!e.p})}x.restore()}}
return{plan,run,thing,veil,arc,trace,KIND,tile,gone,get near(){return near},get calm(){return calm},get dbg(){return{rim,best,strips,arcs}}}})();
