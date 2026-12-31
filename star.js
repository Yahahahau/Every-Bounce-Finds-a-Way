/* The immortal core: about ten seconds in which nothing can hurt the ball and everything it touches breaks.
   One of EyE's processes, STATIC, is broken itself: touch it and the shield stops with an error.
   Motion after uiverse-io/galaxy (MIT): the ball that knocks a polygon into new shapes, csemszepp "nice-liger-66";
   lines running round a circle, a triangle and a square, mobinkakei "proud-ladybug-46"; flowers opening round a button,
   yaroslavas2001 "lovely-fox-50"; a card cut into glitching slices, 0xnihilism "moody-moth-91"; the line round a pill,
   SelfMadeSystem "quiet-panda-44". */
const Star=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,FULL=10,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,k)=>a+(b-a)*k,$=id=>document.getElementById(id);
const CANDY=['#ffd23f','#ff5c8a','#3a5fff','#5cf0c4'],INK='#15152b';
let L=null,env=null,live=false,it=null,t=0,grace=0,cool=0,now=0,stop=0,shards=[],ghosts=[],gt=0,fail=0,failAt=[0,0],combo=0,comboT=0,lastS=-1,pop=0;

/* ---- the polygon and the ball that beats it into shape: one loop is three seconds ---- */
const KEY=[[0,90,[91,50,91,50,29,86,30,86,30,86,30,86,30,14,30,14]],[.1425,90,[91,50,91,50,29,86,30,86,30,86,30,86,30,14,30,14]],[.285,135,[91,50,91,50,50,91,50,91,50,91,50,91,9,50,50,9]],[.4275,162,[63,11,91,50,63,89,63,89,63,89,63,89,16,74,16,26]],[.57,180,[29,14,71,14,91,50,91,50,71,86,71,86,30,86,9,50]],[.7125,245.5,[13,32,41,10,76,18,91,50,76,83,76,83,41,90,13,68]],[.8,336.5,[20,21,50,8,80,21,90,50,80,80,50,91,21,79,8,51]],[1,450,[91,50,91,50,29,86,30,86,30,86,30,86,30,14,30,14]]];
const HOPS=[[0,.285,1],[.285,.57,1.12],[.57,.8,1.02],[.8,1,.9]];
function shape(g,X,Y,r,sec,extra=0){let u=(sec/3)%1;if(u<0)u++;let i=0;while(i<KEY.length-2&&u>=KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],q=(u-a[0])/(b[0]-a[0]),e=q*q*(3-2*q),rot=(mix(a[1],b[1],e)+extra)/57.2958,c=Math.cos(rot),s=Math.sin(rot);g.beginPath();for(let k=0;k<16;k+=2){const x=(mix(a[2][k],b[2][k],e)-50)/41*r,y=(mix(a[2][k+1],b[2][k+1],e)-50)/41*r;g.lineTo(X+x*c-y*s,Y+x*s+y*c)}g.closePath()}
function hop(sec){const u=(sec/3)%1;for(const[a,b,h]of HOPS)if(u<b){const q=(u-a)/(b-a);return[4*q*(1-q)*h,q<.1?1-q*10:q>.92?(q-.92)*12:0]}return[0,0]}

/* ---- where it waits: on the way, a third in, out of every trap's reach ---- */
function plan(m){const line=[];let d=0;for(const g of m.segs)for(let u=0;u<g.L;u+=.5)line.push([(g.x+g.dx*u)*T,(g.y+g.dy*u)*T,d++]);
  const far=(l,x,y,r)=>l.every(o=>Math.hypot(o.x-x,o.y-y)>r),P=m.posts||[],near=line.slice(6).sort((a,b)=>Math.abs(a[2]-d*.32)-Math.abs(b[2]-d*.32));
  for(const r of[46,34])for(const[x,y]of near.slice(0,110))if(openAt(m,x,y)&&far(m.cps,x,y,120)&&far(m.gems,x,y,80)&&far(P,x,y,190)&&far([m.exit,m.start],x,y,260)&&!m.doors.some(q=>Math.abs(q.x-x)<q.hw+90&&Math.abs(q.y-y)<q.hh+90)&&!m.ents.some(e=>(e.k==='gate'||e.k==='sw')&&Math.hypot(e.x-x,e.y-y)<120||reaches(e,x,y,r)))return{x,y};return null}
function begin(m,o){L=m;live=!!o.live;env=o.env||env;t=grace=cool=stop=fail=pop=0;shards=[];ghosts=[];combo=0;hud(true);for(const d of m.doors)d.smash=0;it=null;if(!live||!o.want)return;if(m.core===undefined)m.core=plan(m);if(m.core){it={...m.core,got:0,s:1};for(const c of m.coins)if(Math.hypot(c.x-it.x,c.y-it.y)<46)c.got=1}}

/* ---- rules, on game time ---- */
const TRAPS={sp:1,saw:1,press:1,beam:1,spin:1,mine:1,hole:1};
function step(dt,b){if(!live)return;cool-=dt;comboT-=dt;if(comboT<0)combo=0;
  if(it&&!it.got&&Math.hypot(b.x-it.x,b.y-it.y)<b.r+30){it.got=1;env.found(on)}
  if(grace>0)grace-=dt;if(t<=0)return;
  smash(b,b.r+9);gt-=dt;if(gt<0&&!calm){gt=.045;if(Math.hypot(b.vx,b.vy)>160)ghosts.push({x:b.x,y:b.y,t:1,i:ghosts.n=(ghosts.n||0)+1,s:now})}
  t-=dt;const s=Math.ceil(t);if(s!==lastS){lastS=s;pop=1;if(s>0&&s<=3)env.snd('low')}if(t<=0)over(b)}
function on(){t=FULL;lastS=-1;grace=0;fail=0;pop=1;env.start();hud()}
function over(b){t=0;grace=.9;smash(b,46);env.end();env.snd('end');for(let i=0;i<20;i++)bit(b.x,b.y,CANDY[i%4],rnd(5,12),3+i%4,300);hud()}
/* STATIC got in: the shield does not end, it crashes */
function broke(b){if(t<=0)return;t=0;grace=1.4;fail=1.5;failAt=[b.x,b.y];smash(b,40);env.end();env.crash();hud()}
function smash(b,r){for(const e of L.ents){if(!TRAPS[e.k]||e.off||Math.abs(e.x-b.x)>420||Math.abs(e.y-b.y)>420||dread(e,b.x,b.y,env.time())>=r)continue;e.off=1;const at=e.k==='saw'?sawAt(e,env.time()):e.k==='mine'?mineAt(e,env.time()):e.k==='beam'||e.k==='spin'||e.k==='press'?[b.x,b.y]:[e.x+(e.sx||0)*20,e.y+(e.sy||0)*20];boom(e,at[0],at[1],b)}
  for(const d of L.doors)if(!d.smash&&d.open<.75&&Math.abs(d.x-b.x)<d.hw+r&&Math.abs(d.y-b.y)<d.hh+r){d.smash=1;d.want=1;d.open=1;d.t=0;boom({k:'door',len:Math.max(d.hw,d.hh)*2,dx:d.hw>d.hh?1:0,dy:d.hw>d.hh?0:1,x:d.x,y:d.y},d.x,d.y,b)}}
function bit(x,y,c,r,n,v,a=rnd(0,TAU),w=0){if(calm)return;const s=v*rnd(.25,1);shards.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,t:rnd(.6,1.15),r,n,c,a:rnd(0,6),w:rnd(-9,9),l:w})}
/* what is left of a trap still looks like the trap */
function boom(e,X,Y,b){combo++;comboT=1.2;stop=calm?0:.05;env.hit(combo,X,Y,e.k);const c=e.k==='door'?'acc':'hz',A=Math.atan2(b.vy,b.vx),toss=(x,y,r,n,w)=>bit(x,y,c,r,n,520,A+rnd(-1.1,1.1),w);
  if(e.k==='sp'){const n=Math.round(e.len/22);for(let i=0;i<n;i++){const a=-e.len/2+(i+.5)*e.len/n;toss(e.x+e.dx*a+e.sx*14,e.y+e.dy*a+e.sy*14,rnd(9,16),3)}}
  else if(e.k==='door'){const n=Math.round(e.len/24);for(let i=0;i<n;i++){const a=-e.len/2+(i+.5)*e.len/n;toss(e.x+e.dx*a,e.y+e.dy*a,rnd(9,14),4)}}
  else if(e.k==='beam'){for(let a=-e.half;a<=e.half;a+=20)toss(e.x+e.nx*a,e.y+e.ny*a,rnd(5,9),4,1)}
  else if(e.k==='spin'){for(let i=0;i<e.arms;i++){const q=env.time()/e.per*TAU+i*TAU/e.arms;for(let d=20;d<e.len;d+=26)toss(e.x+Math.cos(q)*d,e.y+Math.sin(q)*d,rnd(5,9),4,1)}for(let i=0;i<7;i++)toss(e.x,e.y,rnd(9,15),5)}
  else for(let i=0;i<13;i++)toss(X+rnd(-16,16),Y+rnd(-16,16),rnd(6,15),3+i%3)}
/* true: whatever is wrong here, it does not count now */
function safe(b){if(t<=0&&grace<=0)return false;if(L.eye&&cool<=0&&env.touch(b))cool=.8;return true}

/* ---- in the maze ---- */
function draw(x,b,real,c){if(!live)return;now+=real;stop=Math.max(0,stop-real);pop=Math.max(0,pop-real*3);const{ac,ink,bg,hz}=c;x.save();x.lineJoin='round';
  if(it&&it.got&&it.s>0)it.s-=real*4;if(it&&(!it.got||it.s>0)&&Sight.hit(it.x,it.y-6,96)){const k=Math.max(0,it.s),r=27*(it.got?2-k:1),[h,q]=hop(now),X=it.x,Y=it.y+12;x.globalAlpha=k;x.fillStyle=ac;x.globalAlpha=.16*k;x.beginPath();x.arc(it.x,it.y-6,62+5*Math.sin(now*3),0,TAU);x.fill();x.globalAlpha=k;for(let i=0;i<4;i++){const a=now*.9+i*TAU/4;x.fillStyle=CANDY[i];x.strokeStyle=ink;x.lineWidth=2.5;x.beginPath();x.arc(it.x+Math.cos(a)*56,it.y-6+Math.sin(a)*56,7,0,TAU);x.fill();x.stroke()}
    x.fillStyle=ink;shape(x,X,Y,r+4,now);x.fill();x.fillStyle=ac;shape(x,X,Y,r-1,now);x.fill();x.fillStyle=bg;shape(x,X,Y,r*.45,now,40);x.fill();x.fillStyle=ink;const y=Y-r-7-h*30;x.beginPath();x.ellipse(X,y,8*(1+q*.3),8*(1-q*.3),0,0,TAU);x.fill()}
  for(const g of ghosts){g.t-=real*3.4;if(g.t<=0)continue;x.globalAlpha=g.t*.6;x.fillStyle=CANDY[g.i%4];shape(x,g.x,g.y,b.r*(1+g.t*.55),g.s*3+g.i*.2,g.i*30);x.fill()}ghosts=Object.assign(ghosts.filter(g=>g.t>0),{n:ghosts.n});x.globalAlpha=1;
  for(const s of shards){s.t-=real;if(s.t<=0)continue;s.vy+=620*real;s.vx*=1-real*1.4;s.x+=s.vx*real;s.y+=s.vy*real;s.a+=s.w*real;const r=s.r*Math.min(1,s.t*3);x.fillStyle=c[s.c]||s.c;x.beginPath();if(s.l){const p=Math.cos(s.a)*r*1.8,q=Math.sin(s.a)*r*1.8,u=-Math.sin(s.a)*r*.4,v=Math.cos(s.a)*r*.4;x.moveTo(s.x-p-u,s.y-q-v);x.lineTo(s.x+p-u,s.y+q-v);x.lineTo(s.x+p+u,s.y+q+v);x.lineTo(s.x-p+u,s.y-q+v)}else for(let i=0;i<s.n;i++)x.lineTo(s.x+Math.cos(s.a+i*TAU/s.n)*r,s.y+Math.sin(s.a+i*TAU/s.n)*r);x.closePath();x.fill()}shards=shards.filter(s=>s.t>0).slice(-240);
  x.restore()}
/* the shield: a shell that keeps changing its shape, with four colours that run out */
function shell(x,b,real,c){if(!live)return;
  if(t>0){const low=t<3,k=t/FULL,r=b.r*(1.95+.22*Math.sin(now*5)+pop*.5);x.save();x.lineJoin=x.lineCap='round';if(low&&(t*2.5%1)<.32&&!calm)x.globalAlpha=.35;shape(x,b.x,b.y,r,now*1.6);x.strokeStyle=c.ink;x.lineWidth=11;x.stroke();x.strokeStyle=c.bg;x.lineWidth=6;x.stroke();const n=low?1:4;for(let i=0;i<4;i++){const a0=i/4;if(a0>=k)break;x.save();x.beginPath();x.moveTo(b.x,b.y);x.arc(b.x,b.y,r*2,now*2.4+a0*TAU,now*2.4+Math.min(k,a0+.25)*TAU);x.closePath();x.clip();shape(x,b.x,b.y,r,now*1.6);x.strokeStyle=low?CANDY[1]:CANDY[i];x.lineWidth=6;x.stroke();x.restore()}x.restore()}
  if(fail>0){fail-=real;const u=1.5-fail,n=9,R=b.r*2.6;x.save();x.translate(b.x,b.y);const f=Math.floor(now*14);for(let i=0;i<n;i++){const a=(Math.sin(f*7.1+i*31.7)*43758)%1,y=(i-n/2)*R*2/n,w=Math.sqrt(Math.max(0,R*R-y*y))*2;if(a>.55-u*.25)continue;x.fillStyle=['#000','#fff',CANDY[1],CANDY[2]][(i+f)%4];x.globalAlpha=cl(fail*1.6,0,1);x.fillRect(-w/2+a*46*(1+u),y,w,R*2/n-3)}x.restore()}}

function windows(x,b){if(!live||fail<=0)return;const u=1.5-fail,R=b.r*2.6;const d=Win.dialog({title:'SHIELD.EXE',icon:'x',text:'SHIELD.EXE has stopped working.',buttons:['Close']}),z=Win.unit(x);for(let i=0;i<Math.min(7,u*12|0);i++)Win.put(x,d,b.x+(i-3)*7*z,b.y-R-80*z+i*7*z,Math.min(1,fail*4));}

/* ---- the clock on top ---- */
const pw=document.createElement('div');pw.id='pow';pw.hidden=true;pw.innerHTML='<svg class="ln" aria-hidden="true"><rect class="a" pathLength="100"/><rect class="b" pathLength="100"/></svg><canvas width="80" height="80" aria-hidden="true"></canvas><span></span><b></b>';$('hud').append(pw);const pg=pw.querySelector('canvas').getContext('2d'),num=pw.querySelector('b'),lab=pw.querySelector('span'),run=pw.querySelector('.b');let state='',shown=-1,hid=0;
function hud(off){if(off){pw.hidden=true;pw.style.animation='';state='';clearTimeout(hid);return}const s=t>0?'on':fail>0?'err':'out';if(s===state)return;if(s==='out'&&state!=='on'){return}state=s;pw.hidden=false;clearTimeout(hid);pw.className=s;shown=-1;lab.textContent=env.say(s==='err'?'พลังเออร์เรอร์':'อมตะ');pw.dataset.t=lab.textContent;if(s==='err')num.textContent='!';if(s!=='on')hid=setTimeout(()=>{pw.hidden=true;state=''},s==='err'?1500:420)}
/* the level is won: the clock is no longer needed. It curls up into a ball and follows the other one through the door */
function leave(){if(t<=0&&fail<=0&&pw.hidden)return;if(t>0){t=0;grace=.9;env.end()}fail=0;it=null;if(pw.hidden)return;clearTimeout(hid);state='bye';const go=()=>{if(state==='bye')hud(true)};hid=setTimeout(go,900);if(!pw.animate)return go();const c=getComputedStyle(pw),r=pw.getBoundingClientRect(),[X,Y]=env.ball(),dx=X-r.left-r.width/2,dy=Y-r.top-r.height/2,h=r.height/2;pw.style.animation='none';
  if(calm){pw.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}).onfinish=e=>{go();e.target.cancel()};return}
  for(const q of pw.children)q.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.3)'}],{duration:190,fill:'forwards',easing:'ease-in'}).onfinish=e=>setTimeout(()=>e.target.cancel(),760);
  const cut=(w)=>`inset(0 ${Math.max(0,r.width/2-w)}px round ${h}px)`;
  pw.animate([{clipPath:cut(r.width/2),transform:'none'},{clipPath:cut(r.width/2),transform:'scale(1.08,.86)',offset:.14},{clipPath:cut(h),transform:'scale(.9,1.12)',offset:.4,easing:'cubic-bezier(.5,-.5,.9,.6)'},{clipPath:cut(h),transform:`translate(${dx*.1}px,${-26}px) scale(1.05,.95)`,offset:.58,easing:'cubic-bezier(.6,0,.9,.5)'},{clipPath:cut(h),transform:`translate(${dx}px,${dy}px) scale(.05)`}],{duration:720,fill:'forwards'}).onfinish=e=>{go();e.target.cancel()}}
function frame(){if(state!=='on')return;run.style.strokeDasharray=(t/FULL*100).toFixed(1)+' 100';const s=Math.ceil(t);if(s!==shown){shown=s;num.textContent=s;pw.classList.toggle('low',s<=3);if(!calm&&num.animate)num.animate([{transform:'scale(1.55,.7)'},{transform:'scale(.86,1.2)',offset:.4},{transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.9,.3,1)'})}pg.clearRect(0,0,80,80);const c=getComputedStyle(pw).color;pg.fillStyle=c;shape(pg,40,50,25,now*1.4);pg.fill();const[h]=hop(now*1.4);pg.beginPath();pg.arc(40,18-h*9,7,0,TAU);pg.fill()}

/* ---- the card Blue holds up ---- */
const card=document.createElement('section');card.id='core';card.hidden=true;card.setAttribute('role','dialog');
const FR=['<circle r="32" cx="40" cy="40" pathLength="200"/>','<polygon points="43 8 79 72 7 72" pathLength="221"/>','<rect x="8" y="8" width="64" height="64" pathLength="256"/>'],ROWS=[['พังทุกอย่างที่ขวาง','หนาม เลื่อย เลเซอร์ หลุมดำ แม้แต่ประตูล็อก'],['ลบลูกน้องได้ทันที','แค่แตะ BLINK กับ SPIT ก็หาย ไม่ต้องพุ่งแรง'],['อย่าแตะ STATIC','มันซ่าจนพลังเออร์เรอร์ แล้วเกราะจะหายไปเลย']];
card.innerHTML='<div class="cc"><canvas class="bl" width="336" height="186" aria-hidden="true"></canvas><div class="he"><canvas class="hv" aria-hidden="true"></canvas><h2></h2><em></em></div><div class="rs">'+ROWS.map((r,i)=>`<div class="rw k${i}"><span class="fr"><svg viewBox="0 0 ${i===1?86:80} 80" aria-hidden="true">${FR[i]}</svg><i></i><canvas width="120" height="120"></canvas></span><p><b></b><small></small></p></div>`).join('')+'</div><button class="ok"><span></span>'+[0,1,2,3,4,5].map(i=>`<i class="fl f${i}"><u></u><u></u><u></u><u></u></i>`).join('')+'</button></div>';document.body.append(card);
const cc=card.querySelector('.cc'),hv=card.querySelector('.hv'),bl=card.querySelector('.bl'),ok=card.querySelector('.ok'),ims=[...card.querySelectorAll('.rw canvas')];let cb=null,ct=0,busy=false,mob=[];
function open(f){cb=f;ct=0;busy=false;card.hidden=false;card.className=View.H<610&&View.W>640?'wide':'';card.querySelector('h2').textContent=env.say('แกนอมตะ');card.querySelector('em').innerHTML=`<b>${FULL}</b> ${env.say('วินาที')}`;ROWS.forEach((r,i)=>{const p=card.querySelectorAll('.rw')[i];p.querySelector('b').textContent=env.say(r[0]);p.querySelector('small').textContent=env.say(r[1])});ok.firstChild.textContent=env.say('เข้าใจแล้ว');mob=['blink','static'].map((k,i)=>Object.assign(Imps.make({k,x:0,y:0,nx:0,ny:-1},i),{open:1,s:'wake',t:.2}));card.tabIndex=-1;card.focus({preventScroll:true});env.snd('card')}
/* it does not close: the ball swallows it */
function shut(){if(busy||card.hidden)return;busy=true;env.snd('gulp');const go=()=>{card.hidden=true;busy=false;const f=cb;cb=null;f&&f()};if(calm||!cc.animate)return go();const r=cc.getBoundingClientRect(),[X,Y]=env.ball(),dx=X-r.left-r.width/2,dy=Y-r.top-r.height/2;card.classList.add('bye');cc.animate([{transform:'none'},{transform:'scale(1.04,.94)',offset:.22},{transform:`translate(${dx*.25}px,${dy*.25}px) scale(.62,.8) rotate(-4deg)`,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.02) rotate(14deg)`}],{duration:460,easing:'cubic-bezier(.4,0,.7,.4)',fill:'forwards'}).onfinish=e=>{go();e.target.cancel()}}
ok.onclick=shut;card.onclick=e=>{if(e.target===card)shut()};
addEventListener('keydown',e=>{if(!card.hidden&&(e.code==='Escape'||e.code==='Space'||e.code==='Enter')){e.preventDefault();e.stopImmediatePropagation();shut()}},true);
function page(real,blue){if(card.hidden)return;ct+=real;const d=Math.min(View.dpr,2),w=hv.clientWidth,h=hv.clientHeight;if(!w)return;if(hv.width!==Math.round(w*d)||hv.height!==Math.round(h*d)){hv.width=Math.round(w*d);hv.height=Math.round(h*d)}const g=hv.getContext('2d');g.setTransform(d,0,0,d,0,0);
  /* a floor of traps scrolls by, the shape keeps rolling over it */
  g.fillStyle=CANDY[2];g.fillRect(0,0,w,h);const X=w*.7,r=h*.2,Y=h-22-r,v=ct*120;g.fillStyle='rgba(255,255,255,.13)';for(let i=0;i<26;i++){const x=((i*97-v*.3)%(w+60)+w+60)%(w+60)-30,y=(i*53)%(h-30);g.beginPath();g.arc(x,y,2.4,0,TAU);g.fill()}g.fillStyle=INK;g.fillRect(0,h-22,w,22);
  for(let i=0;i<Math.ceil(w/64)+2;i++){const x=w+30-((v+i*64)%(w+90)),hit=x<X+r*.7;g.fillStyle=CANDY[1];if(!hit){g.beginPath();for(let j=0;j<2;j++){g.moveTo(x+j*20-20,h-21);g.lineTo(x+j*20-10,h-44+j*4);g.lineTo(x+j*20,h-21)}g.fill()}else{const u=(X+r*.7-x)/120;if(u<1)for(let j=0;j<4;j++){const q=j*1.7+i,px=x-60*u-j*9,py=h-34-(70+j*22)*u+150*u*u;g.beginPath();for(let n=0;n<3;n++)g.lineTo(px+Math.cos(q+u*9+n*2.09)*9*(1-u*.6),py+Math.sin(q+u*9+n*2.09)*9*(1-u*.6));g.closePath();g.fill()}}}
  g.fillStyle=INK;shape(g,X,Y,r+4,ct);g.fill();g.fillStyle=CANDY[0];shape(g,X,Y,r,ct);g.fill();g.fillStyle='#fffdf5';shape(g,X,Y,r*.42,ct,40);g.fill();const[u,q]=hop(ct),R=h*.115,by=Y-r-R-2-u*(Y-r-R*2-12);env.pic(g,X,by,R,q*.28);
  ims.forEach((c,i)=>{const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,120,120);if(!i){const s=Math.sin(ct*3),k=s>0?1:0;g.fillStyle=CANDY[1];for(let j=0;j<3;j++){const a=k?(j-1)*.5*s:0,dy=k?s*(18+j*7):0;g.save();g.translate(32+j*28+(j-1)*s*k*9,82-dy);g.rotate(a);g.beginPath();g.moveTo(-15,8);g.lineTo(0,-34);g.lineTo(15,8);g.closePath();g.fill();g.restore()}}
    else{const e=mob[i-1];e.lx=Math.sin(ct*1.7+i);e.ly=.3;const z=3.4,G=Imps.sprite(e,0),j=i===2&&!calm?Math.round(Math.sin(ct*31)*2):0,gone=i===1&&ct%3>2.1;for(let a=0;a<30;a++)for(let b=0;b<30;b++){const v=G[a*30+b];if(!v)continue;const sx=gone?((a*7+b*13)%11-5)*(ct%3-2.1)*34:0,sy=gone?((a*3+b*5)%9-3)*(ct%3-2.1)*40:0;g.fillStyle=['','#000','#fff','#ff2850'][v];g.fillRect(9+b*z+sx+(i===2&&(a>>2)%3===((ct*9|0)%3)?j*3:j),9+a*z+sy,z+.3,z+.3)}}});
  /* Blue looks over the edge, with room for both of his hands, and with or without pixels like everywhere else */{const g=bl.getContext('2d'),k=6;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,336,186);(rg=rg||Rig.make()).draw(g,28*k,35*k,9*k,Rig.play('cheer',ct),{slot:'core'})}}
let rg=null;
return{begin,leave,step,safe,draw,shell,windows,frame,open,page,broke,shape,hop,on,FULL,get god(){return live&&t>0},get slow(){return stop>0?.12:1},get left(){return t},get reading(){return!card.hidden},get item(){return it},get dbg(){return{t,grace,fail,it,shards:shards.length,combo}},set left(v){t=v}};
})();
