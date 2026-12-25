/* Rot: what happens to a results screen that is left alone after a level with the eye in it (other levels can wait forever). Thirty seconds; from 17 the picture frays, from 10 it counts out loud,
   from 4 the black closes on the ball, and at 0 the game is eaten: it hangs, goes dark, reboots and loads itself back in.
   Everything already earned was saved before any of this starts. */
const Rot=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,LIFE=30,Z=6,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const o=document.createElement('canvas');o.id='rot';o.hidden=true;o.setAttribute('aria-hidden','true');const g=o.getContext('2d'),B=document.createElement('div');B.id='boot';B.hidden=true;const pre=document.createElement('pre');B.append(pre);document.body.append(o,B);
let mt=1.5,env=null,left=LIFE,on=false,wasEye=false,stage='',st=0,tick=0,acc=0,ghost=0,uiT=0,sfx=0,said=99,fresh=0,born=0,keep=null,img=null,u32=null,lines=[],fast=0;
const $=(M=>id=>{const e=M[id];return e&&e.isConnected?e:M[id]=document.getElementById(id)})({}),pw=()=>cl((17-left)/17,0,1),cover=()=>left>4?cl((9-left)/5,0,1)*.1:.1+.95*(1-left/4)**1.15;

/* ---- the card itself comes apart ---- */
const JUNK='#$%&0123456789ABCDEF/\\|<>_=+';
function ui(p){const r=$('res');if(!keep)keep={rh:$('rh').textContent,rp:$('rp').textContent,rn:$('rn').textContent,rl:$('rl').textContent};const calmNow=Math.random()<.35-p*.3;
  const bands=[];let y=0,sl=0;const nick=()=>calmNow||Math.random()>.2+p*.4?0:(1+(Math.random()*Math.random()*5|0))*2.4*(.4+p);while(y<100){const q=Math.random(),h=q<.5?rnd(.8,2.6):q<.82?rnd(3,8):rnd(9,30);if(Math.random()<.3)sl=calmNow||Math.random()<.45?0:rnd(-1,1)*p*7;bands.push([y,Math.min(100,y+h),sl+nick(),sl-nick()]);y+=h}
  r.style.clipPath=calmNow?'':'polygon('+bands.map(b=>`${(-3+b[2]).toFixed(1)}% ${b[0].toFixed(1)}%,${(-3+b[2]).toFixed(1)}% ${b[1].toFixed(1)}%`).join()+','+bands.reverse().map(b=>`${(103+b[3]).toFixed(1)}% ${b[1].toFixed(1)}%,${(103+b[3]).toFixed(1)}% ${b[0].toFixed(1)}%`).join()+')';
  r.style.translate=calmNow?'':`${rnd(-1,1)*p*16|0}px ${rnd(-1,1)*p*9|0}px`;for(const e of r.children)if(e.tagName!=='svg')e.style.translate=!calmNow&&Math.random()<p?`${rnd(-1,1)*p*46|0}px ${rnd(-1,1)*p*8|0}px`:'';
  if(!calmNow&&Math.random()<p*.6)Shatter.see('code',p,.1+.3*p);
  for(const k in keep)$(k).textContent=[...keep[k]].map(c=>c===' '||Math.random()>p*p*.75?c:JUNK[Math.random()*JUNK.length|0]).join('')}
function mend(){const r=$('res');r.style.clipPath=r.style.translate='';for(const e of r.children)e.style.translate='';if(keep)for(const k in keep)$(k).textContent=keep[k];keep=null}

/* ---- the black, the sparks, the eyes and the number, on one coarse grid over everything ---- */
/* where the picture has holes this tick: runs of every length, thin and thick, crowded round a few sick places that move only now and then */
let holes=null,holeK=-1;
function pit(w,h,p){if(holes&&holeK===tick&&holes.length===w*h)return holes;holeK=tick;if(!holes||holes.length!==w*h)holes=new Uint8Array(w*h);else holes.fill(0);const r=Tear.rng(tick*7919+13),S=Tear.rng((tick>>3)*104729+7),C=[...Array(5)].map(()=>[S()*w,S()*h,(.05+S()*.16)*h]);
  const put=(n,v)=>{for(let i=0;i<n;i++){const c=C[r()*5|0],near=r()<.66,y=near?c[1]+(r()+r()+r()-1.5)*c[2]*1.6|0:r()*h|0;let x=near?c[0]+(r()+r()-1)*w*.24:r()*w;x=(x/4|0)*4;const q=r(),l=q<.3?1+(r()*3|0):q<.93?Tear.many(r)*4:(6+r()*r()*w*.09|0)*4,t=r();for(let j=0,H=t<.72?1:t<.92?2:3+(r()*3|0);j<H;j++){/* a thick one is made of rows that do not all end together */const cut=j&&r()<.4?(r()*l*.6|0):0;for(let e=r()<.5?0:cut,b=e+l-cut;e<b;e++){const X=x+e,Y=y+j;if(X>=0&&X<w&&Y>=0&&Y<h)holes[Y*w+X]=v}}}};
  put(w*h*p*p*.0075,1);put((w+h)*.5,2);return holes}
function paint(W,H,k,p,num){
  const w=Math.ceil(W/Z),h=Math.ceil(H/Z);if(o.width!==w||o.height!==h||!img){o.width=w;o.height=h;o.style.width=w*Z+'px';o.style.height=h*Z+'px';img=g.createImageData(w,h);u32=new Uint32Array(img.data.buffer)}
  const c=env.ball(),bx=c[0]/Z,by=c[1]/Z,far=Math.hypot(Math.max(bx,w-bx),Math.max(by,h-by)),t=tick/12,K=0xff000000,lim=1.06-k*1.14,tk=tick>>1,pt=pit(w,h,p);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let v=0;const ed=Math.min(i,j,w-1-i,h-1-j)/Math.min(w,h),d=Math.min(1,Math.hypot(i-bx,j-by)/far*.72+(.5-Math.min(.5,ed))*.56),n=(Math.sin(i*.21+t*1.9)+Math.sin(j*.27-t*1.5)+Math.sin((i+j)*.09+t*2.6))*.018+(h2(i>>1,j>>1,tk)-.5)*.05,a=pt[j*w+i];if(k>0&&d+n>lim){v=K;if(d+n<lim+.05&&a===2)v=0}else if(a===1)v=K;u32[j*w+i]=v}
  if(k>.3)for(let q=0;q<7;q++){const X=h2(q,1,5)*w|0,Y=h2(q,2,5)*h|0,A=5+h2(q,3,5)*6|0,dx=bx-X,dy=by-Y,l=Math.hypot(dx,dy)||1;if(Math.hypot(dx,dy)/far*.72<lim+.1||h2(q,tick>>3,6)>.86)continue;const op=cl((k-.3-q*.05)*5,0,1);for(let y=-A;y<=A;y++)for(let x=-A;x<=A;x++){const I=X+x,J=Y+y;if(I<0||J<0||I>=w||J>=h)continue;if(Math.abs(y)<A*.58*op*(1-(x/A)**2)&&Math.hypot(x-dx/l*A*.28,y-dy/l*A*.16)>A*.42)u32[J*w+I]=0xffffffff}}
  if(num!==null){const s=String(num).padStart(2,'0'),z=W<500?2:3,sw=(s.length*7+3)*z,X0=(w-sw)/2|0,Y0=Math.max(3,h*.07|0),jx=p>.5&&h2(tick,1,1)>.6?(h2(tick,2,2)-.5)*10|0:0;
    for(let y=-2;y<7*z+2;y++)for(let x=-2;x<sw+2;x++){const I=X0+x,J=Y0+y;if(I>=0&&I<w&&J>=0&&J<h)u32[J*w+I]=K}
    [...s].forEach((ch,m)=>{for(let y=0;y<7*z;y++){const r=y/z|0,bits=parseInt(Crash.F[ch].substr(r*2,2),16),sl=(7*z-y)/2.4|0,tear=h2(y>>1,tick>>1,8)>.93-p*.12?(h2(y>>1,tick,9)-.5)*8|0:0;for(let x=0;x<5*z;x++)if(bits>>(4-(x/z|0))&1){const I=X0+m*7*z+x+sl+jx+tear,J=Y0+y;if(I>=0&&I<w&&J>=0&&J<h)u32[J*w+I]=left<=4&&(tick>>1)%2?0xff4011cf:0xffffffff}}})}
  g.putImageData(img,0,0)}
const veil=v=>{if(o.hidden===v)o.hidden=!v};

/* ---- the ball loses its place ---- */
const bc=document.createElement('canvas'),bg=bc.getContext('2d');
let bugK=-1;
function bug(x,cv,D,X,Y,R,k){if(k<=0||calm||!env.tear())return;const r=R*2.1,s=Math.ceil(r*2*D);if(s<4)return;const tk=performance.now()/75|0;if(tk!==bugK||bc.width!==s){bugK=tk;bc.width=bc.height=s;bg.drawImage(cv,(X-r)*D|0,(Y-r)*D|0,s,s,0,0,s,s)}x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;const x0=(X-r)*D|0,y0=(Y-r)*D|0;
  for(let i=0,n=2+k*6|0;i<n;i++)if(h2(i,tk>>1,31)<k*.8){const a=h2(i,tk>>2,32)*6.28,d=(.5+i*.32)*R*D*k*1.3,q=s*.26|0;x.drawImage(bc,q,q,s-2*q,s-2*q,x0+q+Math.cos(a)*d|0,y0+q+Math.sin(a)*d*.6|0,s-2*q,s-2*q)}
  for(const q of Tear.clump(tk*7919+1,0,0,s,s,{cell:Math.max(3,s/9|0),unit:1.6*D,fill:.35+.55*k,far:R*D*1.5*k})){if(q.k>.95){x.fillStyle=q.k>.98?'#fff':'#000';x.fillRect(x0+q.x+q.dx|0,y0+q.y,q.w,Math.min(q.h,4*D))}else x.drawImage(bc,q.x,q.y,q.w,q.h,x0+q.x+q.dx|0,y0+q.y,q.w,q.h)}x.restore()}

/* ---- loading in: tile by tile, coarse first ---- */
const lc=document.createElement('canvas'),lg=lc.getContext('2d');
function load(x,cv,D,W,H){const f=fresh,z=f<.9?16:f<1.4?8:4,w=Math.ceil(W/z),h=Math.ceil(H/z);if(f>1.9)return;lc.width=w;lc.height=h;lg.imageSmoothingEnabled=false;lg.drawImage(cv,0,0,w,h);x.save();x.setTransform(D,0,0,D,0,0);x.imageSmoothingEnabled=false;const T=64;for(let j=0;j*T<H;j++)for(let i=0;i*T<W;i++){const a=.12+j*T/H*.45+h2(i,j,51)*.4,b=a+.35+h2(i,j,52)*.75;if(f>b)continue;if(f<a){x.fillStyle=h2(i,j,(f*14|0)+60)>.93?'#fff':'#000';x.fillRect(i*T,j*T,T+.5,T+.5)}else x.drawImage(lc,i*T/z,j*T/z,T/z,T/z,i*T,j*T,T+.5,T+.5)}x.restore()}

/* ---- the machine starting again ---- */
function boot(){const s=env.stats(),L=[['PICTURE HALTED',.02],['ILLEGAL INSTRUCTION$00000002',.02],['',.5],['COLD BOOT',.5],['MEMORY CHECK',.1,'65536K OK'],['MOUNT /SAVE',.35,'OK'],[`  COINS ${s.coins}   LEVELS ${s.done}/36`,.3],['LOAD WORLD.JS',.12,'#'],['LOAD MUSIC.JS',.12,'#'],['LOAD BALL.PNG',.35,'1 PIXEL MISSING'],['REBUILD BALL',.6,'OK'],['FIND PROCESS "EyE"',.7,'NOT FOUND'],['FIND PROCESS "EyE"',.9,s.eye?'IT LET GO':'NOT FOUND?'],['',.2],[`START LEVEL ${s.level}`,.8]];
  lines=L;pre.textContent='';pre.dataset.i=0;st=0;fast=0}
function bootStep(real){st+=real*(fast?5:1);let i=0,t=.35,out='';for(;i<lines.length;i++){const[s,d,r]=lines[i];if(st<t)break;const u=cl((st-t)/(r==='#'?.55:r?.28:.01),0,1);out+=s;if(r==='#'){const n=u*18|0;out+=' ['+'#'.repeat(n)+'.'.repeat(18-n)+']'}else if(r)out+=' '+'.'.repeat(Math.max(2,24-s.length))+(u>=1?' '+r:'');out+='\n';t+=d+(r==='#'?.5:r?.22:.05)}
  out+=st*3%1<.55?'█':' ';if(pre.textContent!==out){if(i>+pre.dataset.i){pre.dataset.i=i;env.tick()}pre.textContent=out}return st>t+.3}
B.onpointerdown=()=>{if(stage==='boot')fast=1};

function stop(){on=false;Vram.stop();mend();veil(false);said=99;Glitch.bed(0);Music.bug&&Music.bug.reset()}
/* every frame of the page. w: {res, eye, tear, W, H} */
function step(real,w){
  if(stage){st+=stage==='boot'?0:real;if(stage==='hang'&&!Crash.on){stage='dark';st=0;B.hidden=false;pre.textContent='';veil(false);Glitch.play('die',{v:.5,r:.7})}else if(stage==='dark'&&st>2.6){stage='boot';boot()}else if(stage==='boot'&&bootStep(real)){stage='';B.hidden=true;fresh=.001;env.again();Glitch.play('chop',{v:.35,r:.8});Glitch.play('die',{v:.25,rev:1,r:1.4})}return stage==='dark'||stage==='boot'}
  acc+=real*12;let nt=0;while(acc>=1){acc--;tick++;nt=1}
  if(fresh){fresh+=real;Shatter.level(.6*Math.max(0,1-fresh/2.6));const h=$('hud');if(fresh>2.8){fresh=0;h.style.opacity=''}else h.style.opacity=fresh<.7?0:h2(tick,7,7)<.5&&fresh<1.5?.25:1}
  born=Math.max(0,born-real);
  if(!w.res||calm||!w.tear){if(on){const e=wasEye;stop();if(e&&!calm&&w.tear)ghost=1.7}if(ghost>0){ghost-=real;if(ghost<=0)veil(false);else if(nt){veil(true);paint(w.W,w.H,.34*Math.min(1,ghost/1.2),Math.min(1,ghost),null)}if(Math.random()<real*3*ghost)Glitch.any()}else if(!on)left=LIFE;return false}
  if(!on){on=true;left=LIFE;wasEye=w.eye;uiT=0;sfx=.1;said=99;ghost=0;veil(false)}
  left-=real;const p=pw();
  /* the sound is as broken as the picture: a first hair crack with the first stuck frame, then in step with it, and in the last four seconds the motor dies as well */
  if(p<=0){if(left<27)Shatter.level(.12*(27-left)/10);return false}
  const end=cl((4-left)/4,0,1);if(Music.bug)Music.bug.rate(1-.05*p-.42*end*end);
  EyE.song(real,p*.9,.12+.88*Math.pow(p,1.15));Glitch.bed(p*.2,1-.45*cl((4-left)/4,0,1));if((sfx-=real)<0){sfx=rnd(.25,1.7)*(1.25-p);Glitch.any()}
  if((uiT-=real)<0){uiT=rnd(.05,.22);ui(p)}
  Vram.step(real,$('res'),p);const n=Math.max(0,Math.ceil(left));if(n<=10&&n!==said){said=n;if(n>0){Glitch.play('chop',{v:.3+.03*(10-n),r:1.25-.06*(10-n)});env.beep(n)}}
  if(nt){veil(true);paint(w.W,w.H,cover(),p,n<=10?n:null)}
  if(left<=0){const c=env.cv();c[0].save();c[0].setTransform(1,0,0,1,0,0);c[0].imageSmoothingEnabled=false;const s=c[1];c[0].globalAlpha=.55;c[0].drawImage(o,0,0,s.width,s.height);c[0].restore();stop();$('res').hidden=true;stage='hang';st=0;Crash.start(3.4,1,{steps:7,text:'ILLEGAL INSTRUCTION'});EyE.hang(3.4)}
  return false}
/* last thing drawn on the game's own canvas */
function after(x,cv,D,W,H,X,Y,R,real){if(on&&!calm){const p=pw();
    /* long before the rest: the tunnel behind the ball stays on the glass, keeps flying as blocks, and is replaced piece by piece */
    if(left<27){if((mt-=real)<0&&!Mosh.on){Mosh.hold(rnd(1.4,2.6)+p,{clear:R*1.9});mt=rnd(1.2,3)*(1.25-p)}Mosh.draw(x,D,W,H,real,{ball:[X,Y],vel:[0,0],cam:[Math.sin(performance.now()/900)*26*p,0],zoom:.02+.015*p,col:env.col()})}
    if(p>0){Vram.draw(x,cv,D,W,H,real,p,X,Y,R,env.col());EyE.rip(x,cv,D,W,H,X,Y,Math.min(W,H)*.5,real,p);bug(x,cv,D,X,Y,R,left<=4?1:left<11?.25+.05*(11-left):0)}}
  if(born>0)bug(x,cv,D,X,Y,R,Math.min(1,born/.9));if(fresh){load(x,cv,D,W,H);if(fresh<2.6)EyE.rip(x,cv,D,W,H,W/2,H/2,Math.min(W,H)*.6,real,.55*(1-fresh/2.6))}}
return{setup(e){env=e},step,after,born(t=1.5){born=t},get dark(){return stage==='dark'||stage==='boot'},get busy(){return!!stage},get dbg(){return{left,on,stage,fresh,born,ghost}},set left(v){left=v}};
})();
