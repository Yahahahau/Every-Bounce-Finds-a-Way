/* The other EyE. There were two of them, set to watch over everything. Both were thrown out. One grew hungry and began to eat; the other only ever looked. This is that one, and it is a ball.

   It is made of square blocks, and a block is never anything but a square of one size: when the ball is stretched, squeezed, turned or made larger, it is not its picture that is pulled about.
   The new shape is filled with blocks again, on the same grid, every time (paint). The blocks are whole pixels of the screen, so they are all alike.

     Kin.paint(g,X,Y,r,trace,ea,eb,q)   the ball, called by skins.js. q.px: size of a block in the units of g; without it a twelfth of the ball
     Kin.ghosts / leave                 the pictures it leaves behind: each stays where it was, loses rows, falls into coarse blocks and is gone
     Kin.knock / wounds                 it hits something, and the picture breaks at that place (rift.js)
     Kin.melt / gather                  it runs down as slime; it is put together again and opens its eye
     Kin.mirror                         EyE's stare does not hurt it the first time: it looks back */
const Kin=(()=>{
const ID='glitch',P=1.5,TAU=Math.PI*2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),hit=p=>Math.random()<p;
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},now=()=>performance.now()/1000;
const SOFT={willReadFrequently:true},mk=(w,h,o)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return{c,g:c.getContext('2d',o)}},BLACK=0xff050505|0,RIM=0xfffaf2f0|0,WHITE=0xffffffff|0,RED=0xff5028ff|0;
let env={on:()=>false,tear:()=>true,say:s=>s,play(){},zap(){}},shock=0,born=9,tired=0,ready=true,last=null;
/* ---------- the ball ---------- */
const eye=mk(8,8,SOFT),body=mk(8,8,SOFT),out=mk(8,8),SIZE=new WeakMap();let im=null,im32=null,N0=0,mask=null,ops=null,ok=-1;
const F0={x:0,y:0,wide:0,happy:0,firm:0,sleep:0,hit:0,dizzy:0,worry:0,bk:0};
/* how far the eye is open: 0 shut, .9 as always, 1.25 frightened */
function lid(F,q){let o=.92+.36*(F.wide||0)-.4*(F.firm||0)-.12*(F.worry||0);if(q.aim)o=Math.min(o,.62);o=cl(o,.3,1.28)*(1-(F.bk||0))*(1-(F.sleep||0))*(1-cl((F.hit||0)*1.25,0,1));if(q.face&&q.px){if(born<.95)o*=born<.32?0:born<.4?.3:born<.47?.05:born<.6?.7:born<.66?.1:1;if(!ready&&tired>0)o*=.62}return o}
/* whether its eye is shut at this moment: the eyes in the walls shut theirs with it */let shut=false;
function paint(g,X,Y,r,trace,ea,eb,q){
  const T=g.getTransform(),s=Math.sqrt(Math.abs(T.a*T.d-T.b*T.c))||1,rd=r*s;if(!(rd>.8))return true;const cx=T.a*X+T.c*Y+T.e,cy=T.b*X+T.d*Y+T.f;
  /* one block: whole pixels, and not a new size for every breath of the camera */
  let px=force?force*s:q.px?q.px*s:rd/11.5;{const was=SIZE.get(g.canvas);px=was&&Math.abs(px-was)<.74?was:Math.max(1,Math.round(px));SIZE.set(g.canvas,px)}px=Math.max(px,Math.ceil(rd/38));
  /* the shape: what the stretching and the canvas make of a circle */
  const m=Math.hypot(ea,eb),ch=Math.cosh(m),sh=m?Math.sinh(m)/m:0,a=ch+sh*ea,b=sh*eb,d=ch-sh*ea,k=r/px,A=(T.a*a+T.c*b)*k,B=(T.b*a+T.d*b)*k,C=(T.a*b+T.c*d)*k,E=(T.b*b+T.d*d)*k;
  const n=Math.min(150,2*(Math.ceil(Math.max(Math.hypot(A,C),Math.hypot(B,E))*1.12)+7)),h=n/2,ox=Math.round(cx-h*px),oy=Math.round(cy-h*px),ccx=(cx-ox)/px,ccy=(cy-oy)/px;
  if(n!==N0){N0=n;for(const c of[eye.c,body.c,out.c])c.width=c.height=n;im=body.g.createImageData(n,n);im32=new Uint32Array(im.data.buffer);mask=new Uint8Array(n*n);ok=-1}
  mask.fill(0);im32.fill(0);
  /* which blocks lie in it. The outline may be dented by a wall, so the outline itself is asked. In every row: one that is inside, then the two ends */
  let inside;const det=A*E-B*C||1;if(trace){trace();inside=(i,j)=>g.isPointInPath(ox+(i+.5)*px,oy+(j+.5)*px)}if(!trace||!inside(ccx|0,ccy|0))inside=(i,j)=>{const x=i+.5-ccx,y=j+.5-ccy,u=(x*E-y*C)/det,v=(y*A-x*B)/det;return u*u+v*v<1};
  let mid=ccx|0;for(let w=1;w>=-1;w-=2){mid=ccx|0;for(let j=w>0?ccy|0:(ccy|0)-1;j>=1&&j<n-1;j+=w){let c=-1;if(inside(mid,j))c=mid;else for(let o=1;o<9&&c<0;o++){if(inside(mid-o,j))c=mid-o;else if(inside(mid+o,j))c=mid+o}if(c<0)break;let l=1,q1=c;while(q1-l>0){const z=(l+q1)>>1;if(inside(z,j))q1=z;else if(l===z)break;else l=z}let R=n-2,q2=c;while(R-q2>1){const z=(R+q2)>>1;if(inside(z,j))q2=z;else R=z}mask.fill(1,j*n+q1,j*n+q2+1);mid=(q1+q2)>>1}}
  const t=now(),tick=Math.floor(t*12),F=q.face||F0;
  /* slime: the edge is never quite the same, and a few drops have come loose */
  if(!calm){for(let j=2;j<n-2;j++)for(let i=2;i<n-2;i++){const o=j*n+i;if(mask[o]===0&&(mask[o-n]===1||mask[o-1]===1||mask[o+1]===1)&&h2(i-h,j-h,tick>>1)>.9)mask[o]=2}
    const R=Math.hypot(A,B);for(let i=0;i<5;i++){const a=h2(i,tick>>2,3)*TAU,z=1+(h2(i,tick>>2,4)*.22)+.1,x=Math.round(ccx+(A*Math.cos(a)+C*Math.sin(a))*z),y=Math.round(ccy+(B*Math.cos(a)+E*Math.sin(a))*z+(tick&3)*.34),w=1+(h2(i,tick>>2,5)*2.4|0);if(y>0&&y<n-1)for(let u=0;u<w;u++)if(x+u>0&&x+u<n-1&&!mask[y*n+x+u])im32[y*n+x+u]=i===4?RIM:BLACK}}
  /* the eye, drawn into the same shape and then made of blocks as well */
  const e=eye.g,[lx,ly]=q.look||[0,0],hp=cl(((F.happy||0)-.45)*3,0,1)*(1-(F.hit||0)),o=lid(F,q),dz=F.dizzy>.4?t*9:0,LX=cl((lx||0)*(dz?0:1)+Math.cos(dz)*(dz?1:0),-1.3,1.3),LY=cl((ly||0)*(dz?0:1)+Math.sin(dz)*(dz?1:0),-1.3,1.3);if(q.px)shut=o<.12;
  e.setTransform(1,0,0,1,0,0);e.fillStyle='#000';e.fillRect(0,0,n,n);e.setTransform(A/10,B/10,C/10,E/10,ccx,ccy);
  if(hp>.5){e.strokeStyle='#fff';e.lineWidth=1.9;e.lineCap='round';e.beginPath();e.moveTo(-6.6,1.8);e.quadraticCurveTo(0,-7.4,6.6,1.8);e.stroke()}
  else if((F.hit||0)>.45){e.strokeStyle='#fff';e.lineWidth=1.7;e.lineCap='round';e.beginPath();e.moveTo(-6,-3.4);e.lineTo(5,0);e.lineTo(-6,3.4);e.stroke()}
  else if(o<.1){e.strokeStyle='#fff';e.lineWidth=1.35;e.lineCap='round';e.beginPath();e.moveTo(-6.8,-.4);e.quadraticCurveTo(0,3.6,6.8,-.4);e.stroke()}
  else EyE.lids(e,0,0,9.9,o,LX*1.3,LY*1.05,'#000','#fff');
  const V=e.getImageData(0,0,n,n).data,red=q.px&&spark>0;
  for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const p=j*n+i;if(mask[p])im32[p]=mask[p]===1&&V[p*4]>118?red?RED:WHITE:BLACK;else if(mask[p-1]||mask[p+1]||mask[p-n]||mask[p+n])im32[p]=RIM}
  body.g.putImageData(im,0,0);
  /* and now and then it jumps, a hit more than anything */
  const mine=!!q.px,e0=calm?0:mine&&shock>0?cl(shock*2.6,.3,1):h2(tick,1,7)>.955?.34:0;if(e0>0&&env.tear()){if(ok!==tick||!ops){ok=tick;const b={x:5,y:5,w:n-10,h:n-10};ops=Rift.plan(e0,b,{W:n,H:n,not:['roll','lean','grow','wrong','tile','smear','flip','wave'].concat(e0<.5?['shard','echo','bits']:[])})}Rift.run(body.g,out.g,n,n,ops)}else{ok=-1;out.g.clearRect(0,0,n,n);out.g.drawImage(body.c,0,0)}
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(out.c,ox,oy,n*px,n*px);g.restore();if(mine)last={n,px,ccx,ccy};return true}
let force=0;

/* ---------- old pictures of itself ---------- */
const POOL=[];let G=[],gone=0;
/* after the ball is drawn: does it leave one here? */
function leave(X,Y,v){if(calm||!last||v<70)return;const l=G[G.length-1],d=l?Math.hypot(X-l.x,Y-l.y):99;if(d<13||now()-gone<.045)return;gone=now();const q=POOL.pop()||mk(8,8,SOFT),n=last.n;if(q.c.width!==n)q.c.width=q.c.height=n;else q.g.clearRect(0,0,n,n);q.g.drawImage(body.c,0,0);G.push({q,n,x:X,y:Y,cx:last.ccx,cy:last.ccy,t:0,k:0,life:.62+.3*cl(v/900,0,1)});if(G.length>13){const e=G.shift();POOL.push(e.q)}}
function ghosts(g,dt){if(!G.length)return;const px=last?last.px:2,T=g.getTransform(),tear=env.tear();g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  for(const e of G){e.t+=dt;const u=e.t/e.life;if(u>=1)continue;/* it breaks in steps, and every step stays: rows slip and are lost, then it is only coarse blocks, then a few of them */
    const k=Math.floor(u*9);if(k!==e.k&&tear){e.k=k;const n=e.n,b={x:4,y:4,w:n-8,h:n-8},o=[];if(k<6)o.push(Rift.KIND.rows[1]({...b,W:n,H:n},.1+.09*k));if(k===4||k===6)o.push([Rift.tile,{n:k===4?2:3,q:b}]);o.push([Rift.gone,{l:Array.from({length:2+k*1.6|0},()=>{const w=k>4?rnd(n*.2,n*.7)|0:n;return[rnd(n)|0,1+(hit(.3)?1:0),rnd(n-w)|0,w]})}]);Rift.run(e.q.g,e.q.g,n,n,o)}
    g.globalAlpha=[.9,.82,.74,.66,.56,.47,.38,.28,.17][k]??.1;const X=T.a*e.x+T.c*e.y+T.e,Y=T.b*e.x+T.d*e.y+T.f;g.drawImage(e.q.c,Math.round(X-e.cx*px),Math.round(Y-e.cy*px),e.n*px,e.n*px)}
  g.restore();G=G.filter(e=>{if(e.t<e.life)return true;POOL.push(e.q);return false})}

/* ---------- it hits something ---------- */
let W=[];const LP=2,SHEETS=[];
function knock(x,y,nx,ny,v,loud){const k=cl((v-90)/760,0,1);shock=Math.max(shock,.1+.24*k);if(calm||!env.tear()||v<110)return;if(W.length>2)W.shift();W.push({x,y,nx,ny,k,t:0,d:.2+.3*k,r:44+66*k,z:null,n:-1,s:rnd(1e5)|0});if(loud){env.play(k>.5?'blast':'chop',{d:.05+.08*k,v:.1+.2*k,r:rnd(1.1,2.1)});if(k>.35)env.zap(.05+.13*k)}}
/* One picture of the place, torn anew. Everything is a piece of that picture laid somewhere else, and only the pieces are drawn. Nothing is ever read back from the graphics card: that would make the game stumble at every hit */
let tp=null;
function tear(e,n,u){const O=e.o.g,Z=e.z.c,am=(.45+.55*e.k)*(.45+.55*u),c=n/2,far=(x,y)=>Math.hypot(x-c,y-c)/c,put=(sx,sy,w,h,dx,dy)=>{w=Math.min(w,n-sx);if(w>0&&h>0&&sx>=0&&sy>=0)O.drawImage(Z,sx,sy,w,h,Math.round(dx),Math.round(dy),w,h)};O.globalCompositeOperation='source-over';O.globalAlpha=1;O.clearRect(0,0,n,n);
  let m=1+(hit(.3+.6*am)?1:0)+(hit(am*.6)?1:0);const bag=['rows','rows','slant','slant','cols','bits','echo','split','split'],did={};while(m-->0){const k=bag[Math.random()*bag.length|0];if(did[k]){continue}did[k]=1;
    if(k==='rows')for(const q of Tear.clump(rnd(1e9)|0,2,n*.14,n-4,n*.72,{cell:4,unit:1,fill:.4+.3*am,far:3+n*.26*am})){if(far(q.x+q.w/2,q.y)>.62+.3*q.k)continue;if(q.k>.84)O.drawImage(Z,Math.max(0,q.x|0),q.y|0,1,Math.max(1,q.h|0),Math.round(q.x-q.w*.3),q.y|0,Math.round(q.w*1.5),Math.max(1,q.h|0));else put(q.x|0,q.y|0,Math.max(2,q.w|0),Math.max(1,q.h|0),q.x+(q.dx||2),q.y+(q.k<.12?2:0))}
    else if(k==='cols'){let x=rnd(4)|0;while(x<n){const w=1+(rnd()*rnd()*6|0),l=n*rnd(.16,.6)|0,y=rnd(n-l)|0;if(hit(.4)&&far(x,y+l/2)<.85)put(x,y,w,l,x,y+rnd(-1,1)*n*.2*am);x+=w+(rnd(5)|0)}}
    /* splinters: bands that lie across the picture at any angle, each pushed along itself */
    else if(k==='slant'){const t=rnd(.25,1.5)*(hit(.5)?1:-1),l=Math.hypot(1,t);let x=-n*.5+rnd(8);while(x<n*1.5){const w=3+(rnd()*rnd()*n*.2|0),v=rnd(-1,1)*(2+n*.17*am),dx=Math.round(v*t/l),dy=Math.round(v/l),y0=n*rnd(.05,.35)|0,y1=n*rnd(.62,.95)|0;if(hit(.6)&&(dx||dy))for(let y=y0;y<y1;y+=2){const X=Math.round(x+(y-c)*t);if(X<0||X+w>n||far(X+w/2,y)>.92)continue;put(X,y,w,2,X+dx,y+dy)}x+=w+(rnd(7)|0)}}
    else if(k==='bits')for(let i=0;i<3+8*am;i++){const w=4*(1+(rnd()*rnd()*4|0)),h=4*(1+(rnd()*1.7|0)),a=rnd(TAU),d=rnd(c*.8),f=()=>(rnd(n-w)/4|0)*4;put(f(),(rnd(n-h)/4|0)*4,w,h,((c+Math.cos(a)*d)/4|0)*4,((c+Math.sin(a)*d)/4|0)*4)}
    /* the ball itself again, and again: where it was when it struck */
    else if(k==='echo'){const z=Math.round(n*.3),x0=Math.round(c+e.nx*n*.16-z/2),y0=Math.round(c+e.ny*n*.16-z/2),a=Math.atan2(e.ny,e.nx)+rnd(-1.1,1.1),d=3+6*am;for(let i=3;i>0;i--){const dx=Math.cos(a)*d*i,dy=Math.sin(a)*d*i;for(let y=0;y<z;y+=1+(i>1?1:0))put(x0,y0+y,z,1,x0+dx,y0+y+dy)}}
    /* its red and the rest of it have come apart: two copies that add up to the picture again wherever it is plain, and to coloured edges where it is not */
    else{if(!tp)tp=mk(8,8);if(tp.c.width<n)tp.c.width=tp.c.height=n;const h=Math.round(n*rnd(.16,.5)),y=rnd(n*.16,n*.84-h)|0,x=Math.round(n*.16),w=Math.round(n*.68),d=1.5+5*am,a=rnd(TAU),dx=Math.round(Math.cos(a)*d)||1,dy=Math.round(Math.sin(a)*d*.7);O.fillStyle='#000';O.fillRect(x,y,w,h);for(const[v,q]of[['#f00',1],['#0ff',-1]]){const T=tp.g;T.globalCompositeOperation='copy';T.drawImage(Z,x+dx*q,Math.max(0,y+dy*q),w,h,0,0,w,h);T.globalCompositeOperation='multiply';T.fillStyle=v;T.fillRect(0,0,w,h);O.globalCompositeOperation='lighter';O.drawImage(tp.c,0,0,w,h,x,y,w,h)}O.globalCompositeOperation='source-over'}}}
function wounds(x,cv,D,w,h,org,S,real,light){shock=Math.max(0,shock-real);if(!W.length)return;const P_=LP*D;x.save();
  for(const e of W){e.t+=real;const n=e.m||Math.round(e.r*S*2/LP),X=org[0]+e.x*S,Y=org[1]+e.y*S,X0=Math.round(X/LP-n/2)*LP,Y0=Math.round(Y/LP-n/2)*LP;if(n<8||X<-60||Y<-60||X>w+60||Y>h+60){e.t=9;continue}
    if(!e.z){e.z=SHEETS.pop()||mk(8,8);e.o=SHEETS.pop()||mk(8,8);e.m=n;for(const q of[e.z,e.o])if(q.c.width!==n||q.c.height!==n)q.c.width=q.c.height=n;e.z.g.globalCompositeOperation='copy';e.z.g.imageSmoothingEnabled=true;e.z.g.drawImage(cv,X0*D,Y0*D,n*P_,n*P_,0,0,n,n);e.o.g.imageSmoothingEnabled=false}
    const j=Math.floor(e.t*16);if(j!==e.n){e.n=j;const u=1-e.t/e.d;e.on=hit(.86);if(e.on)tear(e,n,u);
      /* current runs off along what was hit */e.L=[];if(hit(.35+.6*e.k)&&u>.25)for(const s of hit(.5)?[1,-1]:[hit(.5)?1:-1]){const l=e.r*rnd(.5,1.1);e.L.push(Rift.trace([e.x,e.y],[e.x-e.ny*s*l+e.nx*rnd(2,22),e.y+e.nx*s*l+e.ny*rnd(2,22)],{twigs:1,n:4}))}}
    x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;if(e.on)x.drawImage(e.o.c,0,0,n,n,X0*D,Y0*D,n*P_,n*P_);if(e.L.length){x.setTransform(D*S,0,0,D*S,org[0]*D,org[1]*D);for(const L of e.L)Rift.arc(x,L,LP/S*.75,{light,thin:true})}}
  x.restore();W=W.filter(e=>{if(e.t<e.d)return true;if(e.z&&SHEETS.length<8)SHEETS.push(e.z,e.o);return false})}

/* ---------- it comes apart, and is put together again ---------- */
let M=null,D_=[];/* loose blocks: [x,y,vx,vy,t,T,size,white,to-x,to-y] */
function melt(b){G.forEach(e=>POOL.push(e.q));G=[];shock=0;if(last){const c=mk(last.n,last.n);c.g.drawImage(body.c,0,0);M={c:c.c,n:last.n,px:last.px,cx:last.ccx,cy:last.ccy,x:b.x,y:b.y,t:0,s:rnd(1e5)|0}}if(calm)return;for(let i=0;i<34;i++){const a=rnd(TAU),v=rnd(40,330)*Math.sqrt(rnd());D_.push({x:b.x+Math.cos(a)*8,y:b.y+Math.sin(a)*8,vx:Math.cos(a)*v+b.vx*.25,vy:Math.sin(a)*v+b.vy*.25,t:0,T:rnd(.45,1),z:1+(rnd()*rnd()*4|0),w:hit(.28)})}}
function gather(x,y){born=0;M=null;if(calm)return;for(let i=0;i<30;i++){const a=rnd(TAU),d=rnd(46,120);D_.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:-Math.sin(a)*90,vy:Math.cos(a)*90,t:-rnd(.1),T:rnd(.26,.42),z:1+(rnd()*3|0),w:hit(.3),to:[x,y]})}}
function bits(g,dt){born+=dt;if(tired>0&&(tired-=dt)<=0){ready=true;spark=.34;env.ready()}if(spark>0)spark-=dt;if(!M&&!D_.length)return;const px=last?last.px:2,T=g.getTransform(),s=Math.sqrt(Math.abs(T.a*T.d-T.b*T.c))||1,at=(x,y)=>[T.a*x+T.c*y+T.e,T.b*x+T.d*y+T.f];g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  /* every column of it runs down at its own pace and leaves itself behind; the eye is the last to go */
  if(M){M.t+=dt;const[X,Y]=at(M.x,M.y),x0=Math.round(X-M.cx*M.px),y0=Math.round(Y-M.cy*M.px),t=M.t;if(t>.62)M=null;else for(let i=0;i<M.n;i++){const w=h2(i>>1,M.s,1)*.16+Math.abs(i-M.n/2)/M.n*.1,u=Math.max(0,t-w-.03),f=Math.round(u*u*58/1.5),l=Math.round(f*.55);if(f<1){g.drawImage(M.c,i,0,1,M.n,x0+i*M.px,y0,M.px,M.n*M.px);continue}for(let j=0;j<M.n;j++){if(h2(i,j,M.s)<u*2.5-.18)continue;g.drawImage(M.c,i,j,1,1,x0+i*M.px,y0+(j+Math.round(f*(.35+.65*j/M.n)))*M.px,M.px,M.px*(j>M.n*.55&&h2(i,j,9)>.7?1+(l>>2):1))}}}
  for(const q of D_){q.t+=dt;if(q.t<0||q.t>q.T)continue;if(q.to){const u=q.t/q.T,k=1-Math.exp(-dt*(4+16*u));q.vx+=((q.to[0]-q.x)/Math.max(.05,q.T-q.t)-q.vx)*k;q.vy+=((q.to[1]-q.y)/Math.max(.05,q.T-q.t)-q.vy)*k}else{const e=Math.exp(-3.2*dt);q.vx*=e;q.vy=q.vy*e+210*dt}q.x+=q.vx*dt;q.y+=q.vy*dt;const z=Math.max(1,Math.ceil(q.z*(q.to?1:1-.7*q.t/q.T)))*px,[X,Y]=at(q.x,q.y);g.fillStyle=q.w?'#f0f2fa':'#050505';g.fillRect(Math.round(X/px)*px,Math.round(Y/px)*px,z,z)}
  D_=D_.filter(q=>q.t<q.T);g.restore()}

/* ---------- between the two of them ---------- */
let beam=null,spark=0;
/* the stare reaches it: true if it is thrown back */
function mirror(b){if(!ready||!EyE.on)return false;const e=EyE.at;ready=false;tired=14;beam={x:b.x,y:b.y,X:e.x,Y:e.y,t:0,s:rnd(1e5)|0};shock=.4;EyE.mirror();return true}
/* over the slime: the light that goes back, and what the small ones think when they see it */
const ASK=['.###.','#...#','....#','..##.','..#..','.....','..#..'];
function over(g,dt){
  if(beam){beam.t+=dt;const u=beam.t/.42;if(u>=1)beam=null;else{const l=Math.hypot(beam.X-beam.x,beam.Y-beam.y)||1,ux=(beam.X-beam.x)/l,uy=(beam.Y-beam.y)/l,k=Math.floor(beam.t*24),head=Math.min(1,beam.t/.1);for(const[c,z]of[['#000',26],['#fff',15]]){g.fillStyle=c;for(let d=16;d<l*head;d+=8){const a=h2(d>>3,k,beam.s);if(a<u*1.1-.15)continue;const w=Math.max(8,Math.round(z*(1-u*.6)*(.7+.6*a)/8)*8),x=beam.x+ux*d,y=beam.y+uy*d;g.fillRect(Math.round((x-w/2)/8)*8,Math.round((y-w/2)/8)*8,w,w)}}}}
  if(env.on()&&Imps.on)for(const e of Imps.dbg.list)if(!e.gone&&e.met>0&&e.met<1){const z=4,x=Math.round(e.x-10),y=Math.round(e.y-64-(e.met<.12?(.12-e.met)*120:0));for(const[c,o]of[['#050507',z],['#ffffff',0]]){g.fillStyle=c;ASK.forEach((r,j)=>[...r].forEach((p,i)=>{if(p==='#')g.fillRect(x+i*z-o,y+j*z-o,z+2*o,z+2*o)}))}}}

/* ---------- what is said ---------- */
const _=(th,en)=>{EN[th]=en;return th},bl=(th,en,o)=>({w:'blue',p:'look',s:_(th,en),...o}),ey=(th,en,o)=>({w:'eye',p:'scared',m:'shock',s:_(th,en),...o});
_('จ้องกลับ!','Right back!');_('อี ก  ด ว ง  นั้ น  เ ป็ น  ข อ ง  ข้ า','T h a t  o t h e r  e y e  i s  m i n e');
const MEET=()=>[
  bl('เดี๋ยว! นั่นมัน EyE … ทำไมตัวเล็กจัง','Wait! That is EyE… Why is it so small?',{p:'pop',m:'shock'}),
  bl('อย่าจ้องแบบนั้นสิ ฉันขนลุกไปหมดแล้ว','Do not stare at me like that. I have goosebumps all over.',{p:'scared',m:'worry',ask:[_('กะพริบตาช้า ๆ','Blink slowly'),_('มองไปทางอื่น','Look away')],re:[_('…เมื่อกี้นายยิ้มด้วยตาใช่ไหม','…Was that a smile, just now?'),_('อ้าว ขี้อายด้วยเหรอ','Oh. You are shy?')],m2:['joy','hope']}),
  ey('เ จ้ า  อ ยู่  นี่  เ อ ง','T h e r e  y o u  a r e'),
  ey('อี ก  ด ว ง  ข อ ง  ข้ า','M y  o t h e r  e y e',{m:'terror'}),
  bl('อีกดวง? งั้นเมื่อก่อน EyE มีสองดวงเหรอ','Your other? So there used to be two of you?',{p:'look',m:'worry'}),
  ey('โ ด น ทิ้ ง  ม า  ด้ ว ย กั น','T h r o w n  o u t  t o g e t h e r',{m:'worry'}),
  ey('ข้ า หิ ว  แ ต่ เ จ้ า  แ ค่ ม อ ง','I  w a s  h u n g r y .  Y o u  o n l y  l o o k e d',{m:'firm'}),
  bl('นายไม่เคยกินใครเลย งั้นนายก็เป็นเพื่อนฉันเหมือนเดิม','You never ate anybody. Then you are my friend, same as ever.',{p:'cheer',m:'joy'}),
  bl('แสงจากตามันทำอะไรนายไม่ได้ จ้องกลับไปเลย! แต่ได้ทีละครั้งนะ พักตาด้วย','Its stare cannot hurt you. Stare right back! Only once at a time, though. Rest your eye.',{p:'point2',m:'brave'}),
  bl('มันอยากได้นายคืนมาก ท้ายด่านมันจะเร่งขึ้น อย่าช้าล่ะ','It wants you back badly. It speeds up near the end of a level, so do not be slow.',{p:'fight',m:'firm'})];
const QUICK=[()=>ey('ก ลั บ ม า  เ ป็ น  ด ว ง เ ดี ย ว กั น','B e  o n e  w i t h  m e',{}),()=>bl('มันมองแต่นายเลยนะ ไม่มองฉันสักนิด','It only looks at you. Not at me, not once.',{p:'look',m:'worry'}),()=>bl('ลูกน้องมันงงใหญ่เลย รีบไปตอนนี้แหละ!','Its processes are all confused. Go now!',{p:'cheer',m:'brave'}),()=>ey('เ จ้ า  ไ ม่ หิ ว บ้ า ง  เ ห ร อ','A r e  y o u  n e v e r  h u n g r y',{})];
return{ID,P,paint,ghosts,leave,knock,wounds,melt,gather,bits,mirror,over,MEET,quick:()=>QUICK[Math.random()*QUICK.length|0](),setup(e){env={...env,...e}},
/* a new level */reset(){for(const e of G)POOL.push(e.q);G=[];W=[];M=null;D_=[];beam=null;shock=spark=tired=0;ready=true;born=9},
/* on a canvas that has square pixels of its own, a block is one of them */set px(v){force=v},
get on(){return env.on()},get shut(){return env.on()&&shut},get ready(){return ready},get dbg(){return{G,W,M,D_,last,tired,beam}}}})();
