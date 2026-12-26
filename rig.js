/* A puppet of Blue for films, the handbook and whatever comes next. It has no looks of its own: every pixel is placed by Blue.figure (blue.js), the same code that draws him in the mazes.

     const b=Rig.make('blue');
     b.draw(ctx, x,y, size, pose, look)                        // x,y: the ground under his feet, size: radius of the body, in the units of ctx. He is 22.5 in the mazes
     Rig.play('wave',t)                                        // what he does in the mazes, frame for frame: idle wave joy stroll sleep dance talk cheer scared
     Rig.clip('punch',t)  Rig.pose('strain')  Rig.mix(a,b,k)   // movement made for films, a single pose, something in between

   THE RULES HE MOVES BY (they are the game's; keep them for anything new):
     1  one grid: a body 18 pixels across, hands of 5 x 5, legs 2 wide, eyes of 4 x 4. One size of pixel within him, never turned. The grid is his own and goes with him:
        his place and his size on the screen are exact, never rounded to the grid (Blue.put), so he keeps up with every move and zoom of the camera
     2  12 poses a second. A pose is held, then the next one is there; nothing is blended in between
     3  the body is a flat ball in #3a5fff. Three heights only: normal, pressed (sq 1), stretched (sq -1). It is never scaled, and leaning moves it sideways by whole pixels
     4  hands are loose balls, never joined to the body, always the same size. In the mazes two straight legs; in films each has a hip, a knee and a foot,
        and a foot on the ground stays where it is until it is lifted. Feet on the ground are placed (ik), legs in the air are turned at the joints (fk); see toFK, toIK
     5  the face is two eyes and nothing else, no brows, no mouth. All he feels is said by their shape: Blue's EYE has the shapes, EMO here the feelings (Rig.feel, Rig.mood). Each eye may have its own
     6  no light, no shading, and no outline round him. Only where a hand or a leg lies on his own body does it get a thin dark edge, so that it can be seen; away from the body the edge is gone. Damage (gone, slip, tint, flash) may break him, but always along the grid
     8  in films he may turn every way (V, seq, run). Eyes move first, one pose later the head, two poses later the body. A held side view stops at 60 to 70 degrees: beyond that
        the eyes are gone. A blow: three poses back, one through, two held, four to recover
     7  he squashes before a jump, stretches in it, and is pressed for one or two poses when he lands. Standing still he breathes every 8 poses and blinks every 31

     9  nothing on him stops at once (Act.follow, Act.linger in act.js): a hand comes a pose late, goes a little too far and settles; he leans back when he starts and forward when he stops;
        whoever is only standing there shifts his weight, looks about and blinks when he feels like it. Never stand him still for longer than a breath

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
function clip(n,t,o){const K=C[n],D=K[K.length-1][0];if(!Silk.on)t=Math.floor(t*FPS+.001)/FPS;t=LOOP[n]?((t%D)+D)%D:cl(t,0,D);let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];return mix(pose(a[1],o),pose(b[1],o),E[b[2]||'e'](cl((t-a[0])/(b[0]-a[0]),0,1)))}


/* what he does in the mazes, copied pose by pose from there (k counts twelfths of a second) */
const LIVE={
  idle:k=>({eye:k%31<2?'-':'o',sq:(k>>3)%4===3?1:0}),wave:k=>({eye:'^',R:k%4<2?'hi':'up',lean:k%4<2?1:0}),joy:k=>{const i=k%6;return i<1?{sq:1,eye:'^'}:i<5?{dy:[2,4,4,2][i-1],sq:-1,eye:'^',L:'hi',R:'hi'}:{sq:1,eye:'^',L:'out',R:'out'}},
  stroll:k=>{const i=k%32,m=i<16?1:-1,q=i%16;return{u:m*(q>7?15-q:q),leg:k%2?1:-1,dy:k%2,lx:q>7?-m:m}},sleep:k=>({eye:'-',sq:(k>>3)%2}),dance:k=>{const s=k%16<8?1:-1,q=k%8;return{eye:'^',lean:q<4?s:0,sq:q<1?1:0,dy:q===1?1:0,L:s<0?(q<3?'hi':'up'):'out',R:s>0?(q<3?'hi':'up'):'out'}},
  talk:k=>({eye:k%31<2?'-':'o',R:k%8<4?'out':'up',L:'rest',sq:k%4<2?1:0}),cheer:k=>({L:k%4<2?'hi':'up',R:k%4<2?'up':'hi',eye:'^',dy:k%4===1?3:0,sq:k%4===3?1:0}),scared:k=>({eye:'O',L:'face',R:'face',lean:k%2,sq:1})};
const play=(n,t)=>Silk.on?Silk.soft(k=>({...Blue.POSE,...LIVE[n](Math.max(0,k))}),t*FPS):({live:{...Blue.POSE,...LIVE[n](Math.max(0,Math.floor(t*FPS+.001)))},dir:1});
/* a pose of the puppet, in the maze's own terms: whole pixels, three heights, five pairs of eyes */
const EYES={dot:'o',angry:'o',sad:'o',wide:'O',happy:'^',shut:'-',pain:'x',cross:'x'};
function own(p,raw){if(p.live)return p.live;if(p.v3)return p;const R=raw?v=>v:Math.round,sq=raw?cl(p.sq,-1,1):p.sq>.45?1:p.sq<-.3?-1:0,h=v=>v&&[R(v[0]*9.92)||1,R(12.5-v[1]*9.5)],f=v=>[cl(R(v[0]*6),-3,3),cl(R(v[1]*6),0,2)];
  return{dy:R((p.lift||0)*9),sq,lean:cl(R(p.lean*4),-2,2),lx:cl(R(p.lx+p.turn*1.3),-2,2),ly:cl(-R(p.ly),-1,1),eye:p.open<.25?'-':EYES[p.eye]||'o',L:h(p.L),R:h(p.R),feet:[f(p.lf),f(p.rf)]}}
/* ---- turned freely (Blue.body3). Written as if he faced right; mirror() makes him face left. A move is a list of [twelfth, pose, how it gets there], and only whole twelfths are ever shown ---- */
const SD=1.15,B3={v3:1,y:0,p:0,r:0,by:0,spin:0,dy:0,sq:0,lean:0,u:0,ly:0,eye:'o',air:0,h:[[-12.5,-6.5,0],[12.5,-6.5,0]],l:[[-4,0,0],[4,0,0]]};
const V=(...a)=>Object.assign({},B3,...a.map(q=>typeof q==='string'?Q[q]:q));
const side=(o,y=1)=>({y,by:SD,...o}),Q={stand:{},
  guard:side({dy:-2,lean:1,h:[[-5,-1,-12],[6,1,12]],l:[[-4,0,-7],[4,0,6]]}),guard2:side({dy:-3,lean:1,h:[[-5,-2,-12],[6,0,13]],l:[[-4,0,-7],[4,0,6]]}),
  coil:side({p:.15,dy:-5,sq:1,lean:-2,h:[[-5,-6,-13],[6,-8,9]],l:[[-4,0,-9],[4,0,5]]}),rise:side({p:.4,sq:-1,air:1,h:[[-8,10,-5],[8,12,9]],l:[[-4,-15,-6],[4,-14,-2]]}),
  tuck:side({sq:1,air:1,h:[[-7,-6,10],[7,-7,9]],l:[[-4,-8,6],[4,-9,5]]}),fall:side({p:-.4,air:1,sq:-1,h:[[-9,10,-9],[8,11,6]],l:[[-4,-11,-3],[4,-13,5]]}),
  wind:side({p:.1,air:1,spin:-.25,h:[[-7,5,10],[7,2,-13]],l:[[-4,-12,-8],[4,-7,-2]]}),kick:side({air:1,spin:.3,lean:-1,h:[[-7,4,-14],[7,9,-7]],l:[[-4,-9,-4],[4,-2,24]]},1.1),kick2:side({air:1,spin:1,h:[[-7,8,-11],[7,11,3]],l:[[-4,-8,3],[4,-7,23]]},1),
  axe:side({p:-.3,air:1,spin:.2,h:[[-8,5,-13],[8,9,-9]],l:[[-4,-10,2],[4,12,17]]}),heel:side({p:-.45,air:1,spin:-.15,h:[[-8,11,-10],[8,12,-3]],l:[[-4,-7,8],[4,-17,15]]}),
  land:side({p:-.35,dy:-6,sq:1,lean:1,h:[[-8,4,-13],[7,-7,12]],l:[[-4,0,-10],[4,0,7]]}),kneel:side({dy:-4,h:[[-6,-6,-11],[6,-5,12]],l:[[-4,0,-9],[4,0,8]]},.95),
  slide:side({p:.5,dy:-5,sq:1,lean:-3,h:[[-7,4,-15],[7,-8,-13]],l:[[-4,0,4],[4,1,16]]},.95),brake:side({p:.2,dy:-3,lean:-3,h:[[-7,6,9],[7,3,-12]],l:[[-4,0,9],[4,0,-4]]}),shove:side({p:-.1,dy:-4,sq:1,lean:3,h:[[-7,-6,-11],[7,-8,7]],l:[[-4,0,-12],[4,0,4]]}),duck:side({p:-.25,dy:-7,sq:1,h:[[-8,8,4],[8,7,9]],l:[[-5,0,-9],[5,0,8]]},.95),
  flop:{y:1.5,by:1.5,spin:-1.571,dy:-4,air:1,h:[[-9,9,2],[9,14,2]],l:[[-4,-14,-1],[4,-13,2]]},hurt:side({eye:'x',air:1,h:[[-12,6,-5],[12,9,5]],l:[[-4,-9,9],[4,-8,13]]},.8),
  back:{y:Math.PI,by:Math.PI},backkneel:{y:Math.PI,by:Math.PI,dy:-4,h:[[-13,-6,0],[13,-6,0]],l:[[-5,0,2],[5,0,-4]]},
  hold0:{h:[[-12.5,10,0],[12.5,10,0]]},hold1:{dy:-2,h:[[-12.5,10,0],[12.5,10,0]],l:[[-5.5,0,0],[5.5,0,0]]},hold2:{dy:-4,sq:1,h:[[-12,10,0],[12,10,0]],l:[[-7,0,0],[7,0,0]]},hold3:{dy:-5,sq:1,h:[[-11,9,0],[11,9,0]],l:[[-8,0,0],[7,0,-7]]},
  glad:{eye:'^',h:[[-12.5,-6.5,0],[12,8,0]]}};
const mirror=p=>({...p,y:-p.y,by:-p.by,r:-p.r,spin:-p.spin,lean:-p.lean,u:-p.u,h:[p.h[1],p.h[0]].map(q=>q&&[-q[0],q[1],q[2]]),l:[p.l[1],p.l[0]].map(q=>[-q[0],q[1],q[2]]),...(p.fk?{fk:[p.fk[1],p.fk[0]].map(q=>q&&[q[0],-q[1],q[2],-q[3],q[4]])}:{}),...(Array.isArray(p.eye)?{eye:[p.eye[1],p.eye[0]]}:{})});
/* ---- who drives the legs. toFK and toIK turn a pose from one into the other and it looks the same as before; which: 0, 1 or both ---- */
const toFK=(p,w)=>({...p,fk:[0,1].map(i=>w===undefined||w===i?Blue.joints(p,i):p.fk&&p.fk[i]||null)}),toIK=(p,w)=>{if(!p.fk)return p;const C0=12.5+Math.max(p.air?-99:(p.sq||0)>0?-2:-3,R(p.dy||0)),l=p.l.map((q,i)=>{if(!p.fk[i]||w!==undefined&&w!==i)return q;const e=Blue.limb(p,i)[2];return[e[0],p.air?e[1]:Math.max(0,e[1]+C0),e[2]]}),fk=p.fk.map((q,i)=>w===undefined||w===i?null:q);return{...p,l,fk:fk[0]||fk[1]?fk:null}};
const turnTo=(a,b,k)=>{let d=b-a;d-=Math.round(d/6.2832)*6.2832;return a+d*k};
const lerp=(a,b,k)=>typeof a==='number'&&typeof b==='number'?a+(b-a)*k:Array.isArray(a)&&Array.isArray(b)?a.map((v,i)=>lerp(v,b[i],k)):k<.5?a:b,blend=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const o={};for(const n in b)if(n!=='fk')o[n]=n==='eye'||n==='air'||n==='sq'?(k<.5?a[n]:b[n]):lerp(a[n],b[n],k);
  /* both feet on the ground: they slide or step (ik). As soon as one of the two poses is in the air the joints are turned instead, so that a foot swings round in an arc */
  if(a.air||b.air||a.fk||b.fk){const A=toFK(a).fk,B=toFK(b).fk;o.fk=A.map((q,i)=>q.map((v,j)=>j===4?v+(B[i][j]-v)*k:turnTo(v,B[i][j],k)))}return o};
/* K: [[0,'coil'],[3,'rise','b'],…]  k: twelfths since it began */
/* a whole number asks for that pose; anything between two is only answered when he is smooth (silk.js) */
const between=f=>(k,o)=>Silk.on&&Math.abs(k-Math.round(k))>1e-4?Silk.soft(n=>f(n,o),k):f(k,o),seq=(K,k)=>between(n=>seq0(K,n))(k);
function seq0(K,k){k=Math.max(0,Math.floor(k+.001));let i=0;while(i<K.length-1&&k>=K[i+1][0])i++;const a=K[i],b=K[i+1],P0=q=>V(...(Array.isArray(q)?q:[q]));if(!b)return P0(a[1]);return blend(P0(a[1]),P0(b[1]),E[b[2]||'e']((k-a[0])/(b[0]-a[0])))}
/* six poses to a stride: he lands on a foot, sinks over it while the other knee comes through, and is off the ground again. st: how many of his pixels he gets on per pose; the foot that carries him goes back exactly as fast */
const RUN=[[[1.05,.35],[-1.15,.7],0,0],[[.05,0],[-.75,1.05],-2,0],[[-1,0],[.85,.75],2,-1]],WALK=[[[1,0],[-1,.2],0],[[.5,0],[-.8,.9],-1],[[0,0],[.1,1],0],[[-.5,0],[.95,.5],1]];
/* how far in front of him a hand has to be to be seen X beside him */
const ahead=(X,a)=>(X-a*Math.cos(SD))/Math.sin(SD);
const run=between((k,o)=>run0(k,o)),walk=between((k,o)=>walk0(k,o));
function run0(k,o={}){k=((Math.floor(k+.001)%6)+6)%6;const m=k>2,st=o.st||8.7,z=Math.min(1,.45+st/14),[A,B_,dy,sq]=RUN[k%3],leg=(s,q)=>[s*4,Math.round(q[1]*8*z),q[0]*st*1.12],a=k%3,f=[13.5,3,-13.5][a],u=[1,-7.5,-1][a],F=.35+.65*z*(o.arms??1);
  /* the hands swing against the legs, low when they pass him and high when they turn back */const near=[-6,u,ahead(-f*F,-6)],far=[6,[-1,-7,2.5][a],ahead(f*F,6)];
  return V(side({p:-.05,dy:Math.round(dy*z),sq:st>5?sq:0,lean:st>7?3:st>4?2:1,h:m?[[-6,far[1],ahead(f*F,-6)],[6,near[1],ahead(-f*F,6)]]:[near,far],l:m?[leg(-1,B_),leg(1,A)]:[leg(-1,A),leg(1,B_)]}),o.p||{})}
/* eight to a stride */
const walk0=(k,o={})=>{k=((Math.floor(k+.001)%8)+8)%8;const m=k>3,st=o.st||2.8,[A,B_,dy]=WALK[k%4],leg=(s,q)=>[s*4,Math.round(q[1]*4),q[0]*st*2.1],a=k%4,f=[11.5,8,-1,-9][a],u=[-5,-6.5,-7,-6][a],near=[-7,u,ahead(-f,-7)],far=[7,u,ahead(f,7)];return V(side({dy,h:m?[[-7,u,ahead(f,-7)],[7,u,ahead(-f,7)]]:[near,far],l:m?[leg(-1,B_),leg(1,A)]:[leg(-1,A),leg(1,B_)]}),o.p||{})};
/* ---- what he feels, told by the eyes alone. feel(pose, name, k): k twelfths since it came over him. The lids drop for a pose and come up on the new look; a blink, a laugh or a wound
   that is already in the pose stays as it is ---- */
const every=(k,n,a,b,w=2)=>k%n<w?b:a,EMO={calm:()=>'o',firm:()=>'firm',angry:k=>every(k+9,34,'angry','rage',4),rage:k=>every(k,17,'rage','angry',3),sad:k=>every(k+20,38,'sad','low',3),teary:k=>['tear','tear','tear2','tear','sad'][(k>>2)%5],soft:k=>every(k,26,'soft','^',9),glad:()=>'^',
  awe:k=>(k>>2)%3===2?'awe2':'awe',tired:k=>k%20<13?'half':k%20<17?'low':'-',scared:k=>every(k+3,11,'O','wide'),shock:k=>k<4?'wide':'O',pain:k=>every(k,7,'tight','x',1),dizzy:k=>'dz'+(k>>1&3),doubt:()=>['o','half'],smug:k=>every(k+15,30,'smug',['smug','firm'],8),wink:k=>k%24<9?['o','^']:'^',love:()=>'heart'};
function feel(p,name,k){const e=p.eye||'o';if(!name||e!=='o'&&!(e==='O'&&name==='scared')||!EMO[name])return p;k=Math.floor(k+.001);if(k<0)return p;return{...p,eye:name==='calm'?'o':k===0&&name!=='shock'?'low':EMO[name](k)}}
/* L: [[from second, name], …] */
const mood=(p,L,T)=>{let i=-1;while(i<L.length-1&&T>=L[i+1][0]-.0001)i++;return i<0?p:feel(p,L[i][1],(T-L[i][0])*FPS)};
const breathe=(k,...p)=>V({eye:Math.floor(k)%31<2?'-':'o',sq:(Math.floor(k)>>3)%4===3?1:0},...p);
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),u=new Uint32Array(im.data.buffer),A=new Uint8Array(W*H),B=new Uint8Array(W*H);let tick=0;const CODE={b:1,k:2,l:3,m:4,w:5,c:6};
let beat=0,ids=0;
function make(){const id='r'+ids++;
  function render(p,o={}){const f=own(p),m=p.dir||1,s=f.u||0,T=o.tick??tick,q=o.seed||0;A.fill(0);Blue.figure(f,(x,y,k)=>{x+=s;if(m<0)x=-1-x;x+=OX;y=OY-y;if(x>=0&&x<W&&y>=0&&y<H)A[y*W+x]=CODE[k]||1});
    if(o.slip){B.set(A);for(let j=0;j<H;j++){const a=h2(j>>1,T,q+5);if(a>=o.slip)continue;const d=R((h2(j>>1,T,q+6)-.5)*o.slip*W*.5);for(let i=0;i<W;i++){const x=i-d;A[j*W+i]=x>=0&&x<W?B[j*W+x]:0}}}
    const body=rgb(o.pal?.body||Blue.C.b),ink=rgb(o.pal?.ink||Blue.C.k),to=o.flash?[255,255,255]:o.tint?rgb(o.tint[0]):body,k=o.flash||(o.tint?o.tint[1]:0),pack=a=>(255<<24|R(mx(a[2],to[2],k))<<16|R(mx(a[1],to[1],k))<<8|R(mx(a[0],to[0],k)))>>>0,P1=pack(body),PP=[0,P1,pack(ink),pack(o.pal?.line?rgb(o.pal.line):rgb(Blue.C.l)),pack(rgb(Blue.C.m)),pack(rgb('#ffffff')),pack(rgb(Blue.C.c))],L=o.line&&(a=>(255<<24|a[2]<<16|a[1]<<8|a[0])>>>0)(rgb(o.line)),top=OY-28,low=OY;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=j*W+i;let v=A[n],w=0;if(v)w=PP[v];else if(L&&(i&&A[n-1]||i<W-1&&A[n+1]||j&&A[n-W]||j<H-1&&A[n+W]))w=L;if(w&&o.gone&&h2(i,j,q+11)<o.gone)w=0;if(w&&o.wipe){const y=(j-top)/(low-top);if(o.wipe>0?y<o.wipe:y>1+o.wipe)w=0}u[n]=w}
    g.putImageData(im,0,0);return[c,OX,OY+1]}
  /* z: screen pixels to one of his. Any number: he is exactly where he is meant to be, and exactly as big */
  let turn=0,seen=-1;
  function draw(x,X,Y,size,p,o={}){if(Silk.on){if(seen!==beat){seen=beat;turn=0}Silk.draw(x,X,Y,o.z||size/9,own(p,1),{tick,...o,dir:p.dir},(o.slot||id+':'+turn++));return o.z||1}const m=x.getTransform(),sc=Math.hypot(m.a,m.b),z=o.z||Math.max(.5,size*sc/9),[s,ox,oy]=render(p,o),px=m.a*X+m.c*Y+m.e-ox*z,py=m.b*X+m.d*Y+m.f-oy*z;x.save();x.setTransform(1,0,0,1,0,0);if(o.alpha!==undefined)x.globalAlpha=o.alpha;Blue.put(x,s,px,py,W*z,H*z);x.restore();return z}
  return{render,draw}}
return{make,toFK,toIK,feel,mood,EMO,V,Q,mirror,blend,seq,run,walk,breathe,play,pose,mix,clip,FPS,POSES:P,CLIPS:C,LIVE,ease:E,set tick(v){tick=v;beat++}}})();
