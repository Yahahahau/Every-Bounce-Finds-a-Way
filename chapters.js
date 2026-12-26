/* Chapter opening films, second edition. Six scenes, each with its own idea, colours and music.
   Every scene is a function of time; picture and score read the same table of moments, so they cannot drift apart. */
const Cine=(()=>{
const cv=document.getElementById('cine'),o=cv.getContext('2d',{alpha:false}),TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sg=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const out=x=>1-(1-x)**3,inn=x=>x*x*x,io=x=>x<.5?4*x*x*x:1-(2-2*x)**3/2,back=x=>1+2.7*(x-1)**3+1.7*(x-1)**2,ring=(t,w=16,k=5)=>t<0?0:Math.exp(-k*t)*Math.cos(w*t),hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const seg3=window.Intl&&Intl.Segmenter?new Intl.Segmenter('th',{granularity:'grapheme'}):null,cut3=t=>seg3?[...seg3.segment(t)].map(q=>q.segment):[t];
let W=1,H=1,U=1,X=0,Y=0,DG=1,S=null,A=null,t=0,p=0,t0=0,done=null,ball,ch=0,B=[0,0],past=[],capCol='#fff',master=null;
const F="Fredoka,Mitr,system-ui,sans-serif",chap=c=>(LANG==='en'?'Chapter ':'บทที่ ')+(c+1);
const at=(T,f)=>{if(p<T&&t>=T)f()},land=(T,nx=0,ny=-1,v=1100)=>at(T,()=>pressBall(ball,nx,ny,v,A.F));
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},rgba=(h,a)=>`rgba(${rgb(h).join()},${a})`,mixc=(a,b,k)=>{a=rgb(a);b=rgb(b);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join()})`},blend=(L,k)=>{k=cl(k)*(L.length-1);const i=Math.min(L.length-2,k|0);return mixc(L[i],L[i+1],k-i)};
const fill=c=>{o.fillStyle=c;o.fill()},line=(c,w)=>{o.strokeStyle=c;o.lineWidth=w;o.stroke()},bgr=c=>{o.fillStyle=c;o.fillRect(-W,-H,W*3,H*3)};
function gon(x,y,r,m,rot=0){o.beginPath();for(let i=0;i<m-.001;i++){const a=i*TAU/m+rot;o.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}o.closePath()}
const disc=(x,y,r)=>{o.beginPath();o.arc(x,y,Math.max(0,r),0,TAU)};
const hop=(y0,y1,h,u)=>{const D=y1-y0;h=Math.max(h,-D+U*.03);const b=2*h+2*Math.sqrt(h*h+h*D);return y0-b*u+(b+D)*u*u};
function hero(x,y,r,dt,cons,col){
  filmBall(ball,x,y,U,dt,A.F);
  const s=ball.dr/ball.r,R=r*s,[sx,sy]=seat(ball);B=[x,y];tracePts(o,contour(sx-ball.nx*ball.sz*R,sy-ball.ny*ball.sz*R,R,ball.ea,ball.eb,cons||[],72));fill(col);
  /* a ball that has a face keeps it in the films too: it cheers on the way up, gasps on the way down, winces when it lands */
  if(A.face&&R>9){const vx=ball.vx||0,vy=ball.vy||0,l=Math.hypot(vx,vy)||1,q=1-Math.exp(-dt*12),f=hero.f||(hero.f={x:0,y:0,up:0,fly:0}),m=Math.min(1,l/900);f.x+=(vx/l*m-f.x)*q;f.y+=(vy/l*m-f.y)*q;f.up+=(Math.max(0,-vy)/900-f.up)*q;f.fly+=(Math.max(0,vy)/900-f.fly)*q;f.hit=ball.hold>0?ball.hf:0;f.m=hero.m;f.lk=hero.lk;hero.m=hero.lk=null;const X1=sx-ball.nx*ball.sz*R,Y1=sy-ball.ny*ball.sz*R,P=contour(X1,Y1,R,ball.ea,ball.eb,cons||[],72);A.face(o,X1,Y1,R,()=>tracePts(o,P),ball.ea,ball.eb,f)}}
const jump=()=>{ball.x=null;past=[]},floorAt=(y,r)=>[wallCon({ax:0,ay:y,ux:1,uy:0,nx:0,ny:-1,l:W},0,r)];
function trail(x,y,r,col,a=.32){past.push([t,x,y]);while(past.length&&t-past[0][0]>.17)past.shift();const n=past.length;if(n<3)return;const L=[],R=[];for(let i=0;i<n-1;i++){const a=past[i],b=past[i+1],dx=b[1]-a[1],dy=b[2]-a[2],l=Math.hypot(dx,dy);if(l<.01)continue;const w=r*.85*(i/n);L.push([a[1]-dy/l*w,a[2]+dx/l*w]);R.unshift([a[1]+dy/l*w,a[2]-dx/l*w])}if(L.length<2)return;o.beginPath();for(const q of L.concat(R))o.lineTo(...q);o.closePath();fill(rgba(col,a))}
/* colour runs out of a point as a polygon, a bright rim first */
const flood=(x,y,T,m,cols,rot=0,dur=.5)=>{const e=t-T;if(e<=0)return;const far=(DG+Math.hypot(x-W/2,y-H/2))/Math.cos(Math.PI/m)*1.06;cols.forEach((c,i)=>{const u=sg(e,i*.07,i*.07+dur);if(u>0){gon(x,y,far*(1-(1-u)**2.2),m,rot+(1-u)*1.2);fill(c)}})};
const echo=(x,y,T,m,n,r0,r1,col,w=.007,rot=-Math.PI/2)=>{for(let j=0;j<n;j++){const k=sg(t,T+j*.06,T+.5+j*.1);if(k>0&&k<1){gon(x,y,mix(r0,r1*(1+j*.25),out(k)),m,rot+k*.5);line(rgba(col,(1-k)*.75),U*w*(1-k*.6))}}};
const shards=(x,y,T,n,seed,power,cols,ang=-Math.PI/2,spread=TAU,g=1.2)=>{const e=t-T;if(e<0||e>1.5)return;for(let i=0;i<n;i++){const h=q=>hash(seed*31+i*7.3+q),a=ang+(h(1)-.5)*spread,v=U*power*(.35+h(2)),l=.5+h(3)*.8,k=e/l;if(k>=1)continue;const d=(1-Math.exp(-3*e))/3;gon(x+Math.cos(a)*v*d,y+Math.sin(a)*v*d+U*g*e*e*.5,U*(.008+h(4)*.015)*(1-k*k),3+(h(5)*5|0),h(6)*6+e*(h(7)-.5)*14);fill(cols[i%cols.length])}};
/* title: fn(i,n) gives every letter its own transform; letters make way for the ball */
let fit=null;
function measure(){if(fit)return fit;const name=A.name;let fs=Math.min(W*.24,H*.2,220);o.font=`700 ${fs}px ${F}`;const w=o.measureText(name).width;fs*=Math.min(1,W*.84/w);o.font=`700 ${fs}px ${F}`;const g=cut3(name),xs=[];let acc='';for(const q of g){const a=o.measureText(acc).width;acc+=q;xs.push((a+o.measureText(acc).width)/2)}return fit={fs,g,xs,w:o.measureText(name).width,n:g.length}}
function title(y,fn,col,bx=null,by=0,br=0){
  measure();o.font=`700 ${fit.fs}px ${F}`;o.textAlign='center';o.textBaseline='middle';const n=fit.n,fs=fit.fs;
  fit.g.forEach((q,i)=>{const e=fn(i,n)||{};if(e.a===0||e.s===0)return;let px=0,py=0;const x0=X-fit.w/2+fit.xs[i]+(e.x||0),y0=y+(e.y||0);if(bx!==null){const dx=x0-bx,dy=y0-by,l=Math.hypot(dx,dy)||1,f=(1-sg(l,br*.6,br+fs*.6))**2*fs*.4;px=dx/l*f;py=dy/l*f}
    o.save();o.globalAlpha=cl(e.a??1);o.translate(x0+px,y0+py);o.rotate(e.r||0);const s=e.s??1;o.scale(s*(e.sx||1),s*(e.sy||1));o.fillStyle=e.c||col;Txt(o,q,0,0);o.restore()})}
function small(y0,T,col){
  const a=out(sg(t,T,T+.4)),b=out(sg(t,T+.16,T+.6)),k=fit.fs;o.textAlign='center';o.textBaseline='middle';o.fillStyle=col;
  o.globalAlpha=a;o.font=`600 ${Math.max(17,k*.28)}px ${F}`;Txt(o,chap(ch),X,y0-k*.95+(1-a)*18);
  o.globalAlpha=b;let fs=Math.max(17,k*.26);o.font=`600 ${fs}px ${F}`;const sub=say(S.sub),w=o.measureText(sub).width;if(w>W*.88)o.font=`600 ${fs*W*.88/w}px ${F}`;Txt(o,sub,X,y0+k*.98-(1-b)*18);o.globalAlpha=1}
const perch=(T,y,h1=.16)=>{ // the ball lands, hops twice more, then rests: returns its height above y
  const k=[T,T+.38,T+.62];for(const q of k)land(q,0,-1,q===T?1100:600);if(t<T)return 0;if(t<k[1]){const u=sg(t,k[0],k[1]);return U*h1*4*u*(1-u)}if(t<k[2]){const u=sg(t,k[1],k[2]);return U*h1*.4*4*u*(1-u)}
  /* then it sees what it is standing on, and is pleased: it goes down in its knees and hops, twice, the second one smaller; after that it only breathes */
  const c=T+1.02,H2=[[c,.26,.055],[c+.36,.22,.036]];hero.m=t<c-.3?'curious':t<c+.62?'joy':'hope';hero.lk=t<c-.3?[.1,.95]:t<c+.62?null:[0,.15];for(const[a,d,h]of H2){land(a+d,0,-1,420);if(t>=a-.15&&t<a)return-U*.014*Math.sin(sg(t,a-.15,a)*Math.PI*.62);if(t>=a&&t<a+d){const u=(t-a)/d;return U*h*4*u*(1-u)}}
  return-U*.0022*(1+Math.sin((t-T)*3.4))};

/* ===== 1. First steps: a staircase of shapes climbs out of the night, every step gains a side, the ball leaps into the rising sun ===== */
const A1={hit:[.55,.99,1.39,1.75,2.07,2.35,2.6,2.82],sun:3.4,tt:3.58,land:4.35};
function steps(dt){
  const {hit,sun,tt}=A1,n=hit.filter(h=>t>=h).length,sx=U*.36,sy=U*.18,r=U*.125,rb=U*.05,Pc=['#ff7a50','#262b63','#8ee3c4','#d3175a','#ffd23f','#2a2af0','#f6bfd0','#ff8f5a'];
  let f=n?n-1+(n<8?sg(t,hit[n-1],hit[n]):0):0;const cx=f*sx,cy=-f*sy,base=Y+U*.14,wx=x=>X+x-cx,wy=y=>base+y-cy,dawn=sg(t,.55,3.1);
  bgr(blend(['#0f0c0b','#17153a','#3a2a7a','#9a357f','#ef6a5c','#ffb36b'],dawn));
  for(let i=0;i<40;i++){const z=.15+hash(i)*.5,x=((hash(i+40)*W*1.4-cx*z)%(W*1.4)+W*1.4)%(W*1.4)-W*.2,y=hash(i+80)*H*.8-cy*z*.4;gon(x,y,U*.004*(1+z*3),4,t+i);fill(rgba('#f4efe9',(1-dawn)*(.4+.4*Math.sin(t*3+i))))}
  const SS=[mix(X+U*.3,X+U*.1,dawn),mix(Y+U*.25,Y-U*.3,out(dawn))],sr=U*mix(.05,.2,dawn)*(1+.06*ring(t-(hit[n-1]||9),22,7)),m=3+n*2.4;
  for(let i=0;i<3;i++){gon(...SS,sr*(1.5+i*.55),m+3,t*(i%2?-.5:.5));fill(rgba('#ffe28a',.13*dawn))}gon(...SS,sr,m,t*.4);fill('#ffe28a');
  for(let i=-4;i<8;i++){const g=i<0?1:back(sg(t,hit[i]-.46,hit[i]-.08));if(g<=0)continue;const e=i<0?-1:t-hit[i],dip=e>0?U*.045*(ring(e,17,5)):0,x=wx(i*sx),top=wy(-i*sy)+(1-g)*U*.8+dip,M=i<0?3:e>0?mix(3+i,4+i,back(sg(e,0,.22))):3+i,ir=r*Math.cos(Math.PI/M),c=Pc[(i+8)%8];
    if(x<-sx||x>W+sx)continue;const y=top+ir;o.fillStyle=c;o.fillRect(x-sx/2,y+ir*.96,sx+1,H*2);o.fillStyle='rgba(15,12,11,.16)';o.fillRect(x+sx*.3,y+ir*.96,sx*.2+1,H*2);
    if(i>=0){gon(x,y,r*(1+.12*(e>0?ring(e,24,8):0)),M,-Math.PI/2-Math.PI/M);fill(e>0?'#f4efe9':c);line('#0f0c0b',U*.009);if(e>0){o.font=`700 100px ${F}`;o.textAlign='center';o.textBaseline='middle';o.fillStyle='#0f0c0b';Txt(o,i+4,x,y+r*.05,r*.008)}echo(x,y,hit[i],4+i,2,r,r*2.6,'#f4efe9');shards(x,top,hit[i],9,i+1,1.1,['#f4efe9',Pc[(i+3)%8]],-Math.PI/2,2.4)}}
  capCol='#ffffff';
  if(t<sun){let x,y,h=n?floorAt(base+0,rb):[];if(!n){const u=sg(t,.02,hit[0]);x=X;y=mix(-rb*3,base-rb,u*u)}
    else if(n<8){const u=sg(t,hit[n-1],hit[n]);x=X;y=hop(wy(-(n-1)*sy),wy(-n*sy),U*.2,u)-rb;h=[]}
    else{const u=sg(t,hit[7],sun);x=mix(X,SS[0],io(u));y=mix(base-rb,SS[1],back(u)*.9+u*.1)}
    hit.forEach(q=>land(q,0,-1,1050));const e=t-(hit[n-1]||9);if(e>=0&&e<.1)h=floorAt(y+rb,rb);trail(x,y,rb,'#ff7a50');hero(x,y,rb,dt,h,'#ff7a50');return}
  flood(...SS,sun,9,['#ffe28a','#f4efe9','#ff7a50']);shards(...SS,sun,30,9,2.4,['#ffe28a','#0f0c0b','#f4efe9']);measure();const fs=fit.fs;
  for(let i=0;i<14;i++){const k=out(sg(t,sun+.25+i*.02,sun+.9)),a=i*TAU/14+t*.12;o.beginPath();o.moveTo(X,Y);o.lineTo(X+Math.cos(a)*DG*1.3*k,Y+Math.sin(a)*DG*1.3*k);o.lineTo(X+Math.cos(a+TAU/28)*DG*1.3*k,Y+Math.sin(a+TAU/28)*DG*1.3*k);o.closePath();fill('rgba(255,226,138,.16)')}
  const top=Y-fs*1.22-rb,h=perch(A1.land,0),y=t<A1.land?mix(-rb*3,top,sg(t,sun+.35,A1.land)**2):top-h;
  title(Y,(i,nn)=>{const q=sg(t,tt+i*.07,tt+.42+i*.07),e=back(q),b=ring(t-A1.land,16,5);return{a:q?1:0,y:(1-e)*fs*1.6+(i-(nn-1)/2)*-fs*.32*(1-out(sg(t,tt+.45+i*.03,tt+.95+i*.03)))+b*fs*.05,sy:1+.3*(1-e)}},'#0f0c0b');small(Y,4.3,'#0f0c0b');capCol='#0f0c0b';
  if(p<sun)jump();trail(X,y,rb,'#f4efe9',.5);hero(X,y,rb,dt,t>A1.land&&h<U*.01?floorAt(top+rb,rb):[],'#f4efe9');
}
steps.score=k=>{const N=[-12,-10,-8,-5,-3,0,2,4];A1.hit.forEach((T,i)=>{k.thump(T,.5);k.pluck(N[i],T,.3,.7,(i%2?.3:-.3));k.pluck(N[i]+12,T+.01,.11,.5);k.bass(N[i]-24,T,.3,.12);if(i<7)k.pluck(N[i]+4,(T+A1.hit[i+1])/2,.09,.2)});
  k.swell([-24,-17,-12],.6,A1.sun,.09,200,2600);k.slide(300,1300,A1.hit[7],.5,.12);k.air(A1.hit[7],.58,.14,500,4500,.5);
  k.thump(A1.sun,.85,180);k.pad([-24,-12,-8,-5,2],A1.sun,2.2,.13,1300);k.air(A1.sun,.9,.13,5000,900,.004,.6,.5);[0,4,7,9,12,16].forEach((n,i)=>k.pluck(n,A1.tt+i*.07,.17,.6,(i-2.5)*.2));[24,28,31].forEach((n,i)=>k.bell(n,A1.tt+.45+i*.09,.045,(i-1)*.5));
  [0,.38,.62].forEach((d,i)=>{k.thump(A1.land+d,[.5,.25,.14][i]);k.pluck([12,16,19][i],A1.land+d,.16-.04*i,.6)})};

/* ===== 2. The sea of curves: a straight line gives way, becomes a swell, the ball surfs it until one wave takes the whole screen ===== */
const A2={drop:.5,air:[[1.02,1.62],[2.04,2.72]],big:2.86,tt:3.5,land:4.5};
function sea(dt){
  const {drop,air,big,tt}=A2,rb=U*.052,amp=U*.115*io(sg(t,drop,1.5)),e=t-drop,scroll=Math.max(0,e)*(1.6+e*.5);capCol='#ffffff';
  const wave=(i,x)=>{const q=(x-X)/U,k=1+i*.13;return H*(.5+.095*(i-1))-amp*(.75+.16*i)*(Math.sin(q*3.1*k+scroll*(1+i*.12)*2+i*1.7)+.34*Math.sin(q*6.7-scroll*1.3+i))+(e>0?U*.16*Math.exp(-3.2*e)*Math.cos(12*e-Math.sqrt(q*q+.03)*9)*Math.exp(-Math.sqrt(q*q+.03)*1.6)*(i===1?1:.5):0)};
  const cols=['#5cc8d8','#2596ad','#13728a','#0b5a70','#084459','#06303f'];
  if(t<big+.75){
    bgr('#0b5a70');flood(X,H*.5,drop,24,['#fff3c4','#ffd54d'],0,.55);
    const sun=back(sg(t,drop+.15,drop+.7));if(sun>0){for(let i=3;i>0;i--){disc(X+W*.22,H*.24,U*(.1+.07*i)*sun*(1+.04*Math.sin(t*4+i)));fill('rgba(255,255,255,.2)')}disc(X+W*.22,H*.24,U*.11*sun);fill('#ff7a50')}
    let bx=X-U*.08+Math.sin(t*1.7)*U*.06,by=0,flying=-1;const surf=()=>wave(1,bx)-rb*.96;air.forEach(([a,b],i)=>{if(t>=a&&t<b)flying=i});
    for(let i=0;i<6;i++){const g=i===1?1:out(sg(t,drop+.04*Math.abs(i-1),drop+.5+.04*Math.abs(i-1)));if(i===2)ballOn();const on=out(sg(t,.03,.42)),x0=X-(X+20)*on,x1=X+(W-X+20)*on;o.beginPath();o.moveTo(x0,H+20);const off=(1-g)*H*.6;for(let x=x0;x<=x1+8;x+=10)o.lineTo(x,wave(i,x)+off);o.lineTo(x1,H+20);o.closePath();if(e>0||i>1)fill(e>0?cols[i]:'rgba(0,0,0,0)');
      if(i===1||e>0){o.beginPath();for(let x=x0;x<=x1+8;x+=10)o.lineTo(x,wave(i,x)+off);line(e<0?'#e2f8ff':rgba('#ffffff',.75-.1*i),U*(.012-.001*i))}}
    function ballOn(){
      if(t<drop){const u=sg(t,.03,drop);by=mix(-rb*3,H*.5-rb,u*u)}else if(flying>=0){const[a,b]=air[flying],u=sg(t,a,b),y0=wave(1,bx)-rb;by=y0-U*(.24+.08*flying)*4*u*(1-u)}else by=surf();
      land(drop,0,-1,1300);air.forEach(q=>land(q[1],0,-1,1100));if(e<0)past=[];trail(bx,by,rb,'#e0327c');const c=(t-drop)%9<.12&&e>0||air.some(q=>t>=q[1]&&t<q[1]+.12)?floorAt(by+rb,rb):[];hero(bx,by,rb,dt,c,e>0?'#e0327c':'#ffd54d');
      air.forEach(([a,b],i)=>{for(const T of[a,b])shards(X-U*.08+Math.sin(T*1.7)*U*.06,by+rb+(flying===i?U*.05:0),T,12,i*2+(T===b)+3,1.2,['#ffffff','#5cc8d8'],-Math.PI/2,2,2.4)});
      if(flying>=0){const u=sg(t,...air[flying]);for(let j=0;j<3;j++){o.beginPath();o.arc(bx,by,rb*(1.6+j*.45),-2.4+u*9-j*.4,-1.2+u*9-j*.4);line(rgba('#ffffff',.8*Math.sin(u*Math.PI)),U*.007)}}}
    // the one big wave
    for(const [d,c] of[[0,'#ffffff'],[.045,'#5cc8d8'],[.1,'#0b5a70']]){const u=io(sg(t,big+d,big+.62+d));if(u<=0)continue;o.beginPath();o.moveTo(-20,H+20);for(let x=-20;x<=W+20;x+=12){const q=x/W;o.lineTo(x,mix(H*1.35,-H*.45,u)+H*.34*Math.sin(q*2.6+.5-u*1.9)+U*.03*Math.sin(q*16+t*14)*(1-u))}o.lineTo(W+20,H+20);o.closePath();fill(c)}
    if(t<tt)return;
  }else bgr('#0b5a70');
  measure();const fs=fit.fs,T=H*.4,water=(i,x)=>H*(.77+.07*i)+U*.022*Math.sin((x-X)/U*(4+i)+t*(2-.3*i)+i*2)+U*.05*Math.exp(-4*Math.max(0,t-A2.land))*(t>A2.land)*Math.cos((t-A2.land)*13-Math.abs(x-X)/U*10)*Math.exp(-Math.abs(x-X)/U*2)*(i===0);
  for(let i=0;i<9;i++){const q=(hash(i)+t*(.1+hash(i+9)*.12))%1;disc(W*hash(i+20)+Math.sin(t+i)*14,H*(1.05-q*1.1),U*(.008+.02*hash(i+4)));line(rgba('#e2f8ff',.35*Math.sin(q*Math.PI)),1.5)}
  title(T,(i,n)=>{const q=sg(t,tt+i*.075,tt+.62+i*.075),e=back(q),u=(fit.xs[i]-fit.w/2)/fs,w=Math.sin(t*2.6-i*.75);return{a:sg(q,0,.2),y:(1-e)*H*.3+w*fs*.075+u*u*fs*.035,r:Math.cos(t*2.6-i*.75)*.05+(1-e)*.9+u*.03,sy:1+.35*(1-e)}},'#ffffff');small(T,4.25,'#e2f8ff');
  const x=X+Math.sin(t*.9)*U*.02,L=A2.land,u=sg(t,3.95,L),y=t<L?hop(H*1.08,water(0,X)-rb*.45,U*.42,u):water(0,x)-rb*.45+U*.05*ring(t-L,9,2.6)*-1;if(p<3.95)jump();
  if(t>3.95){land(L);trail(x,y,rb,'#ffd54d');hero(x,y,rb,dt,[],'#ffd54d')}shards(X,water(0,X),3.98,14,3,1.5,['#ffffff','#5cc8d8'],-Math.PI/2,1.4,2.6);shards(X,water(0,X),L,18,4,1.4,['#ffffff','#5cc8d8'],-Math.PI/2,2.2,2.6);
  for(let i=0;i<3;i++){const g=out(sg(t,tt+i*.1,tt+.8+i*.1));o.beginPath();o.moveTo(0,H+10);for(let x=0;x<=W+10;x+=10)o.lineTo(x,water(i,x)+(1-g)*H*.35);o.lineTo(W,H+10);o.closePath();fill(['rgba(37,150,173,.75)','#13728a','#084459'][i])}
}
sea.score=k=>{const{drop,air,big,tt,land:L}=A2;k.pluck(-12,.06,.1,.5);k.slide(520,180,.08,.42,.07);k.thump(drop,.7);k.slide(90,210,drop,.5,.2);k.slide(330,150,drop+.02,.6,.1,'triangle');
  k.air(drop,2.3,.09,350,900,1.4,.7,.7);const ar=[-12,-5,0,4,7,4,0,-5];for(let i=0;i<18;i++){const T=drop+.12+i*.128;if(T<big)k.pluck(ar[i%8]+(i>7?2:0)+(i>12?3:0),T,.15,.55,Math.sin(i*.8)*.6,.7)}k.pad([-24,-12,-8,-5],drop,1.4,.08,800);k.pad([-22,-10,-5,-1],drop+1.15,1.4,.08,900);
  air.forEach(([a,b],i)=>{k.air(a,.4,.1,700,2600,.15,.5);k.slide(280+i*60,760+i*160,a,(b-a)*.55,.09);k.thump(b,.55);k.air(b,.35,.12,2400,600,.01,.5);k.pluck([7,12][i],b,.24,.7)});
  k.air(big-.1,1,.3,220,3000,.75,.6,.6);k.swell([-24,-17,-12,-5],big-.5,big+.62,.1,200,2400);k.slide(140,42,big+.5,.8,.35);
  k.pad([-29,-17,-12,-8,-3],tt+.1,1.3,.1,1000);k.pad([-24,-12,-5,0,4],L,2,.1,1100);[0,2,4,7,9,12,14].forEach((n,i)=>k.pluck(n,tt+i*.085,.16,.8,(i-3)*.2,.8));k.air(3.95,.3,.1,900,2600,.05);k.thump(L,.5);k.air(L,.5,.12,2200,500,.01,.6);[16,19,24,28].forEach((n,i)=>k.bell(n,L+.08+i*.11,.045,(i-1.5)*.4))};

/* ===== 3. The swarm: one ball doubles on every beat, the crowd turns into a planet, then falls into place as the title ===== */
const A3={drop:.4,split:[.62,.92,1.19,1.43,1.64,1.82,1.98,2.12],globe:2.3,spell:3.12,tt:3.72,land:4.55};let dots=null;
function spots(){ // the title as a cloud of points
  if(dots)return dots;measure();const c=document.createElement('canvas'),k=Math.min(1,360/fit.w),w=c.width=Math.ceil(fit.w*k)+4,h=c.height=Math.ceil(fit.fs*1.9*k),x=c.getContext('2d',{willReadFrequently:true});x.font=`700 ${fit.fs*k}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText(A.name,w/2,h/2);const D=x.getImageData(0,0,w,h).data;
  let L=[],st=fit.fs*k/7;for(let g=0;g<14;g++){L=[];for(let y=st/2;y<h;y+=st)for(let i=(Math.round(y/st)%2)*st/2;i<w;i+=st)if(D[((y|0)*w+(i|0))*4+3]>110)L.push([(i-w/2)/k,(y-h/2)/k]);if(L.length>=300)break;st*=.9}return dots={L,r:st/k*.62}}
function crowd(dt){
  const {drop,split,globe,spell,tt}=A3,ink='#2b1d00',red='#e23a22',G=2.39996,n=split.filter(q=>t>=q).length,D=spots(),N=Math.max(256,D.L.length);
  bgr('#ffd23f');flood(X,Y,globe+.05,12,['#ffffff','#e23a22']);flood(X,Y,spell+.32,16,['#ffffff','#ffd23f'],0,.55);const onRed=t>globe+.3&&t<spell+.5;capCol=onRed?'#ffffff':ink;
  const size=g=>U*.17/Math.pow(2,g*.35),phy=(i,g)=>{const s=size(g),r=g?s*Math.sqrt(i+.4)*1.12:0;return[Math.cos(i*G)*r,Math.sin(i*G)*r]},k=n-1,q=n?back(sg(t,split[k],split[k]+.2)):0;
  for(let i=0;i<n;i++)echo(X,Y,split[i],3+i,2,U*(.12+.03*i),U*(.5+.05*i),ink,.006);
  if(!n){const u=sg(t,.02,drop),y=mix(-U*.2,Y,u*u);land(drop,0,-1,1300);trail(X,y,size(0),red);hero(X,y,size(0),dt,t>drop?floorAt(Y+size(0),size(0)):[],red);return}
  const P=[new Path2D(),new Path2D()],gl=io(sg(t,globe,globe+.45)),spin=t*2.4,cnt=2**n,Rg=U*.36*(1+.05*ring(t-globe-.3,14,4));
  for(let i=0;i<N;i++){if(n<8&&i>=cnt)break;const j=i%256;let a=phy(j%(cnt/2),n-1),b=phy(j%cnt,n),x=mix(a[0],b[0],q),y=mix(a[1],b[1],q),r=mix(size(n-1),size(n),cl(q))*(1+.1*Math.sin(t*9+i)),z=0;
    if(gl>0){const v=1-2*(i+.5)/N,s=Math.sqrt(1-v*v),an=i*G+spin,px=Math.cos(an)*s,pz=Math.sin(an)*s,ti=.45,py=v*Math.cos(ti)-pz*Math.sin(ti);z=v*Math.sin(ti)+pz*Math.cos(ti);const pf=1/(1-z*.32),bob=1+.045*Math.sin(v*7+t*9);x=mix(x,px*Rg*pf*bob,gl);y=mix(y,py*Rg*pf*bob,gl);r=mix(r,U*.0155*pf*(.75+.45*(z+1)/2),gl)}
    const T=D.L[i%D.L.length],late=.32*(T[0]/fit.w+.5)+hash(i)*.1,s=sg(t,spell+late,spell+late+.42),e=io(s);if(s>0){const w=Math.sin(s*Math.PI)*U*.16*(hash(i+7)-.3);x=mix(x,T[0],e)-w*.3;y=mix(y,T[1],e)-w;r=mix(r,D.r*(1+.7*ring(t-spell-late-.42,20,8)*(s>=1)),e)}
    const swell=1+.0*z;const L=P[i%4===0?1:0];L.moveTo(X+x+r*swell,Y+y);L.arc(X+x,Y+y,r*swell,0,TAU)}
  const tk=sg(t,spell+.3,spell+.6);o.fillStyle=onRed||tk<1?mixc(gl>.5?'#ffffff':red,ink,tk):ink;if(gl<=.5)o.fillStyle=red;const fadeD=1-sg(t,tt+.18,tt+.42);
  if(fadeD>0){o.globalAlpha=fadeD;o.fill(P[0]);o.fillStyle=gl>.5?mixc('#ffd23f',red,tk):ink;o.fill(P[1]);o.globalAlpha=1}
  if(t<globe+.1){o.globalAlpha=1-sg(t,globe-.1,globe+.1);const z=1+.4*ring(t-split[k],20,8);o.save();o.translate(X,Math.min(H-96,Y+U*.62));o.scale(z,z);o.font=`700 ${U*.11}px ${F}`;o.textAlign='center';o.textBaseline='middle';o.fillStyle=ink;Txt(o,'×'+cnt,0,0);o.restore();o.globalAlpha=1}
  if(t>tt){const fs=fit.fs,rb=U*.05,L=A3.land,top=Y-fs*1.22-rb,h=perch(L,0),y=t<L?mix(-rb*3,top,sg(t,L-.42,L)**2):top-h;title(Y,(i,nn)=>{const e=t-tt-i*.045,q=sg(e,0,.28);return{a:q,s:mix(.86,1,back(q)),sx:1+.3*ring(e,18,6)*(e>0),sy:1-.26*ring(e,18,6)*(e>0)-.07*ring(t-L,16,5)}},ink);small(Y,4.2,ink);
    shards(X,Y,tt,40,5,2.2,[red,ink,'#ffffff']);echo(X,Y,tt,24,3,U*.2,U*.9,red);if(p<L-.42)jump();if(t>L-.42){trail(X,y,rb,red);hero(X,y,rb,dt,t>L&&h<U*.01?floorAt(top+rb,rb):[],red)}}
}
crowd.score=k=>{const{drop,split,globe,spell,tt,land:L}=A3,P=[-12,-10,-7,-5,-3,0,2,5,7,9,12];k.slide(700,240,.05,.34,.06);k.thump(drop,.65);
  split.forEach((T,i)=>{k.thump(T,.34);for(let j=0;j<Math.min(9,i+2);j++)k.pop(P[(i+j*2)%11]+(j>4?12:0),T+j*.018,.15/(1+j*.12),Math.sin(j*2.1+i)*.7);k.pluck([-12,-7,-5,0,2,5,7,12][i],T,.22,.4)});
  k.swell([-31,-19,-12],1.1,globe,.09,220,3000,5);k.thump(globe,.7);k.pad([-31,-19,-15,-12,-7],globe,1,.11,1300);for(let i=0;i<14;i++)k.pluck([5,9,12,16,17,16,12,9][i%8]-(i>7?1:0),globe+.05+i*.06,.1,.3,Math.sin(i)*.7);k.air(globe,.8,.1,700,3400,.7,.5);
  for(let i=0;i<34;i++){const u=i/34,T=spell+.36+u*.36;k.pop(P[(i*7)%11]+(i%3)*12-5,T,.055,u*1.6-.8)}k.swell([-24,-17,-12,-8],spell,tt,.09,300,4200);
  k.thump(tt,.8,180);k.pad([-24,-12,-8,-5,2],tt,2.2,.13,1300);k.air(tt,.8,.12,5000,1200,.004,.6,.5);[12,16,19,24].forEach((n,i)=>{k.pluck(n-12,tt+i*.03,.2,1);k.bell(n+7,tt+.15+i*.09,.045,(i-1.5)*.4)});[0,.38,.62].forEach((d,i)=>{k.thump(L+d,[.45,.22,.12][i]);k.pop([12,16,19][i],L+d,.2)})};

/* ===== 4. Strange pull: the room turns and "down" keeps changing, space itself is swallowed, then hurls the title back out ===== */
const A4={hit:[.6,1.1,1.52,1.88,2.17,2.4],suck:2.44,cut:3.12,tt:3.42,land:4.4};
function pull(dt){
  const {hit,suck,cut,tt}=A4,BG=['#08040d','#2a1150','#ff9d5c','#4b1670','#d9ccf5','#e0327c','#08040d'],FG=['#d9ccf5','#ff9d5c','#2a0d3f','#ffd9bd','#3a1163','#ffffff','#d9ccf5'],n=hit.filter(h=>t>=h).length,half=U*.3,rb=U*.05,fl=[X,Y+half];
  bgr(BG[Math.max(0,n-2)]);for(let i=Math.max(1,n-1);i<=n;i++)flood(...fl,hit[i-1],4,[FG[i],BG[i]],Math.PI/4);if(t>suck+.3)bgr('#08040d');const ink=FG[n];capCol=ink;
  const c=t<tt?inn(sg(t,suck,cut)):0,re=t>=tt?back(sg(t,tt,tt+.7)):1,th=t<suck?(n?n-1+io(sg(t,hit[n-1]+.02,hit[n]||9)):0)*Math.PI/2:5*Math.PI/2+(t-suck)**2*7,cs=Math.cos(th),sn=Math.sin(th);
  const wall=i=>[Math.cos(Math.PI/2-i*Math.PI/2)*(half-rb),Math.sin(Math.PI/2-i*Math.PI/2)*(half-rb)];let bx=X,by=Y,br=rb;
  if(!n){const u=sg(t,.05,hit[0]);by=mix(Y-half*2.6,fl[1]-rb,u*u)}else if(t<suck){const u=n<6?sg(t,hit[n-1]+.03,hit[n]):0,a=wall(n-1),b=wall(n),e=u*u,x=mix(a[0],b[0],e),y=mix(a[1],b[1],e);bx=X+x*cs-y*sn;by=Y+x*sn+y*cs}else if(t<cut){const u=sg(t,suck,cut),r=(half-rb)*(1-inn(u)),a=Math.PI/2+u*u*15;bx=X+Math.cos(a)*r;by=Y+Math.sin(a)*r;br=rb*(1-.75*inn(u))}
  // the fabric: a grid that bends around the ball and drains into the middle
  if(t<cut||t>tt){const st=Math.max(46,U*.115),calm=t>tt?.22:.5,warp=(x,y)=>{let dx=x-X,dy=y-Y,r=Math.hypot(dx,dy)+.01;const lens=t<cut?U*U*.012/(((x-bx)**2+(y-by)**2)/U+U*.05):0;x+=(bx-x)/(Math.hypot(bx-x,by-y)+1)*Math.min(lens,Math.hypot(bx-x,by-y)*.6);y+=(by-y)/(Math.hypot(bx-x,by-y)+1)*Math.min(lens,Math.hypot(bx-x,by-y)*.6);dx=x-X;dy=y-Y;r=Math.hypot(dx,dy)+.01;
      const s=t<tt?Math.pow(cl(1-c*(1.02+.25*Math.min(1,r/DG))),1.4):re,a=(t<tt?c*4.5/(r/U+.25):(1-re)*3)+(n&&t<suck?.1*ring(t-hit[n-1],12,4)*U*.4/(r+U*.3):0)+(t>tt?.05*Math.sin(t*1.3+r/U*3):0),q=r*s,b=Math.atan2(dy,dx)+a;return[X+Math.cos(b)*q,Y+Math.sin(b)*q]};
    o.beginPath();const ext=DG*1.15;for(let g=-Math.ceil(ext/st);g<=ext/st;g++)for(const v of[0,1]){let first=true;for(let k=-ext;k<=ext;k+=st*.6){const[x,y]=v?warp(X+g*st,Y+k):warp(X+k,Y+g*st);first?o.moveTo(x,y):o.lineTo(x,y);first=false}}line(rgba(ink,calm*(t>tt?sg(t,tt,tt+.4):.62*sg(t,0,.3))),U*.0035)}
  if(t<cut){const s=back(sg(t,.1,.45))*(1-inn(sg(t,suck,cut-.1))),k=n?ring(t-hit[n-1],22,8):0;if(s>0){o.save();o.translate(X,Y+U*.03*k);o.rotate(th);o.scale(s*(1+.03*k),s*(1-.03*k));o.beginPath();o.roundRect?o.roundRect(-half,-half,half*2,half*2,U*.05):o.rect(-half,-half,half*2,half*2);fill(rgba(ink,.1));line(ink,U*.013);
      const w=n?(((n-1)%4)+4)%4:0;o.rotate(-w*Math.PI/2);o.beginPath();o.moveTo(-half*.7,half);o.lineTo(half*.7,half);if(n)line(rgba(t<suck?ink:'#ff9d5c',1-sg(t,hit[n-1]+.1,hit[n-1]+.35)),U*.034);o.restore();
      const a=o.globalAlpha=(1-sg(t,suck,suck+.2))*sg(t,.3,.5);if(a>0){o.save();o.translate(X,Y);o.rotate(0);const y=U*.03*Math.sin(t*8);o.beginPath();o.moveTo(0,-U*.05+y);o.lineTo(0,U*.05+y);o.moveTo(-U*.035,U*.015+y);o.lineTo(0,U*.05+y);o.lineTo(U*.035,U*.015+y);line(rgba(ink,.55),U*.012);o.restore()}o.globalAlpha=1}
    hit.forEach((h,i)=>{land(h,0,-1,1150);shards(...fl,h,12,i+1,1.4,[FG[i+1],BG[i]],-Math.PI/2,2.2)});
    const hr=U*.075*out(sg(t,suck,suck+.3))*(1+.1*Math.sin(t*30))*(1+.6*sg(t,cut-.25,cut));if(hr>0){for(let i=0;i<3;i++){const q=(t*1.8+i/3)%1;disc(X,Y,mix(U*.5,hr,q));line(rgba('#ff9d5c',q*.6*sg(t,suck,suck+.2)),U*.006)}disc(X,Y,hr*1.2);fill('#ff9d5c');disc(X,Y,hr);fill('#08040d')}
    const bc=['#ff9d5c','#ff9d5c','#2a0d3f','#ff9d5c','#e0327c','#ffd23f','#ff9d5c'][n],e=n?t-hit[n-1]:9;trail(bx,by,br,bc);hero(bx,by,br,dt,e<.1&&t<suck?floorAt(by+rb,rb):[],bc);return}
  if(t<tt){const s=1-io(sg(t,cut,tt-.03)),r=U*.12*s;disc(X,Y,r*1.2);fill('#ff9d5c');disc(X,Y,r);fill('#08040d');jump();return}
  measure();const fs=fit.fs;echo(X,Y,tt,40,4,U*.05,DG*1.1,'#ff9d5c',.03);shards(X,Y,tt,46,8,2.8,['#ff9d5c','#d9ccf5','#e0327c'],0,TAU,.1);
  const u=out(sg(t,tt,tt+.9)),a=(t-tt)*2.3+1,rx=Math.min(W/2-rb*1.8,fit.w/2+U*.13)*u,x=X+Math.cos(a)*rx,z=Math.sin(a),y=Y+z*fs*.62*u-Math.cos(a)*fs*.35*u,r=rb*(1+.35*z),front=z>0;const draw=()=>{trail(x,y,r,'#ff9d5c');hero(x,y,r,dt,[],'#ff9d5c')};
  if(!front)draw();title(Y,(i,nn)=>{const q=sg(t,tt+.02+i*.05,tt+.85+i*.05),e=out(q),b=(1-e)*(i%2?-5:5),px=fit.xs[i]-fit.w/2,co=Math.cos(b),si=Math.sin(b),f=sg(t,tt+1,tt+1.6);return{a:q?1:0,x:px*co*e-px,y:px*si*e+fs*.05*Math.sin(t*1.7+i*1.3)*f,r:b*1.2+.05*Math.sin(t*1.3+i*2)*f,s:.1+.9*back(q)}},'#ffffff');if(front)draw();small(Y,4.2,'#d9ccf5');
}
pull.score=k=>{const{hit,suck,cut,tt,land:L}=A4;k.slide(170,110,.02,.6,.12);k.pad([-27,-15],.02,2.4,.07,500);
  hit.forEach((T,i)=>{const n=[-15,-11,-13,-8,-10,-4][i];k.thump(T,.55);k.pluck(n,T,.28,.6,i%2?.5:-.5);k.pluck(n+7,T+.02,.13,.5,i%2?-.5:.5);if(i<5){const a=170+i*40,len=(hit[i+1]-T)*.9;k.slide(i%2?a*2.2:a,i%2?a:a*2.2,T+.05,len,.09,'triangle',i%2?-.4:.4);k.air(T+.05,len,.07,i%2?2000:500,i%2?500:2000,len*.5)}});
  k.swell([-27,-20,-15,-8],suck-.3,cut,.13,160,3400,7);k.air(suck,cut-suck,.24,300,4200,cut-suck-.04,.4,.8);for(let T=suck,i=0;T<cut-.03;i++){k.pluck(-3+i%12,T,.09+.004*i,.14,Math.sin(i*2)*.8,.3);T+=Math.max(.026,.1-.007*i)}
  k.slide(95,34,cut,.5,.45);k.thump(tt,.9,190);k.pad([-24,-17,-12,-8,-1],tt,2.6,.13,1200);k.air(tt,1,.17,4800,500,.004,.7,.5);[4,7,11,14,16,19].forEach((n,i)=>k.pluck(n,tt+.06+i*.07,.17,.8,(i%2?-1:1)*.6,.8));[23,28,31,35].forEach((n,i)=>k.bell(n,L-.1+i*.16,.04,(i%2?-1:1)*.7))};

/* ===== 5. The toy box: six little worlds share the screen, the ball warps from one to the next, whichever it visits swells up ===== */
const A5={inn:[.32,.84,1.3,1.72,2.1,2.44,2.78],flip:2.86,tt:3.26,land:4.5};
const TOY=[{c:['#ff5f8f','#3d0420','#fff3c4'],q:[[0,.3],[.5,.66],[1,.22]]},{c:['#ffd23f','#2b1d00','#6d25e8'],q:[[0,.62],[.34,.2],[.68,.8],[1,.4]]},{c:['#8ee3c4','#07342a','#e0327c'],q:[[0,.15],[.5,.8],[1,.2]]},{c:['#1c1c22','#f2f2f7','#ff4a26'],q:[[0,.5],[.22,.12],[.5,.88],[.78,.12],[1,.5]]},{c:['#b9ff2e','#1c2c04','#2a2af0'],loop:1,q:[[0,.6],[1,.6]]},{c:['#6d25e8','#f8e8ff','#5cf0c4'],gun:1,q:[[0,.5],[.4,.5],[1,.5]]}];
function toys(dt){
  const {flip,tt}=A5,EN=A5.inn,bg='#2a2af0';bgr(bg);capCol='#ffffff';
  if(t<flip+.75){const cols=H>W*1.1?2:3,rows=6/cols,g=U*.016,act=i=>io(sg(t,EN[i]-.14,EN[i]+.1))*(1-io(sg(t,EN[i+1]-.14,EN[i+1]+.1))),wc=Array(cols).fill(1),wr=Array(rows).fill(1);
    for(let i=0;i<6;i++){wc[i%cols]+=act(i)*(cols===2?.55:1.15);wr[i/cols|0]+=act(i)*(cols===2?1.25:.7)}const sc=wc.reduce((a,b)=>a+b),sr=wr.reduce((a,b)=>a+b),cut=[0],cur=[0];wc.forEach(v=>cut.push(cut.at(-1)+v/sc));wr.forEach(v=>cur.push(cur.at(-1)+v/sr));
    for(let i=0;i<6;i++){const T=TOY[i],x=cut[i%cols]*W+g,y=cur[i/cols|0]*H+g,w=(cut[i%cols+1]-cut[i%cols])*W-2*g,h=(cur[(i/cols|0)+1]-cur[i/cols|0])*H-2*g,pop=back(sg(t,.02+i*.045,.34+i*.045)),fp=sg(t,flip+i*.055,flip+.34+i*.055),turn=Math.abs(Math.cos(fp*Math.PI)),shown=fp<.5;if(pop<=0||fp>=1)continue;
      const u=sg(t,EN[i],EN[i+1]),on=t>=EN[i]&&t<EN[i+1],e=t-EN[i],[c,ink,ac]=T.c,m=Math.min(w,h),V=q=>[q[0]*w,q[1]*h],nq=T.q.length-1,rb=Math.min(U*.05,m*.13);
      o.save();o.translate(x+w/2,y+h/2);o.scale(pop*Math.max(.001,turn),pop*(1+.06*Math.sin(fp*Math.PI)));o.translate(-w/2,-h/2);o.beginPath();o.roundRect?o.roundRect(0,0,w,h,U*.04):o.rect(0,0,w,h);o.clip();o.fillStyle=shown?c:'#5a5aff';o.fillRect(0,0,w,h);if(!shown){o.restore();continue}
      const kick=j=>on||e>0?ring(t-mix(EN[i],EN[i+1],j/nq),24,8):0,bob=Math.sin(t*3+i)*m*.012;
      if(i===0){[[.5,.66],[.2,.8],[.82,.72]].forEach(([a,b],j)=>{const k=j?0:kick(1),r=m*(j?.09:.14)*(1+.35*k);const px=a*w,py=b*h+r+(j?0:rb)+bob*(j?1:0);disc(px,py,r);fill(ink);disc(px,py,r*.62);fill(ac);disc(px,py,r*.26);fill(ink)})}
      if(i===1)[1,2].forEach(j=>{const p=V(T.q[j]),d=j===1?-1:1;o.save();o.translate(p[0],p[1]+d*(rb+m*.1));o.rotate(t*(j===1?5:-5)+kick(j)*1.5);for(let b=0;b<3;b++){o.rotate(TAU/3);o.beginPath();o.moveTo(0,0);o.lineTo(m*.15,0);line(ink,m*.045)}disc(0,0,m*.035);fill(ac);o.restore()});
      if(i===2){const k=e>0?ring(t-mix(EN[2],EN[3],.5),20,5):0,yy=h*.8+rb;o.beginPath();o.moveTo(w*.2,yy);o.quadraticCurveTo(w*.5,yy+(t<mix(EN[2],EN[3],.5)?0:-m*.22*k),w*.8,yy);line(ac,m*.04);for(const a of[.2,.8]){o.beginPath();o.moveTo(w*a,yy);o.lineTo(w*a,h);line(ink,m*.03)}}
      if(i===3){for(const s of[0,1]){o.beginPath();const n=Math.max(4,Math.round(w/(m*.12))),yy=s?h:0,d=s?-1:1;o.moveTo(0,yy);for(let z=0;z<n;z++){o.lineTo((z+.5)*w/n,yy+d*m*(.07+.015*Math.sin(t*9+z)));o.lineTo((z+1)*w/n,yy)}o.closePath();fill(ac)}}
      if(i===4){disc(w/2,h*.6-m*.24,m*.24+rb);line(rgba(ink,.35),m*.025);o.beginPath();o.moveTo(0,h*.6+rb);o.lineTo(w,h*.6+rb);line(ink,m*.025)}
      if(i===5){const k=t>mix(EN[5],EN[6],.62)?ring(t-mix(EN[5],EN[6],.62),18,6):0,z=on?sg(u,.3,.62):0;o.save();o.translate(w*.46-k*m*.09-z*(k?0:m*.05),h/2);o.beginPath();o.rect(-m*.2,-rb*1.5*(1+z*.2),m*.42,rb*3*(1+z*.2));fill(ink);o.beginPath();o.rect(m*.19,-rb*1.9,m*.07,rb*3.8);fill(ac);o.restore()}
      const q0=V(T.q[0]),q1=V(T.q[nq]),pt=(p,k)=>{o.beginPath();o.ellipse(p[0],p[1],m*.035,m*.17*k,0,0,TAU);line(ac,m*.022);o.beginPath();o.ellipse(p[0],p[1],m*.06,m*.21*k,0,0,TAU);line(rgba(ac,.4),m*.014)};pt(q0,Math.max(0,.55+.6*ring(e,14,4)*(e>0)));pt(q1,Math.max(0,.55+.6*ring(t-EN[i+1],14,4)*(t>EN[i+1])));
      if(on){let bx,by;if(T.loop){const L=.26;if(u<L){bx=mix(0,w/2,u/L);by=h*.6}else if(u<.76){const a=Math.PI/2-(u-L)/.5*TAU;bx=w/2+Math.cos(a)*m*.24;by=h*.6-m*.24+Math.sin(a)*m*.24}else{bx=mix(w/2,w,(u-.76)/.24);by=h*.6}}
        else if(T.gun){bx=u<.3?mix(0,w*.46,out(u/.3)):u<.62?w*.46:mix(w*.5,w*1.02,(u-.62)/.38);by=h/2}
        else{const f=u*nq,j=Math.min(nq-1,f|0),v=f-j,a=V(T.q[j]),b=V(T.q[j+1]);bx=mix(a[0],b[0],v);by=mix(a[1],b[1],v)-(i===2?Math.sin(v*Math.PI)*h*.06:0)}
        if(p<EN[i]||!past.length)jump();if(!T.loop&&!T.gun)for(let j=1;j<nq;j++){const a=V(T.q[j-1]),b=V(T.q[j]),d=V(T.q[j+1]),nx=(a[0]+d[0])/2-b[0],ny=(a[1]+d[1])/2-b[1],l=Math.hypot(nx,ny);land(mix(EN[i],EN[i+1],j/nq),nx/l,ny/l,1000);shards(b[0]-nx/l*rb,b[1]-ny/l*rb,mix(EN[i],EN[i+1],j/nq),8,i*5+j,.9,[ink,ac],Math.atan2(ny,nx),2)}
        if(!(T.gun&&u>.24&&u<.62)){trail(bx,by,rb,ac,.4);hero(bx,by,rb,dt,[],ac);B=[x+bx,y+by]}else past=[]}
      o.restore()}
    if(t<tt)return}
  measure();const fs=fit.fs,rb=U*.05,L=A5.land,top=Y-fs*1.22-rb,py=Math.max(U*.09,top-U*.32),h=perch(L,0),y=t<L?mix(py,top,sg(t,L-.34,L)**2):top-h,al=['#ff5f8f','#ffd23f','#8ee3c4','#ff4a26','#b9ff2e','#5cf0c4'];
  title(Y,(i,n)=>{const T=tt+i*.1,q=sg(t,T,T+.42),e=back(q),w=i%6,d=ring(t-T-.2,17,5)*(t>T+.2),b=ring(t-L,16,5);const z={a:q?1:0,c:mixc(al[w],'#ffffff',sg(t,T+.35,T+.75)),y:b*fs*.05};
    if(w===0)z.y+=(1-e)*-H*.5;if(w===1){z.r=(1-e)*7;z.s=Math.max(.01,e)}if(w===2){z.sx=Math.cos((1-out(q))*Math.PI*3)||.01}if(w===3){z.s=mix(5,1,out(q));z.a=cl(q*3)}if(w===4){z.x=(1-e)*W*.6;z.sx=1+(1-q)*2}if(w===5){z.y+=(1-e)*H*.5;z.r=(1-e)*Math.PI}z.sx=(z.sx||1)*(1+.18*d);z.sy=1-.2*d;return z},'#ffffff');
  for(let i=0;i<fit.n;i++)echo(X-fit.w/2+fit.xs[i],Y,tt+.2+i*.1,3+i,1,fs*.3,fs*1.2,al[i%6]);
  small(Y,4.25,'#ffffff');const pk=back(sg(t,L-.75,L-.45))*(1-io(sg(t,L+.1,L+.4)));if(pk>0){o.beginPath();o.ellipse(X,py-rb*.4,U*.11*pk,U*.024*pk,0,0,TAU);fill('#12127a');line('#b9ff2e',U*.012);o.beginPath();o.ellipse(X,py-rb*.4,U*.14*pk,U*.036*pk,0,0,TAU);line('rgba(185,255,46,.4)',U*.006)}
  if(p<L-.34)jump();if(t>L-.34){trail(X,y,rb,'#b9ff2e');hero(X,y,rb,dt,t>L&&h<U*.01?floorAt(top+rb,rb):[],'#b9ff2e')}
}
toys.score=k=>{const E=A5.inn,{flip,tt,land:L}=A5;for(let i=0;i<6;i++)k.pop([0,4,7,9,12,16][i],.05+i*.045,.18,(i-2.5)*.25);
  const J=[[1/2],[1/3,2/3],[1/2],[1/4,1/2,3/4],[],[]];for(let i=0;i<6;i++){const a=E[i],d=E[i+1]-a;k.slide(520+i*70,1250+i*90,a-.05,.13,.1,'triangle',(i%3-1)*.4);k.bass([-24,-19,-22,-17,-20,-15][i],a,.24,.13);k.thump(a,.26);J[i].forEach((v,j)=>{const T=a+d*v;if(i===0){k.bell(16,T,.09,-.4);k.thump(T,.4)}if(i===1)k.blip([4,9][j],T,.13,.16);if(i===2){k.slide(130,520,T,.3,.26);k.thump(T,.4)}if(i===3){k.blip([12,7,14][j],T,.1,.1,.4);k.thump(T,.3)}})}
  k.slide(360,1300,E[4]+.12,.2,.12,'triangle');k.slide(1300,420,E[4]+.24,.16,.09,'triangle');k.pop(-12,E[5]+.1,.3);k.thump(E[5]+(E[6]-E[5])*.62,.75,200);k.air(E[5]+(E[6]-E[5])*.62,.25,.16,2600,500,.003);
  for(let i=0;i<6;i++){k.air(flip+i*.055,.09,.12,1500+i*350,900+i*200,.01,.2);k.blip([0,2,4,7,9,12][i],flip+.17+i*.055,.08,.12,(i-2.5)*.3)}
  k.thump(tt,.65);k.pad([-24,-12,-8,-3,2],tt,1.2,.11,1200);[0,7,4,12,9,16,14,19,21].slice(0,A.name?Math.max(3,cut3(A.name).length):6).forEach((n,i)=>{const T=tt+.17+i*.1;k.blip(n,T,.12,.22,(i%2?-1:1)*.35);k.pluck(n+12,T,.13,.5)});
  k.slide(700,240,L-.34,.3,.07);k.pad([-24,-12,-5,0,4],L,1.8,.1,1100);[0,.38,.62].forEach((d,i)=>{k.thump(L+d,[.5,.24,.13][i]);k.pop([12,16,24][i],L+d,.22)});[19,24,28].forEach((n,i)=>k.bell(n,L+.1+i*.08,.04,(i-1)*.5))};

/* ===== 6. The heavyweights: the ball rams through one wall after another; the last one only cracks, holds its breath, and goes ===== */
const A6={hit:[1.02,1.5,1.9,2.24,2.52],blow:3.22,land:4.75};
function walls(dt){
  const {hit,blow}=A6,WC=['#0f0c0b','#ff4a26','#3b0d5a','#ffcb3d','#1a1423'],WF=['#ffe9e2','#2e0505','#ff8fb0','#3a1500','#ff4a26'],DEEP='#760d3a',n=hit.slice(0,4).filter(h=>t>=h).length,boom=t>=blow,Dg=DG*1.12;
  const near=[...hit,blow].filter(h=>t>=h).at(-1)??-9,big=near===blow?1.6:near===hit[4]?1.3:.8+.12*n,ke=Math.exp(-(t-near)*9)*big;o.save();o.translate(X+Math.sin(t*83)*ke*U*.016,Y+Math.cos(t*71)*ke*U*.016);o.scale(1+.035*ke,1+.035*ke);o.translate(-X,-Y);
  const N=11,Rr=[0,.24,.56,1.3],an=(k,j)=>((k%N)+.75*(hash(k%N+j*31)-.5)+(k>=N?N:0))/N*TAU,rad=(k,j)=>j===0?0:Dg*Rr[j]*(j===3?1:.8+.45*hash(k%N*7+j*3));
  const smash=(T,c,edge,alt)=>{const e=t-T;if(e<0||e>1.15)return;for(let j=0;j<3;j++)for(let k=0;k<N;k++){const q=[[k,j],[k,j+1],[k+1,j+1],[k+1,j]].map(([a,b])=>[Math.cos(an(a,b))*rad(a,b),Math.sin(an(a,b))*rad(a,b)]),cx=q.reduce((a,b)=>a+b[0],0)/4,cy=q.reduce((a,b)=>a+b[1],0)/4,l=Math.hypot(cx,cy)||1,s=hash(k*3+j*17+T*9),z=Math.max(0,e-j*.025),v=U*(1.7+s*2.4),g=1+z*.9;
    o.save();o.translate(X+cx+cx/l*v*z,Y+cy+cy/l*v*z+U*2.6*z*z);o.rotate((s-.5)*9*z);o.scale(g,g*Math.cos(z*(4+s*6)));o.beginPath();for(const[a,b]of q)o.lineTo(a-cx,b-cy);o.closePath();o.globalAlpha=1-sg(e,.75,1.15);fill((k+j)%3?c:alt);line(rgba(edge,.85),1.5);o.restore()}};
  const face=(i,z)=>{const f=WF[i],m=[4,6,8,12,24][i],R=U*.36*z;bgr(WC[i]);for(let j=0;j<4;j++){gon(X,Y,R*(1+j*.42)/Math.cos(Math.PI/m),m,(j%2?-1:1)*(t*.22)+Math.PI/m);line(rgba(f,.5-.11*j),U*(.016-.003*j)*z)}for(let j=0;j<m;j++){const a=j*TAU/m-t*.22;disc(X+Math.cos(a)*R*1.6,Y+Math.sin(a)*R*1.6,U*.014*z);fill(rgba(f,.6))}};
  if(!boom){
    const from=n?hit[n-1]:.0,to=hit[n]??hit[4],z=mix(.55,1,out(sg(t,from,to)));face(n,t>hit[4]?1+.05*sg(t,hit[4],blow):z);capCol=WF[n]==='#2e0505'||WF[n]==='#3a1500'?WF[n]:'#ffffff';
    if(!n){const u=sg(t,.1,.86),r=U*mix(.44,.27,io(u))*(1-inn(sg(t,.86,1.02)));for(let i=0;i<3;i++){const a=t*(2+5*u*u)*(i%2?-1:1)+i*TAU/3;o.beginPath();o.arc(X,Y,Math.max(1,r+i*U*.035),a,a+.4+u*4);line('#ff4a26',U*.016)}for(let i=0;i<40;i++){const s=hash(i),q=(t*(.6+s*.8)*(1+u)+hash(i+50))%1,a=hash(i+99)*TAU+q*1.4,d=mix(U*.95,U*.09,q*q);disc(X+Math.cos(a)*d,Y+Math.sin(a)*d,U*.006*q);fill(rgba(i%3?'#ff4a26':'#ffe9e2',q*u))}}
    for(let i=0;i<n;i++)smash(hit[i],WC[i],WF[i],mixAlt(WC[i]));hit.forEach((h,i)=>{echo(X,Y,h,[4,6,8,12,24][i],3,U*.08,U*(.7+.12*i),'#ffffff',.012);shards(X,Y,h,16,i+30,2.2,[WF[i],'#ffcb3d'],0,TAU,.6)});
    if(t>hit[4]){const g=out(sg(t,hit[4],hit[4]+.16))*.42+.58*inn(sg(t,hit[4]+.25,blow)),gl=sg(t,hit[4]+.2,blow);for(let i=0;i<13;i++){let a=i*TAU/13+hash(i)*.3,r=U*.04,x=X+Math.cos(a)*r,y=Y+Math.sin(a)*r;o.beginPath();o.moveTo(x,y);const L=DG*(.45+.8*hash(i+5))*g;for(let j=1;j<=6;j++){a+=(hash(i*9+j)-.5)*.5;x+=Math.cos(a)*L/6;y+=Math.sin(a)*L/6;o.lineTo(x,y);if(j===3&&i%2){o.lineTo(x+Math.cos(a+.8)*L*.16,y+Math.sin(a+.8)*L*.16);o.moveTo(x,y)}}line(mixc('#ffe9e2','#ffcb3d',gl),U*(.004+.008*gl)*(.6+hash(i)*.8))}disc(X,Y,U*(.1+.16*gl));fill(rgba('#ffcb3d',.1+.22*gl))}
    let r,x=X,y=Y;if(t<hit[0]){const u=sg(t,0,.86);r=U*(t<.86?mix(.06,.15,io(u)):mix(.15,.055,inn(sg(t,.86,hit[0]))));x+=Math.sin(t*70)*U*.005*u*(t<.86);y+=Math.cos(t*61)*U*.005*u*(t<.86)}else if(t<hit[4]){const u=sg(t,hit[n-1],hit[n]);r=U*(.055+(.13+.02*n)*Math.sin(Math.PI*Math.pow(u,.8)));y=Y-Math.sin(u*Math.PI)*U*.05}else{const u=sg(t,hit[4],blow);r=U*(.055+.02*inn(u));x+=Math.sin(t*97)*U*.007*u*u;y+=Math.cos(t*89)*U*.007*u*u}
    hit.forEach(h=>land(h,0,-1,900));/* it is shut in: it gathers itself, looks at every wall that holds, and at the last one it stops being afraid */hero.m=t<.5?'worry':t<hit[0]?'firm':t<hit[4]?(t-hit[n-1]<.16?'shock':n<3?'worry':'firm'):t<hit[4]+.3?'shock':'power';hero.lk=t<hit[4]?[Math.sin(n*2.4+(t*5|0)*1.9)*.8,Math.cos(n*3.1+(t*5|0)*2.3)*.6]:[0,-.1];const c=n===1||n===3?'#ffffff':'#ff4a26';disc(x+U*.012,y+r*.35+U*.012,r);fill('rgba(0,0,0,.22)');hero(x,y,r,dt,[],n===4||n===0?'#ffcb3d':c);o.restore();return;
  }
  bgr(DEEP);capCol='#ffe8ef';measure();const fs=fit.fs,rb=U*.05,L=A6.land,e=t-blow,st=i=>blow+.22+i*.11;
  for(let i=0;i<16;i++){const a=i*TAU/16+t*.06,k=out(sg(e,0,.7));o.beginPath();o.moveTo(X,Y);o.lineTo(X+Math.cos(a)*DG*1.4*k,Y+Math.sin(a)*DG*1.4*k);o.lineTo(X+Math.cos(a+TAU/32)*DG*1.4*k,Y+Math.sin(a+TAU/32)*DG*1.4*k);o.closePath();fill('rgba(255,74,38,.13)')}
  echo(X,Y,blow,24,5,U*.1,DG*1.05,'#ffcb3d',.035);for(let i=0;i<26;i++){const q=(hash(i)+t*(.12+hash(i+9)*.2))%1;gon(W*hash(i+20)+Math.sin(t*2+i)*18,H*(1.05-q*1.1),U*(.004+.008*hash(i+4)),4,t*3+i);fill(rgba(i%2?'#ffcb3d':'#ff4a26',Math.sin(q*Math.PI)*.8*sg(e,.3,.8)))}
  const lastS=Math.max(...fit.g.map((_,i)=>t>=st(i)+.11?st(i)+.11:-9)),tk=Math.exp(-(t-lastS)*16)*(t-lastS<1);o.save();o.translate(0,tk*U*.018);
  title(Y,(i,nn)=>{const q=sg(t,st(i),st(i)+.11),d=t-st(i)-.11,s=mix(4.2,1,q*q);return{a:cl(q*2),s,r:(1-q)*(hash(i+2)-.5)*.9,x:(fit.xs[i]-fit.w/2)*(s-1)*.3,y:ring(t-L,16,5)*fs*.05,sx:1+.16*(d>0?ring(d,26,9):0),sy:1-.2*(d>0?ring(d,26,9):0),c:mixc('#ffcb3d','#ffe8ef',sg(d,0,.35))}},'#ffe8ef');o.restore();
  for(let i=0;i<fit.n;i++)shards(X-fit.w/2+fit.xs[i],Y+fs*.4,st(i)+.11,7,i+60,1,['#ffcb3d','#ff4a26'],-Math.PI/2,2.6,2);
  small(Y,4.4,'#ffe8ef');smash(blow,WC[4],'#ff4a26','#2c2238');const top=Y-fs*1.22-rb,h=perch(L,0),y=t<L?mix(-rb*3,top,sg(t,L-.45,L)**2):top-h;if(p<L-.45)jump();if(t>L-.45){trail(X,y,rb,'#ffcb3d');hero(X,y,rb,dt,t>L&&h<U*.01?floorAt(top+rb,rb):[],'#ffcb3d')}
  o.restore();
}
const mixAlt=c=>mixc(c,'#ffffff',.16);
walls.score=k=>{const{hit,blow,land:L}=A6;k.pad([-27,-15,-8],.02,1.2,.09,420);for(let i=0;i<10;i++){const T=.96-.9*Math.pow(.76,i);k.blip(-15+i*2,T,.05+.004*i,.08,(i%2?-1:1)*.4)}k.swell([-27,-15,-8],.1,1,.11,180,2400,5);k.slide(180,620,.86,.18,.12);
  hit.forEach((T,i)=>{k.thump(T,.72,170);k.bass([-27,-24,-22,-20,-27][i],T,.36,.2,6);k.pluck([-3,0,2,4,-3][i],T,.2,.4);k.pluck([4,7,9,12,4][i],T+.01,.12,.4);if(i<4){k.air(T,.5,.2,4200,700,.003,.5,.5);for(let j=0;j<5;j++)k.bell(24+j*3+i,T+.03+j*.035,.018,Math.sin(j*3)*.8);k.slide(210+i*50,560+i*90,T+.05,(hit[i+1]-T)*.55,.07,'triangle')}else k.air(T,.2,.16,2600,900,.002,.5)});
  for(let i=0;i<8;i++)k.air(hit[4]+.2+i*.055+hash(i)*.02,.03,.05+.012*i,2800+hash(i)*1500,1600,.001,.5,2);k.swell([-27,-20,-15],hit[4]+.15,blow,.14,150,3600,3);k.slide(60,120,hit[4]+.1,.6,.12);
  k.thump(blow,1,220);k.slide(130,34,blow,1.1,.42);k.air(blow,1.3,.26,5200,350,.003,.7,.45);k.pad([-27,-15,-8,-3,0],blow,1.3,.12,1500);for(let j=0;j<9;j++)k.bell(21+j*2,blow+.05+j*.045,.02,Math.sin(j*2.3)*.8);
  const n=A.name?cut3(A.name).length:6;for(let i=0;i<n;i++){const T=blow+.33+i*.11;k.thump(T,.42+.03*i,150);k.bass([-27,-27,-24,-27,-20,-22,-15][i%7],T,.2,.15,6);k.pluck([-3,0,4,0,7,9,12][i%7],T,.17,.4)}
  k.pad([-22,-10,-3,2,6],L,2,.12,1200);[0,.38,.62].forEach((d,i)=>{k.thump(L+d,[.6,.28,.14][i]);k.pluck([14,18,21][i],L+d,.16-.03*i,.8)});[26,30,33].forEach((q,i)=>k.bell(q,L+.1+i*.09,.04,(i-1)*.5))};

const SC=[
 {c:['#0f0c0b','#f4efe9','#ff7a50'],sub:'กดค้างเพื่อเล็ง ปล่อยเพื่อพุ่ง',len:6.3,f:steps},
 {c:['#2a2af0','#ffffff','#b9ff2e'],sub:'ใบเลื่อย เครื่องบด และประตูจับเวลา',len:6.4,f:toys},
 {c:['#0b5a70','#e2f8ff','#ffd54d'],sub:'กระแสน้ำพัดคุณไปหาทุ่นระเบิด',len:6.4,f:sea},
 {c:['#ffd23f','#2b1d00','#e23a22'],sub:'ลำแสงติดแล้วดับ รอจังหวะให้ดี',len:6.4,f:crowd},
 {c:['#08040d','#d9ccf5','#ff9d5c'],sub:'หลุมดำกับประตูวาร์ป',len:6.3,f:pull},
 {c:['#0f0c0b','#ffe9e2','#ff4a26'],sub:'รวมทุกอย่าง ไม่มีปรานี',len:6.6,f:walls}];
function resize(w,h){if(!api.on)return;W=w;H=h;const d=Math.min(View.dpr,2,Math.sqrt(2.2e6/(W*H)));cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.d=d;U=Math.min(W,H*.72);X=W/2;Y=H*.48;DG=Math.hypot(W,H)/2;fit=dots=null;past=[]}
function sound(){const ac=A.audio?.();if(!ac||A.calm)return;const me=A,go=()=>{if(!api.on||A!==me||api.leaving)return;const k=synth(ac,A.out?.()||ac.destination,ac.currentTime+.012-t,t);S.f.score(k);master=k.M;master.gain.value=A.vol()};ac.state==='running'?go():ac.resume().then(go).catch(()=>{})}
function hush(){const ac=A?.audio?.();if(master&&ac)master.gain.setTargetAtTime(0,ac.currentTime,.09);master=null}
function finish(){if(done){const f=done;done=null;api.leaving=true;hush();f(B[0],B[1])}}
cv.addEventListener('pointerdown',()=>{if(t>.35)finish()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&api.on)finish()});
const api={on:false,leaving:false,colors:c=>SC[c].c,resize,skip:finish,
  start(c,a,then){ch=c;S=SC[c];A=a;t=a.calm?S.len-1:0;p=t-1;t0=performance.now()-t*1000;done=then;ball={x:null,y:0,vx:0,vy:0,r:17,dr:17,ea:0,eb:0,va:0,vb:0,ct:0,nx:0,ny:-1,hold:0,hf:0,sz:0};api.on=true;api.leaving=false;cv.hidden=false;resize(a.W,a.H);B=[X,Y];sound();document.getElementById('cap').textContent=`${chap(c)} ${a.name} ${say(S.sub)}`},
  stop(){hush();api.on=api.leaving=false;cv.hidden=true;done=null},
  frame(dt){p=t;t+=dt;const wall=(performance.now()-t0)/1000;t+=(wall-t)*(Math.abs(wall-t)>.12?1:.12);const d=cv.d;o.setTransform(d,0,0,d,0,0);o.globalAlpha=1;o.lineCap='round';o.lineJoin='round';S.f(dt);
    o.globalAlpha=.62*sg(t,.9,1.3);o.fillStyle=capCol;o.textAlign='center';o.textBaseline='middle';o.font=`600 ${Math.max(15,U*.034)}px ${F}`;Txt(o,t>S.len-1.6?(LANG==='en'?'First level: ':'ด่านแรก: ')+A.next:say('แตะเพื่อข้าม'),X,H-34);o.globalAlpha=1;
    if(t>=S.len)finish()}};
return api;
})();
