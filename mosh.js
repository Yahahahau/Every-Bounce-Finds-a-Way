/* The picture as a broken game shows it. Studied from real faults:
     hold     datamoshing. Video keeps one whole picture (the I-frame) and then only sends which blocks moved. Lose the next whole picture
              and the old one stays on the glass, pushed about by the new movement, until its blocks are replaced one after another
     shards   corners of a polygon read from the wrong place in memory: long triangles across the screen
     world    walls whose texture is gone: checkers, two surfaces fighting over one place, bare wireframe, memory printed as letters
   The old picture is copied once, when the fault begins. After that only the graphics chip works, so it costs next to nothing.
   The ball and the space around it are always up to date: the fault may look terrible, but it must never be unfair. */
const Mosh=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const h2=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
let env=null,gl=null,gc=null,bad=false,P={},T=[],cur=0,on=null,w=0,h=0,last=null,next=5,tick=0,acc=0,cell=0,shard=null;const oc=document.createElement('canvas'),og=oc.getContext('2d'),sc=document.createElement('canvas'),sg=sc.getContext('2d',{alpha:false});
const HEAD=`precision highp float;uniform sampler2D s;uniform vec2 S,mv,ball,bv;uniform float seed,u,B,tk,clear,zm;uniform vec3 at;uniform vec3 C0,C1,C2;
float h(vec2 p){p=fract(p*vec2(.1031,.1030)+seed*.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
vec2 pix(){return vec2(gl_FragCoord.x,S.y-gl_FragCoord.y);}
/* big blocks, some of them split in four, like a real encoder does where there is detail */
vec4 blk(vec2 p){float b=B;vec2 q=floor(p/b);if(h(q+7.)>.72){b*=.5;q=floor(p/b)+91.;}return vec4(q,b,0.);}
/* when each block gets its new picture: in clumps, in runs along a line, a few very late */
float due(vec2 p,vec2 q){vec2 c=floor(p/(B*4.));float run=h(vec2(floor(p.y/B),floor(p.x/(B*(3.+6.*h(vec2(floor(p.y/B),3.))))))+50.);
 float d=.1+.86*pow(.42*h(c+13.)+.33*run+.25*h(q+29.),.8);if(h(q+61.)>.965)d=1.;
 float near=length(p-ball);d*=smoothstep(clear*.8,clear*2.6,near);if(near<clear)d=-1.;
 if(at.z>0.){float r=length(p-at.xy)/at.z+.22*(h(q+5.)-.5);if(r>1.)d=-1.;}return d;}`;
function make(){if(gl||bad)return!!gl;try{gc=document.createElement('canvas');gl=gc.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)throw 0;
  const sh=(t,q)=>{const o=gl.createShader(t);gl.shaderSource(o,q);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
  const prog=body=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,HEAD+body));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);const U={};for(const k of['S','mv','ball','bv','seed','u','B','tk','clear','zm','at','C0','C1','C2'])U[k]=gl.getUniformLocation(p,k);return{p,U}};
  /* the predicted frame: every block fetches the old picture from where it says the picture came from */
  P.step=prog(`void main(){vec2 p=gl_FragCoord.xy;vec4 b=blk(p);float a=h(b.xy+17.),n=length((floor(p/b.z)+.5)*b.z-ball);
   vec2 m=mv*(a<.62?1.:a<.8?2.:a<.92?0.:-1.);m+=((floor(p/b.z)+.5)*b.z-ball)*zm*(a<.7?1.:a<.86?2.2:0.); /* flying through a tunnel: everything comes from the middle */m+=bv*exp(-n*n/(S.y*S.y*.03))*(.6+h(b.xy+3.));
   if(h(b.xy+23.)>.86)m+=(vec2(h(b.xy+31.),h(b.xy+37.))-.5)*3.2;
   vec2 q=clamp(p-floor(m+.5),vec2(.5),S-.5);gl_FragColor=texture2D(s,vec2(q.x,q.y)/S);}`);
  P.show=prog(`vec3 T(vec2 p){p=clamp(p,vec2(.5),S-.5);return texture2D(s,p/S).rgb;}
  void main(){vec2 p=pix();vec4 b=blk(p);vec2 o=floor(p/b.z)*b.z;float d=due(o+b.z*.5,b.xy);if(u>=d){gl_FragColor=vec4(0.);return;}
   vec3 c=T(p);
   /* colour is stored coarser than light, so it bleeds over the edges */
   vec3 k=T(floor(p/8.)*8.+4.);float Y=dot(c,vec3(.3,.59,.11)),Yk=dot(k,vec3(.3,.59,.11));c=mix(c,clamp(k+(Y-Yk),0.,1.),.7);
   float e=h(b.xy+41.);
   if(e>.955){vec2 f=floor(p/b.z)+floor((vec2(h(b.xy+43.),h(b.xy+47.))-.5)*14.);c=T(f*b.z+mod(p,b.z));} /* a block from the wrong address */
   else if(e>.93)c=T(vec2(o.x,p.y));                                                                       /* one column repeated */
   /* about to be replaced: only the first few waves of the block have arrived */
   float left=(d-u)/.07;if(left<1.){vec2 v=(mod(p,b.z)+.5)/b.z*3.14159;vec3 m=(T(o+b.z*.25)+T(o+b.z*.75)+T(o+b.z*vec2(.25,.75)))/3.;float f=1.+floor(h(b.xy+53.)*3.),g=floor(h(b.xy+59.)*4.);
     float W=cos(v.x*f)*cos(v.y*g);c=mix(m,h(b.xy+67.)>.8?C2:h(b.xy+71.)>.5?C1:C0,.34*step(.0,W)*(h(b.xy+73.)));c=floor(c*7.+.5)/7.;}
   gl_FragColor=vec4(c,1.);}`);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  T=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST]])gl.texParameteri(gl.TEXTURE_2D,k,v);return{t,f:gl.createFramebuffer()}});
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;on=null;T=[]});return true}catch(e){console.warn('mosh',e);gl=null;bad=true;return false}}
/* keep what is on the glass now (or a given picture) and let go of it block by block. at: [x,y,radius] on screen, to break only one place */
function hold(dur,o={}){if(calm||!env||!env.tear()||!make())return false;Shatter.see('mosh',.6,Math.min(1.1,dur*.6));const[W,H]=env.size(),cv=o.pic||env.cv(),k=Math.min(1,620/Math.max(W,H)),nw=Math.round(W*k/2)*2,nh=Math.round(H*k/2)*2;
  if(on&&!o.pic&&!o.force)return false;
  w=nw;h=nh;sc.width=w;sc.height=h;sg.imageSmoothingEnabled=false;sg.drawImage(cv,0,0,w,h);if(gc.width!==w||gc.height!==h){gc.width=w;gc.height=h}
  try{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);for(const i of[0,1]){gl.bindTexture(gl.TEXTURE_2D,T[i].t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sc);gl.bindFramebuffer(gl.FRAMEBUFFER,T[i].f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T[i].t,0)}}catch{return false}
  cur=0;on={t:0,dur,k,at:o.at||null,seed:Math.random()*90+1,m:[0,0],a:0,clear:o.clear??74};last=null;return true}
const set=(U,v)=>{for(const k in v){const q=v[k];if(U[k]===null||U[k]===undefined)continue;q.length===3?gl.uniform3f(U[k],...q):q.length===2?gl.uniform2f(U[k],...q):gl.uniform1f(U[k],q)}};
/* over the finished frame. v: {ball:[x,y], vel:[x,y] px/s, cam:[x,y] where the world's corner is on screen, S, col} */
function draw(x,D,W,H,real,v){
  if(!on)return;const m=on;m.t+=real;if(m.t>=m.dur||!gl){on=null;return}
  if(last){const dx=(v.cam[0]-last[0])*m.k,dy=(v.cam[1]-last[1])*m.k;if(Math.abs(dx)<w*.2&&Math.abs(dy)<h*.2){m.m[0]+=dx;m.m[1]+=dy}}last=v.cam;
  m.a+=real*24;if(m.a>=1||!m.up){m.up=1;m.a=Math.min(1,Math.max(0,m.a-1));/* 24 steps a second, like film; in between the last result stays */
  gl.viewport(0,0,w,h);const base={S:[w,h],seed:m.seed,B:16,u:m.t/m.dur,ball:[v.ball[0]*m.k,v.ball[1]*m.k],clear:m.clear*m.k,at:m.at?[m.at[0]*m.k,m.at[1]*m.k,m.at[2]*m.k]:[0,0,0],C0:v.col[0].map(c=>c/255),C1:v.col[2].map(c=>c/255),C2:v.col[3].map(c=>c/255)};
  /* only the place that is broken is worked on */
  let X=0,Y=0,A=w,B=h;if(m.at){const r=m.at[2]*m.k*1.15;X=cl(m.at[0]*m.k-r|0,0,w);Y=cl(m.at[1]*m.k-r|0,0,h);A=cl(m.at[0]*m.k+r|0,0,w)-X;B=cl(m.at[1]*m.k+r|0,0,h)-Y;if(A<2||B<2){on=null;return}}gl.enable(gl.SCISSOR_TEST);
  {const d=1-cur;gl.scissor(X,Y,A,B);gl.useProgram(P.step.p);set(P.step.U,{...base,mv:m.m,zm:v.zoom||0,bv:[v.vel[0]*m.k/24*.8,v.vel[1]*m.k/24*.8]});
    gl.bindFramebuffer(gl.FRAMEBUFFER,T[d].f);gl.bindTexture(gl.TEXTURE_2D,T[cur].t);gl.drawArrays(gl.TRIANGLES,0,3);cur=d;m.m=[m.m[0]-Math.round(m.m[0]),m.m[1]-Math.round(m.m[1])]}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(P.show.p);set(P.show.U,base);gl.bindTexture(gl.TEXTURE_2D,T[cur].t);gl.scissor(X,h-Y-B,A,B);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
  if(oc.width!==A||oc.height!==B){oc.width=A;oc.height=B}else og.clearRect(0,0,A,B);og.drawImage(gc,X,Y,A,B,0,0,A,B);m.box=[X/w*W,Y/h*H,A/w*W,B/h*H]}
  x.save();x.setTransform(D,0,0,D,0,0);x.imageSmoothingEnabled=false;x.drawImage(oc,...m.box);x.restore()}
/* ---------- corners read from the wrong place ---------- */
function shards(X,Y,n=5,dur=.5){if(calm||!env||!env.tear())return;shard={X,Y,t:0,dur,n,s:Math.random()*1e5|0}}
const clearOf=(p,b,r)=>{let ins=0,min=1e9;for(let i=0;i<3;i++){const[a,c]=p[i],[e,f]=p[(i+1)%3],dx=e-a,dy=f-c,k=cl(((b[0]-a)*dx+(b[1]-c)*dy)/(dx*dx+dy*dy||1),0,1);min=Math.min(min,Math.hypot(b[0]-a-dx*k,b[1]-c-dy*k));if((c>b[1])!==(f>b[1])&&b[0]<(e-a)*(b[1]-c)/(f-c)+a)ins=!ins}return!ins&&min>r};
function spikes(x,D,W,H,cv,real,ball,cs){if(!shard)return;const s=shard;s.t+=real;if(s.t>s.dur){shard=null;return}x.save();x.setTransform(D,0,0,D,0,0);x.lineJoin='miter';
  for(let i=0;i<s.n;i++){const k=tick>>1;if(h2(i,k,s.s)>.72)continue;const z=s.s+(h2(i,tick>>2,s.s)*3|0),a=h2(i,z,1)*TAU,far=Math.max(W,H)*(.5+h2(i,z,2)),b=a+.05+h2(i,z,3)*.16,o=[(h2(i,z,4)-.5)*50,(h2(i,z,5)-.5)*50],p=[[s.X+o[0],s.Y+o[1]],[s.X+Math.cos(a)*far,s.Y+Math.sin(a)*far],[s.X+Math.cos(b)*far*.8,s.Y+Math.sin(b)*far*.8]];if(!clearOf(p,ball,70))continue;
    x.beginPath();for(const q of p)x.lineTo(q[0],q[1]);x.closePath();const t=h2(i,z,6);if(t<.36){x.strokeStyle=cs[1];x.lineWidth=1.5;x.stroke();x.beginPath();for(let j=1;j<9;j++){const u=j/9;x.moveTo(p[0][0]+(p[1][0]-p[0][0])*u,p[0][1]+(p[1][1]-p[0][1])*u);x.lineTo(p[0][0]+(p[2][0]-p[0][0])*u,p[0][1]+(p[2][1]-p[0][1])*u)}x.stroke()}else{x.fillStyle=cs[t<.62?0:t<.86?3:2];x.fill();if(t>.5){/* one stretched row of texture */x.save();x.clip();x.fillStyle=cs[t<.62?2:0];for(let j=0;j<14;j++){const u=(j+h2(j,i,7)*.6)/14,l=far*u;x.save();x.translate(p[0][0],p[0][1]);x.rotate((a+b)/2);x.fillRect(l,-far*.2,far/40,far*.4);x.restore()}x.restore()}}}
  x.restore()}
/* ---------- walls without their texture, in the world, never on the way itself ---------- */
function world(x,L,v,src,cs,ink){if(calm||!env||!env.tear()||!src.length)return;const T=60;x.save();x.font='700 9px ui-monospace,Menlo,Consolas,monospace';x.textAlign='left';x.textBaseline='top';
  for(const[X,Y,rad,amt]of src){if(X<v[0]-rad||X>v[2]+rad||Y<v[1]-rad||Y>v[3]+rad)continue;const a=Math.floor((Math.max(v[0],X-rad))/T),b=Math.ceil(Math.min(v[2],X+rad)/T),c=Math.floor(Math.max(v[1],Y-rad)/T),d=Math.ceil(Math.min(v[3],Y+rad)/T);
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){if(L.isOpen(i,j))continue;const q=Math.hypot(i*T-X,j*T-Y)/rad;if(q>1)continue;const beat=(tick+(h2(i,j,4)*40|0))/(10+(h2(i,j,5)*30|0))|0,o=h2(i,j,beat+9);if(o>amt*(1-q*.75))continue;const x0=i*T-T/2,y0=j*T-T/2,t=h2(i,j,beat+77);
      if(t<.34){x.fillStyle=cs[3];x.fillRect(x0,y0,T,T);x.fillStyle='#050507';for(let m=0;m<4;m++)for(let n=0;n<4;n++)if((m+n)&1)x.fillRect(x0+n*15,y0+m*15,15,15)}
      else if(t<.56){x.fillStyle='#050507';x.fillRect(x0,y0,T,T);x.fillStyle=cs[2];for(let m=0;m<20;m++){const l=h2(m,tick>>1,i+j*7)*T;x.fillRect(x0+((m*7+tick*3)%T)*.5,y0+m*3,l*.6,1.6)}}
      else if(t<.82){x.fillStyle='#050507';x.fillRect(x0,y0,T,T);x.strokeStyle=cs[2];x.lineWidth=1.4;x.beginPath();x.rect(x0+.7,y0+.7,T-1.4,T-1.4);x.moveTo(x0,y0);x.lineTo(x0+T,y0+T);x.moveTo(x0+T/2,y0);x.lineTo(x0+T,y0+T/2);x.moveTo(x0,y0+T/2);x.lineTo(x0+T/2,y0+T);x.stroke()}
      else{x.fillStyle='#050507';x.fillRect(x0,y0,T,T);x.fillStyle=cs[1];for(let m=0;m<5;m++){let s='';for(let n=0;n<4;n++)s+=(h2(i*9+n,j*5+m,tick>>2)*256|0).toString(16).padStart(2,'0').toUpperCase()+(n%2?' ':'');x.fillText(s,x0+4,y0+4+m*11)}}}}
  x.restore()}
/* now and then, more often the closer the thing is */
function watch(real,p,X,Y){acc+=real*12;while(acc>=1){acc--;tick++}if(p<=0){next=Math.min(next,3);return}next-=real*(.45+p);if(next>0)return;next=R(3.4,7);if(Math.random()<.62)hold(R(.9,1.9));if(Math.random()<.55)shards(X,Y,3+p*5|0,R(.25,.6))}
return{setup(e){env=e},hold,draw,shards,spikes,world,watch,stop(){on=null;shard=null},get on(){return!!on},get dbg(){return{on,bad,gl:!!gl,shard}}}})();
