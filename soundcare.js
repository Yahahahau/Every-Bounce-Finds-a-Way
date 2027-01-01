/* Somebody who listens whether the game can be heard.
   A phone may take the sound away at any moment: a call, another app, a headset that comes or goes. Most of it comes back by itself; what does not is mended here.
     asleep   the engine has been put to sleep: it is woken, and again with every touch, because some browsers only listen to a touch
     frozen   it says that it runs, but its clock stands still: off and on again, and if that does not help, a new engine
     mute     the song goes in and nothing comes out at the end: a new engine
   Everything is put together again on the new engine, and the song goes on where it was. The card in the settings says how things are, and can do the same by hand */
const Care=(()=>{
let E=null,last=-1,still=0,quiet=0,asleep=0,n=0,at=-1e9,state='none',lvl=0;const now=()=>performance.now();
function mend(by){if(!by&&(n>3||now()-at<9000))return false;at=now();if(!by)n++;still=quiet=asleep=0;last=-1;return E.revive()}
function check(){const a=E.ac();if(!a||document.hidden){last=-1;still=quiet=asleep=0;return}
  if(a.state==='closed'){mend();return}
  if(a.state!=='running'){state='asleep';asleep++;last=-1;still=0;a.resume().catch(()=>{});return}
  asleep=0;const t=a.currentTime;if(t===last)still++;else still=0;last=t;
  if(still===3){state='frozen';a.suspend().then(()=>a.resume()).catch(()=>{})}else if(still>=7)mend();
  const q=Music.ear();if(q.out<0||q.due&&q.out<1e-5)quiet++;else quiet=0;if(quiet>=5){state='mute';mend()}
  if(!still&&!quiet)state='ok'}
/* any touch will do */const touch=()=>{const a=E&&E.ac();if(!a||document.hidden)return;if(a.state==='closed'||a.state!=='running'&&asleep>=4){asleep=0;mend(1)}else if(a.state!=='running')E.wake()};
const $=i=>document.getElementById(i);let txt='',busy=0;
function card(){const box=$('sdb');if(!box||!box.offsetParent){lvl=0;return}const a=E.ac(),s=E.set,off=s.mute||s.vol<.01&&s.mus<.01,q=a&&a.state==='running'?Math.max(0,Music.ear().out):0;lvl=Math.max(Math.min(1,q*1.6),lvl*.86);box.style.setProperty('--a',lvl.toFixed(2));
  const[st,b,m,t]=off?['off','ปิดเสียงอยู่','เกมถูกปิดเสียงไว้ในตั้งค่า','เปิดเสียง']:now()<busy?['busy','กำลังเริ่มเสียงใหม่','ฟังเสียงระฆังสามครั้ง','รีเซ็ตเสียง']:!a||state==='asleep'?['none','เสียงยังหลับอยู่','แตะปุ่มนี้เพื่อปลุก','เปิดเสียง']:state==='ok'||state==='none'?['ok','เสียงออกจากเกมแล้ว','ไม่ได้ยิน? ดูเสียงสื่อของเครื่องกับบลูทูธ','รีเซ็ตเสียง']:['bad','เสียงสะดุด','เกมกำลังแก้ให้','รีเซ็ตเสียง'];
  const k=st+E.lang();if(k===txt)return;txt=k;box.dataset.s=st;$('sdn').textContent=say(b);$('sdm').textContent=say(m);$('sdt').textContent=say(t)}
return{setup(e){E=e;setInterval(check,500);for(const k of['pointerup','touchend','click','keydown'])addEventListener(k,touch,{capture:true,passive:true});
    $('sdt').onclick=()=>{const s=E.set;if(s.mute||s.vol<.01&&s.mus<.01){s.mute=false;if(s.vol<.01)s.vol=E.std.vol;if(s.mus<.01)s.mus=E.std.mus;E.saved()}if(E.ac())mend(1);else E.wake();busy=now()+1900;setTimeout(()=>[0,2,4].forEach((v,i)=>setTimeout(()=>E.chime(v),i*260)),420)}},
  frame:card,get state(){return state},get mended(){return n}}})();
