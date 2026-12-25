/* A console whose picture memory has been overwritten while the game goes on. Studied from two real crashes:
     garbage   the background plane points at the wrong tiles: thin stripes in the colours of the level, columns of code, static further down,
               blocks out of place, while everything drawn in front of it stays where it was. Rows at the top have lost their timing, rows below lean over
     palette   the colour memory is gone: one colour in five shades is left, the top of the picture is squeezed and repeated
   Unlike Crash the game does not stop: the damage has a layout that is held for a while, and only its stripes and static move.
   And the interface: a row of the card stretched until it smears, a piece of the smear stretched again, and copies of the card that stay behind. */
const Vram=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),K=0xff08080a,u32=a=>(255<<24|(a[2]&255)<<16|(a[1]&255)<<8|a[0]&255)>>>0,m3=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
let plan=null,left=0,rest=.4,tick=0,acc=0,z=4,want=0;
const colours=col=>{const[bg,ink,ac,hz]=col,k=[8,8,10],W=[255,255,255];return[ac,m3(ac,k,.5),hz,m3(ac,W,.55),bg,m3(bg,k,.45),W,m3(hz,ac,.5),k].map(u32)};
/* five shades of the level's own colour */
const shades=col=>{const a=col[2];return[[6,8,6],m3(a,[0,0,0],.78),m3(a,[0,0,0],.5),m3(a,[0,0,0],.18),m3(a,[255,255,255],.32)].map(u32)};
/* one layout. q: how much of the picture it takes */
function lay(w,h,q,mode){const s=Math.random()*1e5|0,T=16,B=[];let y=0;const low=h*(.35+.65*q);while(y<h){const H=(1+(h2(y,1,s)*3.4|0))*T,u=y/h,r=h2(y,2,s);B.push({y,H,k:y>low||h2(y,3,s)>.35+q*.75?-1:u<.42?(r<.66?0:r<.85?1:3):u<.62?(r<.5?1:r<.8?3:0):(r<.72?2:r<.88?1:0),s:h2(y,4,s)*999|0,n:3+(h2(y,5,s)*3|0),v:h2(y,6,s)<.35?(h2(y,7,s)<.5?-1:1):0});y+=H}
  const tiles=[];for(let i=0,n=w*h/(T*T)*(.03+.12*q);i<n;i++){const run=h2(i,8,s)<.3?1+(h2(i,9,s)*3|0):1;tiles.push([(h2(i,10,s)*w/T|0)*T,(h2(i,11,s)*h/T|0)*T,(h2(i,12,s)*w/T|0)*T,(h2(i,13,s)*h/T|0)*T,run,h2(i,14,s)])}
  return{s,q,mode,B,tiles,top:h*(.16+.3*q),lean:h2(1,1,s)<.65?h*(.62+.14*h2(2,1,s)):h,sl:(h2(3,1,s)-.4)*3.2,msg:h2(4,1,s)<.6+.4*q,my:.3+.36*h2(5,1,s)}}
function wreck(A,w,h,o,col,bx,by,r){const S=A.slice(),t=tick,q=o.q,T=16;
  if(o.mode){/* palette lost */const P=shades(col),B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],sq=o.top*.45|0,rp=o.top|0;for(let j=0;j<h;j++){/* the top: squeezed four times over, then rows that hang on for too long */const y=j<sq?j*4%h:j<rp?((j>>2)*4+(h2(j>>2,t>>2,o.s)*3|0))%h:j,off=j<rp&&h2(j>>1,t>>1,o.s+3)<.4?(h2(j>>1,t>>1,o.s+4)-.5)*26|0:0;for(let i=0;i<w;i++){const v=S[y*w+((i+off)%w+w)%w],l=((v&255)*.3+(v>>8&255)*.59+(v>>16&255)*.11)/255,e=j<sq?(B4[(j&3)*4+(i&3)]/16-.5)*.5:(B4[(j&3)*4+(i&3)]/16-.5)*.1;A[j*w+i]=P[cl((l*1.25+e)*4.6|0,0,4)]}}
    for(const[a,b,e,f,n,k]of o.tiles){if(k>.4)continue;for(let j=0;j<T;j++)for(let i=0;i<T*n;i++)if(a+i<w&&b+j<h&&e+i<w&&f+j<h)A[(b+j)*w+a+i]=k<.12?P[1+(k*30|0)%3]:A[(f+j)*w+e+i]}}
  else{const pal=colours(col),cnt=new Map();for(let i=0;i<S.length;i+=5)cnt.set(S[i],(cnt.get(S[i])||0)+1);const min=S.length/5*.012,back=new Set([...cnt].filter(v=>v[1]>min).sort((a,b)=>b[1]-a[1]).slice(0,14).map(v=>v[0]));
    for(const b of o.B){if(b.k<0)continue;const n=b.n,C=[...Array(n)].map((_,i)=>pal[h2(i,b.s,1)*pal.length|0]),mv=b.v*(t>>1),bot=Math.min(h,b.y+b.H),Z=Tear.rows(Tear.rng(b.s*131+o.s),w,bot-b.y,{unit:1,cell:T,fill:.55+.45*q}),at=new Uint8Array(w*(bot-b.y));for(const z of Z)for(let y=z.y;y<Math.min(bot-b.y,z.y+z.h);y++)for(let e=0;e<z.s.length;e+=2)at.fill(1,y*w+z.s[e],y*w+z.s[e+1]);for(let j=b.y;j<bot;j++)for(let i=0;i<w;i++){const k=j*w+i;if(!at[(j-b.y)*w+i]||!back.has(S[k]))continue;const x=i+mv;let v;
        if(b.k===0)v=C[((x%n)+n)%n];                                                    /* stripes one pixel wide */
        else if(b.k===1){const a=h2(x>>1,b.s,2);v=a<.62?C[a*97%n|0]:a<.8?pal[8]:j%16<h2(x>>1,j>>4,b.s)*16?pal[6]:C[0]} /* bars, some of them broken off */
        else if(b.k===2){const a=h2(i,j,t>>1);v=pal[a*a*pal.length|0]}                      /* static */
        else v=h2((x>>1)%4+(h2(x>>3,j>>3,b.s)*24|0)*8,(j>>1)%4,b.s)>.52?pal[h2(x>>3,j>>3,b.s+1)>.6?0:6]:pal[8]; /* code shown as tiles */
        A[k]=v}}
    for(const[a,b,e,f,n,k]of o.tiles)for(let j=0;j<T;j++)for(let i=0;i<T*n;i++){const X=a+i,Y=b+j;if(X<w&&Y<h)A[Y*w+X]=k<.5?S[Math.min(h-1,f+j)*w+(e+i)%w]:k<.78?pal[(k*50|0)%pal.length]:S[Math.min(h-1,f+(j&~3))*w+(e+i)%w]}
    /* rows out of time at the top, a leaning picture below */
    const D=A.slice();let off=0,held=0,src=0;for(let j=0;j<h;j++){if(j<o.top){const a=h2(j,t>>2,o.s+5);if(a<.45)off=(h2(j,t>>2,o.s+6)-.5)*w*.36*(1-j/o.top*.6)*(.35+q)|0;if(held>0)held--;else{src=j;if(h2(j,7,o.s)<.16)held=1+(h2(j,8,o.s)*4|0)}}else{src=j;if(j>=o.lean){off=(j-o.lean)*o.sl|0;src=o.lean+((j-o.lean)*.55|0)+((j&1)&&h2(j,t>>2,o.s)<.2?3:0)|0}else off=h2(j>>2,t>>1,o.s+9)<.03*q?(h2(j>>2,t,o.s)-.5)*w*.2|0:0}
      if(off||src!==j){/* the row loses its place somewhere on the way, and often finds it again */const lean=j>=o.lean,g=j>>1,a=lean||h2(g,t>>2,o.s+21)<.4?0:(h2(g,t>>2,o.s+22)*w/T|0)*T,e=lean||h2(g,t>>2,o.s+23)<.45?w:Math.min(w,a+T*(1+(h2(g,t>>2,o.s+24)**2*w/T|0)));for(let i=a;i<e;i++)A[j*w+i]=D[Math.min(h-1,src)*w+(((i+off)%w)+w)%w]}}}
  if(o.msg){const s='ILLEGAL INSTRUCTION$0000000'+(1+o.s%9);if(s.length*8+8<w)Crash.print(A,w,h,s,(w-s.length*8)*(.2+.6*h2(6,1,o.s))|0,h*o.my|0)}
  /* the ball was drawn last, in front of everything: it is whole */
  for(let j=Math.max(0,by-r|0);j<Math.min(h,by+r+1);j++)for(let i=Math.max(0,bx-r|0);i<Math.min(w,bx+r+1);i++)if(Math.hypot(i+.5-bx,j+.5-by)<r)A[j*w+i]=S[j*w+i]}
/* over the finished frame. p 0..1: how far it has come */
function draw(x,cv,D,W,H,real,p,X,Y,R,col){
  if(calm||p<=0){plan=null;return}acc+=real*12;let nt=0;while(acc>=1){acc--;tick++;nt=1}
  if(left>0){left-=real;if(left<=0){rest=rnd(.2,1.2)*(1.12-p);if(p>.8)rest*=.25;if(Math.random()<.4*p)rest=0;plan=null}}
  else if((rest-=real)<=0){left=rnd(.35,.9)+p*rnd(.3,1.2);plan=null;want=1}
  if(left<=0)return;z=Math.max(2,Math.round(W/300));const w=Math.ceil(W/z),h=Math.ceil(H/z);
  if(want||!plan){want=0;nt=1;plan=lay(w,h,cl(.12+p*rnd(.65,1.05),0,1),Math.random()<.3?1:0);Shatter.see(plan.mode?'palette':'garbage',plan.q,Math.max(.12,left))}
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;nt=1}
  if(nt){g.imageSmoothingEnabled=false;g.drawImage(cv,0,0,w*z*D,h*z*D,0,0,w,h);const im=g.getImageData(0,0,w,h);wreck(new Uint32Array(im.data.buffer),w,h,plan,col,X/z,Y/z,R*1.12/z);g.putImageData(im,0,0)}
  x.save();x.setTransform(D,0,0,D,0,0);x.imageSmoothingEnabled=false;x.drawImage(c,0,0,w*z,h*z);x.restore()}

/* ---------- the interface ---------- */
const back=document.createElement('div'),front=document.createElement('div');for(const e of[back,front]){e.className='gst';e.inert=true;e.setAttribute('aria-hidden','true')}back.id='gsb';front.id='gsf';
let el=null,box=null,trail=null,wait=1.2,smear=0;
function twin(){const q=el.cloneNode(true);q.removeAttribute('aria-live');q.style.cssText+=`;position:absolute;left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;right:auto;bottom:auto;margin:0;translate:none;clip-path:none;`;const A=el.querySelectorAll('canvas'),B=q.querySelectorAll('canvas');B.forEach((k,i)=>{try{k.getContext('2d').drawImage(A[i],0,0)}catch{}});return q}
/* a piece [x,y,w,h] of the card (in its own pixels), pulled sx,sy times as long from its own corner */
function pull(a,sx,sy,dx,dy,sk){const q=twin(),[X,Y,w,h]=a;q.style.clipPath=`inset(${Y}px ${Math.max(0,box.w-X-w)}px ${Math.max(0,box.h-Y-h)}px ${X}px)`;q.style.transformOrigin=`${X}px ${Y}px`;q.style.transform=`translate(${dx}px,${dy}px) skewX(${sk}deg) scale(${sx},${sy})`;front.append(q)}
/* a thin row is held and drawn again and again: a smear. Then a part of that smear is taken and pulled, and a part of that one too */
function stretch(p){Shatter.see('smear',p,.25+.4*p);front.textContent='';const n=1+(Math.random()*p*2.4|0);for(let m=0;m<n;m++){let y=rnd(.06,.8)*box.h,t=rnd(3,9),len=rnd(.16,.3+.45*p)*box.h,X=0,w=box.w,dx=rnd(-1,1)*18*p;
    /* often it is drawn out over the edge of the card, up into the picture */const out=Math.random()<.45?-(y+len*rnd(.45,.95)):0;pull([0,y,w,t],1,len/t,dx,out,rnd(-1,1)*9*p);
    for(let d=0,D=1+(Math.random()*(1.4+p*2)|0);d<D;d++){/* where it lands is inside the piece before it */ const u=rnd(0,.55),W2=w*rnd(.28,.6),x2=X+(w-W2)*Math.random(),t2=rnd(2,7),y2=cl(y+rnd(-26,26),0,box.h-8),at=y+(d?0:out)+len*u;
      if(d%2){const nar=rnd(5,16),H2=rnd(16,40);pull([x2,y2,nar,H2],W2*1.5/nar,1.1,dx+rnd(-20,20)*p,at-y2,0);len=H2}else{const l2=len*rnd(.5,1.25);pull([x2,y2,W2,t2],1.15,l2/t2,dx+rnd(-34,34)*p,at-y2,rnd(-1,1)*14*p);len=l2}y=at;X=x2;w=W2}}}
/* the card hangs while something pulls it about: every place it has been keeps a copy, and the copies keep what they showed then */
function hang(p){Shatter.see('copies',p,.4+.5*p);trail={t:0,n:0,max:7+(p*13|0),a:rnd(3.7,5.7),b:rnd(.03,.17)*(Math.random()<.5?-1:1),x:0,y:0,p,hold:rnd(.5,1.3)}}
function step(real,e,p){
  if(calm)return;if(!back.isConnected)e.parentNode.insertBefore(back,e),document.body.append(front);el=e;const tr=e.style.translate,cp=e.style.clipPath;e.style.translate='';const r=e.getBoundingClientRect();e.style.translate=tr;box={x:r.left,y:r.top,w:r.width,h:r.height};
  if((smear-=real)<=0){if(front.firstChild&&Math.random()<.55-.35*p){front.textContent='';smear=rnd(.1,.7)*(1.2-p)}else{stretch(p);smear=Math.random()<.3?rnd(.3,.8):rnd(.06,.16)}}
  if(trail){const o=trail;o.t+=real;if(o.n<o.max&&o.t>o.n*.045){o.n++;o.a+=o.b;o.x+=Math.cos(o.a)*(9+10*o.p);o.y+=Math.sin(o.a)*(8+8*o.p);const q=twin(),d=document.createElement('div');d.style.cssText=`position:absolute;inset:0;transform:translate(${o.x|0}px,${o.y-14|0}px)`;d.append(q);/* some copies were caught in the middle of being torn */if(Math.random()<.3){q.style.clipPath=cp||'none'}back.append(d)}
    else if(o.n>=o.max&&o.t>o.max*.045+o.hold){/* the desktop repaints, a few at a time */if(back.firstChild)for(let i=0;i<2&&back.firstChild;i++)back.firstChild.remove();else trail=null,wait=rnd(.7,3)*(1.3-p)}}
  else if((wait-=real)<=0)hang(p)}
function stop(){plan=null;left=0;rest=.4;trail=null;wait=1.2;smear=0;back.textContent=front.textContent=''}
/* the garbage on a picture that stands still: for Crash */
const still=(A,w,h,col,q,mode)=>{tick++;wreck(A,w,h,Object.assign(lay(w,h,q,mode),{msg:false}),col,-99,-99,0)};
return{draw,step,stop,still,get dbg(){return{plan,left,rest,trail}},force(m,q=1){plan=lay(c.width||300,c.height||200,q,m);left=99;want=0}}})();
