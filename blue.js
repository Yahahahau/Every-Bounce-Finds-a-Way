/* Blue: a small round friend drawn by the maker of the game. He hides inside the rock and hops out to help.
   His looks and his gestures live on a real pixel grid, 12 poses a second, nothing blended in between. Where he IS does not: his place, his jumps, his walking and the zoom follow the camera in every frame.
   All he can do to the maze is switch a trap off (e.off) and lean on a timed door. */
const Blue=(()=>{
const cl_=(v,a,b)=>Math.max(a,Math.min(b,v));
const GW=48,GH=46,CX=24,BY=43,PX=2.5,FPS=12; // grid, his middle, the row he stands on, world units per pixel
const C={b:'#3a5fff',k:'#000000',w:'#ffffff',y:'#ffd23f',r:'#ff5468',c:'#7fd8ff',l:'#13247a',m:'#2743c2',e:'#6b5a86',E:'#9a86b8'};
const cv=document.createElement('canvas');cv.width=GW;cv.height=GH;const g=cv.getContext('2d');let G=[];
const set=(x,y,c)=>{x+=CX;y=BY-y;if(x>=0&&x<GW&&y>=0&&y<GH)G[y*GW+x]=c},stamp=put=>(x,y,rows)=>rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')put(x+i,y+rows.length-1-j,c)})),art=stamp(set);

/* ---- one pose. y counts up from the ground; dy lifts him, sq squashes (1) or stretches (-1), lean tips the body, u walks him sideways ---- */
const POSE={dy:0,sq:0,lean:0,eye:'o',lx:0,ly:0,L:'rest',R:'rest',prop:'',leg:0,u:0};
const HAND={rest:[12,6],out:[13,11],up:[12,17],hi:[11,23],face:[13,15],push:[8,24]},FIST=['.bbb.','bbbbb','bbbbb','bbbbb','.bbb.']; // a hand is a loose ball, never joined to the body
/* Everything he feels is in these two. Four by four each, drawn for the eye on the left; the other one is its mirror image. k ink, w a glint, c a tear */
const EYE={o:['.kk.','kkkk','kkkk','.kk.'],O:['....','.kk.','.kk.','....'],'^':['....','.kk.','k..k','....'],'-':['....','....','kkkk','....'],x:['k...','.kk.','.kk.','k...'],X:['...k','.kk.','.kk.','...k'],
  angry:['k...','kkk.','kkkk','.kk.'],rage:['....','kk..','kkkk','.kkk'],firm:['....','kkk.','kkkk','.kk.'],sad:['...k','.kkk','kkkk','.kk.'],half:['....','kkkk','kkkk','.kk.'],low:['....','....','kkkk','.kk.'],soft:['....','k..k','.kk.','....'],smug:['....','kkkk','.kkk','....'],
  wide:['.kk.','k..k','k..k','.kk.'],tight:['kk..','..kk','..kk','kk..'],awe:['.kk.','kwkk','kkkk','.kk.'],awe2:['.kk.','kkwk','kkkk','.kk.'],tear:['.kk.','kwkk','kkwk','.kk.'],tear2:['.kk.','kwkk','kkkk','.cc.'],heart:['k..k','kkkk','kkkk','.kk.'],
  dz0:['.kkk','k..k','k.k.','.k..'],dz1:['kkk.','k..k','.k.k','..k.'],dz2:['..k.','.k.k','k..k','kkk.'],dz3:['.k..','k.k.','k..k','.kkk']};
const SAME={awe:1,awe2:1,tear:1,tear2:1,dz0:1,dz1:1,dz2:1,dz3:1},FLIP={};for(const n in EYE)FLIP[n]=SAME[n]?EYE[n]:EYE[n].map(q=>[...q].reverse().join(''));
const eyes=e=>{const[a,b]=Array.isArray(e)?e:[e,e];return[EYE[a]||EYE.o,FLIP[b]||FLIP.o]};

/* ---- parts laid one over another. He is one blue, so a hand on his belly would be lost: where a part lies on another one it gets a thin dark edge, and only there. It fades in as the
   hand comes over him, and there is nothing left of it once the hand is clear of him ---- */
const BW=112,BO=56,BUF=new Uint8Array(BW*BW),WHO=new Uint8Array(BW*BW),INK=['','b','k','l','m','w','c'],CODE={b:1,k:2,l:3,m:4,w:5,c:6},BODY=1,HL=2,HR=4,LL=8,LR=16;let px=[];
const at=(x,y)=>(BO-1-y+36)*BW+x+BO,dab=(x,y,c)=>{if(x>-BO+1&&x<BO-2&&y>-20&&y<BO+34)px.push(at(x,y),CODE[c])};
function lay(id,over){let n=0;if(over)for(let i=0;i<px.length;i+=2)if(WHO[px[i]]&over)n++;
  if(n>3){const c=n>8?3:4;for(let i=0;i<px.length;i+=2)WHO[px[i]]|=128;for(let i=0;i<px.length;i+=2)for(const d of[1,-1,BW,-BW]){const q=px[i]+d;if(!(WHO[q]&128)&&WHO[q]&over&&BUF[q]===1)BUF[q]=c}}
  for(let i=0;i<px.length;i+=2){BUF[px[i]]=px[i+1];WHO[px[i]]=id}px=[];return n}
const clean=()=>{BUF.fill(0);WHO.fill(0);px=[]},flush=put=>{for(let i=0;i<BUF.length;i++)if(BUF[i])put(i%BW-BO,BO+35-(i/BW|0),INK[BUF[i]])};
/* a hand. Well inside his outline it closes: two pixels where the fingers meet the palm */
function fist(x,y,id,over){FIST.forEach((w,j)=>[...w].forEach((c,i)=>{if(c!=='.')dab(x+i,y+4-j,c)}));const n=lay(id,over);if(n>19){BUF[at(x+(id===HL?2:1),y+1)]=4;BUF[at(x+(id===HL?3:2),y+1)]=4}}

/* ---- a leg: hip, knee, foot, toes. It can be driven from either end, and may change from one to the other at any pose without a jump:
     ik   the foot is put somewhere (l) and the knee finds its own place: for a foot on the ground
     fk   the joints are turned, [thigh forwards, thigh outwards, knee, shin outwards, length]: for a leg in the air. fk:[left,right], either may be null, and then that one is ik ---- */
const BONE=3.76;
function limb(f,i){const C0=12.5+(f.raw?f.air?f.dy||0:Math.max(-3+Math.max(0,Math.min(1,f.sq||0)),f.dy||0):Math.max(f.air?-99:(f.sq||0)>0?-2:-3,Math.round(f.dy||0))),s=i?1:-1,hip=[s*4,-5,0],J=f.fk&&f.fk[i];
  if(J){const[a,o,k,t,n=1]=J,L=BONE*n,g=a-k,kn=[hip[0]+Math.sin(o)*L,hip[1]-Math.cos(a)*Math.cos(o)*L,Math.sin(a)*Math.cos(o)*L];return[hip,kn,[kn[0]+Math.sin(t)*L,kn[1]-Math.cos(g)*Math.cos(t)*L,kn[2]+Math.sin(g)*Math.cos(t)*L]]}
  const by=f.by??(f.y||0),q=(f.l||[[-4,0,0],[4,0,0]])[i],ft=[q[0],f.air?q[1]:q[1]-C0,q[2]],d=[0,1,2].map(j=>ft[j]-hip[j]),l=Math.hypot(...d)||1,bend=Math.sqrt(Math.max(0,BONE*BONE-l*l/4))*(f.air?.8:1);
  /* the knee gives forwards, and a little outwards when he faces us */let k=[s*Math.abs(Math.cos(by))*.9,0,.3+Math.abs(Math.sin(by))];const t=(k[0]*d[0]+k[1]*d[1]+k[2]*d[2])/(l*l);k=k.map((v,j)=>v-d[j]*t);const m=Math.hypot(...k)||1;return[hip,[0,1,2].map(j=>hip[j]+d[j]/2+k[j]/m*bend),ft]}
/* the joints of a leg, however it is driven */
function joints(f,i){if(f.fk&&f.fk[i])return f.fk[i];const[h,k,e]=limb(f,i),u=[0,1,2].map(j=>k[j]-h[j]),v=[0,1,2].map(j=>e[j]-k[j]),L=Math.hypot(...u)||1,M=Math.hypot(...v)||1,a=Math.atan2(u[2],-u[1]);let g=a-Math.atan2(v[2],-v[1]);g=Math.atan2(Math.sin(g),Math.cos(g));return[a,Math.asin(u[0]/L),g,Math.asin(v[0]/M),L/BONE]}

/* the figure itself. This is the only place that knows what he looks like: the mazes, the talks, the films (rig.js) and the handbook all come through here.
   L and R are a name from HAND or [across, up] in pixels; leg lifts a foot by one, feet:[[across,up],[across,up]] sets them freely */
function figure(f,put){if(f.v3)return body3(f,put);clean();
  const art=stamp(dab),box=(x0,y0,x1,y1)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)dab(x,y,'b')},o=f.dy<0?Math.round(f.dy*1.4):f.dy,s=f.sq,ln=f.lean,rx=9+(s>0?.9:s<0?-.6:0),ry=9-(s>0?.9:s<0?-.9:0),cy=12.5+o-(s>0?2:s<0?-1:0),[A,B]=f.feet||[[0,f.leg>0?1:0],[0,f.leg<0?1:0]];
  box(-5+A[0],o+A[1],-4+A[0],8+o);box(3+B[0],o+B[1],4+B[0],8+o);lay(LL);
  for(let y=-10;y<=10;y++)for(let x=-10;x<=9;x++){const Y=cy+y+(cy%1?.5:0),dx=(x+.5)/rx,dy=(Y-cy)/ry;if(dx*dx+dy*dy<=1.01)dab(x+ln,Math.round(Y),'b')}
  const ey=Math.round(cy+.5)+f.ly,[E1,E2]=eyes(f.eye);art(-6+ln+f.lx,ey,E1);art(2+ln+f.lx,ey,E2);lay(BODY);
  const hand=(k,m)=>{if(!k||k==='gone')return;const free=Array.isArray(k),[X,hy]=free?k:HAND[k],hx=Math.abs(X);if(free)m=X<0?-1:1;fist((m>0?hx-2:-hx-3)+(hy>7?ln:0),hy-2+o-(s>0?1:0),m<0?HL:HR,31)};hand(f.L,-1);hand(f.R,1);flush(put);return o}
/* the same body, turned freely. His head is a real ball and the eyes sit on its skin; hands circle it; each leg has a hip, a knee and a foot. Everything is worked out in space
   and only then set down on the grid, so there is still one size of pixel and one blue. Standing straight it gives exactly the figure above.
     y p r     where the face points: to his side, up, tilted       by   the same for the body, if it differs         spin   the whole of him, tumbling
     h l       hands [across,up,ahead] from the middle of the body   l    feet [across,height above the ground,ahead], or with air:1 from the middle as well
     fk        the legs by their joints instead, see limb() */
function body3(f,put){
  const y=f.y||0,p=f.p||0,ro=f.r||0,sn=f.spin||0,by=f.by??y,sq=f.sq||0,ln=Math.round(f.lean||0),dy=Math.max(f.air?-99:sq>0?-2:-3,Math.round(f.dy||0)),rx=9+(sq>0?.9:sq<0?-.6:0),ry=9-(sq>0?.9:sq<0?-.9:0),C0=12.5+dy,cy=C0-(sq>0?2:sq<0?-1:0),R=Math.round;
  const cb=Math.cos(by),sb=Math.sin(by),cs=Math.cos(sn),ss=Math.sin(sn),cY=Math.cos(y),sY=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(ro),sr=Math.sin(ro);
  const turn=q=>{const x=q[0]*cb+q[2]*sb,z=-q[0]*sb+q[2]*cb;return[x*cs-q[1]*ss,x*ss+q[1]*cs,z]},low=f.air?-99:0;
  clean();const dot=(x,Y)=>{const a=R(x)+ln,c=Math.max(low,R(Y));dab(a-1,c,'b');dab(a,c,'b');dab(a-1,c+1,'b');dab(a,c+1,'b')};
  const line=(a,c)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(a[0]-c[0]),Math.abs(a[1]-c[1]))*1.5));for(let i=0;i<=n;i++)dot(a[0]+(c[0]-a[0])*i/n,C0+a[1]+(c[1]-a[1])*i/n)};
  const legs=[0,1].map(i=>{const q=limb(f,i),h=turn(q[0]),k=turn(q[1]),e=turn(q[2]),id=i?LR:LL;/* the toes: down when the foot is pushing off behind him, up when the heel comes first */const hi=f.air?1:q[2][1]+C0,back=q[2][2]-q[1][2]<-1.2,tp=back&&hi>.6?-.75:!back&&!f.air&&hi>.6&&hi<3&&q[2][2]>7?.5:0;
    return{id,z:(h[2]+k[2]+e[2])/3,q,k,e,draw(){line(h,k);line(k,e);if(Math.abs(sb)>.35){const u=turn([0,Math.sin(tp),Math.cos(tp)]),n=Math.hypot(u[0],u[1])||1;let pc=null;for(let j=.7;j<=2.1;j+=.65){const a=R(e[0]+u[0]/n*Math.abs(sb)*j*1.2)+ln,c=Math.max(low,R(C0+e[1]+u[1]/n*Math.abs(sb)*j*1.2));if(pc!==null&&pc!==c)dab(sb*cs>0?a:a-1,pc,'b');pc=c;dab(sb*cs>0?a:a-1,c,'b')}}}}}).sort((a,b)=>a.z-b.z);
  legs[0].draw();lay(legs[0].id);legs[1].draw();lay(legs[1].id,legs[0].id);
  const H=(f.h||[[-12.5,-6.5,0],[12.5,-6.5,0]]).map((q,i)=>q&&[...turn(q),i?HR:HL]),paw=(q,over)=>fist(R(q[0]-2.5)+(q[1]>-5.6?ln:0),Math.max(low,R(C0+q[1])-2-(sq>0?1:0)),q[3],over);
  for(const q of H)if(q&&q[2]<0)paw(q,LL|LR|HL|HR);
  const[E1,E2]=eyes(f.eye||'o');
  for(let j=-11;j<=11;j++)for(let x=-10;x<=9;x++){const Y=cy+j+(cy%1?.5:0),nx=(x+.5)/rx,ny=(Y-cy)/ry,q=nx*nx+ny*ny;if(q>1.01)continue;const z=Math.sqrt(Math.max(0,1-q));
    let a=nx*cs+ny*ss,b=-nx*ss+ny*cs,c=z,t=a*cY-c*sY;c=a*sY+c*cY;a=t;t=b*cp-c*sp;c=b*sp+c*cp;b=t;t=a*cr+b*sr;b=-a*sr+b*cr;a=t;let k='b';
    if(c>0){const u=a*rx,v=b*ry-(f.ly||0),i=3-Math.floor(v);if(i>=0&&i<4){const e=u<0?E1:E2,n=Math.floor(u+(u<0?6:-2));if(n>=0&&n<4&&e[i][n]!=='.')k=e[i][n]}}dab(x+ln,Math.round(Y),k)}lay(BODY);
  /* a knee that is drawn up in front of him is in front of him */if(f.air)for(const l of legs)if(l.k[2]>1.5&&l.q[1][1]>-6.2){l.draw();lay(l.id,BODY)}
  for(const q of H)if(q&&q[2]>=0)paw(q,31);flush(put);return dy}
function render(f,fx){
  G=[];const o=figure(f,set);
  if(f.prop==='spike')art(-5,24+o,['....r....','...rrr...','...rrr...','..rrrrr..','.rrrrrrr.','rrrrrrrrr']);
  for(const p of fx){if(p.a)art(Math.round(p.x),Math.round(p.y),p.a);else set(Math.round(p.x),Math.round(p.y),p.c)}
  g.clearRect(0,0,GW,GH);for(let i=0;i<GW*GH;i++)if(G[i]){g.fillStyle=C[G[i]];g.fillRect(i%GW,i/GW|0,1,1)}
}

/* ---- a pixel picture anywhere, at any size, without a step. Rounding it to whole pixels makes it jump behind a moving camera, and leaving it to the browser makes its pixels unequal.
   So it is first blown up by a whole number, hard edged, and that is laid down smoothly in its exact place: every pixel stays the same size and only its rim is softened, by less than one pixel of the screen ---- */
const big=document.createElement('canvas'),bg_=big.getContext('2d');
function put(x,src,dx,dy,dw,dh){const w=src.width,h=src.height,m=x.getTransform(),z=Math.hypot(m.a,m.b)*dw/w,k=Math.ceil(z-.02);x.save();
  if(k<=1||k>9){x.imageSmoothingEnabled=k<=1;x.drawImage(src,dx,dy,dw,dh)}
  else{if(big.width!==w*k||big.height!==h*k){big.width=w*k;big.height=h*k}else bg_.clearRect(0,0,w*k,h*k);bg_.imageSmoothingEnabled=false;bg_.drawImage(src,0,0,w*k,h*k);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='low';x.drawImage(big,dx,dy,dw,dh)}x.restore()}
/* one pixel drawing, straight onto the screen: all pixels of a colour in one path, so there are no seams */
function bits(x,X,Y,rows,s){const by={};rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')(by[c]=by[c]||[]).push(i,rows.length-1-j)}));for(const c in by){x.fillStyle=C[c];x.beginPath();for(let i=0;i<by[c].length;i+=2)x.rect((X+by[c][i])*s,-(Y+by[c][i+1])*s,s,s);x.fill()}}

/* ---- where he may come out: flat rock, room to stand, out of every trap's sweep ---- */
function spots(L,x,y,far,floor){const S=[];for(const e of L.edges){if(floor&&e.ny>-.5||e.l<150)continue;for(let a=70;a<=e.l-70;a+=20){const X=e.ax+e.ux*a,Y=e.ay+e.uy*a,d=Math.hypot(X-x,Y-y);if(d<far)S.push({x:X,y:Y,nx:e.nx,ny:e.ny,d})}}return S}
function free(L,s,soft){const x=s.x+s.nx*28,y=s.y+s.ny*28;if(!openAt(L,s.x+s.nx*100,s.y+s.ny*100))return false;
  if(L.doors.some(d=>Math.abs(d.x-x)<d.hw+48&&Math.abs(d.y-y)<d.hh+48)||Math.hypot(x-L.exit.x,y-L.exit.y)<110||L.gems.some(q=>Math.hypot(q.x-x,q.y-y)<70)||L.cps.some(q=>Math.hypot(q.x-x,q.y-y)<74))return false;
  return!L.ents.some(e=>(e.k==='gate'||e.k==='sw')&&Math.hypot(e.x-x,e.y-y)<100)&&(soft||!L.ents.some(e=>reaches(e,x,y,56)))}
const best=(L,x,y,far,floor,want=0,soft)=>{const S=spots(L,x,y,far,floor).sort((a,b)=>Math.abs(a.d-want)-Math.abs(b.d-want));for(const s of S)if(free(L,s,soft))return s;return null};

/* ---- his jobs, by level ---- */
const JOB={0:'hi',3:'dig',7:'door',9:'dance',12:'hi',15:'sleep',19:'dig',22:'door',24:'sleep',27:'dance',30:'dig',35:'cheer'};
const KINDS=['hi','sleep','dance','dig'];
let L=null,on=false,A=null,cur=null,Q=[],script=null,F={...POSE},fx=[],acc=0,spot=null,env=null,beat=0,tools=[],bonk=0,gift=0,seenBall=null,job='',live=false;

/* a hand is thrown to where it is wanted: most of the way at once, a little too far, and back. st remembers it from one pose to the next */
function flow(f,st){if(f.v3)return f;const o={...f},R=Silk.on?v=>v:Math.round;for(const k of['L','R']){let w=f[k];if(!w||w==='gone'){st[k]=null;continue}const s=k==='L'?-1:1,free=Array.isArray(w),[X,Y]=free?w:[HAND[w][0]*s,HAND[w][1]],q=st[k];if(!q){st[k]={x:X,y:Y,a:0,b:0};o[k]=[R(X),R(Y)];continue}q.a=q.a*.3+(X-q.x)*.62;q.b=q.b*.3+(Y-q.y)*.62;q.x+=q.a;q.y+=q.b;o[k]=[R(q.x)||s,R(q.y)]}return o}
const own_={};
const near=r=>spot&&env.ball&&Math.hypot(env.ball.x-spot.x,env.ball.y-spot.y)<r;
const loc=(X,Y)=>{const a=X-spot.x,b=Y-spot.y;return[(-a*spot.ny+b*spot.nx)/PX,(a*spot.nx+b*spot.ny)/PX]}; // world -> his own pixels (right, up)
const out=(u,v)=>[spot.x+(-spot.ny*u+spot.nx*v)*PX,spot.y+(spot.nx*u+spot.ny*v)*PX];
function look(p){const b=env.ball;if(!b)return p;const[u,v]=loc(b.x,b.y);p.lx=u<-9?-1:u>9?1:0;p.ly=v>24?1:v<4?-1:0;return p}
/* what goes on round him shows in his eyes, unless he is busy with something: a ball that shoots past, one that has been hanging there for a while, a lost one */
let calm_=0;const feels=p=>{const b=env.ball;if(p.eye!=='o'||!b)return p;const v=Math.hypot(b.vx,b.vy);calm_=v<30&&near(330)?calm_+1:0;p.eye=v>620&&near(420)?(calm_=0,(Math.random()*4|0)?'awe':'awe2'):calm_>50&&calm_%60<26?['o','half']:'o';return p};
const pose=(o={})=>look({...POSE,...o});
const dirt=(n,p=1)=>{for(let i=0;i<n;i++)fx.push({x:(Math.random()*16-8)|0,y:1,vx:(Math.random()*4-2)*p,vy:1.5+Math.random()*2.4*p,g:.7,t:9,c:Math.random()<.5?'e':'E'})};
const stars=()=>{for(let i=0;i<3;i++)fx.push({a:['.y.','yyy','.y.'],o:i/3,t:16})};
const icon=(a,t=9)=>fx.push({a,x:-1,y:24,vx:0,vy:0,g:0,t});
const BANG=['ww','ww','ww','..','ww'],HEART=['r.r','rrr','.r.'],NOTE=['.ww','.w.','ww.','ww.'],ZED=['www','..w','.w.','www'];

function*rise(){env.snd('dig');dirt(5,.7);yield pose({dy:-18});yield pose({dy:-15});dirt(6);yield pose({dy:-15,lx:1});for(const[d,s]of[[-9,-1],[-2,-1],[3,-1],[1,0],[0,1],[0,1],[0,0]])yield pose({dy:d,sq:s,L:d>0?'up':'rest',R:d>0?'up':'rest'})}
function*dive(){yield pose({sq:1,L:'up',R:'up',eye:'firm'});yield pose({dy:2,sq:-1,L:'up',R:'up',eye:'firm'});env.snd('dig');dirt(7);for(const d of[-5,-11,-16,-20])yield pose({dy:d,L:'up',R:'up',eye:'tight'})}
function*wait(n){for(let i=0;i<n;i++){const k=(i%31)<2?'-':'o';yield feels(pose({eye:k,sq:(i>>3)%4===3?1:0}))}}
function*stroll(){for(const m of[1,-1]){for(let i=1;i<=16;i++)yield pose({u:m>0?i>8?16-i:i:-(i>8?16-i:i),leg:i%2?1:-1,dy:i%2?1:0,lx:i>8?-m:m})}yield pose()}
function*wave(n=3){env.snd('hey');for(let i=0;i<n*4;i++)yield pose({eye:'^',mouth:1,R:i%4<2?'hi':'up',lean:i%4<2?1:0})}
function*joy(n=3){env.snd('hey');for(let i=0;i<n;i++){yield pose({sq:1,eye:'^'});for(const d of[2,4,4,2])yield pose({dy:d,sq:-1,eye:'^',mouth:1,L:'hi',R:'hi'});yield pose({sq:1,eye:'^',mouth:1,L:'out',R:'out'})}}
const LIFE={
  *hi(){while(1){yield*wave(3);yield*wait(26+Math.random()*30|0);yield pose({L:'out',eye:'^'});yield pose({L:'out',R:'out',eye:'^'});for(let i=0;i<7;i++)yield pose({R:'out',eye:i?['o','^']:'^',lean:1});yield*wait(12);yield*stroll()}},
  *dance(){let s=1,k=0,q=9;while(1){if(beat){beat=0;s=-s;k=0;q=0;if(Math.random()<.4)fx.push({a:NOTE,x:s*10-1,y:21,vx:s*.5,vy:1,g:0,t:10})}
      if(q++>14)yield pose({sq:(k>>3)%2});else yield pose({eye:'^',mouth:k<2?1:0,lean:k<4?s:0,sq:k<1?1:0,dy:k===1?1:0,L:s<0?(k<3?'hi':'up'):'out',R:s>0?(k<3?'hi':'up'):'out'});k++}},
  *sleep(){let i=0;while(1){if(near(150)&&Math.hypot(env.ball.vx,env.ball.vy)>140&&i>10)break;if(i%14===0)fx.push({a:ZED,x:7,y:20,vx:.35,vy:.6,g:0,t:15});yield pose({eye:'-',sq:(i++>>3)%2,lx:0})}
    env.snd('oh');icon(BANG);for(const d of[4,5,3,0])yield pose({dy:d,eye:'wide',mouth:1,L:'hi',R:'hi'});yield pose({eye:'O',sq:1});give(3);yield*wait(10);yield*LIFE.hi()},
  *cheer(){while(1){yield*joy(3);yield*wait(10);yield*wave(2);yield*wait(16)}},
  *door(){const d=A.d;let left=0;while(1){if(!d.want){left=0;yield*wait(3);continue}
      if(!left){left=72;env.snd('hey');icon(BANG,6)}
      if(left>1){left--;d.t=Math.max(d.t,d.timed*.6);if(left%9===0)fx.push({x:left%2?10:-11,y:19,vx:left%2?1:-1,vy:1,g:.4,t:7,c:'c'});yield pose({eye:left<26?(left%7?'tight':'x'):left<50?'angry':'firm',L:'push',R:'push',sq:left%4<2?1:0,lean:left<26&&left%2?1:0,mouth:left<26?1:0})} // he holds it up for six seconds
      else{yield pose({eye:'-',sq:1,mouth:1,L:'out',R:'out'});yield pose({eye:'low',sq:0,mouth:0})}}}};
/* taking a trap away: spikes are pulled out by hand from below, everything else meets his flying fist */
function*pull(e){env.snd('dig');for(let i=0;i<6;i++){dirt(4);e.off=[.1,.05,.35,.3,.65,.6][i];yield pose({dy:-19})}
  e.off=1;env.boom(e.x+e.sx*18,e.y+e.sy*18);for(const[d,s]of[[-10,-1],[-1,-1],[4,-1],[2,0],[0,1]])yield pose({dy:d,sq:s,L:'push',R:'push',prop:'spike',eye:'^',mouth:1});
  env.snd('hey');for(let i=0;i<14;i++)yield pose({L:'push',R:'push',prop:'spike',eye:'^',mouth:i%6<3?1:0,dy:i%6===1?1:0})}
function*smash(e){const m=loc(...trapAt(e))[0]<0?-1:1,h=k=>m>0?{R:k}:{L:k};for(let i=0;i<3;i++)yield pose(h('out'));for(let i=0;i<5;i++)yield pose({...h('hi'),eye:i&1?'rage':'angry',lean:-m,sq:1,dy:i%2?1:0}); // wind up
  const q={e,a:out(11*m,14),i:0,n:6};tools.push(q);env.snd('throw');while(q.i<q.n*2)yield pose({...h('gone'),lean:q.i<q.n?m:0,eye:q.i<q.n?'angry':'smug'});yield pose({...h('out'),lean:m,sq:1});yield*joy(2)}

const give=n=>{if(gift||!live)return;gift=1;const[a,b]=out(0,28);env.coin(n,a,b)};
const twins=e=>L.ents.filter(o=>o===e||o.k===e.k&&e.orb&&o.orb&&Math.hypot(o.x-e.x,o.y-e.y)<3);
const trapAt=e=>e.k==='saw'?sawAt(e,env.t):e.k==='mine'?mineAt(e,env.t):e.k==='press'?[e.x-e.nx*e.side*30,e.y-e.ny*e.side*30]:[e.x,e.y];
let was=[0,0],is=[0,0],fresh=true;const tape=new Silk.Tape();const up=f=>f.dy<0?Math.round(f.dy*1.4):f.dy;
function show(s,sc){fresh=true;spot=s;script=sc;fx=[];acc=1;cur=null}
function*life(){yield*rise();if(job==='dig'){yield*joy(1);yield*wait(14);yield*LIFE.hi()}else yield*LIFE[job]()}
function*ambient(){yield*life()}
function*helping(e){if(e.k==='sp')yield*pull(e);else{yield*rise();yield*smash(e)}yield*wait(8);yield*dive()}
function*bonked(){env.snd('bonk');const o=script0;stars();give(5);for(const s of[1,1,1,0,1,0])yield pose({eye:'x',sq:s,L:'out',R:'out',mouth:1});for(let i=0;i<14;i++)yield pose({eye:'dz'+(i>>1&3),lean:i%4<2?1:-1,mouth:1});fx.push({a:HEART,x:8,y:21,vx:0,vy:.6,g:0,t:10});for(let i=0;i<12;i++)yield pose({eye:i<2?'low':i<8?'heart':'^'});script0=null;yield*o||LIFE.hi()}
function*sad(){const o=script0;icon(BANG,7);for(let i=0;i<9;i++)yield pose({eye:'O',mouth:1,L:'face',R:'face',lean:i%2});for(let i=0;i<16;i++)yield pose({eye:['tear','tear','tear2','sad'][i>>2],sq:i%8<2?1:0});script0=null;yield*o||LIFE.hi()}
let script0=null;

function begin(maze,opt){ // called at the start of every run
  L=maze;live=opt.live;on=false;spot=null;script=null;script0=null;Q=[];fx=[];tools=[];gift=0;bonk=0;A=null;job='';if(!L)return;for(const e of L.ents){e.off=0;e.deaths=0}if(!live)return;
  job=opt.lv>=0?JOB[opt.lv]||'':opt.deep>0&&opt.deep%2===0?KINDS[(opt.deep/2-1)%4]:'';if(!job)return;
  A=L.pal&&L.pal.job===job?L.pal:plan(job);L.pal=A;if(!A)job=''}
function plan(j){ // one place per maze, always the same one
  const mid=L.segs[Math.floor(L.segs.length/2)],m=[(mid.x+mid.dx*mid.L/2)*T,(mid.y+mid.dy*mid.L/2)*T];
  if(j==='hi'){const s=best(L,0,0,900,true,200)||best(L,0,0,900,false,200);return s&&{job:j,s}}
  if(j==='cheer'){const s=best(L,L.exit.x,L.exit.y,700,true,150)||best(L,L.exit.x,L.exit.y,900,false,150);return s&&{job:j,s}}
  if(j==='door'){const d=L.doors.find(d=>d.timed);if(!d)return null;const s=best(L,d.x,d.y,420,true,120)||best(L,d.x,d.y,520,false,120);return s&&{job:j,s,d}}
  if(j==='dig'){const c=L.ents.filter(e=>e.k==='sp'&&e.len>=76&&Math.hypot(e.x,e.y)>500).sort((a,b)=>Math.hypot(a.x-m[0],a.y-m[1])-Math.hypot(b.x-m[0],b.y-m[1])),e=c.find(e=>e.sy<-.5)||c[0];return e?{job:j,s:{x:e.x,y:e.y,nx:e.sx,ny:e.sy},e}:null}
  const s=best(L,...m,2600,true)||best(L,...m,2600,false);return s&&{job:j,s}}

/* the trap that has beaten you three times is taken away; he waits until you can see it happen */
function died(e){if(!live||!L||!e||e.off===undefined||e.off)return;if(++e.deaths>=3&&!Q.includes(e))Q.push(e);else if(spot&&script&&!script0&&near(420)&&F.dy>-3&&!cur){script0=script;script=sad()}}
function help(e){const[x,y]=trapAt(e);let s;if(e.k==='sp')s={x:e.x,y:e.y,nx:e.sx,ny:e.sy};else s=best(L,x,y,560,true,130)||best(L,x,y,560,false,130)||best(L,x,y,560,false,130,1);
  if(!s){for(const o of twins(e))o.off=1;env.boom(x,y);return}show(s,helping(e));cur=e}

function pump(){ // one pose, twelve times a second
  if(script){const r=script.next();if(r.done){script=null;spot=null;cur=null}else{F=flow(r.value,own_);was=is;is=[F.u,up(F)];if(fresh){was=is;fresh=false;tape.clear()}tape.push(F)}}
  for(const p of fx){p.X=p.x;p.Y=p.y;p.t--;if(p.o!==undefined){const a=(p.o+(16-p.t)/9)*Math.PI*2;p.x=Math.cos(a)*9-1;p.y=24+Math.sin(a)*2}else{p.x+=p.vx;p.y+=p.vy;p.vy-=p.g}}fx=fx.filter(p=>p.t>0&&p.y>-1);
  for(const q of tools)if(++q.i===q.n){q.b=trapAt(q.e);for(const o of twins(q.e))o.off=1;env.boom(...q.b)}tools=tools.filter(q=>q.i<q.n*2);
  if(spot)render({...F,dy:0,u:0},[])} // the pose alone; where he is comes in draw()
function step(real,e){env=e;if(!live||!L)return;if(e.beat)beat=1;
  if(!spot||!cur){const w=Q.find(q=>{const[x,y]=trapAt(q);return Math.hypot(x-e.ball.x,y-e.ball.y)<430});if(w&&!e.dead){Q.splice(Q.indexOf(w),1);help(w)}}
  if(!script&&A&&!e.dead&&!(A.e&&A.e.off&&on)){const d=Math.hypot(A.s.x-e.ball.x,A.s.y-e.ball.y);if(d<(job==='dig'?400:460)){on=true;show(A.s,job==='dig'?(function*(){if(!A.e.off)yield*pull(A.e);else yield*rise();yield*wait(10);yield*LIFE.hi()})():ambient())}}
  bonk-=real;if(spot&&script&&!script0&&!cur&&bonk<=0&&F.dy>-3&&F.prop!=='spike'){const b=e.ball,[u,v]=loc(b.x,b.y);if(Math.abs(u)<13&&v>-2&&v<25&&Math.hypot(b.vx,b.vy)>110&&!e.dead){bonk=2.5;script0=script;script=bonked()}}
  acc+=real*FPS;if(acc>3)acc=3;while(acc>=1){acc--;pump()}}
/* what flies about him, without corners. left: how many twelfths it still has */
function speck(x,p,X,Y,left){const k=Math.min(1,left/4),a=p.a;x.save();x.translate(X*PX+PX,-Y*PX);x.scale(PX*k,-PX*k);if(a){const n=a===BANG?'bang':a===HEART?'heart':a===NOTE?'note':a===ZED?'zed':'star';if(n==='star')x.rotate(X*.25);else if(n!=='bang')x.rotate(Math.sin(left*.5)*.16);x.translate(0,n==='bang'?0:1);Silk.ICON[n](x)}else{x.fillStyle=C[p.c];x.beginPath();x.arc(0,.6,.85,0,6.3);x.fill()}x.restore()}
function draw(x){
  const q_=Math.max(0,Math.min(1,acc)),mid=(a,b)=>a+(b-a)*q_;
  if(spot&&script){x.save();x.translate(spot.x,spot.y);x.rotate(Math.atan2(spot.nx,-spot.ny));const u=mid(was[0],is[0]),h=mid(was[1],is[1]);
    x.save();if(h<0){x.beginPath();x.rect(-GW*PX,-GH*PX,GW*2*PX,(GH+GH-BY)*PX);x.clip()}if(Silk.on){const p=tape.at(q_);if(p){Silk.draw(x,0,0,PX,p,{},'maze');if(p.prop==='spike'){x.save();x.translate(u*PX,-(h+24)*PX);x.scale(PX,-PX);Silk.ICON.spike(x);x.restore()}}}else put(x,cv,(u-CX)*PX,(-BY-h)*PX,GW*PX,GH*PX);x.restore();
    for(const p of fx){const X=p.X===undefined?p.x:mid(p.X,p.x),Y=p.Y===undefined?p.y:mid(p.Y,p.y);if(Silk.on)speck(x,p,X+u,Y,mid(p.t+1,p.t));else bits(x,X+u,Y,p.a||[p.c],PX)}x.restore()}
  for(const q of tools){const[X,Y]=q.b||trapAt(q.e),i_=Math.max(0,q.i-1+q_),k=i_<=q.n?i_/q.n:2-i_/q.n,px=q.a[0]+(X-q.a[0])*k,py=q.a[1]+(Y-q.a[1])*k-Math.sin(k*Math.PI)*34,z=PX*1.25;if(Silk.on){const e=.04,k2=Math.min(1,k+e),dx=(X-q.a[0])*e*60,dy=(Y-q.a[1])*e*60-(Math.sin(k2*Math.PI)-Math.sin(k*Math.PI))*34*60;Silk.fist(x,px,py,2.7*z,dx*4,dy*4);continue}x.save();x.translate(px-2.5*z,py-2.5*z);x.fillStyle=C.b;x.fillRect(z,0,3*z,5*z);x.fillRect(0,z,5*z,3*z);x.restore()}}
return{put,flow,figure,joints,limb,C,HAND,EYE,best,begin,step,draw,died,render,cv,POSE,JOB,plan,get dbg(){return{spot,job,A,F,Q,cur,on}}};
})();
