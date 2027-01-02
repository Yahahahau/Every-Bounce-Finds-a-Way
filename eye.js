/* EyE: the thing behind the picture. Character, slime and torn lines drawn after the game maker's own concept art.
   Its body is a flood that follows the corridors, kept on a grid of 8-unit squares that never moves or stretches with it.
   Near it the picture itself fails: strips of the frame slip sideways, edges break into dashes, the song skips. No colour split anywhere. */
const EyE=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,Q=8,P=3,TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sg=(t,a,b)=>cl((t-a)/(b-a),0,1),sm=u=>u*u*(3-2*u),mix=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a);
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
/* it meets its other half (kin.js): kt is how long it has been staring at it */let kt=9;const kin=()=>typeof Kin!=='undefined'&&Kin.on;
let L=null,on=false,env=null,F=0,stun=0,gaze=null,gcd=6,now=0,tick=0,acc=0,scene=null,end=null,seen=false,quiet=false;
const eye={x:0,y:0,lx:0,ly:0,open:1,blink:0,nb:2,big:1,gx:0,gy:0};

/* ---------- its mazes: a staircase to run along, nothing that makes you turn back ---------- */
const EXTRA=[[],['saw','press'],['mines'],['laser'],['hole'],['saw','laser']];
const SEEDS=[[1,3,4],[1,3,4],[1,2,3],[2,3,4],[1,2,3],[1,3,4],[1,2,3],[1,2,3],[1,3,4],[1,2,3],[1,2,3],[1,2,3],[1,2,3],[1,2,3],[1,2,3],[1,2,3],[1,2,4],[1,2,4],[1,2,3],[1,2,4],[1,2,4],[1,2,4],[3,4,6],[1,3,4],[1,2,4],[1,2,4],[1,3,4],[1,2,3],[1,2,3],[1,2,3],[1,4,7],[10,15,18],[4,8,10],[10,15,16],[3,8,10],[3,6,8]]; // mazes that slow, clumsy pilots have escaped from
function level(l,i,seed){
  const s=l.spec,sp={ch:s.ch,i:s.i,seed:seed||SEEDS[i][Math.random()*SEEDS[i].length|0],n:13+Math.round(s.ch*.8+s.i*.3),d:.12+s.ch*.07+s.i*.02,g:['spikes','pops','mines',...EXTRA[s.ch]],p:[],water:s.water,chase:0,eye:1};
  const maze=growLevel(sp);maze.eye=1;let k=0;for(const e of maze.ents){if(e.k==='sp'&&e.per&&++k%3)e.ink=1;if(e.k==='mine')e.lid=1}maze.F=field(maze);
  return{...l,eye:1,how:'แตะแฟลชหยุด EyE พุ่งชนลูกน้องแรง ๆ เพื่อลบ',maze,dark:dusk(l.c)}}
/* the level's own strongest colour on paper, everything else ink */
function dusk(c){const H=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hx=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
  /* same hue, strong and mid-dark, so the ball stands out from both the paper and the slime */
  const[r,g,b]=H(c[2]),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m||1;let hue=(M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4)*60;if(hue>325||hue<18)hue=225;const L0=hue>40&&hue<190?.36:.46,f=n=>{const k=(n+hue/30)%12;return 255*(L0-.92*L0*Math.max(-1,Math.min(k-3,9-k,1)))},a=[f(0),f(8),f(4)];return[hx([0,1,2].map(i=>mix(246,a[i],.07))),'#0a0a0c',hx(a),'#cf1140']}

/* ---------- how far every square is from the place it came in ---------- */
function field(L,o){
  const b=o?o.box:L.box,M=o?0:220,x0=Math.floor((b[0]-M)/Q)*Q,y0=Math.floor((b[1]-M)/Q)*Q,w=Math.ceil((b[2]+M-x0)/Q),h=Math.ceil((b[3]+M-y0)/Q),n=w*h,air=new Uint8Array(n),wd=new Float32Array(n).fill(1e6),D=new Float32Array(n).fill(1e6);
  for(let j=0;j<h;j++){const ty=Math.round((y0+(j+.5)*Q)/T);for(let i=0;i<w;i++)air[j*w+i]=L.isOpen(Math.round((x0+(i+.5)*Q)/T),ty)?1:0}
  const near=new Int32Array(n).fill(-1),B=Q*1.414; // distance to the wall, in air and in rock alike
  const seedW=(k,o)=>{if(air[k]!==air[o])wd[k]=Q/2};for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;seedW(k,k-1);seedW(k,k+1);seedW(k,k-w);seedW(k,k+w);if(air[k])near[k]=k;else if(wd[k]<1e5)near[k]=air[k-1]?k-1:air[k+1]?k+1:air[k-w]?k-w:k+w}
  const rel=(k,o,c)=>{if(air[k]===air[o]&&wd[o]+c<wd[k]){wd[k]=wd[o]+c;if(!air[k])near[k]=near[o]}};
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;rel(k,k-1,Q);rel(k,k-w,Q);rel(k,k-w-1,B);rel(k,k-w+1,B)}for(let j=h-2;j>0;j--)for(let i=w-2;i>0;i--){const k=j*w+i;rel(k,k+1,Q);rel(k,k+w,Q);rel(k,k+w+1,B);rel(k,k+w-1,B)}
  const s=L.segs[0],sx=o?o.x:-s.dx*2.4*T,sy=o?o.y:-s.dy*2.4*T,at=(x,y)=>Math.floor((y-y0)/Q)*w+Math.floor((x-x0)/Q),bk=[];const push=(k,d)=>{if(d<D[k]){D[k]=d;(bk[d/Q|0]||(bk[d/Q|0]=[])).push(k)}};push(at(sx,sy),0);
  for(let q=0;q<bk.length;q++){const a=bk[q];if(!a)continue;for(let m=0;m<a.length;m++){const k=a[m],d=D[k];if((d/Q|0)!==q)continue;for(const[o,c]of[[1,Q],[-1,Q],[w,Q],[-w,Q],[w+1,B],[w-1,B],[-w+1,B],[-w-1,B]])if(air[k+o])push(k+o,d+c)}bk[q]=null}
  const G=new Float32Array(n);for(let k=0;k<n;k++){if(air[k]){const u=Math.max(0,1-wd[k]/74);G[k]=D[k]-175*u*u}else G[k]=near[k]>=0&&wd[k]<190?D[near[k]]-175+wd[k]*1.9:1e6}
  if(o)return{x0,y0,w,h,G,D};
  const line=[],pts=[[sx,sy]];for(const g of L.segs)pts.push([(g.x+g.dx*g.L)*T,(g.y+g.dy*g.L)*T]);for(let i=1;i<pts.length;i++){const[a,c]=[pts[i-1],pts[i]],l=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let u=0;u<l;u+=16){const X=a[0]+(c[0]-a[0])*u/l,Y=a[1]+(c[1]-a[1])*u/l,d=D[at(X,Y)];if(d<1e5&&(!line.length||d>line.at(-1)[2]))line.push([X,Y,d])}}
  return{x0,y0,w,h,G,D,at,line,sx,sy,dx:s.dx,dy:s.dy}}
const cell=(A,x,y)=>{const f=L.F,i=Math.floor((x-f.x0)/Q),j=Math.floor((y-f.y0)/Q);return i<0||j<0||i>=f.w||j>=f.h?1e6:A[j*f.w+i]},distOf=b=>cell(L.F.D,b.x,b.y);
function place(d){const l=L.F.line;if(d<=l[0][2])return[l[0][0]+L.F.dx*(d-l[0][2]),l[0][1]+L.F.dy*(d-l[0][2])];let a=0,b=l.length-1;while(b-a>1){const m=a+b>>1;l[m][2]<=d?a=m:b=m}const k=cl((d-l[a][2])/(l[b][2]-l[a][2]||1),0,1);return[mix(l[a][0],l[b][0],k),mix(l[a][1],l[b][1],k)]}

/* ---------- the chase (runs on game time, so slow motion slows it too) ---------- */
const START=-10;
function begin(m,e,live){L=m&&m.eye?m:null;on=!!L;env=e;F=START;stun=0;gaze=null;gcd=7;jam=[];nextJam=rnd(7,12);Crash.stop();end=null;scene=null;seen=false;quiet=!live;kt=0;if(L){const p=place(F-20);eye.x=p[0];eye.y=p[1];eye.open=1;eye.big=1;eye.lx=eye.ly=0}else sound.off()}
function step(dt,b,st,ch){
  if(!on||scene||end||st==='win'||lead)return;const d=distOf(b);if(d>1e5)return;const ahead=d-F,v0=116+ch*10.5;
  if(stun>0)stun-=dt;else if(st==='ready'){if(ahead>158)F+=dt*22}
  /* it cannot believe what it sees, and forgets to move. Later it wants it back all the more */else if(kin()&&kt<1.9&&!quiet){kt+=dt;eye.open=Math.max(eye.open,1.12);if(kt-dt<=0)sound.look()}
  else F+=dt*(gaze&&gaze.t>.55?.35:1)*(kin()&&!quiet&&d>L.F.line.at(-1)[2]*.6?1.07:1)*v0*(ahead<250?cl(.56+ch*.035,.5,.74):ahead<620?1:ahead<1200?cl(1.45+ch*.1,1.3,1.95):cl(2.5+ch*.18,2.2,3.4));
  /* it looks, it aims, and where it looks the picture breaks */
  const X=b.x-eye.x,Y=b.y-eye.y,l=Math.hypot(X,Y)||1;
  if(gaze){gaze.t+=dt;if(gaze.t<.6){gaze.ux=X/l;gaze.uy=Y/l}else if(!gaze.len){gaze.len=far(eye.x,eye.y,gaze.ux,gaze.uy);sound.charge()}if(gaze.t>1.15&&!gaze.shot){gaze.shot=1;sound.ray()}if(gaze.t>1.6)gaze=null}
  else if(!quiet&&st==='play'&&stun<=0&&(gcd-=dt)<0&&l>190&&l<780&&env.clear(eye.x,eye.y,b.x,b.y)){gaze={t:0,ux:X/l,uy:Y/l,len:0};gcd=rnd(cl(8-ch*.6,5,9),cl(11-ch*.6,8,12));sound.look()}
}
const far=(x,y,ux,uy)=>{let d=50;while(d<900&&L.isOpen(Math.round((x+ux*d)/T),Math.round((y+uy*d)/T)))d+=6;return d};
const onRay=(x,y,r)=>gaze&&gaze.len&&segD(x,y,eye.x,eye.y,eye.x+gaze.ux*gaze.len,eye.y+gaze.uy*gaze.len)<r;
function hit(b){if(!on||end||scene||lead)return null;if(cell(L.F.G,b.x,b.y)<F+3||Math.hypot(b.x-eye.x,b.y-eye.y)<52)return{k:'eye'};if(gaze&&gaze.t>1.15&&gaze.t<1.5&&onRay(b.x,b.y,24))return{k:'gaze'};return null}
const risk=(x,y,t)=>cell(L.F.G,x,y)<F+30+t*150||!!(gaze&&gaze.len&&onRay(x,y,34));
function flash(c){if(!on)return;stun=2.8;F-=150;gaze=null;gcd=Math.max(gcd,3);sound.flash();burst(.5);white=1;wx=c.x;wy=c.y}
/* its own stare comes back to it */
function mirror(){if(!on)return;stun=2.3;F-=70;gaze=null;gcd=Math.max(gcd,7);sound.flash();burst(.9);white=.45;wx=eye.x;wy=eye.y;eye.big=1.35}
function back(c){if(on)F=Math.min(F,cell(L.F.D,c.x,c.y)-430);gaze=null}
/* a film leads it: {F, x, y, open, big, sy, power, red, wide, gaze, field(x,y,distance), keep} */
let lead=null;
let white=0,wx=0,wy=0,power=0,hold=0,strips=[],full=0;const burst=p=>{full=Math.max(full,p)};

/* ---------- slime ---------- */
const gc=document.createElement('canvas'),gx=gc.getContext('2d');let img=null,u32=null;
let gt=null; // what the slime canvas holds: tick, corner, size, and the box that is not empty
function goo(x,vx0,vy0,vx1,vy1){
  if(!on)return;const f=L.F,hold=gt;let i0=Math.max(0,Math.floor((vx0-f.x0)/Q)),j0=Math.max(0,Math.floor((vy0-f.y0)/Q)),i1=Math.min(f.w,Math.ceil((vx1-f.x0)/Q)),j1=Math.min(f.h,Math.ceil((vy1-f.y0)/Q));
  if(hold&&hold.f===f&&hold.k===tick&&i0>=hold.i0&&j0>=hold.j0&&i1<=hold.i1&&j1<=hold.j1&&Math.abs(F-hold.F)<Q*4)return lay(x,f,hold);
  i0=Math.max(0,i0-8);j0=Math.max(0,j0-8);i1=Math.min(f.w,i1+8);j1=Math.min(f.h,j1+8);const w=i1-i0,h=j1-j0;if(w<1||h<1)return;let a0=w,b0=h,a1=-1,b1=-1;
  if(gc.width!==w||gc.height!==h||!img){gc.width=w;gc.height=h;img=gx.createImageData(w,h);u32=new Uint32Array(img.data.buffer)}
  [a0,b0,a1,b1]=flood(u32,w,h,f,F,i0,j0,tick,stun>0?1.7:lead&&lead.amp||1,lead&&lead.field);
  gt={f,k:tick,F,i0,j0,i1,j1,a:a0,b:b0,w:a1-a0+1,h:b1-b0+1};if(a1>=0)gx.putImageData(img,0,0,a0,b0,gt.w,gt.h);lay(x,f,gt)}
/* the slime itself: which squares are black at this tick. f: the distances, F: how far it has come, (i0,j0): the corner of the piece that is wanted */
function flood(u32,w,h,f,F,i0,j0,tick,amp,fd){let a0=w,b0=h,a1=-1,b1=-1;
  const t=tick/12,tk=tick>>1,K=0xff000000,far=calm?0:270,S1=new Float32Array(w);for(let i=0;i<w;i++)S1[i]=Math.sin((i+i0)*.23+t*1.7)*13;
  for(let j=0;j<h;j++){const J=j+j0,s2=Math.sin(J*.29-t*1.3)*12;for(let i=0;i<w;i++){const I=i+i0,g=fd?fd(f.x0+(I+.5)*Q,f.y0+(J+.5)*Q,f.G[J*f.w+I]-F):f.G[J*f.w+I]-F;let v=0;
    if(g<far){if(g<-70)v=K;else{const n=(S1[i]+s2+Math.sin((I+J)*.11+t*2.3)*14+(h2(I>>1,J>>1,tk)-.5)*20)*amp;v=g+n<0?K:0;if(!calm){const a=h2((I+(J&1)*2)/4|0,J,tk+(J%3));if(v){if(g>-46&&a>.972)v=0}else if(g<96&&a>1-.016*(1-g/96))v=K}/* (drops only close by: further out they were lines in the picture, not slime) */}}u32[j*w+i]=v;if(v){if(i<a0)a0=i;if(i>a1)a1=i;if(j<b0)b0=j;b1=j}}}return[a0,b0,a1,b1]}
function lay(x,f,g){if(g.w<1)return;x.save();x.imageSmoothingEnabled=false;x.drawImage(gc,g.a,g.b,g.w,g.h,f.x0+(g.i0+g.a)*Q,f.y0+(g.j0+g.b)*Q,g.w*Q,g.h*Q);x.restore()}

/* ---------- the eye, on its own small grid ---------- */
const ec=document.createElement('canvas');ec.width=ec.height=44;const ex=ec.getContext('2d',{willReadFrequently:true});
function lids(c,X,Y,r,open,lx,ly,ink,paper){c.fillStyle=ink;c.beginPath();c.arc(X,Y,r,0,TAU);c.fill();if(open<.04){c.fillStyle=paper;c.fillRect(X-r*.72,Y-r*.03,r*1.44,Math.max(1,r*.06));return}
  const a=r*.78,h=r*.92*open;c.save();c.beginPath();c.moveTo(X-a,Y);c.quadraticCurveTo(X,Y-h,X+a,Y);c.quadraticCurveTo(X,Y+h,X-a,Y);c.clip();c.fillStyle=paper;c.fillRect(X-r,Y-r,r*2,r*2);c.fillStyle=ink;c.beginPath();c.arc(X+lx*r*.19,Y+ly*r*.12,r*.43,0,TAU);c.fill();c.restore()}
const crisp=(c,w,h)=>{const d=c.getImageData(0,0,w,h),a=d.data;for(let i=0;i<a.length;i+=4){const o=a[i+3]>110;a[i+3]=o?255:0;const v=a[i]>120?255:0;a[i]=a[i+1]=a[i+2]=v}c.putImageData(d,0,0)};
/* the eye with its rows slipping, from its own small sheet */
function orb(x,ec,eye,power,seed=0){const n=ec.width,X=Math.round((eye.x+eye.gx)/P)*P,Y=Math.round((eye.y+eye.gy)/P)*P,z=n*P;x.save();x.imageSmoothingEnabled=false;
  for(let j=0;j<n;){const h=1+Math.floor(h2(j,tick>>1,7+seed)*6),a=h2(j,tick>>1,3+seed),o=calm?0:a>.9-.25*power?Math.round((h2(j,tick>>1,5+seed)-.5)*(8+22*power))*P:0;const q=Math.min(h,n-j);if(!(a>.97&&!calm)){if(!o)x.drawImage(ec,0,j,n,q,X-z/2,Y-z/2+j*P,z,q*P);else{const A=(h2(j,tick>>1,9+seed)*5|0)*n/8|0,B=Math.min(n,A+Math.ceil(n/8)*(1+(h2(j,tick>>1,11+seed)*5|0)));for(const[f,t,s]of[[0,A,0],[A,B,o],[B,n,0]])if(t>f)x.drawImage(ec,f,j,t-f,q,X-z/2+f*P+s,Y-z/2+j*P,(t-f)*P,q*P)}}j+=h}
  x.restore()}
/* an eye that stays in one place: the same body, the same look, the same lids and nerves as the one that hunts */
function still(x,y){const c=document.createElement('canvas');c.width=c.height=66;return{x,y,lx:0,ly:0,open:0,blink:0,nb:rnd(.5,3),big:.9,gx:0,gy:0,c,g:c.getContext('2d',{willReadFrequently:true}),k:-1}}
function mind(E,b,real,near,shut){const X=b.x-E.x,Y=b.y-E.y,l=Math.hypot(X,Y)||1,e=1-Math.exp(-real*9);E.lx+=(X/l-E.lx)*e;E.ly+=(Y/l-E.ly)*e;if(!calm&&!shut&&Math.random()<real*1.6){E.gx=rnd(-18,18);E.gy=rnd(-12,12)}else if(Math.random()<real*12)E.gx=E.gy=0;
  E.nb-=real;if(E.nb<0){E.nb=rnd(1.6,4.5);E.blink=.16}E.blink-=real;const o=shut||E.blink>0?0:.86+.14*near;E.open+=(o-E.open)*(1-Math.exp(-real*(shut?5:26)));E.big+=((shut?.8:.92+.08*near)-E.big)*(1-Math.exp(-real*9))}
function iris(x,E,tk,power,seed){if(E.k!==tk){E.k=tk;E.g.clearRect(0,0,66,66);lids(E.g,33,33,Math.min(31,46*E.big/P),E.open,E.lx,E.ly,'#000','#fff');crisp(E.g,66,66)}orb(x,E.c,E,power,seed)}
function body(x){
  if(!on||scene&&scene.t<CUT[2]+.35)return;const n=66;if(ec.k!==tick){ec.k=tick;if(ec.width!==n)ec.width=ec.height=n;ex.clearRect(0,0,n,n);lids(ex,n/2,n/2,Math.min(31,46*eye.big/P),eye.open,eye.lx,eye.ly,'#000','#fff');crisp(ex,n,n)}
  if(lead&&lead.sy&&lead.sy!==1){x.save();x.translate(eye.x,eye.y);x.scale(1,lead.sy);x.translate(-eye.x,-eye.y);orb(x,ec,eye,power);x.restore()}else orb(x,ec,eye,power);
  if(gaze&&gaze.t>.12){const q=gaze,len=q.len||far(eye.x,eye.y,q.ux,q.uy),fire=q.t>1.15&&q.t<1.5;x.fillStyle='#000';for(let d=46;d<len;d+=Q){const a=h2(d/Q|0,tick,11),X=eye.x+q.ux*d,Y=eye.y+q.uy*d;if(fire){const w=(20+a*26)*(1-sg(q.t,1.4,1.5))*(q.w||1);x.fillRect(Math.round((X-w/2)/Q)*Q,Math.round((Y-w/2)/Q)*Q,Math.round(w/Q+1)*Q,Math.round(w/Q+1)*Q)}else if(q.t<1.15&&a>(q.len?.3:.62)){const w=q.len?6:4;x.fillRect(X-w/2,Y-w/2,w,w)}}
    if(fire){x.fillStyle='#fff';for(let d=46;d<len;d+=Q)if(h2(d/Q|0,tick,12)>.35){const z=7*(q.w||1);x.fillRect(eye.x+q.ux*d-z/2,eye.y+q.uy*d-z/2,z,z)}}}
}
/* spikes and mines that belong to it */
function spike(x,e,o,q){const n=Math.max(3,Math.round(e.len/Q)),w=e.len/n,H=e.h*o;x.fillStyle='#000';for(let i=0;i<n;i++){const u=(i+.5)/n*3%1,a=-e.len/2+i*w,k=1-Math.abs(u-.5)*1.7,j=h2(i,tick>>1,e.x|0);let h=Math.max(0,Math.round(H*k*(.86+.2*j)/Q)*Q);if(H<8||h<Q)h=(q>.36&&q<.6?j>.35:j>.72)?Q:0;if(!h)continue;const X=e.x+e.dx*a,Y=e.y+e.dy*a,X1=X+e.dx*w+e.sx*h,Y1=Y+e.dy*w+e.sy*h;x.fillRect(Math.min(X,X1)-.3,Math.min(Y,Y1)-.3,Math.abs(X1-X)+.6,Math.abs(Y1-Y)+.6)}}
function mine(x,X,Y,r,b,e){const n=Math.ceil(r*2/P)+2,c=e.cv||(e.cv=document.createElement('canvas'));if(e.ck!==tick){e.ck=tick;const g=e.cg||(e.cg=c.getContext('2d',{willReadFrequently:true})),l=Math.hypot(b.x-X,b.y-Y)||1,k=.75+.25*Math.sin(now*3+e.x);if(c.width!==n)c.width=c.height=n;g.clearRect(0,0,n,n);lids(g,n/2,n/2,r/P,h2(e.x|0,now*1.1|0,2)>.86?0:k,(b.x-X)/l,(b.y-Y)/l,'#000','#fff');crisp(g,n,n)}x.save();x.imageSmoothingEnabled=false;x.drawImage(c,Math.round((X-n*P/2)/P)*P,Math.round((Y-n*P/2)/P)*P,n*P,n*P);x.fillStyle='#000';for(let i=0;i<5;i++){const a=h2(i,tick>>1,X|0)*TAU,d=r+4+h2(i,tick>>1,9)*14;x.fillRect(X+Math.cos(a)*d-6,Y+Math.sin(a)*d-2,12,4)}x.restore()}
function lamp(x,c,ac,ink,k){x.save();x.translate(c.x,c.y);if(!c.on){const p=1+.12*Math.sin(now*4);x.fillStyle=ac;x.globalAlpha=.16;x.beginPath();x.arc(0,0,46*p,0,TAU);x.fill();x.globalAlpha=1;x.beginPath();for(let i=0;i<16;i++){const a=i*TAU/16+now*.5,r=i%2?17:32*p;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.fillStyle='#fff';x.beginPath();x.arc(0,0,10,0,TAU);x.fill()}else{x.strokeStyle=ink;x.globalAlpha=.3;x.lineWidth=3;x.setLineDash([6,9]);x.beginPath();x.arc(0,0,24,0,TAU);x.stroke()}x.restore()}

/* ---------- behind the walls: it has eaten everything there. Nothing is left but black, and eyes, near and far, all of them on you ---------- */
const PUP=[[0,0],...Array.from({length:8},(_,i)=>[Math.cos(i*TAU/8),Math.sin(i*TAU/8)])],LID=[0,.22,.6,1],bank={};
function look(o,d,c){const k=o+'|'+d+c;if(bank[k])return bank[k];const n=34,q=document.createElement('canvas');q.width=q.height=n;const g=q.getContext('2d',{willReadFrequently:true});lids(g,n/2,n/2,16,LID[o],PUP[d][0]*1.15,PUP[d][1]*1.5,'#000','#fff');const im=g.getImageData(0,0,n,n),a=im.data,C=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));for(let p=0;p<n*n;p++){const X=p%n-n/2+.5,Y=(p/n|0)-n/2+.5,r=Math.hypot(X,Y),w=r<14.2&&a[p*4]>120;a[p*4+3]=r<16?255:0;for(let m=0;m<3;m++)a[p*4+m]=w?C[m]:0}g.putImageData(im,0,0);return bank[k]=q}
/* three depths: [cell, size, how much it moves with the camera, colour] */
const DEEP=[[92,58,.1,'#3c3c42'],[150,104,.22,'#8c8c94'],[262,190,.42,'#ffffff']];
function rear(x,W,H,cx,cy,bx,by){if(!on||!seen)return false;x.save();x.fillStyle='#000';x.fillRect(0,0,W,H);x.imageSmoothingEnabled=false;const gz=Math.max(.62,Math.min(1.25,Math.sqrt(W*H)/900)),wide=stun>0,wink=kin()&&Kin.shut;
  DEEP.forEach(([cell,size,par,col],l)=>{const c=cell*gz,ox=cx*par,oy=cy*par,i0=Math.floor(ox/c)-1,j0=Math.floor(oy/c)-1;for(let j=j0;j*c<oy+H+c;j++)for(let i=i0;i*c<ox+W+c;i++){const a=h2(i,j,l*7+1);if(l===2&&a>.74||l===1&&a>.93)continue;const s=size*gz*(.62+.5*h2(i,j,l*7+2)),X=(i+.5+(h2(i,j,l*7+3)-.5)*.7)*c-ox+(j&1?c*.3:0),Y=(j+.5+(h2(i,j,l*7+4)-.5)*.7)*c-oy;if(X<-s||Y<-s||X>W+s||Y>H+s)continue;
    /* each has its own rhythm: long open, a quick blink, sometimes gone for a while */
    const T=calm?1:now*(.16+.12*h2(i,j,l*7+5))+h2(i,j,l*7+6)*9,f=T%1,cyc=h2(i+(T|0)*31,j,l+40),bl=f<.012||f>.985?0:f<.026||f>.97?1:f<.04||f>.955?2:3;let o=cyc>.86?0:bl;if(!calm&&h2(i*3+(now*5|0),j,l)>.994)o=1;if(wide)o=h2(i,j,tick>>1)>.5?0:1;/* all of them shut with the one that is their kin */if(wink)o=0;
    const dx=bx-X,dy=by-Y,d=Math.hypot(dx,dy);let g=0;if(d>s*.35){const q=Math.atan2(dy,dx)+(h2(i,j,(now*.7|0)+l)>.93?2:0);g=1+((Math.round(q/TAU*8)%8)+8)%8}if(o===0&&l<2)continue;
    const j1=!calm&&h2(i,tick>>1,j+l*50)>.975?Math.round((h2(i,tick,j)-.5)*6)*4:0;x.drawImage(look(o,g,gaze&&l===2&&h2(i,j,77)>.7||lead&&lead.red&&h2(i,j,78)<lead.red?'#ff2850':col),Math.round((X-s/2)/2)*2+j1,Math.round((Y-s/2)/2)*2,Math.round(s/2)*2,Math.round(s/2)*2)}});
  x.fillStyle='#fff';if(!calm)for(let i=0;i<26;i++){const k=(tick>>2)+i*7;x.globalAlpha=.35;x.fillRect(Math.round(h2(i,k,21)*W/6)*6,Math.round(h2(i,k,22)*H/6)*6,6*(1+(h2(i,k,23)*4|0)),4)}x.restore();return true}

/* ---------- the tearing: strips of the finished frame, put back in the wrong place ---------- */
const tc=document.createElement('canvas'),tx=tc.getContext('2d',{alpha:false});
function plan(W,H,cx,cy,R){strips=[];const seed=()=>Math.random()*1e9|0,put=(x,y,w,h,o)=>{for(const s of Tear.clump(seed(),x,y,w,h,o))strips.push(s)};
  /* round the eye: a few clumps, dense in the middle, frayed at the ends */
  for(let i=0,n=1+Math.round(power*2.2+full*2);i<n;i++){const w=rnd(.9,2.3)*R,h=rnd(.18,.62)*R*(.6+power*.7);put(cx+rnd(-.75,.75)*R-w/2,cy+(rnd(-1,1)+rnd(-1,1))/2*R*1.1-h/2,w,h,{cell:22,unit:1.7,fill:.3+.4*power,far:22+58*power})}
  /* a jolt goes through the whole screen, still in pieces of every length */
  if(full>.12)for(let i=0,n=1+Math.round(full*3);i<n;i++){const h=rnd(.08,.3)*H;put(-20,rnd(-.05,.95)*H,W+40,h,{cell:Math.max(28,W/26),unit:2.1,fill:.35+.4*full,far:30+110*full})}
  if(power>.05)put(0,H*rnd(.62,.8),W,H*rnd(.08,.24),{cell:26,unit:1.8,fill:.12+.25*power,far:44}); // the sound bars at the bottom skip as well
  if(strips.length>240){const k=240/strips.length;strips=strips.filter(()=>Math.random()<k)}}
/* reading the big canvas back is the dearest thing in the whole frame, so it is done only when the strips change (about twelve times a second)
   and only for the part they need. In between the strips hold their old picture, which is what a torn screen does anyway */
function grab(cv,D){if(tc.width!==cv.width||tc.height!==cv.height){tc.width=cv.width;tc.height=cv.height}let a=1e9,b=1e9,c=0,d=0;for(const s of strips){a=Math.min(a,s.x);b=Math.min(b,s.y);c=Math.max(c,s.x+s.w);d=Math.max(d,s.y+s.h)}
  a=cl(a*D|0,0,cv.width);b=cl(b*D|0,0,cv.height);c=cl(Math.ceil(c*D)+2,0,cv.width)-a;d=cl(Math.ceil(d*D)+2,0,cv.height)-b;if(c>0&&d>0)tx.drawImage(cv,a,b,c,d,a,b,c,d)}
function tear(x,cv,D,W,H,cx,cy,R,real){
  full=Math.max(0,full-real*1.5);if(calm||!env.tear()||power<.07&&full<.03)return;hold-=real;if(hold<=0){hold=rnd(.045,Math.random()<.25?.24:.1);if(Math.random()<.2)strips=[];else{plan(W,H,cx,cy,R);grab(cv,D);if(full>.25||Math.random()<.2)Shatter.see('tear',Math.max(power*.7,full),hold+.08)}}if(!strips.length)return;
  x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;
  for(const s of strips){const sx=cl(s.x*D|0,0,cv.width-2),sy=cl(s.y*D|0,0,cv.height-2),w=Math.min(cv.width-sx,Math.max(2,s.w*D|0)),h=Math.min(cv.height-sy,Math.max(2,s.h*D|0));if(s.k>.93)/* one column, drawn out */x.drawImage(tc,sx,sy,1,h,sx,sy,w,h);else x.drawImage(tc,sx,sy,w,h,sx+s.dx*D|0,sy+s.dy*D|0,w,h)}
  x.restore()}

/* ---------- sound: its own noises, and the song coming apart ---------- */
const sound=(()=>{let k=null,nb=null,next=0,bars=null,bh=0;const V=()=>quiet?0:env.vol(),T=()=>k.ac_.currentTime,get=()=>{const a=env&&env.audio();if(!a||quiet||V()<.01)return null;if(k&&k.ac_!==a){k=null;next=0}if(!k){k=synth(a,env.out()||a.destination,0,0);k.ac_=a;const n=a.sampleRate*.6|0;nb=a.createBuffer(1,n,a.sampleRate);const d=nb.getChannelData(0);let v=0,c=0;for(let i=0;i<n;i++){if(c--<=0){c=8+Math.random()*150|0;v=Math.random()<.35?0:Math.random()*2-1}d[i]=v}}k.M.gain.value=V();return k};
  const zap=(d=.08,v=.2,r=1)=>{if(!get())return;if(Glitch.ready){if(Math.random()<.3)Glitch.any();else Glitch.play(d>.25?'blast':Math.random()<.7?'blast':'hum',{d,v:v*1.3,r:r*rnd(.8,1.25),rev:Math.random()<.25});return}const a=k.ac_,s=a.createBufferSource(),g=a.createGain();s.buffer=nb;s.playbackRate.value=r;g.gain.value=v*V();s.connect(g).connect(env.out()||a.destination);s.start(a.currentTime,Math.random()*.4,d)};
  const buzz=(dur,v,len)=>{if(!get())return;const a=k.ac_,s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter(),o=Math.random()*.4;s.buffer=nb;s.loop=true;s.loopStart=o;s.loopEnd=o+len;f.type='lowpass';f.frequency.value=3200;g.gain.value=v*V();s.connect(f).connect(g).connect(env.out()||a.destination);s.start(a.currentTime,o,dur)};
  return{zap,
    hang(dur,hard){if(Shatter.freeze(dur,hard)){if(hard&&get()){k.thump(T(),.9,150)}return}const l=rnd(.045,.11);Music.bug&&Music.bug.jam(dur,hard?[[.13,0],[.085,dur*.3],[.05,dur*.55],[.028,dur*.8]]:Math.random()<.4?[[l,0],[l*.5,dur*.6]]:[[l,0]]);if(Glitch.ready&&get())Glitch.stick(dur,hard?[[.16,0,1],[.09,dur*.25,.9],[.05,dur*.5,.8],[.026,dur*.72,.7],[.013,dur*.9,.6]]:[[[rnd(.05,.12),0,rnd(.8,1.3)]],[[.11,0,1],[.045,dur*.5,1.3]],[[.03,0,.7]],[[.02,0,1.6],[.08,dur*.35,.8]]][Math.random()*4|0],{v:hard?.42:.3,part:!hard&&Math.random()<.3?'hum':'blast'});else buzz(dur,hard?.13:.07,hard?.031:rnd(.02,.05))},
    off(){Music.bug&&Music.bug.reset();Glitch.bed(0)},
    drone(){if(get()){const t=T();k.pad([-36,-35,-29],t,3.4,.2,300);k.swell([-24,-23],t+.3,t+2.9,.12,90,900,0);k.air(t,2.8,.12,120,900,1.6,.5,.7)}},
    lid(){if(get()){const t=T();k.slide(60,150,t,.5,.4,'sawtooth');k.air(t,.4,.16,300,2600,.1,.4)}},
    slam(){if(get()){const t=T();k.thump(t,1,190);k.slide(110,28,t,1.3,.7);k.pad([-36,-30,-24,-23],t,2.2,.22,900);k.air(t,.9,.3,4200,160,.004,.6)}if(get()){Glitch.play('blast',{v:.5,r:.62});Glitch.play('die',{v:.4,r:.8,at:1.5})}},
    look(){if(get()){const t=T();k.slide(300,520,t,.5,.12,'triangle')}if(get())Glitch.play('chop',{v:.26,r:1.5})},charge(){if(get())k.slide(240,1300,T(),.5,.13,'square');zap(.09,.16,2)},
    ray(){if(get()){const t=T();k.thump(t,.8,220);k.slide(900,60,t,.4,.3,'sawtooth')}if(get())Glitch.play('blast',{d:.4,v:.42,r:1.7,to:.6});Music.bug&&Music.bug.stutter(.07,3)},
    flash(){if(get()){const t=T();[0,7,12,19].forEach((n,i)=>k.bell(n+3,t+i*.03,.07,0));k.air(t,.5,.3,6000,900,.003,.6);k.slide(700,90,t+.1,.6,.22,'sawtooth')}zap(.12,.2,.6)},
    dead(){if(get()){const t=T();for(let i=0;i<9;i++){const u=t+i*.075;k.blip(-9,u,.2,.05);}k.slide(180,24,t+.7,1.4,.6,'sawtooth');k.thump(t+1.5,1,160);k.pad([-36,-35,-30],t+1.5,2.4,.24,500)}zap(.5,.4,.5)},
    /* the song never stops: it skips, gets crushed, rings like metal and shakes, harder as it comes closer */
    song(real,p,d){const B=Music.bug;if(!B)return;if(Shatter.ready){Shatter.level(d??.06+p*p*.62);if(on&&!scene&&!end)Glitch.bed(p*p*.16,.8+p*.3);B.wow(.006+p*.017);next-=real;if(next<0){next=rnd(.7,2.4)*(1.25-p*.8);if(get()){k.thump(T(),.3+p*.4,150);zap(rnd(.05,.12),.06+p*.12,rnd(.45,1.6))}}return}if(on&&!scene&&!end)Glitch.bed(p*p*.16,.8+p*.3);B.grit(.18+p*.6);B.wow(.006+p*.017);next-=real;if(next<0){next=rnd(.4,1.7)*(1.25-p*.8);const r=Math.random(),hit=()=>{if(get()){k.thump(T(),.35+p*.45,150);zap(rnd(.05,.14),.08+p*.14,rnd(.45,1.6))}};
      if(r<.25)B.stutter(rnd(.045,.15),2+Math.random()*6|0);else if(r<.38){const l=rnd(.04,.11);B.stutter(l,rnd(.6,1.4)/l|0);B.smash(rnd(.3,.7));hit();next+=1}else if(r<.75){B.smash(rnd(.25,.9));hit()}else{B.stutter(rnd(.02,.05),rnd(8,20)|0);B.smash(rnd(.15,.45));hit()}}
      bh-=real;if(bh<0){bh=rnd(.05,.32);const r=Math.random();bars=r<.45*p+.12?[...Music.bars].map((v,i,a)=>r<.05+.1*p?(i%3?0:1):a[(i*7+5)%a.length]):r<.7*p?[...Music.bars]:null}if(bars)Music.bars.set(bars)}}})();

/* ---------- the opening film: about seven seconds, a tap skips it ---------- */
/* ---------- the machine itself gives out: a few hitches, then it hangs ---------- */
let jam=[],jt=0,nextJam=11;
const hang=(dur,q,o)=>{if(calm||!env.tear())return;Crash.start(dur,q,o);sound.hang(dur,o&&o.hard)};
function hitch(real,st,p){if(calm||!env.tear())return;if(jam.length){if((jt-=real)<=0){const j=jam.shift();jt=j.gap;hang(j.d,j.q,j)}return}
  if(st!=='play'||stun>0)return;nextJam-=real;if(nextJam>0)return;nextJam=rnd(9,17)*(1.25-.5*p);jam=[];for(let i=0,n=1+Math.random()*4|0;i<n;i++)jam.push({d:rnd(.07,.15),q:0,plain:true,gap:rnd(.05,.14)});if(Math.random()<.8)jam.push({d:rnd(.65,1.25),q:rnd(.35,.62),gap:.1});jt=0}
const CUT=[.55,1.15,1.75,2.55,3.55,4.05,5.55,6.6];let title=null;
function word(s,px,font){const c=document.createElement('canvas'),g=c.getContext('2d');g.font=font.replace('$',px);const w=Math.ceil(g.measureText(s).width)+8,h=Math.ceil(px*1.5);c.width=w;c.height=h;g.font=font.replace('$',px);g.textBaseline='middle';g.fillStyle='#fff';g.fillText(s,4,h/2);crisp(g,w,h);return c}
function start(again,done){if(!on)return;scene={t:0,r:again?1.35:1,done,k:-1};seen=false;title=null;F=-190;eye.open=0;eye.big=1.15;const p=place(START-20);eye.x=p[0];eye.y=p[1];if(calm)scene.t=CUT[5]}
function skip(){if(end){if(end.t>2.1&&!end.go){end.go=1;env.again()}return true}if(!scene)return false;if(scene.t>.4&&scene.t<CUT[6])finish(true);return true}
function finish(cut){const s=scene;if(!s)return;scene=null;if(!seen){seen=true;env.paint()}F=START;eye.open=1;eye.big=1;gcd=6;Music.bug&&Music.bug.reset();Mosh.hold(1.6,{force:1});if(cut){Crash.stop();burst(.7);sound.zap(.12,.2,1)}s.done()}
function film(real,b){const s=scene;s.t+=Math.min(real,.05)*s.r;const t=s.t;let k=-1;while(k<CUT.length-1&&t>=CUT[k+1])k++;
  while(s.k<k){s.k++;switch(s.k){case 0:burst(.28);sound.zap(.07,.22,1.3);Music.bug?.smash(.2);break;case 1:burst(.85);sound.zap(.2,.3,.8);hang(.62,.5,{text:'ILLEGAL INSTRUCTION'});sound.drone();break;case 2:Music.bug?.bend(.6,1.6);sound.zap(.3,.12,.4);break;case 3:sound.lid();break;case 4:burst(.5);sound.zap(.1,.3,1.5);break;case 5:burst(1);sound.slam();seen=true;env.paint();Music.bug?.stutter(.12,5);break;case 6:burst(.8);sound.zap(.16,.28,.9);break;case 7:finish()}}
  if(!scene)return;F=t<CUT[2]?-190:mix(-190,START+4,sm(sg(t,CUT[2],CUT[3]+.5)));
  const g=t-CUT[3];/* it wakes: a crack of light, the lid sticks, flutters, opens half. It looks where nobody is, looks where nobody is, shuts, and opens on you. Then it opens all the way */
  if(t<CUT[4]){eye.open=g<=0?0:keysAt(WAKE,g);const X=g<.4?-.35:g<.64?-1:g<.88?1:.1,Y=g<.4?.7:g<.64?.05:g<.88?-.1:-.2,e=1-Math.exp(-real*40);eye.lx+=(X-eye.lx)*e;eye.ly+=(Y-eye.ly)*e}else{const w=t-CUT[4];eye.open=w<.05?.72-w*4:mix(.52,1.2,sm(cl((w-.05)/.13,0,1)))-.12*sm(cl((w-.3)/.4,0,1));eye.big=1.15+.24*Math.exp(-w*5)*Math.sin(w*17);aimEye(b,real,30)}}
const lidTo=(e,o,real)=>{const d=o-e.open;e.open+=d*(1-Math.exp(-real*(d<0?44:o>1.05?24:13)))};
/* it does not follow a thing smoothly: it fixes it, loses it, and jumps after it. The further off, the sooner the jump */
const aimEye=(b,real,k=9)=>{const X=b.x-eye.x,Y=b.y-eye.y,l=Math.hypot(X,Y)||1,tx=X/l,ty=Y/l;eye.fx??=tx;eye.fy??=ty;eye.ft=(eye.ft||0)-real;const d=Math.hypot(tx-eye.fx,ty-eye.fy);if(d>.2||eye.ft<0){eye.ft=rnd(.28,1.15);const j=calm?0:.05;eye.fx=tx+rnd(-j,j);eye.fy=ty+rnd(-j,j)}const e=1-Math.exp(-real*Math.max(k,38));eye.lx+=(eye.fx-eye.lx)*e;eye.ly+=(eye.fy-eye.ly)*e};
/* a list of [when, value]: what lids do when something wakes up */
const keysAt=(K,t)=>{let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1],u=cl((t-a[0])/(b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*u*u*(3-2*u)};
const WAKE=[[0,0],[.1,.13],[.2,.09],[.27,.15],[.34,.1],[.44,.5],[.5,.22],[.62,.64],[.86,.6],[.9,0],[.94,0],[1.06,.72]];
/* where the camera should be: [x,y,zoom,speed], or nothing */
function cam(b){if(scene){const t=scene.t,z=Math.min(1.9,1);if(t<CUT[1])return[b.x,b.y,1,5];if(t<CUT[4])return[mix(b.x,eye.x,.6),mix(b.y,eye.y,.6),1.45*z,3.2];if(t<CUT[6])return[eye.x,eye.y,2.7,9];return[b.x,b.y,1,7]}if(end)return[end.x,end.y,1.45,end.t<1.4?2.5:0];return null}

/* ---------- caught: the ball hangs, repeats itself, and the picture is taken away ---------- */
function caught(b,snap){if(end)return;end={t:0,x:b.x,y:b.y,vx:b.vx,vy:b.vy,snap,box:[]};gaze=null;burst(1);sound.dead();}
function corpse(x,b,ac){if(!end)return;const t=end.t,n=Math.min(26,1+(t*20|0)),R=b.r;let px=end.x,py=end.y;x.save();for(let i=0;i<n;i++){const a=h2(i,3,end.x|0)*TAU;if(i){px+=Math.cos(a)*15;py+=Math.sin(a)*11}const j=h2(i,tick,6);if(j>.88)continue;x.fillStyle=i%5===3?'#000':ac;for(let k=-3;k<3;k++){const y=(k+.5)/3*R,w=Math.sqrt(Math.max(0,R*R-y*y)),o=(h2(k+9,i,tick>>1)-.5)*(14+t*34);x.fillRect(px-w+o,py+k*R/3,w*2,R/3-(j>.6?2:0))}}
  if(t>.3){const d=Win.dialog({title:'EyE.EXE - Application Error',icon:'x',text:'The memory could not be "read".',buttons:['OK']}),u=Win.unit(x);for(let i=0,m=Math.min(16,(t-.3)*19|0);i<=m;i++)Win.put(x,d,end.x+(i*9-60)*u,end.y-150*u+i*9*u)}x.restore()}

/* ---------- full-screen parts ---------- */
const nx=document.createElement('canvas'),ng=nx.getContext('2d',{willReadFrequently:true});
function blocks(x,W,H,k,seed,color,cx=W/2,cy=H/2,inv){if(k<=0)return;const z=Math.max(16,Math.round(Math.max(W,H)/44)),R=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy));x.fillStyle=color;x.beginPath();for(let j=0;j*z<H;j++)for(let i=0;i*z<W;i++){const d=Math.hypot((i+.5)*z-cx,(j+.5)*z-cy)/R,g=(inv?1-d:d)*.72+h2(i,j,seed)*.28;if(g<k)x.rect(i*z,j*z,z+.6,z+.6)}x.fill()}
function sliced(x,c,X,Y,z,amp){x.imageSmoothingEnabled=false;for(let j=0;j<c.height;){const h=1+(h2(j,tick>>1,41)*5|0),a=h2(j,tick>>1,42),o=calm?0:a>.8?Math.round((h2(j,tick>>1,43)-.5)*amp):0,q=Math.min(h,c.height-j);if(a<.985||calm)x.drawImage(c,0,j,c.width,q,X-c.width*z/2+o*z,Y-c.height*z/2+j*z,c.width*z,q*z);j+=h}}
function bigEye(x,X,Y,r,open,lx,ly){const z=Math.max(3,Math.round(r/26)),n=Math.ceil(r*2/z)+4;nx.width=nx.height=n;lids(ng,n/2,n/2,r/z,open,lx,ly,'#000','#fff');crisp(ng,n,n);sliced(x,nx,X,Y,z,9)}
function over(x,W,H,say,b){
  if(white>0){const w=white;x.save();x.globalAlpha=Math.min(.75,w);x.fillStyle='#fff';x.fillRect(0,0,W,H);x.restore()}
  if(scene){const t=scene.t,a=CUT[5],e=CUT[6],k=t<a?0:t<e-.35?sg(t,a,a+.16)*1.01:1.01-sg(t,e-.35,e+.15)*1.02;
    const bar=Math.min(sg(t,CUT[0],CUT[1]),1-sg(t,e,e+.5))*H*.085;x.fillStyle='#000';if(bar>0){x.fillRect(0,0,W,Math.round(bar));x.fillRect(0,H-Math.round(bar),W,Math.round(bar)+1)}
    blocks(x,W,H,k,5,'#000');if(k>.9||t>a+.1&&t<e-.3){const s=Math.min(W*.8/2.1,H*.5),z=Math.max(4,Math.round(s/44));title=title||word('EyE',Math.round(s/z),'700 $px Fredoka,sans-serif');const u=sg(t,a+.08,a+.3);if(u>0)sliced(x,title,W/2,H/2+(1-u)*20,z,t<a+.45||t>e-.55?30:7)}}
  if(end){const t=end.t,k=sg(t,.95,1.65);blocks(x,W,H,k*1.01,9,'#000',W/2,H/2,true);if(k>=1){const o=sg(t,1.75,1.95),r=Math.min(W,H)*.2,m=t>2.75&&t<2.83?0:1;bigEye(x,W/2,H*.42,r,o*m,Math.sin(t*2.2)*.25,.2);const g=end.w||(end.w=[word(say('เกมโอเวอร์'),Math.round(Math.min(W*.085,46)/3),'700 $px Fredoka,Mitr,sans-serif'),0]);if(t>2)sliced(x,g[0],W/2,H*.42+r*1.5+18,3,16);if(t>2.3){x.fillStyle='rgba(255,255,255,.62)';x.font='500 15px Fredoka,Mitr,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(say('แตะเพื่อเริ่มใหม่ตั้งแต่ต้น'),W/2,H*.42+r*1.5+74)}}
    if(t>4.6&&!end.go){end.go=1;env.again()}}}

/* once per drawn frame, on real time */
function frame(real,b,st){if(!on){if(power||full){power=full=0;strips=[]}return}if(real<=0)return;now+=real;acc+=real*12;while(acc>=1){acc--;tick++}white=Math.max(0,white-real*2.4);
  if(end){end.t+=real;if(end.hung===1&&!Crash.on){end.hung=2;if(end.did)end.t=1.7;sound.off()}if(end.t>.3&&!end.hung){end.hung=1;hang(3.2,1,{hard:1,steps:6,text:'ILLEGAL INSTRUCTION'});end.did=Crash.on}F+=real*(end.t<1.4?240:0);power=1;if(end.t<1.7)full=Math.max(full,.55);else full*=.5;sound.song(real,1);eye.lx*=.9;return}
  if(!scene&&st!=='win'&&!lead)hitch(real,st,power);
  if(scene){film(real,b);power=scene?sg(scene.t,CUT[1],CUT[3])*.6:power;return}
  if(lead){const q=lead;if(q.F!==undefined)F=q.F;const a=q.x!==undefined?[q.x,q.y]:place(F-24),e=q.hard?1:1-Math.exp(-real*(q.quick||7));eye.x+=(a[0]-eye.x)*e;eye.y+=(a[1]-eye.y)*e;if(!calm&&Math.random()<real*(1.6+(q.nerve||0))){eye.gx=rnd(-18,18);eye.gy=rnd(-12,12)}else if(Math.random()<real*12)eye.gx=eye.gy=0;power+=((q.power??.5)-power)*(1-Math.exp(-real*6));if(q.song!==0)sound.song(real,power*.9*(q.song??1));else sound.off();
    if(q.look){eye.lx+=(q.look[0]-eye.lx)*.4;eye.ly+=(q.look[1]-eye.ly)*.4}else aimEye(q.at||b,real);eye.nb-=real;if(eye.nb<0){eye.nb=rnd(1.6,4.5);eye.blink=.14}eye.blink-=real;const o=q.open??1;lidTo(eye,eye.blink>0&&o>.6&&!q.stare?0:o,real);eye.big+=((q.big||1)-eye.big)*(1-Math.exp(-real*(q.hard?60:9)));gaze=q.gaze||null;return}
  const p=place(F-24),e=1-Math.exp(-real*7),d=Math.hypot(b.x-eye.x,b.y-eye.y);eye.x+=(p[0]-eye.x)*e;eye.y+=(p[1]-eye.y)*e;if(!calm&&Math.random()<real*1.6){eye.gx=rnd(-18,18);eye.gy=rnd(-12,12)}else if(Math.random()<real*12)eye.gx=eye.gy=0;
  const near=cl(1.12-(distOf(b)-F)/820,0,1),want=st==='win'?0:hushed?.05:.2+.8*near;power+=(want-power)*(1-Math.exp(-real*4));if(st!=='win')sound.song(real,power*.9);else sound.off();
  aimEye(b,real);eye.nb-=real;if(eye.nb<0){eye.nb=rnd(1.6,4.5);eye.blink=.16}eye.blink-=real;const o=hushed?0:stun>0?(stun>.5?0:.4):eye.blink>0?0:gaze?(gaze.t<1.15?.55:1.15):.86+.14*near;lidTo(eye,o,real);eye.big+=((gaze?1.16:stun>0?.88:1+.08*near)-eye.big)*(1-Math.exp(-real*9))}
/* a maze it has finished with, seen from far away: nothing left but its shape in black, and eyes */
function eaten(x,m){const f=m.F;if(!f)return;const pics=f.pics||(f.pics=[]);if(!f.pic||tick-f.at>1){f.at=tick;f.pic=pics[tick%3]}if(!f.pic){/* three versions, made once and shown in turn */const c=f.pic=pics[tick%3]=document.createElement('canvas');c.width=f.w;c.height=f.h;const g=c.getContext('2d'),im=g.createImageData(f.w,f.h),u=new Uint32Array(im.data.buffer),k=tick>>1;for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const v=f.G[j*f.w+i];if(v>1e5)continue;const D=f.G[j*f.w+Math.max(0,i-6)]>1e5||f.G[j*f.w+Math.min(f.w-1,i+6)]>1e5||f.G[Math.max(0,j-6)*f.w+i]>1e5||f.G[Math.min(f.h-1,j+6)*f.w+i]>1e5,a=h2(i>>3,j>>1,k);if(a>(D?.62:.985))continue;const s=a<.035?(h2(j>>2,k,5)-.5)*60|0:0,I=i+s;if(I>=0&&I<f.w)u[j*f.w+I]=0xff000000}g.putImageData(im,0,0)}
  x.save();x.imageSmoothingEnabled=false;x.drawImage(f.pic,f.x0,f.y0,f.w*Q,f.h*Q);for(let i=3,n=0;i<f.line.length;i+=Math.max(8,f.line.length/9|0),n++){const p=f.line[i|0],r=74;if(h2(n,tick>>3,3)>.85)continue;x.fillStyle='#fff';for(let a=-r;a<r;a+=12){const h=r*.55*(1-(a/r)**2);x.fillRect(p[0]+a,p[1]-h,12,h*2)}x.fillStyle='#000';x.fillRect(p[0]-26,p[1]-30,52,60)}x.restore()}
/* the same tearing for screens that are not its own */
function rip(x,cv,D,W,H,cx,cy,R,real,p){power=p;if(Math.random()<real*p*2.4)burst(p*.8);tear(x,cv,D,W,H,cx,cy,R,real)}
/* what a deleted process costs it */
function hurt(n){if(!on||end)return;stun=Math.max(stun,.7+.2*n);F-=60+20*Math.min(3,n);burst(.35);eye.gx=rnd(-26,26)}
let hushed=false;
return{/* for the cutting room */set(q){if('F'in q)F=q.F;if('gcd'in q)gcd=q.gcd},lead(v){lead=v;if(!v)gaze=null},reveal(){seen=true;env.paint()},dist:(x,y)=>cell(L.F.D,x,y),jolt:v=>burst(v),lids,crisp,field,flood,still,mind,iris,look,hurt,hush(v){hushed=v;if(!v)eye.nb=2},roar(){burst(1);sound.slam();eye.big=1.5},eaten,rip,song:(r,p,d)=>sound.song(r,p,d),hang:d=>sound.hang(d,1),level,begin,step,hit,risk,flash,mirror,back,goo,body,spike,mine,lamp,rear,tear,over,frame,start,skip,cam,caught,corpse,get on(){return on},get busy(){return!!(scene||end)},get lost(){return end},get filming(){return!!scene},get clock(){return scene?scene.t:-1},CUT,/* the slime as rift.js wants it */get slab(){const g=gt;return on&&g&&g.w>0&&u32?{u:u32,w:gc.width,h:gc.height,x0:g.f.x0+g.i0*Q,y0:g.f.y0+g.j0*Q,q:Q,c:gc,a:g.a,b:g.b,aw:g.w,ah:g.h,eye:[eye.x,eye.y,84*(eye.big||1)]}:null},get at(){return eye},get ate(){return on&&seen},SEEDS,get dbg(){return{F,stun,gaze,power,scene,end,seen}}};
})();
