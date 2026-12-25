/* The film at the end of the first chapter, played in the game itself. The maze is a maze, the ball is thrown through it and bounces like it always does,
   EyE is the one that hunts you, with its own slime, its own torn picture, its own ray. The film only decides who does what, and when.
   The ball runs out of ways, EyE starts to delete it, Blue breaks in and draws a circle in which nothing goes wrong. EyE beats on it with its arms until it shorts out.
   He sends the ball on and stays behind to fight.
     Tale.step   once per frame, before the game moves: the story           Tale.world  Blue, arms, the circle: drawn into the maze, in front of the slime
     Tale.clean  keeps the picture inside the circle before the faults come   Tale.after  puts it back, minus what has leaked in, then the short circuits and the titles */
const Tale=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sg=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,out=u=>1-(1-u)**3,inn=u=>u*u*u,io=u=>u<.5?4*u*u*u:1-(2-2*u)**3/2,back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2,rnd=(a,b)=>a+Math.random()*(b-a);
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const C={ink:'#15152b',blue:'#395cff',cyan:'#7fd8ff',gold:'#ffd23f',red:'#ff2850',void:'#141a5c'},F='Fredoka,Mitr,system-ui,sans-serif';
const $=document.createElement.bind(document),box=$('section');box.id='tale';box.hidden=true;box.innerHTML='<i class="lb"></i><i class="lb lo"></i><button class="go"></button><button class="skp"></button>';document.body.append(box);
const q=s=>box.querySelector(s),go=q('.go'),skp=q('.skp'),blue=Rig.make('blue'),mini=Rig.make('blue',{res:14});
let o=null,env=null,on=false,W=1,H=1,D=1,t=0,p=0,life=0,tick=0,acc=0,si=-1,held=null,hi=0,rew=false,done=null,leaving=false,k=null,T0=0,rings=[],bits=[],G={},M=null,E={},cut_=0;
const say=s=>env.say(s),at=(T,f)=>{if(!rew&&p<T&&t>=T)f()},fly=(n,a)=>Foley.play(n,a),now=()=>env.audio().currentTime-T0;

/* ================= two mazes, dug by hand ================= */
const dig=R=>{const open=new Set();for(const[x0,y0,x1,y1]of R)for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)open.add(key_(x+2048,y+2048));return{open,isOpen:(x,y)=>open.has(key_(x+2048,y+2048))}},key_=(x,y)=>x*4096+y;
const sp=(x,y,sx,sy,n=2)=>({k:'sp',x,y,dx:-sy,dy:sx,nx:0,ny:0,sx,sy,len:n*60,h:31}),gate=(x,y,hh,o)=>({x,y,dir:1,hw:13,hh,open:1,want:1,t:0,shake:0,...o});
function dress(m,seed){outline(m);distances(m);m.coins=[];return m}
/* right, down, right, up, right, and a room without a second door */
function chase(){const m={sp:{},...dig([[-2,-2,14,2],[10,-2,14,12],[10,8,28,12],[24,-2,28,12],[24,-2,34,2],[34,-6,50,2]]),segs:[[0,0,1,0,12],[12,0,0,1,10],[12,10,1,0,14],[26,10,0,-1,10],[26,0,1,0,22]].map(([x,y,dx,dy,L],i)=>({i,x,y,dx,dy,L,h:2,ph:2})),
  ents:[sp(300,150,0,-1),sp(480,-150,0,1),sp(570,330,1,0),sp(870,520,-1,0),sp(990,750,0,-1),sp(1200,450,0,1),sp(1410,750,0,-1),sp(1410,330,1,0),sp(1710,150,1,0,1.6),{k:'saw',x:1110,y:600,ax:0,ay:120,r:36,per:2.1,ph:.2,dx:1,dy:0,nx:0,ny:1},{k:'saw',x:1560,y:330,ax:110,ay:0,r:34,per:1.9,ph:.6,dx:0,dy:1,nx:1,ny:0}],
  doors:[gate(420,0,150),gate(1290,600,150),gate(1890,0,150),gate(2010,0,150)],route:[],cps:[],gems:[],exit:{x:2965,y:15,s:0},start:{x:0,y:0},water:false,chase:0,eye:1,core:null};dress(m);
  for(let i=0;i<38;i++){const u=i/38,P=[[120,0],[720,0],[720,600],[1560,600],[1560,0],[2300,0]];let d=u*(600+600+840+600+740),j=0;for(;j<4;j++){const l=Math.hypot(P[j+1][0]-P[j][0],P[j+1][1]-P[j][1]);if(d<l)break;d-=l}const a=P[j],b=P[j+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=a[0]+(b[0]-a[0])*d/l+Math.sin(i*.9)*(b[0]===a[0]?50:0),y=a[1]+(b[1]-a[1])*d/l+Math.sin(i*.9)*(b[0]===a[0]?0:50);if(!m.doors.some(q=>Math.abs(q.x-x)<40&&Math.abs(q.y-y)<150))m.coins.push({x,y,x0:x,y0:y,got:0,i})}
  m.F=EyE.field(m);return m}
function keyRoom(){const m={sp:{},...dig([[-3,-4,21,2]]),segs:[{i:0,x:0,y:0,dx:1,dy:0,L:18,h:2,ph:2}],ents:[],doors:[gate(870,-60,210,{open:0,want:0,sides:5})],route:[],cps:[],gems:[],exit:{x:60,y:-60,s:0},start:{x:0,y:0},water:false,chase:0,core:null};dress(m);return m}
const LEVEL=()=>({id:'tale',ch:5,name:'',how:'',eye:1,c:['#262b63','#eceeff','#ffb52e','#ff5c6c'],dark:['#f6f1ea','#0a0a0c','#d8650a','#cf1140'],spec:{},maze:chase()}),LAST=()=>({id:'tale2',ch:0,name:'',how:'',c:['#1b0f3b','#efe8ff','#ffe45c','#ff3d7f'],spec:{},maze:keyRoom()});

/* ================= the shader for the hardest moments: impact frames, shock waves, winding back. Off the rest of the time ================= */
let gl=null,gc=null,X={},bad=false;
function make(){if(gl||bad)return!!gl;try{gc=$('canvas');gl=gc.getContext('webgl',{alpha:false,antialias:false});if(!gl)throw 0;const sh=(y,s)=>{const a=gl.createShader(y);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(a);return a},g=gl.createProgram();
  gl.attachShader(g,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(g,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D s;uniform vec2 S;uniform float u,tk,neg,flash,rew,time;uniform vec4 R0,R1,R2;
  float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
  vec2 ring(vec2 p,vec4 r){vec2 d=p-r.xy;float l=length(d),z=(l-r.z)/(u*26.);return l<1.?vec2(0.):d/l*exp(-z*z)*r.w*u*52.;}
  void main(){vec2 p=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y),q=p-ring(p,R0)-ring(p,R1)-ring(p,R2);float px=max(2.,floor(u*3.));
   if(rew>0.){float r=floor(p.y/(px*2.));if(h(vec2(r,tk))<.25)q.x+=(h(vec2(r,tk+4.))-.5)*u*90.*rew;}q=clamp(q,vec2(.5),S-.5);vec3 c=texture2D(s,vec2(q.x,S.y-q.y)/S).rgb;
   if(rew>0.){float y=p.y/S.y,w=fract(y*1.3+time*2.7),band=smoothstep(.86,.9,w);vec2 e=floor(p/px);c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.7,.86,1.25),.62*rew);if(band>0.&&h(e+tk)>.55)c=mix(c,vec3(.95),band*rew);if(mod(e.y,3.)<1.)c*=1.-.22*rew;}
   if(neg>.5){float l=dot(c,vec3(.33,.5,.17));bool w=l>.36;if(neg>1.5)w=!w;c=w?vec3(1.):vec3(.02,.02,.05);if(neg>2.5&&!w)c=vec3(.22,.36,1.);}
   gl_FragColor=vec4(mix(c,vec3(1.),flash),1.);}`));gl.bindAttribLocation(g,0,'p');gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS))throw gl.getProgramInfoLog(g);gl.useProgram(g);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);for(const n of['S','u','tk','neg','flash','rew','time','R0','R1','R2'])X[n]=gl.getUniformLocation(g,n);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);gc.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});return true}catch(e){console.warn('tale',e);gl=null;bad=true;return false}}
function post(x,cv,S,pos){if(calm||!(G.neg||G.flash>.01||G.rew||rings.length))return;if(!make()){if(G.flash){x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=G.flash;x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.restore()}return}
  const w=cv.width,h=cv.height;if(gc.width!==w||gc.height!==h){gc.width=w;gc.height=h}gl.viewport(0,0,w,h);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,cv);const f=(n,v)=>gl.uniform1f(X[n],v||0);gl.uniform2f(X.S,w,h);f('u',S*D);f('tk',tick%887);f('neg',G.neg);f('flash',G.flash);f('rew',G.rew);f('time',life);
  for(let i=0;i<3;i++){const r=rings[rings.length-1-i];if(r){const[a,c]=pos(r.x,r.y),v=r.t/r.d;gl.uniform4f(X['R'+i],a*D,c*D,r.r*out(v)*S*D,r.s*(1-v))}else gl.uniform4f(X['R'+i],-9e4,-9e4,0,0)}gl.drawArrays(gl.TRIANGLES,0,3);x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(gc,0,0);x.restore()}

/* ================= to draw with; o is the game's own canvas, in its own units ================= */
const K=52,FX0=2560,FY0=150;
const rect=(x,y,w,h,c)=>{o.fillStyle=c;o.fillRect(x,y,w,h)};
const px=(x,y,s,c)=>{const g=.077;o.fillStyle=c;o.fillRect(Math.round((x-s/2)/g)*g,Math.round((y-s/2)/g)*g,s,s)};

function text(s,x,y,h,c,al='center',w=0,wt=700){o.save();o.translate(x,y);const f=h/40;o.scale(f,f);o.font=`${wt} 40px ${F}`;o.textAlign=al;o.textBaseline='middle';o.fillStyle=c;const m=o.measureText(s).width;if(w&&m*f>w)o.scale(w/(m*f),w/(m*f));o.fillText(s,0,0);o.restore()}
const flat=f=>{o.save();o.setTransform(D,0,0,D,0,0);f();o.restore()};
/* Blue, as big as he is in the mazes: 22.5 to the ball's 15 */
function man(x,y,pose,look={},r=22.5){blue.draw(o,x,y,r,pose,{seed:3,tick,...look})}
/* pixel crumbs that fall */
function spray(x,y,n,c,v=6,s=.16,g=9,a0=0,a1=TAU){if(rew||calm)return;for(let i=0;i<n;i++){const a=rnd(a0,a1),w=v*rnd(.2,1)*K;bits.push({x,y,vx:Math.cos(a)*w,vy:Math.sin(a)*w,t:rnd(.4,1.2),c:Array.isArray(c)?c[i%c.length]:c,s:s*K*rnd(.5,1.4),g:g*K})}if(bits.length>380)bits.splice(0,bits.length-380)}
function crumbs(dt){for(const a of bits){a.t-=dt;a.vy+=a.g*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;if(a.y>FY0-3&&a.vy>0&&a.y<FY0+30){a.y=FY0-3;a.vy*=-.35;a.vx*=.6}if(a.t>0){const s=a.s*Math.min(1,a.t*3);o.fillStyle=a.c;o.fillRect(Math.round((a.x-s/2)/4)*4,Math.round((a.y-s/2)/4)*4,s,s)}}bits=bits.filter(a=>a.t>0)}
const ringAt=(x,y,r=300,s=.5,d=.6)=>{if(!rew&&!calm)rings.push({x,y,r,s,d,t:0})},quake=v=>{if(!rew)env.quake(v)},toward=(x,y,a,c)=>{const e=a-x,f=c-y,l=Math.hypot(e,f)||1;return[e/l,f/l]};
/* a ray of black squares with a white core; w: how thick, u 0..1: how much of its life is over */
function ray(x0,y0,x1,y1,w,u,red){const l=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/l,uy=(y1-y0)/l,k0=(1-inn(u))*w,q=.16;for(const[f,c,z]of[[1.35,red?C.red:'#fff',1],[1.1,'#000',2],[.42,'#fff',3]])for(let d=0;d<l;d+=q){const a=h2(d/q|0,tick,z*9),s=k0*f*(.72+.5*a);if(s<.05)continue;const X1=x0+ux*d,Y1=y0+uy*d;o.fillStyle=c;o.fillRect(Math.round((X1-s/2)/q*2)*q/2,Math.round((Y1-s/2)/q*2)*q/2,s,s)}}
function keys(x,y,L,u,c=C.blue){const e=back(cl(u*5)),dn=u>.25&&u<.6?.08:0,fade=1-sg(u,.8,1);if(u<=0||fade<=0)return;o.save();o.globalAlpha=fade;o.translate(x,y);o.scale(e,e);let w=L.reduce((a,s)=>a+(s.length>1?1.15:.72)+.14,-.14),X0=-w/2;for(const s of L){const v=s.length>1?1.15:.72;o.fillStyle=C.ink;o.beginPath();o.roundRect(X0,-.3,v,.76,.16);o.fill();o.fillStyle='#fffdf5';o.beginPath();o.roundRect(X0,-.36+dn,v,.68,.16);o.fill();text(s,X0+v/2,-.01+dn,.38,c);X0+=v+.14}o.restore()}
function marquee(x,y,w,h,c=C.blue){o.save();o.lineWidth=.06;o.setLineDash([.2,.14]);o.lineDashOffset=-life*1.4;o.strokeStyle='#fff';o.strokeRect(x,y,w,h);o.lineDashOffset=-life*1.4+.17;o.strokeStyle=c;o.strokeRect(x,y,w,h);o.setLineDash([]);o.fillStyle='#fff';for(const i of[0,.5,1])for(const j of[0,.5,1])if(i!==.5||j!==.5){px(x+w*i,y+h*j,.18,c);px(x+w*i,y+h*j,.1,'#fff')}o.restore()}

const win=(a,x,y)=>Win.put(o,Win.dialog(a),x,y),denied=n=>({title:'ball.exe',icon:'x',small:1,text:['Access is denied.','Path not found.','This exit is in use.'][n],buttons:['OK']});
/* an arm of the slime. It rises out of the mass, bends back like a whip, comes down, lies there a moment, lets go. u 0..1, the blow falls at .55. wrap: where it goes on once it lies against something round */
const LASH=.55;function arm(x0,y0,x1,y1,u,w=34,sd=1,wrap=null){const n=34,wind=out(sg(u,0,.36)),hit=inn(sg(u,.44,LASH)),off=inn(sg(u,.76,1)),dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,ex=dx/l,ey=dy/l,side=sd%2?1:-1,nx=-ey*side,ny=ex*side,h=Math.max(l,150),Q=8,sway=Math.sin(life*5+sd)*10;
  const wx=x0+ex*l*.66+nx*(h*.62+sway),wy=y0+ey*l*.66+ny*(h*.62+sway),gx=x0+(wx-x0)*wind,gy=y0+(wy-y0)*wind;let tx=mix(gx,x1,hit),ty=mix(gy,y1,hit);tx=mix(tx,x0,off);ty=mix(ty,y0,off);const k0=(1-hit)*wind,cx=x0+ex*l*(.05+.5*hit)*(1-off)+ex*70*k0+nx*h*(.62*k0+.34*hit)*(1-off),cy=y0+ey*l*(.05+.5*hit)*(1-off)+ey*70*k0+ny*h*(.62*k0+.34*hit)*(1-off),P=[];
  for(let i=0;i<=n;i++){const v=i/n,a=(1-v)*(1-v),c=2*v*(1-v),e=v*v,m=Math.sin(v*9-life*10+sd)*5*v*(1-hit);/* the end of it curls forward before the blow */const q=v>.62?(v-.62)/.38:0,f=k0*q*q*70;P.push([a*x0+c*cx+e*tx+nx*m+ex*f-nx*f*.5,a*y0+c*cy+e*ty+ny*m+ey*f-ny*f*.5,w*(1-.62*v)])}
  if(wrap&&hit>.9&&off<.35)for(let i=1;i<=9;i++){const c=wrap(i*.052*sg(u,LASH-.02,.62)*(1-off*2.8),side);P.push([c[0],c[1],w*.38*(1-i*.07)])}
  o.fillStyle='#000';for(const[x,y,z]of P){const r=z/2;for(let a=-r;a<=r;a+=Q)for(let c=-r;c<=r;c+=Q)if(a*a+c*c<=r*r+20)o.fillRect(Math.round((x+a)/Q)*Q-Q/2,Math.round((y+c)/Q)*Q-Q/2,Q,Q)}
  /* suckers, in the white of its eye */o.fillStyle='#fff';for(let i=7;i<P.length-1;i+=3){const[x,y,z]=P[i],[a,c]=P[i+1],m=Math.hypot(a-x,c-y)||1,r=z*.2,s=z>30?8:4;if(h2(i,tick,sd)<.08)continue;o.fillRect(Math.round((x+(c-y)/m*side*r)/4)*4-s/2,Math.round((y-(a-x)/m*side*r)/4)*4-s/2,s,s)}
  o.fillStyle='#000';if(u>.44&&u<.62)for(let i=0;i<10;i++){const j=P[(h2(i,tick,sd)*n)|0];o.fillRect(Math.round((j[0]+(h2(i,tick,3)-.5)*70)/Q)*Q,Math.round((j[1]+(h2(i,tick,4)-.5)*70)/Q)*Q,Q,Q)}return P[n]}

/* ================= his circle ================= */
const sh={x:2925,y:62,r:0,R:168,on:0,ok:1,jolt:0,d:[],arms:[],next:1.4};
/* where the border is in direction a: pushed in where an arm has struck it, ringing for a while */
const rim=a=>{let r=sh.r;for(const q of sh.d){const e=Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a));r-=q.v*Math.exp(-e*e*7)}return r+Math.sin(a*5+life*2)*1.6};
const round=(e=0,n=56)=>{o.beginPath();for(let i=0;i<n;i++){const a=i/n*TAU,r=rim(a)+e;o.lineTo(sh.x+Math.cos(a)*r,sh.y+Math.sin(a)*r)}o.closePath()};
function shieldStep(dt){for(const q of sh.d){q.w+=(-520*q.v-9*q.w)*dt;q.v+=q.w*dt;q.t+=dt}sh.d=sh.d.filter(q=>q.t<1.2);sh.jolt=Math.max(0,sh.jolt-dt*1.7);
  for(const a of sh.arms){const u0=a.u;a.u+=dt/a.d;if(u0<LASH&&a.u>=LASH)struck(a)}sh.arms=sh.arms.filter(a=>a.u<1)}
const lash=(a,d=1.35)=>{const w=a+rnd(-.35,.35);sh.arms.push({a,u:0,d,x0:sh.x+Math.cos(w)*(G.hole+46),y0:sh.y+Math.sin(w)*(G.hole+46)*.96,s:(Math.random()*9)|0});fly('whoosh',{v:.35,r:.7,at:d*.42,pan:Math.cos(a)*.6})};
/* the blow: the border gives, the current jumps, the picture breaks at that place, the way it does wherever the game is damaged */
function struck(a){const X=sh.x+Math.cos(a.a)*sh.r,Y=sh.y+Math.sin(a.a)*sh.r,w=1-sh.ok;sh.d.push({a:a.a,v:0,w:620+240*w,t:0});sh.jolt=1;G.hits=(G.hits||0)+1;Scar.zap(X,Y,Math.cos(a.a),Math.sin(a.a));if(sh.ok<.7)Scar.zap(X-Math.cos(a.a)*20,Y-Math.sin(a.a)*20,-Math.cos(a.a),-Math.sin(a.a));env.wave(X,Y,6,120,3);env.wave(X,Y,6,70,1);quake(.55+.5*w);env.kick(-Math.cos(a.a)*90,-Math.sin(a.a)*90);EyE.jolt(.35+.3*w);ringAt(X,Y,150,.3,.4);spray(X,Y,14,[C.cyan,'#fff',C.blue],4,.11,6);
  fly('hit2',{v:.7,r:.75,pan:Math.cos(a.a)*.7});fly('punch',{v:.45,r:.7});fly('parry',{v:.25,r:.65+.35*sh.ok});Glitch.play('blast',{d:.09,v:.35,r:rnd(1.5,2.4)});Glitch.play('chop',{v:.2,r:2.2,at:.07});if(sh.ok<.7)fly('glass',{v:.45,r:rnd(.9,1.3)});if(w>.3&&G.hits%2)smash(.25+.2*w)}
/* which strips of the inside are lost at this moment */
const lost=j=>h2(j,tick>>1,41)<(1-sh.ok)*.34+(sh.jolt>.25&&tick%3?.3*sh.jolt:0);
function circle(){if(sh.r<4)return;const w=1-sh.ok,flick=sh.jolt>.2&&h2(tick,1,7)<.4;o.save();round();o.clip();o.fillStyle='rgba(57,92,255,'+(.07+.12*sh.jolt)+')';o.fillRect(sh.x-sh.r-9,sh.y-sh.r-9,sh.r*2+18,sh.r*2+18);
  /* honeycomb along the border; cells go red and out where the code is being taken apart */const s=15,hx=s*1.732;for(let j=-8;j<=8;j++)for(let i=-7;i<=7;i++){const x=sh.x+(i+(j&1?.5:0))*hx,y=sh.y+j*s*1.5,d=sh.r-Math.hypot(x-sh.x,y-sh.y);if(d>56||d<-12)continue;const b=h2(i,j,61),dead=b<w*.95,a=cl(1-d/60)*(.35+.5*h2(i,j,(life*3|0)));if(dead&&h2(i,j,tick>>1)>.55)continue;o.beginPath();for(let n=0;n<6;n++)o.lineTo(x+Math.cos(n*TAU/6+TAU/12)*s,y+Math.sin(n*TAU/6+TAU/12)*s);o.closePath();o.globalAlpha=dead?.9:a;if(dead||b>.8){o.fillStyle=dead?(h2(i,j,tick)>.6?C.red:'#000'):C.blue;o.globalAlpha*=dead?.75:.4;o.fill();o.globalAlpha=dead?.9:a}o.strokeStyle=dead?C.red:C.blue;o.lineWidth=2;o.stroke()}o.restore();o.globalAlpha=1;
  const n=64;for(const[c,z]of[['#0a0a0c',13],[C.blue,8],['#ffffff',3]]){o.strokeStyle=c;o.lineWidth=z;o.lineCap='butt';o.beginPath();for(let i=0;i<n;i++){if(h2(i>>1,tick>>1,71)<w*.5+(flick?.45:0))continue;const jit=sh.jolt>.1&&h2(i,tick,72)<sh.jolt*.4?(h2(i,tick,73)-.5)*34*sh.jolt:0;for(const e of[0,1.06]){const a=(i+e)/n*TAU,r=rim(a)+jit;o[e?'lineTo':'moveTo'](sh.x+Math.cos(a)*r,sh.y+Math.sin(a)*r)}}o.stroke()}
  /* current running round it */if(sh.jolt>.05||w>.35)for(let b=0;b<2+(sh.jolt*3|0);b++){if(h2(b,tick,81)>.35+sh.jolt+w*.3)continue;const a0=h2(b,tick>>1,82)*TAU,l=.5+h2(b,tick>>1,83)*.9;for(const[c,z]of[['#050507',9],[b%2?C.cyan:C.red,5],['#fff',2]]){o.strokeStyle=c;o.lineWidth=z;o.lineJoin='miter';o.beginPath();for(let i=0;i<=12;i++){const a=a0+l*i/12,r=rim(a)+(h2(i,tick,b+84)-.5)*30;o.lineTo(sh.x+Math.cos(a)*r,sh.y+Math.sin(a)*r)}o.stroke()}}}
/* keys are real solids, see key.js */
const KEYS=[[5,C.gold],[3,'#ff5c8a'],[6,'#5cf0c4'],[4,C.cyan],[8,'#fffdf5'],[0,'#ff9a2e']];
function banner(u){flat(()=>{const e=out(sg(u,0,.14)),x=inn(sg(u,.86,1)),h=Math.min(H*.62,W*.9),y=H*.46;o.save();o.translate(W/2+(1-e)*-W*1.2+x*W*1.3,y);o.transform(1,0,-.18,1,0,0);o.fillStyle=C.ink;o.fillRect(-W*1.2,-h/2-10,W*2.4,h+20);o.fillStyle=C.blue;o.fillRect(-W*1.2,-h/2,W*2.4,h);o.beginPath();o.rect(-W*1.2,-h/2,W*2.4,h);o.clip();o.fillStyle='#5b7bff';for(let i=-6;i<30;i++)o.fillRect(((i*90+life*900)%(W*2.7))-W*1.3,-h/2,34,h);
    o.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<14;i++)o.fillRect(W-((h2(i,1,5)+life*(1.4+h2(i,2,5)))%1)*W*2.4,(h2(i,3,5)-.5)*h,W*.3*h2(i,4,5),3);o.restore();
    const V=H>W,c=V?W*.17:Math.min(H*.17,W*.2),px0=W*(V?.5:.29)-(1-e)*W+x*W+u*14;o.fillStyle=C.ink;o.beginPath();o.arc(px0+6,y+c*(V?-.8:.2)+7,Math.max(0,c*1.68*back(sg(u,.05,.25))),0,7);o.fill();o.fillStyle='#fff';o.beginPath();o.arc(px0,y+c*(V?-.8:.2),Math.max(0,c*1.68*back(sg(u,.05,.25))),0,7);o.fill();mini.draw(o,px0,y+c*(V?.55:1.75),c,Rig.V('hold0',Math.floor(u*21)<5?{sq:1}:Math.floor(u*21)<8?{sq:-1}:{},{y:.18,sq:Math.floor(u*21)<5?1:Math.floor(u*21)<8?-1:0,eye:u>.62?'^':'o'}),{seed:2,tick});
    const s=out(sg(u,.12,.24)),z=Math.min(W*(V?.24:.2),H*.26);o.save();o.translate(W*(V?.5:.7)+(1-s)*W*.6+x*W-u*18,y+(V?h*.27:0));o.scale(1+.6*(1-s),1);o.textAlign='center';o.textBaseline='middle';o.font=`700 ${z}px ${F}`;o.fillStyle=C.ink;o.fillText('BLUE',6,-z*.1+7);o.fillStyle='#fff';o.fillText('BLUE',0,-z*.1);o.font=`600 ${Math.max(15,z*.24)}px ${F}`;o.fillStyle=C.gold;o.fillText(say('เพื่อนเก่าในกำแพง'),0,z*.56);o.restore()})}

/* a close-up of its eye, with its own lids */
const ec=$('canvas'),eg=ec.getContext('2d',{willReadFrequently:true});function lidEye(r,open,lx,ly){const n=64;if(ec.width!==n)ec.width=ec.height=n;if(ec.k!==tick){ec.k=tick;eg.clearRect(0,0,n,n);EyE.lids(eg,32,32,31,open,lx,ly,'#000','#fff');EyE.crisp(eg,n,n)}o.imageSmoothingEnabled=false;const z=r/31;for(let j=0;j<n;){const h=1+(h2(j,tick>>1,7)*6|0),a=h2(j,tick>>1,3),s=a>.8?Math.round((h2(j,tick>>1,5)-.5)*12)*z:0;o.drawImage(ec,0,j,n,Math.min(h,n-j),-r+s,-r+j*z,r*2,Math.min(h,n-j)*z);j+=h}}

/* ================= the scenes ================= */
const fit=(w,h)=>{const[a,b]=[W/w,H/h];return Math.min(a,b)/env.base()};
/* the slime keeps out of a circle round (x,y); everything else is its own */
/* the picture breaks for a moment, and is whole again */
const smash=(d=.35)=>{Mosh.hold(d,{force:1,clear:30});G.mo=life+d+.12};
const keep=(x,y,r)=>(X0,Y0,g)=>Math.max(Math.min(g,-90),(r-Math.hypot(X0-x,(Y0-y)*1.04))*2.4);
/* twelfths of a second since T, the only times at which Blue has a pose */
const k12=T=>Math.floor((t-T)*12+.001),L_=Rig.mirror,V=Rig.V,face=(p,d)=>d<0?L_(p):p;
/* the camera: a list of [from, x, y, width and height to be seen, how fast, 1: a cut] */
function lens(C,T=t){let i=0;while(i<C.length-1&&T>=C[i+1][0])i++;const[T1,x,y,w,h,e,c]=C[i],X=typeof x==='function'?x():x,Y=typeof y==='function'?y():y;if(c&&(G.shot!==i)&&T>=T1)env.cut(X,Y,fit(w,h));G.shot=i;G.cam=[X,Y,fit(w,h),e||4]}
/* the big eye, drawn over everything, and small ones that open in the dark */
const bigEye=(x,y,r,op,lx,ly)=>{o.save();o.translate(x,y);lidEye(r,op,lx,ly);o.restore()};
function peep(x,y,w,op,lx=0,ly=0,q=4,c='#fff'){if(op<=0)return;const h=w*.46*op;for(let j=-h;j<=h;j+=q)for(let i=-w;i<=w;i+=q){const u=Math.abs(i)/w;if(Math.abs(j)>h*(1-u**1.8))continue;const a=i-lx*w*.38,b=j-ly*h*.45;o.fillStyle=a*a+b*b<w*w*.075?'#000':c;o.fillRect(x+i,y+j,q+.6,q+.6)}}
const slab=(f,q=14)=>{o.fillStyle='#000';for(let y=0;y<H;y+=q)for(let x=0;x<W;x+=q)if(f(x+q/2,y+q/2)+(h2(x/q,y/q,tick>>1)-.5)*26<0)o.fillRect(x,y,q+.6,q+.6)};
const speed=(x,y,c,n=34,r=130,a0=0)=>{o.fillStyle=c;for(let i=0;i<n;i++){const a=(i+h2(i,tick,5)*.8)/n*TAU+a0,q=r*(1+h2(i,tick,6)*.7),l=W+H,w=.008+.02*h2(i,tick,7);o.beginPath();o.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q);o.lineTo(x+Math.cos(a-w)*l,y+Math.sin(a-w)*l);o.lineTo(x+Math.cos(a+w)*l,y+Math.sin(a+w)*l);o.fill()}};

/* 1. the last level is behind it, and nothing seems to be the matter */
const clear={len:4,in(){env.stage(M=LEVEL());for(const q of M.maze.doors)q.open=q.want=1;E={F:-900,power:0,song:0,big:1.15};EyE.lead(E);env.cut(60,-20,fit(560,400));G.n=0;env.ball.dr=0;env.wave(0,0,6,150)},f(){const b=env.ball;
  G.mood=t<2.55?['joy']:t<3.4?['shock',b.x-90,b.y-160]:['terror',b.x-200,b.y-60];lens([[0,60,-20,560,400,3],[1.6,()=>b.x,()=>b.y-50,430,310,1.4],[2.6,()=>b.x,()=>b.y-6,150,104,9,1],[3.4,()=>b.x-20,()=>b.y-10,420,300,12,1]]);
  at(.02,()=>{env.burst(0,0,18);fly('magic',{v:.5});if(k){const T=now();[0,4,7,12,16].forEach((n,i)=>{k.pluck(n,T+.1+i*.11,.2,.8);k.bell(n+12,T+.1+i*.11,.03,0)});k.pad([-12,-5,0,4],T+.1,1.5,.1,1400)}});at(.25,()=>env.shoot(.5,-1,480));at(.95,()=>env.shoot(.6,.7,380));at(1.6,()=>{env.brake();fly('horror',{v:.18,r:.55})});
  at(3.4,()=>{Glitch.play('die',{v:.5});fly('horror',{v:.8,r:.9});fly('slam',{v:.9});quake(1.3);EyE.reveal();EyE.jolt(.8);E.dark=0;G.quiet=0;E.power=.5;E.song=1;smash(.35);env.shoot(1,-.1,900)});if(t>3.4)E.F=mix(-420,-60,out(sg(t,3.4,4)))},
  top(){flat(()=>{const s=say('จบบทที่ 1');let z=Math.min(W*.15,H*.17,150);o.font=`700 ${z}px ${F}`;z=Math.round(z*Math.min(1,W*.86/o.measureText(s).width));const y=H*.25;if(!G.tt||G.tt.z!==z){const a=$('canvas'),c=a.getContext('2d');c.font=`700 ${z}px ${F}`;a.width=c.measureText(s).width+z;a.height=z*2;c.font=`700 ${z}px ${F}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#15152b';c.lineWidth=z*.24;c.strokeText(s,a.width/2,z);c.fillStyle='#ffd23f';c.fillText(s,a.width/2,z);G.tt={a,z}}const{a}=G.tt,e=back(sg(t,.15,.6)),w=a.width*e;if(e<=0)return;
    if(t<2.6){o.drawImage(a,W/2-w/2,y-a.height*e/2,w,a.height*e);const u=back(sg(t,.55,.95));if(u>0)text(say('ผ่านครบ 36 ด่าน'),W/2,y+z*.95,z*.3*u,'#eceeff');
      /* it was behind the words all along */const v=sg(t,1.75,2.55);if(v>0){const q=Math.max(5,z*.06)|0,ww=z*1.9*out(sg(v,0,.4)),hh=z*.62*v;o.fillStyle='#000';for(let j=-hh;j<hh;j+=q)for(let i=-ww;i<ww;i+=q)if(Math.abs(j)<hh*(1-(Math.abs(i)/ww)**2.4)+(h2(i|0,j|0,tick>>1)-.5)*q*2)o.fillRect(W/2+i,y+j,q+.6,q+.6);peep(W/2,y,ww*.72,cl(v*1.15-.15)*.75,0,.9*sg(v,.6,1),q)}}
    else if(t<3.4){const g=sg(t,2.75,3.4);slab((x,Y)=>x-W*.34*io(g)-Math.sin(Y*.012+life)*24)}
    else{const g=sg(t,3.4,4),c=[W*.36,H*.42],R=Math.min(W,H)*.6;slab((x,Y)=>Math.hypot((x-c[0])/1.25,Y-c[1])-R*(.7+.5*out(g)));bigEye(c[0],c[1],R*.86,1.15*back(sg(g,0,.3)),.8,.35);
      /* the words come down */for(let i=0;i<4;i++){const q=a.width/4,X0=W/2-a.width/2+i*q,Y0=y-z+H*(.9+.2*h2(i,1,3))*inn(g)+z*.2;o.save();o.translate(X0+q/2,Y0+z);o.rotate((h2(i,2,3)-.5)*1.6*g);o.drawImage(a,i*q,0,q,a.height,-q/2,-z,q,a.height);o.restore()}}})}};

/* 2. the run: every throw is a real one. When it reaches a corner, the next one is due */
const LEGS=[[b=>1,1,-.32,820],[b=>b.x>640,.22,1,840],[b=>b.y>560,1,-.3,840],[b=>b.x>1480,-.2,-1,960,1],[b=>b.y<40,1,.26,900],[b=>b.x>2160,1,-.2,1080]];
const run={len:14,in(){arms.length=0;G.end=0;G.te=99;G.leg=0;G.aim=0;G.lt=0;G.cam=null;G.mood=null;E.F=-60;E.big=1.35;E.power=.2;E.quick=9;env.brake();env.ball.x=0;env.ball.y=0;env.cut(40,0,fit(430,310))},f(dt){const b=env.ball,d=EyE.dist(b.x,b.y);G.lt+=dt;const L0=LEGS[G.leg];
  if(L0&&(L0[0](b)&&G.leg<LEGS.length||G.lt>2.2)){if(L0[4]&&!G.aim&&!calm){G.aim=.62;const l=Math.hypot(L0[1],L0[2]);G.av=[L0[1]/l,L0[2]/l,L0[3]];env.brake();fly('charge',{v:.35,r:1.6,len:.6});fly('heart',{v:1,r:1.1});arms.push({x:b.x+10,y:b.y-6,u:.12,d:1.35,s:3,fix:1})}else if(!(G.aim>0)){env.aim(null);env.shoot(L0[1],L0[2],L0[3]);fly('whoosh',{v:.5,r:rnd(.9,1.2)});G.leg++;G.lt=0;G.aim=0}}
  /* a pull on the sling, the way you do it, with an arm coming down on it */if(G.aim>0){G.aim-=dt;const u=1-G.aim/.62,e=cl(u*1.5);env.aim({dx:G.av[0]*e,dy:G.av[1]*e,p:e,f:e,v:G.av[2]*e});G.lt=0;if(G.aim<=0)G.aim=-1}
  for(const q of M.maze.doors)if(q.want&&b.x>q.x+34&&Math.abs(b.y-q.y)<q.hh){q.want=0;q.shake=1;G.dx=q;G.dt0=t;fly('slam',{v:.6,r:1.2});quake(.4);env.wave(q.x,q.y,4,130)}
  /* the door held for a moment */if(G.dx&&t>G.dt0+.42){const q=G.dx;G.dx=null;q.open=q.want=1;fly('crash',{v:.7,r:1.2});quake(.9);EyE.jolt(.3);spray(q.x,q.y,40,['#0a0a0c',M.dark[2],'#fff'],10,.2,8,-.8,.8)}
  G.mood=G.dx&&G.leg<2?['relief']:G.aim>0?['firm',b.x+G.av[0]*200,b.y+G.av[1]*200]:G.leg>5&&b.x<2700?['awe',b.x+300,b.y]:['terror',b.x-300,b.y];
  const gap=G.aim>0?120:G.leg>4?210:G.dx?170:135;if(d<1e5){const w=d-gap;E.F+=cl((w-E.F)*7,-900,2600)*dt}
  const wide=G.leg===5&&b.x<2130&&b.x>1560;if(G.aim>0){if(!G.cz){G.cz=1;env.cut(b.x+10,b.y-14,fit(250,180))}G.cam=[b.x+10,b.y-14,fit(230,165),5]}else if(wide){if(!G.cw){G.cw=1;env.cut(1500,140,fit(1500,1000));G.quiet=0}G.cam=[1640,120,fit(1700,1150),1.6]}else{if(G.cz===1||G.cw===1&&!wide){if(G.cw===1){G.cw=2;env.cut(b.x+60,b.y-20,fit(480,350))}G.cz=2}const H0=cl(Math.hypot(b.vx,b.vy)/900);G.cam=[b.x+b.vx*.02-20,b.y+b.vy*.01,fit(520-60*H0,370-40*H0),7]}
  if(b.x>2990&&!G.end){G.end=1;fly('slam',{v:1});fly('punch',{v:.8,r:.8});fly('boom',{v:.8});quake(1.6);env.wave(b.x,b.y,8,260);ringAt(b.x,b.y,240,.5);G.te=t;G.quiet=1;Foley.play('horror',{v:.2,r:.5})}
  if(G.end){G.mood=['shock',b.x+200,b.y]}if(G.end&&t>G.te+.24&&G.end===1){G.end=2;env.brake()}if(G.end===2&&t>G.te+.9){G.quiet=0;G.next=1}}};
const arms=[];function lashes(dt){const e=EyE.at,b=env.ball;for(const a of arms){a.u+=dt/a.d;arm(a.fix?a.x-150:e.x+20,a.fix?a.y-230:e.y,a.x,a.y,cl(a.u),44,a.s);if(!a.h&&a.u>LASH){a.h=1;quake(.9);fly('hit2',{v:.7,r:.7});fly('slam',{v:.5});env.wave(a.x,a.y,5,110,3);Scar.zap(a.x,a.y,-1,0)}}for(let i=arms.length;i--;)if(arms[i].u>=1)arms.splice(i,1)}

/* 3. no way left. It tries them all */
const CX=2960,CY=112;
const corner={len:4,in(){for(const q of M.maze.doors){q.want=0;q.open=0}G.hole=560;E.x=2600;E.y=-300;E.big=2.6;E.power=.12;E.open=0;E.stare=1;E.F=EyE.dist(3000,130)+200},f(dt){const b=env.ball,R=G.hole=mix(560,118,io(sg(t,1.2,3.3)));E.field=keep(mix(CX-120,CX+4,sg(t,1.2,2.6)),CY-10,R);
  lens([[0,()=>b.x-30,()=>b.y-20,330,236,14,1],[.48,()=>b.x-30,()=>b.y,300,214,14,1],[.95,()=>b.x+20,()=>b.y+10,270,192,14,1],[1.4,()=>mix(2920,2800,io(sg(t,1.4,3.2))),()=>mix(60,-90,io(sg(t,1.4,3.2))),mix(360,1500,io(sg(t,1.4,3.2))),mix(260,1050,io(sg(t,1.4,3.2))),9]]);
  at(.03,()=>env.shoot(-.7,-1,560));at(.3,()=>env.shoot(.5,1,300));at(.5,()=>env.shoot(-1,.1,560));at(.8,()=>env.shoot(1,-.1,300));at(.97,()=>env.shoot(1,.5,640));at(1.4,()=>env.brake());if(t>1.4){b.x+=(2985-b.x)*Math.min(1,dt*6);b.y+=(135-b.y)*Math.min(1,dt*6)}
  G.mood=t<1.4?['worry']:t<3.1?['fear',2700,-200]:['terror',E.x,E.y];
  [.3,.8,1.25].forEach((T,i)=>at(T,()=>{Glitch.play('chop',{v:.4,r:1.3-.2*i});fly('hit2',{v:.6,r:1.1-.2*i});quake(.4);G.w=i+1;const c=[[-66,-74],[-96,-6],[70,30]][i];G.wp=[b.x+c[0],b.y+c[1]]}));at(1.45,()=>fly('riser',{v:.6,r:.75}));at(3.0,()=>{fly('horror',{v:1});fly('boom',{v:.8});quake(1.2);EyE.jolt(.5);ringAt(E.x,E.y,460,.5);G.w=0})},
  draw(){if(G.w&&t<1.7){o.save();o.translate(...G.wp);o.scale(.72,.72);win(denied(G.w-1),0,0);o.restore()}},
  top(){if(t>2.95)flat(()=>{const S=env.scale?1:1,q=G.pos(2620,-330),a=G.pos(2720,-330);bigEye(q[0],q[1],(a[0]-q[0])*2.1,1.15*back(sg(t,2.95,3.3))*(life%3.7<.1?.15:1),.75,.8)})},
  hold:[[4,()=>[{w:'eye',s:'จ น มุ ม แ ล้ ว',m:'terror'},{w:'eye',s:'ไ ม่  มี  ใ ค ร  ห นี  อ อ ก  จ า ก  นี่  ไ ด้',m:'terror'}]]]};

/* 4. deleted, nearly */
const devour={len:5,in(){E.open=0;G.ash=[]},f(dt){const b=env.ball;b.x=2985+(calm||t>2.2&&t<2.5?0:Math.sin(life*51)*(t<2.2?.7:.35));b.y=135;const e=io(sg(t,0,3));G.hole=mix(74,30,e)+4*(G.pump||0);E.field=keep(b.x,b.y,G.hole);E.power=.02;E.x=b.x-300;E.y=b.y-260;G.pump=Math.max(0,(G.pump||0)-dt*4);
  lens([[0,()=>b.x,()=>b.y-8,mix(170,130,sg(t,0,2.2)),mix(118,90,sg(t,0,2.2)),9,1],[2.2,()=>b.x,()=>b.y-2,84,58,9,1]]);G.mood=t<1.3?['terror',b.x-20,b.y-120]:t<2.4?['terror',b.x,b.y]:['worry',b.x,b.y+30];if(t>3.1)G.mood=['relief',b.x,b.y];
  [.2,.95,1.6,2.15,2.6,3.0,3.35].forEach((T,i)=>at(T,()=>{fly('heart',{v:1.2-.06*i,r:1+.06*i,len:.9});quake(.12);G.pump=1}));at(.05,()=>{EyE.jolt(.3);Glitch.any()});
  /* its edge comes off, square by square */if(t>2.2&&t<3.6&&!calm)for(let i=0;i<2;i++){const a=rnd(-2.6,.4);G.ash.push({x:b.x+Math.cos(a)*14,y:b.y+Math.sin(a)*14,vx:rnd(4,16),vy:rnd(-26,-8),t:rnd(.7,1.4),c:Math.random()<.75?'#ffd23f':'#fff'})}
  at(3.6,()=>{G.quiet=1;Foley.stop();E.song=0;Glitch.bed(0)});at(4.35,()=>{fly('glass',{v:.35,r:1.4});fly('charge',{v:.4,r:1.7})})},
  draw(dt){for(const a of G.ash){a.t-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;if(a.t>0){o.fillStyle=a.c;o.fillRect(Math.round(a.x),Math.round(a.y),2,2)}}},
  top(){flat(()=>{const n=t<2.2?Math.round(60*io(sg(t,.15,2.1))/4)*4:Math.min(99,60+Math.round(39*out(sg(t,2.2,3.4))));if(t<3.6){const w=Math.min(W*.6,440),h=98,x=W/2-w/2,y=H*.13;o.fillStyle='#c8c6c4';o.fillRect(x,y,w,h);o.strokeStyle='#fff';o.lineWidth=3;o.strokeRect(x+1.5,y+1.5,w-3,h-3);o.fillStyle='#141e8c';o.fillRect(x+4,y+4,w-8,26);text('Deleting...',x+12,y+18,16,'#fff','left');text('ball.exe',x+14,y+46,16,'#111','left',0,600);text(n+'%',x+w-14,y+46,16,'#111','right');o.fillStyle='#fff';o.fillRect(x+13,y+62,w-26,22);o.fillStyle='#141e8c';for(let i=0;i<Math.floor(n/100*30);i++)o.fillRect(x+16+i*(w-32)/30,y+65,(w-32)/30-2,16)}
    else{o.fillStyle='#000';o.fillRect(0,0,W,H);if(t<4.4)text('99%',W/2,H/2,Math.min(W,H)*.16,'#fff');else{const l=sg(t,4.4,5),P=[[.5,-.02],[.46,.2],[.55,.42],[.47,.66],[.52,1.02]];for(const[c,z]of[[C.blue,1],['#fff',.34]]){o.strokeStyle=c;o.lineJoin='miter';o.lineWidth=(3+inn(l)*W*.5)*z;o.beginPath();P.forEach(([x,y],i)=>o.lineTo(W*(x+(h2(i,tick,3)-.5)*.012*(1-l)),H*y));o.stroke()}}}})}};

/* 5. him */
const BX=2868,GY=150,LK={y:1.0,p:.05},UP={y:-.85,p:.42};
const hold_=(ok,o={})=>{const n=ok>.9?0:ok>.55?1:ok>.42?2:3;return V('hold'+n,{lean:sh.jolt>.35?(tick&1?1:-1):n===3&&tick%5===0?1:0},o)};
const rescue={len:6,in(){G.vram=0;E.field=null;sh.r=0;sh.ok=1;sh.d=[];sh.arms=[];sh.jolt=0;E.x=2590;E.y=-150;E.big=1.7;E.hard=1;E.open=1;env.ball.x=2975;env.ball.y=135;env.brake()},f(dt){E.hard=t<.1;const e=t<.5?0:back(sg(t,.5,1.05));sh.r=sh.R*e;G.hole=t<.5?230:Math.max(180,e*sh.R+150);E.field=keep(t<.5?2900:sh.x,sh.y,G.hole);E.power=t<.5?.4:.2;G.neg=t<.06?2:t<.13?1:t<.2?3:t<.35?2:0;G.flash=t>.5&&t<.8?.5*(1-sg(t,.5,.8)):0;
  lens([[0,BX+24,96,240,172,9,1],[.5,2905,86,330,235,2.4,1],[1.6,BX,112,96,68,1.2,1],[4.6,2915,56,430,310,4,1]]);if(held)G.cam=[2905,H>W?96:114,fit(H>W?400:470,H>W?640:400),3];G.mood=t<4.7?['shock',BX,100]:t<5.4?['awe',BX,100]:['relief',BX,100];
  at(.01,()=>{fly('crash',{v:1.1});fly('punch',{v:.9,r:.7});fly('boom',{v:1,at:.05});quake(2.2);spray(BX,GY-4,70,[C.blue,C.cyan,'#fff','#0a0a0c'],11,.18,14,-Math.PI,0)});at(.5,()=>{ringAt(sh.x,sh.y,420,.9,.8);fly('blast',{v:.7,r:1.3});spray(sh.x,sh.y,60,'#000',11,.2,4);env.wave(BX,GY-20,8,330,2)});at(.95,()=>{fly('magic',{v:.6});env.wave(sh.x,sh.y,6,210)});
  /* the clicks of a head that turns */for(let i=0;i<8;i++)at(1.75+i/12,()=>fly('land',{v:.12,r:2.6+.1*i}));at(2.8,()=>{G.quiet=0;G.soft=1;fly('swing',{v:1,r:.8});fly('hit2',{v:.8,at:.12})});at(4.45,()=>fly('whoosh',{v:.7}));at(4.62,()=>lash(-2.5,.9))},
  draw(){let p,l={};if(t<.5){p=t<.09?V('backkneel',{dy:6,air:0}):V('backkneel',{sq:t<.3?1:0});l={tint:['#0a0a14',1]};if(t<.35)G.neg=G.neg||2}else if(t<1.6)p=Rig.seq([[0,'backkneel'],[4,'backkneel'],[7,['back',{dy:-2,l:[[-5,0,0],[5,0,-3]]}],'o'],[10,['back',{sq:-1}],'h'],[11,'back','h']],k12(.5));
    else if(t<2.8){const n=k12(1.7),a=Math.PI-(Math.PI-.2)*io(cl(n/8)),c=Math.PI-(Math.PI-.15)*io(cl((n-3)/9));p=V({y:a,by:c,eye:n===10?'-':n>11?'^':'o',sq:n===12?1:0,h:n>11?[[-12.5,-6.5,0],[12,n%4<2?10:5,0]]:B0})}
    else{/* it takes the blow without looking */const hit=sh.jolt>.2,n=k12(5.2);p=n<0?V({y:.9,by:.4,h:[[-13,9,0],[12.5,-6.5,0]]},hit?{sq:1,h:[[-12,7,0],[12.5,-5,0]]}:{}):V('hold0',{y:.9*(1-sg(n,0,3)),p:.1,eye:held&&life%2.6<.12?'-':'o'})}man(BX,GY,p,l)},
  top(){if(t<.5&&t>.13)flat(()=>{const q=G.pos(BX+4,104);speed(q[0],q[1],t<.35?'#fff':'#000',44,Math.min(W,H)*.34)});if(t>2.8&&t<4.55)banner((t-2.8)/1.75)},
  hold:[[6,()=>[{p:'pop',m:'relief',s:'ฉันหาทางเข้ามาตั้งนาน! นายยังอยู่ครบทุกพิกเซลใช่ไหม'}]]]};
const B0=[[-12.5,-6.5,0],[12.5,-6.5,0]];

/* 6. inside. Outside, it beats on it with everything it has. How long it will hold can be read from his knees */
let want=1;const talk={len:.6,in(){sh.ok=.97;want=.97;sh.next=.8;G.soft=1;G.li=0;G.l0=0},f(dt){sh.r=sh.R;sh.ok+=(want-sh.ok)*(1-Math.exp(-dt*3));G.hole=sh.R+150+5*Math.sin(life*1.7);E.field=keep(sh.x,sh.y,G.hole);E.power=.16+.22*(1-sh.ok);E.nerve=5*(1-sh.ok);const a=-2.45+.5*Math.sin(life*.7);E.x=sh.x+Math.cos(a)*(G.hole+78);E.y=sh.y+Math.sin(a)*(G.hole+62);E.big=1.55;const near=Talk.line&&Talk.line.near;G.cam=near?[2912,H>W?116:134,fit(H>W?300:330,H>W?480:250),2.4]:[2908,(H>W?100:114),fit(H>W?420:560,H>W?690:440),2.4];
  if(!leaving&&(sh.next-=dt)<0){sh.next=mix(.85,2.6,sh.ok)*rnd(.8,1.2);const a=rnd(-3.05,-1.35);lash(a);if(Math.random()<.9-sh.ok)lash(a+rnd(.6,1)*(a<-2.2?1:-1),1.6)}},
  draw(){const L0=Talk.line||{};if(G.li!==L0){G.li=L0;G.l0=life}const n=Math.floor((life-G.l0)*12);if(L0.holo){const x=2905,y=-6+4*Math.sin(life*2),e=back(sg(G.ht=(G.ht||0)+G.dt,.1,.45));o.save();o.translate(x,y);o.scale(e,e);o.fillStyle='rgba(57,92,255,.94)';o.fillRect(-52,-36,104,72);for(let i=0;i<6;i++)rect(-52,-36+((i*13+life*16)%72),104,2,'rgba(127,216,255,.55)');Key.draw(o,0,1,29,5,{yaw:life*1.6,pit:.35*Math.sin(life*1.1),rol:.3,face:C.gold});o.restore();o.strokeStyle=C.cyan;o.lineWidth=2;o.beginPath();o.moveTo(BX+31,88);o.lineTo(x-50,y+36);o.moveTo(BX+31,88);o.lineTo(x+50,y+36);o.stroke()}else G.ht=0;
    /* he looks at what is being talked about; the eyes are there first, the head a pose later */const m=L0.b||'ball',to={ball:LK,eye:UP,front:{y:.15,p:0}}[m==='tilt'||m==='brave'||m==='holo'?'ball':m]||LK,fr=G.was||LK,u=sg(n,0,4);if(u>=1)G.was=to;const y=mix(fr.y,to.y,io(u)),p=mix(fr.p,to.p,io(u)),bl=n%31===20||n%31===21;
    const x=m==='tilt'?{r:.42*sg(n,2,5),h:[[-12.5,10,0],[12.5,-6.5,0]]}:m==='holo'?{h:[[-12.5,10,0],[13,2+(n>>2&1),4]]}:m==='brave'?(n<5?{}:{eye:'^',dy:0,sq:n<7?-1:0,l:B0L,h:[[-12.5,10,0],[12.5,(n%6<3?10:5),0]]}):{};man(BX,GY,hold_(sh.ok,{y,p,by:0,eye:bl?'-':sh.jolt>.75&&sh.ok<.6?'x':'o',...x}),{slip:sh.jolt>.7&&sh.ok<.6?.2:0})},
  hold:[[.6,()=>[
    {p:'look',m:'awe',b:'ball',s:'วงนี้คืออาณาเขตของฉัน บั๊กทุกชนิดเข้ามาไม่ได้'},
    {p:'look',m:'curious',b:'tilt',near:1,s:'นายหายใจก่อนก็ได้ ถามมาเลย',ask:['มันจะอยู่ได้นานแค่ไหน','นายทำแบบนี้ได้ยังไง'],re:['ถ้ามันหยุดทุบ ก็อีกนานเลย แต่ดูท่ามันจะไม่หยุดนะ','อยู่ในกำแพงมานาน ก๊อป วาง ย้อนกลับ ฉันทำได้หมดแหละ'],m2:['worry','awe']},
    {p:'scared',m:'fear',b:'eye',s:'อึก... มันเริ่มแกะโค้ดของวงนี้ออกแล้ว',fx(){want=.62;fly('glass',{v:.8});Glitch.any();quake(.9);lash(-2.3,.8);lash(-1.4,1)}},
    {w:'eye',p:'scared',m:'terror',b:'eye',s:'ไ ฟ ล์  นี้  เ ป็ น  ข อ ง  ข้ า',fx(){want=.5;fly('horror',{v:.7,r:.9});quake(1);EyE.jolt(.5);lash(-2.7,.7);lash(-1.6,.8);lash(-1.3,.9)}},
    {p:'point',m:'curious',holo:1,b:'holo',s:'ฟังนะ ข้างหน้ามีที่ที่มันตามเข้าไปไม่ได้ ชื่อว่า ปริศนาของกุญแจ',fx(){want=.48;fly('magic',{v:.6,r:1.2})}},
    {p:'fight',m:'worry',b:'ball',s:'ฉันจะถ่วงมันไว้ตรงนี้ นายต้องไปคนเดียว',fx(){want=.38;fly('glass',{v:.6,r:.85});lash(-2,.8)}},
    {p:'wave',m:'brave',b:'brave',near:1,s:'ไม่ต้องทำหน้าแบบนั้น ฉันไม่ได้ลบกันง่าย ๆ หรอก'}]]]};
const B0L=[[-4,0,0],[4,0,0]];

/* 7. goodbye */
const HIT7=4.55,KX=2925;
const send={len:8,in(){sh.next=99;G.soft=0;sh.ok=.38;sh.arms=[]},f(dt){const b=env.ball,ex=M.maze.exit;ex.x=2972;ex.y=18;sh.r=t<6.4?sh.R:0;if(t>1.8&&t<3.6)sh.jolt=0;const br=sg(t,6.5,7.6);G.hole=t<6.4?sh.R+150:mix(330,215,br);E.field=t<6.4?keep(sh.x,sh.y,G.hole):keep(2900,60,G.hole);E.power=t<1.8?.25:t<6.4?.06:.25;E.song=t>1.8&&t<3.6?.1:1;const a=-2.3+.3*Math.sin(life);E.x=mix(sh.x+Math.cos(a)*(sh.R+220),2640,br);E.y=mix(sh.y+Math.sin(a)*(sh.R+200),40,br);E.big=1.7;G.quiet=t>1.8&&t<3.6||t>6.9;
  lens([[0,2915,60,360,260,4,1],[1.8,2946,122,118,84,1,1],[3.6,2920,96,330,236,5,1],[4.75,2950,60,300,215,6],[5.35,BX+60,60,fit7(0),fit7(1),9,1],[6.4,2890,66,380,272,1.6,1]]);
  G.neg=t>HIT7&&t<HIT7+.07?2:0;G.flash=t>6.4&&t<6.65?.5*(1-sg(t,6.4,6.65)):0;ex.s=.46*(t<5.35?back(sg(t,1.0,1.4)):0);G.mood=t<1.0?['worry',BX,100]:t<1.8?['awe',ex.x,ex.y]:t<3.6?['fear',KX,122]:['shock',ex.x,ex.y];
  at(.15,()=>fly('swing',{v:.4,r:1.4}));at(.95,()=>{fly('magic',{v:.9});env.wave(ex.x,ex.y,8,170);env.burst(ex.x,ex.y,18)});at(1.2,()=>lash(-2.4,.8));at(1.82,()=>{if(k){k.bell(12,now()+.7,.07,0);k.pad([-12,-5],now()+.1,2,.05,700)}});at(2.75,()=>fly('land',{v:.18,r:2.2}));
  at(3.95,()=>fly('swing',{v:.7,r:.9}));at(4.3,()=>fly('whoosh',{v:.8,r:1.2}));at(HIT7,()=>{fly('punch',{v:1,r:1.1});fly('hit1',{v:.8});quake(1);ringAt(2965,120,190,.35);spray(2962,120,24,[C.gold,'#fff',C.cyan],7,.12,6,-1.2,.2);G.s0=[b.x,b.y]});
  if(t<HIT7+.14){b.x+=(2975-b.x)*Math.min(1,dt*8);b.y+=(135-b.y)*Math.min(1,dt*8);if(t>HIT7){b.x=2975+(tick&1);b.y=133}}else if(t<5.3){/* it goes the way every ball goes: round, faster, smaller, in */const u=sg(t,HIT7+.14,5.3),A=Math.atan2(135-ex.y,2975-ex.x)-u*u*9,r=mix(117,0,inn(u))*(1+.2*Math.sin(u*Math.PI));b.x=ex.x+Math.cos(A)*r;b.y=ex.y+Math.sin(A)*r;b.dr=15*(1-.85*inn(u));b.vx=b.vy=0}else{b.dr=0;b.r=.01;b.x=ex.x;b.y=ex.y;b.tr=[]}
  at(5.25,()=>{env.burst(ex.x,ex.y,30,2,1.2);fly('magic',{v:.6,rev:1,r:1.2});env.play('win',.4,1.1)});at(6.3,()=>fly('land',{v:.4,r:.8}));
  at(6.4,()=>{fly('glass',{v:1,r:.7});fly('blast',{v:.9});quake(1.8);ringAt(sh.x,sh.y,470,.9,.8);EyE.jolt(.4);sh.arms=[];for(let i=0;i<46;i++){const a=i/46*TAU;spray(sh.x+Math.cos(a)*sh.R,sh.y+Math.sin(a)*sh.R,2,[C.cyan,'#fff',C.blue],7,.2,9,a-.6,a+.6)}})},
  draw(){const n=k12(0);let x=BX,p;
    if(t<1.8){/* one hand keeps the circle, the other draws a door */const u=io(sg(n,3,10)),ex=M.maze.exit,X=[mix(6,30,u),mix(16,9,u)];p=V('hold1',{y:1.0,p:.3,by:.25,h:[[-12.5,10,0],n<3?[12.5,10,0]:n<13?[mix(15,20,u),mix(14,3,u),4]:[13,-5,0]]});if(t<1.35){const e=u,W0=100;marquee_(ex.x-50,ex.y-50,W0*Math.max(.08,e),W0*Math.max(.08,e))}}
    else if(t<3.6){/* down to where its eyes are */const m=k12(1.8);x=KX;p=Rig.seq([[0,['kneel',{dy:-2}]],[3,['kneel',{y:1.0,p:-.05}],'o'],[8,'kneel'],[11,['kneel',{h:[[-6,-6,-11],[6,-6,11]],lean:1}],'o'],[14,['kneel',{h:[[-6,-6,-11],[6,-6,11]],lean:1,eye:'-'}],'h'],[15,['kneel',{h:[[-6,-6,-11],[6,-6,11]],lean:1}],'h'],[19,['kneel',{h:[[-6,-6,-11],[6,-6,11]],lean:1,eye:'^'}],'h']],m)}
    else if(t<5.35){/* back two steps, once round, and through */const m=k12(3.6),h=k12(HIT7);x=KX;if(m<4)x=mix(KX,2893,cl(m/4)),p=V(Rig.walk(m*2+1));else if(h<-3)x=2893,p=Rig.seq([[0,'coil'],[3,['coil',{lean:-3}]]],m-4);else if(h<0){const q=(h+4)/3;x=mix(2893,2918,cl(q));p=V({y:1.1+TAU*io(cl(q*1.05)),by:.9+TAU*io(cl(q)),sq:-1,dy:1,h:[[-13,2,3],[13,4,3]],l:[[-4,0,0],[4,3,9*cl(q)]]})}
      else{x=2920;const K9={y:1.05,by:1.15,dy:1,spin:.22,lean:-2,h:[[-7,4,-14],[7,8,-8]],l:[[-4,0,-2],[4,8,20]]};p=Rig.seq([[0,K9],[3,K9],[5,['guard',{p:.25}],'o'],[8,{y:.9,p:.35,by:.7}]],h)}}
    else if(t<6.4){const m=k12(5.35);x=BX+20;p=V({y:.35,p:.25,eye:m>5?'^':'o',h:[[-12.5,-6.5,0],[12,m%4<2?11:6,0]]})}
    else{/* alone. His shoulders come down; then he looks at it */const m=k12(6.4);x=BX+20;p=Rig.seq([[0,['back',{h:[[-13,2,0],[13,2,0]],sq:-1}]],[3,['back',{sq:1}],'h'],[5,'back','h'],[9,['back',{sq:1,h:[[-12.5,-8,0],[12.5,-8,0]]}],'h'],[10,'back','h'],[11,{y:Math.PI+.3,by:Math.PI},'e'],[14,{y:Math.PI*1.7,by:Math.PI+.3}]],m)}
    man(x,GY,p)},
  /* the last it sees of him, through the closing door */top(){if(t>=5.35&&t<6.4)flat(()=>{const q=G.pos(BX+20,118),u=sg(t,5.35,6.3),R=Math.hypot(W,H)*.62*(1-io(u)*.99)*(1-.0*u),a0=u*u*9;for(const[z,c]of[[1.32,'#0a0a0c'],[1.16,M.dark[2]],[1,'#0a0a0c']]){o.fillStyle=c;o.beginPath();o.rect(-9,-9,W+18,H+18);for(let i=8;i>=0;i--){const a=a0+i*TAU/8;o.lineTo(q[0]+Math.cos(a)*R*z*(z===1?1:1),q[1]+Math.sin(a)*R*z)}o.fill('evenodd')}if(u>=1){o.fillStyle='#0a0a0c';o.fillRect(0,0,W,H)}})}};
const fit7=i=>i?mix(170,400,sg(t,5.35,6.4)):mix(240,560,sg(t,5.35,6.4));
const marquee_=(x,y,w,h)=>{o.save();o.scale(K,K);marquee(x/K,y/K,w/K,h/K);o.restore()};

/* 8. the fight. Where everybody is, is a function of the time alone, so that he can take it back. x in the maze, h above the ground, EyE always on the left */
const EX=2320,EY=20,GR=118,SHOT=[2.45,2.95,3.45],HITS=[8.95,9.42,9.82,10.16,10.55],FAN=[[.98,.1],[.25,-.97],[.8,-.6],[-.35,-.95],[.95,.2]],SLOT=[2620,2690,2830,2900,2760],RW0=14.5,RW1=16.2;
const arc=(a,b,u,top)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)+top*4*u*(1-u)];
function fighter(T){const q=S=>Math.floor((T-S)*12+.001),st=S=>q(S)/12+S;let x=2640,h=0,p,l={},r=[];
  if(T<1.2)p=L_(V(q(0)%16<8?'guard':'guard2'));
  else if(T<2.2){const n=q(1.2);p=L_(Rig.seq([[0,'guard'],[3,'coil','o'],[5,'coil'],[6,['coil',{l:[[-4,0,-13],[4,0,5]]}]],[8,['coil',{l:[[-4,0,-9],[4,0,5]]}]],[9,['coil',{l:[[-4,0,-13],[4,0,5]]}]],[11,'coil']],n));if(n>8&&n&1)p={...p,lean:p.lean+1}}
  else if(T<4){const n=q(2.2),J=3.3,j=T-J;x=2640+Math.min(T-2.2,1.8)*200;p=Rig.run(n,{p:{y:n%9<3?-.9:1,p:0}});if(j>0&&j<.5){h=70*4*(j/.5)*(1-j/.5);p=V('tuck',{y:.9,p:-.2})}else if(j>=.5&&j<.6)p=V('land')}
  else if(T<4.2){x=3000-(T-4)*-10;p=Rig.seq([[0,['land',{y:-.6}]],[1,L_(V('coil'))]],q(4))}
  else if(T<5){const u=(T-4.2)/.8,n=q(4.2);x=mix(3000,2830,1-(1-u)**2);p=L_(V('slide',n<1?{dy:-2}:{},{h:[[-7,3+(n&1),-15],[7,-6,-12]],eye:n>2&&n<7?'O':'o'}))}
  else if(T<5.62){const n=q(5);x=mix(2830,2640,(T-5)/.62);h=Math.max(0,(T-5.16)/.46)*86;p=L_(Rig.run(n,{p:h?{spin:.3,p:.3}:{}}))}
  else if(T<6.02){const u=(T-5.62)/.4,n=q(5.62);[x,h]=arc([2640,86],[EX+GR+58,112],u,58);p=L_(Rig.seq([[0,'rise'],[2,'wind','o'],[4,'kick','h']],n))}
  else if(T<6.2){x=EX+GR+58;h=112;p=L_(V('kick',{lean:q(6.02)&1?-2:-1}))}
  else if(T<6.6){const u=(T-6.2)/.4;[x,h]=arc([EX+GR+58,112],[2640,0],u,70);p=L_(V(u<.75?'tuck':'fall',{spin:u<.75?-TAU*io(u/.75):0}))}
  else if(T<7.5){const n=q(6.6);x=n<3?2640:n<6?mix(2640,2700,(n-2)/3):2700;h=n===4?12:0;p=L_(Rig.seq([[0,'land'],[2,'guard'],[3,'rise','h'],[5,'land','h'],[6,['guard',{y:.7,p:-.5,l:[[-4,0,-4],[4,4,9]],dy:0}]],[7,['guard',{y:.7,p:-.5,l:[[-4,0,-4],[4,2,12]],dy:0}]],[8,['guard',{y:.7,p:-.5,l:[[-4,0,-4],[4,5,8]],dy:0}]],[9,['guard',{y:.7,p:-.5,l:[[-4,0,-4],[4,2,12]],dy:0}]],[10,'guard']],n))}
  else if(T<10.2){const n=q(7.5);x=n<4?mix(2700,SLOT[4],n/4):SLOT[4];p=n<4?L_(Rig.walk(9-n)):n<9?V({y:-.15,p:-.35,h:[[-7,-3+(n&1)*2,13],[7,-1-(n&1)*2,13]]}):n<11?V({y:-1.1,by:0,eye:'o'}):n<13?V({y:1.1,by:0}):T<9.9?L_(V((n>>2)&1?'guard':'guard2')):L_(V('coil'))}
  else if(T<HITS[4]){const u=(T-10.2)/(HITS[4]-10.2);[x,h]=arc([SLOT[4],0],[EX+GR+58,96],u,50);p=L_(Rig.seq([[0,'rise'],[2,'wind','o'],[4,'kick','h']],q(10.2)))}
  else if(T<11.5){const n=q(HITS[4]);x=EX+GR+58;h=96+(n>4?6:0);p=L_(V('kick',n<2?{}:{eye:'O',lean:n&1?-2:0,spin:.3+(n>4?.35:0),h:n&1?[[-9,9,-12],[9,13,-5]]:[[-12,3,-12],[11,6,-9]]}));if(n>1)l.slip=.1}
  else if(T<13.5){/* thrown: up, over, the ground, the ground again, and a long way on his face */const A=[EX+GR+58,102],u=T-11.5;if(u<.2){x=A[0]-30*u/.2;h=102+70*u/.2}else if(u<.8)[x,h]=arc([A[0]-30,172],[2760,0],(u-.2)/.6,60);else if(u<1.25)[x,h]=arc([2760,0],[2890,0],(u-.8)/.45,52);else x=mix(2890,2960,out(sg(u,1.25,1.8)));
    const v=st(11.5)+Math.floor((T-11.5)*12)/12-11.5,uu=q(11.5)/12,sp=uu<1.25?-(uu/1.25)*3.5*Math.PI:-3.5*Math.PI;p=uu<1.25?{...L_(V('hurt')),spin:sp}:L_(V('flop'));if(uu>=.8&&uu<.88||uu>=1.25&&uu<1.34)p={...p,sq:1};if(u<.35)l.slip=.3}
  else if(T<RW0){const n=q(13.5);x=2960;p=L_(V('flop',{h:[[-9,9,2],[9,n===8||n===9?16:14,2]]}))}
  else if(T<17.2){/* he has been here before */const n=q(RW1);x=SLOT[4]-10;p=n<1?L_(V('guard')):n<9?L_(V('duck',n>4&&n<7?{y:.35,p:.1}:{})):L_(Rig.seq([[0,'duck'],[2,'coil']],n-9))}
  else if(T<17.8){const u=(T-17.2)/.6;x=mix(2750,2590,u);h=112*u**1.2;p=L_(Rig.run(q(17.2),{p:{spin:.42,p:.3}}))}
  else if(T<19){const u=(T-17.8)/1.2;if(u<.55){[x,h]=[mix(2590,2470,u/.55),mix(112,400,out(u/.55))]}else{const v=(u-.55)/.45;[x,h]=[mix(2470,EX+48,v),mix(400,152,inn(v))]}const n=q(17.8);p=n<2?L_(V('rise')):n<10?{...L_(V('tuck')),spin:(n-2)/8*2*TAU*1}:L_(Rig.seq([[0,'axe'],[2,'axe'],[3,'heel','h']],n-10));for(let i=1;i<4;i++)r.push(i)}
  else if(T<19.35){x=EX+48;h=152;p=L_(V('heel',{lean:q(19)&1}))}
  else if(T<20){const u=(T-19.35)/.65;[x,h]=arc([EX+48,152],[2610,0],u,120);p=u<.8?{...L_(V('tuck')),spin:-TAU*io(u/.8)}:L_(V('fall'))}
  else{const n=q(20);x=2610;p=Rig.seq([[0,L_(V('land'))],[3,L_(V('land'))],[5,['backkneel'],'o'],[8,['back',{sq:1}],'h'],[10,'back','h']],n);if(held||n>10)p=V(p,{sq:(Math.floor(life*12)>>2)%3===0?1:0,h:[[-12.5,-7,0],[12.5,-7,0]]});if(held&&Talk.line&&!Talk.line.w)p=V(p,{y:Math.PI+1.15+.35,by:Math.PI+.2})}
  return{x,h,p,l,r}}
/* the four others. i: which, T: when → where, how, how much of him is left to see */
function other(i,T){const b=7.95+i*.14;if(T<b||T>11)return null;const q=S=>Math.floor((T-S)*12+.001),H0=HITS[i],n=q(b),x0=SLOT[i],f=FAN[i],e=[EX+f[0]*(GR+40),EY+f[1]*(GR+34)],hh=GY-e[1]-30;let x=x0,h=0,p,g=n<1?.6:0,d=-1;
  if(T<H0-.4){const w=['guard','coil',{y:0,by:0,sq:(n>>2)&1},{y:.6,by:.2,r:.3}][i];p=n<2?V({sq:-1,dy:2,h:[[-11,11,0],[11,11,0]]}):q(8.45)<0?(q(8.2)<0?V({y:[.9,-.9,.9,-.9][i],by:0,h:i===2?[[-12.5,10,0],[12.5,10,0]]:B0}):V({y:[-.9,.9,-.9,.2][i],by:0,r:i===3?.35:0})):T<H0-.65?L_(V(typeof w==='string'?w:'guard')):L_(V('coil'))}
  else if(T<H0){const u=(T-H0+.4)/.4;d=e[0]+0<x0?-1:1;[x,h]=arc([x0,0],[e[0],hh],u,70+30*i);p=Rig.seq([[0,'rise'],[2,i&1?'axe':'wind','o'],[4,i===1||i===3?'heel':'kick','h']],q(H0-.4));if(i===3)d=1;p=face(p,d)}
  else if(T<H0+.17){[x,h]=[e[0],hh];d=i===3?1:-1;p=face(V(i===1||i===3?'heel':i===2?'kick2':'kick'),d)}
  else{const u=(T-H0-.17)/.5;d=i===3?1:-1;if(u>1)return null;[x,h]=arc([e[0],hh],[e[0]+f[0]*170+(i===1?60:0),hh*.4],u,60);p={...face(V('tuck'),d),spin:-d*-4*u};g=T>10.72?1:u*u}
  if(T>10.72)g=1;return g>=1?null:{x,h,p,g,fresh:n<2}}
function duel(T){const f=fighter(T),q=o;/* EyE */let ex=EX,ey=EY,op=1.05,sy=1,red=0,look=null;const hits=[6.02,...HITS.slice(0,4)];for(const h of hits){const u=T-h;if(u>=0&&u<.5){const i=HITS.indexOf(h),d=i<0?[.95,-.3]:FAN[i];ex-=d[0]*30*Math.exp(-u*9);ey-=d[1]*26*Math.exp(-u*9);op=Math.min(op,.25+u*2.2)}}if(T>8.95&&T<10.55)op=Math.min(op,mix(.95,.5,(T-8.95)/1.6));
  if(T>1.2&&T<2.2)op=mix(1.05,.55,(T-1.2));if(T>6.8&&T<7.15)op=1.05*Math.abs(1-(T-6.8)/.175);if(T>=10.7&&T<13.4){op=1.25;red=1}if(T>13.5&&T<RW0)op=.8;if(T>=19){const u=T-19;if(u<.35){ex-=14*sg(u,.05,.2);ey+=10*sg(u,.05,.2)}else{sy=mix(1,.34,out(sg(u,.35,1)));op=Math.max(0,1-(u-.35)*4);ey+=74*out(sg(u,.35,1));ex-=24}}if(G.many)op=1.2,sy=mix(.34,1,G.many),ey=mix(EY+74,EY,G.many);
  if(T>=17.8&&T<19.35)op=T<19?1.15:.95;E.hard=1;E.x=ex;E.y=ey;E.big=T>=17.8&&T<19.35?2.5:1.8;E.open=op;E.stare=1;E.sy=sy;E.red=red;E.at={x:f.x,y:GY-f.h-30};E.look=null;E.amp=red?1.6:1;E.gaze=null;
  const dark=T>=17.8&&T<19.0;E.field=dark?()=>-95:(X0,Y0)=>{const a=Math.hypot((X0-ex)/1.14,(Y0-ey)/Math.max(.42,sy))-GR,c=X0-(EX-250)-24*Math.sin(Y0*.025),u=Y0-GY+16+Math.abs(X0-ex)*.16;return Math.min(a,c,X0<EX+190?Math.max(-u,X0-(EX+150)):9e3)};
  /* its ray: charged in sight, let go at the ground he has just left */if(T>1.3&&T<2.3)E.gaze={t:.15+(T-1.3)*1,ux:1,uy:.35,len:0,shot:0,w:1};for(const S of SHOT){const u=T-S;if(u>-.18&&u<.28){const X=2640+(S-2.2)*200-52,d=toward(ex,ey,X,GY+6);E.gaze={t:1.15+u,ux:d[0],uy:d[1],len:u>-.05?Math.hypot(X-ex,GY+6-ey):0,shot:1,w:1.25}}}
  /* its arms */const A=[];if(T>3.95&&T<5.1)A.push([ex+40,ey-10,3010,40,mix(.3,.62,sg(T,3.95,5)),70,2]);if(T>=5&&T<6.1)A.push([ex+60,ey+40,2790,146,T<5.7?.62:.62+(T-5.7)*1,56,1]);if(T>=10.58&&T<11.5)A.push([ex+30,ey+30,EX+GR+4,GY-f.h-28,mix(.5,.66,sg(T,10.58,10.75)),46,2]);if(T>=11.4&&T<12.1)A.push([ex+30,ey-10,Math.min(f.x-30,2600),GY-f.h-20,mix(.6,1,sg(T,11.5,12.1)),60,2]);if(T>13.6&&T<RW0+.01)A.push([ex+50,ey-20,2960,120,.43*out(sg(T,13.6,14.4)),76,1]);if(T>=RW1-.02&&T<17.25&&!rew)A.push([ex+40,ey-30,2960,52,T<16.5?mix(.36,.56,sg(T,RW1,16.42)):mix(.56,.72,sg(T,16.5,17.2)),70,2]);if(T>=17.2&&T<17.95)A.push([ex+50,ey+20,2780,140,mix(.62,.8,sg(T,17.6,17.95)),60,1]);
  for(const a of A)arm(...a);
  for(let i=0;i<4;i++){const c=other(i,T);if(c)man(c.x,GY-c.h,c.p,{gone:c.g,tint:c.fresh?[C.cyan,.9]:undefined})}
  /* what is left behind him where he was a moment ago */const fast=(T>5.6&&T<6.02)||(T>10.2&&T<HITS[4])||(T>17.8&&T<19)||(T>11.7&&T<12.7);if(fast&&!calm)for(let i=3;i>0;i--){const g=fighter(T-i/12);man(g.x,GY-g.h,g.p,{gone:.25+i*.2,tint:[C.cyan,.7]})}
  man(f.x,GY-f.h,f.p,f.l);if(T>19.5){if(!G.hurt0&&!rew){G.hurt0=1}}G.bp=[f.x,GY-f.h-14];return f}
/* two pairs of eyes across a cut */
function standoff(u){const c0=W/2,m=H*.5,sl0=H*.1*(1-2*u*.2),bl=u>.55&&u<.66;for(const s of[0,1]){o.save();o.beginPath();if(s){o.moveTo(0,m+sl0);o.lineTo(W,m-sl0);o.lineTo(W,H);o.lineTo(0,H)}else{o.moveTo(0,0);o.lineTo(W,0);o.lineTo(W,m-sl0-6);o.lineTo(0,m+sl0-6)}o.clip();const e=out(sg(u,s*.18,.3+s*.18));o.fillStyle=s?C.blue:'#000';o.fillRect(0,0,W,H);
    if(s){const R=Math.min(W*.62,H*.62),x=c0+(1-e)*W*.8-u*24;mini.draw(o,x,m+H*.27+R*1.6,R,V({y:-.75+.0*u,p:.08,eye:bl?'-':'o',h:[null,null]}),{seed:1,tick});o.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<10;i++)o.fillRect(W-((h2(i,1,2)+life*2)%1)*W*1.5,m+h2(i,2,2)*H*.5,W*.25,3)}
    else{const r=Math.min(W*.42,H*.4);bigEye(c0-(1-e)*W*.8+u*24,m*.52,r,bl?.2:.62,.6,.4)}o.restore()}o.strokeStyle='#fff';o.lineWidth=6;o.beginPath();o.moveTo(0,m+sl0-3);o.lineTo(W,m-sl0-3);o.stroke()}
const fight={len:21,in(){G.T=0;sh.r=0;sh.arms=[];G.many=0;G.soft=0;G.quiet=0;bits=[];const b=env.ball;b.dr=0;b.r=.01;b.x=0;b.y=0;b.tr=[];M.maze.exit.s=0;E.nerve=2;E.song=1},f(dt){let T=t;rew=t>=RW0&&t<RW1;G.rew=rew?1:0;if(rew)T=13.6-(t-RW0)/(RW1-RW0)*3.3;G.T=T;const f=fighter(T);
  E.power=T<1.2?.2:T>11.4&&T<11.9?.6:T>19&&T<19.3?.5:.05;E.song=rew||t>13.5&&t<RW1?0:t>17.8&&t<19?.1:t>19.6?0:1;G.quiet=t>10.62&&t<11.5||t>13.3&&t<RW1||t>17.8&&t<19||t>19.6;
  G.neg=0;for(const h of[6.02,...HITS.slice(0,4)])if(!rew&&t>=h&&t<h+.05)G.neg=1;if(t>=11.5&&t<11.56)G.neg=2;if(t>=19&&t<19.35)G.neg=t<19.07?2:t<19.14?1:t<19.2?3:2;G.flash=t>19.35&&t<19.8?.9*(1-sg(t,19.35,19.8)):t>=RW1&&t<RW1+.2?.5*(1-sg(t,RW1,RW1+.2)):0;
  const X=()=>f.x,Y=()=>GY-f.h-30;lens([[0,2520,40,620,440,4,1],[1.2,2530,40,520,370,1.2,1],[2.2,()=>f.x-70,60,400,285,8],[4,()=>f.x-24,92,215,152,6,1],[5,()=>f.x-90,()=>70-f.h*.3,400,285,7,1],[6.02,2450,30,300,214,12],[6.2,2540,50,420,300,4],[6.6,2580,60,440,314,2],[7.5,2745,82,370,262,5,1],[8.72,2480,-22,640,456,3,1],[HITS[4],()=>f.x-6,()=>GY-f.h-30,130,92,14,1],[11.5,()=>mix(2540,f.x-30,sg(t,11.6,12.3)),()=>60-f.h*.25,480,342,7,1],[13.5,2925,102,200,142,1.2,1],[RW0,2620,30,620,440,6,1],[RW1,2700,60,440,314,6,1],[17.2,()=>f.x-60,()=>90-f.h*.6,420,300,8],[17.8,()=>mix(f.x-20,2390,sg(t,18.3,18.7)),()=>mix(GY-f.h-20,-70,io(sg(t,18.35,18.8))),mix(620,380,io(sg(t,18.3,18.9))),mix(440,270,io(sg(t,18.3,18.9))),10],[19,EX+34,-8,250,178,20,1],[19.35,2470,30,480,342,5,1],[20.2,2500,56,430,306,1.2]]);if(held)G.cam=[2520,H>W?80:104,fit(H>W?420:520,H>W?640:390),2.5];
  at(.02,()=>{fly('swing',{v:.9});fly('hit1',{v:.7,at:.05})});at(1.2,()=>fly('charge',{v:.7,r:1.2}));[1.7,1.95].forEach(h=>at(h,()=>{fly('land',{v:.25,r:1.8});spray(2676,GY-3,7,['#8d877c','#fff'],2.5,.08,8,-1.2,0)}));
  SHOT.forEach((h,i)=>at(h,()=>{fly('laser',{v:.9,r:.85+.14*i});quake(.7);const x=2640+(h-2.2)*200-52;spray(x,GY-4,30,['#000','#fff',C.red],9,.16,12,-2.6,-.5);env.wave(x,GY,5,120,2)}));at(3.3,()=>fly('swing',{v:.4,r:1.3}));at(4.0,()=>fly('land',{v:.6,r:1.1}));at(4.15,()=>{fly('swing',{v:1,r:.45});fly('heart',{v:.8,r:.8})});at(4.95,()=>fly('whoosh',{v:1,r:.9}));if(t>4.25&&t<4.95&&!calm&&Math.random()<.6)spray(f.x+20,GY-2,2,['#8d877c','#fff'],3,.07,9,-1,-.1);
  at(5.62,()=>fly('whoosh',{v:.8,r:1.2}));at(6.02,()=>{fly('punch',{v:1});fly('hit1',{v:.9});quake(1.2);ringAt(EX+GR,GY-140,210,.35,.5);spray(EX+GR,GY-140,26,['#000','#fff',C.blue],9,.17)});at(6.6,()=>{fly('land',{v:.8});quake(.25)});at(7.05,()=>fly('land',{v:.3,r:1.6}));at(7.3,()=>fly('land',{v:.25,r:1.8}));
  at(7.9,()=>fly('zap',{v:.4,r:1.6}));for(let i=0;i<4;i++)at(7.95+i*.14,()=>fly('zap',{v:.4,r:1.1+i*.2,pan:(i-2)*.2}));at(8.5,()=>fly('swing',{v:.5}));
  HITS.forEach((h,i)=>{at(h-.2,()=>fly('whoosh',{v:.5,r:1.2+.08*i}));if(i<4)at(h,()=>{const a=FAN[i];fly(i&1?'punch':'hit1',{v:.85+.05*i,r:.95+.07*i,pan:a[0]*.4});fly('hit2',{v:.5,r:1.15});quake(.6+.2*i);ringAt(EX+a[0]*GR,EY+a[1]*GR,170+30*i,.35,.5);spray(EX+a[0]*GR,EY+a[1]*GR,20+6*i,['#000','#fff',C.blue],9,.18)})});
  at(HITS[4]+.02,()=>{Foley.stop();fly('land',{v:.9,r:.6})});at(10.9,()=>fly('horror',{v:.9,r:1.1}));at(11.1,()=>{fly('zap',{v:.3,r:.6});spray(2700,GY-20,40,[C.blue,C.cyan],5,.12)});at(11.5,()=>{fly('blast',{v:1});fly('swing',{v:1,r:.6});quake(1.6);EyE.jolt(.9);smash(.35)});at(12.3,()=>{fly('slam',{v:1});quake(1.3);env.wave(2760,GY,6,160,2);spray(2760,GY-4,26,[C.blue,'#8d877c','#fff'],7,.15,12,-2.8,-.3)});at(12.75,()=>{fly('slam',{v:.55,r:1.2});quake(.5);spray(2890,GY-4,12,['#8d877c','#fff'],5,.1,12,-2.6,-.5)});at(12.8,()=>fly('whoosh',{v:.3,r:.5}));at(13.7,()=>fly('riser',{v:.4,r:.7}));
  if(p<RW0&&t>=RW0){fly('zap',{v:.8,r:.8});fly('riser',{v:.9,rev:1,r:1.1});fly('blast',{v:.5,rev:1,r:1.4});fly('slam',{v:.5,rev:1,at:.5});fly('glitch',{v:.5,rev:1,at:.9})}
  at(RW1,()=>{fly('parry',{v:.6});ringAt(2750,110,200,.4)});at(16.42,()=>{fly('whoosh',{v:1.2,r:.7});fly('swing',{v:1,r:.7});quake(.8);env.wave(2960,52,5,140,2)});at(17.2,()=>fly('swing',{v:.7,r:1.2}));at(17.8,()=>{fly('whoosh',{v:1,r:.6});Foley.play('riser',{v:.35,r:1.1})});at(18.85,()=>fly('whoosh',{v:1.1,r:1.3}));
  at(19,()=>{Foley.stop();fly('punch',{v:1.2,r:.55});fly('crash',{v:1.1});fly('boom',{v:1.1,at:.04});fly('slam',{v:1,r:.6});quake(2.6);env.wave(EX,EY,9,300,3)});at(19.35,()=>{ringAt(EX,EY,640,1.2,1);fly('blast',{v:.9,r:.8});quake(1.8);EyE.jolt(.5);spray(EX+30,EY,140,['#000','#000','#fff',C.blue],14,.28,11)});at(20,()=>{fly('land',{v:.9});quake(.3)})},
  draw(){const T=G.T;duel(T);o.save();o.scale(K,K);const q=(x,y)=>[x/K,y/K];if(T>7.5&&T<9&&!rew){const[a,c]=q(2745,12);keys(a,c,['Ctrl','C'],sg(t,7.75,8.1)*.99);keys(a,c,['Ctrl','V'],sg(t,8.02,9))}if(t>RW0-.05&&t<RW1+.3){const[a,c]=q(2620,-90);keys(a,c,['Ctrl','Z'],mix(.01,.95,sg(t,RW0-.05,RW1+.3)),C.red)}if(T>7.75&&T<8.05&&!rew){const[a,c]=q(SLOT[4]-40,76);marquee(a,c,80/K,80/K)}o.restore()},
  top(){if(t<1.2)flat(()=>standoff(t/1.2));const T=t;if(!calm&&(T>=6.02&&T<6.2||T>=17.8&&T<19))flat(()=>{const q=G.pos(...G.bp);speed(q[0],q[1],T<7?'rgba(255,255,255,.8)':'rgba(255,255,255,.28)',T<7?26:16,Math.min(W,H)*(T<7?.3:.5))});if(t>=19.02&&t<19.35)flat(()=>{const q=G.pos(EX+20,EY-40);speed(q[0],q[1],tick&1?'#000':'#fff',54,Math.min(W,H)*.42)});
    if(rew)flat(()=>{o.fillStyle='#fff';const s=Math.min(W,H)*.045;for(const i of[0,1]){o.beginPath();o.moveTo(W/2-s*.1+i*s*1.05-s,H*.17);o.lineTo(W/2-s*.1+i*s*1.05,H*.17-s*.62);o.lineTo(W/2-s*.1+i*s*1.05,H*.17+s*.62);o.fill()}})},
  hold:[[21,()=>[{p:'cheer',s:'ฮึ... หมดแค่นี้เองเหรอ'}]]]};

/* 9. it was one of many. We do not get to see the end of it */
const PEEPS=Array.from({length:34},(_,i)=>[h2(i,1,90),h2(i,2,90),h2(i,3,90),h2(i,4,90)]);
const clash={len:4,in(){E.open=0;E.sy=1;E.red=0;E.gaze=null;E.power=.05;E.field=()=>-95;E.hard=1;E.x=2300;E.y=-600;rings=[];bits=[]},f(dt){const X=2600;G.bp=[X,GY-30];E.power=.05;E.song=t<1.4?.6:t<2.6?.1:1;G.quiet=t>1.35&&t<2.6||t>3.4;
  lens([[0,X,20,430,306,1,1],[1.4,X,112,122,87,1.4,1],[2.6,2560,70,360,256,6,1]]);if(held&&hi===0)G.cam=[X,48,fit(H>W?340:420,H>W?560:330),2];
  [.1,.32,.5,.66,.78].forEach((h,i)=>at(h,()=>fly('land',{v:.35,r:.6+.1*i})));at(.9,()=>{fly('horror',{v:1});fly('boom',{v:1});quake(1.6)});at(1.5,()=>{if(k)[0,7,12,16].forEach((n,i)=>k.bell(n+12,now()+i*.17,.05,0))});for(let i=0;i<5;i++)at(1.5+i/12,()=>fly('land',{v:.1,r:2.6}));at(2.62,()=>{fly('swing',{v:1,r:.8});fly('whoosh',{v:1,r:.7});fly('riser',{v:.7,r:2.2})});at(3.4,()=>{Foley.stop();fly('punch',{v:1.1,r:.75});fly('crash',{v:.7,r:1.1})})},
  draw(){/* a floor, and nothing else but eyes */o.fillStyle='#000';o.fillRect(2000,-500,1100,GY+500);o.fillStyle=M.dark[0];o.fillRect(2000,GY,1100,700);const X=2600,big=[[X-120,-6,76],[X+128,-40,58],[X-20,-120,64]];
    big.forEach(([x,y,w],i)=>peep(x,y,w,back(sg(t,.1+i*.22,.4+i*.22))*(life%3.1<.1?.1:1)*1.1,(X-x)/160,.8,4,t>2.6?C.red:'#fff'));PEEPS.forEach(([a,b,c,d],i)=>{const x=X-290+a*580,y=-190+b*300;if(big.some(q=>Math.hypot(x-q[0],y-q[1])<q[2]+16)||Math.abs(x-X)<50&&y>30)return;peep(x,y,9+c*14,back(sg(t,.7+d*.3,.95+d*.3))*((life+d*7)%4<.1?.1:1),(X-x)/200,(110-y)/160,3,t>2.6?C.red:'#bbb')});
    if(t>=1.4&&t<2.6){peep(X-45,80,13,(life%2.9<.1?.1:.95),.7,.2,1.6);peep(X+44,86,10,(life%3.7<.1?.1:.9),-.7,.1,1.6);peep(X+8,69,6,.9,-.2,.6,1.2)}
    let x=X,p;const n=k12(1.4);if(t<1.4||held&&hi===0)p=V('back',{sq:(Math.floor(life*12)>>3)%3===0?1:0});else if(t<2.6){/* over his shoulder */p=V({y:Math.PI-(Math.PI-.42)*io(cl((n-1)/7)),by:Math.PI,eye:n===9?'-':n>10?'^':'o'})}else{const m=k12(2.6);x=m<3?X:X-(m-2)*(m-2)*5.4-(m-2)*12;p=m<3?L_(V('coil')):L_(Rig.run(m));if(m>4)for(let i=3;i>0;i--){const j=m-i;man(X-(j-2)*(j-2)*5.4-(j-2)*12,GY,L_(Rig.run(j)),{gone:.3+i*.18,tint:[C.cyan,1]})}}man(x,GY,p)},
  top(){if(t>3.4)flat(()=>{o.fillStyle='#000';o.fillRect(0,0,W,H)})},
  hold:[[1.38,()=>[{w:'eye',p:'fight',s:'เ พิ่ ง เ ริ่ ม',fx(){fly('horror',{v:.8,r:.8});quake(.8)}}]],[2.58,()=>[{p:'fight',s:'ดี! กำลังสนุกเลย',fx(){fly('swing',{v:.5})}}]]]};

/* 10. the other side: a hall in the dark, and the door the next chapter is about. Drawn from nothing, in front of an empty room.
   The way in shuts behind the ball. One pixel of Blue has come along; it sits on the ball's head, leads it down the hall and goes into the lock.
   The door wakes, shows its five keys, and throws them away. Whoever wants to go on will have to find them */
const DX=900,FL=90,DY=-104,DR=148,BR_=21,IN=[150,-150],ON=7.35,OFF=9.3,SOCK=i=>-Math.PI/2+i*TAU/5;
const gon=(x,y,r,n,a=0)=>{o.beginPath();for(let i=0;i<n;i++)o.lineTo(x+Math.cos(a+i/n*TAU)*r,y+Math.sin(a+i/n*TAU)*r);o.closePath()};
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),tint=(a,b,k)=>{const p=hx(a),q=hx(b);k=cl(k);return`rgb(${p.map((v,i)=>Math.round(v+(q[i]-v)*k))})`},glow=(x,y,r,c,a)=>{if(a<=.004)return;const g=o.createRadialGradient(x,y,0,x,y,r),[R,Gg,B]=hx(c);g.addColorStop(0,`rgba(${R},${Gg},${B},${a})`);g.addColorStop(.45,`rgba(${R},${Gg},${B},${a*.32})`);g.addColorStop(1,`rgba(${R},${Gg},${B},0)`);o.fillStyle=g;o.fillRect(x-r,y-r,r*2,r*2)};
/* bits of the way in: thrown out at T, and gone by themselves */
const pop=(T,x,y,n,c,v=170,d=.7,s=7)=>{const u=(t-T)/d;if(u<=0||u>=1)return;for(let i=0;i<n;i++){const a=(i+h2(i,3,T*9|0))/n*TAU,q=v*(.45+.55*h2(i,5,T*9|0))*out(u);o.fillStyle=Array.isArray(c)?c[i%c.length]:c;gon(x+Math.cos(a)*q,y+Math.sin(a)*q+60*u*u,s*(1-u)*(.6+.6*h2(i,7,1)),3+i%4,a+u*5);o.fill()}};
/* it falls out, bounces three times, each lower than the last, and rolls to a stop. Then it follows the pixel */
const HOP=[[.85,1.36,150,205,0],[1.36,1.84,205,248,74],[1.84,2.16,248,272,28],[2.16,2.36,272,285,9]];
function where(T){const g=FL-BR_;for(const[a,b,x0,x1,h]of HOP)if(T<b){const u=sg(T,a,b);return h?[mix(x0,x1,u),g-4*h*u*(1-u)]:[mix(x0,x1,u),mix(IN[1],g,u*u)-90*u*(1-u)]}return T<5.35?[mix(285,300,out(sg(T,2.36,3))),g]:[mix(300,DX,io(sg(T,5.35,7.15))),g]}
/* how flat: along the fall while it falls, across it when it lands */
function flat_(T){let e=0;for(const[a,b,,,h]of HOP){if(T>=a&&T<b){const u=(T-a)/(b-a);e=-(h||110)/110*.2*Math.abs(h?2*u-1:u)}const u=T-b;if(u>=0)e+=[.34,.24,.12,.05][HOP.findIndex(q=>q[1]===b)]*Math.exp(-u*11)*Math.cos(u*26)}
  for(const[T0,v]of[[4.72,.13],[ON+.02,.2],[10.62,.12]]){const u=T-T0;if(u>=0)e+=v*Math.exp(-u*9)*Math.cos(u*22)}return e+.09*sg(T,5.2,5.35)*(1-sg(T,5.35,5.6))}
/* where the pixel is */
function spark(b){const head=[b.x,b.y-BR_*Math.exp(-G.fl)-5];if(t<4.7){const u=sg(t,3.35,4.7);return[mix(IN[0],head[0],io(u))+Math.sin(u*11)*26*(1-u)*Math.min(1,u*5),mix(IN[1],head[1],u**1.25)]}if(t<5.2)return head;
  const lead=[b.x+66+14*Math.sin(life*4),b.y-26-10*Math.sin(life*5.3)],hole=[DX,DY-2];if(t<6.9){const u=io(sg(t,5.2,5.6));return[mix(head[0],lead[0],u),mix(head[1],lead[1],u)-44*Math.sin(u*Math.PI)]}if(t<ON+.05){const u=inn(sg(t,6.9,ON));return[mix(lead[0],hole[0],u),mix(lead[1],hole[1],u)-46*Math.sin(u*Math.PI)]}
  if(t<9.9)return null;const u=io(sg(t,9.9,10.6));return[mix(hole[0],head[0],u)+34*Math.sin(u*Math.PI),mix(hole[1],head[1],u)]}
const NICHE=Array.from({length:14},(_,i)=>({x:i<7?DX-240-i*82:DX+240+(i-7)*82,k:i%7}));
const FAR=Array.from({length:27},(_,i)=>({x:i<7?DX-240-i*82:DX+240+(i-7)*82,k:i%7}));
function hall(){const on_=sg(t,ON,ON+.35),rest=1-.42*sg(t,OFF+.1,OFF+1),L0=on_*rest,way=back(sg(t,.35,.75))*(1-io(sg(t,2.75,3.2))),X0=-900,X1=2700;
  o.fillStyle='#0b0620';o.fillRect(X0,-1400,X1-X0,2800);
  /* light goes out from the door in steps */
  [[900,'#1b1040'],[690,'#231552'],[520,'#2e1c68'],[380,'#3b2582'],[262,'#4b319e']].forEach(([r,c],j)=>{const u=out(sg(t,ON+.02+(4-j)*.07,ON+.4+(4-j)*.07));o.fillStyle=tint('#0b0620',c,.12+.88*u*rest);gon(DX,DY,r*(.94+.06*u),40);if(u>0||j>1)o.fill()});
  /* an arcade, with the shape of a key's bow cut into each niche */
  const b=env.ball;for(const n of G.walk?FAR:NICHE){const lit=G.walk?sg(G.walk,n.x-50,n.x+20):n.x<DX?Math.max(sg(b.x,n.x-46,n.x+6)*(t>5.3?1:0),on_):sg(t,ON+.1+n.k*.05,ON+.35+n.k*.05),q=lit*rest,[sd,c]=KEYS[n.k%5];o.fillStyle=tint('#130b30','#3f2989',q);o.beginPath();o.roundRect(n.x-28,-84,56,FL+84,[28,28,0,0]);o.fill();o.fillStyle=tint('#0e0726','#22134f',q);o.beginPath();o.roundRect(n.x-21,-77,42,FL+77,[21,21,0,0]);o.fill();glow(n.x,-36,64,c,.34*q);o.lineWidth=4;o.lineJoin='round';o.strokeStyle=tint('#1d1243',c,q);gon(n.x,-36,12*(1+.25*Math.sin(Math.PI*cl(lit))),sd||24,-Math.PI/2);o.stroke()}
  /* floor */o.fillStyle=tint('#070315','#1a0f40',L0);o.fillRect(X0,FL,X1-X0,1400);o.fillStyle=tint('#1a1040','#7a58d8',Math.max(L0,.15));o.fillRect(X0,FL,X1-X0,3);
  for(let i=0;i<7;i++){const w=(DR*1.7-i*26)*(1+.05*Math.sin(life*2+i));o.fillStyle=`rgba(255,228,92,${(.2-.024*i)*L0})`;o.fillRect(DX-w/2,FL+13+i*13,w,4)}
  /* the steps it stands on, dark enough for a ball to be seen in front of them */for(let i=2;i>=0;i--){const w=112+i*44,y=FL-54+i*18;o.fillStyle=tint('#0a0519','#1f1249',Math.max(L0,.12));o.beginPath();o.roundRect(DX-w,y,w*2,FL-y+1,[8,8,0,0]);o.fill();o.fillStyle=tint('#1a1040','#6244bb',Math.max(L0,.15));o.fillRect(DX-w+7,y,w*2-14,3)}
  /* the way in */if(way>.01){glow(IN[0],IN[1],330,'#ffe45c',.3*way);for(let i=0;i<5;i++){o.fillStyle=`rgba(255,228,92,${(.17-.03*i)*way})`;const w=(190-i*32)*way;o.fillRect(190-w/2,FL+13+i*13,w,4)}for(let i=4;i>=0;i--){const k=life*.6%1;o.fillStyle=(i+Math.floor(life*.6))%2?'#ffe45c':'#1b0f3b';gon(IN[0],IN[1],((i+1-k)*12+6)*way,8,life*(i%2?.7:-.7));o.fill()}o.strokeStyle='#ffe45c';o.lineWidth=4*way;gon(IN[0],IN[1],64*way,8,life*.4);o.stroke()}
  pop(.85,...IN,14,['#ffe45c','#fff'],150);pop(3.15,...IN,10,['#ffe45c','#efe8ff'],110,.6)}
function door(){const on_=sg(t,ON,ON+.3),rest=1-.42*sg(t,OFF+.1,OFF+1),q=Math.max(.1,on_*rest),beat=t>ON?.5+.5*Math.sin(life*2.6):0,kick=t>ON?Math.exp(-(t-ON)*7)*.06:0,hit=t>OFF?Math.exp(-(t-OFF)*7)*.07:0;
  /* the bolts turn by a notch when it wakes, and by two when it locks */const turn=(back(sg(t,ON+.05,ON+.5))*1+back(sg(t,OFF-.1,OFF+.35))*2)*TAU/12;
  glow(DX,DY,DR*2.1,'#ffe45c',.26*on_*rest);o.save();o.translate(DX,DY);o.scale(1+kick+hit,1+kick+hit);
  const disc=(r,c)=>{o.fillStyle=c;o.beginPath();o.arc(0,0,r,0,TAU);o.fill()};disc(DR+8,tint('#090418','#170b3a',q));disc(DR,tint('#1c1238','#ffd23f',q));disc(DR-7,tint('#170e30','#e2a21c',q));disc(DR-24,tint('#1c1238','#ffd23f',q));disc(DR-28,tint('#0f0828','#2b1a63',q));
  for(let i=0;i<12;i++){const a=turn+i/12*TAU,x=Math.cos(a)*(DR-15.5),y=Math.sin(a)*(DR-15.5);o.fillStyle=tint('#0f0828','#7a4c08',q);gon(x,y,7,6,a);o.fill();o.fillStyle=tint('#241848','#fff0a8',q);gon(x,y-1.5,4.6,6,a);o.fill()}
  /* spokes from the lock to the five places */o.lineWidth=9;o.lineCap='round';for(let i=0;i<5;i++){const a=SOCK(i),u=out(sg(t,ON+.12+i*.13,ON+.34+i*.13));o.strokeStyle=tint('#150c33','#3d2787',q);o.beginPath();o.moveTo(Math.cos(a)*30,Math.sin(a)*30);o.lineTo(Math.cos(a)*62,Math.sin(a)*62);o.stroke();if(u>0){o.strokeStyle=tint('#3d2787',KEYS[i][1],rest);o.lineWidth=4;o.beginPath();o.moveTo(Math.cos(a)*34,Math.sin(a)*34);o.lineTo(Math.cos(a)*(34+28*u),Math.sin(a)*(34+28*u));o.stroke();o.lineWidth=9}}
  for(let i=0;i<5;i++){const a=SOCK(i),x=Math.cos(a)*84,y=Math.sin(a)*84,[n,c]=KEYS[i],u=sg(t,ON+.3+i*.13,ON+.5+i*.13),z=1+.22*Math.sin(Math.PI*u),gone=sg(t,OFF+i*.07,OFF+.25+i*.07);o.fillStyle=tint('#0b0520','#130935',q);gon(x,y,25*z,n||28,-Math.PI/2);o.fill();o.lineJoin='round';o.lineWidth=4;o.strokeStyle=tint('#20143f',c,u*(1-gone*(.25+.25*beat)));gon(x,y,25*z,n||28,-Math.PI/2);o.stroke()}
  /* the lock */disc(33,tint('#1c1238','#ffd23f',q));disc(28,tint('#0f0828','#1b0f3b',q));const hot=on_*(1-sg(t,OFF,OFF+.5)*.72);if(hot>0)glow(0,0,60,'#7fd8ff',.55*hot);o.fillStyle=tint('#05020e','#cfeeff',hot);o.beginPath();o.arc(0,-6,8,0,TAU);o.fill();o.beginPath();o.moveTo(-4.5,-3);o.lineTo(4.5,-3);o.lineTo(8,15);o.lineTo(-8,15);o.closePath();o.fill();o.restore()}
/* they come up out of the door, look about, are wound round it, and let go */
function fiveKeys(){const Q=[];for(let i=0;i<5;i++){const a0=SOCK(i),u=back(sg(t,ON+.38+i*.13,ON+.8+i*.13));if(u<=0)continue;const w=sg(t,OFF-.55,OFF),v=(t-OFF-i*.07)/.62,a=a0+inn(w)*TAU*.5+Math.max(0,Math.min(1,v))*.7,fl=v>0?inn(Math.min(1,v)*.62+.38)-.055:0;if(v>=1)continue;const r=84+20*u*(1-w)-22*w*(1-w)+fl*900,x=DX+Math.cos(a)*r,y=DY+Math.sin(a)*r+3*Math.sin(life*2.4+i*1.7)*(1-w);Q.push({i,x,y,a,v,r,s:u*(25+4*w)*(1+fl*2.2),yaw:life*1.5+i+inn(w)*9+Math.max(0,v)*8})}
  for(const q of Q){const[n,c]=KEYS[q.i];if(q.v>0){const l=Math.min(q.r-60,230),ux=Math.cos(q.a-.25),uy=Math.sin(q.a-.25),z=q.s*.55,g=o.createLinearGradient(q.x,q.y,q.x-ux*l,q.y-uy*l),k=hx(c);g.addColorStop(0,`rgba(${k},.75)`);g.addColorStop(1,`rgba(${k},0)`);o.fillStyle=g;o.beginPath();o.moveTo(q.x-uy*z,q.y+ux*z);o.lineTo(q.x-ux*l,q.y-uy*l);o.lineTo(q.x+uy*z,q.y-ux*z);o.fill()}else glow(q.x,q.y,q.s*2,c,.28);Key.draw(o,q.x,q.y,q.s,n,{yaw:q.yaw,pit:.25*Math.sin(life*1.3+q.i),rol:.18*Math.sin(life+q.i*2),face:c})}
  KEYS.slice(0,5).forEach(([,c],i)=>pop(OFF+i*.07,DX+Math.cos(SOCK(i))*84,DY+Math.sin(SOCK(i))*84,6,c,90,.5,6))}
const last={len:12.4,in(){EyE.lead(null);bits=[];rings=[];env.stage(M=LAST());const b=env.ball;b.dr=0;b.r=.01;b.x=IN[0];b.y=IN[1];b.vx=b.vy=0;b.tr=[];M.maze.exit.s=0;M.maze.hasLock=false;G.quiet=1;G.soft=0;G.shot=-1;G.fl=0;G.sp=null},
  f(dt){const b=env.ball,q=where(t);b.x=q[0];b.y=q[1];b.vx=b.vy=0;b.r=.01;b.dr=.01;b.tr=[];b.spin=b.x/BR_;G.fl=flat_(t);G.sp=t>3.35?spark(b):null;const s=G.sp,note=(n,v=.06,pan=0)=>{if(k)k.bell(n,now(),v,pan)};
  at(.35,()=>fly('magic',{v:.5}));at(.85,()=>{fly('whoosh',{v:.6});G.mood=['shock']});HOP.forEach((h,i)=>at(h[1],()=>fly('land',{v:[.6,.42,.25,.14][i],r:[1.05,1.2,1.35,1.5][i],pan:-.25})));
  at(2.45,()=>{G.mood=['worry',...IN]});at(2.75,()=>fly('magic',{v:.45,rev:1,r:.85}));at(3.15,()=>fly('land',{v:.25,r:.7}));
  at(3.35,()=>note(15,.04,-.3));at(4.7,()=>{note(22,.07);fly('land',{v:.12,r:2.4});G.mood=['curious',b.x,b.y-90]});at(5,()=>{G.mood=['joy']});at(5.2,()=>note(27,.05));
  if(s&&t>3.35&&t<4.5)G.mood=['curious',s[0],s[1]];if(s&&t>5.3&&t<ON)G.mood=['hope',s[0],s[1]];
  NICHE.slice(0,7).forEach((n,i)=>{if(n.x>300&&!G['n'+i]&&t>5.3&&b.x>n.x-46){G['n'+i]=1;note([26,24,22,19,17,15,12][i],.06,-.2)}});
  at(6.9,()=>fly('whoosh',{v:.4,r:1.5}));at(ON,()=>{G.quiet=0;G.mood=['shock',DX,DY];fly('boom',{v:.7,r:.8});fly('slam',{v:.45,r:.7});quake(.8);ringAt(DX,DY,520,.35,1);if(k)k.pad([-21,-14,-9,-2,3],now(),4,.11,1000)});at(ON+.45,()=>{G.mood=['awe',DX,DY]});
  for(let i=0;i<5;i++){at(ON+.38+i*.13,()=>{note([15,19,22,27,31][i],.08,(i-2)*.3);fly('magic',{v:.14,r:1.5+i*.12})});at(OFF+i*.07,()=>fly('whoosh',{v:.5,r:.9+i*.12,pan:Math.cos(SOCK(i))*.7}))}
  at(OFF-.55,()=>{fly('riser',{v:.35,r:1.5});G.mood=['shock',DX,DY]});at(OFF,()=>{fly('slam',{v:.6});quake(.9);ringAt(DX,DY,460,.4,.8)});at(OFF+.6,()=>{G.mood=['worry',DX,DY]});at(10.6,()=>{note(22,.07);fly('land',{v:.12,r:2.4});G.mood=['curious',b.x,b.y-90]});at(11.1,()=>{G.mood=['firm',DX,DY]});at(10.95,()=>fly('land',{v:.35,r:.8}));
  const tall=H>W;lens([[0,tall?212:235,-46,tall?290:330,410,3,1],[2.4,278,24,220,230,2.2],[5.25,()=>b.x+34,2,tall?260:320,260,6],[ON-.35,DX,-76,370,450,5],[OFF+.5,DX,FL-.3*(tall?780:610),350,tall?780:610,2.2]]);G.flash=t>ON&&t<ON+.16?.3*(1-sg(t,ON,ON+.16)):0},
  draw(){const b=env.ball;hall();door();
    for(let i=0;i<26;i++){const x=(h2(i,1,60)*1500+life*(4+6*h2(i,2,60)))%1500,y=-240+h2(i,3,60)*320+8*Math.sin(life*.8+i),a=Math.max(.05*(t<3?1:0),sg(t,ON,ON+1)*.4)*(.5+.5*Math.sin(life*1.4+i*2));o.fillStyle=`rgba(255,240,170,${a})`;gon(x,y,2.2+2*h2(i,4,60),4+i%3,life*.5+i);o.fill()}
    if(t>=.85){const up=cl((FL-BR_-b.y)/160),e=Math.exp(G.fl),r=BR_*out(sg(t,.85,1.05));glow(b.x,b.y,95,'#ffe45c',.2*(1-.6*sg(t,ON,ON+.3)));o.fillStyle=`rgba(3,1,12,${.55*(1-up)})`;o.beginPath();o.ellipse(b.x,FL+4,BR_*(1.05-.4*up)*e,4.5,0,0,TAU);o.fill();if(G.sp)glow(G.sp[0],G.sp[1],52,'#395cff',.7);env.paint(b.x,b.y+BR_*(1-1/e)*(G.fl>0?1:0),r,G.fl,0)}
    fiveKeys();const s=G.sp;if(s){o.fillStyle=C.blue;const q=8;o.fillRect(s[0]-q/2,s[1]-q/2,q,q);if(t>3.4&&t<4.6||t>5.2&&t<ON)for(let i=1;i<5;i++){const z=q*(1-i*.19);o.globalAlpha=.4-.08*i;o.fillRect(s[0]-(t<5?0:i*10)-z/2,s[1]-(t<5?i*10:-i*2)-z/2,z,z)}o.globalAlpha=1}},
  top(){if(t<.5)flat(()=>{o.fillStyle=`rgba(0,0,0,${1-io(sg(t,.1,.5))})`;o.fillRect(0,0,W,H)});if(t>10.9)title(10.9,'บทที่ 2','ปริศนาของกุญแจ')},
  hold:[[12.4,null]]};

/* 11. behind the door, twelve rooms later. The blue pixel has been carried all the way; here there is light enough to be a whole person again */
const BY=1262;
const again={len:10.6,in(){EyE.lead(null);bits=[];rings=[];env.stage(M=LAST());const b=env.ball;b.dr=0;b.r=.01;b.x=DX;b.y=DY;b.vx=b.vy=0;b.tr=[];M.maze.exit.s=0;M.maze.hasLock=false;G.quiet=0;G.shot=-1;G.fl=0;G.sp=null;G.walk=1;G.bp=[BY,FL-30]},
  f(){const b=env.ball,g=FL-BR_,J=[[1.5,2.25,DX,1085,60],[2.25,2.7,1085,1150,58],[2.7,3,1150,1178,20]];let x=DX,y=DY,e=0;
    if(t>=1.5){x=1178;y=g}for(const[a,c,x0,x1,h]of J)if(t>=a&&t<c){const u=(t-a)/(c-a);x=mix(x0,x1,u);y=(a===1.5?mix(DY,g,u*u):g)-4*h*u*(1-u)*(a===1.5?.8:1);e=-.16*Math.abs(2*u-1);break}
    J.forEach((q,i)=>{const u=t-q[1];if(u>=0)e+=[.32,.2,.1][i]*Math.exp(-u*11)*Math.cos(u*26)});const go=sg(t,6.3,9.6);if(t>5.6){/* off they go, he first */x=1178+Math.max(0,t-6.3)*118;e+=-.05*sg(t,6.3,6.6)+.12*Math.exp(-Math.max(0,t-5.75)*8)*(t>5.75?Math.cos((t-5.75)*20):0)}
    b.x=x;b.y=y;b.vx=b.vy=0;b.r=.01;b.dr=.01;b.tr=[];b.spin=x/BR_;G.fl=e;G.walk=t<6.2?1200:x+150;
    const head=[x,g-BR_*Math.exp(-e)-5];G.sp=t<1.5?null:t<3.3?[head[0]-10*sg(t,1.5,1.8)*(1-sg(t,2.9,3.2)),head[1]-6*(1-sg(t,2.9,3.2))]:t<4?(u=>[mix(head[0],BY,io(u)),mix(head[1],FL-26,io(u))-92*Math.sin(u*Math.PI)])(sg(t,3.3,4)):null;
    const s=G.sp;if(s&&t>3.2)G.mood=['curious',s[0],s[1]];
    at(.35,()=>{fly('slam',{v:.7});fly('boom',{v:.5,r:.8});quake(.9);ringAt(DX,DY,480,.4,1);if(k)k.pad([-19,-12,-7,0,5,9],now(),6,.12,1400)});at(1.5,()=>{fly('whoosh',{v:.6});env.wave(DX,DY,8,200);G.mood=['joy']});J.forEach((q,i)=>at(q[1],()=>fly('land',{v:[.6,.38,.2][i],r:[1,1.2,1.4][i]})));
    at(3.1,()=>{if(k)k.bell(22,now(),.07,0)});at(3.3,()=>fly('whoosh',{v:.4,r:1.5}));at(4,()=>{fly('magic',{v:.8});fly('land',{v:.3,r:1.6});G.mood=['shock',BY,60]});for(let i=0;i<6;i++)at(4.05+i*.13,()=>{if(k)k.bell([10,15,19,22,27,31][i],now(),.07,.2);fly('land',{v:.12,r:1.7+i*.1})});
    at(4.9,()=>{fly('parry',{v:.35,r:1.3});ringAt(BY,FL-26,170,.35);G.mood=['joy',BY,60]});at(5.7,()=>{G.mood=['joy',1500,40];fly('swing',{v:.4,r:1.4})});
    if(t>6.3)for(let i=0;i<20;i++)if(!G['w'+i]&&G.walk>1140+i*82){G['w'+i]=1;if(k&&1140+i*82>1200)k.bell([10,12,15,17,19,22,24,27][i%8],now(),.06,.2)}
    const n=k12(6.3);if(n>0&&n%3===0&&G.st!==n){G.st=n;fly('land',{v:.09,r:1.9+.2*(n%2)})}
    const V=H>W;lens([[0,DX,FL-.3*(V?780:610)+8,V?360:420,V?760:600,3,1],[1.35,()=>Math.min(1130,Math.max(DX,b.x)),0,V?330:430,V?520:360,4],[3.25,1222,38,V?230:300,V?330:220,4],[5.2,1222,62,V?250:320,V?350:236,4],[5.6,()=>Math.min(1430,Math.max(1240,b.x+40)),V?-60:-20,V?360:470,V?640:360,2]]);if(t>4.88&&t<5)G.flash=.35*(1-sg(t,4.88,5))},
  draw(){const b=env.ball,T=t;t=8.6;hall();t=T;const op=io(sg(t,.35,1.4));
    glow(DX,DY,DR*2.6,'#ffe45c',.45*op);if(op>0){for(let i=6;i>=0;i--){const q=life*.6%1,r=(i+1-q)*18+6;o.fillStyle=(i+Math.floor(life*.6))%2?'#ffe45c':'#fff6cf';gon(DX,DY,Math.min(DR-26,r),8,life*(i%2?.5:-.5));o.fill()}}
    Riddle.vaultArt(o,DX,DY,{tn:1,op,lit:[1,1,1,1,1],hot:1});
    for(let i=0;i<34;i++){const x=DX-200+(h2(i,1,60)*1900+life*(5+6*h2(i,2,60)))%1900,y=-240+h2(i,3,60)*320+8*Math.sin(life*.8+i);o.fillStyle=`rgba(255,240,170,${.4*(.5+.5*Math.sin(life*1.4+i*2))})`;gon(x,y,2.2+2*h2(i,4,60),4+i%3,life*.5+i);o.fill()}
    const sh_=(x,w,up)=>{o.fillStyle=`rgba(3,1,12,${.55*(1-up)})`;o.beginPath();o.ellipse(x,FL+4,w,4.5,0,0,TAU);o.fill()};
    if(t>=4){/* put together from the ground up, one pixel at a time */const n=k12(4),m=k12(6.3),gone=cl(1-n/10);let x=BY,p;if(n<11)p=V({eye:n<7?'-':'o',sq:n===10?-1:0});else if(t<5.6)p=n<17?V('glad',{h:[[-12.5,-6.5,0],[12,n%4<2?11:6,0]],y:-.5}):V({y:-.6,by:-.2,eye:n%31<2?'-':'o'});else if(m<0){const q=k12(5.6);p=V({y:mix(-.6,1.05,io(cl((q-1)/5))),by:mix(-.2,.9,io(cl((q-2)/5)))})}else{x=BY+Math.max(0,m)/12*118;p=Rig.run(m*.75,{A:9})}
      G.bp=[x,FL-30];glow(x,FL-24,90,'#395cff',.35*(1-gone)+.5*Math.exp(-Math.abs(t-4.9)*5));if(n>3)sh_(x,22,0);
      if(gone>0)for(let i=0;i<26;i++){const a=h2(i,1,71)*TAU,u=cl((t-4-h2(i,2,71)*.45)/.4);if(u<=0||u>=1)continue;const r=(1-u*u)*(70+60*h2(i,3,71));o.fillStyle=i%5?C.blue:C.cyan;const z=5;o.fillRect(x+Math.cos(a)*r-z/2,FL-24+Math.sin(a)*r*.8-z/2,z,z)}
      man(x,FL,p,{gone})}
    if(t>=1.5){const e=Math.exp(G.fl),up=cl((FL-BR_-b.y)/160);glow(b.x,b.y,95,'#ffe45c',.16);sh_(b.x,BR_*(1.05-.4*up)*e,up);env.paint(b.x,b.y+BR_*(1-1/e)*(G.fl>0?1:0),BR_*out(sg(t,1.5,1.7)),G.fl,0)}
    const s=G.sp;if(s){glow(s[0],s[1],52,'#395cff',.7);o.fillStyle=C.blue;const q=8;o.fillRect(s[0]-q/2,s[1]-q/2,q,q)}},
  top(){if(t<.4)flat(()=>{o.fillStyle=`rgba(0,0,0,${1-io(sg(t,.05,.4))})`;o.fillRect(0,0,W,H)});if(t>8.3)title(8.3,'จบบทที่ 2','เปิดประตูครบทุกบาน')},
  hold:[[5.5,()=>[{p:'wave',m:'joy',s:'ฉันบอกแล้วไง ว่าเดี๋ยวตามไป'},{p:'cheer',m:'joy',s:'นายเปิดมันได้จริง ๆ ด้วย!'},{p:'point',m:'hope',s:'ไปดูกันเถอะ ว่าข้างในมีอะไร'}]],[10.6,null]]};
const SCENES=[clear,run,corner,devour,rescue,talk,send,fight,clash,last,again];
/* a name in gold, and a line that types itself under it */
function title(T,a,S0){flat(()=>{const e=back(sg(t,T,T+.4)),y=H*(H>W?.18:.13),s=say(a);let f=Math.min(W*.1,H*.1,68);o.textAlign='center';o.textBaseline='middle';o.font=`700 ${f}px ${F}`;f*=Math.min(1,W*.86/o.measureText(s).width);o.save();o.translate(W/2,y);o.scale(e,e);o.font=`700 ${f}px ${F}`;o.lineJoin='round';o.strokeStyle='#15152b';o.lineWidth=f*.26;o.strokeText(s,0,0);o.fillStyle=C.gold;o.fillText(s,0,0);o.restore();
  const S=say(S0),u=back(sg(t,T+.5,T+.8));if(u>0){let q=Math.max(17,f*.46);o.font=`600 ${q}px ${F}`;q*=Math.min(1,W*.86/o.measureText(S).width);o.save();o.translate(W/2,y+f*1.12);o.scale(u,u);o.font=`600 ${q}px ${F}`;o.lineJoin='round';o.lineWidth=q*.3;o.strokeStyle='#15152b';o.strokeText(S,0,0);o.fillStyle='#fffdf5';o.fillText(S,0,0);o.restore()}})}


/* ================= waiting. The words are Blue's own drop of paint, the same as in the mazes ================= */
const speaker=()=>{const L0=Talk.line;if(L0&&L0.w==='eye')return[E.x,E.y];return si>6&&G.bp?G.bp:[BX-6,GY-16]};
function hold(h){held=h;if(h[1])Talk.start(env.ball,M.maze,()=>{if(on)release()},h[1](),{at:speaker});else{go.textContent=say(si===9?'เข้าไปข้างใน':'จบบท');go.className='go in'}}
function release(){held=null;go.className='go';hi++}
function tap(){if(!on||leaving||!held)return;if(held[1]){Talk.tap();return}if(t>=SCENES[si].len){fly('land',{v:.4,r:1.6});release();if(si>=till)finish(true)}}
box.addEventListener('pointerdown',e=>{if(!e.target.closest('.skp'))tap()});skp.onclick=()=>finish();
addEventListener('keydown',e=>{if(!on)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish()}else if((e.code==='Space'||e.code==='Enter')&&!Talk.on&&e.target!==skp){e.preventDefault();tap()}},true);

function next(){if(si>=till){finish();return}si++;t=0;p=-1;hi=0;held=null;G.next=0;G.shot=-1;env.aim(null);G.mood=null;SCENES[si].in()}
/* a..b: which scenes. cb is told whether it was watched to the end */
let till=9;
function start(e,cb,a0=0,b0=9){env=e;on=true;leaving=false;done=cb;si=a0-1;till=b0;life=0;G={dt:.016,quiet:1};bits=[];rings=[];arms.length=0;want=1;box.hidden=false;box.className='';document.body.classList.add('film');skp.textContent=say('ข้าม');go.className='go';k=null;const a=e.audio();if(a){Foley.init(a,e.out(),e.vol);const f=()=>{if(!on||k)return;k=synth(a,e.out()||a.destination,a.currentTime,0);T0=a.currentTime;k.M.gain.value=e.vol()};a.state==='running'?f():a.resume().then(f).catch(()=>{})}next()}
function finish(full){if(leaving||!on)return;leaving=true;go.className='go';box.classList.add('bye');if(k)k.M.gain.setTargetAtTime(0,env.audio().currentTime,.08);const f=done;done=null;f&&f(full===true)}
function stop(){on=leaving=false;document.body.classList.remove('film');box.hidden=true;Foley.stop();Talk.hide();EyE.lead(null);Glitch.bed(0);if(k)k.M.gain.value=0;k=null;held=null;rew=false;sh.r=0;sh.arms=[];G={}}
/* the story, before the game moves */
function step(real){if(!on)return;[W,H]=env.size;const dt=G.dt=Math.min(real,.05);life+=dt;if(G.mo&&life>G.mo){G.mo=0;Mosh.stop()}acc+=dt*12;while(acc>=1){acc--;tick++}Rig.tick=tick;G.neg=0;G.flash=0;G.rew=0;if(leaving)return;const S=SCENES[si];p=t;if(!held){const h=(S.hold||[])[hi];t+=dt;if(h&&t>=h[0]){t=h[0];hold(h)}}
  for(const r of rings)r.t+=dt;rings=rings.filter(r=>r.t<r.d);if(held&&S.live)S.live(dt);S.f(dt);E.dark=EyE.ate;shieldStep(dt);if(!held&&(t>=S.len||G.next))next()}
/* into the maze */
function world(x,b,real){o=x;D=x.canvas.width/W;if(leaving&&!SCENES[si])return;x.save();x.globalAlpha=1;const S=SCENES[si];rew=!!G.rew;for(const a of sh.arms)arm(a.x0,a.y0,sh.x+Math.cos(a.a)*(rim(a.a)+11),sh.y+Math.sin(a.a)*(rim(a.a)+11),cl(a.u),80,a.s,(e,sd)=>{const q=a.a-e*sd;return[sh.x+Math.cos(q)*(rim(q)+11),sh.y+Math.sin(q)*(rim(q)+11)]});if(arms.length)lashes(G.dt);if(sh.r>4&&si<7)circle();S.draw&&S.draw(G.dt);crumbs(rew?0:G.dt);rew=false;x.restore()}
const kc=$('canvas'),kg=kc.getContext('2d',{alpha:false});let kb=null;
/* the picture as it should be, inside the circle */
function clean(x,cv,D0,S,pos){kb=null;if(sh.r<20||si>6)return;const[a,c]=pos(sh.x,sh.y),r=(sh.r+16)*S,x0=Math.max(0,(a-r)*D0|0),y0=Math.max(0,(c-r)*D0|0),x1=Math.min(cv.width,Math.ceil((a+r)*D0)),y1=Math.min(cv.height,Math.ceil((c+r)*D0));if(x1<=x0||y1<=y0)return;const w=x1-x0,h=y1-y0;if(kc.width<w||kc.height<h){kc.width=w;kc.height=h}kg.drawImage(cv,x0,y0,w,h,0,0,w,h);kb=[x0,y0,w,h]}
function after(x,cv,D0,W0,H0,S,pos,real,col){o=x;D=D0;const Sc=SCENES[si];if(!Sc)return;G.pos=pos;
  if(G.vram>0){const[a,c]=pos(env.ball.x,env.ball.y);Vram.draw(x,cv,D0,W0,H0,real,G.vram,a,c,17*S,col)}
  if(kb){const[x0,y0,w,h]=kb,n=20*D0*Math.max(1,S)|0;x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();for(let i=0;i<56;i++){const a=i/56*TAU,r=rim(a)+7,q=pos(sh.x+Math.cos(a)*r,sh.y+Math.sin(a)*r);x.lineTo(q[0]*D0,q[1]*D0)}x.closePath();x.clip();for(let j=0;j*n<h;j++){const y=j*n,e=Math.min(n,h-y);if(lost(j)){/* this strip has slipped, or is not there at all */const m=h2(j,tick,51);if(m<.45)continue;x.imageSmoothingEnabled=false;x.drawImage(kc,0,y,w,e,x0+(h2(j,tick,52)-.5)*70*D0,y0+y,w,e);if(m>.93){x.fillStyle=['#000','#fff',C.red,C.blue][tick%4];x.fillRect(x0+h2(j,tick,53)*w,y0+y,w*.22,e*.6)}}else x.drawImage(kc,0,y,w,e,x0,y0+y,w,e)}x.restore()}
  if(Sc.top)Sc.top();post(x,cv,S,pos)}
return{start,stop,step,world,clean,after,tap,resize(){},cam:()=>leaving?G.cam:G.cam,get mood(){return G.mood||null},get on(){return on},get leaving(){return leaving},get quiet(){return!!G.quiet&&!leaving},get soft(){return!!G.soft},get dbg(){return{si,t,held:!!held,G,E,sh,bad,gl:!!gl}},jump(i,T=0){if(Talk.on)Talk.hide();release();if(!M||i===9||M.maze.exit.x<100)env.stage(M=LEVEL());for(const q of M.maze.doors)q.open=q.want=1;E={F:0,power:.5,song:1};EyE.lead(E);if(i>0)EyE.reveal();if(i===2){env.ball.x=2900;env.ball.y=100}if(i>2){env.ball.x=2975;env.ball.y=135;env.ball.vx=env.ball.vy=0}if(i>5){sh.r=sh.R}si=i-1;next();t=T;p=T;if(SCENES[si].hold&&SCENES[si].hold[0][0]<T)hi=1}}})();
