/* Black holes. The picture round one is bent like light round a heavy thing (a lens drawn on the graphics chip),
   the ball lies under the same lens and is bent by it, and if it goes in it winds round and round and is born again.
   The way out has the same glass and the same pull, only friendly: nothing to be seen until the ball comes near, then a dark heart opens in the door and takes it in */
const Hole=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU_=Math.PI*2,SUCK=1.2,ZONE=.95; // the lens covers this much of the pull
const cl=v=>v<0?0:v>1?1:v,sm=v=>(v=cl(v))*v*(3-2*v),h=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let env=null,near=null,sw=null,born=null,T=0,hum=null;
/* ---------- the lens ---------- */
let gl=null,gc=null,u={},bad=false;const TX=[],bc=document.createElement('canvas'),bg2=bc.getContext('2d');let held=null;const sc=document.createElement('canvas'),sg=sc.getContext('2d',{alpha:false});
function make(){if(gl||bad)return!!gl;try{gc=document.createElement('canvas');gl=gc.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)throw 0;
  const sh=(t,q)=>{const o=gl.createShader(t);gl.shaderSource(o,q);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o},p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D s,b;uniform float bl,sk;uniform float N,w,t,h,fl,br,ba,fed,m0;uniform vec2 bp;uniform vec3 A,B,C;
  void main(){vec2 p=vec2(gl_FragCoord.x,N-gl_FragCoord.y)/N*2.-1.;float r=length(p);if(r>=1.){gl_FragColor=vec4(0.);return;}
  float fall=1.-r,f=pow(fall,1.5),rh=h*(1.+.2*w+.55*fl),db=length(p-bp);
  float rr=r-(1.15+2.9*w)*rh*rh/max(r,.03)*smoothstep(1.,.35,r)+sin(r*36.-t*10.)*.015*w*fall+sin(db*42.-t*15.)*.022*ba*exp(-db*4.)*smoothstep(1.,.7,r);
  float a=atan(p.y,p.x)-f*(.32*m0+3.7*w+.2*sin(t*1.7)*w);
  vec3 col=texture2D(s,clamp(vec2(cos(a),sin(a))*rr*.5+.5,.001,.999)).rgb;
  /* the ball is one more picture under the same glass: bent by the very same rule as the grid, and drawn out along the way it turns */
  vec4 k=vec4(0.);if(bl>.5){for(int i=0;i<16;i++){float o=float(i)/15.,q=a+sk*o;vec4 v=texture2D(b,vec2(cos(q),sin(q))*rr*.5+.5);v*=i==0?1.:.62*(1.-o);k+=v*(1.-k.a);if(abs(sk)<.004)break;}}
  col*=mix(1.,smoothstep(rh,rh*3.4,r),.5+.4*w);
  col+=A*exp(-abs(r-rh*1.7)*8.)*(.16+.3*w)*fall;
  float c=cos(-.36),n=sin(-.36);vec2 m=vec2(p.x*c-p.y*n,p.x*n+p.y*c),d=vec2(m.x,m.y/.28);float dr=length(d)/rh,da=atan(d.y,d.x);
  float flow=sin(da*3.-t*5.5+dr*5.)+.6*sin(da*7.-t*9.-dr*8.)+.5*sin(da*2.-t*3.+dr*13.);
  float I=smoothstep(1.28,1.5,dr)*(1.-smoothstep(3.1+w*.6,3.9+w*.6,dr))*clamp(.66+.26*flow+.3*cos(da)-(dr-1.5)*.2,0.,1.);
  float front=step(0.,m.y);I*=1.-(1.-front)*(1.-smoothstep(rh,rh*1.05,r));
  float q=r/rh,ha=atan(m.y,m.x),halo=smoothstep(1.13,1.2,q)*(1.-smoothstep(1.5,1.95,q))*clamp(.55-m.y/rh*.5,0.,1.)*clamp(.78+.3*sin(ha*5.-t*6.)+.25*cos(ha),0.,1.);
  col*=smoothstep(rh-.008,rh+.008,r);
  col=mix(col,vec3(1.),(1.-smoothstep(.004,.016,abs(r-rh*1.07)))*.9);
  float G=max(I,halo);vec3 tone=mix(A,B,smoothstep(.46,.52,G));tone=mix(tone,vec3(1.),smoothstep(.76,.82,G));
  tone=mix(tone,mix(C,vec3(1.),smoothstep(.6,.95,G)*.6),fed*.85);
  col=mix(col,tone,smoothstep(.14,.24,G)*.96);
  if(ba>.01){float ang=atan(p.y,p.x),bd=length(bp),da=ang-atan(bp.y,bp.x),sp=.2+w*w*2.6,K=2./(sp*sp);
    float m1=exp(-(1.-cos(da-.55*w))*K),rad=bd-sin(da)*.085*w,th=br*(.15+.95*m1);
    float arc=(1.-smoothstep(th*.55,th,abs(r-rad)))*smoothstep(.03,.4,m1)*(.82+.18*sin(ang*9.-t*11.));
    float m2=exp(-(1.+cos(da+.4*w))*K*1.7),r2=max(rh*1.34,rh*rh*2.6/max(bd,.02)),th2=br*.75*m2,twin=(1.-smoothstep(th2*.5,th2,abs(r-r2)))*smoothstep(.06,.4,m2);
    float lit=max(arc,twin)*ba*.85*step(rh*1.03,r);
    col+=C*exp(-abs(r-rad)*16.)*m1*ba*.35;
    col=mix(col,mix(C,vec3(1.),(1.-smoothstep(0.,th*.55,abs(r-rad)))*.55*m1),lit);}
  col=mix(col,vec3(1.),fl*smoothstep(.55,0.,r));
  k*=smoothstep(rh-.008,rh+.008,r);float e=smoothstep(1.,.88,r);gl_FragColor=vec4(col*e*(1.-k.a)+k.rgb,e*(1.-k.a)+k.a);}`));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  for(const k of['N','w','t','h','fl','A','B','C','br','ba','fed','m0','bp','s','b','bl','sk'])u[k]=gl.getUniformLocation(p,k);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.uniform1i(u.s,0);gl.uniform1i(u.b,1);for(const i of[1,0]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,TX[i]=gl.createTexture());for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});return true}catch(e){console.warn('lens',e);gl=null;bad=true;return false}}
/* ---------- sound ---------- */
function rumble(v){const a=env&&env.audio();if(!a)return;if(hum&&hum.a!==a)hum=null;if(!hum){if(v<.001)return;const g=a.createGain(),f=a.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=150;for(const[t,q]of[['sawtooth',41],['sawtooth',43.5],['sine',31]]){const o=a.createOscillator();o.type=t;o.frequency.value=q;o.connect(f);o.start()}f.connect(g).connect(env.out()||a.destination);hum={g,f,a,v:0}}
  if(Math.abs(v-hum.v)>.004||!v&&hum.v){hum.v=v;hum.g.gain.setTargetAtTime(v,a.currentTime,.08);hum.f.frequency.setTargetAtTime(110+v*900,a.currentTime,.1)}}
function score(fn){const a=env&&env.audio(),v=a?env.vol():0;if(v<.01)return;const k=synth(a,env.out()||a.destination,a.currentTime+.01,0);k.M.gain.value=v*.95;fn(k)}
/* ---------- the way out ---------- */
const DOOR={R:270,r:46,pull:3400};let door=null;
/* how far open its heart is, and how much of the picture is bent while it is hardly awake */
const heart=e=>e.k==='exit'?e.r/(e.R*ZONE)*(.12+.88*sm((e.gw||0)*1.25)):e.r/(e.R*ZONE),wake=e=>e.k==='exit'?sm((e.gw||0)*3):1;
/* everything that bends the picture just now */
const lenses=L=>{const A=L.ents.filter(e=>e.k==='hole'&&!(e.off>=1)),d=L.exit;if(d&&d.k==='exit'&&d.gw>.015)A.push(d);return A};
/* it takes hold of the ball: straight in, whatever way it was going. Once it has it, it does not let go */
function tug(d,b,dt){const x=d.x-b.x,y=d.y-b.y,q=Math.hypot(x,y);if(q>=DOOR.R||q<1||!env.clear(b.x,b.y,d.x,d.y))return false;const k=1-q/DOOR.R,ux=x/q,uy=y/q,f=DOOR.pull*(.22+.78*k);let vi=b.vx*ux+b.vy*uy,vs=b.vx*-uy+b.vy*ux;/* sideways and outwards it loses its speed, inwards it keeps it */vs*=Math.exp(-dt*(1.5+6*k));if(vi<0)vi*=Math.exp(-dt*(3+9*k));vi=Math.min(Math.max(vi,1100),vi+f*dt);b.vx=ux*vi-uy*vs;b.vy=uy*vi+ux*vs;return true}
/* ---------- every frame ---------- */
function update(real,L,b,live,quiet){
  T+=real;near=null;for(const e of L.ents){if(e.k!=='hole')continue;let w=0;const d=Math.hypot(b.x-e.x,b.y-e.y);if(live&&d<e.R&&env.clear(b.x,b.y,e.x,e.y))w=cl(1-(d-e.r)/(e.R-e.r));if(sw&&sw.e===e)w=1;
    e.gw=(e.gw||0)+(w-(e.gw||0))*(1-Math.exp(-real*(w>(e.gw||0)?9:3)));e.gph=(e.gph||0)+real*(.28+e.gw*1.1);e.fed=Math.max(0,(e.fed||0)-real*.7);if(live&&!sw&&(!near||e.gw>near.w))near={e,w:e.gw,d}}
  door=null;{const d=L.exit;if(d){d.k='exit';d.R=DOOR.R;d.r=DOOR.r;const q=Math.hypot(b.x-d.x,b.y-d.y),w=live&&d.s===undefined&&q<d.R&&env.clear(b.x,b.y,d.x,d.y)?cl(1-(q-d.r)/(d.R-d.r)):0;d.gw=(d.gw||0)+(w-(d.gw||0))*(1-Math.exp(-real*(w>(d.gw||0)?12:3)));if(d.gw<.002)d.gw=0;d.gph=(d.gph||0)+real*(.28+d.gw*1.6);if(d.gw>.015)door=d}}
  if(born&&(born.t+=real)>.85)born=null;
  rumble(quiet||!env?0:Math.min(.2,(sw?(sw.t<SUCK?.2:0):near?near.w*near.w*.17:door?door.gw*door.gw*.13:0))*env.vol())}
/* under the lens: where the pull begins, and dust on its way in */
function floor(x,e,col,css,ink){const w=e.gw||0,R=e.R;if(e.k==='exit'&&w<.015)return;x.save();x.lineCap='round';if(e.k==='exit')x.globalAlpha=sm(w*3);
  if(!calm){const Z=R*ZONE,a=.09+.29*w,g=x.createRadialGradient(e.x,e.y,e.r,e.x,e.y,Z),st=34-8*w;g.addColorStop(0,css(ink,a));g.addColorStop(.55,css(ink,a*.75));g.addColorStop(1,css(ink,0));x.strokeStyle=g;x.lineWidth=2.2;x.beginPath();
    for(let q=-Z+((Z%st)+st/2)%st;q<Z;q+=st){const l=Math.sqrt(Math.max(0,Z*Z-q*q));x.moveTo(e.x+q,e.y-l);x.lineTo(e.x+q,e.y+l);x.moveTo(e.x-l,e.y+q);x.lineTo(e.x+l,e.y+q)}x.stroke()}
  x.strokeStyle=css(col,.22+.6*w);x.lineWidth=3+2*w;x.setLineDash([2,20]);x.lineDashOffset=-e.gph*60;x.beginPath();x.arc(e.x,e.y,R,0,TAU_);x.stroke();x.setLineDash([]);
  x.lineWidth=4;x.strokeStyle=css(col,.35+.6*w);x.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU_+e.gph*.35,c=Math.cos(a),s=Math.sin(a),q=R-6-8*w*(1+Math.sin(T*9+i)),n=11;x.moveTo(e.x+c*(q+n)-s*n,e.y+s*(q+n)+c*n);x.lineTo(e.x+c*q,e.y+s*q);x.lineTo(e.x+c*(q+n)+s*n,e.y+s*(q+n)-c*n)}x.stroke();
  for(let i=0;i<30;i++){const k=(e.gph*(.6+h(i)*.7)+h(i+40))%1,at=k=>{const r=e.r+(R-e.r)*(1-k)**1.3,a=h(i+80)*TAU_+k*k*(4+3*w);return[e.x+Math.cos(a)*r,e.y+Math.sin(a)*r]},p=at(k),q=at(Math.max(0,k-.03-.05*w));
    x.strokeStyle=css(col,(.2+.65*w)*Math.min(1,k*5));x.lineWidth=1.5+3*h(i+7)*(1-k*.5);x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(p[0],p[1]);x.stroke()}
  x.restore()}
/* the lens itself, laid over what has been drawn so far */
/* which hole has the ball under its glass, if any */
function holder(L,ball){if(calm||!ball||bad)return null;if(sw)return sw.gone?null:sw.e;let m=null,v=1;for(const e of lenses(L)){const q=(Math.hypot(ball.x-e.x,ball.y-e.y)+ball.r*1.9)/(e.R*ZONE);if(q<v){v=q;m=e}}return m}
/* where a point on the glass takes its picture from: the shader's own sum, done once for the middle of the ball. The ball is laid there, so that it is seen where it really is */
function under(X,Y,e,fl,ba){const w=e.gw||0,r=Math.max(.001,Math.hypot(X,Y)),fall=1-r,f=Math.pow(Math.max(0,fall),1.5),rh=heart(e)*(1+.2*w+.55*fl),rr=r-(1.15+2.9*w)*rh*rh/Math.max(r,.03)*sm((1-r)/.65)+Math.sin(r*36-T*10)*.015*w*fall+Math.sin(-T*15)*.022*ba*sm((1-r)/.3),a=Math.atan2(Y,X)-f*(.32*wake(e)+3.7*w+.2*Math.sin(T*1.7)*w);return[Math.cos(a)*rr,Math.sin(a)*rr]}
/* paint(ctx): draws the ball in the units of the world */
function lens(x,cv,D,W,H,L,at,S,hz,ac,bg,ball,paint){
  held=holder(L,ball);if(calm)return;const all=lenses(L);if(held)all.sort((a,b)=>(a===held)-(b===held));for(const e of all){const[sx,sy]=at(e.x,e.y),half=e.R*ZONE*S;if(sx<-half||sy<-half||sx>W+half||sy>H+half)continue;if(!make()){held=null;return}const mine=e===held;
    const px=half*D,N=Math.max(64,Math.min(mine?960:640,Math.ceil(px*2/32)*32));if(sc.width!==N){sc.width=sc.height=N;gc.width=gc.height=N}
    sg.fillStyle=bg;sg.fillRect(0,0,N,N);const x0=sx*D-px,y0=sy*D-px,k=N/(px*2),a=Math.max(0,x0),b=Math.max(0,y0),c=Math.min(cv.width,x0+px*2),d=Math.min(cv.height,y0+px*2);if(c<=a||d<=b)continue;sg.drawImage(cv,a,b,c-a,d-b,(a-x0)*k,(b-y0)*k,(c-a)*k,(d-b)*k);
    const fl=sw&&sw.e===e?Math.max(0,1-Math.abs(sw.t-SUCK)/.22):0;
    gl.viewport(0,0,N,N);gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sc);gl.uniform1f(u.N,N);gl.uniform1f(u.w,e.gw||0);gl.uniform1f(u.t,T);gl.uniform1f(u.h,heart(e));gl.uniform1f(u.m0,wake(e));gl.uniform1f(u.fl,fl);{const q=e.k==='exit'?ac:hz;gl.uniform3f(u.A,q[0]/255,q[1]/255,q[2]/255)}gl.uniform3f(u.B,ac[0]/255,ac[1]/255,ac[2]/255);
    let ba=0,bx=2,by=2,br=.05;if(ball){const[qx,qy]=at(ball.x,ball.y),in_=!sw||sw.e===e&&!sw.gone,q=sw?cl(sw.t/SUCK):0;bx=(qx-sx)/half;by=(qy-sy)/half;br=ball.r*S/half*(1-.7*q*q);ba=in_?sm(((e.gw||0)-.08)/.5):0;if(ba<=0&&!mine){bx=by=2}
      gl.uniform3f(u.C,ball.c[0]/255,ball.c[1]/255,ball.c[2]/255)}
    gl.uniform2f(u.bp,bx,by);gl.uniform1f(u.br,br);gl.uniform1f(u.ba,ba*(mine?.3:1));gl.uniform1f(u.bl,mine?1:0);
    if(mine){if(bc.width!==N)bc.width=bc.height=N;else{bg2.setTransform(1,0,0,1,0,0);bg2.clearRect(0,0,N,N)}const[qx,qy]=at(ball.x,ball.y),X=(qx-sx)/half,Y=(qy-sy)/half,[mx,my]=under(X,Y,e,fl,ba*.3),z=S*D*k;bg2.setTransform(z,0,0,z,(mx+1)*N/2-ball.x*z,(my+1)*N/2-ball.y*z);bg2.save();paint(bg2);bg2.restore();
      gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bc);gl.activeTexture(gl.TEXTURE0);
      const dx=ball.x-e.x,dy=ball.y-e.y,om=(dx*(ball.vy||0)-dy*(ball.vx||0))/Math.max(400,dx*dx+dy*dy),w=e.gw||0;gl.uniform1f(u.sk,sw?.5+1.9*cl(sw.t/SUCK):Math.max(-.8,Math.min(.8,om*.13))*sm(w*1.6))}gl.uniform1f(u.fed,e.fed||0);gl.drawArrays(gl.TRIANGLES,0,3);
    x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(gc,x0,y0,px*2,px*2);x.restore()}}
/* ---------- going in ---------- */
function swallow(e,b,mute){const dx=b.x-e.x,dy=b.y-e.y;sw={e,t:0,a:Math.atan2(dy,dx),d:Math.hypot(dx,dy),gone:false,mute};if(!mute)score(k=>{k.slide(460,36,0,SUCK,.32,'sawtooth');k.air(0,SUCK,.22,5400,200,SUCK-.1,.5,.8);for(let i=0,t=0;t<SUCK-.08;i++){k.pluck(14-i,t,.08,.12,Math.sin(i*2)*.8,.3);t+=Math.max(.04,.16-i*.012)}k.thump(SUCK,1,170)})}
/* where it is, q of the way in: flung out to a wider ring first, then round and round, faster, to nothing */
function path(q){const s=sw,R=Math.max(s.d,s.e.R*.42),r=q<.2?s.d+(R-s.d)*sm(q/.2):R*Math.pow(1-cl((q-.2)/.8),1.25),a=s.a+TAU_*(1.7*q+2.6*q*q*q);return[s.e.x+Math.cos(a)*r,s.e.y+Math.sin(a)*r,a,r]}
/* true on the step where it disappears */
function advance(dt,b){if(!sw)return false;sw.t+=dt;const q=cl(sw.t/SUCK),p=path(q);b.x=p[0];b.y=p[1];b.vx=b.vy=0;if(q>=1&&!sw.gone){sw.gone=true;sw.e.fed=1;return true}return false}
function body(x,r,paint){if(!sw||sw.gone)return;const q=cl(sw.t/SUCK),size=r*(1-.88*q*q);x.save();
  const p=path(q),p2=path(Math.min(1,q+.008)),dir=Math.atan2(p2[1]-p[1],p2[0]-p[0]),long=1+1.7*q*q;x.translate(p[0],p[1]);x.rotate(dir);x.scale(long,1/(1+.9*q*q));x.rotate(-dir+q*q*16);paint(size);x.restore()}
/* ---------- born again: the arms unwind from the spot ---------- */
function rebirth(px,py){const mute=sw&&sw.mute;born={x:px,y:py,t:0};sw=null;if(!mute)score(k=>{k.slide(90,620,0,.34,.16,'triangle');k.air(0,.5,.12,300,4200,.3,.4,.6);[0,7,12,19].forEach((n,i)=>k.bell(n+3,.22+i*.045,.07,0))})}
function arms(x,color){if(!born||calm)return;const u_=born.t/.85,o=1-(1-u_)**3;x.save();x.translate(born.x,born.y);x.rotate(o*4);x.strokeStyle=color;x.lineCap='round';x.globalAlpha=1-u_;
  for(let i=0;i<3;i++){x.lineWidth=9*(1-u_)+1;x.beginPath();for(let j=0;j<=16;j++){const s=j/16,r=14+s*150*o,a=i/3*TAU_-s*3.4*(1-o*.5);j?x.lineTo(Math.cos(a)*r,Math.sin(a)*r):x.moveTo(Math.cos(a)*r,Math.sin(a)*r)}x.stroke()}
  x.lineWidth=5*(1-u_);x.beginPath();x.arc(0,0,20+190*o,0,TAU_);x.stroke();x.restore()}
return{SUCK,calm,setup(e){env=e},reset(){sw=born=near=null;rumble(0)},update,floor,lens,swallow,advance,body,rebirth,arms,get sw(){return sw},get near(){return near},tug,get door(){return door},get held(){return held}}})();
