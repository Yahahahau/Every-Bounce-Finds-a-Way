/* A crash, the way an old cartridge console dies: the picture stops dead, the background plane turns to garbage while the
   objects stay, scanlines slip, and a slanted error line is stamped over it. Made on a small pixel buffer from the last real frame,
   in the level's own colours. Then nothing moves until it lets go. */
const Crash=(()=>{
const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});let on=null;
/* 5 x 7 letters, drawn for this game; the zero has its stroke */
const F={A:'0e11111f111111',B:'1e11111e11111e',C:'0e11101010110e',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0e11101713110f',I:'0e04040404040e',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',y:'0011110f01110e','0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1f02040201110e','4':'02060a121f0202','5':'1f101e0101110e','6':'0608101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01020c','$':'040f140e051e04'};
const TXT=['ILLEGAL INSTRUCTION','ADDRESS ERROR','ZERO DIVIDE','BUS ERROR','EyE EXCEPTION'],hex8=()=>Math.random()<.4?'0000000'+(1+Math.random()*9|0):'00'+['FF','E0','C0'][Math.random()*3|0]+Math.floor(Math.random()*65536).toString(16).toUpperCase().replace(/[^0-9A-F]/g,'0').padStart(4,'0');
const u32=a=>(255<<24|(a[2]&255)<<16|(a[1]&255)<<8|a[0]&255)>>>0,R=n=>Math.random()*n|0;
/* q: how broken, 0 to 1 */
/* six different ways to hang; the garbage and the slipped lines come on top */
const LOOK=[()=>{},
  (A,S,w,h)=>{for(let i=0;i<w;){const n=2+R(10),y=h*(.15+Math.random()*.7)|0,melt=Math.random()<.75;for(let c=i;c<Math.min(w,i+n);c++)if(melt)for(let j=y;j<h;j++)A[j*w+c]=S[Math.min(h-1,y+((j-y)>>4))*w+c];i+=n}}, // the lower part runs down
  (A,S,w,h)=>{const o=h*(.25+Math.random()*.5)|0,bar=h*.07|0;for(let j=0;j<h;j++){const y=(j+o)%h,sl=(j*.16|0);for(let i=0;i<w;i++)A[j*w+i]=y<bar?0xff000000:S[y*w+(i+sl)%w]}}, // lost its vertical hold
  (A,S,w,h)=>{const n=2+R(2);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=i*n/w|0,b=j*n/h|0;let u=i*n%w,v=j*n%h;if((a+b)&1)u=w-1-u;A[j*w+i]=S[v*w+(u|0)]}}, // the same screen several times
  (A,S,w,h,pal)=>{const L=v=>(v&255)*.11+(v>>8&255)*.59+(v>>16&255)*.3,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const l=L(S[j*w+i])/255+(B4[(j&3)*4+(i&3)]/16-.5)*.45;A[j*w+i]=l<.35?pal[3]:l<.6?pal[0]:l<.85?pal[1]:pal[8]}}, // only four colours left
  ()=>{},()=>{},()=>{}]; // a hung error window, dragged and never cleaned up
let lastLook=0;
function wreck(A,w,h,pal,q,look){
  if(look){LOOK[look](A,A.slice(),w,h,pal);if(q<.7)q*=.6}
  const S=A.slice(),T=16,cnt=new Map();for(let i=0;i<A.length;i+=7)cnt.set(A[i],(cnt.get(A[i])||0)+1);const back=new Set([...cnt].sort((a,b)=>b[1]-a[1]).slice(0,q>.7?3:2).map(v=>v[0])),P=()=>pal[R(pal.length)];
  /* bands of garbage where the background was */
  let y=0;const cut=h*(q>.7?1:.22+q*.4);while(y<cut){const H=(1+R(4))*T,kind=Math.random(),n=3+R(4),col=[...Array(n)].map(P),w2=1+R(2),row=[...Array(w)].map((_,i)=>col[Math.floor(i/w2)%n]),bar=[...Array(w)].map(()=>Math.random()<.5?P():0),bot=Math.min(h,y+H),at=new Uint8Array(w*(bot-y));for(const z of Tear.rows(Math.random,w,bot-y,{unit:1,cell:T,fill:.55+.45*q}))for(let v=z.y;v<Math.min(bot-y,z.y+z.h);v++)for(let e=0;e<z.s.length;e+=2)at.fill(1,v*w+z.s[e],v*w+z.s[e+1]);
    for(let j=y;j<bot;j++)for(let i=0;i<w;i++){const k=j*w+i;if(!at[(j-y)*w+i]||!back.has(S[k]))continue;if(kind<.4)A[k]=row[i];else if(kind<.62)A[k]=bar[i>>1]||S[k];else if(kind<.62+.3*q)A[k]=pal[(Math.random()*Math.random()*pal.length)|0]}y+=H}
  /* tiles fetched from the wrong place, or not at all */
  const N=w*h/(T*T)*(.03+.17*q)|0;for(let m=0;m<N;m++){const tx=R(w/T)*T,ty=R(h/T)*T,sx=R(w/T)*T,sy=R(h/T)*T,run=Math.random()<.3?1+R(4):1,k=Math.random(),flat=P();for(let j=0;j<T;j++)for(let i=0;i<T*run;i++){const X=tx+i,Y=ty+j;if(X>=w||Y>=h)continue;A[Y*w+X]=k<.55?S[Math.min(h-1,sy+j)*w+(sx+i)%w]:k<.8?flat:S[Math.min(h-1,sy+(j&~3))*w+(sx+i)%w]}}
  /* scanlines: the top of the picture lost its place, further down only now and then */
  const B=A.slice(),top=h*(.2+.32*q);let o=0,held=0,src=0;for(let j=0;j<h;j++){const near=j<top?1-j/top*.6:0;if(near){if(Math.random()<.5)o=(Math.random()-.5)*w*.42*near*(.4+q)|0;if(held>0)held--;else{src=j;if(Math.random()<.16)held=1+R(4)}}else{src=j;if(Math.random()<.05*q)o=(Math.random()-.5)*w*.3|0;else if(Math.random()<.3)o=0}{const a=Math.random()<.45?0:R(w/T)*T,e=Math.random()<.5?w:Math.min(w,a+T*Tear.many(Math.random)*2);if(o||src!==j)for(let i=a;i<e;i++)A[j*w+i]=B[src*w+(((i+o)%w)+w)%w]}}
}
function print(A,w,h,s,X,Y){const adv=8,W=s.length*adv,lum=v=>(((v>>>1)&0x7f7f7f)|0xff000000)>>>0;for(let j=-2;j<10;j++)for(let i=-3;i<W+4;i++){const x=X+i,y=Y+j;if(x>=0&&x<w&&y>=0&&y<h)A[y*w+x]=lum(A[y*w+x])} // the dim strip behind it
  [...s].forEach((ch,n)=>{const f=F[ch];if(!f)return;for(let j=0;j<7;j++){const b=parseInt(f.substr(j*2,2),16);for(let i=0;i<5;i++)if(b>>(4-i)&1)for(const d of[0,1]){const x=X+n*adv+i+d+((6-j)>>1),y=Y+j;if(x>=0&&x<w&&y>=0&&y<h)A[y*w+x]=0xffffffff}}})}
/* stop everything for dur seconds. steps: how many times it gets worse while frozen */
function start(dur,q,o={}){on={t:0,dur,q,steps:o.steps||1,k:-1,msg:o.msg,plain:o.plain,look:o.look,s:o.text||TXT[R(TXT.length)],n:hex8(),y:.38+Math.random()*.34}}
function draw(x,cv,D,W,H,real,col){
  if(!on)return false;const s=on;s.t+=real;if(s.t>=s.dur){on=null;/* it lets go, but the broken picture stays on the glass and is replaced block by block */if(!s.plain||s.dur>.12)Mosh.hold(s.plain?.55:Math.min(2.2,.9+s.dur),{pic:c.width?c:null,force:1});return false}
  const k=Math.min(s.steps-1,Math.floor(s.t/s.dur*s.steps*1.25));
  if(k!==s.k){const z=s.plain?1:Math.max(2,Math.min(4,Math.round(W/320))),w=Math.ceil(W/z),h=Math.ceil(H/z);
    if(s.k<0){s.src=document.createElement('canvas');s.src.width=w;s.src.height=h;const q=s.src.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(cv,0,0,w,h);s.z=z}
    s.k=k;c.width=w;c.height=h;g.drawImage(s.src,0,0);
    if(!s.plain){const im=g.getImageData(0,0,w,h),A=new Uint32Array(im.data.buffer),m=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),[bg,ink,ac,hz]=col,K=[8,8,10],pal=[m(ac,K,.45),ac,m(ac,[255,255,255],.55),K,bg,m(bg,K,.35),hz,m(ac,hz,.5),[255,255,255]].map(u32);
      let lk=s.look;if(lk===undefined||s.steps>1){do lk=R(LOOK.length);while(lk===lastLook);lastLook=lk}const Q=Math.min(1,s.q*(.55+.45*(k+1)/s.steps));if(lk>5)Vram.still(A,w,h,col,Q,lk-6);else wreck(A,w,h,pal,Q,lk);
      if(s.msg!==false){const one=s.s+'$'+s.n,L=one.length*8+8<=w?[one]:[s.s,'$'+s.n],Y=h*s.y|0;L.forEach((t,i)=>print(A,w,h,t,Math.max(3,(w-t.length*8)*(L.length>1?.35:.6)|0),Y+i*12));if(s.steps>1&&k>0)for(let i=0;i<k*2;i++){const t=(i%2?TXT[R(TXT.length)]:'')+'$'+hex8();print(A,w,h,t,R(Math.max(1,w-t.length*6)),R(h-12))}}
      g.putImageData(im,0,0);
      if(lk===5){const d=Win.dialog(Win.error('EyE.EXE',Math.random())),n=14+R(16),a=(w-d.width)/2,b=(h-d.height)/2,f=Math.random()*6;for(let i=0;i<n;i++)g.drawImage(d,a+Math.sin(f+i*.13)*Math.max(14,a)*.9|0,b+Math.sin(f*2+i*.21)*Math.max(14,b)*.9|0)}}}
  x.save();x.setTransform(D,0,0,D,0,0);x.imageSmoothingEnabled=false;x.drawImage(c,0,0,c.width*s.z,c.height*s.z);x.restore();return true}
return{F,print,LOOKS:LOOK.length,start,draw,stop(){on=null},get on(){return!!on},get loud(){return on&&!on.plain}};
})();
