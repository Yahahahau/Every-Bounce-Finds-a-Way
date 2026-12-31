/* Real error windows: the grey dialogs of an old desktop, drawn pixel by pixel at their true size with a true bitmap system font,
   then enlarged by a whole number so that every pixel stays square. When a program hangs while its window is being dragged,
   the desktop behind it is no longer repainted and the window leaves copies of itself: trail() does exactly that, one copy at a time, never wiping.
   The metal, the buttons and the letters are those of the kit, w95.js. */
const Win=(()=>{
const cache=new Map(),FACE='#c0c0c0',mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},fnt=b=>W95.font('',b);let was=false;
/* metal, letters and buttons all come from the kit (w95.js) */
const edge=(g,x,y,w,h,inn)=>W95.edge(g,x,y,w,h,inn?'field':'btn'),{text,width,fade,INKS}=W95;
/* the round red sign, the yellow one, and the blue one; n pixels wide. Each with the grey shadow that all signs of that time have, down and to the right */
function icon(g,k,X,Y,n){if(!(window.ICONS95&&(ICONS95(k+n)||ICONS95(k)))&&n>19){const t=mk(n,n),q=t.getContext('2d');sign(q,k,0,0,n-2);const u=mk(n,n),v=u.getContext('2d');v.drawImage(t,0,0);v.globalCompositeOperation='source-in';R(v,'#808080',0,0,n,n);g.drawImage(u,X+2,Y+2);g.drawImage(t,X,Y);return}sign(g,k,X,Y,n)}
function sign(g,k,X,Y,n){/* the real sign, where the game has it */const real=window.ICONS95&&(ICONS95(k+n)||ICONS95(k));if(real){g.imageSmoothingEnabled=false;const s=n<20?16:n<32?n:32;g.drawImage(real,X+(n-s>>1),Y+(n-s>>1),s,s);return}const r=n/2;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i-r+.5,y=j-r+.5,d=Math.hypot(x,y);let c='';
    if(k==='!'){const h=(y+r)/n,w=h*r;if(Math.abs(x)<=w&&h>.04){c=Math.abs(x)>w-1.4||h>.95?'#000000':'#ffff00';if(c!=='#000000'&&Math.abs(x)<n*.055+.3&&(h>.32&&h<.7||h>.77&&h<.88))c='#000000'}}
    else if(d<r){c=d>r-1?(k==='x'?'#800000':'#000080'):k==='x'?'#ff0000':'#ffffff';const q=n*.2;if(k==='x'){if(d<r-1&&Math.abs(Math.abs(x)-Math.abs(y))<n*.085&&Math.abs(x)<q+.6)c='#ffffff'}else if(Math.abs(x)<n*.07&&(y>-n*.1&&y<n*.28||y<-n*.18&&y>-n*.32))c='#0000ff'}
    if(c)R(g,c,X+i,Y+j,1,1)}}
const bar=(g,x,y,w,s,dead,all)=>W95.strip(g,x,y,w,s,{dead,buttons:all?'_ox':'x'}),push=(g,s,x,y,w,main)=>W95.button(g,x,y,w,s,{main,focus:main}),wrap=W95.wrap;
/* the letters are ready a moment after the page: what was drawn before that is thrown away */const keep=(k,f)=>{if(was!==W95.ready){was=W95.ready;cache.clear()}let c=cache.get(k);if(c)return c;c=f();if(cache.size>150)cache.delete(cache.keys().next().value);cache.set(k,c);return c};
/* o: title, icon x ! i, text, buttons, bar 0..1, hung, max (text width), pic (canvas in place of the icon) */
function dialog(o){return keep(JSON.stringify([o.title,o.icon,o.text,o.buttons,o.bar,o.hung,o.max]),()=>{
  const L=o.text?wrap(o.text,o.max||200):[],n=o.icon?(o.small?16:32):0,tx=n?n+24:12,bs=o.buttons||[],title=o.title+(o.hung?' (Not Responding)':''),bw=bs.map(b=>Math.max(75,width(b)+18)),BW=bw.reduce((a,b)=>a+b+6,-6),
    w=Math.max(tx+Math.max(0,...L.map(l=>width(l)))+14,width(title,1)+30,BW+24,o.bar!=null?190:0,o.w||0),ih=Math.max(n,L.length*14),h=21+12+ih+(o.bar!=null?24:0)+(bs.length?35:0)+10,c=mk(w,h),g=c.getContext('2d');
  W95.frame(g,0,0,w,h);bar(g,3,3,w-6,title,o.hung);
  if(o.hung){R(g,'#ffffff',3,22,w-6,h-25);return c}
  if(n)icon(g,o.icon,12,33,n);let y=33+Math.max(0,(ih-L.length*14)>>1)+10;for(const l of L){text(g,l,tx,y,'#000000');y+=14}y=33+ih;
  if(o.bar!=null){y+=8;const W=w-24;R(g,'#ffffff',12,y,W,16);R(g,FACE,12,y,W,16);edge(g,12,y,W,16,1);const m=Math.floor((W-6)/10);for(let i=0;i<Math.round(m*o.bar);i++)R(g,'#000080',15+i*10,y+3,8,10);y+=16}
  if(bs.length){y+=12;let X=Math.round((w-BW)/2);bs.forEach((b,i)=>{push(g,b,X,y,bw[i],!i);X+=bw[i]+6})}return c})}
/* a window rolled up to its title: what a program shows over its head. bad: with the red sign. off: it no longer has the focus */
function tag(s,bad,off){return keep('t'+s+bad+off,()=>{const w=width(s,1)+34+(bad?18:0),c=mk(w,24),g=c.getContext('2d');W95.frame(g,0,0,w,24);bar(g,3,3,w-6,(bad?'      ':'')+s,off);if(bad)icon(g,'x',5,5,14);return c})}
/* one pixel of a window is a whole number of screen pixels: how much that is in the units of what is being drawn */
const zoom=x=>{const m=x.getTransform();return Math.max(1,Math.round(Math.hypot(m.a,m.b)*.92))},unit=x=>{const m=x.getTransform();return zoom(x)/Math.hypot(m.a,m.b)};
/* put its middle at X,Y of the current drawing */
function put(x,c,X,Y,a=1){const m=x.getTransform(),z=zoom(x),px=Math.round(m.a*X+m.c*Y+m.e-c.width*z/2),py=Math.round(m.b*X+m.d*Y+m.f-c.height*z/2);if(px>x.canvas.width||py>x.canvas.height||px+c.width*z<0||py+c.height*z<0)return;x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.globalAlpha=a;x.drawImage(c,px,py,c.width*z,c.height*z);x.restore()}
/* a hung window under a mouse that keeps pulling at it. step() once per slow tick; the sheet is never wiped until the desktop repaints */
class Trail{constructor(o,seed,w=330,h=230){this.o=o;this.s=seed;this.c=mk(w,h);this.g=this.c.getContext('2d');this.n=0;this.k=-1}
  at(i){const d=dialog(this.o),W=(this.c.width-d.width)/2,H=(this.c.height-d.height)/2,a=this.s*6.28,u=i*.085;return[W+W*.98*Math.sin(u*1.15+a)*Math.min(1,i/9+.25),H+H*.98*Math.sin(u*1.9+a*1.7)*Math.min(1,i/9+.25)]}
  step(tick,froze){if(this.k===tick)return;this.k=tick;if(this.r!==W95.ready){this.r=W95.ready;this.g.clearRect(0,0,this.c.width,this.c.height);for(let i=0;i<=this.n;i++)this.one(i)}if(froze&&this.n>30){if(!this.f){this.f=1;this.o={...this.o,hung:1};this.one(this.n)}return}
    /* pulled for a while, left alone for a while */if((tick+(this.s*50|0))%46<30){this.n++;if(this.n>96){this.n=0;this.g.clearRect(0,0,this.c.width,this.c.height)}this.one(this.n)}}
  one(i){const[X,Y]=this.at(i);this.g.drawImage(dialog(this.o),Math.round(X),Math.round(Y))}}
const hex=n=>Math.floor(n*0xffffff).toString(16).padStart(6,'0');
/* what such windows say. s: 0..1, always the same for the same place */
const WORDS=[(n,s)=>({title:n+' - Application Error',icon:'x',text:`The instruction at "0x00${hex(s)}" referenced memory at "0x00000000". The memory could not be "read".\n \nClick on OK to terminate the program.`,buttons:['OK'],max:220}),
  n=>({title:n,icon:'x',text:'This program has performed an illegal operation and will be shut down.\n \nIf the problem persists, contact the program vendor.',buttons:['Close','Details>>'],max:210}),
  n=>({title:'End Program - '+n,icon:'!',text:'This program is not responding.\nIt may be busy, or it may have stopped.',buttons:['End Now','Cancel'],max:210}),
  (n,s)=>({title:n+' - Fatal Error',icon:'x',text:`Unhandled exception at 0x00${hex(s)}: stack overflow.`,buttons:['Abort','Retry','Ignore'],max:200})];
const error=(name,s)=>WORDS[Math.floor(s*997)%WORDS.length](name,s);
return{dialog,tag,put,unit,Trail,error,edge,icon,push,text,fade,INKS,fnt,get ready(){return W95.ready}};
})();
