/* Conversations. The maze holds its breath, the camera goes to Blue, and the words come one by one. Tap to go on, or skip it all. */
const Talk=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=id=>document.getElementById(id),box=document.createElement('section');box.id='talk';box.hidden=true;
box.innerHTML='<canvas width="48" height="46" aria-hidden="true"></canvas><div><b></b><p aria-live="polite"></p><div class="ask"></div></div><button class="skp"></button>';document.body.append(box);
const face=box.firstChild,fg=face.getContext('2d'),who=box.querySelector('b'),txt=box.querySelector('p'),ask=box.querySelector('.ask'),skp=box.querySelector('.skp');
let env=null,on=false,S=[],i=-1,t=0,shown=0,full='',done=null,tick=0,acc=0,pose='idle',spot=null,gift=0,cards=0,fc=null,toast=0;
const say=k=>env.say(k);
/* the first meeting. w: who, p: pose, ask: replies, fx: something happens */
const MEET=[
  {p:'pop',s:'เฮ้! ทางนี้! อย่าเพิ่งขยับ มันกำลังหานายอยู่'},
  {p:'look',s:'ฉันชื่อ Blue อยู่ในกำแพงพวกนี้มานานแล้ว',ask:['ไอ้ตานั่นมันคืออะไร','เรากำลังจะตายใช่ไหม'],re:['มันชื่อ EyE มันกินด่านทีละด่าน กินเสร็จก็ไม่เหลือแม้แต่ชื่อไฟล์','ถ้ายืนเฉย ๆ ก็ใช่ แต่ฉันมีแผน']},
  {p:'point',s:'มันไม่ได้มาคนเดียว มันทิ้งลูกน้องไว้ดักนายข้างหน้า',fx:'cards'},
  {w:'eye',p:'scared',s:'เ จ อ แ ล้ ว',fx:'eye'},
  {p:'scared',s:'มันได้ยินเรา! ไม่มีเวลาแล้ว เอามือฉันไป!',fx:'gift'},
  {p:'fight',s:'พุ่งชนพวกมันแรง ๆ แล้วระบบจะลบมันทิ้ง แต่ถ้านายช้า มันจะเล่นงานนายแทน'},
  {p:'fight',s:'ลบติดกัน 3 ตัว จะลบทั้งจอ และทุกครั้งที่ลบ EyE จะถอย'},
  {p:'wave',s:'ไปเลย! อย่าหันกลับมามอง'}];
const QUICK=['ลูกน้องมันรออยู่ข้างหน้า พุ่งใส่เลย!','ช้าคือตาย เร็วคือลบ','ติดกัน 3 ตัวนะ อย่าลืม!','มันโกรธกว่าเดิมอีก ดีมาก!','ฉันดูต้นทางให้ ลุย!'];
const POSES={
  pop:k=>k<3?{dy:-15+k*7,sq:-1}:k<6?{dy:4-(k-3)*2,L:'hi',R:'hi',eye:'O'}:{R:k%6<3?'hi':'up',eye:'o',lean:k%6<3?1:0},
  look:k=>({lx:(k>>3)%3-1,eye:k%29<2?'-':'o',sq:(k>>3)%4===3?1:0}),point:k=>({R:'out',lx:1,eye:k%23<2?'-':'o',lean:(k>>2)%2}),
  scared:k=>({eye:'O',L:'face',R:'face',lean:k%2,sq:1}),give:k=>k<5?{R:'hi',sq:1,eye:'x',lean:-1}:{R:'gone',L:'push',eye:'o',lean:1},
  fight:k=>({R:'gone',eye:'o',L:k%8<4?'hi':'up',dy:k%8===1?2:0}),wave:k=>({R:'gone',L:k%4<2?'hi':'up',eye:'^',lean:k%4<2?-1:0}),idle:k=>({sq:(k>>3)%4===3?1:0})};
let pk=0;const setPose=p=>{if(p!==pose){pose=p;pk=0}};
function paint(){const o=POSES[pose](pk);if(i>=0&&S[i]&&S[i].w!=='eye'&&shown<full.length&&tick%4<2&&o.sq===undefined)o.sq=1;Blue.render({...Blue.POSE,...o},[]);if(!fc){fc=document.createElement('canvas');fc.width=Blue.cv.width;fc.height=Blue.cv.height}const g=fc.getContext('2d');g.clearRect(0,0,fc.width,fc.height);g.drawImage(Blue.cv,0,0);face.width=48;face.height=46;fg.imageSmoothingEnabled=false;
  if(S[i]&&S[i].w==='eye'){fg.fillStyle='#000';fg.fillRect(0,0,48,46);fg.fillStyle='#fff';for(let x=-18;x<=18;x++){const h=11*(1-(x/18.5)**2),j=Math.random()<.12?(Math.random()*10-5)|0:0;fg.fillRect(24+x+j,23-h,1,h*2)}fg.fillStyle='#000';fg.beginPath();fg.arc(24,23,7.5,0,7);fg.fill()}else fg.drawImage(Blue.cv,8,12,32,31,0,0,48,46)}
function start(b,L,cb){if(on)return;on=true;done=cb;S=MEET;i=-1;t=0;gift=0;cards=0;pose='idle';const s=L.segs[0],T0=60;let x=0,y=0;if(s.dy>=0&&(s.dx||s.dy<=0))for(const[a,c]of[[1,0],[-1,0]]){if(L.isOpen(a,2)&&!L.isOpen(a,3)){x=a*82;y=2.5*T0;break}}if(!y){x=84;y=54}spot={x,y,pad:y===54};env.hush(true);skp.textContent=say('ข้าม');box.hidden=false;box.className='';next()}
function next(){i++;ask.textContent='';box.classList.remove('wait');if(i>=S.length)return end();const q=S[i];box.classList.toggle('bad',q.w==='eye');who.textContent=q.w==='eye'?'EyE':'Blue';put(q.s);if(q.p)setPose(q.p);if(q.fx==='cards'){cards=.001;env.snd('cards')}else if(q.fx==='eye'){env.hush(false);env.roar()}else{if(q.fx==='gift'){gift=.001;env.hush(true)}}if(q.fx!=='cards'&&cards)cards=-Math.abs(Math.min(1,cards))}
const put=s=>{full=say(s);shown=calm?full.length:0;t=0;txt.textContent=''};
function tap(){if(!on||t<.12)return;if(shown<full.length){shown=full.length;return}const q=S[i];if(q.ask&&!q.done)return;if(q.fx==='gift'&&gift<1.5)return;next()}
function end(){on=false;box.hidden=true;S.forEach(q=>delete q.done);i=-1;env.hush(false);cards=0;const d=done;done=null;env.gain();d&&d()}
box.onpointerdown=e=>{if(!e.target.closest('button'))tap()};skp.onclick=()=>{gift=2;end()};
addEventListener('keydown',e=>{if(on&&(e.code==='Space'||e.code==='Enter')&&!e.target.closest?.('button')){e.preventDefault();tap()}else if(on&&e.code==='Escape')skp.onclick()});
/* a single line that does not stop the game */
function quick(){if(on)return;S=[{p:'fight',s:QUICK[Math.random()*QUICK.length|0]}];i=0;put(S[0].s);setPose('fight');who.textContent='Blue';ask.textContent='';box.className='mini';box.hidden=false;toast=3.4}
function hide(){if(on)env.hush(false);on=false;toast=0;box.hidden=true;i=-1;done=null}
function step(real){
  if(!on&&toast<=0)return;acc+=real*12;let n=0;while(acc>=1){acc--;tick++;pk++;n=1}t+=real;if(gift>0&&on){const g=gift;gift+=real;if(g<.42&&gift>=.42){setPose('give')}if(g<1.25&&gift>=1.25)env.power()}if(cards)cards=cards>0?Math.min(9,cards+real*2.2):Math.min(0,cards+real*4);
  if(shown<full.length){const o=shown|0;shown=Math.min(full.length,shown+real*(S[i].w==='eye'?11:34));if((shown|0)>o&&(shown|0)%3===0)env.blip(S[i].w==='eye')}
  let s=full.slice(0,shown|0);if(S[i]&&S[i].w==='eye'&&!calm)s=[...s].map(c=>c!==' '&&Math.random()<.13?'#$%&/01'[Math.random()*7|0]:c).join('');if(txt.textContent!==s)txt.textContent=s;
  if(on&&shown>=full.length){const q=S[i];if(q.ask&&!q.done){if(!ask.firstChild)q.ask.forEach((a,k)=>{const b=document.createElement('button');b.textContent=say(a);b.onclick=()=>{q.done=1;ask.textContent='';put(q.re[k]);setPose(k?'look':'point')};ask.append(b)})}else box.classList.add('wait')}
  if(toast>0&&(toast-=real)<=0&&!on){box.hidden=true;i=-1}
  if(n)paint()}
/* in the maze: Blue himself, his hand on its way to the ball, and the three faces to remember */
function world(x,b,dark){
  if(!on||!fc||!spot)return;const z=2.6,X=b.x+spot.x,Y=b.y+spot.y;x.save();x.imageSmoothingEnabled=false;const f=spot.x>0?-1:1;x.save();x.translate(X,Y);x.scale(f,1);x.drawImage(fc,-24.5*z,-44*z,48*z,46*z);if(spot.pad){x.fillStyle='#0b0b10';x.fillRect(-34,2,68,12);x.fillStyle='#3a5fff';for(let i=0;i<8;i++)if((tick+i*3)%11)x.fillRect(-32+i*8,4,6,8)}x.restore();
  if(gift>.42&&gift<2.2){const u=Math.min(1,(gift-.42)/.83),e=u*u*(3-2*u),hx=X+f*36,hy=Y-62,px=hx+(b.x-hx)*e,py=hy+(b.y-hy)*e-Math.sin(u*Math.PI)*46;x.fillStyle='#3a5fff';if(u<1){x.fillRect(px-4,py-7,8,14);x.fillRect(px-7,py-4,14,8);for(let k=1;k<6;k++){const v=Math.max(0,e-k*.05);x.globalAlpha=.6-k*.1;x.fillRect(hx+(b.x-hx)*v-3,hy+(b.y-hy)*v-Math.sin(v*Math.PI)*46-3,6,6)}}else{const k=(gift-1.25)/.95;x.globalAlpha=Math.max(0,1-k);for(let a=0;a<28;a++){const q=a/28*6.283,r=16+(1-(1-k)**3)*(90+a%3*34);x.fillRect(b.x+Math.cos(q)*r-5,b.y+Math.sin(q)*r-5,10,10)}}}
  x.restore()}
function over(x,W,H){if(!on||!cards)return;const c=Math.abs(cards),z=Math.min(3.4,W/150),w=30*z+16,g=Math.min(18,W*.03),X0=(W-(w*3+g*2))/2,Y=H*.13;x.save();x.imageSmoothingEnabled=false;['blink','static','spit'].forEach((k,i)=>{const u=cards>0?Math.max(0,Math.min(1,c*1.6-i*.55)):Math.min(1,c);if(u<=0)return;const e=Imps.make({k,x:0,y:0,nx:0,ny:-1},i);e.open=1;e.lx=Math.sin(tick*.2+i)*.8;e.ly=.3;e.s='wake';e.t=.2;const G=Imps.sprite(e),X=X0+i*(w+g),q=u<1?Math.round((1-u)*8)*6:0,y=Y-q;x.globalAlpha=u;x.fillStyle='#000';x.fillRect(X-3,y-3,w+6,w+58);x.fillStyle='#fff';x.fillRect(X,y,w,w);for(let a=0;a<30;a++)for(let b=0;b<30;b++){const v=G[a*30+b];if(v){x.fillStyle=['','#000','#fff','#ff2850'][v];x.fillRect(X+8+b*z,y+8+a*z,z+.4,z+.4)}}x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`700 ${Math.min(17,w*.15)}px ui-monospace,Menlo,monospace`;x.fillText(Imps.NAME[k],X+w/2,y+w+17);x.font=`600 ${Math.min(16,w*.145)}px Fredoka,Mitr,sans-serif`;x.fillText(say(['พุ่งใส่','วาร์ปตาม','ยิงจากกำแพง'][i]),X+w/2,y+w+39)});x.restore()}
const cam=b=>on&&spot?[b.x+spot.x*.5,b.y+spot.y*.62-10,S[i]&&S[i].fx==='cards'?1:1.45,4]:null;
return{setup(e){env=e},start,quick,hide,step,world,over,cam,tap,get on(){return on},get dbg(){return{i,gift,cards,shown,full,pose}}};
})();
