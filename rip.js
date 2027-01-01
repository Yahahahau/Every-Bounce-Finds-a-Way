/* Page elements that come onto the screen the way a broken picture does: in rows that lie in the wrong place, and fall into it one after another.
     Rip.show([element, ...], {d: seconds, ink: [colours for the rubbish in between], cell: size of a pixel})
   Every element is cut with the same cuts the desktop uses (tear.js). The rows that already lie right are the element itself, so there is no moment
   at which a picture of it is exchanged for the real one; only the rows that are still lost are shown by copies. */
const Rip=(()=>{
let run=null;const COPIES=5,pad=34,LOOK=['','','invert(1)','brightness(1.9) saturate(2.4)','contrast(1.6) hue-rotate(160deg)'];
function stop(){if(!run)return;const r=run;run=null;cancelAnimationFrame(r.id);for(const e of r.l){e.q.style.clipPath=e.was;for(const c of e.c)c.remove()}r.cv.remove()}
function show(els,o={}){stop();if(typeof Tear==='undefined')return;const d=o.d||1.2,cell=o.cell||4,l=[];
  for(const q of els){if(!q||q.hidden)continue;const b=q.getBoundingClientRect();if(b.width<4||b.height<4)continue;const c=[];for(let i=0;i<COPIES;i++){const k=q.cloneNode(true);k.setAttribute('aria-hidden','true');k.inert=true;k.style.pointerEvents='none';k.style.animation='none';k.style.transition='none';k.style.filter=LOOK[i];k.style.clipPath='inset(50%)';c.push(k)}l.push({q,b,c,was:q.style.clipPath,rows:null})}
  if(!l.length)return;for(const e of l)for(const k of e.c)e.q.parentElement.append(k);
  const cv=document.createElement('canvas'),z=cell,W=Math.ceil(innerWidth/z),H=Math.ceil(innerHeight/z);cv.width=W;cv.height=H;cv.setAttribute('aria-hidden','true');cv.style.cssText=`position:fixed;left:0;top:0;width:${W*z}px;height:${H*z}px;z-index:7;pointer-events:none;image-rendering:pixelated`;document.body.append(cv);
  run={l,cv,g:cv.getContext('2d'),t:0,d,z,ink:o.ink||['#000','#fff'],last:0,next:0,n:0,id:0,sound:o.sound};step(run,0)}
/* the cuts of one element: rows of unequal height, each broken into bursts, each with the moment at which it finds home */
function cuts(r,e,n){const R=Tear.rng(n*7919+e.b.width|0),out=[];let y=-6;const hh=e.b.height+12;let slip=0;while(y<hh){const h=Math.min(hh-y,Tear.thick(R,1.5)+1);if(R()<.3)slip=(R()*2-1);/* from the middle outwards, but never in order */const mid=Math.abs((y+h/2)/hh-.5)*.5;out.push({y,h,at:Math.min(.88,.08+mid+R()*.52),s:slip,r:R(),c:R()*COPIES|0,a:R(),w:.18+R()*.82});y+=h}return out}
function step(r,now){if(run!==r)return;r.id=requestAnimationFrame(t=>step(r,t));tick(r,r.last?Math.min(.05,(now-r.last)/1000):0);r.last=now||.001}
function tick(r,dt){r.t+=dt;if(r.t>=r.d){stop();return}if(r.t<r.next)return;/* it moves in steps, and the steps are not even */r.next=r.t+.026+.05*Math.random()**2;r.n++;const u=r.t/r.d,g=r.g,z=r.z;g.clearRect(0,0,r.cv.width,r.cv.height);
  if(r.sound&&u<.82&&r.n%2)r.sound(u);
  for(const e of r.l){if(!e.rows||Math.random()<.22*(1-u))e.rows=cuts(r,e,r.n);const home=[],far=Array.from({length:COPIES},()=>[]),W=e.b.width,am=(1-u)**1.25;
    /* the same rows slip together: every copy has one place on this step */const dx=e.c.map((_,i)=>Math.round((Math.random()*2-1)*(W*.42*am+10)/8)*8),dy=e.c.map(()=>Math.random()<.18?Math.round((Math.random()*2-1)*26*am/4)*4:0);
    for(const q of e.rows){const k=q.at;if(u>k||Math.random()<u*.25){/* now and then one is lost again */if(u<.9&&Math.random()<.1*(1-u)+.02)far[q.c].push([-4,q.y,W+8,q.h]);else home.push([-pad,q.y,W+pad*2,q.h])}else if(u>k-.6&&q.a<.45+u){const w=q.a<.45?W*q.w:W+8,x=w<W?Math.floor(q.r*(W-w)/18)*18:-4;far[q.c].push([x,q.y,w,q.h])}}
    const path=A=>A.length?`path('${A.map(([x,y,w,h])=>`M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}z`).join('')}')`:'inset(50%)';
    e.q.style.clipPath=path(home);e.c.forEach((c,i)=>{c.style.clipPath=path(far[i]);c.style.translate=`${dx[i]}px ${dy[i]}px`});
    /* what was in the memory before: big pixels, runs of one colour, lines of dots */const b=e.b,n=Math.round((1-u)**1.4*Math.min(90,W*b.height/420))+2;for(let i=0;i<n;i++){const q=Math.random(),X=(b.x-24+Math.random()*(W+48))/z|0,Y=(b.y-6+Math.random()*(b.height+12))/z|0,w=1+Math.random()**3*22*(1-u*.5)|0;g.fillStyle=r.ink[Math.random()*r.ink.length|0];if(q<.55)g.fillRect(X,Y,w,1);else if(q<.8)for(let j=0;j<w*2;j+=2)g.fillRect(X+j,Y,1,1);else if(q<.93)g.fillRect(X,Y,1+w/4|0,1+Math.random()*3|0);else g.fillRect(X,Y,1,1+Math.random()*12*(1-u)|0)}
    /* and the whole row that is being written right now */if(Math.random()<.5*(1-u)){const Y=(b.y+Math.random()*b.height)/z|0;g.fillStyle=r.ink[0];g.fillRect((b.x-60)/z|0,Y,(W+120)/z|0,1)}}}
return{show,stop,/* for tests: move on without waiting */step(dt){if(run)tick(run,dt)},get on(){return!!run}}})();
