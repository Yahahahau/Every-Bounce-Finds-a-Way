/* Conversations. The maze holds its breath, the camera goes to Blue, and the words come one by one. Tap to go on, or skip it all. */
const Talk=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=id=>document.getElementById(id),box=document.createElement('section');box.id='talk';box.hidden=true;
box.innerHTML='<canvas class="bg" aria-hidden="true"></canvas><canvas class="fc" width="48" height="46" aria-hidden="true"></canvas><canvas class="me" width="176" height="176" aria-hidden="true"></canvas><div class="bd"><b></b><p aria-live="polite"></p></div><div class="ask"></div><button class="skp"></button><i class="nx"></i>';document.body.append(box);
const face=box.querySelector('.fc'),fg=face.getContext('2d'),bd=box.querySelector('.bd'),who=box.querySelector('b'),txt=box.querySelector('p'),ask=box.querySelector('.ask'),skp=box.querySelector('.skp');Drop.attach(box.firstChild);
/* words, also for Thai, which has no spaces between them */
const seg=self.Intl&&Intl.Segmenter?new Intl.Segmenter(['th','en'],{granularity:'word'}):null,cut=s=>{const a=seg?[...seg.segment(s)].map(q=>q.segment):s.split(/(?<= )/),o=[];for(const w of a)/^[\s!?.,…]+$/.test(w)&&o.length?o[o.length-1]+=w:o.push(w);return o};
let lift=0,sc=1,words=[],scr=null,ball=null,closing=0;
let env=null,on=false,S=[],i=-1,t=0,shown=0,full='',done=null,tick=0,acc=0,pose='idle',spot=null,gift=0,cards=0,deck=0,fc=null,toast=0;
const say=k=>env.say(k),cl2=(v,a,b)=>Math.max(a,Math.min(b,v));
/* the meeting under the eye. w: who, p: pose, ask: replies, fx: something happens.
   He says his name only the very first time the two of you ever talk: after that he knows you. */
const MEET=known=>[
  {p:'pop',m:'shock',s:'เฮ้! ทางนี้! อย่าเพิ่งขยับ มันกำลังหานายอยู่'},
  {p:'look',m:'curious',m2:['fear','hope'],s:known?'นายอีกแล้ว ดีเลย! คราวนี้เรื่องใหญ่กว่าเดิมนะ':'ฉันชื่อ Blue อยู่ในกำแพงพวกนี้มานานแล้ว',ask:['ไอ้ตานั่นมันคืออะไร','เรากำลังจะตายใช่ไหม'],re:['มันชื่อ EyE มันกินด่านทีละด่าน กินเสร็จก็ไม่เหลือแม้แต่ชื่อไฟล์','ถ้ายืนเฉย ๆ ก็ใช่ แต่ฉันมีแผน']},
  {p:'point',m:'worry',s:'มันไม่ได้มาคนเดียว มันทิ้งลูกน้องไว้ดักนายข้างหน้า',fx:'cards'},
  {p:'point2',m:'worry',s:'แล้วยังมีอีกสองตัวที่ร้ายกว่า ตัวหนึ่งบวมจนเต็มทาง อีกตัวคือเงาของนายเอง',fx:'cards2'},
  {w:'eye',p:'scared',m:'terror',s:'เ จ อ แ ล้ ว',fx:'eye'},
  {p:'scared',m:'fear',s:'มันได้ยินเรา! ไม่มีเวลาแล้ว เอามือฉันไป!',fx:'gift'},
  {p:'fight',m:'firm',s:'พุ่งชนพวกมันแรง ๆ แล้วระบบจะลบมันทิ้ง แต่ถ้านายช้า มันจะเล่นงานนายแทน'},
  {p:'fight',m:'brave',s:'ลบติดกัน 3 ตัว จะลบทั้งจอ และทุกครั้งที่ลบ EyE จะถอย'},
  {p:'wave',m:'joy',s:'ไปเลย! อย่าหันกลับมามอง'}];
/* for those who met him before the last two were let loose */
const NEWS=[
  {p:'pop',m:'shock',s:'เดี๋ยวก่อน! EyE ปล่อยลูกน้องตัวใหม่ออกมาอีกสองตัว'},
  {p:'point',m:'curious',s:'จำหน้าไว้นะ ตัวหนึ่งบวมจนเต็มทาง อีกตัวคือเงาของนายเอง',fx:'cards2'},
  {p:'point2',m:'worry',s:'LEAK ให้รีบผ่านตอนมันยังเล็ก หรือรอให้มันพังเอง'},
  {p:'scared',m:'fear',s:'ส่วน LAG เดินตามรอยนายทุกก้าว อย่าหยุดนาน อย่าหันกลับ'},
  {p:'cheer',m:'brave',s:'แต่พุ่งชนแรง ๆ ก็ลบได้เหมือนเดิม ลุยเลย!'}];
/* the first time he sees you with the core */
const CORE=(known,eye)=>[
  {p:'pop',m:'shock',s:'หยุดก่อน! นั่นมัน แกนอมตะ!'},
  !known?{p:'look',m:'curious',s:'ฉันชื่อ Blue อยู่ในกำแพงพวกนี้มานานแล้ว'}:eye?{p:'look',m:'awe',s:'ฉันนึกว่า EyE กินไปหมดแล้ว ก้อนนี้คงซ่อนเก่งมาก'}:{p:'look',m:'awe',s:'ของหายากเลยนะนั่น นายนี่ดวงดีจริง ๆ'},
  {p:'point2',m:'curious',s:'อ่านนี่ก่อน เดี๋ยวฉันถือให้',fx:'card'},
  {p:'scared',m:'worry',s:'จำไว้นะ ตัวที่มันซ่า ๆ อย่าไปแตะเด็ดขาด'},
  {p:'cheer',m:'brave',s:'มีเวลาแค่สิบวิ ไปพังมันให้เกลี้ยงเลย!'}];
const QUICK=['ลูกน้องมันรออยู่ข้างหน้า พุ่งใส่เลย!','ช้าคือตาย เร็วคือลบ','ติดกัน 3 ตัวนะ อย่าลืม!','มันโกรธกว่าเดิมอีก ดีมาก!','ฉันดูต้นทางให้ ลุย!'];
/* k: twelfths since the line began. Hands: [across, up]. He thinks with them */
const sn=(k,p)=>Math.sin(k/p*Math.PI*2),R_=Math.round,glance=(k,s)=>{const q=Math.floor(k/13),v=Act.h1(q,s);return v<.34?-1:v<.68?1:0},lids_=(k,s)=>Act.h1(Math.floor(k/2),s)<.055?'-':'o',beat_=k=>{const a=k%19;return a<2?a/2:a<8?1-.3*((a>>1)&1):a<12?1-(a-8)/4:0};
const hand=(k,s=1,lo=6,hi=15)=>[s*R_(12+2*beat_(k)),R_(lo+(hi-lo)*beat_(k))],br=k=>(k>>3)%4===3?1:0;
const POSES={
  /* out of the ground like a cork, hangs for a moment, comes down on both feet, and has to steady himself before he can wave */
  pop:k=>k<8?[{dy:-14,sq:-1,L:'rest',R:'rest'},{dy:-5,sq:-1,L:[-12,3],R:[12,3]},{dy:4,sq:-1,L:[-13,4],R:[13,4],eye:'O'},{dy:7,sq:-1,L:'hi',R:'hi',eye:'O'},{dy:6,L:[-12,25],R:[12,25],eye:'O'},{dy:1,L:[-13,24],R:[13,24]},{sq:1,L:[-14,3],R:[14,3]},{sq:1,L:[-13,5],R:[13,5]}][k]:k<11?{R:'up',lean:k===8?-1:0}:{R:[R_(12+3*sn(k,5)),R_(21+1.5*Math.abs(sn(k,5)))],eye:k%27<2?'-':'o',lean:sn(k,10)>.3?1:0,sq:k%10<2?1:0},
  look:k=>({lx:k<4?0:glance(k,3),lean:k%40>24&&k%40<36?1:0,eye:lids_(k,5),sq:br(k),R:hand(k),L:k%38>19?hand(k-19,-1,6,12):'rest'}),
  point2:k=>({R:k<3?[9,8+3*k]:[R_(12+sn(k,9)),22+(k%18<2?-3:k%18<4?2:0)],L:hand(k+7,-1,8,13),lx:k%30<16?1:0,ly:k%30<16?1:0,eye:lids_(k,8),lean:k<2?-1:k%18<6?1:0,sq:k%18<2?1:0}),
  cheer:k=>{const i=k%10;return i<2?{sq:1,eye:'^',L:[-13,4],R:[13,4]}:i<7?{sq:-1,dy:[2,5,6,4,1][i-2],eye:'^',L:[-12,23+(i&1)],R:[12,24-(i&1)]}:{sq:i<9?1:0,eye:'^',L:[-14,12],R:[14,12]}},
  point:k=>({R:k<2?[8,9]:[k%16<2?12:16+(k%16===2?1:0),k%16<2?10:12],L:'rest',lx:k%34<22?1:-1,eye:lids_(k,11),lean:k<2?-1:k%16<8?1:0,sq:k%16<2?1:br(k)}),
  /* not a tremble that runs like a clock: it comes in shivers, and between them he looks over his shoulder */
  scared:k=>{const s=k%17<9;return{eye:k%41<2?'-':'O',L:[-11,15+(s&&k&1?1:0)],R:[11,15+(s&&!(k&1)?1:0)],lean:s?k%2:k%34>17?-1:1,lx:s?0:k%34>17?-1:1,ly:k%34>25?1:0,sq:1}},
  give:k=>k<3?{R:[14-k,6+k*3],sq:1,lean:-1,eye:'o'}:k<5?{R:[8,12],L:[-3,13],sq:1,eye:'-',lean:-1}:k<7?{R:'gone',L:[-4,16],sq:-1,dy:2,eye:'x',lean:1}:k<11?{R:'gone',L:[-9,27],eye:'O',lean:1,sq:k===7?1:0}:/* and it is given: his one hand stays out after it, he nods it on its way */{R:'gone',L:k%26<14?[-9,R_(25+sn(k,9))]:[-12,R_(10+sn(k,9))],eye:lids_(k,4),lean:k%26<14?1:0,sq:k%26===14||k%26===15?1:br(k),lx:k%26<14?1:glance(k,6),ly:k%26<14?1:0},
  fight:k=>{const i=k%14;return{R:'gone',eye:'o',L:i<3?[-9,9]:i<5?[-15,20]:i<8?[-13,16]:[-12,R_(12+2*sn(k,7))],dy:i===3?2:0,sq:i<2||i===5?1:i===3?-1:0,lean:i<2?1:i<6?-1:0}},
  wave:k=>({R:'gone',L:[-R_(12+3*sn(k,6)),R_(21+1.5*Math.abs(sn(k,6)))],eye:k%25<18?'^':'o',lean:sn(k,12)>0?-1:0,sq:k%12<2?1:0}),idle:k=>({sq:br(k),eye:lids_(k,2),lx:glance(k,9)})};
/* what his eyes say meanwhile */
const FEEL={look:k=>k%80<46?'calm':'doubt',point:()=>'firm',point2:()=>'sad',scared:()=>'scared',give:k=>k<11?'firm':'teary',fight:()=>'angry',wave:()=>'wink'};
const arms_={};
let pk=0;const setPose=p=>{if(p!==pose){pose=p;pk=0}};
/* smiley speaks for itself: its own model. The mouth never moves, so the whole head says it: a nod on every word, a look aside now and then, and a breath */
const NAME={eye:'EyE',smiley:'smiley',nobody:'nobody'},own_=q=>!!q&&(q.w==='smiley'||q.w==='nobody'),whoIs=q=>{box.classList.toggle('sm',q.w==='smiley');box.classList.toggle('nb',q.w==='nobody');who.textContent=NAME[q.w]||'Blue'};
function portrait(q,real=0){const w=264,h=254;if(face.width!==w){face.width=w;face.height=h}fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,w,h);if(q.w==='nobody'){/* an outline, and two lights that look about */const T=performance.now()/1000;if(nods){dip=1;nods=0}dip*=Math.exp(-real*9);Lamp.nobody(fg,{x:w/2,y:h/2+14+dip*9,s:2.35*(1+.02*Math.sin(T*2)),fray:.9,open:q.face==='shy'?.45:1,smile:q.face==='smile',look:[.5*Math.sin(T*.9),.3*Math.sin(T*.7+1)]},26,T);return}const near=q.face==='grin',T=performance.now()/1000;nod=nod||Smiley.alive();if(nods&&!calm){nod.push(-.55);nod.tip(.9);nods=0}const y=calm?0:.09*Math.sin(T*.9)+.05*Math.sin(T*2.1+1),s=nod.step(real,{...Smiley.FACES[q.face||'kind'],look:near?[.2*Math.sin(T*1.3),.15]:[0,0],q:Smiley.Q.ypr((q.yaw||.32)+y,.05+(calm?0:.035*Math.sin(T*1.4)),calm?0:.05*Math.sin(T*.7))},w/2,h/2+6,96,calm?0:.02*Math.sin(T*2.2));Smiley.draw(fg,w/2+(near&&!calm?Math.sin(T*37)*1.1:0),h/2+6,96,s)}
const tape=new Silk.Tape();let nod=null,nods=0,dip=0;
/* without pixels: his portrait, sixty times a second */function silky(){const p=tape.at(acc);if(!p)return;const w=264,h=254;if(face.width!==w){face.width=w;face.height=h}fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,w,h);fg.save();Silk.draw(fg,132,262,8.2,p,{},'me');fg.restore()}
function paint(){if(own_(S[i])){portrait(S[i],0);return}const o=Blue.flow(Rig.feel({...Blue.POSE,...POSES[pose](pk)},S[i]&&S[i].f||FEEL[pose]&&FEEL[pose](pk),pk%200),arms_);box.classList.toggle('silk',Silk.on);if(Silk.on){tape.push(o);fc=fc||1;silky();return}if(fc===1)fc=null;Blue.render(o,[]);if(!fc){fc=document.createElement('canvas');fc.width=Blue.cv.width;fc.height=Blue.cv.height}const g=fc.getContext('2d');g.clearRect(0,0,fc.width,fc.height);g.drawImage(Blue.cv,0,0);face.width=48;face.height=46;fg.imageSmoothingEnabled=false;
  fg.drawImage(Blue.cv,8,12,32,31,0,0,48,46)}
let own=true;
let cast=null; // {at:()=>[x,y]}: somebody else draws the speaker and says where he is
function start(b,L,cb,script,who_){if(on)return;cast=who_||null;own=!script;on=true;done=cb;S=script||MEET(env.known());env.met();i=-1;t=0;gift=0;cards=0;pose='idle';tape.clear();nod=null;const s=L.segs[0],T0=60;let x=0,y=0;if(s.dy>=0&&(s.dx||s.dy<=0))for(const[a,c]of[[1,0],[-1,0]]){if(L.isOpen(a,2)&&!L.isOpen(a,3)){x=a*82;y=2.5*T0;break}}if(!y){x=84;y=54}spot={x,y,pad:y===54};if(script){const R=(a,c)=>{let d=0;while(d<150&&openAt(L,b.x+a,b.y+d))d+=3;return d};spot={x:84,y:54,pad:true};for(const a of[84,-84,60,-60])if(openAt(L,b.x+a-30,b.y)&&openAt(L,b.x+a+30,b.y)&&openAt(L,b.x+a,b.y-40)){const d=R(a);spot=d<130&&d>20?{x:a,y:d,pad:false}:{x:a,y:54,pad:true};break}}env.hush(true);skp.textContent=say('ข้าม');box.hidden=false;box.className='pre'+(script?' two':'');closing=0;scr=null;lift=0;Drop.pour(null);next()}
function next(){i++;ask.textContent='';Drop.clear();box.style.setProperty('--more','0px');box.classList.remove('wait');if(i>=S.length)return end();const q=S[i];box.classList.toggle('bad',q.w==='eye');whoIs(q);put(q.s);if(own_(q))paint();if(q.p)setPose(q.p);if(q.fx==='cards'||q.fx==='cards2'){cards=.001;deck=q.fx==='cards2'?1:0;env.snd('cards')}else if(q.fx==='eye'){env.hush(false);env.roar()}else if(typeof q.fx==='function')q.fx();else{if(q.fx==='gift'){gift=.001;env.hush(true)}}if(q.fx!=='cards'&&q.fx!=='cards2'&&cards)cards=-Math.abs(Math.min(1,cards))}
const put=s=>{full=say(s);const bad=S[i]&&S[i].w==='eye';words=(bad?full.split(' '):cut(full)).map((w,k)=>{const e=document.createElement('span');e.textContent=w;e.style.setProperty('--r',((k*37)%17-8)+'deg');return e});if(bad){/* his letters come one by one, but a word stays on one line */const G=[];let g=null;words=words.filter(e=>{if(!e.textContent){g=null;return false}if(!g){g=document.createElement('i');G.push(g)}g.append(e);return true});txt.replaceChildren(...G)}else txt.replaceChildren(...words);txt.setAttribute('aria-label',full);shown=calm?words.length:0;t=0;if(calm)words.forEach(e=>e.className='wd');Drop.squash(bad?-34:30)};
function tap(){if(!on||closing||t<.12||Drop.phase==='fall')return;if(shown<words.length){shown=words.length;return}const q=S[i];if(q.ask&&!q.done)return;if(q.fx==='gift'&&gift<1.5)return;if(q.fx==='card'&&!q.done)return;next()}
function end(){if(closing)return;closing=.001;ask.textContent='';Drop.clear();box.className='out';if(own)env.gain();cards=0;const r=box.getBoundingClientRect();Drop.drain(ball?{x:ball[0]-r.left,y:ball[1]-r.top}:null);env.slurp()}
function finish(){closing=0;on=false;box.hidden=true;Drop.off();S.forEach(q=>delete q.done);i=-1;env.hush(false);const d=done;done=null;env.land();d&&d()}
box.onpointerdown=e=>{if(!e.target.closest('button'))tap()};skp.onclick=()=>{if(own)gift=2;end()};
addEventListener('keydown',e=>{if(on&&(e.code==='Space'||e.code==='Enter')&&!e.target.closest?.('button')){e.preventDefault();tap()}else if(on&&e.code==='Escape')skp.onclick()});
/* the reply you choose is drunk by the bubble; the other one falls off */
function pick(b,cb){Drop.clear();const r=bd.getBoundingClientRect();env.slurp();if(calm||!b.animate){cb();return}for(const e of ask.children){const z=e.getBoundingClientRect();e.style.animation='none';if(e===b)e.animate([{transform:'none'},{transform:'scale(1.12,.8)',offset:.25},{transform:`translate(${r.left+r.width/2-z.left-z.width/2}px,${r.top+r.height*.6-z.top}px) scale(.15)`}],{duration:300,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'});else e.animate([{transform:'none',opacity:1},{transform:'translateY(90px) scale(.7,1.3)',opacity:0}],{duration:280,easing:'ease-in',fill:'forwards'})}setTimeout(()=>{if(on&&!closing){Drop.squash(-46);Drop.poke(.68,420);cb()}},290)}
/* a single line that does not stop the game */
function quick(l){if(on)return;S=[l||{p:'fight',s:QUICK[Math.random()*QUICK.length|0]}];i=0;Drop.pour(null,true);box.className='mini';box.hidden=false;put(S[0].s);setPose(S[0].p||'fight');whoIs(S[0]);ask.textContent='';toast=l?3.4+S[0].s.length*.03:3.6;if(l)paint()}
function mood(){if(!on||closing)return null;const q=S[i];if(!q)return null;if(q.fx==='gift')return gift<.42?'fear':gift<1.25?'awe':gift<2.6?'joy':'firm';return q.done&&q.m2?q.m2[q.pick||0]:q.m}
function hide(){if(on)env.hush(false);on=false;toast=0;closing=0;box.hidden=true;Drop.off();i=-1;done=null}
function step(real){
  if(!on&&toast<=0)return;acc+=real*12;let n=0;while(acc>=1){acc--;tick++;pk++;n=1}t+=real;if(gift>0&&on){const g=gift;gift+=real;if(g<.42&&gift>=.42){setPose('give')}if(g<1.25&&gift>=1.25)env.power()}if(cards)cards=cards>0?Math.min(9,cards+real*2.2):Math.min(0,cards+real*4);
  if(closing){closing+=real;if(closing>(calm?.05:.42)){finish();return}}
  const bad=S[i]&&S[i].w==='eye',W=bd.offsetWidth,H=bd.offsetHeight;if(box.classList.contains('pre')&&Drop.phase!=='fall'){box.classList.remove('pre')}
  if(shown<words.length&&!closing&&Drop.phase!=='fall'){const o=shown|0;shown=Math.min(words.length,shown+real*(bad?5:9.5));for(let k=o;k<(shown|0)||k<words.length&&shown>=words.length;k++){const e=words[k];if(!e||e.className)continue;e.className='wd';nods=1;Drop.wordAt(e.offsetLeft+e.offsetWidth/2,e.offsetTop+e.offsetHeight/2,W,H);env.blip(bad)}}
  if(on&&shown>=words.length)for(const e of words)if(!e.className)e.className='wd';
  {const r=bd.getBoundingClientRect(),ms=box.classList.contains('mini');if(on&&scr&&!closing)lift=Math.max(0,lift+cl2((scr[1]-(r.top-62))/sc,-90,90)*Math.min(1,real*2.6));Drop.frame(real,{W,H,small:ms,bad,sm:!!S[i]&&S[i].w==='smiley',more:ask.offsetHeight+30,pr:H*.52,/* the camera makes room, so the bubble never covers the one who speaks */tail:scr&&!ms?{x:scr[0]-r.left,y:scr[1]-r.top}:null});face.style.transform=`translateY(${(calm?0:Math.sin(performance.now()/476)*3).toFixed(1)}px) scale(${Math.max(0,Drop.face).toFixed(3)})`}
  if(on&&!closing&&S[i]&&shown>=words.length){const q=S[i];if(q.ask&&!q.done){if(!ask.firstChild){q.ask.forEach((a,k)=>{const b=document.createElement('button');b.textContent=say(a);b.style.animationDelay=.3+k*.09+'s';b.onclick=()=>{if(q.done)return;q.done=1;q.pick=k;pick(b,()=>{ask.textContent='';put(q.re[k]);setPose(k?'look':'point')})};ask.append(b)});const r=bd.getBoundingClientRect();[...ask.children].forEach((b,k)=>{const z=b.getBoundingClientRect();Drop.drip(z.left+b.offsetWidth/2-r.left,z.top+b.offsetHeight/2-r.top,b.offsetHeight/2,k)});env.drip()}}else if(q.fx==='card'&&!q.done){if(t>.5+words.length*.1||calm){q.done=1;box.classList.add('away');env.card(()=>{box.classList.remove('away');if(on&&!closing)next()})}}else box.classList.add('wait')}
  if(toast>0&&(toast-=real)<=0&&!on){box.hidden=true;Drop.off();i=-1}
  if(on)env.me(box.querySelector('.me'));if(own_(S[i]))portrait(S[i],real);else if(n)paint();else if(Silk.on)silky()}
/* in the maze: Blue himself, his hand on its way to the ball, and the three faces to remember */
function world(x,b,dark){
  if(cast){if(!on||cast.flat)return;const m=x.getTransform(),dp=x.canvas.width/x.canvas.clientWidth,at=(a,c)=>[(m.a*a+m.c*c+m.e)/dp,(m.b*a+m.d*c+m.f)/dp],q=cast.at();scr=at(q[0],q[1]);ball=at(b.x,b.y);sc=m.a/dp;return}
  if(!on||!fc||!spot)return;const z=2.6,X=b.x+spot.x,Y=b.y+spot.y,m=x.getTransform(),dp=x.canvas.width/x.canvas.clientWidth,at=(a,c)=>[(m.a*a+m.c*c+m.e)/dp,(m.b*a+m.d*c+m.f)/dp];scr=at(X-(spot.x>0?1:-1)*8,Y+(spot.pad?22:6));ball=at(b.x,b.y);sc=m.a/dp;x.save();x.imageSmoothingEnabled=false;const f=spot.x>0?-1:1;x.save();x.translate(X,Y);x.scale(f,1);if(Silk.on){const p=tape.at(acc);if(p)Silk.draw(x,0,-z,z,p,{},'talk')}else if(fc!==1)Blue.put(x,fc,-24.5*z,-44*z,48*z,46*z);if(spot.pad){x.fillStyle='#0b0b10';x.fillRect(-34,2,68,12);x.fillStyle='#3a5fff';for(let i=0;i<8;i++)if((tick+i*3)%11)x.fillRect(-32+i*8,4,6,8)}x.restore();
  if(gift>.42&&gift<2.2){const u=Math.min(1,(gift-.42)/.83),e=u*u*(3-2*u),hx=X+f*36,hy=Y-62,px=hx+(b.x-hx)*e,py=hy+(b.y-hy)*e-Math.sin(u*Math.PI)*46;x.fillStyle='#3a5fff';if(Silk.on&&u<1){for(let k=6;k;k--){const v=Math.max(0,e-k*.045);x.globalAlpha=.5-k*.07;x.beginPath();x.arc(hx+(b.x-hx)*v,hy+(b.y-hy)*v-Math.sin(v*Math.PI)*46,7.5-k*.8,0,6.3);x.fill()}x.globalAlpha=1;Silk.fist(x,px,py,8,(b.x-hx)*2.4,(b.y-hy)*2.4-Math.cos(u*Math.PI)*300)}else if(u<1){x.fillRect(px-4,py-7,8,14);x.fillRect(px-7,py-4,14,8);for(let k=1;k<6;k++){const v=Math.max(0,e-k*.05);x.globalAlpha=.6-k*.1;x.fillRect(hx+(b.x-hx)*v-3,hy+(b.y-hy)*v-Math.sin(v*Math.PI)*46-3,6,6)}}else{const k=(gift-1.25)/.95;x.globalAlpha=Math.max(0,1-k);for(let a=0;a<28;a++){const q=a/28*6.283,r=16+(1-(1-k)**3)*(90+a%3*34);if(Silk.on){x.beginPath();x.arc(b.x+Math.cos(q)*r,b.y+Math.sin(q)*r,5*(1-k*.6),0,6.3);x.fill()}else x.fillRect(b.x+Math.cos(q)*r-5,b.y+Math.sin(q)*r-5,10,10)}}}
  x.restore()}
function over(x,W,H){if(!on||!cards)return;const c=Math.abs(cards),z=Math.min(3.4,W/150),w=30*z+16,g=Math.min(18,W*.03),X0=(W-(w*(deck?2:3)+g*(deck?1:2)))/2,Y=H*.13;x.save();x.imageSmoothingEnabled=false;(deck?['leak','lag']:['blink','static','spit']).forEach((k,i)=>{const u=cards>0?Math.max(0,Math.min(1,c*1.6-i*.55)):Math.min(1,c);if(u<=0)return;const e=Imps.make({k,x:0,y:0,nx:0,ny:-1},i);e.open=1;e.lx=Math.sin(tick*.2+i)*.8;e.ly=.3;if(k==='leak'){e.s=tick%40<30?'fill':'full';e.n=Math.min(9,(tick%40)/3|0)}else if(k==='lag'){e.s='run';e.hot=tick%36>26}else e.s='wake';e.t=.2;const G=Imps.sprite(e),X=X0+i*(w+g),q=u<1?Math.round((1-u)*8)*6:0,y=Y-q;x.globalAlpha=u;x.fillStyle='#000';x.fillRect(X-3,y-3,w+6,w+58);x.fillStyle='#fff';x.fillRect(X,y,w,w);for(let a=0;a<30;a++)for(let b=0;b<30;b++){const v=G[a*30+b];if(v){x.fillStyle=['','#000','#fff','#ff2850'][v];x.fillRect(X+8+b*z,y+8+a*z,z+.4,z+.4)}}x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`700 ${Math.min(17,w*.15)}px ui-monospace,Menlo,monospace`;x.fillText(Imps.NAME[k],X+w/2,y+w+17);x.font=`600 ${Math.min(16,w*.145)}px Fredoka,Mitr,sans-serif`;x.fillText(say((deck?['บวมจนเต็มทาง','เดินตามรอยนาย']:['พุ่งใส่','วาร์ปตาม','ยิงจากกำแพง'])[i]),X+w/2,y+w+39)});x.restore()}
const cam=b=>on&&spot&&!cast?[b.x+spot.x*.5,b.y+spot.y*.62-10+lift,S[i]&&(S[i].fx==='cards'||S[i].fx==='cards2')?1:1.45,4]:null;
return{/* for a film with a stage of its own: where on the screen the speaker and the ball are */point(a,b){if(on&&cast&&cast.flat){scr=a;ball=b}},get speaking(){return on&&!closing&&shown<words.length},setup(e){env=e},CORE,NEWS,mood,get cv(){return fc},get spot(){return spot},get bad(){return !!(S[i]&&S[i].w==='eye')},start,quick,hide,step,world,over,cam,tap,get on(){return on},get lift(){return lift},get line(){return on&&!closing?S[i]:null},get dbg(){return{i,gift,cards,shown,full,pose}}};
})();
