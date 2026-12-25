/* The song along every edge. An edge is a line of points, each with the direction that leads away from the open side; blocks stand on
   it like grass on a hill, so they fan out round a corner, meet in a mitre where rock comes to a point, and stand round anything round.
     0 a block never changes its shape: it is a stiff bar with round ends that only stands, leans and grows. Round a corner the feet follow a
       wider bend than the wall does, hidden behind the floor, so the bars turn one after the other like the hours on a clock
     1 the line is measured by the length it has a little way out (LIFT), so a tight corner still gets blocks of the usual width
     2 it is cut where rock comes to a point, and each piece is divided into a whole number of blocks: none is ever cut in two
     3 each block knows how much room it has before it would meet another wall's blocks (a ray through the rock, halved)
     4 the bass stands nearest the ball and the treble far along the wall, in both directions; every beat runs outward from there
     5 a block is a weight on a spring: it overshoots, leans the way the wave is going, and drops its peak a little later */
const Rim=(()=>{
const TAU=Math.PI*2,PITCH=29,LIFT=22,TALL=54,cl=(v,a,b)=>v<a?a:v>b?b:v,cache=new WeakMap(),round=new Map();
let waves=[],calm=false;
/* V: [x, y, nx, ny] in order, n pointing where the blocks grow. Returns the pieces of one edge */
function lay(V,closed,room,tips=[0,0]){
  const n=V.length,t=[0];for(let i=1;i<n;i++){const a=V[i-1],b=V[i];t.push(t[i-1]+Math.hypot(b[0]+b[2]*LIFT-a[0]-a[2]*LIFT,b[1]+b[3]*LIFT-a[1]-a[3]*LIFT))}
  const all=t[n-1];if(all<9)return[];const k=Math.max(1,Math.round(all/PITCH)),w=all/k,out=[];let j=0;
  const at=q=>{while(j<n-2&&t[j+1]<q)j++;while(j>0&&t[j]>q)j--;const a=V[j],b=V[j+1],u=cl((q-t[j])/(t[j+1]-t[j]||1),0,1),x=a[2]+(b[2]-a[2])*u,y=a[3]+(b[3]-a[3])*u,l=Math.hypot(x,y)||1;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,x/l,y/l,(a[4]||0)+((b[4]||0)-(a[4]||0))*u]};
  for(let i=0;i<k;i++){const cut=(p,q)=>{const L=[at(p)];for(let z=0;z<n;z++)if(t[z]>p+.5&&t[z]<q-.5)L.push(V[z]);L.push(at(q));return L},m=at((i+.5)*w),full=cut(i*w,(i+1)*w);
    let c=room?Math.min(room(m),room(at(i*w+w*.13)),room(at((i+1)*w-w*.13))):1e3;const far=c;if(tips[0])c=Math.min(c,(i+.13)*w*.98);if(tips[1])c=Math.min(c,(k-i-.87)*w*.98);
    const reach=u=>Math.min(tips[0]?u:1e3,tips[1]?all-u:1e3)*.97,fc=full.map((_,z)=>reach(i*w+w*z/(full.length-1)));
    out.push({fc,far,d:m[4],F:full,x:m[0],y:m[1],nx:m[2],ny:m[3],s:(i+.5)*w,cap:Math.max(3,c),w,h:0,v:0,k:0,kv:0,l:0})}
  out.len=all;return out}
/* the walls of a maze: loops of right angled corners, open side on the left */
function walls(L){let R=cache.get(L);if(R)return R;R=[];
  const room=m=>{for(let s=10;s<132;s+=6){const z=s+m[4]*1.25;if(L.isOpen(Math.round((m[0]+m[2]*z)/60),Math.round((m[1]+m[3]*z)/60)))return s/2-2.5}return 1e3};
  for(const c of L.loops){const n=c.length,E=c.map((a,i)=>{const b=c[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;return{a,b,l,ux,uy,x:uy,y:-ux}});
    /* at corner i, does the rock fan out (true) or come to a point? */const fan=E.map((e,i)=>{const p=E[(i+n-1)%n];return p.ux*e.uy-p.uy*e.ux>0});
    const turn=i=>{const p=E[(i+n-1)%n],e=E[i],r=Math.min(42,p.l/2,e.l/2),q0=Math.min(12,r),cx=e.a[0]-p.ux*r-p.x*r,cy=e.a[1]-p.uy*r-p.y*r,V=[];for(let z=0;z<=10;z++){const q=z/10*Math.PI/2,x=p.x*Math.cos(q)+e.x*Math.sin(q),y=p.y*Math.cos(q)+e.y*Math.sin(q);const X=cx+x*r,Y=cy+y*r;/* how far the wall itself is from here */let d=0;for(;d<r;d+=.5){const u=(X+x*d-e.a[0])*p.x+(Y+y*d-e.a[1])*p.y,v=(X+x*d-e.a[0])*e.x+(Y+y*d-e.a[1])*e.y;if(u>0||v>0||u>-q0&&v>-q0&&Math.hypot(u+q0,v+q0)>q0)break}V.push([X,Y,x,y,d])}return V};
    let st=fan.indexOf(false);const ring=[];ring.len=0;const add=(V,tips)=>{const q=lay(V,false,room,tips);for(const b of q){b.s+=ring.len;ring.push(b)}ring.len+=q.len||0};
    if(st<0){const V=[];for(let i=0;i<n;i++)V.push(...turn(i));V.push(V[0]);add(V,[0,0])}
    else{let V=null;for(let z=0;z<n;z++){const i=(st+z)%n,e=E[i];if(!V)V=[[e.a[0],e.a[1],e.x,e.y]];const nx=(i+1)%n;if(fan[nx])V.push(...turn(nx));else{V.push([e.b[0],e.b[1],e.x,e.y]);add(V,[1,1]);V=null}}}
    ring.s0=null;R.push(ring)}
  cache.set(L,R);return R}
/* a whole circle; kept by name, so its blocks keep swinging */
function circle(id,x,y,r){let c=round.get(id);if(!c||Math.abs(c.r-r)>.5||Math.hypot(c.x-x,c.y-y)>.5){const V=[];for(let i=0;i<=72;i++){const a=i/72*TAU;V.push([x+Math.cos(a)*r,y+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}const q=lay(V,true,null);if(c&&c.length===q.length)q.forEach((b,i)=>{for(const k of['h','v','k','kv','l'])b[k]=c[i][k]});q.r=r;q.x=x;q.y=y;q.s0=null;round.set(id,q);c=q;if(round.size>40)round.delete(round.keys().next().value)}return c}
/* the rim of a card on the screen */
function card(id,x,y,w,h,r,open){let c=round.get(id);const key=[w,h,r,open].map(Math.round).join();if(!c||c.key!==key){const V=[],arc=(cx,cy,a)=>{for(let i=0;i<=8;i++){const q=a+i/8*Math.PI/2;V.push([cx+Math.cos(q)*r,cy+Math.sin(q)*r,Math.cos(q),Math.sin(q)])}};
    if(open){V.push([0,h,-1,0]);arc(r,r,Math.PI);arc(w-r,r,-Math.PI/2);V.push([w,h,1,0])}else{arc(r,r,Math.PI);arc(w-r,r,-Math.PI/2);arc(w-r,h-r,0);arc(r,h-r,Math.PI/2);V.push(V[0])}const old=c;c=lay(V,!open,null);if(old&&old.length)c.forEach((b,i)=>{const o=old[Math.min(old.length-1,Math.round(i/c.length*old.length))];for(const k of['h','v','k','kv','l'])b[k]=o[k]});c.key=key;c.s0=old&&old.s0!=null?old.s0:null;c.wv=old&&old.wv;round.set(id,c)}c.dx=x;c.dy=y;return c}
/* move one edge on by a moment. near: [x, y] what the song comes from; see: which blocks matter */
function step(R,dt,near,gain,song,see,open){const all=R.len,B=song.bars,S=song.slow,N=song.N;if(!R.length)return;
  let best=0,bd=1e18;for(let i=0;i<R.length;i++){const q=R[i],d=(q.x-near[0])**2+(q.y-near[1])**2;if(d<bd){bd=d;best=i}}const to=R[best].s,gap=a=>open?a:((a+all/2)%all+all)%all-all/2;
  /* the source slides along the edge to where the ball is; far away it simply appears there */
  if(R.s0===null)R.s0=to;else{const g=gap(to-R.s0);R.s0+=Math.abs(g)>900?g:g*(1-Math.exp(-dt*6));if(!open)R.s0=(R.s0%all+all)%all}
  if(song.hit>.12)(R.wv=R.wv||[]).push([R.s0,0,song.hit]);const W=R.wv||[];for(const w of W)w[1]+=dt;while(W.length&&W[0][1]>1.1)W.shift();if(W.length>5)W.splice(0,W.length-5);
  const len=N*1.55*PITCH,n=Math.max(1,Math.ceil(dt/.009)),h=dt/n;
  for(const q of R){if(see&&!see(q.x,q.y)){q.h=q.k=0;q.v=0;continue}const g=gap(q.s-R.s0),a=Math.abs(g),u=a/len%2,f=(u>1?2-u:u)*(N-1),j=f|0,e=f-j,mix=T=>T[j]+(T[Math.min(N-1,j+1)]-T[j])*e;
    let v=mix(B),lean=0;for(const w of W){const d=(a-w[1]*1050)/95;if(d>-3&&d<3){const z=w[2]*.6*Math.exp(-d*d)*(1-w[1]/1.1);v+=z;lean+=z*Math.sign(g)}}
    const d2=(q.x-near[0])**2+(q.y-near[1])**2;v+=.22*Math.exp(-d2/16900)*(.25+song.env);
    const want=q.goal=Math.min(q.cap,v*TALL*gain);for(let z=0;z<n;z++){q.v+=((want-q.h)*900-q.v*(want>q.h?46:34))*h;q.h+=q.v*h}if(q.h<0){q.h=0;q.v=Math.max(0,q.v)}if(q.h>q.cap){q.h=q.cap;q.v=0}
    if(!(q.h>=0)){q.h=q.v=q.k=0}q.l+=((lean*13+q.v*.012)*Math.min(1,q.cap/40)-q.l)*Math.min(1,dt*18);if(q.l>9)q.l=9;else if(q.l<-9)q.l=-9;
    const top=Math.max(q.h,Math.min(q.cap,mix(S)*TALL*gain));if(top>=q.k){q.k=top;q.kv=0}else{q.kv+=260*dt;q.k=Math.max(top,q.k-q.kv*dt)}}}
/* one bar, h high above the wall, leaning by l: always as wide as every other, always with the same round top */
const BW=21.6,box=(x,q,from,to,l,r)=>{const a=l*.0085,c=Math.cos(a),s=Math.sin(a),nx=q.nx*c-q.ny*s,ny=q.nx*s+q.ny*c,H=BW/2,X=(d,w)=>q.x+nx*d-ny*w,Y=(d,w)=>q.y+ny*d+nx*w;r=Math.min(r,(to-from)/2);
  x.moveTo(X(from,-H),Y(from,-H));x.lineTo(X(to-r,-H),Y(to-r,-H));x.quadraticCurveTo(X(to,-H),Y(to,-H),X(to,r-H),Y(to,r-H));x.lineTo(X(to,H-r),Y(to,H-r));x.quadraticCurveTo(X(to,H),Y(to,H),X(to-r,H),Y(to-r,H));x.lineTo(X(from,H),Y(from,H));x.closePath()};
/* the same as one unbroken skin: heights run into each other from block to block */
const room_=q=>q.far;
function skin(x,R,key,see,lo){let run=[];const end=()=>{if(run.length){const T=[];for(let i=0;i<run.length;i++){const q=run[i],a=run[i-1]||q,b=run[i+1]||q,F=q.F,n=F.length-1;for(let z=i?1:0;z<=n;z++){const u=z/n,k=u<.5?a[key]*(.5-u)+q[key]*(.5+u):q[key]*(1.5-u)+b[key]*(u-.5);T.push([F[z],(F[z][4]||0)+Math.max(0,Math.min(k,room_(q),q.fc[z]))])}}
    T.forEach(([p],i)=>x[i?'lineTo':'moveTo'](p[0]+p[2]*lo,p[1]+p[3]*lo));for(let i=T.length;i--;){const[p,k]=T[i];x.lineTo(p[0]+p[2]*k,p[1]+p[3]*k)}x.closePath()}run=[]};
  for(let i=0;i<R.length;i++){const q=R[i],p=R[i-1];if(see&&!see(q.x,q.y)){end();continue}if(run.length&&Math.hypot(q.F[0][0]-p.F[p.F.length-1][0],q.F[0][1]-p.F[p.F.length-1][1])>2||run.length&&Math.abs(q.F[0][2]*p.F[p.F.length-1][3]-q.F[0][3]*p.F[p.F.length-1][2])>.5)end();run.push(q)}end()}
/* C: colours of the peak, the block and the cap */
function paint(x,R,mode,C,see,lo=-3){if(!R.length)return;const mv=R.dx!==undefined;if(mv){x.save();x.translate(R.dx,R.dy)}
  if(mode==='solid'){x.fillStyle=C[0];x.beginPath();skin(x,R,'k',see,lo);x.fill();x.fillStyle=C[1];x.beginPath();skin(x,R,'h',see,lo);x.fill()}
  else{const ok=q=>q.cap>10&&(!see||see(q.x,q.y)),d=q=>q.d||0;x.fillStyle=C[0];x.beginPath();for(const q of R)if(q.k>2&&ok(q))box(x,q,lo,d(q)+q.k,q.l*.5,6.5);x.fill();x.fillStyle=C[1];x.beginPath();for(const q of R)if(q.h>1.5&&ok(q))box(x,q,lo,d(q)+q.h,q.l,6.5);x.fill();
    /* the peak hangs in the air for a moment and falls */x.fillStyle=C[2];x.beginPath();for(const q of R)if(q.k>=9&&q.k-q.h>=5&&ok(q))box(x,q,d(q)+q.k-3.4,d(q)+q.k,q.l*.5,1.7);x.fill()}
  if(mv)x.restore()}
return{walls,circle,card,step,paint}})();
