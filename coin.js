/* A real coin: a disc with a thickness, turned in space by three angles and drawn as pure vector shapes.
   Seen straight on (no perspective) a disc is always an ellipse, so the outline is exact at any size. Two flat tones only:
   the face and the dark edge. The front is the slot the game always had; the back carries the gem.
   Coins in the maze (plain) turn upright and show the slot on both sides; only the interface tumbles. */
const Coin=(()=>{
const TH=.36,TAU=Math.PI*2; // thickness in radii
function geo(yaw,pit,rol,r,plain){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),cr=Math.cos(rol),sr=Math.sin(rol),R=(a,b)=>[(a*cr-b*sr)*r,(a*sr+b*cr)*r];
  const u=R(cy,sy*sp),v=R(0,cp),n=R(sy,-cy*sp),nz=cy*cp,s=nz<0?-1:1,l=Math.hypot(n[0],n[1])/r,a=l>1e-4?Math.atan2(n[1],n[0]):0;
  return{u,v,front:plain||nz>=0,a,ry:r,rx:r*Math.abs(nz),fx:n[0]*TH/2*s,fy:n[1]*TH/2*s,wx:-Math.sin(a)*r,wy:Math.cos(a)*r}}
/* both faces' marks, as points on the face; [x,y] line, [cx,cy,x,y] rounded corner */
const W=.178,H=.51,Q=.15,SLOT=[[-W+Q,-H],[W-Q,-H],[W,-H,W,-H+Q],[W,H-Q],[W,H,W-Q,H],[-W+Q,H],[-W,H,-W,H-Q],[-W,-H+Q],[-W,-H,-W+Q,-H]],GEM=[[0,-.54],[.42,-.12],[0,.54],[-.42,-.12]];
/* on canvas: three passes over all coins, one fill each */
const edge=(c,X,Y,g)=>{const x0=X-g.fx,y0=Y-g.fy,x1=X+g.fx,y1=Y+g.fy;c.moveTo(x0+g.rx*Math.cos(g.a),y0+g.rx*Math.sin(g.a));c.ellipse(x0,y0,g.rx,g.ry,g.a,0,TAU);
  const q=[[x0+g.wx,y0+g.wy],[x0-g.wx,y0-g.wy],[x1-g.wx,y1-g.wy],[x1+g.wx,y1+g.wy]];if((q[1][0]-q[0][0])*(q[2][1]-q[1][1])-(q[1][1]-q[0][1])*(q[2][0]-q[1][0])<0)q.reverse();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()};
const face=(c,X,Y,g)=>{X+=g.fx;Y+=g.fy;c.moveTo(X+g.rx*Math.cos(g.a),Y+g.rx*Math.sin(g.a));c.ellipse(X,Y,g.rx,g.ry,g.a,0,TAU)};
const mark=(c,X,Y,g)=>{X+=g.fx;Y+=g.fy;const P=(a,b)=>[X+g.u[0]*a+g.v[0]*b,Y+g.u[1]*a+g.v[1]*b];(g.front?SLOT:GEM).forEach((p,i)=>p.length===4?c.quadraticCurveTo(...P(p[0],p[1]),...P(p[2],p[3])):i?c.lineTo(...P(...p)):c.moveTo(...P(...p)));c.closePath()};
/* the same three shapes as SVG paths */
const f=v=>+v.toFixed(2),pen=()=>{let d='';return{moveTo:(x,y)=>d+=`M${f(x)} ${f(y)}`,lineTo:(x,y)=>d+=`L${f(x)} ${f(y)}`,quadraticCurveTo:(a,b,x,y)=>d+=`Q${f(a)} ${f(b)} ${f(x)} ${f(y)}`,closePath:()=>d+='Z',ellipse(x,y,rx,ry,a){const X=Math.cos(a)*rx,Y=Math.sin(a)*rx,A=`A${Math.max(.01,f(rx))} ${f(ry)} ${f(a*57.29578)} 1 1 `;d+=A+`${f(x-X)} ${f(y-Y)}`+A+`${f(x+X)} ${f(y+Y)}Z`},get d(){return d}}};
const shapes=(y,p,r)=>{const g=geo(y,p,r,9);return[edge,face,mark].map(k=>{const c=pen();k(c,10,10,g);return c.d})};
const flat=shapes(0,0,0),svg=`<svg class="co" viewBox="0 0 20 20" aria-hidden="true">${['ed','fa','mk'].map((k,i)=>`<path class="${k}" d="${flat[i]}"/>`).join('')}</svg>`;

/* ---- the coins of the interface: each one does as it likes ---- */
const E={out:u=>1-(1-u)**3,io:u=>u<.5?4*u*u*u:1-(2-2*u)**3/2,lin:u=>u,back:u=>1+2.2*(u-1)**3+1.2*(u-1)**2},rnd=(a,b)=>a+Math.random()*(b-a),PI=Math.PI,sg=()=>Math.random()<.5?-1:1;
/* a move is [turn, nod, roll, seconds, easing]: turn is added, nod and roll are gone to */
const stay=(a,b)=>[0,null,null,rnd(a,b),'lin'];
const ACT=[
  ()=>[[TAU*sg(),0,0,rnd(.9,1.3),'out']], // one round
  ()=>[[TAU*sg()*2,0,0,rnd(1.5,2),'out']], // two
  ()=>[[PI*sg(),0,0,.65,'back'],stay(.8,2.2)], // show the other side
  ()=>{const s=sg();return[[.75*s,.3,-.12*s,.5,'back'],stay(.7,1.8),[-.75*s,0,0,.5,'back']]}, // lean and look
  ()=>{const s=sg();return[[1.1*s,.25,0,.4,'io'],stay(.35,.9),[(TAU-1.1)*s,0,0,1,'out']]}, // start, stop, go on
  ()=>{const s=sg(),r=rnd(2,4)|0;return[[TAU*r*s,.32,.2*s,r*1.5,'lin'],[PI*s,0,0,.8,'out']]}, // a slow stroll, ends on the other side
  ()=>[['flip',TAU*sg(),0,.95,'io']], // head over heels
  ()=>{const s=sg();return[[PI*s,.5,.45*s,.55,'io'],stay(.3,1),[PI*s,0,0,.6,'back']]}, // on the slant
  ()=>[[.5,0,0,.16,'io'],[-.9,0,0,.2,'io'],[.65,0,0,.18,'io'],[-.25,0,0,.2,'out']]]; // a shiver
/* a coin on a page that has been scrolled out of the picture does not turn */const eyes=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(L=>{for(const q of L)q.target._out=!q.isIntersecting},{rootMargin:'90px'});
const S=new WeakMap(),list=document.getElementsByClassName('co');
const mk=()=>({y:0,p:0,r:0,q:[stay(.2,2.4)],t:0,last:-1});
let busy=0; // only a few coins move at any time: calmer to look at, and far less to repaint
function go(s,dt){if(!s.q.length){if(busy>3&&list.length>5){s.q=[stay(.3,1.2)];s.t=0;return}let i;do i=Math.random()*ACT.length|0;while(i===s.last);s.last=i;s.y%=TAU;s.p%=TAU;s.q=[...ACT[i](),stay(.5,3)]}
  const m=s.q[0];if(!s.t)s.a=[s.y,s.p,s.r];s.t+=dt;const u=Math.min(1,s.t/m[3]),k=E[m[4]](u),[y,p,r]=s.a;
  if(m[0]==='flip')s.p=p+m[1]*k;else{s.y=y+m[0]*k;if(m[1]!==null){s.p=p+(m[1]-p)*k;s.r=r+(m[2]-r)*k}}
  if(u>=1){if(m[0]==='flip')s.p=p;s.q.shift();s.t=0}}
function frame(dt){const many=list.length>5;if(many&&(frame.odd=!frame.odd)){frame.dt=dt;return}if(many)dt+=frame.dt||0;busy=0;for(const e of list){const w=S.get(e.parentElement);if(w&&w.q[0]&&w.q[0][4]!=='lin')busy++}for(const e of list){if(eyes&&e._out===undefined){e._out=false;eyes.observe(e)}if(e._out)continue;const h=e.parentElement;if(e.closest('[hidden]'))continue;let s=S.get(h);if(!s)S.set(h,s=mk());if(s.f!==frame.n||!s.f){go(s,Math.min(dt,.05));s.f=frame.n}
    const key=f(s.y)+','+f(s.p)+','+f(s.r);if(e._k===key)continue;e._k=key;const d=e.dataset.k?Key.shapes(+e.dataset.k,s.y,s.p,s.r):shapes(s.y,s.p,s.r);for(let i=0;i<3;i++)e.children[i].setAttribute('d',d[i])}frame.n=(frame.n||1)+1}
/* money came in: a quick flick, unless it is already spinning from the last one */
function kick(h){const s=S.get(h);if(!s||s.k&&s.q[0]===s.k)return;s.y%=TAU;const to=Math.round((s.y+TAU)/TAU)*TAU-s.y;s.k=[to,0,0,.7,'out'];s.q=[s.k,stay(.5,2)];s.t=0}
return{geo,edge,face,mark,svg,frame,kick};
})();
