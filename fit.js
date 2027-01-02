/* The window. Everything else asks here how big it is.
   Browsers disagree about that: on phones and tablets 100vh counts space that lies under the toolbars, a tab strip opens, a keyboard or a split screen comes and goes,
   and what was laid out for the taller window ends up below the edge. So the part that can truly be seen is measured, again and again, and the whole page lives in a box of that size.

   The box is also scaled as one piece. On a small or very low window the page is laid out for a roomier one and shrunk to fit; on a big monitor it is enlarged.
   Inside the box nothing knows about it: sizes, pointer positions and element rectangles are all handed out in the units of the box.

     View.W  View.H      size of the box, in its own units        View.dpr   real pixels per unit
     View.u              the scale                                View.mode('auto'|'small'|'big')
   CSS: var(--vh) and var(--vw) are a hundredth of the box. Media queries on width and height are answered for the box as well. A 'resize' event follows every change. */
const View=(()=>{
const root=document.documentElement,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),probe=document.createElement('div');probe.style.cssText='position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;visibility:hidden;pointer-events:none;z-index:-1';root.append(probe);
let u=1,W=0,H=0,rw=0,rh=0,mode='auto',busy=false;try{mode=JSON.parse(localStorage['zz.v1']).set.ui||'auto'}catch{}
const typing=()=>/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'');
/* the smallest of the answers is the one that can be seen */
function seen(){if(window.CLIP)return CLIP.box.map(n=>n*CLIP.u);const v=window.visualViewport,z=v?v.scale:1,w=[innerWidth,probe.clientWidth],h=[innerHeight,probe.clientHeight];if(v&&!typing()){w.push(v.width*z);h.push(v.height*z)}const lo=a=>Math.floor(Math.min(...a.filter(n=>n>40))+.02);return[lo(w),lo(h)]}
function scale(w,h){if(window.CLIP)return CLIP.u;const land=w>h*1.15&&w>=600,fit=land?Math.min(w/900,h/460):Math.min(w/360,h/560);let a=Math.min(1,fit);if(fit>1)a=Math.max(1,Math.min(land?w/1440:w/1000,land?h/860:h/1300));if(mode==='small')a*=.86;if(mode==='big')a=Math.min(a*1.16,Math.max(a,fit));return Math.round(cl(a,.4,3)*200)/200}
/* media queries that ask for a width or a height */
const asked=new WeakMap();function media(){for(const s of document.styleSheets){let R;try{R=s.cssRules}catch{continue}const go=L=>{for(const r of L)if(r.media&&r.cssRules){let q=asked.get(r);if(q===undefined){q=r.media.mediaText;if(!/(width|height)/.test(q))q=null;asked.set(r,q)}if(q){const ok=[...q.matchAll(/(min|max)-(width|height):\s*([\d.]+)px/g)].every(([,m,d,n])=>m==='min'?(d==='width'?W:H)>=+n:(d==='width'?W:H)<=+n),t=ok?'all':'not all';if(r.media.mediaText!==t)r.media.mediaText=t}go(r.cssRules)}};go(R)}}
function apply(force){const[w,h]=seen();if(!(w>0&&h>0))return false;const k=scale(w,h);if(!force&&w===rw&&h===rh&&k===u)return false;rw=w;rh=h;u=k;W=Math.round(w/u);H=Math.round(h/u);const s=root.style;s.setProperty('--W',w/u+'px');s.setProperty('--H',h/u+'px');s.setProperty('--vw',W/100+'px');s.setProperty('--vh',H/100+'px');s.setProperty('--u',u);media();return true}
/* the page itself must never be pushed aside */
const home=()=>{if((window.scrollY||window.scrollX)&&!typing())window.scrollTo(0,0);const b=document.body;if(b&&(b.scrollTop||b.scrollLeft))b.scrollTop=b.scrollLeft=0};
function check(){home();if(apply()){busy=true;dispatchEvent(new Event('resize'));busy=false}}
addEventListener('resize',()=>{if(!busy)apply()});const soon=()=>{check();for(const t of[80,300,700,1400])setTimeout(check,t)};
for(const e of['orientationchange','pageshow','focus'])addEventListener(e,soon);document.addEventListener('visibilitychange',soon);document.addEventListener('fullscreenchange',soon);if(window.visualViewport)for(const e of['resize','scroll'])visualViewport.addEventListener(e,check);if(window.ResizeObserver)new ResizeObserver(check).observe(probe);setInterval(check,600);
for(const e of['DOMContentLoaded','load'])addEventListener(e,()=>{media();soon()});
/* positions, as the box sees them */
const get=(P,n)=>{const d=P&&Object.getOwnPropertyDescriptor(P,n);if(d&&d.get)Object.defineProperty(P,n,{...d,get(){const v=d.get.call(this);return u===1?v:v/u}})};
for(const n of['clientX','clientY','pageX','pageY','x','y','movementX','movementY'])get(window.MouseEvent?.prototype,n);for(const n of['clientX','clientY','pageX','pageY'])get(window.Touch?.prototype,n);
const box=r=>u===1?r:new DOMRect(r.x/u,r.y/u,r.width/u,r.height/u);for(const P of[Element.prototype,Range.prototype]){const a=P.getBoundingClientRect,b=P.getClientRects;P.getBoundingClientRect=function(){return box(a.call(this))};P.getClientRects=function(){const l=b.call(this);return u===1?l:Array.from(l,box)}}
const at=document.elementFromPoint.bind(document);document.elementFromPoint=(x,y)=>at(x*u,y*u);
apply(true);
return{get W(){return W},get H(){return H},get u(){return u},get dpr(){return window.CLIP?CLIP.dpr:(devicePixelRatio||1)*u},mode(m){mode=m;check()},check}})();
