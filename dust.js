/* Everything small that flies: made of a few materials that behave like the thing they come from, not of dots thrown in a circle.
     spark   metal and electricity: a thin streak as long as it is fast, slows down, cools from white to its colour, may bounce off a wall
     chip    a splinter that tumbles: seen from the side it is thin, from the front it is light
     puff    dust: starts small, spreads, thins out and is carried by the air
     glint   a four pointed star that opens and closes once
     mote    a speck that floats, and is pushed about by the ball
     bubble  under water
   All of them drift in the same slow swirl of air, which is what makes them look as if they were in one room. */
const Dust=(()=>{
const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,MAX=360;
const mix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u],W=[255,255,255];
function room(env={}){
let P=[],now=0,wait={},near=new WeakMap();
const add=(k,x,y,vx,vy,t,r,c,o)=>{if(calm||!(t>0)||!isFinite(x+y+vx+vy))return null;const q={k,x,y,vx,vy,t,T:t,r,c,a:R(0,TAU),w:R(-9,9),f:R(0,TAU),fw:R(5,13),n:3+(Math.random()*3|0),s:Math.random(),d:2.2,air:0,b:0,...o};P.push(q);if(P.length>MAX)P.splice(0,P.length-MAX);return q};
/* a cone of directions: angle, half width; more in the middle than at the sides */
const cone=(a,w)=>a+(Math.random()+Math.random()-1)*w,fast=(a,b)=>a+(b-a)*Math.random()**1.6;
const sparks=(x,y,n,a,w,v0,v1,c,o)=>{for(let i=0;i<n;i++){const q=cone(a,w),v=fast(v0,v1);add('spark',x,y,Math.cos(q)*v,Math.sin(q)*v,R(.2,.55),R(2.2,4.4),c,{d:3.4,b:1,...o})}},
 chips=(x,y,n,a,w,v0,v1,c,o)=>{for(let i=0;i<n;i++){const q=cone(a,w),v=fast(v0,v1);add('chip',x,y,Math.cos(q)*v,Math.sin(q)*v,R(.5,1.15),R(4,9),c,{d:1.9,b:1,air:22,...o})}},
 puffs=(x,y,n,a,w,v0,v1,c,o)=>{for(let i=0;i<n;i++){const q=cone(a,w),v=fast(v0,v1);add('puff',x+R(-4,4),y+R(-4,4),Math.cos(q)*v,Math.sin(q)*v,R(.4,.85),R(6,12),c,{d:4.2,air:40,...o})}},
 glints=(x,y,n,r0,r1,c,o)=>{for(let i=0;i<n;i++){const a=i/n*TAU+R(-.5,.5),d=R(r0,r1);add('glint',x+Math.cos(a)*d*.35,y+Math.sin(a)*d*.35,Math.cos(a)*d*2.6,Math.sin(a)*d*2.6,R(.4,.85),R(8,16),c,{d:4.5,w:R(-1.5,1.5),wait:i*.018,...o})}},
 bubbles=(x,y,n)=>{for(let i=0;i<n;i++)add('bubble',x+R(-9,9),y+R(-9,9),R(-60,60),R(-90,10),R(.6,1.5),R(2.5,7),1,{d:1.6,up:120,air:60})};
const wet=()=>env.wet&&env.wet();
const api={add,sparks,chips,puffs,glints,
/* the ball leaves: the air it pushes away goes backwards, a few bits of its colour stay in its wake */
launch(x,y,dx,dy,p){const a=Math.atan2(-dy,-dx);p=cl(p,.15,1);puffs(x,y,3+p*4|0,a,.75,60,150+240*p,1);sparks(x,y,3+p*8|0,a,.42,160,330+420*p,2,{b:0});if(wet())bubbles(x,y,5+p*8|0)},
/* against a wall. n: out of it; vx,vy: what the ball came with. The harder, the more; the flatter, the more it scrapes */
wall(x,y,nx,ny,hit,vx,vy){const k=cl(hit/900,.08,1),tx=-ny,ty=nx,sl=vx*tx+vy*ty,g=cl(Math.abs(sl)/(Math.hypot(vx,vy)||1),0,1),s=Math.sign(sl)||1,out=Math.atan2(ny+ty*s*g*1.5,nx+tx*s*g*1.5);
  sparks(x,y,2+k*(5+7*g)|0,out,.75-.3*g,140,280+620*k,2);chips(x,y,1+k*5|0,Math.atan2(ny,nx),1.15,50,130+230*k,1,{r:R(2.5,3+3.5*k)});
  /* dust runs along the wall to both sides */for(const e of[1,-1])puffs(x+nx*3,y+ny*3,1+k*2.4|0,Math.atan2(ty*e+ny*.22,tx*e+nx*.22),.25,50,120+260*k*(e===s?1:.6),1);if(wet())bubbles(x,y,2+k*6|0)},
brake(x,y,vx,vy){const a=Math.atan2(vy,vx),v=Math.hypot(vx,vy);puffs(x,y,5,a,.7,50,90+v*.3,1);for(let i=0;i<9;i++){const q=i/9*TAU;add('mote',x+Math.cos(q)*44,y+Math.sin(q)*44,-Math.cos(q)*120,-Math.sin(q)*120,.34,R(2,3.4),2,{d:1})}},
coin(x,y,vx,vy,k=0){glints(x,y,3+Math.min(4,k),20,46,2);for(let i=0;i<3+Math.min(5,k);i++)add('mote',x,y,vx*.25+R(-90,90),vy*.25+R(-90,90),R(.3,.7),R(1.6,3),2,{d:3,air:50})},
gem(x,y){glints(x,y,9,40,96,2);chips(x,y,11,0,Math.PI,70,330,2,{d:2.4,r:R(4,8)});sparks(x,y,12,0,Math.PI,220,640,1,{b:0});for(let i=0;i<14;i++){const a=i/14*TAU;add('mote',x+Math.cos(a)*30,y+Math.sin(a)*30,-Math.sin(a)*150,Math.cos(a)*150,R(.8,1.5),R(2,3.6),2,{d:1.1,air:26})}},
/* a lantern is lit: it rises in a spiral */
light(x,y){for(let i=0;i<20;i++){const a=i/20*TAU*2,r=20+i*1.3;add(i%3?'mote':'glint',x+Math.cos(a)*r,y+Math.sin(a)*r,-Math.sin(a)*130,Math.cos(a)*130-60,R(.6,1.3),i%3?R(2,4):R(6,11),2,{d:1.3,up:70,wait:i*.02,air:30})}},
door(x,y,hw,hh){const wide=hw>hh,l=Math.max(hw,hh);for(let i=0;i<14;i++){const u=R(-l,l),s=i%2?1:-1,X=x+(wide?u:s*hw*.5),Y=y+(wide?s*hh*.5:u);chips(X,Y,1,wide?s*Math.PI/2:s>0?0:Math.PI,.8,60,300,i%3?2:1);if(i%3===0)puffs(X,Y,1,wide?s*Math.PI/2:s>0?0:Math.PI,.6,60,170,1)}glints(x,y,5,30,70,2)},
/* the end of the ball: splinters of itself that keep a third of its speed, bounce off the walls and come to rest */
die(x,y,vx,vy,cs=[2]){const c_=i=>cs[i%cs.length],main=cs[0];for(let i=0;i<24;i++){const a=i/20*TAU+R(-.2,.2),v=fast(90,430);add('chip',x+Math.cos(a)*7,y+Math.sin(a)*7,Math.cos(a)*v+vx*.32,Math.sin(a)*v+vy*.32,R(.7,1.6),R(4,10),c_(i),{d:1.7,b:1,air:16})}for(let i=0;i<20;i++)sparks(x,y,1,0,Math.PI,240,800,c_(i*3+1));for(let i=0;i<7;i++)puffs(x,y,1,0,Math.PI,40,190,i%3?main:c_(i),{r:R(10,16)});for(let i=0;i<4;i++)glints(x,y,1,26,56,c_(i*2+1));
  /* crumbs of it float for a while */for(let i=0;i<12;i++){const a=R(0,TAU),v=R(30,190);add('mote',x,y,Math.cos(a)*v+vx*.14,Math.sin(a)*v+vy*.14,R(.7,1.7),R(1.8,3.8),c_(i*2+1),{d:2.1,air:34})}},
/* put together again: everything comes in from around and stops at the middle */
birth(x,y,cs=[2]){for(let i=0;i<22;i++){const a=R(0,TAU),d=R(56,120),t=R(.3,.5);add('mote',x+Math.cos(a)*d,y+Math.sin(a)*d,-Math.cos(a)*d/t*.55-Math.sin(a)*70,-Math.sin(a)*d/t*.55+Math.cos(a)*70,t,R(2,4.2),cs[i%cs.length],{d:0,to:[x,y]})}},
gate(x,y,X,Y,dx,dy){for(let i=0;i<14;i++){const a=i/14*TAU;add('mote',x+Math.cos(a)*62,y+Math.sin(a)*62,-Math.sin(a)*200,Math.cos(a)*200,.42,R(2,4),2,{d:0,to:[x,y]})}const a=Math.atan2(dy,dx);sparks(X,Y,14,a,.55,240,720,2);puffs(X,Y,5,a,.6,70,260,1);glints(X,Y,4,24,56,2)},
/* the way out: it all turns round the door and goes in */
exit(x,y){for(let i=0;i<34;i++){const a=R(0,TAU),d=R(60,190),t=R(.5,1.1);add(i%4?'mote':'glint',x+Math.cos(a)*d,y+Math.sin(a)*d,-Math.sin(a)*d*3,Math.cos(a)*d*3,t,i%4?R(2,4.6):R(6,12),2,{d:0,to:[x,y],wait:R(0,.25)})}},
/* anything else that bursts */
burst(x,y,n,c=2,pw=1){sparks(x,y,n*.4|0,0,Math.PI,120*pw,520*pw,c);chips(x,y,Math.ceil(n*.35),0,Math.PI,60*pw,330*pw,c);if(n>9){glints(x,y,Math.min(7,n/5|0),30,70*pw,c);puffs(x,y,Math.min(6,n/6|0),0,Math.PI,40,170*pw,1)}},
/* paper, for the shop: it falls and flutters. Colours may be given as they are */
party(x,y,n,cs){for(let i=0;i<n;i++){const a=R(0,TAU),v=fast(80,390);add(i%6?'chip':'glint',x,y,Math.cos(a)*v,Math.sin(a)*v-110,R(.7,1.5),i%6?R(4,8.5):R(6,11),cs[i%cs.length],{d:1.7,up:-330,air:46,n:4})}},
/* a stream that is always there: rate per second, however long the frame was */
every(key,rate,dt,f){const v=(wait[key]||0)+rate*dt;const n=v|0;wait[key]=v-n;for(let i=0;i<Math.min(3,n);i++)f()},
clear(){P=[];wait={};near=new WeakMap()},
/* true once when v rises over the edge */
edge(e,v,at){const o=near.get(e)||0;near.set(e,v);return o<at&&v>=at},
/* b: the ball, which pushes the air in front of it */
step(dt,b){if(!P.length||dt<=0)return;dt=Math.min(dt,.05);now+=dt;const bv=b?Math.hypot(b.vx,b.vy):0;let live=0;
  for(const q of P){if(q.wait>0){q.wait-=dt;P[live++]=q;continue}q.t-=dt;if(q.t<=0)continue;
    if(q.to){const X=q.to[0]-q.x,Y=q.to[1]-q.y,k=1-Math.exp(-dt*(3+9*(1-q.t/q.T)));q.vx+=(X/Math.max(.05,q.t)-q.vx)*k;q.vy+=(Y/Math.max(.05,q.t)-q.vy)*k}
    const e=Math.exp(-q.d*dt);q.vx*=e;q.vy*=e;if(q.up)q.vy-=q.up*dt;
    if(q.air){q.vx+=(Math.sin(q.y*.017+now*1.1)+Math.cos(q.x*.009-now*.7))*q.air*dt*2.2;q.vy+=(Math.cos(q.x*.015-now*.9)+Math.sin(q.y*.011+now*1.3))*q.air*dt*2.2;
      if(bv>60){const X=q.x-b.x,Y=q.y-b.y,d=X*X+Y*Y;if(d<9000){const f=(1-d/9000)*dt*5;q.vx+=(b.vx*.45+X*2.4)*f;q.vy+=(b.vy*.45+Y*2.4)*f}}}
    const X=q.x+q.vx*dt,Y=q.y+q.vy*dt;if(q.b&&env.open&&!env.open(X,Y)){if(env.open(q.x,q.y)){if(env.open(X,q.y))q.vy*=-.5;else if(env.open(q.x,Y))q.vx*=-.5;else{q.vx*=-.5;q.vy*=-.5}q.w*=-.6;if(q.k==='spark')q.t*=.7}else{q.x=X;q.y=Y}}else{q.x=X;q.y=Y}
    const sl=cl(Math.hypot(q.vx,q.vy)/60,.12,1);q.a+=q.w*dt*sl;q.f+=q.fw*dt*sl;P[live++]=q}
  P.length=live},
/* col: background, ink, accent, danger, as [r,g,b]. see(x,y): is it on the screen */
draw(g,col,see){if(!P.length)return;const C=c=>typeof c==='number'?col[c]||col[2]:c,rgb=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a.toFixed(3)})`,dark=col[0][0]+col[0][1]+col[0][2]<380,hot=dark?W:col[1];g.save();g.lineCap='round';g.lineJoin='round';
  for(const q of P){if(q.k!=='puff'||q.wait>0||see&&!see(q.x,q.y))continue;const u=1-q.t/q.T,s=1-(1-u)**3;g.fillStyle=rgb(mix(col[0],C(q.c),.55),.3*(1-u)**1.7);g.beginPath();g.arc(q.x,q.y,q.r*(.55+1.9*s),0,TAU);g.fill()}
  for(const q of P){if(q.k==='puff'||q.wait>0||see&&!see(q.x,q.y))continue;const u=1-q.t/q.T,c=C(q.c);
    if(q.k==='spark'){const v=Math.hypot(q.vx,q.vy)||1,l=cl(v*.04,3,38)*(1-u*.5),X=q.x-q.vx/v*l,Y=q.y-q.vy/v*l,w=q.r*(1-u)**.6,nx=-q.vy/v*w*.5,ny=q.vx/v*w*.5;g.fillStyle=rgb(mix(hot,c,cl(u*2.6,0,1)),cl((1-u)*2.4,0,1));g.beginPath();g.moveTo(X,Y);g.lineTo(q.x+nx,q.y+ny);g.lineTo(q.x+q.vx/v*w*.7,q.y+q.vy/v*w*.7);g.lineTo(q.x-nx,q.y-ny);g.closePath();g.fill()}
    else if(q.k==='chip'){const z=q.r*(u<.08?u/.08:1)*cl((1-u)*3,0,1),fl=Math.cos(q.f),sy=Math.max(.16,Math.abs(fl)),ca=Math.cos(q.a),sa=Math.sin(q.a);g.fillStyle=rgb(fl>0?mix(c,W,.12+.3*fl):mix(c,col[0],.3),1);g.beginPath();for(let i=0;i<q.n;i++){const a=i/q.n*TAU+q.s*2,r=z*(.72+.4*((q.s*(i+3)*7.3)%1)),x=Math.cos(a)*r,y=Math.sin(a)*r*sy;g.lineTo(q.x+x*ca-y*sa,q.y+x*sa+y*ca)}g.closePath();g.fill()}
    else if(q.k==='glint'){const z=q.r*Math.sin(Math.PI*Math.min(1,u*1.02))**.7*(.86+.14*Math.sin(now*40+q.f));if(z<.4)continue;const a=q.s*.5+q.a*.12;g.fillStyle=rgb(mix(c,dark?W:c,.45*(1-u)),1);g.beginPath();for(let i=0;i<4;i++){const b=a+i*Math.PI/2,x=q.x+Math.cos(b)*z,y=q.y+Math.sin(b)*z,m=b+Math.PI/4,k=z*.19;i?g.lineTo(x,y):g.moveTo(x,y);g.quadraticCurveTo(q.x+Math.cos(b)*k,q.y+Math.sin(b)*k,q.x+Math.cos(m)*k*1.25,q.y+Math.sin(m)*k*1.25);const b2=b+Math.PI/2;g.quadraticCurveTo(q.x+Math.cos(b2)*k,q.y+Math.sin(b2)*k,q.x+Math.cos(b2)*z,q.y+Math.sin(b2)*z)}g.closePath();g.fill()}
    else if(q.k==='bubble'){g.strokeStyle=rgb(c,.55*cl((1-u)*4,0,1));g.lineWidth=1.8;g.beginPath();g.arc(q.x,q.y,q.r*(u<.15?u/.15:1+u*.25),0,TAU);g.stroke()}
    else{const z=q.r*cl(u*7,0,1)*cl((1-u)*2.2,0,1);g.fillStyle=rgb(c,(q.al||.9)*cl((1-u)*2.2,0,1));g.beginPath();g.arc(q.x,q.y,z,0,TAU);g.fill()}}
  g.restore()},
get n(){return P.length}};
return api}
return{room}})();
