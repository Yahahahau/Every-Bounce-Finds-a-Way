/* Silk: Blue without his pixels. The same puppet, the same poses, the same feelings as in blue.js and rig.js, but drawn as smooth shapes and moved in every single frame.
   It is switched on and off in the settings (Silk.on). With it off nothing in here is used and he is the pixel friend he always was.

   HOW TWELVE POSES A SECOND BECOME A MOVEMENT
     1  between     Silk.avg takes the poses before, now and after with the weights of a quadratic B-spline: the hand slows down where it turns round and is fastest half way (spacing)
     2  weight      every part then hangs on a spring of its own (Silk.draw keeps one set for each slot): the eyes are there first, then the head, the body, and the hands last; they go a little
                    too far and settle (overlap, follow-through). Feet are held almost stiff, so that a foot on the ground stays there
     3  jelly       what his place does to him: long while he is fast, pressed when he lands or stops (squash and stretch, always the same volume). Hands stretch along their own way
     4  eyes        each is one closed line of 40 points, so any feeling grows out of any other one, and a blink is a real lid
   Silk.v3(pose)    any pose of the mazes in the terms of Blue.body3        Silk.draw(ctx,x,y,U,pose,look,slot)   x,y: the ground under him, U: the size of one of his old pixels */
const Silk=(()=>{
const PI=Math.PI,T2=PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mx=(a,b,k)=>a+(b-a)*k,hyp=Math.hypot,near=d=>d-Math.round(d/T2)*T2,h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
let want=()=>false;

/* ---------- the eyes. In his own pixels, the middle of the eye at 0,0, y up; drawn for the eye on the left (x<0 is outside), the other one is the mirror image ---------- */
const M=40;
function even(V){const n=V.length,L=[0];for(let i=0;i<n;i++){const a=V[i],b=V[(i+1)%n];L.push(L[i]+hyp(b[0]-a[0],b[1]-a[1]))}const P=[];let j=0;for(let i=0;i<M;i++){const s=L[n]*i/M;while(L[j+1]<s)j++;const a=V[j],b=V[(j+1)%n],u=(s-L[j])/(L[j+1]-L[j]||1);P.push(mx(a[0],b[0],u),mx(a[1],b[1],u))}return P}
const oval=(w,h,x0=0,y0=0,top,low)=>{const V=[];for(let i=0;i<72;i++){const a=PI-i/72*T2,x=Math.cos(a)*w+x0;let y=Math.sin(a)*h+y0;if(top)y=Math.min(y,top(x));if(low)y=Math.max(y,low(x));V.push([x,y])}return even(V)};
/* a line of the pen */const pen=(C,th)=>{const A=[],B=[],n=C.length;C.forEach((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy)||1,q=th/2;A.push([p[0]-dy/l*q,p[1]+dx/l*q]);B.unshift([p[0]+dy/l*q,p[1]-dx/l*q])});return even(A.concat(B))},bow=(w,f)=>Array.from({length:17},(_,i)=>{const x=-w+w*2*i/16;return[x,f(x/w)]}),bent=(w,h)=>[[-w,h],[-w*.3,h*.52],[w*.62,h*.1],[w*.8,0],[w*.62,-h*.1],[-w*.3,-h*.52],[-w,-h]];
const HEART=(()=>{const V=[];for(let i=0;i<72;i++){const a=PI*1.35-i/72*T2,x=Math.sin(a)**3,y=(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;V.push([x*2.15,y*2.05+.15])}return even(V)})();
/* outline, then: hole (1 empty), glint x y r, second glint, tear, swirl */
const X=(P,o={})=>P.concat([o.hole||0,...(o.gl||[-.45,.8,0]),o.g2||0,o.tear||0,o.sw||0]),EYE={o:X(oval(1.8,2.05)),O:X(oval(1.02,1.1)),'^':X(pen(bow(1.75,u=>.75-1.55*u*u),.95)),'-':X(pen(bow(1.85,u=>-.75+.22*u*u),.78)),x:X(pen(bent(1.75,1.55),.9)),tight:X(pen(bent(1.9,1.35),1.2)),
  angry:X(oval(1.95,2.05,0,0,x=>.85-.6*x)),rage:X(oval(2.05,1.75,0,-.2,x=>.3-.52*x)),firm:X(oval(1.95,2,0,0,x=>.95-.16*x)),sad:X(oval(1.95,2.05,0,0,x=>.8+.58*x)),half:X(oval(1.9,2,0,0,()=>.7)),low:X(oval(1.9,1.95,0,0,()=>-.35)),soft:X(pen(bow(1.75,u=>-.85+1.35*u*u),.95)),smug:X(oval(2,1.5,0,0,()=>.85,x=>-.62-.16*x)),
  wide:X(oval(2.15,2.4),{hole:.58}),awe:X(oval(1.95,2.2),{gl:[-.5,.9,.62]}),awe2:X(oval(1.95,2.2),{gl:[.45,.75,.62]}),tear:X(oval(1.98,2.2),{gl:[-.5,.9,.66],g2:.4}),tear2:X(oval(1.98,2.1),{gl:[-.5,.8,.62],g2:.34,tear:1}),heart:X(HEART,{gl:[-.85,.75,.34]}),dz:X(oval(2.15,2.15),{hole:.8,sw:1})};
EYE.X=EYE.x.map((v,i)=>i<M*2&&i%2===0?-v:v);
const mirrorEye=(E,n)=>E.map((v,i)=>i<M*2?(i%2?v:-v):i===M*2+1&&!/^(awe|tear)/.test(n)?-v:v),EYE2={};for(const n in EYE)EYE2[n]=mirrorEye(EYE[n],n);
const eyeOf=e=>{const[a,b]=Array.isArray(e)?e:[e,e],k=n=>n&&n.startsWith('dz')?'dz':n;return[EYE[k(a)]||EYE.o,EYE2[k(b)]||EYE2.o]};

/* ---------- poses ---------- */
const HS=[[-12.5,-6.5,0],[12.5,-6.5,0]],up=d=>d<0?d*1.4:d;
/* a pose of the mazes and the talks, turned into one that has a depth */
function v3(f){if(f.v3)return f;const hand=(k,m)=>{if(!k||k==='gone')return null;const free=Array.isArray(k),[x,y]=free?k:Blue.HAND[k];if(free)m=x<0?-1:1;return[m*(Math.abs(x)+.5),y-12.5,0]},[A,B]=f.feet||[[0,f.leg>0?1:0],[0,f.leg<0?1:0]];
  return{v3:1,y:0,p:0,r:0,by:0,spin:0,dy:0,off:up(f.dy||0),u:f.u||0,sq:f.sq||0,lean:f.lean||0,lx:f.lx||0,ly:f.ly||0,eye:f.eye,air:0,prop:f.prop,h:[hand(f.L,-1),hand(f.R,1)],l:[[-4+A[0],A[1]*1.7,0],[4+B[0],B[1]*1.7,0]]}}
const NUM=['dy','off','u','sq','lean','lx','ly'],ANG=['p','r','spin'];
/* L: [[weight, pose], ...]; the heaviest one says what cannot be mixed. One pose that is in the air turns the legs by their joints, as in Rig.blend */
function avg(L){L=L.filter(q=>q[0]>0&&q[1]);if(!L.length)return null;let W=0,m=L[0];for(const q of L){W+=q[0];if(q[0]>m[0])m=q}const c=v3(m[1]);if(L.length===1)return{...c,raw:1};const S=L.map(([w,p])=>[w/W,v3(p)]),o={...c,raw:1};
  for(const n of NUM){let s=0;for(const[w,p]of S)s+=w*(p[n]||0);o[n]=s}for(const n of ANG){let s=0;const a=c[n]||0;for(const[w,p]of S)s+=w*near((p[n]||0)-a);o[n]=a+s}
  {const a=c.y||0,b=c.by??a;let s=0,z=0;for(const[w,p]of S){s+=w*near((p.y||0)-a);z+=w*near((p.by??(p.y||0))-b)}o.y=a+s;o.by=b+z}
  o.hv=[0,1].map(i=>S.reduce((s,[w,p])=>s+w*(p.hv?p.hv[i]:(p.h||HS)[i]?1:0),0));o.h=[0,1].map(i=>{let t=0,r=[0,0,0];for(const[w,p]of S){const q=(p.h||HS)[i];if(q){t+=w;for(let j=0;j<3;j++)r[j]+=w*q[j]}}return t>0?r.map(v=>v/t):null});
  if(S.some(q=>q[1].air||q[1].fk)){const J=S.map(([w,p])=>[w,Rig.toFK({...p,raw:1}).fk]),z=Rig.toFK({...c,raw:1}).fk;o.fk=[0,1].map(i=>z[i].map((v,j)=>{let s=0;for(const[w,k]of J)s+=w*(j===4?k[i][j]-v:near(k[i][j]-v));return v+s}))}
  else o.l=[0,1].map(i=>[0,1,2].map(j=>S.reduce((s,[w,p])=>s+w*(p.l||Q_)[i][j],0)));
  return o}
const Q_=[[-4,0,0],[4,0,0]];
/* fn(k) gives the pose of twelfth k; what is there at k and a bit */
const soft=(fn,k)=>{const n=Math.floor(k+1e-6),q=cl(k-n);return avg([[.5*(1-q)*(1-q),fn(n-1)],[.5+q*(1-q),fn(n)],[.5*q*q,fn(n+1)]])};
/* the same for somebody who can only be asked as time goes by: he is told each new pose, and answers for the moment in between */
class Tape{constructor(){this.a=[]}push(p){p=v3(p);if(!this.a.length)this.a=[p,p,p];else{this.a.shift();this.a.push(p)}}clear(){this.a=[]}at(q){const[a,b,c]=this.a;if(!c)return null;q=cl(q);return avg([[.5*(1-q)*(1-q),a],[.5+q*(1-q),b],[.5*q*q,c]])}}

/* ---------- the springs: [how quick, how damped] ---------- */
const HEAD=[34,.8],TORSO=[27,.74],SQ=[42,.4],LEAN=[25,.52],GAZE=[46,.85],PLACE=[70,1],HEIGHT=[40,.58],HAND=[33,.56],FOOT=[72,1],SPEC=[HEAD,HEAD,HEAD,TORSO,[38,.85],SQ,LEAN,GAZE,GAZE,PLACE,PLACE,HEIGHT,...Array(6).fill(HAND),...Array(14).fill(FOOT)],LID=[56,.82];
function pack(p){const sq=p.sq||0,air=!!p.air,low=-3+cl(sq),dy=air?p.dy||0:Math.max(low,p.dy||0),C=12.5+dy,f={...p,raw:1},n=[p.y||0,p.p||0,p.r||0,p.by??(p.y||0),p.spin||0,sq,p.lean||0,p.lx||0,p.ly||0,p.off||0,p.u||0,C],h=p.h||HS;for(let i=0;i<2;i++)n.push(...(h[i]||HS[i]));
  for(let i=0;i<2;i++){const[,k,e]=Blue.limb(f,i),hi=air?1:e[1]+C,back=e[2]-k[2]<-1.2,tp=back&&hi>.6?-.75:!back&&!air&&hi>.6&&hi<3&&e[2]>7?.5:0;n.push(k[0],k[1]+C,k[2],e[0],e[1]+C,e[2],tp)}
  return{n,hv:p.hv||[h[0]?1:0,h[1]?1:0],air:air?1:0}}
const SL=new Map(),R0=22.5;
function drive(slot,p,X0,Y0,U){const now=performance.now()/1000,{n,hv,air}=pack(p),E=eyeOf(p.eye||'o');let s=SL.get(slot);if(SL.size>60&&!s)SL.clear();
  if(!s||now-s.t>.25||hyp(X0-s.X,Y0-s.Y)>U*60||now<s.t){s={x:n.slice(),v:n.map(()=>0),e:E.map(q=>q.slice()),w:E.map(q=>q.map(()=>0)),hv:hv.slice(),air,t:now,X:X0,Y:Y0,b:new Act.Body(R0)};SL.set(slot,s)}
  let dt=Math.min(.05,now-s.t);s.t=now;s.X=X0;s.Y=Y0;if(dt>0){const N=Math.ceil(dt*240),h=dt/N;
    for(let i=0;i<n.length;i++){const[w,z]=SPEC[i],t=i<5?s.x[i]+near(n[i]-s.x[i]):n[i];let x=s.x[i],v=s.v[i];for(let k=0;k<N;k++){v+=(w*w*(t-x)-2*z*w*v)*h;x+=v*h}s.x[i]=x;s.v[i]=v}
    const[w,z]=LID;for(const i of[0,1]){const A=s.e[i],V=s.w[i],T=E[i];for(let j=0;j<T.length;j++){let x=A[j],v=V[j];for(let k=0;k<N;k++){v+=(w*w*(T[j]-x)-2*z*w*v)*h;x+=v*h}A[j]=x;V[j]=v}}
    const f=1-Math.exp(-dt*22);s.hv=s.hv.map((v,i)=>v+(hv[i]-v)*f);s.air+=(air-s.air)*(1-Math.exp(-dt*30));s.b.step(dt,(X0/U+s.x[10])*2.5,(Y0/U-s.x[9])*2.5)}
  return s}

/* ---------- the looks ---------- */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),INK=[0,0,0];
function figure(o,s,look={}){
  const q=s.x,[y,p,r0,by,spin,sq,lean,lx,ly,,,C]=q,base=rgb(look.pal?.body||Blue.C.b),ink=rgb(look.pal?.ink||Blue.C.k),to=look.flash?[255,255,255]:look.tint?rgb(look.tint[0]):base,tk=look.flash||(look.tint?look.tint[1]:0),paint=c=>{const m=c.map((v,i)=>Math.round(mx(v,to[i],tk)));return`rgb(${m})`},dim=(c,k)=>c.map((v,i)=>mx(v,[14,22,120][i],k)),lit=(c,k)=>c.map(v=>mx(v,255,k));
  const G=look.grow||0,B=paint(G?rgb(look.line):base),SH=G?B:paint(dim(base,.27)),EDGE=paint(rgb(Blue.C.l)),rx=9+(sq>0?.95*sq:.6*sq)+G,ry=9-(sq>0?.95*sq:.9*sq)+G,cy=C-(sq>0?2:1)*sq,r=r0-lean*.045,ea=s.b.ea*.8,eb=-s.b.eb*.8;
  const cs=Math.cos(spin),ss=Math.sin(spin),cb=Math.cos(by),sb=Math.sin(by),turn=a=>{const x=a[0]*cb+a[2]*sb,z=-a[0]*sb+a[2]*cb;return[x*cs-a[1]*ss,x*ss+a[1]*cs,z]};
  /* the jelly: along one line longer, across it thinner */const m=hyp(ea,eb),th=Math.atan2(eb,ea)/2,ct=Math.cos(th),st=Math.sin(th),e1=Math.exp(m),e2=1/e1,J=(x,Y)=>{const a=(x*ct+Y*st)*e1,b=(-x*st+Y*ct)*e2;return[lean+a*ct-b*st,cy+a*st+b*ct]};
  o.lineCap=o.lineJoin='round';
  const legs=[0,1].map(i=>{const b=18+i*7,k=[q[b],q[b+1]-C,q[b+2]],e=[q[b+3],q[b+4]-C,q[b+5]],H=turn([i?4:-4,-5,0]),K=turn(k),F=turn(e),tp=q[b+6];return{z:(H[2]+K[2]+F[2])/3,k:K,front:s.air>.5&&K[2]>1.5&&q[b+1]-C>-6.2,draw(c,wd=2.35){const ox=lean*.85,Y=v=>C+v+1.05,u=turn([0,Math.sin(tp),Math.cos(tp)]),l=Math.abs(sb)*2.3,d=hyp(u[0],u[1])||1;o.strokeStyle=c;o.lineWidth=wd+G*2;o.beginPath();o.moveTo(H[0]+lean,Y(H[1]));
        /* a knee is round */const kx=K[0]+ox,ky=Y(K[1]),fx=F[0]+lean*.25*(s.air),fy=Y(F[1]);o.lineTo(mx(H[0]+lean,kx,.72),mx(Y(H[1]),ky,.72));o.quadraticCurveTo(kx,ky,mx(fx,kx,.72),mx(fy,ky,.72));o.lineTo(fx,fy);if(l>.12)o.lineTo(fx+u[0]/d*l,fy+u[1]/d*l*.7);o.stroke()}}}).sort((a,b)=>a.z-b.z);
  const flat=Math.abs(sb)<.3;legs[0].draw(flat?B:SH);legs[1].draw(B);
  const body=()=>{o.beginPath();for(let i=0;i<48;i++){const a=i/48*T2,[X1,Y1]=J(Math.cos(a)*rx,Math.sin(a)*ry);i?o.lineTo(X1,Y1):o.moveTo(X1,Y1)}o.closePath()};
  const hands=[0,1].map(i=>{const b=12+i*3,t=turn([q[b],q[b+1],q[b+2]]),v=turn([s.v[b],s.v[b+1],s.v[b+2]]);return{t,v,k:s.hv[i]}}),hand=(H,over)=>{if(H.k<.03)return;const X1=H.t[0]+lean*cl((H.t[1]+9)/5),Y1=Math.max(s.air>.5?-99:2.4,C+H.t[1]+.4-(sq>0?sq:0)),sp=hyp(H.v[0],H.v[1]),k=Math.min(.42,sp/560),a=Math.atan2(H.v[1],H.v[0]),R=(2.62+G)*Math.sqrt(cl(H.k));
      const shape=g=>{o.beginPath();o.ellipse(X1,Y1,(R+g)*(1+k),(R+g)/(1+k*.8),a,0,T2)};if(over&&!G){/* where it lies on him it has an edge, and nowhere else */o.save();body();o.clip();shape(.62);o.fillStyle=EDGE;o.fill();o.restore()}shape(0);o.fillStyle=over||flat?B:SH;o.fill();
      if(!G){o.save();shape(0);o.clip();o.fillStyle=SH;o.beginPath();o.rect(X1-9,Y1-9,18,18);o.ellipse(X1-.55,Y1+.65,R*1.04*(1+k),R*1.04,a,0,T2);o.fill('evenodd');o.restore()}};
  for(const H of hands)if(H.t[2]<-.01)hand(H,false);
  body();o.fillStyle=B;o.fill();if(G){for(const H of hands)if(H.t[2]>=-.01)hand(H,true);return}
  o.save();body();o.clip();/* light from the upper left, as on everything else in the game */o.fillStyle=SH;o.beginPath();o.rect(lean-30,cy-30,60,60);{const[X1,Y1]=J(-1.5,1.9);o.ellipse(X1,Y1,rx*1.06,ry*1.06,0,0,T2)}o.fill('evenodd');o.fillStyle=paint(lit(base,.34));{const[X1,Y1]=J(-rx*.52,ry*.71);o.beginPath();o.ellipse(X1,Y1,1.75,.85,.66,0,T2);o.fill()}
  /* the face lies on a ball */
  const cY=Math.cos(y),sY=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r),skin=(u,v)=>{let a=u/9,b=v/9;const l=hyp(a,b);if(l>.99){a*=.99/l;b*=.99/l}let c=Math.sqrt(Math.max(0,1-a*a-b*b)),t=a*cr-b*sr;b=a*sr+b*cr;a=t;t=b*cp+c*sp;c=-b*sp+c*cp;b=t;t=a*cY+c*sY;c=-a*sY+c*cY;a=t;if(c<0){const k=hyp(a,b)||1;a/=k;b/=k}const P=J((a*cs-b*ss)*rx,(a*ss+b*cs)*ry);P.push(c);return P};
  for(const i of[0,1]){const E=s.e[i],mu=(i?4:-4)+lx,mv=2.5+ly;if(skin(mu,mv)[2]<-.12)continue;const line=(k,c)=>{o.fillStyle=c;o.beginPath();for(let j=0;j<M;j++){const P=skin(mu+E[j*2]*k,mv+E[j*2+1]*k);j?o.lineTo(P[0],P[1]):o.moveTo(P[0],P[1])}o.closePath();o.fill()},K=paint(ink);line(1,K);o.strokeStyle=K;o.lineWidth=.34;o.stroke();
    const e=M*2,hole=E[e];if(hole>.04){line(hole,B);const w=E[e+6];if(w>.04){/* a swirl */o.strokeStyle=K;o.lineWidth=.62;o.globalAlpha*=cl(w);o.beginPath();for(let j=0;j<26;j++){const a=j*.42+s.t*9*(i?-1:1),d=.12+j*.072,P=skin(mu+Math.cos(a)*d,mv+Math.sin(a)*d);j?o.lineTo(P[0],P[1]):o.moveTo(P[0],P[1])}o.stroke();o.globalAlpha/=cl(w)}}
    const dot=(u,v,d,c,h=1)=>{if(d<.05)return;o.fillStyle=c;o.beginPath();for(let j=0;j<14;j++){const a=j/14*T2,P=skin(mu+u+Math.cos(a)*d,mv+v+Math.sin(a)*d*h);j?o.lineTo(P[0],P[1]):o.moveTo(P[0],P[1])}o.fill()};dot(E[e+1],E[e+2],E[e+3],'#fff');dot(.65,-.75,E[e+4],'#fff');
    if(E[e+5]>.05){const g=(s.t*1.1+i*.37)%1;dot(-.3*(i?-1:1),-1.7-g*4.5,.72*E[e+5]*(1-g*g*.7),Blue.C.c,1.35)}}
  o.restore();
  for(const l of legs)if(l.front){o.save();body();o.clip();l.draw(EDGE,3.5);o.restore();l.draw(B)}
  for(const H of hands)if(H.t[2]>=-.01)hand(H,true)}

/* ---------- on the canvas ---------- */
const tmp=document.createElement('canvas'),tg=tmp.getContext('2d');
function draw(x,X0,Y0,U,p,look={},slot='a'){const s=drive(slot,v3(p),X0,Y0,U),dir=look.dir||p.dir||1;x.save();if(look.alpha!==undefined)x.globalAlpha=look.alpha;
  const X1=X0+s.x[10]*U,Y1=Y0-s.x[9]*U,go=(g)=>{if(look.line){figure(g,s,{...look,grow:.9})}figure(g,s,look)};
  if(!(look.gone||look.slip||look.wipe)){x.translate(X1,Y1);x.scale(U*dir,-U);go(x);x.restore();return}
  /* the damage of the films eats him in squares: drawn aside first */const m=x.getTransform(),k=cl(Math.hypot(m.a,m.b)*U,1,10),W=84,H=84,ox=42,oy=20;tmp.width=W*k;tmp.height=H*k;tg.save();tg.setTransform(k*dir,0,0,-k,ox*k,(H-oy)*k);go(tg);tg.restore();
  if(look.gone)for(let j=0;j<H;j+=1.5)for(let i=0;i<W;i+=1.5)if(h2(i*2,j*2,(look.seed||0)+11)<look.gone)tg.clearRect(i*k,j*k,1.5*k+.6,1.5*k+.6);
  if(look.wipe){const a=H-oy-28,c=28;if(look.wipe>0)tg.clearRect(0,0,W*k,(a+c*look.wipe)*k);else tg.clearRect(0,(a+c*(1+look.wipe))*k,W*k,H*k)}
  const T=look.tick||0;x.translate(X1,Y1);if(look.slip)for(let j=0;j<H;j+=2){const a=h2(j>>1,T,(look.seed||0)+5),d=a<look.slip?(h2(j>>1,T,(look.seed||0)+6)-.5)*look.slip*W*.5:0;x.drawImage(tmp,0,j*k,W*k,2*k,(-ox+d)*U,(j-H+oy)*U,W*U,2*U+.4)}else x.drawImage(tmp,-ox*U,(-H+oy)*U,W*U,H*U);x.restore()}

/* ---------- small things of his world, y up, in his pixels ---------- */
const ICON={bang(o){o.fillStyle='#fff';o.beginPath();o.roundRect(-1,2,2.1,4,1);o.fill();o.beginPath();o.arc(.05,.3,1.1,0,T2);o.fill()},heart(o){o.fillStyle=Blue.C.r;o.beginPath();o.moveTo(0,-1.6);o.bezierCurveTo(-3.2,.6,-1.9,3,0,1.5);o.bezierCurveTo(1.9,3,3.2,.6,0,-1.6);o.fill()},
  note(o){o.strokeStyle=o.fillStyle='#fff';o.lineWidth=.7;o.lineCap='round';o.beginPath();o.moveTo(.8,0);o.lineTo(.8,4);o.quadraticCurveTo(2.4,3.6,2.4,2.2);o.stroke();o.beginPath();o.ellipse(-.1,-.1,1.2,.85,.4,0,T2);o.fill()},zed(o){o.strokeStyle='#fff';o.lineWidth=.8;o.lineCap=o.lineJoin='round';o.beginPath();o.moveTo(-1.4,1.7);o.lineTo(1.3,1.7);o.lineTo(-1.4,-1.3);o.lineTo(1.3,-1.3);o.stroke()},
  star(o){o.fillStyle=Blue.C.y;o.beginPath();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?.85:2;o.lineTo(Math.cos(a)*r,Math.sin(a)*r)}o.fill()},spike(o){o.fillStyle=Blue.C.r;o.strokeStyle=Blue.C.r;o.lineJoin='round';o.lineWidth=.8;o.beginPath();o.moveTo(-4,.4);o.lineTo(4,.4);o.lineTo(0,6.6);o.closePath();o.fill();o.stroke()}};
/* a hand that flies by itself */
function fist(x,X0,Y0,R,vx=0,vy=0){const k=Math.min(.5,hyp(vx,vy)/2400),a=Math.atan2(vy,vx);x.save();x.translate(X0,Y0);x.rotate(a);x.scale(1+k,1/(1+k*.8));x.rotate(-a);x.fillStyle=Blue.C.b;x.beginPath();x.arc(0,0,R,0,T2);x.fill();x.clip();x.fillStyle='#2f4adb';x.beginPath();x.rect(-R*2,-R*2,R*4,R*4);x.arc(-R*.2,-R*.24,R*1.04,0,T2);x.fill('evenodd');x.restore()}
return{get on(){return want()},use(f){want=f},v3,avg,soft,Tape,draw,ICON,fist,EYE,drop(k){SL.delete(k)}}})();
