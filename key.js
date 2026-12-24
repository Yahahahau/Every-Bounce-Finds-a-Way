/* Real solids out of flat outlines, the way the coin is made: a shape with a thickness, turned in space by three angles and drawn as pure vector.
   Seen without perspective, a slab is its outline swept along one direction. The sweep is filled in the dark tone, the near face on top in the light one,
   so the edges, the walls inside the holes and what shows through them are all exact, at any angle and any size. No 3D library, no pictures.

     const s=Solid.make({out:[[x,y],..],holes:[[..]],marks:[[..]],th:.3})     any shape, in units of its own
     Solid.draw(ctx,s,x,y,size,{yaw,pit,rol,face,edge,mark})                  angles in radians, colours optional
     Solid.paths(s,yaw,pit,rol,size,cx,cy)                                    the same as three SVG paths

   Keys:  Key.draw(ctx,x,y,size,sides,{yaw,pit,rol,face,edge,mark})           the bow and its hole have as many sides as the lock (0 = round)
          Key.svg(sides)                                                      for the interface; it tumbles by itself, like the coins there */
const Solid=(()=>{
const area=P=>P.reduce((a,p,i)=>{const q=P[(i+1)%P.length];return a+p[0]*q[1]-q[0]*p[1]},0),turn=(P,s)=>area(P)*s<0?[...P].reverse():P;
/* corners cut round: a point may bring its own radius as a third number */
function round(P,r,k=4){const O=[];P.forEach((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length],R=p[2]??r,la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]),q=Math.min(R,la/2,lb/2);if(q<.004){O.push([p[0],p[1]]);return}
  const A=[p[0]+(a[0]-p[0])/la*q,p[1]+(a[1]-p[1])/la*q],B=[p[0]+(b[0]-p[0])/lb*q,p[1]+(b[1]-p[1])/lb*q];for(let j=0;j<=k;j++){const t=j/k,u=1-t;O.push([u*u*A[0]+2*u*t*p[0]+t*t*B[0],u*u*A[1]+2*u*t*p[1]+t*t*B[1]])}});return O}
const gon=(n,r,cx=0,cy=0,a0=-Math.PI/2)=>{const m=n||32;return Array.from({length:m},(_,i)=>[cx+Math.cos(a0+i/m*6.28318531)*r,cy+Math.sin(a0+i/m*6.28318531)*r])};
const make=({out,holes=[],marks=[],th=.3})=>({loops:[turn(out,1),...holes.map(h=>turn(h,-1))],marks,th});
function geo(s,yaw,pit,rol,r){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),cr=Math.cos(rol),sr=Math.sin(rol),R=(a,b)=>[(a*cr-b*sr)*r,(a*sr+b*cr)*r],n=R(sy,-cy*sp),k=(cy*cp<0?-1:1)*s.th/2;return{u:R(cy,sy*sp),v:R(0,cp),d:[n[0]*k,n[1]*k],nz:Math.abs(cy*cp)}}
const at=(g,p,X,Y)=>[X+g.u[0]*p[0]+g.v[0]*p[1],Y+g.u[1]*p[0]+g.v[1]*p[1]],loop=(c,Q)=>{Q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()};
/* three passes, as with the coin: many solids of one colour can share a fill */
function edge(c,s,g,X,Y){const flip=g.u[0]*g.v[1]-g.u[1]*g.v[0]<0,[dx,dy]=g.d;for(const L of s.loops){const Q=L.map(p=>at(g,p,X,Y));if(flip)Q.reverse();loop(c,Q.map(p=>[p[0]-dx,p[1]-dy]));loop(c,Q.map(p=>[p[0]+dx,p[1]+dy]));
  for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],w=(b[0]-a[0])*dy-(b[1]-a[1])*dx;if(Math.abs(w)<1e-6)continue;const q=[[a[0]-dx,a[1]-dy],[b[0]-dx,b[1]-dy],[b[0]+dx,b[1]+dy],[a[0]+dx,a[1]+dy]];loop(c,w<0?q.reverse():q)}}}
function face(c,s,g,X,Y){for(const L of s.loops)loop(c,L.map(p=>at(g,p,X+g.d[0],Y+g.d[1])))}
function mark(c,s,g,X,Y){for(const L of s.marks)loop(c,L.map(p=>at(g,p,X+g.d[0],Y+g.d[1])))}
const tones=new Map(),mixc=(c,k,to)=>{const id=c+k+to;let v=tones.get(id);if(!v){const h=c.replace('#','');v='rgb('+[0,2,4].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-k)+to*k))+')';tones.set(id,v)}return v};
function draw(c,s,X,Y,r,o={}){const g=geo(s,o.yaw||0,o.pit||0,o.rol||0,r),f=o.face||'#ffd23f',T=[[edge,o.edge||mixc(f,.38,0)],[face,f],[mark,o.mark||mixc(f,.24,0)]];for(const[k,col]of T){c.fillStyle=col;c.beginPath();k(c,s,g,X,Y);c.fill()}}
const n2=v=>+v.toFixed(2),pen=()=>{let d='';return{moveTo:(x,y)=>d+=`M${n2(x)} ${n2(y)}`,lineTo:(x,y)=>d+=`L${n2(x)} ${n2(y)}`,closePath:()=>d+='Z',get d(){return d}}};
const paths=(s,y,p,r,size=9,cx=10,cy=10)=>{const g=geo(s,y,p,r,size);return[edge,face,mark].map(k=>{const c=pen();k(c,s,g,cx,cy);return c.d})};
return{make,round,gon,geo,edge,face,mark,draw,paths}})();

const Key=(()=>{
const made=new Map(),W=.135,BY=-.48;
/* teeth, [from, to, how far out]: no two keys are cut the same */
const CUT={0:[[.5,.66,.27],[.78,.96,.27]],3:[[.42,.58,.2],[.7,.96,.32]],4:[[.42,.62,.3],[.76,.96,.18]],5:[[.36,.5,.22],[.58,.72,.32],[.82,.96,.22]],6:[[.4,.72,.3],[.84,.96,.17]],7:[[.4,.52,.32],[.62,.74,.2],[.84,.96,.32]],8:[[.38,.52,.3],[.64,.96,.24]]};
function shape(n){n=n&&Math.max(3,n);if(made.has(n))return made.get(n);const R=n===3?.6:n===4?.54:.5,oy=n===3?.07:0,bow=Solid.round(Solid.gon(n,R,0,BY+oy),n?.16:0,5),low=p=>Math.abs(p[0])<W+.07&&p[1]>BY+.1;
  /* open the bow at the bottom and let the shaft out of it */const m=bow.length,pts=[];for(let i=0;i<m;i++){const a=bow[i],b=bow[(i+1)%m],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05));for(let j=0;j<k;j++)pts.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}
  let s=pts.findIndex((p,i)=>!low(p)&&low(pts[(i+pts.length-1)%pts.length]));const ring=[];for(let i=0;i<pts.length;i++){const p=pts[(s+i)%pts.length];if(!low(p))ring.push([...p,0])}
  const y0=Math.max(ring[0][1],ring[ring.length-1][1])+.035,C=W+.085,cut=(CUT[n]||CUT[8]),teeth=[];for(const[a,b,w]of cut)teeth.push([W,a,.02],[W+w,a,.04],[W+w,b,.04],[W,b,b>.9?0:.02]);
  /* clockwise on the screen: round the bow from the left of the shaft to its right, collar, teeth, tip, back up */
  const out=Solid.round([...ring,[C,y0,.04],[C,y0+.13,.04],[W,y0+.13,.03],...teeth,[W,1.03,.07],[-W,1.03,.07],[-W,y0+.13,.03],[-C,y0+.13,.04],[-C,y0,.04]],0,3);
  const hole=Solid.round(Solid.gon(n,R*.46,0,BY+oy),n?.05:0,3),g0=y0+.25,groove=Solid.round([[-.045,g0],[.045,g0],[.045,.88],[-.045,.88]],.045,3);
  const v=Solid.make({out,holes:[hole],marks:[groove],th:.27});made.set(n,v);return v}
const draw=(c,x,y,r,n,o)=>Solid.draw(c,shape(n),x,y,r,o),shapes=(n,y,p,r)=>Solid.paths(shape(n),y,p,r,8.8);
const svg=n=>{const d=shapes(n,0,0,0);return`<svg class="co ky" data-k="${n}" viewBox="0 0 20 20" aria-hidden="true">${['ed','fa','mk'].map((k,i)=>`<path class="${k}" d="${d[i]}"/>`).join('')}</svg>`};
return{shape,draw,shapes,svg}})();
