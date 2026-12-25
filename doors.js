/* The doors of the second chapter, as working sketches: a small room, a door, and the ball that has to talk it open by hitting it.
   For now they live in the handbook only. Each one plays by itself, over and over, until somebody taps it.
     const d=Doors.make('knock')      knock turn drum hive dial vault
     d.step(dt); d.paint(ctx,w,h)     640 by 400 of its own, cropped to fit
     d.tap(x,y); d.pow=1..3           a throw at that place, that hard
   In every one of them each move can be undone, so none can be spoilt. */
const Doors=(()=>{
const TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,out=u=>1-(1-u)**3,io=u=>u<.5?4*u**3:1-(2-2*u)**3/2,back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2,sg=(t,a,b)=>cl((t-a)/(b-a));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,C={gold:'#ffd23f',pink:'#ff5c8a',cyan:'#7fd8ff',green:'#5cf0c4',white:'#fffdf5',room:'#33206f',rock:'#0d0722',ink:'#efe8ff',dark:'#160a35'};
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),tint=(a,b,k)=>{const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*cl(k)).toString(16).padStart(2,'0')).join('')};
let o;const gon=(x,y,r,n,a=-Math.PI/2)=>{o.beginPath();const m=n||40;for(let i=0;i<m;i++)o.lineTo(x+Math.cos(a+i/m*TAU)*r,y+Math.sin(a+i/m*TAU)*r);o.closePath()},disc=(x,y,r,c)=>{o.fillStyle=c;o.beginPath();o.arc(x,y,r,0,TAU);o.fill()},rr=(x,y,w,h,r,c)=>{o.fillStyle=c;o.beginPath();o.roundRect(x,y,w,h,r);o.fill()};
/* a value on a spring */
const spring=(x,k=170,d=13)=>({x,to:x,v:0,step(dt){for(let q=dt;q>0;q-=1/240){const h=Math.min(q,1/240);this.v+=((this.to-this.x)*k-this.v*d)*h;this.x+=this.v*h}},set(v){this.x=this.to=v;this.v=0}});
const HEX=Solid.make({out:Solid.round(Solid.gon(6,1),.14,4),th:.34});
/* ---------- the ball: goes where the list of jobs sends it ---------- */
class Scene{
  constructor(def){this.d=def;this.man=false;this.t=0;this.idle=0;this.pow=1;this.jobs=[];this.b={x:110,y:200,sq:0,a:0,n:0,mood:'o',tr:[],s:1};this.bits=[];this.key=0;for(const k in def)if(!['reset','auto','poke','step','draw','n','c','h','name','ask','how','twist','anim','id','pow'].includes(k))this[k]=def[k];this.reset();}
  /* a tap at x,y in the picture's own units (640 wide) */
  tap(x,y){if(this.done)return;if(!this.man){this.man=true;this.reset()}this.idle=0;if(!this.jobs.length)this.d.poke.call(this,x,y)}
  reset(){this.jobs=[];this.done=false;this.key=1;this.sh=0;const b=this.b;b.x=110;b.y=200;b.mood='o';b.n=0;b.tr=[];b.s=1;this.d.reset.call(this);if(!this.man)this.auto()}
  auto(){this.d.auto.call(this)}
  wait(s){this.jobs.push({k:'w',s});return this}do(f){this.jobs.push({k:'f',f});return this}
  /* fly to a point, be there, and be thrown back */
  shot(x,y,p,f,bx,by){this.jobs.push({k:'s',x,y,p,f,bx,by});return this}
  go(P,v=420){for(const[x,y]of P)this.jobs.push({k:'g',x,y,v});return this}
  win(P){this.done=true;this.go(P,360).do(()=>{this.b.mood='^';this.took=this.t;this.say_('win');this.burst(this.b.x,this.b.y,18,this.d.c)}).wait(1.7).do(()=>{this.man=false;this.took=null;this.reset()})}
  say_(k,p){if(this.man&&Doors.snd)Doors.snd(k,p)}
  no(){this.say_('no');this.sh=1;this.b.mood='u';this.wait(.5).do(()=>this.b.mood='o')}
  burst(x,y,n,c){if(calm)return;for(let i=0;i<n;i++){const a=i/n*TAU+Math.random(),v=60+Math.random()*190;this.bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.4+Math.random()*.5,c,n:3+i%4})}}
  step(dt){this.t+=dt;this.sh=Math.max(0,this.sh-dt*2.4);const b=this.b;b.sq*=Math.exp(-dt*9);if(this.man&&!this.jobs.length&&(this.idle+=dt)>6){this.man=false;this.reset()}
    b.tr.push([b.x,b.y]);if(b.tr.length>9)b.tr.shift();for(const q of this.bits){q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*3;q.vy*=1-dt*3}this.bits=this.bits.filter(q=>q.t>0);
    let left=dt;while(left>0&&this.jobs.length){const j=this.jobs[0];if(j.k==='f'){this.jobs.shift();j.f();continue}j.t=(j.t||0)+left;
      if(j.k==='w'){if(j.t<j.s)break;left=j.t-j.s;this.jobs.shift();continue}
      if(j.x0===undefined){j.x0=b.x;j.y0=b.y;j.D=Math.max(.05,Math.hypot(j.x-b.x,j.y-b.y)/(j.k==='s'?[300,520,860][j.p-1]:j.v))}
      if(j.k==='g'){const u=cl(j.t/j.D);b.x=mix(j.x0,j.x,u);b.y=mix(j.y0,j.y,u);b.look=[j.x-j.x0,j.y-j.y0];if(u<1)break;left=j.t-j.D;this.jobs.shift();continue}
      if(!j.hit){const u=cl(j.t/j.D);b.x=mix(j.x0,j.x,u);b.y=mix(j.y0,j.y,u);b.a=Math.atan2(j.y-j.y0,j.x-j.x0);b.look=[j.x-j.x0,j.y-j.y0];if(u<1)break;j.hit=true;j.t-=j.D;b.sq=-.12-.12*j.p;this.say_('hit',j.p);j.f&&j.f()}
      const u=cl(j.t/(.34+.1*j.p));b.x=mix(j.x,j.bx??j.x0,out(u));b.y=mix(j.y,j.by??j.y0,out(u));if(u<1)break;this.jobs.shift();break}
    this.d.step&&this.d.step.call(this,dt)}
  /* into any canvas, filled to the edges */
  paint(g,w,h){const H=this.d.h||400,k=H>400?h/H:Math.max(w/640,h/H);o=g;g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.fillStyle='#0d0722';g.fillRect(0,0,w,h);g.translate((w-640*k)/2,(h-H*k)/2);g.scale(k,k);g.lineJoin=g.lineCap='round';this.d.draw.call(this);g.restore()}
  /* two rooms and the way between them */
  rooms(gap=230,x0=230,x1=410){o.fillStyle=C.rock;o.fillRect(0,0,640,400);const c=C.room;rr(22,32,x0-22+10,336,26,c);rr(x1-10,32,640-22-x1+10,336,26,c);o.fillStyle=c;o.fillRect(x0-12,200-gap/2,x1-x0+24,gap);o.fillStyle='#ffffff12';for(let x=56;x<620;x+=48)for(let y=64;y<350;y+=48)if(x<x0||x>x1)disc(x,y,2.4,'#ffffff16')}
  prize(){const u=this.took!=null?this.t-this.took:0,k=this.took!=null?Math.max(0,1-u*.9):1,[n,c]=[this.d.n,this.d.c],x=560,y=200-(u?u*70:0)+4*Math.sin(this.t*2);if(k<=0)return;o.globalAlpha=k;disc(x,y,44,c+'22');Key.draw(o,x,y,27*(1+u*.6),n,{yaw:this.t*1.5+u*9,pit:.25*Math.sin(this.t),rol:.15,face:c});o.globalAlpha=1}
  ball(){const b=this.b,r=17*b.s;for(let i=0;i<b.tr.length;i++){const q=b.tr[i],k=i/b.tr.length;disc(q[0],q[1],r*k*.8,'rgba(255,210,63,'+.13*k+')')}
    if(b.n){o.strokeStyle='#fff';o.lineWidth=3.5;gon(b.x,b.y,30,b.n,this.t*.7);o.stroke()}
    o.save();o.translate(b.x,b.y);o.rotate(b.a);o.scale(Math.exp(b.sq),Math.exp(-b.sq));disc(0,0,r+2.5,'#fff');disc(0,0,r,C.gold);o.restore();const l=b.look||[1,0],m=Math.hypot(...l)||1,X=b.x+l[0]/m*4,Y=b.y+l[1]/m*3;o.fillStyle=o.strokeStyle='#2b1a10';o.lineWidth=2.2;
    if(b.mood==='^'){for(const s of[-6,6]){o.beginPath();o.arc(X+s,Y-1,3.4,Math.PI,TAU);o.stroke()}o.beginPath();o.arc(X,Y+4,5,0,Math.PI);o.fill()}else{for(const s of[-6,6]){o.beginPath();o.ellipse(X+s,Y-3,2.2,3.6,0,0,TAU);o.fill()}o.beginPath();if(b.mood==='u')o.arc(X,Y+10,5,Math.PI*1.15,TAU-.45);else o.arc(X,Y+2,5.5,.35,Math.PI-.35);o.stroke()}
    for(const q of this.bits){o.fillStyle=q.c;gon(q.x,q.y,7*Math.min(1,q.t*2.4),q.n,q.t*5);o.fill()}}
}
/* ---------- the doors ---------- */
const DOORS=[
{id:'knock',n:3,c:C.pink,h:400,pow:1,
 reset(){this.want=[1,3,2];this.got=0;this.bul=[spring(0,260,11),spring(0,260,11),spring(0,260,11)];this.dent=spring(0,240,9);this.dy=200;this.open=[0,0,0];this.op=0;this.say=-9;this.lit=[0,0,0]},
 auto(){this.wait(.5).do(()=>this.say=this.t).wait(1.9);[1,3,2].forEach((p,i)=>this.shot(268,[118,200,282][i],p,()=>this.hit(p),150,200).wait(.25))},
 poke(x,y){this.shot(268,cl(y,90,310),this.pow,()=>this.hit(this.pow),150,200)},
 hit(p){},
 step(dt){this.bul.forEach(s=>s.step(dt));this.dent.step(dt);const u=this.t-this.say;[0,.55,1.1].forEach((T,i)=>{if(u>=T&&u-dt<T)this.bul[i].v+=[90,330,200][i]});this.lit=this.lit.map((v,i)=>v+((this.got>i?1:0)-v)*Math.min(1,dt*12));if(this.op)this.open=this.open.map((v,i)=>cl((this.t-this.op-i*.12)/.5));if(this.man&&!this.jobs.length&&!this.got&&u>3.6)this.say=this.t},
 draw(){this.rooms(260,262,378);const sx=Math.sin(this.sh*26)*7*this.sh;for(let i=0;i<3;i++){const y=[114,200,286][i],e=io(this.open[i]),dir=[-1,1,1][i],Y=y+dir*e*(i===1?0:150),X=320+sx+(i===1?0:0),z=1-(i===1?e:0),b=this.bul[i].x,dn=this.dent.x*Math.exp(-(((y-this.dy)/70)**2));if(z<.02||e>.98&&i!==1)continue;o.save();o.translate(X,Y);o.scale(1,z);
   const L=-48-b+dn,R=48+dn*.3+b*.3;o.fillStyle='#8f1f4c';o.beginPath();o.moveTo(-48,-41);o.quadraticCurveTo(L-8,0,-48,43);o.lineTo(48,43);o.quadraticCurveTo(R+8,0,48,-41);o.closePath();o.save();o.translate(5,7);o.fill();o.restore();o.fillStyle=C.pink;o.fill();
   const r=[13,27,20][i]*(1+b*.012),k=this.lit[i];o.fillStyle='#8f1f4c';gon(dn*.6-b*.4,3,r+7,3);o.fill();o.fillStyle=tint('#ffb0c8','#fff6b0',k);gon(dn*.6-b*.7,k*4,r,3);o.fill();if(k>.1){o.globalAlpha=.35*k;disc(dn*.6,2,r+22,'#ffe45c');o.globalAlpha=1}o.restore()}this.prize();this.ball()}},
{id:'turn',n:4,c:C.cyan,
 reset(){this.rot=spring(0,120,11);this.gap=0;this.q=2;this.b.x=130;this.nod=[0,0,0,0]},
 at(q){return[[430,200],[320,310],[210,200],[320,90]][q]},
 /* wings stand at 45+90i degrees; q: 0 east, 1 south, 2 west, 3 north */
 push(w,q){const cw=((w-q)+4)%4===0;return cw?1:-1},
 side(q,cw){/* the place on the far side of this quarter */return cw?q:(q+3)%4},
 hitw(q,cw){const w=this.side(q,cw),a=(45+90*w)/180*Math.PI,g=(this.gap%4+4)%4;const nq=cw?(q+1)%4:(q+3)%4;if(w===g){this.go([[320+Math.cos(a)*92,200+Math.sin(a)*92],this.at(nq)]).do(()=>{this.q=nq;if(nq===0)this.win([[520,200],[560,200]])});return}
   const p=this.at(q);this.shot(320+Math.cos(a)*104-Math.cos(a+(cw?-1:1)*Math.PI/2)*-22,200+Math.sin(a)*104-Math.sin(a+(cw?-1:1)*Math.PI/2)*-22,2,()=>{this.gap+=cw?1:-1;this.rot.to+=(cw?1:-1)*Math.PI/2;this.burst(320+Math.cos(a)*104,200+Math.sin(a)*104,5,C.cyan)},p[0],p[1])},
 auto(){this.go([this.at(2)],260).wait(.5).do(()=>{this.hitw(2,true);this.wait(.6).do(()=>{this.hitw(2,false);this.wait(.5).do(()=>{this.hitw(1,false);this.wait(.6).do(()=>this.hitw(1,false))})})})},
 poke(x,y){if(this.b.x<180)this.go([this.at(2)],320);const q=this.q,p=this.at(q),cross=(p[0]-320)*(y-200)-(p[1]-200)*(x-320);this.do(()=>this.hitw(this.q,cross>0))},
 step(dt){this.rot.step(dt)},
 draw(){o.fillStyle=C.rock;o.fillRect(0,0,640,400);rr(22,110,220,180,26,C.room);rr(400,110,218,180,26,C.room);disc(320,200,168,C.room);disc(320,200,158,'#2a1960');o.strokeStyle='#ffffff14';o.lineWidth=3;for(const r of[60,110]){o.beginPath();o.arc(320,200,r,0,TAU);o.stroke()}
   const a0=this.rot.x;for(const sh of[1,0])for(let i=0;i<4;i++){const a=a0+Math.PI/4+i*Math.PI/2;o.save();o.translate(320+(sh?6:0),200+(sh?9:0));o.rotate(a);if(i===0){if(!sh){o.setLineDash([7,9]);o.strokeStyle='#7fd8ff88';o.lineWidth=3;o.strokeRect(34,-11,114,22);o.setLineDash([])}}else{rr(20,-14,134,28,12,sh?'#0b0420':'#3c97c4');if(!sh){rr(20,-14,134,19,10,C.cyan);o.fillStyle='#e9f8ff';gon(128,-4,8,4,0);o.fill()}}o.restore()}
   disc(326,209,34,'#0b0420');disc(320,200,34,'#3c97c4');disc(320,196,32,C.cyan);o.fillStyle='#1b0f3b';gon(320,196,15,4,a0);o.fill();this.prize();this.ball()}},
{id:'drum',n:5,c:C.gold,
 reset(){this.F=[8,3,6,4,5];this.i=0;this.rot=spring(0,90,9);this.b.n=3;this.wl=0},
 auto(){this.wait(.7);const h=()=>this.hit();this.shot(222,200,2,h,130,200).wait(.55).shot(222,200,2,h,130,200).wait(.7).shot(110,54,2,()=>this.wall(),120,200)},
 poke(x,y){x>205&&x<435?this.shot(222,200,2,()=>this.hit(),130,200):this.shot(cl(x,50,190),y<200?54:346,2,()=>this.wall(),120,200)},
 wall(){this.up();this.chk()},up(){this.b.n=this.b.n>=8?3:this.b.n+1},hit(){this.up();this.i=(this.i+1)%5;this.rot.to-=TAU/5;this.rot.v-=2;this.chk()},
 chk(){if(this.F[this.i]===this.b.n)this.do(()=>{this.done=true}).wait(.55).do(()=>{this.ok=this.t;this.win([[320,200],[560,200]])})},
 step(dt){this.rot.step(dt);this.b.s=this.done&&this.b.x>240&&this.b.x<400?.8:1},
 draw(){this.rooms(236,250,390);const R=122,hh=112,m=this.F[this.i]===this.b.n?.5+.5*Math.sin(this.t*9):0;rr(206,76,228,16,8,'#7a4c08');rr(206,310,228,16,8,'#7a4c08');const Q=[];for(let i=0;i<5;i++){const a=this.rot.x+i*TAU/5;Q.push({i,a,c:Math.cos(a)})}Q.sort((p,q)=>p.c-q.c);
   for(const q of Q){if(q.c<-.05)continue;const x1=320+R*Math.sin(q.a-TAU/10),x2=320+R*Math.sin(q.a+TAU/10);if(x2-x1<1)continue;const k=cl(q.c),w=x2-x1;o.fillStyle=tint('#6b4206','#ffd23f',.12+.88*k*k);o.fillRect(x1,200-hh,w+.6,hh*2);o.save();o.translate((x1+x2)/2,200);o.scale(w/(2*R*Math.sin(TAU/10)),1);const n=this.F[q.i],f=q.i===this.i;o.fillStyle=tint('#8a5a0a','#fff0a8',.2+.8*k);gon(0,0,55,n);o.fill();o.fillStyle=f&&m?tint('#1b0f3b','#5cf0c4',m*.7):'#1b0f3b';gon(4,4,44,n);o.fill();o.strokeStyle='#ffffff55';o.lineWidth=2;for(const y of[-90,90]){o.beginPath();o.moveTo(-30,y);o.lineTo(30,y);o.stroke()}o.restore()}
   rr(212,82,216,10,5,C.gold);rr(212,312,216,10,5,C.gold);this.prize();this.ball()}},
{id:'hive',n:6,c:C.green,
 P:[[320,200],...Array.from({length:6},(_,i)=>[320+Math.cos(i*TAU/6)*82,200+Math.sin(i*TAU/6)*82])],
 near(i){return i?[i,0,i%6+1,(i+4)%6+1]:[0,1,2,3,4,5,6]},
 reset(){this.S=[1,1,1,1,1,1,1];for(const i of[4,2])for(const j of this.near(i))this.S[j]^=1;this.R=this.S.map(v=>spring(v?Math.PI:0,110,12));this.T=[];this.op=0;this.gl=[0,0,0,0,0,0,0]},
 flip(i){const p=this.P[i];for(const j of this.near(i)){this.S[j]^=1;const d=Math.hypot(this.P[j][0]-p[0],this.P[j][1]-p[1]);this.T.push([this.t+d/520,j])}this.burst(p[0],p[1],6,C.green);if(this.S.every(v=>v)){this.done=true;this.wait(.8).do(()=>this.op=this.t).wait(.55).do(()=>this.win([[320,200],[560,200]]))}},
 hitt(i){const p=this.P[i],a=Math.atan2(200-p[1],120-p[0]);this.shot(p[0]+Math.cos(a)*24,p[1]+Math.sin(a)*24,2,()=>this.flip(i),120,200)},
 auto(){this.wait(.9).do(()=>{this.hitt(4);this.wait(.8).do(()=>this.hitt(2))})},
 poke(x,y){let m=0,d=1e9;this.P.forEach((p,i)=>{const q=Math.hypot(p[0]-x,p[1]-y);if(q<d){d=q;m=i}});this.hitt(m)},
 step(dt){this.T=this.T.filter(([T,j])=>{if(this.t<T)return true;this.R[j].to+=Math.PI;return false});this.R.forEach(s=>s.step(dt))},
 draw(){this.rooms(268,196,444);o.fillStyle='#0a2a33';gon(320,200,152,6,0);o.fill();o.strokeStyle='#1f7a68';o.lineWidth=8;gon(320,200,150,6,0);o.stroke();const e=this.op?sg(this.t,this.op,this.op+.6):0;this.P.forEach((p,i)=>{const u=e?cl(e*1.7-(i?.35:0)):0,z=44*(1-io(u));if(z<1)return;const y=this.R[i].x,lit=Math.cos(y)<0,x=p[0]+(this.sh?Math.sin(this.sh*26)*5*this.sh:0);if(lit)disc(x,p[1],z*1.12,'#5cf0c433');Solid.draw(o,HEX,x,p[1],z,{yaw:y+.0001,pit:0,rol:(i%3)*Math.PI/3,face:lit?C.green:'#1c5a5c',edge:lit?'#1f8f76':'#0c3036'});if(Math.abs(Math.cos(y))>.5){o.fillStyle=lit?'#d8fff2':'#103f43';o.beginPath();gon(x,p[1],z*.3,6);o.fill()}});this.prize();this.ball()}},
{id:'dial',n:8,c:C.white,h:400,pow:1,
 reset(){this.s=[2,3,3];this.A=this.s.map(v=>spring(v*Math.PI/4,130,12));this.T=[];this.op=0},
 turn(p,dir){for(let i=0;i<p;i++){this.s[i]=(this.s[i]+dir+4)%4;this.T.push([this.t+i*.09,i,dir])}if(this.s.every(v=>v===0)){this.done=true;this.wait(.8).do(()=>{this.op=this.t;this.win([[320,200],[560,200]])})}},
 knock(p,up){this.shot(196,up?118:282,p,()=>{this.turn(p,up?1:-1);this.burst(196,up?118:282,4,'#fff')},100,200)},
 auto(){this.wait(.9).do(()=>{this.knock(3,true);this.wait(.9).do(()=>this.knock(1,true))})},
 poke(x,y){this.knock(this.pow,y<200)},
 step(dt){this.T=this.T.filter(([T,i,d])=>{if(this.t<T)return true;this.A[i].to+=d*Math.PI/4;return false});this.A.forEach(s=>s.step(dt))},
 draw(){o.fillStyle=C.rock;o.fillRect(0,0,640,400);rr(22,40,200,320,26,C.room);rr(418,40,200,320,26,C.room);disc(320,200,172,'#2a1960');const sx=0;[[150,34,'#fffdf5','#8f86b8'],[108,32,'#c9bdf2','#6a5fa0'],[68,30,'#9b89dc','#4b3f86']].forEach(([r,w,c,e],i)=>{const a=this.A[i].x,ok=this.s[i]===0,g=.36+.2*(150-r)/82;for(const sh of[1,0]){o.lineCap='butt';o.lineWidth=w;o.strokeStyle=sh?e:ok&&this.s.every(v=>v===0)?tint(c,'#ffe45c',.5+.5*Math.sin(this.t*8)):c;for(const h of[0,Math.PI]){o.beginPath();o.arc(320,200+(sh?8:0),r,a+h+g,a+h+Math.PI-g);o.stroke()}}
     o.fillStyle=e;for(let j=0;j<8;j++){const q=a+j*TAU/8;if(j%4===0)continue;gon(320+Math.cos(q)*r,200+Math.sin(q)*r,4.5,8);o.fill()}});o.globalAlpha=this.s.every(v=>v===0)?.25:1;disc(320,200,26,'#160a35');o.globalAlpha=1;o.fillStyle='#ffffff30';gon(320,200,13,8,Math.PI/8);o.fill();this.prize();this.ball()}}];
DOORS[0].hit=function(p){this.dy=this.b.y;this.dent.v+=60+p*130;if(p===this.want[this.got]){this.got++;this.burst(275,this.b.y,5,'#ffe45c');if(this.got===3){this.done=true;this.wait(.45).do(()=>this.op=this.t).wait(.6).do(()=>this.win([[320,200],[560,200]]))}}else{this.got=0;this.no();this.do(()=>this.say=this.t)}};
/* ---------- the great door ---------- */
const KY=[[5,C.gold],[3,C.pink],[6,C.green],[4,C.cyan],[8,C.white]];
const VAULT={h:560,c:C.gold,n:5,reset(){},auto(){},poke(){this.t=0},draw(){const t=calm?3.2:this.t%10.5,cx=320,cy=236,R=196,turn=back(sg(t,4.5,5.3))*TAU/5,op=io(sg(t,5.4,6.9))*(1-io(sg(t,9.3,10.2))),bk=sg(t,9.3,10.2);
  o.fillStyle='#0d0722';o.fillRect(0,0,640,560);disc(cx,cy,300,'#160b34');disc(cx,cy,262,'#1f1249');disc(cx,cy,228,'#2b1a63');for(let i=2;i>=0;i--){o.fillStyle=['#2f1c6b','#261657','#1d1142'][i];o.beginPath();o.roundRect(170-i*46,424+i*26,300+i*92,140,10);o.fill()}
  disc(cx,cy+10,R+8,'#6b4206');disc(cx,cy,R+6,'#e2a21c');disc(cx,cy,R-2,C.gold);disc(cx,cy,R-34,'#6b4206');for(let i=0;i<15;i++){const a=turn*2+i/15*TAU;o.fillStyle='#7a4c08';gon(cx+Math.cos(a)*(R-17),cy+Math.sin(a)*(R-17)+2,10,6,a);o.fill();o.fillStyle='#fff0a8';gon(cx+Math.cos(a)*(R-17),cy+Math.sin(a)*(R-17)-1,7,6,a);o.fill()}
  o.save();o.beginPath();o.arc(cx,cy,R-38,0,TAU);o.clip();disc(cx,cy,R,'#fff6d0');for(let i=0;i<10;i++){o.fillStyle=i%2?'#ffe998':'#fff6d0';o.beginPath();o.moveTo(cx,cy);o.arc(cx,cy,R,this.t*.2+i*TAU/10,this.t*.2+(i+1)*TAU/10);o.fill()}
  /* five leaves: they turn a little and slide out into the frame */for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5+turn,[n,c]=KY[i],T=.5+i*.7,inn=out(sg(t,T,T+.55)),lit=sg(t,T+.55,T+.8)*(1-bk),ds=op*195,ux=Math.cos(a),uy=Math.sin(a);o.save();o.translate(cx+ux*ds,cy+uy*ds);o.rotate(op*.7);
    o.fillStyle='#130832';o.beginPath();o.moveTo(0,0);o.arc(0,0,R,a-TAU/10,a+TAU/10);o.closePath();o.fill();o.fillStyle=i%2?'#43298f':'#3a2380';o.beginPath();o.moveTo(ux*4,uy*4);o.arc(ux*4,uy*4,R,a-TAU/10+.012,a+TAU/10-.012);o.closePath();o.fill();const x=ux*102,y=uy*102;if(lit){o.globalAlpha=.25*lit;disc(x,y,56,c);o.globalAlpha=1}o.fillStyle='#130832';gon(x,y,37,n);o.fill();o.strokeStyle=tint('#5a42a8',c,lit);o.lineWidth=5;gon(x,y,37,n);o.stroke();if(inn>0&&bk<.6){const g=1-bk,far=1-inn;Key.draw(o,x+ux*far*190,y+uy*far*190-far*30,27*g*(1+far*.7),n,{yaw:far*7+(lit>0?Math.PI*2*io(sg(t,T+.55,T+1.05)):0),pit:far*.6,rol:0,face:c})}o.restore()}
  o.restore();const hub=1-op;if(hub>.02){disc(cx,cy+4,44*hub,'#6b4206');disc(cx,cy,42*hub,C.gold);disc(cx,cy,34*hub,'#241550');o.fillStyle=tint('#0d0722','#cfeeff',sg(t,4,4.4)*(1-bk));o.save();o.translate(cx,cy);o.rotate(turn*2.5);o.scale(hub,hub);o.beginPath();o.arc(0,-7,9,0,TAU);o.fill();o.beginPath();o.moveTo(-5,-4);o.lineTo(5,-4);o.lineTo(9,17);o.lineTo(-9,17);o.fill();o.restore()}
  const b=this.b;b.x=320;b.y=500;b.s=1.5;b.look=[0,-1];b.mood=op>.3?'^':'o';b.tr=[];this.ball()}};
const ALL=Object.fromEntries([...DOORS.map(d=>[d.id,d]),['vault',VAULT]]);
return{make:id=>new Scene(ALL[id]),h:id=>ALL[id].h||400,snd:null}})();
