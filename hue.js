/* The colour of a place. An endless floor need not have one colour from end to end: the rock and the floor change along the way, and the colour tells where one is.
   Only the ground colour moves, and only round the wheel: it stays as light as it was, so everything drawn on it is as easy to read as before.
     run     three colours from the way in to the way out, each melting into the next          zones    two or three parts, each in one colour, the change is short
     roads   the long way cool, the short way warm (odd.js, fork)                             (none)   one colour, as ever. A third of the floors, and every room that is a place of its own
   It is one small picture, a dot for every tile, softened and laid over the maze as a whole: two pictures a frame, whatever the size of the maze.
     Hue.make(L,bg,seed)   Hue.at(L,x,y) -> [r,g,b]   Hue.rock(x,L,X,Y,S)   Hue.floor(x,L,k) */
const Hue=(()=>{
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},gam=v=>Math.max(0,Math.min(255,255*(v<=.0031308?v*12.92:1.055*Math.max(0,v)**(1/2.4)-.055)));
/* a turn of the colour wheel that leaves lightness alone (oklab) */
function turn(c,deg,gain=1,lift=0){const[r,g,b]=c.map(lin),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);let L=.2104542553*l+.793617785*m-.0040720468*s,A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;L+=lift;
  const C=Math.max(Math.hypot(A,B),.045)*gain,h=Math.atan2(B,A)+deg*Math.PI/180;A=Math.cos(h)*C;B=Math.sin(h)*C;const q=(L+.3963377774*A+.2158037573*B)**3,w=(L-.1055613458*A-.0638541728*B)**3,e=(L-.0894841775*A-1.291485548*B)**3;return[4.0767416621*q-3.3077115913*w+.2309699292*e,-1.2684380046*q+2.6097574011*w-.3413193965*e,-.0041960863*q-.7034186147*w+1.707614701*e].map(gam)}
/* dark yellow is mud: a dark ground that would land there goes on past it. Light ground is turned less, its colours are louder */
const hueOf=c=>{const[r,g,b]=c.map(lin),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[Math.atan2(.0259040371*l+.7827717662*m-.808675766*s,1.9779984951*l-2.428592205*m+.4505937099*s)*180/Math.PI,.2104542553*l+.793617785*m-.0040720468*s]};
const go=(c,deg,gain,lift)=>{const[h,l]=hueOf(c);if(l>.6)return turn(c,deg*.55,1);const q=((h+deg)%360+360)%360;if(q>42&&q<138)deg=((deg>0?146:34)-h+540)%360-180;return turn(c,deg,gain,lift)};
const mixc=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),sm=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
function make(L,bg,seed){L.hue=null;if(L.odd&&L.odd!=='fork')return;const r=rngOf(seed^0x7a11),c=hex(bg),q=r(),way=r()<.5?1:-1;let f,soft;
  if(L.odd==='fork'){const cool=go(c,-30,1.15),warm=go(c,72,1.2,.03),R=new Map(),put=(s,a,b,v0)=>{for(let u=a;u<=b;u++)for(let v=-v0;v<=v0;v++)R.set(key(s.x+s.dx*u-s.dy*v+2048,s.y+s.dy*u+s.dx*v+2048),s.road==='safe'?cool:s.road==='risk'?warm:c)};for(const s of L.segs)put(s,s.road?3:-2,s.road?s.L-3:s.L+2,2);f=k=>R.get(k)||null;soft=4}
  else if(q<.34)return;
  else if(q<.74){const S=[c,go(c,way*(30+r()*16),1.1),go(c,way*(62+r()*24),1.15,.015)];f=(k,d)=>{const u=Math.min(.9999,d/(L.total||1))*2,i=u|0;return mixc(S[i],S[i+1],sm(u-i))};soft=4}
  else{const n=2+(r()*2|0),S=[c];for(let i=1;i<n;i++)S.push(go(c,way*(44+r()*18)*i,1.12));f=(k,d)=>S[Math.min(n-1,d/(L.total||1)*n|0)];soft=2}
  const P=5,[x0,y0,x1,y1]=L.box,X=Math.round(x0/T+.5)-P,Y=Math.round(y0/T+.5)-P,w=Math.round((x1-x0)/T)+P*2,h=Math.round((y1-y0)/T)+P*2;if(w*h>90000)return;let A=new Float32Array(w*h*3);const on=new Uint8Array(w*h);let Q=[];
  for(const k of L.open){const a=Math.floor(k/4096)-2048-X,b=k%4096-2048-Y,i=b*w+a;if(a<0||b<0||a>=w||b>=h)continue;const v=f(k,L.dist.get(k)??0);if(!v)continue;A[i*3]=v[0];A[i*3+1]=v[1];A[i*3+2]=v[2];on[i]=1;Q.push(i)}
  /* the rock takes the colour of the nearest way */const D4=[1,-1,w,-w];while(Q.length){const N=[];for(const i of Q){const a=i%w;for(let q=0;q<4;q++){if(q===0&&a===w-1||q===1&&!a)continue;const j=i+D4[q];if(j<0||j>=w*h||on[j])continue;on[j]=1;A[j*3]=A[i*3];A[j*3+1]=A[i*3+1];A[j*3+2]=A[i*3+2];N.push(j)}}Q=N}
  /* softened, along and across in turn */let B=new Float32Array(A.length);for(let g=0;g<soft;g++){for(const st of[3,w*3]){const n=A.length;for(let i=0;i<n;i++){const p=i-st,q=i+st;B[i]=(A[p<0?i:p]+2*A[i]+A[q>=n?i:q])*.25}const t=A;A=B;B=t}}
  L.hue={X,Y,w,h,A,pic:null}}
function pics(H,ink){const P=[0,.115].map(k=>{const c=document.createElement('canvas');c.width=H.w;c.height=H.h;const g=c.getContext('2d'),im=g.createImageData(H.w,H.h);for(let i=0;i<H.w*H.h;i++){for(let z=0;z<3;z++)im.data[i*4+z]=H.A[i*3+z]+(ink[z]-H.A[i*3+z])*k;im.data[i*4+3]=255}g.putImageData(im,0,0);return c});H.pic=P}
function at(L,x,y){const H=L.hue;if(!H)return null;const a=Math.max(0,Math.min(H.w-1.001,x/T-H.X)),b=Math.max(0,Math.min(H.h-1.001,y/T-H.Y)),i=a|0,j=b|0,u=a-i,v=b-j,o=(j*H.w+i)*3,p=o+3,q=o+H.w*3,s=q+3,A=H.A;return[0,1,2].map(z=>(A[o+z]*(1-u)+A[p+z]*u)*(1-v)+(A[q+z]*(1-u)+A[s+z]*u)*v)}
/* X,Y: where the middle of the maze lies on the canvas; S: how large a unit is */
function rock(x,L,X,Y,S,ink){const H=L.hue;if(!H.pic)pics(H,ink);x.imageSmoothingEnabled=true;x.drawImage(H.pic[0],X+(H.X-.5)*T*S,Y+(H.Y-.5)*T*S,H.w*T*S,H.h*T*S)}
function floor(x,L){const H=L.hue;if(!H.pic)return;x.imageSmoothingEnabled=true;x.drawImage(H.pic[1],(H.X-.5)*T,(H.Y-.5)*T,H.w*T,H.h*T)}
return{make,at,rock,floor,turn,hex}})();
