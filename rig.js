/* A puppet made of whole pixels. The figure is a handful of shapes on joints; a shader asks for every pixel of a small grid which shape covers it.
   There are no pictures and no smoothing: a pixel is on or off, at any size, in any pose, and one art pixel is always a whole number of screen pixels.

     const b=Rig.make('blue',{res:14});                       // res: art pixels in the radius of the body. 9 is the size he has in the mazes
     b.draw(ctx, x,y, size, pose, look)                        // x,y: the ground under his feet, size: radius of the body, in the units of ctx
     Rig.clip('wave',t)  Rig.pose('strain')  Rig.mix(a,b,k)    // ready-made movement, a single pose, something in between

   pose   x y lift · sq squash(+) stretch(-) · lean · turn -1..1 where the body faces · lx ly eyes · eye dot shut happy pain wide angry sad cross · open 0..1
          L R hands [x,y] from the middle of the body, in body radii · hs size of the hands [l,r] · lf rf feet [x,lift] · dir 1 or -1
   look   pal {body,ink,...} · line outline colour · rim [colour,dx,dy] light on one edge · shade [colour,dx,dy,amount] pixel shading · flash 0..1 · tint [colour,k]
          gone 0..1 falls to single pixels · wipe -1..1 cut from above or below · slip 0..1 rows out of place · grain 1.. bigger pixels · alpha
   Blue as drawn by Nooby4: one flat blue, two black dots, two loose hands, two straight legs, no mouth. With an empty look he is exactly that. */
const Rig=(()=>{
const TAU=Math.PI*2,MAX=24,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mx=(a,b,k)=>a+(b-a)*k,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
/* measured from the original drawing: body radius 162, everything else as a share of it */
const DEF={blue:{pal:{body:'#395cff',ink:'#000000',white:'#ffffff',accent:'#ffd23f'},eye:[.43,-.095,.168],hand:[1.21,.685,.3],leg:[.47,.133],tall:1.475}};
const BASE={x:0,y:0,lift:0,sq:0,lean:0,turn:0,lx:0,ly:0,eye:'dot',open:1,L:[-1.21,.685],R:[1.21,.685],hs:[1,1],lf:[0,0],rf:[0,0],dir:1};
const P={
  rest:{},breathe:{sq:.22,L:[-1.24,.74],R:[1.24,.74]},point:{R:[1.72,-.05],turn:.5,lx:.6,L:[-1.15,.75],lean:.06},open:{L:[-1.5,.25],R:[1.5,.25],lean:0},hi:{R:[1.3,-1],lean:.08,eye:'happy'},hi2:{R:[1.62,-.8],lean:.1,eye:'happy'},
  cast:{L:[-1.45,-.55],R:[1.45,-.55],sq:-.35,eye:'angry',ly:-.4},hold:{L:[-1.15,-1.1],R:[1.15,-1.1],hs:[1.12,1.12],sq:.25,eye:'angry',ly:-.7,lf:[-.16,0],rf:[.16,0]},strain:{L:[-1.05,-1],R:[1.05,-1],hs:[1.05,1.05],sq:.75,eye:'pain',lf:[-.26,0],rf:[.26,0]},
  land:{L:[-1.5,1.0],R:[.35,1.18],sq:1.15,lean:.16,lf:[-.4,0],rf:[.45,0],eye:'angry',ly:.3},guard:{L:[.62,.5],R:[1.5,-.05],turn:.55,lean:-.05,eye:'angry',lf:[-.2,0],rf:[.25,0],sq:.15},
  wind:{L:[1.0,-.2],R:[-1.35,.1],turn:.2,lean:-.28,sq:.35,eye:'angry',lf:[-.3,0],rf:[.2,0],hs:[1,1.2]},punch:{R:[2.45,-.15],L:[-.95,.35],hs:[1,1.45],turn:.85,lean:.42,sq:-.35,eye:'angry',lf:[-.55,.05],rf:[.35,0]},
  jab:{L:[2.2,.05],R:[.35,.25],hs:[1.4,1],turn:.8,lean:.35,sq:-.25,eye:'angry',lf:[-.4,0],rf:[.4,.1]},upper:{R:[.95,-2.05],L:[-.9,.7],hs:[1,1.6],lean:.12,sq:-.9,turn:.4,ly:-.9,eye:'angry',lf:[-.15,-.1],rf:[.2,.35]},
  dash:{L:[-1.5,-.1],R:[-1.25,.45],lean:.55,turn:.8,sq:-.55,eye:'angry',lf:[-.75,.35],rf:[-.35,.15]},fall:{L:[-1.35,-.75],R:[1.35,-.75],sq:-.55,eye:'angry',ly:.8,lf:[-.1,.1],rf:[.15,.3]},
  hit:{L:[-.7,-1.1],R:[1.5,-.8],lean:-.45,sq:.4,eye:'pain',lf:[.5,.35],rf:[.75,.5]},flat:{L:[-1.6,.95],R:[1.6,.95],sq:1.9,eye:'cross',lf:[-.25,0],rf:[.25,0]},push:{L:[1.35,-.25],R:[1.5,.5],hs:[1.15,1.15],turn:.75,lean:.4,sq:.1,eye:'pain',lf:[-.65,0],rf:[-.1,0]},
  type:{L:[-.55,.6],R:[.55,.6],ly:.7,eye:'dot'},key:{L:[-1.2,.7],R:[.95,-.65],turn:.25,eye:'dot',lx:.4,ly:-.3},grab:{R:[1.55,-.6],L:[-1.2,.6],hs:[1,1.15],lean:.12,turn:.5,eye:'dot'},shock:{L:[-.8,-.35],R:[.8,-.35],sq:-.5,eye:'wide'},worry:{L:[-.75,.5],R:[.75,.5],sq:.3,eye:'sad',ly:.2},
  wink:{R:[1.2,-.75],eye:'happy',lean:.1,sq:-.1},tease:{R:[1.5,-.3],L:[-1.1,.6],hs:[1,1.05],lean:-.12,turn:.4,eye:'happy'},run1:{L:[-1.2,.2],R:[1.1,.75],lean:.25,turn:.7,lf:[-.5,.3],rf:[.5,0]},run2:{L:[1.0,.4],R:[-1.1,.4],lean:.25,turn:.7,lift:.25,lf:[.45,.1],rf:[-.5,.35]}};
const pose=(n,o)=>({...BASE,...(typeof n==='string'?P[n]:n),...o});
function mix(a,b,k){const o={...a};for(const q in b){const u=a[q],v=b[q];o[q]=typeof v==='number'?mx(u??v,v,k):Array.isArray(v)?v.map((w,i)=>mx(u?u[i]:w,w,k)):k<.5?u:v}return o}
/* [seconds, pose, how it gets there]: o slows down, i speeds up, b overshoots, s waits and snaps */
const E={o:u=>1-(1-u)**3,i:u=>u*u*u,b:u=>1+2.7*(u-1)**3+1.7*(u-1)**2,s:u=>u<.7?0:1,l:u=>u,e:u=>u*u*(3-2*u)};
const C={
  idle:[[0,'rest'],[.7,'breathe','e'],[1.4,'rest','e']],wave:[[0,'hi'],[.16,'hi2','e'],[.32,'hi','e']],run:[[0,'run1'],[.13,'run2','l'],[.26,'run1','l']],hold:[[0,'hold'],[.4,{...P.hold,sq:.4},'e'],[.8,'hold','e']],strain:[[0,'strain'],[.08,{...P.strain,lean:.07,sq:.85},'l'],[.16,{...P.strain,lean:-.07},'l'],[.24,'strain','l']],
  punch:[[0,'guard'],[.12,'wind','o'],[.2,'punch','b'],[.42,'punch','l'],[.6,'guard','e']],jab:[[0,'guard'],[.07,'jab','b'],[.18,'guard','e']],upper:[[0,'guard'],[.22,{...P.wind,sq:1.1},'o'],[.32,'upper','b'],[.7,'upper','l']],land:[[0,'fall'],[.05,'land','o'],[.5,'land','l'],[.72,'rest','b']],
  tumble:[[0,'hit'],[.2,{...P.hit,lean:.5},'l'],[.4,'hit','l']],getup:[[0,'flat'],[.35,{...P.flat,sq:1.5},'e'],[.6,'land','b'],[.9,'guard','e']],guard:[[0,'guard'],[.25,{...P.guard,sq:.32},'e'],[.5,'guard','e']],shake:[[0,'worry'],[.1,{...P.worry,lean:.08},'l'],[.2,'worry','l']],talk:[[0,'open'],[.3,{...P.open,sq:.2,L:[-1.35,.45]},'e'],[.6,'open','e']],push:[[0,'push'],[.09,{...P.push,lean:.46,sq:.2},'l'],[.18,'push','l']]};
const LOOP={idle:1,wave:1,run:1,hold:1,strain:1,tumble:1,guard:1,shake:1,talk:1,push:1};
function clip(n,t,o){const K=C[n],D=K[K.length-1][0];t=LOOP[n]?((t%D)+D)%D:cl(t,0,D);let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];return mix(pose(a[1],o),pose(b[1],o),E[b[2]||'e'](cl((t-a[0])/(b[0]-a[0]),0,1)))}

/* ---------- from a pose to shapes, on the grid. Middles sit on corners between pixels, sizes are whole: a circle stays the same circle wherever it goes ---------- */
const COL={body:0,ink:1,white:2,accent:3,over:8,none:9};
function shapes(D,p,r,extra){const S=[],R=Math.round,w=(v,m=1)=>Math.max(m,Math.round(v*r*2)/2),q=cl(p.sq,-1.5,2),rx=1+.13*q,ry=1-.13*q,gx=p.x,g=-p.lift,by=g-(D.tall-1)*(1-.28*Math.max(0,q)*.5)-ry,bx=gx+p.lean*.55,d=p.dir;
  const put=(t,x,y,a,b,c,rot=0,free)=>S.push([t,free?x*r*d:R(x*r*d),free?y*r:R(y*r),a,b,c,rot*d]);
  for(const[s,f]of[[-1,p.lf],[1,p.rf]]){const hx=bx+s*D.leg[0]*.96,hy=by+ry*.62,fx=gx+s*D.leg[0]+f[0],fy=g-f[1],l=Math.hypot(fx-hx,fy-hy)||.1,a=Math.atan2(fy-hy,fx-hx)-Math.PI/2,st=Math.abs(a)<.06;
    if(st){const x0=R((fx-D.leg[1])*r*d),y0=R(hy*r),y1=R(fy*r),W=Math.max(2,R(D.leg[1]*2*r));S.push([1,x0*1+(d<0?-W:0)+W/2+(d<0?0:0),(y0+y1)/2,W/2,Math.max(.5,(y1-y0)/2),0,0])}else put(1,(hx+fx)/2,(hy+fy)/2,Math.max(1,D.leg[1]*r),l*r/2+.3,0,a,1)}
  put(0,bx,by,R(rx*r),R(ry*r),0,0);
  /* the face slides over the ball when he turns, and the far eye comes closer */
  const[ex,ey,er]=D.eye,ox=bx+p.turn*.34+p.lx*.13+p.lean*.22,oy=by+ey*ry+p.ly*.13,z=er*r*(p.eye==='wide'?1.3:1);
  for(const s of[-1,1]){const x=ox+s*ex*rx*(1-.2*Math.abs(p.turn)),y=oy+s*p.lean*.12,c=1,o=cl(p.open,0,1),e=o<.25?'shut':p.eye,a=Math.max(1.5,R(z));
    if(e==='shut')put(1,x,y,a*1.15,Math.max(.5,R(a*.3)/2),c);else if(e==='happy')put(2,x,y+a*.4/r,R(a*1.35),R(a*1.35),c);else if(e==='sad'){put(0,x,y,a,a,c);put(1,x-s*a*.2/r,y-a*1.15/r,a*1.7,a*.62,8,-s*.42,1)}
    else if(e==='pain'){for(const m of[-1,1])put(1,x+s*.0,y+m*a*.42/r,a*1.15,Math.max(.7,a*.24),c,s*m*-.52*-1,1)}else if(e==='cross'){for(const m of[-1,1])put(1,x,y,a*1.25,Math.max(.7,a*.24),c,m*.785,1)}
    else{put(0,x,y,a,Math.max(1,R(a*o)),c);if(e==='angry')put(1,x+s*a*.25/r,y-a*1.42/r,a*1.8,a*.62,8,s*-.42,1);if(e==='wide')put(0,x+a*.3/r,y-a*.35/r,Math.max(.6,a*.24),Math.max(.6,a*.24),2)}}
  for(const[k,i]of[['L',0],['R',1]]){if(!p[k])continue;const h=p[k],s=Math.max(2,R(D.hand[2]*r*p.hs[i]));put(0,bx+h[0],by+h[1],s+1,s+1,9);put(0,bx+h[0],by+h[1],s,s,0)}
  for(const e of extra||[])put(e[0],e[1]+bx,e[2]+by,w(e[3],.5),w(e[4],.5),COL[e[5]]??e[5]??3,e[6]||0,e[6]);return S.slice(0,MAX)}

/* ---------- the shader ---------- */
let gl=null,gc=null,U={},bad=false;const DITH='mat4(0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.)';
function make(){if(gl||bad)return!!gl;try{gc=document.createElement('canvas');gl=gc.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)throw 0;const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o},p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform vec4 A[${MAX}],B[${MAX}];uniform float n,seed,flash,gone,slip,grain,wipe,alpha,lineOn,rimOn,shadeOn,tk;uniform vec2 S,O,rimD,shadeD;uniform vec3 C0,C1,C2,C3,line,rim,shade,tint;
  float h(vec2 p){p=fract(p*vec2(.1031,.1030)+seed*.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
  /* the number of the colour that covers a pixel, or -1 */
  float at(vec2 p){float c=-1.;for(int i=0;i<${MAX};i++){if(float(i)>=n)break;vec4 a=A[i],b=B[i];vec2 d=p-a.xy;d=vec2(d.x*b.x+d.y*b.y,d.y*b.x-d.x*b.y);bool k=false;
     if(b.z<.5){vec2 e=d/a.zw;k=dot(e,e)<=1.;}else if(b.z<1.5)k=abs(d.x)<=a.z&&abs(d.y)<=a.w;else{float q=length(d);k=q<=a.z&&q>=a.z-max(1.9,a.z*.42)&&d.y<=0.;}
     if(k){if(b.w>8.5)c=-1.;else if(b.w>7.5)c=c>-.5?0.:c;else c=b.w;}}return c;}
  void main(){vec2 p=floor(vec2(gl_FragCoord.x,S.y-gl_FragCoord.y));if(grain>1.)p=floor(p/grain)*grain+floor(grain*.5);p+=.5-O;
   if(slip>0.){float r=floor(p.y/2.);float a=h(vec2(r,tk));if(a<slip)p.x+=floor((h(vec2(r,tk+3.))-.5)*slip*S.x*.5);}
   if(gone>0.&&h(p+7.)<gone){gl_FragColor=vec4(0.);return;}
   float v=(p.y+O.y)/S.y;if(wipe>0.&&v<wipe||wipe<0.&&v>1.+wipe){gl_FragColor=vec4(0.);return;}
   float c=at(p);if(c<-.5){if(lineOn>.5&&(at(p+vec2(1,0))>-.5||at(p-vec2(1,0))>-.5||at(p+vec2(0,1))>-.5||at(p-vec2(0,1))>-.5)){gl_FragColor=vec4(line,1.)*alpha;return;}gl_FragColor=vec4(0.);return;}
   vec3 k=c<.5?C0:c<1.5?C1:c<2.5?C2:C3;
   if(c<.5){if(shadeOn>0.){float u=0.;for(int i=1;i<6;i++)if(at(p-shadeD*float(i)*S.x*.022)<-.5)u+=.2;mat4 m=${DITH};int X=int(mod(p.x+O.x,4.)),Y=int(mod(p.y+O.y,4.));float t=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)if(i==X&&j==Y)t=m[i][j]/16.;if(u*shadeOn>t+.05)k=shade;}
    if(rimOn>.5&&(at(p+rimD)<-.5))k=rim;}
   k=mix(k,tint,flash);gl_FragColor=vec4(k,1.)*alpha;}`));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);for(const k of['A','B','n','seed','flash','gone','slip','grain','wipe','alpha','lineOn','rimOn','shadeOn','tk','S','O','rimD','shadeD','C0','C1','C2','C3','line','rim','shade','tint'])U[k]=gl.getUniformLocation(p,k);
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});return true}catch(e){console.warn('rig',e);gl=null;bad=true;return false}}
/* the same question answered without a graphics chip */
function byHand(c,S,pal,o,W,H,ox,oy){const g=c.getContext('2d'),im=g.createImageData(W,H),u=new Uint32Array(im.data.buffer),K=pal.map(q=>{const[a,b,d]=rgb(q);return(255<<24|b*0|(d*255)<<16|(b*255)<<8|a*255)>>>0});for(const[t,x,y,a,b,cc,rot]of S){const co=Math.cos(rot),si=Math.sin(rot),m=Math.ceil(Math.hypot(a,b))+1;for(let j=Math.floor(y-m);j<y+m;j++)for(let i=Math.floor(x-m);i<x+m;i++){const X=i+ox,Y=j+oy;if(X<0||Y<0||X>=W||Y>=H)continue;const p=i+.5-x,q=j+.5-y,dx=p*co+q*si,dy=q*co-p*si,k=t===0?(dx/a)**2+(dy/b)**2<=1:t===1?Math.abs(dx)<=a&&Math.abs(dy)<=b:(l=>l<=a&&l>=a-Math.max(1.9,a*.42)&&dy<=0)(Math.hypot(dx,dy));if(k)u[Y*W+X]=cc>8?0:cc===8?u[Y*W+X]&&K[0]:K[cc]}}if(o.gone)for(let i=0;i<u.length;i++)if(Math.random()<o.gone)u[i]=0;g.putImageData(im,0,0)}
let tick=0;
function rig(def,cfg={}){const D={...DEF[def]||def,...cfg},res=cfg.res||9,c=document.createElement('canvas'),pal={...D.pal,...cfg.pal};let W=0,H=0;
  /* render one pose onto the small sheet. Gives back [sheet, column of the middle, row of the ground] */
  function render(p,o={}){const r=o.res||res;W=Math.ceil(r*7/2)*2;H=Math.ceil(r*6.6/2)*2;const ox=W/2,oy=Math.round(H*.76),S=shapes(D,p,r,o.extra),q={...pal,...o.pal},L=[q.body,q.ink,q.white,q.accent];if(!make()){if(c.width!==W||c.height!==H){c.width=W;c.height=H}byHand(c,S,L,o,W,H,ox,oy);return[c,ox,oy]}
    if(gc.width!==W||gc.height!==H){gc.width=W;gc.height=H}gl.viewport(0,0,W,H);const a=new Float32Array(MAX*4),b=new Float32Array(MAX*4);S.forEach(([t,x,y,A,B,cc,rot],i)=>{a.set([x,y,A,B],i*4);b.set([Math.cos(rot),Math.sin(rot),t,cc],i*4)});gl.uniform4fv(U.A,a);gl.uniform4fv(U.B,b);
    const f=(k,v)=>gl.uniform1f(U[k],v||0),v3=(k,h)=>gl.uniform3f(U[k],...rgb(h||'#000000'));f('n',S.length);f('seed',(o.seed||0)%97+1);f('gone',o.gone);f('slip',o.slip);f('grain',o.grain||1);f('wipe',o.wipe);f('alpha',o.alpha??1);f('tk',(o.tick??tick)%997);f('lineOn',o.line?1:0);f('rimOn',o.rim?1:0);f('shadeOn',o.shade?o.shade[3]??1:0);
    f('flash',o.flash||(o.tint?o.tint[1]:0));v3('tint',o.flash?'#ffffff':o.tint&&o.tint[0]);gl.uniform2f(U.S,W,H);gl.uniform2f(U.O,ox,oy);gl.uniform2f(U.rimD,o.rim?o.rim[1]:0,o.rim?o.rim[2]:0);gl.uniform2f(U.shadeD,o.shade?o.shade[1]:0,o.shade?o.shade[2]:0);['C0','C1','C2','C3'].forEach((k,i)=>v3(k,L[i]));v3('line',o.line);v3('rim',o.rim&&o.rim[0]);v3('shade',o.shade&&o.shade[0]);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);return[gc,ox,oy]}
  function draw(x,X,Y,size,p,o={}){const m=x.getTransform(),r=o.res||res,sc=Math.hypot(m.a,m.b),z=o.z||Math.max(1,Math.round(size*sc/r)),[s,ox,oy]=render(p,o),px=Math.round((m.a*X+m.c*Y+m.e)/z)*z-ox*z,py=Math.round((m.b*X+m.d*Y+m.f)/z)*z-oy*z;x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.drawImage(s,px,py,s.width*z,s.height*z);x.restore();return z}
  return{def:D,res,render,draw}}
return{make:rig,pose,mix,clip,POSES:P,CLIPS:C,DEF,ease:E,set tick(v){tick=v},get gpu(){return make()}}})();
