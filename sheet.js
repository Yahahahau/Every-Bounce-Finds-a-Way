/* A sheet of paper with real physics, for the pages of the handbook (leaf.js draws it).
   289 points, 17 by 17, each with a place and a speed. In every small step of time:
     gravity pulls it down onto the pages below, and the air holds back whatever moves broadside through it, so the free edge trails, billows and lands late
     threads between the points keep their length: paper does not stretch, along, across or on the bias
     it resists being bent, and being twisted, with the stiffness of a page of this size: held by its spine it sags in one long curve, and never crumples like cloth
     the pages below are solid, and just above them there is a cushion of air that has to get out from under it first
     a hand holds it at one point of its edge, and lets go
   The method is XPBD with many small steps (Macklin and others, "Small steps in physics simulation"), written for this one sheet.
     Sheet.lay(w,h,side)            flat, side 1 on the right, -1 on the left          Sheet.hold(row) row 0..1, Sheet.free()
     Sheet.reach(x,y,z)             where the hand wants to be                          Sheet.step(dt,push)   push -1..1: a breath of air towards that side
     Sheet.at(P,s,t)                P: where to write x,y,z of the point s,t (0..1)      Sheet.top, Sheet.speed, Sheet.edge(row) */
const Sheet=(()=>{
const NX=16,NY=16,CX=NX+1,N=CX*(NY+1),id=(i,j)=>j*CX+i,hyp=Math.hypot,H=1/780,G=6400,LG=215,DRAG=.0021;
const x=new Float64Array(N*3),q=new Float64Array(N*3),v=new Float64Array(N*3),w=new Float64Array(N),nr=new Float64Array(N*3);
let W=1,HH=1,D=[],B=[],T=[],grip=-1,row=0,aim=[0,0,0],hand=[0,0,0],left=0,top=0,speed=0,clock=0;
function lay(w_,h_,side){W=w_;HH=h_;const a=W/NX,b=HH/NY,e=hyp(a,b);D=[];B=[];T=[];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const k=id(i,j);x[k*3]=i*a*side;x[k*3+1]=j*b;x[k*3+2]=0;v[k*3]=v[k*3+1]=v[k*3+2]=0;w[k]=i?1:0;
    if(i&&j)D.push([k-CX-1,k,e],[k-CX,k-1,e]);if(i)D.push([k-1,k,a]);if(j&&i)D.push([k-CX,k,b])}
  /* how stiff: LG is the length at which its own weight begins to bend it */const s=G*LG**3,K=[1/(s/a**4),1/(s/b**4),1/(2*s/(a*a*b*b))];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const k=id(i,j);if(i>1)B.push([k-2,k-1,k,K[0]]);if(j>1&&i)B.push([k-CX*2,k-CX,k,K[1]]);if(i&&j)T.push([k-CX-1,k-CX,k-1,k,K[2]])}
  grip=-1;left=0;top=0;speed=0}
function hold(t){row=Math.max(1,Math.min(NY-1,Math.round(t*NY)));grip=id(NX,row);for(let c=0;c<3;c++)aim[c]=hand[c]=x[grip*3+c]}
const free=()=>{grip=-1};
/* the hand cannot pull the page out of its spine */
function reach(X,Y,Z){const y0=row/NY*HH,room=e=>W*W+(e-y0)**2-(e-Y)**2;let r=Math.min(room(0),room(HH));if(r<W*W*.3){Y=y0+(Y-y0)*.4;r=Math.max(W*W*.3,Math.min(room(0),room(HH)))}r=Math.sqrt(r)*.995;const d=hyp(X,Z);if(d>r){X*=r/d;Z*=r/d}aim=[X,Y,Math.max(0,Z)]}
const span=(X)=>{const r=W*W-X*X;return r>0?Math.sqrt(r):0};
function normals(){for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const k=id(i,j)*3,a=(i?id(i-1,j):id(i,j))*3,b=(i<NX?id(i+1,j):id(i,j))*3,c=(j?id(i,j-1):id(i,j))*3,d=(j<NY?id(i,j+1):id(i,j))*3,ax=x[b]-x[a],ay=x[b+1]-x[a+1],az=x[b+2]-x[a+2],bx=x[d]-x[c],by=x[d+1]-x[c+1],bz=x[d+2]-x[c+2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=hyp(nx,ny,nz)||1;nr[k]=nx/l;nr[k+1]=ny/l;nr[k+2]=nz/l}}
function sub(h,push){const h2=h*h;
  for(let k=0;k<N;k++){const m=k*3;q[m]=x[m];q[m+1]=x[m+1];q[m+2]=x[m+2];if(!w[k])continue;const z=x[m+2];let vx=v[m]+push*h,vy=v[m+1],vz=v[m+2]-G*h;
    /* the air: only what moves broadside is held back, more the faster it is */const nx=nr[m],ny=nr[m+1],nz=nr[m+2],vn=vx*nx+vy*ny+vz*nz,c=Math.min(.5,(DRAG*Math.abs(vn)+.9)*h)*vn;vx-=c*nx;vy-=c*ny;vz-=c*nz;
    /* the cushion under it: a page sinks the last bit */if(z<54&&vz<0)vz*=Math.exp(-h*30*(1-z/54)**2);
    x[m]+=vx*h;x[m+1]+=vy*h;x[m+2]+=vz*h}
  if(grip>=0){const m=grip*3;for(let c=0;c<3;c++)x[m+c]+=(hand[c]-x[m+c])*.55}
  for(let n=0;n<D.length;n++){const c=D[n],i=c[0],j=c[1],a=i*3,b=j*3,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1,s=w[i]+w[j];if(!s)continue;const k=(l-c[2])/l/s,p=k*w[i],r=k*w[j];x[a]+=dx*p;x[a+1]+=dy*p;x[a+2]+=dz*p;x[b]-=dx*r;x[b+1]-=dy*r;x[b+2]-=dz*r}
  for(let n=0;n<B.length;n++){const c=B[n],i=c[0],j=c[1],k=c[2],s=1/(w[i]+4*w[j]+w[k]+c[3]/h2),a=i*3,b=j*3,d=k*3;for(let e=0;e<3;e++){const L=(x[a+e]-2*x[b+e]+x[d+e])*s;x[a+e]-=L*w[i];x[b+e]+=2*L*w[j];x[d+e]-=L*w[k]}}
  for(let n=0;n<T.length;n++){const c=T[n],i=c[0],j=c[1],k=c[2],m=c[3],s=1/(w[i]+w[j]+w[k]+w[m]+c[4]/h2);for(let e=0;e<3;e++){const L=(x[i*3+e]-x[j*3+e]-x[k*3+e]+x[m*3+e])*s;x[i*3+e]-=L*w[i];x[j*3+e]+=L*w[j];x[k*3+e]+=L*w[k];x[m*3+e]-=L*w[m]}}
  /* the inside of the paper loses energy when it is bent to and fro */const loss=1-1.1*h;top=0;speed=0;for(let k=0;k<N;k++){const m=k*3;let rub=loss;if(x[m+2]<0){x[m+2]=0;rub=.94}for(let c=0;c<3;c++)v[m+c]=(x[m+c]-q[m+c])/h*(c<2?rub:loss);const s=v[m]*v[m]+v[m+1]*v[m+1]+v[m+2]*v[m+2];if(s>speed)speed=s;if(x[m+2]>top)top=x[m+2]}speed=Math.sqrt(speed)}
function step(dt,push=0){left+=Math.min(dt,.12);let n=Math.floor(left/H),h=H;left-=n*H;if(n>30){h=H*n/30;n=30}for(let i=0;i<n;i++){if(i%4===0)normals();clock+=h;if(grip>=0)for(let c=0;c<3;c++)hand[c]+=(aim[c]-hand[c])*(1-Math.exp(-h*34));sub(h,push*G)}}
/* a smooth surface through the points */
const wt=u=>{const a=u*u,b=a*u;return[(-b+2*a-u)/2,(3*b-5*a+2)/2,(-3*b+4*a+u)/2,(b-a)/2]};
function line(s,n){s=Math.max(0,Math.min(n,s*n));const i=Math.min(n-1,Math.floor(s)),k=wt(s-i),o=[];for(let j=0;j<4;j++){const m=i-1+j;if(m<0)o.push([0,2*k[j]],[1,-k[j]]);else if(m>n)o.push([n,2*k[j]],[n-1,-k[j]]);else o.push([m,k[j]])}const r=new Map();for(const[m,c]of o)r.set(m,(r.get(m)||0)+c);return[...r]}
/* for a point that is asked for in every picture: what it is made of */
function recipe(s,t){const A=line(s,NX),B_=line(t,NY),o=[];for(const[j,b]of B_)for(const[i,a]of A)if(Math.abs(a*b)>1e-6)o.push(id(i,j)*3,a*b);return new Float64Array(o)}
function serve(r){let a=0,b=0,c=0;for(let i=0;i<r.length;i+=2){const m=r[i],k=r[i+1];a+=x[m]*k;b+=x[m+1]*k;c+=x[m+2]*k}return[a,b,c]}
return{lay,hold,free,reach,step,recipe,serve,span,edge(t){const m=id(NX,Math.round(t*NY))*3;return[x[m],x[m+1],x[m+2]]},get top(){return top},get speed(){return speed},get held(){return grip>=0},get hand(){return hand},dbg:{x,v,N,D}}})();
