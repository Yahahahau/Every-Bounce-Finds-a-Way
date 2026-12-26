/* smiley: the one Chapter 3 is about. Of the same kind as the player's ball (same eyes, same pen), but it has smiled for so long that the line has grown all the way round its head.
   A real solid, worked out in space and drawn as flat vector shapes on a 2D canvas: no library, no pictures, sharp at any size, turned any way.
   Only the model lives here. What it does is in grin.js, how the town looks in grinview.js, what it says in says.js, its films in reel.js.

     Smiley.draw(ctx, x,y, r, {...Smiley.FACES.kind, q:Smiley.Q.ypr(yaw,pitch,roll)})       r: radius of the ball
     Smiley.mix(a,b,k)                   any state between two others (turns go the short way round)
     Smiley.Q.roll(q,dx,dy,r)            how it is turned after rolling dx,dy over the ground
     Smiley.Q.drag(q,dx,dy,r)            the same for a finger that pulls at its skin
     Smiley.lock(q,to,k)                 the value for f that keeps the face looking at `to` (default: you) while the body turns under it
     const s=Smiley.make('kind'); s.to('grin',6); s.step(dt); s.draw(ctx,x,y,r)              a puppet that remembers where it is and gets there by itself

   THE STATE. Everything may be animated; whatever is left out keeps its value from REST
     q      the way the whole body is turned [w,x,y,z]                f      the way the face has slid over the skin, on top of that
     tilt   how much the line smiles: .66 a smile, 0 a straight line, below 0 a frown. Seen from behind it is always the opposite
     sit    how high the line sits    reach  how far the line goes round, each side: PI all the way, .9 an ordinary smile
     lip    how far the lips have come apart; teeth fill what they leave free              pen  thickness of the line
     jaw    the head opens along the line, like a lid with its hinge at the back           bias 0: only the lower half moves .. 1: only the upper one
     teeth  how many in a row    bite  how long they are (1: they meet)    sharp 0 blocks .. 1 points    rough  how uneven
     eyeX eyeY eyeW eyeH    eye  [left,right] how far open    slant    hole  0 painted eyes .. 1 deep holes    glow  the light in them    look [x,y]
     wear   scratches, and on its back the days it has counted    crack 0..1    ea eb  jelly strain as in soft.js; smiley itself never uses it until the last film

   HOW IT IS BUILT. Two solid caps, cut apart along the plane of the mouth; each has its own sphere, its own rim, its own row of teeth, and turns round the hinge.
   The cap that is further away is drawn first with everything that belongs to it, then the nearer one: two convex things on either side of a plane can never be in each other's way.
   Light as in deep.js: a face is in the light or in the shade, nothing in between. */
const Smiley=(()=>{
const PI=Math.PI,T2=PI*2,sin=Math.sin,cos=Math.cos,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mx=(a,b,k)=>a+(b-a)*k,h1=i=>{const s=sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
/* ---- turning. x to the right, y down, z towards you. yaw: to its left or right, pitch: up, roll: clockwise ---- */
const Q={id:[1,0,0,0],
  axis(x,y,z,a){const l=Math.hypot(x,y,z)||1,s=sin(a/2)/l;return[cos(a/2),x*s,y*s,z*s]},
  mul:([a,b,c,d],[e,f,g,h])=>[a*e-b*f-c*g-d*h,a*f+b*e+c*h-d*g,a*g-b*h+c*e+d*f,a*h+b*g-c*f+d*e],inv:q=>[q[0],-q[1],-q[2],-q[3]],unit(q){const l=Math.hypot(...q)||1;return q.map(v=>v/l)},
  ypr(y=0,p=0,r=0){return Q.mul(Q.mul(Q.axis(0,1,0,y),Q.axis(1,0,0,p)),Q.axis(0,0,1,r))},
  slerp(a,b,k){let c=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=1;if(c<0){c=-c;s=-1}if(c>.9995)return Q.unit(a.map((v,i)=>mx(v,b[i]*s,k)));const t=Math.acos(c),d=sin(t),u=sin((1-k)*t)/d,w=sin(k*t)/d*s;return a.map((v,i)=>v*u+b[i]*w)},
  roll:(q,dx,dy,r)=>Q.unit(Q.mul(Q.axis(0,0,1,dx/r),dy?Q.mul(Q.axis(1,0,0,-dy/r),q):q)),drag:(q,dx,dy,r)=>Q.unit(Q.mul(Q.mul(Q.axis(0,1,0,dx/r),Q.axis(1,0,0,-dy/r)),q)),
  /* the shortest turn that takes `straight at you` to that direction */to([x,y,z]){const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;return z<-.9999?[0,0,1,0]:Q.unit([1+z,-y,x,0])}};
const mat=([w,x,y,z])=>[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y),2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x),2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)],ap=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[3]*p[0]+m[4]*p[1]+m[5]*p[2],m[6]*p[0]+m[7]*p[1]+m[8]*p[2]];
const lock=(q,to=[0,0,1],k=1)=>Q.slerp(Q.id,Q.mul(Q.inv(q),Q.to(to)),k);
/* ---- colours ---- */
const PAL={skin:'#fbd820',mid:'#edc218',shade:'#d79f0f',glint:'#fff3a8',ink:'#2b1d00',scar:'#c08a08',tooth:'#fffdf3',tooth2:'#d8cda6',gum:'#a3304f',gum2:'#6f1c3b',deep:'#1c0a18',tongue:'#e2536f',tongue2:'#b93657',pit:'#5a3a04',glow:'#ffffff'};
/* ---- how it stands when nobody asks for anything ---- */
const REST={q:Q.id,f:Q.id,tilt:.66,sit:.05,reach:PI,lip:0,pen:.068,jaw:0,bias:.42,teeth:24,bite:1,sharp:0,rough:.35,eyeX:.33,eyeY:-.3,eyeW:.115,eyeH:.2,eye:[1,1],slant:0,hole:0,glow:0,look:[0,0],wear:1,crack:0,ea:0,eb:0};
const FACES={
  kind:{},                                                                                   // the ordinary smile
  grin:{lip:.46,tilt:.7,sit:.0,pen:.05,hole:1,glow:1,eyeW:.12,eyeH:.235,eyeY:-.37,rough:.5},  // the horrible one, teeth closed
  gape:{lip:.34,tilt:.62,sit:.06,pen:.05,jaw:1.05,hole:1,glow:1,eyeW:.13,eyeH:.2,eyeY:-.42,rough:.5,sharp:.2}, // and open
  flat:{tilt:.04,sit:.2,eyeH:.2},                                                              // the smile let go of, for a moment
  young:{reach:.86,tilt:.7,sit:.02,wear:0,pen:.065}};                                           // long ago: a line with two ends
/* ---- plane geometry ---- */
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=(R,p)=>{while(R.length>1){const a=R[R.length-2],b=R[R.length-1];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])<=1e-9)R.pop();else break}R.push(p)},A=[],B=[];for(const p of P)h(A,p);for(let i=P.length;i--;)h(B,P[i]);A.pop();B.pop();return A.concat(B)}
/* what two convex outlines have in common; both as hull() gives them */
function both(A,C){let O=A;for(let i=0,n=C.length;i<n&&O.length;i++){const a=C[i],b=C[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],S=[];let p=O[O.length-1],u=dx*(p[1]-a[1])-dy*(p[0]-a[0]);for(const q of O){const v=dx*(q[1]-a[1])-dy*(q[0]-a[0]);if(u<0!==v<0){const k=u/(u-v);S.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])}if(v>=0)S.push(q);p=q;u=v}O=S}return O}
const LIGHT=(()=>{const l=[-.42,-.52,.74],n=Math.hypot(...l);return l.map(v=>v/n)})(),DARK=.1,RIM=72;
/* the part of a ball that lies in the light, seen from the front: always the same, because the lamp does not turn with it */
const litBy=DARK=>{const[x,y,z]=LIGHT,P=[],s=Math.sqrt(1-DARK*DARK),u=[z,0,-x],lu=Math.hypot(...u),a=u.map(v=>v/lu),b=[y*a[2]-z*a[1],z*a[0]-x*a[2],x*a[1]-y*a[0]];for(let i=0;i<96;i++){const t=i/96*T2,p=[0,1,2].map(j=>LIGHT[j]*DARK+s*(a[j]*cos(t)+b[j]*sin(t)));if(p[2]>0)P.push([p[0],p[1]]);const c=cos(t),d=sin(t);if(c*x+d*y>DARK)P.push([c,d])}return hull(P)},LIT=litBy(DARK),/* the seam between light and shade is not a knife */HALF=litBy(-.17),/* where the lamp itself is seen */GLINT=(()=>{const P=[];for(let i=0;i<22;i++){const t=i/22*T2,a=cos(t)*.17,b=sin(t)*.085,c=cos(-.72),d=sin(-.72);P.push([-.47+a*c-b*d,-.6+a*d+b*c])}return hull(P)})();
const CIRCLE=Array.from({length:96},(_,i)=>[cos(i/96*T2),sin(i/96*T2)]);
/* what is scratched into its skin, in the body's own space: [points, how dark]. The bars on the back are days */
const SKIN=(()=>{const L=[],on=(x,y,b)=>{const z=Math.sqrt(Math.max(0,1-x*x-y*y));return[x,y,b?-z:z]};
  for(let g=0;g<3;g++){const X=.4-g*.4,Y=.16+(g%2)*.05;for(let i=0;i<4;i++){const x=X-.1+i*.062;L.push([[0,1,2,3].map(j=>on(x+.012*sin(i*3+j),Y-.13+j*.085,1)),1])}if(g<2)L.push([[0,1,2,3,4].map(j=>on(X-.16+j*.082,Y+.09-j*.045,1)),1])}
  const nick=(yaw,pit,len,a)=>{const m=mat(Q.ypr(yaw,pit,0));L.push([[-1,-.33,.33,1].map(u=>{const p=[u*len*cos(a),u*len*sin(a)+.02*(1-u*u),1],l=Math.hypot(...p);return ap(m,p.map(v=>v/l))}),.8])};
  nick(1.25,.35,.1,.6);nick(1.36,.27,.07,.6);nick(-1.35,-.2,.11,-.5);nick(-1.7,.5,.08,.3);nick(2.2,-.75,.09,1);nick(.5,1.05,.08,-.3);nick(-2.4,.8,.1,.9);nick(-.75,.95,.05,-.9);return L})();
const CRACKS=[0,1,2,3,4].map(k=>{const m=mat(Q.ypr([.55,-.8,2.3,-2.5,1.5][k],[.75,.55,.5,-.35,-.3][k],k)),P=[];let x=0,y=0,a=k*1.3;for(let i=0;i<9;i++){const p=[x,y,1],l=Math.hypot(...p);P.push(ap(m,p.map(v=>v/l)));a+=(h1(k*9+i)-.5)*2.1;x+=cos(a)*.085;y+=sin(a)*.085}return P});

function draw(o,X,Y,R,st={}){
  const s={...REST,...st},C={...PAL,...s.pal},mq=mat(s.q),mv=mat(Q.mul(s.q,s.f)),tau=s.tilt,d=s.sit,rho=Math.sqrt(1-d*d),pen=s.pen;
  o.save();o.translate(X,Y);if(s.ea||s.eb){const m=Math.hypot(s.ea,s.eb),t=Math.atan2(s.eb,s.ea)/2;o.rotate(t);o.scale(Math.exp(m),Math.exp(-m));o.rotate(-t)}o.scale(R,R);o.lineJoin=o.lineCap='round';
  const fill=(P,c)=>{if(P.length<3)return;o.fillStyle=c;o.beginPath();o.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)o.lineTo(P[i][0],P[i][1]);o.closePath();o.fill()},edge=(P,c,w)=>{if(P.length<3)return;o.strokeStyle=c;o.lineWidth=w;o.beginPath();o.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)o.lineTo(P[i][0],P[i][1]);o.closePath();o.stroke()};
  /* the plane of the mouth, in the face's own space: n points at the chin, e to the front along the plane, H is the hinge */
  const n=[0,cos(tau),-sin(tau)],e=[0,sin(tau),cos(tau)],H=[0,n[1]*d-e[1]*rho,n[2]*d-e[2]*rho],shut=s.lip<.012&&s.jaw<.012,OUT=.085;
  /* one half of the head. g 1: the lower, -1: the upper */
  const half=g=>{const la=s.lip*(g>0?.5:.5),th=s.jaw*(g>0?1-s.bias:s.bias),c1=cos(la),s1=sin(la)*g,n1=[0,n[1]*c1-e[1]*s1,n[2]*c1-e[2]*s1],e1=[0,e[1]*c1+n[1]*s1,e[2]*c1+n[2]*s1],d1=n1[1]*H[1]+n1[2]*H[2];
    /* turned round the hinge, then into the world */const cj=cos(th),sj=sin(th)*g,J=p=>{const y=p[1]-H[1],z=p[2]-H[2],a=y*e[1]+z*e[2],b=y*n[1]+z*n[2],A=a*cj-b*sj,B=a*sj+b*cj;return ap(mv,[p[0],H[1]+e[1]*A+n[1]*B,H[2]+e[2]*A+n[2]*B])};
    const O=J([0,0,0]),nv=(()=>{const a=J(n1);return[a[0]-O[0],a[1]-O[1],a[2]-O[2]]})();
    /* a ring on the skin, at distance u from the rim towards the cap; k: drawn in towards the axis; dep: sunk below the cut */const ring=(a,u=0,k=1,dep=0)=>{const D=d1+g*u,q=Math.sqrt(Math.max(0,1-D*D))*k,E=D+g*dep;return J([sin(a)*q,n1[1]*E+e1[1]*q*cos(a),n1[2]*E+e1[2]*q*cos(a)])};
    return{g,O,nv,d1,n1,e1,J,ring}};
  const halves=shut?[]:[half(-1),half(1)],whole=shut?half(-1):null;
  const skinOf=h=>{const P=[];for(let i=0;i<RIM;i++)P.push(h.ring(i/RIM*T2));for(const[a,b]of CIRCLE)if((a*h.nv[0]+b*h.nv[1]-h.d1)*h.g>0)P.push([h.O[0]+a,h.O[1]+b]);return hull(P)};
  /* a line on the skin, wherever it faces you */const stroke=(P,c,w)=>{o.strokeStyle=c;o.lineWidth=w;o.beginPath();let on=0;for(const[p,z]of P){if(z>.02){on?o.lineTo(p[0],p[1]):o.moveTo(p[0],p[1]);on=1}else on=0}o.stroke()};
  const marks=h=>{const put=(P,c,w,m)=>{let A=P.map(p=>{/* where on the face is this bit of skin just now */const v=ap(m,p),q=[mv[0]*v[0]+mv[3]*v[1]+mv[6]*v[2],mv[1]*v[0]+mv[4]*v[1]+mv[7]*v[2],mv[2]*v[0]+mv[5]*v[1]+mv[8]*v[2]];if(shut)return[v,v[2]];const t=(q[1]*h.n1[1]+q[2]*h.n1[2]-h.d1)*h.g;const w_=h.J(q);return[w_,t>.03?w_[2]-h.O[2]:-1]});stroke(A,c,w)};
    if(s.wear>.01){o.globalAlpha=Math.min(1,s.wear);for(const[P,k]of SKIN)put(P,C.scar,.032*k,mq);o.globalAlpha=1}
    if(s.crack>.01)CRACKS.forEach((P,i)=>{const k=cl(s.crack*5-i);if(k>0)put(P.slice(0,2+Math.round(k*7)),C.ink,.03,mq)})};
  /* the line itself: ink along the rim, from -reach to reach */
  const line=h=>{const N=88,all=s.reach>PI-.01,M=s.reach,mid=[];for(let i=0;i<=N;i++){const a=-M+2*M*i/N,p=h.ring(a,0,1),z=p[2]-h.O[2];mid.push([a,z])}o.fillStyle=C.ink;
    const w=a=>pen*(1+.1*cos(a)),in_=shut?a=>-w(a):()=>0;let i=0;const runs=[];while(i<=N){while(i<=N&&mid[i][1]<-.12)i++;if(i>N)break;const j=i;while(i<=N&&mid[i][1]>=-.12)i++;runs.push([j,i-1])}
    for(const[a,b]of runs){if(b<=a)continue;o.beginPath();for(let q=a;q<=b;q++){const p=h.ring(mid[q][0],w(mid[q][0]));o.lineTo(p[0],p[1])}for(let q=b;q>=a;q--){const p=h.ring(mid[q][0],in_(mid[q][0]));o.lineTo(p[0],p[1])}o.closePath();o.fill()}
    if(!all)for(const a of[-M,M]){/* two ends, round like the pen */const w0=w(a);if(h.ring(a)[2]-h.O[2]>-.1){o.beginPath();for(let q=0;q<16;q++){const t=q/16*T2,p=h.ring(a+cos(t)*w0/rho,sin(t)*w0);o.lineTo(p[0],p[1])}o.closePath();o.fill()}}};
  const eyes=h=>{for(const k of[0,1]){const sd=k?1:-1,op=cl(s.eye[k],0,1.4);let c=[sd*s.eyeX,s.eyeY,0];c[2]=Math.sqrt(Math.max(.01,1-c[0]*c[0]-c[1]*c[1]));const v0=h.J(c),nz=v0[2]-h.O[2];if(nz<-.25)continue;
      /* a sheet of paper laid on the skin there: a across, b down */let a=[c[2],0,-c[0]];const la=Math.hypot(...a);a=a.map(v=>v/la);const b=[c[1]*a[2]-c[2]*a[1],c[2]*a[0]-c[0]*a[2],c[0]*a[1]-c[1]*a[0]].map(v=>-v),sl=s.slant*sd,ca=cos(sl),sa=sin(sl),W=s.eyeW,E=Math.max(.028,s.eyeH*op);if(b[1]<0)for(let i=0;i<3;i++)b[i]*=-1;
      const pt=(u,v,dep=0)=>{const x=u*ca-v*sa,y=u*sa+v*ca,p=[0,1,2].map(i=>c[i]+a[i]*x+b[i]*y),l=Math.hypot(...p)/(1-dep),w=h.J(p.map(v=>v/l)),z=w[2]-h.O[2];if(z<0){const q=[w[0]-h.O[0],w[1]-h.O[1]],m=Math.hypot(...q)||1;return[h.O[0]+q[0]/m,h.O[1]+q[1]/m]}return w},oval=(q,dep,r=1)=>{const P=[];for(let i=0;i<30;i++){const t=i/30*T2;P.push(pt(cos(t)*W*r,sin(t)*E*r,dep))}return P};
      if(s.hole>.01&&op>.3){/* a hole: its far wall shows, its floor lies deeper */const A=hull(oval(0,0));fill(A,s.hole>.5?C.pit:C.ink);const B=both(A,hull(oval(0,.13*s.hole,.99)));fill(B,C.ink);
        if(s.glow>.01){/* the light stands far behind the hole, so it is always between the hole and you */const vx=h.J([c[0]+a[0]*.1,c[1]+a[1]*.1,c[2]+a[2]*.1]),vy=h.J([c[0]+b[0]*.1,c[1]+b[1]*.1,c[2]+b[2]*.1]),tu=(vx[2]-v0[2])*10,tv=(vy[2]-v0[2])*10;let u=(s.look[0]*ca+s.look[1]*sa)*.55+tu*.95,v=(s.look[1]*ca-s.look[0]*sa)*.55+tv*.95;const l=Math.hypot(u,v),m=.62;if(l>m){u*=m/l;v*=m/l}
          if(nz>.05){const P=[];for(let i=0;i<14;i++){const t=i/14*T2;P.push(pt(u*W+cos(t)*.026*s.glow,v*E+sin(t)*.026*s.glow))}fill(P,C.glow)}}}
      else fill(oval(0,0),C.ink)}};
  /* the teeth of one half. Each is a block with six corners at its tip; they stand on the rim and reach for the plane where both rows meet */
  const teethOf=h=>{const N=Math.round(s.teeth),out=[];if(s.lip<.02||s.bite<.02)return out;for(let i=0;i<N;i++){const seed=i*2+(h.g>0?1:0),a=((i+(h.g>0?.5:0))/N)*T2,front=(1+cos(a))/2;if(front<.07)continue;const r1=h1(seed+.3),r2=h1(seed+7.7),r3=h1(seed+3.1),ha=PI/N*(.96-.1*s.rough*r1),len=s.bite*(1-.24*s.rough*r2+.05*s.rough),sk=(r3-.5)*.12*s.rough;
      const mid=(q,rr)=>[sin(q)*rho*rr,n[1]*d+e[1]*rho*rr*cos(q),n[2]*d+e[2]*rho*rr*cos(q)],rim=(q,rr)=>{const D=h.d1,p=Math.sqrt(1-D*D)*rr;return[sin(q)*p,h.n1[1]*D+h.e1[1]*p*cos(q),h.n1[2]*D+h.e1[2]*p*cos(q)]};
      const at=(q,u,rr)=>{const A=rim(q,rr),B=mid(q,rr),p=[0,1,2].map(j=>mx(A[j],B[j],u)),l=Math.hypot(...p);return h.J(p.map(v=>v/l*mx(l,rr,.85)))};
      const tp=mx(.9,.12,s.sharp),F=(rr)=>[[-1,-.04],[-mx(1,tp,.75),len*.74],[-tp*.7,len*.97],[tp*.7,len*.97],[mx(1,tp,.75),len*.74],[1,-.04]].map(([u,v])=>at(a+u*ha+sk*v,v,rr));
      const f=F(.98),b=F(.8),c=at(a,.5*len,.98),m=at(a,.5*len,.8),nr=[c[0]-m[0],c[1]-m[1],c[2]-m[2]],l=Math.hypot(...nr)||1;/* with the mouth shut, the teeth on the far side are inside the head */if(s.jaw<.03&&nr[2]/l<-.25)continue;out.push({z:c[2],f,b,nz:nr[2],lit:(nr[0]*LIGHT[0]+nr[1]*LIGHT[1]+nr[2]*LIGHT[2])/l>.02})}
    return out.sort((p,q)=>p.z-q.z)};
  const tooth=t=>{const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),{f,b}=t,n0=f.length;/* everything of it that is not its face, in one piece: the outline of the block */fill(hull(f.concat(b)),C.tooth2);edge(hull(f.concat(b)),C.ink,.016);if(t.nz>0){fill(f,t.lit?C.tooth:C.tooth2);edge(f,C.ink,.014)}else{fill(b,C.tooth2);edge(b,C.ink,.014)}};
  /* what one sees when one looks into a half: gum, then a hollow with a floor */
  const inside=h=>{const R_=(k,dep)=>{const P=[];for(let i=0;i<48;i++)P.push(h.ring(i/48*T2,0,k,dep));return P};fill(R_(1,0),C.gum2);fill(R_(.95,0),C.gum);const W=hull(R_(.77,0));fill(W,C.gum2);const D=both(W,hull(R_(.7,.42)));fill(D,C.deep);
    if(h.g>0){const T=(k,dz)=>{const P=[],q=Math.sqrt(1-h.d1*h.d1);for(let i=0;i<30;i++){const t=i/30*T2,u=sin(t)*.3*k,v=-.12+cos(t)*.62*k,E=h.d1+.1+dz;P.push(h.J([u*q,h.n1[1]*E+h.e1[1]*v*q,h.n1[2]*E+h.e1[2]*v*q]))}return P};fill(both(hull(T(1,.12)),W),C.tongue2);fill(both(hull(T(1,0)),W),C.tongue);
      const Z=[];for(let i=0;i<12;i++){const t=i/12*T2,u=sin(t)*.022,v=-.1+cos(t)*.4,E=h.d1+.1,q=Math.sqrt(1-h.d1*h.d1);Z.push(h.J([u*q,h.n1[1]*E+h.e1[1]*v*q,h.n1[2]*E+h.e1[2]*v*q]))}fill(both(hull(Z),W),C.tongue2)}};
  const cap=(P,O)=>{const by=A=>A.map(p=>[p[0]+O[0],p[1]+O[1]]);fill(P,C.shade);fill(both(P,by(HALF)),C.mid);fill(both(P,by(LIT)),C.skin);if(R>14)fill(both(P,by(GLINT)),C.glint)};
  if(shut){edge(CIRCLE,C.ink,OUT*2);cap(CIRCLE,[0,0]);marks(whole);line(whole);eyes(whole);o.restore();return s}
  const S=halves.map(h=>({h,P:skinOf(h),T:teethOf(h),open:h.nv[2]*h.g<0})),dark=hull([].concat(...halves.map(h=>{const P=[];for(let i=0;i<40;i++)P.push(h.ring(i/40*T2,0,.97));return P})));
  /* one outline round all of it */if(s.jaw<.012)edge(CIRCLE,C.ink,OUT*2);else for(const q of S){edge(q.P,C.ink,OUT*2);for(const t of q.T)edge(t.f,C.ink,OUT*2)}
  if(s.jaw<.2)fill(dark,C.deep);else{o.globalAlpha=1;/* the corners of the mouth: skin that joins the two halves near the hinge */const W=[];for(const h of halves)for(let i=0;i<=16;i++)W.push(h.ring(PI+mx(-1,1,i/16)*.62,0,.96));fill(hull(W),C.gum2)}
  const near=(S[0].h.nv[2]+S[1].h.nv[2])>0?1:0;for(const i of[1-near,near]){const q=S[i],h=q.h;if(q.open){cap(q.P,h.O);marks(h);line(h);if(h.g<0)eyes(h);inside(h);for(const t of q.T)tooth(t)}else{for(const t of q.T)tooth(t);cap(q.P,h.O);marks(h);line(h);if(h.g<0)eyes(h)}}
  o.restore();return s}
/* ---- between two states ---- */
function mix(a,b,k){const A={...REST,...a},B={...REST,...b},r={};for(const n in B){const u=A[n]??B[n],v=B[n];r[n]=n==='q'||n==='f'?Q.slerp(u,v,k):typeof v==='number'?mx(u,v,k):Array.isArray(v)?v.map((w,i)=>mx(u[i],w,k)):k<.5?u:v}return r}
/* ---- the life in it. Whoever draws smiley says where it should be and what face it should make; this decides how it gets there:
       turning     has a weight: it takes time to get going, goes a little too far and comes back
       the face    does not move all at once: first the eyes, then the line of the mouth, the jaw last and heaviest
       the body    long when it is fast, pressed when it lands, stops or gathers itself (pe<0), and it shivers a little until it is quiet. The volume stays the same
     const a=Smiley.alive(); s=a.step(dt, state, x,y,R, pe)   the state to draw       a.push(v) a knock from above (v<0: up)       a.tip(v) a nod       a.seat(y,floor,R) so that it stands on the floor ---- */
const FAST={eyeX:1,eyeY:1,eyeW:1,eyeH:1,slant:1,hole:2,glow:2,crack:3,wear:3,teeth:3,pen:1},HEAVY={jaw:[21,.5],lip:[25,.62],tilt:[22,.55],sit:[22,.6],reach:[20,.9]};
const log=q=>{let[w,x,y,z]=q;if(w<0){w=-w;x=-x;y=-y;z=-z}const s=Math.hypot(x,y,z);if(s<1e-6)return[2*x,2*y,2*z];const a=2*Math.atan2(s,w)/s;return[x*a,y*a,z*a]},turnBy=(q,v,h)=>{const a=Math.hypot(...v)*h;return a<1e-7?q:Q.unit(Q.mul(Q.axis(v[0],v[1],v[2],a),q))};
function alive(o_={}){let s=null,v={},w=[0,0,0],u=[0,0,0],b=null,kick=0,nod=0,X=0,Y=0;const K=o_.turn||[13,.6],G=o_.jelly??1;
  const spring=(x,t,vel,[k,z],h)=>{const n=vel+(k*k*(t-x)-2*z*k*vel)*h;return[x+n*h,n]},wheel_=(q,t,m,[k,z],h)=>{const e=log(Q.mul(t,Q.inv(q)));for(let i=0;i<3;i++)m[i]+=(k*k*e[i]-2*z*k*m[i])*h;return turnBy(q,m,h)};
  return{push(p){kick+=p},tip(p){nod+=p},reset(){s=null},get s(){return s},
    step(dt,st,x,y,R,pe=0){const T={...REST,...st};if(!s||Math.hypot(x-X,y-Y)>R*5){s={...T,eye:T.eye.slice(),look:T.look.slice()};v={};w=[0,0,0];u=[0,0,0];b=new Act.Body(R*.42);X=x;Y=y}X=x;Y=y;dt=Math.min(dt,.05);if(!(dt>0))return s;
      const N=Math.ceil(dt*200),h=dt/N,q0=s.q,f0=s.f;w[0]+=nod;nod=0;let q=q0,f=f0;for(let i=0;i<N;i++){q=wheel_(q,T.q,w,K,h);f=wheel_(f,T.f,u,[K[0]*1.45,.72],h)}
      const O={...T,q,f};for(const n in T){const t=T[n];if(typeof t!=='number'||n==='ea'||n==='eb')continue;const c=FAST[n],k=HEAVY[n]||(c===1?[34,.66]:c===2?[26,1]:null);if(!k||c===3){O[n]=t;continue}let a=s[n],m=v[n]||0;for(let i=0;i<N;i++)[a,m]=spring(a,t,m,k,h);v[n]=m;O[n]=n==='lip'||n==='jaw'||n==='hole'||n==='glow'?Math.max(0,a):n==='reach'?Math.min(PI,a):a}
      if(O.lip<.012&&T.lip<.012)O.lip=0;if(O.jaw<.012&&T.jaw<.012)O.jaw=0;if(T.reach>PI-.01&&O.reach>PI-.03)O.reach=PI;
      O.eye=[0,1].map(i=>{let a=s.eye[i],m=v['e'+i]||0;for(let j=0;j<N;j++)[a,m]=spring(a,T.eye[i],m,[58,.85],h);v['e'+i]=m;return Math.max(0,a)});O.look=[0,1].map(i=>{let a=s.look[i],m=v['l'+i]||0;for(let j=0;j<N;j++)[a,m]=spring(a,T.look[i],m,[30,.7],h);v['l'+i]=m;return a});
      if(kick){b.va+=kick*2;kick=0}b.step(dt,x,y,pe);O.ea=(T.ea||0)+b.ea*G;O.eb=(T.eb||0)+b.eb*G;return s=O},
    /* where its middle has to be */seat(y,floor,R){if(!s)return y;const m=Math.hypot(s.ea,s.eb),t=Math.atan2(s.eb,s.ea)/2,h=R*Math.sqrt((Math.exp(m)*sin(t))**2+(Math.exp(-m)*cos(t))**2),k=cl(1-(floor-R-y)/(R*.5));return y+(R-h)*k}}}
/* how the town's clock turns it: v is how far the turn has come, 0..1 (and a little before and after). It leans the other way first, is fastest in the middle, goes too far and settles */
const swing=v=>{const c=cl(v),s=c*c*(3-2*c),a=v>-.4&&v<.26?sin((v+.4)/.66*PI)**2*-.035:0,o=v>.78?.075*Math.exp(-4.2*(v-.78))*sin((v-.78)*8.4):0;return s+a+o};
/* a bite: it opens slowly and shuts at once. 0 shut .. 1 open */
const chomp=t=>{const u=((t%1)+1)%1;return u<.68?sin(u/.68*PI/2)**1.4:u<.8?1-((u-.68)/.12)**2:0};
/* a puppet: tell it what face to make and it gets there at a constant pace */
function make(face='kind'){let from={...REST,...FACES[face]},to=from,k=1,v=1,s={...from};const keep=['q','f','look'];
  return{get s(){return s},to(f,pace=4){from={...s};to={...REST,...(typeof f==='string'?FACES[f]:f)};for(const n of keep)if(!(typeof f==='object'&&n in f))to[n]=s[n];k=0;v=pace},step(dt){if(k<1){k=Math.min(1,k+dt*v);const q=s.q,f=s.f,l=s.look;s=mix(from,to,k);s.q=q;s.f=f;s.look=l}return s},get done(){return k>=1},turn(q){s.q=q},face(f){s.f=f},look(x,y){s.look=[x,y]},draw(o,x,y,r,more){return draw(o,x,y,r,more?{...s,...more}:s)}}}
return{draw,mix,make,alive,swing,chomp,lock,Q,FACES,REST,PAL}})();
