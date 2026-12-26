/* Acting. What makes a movement look alive is the same for everybody, so it lives here once and the films only say what happens:
     Act.sim     a ball with a real weight: it falls, bounces, rolls, and comes back upright like a toy with a heavy foot. The film gives it a list of things to do
     Act.Body    the jelly round it: it stretches along the way it goes and is pressed by every change of speed, whatever the cause
     Act.follow  Blue's hands and body arrive a pose later than he does, go a little too far, and come back. Worked out from where he was before, so it also runs backwards
     Act.Cam     a camera with a weight, held by a hand
     Act.blink   nobody blinks to a clock
   Everything is a function of time or of what was there a moment ago; nothing here draws. */
const Act=(()=>{
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sm=u=>{u=cl(u);return u*u*(3-2*u)};
const h1=(i,s)=>{let n=Math.imul(i|0,374761393)^Math.imul(s|0,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
/* smooth noise, -1..1 */
const wave=(t,s=0)=>{const i=Math.floor(t),u=sm(t-i);return mix(h1(i,s),h1(i+1,s),u)*2-1},drift=(t,s=0)=>wave(t,s)*.68+wave(t*2.3+7,s+1)*.32;
/* breath: in quickly, a pause, out slowly. 0..1 */
const breath=(t,per=2.6)=>{const u=((t/per)%1+1)%1;return u<.36?sm(u/.36):u<.46?1:1-sm((u-.46)/.54)};
/* a push that dies away: 0 at 0, goes over, swings back */
const ring=(u,f=20,d=7)=>u<=0?0:Math.exp(-d*u)*Math.sin(f*u);

/* ---- the ball. do: [{t, pop:[vx,vy,spin], at:[x,y]}   thrown out of somewhere, tumbling
                       {t, hop:[to x or null, height], w}   a jump of its own: it ducks w seconds before
                       {t, pe}                              how tall it makes itself from now on (-.2 cowers, .15 cranes its neck)
                       {t, tilt}                            how it holds its head]
   back: at(T) -> {x,y,th,pe,vx,vy,gr}, hits: [[when, how hard, x], ...] ---- */
function sim({g=2300,floor,R,x=0,y=floor-R,T0=0,T1=10,list}){
  const H=1/240,N=Math.ceil((T1-T0)/H/2)+2,P=new Float32Array(N*8),hits=[],Y=floor-R;let vx=0,vy=0,th=0,w=0,gr=y>=Y-.01,free=false,pe=0,peT=0,pv=0,tl=0,tilt=0,duck=0,skip=0,stay=0;const L=list.slice().sort((a,b)=>a.t-(a.hop?a.w??.13:0)-b.t+(b.hop?b.w??.13:0)),Q=L.map(q=>({...q,s:0}));
  for(let n=0;n<N*2;n++){const T=T0+n*H;
    for(const q of Q){if(q.s>1)continue;if(q.hop&&q.s===0&&T>=q.t-(q.w??.13)){q.s=1;duck=Math.max(duck,(q.w??.13)*(q.hop[1]>24?1:.8))}if(T<q.t)continue;q.s=2;
      if(q.pop){[vx,vy,w]=q.pop;if(q.at)[x,y]=q.at;gr=false;free=true}
      if(q.hop){const[to,h]=q.hop,d=2*Math.sqrt(2*h/g);vy=-Math.sqrt(2*g*h);vx=to===null?0:(to-x)/d;gr=false;free=false;skip=q.bounce?0:1;if(Math.abs(th)>Math.PI)th-=Math.round(th/6.2832)*6.2832}
      if(q.pe!==undefined)peT=q.pe;if(q.tilt!==undefined)tl=q.tilt}
    duck=Math.max(0,duck-H);
    if(!gr){vy+=g*H;x+=vx*H;y+=vy*H;if(free)th+=w*H;else{const a=cl(vx*.0011,-.3,.3)*(vy<0?1:-.75)+tl;w+=((a-th)*260-w*22)*H;th+=w*H}
      if(y>=Y&&vy>0){y=Y;hits.push([T,vy,x]);if(vy<70||skip&&vy<130){gr=true;vy=0;if(free)w=mix(w,vx/R,.75);else vx=0}else{const e=skip?.2:mix(.52,.62,cl(vy/900));vy*=-e;if(skip)vx*=.25;else vx*=.8;if(free)w=mix(w,vx/R*1.3,.55)}}}
    else if(free){/* on the ground it rolls, and its heavy foot pulls it upright again */w+=(-105*Math.sin(th)-3.9*w)*H;th+=w*H;x+=w*R*H*.62;if(Math.abs(w)<.12&&Math.abs(Math.sin(th/2))<.02){free=false;th-=Math.round(th/6.2832)*6.2832}}
    else{w+=((tl-th)*120-w*11)*H;th+=w*H}
    const pt=peT-(duck>0?.17:0);pv+=((pt-pe)*420-pv*26)*H;pe+=pv*H;
    if(n%2===0){const i=n/2*8;P[i]=x;P[i+1]=y;P[i+2]=th;P[i+3]=pe;P[i+4]=vx;P[i+5]=vy;P[i+6]=gr?1:0}}
  return{hits,at(T){const f=cl((T-T0)/H/2,0,N-2),i=f|0,u=f-i,a=i*8,b=a+8,v=k=>mix(P[a+k],P[b+k],u);return{x:v(0),y:v(1),th:v(2),pe:v(3),vx:v(4),vy:v(5),gr:P[a+6]>0}}}}

/* ---- the jelly: strain (ea,eb) as in soft.js ---- */
class Body{constructor(R){this.R=R;this.reset()}reset(){this.x=null;this.ea=this.eb=this.va=this.vb=0;this.vx=this.vy=0}
  /* pe: how tall it holds itself */step(dt,x,y,pe=0){if(!(dt>0))return;const R=this.R;if(this.x===null||Math.hypot(x-this.x,y-this.y)>R*14){this.x=x;this.y=y;this.vx=this.vy=0;return}
    const vx=(x-this.x)/dt,vy=(y-this.y)/dt,ax=vx-this.vx,ay=vy-this.vy,d=Math.hypot(ax,ay),v=Math.hypot(vx,vy)/R;this.x=x;this.y=y;this.vx=vx;this.vy=vy;
    if(d>1){const a=2*Math.atan2(ay,ax),J=Math.min(19,d/R*.24);this.va-=J*Math.cos(a);this.vb-=J*Math.sin(a)}
    const s=Math.min(.2,v*v*.00011),b=2*Math.atan2(vy,vx),ta=s*Math.cos(b)-pe,tb=s*Math.sin(b);for(let q=dt;q>0;q-=1/240){const h=Math.min(q,1/240);this.va+=(1250*(ta-this.ea)-19*this.va)*h;this.vb+=(1250*(tb-this.eb)-19*this.vb)*h;this.ea+=this.va*h;this.eb+=this.vb*h}
    const m=Math.hypot(this.ea,this.eb);if(m>.46){this.ea*=.46/m;this.eb*=.46/m}}
  /* half of its height */get half(){const m=Math.hypot(this.ea,this.eb),t=Math.atan2(this.eb,this.ea)/2;return this.R*Math.sqrt((Math.exp(m)*Math.sin(t))**2+(Math.exp(-m)*Math.cos(t))**2)}
  /* where its middle is, so that it stands on the floor and not in it or over it */seat(y,floor){const h=this.half,R=this.R,w=cl(1-(floor-R-y)/(R*.8));return Math.min(y+(R-h*.985)*w,floor-h*.95)}}

/* ---- a way through the air: [[when, x, y], ...]. It is never at rest between two of them and never turns a corner ---- */
function path(K,T){let i=0;while(i<K.length-2&&T>=K[i+1][0])i++;const a=K[i],b=K[i+1],d=b[0]-a[0],u=cl((T-a[0])/d),m=(j,c)=>{const p=K[Math.max(0,j-1)],q=K[Math.min(K.length-1,j+1)];return j===0||j===K.length-1?0:(q[c]-p[c])/(q[0]-p[0])*d},u2=u*u,u3=u2*u;return[1,2].map(c=>(2*u3-3*u2+1)*a[c]+(u3-2*u2+u)*m(i,c)+(3*u2-2*u3)*b[c]+(u3-u2)*m(i+1,c))}

/* ---- Blue. get(i): {x,h,p} of i twelfths ago; x and h in the maze, U: maze units to one of his pixels ---- */
const lim=(v,m)=>Math.max(-m,Math.min(m,v));
/* his poses come twelve times a second, his place does not. Films say where he is pose by pose; taken over the length of one pose, and evened out, those steps become an even way.
   Somebody who is suddenly somewhere else (a cut) is there at once */
function even(get){const a=get(0);if(!a||a.x===undefined)return a;let x=a.x,h=a.h||0,n=1,q=a;for(let i=1;i<8;i++){const b=get(i/8);if(!b||b.x===undefined||Math.hypot(b.x-q.x,(b.h||0)-(q.h||0))>110)break;x+=b.x;h+=b.h||0;n++;q=b}return n>1?{...a,x:x/n,h:h/n}:a}
/* without pixels (silk.js) the pose is evened out as well, over one pose before and one after: nothing comes late, and it slows down where it turns round */
function follow(get,U=2.5,k=1){if(typeof Silk==='undefined'||!Silk.on)return held(get,U,k);const M=new Map(),G=i=>{const n=Math.round(i*6);let v=M.get(n);if(v===undefined)M.set(n,v=get(n/6)||null);return v},c=held(G,U,k,1);if(!c||!c.p||!c.p.v3)return c;let x=0,h=0,w=0;const L=[];
  for(let j=-5;j<=5;j++){const b=j?held(i=>G(i+j/6),U,k,1):c;if(!b||!b.p||!b.p.v3||Math.hypot(b.x-c.x,(b.h||0)-(c.h||0))>70)continue;const q=1-Math.abs(j)/6;w+=q;x+=q*b.x;h+=q*(b.h||0);L.push([j?q:q+.001,b.p])}
  return{...c,x:x/w,h:h/w,p:Silk.avg(L)}}
function held(get,U,k,bare){const F=[0,1,2,3].map(get),a=bare?F[0]:even(get),p=a&&a.p;if(!a)return a;if(!p||!p.v3||!p.h)return a;const by=p.by||0,c=Math.cos(by),s=Math.sin(by),D=[];
  for(let i=0;i<3;i++){const A=F[i],B=F[i+1];if(!A||!B||!B.p||!B.p.v3){D.push(null);continue}let mx=(A.x-B.x)/U,my=((A.h||0)-(B.h||0))/U+(A.p.dy||0)-(B.p.dy||0);if(Math.hypot(mx,my)>42)mx=my=0;const sp=Math.abs((A.p.spin||0)-(B.p.spin||0))>.45;D.push([lim(mx,11),lim(my,11),[0,1].map(n=>{const u=A.p.h&&A.p.h[n],v=B.p.h&&B.p.h[n];return u&&v&&!sp?[lim(u[0]-v[0],9),lim(u[1]-v[1],9),lim(u[2]-v[2],9)]:[0,0,0]}),A.x-B.x])}
  const W=[-.42*k,.22*k,-.08*k],h=p.h.map((q,n)=>{if(!q)return q;let X=0,Y=0,Z=0;D.forEach((d,i)=>{if(!d)return;const w=W[i];X+=w*(d[2][n][0]+d[0]*c);Y+=w*(d[2][n][1]+d[1]);Z+=w*(d[2][n][2]+d[0]*s)});return[q[0]+lim(X,5),q[1]+lim(Y,5),q[2]+lim(Z,5)]});
  const o={...p,h};if(!p.air&&D[0]&&D[1]){const j=lim(-(D[0][0]-D[1][0])*.22,2);o.lean=(p.lean||0)+Math.round(j)}
  /* the eyes are there first, then the head, then the body */if(!p.air&&F[1]&&F[1].p&&F[1].p.v3&&!F[1].p.air&&Math.abs((F[1].p.by||0)-by)<1.4)o.by=F[1].p.by;
  /* off the ground the shins trail behind the thighs. A leg that is stretched out for a blow stays stretched */if(p.air&&F[1]&&F[1].p&&F[1].p.v3&&F[1].p.air&&Math.abs((p.spin||0)-(F[1].p.spin||0))<.8){const q=Rig.toFK(p).fk,w=Rig.toFK(F[1].p).fk;o.fk=q.map((j,i)=>j[2]<.45?j:[j[0],j[1],cl(j[2]+lim((j[0]-w[i][0])*.45+(D[0]?Math.abs(D[0][0])*.018-D[0][1]*.02:0),.5),.2,2.6),j[3],j[4]])}
  return{...a,p:o}}
/* standing about: weight goes from one foot to the other, he glances at things, the hands rise with the breath. k: twelfths, adds itself to a pose */
const linger=(k,p,o={})=>Silk.on&&Math.abs(k-Math.round(k))>1e-4?Silk.soft(n=>linger0(n,p,o),k):linger0(k,p,o);
function linger0(k,p,o={}){k=Math.floor(k);const s=o.seed||0,q=Math.floor(k/34),u=k%34,sh=h1(q,s+3)<.5?-1:1,moved=h1(q,s+4)<.7&&u>5&&u<26,b=(k>>3)%4===3?1:0,b2=((k-1)>>3)%4===3?1:0,gl=h1(q,s+5)<.55&&u>9&&u<20?(h1(q,s+6)<.5?-1:1)*(o.look??.42)*sm(Math.min(u-9,20-u)/3):0,bl=h1(Math.floor(k/3),s+9)<.085||u===9||u===20;
  return{...p,y:(p.y||0)+gl,by:p.by??p.y??0,lean:(p.lean||0)+(moved?sh:0),sq:p.sq||b,eye:bl&&(p.eye||'o')==='o'?'-':p.eye,h:p.h&&p.h.map((v,n)=>v&&[v[0],v[1]+(b2?1:0)-(moved&&(n?1:-1)===sh?1:0),v[2]])}}

/* ---- a camera: it has to be set going and it has to be stopped, and whoever holds it is breathing ---- */
class Cam{constructor(){this.on=false}
  cut(x,y,s){this.on=true;this.p=[x,y,Math.log(s)];this.v=[0,0,0]}
  step(dt,x,y,s,e,T,shaky=1,H=600){const g=[x,y,Math.log(s)];if(!this.on)this.cut(x,y,s);const w=2.1*e;for(let i=0;i<3;i++){const a=this.p[i]-g[i],b=(this.v[i]+w*a)*dt,z=Math.exp(-w*dt);this.v[i]=(this.v[i]-w*b)*z;this.p[i]=g[i]+(a+b)*z}
    const A=H*.0052*shaky;return[this.p[0]+drift(T*.42,11)*A*1.25,this.p[1]+drift(T*.5,23)*A,Math.exp(this.p[2]+drift(T*.33,37)*.006*shaky)]}}

/* ---- lids. want: how eager the eye is to stay open (frightened: 2). Gives how far they are shut, 0..1 ---- */
function blink(o,dt,want=1,turned=0){o.n=(o.n??1)-dt/want;if(turned>.8&&o.n<2.4&&!(o.b>0)&&Math.random()<dt*9)o.n=0;if(o.n<=0){o.b=.0001;o.n=Math.random()<.17?.24:.9-Math.log(1-Math.random()*.97)*1.9}
  if(o.b>0){o.b+=dt;const u=o.b;if(u>.23){o.b=0;return 0}return u<.06?sm(u/.06):u<.085?1:1-sm((u-.085)/.145)}return 0}
return{path,wave,drift,breath,ring,sim,Body,follow,even,linger,Cam,blink,h1,sm}})();
