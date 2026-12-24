/* The film at the end of the first chapter. The ball runs out of ways, EyE starts to delete it, Blue breaks in and draws a circle in which nothing can go wrong.
   It does not last. He sends the ball on and stays behind to fight.
   It plays by itself up to a point, holds there, still alive, and goes on when you tap.
   Three layers: flat shapes for the world and the ball, whole pixels for Blue (rig.js) and EyE (its own slime and lids), and over all of it one shader:
   the corruption of the picture, which is real everywhere except inside the circle. */
const Tale=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sg=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,out=u=>1-(1-u)**3,inn=u=>u*u*u,io=u=>u<.5?4*u*u*u:1-(2-2*u)**3/2,back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2,rnd=(a,b)=>a+Math.random()*(b-a);
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const C={rock:'#4b3bb3',rock2:'#3a2c96',way:'#f6f1e4',dot:'#d9d0bd',ink:'#15152b',blue:'#395cff',cyan:'#7fd8ff',gold:'#ffd23f',red:'#ff2850',void:'#141a5c',grid:'#2b38a6'},F='Fredoka,Mitr,system-ui,sans-serif';
const $=document.createElement.bind(document),box=$('section');box.id='tale';box.hidden=true;box.innerHTML='<canvas class="gl"></canvas><i class="lb"></i><i class="lb lo"></i><div class="say"><canvas class="pf" width="180" height="180"></canvas><b></b><p aria-live="polite"></p><div class="ask"></div><i class="nx"></i></div><button class="go"></button><button class="skp"></button>';document.body.append(box);
const q=s=>box.querySelector(s),sayB=q('.say'),who=q('b'),txt=q('p'),ask=q('.ask'),go=q('.go'),skp=q('.skp'),pf=q('.pf'),pg=pf.getContext('2d');let show=q('.gl');
const b=$('canvas');let o=b.getContext('2d',{alpha:false});const sheet=$('canvas'),sx=sheet.getContext('2d');
const blue=Rig.make('blue',{res:14}),mini=Rig.make('blue',{res:14});
let env=null,on=false,W=1,H=1,D=1,U=50,t=0,p=0,life=0,tick=0,acc=0,si=-1,held=null,hi=0,li=-1,rew=false,done=null,leaving=false,k=null,T0=0,mode='',beat=0,cam={x:0,y:0,z:1},cs={x:0,y:0,z:1},shake=0,bits=[],rings=[],G={},Bl={},face=null,ea=0,eb=0,ev=0;
const say=s=>env.say(s),foley=(n,a)=>{if(!rew)Foley.play(n,a)},at=(T,f)=>{if(!rew&&p<T&&t>=T)f()},quake=v=>{if(!calm)shake=Math.max(shake,v)};

/* ================= the shader over everything ================= */
let gl=null,X={},bad=false;
function make(){if(gl||bad)return!!gl;try{gl=show.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)throw 0;const sh=(y,s)=>{const a=gl.createShader(y);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(a);return a},g=gl.createProgram();
  gl.attachShader(g,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(g,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D s;uniform vec2 S;uniform float u,tk,amt,neg,flash,rew,integ,seed,time;uniform vec3 dome;uniform vec4 R0,R1,R2;
  float h(vec2 p){p=fract(p*vec2(.1031,.1030)+seed*.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
  vec3 T(vec2 p){p=clamp(p,vec2(.5),S-.5);return texture2D(s,vec2(p.x,S.y-p.y)/S).rgb;}
  /* honeycomb: xy the cell, z how near its border */
  vec3 hexa(vec2 p){vec2 r=vec2(1.,1.732),g=r*.5,a=mod(p,r)-g,b=mod(p-g,r)-g,q=dot(a,a)<dot(b,b)?a:b;vec2 e=abs(q);return vec3(p-q,.5-max(dot(e,normalize(r)),e.x));}
  vec2 ring(vec2 p,vec4 r){vec2 d=p-r.xy;float l=length(d),z=(l-r.z)/(u*.42);return l<1.?vec2(0.):d/l*exp(-z*z)*r.w*u;}
  void main(){vec2 p=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y),q=p;float px=max(2.,floor(u*.055));
   q-=ring(p,R0)+ring(p,R1)+ring(p,R2);
   float inside=0.,edge=9.,d=1e5;vec3 hx=vec3(0.);
   if(dome.z>0.){d=length((floor(p/px)+.5)*px-dome.xy)-dome.z;hx=hexa((p-dome.xy)/(u*.62));float broken=step(integ,h(floor(hx.xy*9.)+floor(tk/3.)*.0+5.)*.9+.1*h(floor(hx.xy*9.)+tk));
     inside=d<0.?1.:0.;/* near the border the cells that have failed let the fault in */if(d>-u*1.5*(1.05-integ)&&broken>.5)inside=0.;}
   float g=amt*(1.-inside);
   if(g>.001){float B=floor(u*.3);vec2 b=floor(p/B);float n=h(b+floor(tk/2.)*3.1);if(n<g*.3)q+=floor((vec2(h(b+11.+tk),h(b+17.+tk))-.5)*9.)*B*.5*g;
     float row=floor(p.y/(px*(1.+floor(h(vec2(floor(p.y/(px*9.)),3.))*4.))));if(h(vec2(row,floor(tk)))<g*.24)q.x+=(h(vec2(row,tk+5.))-.5)*S.x*.3*g;
     float cg=floor(p.x/(px*2.)),cz=floor(p.x/(u*1.1));if(h(vec2(cz,floor(tk/5.)))<g*.34){float y0=floor(h(vec2(cz,floor(tk/5.)+9.))*S.y/px)*px,len=(.2+h(vec2(cg,floor(tk/5.))))*u*4.*g;if(q.y>y0&&q.y<y0+len)q.y=y0;}}
   vec3 c=T(q);
   if(g>.001){vec2 b=floor(p/floor(u*.6));float n=h(b+floor(tk/3.)*7.7);vec3 K=vec3(.03,.03,.05);if(n<g*.075){float x=floor(p.x/px)+floor(tk)*(h(b)>.5?1.:-1.);float m=mod(x,3.+floor(h(b+3.)*3.));c=m<1.?vec3(1.,.16,.31):m<2.?K:m<3.?vec3(.96,.94,.9):vec3(.22,.36,1.);}
     else if(n<g*.1){vec2 e=floor(p/(u*.15));c=mod(e.x+e.y,2.)<1.?K:vec3(1.,.16,.31);}
     else if(n<g*.13){vec2 e=floor(p/(px*2.));float a=h(e+floor(tk));c=a>.66?vec3(.96,.94,.9):a>.33?K:T(b*floor(u*.6));}}
   if(dome.z>0.){float on=smoothstep(.0,.04,hx.z);float band=smoothstep(-u*1.25,0.,d)*step(d,0.);float lit=h(floor(hx.xy*9.)+floor(time*3.));vec3 cy=vec3(.5,.85,1.),bl=vec3(.22,.36,1.);
     if(inside>.5){c=mix(c,bl,band*.34*(.55+.45*lit));if(on<.5&&band>.03)c=mix(c,cy,min(1.,band*1.4)*(.35+.4*lit));}
     else if(d<0.&&on<.5)c=mix(c,vec3(1.,.16,.31),.8);
     float a=abs(d);if(a<px*1.6)c=(h(vec2(floor(atan(p.y-dome.y,p.x-dome.x)*24.),floor(tk)))<.25+.75*integ)?vec3(1.):bl;else if(a<px*3.6)c=mix(c,bl,.85);}
   if(rew>0.){float y=p.y/S.y,w=fract(y*1.3+time*2.7);float band=smoothstep(.86,.9,w);vec2 e=floor(p/px);c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.7,.86,1.25),.62*rew);if(band>0.&&h(e+tk)>.55)c=mix(c,vec3(.95),band*rew);if(mod(e.y,3.)<1.)c*=1.-.22*rew;}
   if(neg>.5){float l=dot(c,vec3(.33,.5,.17));bool w=l>.36;if(neg>1.5)w=!w;c=w?vec3(1.):vec3(.02,.02,.05);if(neg>2.5&&!w)c=vec3(.22,.36,1.);}
   gl_FragColor=vec4(mix(c,vec3(1.),flash),1.);}`));gl.bindAttribLocation(g,0,'p');gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS))throw gl.getProgramInfoLog(g);gl.useProgram(g);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);for(const n of['S','u','tk','amt','neg','flash','rew','integ','seed','time','dome','R0','R1','R2'])X[n]=gl.getUniformLocation(g,n);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);
  show.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;bad=true;const n=$('canvas');n.className='gl';show.replaceWith(n);show=n});return true}catch(e){console.warn('tale',e);if(gl||!bad){const n=$('canvas');n.className='gl';show.replaceWith(n);show=n}gl=null;bad=true;return false}}
function post(){if(show.width!==b.width||show.height!==b.height){show.width=b.width;show.height=b.height}if(!make()){show.getContext('2d').drawImage(b,0,0);return}
  gl.viewport(0,0,b.width,b.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,b);const f=(n,v)=>gl.uniform1f(X[n],v||0),z=U*cs.z*D,s=scr(G.dx||0,G.dy||0);gl.uniform2f(X.S,b.width,b.height);f('u',U*D);f('tk',tick%887);f('amt',(G.amt||0)*(calm?.25:1));f('neg',calm?0:G.neg);f('flash',(G.flash||0)*(calm?.3:1));f('rew',G.rew);f('integ',G.integ??1);f('seed',(si+3)*1.7);f('time',life);gl.uniform3f(X.dome,s[0],s[1],(G.dr||0)*z);
  for(let i=0;i<3;i++){const r=rings[rings.length-1-i];if(r){const[a,c]=scr(r.x,r.y),v=r.t/r.d;gl.uniform4f(X['R'+i],a,c,r.r*out(v)*z,r.s*(1-v)*(calm?0:1))}else gl.uniform4f(X['R'+i],-9e4,-9e4,0,0)}gl.drawArrays(gl.TRIANGLES,0,3)}
const scr=(x,y)=>[(W/2+(x-cs.x)*U*cs.z)*D,(H*.46+(y-cs.y)*U*cs.z)*D];

/* ================= things to draw with. One unit is about the height of the ball's jump; the ground is y=0 and up is negative ================= */
const rect=(x,y,w,h,c)=>{o.fillStyle=c;o.fillRect(x,y,w,h)},disc=(x,y,r,c)=>{o.fillStyle=c;o.beginPath();o.arc(x,y,Math.max(0,r),0,TAU);o.fill()},view=()=>{const w=W/2/U/cs.z,a=H*.46/U/cs.z,c=H*.54/U/cs.z;return[cs.x-w,cs.y-a,cs.x+w,cs.y+c]};
const px=(x,y,s,c)=>{const g=.08;o.fillStyle=c;o.fillRect(Math.round((x-s/2)/g)*g,Math.round((y-s/2)/g)*g,s,s)};
function text(s,x,y,h,c,al='center',w=0,wt=700){o.save();o.translate(x,y);const f=h/40;o.scale(f,f);o.font=`${wt} 40px ${F}`;o.textAlign=al;o.textBaseline='middle';o.fillStyle=c;const m=o.measureText(s).width;if(w&&m*f>w)o.scale(w/(m*f),w/(m*f));o.fillText(s,0,0);o.restore()}
/* EyE's slime. g(x,y) in units, below zero is inside. The numbers are those of the real one, a square is .16 */
let sl=null;function ooze(g,amp=1,c=0xff000000){const Q=.16,v=view(),key=si+'|'+tick;if(!sl||sl.key!==key||v[0]<sl.v[0]||v[1]<sl.v[1]||v[2]>sl.v[2]||v[3]>sl.v[3]){const i0=Math.floor(v[0]/Q)-7,j0=Math.floor(v[1]/Q)-7,w=Math.ceil(v[2]/Q)+7-i0,h=Math.ceil(v[3]/Q)+7-j0,n=tick/12,tk=tick>>1;if(sheet.width!==w||sheet.height!==h){sheet.width=w;sheet.height=h}const im=sx.createImageData(w,h),u=new Uint32Array(im.data.buffer);
    for(let j=0;j<h;j++){const J=j+j0,s2=Math.sin(J*.29-n*1.3)*12;for(let i=0;i<w;i++){const I=i+i0,d=g((I+.5)*Q,(J+.5)*Q)*50;let a=0;if(d<270){if(d<-70)a=1;else{a=d+(Math.sin(I*.23+n*1.7)*13+s2+Math.sin((I+J)*.11+n*2.3)*14+(h2(I>>1,J>>1,tk)-.5)*20)*amp<0?1:0;const r=h2((I+(J&1)*2)/4|0,J,tk+(J%3));if(a){if(d>-46&&r>.972)a=0}else if(r>1-.02*(1-d/270))a=1}}if(a)u[j*w+i]=c}}
    sx.putImageData(im,0,0);sl={key,v:[i0*Q,j0*Q,(i0+w)*Q,(j0+h)*Q],i0,j0,w,h}}
  o.save();o.imageSmoothingEnabled=false;o.drawImage(sheet,sl.i0*Q,sl.j0*Q,sl.w*Q,sl.h*Q);o.restore()}
const eyes={};function eye(id,x,y,r,open,lx,ly,pw=.3,sy=1){const E=eyes[id]||(eyes[id]=EyE.still(0,0)),n=Math.min(31,Math.max(9,Math.round(r/.1)));E.big=n*3/46;E.open=open;E.lx=lx;E.ly=ly;if(Math.random()<pw*.12){E.gx=rnd(-16,16);E.gy=rnd(-9,9)}else if(Math.random()<.25)E.gx=E.gy=0;const f=r/(n*3);o.save();o.translate(x,y);o.scale(f,f*sy);EyE.iris(o,E,tick,pw,id.length*7);o.restore()}
const toward=(x,y,X0,Y0)=>{const a=X0-x,c=Y0-y,l=Math.hypot(a,c)||1;return[a/l,c/l]};
/* a crowd of eyes behind everything */
function crowd(n,open,c,seed,bx,by){const v=view(),w=v[2]-v[0],h=v[3]-v[1];o.save();o.imageSmoothingEnabled=false;for(let i=0;i<n;i++){const x=v[0]+h2(i,1,seed)*w,y=v[1]+h2(i,2,seed)*h*.86,s=.35+h2(i,3,seed)*1.1,u=cl((open-h2(i,4,seed)*.7)*6),l=life*(.2+.15*h2(i,5,seed))+h2(i,6,seed)*5,f=l%1,m=u<.2?0:u<.6?1:f<.03?0:f<.06||f>.96?1:3;if(!m)continue;const a=Math.atan2(by-y,bx-x);o.drawImage(EyE.look(m,1+((Math.round(a/TAU*8)%8)+8)%8,c),x-s/2,y-s/2,s,s)}o.restore()}
/* the ball, with whatever face it wears */
function ball(x,y,r,a={}){if(face===null)face=env.newFace();const M=env.mood[a.m||'curious']||{},to={...env.newFace(),...M},l=a.look||[0,0],e=1-Math.exp(-G.dt*12);to.x=l[0];to.y=l[1];to.tt=life%50;if(M.shake&&!calm){to.x+=Math.sin(life*41)*.12;to.y+=Math.cos(life*37)*.08}for(const n in to)if(typeof to[n]==='number'&&n!=='tt')face[n]+=(to[n]-face[n])*e;face.tt=to.tt;
  /* a soft body: what is asked of it arrives with a wobble */
  const A=a.sq||0,g=a.ang||0,X1=A*Math.cos(2*g),Y1=A*Math.sin(2*g);ev+=(420*(X1-ea)-20*ev)*G.dt;ea+=ev*G.dt;eb+=(Y1-eb)*e;ea=cl(ea,-.7,.7);const m=Math.hypot(ea,eb),tr=()=>{o.beginPath();o.ellipse(x,y,r*Math.exp(m),r*Math.exp(-m),Math.atan2(eb,ea)/2,0,TAU)};o.lineWidth=.05;env.ball(o,x,y,r,tr,ea,eb,face,a.spin||0);G.ball=[x,y,r]}
/* parts of what is on the picture are torn off and hang beside it */
function erode(x,y,r,k,sd=1){const[X0,Y0]=scr(x,y),R=r*U*cs.z*D,n=9,s=R*2/n;o.save();o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=h2(i,j,sd),u=k*1.5-a;if(u<=0)continue;const f=h2(i+3,j,tick>>1),dx=(i-n/2+.5)*u*s*(.7+f)+(f-.5)*s*2*u,dy=(j-n/2)*u*s*.6-u*u*s*3,x0=X0-R+i*s|0,y0=Y0-R+j*s|0,w=Math.ceil(s);if(x0<0||y0<0||x0+w>b.width||y0+w>b.height)continue;o.drawImage(b,x0,y0,w,w,x0+dx|0,y0+dy|0,w,w);if(a<k*.62){o.fillStyle=f>.8?'#fff':'#000';o.fillRect(x0,y0,w,w)}}o.restore()}
function man(x,y,pose,look={},r=.62,rig=blue){rig.draw(o,x,y,r,pose,{seed:3,tick,...look})}
const clip=(n,T,a)=>Rig.clip(n,Math.floor(T*24)/24,a),cp=(n,a)=>clip(n,life,a); // moves at 24 poses a second
function burst(x,y,n,c,v=6,s=.16,g=9,a0=0,a1=TAU){if(rew)return;for(let i=0;i<n;i++){const a=rnd(a0,a1),w=v*rnd(.2,1);bits.push({x,y,vx:Math.cos(a)*w,vy:Math.sin(a)*w,t:rnd(.4,1.2),l:1.2,c:Array.isArray(c)?c[i%c.length]:c,s:s*rnd(.5,1.5),g})}if(bits.length>420)bits.splice(0,bits.length-420)}
function dust(dt){for(const a of bits){a.t-=dt;a.vy+=a.g*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;if(a.y>0&&a.vy>0&&a.g>0&&!G.nofloor){a.y=0;a.vy*=-.35;a.vx*=.6}if(a.t>0)px(a.x,a.y,a.s*Math.min(1,a.t*3),a.c)}bits=bits.filter(a=>a.t>0)}
const ringAt=(x,y,r=6,s=.5,d=.6)=>{if(!rew)rings.push({x,y,r,s,d,t:0})};
/* a ray of black squares with a white core; w: how thick, u 0..1: how much of its life is over */
function ray(x0,y0,x1,y1,w,u,red){const l=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/l,uy=(y1-y0)/l,k0=(1-inn(u))*w,q=.16;for(const[f,c,z]of[[1.35,red?C.red:'#fff',1],[1.1,'#000',2],[.42,'#fff',3]])for(let d=0;d<l;d+=q){const a=h2(d/q|0,tick,z*9),s=k0*f*(.72+.5*a);if(s<.05)continue;const X1=x0+ux*d,Y1=y0+uy*d;o.fillStyle=c;o.fillRect(Math.round((X1-s/2)/q*2)*q/2,Math.round((Y1-s/2)/q*2)*q/2,s,s)}}
const aimLine=(x0,y0,x1,y1)=>{const l=Math.hypot(x1-x0,y1-y0);for(let d=0;d<l;d+=.3)if(h2(d*10|0,tick,4)>.4)px(x0+(x1-x0)*d/l,y0+(y1-y0)*d/l,.09,C.red)};
/* keys that go down, floating above whoever pressed them */
function keys(x,y,L,u,c=C.blue){const e=back(cl(u*5)),dn=u>.25&&u<.6?.08:0,fade=1-sg(u,.8,1);if(u<=0||fade<=0)return;o.save();o.globalAlpha=fade;o.translate(x,y);o.scale(e,e);let w=L.reduce((a,s)=>a+(s.length>1?1.15:.72)+.14,-.14),X0=-w/2;for(const s of L){const v=s.length>1?1.15:.72;o.fillStyle=C.ink;o.beginPath();o.roundRect(X0,-.3,v,.76,.16);o.fill();o.fillStyle='#fffdf5';o.beginPath();o.roundRect(X0,-.36+dn,v,.68,.16);o.fill();text(s,X0+v/2,-.01+dn,.38,c);X0+=v+.14}o.restore()}
function marquee(x,y,w,h,c=C.blue){o.save();o.lineWidth=.06;o.setLineDash([.2,.14]);o.lineDashOffset=-life*1.4;o.strokeStyle='#fff';o.strokeRect(x,y,w,h);o.lineDashOffset=-life*1.4+.17;o.strokeStyle=c;o.strokeRect(x,y,w,h);o.setLineDash([]);o.fillStyle='#fff';for(const i of[0,.5,1])for(const j of[0,.5,1])if(i!==.5||j!==.5){px(x+w*i,y+h*j,.18,c);px(x+w*i,y+h*j,.1,'#fff')}o.restore()}
/* a real window, its pixels a whole number of screen pixels */
const win=(a,x,y)=>{const d=Win.dialog(a),z=Math.max(1,Math.round(D*Math.min(W/430,H/520))),[X1,Y1]=scr(x,y);o.save();o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;o.drawImage(d,Math.round(X1-d.width*z/2),Math.round(Y1-d.height*z/2),d.width*z,d.height*z);o.restore()};
const look=(x,y,z=1,s=6)=>{const e=s>90?1:1-Math.exp(-G.dt*s);cam.x+=(x-cam.x)*e;cam.y+=(y-cam.y)*e;cam.z+=(z-cam.z)*e};
/* open the picture for the world, close it */
function world(f){cs={x:cam.x+(calm?0:rnd(-1,1)*shake*.22),y:cam.y+(calm?0:rnd(-1,1)*shake*.18),z:cam.z};const m=U*cs.z*D;o.setTransform(m,0,0,m,(W/2-cs.x*U*cs.z)*D,(H*.46-cs.y*U*cs.z)*D);f();o.setTransform(D,0,0,D,0,0)}
const fill=c=>{const v=view();rect(v[0]-1,v[1]-1,v[2]-v[0]+2,v[3]-v[1]+2,c)};
function flat(f){o.save();o.setTransform(D,0,0,D,0,0);f();o.restore()}

/* ================= music: one beat clock, a pattern for every mood. It goes on while the picture waits ================= */
const MUS={
  dread:[.62,(n,T)=>{if(n%4===0)k.pad([-34,-27],T,2.4,.1,260);if(n%8===5)k.slide(210,190,T,1.4,.05,'triangle',.5);if(n%16===11)k.bell(3,T,.02,-.6)}],
  chase:[.1,(n,T)=>{const B=[-24,-24,-12,-24,-24,-21,-24,-12,-24,-24,-12,-24,-19,-24,-17,-12],r=[0,0,-2,3][(n>>5)%4];if(n%4===0)k.thump(T,.5,150);if(n%8===4)k.air(T,.12,.2,2200,900,.002,.2,.6);k.bass(B[n%16]+r,T,.09,.13,6);if(n%16===14||n%16===6)k.blip(r+[7,12,10,15][(n>>4)%4],T,.045,.1,.4);if(n%2)k.air(T,.03,.04,8000,6000,.001,0,2)}],
  safe:[.27,(n,T)=>{const c=[[-12,-5,0,4],[-15,-8,-3,4],[-17,-10,-5,2],[-14,-7,-2,5]][(n>>4)%4];if(n%16===0){k.pad([c[0]-12,c[1],c[2]],T,4.6,.045,520);k.bass(c[0]-12,T,1.2,.07,2)}if(n%2===0)k.pluck(c[(n>>1)%4]+12*((n>>3)%2),T,.05,.9,Math.sin(n)*.5,.8)}],
  fight:[.094,(n,T)=>{const r=[0,0,3,-2,0,0,5,6][(n>>4)%8],m=n%16;if(m===0||m===6||m===10||m===3&&n&16)k.thump(T,.62,175);if(m===4||m===12){k.air(T,.16,.34,2600,700,.002,.35,.5);k.thump(T,.22,320)}k.bass(-24+r+(m%4===2?12:0),T,.085,.16,8);if(m%2)k.air(T,.03,.05,9000,7000,.001,0,2);if([0,3,6,9,12,14].includes(m))k.blip(r+[0,7,12,10,15,12][[0,3,6,9,12,14].indexOf(m)],T,.05,.11,m%4?.4:-.4);if(n%64===0)k.pad([-24+r,-12+r,-5+r],T,5,.06,900)}],
  key:[.42,(n,T)=>{const c=[[-9,-2,3,7],[-7,0,5,9],[-12,-5,0,4],[-5,2,7,11]][(n>>3)%4];if(n%8===0)k.pad([c[0]-12,c[1],c[2]],T,3.8,.07,620);k.bell(c[(n*3)%4]+12+12*(n%3===2),T,.035,Math.sin(n*1.7)*.7)}]};
const now=()=>env.audio().currentTime-T0;
function music(m){mode=m;beat=0;if(k)G.nb=now()+.05}
function play(){if(!k||!mode)return;const[d,f]=MUS[mode];if(G.nb<now()-.3)G.nb=now()+.02;while(G.nb<now()+.14){f(beat++,G.nb);G.nb+=d}}
const lvl=(v,c=.1)=>{if(k)k.M.gain.setTargetAtTime(v*env.vol(),env.audio().currentTime,c)};

/* ================= the scenes ================= */
const RUN=[0,0,-1.3,-1.3,.7,.7,-.9,0,0,0,0,0],RW=5,END=44.2,fl=x=>RUN[cl(Math.floor(x/RW),0,11)],ceil=x=>fl(x)-3.5,smooth=x=>{const a=fl(x-1.1),c=fl(x+1.1),u=x/RW-Math.round(x/RW);return a===c?a:mix(a,c,io(sg(u*RW,-1.1,1.1)))};
function tunnel(x0,x1){o.beginPath();for(let x=x0;x<x1;x+=RW)o.lineTo(x,ceil(x+.1)),o.lineTo(Math.min(x+RW,x1),ceil(x+.1));for(let x=x1;x>x0;x-=RW)o.lineTo(x,fl(x-.1)),o.lineTo(Math.max(x-RW,x0),fl(x-.1));o.closePath()}
function paper(f,line=true){fill(C.rock);const v=view();for(let j=Math.floor(v[1]/1.2);j<v[3]/1.2;j++)for(let i=Math.floor(v[0]/1.2);i<v[2]/1.2;i++)if((i+j)&1)rect(i*1.2,j*1.2,1.2,1.2,C.rock2);f();o.fillStyle=C.way;o.fill();o.save();o.clip();o.fillStyle=C.dot;for(let j=Math.floor(v[1]);j<v[3];j++)for(let i=Math.floor(v[0]);i<v[2];i++)disc(i,j+.5,.045,C.dot);o.restore();if(line){f();o.lineWidth=.1;o.lineJoin='round';o.strokeStyle=C.ink;o.stroke()}}
const room=()=>{o.beginPath();o.rect(-9,-3.7,12.2,3.7)};
/* the void where the fight is: his own ground, a grid that runs to the horizon */
function arena(){fill(C.void);const v=view();o.strokeStyle=C.grid;o.lineWidth=.035;o.beginPath();for(let i=-26;i<=26;i++){o.moveTo(i*.55,0);o.lineTo(i*3.4,9)}for(let j=0;j<9;j++){const y=((j+life*.7%1)/9)**2*9;o.moveTo(v[0],y);o.lineTo(v[2],y)}o.stroke();o.lineWidth=.02;o.globalAlpha=.55;o.beginPath();for(let x=Math.floor(v[0]);x<v[2];x++){o.moveTo(x,v[1]);o.lineTo(x,0)}for(let y=Math.floor(v[1]);y<0;y++){o.moveTo(v[0],y);o.lineTo(v[2],y)}o.stroke();o.globalAlpha=1;for(let i=0;i<26;i++){const y=v[1]+((h2(i,1,9)*20+life*(.4+h2(i,2,9)))%(-v[1]||1));px(v[0]+h2(i,3,9)*(v[2]-v[0]),y,.08+.1*h2(i,4,9),i%4?C.blue:C.cyan)}rect(v[0],-.03,v[2]-v[0],.07,C.cyan)}
const door=(x,y,w,h,k0,c=C.gold)=>{const v=h>w,l=(v?h:w)/2*k0;o.fillStyle=c;for(const s of[0,1]){o.beginPath();v?o.roundRect(x-w/2,s?y+h/2-l:y-h/2,w,l,.08):o.roundRect(s?x+w/2-l:x-w/2,y-h/2,l,h,.08);o.fill()}if(k0>.97){disc(x,y,.27,C.ink);o.lineWidth=.07;o.strokeStyle=C.red;o.beginPath();o.moveTo(x-.1,y-.1);o.lineTo(x+.1,y+.1);o.moveTo(x+.1,y-.1);o.lineTo(x-.1,y+.1);o.stroke()}};
const denied=n=>({title:'ball.exe',icon:'x',small:1,text:['Access is denied.','Path not found.','This exit is in use.'][n],buttons:['OK']});

/* 1. the end of the chapter, with a good minute left, or so it seems */
const clear={len:3.5,in(){music('');look(0,-.6,1,99);G.amt=0},f(){const g=sg(t,1.75,3.1);G.amt=g*.85;G.nofloor=1;
  at(.02,()=>{if(k){const T=now();[0,4,7,12,16].forEach((n,i)=>{k.pluck(n,T+.1+i*.11,.2,.8);k.bell(n+12,T+.1+i*.11,.03,0)});k.pad([-12,-5,0,4],T+.1,1.7,.1,1400);k.thump(T+.1,.6)}});at(1.75,()=>{Foley.play('glitch',{v:.7});if(k)k.slide(620,60,now(),1.5,.2,'sawtooth')});at(2.15,()=>Foley.play('horror',{v:.55,r:.8}));at(2.75,()=>Foley.play('whoosh',{v:.9}));at(3.1,()=>Foley.play('glitch',{v:.8,r:.7}));
  world(()=>{fill(C.rock);for(let i=0;i<22;i++){const a=i*TAU/22+life*.1,R=20*out(sg(t,0,.6));o.beginPath();o.moveTo(0,-.4);o.lineTo(Math.cos(a)*R,Math.sin(a)*R);o.lineTo(Math.cos(a+TAU/44)*R,Math.sin(a+TAU/44)*R);o.fillStyle=C.rock2;o.fill()}
    const s=say('จบบทที่ 1'),e=back(sg(t,.05,.5)),wide=Math.min(7.2,W/U*.84);o.save();o.translate(0,-.2);o.scale(e,e*(1+.05*Math.sin(life*7)));text(s,.08,.1,1.9,C.ink,'center',wide);text(s,0,0,1.9,C.way,'center',wide);o.restore();text(say('ผ่านครบ 36 ด่าน'),0,1.35,.5,C.gold,'center',wide);
    const hop=.46,n=Math.floor(t/hop),u=t/hop%1,x=t<2.5?mix(-2.6,1.5,sg(t,0,2.05)):1.5+inn(sg(t,2.6,3.1))*12,y=-1.75-(t<2.05?4*u*(1-u)*1.05:0);if(t<2.05&&n!==G.n){G.n=n;if(k)k.pop(n*2,now(),.12)}
    const F0=-8+7.6*inn(sg(t,2.1,3.5));if(t>1.9)ooze((X1,Y1)=>X1-F0-1.6*Math.sin(Y1*.7),1.5);ball(x,y,.42,{m:t<1.8?'joy':t<2.5?'shock':'terror',look:t<1.8?[.5,-.2]:[-1,.1],sq:t<2.05?(u<.16?-.28*(1-u*6):.12*Math.abs(1-2*u)):t>2.6?.35:-.1})})}};

/* 2. the run */
const run={len:6.2,in(){music('chase');G.n=-1;look(1.5,-1.6,1,99)},f(dt){const v=t<5.15?t:5.15,bx=1+v*8.1,u=t*2.35%1,hopH=t<5.15?4*u*(1-u)*1.25:0,by=smooth(bx)-.42-hopH,crash=t>5.15,gap=mix(7,3.1,sg(t,.4,4.6)),F0=(crash?1+5.15*8.1:bx)-gap+(crash?inn(sg(t,5.3,6.2))*.8:0),ey=smooth(F0-1)-1.8;G.amt=.12+.3*sg(t,3,5.2)+.35*sg(t,5.2,6.2);G.nofloor=1;
  {const n=Math.floor(t*2.35);if(n!==G.n&&!crash){G.n=n;Foley.play('land',{v:.35,r:1.5+.1*(n%3)});burst(bx,smooth(bx),5,C.ink,3,.1)}}
  look(crash?END-2.6:bx-1.0,smooth(bx)-1.6,crash?1.35:mix(1.02,.9,sg(t,0,3)),crash?7:9);
  for(const[i,x]of[[0,14.6],[1,29.4]])at((x-1)/8.1+.03,()=>{Foley.play('slam',{v:.7,r:1.2-.15*i});quake(.5);burst(x,smooth(x)-1.7,12,C.gold,5)});
  at(.05,()=>Foley.play('whoosh',{v:.7}));at(1.1,()=>Foley.play('swing',{v:.5}));at(2.55,()=>Foley.play('riser',{v:.5,r:1.4}));at(3.05,()=>{Foley.play('laser',{v:.8,r:.8});quake(.6)});at(4.2,()=>Foley.play('whoosh',{v:.8,r:.8}));
  at(5.15,()=>{Foley.play('slam',{v:1});Foley.play('boom',{v:.8});quake(1.3);music('dread');burst(END,-.8,34,[C.rock2,C.ink,C.rock],8,.2);ringAt(END-.4,-.8,5,.6)});
  world(()=>{paper(()=>tunnel(-10,END));const vv=view();
    for(const x of[7,8,21,22,36,37]){const y=fl(x);o.fillStyle=C.red;o.beginPath();for(let i=0;i<3;i++){o.moveTo(x+i*.33,y);o.lineTo(x+.165+i*.33,y-.42);o.lineTo(x+.33+i*.33,y)}o.fill()}
    for(const x of[14.6,29.4])door(x,fl(x)-1.75,.42,3.5,bx>x+.2?1:sg(bx,x-6,x+.4)*.66);
    o.fillStyle='rgba(21,21,43,.5)';if(!crash)for(let i=0;i<12;i++){const s=(h2(i,1,3)+life*(1.6+h2(i,2,3)))%1;o.fillRect(vv[2]-s*(vv[2]-vv[0]+4),vv[1]+h2(i,3,3)*(vv[3]-vv[1]),1+2*h2(i,4,3),.03)}
    ooze((x,y)=>{const f=fl(x),w=Math.min(Math.abs(y-f),Math.abs(y-f+3.5)),z=Math.max(0,1-w/1.3);return x-F0-2.3*z*z+(y>f||y<f-3.5?.7:0)},1.4);
    const[a,c]=toward(F0-1.7,ey,bx,by);eye('run',F0-1.7,ey,1.25,t<.5?sg(t,.1,.4):1.05,a,c,.6);
    if(t>2.55&&t<3.05)aimLine(F0-1,ey,bx+1.5,ceil(bx)+.2);if(t>3.05&&t<3.35)ray(F0-1,ey,bx+4,ceil(bx)+.4,.55,sg(t,3.05,3.35),1);
    ball(crash?END-.36-.5*sg(t,5.45,5.9):bx,by+(crash?0:0),.42,{m:crash?'dizzy':t<1?'shock':'terror',look:[crash?.6:t%1.6<.7?-1:1,0],sq:crash?-.5*Math.exp(-(t-5.15)*7):.26-.4*Math.max(0,.18-u)*3,ang:0,spin:bx/.42});dust(dt)})}};

/* 3. no way left */
const corner={len:3.6,in(){look(-.2,-1.6,1,99);G.amt=.2},f(dt){const R=mix(9.5,2.45,io(sg(t,.7,3))),bx=mix(1.2,2.7,io(sg(t,.2,2.4))),tremble=calm?0:Math.sin(life*47)*.018;G.amt=.2+.25*sg(t,1.5,3);look(mix(-.2,.5,sg(t,1,3)),-1.65,mix(1,1.22,sg(t,1.6,3.2)),4);
  [[.55,3.1,-1.7],[1.0,.7,-3.6],[1.45,-1.2,0]].forEach(([T,x,y],i)=>at(T,()=>{Foley.play('slam',{v:.8,r:1.15-.1*i});quake(.45);burst(x,y,9,C.gold,4)}));at(2.35,()=>{Foley.play('horror',{v:.95});quake(.8);ringAt(-1.6,-2,6,.45)});at(1.6,()=>Foley.play('riser',{v:.55,r:.9}));
  world(()=>{paper(room);door(3.1,-1.7,.36,1.7,sg(t,.35,.55));door(.7,-3.6,1.7,.36,sg(t,.8,1));door(-1.2,-.02,1.7,.36,sg(t,1.25,1.45));
    ooze((x,y)=>R-Math.hypot(x-2.2,(y+1.35)*1.12),1.3);const op=back(sg(t,2.35,2.6)),[a,c]=toward(-1.5,-2.1,bx,-.4);if(op>0)eye('big',-1.5+Math.sin(life*.8)*.08,-2.15,1.35,op*1.1*(life%4.1<.12?0:1),a,c,.5);
    ball(bx+tremble,-.42,.42,{m:t<1.7?'worry':t<2.35?'fear':'terror',look:t<.55?[.9,-.1]:t<1?[-.2,-.9]:t<1.5?[-.8,.6]:[-1,-.5],sq:-.12-.05*Math.sin(life*9)});dust(dt);
    [[.62,1.7,-2.2],[1.07,.2,-2.9],[1.52,-.7,-1.1]].forEach(([T,x,y],i)=>{if(t>T&&t<2.5+i*.12)win(denied(i),x-.6,y)})})},
  hold:[[3.6,[{w:'eye',s:'จ น มุ ม แ ล้ ว'},{w:'eye',s:'ไ ม่ มี ใ ค ร ห นี อ อ ก จ า ก นี่ ไ ด้'}]]]};

/* 4. deleted, nearly */
const devour={len:5.5,in(){lvl(.55,.8)},f(dt){const e=io(sg(t,.2,4.2)),R=mix(2.45,.72,e),K=sg(t,1.2,4.3);G.amt=.45+.5*e-(t>4.55?.5*sg(t,4.55,4.7):0);look(mix(.5,2.6,e),mix(-1.65,-.55,e),mix(1.22,2.5,e),6);
  [.3,1.35,2.25,2.95,3.5,3.95,4.3].forEach((T,i)=>at(T,()=>{Foley.play('heart',{v:1.1,r:1+.09*i,len:.9});quake(.12+.05*i);G.pump=1}));[1.3,2.1,2.7,3.3,3.8].forEach((T,i)=>at(T,()=>Foley.play('glitch',{v:.4+.08*i,r:1.5-.16*i})));at(3.6,()=>Foley.play('riser',{v:.7,r:.8}));at(4.55,()=>{lvl(0,.02);Foley.stop()});at(5.05,()=>{Foley.play('magic',{v:.8,r:1.5});Foley.play('charge',{v:.35,r:1.8})});G.pump=Math.max(0,(G.pump||0)-dt*4);
  world(()=>{paper(room);ooze((x,y)=>R-Math.hypot(x-2.68,y+.44)+.12*G.pump,1.2);const[a,c]=toward(1,-1.6,2.7,-.4);if(t<4.5)eye('big',mix(-1.5,1.35,e),mix(-2.15,-1.35,e),mix(1.35,.75,e),1.1,a,c,.7);
    ball(2.7+(calm?0:Math.sin(life*53)*.02),-.42,.42*(1+.05*G.pump),{m:t<4.4?'terror':'fear',look:t<4.4?[-.8,-.5]:[0,.4],sq:-.14});if(K>0)erode(2.7,-.42,.46,K*.62,7);
    if(t>1&&t<4.55)win({title:'Deleting...',text:'ball.exe',bar:Math.min(.94,Math.round(K*16)/16),w:190},mix(1.6,2.75,e),mix(-1.9,-1.02,e))});
  /* everything stops. One line of light */
  if(t>4.55){const u=sg(t,4.55,4.62),l=sg(t,5.05,5.5);flat(()=>{o.fillStyle=`rgba(0,0,0,${u*.93})`;o.fillRect(0,0,W,H);if(l>0){const w=2+inn(l)*W*.5,x=W*.5;o.fillStyle=C.blue;o.fillRect(x-w*.9,0,w*1.8,H);o.fillStyle='#fff';o.fillRect(x-w/2,0,w,H)}})}}};

/* 5. him */
const DX=1.1,DY=-1.15;const inside=(R0,dt)=>{paper(room);ooze((x,y)=>R0-Math.hypot(x-DX,y-DY),1.5)};
function banner(u){flat(()=>{const e=out(sg(u,0,.14)),x=inn(sg(u,.86,1)),h=Math.min(H*.62,W*.9),y=H*.46;o.save();o.translate(W/2+(1-e)*-W*1.2+x*W*1.3,y);o.transform(1,0,-.18,1,0,0);o.fillStyle=C.ink;o.fillRect(-W*1.2,-h/2-10,W*2.4,h+20);o.fillStyle=C.blue;o.fillRect(-W*1.2,-h/2,W*2.4,h);o.beginPath();o.rect(-W*1.2,-h/2,W*2.4,h);o.clip();o.fillStyle='#5b7bff';for(let i=-6;i<30;i++)o.fillRect(((i*90+life*900)%(W*2.7))-W*1.3,-h/2,34,h);
    o.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<14;i++)o.fillRect(W-((h2(i,1,5)+life*(1.4+h2(i,2,5)))%1)*W*2.4,(h2(i,3,5)-.5)*h,W*.3*h2(i,4,5),3);o.restore();
    const V=H>W,c=V?W*.17:Math.min(H*.17,W*.2),px0=W*(V?.5:.29)-(1-e)*W+x*W+u*14;mini.draw(o,px0,y+c*(V?.55:1.75),c,clip('hold',life,{eye:'angry',ly:0,turn:.3}),{line:'#ffffff',shade:['#2440d8',-1,-1,.9],seed:2,tick});
    const s=out(sg(u,.12,.24)),z=Math.min(W*(V?.24:.2),H*.26);o.save();o.translate(W*(V?.5:.7)+(1-s)*W*.6+x*W-u*18,y+(V?h*.27:0));o.scale(1+.6*(1-s),1);o.textAlign='center';o.textBaseline='middle';o.font=`700 ${z}px ${F}`;o.fillStyle=C.ink;o.fillText('BLUE',6,-z*.1+7);o.fillStyle='#fff';o.fillText('BLUE',0,-z*.1);o.font=`600 ${Math.max(15,z*.24)}px ${F}`;o.fillStyle=C.gold;o.fillText(say('เพื่อนเก่าในกำแพง'),0,z*.56);o.restore()})}
const rescue={len:5,in(){lvl(1,.02);music('');look(1.1,-1.5,1.25,99);cam.z=1.7;G.dx=DX;G.dy=DY;G.integ=1},f(dt){const r=3.05*back(sg(t,.12,.6));G.dr=t>.12?r:0;G.amt=.95;G.neg=t<.07?2:t<.15?1:t<.2?3:0;G.flash=t>.2?.7*(1-sg(t,.2,.5)):0;look(1,-1.55,1.12,3);
  at(.01,()=>{Foley.play('crash',{v:1});Foley.play('punch',{v:.9,r:.7});Foley.play('boom',{v:.9,at:.05});quake(1.8);ringAt(.4,-.2,9,1,.8);burst(.4,0,60,[C.blue,C.cyan,'#fff',C.ink],12,.2,14,-Math.PI,0)});at(.14,()=>{Foley.play('blast',{v:.6,r:1.4});burst(DX,DY,60,'#000',13,.24,4)});at(1.0,()=>{Foley.play('parry',{v:.75});Foley.play('magic',{v:.6});ringAt(DX,DY,4,.3)});at(1.35,()=>music('safe'));
  at(1.7,()=>{Foley.play('swing',{v:1,r:.8});Foley.play('hit2',{v:.8,at:.12});Foley.play('laser',{v:.35,r:.6,at:.1})});at(3.7,()=>Foley.play('whoosh',{v:.7}));
  world(()=>{inside(Math.max(.8,r+.25),dt);const x=.35,y=t<.02?-1:0;man(x,y,t<.75?clip('land',t+.05):clip('hold',t-.75),{flash:t<.2?1:0});
    ball(2.35,-.42-(t>.9&&t<1.4?.5*Math.sin(sg(t,.9,1.4)*Math.PI):0),.42,{m:t<.9?'shock':t<3.6?'awe':'relief',look:[-1,-.35],sq:t<.4?-.3:0});dust(dt)});if(t>1.7&&t<3.8){banner((t-1.7)/2.1);G.dr=0;G.amt=t<1.8||t>3.68?.8:.08}},
  hold:[[5,[{s:'ฉันหาทางเข้ามาตั้งนาน! นายยังอยู่ครบทุกพิกเซลใช่ไหม',m:'relief',c:'hold'}]]]};

/* 6. inside the circle. Outside, it keeps hitting */
const talk={len:.5,in(){G.integ=.96;G.want=.96;G.po=1.6},f(dt){G.dr=3.05*(1+.012*Math.sin(life*2.1)-.05*(G.kick||0));G.dx=DX;G.dy=DY;G.amt=.9;G.integ+=(G.want-G.integ)*(1-Math.exp(-dt*3));G.kick=Math.max(0,(G.kick||0)-dt*3.2);look(.95+(G.lean||0),-1.5+(H>W?.55:.25),1.14+(G.zm||0),3);const L=line()||{};
  if((G.po-=dt)<0){G.po=mix(1.2,2.7,G.integ);G.kick=1;G.pa=rnd(-2.9,-1.2);const x=DX+Math.cos(G.pa)*3.05,y=DY+Math.sin(G.pa)*3.05;Foley.play('hit2',{v:.5,r:.75,pan:Math.cos(G.pa)*.7});Foley.play('parry',{v:.22,r:.7+.3*G.integ});if(G.integ<.6)Foley.play('glass',{v:.4,r:1.2});quake(.35+.4*(1-G.integ));ringAt(x,y,3,.35,.45);burst(x,y,14,[C.cyan,'#fff',C.blue],4,.12,6)}
  world(()=>{inside(3.3,dt);const a=G.pa||-2,ex=DX+Math.cos(a)*(4.35-.55*(G.kick||0)),ey=DY+Math.sin(a)*(4.1-.5*(G.kick||0)),[lx,ly]=toward(ex,ey,1.2,-.6);eye('out',ex,ey,1.15,1.1,lx,ly,.6);
    if(L.holo){const x=1.45,y=-2.15+.06*Math.sin(life*2),e=back(sg(G.lt,.1,.45));o.save();o.translate(x,y);o.scale(e,e);o.fillStyle='rgba(57,92,255,.92)';o.fillRect(-.95,-.62,1.9,1.24);for(let i=0;i<8;i++)rect(-.95,-.62+((i*.16+life*.3)%1.24),1.9,.03,'rgba(127,216,255,.5)');key(0,.02,.5,C.gold,life*1.2,'#fffdf5');o.restore();o.strokeStyle=C.cyan;o.lineWidth=.03;o.beginPath();o.moveTo(.95,-1.35);o.lineTo(x-.9,y+.6);o.moveTo(.95,-1.35);o.lineTo(x+.9,y+.6);o.stroke()}
    man(.35,0,cp(L.c||'hold',L.turn?{turn:L.turn,lx:.5}:{}),{slip:G.kick>.7&&G.integ<.6?.3:0});ball(2.35,-.42,.42,{m:L.m||'relief',look:L.look||[-1,-.3],sq:-.03+.03*Math.sin(life*3)});dust(dt)})},
  hold:[[.5,[
    {s:'วงนี้คืออาณาเขตของฉัน บั๊กทุกชนิดเข้ามาไม่ได้',m:'awe',c:'hold',look:[-.3,-.9]},
    {s:'นายหายใจก่อนก็ได้ ถามมาเลย',m:'curious',c:'hold',ask:['มันจะอยู่ได้นานแค่ไหน','นายทำแบบนี้ได้ยังไง'],re:['ถ้ามันหยุดทุบ ก็อีกนานเลย แต่ดูท่ามันจะไม่หยุดนะ','อยู่ในกำแพงมานาน ก๊อป วาง ย้อนกลับ ฉันทำได้หมดแหละ'],m2:['worry','awe']},
    {s:'อึก... มันเริ่มแกะโค้ดของวงนี้ออกแล้ว',m:'fear',c:'strain',look:[-.4,-.9],fx(){G.want=.62;Foley.play('glass',{v:.8});Foley.play('glitch',{v:.6});quake(.9);G.po=.3}},
    {w:'eye',s:'ไ ฟ ล์ นี้ เ ป็ น ข อ ง ข้ า',m:'terror',c:'strain',look:[-1,-.8],fx(){G.want=.5;Foley.play('horror',{v:.7,r:.9});quake(1)}},
    {s:'ฟังนะ ข้างหน้ามีที่ที่มันตามเข้าไปไม่ได้ ชื่อว่า ปริศนาของกุญแจ',m:'curious',c:'hold',holo:1,look:[-.6,-.9],fx(){Foley.play('magic',{v:.6,r:1.2})}},
    {s:'ฉันจะถ่วงมันไว้ตรงนี้ นายต้องไปคนเดียว',m:'worry',c:'strain',look:[-1,-.2],fx(){G.want=.36;Foley.play('glass',{v:.6,r:.85})}},
    {s:'ไม่ต้องทำหน้าแบบนั้น ฉันไม่ได้ลบกันง่าย ๆ หรอก',m:'brave',c:'wave',look:[-1,-.3]}]]]};

/* 7. the way out */
const KEYP=[[0,1,2],[1,2,3]];
function key(x,y,s,c,a=0,hole=C.void){const w=Math.cos(a);o.save();o.translate(x,y);o.scale(s*(Math.abs(w)<.12?.12:w),s);o.fillStyle=c;o.fillRect(-.12,-.1,.24,1);o.fillRect(.1,.5,.3,.18);o.fillRect(.1,.76,.22,.16);o.beginPath();o.arc(0,-.42,.44,0,TAU);o.fill();o.fillStyle=hole;o.beginPath();o.arc(0,-.42,.18,0,TAU);o.fill();o.restore()}
function gate(x,y,w,h,u,shut){if(u<=0)return;const e=back(cl(u*1.6));o.save();o.translate(x,y);o.scale(1-shut,1);o.beginPath();o.rect(-w/2*e,-h/2*e,w*e,h*e);o.fillStyle=C.blue;o.fill();o.clip();for(let i=0;i<9;i++){const f=(i/9+life*.55)%1;o.strokeStyle=i%2?C.cyan:'#ffffff';o.lineWidth=.07*(1-f);o.strokeRect(-w/2*(1-f),-h/2*(1-f),w*(1-f),h*(1-f))}key(0,0,.42,C.gold,life*2,C.blue);o.restore();if(shut<.9)marquee(x-w/2*(1-shut),y-h/2,w*(1-shut),h)}
const send={len:5.2,in(){},f(dt){G.dx=DX;G.dy=DY;const br=sg(t,3.05,3.35);G.integ=mix(.36,.05,sg(t,2.2,3.05));G.dr=t<3.05?3.05-.12*sg(t,2.2,3):0;G.amt=t<3.05?.95:.5;G.flash=t>3.05&&t<3.3?.5*(1-br):0;look(t<3?1.2:.3,-1.45,t<3?1.14:mix(1.2,1.95,io(sg(t,3.5,4.4))),4);
  at(.15,()=>Foley.play('swing',{v:.6,r:1.3}));at(.75,()=>{Foley.play('magic',{v:.9});Foley.play('laser',{v:.3,r:1.6});ringAt(2.5,-1.7,2.5,.25)});at(1.75,()=>{Foley.play('punch',{v:.9,r:1.2});Foley.play('whoosh',{v:.9,at:.05});quake(.7);burst(2,-.5,18,[C.blue,C.cyan],7,.13)});at(2.1,()=>{Foley.play('magic',{v:.6,rev:1,r:1.4});music('')});at(2.35,()=>Foley.play('glass',{v:.6}));at(2.7,()=>Foley.play('glass',{v:.8,r:.85}));
  at(3.05,()=>{Foley.play('glass',{v:1,r:.7});Foley.play('blast',{v:.9});quake(1.6);ringAt(DX,DY,9,.9,.8);for(let i=0;i<50;i++){const a=i/50*TAU;burst(DX+Math.cos(a)*3,DY+Math.sin(a)*3,2,[C.cyan,'#fff',C.blue],7,.22,9,a-.6,a+.6)}});at(3.9,()=>Foley.play('riser',{v:.6,r:1.1}));at(4.75,()=>{Foley.play('whoosh',{v:1,r:.8});Foley.play('swing',{v:.9})});
  world(()=>{const R=t<3.05?3.3:mix(3.3,2.05,out(sg(t,3.05,4.3)));paper(room);ooze((x,y)=>R-Math.hypot(x-(t<3.05?DX:mix(DX,.35,br)),y-DY),1.6);const[a,c]=toward(-2.4,-2.6,.4,-1);eye('out',mix(-3.2,-1.9,sg(t,3.05,4.2)),-2.5,1.2,1.1,a,c,.7);
    gate(2.45,-1.25,1.35,1.9,sg(t,.5,1),inn(sg(t,2.15,2.4)));if(t<.75)marquee(2.45-.67*out(sg(t,.1,.5)),-1.25-.95*out(sg(t,.1,.5)),1.35*out(sg(t,.1,.5)),1.9*out(sg(t,.1,.5)));
    const P0=t<.75?clip('talk',0,{R:[mix(1.3,2.1,sg(t,.1,.5)),mix(-1.2,.2,sg(t,.1,.5))],turn:.6}):t<1.45?cp('hold',{turn:.5}):t<2.1?clip('punch',t-1.55):t<3.05?cp('strain'):t<4.7?Rig.mix(Rig.pose('hit'),clip('guard',life,{dir:-1}),out(sg(t,3.05,3.5))):clip('guard',life,Rig.pose('dash'));
    man(.35+(t>1.55&&t<2.1?.45*Math.sin(sg(t,1.55,2.1)*Math.PI):0)-(t>4.7?14*inn(sg(t,4.7,5.2)):0),0,t>3.5?{...P0,dir:-1}:P0,{slip:t>3.05&&t<3.25?.5:0});
    if(t<2.12){const u=sg(t,1.75,2.1),x=mix(1.75,2.45,u),y=mix(-.42,-1.25,u)-.5*Math.sin(u*Math.PI);ball(t<1.75?mix(2.35,1.7,io(sg(t,.9,1.6))):x,t<1.75?-.42:y,.42*(1-.8*inn(u)),{m:t<.8?'worry':t<1.4?'awe':'fear',look:t<1.4?[.7,-.7]:[-1,-.2],sq:u>0?.4:0,ang:-.7})}dust(dt)})}};

/* 8. the fight. Everything he does is a function of the time, so that he can take it back */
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
  arena();if(G.many)crowd(38,G.many,C.red,3,bx,by-1);
  ooze((x,y)=>{const a=Math.hypot((x-ex)/1.15,(y-ey)/Math.max(.6,es))-2.15*sw,c=x+5.1-.5*Math.sin(y*1.3),f=y+.35+(x-ex)*.3;return Math.min(a,c,Math.max(f,x+1.2),y<0?9:x+.4)},red?1.9:1.3);
  eye('foe',ex,ey,er,eo,charge?(lx*.5):lx,charge?0:ly,red?1:.4,es);
  if(T<2.95)for(const[i,h]of BEAM.entries()){const[a,c]=POS[i];if(T>h-.32&&T<h)aimLine(ex,ey,a,c-.8);if(T>=h&&T<h+.24){const d=toward(ex,ey,a,c-.8);ray(ex+d[0]*1.3,ey+d[1]*1.3,a+d[0]*4,c-.8+d[1]*4,.6,(T-h)/.24,1)}}
  if(T>=5.05&&T<5.6){const u=(T-5.05)/.55;for(let i=0;i<46;i++){const a=i/46*TAU,r=1.6+7*out(u);px(ex+Math.cos(a)*r,ey+Math.sin(a)*r,.34*(1-u)+.05,i%3?'#000':C.red)}const q0=sg(T,5.18,5.27)*(1-sg(T,5.4,5.6));if(q0>0)ray(ex+1,ey,mix(ex+1,ex+3.2,q0),mix(ey,ey+.6,q0),.5,1-q0,1)}
  if(charge)for(let i=0;i<40;i++){const u=(h2(i,1,8)+T*1.7)%1,a=h2(i,2,8)*TAU,r=4.6*(1-u);px(ex+Math.cos(a+u)*r,ey+Math.sin(a+u)*r,.08+.16*u,i%3?'#000':'#fff')}
  if(wall){const n=11,up=sg(T,8.3,8.75);for(let j=0;j<n;j++)for(let i=0;i<2;i++){if(j/n>up)continue;const life0=h2(i,j,21)*.75+.12*Math.abs(j-6)+.25*i,dead=T>9+life0*1.25;const x=1.05+i*.42+(j%2?.12:0),y=-.36*(j+1);if(dead){if(Math.abs(T-9-life0*1.25)<dt&&!rew)burst(x,y,5,[C.blue,C.cyan],6,.14,8,-1.4,1.4);continue}rect(x,y,.4,.32,C.cyan);rect(x+.04,y+.04,.32,.24,h2(i,j,tick)>.85?'#fff':C.blue)}}
  if(mega){const u=sg(T,8.9,10.3),d=sg(T,8.9,9),wx=T<10.05?1.05:6;ray(ex+1.2,ey+.35,mix(ex+1.2,wx,d),mix(ey+.35,-1.35,d),1.25,u>.92?(u-.92)*12:0,1)}
  for(const[a,c,z,l]of tr)man(a,c,z,l);for(const[a,c,z,l]of cop)man(a,c,z,{line:C.cyan,...l});man(bx,by,ps,{line:'#ffffff',...lk});
  if(fist>0&&T<11){const v=sg(T,10.75,10.95),r=.3+1.15*back(fist),x=mix(bx+.9,ex+.2,inn(v)),y=mix(by-2.6,ey-1.05,inn(v))-.1*Math.sin(life*20),s=.16;for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++)if(Math.hypot(i,j)*s<=r&&h2(i,j,31)<fist*1.6){rect(x+(i-.5)*s,y+(j-.5)*s,s+.005,s+.005,C.blue)}for(let i=0;i<24;i++){const u=(h2(i,1,6)+T*2)%1,a=h2(i,2,6)*TAU,q0=r+2.4*(1-u);if(v<=0)px(x+Math.cos(a)*q0,y+Math.sin(a)*q0,.12,i%2?C.cyan:'#fff')}}
  if(T>2.95&&T<3.35){const[a,c]=POS[3];marquee(a-1.05,c-2.05,2.1,2.15)}
  return[bx,by,ex,ey]}
/* two pairs of eyes across a cut */
function standoff(u){const c0=W/2,m=H*.5,sl0=H*.1*(1-2*u*.2);for(const s of[0,1]){o.save();o.beginPath();if(s){o.moveTo(0,m+sl0);o.lineTo(W,m-sl0);o.lineTo(W,H);o.lineTo(0,H)}else{o.moveTo(0,0);o.lineTo(W,0);o.lineTo(W,m-sl0-6);o.lineTo(0,m+sl0-6)}o.clip();const e=out(sg(u,s*.18,.3+s*.18));o.fillStyle=s?C.blue:'#000';o.fillRect(0,0,W,H);
    if(s){const R=Math.min(W*.62,H*.62),x=c0+(1-e)*W*.8-u*24;mini.draw(o,x,m+R*1.9,R,Rig.pose('guard',{eye:'angry',L:null,R:null,turn:-.18,lean:0,sq:0}),{seed:1,tick,res:30});o.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<10;i++)o.fillRect(W-((h2(i,1,2)+life*2)%1)*W*1.5,m+h2(i,2,2)*H*.5,W*.25,3)}
    else{const r=Math.min(W*.42,H*.4);o.save();o.translate(c0-(1-e)*W*.8+u*24,m*.52);eye('cut',0,0,r,.62,.1,.6,.8);o.restore()}o.restore()}o.strokeStyle='#fff';o.lineWidth=6;o.beginPath();o.moveTo(0,m+sl0-3);o.lineTo(W,m-sl0-3);o.stroke()}
const fight={len:13.4,in(){G.dr=0;G.flash=0;G.amt=.12;G.nofloor=0;G.many=0;look(.1,-2.1,1,99);bits=[];music('fight');lvl(1)},f(dt){let T=t;rew=t>RW0&&t<RW1;G.rew=rew?1:0;if(rew)T=RW0-(t-RW0)*1.6;else if(t>=RW1)T=t;const big=sg(T,8.9,9.3)*(1-sg(T,10.2,10.5));G.amt=.1+.2*big+(T>5.05&&T<6?.35:0)+(T>10.95&&T<11.6?.4:0);G.neg=0;for(const h of HIT)if(!rew&&t>=h&&t<h+.035)G.neg=1;if(!rew){if(t>=10.95&&t<11.03)G.neg=2;else if(t<11.1&&t>11.03)G.neg=1;else if(t<11.17&&t>11.1)G.neg=3}G.flash=t>11.17?.8*(1-sg(t,11.17,11.7)):t>RW1&&t<RW1+.2?.5*(1-sg(t,RW1,RW1+.2)):0;
  const up=sg(t,10.2,10.6)*(1-sg(t,10.75,11));look(-.05,-2.15-1.5*up,(W>H?1:.98)+.07*big-.14*up,up?11:5);
  at(.02,()=>{Foley.play('swing',{v:.8});Foley.play('hit1',{v:.7,at:.05})});at(.3,()=>Foley.play('hit2',{v:.8}));at(1.1,()=>Foley.play('whoosh',{v:.8}));
  for(const[i,h]of BEAM.entries()){at(h-.32,()=>Foley.play('charge',{v:.28,r:2.4,len:.32}));at(h-.05,()=>Foley.play('magic',{v:.35,r:2.4,len:.3,pan:.4}));at(h,()=>{Foley.play('laser',{v:.85,r:.85+.12*i});quake(.55);burst(POS[i][0]+1.4,POS[i][1]-.2,16,['#000','#fff',C.red],7,.18)})}
  at(3.0,()=>Foley.play('zap',{v:.4,r:1.8}));for(let i=0;i<5;i++)at(3.3+i*.07,()=>Foley.play('zap',{v:.35,r:1.2+i*.18}));
  HIT.forEach((h,i)=>{at(h-.13,()=>Foley.play('whoosh',{v:.45,r:1.3+.08*i}));at(h,()=>{Foley.play(i%2?'hit1':'punch',{v:.8,r:.95+.07*i,pan:-.35});Foley.play('hit2',{v:.4,r:1.2});if(i===5)Foley.play('slam',{v:.9});quake(.4+.1*i);ringAt(EX+.6,EY,3.5,.35+.06*i,.4);burst(EX+1,EY,16,['#000','#fff',C.blue],9,.2)})});
  at(5.05,()=>{Foley.play('blast',{v:.95,r:.85});Foley.play('horror',{v:.5,r:1.3});quake(1.4);ringAt(EX,EY,9,.9,.7)});at(5.27,()=>{Foley.play('punch',{v:1,r:.75});Foley.play('glitch',{v:.7})});at(5.67,()=>{Foley.play('slam',{v:.9});quake(.8);burst(3.5,-1.4,24,[C.blue,C.cyan],7,.18)});at(5.9,()=>{Foley.play('land',{v:.8,r:.7});lvl(.25,.05)});
  if(p<RW0&&t>=RW0){Foley.play('zap',{v:.6,r:.8});Foley.play('riser',{v:.9,rev:1,r:1.2});Foley.play('blast',{v:.55,rev:1,r:1.6});Foley.play('glitch',{v:.5,rev:1,at:.5});lvl(.5,.1)}
  at(RW1,()=>{Foley.play('parry',{v:.8});lvl(1,.02);ringAt(EX+2.8,EY,4,.4)});at(7.55,()=>{Foley.play('blast',{v:.6});quake(.7);ringAt(EX,EY,8,.6,.6)});at(8,()=>{Foley.play('land',{v:.9});Foley.play('charge',{v:.85,r:1.5})});at(8.3,()=>{for(let i=0;i<6;i++)Foley.play('hit2',{v:.28,r:1.2+i*.14,at:i*.07})});
  at(8.9,()=>{Foley.play('ray',{v:1,r:.7});Foley.play('ray',{v:.9,r:.62,at:.75});Foley.play('crash',{v:.7,r:.9});quake(1.3)});if(t>8.9&&t<10.2)quake(.42);[9.3,9.6,9.85].forEach((h,i)=>at(h,()=>Foley.play('glass',{v:.6,r:1-.1*i})));at(10.1,()=>{Foley.play('glass',{v:.9,r:.7});Foley.play('blast',{v:.7});quake(1);burst(1.4,-1.6,40,[C.blue,C.cyan,'#fff'],10,.2)});at(10.17,()=>{Foley.play('whoosh',{v:1,r:.7});Foley.play('riser',{v:.8,r:2.2});lvl(.35,.05)});
  at(10.95,()=>{lvl(0,.01);Foley.play('punch',{v:1.1,r:.55});Foley.play('crash',{v:1.1});Foley.play('boom',{v:1,at:.04});Foley.play('slam',{v:.9,r:.6});quake(2.4);ringAt(EX,EY,12,1.3,1);burst(EX,EY,130,['#000','#000','#fff',C.blue,C.red],15,.3,11)});at(11.6,()=>{Foley.play('land',{v:.9});music('dread');lvl(.8,.4)});
  if(t<1.15){flat(()=>standoff(t/1.15));return}
  world(()=>{const[bx,by]=brawl(T,dt);dust(rew?0:dt);if(T>2.95&&!rew){keys(1.3,-2.75,['Ctrl','C'],sg(t,2.95,3.3));keys(1.3,-2.75,['Ctrl','V'],sg(t,3.3,4.1))}if(t>RW0-.25&&t<RW1+.5)keys(.9,-3.9,['Ctrl','Z'],mix(.01,.95,sg(t,RW0-.25,RW1+.5)),C.red);if(t>8.25&&t<9.2)keys(2.6,-3.2,['F','I','R','E'],sg(t,8.25,9.3))});if(rew)flat(()=>{o.fillStyle='#fff';const s=Math.min(W,H)*.045;for(const i of[0,1]){o.beginPath();o.moveTo(W/2-s*.1+i*s*1.05-s,H*.17);o.lineTo(W/2-s*.1+i*s*1.05,H*.17-s*.62);o.lineTo(W/2-s*.1+i*s*1.05,H*.17+s*.62);o.fill()}})},
  hold:[[13.4,[{s:'ฮึ... หมดแค่นี้เองเหรอ',c:'tease'},{w:'eye',s:'เ พิ่ ง เ ริ่ ม',fx(){G.many=.01;Foley.play('horror',{v:1});quake(1.2);lvl(1,.1)}},{s:'ดี! กำลังสนุกเลย',c:'guard',fx(){music('fight')}}]]],
  live(dt){if(G.many)G.many=Math.min(2,G.many+dt*.9)}};
/* 9. and we do not get to see the end of it */
const clash={len:2.1,in(){look(0,-1.7,1.05,99)},f(dt){const u=inn(sg(t,.15,.62));G.amt=.2+.6*u;G.neg=t>.62&&t<.7?2:t>=.7&&t<.78?1:0;look(0,-1.6,1.05+.5*u,8);at(.1,()=>{Foley.play('swing',{v:1,r:.8});Foley.play('whoosh',{v:1,r:.7});Foley.play('riser',{v:.7,r:2.4})});at(.62,()=>{Foley.play('punch',{v:1,r:.8});Foley.play('crash',{v:1,r:1.1});quake(2);ringAt(0,-1.6,10,1)});at(.8,()=>{music('');lvl(0,.02);Foley.stop()});
  if(t>.8){flat(()=>{o.fillStyle='#000';o.fillRect(0,0,W,H)});G.amt=0;return}
  world(()=>{arena();crowd(38,2,C.red,3,0,-1.6);const ex=mix(EX,-1.2,u);ooze((x,y)=>Math.min(Math.hypot((x-ex)/1.2,y+2.1)-2.2-u,x+5-3*u),2);eye('foe',ex,-2.1,1.55,1.25,1,.1,1);const x=mix(1.5,.8,u)+.9*Math.sin(sg(t,0,.15)*Math.PI);for(let i=3;i>0;i--)man(x+i*.45*u,0-.8*u,Rig.pose('punch',{dir:-1}),{gone:.3+i*.18,tint:[C.cyan,1]});man(x,-.8*u,t<.15?Rig.pose('wind',{dir:-1}):Rig.pose('punch',{dir:-1}),{line:'#ffffff'});dust(dt)})}};

/* 10. somewhere quiet */
const N0='#2a1a4a',N1='#3b2566',N2='#5a3a8c';
const keysX={len:7.4,in(){G.dr=0;G.amt=0;G.many=0;G.nofloor=0;bits=[];ea=eb=ev=0;look(0,-1.9,1,99);cam.y=-3.4;lvl(1,.1)},f(dt){look(0,mix(-1.95,-2.2,sg(t,4,5.4)),mix(1.12,.94,io(sg(t,3,5))),2.2);G.amt=t>1.75&&t<2.1?.25:0;
  at(.5,()=>{Foley.play('magic',{v:.7});});at(.9,()=>Foley.play('whoosh',{v:.5,r:.8}));const L=[1.35,1.95,2.3];L.forEach((T,i)=>at(T,()=>{Foley.play('land',{v:.8-.25*i,r:1.1+.2*i});burst(0,0,10-3*i,[N2,C.gold],3,.1)}));at(1.5,()=>music('key'));at(1.8,()=>{Foley.play('magic',{v:.6,rev:1,r:1.6});Foley.play('glitch',{v:.25,r:1.6})});at(3.4,()=>{Foley.play('boom',{v:.35,r:.7});if(k)k.pad([-21,-14,-9,-2],now(),3.4,.1,900)});at(4.5,()=>{if(k)[3,7,10,15,19].forEach((n,i)=>k.bell(n+12,now()+i*.09,.05,(i-2)*.3))});at(5.9,()=>{for(let i=0;i<10;i++)Foley.play('zap',{v:.12,r:2.6,at:i*.055,len:.05})});
  world(()=>{const v=view();fill(N0);for(let i=0;i<7;i++){const x=(i-3)*2.6,h=6+h2(i,1,4)*5;rect(x-.8,-h,1.6,h,N1);rect(x-.8,-h,1.6,.3,N2)}for(let i=0;i<34;i++){const y=-((h2(i,1,7)*9+life*(.12+.2*h2(i,2,7)))%9);px(v[0]+h2(i,3,7)*(v[2]-v[0])+Math.sin(life+i)*.2,y,.05+.06*h2(i,4,7),i%3?C.gold:'#fff')}
    /* the door */const e=out(sg(t,2.6,4)),g=1+.02*Math.sin(life*2);o.save();o.globalAlpha=.25+.75*e;o.translate(0,0);o.fillStyle=N2;o.beginPath();o.moveTo(-1.75,0);o.lineTo(-1.75,-3.4);o.arc(0,-3.4,1.75,Math.PI,0);o.lineTo(1.75,0);o.fill();o.fillStyle='#1b1030';o.beginPath();o.moveTo(-1.4,0);o.lineTo(-1.4,-3.4);o.arc(0,-3.4,1.4,Math.PI,0);o.lineTo(1.4,0);o.fill();o.fillStyle=N2;o.fillRect(-.05,-4.8,.1,4.8);for(let j=0;j<4;j++)for(const s of[-1,1]){o.beginPath();o.roundRect(s*.72-.45,-1.15-j*1.02,.9,.72,.1);o.strokeStyle=N2;o.lineWidth=.06;o.stroke()}
    o.fillStyle=C.gold;o.beginPath();o.arc(0,-2.2,.62*g,0,TAU);o.fill();o.fillStyle='#1b1030';o.beginPath();o.arc(0,-2.36,.2,0,TAU);o.fill();o.beginPath();o.moveTo(-.1,-2.3);o.lineTo(.1,-2.3);o.lineTo(.2,-1.82);o.lineTo(-.2,-1.82);o.fill();o.restore();
    if(e>.5){o.globalAlpha=(e-.5)*.24;for(let i=0;i<9;i++){const a=i/9*TAU+life*.15;o.beginPath();o.moveTo(0,-2.2);o.lineTo(Math.cos(a)*7,-2.2+Math.sin(a)*7);o.lineTo(Math.cos(a+.22)*7,-2.2+Math.sin(a+.22)*7);o.fillStyle=C.gold;o.fill()}o.globalAlpha=1}
    /* keys that go round, none of them alike */for(let i=0;i<6;i++){const u=back(sg(t,3+i*.13,3.6+i*.13)),a=i/6*TAU+life*.5;if(u<=0)continue;const x=Math.cos(a)*3.1*(W>H?1.15:.98),y=-2.5+Math.sin(a)*1.45;o.globalAlpha=.55+.45*Math.sin(a)**2;key(x,y,.42*u,[C.gold,'#ff5c8a','#5cf0c4',C.cyan,'#fffdf5','#ff9a2e'][i],life*1.3+i,N0);o.globalAlpha=1}
    /* the way he came shuts behind him, and a little blue stays */gate(0,-4.6,1.35,1.5,sg(t,.45,.9),inn(sg(t,1.75,2.0)));if(t>1.95)for(let i=0;i<5;i++){const u=sg(t,2+i*.1,5.5+i*.2);if(u<1&&u>0)px(-1+Math.sin(life*1.4+i*2)*.5+i*.24,-4.6+u*4.5,.14,C.blue)}
    if(t>.85){const y=t<L[0]?mix(-4.5,-.42,sg(t,.85,L[0])**2):t<L[1]?-.42-1.1*4*sg(t,L[0],L[1])*(1-sg(t,L[0],L[1])):t<L[2]?-.42-.35*4*sg(t,L[1],L[2])*(1-sg(t,L[1],L[2])):-.42,x=mix(0,-1,sg(t,2.5,3.1)*0);let hit=0;for(const T of L)if(t>=T)hit=Math.exp(-(t-T)*9);ball(x,y,.42*back(sg(t,.85,1.05)),{m:t<1.4?'fear':t<2.4?'dizzy':t<3.1?'worry':t<4.6?'awe':t<5.8?'awe':'firm',look:t<2.4?[0,.4]:t<3.1?[0,-1]:t<5.6?[Math.sin(life*.9)*.5,-.8]:[.2,-.4],sq:-.34*hit+(t<L[0]?.24:0),ang:t<L[0]?Math.PI/2:0})}dust(dt)});
  if(t>4.4)flat(()=>{const e=back(sg(t,4.4,4.9)),y=H*.2,f=Math.min(W*.1,H*.1,64);o.textAlign='center';o.textBaseline='middle';o.save();o.translate(W/2,y);o.scale(e,e);o.font=`700 ${f}px ${F}`;o.lineJoin='round';o.strokeStyle='#1b1030';o.lineWidth=f*.26;const s=say('ปริศนาของกุญแจ');o.strokeText(s,0,0);o.fillStyle=C.gold;o.fillText(s,0,0);o.restore();
    const S='TO BE CONTINUED',n=Math.min(S.length,(t-5.9)*18|0);if(n>0){o.font=`700 ${Math.max(17,f*.42)}px ui-monospace,Menlo,Consolas,monospace`;const w=o.measureText(S).width;o.textAlign='left';o.fillStyle='#fffdf5';o.fillText(S.slice(0,n)+(life%1<.55?'_':''),W/2-w/2,y+f*1.15)}})},
  hold:[[7.4,[]]]};
const SCENES=[clear,run,corner,devour,rescue,talk,send,fight,clash,keysX];

/* ================= waiting, words, taps ================= */
const seg=self.Intl&&Intl.Segmenter?new Intl.Segmenter(['th','en'],{granularity:'word'}):null,cut=s=>{const a=seg?[...seg.segment(s)].map(w=>w.segment):s.split(/(?<= )/),r=[];for(const w of a)/^[\s!?.,…]+$/.test(w)&&r.length?r[r.length-1]+=w:r.push(w);return r};
let words=[],shown=0,cur=null,pick=0;const line=()=>cur&&(cur.re&&cur.done&&cur.m2?{...cur,m:cur.m2[pick]}:cur);
function put(s){const badly=cur&&cur.w==='eye',a=badly?s.split(' '):cut(s);words=a.map((w,i)=>{const e=$('span');e.textContent=w;e.style.setProperty('--r',((i*37)%17-8)+'deg');return e});txt.replaceChildren(...words);txt.setAttribute('aria-label',s);shown=calm?words.length:0;if(calm)words.forEach(e=>e.className='wd');G.lt=0}
function talkOn(L){cur=L;ask.textContent='';sayB.className='say in'+(L.w==='eye'?' bad':'');void sayB.offsetWidth;who.textContent=L.w==='eye'?'EyE':'Blue';put(say(L.s));L.fx&&L.fx()}
function hold(h){held=h;li=0;if(h[1].length)talkOn(h[1][0]);else{go.textContent=say(si===SCENES.length-1?'จบบท':'แตะเพื่อดูต่อ');go.className='go in'}}
function release(){held=null;cur=G.cur=null;sayB.className='say';go.className='go';hi++}
function tap(){if(!on||leaving||!held)return;if(!held[1].length){Foley.play('land',{v:.4,r:1.6});release();return}if(G.lt<.15)return;if(shown<words.length){shown=words.length;for(const e of words)if(!e.className)e.className='wd';return}if(cur.ask&&!cur.done)return;Foley.play('land',{v:.3,r:1.9});if(++li<held[1].length)talkOn(held[1][li]);else release()}
function answer(i,e){if(cur.done)return;cur.done=1;pick=i;Foley.play('zap',{v:.3,r:1.6});for(const c of ask.children)c.className=c===e?'yes':'no';setTimeout(()=>{if(on&&cur){ask.textContent='';put(say(cur.re[i]))}},calm?0:300)}
box.addEventListener('pointerdown',e=>{if(!e.target.closest('.ask button,.skp'))tap()});go.onclick=e=>e.stopPropagation();skp.onclick=()=>finish();
addEventListener('keydown',e=>{if(!on)return;if(e.code==='Escape'){e.preventDefault();finish()}else if((e.code==='Space'||e.code==='Enter')&&!e.target.closest?.('.ask button,.skp')){e.preventDefault();tap()}},true);
function words_(dt){if(!cur)return;G.lt=(G.lt||0)+dt;const badly=cur.w==='eye';if(shown<words.length&&G.lt>.18){const a=shown|0;shown=Math.min(words.length,shown+dt*(badly?7:10));for(let i=a;i<shown;i++){const e=words[i];if(e&&!e.className){e.className='wd';if(badly)Foley.play('glitch',{v:.16,r:rnd(.5,.8),len:.07});else if(k)k.pop(12+((i*5)%9),now(),.05)}}}
  const full=shown>=words.length;sayB.classList.toggle('wait',full&&!(cur.ask&&!cur.done));if(full&&cur.ask&&!cur.done&&!ask.firstChild)cur.ask.forEach((a,i)=>{const e=$('button');e.textContent=say(a);e.style.animationDelay=.08+i*.09+'s';e.onclick=()=>answer(i,e);ask.append(e)});
  /* who is speaking, close up */if(pf.k!==tick){pf.k=tick;pg.setTransform(1,0,0,1,0,0);pg.clearRect(0,0,180,180);if(!badly){const c=line().c||'hold',P0=Rig.clip(c==='strain'?'strain':c==='tease'?'talk':c==='wave'?'wave':'talk',life,{eye:c==='strain'?'pain':c==='tease'||c==='wave'?'happy':life%3.1<.12?'shut':'dot',ly:0,...(!full&&tick%4<2?{sq:.35}:{})});mini.draw(pg,90,164,50,P0,{line:'#fffdf5',seed:1,tick,z:4,res:12})}}}

/* ================= running it ================= */
function next(){if(si+1>=SCENES.length){finish();return}si++;t=0;p=-1;hi=0;held=null;rings=[];G.n=-1;G.dt=.016;SCENES[si].in();}
function resize(w,h){if(!on)return;W=w;H=h;D=Math.min(devicePixelRatio||1,2,Math.sqrt(1.5e6/(W*H)));b.width=Math.round(W*D);b.height=Math.round(H*D);U=Math.min(W/(W>H?11.4:8.4),H/7.6);sl=null}
function start(e,cb){env=e;on=true;leaving=false;done=cb;si=-1;life=0;face=null;ea=eb=ev=0;G={dt:.016,integ:1};bits=[];cur=null;for(const s of SCENES)for(const h of s.hold||[])for(const L of h[1])delete L.done;box.hidden=false;box.className='';skp.textContent=say('ข้าม');sayB.className='say';go.className='go';resize(e.W,e.H);const a=e.audio();k=null;if(a){Foley.init(a,e.out(),e.vol);const gof=()=>{if(!on||k)return;k=synth(a,e.out()||a.destination,a.currentTime,0);T0=a.currentTime;k.M.gain.value=e.vol()};a.state==='running'?gof():a.resume().then(gof).catch(()=>{})}next()}
function finish(){if(leaving||!on)return;leaving=true;mode='';lvl(0,.08);sayB.className='say';go.className='go';box.classList.add('bye');const f=done;done=null;f&&f()}
function stop(){on=leaving=false;box.hidden=true;Foley.stop();if(k)k.M.gain.value=0;k=null;cur=null;held=null;rew=false}
function frame(real){if(!on)return;const dt=Math.min(real,.05);life+=dt;acc+=dt*12;while(acc>=1){acc--;tick++}G.dt=dt;G.neg=0;G.flash=0;G.rew=0;const S=SCENES[si];p=t;if(!held&&!leaving){const h=(S.hold||[])[hi];t+=dt;if(h&&t>=h[0]){t=h[0];hold(h)}}
  shake=Math.max(0,shake*Math.exp(-dt*6)-dt*.02);for(const r of rings)r.t+=dt;rings=rings.filter(r=>r.t<r.d);if(held&&S.live)S.live(dt);o.setTransform(D,0,0,D,0,0);o.globalAlpha=1;o.imageSmoothingEnabled=true;S.f(dt);rew=false;play();words_(dt);post();
  if(!held&&!leaving&&t>=S.len)next()}
return{start,stop,frame,resize,tap,get on(){return on},get leaving(){return leaving},get canvas(){return show},get dbg(){return{si,t,held:!!held,li,n:SCENES.length,G,bad,gl:!!gl}},jump(i,T=0){release();hi=0;si=i-1;next();t=T;p=T;if(SCENES[si].hold&&SCENES[si].hold[0][0]<T)hi=1}}})();
