/* Text that is scaled instead of resized.
   Changing a font size (or the zoom of the canvas under it) makes the browser cut every glyph anew for each size, and the
   letters shiver as they snap to pixels. Here each label is cut once, at the largest size it needs, kept as a picture, and
   only that picture is scaled. A label keeps its picture while it pumps, so the beat never causes a new cut. */
const Txt=(()=>{
const memo=new Map(),STEP=[24,36,54,80,120,180,270,400,560],num=/([\d.]+)px/;let made=0;
document.fonts?.addEventListener?.('loadingdone',()=>memo.clear()); // cut again once the real fonts are in
function cut(str,font,px,size,col,base,line,lc){
  const f=font.replace(num,size+'px'),c=document.createElement('canvas'),g=c.getContext('2d'),k=size/px;g.font=f;const w=g.measureText(str).width,pad=Math.ceil(size*.28+line*k);
  c.width=Math.max(1,Math.ceil(w)+2*pad);c.height=Math.ceil(size*2.6+line*k*2);g.font=f;g.textAlign='left';g.textBaseline=base;
  if(line){g.lineJoin='round';g.lineWidth=line*k;g.strokeStyle=lc;g.strokeText(str,pad,c.height/2)}g.fillStyle=col;g.fillText(str,pad,c.height/2);made++;return{c,w,pad,size}}
/* same place and look as ctx.fillText(str,x,y); s scales it about (x,y), line/lc add an outline */
function draw(ctx,str,x,y,s=1,line=0,lc=''){
  str=String(str);if(!str||s<=0)return;const font=ctx.font,px=parseFloat(num.exec(font)[1]),m=ctx.getTransform(),need=px*s*Math.hypot(m.a,m.b);if(need<1)return;
  let col=ctx.fillStyle,al=1;const q=/^rgba\((\d+), ?(\d+), ?(\d+), ?([\d.]+)\)$/.exec(col);if(q){al=+q[4];col='#'+[1,2,3].map(i=>(+q[i]).toString(16).padStart(2,'0')).join('')}if(al<=0)return;
  if(col[0]==='#')col='#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(col.slice(i,i+2),16)/8)*8).toString(16).padStart(2,'0')).join(''); // a colour that is fading passes through a few steps, not a new cut per frame
  const key=str+'|'+font+'|'+ctx.textBaseline+'|'+col+'|'+line+lc;let e=memo.get(key);
  if(!e||e.size<need*.94&&e.size<560||e.size>need*4.5){const size=STEP.find(v=>v>=need*1.18)||560;if(!e||e.size!==size){e=cut(str,font,px,size,col,ctx.textBaseline,line,lc);memo.delete(key);memo.set(key,e);if(memo.size>140)memo.delete(memo.keys().next().value)}}
  const k=px*s/e.size,al0=ctx.textAlign,ox=al0==='center'?e.w/2:al0==='right'||al0==='end'?e.w:0,ga=ctx.globalAlpha;ctx.globalAlpha=ga*al;ctx.imageSmoothingQuality='high';
  ctx.drawImage(e.c,x-(ox+e.pad)*k,y-e.c.height/2*k,e.c.width*k,e.c.height*k);ctx.globalAlpha=ga}
return Object.defineProperty(draw,'made',{get:()=>made});
})();
