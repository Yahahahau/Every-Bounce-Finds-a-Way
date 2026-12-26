/* The speech bubble of a conversation, as one living drop. It runs out of whoever is talking, lands, keeps a tail back to them,
   bulges where a word arrives, lets the replies drip off its lower edge, and when EyE cuts in the whole drop turns into an eye.
   Flat colours only. Everything is a ring of points on springs, drawn on one small canvas behind the text. */
const Drop=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,N=56,PAD=130,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sm=u=>u*u*(3-2*u);
const spr=(s,to,k,d,h)=>{s.v+=((to-s.x)*k-s.v*d)*h;s.x+=s.v*h},S=x=>({x,v:0});
let c=null,g=null,o=[],w,h,x0,y0,e,open,t=0,from=null,to=null,phase='',pt=0,lag=[],drips=[],look={x:0,y:0},blink=0,face=S(0);
function attach(cv){c=cv;g=c.getContext('2d')}
/* start: a drop leaves the speaker and lands in the middle of the box */
function pour(p,small){o=[...Array(N)].map(()=>S(0));w=S(10);h=S(10);x0=S(0);y0=S(0);e=S(0);open=S(0);face=S(0);from=p;to=null;phase=calm||small?'live':'fall';pt=0;t=0;lag=[];drips=[]}
function drain(p){to=p;phase=calm?'gone':'drain';pt=0}
/* push the skin: at (u) around the ring, or a squash of the whole thing */
const poke=(u,f)=>{for(let i=0;i<N;i++){let d=Math.abs(i/N-u);d=Math.min(d,1-d);o[i].v+=f*Math.exp(-d*d*260)}},squash=f=>{if(w){w.v+=f*5;h.v-=f*3.4}};
const wordAt=(px,py,W,H)=>{const a=py<H/2?px/W*.36+.02:.5+(1-px/W)*.36;poke(((a%1)+1)%1,150)};
/* a point on the outline: rounded box turning into an almond; ring starts at the top left and runs clockwise */
function outline(u,W,H,R,k){
  R=Math.min(R,H/2,W/2);const sx=W-2*R,sy=H-2*R,q=Math.PI/2*R,L=2*(sx+sy)+4*q;let d=u*L,x,y,nx,ny;const arc=(cx,cy,a)=>{nx=Math.cos(a);ny=Math.sin(a);x=cx+nx*R;y=cy+ny*R};
  if(d<sx){x=R+d;y=0;nx=0;ny=-1}else if((d-=sx)<q)arc(W-R,R,-Math.PI/2+d/R);else if((d-=q)<sy){x=W;y=R+d;nx=1;ny=0}else if((d-=sy)<q)arc(W-R,H-R,d/R);else if((d-=q)<sx){x=W-R-d;y=H;nx=0;ny=1}else if((d-=sx)<q)arc(R,H-R,Math.PI/2+d/R);else if((d-=q)<sy){x=0;y=H-R-d;nx=-1;ny=0}else arc(R,R,Math.PI+(d-sy)/R);
  if(k>0){const a=Math.atan2(y-H/2,x-W/2),ca=Math.cos(a),m=1/Math.hypot(ca/(W*.54),Math.sin(a)/(H*.72)),s=1+.1*Math.abs(ca)**6;x=mix(x,W/2+ca*m*s,k);y=mix(y,H/2+Math.sin(a)*m,k)}
  return[x,y,nx,ny]}
function trace(P,dx=0,dy=0){const n=P.length;g.beginPath();for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],mx=(a[0]+b[0])/2+dx,my=(a[1]+b[1])/2+dy;i?g.quadraticCurveTo(a[0]+dx,a[1]+dy,mx,my):g.moveTo(mx,my)}const a=P[0],b=P[1];g.quadraticCurveTo(a[0]+dx,a[1]+dy,(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy);g.closePath()}
/* liquid between two blobs: thick at both ends, thin in the middle */
function neck(ax,ay,ar,bx,by,br,thin,bend=0){const d=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/d,uy=(by-ay)/d,mx=(ax+bx)/2-uy*bend,my=(ay+by)/2+ux*bend;g.beginPath();g.moveTo(ax-uy*ar,ay+ux*ar);g.quadraticCurveTo(mx-uy*thin,my+ux*thin,bx-uy*br,by+ux*br);g.lineTo(bx+uy*br,by-ux*br);g.quadraticCurveTo(mx+uy*thin,my-ux*thin,ax+uy*ar,ay-ux*ar);g.closePath()}
const drip=(x,y,r,i)=>drips.push({x,y,r,t:-i*.09});
/* b: {W,H} of the text box in CSS pixels, tail: where the speaker is (relative to the box), bad: EyE is talking */
function frame(real,b){
  if(!c||!phase)return;const cw=b.W+PAD*2,ch=b.H+PAD*2+(b.more||0),D=Math.min(View.dpr,2,Math.sqrt(1.4e6/(cw*ch)));if(c.width!==Math.round(cw*D)||c.height!==Math.round(ch*D)){c.width=Math.round(cw*D);c.height=Math.round(ch*D);c.style.width=cw+'px';c.style.height=ch+'px'}
  t+=real;pt+=real;const tail=b.tail;let tw=b.W,th=b.H,live=phase==='live';
  if(phase==='fall'&&pt>.3){phase='live';live=true;pt=0;w.x=70;h.x=70;w.v=900;h.v=-260;for(let i=0;i<N;i++)o[i].v=Math.sin(i*1.9)*220}
  for(let q=Math.min(real,.05);q>0;q-=1/240){const s=Math.min(q,1/240);if(live){spr(w,tw,260,17,s);spr(h,th,300,16,s)}spr(e,b.bad?1:0,190,19,s);spr(open,b.bad&&blink<=0?1:0,240,20,s);spr(face,live&&pt>.12&&!b.bad?1:0,330,17,s);
    for(let i=0;i<N;i++){const a=o[(i+N-1)%N],z=o[(i+1)%N];o[i].v+=((a.x+z.x-2*o[i].x)*520-o[i].x*210-o[i].v*11)*s;o[i].x+=o[i].v*s}}
  blink-=real;if(b.bad&&blink<-1.5-Math.random()*2)blink=.13;
  g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,cw,ch);g.translate(PAD,PAD);const cx=b.W/2,cy=b.H/2,k=cl(e.x,0,1),ink=b.bad||k>.5,fill=ink?'#07070b':'#fffdf5',back=ink?'#ff2850':b.sm?'#fbc512':'#3a5fff';
  if(phase==='fall'){const u=sm(cl(pt/.3,0,1)),p=from||{x:cx,y:-80},x=mix(p.x,cx,u),y=mix(p.y,cy,u*u)-Math.sin(u*Math.PI)*34,v=1-Math.abs(u-.5)*2;for(const[f,a,b2]of[[back,9,10],[fill,0,0]]){g.fillStyle=f;g.save();g.translate(x+a,y+b2);g.rotate(Math.atan2(cy-p.y,cx-p.x));g.scale(1+.45*v,1-.25*v);g.beginPath();g.arc(0,0,14+26*u,0,TAU);g.fill();g.restore();if(u<.75){neck(p.x+a,p.y+b2,9*(1-u),x+a,y+b2,16,3*(1-u));g.fill()}}return}
  if(phase==='drain'){const u=cl(pt/.4,0,1),q=sm(u);if(u>=1){phase='gone';return}const p=to||{x:cx,y:-90},W=mix(w.x,30,Math.min(1,u*1.9)),H=mix(h.x,30,Math.min(1,u*1.6)),x=mix(cx,p.x,q*q),y=mix(cy,p.y,q*q);for(const[f,a]of[[back,9*(1-u)],[fill,0]]){const P=[];for(let i=0;i<N;i++){const r=outline(i/N,W,H,40,0);P.push([r[0]+x-W/2+Math.sin(i*.9+t*30)*3*u,r[1]+y-H/2])}g.fillStyle=f;trace(P,a,a);g.fill()}return}
  if(phase==='gone')return;
  /* the drop itself */
  const W=Math.max(20,w.x),H=Math.max(20,h.x),X=cx-W/2,Y=cy-H/2,P=[],sp=calm?0:1;for(let i=0;i<N;i++){const[x,y,nx,ny]=outline(i/N,W,H,40,k),q=o[i].x+sp*(Math.sin(i*.62+t*2.3)*2.2+Math.sin(i*.31-t*1.5)*2)+(k>.3&&!calm&&Math.random()<.05?(Math.random()-.5)*16:0);P.push([X+x+nx*q,Y+y+ny*q])}
  lag.push(P);if(lag.length>6)lag.shift();const old=lag[0]; // the coloured shape behind is the same drop, a moment ago
  const fx=mix(20,64,cl(face.x,0,1.3)),fr=50*Math.max(0,face.x),fy=-8+(calm?0:Math.sin(t*2.1)*3),sway=calm?0:Math.sin(t*2.6)*16;
  for(const[f,Q,a,z]of[[back,old,8,10],[fill,P,0,0]]){g.fillStyle=f;trace(Q,a,z);g.fill();
    if(tail&&!b.small&&live&&k<.6&&pt>.1){const u=cl((pt-.1)/.3,0,1)*(1-k),bx=cl(tail.x,110,b.W-60),ex=mix(bx,tail.x,u),ey=mix(4,tail.y,u);neck(bx+a,8+z,26,ex+a*.5,ey+z*.5,1.5+2*u,5,sway);g.fill();g.beginPath();g.arc(ex+a*.5,ey+z*.5,4,0,TAU);g.fill()}
    if(fr>2&&!ink){g.beginPath();g.arc(fx+a,fy+z,fr,0,TAU);g.fill()}
    for(const d of drips){const u=cl(d.t/.42,0,1);if(u<=0)continue;const y=mix(b.H-14,d.y,sm(u)),r=d.r*(.4+.6*u);if(u<1||d.t<.62){const s=u<1?14*(1-u)+3:cl(1-(d.t-.42)/.2,0,1)*3;if(s>.4){neck(d.x+a,b.H-8+z,22*(1-u*.7),d.x+a,y+z,12*(1-u*.5)+2,s);g.fill()}}if(u<1){g.beginPath();g.arc(d.x+a,y+z,r,0,TAU);g.fill()}}}
  for(const d of drips)d.t+=real;
  if(fr>2&&!ink){g.fillStyle='#cfdaff';g.beginPath();g.arc(fx,fy,fr*.86,0,TAU);g.fill()}
  /* EyE: white between the lids, and a pupil wide enough to speak from */
  if(k>.35){const q=cl(open.x,0,1.15)*k,a=W*.47,l=H*.98*q;g.save();g.beginPath();g.moveTo(cx-a,cy);g.quadraticCurveTo(cx,cy-l,cx+a,cy);g.quadraticCurveTo(cx,cy+l,cx-a,cy);g.closePath();if(q>.06){g.fillStyle='#fff';g.fill();g.clip();const jx=calm?0:Math.sin(t*1.7)*10+(Math.random()<.06?(Math.random()-.5)*26:0),r=Math.min(H*.6,b.pr||110);g.fillStyle='#07070b';g.beginPath();g.ellipse(cx+jx*.3,cy,Math.min(r*1.5,W*.27),r,0,0,TAU);g.fill();if(!calm)for(let i=0;i<4;i++){const y=cy+(Math.random()-.5)*H;g.fillRect(cx-a+Math.random()*a*2,y,20+Math.random()*60,3)}}else{g.lineWidth=4;g.strokeStyle='#fff';g.beginPath();g.moveTo(cx-a,cy);g.lineTo(cx+a,cy);g.stroke()}g.restore()}
}
return{attach,pour,drain,frame,poke,squash,wordAt,drip,PAD,clear(){drips=[]},off(){phase='';if(g){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height)}},get phase(){return phase},get face(){return face.x},get eye(){return e?e.x:0}};
})();
