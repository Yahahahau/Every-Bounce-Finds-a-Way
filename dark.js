/* Light in the dark, and the shadows it throws. Real ones: from every lamp the eye of the light looks round, and what it cannot see stays black.
     Dark.seg(L,X,Y,R,t)      everything near a light that stops it: walls, doors that are shut, blades, spikes … as plain lines
     Dark.shine(lamp)         a light goes into the picture of the light. lamp: {x,y,r,p:how strong,n:soft edge,z:how wide the flame is,S:lines,cone:{a,w,lo},keep:a lamp that stands still keeps its outline}
     Dark.glow(x,y,r,c,a)     something that burns by itself: it lights the place, in its own colour
     Dark.begin(...) … Dark.end(...)   one picture: black, with the light cut out of it. Half the size of the screen, for the edges are soft anyway
     Dark.cast(x,y,dx,dy,S)   how far a ray gets      Nothing is ever read back from a canvas: who is in the light is worked out (night.js) */
const Dark=(()=>{
const TAU=Math.PI*2,PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,K=.5;
const mk=()=>{const c=document.createElement('canvas');return{c,g:c.getContext('2d')}};
let M=null,D_=null,w=0,h=0,T_=[1,0,0,1,0,0],main=null,hot=[],tint=[];
/* ---------- what is in the way ---------- */
const tangent=(S,x,y,r,X,Y)=>{/* something round: its shadow begins where the light touches its sides */const dx=x-X,dy=y-Y,d=Math.hypot(dx,dy);if(d<r+2)return;const q=Math.asin(r/d),l=Math.sqrt(d*d-r*r),a=Math.atan2(dy,dx);S.push([X+Math.cos(a-q)*l,Y+Math.sin(a-q)*l,X+Math.cos(a+q)*l,Y+Math.sin(a+q)*l])};
function seg(L,X,Y,R,t,still){const S=[];for(const e of L.edges){const d=(X-e.ax)*e.nx+(Y-e.ay)*e.ny;if(d<-6||d>R)continue;const bx=e.ax+e.ux*e.l,by=e.ay+e.uy*e.l;if(Math.max(e.ax,bx)<X-R||Math.min(e.ax,bx)>X+R||Math.max(e.ay,by)<Y-R||Math.min(e.ay,by)>Y+R)continue;S.push([e.ax-e.nx*5-e.ux*6,e.ay-e.ny*5-e.uy*6,bx-e.nx*5+e.ux*6,by-e.ny*5+e.uy*6])}
  const box=(x,y,a,b)=>{if(Math.abs(x-X)>R+a||Math.abs(y-Y)>R+b||Math.abs(x-X)<a&&Math.abs(y-Y)<b)return;const l=x-a,r=x+a,u=y-b,d=y+b;if(Y<u)S.push([l,u,r,u]);if(Y>d)S.push([l,d,r,d]);if(X<l)S.push([l,u,l,d]);if(X>r)S.push([r,u,r,d])};
  for(const d of L.doors)if(d.open<.7&&!d.bars)box(d.x,d.y,d.hw,d.hh);
  for(const e of L.ents){if(e.k==='umb'){if(e.gone<=0)box(e.x,e.y,e.hw,e.hh);continue}if(still||Math.abs(e.x-X)>R+220||Math.abs(e.y-Y)>R+220||e.off>=1)continue;
    if(e.k==='saw'){const[a,b]=sawAt(e,t);if(Math.abs(a-X)<R&&Math.abs(b-Y)<R)tangent(S,a,b,e.r*.94,X,Y)}else if(e.k==='mine'){const[a,b]=mineAt(e,t);if(Math.abs(a-X)<R&&Math.abs(b-Y)<R)tangent(S,a,b,e.r*.8,X,Y)}
    else if(e.k==='sp'){const q=e.per?popOut(e,t):1,n=Math.max(2,Math.round(e.len/27)),c=e.len/n,z=e.h*q;if(z>6)for(let i=0;i<n;i++){const a=-e.len/2+i*c,m=a+c/2,f=z*(i%2?1:.86),px=e.x+e.dx*m+e.sx*f,py=e.y+e.dy*m+e.sy*f,ax=e.x+e.dx*a,ay=e.y+e.dy*a,bx=e.x+e.dx*(a+c),by=e.y+e.dy*(a+c);S.push([ax,ay,px,py],[px,py,bx,by])}}
    else if(e.k==='press'){const o=pressOut(e,t)*e.full,sx=-e.nx*e.side,sy=-e.ny*e.side;box(e.x+sx*o/2,e.y+sy*o/2,Math.abs(sx)*o/2+Math.abs(e.dx)*e.w/2,Math.abs(sy)*o/2+Math.abs(e.dy)*e.w/2)}}
  return S}
/* ---------- looking round ----------
   the corners are sorted by their angle; a line can only hide those that lie between its own two ends, so only those are asked */
let A=new Float64Array(4096),V=new Float64Array(4096);
function look(px,py,S,R,a0,a1){let n=0;const need=S.length*6+60;if(A.length<need){A=new Float64Array(need*2);V=new Float64Array(need*2)}const put=a=>{A[n++]=a>PI?a-TAU:a<-PI?a+TAU:a};const E=[];
  for(const s of S){const ax=s[0]-px,ay=s[1]-py,bx=s[2]-px,by=s[3]-py,a=Math.atan2(ay,ax),b=Math.atan2(by,bx);let d=b-a;if(d>PI)d-=TAU;else if(d<-PI)d+=TAU;if(Math.abs(d)<1e-6)continue;E.push(ax,ay,bx-ax,by-ay,d>0?a:b,Math.abs(d));put(a);put(b);put(a-.0006);put(a+.0006);put(b-.0006);put(b+.0006)}
  for(let i=0;i<44;i++)put(-PI+(i+.5)*TAU/44);if(a0!==undefined){put(a0);put(a1)}const Q=A.subarray(0,n);Q.sort();V.fill(R,0,n);
  const from=v=>{let l=0,r=n;while(l<r){const m=l+r>>1;if(Q[m]<v)l=m+1;else r=m}return l};
  for(let i=0;i<E.length;i+=6){const wx=E[i],wy=E[i+1],ex=E[i+2],ey=E[i+3],c=wx*ey-wy*ex,lo=E[i+4]-1e-5,hi=lo+E[i+5]+2e-5,go=(u,v)=>{for(let j=from(u);j<n&&Q[j]<=v;j++){const d=Math.cos(Q[j])*ey-Math.sin(Q[j])*ex;if(d<1e-9&&d>-1e-9)continue;const t=c/d;if(t>0&&t<V[j])V[j]=t}};if(hi>PI){go(lo,PI);go(-PI,hi-TAU)}else if(lo<-PI){go(lo+TAU,PI);go(-PI,hi)}else go(lo,hi)}
  return n}
const path=(px,py,n)=>{const p=new Path2D();for(let i=0;i<n;i++){const x=px+Math.cos(A[i])*V[i],y=py+Math.sin(A[i])*V[i];i?p.lineTo(x,y):p.moveTo(x,y)}p.closePath();return p};
const slice=(px,py,n,a,wd)=>{const p=new Path2D();p.moveTo(px,py);const I=[];for(let i=0;i<n;i++){let d=A[i]-a;d-=TAU*Math.round(d/TAU);if(d>=-wd-1e-7&&d<=wd+1e-7)I.push([d,i])}I.sort((u,v)=>u[0]-v[0]);for(const[,i]of I)p.lineTo(px+Math.cos(A[i])*V[i],py+Math.sin(A[i])*V[i]);p.closePath();return p};
function cast(x,y,dx,dy,S,max=3000){let m=max;for(const s of S){const ex=s[2]-s[0],ey=s[3]-s[1],d=dx*ey-dy*ex;if(Math.abs(d)<1e-9)continue;const wx=s[0]-x,wy=s[1]-y,t=(wx*ey-wy*ex)/d,u=(wx*dy-wy*dx)/d;if(t>.5&&t<m&&u>=0&&u<=1)m=t}return m}
/* ---------- painting it ---------- */
function begin(W,H,ox,oy,S,tilt){M=M||mk();D_=D_||mk();w=Math.ceil(W*K);h=Math.ceil(H*K);for(const q of[M,D_])if(q.c.width!==w||q.c.height!==h){q.c.width=w;q.c.height=h}T_=[S*K,0,0,S*K,ox*K,oy*K];hot=[];tint=[];const g=M.g;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';g.setTransform(...T_)}
const FALL=[[0,1],[.18,.93],[.4,.66],[.62,.36],[.82,.13]],BEAM=[[0,1],[.45,.8],[.75,.42],[.92,.12]];
const fade=(g,x,y,R,p,mid=.35)=>{const q=g.createRadialGradient(x,y,0,x,y,R),s=a=>`rgba(255,255,255,${cl(a,0,1).toFixed(3)})`;for(const[u,v]of mid>.5?BEAM:FALL)q.addColorStop(u,s(p*v));q.addColorStop(1,'rgba(255,255,255,0)');return q};
const lay=(g,p,f)=>{g.fillStyle=f;g.fill(p);g.lineWidth=9;g.strokeStyle=f;g.stroke(p)};
function shine(q){const g=M.g,n=q.n||1,c=q.cone,K0=q.keep;if(K0&&K0.sig===q.sig&&K0.P){K0.P.forEach((p,i)=>lay(g,p,fade(g,K0.at[i][0],K0.at[i][1],q.r,q.p/n)));return}if(K0){K0.P=[];K0.at=[];K0.sig=q.sig}
  for(let i=0;i<n;i++){const a=i/n*TAU+.4,z=n>1?q.z||9:0,x=q.x+Math.cos(a)*z,y=q.y+Math.sin(a)*z;let wd=0,m;if(c){/* every point of the flame has a beam that is a little narrower than the last one: that makes its edge soft */wd=c.w*(1-.34*i/n);m=look(x,y,q.S,q.r,c.a-wd,c.a+wd)}else m=look(x,y,q.S,q.r);
    const P=path(x,y,m);if(K0){K0.P.push(P);K0.at.push([x,y])}if(!c)lay(g,P,fade(g,x,y,q.r,q.p/n));else{const near=q.r0||q.r;if(c.lo>.01)lay(g,near<q.r?path(x,y,(()=>{for(let j=0;j<m;j++)if(V[j]>near)V[j]=near;return m})()):P,fade(g,x,y,near,q.p*c.lo/n));if(near<q.r)m=look(x,y,q.S,q.r,c.a-wd,c.a+wd);lay(g,slice(x,y,m,c.a,wd),fade(g,x,y,q.r,q.p*(1.12-c.lo)/n,.6))}}}
/* the round glow: one little picture for every colour, used over and over */
const SP=new Map();function sprite(c){let s=SP.get(c);if(!s){s=mk();s.c.width=s.c.height=64;const g=s.g.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.4,`rgba(${c},.45)`);g.addColorStop(1,`rgba(${c},0)`);s.g.fillStyle=g;s.g.fillRect(0,0,64,64);SP.set(c,s)}return s.c}
function glow(x,y,r,c,a=1,lit=1){if(a<=.01)return;if(lit){M.g.globalAlpha=Math.min(1,a*lit);M.g.drawImage(sprite('255,255,255'),x-r,y-r,r*2,r*2);M.g.globalAlpha=1}if(c)hot.push([x,y,r,c,a])}
const warm=(x,y,r,c,a)=>tint.push([x,y,r,c,a]);
/* somebody stands before the lamp: a shadow that fades out. k: how deep */
function shadow(lx,ly,x,y,r,F,k){const d=Math.hypot(x-lx,y-ly);if(d<r+1||k<=0)return;const a=Math.atan2(y-ly,x-lx),q=Math.asin(Math.min(.95,r/d)),g=M.g;g.globalCompositeOperation='destination-out';const f=g.createRadialGradient(lx,ly,d,lx,ly,Math.max(d+1,F));f.addColorStop(0,`rgba(0,0,0,${k})`);f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.beginPath();g.moveTo(x+Math.cos(a-PI/2)*r,y+Math.sin(a-PI/2)*r);g.lineTo(lx+Math.cos(a-q)*F,ly+Math.sin(a-q)*F);g.lineTo(lx+Math.cos(a+q)*F,ly+Math.sin(a+q)*F);g.lineTo(x+Math.cos(a+PI/2)*r,y+Math.sin(a+PI/2)*r);g.closePath();g.fill();g.globalCompositeOperation='lighter'}
/* something may look at the light before it is used: a line of light between mirrors */const line=(P,wd,a)=>{const g=M.g;g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=wd;g.lineCap='butt';g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
/* black over everything, the light cut out, and in the light a breath of its colour. All of it in a single picture laid over the game */
function end(x,D,W,H,level,warm='255,150,60',wa=.1,keep){const d=D_.g;d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation='copy';d.fillStyle=`rgba(3,4,10,${level})`;d.fillRect(0,0,w,h);d.globalCompositeOperation='destination-out';d.drawImage(M.c,0,0);d.globalCompositeOperation='destination-over';/* colour lies only where there is light */d.setTransform(...T_);for(const[X,Y,r,c,a]of tint){d.globalAlpha=a*level;d.drawImage(sprite(c),X-r,Y-r,r*2,r*2)}d.globalAlpha=1;d.setTransform(1,0,0,1,0,0);d.fillStyle=`rgba(${warm},${wa*cl(level,0,1)})`;d.fillRect(0,0,w,h);if(keep){/* whoever carries the light has his own colours */d.globalCompositeOperation='destination-out';d.setTransform(...T_);for(let i=0;i<2;i++)d.drawImage(sprite('0,0,0'),keep[0]-keep[2],keep[1]-keep[2],keep[2]*2,keep[2]*2)}
  x.save();x.setTransform(D,0,0,D,0,0);x.imageSmoothingEnabled=true;x.drawImage(D_.c,0,0,W,H);if(hot.length){x.globalCompositeOperation='lighter';x.setTransform(D*T_[0]/K,0,0,D*T_[3]/K,D*T_[4]/K,D*T_[5]/K);for(const[X,Y,r,c,a]of hot){x.globalAlpha=Math.min(1,a*.62*level);x.drawImage(sprite(c),X-r,Y-r,r*2,r*2)}}x.restore()}
return{seg,look,cast,begin,shine,glow,warm,shadow,line,end,get mask(){return M},get size(){return[w,h]}}})();
