/* The colour picker. Outside, a wheel of petals: drag it, or flick it and it spins on like a wheel of fortune.
   Inside, a field of dots holding every shade of that hue; the dye runs from the petal you touch across the field, dot by dot.
   A string of liquid ties the two choices together. No gradients: every dot and petal is one flat colour. */
const Dye=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,NP=36,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,turn=(a,b)=>((b-a+540)%360+360)%360-180;
const hsl=(h,s,l)=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+((h%360+360)%360)/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
const back=hx=>{const[r,g,b]=[1,3,5].map(i=>parseInt(hx.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;return[d?((M===r?(g-b)/d:M===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360:0,d?d/(1-Math.abs(2*l-1)):0,l]};
/* the field: right is stronger, up is lighter */
const S=u=>.2+.8*(u+1)/2,L=v=>.6-.27*v,uOf=s=>cl((s-.2)/.8*2-1,-1,1),vOf=l=>cl((.6-l)/.27,-1,1);
const HUE=[['แดง','Red'],['ส้ม','Orange'],['เหลือง','Yellow'],['เขียวมะนาว','Lime'],['เขียว','Green'],['เขียวมิ้นต์','Mint'],['ฟ้าน้ำทะเล','Lagoon'],['ฟ้า','Azure'],['น้ำเงิน','Blue'],['ม่วง','Violet'],['บานเย็น','Magenta'],['ชมพู','Pink']],MOOD={soft:['ขนมสายไหม','Cotton Candy'],dark:['เที่ยงคืน','Midnight'],loud:['ตะโกน','Shouting'],sleepy:['ง่วงนอน','Sleepy'],happy:['อารมณ์ดี','Cheerful']};
let c=null,g=null,env=null,on=false,h=45,u=.6,v=0,petals=[],dots=[],R=0,W=0,H=0,knob={x:0,y:0,vx:0,vy:0},spin=0,drag=null,lastTick=0,t=0,pop=0,ripple=[],exact=null,roll=0,near={x:0,y:0,k:0};
const col=()=>exact||hsl(Math.round(h/2)*2,Math.round(S(u)*40)/40,Math.round(L(v)*50)/50);
const name=en=>{const[a,s,l]=back(col()),q=HUE[Math.round(a/30)%12],m=l>.76?MOOD.soft:l<.42?MOOD.dark:s>.9?MOOD.loud:s<.45?MOOD.sleepy:MOOD.happy;return en?m[1]+' '+q[1]:q[0]+m[0]};
function setup(canvas,e){c=canvas;g=c.getContext('2d');env=e;c.addEventListener('pointerdown',down);c.addEventListener('pointermove',move);for(const k of['pointerup','pointercancel'])c.addEventListener(k,up);
  c.addEventListener('keydown',e2=>{const k={ArrowLeft:-4,ArrowRight:4}[e2.key],q={ArrowUp:-.12,ArrowDown:.12}[e2.key];if(!k&&!q)return;e2.preventDefault();exact=null;if(k&&e2.shiftKey){u=cl(u+k*.03,-1,1)}else if(k)h=(h+k+360)%360;else v=cl(v+q,-1,1);rim();env.change()})}
function build(){W=c.clientWidth;H=c.clientHeight;const d=Math.min(devicePixelRatio||1,2);if(!W)return false;if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d);c.d=d}const r=Math.min(W,H)/2-10;if(Math.abs(r-R)>.5||!dots.length){R=r;petals=[...Array(NP)].map((_,i)=>petals[i]||{x:0,v:0});dots=[];const q=R*.118,f=R*.64;for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const x=(i+(j&1)*.5)*q,y=j*q*.88;if(Math.hypot(x,y)<=f)dots.push({x,y,u:cl(x/f*1.08,-1,1),v:cl(y/f*1.08,-1,1),h,s:0,sv:0})}[knob.x,knob.y]=[u*R*.6,v*R*.6]}return true}
/* the shade field is round, so a choice stays inside the circle */
const rim=()=>{const m=Math.hypot(u,v);if(m>1){u/=m;v/=m}};
const place=e=>{const q=c.getBoundingClientRect();return[e.clientX-q.left-W/2,e.clientY-q.top-H/2]};
function down(e){if(!R)return;const[x,y]=place(e),d=Math.hypot(x,y);if(d>R*1.12)return;c.setPointerCapture(e.pointerId);roll=0;spin=0;exact=null;drag=d>R*.7?{k:'hue',a:Math.atan2(y,x),t:performance.now(),w:0}:{k:'shade'};ripple.push({x,y,t:0});env.touch(drag.k);pull(x,y);if(drag.k==='hue')drag.jump=1}
function pull(x,y){near.x=x;near.y=y;if(drag.k==='shade'){u=x/(R*.6);v=y/(R*.6);rim()}else{const a=Math.atan2(y,x),n=performance.now(),q=turn(drag.a*57.2958,a*57.2958),dt=Math.max(8,n-drag.t);drag.w=mix(drag.w,q/dt*1000,.35);drag.a=a;drag.t=n;h=(a*57.2958+90+720)%360}click();env.change()}
function move(e){if(!drag)return;const[x,y]=place(e);pull(x,y)}
function up(){if(!drag)return;if(drag.k==='hue'&&performance.now()-drag.t<70&&Math.abs(drag.w)>240){spin=cl(drag.w,-1500,1500)}drag=null}
const click=()=>{const k=Math.round(h/10);if(k!==lastTick){lastTick=k;const p=petals[((k%NP)+NP)%NP];if(p)p.v+=2.6;env.tick(k)}};
function random(){exact=null;roll=1;spin=(Math.random()<.5?-1:1)*(900+Math.random()*700);const a=Math.random()*TAU,m=Math.sqrt(Math.random())*.85;roll={u:Math.cos(a)*m*.6+.3,v:Math.sin(a)*m*.8};if(calm){h=Math.random()*360;spin=0;u=roll.u;v=roll.v;roll=0;env.change()}}
function set(hx,keep=true){const[a,s,l]=back(hx);h=a;u=uOf(s);v=vOf(l);rim();spin=0;roll=0;exact=keep?hx:null;ripple.push({x:0,y:0,t:0});env.change()}
function neck(ax,ay,ar,bx,by,br,thin){const d=Math.hypot(bx-ax,by-ay)||1,X=(by-ay)/d,Y=-(bx-ax)/d,mx=(ax+bx)/2+Math.sin(t*2)*R*.03,my=(ay+by)/2+Math.cos(t*1.7)*R*.03;g.beginPath();g.moveTo(ax+X*ar,ay+Y*ar);g.quadraticCurveTo(mx+X*thin,my+Y*thin,bx+X*br,by+Y*br);g.lineTo(bx-X*br,by-Y*br);g.quadraticCurveTo(mx-X*thin,my-Y*thin,ax-X*ar,ay-Y*ar);g.closePath()}
/* one frame. card, line: the two colours of the panel it sits on */
function step(dt,card,line){
  if(!build())return;t+=dt;pop=Math.min(1,pop+dt*1.5);
  if(spin){h=(h+spin*dt+720)%360;spin*=Math.exp(-dt*1.35);click();if(roll){const k=1-Math.exp(-dt*2.4);u+=(roll.u-u)*k;v+=(roll.v-v)*k}if(Math.abs(spin)<14){spin=0;if(roll){roll=0;env.done()}}env.change()}
  const now=col(),a0=(h-90)/57.2958;g.setTransform(c.d,0,0,c.d,0,0);g.clearRect(0,0,W,H);g.save();g.translate(W/2,H/2);
  for(let q=Math.min(dt,.04);q>0;q-=1/120){const s=Math.min(q,1/120);for(let i=0;i<NP;i++){const p=petals[i],l=petals[(i+NP-1)%NP].x,r=petals[(i+1)%NP].x,w=Math.exp(-((turn(h,i*10)/13)**2));p.v+=((w-p.x)*300+(l+r-2*p.x)*190-p.v*15)*s;p.x+=p.v*s}const tx=u*R*.6,ty=v*R*.6;knob.vx+=((tx-knob.x)*520-knob.vx*26)*s;knob.vy+=((ty-knob.y)*520-knob.vy*26)*s;knob.x+=knob.vx*s;knob.y+=knob.vy*s}
  for(const r of ripple)r.t+=dt;ripple=ripple.filter(r=>r.t<.8);
  /* petals */
  const wob=calm?0:1;for(let i=0;i<NP;i++){const p=petals[i],e=cl(pop*2.2-i/NP*1.1,0,1),e2=1+2.2*(e-1)**3+1.2*(e-1)**2,a=(i*10-90)/57.2958,push=p.x*R*.045,rr=R*(.875+.008*wob*Math.sin(t*2+i*.8))+push,z=R*(.062+.052*Math.max(0,p.x))*Math.max(0,e2);g.fillStyle=hsl(i*10,.94,.58);g.beginPath();g.ellipse(Math.cos(a)*rr,Math.sin(a)*rr,z*(1.25+.25*Math.max(0,p.x)),z,a,0,TAU);g.fill()}
  /* shades: each dot takes the new hue a little later the further it is from the petal */
  const px=Math.cos(a0)*R*.66,py=Math.sin(a0)*R*.66;for(const d of dots){const far=Math.hypot(d.x-px,d.y-py)/(R*1.3);d.h=(d.h+turn(d.h,h)*(1-Math.exp(-dt*(3.5+30*(1-far)**2)))+360)%360;let k=Math.exp(-((Math.hypot(d.x-knob.x,d.y-knob.y)/(R*.17))**2));for(const r of ripple){const q=Math.abs(Math.hypot(d.x-r.x,d.y-r.y)-r.t*R*1.9);if(q<R*.16)k+=(1-q/(R*.16))*(1-r.t/.8)*.7}d.sv+=((k-d.s)*260-d.sv*17)*dt;d.s=cl(d.s+d.sv*dt,-.6,1.6);
    const e=cl(pop*2.4-.5-Math.hypot(d.x,d.y)/R,0,1),z=R*(.036+.03*d.s+(calm?0:.003*Math.sin(t*2.4+d.x*.05+d.y*.04)))*e;if(z<=.2)continue;g.fillStyle=hsl(d.h,S(d.u),L(d.v));g.beginPath();g.arc(d.x+(d.x-knob.x)*.07*d.s,d.y+(d.y-knob.y)*.07*d.s,z,0,TAU);g.fill()}
  /* the liquid string and the drop you hold */
  if(pop>.7){const x=Math.cos(a0),y=Math.sin(a0),r1=R*.87,sp=Math.hypot(knob.vx,knob.vy),m=Math.min(.42,sp/2600),an=Math.atan2(knob.vy,knob.vx),z=R*(drag&&drag.k==='shade'?.15:.125);for(const[f,o]of[[line,3.5],[now,0]]){g.fillStyle=f;neck(x*r1,y*r1,R*.05+o,knob.x,knob.y,R*.08+o,-R*.035+o);g.fill();g.beginPath();g.ellipse(knob.x,knob.y,z*(1+m)+o,z*(1-m*.6)+o,an,0,TAU);g.fill();g.beginPath();g.arc(x*R*.9,y*R*.9,R*.1+o,0,TAU);g.fill()}
    /* it keeps an eye on what it is becoming */
    const lum=back(now)[2],E=lum>.45?'#15152b':'#fffdf5',lx=x*z*.16,ly=y*z*.16,bl=(t%3.7)<.12?.12:1,dz=Math.abs(spin)>420;for(const k of[-1,1]){const X=knob.x+k*z*.34+lx,Y=knob.y-z*.08+ly;g.fillStyle=g.strokeStyle=E;g.beginPath();if(dz){g.lineWidth=z*.1;for(let i=0;i<14;i++){const q=i*.8+t*14*k;g.lineTo(X+Math.cos(q)*z*.024*i,Y+Math.sin(q)*z*.024*i)}g.stroke()}else{g.ellipse(X,Y,z*.12,z*.19*bl,0,0,TAU);g.fill()}}g.strokeStyle=E;g.lineWidth=z*.1;g.lineCap='round';g.beginPath();if(dz||drag)g.ellipse(knob.x+lx,knob.y+z*.4+ly,z*.11,z*.13,0,0,TAU);else g.arc(knob.x+lx,knob.y+z*.2+ly,z*.24,.5,Math.PI-.5);g.stroke()}
  g.restore()}
/* a jar of colour, sloshing when it is touched */
function jar(cv,hx,i,k,line){const d=Math.min(devicePixelRatio||1,2),s=cv.clientWidth;if(!s)return;if(cv.width!==s*d){cv.width=cv.height=s*d}const q=cv.getContext('2d');q.setTransform(d,0,0,d,0,0);q.clearRect(0,0,s,s);const r=s/2-3;q.lineWidth=3;q.strokeStyle=line;if(!hx){q.globalAlpha=.32;q.setLineDash([4,6]);q.beginPath();q.arc(s/2,s/2,r,0,TAU);q.stroke();q.setLineDash([]);q.globalAlpha=1;return}
  q.save();q.beginPath();q.arc(s/2,s/2,r,0,TAU);q.clip();q.fillStyle=hx;q.beginPath();const y0=s*(k?.2:.34),a=s*(k?.075:.035);q.moveTo(0,s);for(let x=0;x<=s;x+=3)q.lineTo(x,y0+Math.sin(x/s*5+t*(k?6:2.2)+i*1.7)*a);q.lineTo(s,s);q.closePath();q.fill();q.restore();q.beginPath();q.arc(s/2,s/2,r,0,TAU);q.stroke()}
return{setup,step,set,random,jar,name,open(){pop=calm?1:0},get color(){return col()},get at(){const q=c.getBoundingClientRect();return[q.left+W/2+knob.x,q.top+H/2+knob.y,R*.125]},get spinning(){return!!spin},get dbg(){return{h,u,v,spin,R}},lum:hx=>back(hx)[2]};
})();
