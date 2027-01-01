/* What the camera can see. Everything that is drawn in the world asks here first, so there is one answer for all of it.

     Sight.frame({x0,y0,x1,y1,s,dpr,tilt,real,slow})   once a frame: the part of the world on the screen, and how big it is drawn
     Sight.hit(x,y,r)          does a thing of radius r at x,y reach into the picture?      Sight.box(x0,y0,x1,y1)  the same for a box
     Sight.near(x,y,r)         the same, for what has to be on its feet BEFORE it is seen: the picture is made longer the way the camera is going
     Sight.reach(e)            how far a trap stretches from its middle
     Sight.level               0 all details, 1 fewer, 2 only what matters: from the size of things on the screen, the speed of the camera and the pace of the machine
     Sight.far                 the same, from the size alone: 1 small, 2 tiny. What is large enough to be looked at never changes because the camera moves
     Sight.px(r)               r in real pixels
     Sight.loops(L)            the outline of a maze, cut down to the part around the picture

   It is steady: hit() is exact, so nothing ever goes missing at an edge. A change of detail needs a clear reason (the way back lies further off than the way there)
   and then stays for a while. The cut outline is wider than the picture and is kept until the camera comes close to its end, not made anew in every frame.
   Sight.all = true draws everything, to compare. */
const Sight=(()=>{
const T=60;let x0=-1e9,y0=-1e9,x1=1e9,y1=1e9,S=1,D=1,cx=0,cy=0,vx=0,vy=0,first=true,level=0,far=0,hold=0,all=false,zoom=1,sp=0;const REACH=new WeakMap();let made=0;
function frame(o){const X=(o.x0+o.x1)/2,Y=(o.y0+o.y1)/2;S=o.s;D=o.dpr||1;/* a picture that leans sees a little further at its corners */const t=Math.abs(Math.sin(o.tilt||0)),px=t*(o.y1-o.y0)/2+4/S,py=t*(o.x1-o.x0)/2+4/S;x0=o.x0-px;x1=o.x1+px;y0=o.y0-py;y1=o.y1+py;
  const dt=o.real;if(dt>0){const a=(X-cx)/dt,b=(Y-cy)/dt,jump=first||Math.hypot(X-cx,Y-cy)>(o.x1-o.x0+o.y1-o.y0)*.5,k=1-Math.exp(-dt*12);if(jump)vx=vy=0;else{vx+=(a-vx)*k;vy+=(b-vy)*k}first=false;cx=X;cy=Y}
  /* how much detail: up at once when it is needed, down only after a clear while. Speed is counted in screens a second */
  sp=Math.hypot(vx,vy)/Math.max(300,Math.min(o.x1-o.x0,o.y1-o.y0));far=S<(far>1?.36:.32)?2:S<(far>0?.5:.44)?1:0;hold=Math.max(0,hold-dt);const q=(o.slow?1:0),fast=sp>(level>1?3:3.8)?2:sp>(level>0?1.9:2.5)?1:0,want=Math.min(2,Math.max(far,fast,q));
  if(want>level){if(hold<=0||want===2){level=want;hold=.5}}else if(want<level){if(hold<=0){level--;hold=.35}}else if(want)hold=Math.max(hold,.2)}
const hit=(x,y,r=0)=>all||x+r>x0&&x-r<x1&&y+r>y0&&y-r<y1,box=(a,b,c,d)=>all||c>x0&&a<x1&&d>y0&&b<y1;
const near=(x,y,r=0)=>{if(all)return true;const a=vx*.3,b=vy*.3;return x+r>x0+Math.min(0,a)&&x-r<x1+Math.max(0,a)&&y+r>y0+Math.min(0,b)&&y-r<y1+Math.max(0,b)};
/* everything it can become, its glow included */
function reach(e){let r=REACH.get(e);if(r!==undefined)return r;const n=v=>Math.abs(v||0);switch(e.k){case'sp':r=n(e.len)/2+n(e.h)*1.3+16;break;case'saw':r=(e.orb?e.orb:Math.hypot(e.ax||0,e.ay||0))+n(e.r)*1.3+14;break;case'press':r=n(e.full)+n(e.w)/2+70;break;case'mine':r=n(e.bob)+n(e.r)+44;break;case'beam':r=n(e.half)+34;break;case'spin':r=n(e.len)+44;break;case'gate':r=n(e.r)+16;break;case'hole':r=Math.max(n(e.R),n(e.r))*1.4+60;break;case'aimer':r=e.range||440;break;default:r=400}if(!(r<4000))r=400;REACH.set(e,r);return r}
/* ---------- the outline, cut to a frame around the picture ----------
   each side of the frame in turn cuts the loop. What lies beyond is pulled in to the frame itself, which is well outside the picture, so areas stay areas and holes stay holes */
function cut(P,ax,lim,keepLow){const O=[],n=P.length;if(!n)return O;const ins=p=>keepLow?p[ax]<=lim:p[ax]>=lim;for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],A=ins(a),B=ins(b);if(A!==B){const u=(lim-a[ax])/(b[ax]-a[ax]),q=ax?[a[0]+(b[0]-a[0])*u,lim]:[lim,a[1]+(b[1]-a[1])*u];O.push(q)}if(B)O.push(b)}return O}
const tidy=P=>{const O=[];for(const p of P){const l=O[O.length-1];if(!l||Math.abs(l[0]-p[0])+Math.abs(l[1]-p[1])>.01)O.push(p)}while(O.length>1&&Math.abs(O[0][0]-O[O.length-1][0])+Math.abs(O[0][1]-O[O.length-1][1])<.01)O.pop();return O};
const CUTS=new WeakMap();
function loops(L){if(all)return L;let c=CUTS.get(L);const w=x1-x0,h=y1-y0,m=140;if(c&&(c.whole?x0-m>=-1e8:1)&&c.x0<=x0-m&&c.y0<=y0-m&&c.x1>=x1+m&&c.y1>=y1+m&&(c.whole||(c.x1-c.x0)<w*3.2+900&&(c.y1-c.y0)<h*3.2+900))return c;
  /* wide enough to last, and wider still where the camera is going. Its sides run through the middle between two corners, never along a wall */const gx=Math.max(300,w*.45),gy=Math.max(300,h*.45),s=v=>Math.round((v-T*.25)/T)*T+T*.25,B=L.box,q={x0:s(x0-m-gx+Math.min(0,vx*.5)),y0:s(y0-m-gy+Math.min(0,vy*.5)),x1:s(x1+m+gx+Math.max(0,vx*.5)),y1:s(y1+m+gy+Math.max(0,vy*.5))};made++;
  if(B&&q.x0<B[0]-200&&q.y0<B[1]-200&&q.x1>B[2]+200&&q.y1>B[3]+200)c={x0:-1e7,y0:-1e7,x1:1e7,y1:1e7,whole:true,loops:L.loops,full:L.loops,box:B};
  else{const O=[];for(const P of L.loops){const R=tidy(cut(cut(cut(cut(P,0,q.x0,0),0,q.x1,1),1,q.y0,0),1,q.y1,1));if(R.length>2)O.push(R)}c={...q,whole:false,loops:O,full:L.loops,box:B}}
  CUTS.set(L,c);return c}
return{frame,hit,near,box,reach,loops,px:r=>r*S*D,forget(){first=true},get level(){return all?0:level},get far(){return all?0:far},get all(){return all},set all(v){all=v},get dbg(){return{x0,y0,x1,y1,S,vx,vy,sp,level,hold,made}}}})();
