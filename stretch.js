/* Rubber edges for every scrolling area. Pull past the end (finger, wheel, or a flick that arrives fast) and the content gives:
     whole  everything stretches as one sheet and snaps back together
     split  items spread apart one by one, then return at different times
     mix    takes turns
   Finger scrolling is driven here instead of by the browser. A browser reports its own momentum late, so the edge would answer
   late too; this way the exact moment and the real speed of the impact are known, and the stretch starts inside the same frame.
   Uses the CSS translate/scale properties, so it never fights with transforms or entrance animations. */
const Stretch=(()=>{
const TAU=.5,areas=[],unpull=(y,m)=>{y=Math.min(Math.abs(y),m*.92);return y*m/(m-y)/.6},pull=(d,m)=>Math.sign(d)*m*(1-1/(Math.abs(d)*.6/m+1));let mode=()=>'mix',turn=0;
function area(el,o){ // o: x (horizontal), items() -> elements, parent(el) -> item that carries it, when() -> active?
  const a={el,o,it:[],hold:false,live:false,s:0,kind:'split',t:0,flick:0};areas.push(a);
  const pos=()=>o.x?el.scrollLeft:el.scrollTop,view=()=>o.x?el.clientWidth:el.clientHeight,end=()=>(o.x?el.scrollWidth:el.scrollHeight)-view();
  const active=()=>!o.when||o.when(),soft=()=>!window.CALM&&active();a.v=0;
  a.begin=side=>{ // measure once, at the start of a pull
    if(a.live&&a.side===side)return;a.settle();a.side=side;a.live=true;a.t=0;const m=mode();a.kind=m==='mix'?(turn++%2?'whole':'split'):m;
    const b=el.getBoundingClientRect(),L=view(),p0=o.x?b.left:b.top,list=o.items().filter(e=>e.offsetParent!==null||e.offsetWidth);
    a.L=L;a.cap=Math.min(o.x?84:150,L*.24);
    a.it=list.map(e=>{const q=e.getBoundingClientRect(),big=o.still&&o.still(e),c=(o.x?q.left+q.width/2:big?q.top:q.top+q.height/2)-p0,up=o.parent&&o.parent(e);return{e,c,up,big,x:0,v:0,u:Math.max(-.2,Math.min(1.2,c/L)),near:c>-L*.4&&c<L*1.4}}).filter(i=>(i.near||i.big)&&!(a.kind==='whole'&&i.up));
    // away from the pulled edge things travel further; the return starts next to the edge and ripples outward
    const far=i=>side>0?i.u:1-i.u;a.it.sort((p,q)=>far(p)-far(q)||p.e.compareDocumentPosition(q.e)&4&&-1||1);const n=a.it.length;
    a.it.forEach((i,k)=>{i.k=.12+.88*Math.max(0,Math.min(1,far(i)))+(o.x?0:(k%3)*.05);const free=o.x||i.e.matches('.tile,.sw,.sl');i.wait=k/n*(free?.06:.02)+(free?(k%3)*.012:0);i.w=14.5+(k*7%5)*1.5;if(i.big){i.k-=.05;i.wait=0;i.w=18}});
    for(const i of a.it){i.dad=i.up?a.it.find(q=>q.e===i.up):null;i.e.style.willChange='translate,scale'}
  };
  a.settle=()=>{for(const i of a.it){const s=i.e.style;s.translate=s.scale=s.transformOrigin=s.willChange=''}a.it=[];a.live=false;a.s=0;a.hold=false;a.wv=a.wx=0};
  a.free=()=>{if(!a.hold)return;a.hold=false;a.t=0;if(Math.abs(a.s)>26)window.tickSnd?.(.55);a.s=0};
  a.kick=(v,side)=>{ // hit the end at v px/s: the content keeps exactly that speed and the edge brakes it
    if(!soft())return;a.begin(side);a.hold=false;a.s=0;v=Math.max(-9000,Math.min(9000,v));a.wv=v;for(const i of a.it)i.v=v*i.k;a.t=9;a.flung=true;if(Math.abs(v)>900)window.tickSnd?.(.5)};
  const put=v=>{a.u=v;o.x?el.scrollLeft=v:el.scrollTop=v},shift=()=>a.kind==='whole'?a.wx||0:a.it.reduce((m,i)=>Math.abs(i.x/i.k)>Math.abs(m)?i.x/i.k:m,0)/1.25;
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
    if(a.hold){a.free();if(v*a.side>120&&e.type==='touchend'){const q=Math.max(-9000,Math.min(9000,v))*.85;a.wv=q;for(const i of a.it)i.v=q*i.k;a.t=9;a.flung=true}return} // let go while still moving outwards: the throw goes on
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
  for(const a of areas){if(a.v)a.glide(dt);if(!a.live)continue;a.t+=dt;let busy=a.hold;const n=Math.max(1,Math.ceil(dt/.003)),h=dt/n,X=a.o.x,near=1-Math.exp(-dt/.008),firm=x=>1+5*(x/a.cap)**2; // held: glued to the finger. free: the further out, the firmer
    if(a.kind==='whole'){ // one spring, one sheet
      a.wx??=0;a.wv??=0;const w=19,z=.36;if(a.hold){const x=a.wx;a.wx+=(a.s-x)*near;a.wv=(a.wx-x)/dt}else for(let q=0;q<n;q++){a.wv+=(-w*w*a.wx*firm(a.wx)-2*z*w*a.wv)*h;a.wx+=a.wv*h}
      const g=a.wx/a.L,from=a.side>0?0:a.L,sc=1+Math.abs(g)*1.0*(Math.sign(a.wx)===a.side?1:-.6),tk=1-(sc-1)*.22;
      for(const i of a.it){const m=((i.big?i.c+i.e.offsetHeight/2:i.c)-from)*(sc-1),th=i.big?1:tk;i.e.style.translate=X?`${m.toFixed(2)}px 0`:`0 ${m.toFixed(2)}px`;i.e.style.scale=X?`${sc.toFixed(4)} ${th.toFixed(4)}`:`${th.toFixed(4)} ${sc.toFixed(4)}`}
      if(Math.abs(a.wx)>.25||Math.abs(a.wv)>6)busy=true;
    }else{
      for(const i of a.it){const go=a.hold||a.t>i.wait,goal=a.hold?a.s*i.k*1.25:go?0:i.x,w=i.w,z=!go?1:i.big?.75:.46;
        if(a.hold){const x=i.x;i.x+=(goal-x)*near;i.v=(i.x-x)/dt}else for(let q=0;q<n;q++){i.v+=(w*w*(goal-i.x)*(go?firm(i.x):1)-2*z*w*i.v)*h;i.x+=i.v*h}
        if(!go||Math.abs(i.x)>.25||Math.abs(i.v)>6)busy=true}
      for(const i of a.it){const m=i.x-(i.dad?i.dad.x:0),k=i.big?0:Math.min(.16,Math.abs(i.v)/5200+(a.hold?Math.abs(i.x)/a.cap*.07:0)),A=1+k,B=1-k*.55;
        i.e.style.translate=X?`${m.toFixed(2)}px 0`:`0 ${m.toFixed(2)}px`;i.e.style.scale=X?`${A.toFixed(4)} ${B.toFixed(4)}`:`${B.toFixed(4)} ${A.toFixed(4)}`}
    }
    if(!busy)a.settle();
  }
}
return{area,step,areas,setMode:f=>mode=f};
})();
