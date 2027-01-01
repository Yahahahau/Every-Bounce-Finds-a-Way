/* Depth for a flat world, without a 3D library: everything stays vector on the same 2D canvas.
   The picture is a machine cut into the floor, looked down on by an eye that hangs high above a point a little below the middle of the screen.
   Space: x right, y down the screen, z up towards the eye. z = 0 is the plane the ball flies in, and the plane in which things touch:
   the upper edge of everything solid lies exactly there, so what one sees is what one hits. All the rest goes down from it, as walls, pits, shafts and floors, and slides against it as the eye moves.

     Deep.eye(x,y)                      the point straight below the eye, in the units of the world. Once a frame
     Deep.P(x,y,z)                      where a point is seen
     Deep.at(o,z,fn)                    whatever fn draws flat lies in the plane z
     Deep.slab(o,pts,z0,z1,top,side)    a solid with this outline, from z0 down to z1
     Deep.pit(o,pts,z0,z1,side,floor,fn)     a hole with real walls. fn draws what lies in it; nothing of it can leave the hole
     the same on any tilted face, with a frame M={c:middle,a:right,b:down,n:out}:  Deep.wall3  Deep.pit3  Deep.path3
   Light is that of a cartoon: a face is either in the light or in the shade, and nothing in between. What looks up is lit, walls are in the shade,
   and every wall of one solid is one flat colour, filled once. Which of them can be seen is read off the picture itself. */
const Deep=(()=>{
let ex=0,ey=0,D=1100;const F=-56,PI2=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,NIGHT=[9,5,28];
const k=z=>D/(D-z),P=(x,y,z)=>{const q=D/(D-z);return[ex+(x-ex)*q,ey+(y-ey)*q]};
const at=(o,z,fn)=>{const q=k(z);o.save();o.translate(ex*(1-q),ey*(1-q));o.scale(q,q);fn();o.restore()};
/* ---------- light ---------- */
const hexes=new Map(),rgb=c=>{let v=hexes.get(c);if(!v){v=c[0]==='#'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):c.match(/[\d.]+/g).slice(0,3).map(Number);hexes.set(c,v);if(hexes.size>900)hexes.clear()}return v};
const tones=new Map(),dim=(c,l)=>{l=Math.round(cl(l,0,1)*24);const id=c+l;let v=tones.get(id);if(!v){v='rgb('+rgb(c).map((q,i)=>Math.round(NIGHT[i]+(q-NIGHT[i])*l/24))+')';if(tones.size>3000)tones.clear();tones.set(id,v)}return v};
/* the two steps of the light. lum: 1 for a face that looks up or a little to the left, .4 for one that does not */
const SHADE=.62,WALL=.66,tone=(c,l)=>l>=.68?c:dim(c,SHADE),lum=(x,y,z)=>z*.86-x*.28-y*.24>.5?1:.4;
/* ---------- outlines ---------- */
const arc=(x,y,r,a0,a1,n=24)=>{const O=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;O.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}return O},ring=(x,y,r,n=36)=>{const O=[];for(let i=0;i<n;i++){const a=i/n*PI2;O.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}return O},gon=(x,y,r,n,a=-Math.PI/2)=>{const O=[];for(let i=0;i<n;i++)O.push([x+Math.cos(a+i/n*PI2)*r,y+Math.sin(a+i/n*PI2)*r]);return O};
const rrect=(x,y,w,h,r=6,n=4)=>{const O=[];r=Math.min(r,w,h);for(const[sx,sy,a]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=n;i++){const q=(a+i/n)*Math.PI/2;O.push([x+sx*(w-r)+Math.cos(q)*r,y+sy*(h-r)+Math.sin(q)*r])}return O};
const soft=(P_,r=5,n=4)=>Solid.round(P_,r,n),area=p=>{let a=0;for(let i=0,n=p.length;i<n;i++){const u=p[i],v=p[(i+1)%n];a+=u[0]*v[1]-v[0]*u[1]}return a};
/* ---------- frames: a flat piece of paper anywhere in space ---------- */
const FLAT={c:[0,0,0],a:[1,0,0],b:[0,1,0],n:[0,0,1]},Q=(M,u,v,h)=>{const{c,a,b,n}=M;return P(c[0]+a[0]*u+b[0]*v+n[0]*h,c[1]+a[1]*u+b[1]*v+n[1]*h,c[2]+a[2]*u+b[2]*v+n[2]*h)};
const sees=(M,u=0,v=0,h=0)=>{const{c,a,b,n}=M;return n[0]*(ex-c[0]-a[0]*u-b[0]*v-n[0]*h)+n[1]*(ey-c[1]-a[1]*u-b[1]*v-n[1]*h)+n[2]*(D-c[2]-a[2]*u-b[2]*v-n[2]*h)>0};
const path3=(o,M,pts,h=0,open)=>{if(!open)o.beginPath();if(M===FLAT){const q=D/(D-h),x=ex*(1-q),y=ey*(1-q);pts.forEach((p,i)=>i?o.lineTo(x+p[0]*q,y+p[1]*q):o.moveTo(x+p[0]*q,y+p[1]*q))}else pts.forEach((p,i)=>{const v=Q(M,p[0],p[1],h);i?o.lineTo(v[0],v[1]):o.moveTo(v[0],v[1])});o.closePath()};
/* the walls that join an outline at height h0 to the same outline at h1, as far as the eye sees them: whole strips, one after the other. inward: the walls of a hole. Both outlines are put on the screen once; a wall faces the eye when its four corners come round the right way there */
function strips(M,pts,h0,h1,inward){const{a,b,n}=M,N=pts.length,s=(area(pts)>0?1:-1)*(inward?-1:1)*(h0>h1?1:-1)*(M===FLAT?1:Math.sign(n[0]*(a[1]*b[2]-a[2]*b[1])+n[1]*(a[2]*b[0]-a[0]*b[2])+n[2]*(a[0]*b[1]-a[1]*b[0])));
  let A,B;if(M===FLAT){const q=D/(D-h0),w=D/(D-h1),X=ex*(1-q),Y=ey*(1-q),U=ex*(1-w),V=ey*(1-w);A=pts.map(p=>[X+p[0]*q,Y+p[1]*q]);B=pts.map(p=>[U+p[0]*w,V+p[1]*w])}else{A=pts.map(p=>Q(M,p[0],p[1],h0));B=pts.map(p=>Q(M,p[0],p[1],h1))}
  const F_=A.map((p,i)=>{const q=A[(i+1)%N],v=B[i],w=B[(i+1)%N];return((q[0]-p[0])*(v[1]+w[1]-p[1]-q[1])-(q[1]-p[1])*(v[0]+w[0]-p[0]-q[0]))*s<-1e-6}),S=[];let i0=F_.findIndex((f,i)=>!f&&F_[(i+1)%N]);if(i0<0){if(F_[0]){const L=[...A,A[0],B[0]];for(let i=N;i--;)L.push(B[i]);S.push(L)}return S}
  for(let i=1;i<=N;){let j=(i0+i)%N;if(!F_[j]){i++;continue}const L=[A[j]],R=[B[j]];while(i<=N&&F_[j=(i0+i)%N]){const k=(j+1)%N;L.push(A[k]);R.push(B[k]);i++}for(let k=R.length;k--;)L.push(R[k]);S.push(L)}return S}
const run=(o,L)=>{o.moveTo(L[0][0],L[0][1]);for(let i=1;i<L.length;i++)o.lineTo(L[i][0],L[i][1]);o.closePath()};
function wall3(o,M,pts,h0,h1,col,inward){const S=strips(M,pts,h0,h1,inward);if(!S.length)return;o.fillStyle=dim(col,inward?SHADE:WALL);o.beginPath();for(const L of S)run(o,L);o.fill()}
/* several solids that stand close together: first all their walls, those furthest from the eye first, then the caller draws all their tops. So no wall ever runs across a neighbour's top. S: [outline, z0, z1, colour] */
function group(o,S){const V=[];for(const[p,z0,z1,c]of S)for(const L of strips(FLAT,p,z0,z1)){let x=0,y=0;for(const q of L){x+=q[0];y+=q[1]}V.push([(x/L.length-ex)**2+(y/L.length-ey)**2,dim(c,WALL),L])}V.sort((a,b)=>b[0]-a[0]);let last=null;for(const[,c,L]of V){if(c!==last){if(last)o.fill();o.fillStyle=last=c;o.beginPath()}run(o,L)}if(last)o.fill()}
const top3=(o,M,pts,h,col,l)=>{o.fillStyle=tone(col,l??lum(...M.n));path3(o,M,pts,h);o.fill()};
/* the part of B that lies inside A, both convex and running round the same way. null: they are not */
const convex=P=>{let s=0;for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n],c=P[(i+2)%n],k=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(k)<1e-3)continue;if(s*k<0)return 0;s=k>0?1:-1}return s};
function inside(A,B,s){let O=B;for(let i=0,n=A.length;i<n&&O.length;i++){const a=A[i],b=A[(i+1)%n],dx=(b[0]-a[0])*s,dy=(b[1]-a[1])*s;if(dx*dx+dy*dy<1e-6)continue;const S=[];let p=O[O.length-1],u=dx*(p[1]-a[1])-dy*(p[0]-a[0]);for(const q of O){const v=dx*(q[1]-a[1])-dy*(q[0]-a[0]);if(u<0!==v<0){const k=u/(u-v);S.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])}if(v>=0)S.push(q);p=q;u=v}O=S}return O}
/* a hole: its walls are whatever its floor does not cover. Clipping is what costs a phone most, so a plain hole does without: what is seen of its floor is worked out as an outline of its own. free: what fn draws stays inside by itself */
function pit3(o,M,pts,h0,h1,side,floor,fn,free){if(!fn||free){const A=pts.map(p=>Q(M,p[0],p[1],h0)),s=convex(A);if(s){o.fillStyle=dim(side,SHADE);o.beginPath();run(o,A);o.fill();const B=floor?inside(A,pts.map(p=>Q(M,p[0],p[1],h1)),s):[];if(B.length>2){o.fillStyle=floor;o.beginPath();run(o,B);o.fill()}fn&&fn();return}}
  o.save();path3(o,M,pts,h0);o.clip();o.fillStyle=dim(side,SHADE);o.fill();if(floor){o.fillStyle=floor;path3(o,M,pts,h1);o.fill()}fn&&fn();o.restore()}
/* many small things of one kind at once, two fills for all of them: heads of bolts that stand out, and round holes */
const heads=(o,M,A,r,n,h0,h1,top,side,a0=0)=>{o.fillStyle=side;o.beginPath();for(const p of A)for(const h of[h0,h1])path3(o,M,gon(p[0],p[1],r*1.08,n,p[2]??a0),h,1);o.fill();o.fillStyle=top;o.beginPath();for(const p of A)path3(o,M,gon(p[0],p[1],r,n,p[2]??a0),h1,1);o.fill()},holes=(o,M,A,r,h,depth,dark,floor,n=12)=>{o.fillStyle=dark;o.beginPath();for(const p of A)path3(o,M,gon(p[0],p[1],r,n),h,1);o.fill();if(floor){o.fillStyle=floor;o.beginPath();for(const p of A)path3(o,M,gon(p[0],p[1],r*.8,n),h-Math.min(depth,r*1.2),1);o.fill()}};
const slab=(o,pts,z0,z1,top,side=top,gain=1)=>{wall3(o,FLAT,pts,z0,z1,side,false,gain);o.fillStyle=top;path3(o,FLAT,pts,z0);o.fill()},pit=(o,pts,z0,z1,side,floor,fn,free)=>pit3(o,FLAT,pts,z0,z1,side,floor,fn,free),path=(o,pts,z)=>path3(o,FLAT,pts,z);
/* many solids of one kind: one fill for all their walls, one for all their tops */
const slabs=(o,L,z0,z1,top,side)=>{o.fillStyle=dim(side,WALL);o.beginPath();for(const p of L)for(const S of strips(FLAT,p,z0,z1))run(o,S);o.fill();o.fillStyle=top;o.beginPath();for(const p of L)path3(o,FLAT,p,z0,1);o.fill()};
/* a thin light line along the upper edge, where the lamp catches it */
const lip=(o,pts,z,col,w=2,M=FLAT)=>{o.strokeStyle=col;o.lineWidth=w;o.lineJoin='round';path3(o,M,pts,z);o.stroke()};
const shade=(o,x,y,r,a=.4,z=F)=>{const p=P(x,y,z);o.fillStyle=`rgba(6,3,20,${a*.85})`;o.beginPath();o.arc(p[0],p[1],r*k(z),0,PI2);o.fill()},shades=(o,A,a=.4,z=F)=>{if(!A.length)return;o.fillStyle=`rgba(6,3,20,${a*.85})`;o.beginPath();for(const[x,y,r]of A){const p=P(x,y,z),R=r*k(z);o.moveTo(p[0]+R,p[1]);o.arc(p[0],p[1],R,0,PI2)}o.fill()};
/* the way itself, sunk into the rock. P2 is its outline as a Path2D, loops the same outline as corners, the open side on the left. All rock that faces the eye is one colour, filled once. Leaves the clip on */
const ROOMS=new WeakMap();function faces(loops){let F_=ROOMS.get(loops);if(F_)return F_;F_=[];const R=23,K=5,add=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<.01)return;const nx=-dy/l,ny=dx/l;F_.push([a[0],a[1],b[0],b[1],nx,ny])};
  for(const c of loops){const n=c.length,A=[];for(let i=0;i<n;i++){const z=c[(i+n-1)%n],a=c[i],b=c[(i+1)%n],d=Math.hypot(a[0]-z[0],a[1]-z[1]),e=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(a[0]-z[0])/d,uy=(a[1]-z[1])/d,vx=(b[0]-a[0])/e,vy=(b[1]-a[1])/e;for(let j=0;j<=6;j++){const t=j/6,m=1-t,q0=m*m*m,q1=3*m*m*t,q2=3*m*t*t,q3=t*t*t;A.push([a[0]-ux*(R*q0+K*q1)+vx*(K*q2+R*q3),a[1]-uy*(R*q0+K*q1)+vy*(K*q2+R*q3)])}}A.forEach((p,i)=>add(p,A[(i+1)%A.length]))}
  ROOMS.set(loops,F_);return F_}
function room(o,P2,loops,wall,floor,see,more){o.fillStyle=floor;o.fill(P2);o.clip(P2);if(more)more();const q=k(F),X=ex*(1-q),Y=ey*(1-q);o.fillStyle=wall;o.beginPath();let R=[],px=NaN,py=0;const end=()=>{for(let i=R.length;i--;)o.lineTo(X+R[i][0]*q,Y+R[i][1]*q);if(R.length)o.closePath();R=[]};
  for(const f of faces(loops)){if(f[4]*(ex-f[0])+f[5]*(ey-f[1])<=0||!see(Math.min(f[0],f[2]),Math.min(f[1],f[3]),Math.max(f[0],f[2]),Math.max(f[1],f[3])))continue;if(f[0]!==px||f[1]!==py||!R.length){end();o.moveTo(f[0],f[1]);R.push([f[0],f[1]])}o.lineTo(f[2],f[3]);R.push([px=f[2],py=f[3]])}end();o.fill()}
return{/* g: how far the depth has opened, 0..1. A far off eye sees everything flat */eye(x,y,g=1){ex=x;ey=y;D=g>=1?1100:1100/Math.max(.004,g*g*(3-2*g))},get e(){return[ex,ey]},get D(){return D},F,k,P,at,tone,dim,lum,arc,ring,gon,rrect,soft,FLAT,Q,sees,path3,wall3,group,top3,pit3,heads,holes,slab,slabs,pit,path,lip,shade,shades,room}})();
