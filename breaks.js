/* What a trap does when it is broken. No two kinds break alike: each one comes apart the way it is built.

     spikes   snap in the middle; the tips fly off and stay stuck in the next wall      saw      comes off its axle, rolls along the walls in a shower of sparks, splits
     press    cracks first, then falls to blocks                                         beam     is cut where it was hit: both ends draw back, sputtering; the lamps short out
     spin     loses its arms, they are flung off still glowing; the hub bursts           mine     swells, bursts, and sets off its neighbours
     hole     swallows itself, then throws everything back out                          door     falls to thick planks that drop to the floor
     pend     the chain snaps, the ball drops and bounces                               aimer    the eye hangs from its wire and shoots wild until it goes dark
     arc      the lamps burst one after the other                                        echo     goes up in smoke, two eyes are left over
     glass    flies apart from the point where it was struck                            mimic    breaks in half, loses its teeth and pays back what it ate

   Break.go(e,X,Y,b,t)   e the trap, X,Y where it was struck, b what struck it (vx,vy), t the time of the maze
   Everything here is a picture only. Nothing that lies about can hurt or be touched. At most MAX pieces at a time, and nothing is worked out for what is off the screen */
const Break=(()=>{
const TAU=Math.PI*2,MAX=170,G=900,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),R=(a,b)=>a+Math.random()*(b-a),hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)},out=u=>1-(1-u)**3;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let L=null,env=null,P=[],F=[],Q=[],heard={};
const begin=(m,e)=>{L=m;env=e||env;P=[];F=[];Q=[]};

/* ---------- pieces: an outline that flies, turns, hits the walls and comes to rest ----------
   pts round its own middle · c colour · g gravity · e how much it bounces · stick: a point that stays in the wall · glow: a light that goes out */
function piece(o){if(P.length<MAX)P.push({a:0,w:0,vx:0,vy:0,t:0,life:R(.9,1.5),g:G,e:.42,r:8,n:0,...o});return P[P.length-1]}
function move(p,dt){p.t+=dt;if(p.stuck){p.stuck-=dt;if(p.stuck<=0){p.stuck=0;p.stick=0;p.vx=p.nx*40;p.vy=p.ny*40;p.w=R(-3,3)}return}
  p.vy+=p.g*dt;p.vx*=1-.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;
  if(p.ghost||!Sight.hit(p.x,p.y,90))return;const h=solid(L,p.x,p.y,p.r,true);if(!h)return;const nx=h.nx,ny=h.ny,vn=p.vx*nx+p.vy*ny;p.x=h.x;p.y=h.y;if(vn>=0)return;const sp=Math.hypot(p.vx,p.vy);
  if(p.stick&&sp>210){/* the point goes in, the rest trembles */const a=Math.atan2(-ny,-nx);p.a=a+R(-.35,.35);p.x-=nx*(p.r*.2);p.y-=ny*(p.r*.2);p.stuck=R(.9,1.7);p.hit=p.t;p.nx=nx;p.ny=ny;p.vx=p.vy=p.w=0;p.life=p.t+p.stuck+.7;env.dust.chips(h.x-nx*p.r,h.y-ny*p.r,3,Math.atan2(ny,nx),1,50,190,1);env.snd('stick',.5);return}
  p.vx-=(1+p.e)*vn*nx;p.vy-=(1+p.e)*vn*ny;const tx=-ny,ty=nx,vt=p.vx*tx+p.vy*ty;p.vx-=tx*vt*.22;p.vy-=ty*vt*.22;
  if(p.roll){/* a wheel grips: what it turns with becomes the way it goes */const s=(p.w*p.r*-1-vt)*.35;p.vx+=tx*s;p.vy+=ty*s;p.w=-(p.vx*tx+p.vy*ty)/p.r}else p.w=p.w*.6+R(-4,4)*Math.min(1,sp/300);
  if(p.on)p.on(p,-vn,h)}
const trace=(x,p)=>{const c=Math.cos(p.a),s=Math.sin(p.a),k=p.k===undefined?1:p.k;p.pts.forEach(([u,v],i)=>{const X=p.x+(u*c-v*s)*k,Y=p.y+(u*s+v*c)*k;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath()};
const hex=(c,a)=>env.css(c,a);

/* ---------- small things many of them need ---------- */
const gon=(r,n,a=0)=>Array.from({length:n},(_,i)=>[Math.cos(a+i*TAU/n)*r,Math.sin(a+i*TAU/n)*r]),lump=(r,n=5)=>gon(r,n,R(0,TAU)).map(([a,b])=>[a*R(.65,1.15),b*R(.65,1.15)]);
/* a little lightning between two points */
function bolt(x,a,b,c,d,j,w,col,seed){const n=Math.max(3,Math.hypot(c-a,d-b)/13|0),nx=-(d-b),ny=c-a,l=Math.hypot(nx,ny)||1;x.beginPath();x.moveTo(a,b);for(let i=1;i<n;i++){const u=i/n,q=(hash(seed*7.3+i*3.1)-.5)*2*j*Math.sin(u*Math.PI);x.lineTo(a+(c-a)*u+nx/l*q,b+(d-b)*u+ny/l*q)}x.lineTo(c,d);x.strokeStyle=col;x.lineWidth=w;x.stroke()}
/* a lamp that has lost its ray: it blinks out of time, spits, goes dark */
const lamp=(X,Y,r,nx=0,ny=0,T=.9)=>F.push({t:0,T:T+.5,r:r+30,x:X,y:Y,step(dt){if(this.t<T&&!calm&&Math.random()<dt*16)env.dust.sparks(X,Y,2,nx||ny?Math.atan2(ny,nx):R(0,TAU),nx||ny?1:Math.PI,80,330,3,{r:R(1.3,2.4)})},draw(x){const k=this.t/T,f=Math.floor(this.t*26),on=k<1&&hash(f+X)>.25+k*.5;x.globalAlpha=cl((this.T-this.t)/.5,0,1);x.fillStyle=on?env.c.hz:env.c.hub;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();if(on&&!calm)for(let i=0;i<2;i++){const a=hash(f*3+i+X)*TAU;bolt(x,X,Y,X+Math.cos(a)*(r+20),Y+Math.sin(a)*(r+20),7,2,hex(0===i?'ink':'hz',.9),f+i)}x.globalAlpha=1}});
const flash=(X,Y,r,c='hz',T=.16)=>F.push({t:0,T,r,x:X,y:Y,draw(x){const u=this.t/T;x.globalAlpha=(1-u)*.8;x.fillStyle=env.c[c];x.beginPath();x.arc(X,Y,r*out(u),0,TAU);x.fill();x.globalAlpha=1}});
const ringOut=(X,Y,r0,r1,c,w=7,T=.42)=>F.push({t:0,T,r:r1+10,x:X,y:Y,draw(x){const u=out(this.t/T);x.globalAlpha=1-u;x.strokeStyle=env.c[c];x.lineWidth=w*(1-u)+1;x.beginPath();x.arc(X,Y,r0+(r1-r0)*u,0,TAU);x.stroke();x.globalAlpha=1}});
const later=(s,f)=>Q.push({t:s,f});

/* ---------- how each of them breaks. A: the way the ball was going ---------- */
const MAKE={
sp(e,X,Y,A,v){const n=Math.max(2,Math.round(e.len/27)),w=e.len/n,o=Math.max(.35,env.pop(e)),S=Math.atan2(e.sy,e.sx),J=Array.from({length:n},()=>[R(.3,.52),R(.3,.52)]);
  for(let i=0;i<n;i++){const a=-e.len/2+(i+.5)*w,h=e.h*o*(i%2?1:.86),bx=e.x+e.dx*a,by=e.y+e.dy*a,near=Math.hypot(bx-X,by-Y),[p,q]=J[i],top=h*(1-(p+q)/2),c=h*(p+q)/2+top*.36;
    later(Math.min(.12,near/1500),()=>{const y0=h*p-c,y1=h*q-c,W=w/2;piece({x:bx+e.sx*c,y:by+e.sy*c,pts:[[h-c,0],[y1,W*(1-q)],[y0,-W*(1-p)]],a:S,c:'hz',r:Math.min(10,top*.4),vx:Math.cos(A+R(-.7,.7))*R(.5,1.1)*v+e.sx*R(90,220),vy:Math.sin(A+R(-.7,.7))*R(.5,1.1)*v+e.sy*R(90,220),w:R(-13,13),stick:1,g:520,life:R(1.3,1.9)})})}
  /* the stumps stay for a moment, then the wall takes them back */
  F.push({t:0,T:1.15,x:e.x,y:e.y,r:e.len,draw(x){const k=1-cl((this.t-.5)/.6,0,1)**2;x.fillStyle=env.c.hz;x.beginPath();for(let i=0;i<n;i++){const a=-e.len/2+i*w,h=e.h*o*(i%2?1:.86)*k,[p,q]=J[i];x.moveTo(e.x+e.dx*a,e.y+e.dy*a);x.lineTo(e.x+e.dx*(a+w/2*p)+e.sx*h*p,e.y+e.dy*(a+w/2*p)+e.sy*h*p);x.lineTo(e.x+e.dx*(a+w/2)+e.sx*h*(p+q)*.36,e.y+e.dy*(a+w/2)+e.sy*h*(p+q)*.36);x.lineTo(e.x+e.dx*(a+w-w/2*q)+e.sx*h*q,e.y+e.dy*(a+w-w/2*q)+e.sy*h*q);x.lineTo(e.x+e.dx*(a+w),e.y+e.dy*(a+w))}x.fill()}});
  env.dust.chips(X,Y,6,A,.9,80,320,3)},

saw(e,X,Y,A,v){const r=e.r,teeth=(g,p,half)=>{const n=12,K=p.pts;g.fillStyle=env.c.hz;g.beginPath();trace(g,p);g.fill();g.fillStyle=env.c.floor;g.beginPath();if(half){g.arc(p.x,p.y,r*.42,p.a+(half>0?0:Math.PI),p.a+(half>0?Math.PI:TAU))}else g.arc(p.x,p.y,r*.42,0,TAU);g.fill();if(!half){g.fillStyle=env.c.hz;g.beginPath();g.arc(p.x,p.y,r*.17,0,TAU);g.fill()}};
  const W=[];for(let i=0;i<12;i++){const q=i*TAU/12;W.push([Math.cos(q)*(r+3),Math.sin(q)*(r+3)],[Math.cos(q+.34)*r*.8,Math.sin(q+.34)*r*.8])}
  const s=Math.sign(Math.cos(A))||1,p=piece({x:X,y:Y,pts:W,r:r*.98,c:'hz',roll:1,e:.48,g:1000,life:1.9,vx:Math.cos(A)*v*.75+s*90,vy:Math.sin(A)*v*.6-130,w:s*22,paint:teeth,hits:0,on(p,hit,h){const k=Math.min(1,hit/500);env.dust.sparks(h.x-h.nx*p.r,h.y-h.ny*p.r,4+8*k|0,Math.atan2(h.ny*.5-Math.sign(p.w)*h.nx,h.nx*.5+Math.sign(p.w)*h.ny),.5,160,560,3);if(hit>120){env.snd('clang',.25+.5*k,1+.25*p.hits);p.hits++}}});
  p.tick=dt=>{/* while it runs along a wall it throws sparks */if(Math.abs(p.w)>5&&!calm&&Math.random()<dt*34){const h=solid(L,p.x,p.y,p.r+5,true);if(h)env.dust.sparks(p.x-h.nx*p.r,p.y-h.ny*p.r,1,Math.atan2(h.ny*.4-Math.sign(p.w)*h.nx,h.nx*.4+Math.sign(p.w)*h.ny),.35,170,420,3,{r:R(1.2,2.2)})}
    if(p.t>1.15&&!p.split){p.split=1;p.t=p.life;env.snd('snap',.6,.8);env.dust.sparks(p.x,p.y,10,0,Math.PI,120,420,3);for(const h of[1,-1]){const pts=W.filter(([a,b])=>b*h>=-1);if(h<0)pts.push(pts.shift());const q=piece({x:p.x,y:p.y,a:p.a,pts:[...pts].sort((a,b)=>Math.atan2(a[1]*h,a[0])-Math.atan2(b[1]*h,b[0])),r:r*.5,c:'hz',vx:p.vx*.5-Math.sin(p.a)*h*130,vy:p.vy*.5+Math.cos(p.a)*h*130-90,w:R(-7,7),life:R(.8,1.1),paint:(g,z)=>teeth(g,z,h)});q.x+=-Math.sin(p.a)*h*6;q.y+=Math.cos(p.a)*h*6}}};
  env.dust.sparks(X,Y,14,A,.9,220,720,3)},

press(e,X,Y,A,v){const o=env.press(e)*e.full,sx=-e.nx*e.side,sy=-e.ny*e.side,w=e.w,len=o+20,B=Math.atan2(sy,sx),c=Math.cos(B),s=Math.sin(B),at=(a,b)=>[e.x+a*c-b*s,e.y+a*s+b*c];
  /* where it will come apart is settled first: the cracks are the joints of the blocks */
  const nu=Math.max(1,Math.min(5,Math.round((len-20)/44))),nv=w>70?3:2,V=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)V.push([-20+(len-20)*i/nu+(i&&i<nu?R(-10,10):0),(-w/2+9)+(w-18)*j/nv+(j&&j<nv?R(-9,9):0)]);const at2=(i,j)=>V[i*(nv+1)+j],T0=.17;
  const C=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)C.push([at2(i,j),at2(i+1,j),at2(i+1,j+1),at2(i,j+1)]);
  F.push({t:0,T:T0,x:e.x,y:e.y,r:len+w,draw(x){const u=this.t/T0,j=calm?0:Math.sin(this.t*210)*2.4*u;x.save();x.translate(e.x+e.dx*j,e.y+e.dy*j);x.rotate(B);x.fillStyle=env.c.hub;x.fillRect(-20,-w/2+9,o+8,w-18);x.fillStyle=env.c.hz;x.beginPath();x.roundRect(o-20,-w/2,20,w,7);x.fill();/* the cracks run from the blow */x.strokeStyle=env.c.bg;x.lineWidth=3.5;x.lineJoin='round';const reach=u*(len+w)*1.1,lx=(X-e.x)*c+(Y-e.y)*s,ly=-(X-e.x)*s+(Y-e.y)*c;x.beginPath();for(const q of C)for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];if(Math.hypot((a[0]+b[0])/2-lx,(a[1]+b[1])/2-ly)<reach){x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1])}}x.stroke();x.restore()}});
  later(T0,()=>{env.snd('rubble',1);env.shake(.5);for(const q of C){const mx=q.reduce((a,p)=>a+p[0],0)/4,my=q.reduce((a,p)=>a+p[1],0)/4,[x,y]=at(mx,my);piece({x,y,a:B,pts:q.map(p=>[p[0]-mx,p[1]-my]),r:11,c:'hub',vx:Math.cos(A)*v*.28+R(-90,90),vy:Math.sin(A)*v*.28+R(-130,30),w:R(-5,5),e:.26,g:1150,life:R(1.1,1.7),on(p,h,q){if(h>170)env.dust.puffs(q.x,q.y+6,1,-Math.PI/2,1.2,30,110,1)}})}
    for(const q of[-1,1]){const[x,y]=at(o-10,q*w/4);piece({x,y,a:B,pts:[[-10,-w/4],[10,-w/4],[10,w/4],[-10,w/4]],r:11,c:'hz',vx:Math.cos(A)*v*.35+e.dx*q*R(60,170),vy:Math.sin(A)*v*.35+e.dy*q*R(60,170)-60,w:q*R(2,7),e:.3,g:1100,life:R(1.2,1.7)})}
    for(let i=0;i<9;i++){const[x,y]=at(R(0,o),R(-w/2,w/2));env.dust.puffs(x,y,1,R(0,TAU),1,30,150,1)}})},

beam(e,X,Y,A,v,t){const c=cl((X-e.x)*e.nx+(Y-e.y)*e.ny,-e.half+14,e.half-14),T0=.5;
  F.push({t:0,T:T0,x:e.x,y:e.y,r:e.half+30,draw(x){const u=this.t/T0,gap=u<.16?u/.16*26:26+out((u-.16)/.84)*e.half*2,f=Math.floor(this.t*30);for(const s of[-1,1]){const end=s*e.half,tip=c+s*gap;if((end-tip)*s<=4)continue;const lit=calm||hash(f*2.7+s)>.2+u*.35,ax=e.x+e.nx*end,ay=e.y+e.ny*end,body=tip+s*Math.min(54,(end-tip)*s*.6),bx=e.x+e.nx*body,by=e.y+e.ny*body,cx=e.x+e.nx*tip,cy=e.y+e.ny*tip;
      if(lit){x.lineCap='butt';x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.strokeStyle=hex('hz',.28);x.lineWidth=20*(1-u*.6);x.stroke();x.strokeStyle=env.c.hz;x.lineWidth=8*(1-u*.5);x.stroke();x.strokeStyle=hex('ink',.9);x.lineWidth=2.5;x.stroke();x.lineCap='round'}
      /* the loose end sputters */bolt(x,bx,by,cx+(hash(f+s)-.5)*26*e.dx,cy+(hash(f+s)-.5)*26*e.dy,11,4.5,env.c.hz,f+s*9);bolt(x,bx,by,cx,cy,7,1.8,hex('ink',.9),f+s*5+3)}}});
  flash(e.x+e.nx*c,e.y+e.ny*c,46,'ink');const px=e.x+e.nx*c,py=e.y+e.ny*c;
  /* drops of light fall out of the cut */for(let i=0;i<13;i++){const s=i%2?1:-1,a=Math.atan2(e.ny*s,e.nx*s)+R(-1,1);piece({x:px+e.nx*s*R(4,34),y:py+e.ny*s*R(4,34),pts:gon(R(2.6,5),6),r:4,c:i%3?'hz':'ink',glow:1,vx:Math.cos(a)*R(60,330)+Math.cos(A)*v*.25,vy:Math.sin(a)*R(60,330)+Math.sin(A)*v*.25-40,g:620,e:.5,life:R(.5,1)})}
  env.dust.sparks(px,py,16,A,1.2,180,620,3);for(const s of[-1,1])later(.34+(s+1)*.06,()=>lamp(e.x+e.nx*e.half*s,e.y+e.ny*e.half*s,13,-e.nx*s,-e.ny*s,R(.7,1.05)))},

spin(e,X,Y,A,v,t){const om=TAU/e.per;for(let i=0;i<e.arms;i++){const q=t/e.per*TAU+i*TAU/e.arms,c=Math.cos(q),s=Math.sin(q);for(const[a,b]of[[20,e.len*.52],[e.len*.52,e.len]]){const m=(a+b)/2,l=(b-a)/2,sw=Math.sign(om)*cl(Math.abs(om)*m*3.2,160,520);piece({x:e.x+c*m,y:e.y+s*m,a:q,pts:[[-l,-4.5],[l,-4.5],[l,4.5],[-l,4.5]],r:7,c:'hz',glow:2,l,vx:-s*sw+c*R(40,120)+Math.cos(A)*v*.2,vy:c*sw+s*R(40,120)+Math.sin(A)*v*.2,w:om*3+R(-3,3),g:420,e:.5,life:R(.95,1.35),on(p,h,z){env.dust.sparks(z.x,z.y,6,Math.atan2(z.ny,z.nx),.9,140,480,3);if(h>150)env.snd('zap',.3,R(1.5,2.2))}})}}
  /* the hub goes like a cake */for(let i=0;i<8;i++){const a=t+i*TAU/8,b=a+TAU/8,m=(a+b)/2;piece({x:e.x+Math.cos(m)*14,y:e.y+Math.sin(m)*14,pts:[[-Math.cos(m)*14,-Math.sin(m)*14],[Math.cos(a)*27-Math.cos(m)*14,Math.sin(a)*27-Math.sin(m)*14],[Math.cos(b)*27-Math.cos(m)*14,Math.sin(b)*27-Math.sin(m)*14]],r:8,c:'hz',vx:Math.cos(m)*R(120,330),vy:Math.sin(m)*R(120,330)-60,w:R(-9,9),life:R(.8,1.3)})}
  piece({x:e.x,y:e.y,pts:gon(9,10),r:9,c:'ink',vx:Math.cos(A)*v*.4,vy:Math.sin(A)*v*.4-200,w:4,e:.6,life:1.6});flash(e.x,e.y,64,'ink')},

mine(e,X,Y,A,v){const T0=.15,r=e.r;F.push({t:0,T:T0,x:X,y:Y,r:r*3,draw(x){const u=this.t/T0,k=1+.75*u*u,w=Math.floor(this.t*30)%2;x.fillStyle=env.c.hz;x.strokeStyle=env.c.hz;x.lineWidth=7;x.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8;x.moveTo(X+Math.cos(a)*r*.6*k,Y+Math.sin(a)*r*.6*k);x.lineTo(X+Math.cos(a)*(r+4)*k,Y+Math.sin(a)*(r+4)*k)}x.stroke();x.beginPath();x.arc(X,Y,r*.78*k,0,TAU);x.fill();x.fillStyle=w?env.c.ink:env.c.bg;x.beginPath();x.arc(X,Y,r*(.27+.4*u)*k,0,TAU);x.fill()}});
  later(T0,()=>{env.snd('blast',.75,R(1.2,1.6));env.shake(.55);flash(X,Y,92,'hz',.2);flash(X,Y,46,'ink',.14);ringOut(X,Y,20,170,'hz',13);for(let i=0;i<8;i++){const a=i*TAU/8+R(-.1,.1);piece({x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r,a,pts:[[11,0],[-7,-5],[-7,5]],r:5,c:'hz',stick:1,vx:Math.cos(a)*R(330,560),vy:Math.sin(a)*R(330,560),g:260,life:R(.8,1.3)})}for(let i=0;i<7;i++){const a=R(0,TAU);piece({x:X,y:Y,pts:lump(R(5,10)),r:6,c:i%3?'hz':'hub',vx:Math.cos(a)*R(90,360),vy:Math.sin(a)*R(90,360)-80,w:R(-9,9),life:R(.7,1.2)})}for(let i=0;i<6;i++)env.dust.puffs(X,Y,1,i/6*TAU,.5,60,220,1)});
  /* it takes its neighbours along, the nearer the sooner */for(const o of L.ents)if(o!==e&&o.k==='mine'&&!o.off){const[a,b]=env.mine(o),d=Math.hypot(a-X,b-Y);if(d<250)later(T0+.05+d/1500,()=>{if(!o.off)env.chain(o)})}},

hole(e,X,Y,A,v){X=e.x;Y=e.y;const T0=.42,N=calm?0:22,B=Array.from({length:N},(_,i)=>[i*2.4+R(-.2,.2),R(.45,1),R(3,7)]),R0=Math.min(e.R,170);
  F.push({t:0,T:T0,x:X,y:Y,r:e.R+20,draw(x){const u=this.t/T0,k=1-u*u*u;x.fillStyle=env.c.hz;x.beginPath();for(const[a,d,r]of B){const q=a+u*u*7,l=R0*d*k;x.moveTo(X+Math.cos(q)*l+r,Y+Math.sin(q)*l);x.arc(X+Math.cos(q)*l,Y+Math.sin(q)*l,r*(1-u*.5),0,TAU)}x.fill();x.strokeStyle=env.c.hz;for(let i=0;i<3;i++){const l=R0*(1-((u*1.6+i/3)%1));x.globalAlpha=.5*(1-l/R0);x.lineWidth=3;x.beginPath();x.arc(X,Y,l*k+4,0,TAU);x.stroke()}x.globalAlpha=1;x.beginPath();x.arc(X,Y,(e.r+4)*(1+.5*Math.sin(u*Math.PI))*(1-u**5),0,TAU);x.fill();x.fillStyle=env.c.bg;x.beginPath();x.arc(X,Y,Math.max(0,(e.r-3)*(1+.5*Math.sin(u*Math.PI))*(1-u**5)),0,TAU);x.fill()}});
  later(T0+.05,()=>{env.snd('boom',.9);env.shake(.8);flash(X,Y,150,'ink',.2);ringOut(X,Y,6,e.R*.95,'hz',18,.6);ringOut(X,Y,6,e.R*.6,'ac',9,.45);for(let i=0;i<20;i++){const a=i/20*TAU+R(-.1,.1),q=R(260,640);piece({x:X,y:Y,pts:lump(R(4,9),4),r:5,c:i%4?'hz':'ac',vx:Math.cos(a)*q,vy:Math.sin(a)*q,w:R(-12,12),g:120,e:.6,life:R(.7,1.3)})}env.dust.glints(X,Y,8,30,120,2)})},

door(e,X,Y,A,v){const wide=e.dx>0,n=Math.max(3,Math.round(e.len/30)),w=e.len/n,th=13,hx=X,hy=Y;for(let i=0;i<n;i++){const a=-e.len/2+(i+.5)*w,px=e.x+(wide?a:0),py=e.y+(wide?0:a),d=Math.hypot(px-hx,py-hy),q=piece({x:px,y:py,a:0,pts:wide?[[-w/2+1,-th],[w/2-1,-th+R(-3,3)],[w/2-1,th],[-w/2+1,th+R(-3,3)]]:[[-th,-w/2+1],[th+R(-3,3),-w/2+1],[th,w/2-1],[-th+R(-3,3),w/2-1]],r:12,c:'ac',deep:1,z:0,vz:R(60,190)*(1-Math.min(.7,d/260)),g:0,e:.3,vx:Math.cos(A)*v*.42*(1-Math.min(.75,d/240))+R(-40,40),vy:Math.sin(A)*v*.42*(1-Math.min(.75,d/240))+R(-40,40),w:R(-5,5),life:R(1.3,1.8)});q.tick=dt=>{q.vz-=620*dt;q.z+=q.vz*dt;if(q.z<Deep.F+16){q.z=Deep.F+16;if(q.vz<-90){env.snd('plank',.3,R(.8,1.3));env.dust.puffs(q.x,q.y,1,R(0,TAU),1,20,90,1)}q.vz*=-.28;const k=Math.exp(-dt*9);q.vx*=k;q.vy*=k;q.w*=k}}}
  env.dust.chips(X,Y,9,A,1,90,340,2)},

pend(e,X,Y,A,v,t){const[bx,by]=env.pend(e,t),n=Math.max(3,Math.round(e.l/17)),W=[];for(let i=0;i<20;i++){const a=i*TAU/20;W.push([Math.cos(a)*e.r*(i%2?.74:1.12),Math.sin(a)*e.r*(i%2?.74:1.12)])}
  for(let i=1;i<n;i++){const u=i/n;later(u*.05,()=>piece({x:e.x+(bx-e.x)*u,y:e.y+(by-e.y)*u,a:Math.atan2(by-e.y,bx-e.x)+(i%2)*1.57,pts:[[-8,-3.2],[8,-3.2],[8,3.2],[-8,3.2]],r:4,c:'hub',vx:Math.cos(A)*v*.3*u+R(-60,60),vy:Math.sin(A)*v*.3*u-R(0,90),w:R(-12,12),e:.35,life:R(.8,1.3)}))}
  piece({x:bx,y:by,pts:W,r:e.r,c:'hz',roll:1,g:1400,e:.4,vx:Math.cos(A)*v*.5,vy:Math.sin(A)*v*.35-60,w:3,life:1.7,hits:0,paint(g,p){g.fillStyle=env.c.hz;g.beginPath();trace(g,p);g.fill();g.fillStyle=env.c.bg;g.beginPath();g.arc(p.x+Math.cos(p.a)*e.r*.3,p.y+Math.sin(p.a)*e.r*.3,e.r*.2,0,TAU);g.fill()},on(p,h,q){if(h<130)return;env.snd('thud',Math.min(1,h/600),1.1-.1*p.hits);env.shake(Math.min(.45,h/1500));for(const s of[-1,1])env.dust.puffs(q.x-q.nx*e.r,q.y-q.ny*e.r,2,Math.atan2(q.nx*s+q.ny*.2,-q.ny*s+q.nx*.2),.3,70,230,1);if(++p.hits===3){p.t=p.life;for(let i=0;i<9;i++){const a=i/9*TAU;piece({x:p.x+Math.cos(a)*10,y:p.y+Math.sin(a)*10,pts:lump(R(7,13)),r:8,c:'hz',vx:Math.cos(a)*R(70,240),vy:Math.sin(a)*R(70,240)-120,w:R(-8,8),life:R(.7,1)})}}}});env.dust.sparks(X,Y,9,A,1,160,460,1)},

aimer(e,X,Y,A){const a0=Math.atan2(e.fy||e.sy,e.fx||e.sx),ox=e.x+e.sx*14,oy=e.y+e.sy*14;let a=a0,w=R(-3,3),bob=0,vb=90;const T1=1.25;F.push({t:0,T:T1+.45,x:e.x,y:e.y,r:620,step(dt){bob+=vb*dt;vb+=(-60*(bob-16)-5*vb)*dt;w+=(Math.sin(this.t*17)*36-w*1.5)*dt;a+=w*dt;if(this.t<T1&&Math.random()<dt*18)env.dust.sparks(ox,oy,2,Math.atan2(e.sy,e.sx),1.1,80,330,3,{r:R(1.2,2.2)})},
    draw(x){const k=this.t/T1,f=Math.floor(this.t*22),X=ox+e.sx*bob*.4,Y=oy+bob,on=k<1&&(calm||hash(f*1.7)>.34+k*.4),al=cl((this.T-this.t)/.45,0,1);x.globalAlpha=al;/* the wire */x.strokeStyle=env.c.hub;x.lineWidth=5;x.beginPath();x.moveTo(e.x,e.y);x.quadraticCurveTo(ox+e.sx*12,oy+bob*.2-6,X,Y);x.stroke();if(on){const d=reach(L,X,Y,Math.cos(a),Math.sin(a),560);x.globalAlpha=al*(1-k)*.9;x.strokeStyle=hex('hz',.35);x.lineWidth=12*(1-k)+2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*d,Y+Math.sin(a)*d);x.stroke();x.strokeStyle=env.c.hz;x.lineWidth=3;x.stroke();x.globalAlpha=al}x.fillStyle=env.c.hub;x.beginPath();x.arc(X,Y,19,0,TAU);x.fill();x.fillStyle=on?env.c.hz:env.c.bg;x.beginPath();x.arc(X+Math.cos(a)*6,Y+Math.sin(a)*6,9,0,TAU);x.fill();/* a cracked lens */x.strokeStyle=env.c.ink;x.lineWidth=2;x.beginPath();for(let i=0;i<3;i++){const q=a+i*2.1+.4;x.moveTo(X+Math.cos(a)*6,Y+Math.sin(a)*6);x.lineTo(X+Math.cos(a)*6+Math.cos(q)*11,Y+Math.sin(a)*6+Math.sin(q)*11)}x.stroke();x.globalAlpha=1}});
  for(let i=0;i<9;i++){const q=A+R(-1.2,1.2),s=R(120,420);piece({x:ox,y:oy,pts:gon(R(4,9),3,R(0,TAU)),r:4,c:'ink',see:.7,vx:Math.cos(q)*s,vy:Math.sin(q)*s-60,w:R(-14,14),life:R(.6,1.1)})}},

arc(e,X,Y,A){const N=e.P;N.forEach((p,i)=>later(.07*Math.abs(i-env.near(N,X,Y))+.02,()=>{const px=p[0],py=p[1];env.snd('zap',.35,1.2+i*.22);flash(px,py,44,'ink',.13);for(let j=0;j<8;j++){const q=j/8*TAU+R(-.2,.2),s=R(110,330);piece({x:px,y:py,pts:gon(R(4,8),3,R(0,TAU)),r:4,c:j%2?'ac':'ink',see:.8,vx:Math.cos(q)*s,vy:Math.sin(q)*s-50,w:R(-14,14),life:R(.5,1)})}lamp(px,py,11,p[2],p[3],R(.4,.7));for(let j=0;j<2;j++)env.dust.puffs(px,py,1,-Math.PI/2,.6,20,80,1);if(i)F.push({t:0,T:.22,x:px,y:py,r:300,draw(x){const f=Math.floor(this.t*34);x.globalAlpha=1-this.t/.22;bolt(x,N[i-1][0],N[i-1][1],px,py,26,5,env.c.hz,f);bolt(x,N[i-1][0],N[i-1][1],px,py,26,2,env.c.ink,f);x.globalAlpha=1}})}))},

echo(e,X,Y){for(let i=0;i<14;i++)env.dust.puffs(X+R(-12,12),Y+R(-12,12),1,i/14*TAU,.5,30,170,i%3?0:3,{r:R(9,17)});ringOut(X,Y,10,96,'hz',6,.5);flash(X,Y,40,'bg',.2);for(const s of[-1,1])piece({x:X+s*6,y:Y-2,pts:gon(5,10),r:5,c:'hz',vx:s*R(30,90),vy:-190,w:0,e:.62,g:820,life:1.6})},

glass(e,X,Y,A,v){const wide=e.hw>e.hh,hl=Math.max(e.hw,e.hh),th=Math.min(e.hw,e.hh),c=cl(wide?X-e.x:Y-e.y,-hl,hl);let a=-hl;const K=[a];while(a<hl){/* small near the blow, large far from it */a+=8+Math.abs(a-c)*.16+R(0,7);K.push(Math.min(hl,a))}for(let i=1;i<K.length;i++){const u=K[i-1],w=K[i],m=(u+w)/2,l=(w-u)/2,d=Math.abs(m-c),j=R(-l*.6,l*.6);for(const tri of[[[-l,-th],[l,-th],[j,th]],[[j,th],[l,-th],[l,th]]]){const pts=tri.map(p=>wide?p:[p[1],p[0]]),s=R(.5,1)*v*.55*Math.exp(-d/130)+R(30,110),q=A+R(-.8,.8);later(d/2600,()=>piece({x:e.x+(wide?m:0),y:e.y+(wide?0:m),pts,r:5,c:'ink',see:R(.3,.75),shine:1,vx:Math.cos(q)*s,vy:Math.sin(q)*s,w:R(-9,9),g:620,e:.34,life:R(.7,1.3)}))}}env.dust.glints(X,Y,5,20,70,1)},

mimic(e,X,Y,A,v){for(const s of[-1,1]){const H=[];for(let i=0;i<=8;i++){const q=i/8*Math.PI;H.push([Math.cos(q)*13,Math.sin(q)*13*s])}for(const u of[-8,-3,2,7])H.push([u,-3*s],[u+2.5,2*s]);piece({x:X,y:Y+s*5,pts:H,r:9,c:'ac',vx:Math.cos(A)*v*.3+R(-60,60),vy:s*150-60,w:s*R(4,9),life:R(1,1.4)})}for(let i=0;i<9;i++)piece({x:X+R(-10,10),y:Y,pts:[[5,0],[-3,-3],[-3,3]],r:3,c:'ink',vx:R(-200,200),vy:R(-320,-60),w:R(-12,12),life:R(.6,1)});env.dust.coin(X,Y,Math.cos(A)*v,Math.sin(A)*v,4);env.pay(5,X,Y)}};

function go(e,X,Y,b,t){if(!L||!env)return;const v=cl(Math.hypot(b.vx,b.vy),260,900),A=Math.hypot(b.vx,b.vy)>20?Math.atan2(b.vy,b.vx):R(0,TAU),f=MAKE[e.k];if(!f)return;env.snd(e.k,1);if(calm){flash(X,Y,40);return}f(e,X,Y,A,v,t)}

function step(dt){if(!L||dt<=0)return;for(const q of Q)q.t-=dt;if(Q.length){const D=Q.filter(q=>q.t<=0);if(D.length){Q=Q.filter(q=>q.t>0);for(const q of D)q.f()}}
  for(let n=Math.ceil(dt/.017),h=dt/n;n--;)for(const p of P)if(p.t<p.life){move(p,h);p.tick&&p.tick(h)}for(const f of F){f.t+=dt;f.step&&f.step(dt)}P=P.filter(p=>p.t<p.life);F=F.filter(f=>f.t<f.T)}

function draw(x,C){if(!P.length&&!F.length)return;env.c=C;x.save();x.lineJoin=x.lineCap='round';for(const f of F)if(Sight.hit(f.x,f.y,f.r))f.draw(x);
  /* what lies on the floor first, then what flies, one fill for each colour */
  for(const p of P)if(p.deep&&Sight.hit(p.x,p.y,40)){const c=Math.cos(p.a),s=Math.sin(p.a),k=cl((p.life-p.t)/.3,0,1);x.globalAlpha=k;Deep.slab(x,p.pts.map(([u,v])=>[p.x+u*c-v*s,p.y+u*s+v*c]),p.z,p.z-16,C[p.c],C[p.c])}x.globalAlpha=1;
  const plain={};for(const p of P){if(p.deep||!Sight.hit(p.x,p.y,(p.l||p.r)*2+14))continue;const left=p.life-p.t;p.k=cl(left/.28,.02,1);if(p.stuck){/* it trembles in the wall */const u=p.t-p.hit;p.q=p.a;p.a+=Math.sin(u*70)*.16*Math.exp(-u*9);x.fillStyle=C[p.c];x.beginPath();trace(x,p);x.fill();p.a=p.q;continue}
    if(p.paint){p.k=1;x.globalAlpha=cl(left/.2,0,1);p.paint(x,p);x.globalAlpha=1}
    else if(p.glow===2){const u=p.t/p.life,on=hash(Math.floor(p.t*28)+p.l)>u*.95;x.beginPath();trace(x,p);if(on){x.strokeStyle=env.css('hz',.24*(1-u));x.lineWidth=14;x.stroke()}x.fillStyle=on?C.hz:C.hub;x.fill();if(on){x.fillStyle=env.css('ink',.9);x.beginPath();const c=Math.cos(p.a),s=Math.sin(p.a),l=p.l-4;x.moveTo(p.x-c*l,p.y-s*l);x.lineTo(p.x+c*l,p.y+s*l);x.strokeStyle=env.css('ink',.9);x.lineWidth=2.5;x.stroke()}}
    else if(p.see){x.globalAlpha=p.see*p.k*(p.shine?.55+.45*Math.abs(Math.sin(p.a*2)):1);x.fillStyle=C[p.c];x.beginPath();trace(x,p);x.fill();x.globalAlpha=1}
    else(plain[p.c]??=[]).push(p)}
  for(const c in plain){x.fillStyle=C[c];x.beginPath();for(const p of plain[c])trace(x,p);x.fill()}x.restore()}
return{begin,go,step,draw,bolt,KINDS:Object.keys(MAKE),setup(e){env=e},later,piece,flash,ringOut,get busy(){return P.length+F.length},clear(){P=[];F=[];Q=[]}}})();
