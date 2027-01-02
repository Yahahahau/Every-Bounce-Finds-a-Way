/* The cursor, drawn by Nooby4 in Adobe Animate: the files of "Export Texture Atlas", put into cursor/ just as they come out.
     Animation.json   the timeline: which picture, where, how turned. The layer of labels names the poses
     spritemap1.*     the pictures
     points.json      ours: the exact point that clicks. A finger that bends still points at the same place
   New drawings: replace the three files; points.json only if the tip of a finger has moved.
     idle  hover  grab  grabbing  wait      go round
     press  release  deny                   are played once; the last picture stays
     grab to grabbing, grabbing to grab     lie between the two, when they are there
     mouse, trackpad    it takes the place of the system's own pointer
     finger             it is seen where the screen is touched, and fades
     the old desktop    its pixels are as large as those of Windows 95, and it lies on the same grid. On the way in and out it falls into coarse blocks first (Desk.grain)
     Cursor.draw(g,name,t,x,y,s)   the same pictures for everybody else who points: the demo on the first page, the opening, the handbook
     Cursor.deny()                 that is not possible */
const Cursor=(()=>{
const SHUT='grab to grabbing',OPEN='grabbing to grab',SKIP=2/24,FPS=24,LOOP={idle:1,hover:1,wait:1,grab:1},SIZE=170,img=new Image();let F=null,env=null,el=null,g=null,dpr=0,raf=0;
const has=n=>!!(F&&F[n]),ready=()=>!!F&&img.naturalWidth>0;
const at=(n,t)=>{const a=F[n],i=Math.floor(t*FPS);return a[LOOP[n]?i%a.length:Math.min(a.length-1,Math.max(0,i))]};
const long=n=>has(n)?F[n].length/FPS:0;
/* a b c d e f, as on a canvas */
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
function unpack(A,S,P){const pic={},sym={},f={};for(const{SPRITE:q}of S.ATLAS.SPRITES)pic[q.name]=q;for(const q of A.SD.S)sym[q.SN]=q.TL.L;
  const long=L=>Math.max(...L.flatMap(l=>l.FR.map(q=>q.I+q.DU)));
  /* everything that is seen on one frame, the lowest layer first; symbols inside symbols are laid flat */
  const flat=(L,i,m,out)=>{for(const l of[...L].reverse()){const q=l.FR.find(q=>i>=q.I&&i<q.I+q.DU);if(q)for(const e of q.E){if(e.ASI){const p=pic[e.ASI.N];if(p)out.push({p,m:mul(m,e.ASI.MX)})}else if(e.SI&&sym[e.SI.SN]){const u=sym[e.SI.SN],n=long(u),t=e.SI.FF+(e.SI.LP==='SF'?0:i-q.I);flat(u,e.SI.LP==='LP'?t%n:Math.min(n-1,t),mul(m,e.SI.MX),out)}}}return out};
  const L=A.AN.TL.L,names=L.find(l=>l.FR.some(q=>q.N));let id=0;for(const q of names.FR)if(q.N)f[q.N]=Array.from({length:q.DU},(_,i)=>{const h=(P[q.N]||[]).filter(h=>h[0]<=i).pop()||[0,0,0];return{id:id++,hx:h[1],hy:h[2],d:flat(L,q.I+i,[1,0,0,1,0,0],[])}});
  return f}
Promise.all(['Animation','spritemap1','points'].map(n=>fetch(`cursor/${n}.json`).then(r=>r.ok?r.json():Promise.reject()))).then(q=>{const f=unpack(...q);if(f.idle&&f.hover)F=f}).catch(()=>{});img.src='cursor/spritemap1.png';
/* s: how large, 1 = as drawn. The point that clicks lies on x,y */
function draw(c,n,t,x,y,s,o={}){if(!ready())return false;if(!has(n))n='hover';const f=at(n,t);c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.scale(s*(o.sx||1),s*(o.sy||1));c.imageSmoothingQuality='high';c.translate(-f.hx,-f.hy);for(const{p,m}of f.d){c.save();c.transform(...m);/* some pictures lie on their side in the sheet */if(p.rotated){c.translate(0,p.w);c.rotate(-Math.PI/2)}c.drawImage(img,p.x,p.y,p.w,p.h,0,0,p.w,p.h);c.restore()}c.restore();return true}
/* ---------- in square pixels ----------
   drawn once at the size of the blocks, then every block is black, white, the one colour of the sheet, or not there at all; and laid down large. am: rows of blocks slip aside, each a true piece of the picture */
let small=null,fine=null;const h3=(a,b)=>{let n=Math.imul(a,374761393)^Math.imul(b,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
function blocks(out,G,paint){const c=G.c,n=Math.ceil(SIZE/c/2)*2,k=3;if(!small){small=document.createElement('canvas').getContext('2d',{willReadFrequently:true});fine=document.createElement('canvas').getContext('2d',{willReadFrequently:true})}
  if(small.canvas.width!==n){small.canvas.width=small.canvas.height=n;fine.canvas.width=fine.canvas.height=n*k}
  fine.setTransform(1,0,0,1,0,0);fine.clearRect(0,0,n*k,n*k);/* the point lies in the middle of a block */fine.setTransform(k/c,0,0,k/c,(n/2+.5)*k,(n/2+.5)*k);paint(fine);const S=fine.getImageData(0,0,n*k,n*k).data,im=small.createImageData(n,n),D=im.data;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0,d=0,w=0,b=0;for(let j=0;j<k;j++)for(let i=0;i<k;i++){const q=((y*k+j)*n*k+x*k+i)*4;if(S[q+3]<110)continue;a++;if(S[q+2]-S[q]>70)b++;else if(S[q]<120)d++;else w++}if(a<5)continue;const q=(y*n+x)*4;/* a line has to survive: dark wins early */const v=d>=(c>5?1.9:3.6)?[0,0,0]:b>=w?[0,Math.round(102*(1-G.tone)),255]:[255,255,255];D[q]=v[0];D[q+1]=v[1];D[q+2]=v[2];D[q+3]=255}
  small.putImageData(im,0,0);out.imageSmoothingEnabled=false;const o=SIZE/2-n/2*c;if(G.am<.5){out.drawImage(small.canvas,0,0,n,n,o,o,n*c,n*c);return}
  for(let y=0,i=0;y<n;i++){const h=Math.min(n-y,1+Math.floor(h3(i,G.tick)*4)),r=h3(i+40,G.tick),dx=r<.45?0:Math.round((h3(i+80,G.tick)-.5)*2*G.am/c)*c;out.drawImage(small.canvas,0,y,n,h,o+dx,o+y*c,n*c,h*c);/* now and then a row stands there twice */if(r>.88)out.drawImage(small.canvas,0,y,n,h,o-dx*1.7,o+y*c,n*c,h*c);y+=h}}
/* ---------- what it stands on ---------- */
const PUSH='button,a,select,summary,label,input,textarea,.sw,.kn-sw,[data-lv],[role=button],#talk,#reel,#tale,#book .sc',HOLD='.kn,#dyc,#book .st',NO='[disabled],[aria-disabled=true],.lock';
const M={x:-99,y:-99,on:false,touch:false,down:false,from:'',el:null,a:0,vx:0,vy:0,lx:0,rot:0,z:1,zv:0};let name='idle',posed='idle',t=0,noT=9,look=0,rel=9,opn=9,busyT=0,hid=false;
const kind=q=>{if(!q||!q.closest)return'idle';if(q.closest(NO))return'no';if(q.id==='c')return env.stage();if(q.closest('#dsk'))return env.desk(M.x,M.y);if(q.closest('#tap'))return q.closest('.on')?'hover':'idle';if(q.closest(HOLD)&&!q.closest('.kn-sw'))return'grab';return q.closest(PUSH)?'hover':'idle'};
const pop=v=>{if(!env.calm())M.zv+=v};
function deny(){if(noT<long('deny')*.8)return;noT=0}
function make(){el=document.createElement('canvas');el.id='cur';el.setAttribute('aria-hidden','true');el.style.cssText='position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;will-change:transform;opacity:0';(window.CLIP?document.body:document.documentElement).append(el);g=el.getContext('2d')}
const on=()=>ready()&&env&&env.set.cur;
/* the place follows the hand at once, without waiting for the next picture */let G=null;const place=()=>{if(!el)return;let x=M.x,y=M.y;if(G&&G.c){x=Math.floor(x/G.c)*G.c;y=Math.floor(y/G.c)*G.c}el.style.transform=`translate3d(${x-SIZE/2}px,${y-SIZE/2}px,0)`};
function seen(e){if(!env||window.CLIP&&!CLIP.hands)return;M.touch=e.pointerType==='touch';if(M.touch&&!env.set.curt)return;M.x=e.clientX;M.y=e.clientY;if(!M.on){M.lx=M.x;M.on=true}look=0;place();if(!raf)raf=requestAnimationFrame(frame)}
addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!M.down)return;seen(e)},{capture:true,passive:true});
addEventListener('pointerdown',e=>{if(!e.isPrimary||window.CLIP&&!CLIP.hands)return;seen(e);if(!M.on)return;M.down=true;const k=kind(document.elementFromPoint(M.x,M.y));M.from=k;rel=opn=9;if(k==='no')deny();name='';pop(-3)},{capture:true,passive:true});
const up=e=>{if(!M.down||e.isPrimary===false||window.CLIP&&!CLIP.hands)return;M.down=false;if(M.from!=='grab')rel=0;else opn=0;pop(4);if(M.touch)M.on=false;look=0};for(const k of['pointerup','pointercancel'])addEventListener(k,up,{capture:true,passive:true});
document.documentElement.addEventListener('pointerleave',()=>{if(!M.down)M.on=false});addEventListener('blur',()=>{M.down=false});
let last=0,lastKey='';
/* somebody else moves it: x, y, down, on, kind (what it would stand on), k (how large) */let doll=null;
function frame(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(doll){const D=doll;if(!M.on)M.lx=D.x;M.on=D.on;M.touch=false;M.x=D.x;M.y=D.y;M.el=D.kind;look=1;if(D.down!==M.down){M.down=D.down;if(D.down){M.from=D.kind;name='';rel=opn=9;pop(-3)}else{if(M.from==='grab')opn=0;else rel=0;pop(4)}}}const use=on()&&(!M.touch||env.set.curt);if(!el&&use)make();
  const sys=!!use&&!M.touch;if(sys!==hid){hid=sys;document.documentElement.classList.toggle('cur',sys)}if(!el)return;
  const show=use&&M.on&&!env.hide();M.a+=((show?1:0)-M.a)*(1-Math.exp(-dt*(show?40:M.touch?9:22)));if(!use)M.a=0;
  if((look-=dt)<=0&&M.on){look=.12;M.el=kind(document.elementFromPoint(M.x,M.y))}
  t+=dt;rel+=dt;opn+=dt;noT+=dt;busyT=env.busy()?busyT+dt:0;const k=M.el||'idle',pulling=M.down&&M.from==='grab';
  /* one thing at a time, the most urgent first */
  let n=noT<long('deny')?'deny':pulling?'grabbing':M.down?'press':rel<long('release')+.02&&has('release')?'release':opn<long(OPEN)?'grab':k==='grab'?'grab':k==='hover'||k==='no'?'hover':M.touch?'hover':busyT>.45?'wait':'idle';
  if(n!==name){const o=name;name=n;t=0;if(o&&n!=='release'&&n!=='press')pop(n==='idle'?1.2:2.4)}
  const calm=env.calm(),v=(M.x-M.lx)/Math.max(dt,.004);M.lx=M.x;M.vx+=(v-M.vx)*(1-Math.exp(-dt*16));M.zv+=(-520*(M.z-1)-21*M.zv)*dt;M.z+=M.zv*dt;M.z=Math.max(.7,Math.min(1.35,M.z));
  const pw=pulling?env.power():0,lean=calm?0:Math.max(-.3,Math.min(.3,M.vx*.00016)),jit=pw>.5&&!calm?(pw-.5)*3.2:0;M.rot+=(lean-M.rot)*(1-Math.exp(-dt*18));
  const q=window.CLIP?CLIP.dpr:Math.min(3,devicePixelRatio||1);if(q!==dpr){dpr=q;el.width=el.height=Math.round(SIZE*q);el.style.width=el.style.height=SIZE+'px';lastKey=''}
  G=env.grain();const old=!!(G&&G.c);el.style.opacity=M.a<.01?0:M.a.toFixed(3);place();
  /* an old machine does not know about springs: there it changes at once */const s=(M.touch?.48:.41)*(doll?doll.k||1:1)*(old?1:M.z)*(1-pw*.1),/* the hand closes and opens by way of the pictures between. It is already seen open, so closing begins with the first one that differs */shut=n==='grabbing'&&t+SKIP<long(SHUT),pose=shut?SHUT:n==='grab'&&opn<long(OPEN)?OPEN:n,at0=shut?t+SKIP:pose===OPEN?opn:t,f=at(has(pose)?pose:'hover',at0),rot=old||n==='idle'||n==='wait'?0:M.rot,jx=jit*(Math.random()-.5),jy=jit*(Math.random()-.5),key=[f.id,s.toFixed(3),rot.toFixed(3),jx.toFixed(1),old?G.c+'/'+(G.am>.5?G.tick+'/'+G.am.toFixed():'')+G.tone.toFixed(1):''].join();
  posed=pose;if(key!==lastKey&&M.a>.01){lastKey=key;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,el.width,el.height);g.setTransform(dpr,0,0,dpr,0,0);const paint=(c,x,y)=>draw(c,pose,at0,x+jx,y+jy,s,{rot});if(old)blocks(g,G,c=>paint(c,0,0));else paint(g,SIZE/2,SIZE/2)}
  if(M.on||M.a>.01||M.down||doll)raf=requestAnimationFrame(frame)}
/* other drawings in place of these: the same three files and a picture */
const dress=(A,S,P,src)=>new Promise((ok,no)=>{let f;try{f=unpack(A,S,P||{})}catch(e){return no(e)}if(!f.idle||!f.hover)return no(Error('no poses'));const p=new Image();p.onload=()=>{F=f;img.onload=()=>{lastKey='';ok(Object.keys(f))};img.src=src};p.onerror=()=>no(Error('no picture'));p.src=src});
return{setup(e){env=e},puppet(d){doll=d;if(!raf)raf=requestAnimationFrame(frame)},dress,draw,deny,long,refresh(){lastKey='';if(!raf)raf=requestAnimationFrame(frame)},get ready(){return ready()},/* does it stand in for the system's pointer now? */get on(){return hid},get name(){return name},get pose(){return posed},get tip(){return[M.x,M.y]}}})();
