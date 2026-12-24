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
function keyRoom(){const m={sp:{},...dig([[-3,-4,21,2]]),segs:[{i:0,x:0,y:0,dx:1,dy:0,L:18,h:2,ph:2}],ents:[],doors:[gate(870,-60,210,{open:0,want:0,sides:5})],route:[],cps:[],gems:[],exit:{x:60,y:-60,s:0},start:{x:0,y:0},water:false,chase:0,core:null};dress(m);for(let i=0;i<9;i++)m.coins.push({x:300+i*44,y:60+Math.sin(i*.8)*26,x0:300+i*44,y0:60+Math.sin(i*.8)*26,got:0,i});return m}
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
const clip=(n,T,a)=>Rig.clip(n,T,a),cp=(n,a)=>clip(n,life,a);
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
  fly('hit2',{v:.7,r:.75,pan:Math.cos(a.a)*.7});fly('punch',{v:.45,r:.7});fly('parry',{v:.25,r:.65+.35*sh.ok});Glitch.play('blast',{d:.09,v:.35,r:rnd(1.5,2.4)});Glitch.play('chop',{v:.2,r:2.2,at:.07});if(sh.ok<.7)fly('glass',{v:.45,r:rnd(.9,1.3)});if(w>.3&&G.hits%2)Mosh.hold(.4+.4*w,{force:1,clear:24})}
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
    const V=H>W,c=V?W*.17:Math.min(H*.17,W*.2),px0=W*(V?.5:.29)-(1-e)*W+x*W+u*14;o.fillStyle=C.ink;o.beginPath();o.arc(px0+6,y+c*(V?-.8:.2)+7,c*1.68*back(sg(u,.05,.25)),0,7);o.fill();o.fillStyle='#fff';o.beginPath();o.arc(px0,y+c*(V?-.8:.2),c*1.68*back(sg(u,.05,.25)),0,7);o.fill();mini.draw(o,px0,y+c*(V?.55:1.75),c,clip('hold',life,{eye:'angry',ly:0,turn:.3}),{seed:2,tick});
    const s=out(sg(u,.12,.24)),z=Math.min(W*(V?.24:.2),H*.26);o.save();o.translate(W*(V?.5:.7)+(1-s)*W*.6+x*W-u*18,y+(V?h*.27:0));o.scale(1+.6*(1-s),1);o.textAlign='center';o.textBaseline='middle';o.font=`700 ${z}px ${F}`;o.fillStyle=C.ink;o.fillText('BLUE',6,-z*.1+7);o.fillStyle='#fff';o.fillText('BLUE',0,-z*.1);o.font=`600 ${Math.max(15,z*.24)}px ${F}`;o.fillStyle=C.gold;o.fillText(say('เพื่อนเก่าในกำแพง'),0,z*.56);o.restore()})}

/* a close-up of its eye, with its own lids */
const ec=$('canvas'),eg=ec.getContext('2d',{willReadFrequently:true});function lidEye(r,open,lx,ly){const n=64;if(ec.width!==n)ec.width=ec.height=n;if(ec.k!==tick){ec.k=tick;eg.clearRect(0,0,n,n);EyE.lids(eg,32,32,31,open,lx,ly,'#000','#fff');EyE.crisp(eg,n,n)}o.imageSmoothingEnabled=false;const z=r/31;for(let j=0;j<n;){const h=1+(h2(j,tick>>1,7)*6|0),a=h2(j,tick>>1,3),s=a>.8?Math.round((h2(j,tick>>1,5)-.5)*12)*z:0;o.drawImage(ec,0,j,n,Math.min(h,n-j),-r+s,-r+j*z,r*2,Math.min(h,n-j)*z);j+=h}}

/* ================= the scenes ================= */
const fit=(w,h)=>{const[a,b]=[W/w,H/h];return Math.min(a,b)/env.base()};
/* the slime keeps out of a circle round (x,y); everything else is its own */
const keep=(x,y,r)=>(X0,Y0,g)=>Math.max(Math.min(g,-90),(r-Math.hypot(X0-x,(Y0-y)*1.04))*2.4);
/* 1. the last level is behind it, and nothing seems to be the matter */
const clear={len:3.3,in(){env.stage(M=LEVEL());for(const q of M.maze.doors)q.open=q.want=1;E={F:-900,power:0,song:0,big:1.15};EyE.lead(E);env.cut(60,-20,1.7);G.cam=[90,-22,fit(620,460),3];G.mood=['joy'];G.n=0;env.ball.dr=0;env.wave(0,0,6,150)},f(){const b=env.ball;
  at(.02,()=>{env.burst(0,0,18);fly('magic',{v:.5});if(k){const T=now();[0,4,7,12,16].forEach((n,i)=>{k.pluck(n,T+.1+i*.11,.2,.8);k.bell(n+12,T+.1+i*.11,.03,0)});k.pad([-12,-5,0,4],T+.1,1.7,.1,1400)}});at(.25,()=>env.shoot(.5,-1,520));at(.95,()=>env.shoot(.8,.7,420));at(1.75,()=>{env.brake();G.mood=['shock',-300,0]});
  at(1.7,()=>{Glitch.play('die',{v:.5});fly('horror',{v:.6,r:.8});EyE.reveal();EyE.jolt(1);Mosh.hold(1.5,{force:1});E.power=.8;E.song=1;E.dark=0;G.quiet=0});if(t>1.7)E.F=mix(-420,-60,io(sg(t,1.7,3.2)));at(2.5,()=>{G.mood=['terror',-300,0];quake(1);EyE.jolt(.8);fly('riser',{v:.5})});if(t>2.4)G.cam=[30,-10,fit(700,480),4]},
  top(){const g=sg(t,1.7,2.9);flat(()=>{const s=say('จบบทที่ 1'),z=Math.min(W*.15,H*.17,150),y=H*.25;if(!G.tt||G.tt.z!==z){const a=$('canvas'),c=a.getContext('2d');c.font=`700 ${z}px ${F}`;a.width=c.measureText(s).width+z;a.height=z*2;c.font=`700 ${z}px ${F}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#15152b';c.lineWidth=z*.24;c.strokeText(s,a.width/2,z);c.fillStyle='#ffd23f';c.fillText(s,a.width/2,z);G.tt={a,z}}const{a}=G.tt,e=back(sg(t,.15,.6)),w=a.width*e,h=a.height*e*(1+.04*Math.sin(life*7));if(e<=0)return;
    /* rows slip and stay away, more and more of them */const n=26;for(let i=0;i<n;i++){const r=h2(i,tick>>1,9);if(r<g*.55||h2(i,3,9)<g*g*1.1)continue;const dx=g>0?(h2(i,tick>>1,10)-.5)*g*W*.4*(r>.75?1:.12):0;o.drawImage(a,0,i*a.height/n,a.width,a.height/n+.5,W/2-w/2+dx,y-h/2+i*h/n,w,h/n+.5)}const u=back(sg(t,.55,.95))*(1-g);if(u>0)text(say('ผ่านครบ 36 ด่าน'),W/2,y+z*.95,z*.3*u,'#eceeff')})}};

/* 2. the run: every throw is a real one. When it reaches a corner, the next one is due */
const LEGS=[[b=>1,1,-.32,940],[b=>b.x>640,.22,1,960,1],[b=>b.y>560,1,-.3,960],[b=>b.x>1480,-.2,-1,960],[b=>b.y<40,1,.26,1000,1],[b=>b.x>2160,1,-.2,1080]];
const run={len:14,in(){G.end=0;G.te=99;arms.length=0;G.leg=0;G.aim=0;G.lt=0;G.cam=null;G.mood=null;E.F=-60;E.big=1.2;E.power=.7;E.quick=9},f(dt){const b=env.ball,d=EyE.dist(b.x,b.y);G.lt+=dt;const L0=LEGS[G.leg];
  if(L0&&(L0[0](b)&&G.leg<LEGS.length||G.lt>2.2)){if(L0[4]&&!G.aim&&!calm){G.aim=.42;const l=Math.hypot(L0[1],L0[2]);G.av=[L0[1]/l,L0[2]/l,L0[3]];Glitch.play('hum',{d:.25,v:.25,r:.6})}else if(!(G.aim>0)){env.aim(null);env.shoot(L0[1],L0[2],L0[3]);fly('whoosh',{v:.5,r:rnd(.9,1.2)});G.leg++;G.lt=0;G.aim=0}}
  /* a pull on the sling, the way you do it, while the thing gains on you */if(G.aim>0){G.aim-=dt;const u=1-G.aim/.42,e=cl(u*1.6);env.aim({dx:G.av[0]*e,dy:G.av[1]*e,p:e,f:e,v:G.av[2]*e});if(G.aim<=0)G.aim=-1}
  for(const q of M.maze.doors)if(q.want&&b.x>q.x+34&&Math.abs(b.y-q.y)<q.hh){q.want=0;q.shake=1;fly('slam',{v:.6,r:1.2});quake(.4);env.wave(q.x,q.y,4,130)}
  const gap=G.aim>0?mix(230,120,1-G.aim/.42):mix(250,185,sg(t,0,4));if(d<1e5){const w=d-gap;E.F+=cl((w-E.F)*3,-900,2400)*dt}
  const near=E.F+60;at(1.0,()=>arms.push({x:0,y:0,u:0,d:.9,s:1}));at(3.0,()=>arms.push({x:0,y:0,u:0,d:.9,s:2}));at(4.6,()=>arms.push({x:0,y:0,u:0,d:.9,s:3}));if(b.x>2990&&!G.end){G.end=1;fly('slam',{v:1});fly('boom',{v:.8});quake(1.4);env.wave(b.x,b.y,8,260);ringAt(b.x,b.y,240,.5);G.te=t}
  if(G.end&&t>G.te+.28&&G.end===1){G.end=2;env.brake()}if(G.end===2&&t>G.te+.8)G.next=1}};
const arms=[];function lashes(dt){const e=EyE.at,b=env.ball;for(const a of arms){a.u+=dt/a.d;if(a.u<.5){a.x=b.x-b.vx*.05-26;a.y=b.y+(a.s%2?-26:26)}arm(e.x+20,e.y,a.x,a.y,cl(a.u),44,a.s);if(!a.h&&a.u>LASH){a.h=1;quake(.7);fly('hit2',{v:.6,r:.7});env.wave(a.x,a.y,5,110,3);Scar.zap(a.x,a.y,-1,0);Mosh.shards(W/2,H/2,4,.3)}}for(let i=arms.length;i--;)if(arms[i].u>=1)arms.splice(i,1)}

/* 3. no way left. It tries them all */
const CX=2960,CY=112;
const corner={len:4.4,in(){for(const q of M.maze.doors){q.want=0;q.open=0}G.hole=520;E.x=2560;E.y=-120;E.big=1.7;E.power=.55;E.open=0;E.stare=1;E.F=EyE.dist(3000,130)+200;G.mood=['worry']},f(dt){const b=env.ball,R=G.hole=mix(520,250,io(sg(t,.1,3.4)));E.field=keep(CX-20,CY-40,R);G.cam=[mix(2800,2830,sg(t,2,3.4)),held?40:-20,fit(mix(700,620,sg(t,2,3.4)),470),4];
  /* up, back, up again: rock, slime, rock */at(.35,()=>{env.shoot(-.75,-1,760);G.mood=null});at(.95,()=>env.shoot(.9,-.6,800));at(1.55,()=>{env.shoot(-1,.35,620)});at(2.0,()=>{env.brake();G.mood=['fear',E.x,E.y]});at(2.25,()=>env.shoot(1,.55,700));at(2.9,()=>env.brake());if(t>2.9){b.x+=(2985-b.x)*Math.min(1,dt*6);b.y+=(135-b.y)*Math.min(1,dt*6)}
  [.5,1.12,1.75].forEach((T,i)=>at(T,()=>{Glitch.play('chop',{v:.4,r:1.3-.15*i});quake(.3);G.w=i+1}));at(2.75,()=>{E.open=1.1;fly('horror',{v:.95});quake(1);EyE.jolt(1);Mosh.hold(1.4,{force:1});ringAt(E.x,E.y,360,.45);G.mood=['terror',E.x,E.y];G.w=0});at(1.9,()=>fly('riser',{v:.55,r:.9}))},
  draw(){[[2790,-215],[2640,-60],[2850,-60]].forEach(([x,y],i)=>{if((G.w||0)>i)win(denied(i),x,y)})},
  hold:[[4.4,()=>[{w:'eye',s:'จ น มุ ม แ ล้ ว',m:'terror'},{w:'eye',s:'ไ ม่ มี ใ ค ร ห นี อ อ ก จ า ก นี่ ไ ด้',m:'terror'}]]]};

/* 4. deleted, nearly */
const devour={len:5.4,in(){},f(dt){const b=env.ball,e=io(sg(t,.1,4.2)),R=G.hole=mix(250,34,e)+7*(G.pump||0);E.field=keep(mix(CX-20,b.x,e),mix(CY-40,b.y,e),R);E.x=mix(2560,b.x-128,e);E.y=mix(-120,b.y-92,e);E.big=mix(1.7,1.5,e);E.power=.55+.45*e;b.x=2985+(calm?0:Math.sin(life*51)*1.1);b.y=135;G.cam=[mix(2830,b.x-14,e),mix(-20,b.y-34,e),fit(mix(620,230,e),mix(470,190,e)),6];G.mood=t<4.4?['terror',E.x,E.y]:['fear',b.x,b.y+40];G.pump=Math.max(0,(G.pump||0)-dt*4);
  [.3,1.35,2.25,2.95,3.5,3.95,4.3].forEach((T,i)=>at(T,()=>{fly('heart',{v:1.1,r:1+.09*i,len:.9});quake(.15+.06*i);G.pump=1}));[1.1,2.0,2.8,3.4].forEach((T,i)=>at(T,()=>{Glitch.any();EyE.jolt(.6+.1*i);Mosh.hold(1,{force:1,clear:30})}));at(1.2,()=>Rot.born(3.4));at(3.6,()=>fly('riser',{v:.7,r:.8}));G.vram=t<4.5?sg(t,1.2,4)*.95:0;
  at(4.55,()=>{G.quiet=1;Foley.stop();E.song=0;Glitch.bed(0)});at(5.0,()=>{fly('magic',{v:.8,r:1.5});fly('charge',{v:.35,r:1.8})})},
  draw(){const b=env.ball;if(t>.9&&t<4.55)win({title:'Deleting...',text:'ball.exe',bar:Math.min(.94,Math.round(sg(t,.9,4.4)*16)/16),w:190},b.x-6,b.y-mix(120,62,io(sg(t,.1,4.2))))},
  top(){if(t>4.55){const u=sg(t,4.55,4.62),l=sg(t,5.0,5.4);flat(()=>{o.fillStyle=`rgba(0,0,0,${u*.95})`;o.fillRect(0,0,W,H);if(l>0){const w=2+inn(l)*W*.55;o.fillStyle=C.blue;o.fillRect(W/2-w*.9,0,w*1.8,H);o.fillStyle='#fff';o.fillRect(W/2-w/2,0,w,H)}})}}};

/* 5. him */
const BX=2868,GY=150;
const rescue={len:5,in(){G.vram=0;E.field=null;sh.r=0;sh.ok=1;sh.d=[];sh.arms=[];sh.jolt=0;E.x=2590;E.y=-150;E.big=1.7;E.hard=1;env.cut(2920,30,fit(430,330));env.ball.x=2975;env.ball.y=135;env.brake()},f(dt){E.hard=t<.1;const e=t<.12?0:back(sg(t,.12,.6));sh.r=sh.R*e;G.hole=Math.max(40,e*sh.R+150);E.field=keep(sh.x,sh.y,G.hole);E.power=.5;G.neg=t<.07?2:t<.15?1:t<.2?3:0;G.flash=t>.2?.7*(1-sg(t,.2,.5)):0;G.cam=held?[2898,H>W?88:80,fit(H>W?470:640,H>W?760:560),3]:[2895,18,fit(600,450),3];G.mood=t<.9?['shock',BX,100]:t<3.6?['awe',BX,100]:['relief',BX,100];
  at(.01,()=>{fly('crash',{v:1});fly('punch',{v:.9,r:.7});fly('boom',{v:.9,at:.05});quake(2);ringAt(BX,GY-10,460,1,.8);spray(BX,GY-4,60,[C.blue,C.cyan,'#fff','#0a0a0c'],11,.18,14,-Math.PI,0);env.wave(BX,GY-20,8,330,2);env.wave(BX,GY-20,8,200,1)});at(.14,()=>{fly('blast',{v:.6,r:1.4});spray(sh.x,sh.y,60,'#000',11,.2,4)});at(1.0,()=>{fly('parry',{v:.75});fly('magic',{v:.6});env.wave(sh.x,sh.y,6,210);G.quiet=0;G.soft=1});
  at(1.7,()=>{fly('swing',{v:1,r:.8});fly('hit2',{v:.8,at:.12});fly('laser',{v:.35,r:.6,at:.1})});at(3.7,()=>fly('whoosh',{v:.7}));at(.9,()=>env.shoot(-.1,-1,210));at(1.4,()=>env.brake());if(t>1.4){const b=env.ball;b.x+=(2975-b.x)*Math.min(1,dt*7);b.y+=(135-b.y)*Math.min(1,dt*7)}},
  draw(){man(BX,GY-(t<.02?60:0),t<.75?clip('land',t+.05):clip('hold',t-.75),{flash:t<.2?1:0})},top(){if(t>1.7&&t<3.8)banner((t-1.7)/2.1)},
  hold:[[5,()=>[{p:'pop',m:'relief',s:'ฉันหาทางเข้ามาตั้งนาน! นายยังอยู่ครบทุกพิกเซลใช่ไหม'}]]]};

/* 6. inside. Outside, it beats on it with everything it has */
let want=1;const talk={len:.6,in(){sh.ok=.97;want=.97;sh.next=.8;G.soft=1},f(dt){sh.r=sh.R;sh.ok+=(want-sh.ok)*(1-Math.exp(-dt*3));G.hole=sh.R+150+5*Math.sin(life*1.7);E.field=keep(sh.x,sh.y,G.hole);E.power=.45+.4*(1-sh.ok);E.nerve=5*(1-sh.ok);const a=-2.45+.5*Math.sin(life*.7);E.x=sh.x+Math.cos(a)*(G.hole+78);E.y=sh.y+Math.sin(a)*(G.hole+62);E.big=1.55;const up=H>W?70:62;G.cam=[2898,18+up,fit(H>W?470:640,H>W?760:560),3];G.mood=['worry',E.x,E.y];
  if(!leaving&&(sh.next-=dt)<0){sh.next=mix(.75,2.3,sh.ok)*rnd(.8,1.2);const a=rnd(-3.05,-1.35);lash(a);if(Math.random()<1.1-sh.ok)lash(a+rnd(.6,1)*(a<-2.2?1:-1),1.6)}},
  draw(){const L0=Talk.line||{};if(L0.holo){const x=2905,y=-28+4*Math.sin(life*2),e=back(sg(G.ht=(G.ht||0)+G.dt,.1,.45));o.save();o.translate(x,y);o.scale(e,e);o.fillStyle='rgba(57,92,255,.94)';o.fillRect(-52,-36,104,72);for(let i=0;i<6;i++)rect(-52,-36+((i*13+life*16)%72),104,2,'rgba(127,216,255,.55)');Key.draw(o,0,1,29,5,{yaw:life*1.6,pit:.35*Math.sin(life*1.1),rol:.3,face:C.gold});o.restore();o.strokeStyle=C.cyan;o.lineWidth=2;o.beginPath();o.moveTo(BX+28,78);o.lineTo(x-50,y+36);o.moveTo(BX+28,78);o.lineTo(x+50,y+36);o.stroke()}else G.ht=0;
    man(BX,GY,cp(L0.c||(sh.ok<.7?'strain':'hold')),{slip:sh.jolt>.5&&sh.ok<.75?.3:0})},
  hold:[[.6,()=>[
    {p:'look',m:'awe',s:'วงนี้คืออาณาเขตของฉัน บั๊กทุกชนิดเข้ามาไม่ได้'},
    {p:'look',m:'curious',s:'นายหายใจก่อนก็ได้ ถามมาเลย',ask:['มันจะอยู่ได้นานแค่ไหน','นายทำแบบนี้ได้ยังไง'],re:['ถ้ามันหยุดทุบ ก็อีกนานเลย แต่ดูท่ามันจะไม่หยุดนะ','อยู่ในกำแพงมานาน ก๊อป วาง ย้อนกลับ ฉันทำได้หมดแหละ'],m2:['worry','awe']},
    {p:'scared',m:'fear',s:'อึก... มันเริ่มแกะโค้ดของวงนี้ออกแล้ว',fx(){want=.62;fly('glass',{v:.8});Glitch.any();quake(.9);lash(-2.3,.8);lash(-1.4,1)}},
    {w:'eye',p:'scared',m:'terror',s:'ไ ฟ ล์ นี้ เ ป็ น ข อ ง ข้ า',fx(){want=.5;fly('horror',{v:.7,r:.9});quake(1);EyE.jolt(.9);lash(-2.7,.7);lash(-1.6,.8);lash(-1.3,.9)}},
    {p:'point',m:'curious',holo:1,c:'hold',s:'ฟังนะ ข้างหน้ามีที่ที่มันตามเข้าไปไม่ได้ ชื่อว่า ปริศนาของกุญแจ',fx(){fly('magic',{v:.6,r:1.2})}},
    {p:'fight',m:'worry',c:'strain',s:'ฉันจะถ่วงมันไว้ตรงนี้ นายต้องไปคนเดียว',fx(){want=.38;fly('glass',{v:.6,r:.85});lash(-2,.8)}},
    {p:'wave',m:'brave',c:'wave',s:'ไม่ต้องทำหน้าแบบนั้น ฉันไม่ได้ลบกันง่าย ๆ หรอก'}]]]};

/* 7. a door of the kind every level ends with */
const send={len:5.6,in(){sh.next=9;G.soft=0},f(dt){const b=env.ball,ex=M.maze.exit;sh.ok=mix(.38,.04,sg(t,2.4,3.3));const br=sg(t,3.4,3.7);sh.r=t<3.4?sh.R-6*sg(t,2.5,3.4):0;G.hole=t<3.4?sh.R+150:mix(260,150,out(sg(t,3.4,4.7)));E.field=keep(mix(sh.x,BX,br),sh.y,G.hole);E.power=.6+.3*br;const a=-2.3+.4*Math.sin(life);E.x=mix(sh.x+Math.cos(a)*(G.hole+70),2690,br);E.y=mix(sh.y+Math.sin(a)*(G.hole+50),-40,br);
  G.cam=t<3.5?[2905,24,fit(560,430),4]:[mix(2860,BX,sg(t,3.6,4.4)),mix(20,96,sg(t,3.6,4.4)),fit(mix(560,250,io(sg(t,3.7,4.6))),mix(430,190,io(sg(t,3.7,4.6)))),5];G.neg=0;G.flash=t>3.4&&t<3.65?.5*(1-sg(t,3.4,3.65)):0;
  at(.2,()=>fly('swing',{v:.6,r:1.3}));at(.75,()=>{fly('magic',{v:.9});fly('laser',{v:.3,r:1.6});env.wave(ex.x,ex.y,8,170);env.burst(ex.x,ex.y,22)});ex.s=.46*(t<2.55?back(sg(t,.7,1.15)):1-inn(sg(t,2.55,2.85)));
  G.mood=t<.8?['worry',BX,100]:t<1.4?['awe',ex.x,ex.y]:['fear',BX,100];at(1.0,()=>lash(-2.4,.9));at(1.8,()=>{fly('punch',{v:.9,r:1.2});fly('whoosh',{v:.9,at:.05});quake(.8);spray(2950,120,18,[C.blue,C.cyan],6,.11);env.strain(b,.6,-1.9);G.s0=[b.x,b.y]});
  /* it goes the way every ball goes: round, faster, smaller, in */if(t<1.8){b.x+=((t<1.2?2975:2950)-b.x)*Math.min(1,dt*5);b.y+=(135-b.y)*Math.min(1,dt*5)}else if(t<2.55){const u=sg(t,1.8,2.55),A=Math.atan2(G.s0[1]-ex.y,G.s0[0]-ex.x)+u*u*11,r=mix(Math.hypot(G.s0[0]-ex.x,G.s0[1]-ex.y),0,inn(u))*(1-.12*Math.sin(u*Math.PI));b.x=ex.x+Math.cos(A)*r;b.y=ex.y+Math.sin(A)*r;b.dr=15*(1-.85*inn(u));b.vx=b.vy=0}else{b.dr=0;b.r=.01;b.x=ex.x;b.y=ex.y;b.tr=[]}
  at(2.5,()=>{env.wave(ex.x,ex.y,8,220);env.burst(ex.x,ex.y,30,2,1.2);fly('magic',{v:.6,rev:1,r:1.4});env.play('win',.5,1.2)});at(2.1,()=>lash(-2.8,.75));at(2.55,()=>{lash(-1.9,.8);lash(-1.45,.85)});at(2.7,()=>fly('glass',{v:.7}));
  at(3.4,()=>{fly('glass',{v:1,r:.7});fly('blast',{v:.9});quake(1.8);ringAt(sh.x,sh.y,470,.9,.8);Mosh.hold(1,{force:1,clear:30});EyE.jolt(1);sh.arms=[];for(let i=0;i<46;i++){const a=i/46*TAU;spray(sh.x+Math.cos(a)*sh.R,sh.y+Math.sin(a)*sh.R,2,[C.cyan,'#fff',C.blue],7,.2,9,a-.6,a+.6)}});at(4.3,()=>fly('riser',{v:.6,r:1.1}));at(5.15,()=>{fly('whoosh',{v:1,r:.8});fly('swing',{v:.9})})},
  draw(){const x=BX;if(t<.8){const e=out(sg(t,.15,.65)),ex=M.maze.exit;marquee_(ex.x-50*e,ex.y-50*e,100*e,100*e)}const P0=t<.8?clip('talk',0,{R:[mix(1.3,2.3,sg(t,.15,.65)),mix(-1.2,-.6,sg(t,.15,.65))],turn:.6}):t<1.5?cp('hold',{turn:.5}):t<2.2?clip('punch',t-1.6):t<3.4?cp('strain'):t<5.1?Rig.mix(Rig.pose('hit'),clip('guard',life,{dir:-1}),out(sg(t,3.4,3.9))):clip('guard',life,Rig.pose('dash'));
    man(x+(t>1.6&&t<2.2?58*Math.sin(sg(t,1.6,2.2)*Math.PI):0)-(t>5.1?600*inn(sg(t,5.1,5.6)):0),GY,t>3.9?{...P0,dir:-1}:P0,{slip:t>3.4&&t<3.6?.5:0})}};
const marquee_=(x,y,w,h)=>{o.save();o.scale(K,K);marquee(x/K,y/K,w/K,h/K);o.restore()};

/* 8. the fight, in the room it ran out of ways in. Everything he does is a function of the time, so that he can take it back. Distances here are in steps of 52 */
const EX=-2.75,EY=-2.7,BEAM=[1.45,1.95,2.4],POS=[[2.5,0],[.7,-2.1],[3.1,-1.7],[1.3,0]],HIT=[3.85,3.99,4.13,4.27,4.41,4.62],RW0=6.3,RW1=7.45,SPOT=i=>{const a=-2.5+i*.72;return[1.6+Math.cos(a)*1.9*(i%2?1:.75),-1.7+Math.sin(a)*1.6]};
function brawl(T,dt){ // draws the state of the fight at time T; T runs backwards while he undoes it
  let ex=EX,ey=EY,eo=1.05,es=1,er=1.55,red=0,bx=2.5,by=0,ps=cp('guard',{dir:-1}),lk={},tr=[];
  for(const h of HIT){const u=T-h;if(u>=0&&u<.3){ex-=.35*Math.exp(-u*12);ey-=.1*Math.exp(-u*12);eo=Math.min(eo,.5+u*2)}}
  /* rays, and a step out of the picture before each of them */
  if(T<2.95){let i=0;while(i<3&&T>=BEAM[i]-.06)i++;[bx,by]=POS[i];const u=i?T-(BEAM[i-1]-.06):9;if(u<.16){tr.push([...POS[i-1],ps,{gone:.25+u*4.6,tint:[C.cyan,.8]}]);lk={gone:.8-u*5}}if(by<0)ps=cp('guard',{...Rig.pose('fall'),dir:-1})}
  /* copies */
  const cop=[];if(T>=2.95&&T<5.05){[bx,by]=POS[3];ps=T<3.15?clip('wave',0,{...Rig.pose('type')}):cp('guard',{dir:-1});for(let i=0;i<5;i++){const b0=3.3+i*.07;if(T<b0)continue;let[x,y]=SPOT(i),g=T-b0<.12?1-(T-b0)*8:0,po=Rig.pose('fall',{dir:-1});const h=HIT[i],u=sg(T,h-.17,h);if(u>0){const a=toward(ex,ey,x,y);x=mix(x,ex+a[0]*1.5,inn(u));y=mix(y,ey+a[1]*1.5,inn(u));po=Rig.pose(i%2?'punch':'jab',{dir:-1});if(T>h){const v=T-h;x+=v*3.4;y-=v*2-v*v*5;g=Math.max(g,v>.35?(v-.35)*4:0);po=Rig.pose('fall',{dir:-1})}else tr.push([mix(SPOT(i)[0],x,.6),mix(SPOT(i)[1],y,.6),po,{tint:[C.cyan,1],gone:.45}])}
      if(T>4.95)g=Math.max(g,(T-4.95)*9);if(g<1)cop.push([x,y,po,{gone:g,tint:[C.cyan,T-b0<.1?.9:0]}])}
    if(T>4.4){const u=sg(T,4.42,4.62),v=T-4.62;if(v<0){bx=mix(1.3,ex+1.3,inn(u));by=mix(0,ey+1.1,inn(u));ps=Rig.pose(u<.5?'wind':'upper',{dir:-1})}else{bx=ex+1.3+out(sg(v,0,.42))*1.5;by=ey+1.1-v*1.1;ps=Rig.pose('fall',{dir:-1})}}}
  /* its answer */
  if(T>=5.05&&T<7.45){red=1;eo=1.2;const u=T-5.05,x0=ex+2.8,y0=ey+.63;if(u<.22){bx=x0;by=y0+.1;ps=Rig.pose('shock',{dir:-1})}else if(u<.62){const v=sg(u,.22,.62);bx=mix(x0,3.3,out(v));by=mix(y0,-1.5,v);ps=cp('tumble',{dir:1})}else{const v=sg(u,.62,.85);bx=3.3-.3*v;by=mix(-1.5,0,inn(v));ps=v<1?Rig.pose('hit',{dir:1}):Rig.pose('flat')}lk={slip:u>.2&&u<1?.35:.12}}
  /* after the undo he knows what is coming */
  if(T>=7.45&&T<8.1){const v=sg(T,7.45,8);bx=mix(ex+2.8,2.6,v);by=mix(ey+.6,0,v)-2.1*Math.sin(v*Math.PI);ps=v<1?Rig.pose('fall',{dir:-1}):Rig.pose('land',{dir:-1})}
  /* the wall */
  const wall=T>=8.3&&T<10.5,charge=T>8&&T<8.9,mega=T>=8.9&&T<10.3;if(T>=8.1&&T<10.15){bx=2.35+.5*sg(T,8.9,10.1);by=0;ps=T<8.45?Rig.pose('cast',{dir:-1}):cp('push',{dir:-1});if(mega)red=1;eo=charge?.45:1.25}
  /* the last one */
  let fist=0;if(T>=10.15){const u=sg(T,10.15,10.75),v=sg(T,10.75,10.95);if(T<11.0){bx=mix(2.85,ex+1.1,io(u));by=mix(0,-5.3,out(u));fist=u;ps=Rig.pose('wind',{dir:-1,lean:-.4});if(v>0){by=mix(-5.3,ey-1.6,inn(v));ps=Rig.pose('fall',{dir:-1})}}else{const w=sg(T,11.15,11.6);bx=mix(ex+1.1,1.5,w);by=mix(ey-1.6,0,inn(w))-1.2*Math.sin(w*Math.PI);ps=w<1?Rig.pose('fall',{dir:-1}):clip('land',T-11.6+.05,{dir:-1})}
    if(T>10.95){const s=T-10.95;es=mix(.28,1,back(sg(s,.5,1.3)));eo=s<1.7?0:cl((s-1.7)*3)*.5;ey+=.75*(1-sg(s,.4,1.2));red=s<.3}}
  const[lx,ly]=toward(ex,ey,bx,by-.8),sw=charge?1-.25*sg(T,8,8.9):1;
  /* EyE itself is led by the numbers above; its slime, its lids and its ray are the ones that hunt you */
  E.hard=1;E.x=FX0+ex*K;E.y=FY0+ey*K;E.big=1.8;E.open=eo;E.stare=1;E.sy=es;E.red=G.many||0;E.at={x:FX0+bx*K,y:FY0+(by-.5)*K};E.look=charge?[lx*.5,0]:null;E.amp=red?1.6:1;E.gaze=null;
  const hx=E.x,hy=E.y,R=118*sw;E.field=(X0,Y0)=>{const a=Math.hypot((X0-hx)/1.12,(Y0-hy)/Math.max(.55,es))-R,c=X0-(FX0-290)-24*Math.sin(Y0*.025),f=Y0-FY0+18+(X0-hx)*.3;return Math.min(a,c,X0<FX0-60?Math.max(-f,X0-(FX0-170)):9e3,X0>FX0+480?9e3:9e3)};
  for(const[i,h]of BEAM.entries()){const[a,c]=POS[i];if(T>h-.4&&T<h+.35){const d=toward(ex,ey,a,c-.45);E.gaze={t:1.15+(T-h),ux:d[0],uy:d[1],len:T>h-.32?760:0,shot:1,w:1.15}}}
  if(mega){const d=toward(ex,ey,1.05,-1.2);E.gaze={t:T<9?1.15+(T-8.9)*.5:T>10.15?1.42+(T-10.15)*.5:1.22,ux:d[0],uy:d[1],len:T<10.05?(1.05-ex)*K*1.02+(T-8.9<.1?-150:0):820,shot:1,w:3.1}}
  if(T>=5.05&&T<5.95){arm(E.x+40,E.y+20,FX0+(ex+2.8)*K,FY0+(ey+.5)*K,cl(.36+(T-5.05)*.9),48,3)}
  o.save();o.translate(FX0,FY0);o.scale(K,K);
  if(T>=5.05&&T<5.6){const u=(T-5.05)/.55;for(let i=0;i<46;i++){const a=i/46*TAU,r=1.6+7*out(u);px(ex+Math.cos(a)*r,ey+Math.sin(a)*r,.34*(1-u)+.05,i%3?'#000':C.red)}}
  if(charge)for(let i=0;i<40;i++){const u=(h2(i,1,8)+T*1.7)%1,a=h2(i,2,8)*TAU,r=4.6*(1-u);px(ex+Math.cos(a+u)*r,ey+Math.sin(a+u)*r,.08+.16*u,i%3?'#000':'#fff')}
  if(wall){const n=11,up=sg(T,8.3,8.75);for(let j=0;j<n;j++)for(let i=0;i<2;i++){if(j/n>up)continue;const life0=h2(i,j,21)*.75+.12*Math.abs(j-6)+.25*i,dead=T>9+life0*1.25;const x=1.05+i*.42+(j%2?.12:0),y=-.36*(j+1);if(dead){if(Math.abs(T-9-life0*1.25)<dt&&!rew)spray(FX0+x*K,FY0+y*K,5,[C.blue,C.cyan],6,.14,8,-1.4,1.4);continue}rect(x,y,.4,.32,C.cyan);rect(x+.04,y+.04,.32,.24,h2(i,j,tick)>.85?'#fff':C.blue)}}
  for(const[a,c,z,l]of tr)man(a,c,z,l,.433);for(const[a,c,z,l]of cop)man(a,c,z,{line:C.cyan,...l},.433);man(bx,by,ps,lk,.433);
  if(fist>0&&T<11){const v=sg(T,10.75,10.95),r=.3+1.15*back(fist),x=mix(bx+.9,ex+.2,inn(v)),y=mix(by-2.6,ey-1.05,inn(v))-.1*Math.sin(life*20),s=.16;for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++)if(Math.hypot(i,j)*s<=r&&h2(i,j,31)<fist*1.6){rect(x+(i-.5)*s,y+(j-.5)*s,s+.005,s+.005,C.blue)}for(let i=0;i<24;i++){const u=(h2(i,1,6)+T*2)%1,a=h2(i,2,6)*TAU,q0=r+2.4*(1-u);if(v<=0)px(x+Math.cos(a)*q0,y+Math.sin(a)*q0,.12,i%2?C.cyan:'#fff')}}
  if(T>2.95&&T<3.35){const[a,c]=POS[3];marquee(a-.75,c-1.4,1.5,1.5)}
  o.restore();return[bx,by,ex,ey]}
/* two pairs of eyes across a cut */
function standoff(u){const c0=W/2,m=H*.5,sl0=H*.1*(1-2*u*.2);for(const s of[0,1]){o.save();o.beginPath();if(s){o.moveTo(0,m+sl0);o.lineTo(W,m-sl0);o.lineTo(W,H);o.lineTo(0,H)}else{o.moveTo(0,0);o.lineTo(W,0);o.lineTo(W,m-sl0-6);o.lineTo(0,m+sl0-6)}o.clip();const e=out(sg(u,s*.18,.3+s*.18));o.fillStyle=s?C.blue:'#000';o.fillRect(0,0,W,H);
    if(s){const R=Math.min(W*.62,H*.62),x=c0+(1-e)*W*.8-u*24;mini.draw(o,x,m+R*1.9,R,Rig.pose('guard',{eye:'angry',L:null,R:null,turn:-.18,lean:0,sq:0}),{seed:1,tick});o.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<10;i++)o.fillRect(W-((h2(i,1,2)+life*2)%1)*W*1.5,m+h2(i,2,2)*H*.5,W*.25,3)}
    else{const r=Math.min(W*.42,H*.4);o.save();o.translate(c0-(1-e)*W*.8+u*24,m*.52);lidEye(r,.62,.1,.6);o.restore()}o.restore()}o.strokeStyle='#fff';o.lineWidth=6;o.beginPath();o.moveTo(0,m+sl0-3);o.lineTo(W,m-sl0-3);o.stroke()}
const fight={len:13.4,in(){sh.r=0;sh.arms=[];G.many=0;G.soft=0;bits=[];const b=env.ball;b.dr=0;b.r=.01;b.x=0;b.y=0;b.tr=[];M.maze.exit.s=0;E.nerve=2;env.cut(FX0,40,fit(640,470))},f(dt){let T=t;rew=t>RW0&&t<RW1;G.rew=rew?1:0;if(rew)T=RW0-(t-RW0)*1.6;else if(t>=RW1)T=t;const big=sg(T,8.9,9.3)*(1-sg(T,10.2,10.5));E.power=.3+.3*big+(T>5.05&&T<6?.5:0)+(T>10.95&&T<11.6?.6:0);E.song=rew?0:G.still?.2:1;G.neg=0;for(const h of HIT)if(!rew&&t>=h&&t<h+.035)G.neg=1;if(!rew){if(t>=10.95&&t<11.03)G.neg=2;else if(t<11.1&&t>11.03)G.neg=1;else if(t<11.17&&t>11.1)G.neg=3}G.flash=t>11.17?.8*(1-sg(t,11.17,11.7)):t>RW1&&t<RW1+.2?.5*(1-sg(t,RW1,RW1+.2)):0;
  const up=sg(t,10.2,10.6)*(1-sg(t,10.75,11));G.cam=[FX0+4,FY0-116-70*up,fit(mix(640,590,big)+40*up,mix(470,430,big)+60*up),up?11:5];
  at(.02,()=>{fly('swing',{v:.8});fly('hit1',{v:.7,at:.05})});at(.3,()=>fly('hit2',{v:.8}));at(1.1,()=>fly('whoosh',{v:.8}));
  for(const[i,h]of BEAM.entries()){at(h-.32,()=>fly('charge',{v:.28,r:2.4,len:.32}));at(h-.05,()=>fly('magic',{v:.35,r:2.4,len:.3,pan:.4}));at(h,()=>{fly('laser',{v:.85,r:.85+.12*i});quake(.55);spray(FX0+(POS[i][0]+1.4)*K,FY0+(POS[i][1]-.2)*K,16,['#000','#fff',C.red],7,.18)})}
  at(3.0,()=>fly('zap',{v:.4,r:1.8}));for(let i=0;i<5;i++)at(3.3+i*.07,()=>fly('zap',{v:.35,r:1.2+i*.18}));
  HIT.forEach((h,i)=>{at(h-.13,()=>fly('whoosh',{v:.45,r:1.3+.08*i}));at(h,()=>{fly(i%2?'hit1':'punch',{v:.8,r:.95+.07*i,pan:-.35});fly('hit2',{v:.4,r:1.2});if(i===5)fly('slam',{v:.9});quake(.4+.1*i);ringAt(FX0+(EX+.6)*K,FY0+EY*K,180,.35+.06*i,.4);spray(FX0+(EX+1)*K,FY0+(EY)*K,16,['#000','#fff',C.blue],9,.2)})});
  at(5.05,()=>{fly('blast',{v:.95,r:.85});fly('horror',{v:.5,r:1.3});quake(1.4);ringAt(FX0+EX*K,FY0+EY*K,468,.9,.7)});at(5.27,()=>{fly('punch',{v:1,r:.75});fly('glitch',{v:.7})});at(5.67,()=>{fly('slam',{v:.9});quake(.8);spray(FX0+(3.5)*K,FY0+(-1.4)*K,24,[C.blue,C.cyan],7,.18)});at(5.9,()=>{fly('land',{v:.8,r:.7});});
  if(p<RW0&&t>=RW0){fly('zap',{v:.6,r:.8});fly('riser',{v:.9,rev:1,r:1.2});fly('blast',{v:.55,rev:1,r:1.6});fly('glitch',{v:.5,rev:1,at:.5});}
  at(RW1,()=>{fly('parry',{v:.8});ringAt(FX0+(EX+2.8)*K,FY0+EY*K,210,.4)});at(7.55,()=>{fly('blast',{v:.6});quake(.7);ringAt(FX0+EX*K,FY0+EY*K,416,.6,.6)});at(8,()=>{fly('land',{v:.9});fly('charge',{v:.85,r:1.5})});at(8.3,()=>{for(let i=0;i<6;i++)fly('hit2',{v:.28,r:1.2+i*.14,at:i*.07})});
  at(8.9,()=>{fly('ray',{v:1,r:.7});fly('ray',{v:.9,r:.62,at:.75});fly('crash',{v:.7,r:.9});quake(1.3)});if(t>8.9&&t<10.2)quake(.42);[9.3,9.6,9.85].forEach((h,i)=>at(h,()=>fly('glass',{v:.6,r:1-.1*i})));at(10.1,()=>{fly('glass',{v:.9,r:.7});fly('blast',{v:.7});quake(1);spray(FX0+(1.4)*K,FY0+(-1.6)*K,40,[C.blue,C.cyan,'#fff'],10,.2)});at(10.17,()=>{fly('whoosh',{v:1,r:.7});fly('riser',{v:.8,r:2.2});});
  at(10.95,()=>{fly('punch',{v:1.1,r:.55});fly('crash',{v:1.1});fly('boom',{v:1,at:.04});fly('slam',{v:.9,r:.6});quake(2.4);ringAt(FX0+EX*K,FY0+EY*K,624,1.3,1);spray(FX0+(EX)*K,FY0+(EY)*K,130,['#000','#000','#fff',C.blue,C.red],15,.3,11)});at(11.6,()=>{fly('land',{v:.9});G.still=1});
  G.T=T;if(T<9.4&&T>9)EyE.jolt(.1)},
  draw(dt){if(t<1.15)E.T=0;const T=G.T;brawl(T,dt);if(rew){}o.save();o.translate(FX0,FY0);o.scale(K,K);if(T>2.95&&!rew){keys(1.3,-2.75,['Ctrl','C'],sg(t,2.95,3.3));keys(1.3,-2.75,['Ctrl','V'],sg(t,3.3,4.1))}if(t>RW0-.25&&t<RW1+.5)keys(.9,-3.9,['Ctrl','Z'],mix(.01,.95,sg(t,RW0-.25,RW1+.5)),C.red);if(t>8.25&&t<9.2)keys(2.6,-3.2,['F','I','R','E'],sg(t,8.25,9.3));o.restore()},
  top(){if(t<1.15)flat(()=>standoff(t/1.15));if(rew)flat(()=>{o.fillStyle='#fff';const s=Math.min(W,H)*.045;for(const i of[0,1]){o.beginPath();o.moveTo(W/2-s*.1+i*s*1.05-s,H*.17);o.lineTo(W/2-s*.1+i*s*1.05,H*.17-s*.62);o.lineTo(W/2-s*.1+i*s*1.05,H*.17+s*.62);o.fill()}})},
  hold:[[13.4,()=>[{p:'cheer',s:'ฮึ... หมดแค่นี้เองเหรอ'},{w:'eye',p:'fight',s:'เ พิ่ ง เ ริ่ ม',fx(){G.many=.01;fly('horror',{v:1});quake(1.2);G.still=0;EyE.jolt(1)}},{p:'fight',s:'ดี! กำลังสนุกเลย',fx(){fly('swing',{v:.7})}}]]],
  live(dt){if(G.many)G.many=Math.min(1,G.many+dt*.8)}};
/* 9. and we do not get to see the end of it */
const clash={len:2.1,in(){E.red=1},f(dt){const u=G.u=inn(sg(t,.15,.62));E.hard=1;E.gaze=null;E.sy=1;E.open=1.25;E.power=.5+.5*u;E.amp=2;E.red=1;E.x=FX0+mix(EX,-1.3,u)*K;E.y=FY0-2.1*K;E.field=(X0,Y0)=>Math.min(Math.hypot((X0-E.x)/1.2,Y0-E.y)-118-50*u,X0-(FX0-290)-150*u);G.neg=t>.62&&t<.7?2:t>=.7&&t<.78?1:0;G.cam=[FX0,FY0-84,fit(mix(620,430,u),mix(460,320,u)),9];E.at=null;
  at(.1,()=>{fly('swing',{v:1,r:.8});fly('whoosh',{v:1,r:.7});fly('riser',{v:.7,r:2.4})});at(.62,()=>{fly('punch',{v:1,r:.8});fly('crash',{v:1,r:1.1});quake(2);ringAt(FX0,FY0-83,520,1)});at(.8,()=>{G.quiet=1;Foley.stop();E.song=0;Glitch.bed(0)})},
  draw(){const u=G.u,x=FX0+(mix(1.5,.7,u)+.9*Math.sin(sg(t,0,.15)*Math.PI))*K,y=GY-42*u;for(let i=3;i>0;i--)man(x+i*24*u,y,Rig.pose('punch',{dir:-1}),{gone:.3+i*.18,tint:[C.cyan,1]});man(x,y,t<.15?Rig.pose('wind',{dir:-1}):Rig.pose('punch',{dir:-1}))},
  top(){if(t>.8)flat(()=>{o.fillStyle='#000';o.fillRect(0,0,W,H)})}};

/* 10. somewhere quiet: a level like any other, with a lock that has not been explained yet */
const last={len:8,in(){EyE.lead(null);bits=[];rings=[];env.stage(M=LAST());const b=env.ball;b.dr=0;b.r=.01;b.x=60;b.y=-60;G.cam=[200,-60,fit(700,480),3];env.cut(150,-60,fit(600,430));G.quiet=1;G.soft=0},f(dt){const b=env.ball,ex=M.maze.exit;ex.s=.8*(t<2.3?back(sg(t,.3,.8)):1-inn(sg(t,2.3,2.7)));
  at(.3,()=>{fly('magic',{v:.7});env.wave(ex.x,ex.y,8,240)});at(1.0,()=>{b.r=15;b.dr=2;b.x=ex.x;b.y=ex.y;env.shoot(1,.42,720);fly('whoosh',{v:.6});env.burst(ex.x,ex.y,22);G.mood=['fear']});at(1.25,()=>{G.quiet=0;G.mood=['shock']});at(2.45,()=>{fly('magic',{v:.6,rev:1,r:1.6});Glitch.play('chop',{v:.2,r:1.6})});
  at(2.6,()=>{G.mood=['worry',60,-60]});if(t>3.3){const e=Math.min(1,G.dt*2.6);b.x+=(585-b.x)*e;b.y+=(28-b.y)*e}if(!G.stop&&t>2&&b.x>700){G.stop=1;env.brake();fly('land',{v:.5})}at(3.9,()=>{G.mood=['worry',60,-60];env.brake()});at(4.6,()=>{G.mood=['awe',870,-120];fly('boom',{v:.35,r:.7});if(k)k.pad([-21,-14,-9,-2],now(),3.4,.1,900)});at(6.7,()=>{G.mood=['firm',870,-60]});
  at(5.2,()=>{if(k)[3,7,10,15,19].forEach((n,i)=>k.bell(n+12,now()+i*.09,.05,(i-2)*.3))});at(6.4,()=>{for(let i=0;i<10;i++)fly('zap',{v:.12,r:2.6,at:i*.055,len:.05})});G.cam=t<4?[b.x*.6+110,-60,fit(700,480),3]:[720,-88,fit(H>W?440:640,470),2.4]},
  draw(){const u0=sg(t,4.3,5);/* keys nobody has found a use for */if(u0>0){const Z=KEYS.map(([n,c],i)=>{const u=back(sg(t,4.3+i*.12,4.9+i*.12)),a=i/6*TAU+life*.5,z=Math.sin(a);return{n,c,i,u,z,x:692+Math.cos(a)*118,y:-66+z*44+7*Math.sin(life*1.7+i*2),s:25*(1+.3*z),w:life*1.25+i}}).filter(q=>q.u>0),q0=Z.find(q=>!q.i),e=io(sg(t,5.9,6.9));
      /* the one that is cut for this door comes forward */if(q0&&e>0){q0.x=mix(q0.x,716,e);q0.y=mix(q0.y,-52+6*Math.sin(life*1.7),e);q0.s=mix(q0.s,56,e);q0.z=mix(q0.z,2,e);const w=Math.round(q0.w/TAU)*TAU+.62*Math.sin(life*1.3);q0.w=mix(q0.w,w,e)}
      for(const q of Z.sort((a,b)=>a.z-b.z))Key.draw(o,q.x,q.y,q.s*q.u,q.n,{yaw:q.w,pit:.45*Math.sin(life*.9+q.i*1.7),rol:.28*Math.sin(life*.7+q.i),face:q.c})}
    if(t>2.6)for(let i=0;i<5;i++){const u=sg(t,2.6+i*.12,6.4+i*.2);if(u>0&&u<1){o.fillStyle=C.blue;const x=mix(60,560,out(u))+Math.sin(life*1.4+i*2)*20+i*12,y=-60+Math.sin(u*5+i)*40;o.fillRect(Math.round(x/3)*3,Math.round(y/3)*3,7,7)}}},
  top(){if(t>5.2)flat(()=>{const e=back(sg(t,5.2,5.7)),y=H*.2,f=Math.min(W*.1,H*.1,64);o.textAlign='center';o.textBaseline='middle';o.save();o.translate(W/2,y);o.scale(e,e);o.font=`700 ${f}px ${F}`;o.lineJoin='round';o.strokeStyle='#15152b';o.lineWidth=f*.26;const s=say('ปริศนาของกุญแจ');o.strokeText(s,0,0);o.fillStyle=C.gold;o.fillText(s,0,0);o.restore();
    const S='TO BE CONTINUED',n=Math.min(S.length,(t-6.4)*18|0);if(n>0){o.font=`700 ${Math.max(17,f*.42)}px ui-monospace,Menlo,Consolas,monospace`;const w=o.measureText(S).width;o.textAlign='left';o.lineWidth=6;o.strokeStyle='#15152b';const z=S.slice(0,n)+(life%1<.55?'_':'');o.strokeText(z,W/2-w/2,y+f*1.15);o.fillStyle='#fffdf5';o.fillText(z,W/2-w/2,y+f*1.15)}})},
  hold:[[8,null]]};
const SCENES=[clear,run,corner,devour,rescue,talk,send,fight,clash,last];

/* ================= waiting. The words are Blue's own drop of paint, the same as in the mazes ================= */
const speaker=()=>{const L0=Talk.line;if(L0&&L0.w==='eye')return[E.x,E.y];return si===7?[FX0+1.5*K,FY0-14]:[BX-6,GY-16]};
function hold(h){held=h;if(h[1])Talk.start(env.ball,M.maze,()=>{if(on)release()},h[1](),{at:speaker});else{go.textContent=say('จบบท');go.className='go in'}}
function release(){held=null;go.className='go';hi++}
function tap(){if(!on||leaving||!held)return;if(held[1]){Talk.tap();return}if(t>=SCENES[si].len){fly('land',{v:.4,r:1.6});release()}}
box.addEventListener('pointerdown',e=>{if(!e.target.closest('.skp'))tap()});skp.onclick=()=>finish();
addEventListener('keydown',e=>{if(!on)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish()}else if((e.code==='Space'||e.code==='Enter')&&!Talk.on&&e.target!==skp){e.preventDefault();tap()}},true);

function next(){if(si+1>=SCENES.length){finish();return}si++;t=0;p=-1;hi=0;held=null;G.next=0;env.aim(null);G.mood=null;SCENES[si].in()}
function start(e,cb){env=e;on=true;leaving=false;done=cb;si=-1;life=0;G={dt:.016,quiet:1};bits=[];rings=[];arms.length=0;want=1;box.hidden=false;box.className='';document.body.classList.add('film');skp.textContent=say('ข้าม');go.className='go';k=null;const a=e.audio();if(a){Foley.init(a,e.out(),e.vol);const f=()=>{if(!on||k)return;k=synth(a,e.out()||a.destination,a.currentTime,0);T0=a.currentTime;k.M.gain.value=e.vol()};a.state==='running'?f():a.resume().then(f).catch(()=>{})}next()}
function finish(){if(leaving||!on)return;leaving=true;go.className='go';box.classList.add('bye');if(k)k.M.gain.setTargetAtTime(0,env.audio().currentTime,.08);const f=done;done=null;f&&f()}
function stop(){on=leaving=false;document.body.classList.remove('film');box.hidden=true;Foley.stop();Talk.hide();EyE.lead(null);Glitch.bed(0);if(k)k.M.gain.value=0;k=null;held=null;rew=false;sh.r=0;sh.arms=[];G={}}
/* the story, before the game moves */
function step(real){if(!on)return;[W,H]=env.size;const dt=G.dt=Math.min(real,.05);life+=dt;acc+=dt*12;while(acc>=1){acc--;tick++}Rig.tick=tick;G.neg=0;G.flash=0;G.rew=0;if(leaving)return;const S=SCENES[si];p=t;if(!held){const h=(S.hold||[])[hi];t+=dt;if(h&&t>=h[0]){t=h[0];hold(h)}}
  for(const r of rings)r.t+=dt;rings=rings.filter(r=>r.t<r.d);if(held&&S.live)S.live(dt);S.f(dt);E.dark=EyE.ate;shieldStep(dt);if(!held&&(t>=S.len||G.next))next()}
/* into the maze */
function world(x,b,real){o=x;D=x.canvas.width/W;if(leaving&&!SCENES[si])return;x.save();x.globalAlpha=1;const S=SCENES[si];rew=!!G.rew;for(const a of sh.arms)arm(a.x0,a.y0,sh.x+Math.cos(a.a)*(rim(a.a)+11),sh.y+Math.sin(a.a)*(rim(a.a)+11),cl(a.u),80,a.s,(e,sd)=>{const q=a.a-e*sd;return[sh.x+Math.cos(q)*(rim(q)+11),sh.y+Math.sin(q)*(rim(q)+11)]});if(arms.length)lashes(G.dt);if(sh.r>4&&si<7)circle();S.draw&&S.draw(G.dt);crumbs(rew?0:G.dt);rew=false;x.restore()}
const kc=$('canvas'),kg=kc.getContext('2d',{alpha:false});let kb=null;
/* the picture as it should be, inside the circle */
function clean(x,cv,D0,S,pos){kb=null;if(sh.r<20||si>6)return;const[a,c]=pos(sh.x,sh.y),r=(sh.r+16)*S,x0=Math.max(0,(a-r)*D0|0),y0=Math.max(0,(c-r)*D0|0),x1=Math.min(cv.width,Math.ceil((a+r)*D0)),y1=Math.min(cv.height,Math.ceil((c+r)*D0));if(x1<=x0||y1<=y0)return;const w=x1-x0,h=y1-y0;if(kc.width<w||kc.height<h){kc.width=w;kc.height=h}kg.drawImage(cv,x0,y0,w,h,0,0,w,h);kb=[x0,y0,w,h]}
function after(x,cv,D0,W0,H0,S,pos,real,col){o=x;D=D0;const Sc=SCENES[si];if(!Sc)return;
  if(G.vram>0){const[a,c]=pos(env.ball.x,env.ball.y);Vram.draw(x,cv,D0,W0,H0,real,G.vram,a,c,17*S,col)}
  if(kb){const[x0,y0,w,h]=kb,n=20*D0*Math.max(1,S)|0;x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();for(let i=0;i<56;i++){const a=i/56*TAU,r=rim(a)+7,q=pos(sh.x+Math.cos(a)*r,sh.y+Math.sin(a)*r);x.lineTo(q[0]*D0,q[1]*D0)}x.closePath();x.clip();for(let j=0;j*n<h;j++){const y=j*n,e=Math.min(n,h-y);if(lost(j)){/* this strip has slipped, or is not there at all */const m=h2(j,tick,51);if(m<.45)continue;x.imageSmoothingEnabled=false;x.drawImage(kc,0,y,w,e,x0+(h2(j,tick,52)-.5)*70*D0,y0+y,w,e);if(m>.93){x.fillStyle=['#000','#fff',C.red,C.blue][tick%4];x.fillRect(x0+h2(j,tick,53)*w,y0+y,w*.22,e*.6)}}else x.drawImage(kc,0,y,w,e,x0,y0+y,w,e)}x.restore()}
  if(Sc.top)Sc.top();post(x,cv,S,pos)}
return{start,stop,step,world,clean,after,tap,resize(){},cam:()=>leaving?G.cam:G.cam,get mood(){return G.mood||null},get on(){return on},get leaving(){return leaving},get quiet(){return!!G.quiet&&!leaving},get soft(){return!!G.soft},get dbg(){return{si,t,held:!!held,G,E,sh,bad,gl:!!gl}},jump(i,T=0){if(Talk.on)Talk.hide();release();if(!M||i===9||M.maze.exit.x<100)env.stage(M=LEVEL());for(const q of M.maze.doors)q.open=q.want=1;E={F:0,power:.5,song:1};EyE.lead(E);if(i>0)EyE.reveal();if(i===2){env.ball.x=2900;env.ball.y=100}if(i>2){env.ball.x=2975;env.ball.y=135;env.ball.vx=env.ball.vy=0}if(i>5){sh.r=sh.R}si=i-1;next();t=T;p=T;if(SCENES[si].hold&&SCENES[si].hold[0][0]<T)hi=1}}})();
