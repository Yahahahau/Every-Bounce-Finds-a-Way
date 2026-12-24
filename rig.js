/* A puppet of Blue for films, the handbook and whatever comes next. It has no looks of its own: every pixel is placed by Blue.figure (blue.js), the same code that draws him in the mazes.

     const b=Rig.make('blue');
     b.draw(ctx, x,y, size, pose, look)                        // x,y: the ground under his feet, size: radius of the body, in the units of ctx. He is 22.5 in the mazes
     Rig.play('wave',t)                                        // what he does in the mazes, frame for frame: idle wave joy stroll sleep dance talk cheer scared
     Rig.clip('punch',t)  Rig.pose('strain')  Rig.mix(a,b,k)   // movement made for films, a single pose, something in between

   THE RULES HE MOVES BY (they are the game's; keep them for anything new):
     1  one grid: a body 18 pixels across, hands of 5 x 5, legs 2 wide, eyes of 4 x 4. One size of pixel, never half a pixel, never smoothed or turned
     2  12 poses a second. A pose is held, then the next one is there; nothing is blended in between
     3  the body is a flat ball in #3a5fff. Three heights only: normal, pressed (sq 1), stretched (sq -1). It is never scaled, and leaning moves it sideways by whole pixels
     4  hands are loose balls, never joined to the body, always the same size. Two straight legs; a step lifts a foot by one pixel
     5  the face is two eyes and nothing else: o open, O startled, ^ glad, - shut, x hurt. No brows, no mouth. In a fight the eyes stay open dots
     6  no outline, no light, no shading. Damage (gone, slip, tint, flash) may break him, but always along the grid
     7  he squashes before a jump, stretches in it, and is pressed for one or two poses when he lands. Standing still he breathes every 8 poses and blinks every 31

   pose   lift · sq · lean · turn -1..1 and lx ly where he looks · eye dot shut happy pain wide · L R hands [x,y] from the middle of the body, in body radii (null: none) · lf rf feet [x,lift] · dir 1 or -1
   look   flash 0..1 · tint [colour,k] · gone 0..1 falls to single pixels · slip 0..1 rows out of place · wipe -1..1 cut from above or below · alpha · line colour of an outline (copies only) · pal {body,ink} */
const Rig=(()=>{
const FPS=12,W=84,H=84,OX=42,OY=64,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mx=(a,b,k)=>a+(b-a)*k,R=Math.round;
const BASE={x:0,y:0,lift:0,sq:0,lean:0,turn:0,lx:0,ly:0,eye:'dot',open:1,L:[-1.21,.685],R:[1.21,.685],lf:[0,0],rf:[0,0],dir:1};
const P={
  rest:{},breathe:{sq:.22,L:[-1.24,.74],R:[1.24,.74]},point:{R:[1.72,-.05],turn:.5,lx:.6,L:[-1.15,.75],lean:.06},open:{L:[-1.31,.16],R:[1.31,.16],lean:0},hi:{R:[1.11,-1.11],lean:.25,eye:'happy'},hi2:{R:[1.21,-.47],lean:0,eye:'happy'},
  cast:{L:[-1.45,-.55],R:[1.45,-.55],sq:-.35,eye:'angry',ly:-.4},hold:{L:[-.81,-1.21],R:[.81,-1.21],hs:[1.12,1.12],sq:.25,eye:'angry',ly:-.7,lf:[-.16,0],rf:[.16,0]},strain:{L:[-.81,-1.21],R:[.81,-1.21],hs:[1.05,1.05],sq:.75,eye:'pain',lf:[-.26,0],rf:[.26,0]},
  land:{L:[-1.5,1.0],R:[.35,1.18],sq:1.15,lean:.16,lf:[-.4,0],rf:[.45,0],eye:'angry',ly:.3},guard:{L:[.62,.5],R:[1.5,-.05],turn:.55,lean:-.05,eye:'angry',lf:[-.2,0],rf:[.25,0],sq:.15},
  wind:{L:[1.0,-.2],R:[-1.35,.1],turn:.2,lean:-.28,sq:.35,eye:'angry',lf:[-.3,0],rf:[.2,0],hs:[1,1.2]},punch:{R:[2.45,-.15],L:[-.95,.35],hs:[1,1.45],turn:.85,lean:.42,sq:-.35,eye:'angry',lf:[-.55,.05],rf:[.35,0]},
  jab:{L:[2.2,.05],R:[.35,.25],hs:[1.4,1],turn:.8,lean:.35,sq:-.25,eye:'angry',lf:[-.4,0],rf:[.4,.1]},upper:{R:[.95,-2.05],L:[-.9,.7],hs:[1,1.6],lean:.12,sq:-.9,turn:.4,ly:-.9,eye:'angry',lf:[-.15,-.1],rf:[.2,.35]},
  dash:{L:[-1.5,-.1],R:[-1.25,.45],lean:.55,turn:.8,sq:-.55,eye:'angry',lf:[-.75,.35],rf:[-.35,.15]},fall:{L:[-1.35,-.75],R:[1.35,-.75],sq:-.55,eye:'angry',ly:.8,lf:[-.1,.1],rf:[.15,.3]},
  hit:{L:[-.7,-1.1],R:[1.5,-.8],lean:-.45,sq:.4,eye:'pain',lf:[.5,.35],rf:[.75,.5]},flat:{L:[-1.6,.95],R:[1.6,.95],sq:1.9,eye:'cross',lf:[-.25,0],rf:[.25,0]},push:{L:[1.35,-.25],R:[1.5,.5],hs:[1.15,1.15],turn:.75,lean:.4,sq:.1,eye:'pain',lf:[-.65,0],rf:[-.1,0]},
  type:{L:[-.55,.6],R:[.55,.6],ly:.7,eye:'dot'},key:{L:[-1.2,.7],R:[.95,-.65],turn:.25,eye:'dot',lx:.4,ly:-.3},grab:{R:[1.55,-.6],L:[-1.2,.6],hs:[1,1.15],lean:.12,turn:.5,eye:'dot'},shock:{L:[-.8,-.35],R:[.8,-.35],sq:-.5,eye:'wide'},worry:{L:[-.75,.5],R:[.75,.5],sq:.3,eye:'sad',ly:.2},
  wink:{R:[1.2,-.75],eye:'happy',lean:.1,sq:-.1},tease:{R:[1.5,-.3],L:[-1.1,.6],hs:[1,1.05],lean:-.12,turn:.4,eye:'happy'},run1:{L:[-1.2,.2],R:[1.1,.75],lean:.25,turn:.7,lf:[-.5,.3],rf:[.5,0]},run2:{L:[1.0,.4],R:[-1.1,.4],lean:.25,turn:.7,lift:.25,lf:[.45,.1],rf:[-.5,.35]}};
const pose=(n,o)=>({...BASE,...(typeof n==='string'?P[n]:n),...o});
function mix(a,b,k){const o={...a};for(const q in b){const u=a[q],v=b[q];o[q]=typeof v==='number'?mx(u??v,v,k):Array.isArray(v)?v.map((w,i)=>mx(u?u[i]:w,w,k)):k<.5?u:v}return o}
/* [seconds, pose, how it gets there]: o slows down, i speeds up, b overshoots, s waits and snaps */
const E={o:u=>1-(1-u)**3,i:u=>u*u*u,b:u=>1+2.7*(u-1)**3+1.7*(u-1)**2,s:u=>u<.7?0:1,h:u=>u<1?0:1,l:u=>u,e:u=>u*u*(3-2*u)};
const C={
  idle:[[0,'rest'],[.7,'breathe','e'],[1.4,'rest','e']],wave:[[0,'hi'],[.1667,'hi2','h'],[.3333,'hi','h']],run:[[0,'run1'],[.13,'run2','l'],[.26,'run1','l']],hold:[[0,'hold'],[.4,{...P.hold,sq:0},'e'],[.8,'hold','e']],strain:[[0,'strain'],[.08,{...P.strain,lean:.07,sq:.85},'l'],[.16,{...P.strain,lean:-.07},'l'],[.24,'strain','l']],
  punch:[[0,'guard'],[.12,'wind','o'],[.2,'punch','b'],[.42,'punch','l'],[.6,'guard','e']],jab:[[0,'guard'],[.07,'jab','b'],[.18,'guard','e']],upper:[[0,'guard'],[.22,{...P.wind,sq:1.1},'o'],[.32,'upper','b'],[.7,'upper','l']],land:[[0,'fall'],[.05,'land','o'],[.5,'land','l'],[.72,'rest','b']],
  tumble:[[0,'hit'],[.2,{...P.hit,lean:.5},'l'],[.4,'hit','l']],getup:[[0,'flat'],[.35,{...P.flat,sq:1.5},'e'],[.6,'land','b'],[.9,'guard','e']],guard:[[0,'guard'],[.25,{...P.guard,sq:.32},'e'],[.5,'guard','e']],shake:[[0,'worry'],[.1,{...P.worry,lean:.08},'l'],[.2,'worry','l']],talk:[[0,'open'],[.3,{...P.open,sq:.6},'h'],[.6,'open','h']],push:[[0,'push'],[.09,{...P.push,lean:.46,sq:.2},'l'],[.18,'push','l']]};
const LOOP={idle:1,wave:1,run:1,hold:1,strain:1,tumble:1,guard:1,shake:1,talk:1,push:1};
function clip(n,t,o){const K=C[n],D=K[K.length-1][0];t=Math.floor(t*FPS+.001)/FPS;t=LOOP[n]?((t%D)+D)%D:cl(t,0,D);let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];return mix(pose(a[1],o),pose(b[1],o),E[b[2]||'e'](cl((t-a[0])/(b[0]-a[0]),0,1)))}


/* what he does in the mazes, copied pose by pose from there (k counts twelfths of a second) */
const LIVE={
  idle:k=>({eye:k%31<2?'-':'o',sq:(k>>3)%4===3?1:0}),wave:k=>({eye:'^',R:k%4<2?'hi':'up',lean:k%4<2?1:0}),joy:k=>{const i=k%6;return i<1?{sq:1,eye:'^'}:i<5?{dy:[2,4,4,2][i-1],sq:-1,eye:'^',L:'hi',R:'hi'}:{sq:1,eye:'^',L:'out',R:'out'}},
  stroll:k=>{const i=k%32,m=i<16?1:-1,q=i%16;return{u:m*(q>7?15-q:q),leg:k%2?1:-1,dy:k%2,lx:q>7?-m:m}},sleep:k=>({eye:'-',sq:(k>>3)%2}),dance:k=>{const s=k%16<8?1:-1,q=k%8;return{eye:'^',lean:q<4?s:0,sq:q<1?1:0,dy:q===1?1:0,L:s<0?(q<3?'hi':'up'):'out',R:s>0?(q<3?'hi':'up'):'out'}},
  talk:k=>({eye:k%31<2?'-':'o',R:k%8<4?'out':'up',L:'rest',sq:k%4<2?1:0}),cheer:k=>({L:k%4<2?'hi':'up',R:k%4<2?'up':'hi',eye:'^',dy:k%4===1?3:0,sq:k%4===3?1:0}),scared:k=>({eye:'O',L:'face',R:'face',lean:k%2,sq:1})};
const play=(n,t)=>({live:{...Blue.POSE,...LIVE[n](Math.max(0,Math.floor(t*FPS+.001)))},dir:1});
/* a pose of the puppet, in the maze's own terms: whole pixels, three heights, five pairs of eyes */
const EYES={dot:'o',angry:'o',sad:'o',wide:'O',happy:'^',shut:'-',pain:'x',cross:'x'};
function own(p){if(p.live)return p.live;const sq=p.sq>.45?1:p.sq<-.3?-1:0,h=v=>v&&[R(v[0]*9.92)||1,R(12.5-v[1]*9.5)],f=v=>[cl(R(v[0]*6),-3,3),cl(R(v[1]*6),0,2)];
  return{dy:R((p.lift||0)*9),sq,lean:cl(R(p.lean*4),-2,2),lx:cl(R(p.lx+p.turn*1.3),-2,2),ly:cl(-R(p.ly),-1,1),eye:p.open<.25?'-':EYES[p.eye]||'o',L:h(p.L),R:h(p.R),feet:[f(p.lf),f(p.rf)]}}
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),u=new Uint32Array(im.data.buffer),A=new Uint8Array(W*H),B=new Uint8Array(W*H);let tick=0;
function make(){
  function render(p,o={}){const f=own(p),m=p.dir||1,s=f.u||0,T=o.tick??tick,q=o.seed||0;A.fill(0);Blue.figure(f,(x,y,k)=>{x+=s;if(m<0)x=-1-x;x+=OX;y=OY-y;if(x>=0&&x<W&&y>=0&&y<H)A[y*W+x]=k==='k'?2:1});
    if(o.slip){B.set(A);for(let j=0;j<H;j++){const a=h2(j>>1,T,q+5);if(a>=o.slip)continue;const d=R((h2(j>>1,T,q+6)-.5)*o.slip*W*.5);for(let i=0;i<W;i++){const x=i-d;A[j*W+i]=x>=0&&x<W?B[j*W+x]:0}}}
    const body=rgb(o.pal?.body||Blue.C.b),ink=rgb(o.pal?.ink||Blue.C.k),to=o.flash?[255,255,255]:o.tint?rgb(o.tint[0]):body,k=o.flash||(o.tint?o.tint[1]:0),pack=a=>(255<<24|R(mx(a[2],to[2],k))<<16|R(mx(a[1],to[1],k))<<8|R(mx(a[0],to[0],k)))>>>0,P1=pack(body),P2=pack(ink),L=o.line&&(a=>(255<<24|a[2]<<16|a[1]<<8|a[0])>>>0)(rgb(o.line)),top=OY-28,low=OY;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=j*W+i;let v=A[n],w=0;if(v)w=v===2?P2:P1;else if(L&&(i&&A[n-1]||i<W-1&&A[n+1]||j&&A[n-W]||j<H-1&&A[n+W]))w=L;if(w&&o.gone&&h2(i,j,q+11)<o.gone)w=0;if(w&&o.wipe){const y=(j-top)/(low-top);if(o.wipe>0?y<o.wipe:y>1+o.wipe)w=0}u[n]=w}
    g.putImageData(im,0,0);return[c,OX,OY+1]}
  /* z: screen pixels to one of his. Always whole, so all of his pixels are the same size */
  function draw(x,X,Y,size,p,o={}){const m=x.getTransform(),sc=Math.hypot(m.a,m.b),z=o.z||Math.max(1,R(size*sc/9)),[s,ox,oy]=render(p,o),px=R((m.a*X+m.c*Y+m.e)/z)*z-ox*z,py=R((m.b*X+m.d*Y+m.f)/z)*z-oy*z;x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;if(o.alpha!==undefined)x.globalAlpha=o.alpha;x.drawImage(s,px,py,W*z,H*z);x.restore();return z}
  return{render,draw}}
return{make,play,pose,mix,clip,FPS,POSES:P,CLIPS:C,LIVE,ease:E,set tick(v){tick=v}}})();
