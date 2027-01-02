/* The cutting room, second half: plays the scenes of clips.js in the running game, lets their pictures be exchanged, and writes them out as films.
     Film.begin(id)    sets a scene up          Film.next()    one picture further (1/60 s)
     Film.opt(id)      what applies to it: the clip's own wishes, then "for all", then "for this one"
   What was changed is kept in this browser (localStorage zz.studio.v1, own pictures in IndexedDB) and can be taken along as a file.
   tools/render_book.py draws the same scenes without the page around them, and makes book/*.mp4 from them. */
(()=>{
const C=CLIP.clips,G=CLIP.G,real=CLIP.real,root=document.documentElement,BARE=location.hash==='#render',cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ================= the one who plays ================= */
let gest=null,poke=0,log=null,tape=null,nDrive=0,seen=null;
const sp=v=>cl(((v-60)/1050)**(2/3)||0,.02,1);
/* a throw takes the time a hand needs: take hold, pull, a last look, let go */
CLIP.shoot=(dx,dy,v)=>{if(gest)return;const p=Math.hypot(dx,dy)||1;v=v||430+680*p;const f=sp(v),q=CLIP.fast?.42:1;gest={x:dx/p,y:dy/p,v,f,t:0,a:.06*q,T:(.2+.2*f+Math.random()*.06)*q,z:.09*q,w:(Math.random()-.5)*.3}};
CLIP.raw=(x,y,v)=>{G.aim=null;G.shoot(x,y,v)};
CLIP.brake=()=>{if(!gest){poke=.13;G.brake()}};
const io=u=>{u=cl(u,0,1);return 10*u**3-15*u**4+6*u**5};
function gesture(r){const g=gest;g.t+=r;const u=io((g.t-g.a)/g.T),f=g.f*u,w=g.w*(1-u)*(1-u),c=Math.cos(w),s=Math.sin(w),p=.07+.93*f;G.aim=u>.02?{dx:(g.x*c-g.y*s)*p,dy:(g.x*s+g.y*c)*p,p,f,v:60+1050*f**1.5}:{dx:0,dy:0,p:0,f:0,v:0};if(g.t>g.a+g.T+g.z){gest=null;G.aim=null;G.shoot(g.x,g.y,g.v)}}
/* called by the game for every picture of play */
CLIP.drive=r=>{const n=nDrive++;if(log){const a=G.aim;if(a)log.push([n,+a.dx.toFixed(5),+a.dy.toFixed(5),+a.p.toFixed(5),+a.f.toFixed(5),+(a.v||0).toFixed(2)]);return}
  if(tape){const q=tape.ev;while(tape.i<q.length&&q[tape.i][0]<=n+1){const e=q[tape.i++];if(e[1]==='r'){G.aim=null;if(!G.dead){if(e[4]>.06)G.shoot(e[2],e[3],e[5]||undefined);else{poke=.1;G.brake()}}}else if(e[1]==='x')G.aim=null;else if(!G.dead)G.aim={dx:e[1],dy:e[2],p:e[3],f:e[4],v:e[5]}}poke=Math.max(0,poke-r);G.Bot.follow(r,poke>0);return}
  CLIP.watch?.(r);if(G.dead){gest=null;G.aim=null}
  if(CLIP.bot&&!gest){const b=G.ball;if(b.safe!==undefined&&G.wt-b.safe<.1)G.aim=null;else G.Bot.step(r);return}
  if(gest)gesture(r);else window.AI?.(r);poke=Math.max(0,poke-r);G.Bot.follow(r,poke>0)};
/* ================= what may be exchanged ================= */
const KEY='zz.studio.v1',DEF={skin:'smile',trail:'ribbon',tint:'',pal:null,cur:'mine',hand:1.1,zoom:1,lang:'th'};
let kept={all:{},c:{}};try{const k=JSON.parse(localStorage.getItem(KEY));if(k&&k.c)kept=k}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(kept))}catch{}};
const opt=id=>({...DEF,...C[id].skin?{skin:C[id].skin}:{},...kept.all,...kept.c[id]||{}});
const db=(()=>{let p=null;const open=()=>p||(p=new Promise((ok,no)=>{const r=indexedDB.open('zz-studio',1);r.onupgradeneeded=()=>{r.result.createObjectStore('a');r.result.createObjectStore('films')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));const run=(s,m,f)=>open().then(d=>new Promise((ok,no)=>{const q=f(d.transaction(s,m).objectStore(s));q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}));return{get:(s,k)=>run(s,'readonly',o=>o.get(k)).catch(()=>undefined),put:(s,k,v)=>run(s,'readwrite',o=>o.put(v,k)),del:(s,k)=>run(s,'readwrite',o=>o.delete(k)),keys:s=>run(s,'readonly',o=>o.getAllKeys()).catch(()=>[])}})();
/* a ball that wears a picture of one's own */
let ownPic=null;Skins.S.push({id:'own',n:'รูปของน้อง',e:'Own picture',p:0,k:'#ffd23f',d(g){g.fillStyle='#ffd23f';g.fillRect(-1.7,-1.7,3.4,3.4);const i=ownPic;if(i&&i.width){const k=2.06/Math.min(i.width,i.height);g.drawImage(i,-i.width*k/2,-i.height*k/2,i.width*k,i.height*k)}}});
const ownBall=async b=>{ownPic=b?await createImageBitmap(b):null};
let dressed='mine';const ours=async()=>Cursor.dress(...await Promise.all(['Animation','spritemap1','points'].map(n=>fetch(`cursor/${n}.json`).then(r=>r.json()))),'cursor/spritemap1.png');
async function dress(k){if(k==='none'||k===dressed)return;if(k==='own'){const o=await db.get('a','cursor');if(!o)return;await Cursor.dress(o.A,o.S,o.P||{},URL.createObjectURL(o.img))}else await ours();dressed=k}
/* ================= the scene ================= */
const F={id:null,n:0,o:null,marks:[],down:false,err:'',live:null,total:0};
const first={quick:Talk.quick,desk:Desk.begin,pick:Desk.pick,road:Roads.pick};
function clean(){gest=log=tape=null;poke=0;nDrive=0;CLIP.bot=0;CLIP.fast=CLIP.ways=0;CLIP.cut=false;CLIP.watch=null;CLIP.dragged=null;CLIP.letGo=null;CLIP.hand=null;window.AI=null;window.EB.robot=0;
  if(Desk.on)Desk.stop();Desk.begin=first.desk;Desk.b0=null;Desk.pick=first.pick;Talk.quick=()=>{};Roads.pick=first.road;if(Desk.cheat)Desk.cheat.force=null;if(Tale.on)Tale.stop();if(Talk.on)Talk.hide();Crash.stop();Mosh.stop();for(const k in G.fate)delete G.fate[k];G.deep=null;G.jr=null;G.vx=null;G.wiping=null;G.paused=false;document.getElementById('res').hidden=true;G.home();document.getElementById('home').hidden=true}
function fitBox(d){CLIP.dpr=d;View.check();dispatchEvent(new Event('resize'));G.size()}
const outD=()=>BARE?CLIP.dpr:Math.min(3,(devicePixelRatio||1)*CLIP.u);
function begin(id,o=opt(id)){const c=C[id];F.id=id;F.o=o;F.n=0;F.marks=[];F.down=false;F.err='';F.live=null;F.total=Math.round((o.sec||c.sec)*60);CLIP.opt=o;
  CLIP.seed((o.seed??c.seed??1)*7919+5);clean();CLIP.box=c.box||[720,480];if(!BARE)place();fitBox(BARE?outD():.25);/* what is run through unseen is drawn small */
  const s=G.sv;s.skin=o.skin;s.trail=o.trail;s.tint=o.tint||null;Skins.tint=s.tint;s.set.zoom=(c.zoom||1)*o.zoom;s.set.lang=LANG=o.lang;s.set.cur=true;s.desk=9;s.core=1;root.classList.toggle('page',!!c.page);
  try{const g=c.go&&c.go();if(g&&g.next)for(;;){const r=g.next();if(r.done)break;for(let i=0;i<(r.value||0);i++)CLIP.step()}
    if(!BARE&&!F.low)fitBox(outD());if(o.pal){G.theme(o.pal);G.col=G.tgt.map(c=>[...c])}Pix.set(0);G.Bot.reset();if(o.tape){tape={ev:o.tape.ev,i:0};CLIP.bot=0;window.AI=null;CLIP.watch=null}F.live=c.live&&c.live()||null;if(!c.box)G.cam.s=G.view().s;
    for(let i=Math.round((o.from||0)*60)+2;i>0;i--)frame()}catch(e){F.err=e.message;console.error(e)}F.marks=[]}
/* where the hand is now, for the one who draws it */
const H0={x:0,y:0};function hand(){const c=C[F.id],o=F.o,show=o.cur!=='none';let h=CLIP.hand;CLIP.hand=null;if(Desk.on&&Desk.dbg.st==='play'){const[w,hh]=CLIP.box,d=CLIP.dragged,X=w*.5+70,Y=hh*.5+84,k=d?.7:.14;H0.x+=((d?X-d.dx*150:X)-H0.x)*k;H0.y+=((d?Y-d.dy*150:Y)-H0.y)*k;if(!H0.on){H0.x=X;H0.y=Y}H0.on=1;h={x:H0.x,y:H0.y,on:!!c.live&&DESKHAND.has(F.id),down:!!d}}else H0.on=0;
  const play=CLIP.bot||window.AI||tape||Desk.on,on=!!(h&&h.on&&show&&play&&!G.jr&&!log);if(h)H0.l=h;const l=H0.l||H0;if(!log)Cursor.puppet({x:l.x,y:l.y,on,down:on&&!!l.down,kind:'grab',k:o.hand*(c.box?1.3:1)});
  if(on&&l.down&&!F.down)F.marks.push([F.n,F.n]);if(on&&l.down&&F.marks.length)F.marks[F.marks.length-1][1]=F.n;F.down=on&&!!l.down}
const DESKHAND=new Set(['fa_push','fa_pop','fa_mine','fa_bin','fa_lag','fa_hand','fa_cut','fa_throw','fa_hurt','fa_help','fa_warp','fa_fake','fa_find','fa_gate']);
function frame(){let n=0;do{hand();CLIP.step();if(F.live){const r=F.live.next();if(r.done)F.live=null}}while(CLIP.cut&&++n<3000)}
function next(){F.n++;try{frame()}catch(e){if(!F.err)console.error(e);F.err=e.message;F.live=null;window.AI=null;CLIP.watch=null}}
window.Film={begin,next,opt,F,C,kept,load(k){kept=Object.assign({all:{},c:{}},k)},db,ready:null};
/* ================= the picture: everything that is painted on the stage, from the back to the front ================= */
let stack=[],stackT=0;
function layers(){if(--stackT>0)return stack;stackT=12;const B=document.body,top=e=>{while(e.parentElement&&e.parentElement!==B)e=e.parentElement;return e},A=[];let i=0;for(const e of B.querySelectorAll('canvas')){i++;if(e.id==='cur'||!e.width)continue;let q=e,ok=true;for(;q&&q!==B;q=q.parentElement){const s=getComputedStyle(q);if(s.display==='none'||s.visibility==='hidden'){ok=false;break}}if(!ok)continue;const s=getComputedStyle(top(e));A.push({e,z:+s.zIndex||0,i})}return stack=A.sort((a,b)=>a.z-b.z||a.i-b.i)}
function paint(g,w,h){const k=w/CLIP.box[0];g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=getComputedStyle(document.body).backgroundColor;g.fillRect(0,0,w,h);const o=document.body.getBoundingClientRect();for(const{e}of layers()){const r=e.getBoundingClientRect();if(r.width<2)continue;const a=+getComputedStyle(e).opacity;if(a<.01)continue;g.globalAlpha=a;g.imageSmoothingEnabled=getComputedStyle(e).imageRendering!=='pixelated';g.drawImage(e,(r.x-o.x)*k,(r.y-o.y)*k,r.width*k,r.height*k)}
  const c=document.getElementById('cur');if(c&&c.width&&+c.style.opacity>.01){const r=c.getBoundingClientRect();g.globalAlpha=+c.style.opacity;g.imageSmoothingEnabled=true;g.drawImage(c,(r.x-o.x)*k,(r.y-o.y)*k,r.width*k,r.height*k)}g.globalAlpha=1}
/* ================= the film writer ================= */
const LAP=.3; // the end melts into the beginning, so that it goes round without a jump
const CODECS=[['avc1.640028','avc'],['avc1.4d0028','avc'],['avc1.42e028','avc'],['avc1.640033','avc'],['vp09.00.40.08','vp9'],['av01.0.08M.08','av1']];
async function codec(w,h,fps,rate){if(!window.VideoEncoder)return null;for(const[c,k]of CODECS){const q={codec:c,width:w,height:h,bitrate:rate,framerate:fps,...k==='avc'?{avc:{format:'avc'}}:{}};try{if((await VideoEncoder.isConfigSupported(q)).supported)return{q,k}}catch{}}return null}
async function shoot(id,{w=960,fps=60,tell,stop}={}){const[bw,bh]=(C[id].box||[720,480]),h=Math.round(w*bh/bw/2)*2,rate=Math.round(w*h*fps*(C[id].heavy?.16:.1)),k=await codec(w,h,fps,rate);if(!k)throw Error('เบราว์เซอร์นี้เขียนไฟล์วิดีโอไม่ได้ ลองอัปเดตเป็นรุ่นใหม่');
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d',{alpha:false});let bad=null;const M=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:k.k,width:w,height:h,frameRate:fps},fastStart:'in-memory'}),E=new VideoEncoder({output:(c,m)=>M.addVideoChunk(c,m),error:e=>bad=e});E.configure(k.q);
  const old=CLIP.dpr;F.hold=true;begin(id);fitBox(w/bw);if(F.err)throw Error(F.err);const per=60/fps,N=Math.round(F.total/per),L=Math.min(Math.round(LAP*fps),N>>2),head=[];let shot=null;
  for(let i=0;i<N;i++){for(let j=0;j<per;j++)next();paint(g,w,h);if(i<L)head.push(await createImageBitmap(cv));else{const u=i-(N-L);if(u>=0){g.globalAlpha=(u+1)/(L+1);g.drawImage(head[u],0,0);g.globalAlpha=1;head[u].close()}if(i===L)shot=await new Promise(r=>cv.toBlob(r,'image/jpeg',.86));const v=new VideoFrame(cv,{timestamp:Math.round((i-L)*1e6/fps),duration:Math.round(1e6/fps)});E.encode(v,{keyFrame:(i-L)%(fps*2)===0});v.close()}
    while(E.encodeQueueSize>6)await new Promise(r=>real.later(r,4));if(i%4===0){tell?.(i/N);await new Promise(r=>real.later(r,0))}if(bad)throw bad;if(stop?.()){E.close();F.hold=false;fitBox(old);return null}}
  await E.flush();M.finalize();E.close();F.hold=false;fitBox(old);return{film:new Blob([M.target.buffer],{type:'video/mp4'}),shot,w,h,fps,codec:k.k}}
/* several files in one: a plain zip, nothing pressed */
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0});
async function zip(files){const out=[],dir=[];let at=0;for(const[name,blob]of files){const d=new Uint8Array(await blob.arrayBuffer()),n=new TextEncoder().encode(name);let c=~0;for(const b of d)c=CRC[(c^b)&255]^c>>>8;c=~c>>>0;const head=(sig,more)=>{const v=new DataView(new ArrayBuffer(more?46:30));let o=0;const u4=x=>{v.setUint32(o,x,true);o+=4},u2=x=>{v.setUint16(o,x,true);o+=2};u4(sig);if(more)u2(20);u2(20);u2(0x800);u2(0);u2(0);u2(33);u4(c);u4(d.length);u4(d.length);u2(n.length);u2(0);if(more){u2(0);u2(0);u2(0);u4(0);u4(at)}return new Uint8Array(v.buffer)};dir.push(head(0x02014b50,1),n);const a=head(0x04034b50);out.push(a,n,d);at+=a.length+n.length+d.length}
  const size=dir.reduce((m,a)=>m+a.length,0),v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,size,true);v.setUint32(16,at,true);return new Blob([...out,...dir,v.buffer],{type:'application/zip'})}
Object.assign(Film,{paint,shoot,zip});

/* ================= the room itself ================= */
const css=document.createElement('style');css.textContent=`html.stu{background:#1d1436!important;--y:#ffd23f;--i:#f6efff;--p:#2c2150;--q:#3a2c68}
html.stu body{position:fixed;border-radius:22px;z-index:1;pointer-events:none!important;outline:2px solid #ffffff26}html.stu.hands body{pointer-events:auto!important}html.stu.hands body #c{cursor:none}
html.stu :is(#home,#hud,#hint,#np,#set,#shop,#tip,#svt,#fps,#pow,#core,#ins,#intro,#svp){display:none!important}html.stu:not(.page) #res{display:none!important}
html.bare body{border-radius:0}
#stu{position:fixed;inset:0;display:grid;grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr);gap:10px;padding:calc(10px + env(safe-area-inset-top)) 12px 0;color:var(--i);font:16px/1.45 Fredoka,Mitr,system-ui,sans-serif;box-sizing:border-box}
#stu *{box-sizing:border-box;min-width:0}#stu button{font:inherit;color:inherit;border:0;background:var(--p);border-radius:22px;min-height:44px;padding:0 16px;cursor:pointer;transition:transform .18s cubic-bezier(.3,1.6,.5,1),background-color .2s}#stu button:active{transform:scale(.94)}#stu button:disabled{opacity:.4}
#stu :focus-visible{outline:3px solid var(--y);outline-offset:2px}
#stu header{display:flex;align-items:center;gap:10px}#stu h1{font-size:22px;line-height:1.1;margin:0;flex:1;font-weight:600}
#stu .ico{width:44px;padding:0;display:grid;place-items:center;flex:none}#stu svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#stu .stg{aspect-ratio:3/2;width:100%;max-height:46vh;margin:auto;border-radius:22px;background:#140d28}
#stu .trn{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;gap:8px;align-items:center}#stu .trn .ico.go{background:var(--y);color:#1d1436}
#stu .ln{position:relative;height:44px;touch-action:none;cursor:pointer}#stu .ln i{position:absolute;left:0;right:0;top:18px;height:8px;border-radius:8px;background:var(--q)}#stu .ln b{position:absolute;top:12px;height:20px;border-radius:7px;background:var(--y);opacity:.55;min-width:5px}#stu .ln u{position:absolute;top:8px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#fff;box-shadow:0 2px 8px #0006}
#stu .tm{font-variant-numeric:tabular-nums;font-size:14px;min-width:66px;text-align:right}
#stu .pn{display:flex;flex-direction:column;gap:10px;min-height:0}#stu .tb{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;background:var(--p);border-radius:24px;padding:4px}#stu .tb button{background:none;min-height:40px;padding:0 4px;font-size:15px}#stu .tb [aria-selected=true]{background:var(--y);color:#1d1436;font-weight:600}
#stu .bd{overflow-y:auto;flex:1;min-height:0;padding:2px 2px calc(28px + env(safe-area-inset-bottom));overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#stu h2{font-size:15px;font-weight:600;margin:16px 4px 8px}#stu h2:first-child{margin-top:4px}#stu p{margin:6px 4px;font-size:14px;opacity:.82}
#stu .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:10px}#stu .cl{padding:0 0 9px;text-align:left;border-radius:18px;overflow:hidden;display:block;position:relative;min-height:0}#stu .cl img{width:100%;aspect-ratio:3/2;object-fit:cover;display:block;background:#140d28}#stu .cl span{display:block;padding:7px 10px 0;font-size:14px;line-height:1.3}#stu .cl[aria-current=true]{background:var(--y);color:#1d1436}#stu .cl em{position:absolute;right:7px;top:7px;background:var(--y);color:#1d1436;border-radius:10px;font-style:normal;font-size:12px;padding:1px 8px;font-weight:600}
#stu .rw{display:flex;flex-wrap:wrap;gap:8px}#stu .rw button{padding:0 14px}#stu [aria-pressed=true]{background:var(--y)!important;color:#1d1436!important}#stu .sw{width:44px;padding:0;border-radius:50%!important;border:3px solid var(--q)!important}#stu .sw[aria-pressed=true]{border-color:#fff!important;background:var(--c)!important}
#stu .bl{width:62px;height:62px;padding:0!important;border-radius:20px!important}#stu .bl canvas{width:46px;height:46px;display:block;margin:auto}
#stu label.sl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:8px 4px;font-size:15px}#stu label.sl input{grid-column:1/3;width:100%;height:30px;accent-color:#ffd23f}
#stu .box{background:var(--p);border-radius:22px;padding:12px;margin:8px 0}#stu .box p:first-child{margin-top:0}#stu .big{width:100%;background:var(--y)!important;color:#1d1436!important;font-weight:600;min-height:52px!important;font-size:17px!important}
#stu .bar{height:10px;border-radius:9px;background:var(--q);overflow:hidden;margin:10px 4px}#stu .bar i{display:block;height:100%;width:0;background:var(--y)}
#stu .pal{width:64px;height:44px;padding:0!important;overflow:hidden;display:grid!important;grid-template-columns:repeat(4,1fr);border:3px solid transparent!important}#stu .pal i{height:100%}#stu .pal[aria-pressed=true]{border-color:#fff!important}
#stu .say{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translate(-50%,90px);background:#fff;color:#1d1436;border-radius:22px;padding:11px 18px;font-size:15px;transition:transform .45s cubic-bezier(.3,1.5,.5,1);z-index:5;max-width:calc(100vw - 32px)}#stu .say.in{transform:translate(-50%,0)}
#stu input[type=number],#stu select{font:inherit;color:inherit;background:var(--q);border:0;border-radius:16px;min-height:44px;padding:0 12px;width:100%}#stu input[type=color]{width:44px;height:44px;border:0;padding:0;border-radius:50%;background:none}
#stu.wide{grid-template:auto minmax(0,1fr) auto/minmax(240px,300px) minmax(0,1fr) minmax(280px,340px);padding-bottom:14px;column-gap:16px}
#stu.wide header{grid-column:1/4}
#stu.wide .ls{grid-row:2/4;grid-column:1;display:flex!important}
#stu.wide .stg{grid-column:2;grid-row:2;max-height:100%;align-self:center}
#stu.wide .trn{grid-column:2;grid-row:3}
#stu.wide .pn.ed{grid-row:2/4;grid-column:3}
#stu.wide .tb .tcl{display:none}
#stu:not(.wide) .pn.ls{display:none}`;
document.head.append(css);root.classList.add('stu');if(BARE)root.classList.add('bare');
const WIDE=()=>innerWidth>=900;let U=null,playing=false,tab='set',acc=0,lastT=0,scope='c',busy=null;
const ic={play:'<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',stop:'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="M6 5v14M19 5L9 12l10 7z"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',hand:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="currentColor"/></svg>'};
const el=(t,o={},...k)=>{const e=document.createElement(t);for(const n in o){if(n==='html')e.innerHTML=o[n];else if(n.startsWith('on'))e[n]=o[n];else if(n==='text')e.textContent=o[n];else if(o[n]!==undefined&&o[n]!==null)e.setAttribute(n,o[n])}e.append(...k.filter(Boolean));return e};
const names={};for(const p of BOOKDATA.P){if(p.v)names[p.v]=names[p.v]||{t:p.t[0],s:p.s??0};if(p.v2)names[p.v2]=names[p.v2]||{t:p.t[0]+' (2)',s:p.s??0};for(const r of p.rooms||[])names['pz_'+r]=names['pz_'+r]||{t:p.t[0],s:p.s??0}}
const nm=id=>names[id]?.t||id;
function place(){if(!U)return;const r=U.stg.getBoundingClientRect(),q=View.u,x=r.x*q,y=r.y*q,w=r.width*q,h=r.height*q,[bw,bh]=CLIP.box,u=Math.min(w/bw,h/bh);if(!(u>0))return;CLIP.u=u;View.check();const b=document.body.style;b.left=x+(w-bw*u)/2+'px';b.top=y+(h-bh*u)/2+'px';b.borderRadius=22/u+'px'}
let sayT=0;const say=s=>{U.say.textContent=s;U.say.classList.add('in');real.stop(sayT);sayT=real.later(()=>U.say.classList.remove('in'),2600)};
function bar(){const n=cl(F.n/F.total,0,1);U.u.style.left=n*100+'%';U.tm.textContent=(F.n/60).toFixed(1)+' / '+(F.total/60).toFixed(1);for(let i=0;i<F.marks.length;i++){let b=U.b[i];if(!b)U.ln.insertBefore(b=U.b[i]=el('b'),U.u);const[a,z]=F.marks[i];b.style.left=a/F.total*100+'%';b.style.width=(z-a)/F.total*100+'%';b.hidden=false}for(let i=F.marks.length;i<U.b.length;i++)U.b[i].hidden=true}
const face=()=>{U.go.innerHTML=playing?ic.stop:ic.play;U.go.setAttribute('aria-label',playing?'หยุด':'เล่น')};
const play=v=>{playing=v;acc=0;face()};
function open(id,then){F.hold=false;dress(opt(id).cur).catch(()=>say('โหลดเคอร์เซอร์ไม่ได้')).then(()=>{begin(id);if(F.err)say(F.err);bar();draw();then?then():play(true)})}
const again=()=>open(F.id);
/* to a moment: forwards it is run through, small and quick; backwards it starts from the beginning */
async function seek(n){n=cl(n,0,F.total);const was=playing;play(false);F.hold=true;const d=outD();if(n<F.n){F.low=1;begin(F.id);F.low=0}fitBox(.25);while(F.n<n-2){const t=real.now();while(F.n<n-2&&real.now()-t<14)next();bar();await new Promise(r=>real.raf(r))}fitBox(d);while(F.n<n)next();bar();F.hold=false;if(was)play(true)}
function loop(now){real.raf(loop);const dt=Math.min(.1,(now-lastT)/1000);lastT=now;if(F.hold||!playing||busy)return;acc+=dt;let k=0;while(acc>1/120&&k<4){acc-=1/60;k++;next();if(log){if(F.n>=F.total)return finish()}else if(F.n>=F.total){const e=F.o.tape?.end;if(e&&!F.told&&Math.hypot(G.ball.x-e[0],G.ball.y-e[1])>60){F.told=F.id;say('ด่านเปลี่ยนไปจากตอนอัด ลองเล่นแล้วอัดใหม่')}begin(F.id);break}}if(acc>.05)acc=0;if(k)bar()}
/* ---------- playing it oneself ---------- */
function record(){const o=opt(F.id);delete o.tape;play(false);begin(F.id,o);CLIP.bot=0;window.AI=null;CLIP.watch=null;gest=null;G.aim=null;log=[];CLIP.letGo=a=>log&&log.push(a?[nDrive,'r',+a.dx.toFixed(5),+a.dy.toFixed(5),+a.p.toFixed(5),+(a.v||0).toFixed(2)]:[nDrive,'x']);Cursor.puppet(null);CLIP.hands=1;root.classList.add('hands');say('ลากบนจอได้เลย กำลังอัด');play(true);draw()}
function finish(save=true){const ev=log;log=null;CLIP.hands=0;root.classList.remove('hands');play(false);if(save&&ev&&ev.length){set('tape',{ev,end:[Math.round(G.ball.x),Math.round(G.ball.y)]},'c');say('เก็บรีเพย์แล้ว')}again()}
/* ---------- changes ---------- */
function set(k,v,sc=scope){const o=sc==='all'?kept.all:kept.c[F.id]||(kept.c[F.id]={});if(v===undefined)delete o[k];else o[k]=v;if(sc==='all')for(const c of Object.values(kept.c))if(k!=='sec'&&k!=='seed')delete c[k];if(!Object.keys(kept.c[F.id]||{1:1}).length)delete kept.c[F.id];keep()}
const change=(k,v)=>{set(k,v);again()};
const group=(t,...k)=>[el('h2',{text:t}),...k];
const btn=(t,f,on)=>el('button',{text:t,onclick:f,'aria-pressed':on===undefined?undefined:String(on)});
const slide=(t,k,a,b,s,show)=>{const v=opt(F.id)[k]??(k==='sec'?C[F.id].sec:k==='from'?0:1),o=el('output',{text:show(v)}),i=el('input',{type:'range',min:a,max:b,step:s,value:v});i.oninput=()=>o.textContent=show(+i.value);i.onchange=()=>change(k,+i.value);return el('label',{class:'sl'},el('span',{text:t}),o,i)};
const file=(accept,multi,f)=>{const i=el('input',{type:'file',accept,multiple:multi?'':undefined});i.onchange=()=>i.files.length&&f([...i.files]);i.click()};
async function takeCursor(L){try{const by=r=>L.find(f=>r.test(f.name)),a=by(/anim/i),s=by(/sprite.*\.json$|spritemap.*\.json$/i),p=by(/points/i),i=by(/\.png$/i);if(!a||!s||!i)return say('ต้องเลือก Animation.json, spritemap1.json และ spritemap1.png พร้อมกัน');const J=async f=>JSON.parse((await f.text()).replace(/^\uFEFF/,'')),o={A:await J(a),S:await J(s),P:p?await J(p):await fetch('cursor/points.json').then(r=>r.json()),img:i};await Cursor.dress(o.A,o.S,o.P,URL.createObjectURL(i));await db.put('a','cursor',o);dressed='own';change('cur','own');say('เปลี่ยนเคอร์เซอร์แล้ว')}catch(e){console.error(e);say('ไฟล์นี้อ่านไม่ได้ ใช้ Export Texture Atlas จาก Animate')}}
/* ---------- the pages on the right ---------- */
const PAGE={
set(){const o=opt(F.id),sw=el('div',{class:'rw'},btn('เฉพาะคลิปนี้',()=>{scope='c';draw()},scope==='c'),btn('ทุกคลิป',()=>{scope='all';draw()},scope==='all'));
  const balls=el('div',{class:'rw'},...Skins.S.filter(q=>q.id!=='own'||ownPic).map(q=>{const c=el('canvas',{width:92,height:92});ballPic(c,q);return el('button',{class:'bl','aria-label':q.n,'aria-pressed':String(o.skin===q.id),onclick:()=>change('skin',q.id)},c)}),btn('ใส่รูปเอง',()=>file('image/*',0,async([f])=>{try{await ownBall(f);await db.put('a','ball',f);change('skin','own')}catch{say('รูปนี้เปิดไม่ได้')}})));
  const col=el('input',{type:'color',value:o.tint||'#ffd23f','aria-label':'สีลูกบอล'});col.onchange=()=>change('tint',col.value);
  const pals=[...new Map(LV.map(l=>[l.c.join(),l.c])).values()].slice(0,24);
  return[el('div',{class:'box'},el('p',{text:'สิ่งที่แก้จะใช้กับ'}),sw),
  ...group('ลูกบอล',balls),...group('สีลูกบอล',el('div',{class:'rw'},btn('สีเดิม',()=>change('tint',''),!o.tint),col)),
  ...group('หาง',el('div',{class:'rw'},...Skins.T.map(q=>btn(q.n,()=>change('trail',q.id),o.trail===q.id)))),
  ...group('เคอร์เซอร์',el('div',{class:'rw'},btn('ของเกมตอนนี้',()=>change('cur','mine'),o.cur==='mine'),dressed==='own'||hasOwn?btn('ชุดที่ใส่เอง',()=>change('cur','own'),o.cur==='own'):null,btn('ซ่อน',()=>change('cur','none'),o.cur==='none'),btn('ใส่ชุดใหม่',()=>file('.json,.png,image/png,application/json',1,takeCursor))),el('p',{text:'ชุดใหม่: เลือก Animation.json, spritemap1.json, spritemap1.png พร้อมกัน'}),slide('ขนาดเคอร์เซอร์','hand',.6,1.6,.05,v=>Math.round(v*100)+'%')),
  ...group('สีฉาก',el('div',{class:'rw'},btn('ตามด่าน',()=>change('pal',undefined),!o.pal),...pals.map(c=>el('button',{class:'pal','aria-label':'ชุดสี '+c[0],'aria-pressed':String(o.pal?.join()===c.join()),onclick:()=>change('pal',c)},...[c[0],c[1],c[2],c[3]||'#ff5468'].map(v=>{const i=el('i');i.style.background=v;return i})))))]},
time(){const o=opt(F.id),c=C[F.id],L=c.any?LV.slice(0,36).map((l,i)=>[i,l]).filter(([,l])=>!l.eye):LV.slice(0,36).map((l,i)=>[i,l]).filter(([,l])=>!l.eye),own=!!o.tape;
  const sel=el('select',{'aria-label':'ด่าน'},el('option',{value:'',text:'เลือกให้เอง'}),...L.map(([i,l])=>el('option',{value:i,text:(i+1)+'. '+l.name})));sel.value=o.lv??'';sel.onchange=()=>{set('lv',sel.value===''?undefined:+sel.value,'c');again()};
  return[slide('ความยาว','sec',1.5,16,.1,v=>v.toFixed(1)+' วินาที'),slide('ตัดช่วงต้นออก','from',0,5,.1,v=>v.toFixed(1)+' วินาที'),slide('ซูม','zoom',.6,1.6,.05,v=>Math.round(v*100)+'%'),
  ...(c.any||c.lv!==undefined?group('ด่านที่ใช้ถ่าย',sel):[]),
  ...group('คนเล่น',el('div',{class:'rw'},btn('เทคใหม่',()=>{set('seed',1+Math.random()*9999|0,'c');again()}),btn(log?'หยุดอัด':'เล่นเอง อัดเลย',()=>log?finish():record(),!!log),own?btn('ลบที่อัดเอง',()=>{set('tape',undefined,'c');again()}):null),el('p',{text:own?'คลิปนี้ใช้รีเพย์ที่อัดเอง':'เทคใหม่ = ให้บอทเล่นอีกแบบ ถ้ายังไม่ถูกใจ เล่นเองแล้วอัดได้'})),
  ...group('ภาษาในภาพ',el('div',{class:'rw'},btn('ไทย',()=>change('lang','th'),o.lang==='th'),btn('English',()=>change('lang','en'),o.lang==='en'))),
  ...(kept.c[F.id]?group('คืนค่า',btn('คืนคลิปนี้เป็นแบบเดิม',()=>{delete kept.c[F.id];keep();again()})):[])]},
out(){const n=Object.keys(kept.c).filter(i=>C[i]).length,ids=Object.keys(kept.all).length?Object.keys(C):Object.keys(kept.c).filter(i=>C[i]),Q=[[720,'720'],[960,'960'],[1440,'1440'],[1920,'1920']];
  const pb=el('div',{class:'bar'},el('i')),msg=el('p',{text:'',role:'status'});
  const run=async list=>{if(busy)return;play(false);busy={stop:false};draw2();const files=[];try{for(const[i,id]of list.entries()){await dress(opt(id).cur);const r=await shoot(id,{w:out.w,fps:out.fps,tell:u=>{pb.firstChild.style.width=(i+u)/list.length*100+'%';msg.textContent=`${list.length>1?`${i+1}/${list.length} `:''}${nm(id)}`},stop:()=>busy.stop});if(!r)break;files.push([id,r]);last=null}}catch(e){console.error(e);say(e.message)}
    const stop=busy.stop;busy=null;const id=F.id;F.hold=false;if(files.length&&!stop){const r=files[0][1];last={name:files.length>1?'book-clips.zip':files[0][0]+'.mp4',blob:files.length>1?await zip(files.flatMap(([id,r])=>[[`book/${id}.mp4`,r.film],[`book/${id}.jpg`,r.shot]])):r.film,files,info:`${r.w}×${r.h} ${r.fps} fps`};say('เรนเดอร์เสร็จแล้ว')}begin(id);bar2();bar();draw()};
  const bar2=()=>pb.firstChild.style.width='0';const draw2=()=>{go.textContent='หยุด';go.onclick=()=>{busy.stop=true}};
  const go=el('button',{class:'big',text:'แปลงคลิปนี้เป็นวิดีโอ',onclick:()=>run([F.id])});
  return[...group('ขนาดภาพ',el('div',{class:'rw'},...Q.map(([w,t])=>btn(t,()=>{out.w=w;draw()},out.w===w)))),...group('ความลื่น',el('div',{class:'rw'},...[30,60].map(f=>btn(f+' fps',()=>{out.fps=f;draw()},out.fps===f)))),
  el('div',{class:'box'},go,pb,msg,C[F.id].page?el('p',{text:'คลิปนี้มีหน้าต่างของเว็บอยู่ในภาพ วิดีโอจากหน้านี้จะไม่ติดส่วนนั้น'}):null),
  last?el('div',{class:'box'},el('p',{text:`${last.name}  ${last.info}  ${(last.blob.size/1048576).toFixed(1)} MB`}),el('div',{class:'rw'},btn('บันทึกไฟล์',()=>give(last.name,last.blob)),btn('ใช้ในคู่มือเครื่องนี้',async()=>{try{for(const[id,r]of last.files)await db.put('films',id,r.film);say('คู่มือบนเครื่องนี้ใช้คลิปใหม่แล้ว')}catch{say('เครื่องนี้เก็บไฟล์ไม่ได้')}}))):null,
  ...group('หลายคลิปพร้อมกัน',el('div',{class:'rw'},(()=>{const b=btn(`แปลง ${ids.length} คลิปที่แก้ไว้`,()=>run(ids));b.disabled=!ids.length;return b})()),el('p',{text:'ได้เป็น zip ชื่อไฟล์ตรงกับโฟลเดอร์ book อัปทับใน GitHub ได้เลย'})),
  ...group('งานที่แก้ไว้',el('div',{class:'rw'},btn('บันทึกเป็นไฟล์',()=>give('studio-edits.json',new Blob([JSON.stringify(kept)],{type:'application/json'}))),btn('เปิดไฟล์',()=>file('.json,application/json',0,async([f])=>{try{const k=JSON.parse(await f.text());if(!k||typeof k.c!=='object')throw 0;kept={all:k.all||{},c:k.c};keep();again();say('เปิดงานแล้ว')}catch{say('ไฟล์นี้ไม่ใช่งานของห้องตัดคลิป')}})),btn('คลิปคู่มือกลับเป็นเดิม',async()=>{for(const k of await db.keys('films'))await db.del('films',k);say('คู่มือกลับมาใช้คลิปของเกมแล้ว')})))]},
clips(){return listing()}};
let last=null,hasOwn=false;const out={w:960,fps:60};
async function give(name,blob){let d=null;try{d=window.claude&&claude.use?await Promise.race([claude.use('downloads'),new Promise(r=>real.later(()=>r(null),6000))]):null}catch{}
  if(d){try{await d.save({filename:name,data:blob});say('บันทึกแล้ว')}catch{say('ยังไม่ได้บันทึก')}return}
  const f=new File([blob],name,{type:blob.type});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=el('a',{href:URL.createObjectURL(blob),download:name});document.body.append(a);a.click();a.remove();say('กำลังบันทึกไฟล์')}
function ballPic(c,q){const g=c.getContext('2d');g.save();g.translate(46,46);g.scale(38,38);g.beginPath();g.arc(0,0,1,0,7);g.clip();if(q.id==='glitch'){g.fillStyle='#000';g.fillRect(-1,-1,2,2);g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,.62,.34,0,0,7);g.fill();g.fillStyle='#000';g.beginPath();g.arc(0,0,.24,0,7);g.fill()}else if(q.d)try{q.d(g,{t:1,look:[0,0],aim:false,beat:0,spin:0,face:undefined,px:[]})}catch{g.fillStyle=q.k;g.fillRect(-1,-1,2,2)}else{g.fillStyle=q.k;g.fillRect(-1,-1,2,2)}g.restore()}
function listing(){const out=[];BOOKDATA.SEC.forEach((s,i)=>{const ids=Object.keys(C).filter(id=>(names[id]?.s??0)===i);if(!ids.length)return;out.push(el('h2',{text:s.t[0]}),el('div',{class:'gr'},...ids.map(id=>el('button',{class:'cl','data-id':id,'aria-current':String(id===F.id),onclick:()=>{open(id);if(!WIDE())tab='set',draw()}},el('img',{src:`book/${id}.jpg`,loading:'lazy',alt:''}),el('span',{text:nm(id)}),kept.c[id]?el('em',{text:'แก้แล้ว'}):null))))});return out}
function draw(){if(!U)return;const wide=WIDE();if(wide&&tab==='clips')tab='set';for(const b of U.tb.children)b.setAttribute('aria-selected',String(b.dataset.t===tab));const y=U.bd.dataset.t===tab?U.bd.scrollTop:0;U.bd.replaceChildren(...PAGE[tab]().filter(Boolean));U.bd.dataset.t=tab;U.bd.scrollTop=y;if(wide){if(!U.ls.firstChild.childElementCount)U.ls.firstChild.replaceChildren(...listing());for(const b of U.ls.querySelectorAll('.cl')){b.setAttribute('aria-current',String(b.dataset.id===F.id));const m=!!kept.c[b.dataset.id],e=b.querySelector('em');if(m&&!e)b.append(el('em',{text:'แก้แล้ว'}));if(!m&&e)e.remove()}}U.h.textContent=nm(F.id)}
function room(){U={b:[]};const q=(k,e)=>U[k]=e;
  const s=el('div',{id:'stu'},el('header',{},q('h',el('h1',{text:'ห้องตัดคลิป'})),el('button',{class:'ico','aria-label':'ออกไปที่เกม',html:ic.x,onclick:()=>{try{sessionStorage.removeItem('zz.studio')}catch{}if(location.hash)location.hash='';location.reload()}})),
    el('div',{class:'pn ls'},el('div',{class:'bd'})),q('stg',el('div',{class:'stg'})),
    el('div',{class:'trn'},el('button',{class:'ico','aria-label':'กลับไปต้นคลิป',html:ic.back,onclick:()=>{const w=playing;begin(F.id);bar();play(w)}}),q('go',el('button',{class:'ico go',onclick:()=>{if(log)return finish();play(!playing)}})),q('ln',el('div',{class:'ln',role:'slider',tabindex:0,'aria-label':'เวลา'},el('i'),q('u',el('u')))),q('tm',el('span',{class:'tm'}))),
    el('div',{class:'pn ed'},q('tb',el('div',{class:'tb',role:'tablist'},...[['clips','คลิป'],['set','ของในฉาก'],['time','จังหวะ'],['out','ไฟล์']].map(([t,n])=>el('button',{role:'tab',class:t==='clips'?'tcl':'', 'data-t':t,text:n,onclick:()=>{tab=t;draw()}})))),q('bd',el('div',{class:'bd'}))),q('say',el('div',{class:'say',role:'status'})));
  U.ls=s.querySelector('.ls');s.classList.toggle('wide',WIDE());root.append(s);face();let drag=false;const at=e=>{const r=U.ln.getBoundingClientRect(),n=cl((e.clientX-r.x)/r.width,0,1);U.u.style.left=n*100+'%';return n};U.ln.onpointerdown=e=>{if(busy||log)return;drag=true;U.ln.setPointerCapture(e.pointerId);at(e)};U.ln.onpointermove=e=>drag&&at(e);U.ln.onpointerup=e=>{if(!drag)return;drag=false;seek(Math.round(at(e)*F.total))};
  CLIP.key=e=>{if(/^(INPUT|SELECT|BUTTON)$/.test(document.activeElement?.tagName)&&e.key===' ')return;if(e.key===' '){e.preventDefault();play(!playing)}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(document.activeElement?.tagName!=='INPUT')seek(F.n+(e.key==='ArrowRight'?30:-30))}};
  let w=0;const fitAll=()=>{if(w===innerWidth+'x'+innerHeight)return;w=innerWidth+'x'+innerHeight;document.getElementById('stu').classList.toggle('wide',WIDE());place();if(F.id&&!busy){fitBox(outD());draw()}};real.every(fitAll,300);tab=!WIDE()?'clips':'set'}
/* ================= begin ================= */
Film.ready=(async()=>{for(let i=0;i<200&&!Cursor.ready;i++)await new Promise(r=>real.later(r,50));await Promise.all(['600 20px Fredoka','600 20px Mitr'].map(f=>document.fonts.load(f,'Aก').catch(()=>0)));
  const b=await db.get('a','ball');if(b)await ownBall(b).catch(()=>0);hasOwn=!!await db.get('a','cursor');CLIP.hold();if(BARE)return true;document.getElementById('home').hidden=true;room();lastT=real.now();real.raf(loop);open('aim',()=>{play(true);tab=!WIDE()?'clips':'set';draw()});return true})();
})();
