/* Mouse hover, in the game's own language. Original code; the starting ideas (radial fill, underline, icon nudge, float)
   come from browsing Ian Lunn's Hover.css.
     fill    a triangle opens where the pointer enters and gains sides until it covers the button; it leaves by the exit point
     lean    the control leans toward the pointer on a spring
     string  text links sit on a string that the pointer plucks
   Driven by pointer type, not by a media query: an iPad with a Bluetooth mouse or trackpad reports "mouse" (or "pen" for a
   hovering Pencil) even though the device itself says it has no hover. A finger gets the same
   springs on contact: the button gives way under it, follows it a little, and springs back past its size on release. */
const Hover=(()=>{
const NS='http://www.w3.org/2000/svg',FILL='.solid,.line,.pb,.chips button,#chs button,.tile',TEXT='.ph button,#movie,#movie2,#parts button',LEAN=FILL+','+TEXT+',#pau button,#sht button',ALL=LEAN+',.seg button,.kn,.kn-sw,.sw>span';
const live=new Map();let on=()=>true,enterTile=()=>{},leaveTile=()=>{},snd=()=>{},now=null,mx=0,my=0;
const svg=(host,cls)=>{const s=document.createElementNS(NS,'svg');s.setAttribute('class',cls);s.setAttribute('aria-hidden','true');s.append(document.createElementNS(NS,'path'));host.append(s);return s};
function state(el){let q=live.get(el);if(!q){q={el,x:0,y:0,vx:0,vy:0,s:1,vs:0,p:0,vp:0,in:false,down:false,cx:0,cy:0,rot:Math.random()*6,b:0,vb:0};live.set(el,q)}return q}
function place(q,e){const r=q.el.getBoundingClientRect();if(!r.width||!r.height)return; // hidden: keep the last good numbers
  q.w=r.width;q.h=r.height;q.px=Math.max(0,Math.min(r.width,e.clientX-r.left));q.py=Math.max(0,Math.min(r.height,e.clientY-r.top))}
/* how far this control may move or grow before an edge would cut it (scrolling rows, panels, the screen itself) */
function space(el){const r=el.getBoundingClientRect();let m=Math.min(r.left,r.top,View.W-r.right,View.H-r.bottom);
  for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(s.overflowX==='visible'&&s.overflowY==='visible')continue;const b=p.getBoundingClientRect();m=Math.min(m,r.left-b.left,r.top-b.top,b.right-r.right,b.bottom-r.bottom)}
  return Math.max(0,m)}
function reset(el){const q=live.get(el);live.delete(el);if(now===el)now=null;el.style.transform='';el.classList.remove('hv','hf');el.querySelector(':scope>.hfill')?.remove();if(el.id==='movie')el.querySelector(':scope>.hstr')?.remove();
  if(el.knob){el.knob.hov=0;el.knob.wake()}if(el.matches('.seg button'))el.parentElement.style.removeProperty('--lean');if(el.matches('.tile')&&!q?.touch)leaveTile()}
function enter(el,e){
  now=el;const fresh=!live.has(el),q=state(el);if(fresh)q.room=space(el);mx=e.clientX;my=e.clientY;place(q,e);if(q.px===undefined){q.w=q.h=1;q.px=q.py=.5}q.in=true;el.classList.add('hv');
  if(el.matches(FILL)&&el.getAttribute('aria-pressed')!=='true'){el.classList.add('hf');if(q.p<.02){q.cx=q.px;q.cy=q.py}}
  if(el.matches(TEXT)){q.vb+=Math.max(-900,Math.min(900,(e.movementY||4)*70));q.sx=q.px}
  if(el.knob){el.knob.hov=1;el.knob.wake()}
  if(el.matches('.seg button')){const s=el.parentElement,at=+getComputedStyle(s).getPropertyValue('--at'),i=[...s.querySelectorAll('button')].indexOf(el);s.style.setProperty('--lean',Math.sign(i-at)*7+'px')}
  if(el.matches('.tile')){snd(.9+(el.dataset.i%12)*.05);if(!q.touch)enterTile(+el.dataset.i)}else if(el.matches(LEAN))snd(.75);
}
function leave(el,e){
  if(now===el)now=null;const q=live.get(el);el.classList.remove('hv');
  if(q){q.in=false;q.down=false;if(e){place(q,e);q.cx=q.px;q.cy=q.py}if(el.matches(TEXT))q.vb+=((e&&e.movementY)||-4)*60}
  if(el.knob){el.knob.hov=0;el.knob.wake()}
  if(el.matches('.seg button'))el.parentElement.style.removeProperty('--lean');
  if(el.matches('.tile')&&!(q&&q.touch))leaveTile();if(q)q.touch=0;
}
const mouse=e=>(e.pointerType==='mouse'||e.pointerType==='pen')&&on()&&!window.CALM;
document.addEventListener('pointerover',e=>{if(!mouse(e))return;const el=e.target.closest?.(ALL)||null;if(el===now)return;if(now)leave(now,e);if(el)enter(el,e)});
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch'){const q=now&&live.get(now);if(!q||!q.touch)return;mx=e.clientX;my=e.clientY;if(Math.hypot(mx-q.x0,my-q.y0)>16)leave(now,e);else place(q,e);return}mx=e.clientX;my=e.clientY;if(!mouse(e))return;const el=e.target.closest?.(ALL)||null;if(el!==now){if(now)leave(now,e);if(el)enter(el,e);return}if(now){const q=live.get(now);if(q)place(q,e)}},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){if(now)leave(now);if(!on()||window.CALM)return;const el=e.target.closest?.(ALL);if(!el||el.knob)return;const q=state(el);q.touch=performance.now();q.x0=e.clientX;q.y0=e.clientY;q.down=true;enter(el,e);return}if(now){const q=live.get(now);if(q)q.down=true}});
const lift=e=>{if(e.pointerType!=='touch'||!now)return;const el=now,q=live.get(el);if(!q||!q.touch)return;setTimeout(()=>{if(now===el&&live.get(el)===q){leave(el);q.vs+=5.5}},e.type==='pointerup'?Math.max(0,140-(performance.now()-q.touch)):0)};document.addEventListener('pointerup',lift);document.addEventListener('pointercancel',lift);
document.addEventListener('pointerup',()=>{if(now){const q=live.get(now);if(q)q.down=false}});
document.documentElement.addEventListener('pointerleave',e=>{if(now)leave(now,e)});
let look=0;
function frame(dt){
  if(now&&!now.isConnected)now=null;
  if(now&&(look+=dt)>.15){look=0;const at=document.elementFromPoint(mx,my);if(!at||!now.contains(at))leave(now)}
  for(const [el,q] of live){
    if(!el.isConnected){live.delete(el);continue}
    if(!el.getClientRects().length){reset(el);continue}
    const n=Math.max(1,Math.ceil(dt/.005)),h=dt/n,lean=el.matches(LEAN),tile=el.classList.contains('tile'),reach=Math.min(tile?7:5,q.room*.6),grow=1+Math.max(0,q.room-reach)*2/Math.max(q.w||1,q.h||1);
    const tx=q.in&&lean?(q.px/q.w-.5)*2*reach:0,ty=q.in&&lean?(q.py/q.h-.5)*2*reach-(tile?Math.min(3,q.room*.3):0):0,ts=q.in&&lean?(q.down?(q.touch?.9:.94):Math.min(grow,tile?1.035:1.06)):1,fill=el.classList.contains('hf');
    for(let i=0;i<n;i++){q.vx+=(260*(tx-q.x)-19*q.vx)*h;q.x+=q.vx*h;q.vy+=(260*(ty-q.y)-19*q.vy)*h;q.y+=q.vy*h;q.vs+=(420*(ts-q.s)-20*q.vs)*h;q.s+=q.vs*h;
      const tp=q.in?1:0;q.vp+=((q.in?120:210)*(tp-q.p)-(q.in?22:29)*q.vp)*h;q.p+=q.vp*h;q.vb+=(-520*q.b-9*q.vb)*h;q.b+=q.vb*h}
    if(lean)el.style.transform=`translate(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px) scale(${q.s.toFixed(4)})`;
    if(fill){ // fractional polygon: 3.4 sides = a triangle whose fourth corner is 40% open
      let s=el.querySelector(':scope>.hfill');if(!s){s=svg(el,'hfill');const c=getComputedStyle(el),bw=parseFloat(c.borderTopWidth)||0,R=c.borderTopLeftRadius;s.style.clipPath=`inset(0 round ${R.endsWith('px')?Math.max(0,parseFloat(R)-bw)+'px':R})`} // the fill cuts itself round; some browsers forget to while the button moves
      const p=Math.max(0,q.p),R=Math.hypot(Math.max(q.cx,q.w-q.cx),Math.max(q.cy,q.h-q.cy)),m=3+11*p,r=R/Math.cos(Math.PI/Math.max(3,m))*1.05*p,a0=q.rot+(1-p)*2.2;let d='';
      for(let i=0;i<m-.001;i++){const a=i*2*Math.PI/m+a0;d+=(i?'L':'M')+(q.cx+Math.cos(a)*r).toFixed(1)+' '+(q.cy+Math.sin(a)*r).toFixed(1)}s.firstChild.setAttribute('d',d+'Z');
    }
    if(el.matches(TEXT)){let s=el.querySelector(':scope>.hstr');if(!s)s=svg(el,'hstr');const w=s.clientWidth||q.w,k=el.id==='movie'?Math.max(0,Math.min(1,q.p)):1,c=Math.max(0,Math.min(w,q.sx??w/2)),x0=c*(1-k),x1=c+(w-c)*k,b=Math.max(-9,Math.min(9,q.b));
      s.firstChild.setAttribute('d',`M${x0} 10Q${Math.max(x0,Math.min(x1,q.px??c))} ${10+b*2} ${x1} 10`);s.style.opacity=k>.02?1:0}
    if(!q.in&&Math.abs(q.x)+Math.abs(q.y)<.06&&Math.abs(q.s-1)<.001&&Math.abs(q.vx)+Math.abs(q.vy)<1&&q.p<.004&&Math.abs(q.b)<.05&&Math.abs(q.vb)<2){el.style.transform='';el.classList.remove('hf');el.querySelector(':scope>.hfill')?.remove();if(el.id==='movie')el.querySelector(':scope>.hstr')?.remove();live.delete(el)}
  }
}
return{frame,setup(o){on=o.on;enterTile=o.enter;leaveTile=o.leave;snd=o.snd},strings(){document.querySelectorAll('.ph button').forEach(b=>{if(!b.querySelector(':scope>.hstr'))svg(b,'hstr').firstChild.setAttribute('d',`M0 10H400`)})},clear(){if(now)leave(now)}};
})();
