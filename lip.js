/* The top edge of every sheet is a surface of something thick and wet. It is not a film that is played once: it is a row of points, each one pulled by its neighbours,
   so a push in one place runs to both sides, comes back from the corners, crosses itself and dies away by itself.
     hit(id,v,u)     a push of v px/s at u (0 left, 1 right; none: all along). Up is minus
     pull(id,y,u)    somebody holds it: it follows to y and stays there until pull(id,0)
     step(dt,t,m)    one picture. m: how loud the song is, 0 to 1; the surface is never quite still
   A picture that comes late is made up for in small steps of time, so it looks the same on a slow phone */
const Lip=(()=>{
const N=56,all=new Map(),cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
/* px/s it runs: 1.7 widths a second. thick: small ripples go first, the long swell stays */const RUN=(1.7*N)**2,THICK=42,BACK=52,DRAG=1.5;
const shape=Float32Array.from({length:N+1},(_,i)=>Math.sin(Math.PI*i/N)),soft=v=>v<0?-38*Math.tanh(-v/38):34*Math.tanh(v/34);
function add(id){const host=document.getElementById(id),el=host.querySelector('.liq');all.set(id,{id,el,p:el.firstElementChild,y:new Float32Array(N+1),v:new Float32Array(N+1),hold:0,h:0,hu:.5,w:0,see:0,flat:false})}
const bump=(u,c,s)=>Math.exp(-(((u-c)/s)**2));
function hit(id,v,u){const l=all.get(id);if(!l)return;v=cl(v,-620,620);for(let i=1;i<N;i++)l.v[i]+=v*(u==null?shape[i]:bump(i/N,cl(u,.08,.92),.13));l.flat=false}
function pull(id,y,u){const l=all.get(id);if(l){l.hold=y;if(u!=null)l.hu=u}}
/* it has just come up: the sheet stops, what is on it does not */
function open(id,t){const l=all.get(id);if(!l)return;l.y.fill(0);l.v.fill(0);l.see=0;l.hold=l.h=0;const s=Math.random()<.5?1:-1;for(let i=1;i<N;i++){const u=i/N;l.v[i]=-250*shape[i]+s*210*Math.sin(TAU*u)-120*bump(u,s>0?.25:.75,.12)}}
function look(l){const q=l.el.getClientRects()[0];l.w=q&&q.bottom>-44&&q.top<innerHeight+44?l.el.clientWidth:0}
function draw(l){const w=l.w,Y=l.y,at=x=>{const f=cl(x/w,0,1)*N,i=Math.min(N-1,f|0);return soft(Y[i]+(Y[i+1]-Y[i])*(f-i))},c=Corner.lip,R=Corner.R;let s='M0 40';
  for(const[x,k]of c)s+=`L${x.toFixed(1)} ${Math.min(39,k+at(x)).toFixed(2)}`;
  /* smooth through the points in between */let px=R,py=at(R);for(let i=Math.ceil(R/w*N)+1;i<=N;i++){const x=i/N*w;if(x>w-R-2)break;const y=soft(Y[i]);s+=`Q${px.toFixed(1)} ${py.toFixed(2)} ${((px+x)/2).toFixed(1)} ${((py+y)/2).toFixed(2)}`;px=x;py=y}s+=`L${px.toFixed(1)} ${py.toFixed(2)}`;
  for(let i=c.length-1;i>=0;i--){const x=w-c[i][0];s+=`L${x.toFixed(1)} ${Math.min(39,c[i][1]+at(x)).toFixed(2)}`}l.p.setAttribute('d',s+`L${w} 40Z`)}
function step(dt,t,m=0){dt=Math.min(dt,.06);for(const l of all.values()){if((l.see-=dt)<=0){l.see=.25;const w=l.w;look(l);if(w!==l.w)l.flat=false}if(!l.w)continue;
  if(window.CALM){if(!l.flat){l.y.fill(0);l.v.fill(0);draw(l);l.flat=true}continue}
  const n=Math.max(1,Math.ceil(dt*210)),h=dt/n,Y=l.y,V=l.v,A=1.5+3.4*m,drag=Math.exp(-DRAG*h);
  for(let q=0;q<n;q++){l.h+=(l.hold-l.h)*(1-Math.exp(-h*26));let b=V[0];for(let i=1;i<N;i++){const u=i/N,rest=shape[i]*A*(Math.sin(u*8.2+t*1.45)+.55*Math.sin(u*13.5-t*2.05))+l.h*(shape[i]*.55+bump(u,l.hu,.2)*shape[i]*.6),a=V[i];V[i]=(a+h*(RUN*(Y[i-1]+Y[i+1]-2*Y[i])+THICK*(b+V[i+1]-2*a)-BACK*(Y[i]-rest)))*drag;b=a}for(let i=1;i<N;i++)Y[i]+=V[i]*h}
  draw(l)}}
return{add,hit,pull,open,step,all}})();
