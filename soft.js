/* Soft ball: the outline is a radius for every direction around the centre. Whatever it touches (straight edge, curved edge,
   disc, another ball) limits that radius; the area it loses is given back everywhere else; then the radii are smoothed.
   Because it is one radius per direction, the shape can be squeezed from many sides at once and never folds or spikes. */
const wallH=(e,u,s)=>{const q=u/e.l;return q<0?-4*s*q:q>1?-4*s*(1-q):-4*s*q*(1-q)}; // e: ax,ay start, u along, n inward, l length; s outward sagitta
/* How a ball settles: at first touch its underside keeps its own roundness, and only as it presses deeper (pen) does that
   curve open up toward the surface. So the flat part grows out of the round, and closes back into it. */
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const give=(pen,r,bend)=>pen>0?Math.max(0,1/r-bend)*(1-ease(pen/.46))*.94+.05/r:0; // leftover curvature of the underside, relative to the surface
/* each contact: prep(centre), then clear(x,y) = distance left before the surface, negative when inside it */
const wallCon=(e,s,r,cutA,cutB)=>{let u0=0,c=0;return{
  keep(P,g){const dx=P[0]-e.ax,dy=P[1]-e.ay,u=dx*e.ux+dy*e.uy;if((cutA&&u<0)||(cutB&&u>e.l))return;const k=g-(dx*e.nx+dy*e.ny-wallH(e,u,s));if(k>0){P[0]+=e.nx*k;P[1]+=e.ny*k}},
  prep(X,Y){const dx=X-e.ax,dy=Y-e.ay;u0=dx*e.ux+dy*e.uy;c=give((r-(dx*e.nx+dy*e.ny-wallH(e,u0,s)))/r,r,8*s/(e.l*e.l))},
  clear(x,y){const dx=x-e.ax,dy=y-e.ay,u=dx*e.ux+dy*e.uy;if((cutA&&u<0)||(cutB&&u>e.l))return 1e9;const d=Math.min(Math.abs(u-u0),r*1.6);return dx*e.nx+dy*e.ny-wallH(e,u,s)-c*d*d/2}}};
const roundCon=(cx,cy,R,r,out)=>{let ux=1,uy=0,c=0;return{ // out: ball outside a disc, otherwise inside a cup
  keep(P,g){const dx=P[0]-cx,dy=P[1]-cy,d=Math.hypot(dx,dy)||1,k=(g-(out?d-R:R-d))/d*(out?1:-1);if(out?k>0:k<0){P[0]+=dx*k;P[1]+=dy*k}},
  prep(X,Y){const dx=X-cx,dy=Y-cy,d=Math.hypot(dx,dy)||1;ux=dx/d;uy=dy/d;c=give((r-(out?d-R:R-d))/r,r,out?-1/R:1/R)},
  clear(x,y){const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(!out&&dx*ux+dy*uy<0)return 1e9;const l=Math.min(Math.abs(dx*uy-dy*ux),r*1.6);return(out?d-R:R-d)-c*l*l/2}}};
const discCon=(cx,cy,R,r)=>roundCon(cx,cy,R,r,true),cupCon=(cx,cy,R,r)=>roundCon(cx,cy,R,r,false);
const RING=[],LIM=[],BASE_R=[],RAD=[];
function contour(X,Y,r,ea,eb,cons,N){
  const m=Math.hypot(ea,eb),t=Math.atan2(eb,ea)/2,L=Math.exp(m),S=Math.exp(-m),far=r*1.75,w=r*.07;RING.length=N;
  if(cons.length){const P=[X,Y];for(let k=0;k<4;k++)for(let i=cons.length-1;i>=0;i--)cons[i].keep(P,r*.45);X=P[0];Y=P[1]} // squeezed from several sides: hold the middle clear of all of them
  for(const f of cons)f.prep(X,Y);
  cons=cons.filter(f=>f.clear(X,Y)>r*.12); // a wall that is just collapsing can end up behind the ball: ignore it
  for(let i=0;i<N;i++){
    const a=i/N*Math.PI*2,cx=Math.cos(a),cy=Math.sin(a),p=Math.cos(a-t)/L,q=Math.sin(a-t)/S;BASE_R[i]=r/Math.sqrt(p*p+q*q);let lim=1e6;
    for(const f of cons){let hi=Math.min(far,lim);if(f.clear(X+cx*hi,Y+cy*hi)>=0)continue;let lo=0;for(let k=0;k<9;k++){const mid=(lo+hi)/2;if(f.clear(X+cx*mid,Y+cy*mid)<0)hi=mid;else lo=mid}lim=Math.max(r*.24,lo)}
    LIM[i]=lim}
  let k=1;if(cons.length)for(let n=0;n<5;n++){let A=0;for(let i=0;i<N;i++){const b=BASE_R[i]*k,l=LIM[i],d=l-b,v=l>1e5?b:l-(d+Math.sqrt(d*d+4*w*w))/2+w*.5;RAD[i]=Math.min(v,l);A+=RAD[i]*RAD[i]}k=Math.min(1.42,k*Math.sqrt(r*r*N/A))}
  else for(let i=0;i<N;i++)RAD[i]=BASE_R[i];
  if(cons.length){const n=Math.max(4,Math.round(N/7)); // smooth, stay out of the surface, smooth once more
    for(let z=0;z<n+2;z++){let a=RAD[N-1];const f=RAD[0];for(let i=0;i<N;i++){const c=RAD[i],b=i<N-1?RAD[i+1]:f;RAD[i]=c*.5+(a+b)*.25;a=c}if(z===n-1)for(let i=0;i<N;i++)RAD[i]=Math.min(RAD[i],LIM[i])}}
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2,p=RING[i]||(RING[i]=[0,0]);p[0]=X+Math.cos(a)*RAD[i];p[1]=Y+Math.sin(a)*RAD[i]}
  return RING;
}
function tracePts(x,p){const n=p.length;x.beginPath();x.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];x.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}x.closePath()}
/* one spring step; b carries strain (ea,eb), press depth sz, and st settings. pull = {dx,dy,p} while aiming */
const soft=b=>Math.min(1,(34/b.r)**.35);
const strain=(b,k,ang)=>{b.ea+=k*Math.cos(2*ang);b.eb+=k*Math.sin(2*ang);const m=Math.hypot(b.ea,b.eb),mx=.62;if(m>mx){b.ea*=mx/m;b.eb*=mx/m}};
function pressBall(b,nx,ny,hit,F){ // start of a contact: stick, flatten
  const f=Math.max(0,Math.min(1,(hit-60)/1150));b.hold=(.018+.05*f)*F.hold;b.rt=9;b.nx=nx;b.ny=ny;b.ct=1;b.hf=f;
  const a=Math.atan2(ny,nx),k=(.08+.3*f)*soft(b)*F.soft;b.ea*=.3;b.eb*=.3;b.va=-k*22*Math.cos(2*a);b.vb=-k*22*Math.sin(2*a);
}
function springBall(b,h,F,pull){
  b.dr+=(b.r-b.dr)*(1-Math.exp(-h*16));const on=b.hold>0;if(on)b.was=1;else if(b.was){b.was=0;b.rt=0;b.rx=b.x;b.ry=b.y}else b.rt=(b.rt??9)+h;
  if(!on)b.ct=Math.max(0,b.ct-h*14);
  const st=on?Math.min(.72,(.14+.5*b.hf)*soft(b)*F.soft):0;const sw=on?82:34;b.szv=(b.szv||0)+(sw*sw*(st-b.sz)-2*sw*(b.szv||0))*h;b.sz=Math.max(0,b.sz+b.szv*h); // eases in and out, no snap
  let k,a;if(on){k=-(.05+.2*b.hf)*soft(b)*F.soft;a=Math.atan2(b.ny,b.nx)}else{k=.4*Math.min(1,Math.hypot(b.vx,b.vy)/1700)**1.35*soft(b)*F.stretch;a=Math.atan2(b.vy,b.vx)}
  if(pull){k=.34*pull.p*soft(b)*F.stretch;a=Math.atan2(pull.dy,pull.dx)}
  const w=pull?150:on?95:46-8*F.wob,z=pull?1:on?.8:Math.max(.08,.62-.32*F.wob),ta=k*Math.cos(2*a),tb=k*Math.sin(2*a),pe=b.pe||0; // pe: how tall it holds itself, in a film
  b.va+=(w*w*(ta-pe-b.ea)-2*z*w*b.va)*h;b.vb+=(w*w*(tb-b.eb)-2*z*w*b.vb)*h;b.ea+=b.va*h;b.eb+=b.vb*h;strain(b,0,0);
}
/* Films move the ball by hand. There the stretch belongs to a burst of speed, never to speed itself: `sl` catches up with how fast
   the ball already goes, and only what is faster than that pulls on it. So every flight starts long and is round again before
   it ends. A jump of place (a cut, a second ball in the same frame) counts as no speed at all. */
const ROUND=.13;
function filmBall(b,x,y,U,dt,F){
  const k=130/U/Math.max(dt,.004);if(b.x!==null&&dt>0){const far=Math.hypot(x-b.x,y-b.y)>U*14*Math.max(dt,.016);b.vx=far?0:(x-b.x)*k*2;b.vy=far?0:(y-b.y)*k*2}else if(b.x===null){b.vx=b.vy=b.ea=b.eb=b.va=b.vb=b.sl=0}b.x=x;b.y=y;if(!(dt>0))return;
  const v=Math.hypot(b.vx,b.vy),q=b.sl||0,f=v>1?Math.max(0,1-q/v)*1.2:0;b.sl=q+(v-q)*(1-Math.exp(-dt/ROUND));const ox=b.vx,oy=b.vy;b.vx*=f;b.vy*=f;for(let q=dt;q>0;q-=1/240){const h=Math.min(q,1/240);b.hold-=h;springBall(b,h,F)}b.vx=ox;b.vy=oy}
/* where to draw the centre: just after a contact the ball peels off the surface instead of jumping away */
const seat=b=>{const k=b.rt<.24?.6*Math.exp(-b.rt*21):0;return k?[b.x-(b.x-b.rx)*k,b.y-(b.y-b.ry)*k]:[b.x,b.y]};
