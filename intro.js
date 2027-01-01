/* Opening film. A circle waits in the middle; press it and the whole game happens in eight seconds:
    -1.4 cursor    a mouse pointer comes in, turns into a finger over the circle and does the clicking
                   (art and hand model from Yahahahau/Stickman-vs-cursor)
     0.0 press     drops flow into the circle (gooey merge after uiverse-io/galaxy, MIT: Sourcesketch "strange-catfish-68" and
                   csemszepp "ugly-crab-22"; drawn as geometry here, their blur filters are too heavy for a tablet)
     1.1 zigzag    through a thorn corridor, the world changes colour at every turn, into a door
     3.0 dive      through a bending tunnel of polygons with more and more sides
     4.9 silence, then the ball plays the title, one word per landing
     7.7 shutter   blades swing open on the menu while the title glides into its place there
   Everything on screen is a function of time. The score is synthesised with Web Audio from the same table of moments,
   so every note sits on its picture. */
const Intro=(()=>{
const cv=document.getElementById('intro'),btn=document.getElementById('tap'),o=cv.getContext('2d'),TAU=Math.PI*2,F="Fredoka,Mitr,system-ui,sans-serif";
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sg=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-(1-x)**3,inn=x=>x*x*x,io=x=>x<.5?4*x*x*x:1-(2-2*x)**3/2,back=x=>1+2.7*(x-1)**3+1.7*(x-1)**2,ring=(t,w=16,k=5)=>t<0?0:Math.exp(-k*t)*Math.cos(w*t),hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},mixc=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join()})`,rgba=(h,a)=>`rgba(${rgb(h).join()},${a})`;
/* the moments */
const GO=.3,HIT=[1.15,1.65,2.08,2.44,2.74,2.98],ANG=[90,-28,205,38,-82,122].map(a=>a*Math.PI/180),DIVE=2.98,CUT=4.9,WORD=[5.5,5.92,6.28,6.58,6.88],OPEN=7.75,END=9.0;
const COL=[['#0f0c0b','#f4efe9','#ff7a50'],['#ff8f5a','#2e0d05','#5b1bd1'],['#262b63','#eceeff','#ffe28a'],['#f6bfd0','#4a0f2e','#d3175a'],['#23652f','#edffe2','#f4ff70'],['#ffd23f','#2b1d00','#e23a22'],['#2a2af0','#ffffff','#b9ff2e']],DARK=rgb(COL[0][0]);
const BAND=['#2a2af0','#ff8f5a','#f4efe9','#d3175a','#ffd23f','#262b63','#8ee3c4','#ff7a50'].map(rgb),LAST=28,Q=.74;
let W=1,H=1,U=1,X=0,Y=0,DG=1,d=1,t=-1,idle=0,down=0,A=null,ball=null,fit=null,dom=null,skipped=false,t0=0,lean=[0,0,0,0],mouse=null,master=null,fresh=true;
const disc=(x,y,r)=>{o.beginPath();o.arc(x,y,Math.max(0,r),0,TAU)};
const gon=(x,y,r,m,rot)=>{o.beginPath();for(let i=0;i<m-.001;i++){const a=i*TAU/m+rot;o.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}o.closePath()};
const hop=(y0,y1,h,u)=>{const D=y1-y0;h=Math.max(h,-D+U*.05);const b=2*h+2*Math.sqrt(h*h+h*D);return y0-b*u+(b+D)*u*u}; // thrown up by h, lands on y1 at u=1
function newBall(){ball={x:null,y:0,vx:0,vy:0,r:17,dr:17,ea:0,eb:0,va:0,vb:0,ct:0,nx:0,ny:-1,hold:0,hf:0,sz:0}}
function hero(x,y,r,dt,cons,col){
  filmBall(ball,x,y,U,dt,A.F);
  const s=ball.dr/ball.r,R=r*s,[sx,sy]=seat(ball);tracePts(o,contour(sx-ball.nx*ball.sz*R,sy-ball.ny*ball.sz*R,R,ball.ea,ball.eb,cons||[],72));o.fillStyle=col;o.fill();
}
function goo(x1,y1,r1,x2,y2,r2){ // the neck between two drops: wide when they touch, thin just before it snaps
  const dx=x2-x1,dy=y2-y1,D=Math.hypot(dx,dy),gap=D-r1-r2;if(r2<.5||D<1||gap>r2*2.4)return;const g=1-sg(gap,0,r2*2.4),a=Math.atan2(dy,dx),q1=Math.asin(Math.min(.95,r2*(.35+1.35*g)/r1)),q2=.45+1.05*g,P=(x,y,r,q)=>[x+Math.cos(q)*r,y+Math.sin(q)*r];
  const A1=P(x1,y1,r1*.97,a+q1),A2=P(x1,y1,r1*.97,a-q1),B1=P(x2,y2,r2*.97,a+Math.PI-q2),B2=P(x2,y2,r2*.97,a+Math.PI+q2),c=[(x1+dx/D*r1+x2-dx/D*r2)/2,(y1+dy/D*r1+y2-dy/D*r2)/2],w=r2*g*.55,nx=-dy/D*w,ny=dx/D*w;
  o.beginPath();o.moveTo(...A1);o.quadraticCurveTo(c[0]+nx,c[1]+ny,...B1);o.lineTo(...B2);o.quadraticCurveTo(c[0]-nx,c[1]-ny,...A2);o.closePath();o.fill()}
const shards=(x,y,T,n,seed,power,cols,ang,spread)=>{const e=t-T;if(e<0||e>1.5)return;for(let i=0;i<n;i++){const h=q=>hash(seed*31+i*7.3+q),a=ang+(h(1)-.5)*spread,v=U*power*(.35+h(2)),l=.55+h(3)*.8,k=e/l;if(k>=1)continue;const drag=(1-Math.exp(-3*e))/3;
  gon(x+Math.cos(a)*v*drag,y+Math.sin(a)*v*drag+U*1.1*e*e*.5,U*(.008+h(4)*.014)*(1-k*k),3+(h(5)*5|0),h(6)*6+e*(h(7)-.5)*14);o.fillStyle=cols[i%cols.length];o.fill()}};

/* ---- the visiting cursor: overlapping minimum-jerk moves on a slight arc, a small overshoot, then a correction ---- */
const LEAD=1.4,CUR={arrow:[new Image(),0,0],hand:[new Image(),26,0]};CUR.arrow[0].src='cursor/arrow.png';CUR.hand[0].src='cursor/hand.png';
let run=false,overT=9;
const jerk=u=>{u=cl(u);return 10*u**3-15*u**4+6*u**5};
function tip(){ // fingertip position at film time t
  const R=U*.1,A0=[W+U*.12,Y+Math.min(H*.42,U*.62)],P=[X+R*.22,Y+R*.3],B=[P[0]-U*.05,P[1]-U*.035],a=jerk((t+1.35)/.72),b=jerk((t+.76)/.34),dx=B[0]-A0[0],dy=B[1]-A0[1],D=Math.hypot(dx,dy),arc=4*a*(1-a)*D*.085;
  return[A0[0]+dx*a-dy/D*arc+(P[0]-B[0])*b,A0[1]+dy*a+dx/D*arc+(P[1]-B[1])*b]}
function cursor(){
  if(t>GO+1)return;let[x,y]=tip(),rot=0;const s=cl(U*.17,66,118)/128,hit=t>-.11&&t<.03?1:0,on=Math.hypot(x-X-lean[0],y-Y-lean[1])<U*.1;
  if(on&&overT===9)overT=t;const hand=on||overT<9&&t>overT,pop=hand?1+.22*ring(t-overT,26,11):1;let z=pop*(1-.13*cl(sg(t,-.11,-.06)-sg(t,.0,.09)));
  if(t>GO-.04){const e=t-GO+.04;x+=U*.62*e;y+=-U*.95*e+U*2.7*e*e;rot=e*e*7+e*2;z*=1+.25*Math.sin(cl(e/.5)*Math.PI)} // the spring sends the finger flying
  else if(t>.05)x+=Math.sin(t*95)*U*.004*sg(t,.05,.2);
  if(t>-.11){const k=sg(t,-.1,.3);if(k<1){disc(...tip(),U*(.02+.1*out(k)));o.strokeStyle=rgba('#ffffff',(1-k)*.8);o.lineWidth=U*.006*(1-k)+.5;o.stroke()}}
  /* drawn by Nooby4, where it has arrived (cursor.js) */const since=t+.11;if(Cursor.draw(o,!hand?'idle':since>=0&&since<.16?'press':since>=.16&&since<.16+Cursor.long('release')?'release':'hover',since<.16?Math.max(0,since):since-.16,x,y,s*z*.86,{rot}))return;const[im,hx,hy]=hand?CUR.hand:CUR.arrow;if(!im.naturalWidth)return;o.save();o.translate(x,y);o.rotate(rot);o.scale(s*z,s*z);o.drawImage(im,-hx,-hy);o.restore()}
/* ---- one circle ---- */
function wait(dt){
  idle+=dt;o.fillStyle=COL[0][0];o.fillRect(0,0,W,H);const [,ink,ac]=COL[0],R=U*.1;
  const m=mouse&&!down?[(mouse[0]-X),(mouse[1]-Y)]:[0,0],l=Math.hypot(...m)||1,g=Math.min(1,l/(U*.5))*R*.22*(mouse&&!down?1:0);
  for(let q=dt;q>0;q-=1/240){const h=Math.min(q,1/240);for(const i of[0,1]){lean[i+2]+=(240*(m[i]/l*g-lean[i])-18*lean[i+2])*h;lean[i]+=lean[i+2]*h}}
  for(let i=0;i<3;i++){const q=(idle*.3+i/3)%1,on=sg(idle,.3,1.2);if(idle*.3+i/3<1&&i)continue;gon(X,Y,R*(1+out(q)*2.4),3+((idle*.3+i/3)|0)%6+i,q*1.4-Math.PI/2);o.strokeStyle=rgba(ac,(1-q)*.34*on*sg(q,0,.12));o.lineWidth=U*.004;o.stroke()}
  press=mix(press,(run?t>-.11:down)?1:0,1-Math.exp(-dt*22));const b=Math.sin(idle*2.1),r=R*(1+b*.03-press*.16);
  o.save();o.translate(X+lean[0],Y+lean[1]);o.scale(1+Math.sin(idle*4.2)*.008,1-Math.sin(idle*4.2)*.008);disc(0,0,r);o.fillStyle=ac;o.fill();o.restore();
  hint=mix(hint,run?0:1,1-Math.exp(-dt*12));const a=out(sg(idle,.9,1.6))*(1-press)*hint;if(a>0){o.globalAlpha=a*(.72+.18*b);o.fillStyle=ink;o.textAlign='center';o.textBaseline='middle';o.font=`600 ${Math.max(17,U*.042)}px ${F}`;Txt(o,say('แตะวงกลม'),X,Y+U*.27);o.globalAlpha=1}
}
let press=0,hint=1;
/* ---- the zigzag: every hit is a turn, the ball brakes, aims, and the world changes colour as it dashes on ---- */
const TURN=[[0,0],[1.25,0],[1.25,-1.05],[2.65,-1.05],[2.65,.1],[1.55,1.15],[3.05,1.15]].map((p,i)=>i===5?[2.65+1.2,.1]:i===6?[3.85,-1.2]:p); // corner points, in units of U
function spotAt(T){let i=0;while(i<5&&T>=HIT[i])i++;const u=i?1-(1-sg(T,HIT[i-1]+.01,HIT[i]))**2.8:1-(1-sg(T,GO,HIT[0]))**2.4,a=TURN[i],b=TURN[i+1];return[mix(a[0],b[0],u)*U,mix(a[1],b[1],u)*U,i,u]}
let camP=[0,0];
function bounces(dt){
  const n=HIT.filter(h=>t>=h).length,rb=U*.05,c=COL[n],[,ink,ac]=c,w=U*.3;let[px,py,seg,u]=spotAt(t);if(t<GO){px=py=0}
  const kx=t<GO?0:px,ky=t<GO?0:py,ahead=t<GO?[0,0]:TURN[Math.min(6,seg+1)],lk=.18*sg(t,GO,GO+.3);camP[0]=mix(kx,ahead[0]*U,lk);camP[1]=mix(ky,ahead[1]*U,lk);const fin=io(sg(t,HIT[4]+.05,DIVE));camP[0]=mix(camP[0],px,fin);camP[1]=mix(camP[1],py,fin);
  const Z=mix(1,1.12,sg(t,GO,GO+.4))*(1+.05*(n?ring(t-HIT[n-1],22,8):0)),ox=X-camP[0],oy=Y-camP[1];
  o.fillStyle=COL[Math.max(0,n-1)][0];o.fillRect(0,0,W,H);
  if(n){const e=t-HIT[n-1],P=TURN[n],m=n+2,far=(DG+U*.6)/Math.cos(Math.PI/m)*1.1;for(const[late,k]of[[0,c[2]],[.07,c[0]]]){const v=sg(e,late,late+.42);if(v>0){gon(P[0]*U+ox,P[1]*U+oy,far*(1-(1-v)**2.2),m,n+(1-v)*1.3);o.fillStyle=k;o.fill()}}}
  o.save();o.translate(X,Y);o.scale(Z,Z);o.translate(-X,-Y);o.translate(ox,oy);
  const show=t<GO?0:out(sg(t,GO,GO+.5));if(show>0){const len=TURN.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-TURN[i][0],p[1]-TURN[i][1])*U,0),upto=Math.min(len,(show*2.1+Math.max(0,t-HIT[0])*3.4)*U),way=()=>{o.beginPath();let left=upto;o.moveTo(-U*.55*show,0);o.lineTo(0,0);for(let i=1;i<7&&left>0;i++){const a=TURN[i-1],b=TURN[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])*U,k=Math.min(1,left/l);o.lineTo(mix(a[0],b[0],k)*U,mix(a[1],b[1],k)*U);left-=l}};
    o.lineCap=o.lineJoin='round';way();o.lineWidth=w*2+U*.026;o.strokeStyle=ink;o.stroke();way();o.lineWidth=w*2;o.strokeStyle=mixc(rgb(c[0]),rgb(ink),.13);o.stroke();
    o.fillStyle=ac;let done=0;for(let i=1;i<7;i++){const a=TURN[i-1],b=TURN[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,sd=i%2?1:-1;for(let k=0;k<3;k++){const m=l*.5+(k-1)*.115,s=back(sg(upto/U-done-m,.1,.5));if(s<=0)continue;const bx=(a[0]+dx*m)*U-dy*w*sd,by=(a[1]+dy*m)*U+dx*w*sd,z=U*.05,h=U*(k===1?.15:.12)*s;o.beginPath();o.moveTo(bx-dx*z,by-dy*z);o.lineTo(bx+dy*h*sd,by-dx*h*sd);o.lineTo(bx+dx*z,by+dy*z);o.closePath();o.fillStyle=ink;o.fill()}done+=l}
    {const E=TURN[6],s=back(sg(upto,len*.82,len));if(s>0)for(let i=4;i>=0;i--){gon(E[0]*U,E[1]*U,U*(.045+.045*(i+1))*s,8,t*(i%2?1.2:-1.2)+i);o.fillStyle=i%2?ac:c[0];o.fill()}}
    if(u>.72&&seg<5&&t<HIT[5]){const a=TURN[seg+1],b=TURN[seg+2],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=sg(u,.72,.97);o.fillStyle=ink;for(let i=1;i<8;i++){const q=i*.12;if(q>l*k)break;disc(px+(b[0]-a[0])/l*q*U,py+(b[1]-a[1])/l*q*U,U*.011*(1-i*.07));o.fill()}disc(px,py,rb*(1.5+.15*Math.sin(t*40)));o.strokeStyle=ac;o.lineWidth=U*.008;o.stroke()}
  }
  HIT.forEach((h,i)=>{const P=TURN[i+1];shards(P[0]*U,P[1]*U,h,14,i+1,1.4,[COL[i+1][2],COL[i+1][1]],0,TAU);const e=t-h;if(e>0&&e<.6)for(let j=0;j<3;j++){const k=sg(e,j*.05,.35+j*.1);if(k>0&&k<1){gon(P[0]*U,P[1]*U,U*mix(.06,.4+j*.1,out(k)),i+3,k);o.strokeStyle=rgba(COL[i+1][1],(1-k)*.7);o.lineWidth=U*.006;o.stroke()}}});
  let r=rb,X0=px,Y0=py;if(t<GO){const v=t/GO;r=U*mix(.1*.84,.062,io(v));X0=Y0=0;Y0=U*.03*out(v);o.fillStyle=COL[0][2];
    for(let i=0;i<9;i++){const a=i*TAU/9+v*2.2+hash(i)*.4,k=sg(v,i*.03,.72+i*.03),l=mix(U*(.34+.1*hash(i+3)),0,k*k),z=U*(.013+.012*hash(i+9))*sg(v,0,.15);if(k<1){const qx=Math.cos(a)*l,qy=Math.sin(a)*l;disc(qx,qy,z);o.fill();goo(X0,Y0,r,qx,qy,z)}}}
  else{Y0+=U*.03*(1-sg(t,GO,GO+.2));r=mix(U*.062,rb,sg(t,GO,HIT[0]))}
  if(dt>0){trail(X0,Y0,r,c[2]);hero(X0,Y0,r,dt,[],c[2])}o.restore(); // as a backdrop for the dive it has no ball of its own
}
let past=[],dived=false;
function trail(x,y,r,col){past.push([t,x,y]);while(past.length&&t-past[0][0]>.16)past.shift();const n=past.length;if(n<3)return;const L=[],R=[];for(let i=0;i<n-1;i++){const a=past[i],b=past[i+1],dx=b[1]-a[1],dy=b[2]-a[2],l=Math.hypot(dx,dy);if(l<.01)continue;const w=r*.85*(i/n);L.push([a[1]-dy/l*w,a[2]+dx/l*w]);R.unshift([a[1]+dy/l*w,a[2]-dx/l*w])}if(L.length<2)return;o.globalAlpha=.3;o.fillStyle=col;o.beginPath();for(const q of L.concat(R))o.lineTo(...q);o.closePath();o.fill();o.globalAlpha=1}
/* ---- dive ---- */
const speed=e=>-14+14*e+5*e*e,sway=j=>[Math.sin(j*.21)*.9+Math.sin(j*.083)*.7,Math.cos(j*.17)*.8];
function dive(dt){
  if(!dived){dived=true;past=[];ball.x=null}
  const e=t-DIVE,s=speed(e),S0=sway(s),open=[];let j=Math.floor(s)-4;const twist=e*e*.55;
  if(s<3)bounces(0);
  for(let i=j;i<s+15;i++){if(i<0)continue;const q=i-s,r=U*1.6*Math.pow(Q,q);if(r>DG*3.2||r<1)continue;open.push([i,r,q])}
  for(const [i,r,q] of open){const w=sway(i),m=Math.min(28,3+i*.42|0),depth=cl(q/13),bend=r*.55*cl(q/5),x=X+(w[0]-S0[0])*bend,y=Y+(w[1]-S0[1])*bend,end=i>=LAST;if(i>LAST)break;
    gon(x,y,r/Math.cos(Math.PI/m)*.93,m,i*.24+twist*(i%2?1:.85));o.fillStyle=end?COL[0][0]:mixc(BAND[i%BAND.length],DARK,depth*.8);o.fill();if(!end&&r>U*.05){o.strokeStyle='rgba(15,12,11,.16)';o.lineWidth=r*.02;o.stroke()}}
  for(let i=0;i<26;i++){const k=(hash(i)+e*(.9+hash(i+50)*.9)*(1+e*.5))%1,a=hash(i+20)*TAU+e*.8,l=DG*1.1*k*k*k,z=U*.022*k*k;if(k>.25&&e>.25){gon(X+Math.cos(a)*l,Y+Math.sin(a)*l,z,3+i%5,a+e*5);o.fillStyle=i%2?COL[0][1]:COL[0][2];o.globalAlpha=.85*(1-sg(e,1.4,1.8));o.fill();o.globalAlpha=1}}
  const u=out(sg(e,.02,.42)),a0=ANG[5],g=U*.31,rad=mix(0,U*.07,u)*(1-sg(e,1.35,1.85)),a=a0-e*(5+e*3),x=X+Math.cos(a)*rad,y=Y+Math.sin(a)*rad;trail(x,y,U*.05,COL[0][2]);
  o.strokeStyle=rgba(COL[0][0],.9*(1-sg(e,1.3,1.7)));o.lineWidth=U*.008;{const m=Math.hypot(ball.ea,ball.eb);o.beginPath();o.ellipse(x,y,U*.055*Math.exp(m),U*.055*Math.exp(-m),Math.atan2(ball.eb,ball.ea)/2,0,TAU);o.stroke()}hero(x,y,U*.05,dt,[],COL[0][2]);
}
/* ---- title ---- */
function layout(){
  if(fit)return;const L=[['Every','Bounce'],['Finds','a','Way']];let fs=100;o.font=`700 ${fs}px ${F}`;const wide=Math.max(...L.map(l=>o.measureText(l.join(' ')).width));fs=Math.min(W*.86/wide*100,H*.17,150);o.font=`700 ${fs}px ${F}`;fit={fs,w:[]};
  L.forEach((l,row)=>{const all=l.join(' '),w=o.measureText(all).width;let acc='';for(const q of l){const x0=o.measureText(acc).width,ww=o.measureText(q).width,ch=[...q].map((c,i)=>{const a=o.measureText(q.slice(0,i)).width;return{c,x:(a+o.measureText(q.slice(0,i+1)).width)/2-ww/2}});fit.w.push({t:q,x:X-w/2+x0+ww/2,y:Y+(row?.86:-.22)*fs,w:ww,ch,row});acc+=q+' '}});
}
function target(){ // where the same words stand in the menu
  const h=document.getElementById('title'),n=h.firstChild,cs=getComputedStyle(h),fs=parseFloat(cs.fontSize);dom=null;if(!n||n.nodeType!==3)return;const s=n.data,m=(o.font=`700 ${fs}px ${F}`,o.measureText('E')),up=m.fontBoundingBoxAscent??fs*.97;let i=0;
  dom=fit.w.map(w=>{const a=s.indexOf(w.t,i),r=document.createRange();r.setStart(n,a);r.setEnd(n,a+w.t.length);i=a+w.t.length;const b=r.getBoundingClientRect(),dn=m.fontBoundingBoxDescent??fs*.24;return{x:b.x+b.width/2,y:b.y+(b.height-up-dn)/2+up,fs}});dom.ink=rgb(cs.color.startsWith('#')?cs.color:'#'+cs.color.match(/[\d.]+/g).slice(0,3).map(v=>(+v|0).toString(16).padStart(2,'0')).join(''));
}
function words(bx,by,rb){
  const u=io(sg(t,OPEN+.02,OPEN+.72)),fs=fit.fs,pop=skipped?back(sg(t,OPEN,OPEN+.3)):1;o.textAlign='center';o.textBaseline='alphabetic';
  fit.w.forEach((w,k)=>{const e=t-WORD[k];if(e<0)return;const z=dom&&u>0?dom[k]:null,x=z?mix(w.x,z.x,u):w.x,y=z?mix(w.y,z.y,u)-Math.sin(u*Math.PI)*U*.03:w.y,s=(z?mix(1,z.fs/fs,u):1)*pop,sq=ring(e,21,6.5)*(1-u),dip=ring(t-WORD[4]-.02*k,15,5)*fs*.05*(k<4&&t>WORD[4]?1:0)*(1-u);
    const col=mixc(rgb(COL[k+1][2]),COL0INK,out(sg(e,.05,.5)));o.fillStyle=z&&u>0?mixc(COL0INK,dom.ink||COL0INK,u):col;o.font=`700 ${fs}px ${F}`;
    o.save();o.translate(x,y+dip);o.scale(s*(1+sq*.13),s*(1-sq*.3));
    w.ch.forEach((q,i)=>{const n=w.ch.length,c=Math.abs(i-(n-1)/2),g=sg(e,c*.028,.24+c*.028),b=back(g);if(g<=0)return;let px=0,py=0;
      if(bx!==null&&u===0){const lx=x+q.x,ly=y-fs*.34,dx=lx-bx,dy=ly-by,l=Math.hypot(dx,dy)||1,R=rb+fs*.62,f=(1-sg(l,rb*.6,R))**2*fs*.42;px=dx/l*f;py=dy/l*f} // letters make way for the ball
      const wv=t>WORD[4]?Math.sin((t-WORD[4])*7-(w.x+q.x-X)/fs*.9)*fs*.045*sg(t,WORD[4]+.15,WORD[4]+.5)*(1-sg(t,OPEN-.25,OPEN)):0;
      o.save();o.translate(q.x+px,py+wv+(1-out(g))*fs*.5);o.rotate((1-b)*(i-(n-1)/2)*.5);o.scale(b,b);Txt(o,q.c,0,0);o.restore()});o.restore()});
}
const COL0INK=rgb(COL[0][1]);
function rosette(k){ // gears of thin polygons behind the finished title
  const e=t-WORD[4];if(e<0||k<=0)return;for(let i=0;i<8;i++){const g=back(sg(e,i*.045,.5+i*.045));if(g<=0)continue;const m=3+i;gon(X,Y,U*(.22+i*.125)*g/Math.cos(Math.PI/m)*(1+(1-k)*1.2),m,(i%2?-1:1)*(t*1.7/m+e*.12)+(1-g)*1.5-Math.PI/2);o.strokeStyle=rgba(i%3===1?COL[2][2]:COL[0][2],(.34-i*.03)*k);o.lineWidth=U*.0045;o.stroke()}
}
function play(dt){
  o.fillStyle=COL[0][0];o.fillRect(0,0,W,H);layout();const fs=fit.fs,rb=Math.min(U*.05,fs*.3),top=k=>[fit.w[k].x,fit.w[k].y-fs*.72-rb],n=WORD.filter(h=>t>=h).length;let x,y,r=rb,cons=[];
  if(n===0){const r0=U*.05,f=top(0),u=sg(t,CUT+.16,WORD[0]);x=mix(X,f[0],u);y=u>0?hop(Y,f[1],Y-f[1]+U*.16,u):Y+U*.012*Math.sin(sg(t,CUT,CUT+.16)*Math.PI);r=mix(r0,rb,u)}
  else if(n<5){const a=top(n-1),b=top(n),u=sg(t,WORD[n-1]+.02,WORD[n]);x=mix(a[0],b[0],u);y=hop(a[1],b[1],U*[0,.15,.17,.1,.1][n],u)}
  else{const a=top(4),u=sg(t,WORD[4]+.02,OPEN);x=mix(a[0],X,io(u));y=hop(a[1],Y,U*.42,u);r=rb*(1+2.6*inn(u))} // up, and then towards you
  rosette(1);const on=n&&n<=5?t-WORD[n-1]:9;
  for(let i=0;i<n;i++){const e=t-WORD[i],k=sg(e,0,.55+(i===4)*.25),w=fit.w[i];if(k<1){gon(w.x,w.y-fs*.36,mix(fs*.5,U*(i===4?1.3:.55),out(k)),3+i,k*1.2-Math.PI/2);o.strokeStyle=rgba(COL[i+1][2],(1-k)*.8);o.lineWidth=U*.007;o.stroke()}shards(w.x,w.y-fs*.7,WORD[i],i===4?40:9,20+i,i===4?2.5:1.2,[COL[2][2],COL[0][2],COL[3][0],COL[6][2],COL[0][1]],-Math.PI/2,i===4?5:2.2)}
  if(n&&n<5&&on<.12)cons=[wallCon({ax:0,ay:top(n-1)[1]+rb,ux:1,uy:0,nx:0,ny:-1,l:W},0,rb)];
  if(n===5&&t>WORD[4]+.35){words(null,0,0);trail(x,y,r,COL[0][2]);hero(x,y,r,dt,[],COL[0][2])}else{trail(x,y,r,COL[0][2]);words(x,y,rb);hero(x,y,r,dt,cons,COL[0][2])}
}
/* ---- shutter ---- */
function shutter(dt){
  const N=9,L=[[.3,A.c[2]===COL[0][2]?'#2a2af0':A.c[2]],[.15,COL[0][2]],[0,COL[0][0]]];layout();
  for(const [late,c] of L){const e=t-OPEN-late,k=e<0?0:inn(sg(e,0,.78))*.55+out(sg(e,0,.78))*.45;if(k>=1)continue;o.fillStyle=o.strokeStyle=c;o.lineWidth=1.5;const far=DG*1.5;
    for(let i=0;i<N;i++){const a=i*TAU/N-Math.PI/2+k*.7,w=TAU/N,mid=a+w/2,px=X+Math.cos(a)*far,py=Y+Math.sin(a)*far; // every blade turns about its own outer corner
      const c0=Math.cos(k*1.25),s0=Math.sin(k*1.25),T=(x,y)=>{x-=px;y-=py;return[px+x*c0-y*s0+Math.cos(mid)*k*DG*.35,py+x*s0+y*c0+Math.sin(mid)*k*DG*.35]};
      o.beginPath();o.moveTo(...T(X,Y));o.lineTo(...T(px,py));o.lineTo(...T(X+Math.cos(mid)*far*1.6,Y+Math.sin(mid)*far*1.6));o.lineTo(...T(X+Math.cos(a+w)*far,Y+Math.sin(a+w)*far));o.closePath();o.fill();if(k===0)o.stroke()}}
  rosette(1-sg(t,OPEN,OPEN+.3));const e=t-OPEN;
  for(let i=0;i<3;i++){const k=sg(e,i*.06,.6+i*.08);if(k>0&&k<1){gon(X,Y,DG*1.1*out(k),N,-Math.PI/2+k);o.strokeStyle=rgba(COL[0][2],1-k);o.lineWidth=U*.012*(1-k);o.stroke()}}
  if(e<.5){o.fillStyle=COL[0][2];const r=fit.fs*1.08*(1-out(sg(e,0,.2)));if(r>0){disc(X,Y,r);o.fill()}for(let i=0;i<10;i++){const a=i*TAU/10+.3,l=U*.9*out(sg(e,0,.5)),z=U*.03*(1-sg(e,0,.45)),px=X+Math.cos(a)*l,py=Y+Math.sin(a)*l;if(!skipped){disc(px,py,z);o.fill();if(r>1)goo(X,Y,r,px,py,z)}}}
  if(!dom)target();words(null,0,0);
}

/* ---------- score ---------- */
function score(ac,dest,T0,from=0){ // schedules everything later than `from`; T0 = audio time of film time 0
  const {M,ok,at,hz,env,osc,lpf,send,pluck,thump,air,pad,bell}=synth(ac,dest,T0,from);
  // cursor: a soft swish, a tick when it turns into a finger, the two halves of a mouse click
  air(-1.33,.66,.05,500,1700,.34,.3);if(ok(-.7))pluck(16,-.7,.05,.12,.1,.3);for(const [T,v,f] of[[-.1,.34,2300],[.0,.2,3100]])if(ok(T)){air(T,.018,v,f,f*.7,.001,.12,1.4);const g=env(T,.001,v*.3,.022);osc('triangle',f*.42,T,.04,[f*.2,.02]).connect(g);send(g,.1)}
  // press: drops, breath in, spring out
  for(let i=0;i<7;i++){const T=.02+i*.032;if(ok(T)){const g=env(T,.004,.13,.09),f=340*1.13**i;osc('sine',f,T,.14,[f*1.9,.07]).connect(g);send(g,.3,(i%2?-1:1)*.4)}}
  if(ok(GO)){const g=env(GO,.01,.3,.42);osc('sine',150,GO,.5,[560,.24]).connect(g);send(g,.3)}air(GO,.6,.1,500,2400,.12);air(.86,.3,.07,2400,500,.25);
  // a hit, a side, a note of A major pentatonic
  const N=[-12,-8,-5,-3,0,4];HIT.forEach((T,i)=>{const pan=Math.cos(ANG[i])*.5;thump(T,.62+.03*i);pluck(N[i],T,.34,.8,pan);pluck(N[i]+7,T+.012,.15,.6,-pan);if(i<5)air(T,.35,.05,3500,900,.01);if(i>1)pluck(N[i]-12,T,.2,.5)});
  // dive: riser, a run of notes that keeps speeding up, wind
  if(ok(DIVE)){const len=CUT-DIVE,l=lpf(240,3),g=ac.createGain();l.frequency.setValueAtTime(240,at(DIVE));l.frequency.exponentialRampToValueAtTime(4200,at(CUT));g.gain.setValueAtTime(0,at(DIVE));g.gain.linearRampToValueAtTime(.16,at(CUT)-.03);g.gain.linearRampToValueAtTime(0,at(CUT));for(const [n,dt] of[[-24,-7],[-24,8],[-17,-5],[-12,6],[-8,0]])osc('sawtooth',hz(n),DIVE,len+.05,[hz(n+12),len],dt).connect(l);l.connect(g);send(g,.4)}
  air(DIVE,CUT-DIVE,.2,300,5200,CUT-DIVE-.12,.4,.8);const P=[0,2,4,7,9];for(let T=DIVE+.18,i=0;T<CUT-.04;i++){pluck(-12+P[i%5]+12*(i/5|0)%36,T,.13+.004*i,.22,Math.sin(i*1.9)*.7,.35);T+=Math.max(.05,.15-.006*i)}
  for(let i=0;i<4;i++)thump(DIVE+.36+i*.42,.4);
  // cut: the floor drops away
  if(ok(CUT)){const g=env(CUT,.004,.5,.75);osc('sine',120,CUT,.9,[36,.6]).connect(g);send(g,.5)}bell(12,CUT+.12,.05,0);
  // title: five landings, I vi IV V I
  const CH=[[-24,-12,-8,-5],[-27,-15,-12,-8],[-31,-19,-12,-7],[-29,-17,-13,-10],[-24,-12,-5,0,4]];WORD.forEach((T,i)=>{const L=i===4;thump(T,L?.85:.6,L?180:150);pad(CH[i],T,L?1.9:.42,L?.12:.1,L?1300:1000);pluck([4,9,5,7,12][i],T,.26,L?1.4:.6);pluck([7,12,9,14,16][i],T+.01,.14,.6);if(!L)air(WORD[i]+.1,.24,.035,900,2200,.1)});
  air(WORD[4],1.1,.12,6000,1500,.004,.7,.5);[12,16,19,21,24,28,31].forEach((n,i)=>bell(n,WORD[4]+.12+i*.075,.05-.003*i,(i%2?-1:1)*.6));
  // the ball comes at you; blades
  air(OPEN-.42,.42,.16,350,2600,.38,.3);thump(OPEN,.75,190);pad([-24,-12,-7,-3,2],OPEN,1.1,.07,1100);air(OPEN,.75,.2,3200,350,.03,.5);
  for(let i=0;i<9;i++){const T=OPEN+.05+i*.034;if(ok(T)){const g=env(T,.002,.07-.004*i,.05);osc('triangle',900+i*120,T,.08,[420,.05]).connect(g);send(g,.4,Math.cos(i*TAU/9)*.7)}}
  [16,19,24].forEach((n,i)=>bell(n,OPEN+.6+i*.09,.045,(i-1)*.5));
  return M;
}
function sound(from){const ac=A.audio();if(!ac)return;const go=()=>{if(!api.on||master&&from!==OPEN)return;const now=skipped?Math.max(from,t):t;master=score(ac,A.out()||ac.destination,ac.currentTime+.012-now,now);master.gain.value=A.vol()};ac.state==='running'?go():ac.resume().then(go).catch(()=>{})}

/* ---------- run ---------- */
function resize(w,h){W=w;H=h;d=Math.min(View.dpr,2,Math.sqrt(2.2e6/(W*H)));cv.width=Math.round(W*d);cv.height=Math.round(H*d);U=Math.min(W,H*.72);X=W/2;Y=H/2;DG=Math.hypot(W,H)/2;fit=dom=null;past=[]}
function finish(){api.on=false;cv.remove();btn.remove();A.done()}
const clean=()=>{run=true;down=0;t=-LEAD;t0=performance.now()+LEAD*1000;newBall();past=[];btn.style.cursor='none'};
const api={on:false,/* the film has a cursor of its own */get film(){return run&&t<GO+1},open:false,LEAD,resize:(w,h)=>{if(api.on)resize(w,h)},score,times:{HIT,WORD,DIVE,CUT,OPEN,END},
  drop(){cv.remove();btn.remove()},
  start(a){A=a;api.on=true;resize(a.W,a.H);btn.hidden=false;btn.setAttribute('aria-label',say('เริ่มเกม'));
    btn.addEventListener('pointerdown',e=>{e.stopPropagation();down=1});const up=()=>{down=0};addEventListener('pointerup',up);addEventListener('pointercancel',up);
    btn.addEventListener('pointermove',e=>{if(run)return;mouse=e.pointerType==='touch'?null:[e.clientX,e.clientY];btn.classList.toggle('on',!!mouse&&Math.hypot(mouse[0]-X-lean[0],mouse[1]-Y-lean[1])<U*.108)});btn.addEventListener('pointerleave',()=>mouse=null);
    btn.addEventListener('click',()=>{if(!run){A.wake();clean();sound(-LEAD)}else if(t>.6&&t<OPEN-.1)api.skip()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&api.on&&run&&t<OPEN)api.skip()})},
  skip(){skipped=true;t=OPEN;t0=performance.now()-OPEN*1000;past=[];newBall();const ac=A.audio();if(master&&ac){master.gain.setTargetAtTime(0,ac.currentTime,.03)}sound(OPEN)},
  seek(v){if(!run)clean();t=v;t0=performance.now()-v*1000}, // tests
  frame(dt){
    if(run){const wall=(performance.now()-t0)/1000;t+=dt;t+=(wall-t)*(Math.abs(wall-t)>.12?1:.12)} // smooth steps, but never drifting from the sound
    o.setTransform(d,0,0,d,0,0);o.globalAlpha=1;o.lineCap='round';o.lineJoin='round';
    if(fresh){fresh=false;cv.style.background='none'}
    if(t<0||!run){if(run)mouse=t>-.75?null:tip();wait(dt);if(run)cursor();return}
    if(t>=OPEN&&!api.open){api.open=true;layout();A.reveal();target()}
    if(t>=END){finish();return}
    knock();
    if(t<DIVE){bounces(dt);cursor()}else if(t<CUT)dive(dt);else if(t<OPEN)play(dt);else{o.clearRect(0,0,W,H);shutter(dt)}
    const a=.5*sg(t,1,1.5)*(1-sg(t,4.4,4.9));if(a>0){o.globalAlpha=a;const c=t<DIVE?COL[HIT.filter(h=>t>=h).length][1]:'#ffffff';o.fillStyle=c;o.textAlign='center';o.textBaseline='middle';o.font=`500 15px ${F}`;Txt(o,say('แตะเพื่อข้าม'),X,H-34);o.globalAlpha=1}
  }};
let seen=-1;function knock(){ // tell the soft ball about landings
  HIT.forEach((h,i)=>{if(seen<h&&t>=h&&i<6)pressBall(ball,0,-1,500,A.F)});WORD.forEach((h,i)=>{if(seen<h&&t>=h)pressBall(ball,0,-1,i===4?1300:950,A.F)});seen=t}
return api;
})();
