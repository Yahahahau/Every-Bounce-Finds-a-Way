/* iOS-style continuous corners on every browser.
   Curve: Figma/iOS corner smoothing as written in cornerKit (github.com/bejarcode/cornerKit, MIT, (c) 2025 cornerKit Contributors),
   reworked for this game's moving UI:
     native  Chrome, Edge, Android: CSS corner-shape, so borders, shadows and focus rings follow by themselves
     clip    Safari, iPad, Firefox: clip-path from the same curve, redrawn only when an element's size changes
     round   anything older keeps plain border-radius
   Differences from the library: elements get no extra children and no !important colours (hover fills and colour changes keep
   working), each corner may have its own radius, thin outlines are a ring cut from the same curve, and in a tight space the
   smoothing eases off instead of bending the arc. */
const Corner=(()=>{
/* everything with corners. PILL: fully round ends, eased the way a capsule is on iOS. LIFT: things with a hard shadow, whose body and shadow are both drawn from the curve */
const S=.6,CARD='.solid,.line,.tile,#pv,#shp,.dyh,.seg,.seg>i,#np,.cov,.flag,#info,#shg button,#parts,#parts .pill,#chs button,#svb,#sdb,#svd .sb,#svi,.toc button,.ck button,.nt,.ch6 button,.ch6 img,.ch6.rm b,.th12>div,.tabs2 button,#book kbd,#core .cc,#core .he',
 PILL='#total,#cash,#films button,#svt,#sdt,#svp,#svx button,.chips button,.dyw button,#pow,#core em,#tale .skp,#talk b,#talk .ask button,#talk .skp,.np2,.try,.sw2,.lst button,.soon,.go2,.tip,#bk2,.tl b,.ch6 b:not(.rm b),#tale .go',LIFT='#core .cc,#tale .go,#talk .ask button',SEL=CARD+','+PILL,root=document.documentElement,sup=v=>{try{return CSS.supports(...v)}catch{return false}};
const mode=window.CORNER||(sup(['corner-shape','superellipse(1.78)'])?'native':window.ResizeObserver&&(sup(['clip-path','path("M0 0L9 0L9 9Z")'])||(()=>{const d=document.createElement('i');d.style.clipPath='path("M0 0L9 0L9 9Z")';return!!d.style.clipPath})())?'clip':'round');
root.classList.add('ck-'+mode);
/* one rule for all of them, so nothing can be forgotten in a style sheet */
if(mode==='native'){const st=document.createElement('style');st.textContent=`:is(${CARD}):not(#np):not(.tabs2 button):not(#core .he){corner-shape:superellipse(1.78)!important;border-radius:calc(var(--rr)*1.6)!important}.tabs2 button{corner-shape:superellipse(1.78);border-radius:calc(17px*1.6) calc(17px*1.6) 0 0!important}#core .he{corner-shape:superellipse(1.78);border-radius:64px 64px 0 0!important}#core.wide .he{border-radius:64px 0 0 64px!important}:is(${PILL}){corner-shape:superellipse(1.18)!important;border-radius:999px!important}`;document.head.append(st)}
const f=v=>+v.toFixed(2),rad=d=>d*Math.PI/180;
function corner(r,room){ // lengths along one corner
  if(r>=900)return{cap:room};r=Math.min(r,room);if(r<=0)return null;const s=Math.max(0,Math.min(S,room/r-1)),p=(1+s)*r,arc=Math.sin(rad(45*(1-s)))*r*Math.SQRT2,t=r*Math.tan(rad(22.5*s)),c=t*Math.cos(rad(45*s)),d=c*Math.tan(rad(45*s)),b=(p-arc-c-d)/3;
  return{r,p,arc,c,d,b,a:2*b}}
const memo=new Map();
function path(w,h,R,o=0){ // R = [top left, top right, bottom right, bottom left], o = inset
  const key=[f(w),f(h),R,o].join();let s=memo.get(key);if(s)return s;const W=w-2*o,H=h-2*o,room=Math.min(W,H)/2,q=R.map(r=>corner(r-o,room));s='';
  // the same corner turned by 90 degrees each time: u runs along the edge, v into the shape
  const at=[[W,0,1,0],[W,H,0,1],[0,H,-1,0],[0,0,0,-1]];
  [q[1],q[2],q[3],q[0]].forEach((k,i)=>{const [X,Y,ux,uy]=at[i],P=(u,v)=>`${f(o+X+ux*u-uy*v)} ${f(o+Y+uy*u+ux*v)}`,L=i?'L':'M';if(!k){s+=L+P(0,0);return}
    if(k.cap){const c=k.cap,h=c*(1-.64);s+=`${L}${P(-c,0)}C${P(-h,0)} ${P(0,h)} ${P(0,c)}`;return}
    const{r,p,arc,c,d,b,a}=k,x1=-p+a+b+c;s+=`${L}${P(-p,0)}C${P(-p+a,0)} ${P(-p+a+b,0)} ${P(x1,d)}A${f(r)} ${f(r)} 0 0 1 ${P(x1+arc,d+arc)}C${P(0,d+arc+c)} ${P(0,d+arc+b+c)} ${P(0,p)}`});
  s+='Z';if(memo.size>400)memo.clear();memo.set(key,s);return s}
function paint(e,w,h){const cs=getComputedStyle(e),lift=e.matches(LIFT);if(!lift&&cs.boxShadow!=='none'&&cs.boxShadow.split(/,(?![^(]*\))/).some(s=>!s.includes('inset')))return;const v=(e.matches(PILL)?'999':cs.getPropertyValue('--rr')).trim().split(/\s+/).map(parseFloat),R=v.length===4?v:[v[0],v[0],v[0],v[0]];if(!(w>1&&h>1)||R.some(isNaN))return;const s=path(w,h,R);if(lift){e.style.setProperty('--cp',`path("${s}")`);return}
  e.style.clipPath=`path("${s}")`;if(e.matches('.line'))e.style.setProperty('--ring',`path(evenodd,"${s}${path(w,h,R,1.5)}")`)}
if(mode==='clip'){
  const ro=new ResizeObserver(L=>{for(const{target:e,borderBoxSize:b}of L){if(!e.isConnected){ro.unobserve(e);continue}const q=b&&(b[0]||b);q?paint(e,q.inlineSize,q.blockSize):paint(e,e.offsetWidth,e.offsetHeight)}});
  const add=n=>{if(n.nodeType!==1)return;if(n.matches(SEL))ro.observe(n);if(n.firstElementChild)n.querySelectorAll(SEL).forEach(e=>ro.observe(e))};
  add(root);new MutationObserver(L=>{for(const m of L)m.addedNodes.forEach(add)}).observe(root,{childList:true,subtree:true});
}
/* top edge of the sheets: the same corner as a height profile, dense where it is steep */
const K=3.43,R=38,lip=Array.from({length:19},(_,i)=>{const a=i/18*Math.PI/2;return[R*(1-Math.pow(Math.cos(a),2/K)),R*(1-Math.pow(Math.sin(a),2/K))]});
/* for a picture of an element (leaf.js) */const radii=e=>{if(!e.matches(SEL))return null;if(e.matches(PILL))return[999,999,999,999];const v=getComputedStyle(e).getPropertyValue('--rr').trim().split(/\s+/).map(parseFloat);return v.some(isNaN)?null:v.length===4?v:[v[0],v[0],v[0],v[0]]};
return{mode,path,lip,R,radii,CARD,PILL,LIFT};
})();
