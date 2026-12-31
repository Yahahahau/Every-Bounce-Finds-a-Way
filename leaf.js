/* A sheet of paper turned in real space. Like the keys and the coin it has no 3D library behind it: the shape is worked out point by point and projected here.
   How it moves is not drawn by anybody: sheet.js works it out from its weight, its stiffness, the air and the hand that holds it. This file gives it a picture on both sides,
   light, the shade inside the curl, what shines through from the other side, its shadow on the pages below, and puts all of that on the screen.

     Leaf.paint(page,canvas,scale)                        a page of the handbook as a picture: words, films and drawings, exactly where they lie
     Leaf.start({w,h,rim,front,back,under,box,dir})       rim: outline of a right-hand page · under: which sides have a page to throw a shadow on
     Leaf.finger(x,y)                                     the hand is at this place of the screen (in pixels of the page): how high it is follows from how far the page reaches
     Leaf.p                                               0 lies on the right, 1 on the left
     Leaf.draw(left,top,zoom)   Leaf.stop()                                                                                                           */
const Leaf=(()=>{
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),PI=Math.PI,NS=32,NE=13,NV=22,C=NS+NE+1,R=NV+1;
/* ================= a page as a picture ================= */
const num=v=>parseFloat(v)||0,EMPTY=/^(none|normal|)$/,clear=c=>!c||c==='transparent'||/, 0\)$|\/ 0\)$/.test(c);
function shadows(s){return s==='none'?[]:s.split(/,(?![^(]*\))/).map(q=>{const c=q.match(/[a-z-]+\([^)]*\)/),n=q.replace(c?c[0]:'','').match(/-?[\d.]+px/g)||[];return{c:c&&c[0],x:num(n[0]),y:num(n[1]),b:num(n[2]),s:num(n[3]),i:/inset/.test(q)}}).filter(q=>q.c&&!q.i&&!q.b)}
const asc=new Map();function ascent(g,font){let a=asc.get(font);if(!a){const m=g.measureText('Aก');a=[m.fontBoundingBoxAscent||m.actualBoundingBoxAscent,m.fontBoundingBoxDescent||m.actualBoundingBoxDescent];asc.set(font,a)}return a}
function svg(g,e,x,y,w,h){const v=(e.getAttribute('viewBox')||`0 0 ${w} ${h}`).split(/[ ,]+/).map(Number),k=Math.min(w/v[2],h/v[3]);g.save();g.translate(x+(w-v[2]*k)/2-v[0]*k,y+(h-v[3]*k)/2-v[1]*k);g.scale(k,k);
  for(const s of e.children){const c=getComputedStyle(s),t=s.tagName,a=n=>num(s.getAttribute(n));let p=null;g.globalAlpha=num(c.opacity);
    if(t==='text'){g.fillStyle=c.fill;g.font=`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(s.textContent,a('x'),a('y'));g.textAlign='left';continue}
    if(t==='path')p=new Path2D(s.getAttribute('d')||'');else if(t==='circle'){p=new Path2D();p.arc(a('cx'),a('cy'),num(c.r)||a('r'),0,7)}else if(t==='polygon'){p=new Path2D('M'+s.getAttribute('points').trim().replace(/ /g,'L')+'Z')}else if(t==='rect'){p=new Path2D();p.roundRect(a('x'),a('y'),a('width'),a('height'),a('rx'))}
    if(!p||c.display==='none')continue;if(c.fill!=='none'){g.fillStyle=c.fill;g.fill(p)}
    if(c.stroke!=='none'){g.strokeStyle=c.stroke;g.lineWidth=num(c.strokeWidth);g.lineCap=c.strokeLinecap;g.lineJoin=c.strokeLinejoin;if(!EMPTY.test(c.strokeDasharray)){const u=s.hasAttribute('pathLength')?s.getTotalLength()/a('pathLength'):1;g.setLineDash(c.strokeDasharray.split(/[ ,]+/).map(q=>num(q)*u));g.lineDashOffset=num(c.strokeDashoffset)*u}if(!g.getLineDash().length||num(c.strokeDashoffset)<.995||a('pathLength')!==1)g.stroke(p);g.setLineDash([])}}
  g.restore()}
function words(g,n,c,at,Z){const s=n.data;if(!s.trim())return;const font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`,r=document.createRange(),many=(a,b)=>{r.setStart(n,a);r.setEnd(n,b);const q=r.getClientRects();let k=0,y=null;for(const z of q)if(z.width>.1){if(y===null||Math.abs(z.top-y)>4*Z)k++;y=z.top}return k};
  g.font=font;g.fillStyle=c.color;const[A,D]=ascent(g,font);let i=0;while(i<s.length){while(i<s.length&&/\s/.test(s[i])&&!many(i,i+1))i++;if(i>=s.length)break;let j=s.length;if(many(i,j)>1){let a=i+1,b=j;while(b-a>1){const m=a+b>>1;many(i,m)>1?b=m:a=m}j=a}
    r.setStart(n,i);r.setEnd(n,j);let q=null;for(const z of r.getClientRects())if(z.width>.1){q=z;break}if(q){const[x,y]=at(q),h=q.height/Z;g.fillText(s.slice(i,j).replace(/\s+/g,' '),x,y+(h-A-D)/2+A)}i=j}}
let wait=null;
function paint(page,cv,k,late){const W=page.offsetWidth,H=page.offsetHeight;cv.width=Math.round(W*k);cv.height=Math.round(H*k);const g=cv.getContext('2d',{alpha:false,willReadFrequently:true});g.setTransform(cv.width/W,0,0,cv.height/H,0,0);wait=late;
  /* everything at rest and upright while it is measured; what was turned is turned again in the picture */
  page.classList.add('mz0');const all=page.querySelectorAll('*'),T=new Map();for(const e of all){if(e.closest('svg')!==e&&e.closest('svg'))continue;const c=getComputedStyle(e);if(c.transform!=='none')T.set(e,[new DOMMatrix(c.transform),c.transformOrigin.split(' ').map(num)])}page.classList.add('mz');
  const o=page.getBoundingClientRect(),Z=o.width/W||1,at=q=>[(q.left-o.left)/Z,(q.top-o.top)/Z];
  const c0=getComputedStyle(page);g.fillStyle=c0.backgroundColor;g.fillRect(0,0,W,H);if(c0.backgroundImage!=='none'){g.fillStyle=page.classList.contains('dk')?'rgba(255,255,255,.13)':'rgba(21,21,43,.09)';g.beginPath();for(let y=12.5;y<H;y+=25)for(let x=12.5;x<W;x+=25){g.moveTo(x+1.75,y);g.arc(x,y,1.75,0,7)}g.fill()}
  const walk=e=>{if(e.nodeType===3){words(g,e,getComputedStyle(e.parentNode),at,Z);return}if(e.nodeType!==1||e.classList.contains('sh'))return;const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')return;const q=e.getBoundingClientRect(),[x,y]=at(q),w=q.width/Z,h=q.height/Z,t=e.tagName;
    g.save();const op=num(c.opacity);if(op<1)g.globalAlpha*=op;const m=T.get(e);if(m){const[M,O]=m;g.translate(x+O[0],y+O[1]);g.transform(M.a,M.b,M.c,M.d,M.e,M.f);g.translate(-x-O[0],-y-O[1])}
    let rad=c.borderTopLeftRadius;rad=/%/.test(rad)?Math.min(w,h)*num(rad)/100:Math.min(num(rad),w/2,h/2);const RR=rad&&Corner.radii(e);let bx=null;const box=(d=0,dx=0,dy=0)=>{g.beginPath();if(RR){const p=new Path2D();p.addPath(new Path2D(Corner.path(w+2*d,h+2*d,RR.map(r=>r&&r+d))),new DOMMatrix([1,0,0,1,x-d+dx,y-d+dy]));bx=p;return}g.roundRect(x-d+dx,y-d+dy,w+2*d,h+2*d,rad?rad+d:0)};
    for(const s of shadows(c.boxShadow).reverse()){box(s.s,s.x,s.y);g.fillStyle=s.c;bx?g.fill(bx):g.fill()}
    const lines=c.display==='inline'&&!clear(c.backgroundColor)?[...e.getClientRects()]:null;
    if(lines){g.fillStyle=c.backgroundColor;for(const l of lines){const[a,b]=at(l);g.beginPath();g.roundRect(a,b,l.width/Z,l.height/Z,Math.min(rad,l.height/Z/2));g.fill()}}else if(!clear(c.backgroundColor)){box();g.fillStyle=c.backgroundColor;bx?g.fill(bx):g.fill()}
    /* the marker behind a key word */if(e.classList.contains('kw')&&c.backgroundImage!=='none'){const v=c.backgroundImage.match(/(?:rgba?|color|oklab|oklch)\([^)]*\)/g),col=v&&v.find(z=>!clear(z));if(col){g.fillStyle=col;for(const l of e.getClientRects()){const[a,b]=at(l);g.fillRect(a,b+l.height/Z*.161,l.width/Z,l.height/Z*.74)}}}
    if(num(c.borderBottomWidth)&&c.borderBottomStyle==='dotted'){const d=num(c.borderBottomWidth);g.strokeStyle=c.borderBottomColor;g.lineWidth=d;g.lineCap='round';g.setLineDash([0,d*2]);g.beginPath();g.moveTo(x+d/2,y+h-d/2);g.lineTo(x+w,y+h-d/2);g.stroke();g.setLineDash([]);g.lineCap='butt'}
    if(c.clipPath.startsWith('path(')){const p=new Path2D(),d=c.clipPath.match(/["']([^"']+)["']/);if(d){p.addPath(new Path2D(d[1]),new DOMMatrix([1,0,0,1,x,y]));g.clip(p)}}else if(rad&&(c.overflow!=='visible'||t==='IMG')){box();bx?g.clip(bx):g.clip()}
    if(t==='IMG'){if(e.complete&&e.naturalWidth){const W0=e.naturalWidth,H0=e.naturalHeight,cover=c.objectFit==='cover',z=cover?Math.max(w/W0,h/H0):0,sw=cover?w/z:W0,sh=cover?h/z:H0,py=/ 0(%|px)?$/.test(c.objectPosition)?0:.5;g.drawImage(e,(W0-sw)/2,(H0-sh)*py,sw,sh,x,y,w,h)}else if(late)e.addEventListener('load',late,{once:true})}
    else if(t==='CANVAS'){if(e.width&&w)g.drawImage(e,x,y,w,h)}else if(t==='svg')svg(g,e,x,y,w,h);else if(t!=='VIDEO')for(const n of e.childNodes)walk(n);
    g.restore()};
  for(const n of page.children)walk(n);const s=page.classList.contains('l')?-1:1;if(page.closest('.wd')&&!page.classList.contains('bl')){const q=g.createLinearGradient(s>0?0:W,0,s>0?38:W-38,0);q.addColorStop(0,'rgba(21,21,43,.2)');q.addColorStop(14/38,'rgba(21,21,43,.05)');q.addColorStop(1,'rgba(21,21,43,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}
  page.classList.remove('mz');page.classList.remove('mz0');return cv}

/* ================= the sheet ================= */
let cv=null,gl=null,pr,sp,u={},su={},vb,ib,sv,bad=false,on=null,wipe=0,g2=false,aniso=null,cnt=0,tex=[];
const VS=`attribute vec3 p;attribute vec3 n;attribute vec4 q;uniform vec4 v;uniform vec4 cam;varying vec3 N;varying vec4 Q;varying vec3 P;
void main(){float w=1.-p.z/cam.z;vec2 s=cam.xy+(p.xy-cam.xy)/w;s=(s*v.z+v.xy)*w;gl_Position=vec4(s.x*2.*cam.w-w,w-s.y*2.*v.w,-p.z/800.*w,w);N=n;Q=q;P=p;}`,
FS=`precision highp float;varying vec3 N;varying vec4 Q;varying vec3 P;uniform sampler2D a,b;uniform vec3 eye;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(N),V=normalize(eye-P),L=normalize(vec3(-.42,-.34,.84));float f=dot(n,V)>0.?1.:0.;if(Q.w>.5){float e=.72+.28*dot(n,L);gl_FragColor=vec4(vec3(.93,.91,.85)*e,1.);return;}
vec3 c=f>.5?texture2D(a,Q.xy).rgb:texture2D(b,vec2(1.-Q.x,Q.y)).rgb;n*=f*2.-1.;float d=max(dot(n,L),0.)/.84,up=1.-abs(n.z)*step(0.,n.z),lift=smoothstep(0.,.25,up);
float s=mix(1.,.63+.37*d,lift);s=min(s,1.);s*=1.-(f>.5?.5:.0)*Q.z;
vec3 H=normalize(L+V);float g=pow(max(dot(n,H),0.),18.)*smoothstep(.02,.3,up);
/* the grain of the paper, seen where light runs along it */float gr=(ns(P.xy*vec2(.5,.16)+Q.xy*90.)-.5)+(ns(Q.xy*vec2(260.,390.))-.5)*.7;
vec3 o=f>.5?texture2D(b,vec2(1.-Q.x,Q.y)).rgb:texture2D(a,Q.xy).rgb;/* light that falls on the other side comes through, with what is printed there */float th=max(dot(-n,L),0.)*lift*(1.-.7*Q.z);
vec3 c1=mix(vec3(.17,.13,.17),c,s+gr*.032*lift);c1+=c*o*vec3(1.,.93,.8)*th*.42;c=c1+(1.-c1)*g*.16;gl_FragColor=vec4(c,1.);}`,
SV=`attribute vec3 p;uniform vec4 v;uniform float w;varying float k;void main(){vec2 s=p.xy*v.z+v.xy;gl_Position=vec4(s.x*2.*w-1.,1.-s.y*2.*v.w,0.,1.);k=p.z;}`,SF=`precision mediump float;varying float k;void main(){gl_FragColor=vec4(.082,.082,.169,1.)*k;}`;
function init(){if(gl||bad)return!!gl;try{cv=document.createElement('canvas');cv.className='leaf';cv.setAttribute('aria-hidden','true');const o={alpha:true,antialias:true,stencil:true,depth:true,premultipliedAlpha:true};gl=cv.getContext('webgl2',o);g2=!!gl;gl=gl||cv.getContext('webgl',o);if(!gl)throw 0;
    const mk=(a,b,names,U)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}names.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw 0;const m=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<m;i++){const n=gl.getActiveUniform(p,i).name;U[n]=gl.getUniformLocation(p,n)}return p};
    pr=mk(VS,FS,['p','n','q'],u);sp=mk(SV,SF,['p'],su);vb=gl.createBuffer();sv=gl.createBuffer();ib=gl.createBuffer();aniso=gl.getExtension('EXT_texture_filter_anisotropic');for(let i=0;i<2;i++)tex.push(gl.createTexture());
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();bad=true;gl=null;cv.remove()})}catch(e){bad=true;gl=null}return!!gl}
function load(i,src){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,g2?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(g2){gl.generateMipmap(gl.TEXTURE_2D);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}}
/* the outline of the page decides how tall it is at each step from the spine */
const S=new Float32Array(C),Y0=new Float32Array(C),Y1=new Float32Array(C),X=new Float32Array(C*R),Y=new Float32Array(C*R),Zp=new Float32Array(C*R),Fi=new Float32Array(C*R),Nn=new Float32Array(C*R*3);
let made=[];
const D=1750,CY=.72;function start(o){if(!init())return false;on=o;const w=o.w,h=o.h;const all=o.rim[0][0]>1;/* a single page is rounded at the spine as well */for(let i=0;i<C;i++)S[i]=all&&i<=11?62*(1-Math.cos(i/11*PI/2)):i<=NS?all?62+(w-124)*(i-11)/(NS-11):(w-62)*i/NS:w-62+62*Math.sin((i-NS)/NE*PI/2);
  const n=o.rim.length;for(let i=0;i<C;i++){const s=cl(S[i],.01,w-.01);let a=1e9;for(let j=0;j<n;j++){const p=o.rim[j],q=o.rim[(j+1)%n];if((p[0]<=s)!==(q[0]<=s)){const y=p[1]+(q[1]-p[1])*(s-p[0])/(q[0]-p[0]);a=Math.min(a,y)}}if(a>h/3)a=i?Y0[i-1]:all?60.8:0;Y0[i]=a;Y1[i]=h-a}
  Sheet.lay(w,h,o.dir);made=[];for(let i=0;i<C;i++)for(let j=0;j<R;j++)made.push(Sheet.recipe(S[i]/w,(Y0[i]+(Y1[i]-Y0[i])*j/NV)/h));
  load(0,o.front);load(1,o.back);if(cv.parentNode!==o.box)o.box.append(cv);wipe=0;return true}
/* a finger on the glass, and the place in the air above the book that is under it. The page is not pulled tight: it keeps some slack, and that is where the curl comes from */
function finger(sx,sy,slack=.86){let z=0,X=sx,Y=sy;for(let i=0;i<6;i++){const k=1-z/D;X=sx*k;Y=on.h*CY+(sy-on.h*CY)*k;z=(z+Sheet.span(X)*slack)/2}Sheet.reach(X,Y,z)}
function shape(){let m=0;for(let k=0;k<C*R;k++){const q=Sheet.serve(made[k]);X[k]=q[0];Y[k]=q[1];Zp[k]=Math.max(0,q[2])}
  for(let i=0;i<C;i++)for(let j=0;j<R;j++){const k=i*R+j,a=i?k-R:k,b=i<C-1?k+R:k,c=j?k-1:k,e=j<NV?k+1:k,ax=X[b]-X[a],ay=Y[b]-Y[a],az=Zp[b]-Zp[a],bx=X[e]-X[c],by=Y[e]-Y[c],bz=Zp[e]-Zp[c];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const l=Math.hypot(nx,ny,nz)||1;Nn[k*3]=nx/l;Nn[k*3+1]=ny/l;Nn[k*3+2]=nz/l;/* how far round this piece of paper has come */const f=Math.atan2(-nx,nz);Fi[k]=f<-PI/2?f+PI*2:f}}
const F=10,VD=new Float32Array((C*R+C*4+R*2)*F),ID=new Uint16Array(((C-1)*NV+(C-1)*2+NV)*6);
/* the sheet is as thick as good paper */
function build(){let v=0,n=0;const o=on,put=(k,side,edge)=>{const t=side*1.3,j=v*F;VD[j]=X[k]+Nn[k*3]*t;VD[j+1]=Y[k]+Nn[k*3+1]*t;VD[j+2]=Zp[k]+Nn[k*3+2]*t;VD[j+3]=Nn[k*3];VD[j+4]=Nn[k*3+1];VD[j+5]=Nn[k*3+2];const i=k/R|0;VD[j+6]=S[i]/o.w;VD[j+7]=(Y0[i]+(Y1[i]-Y0[i])*(k%R)/NV)/o.h;const f=Fi[(C-1)*R+k%R]-Fi[k];VD[j+8]=cl((Math.abs(f)/PI-.12)*1.25);VD[j+9]=edge;return v++},quad=(a,b,c,d)=>{ID[n++]=a;ID[n++]=b;ID[n++]=c;ID[n++]=c;ID[n++]=b;ID[n++]=d};
  for(let k=0;k<C*R;k++)put(k,0,0);const E=[];for(let i=0;i<C;i++)E.push([put(i*R,-1,1),put(i*R,1,1),put(i*R+NV,-1,1),put(i*R+NV,1,1)]);const T=[];for(let j=0;j<R;j++)T.push([put((C-1)*R+j,-1,1),put((C-1)*R+j,1,1)]);
  for(let i=1;i<C;i++){for(let j=0;j<NV;j++)quad((i-1)*R+j,i*R+j,(i-1)*R+j+1,i*R+j+1);const a=E[i-1],b=E[i];quad(a[0],a[1],b[0],b[1]);quad(a[2],a[3],b[2],b[3])}for(let j=0;j<NV;j++)quad(T[j][0],T[j][1],T[j+1][0],T[j+1][1]);cnt=n}
/* a lamp with some width: each point of it throws the sheet onto the pages below, and where the throws agree the shadow is deep */
const NL=22,LAMP=Array.from({length:NL},(_,i)=>{const r=Math.sqrt((i+.5)/NL),a=i*2.39996;return[.34+.2*r*Math.cos(a),.2+.17*r*Math.sin(a)]}),SD=new Float32Array(NL*NV*18*3+400*3);let sn=0,st=[];
function shade(){const o=on;let n=0;const pt=(x,y,a)=>{SD[n++]=x;SD[n++]=y;SD[n++]=a};st=[];
  /* where a page lies: a fan, for the stencil */const m=o.rim.length;for(const s of[1,-1])if(s>0?o.under.r:o.under.l){const a=n/3;pt(s*o.w/2,o.h/2,1);for(let i=0;i<=m;i++){const p=o.rim[i%m];pt(s*p[0],p[1],1)}st.push([a,n/3-a])}
  const s0=n/3;let top=0;for(const z of Zp)top=Math.max(top,z);const al=.44*cl(top/70)/NL;if(top>1)for(const[lx,ly]of LAMP){let P0=null;for(let j=0;j<R;j++){let a=1e9,b=-1e9,ya=0,yb=0,za=0,zb=0;for(let i=0;i<C;i+=(i<NS?2:1)){const k=i*R+j,x=X[k]+Zp[k]*lx,y=Y[k]+Zp[k]*ly;if(x<a){a=x;ya=y;za=Zp[k]}if(x>b){b=x;yb=y;zb=Zp[k]}}/* each edge fades out over a width that grows with its height */const m=(b-a)/2,fa=Math.min(m,za*.17),fb=Math.min(m,zb*.17),q=[[a-fa,ya,0],[a+fa,ya,al],[b-fb,yb,al],[b+fb,yb,0]];if(P0)for(let i=0;i<3;i++){pt(...P0[i]);pt(...P0[i+1]);pt(...q[i]);pt(...q[i]);pt(...P0[i+1]);pt(...q[i+1])}P0=q}}sn=[s0,n/3-s0];return n}
function draw(left,top,z){if(!on||!gl)return;const W=View.W,H=View.H,d=Math.min(View.dpr,2,Math.sqrt(5.6e6/(W*H))),w=Math.round(W*d),h=Math.round(H*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  shape();build();const n=shade(),o=on,V=[left,top,z,1/H];gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.STENCIL_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(sp);gl.uniform4f(su.v,...V);gl.uniform1f(su.w,1/W);gl.bindBuffer(gl.ARRAY_BUFFER,sv);gl.bufferData(gl.ARRAY_BUFFER,SD.subarray(0,n),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
  gl.enable(gl.STENCIL_TEST);gl.colorMask(false,false,false,false);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.REPLACE,gl.REPLACE,gl.REPLACE);for(const[a,c]of st)gl.drawArrays(gl.TRIANGLE_FAN,a,c);gl.colorMask(true,true,true,true);gl.stencilFunc(gl.EQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);if(sn[1])gl.drawArrays(gl.TRIANGLES,sn[0],sn[1]);gl.disable(gl.STENCIL_TEST);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(pr);gl.uniform4f(u.v,...V);gl.uniform4f(u.cam,0,o.h*CY,D,1/W);gl.uniform3f(u.eye,0,o.h*CY,D);gl.uniform1i(u.a,0);gl.uniform1i(u.b,1);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,VD,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);gl.vertexAttribPointer(0,3,gl.FLOAT,false,F*4,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,F*4,12);gl.vertexAttribPointer(2,4,gl.FLOAT,false,F*4,24);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ID,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,cnt,gl.UNSIGNED_SHORT,0)}
/* the picture stays for one more frame, until the real page is surely there */
function stop(now){on=null;wipe=now?1:2;if(now)tick()}
function tick(){if(on||!wipe||!gl)return;if(--wipe)return;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
/* the big buffers are only held while the book is open */
function free(){on=null;wipe=0;if(gl){cv.width=cv.height=1;cv.remove();for(let i=0;i<2;i++){const c=document.createElement('canvas');c.width=c.height=1;load(i,c)}}}
return{paint,start,finger,get p(){const e=Sheet.edge(.5),a=Math.atan2(e[2],e[0]);return cl(a/PI)},draw,stop,tick,free,load(i,c){if(on&&gl)load(i,c)},get ok(){return init()},get on(){return on},dbg:{S,Y0,Y1,X,Y,Zp}}})();
