/* The lantern of the fourth part, and the hand that Blue lends with it.
   The HAND is what holds: it goes where it is sent, stays upright and never swings. Everything below it HANGS: a chain of small links and a heavy body of glass and brass.
   Nothing about the swing is an animation. Weight, the pull of the hand, air that gets in the way, wind and walls act on it, 240 times a second; what one sees is what comes of that.
     chain   can be pulled but not pushed: when the hand comes down fast, it goes slack
     body    two weights on a stiff bar, the base four times as heavy as the ring. So it turns about its own middle as well as about the hand
     flame   goes where "up" is for somebody inside the glass: in a free swing that is straight up the lantern, when it is jerked the flame leans the other way
   new Lamp.Rig()  put(x,y)  step(dt,handX,handY,{wind,rock,k})  draw(g,{…})      lx ly: where the light comes from      Lamp.art  Lamp.fist  Lamp.nobody: pictures, also for the films and the handbook */
const Lamp=(()=>{
const TAU=Math.PI*2,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
/* ---------- what it looks like: 15 pixels wide, 21 high, the ring in row 1 ---------- */
const ART=['......kkk......','.....k...k.....','.....k...k.....','......kkk......','.....kBBBk.....','....kBbbBBk....','...kBbbBBBDk...','..kBbBBBBBDDk..','.kkkkkkkkkkkkk.','.kBk.......kDk.','.kBk.......kDk.','.kBk.......kDk.','.kBk.......kDk.','.kBk.......kDk.','.kBk.......kDk.','.kBk.......kDk.','.kBk.......kDk.','.kkkkkkkkkkkkk.','..kBbBBBBDDDk..','...kBBBBDDDk...','....kkkkkkk....'];
const COL={k:'#1a1420',B:'#c9822f',b:'#ffcf6e',D:'#7c4a22'},BLUE='#395cff',BLUE2='#2440c8',FIST=['.bbb.','bbbbb','bbbbb','bbbbb','.bbb.'];
/* the frame never changes: runs of one colour, made once */const RUNS=[];ART.forEach((r,j)=>{for(let i=0;i<15;){const c=r[i];let n=1;while(r[i+n]===c)n++;if(COL[c])RUNS.push([COL[c],i,j,n]);i+=n}});
/* x,y: the middle of the ring. fuel 0..1, lean: how the flame stands inside the glass (-1..1), face: '' | 'hint' | 'joy' | 'o' | 'shut' */
function art(g,x,y,p,o={}){const t=o.t||0,tk=Math.floor(t*12),fu=cl(o.fuel??1,0,1),le=cl(o.lean||0,-1,1),X=x-7.5*p,Y=y-1.8*p,R=(c,i,j,w=1,h=1)=>{g.fillStyle=c;g.fillRect(X+i*p,Y+j*p,w*p,h*p)};const ga=g.globalAlpha;
  g.globalAlpha=ga*(.26+.36*fu);R('#ffcf7a',4,9,7,8);g.globalAlpha=ga;
  if(fu>.01){const H=2.2+fu*4.8+(o.beat||0)*1.6;for(const[c,k,w0]of[['#ff7a1f',1,5],['#ffb73a',.78,4],['#fff3c4',.5,2]]){const h=Math.max(1,Math.round(H*k));for(let j=0;j<h;j++){const u=j/h,w=Math.max(1,Math.round(w0*(fu*.5+.5)*(u<.35?.75+u*.7:1-(u-.35)*1.15)+(h2(j,tk,w0)-.5)*.8)),dx=Math.round((le*5+Math.sin(t*9)*.5)*u);let i=Math.floor(7.5-w/2+dx+.5),e=i+w;i=Math.max(4,i);e=Math.min(11,e);if(e>i&&16-j>=9)R(c,i,16-j,e-i,1)}}}
  else for(let i=0;i<4;i++){const a=(t*.7+i*.25)%1;g.globalAlpha=ga*.5*(1-a);R('#9a93a8',7+Math.round(Math.sin(a*6+i)*1.4),15-Math.round(a*6),1+(i&1),1);g.globalAlpha=ga}
  const f=o.face;if(f){const q='#5a2a10',bl=(t%3.9)<.14&&f!=='o';if(bl||f==='shut'){R(q,5,13,2,1);R(q,8,13,2,1)}else{R(q,5,12,1,2);R(q,9,12,1,2)}if(f==='o')R(q,7,15,1,1);else if(f==='joy'){R(q,5,15);R(q,6,16,3,1);R(q,9,15)}else if(f==='sad')R(q,6,15,3,1)}
  for(const[c,i,j,n]of RUNS)R(c,i,j,n,1);g.globalAlpha=ga*.75;R('#fff8e0',4,10,1,3);g.globalAlpha=ga}
/* the hand: a loose ball of five by five, as in all of the game. how: '' holds, 'point' with a finger towards side s, 'up' thumb, 'shield' before the glass, 'open' */
function fist(g,x,y,p,o={}){const X=x-2.5*p,Y=y-2.5*p,R=(c,i,j,w=1,h=1)=>{g.fillStyle=c;g.fillRect(X+i*p,Y+j*p,w*p,h*p)},c=o.c||BLUE,d=o.d||BLUE2,s=o.s||1;FIST.forEach((r,j)=>{const a=r.indexOf('b');R(c,a,j,r.lastIndexOf('b')-a+1,1)});
  if(o.how==='point'){const q=o.dir||[s,0],ax=Math.abs(q[0])>=Math.abs(q[1]);for(let i=0;i<4;i++)ax?R(c,q[0]>0?5+i:-1-i,1+Math.round(q[1]/Math.max(.3,Math.abs(q[0]))*i*.5)):R(c,2,q[1]>0?5+i:-1-i)}
  else if(o.how==='up'){R(c,s>0?1:3,-1);R(c,s>0?1:3,-2);R(c,s>0?1:3,-3)}else if(o.how==='open'){for(const i of[0,2,4])R(c,i,-1,1,i===2?1:1);R(c,-1,2)}
  if(o.how!=='open'){R(d,1,4,1,1);R(d,3,4,1,1)}}
/* ---------- the thing that hangs ---------- */
const H_=1/240,N=4;
class Rig{
  constructor(o={}){this.P=o.P||2.1;this.g=o.g||2700;this.link=(o.link||3.1)*this.P;this.bar=18.6*this.P;this.hx=this.hy=this.hvx=this.hvy=0;this.q=Array.from({length:N+2},()=>({x:0,y:0,px:0,py:0}));this.acc=0;this.ang=this.va=0;this.ax=this.ay=0;this.lean=0;this.lx=this.ly=0;this.sp=0;this.flick=0;this.hitV=0;this.clink=0;this.loose=o.loose??1;this.put(0,0)}
  put(x,y){this.hx=x;this.hy=y;this.hvx=this.hvy=0;this.q.forEach((p,i)=>{p.x=p.px=x;p.y=p.py=y+(i<=N?i*this.link:N*this.link+this.bar)});this.ang=this.va=this.ax=this.ay=this.lean=0;this.bvx=this.bvy=0;this.light(1);return this}
  light(k){const A=this.q[N],B=this.q[N+1],x=mix(A.x,B.x,.66),y=mix(A.y,B.y,.66);this.lx+=(x-this.lx)*k;this.ly+=(y-this.ly)*k}
  /* hand to (tx,ty). wind: [x,y] speed of the air there. rock(x,y,r): null or a hit {x,y,nx,ny}. k: how firmly the hand goes (0: it is put there) */
  step(dt,tx,ty,o={}){this.acc=Math.min(this.acc+dt,.09);this.hitV=0;const k=o.k??11,W=o.wind||Z2,hh=H_*H_,Q=this.q,lo=this.loose;if(o.kick){this.kick(o.kick[0],o.kick[1])}
    while(this.acc>=H_){this.acc-=H_;
      if(k){let ax=(tx-this.hx)*k*k-2*k*this.hvx,ay=(ty-this.hy)*k*k-2*k*this.hvy;/* an arm has only so much strength */const am=hyp(ax,ay),mx=o.arm||3400;if(am>mx){ax*=mx/am;ay*=mx/am}this.hvx+=ax*H_;this.hvy+=ay*H_;this.hx+=this.hvx*H_;this.hy+=this.hvy*H_}else{this.hvx=(tx-this.hx)/H_;this.hvy=(ty-this.hy)/H_;this.hx=tx;this.hy=ty}
      Q[0].x=this.hx;Q[0].y=this.hy;
      /* forces: weight, and air that resists with the square of the speed against it */
      for(let i=1;i<N+2;i++){const p=Q[i];let vx=(p.x-p.px)/H_,vy=(p.y-p.py)/H_;const rx=vx-W[0],ry=vy-W[1],r=hyp(rx,ry),c=(i<=N-1?.0006:i===N?.0005:.00062)*r+(lo<1?6*(1-lo):0),f=1-.85*H_;const v=hyp(vx,vy);if(v>2600){vx*=2600/v;vy*=2600/v}p.px=p.x;p.py=p.y;p.x+=vx*f*H_-c*rx*hh;p.y+=vy*f*H_+(this.g-c*ry)*hh}
      /* the bonds. Links hold only when they are stretched; the bar always */
      for(let n=0;n<14;n++){for(let i=0;i<N;i++){const a=Q[i],b=Q[i+1],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||1e-6;if(d<=this.link)continue;const wa=i?1/.25:0,wb=i+1===N?1:1/.25,e=(d-this.link)/d/(wa+wb);a.x+=dx*e*wa;a.y+=dy*e*wa;b.x-=dx*e*wb;b.y-=dy*e*wb}
        const a=Q[N],b=Q[N+1],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||1e-6,e=(d-this.bar)/d/1.25;a.x+=dx*e;a.y+=dy*e;b.x-=dx*e*.25;b.y-=dy*e*.25}
      /* glass and brass against rock: it is thrown back, and it rings */
      if(o.rock)for(const[u,r]of BODY){const A=Q[N],B=Q[N+1],x=mix(A.x,B.x,u),y=mix(A.y,B.y,u),h=o.rock(x,y,r);if(!h)continue;const dx=h.x-x,dy=h.y-y,vx=mix(A.x-A.px,B.x-B.px,u)/H_,vy=mix(A.y-A.py,B.y-B.py,u)/H_,vn=vx*h.nx+vy*h.ny;for(const[p,w]of[[A,1-u],[B,u]]){/* moved out of the rock, which is no speed */p.x+=dx*w;p.y+=dy*w;p.px+=dx*w;p.py+=dy*w}if(vn<0){const j=-vn*1.4*H_;for(const[p,w]of[[A,1-u],[B,u]]){p.px-=h.nx*j*w;p.py-=h.ny*j*w}if(-vn>this.hitV)this.hitV=-vn}}
      if(!(hyp(Q[N].x-this.hx,Q[N].y-this.hy)<N*this.link*2.2))this.put(this.hx,this.hy);const A=Q[N],B=Q[N+1],vx=(B.x-B.px)/H_,vy=(B.y-B.py)/H_,ka=1-Math.exp(-H_*26);this.ax+=((vx-this.bvx)/H_-this.ax)*ka;this.ay+=((vy-this.bvy)/H_-this.ay)*ka;this.bvx=vx;this.bvy=vy;this.ang=Math.atan2(-(B.x-A.x),B.y-A.y);
      /* up, for the flame */const fx=this.ax+(W[0]-vx)*-.35*(o.leak??.5)*-1,fy=this.g-this.ay;let w=Math.atan2(cl(fx,-6000,6000),Math.max(-6000,fy))-this.ang;w-=TAU*Math.round(w/TAU);this.lean+=(cl(w,-1.1,1.1)-this.lean)*(1-Math.exp(-H_*15));this.light(1-Math.exp(-H_*(lo<1?9:34)))}
    this.sp=hyp(this.bvx,this.bvy);if(this.hitV>150&&this.clink<=0){this.clink=.12;this.flick=Math.min(1,this.flick+this.hitV/900);if(o.ring)o.ring(this.hitV)}this.clink-=dt;this.flick*=Math.exp(-dt*6);return this}
  /* a push on the body, as from somebody who bumps into it: a speed */
  kick(vx,vy){const B=this.q[N+1],A=this.q[N];B.px-=vx*H_;B.py-=vy*H_;A.px-=vx*.5*H_;A.py-=vy*.5*H_}
  chain(g){const p=this.P,Q=this.q;for(let i=0;i<N;i++){const a=Q[i],b=Q[i+1],x=(a.x+b.x)/2,y=(a.y+b.y)/2;g.save();g.translate(x,y);g.rotate(Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2);g.fillStyle='#1a1420';if(i%2){g.fillRect(-1.5*p,-2*p,3*p,4*p);g.fillStyle='#b9792f';g.fillRect(-p,-1.5*p,2*p,3*p);g.fillStyle='#1a1420';g.fillRect(-.5*p,-.8*p,p,1.6*p)}else{g.fillRect(-p,-2*p,2*p,4*p);g.fillStyle='#ffcf6e';g.fillRect(-.5*p,-1.5*p,p,3*p)}g.restore()}}
  body(g,o={}){const A=this.q[N];g.save();g.translate(A.x,A.y);g.rotate(this.ang);art(g,0,0,this.P,{...o,lean:this.lean/.9,fuel:(o.fuel??1)*(1-.5*this.flick)});g.restore()}
  draw(g,o={}){this.chain(g);this.body(g,o);if(o.hand!==false)fist(g,this.hx+(o.jx||0),this.hy+(o.jy||0),this.P,{how:o.how,s:o.s,dir:o.dir})}}
const Z2=[0,0],BODY=[[.12,7],[.55,12],[.95,13]];
/* ---------- nobody: our own outline without us, and two small lights in it ---------- */
/* w: x y s(size) fray open(0..1) smile tail:[x,y] sx blind look:[x,y] a(lpha) */
function nobody(x,w,r0,t){const s=w.s||1,r=r0*s*1.5,sw=Math.sin(t*1.4)*2,ga=w.a??1;if(ga<=0||s<=.02)return;x.save();x.translate(w.x+sw,w.y);if(w.sx)x.scale(w.sx,1/w.sx);const tk=Math.floor(t*12);x.fillStyle='#000';x.globalAlpha=.97*ga;const q=Math.max(7,Math.min(40,Math.round(r/2.6)));x.beginPath();for(let j=-q;j<=q;j++){const y=j/q*r,wd=Math.sqrt(Math.max(0,r*r-y*y)),o=(h2(j,tk>>1,4)-.5)*(3+6*(w.fray||.4))*Math.min(1,r/26),c=2;x.rect(Math.round((-wd+o)/c)*c,Math.round(y/c)*c,Math.round(wd*2/c)*c,r/q+c)}x.fill();
  /* it runs out towards the one it belongs to */if(w.tail){const X=w.tail[0]-w.x,Y=w.tail[1]-w.y,l=hyp(X,Y)||1,ux=X/l,uy=Y/l,wB=w.tail[2]||r0*.5;for(let d=0;d<l-r0;d+=4){const u=d/l,wd=mix(r*.8,wB,u)*(1+.2*Math.sin(d*.09-t*4));x.globalAlpha=.9*ga*(1-u*.35);x.fillRect(Math.round((ux*d-wd*Math.abs(uy)-2)/2)*2,Math.round((uy*d-wd*Math.abs(ux)-2)/2)*2,Math.max(6,wd*2*Math.abs(uy)+5),Math.max(6,wd*2*Math.abs(ux)+5))}}
  if(!w.blind){x.globalAlpha=ga;const o=w.open??1,bl=(t+s)%3.7<.13||o<.25,z=Math.max(1,r/38),L=w.look||Z2,ex=L[0]*r*.16,ey=L[1]*r*.12;x.fillStyle=w.eye||'#eef0ff';for(const k of[-1,1])x.fillRect(Math.round(k*r*.34-2.5*z+ex),Math.round(-r*.14-(bl?0:4*z*o)+ey),5*z,bl?2*z:9*z*o);if(w.smile){x.fillRect(-7*z+ex,5*z+ey,3*z,3*z);x.fillRect(-4*z+ex,8*z+ey,8*z,3*z);x.fillRect(4*z+ex,5*z+ey,3*z,3*z)}}x.restore()}
return{Rig,art,fist,nobody,h2,BLUE,N}})();
