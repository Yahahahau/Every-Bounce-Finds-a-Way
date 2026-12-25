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
   Walls are lit by the way they look: one lamp, high up on the left. Which of them can be seen is worked out, not guessed. */
const Deep=(()=>{
let ex=0,ey=0;const D=1100,F=-56,PI2=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,NIGHT=[9,5,28];
const k=z=>D/(D-z),P=(x,y,z)=>{const q=D/(D-z);return[ex+(x-ex)*q,ey+(y-ey)*q]};
const at=(o,z,fn)=>{const q=k(z);o.save();o.translate(ex*(1-q),ey*(1-q));o.scale(q,q);fn();o.restore()};
/* ---------- light ---------- */
const hexes=new Map(),rgb=c=>{let v=hexes.get(c);if(!v){v=c[0]==='#'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):c.match(/[\d.]+/g).slice(0,3).map(Number);hexes.set(c,v);if(hexes.size>900)hexes.clear()}return v};
const tones=new Map(),tone=(c,l)=>{l=Math.round(cl(l,0,1.6)*24)/24;const id=c+l;let v=tones.get(id);if(!v){const p=rgb(c);v='rgb('+p.map((q,i)=>Math.round(l<=1?NIGHT[i]+(q-NIGHT[i])*l:q+(255-q)*(l-1)))+')';if(tones.size>4000)tones.clear();tones.set(id,v)}return v};
/* 1 is a face that looks straight up */
const lum=(x,y,z)=>.3+.13*Math.abs(x)+.92*Math.max(0,x*-.5+y*-.42+z*.76);
/* ---------- outlines ---------- */
const arc=(x,y,r,a0,a1,n=24)=>{const O=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;O.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}return O},ring=(x,y,r,n=36)=>{const O=[];for(let i=0;i<n;i++){const a=i/n*PI2;O.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}return O},gon=(x,y,r,n,a=-Math.PI/2)=>{const O=[];for(let i=0;i<n;i++)O.push([x+Math.cos(a+i/n*PI2)*r,y+Math.sin(a+i/n*PI2)*r]);return O};
const rrect=(x,y,w,h,r=6,n=4)=>{const O=[];r=Math.min(r,w,h);for(const[sx,sy,a]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=n;i++){const q=(a+i/n)*Math.PI/2;O.push([x+sx*(w-r)+Math.cos(q)*r,y+sy*(h-r)+Math.sin(q)*r])}return O};
const soft=(P_,r=5,n=4)=>Solid.round(P_,r,n),area=p=>{let a=0;for(let i=0,n=p.length;i<n;i++){const u=p[i],v=p[(i+1)%n];a+=u[0]*v[1]-v[0]*u[1]}return a};
/* ---------- frames: a flat piece of paper anywhere in space ---------- */
const FLAT={c:[0,0,0],a:[1,0,0],b:[0,1,0],n:[0,0,1]},Q=(M,u,v,h)=>{const{c,a,b,n}=M;return P(c[0]+a[0]*u+b[0]*v+n[0]*h,c[1]+a[1]*u+b[1]*v+n[1]*h,c[2]+a[2]*u+b[2]*v+n[2]*h)};
const sees=(M,u=0,v=0,h=0)=>{const{c,a,b,n}=M;return n[0]*(ex-c[0]-a[0]*u-b[0]*v-n[0]*h)+n[1]*(ey-c[1]-a[1]*u-b[1]*v-n[1]*h)+n[2]*(D-c[2]-a[2]*u-b[2]*v-n[2]*h)>0};
const path3=(o,M,pts,h=0,open)=>{if(!open)o.beginPath();if(M===FLAT){const q=D/(D-h),x=ex*(1-q),y=ey*(1-q);pts.forEach((p,i)=>i?o.lineTo(x+p[0]*q,y+p[1]*q):o.moveTo(x+p[0]*q,y+p[1]*q))}else pts.forEach((p,i)=>{const v=Q(M,p[0],p[1],h);i?o.lineTo(v[0],v[1]):o.moveTo(v[0],v[1])});o.closePath()};
/* the walls that join an outline at height h0 to the same outline at h1. inward: the walls of a hole. Light falls off towards the bottom */
function wall3(o,M,pts,h0,h1,col,inward,gain=1){const s=(area(pts)>0?1:-1)*(inward?-1:1),{c,a,b,n}=M,N=pts.length,V=[],hm=(h0+h1)/2;
  for(let i=0;i<N;i++){const p=pts[i],q=pts[(i+1)%N],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);if(l<.01)continue;const u=dy/l*s,v=-dx/l*s,X=a[0]*u+b[0]*v,Y=a[1]*u+b[1]*v,Z=a[2]*u+b[2]*v,mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,cx=c[0]+a[0]*mx+b[0]*my+n[0]*hm,cy=c[1]+a[1]*mx+b[1]*my+n[1]*hm,cz=c[2]+a[2]*mx+b[2]*my+n[2]*hm;
    if(X*(ex-cx)+Y*(ey-cy)+Z*(D-cz)<=0)continue;V.push([Q(M,p[0],p[1],h0),Q(M,q[0],q[1],h0),Q(M,q[0],q[1],h1),Q(M,p[0],p[1],h1),lum(X,Y,Z)*gain])}
  if(!V.length)return;const quad=(A,B,C,E)=>{o.moveTo(A[0],A[1]);o.lineTo(B[0],B[1]);o.lineTo(C[0],C[1]);o.lineTo(E[0],E[1]);o.closePath()},md=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];
  /* faces of nearly the same light share a fill; the lower half of a high wall is darker. The darkest go first and a little wider, so that no seam shows the background */
  const G=new Map(),n6=V.length>9?6:12;for(const v of V){const e=Math.max(1,Math.round(v[4]*n6));let g=G.get(e);if(!g)G.set(e,g=[]);g.push(v)}
  const tall=Math.hypot(V[0][0][0]-V[0][3][0],V[0][0][1]-V[0][3][1])>5,E=[...G].sort((x,y)=>x[0]-y[0]);if(E.length>1||tall){o.fillStyle=tone(col,E[0][0]/n6*(tall?.72:1));o.beginPath();for(const v of V)quad(v[0],v[1],v[2],v[3]);o.fill()}
  for(const[e,g]of E){if(!tall&&e===E[0][0]&&E.length>1)continue;o.fillStyle=tone(col,e/n6);o.beginPath();for(const v of g)tall?quad(v[0],v[1],md(v[1],v[2],.46),md(v[0],v[3],.46)):quad(v[0],v[1],v[2],v[3]);o.fill()}}
const top3=(o,M,pts,h,col,l)=>{o.fillStyle=tone(col,l??lum(...M.n));path3(o,M,pts,h);o.fill()};
function pit3(o,M,pts,h0,h1,side,floor,fn,gain=1){o.save();path3(o,M,pts,h0);o.clip();o.fillStyle=tone(side,.25*gain);o.fill();wall3(o,M,pts,h0,h1,side,true,gain);if(floor){o.fillStyle=floor;path3(o,M,pts,h1);o.fill()}fn&&fn();o.restore()}
/* many small things of one kind at once, two fills for all of them: heads of bolts that stand out, and round holes */
const heads=(o,M,A,r,n,h0,h1,top,side,a0=0)=>{for(const[h,c,q]of[[h0,side,1.12],[h0+(h1-h0)*.55,side,1.06],[h1,top,1]]){if(q===1.12&&h1-h0<3)continue;o.fillStyle=c;o.beginPath();for(const p of A)path3(o,M,gon(p[0],p[1],r*q,n,p[2]??a0),h,1);o.fill()}},holes=(o,M,A,r,h,depth,dark,floor,n=12)=>{o.fillStyle=dark;o.beginPath();for(const p of A)path3(o,M,gon(p[0],p[1],r,n),h,1);o.fill();if(floor){o.fillStyle=floor;o.beginPath();for(const p of A)path3(o,M,gon(p[0],p[1],r*.8,n),h-Math.min(depth,r*1.2),1);o.fill()}};
const slab=(o,pts,z0,z1,top,side=top,gain=1)=>{wall3(o,FLAT,pts,z0,z1,side,false,gain);o.fillStyle=top;path3(o,FLAT,pts,z0);o.fill()},pit=(o,pts,z0,z1,side,floor,fn,gain)=>pit3(o,FLAT,pts,z0,z1,side,floor,fn,gain),path=(o,pts,z)=>path3(o,FLAT,pts,z);
/* a thin light line along the upper edge, where the lamp catches it */
const lip=(o,pts,z,col,w=2,M=FLAT)=>{o.strokeStyle=col;o.lineWidth=w;o.lineJoin='round';path3(o,M,pts,z);o.stroke()};
const shade=(o,x,y,r,a=.4,z=F)=>{const p=P(x,y,z),q=r*k(z);o.fillStyle=`rgba(6,3,20,${a*.55})`;o.beginPath();o.arc(p[0],p[1],q*1.22,0,PI2);o.fill();o.fillStyle=`rgba(6,3,20,${a*.6})`;o.beginPath();o.arc(p[0],p[1],q*.86,0,PI2);o.fill()};
/* the way itself, sunk into the rock: P2 is the outline as a Path2D. Leaves the clip on */
function room(o,P2,rock,floor){const S=4;o.fillStyle=rock[0];o.fill(P2);o.clip(P2);for(let i=1;i<S;i++)at(o,F*i/S,()=>{o.fillStyle=rock[i];o.fill(P2)});at(o,F,()=>{o.fillStyle=floor;o.fill(P2);o.strokeStyle='rgba(6,3,20,.2)';o.lineWidth=16;o.stroke(P2)})}
return{eye(x,y){ex=x;ey=y},get e(){return[ex,ey]},D,F,k,P,at,tone,lum,arc,ring,gon,rrect,soft,FLAT,Q,sees,path3,wall3,top3,pit3,heads,holes,slab,pit,path,lip,shade,room}})();
