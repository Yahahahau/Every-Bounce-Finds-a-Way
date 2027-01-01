/* Rubber edges for every scrolling area. Pull past the end (finger, wheel, or a flick that arrives fast) and the content gives:
     whole  everything stretches as one sheet
     split  every item hangs on a spring of its own and comes after
     mix    between the two
   What is on the page is a piece of jelly that is held at the edge. It swings in four ways at once, one long and three short, so a push runs through it, comes back and
   runs again until it is used up. Each of the four is worked out exactly for any length of time: a picture that comes late changes nothing, and nothing can shake itself to pieces.
   Finger scrolling is driven here instead of by the browser. A browser reports its own momentum late, so the edge would answer
   late too; this way the exact moment and the real speed of the impact are known, and the stretch starts inside the same frame.
   Uses the CSS translate/scale properties, so it never fights with transforms or entrance animations. */
const Stretch=(()=>{
const TAU=.5,areas=[],unpull=(y,m)=>{y=Math.min(Math.abs(y),m*.92);return y*m/(m-y)/.6},pull=(d,m)=>Math.sign(d)*m*(1-1/(Math.abs(d)*.6/m+1));let mode=()=>'mix';
/* how fast each way of swinging is, how quickly it dies, its share of a blow, and how much of it is felt when the finger changes its speed */const WAY=[[12.5,.27,1.27,0],[27,.135,.5,.3],[43,.11,.3,.17],[60,.1,.2,.1]];
/* a spring, h seconds later, exactly */const swing=(q,to,w,z,h)=>{const e=Math.exp(-z*w*h),d=w*Math.sqrt(1-z*z),c=Math.cos(d*h),s=Math.sin(d*h)/d,x=q.x-to,v=q.v;q.x=to+e*(x*c+(v+z*w*x)*s);q.v=e*(v*c-(z*w*v+w*w*x)*s)};
function area(el,o){ // o: x (horizontal), items() -> elements, parent(el) -> item that carries it, when() -> active?
  const a={el,o,q:WAY.map(()=>({x:0,v:0})),it:[],hold:false,live:false,s:0,kind:'split',t:0,flick:0};areas.push(a);
  const pos=()=>o.x?el.scrollLeft:el.scrollTop,view=()=>o.x?el.clientWidth:el.clientHeight,end=()=>(o.x?el.scrollWidth:el.scrollHeight)-view();
  const active=()=>!o.when||o.when(),soft=()=>!window.CALM&&active();a.v=0;
  a.begin=side=>{ // measure once, at the start of a pull
    if(a.live&&a.side===side)return;a.settle();a.side=side;a.live=true;a.t=0;const m=mode();a.kind=m;for(const q of a.q)q.x=q.v=0;a.sv=0;
    const b=el.getBoundingClientRect(),L=view(),p0=o.x?b.left:b.top,list=o.items().filter(e=>e.offsetParent!==null||e.offsetWidth);
    a.L=L;a.cap=Math.min(o.x?84:150,L*.24);
    a.it=list.map(e=>{const q=e.getBoundingClientRect(),big=o.still&&o.still(e),c=(o.x?q.left+q.width/2:big?q.top:q.top+q.height/2)-p0,up=o.parent&&o.parent(e);return{e,c,up,big,h:Math.max(8,o.x?q.width:q.height),x:0,v:0,u:Math.max(-.2,Math.min(1.2,c/L)),near:c>-L*.4&&c<L*1.4}}).filter(i=>(i.near||i.big)&&!(a.kind==='whole'&&i.up));
    // away from the pulled edge things travel further; the return starts next to the edge and ripples outward
    const far=i=>side>0?i.u:1-i.u;a.it.sort((p,q)=>far(p)-far(q)||p.e.compareDocumentPosition(q.e)&4&&-1||1);const n=a.it.length;
    a.it.forEach((i,k)=>{i.f=Math.max(0,Math.min(1.15,far(i)));i.w=i.big?60:a.kind==='split'?30+(k*7%5)*2.2:44+(k*7%5)*3;i.z=i.big?.9:a.kind==='split'?.42:.55});
    for(const i of a.it){i.dad=i.up?a.it.find(q=>q.e===i.up):null;i.e.style.willChange='translate,scale'}
  };
  a.settle=()=>{for(const i of a.it){const s=i.e.style;s.translate=s.scale=s.transformOrigin=s.willChange=''}a.it=[];a.live=false;a.s=0;a.hold=false;for(const q of a.q)q.x=q.v=0;o.feel?.(0,0,0)};
  /* a blow: all of it moves at v, and the edge holds on */a.blow=v=>{const m=a.cap*13.5,e=v/(1+Math.abs(v)/m);a.q.forEach((q,n)=>q.v+=e*WAY[n][2]);a.t=9;a.flung=true;o.feel?.(a.q[0].x,a.q[0].v,a.side,e)};
  a.free=()=>{if(!a.hold)return;a.hold=false;a.t=0;if(Math.abs(a.s)>26)window.tickSnd?.(.55);a.s=0};
  a.kick=(v,side)=>{ // hit the end at v px/s: the content keeps exactly that speed and the edge brakes it
    if(!soft())return;a.begin(side);a.hold=false;a.s=0;v=Math.max(-9000,Math.min(9000,v));a.blow(v);if(Math.abs(v)>900)window.tickSnd?.(.5)};
  const put=v=>{a.u=v;o.x?el.scrollLeft=v:el.scrollTop=v},shift=()=>a.q[0].x;
  a.glide=dt=>{ // momentum after the finger has left
    if(Math.abs(pos()-a.u)>2){a.v=0;return} // someone else moved it
    const k=Math.exp(-dt/TAU),to=a.u+a.v*TAU*(1-k),edge=to<0?0:to>a.E?a.E:-1;
    if(edge>=0){const v=a.v-(edge-a.u)/TAU;a.v=0;put(edge);a.kick(-v,edge?-1:1);return}
    put(to);a.v*=k;if(Math.abs(a.v)<14)a.v=0};
  /* finger */
  let sx,sy,ax=0,c0,u0,log=[],stop=false;el.style.touchAction='pinch-zoom';
  const at=e=>o.x?e.touches[0].clientX:e.touches[0].clientY;
  el.addEventListener('touchstart',e=>{if(e.touches.length>1){ax=3;a.free();return}sx=e.touches[0].clientX;sy=e.touches[0].clientY;ax=0;log=[[e.timeStamp,at(e)]];stop=Math.abs(a.v)>40;a.v=0},{passive:true});
  el.addEventListener('touchmove',e=>{
    if(!active()||e.touches.length>1||ax===3)return;const q=e.touches[0],dx=q.clientX-sx,dy=q.clientY-sy,c=at(e);
    if(!ax){if(Math.hypot(dx,dy)<5)return;ax=Math.abs(dx)>Math.abs(dy)?1:2;if(ax!==(o.x?1:2))return;
      const kn=e.target.closest?.('.kn');if(kn&&!o.x)kn.dispatchEvent(new PointerEvent('pointercancel')); // scrolling, not sliding
      c0=c-Math.sign(c-(o.x?sx:sy))*Math.min(4,Math.abs(c-(o.x?sx:sy)));if(!a.live)a.E=Math.max(0,end());u0=pos();if(a.live){const y=shift();if(y*a.side>0)u0-=a.side*unpull(y,a.cap)}} // caught mid-stretch: carry on from there
    if(ax!==(o.x?1:2))return;if(e.cancelable)e.preventDefault();stop=true;
    log.push([e.timeStamp,c]);while(log.length>2&&e.timeStamp-log[0][0]>70)log.shift();
    const u=u0-(c-c0),side=u<0?1:u>a.E?-1:0;put(Math.max(0,Math.min(a.E,u)));
    if(!side||!soft()){a.free();return}
    a.begin(side);a.hold=true;a.flung=false;a.s=pull(side>0?-u:a.E-u,a.cap);
  },{passive:false});
  const lift=e=>{if(e.touches.length)return;const mine=ax===(o.x?1:2);ax=0;if(!mine)return;const n=log.length,A=log[0],B=log[n-1],v=n>1&&e.timeStamp-B[0]<60&&B[0]>A[0]?(B[1]-A[1])/(B[0]-A[0])*1000:0;
    if(a.hold){a.free();if(v*a.side>120&&e.type==='touchend'){for(const q of a.q)q.v=0;a.blow(Math.max(-9000,Math.min(9000,v))*.7)}return} // let go while still moving outwards: the throw goes on
    if(a.E<1||e.type==='touchcancel')return;if(Math.abs(v)>50){a.v=-v;a.u=pos()}};
  el.addEventListener('touchend',lift,{passive:true});el.addEventListener('touchcancel',lift,{passive:true});
  /* a tap that stopped the glide, or ended a drag, must not press what lies under it */
  el.addEventListener('click',e=>{if(stop&&e.detail){stop=false;e.preventDefault();e.stopPropagation()}},true);el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')stop=false},true);
  /* mouse wheel and trackpad scroll natively: use the speed at which the content ran into the end */
  let lp=0,lt=0,sp=0,quiet=false,lw=0,ld=0;
  el.addEventListener('scroll',()=>{const n=performance.now(),p=pos(),dt=n-lt;if(dt>0&&dt<80)sp=sp*.3+(p-lp)/dt*.7;else sp=0;lp=p;lt=n;
    if(a.v||a.live||!soft()||n-(a.user||-1e9)>400)return;const E=end();if(Math.abs(sp)>.35&&E>4&&(p<=0&&sp<0||p>=E-1&&sp>0)){a.kick(-sp*1000,sp<0?1:-1);quiet=true;sp=0}},{passive:true});
  /* wheel and trackpad */
  let wt;el.addEventListener('wheel',e=>{if(!soft())return;const n=performance.now();a.user=n;const d=o.x?(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:0):e.deltaY;if(!d)return;const p=pos(),E=a.end??end();
    const push=n-lw>110||Math.abs(d)>ld*1.7+6;lw=n;ld=Math.abs(d);if(quiet&&!push||a.flung&&a.live)return;quiet=false; // the tail of a flick is not a new push
if(!(d<0&&p<=0||d>0&&p>=E-1))return;const side=d<0?1:-1;if(!a.hold){a.end=E;a.begin(side);a.hold=true;a.flung=false;a.acc=0}if(side!==a.side)return;
    a.acc-=d*.45;a.s=pull(a.acc,a.cap);clearTimeout(wt);wt=setTimeout(()=>{a.end=undefined;a.free()},70)},{passive:true});
  return a;
}
function step(dt){
  for(const a of areas){if(a.v)a.glide(dt);if(!a.live)continue;a.t+=dt;let busy=a.hold;const Q=a.q,X=a.o.x,L=a.L,sd=a.side;
    if(a.hold){/* glued to the finger, and every change of its speed shakes the rest */const q=Q[0],x=q.x;q.x+=(a.s-x)*(1-Math.exp(-dt/.009));const v=(q.x-x)/Math.max(dt,.004);q.v+=(v-q.v)*(1-Math.exp(-dt/.03));const dv=q.v-a.sv;a.sv=q.v;for(let n=1;n<4;n++){Q[n].v-=Math.max(-700,Math.min(700,dv))*WAY[n][3];swing(Q[n],0,WAY[n][0],WAY[n][1]*1.5,dt)}}
    else Q.forEach((q,n)=>{swing(q,0,WAY[n][0],WAY[n][1],dt);if(Math.abs(q.x)>.1||Math.abs(q.v)>3)busy=true});
    a.o.feel?.(Q[0].x,Q[0].v,sd);
    /* where a place f from the edge (0) to the far end (1) is now, and how much it is pulled apart there */
    const deep=a.kind==='split'?.55:a.kind==='whole'?1:.8;
    /* looked at along both of its edges, so that two neighbours never slide over each other */const at=c=>{const u=c/L,f=Math.max(0,Math.min(1,sd>0?u:1-u));let d=.1*Q[0].x*(1-f);for(let n=0;n<4;n++)d+=Q[n].x*Math.sin((n+.5)*Math.PI*f);return d};
    for(const i of a.it){const p=at(i.c-(i.big?0:i.h/2)),r=at(i.c+(i.big?0:i.h/2)),d=(p+r)/2;let e=(r-p)/i.h;if(e>0)e*=deep;
      if(a.kind==='whole'){i.x=d;i.v=0}else{/* it hangs on its place by a spring of its own */swing(i,d,i.w,i.z,dt);if(Math.abs(i.x)>.1||Math.abs(i.v)>3)busy=true}i.e1=Math.max(-.3,Math.min(.24,e))}
    for(const i of a.it){const m=i.x-(i.dad?i.dad.x:0),k=i.big?0:i.e1+(a.kind==='whole'?0:Math.min(.07,4/i.h,Math.abs(i.v)/9000)),A=1+k,B=1-k*.35,s=i.e.style;
      s.translate=X?`${m.toFixed(2)}px 0`:`0 ${m.toFixed(2)}px`;s.scale=X?`${A.toFixed(4)} ${B.toFixed(4)}`:`${B.toFixed(4)} ${A.toFixed(4)}`}
    if(!busy)a.settle();
  }
}
return{area,step,areas,setMode:f=>mode=f};
})();
