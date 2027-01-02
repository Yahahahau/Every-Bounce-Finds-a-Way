{
const $=(M=>id=>{const e=M[id];return e&&e.isConnected?e:M[id]=document.getElementById(id)})({}), TAU=Math.PI*2,R=300, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- saved progress ---------- */
const PRE={soft:{n:'นุ่มนิ่ม',soft:1.25,stretch:.8,wob:.7,hold:1.4},rubber:{n:'ลูกยาง',soft:1,stretch:1,wob:1,hold:1},jelly:{n:'เยลลี่',soft:1.35,stretch:1.1,wob:1.7,hold:1.1},toon:{n:'การ์ตูน',soft:1.5,stretch:1.7,wob:1.2,hold:1.8},hard:{n:'ลูกแก้ว',soft:.25,stretch:.2,wob:.2,hold:.2}};
const SET0={pre:'rubber',soft:1,stretch:1,wob:1,hold:1,vol:.8,shake:1,sens:1,line:true,slow:true,echo:true,q:'auto',fps:false,edge:'mix',lang:'th',mus:.7,focus:'even',track:'all',viz:'bars',bnc:'soft',punch:1,mute:false,tear:true,dim:0,hov:true,cur:true,curt:true,intro:true,ui:'auto',bpx:true,lq:'auto'};Silk.use(()=>sv.set.bpx===false);
let sv={done:{},big:{},own:{},coins:0,skin:'ball',trail:'ribbon',last:LV[0].id,free:null,ch:0,set:{...SET0}};
try{const n=localStorage.getItem('zz.v1');if(n)Object.assign(sv,JSON.parse(n));}catch{}
for(const k in sv.stars||{})sv.done[k]=1;delete sv.stars;delete sv.best; // first version kept stars
if(sv.tale&&sv.last===LV[PART2-1].id&&sv.done[sv.last]){sv.last=LV[PART2].id;sv.ch=6}
if(sv.tale2&&sv.last===LV[PART3-1].id&&sv.done[sv.last]){sv.last=LV[PART3].id;sv.ch=8}
if(sv.tale3&&sv.last===LV[PART4-1].id&&sv.done[sv.last]){sv.last=LV[PART4].id;sv.ch=10}
sv.set={...SET0,...sv.set};LANG=sv.set.lang;document.documentElement.lang=LANG;walk(document.body);const SD={...SET0};let FX=sv.set; // the bots always play with default feel
let kept=true;const save=()=>{sv.t=Date.now();try{localStorage.setItem('zz.v1',JSON.stringify(sv));kept=true}catch{kept=false}Cloud.touch()},at=id=>Math.max(0,LV.findIndex(l=>l.id===id));
/* ---------- sound: samples only, pitched along a pentatonic scale ---------- */
let AC,buf={},lastPing=0;
const engine=()=>{/* a few hundredths of a second in hand, so that a busy moment does not tear a hole in the song; more where that has happened before (music.js, guard) */let hint='balanced';try{if(localStorage.getItem('zz.snd'))hint='playback'}catch{}const A_=window.AudioContext||window.webkitAudioContext;let a;try{a=new A_({latencyHint:hint})}catch{a=new A_()}a.onerror=()=>{if(AC===a)revive()};return a};
function wake(){if(window.CLIP)return;
  if(!AC){try{AC=engine()}catch{return}
    for(const k in window.SND||{}){const b=atob(SND[k]),u=Uint8Array.from(b,x=>x.charCodeAt(0));AC.decodeAudioData(u.buffer,d=>buf[k]=d,()=>{})}
    Glitch.init(AC);Bounce.init(AC);if(window.START95){fetch(START95).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b,d=>buf.start95=d,()=>{})).catch(()=>{});setTimeout(()=>Music.ready('win95'),9000)}}
  if(AC.state!=='running')AC.resume().catch(()=>{});Intro.on?Music.prime(AC):Music.start(AC);
}
/* the sound engine has died: a new one takes its place, and everything that was decoded already is kept */
function revive(){const old=AC;let a;try{a=engine()}catch{return false}AC=a;lastPing=0;up95=null;Glitch.init(AC);Bounce.init(AC);Music.rebuild(AC);if(AC.state!=='running')AC.resume().catch(()=>{});try{old&&old.state!=='closed'&&old.close().catch(()=>{})}catch{}return true}
function play(k,vol=1,rate=1){
  vol*=sv.set.vol*1.25;if(vol<.01||!AC||!buf[k]||sim)return;
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf[k];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(Music.sfx||AC.destination);s.start();Music.duck(k,vol);
}
/* hit = impact speed, r = ball size, x = place across the screen (-1 to 1), o = what it hit and where (see bounce.js) */
function squish(hit,r,x,vol=1,o){
  if(!AC||sim||sv.set.vol<.01)return;Bounce.play(Music.sfx||AC.destination,{mat:'soft',tune:false,...o,hit:clamp((hit-60)/1050,0,1),size:r,x:x||0,vol:vol*sv.set.vol*1.15,scale:Music.playing&&sv.set.mus>0&&Music.now?Music.now.scale:null});Music.duck('spring',vol)}
function ping(n,hit){
  if(!AC||AC.currentTime-lastPing<.035)return;lastPing=AC.currentTime;
  const m=(n-3)%28,i=m<15?m:28-m,tune=Music.playing&&sv.set.mus>0&&Music.now,semi=(tune?tune.scale:[0,2,4,7,9])[i%5]+12*(i/5|0)-(tune?24.75:19); // with music on, every bounce is a note of the song's key
  play('ping',clamp(.5+hit/1200,.5,1.3),2**(semi/12));
}

let lastT=0;window.tickSnd=r=>{const n=performance.now();if(n-lastT>45){lastT=n;wake();play('tick',.35,r)}};
/* ---------- state of a run ---------- */
let L=null,cfg=null,lv=-1,st='demo',ball=null,wt=0,time=0,paused=false,gemsGot=0,deaths=0,front=0,dead=0,cp=null,dash=0,bits=[],pops=[],waves=[],shake=0,kick={x:0,y:0,vx:0,vy:0},overT=0,why=null,sim=false,deep=null,zoom=1,lastHit=0,moved=0,vx=null,runCoins=0,combo=0,comboT=0;
function mkBall(x,y){return{x,y,vx:0,vy:0,r:BR,cd:0,tr:[],hold:0,dr:0,ea:0,eb:0,va:0,vb:0,ct:0,nx:0,ny:-1,sz:0,hf:0,n:3,on:9,sq:0,spin:0,lx:0,ly:0}}
/* how hard a level's own creatures are: rises with the chapter, and gives way a little each time they beat you here. A win forgets it */
const fell={},heatOf=l=>Math.max(-.9,(deep?Math.min(5,deep.n*.45):l.ch+(l.eye?0:lv%6*.12))-Math.min(2.6,(fell[deep?'d':lv]||0)*.55));
const KINDS=[['blink','spit'],['leak','blink','spit','static'],['lag','static','leak','spit','blink'],['lag','leak','spit','blink','static']];
function foes(l){const c=deep?Math.min(3,deep.n/2|0):l.ch||0,i=deep?deep.n:lv%6;return{kinds:KINDS[Math.min(3,c)],turn:l.eye?0:Math.max(0,i-1),hard:heatOf(l)/5,n:l.eye?2+Math.min(4,c):!sv.pow?0:deep?(deep.n?1+(deep.n>5?1:0):0):i?1+(c>1&&i%2?1:0)+(c>3&&i>2?1:0):0}}
function begin(l,state){
  if(!sim){aim=null;warped=0;Bot.reset();Hole.reset();Mosh.stop();bugged=false}cfg=l;L=mazeOf(l);st=state;wt=0;time=0;gemsGot=0;deaths=0;dead=0;dash=0;front=L.chase?-7:0;moved=0;if(!sim)dust.clear();bits=[];pops=[];waves=[];shake=0;why=null;pilot.path=null;pilot.leg=0;
  for(const d of L.doors){d.open=d.want=d.t=d.shake=0;d.smash=0}if(!sim){vx=null;runCoins=0;combo=0}for(const g of L.gems)g.got=0;for(const c of L.coins){c.got=0;c.x=c.x0;c.y=c.y0}for(const c of L.cps)c.on=0;for(const e of L.ents)if(e.k==='sw'){e.on=0;e.pulse=0}
  if(!sim&&AC&&deep)Foley.init(AC,Music.sfx,()=>sv.set.mute?0:sv.set.vol);Fresh.begin(L);if(L.odd)Odd.reset(L);Odd.begin(L,{auto:sim||state==='demo'});if(!sim){Break.begin(L);if(L.hue===undefined){L.hue=null;if(deep||L.odd||cfg.id==='deep')Hue.make(L,l.c[0],l.spec?l.spec.seed:1)}hueK=0}if(L.pz&&!sim)Riddle.begin(L,state!=='demo');if(L.tw)Grin.begin(L,{live:!sim&&state!=='demo',auto:sim||state==='demo'});else if(!sim)Grin.off();if(L.nt)Night.begin(L,{live:!sim&&state!=='demo',auto:sim||state==='demo'});else if(!sim)Night.off();if(!sim||L.eye){Blue.begin(L,{live:!sim&&!L.pz&&!L.tw&&!L.nt&&!L.odd&&state!=='demo',lv:deep||l.eye?-1:lv,deep:deep?deep.n:0});if(!sim)Kin.reset();EyE.begin(L,eyeBox,!sim&&state!=='demo');Talk.hide();if(!sim){const q=!!L.eye&&sv.set.q==='auto';if(q!==thin){thin=q;size()}}Imps.begin(L,{env:impBox,live:!sim&&!L.pz&&!L.tw&&!L.nt&&!L.odd&&state!=='demo',...foes(l)});if(!sim)Scar.begin(L,{live:state!=='demo'&&Imps.on,posts:Imps.posts,eye:!!l.eye,clear:clearLine});{const live=!sim&&state!=='demo';Star.begin(L,{env:starBox,live,want:live&&!L.pz&&!L.tw&&!L.nt&&(!L.odd||L.odd==='smash')&&(L.odd||l.eye||deep&&deep.n%2===1||!deep&&lv>1&&lv%3!==0)})}}/* what belongs to a later wave is not there yet */if(L.waves)for(const e of L.ents)if(e.wave!==undefined)e.off=1;L.hasLock=!!L.shape||L.doors.some(d=>d.sides);cp={x:L.odd?L.start.x:0,y:L.odd?L.start.y:0,d:0,n:3,leg:0};ball=mkBall(cp.x,cp.y);kick.x=kick.y=kick.vx=kick.vy=0;if(!sim){look.x=look.y=0;if(state!=='demo'){cam.x=cp.x;cam.y=cp.y;cam.s=view().s*.55}else{cam.x=0;cam.y=0}}
}
const dust=Dust.room({open:(X,Y)=>!L||openAt(L,X,Y),wet:()=>!!(L&&L.water)}),burst=(x,y,n,c,pw=1)=>{if(!sim&&!calm)dust.burst(x,y,n,c||2,pw)},wave=(x,y,n,r,c=2)=>{if(!sim)waves.push({x,y,n,r,c,t:0})};
function shoot(dx,dy,sp){ // direction * power
  if(L.tw&&ball.rode!==undefined){const l=Math.hypot(dx,dy)||1;if(Grin.ride(ball,dx/l,dy/l)){sp=(sp||430+680*l)*1.45;ball.rode=undefined;if(!sim){wave(ball.x,ball.y,8,190);play('dash',.7,.9);shake=Math.max(shake,.4)}}}
  if(st==='ready'){st='play';Hint.hide()}const b=ball,p=Math.hypot(dx,dy)||1,v=sp||430+680*p,w=L.water?.92:1;
  b.vx=dx/p*v*w;b.vy=dy/p*v*w;b.still=0;b.hold=0;b.ct=0;b.was=0;b.rt=9;dash++;moved=1;if(L.pz)Riddle.shot(v);const a=Math.atan2(dy,dx),k=p*13*soft(b);b.va+=k*Math.cos(2*a);b.vb+=k*Math.sin(2*a);
  if(!sim){dust.launch(b.x,b.y,b.vx,b.vy,Math.min(1,Math.hypot(b.vx,b.vy)/1100));if(st!=='demo'){play('spring',.3,.92+.22*Math.min(1,p));squish(260+500*p,20,fpos.x/W*2-1,.42,{mat:'soft'})}}
}
function kill(e){
  if(dead||st==='win')return;/* its own kind looks back */if(e.k==='gaze'&&!sim&&st!=='demo'&&Kin.on&&Kin.mirror(ball)){const a=ball;strain(a,.5,Math.atan2(EyE.at.y-a.y,EyE.at.x-a.x));shake=Math.max(shake,calm?0:.6);wave(a.x,a.y,6,220,[240,242,250]);wave(EyE.at.x,EyE.at.y,8,260,[240,242,250]);pops.push({x:a.x,y:a.y-58,t:1.3,s:say('จ้องกลับ!')});if(AC){play('bass',.7,1.1);Foley.play('zap',{v:.4,r:.8});Glitch.play('blast',{d:.2,v:.34,r:1.5})}return}if(e.k==='eye'&&!sim){fell[lv]=(fell[lv]||0)+1;EyE.caught(ball);dead=1e9;deaths++;aim=null;shake=1;$('hud').hidden=true;Hint.hide();return}if(!sim&&st!=='demo'&&(e.k==='gaze'||e.k==='imp')){const k=deep?'d':lv;fell[k]=(fell[k]||0)+.5}bugged=!sim&&(!!L.eye||e.k==='imp');const hole=e.k==='hole'&&!sim&&!Hole.calm;dead=.62;deaths++;const b=ball;if(hole){dead=Hole.SUCK+.62;Hole.swallow(e,b,st==='demo');b.tr=[]}else{if(!sim&&Kin.on){Kin.melt(b);wave(b.x,b.y,b.n,170,[240,242,250]);if(st!=='demo'&&AC)Glitch.play('die',{v:.3,r:1.25})}else if(!sim){const q=ballBits();dust.die(b.x,b.y,b.vx,b.vy,q);wave(b.x,b.y,b.n,170,q[0]);wave(b.x,b.y,b.n,104,q[1%q.length])}}shake=hole?.5:1;aim=null;lastHit=e.k;if(!sim&&st!=='demo')Blue.died(e);
  if(!sim&&st!=='demo'){if(!hole){play('splat',.75);squish(1000,30,0,1,{mat:'land'})}if(deep&&--deep.lives<=0){st='lose';overT=hole?Hole.SUCK+.4:.8}}
}
let bugged=false;
/* what the ball is made of, as it is dressed today */const ballBits=()=>Skins.parts(sv.skin,css(col[2])).map(hex);
function respawn(){if(bugged){bugged=false;Mosh.hold(1.5,{force:1})}const b=mkBall(cp.x,cp.y);b.n=cp.n;ball=b;b.dr=1;pilot.path=null;pilot.leg=cp.leg;pilot.wait=0;if(L.chase)front=cp.d-9;if(L.tw)Grin.again(cp);if(L.nt)Night.again(cp);Fresh.again(L);if(L.odd)Odd.again(L);if(L.eye){EyE.back(cp);if(!sim){Imps.reset();Rot.born(1);Glitch.play('chop',{v:.3,r:1.2})}}for(const d of L.doors)if(d.timed&&!d.smash){d.want=0;d.t=0}wave(cp.x,cp.y,6,90);if(!sim){if(Kin.on)Kin.gather(cp.x,cp.y);else dust.birth(cp.x,cp.y,ballBits())}if(!sim&&Hole.sw){Hole.rebirth(cp.x,cp.y);b.dr=0;shake=.5}else if(!sim&&st!=='demo')play('tick',.5,.8)}
function hitWall(b,nx,ny,hit,door){
  pressBall(b,nx,ny,hit,FX);b.w={nx,ny};const f=b.hf*FX.shake;kick.vx-=nx*f*190;kick.vy-=ny*f*190;
  const x=b.x-nx*b.r,y=b.y-ny*b.r;if(L.tw){Grin.knock(hit);if(door&&door.tag)Grin.ram(door,hit)}if(door&&door.glass){if(Fresh.crack(door)&&!sim)Break.go({k:'glass',x:door.x,y:door.y,hw:door.hw,hh:door.hh},x,y,{vx:-nx*hit,vy:-ny*hit},wt)}else if(door){door.shake=1;if(!sim&&st!=='demo')play('tick',.6,.5);if(door.sides&&b.n===door.sides&&!door.want){openDoor(door);return}}
  else if(hit>150){b.n=b.n>=8?3:b.n+1;b.on=0;if(L.hasLock&&st!=='demo')pops.push({x:x+nx*46,y:y+ny*46,t:1,s:b.n})}
  wave(x,y,b.n,64);if(!sim&&wt-(b.dw||-1)>.05){b.dw=wt;dust.wall(x,y,nx,ny,hit,b.vx,b.vy);if(Kin.on)Kin.knock(x,y,nx,ny,hit,st!=='demo'&&!!AC)}
  if(st!=='demo'){const v=Math.hypot(b.vx,b.vy)||1,bad=L.eye?.55:Scar.near(b.x,b.y),o={mat:Star.god&&!sim?'core':door?'door':bad>.6&&!L.eye?'slime':Bounce.room(cfg.ch||0),tune:true,glance:Math.abs(b.vx*ny-b.vy*nx)/v,room:sim?0:reach(L,b.x,b.y,nx,ny),bug:bad};if(sv.set.bnc==='note'){ping(b.n*2,hit);squish(hit,20,fpos.x/W*2-1,.4,o)}else squish(hit,20,fpos.x/W*2-1,1,o)}
}
/* a release with no pull is a brake: the ball stops where it is and currents let it be until the next shot */
const moving=b=>!b.still&&(b.hold>0||Math.hypot(b.vx,b.vy)>30);
function brake(){
  const b=ball;if(st!=='play'&&st!=='demo'||dead||!moving(b))return;const sp=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx);b.vx=b.vy=0;b.hold=0;b.ct=0;b.was=0;b.still=1;strain(b,.2+Math.min(.3,sp/2600),a);
  wave(b.x,b.y,6,84);if(!sim)dust.brake(b.x,b.y,Math.cos(a)*sp,Math.sin(a)*sp);if(!sim&&st!=='demo'){play('tick',.5,.55);squish(200+sp*.45,24,fpos.x/W*2-1,.7,{mat:'land'})}
}
/* money: banked the moment it is touched, dying takes nothing back */
/* 1234 -> 1.2K, 10002 -> 10K: always rounded down, so it never promises more than there is. The shop shows the exact sum */
const brief=n=>{for(const[d,u]of[[1e9,'B'],[1e6,'M'],[1e3,'K']])if(n>=d){const v=n/d;return(v>=100?Math.floor(v):Math.floor(v*10)/10)+u}return String(n)};
let saveT;const earn=n=>{if(sim||st==='demo')return;sv.coins=(sv.coins||0)+n;runCoins+=n;clearTimeout(saveT);saveT=setTimeout(save,500)};
function chime(k){if(!AC||sim||st==='demo'||!buf.ping||sv.set.vol<.01)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf.ping;s.playbackRate.value=2**(([0,2,4,7,9][k%5]+12*Math.min(2,k/5|0)+5)/12);g.gain.value=.24*sv.set.vol;s.connect(g).connect(Music.sfx||AC.destination);s.start()}
function openDoor(d){d.want=1;if(d.timed)d.t=d.timed;wave(d.x,d.y,d.sides||4,150);shake=Math.max(shake,.4);if(!sim&&st!=='demo'){play('win',.35,1.3);play('bass',.35,1.2)}if(!sim)dust.door(d.x,d.y,d.hw,d.hh)}
/* ---------- physics ---------- */
let impHit=null;
function step(dt){
  wt+=dt;const b=ball;if(L.eye&&!dead)EyE.step(dt,b,st,heatOf(cfg));impHit=Imps.on&&!dead&&st!=='win'&&!sim?Imps.step(dt,b):null;if(!sim&&!dead&&st!=='win')Star.step(dt,b);
  for(const d of L.doors){if(d.t>0){d.t-=dt;if(d.t<=0){d.want=0;if(!sim&&st!=='demo')play('tick',.7,.6)}}const inWay=!d.want&&Math.abs(b.x-d.x)<d.hw+b.r&&Math.abs(b.y-d.y)<d.hh+b.r;d.open+=((d.want||inWay&&d.open>.5?1:0)-d.open)*(1-Math.exp(-dt*(d.want?11:7)));if(d.want&&d.open>.985)d.open=1}
  if(L.chase&&moved&&!dead&&st!=='win')front+=dt*L.chase;
  if(dead)return;
  b.cd-=dt;b.on+=dt;
  if(b.hold>0){b.hold-=dt;return die(b)}
  if(L.water){const k=Math.exp(-dt*.75);b.vx*=k;b.vy*=k}
  Fresh.step(L,dt,b,wt,sim?FBq:FB);if(L.odd&&Odd.step(L,dt,b,sim||st==='demo'?OBq:OB))return;
  for(const e of L.ents){
    if(e.off||b.still&&(e.k==='flow'||e.k==='hole'))continue;
    if(e.k==='flow'){const a=(b.x-e.x)*e.dx+(b.y-e.y)*e.dy,c=(b.x-e.x)*e.nx+(b.y-e.y)*e.ny;if(Math.abs(a)<e.hw&&Math.abs(c)<e.hh){b.vx+=e.fx*dt;b.vy+=e.fy*dt}}
    else if(e.k==='hole'&&!(Star.god&&!sim)){const x=e.x-b.x,y=e.y-b.y,q=Math.hypot(x,y);if(q<e.R&&q>1&&clearLine(b.x,b.y,e.x,e.y)){const f=e.pull*(1-q/e.R)**1.4;b.vx+=x/q*f*dt;b.vy+=y/q*f*dt}}
    else if(e.k==='gate'&&b.cd<=0&&Math.hypot(b.x-e.x,b.y-e.y)<e.r){const o=e.to,s=e.back?1:-1,v=Math.max(Math.hypot(b.vx,b.vy)*.75,380);if(!sim)dust.gate(e.x,e.y,o.x,o.y,o.dx*s,o.dy*s);wave(e.x,e.y,20,90);b.x=o.x;b.y=o.y;b.vx=o.dx*s*v;b.vy=o.dy*s*v;b.cd=.45;b.tr=[];b.rt=9;b.ct=0;strain(b,.5,Math.atan2(b.vy,b.vx));wave(o.x,o.y,20,90);warped=1;if(!sim&&st!=='demo')play('dash',.5,1.3)}
    else if(e.k==='sw'&&!e.door.want&&Math.hypot(b.x-e.x,b.y-e.y)<b.r+20){e.on=1;e.pulse=1;openDoor(e.door);wave(e.x,e.y,5,120);if(!sim&&st!=='demo')play('ping',.8,1.5)}
  }
  /* near the way out there is nothing left to aim for: it pulls the ball in */if(L.exit.s===undefined&&!L.exit.shut&&!Tale.on&&Hole.tug(L.exit,b,dt)){b.still=0;b.safe=wt}
  if(L.pz)Riddle.step(dt,b);if(L.tw)Grin.step(dt,b);if(L.nt)Night.step(dt,b);
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  for(let k=0;k<3;k++){const h=solid(L,b.x,b.y,b.r);if(!h)break;b.x=h.x;b.y=h.y;const vn=b.vx*h.nx+b.vy*h.ny;if(vn<0){const hit=-vn,z=h.pz,e=z&&z.k!=='two'&&z.k!=='umb'?1.34:1.92,ux=b.vx,uy=b.vy,sp=z?Math.hypot(ux,uy):0,nx=h.nx,ny=h.ny;b.vx-=e*vn*nx;b.vy-=e*vn*ny;if(hit>70)hitWall(b,nx,ny,hit,h.door);if(z)(L.nt?Night:L.tw?Grin:Riddle).hit(z,b,sp,{nx,ny},ux,uy,dash)}}
  comboT-=dt;if(comboT<0)combo=0;
  for(const c of L.coins){if(c.got)continue;const X=b.x-c.x,Y=b.y-c.y,d=X*X+Y*Y;if(d>6400)continue;if(d<841){c.got=1;combo=comboT>0?combo+1:0;comboT=.8;chime(combo);earn(c.v||1);if(!sim){dust.coin(c.x,c.y,b.vx,b.vy,combo)}}else{const k=1-Math.exp(-dt*(d<2700?20:8));c.x+=X*k;c.y+=Y*k}}
  for(const g of L.gems)if(!g.got&&Math.hypot(b.x-g.x,b.y-g.y)<b.r+24){g.got=1;gemsGot++;if(!sim&&st!=='demo'){const i=L.gems.indexOf(g),k=cfg.id,m=sv.big[k]||0,n=deep||!(m>>i&1)?20:5;if(!deep)sv.big[k]=m|1<<i;earn(n);pops.push({x:g.x,y:g.y-40,t:1.3,s:'+'+n})}if(!sim)dust.gem(g.x,g.y);wave(g.x,g.y,4,110);if(st!=='demo')play('ping',1,2**((gemsGot*4-6)/12))}
  for(const c of L.cps)if(!c.on&&Math.hypot(b.x-c.x,b.y-c.y)<62){c.on=1;if(L.eye)EyE.flash(c);cp={x:c.x,y:c.y,d:distAt(L,c.x,c.y)||0,n:b.n,leg:pilot.leg};wave(c.x,c.y,6,150);if(!sim)dust.light(c.x,c.y);if(!sim&&st!=='demo'){play('ping',.7,.75);play('ping',.5,1.12)}}
  if(!L.exit.shut&&Math.hypot(b.x-L.exit.x,b.y-L.exit.y)<44&&(sim||!Tale.on)){arrive();return}
  die(b)}
function die(b){/* what the door has hold of can no longer be hurt */if(b.safe!==undefined&&wt-b.safe<.05)return;if(!sim&&(Tale.on||Star.safe(b)))return;const e=L.eye&&EyE.hit(b)||(Imps.on?impHit:null)||deadly(L,b.x,b.y,wt,b.r*.8,front);if(e){if(e.veil)e.seen=1;kill(e)}}
let warped=0;
function arrive(){if(st==='demo'){begin(cfg,'demo');Pix.set(calm?0:.85);return}if(st==='win')return;st='win';overT=calm||sim?.6:1.95;ball.vx=ball.vy=0;wave(L.exit.x,L.exit.y,8,420);if(sim)return;dust.exit(L.exit.x,L.exit.y);Star.leave();if(calm)play('win',.8);else{vx={t:0,a:Math.atan2(ball.y-L.exit.y,ball.x-L.exit.x),d:Math.hypot(ball.x-L.exit.x,ball.y-L.exit.y)};suckScore()}
  delete fell[deep?'d':lv];if(deep){earn(10+deep.n*5);deep.n++;sv.deep=Math.max(sv.deep||0,deep.n);save();return}
  const id=cfg.id,first=!sv.done[id],bonus=(first?25+cfg.ch*10:8)+(cfg.eye?40:0);delete fate[lv];sv.done[id]=1;earn(bonus);sv.last=LV[Math.min(LV.length-1,lv+1)].id;sv.ch=LV[at(sv.last)].ch;save();why={bonus,first}}
/* the pull of the door: everything slides down to one point, stops, and lands on a chord */
function suckScore(){if(!AC||sv.set.mute||sv.set.vol<.01)return;const k=synth(AC,Music.sfx||AC.destination,AC.currentTime+.01,0);k.M.gain.value=sv.set.vol*.95;k.slide(180,300,0,.26,.16);k.air(.05,1.12,.24,300,5200,1.05,.5,.8);k.swell([-29,-17,-12,-5],.1,1.18,.13,180,4200,10);for(let i=0,t=.12;t<1.14;i++){k.pluck(-5+[0,3,5,7,10][i%5]+12*(i/5|0)%36,t,.08+.005*i,.16,Math.sin(i*2)*.8,.4);t+=Math.max(.028,.115-.006*i)}k.slide(900,40,1.0,.3,.2,'triangle');k.thump(1.2,.95,200);k.slide(120,32,1.2,.9,.36);k.pad([-24,-17,-12,-8,2],1.22,1.9,.13,1500);k.air(1.2,.9,.14,5200,500,.004,.6,.5);[4,7,11,14,19,23].forEach((n,i)=>{k.pluck(n,1.24+i*.06,.15,.8,(i%2?-1:1)*.5);k.bell(n+12,1.3+i*.07,.03,(i%2?1:-1)*.6)});Music.duck('boom',1.2)}
function clearLine(x0,y0,x1,y1,r=0){const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/14));for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(r?solid(L,x,y,r):!L.isOpen(Math.round(x/T),Math.round(y/T)))return false}return true}
function deform(dt){for(let q=dt;q>0;q-=1/240){const h=Math.min(q,1/240);springBall(ball,h,FX,aim&&aim.p>.06?aim:null);kick.vx+=(-900*kick.x-26*kick.vx)*h;kick.vy+=(-900*kick.y-26*kick.vy)*h;kick.x+=kick.vx*h;kick.y+=kick.vy*h}}
/* while a scene holds the world still, the ball finds its own shape again instead of freezing half way */
function restShape(real){if(Tale.on&&ball.r<1)return;const b=ball,x=b.vx,y=b.vy;b.vx=b.vy=0;b.hold=0;b.tr.splice(0,3);deform(Math.min(real,.05));b.vx=x;b.vy=y}
/* one frame: real is wall time, dt the slowed game time */
function tick(dt,real){
  shake=Math.max(0,shake-real*4);if(!sim)deform(aim?Math.max(dt,real*.5):Math.min(dt,.05));
  if(aim&&!dead){const k=Math.exp(-real*11);ball.vx*=k;ball.vy*=k} // pressing down is the brake
  const n=Math.max(1,Math.ceil(dt*240-.01));for(let i=0;i<n;i++){step(dt/n);if(st==='win')break}
  if(dead){if(!sim&&Hole.advance(dt,ball)){const e=Hole.sw.e;wave(e.x,e.y,32,e.R);wave(e.x,e.y,32,e.R*.55);shake=1}dead-=real;if(st==='lose')dead=Math.max(dead,.62);/* the last life: what died stays dead */else if(dead<=0){dead=0;respawn()}}
  else{ball.tr.push(...seat(ball),wt);while(ball.tr.length>6&&wt-ball.tr[2]>.34)ball.tr.splice(0,3)}
  if(st==='play')time+=real;
  if(st==='demo')Bot.step(real);if(window.CLIP&&!sim&&st==='play')CLIP.drive(real);
}
/* ---------- the pilot: plays the demo on the menu, and proves every maze can be finished ---------- */
const pilot={path:null,leg:0,wait:0,go:null,
  node(x,y){return key(Math.round(x/30)+4096,Math.round(y/30)+2048)},
  safe(x,y){if(L.pz&&L.sv!==Riddle.ver){L.sv=Riddle.ver;L.safe=new Map()}const k=pilot.node(x,y);if(L.safe.has(k))return L.safe.get(k);let v=!solid(L,x,y,BR+5,!L.pz)&&!(L.tw&&Grin.never(x,y));if(v)for(const e of L.ents){if(e.off>=1||Math.abs(e.x-x)>400||Math.abs(e.y-y)>400)continue;if(Fresh.shun(e,x,y)||still(e)&&dread(e,x,y,0)<BR+(e.k==='hole'?30:6)||e.k==='mine'&&Math.hypot(e.x-x,e.y-y)<e.r+e.bob+BR+5||e.k==='spin'&&Math.hypot(e.x-x,e.y-y)<BR+38){v=false;break}}L.safe.set(k,v);return v},
  route(x0,y0,x1,y1){ // grid search through ground that is always safe
    const s=[Math.round(x0/30),Math.round(y0/30)],g=[Math.round(x1/30),Math.round(y1/30)],q=[[0,s[0],s[1]]],from=new Map([[key(s[0]+4096,s[1]+2048),null]]),cost=new Map([[key(s[0]+4096,s[1]+2048),0]]);let end=null,c=0;
    const buckets=[];const push=(f,n)=>{(buckets[f]||(buckets[f]=[])).push(n)};push(0,s);
    for(let f=0;f<buckets.length&&!end&&c<30000;f++)while(buckets[f]&&buckets[f].length){const p=buckets[f].pop(),k=key(p[0]+4096,p[1]+2048),w=cost.get(k);c++;if(Math.abs(p[0]-g[0])<=1&&Math.abs(p[1]-g[1])<=1){end=p;break}
      for(const[a,b,l]of[[1,0,2],[-1,0,2],[0,1,2],[0,-1,2],[1,1,3],[1,-1,3],[-1,1,3],[-1,-1,3]]){const X=p[0]+a,Y=p[1]+b,m=key(X+4096,Y+2048),z=w+l+(pilot.safe((X+a)*30,(Y+b)*30)?0:1);if((cost.get(m)??1e9)<=z||!pilot.safe(X*30,Y*30))continue;if(L.doors.some(d=>!d.want&&Math.abs(X*30-d.x)<d.hw+BR&&Math.abs(Y*30-d.y)<d.hh+BR))continue;cost.set(m,z);from.set(m,p);push(z,[X,Y])}}
    if(!end)return null;const P=[];for(let p=end;p;p=from.get(key(p[0]+4096,p[1]+2048)))P.push([p[0]*30,p[1]*30]);P.reverse();P.push([x1,y1]);return P},
  ok(x0,y0,x1,y1,t,stay){const d=Math.hypot(x1-x0,y1-y0),v=L.water?860:1000,n=Math.max(1,Math.ceil(d/11));for(let i=1;i<=n;i++){const q=i/n;if(pilot.risk(x0+(x1-x0)*q,y0+(y1-y0)*q,t+d*q/v))return false}for(let s=0;s<=stay;s+=.05)if(pilot.risk(x1,y1,t+d/v+s))return false;return true},
  risk(x,y,t){for(const e of L.ents){if(e.k==='flow'||e.k==='gate'||e.k==='sw'||Math.abs(e.x-x)>(e.range||330)||Math.abs(e.y-y)>(e.range||330))continue;if(dread(e,x,y,t)<BR+4)return true}if(L.tw&&Grin.risk(x,y,t))return true;if(L.eye&&EyE.risk(x,y,t-wt))return true;if(L.chase&&front>0){const d=distAt(L,x,y);if(d!==undefined&&d<front+(t-wt)*L.chase+.6)return true}return false},
  think(){
    const b=ball,P=pilot;if(dead||st==='win')return;L.safe=L.safe||new Map();
    if(P.go){const g=P.go,x=g.x-b.x,y=g.y-b.y;if(warped){warped=0;P.go=null;P.path=null;if(L.route[P.leg]?.warp)P.leg++}else if(x*g.ux+y*g.uy>9&&g.age<1.4&&b.hold<=0&&b.vx*g.ux+b.vy*g.uy>0){g.age+=1/60;return}P.go=null;b.vx=b.vy=0}
    b.vx*=.5;b.vy*=.5;let r=L.route[P.leg];if(!r)return;if(r.dodge){if(L.O.done){P.leg++;P.path=null}else Odd.dodge(L,b,P,wt,q=>{const x=q[0]-b.x,y=q[1]-b.y,d=Math.hypot(x,y)||1,pw=(1000-430)/680;shoot(x/d*pw,y/d*pw);P.go={x:q[0],y:q[1],ux:x/d,uy:y/d,age:0}});return}if(r.ok){if(r.ok(b)){P.leg++;P.path=null;return}if(Math.hypot(b.x-r.x,b.y-r.y)<14){P.hang=(P.hang||0)+1;if(P.hang>1500){P.stuck=1}return}}else P.hang=0;
    if(r.sw&&L.route[P.leg+1].pass?.want||!r.warp&&!r.sw&&!r.ok&&Math.hypot(b.x-r.x,b.y-r.y)<34){if(r.lock&&!r.lock.want){if(P.wait--<=0){b.n=r.lock.sides;openDoor(r.lock)}}if(r.pane&&!r.pane.want){if(r.pane.gone)r.pane.want=1;else Fresh.crack(r.pane)}if(!r.lock||r.lock.want){P.leg++;P.path=null;r=L.route[P.leg];if(!r)return}}
    if(r.pass&&!r.pass.want&&r.pass.open<.5&&P.leg>0&&L.route[P.leg-1].sw){P.leg--;P.path=null;r=L.route[P.leg]}
    if(!P.path||P.stale-->400||P.lost>40){P.path=P.route(b.x,b.y,r.x,r.y);P.lost=0;if(!P.path){P.fail=(P.fail||0)+1;if(P.fail>30&&sim)P.stuck=1;return}P.fail=0}
    const p=P.path;let i0=0,bd=1e9;for(let i=0;i<p.length;i++){const d=Math.hypot(p[i][0]-b.x,p[i][1]-b.y);if(d<bd){bd=d;i0=i}}
    const see=(q)=>Math.hypot(q[0]-b.x,q[1]-b.y)<430&&P.lane(b.x,b.y,q[0],q[1]);const fire=(q)=>{const x=q[0]-b.x,y=q[1]-b.y,d=Math.hypot(x,y)||1;const pw=(1000-430)/680;shoot(x/d*pw,y/d*pw);P.go={x:q[0],y:q[1],ux:x/d,uy:y/d,age:0};P.lost=0};
    for(let i=Math.min(p.length-1,i0+15);i>i0;i--)if(see(p[i])&&P.ok(b.x,b.y,p[i][0],p[i][1],wt,.42))return fire(p[i]);
    if(!P.ok(b.x,b.y,b.x,b.y,wt,.4)){for(const s of[.42,.2,.05])for(let i=Math.min(p.length-1,i0+14);i>=Math.max(0,i0-14);i--)if(Math.hypot(p[i][0]-b.x,p[i][1]-b.y)>16&&see(p[i])&&P.ok(b.x,b.y,p[i][0],p[i][1],wt,s))return fire(p[i])}
    P.lost=bd>50?(P.lost||0)+1:0},
  lane(x0,y0,x1,y1){if(!L.tw||Grin.ghost)return pilot.lane_(x0,y0,x1,y1);Grin.ghost=true;try{return pilot.lane_(x0,y0,x1,y1)}finally{Grin.ghost=false}},
  lane_(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/13));for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(solid(L,x,y,BR+2))return false;for(const e of L.ents)if((still(e)||e.k==='mine')&&Math.abs(e.x-x)<300&&Math.abs(e.y-y)<300&&(e.k==='mine'?Math.hypot(e.x-x,e.y-y)-e.r-e.bob:dread(e,x,y,0))<BR+3)return false}return true}
};
/* ---------- the player on the menu ---------- */
/* The player on the menu. It plays through the very same controls as you do: it presses, which brakes the ball, drags the
   finger back, looks at the aiming line, corrects itself, and lets go. Nothing moves the ball but shoot() and brake().
   The hand follows overlapping minimum-jerk strokes: a fast one that lands a little off, then a small slow correction. */
const Bot=(()=>{
let PL=112;const B0=11,TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),G=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5,jerk=u=>{u=Math.max(0,Math.min(1,u));return 10*u**3-15*u**4+6*u**5};
const img=new Image();img.src='cursor/hand.png';
let s='look',t=0,wait=.7,plan=null,T1=0,T2=0,D1=[0,0],D2=[0,0],arc=0,hold=0,go=null,idle=0,stuck=0,best=0,locks=0,nap=0;
const H={x:46,y:52,fx:46,fy:52,gx:46,gy:52,u:1,T:.3,o:[46,52],down:0,a:0,rip:[]};
const slowK=()=>sv.set.slow?.1:.4,reach=(x,y,T)=>{H.fx=H.x;H.fy=H.y;H.gx=x;H.gy=y;H.u=0;H.T=T},spot=()=>window.CLIP?[R(50,68),R(46,62)]:W>=900?[R(26,58),R(30,64)]:[R(24,50),R(8,26)];
function reset(){PL=W>=900?112:76;s='look';t=0;wait=R(.55,.95);plan=go=null;stuck=best=locks=0;H.down=0;const q=spot();reach(q[0],q[1],.4)}
/* would a shot of speed v be safe all the way, and for a moment after it stops? */
function safe(x0,y0,x1,y1,t0,stay,v){const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/12));for(let i=1;i<=n;i++){const q=i/n;if(pilot.risk(x0+(x1-x0)*q,y0+(y1-y0)*q,t0+d*q/v))return false}for(let k=0;k<=stay;k+=.06)if(pilot.risk(x1,y1,t0+d/v+k))return false;return true}
const power=f=>60+1050*f**1.5,forDist=d=>Math.max(.24,Math.min(.92,.2+d/560+G()*.07));
/* where on the way are we: the same bookkeeping the test pilot keeps, minus its shortcuts */
function leg(){
  const b=ball,P=pilot;L.safe=L.safe||new Map();if(warped){warped=0;P.path=null;if(L.route[P.leg]?.warp)P.leg++}
  for(let k=0;k<4;k++){const r=L.route[P.leg];if(!r)return null;const next=L.route[P.leg+1];if(r.ok){if(!r.ok(b))return r;P.leg++;P.path=null;stuck=0;continue}
    if(r.sw&&next?.pass?.want||!r.warp&&!r.sw&&(!r.lock||r.lock.want)&&Math.hypot(b.x-r.x,b.y-r.y)<(P.leg===L.route.length-1?20:48)){if(!next)return r;P.leg++;P.path=null;stuck=0;locks=0;continue}
    if(r.pass&&!r.pass.want&&r.pass.open<.5&&P.leg>0&&L.route[P.leg-1].sw){P.leg--;P.path=null;continue}
    return r}
  return L.route[P.leg]}
/* a door with a number on it wants the ball to have bounced that often: play against the walls until it has */
function lockShot(r){
  const b=ball,d=r.lock,v=d.hw<d.hh;if(b.n===d.sides){const ux=v?Math.sign(d.x-b.x):0,uy=v?0:Math.sign(d.y-b.y);return{x:b.x+ux*400,y:b.y+uy*400,f:R(.5,.62),kind:'door',d}}
  for(const k of Math.random()<.5?[1,-1]:[-1,1]){const ux=v?0:k,uy=v?k:0;let ok=true;for(const q of[1,-1])for(let l=0;l<260&&ok;l+=12){const X=b.x+ux*q*l,Y=b.y+uy*q*l;if(solid(L,X,Y,BR))break;if(pilot.risk(X,Y,wt+.2)||pilot.risk(X,Y,wt+.6))ok=false}if(ok)return{x:b.x+ux*400,y:b.y+uy*400,f:R(.56,.66),kind:'count',d}}
  return null}
/* pick the next place to go. Ta: how long the aiming will take in the slowed world */
function choose(Ta){
  const b=ball,P=pilot;let r=leg();if(!r)return null;
  /* something to be solved: it says itself what to do next, and from where */if(r.hint){if(Riddle.busy)return null;const h=r.hint(b),F=h&&(h.from||h.go);if(!h)return null;if(F&&Math.hypot(F[0]-b.x,F[1]-b.y)>(h.go?34:24)){r={x:F[0],y:F[1]};const k=F.map(v=>Math.round(v/8)).join();if(P.tg!==k||L.sw!==Riddle.ver){P.tg=k;L.sw=Riddle.ver;P.path=null}}else if(h.go)return null;else if(h.wall){const z=r.pz,q=Math.random()<.5?1:-1;return z.a?{x:b.x+q*400,y:b.y,f:.42,kind:'wall',n0:b.n}:{x:b.x,y:b.y+q*400,f:.42,kind:'wall',n0:b.n}}else return{x:h.to[0],y:h.to[1],f:Riddle.POWER[h.p],kind:h.thru?undefined:'pz',z:r.pz,stay:0}}
  /* a place where one only has to wait */if(r.ok&&!r.hint&&Math.hypot(b.x-r.x,b.y-r.y)<44)return null;
  if(r.lock&&!r.lock.want&&Math.hypot(b.x-r.x,b.y-r.y)<70){const q=lockShot(r);if(q)return q;if(++locks>90){b.n=r.lock.sides;openDoor(r.lock)}return null}
  if(!P.path||P.off>0){P.path=P.route(b.x,b.y,r.x,r.y);P.off=0;if(!P.path)return null}
  const p=P.path;let i0=0,bd=1e9;p.forEach((q,i)=>{const d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<bd){bd=d;i0=i}});if(bd>70)P.off=1;
  const lazy=Math.random()<.3?1+(Math.random()*3|0):0,top=Math.min(p.length-1,i0+15);
  const test=(i,stay,side=0)=>{let q=p[i];if(!q)return null;if(side)q=[q[0]+R(-side,side),q[1]+R(-side,side)];const d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<12||d>(side?560:440))return null;for(const f of[forDist(d),.95]){const v=power(f)*(L.water?.8:1);
    for(const z of[.012,.004,0]){const a=G()*z,c=Math.cos(a),n=Math.sin(a),X=b.x+(q[0]-b.x)*c-(q[1]-b.y)*n,Y=b.y+(q[0]-b.x)*n+(q[1]-b.y)*c;if(P.lane(b.x,b.y,X,Y)&&safe(b.x,b.y,X,Y,wt+Ta,stay,v))return{x:X,y:Y,f,d,v,stay:Math.min(.3,stay)}}}return null};
  for(let i=Math.max(i0+1,top-lazy);i>i0;i--){const q=test(i,stuck<5?.5:stuck<10?.3:.12);if(q)return q} // the longer it has waited, the braver it gets
  if(!safe(b.x,b.y,b.x,b.y,wt,.55,500))for(const k of[.45,.2,.05])for(let i=top;i>=Math.max(0,i0-13);i--){const q=i!==i0&&test(i,k);if(q){q.quick=1;return q}}
  if(stuck>3){for(let k=0;k<5;k++){const q=test(clamp(i0+Math.round(R(6,20)),0,p.length-1),.15,80);if(q)return q}if(Math.random()<.1){P.path=null;for(let k=0;k<6;k++){const q=test(clamp(i0+Math.round(R(-7,3)),0,p.length-1),.15,60);if(q)return q}}} // a step to the side, to see it from another angle
  /* in a corner beside a door: out into the open first */if(L.pz&&!pilot.safe(b.x,b.y))for(let k=0;k<14;k++){const a=R(0,TAU),d=R(60,130),X=b.x+Math.cos(a)*d,Y=b.y+Math.sin(a)*d;if(pilot.safe(X,Y)&&pilot.safe((X+b.x)/2,(Y+b.y)/2))return{x:X,y:Y,f:forDist(d),d,v:power(forDist(d)),stay:.1}}
  return null}
function press(){pid=null;s='press';t=0;H.down=1;H.o=[H.x,H.y];H.u=1;H.rip.push({x:H.x,y:H.y,t:0});aim={dx:0,dy:0,p:0,f:0,v:0};wait=R(.1,.2)}
function drag(q){ // the finger goes the other way, like a slingshot
  plan=q;const b=ball,a=Math.atan2(b.y-q.y,b.x-q.x),l=B0+(PL-B0)*q.f,e=G()*.13,m=1+G()*.13;D2=[Math.cos(a)*l,Math.sin(a)*l];D1=[Math.cos(a+e)*l*m,Math.sin(a+e)*l*m];const h=q.quick?.6:1;T1=(.24+.2*q.f+R(0,.1))*h;T2=R(.17,.28)*h;hold=R(.05,.2)*h;arc=G()*.08;s='drag';t=0}
function pull(x,y){const l=Math.hypot(x,y),f=clamp((l-B0)/(PL-B0),0,1),p=l<=B0?0:.07+.93*f;aim=p?{dx:-x/l*p,dy:-y/l*p,p,f,v:power(f)}:{dx:0,dy:0,p:0,f:0,v:0};H.x=H.o[0]+x;H.y=H.o[1]+y}
function lift(){H.down=0;const q=spot();reach(q[0],q[1],R(.26,.4))}
function release(){const a=aim;aim=null;lift();if(!a||a.p<=.06){brake();s='look';t=0;wait=R(.05,.15);return}
  const b=ball,l=Math.hypot(a.dx,a.dy);shoot(a.dx,a.dy,a.v);go={...plan,ux:a.dx/l,uy:a.dy/l,v:a.v,stop:G()*15,n:0};s='fly';t=0;idle=0}
function step(real){
  const b=ball;t+=real;nap+=real;if(H.u<1){H.u=Math.min(1,H.u+real/H.T);const k=jerk(H.u),w=Math.sin(H.u*Math.PI)*9;H.x=H.fx+(H.gx-H.fx)*k+w;H.y=H.fy+(H.gy-H.fy)*k-w}
  if(dead){if(s!=='dead'){s='dead';aim=null;lift()}return}if(s==='dead'){reset();pilot.path=null;return}
  if(!aim&&(s==='press'||s==='drag'))s='look'; // something else took the finger away
  stuck+=real;if(stuck>(window.CLIP?1e9:26)){begin(cfg,'demo');return}
  if(s==='look'){ // watching the traps, waiting for the gap
    if(t<wait||H.u<1)return;const Ta=.85*slowK(),q=choose(Ta);if(q||Math.hypot(b.vx,b.vy)>40)press();else{t=0;wait=.07}return}
  if(s==='press'){if(t<wait)return;const q=choose(.62*slowK());if(q)drag(q);else if(t>wait+.12)release();return}
  if(s==='drag'){const k1=jerk(t/T1),k2=jerk((t-T1*.82)/T2),n=Math.sin(Math.min(1,t/T1)*Math.PI)*arc,x=D1[0]*k1+(D2[0]-D1[0])*k2-D1[1]*n,y=D1[1]*k1+(D2[1]-D1[1])*k2+D1[0]*n,sh=.28;pull(x+Math.sin(nap*31)*sh,y+Math.cos(nap*27)*sh);
    if(t>T1*.82+T2+hold){const q=plan;if(q.kind||safe(b.x,b.y,q.x,q.y,wt,q.stay,q.v)||t>T1+T2+hold+.5){if(!q.kind&&!safe(b.x,b.y,q.x,q.y,wt,q.stay*.5,q.v)){pull(0,0)}release()}}return}
  if(s==='fly'){const g=go,sp=Math.hypot(b.vx,b.vy);if(warped){go=null;s='look';t=0;wait=R(.14,.24);return}
    if(g.kind==='pz'||g.kind==='wall'){if(g.kind==='wall'?b.n!==g.n0:g.z.last===dash||t>1.7){if((idle+=real)>.05)press()}else if(t>2.4)press();return}
    if(g.kind==='count'){if(b.n===g.d.sides||sp<170||t>5){if((idle+=real)>.03)press()}return}
    if(g.kind==='door'&&!g.d.want&&t<1.2&&b.vx*g.ux+b.vy*g.uy>0)return;
    const left=(g.x-b.x)*g.ux+(g.y-b.y)*g.uy,off=sp>1?(b.vx*g.ux+b.vy*g.uy)/sp:0;
    if(b.hold>0||off<.9||sp<30){if((idle+=real)>.13)press();return} // an unexpected bounce: one reaction time, then the brake
    if(left<sp*slowK()/11+6+g.stop||t>2.2)press()}}
/* the finger, the ring where it went down, and how far it has been pulled */
function draw(x,real,ink,ac){
  const X=fpos.x,Y=fpos.y,on=!dead&&!wiping?1:0;H.a+=(on-H.a)*(1-Math.exp(-real*9));if(H.a<.02)return;H.cx=H.cx===undefined?X:H.cx+(X-H.cx)*(1-Math.exp(-real*(H.down?60:8)));H.cy=H.cy===undefined?Y:H.cy+(Y-H.cy)*(1-Math.exp(-real*(H.down?60:8)));
  const v=view(),bx=v.x,by=v.y,hx=bx+H.x,hy=by+H.y;x.save();x.globalAlpha=H.a;x.lineCap='round';
  if(aim&&H.down){const ox=bx+H.o[0],oy=by+H.o[1];x.strokeStyle=css(ink,.55);x.lineWidth=2;x.setLineDash([4,5]);x.beginPath();x.arc(ox,oy,B0,0,TAU);x.stroke();x.setLineDash([]);const l=Math.hypot(H.x-H.o[0],H.y-H.o[1]);if(aim.p){const ux=(H.x-H.o[0])/l,uy=(H.y-H.o[1])/l;for(let i=1;i<=8;i++){const d=B0+(PL-B0)*i/8,k=d<=l;x.fillStyle=css(k?ac:ink,k?1:.3);x.beginPath();x.arc(ox+ux*d,oy+uy*d,k?3.2:1.9,0,TAU);x.fill()}}}
  for(const q of H.rip){q.t+=real*2.4;const k=1-(1-Math.min(1,q.t))**3;x.strokeStyle=css(ac,1-q.t<0?0:1-q.t);x.lineWidth=3*(1-Math.min(1,q.t))+.4;x.beginPath();x.arc(bx+q.x,by+q.y,8+k*26,0,TAU);x.stroke()}H.rip=H.rip.filter(q=>q.t<1);
  if(window.CLIP){CLIP.hand={x:hx,y:hy,on:on&&H.a>.3,down:!!H.down};x.restore();return}
  if(img.naturalWidth){H.z=(H.z??1)+((H.down?.86:1)-(H.z??1))*(1-Math.exp(-real*24));const z=52/128*H.z,dn=H.down?1:0;if(dn!==H.was){H.was=dn;H.ct=0}H.ct=(H.ct||0)+real;if(!Cursor.draw(x,dn?'press':H.ct<Cursor.long('release')&&H.z<1.2?'release':'hover',H.ct,hx,hy,z*.9,{rot:(H.x-46)*.0016})){x.translate(hx,hy);x.rotate((H.x-46)*.0016);x.scale(z,z);x.drawImage(img,-26,0)}}x.restore()}
/* a hand for somebody else's throws (studio.js): it takes hold where it is and lies where the aim says it must have been pulled to */
function follow(real,poke){if(H.u<1){H.u=Math.min(1,H.u+real/H.T);const k=jerk(H.u),w=Math.sin(H.u*Math.PI)*9;H.x=H.fx+(H.gx-H.fx)*k+w;H.y=H.fy+(H.gy-H.fy)*k-w}const a=aim;
  if(a||poke){if(!H.down){H.down=1;H.o=[H.x,H.y];H.u=1;H.rip.push({x:H.x,y:H.y,t:0})}const l=a&&a.p>.05?B0+(PL-B0)*a.f:0,n=a?Math.hypot(a.dx,a.dy)||1:1,k=1-Math.exp(-real*42);H.x+=(H.o[0]-(l?a.dx/n*l:0)-H.x)*k;H.y+=(H.o[1]-(l?a.dy/n*l:0)-H.y)*k}else if(H.down)lift()}
return{reset,step,draw,follow,H,get dbg(){return{s,t,leg:pilot.leg,stuck}}};
})();
/* ---------- drawing ---------- */
const cv=$('c');let x=cv.getContext('2d',{alpha:false}),glass=null;let W=1,H=1,D=1,cam={x:0,y:0,s:1},look={x:0,y:0},col=[[29,20,54],[246,239,255],[255,210,63],[255,84,104]],tgt=col;
window.CALM=calm;const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,blendc=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join()})`;
const lum=h=>{const [r,g,b]=hex(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b},ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const onAcc=c=>ratio(c[2],c[0])>=ratio(c[2],c[1])?c[0]:c[1];
function theme(c){tgt=[c[0],c[1],c[2],c[3]||'#ff5468'].map(hex);const s=document.documentElement.style;s.setProperty('--hz',c[3]||'#ff5468');s.setProperty('--on',onAcc(c));s.setProperty('--bg',c[0]);s.setProperty('--ink',c[1]);s.setProperty('--acc',c[2]);document.querySelector('meta[name=theme-color]').content=c[0]}
const LIMIT={auto:3e6,smooth:1.4e6,sharp:9e6,max:2e7};let cut=1,lite=false; // lite: a slow machine also gets fewer specks and one glow less
let thin=false; // EyE's levels are drawn in coarse pixels anyway, so on automatic quality they get fewer real ones
function size(){W=View.W;H=View.H;D=Math.min(View.dpr,sv.set.q==='max'?3:2,Math.max(.75,Math.sqrt((LIMIT[sv.set.q]||3e6)*(thin?.6:1)*cut/(W*H))));cv.width=Math.round(W*D);cv.height=Math.round(H*D)}
function view(){ // centre of the picture on screen, and how big the world is: only the neighbourhood is ever visible
  const wide=W>=900,base=clamp(Math.sqrt(W*H)/660,.66,1.7)*(sv.set.zoom||1);
  if(st==='demo'){if(wide)return{x:W*.25,y:H*.52,s:base*.62};const h=Math.max(330,H*.48);return{x:W/2,y:h*.56-$('home').scrollTop*.5,s:base*.62}}
  if(!$('set').hidden)return wide?{x:(W-380)/2,y:H*.46,s:base*.85}:{x:W/2,y:H*.16,s:base*.55};
  if(!$('res').hidden)return{x:W/2,y:H*.34,s:base*.9};
  return{x:W/2,y:H*.52,s:base}}
let bound=null,hueK=0,sunk=1,beatS={x:0,v:0},camInit=false,aim=null,scr={x:0,y:0},hot=[];
const PATHS=new WeakMap();
function wallPath(m){let p=PATHS.get(m);if(p)return p;p=new Path2D();const R=23,K=5;for(const c of m.loops){const n=c.length;for(let i=0;i<n;i++){const z=c[(i+n-1)%n],a=c[i],b=c[(i+1)%n],d=Math.hypot(a[0]-z[0],a[1]-z[1]),e=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(a[0]-z[0])/d,uy=(a[1]-z[1])/d,vx=(b[0]-a[0])/e,vy=(b[1]-a[1])/e;p[i?'lineTo':'moveTo'](a[0]-ux*R,a[1]-uy*R);p.bezierCurveTo(a[0]-ux*K,a[1]-uy*K,a[0]+vx*K,a[1]+vy*K,a[0]+vx*R,a[1]+vy*R)}p.closePath()}PATHS.set(m,p);return p}
/* the same walls in pieces, each side and each corner for itself. A side that was cut short starts a whole number of slabs further on, so no joint moves when the cut does */
const SLABS=new WeakMap(),REV=29;function slabPath(m){let p=SLABS.get(m);if(p)return p;p=new Path2D();const R=23,K=5,F=m.whole!==undefined&&!m.whole,on=(q,i)=>F&&(i?q[1]===m.y0||q[1]===m.y1:q[0]===m.x0||q[0]===m.x1);for(const c of m.loops){const n=c.length;for(let i=0;i<n;i++){const z=c[(i+n-1)%n],a=c[i],b=c[(i+1)%n],d=Math.hypot(a[0]-z[0],a[1]-z[1]),e=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(a[0]-z[0])/d,uy=(a[1]-z[1])/d,vx=(b[0]-a[0])/e,vy=(b[1]-a[1])/e,h=Math.abs(vx)>.5?0:1;
  if(F&&(on(a,1-h)&&on(b,1-h)))continue;/* the frame itself */const cutA=on(a,h),cutB=on(b,h);if(!cutA&&!on(a,1-h)){p.moveTo(a[0]-ux*R,a[1]-uy*R);p.bezierCurveTo(a[0]-ux*K,a[1]-uy*K,a[0]+vx*K,a[1]+vy*K,a[0]+vx*R,a[1]+vy*R)}
  /* counted from the corner this side truly begins at: all corners lie on the grid, so its place on the grid tells the count */let s0=R;if(cutA){const o=FROM(m,a,b,h);s0=o<0?0:Math.ceil((o-R)/REV)*REV+R-o}if(e-s0-(cutB?0:R)>1){p.moveTo(a[0]+vx*s0,a[1]+vy*s0);p.lineTo(b[0]-vx*(cutB?0:R),b[1]-vy*(cutB?0:R))}}}SLABS.set(m,p);return p}
/* how far behind a cut the side began */
function FROM(m,a,b,h){for(const c of m.full){for(let i=0;i<c.length;i++){const p=c[i],q=c[(i+1)%c.length];if(Math.abs(p[1-h]-a[1-h])>.01||Math.abs(q[1-h]-a[1-h])>.01||Math.sign(q[h]-p[h])!==Math.sign(b[h]-a[h]))continue;if((a[h]-p[h])*(a[h]-q[h])<=0)return Math.abs(a[h]-p[h])}}return -1}
const gonP=(X,Y,r,n,a)=>{x.beginPath();for(let i=0;i<n;i++)x.lineTo(X+Math.cos(a+i*TAU/n)*r,Y+Math.sin(a+i*TAU/n)*r);x.closePath()};
const softPoly=(X,Y,r,n,a)=>{const m=Math.floor(n),f=n-m;x.beginPath();for(let i=0;i<=m;i++){if(i===m&&f<.01)break;const q=a+i*TAU/n;x.lineTo(X+Math.cos(q)*r,Y+Math.sin(q)*r)}x.closePath()};
/* the beat: a zoom kick, a small tilt that changes side, and rings that run outward through the floor */
let tilt=0,tiltV=0,beats=0,rings=[];
/* the song on the rim of the card that lies over the picture */
function cardRim(real){const e=$('res');if(sv.set.viz==='off'||calm||!sv.set.punch||e.hidden||sv.set.mus<=0)return;const q=e.getBoundingClientRect(),o=q.bottom>=H-2,r=Math.min(38,q.height/3),R=Rim.card('res',q.left,q.top,q.width,q.height,r,o);if(!paused)Rim.step(R,Math.min(real,.05),[q.width/2,-60],sv.set.punch*.8,Music,null,o);x.save();x.setTransform(D,0,0,D,0,0);Rim.paint(x,R,sv.set.viz,[css(col[1],.14),css(col[2],.5),css(col[2],.95)],null,-24);x.restore()}
/* what is always in the air: floating specks, and what each trap throws off while it works */
function air(dt,seen,v){const D0=dust,A=(v[2]-v[0])*(v[3]-v[1])/1e6,b=ball;
  if(D0.n<150)D0.every('mote',2.2+A*3.2,dt,()=>{const X=rnd(v[0],v[2]),Y=rnd(v[1],v[3]);if(openAt(L,X,Y))D0.add(L.water&&Math.random()<.4?'bubble':'mote',X,Y,rnd(-14,14),rnd(-14,14),rnd(2.6,5.5),rnd(1.2,2.8),1,{d:.7,air:15,al:.34})});
  const sp=Math.hypot(b.vx,b.vy);if(!dead&&st!=='win'&&sp>240)D0.every('wake',sp/46,dt,()=>D0.add('mote',b.x+rnd(-9,9),b.y+rnd(-9,9),b.vx*.12+rnd(-26,26),b.vy*.12+rnd(-26,26),rnd(.3,.75),rnd(1.6,3.6),2,{d:2.4,air:34,al:.75}));
  for(const e of L.ents){if(e.off||!seen(e.x,e.y,120))continue;const k=e.x+','+e.y;
    if(e.k==='saw'){D0.every('s'+k,7,dt,()=>{const[X,Y]=sawAt(e,wt),[P,Q]=sawAt(e,wt-.03),a=rnd(TAU),c=e.cw?-1:1;D0.add('spark',X+Math.cos(a)*e.r,Y+Math.sin(a)*e.r,-Math.sin(a)*c*rnd(120,330)+(X-P)*18,Math.cos(a)*c*rnd(120,330)+(Y-Q)*18,rnd(.14,.34),rnd(1.4,2.6),3,{d:3.5})})}
    else if(e.k==='beam'){if(beamOn(e,wt)>0)for(const s of[-1,1])D0.every('b'+s+k,13,dt,()=>D0.sparks(e.x+e.nx*e.half*s,e.y+e.ny*e.half*s,1,Math.atan2(-e.ny*s,-e.nx*s),1.25,90,360,3,{r:rnd(1.4,2.6)}))}
    else if(e.k==='press'){const o=pressOut(e,wt);if(D0.edge(e,o,.96)){const sx=-e.nx*e.side,sy=-e.ny*e.side;for(let i=0;i<7;i++){const u=(i/6-.5)*e.w,X=e.x+sx*e.full+e.dx*u,Y=e.y+sy*e.full+e.dy*u;D0.puffs(X,Y,1,Math.atan2(e.dy*u,e.dx*u),.35,40,210,1);if(i%2)D0.chips(X,Y,1,Math.atan2(-sy,-sx),1,60,240,1)}}}
    else if(e.k==='sp'&&e.per&&!e.ink){if(D0.edge(e,popOut(e,wt),.9))for(let i=0;i<5;i++){const u=rnd(-.5,.5)*e.len;D0.puffs(e.x+e.dx*u,e.y+e.dy*u,1,Math.atan2(e.sy,e.sx),.9,30,130,1);D0.sparks(e.x+e.dx*u+e.sx*e.h,e.y+e.dy*u+e.sy*e.h,1,Math.atan2(e.sy,e.sx),.4,120,330,3)}}
    else if(e.k==='flow')D0.every('f'+k,6,dt,()=>{const a=rnd(-e.hw,e.hw),c=rnd(-e.hh,e.hh);D0.add('mote',e.x+e.dx*a+e.nx*c,e.y+e.dy*a+e.ny*c,e.fx*.3,e.fy*.3,rnd(.6,1.2),rnd(1.6,3),2,{d:.4,air:20,al:.7})})}
  D0.every('shine',1.5,dt,()=>{const c=L.coins[Math.random()*L.coins.length|0];if(c&&!c.got&&seen(c.x,c.y,0))D0.add('glint',c.x+rnd(-7,7),c.y+rnd(-9,5),0,0,rnd(.4,.7),rnd(6,10),2,{d:0})});
  for(const g of L.gems)if(!g.got&&seen(g.x,g.y,0))D0.every('g'+g.x+g.y,2.4,dt,()=>{const a=rnd(TAU);D0.add(Math.random()<.5?'glint':'mote',g.x+Math.cos(a)*30,g.y+Math.sin(a)*30,-Math.sin(a)*40,Math.cos(a)*40,rnd(.6,1.1),rnd(3,7),2,{d:.6})});
  {const e=L.exit;if((e.s??1)>.98&&seen(e.x,e.y,80))D0.every('exit',9,dt,()=>{const a=rnd(TAU),d=rnd(110,170);D0.add('mote',e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,-Math.sin(a)*150,Math.cos(a)*150,rnd(.6,1),rnd(1.8,3.6),2,{d:0,to:[e.x,e.y]})})}}
/* which way: arrows on the floor ahead of a ball that waits. They light up one after the other, all rest, and the wave comes again */
let lost=0;const ways=new WeakMap(),wayOf=L=>{let w=ways.get(L);if(!w){const P=[];for(const s of L.segs)if(s.L>0&&isFinite(s.dx+s.dy))P.push([s.x*T,s.y*T,(s.x+s.dx*s.L)*T,(s.y+s.dy*s.L)*T]);ways.set(L,w=P)}return w};
function guide(real,b,ac){const idle=!Desk.on&&!dead&&!aim&&!Talk.on&&!EyE.busy&&!Tale.on&&!L.pz&&(!L.odd||L.odd==='fork')&&(st==='ready'||st==='play')&&Math.hypot(b.vx,b.vy)<40;lost=idle?Math.min(9,lost+real):Math.max(0,Math.min(lost,3.4)-real*8);const vis=clamp((lost-2.6)/.7,0,1);if(vis<=0||calm)return;
  const P=wayOf(L);if(!P.length)return;let bi=0,bu=0,bd=1e18;P.forEach((s,i)=>{const X=s[2]-s[0],Y=s[3]-s[1],l=X*X+Y*Y||1,u=clamp(((b.x-s[0])*X+(b.y-s[1])*Y)/l,0,1),d=(s[0]+X*u-b.x)**2+(s[1]+Y*u-b.y)**2;if(d<=bd+1){bd=d;bi=i;bu=u}});if(bd>200*200)return;
  let i=bi,at=bu*Math.hypot(P[i][2]-P[i][0],P[i][3]-P[i][1])+74;const c=performance.now()/1000%2.5;
  x.save();x.lineWidth=9;x.lineCap=x.lineJoin='round';for(let k=0;k<5;k++,at+=46){while(i<P.length&&at>Math.hypot(P[i][2]-P[i][0],P[i][3]-P[i][1])){at-=Math.hypot(P[i][2]-P[i][0],P[i][3]-P[i][1]);i++;if(i<P.length&&Math.hypot(P[i][0]-P[i-1][2],P[i][1]-P[i-1][3])>90)i=P.length}if(i>=P.length)break;const s=P[i],l=Math.hypot(s[2]-s[0],s[3]-s[1])||1,ux=(s[2]-s[0])/l,uy=(s[3]-s[1])/l,q=c-k*.13,e=q>0&&q<.62?Math.sin(q/.62*Math.PI)**1.4:0,X=s[0]+ux*(at+e*11),Y=s[1]+uy*(at+e*11);if(!openAt(L,X,Y))break;const h=13*(1+.22*e);
    x.strokeStyle=css(ac,vis*(.22+.78*e)*(1-k*.07));x.beginPath();x.moveTo(X-ux*h*.55-uy*h,Y-uy*h*.55+ux*h);x.lineTo(X+ux*h*.55,Y+uy*h*.55);x.lineTo(X-ux*h*.55+uy*h,Y-uy*h*.55-ux*h);x.stroke()}x.restore()}
function pulseStep(real,pn){if(Music.hit&&pn){beats++;tiltV+=(beats%2?1:-1)*.34*Music.hit*pn;rings.push({t:0,p:Music.hit,x:ball.x,y:ball.y})}for(let q=real;q>0;q-=1/240){const h=Math.min(q,1/240);tiltV+=(-420*tilt-21*tiltV)*h;tilt+=tiltV*h}for(const r of rings)r.t+=real;rings=rings.filter(r=>r.t<.9)}
/* what Blue may ask of the game: a sound, a puff, a few coins */
const blueBox={snd(k){if(!AC)return;if(k==='dig'){play('tick',.4,.55);play('tick',.25,.8)}else if(k==='hey'){play('ping',.3,2.2);setTimeout(()=>play('ping',.26,2.9),85)}else if(k==='oh')play('ping',.4,2.7);else if(k==='bonk'){squish(760,15,0,1,{mat:'door'});play('ping',.3,1.8)}else if(k==='throw')play('dash',.35,1.5)},
  boom(X,Y){burst(X,Y,16,3,.8);burst(X,Y,8,2,.7);wave(X,Y,6,120,3);shake=Math.max(shake,.45);if(AC){play('splat',.3,1.5);play('bass',.35,1.3)}},
  coin(n,X,Y){earn(n);pops.push({x:X,y:Y,t:1.3,s:'+'+n});for(let i=0;i<n;i++)chime(i)}};
function blueStep(real){blueBox.ball=ball;blueBox.t=wt;blueBox.dead=!!dead||st==='win'||!!jr;blueBox.beat=Music.hit>.15;Blue.step(Math.min(real,.1),blueBox)}
/* a nest close by: the picture in that place alone loses its frames now and then */
let nestT=2;function nestWatch(real,b,ox,oy,S){Mosh.watch(real,0);const q=Scar.src.find(n=>Math.hypot(n[0]-b.x,n[1]-b.y)<430);if(!q){nestT=Math.min(nestT,1.2);return}if((nestT-=real)>0)return;nestT=rnd(2.6,5.5);const X=ox+q[0]*S,Y=oy+q[1]*S;Mosh.hold(rnd(.8,1.5),{at:[X,Y,250*S],clear:60});if(Math.random()<.5)Mosh.shards(X,Y,3,rnd(.2,.4))}
function draw(real){
  {const h=Crash.loud?'hidden':'';if($('hud').style.visibility!==h)$('hud').style.visibility=h}if(Crash.on&&Crash.draw(x,cv,D,W,H,real,col))return;
  pulseStep(real,calm||L&&L.nt?0:sv.set.punch);if(vx&&vx.snap){drawVortex(real);x.setTransform(D,0,0,D,0,0);cardRim(real);Rot.after(x,cv,D,W,H,W/2,H*.33,Math.min(W,H*.72)*.062,real);return}
  const night=!!L.nt&&!jr;if(night){tilt=tiltV=0;Night.frame(paused?0:real,ball)}
  const v=view(),b=ball,home=st==='demo',e=camInit?1-Math.exp(-real*(calm?99:7)):1;camInit=true;
  /* the camera leans toward where the ball flies, and further toward where you aim */
  const sp=Math.hypot(b.vx,b.vy),ax=aim&&aim.p>.06&&!dead?aim.dx:0,ay=aim&&aim.p>.06&&!dead?aim.dy:0,lx=ax?ax*210:b.vx*.13,ly=ay?ay*210:b.vy*.13,ke=1-Math.exp(-real*(ax||ay?4.5:3));look.x+=(lx-look.x)*ke;look.y+=(ly-look.y)*ke;
  if(!paused&&!jr)EyE.frame(real,b,st);
  Hole.update(paused?0:real,L,b,!jr&&!vx&&!dead&&st!=='win'&&st!=='lose',paused||home||!!jr||st==='win'||st==='lose');if(!paused&&!home&&Hole.near&&!calm)shake=Math.max(shake,Hole.near.w**3*.32);const ec=jr?null:Tale.on&&Tale.cam(b)||EyE.cam(b)||L.tw&&!vx&&!home&&GrinView.cam(b,W,H,v.s)||night&&!vx&&!home&&Night.cam(b,W,H,v.s)||L.pz&&!vx&&(Riddle.arriving?Riddle.arrCam(b,paused?0:real,(w,h)=>Math.min(W/w,H/h)/v.s):Riddle.cam(b))||L.odd&&L.O&&!home&&!vx&&Odd.cam(L,b,W,H,v.s)||Talk.cam(b),cm=[cam.x,cam.y,cam.s];if(ec)look.x=look.y=0;
  const hs=!jr&&dead?Hole.sw:null,hk=Math.min(1,dead/.62),at=hs?hs.e:b;const fx=(dead?cp.x*(1-hk)+at.x*hk:b.x)+look.x,fy=(dead?cp.y*(1-hk)+at.y*hk:b.y)+look.y,kf=1-Math.exp(-real*(calm?99:9));cam.x+=(fx-cam.x)*kf;cam.y+=(fy-cam.y)*kf;cam.s+=(v.s*(aim&&!dead&&!home?.9:hs&&dead>.55&&!home?1.35:1)-cam.s)*(1-Math.exp(-real*5));if(ec){const k=1-Math.exp(-real*ec[3]);cam.x=cm[0]+(ec[0]-cm[0])*k;cam.y=cm[1]+(ec[1]-cm[1])*k;cam.s=cm[2]+(v.s*ec[2]-cm[2])*k}scr.x+=(v.x-scr.x)*e;scr.y+=(v.y-scr.y)*e;if(home){scr.y=v.y}if(jr)flyCam();
  const hue=!jr&&!home&&L.hue&&!L.eye;if(hue){const q=Hue.at(L,b.x,b.y);if(q)tgt[0]=q;hueK=Math.min(1,hueK+real*2.5)}
  col=col.map((c,i)=>c.map((q,j)=>q+(tgt[i][j]-q)*(1-Math.exp(-real*9))));
  /* in the dark the walls have the colour that the lantern gives them */const [bg,ink,ac,hz]=night&&cfg.lit?cfg.lit.map((c,i)=>{const q=hex(c),k=Night.dusk;return col[i].map((v,j)=>v+(q[j]-v)*k)}):col,viz=night?'off':sv.set.viz,pn=calm||night?0:sv.set.punch,bump=beatS.x*pn,amp=clamp(Music.env,0,1)*pn,S=cam.s*(1+bump*(home?.05:.12)),sh=calm?0:shake*8*FX.shake,now=performance.now()/1000,t=wt;
  x.setTransform(D,0,0,D,0,0);x.fillStyle=css(bg);x.fillRect(0,0,W,H);if(hue){x.globalAlpha=hueK;Hue.rock(x,L,scr.x-cam.x*S,scr.y-cam.y*S,S,tgt[1]);x.globalAlpha=1}const ate=L.eye&&!jr&&EyE.rear(x,W,H,cam.x*S,cam.y*S,scr.x+(b.x-cam.x)*S,scr.y+(b.y-cam.y)*S),K1=ate?[0,0,0]:bg,K2=ate?[255,255,255]:ink;{const q=!!ate;if(document.body.classList.contains('ate')!==q)document.body.classList.toggle('ate',q)}
  if(viz!=='off'){ // music bars live inside the rock
    const wideH=home&&W>=900,X1=wideH?W/2:W,base=home?(wideH?H:Math.max(330,H*.48)-$('home').scrollTop+26):H,top=(home?(wideH?H*.5:base*.7):H*.62)*(1+bump*.05),hf=Math.min(Music.N,Math.max(9,Math.round(X1/46))),n=hf*2-1,w=X1/n,tight=sv.set.viz==='solid',gw=tight?w+.6:w*.62;
    for(const [arr,c,a] of lite?[[Music.bars,ac,.15]]:[[Music.slow,K2,.05],[Music.bars,ac,.15]]){x.fillStyle=ate?css(c,a*1.6):hue?css(c,a):blendc(bg,c,a);x.beginPath();for(let i=0;i<n;i++){const d=Math.abs(i-hf+1)/(hf-1)*(Music.N-1),j=Math.floor(d),q=arr[j]+(arr[Math.min(Music.N-1,j+1)]-arr[j])*(d-j),h=Math.round(q*top*(1-.35*d/Music.N));if(h>1)x.rect(i*w+(w-gw)/2,base-h,gw,h+(home?60:0))}x.fill()}}
  const ox=scr.x-cam.x*S+rnd(-sh,sh)+(calm?0:kick.x*S),oy=scr.y-cam.y*S+rnd(-sh,sh)+(calm?0:kick.y*S);{const c=Math.cos(tilt)*D*S,s=Math.sin(tilt)*D*S,X=cam.x,Y=cam.y;x.setTransform(c,s,-s,c,D*(ox+cam.x*S)-(c*X-s*Y),D*(oy+cam.y*S)-(s*X+c*Y))}x.lineJoin=x.lineCap='round';x.textAlign='center';x.textBaseline='middle';
  const vx0=-ox/S-80,vy0=-oy/S-80,vx1=(W-ox)/S+80,vy1=(H-oy)/S+80,seen=Sight.hit;Sight.frame({x0:-ox/S,y0:-oy/S,x1:(W-ox)/S,y1:(H-oy)/S,s:S,dpr:D,tilt,real,slow:lite});
  if(L.tw&&!jr)GrinView.rear(x,W,H,D,col,cam,b,now);
  if(jr){const P0=wallPath(jr.old),c=jr.c0;x.save();x.translate(jr.P[0][0]-jr.old.exit.x,jr.P[0][1]-jr.old.exit.y);x.fillStyle=blendc(c[0],c[1],.16);x.fill(P0);x.strokeStyle=css(c[1],.85);x.lineWidth=2.6/S;x.stroke(P0);
    if(jr.old.segs.length){x.beginPath();for(const s of jr.old.segs){x.moveTo(s.x*T,s.y*T);x.lineTo((s.x+s.dx*s.L)*T,(s.y+s.dy*s.L)*T)}x.strokeStyle=css(c[2],.9);x.lineWidth=3.4/S;x.setLineDash([1/S,9/S]);x.stroke();x.setLineDash([]);x.fillStyle=css(c[2]);x.beginPath();x.arc(jr.old.start?.x||0,jr.old.start?.y||0,5/S,0,TAU);x.fill()}
    if(jr.old.eye)EyE.eaten(x,jr.old);x.restore()}
  /* what is wrong inside the rock: walls without texture, and the part of the slime that has soaked in */
  const FC4=[css(bg),css(ink),css(ac),css(hz)];if(!home&&!jr&&(!Talk.on||Tale.on)){const e=EyE.at;Mosh.world(x,L,[vx0+70,vy0+70,vx1-70,vy1-70],L.eye&&EyE.ate?[[e.x,e.y,520,.12+.3*EyE.dbg.power]]:Scar.src,FC4)}
  /* the way */
  const PL=home||jr?L:Sight.loops(L),P=wallPath(PL);/* only the walls around the picture */
  if(viz!=='off'&&pn){ // every wall is an equaliser: blocks are knocked into the rock by the song
    const C=[blendc(K1,K2,.12),blendc(K1,ac,.42),blendc(K1,ac,.8)],on=(X,Y)=>X>vx0-20&&X<vx1+20&&Y>vy0-20&&Y<vy1+20,hop=Math.min(real,.05);for(const R of Rim.walls(L)){if(!paused)Rim.step(R,hop,[b.x,b.y],pn,Music,on);Rim.paint(x,R,sv.set.viz,C,on)}}
  const floor_=blendc(bg,ink,.115+.07*Math.max(0,bump)+.02*amp),pit3=!jr,low=f=>pit3?Deep.at(x,Deep.F,f):f();
  /* every maze has depth: the way is sunk into the rock (deep.js) and doors and buttons are solid (props.js), while traps and light stay flat, in the first part, the second and on the endless floors alike. After a journey it sinks in, it does not jump */sunk=jr?0:Math.min(1,sunk+(calm?1:real*2.2));if(pit3)Deep.eye((W/2-ox)/S,(H/2+Math.min(H*.42,360)-oy)/S,L.pz?1:sunk);
  const PC={bg:css(bg),ink:css(ink),ac:css(ac),hz:css(hz),hub:blendc(bg,ink,.55)};
  x.save();if(pit3)Deep.room(x,P,PL.loops,hue?css(ink,.209):blendc(bg,ink,.3),floor_,(a,b,c,d)=>Sight.box(a-70,b-70,c+70,d+70),hue?()=>{x.globalAlpha=hueK;Hue.floor(x,L);x.globalAlpha=1}:null);else{x.fillStyle=floor_;x.fill(P);x.clip(P)}
  /* and round everything round that stands on the floor */
  low(()=>{if(night)Night.floor(x,[bg,ink,ac,hz]);if(viz!=='off'&&pn&&!jr){const C=[css(ink,.1),css(ac,.3),css(ac,.75)],hop=paused?0:Math.min(real,.05),disc=(id,X,Y,R,g)=>{if(!seen(X,Y,R+70))return;const c=Rim.circle(id,X,Y,R);if(hop)Rim.step(c,hop,[b.x,b.y],pn*g,Music);Rim.paint(x,c,sv.set.viz,C)};
    if((L.exit.s??1)>.98)disc('exit',L.exit.x,L.exit.y,108,.62);if(L.pz)for(const z of L.pz)if(z.k==='vault')disc('vault',z.x,z.y,156,.8);for(const e of L.ents)if(e.k==='hole'&&e.off!==1)disc('h'+e.x+e.y,e.x,e.y,e.r+10,.5)}
  if(S>.42){const open_=!jr&&L.isOpen;x.fillStyle=css(ink,.1*(jr?clamp((S-.42)*4,0,1):1));x.beginPath();for(let X=Math.floor(vx0/T)*T;X<vx1;X+=T)for(let Y=Math.floor(vy0/T)*T;Y<vy1;Y+=T){/* what lies under rock is not laid */if(open_&&!Sight.all&&!L.isOpen(Math.round(X/T),Math.round(Y/T)))continue;let r=2.2;for(const q of rings){const d=Math.abs(Math.hypot(X-q.x,Y-q.y)-q.t*900);if(d<110)r+=(1-d/110)*9*q.p*pn*(1-q.t/.9)}x.moveTo(X+r,Y);x.arc(X,Y,r,0,TAU)}x.fill()}});
  if(pit3&&L.pz)Riddle.shades(x);else if(pit3&&!home){const A=[];for(const c of L.coins)if(!c.got&&seen(c.x,c.y,50))A.push([c.x,c.y,8]);for(const q of L.gems)if(!q.got&&seen(q.x,q.y,60))A.push([q.x,q.y,15]);Deep.shades(x,A,.36)}
  if(L.water)for(let i=0;i<22;i++){const X=vx0+((hash1(i)*3000+Math.sin(now+i)*20)-(vx0%3000)+6000)%(vx1-vx0),Y=vy1-((hash1(i+40)*2000+now*(40+hash1(i+9)*60)+vy1)%(vy1-vy0));if(!seen(X,Y,16))continue;x.strokeStyle=css(ink,.22);x.lineWidth=2;x.beginPath();x.arc(X,Y,4+hash1(i+3)*9,0,TAU);x.stroke()}
  low(()=>{for(const e of L.ents)if(e.k==='flow'&&!e.wind&&Sight.box(e.x-e.hw-e.hh-60,e.y-e.hw-e.hh-60,e.x+e.hw+e.hh+60,e.y+e.hw+e.hh+60)){const l=Math.hypot(e.fx,e.fy),ux=e.fx/l,uy=e.fy/l,W0=Math.abs(e.dx)*e.hw+Math.abs(e.nx)*e.hh,H0=Math.abs(e.dy)*e.hw+Math.abs(e.ny)*e.hh;x.fillStyle=css(ac,.13);x.fillRect(e.x-W0,e.y-H0,W0*2,H0*2);x.strokeStyle=css(ac,.5);x.lineWidth=4;x.beginPath();for(let a=-W0+36;a<W0;a+=74)for(let c=-H0+36;c<H0;c+=74){const m=((t*l*.32+a*7+c*3)%74+74)%74-37,X=e.x+a+ux*m,Y=e.y+c+uy*m,k=11;if(!seen(X,Y,70))continue;x.moveTo(X-ux*k-uy*k,Y-uy*k+ux*k);x.lineTo(X,Y);x.lineTo(X-ux*k+uy*k,Y-uy*k-ux*k)}x.stroke()}});
  if(L.chase&&front>0){x.fillStyle=css(hz,.88);x.beginPath();for(const[k,d]of L.dist)if(d<front+1){const X=(Math.floor(k/4096)-2048)*T,Y=(k%4096-2048)*T;if(!seen(X,Y,60))continue;const g=clamp(front-d,0,1);if(g>=1)x.rect(X-T/2-.6,Y-T/2-.6,T+1.2,T+1.2);else{x.moveTo(X,Y);x.arc(X,Y,T*.72*g*(1+.08*Math.sin(now*7+X)),0,TAU)}}x.fill()}
  const PF_={...PC,floor:floor_,edge:blendc(ac,[0,0,0],.36),mark:blendc(ac,bg,.5),dark:blendc(bg,[0,0,0],.55),deep:blendc(bg,[0,0,0],.62)};if(L.odd&&!jr&&!home)Odd.under(x,L,now,PF_,{real:paused?0:real,beat:clamp(bump,0,1),moved:!!moved});
  for(const w of waves){w.t+=real*1.7;if(w.t>=1)continue;const k=1-(1-w.t)**3;gonP(w.x,w.y,w.r*k+8,Math.max(3,w.n),w.n+w.t);x.strokeStyle=css(Array.isArray(w.c)?w.c:col[w.c],(1-w.t)*.7);x.lineWidth=5*(1-w.t)+1;x.stroke()}waves=waves.filter(w=>w.t<1).slice(-40);
  if(!home&&!jr){Scar.step(paused?0:real)}
  /* traps that live in the open */
  const openTrap=e=>{const t=e.bug?Scar.time(e):wt;if(Fresh.K[e.k]){Fresh.draw(x,e,t,now,PF_);return}
    if(e.k==='hole'&&!Hole.calm)Hole.floor(x,e,hz,css,ink);
    else if(e.k==='hole'){for(let i=0;i<4;i++){const k=(now*.5+i/4)%1;x.strokeStyle=css(hz,k*.55);x.lineWidth=3;x.beginPath();x.arc(e.x,e.y,e.r+(1-k)*(e.R-e.r)*.8,0,TAU);x.stroke()}x.fillStyle=css(hz);x.beginPath();x.arc(e.x,e.y,e.r+4+2*Math.sin(now*6),0,TAU);x.fill();x.fillStyle=css(bg);x.beginPath();x.arc(e.x,e.y,e.r-3,0,TAU);x.fill()}
    else if(e.k==='gate'){for(let i=0;i<3;i++){x.save();x.translate(e.x,e.y);x.rotate(now*(i%2?-1.4:1.1)+i);x.strokeStyle=css(ac,1-i*.27);x.lineWidth=6-i;gonP(0,0,e.r-i*10,6,0);x.stroke();x.restore()}x.fillStyle=css(ac,.2);x.beginPath();x.arc(e.x,e.y,e.r,0,TAU);x.fill()}
    else if(e.ink)EyE.spike(x,e,popOut(e,t),frac(t/e.per+e.ph));
    else if(e.k==='sp'){const o=lame(e)?.62+.38*hash1((sv.set.tear?Math.floor(now*4):0)+e.x):popOut(e,t),n=Math.max(2,Math.round(e.len/27)),w=e.len/n,h=e.h*o*(1-(e.off||0))*(1+.12*clamp(bump,0,1));if(e.per){const q=frac(t/e.per+e.ph);x.strokeStyle=css(hz,q>.42&&q<.58?.95:.45);x.lineWidth=7;x.beginPath();x.moveTo(e.x-e.dx*(e.len/2-6)+e.sx*2,e.y-e.dy*(e.len/2-6)+e.sy*2);x.lineTo(e.x+e.dx*(e.len/2-6)+e.sx*2,e.y+e.dy*(e.len/2-6)+e.sy*2);x.stroke()}if(h>3){x.fillStyle=css(hz);x.beginPath();for(let i=0;i<n;i++){const a=-e.len/2+i*w,m=a+w/2,z=h*(i%2?1:.86);x.moveTo(e.x+e.dx*a,e.y+e.dy*a);x.lineTo(e.x+e.dx*m+e.sx*z,e.y+e.dy*m+e.sy*z);x.lineTo(e.x+e.dx*(a+w),e.y+e.dy*(a+w))}x.fill();x.strokeStyle=css(hz);x.lineWidth=4;x.stroke()}}
    else if(e.k==='saw'){if(e.orb){x.strokeStyle=css(ink,.16);x.lineWidth=5;x.beginPath();x.arc(e.x,e.y,e.orb,0,TAU);x.stroke()}else{x.strokeStyle=css(ink,.2);x.lineWidth=8;x.beginPath();x.moveTo(e.x-e.ax,e.y-e.ay);x.lineTo(e.x+e.ax,e.y+e.ay);x.stroke()}}
    else if(e.k==='press'){const o=pressOut(e,t)*e.full,q=frac(t/e.per+e.ph),sx=-e.nx*e.side,sy=-e.ny*e.side,jit=q>.45&&q<.55?Math.sin(now*70)*2:0;x.save();x.translate(e.x+e.dx*jit,e.y+e.dy*jit);x.rotate(Math.atan2(sy,sx));x.fillStyle=blendc(bg,ink,.55);x.fillRect(-20,-e.w/2+9,o+8,e.w-18);x.fillStyle=css(hz);x.beginPath();x.roundRect(o-20,-e.w/2,20,e.w,7);x.fill();x.fillStyle=css(bg,.5);for(let i=0;i<4;i++)x.fillRect(o-46-i*26,-e.w/2+9,9,e.w-18);x.restore()}
    else if(e.lid){const[X,Y]=mineAt(e,t);EyE.mine(x,X,Y,e.r+3,b,e)}
    else if(e.k==='mine'){const[X,Y]=mineAt(e,t);if(!seen(X,Y,e.r+22))return;x.fillStyle=css(hz,.18);x.beginPath();x.arc(X,Y,e.r+12+4*Math.sin(now*4+e.ph*9),0,TAU);x.fill();x.strokeStyle=css(hz);x.lineWidth=7;x.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8+now*.4;x.moveTo(X+Math.cos(a)*e.r*.6,Y+Math.sin(a)*e.r*.6);x.lineTo(X+Math.cos(a)*(e.r+4),Y+Math.sin(a)*(e.r+4))}x.stroke();x.fillStyle=css(hz);x.beginPath();x.arc(X,Y,e.r*.78,0,TAU);x.fill();x.fillStyle=css(bg);x.beginPath();x.arc(X,Y,e.r*.27,0,TAU);x.fill()}};
  const sawBody=e=>{const t=e.bug?Scar.time(e):wt,[X,Y]=sawAt(e,t);if(!seen(X,Y,e.r*1.3+12))return;const n=12,a=(e.bug?t:now*7)*(e.cw?-1:1),er=e.r*(1+.14*Math.max(0,bump));x.fillStyle=css(hz);x.beginPath();for(let i=0;i<n;i++){const q=a+i*TAU/n;x.lineTo(X+Math.cos(q)*(er+3),Y+Math.sin(q)*(er+3));x.lineTo(X+Math.cos(q+.34)*e.r*.8,Y+Math.sin(q+.34)*e.r*.8)}x.closePath();x.fill();x.fillStyle=blendc(bg,ink,.115);x.beginPath();x.arc(X,Y,e.r*.42,0,TAU);x.fill();x.fillStyle=css(hz);x.beginPath();x.arc(X,Y,e.r*.17,0,TAU);x.fill()};
  const lightTrap=e=>{const t=e.bug?Scar.time(e):wt;
    if(e.k==='beam'){const o=lame(e)?!sv.set.tear||hash1(Math.floor(now*7)+e.y)>.42?1:-.8:beamOn(e,t),ax0=e.x-e.nx*e.half,ay0=e.y-e.ny*e.half,bx0=e.x+e.nx*e.half,by0=e.y+e.ny*e.half;if(o){const w=o>0?1:-o;x.beginPath();x.moveTo(ax0,ay0);x.lineTo(bx0,by0);if(o>0){x.strokeStyle=css(hz,.28);x.lineWidth=20+4*Math.sin(now*40);x.stroke();x.strokeStyle=css(hz);x.lineWidth=8;x.stroke();x.strokeStyle=css(ink,.9);x.lineWidth=2.5;x.stroke()}else{x.setLineDash([5,13]);x.strokeStyle=css(hz,.35+.6*w);x.lineWidth=3;x.stroke();x.setLineDash([])}}for(const[X,Y]of[[ax0,ay0],[bx0,by0]]){x.fillStyle=css(o>0?hz:ink,o>0?1:.55);x.beginPath();x.arc(X,Y,13,0,TAU);x.fill()}}
    else if(e.k==='spin'){const A=now;for(let i=0;i<e.arms;i++){const q=t/e.per*TAU+i*TAU/e.arms,X=e.x+Math.cos(q)*e.len,Y=e.y+Math.sin(q)*e.len;x.beginPath();x.moveTo(e.x,e.y);x.lineTo(X,Y);x.strokeStyle=css(hz,.26);x.lineWidth=22+4*Math.sin(A*40);x.stroke();x.strokeStyle=css(hz);x.lineWidth=9;x.stroke();x.strokeStyle=css(ink,.9);x.lineWidth=2.5;x.stroke()}x.fillStyle=css(hz);gonP(e.x,e.y,27,8,t);x.fill();x.fillStyle=css(ink);x.beginPath();x.arc(e.x,e.y,9,0,TAU);x.fill()}};
  /* one whose data is damaged is drawn in one piece, and broken (rift.js): whoever sees it knows that it cannot do anything any more */const pale=bg[0]+bg[1]+bg[2]>400,lame=e=>e.bug&&!Rift.calm;
  /* one that is about to come: a ghost of it, already moving as it will */if(L.odd==='cell'&&!jr)for(const e of L.ents)if(e.soon){x.globalAlpha=.16+.3*e.soon*(.6+.4*Math.sin(now*14));openTrap(e);if(e.k==='saw')sawBody(e);if(e.k==='beam'||e.k==='spin')lightTrap(e);x.globalAlpha=1}
  for(const e of L.ents){if(e.off>=1||e.veil||!seen(e.x,e.y,Sight.reach(e)))continue;if(!lame(e)){openTrap(e);continue}const main=x;Rift.thing(x,e,e.x,e.y,Sight.reach(e),g=>{x=g;x.lineJoin=x.lineCap='round';try{openTrap(e);if(e.k==='saw')sawBody(e);if(e.k==='beam'||e.k==='spin')lightTrap(e)}finally{x=main}},{light:pale,still:!sv.set.tear})}
  for(const e of L.ents)if(e.k==='saw'&&!(e.off>=1)&&!lame(e))sawBody(e);
  if(!home&&!jr&&!vx)guide(paused?0:real,b,ac);
  if(!home){blueStep(real);Blue.draw(x)}
  /* light */
  for(const e of L.ents)if((e.k==='beam'||e.k==='spin')&&!(e.off>=1||e.veil||lame(e)||!seen(e.x,e.y,Sight.reach(e))))lightTrap(e);
  /* goals */
  for(const c of L.cps)if(night){/* lanterns, drawn by night.js */}else if(L.eye){if(seen(c.x,c.y,160))EyE.lamp(x,c,css(ac),css(ink),real)}else if(seen(c.x,c.y,90))low(()=>{x.save();x.translate(c.x,c.y);x.rotate(now*(c.on?.8:.25));x.strokeStyle=css(c.on?ac:ink,c.on?.9:.4);x.lineWidth=4;x.setLineDash(c.on?[]:[12,12]);gonP(0,0,40,6,0);x.stroke();x.setLineDash([]);x.restore();if(c.on){x.fillStyle=css(ac,.14);x.beginPath();x.arc(c.x,c.y,36,0,TAU);x.fill()}});
  {const X=L.exit.x,Y=L.exit.y,xs=L.exit.s??1;if(xs>.01&&seen(X,Y,190)){const deep3=pit3&&(z=>f=>Deep.at(x,z,f));if(deep3)Deep.pit(x,Deep.gon(X,Y,104*xs,8,now*.4),Deep.F,Deep.F-210,css(ac),blendc(bg,[0,0,0],.6));x.save();x.translate(X*(1-xs),Y*(1-xs));x.scale(xs,xs);for(let i=4;i>=0;i--){const n=3+((i+Math.floor(now*.6))%6),k=((now*.6)%1);(deep3?deep3(Deep.F-(4-i+k)*42):f=>f())(()=>{gonP(X,Y,((i+1-k)*19+10)*(1+.25*Math.max(0,bump)),8,now*(i%2?.7:-.7)+i);x.fillStyle=i%2?css(ac,.95):css(bg,.95);x.fill()})}low(()=>{x.strokeStyle=css(ac);x.lineWidth=5;gonP(X,Y,104,8,now*.4);x.stroke()});x.restore()}}
  {const hopc=Math.max(0,bump)*16,V=[];for(const c of L.coins)if(!c.got&&seen(c.x,c.y,30))V.push([c.x,c.y-(c.i%2?hopc:hopc*.3),Coin.geo(now*2.4+c.i*.35,0,0,c.v?16:11,1)]);
    for(const[k,fill]of Sight.far>1?[['face',css(ac)]]:[['edge',blendc(ac,[0,0,0],.36)],['face',css(ac)],['mark',blendc(ac,bg,.5)]]){x.fillStyle=fill;x.beginPath();for(const[X,Y,g]of V)Coin[k](x,X,Y,g);x.fill()}}
  for(const g of L.gems)if(!g.got&&seen(g.x,g.y,48)){const w=Math.sin(now*2.6+g.x)*5,r=17;x.fillStyle=css(ac,.2);x.beginPath();x.arc(g.x,g.y+w,31+w,0,TAU);x.fill();x.fillStyle=css(ac);x.beginPath();x.moveTo(g.x,g.y+w-r*1.15);x.lineTo(g.x+r,g.y+w-r*.2);x.lineTo(g.x,g.y+w+r*1.25);x.lineTo(g.x-r,g.y+w-r*.2);x.closePath();x.fill();x.fillStyle=css(ink,.55);x.beginPath();x.moveTo(g.x,g.y+w-r*1.15);x.lineTo(g.x+r*.42,g.y+w-r*.2);x.lineTo(g.x,g.y+w+r*1.25);x.lineTo(g.x-r*.42,g.y+w-r*.2);x.closePath();x.fill()}
  for(const e of L.ents)if(e.k==='sw'&&(seen(e.x,e.y,240))){e.pulse=Math.max(0,(e.pulse||0)-real*2);const on=e.door.want,k=1+.3*e.pulse;const at_=seen(e.x,e.y,100);if(at_){x.fillStyle=css(ac,.18);x.beginPath();x.arc(e.x,e.y,34*k,0,TAU);x.fill()}x.fillStyle=css(on?ink:ac);x.strokeStyle=css(ac);x.lineWidth=5;if(!at_);else if(pit3)Props.knob(x,e.x,e.y,k,on,now,PC);else{gonP(e.x,e.y,21*k,5,on?0:now);on?x.stroke():x.fill()}if(e.door.timed&&on){x.strokeStyle=css(ac);x.lineWidth=7;x.beginPath();x.arc(e.x,e.y,34,-TAU/4,-TAU/4+TAU*Math.max(0,e.door.t/e.door.timed));x.stroke()}else if(!on&&Sight.box(Math.min(e.x,e.door.x)-4,Math.min(e.y,e.door.y)-4,Math.max(e.x,e.door.x)+4,Math.max(e.y,e.door.y)+4)){const a=Math.atan2(e.door.y-e.y,e.door.x-e.x);x.strokeStyle=css(ac,.35);x.lineWidth=3;x.setLineDash([2,14]);x.lineDashOffset=-now*40;x.beginPath();x.moveTo(e.x+Math.cos(a)*40,e.y+Math.sin(a)*40);x.lineTo(e.door.x,e.door.y);x.stroke();x.setLineDash([]);x.lineDashOffset=0}}
  for(const d of L.doors)if(d.glass){if(seen(d.x,d.y,40+Math.max(d.hw,d.hh))){d.shake=Math.max(0,d.shake-real*3);Fresh.pane(x,d,now,PF_)}}else if(!d.bars&&seen(d.x,d.y,90+Math.max(d.hw,d.hh))){d.shake=Math.max(0,d.shake-real*3);const o=smooth(d.open),j=Math.sin(d.shake*30)*5*d.shake,v=d.hw<d.hh,l=(v?d.hh:d.hw)*(1-o);x.fillStyle=css(ac);if(pit3)Props.door(x,d,j,o,PC);else for(const s of[-1,1]){const X=v?d.x+j-d.hw:s<0?d.x-d.hw:d.x+d.hw-l,Y=v?(s<0?d.y-d.hh:d.y+d.hh-l):d.y+j-d.hh;x.beginPath();x.roundRect(X,Y,v?d.hw*2:l,v?l:d.hh*2,6);x.fill()}
    if(d.sides&&o<.9&&pit3){const k=1-o,p=Props.plug(x,d.x+j,d.y,k,d.sides,PC);x.fillStyle=css(ink);x.font='700 28px Fredoka,Mitr,sans-serif';Txt(x,d.sides,p[0],p[1]+2*k,k)}else if(d.sides&&o<.9){const k=1-o;x.fillStyle=css(bg);x.beginPath();x.arc(d.x+j,d.y,42*k,0,TAU);x.fill();x.strokeStyle=css(ac);x.lineWidth=6;gonP(d.x+j,d.y,33*k,d.sides,-TAU/4);x.stroke();x.fillStyle=css(ink);x.font='700 28px Fredoka,Mitr,sans-serif';Txt(x,d.sides,d.x+j,d.y+2*k,k)}
    if(d.timed&&d.t>0){x.strokeStyle=css(d.t<2?hz:ac);x.lineWidth=7;x.beginPath();x.arc(d.x,d.y,24,-TAU/4,-TAU/4+TAU*d.t/d.timed);x.stroke()}}
  if(!jr){const dt=paused?0:Math.min(real,.05);if(!calm&&dt)air(lite?dt*.35:dt*[1,.7,.3][Sight.level],(X,Y,m)=>Sight.near(X,Y,m+80),[vx0,vy0,vx1,vy1]);dust.step(dt,b);dust.draw(x,[bg,ink,ac,hz],(X,Y)=>seen(X,Y,64))}
  if(!jr&&!home){if(!dead&&!vx)Imps.glow(x,b,real);Talk.world(x,b);if(!vx){Break.step(paused?0:real*(aim&&!dead?.35:1));Break.draw(x,PF_)}if(!vx)Star.draw(x,b,paused?0:real,{ac:css(ac),ink:css(ink),bg:css(bg),hz:css(hz),acc:css(ac)})}
  if(pit3&&!L.pz&&!jr&&!home&&!dead&&!vx&&!Hole.sw&&!Tale.on)Deep.shade(x,b.x,b.y,15,.45);
  if(L.pz){RB.see=(X,Y,m=160)=>Sight.hit(X,Y,m+80);Riddle.under(x,now,dead||jr||vx||home?null:b)}
  if(L.tw&&!jr){GrinView.under(x,now,b,col)}if(night)Night.under(x,now);
  if(L.exit.gw&&!Hole.calm&&(!vx||!vx.snap)&&!jr)Hole.floor(x,L.exit,ac,css,ink);
  if(!jr&&(!vx||!vx.snap)){{const q=Skins.tail(sv.skin);Hole.lens(x,cv,D,W,H,L,(a,c)=>[ox+a*S,oy+c*S],S,hz,ac,css(bg),vx?null:Hole.sw||!dead&&st!=='lose'?{x:b.x,y:b.y,vx:b.vx,vy:b.vy,r:BR,c:q?hex(q):ac}:null,g=>{const main=x;glass=main.getTransform();x=g;x.lineJoin=x.lineCap='round';try{if(Hole.sw)inHole();else drawBall(b,ac,ink,now,real)}finally{x=main;glass=null}})}Hole.arms(x,css(ac));
    if(Hole.sw&&!Hole.held)inHole();function inHole(){Hole.body(x,BR,r=>{const tr=()=>{x.beginPath();x.arc(0,0,r,0,TAU)};if(!Skins.paint(x,sv.skin,0,0,r,tr,0,0,skinQ(b,now),css(ink,.92))){x.fillStyle=Skins.tint||css(ac);tr();x.fill()}})}}
  if(!jr)Kin.bits(x,paused?0:Math.min(real,.05));
  if(!dead&&st!=='lose'&&!vx&&!jr&&!(L.tw&&Grin.hidden)){if(!Hole.held){const z=pit3&&L.pz?Riddle.depth(b):0;if(z)Deep.at(x,z,()=>drawBall(b,ac,ink,now,real));else drawBall(b,ac,ink,now,real)}if(pit3&&L.pz)Riddle.mid(x,now);if(!home)Star.shell(x,b,paused?0:real,{ink:css(ink),bg:css(bg)})}
  x.restore();
  x.strokeStyle=css(ink,.95);x.lineWidth=Math.max(3.4,2.2/S)+Math.max(0,bump)*9;x.stroke(P);if(amp>.05&&!lite&&!night){x.strokeStyle=css(ac,.34*amp);x.lineWidth=15*amp;x.stroke(P)}
  if(pit3&&L.pz)Riddle.front(x,now);if(L.tw&&!jr)GrinView.front(x,now,b,col,paused?0:real);
  /* in front of the maze: the slime that stays, those who live in it, then EyE */
  if(!jr&&!home){Scar.front(x,[vx0,vy0,vx1,vy1],b,paused?0:real);Scar.sparks(x);if(Imps.on&&!EyE.filming)Imps.draw(x,paused?0:real,b,!!L.eye&&!EyE.filming||ink[0]+ink[1]+ink[2]<380,[vx0,vy0,vx1,vy1])}
  const M0=x.getTransform();
  if(L.eye&&!jr){EyE.goo(x,vx0,vy0,vx1,vy1);EyE.body(x);if(!EyE.busy)Kin.over(x,paused?0:real);if(EyE.lost)EyE.corpse(x,b,Skins.tail(sv.skin,css(ac)))}
  if(!L.eye&&!jr&&!home)Kin.over(x,paused?0:real);
  if(Tale.on&&!home&&!jr)Tale.world(x,b,real);
  if(L.pz&&!home&&!jr&&!vx)Riddle.over(x,now,paused?0:real,b,aim,S);
  if(night)Night.over(x,{D,W,H,ox,oy,S,b,pn:calm?0:1});
  for(const p of pops){p.t-=real*1.2;if(p.t<=0)continue;x.fillStyle=css(ac,Math.min(1,p.t*1.6));x.font='700 34px Fredoka,Mitr,sans-serif';Txt(x,p.s,p.x,p.y,(.8+.45*Math.max(0,p.t-.7))*(1+.5*Math.max(0,bump)))}pops=pops.filter(p=>p.t>0).slice(-12);
  if(!dead&&!jr&&!EyE.busy&&!Talk.on)drawAim(b,ac,ink,hz);
  x.setTransform(D,0,0,D,0,0);if(jr)drawFly(real,ox,oy,S);else if(!home){drawHand(real);if(window.CLIP)Bot.draw(x,real,ink,ac)}if(L.tw&&!jr&&!home&&!vx)GrinView.over(x,W,H,paused?0:real,b,col,hudH());if(home){ // keep the title and buttons readable over the maze
    const w=W>=900?W/2:W,h=W>=900?H:Math.max(330,H*.48),y0=W>=900?0:-$('home').scrollTop;for(const[a,z,c]of[[y0,y0+h*.36,1],[y0+h*.76,y0+h,0]]){const g=x.createLinearGradient(0,a,0,z);g.addColorStop(c?.45:0,css(bg,c?.94:0));g.addColorStop(c?1:.6,css(bg,c?0:.94));x.fillStyle=g;x.fillRect(0,a,w,z-a+(c?0:60))}if(!calm)Bot.draw(x,real,ink,ac)}
  if(vx&&!vx.snap){const k=Math.min(1,Math.sqrt(1.5e6/(cv.width*cv.height)));vx.snap=document.createElement('canvas');vx.snap.width=cv.width*k|0;vx.snap.height=cv.height*k|0;vx.snap.getContext('2d').drawImage(cv,0,0,vx.snap.width,vx.snap.height);vx.gl=Warp.load(vx.snap);vx.x=(ox+(L.exit.x)*S);vx.y=(oy+(L.exit.y)*S);vx.s=S}
  if(Tale.on&&!home&&!jr)Tale.clean(x,cv,D,S,(a,c)=>[ox+a*S,oy+c*S]);
  if(L.eye&&!jr&&!home){const e=EyE.at;EyE.tear(x,cv,D,W,H,ox+e.x*S,oy+e.y*S,(EyE.busy?430:330)*S,real);x.setTransform(D,0,0,D,0,0);EyE.over(x,W,H,say,b)}
  if(!home&&!jr&&!vx&&!Talk.on&&!EyE.busy){Scar.draw(x,cv,D,W,H,(a,b)=>[ox+a*S,oy+b*S],S,sv.set.tear);if(sv.set.tear){const P=Scar.pools([vx0,vy0,vx1,vy1]),q=L.eye&&EyE.slab;if(q)P.push(q);Rift.veil(x,cv,D,W,H,{pools:P,ball:[b.x,b.y,BR],org:[ox,oy],S,real:paused?0:real,light:pale,zap:v=>{if(AC&&!dead)Foley.play('zap',{v:.03+.1*v,r:rnd(1.5,2.5)})}})}}
  if(!jr&&!vx)Kin.wounds(x,cv,D,W,H,[ox,oy],S,paused?0:real,pale);
  if(!home&&!jr&&!vx&&!Talk.on&&!EyE.busy){x.save();x.setTransform(M0);Scar.windows(x,[vx0,vy0,vx1,vy1],b);Imps.windows(x);Star.windows(x,b);x.restore()}
  if(!home&&!jr&&!vx&&(!Talk.on||Tale.on)&&!EyE.busy){const X=ox+b.x*S,Y=oy+b.y*S;if(Tale.on);/* a film decides for itself when the picture breaks */else if(L.eye&&st==='play'&&!paused){const e=EyE.at;Mosh.watch(real,EyE.dbg.power,ox+e.x*S,oy+e.y*S)}else if(st==='play'&&!paused&&!dead)nestWatch(real,b,ox,oy,S);
    Mosh.spikes(x,D,W,H,cv,real,[X,Y],FC4);Mosh.draw(x,D,W,H,real,{ball:[X,Y],vel:[b.vx*S,b.vy*S],cam:[ox,oy],col})}
  if(L.odd==='doors'&&!home&&!jr&&!vx&&L.O){L.O.real=paused?0:real;x.setTransform(D,0,0,D,0,0);Odd.over(x,W,H,L,(a,c)=>[ox+a*S,oy+c*S],css(tgt[0]))}
  Talk.over(x,W,H);if(Tale.on&&!home&&!jr)Tale.after(x,cv,D,W,H,S,(a,c)=>[ox+a*S,oy+c*S],real,col);
  if(!home&&!jr)cardRim(real);
  if(!home&&!jr)Rot.after(x,cv,D,W,H,ox+b.x*S,oy+b.y*S,b.r*S,real);
  else if(jr&&jr.old.eye&&jr.t<1.7){const q=[ox+jr.P[0][0]*S,oy+jr.P[0][1]*S];EyE.rip(x,cv,D,W,H,q[0],q[1],Math.min(W,H)*.42,real,.8*(1-jr.t/1.7))}
}
const hash1=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const beatOf=()=>clamp(beatS.x*2,0,1);
/* ---------- the ball's feelings: where it looks and what its face does ----------
   Every value moves smoothly between moods. The pointer counts whether it is a mouse, a trackpad or a finger. */
const ptr={x:0,y:0,t:-99,v:0,mx:0,my:0,shake:0,down:false,touch:false},nowS=()=>performance.now()/1000;
addEventListener('pointermove',e=>{const p=ptr,t=nowS(),dx=e.clientX-p.x,dy=e.clientY-p.y,l=Math.hypot(dx,dy),dt=Math.max(.004,t-p.t);if(p.t>0&&dt<.2&&l>1){p.v=Math.max(p.v,Math.min(4000,l/dt));if(dx*p.mx+dy*p.my<-.25*l&&l>5)p.shake=Math.min(1.6,p.shake+.26);p.mx=dx/l;p.my=dy/l}p.x=e.clientX;p.y=e.clientY;p.t=t;p.touch=e.pointerType==='touch'},{passive:true});
addEventListener('pointerdown',e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.t=nowS();ptr.down=true;ptr.touch=e.pointerType==='touch'},{passive:true});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{ptr.down=false},{passive:true});
const newFace=()=>({gasp:0,brow:0,tear:0,spark:0,tt:0,x:0,y:0,smile:.8,open:0,wide:0,happy:0,worry:0,firm:0,blush:0,sleep:0,dizzy:0,hit:0,calm0:0,near:0});
const FC=newFace(),SF=newFace(),fpos={x:0,y:0,r:20};
/* s: {vx,vy speed in ball sizes, aim, danger 0..1, hit 0..1, joy 0..1, awake} */
function feel(F,X,Y,r,real,s){
  const t=nowS(),dx=ptr.x-X,dy=ptr.y-Y,d=Math.hypot(dx,dy),age=t-ptr.t,seen=ptr.t>0&&age<(ptr.touch?ptr.down?9:1.2:6),near=seen?1-clamp((d-r*1.2)/(r*4),0,1):0,sp=Math.hypot(s.vx,s.vy),fast=clamp(sp/60,0,1);
  F.hr=Math.max(s.hit||0,(F.hr||0)-real*3.4);F.hit+=(F.hr-F.hit)*(1-Math.exp(-real*34));const spin=clamp((ptr.shake-.7)*2.5,0,1)*(d<r*14?1:0);F.calm0=sp<2&&!s.aim&&age>7&&!s.awake?F.calm0+real:0;
  let lx=0,ly=0;if(s.aim){lx=s.aim.dx/s.aim.p;ly=s.aim.dy/s.aim.p}else if(seen){const k=Math.min(1,d/(r*4))/(d||1);lx=dx*k;ly=dy*k;if(fast>.4){lx=lx*.65+s.vx/sp*.35;ly=ly*.65+s.vy/sp*.35}}else if(sp>2){lx=s.vx/sp*Math.min(1,sp/25);ly=s.vy/sp*Math.min(1,sp/25)}else{const q=Math.floor(t/1.7);lx=Math.sin(q*12.9)*.7;ly=Math.sin(q*7.3)*.35} // nobody around: it glances about
  const calmly=!s.aim&&(s.danger||0)<.25,joy=Math.max(s.joy||0,calmly&&d<r*1.5&&seen?1:0),to={x:lx,y:ly,happy:joy,smile:clamp(.8+near*.35+joy*.3-(s.danger||0)*1.7-F.sleep*.4,-1,1.2),open:s.aim?.25+.55*s.aim.f:Math.max(clamp((fast-.45)*1.5,0,.9)*(1-(s.danger||0)*.4),joy*.75,(s.danger||0)*.45,spin*.5,near>.4&&ptr.v>1500?.7:0),wide:Math.max(s.danger||0,near*clamp((ptr.v-900)/1500,0,1),s.aim?.35:0,near*.25),worry:s.danger||0,firm:s.aim?.35+.65*s.aim.f:0,blush:calmly?clamp(near*1.5-.3,0,1):0,sleep:F.calm0>0?clamp(F.calm0/2,0,1):0,dizzy:spin};
  to.gasp=to.brow=to.tear=to.spark=to.quirk=to.rot=0;F.tt=(F.tt+real*.8)%100;if(s.mood){to.wide=to.worry=to.firm=to.open=to.happy=to.blush=to.sleep=0;F.calm0=0;Object.assign(to,s.mood);if(s.mood.shake&&!calm){to.x+=Math.sin(t*41)*.12;to.y+=Math.cos(t*37)*.08}}
  /* springs that never overshoot: a change of mood starts gently and arrives gently, whatever it interrupts */
  const Vv=F.v||(F.v={}),dtF=Math.min(real,.05),q=(k,v)=>{const w=v*1.3,a=F[k]-to[k],z=((Vv[k]||0)+w*a)*dtF,e=Math.exp(-w*dtF);Vv[k]=((Vv[k]||0)-w*z)*e;F[k]=to[k]+(a+z)*e};to.aimk=s.aim?1:0;if(F.aimk===undefined)F.aimk=0;q('aimk',15);for(const k of['gasp','brow','tear','spark'])q(k,12);if(F.quirk===undefined)F.quirk=F.rot=0;q('quirk',9);
  /* first the eyes dart there, then the head comes after; while they rest they are never quite still */{const j=Math.floor(t*2.3+(F.sd||0)),gx=to.x,gy=to.y,e=1-Math.exp(-dtF*34),d=Math.hypot(gx-(F.g0||0),gy-(F.g1||0));F.g0=gx;F.g1=gy;F.gx=(F.gx??gx)+(gx-(F.gx??gx))*e;F.gy=(F.gy??gy)+(gy-(F.gy??gy))*e;q('x',s.aim?15:10);q('y',s.aim?15:10);const jit=s.aim||calm?0:.22;F.ex=clamp((F.gx-F.x)*1.5+(Math.sin(j*12.9)*jit),-1.4,1.4);F.ey=clamp((F.gy-F.y)*1.5+(Math.sin(j*7.7)*jit*.6),-1.4,1.4);
    F.bk=calm?0:Act.blink(F.bl||(F.bl={}),real,1+Math.max(0,to.wide-.4)*1.6+(s.aim?2:0),d)}
  /* the head is heavy: it tips, goes a little too far, and settles */{const r=F.rv||0,a=(to.rot-F.rot)*150-r*15;F.rv=r+a*dtF;F.rot+=F.rv*dtF}for(const k of['smile','open','wide','worry','firm'])q(k,13);q('happy',18);q('blush',5);q('sleep',F.calm0>0?1.6:16);q('dizzy',8)}
/* what the ball feels in every scene of the story. x and y come from what it looks at */
const MOOD={shock:{gasp:.75,wide:1,smile:-.1,brow:-.7},curious:{smile:.55,wide:.45,brow:-.25},worry:{smile:-.5,wide:.5,worry:.6,brow:-.9,tear:.7},fear:{smile:-.9,wide:.9,worry:1,brow:-1,tear:1,shake:1},terror:{gasp:1,wide:1.2,worry:1,smile:-1,brow:-1,tear:1,shake:1},hope:{smile:.7,wide:.4,brow:-.5,spark:.4},awe:{open:.75,smile:1,wide:.8,spark:1},firm:{smile:.45,firm:.7,brow:1},brave:{smile:1,open:.7,brow:.8,firm:.3},joy:{happy:1,open:.9,smile:1.1,blush:.9},dizzy:{dizzy:1,gasp:.5,smile:0},relief:{smile:.9,blush:.5,sleep:.5},power:{smile:1.1,open:.55,brow:.7,firm:.3,spark:.7}};
const toward=(X,Y)=>{const a=X-ball.x,c=Y-ball.y,l=Math.hypot(a,c)||1;return{x:a/l,y:c/l}};
function sceneMood(){
  const m=(k,o)=>({...MOOD[k],...o});if(Tale.on&&!Talk.on){const q=Tale.mood;return q?m(q[0],{...(q[1]!==undefined&&q[1]!==null?toward(q[1],q[2]):{}),...q[3]}):null}if(Rot.dbg.on&&st==='win'&&cfg.eye!==undefined&&Rot.dbg.left<17)return m(Rot.dbg.left<9?'terror':'worry',{x:0,y:-.4});
  if(jr){const u=jr.t/jr.len;if(jr.id==='crumble'&&u<.85)return m('terror');if(jr.old.eye&&u<.3)return m('fear');return u<.16?m('shock'):u<.8?m('joy',{x:.4,y:0}):m('firm',{x:0,y:.5})}
  if(vx){return vx.t<.12?m('shock'):vx.t<1.25?m('dizzy'):null}
  if(EyE.filming){const t=EyE.clock,C=EyE.CUT,e=toward(EyE.at.x,EyE.at.y);return t<C[0]?m('curious',{x:Math.sin(t*9),y:0}):t<C[1]?m('shock',{x:0,y:-.6}):t<C[3]?m('worry',e):t<C[4]?m('fear',e):t<C[6]?m('terror',e):m('firm',e)}
  if(Talk.on){const k=Talk.mood(),s=Talk.spot;if(Star.reading)return m('curious',{x:0,y:-.7});if(k){const e=Talk.bad?toward(EyE.at.x,EyE.at.y):s?toward(ball.x+s.x,ball.y+s.y-46):{x:0,y:0};return m(k,Tale.on&&Tale.poise?{...e,...Tale.poise}:e)}}
  if(Hole.door&&Hole.door.gw>.3&&!dead)return m('awe',toward(L.exit.x,L.exit.y));if(Hole.sw)return m('dizzy');if(Hole.near&&Hole.near.w>.45&&!Star.god)return m(Hole.near.w>.75?'terror':'fear',toward(Hole.near.e.x,Hole.near.e.y));
  if(L.odd){const q=Odd.glance(L);if(q&&!aim&&!dead)return m('curious',{...toward(q[0],q[1]),wide:.7})}
  if(Star.god&&!dead){const v=Math.hypot(ball.vx,ball.vy);return Star.left<2.5?m('worry'):v>60?m('power',{x:ball.vx/v,y:ball.vy/v}):m('power')}
  /* the face it got back, shown to the one who needs to see it */if(L.tw&&Grin.B&&Grin.B.ph===4&&!dead){const B=Grin.B,e=toward(B.x,B.y);if(B.s==='back')return Math.hypot(B.x-ball.x,B.y-ball.y)<B.R+190?{smile:-.75,worry:.6,brow:-.9,tear:.7,...e}:m('worry',e);return m('joy',e)}
  if(Star.dbg.fail>.2&&!dead)return m('dizzy');if(L.pz&&Riddle.busy)return m('awe',toward(Riddle.busy.x,Riddle.busy.y));return null}
const stillPtr=real=>{ptr.v*=Math.exp(-real*7);ptr.shake=Math.max(0,ptr.shake-real*.75)};
function feelMain(real){
  const b=ball;if(!b||!L)return;const S=cam.s,r=fpos.r||20,k=S/(r||20)*.5;let danger=0;if(!jr&&!vx&&st!=='win'&&!dead&&!Star.god)for(const e of L.ents){if(e.k==='flow'||e.k==='gate'||e.k==='sw'||Math.abs(e.x-b.x)>330||Math.abs(e.y-b.y)>330)continue;danger=Math.max(danger,1-(dread(e,b.x+b.vx*.09,b.y+b.vy*.09,wt)-b.r-6)/62)}danger=clamp(danger,0,1);const lost=L.tw&&st!=='demo'?Grin.lost():null,scared_=danger>.3&&lost&&lost.fear;if(lost&&lost.fear)danger=0;
  const fl=jr?[(flyPos(jr.t)[0]-flyPos(jr.t-.016)[0])/.016*S/r*.5,(flyPos(jr.t)[1]-flyPos(jr.t-.016)[1])/.016*S/r*.5]:vx?[0,0]:[b.vx*k*2,b.vy*k*2];
  feel(FC,fpos.x,fpos.y,r,real,{vx:fl[0],vy:fl[1],aim:aim&&aim.p>.06&&!jr&&!vx?aim:null,danger,hit:!jr&&!vx&&b.hold>0?b.hf*1.3+.2:0,joy:vx&&vx.t>1.3?1-FC.sleep:comboT>0&&combo>3?1:0,awake:!!jr||Desk.on,mood:st==='demo'?null:sceneMood()||(scared_?{smile:1.15,happy:0,open:.15,wide:.7,tear:1,shake:1}:lost&&lost.anger&&aim&&aim.f>.5?{smile:1.15,open:.2,wide:.4,x:aim.dx/aim.p,y:aim.dy/aim.p}:null)});
  if(window.EB?.mood)Object.assign(FC,EB.mood);
  const over=!aim&&!paused&&!ptr.touch&&Math.hypot(ptr.x-fpos.x,ptr.y-fpos.y)<r*1.15;if(over&&!FC.on&&!jr&&!vx){b.va+=(rnd()<.5?-1:1)*3.4*FX.wob;b.vb+=rnd(-2,2)*FX.wob;if(AC&&st!=='demo')play('tick',.14,1.5)}FC.on=over} // poked by the mouse
function look2(b,real){b.lx=FC.x;b.ly=FC.y;b.spin+=(b.vx+(Math.abs(b.vy)>Math.abs(b.vx)?b.vy*.6:0))*Math.min(real,.05)*(aim?.1:1)/BR*.45}
const skinQ=(b,now)=>({px:Kin.P,t:now,look:[b.lx,b.ly],aim:!!aim,beat:beatOf(),spin:b.spin,face:FC,...(L&&L.tw?{mien:1,base:css(col[2])}:{})});
function tailOf(b){const t=b.tr,n=t.length/3,P=[];if(!n)return P;const st=Math.max(1,Math.ceil(n/22));for(let i=n-1;i>=0;i-=st)P.push([t[i*3],t[i*3+1],clamp((wt-t[i*3+2])/.34,0,1)]);return P}
let lockT=1;/* the shape round the ball grows out of it after a journey */
function drawBall(b,ac,ink,now,real){
  look2(b,real);const TR=Skins.of(Skins.T,sv.trail),kq=Skins.tail(sv.skin),kc=kq?hex(kq):ac;
  const two=Kin.on&&!glass;if(two)Kin.ghosts(x,paused?0:real||0);if(TR.d&&!calm){const P=tailOf(b);if(P.length>2&&Math.hypot(P[0][0]-P.at(-1)[0],P[0][1]-P.at(-1)[1])>9){x.save();TR.d(x,P,b.dr,now,kc.map(v=>v|0).join());x.restore()}}
  let t0=0;while(t0<b.tr.length-9&&wt-b.tr[t0+2]>.16)t0+=3;const t=TR.d||Kin.on?[]:b.tr.slice(t0),tn=t.length/3;if(tn>2){const w0=b.dr*.88,lx=t[t.length-3],ly=t[t.length-2];if(Math.hypot(lx-t[0],ly-t[1])>5){const A=[],Q=[];for(let i=0;i<tn;i++){const a=Math.max(0,i-1)*3,c=Math.min(tn-1,i+1)*3,dx=t[c]-t[a],dy=t[c+1]-t[a+1],l=Math.hypot(dx,dy)||1,w=w0*(.12+.88*i/(tn-1));A.push(t[i*3]-dy/l*w,t[i*3+1]+dx/l*w);Q.push(t[i*3]+dy/l*w,t[i*3+1]-dx/l*w)}
    const g=x.createLinearGradient(t[0],t[1],lx,ly);g.addColorStop(0,css(kc,0));g.addColorStop(1,css(kc,.45));x.fillStyle=g;x.beginPath();x.moveTo(A[0],A[1]);for(let i=2;i<A.length;i+=2)x.lineTo(A[i],A[i+1]);for(let i=Q.length-2;i>=0;i-=2)x.lineTo(Q[i],Q[i+1]);x.closePath();x.fill()}}
  let[X,Y]=seat(b);{const m=glass||x.getTransform();fpos.x=(m.a*X+m.c*Y+m.e)/D;fpos.y=(m.b*X+m.d*Y+m.f)/D;fpos.r=b.dr*Math.hypot(m.a,m.b)/D}const hov=b.sit?0:Math.hypot(b.vx,b.vy)<60&&b.ct<=0?Math.sin(now*2.7)*2.1+Math.sin(now*1.13+1)*.9:0;Y+=hov;if(Desk.on){const m=glass||x.getTransform();here.x=(m.a*X+m.c*Y+m.e)/D;here.y=(m.b*X+m.d*Y+m.f)/D;here.r=fpos.r;if(away){lockT=0;return}}
  if(L.hasLock&&st!=='demo'&&!Star.god){lockT=Math.min(1,lockT+(real||0)*2.6);const e_=lockT-1,k=(1+.35*Math.max(0,1-b.on*4))*Math.max(.01,1+2.7*e_**3+1.7*e_**2);b.sq+=(b.n-b.sq)*.2;if(b.sq<3)b.sq=3;softPoly(X,Y,31*k,b.sq,now*.9);x.strokeStyle=css(ink,.85);x.lineWidth=3.5;x.stroke()}
  x.fillStyle=css(ac);if(calm){const tr=()=>{x.beginPath();x.arc(X,Y,b.dr,0,TAU)};if(!Skins.paint(x,sv.skin,X,Y,b.dr,tr,0,0,skinQ(b,now),css(ink,.92))){tr();x.fill()}return}
  X-=b.nx*b.sz*b.dr;Y-=b.ny*b.sz*b.dr;const r=b.dr,cn=[];
  for(const e of L.edges){const dx=X-e.ax,dy=Y-e.ay,u=dx*e.ux+dy*e.uy,d=dx*e.nx+dy*e.ny;if(d<-r||d>r*1.75||u<-r*2||u>e.l+r*2)continue;cn.push(wallCon({ax:e.ax+(e.ta?e.ux*10:0),ay:e.ay+(e.ta?e.uy*10:0),ux:e.ux,uy:e.uy,nx:e.nx,ny:e.ny,l:e.l-(e.ta?10:0)-(e.tb?10:0)},0,r,e.ta,e.tb));if(e.ta){const cx=e.ax+e.ux*10-e.nx*10,cy=e.ay+e.uy*10-e.ny*10;if(Math.hypot(X-cx,Y-cy)<r*1.75+10)cn.push(discCon(cx,cy,10,r))}}
  for(const d of L.doors)if(d.open<.75&&Math.abs(d.x-X)<d.hw+r*1.8&&Math.abs(d.y-Y)<d.hh+r*1.8){if(d.hw<d.hh){const s=Math.sign(X-d.x)||1;cn.push(wallCon({ax:d.x+s*d.hw,ay:d.y-s*-d.hh,ux:0,uy:-s,nx:s,ny:0,l:d.hh*2},0,r))}else{const s=Math.sign(Y-d.y)||1;cn.push(wallCon({ax:d.x-s*-d.hw*-1,ay:d.y+s*d.hh,ux:s,uy:0,nx:0,ny:s,l:d.hw*2},0,r))}}
  let tr;if(cn.length){const R=contour(X,Y,r,b.ea,b.eb,cn,60).map(p=>[p[0],p[1]]);tr=()=>tracePts(x,R)}else{const m=Math.hypot(b.ea,b.eb);tr=()=>{x.beginPath();x.ellipse(X,Y,r*Math.exp(m),r*Math.exp(-m),Math.atan2(b.eb,b.ea)/2,0,TAU)}}
  if(!Skins.paint(x,sv.skin,X,Y,r,tr,b.ea,b.eb,skinQ(b,now),css(ink,.92))){x.fillStyle=css(ac);tr();x.fill()}else if(two&&b===ball)Kin.leave(X,Y,Math.hypot(b.vx,b.vy))}
const aimDots=[];/* where the dots of the line are: a looking glass shows them again */
function drawAim(b,ac,ink,hz){aimDots.length=0;
  let A=aim&&aim.p>.06?aim:null;if(!A&&st==='ready'&&L.odd!=='doors'/* it would give the door away */){const t=(performance.now()/1000)%2.2,p=clamp(t-.3,0,1)*.75,g=L.route.find(r=>Math.hypot(r.x-b.x,r.y-b.y)>60),l=Math.hypot(g.x-b.x,g.y-b.y);if(t<1.7&&p>.03){A={dx:(g.x-b.x)/l*p,dy:(g.y-b.y)/l*p,p,ghost:1};const fx=b.x-A.dx*120,fy=b.y-A.dy*120;x.strokeStyle=css(ink,.85);x.lineWidth=3;x.beginPath();x.arc(fx,fy,17,0,TAU);x.stroke();x.fillStyle=css(ink,.25);x.fill()}}
  if(aim){const r=b.r+15;x.lineCap='butt';x.strokeStyle=css(ink,.28);x.lineWidth=6;x.beginPath();x.arc(b.x,b.y,r,0,TAU);x.stroke();if(aim.p){x.strokeStyle=css(ac);x.beginPath();x.arc(b.x,b.y,r,-TAU/4,-TAU/4+TAU*Math.max(.012,aim.f));x.stroke();
      const sd=aim.dy/aim.p>-.2&&aim.dy/aim.p<.2?[0,-1]:[aim.dx>0?-1:1,0];x.fillStyle=css(ink);x.textAlign='center';x.textBaseline='middle';x.font='700 24px Fredoka,Mitr,sans-serif';Txt(x,Math.max(1,Math.round(aim.f*100)),b.x+sd[0]*62,b.y+sd[1]*52)}x.lineCap='round'}
  if(aim&&!A&&st==='play'&&!dead&&moving(b)){ // show that letting go now will stop the ball
    const now=performance.now(),k=1-(now/520%1);x.strokeStyle=css(ink,.9);x.lineWidth=4;gonP(b.x,b.y,b.r+22,6,now/900);x.stroke();x.strokeStyle=css(ink,.5*(1-k));x.lineWidth=2;gonP(b.x,b.y,b.r+22+26*k,6,now/900);x.stroke();
    x.fillStyle=css(ink);x.textAlign='center';x.textBaseline='middle';x.font='700 24px Fredoka,Mitr,sans-serif';Txt(x,say('ปล่อยเพื่อหยุด'),b.x,b.y-b.r-52)}
  if(!A)return;const l=A.p||1,ux=A.dx/l,uy=A.dy/l;if(!A.ghost){const q=38+A.p*40;x.strokeStyle=css(ac,.55);x.lineWidth=6-3*A.p;x.beginPath();x.moveTo(b.x-ux*b.r,b.y-uy*b.r);x.lineTo(b.x-ux*q,b.y-uy*q);x.stroke();x.beginPath();x.arc(b.x-ux*(q+9),b.y-uy*(q+9),9,0,TAU);x.fillStyle=css(ac);x.fill()}
  if(!FX.line&&!A.ghost)return;let X=b.x,Y=b.y,vx=ux,vy=uy,left=A.ghost?170+A.p*430:70+A.v*.5,i=0,hop=0;while(left>0){X+=vx*9;Y+=vy*9;left-=9;const h=solid(L,X,Y,b.r);if(h){X=h.x;Y=h.y;if(++hop>1)break;const vn=vx*h.nx+vy*h.ny;vx-=2*vn*h.nx;vy-=2*vn*h.ny}
    let bad=false;for(const e of L.ents)if((e.k==='sp'&&!e.per||e.k==='hole'||e.k==='mine')&&Math.abs(e.x-X)<200&&Math.abs(e.y-Y)<200&&dread(e,X,Y,wt)<b.r*.8){bad=true;break}
    if(bad){x.strokeStyle=css(hz);x.lineWidth=6;x.beginPath();x.moveTo(X-11,Y-11);x.lineTo(X+11,Y+11);x.moveTo(X+11,Y-11);x.lineTo(X-11,Y+11);x.stroke();return}
    if(++i%3===0){aimDots.push(X,Y);x.fillStyle=css(ink,.95*(1-i/75));x.beginPath();x.arc(X,Y,5-i*.035,0,TAU);x.fill()}}}
/* the bar on top is ordinary page elements: only what changed is touched */
let hudL=null,hudV={};const bump1=v=>{if(!v.includes('1'))return;const e=$('info');e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')};
function hudFrame(){
  if($('hud').hidden||!L)return;const pr=$('pr'),V=hudV,set=(k,v,f)=>{if(V[k]!==v){V[k]=v;f(v)}};
  if(hudL!==L){hudL=L;hudV={};pr.querySelectorAll('b').forEach(e=>e.remove());for(const c of L.cps){const e=document.createElement('b');e.style.left=clamp((distAt(L,c.x,c.y)||0)/L.total,0,1)*100+'%';pr.append(e)}$('gm').innerHTML='<svg viewBox="0 0 16 20"><path d="M8 0l8 7-8 13L0 7z"/></svg>'.repeat(L.gems.length);return}
  set('p',Math.round(clamp(L.boss?Grin.share():L.pz?Riddle.share(L):L.odd&&L.odd!=='fork'?Odd.share(L):(distAt(L,ball.x,ball.y)||0)/L.total,0,1)*400)/400,v=>pr.children[0].style.transform=`scaleX(${v})`);set('f',L.chase?Math.round(clamp(front/L.total,0,1)*400)/400:0,v=>pr.children[1].style.transform=`scaleX(${v})`);
  set('c',L.cps.map(c=>c.on?1:0).join(''),v=>{pr.querySelectorAll('b').forEach((e,i)=>e.classList.toggle('on',v[i]==='1'));bump1(v)});set('g',L.gems.map(q=>q.got?1:0).join(''),v=>{[...$('gm').children].forEach((e,i)=>e.classList.toggle('on',v[i]==='1'));bump1(v)});
  set('m',sv.coins||0,v=>{const q=$('cs');if(q.querySelector('.co'))q.lastChild.textContent=brief(v);else q.innerHTML=COIN+brief(v);const e=$('cash');if(runCoins){Coin.kick(q);e.classList.remove('up');void e.offsetWidth;e.classList.add('up')}});set('l',deep?Math.max(0,deep.lives):-1,v=>{$('lv').hidden=v<0;$('lv').textContent='♥ '+v});set('d',st==='win'||st==='lose',v=>$('hud').classList.toggle('done',v))}
const sab=0;
/* ---------- the door swallows the picture ----------
   One still of the maze is cut into rings. Each ring turns and shrinks by its own amount, so walls, dots and traps bend
   into a whirl; behind it lies the inside of the door. It all closes to a point, snaps to a line, and opens again. */
/* per-pixel bending on the graphics chip; without WebGL the ring version below takes over */
const Warp=(()=>{let gl,cv2,pr,u={},dead=false,tex;const make=()=>{if(gl||dead)return!!gl;try{cv2=document.createElement('canvas');gl=cv2.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)throw 0;
  const sh=(ty,q)=>{const o=gl.createShader(ty);gl.shaderSource(o,q);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D s;uniform vec2 S,C,V;uniform float R,c,t,b,z0;
  vec2 src(vec2 d,float m,float k){float q=1.-clamp(m,0.,1.);float a=c*8.5*pow(q,1.7)+(.04+.13*c)*sin(m*15.-t*22.)*smoothstep(.02,.3,t)+k*c*.5;float z=z0*(1.+.3*b*q*q+.06*c*sin(m*21.-t*28.))*(1.-k*.35*c);float n=cos(-a),o=sin(-a);return V+vec2(d.x*n-d.y*o,d.x*o+d.y*n)/max(z,.002);}
  vec3 px(vec2 q){return texture2D(s,clamp(q/S,.002,.998)).rgb;}
  void main(){vec2 P=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y),d=P-C;float r=length(d),g=atan(d.y,d.x),e=R+sin(g*7.+t*26.)*S.y*.011*c+sin(g*13.-t*31.)*S.y*.006*c;if(r>e){gl_FragColor=vec4(0.);return;}
  float m=r/max(R,1.),w=.06+.3*c;vec3 o=vec3(0.);for(int i=0;i<5;i++){float k=(float(i)/4.-.5)*w;o.r+=px(src(d,m,k+.05*c+.012)).r;o.g+=px(src(d,m,k)).g;o.b+=px(src(d,m,k-.05*c-.012)).b;}o/=5.;float f=smoothstep(e,e-2.,r);gl_FragColor=vec4(o*f,f);}`));
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr);gl.useProgram(pr);const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);for(const k of['S','C','V','R','c','t','b','z0'])u[k]=gl.getUniformLocation(pr,k);
  tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);cv2.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;dead=true});return true}catch(e){gl=null;dead=true;return false}};
  return{make,load(img){if(!make())return false;try{cv2.width=img.width;cv2.height=img.height;gl.viewport(0,0,img.width,img.height);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);return!gl.getError()}catch{return false}},
  draw(q){if(!gl)return null;const k=q.k;gl.uniform2f(u.S,cv2.width,cv2.height);gl.uniform2f(u.C,q.X*k,q.Y*k);gl.uniform2f(u.V,q.vx*k,q.vy*k);gl.uniform1f(u.R,q.R*k);gl.uniform1f(u.c,q.c);gl.uniform1f(u.t,q.t);gl.uniform1f(u.b,q.b);gl.uniform1f(u.z0,q.z);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);return cv2}}})();
const sgm=(t,a,b)=>clamp((t-a)/(b-a),0,1),io3=u=>u<.5?4*u*u*u:1-(2-2*u)**3/2,bk=u=>1+2.7*(u-1)**3+1.7*(u-1)**2;
function drawVortex(real){
  const V=vx;V.t+=real;if(V.fly){V.go+=real;V.adv=(V.adv||0)+real*(3+70*V.go*V.go)}const t=V.t,A=.24,B=1.2,now=performance.now()/1000,bg=col[0].slice(),pnb=clamp(beatS.x,0,1)*sv.set.punch;col=col.map((c,i)=>c.map((q,j)=>q+(tgt[i][j]-q)*(1-Math.exp(-real*9))));const[b0,ink,ac,hz]=col;
  const go=io3(sgm(t,.1,B)),X=V.x+(W/2-V.x)*go,Y=V.y+(H*.33-V.y)*go,far=Math.hypot(Math.max(X,W-X),Math.max(Y,H-Y)),U=Math.min(W,H*.72),c=sgm(t,A,B)**2.2,open=sgm(t,B,B+.55);
  scr.x=W/2;scr.y=H*.34;x.setTransform(D,0,0,D,0,0);x.globalAlpha=1;x.fillStyle=css(b0);x.fillRect(0,0,W,H);x.lineJoin=x.lineCap='round';
  /* inside the door: an endless throat of polygons */
  const sp=t<B?t*1.2+c*3:1.2+3+(t-B)*.55+(V.adv||0),q=1.34;for(let i=15;i>=0;i--){const k=i-(sp%1),r=U*.035*q**k*(1+pnb*.12),n=3+((i+Math.floor(sp))%6),a=now*.25*((i+Math.floor(sp))%2?1:-1)+k*.35+c*2;if(r>far*1.7||r<2)continue;gonP(X,Y,r,n,a);const f=clamp(k/13,0,1);x.fillStyle=blendc(b0,(i+Math.floor(sp))%2?ac:ink,.05+.13*(1-f));x.fill();x.strokeStyle=css((i+Math.floor(sp))%2?ac:ink,.2+.55*(1-f));x.lineWidth=1.5+k*.35;x.stroke()}
  if(t<B){
    /* the bent picture */
    const N=30,Rm=far*1.03*(1-c),bul=Math.sin(Math.PI*sgm(t,0,A+.1)),sx=V.snap.width/W,s0=1-c;
    const im=V.gl&&Rm>2?Warp.draw({k:sx,X,Y,vx:V.x,vy:V.y,R:Rm,c,t,b:bul,z:Math.max(.004,s0)}):null;if(im)x.drawImage(im,0,0,W,H);
    else if(Rm>2)for(let i=0;i<N;i++){const u0=i/N,u1=(i+1)/N,r0=u0*u0*.35*Rm+u0*.65*Rm,r1=u1*u1*.35*Rm+u1*.65*Rm+1.2,m=(u0+u1)/2,th=c*8.5*(1-m)**1.7+(.05+.16*c)*Math.sin(m*17-t*24)*sgm(t,.02,.3),z=s0*(1+.26*bul*(1-m)**2+.07*c*Math.sin(m*23-t*30));x.save();x.beginPath();x.arc(X,Y,r1,0,TAU);if(r0>0)x.arc(X,Y,r0,0,TAU,true);x.clip();x.translate(X,Y);x.rotate(th);x.scale(z/sx,z/sx);x.drawImage(V.snap,-V.x*sx,-V.y*sx);x.restore()}
    /* split-colour rims where the picture is torn */
    for(const[k,o,w]of[[ac,0,7],[hz,5,4],[ink,-5,3]]){x.beginPath();for(let i=0;i<=60;i++){const a=i*TAU/60,r=Math.max(0,Rm+o+Math.sin(a*7+t*26)*9*c+Math.sin(a*13-t*31)*5*c);x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}x.closePath();x.strokeStyle=css(k,.9*sgm(c,0,.05));x.lineWidth=w*(1-c*.6);x.stroke()}
    /* lines falling in */
    for(let i=0;i<34;i++){const h=hash1(i),a0=h*TAU,ph=(hash1(i+50)+t*(1.1+h)*(1+t*1.4))%1,f=sgm(t,.12,.4);x.beginPath();for(let j=0;j<9;j++){const p=clamp(ph+j*.028,0,1),r=far*1.05*(1-p)**1.8,a=a0+p*p*5.2+c*3;x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}x.strokeStyle=css(i%3?(i%3===1?ac:ink):hz,f*(.25+.7*ph));x.lineWidth=(1-ph)*7+1.4;x.stroke()}
    /* the ball, drawn out like a string */
    const at=T=>{const u=sgm(T,0,B-.04),r=(V.d*V.s+U*.17*Math.sin(Math.PI*Math.min(1,u*1.25)))*(1-u**3),a=V.a+T*T*15;return[X+Math.cos(a)*r,Y+Math.sin(a)*r]},r=BR*V.s*(1+.5*Math.sin(Math.PI*sgm(t,0,B)))*(1-sgm(t,B-.25,B)**2*.85),kq=Skins.tail(sv.skin),kc=kq?hex(kq):ac,l=.06+.26*sgm(t,.2,B);
    const Lf=[],Rt=[];for(let j=0;j<=26;j++){const T=t-l*(1-j/26),p=at(T),n=at(T+.004),dx=n[0]-p[0],dy=n[1]-p[1],d=Math.hypot(dx,dy)||1,w=r*.9*(j/26)**1.2;Lf.push([p[0]-dy/d*w,p[1]+dx/d*w]);Rt.unshift([p[0]+dy/d*w,p[1]-dx/d*w])}x.beginPath();for(const p of Lf.concat(Rt))x.lineTo(...p);x.closePath();x.fillStyle=css(kc,.85);x.fill();
    const p=at(t),n=at(t+.004),an=Math.atan2(n[1]-p[1],n[0]-p[0]),m=.46*Math.sin(Math.PI*sgm(t,.04,B-.3))**1.3;soulBall(p[0],p[1],r,m*Math.cos(2*an),m*Math.sin(2*an),an,now,ac,ink)
  }else{
    /* it snaps shut into a line, then the throat breathes out */
    const e=t-B;for(let i=0;i<7;i++){const k=sgm(e,i*.05,.55+i*.07);if(k>0&&k<1){gonP(X,Y,far*1.1*(1-(1-k)**3)+4,3+i,i*.5+k*1.4);x.strokeStyle=css([ac,ink,hz][i%3],(1-k)*.95);x.lineWidth=U*.024*(1-k)+1;x.stroke()}}
    const k=sgm(e,0,.24);if(k<1){for(const[c1,w,o]of[[hz,1,5],[ac,1,-5],[ink,.92,0]]){const l=W*.62*w*(1-k**2),h=(U*.02*(1-k)+1)*(o?1.6:1);x.fillStyle=css(c1,o?.75:1);x.beginPath();x.ellipse(X+o*(1-k),Y+o*(1-k)*.6,l,h,0,0,TAU);x.fill();x.beginPath();x.ellipse(X+o*(1-k),Y,h*.8,l*.42,0,0,TAU);x.fill()}}
    for(let i=0;i<40;i++){const l=.5+hash1(i)*.8,u=e/l;if(u>=1)continue;const a=hash1(i+9)*TAU,d=U*(.25+hash1(i+20)*.75)*(1-(1-u)**3);gonP(X+Math.cos(a+u*.7)*d,Y+Math.sin(a+u*.7)*d,(4+hash1(i+3)*9)*(1-u),3+i%4,u*8+i);x.fillStyle=css([ac,ink,ac,hz][i%4]);x.fill()}
    const s=bk(sgm(e,.06,.5));const wu=V.fly?Math.sin(Math.PI/2*sgm(V.go,0,.3))*(1-sgm(V.go,.36,.46)):0;if(s>0)soulBall(X,Y+Math.sin(now*2.2)*5*(V.fly?0:1)+wu*26,U*.062*s*(1+pnb*.12),.16*Math.exp(-5*e)*Math.cos(e*26)+wu*.34-(V.fly?.3*sgm(V.go,.36,.46):0),0,Math.sin(now*.9)*.6,now,ac,ink)
  }}
/* the ball is on its way between two worlds and drawn by someone else (desk.js). here: where this world would draw it */
let away=false;const here={x:0,y:0,r:20};
function soulBall(X,Y,r,ea,eb,an,now,ac,ink){fpos.x=X;fpos.y=Y;fpos.r=Math.max(8,r);if(away&&x===cv.getContext('2d'))return;const m=Math.hypot(ea,eb),tr=()=>{x.beginPath();x.ellipse(X,Y,Math.max(.1,r*Math.exp(m)),Math.max(.1,r*Math.exp(-m)),Math.atan2(eb,ea)/2,0,TAU)};if(!Skins.paint(x,sv.skin,X,Y,r,tr,ea,eb,{t:now,look:[FC.x,FC.y],aim:false,beat:beatOf(),spin:now*1.5,face:FC,px:Kin.P*r/BR},css(ink,.92))){tr();x.fillStyle=css(ac);x.fill()}}

/* ---------- the flight: out of the door, over the map, into the next maze ----------
   One unbroken shot. The next maze is already the real one; only the camera and the ball are led by hand, so the last
   frame of the flight is the first frame of the level. The ball bounces off two shapes in the open sky on its way. */
let jr=null;const HOP=[0,.62,1.2,2.25],FLY=2.25,lerp=(a,b,u)=>a+(b-a)*u,sm01=u=>u*u*(3-2*u);
function fly(l,setup,land,then){
  bound=!l.spec&&l.ch>=10;
  if(calm||!vx||!vx.snap||wiping||vx.fly){wipe(scr.x,scr.y,l.c,then);return}
  mazeOf(l);bye('res');vx.fly=1;vx.go=0;if(!window.EB?.robot&&Desk.pick(!sv.desk&&(deep?deep.n>0:lv>0),true)){vx.launch=()=>desktop(l,setup,land);return}const id=Roads.pick(l);vx.launch=()=>{
    const c0=col.map(c=>[...c]),old=L,sn=document.createElement('canvas');sn.width=cv.width;sn.height=cv.height;const sg_=sn.getContext('2d');sg_.drawImage(cv,0,0);const sx=scr.x,sy=scr.y;/* the ball leaves the picture it was in */{const z=fpos.r*2.1;sg_.setTransform(D,0,0,D,0,0);for(let i=5;i>0;i--){sg_.beginPath();for(let k=0;k<3+i;k++){const a=i*.7+k/(3+i)*TAU;sg_.lineTo(fpos.x+Math.cos(a)*z*i/5,fpos.y+Math.sin(a)*z*i/5)}sg_.closePath();sg_.fillStyle=blendc(c0[0],i%2?c0[1]:c0[2],.1+.03*i);sg_.fill()}}
    const was=deep?'':String(lv+1);
    setup();theme(l.c);begin(l,'ready');$('hud').hidden=true;
    const nm={n:deep?'':String(lv+1),name:deep?deepName(deep.n,l):say(l.name)};
    const A=L.box,B=old.box,gap=Math.max(1700,.42*(H>W?Math.max(A[3]-A[1],B[3]-B[1]):Math.max(A[2]-A[0],B[2]-B[0]))),tall=H>W;let px,py; // the old maze is set down beside or below the new one, never on top
    if(tall){px=(A[0]+A[2])/2-((B[0]+B[2])/2-old.exit.x);py=A[3]+gap-(B[1]-old.exit.y)}else{px=A[0]-gap-(B[2]-old.exit.x);py=(A[1]+A[3])/2-((B[1]+B[3])/2-old.exit.y)}
    /* the way must be long enough to be a way: if door and start lie close together, the mazes move apart */{const span=tall?A[3]-A[1]+B[3]-B[1]+gap:A[2]-A[0]+B[2]-B[0]+gap,l=Math.hypot(px,py);if(l<span*.4){const e=(span*.4-l)*1.15;if(tall)py+=e;else px-=e}}
    const d=Math.hypot(px,py)||1,nx=-py/d,ny=px/d,K=(u,k)=>[px*(1-u)+nx*d*k,py*(1-u)+ny*d*k],ub=[Math.min(A[0],B[0]-old.exit.x+px),Math.min(A[1],B[1]-old.exit.y+py),Math.max(A[2],B[2]-old.exit.x+px),Math.max(A[3],B[3]-old.exit.y+py)];
    const road=id==='sky'?null:Roads.make(id,px,py),out=(q,m)=>{ub[0]=Math.min(ub[0],q[0]-m);ub[1]=Math.min(ub[1],q[1]-m);ub[2]=Math.max(ub[2],q[0]+m);ub[3]=Math.max(ub[3],q[1]+m)};
    if(road){out(road.box.slice(0,2),road.d*.06);out(road.box.slice(2),road.d*.06)}else for(const[u,k]of[[.36,.17],[.68,-.15]])out(K(u,k),420);
    jr={t:0,old,sn,sx,sy,land,P:[[px,py],K(.36,.17),K(.68,-.15),[0,0]],s0:view().s*.85,s1:Math.min((W-50)/(ub[2]-ub[0]),(H-(tall?270:170))/(ub[3]-ub[1])),mx:(ub[0]+ub[2])/2,my:(ub[1]+ub[3])/2,...nm,id,road,was,c0,len:road?Roads.len(id):FLY,box0:[B[0]-old.exit.x+px,B[1]-old.exit.y+py,B[2]-old.exit.x+px,B[3]-old.exit.y+py],box1:A,hit:0,fast:0};cam.x=px;cam.y=py;cam.s=jr.s0;look.x=look.y=0};
  flyScore(id);
}
/* a small picture of a whole maze. bare: only its walls, to be looked through */
function mini(m,c,w,h,bare){const e=document.createElement('canvas');e.width=Math.round(w);e.height=Math.round(h);const g=e.getContext('2d'),q=c.map(v=>typeof v==='string'?hex(v):v),B=m.box,s=Math.min((w-14)/(B[2]-B[0]),(h-14)/(B[3]-B[1]));if(!bare){g.fillStyle=css(q[0]);g.fillRect(0,0,w,h)}g.translate(w/2,h/2);g.scale(s,s);g.translate(-(B[0]+B[2])/2,-(B[1]+B[3])/2);const P=wallPath(m);if(!bare){g.fillStyle=blendc(q[0],q[1],.16);g.fill(P)}g.strokeStyle=css(q[1]);g.lineWidth=(bare?2:1.3)/s;g.stroke(P);
  if(!bare){const z=(X,Y,r,k)=>{g.beginPath();g.arc(X,Y,r/s,0,TAU);g.fillStyle=css(k);g.fill()};z(m.exit.x,m.exit.y,4.5,q[1]);z(m.exit.x,m.exit.y,2.4,q[0]);z(0,0,4,q[2])}return e}
/* the other way to travel: desk.js. It brings its own sheets and its own clock; this lends it the ball, the mazes and the noises */
/* the start-up sound of the old desktop, and the song that only plays there. cut: how much of it a restart gets */
let up95=null;const hush95=(s=.35)=>{if(!up95)return;const g=up95.g.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+s);up95.s.stop(t+s+.05);up95=null};
function boot95(cut){if(!AC||!buf.start95)return false;hush95(.05);const s=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;s.buffer=buf.start95;g.gain.value=.62*sv.set.vol;s.connect(g).connect(Music.sfx||AC.destination);s.start();const me=up95={s,g};s.onended=()=>{if(up95===me)up95=null};
  if(cut){g.gain.setValueAtTime(.62*sv.set.vol,t+cut-.9);g.gain.linearRampToValueAtTime(0,t+cut+.4);Music.rest(cut-.5)}else Music.enter('win95',6.1);return true}
let was95=false;const place95=()=>{const v=Desk.here&&!Desk.past;if(v===was95)return;was95=v;if(v){if(!up95)Music.enter('win95')}else{hush95();Music.leave();$('np').classList.remove('in')}};
function desktop(l,setup,land){
  /* the last picture of this level, without the ball: that one goes on by itself */const from={x:fpos.x,y:fpos.y,r:fpos.r};away=true;draw(0);away=false;const snap=document.createElement('canvas');snap.width=Math.round(W);snap.height=Math.round(H);snap.getContext('2d').drawImage(cv,0,0,snap.width,snap.height);const c0=col.map(c=>[...c]),old=L,D2=n=>String(n).padStart(2,'0'),n0=deep?deep.n:lv+1,c1=[l.c[0],l.c[1],l.c[2],l.c[3]||'#ff5468'].map(hex);
  const name=n=>(deep?'DEPTH_':'LEVEL_')+D2(n)+'.EXE';
  Desk.begin({W:()=>W,H:()=>H,dpr:()=>Math.min(View.dpr,4),foot:sabOf,head:sabOf('--sat'),calm,say,seen:sv.desk||0,snap,from,at:()=>here,keep(v){away=!!v},old,maze:mazeOf(l),next:{c:l.c.map(v=>v),eye:!!l.eye},c0,rgb0:c0,rgb1:c1,was:name(n0),will:name(n0+1),mini,
    ac:()=>AC,boot:boot95,out:()=>Music.sfx||AC.destination,vol:()=>!AC||sv.set.mute?0:sv.set.vol,play:(k,v,r)=>{if(AC)play(k,v,r)},squish:(h,r,p,v,o)=>squish(h,r,p,v,o),chime,wake,earn(n){sv.coins=(sv.coins||0)+n;clearTimeout(saveT);saveT=setTimeout(save,500)},
    beat:()=>beatS.x*.08*sv.set.punch,view:()=>cv,bend(r,b){Music.bug.rate(r);if(!Shatter.bit(b))Music.bug.grit(b*.7)},
    bars:()=>Music.bars,slow:()=>sv.set.slow?.1:.4,pull:pullLen,ink:a=>css(c1[1],a),
    feel(real,X,Y,r,s){feel(FC,X,Y,r,real,{...s,awake:true,joy:0,mood:s.mood?{...MOOD[s.mood]}:null});stillPtr(real)},
    ball(g,X,Y,r,ea,eb,ln,tone=1){const m=x,f={...fpos},tn=i=>c0[i].map((v,j)=>v+(c1[i][j]-v)*tone);x=g;try{if(ln){x.beginPath();x.arc(X,Y,r*1.13,0,TAU);x.fillStyle=css(c1[0],.35*ln);x.fill()}soulBall(X,Y,r,ea,eb,0,performance.now()/1000,tone<1?tn(2):c1[2],tone<1?tn(1):c1[1])}finally{x=m;if(Desk.open)Object.assign(fpos,f)}},
    enter(){setup();theme(l.c);begin(l,'ready');col=tgt.map(c=>[...c]);$('hud').hidden=true;away=true},
    done(){away=false;sv.desk=(sv.desk||0)+1;save();land();ripUI();wave(0,0,8,320);shake=.5;if(AC)squish(900,26,0,1,{mat:'land'})},home(){home()}})}
const sabOf=(v='--sab')=>{const e=document.createElement('i');e.style.cssText='position:fixed;visibility:hidden;height:var('+v+')';document.body.append(e);const h=e.getBoundingClientRect().height;e.remove();return v==='--sat'?h:Math.min(h*.6,24)};
/* what lies on the glass comes out of the same big blocks as the level did, with the last of the current still in it */
function ripUI(){if(calm)return;hudFrame();/* (the first call only notices that the level is a new one) */hudFrame();Hint.rest();$('hud').classList.remove('enter');const light=col[0][0]+col[0][1]+col[0][2]>400;if($('hud').hidden)return;Rip.show([$('top'),$('hint')],{d:1.3,light,live:i=>!i||Hint.state==='in',sound:(u,hard)=>{if(!AC)return;if(hard&&rnd()<.6)Foley.play('zap',{v:.16*(1-u*.5),r:rnd(1.2,2.2)});Glitch.play(rnd()<.6?'chop':'blast',{d:.03+.05*rnd(),v:.17*(1-u*.7),r:.7+1.4*u+.5*rnd()})}})}
function flyPos(t){const J=jr;if(J.road)return J.road.pos(t);t=clamp(t,0,FLY);let i=t<HOP[1]?0:t<HOP[2]?1:2;const u=(t-HOP[i])/(HOP[i+1]-HOP[i]),a=J.P[i],b=J.P[i+1],e=i<2?lerp(u,1-(1-u)**2,.45):1-(1-u)**3,dx=b[0]-a[0],dy=b[1]-a[1],k=(i%2?-1:1)*.16*Math.sin(Math.PI*e);return[a[0]+dx*e-dy*k,a[1]+dy*e+dx*k]}
function flyCam(){
  const J=jr,t=J.t,p=flyPos(t),v=view(),out=sm01(sgm(t,.02,.72)),inn=io3(sgm(t,J.len-1.13,J.len)),far=out*(1-inn),s=Math.exp(lerp(Math.log(t<1?J.s0:v.s),Math.log(J.s1),t<1?out:1-inn));
  let ox=(J.mx-p[0])*far*s,oy=(J.my-(H>W?84:46)/J.s1-p[1])*far*s;const m=Math.min(1,Math.max(Math.abs(ox)/(W*.4),Math.abs(oy)/(H*.36)));if(m===1){const q=Math.max(Math.abs(ox)/(W*.4),Math.abs(oy)/(H*.36));ox/=q;oy/=q}
  cam.s=s;cam.x=p[0]+ox/s;cam.y=p[1]+oy/s;const k=sm01(sgm(t,.1,J.len));scr.x=lerp(J.sx,v.x,k);scr.y=lerp(J.sy,v.y,k);look.x=look.y=0;tilt=tiltV=0;kick.x=kick.y=0;
}
function drawFly(real,ox,oy,S){
  const J=jr,t=J.t,now=performance.now()/1000,[bg,ink,ac,hz]=col,on=(q)=>[ox+q[0]*S,oy+q[1]*S],mn=Math.min(W,H),base=BR*view().s,R=Math.max(BR*S,Math.min(mn*.026,base*.95)),fade=1-sgm(t,J.len-.55,J.len);x.lineJoin=x.lineCap='round';
  /* sky: small shapes at three depths, drawn out into lines by speed */
  const p=flyPos(t),p1=flyPos(t-.016),c=on(p),vX=(p[0]-p1[0])*S/.016,vY=(p[1]-p1[1])*S/.016;
  if(fade>0)for(let i=0;i<54;i++){const z=.25+hash1(i+7)*.75,X=(((hash1(i)*W*1.4-cam.x*J.s1*z*.9)%(W*1.4))+W*1.4)%(W*1.4)-W*.2,Y=(((hash1(i+90)*H*1.4-cam.y*J.s1*z*.9)%(H*1.4))+H*1.4)%(H*1.4)-H*.2,l=clamp(z*.028,0,.05);x.strokeStyle=css(i%5?ink:ac,fade*(.12+.4*z*z));x.lineWidth=1.2+z*2.6;x.beginPath();x.moveTo(X,Y);x.lineTo(X+clamp(vX*l,-70,70)+.1,Y+clamp(vY*l,-70,70));x.stroke()}
  flyMap(ox,oy,S,now);
  if(J.road){const kq=Skins.tail(sv.skin);try{Roads.frame({x,W,H,S,on,J,col,R,tail:kq?css(hex(kq)):null,ball:(X,Y,r,m,a)=>soulBall(X,Y,r,m*Math.cos(2*a),m*Math.sin(2*a),a,now,ac,ink)})}catch(e){/* scenery must never stop the game */console.error(e);jr.t=J.len}x.setTransform(D,0,0,D,0,0);x.globalAlpha=1}else{
  /* the planned way, as dots the ball eats */
  if(fade>0)for(let i=1;i<46;i++){const T0=i/46*FLY;if(T0<t+.05)continue;const q=on(flyPos(T0));x.fillStyle=css(ink,fade*.75*sgm(t,i*.007,i*.007+.2));x.beginPath();x.arc(q[0],q[1],2.6,0,TAU);x.fill()}
  /* two shapes to bounce on */
  for(let i=1;i<3;i++){const q=on(J.P[i]),k=J.P[i],a=J.P[i-1],b=J.P[i+1],ix=k[0]-a[0],iy=k[1]-a[1],jx=b[0]-k[0],jy=b[1]-k[1],li=Math.hypot(ix,iy),lj=Math.hypot(jx,jy),nx=ix/li-jx/lj,ny=iy/li-jy/lj,nl=Math.hypot(nx,ny)||1,e=t-HOP[i],g=e<0?sm01(sgm(t,.12*i,.12*i+.35)):1+.55*Math.exp(-e*7)*Math.cos(e*24),r=mn*.052,push=e>0?26*Math.exp(-e*6)*Math.sin(Math.min(1.6,e*16)):0,X=q[0]+nx/nl*(R+r*.86+push),Y=q[1]+ny/nl*(R+r*.86+push),sides=e<0?2+i:3+i;
    if(g<=0||!fade)continue;x.globalAlpha=fade;gonP(X,Y,r*g,sides,Math.atan2(-ny,-nx)+Math.PI/sides+(e>0?e*1.6:0));x.fillStyle=css(i%2?ac:hz);x.fill();x.strokeStyle=css(i%2?ac:hz);x.lineWidth=7;x.stroke();
    if(e>0)for(let j=0;j<4;j++){const u=sgm(e,j*.07,.75+j*.07);if(u>0&&u<1){gonP(q[0],q[1],mn*(.05+.3*(1-(1-u)**3)),3+i+j,j*.4+u);x.strokeStyle=css([ink,ac,hz,ink][j],(1-u)*.9);x.lineWidth=7*(1-u)+1;x.stroke()}}x.globalAlpha=1}
  while(J.hit<2&&t>=HOP[J.hit+1])J.hit++;
  /* ribbon and ball */
  const Lf=[],Rt=[],N=30,len=.3,kq=Skins.tail(sv.skin),kc=kq?hex(kq):ac;for(let j=0;j<=N;j++){const T0=Math.max(0,t-len*(1-j/N)),a=on(flyPos(T0)),b=on(flyPos(T0+.006)),dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,w=R*.92*(j/N)**1.3;Lf.push([a[0]-dy/d*w,a[1]+dx/d*w]);Rt.unshift([a[0]+dy/d*w,a[1]-dx/d*w])}
  if(t>.02){x.beginPath();for(const q of Lf.concat(Rt))x.lineTo(...q);x.closePath();x.fillStyle=css(kc,.5*(1-sgm(t,2,FLY)));x.fill()}
  const an=Math.atan2(vY,vX);/* each leap starts long and is round again two thirds of the way */const lg=t<HOP[1]?0:t<HOP[2]?1:2,lu=(t-HOP[lg])/(HOP[lg+1]-HOP[lg]);let m=clamp(Math.hypot(vX,vY)/2600,0,.34)*(1-sm01(sgm(lu,.12,.66)));for(let i=1;i<3;i++){const e=t-HOP[i];if(e>-.02&&e<.3)m-=.62*Math.exp(-Math.abs(e)*17)}m=Math.max(-.4,m);soulBall(c[0],c[1],R,m*Math.cos(2*an),m*Math.sin(2*an),an,now,ac,ink)}
  flyTags(ox,oy,S);
  /* what is left of the door flies past the camera */
  if(t<.55){const e=sgm(t,0,.5),k=1-(1-e)**2,r=Math.hypot(W,H)*1.05*k+R*1.5,m=3+7*k,z=1+k*1.5;const hole=q=>{for(let i=0;i<m;i++)q.lineTo(J.sx+Math.cos(i*TAU/m+k*1.6-1.57)*r,J.sy+Math.sin(i*TAU/m+k*1.6-1.57)*r);q.closePath()};x.save();x.beginPath();x.rect(0,0,W,H);x.moveTo(J.sx+Math.cos(k*1.6-1.57)*r,J.sy+Math.sin(k*1.6-1.57)*r);hole(x);x.clip('evenodd');x.translate(J.sx,J.sy);x.scale(z,z);x.drawImage(J.sn,-J.sx,-J.sy,W,H);x.restore();x.beginPath();hole(x);x.strokeStyle=css(ac);x.lineWidth=16*(1-k)+2;x.stroke()}
  flyName(now)
}
/* the map: which maze is behind, which is ahead, and where in it we begin */
function flyMap(ox,oy,S,now){const J=jr,t=J.t,[bg,ink,ac,hz]=col,f=Math.min(sgm(t,.3,.65),1-sgm(t,J.len-1,J.len-.6));
  {const X=ox,Y=oy,k=1-sgm(t,J.len-.5,J.len-.15);if(k>0)for(let i=0;i<3;i++){const u=(now*.8+i/3)%1;x.beginPath();x.arc(X,Y,6+u*Math.min(W,H)*.075,0,TAU);x.strokeStyle=css(ac,(1-u)*k*sgm(t,.2,.5));x.lineWidth=4*(1-u)+1;x.stroke()}}
}
function flyTags(ox,oy,S){const J=jr,t=J.t,[bg,ink,ac]=col,f=Math.min(sgm(t,.3,.65),1-sgm(t,J.len-1,J.len-.6));
  if(f<=0||calm)return;const fs=clamp(Math.min(W,H)*.03,13,20);x.save();x.font=`700 ${fs}px Fredoka,Mitr,sans-serif`;x.textAlign='center';x.textBaseline='middle';
  for(const[b,s,c,done]of[[J.box0,say('ผ่านมาแล้ว')+(J.was?' '+J.was:''),J.c0,1],[J.box1,say('ด่านที่กำลังไป')+(J.n?' '+J.n:''),col,0]]){const w=x.measureText(s).width+fs*(done?2.7:1.5),h2=fs*1.75,X=clamp(ox+(b[0]+b[2])/2*S,w/2+10,W-w/2-10),Y=clamp(oy+b[3]*S+h2*.95,h2,H-h2*.8),k=bk(sgm(t,done?.3:.45,done?.65:.8));if(k<=0)continue;x.save();x.globalAlpha=f*(.2+.8*clamp(Math.max(Math.abs(fpos.x-X)/w-.5,Math.abs(fpos.y-Y)/h2-.7)*3,0,1));x.translate(X,Y);x.scale(k,k);x.beginPath();x.roundRect(-w/2,-h2/2,w,h2,h2*.42);x.fillStyle=done?blendc(c[0],c[1],.2):css(ac);x.fill();if(done){x.strokeStyle=css(c[2]);x.lineWidth=3;x.stroke();x.beginPath();x.moveTo(-w/2+fs*.75,0);x.lineTo(-w/2+fs*1.05,fs*.3);x.lineTo(-w/2+fs*1.6,-fs*.34);x.lineWidth=fs*.18;x.stroke()}x.fillStyle=done?css(c[1]):css(onAcc(cfg.c)===cfg.c[0]?bg:ink);x.fillText(s,done?fs*.6:0,1);x.restore()}x.restore()}
/* where we are going */
function flyName(now){const J=jr,t=J.t,[bg,ink,ac]=col;x.lineJoin='round';
  {const a=bk(sgm(t,.35,.8)),z=sgm(t,J.len-.65,J.len-.3)**2;if(a>0&&z<1){const fs=Math.min(58,W*.115),Y=Math.max(70,H*.1);x.save();x.translate(W/2,Y-z*(Y+fs*2));x.scale(a,a);x.textAlign='center';x.textBaseline='middle';x.font=`700 ${fs}px Fredoka,Mitr,sans-serif`;const w=x.measureText(J.name).width,n=J.n?fs*1.15:0,X0=-(w+n)/2;x.fillStyle=css(ink);Txt(x,J.name,X0+n+w/2,0,1,12,cfg.c[0]);if(J.n){gonP(X0+fs*.4,-2,fs*.55,3+Math.min(6,lv%6),now*.6);x.fillStyle=css(ac);x.fill();x.strokeStyle=css(ac);x.lineWidth=8;x.stroke();x.fillStyle=css(onAcc(cfg.c)===cfg.c[0]?bg:ink);x.font=`700 ${fs*.6}px Fredoka,Mitr,sans-serif`;Txt(x,J.n,X0+fs*.4,0)}x.restore()}}
}
function flyStep(real){
  if(vx&&vx.fly&&vx.go>=.46){const f=vx.launch;f();return}
  if(!jr)return;jr.t+=real*(jr.fast?2.6:1);if(jr.t<jr.len)return;
  const J=jr;jr=null;const v=view();cam.x=cam.y=0;cam.s=v.s;scr.x=v.x;scr.y=v.y;J.land();wave(0,0,8,320);wave(0,0,6,190,1);burst(0,0,22,2,1.1);shake=.7;kick.vy+=170;ball.va=-9*FX.soft;ball.vb=0;if(AC)squish(900,26,0,1.1,{mat:'land'});
}
function flyScore(id){if(!AC||sv.set.mute||sv.set.vol<.01)return;const k=synth(AC,Music.sfx||AC.destination,AC.currentTime+.01,0),o=.46;k.M.gain.value=sv.set.vol*.9;k.slide(260,90,0,.3,.2);k.air(.16,.4,.3,300,6000,.3,.4,.8);k.slide(110,900,.3,.24,.2,'triangle');
  if(id!=='sky'){const e=o+Roads.len(id);k.thump(o,.6,190);k.pad([-24,-12,-5,2],o,1.4,.06,1200);Roads.score(id,k,o);k.thump(e,.9,170);k.pad([-24,-12,0,4,7],e,1.6,.12,1500);[12,16,19,24].forEach((n,i)=>k.bell(n,e+.03+i*.06,.045,(i%2?1:-1)*.5));return}
  k.thump(o,.8,190);k.pad([-24,-12,-5,2,7],o,2.1,.12,1700);k.bell(19,o+.02,.05,-.4);k.bell(26,o+.08,.04,.4);for(let i=0;i<14;i++)k.pluck([-5,0,2,7,9][i%5]+12*(i/5|0),o+.06+i*.085,.05+.004*i,.3,Math.sin(i*1.7)*.7,.6);
  [[HOP[1],7],[HOP[2],12]].forEach(([T,n],i)=>{k.pop(n,o+T,.4,i?.4:-.4);k.pluck(n,o+T,.22,.8,i?.4:-.4);k.pluck(n+7,o+T+.05,.13,.8,i?-.3:.3)});k.air(o+1.25,.98,.26,5200,420,.6,.5,.8);k.slide(1100,70,o+1.35,.9,.13,'triangle');k.thump(o+FLY,1,170);k.pad([-24,-12,0,4,7],o+FLY,1.7,.13,1500);[12,16,19,24].forEach((n,i)=>k.bell(n,o+FLY+.03+i*.06,.045,(i%2?1:-1)*.5))}
/* ---------- the hand: a shape rides along with the mouse, and marks where a finger went down ---------- */
const hand={x:0,y:0,vx:0,vy:0,tx:0,ty:0,on:false,a:0,d:0,n:3,z:0,pops:[]};
addEventListener('pointermove',e=>{if(e.pointerType==='touch'){hand.on=false;return}if(!hand.on){hand.x=e.clientX;hand.y=e.clientY;hand.vx=hand.vy=0}hand.on=e.target===cv;hand.tx=e.clientX;hand.ty=e.clientY},{passive:true});
cv.addEventListener('pointerdown',e=>{if(sv.set.hov&&(st==='play'||st==='ready')&&!paused)hand.pops.push({x:e.clientX,y:e.clientY,t:0})});document.documentElement.addEventListener('pointerleave',()=>hand.on=false);
function drawHand(real){
  const q=hand;if(!(st==='play'||st==='ready')||calm||paused||!sv.set.hov){q.pops.length=0;return}const[bg,ink,ac]=col,show=q.on&&!Cursor.on&&!paused&&$('set').hidden?1:0;q.z+=(show-q.z)*(1-Math.exp(-real*14));
  for(let k=real;k>0;k-=1/240){const s=Math.min(k,1/240);q.vx+=(620*(q.tx-q.x)-34*q.vx)*s;q.vy+=(620*(q.ty-q.y)-34*q.vy)*s;q.x+=q.vx*s;q.y+=q.vy*s}q.d+=((aim?1:0)-q.d)*(1-Math.exp(-real*18));q.n+=((aim?3+aim.f*6:6)-q.n)*(1-Math.exp(-real*12));const sp=Math.hypot(q.vx,q.vy);q.a+=real*(.8+sp*.004+(aim?aim.f*5:0));
  if(aim&&start0&&aim.X!==undefined){ // where the pull began: inside this ring letting go means brake
    const[X,Y]=start0;x.strokeStyle=css(ink,.5);x.lineWidth=2.5;x.setLineDash([5,6]);x.beginPath();x.arc(X,Y,BRAKE,0,TAU);x.stroke();x.setLineDash([]);if(aim.p){const a=Math.atan2(aim.Y-Y,aim.X-X),r=pullLen(),e=Math.min(r,Math.hypot(aim.X-X,aim.Y-Y));x.strokeStyle=css(ink,.22);x.lineWidth=2.5;x.beginPath();x.arc(X,Y,r,a-.42,a+.42);x.stroke();for(let i=1;i<=10;i++){const d=BRAKE+(r-BRAKE)*i/10;x.fillStyle=css(d<=e?ac:ink,d<=e?1:.35);x.beginPath();x.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d,d<=e?3.6:2.2,0,TAU);x.fill()}}}
  if(q.z>.02){const m=clamp(sp/2600,0,.4),a=Math.atan2(q.vy,q.vx);x.save();x.translate(q.x,q.y);x.rotate(a);x.scale(Math.exp(m),Math.exp(-m));x.rotate(-a);x.globalAlpha=q.z;softPoly(0,0,(17-6*q.d)*(1+beatOf()*.12),Math.max(3,q.n),q.a);x.strokeStyle=css(bg,.6);x.lineWidth=5.5;x.stroke();x.strokeStyle=css(ac);x.lineWidth=3;x.stroke();x.restore()}
  for(const p of q.pops){p.t+=real*2.6;const u=p.t;if(u>=1)continue;const k=1-(1-u)**3;for(let i=0;i<2;i++){softPoly(p.x,p.y,10+k*(30+i*18),3+u*5+i,u*2*(i?-1:1));x.strokeStyle=css(i?ink:ac,(1-u)*.8);x.lineWidth=4*(1-u)+.5;x.stroke()}}q.pops=q.pops.filter(p=>p.t<1);
}

/* ---------- pointer: hold to brake and aim, pull back, let go ---------- */
let pid=null,start0=null;
/* 0 at the edge of the brake zone, 1 at full stretch. The curve is flat at first, so a slow push is as easy to set as a hard one */
const BRAKE=14,pullLen=()=>Math.max(BRAKE+50,Math.min(165/sv.set.sens,Math.min(W,H)*.46));let notch=0;
const pull=e=>{const dx=start0[0]-e.clientX,dy=start0[1]-e.clientY,l=Math.hypot(dx,dy),f=clamp((l-BRAKE)/(pullLen()-BRAKE),0,1),p=l<=BRAKE?0:.07+.93*f;m=L.tw&&Grin.mask&&!sim?-1:1;aim=p?{dx:dx/l*p*m,dy:dy/l*p*m,p,f,v:60+1050*f**1.5,X:e.clientX,Y:e.clientY}:{dx:0,dy:0,p:0,f:0,X:e.clientX,Y:e.clientY};
  const n=p?1+Math.floor(f*10):0;if(n!==notch){notch=n;if(AC)play('tick',.13,.6+n*.07)}};
cv.addEventListener('pointerdown',e=>{wake();if(jr){jr.fast=1;return}if(EyE.skip())return;if(L&&L.pz&&(Riddle.busy||Riddle.arriving))return;if(Talk.on){Talk.tap();return}if(aim||wiping||st==='demo'||st==='win'||st==='lose'||paused||dead)return;pid=e.pointerId;try{cv.setPointerCapture(pid)}catch{}start0=[e.clientX,e.clientY];notch=0;aim={dx:0,dy:0,p:0,f:0,X:e.clientX,Y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(aim&&e.pointerId===pid)pull(e)});
const letGo=e=>{if(!aim||e.pointerId!==pid)return;if(e.type!=='pointercancel')pull(e);const a=aim;aim=null;if(window.CLIP)CLIP.letGo?.(e.type==='pointercancel'?null:a);if(e.type==='pointercancel'||dead)return;if(a.p>.06)shoot(a.dx,a.dy,a.v);else brake()};
cv.addEventListener('pointerup',letGo);cv.addEventListener('pointercancel',letGo);

/* ---------- transitions ----------
   The next level's colour spills out of the tapped spot as a triangle that keeps gaining sides until it fills
   the screen. Going back runs it in reverse: it starts round and lands as a triangle. */
const ov=$('ov'),o=ov.getContext('2d');let wiping=null;
function wipe(px,py,c,done,back){
  if(wiping)return;if(calm){done();return}
  const d=Math.min(View.dpr,1.5,Math.sqrt(1.6e6/(W*H)));ov.width=Math.ceil(W*d);ov.height=Math.ceil(H*d);ov.hidden=false;aim=null;
  wiping={x:px,y:py,c,done,back,d,t0:performance.now(),R:Math.max(...[[0,0],[W,0],[0,H],[W,H]].map(q=>Math.hypot(q[0]-px,q[1]-py))),dr:[...Array(4)].map((_,i)=>[i/4*TAU+rnd(.9),rnd(1.05,1.3),rnd(6,13)])};
  play('spring',.35,back?.7:.9);
}
/* m is a fractional side count: 4.3 means a square whose fifth corner is 30% open, so sides grow without a jump */
function blob(w,t,color,drops){
  if(t<=0)return;t=Math.min(1,t);const e=t<.3?t*.55:.165+.835*((t-.3)/.7)**2,m=w.back?12-9*t:3+9*t,spin=(w.back?-1:1)*(1-t)*1.9-Math.PI/2;
  const rr=w.R/Math.cos(Math.PI/(w.back?3:12))*1.06*e;o.fillStyle=o.strokeStyle=color;o.lineJoin='round';o.lineWidth=Math.min(26,rr*.3);o.beginPath();
  for(let i=0;i<m;i++){const a=i*TAU/m+spin;o.lineTo(w.x+Math.cos(a)*rr,w.y+Math.sin(a)*rr)}
  o.closePath();o.fill();o.stroke();
  if(drops)for(const [a,g,z] of w.dr){const q=rr*g+16,h=z*Math.sin(Math.min(1,t*1.5)*Math.PI);if(h>0){o.beginPath();o.arc(w.x+Math.cos(a+spin)*q,w.y+Math.sin(a+spin)*q,h,0,TAU);o.fill()}}
}
function drawWipe(now){
  const w=wiping;if(!w)return;
  if(w.end){ov.hidden=true;wiping=null;return}
  const t=(now-w.t0)/470;o.setTransform(w.d,0,0,w.d,0,0);o.clearRect(0,0,W,H);
  blob(w,t,w.c[2],true);blob(w,t-.13,w.c[0]);
  if(t>=1.13){w.end=1;w.done();cam.s*=.6;col=tgt.map(q=>[...q])}
}
/* the wet edge on top of the sheets (lip.js): it swells when the sheet comes up, when something on it is touched, and when the page is pulled past its end (stretch.js) */
for(const i of['list','res','set','shop'])Lip.add(i);const slosh=id=>Lip.open(id);
addEventListener('pointerdown',e=>{const q=e.target.closest?.('#list,#res,#set,#shop');if(!q||calm)return;const r=q.getBoundingClientRect(),d=Math.max(0,e.clientY-r.top);ptr.sx=(e.clientX-r.left)/r.width;Lip.hit(q.id,150*Math.exp(-d/190)+22,ptr.sx)},{passive:true});addEventListener('pointermove',e=>{if(ptr.down&&e.pointerType!=='mouse')ptr.sx=e.clientX/Math.max(1,innerWidth)},{passive:true});
/* pulled down it sags where the finger is, pushed up it bulges. A page that runs into its end hits it from below */
const wet=id=>{let was=0;return(x,v,side,blow)=>{if(calm)return;Lip.pull(id,x>0?Math.min(20,x*.2):Math.max(-22,x*.24),ptr.down?clamp(ptr.sx??.5,.1,.9):.5);if(blow)Lip.hit(id,clamp(blow*.34,-460,460),ptr.sx);else if(side&&was&&Math.sign(v)!==Math.sign(was)&&Math.abs(x)>9)Lip.hit(id,-Math.sign(x)*Math.min(130,Math.abs(x)*2.6));was=v}};
const seg3=window.Intl&&Intl.Segmenter?new Intl.Segmenter('th',{granularity:'grapheme'}):null;
function roll(id,t){const el=$(id);el.setAttribute('aria-label',t);if(calm){el.textContent=t;return}el.replaceChildren(...(seg3?[...seg3.segment(t)].map(q=>q.segment):[t]).map((c,i)=>{const e=document.createElement('span');e.className='ch';e.style.setProperty('--index',i);e.textContent=c;e.ariaHidden='true';return e}))}
function bye(id){const e=$(id);if(e.hidden)return;if(!calm){const c=e.cloneNode(true);c.classList.add('bye');c.removeAttribute('aria-live');c.removeAttribute('id');c.id=id+'x';c.setAttribute('aria-hidden','true');c.inert=true;if((id==='shop'||id==='set')&&W>=900)c.style.display='none';e.after(c);setTimeout(()=>c.remove(),260)}e.hidden=true}
const from=(e,b)=>{const q=(b||e.currentTarget||e.target).getBoundingClientRect();return e&&e.clientX?[e.clientX,e.clientY]:[q.x+q.width/2,q.y+q.height/2]};
const enter=id=>{const e=$(id);e.classList.remove('enter');void e.offsetWidth;e.classList.add('enter')};
/* the first level of a chapter opens with that chapter's film: always when arriving from the level before, otherwise only once */
const cineA={audio:()=>AC,out:()=>Music.sfx,vol:()=>sv.set.mute?0:sv.set.vol*1.05};
const CF=newFace();let cfT=0,cfM='curious',cfH=0;
const cineFace=(o,X,Y,r,trace,ea,eb,v)=>{const q=Skins.of(Skins.S,sv.skin);if(!q.face)return;const n=nowS(),dt=clamp(n-cfT,0,.05);cfT=n;cfH-=dt;
  /* a feeling lasts a moment, even if the ball has turned round meanwhile */const w=v.m||(v.fly>.55?'terror':v.fly>.2?'shock':v.up>.2?'joy':'curious');if(w!==cfM&&(cfH<=0||w==='terror')){cfM=w;cfH=.22}
  feel(CF,X,Y,r,dt,{vx:0,vy:0,awake:1,hit:v.hit>.12&&v.fly>.3?.8:0,mood:{...MOOD[cfM],x:v.lk?v.lk[0]:v.x,y:v.lk?v.lk[1]:v.y,rot:v.m?.07*Math.sin(n*2.1):v.x*.3,...(v.up>.2?{happy:0}:{})}});Skins.paint(o,sv.skin,X,Y,r,trace,ea,eb,{t:n%50,look:[CF.x,CF.y],aim:false,beat:0,spin:0,face:CF},'rgba(20,16,36,.9)')};cineA.face=cineFace;
const film=(ch,e,b,then)=>ch>9?toTown(7,e,b,()=>playLevel(PART4)):ch>7?toTown(0,e,b,()=>playLevel(PART3)):ch>5?toDoor(e,b):wipe(...from(e,b),Cine.colors(ch),()=>{sv.seen={...sv.seen,[ch]:1};save();Cine.start(ch,{W,H,...cineA,calm,F:sv.set,name:say(CH[ch]),next:say(LV[ch*6].name)},(px,py)=>then(px,py))});
const goLevel=(i,e,b)=>{bound=LV[i].ch>=10;const rl=REELS[i];if(rl!==undefined&&!(sv.reel||{})[rl])return toTown(rl,e,b,()=>playLevel(i));const ch=LV[i].ch,go=(px,py)=>wipe(px,py,LV[i].c,()=>{Cine.stop();playLevel(i)});if(i%6===0&&ch<7&&(lv===i-1&&lv>=0&&ch<6||!sv.seen?.[ch]))film(ch,e,b,go);else wipe(...from(e,b),LV[i].c,()=>playLevel(i))},goHome=()=>{const l=LV[at(sv.last)];bound=partOf(sv.ch)===3;wipe(scr.x,scr.y,l.c,home,true)};
/* every press throws a few shapes out of the spot that was touched */
const GON=n=>`polygon(${Array.from({length:n},(_,i)=>`${(50+50*Math.cos(i*TAU/n-1.57)).toFixed(1)}% ${(50+50*Math.sin(i*TAU/n-1.57)).toFixed(1)}%`).join()})`,GONS=[3,4,5,6].map(GON);
document.addEventListener('click',e=>{if(calm||!sv.set.hov||!e.detail||!e.target.closest?.('button'))return;for(let i=0;i<7;i++){const s=document.createElement('i'),a=i/7*TAU+rnd(.8),d=rnd(34,74),z=rnd(7,15);s.className='spk';s.style.cssText=`left:${e.clientX-z/2}px;top:${e.clientY-z/2}px;width:${z}px;height:${z}px;clip-path:${GONS[i%4]}`;document.body.append(s);const w=s.animate([{transform:'scale(1.2)'},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${rnd(90,300)}deg) scale(0)`}],{duration:rnd(380,620),easing:'cubic-bezier(.12,.8,.3,1)'});w.onfinish=()=>s.remove()}},{passive:true});
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('button');if(!b||calm||b.closest('.tile'))return;const q=b.getBoundingClientRect(),i=document.createElement('i');b.classList.add('rip');i.style.left=e.clientX-q.x+'px';i.style.top=e.clientY-q.y+'px';b.append(i);setTimeout(()=>i.remove(),560)});

/* ---------- screens ---------- */
const TICK='<svg class="tk" viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9"/></svg>';
function art(l){ // a small map of the way: start, bends and door
  const m=mazeOf(l),[x0,y0,x1,y1]=m.box,s=92/Math.max(x1-x0,y1-y0),ox=50-(x0+x1)/2*s,oy=50-(y0+y1)/2*s,f=v=>v.toFixed(1),[,k,a]=l.c,X=v=>f(ox+v*s),Y=v=>f(oy+v*s);
  const d=m.loops.map(c=>'M'+c.map(p=>X(p[0])+' '+Y(p[1])).join('L')+'Z').join('');
  return `<svg class="art" viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="${d}" fill="${k}" fill-opacity=".9" fill-rule="evenodd"/><g class="bl"><circle cx="${X(0)}" cy="${Y(0)}" r="5" fill="${a}" stroke="${l.c[0]}" stroke-width="1.5"/></g><circle cx="${X(m.exit.x)}" cy="${Y(m.exit.y)}" r="5.5" fill="${l.c[0]}" stroke="${a}" stroke-width="3.5"/></svg>`;
}
const vars=c=>`--b:${c[0]};--i:${c[1]};--a:${c[2]};--o:${onAcc(c)}`;
const ICO3='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="currentColor"/><g fill="var(--k)"><ellipse cx="14.500" cy="15.500" rx="2.300" ry="3.800"/><ellipse cx="25.500" cy="15.500" rx="2.300" ry="3.800"/></g><path d="M3.500 17.500C8 31 32 31 36.500 17.500" fill="none" stroke="var(--k)" stroke-width="3"/></svg>',ICO4='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2a5 5 0 0 1 5 5v1.500l7 6.500v2H8v-2l7-6.500V7a5 5 0 0 1 5-5zm0 3a2 2 0 0 0-2 2v1h4V7a2 2 0 0 0-2-2zM8 33h24v2l-4 3H12l-4-3z" fill="currentColor"/><path d="M10 18.500h3v13h-3zM27 18.500h3v13h-3z" fill="currentColor"/><path d="M20 18.500c4 4.500 5 6.500 5 8.500a5 5 0 0 1-10 0c0-2 1-4 5-8.500z" fill="currentColor"/></svg>',ICO=['<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l12 5 5 12-5 12-12 5-12-5L3 20 8 8z" fill="currentColor"/><path d="M8.500 20C13 13.500 27 13.500 31.500 20C27 26.500 13 26.500 8.500 20z" fill="var(--k)"/><circle cx="20" cy="20" r="4" fill="currentColor"/></svg>','<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M20 2l9.500 6.900-3.600 11.200H23V24h6v5h-6v3h4v5H17V20.100h-2.900L10.500 8.900zM20 8.300l-4 2.900 1.500 4.700h5l1.500-4.700z"/></svg>'];
const chDone=c=>LV.filter(l=>l.ch===c&&sv.done[l.id]).length;
function grid(){
  /* on top the two chapters; under them only the zones of the one you are in, each in its own colours, with the levels it holds */
  const pt=partOf(sv.ch),P=PARTS[pt],nth=n=>LANG==='en'?`Levels ${n*6+1}-${n*6+6}`:`ด่าน ${n*6+1}-${n*6+6}`,box=$('parts');
  if(box.dataset.l!==LANG){box.dataset.l=LANG;box.className='p4';box.innerHTML='<i class="pill"></i>'+PARTS.map((q,i)=>`<button data-p="${i}">${ICO[i]||(i===2?ICO3:ICO4)}<span><b>${say('บทที่ '+(i+1))}</b><em>${say(q.name)}</em><small><u><i></i></u><s></s></small></span></button>`).join('')}
  if(box.dataset.p!==''+pt){box.classList.remove('mv');void box.offsetWidth;if(box.dataset.p)box.classList.add('mv');box.dataset.p=pt;box.style.setProperty('--p',pt);enter('chs')}
  box.querySelectorAll('button').forEach((b,i)=>{const q=PARTS[i],all=(q.to-q.from)*6;let n=0;for(let c=q.from;c<q.to;c++)n+=chDone(c);b.setAttribute('aria-pressed',i===pt);b.querySelector('s').textContent=`${n}/${all}`;b.querySelector('u i').style.transform=`scaleX(${n/all})`});
  $('chs').className=($('chs').className.includes('enter')?'enter ':'')+'n'+(P.to-P.from);$('chs').innerHTML=CH.slice(P.from,P.to).map((t,k)=>{const i=P.from+k,c=PALS[i][0],n=chDone(i);return`<button data-c="${i}" style="${vars(c)};--index:${k}" aria-pressed="${i===sv.ch}"><b>${say(t)}</b><small>${nth(i)}</small><span class="dt" aria-label="${n}/6">${LV.slice(i*6,i*6+6).map(l=>`<i${sv.done[l.id]?' class="on"':''}></i>`).join('')}</span></button>`}).join('');
  $('grid').innerHTML=LV.map((l,i)=>l.ch===sv.ch?`<button class="tile" data-i="${i}" style="${vars(l.c)};--index:${i%6}" aria-label="${LANG==='en'?'Level':'ด่าน'} ${i+1} ${say(l.name)}${sv.done[l.id]?(LANG==='en'?', cleared':', ผ่านแล้ว'):''}"><i class="no">${i+1}</i>${art(l)}<b>${say(l.name)}</b>${sv.done[l.id]?TICK:''}</button>`:'').join('');
  /* the films of this chapter; an ending once it has been seen, or on the zone it comes after */$('movie').lastChild.data=say(['ฉากเปิดโซน','ฉากเปิดบทที่ 2','ฉากเปิดบทที่ 3','ฉากเปิดบทที่ 4'][pt]);$('movie2').lastChild.data=say('ฉากจบบทที่ '+(pt+1));$('movie2').hidden=!sv[['tale','tale2','tale3','tale4'][pt]]&&(pt>1||sv.ch!==P.to-1);
  for(const e of $('films').querySelectorAll('[data-reel]'))e.remove();if(pt===2)['','รูปหมู่','ข้างหลังของมัน','เปลี่ยนหน้า','หลังซี่ฟัน','ที่เก็บสีหน้า'].forEach((t,i)=>{if(!i||!(sv.reel||{})[i])return;const b=document.createElement('button');b.dataset.reel=i;b.innerHTML=$('movie').firstElementChild.outerHTML;b.append(say(t));$('movie2').before(b)});enter('grid');
}
function homeText(){
  const en=LANG==='en',l=LV[at(sv.last)];
  $('go').textContent=(Object.keys(sv.done).length?(en?'Next: ':'เล่นต่อ: '):en?'Play: ':'เริ่มเล่น: ')+say(l.name);
  $('total').innerHTML=COIN+brief(sv.coins||0)+`<span>${say('ร้านค้า')}</span>`;
}
const tipOf=l=>say(l.how);
/* a level with a long name gets smaller letters, so that the whole name is there. Measured again whenever its room changes, as when the coins need another digit */
const fitName=()=>{const e=$('ln');if(!e.clientWidth)return;e.style.fontSize='';const k=e.clientWidth/e.scrollWidth;if(k<1)e.style.fontSize=Math.max(12,Math.floor(17*k*10)/10-.2)+'px'};
if(window.ResizeObserver)new ResizeObserver(()=>fitName()).observe($('ln'));new MutationObserver(()=>fitName()).observe($('ln'),{childList:true,characterData:true,subtree:true});
function hudText(){
  if(deep){roll('ln',deepName(deep.n,cfg));$('lg').textContent=(LANG==='en'?'Deepest so far: ':'ลึกสุดที่เคยไป: ')+(sv.deep||0)}else{roll('ln',`${lv+1}. ${say(cfg.name)}`);$('lg').textContent=`${lv+1}. ${say(cfg.name)}`}
  if(deep&&L&&L.odd){const q=Odd.KINDS[L.odd],e=LANG==='en'?1:0;Hint.set(`${q.t[e]}<small>${q.s[e]}</small>`);return}
  Hint.set(`${deep?$('lg').textContent:tipOf(cfg)}<small>${say('กดค้างเพื่อเล็ง ดึงถอยหลัง แล้วปล่อย')}</small><small>${say('ดึงสั้นไปช้า ดึงยาวไปแรง แตะเฉย ๆ คือเบรก')}</small>`);
}
function setLang(v){
  SS.lang=LANG=v;save();document.documentElement.lang=v;walk(document.body);homeText();if(!$('home').hidden)grid();if(!$('shop').hidden)shopGrid();if(!$('hud').hidden)hudText();
}
function home(){
  paused=false;$('res').hidden=$('set').hidden=$('shop').hidden=$('hud').hidden=$('pau').hidden=true;$('home').hidden=false;aim=null;peeking=false;clearTimeout(peekT);$('hero').style.cssText='';
  for(const k in fate)delete fate[k];const l=LV[at(sv.last)];theme(l.c);lv=-1;deep=null;begin(l,'demo');
  if(!calm)Pix.set(1);homeText();
  $('home').scrollTop=0;grid();slosh('list');
}
function hud(){
  paused=false;bye('res');bye('set');bye('shop');$('home').hidden=true;$('hud').hidden=false;$('pau').hidden=true;hudL=null;enter('hud');
}
/* EyE owns the last level of every chapter, and now and then turns up in another one. What a level will be is settled once, and kept until it is beaten or left */
const fate={};let calmRuns=2;
const eyeBox={audio:()=>AC,out:()=>Music.sfx,vol:()=>sv.set.mute?0:sv.set.vol,tear:()=>sv.set.tear,clear:(a,b,c,d)=>clearLine(a,b,c,d),paint(){theme(cfg.dark);col=tgt.map(c=>[...c])},again(){playLevel(lv);Rot.born(2.2)}};Glitch.env=eyeBox;
Rot.setup({ball:()=>[W/2,H*.33],tear:()=>sv.set.tear,cv:()=>[x,cv],col:()=>col,stats:()=>({coins:sv.coins||0,done:Object.keys(sv.done).length,level:lv+1,eye:cfg.eye}),tick(){if(AC)play('tick',.22,1.6)},beep(n){if(AC)play('ping',.22,n<=4?.5:.8)},again(){fate[lv]=LV[lv];playLevel(lv);wave(ball.x,ball.y,6,160)}});
function fateOf(i){if(LV[i].rid!==undefined||LV[i].gid!==undefined||LV[i].nid!==undefined)return LV[i];if(fate[i])return fate[i];const boss=i%6===5;if(boss||i>1&&--calmRuns<0&&Math.random()<.16){calmRuns=4;try{return fate[i]=EyE.level(LV[i],i)}catch{}}return fate[i]=LV[i]}
/* has Blue ever talked to this player? Older saves only say so through what he gave them */
function knowsBlue(){return!!(sv.hi||sv.talk===2||sv.core)}
function greet(){if(L.nt&&L.nt<12){const l=cfg,q=Night.quip(L.nt-1);if(q)setTimeout(()=>{if(cfg===l&&!Talk.on&&st!=='win'&&!paused&&!Reel.on){Hint.hide();Talk.quick(q)}},3600)}if(L.tw&&L.tw<12){const l=cfg,q=Says.quip(L.tw-1);if(q)setTimeout(()=>{if(cfg===l&&!Talk.on&&st!=='win'&&!paused&&!Reel.on){Hint.hide();Talk.quick(q)}},5200)}if(!cfg.eye){Hint.show(1);return}$('hud').hidden=true;Hint.hide();const l=cfg;EyE.start(!!l.met,()=>{if(cfg!==l)return;const go=()=>{if(cfg!==l)return;l.met=1;l.name='EyE';hud();hudText();Hint.show(1)};if(!sv.pow||sv.talk!==2)Talk.start(ball,L,()=>{sv.duo=1;save();go()});else if(!sv.duo){Talk.start(ball,L,()=>{sv.duo=1;save();go()},Talk.NEWS)}else if(Kin.on&&!sv.kin){/* the first time the two of them meet */Talk.start(ball,L,()=>{sv.kin=1;save();go()},Kin.MEET())}else{go();if(Math.random()<.6)setTimeout(()=>{if(cfg===l&&st!=='win'&&!dead&&!EyE.busy){Hint.hide();Talk.quick(Kin.on&&Math.random()<.7?Kin.quick():undefined)}},2600)}})}
/* what the processes and the conversation may ask of the game */
const impBox={kin:()=>Kin.on,pow:()=>!!sv.pow,clear:(a,b,c,d)=>clearLine(a,b,c,d,4),time:()=>wt,burn(a,b,nx,ny){Scar.burn(a,b,nx,ny);const d=Math.hypot(a-ball.x,b-ball.y);if(d<700&&AC){const v=1-d/760;Glitch.play('blast',{d:.09,v:.3*v,r:rnd(1.7,2.5)});setTimeout(()=>Glitch.play('chop',{v:.16*v,r:2.3}),70);if(d<260&&!calm)shake=Math.max(shake,.18)}},shake(v){if(!calm)shake=Math.max(shake,v)},earn(n,X,Y){earn(n);pops.push({x:X,y:Y,t:1.2,s:'+'+n})},hit(n){if(L.eye)EyE.hurt(n)},wipe(){if(L.eye)EyE.hurt(4);wave(ball.x,ball.y,4,520);if(AC)play('win',.6,.8)},
  oom(X,Y){const d=Math.hypot(X-ball.x,Y-ball.y);if(d<520){Mosh.hold(.9,{force:1});if(!calm)shake=Math.max(shake,.3)}},
  god:()=>Star.god,broke:()=>Star.broke(ball),
  snd(k,n=1){if(!AC)return;if(k==='huh'){play('ping',.16,1.5);setTimeout(()=>play('ping',.14,2.1),90)}else if(k==='wake')Glitch.play('chop',{v:.2,r:1.9});else if(k==='dash'){play('dash',.3,.7);Glitch.play('blast',{d:.1,v:.16,r:1.5})}else if(k==='hop')Glitch.play('blast',{d:.05,v:.17,r:2.2});else if(k==='spit')play('splat',.3,1.9);else if(k==='leak'){play('tick',.32,.7+n*.13);Glitch.play('blast',{d:.03,v:.1,r:.8+n*.14})}else if(k==='oom'){Glitch.play('die',{v:.34,r:.75});play('bass',.35,.6)}else if(k==='lag'){for(let i=0;i<3;i++)setTimeout(()=>Glitch.play('chop',{d:.07,v:.2,r:1.1}),i*130)}else if(k==='timeout')Glitch.play('die',{v:.22,r:1.8,rev:1});else if(k==='pop')play('tick',.5,1.8);else if(k==='select'){play('tick',.7,1.5);play('ping',.5,.9+.25*Math.min(4,n));for(let i=0;i<5;i++)setTimeout(()=>play('tick',.28,1+i*.22),130+i*50)}else if(k==='gone'){Glitch.play('die',{v:.42,r:1.5+.15*n});play('splat',.55,.8);play('ping',.55,2**([0,4,7,12,16][Math.min(4,n-1)]/12))}else if(k==='all'){play('bass',.7,.8);for(let i=0;i<6;i++)setTimeout(()=>chime(i*2),i*60)}}};
/* what the immortal core may ask of the game */
const starBox={time:()=>wt,say:s=>say(s),ball:()=>[fpos.x,fpos.y],
  found(on){aim=null;wave(ball.x,ball.y,8,260);burst(ball.x,ball.y,26,2,1.2);shake=Math.max(shake,.5);if(AC){play('win',.6,1.3);chime(4);chime(7)}
    if(sv.core){on();return}Hint.hide();$('hud').hidden=true;const l=cfg;if(AC)play('bass',.4,1.4);Talk.start(ball,L,()=>{if(cfg!==l)return;sv.core=1;save();$('hud').hidden=false;enter('hud');on()},Talk.CORE(knowsBlue(),sv.talk===2))},
  start(){strain(ball,.5,1.57);wave(ball.x,ball.y,6,200);wave(ball.x,ball.y,5,320);if(AC){play('bass',.7,1.2);play('win',.55,1.5);for(let i=0;i<7;i++)setTimeout(()=>chime(i*2),i*45)}},
  hit(n,X,Y,k){earn(1);shake=Math.max(shake,calm?0:.55);wave(X,Y,{sp:3,saw:12,press:4,door:4,beam:20,aimer:20,mine:8,arc:6,glass:5}[k]||7,k==='hole'?60:120,k==='door'||k==='mimic'?2:k==='glass'?1:3);if(n>1)pops.push({x:X,y:Y-44,t:1.1,s:'x'+n});if(AC){play('splat',.16,1.1+Math.min(n,8)*.07);chime(Math.min(n,14))}},
  touch(b){const e=EyE.hit(b);if(!e||e.k!=='eye')return false;EyE.hurt(6);shake=calm?0:1;wave(b.x,b.y,7,300);if(AC){play('bass',.8,.8);Glitch.play('die',{v:.35,r:.8})}return true},
  end(){if(L.chase&&front>0)front=Math.min(front,(distAt(L,ball.x,ball.y)||0)-6);if(L.eye)EyE.back(ball)},
  crash(){shake=calm?0:1;strain(ball,.6,0);if(AC){Glitch.play('die',{v:.5,r:1.1});Glitch.play('blast',{d:.3,v:.35,r:.8});play('tick',.7,.5)}if(!calm&&sv.set.tear)setTimeout(()=>{if(!dead&&st==='play'&&!Crash.on)Crash.start(.42,.45,{text:'SHIELD.SYS HAS STOPPED'})},60)},
  snd(k){if(!AC)return;if(k==='low')play('ping',.4,1.8);else if(k==='end'){play('dash',.4,.7);play('ping',.35,.6)}else if(k==='card'){squish(300,30,0);play('dash',.3,1.3);[0,1,2].forEach(i=>setTimeout(()=>play('ping',.2,1+i*.25),220+i*110))}else if(k==='gulp'){play('dash',.35,1.6);setTimeout(()=>squish(520,26,0),380)}},
  pic(g,X,Y,r,q){const ea=q,m=Math.abs(q),tr=()=>{g.beginPath();g.ellipse(X,Y,r*Math.exp(q),r*Math.exp(-q),0,0,TAU)},t=performance.now()/1000;if(!Skins.paint(g,sv.skin,X,Y,r,tr,ea,0,{t,look:[.6,.1],aim:false,beat:0,spin:t*2,face:{...newFace(),...MOOD.joy,x:.5,y:0}},'#15152b')){tr();g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--acc');g.fill();g.strokeStyle='#15152b';g.lineWidth=3;g.stroke()}}};
Kin.setup({on:()=>sv.skin===Kin.ID&&!sim,tear:()=>sv.set.tear,play(k,o){Glitch.play(k,o)},zap(v){Foley.play('zap',{v,r:rnd(1.3,2.3)})},ready(){if(AC&&st==='play'){play('ping',.3,1.9);play('tick',.3,2.2)}}});
Mosh.setup({tear:()=>sv.set.tear,cv:()=>cv,size:()=>[W,H]});
/* what the traps of the endless mode, the odd floors and everything that breaks may ask of the game */
const far=(X,Y)=>{const d=Math.hypot(X-ball.x,Y-ball.y);return clamp(1.25-d/620,0,1)},IDX={bg:0,ink:1,ac:2,hz:3},tint=(k,a)=>css(col[IDX[k]],a);
/* the noises of the films, in the maze */const FO=(k,o)=>{Foley.init(AC,Music.sfx,()=>sv.set.mute?0:sv.set.vol);Foley.play(k,o)};
const FB={clear:(a,b,c,d)=>clearLine(a,b,c,d),reach:(X,Y,a,c,m=560)=>reach(L,X,Y,a,c,m),snd(k,e){if(!AC)return;const v=far(e.x,e.y);if(v<.05)return;if(k==='lock'){play('ping',.34*v,2.3);setTimeout(()=>play('ping',.34*v,2.3),110)}else if(k==='fire'){FO('laser',{v:.5*v,r:1.35,len:.4});shake=Math.max(shake,calm?0:.3*v)}else if(k==='echo')FO('whoosh',{v:.4*v,r:.6,rev:1});else if(k==='wake'){play('tick',.5*v,2.4);setTimeout(()=>play('tick',.5*v,1.9),90)}else if(k==='bite'){play('tick',.9*v,.6);FO('hit1',{v:.45*v,r:1.7,len:.14})}},puff(X,Y,e,end){dust.puffs(X,Y,4,0,Math.PI,30,120,3);wave(X,Y,20,end?60:84,3)}},FBq={clear:FB.clear,reach:FB.reach};
/* every kind of trap sounds like what it is made of */
const CRASH={sp:()=>{FO('hit1',{v:.5,r:rnd(1.7,2.2),len:.16});play('tick',.7,1.5);play('tick',.5,2.1)},saw:()=>{FO('parry',{v:.55,r:.9});play('ping',.3,.62)},press:()=>{FO('hit2',{v:.6,r:.8});play('tick',.8,.5)},beam:()=>{FO('zap',{v:.6,r:1.5,to:.4});FO('laser',{v:.35,r:1.5,to:.3,len:.5})},spin:()=>{FO('zap',{v:.5,r:1.1,to:.5});FO('swing',{v:.6,r:.8})},mine:()=>{play('tick',.9,2.6)},hole:()=>{FO('whoosh',{v:.9,r:.55,rev:1});FO('riser',{v:.3,r:2.4,len:.42})},door:()=>{FO('hit2',{v:.8,r:.95});FO('crash',{v:.3,r:2,len:.5})},pend:()=>{FO('parry',{v:.35,r:1.4});play('tick',.8,.9)},aimer:()=>{FO('glass',{v:.5,r:1.4,len:.4});FO('zap',{v:.4,r:.9})},arc:()=>{FO('zap',{v:.6,r:.8})},echo:()=>{FO('whoosh',{v:.6,r:.9});play('ping',.25,.5)},glass:()=>{FO('glass',{v:.75,r:rnd(.95,1.25)})},mimic:()=>{play('tick',.8,1.1);chime(3);chime(5)},
  clang:(v,r)=>{FO('parry',{v:.4*v,r:1.1*r,len:.3});play('ping',.16*v,.55*r)},snap:(v,r)=>FO('hit1',{v:.6*v,r:1.3*r,len:.15}),rubble:v=>{FO('slam',{v:.7*v,r:1});FO('crash',{v:.4*v,r:1.7,len:.7})},blast:(v,r)=>FO('blast',{v:.7*v,r,len:.8}),boom:v=>{FO('boom',{v,r:1});FO('burst',{v:.5*v,r:1.1})},plank:(v,r)=>FO('hit2',{v:.55*v,r:1.5*r,len:.16}),thud:(v,r)=>FO('land',{v:.8*v,r:.9*r}),zap:(v,r)=>FO('zap',{v:.6*v,r}),stick:v=>play('tick',.35*v,rnd(1.3,1.9))},heardAt={};
Break.setup({dust,css:tint,c:{},snd(k,v=1,r=1){if(!AC||sv.set.mute||!CRASH[k])return;const n=performance.now();if(n-(heardAt[k]||0)<(k==='stick'||k==='plank'?45:70))return;heardAt[k]=n;try{CRASH[k](v,r)}catch{}},shake(v){if(!calm)shake=Math.max(shake,v)},pop:e=>popOut(e,wt),press:e=>pressOut(e,wt),mine:e=>mineAt(e,wt),pend:(e,t)=>Fresh.bob(e,t),near:Fresh.near,chain:e=>Star.fell(e),pay(n,X,Y){earn(n);pops.push({x:X,y:Y-50,t:1.1,s:'+'+n})}});
Fresh.setup({css:tint,ball:()=>ball,far:(X,Y,a,c,m=400)=>reach(L,X,Y,a,c,m)});
const OB={aim:()=>aim&&!dead?aim:null,moved:()=>!!moved,god:()=>Star.god,warp(){},lean(X,Y){const a=Math.atan2(Y-ball.y,X-ball.x);if(!aim&&!calm)strain(ball,.24,a)},draw(d,dt){/* the air is drawn towards it */if(!calm&&Math.random()<dt*16){const X=d.x+d.nx*20,Y=d.y+d.ny*20,l=Math.hypot(X-ball.x,Y-ball.y)||1;dust.add('mote',ball.x+rnd(-12,12),ball.y+rnd(-12,12),(X-ball.x)/l*130,(Y-ball.y)/l*130,rnd(.5,.9),rnd(1.8,3.2),2,{d:.3,al:.8})}},
  arrived(R,ok){theme(R.c);col=tgt.map(c=>[...c]);cam.x=R.at.x;cam.y=R.at.y;L.O.cut=.12;look.x=look.y=0;kick.x=kick.y=0;ball.dr=1;cp={x:R.at.x,y:R.at.y,d:0,n:3,leg:pilot.leg};if(window.EB?.robot){if(ok)cp.leg=++pilot.leg;pilot.path=pilot.go=null}wave(R.at.x,R.at.y,6,130);if(!ok)pops.push({x:R.at.x,y:R.at.y-58,t:1.25,s:say(R.w==='loop'&&R.once&&!R.wrong?'ห้องเดิม?':'ห้องเดิม…')});if(AC){play('dash',.35,ok?1.3:.75)}},
  pass(ok,first,R,d){aim=null;shake=Math.max(shake,calm?0:.3);strain(ball,.5,Math.atan2(d.ny,d.nx));wave(d.x+d.nx*26,d.y+d.ny*26,8,120);if(AC){FO('whoosh',{v:.5,r:ok?1.25:.7});if(ok){play('win',.4,1.35);chime(4);chime(6)}else play('bass',.35,first?1:.7)}if(ok&&!R.wrong&&R.w!=='out'){earn(5);pops.push({x:d.x+d.nx*70,y:d.y+d.ny*70,t:1.1,s:'+5'})}},
  snd(k,d){if(!AC)return;if(k==='pop')play('tick',.6,1.3);else if(k==='flee'){play('dash',.28,1.8);play('ping',.2,2.4)}else if(k==='swap')FO('swing',{v:.4,r:rnd(1.1,1.5)});else if(k==='open'){play('tick',.7,.8);chime(2)}else if(k==='tick')play('ping',.4,1.8);else if(k==='wave'){play('bass',.45,1);play('tick',.6,.8);shake=Math.max(shake,calm?0:.3)}},
  smash(e){const at=e.k==='saw'?sawAt(e,wt):e.k==='mine'?mineAt(e,wt):e.k==='pend'?Fresh.bob(e,wt):[e.x,e.y],a=Math.atan2(at[1]-ball.y,at[0]-ball.x);Break.go(e,at[0],at[1],{vx:Math.cos(a)*420,vy:Math.sin(a)*420},wt)},
  open(n,all){earn(n);pops.push({x:L.exit.x,y:L.exit.y-130,t:1.6,s:all?say('พังครบ!')+' +'+n:'+'+n});wave(L.exit.x,L.exit.y,8,420);wave(L.exit.x,L.exit.y,8,260);if(L.chase)front=0;if(AC){play('win',.7,1.1);play('bass',.6,1);for(let i=0;i<7;i++)setTimeout(()=>chime(i*2),i*55)}}},
  OBq={aim:()=>null,moved:()=>true,god:()=>false,warp(){warped=1},lean(){},draw(){},arrived(R){cp={x:R.at.x,y:R.at.y,d:0,n:3,leg:pilot.leg}},pass(){},snd(){},smash(){},open(){}};
Odd.setup({css:tint});
/* what a door of the second part may ask of the game */
const RB={see:()=>true,seen:(a,b,m=260)=>RB.see(a,b,m-60),quiet:()=>sim||st==='demo'||paused,play,burst,wave,rock:()=>css(col[0]),wall:()=>blendc(col[0],col[1],.55),ink:()=>css(col[1],.95),shake(v){if(!calm)shake=Math.max(shake,v)},say(n,X,Y){pops.push({x:X,y:Y,t:1,s:n})},hold(b){aim=null;b.vx=b.vy=0;b.still=1},free(){ball.still=0},score(fn){const v=AC&&!sv.set.mute?sv.set.vol:0;if(v<.01)return;const k=synth(AC,Music.sfx||AC.destination,AC.currentTime+.01,0);k.M.gain.value=v*1.1;fn(k)}};Riddle.setup(RB);
/* the ball with a feeling, anywhere, on any canvas: for films, photographs and looking glasses. Every place has a face of its own, so that they do not disturb each other */
const FACES_=new Map();function actor(g,X,Y,r,mood,o={}){const id=o.id||'x';let q=FACES_.get(id);if(!q)FACES_.set(id,q={f:newFace(),t:0,x:0,y:0});const t=nowS(),dt=clamp(t-q.t,0,.05);q.t=t;const w=typeof mood==='string'?MOOD[mood]||{}:mood,F=q.f;if(o.paper){Object.assign(F,newFace(),w);F.tt=t*.8%100;F.bk=0}else feel(F,X,Y,r,dt,{vx:0,vy:0,awake:1,hit:o.hit||0,mood:{x:0,y:0,...w}});const ea=o.ea||0,eb=o.eb||0,m=Math.hypot(ea,eb),tr=o.trace||(()=>{g.beginPath();g.ellipse(X,Y,r*Math.exp(m),r*Math.exp(-m),Math.atan2(eb,ea)/2,0,TAU)});
  if(!Skins.paint(g,o.skin||sv.skin,X,Y,r,tr,ea,eb,{t:t%50,look:[F.x,F.y],aim:false,beat:0,spin:o.spin||0,turn:o.turn||0,face:F,mien:o.mien===undefined?1:o.mien,base:o.base||(L&&L.tw?css(col[2]):cfg?cfg.c[2]:'#ffd23f')},o.rim||'#2b1d00',true)){g.fillStyle=o.base||'#1f5fff';tr();g.fill();g.strokeStyle='#2b1d00';g.lineWidth=r*.13;g.stroke()}return F}
let hudB=0,hudT_=0;const hudH=()=>{const t=nowS();if(t-hudT_>1){hudT_=t;const q=$('info').getBoundingClientRect();hudB=q.bottom||70}return hudB};
/* what the town may ask of the game */
const GB={clock:()=>sim?wt:nowS(),seen:(a,b,m=200)=>Sight.hit(a,b,m),time:()=>wt,wt:()=>wt,cfg:()=>cfg,quiet:()=>sim||paused,sim:()=>sim,play,burst,wave,audio:()=>AC,out:()=>Music.sfx,vol:()=>sv.set.mute?0:sv.set.vol,ball:()=>ball,moved:()=>moved&&(sim||st!=='demo'||wt>2.5),dash:()=>dash,aiming:()=>!!aim&&!dead,dots:()=>aim&&!dead?aimDots:null,pal:()=>tgt,way:m=>wallPath(Sight.loops(m)),slabs:m=>slabPath(Sight.loops(m)),zoom:()=>cam.s*D,busy:()=>Talk.on||Reel.on||!!dead||EyE.busy,god:()=>Star.god&&!sim,dead:()=>!!dead||st==='win',home:()=>st==='demo',beat:()=>Music.env*sv.set.punch,look:()=>[ball.lx,ball.ly],hover:()=>{const b=ball,n=nowS();return b.sit?0:Math.hypot(b.vx,b.vy)<60&&b.ct<=0?Math.sin(n*2.7)*2.1+Math.sin(n*1.13+1)*.9:0},
  clear:(a,b,c,d)=>clearLine(a,b,c,d),shake(v){if(!sim)shake=Math.max(shake,calm?0:v)},earn(n,X,Y){earn(n);if(!sim)pops.push({x:X,y:Y,t:1.2,s:'+'+n})},say(n,X,Y){if(!sim)pops.push({x:X,y:Y,t:1.1,s:n})},theme(c,hard){theme(c);if(hard)col=tgt.map(q=>[...q])},open:d=>openDoor(d),shut(d){d.want=0;d.shake=1;if(!sim)play('bass',.6,1.1)},strain(v){strain(ball,v,0)},light(X,Y){cp={x:X,y:Y,d:distAt(L,X,Y)||0,n:3,leg:pilot.leg}},quietly(){},
  moon(){const m=GrinView.moon(),S=cam.s;return[(m[0]-W/2)/S,(H/2-m[1])/S]},quick(l){if(st!=='demo'){Hint.hide();Talk.quick(l)}},
  bossTalk(cb){aim=null;const b=ball;b.vx=b.vy=0;b.still=1;Hint.hide();const c=cfg,go=()=>{if(cfg!==c)return;b.still=0;cb()};const B=Grin.B;if(sv.boss3){go();Talk.quick(Says.boss2());return}$('hud').hidden=true;Talk.start(b,L,()=>{sv.boss3=1;save();if(cfg===c){$('hud').hidden=false;enter('hud')}go()},Says.boss(),{at:()=>Talk.line&&Talk.line.w==='smiley'?[B.x,B.y+B.R*.6]:[b.x,b.y]})}};
GB.face=(g,X,Y,r,m,o)=>actor(g,X,Y,r,m,{id:o&&o.mirror?'mirror':'card',...o});GB.paper=(g,X,Y,r,m,c)=>actor(g,X,Y,r,m,{id:'paper',paper:1,skin:'smile',...(Skins.tint?{}:{}),base:c,rim:'#2b1d00'});Grin.setup(GB);GrinView.setup(GB);
/* what the dark may ask of the game */
Dark.quality=sv.set.lq;Night.setup({clear:(a,b,c,d)=>clearLine(a,b,c,d),time:()=>wt,ball:()=>ball,aim:()=>aim&&!dead?aim:null,dead:()=>!!dead||st==='win',busy:()=>Talk.on||Reel.on||!!dead,quiet:()=>sim||paused||st==='demo',moved:()=>!!moved,audio:()=>AC,out:()=>Music.sfx,vol:()=>sv.set.mute?0:sv.set.vol,play,wave,burst,shake(v){if(!sim)shake=Math.max(shake,calm?0:v)},kill:e=>kill(e),god:()=>false,open:d=>openDoor(d),shut(d){d.want=0;d.shake=1;if(!sim)play('bass',.6,.8)},light(X,Y){cp={x:X,y:Y,d:distAt(L,X,Y)||0,n:3,leg:pilot.leg}},say(n,X,Y){if(!sim)pops.push({x:X,y:Y,t:1.2,s:say(n)})},quick(l){if(st!=='demo'){Hint.hide();Talk.quick(l)}},
  beat:()=>Math.min(1,Music.env)*Math.min(1,sv.set.punch),kin:()=>Kin.on,lite:()=>lite,level:()=>.972-.34*(sv.set.dim||0),seen:(a,b,m=0)=>Sight.hit(a,b,m),box:(a,b,c,d)=>Sight.box(a,b,c,d),
  nobodyTalk(cb){aim=null;const b=ball;b.vx=b.vy=0;b.still=1;Hint.hide();const c=cfg,go=()=>{if(cfg!==c)return;b.still=0;cb()},B=Night.B;if(sv.boss4){go();return}$('hud').hidden=true;Talk.start(b,L,()=>{sv.boss4=1;save();if(cfg===c){$('hud').hidden=false;enter('hud')}go()},Says.nobody(),{at:()=>Talk.line&&Talk.line.w==='nobody'?[B.x,B.y-26]:[b.x,b.y]})}});
Cursor.setup({set:sv.set,calm:()=>calm,hide:()=>Intro.on&&Intro.film||!!document.getElementById('boot')&&!$('boot').hidden,grain:()=>Desk.grain,power:()=>aim?aim.f:Desk.on?Desk.aim:0,desk:(a,b)=>Desk.at(a,b),busy:()=>!!wiping||Music.loading,stage:()=>jr||vx||Talk.on?'hover':(st==='play'||st==='ready')&&!paused&&!dead?'grab':'idle'});Care.setup({ac:()=>AC,wake,revive,set:sv.set,std:SET0,lang:()=>LANG,chime:n=>chime2(n),saved(){save();SK.forEach(k=>k.sync())}});Hole.setup({audio:()=>AC,out:()=>Music.sfx,vol:()=>sv.set.mute?0:sv.set.vol,clear:(a,b,c,d)=>clearLine(a,b,c,d)});
Talk.setup({known:knowsBlue,met(){if(!sv.hi){sv.hi=1;save()}},card:f=>Star.open(f),me(c){if(!c.clientWidth)return;const g=c.getContext('2d'),t=performance.now()/1000,w=.05*Math.sin(t*4);g.clearRect(0,0,176,176);const tr=()=>{g.beginPath();g.ellipse(88,96,58*Math.exp(w),58*Math.exp(-w),0,0,TAU)};if(!Skins.paint(g,sv.skin,88,96,58,tr,w,0,{t,look:[FC.x,FC.y],aim:false,beat:0,spin:t*.6,face:FC,...(Reel.on||L&&L.tw?{mien:Reel.on&&Reel.dbg.n===0?Reel.dbg.G.face:1,base:Reel.on?'#1f5fff':css(col[2])}:{})},'#15152b')){tr();g.fillStyle=Reel.on?'#1f5fff':Skins.tint||css(col[2]);g.fill();g.strokeStyle='#15152b';g.lineWidth=8;g.stroke()}},say:s=>say(s),slurp(){if(AC){squish(260,22,0);play('dash',.22,1.5)}},drip(){if(AC)for(let i=0;i<2;i++)setTimeout(()=>play('ping',.25,1.1+i*.35),150+i*90)},land(){strain(ball,.45,1.57);wave(ball.x,ball.y,20,120);if(AC)squish(420,24,0)},hush:v=>EyE.hush(v),roar(){EyE.roar();shake=calm?0:1},gain(){sv.pow=1;sv.talk=2;save()},power(){sv.pow=1;save();shake=calm?0:.8;wave(ball.x,ball.y,8,260);wave(ball.x,ball.y,6,150);strain(ball,.5,1.57);if(AC){play('win',.7,1.15);play('bass',.6,1)}},snd(){if(AC)for(let i=0;i<3;i++)setTimeout(()=>{play('tick',.5,.7+i*.2);Glitch.play('blast',{d:.07,v:.2,r:1.2+i*.3})},i*240)},blip(bad){if(!AC)return;if(bad)Glitch.play('hum',{d:.06,v:.3,r:.6+Math.random()*.4});else play('ping',.13,1.7+Math.random()*.5)}});
function arriveAt(){hud();hudText();greet()}
function playLevel(i){
  lv=i;deep=null;const l=fateOf(i);theme(l.c);hud();begin(l,'ready');hudText();greet();
}
/* endless: every floor is new, and the pilot has to finish it before you get it.
   The next one is made while you play this one, a few thousandths of a second in every picture, so nothing stops when a floor begins.
   The workshop has a game of its own: everything the pilot changes is put aside and brought back, and what you see is never touched */
const Forge=(()=>{
let job=null,mine=null,maxMs=0;const last=[];
const PF=['path','leg','wait','go','stuck','fail','lost','stale'];
const take=()=>({L,cfg,st,ball,wt,time,gemsGot,deaths,front,dead,cp,dash,bits,pops,waves,shake,why,sim,lastHit,moved,vx,runCoins,combo,comboT,aim,bugged,impHit,warped,FX,k:{...kick},p:PF.map(f=>pilot[f])});
const give=s=>{({L,cfg,st,ball,wt,time,gemsGot,deaths,front,dead,cp,dash,bits,pops,waves,shake,why,sim,lastHit,moved,vx,runCoins,combo,comboT,aim,bugged,impHit,warped,FX}=s);Object.assign(kick,s.k);PF.forEach((f,i)=>pilot[f]=s.p[i])};
function*make(n,q){for(let k=0;k<60;k++){
    const seed=Math.floor(Math.random()*1e6),spec=deepSpec(n+1,seed,last.slice(-Math.min(4,1+n))),t=spec.odd?spec:DEEP.find(a=>a.id===spec.theme),l={id:'deep',name:'',how:'',ch:t.ch,c:spec.odd?spec.c:PALS[t.ch][seed%3],spec};let m=null;
    for(let i=0;i<40&&!m;i++){m=spec.odd&&spec.odd!=='fork'?Odd.grow(spec,seed*7919+i*104729):tryGrow(spec,seed*7919+i*104729);yield}if(!m)continue;const g=spec.odd?9:gradeFloor(m);if(g<0)continue;l.maze=m;
    let ok=true;/* where there are two roads, both have to be passable */for(const way of m.roads||[m.route]){if(!ok)break;m.route=way;ok=false;try{begin(l,'play');pilot.stuck=pilot.fail=0;pilot.go=null;for(let f=0;f<3600&&st==='play'&&deaths<2&&!pilot.stuck;f++){tick(1/60,1/60);pilot.think();if(f%6===5)yield}ok=st==='win'}catch(e){if(window.EB&&EB.loud)console.log(e.stack)}}if(m.roads)m.route=m.roads[0];
    if(ok){const v=g-deaths*3;if(!q.best||v>q.v){q.best=l;q.v=v}if(++q.ok>=3||spec.odd)return}yield}}
/* ms: for how long. Without it: until there is one */
function work(ms){if(!job||job.done)return;const t0=performance.now(),mineS=take();if(job.s)give(job.s);sim=true;aim=null;vx=null;FX=SD;
  try{for(let c=0;c<1e6;c++){if(job.it.next().done){job.done=true;break}if(ms?performance.now()-t0>ms:job.best)break}}finally{job.s=take();give(mineS)}
  const d=performance.now()-t0;if(ms&&d>maxMs)maxMs=d}
const want=n=>{if(!job||job.n!==n){job={n,best:null,v:0,ok:0,done:false,s:null};job.it=make(n,job)}};
function get(n){want(n);if(!job.best)work(0);const l=job.best||LV[Math.min(35,n)];job=null;if(l.spec.theme)last.push(l.spec.theme);if(last.length>6)last.shift();return l}
return{want,work,get,get dbg(){return{maxMs,ok:job&&job.ok,done:job&&job.done,last}}}})();
const deepName=(n,l)=>{const t=deepTheme(l),a=(LANG==='en'?'Depth ':'ชั้นที่ ')+(n+1);return t?a+' · '+(LANG==='en'?t.e:t.n):a};
function playDeep(keepRun){lv=-1;if(!keepRun||!deep)deep={n:0,lives:3};const l=deep.next||Forge.get(deep.n);deep.next=null;theme(l.c);hud();begin(l,'ready');hudText();Hint.show(1)}
function showRes(){
  const en=LANG==='en';if(deep){$('rh').textContent=say('จบการดำดิ่ง');$('rp').textContent=en?`You reached depth ${deep.n+1}. Deepest: ${Math.max(sv.deep||0,deep.n)} cleared`:`ไปถึงชั้นที่ ${deep.n+1} ผ่านมากสุด ${Math.max(sv.deep||0,deep.n)} ชั้น`;$('rn').textContent=say('ดำใหม่')}
  else{$('rh').textContent=say(cfg.eye?'หนี EyE พ้นแล้ว!':'ผ่านแล้ว!');$('rp').textContent=en?`${why.first?'First clear':'Clear'} bonus ${why.bonus}, balance ${sv.coins}`:`โบนัส${why.first?'ผ่านครั้งแรก':'ผ่านด่าน'} ${why.bonus} เหรียญ ยอดรวม ${sv.coins}`;$('rn').textContent=say(lv<LV.length-1&&lv!==PART3-1&&lv!==PART4-1||lv===PART3-1&&(sv.reel||{})[0]||lv===PART4-1&&(sv.reel||{})[7]?'ด่านต่อไป':lv===PART3-1?'ไปบทที่ 3':lv===PART4-1?'ไปบทที่ 4':'ดูฉากจบอีกครั้ง')}
  $('rs').innerHTML=COIN+'<b>+0</b>';const n=deep?deep.sum=(deep.sum||0)+runCoins:runCoins,b=$('rs').lastChild,t0=performance.now();const up=()=>{const u=calm?1:Math.min(1,(performance.now()-t0-250)/900);if(u>0)b.textContent='+'+Math.round(n*(1-(1-u)**3));if(u<1)requestAnimationFrame(up);else if(!$('res').hidden)Ripple.stars($('rs').firstElementChild,n?11:0)};up();$('res').hidden=false;slosh('res');
  Ripple.play([[$('rh'),'letter'],[$('rs'),'hop'],[b,'letter'],[$('rp'),'word'],[$('rn'),'arrows']],()=>!$('res').hidden&&!(cfg.eye&&!deep&&Rot.dbg.left<18),1500);
  /* get the next maze ready while you read this */if(!deep&&lv<LV.length-1)setTimeout(()=>{if(!$('res').hidden)try{mazeOf(fateOf(lv+1))}catch{}},700);
}
const mkSlider=(box,label,o)=>{const w=document.createElement('div');w.className='sl';w.innerHTML=`<span>${say(label)}</span><output></output><div></div>`;box.append(w);const k=new Knob(w.lastChild,{label:say(label),...o});k.out=w.children[1];k.sync();return k};
const mkSwitch=(box,label,o)=>{const w=document.createElement('div');w.className='sw';w.innerHTML=`<span>${say(label)}</span><div></div>`;box.append(w);const k=new Knob(w.lastChild,{label:say(label),sw:1,min:0,max:1,step:1,...o});w.firstChild.onclick=()=>k.flip();return k};
const cover=n=>`<span class="cov"><img src="${n}" alt=""></span>`;


/* ---------- shop: a small stage on top shows what you touch, bought or not ---------- */
const COIN=Coin.svg;Skins.tint=sv.tint;
const shop={tab:'S',sel:null,t:0,tr:[],b:null,k:0,party:0,dust:Dust.room(),bits:[]};
const own=(tab,id)=>{const q=Skins.of(Skins[tab],id);return!q.p||!!sv.own[tab+id]},worn=tab=>tab==='S'?sv.skin:sv.trail,nameOf=q=>LANG==='en'?q.e:q.n;
let SHT=null;
function openShop(){wake();if(!SHT){SHT=segment($('sht'),[['S','สกิน'],['T','หาง'],['C','สี']],()=>shop.tab,v=>{shop.tab=v;shop.sel=v==='C'?null:worn(v);shopGrid();$('shg').parentElement.scrollTop=0})}shop.tab='S';shop.sel=worn('S');SHT.sync();shopGrid();$('shop').hidden=false;slosh('shop')}
function closeShop(){if($('shop').hidden)return;Skins.tint=sv.tint;bye('shop');homeText()}
function shopGrid(){const C=shop.tab==='C';$('shop').dataset.tab=shop.tab;$('shg').hidden=C;$('dye').hidden=!C;if(C){dyeOpen();return}Skins.tint=sv.tint;$('shg').innerHTML=Skins[shop.tab].map(q=>`<button data-id="${q.id}" aria-pressed="${q.id===shop.sel}" class="${worn(shop.tab)===q.id?'worn':''}"><canvas width="132" height="132"></canvas><b>${nameOf(q)}</b><small>${worn(shop.tab)===q.id?say('ใช้อยู่'):own(shop.tab,q.id)?say('มีแล้ว'):COIN+q.p}</small></button>`).join('');shopBar()}
function shopBar(){if(shop.tab==='C'){dyeBar();return}const q=Skins.of(Skins[shop.tab],shop.sel),o=own(shop.tab,q.id),w=worn(shop.tab)===q.id,m=q.p-(sv.coins||0),b=$('shb');$('shm').innerHTML=COIN+(sv.coins||0);b.innerHTML=w?say('ใช้อยู่'):o?say('สวมใส่'):m>0?(LANG==='en'?`${COIN}${m} more to go`:`ขาดอีก ${COIN}${m}`):(LANG==='en'?`Buy ${COIN}${q.p}`:`ซื้อ ${COIN}${q.p}`);b.disabled=w||!o&&m>0;
  for(const e of $('shg').children)e.setAttribute('aria-pressed',e.dataset.id===shop.sel)}
$('shg').onclick=e=>{const b=e.target.closest('button');if(!b)return;shop.sel=b.dataset.id;shop.tr=[];if(AC)play('tick',.4,1.2);if(own(shop.tab,shop.sel)&&worn(shop.tab)!==shop.sel)wear();else shopBar()};
function wear(){sv[shop.tab==='S'?'skin':'trail']=shop.sel;save();const y=$('shg').parentElement.scrollTop;shopGrid();$('shg').parentElement.scrollTop=y;if(AC)squish(420,24,0)}
$('shb').onclick=()=>{if(shop.tab==='C'){dyeBuy();return}const q=Skins.of(Skins[shop.tab],shop.sel);if(!own(shop.tab,q.id)){if((sv.coins||0)<q.p){Cursor.deny();return}sv.coins-=q.p;sv.own[shop.tab+q.id]=1;shop.party=1;shop.dust.party(0,0,52,[2,1,2,[255,255,255]]);play('win',.7,1.1);[0,1,2,3,4].forEach(i=>setTimeout(()=>chime2(i*2),i*70))}wear()};
/* ---------- colours: 10 coins for a new one, 5 for any of the last five, free to go back to the level's own ---------- */
const NEW=10,AGAIN=5,priceOf=c=>c===(sv.tint||null)||!c?0:(sv.tints||[]).includes(c)?AGAIN:NEW;
let dyeOff=false,dyeBusy=0,dyeK='';
function dyeOpen(){if(!$('dyc').ready){$('dyc').ready=1;Dye.setup($('dyc'),{change(){dyeOff=false;dyeBar()},tick(k){if(AC)play('tick',.26,.8+((k%12)+12)%12*.07)},touch(k){if(AC)squish(k==='hue'?200:120,20,0)},done(){if(AC){play('ping',.5,1.5);setTimeout(()=>play('ping',.4,2),80)}}});
    $('dyr').onclick=()=>{if(AC)play('dash',.4,1.2);Dye.random()};$('dy0').onclick=()=>{dyeOff=true;if(AC)play('tick',.4,1.2);dyeBar()};$('dyj').onclick=e=>{const b=e.target.closest('button');if(!b||!b.dataset.c)return;b.dataset.k=1;setTimeout(()=>delete b.dataset.k,900);if(AC)squish(260,20,0);Dye.set(b.dataset.c)}}
  document.querySelector('.dy5').innerHTML=COIN+AGAIN;Dye.open();Dye.set(sv.tint||(sv.tints||[])[0]||'#ff5c8a');dyeOff=!sv.tint;dyeJars();dyeK='';dyeBar()}
function dyeJars(){const L=sv.tints||[];$('dyj').innerHTML=[0,1,2,3,4].map(i=>`<button ${L[i]?`data-c="${L[i]}" aria-label="${L[i]}"`:'disabled'}><canvas></canvas></button>`).join('')}
function dyeBar(){const c=dyeOff?null:Dye.color,k=c+'|'+(sv.coins||0)+LANG+(sv.tint||'')+dyeBusy+Dye.spinning;Skins.tint=c;if(k===dyeK)return;dyeK=k;const p=priceOf(c),same=c===(sv.tint||null),m=p-(sv.coins||0),b=$('shb');$('shm').innerHTML=COIN+(sv.coins||0);
  $('dyn').textContent=c?Dye.name(LANG==='en'):say('สีตามด่าน');$('dyx').textContent=c?c.toUpperCase():say('เปลี่ยนไปตามแต่ละด่าน');$('dyp').innerHTML=same?say('ใช้อยู่'):p?COIN+p:say('ฟรี');$('dys').style.background=c||'var(--acc)';$('dy0').setAttribute('aria-pressed',!c);for(const e of $('dyj').children)e.setAttribute('aria-pressed',!!c&&e.dataset.c===c);
  b.innerHTML=same?say('ใช้อยู่'):!p?say('ใช้สีตามด่าน'):m>0?(LANG==='en'?`${COIN}${m} more to go`:`ขาดอีก ${COIN}${m}`):p===AGAIN?(LANG==='en'?`Use again ${COIN}${p}`:`ใช้สีนี้อีก ${COIN}${p}`):(LANG==='en'?`Dye it ${COIN}${p}`:`ย้อมสีนี้ ${COIN}${p}`);b.disabled=same||m>0||!!dyeBusy||!dyeOff&&Dye.spinning}
function dyeBuy(){const c=dyeOff?null:Dye.color,p=priceOf(c);if(dyeBusy||!dyeOff&&Dye.spinning||c===(sv.tint||null))return;if((sv.coins||0)<p){Cursor.deny();return}sv.coins-=p;sv.tint=c;if(c)sv.tints=[c,...(sv.tints||[]).filter(q=>q!==c)].slice(0,5);save();dyeBusy=1;dyeBar();
  const land=()=>{dyeBusy=0;shop.flood={t:0,c:c||getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()};shop.party=1;{const k=c&&/^#/.test(c)?hex(c):2;shop.dust.party(0,0,40,[k,k,1,[255,255,255]])}if(AC){squish(560,30,0);play('splat',.6,1.1);[0,1,2].forEach(i=>setTimeout(()=>chime2(i*2+2),i*70))}dyeJars();dyeK='';dyeBar()};
  if(!c||calm||!shop.at){land();return}
  /* a drop leaps from the wheel into the ball on the stage */
  const[x,y,r]=Dye.at,e=document.createElement('i');e.className='drp';e.style.cssText=`left:${x-r}px;top:${y-r}px;width:${r*2}px;height:${r*2}px;background:${c}`;document.body.append(e);if(AC)play('dash',.4,1.4);const T0=performance.now(),go=()=>{const u=Math.min(1,(performance.now()-T0)/430),k=u*u*(3-2*u),X=(shop.at[0]-x)*k,Y=(shop.at[1]-y)*k-Math.sin(u*Math.PI)*70,q=Math.sin(u*Math.PI);e.style.transform=`translate(${X}px,${Y}px) rotate(${Math.atan2(shop.at[1]-y-Math.cos(u*Math.PI)*220,shop.at[0]-x)}rad) scale(${1+q*.5},${1-q*.3})`;if(u<1)requestAnimationFrame(go);else{e.remove();land()}};go()}
function dyeStep(dt,ink,bg){Dye.step(dt,ink,bg);if(shop.k%2===0)[...$('dyj').children].forEach((b,i)=>Dye.jar(b.firstChild,b.dataset.c,i,b.dataset.k,bg))}
function chime2(k){if(!AC||!buf.ping)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf.ping;s.playbackRate.value=2**((k*2.4+3)/12);g.gain.value=.3*sv.set.vol;s.connect(g).connect(Music.sfx||AC.destination);s.start()}
$('shc').onclick=closeShop;$('total').onclick=openShop;
const thumbFace=q=>{const age=nowS()-ptr.t;if(ptr.t<0||age>(ptr.touch?1.2:6))return null;const dx=ptr.x-q.x-q.width/2,dy=ptr.y-q.y-q.height*.4,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/90)/d,n=clamp(1.5-d/55,0,1);return{...newFace(),x:dx*k,y:dy*k,happy:n>.75?1:0,open:n*.7,blush:n,smile:1}};
function shopFrame(dt){
  if($('shop').hidden)return;const now=performance.now()/1000;shop.t+=dt;shop.k++;const cs=getComputedStyle(document.documentElement),ink=cs.getPropertyValue('--ink').trim(),bg=cs.getPropertyValue('--bg').trim(),acc=cs.getPropertyValue('--acc').trim(),beat=clamp(beatS.x*2,0,1);
  const ballOn=(g,id,X,Y,r,ea,eb,look,spin,face)=>{const m=Math.hypot(ea,eb),tr=()=>{g.beginPath();g.ellipse(X,Y,r*Math.exp(m),r*Math.exp(-m),Math.atan2(eb,ea)/2,0,TAU)};if(!Skins.paint(g,id,X,Y,r,tr,ea,eb,{t:now,look:face?[face.x,face.y]:look,aim:false,beat,spin,face},ink)){tr();g.fillStyle=acc;g.fill()}};
  { // the stage: the ball dashes from corner to corner like in a maze
    const c=$('shp'),w=c.clientWidth,h=c.clientHeight,d=Math.min(View.dpr,2);if(!w)return;if(c.width!==(w*d|0)||c.height!==(h*d|0)){c.width=w*d;c.height=h*d}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
    const Q=[[.16,.3],[.5,.74],[.84,.3],[.84,.72],[.5,.3],[.16,.72]].map(q=>[q[0]*w,q[1]*h]),T0=.92,n=Q.length,i=Math.floor(shop.t/T0)%n,u=(shop.t%T0)/T0,a=Q[i],b=Q[(i+1)%n],e=u<.62?1-(1-u/.62)**2.2:1,X=a[0]+(b[0]-a[0])*e,Y=a[1]+(b[1]-a[1])*e,v=u<.62?(1-u/.62)**1.2:0,an=Math.atan2(b[1]-a[1],b[0]-a[0]),r=h*.15*(1+.25*shop.party*Math.sin(shop.party*20)),wob=u>.62?-.13*Math.exp(-(u-.62)*12)*Math.cos((u-.62)*44):0,m=.42*v+wob;
    if(shop.flood){const f=shop.flood;f.t+=dt;const R0=Math.hypot(w,h),k=1-(1-clamp(f.t/.45,0,1))**3,o=clamp((f.t-.55)/.4,0,1);g.fillStyle=f.c;g.beginPath();g.arc(X,Y,Math.max(0,R0*k),0,TAU);if(o>0)g.arc(X,Y,R0*o*o,0,TAU,true);g.fill();if(o>=1)shop.flood=null}
    g.fillStyle=mixCss(bg,ink,.1);g.beginPath();for(let q=0;q<w;q+=26)for(let z=0;z<h;z+=26){const k=1.6+beat*3*Math.max(0,1-Math.hypot(q-X,z-Y)/120);g.moveTo(q+k,z);g.arc(q,z,k,0,TAU)}g.fill();
    const tid=shop.tab==='T'?shop.sel:sv.trail,sid=shop.tab==='S'?shop.sel:sv.skin,TR=Skins.of(Skins.T,tid),kc=Skins.tail(sid,acc);shop.tr.unshift([X,Y,shop.t]);while(shop.tr.length>2&&shop.t-shop.tr.at(-1)[2]>.42)shop.tr.pop();const P=shop.tr.map(q=>[q[0],q[1],clamp((shop.t-q[2])/.42,0,1)]),far=Math.hypot(P[0][0]-P.at(-1)[0],P[0][1]-P.at(-1)[1]);
    if(far>8){g.save();const rgb=/^#/.test(kc)?hex(kc).join():'255,255,255';if(TR.d)TR.d(g,P,r,now,rgb);else{g.beginPath();const L=[],R=[];P.forEach((q,j)=>{const z=P[Math.min(P.length-1,j+1)],y=P[Math.max(0,j-1)],dx=y[0]-z[0],dy=y[1]-z[1],l=Math.hypot(dx,dy)||1,o=r*.85*(1-q[2]);L.push([q[0]-dy/l*o,q[1]+dx/l*o]);R.unshift([q[0]+dy/l*o,q[1]-dx/l*o])});for(const q of L.concat(R))g.lineTo(...q);g.closePath();g.globalAlpha=.4;g.fillStyle=kc;g.fill()}g.restore()}
    {const q=c.getBoundingClientRect();feel(SF,q.x+X,q.y+Y,r,dt,{vx:Math.cos(an)*v*55,vy:Math.sin(an)*v*55,hit:u>.62&&u<.68?.8:0,joy:shop.party>.05?1:0,awake:true})}
    {const q=c.getBoundingClientRect();shop.at=[q.left+X,q.top+Y]}
    ballOn(g,sid,X,Y,r,m*Math.cos(2*an),m*Math.sin(2*an),[Math.cos(an)*(u<.8?.8:.2),Math.sin(an)*(u<.8?.8:.2)],shop.t*3,SF);
    shop.party=Math.max(0,shop.party-dt*1.1);if(shop.dust){shop.dust.step(dt);g.save();g.translate(w/2,h/2);shop.dust.draw(g,[hex(bg),hex(ink),hex(/^#/.test(acc)?acc:'#ffcc33'),[255,80,90]]);g.restore()}for(const q of shop.bits){q.t-=dt;q.vy+=420*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.t<=0)continue;g.fillStyle=q.i%3?q.c||acc:ink;g.save();g.translate(w/2+q.x,h/2+q.y);g.rotate(q.t*7+q.i);const z=q.r*Math.min(1,q.t*2);g.fillRect(-z/2,-z/2,z,z);g.restore()}shop.bits=shop.bits.filter(q=>q.t>0)}
  if(shop.tab==='C'){dyeStep(dt,ink,bg);return}
  if(shop.k%2)return; // the small pictures run at half rate
  const box=$('shg').parentElement.getBoundingClientRect();for(const e of $('shg').children){const q=e.getBoundingClientRect();if(q.bottom<box.top||q.top>box.bottom)continue;const g=e.firstElementChild.getContext('2d'),id=e.dataset.id;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,132,132);const on=id===shop.sel?1:0,w=Math.sin(now*3)*.05;
    const th=thumbFace(q);if(shop.tab==='S')ballOn(g,id,66,70,id==='planet'?33:41,(on?w*1.6:0),0,[Math.sin(now*.8)*.6,Math.cos(now*1.1)*.4],now*.7,th);
    else{const TR=Skins.of(Skins.T,id),P=[];for(let i=0;i<16;i++){const u=i/15;P.push([96-u*82,66+Math.sin(now*4-u*4)*18*(.3+u*.7),u*.9])}const tc=Skins.tint||acc;if(TR.d)TR.d(g,P,28,now,hex(tc).join());else{g.beginPath();P.forEach(q=>g.lineTo(q[0],q[1]-22*(1-q[2])));P.slice().reverse().forEach(q=>g.lineTo(q[0],q[1]+22*(1-q[2])));g.closePath();g.globalAlpha=.45;g.fillStyle=tc;g.fill();g.globalAlpha=1}ballOn(g,sv.skin,96,66+Math.sin(now*4)*5.4,26,0,0,[.7,0],now*2)}}
}
const mixCss=(a,b,k)=>{const p=hex(a),q=hex(b);return`rgb(${p.map((v,i)=>Math.round(v+(q[i]-v)*k)).join()})`};

/* ---------- settings, with a live preview of how the ball feels ---------- */
let SK=null,wasPaused=false;const SS=sv.set;
function openSet(){
  if(!SK){
    const pick=(k,min,max,step,t,box,fmt)=>mkSlider($(box),t,{min,max,step,fmt:fmt||(v=>Math.round(v*100)+'%'),get:()=>SS[k],set:v=>{SS[k]=v;if(box==='s1'){SS.pre='';SK[0].sync()}save()}});
    SK=[segment($('sp'),Object.entries(PRE).map(([k,p])=>[k,p.n]),()=>SS.pre,v=>{const {n,...q}=PRE[v];Object.assign(SS,q,{pre:v});save();SK.forEach(k=>k.sync());pv.t=0})];
    $('sp').classList.toggle('none',!SS.pre);const s0=SK[0].sync;SK[0].sync=()=>{s0();$('sp').classList.toggle('none',!SS.pre)};
    SK.push(pick('soft',0,2,.05,'ความนุ่ม','s1'),pick('stretch',0,2,.05,'การยืด','s1'),pick('wob',0,2,.05,'ความสั่น','s1'),pick('hold',0,2,.05,'เวลาแบนติดผิว','s1'),
      pick('mus',0,1,.05,'เพลง','s4'),pick('vol',0,1,.05,'เอฟเฟกต์','s4'),pick('punch',0,2,.05,'กระแทกตามเพลง','s5'),pick('shake',0,2,.05,'แรงสะเทือนจอ','s5'),pick('dim',0,1,.05,'ความสว่างในที่มืด','s5'),pick('sens',.5,2,.05,'ความไวการเล็ง','s2'),
      ...[['line','เส้นเล็ง','s3'],['slow','สโลว์ตอนเล็ง','s3'],['mute','ปิดเสียงทั้งหมด','s6'],['bpx','ฟิลเตอร์พิกเซล','s9'],['tear','ภาพฉีกของ EyE','s7'],['fps','แสดง FPS','s7'],['hov','แอนิเมชันปุ่มและเมาส์','s8'],['cur','เคอร์เซอร์วาดมือ','s8'],['curt','โชว์มือตอนแตะจอ','s8'],['intro','อินโทรตอนเปิด','s8']].map(([k,t,bx])=>mkSwitch($(bx),t,{get:()=>SS[k],set:v=>{SS[k]=v;save();$('fps').hidden=!SS.fps;if(!SS.hov)Hover.clear();Cursor.refresh()}})),segment($('su'),[['small','เล็ก'],['auto','อัตโนมัติ'],['big','ใหญ่']],()=>SS.ui,v=>{SS.ui=v;save();View.mode(v)}),segment($('sq'),[['auto','อัตโนมัติ'],['smooth','เน้นลื่น'],['sharp','เน้นคม'],['max','คมสุด']],()=>SS.q,v=>{SS.q=v;cut=1;cuts=0;save();size()}),segment($('sd'),[['auto','อัตโนมัติ'],['low','ประหยัด'],['high','คมชัด'],['ultra','คมสุด']],()=>SS.lq,v=>{SS.lq=Dark.quality=v;save()}),segment($('sl'),[['th',FLAG.th+'<span>ไทย</span>'],['en',FLAG.en+'<span>English</span>']],()=>SS.lang,v=>{if(v!==SS.lang)setLang(v)}),segment($('sf'),[['even','สมดุล'],['music','เน้นเพลง'],['fx','เน้นเอฟเฟกต์']],()=>SS.focus,v=>{SS.focus=v;save()}),($('sk').dataset.cols=Math.min(3,Music.TR.length+1),segment($('sk'),[['all',`<span class="two">${[...new Set(Music.TR.map(t=>t.art))].slice(0,2).map(cover).join('')}</span><span>${say('วนทุกเพลง')}</span>`],...Music.TR.map(t=>[t.id,cover(t.art)+`<span>${t.short||t.name}</span>`])],()=>SS.track,v=>{Music.pick(v);save()})),segment($('sb'),[['soft','นุ่มนิ่ม'],['note','ตัวโน้ต']],()=>SS.bnc,v=>{SS.bnc=v;save();for(let i=0;i<4;i++)setTimeout(()=>SS.bnc==='note'?ping(5+i*2,500):squish(300+i*250,[14,20,34,48][i],0),i*190)}),segment($('sz'),[['bars','แยกแท่ง'],['solid','ชิดกัน'],['off','ปิด']],()=>SS.viz,v=>{SS.viz=v;save()}),segment($('se'),[['mix','สลับกัน'],['split','แยกปุ่ม'],['whole','ทั้งแผ่น']],()=>SS.edge,v=>{SS.edge=v;save();demoEdge()}));
  }
  if($('set').hidden){wasPaused=paused;if((st==='play'||st==='ready')&&!paused)pz();$('set').hidden=false;slosh('set');SK.forEach(k=>k.sync())}
}
function closeSet(){if($('set').hidden)return;bye('set');if((st==='play'||st==='ready')&&paused&&!wasPaused)pz()}
/* categories */
const TABS=[['play','การเล่น'],['ball','ลูกบอล'],['snd','เสียง'],['pic','ภาพ'],['gen','ทั่วไป']],TICO={play: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 20L15 9M15 9l-5.500.500M15 9l-.500 5.500"/></svg>', ball: '<svg class="ic" viewBox="0 0 24 24"><ellipse cx="12" cy="14" rx="8.500" ry="6"/><path d="M3 21h18M8 4.500v-1M12 4.500v-2M16 4.500v-1"/></svg>', snd: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>', pic: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 20v-6M9.300 20V8M14.700 20v-9M20 20V4"/></svg>', gen: '<svg class="ic" viewBox="0 0 24 24"><path d="M10.17 4.62L10.40 1.93L13.60 1.93L13.83 4.62L15.92 5.49L18.00 3.75L20.25 6.00L18.51 8.08L19.38 10.17L22.07 10.40L22.07 13.60L19.38 13.83L18.51 15.92L20.25 18.00L18.00 20.25L15.92 18.51L13.83 19.38L13.60 22.07L10.40 22.07L10.17 19.38L8.08 18.51L6.00 20.25L3.75 18.00L5.49 15.92L4.62 13.83L1.93 13.60L1.93 10.40L4.62 10.17L5.49 8.08L3.75 6.00L6.00 3.75L8.08 5.49ZM8.7 12a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0Z" fill="currentColor" fill-rule="evenodd" stroke-width="1.3"/></svg>'};let setTab='play',setA={settle(){}};const setIn=$('set').querySelector('.in');
const showTab=v=>{const o=TABS.findIndex(q=>q[0]===setTab),n=TABS.findIndex(q=>q[0]===v);setTab=v;setA.settle?.();for(const e of setIn.children){e.style.setProperty('--from',(n<o?-46:46)+'px');e.hidden=e.dataset.s!==v}setIn.scrollTop=0;SK?.forEach(k=>k.sync())};
segment($('stb'),TABS.map(([k,n])=>[k,TICO[k]+`<span>${say(n)}</span>`]),()=>setTab,showTab);
const GROUP={play:['sens','line','slow'],ball:['pre','soft','stretch','wob','hold'],snd:['mus','vol','mute','bnc','focus'],pic:['q','lq','punch','shake','dim','viz','tear','fps','bpx'],gen:['edge','ui','hov','cur','curt','intro']};
for(const b of document.querySelectorAll('.rst'))b.onclick=()=>{for(const k of GROUP[b.dataset.r])SS[k]=SET0[k];save();SK.forEach(k=>k.sync());$('fps').hidden=!SS.fps;View.mode(SS.ui);Dark.quality=SS.lq;cut=1;cuts=0;vain=0;capped=lite=false;learn();window.tickSnd?.(.7)};
const pv={b:null,t:0,i:0};
/* Blue beside his switch, as he is just now: he waves, is glad, looks about */
let bpT=0;function bluePreview(dt){const c=$('bpv');if(c.offsetParent===null)return;const D=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight,g=c.getContext('2d');if(c.width!==Math.round(w*D)){c.width=Math.round(w*D);c.height=Math.round(h*D)}bpT+=dt;const u=bpT%9,n=u<2.6?'idle':u<4.6?'wave':u<6.6?'joy':'dance';g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,w,h);bpRig=bpRig||Rig.make();const k=Math.max(1,Math.round(w/38));g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(w/2,h-9,k*9,k*1.6,0,0,TAU);g.fill();bpRig.draw(g,w/2,h-10,9*k,Rig.play(n,bpT),{slot:'set'})}let bpRig=null;
function preview(dt){ // a ball hopping flat floor -> dome -> bowl -> another ball
  const c=$('pv'),w=c.clientWidth,h=c.clientHeight;if($('set').hidden||!w)return;const d=Math.min(View.dpr,2);if(c.width!==(w*d|0)){c.width=w*d;c.height=h*d}
  const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  const r=17,fy=h-16,X=[.12,.37,.63,.88].map(q=>q*w),dome={x:X[1],R:52,y:fy+30},cup={x:X[2],R:38,y:fy-26},mate={x:X[3],y:fy-r,r};
  const land=[fy-r,dome.y-dome.R-r,cup.y+cup.R-r,mate.y-2*r],b=pv.b||(pv.b={x:X[0],y:0,vx:0,vy:0,r,dr:r,ea:0,eb:0,va:0,vb:0,ct:0,nx:0,ny:-1,hold:0,hf:0,sz:0}),B=pv.m||(pv.m={...b});
  const seq=[0,1,2,3,2,1],T0=.56,G=1450,i0=seq[pv.i%6],i1=seq[(pv.i+1)%6];
  if(b.hold>0)b.hold-=dt;else{pv.t+=dt;const u=Math.min(1,pv.t/T0),y0=land[i0],y1=land[i1],v0=(y1-y0-G*T0*T0/2)/T0,t=u*T0;b.x=X[i0]+(X[i1]-X[i0])*u;b.y=y0+v0*t+G*t*t/2;b.vx=(X[i1]-X[i0])/T0*2;b.vy=(v0+G*t)*2;
    if(u>=1){pv.t=0;pv.i++;pressBall(b,0,-1,1100,SS);b.hold+=.012;if(i1===3){pressBall(B,0,1,900,SS)}}}
  if(B.hold>0)B.hold-=dt;B.vx=B.vy=0;for(let q=dt;q>0;q-=1/240){springBall(b,Math.min(q,1/240),SS);springBall(B,Math.min(q,1/240),SS)}
  const st0=getComputedStyle(document.documentElement),ink=st0.getPropertyValue('--ink'),acc=st0.getPropertyValue('--acc');
  const a1=Math.acos((dome.y-fy)/dome.R),a2=Math.asin((fy-cup.y)/cup.R);
  g.strokeStyle=ink;g.lineWidth=2.5;g.lineJoin='round';g.beginPath();g.moveTo(0,fy);g.lineTo(dome.x-Math.sin(a1)*dome.R,fy);g.arc(dome.x,dome.y,dome.R,-Math.PI/2-a1,-Math.PI/2+a1);
  const cx=Math.cos(a2)*cup.R;g.lineTo(cup.x-cx,fy);g.moveTo(cup.x-cup.R,cup.y);g.arc(cup.x,cup.y,cup.R,Math.PI,0,true);g.moveTo(cup.x+cx,fy);g.lineTo(w,fy);g.stroke();
  const flat=wallCon({ax:0,ay:fy,ux:1,uy:0,nx:0,ny:-1,l:w},0,r),y=b.y+b.sz*r,cons=[],dm=Math.hypot(b.x-mate.x,y-mate.y);
  if(Math.abs(b.x-dome.x)<50)cons.push(discCon(dome.x,dome.y,dome.R,r));if(Math.abs(b.x-cup.x)<14)cons.push(cupCon(cup.x,cup.y,cup.R,r));if(b.y>fy-r*2&&i1===0||i0===0&&b.y>fy-r*2)cons.push(flat);
  const my=fy-2*r;if(dm<r*2.2)cons.push(wallCon({ax:mate.x,ay:my,ux:1,uy:0,nx:0,ny:-1,l:1},0,r));
  g.fillStyle=acc;tracePts(g,contour(mate.x,mate.y-0*B.sz,r,B.ea,B.eb,dm<r*2.2?[flat,wallCon({ax:mate.x,ay:my,ux:1,uy:0,nx:0,ny:1,l:1},0,r)]:[flat],56));g.fill();
  tracePts(g,contour(b.x,y,r,b.ea,b.eb,cons,56));g.fill();
}
/* the film after the last level. It comes by itself the first time; later from the results or from the last chapter's page */
const taleEnv=()=>({audio:cineA.audio,out:cineA.out,vol:cineA.vol,say:s=>say(s),
  /* the film is played in the game itself: a level is put on, and the ball is thrown by the film instead of by you */
  stage(l){lv=-1;deep=null;vx=null;paused=false;$('home').hidden=true;$('res').hidden=true;begin(l,'play');Imps.begin(L,{env:impBox,live:false,n:0});Blue.begin(L,{live:false});Star.begin(L,{live:false});Scar.begin(L,{live:true,posts:[],clear:clearLine});theme(l.c);$('hud').hidden=true;Hint.hide();fpos.r=20;return L},
  /* the ball itself, face and skin and all, where the film wants it: in front of whatever has been drawn */
  paint(X,Y,r,ea,eb,turn=0,floor){const P=contour(X,Y,r,ea,eb,floor===undefined?[]:[wallCon({ax:X-900,ay:floor,ux:1,uy:0,nx:0,ny:-1,l:1800},0,r)],64).map(p=>[p[0],p[1]]),tr=()=>tracePts(x,P);if(!Skins.paint(x,sv.skin,X,Y,r,tr,ea,eb,{...skinQ(ball,performance.now()/1000),turn},'rgba(239,232,255,.92)')){x.fillStyle=Skins.tint||'#ffe45c';tr();x.fill()}},
  get ball(){return ball},get size(){return[W,H]},base:()=>view().s,shoot,brake,wave,burst,strain,mk:mkBall,put(b){ball=b},aim(v){aim=v},quake(v){if(!calm)shake=Math.max(shake,v)},kick(a,c){kick.vx+=a;kick.vy+=c},cut(X,Y,s){cam.x=X;cam.y=Y;cam.s=view().s*s;look.x=look.y=0},theme,play,ring(X,Y,n,r,c){wave(X,Y,n,r,c)},col:()=>col});
/* the first part ends at the great door, and the second begins there: the last picture of the film lies over the first of the maze and melts */
function inside(full){sv.seen={...sv.seen,6:1};sv.ch=6;save();if(!full||calm)return wipe(W/2,H/2,LV[PART2].c,()=>{Tale.stop();playLevel(PART2)});
  const s=document.createElement('canvas');s.width=cv.width;s.height=cv.height;s.getContext('2d').drawImage(cv,0,0);s.className='snap';document.body.append(s);Tale.stop();playLevel(PART2);document.body.classList.add('arrive');const a=Riddle.arrive(H>W);if(a){cam.x=a[0];cam.y=a[1];cam.s=Math.min(W/a[2][0],H/a[2][1]);look.x=look.y=0}
  play('spring',.4,.7);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.add('off')));setTimeout(()=>s.remove(),1100);setTimeout(()=>document.body.classList.remove('arrive'),2300)}
/* the third part: which film comes before which level */
const REELS={48:0,52:1,55:2,56:3,57:4,58:5,60:7};Says.skin=()=>sv.skin;
Reel.setup({audio:cineA.audio,out:cineA.out,vol:cineA.vol,say:s=>say(s),dpr:()=>Math.min(View.dpr,2)*(lite?.75:1),actor,mood:m=>MOOD[m]||{},maze:()=>L,bare:()=>Says.bare()});
/* then: what comes when it is over. It is drawn over by the colour of the next level */
function toTown(i,e,b,then,col_,bare){const show=()=>{Hint.hide();$('hud').hidden=true;$('res').hidden=true;Reel.start(i,()=>{sv.reel={...sv.reel,[i]:1};if(i===6)sv.tale3=1;if(i===8)sv.tale4=1;save();wipe(W/2,H/2,col_||LV[[48,52,55,56,57,58,59,60,71][i]].c,()=>{Reel.stop();$('home').hidden=true;then()},!!col_)})};wake();/* one film right after another: the screen is covered already */if(bare)return show();wipe(...(e||b?from(e||{},b):[W/2,H/2]),i>6?['#07070d','#ffe9cf','#ffb84a']:i===5||i===4?['#1c0a18','#fff','#5a1230']:i===2?['#2c2342','#fff','#fbd820']:['#ffefc2','#2b1d00','#fbd820'],show)}
/* and behind the last house of the town it gets dark */function ending3(e){const list=!!e;toTown(6,e,null,()=>{if(!list)return toTown(7,null,null,()=>playLevel(PART4),undefined,true);sv.ch=9;save();home()},list?LV[59].c:['#07070d','#ffe9cf','#ffb84a'])}
function ending4(e){toTown(8,e,null,()=>{sv.ch=11;save();home()},LV[71].c)}
const toDoor=(e,b)=>wipe(...from(e,b),['#4b3bb3','#f6f1e4','#ffd23f'],()=>Tale.start(taleEnv(),inside,9,9));
/* seen from the list and left half way, it goes back to the list */
function ending(e){wake();const list=!!e;wipe(...(e?from(e,null):[W/2,H/2]),['#4b3bb3','#f6f1e4','#ffd23f'],()=>{sv.tale=1;save();Tale.start(taleEnv(),full=>full||!list?inside(full):wipe(W/2,H/2,cfg.c,()=>{Tale.stop();sv.ch=5;home()},true))})}
function ending2(e){wake();const list=!!e;wipe(...(e?from(e,null):[W/2,H/2]),['#4b3bb3','#f6f1e4','#ffd23f'],()=>{sv.tale2=1;save();Tale.start(taleEnv(),full=>full&&!list?(Tale.stop(),toTown(0,null,null,()=>playLevel(PART3))):wipe(W/2,H/2,cfg.c,()=>{Tale.stop();sv.ch=list?7:8;home()},true),10,10)})}
$('movie2').onclick=e=>[ending,ending2,ending3,ending4][partOf(sv.ch)](e);$('films').addEventListener('click',e=>{const b=e.target.closest('[data-reel]');if(b){const ch=sv.ch;toTown(+b.dataset.reel,e,b,()=>{sv.ch=ch;home()},LV[at(sv.last)].c)}});
$('movie').onclick=e=>{wake();if(sv.ch>7){const ch=sv.ch;return toTown(ch>9?7:0,e,null,()=>{sv.ch=ch;home()},LV[at(sv.last)].c)}if(sv.ch>5)return toDoor(e);film(sv.ch,e,null,(px,py)=>{const l=LV[at(sv.last)],ch=sv.ch;wipe(px,py,l.c,()=>{Cine.stop();sv.ch=ch;home()},true)})};
$('chs').onclick=e=>{const b=e.target.closest('button');if(b){sv.ch=+b.dataset.c;save();grid()}};
/* a chapter opens on the zone you were last in, or else the first one with something left to do */
$('parts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=+b.dataset.p,P=PARTS[p];if(p===partOf(sv.ch))return;(sv.zone=sv.zone||[])[partOf(sv.ch)]=sv.ch;let c=sv.zone[p];if(c==null){c=P.from;while(c<P.to-1&&chDone(c)>=6)c++}sv.ch=c;save();grid();play('spring',.22,p?1.25:1)};
$('grid').onclick=e=>{const b=e.target.closest('.tile');if(b){wake();goLevel(+b.dataset.i,e,b)}};
const goFree=(e,b)=>{bound=false;const l=Forge.get(0);deep={n:0,lives:3,next:l};wipe(...from(e,b),l.c,()=>playDeep(1))};
$('go').onclick=e=>{wake();goLevel(at(sv.last),e)};$('free').onclick=e=>{wake();goFree(e)};
/* the handbook, from the menu and from the pause screen */
const openBook=(e,page)=>{if(wiping||Book.on)return;wake();const h=$('home').hidden,hands=new Image();hands.src='cursor/hand.png';Book.open({from:from(e),audio:()=>AC,out:()=>Music.mix,sfx:()=>Music.sfx,vol:()=>sv.set.mute?0:sv.set.mus*sv.set.mus*1.45,fx:()=>sv.set.mute?0:sv.set.vol,play,lang:()=>LANG,say,chapters:CH,coin:COIN,pow:()=>!!sv.pow,
  seen:()=>!!sv.book,wasOpen(){sv.book=1;$('bk1').classList.remove('nw');save()},saw(i){sv.page=i},last:()=>sv.page||0,marks:()=>sv.marks||[],mark(m){sv.marks=m;save()},
  ball(g,X,Y,r,m,ea,c,skin){const t=performance.now()/1000,w=ea||0,tr=()=>{g.beginPath();g.ellipse(X,Y,r*Math.exp(w),r*Math.exp(-w),0,0,TAU)},M=MOOD[m]||{},a=t*1.3+r,z=Skins.tint;Skins.tint=null;const s=skin||(['ball'].includes(sv.skin)?'smile':sv.skin);tr();g.fillStyle=c;g.fill();
    Skins.paint(g,s,X,Y,r,tr,w,0,{t,look:[Math.sin(a)*.5,Math.cos(a*.8)*.3],aim:false,beat:0,spin:t*.7,face:{...newFace(),...M,tt:t*.8%100,x:M.shake?Math.sin(t*41)*.15:Math.sin(a)*.5,y:Math.cos(a*.8)*.3}},'#15152b');Skins.tint=z;if(r>9){tr();g.strokeStyle='#15152b';g.lineWidth=Math.max(2.5,r*.1);g.stroke()}},
  hand(g,X,Y,s){if(Cursor.draw(g,s<47?'press':'hover',9,X,Y,s*.0075))return;if(hands.naturalWidth)g.drawImage(hands,X-s*.42,Y-s*.06,s,s)},
  closed(f){save();if(f)f();else if(AC)Music.start(AC)},level(i){$('pau').hidden=true;wipe(W/2,H/2,LV[i].c,()=>playLevel(i))},desk(){/* straight out of the book: the level before the last one played stays behind */const n=clamp(at(sv.last),1,LV.length-1);$('pau').hidden=true;lv=n-1;deep=null;const o=LV[n-1];theme(o.c);hud();begin(o,'ready');hudText();col=tgt.map(c=>[...c]);cam.s=view().s;draw(0);$('hud').hidden=true;Hint.hide();desktop(fateOf(n),()=>{lv=n;deep=null},()=>arriveAt())},deep(){goFree(null,{getBoundingClientRect:()=>({x:W/2,y:H/2,width:0,height:0})})},start(){if(h){if(paused)pz()}else goLevel(at(sv.last),null,{getBoundingClientRect:()=>({x:W/2,y:H/2,width:0,height:0})})}},page)};
$('bk1').onclick=e=>openBook(e);$('bk2').onclick=e=>openBook(e);if(!sv.book)$('bk1').classList.add('nw');
$('back').onclick=goHome;$('rl').onclick=()=>{if(!(vx&&vx.fly))goHome()};
const again=()=>{$('pau').hidden=true;paused=false;if(AC)play('dash',.45,.9);if(deep){const n=cfg;begin(n,'ready');hudText();Hint.show(1);hudL=null/* starting the floor over costs nothing: only dying takes a heart */}else playLevel(lv);wave(0,0,8,300)};
/* restarting a long level by accident would hurt: hold the button until its ring closes */
{const b=$('re');let tm=0,fired=false;const off=e=>{if(!b.classList.contains('hold'))return;b.classList.remove('hold');clearTimeout(tm);if(!fired&&e.type==='pointerup')toast(say('กดค้างเพื่อเริ่มใหม่'))};
  b.addEventListener('pointerdown',e=>{if(st==='win'||st==='lose'||wiping)return;fired=false;b.classList.add('hold');if(AC)play('tick',.4,.7);tm=setTimeout(()=>{fired=true;b.classList.remove('hold');again()},560)});for(const k of['pointerup','pointercancel','pointerleave'])b.addEventListener(k,off);b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('click',e=>{if(!e.detail)again()})}
let toastT;const toast=s=>{Hint.set(s);Hint.show();clearTimeout(toastT);toastT=setTimeout(()=>{if(st==='ready')hudText();else Hint.hide()},1300)};
$('rn').onclick=e=>{if(deep)goFree(e);else if(st==='win'&&lv<LV.length-1){const n=lv+1;if(REELS[n]!==undefined&&!(sv.reel||{})[REELS[n]]||n%6===0&&(LV[n].ch<6||n===PART2&&!sv.seen?.[6]))goLevel(n,e);else fly(fateOf(n),()=>{lv=n;deep=null},arriveAt,()=>playLevel(n))}else if(st==='win'&&lv===LV.length-1){$('res').hidden=true;ending4(e)}else playLevel(lv)};
const pz=()=>{if(st==='win'||st==='lose'||st==='demo'||wiping)return;paused=!paused;aim=null;$('pau').hidden=!paused;if(AC)play('tick',.45,paused?.7:1.1)};$('pz').onclick=$('pgo').onclick=pz;$('pre').onclick=again;$('pse').onclick=()=>openSet();$('pau').onclick=e=>{if(e.target===$('pau'))pz()};
$('gear').onclick=$('gear2').onclick=()=>{wake();$('set').hidden?openSet():closeSet()};$('sc').onclick=closeSet;
addEventListener('keydown',e=>{if(Book.on||Intro.on||Talk.on||Tale.on||Reel.on)return;if(Cine.on){if(!wiping)Cine.skip();return}if(wiping||jr||vx&&vx.fly||$('hud').hidden||e.target.getAttribute?.('role')||!$('set').hidden)return;if(e.code==='Space'&&!e.target.closest?.('button')){e.preventDefault();pz()}if(e.code==='KeyR')again();if(e.code==='Escape')pz();if(e.code==='KeyM'){sv.set.mute=!sv.set.mute;save()}});
addEventListener('visibilitychange',()=>{Music.visible(!document.hidden);if(document.hidden&&st==='play'&&!paused)pz()});
addEventListener('resize',()=>{size();Cine.resize(W,H);Tale.resize(W,H);Reel.resize();Intro.resize(W,H);Desk.resize();for(const l of Lip.all.values())l.see=0});

/* title scrambles in, like the clip */
function scramble(){const t='Every Bounce Finds a Way',el=$('title'),ch='aBcdeHkPqSuWZ0123456789';el.setAttribute('aria-label',t);if(calm)return;let i=0;const f=setInterval(()=>{i+=.7;el.textContent=t.slice(0,i)+[...t.slice(i)].map(c=>c===' '?' ':ch[rnd(ch.length)|0]).join('');if(i>=t.length){clearInterval(f);el.textContent=t}},35)}

/* Steady clock. Safari rounds frame times to whole milliseconds, which makes motion shiver on 120 Hz iPads.
   Find the screen's real frame length and snap to it, paying back any drift slowly. */
let last=performance.now(),beat=1/60,drift=0,hist=[],late=0,fpsN=0,fpsT=0,cuts=0,smoothT=0,ups=0,pace=1/60,pace0=1,vain=0,capped=false;
/* what this machine can do is remembered, so that a slow phone does not have to stumble again next time */
function learn(){size();try{localStorage.setItem('zz.pace',cuts)}catch{}} // about this machine, so it stays out of the save that travels
try{const n=+localStorage.getItem('zz.pace');if(sv.set.q==='auto'&&n>0){cuts=Math.min(2,n);cut=.7**cuts;lite=cuts>1;size()}}catch{}
function clock(now){
  const raw=Math.max(0,(now-last)/1000);last=now;if(raw>.25){drift=0;return 1/60}
  hist.push(raw);if(hist.length>48)hist.shift();if(hist.length>=12){const m=hist.reduce((a,b)=>a+b,0)/hist.length,ok=hist.filter(v=>Math.abs(v-m)<m*.3);if(ok.length>hist.length*.6)beat=ok.reduce((a,b)=>a+b,0)/ok.length}
  let k=Math.round(raw/beat),dt=k>=1&&k<=4&&Math.abs(raw-k*beat)<Math.max(.0016,beat*.3)?k*beat:raw;
  drift+=raw-dt;const pay=clamp(drift*.04,-dt*.03,dt*.03);drift-=pay;
  if(sv.set.q==='auto'&&!document.hidden){/* a change of scene is not a slow machine: only play itself is judged */const play_=!(jr||vx||wiping||raw>.12);if(play_)pace+=(raw-pace)*.05;late=!play_?late:raw>.0215?late+1:Math.max(0,late-.34);
    if(late>26&&cuts<3&&!capped){late=0;/* fewer pixels did not help, twice: the browser itself keeps to a slower beat (to save the battery), or it is not the pixels. Then the picture may as well be sharp */if(cuts&&pace>pace0*.93&&++vain>1){capped=true;cuts=0;cut=1;lite=true}else{pace0=pace;cuts++;cut*=.7;lite=cuts>1}learn()}
    /* and once it has been smooth for a good while, the picture gets its sharpness back */smoothT=raw<.0185?smoothT+1:Math.max(0,smoothT-8);if(cuts&&smoothT>1200&&ups<2){ups++;cuts--;cut=cuts?cut/.7:1;lite=cuts>1;smoothT=0;learn()}}
  fpsN++;fpsT+=raw;if(fpsT>.5){if(sv.set.fps)$('fps').textContent=`${Math.round(fpsN/fpsT)} FPS  ${cv.width}×${cv.height}`;fpsN=fpsT=0}
  return Math.min(.04,dt+pay);
}
let rest=0,restT=0;
/* loop */function loop(now){
  requestAnimationFrame(loop);const real=clock(now);
  Care.frame();place95();Music.muffle(paused&&$('set').hidden&&!Cine.on||Grin.back&&st!=='win'&&!Reel.on||st==='lose'&&!$('res').hidden||Tale.on&&Tale.soft);Music.hush(Book.on||Cine.on&&!Cine.leaving||Tale.on&&Tale.quiet||Rot.dark||Desk.quiet||Reel.on&&!Reel.leaving);Shatter.need(!!cfg.eye||Desk.wild||Tale.on||Cine.on||!!Rot.dark);{const mv=!!wiping||!!jr||!!(vx&&vx.fly);if(!mv)bound=null;/* slow only where it is dark: on the menu that is the chapter one looks at, in a level the level, and on the way the place one is going to */const d=mv&&bound!==null?bound:st==='demo'?partOf(sv.ch)===3:!!(L&&L.nt);Music.cave.set(d&&!Desk.on&&!Book.on&&!Reel.on&&!Cine.on&&!Tale.on&&!Intro.on,st==='demo'?0:Night.bright,mv||st!=='demo')}Music.frame(real);if(Book.on){Book.frame(real);if(!calm)Coin.frame(real);return}if(Rot.step(real,{res:!$('res').hidden&&st==='win'&&!!cfg.eye&&!deep&&!wiping&&!(vx&&vx.fly),eye:!!cfg.eye,tear:sv.set.tear,W,H}))return;
  /* the camera follows the song, never its accidents: no kick on a frame that came late, and never more than a full one */if(Music.hit&&real<.039)beatS.v=Math.min(16,beatS.v+(5.5+9*Music.hit)*Music.flow);for(let q=real;q>0;q-=1/240){const h=Math.min(q,1/240);beatS.v+=(620*(Music.env*.22-beatS.x)-25*beatS.v)*h;beatS.x+=beatS.v*h}if(!(Math.abs(beatS.x)<.55)){beatS.x=clamp(beatS.x||0,-.55,.55);beatS.v=0}
  if(st==='demo'&&!calm)$('title').style.transform=`scale(${(1+beatS.x*.055*sv.set.punch).toFixed(4)})`;
  if(Intro.on){Intro.frame(real);if(!Intro.open)return}
  if(Tale.on)Tale.step(real);
  if(Desk.on){Desk.frame(real);if(!Desk.open)return}
  if(Cine.on){Cine.frame(real);drawWipe(now);return}
  if(Reel.on){if(Talk.on){Talk.step(real);const m=Talk.mood();feel(FC,0,0,20,real,{vx:0,vy:0,awake:1,mood:{x:0,y:-.3,...(MOOD[m]||(m==='sad_'?{smile:-.8,worry:.7,brow:-1,tear:.8}:{}))}})}Reel.frame(real);drawWipe(now);return}
  /* the next floor, or the first one while the menu is up */if(!wiping&&!jr&&!Tale.on&&!Cine.on&&!Book.on&&!Crash.on){if(deep&&st!=='lose')Forge.want(st==='win'?deep.n:deep.n+1);else if(!deep&&st==='demo')Forge.want(0);if(!vx)Forge.work(real>.02?1:2.5)}
  flyStep(real);if(!paused&&!jr&&!Crash.on){Talk.step(real);if(Talk.on)restShape(real)}if(!paused&&!jr&&!(vx&&vx.fly)&&!Crash.on&&!Talk.on&&(st==='demo'?Pix.k<1:Pix.k<.12)){const slow=(aim&&!dead?(sv.set.slow?.1:.4):1)*(calm?1:Imps.slow*Star.slow);tick(real*slow,real);if((st==='win'||st==='lose')&&overT>0&&(overT-=real)<=0){if(deep&&st==='win'){deep.sum=(deep.sum||0)+runCoins;const l=Forge.get(deep.n);deep.next=l;fly(l,()=>{lv=-1;deep.next=null},()=>arriveAt(),()=>playDeep(1))}else if(st==='win'&&!deep&&lv===PART2-1&&!sv.tale)ending();else if(st==='win'&&!deep&&lv===PART3-1&&!sv.tale2)ending2();else if(st==='win'&&!deep&&lv===PART4-1&&!sv.tale3)ending3();else if(st==='win'&&!deep&&lv===LV.length-1&&!sv.tale4)ending4();else showRes()}}
  /* behind a menu the maze only needs to be looked at now and then */
  const veiled=!Talk.on&&!wiping&&!vx&&!jr&&!Crash.on&&(paused||st==='demo'&&(!$('shop').hidden||!$('set').hidden));Pix.step(real,veiled);const late3=veiled&&!Pix.moving&&++rest%6!==0;restT=late3?restT+real:0;
  if(window.EB?.robot&&(st==='play'||st==='ready')&&!paused&&!jr)pilot.think();Stretch.step(real);feelMain(real);stillPtr(real);if(!late3){draw(paused?0:real);if(!Crash.on&&!jr&&!vx)Pix.draw(x,cv,W,H,D,css(col[0]))}drawWipe(now);Lip.step(real,now/1000,Music.playing&&!sv.set.mute?Math.min(1,Music.env):0);Hover.frame(real);hudFrame();Star.frame();Star.page(real,Talk.cv);if(!calm&&!Crash.on)Coin.frame(real);stepKnobs(real);preview(real);if(!$("set").hidden)bluePreview(real);shopFrame(real);
}
$('fps').hidden=!sv.set.fps;
/* rubber edges, everywhere something scrolls */
Stretch.setMode(()=>sv.set.edge);
const kids=(e,q)=>[...e.querySelectorAll(q)],LS=$('list'),wideUI=()=>W>=900;
Stretch.area($('home'),{when:()=>!wideUI(),items:()=>[$('title'),$('go'),$('free'),$('bk1'),$('gear'),LS,$('lh'),$('parts'),$('chs'),...kids($('grid'),'.tile'),$('films')],parent:e=>e!==LS&&LS.contains(e)?LS:null,still:e=>e===LS,feel:wet('list')});
Stretch.area(LS,{when:wideUI,items:()=>[$('lh'),$('parts'),$('chs'),...kids($('grid'),'.tile'),$('films')]});
setA=Stretch.area(setIn,{items:()=>kids(setIn,'h3,.seg,.sl,.sw,#pv,.rst,#sdb,#svb,#svx,#bpb').filter(e=>e.offsetWidth&&(e.id==='bpb'||!e.closest('#bpb'))),feel:wet('set')});
const shopIn=$('shg').parentElement;Stretch.area(shopIn,{items:()=>[...$('shg').children],feel:wet('shop')});
const demoEdge=()=>{setA.settle();setA.kick(-1900,-1)}; // choosing a style shows it right away
for(const f of['600 40px Fredoka','700 40px Fredoka'])document.fonts?.load(f,'A1');for(const f of['400 40px Mitr','600 40px Mitr'])document.fonts?.load(f,'ก');
/* now playing: a small card slides in when the song changes */
let npT;Music.setup(sv.set,t=>{const e=$('np');e.classList.toggle('w95',!t.art);e.innerHTML=t.art?`<span class="cov"><img src="${t.art}" alt=""></span><i></i><i></i><i></i>`:'';const b=document.createElement('b'),s=document.createElement('span');b.textContent=t.name;s.textContent=t.by;if(t.art)e.append(b,s);else if(Desk.on){const q=Desk.tag(t.name+' - '+t.by);q.setAttribute('role','img');q.setAttribute('aria-label',t.name+' - '+t.by);e.append(q)}else return;e.classList.add('in');clearTimeout(npT);npT=setTimeout(()=>e.classList.remove('in'),3600)});
for(const t of['pointerup','touchend','click','keydown'])document.addEventListener(t,()=>{if(!Music.playing)wake()},{passive:true});
/* pointing at a level plays it live in the hero, in its own colours */
let peekT,peeking=false;const hero=$('hero');
function peek(i){clearTimeout(peekT);peekT=setTimeout(()=>{if(st!=='demo'||wiping)return;const l=i>=0?LV[i]:null;if(!l&&!peeking)return;peeking=!!l;const c=(l||LV[at(sv.last)]).c;tgt=c.map(hex);
  if(l){hero.style.cssText=`--bg:${c[0]};--ink:${c[1]};--acc:${c[2]};--on:${onAcc(c)}`}else hero.style.cssText='';begin(l||LV[at(sv.last)],'demo');camPop()},i>=0?110:320)}
const camPop=()=>{cam.s*=.8;kick.vy-=60};
Hover.setup({on:()=>sv.set.hov&&!wiping,snd:r=>{if(AC)play('tick',.09,r)},enter:peek,leave:()=>peek(-1)});Hover.strings();
size();home();
if(calm||!sv.set.intro||window.NOINTRO){Intro.drop();scramble()}
else{const bar=document.querySelector('meta[name=theme-color]'),H1=$('title'),HM=$('home'),c=LV[at(sv.last)].c;H1.setAttribute('aria-label',H1.textContent);H1.style.visibility='hidden';HM.inert=true;bar.content='#0f0c0b';
  Intro.start({W,H,c,F:sv.set,audio:()=>AC,out:()=>Music.sfx,vol:()=>sv.set.mute?0:sv.set.vol*1.05,wake,
    reveal(){theme(c);begin(LV[at(sv.last)],'demo');enter('grid');enter('hero');slosh('list');camPop()},
    done(){H1.style.visibility='';HM.inert=false;wake()}})}
requestAnimationFrame(loop);setTimeout(()=>Warp.make(),1500);
/* ---------- where the save lives: save.js does the work, this shows it ---------- */
{let last='',tt;
const ago=()=>{const m=Math.floor((Date.now()-Cloud.at)/60000),en=LANG==='en';return m<1?(en?'just now':'เมื่อสักครู่'):m<60?(en?`${m} min ago`:`${m} นาทีที่แล้ว`):new Date(Cloud.at).toLocaleString(en?'en-GB':'th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};
const inClaude=!!window.claude,T={ok:inClaude?'เซฟในบัญชีแล้ว':'เซฟใน Cloud Save แล้ว',setup:'Cloud Save ยังตั้งค่าไม่ครบ',broken:'เปิดเซฟบนคลาวด์ไม่ได้',busy:'กำลังเซฟ',link:inClaude?'กำลังเชื่อมกับบัญชี':'กำลังเชื่อม Cloud Save',wait:'เซฟในเครื่องไว้ก่อน',local:'เซฟในเครื่องนี้แล้ว',none:'เบราว์เซอร์นี้ไม่ยอมให้เซฟ'};
const draw=()=>{const s=Cloud.state==='local'&&!kept?'none':Cloud.state,en=LANG==='en',n=Object.keys(sv.done).length,box=$('svb');box.dataset.s=s;
  const a=say(T[s]),b=s==='wait'?say(inClaude?'ต่อเน็ตได้เมื่อไร จะส่งขึ้นบัญชีเอง':'ต่อเน็ตได้เมื่อไร จะส่งขึ้นคลาวด์เอง'):s==='setup'||s==='broken'?say('ตอนนี้เซฟในเครื่องนี้ให้อยู่'):s==='none'?say('ปิดโหมดส่วนตัวแล้วลองใหม่'):(en?`${n} of ${LV.length} levels, ${sv.coins||0} coins`:`ผ่าน ${n} จาก ${LV.length} ด่าน ${sv.coins||0} เหรียญ`)+(s==='ok'&&Cloud.at?', '+ago():'');
  if(last===a+b)return;last=a+b;$('svn').textContent=a;$('svm').textContent=b;$('svt').hidden=!Cloud.linked;btns()};
$('svt').onclick=()=>{Cloud.now();window.tickSnd?.(1)};setInterval(()=>{if(!$('set').hidden)draw()},1500);
/* only what the game knows may come in, whoever wrote it: a pasted code is a stranger until it has been through here */
const PICK={pre:['',...Object.keys(PRE)],edge:['mix','split','whole'],focus:['even','music','fx'],viz:['bars','solid','off'],bnc:['soft','note'],track:['all',...Music.TR.map(t=>t.id)]};
function clean(d){d=d&&typeof d==='object'?d:{};const o={},I=(v,a,b)=>Number.isFinite(+v)&&typeof v!=='object'?clamp(Math.round(+v),a,b):a,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},arr=v=>Array.isArray(v)?v:[],hx=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
  o.done={};o.big={};for(const l of LV){if(obj(d.done)[l.id])o.done[l.id]=1;const g=I(obj(d.big)[l.id]||0,0,7);if(g)o.big[l.id]=g}
  o.own={};for(const T of'ST')for(const q of Skins[T])if(obj(d.own)[T+q.id])o.own[T+q.id]=1;const ok=(T,id,z)=>{const q=Skins[T].find(q=>q.id===id);return q&&(!q.p||o.own[T+id])?id:z};
  o.coins=I(d.coins||0,0,999999);o.skin=ok('S',d.skin,'ball');o.trail=ok('T',d.trail,'ribbon');o.last=LV.some(l=>l.id===d.last)?d.last:LV[0].id;o.ch=I(d.ch||0,0,CH.length-1);
  o.seen={};for(let i=0;i<CH.length;i++)if(obj(d.seen)[i])o.seen[i]=1;for(let i=0;i<9;i++)if(obj(d.reel)[i])(o.reel=o.reel||{})[i]=1;for(const k of['tale','tale2','tale3','tale4','boss3','boss4','pow','hi','core','book','duo'])if(d[k])o[k]=1;if(d.talk)o.talk=I(d.talk,1,2);if(d.deep)o.deep=I(d.deep,0,9999);if(d.desk)o.desk=I(d.desk,0,9999);if(d.page)o.page=I(d.page,0,999);if(d.t)o.t=I(d.t,0,Date.now());
  o.marks=arr(d.marks).slice(0,64).map(v=>I(v,0,99));o.zone=[0,1,2,3].map(i=>{const v=arr(d.zone)[i];return v==null?null:clamp(I(v,0,11),PARTS[i].from,PARTS[i].to-1)});if(hx(d.tint))o.tint=d.tint;o.tints=arr(d.tints).filter(hx).slice(0,5);
  o.set={};const S=obj(d.set);for(const k in SET0){const v=S[k],z=SET0[k];if(['ui','q','lq','fps','lang'].includes(k)||typeof v!==typeof z)continue;if(typeof z==='number'){if(Number.isFinite(v))o.set[k]=clamp(v,k==='sens'?.5:0,k==='mus'||k==='vol'||k==='dim'?1:2)}else if(typeof z==='boolean')o.set[k]=v;else if(PICK[k]&&PICK[k].includes(v))o.set[k]=v}return o}
/* buttons under the card, and the sheet they open */
const box=$('svd'),ta=$('svi'),BK='zz.bak';let got=null,mode='';
const cell=(k,t)=>`<button data-k="${k}">${say(t)}</button>`;let shownB='';
function btns(){const c=CloudSave.usable,k=c&&CloudSave.key;let bak=null;try{bak=sessionStorage.getItem(BK)}catch{}const h=cell('out','คัดลอกโค้ดเซฟ')+cell('in','ใส่โค้ดเซฟ')+(bak?cell('undo','ย้อนก่อนใส่โค้ด'):'')+(c?k?cell('key','กุญแจของฉัน')+cell('leave','เลิกเชื่อมเครื่องนี้'):cell('new','เปิด Cloud Save')+cell('join','มีกุญแจอยู่แล้ว'):'');if(h!==shownB)$('svx').innerHTML=shownB=h}
const SAY={out:['โค้ดเซฟ','เอาไปวางในเกมอีกที่ได้เลย ในโค้ดมีแค่ความคืบหน้ากับตั้งค่า ไม่มีชื่อ บัญชี หรือรหัสผ่าน'],in:['ใส่โค้ดเซฟ','วางโค้ดที่คัดลอกมา เป็นการคัดลอกครั้งเดียว สองที่จะไม่เชื่อมกัน'],key:['กุญแจ Cloud Save','เก็บไว้ในที่ปลอดภัย ใส่กุญแจนี้ในเครื่องอื่นเพื่อเล่นต่อ ใครมีกุญแจก็เปิดเซฟนี้ได้ และถ้าหายจะกู้คืนไม่ได้'],join:['ใส่กุญแจ Cloud Save','เซฟในเครื่องนี้จะรวมกับเซฟบนคลาวด์']};
function sheet(m,v=''){mode=m;got=null;box.dataset.m=m;$('svh').textContent=say(SAY[m][0]);$('svp2').textContent=say(SAY[m][1]);ta.value=v;ta.readOnly=m==='out'||m==='key';ta.rows=m==='out'||m==='in'?4:1;ta.placeholder=m==='in'?'EB1.':m==='join'?'EB-XXXX-XXXX-XXXX-XXXX-XXXX':'';note('');
  $('sva').innerHTML=(m==='in'?`<button class="solid" data-a="add" disabled>${say('รวมกับเซฟนี้')}</button><button class="line" data-a="swap" disabled>${say('ใช้แทนเซฟนี้')}</button>`:`<button class="solid" data-a="${m==='join'?'join':'copy'}">${say(m==='join'?'เชื่อม':'คัดลอก')}</button>`)+`<button class="line" data-a="x">${say('ปิดหน้านี้')}</button>`;box.hidden=false;if(!ta.readOnly)ta.focus();else $('sva').firstChild.focus()}
const note=(s,bad)=>{$('svq').textContent=s;$('svq').className=bad?'bad':''},shut=()=>{box.hidden=true;ta.value='';got=null;shownB='';btns();draw()};
const tell=(s)=>{const e=$('svp');e.textContent=say(s);e.hidden=false;clearTimeout(tt);requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('in')));tt=setTimeout(()=>{e.classList.remove('in');setTimeout(()=>e.hidden=true,500)},2800)};
async function copyIt(){let ok=false;try{await navigator.clipboard.writeText(ta.value);ok=true}catch{ta.focus();ta.setSelectionRange(0,ta.value.length);try{ok=document.execCommand('copy')}catch{}}note(say(ok?'คัดลอกแล้ว':'แตะค้างที่โค้ดแล้วเลือกคัดลอก'))}
ta.oninput=async()=>{if(mode!=='in')return;const v=ta.value,o=v.trim()?await SaveCode.read(v):null;if(v!==ta.value)return;got=o&&clean(o);for(const b of $('sva').querySelectorAll('[data-a=add],[data-a=swap]'))b.disabled=!got;
  if(!v.trim())note('');else if(!got)note(say('โค้ดไม่ครบหรือไม่ถูกต้อง ลองคัดลอกใหม่ทั้งหมด'),true);else{const n=Object.keys(got.done).length;note(LANG==='en'?`This save: ${n} levels, ${got.coins} coins`:`เซฟนี้ผ่าน ${n} ด่าน มี ${got.coins} เหรียญ`)}};
$('sva').onclick=async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;if(a==='x')shut();else if(a==='copy')copyIt();else if(a==='join'){if(!CloudSave.use(ta.value))return note(say('กุญแจไม่ถูกต้อง ต้องมี 20 ตัวหลัง EB'),true);Cloud.join(true);shut()}
  else if(got){try{sessionStorage.setItem(BK,JSON.stringify(Cloud.pack()))}catch{}Cloud.bring(got,a==='swap');shut();tell('ใส่เซฟแล้ว')}};
$('svx').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;window.tickSnd?.(1);if(k==='out')sheet('out',await SaveCode.make(clean(Cloud.pack())));else if(k==='in'||k==='join')sheet(k);else if(k==='key')sheet('key',CloudSave.key);else if(k==='new'){sheet('key',CloudSave.make());Cloud.join(true)}
  else if(k==='leave'){if(b.dataset.sure){CloudSave.forget();Cloud.leave();shownB='';btns()}else{b.dataset.sure=1;b.textContent=say('จดกุญแจไว้แล้ว เลิกเลย');shownB='?';setTimeout(()=>btns(),4000)}}
  else if(k==='undo'){try{const o=JSON.parse(sessionStorage.getItem(BK));sessionStorage.removeItem(BK);if(o){Cloud.bring(clean(o),true);tell('ย้อนกลับแล้ว')}}catch{}shownB='';btns()}};
box.onclick=e=>{if(e.target===box)shut()};box.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')shut()};
Cloud.setup({get:()=>sv,clean,put(d,first){
  const keep={};for(const k of['ui','q','fps','lang'])keep[k]=sv.set[k];const S=sv.set,more=Object.keys(d.done||{}).length>Object.keys(sv.done).length||(d.coins||0)>(sv.coins||0);
  for(const k in sv)if(k!=='set')delete sv[k];const set=d.set;delete d.set;Object.assign(sv,{done:{},big:{},own:{},coins:0,skin:'ball',trail:'ribbon',last:LV[0].id,ch:0},d);Object.assign(S,SET0,set,keep);
  try{localStorage.setItem('zz.v1',JSON.stringify(sv))}catch{}
  if(SK)SK.forEach(k=>k.sync());$('bk1').classList.toggle('nw',!sv.book);
  if(!$('home').hidden&&st==='demo'){if(Intro.on||wiping||!$('set').hidden||!$('shop').hidden){homeText();grid()}else home()}
  if(first&&more)tell(inClaude?'โหลดเซฟจากบัญชีแล้ว':'โหลดเซฟจากคลาวด์แล้ว')
}},draw)}

/* the way into the cutting room (studio.js): a button for the one who makes the game, in the copy inside Claude. Elsewhere the address with #studio at the end */$('cutr').hidden=!window.claude;$('cutr').onclick=()=>{save();try{sessionStorage.setItem('zz.studio','1')}catch{location.hash='studio'}location.reload()};
/* the cutting room works on the running game itself (clips.js) */if(window.CLIP)CLIP.link({get L(){return L},set L(v){L=v},get cfg(){return cfg},set cfg(v){cfg=v},get lv(){return lv},set lv(v){lv=v},get st(){return st},set st(v){st=v},get ball(){return ball},set ball(v){ball=v},get wt(){return wt},set wt(v){wt=v},get paused(){return paused},set paused(v){paused=v},get deaths(){return deaths},set deaths(v){deaths=v},get front(){return front},set front(v){front=v},get dead(){return dead},set dead(v){dead=v},get cp(){return cp},set cp(v){cp=v},get moved(){return moved},set moved(v){moved=v},get aim(){return aim},set aim(v){aim=v},get cam(){return cam},set cam(v){cam=v},get col(){return col},set col(v){col=v},get tgt(){return tgt},set tgt(v){tgt=v},get sim(){return sim},set sim(v){sim=v},get vx(){return vx},set vx(v){vx=v},get jr(){return jr},set jr(v){jr=v},get pops(){return pops},set pops(v){pops=v},get gemsGot(){return gemsGot},set gemsGot(v){gemsGot=v},get time(){return time},set time(v){time=v},get deep(){return deep},set deep(v){deep=v},get kick(){return kick},set kick(v){kick=v},get hueK(){return hueK},set hueK(v){hueK=v},get overT(){return overT},set overT(v){overT=v},get wiping(){return wiping},set wiping(v){wiping=v},get bits(){return bits},set bits(v){bits=v},get waves(){return waves},set waves(v){waves=v},get runCoins(){return runCoins},set runCoins(v){runCoins=v},get sv(){return sv},get fate(){return fate},get W(){return W},get H(){return H},get D(){return D},get x(){return x},get cv(){return cv},get pilot(){return pilot},get Bot(){return Bot},get dust(){return dust},get playLevel(){return playLevel},get playDeep(){return playDeep},get begin(){return begin},get theme(){return theme},get home(){return home},get goHome(){return goHome},get kill(){return kill},get respawn(){return respawn},get openDoor(){return openDoor},get clearLine(){return clearLine},get view(){return view},get size(){return size},get css(){return css},get hex(){return hex},get blendc(){return blendc},get arriveAt(){return arriveAt},get hud(){return hud},get hudText(){return hudText},get impBox(){return impBox},get starBox(){return starBox},get eyeBox(){return eyeBox},get taleEnv(){return taleEnv},get toTown(){return toTown},get inside(){return inside},get showRes(){return showRes},get wave(){return wave},get burst(){return burst},get wipe(){return wipe},get fly(){return fly},get desktop(){return desktop},get mkBall(){return mkBall},get Forge(){return Forge},get FX(){return FX},get SD(){return SD},get calm(){return calm},get LANG(){return LANG},get fpos(){return fpos},shoot,brake,step1:step});
window.EB={book:at=>openBook({currentTarget:$('bk1')},at),core(){const i=Star.item;if(i){ball.x=i.x;ball.y=i.y;ball.vx=ball.vy=0}return i},faceNow:()=>({...FC}),eye(i,seed){fate[i]=EyE.level(LV[i],i,seed);playLevel(i)},prove(i,seed,lag=0,max=14000){const l=EyE.level(LV[i],i,seed);sim=true;const S=FX;FX=SD;let f=0,wait=0;try{lv=i;begin(l,'play');pilot.stuck=pilot.fail=0;pilot.go=null;for(;f<max&&st==='play'&&!pilot.stuck;f++){const go=pilot.go;tick(1/60,1/60);if(wait>0){wait-=1/60;ball.vx=ball.vy=0}else{pilot.think();if(go&&pilot.go!==go){wait=lag*(.5+Math.random());if(wait){pilot.go=null;ball.vx=ball.vy=0}}}}}catch(e){console.log(e.stack)}FX=S;sim=false;const r=[st,deaths,Math.round(f/60),lastHit,Math.round(EyE.dbg.F),L.F.line.at(-1)[2]|0];return r},LV,playLevel,playDeep,film:c=>{Cine.start(c,{W,H,...cineA,calm,F:sv.set,name:say(CH[c]),next:say(LV[c*6].name)},()=>Cine.stop())},dbg:()=>({ball,L,st,deaths,gemsGot,front,leg:pilot.leg,cam,deep,time}),auto(on){EB.robot=on;pilot.go=null;pilot.path=null;pilot.leg=0},set(k,v){if(k==='ball')Object.assign(ball,v);else sv[k]=v},go:l=>{begin(l||cfg,'play')},shop:openShop,fpos,home,stop:()=>Cine.stop(),mood:null};
}
