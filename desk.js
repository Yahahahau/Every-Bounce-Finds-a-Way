/* FINDAWAY.EXE: now and then the way to the next level does not lead over the map but across an old desktop.
   EyE has put the ball into a window. The ball cannot leave it, but it can throw itself at the frame, and the window slides where it is hit.
     push      a shot carries a charge, split over the two directions; the side that is hit takes its half and the window slides, always as far as the dotted outline shows
     harm      the three buttons of the title bar are the lives: _ then □ then X. When X is gone the program hangs, the machine goes down, and it all starts again from the last floppy disk
     things    pop   a wall of error messages, only the one with the blue title still answers      load  a copy that opens the way at 100%
               mine  a field with flags      bin  pulls everything in      lag  the window sticks and leaves copies of itself      hand  EyE's own mouse pointer
   Four sheets lie on top of each other: A the world and C what flies over it, both small and enlarged by whole numbers; B the ball, sharp, exactly as in the maze; D what is fixed to the screen.
   The way is worked out as u (forwards) and v (across): forwards is right on a wide screen and up on a tall one. */
const Desk=(()=>{
const TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sg=(t,a,b)=>cl((t-a)/(b-a),0,1),sm=u=>u*u*(3-2*u),out=u=>1-(1-u)**3,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0];
const TB=28,K=2.35,FAR=292,mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c},R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
const FACE='#c0c0c0',TEAL='#008080';
let on=false,open=false,E=null,box=null,A,B,C,D,a,b_,c,d,W=0,H=0,z=1,lw=0,lh=0,TH=TB,V=0,U=0,land=true,WW=158,WH=88,st='',t=0,T=0,tick=0,seed=1,rand=Math.random,kinds=[];
let w,ball,aim=null,start=null,pid=null,notch=0,hp=3,inv=0,crashes=0,harm=0,segs=[],solids=[],mines=[],bins=[],lags=[],hands=[],icons=[],coins=[],disks=[],bits=[],zooms=[],cp=null,goal,home0,cam={x:0,y:0},quake=0,shock=null,say_=null,seen={},menu=null,arcs=[],got=0,mini0,mini1,peek,ghost=null,k=null,k0=0,task=[],hurtAt='',pw,pwg,tmp,tmpg,hold=null,bestU=0,far=0,nag=0,dream=null;
const CW=()=>WW-6,CH=()=>WH-25,BRR=11;

/* ---------- letters, and small pictures: everything is on or off, nothing between ---------- */
const TC=new Map(),TH_=/[\u0E00-\u0E7F]/,fnt=(s,b)=>TH_.test(s)?`${b?600:500} 14px Mitr,sans-serif`:Win.fnt(b);
function letters(s,col='#000000',b=0){const key=s+'|'+col+b+Win.ready;let q=TC.get(key);if(q)return q;const m=tmpg||mk(1,1).getContext('2d');m.font=fnt(s,b);const w=Math.ceil(m.measureText(s).width)+3,e=mk(w,24),g=e.getContext('2d',{willReadFrequently:true});g.font=fnt(s,b);g.fillStyle=col;g.fillText(s,1,16);const im=g.getImageData(0,0,w,24),D=im.data;for(let i=3;i<D.length;i+=4)D[i]=D[i]>108?255:0;g.putImageData(im,0,0);q=e;if(TC.size>260)TC.delete(TC.keys().next().value);TC.set(key,q);return q}
const txt=(g,s,x,y,col,b)=>{const q=letters(s,col,b);g.drawImage(q,(x|0)-1,(y|0)-16);return q.width-3},wide=(s,b)=>letters(s,'#000000',b).width-3;
const fit=(s,m,b)=>{if(wide(s,b)<=m)return s;while(s.length>1&&wide(s+'...',b)>m)s=s.slice(0,-1);return s+'...'};
function pix(w,h,f,line){const e=mk(w,h),g=e.getContext('2d',{willReadFrequently:true});f(g);const im=g.getImageData(0,0,w,h),D=im.data;for(let i=3;i<D.length;i+=4)D[i]=D[i]>120?255:0;if(line){const S=D.slice(),L=line,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&S[(y*w+x)*4+3];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1))){const i=(y*w+x)*4;D[i]=L[0];D[i+1]=L[1];D[i+2]=L[2];D[i+3]=255}}g.putImageData(im,0,0);return e}
const P={},pic=(n,f)=>P[n]||(P[n]=f());
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()},disc=(g,c,x,y,r,q=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,q,0,0,TAU);g.fill()};
/* what lies about on a desktop. All of these are drawn for this game */
const ART={
folder:g=>{poly(g,'#808000',2,8,5,5,13,5,16,8,30,8,30,27,2,27);R(g,'#ffff80',3,9,26,17);R(g,'#ffe04a',4,10,25,16);R(g,'#ffffc8',3,9,26,1);R(g,'#000000',3,27,28,1);R(g,'#000000',30,9,1,19)},
sheet:g=>{poly(g,'#000000',6,2,21,2,27,8,27,30,6,30);poly(g,'#ffffff',7,3,20,3,26,9,26,29,7,29);poly(g,'#c0c0c0',20,3,26,9,20,9);R(g,'#000000',20,9,7,1);R(g,'#000000',20,3,1,6)},
txt:g=>{ART.sheet(g);for(let i=0;i<7;i++)R(g,i%3?'#808080':'#000080',10,12+i*2.4,[13,11,13,8,12,13,6][i],1)},
wav:g=>{ART.sheet(g);R(g,'#800080',17,12,2,12);R(g,'#800080',17,12,6,2);disc(g,'#800080',15.5,24,3,2.4)},
ini:g=>{ART.sheet(g);disc(g,'#808080',16.5,19,6);disc(g,'#ffffff',16.5,19,2.4);for(let i=0;i<8;i++){const a=i/8*TAU;R(g,'#808080',16.5+Math.cos(a)*7-1,19+Math.sin(a)*7-1,2,2)}},
bmp:g=>{ART.sheet(g);R(g,'#ff8080',9,12,15,6);R(g,'#ffff00',9,16,15,4);R(g,'#008000',9,20,15,6);disc(g,'#ffffff',19,15,2)},
pc:g=>{R(g,'#000000',3,3,26,21);R(g,FACE,4,4,24,19);R(g,'#ffffff',4,4,24,1);R(g,'#ffffff',4,4,1,19);R(g,'#000000',7,7,18,13);R(g,TEAL,8,8,16,11);disc(g,E.next.c[2],16,13.5,4);R(g,'#000000',14,12,1,2);R(g,'#000000',17,12,1,2);R(g,'#000000',1,25,30,5);R(g,FACE,2,26,28,3);R(g,'#00ff00',24,27,3,1)},
eye:g=>{disc(g,'#000000',16,16,14,11);disc(g,'#ffffff',16,16,10,7.5);disc(g,'#000000',16,16,4.6,6)},
blue:g=>{R(g,'#ffffff',1,1,30,30);Blue.figure({...Blue.POSE,eye:'^',R:'hi'},(x,y,q)=>R(g,q==='k'?'#000000':q==='b'?'#3a5fff':'#ffffff',16+x,28-y,1,1))},
disk:g=>{poly(g,'#000000',2,2,27,2,30,5,30,30,2,30);poly(g,'#1a2f9c',3,3,26,3,29,6,29,29,3,29);R(g,'#c0c0c0',9,3,14,9);R(g,'#1a2f9c',18,4,3,7);R(g,'#ffffff',7,16,18,13);R(g,'#ff5468',7,16,18,2);R(g,'#808080',9,21,14,1);R(g,'#808080',9,24,14,1)}};
const art=n=>pic('i'+n,()=>pix(32,32,ART[n]));
const binPic=full=>pic('bin'+full,()=>pix(46,54,g=>{if(full){poly(g,'#ffffff',8,12,16,1,24,10);poly(g,'#e8e8e8',20,12,30,3,38,13);R(g,'#808080',14,7,5,1);R(g,'#808080',27,8,5,1)}poly(g,'#000000',2,11,44,11,38,53,8,53);poly(g,'#a8b4b4',4,13,42,13,37,51,9,51);for(let i=0;i<6;i++)poly(g,'#5c6a6a',8+i*6,13,10+i*6,13,12+i*4.4,51,11+i*4.4,51);for(let i=0;i<4;i++)R(g,'#d8e4e4',6+i,20+i*8,34-i*2,1);R(g,'#000000',1,9,44,5);R(g,'#ffffff',2,10,42,1);R(g,FACE,2,11,42,2);/* the way round: three small arrows */for(let i=0;i<3;i++){const q=i/3*TAU-.5,X=23+Math.cos(q)*7,Y=33+Math.sin(q)*7;poly(g,'#006400',X+Math.cos(q+1.6)*5,Y+Math.sin(q+1.6)*5,X+Math.cos(q-.4)*4,Y+Math.sin(q-.4)*4,X+Math.cos(q+3.4)*4,Y+Math.sin(q+3.4)*4)}}));
/* EyE's pointer: 0 open, 1 pressing, 2 hurt */
const arrow=m=>pic('arr'+m,()=>pix(30,42,g=>{poly(g,'#000000',2,2,2,34,9.5,27.5,15,40,21,37,15.5,25.5,26,25.5);disc(g,'#ffffff',9.5,18.5,5,m===1?2:4.6);if(m===2){for(let i=0;i<5;i++){R(g,'#ff2040',7+i,16+i,1,1);R(g,'#ff2040',11-i,16+i,1,1)}}else disc(g,'#ff2040',10,18.8,1.9,m===1?1.4:2.6)},[255,255,255]));
const glassPic=n=>pic('hg'+n,()=>pix(16,24,g=>{R(g,'#000000',1,1,14,3);R(g,'#000000',1,20,14,3);poly(g,'#ffffff',3,4,13,4,8.6,12,13,20,3,20,7.4,12);R(g,'#c0a000',5,19-n*1.6,6,1+n*1.6);if(n<3)R(g,'#c0a000',5,5+n,6,3-n);R(g,'#c0a000',8,9,1,10)},[0,0,0]));
const coinPic=n=>pic('co'+n,()=>pix(16,16,g=>{const q=Math.max(1.1,Math.abs(Math.cos(n/12*Math.PI*2))*6.6);disc(g,'#7a4a00',8,8,q+1,7.6);disc(g,'#ffd23f',8,8,q,6.6);if(q>3){disc(g,'#e09a10',8,8,q*.62,4.2);disc(g,'#ffd23f',8,8,q*.4,3)}}));
const hung=s=>s+' '+E.say('(ไม่ตอบสนอง)');
/* a box of any size with a title, the same metal as win.js. o: title dead icon text btn down bar pct body */
const DC=new Map();
function dlg(w,h,o){const key=[w,h,o.title,o.dead,o.icon,o.text,o.btn,o.down,o.pct,Win.ready].join('|');let q=DC.get(key);if(q)return q;q=mk(w,h);const g=q.getContext('2d');R(g,FACE,0,0,w,h);Win.edge(g,0,0,w,h);strip(g,3,3,w-6,o.title,o.dead,'x');
  if(o.dead)R(g,'#ffffff',3,22,w-6,h-25);else{let y=27;if(o.icon)Win.icon(g,o.icon,9,y,h>92?28:20);const x=o.icon?(h>92?45:36):10,L=[];let l='';for(const s of(o.text||'').split(' ')){const n=l?l+' '+s:s;if(l&&wide(n)>w-x-8){L.push(l);l=s}else l=n}if(l)L.push(l);const m=Math.min(L.length,Math.max(1,Math.floor((h-(o.btn?58:34))/13)));for(let i=0;i<m;i++)txt(g,L[i],x,y+11+i*13,'#000000');
    if(o.pct!==undefined){const by=h-48,W=w-20;R(g,'#ffffff',10,by,W,15);R(g,FACE,11,by+1,W-2,13);Win.edge(g,10,by,W,15,1);const n=Math.floor((W-6)/9);for(let i=0;i<Math.round(n*o.pct/100);i++)R(g,'#000080',13+i*9,by+3,7,9);const s=o.pct+'%';txt(g,s,w/2-wide(s)/2,h-14,'#000000')}
    if(o.btn){const bw=Math.max(62,wide(o.btn)+20),X=Math.round((w-bw)/2),Y=h-31;Win.push(g,o.btn,X,Y,bw,!o.down);if(o.down){Win.edge(g,X+1,Y+1,bw-2,21,1)}}}
  if(DC.size>120)DC.delete(DC.keys().next().value);DC.set(key,q);return q}
/* the title bar. have: which of _ o x are still there; lost ones leave a hole with torn wires */
function strip(g,x,y,w,s,dead,have,pressed){const im=g.createLinearGradient(x,0,x+w,0);im.addColorStop(0,dead?'#808080':'#000080');im.addColorStop(1,dead?'#b5b5b5':'#1084d0');g.fillStyle=im;g.fillRect(x,y,w,18);const all=have==='x'?['x']:['_','o','x'],n=all.length;txt(g,fit(s,w-6-n*17-2,1),x+3,y+13,dead?'#dfdfdf':'#ffffff',1);
  all.forEach((q,i)=>{const X=x+w-18-(n-1-i)*16-(i<n-1?2:0);if(have!=='x'&&!have.includes(q)){R(g,'#000000',X,y+2,16,14);R(g,'#ff2040',X+3,y+6,4,1);R(g,'#ff2040',X+7,y+7,1,3);R(g,'#00a0ff',X+9,y+5,1,4);R(g,'#ffe04a',X+11,y+9,3,1);return}btn(g,X,y+2,q,pressed===q)})}
function btn(g,X,Y,q,dn){R(g,FACE,X,Y,16,14);Win.edge(g,X,Y,16,14,dn?1:0);const c='#000000',o=dn?1:0;if(q==='x')for(let i=0;i<7;i++){R(g,c,X+4+i+o,Y+3+i+o,2,1);R(g,c,X+10-i+o,Y+3+i+o,2,1)}else if(q==='o'){R(g,c,X+3+o,Y+2+o,9,2);R(g,c,X+3+o,Y+2+o,1,9);R(g,c,X+11+o,Y+2+o,1,9);R(g,c,X+3+o,Y+10+o,9,1)}else R(g,c,X+4+o,Y+9+o,6,2)}
const btnPic=q=>pic('b'+q,()=>{const e=mk(16,14);btn(e.getContext('2d'),0,0,q);return e});

/* ---------- noises. The broken ones are the recording that EyE uses (glitch.js); the friendly ones are played here, in the manner of an old machine ---------- */
const now=()=>k?E.ac().currentTime-k0+.01:0,S={
 make(){const ac=E.ac();if(!ac||E.vol()<.01){k=null;return}k0=ac.currentTime;k=synth(ac,E.out(),k0,0);k.M.gain.value=E.vol()*.9},
 end(){const q=k;k=null;if(q)setTimeout(()=>{try{q.M.disconnect()}catch{}},4000)},
 click(v=1){if(!k)return;const T=now();k.air(T,.014,.5*v,3800,2200,.001,.02,2);k.air(T+.055,.012,.32*v,2600,1800,.001,.02,2)},
 ding(n=10,v=1){if(!k)return;const T=now();k.bell(n,T,.09*v,0);k.bell(n+12,T,.035*v,0);k.pluck(n-12,T,.14*v,.5)},
 chord(v=1){if(!k)return;const T=now();k.pad([-26,-14,-10,-7,-2],T,.75,.16*v,1500);k.thump(T,.6*v,140);[-2,2,5].forEach((n,i)=>k.pluck(n,T+.012*i,.15*v,.6,(i-1)*.4))},
 disk(n=6,v=1){if(!k)return;let T=now();for(let i=0;i<n;i++){k.air(T,.022,.3*v,rnd(500,1100),rnd(260,500),.001,.03,5);k.slide(rnd(90,150),60,T,.03,.12*v,'square');T+=rnd(.03,.1)}},
 done(){if(!k)return;const T=now();[5,9,12,17].forEach((n,i)=>{k.pluck(n,T+i*.07,.2,.7,(i-1.5)*.3);k.bell(n+12,T+i*.07,.025,0)})},
 save(){if(!k)return;const T=now();S.disk(5,.9);k.pluck(12,T+.2,.16,.4);k.pluck(19,T+.29,.16,.6)},
 boot(){if(!k)return;const T=now();k.pad([-19,-12,-5,0],T,2.4,.1,900);[0,7,12,16,19,24].forEach((n,i)=>k.bell(n,T+.12+i*.13,.05,Math.sin(i*2)*.6));k.swell([-12,-5,0,4],T,T+.8,.05)},
 close(){if(!k)return;const T=now();k.air(T,.12,.24,900,3600,.01,.1);k.slide(320,760,T,.12,.09,'triangle')},
 opens(){if(!k)return;const T=now();k.air(T,.14,.22,3200,800,.01,.1);k.slide(760,340,T,.13,.08,'triangle')},
 rub(v){if(!k)return;const T=now();k.air(T,.1,.1*v,420,260,.01,.02,1.2)},
 tick(p=1){E.play('tick',.2,p)}};
const bad=(v=1)=>{Glitch.play('blast',{d:rnd(.08,.16),v:.42*v,r:rnd(.8,1.7)});Glitch.play('chop',{v:.34*v,r:rnd(.9,1.5),at:.07});if(rnd()<.6)Glitch.stick(rnd(.16,.3),[[rnd(.014,.04),0,rnd(.8,1.4)]],{v:.2*v})};

/* ---------- the way ---------- */
const at=(u,v)=>land?[u,v]:[v,U-u],uOf=(x,y)=>land?x:U-y,vOf=(x,y)=>land?y:x,main=()=>land?WW:WH,cross=()=>land?WH:WW;
const rectAt=(u,v,w,h)=>{const[x,y]=at(u,v);return{x:Math.round(x-w/2),y:Math.round(y-h/2),w:Math.round(w),h:Math.round(h)}};
const MSG=[['EyE.EXE','x','The way is blocked by EyE.','OK'],['Explorer','!','Cannot find the exit.','OK'],['MAZE.DLL','x','Wall error at 0x00C0FFEE.','OK'],['Bounce','!','Too many bounces.','OK'],['KERNEL','x','Illegal bounce.','Close'],['Warning','!','You should not be here.','OK']];
const SEG={
 pop(u){const m=Math.max(2,Math.floor(V/(cross()+(land?18:14)))),s=V/m,live=rand()*m|0,U0=u+120;for(let i=0;i<m;i++){const q=MSG[rand()*MSG.length|0],W=land?158:s-4,H=land?s-4:112,r=rectAt(U0,(i+.5)*s,W,H);solids.push({...r,k:'pop',live:i===live,q,sh:0,dn:0,rx:r.x,ry:r.y,g:0})}return 120+(land?79:56)+50},
 load(u){const m=Math.max(2,Math.floor(V/(cross()+(land?18:14)))),s=V/m,live=rand()*m|0,U0=u+130;for(let i=0;i<m;i++){const W=land?158:s-4,H=land?s-4:112,r=rectAt(U0,(i+.5)*s,W,H);solids.push(i===live?{...r,k:'load',t:rand()*.8,up:1,rx:r.x,ry:r.y,sh:0,f:0}:{...r,k:'pop',live:false,q:MSG[rand()*MSG.length|0],sh:0,dn:0,rx:r.x,ry:r.y,g:0})}return 130+(land?79:56)+50},
 mine(u){const s=18,rows=Math.ceil(V/s),gap=cross()+50,cols=Math.ceil((main()+70)/s)+6,f={k:'mine',u:u+84,s,rows,cols,m:new Map(),r:new Set(),n:new Map(),fl:rand()};let last=null;for(const[c0,q]of[[1,0],[cols-3,1]]){let v;do v=gap/2+4+rand()*(V-gap-8);while(last!==null&&Math.abs(v-last)<Math.min(70,(V-gap)*.45));last=v;(f.way=f.way||[]).push([u+84+(c0+1)*s,v]);for(let j=0;j<rows;j++){const y=(j+.5)*s;if(Math.abs(y-v)<gap/2+s/2)continue;for(let i=0;i<2;i++)if((j+i+q)%2===0||rand()<.16)f.m.set((c0+i)+','+j,1)}}
   for(const id of f.m.keys()){const[i,j]=id.split(',').map(Number);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b){const q=(i+a)+','+(j+b);f.n.set(q,(f.n.get(q)||0)+1)}}mines.push(f);return 84+cols*s+64},
 bin(u){const v=V*(rand()<.5?.23:.77),[x,y]=at(u+190,v);bins.push({x,y,r:146,p:[],s:0,full:1});const[x2,y2]=at(u+430,V-v);bins.push({x:x2,y:y2,r:138,p:[],s:0,full:0});return 540},
 lag(u){const L=430,q=land?{x:u+30,y:0,w:L,h:V}:{x:0,y:U-u-30-L,w:V,h:L};lags.push({...q,g:null,n:0,c:0});for(let i=0;i<2;i++){const W=land?118:112,H=land?92:76,r=rectAt(u+140+i*210,V/2,W,H);solids.push({...r,k:'drift',ph:rand()*TAU,sp:.55+rand()*.25,amp:(V-(land?H:W))/2-4,mid:V/2-(land?H:W)/2,sh:0,q:MSG[rand()*MSG.length|0]})}return L+60},
 hand(u){for(const[a,b]of[[205,.15],[350,.85]]){const W=land?122:112,H=land?92:70,r=rectAt(u+a,b*V,W,H);solids.push({...r,k:'pop',live:false,q:MSG[rand()*MSG.length|0],sh:0,dn:0,rx:r.x,ry:r.y,g:0})}hands.push({u0:u,u1:u+440,s:'wait',t:0,x:0,y:0,rot:0,n:0,f:0});return 470}};
function build(){rand=Tear.rng(seed);solids=[];mines=[];bins=[];lags=[];hands=[];icons=[];coins=[];disks=[];segs=[];bits=[];zooms=[];arcs=[];
  const plan=dry=>{let u=400-(land?0:60);for(const n of kinds){const u0=u;u+=SEG[n](u);if(!dry)segs.push({k:n,u0,u1:u,told:0});else segs.push({k:n,u0,u1:u});u+=70}return u+250};
  U=1;const keep=seed;U=plan(true);for(const q of[solids,mines,bins,lags,hands,segs])q.length=0;rand=Tear.rng(keep);plan(false);
  home0={...rectAt(land?108:92,V/2,land?186:180,land?150:138),title:E.was};goal={...rectAt(U-(land?118:98),V/2,land?196:186,land?158:142),title:E.will};
  segs.forEach((s,i)=>{if(i){const[x,y]=at(s.u0-34,V/2);disks.push({x,y,u:s.u0-34,got:0,t:0})}
    for(let j=0;j<4;j++){const u=mix(s.u0,s.u1,(j+.5)/4)+rnd(-16,16),v=rand()*(V-70)+35,[x,y]=at(u,v),r={x:x-10,y:y-10,w:20,h:20};if(!solids.some(q=>q.k!=='drift'&&hits(q,r,6))&&!bins.some(q=>Math.hypot(q.x-x,q.y-y)<60)&&!(s.k==='mine'&&j%3===0))coins.push({x,y,got:0,ph:rand()*12|0})}});
  const names=['folder','txt','wav','ini','bmp','pc'],lab={folder:['My Maze','Bounces','Old Files'],txt:['README.TXT','WAY.TXT','RUN.TXT'],wav:['BOING.WAV','LOFI.WAV'],ini:['BALL.INI','MAZE.INI'],bmp:['SKY.BMP','STAR.BMP'],pc:['My Computer']};
  const bs=segs.length>1?segs[1]:segs[0];for(let i=0,n=Math.round(U/125);i<n;i++){const kind=i===1?'pc':i%7===5?'eye':names[rand()*5|0],u=60+rand()*(U-200),v=rand()*(V-84)+32,[x,y]=at(u,v),r={x:x-24,y:y-18,w:48,h:46};
    if([...solids,home0,goal].some(q=>hits(q,r,10))||icons.some(q=>hits({x:q.x-24,y:q.y-18,w:48,h:46},r,6))||bins.some(q=>Math.hypot(q.x-x,q.y-y)<70)||mines.some(f=>u>f.u-30&&u<f.u+f.cols*f.s+30)||Math.abs(u-(land?300:250))<100)continue;icons.push({k:kind,s:kind==='eye'?'EyE':lab[kind][rand()*lab[kind].length|0],x,y,vx:0,vy:0,sel:0})}
  {let x,y,n=0;do{[x,y]=at(mix(bs.u0,bs.u1,.1)-6+n*9,V*(rand()<.5?.2:.8));n++}while(n<30&&solids.some(q=>hits(q,{x:x-20,y:y-20,w:40,h:40},4)));icons.push({k:'blue',s:'BLUE.BAT',x,y,vx:0,vy:0,sel:0,heal:1})}
  for(const l of lags){l.g=mk(l.w,l.h);l.gx=l.g.getContext('2d')}}
const hits=(p,q,m=0)=>p.x<q.x+q.w+m&&p.x+p.w>q.x-m&&p.y<q.y+q.h+m&&p.y+p.h>q.y-m;
function place(u,v=V/2){const[x,y]=at(u,v);w={x:x-WW/2,y:y-WH/2,vx:0,vy:0,ox:0,oy:0};ball={x:CW()/2,y:CH()/2,vx:0,vy:0,qx:0,qy:0,ea:0,eb:0,va:0,vb:0,hit:0,sh:0};far=0;hold=null}

/* ---------- size ---------- */
function size(first){W=E.W();H=E.H();const q=E.dpr();z=Math.max(1,Math.round(Math.min(W,H)*q/392))/q;lw=Math.ceil(W/z);lh=Math.ceil(H/z);TH=TB+Math.ceil(E.foot()/z);const l0=land,v0=V;land=W>=H;V=land?lh-TH:lw;WW=land?158:130;WH=88;
  for(const[e,m]of[[A,2],[C,2],[D,0]]){e.width=lw+m;e.height=lh+m;e.style.width=(lw+m)*z+'px';e.style.height=(lh+m)*z+'px'}for(const g of[a,c,d])g.imageSmoothingEnabled=false;const r=BRR*4.6;B.width=B.height=Math.ceil(r*2*z*Math.min(q,2.5));B.style.width=B.style.height=r*2*z+'px';B.r=r;
  pw=mk(WW,WH);pwg=pw.getContext('2d');tmp=mk(lw+2,lh+2);tmpg=tmp.getContext('2d',{willReadFrequently:true});tmpg.imageSmoothingEnabled=false;
  if(first||l0!==land||v0!==V){mini0=E.mini(E.old,E.c0,176,120);mini1=E.mini(E.maze,E.next.c,186,130);peek=E.mini(E.maze,E.next.c,Math.round(V*2.1),Math.round(V*1.5),1);build();if(!first&&st!=='intro'){const i=Math.max(0,cp?cp.i:0);cp=i?{i,u:segs[i].u0-34}:null;place(cp?cp.u:land?300:250);snapCam()}}}
const viewW=()=>lw,viewH=()=>lh-TH,worldW=()=>land?U:V,worldH=()=>land?V:U;
function camTo(){const x=w.x+WW/2+(land?cl(w.vx*.16,-60,90):0),y=w.y+WH/2+(land?0:cl(w.vy*.16,-90,60));return[cl(x-viewW()*(land?.44:.5),0,Math.max(0,worldW()-viewW())),cl(y-viewH()*(land?.5:.58),0,Math.max(0,worldH()-viewH()))]}
const snapCam=()=>{const[x,y]=camTo();cam.x=x;cam.y=y;if(st==='intro'){if(land)cam.x=0;else cam.y=Math.max(0,worldH()-viewH())}};

/* ---------- physics ---------- */
const power=f=>12+(FAR-12)*f**1.25;
function shoot(dx,dy,f){const l=Math.hypot(dx,dy)||1,x=dx/l,y=dy/l,s=(lagOf()?.8:1);w.vx*=.25;w.vy*=.25;ball.vx=x*(520+520*f);ball.vy=y*(520+520*f);ball.qx=x*power(f)*K*s;ball.qy=y*power(f)*K*s;ball.f=f;const q=Math.atan2(y,x),m=6+10*f;ball.va+=m*Math.cos(2*q);ball.vb+=m*Math.sin(2*q);E.play('spring',.3,.92+.2*f);E.squish(260+500*f,20,pan(),.4,{mat:'soft'});if(say_&&say_.k==='go')say_.t=Math.max(say_.t,say_.d-.6);far++}
const pan=()=>cl(((w.x+WW/2-cam.x)/lw-.5)*1.4,-.8,.8);
function side(ax,s){const V0=ax?ball.vy:ball.vx,v=Math.abs(V0),q=ax?ball.qy:ball.qx;if(v<26){if(ax)ball.vy=0;else ball.vx=0;return}
  if(ax)ball.vy=-V0*.6;else ball.vx=-V0*.6;const m=Math.min(13,v*.02);if(ax){ball.va-=m}else ball.va+=-m;ball.hit=Math.min(1,v/700);
  if(q*s>0){const p=Math.abs(q)/(FAR*K),g=hold&&hold.s==='grab'?.5:1;if(ax){w.vy+=q*g;ball.qy=0;ball.vy*=.55}else{w.vx+=q*g;ball.qx=0;ball.vx*=.55}w[ax?'oy':'ox']=s*Math.min(5,2+p*4);E.squish(240+800*p,24,pan(),.9,{mat:'door'});if(k&&p>.12){const T=now();k.thump(T,.35*p+.1,120);k.air(T+.02,.16+.22*p,.12*p+.03,700,300,.03,.05,.9)}
    if(ax&&s<0&&hold&&hold.s==='grab'&&p>.16)shakeOff()}
  else{if(ax)w.vy+=s*Math.min(9,v*.02);else w.vx+=s*Math.min(9,v*.02);if(v>90)E.squish(120+v*.5,20,pan(),.45,{mat:'soft'})}}
const lagOf=()=>lags.find(l=>hits(l,{x:w.x+WW*.3,y:w.y+WH*.3,w:WW*.4,h:WH*.4}));
function hitBox(s){const p={x:w.x,y:w.y,w:WW,h:WH};if(!hits(p,s))return;const l=p.x+WW-s.x,r=s.x+s.w-p.x,u=p.y+WH-s.y,q=s.y+s.h-p.y,ox=Math.min(l,r),oy=Math.min(u,q);let imp;if(ox<oy){const n=l<r?-1:1;w.x+=n*ox;imp=-w.vx*n;if(imp>0){w.vx=n*imp*.26;ball.vx-=n*imp*.35}bump(s,imp,0,n)}else{const n=u<q?-1:1;w.y+=n*oy;imp=-w.vy*n;if(imp>0){w.vy=n*imp*.26;ball.vy-=n*imp*.35}bump(s,imp,1,n)}}
function bump(s,imp,ax,n){if(imp<18)return;quake=Math.max(quake,Math.min(4,imp/130));if(k&&imp>40){k.thump(now(),Math.min(.6,imp/900),170);k.air(now(),.05,Math.min(.3,imp/1500),1600,500,.002,.05)}
  if(s.k==='pop'){if(s.live){if(imp>75){if(!s.dn){s.dn=.0001;S.click(1.2)}}else{S.ding(10,.8);s.sh=.35}}else{s.sh=.5;s.g=Math.min(9,s.g+1);if(imp>75)S.chord(.6);if(imp>120&&k)Glitch.play('chop',{v:.12,r:1.4})}}else if(s.k==='load'||s.k==='drift'){s.sh=.35;if(imp>75)S.ding(5,.8)}else if(s.k==='edge'&&imp>150)S.ding(3,.5)}
function move(h){const L=lagOf(),kk=K*(L?2.1:1),vx0=w.vx,vy0=w.vy;let held=0;
  if(inv<=0)for(const q of bins){const dx=q.x-(w.x+WW/2),dy=q.y-(w.y+WH/2),r=Math.hypot(dx,dy)||1;if(r<q.r&&st==='play'){const f=330*(1-r/q.r)+60;w.vx+=dx/r*f*h;w.vy+=dy/r*f*h;q.s=1;held=1;if(r<34){swallow(q);return}}}
  const f=Math.exp(-kk*h);w.vx*=f;w.vy*=f;const v=Math.hypot(w.vx,w.vy);if(v>860){w.vx*=860/v;w.vy*=860/v}if(v<3&&!held)w.vx=w.vy=0;w.x+=w.vx*h;w.y+=w.vy*h;
  /* the ball keeps going when the window slows down */ball.vx-=(w.vx-vx0)*.3;ball.vy-=(w.vy-vy0)*.3;ball.x+=ball.vx*h;ball.y+=ball.vy*h;const g=Math.exp(-1.5*h);ball.vx*=g;ball.vy*=g;const X=CW()-BRR,Y=CH()-BRR;
  if(ball.x<BRR){ball.x=BRR;if(ball.vx<0)side(0,-1)}else if(ball.x>X){ball.x=X;if(ball.vx>0)side(0,1)}if(ball.y<BRR){ball.y=BRR;if(ball.vy<0)side(1,-1)}else if(ball.y>Y){ball.y=Y;if(ball.vy>0)side(1,1)}
  if(!ball.vx&&ball.qx||!ball.vy&&ball.qy){if(!ball.vx)ball.qx=0;if(!ball.vy)ball.qy=0}
  for(const s of solids)if(!s.off)hitBox(s);const bx=worldW()-WW,by=worldH()-WH;if(w.x<0){w.x=0;if(w.vx<0){bump({k:'edge'},-w.vx);w.vx*=-.3}}if(w.x>bx){w.x=bx;if(w.vx>0){bump({k:'edge'},w.vx);w.vx*=-.3}}if(w.y<0){w.y=0;if(w.vy<0){bump({k:'edge'},-w.vy);w.vy*=-.3}}if(w.y>by){w.y=by;if(w.vy>0){bump({k:'edge'},w.vy);w.vy*=-.3}}}
/* where the window will come to rest if the ball is let go now */
function guess(dx,dy,f){const l=Math.hypot(dx,dy)||1,D=power(f)*(lagOf()?.8/2.1:1),n=24;let x=w.x+w.vx*.25/K,y=w.y+w.vy*.25/K,ax=1,ay=1,hit=null;for(let i=0;i<n;i++){const X=cl(x+dx/l*D/n*ax,0,worldW()-WW),Y=cl(y+dy/l*D/n*ay,0,worldH()-WH);const s=solids.find(s=>!s.off&&hits(s,{x:X,y,w:WW,h:WH})),q=solids.find(s=>!s.off&&hits(s,{x,y:Y,w:WW,h:WH}));if(s){ax=0;hit=s}else x=X;if(q){ay=0;hit=hit||q}else y=Y}return{x,y,hit}}

/* ---------- harm ---------- */
const LOST=['x','o','_'];
function hurt(kind,nx=0,ny=0){if(inv>0||st!=='play')return;hp--;harm++;inv=1.5;hurtAt=kind;aim=null;w.vx=w.vx*.2+nx*250;w.vy=w.vy*.2+ny*250;quake=9;ball.sh=1;
  const q=LOST[hp],i=['_','o','x'].indexOf(q),X=w.x+WW-21-(2-i)*16-(i<2?2:0)+8,Y=w.y+12;bits.push({p:btnPic(q),x:X,y:Y,vx:rnd(-60,60)+nx*90,vy:-170,g:560,r:0,vr:rnd(-9,9),t:0,d:1.6});for(let j=0;j<12;j++)bits.push({c:any(['#ffffff','#c0c0c0','#1084d0','#000080','#ffe04a']),s:1+(rnd(3)|0),x:X,y:Y,vx:rnd(-150,150),vy:rnd(-190,30),g:420,t:0,d:rnd(.4,.9)});
  bad(1);S.chord(.8);Shatter.hit(any(['skip','loop','crush','rate']),{q:.7,len:.34});jolt(.5,.5+.18*(3-hp));if(hp<=0)down()}
/* the picture is torn for s seconds. q: how badly */
function jolt(s,q){shock={t:0,d:s,q,k:-1}}
function down(){st='down';t=0;crashes++;S.chord(1.2);hold=null;for(const h of hands)h.s='gone';Glitch.stick(1.05,[[.05,0,1],[.032,.35,.9],[.018,.65,.8],[.009,.86,.7]],{v:.42});Shatter.freeze(1.1,true);ghost={x:w.x,y:w.y,n:0,l:[]}}
function swallow(q){if(inv>0)return;st='eat';t=0;hold=q;q.full=1;aim=null;if(k){const T=now();k.air(T,.45,.34,300,2600,.2,.2,1.2);k.slide(420,60,T,.45,.2,'triangle');for(let i=0;i<7;i++)k.air(T+.42+i*.03,.03,.24,rnd(1800,4200),rnd(900,1800),.002,.05,2)}}
function grab(h){h.s='grab';h.t=0;hold=h;S.click(1.4);if(k)k.thump(now(),.5,120);Glitch.play('hum',{d:.25,r:.7,v:.35});quake=4;tell('hand2')}
function shakeOff(){const h=hold;hold=null;h.s='off';h.t=0;h.vx=rnd(-120,120);h.vy=-420;S.ding(17,1.1);Foley.play('hit1',{v:.5,r:1.2});if(k)k.slide(900,240,now(),.4,.1,'square');quake=5;for(let j=0;j<10;j++)bits.push({c:any(['#000000','#ffffff']),s:2,x:h.x+10,y:h.y+14,vx:rnd(-160,160),vy:rnd(-220,20),g:420,t:0,d:.7})}
const TELL={go:'ลากแล้วปล่อย ให้น้องชนขอบ เพื่อดันหน้าต่าง',pop:'ชนแรงๆ ใส่หน้าต่างที่แถบชื่อยังเป็นสีน้ำเงิน',load:'รอให้ครบ 100% แล้วรีบผ่าน',mine:'ธงแดงคือระเบิด อย่าให้หน้าต่างโดน',bin:'ถังขยะดูดหน้าต่าง ยิงสวนแรงๆ',lag:'โซนแลค หน้าต่างจะหนืดและทิ้งเงา',hand:'EyE กำลังจะมาจับหน้าต่าง หลบไป!',hand2:'โดนจับแล้ว! ยิงน้องใส่แถบชื่อให้มันหลุด',save:'เซฟแล้ว ถ้าพังจะเริ่มจากตรงนี้',fix:'Blue ซ่อมหน้าต่างให้แล้ว',skip:'ข้ามได้แล้ว กดปุ่มข้ามที่แถบล่าง',clean:'ไม่พังเลย! ได้โบนัส 10 เหรียญ'};
function tell(n,d=4.6){if(seen[n]>(n==='hand2'?3:n==='save'?0:1))return;seen[n]=(seen[n]||0)+1;say_={k:n,s:E.say(TELL[n]),t:0,d}}

/* ---------- one step ---------- */
function step(real){T+=real;tick=Math.floor(T*12);quake*=Math.exp(-real*7);if(quake<.2)quake=0;inv=Math.max(0,inv-real);ball&&(ball.hit=Math.max(0,ball.hit-real*3.5));if(say_&&(say_.t+=real)>say_.d)say_=null;
  for(const q of bits){q.t+=real;q.x+=q.vx*real;q.y+=q.vy*real;q.vy+=(q.g||0)*real;q.r=(q.r||0)+(q.vr||0)*real}bits=bits.filter(q=>q.t<q.d);for(const q of zooms)q.t+=real;zooms=zooms.filter(q=>q.t<q.d);
  if(ball)for(let s=real;s>0;s-=1/240){const h=Math.min(s,1/240);ball.va+=(-520*ball.ea-17*ball.va)*h;ball.vb+=(-520*ball.eb-17*ball.vb)*h;ball.ea=cl(ball.ea+ball.va*h,-.42,.42);ball.eb=cl(ball.eb+ball.vb*h,-.42,.42)}
  t+=real;
  if(st==='intro'){if(t>=INTRO){st='play';t=0;tell('go',7)}return}
  if(st==='eat'){const q=hold,u=t/.55;if(u<1){w.x+=(q.x-WW/2-w.x)*(1-Math.exp(-real*12));w.y+=(q.y-WH/2-w.y)*(1-Math.exp(-real*12))}else{const[x,y]=at(uOf(q.x,q.y)-q.r-main()/2+12,mix(vOf(q.x,q.y),V/2,.6));zooms.push({p:{x:q.x-10,y:q.y-10,w:20,h:12},q:{x:x-WW/2,y:y-WH/2,w:WW,h:WH},t:0,d:.22});place(uOf(x,y),vOf(x,y));st='play';hold=null;for(let i=0;i<14;i++)bits.push({c:'#ffffff',s:3,x:q.x,y:q.y-18,vx:rnd(-130,130),vy:rnd(-240,-60),g:330,t:0,d:1});S.opens();const m=land?[-1,0]:[0,1];hurt('bin',m[0]*.5,m[1]*.5)}camera(real);return}
  if(st==='down'){fall(real);return}
  if(st==='dock'){dock(real);return}
  if(st!=='play'||menu)return;
  far+=0;nag+=real;const slow=aim?E.slow():1,dt=real*slow,sp=Math.hypot(w.vx,w.vy)+Math.hypot(ball.vx,ball.vy),n=Math.max(1,Math.min(24,Math.ceil(dt*sp/7)));for(let i=0;i<n&&st==='play';i++)move(dt/n);
  w.ox*=Math.exp(-real*16);w.oy*=Math.exp(-real*16);if(st!=='play')return;const me={x:w.x,y:w.y,w:WW,h:WH},u=uOf(w.x+WW/2,w.y+WH/2),v=vOf(w.x+WW/2,w.y+WH/2);bestU=Math.max(bestU,u);
  for(const s of segs)if(!s.told&&u>s.u0-(s.k==='hand'?-20:90)){s.told=1;tell(s.k);if(s.k==='hand')for(const h of hands)if(h.u0===s.u0&&h.s==='wait'){h.s='come';h.t=0;const q=at(u+60,-40);h.x=q[0];h.y=q[1]}}
  things(dt,real,me,u,v);
  for(const q of coins)if(!q.got&&hits({x:q.x-8,y:q.y-8,w:16,h:16},me)){q.got=.0001;got++;E.earn(1);E.chime(got-1)}for(const q of coins)if(q.got)q.got+=real;
  for(const q of disks){if(q.got){q.t+=real;continue}if(u>q.u-6){q.got=1;cp={i:disks.indexOf(q)+1,u:q.u};S.save();tell('save',3);for(let i=0;i<9;i++)bits.push({c:any(['#ffffff','#1a2f9c','#ff5468']),s:2,x:q.x,y:q.y,vx:rnd(-120,120),vy:rnd(-150,20),g:300,t:0,d:.7})}}
  for(const q of icons){if(q.gone)continue;const r={x:q.x-15,y:q.y-15,w:30,h:30};if(hits(r,me)){if(q.heal){q.gone=1;if(hp<3){hp++;S.done();tell('fix',3)}else{E.earn(3);E.chime(4);got+=3}for(let i=0;i<12;i++)bits.push({c:any(['#3a5fff','#ffffff','#7fd8ff']),s:2,x:q.x,y:q.y,vx:rnd(-140,140),vy:rnd(-170,30),g:300,t:0,d:.8});continue}
      const dx=q.x-(w.x+WW/2),dy=q.y-(w.y+WH/2),l=Math.hypot(dx/WW,dy/WH)*100||1,p=Math.max(40,Math.hypot(w.vx,w.vy));if(!q.sel)S.click(.5);q.sel=1.2;q.vx=q.vx*.5+dx/l*p*.9;q.vy=q.vy*.5+dy/l*p*1.1}q.sel=Math.max(0,q.sel-real);const f=Math.exp(-3*dt);q.vx*=f;q.vy*=f;q.x=cl(q.x+q.vx*dt,18,worldW()-18);q.y=cl(q.y+q.vy*dt,18,worldH()-30);for(const s of solids)if(!s.off&&hits(s,{x:q.x-12,y:q.y-12,w:24,h:24})){q.vx*=-.5;q.vy*=-.5;const ex=q.x-(s.x+s.w/2),ey=q.y-(s.y+s.h/2);if(Math.abs(ex)/s.w>Math.abs(ey)/s.h)q.x=s.x+(ex>0?s.w+12:-12);else q.y=s.y+(ey>0?s.h+12:-12)}for(const o of bins)if(Math.hypot(o.x-q.x,o.y-q.y)<120&&!q.heal){const l=Math.hypot(o.x-q.x,o.y-q.y)||1;q.vx+=(o.x-q.x)/l*190*dt;q.vy+=(o.y-q.y)/l*190*dt;if(l<20){q.gone=1;S.rub(2)}}}
  if(crashes||nag>75)tell('skip',5);
  if(Math.hypot(w.x+WW/2-goal.x-goal.w/2,w.y+WH/2-goal.y-goal.h/2)<goal.w*.62){st='dock';t=0;aim=null;S.done();if(!harm){E.earn(10);tell('clean',3)}}
  camera(real)}
function camera(real){const[x,y]=camTo(),q=1-Math.exp(-real*6.5);cam.x+=(x-cam.x)*q;cam.y+=(y-cam.y)*q}
function things(dt,real,me,u,v){
  for(const s of solids){s.sh=Math.max(0,s.sh-real);if(s.k==='pop'&&s.dn&&!s.off){s.dn+=real;if(s.dn>.13){s.off=1;S.close();const q=at(uOf(s.x+s.w/2,s.y+s.h/2),V/2);zooms.push({p:{x:s.x,y:s.y,w:s.w,h:s.h},q:{x:s.x+s.w/2-20,y:s.y+s.h/2-9,w:40,h:18},t:0,d:.24,s:s.q[0]})}}
    else if(s.k==='load'){s.t+=dt;if(s.up){/* it always waits at 99 */const p=s.t/2.3;s.pct=p<.93?Math.floor(p/.93*99):s.t<2.75?99:100;if(s.t>2.95){s.up=0;s.off=1;s.t=0;S.done();zooms.push({p:{x:s.x,y:s.y,w:s.w,h:s.h},q:{x:s.x+s.w/2-20,y:s.y+s.h/2-9,w:40,h:18},t:0,d:.2,s:'Copying...'})}else if(s.pct!==s.last){if((s.pct/11|0)!==(s.last/11|0)&&Math.abs(uOf(s.x+s.w/2,s.y+s.h/2)-u)<420)S.disk(2,.35);s.last=s.pct}}
      else if(s.t>2.9&&!hits(s,me,6)){s.up=1;s.off=0;s.t=0;s.pct=0;S.opens()}}
    else if(s.k==='drift'){s.ph+=dt*s.sp;const q=s.mid+Math.sin(s.ph)*s.amp;if(land)s.y=q;else s.x=q}}
  for(const f of mines){if(u<f.u-WW||u>f.u+f.cols*f.s+WW)continue;for(let i=0;i<f.cols;i++)for(let j=0;j<f.rows;j++){const r=cell(f,i,j);if(!hits(r,me))continue;const id=i+','+j;if(f.m.get(id)===1){if(inv<=0&&hits({x:r.x+4,y:r.y+4,w:r.w-8,h:r.h-8},me)){f.m.set(id,2);const dx=w.x+WW/2-r.x-9,dy=w.y+WH/2-r.y-9,l=Math.hypot(dx,dy)||1;boom(r.x+9,r.y+9);hurt('mine',dx/l,dy/l);return}}else if(!f.r.has(id)){f.r.add(id);if(tick!==f.snd){f.snd=tick;S.tick(1.1+(f.n.get(id)||0)*.18)}}}}
  for(const q of bins){q.s=Math.max(0,q.s-real*2);const near=Math.abs(uOf(q.x,q.y)-u)<420;if(near&&q.p.length<9&&rnd()<real*7){const g=rnd(TAU);q.p.push({a:g,r:q.r*rnd(.8,1),k:rnd()<.5?'#ffffff':'#ffe04a'})}for(const p of q.p){p.r-=dt*(40+(q.r-p.r)*.9);p.a+=dt*(1+90/(p.r+20))}q.p=q.p.filter(p=>p.r>10);if(q.s>.5&&tick%5===0&&q.snd!==tick){q.snd=tick;if(k)k.air(now(),.42,.09,240,700,.2,.1,1.4)}}
  for(const l of lags){const inn=hits(l,me);l.n=inn?1:Math.max(0,l.n-real*.8);if(inn&&Math.hypot(w.vx,w.vy)>14&&tick!==l.c){l.c=tick;l.gx.drawImage(pw,Math.round(w.x-l.x),Math.round(w.y-l.y));if(tick%3===0)S.rub(1.4);if(rnd()<.08)Glitch.play('chop',{v:.1,r:rnd(1.4,2.2)})}else if(!inn&&tick!==l.c){/* the desktop repaints itself in pieces */l.c=tick;for(let i=0;i<9;i++)l.gx.clearRect((rnd(l.w)/32|0)<<5,(rnd(l.h)/16|0)<<4,32*(1+(rnd(4)|0)),16*(1+(rnd(3)|0)))}}
  for(const h of hands)hand(h,dt,real,u)}
function boom(x,y){Foley.play('blast',{v:.8,r:1.25});Foley.play('boom',{v:.55,r:1.3});for(let i=0;i<30;i++){const q=rnd(TAU),s=rnd(50,330);bits.push({c:any(['#000000','#ff0000','#ffff00','#ffffff','#808080']),s:1+(rnd(4)|0),x,y,vx:Math.cos(q)*s,vy:Math.sin(q)*s-60,g:260,t:0,d:rnd(.3,.9)})}bits.push({ring:1,x,y,vx:0,vy:0,t:0,d:.3})}
const cell=(f,i,j)=>{const[x,y]=at(f.u+(i+.5)*f.s,(j+.5)*f.s);return{x:Math.round(x-f.s/2),y:Math.round(y-f.s/2),w:f.s,h:f.s}};
/* EyE's pointer. It aims for the title bar, holds on, pulls the window back; whoever does not shake it off gets X pressed */
function hand(h,dt,real,u){if(h.s==='wait'||h.s==='gone')return;h.t+=dt;const tx=w.x+WW*.36,ty=w.y+9,go=(x,y,q)=>{const e=1-Math.exp(-dt*q);h.x+=(x-h.x)*e;h.y+=(y-h.y)*e};
  if(h.s==='come'){go(tx+Math.sin(T*3)*46,ty+(land?-58:-70)+Math.cos(T*4)*12,3.2);if(u>h.u1+90){h.s='bye';h.t=0}else if(h.t>1.5&&inv<=0){h.s='dive';h.t=0;h.dx=tx+w.vx*.2;h.dy=ty+w.vy*.2;if(k)k.slide(300,1100,now(),.28,.08,'square')}}
  else if(h.s==='dive'){go(h.dx,h.dy,15);if(h.t>.3){if(Math.abs(h.x-tx)<52&&Math.abs(h.y-ty)<24){h.ox=h.x-w.x;h.oy=h.y-w.y;grab(h)}else{h.s='come';h.t=.35;h.n++;S.click(.8);if(h.n>3){h.s='bye';h.t=0}}}}
  else if(h.s==='grab'){const m=land?[-1,0]:[0,1];w.vx+=(m[0]*92-w.vx)*(1-Math.exp(-dt*2.4))*(m[0]?1:.0);w.vy+=(m[1]*92-w.vy)*(1-Math.exp(-dt*2.4))*(m[1]?1:0);h.x=w.x+h.ox+Math.sin(T*31);h.y=w.y+h.oy;if(tick%4===0&&h.snd!==tick){h.snd=tick;S.rub(1.6)}
    if(h.t>3){h.s='press';h.t=0}}
  else if(h.s==='press'){go(w.x+WW-14,w.y+11,14);if(h.t>.3&&!h.p){h.p=1;S.click(1.6)}if(h.t>.42){h.p=0;hold=null;h.s='bye';h.t=0;hurt('hand',0,.4)}}
  else if(h.s==='off'){h.vy+=700*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=dt*9;if(h.t>1.1){h.n++;if(h.n>2||u>h.u1)h.s='gone';else{h.s='come';h.t=-1.2;h.rot=0;const q=at(u+80,-60);h.x=q[0];h.y=q[1]}}}
  else if(h.s==='bye'){h.y-=(160+h.t*500)*dt;h.x+=90*dt;if(h.t>1.2)h.s='gone'}}

/* ---------- the program hangs, the machine goes down, and comes up again ---------- */
const DOWN=[.95,1.42,3.0,3.45,4.05];
function fall(real){
  if(t<DOWN[0]){if(ghost.k!==tick){ghost.k=tick;ghost.n++;const i=ghost.n;ghost.l.push([ghost.x+Math.sin(i*.55)*i*5.5,ghost.y+Math.sin(i*.9)*i*2.6]);if(i%2)jolt(.2,.4+t*.5);if(rnd()<.5)Glitch.play('chop',{v:.3,r:rnd(.7,1.6)})}}
  else if(t<DOWN[1]){if(!ghost.a){ghost.a=1;bad(1.2);Glitch.play('blast',{v:.5,r:.8,to:.3})}}
  else if(t<DOWN[2]){if(!ghost.b){ghost.b=1;shock=null;if(k){const T=now();k.thump(T,.9,90);k.osc('square',58,T,1.5).connect(k.lpf(190)).connect(k.env(T,.01,.07,1.45)).connect(k.M)}}}
  else if(t<DOWN[3]){if(!ghost.c){ghost.c=1;S.disk(8,1)}}
  else if(!ghost.d){ghost.d=1;ghost.l=[];hp=3;inv=2;const i=cp?cp.i:0;for(const s of solids){if(uOf(s.x,s.y)>(cp?cp.u:0)){if(s.k==='pop'){s.off=0;s.dn=0;s.g=0}}}for(const f of mines)for(const[id,q]of f.m)if(q===2)f.m.set(id,1);for(const h of hands)if(h.u0>(cp?cp.u:0)-10){h.s='wait';h.n=0;h.rot=0;h.p=0}for(const s of segs)if(s.u0>(cp?cp.u:0))s.told=0;for(const q of icons)if(q.heal)q.gone=0;for(const l of lags)l.gx.clearRect(0,0,l.w,l.h);arcs=[];
    place(cp?cp.u:land?300:250);snapCam();S.boot();ghost.up=t}
  else if(t>DOWN[4]){st='play';t=0;ghost=null;S.opens();tell('skip',6)}}
const quietNow=()=>st==='down'&&t>DOWN[1]&&t<DOWN[3];

/* ---------- there: the ball goes over into the other window, and that one is made as large as the screen ---------- */
const DOCK=[.38,.8,1.02,1.62];
function dock(real){const q=1-Math.exp(-real*13),gx=goal.x+goal.w/2-WW/2,gy=goal.y+goal.h/2-WH/2+6;if(t<DOCK[0]+.1){w.x+=(gx-w.x)*q;w.y+=(gy-w.y)*q;w.vx=w.vy=0}
  if(t>DOCK[0]&&!goal.on){goal.on=1;S.close();zooms.push({p:{x:w.x,y:w.y,w:WW,h:WH},q:{x:goal.x+goal.w/2-20,y:goal.y+goal.h/2-8,w:40,h:18},t:0,d:.2,s:'FINDAWAY.EXE'});goal.bx=w.x+3+ball.x;goal.by=w.y+22+ball.y;E.play('dash',.4,1.2)}
  if(t>DOCK[1]&&!goal.dn){goal.dn=1;S.click(1.3)}
  if(t>DOCK[2]&&!open){open=true;S.opens();if(k){const T=now();k.pad([-12,-5,0,4],T,1.2,.1,1500);k.air(T,.5,.2,400,3000,.2,.3)}E.enter()}
  if(t>DOCK[3]){finish()}
  const x=cl(goal.x+goal.w/2-viewW()/2,0,Math.max(0,worldW()-viewW())),y=cl(goal.y+goal.h/2-viewH()/2,0,Math.max(0,worldH()-viewH()));const e=1-Math.exp(-real*7);cam.x+=(x-cam.x)*e;cam.y+=(y-cam.y)*e}
function finish(){const e=E;stop();e.done(harm,crashes)}

/* ---------- pictures ---------- */
const eyeWall=()=>pic('wall'+(E.next.eye?1:0),()=>{const e=mk(64,64),g=e.getContext('2d');R(g,E.next.eye?'#1b0a1f':TEAL,0,0,64,64);if(E.next.eye){for(const[x,y]of[[16,16],[48,48]]){for(let i=-10;i<=10;i++){const h=Math.round(Math.sqrt(100-i*i)*.55);R(g,'#3a1444',x+i,y-h,1,1);R(g,'#3a1444',x+i,y+h,1,1)}R(g,'#3a1444',x-2,y-3,4,6)}}return e});
const dotted=(g,x,y,w,h,q=0,c1='#ffffff',c2='#000000')=>{x|=0;y|=0;w|=0;h|=0;const p=(i,X,Y)=>{R(g,(i+q>>1)%2?c1:c2,X,Y,1,1)};for(let i=0;i<w;i+=1){p(i,x+i,y);p(i,x+i,y+h-1)}for(let i=0;i<h;i+=1){p(i,x,y+i);p(i,x+w-1,y+i)}};
/* a caption flying from one rectangle to another: how windows used to open and close */
function fly(g,q,ox,oy){for(let i=0;i<3;i++){const u=out(cl(q.t/q.d-i*.12,0,1)),X=mix(q.p.x,q.q.x,u)-ox,Y=mix(q.p.y,q.q.y,u)-oy,W=mix(q.p.w,q.q.w,u),h=mix(q.p.h,q.q.h,u);if(i)dotted(g,X,Y,W,Math.max(18,h));else{const e=mk(Math.max(24,W),18);strip(e.getContext('2d'),0,0,Math.max(24,W),q.s||'',0,'x');g.drawImage(e,X|0,Y|0);dotted(g,X,Y,W,Math.max(18,h))}}}
function levelWin(g,q,m,X,Y,live,down,done){R(g,FACE,X,Y,q.w,q.h);Win.edge(g,X,Y,q.w,q.h);strip(g,X+3,Y+3,q.w-6,q.title,!live,'_ox',down?'o':'');const cw=q.w-8,ch=q.h-28;R(g,'#000000',X+4,Y+23,cw,ch);g.drawImage(m,X+4+Math.round((cw-m.width)/2),Y+23+Math.round((ch-m.height)/2));Win.edge(g,X+3,Y+22,cw+2,ch+2,1);
  if(done){const s=E.say('ผ่านมาแล้ว'),w=wide(s,1)+26,x=X+(q.w-w)/2,y=Y+q.h-32;R(g,'#ffffe1',x,y,w,20);dotted(g,x,y,w,20,0,'#000000','#000000');for(let i=0;i<4;i++)R(g,'#008000',x+6+i,y+9+i,2,3);for(let i=0;i<7;i++)R(g,'#008000',x+9+i,y+12-i,2,3);txt(g,s,x+21,y+15,'#000000',1)}}
let pwTick=-1,tears=[];
function paintMe(){const g=pwg,p=cl(uOf(w.x+WW/2,w.y+WH/2)/U,0,1),dead=st==='down'&&t<DOWN[2],c0=E.rgb0,c1=E.rgb1,m=[0,1,2].map(i=>`rgb(${c0[i].map((v,j)=>Math.round(mix(v,c1[i][j],sm(p)))).join()})`);
  g.globalAlpha=1;R(g,FACE,0,0,WW,WH);Win.edge(g,0,0,WW,WH);let s=land?'FINDAWAY.EXE':'FINDAWAY';if(dead)s=hung(s);else if(hp<3&&tick%9<hp?0:hp<3&&(tick*7)%5<3-hp){const i=(tick*5)%s.length;s=s.slice(0,i)+'#%$&?@'[tick%6]+s.slice(i+1)}
  const hv=[hp>2?'_':'',hp>1?'o':'',hp>0?'x':''].join('');strip(g,3,3,WW-6,s,dead||hold&&hold.s==='grab'&&tick%4<2,hv||' ',hold&&hold.p?'x':'');
  const X=3,Y=22,cw=CW(),ch=CH();if(dead){R(g,'#ffffff',X,Y,cw,ch);return}
  /* the window is a hole: behind it lies the maze that is still to come */R(g,m[0],X,Y,cw,ch);g.save();g.beginPath();g.rect(X,Y,cw,ch);g.clip();g.globalAlpha=.5;const px=(w.x*.62)%peek.width,py=(w.y*.62)%peek.height;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)g.drawImage(peek,Math.round(X-px+i*peek.width),Math.round(Y-py+j*peek.height));g.globalAlpha=1;
  g.fillStyle=m[1];g.globalAlpha=.22;for(let x=16-((w.x|0)%16+16)%16;x<cw;x+=16)for(let y=16-((w.y|0)%16+16)%16;y<ch;y+=16)g.fillRect(X+x,Y+y,1,1);
  /* the song runs along the lower edge */g.globalAlpha=.75;g.fillStyle=m[2];const B=E.bars(),n=B.length,bw=Math.max(3,Math.floor(cw/n));for(let i=0;i<n;i++){const h=Math.round(B[i]*17);if(h>0)g.fillRect(X+i*cw/n|0,Y+ch-h,bw-1,h)}g.globalAlpha=1;g.restore();
  R(g,'#808080',X-1,Y-1,cw+2,1);R(g,'#808080',X-1,Y-1,1,ch+2);
  /* harm stays: rows slip, blocks show the wrong memory */
  if(hp<3){if(pwTick!==tick){pwTick=tick;if(tick%(hp>1?7:3)===0||!tears.length)tears=Tear.clump(tick*31+hp,0,4,WW,WH-8,{unit:1,cell:12,far:hp>1?16:34,fill:hp>1?.34:.62})}const S=mk2(WW,WH);S.g.drawImage(pw,0,0);const quiet=hp>1&&tick%11>4;if(!quiet)for(const q of tears){g.drawImage(S.c,q.x,q.y,q.w,q.h,cl(q.x+q.dx,-q.w+8,WW-8)|0,q.y,q.w,q.h);if(q.k>.86)R(g,['#ff00ff','#00ff00','#000000','#ffffff','#0000a8'][q.k*97%5|0],q.x,q.y,Math.min(q.w,24),q.h)}
    const n=(3-hp)*2;for(let i=0;i<n;i++){const r=Tear.rng(hp*77+i*13+(tick>>4)),x=X+(r()*cw/8|0)*8,y=Y+(r()*ch/8|0)*8;for(let j=0;j<8;j++)for(let q=0;q<8;q++)if(r()<.5)R(g,['#000080','#c0c0c0','#ffffff','#000000'][r()*4|0],x+q,y+j,1,1)}}}
const M2=new Map(),mk2=(w,h)=>{const n=w+'x'+h;let q=M2.get(n);if(!q){const c=mk(w,h);q={c,g:c.getContext('2d')};M2.set(n,q)}else q.g.clearRect(0,0,w,h);return q};
function world(){const g=a,ox=Math.floor(cam.x),oy=Math.floor(cam.y),vis={x:ox-4,y:oy-4,w:lw+8,h:lh+8},see=q=>hits(q,vis);const q=eyeWall();for(let x=-(((ox%64)+64)%64);x<lw+2;x+=64)for(let y=-(((oy%64)+64)%64);y<lh+2;y+=64)g.drawImage(q,x,y);
  for(const l of lags)if(see(l)){const X=l.x-ox,Y=l.y-oy,h=pic('hatch',()=>{const e=mk(8,8),g=e.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2===0&&(i>>1)%2===0)R(g,'#000000',i,j,1,1);return e});g.save();g.globalAlpha=.3;g.fillStyle=g.createPattern(h,'repeat');g.translate(X,Y);g.fillRect(0,0,l.w,l.h);g.restore();g.drawImage(l.g,X,Y);dotted(g,X,Y,l.w,l.h,tick)}
  if(see(home0))levelWin(g,home0,mini0,home0.x-ox,home0.y-oy,0,0,1);
  if(see(goal)){const X=goal.x-ox,Y=goal.y-oy,p=2+Math.round(Math.sin(T*5)*2);levelWin(g,goal,mini1,X,Y,goal.on||tick%10<6,goal.dn);if(st!=='dock')for(let i=0;i<2;i++)dotted(g,X-5-p-i*6,Y-5-p-i*6,goal.w+10+p*2+i*12,goal.h+10+p*2+i*12,-tick,'#ffff00','#000000')}
  for(const f of mines){const p=cell(f,0,0),e=cell(f,f.cols-1,f.rows-1);if(!see({x:Math.min(p.x,e.x),y:Math.min(p.y,e.y),w:Math.abs(p.x-e.x)+18,h:Math.abs(p.y-e.y)+18}))continue;for(let i=0;i<f.cols;i++)for(let j=0;j<f.rows;j++){const r=cell(f,i,j);if(!see(r))continue;const id=i+','+j,X=r.x-ox,Y=r.y-oy,m=f.m.get(id);
      if(m===2){R(g,'#ff0000',X,Y,18,18);bomb(g,X,Y)}else if(f.r.has(id)){R(g,FACE,X,Y,18,18);R(g,'#808080',X,Y,18,1);R(g,'#808080',X,Y,1,18);const n=f.n.get(id);if(n)txt(g,''+n,X+6,Y+14,['','#0000ff','#008000','#ff0000','#000080','#800000','#008080'][Math.min(6,n)],1)}
      else{R(g,FACE,X,Y,18,18);R(g,'#ffffff',X,Y,18,2);R(g,'#ffffff',X,Y,2,18);R(g,'#808080',X,Y+16,18,2);R(g,'#808080',X+16,Y,2,18);if(m){const v=(tick+i+j)%8<4?0:1;R(g,'#000000',X+9,Y+3,2,9);R(g,'#000000',X+7,Y+12,6,1);R(g,'#000000',X+5,Y+13,10,2);for(let n=0;n<7;n++){const h=[7,6,6,4,4,2,2][n];R(g,'#ff0000',X+8-n,Y+3+((7-h)>>1)+(n>3?v:0),1,h)}}}}}
  for(const q of icons)if(!q.gone&&see({x:q.x-34,y:q.y-20,w:68,h:56})){const X=Math.round(q.x)-ox,Y=Math.round(q.y)-oy;if(q.heal){const p=3+Math.round(Math.sin(T*6)*1.5);dotted(g,X-17-p,Y-17-p,34+p*2,34+p*2,tick,'#7fd8ff','#ffffff')}g.drawImage(art(q.k),X-16,Y-16+(q.heal?Math.round(Math.sin(T*4)*2):0));if(q.k==='eye'){/* it watches */const dx=w.x+WW/2-q.x,dy=w.y+WH/2-q.y,l=Math.hypot(dx,dy)||1;R(g,'#ffffff',X-7,Y-5,14,10);R(g,'#000000',X-3+Math.round(dx/l*4),Y-4+Math.round(dy/l*2),6,8)}
    if(q.sel){g.globalAlpha=.45;R(g,'#000080',X-15,Y-15,30,30);g.globalAlpha=1}const n=wide(q.s);if(q.sel)R(g,'#000080',X-n/2-2,Y+18,n+4,13);txt(g,q.s,X-n/2,Y+28,'#ffffff')}
  for(const q of disks)if(!q.got||q.t<.5){const y=q.got?-out(q.t*2)*30:Math.sin(T*3)*3;if(q.got&&tick%2)continue;g.drawImage(art('disk'),Math.round(q.x)-16-ox,Math.round(q.y+y)-16-oy);if(!q.got)dotted(g,q.x-21-ox,q.y-21-oy,42,42,tick)}
  for(const q of coins)if(!q.got||q.got<.3){const n=((tick+q.ph)%12+12)%12;g.drawImage(coinPic(n>6?12-n:n),Math.round(q.x)-8-ox,Math.round(q.y-(q.got?out(q.got/.3)*24:0))-8-oy)}
  for(const q of bins)if(see({x:q.x-q.r,y:q.y-q.r,w:q.r*2,h:q.r*2})){const X=Math.round(q.x)-ox,Y=Math.round(q.y)-oy;/* three arms that wind inwards, thicker towards the middle */for(let i=0;i<3;i++)for(let j=0;j<64;j++){const v=((j/64+T*.32)%1),r=q.r*(1-v);if(r<24)continue;const e=i/3*TAU+v*v*5.2+T*.5,s=v>.6?3:v>.3?2:1;if(((j+(T*20|0))>>1)%3)R(g,j%2?'#ffffff':'#003c3c',X+Math.cos(e)*r,Y+Math.sin(e)*r,s,s)}for(const p of q.p){const s=p.r>60?5:3;R(g,'#000000',X+Math.cos(p.a)*p.r-1,Y+Math.sin(p.a)*p.r*.9-1,s+2,s+3);R(g,p.k,X+Math.cos(p.a)*p.r,Y+Math.sin(p.a)*p.r*.9,s,s+1)}const sh=st==='eat'&&hold===q?Math.round(Math.sin(T*60)*2):0;g.drawImage(binPic(q.full),X-23+sh,Y-27);const n=wide('Recycle Bin');txt(g,'Recycle Bin',X-n/2,Y+39,'#ffffff')}
  for(const s of solids){if(s.off){if(s.k==='load'&&s.t>2.1&&tick%4<2)dotted(g,s.x-ox,s.y-oy,s.w,s.h);continue}if(!see(s))continue;const sh=s.sh?Math.round(Math.sin(s.sh*70)*s.sh*8):0,X=Math.round(s.x)-ox+(land?sh:0),Y=Math.round(s.y)-oy+(land?0:sh);
    if(s.k==='pop'){const p=dlg(s.w,s.h,s.live?{title:s.q[0],icon:s.q[1],text:s.q[2],btn:s.q[3],down:s.dn?1:0}:{title:hung(s.q[0]),dead:1});if(!s.live)for(let i=Math.min(4,s.g);i>0;i--)g.drawImage(p,X+(land?i*4:i*3),Y+(land?i*2:-i*4));g.drawImage(p,X,Y);if(s.live&&tick%12<6){const bw=Math.max(62,wide(s.q[3])+20);dotted(g,X+(s.w-bw)/2-3,Y+s.h-34,bw+6,29,tick,'#ffff00','#000000')}}
    else if(s.k==='drift')g.drawImage(dlg(s.w,s.h,{title:hung(s.q[0]),dead:1}),X,Y);
    else{g.drawImage(dlg(s.w,s.h,{title:'Copying...',pct:s.pct||0}),X,Y);/* a sheet of paper from one folder to the other */const y=Y+25;if(s.h>=100){const f=art('folder');g.drawImage(f,X+8,y-1);g.drawImage(f,X+s.w-40,y-1);const u=(T*1.1)%1,px=mix(X+30,X+s.w-44,u),py=y+4-Math.sin(u*Math.PI)*8;R(g,'#000000',px,py,12,14);R(g,'#ffffff',px+1,py+1,10,12);for(let i=0;i<4;i++)R(g,'#000080',px+3,py+3+i*2.4,6,1)}}}
  /* the window itself */
  if(st==='play'||st==='dock'&&t<DOCK[0]||st==='down'&&(t<DOWN[1]||t>DOWN[4]-.2)||st==='intro'&&t>1.12){paintMe();const X=Math.round(w.x+w.ox)-ox,Y=Math.round(w.y+w.oy)-oy;
    /* when pushed hard the outline runs ahead of the picture */const v=Math.hypot(w.vx,w.vy);if(st==='play'&&v>150)for(let i=1;i<3;i++)dotted(g,X-w.vx*.016*i,Y-w.vy*.016*i,WW,WH,i);
    if(st==='down'&&ghost){for(const q of ghost.l)g.drawImage(pw,Math.round(q[0])-ox,Math.round(q[1])-oy);if(!ghost.l.length)g.drawImage(pw,X,Y)}else{g.drawImage(pw,X,Y);/* for a moment nothing can harm it: every second dot is see-through */if(inv>0&&inv<1.25&&tick%2&&st==='play'){const e=pic('sieve',()=>{const e=mk(2,2),g=e.getContext('2d');R(g,TEAL,0,0,1,1);R(g,TEAL,1,1,1,1);return e});g.save();g.fillStyle=g.createPattern(e,'repeat');g.translate(X,Y);g.fillRect(0,0,WW,21);g.restore()}}}
  if(st==='eat'){paintMe();const u=cl(t/.55,0,1),s=1-u*.92;g.save();g.translate(Math.round(w.x+WW/2)-ox,Math.round(w.y+WH/2)-oy);g.rotate(u*u*7);g.scale(s,s);g.drawImage(pw,-WW/2,-WH/2);g.restore()}
  if(aim&&aim.p&&st==='play'){const q=guess(aim.dx,aim.dy,aim.f);dotted(g,q.x-ox,q.y-oy,WW,WH,tick);dotted(g,q.x+1-ox,q.y+1-oy,WW-2,WH-2,tick);if(q.hit&&q.hit.live)dotted(g,q.hit.x-ox-2,q.hit.y-oy-2,q.hit.w+4,q.hit.h+4,tick,'#00ff00','#000000')}}
function bomb(g,X,Y){R(g,'#000000',X+8,Y+2,2,14);R(g,'#000000',X+2,Y+8,14,2);for(const[i,j]of[[4,4],[13,4],[4,13],[13,13]])R(g,'#000000',X+i,Y+j,1,1);disc(g,'#000000',X+9,Y+9,5);R(g,'#ffffff',X+6,Y+6,2,2)}
function over(){const g=c,ox=Math.floor(cam.x),oy=Math.floor(cam.y);g.clearRect(0,0,C.width,C.height);
  for(const q of bits){if(q.ring){const r=8+q.t/q.d*52,n=r*2|0;for(let i=0;i<n;i++){const e=i/n*TAU;R(g,i%3?'#ffff00':'#ff0000',q.x-ox+Math.cos(e)*r,q.y-oy+Math.sin(e)*r,2,2)}continue}const X=Math.round(q.x)-ox,Y=Math.round(q.y)-oy;if(q.p){/* a button turns in quarters, like everything with square pixels */g.save();g.translate(X,Y);g.rotate(Math.round(q.r/(Math.PI/2))*Math.PI/2);g.drawImage(q.p,-8,-7);g.restore()}else if(q.t<q.d*.75||tick%2)R(g,q.c,X,Y,q.s,q.s)}
  for(const q of zooms)fly(g,q,ox,oy);
  /* loose current where a button was torn out */
  if(st==='play'&&hp<3){if(tick!==arcs.k){arcs.k=tick;arcs.length=0;if(rnd()<(hp>1?.16:.42)){const n=hp>1?1:2;for(let i=0;i<n;i++){const s=[w.x+WW-(hp>1?46:30)+rnd(-5,5),w.y+11],e=rnd()<.5?[w.x+rnd(WW),w.y+(rnd()<.5?-rnd(9):WH+rnd(8))]:[w.x+(rnd()<.5?-rnd(9):WW+rnd(9)),w.y+rnd(WH)],m=7,p=[s];for(let j=1;j<m;j++)p.push([mix(s[0],e[0],j/m)+rnd(-9,9),mix(s[1],e[1],j/m)+rnd(-9,9)]);p.push(e);arcs.push(p)}if(rnd()<.6){Foley.play('zap',{v:.13,r:rnd(1.4,2.2)});Glitch.play('blast',{d:.05,v:.1,r:rnd(1.6,2.6),f:['highpass',2200]})}for(let i=0;i<4;i++)bits.push({c:any(['#ffffff','#ffff80','#7fd8ff']),s:1,x:w.x+WW-34,y:w.y+11,vx:rnd(-90,90),vy:rnd(-130,10),g:420,t:0,d:.5})}}
    for(const p of arcs)for(const[q,e]of[['#2060ff',1],['#ffffff',0]])for(let j=1;j<p.length;j++)seg(g,p[j-1][0]-ox+e,p[j-1][1]-oy+e,p[j][0]-ox+e,p[j][1]-oy+e,q)}
  for(const h of hands){if(h.s==='wait'||h.s==='gone')continue;const X=Math.round(h.x)-ox,Y=Math.round(h.y)-oy,m=h.s==='off'?2:h.s==='grab'||h.p?1:0;g.save();g.translate(X,Y);if(h.rot){g.translate(12,18);g.rotate(Math.round(h.rot/(Math.PI/4))*Math.PI/4);g.translate(-12,-18)}g.drawImage(arrow(m),-2,-2);g.restore();if(h.s==='come')g.drawImage(glassPic((T*3|0)%4),X+26,Y+8);if(h.s==='come'&&h.t>.8||h.s==='dive'){const tx=w.x+3-ox,ty=w.y+3-oy;if(tick%4<2)dotted(g,tx-3,ty-3,WW,24,tick,'#ff0000','#ffffff')}}
  if(st==='intro')introOver(g,ox,oy)}
function seg(g,x0,y0,x1,y1,c){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(mix(x0,x1,i/n)|0,mix(y0,y1,i/n)|0,1,1)}

/* ---------- how it begins: the level just solved shrinks into a window, EyE's pointer takes the ball out of it and drops it into another ---------- */
const INTRO=2.05;
function introOver(g,ox,oy){const u=sm(sg(t,0,.5)),q=home0;if(u<1){const X=mix(0,q.x-ox,u),Y=mix(0,q.y-oy,u),w0=mix(lw,q.w,u),h0=mix(lh,q.h,u);R(g,FACE,X,Y,w0,h0);g.imageSmoothingEnabled=true;g.drawImage(E.snap,X+4*u,Y+23*u,w0-8*u,h0-28*u);g.imageSmoothingEnabled=false;if(u>.02){Win.edge(g,X|0,Y|0,w0|0,h0|0);strip(g,(X|0)+3,(Y|0)+3,(w0|0)-6,q.title,0,'_ox',t<.12?'_':'')}}
  const p=grip();if(p){g.drawImage(arrow(t<1.62&&t>.78?1:0),Math.round(p[0])-ox-2,Math.round(p[1])-oy-2)}}
function grip(){if(t<.36)return null;const s=[home0.x+home0.w/2+2,home0.y+home0.h/2+10],e=[w.x+3+CW()/2,w.y+22+CH()/2],o=land?[s[0]+130,-60+0]:[s[0]+150,s[1]-240];if(t<.78){const u=out(sg(t,.36,.74));return[mix(o[0],s[0],u),mix(o[1],s[1],u)]}if(t<1.6){const u=sm(sg(t,.84,1.5));return[mix(s[0],e[0],u),mix(s[1],e[1],u)-Math.sin(u*Math.PI)*46]}const u=sg(t,1.66,2.05)**2;return[e[0]+u*70,e[1]-u*(land?330:420)]}
function introTick(){const did=(n,T0,f)=>{if(t>T0&&!dream[n]){dream[n]=1;f()}};did(0,.02,()=>{S.click();S.close()});did(1,.76,()=>{S.click(1.4);Glitch.play('chop',{v:.22,r:1.3})});did(2,1.1,()=>{S.opens();zooms.push({p:{x:w.x+WW/2-20,y:w.y+WH/2-9,w:40,h:18},q:{x:w.x,y:w.y,w:WW,h:WH},t:0,d:.2,s:'FINDAWAY.EXE'})});did(3,1.6,()=>{S.click(1.4);E.squish(700,24,0,.9,{mat:'land'});ball.va-=11;quake=4});did(4,1.7,()=>S.ding(12,.8))}

/* ---------- what is fixed to the glass: the bar at the bottom, the note, the menu, and everything that breaks ---------- */
let hot=[];const press={id:'',t:0};
function bar(){const g=d,y=lh-TH;hot=[];R(g,FACE,0,y,lw,TH);R(g,'#ffffff',0,y+1,lw,1);R(g,'#dfdfdf',0,y,lw,1);const b=(id,x,w,s,dn,bold,ic)=>{R(g,FACE,x,y+4,w,22);if(dn){R(g,'#000000',x,y+4,w,22);R(g,'#dfdfdf',x+1,y+5,w-1,21);Win.edge(g,x,y+4,w,22,1)}else Win.edge(g,x,y+4,w,22);const o=dn?1:0;let X=x+6;if(ic){ic(X-1+o,y+7+o);X+=18}txt(g,fit(s,w-(X-x)-5,bold),X+o,y+19+o,'#000000',bold);if(id)hot.push({id,x,y:y-2,w,h:32})};
  const sw=wide(E.say('เริ่ม'),1)+34;b('start',2,sw,E.say('เริ่ม'),!!menu,1,(x,y)=>{disc2(g,x+8,y+8)});let X=sw+8;const clock=new Date().toTimeString().slice(0,5),cw=wide(clock)+14,mw=land?Math.min(170,lw*.27)|0:Math.min(118,lw*.31)|0,tr=mw+cw+44,tx=lw-tr-3,can=skippable(),kw=can?wide(E.say('ข้าม'),1)+30:0;
  const room=tx-X-6-(can?kw+6:0),n=room>250?2:1,tw=Math.min(150,Math.floor(room/n)-4);if(n>1){b('',X,tw,E.was,0,0,(x,y)=>g.drawImage(art('folder'),x,y,16,16));X+=tw+4}if(tw>40)b('',X,tw,st==='down'&&t<1.4?hung('FINDAWAY.EXE'):'FINDAWAY.EXE',st!=='down'||tick%4<2,1,tw>90?(x,y)=>disc2(g,x+8,y+8):null);
  if(can){const x=tx-kw-6;b('skip',x,kw,E.say('ข้าม')+' »',press.id==='skip',1);if(tick%12<6)dotted(g,x-1,y+3,kw+2,24,tick,'#ffff00','#000000')}
  /* the tray: how far, how loud, how late */Win.edge(g,tx,y+4,tr,22,1);const mx=tx+7,my=y+15,L=mw-14,P=u=>mx+cl(u/U,0,1)*L|0;R(g,'#808080',mx,my,L,2);R(g,'#ffffff',mx,my+2,L,1);for(const s of segs)R(g,{pop:'#000080',load:'#1084d0',mine:'#ff0000',bin:'#006400',lag:'#808000',hand:'#000000'}[s.k],P(s.u0),my-2,Math.max(3,P(s.u1)-P(s.u0)-3),2);for(const q of disks)R(g,q.got?'#00a000':'#ffffff',P(q.u)-1,my-3,3,8);R(g,'#000000',P(U)-3,my-6,7,13);R(g,E.next.c[2],P(U)-2,my-5,5,11);const u=w?uOf(w.x+WW/2,w.y+WH/2):0;R(g,'#000000',P(u)-5,my-6,11,11);R(g,'#ffffff',P(u)-4,my-5,9,9);R(g,'#000080',P(u)-4,my-5,9,3);
  const B=E.bars();for(let i=0;i<7;i++){const h=1+Math.round((B[Math.floor(i/7*B.length)]||0)*13);R(g,h>10?'#ff0000':h>7?'#c0a000':'#008000',tx+mw+8+i*4,y+22-h,3,h)}txt(g,clock,tx+tr-cw+6,y+19,'#000000')}
const disc2=(g,x,y)=>{disc(g,'#000000',x,y,7);disc(g,E.next.c[2],x,y,6);R(g,'#000000',x-3,y-2,2,3);R(g,'#000000',x+2,y-2,2,3);R(g,'#000000',x-2,y+3,4,1)};
const skippable=()=>(crashes>0||nag>75)&&(st==='play'||st==='down');
const win=()=>w;
function note(){const g=d,q=say_;if(!q||st==='down'&&t<DOWN[4])return;const w0=st==='play'?win():null,w=Math.min(lw-12,wide(q.s,0)+34),x0=Math.round((lw-w)/2),e=q.t<.12?q.t/.12:q.t>q.d-.15?(q.d-q.t)/.15:1,low=w0&&w0.y+WH-cam.y>lh-TH-46&&w0.x+WW-cam.x>x0&&w0.x-cam.x<x0+w,y=low?8+E.head/z-Math.round((1-e)*34)|0:lh-TH-34-(land?0:4)+Math.round((1-e)*30),x=x0;R(g,'#000000',x,y,w,26);R(g,'#ffffe1',x+1,y+1,w-2,24);disc(g,'#0000c0',x+14,y+13,7);R(g,'#ffffff',x+13,y+8,2,2);R(g,'#ffffff',x+13,y+11,2,7);txt(g,q.s,x+27,y+18,'#000000');R(g,'#808080',x+2,y+26,w,1)}
function popMenu(){if(!menu)return;const g=d,I=[['go','เล่นต่อ','pc'],['skip','ข้ามไปด่านต่อไป','folder'],['home','กลับหน้าแรก','eye']],w=Math.max(...I.map(i=>wide(E.say(i[1]))))+74,h=I.length*36+8,x=2,y=lh-TH-h+2;R(g,FACE,x,y,w,h);Win.edge(g,x,y,w,h);R(g,'#808080',x+3,y+3,22,h-6);const im=g.createLinearGradient(0,y,0,y+h);im.addColorStop(0,'#000080');im.addColorStop(1,'#000000');g.fillStyle=im;g.fillRect(x+3,y+3,22,h-6);g.save();g.translate(x+19,y+h-8);g.rotate(-Math.PI/2);txt(g,'Bounce 95',0,0,'#ffffff',1);g.restore();
  I.forEach((q,i)=>{const Y=y+4+i*36,no=q[0]==='skip'&&!skippable(),hv=menu.h===q[0]&&!no;if(hv)R(g,'#000080',x+27,Y,w-30,34);g.drawImage(art(q[2]),x+31,Y+1);const s=E.say(q[1]);if(no){txt(g,s,x+70,Y+23,'#ffffff');txt(g,s,x+69,Y+22,'#808080')}else txt(g,s,x+69,Y+22,hv?'#ffffff':'#000000');hot.push({id:'m:'+q[0],x:x+27,y:Y,w:w-30,h:35,no})})}
/* everything on one sheet, the ball too, so that it can be broken in one piece */
function flat(){const g=tmpg,fx=cam.x-Math.floor(cam.x),fy=cam.y-Math.floor(cam.y);g.drawImage(A,-Math.round(fx),-Math.round(fy));if(st==='play'){const q=spot();g.save();g.imageSmoothingEnabled=false;E.ball(g,q[0],q[1],BRR,ball.ea,ball.eb,0);g.restore()}g.drawImage(C,-Math.round(fx),-Math.round(fy));g.drawImage(D,0,0);return tmp}
function smash(){if(!shock)return;const s=shock;if(s.t>=s.d){shock=null;return}const kk=Math.floor(s.t*15);if(kk!==s.k){s.k=kk;s.s=mk2(lw+3,lh+3);s.s.g.drawImage(flat(),0,0);const q=s.q*(1-s.t/s.d*.6),cx=w.x+WW/2-cam.x,cy=w.y+WH/2-cam.y;s.p=[...Tear.clump(rnd(1e9)|0,0,cl(cy-lh*.3*q-30,0,lh),lw,lh*.62*q+50,{unit:1.4,cell:Math.max(12,lw/36|0),far:lw*.2*q,fill:.35+.5*q}),...(rnd()<q?Tear.clump(rnd(1e9)|0,0,rnd(lh*.8),lw,rnd(20,70),{unit:1,cell:16,far:lw*.4,fill:.7}):[])];/* blocks of the wrong memory, in the colours that were there */s.b=[];for(let i=0;i<q*16;i++)s.b.push([rnd(lw)>>4<<4,rnd(lh)>>3<<3,(1+rnd(5)|0)*16,(1+rnd(3)|0)*8,rnd(lw)|0,rnd(lh)|0,rnd()])}
  const S=s.s.c;for(const p of s.p)d.drawImage(S,p.x,p.y,p.w,p.h,p.x+p.dx,p.y+(p.dy||0),p.w,p.h);for(const p of s.b)if(p[6]<.72)d.drawImage(S,p[4],p[5],Math.max(1,p[2]/4),p[3],p[0],p[1],p[2],p[3]);else{for(let j=0;j<p[3];j+=2)R(d,['#000000','#ffffff','#0000a8','#c0c0c0','#ff00ff'][(p[6]*991+j)%5|0],p[0],p[1]+j,p[2],1)}}
let wreck=-1;
function broken(){ // the whole screen while the machine is down
  if(st!=='down')return false;if(t<DOWN[0])return false;const g=d;
  if(t<DOWN[1]){const n=Math.floor((t-DOWN[0])/.095);if(!ghost.pic){ghost.pic=mk(lw,lh);ghost.pic.getContext('2d').drawImage(flat(),0,0);ghost.out=mk(lw,lh);ghost.og=ghost.out.getContext('2d',{willReadFrequently:true})}
    if(n!==wreck){wreck=n;const q=ghost.og;q.drawImage(ghost.pic,0,0);const im=q.getImageData(0,0,lw,lh);Vram.still(new Uint32Array(im.data.buffer),lw,lh,[[0,128,128],[192,192,192],[0,0,168],[255,84,104]],.4+.14*n,n%2);q.putImageData(im,0,0);for(const p of Tear.clump(n*991+seed,0,0,lw,lh,{unit:2,cell:lw/24|0,far:lw*.4,fill:.35+.1*n}))q.drawImage(ghost.pic,p.x,p.y,p.w,p.h,p.x+p.dx,p.y,p.w,p.h);Glitch.play(any(['chop','blast']),{d:.09,v:.36,r:rnd(.6,1.8)})}g.drawImage(ghost.out,0,0);return true}
  if(t<DOWN[2]){blue(g);return true}
  if(t<DOWN[3]){R(g,'#000000',0,0,lw,lh);if((t*6|0)%2)R(g,'#c0c0c0',8,20,8,2);return true}
  /* it comes back the way it always did: first the colour, then the bar, then the rest in pieces */
  const u=sg(t,DOWN[3],DOWN[4]);if(u<.18){R(g,TEAL,0,0,lw,lh);return true}bar();if(u<.92)for(let y=0;y<lh-TH;y+=16)for(let x=0;x<lw;x+=48)if(((x/48*7+y/16*13)%23)/23>(u-.18)/.7)R(g,TEAL,x,y,48,16);return true}
/* white letters of a text screen, eight by sixteen */
const mono=(()=>{const c=new Map();return(s,col)=>{const n=s+col;let q=c.get(n);if(q)return q;q=mk(s.length*8+4,16);const g=q.getContext('2d',{willReadFrequently:true});g.font='700 13px "Courier New","Liberation Mono",Menlo,Consolas,monospace';g.fillStyle=col;[...s].forEach((h,i)=>g.fillText(h,i*8,12));const im=g.getImageData(0,0,q.width,16),D=im.data;for(let i=3;i<D.length;i+=4)D[i]=D[i]>95?255:0;g.putImageData(im,0,0);if(c.size>60)c.clear();c.set(n,q);return q}})();
const WHY={mine:'MINE(01)',bin:'TRASH(02)',hand:'EYE(66)'};
function blue(g){if(!ghost.t){const n=Math.min(64,(lw/8|0)-4),h=()=>(Math.random()*65536|0).toString(16).toUpperCase().padStart(4,'0'),wrap=s=>{const o=[];let l='';for(const w of s.split(' ')){if((l+' '+w).trim().length>n){o.push(l);l=w}else l=(l+' '+w).trim()}o.push(l);return o};
    ghost.t={n,l:[...wrap(`A fatal exception 0E has occurred at 0028:C00${h()}${h()[0]} in VXD ${WHY[hurtAt]||'EYE(66)'} + 0000${h()}. FINDAWAY.EXE will be started again from the last disk.`),'',...wrap('*  The ball inside is not hurt.'),...wrap('*  Tap the screen if you cannot wait.')]}}
  const q=ghost.t,L=q.l.length,x=Math.round((lw-q.n*8)/2),y=Math.round((lh-(L+5)*16)/2);R(g,'#0000a8',0,0,lw,lh);const s=' FINDAWAY ',X=Math.round((lw-s.length*8)/2);R(g,'#a8a8a8',X,y,s.length*8,16);g.drawImage(mono(s,'#0000a8'),X,y);q.l.forEach((l,i)=>l&&g.drawImage(mono(l,'#ffffff'),x,y+(i+2)*16));const e='Press any key to continue ',Z=Math.round((lw-e.length*8)/2);g.drawImage(mono(e,'#ffffff'),Z,y+(L+3)*16);if((t*4|0)%2)R(g,'#ffffff',Z+e.length*8,y+(L+3)*16+11,8,2);
  /* the picture tube needs a moment to find its place */if(t<DOWN[1]+.14){const o=Math.round((DOWN[1]+.14-t)*260);g.drawImage(D,0,0,lw,lh,0,o,lw,lh);R(g,'#000000',0,0,lw,o)}}

/* ---------- a frame ---------- */
const spot=()=>[Math.round(w.x+w.ox)+3+ball.x-cam.x,Math.round(w.y+w.oy)+22+ball.y-cam.y];
function draw(real){const sx=quake&&!E.calm?Math.round(rnd(-quake,quake)):0,sy=quake&&!E.calm?Math.round(rnd(-quake,quake)*.7):0;a.globalAlpha=1;
  d.clearRect(0,0,lw,lh);const cover=broken();
  if(!cover||t>DOWN[3]){world();over();const fx=-(cam.x-Math.floor(cam.x))*z+sx*z,fy=-(cam.y-Math.floor(cam.y))*z+sy*z;for(const e of[A,C])e.style.transform=`translate(${fx.toFixed(2)}px,${fy.toFixed(2)}px)`;if(!cover){bar();note();popMenu();if(shock){shock.t+=real;smash()}if(open)grow()}}
  /* the ball, sharp */
  let q=null,r=BRR,ea=ball.ea,eb=ball.eb,mood=null;if(st==='play'||st==='dock'&&t<DOCK[0]){q=spot()}else if(st==='dock'&&goal.on&&!open){const u=sm(sg(t,DOCK[0],DOCK[1])),e=goal.x+goal.w/2,f=goal.y+goal.h/2+9;q=[mix(goal.bx,e,u)-cam.x,mix(goal.by,f,u)-Math.sin(u*Math.PI)*34-cam.y];r=BRR*(1+.3*Math.sin(u*Math.PI));mood='joy'}else if(st==='intro'&&t>.5){const p=t<1.6&&t>.78?grip():null;if(p)q=[p[0]-2-cam.x,p[1]+8-cam.y];else if(t<=.78)q=[home0.x+home0.w/2-cam.x,home0.y+home0.h/2+18-cam.y];else q=spot();mood=t<1.7?'shock':'worry';if(p){ea=-.16+.1*Math.sin(t*22);eb=.08*Math.sin(t*17)}}
  B.style.visibility=q&&!cover?'visible':'hidden';if(q&&!cover){const x=q[0]*z+sx*z,y=q[1]*z+sy*z,R0=B.r,s=B.width/(R0*2);B.style.transform=`translate(${(x-R0*z).toFixed(2)}px,${(y-R0*z).toFixed(2)}px)`;b_.setTransform(1,0,0,1,0,0);b_.clearRect(0,0,B.width,B.height);b_.setTransform(s,0,0,s,0,0);
    if(!mood)mood=st==='dock'?'joy':hold&&hold.s==='grab'?'terror':inv>.7?'dizzy':bins.some(p=>p.s>.6)?'fear':hands.some(h=>h.s==='come'||h.s==='dive')?'worry':null;E.feel(real,x,y,r*z,{vx:ball.vx*.02,vy:ball.vy*.02,aim:aim&&aim.p?aim:null,hit:ball.hit,danger:0,mood});
    if(aim)reach(b_,R0,R0,r);E.ball(b_,R0,R0,r,ea,eb,1)}}
function reach(g,X,Y,r){const f=aim.f||0;g.lineCap='butt';g.lineWidth=2.6;g.strokeStyle=E.ink(.3);g.beginPath();g.arc(X,Y,r+6,0,TAU);g.stroke();if(!aim.p)return;g.strokeStyle=E.next.c[2];g.beginPath();g.arc(X,Y,r+6,-TAU/4,-TAU/4+TAU*Math.max(.02,f));g.stroke();const l=aim.p,ux=aim.dx/l,uy=aim.dy/l,q=r+11+f*13;g.fillStyle='#ffffff';g.strokeStyle='#000000';g.lineWidth=1.4;g.beginPath();g.moveTo(X+ux*(q+9),Y+uy*(q+9));g.lineTo(X+ux*q-uy*6,Y+uy*q+ux*6);g.lineTo(X+ux*q+uy*6,Y+uy*q-ux*6);g.closePath();g.fill();g.stroke()}
/* the window with the next level becomes the screen: inside it the real level is already there */
function grow(){const u=sm(sg(t,DOCK[2],DOCK[3]-.06)),X=mix(goal.x-cam.x,-4,u)|0,Y=mix(goal.y-cam.y,-23,u)|0,w0=Math.ceil(mix(goal.w,lw+9,u)),h0=Math.ceil(mix(goal.h,lh+29,u));d.clearRect(X,Y,w0,h0);a.clearRect(X-3,Y-3,w0+6,h0+6);c.clearRect(X-3,Y-3,w0+6,h0+6);const g=d;strip(g,X+3,Y+3,w0-6,goal.title,0,'_ox');R(g,FACE,X,Y,w0,3);R(g,FACE,X,Y,4,h0);R(g,FACE,X+w0-4,Y,4,h0);R(g,FACE,X,Y+h0-5,w0,5);R(g,'#ffffff',X,Y,w0,1);R(g,'#ffffff',X,Y,1,h0);R(g,'#000000',X+w0-1,Y,1,h0);R(g,'#000000',X,Y+h0-1,w0,1)}
function frame(real){if(!on)return;real=Math.min(real,.05);if(st==='intro')introTick();step(real);if(on)draw(real)}

/* ---------- finger, mouse, keys ---------- */
const spotAt=e=>[e.clientX/z,e.clientY/z],hotAt=e=>{const[x,y]=spotAt(e);return[...hot].reverse().find(q=>x>=q.x-3&&x<q.x+q.w+3&&y>=q.y-3&&y<q.y+q.h+3)};
function pull(e){const dx=start[0]-e.clientX,dy=start[1]-e.clientY,l=Math.hypot(dx,dy),B=14,f=cl((l-B)/(E.pull()-B),0,1),p=l<=B?0:.07+.93*f;aim=p?{dx:dx/l*p,dy:dy/l*p,p,f}:{dx:0,dy:0,p:0,f:0};const n=p?1+Math.floor(f*10):0;if(n!==notch){notch=n;E.play('tick',.13,.6+n*.07)}}
function skip(){if(!skippable())return;menu=null;crashes=Math.max(1,crashes);harm=Math.max(1,harm);ghost=null;hold=null;shock=null;st='dock';t=0;S.close();zooms.push({p:{x:w.x,y:w.y,w:WW,h:WH},q:{x:goal.x,y:goal.y,w:goal.w,h:18},t:0,d:.3,s:'FINDAWAY.EXE'});place(uOf(goal.x+goal.w/2,goal.y+goal.h/2)-main()*.7)}
function toggle(v){menu=v===undefined?(menu?null:{h:''}):v;aim=null;S.click()}
function act(id){if(id==='start')toggle();else if(id==='skip'||id==='m:skip'){S.click();skip()}else if(id==='m:go')toggle(null);else if(id==='m:home'){S.click();const e=E;stop();e.home()}}
function downAt(e){E.wake();if(!k)S.make();if(open)return;const h=hotAt(e);if(h){if(!h.no){press.id=h.id;act(h.id);press.id=''}return}if(menu){toggle(null);return}if(st==='intro'){t=Math.max(t,INTRO-.01);return}if(st==='down'){if(t>DOWN[1]+.3&&t<DOWN[2])t=DOWN[2];return}if(st!=='play'||aim)return;pid=e.pointerId;try{box.setPointerCapture(pid)}catch{}start=[e.clientX,e.clientY];notch=0;aim={dx:0,dy:0,p:0,f:0}}
function moveAt(e){if(aim&&e.pointerId===pid)pull(e);else if(menu){const h=hotAt(e),n=h&&h.id.startsWith('m:')?h.id.slice(2):'';if(n!==menu.h){menu.h=n;if(n)S.tick(1.2)}}}
function upAt(e){if(!aim||e.pointerId!==pid)return;if(e.type!=='pointercancel')pull(e);const q=aim;aim=null;if(e.type==='pointercancel'||st!=='play')return;if(q.p>.06)shoot(q.dx,q.dy,q.f);else{const v=Math.hypot(w.vx,w.vy);w.vx*=.12;w.vy*=.12;ball.vx*=.3;ball.vy*=.3;ball.qx=ball.qy=0;if(v>40){E.play('tick',.5,.55);S.rub(2)}}}
function key(e){if(!on||open)return;const q={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(e.key==='Escape'){toggle();e.preventDefault();e.stopPropagation()}else if(q&&st==='play'&&!menu){if(!e.repeat)shoot(q[0],q[1],.62);e.preventDefault();e.stopPropagation()}else if(st==='down'&&t>DOWN[1]+.3&&t<DOWN[2])t=DOWN[2]}
addEventListener('keydown',key,true);document.addEventListener('visibilitychange',()=>{if(document.hidden&&on&&!open&&st==='play'&&!menu)menu={h:''}});

/* e: what the game lends: see fly() in game.js */
const POOL=['pop','load','mine','bin','lag','hand'],FIRST=[['pop','bin','pop'],['load','mine','load'],['hand','lag','pop']];
function begin(e){E=e;seed=(Math.random()*1e9|0)+1;const n=e.seen||0;if(e.kinds)kinds=e.kinds;else if(n<FIRST.length)kinds=FIRST[n];else{const p=[...POOL].sort(()=>Math.random()-.5),[x,y]=p;kinds=any([[x,y,x],[x,y,p[2]],[y,x,y]])}
  delete P.ipc;delete P.wall0;delete P.wall1;box=document.createElement('div');box.id='dsk';box.setAttribute('role','application');box.setAttribute('aria-label',e.say('หน้าต่างเดินทาง'));box.style.cssText='position:fixed;inset:0;z-index:8;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:default';
  const L=n=>{const q=document.createElement('canvas');q.style.cssText='position:absolute;left:0;top:0;pointer-events:none;will-change:transform;image-rendering:pixelated';if(n)q.style.imageRendering='auto';box.append(q);return q};A=L();B=L(1);C=L();D=L();a=A.getContext('2d');b_=B.getContext('2d');c=C.getContext('2d');d=D.getContext('2d',{willReadFrequently:false});
  st='intro';t=T=0;hp=3;inv=0;crashes=harm=got=nag=0;cp=null;aim=null;menu=null;say_=null;shock=null;ghost=null;hold=null;quake=0;bestU=0;open=false;dream={};wreck=-1;V=0;on=true;size(true);place(land?300:250);snapCam();document.body.append(box);box.onpointerdown=downAt;box.onpointermove=moveAt;box.onpointerup=box.onpointercancel=upAt;S.make()}
function stop(){on=open=false;S.end();if(box)box.remove();box=null;Shatter.level(0);aim=null;E=null}
/* about one time in three, never twice running, and the next chance after the game was updated always */
let since=9;function pick(first,free){if(E||matchMedia('(prefers-reduced-motion:reduce)').matches||!free)return false;if(first){since=0;return true}since++;const p=since<2?0:since===2?.38:since===3?.6:1;if(Math.random()<p){since=0;return true}return false}
return{begin,stop,frame,pick,resize(){if(on&&!open)size(false)},POOL,get on(){return on},get open(){return open},get quiet(){return on&&quietNow()},get dbg(){return{st,t,hp,w,ball,U,V,land,kinds,segs,solids,mines,bins,lags,hands,icons,coins,disks,goal,crashes,harm,cam,z,lw,lh,cp,menu,inv,aim,hot,uOf,vOf,at,guess}},cheat:{shoot:(...q)=>shoot(...q),place,hurt,down,skip,set(q){if('t'in q)t=q.t;if('st'in q)st=q.st;if('hp'in q)hp=q.hp;if('inv'in q)inv=q.inv;if('crashes'in q)crashes=q.crashes},aim(q){aim=q}}}})();
