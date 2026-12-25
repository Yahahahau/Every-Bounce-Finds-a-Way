/* Sound that breaks the way real sound breaks, worked out one sample at a time. Input 0 is the song, input 1 everything else.
   The last six seconds of both are kept in a ring, as a sound card does, and most of the damage is simply reading that ring wrongly.

   WHERE it reads (one at a time)                                      WHAT it makes of the number (several at once)
     loop    the machine has hung, the card repeats its last buffer      crush   hold every nth sample; y = floor(x*2^b)/2^b
             y[n] = r[n0 - L + (n mod L)]                                stall   the same with n in the hundreds: a staircase
     shrink  the same, L halved every few rounds until it is a tone      wrap    integer overflow: y = ((g*x + 1) mod 2) - 1
     skip    a disc: one block over and over, then a jump                xor     flipped bits in the 16 bit word
     under   the buffer was not filled in time: a stale block plays      stuck   one bit that is always 1
     plc     a lost packet, patched with the last pitch period P:        bytes   low and high byte the wrong way round
             P = argmax sum r[n]r[n-P], quieter by a fifth each frame    ring    multiplied by a square wave
     shuf    blocks in the wrong order                                   comb    the buffer feeding itself: y = x + .93*y[n-D]
     rev     blocks read backwards                                       chop    a clock that starts and stops 15 to 60 times a second
     rate    read at the wrong speed, resynchronised with a jump
     grain   frozen: soft grains from one moment
   Lost blocks and packets come in bursts (Gilbert-Elliott: two states, good and bad, each with its own chance to flip).
   Nothing leaves a hole in the song, and whatever the damage does, it is never let much louder than the song was. */
const RB=1<<18,MK=RB-1,TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v;
/* kind: [from which level on, how often] */
const POS={skip:[.03,1],under:[.06,1],loop:[.1,1.2],plc:[.12,1],grain:[.22,.7],rev:[.3,.7],shuf:[.34,1],rate:[.4,.8],shrink:[.55,.9]};
const VAL={crush:[.04,1],chop:[.18,.6],stall:[.3,.6],stuck:[.3,.7],ring:[.36,.8],comb:[.36,.7],wrap:[.5,.9],xor:[.55,.8],bytes:[.72,.8]};
const pick=(T,d)=>{let s=0;for(const k in T)if(d>=T[k][0])s+=T[k][1];if(!s)return null;s*=Math.random();for(const k in T)if(d>=T[k][0]&&(s-=T[k][1])<=0)return k;return null};
class Shatter extends AudioWorkletProcessor{
constructor(){super();this.r=[0,1,2,3].map(()=>new Float32Array(RB));this.w=0;this.d=0;this.D=0;this.pos=null;this.val=[];this.next=.3;this.auto=true;this.ei=0;this.eo=0;this.g=1;this.hc=0;this.hold=[0,0,0,0];this.mix=0;this.n=0;this.rt=1;this.lag=0;this.back=0;this.bt=this.bb=0;this.bc=0;this.bh=[0,0,0,0];
  this.port.onmessage=e=>{const m=e.data;if(m.d!==undefined)this.D=cl(m.d,0,1);if(m.rt!==undefined){this.rt=cl(m.rt,.2,1);if(m.rt>=1&&this.lag>0)this.back=1}if(m.bit!==undefined)this.bt=cl(m.bit,0,1);if(m.hit)this.hit(m.hit,m);if(m.reset){this.bt=0;if(this.lag>0)this.back=1;this.rt=1;this.D=this.d=0;this.pos=null;this.val=[];this.next=.4}if(m.ask)this.port.postMessage({n:this.n,d:this.d,pos:this.pos&&this.pos.k,val:this.val.map(v=>v.k)})}}
hit(k,o={}){const s=sampleRate,q=o.q??this.d,len=(o.len||rnd(.1,.35))*s|0;this.n++;
  if(POS[k]){if(this.pos&&this.pos.all&&!o.all)return;const L=((o.l||{loop:rnd(.02,.13),shrink:rnd(.09,.19),skip:rnd(.05,.16),under:[256,512,1024,2048][Math.random()*4|0]/s,plc:.01,shuf:rnd(.018,.075),rev:rnd(.05,.2),rate:rnd(.05,.12),grain:rnd(.07,.16)}[k])*s)|0;
    const e={k,len,i:0,L:Math.max(48,L),o:this.w,all:!!o.all,q,bad:0,src:0,rep:0,b:16,rt:[.5,.75,1.5,2][Math.random()*4|0],p:0,G:[]};
    if(k==='loop'||k==='shrink'||k==='skip')e.o=this.w-e.L;if(k==='rate')e.p=this.w-(e.rt>1?e.L:0);if(k==='shrink')e.cut=o.cut||3;this.pos=e;return}
  if(!VAL[k])return;const e={k,len,i:0,all:!!o.all,h:[0,0,0,0],c:0};
  e.b=rnd(2.5,8-4*q);e.n=k==='stall'?rnd(90,420)|0:rnd(4,10+22*q)|0;e.g=rnd(1.8,3+4*q);e.m=1<<(rnd(9,14)|0)|(Math.random()<.5?1<<(rnd(6,13)|0):0);e.f=k==='chop'?rnd(15,60):rnd(28,k==='comb'?420:360);e.D=Math.max(24,s/e.f|0);if(k==='comb')e.B=[0,1,2,3].map(()=>new Float32Array(e.D));
  if(this.val.length>2)this.val.shift();this.val.push(e)}
/* the pitch period just before n0, by comparing the ring with itself (every other sample is enough) */
pitch(){const s=sampleRate,a=this.r[0],N=s*.02|0,w=this.w;let best=-1,P=s/110|0;for(let p=s/420|0;p<s/66;p+=2){let c=0,e=1e-6;for(let i=0;i<N;i+=4){const x=a[(w-1-i)&MK],y=a[(w-1-i-p)&MK];c+=x*y;e+=y*y}c/=Math.sqrt(e);if(c>best){best=c;P=p}}return P}
/* which moment to read now; -1 = live */
where(e){const w=this.w,i=e.i,L=e.L;switch(e.k){
  case'loop':return e.o+i%L;
  case'shrink':{if(e.c===undefined){e.c=0;e.t=0}const x=e.o+e.c;if(++e.c>=e.L){e.c=0;if(++e.t>=e.cut&&e.L>90){e.t=0;e.o+=e.L-(e.L>>1);e.L>>=1;e.b=Math.max(4,e.b-1.5)}}return x}
  case'skip':{const c=i%L;if(c===0&&i&&++e.rep>1+e.q*5*Math.random()){e.rep=0;e.o=w-L-(Math.random()*L*2|0)}return e.o+c}
  case'under':{if(i%L===0){e.bad=Math.random()<(e.bad?.62:.22+.4*e.q)?1:0;e.src=L*(4+(Math.random()*6|0))}return e.bad?w-e.src:-1}
  case'plc':{const F=L;if(i%F===0){const was=e.bad;e.bad=Math.random()<(e.bad?.7:.3+.3*e.q)?e.bad+1:0;if(e.bad===1){e.P=this.pitch();e.at=w-e.P;e.c=0}else if(!e.bad&&was)e.x=0}if(!e.bad)return-1;return e.at+(e.c++)%e.P}
  case'shuf':if(i%L===0)e.src=L*(1+(Math.random()*7|0));return w-e.src;
  case'rev':if(i%L===0)e.src=w;return e.src-1-i%L;
  case'rate':e.p+=e.rt;if(e.p>=w-2||e.p<w-L*3)e.p=w-(e.rt>1?L:3);return e.p}
  return-1}
process(I,O){
  const s=sampleRate,out=O[0],N=out[0].length,A=I[0],B=I[1],r=this.r,H=this.hold,ch=out.length>1?2:1;let y=this._y||(this._y=[0,0,0,0]);
  this.d+=(this.D-this.d)*.03;if(this.D===0&&this.d<.004)this.d=0;const d=this.d;
  if(d>.02&&(this.next-=N/s)<0){this.next=rnd(.3,1.7)*Math.pow(1.12-d,1.5)+.03;if(!this.pos){const k=pick(POS,d);k&&this.hit(k,{len:rnd(.08,.28)+d*rnd(.05,.75)})}if(Math.random()<.3+d*.65){const k=pick(VAL,d);k&&this.hit(k,{len:rnd(.06,.25)+d*rnd(.05,.6)})}if(d>.7&&Math.random()<d-.35){const k=pick(VAL,d);k&&this.hit(k,{len:rnd(.05,.4)})}}
  /* always there, and always getting worse: fewer bits, fewer samples */
  const bits=16-10*Math.pow(d,1.3),Q=Math.pow(2,bits-1),every=1+Math.floor(6*d*d),wet=cl(d*1.5,0,.85),am=Math.max(.02,this.ei*1.1);
  /* the old chip: samples held longer and longer, steps coarser and coarser, right a half step after left, and a copy that is late */
  this.bb+=(this.bt-this.bb)*.02;if(this.bt===0&&this.bb<.006)this.bb=0;const bb=this.bb,bn=1+Math.floor(30*Math.pow(bb,1.6)),bz=Math.pow(2,9-6.2*bb),late=(Math.floor(bb*6)*.021*s)|0;
  for(let n=0;n<N;n++){
    const w=this.w,a0=(A&&A[0]?A[0][n]:0)||0,a1=(A&&A[1]?A[1][n]:a0)||0,b0=(B&&B[0]?B[0][n]:0)||0,b1=(B&&B[1]?B[1][n]:b0)||0;r[0][w&MK]=a0;r[1][w&MK]=a1;r[2][w&MK]=b0;r[3][w&MK]=b1;y[0]=a0;y[1]=a1;y[2]=b0;y[3]=b1;
    /* a motor that runs too slowly: the reading point falls behind the writing point, and is brought back in a fifth of a second. The song file itself always plays at its own speed */
    if(this.lag>0||this.rt<1){if(this.lag<RB-9000)this.lag+=1-this.rt;const p=w-this.lag,k=Math.floor(p),f=p-k,g=this.back||1;for(let c=0;c<2;c++){const z=r[c][k&MK]*(1-f)+r[c][(k+1)&MK]*f;y[c]=this.back?y[c]*(1-g)+z*g:z}if(this.back&&(this.back-=1/(s*.2))<=0){this.back=0;this.lag=0}}
    if(bb>0){const h=this.bh,L=this.lag|0;if(--this.bc<=0)this.bc=bn;for(let c=0;c<4;c++){if(this.bc===(c&1?1+(bn>>1):bn)||bn===1){const o=late+(c&1?late>>1:0),v=y[c]+(late?r[c][(w-(c<2?L:0)-o)&MK]*.55*bb:0);h[c]=am*(Math.floor(v/am*bz)+.5)/bz}y[c]+=(h[c]-y[c])*Math.min(1,bb*2.2)}}
    const e=this.pos;if(e){const top=e.all?4:2;
      if(e.k==='grain'){/* three soft windows over one frozen moment, a little further on each time */const L=e.L;for(let c=0;c<top;c++)y[c]=0;for(let j=0;j<3;j++){const u=(e.i+j*L/3)%L|0;if(u===0||e.G[j]===undefined)e.G[j]=e.o-L-(Math.random()*L*.6|0);const g=(.5-.5*Math.cos(TAU*u/L))*.8,p=e.G[j]+u;for(let c=0;c<top;c++)y[c]+=r[c][p&MK]*g}}
      else{const p=this.where(e);if(p>=0){const k=p|0,f=p-k;let g=1;if(e.k==='plc'){g=Math.max(.38,1-.2*(e.bad-1));const X=Math.min(1,e.c/(e.P*.25));for(let c=0;c<top;c++)y[c]=r[c][k&MK]*g*X+(X<1?r[c][(w-1)&MK]*(1-X):0)}
          else for(let c=0;c<top;c++)y[c]=f?r[c][k&MK]*(1-f)+r[c][(k+1)&MK]*f:r[c][k&MK];
          /* a buffer that is copied over itself loses a little every time */if(e.k==='shrink'&&e.b<16){const z=Math.pow(2,e.b-1);for(let c=0;c<top;c++)y[c]=Math.round(y[c]*z)/z}}}
      if(++e.i>=e.len)this.pos=null}
    if(wet>.01){if(--this.hc<=0){this.hc=every;for(let c=0;c<2;c++)H[c]=Math.floor(y[c]*Q+.5)/Q}for(let c=0;c<2;c++)y[c]+=(H[c]-y[c])*wet}
    for(let j=this.val.length;j--;){const v=this.val[j],top=v.all?4:2;v.c--;for(let c=0;c<top;c++){let x=y[c];switch(v.k){
        case'crush':case'stall':if(v.c<0)v.h[c]=v.k==='stall'?x:am*(Math.floor(x/am*Math.pow(2,v.b-1))+.5)/Math.pow(2,v.b-1);x=v.h[c];break;/* steps as tall as the song is loud, so a quiet bar is not rounded away */
        case'wrap':{const z=v.g*x*2+1;x=(z-2*Math.floor(z/2)-1)*.55;break}
        case'xor':x=((x*32767|0)^v.m)/32768;break;
        case'stuck':x=((x*32767|0)|v.m)/32768;break;
        case'bytes':{const z=cl(x*32767,-32768,32767)|0;x=x*.45+((z&255)<<24>>16|(z>>8&255))/32768*.3;break}
        case'ring':x*=(v.i*v.f/s)%1<.5?1:-1;break;
        case'comb':{const q=v.i%v.D,z=x+.93*v.B[c][q];v.B[c][q]=Math.tanh(z);x=z*.45;break}
        case'chop':x*=(v.i*v.f/s)%1<.55?1:.2}
      y[c]=x}if(v.c<0)v.c=v.n;if(++v.i>=v.len)this.val.splice(j,1)}
    let L=y[0]+y[2],R=y[1]+y[3];
    const live=Math.abs(a0+b0)+Math.abs(a1+b1),now=Math.abs(L)+Math.abs(R),hot=this.pos||this.val.length||wet>.01||bb>0;if(!(this.pos&&this.pos.all))this.ei+=(live-this.ei)*(live>this.ei?.0004:.00006);this.eo+=(now-this.eo)*.0015;
    const t=hot&&this.eo>1e-4?Math.min(1,(this.ei*1.12+.004)/this.eo):1;this.g+=(t-this.g)*(t<this.g?.004:.0008);if(hot||this.g<.999){L*=this.g;R*=this.g;L=Math.abs(L)>.7?Math.sign(L)*(.7+.28*Math.tanh((Math.abs(L)-.7)/.28)):L;R=Math.abs(R)>.7?Math.sign(R)*(.7+.28*Math.tanh((Math.abs(R)-.7)/.28)):R}
    /* one bad number would silence everything after it for good, so none gets out */if(!(Math.abs(L)<4)||!(Math.abs(R)<4)){L=a0+b0;R=a1+b1;this.ei=this.eo=0;this.g=1;this.pos=null;this.val=[];H.fill(0);this.lag=0}
    out[0][n]=L;if(ch>1)out[1][n]=R;this.w=w+1}
  return true}}
registerProcessor('shatter',Shatter);
