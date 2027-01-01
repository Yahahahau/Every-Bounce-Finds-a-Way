/* The desk side of shatter-dsp.js: loads it, puts it at the end of the mix, and passes on how bad the picture looks.
   level(0..1)  the damage that is always there; it fades by itself when nobody repeats it
   hit(kind)    one kind of damage, now
   see(what)    the picture has just broken in some way: answer with a sound that breaks in the same way, for as long
   freeze(s)    the whole machine hangs: song and noises alike repeat the last moment, shorter and shorter
   need(on)     a place where things break is near. Only then is the machinery loaded and put into the way of the sound; a few seconds
                after its last use it is taken out again, and song and noises go straight through as if it did not exist
   Where a browser has no AudioWorklet, ready stays false and music.js uses its older tricks. */
const Shatter=(()=>{
let n=null,bt=0,rt=1,lv=0,at=0,tm=0,cool=0,A=null,wire=null,inn=false,busy=false,fails=0,used=0,shut=false;
const put=v=>{if(!n||inn===v)return;inn=v;wire(v?n:null)};
async function load(){if(n||busy||shut||fails>1||!A||!A.audioWorklet||!window.AudioWorkletNode)return;busy=true;try{await A.audioWorklet.addModule('shatter-dsp.js');const q=new AudioWorkletNode(A,'shatter',{numberOfInputs:2,numberOfOutputs:1,outputChannelCount:[2]});q.onprocessorerror=()=>{fails++;put(false);n=null};n=q;used=performance.now();if(!shut)put(true)}catch{fails++}busy=false}
const post=m=>{if(!n){load();return}used=performance.now();if(!shut)put(true);n.port.postMessage(m)},rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0];
/* what the eye sees : what the ear gets */
const LIKE={garbage:['bytes','xor','shuf','under','wrap'],palette:['crush','loop','stuck','stall'],mosh:['grain','rate','rev','comb'],copies:['loop','skip','shuf'],smear:['stall','grain','comb'],tear:['skip','under','plc','ring'],code:['bytes','chop','plc','crush']};
return{boot(a,w){if(A&&A!==a){n=null;inn=busy=false;fails=0;lv=bt=0;rt=1}A=a;wire=w},
  need(v){if(shut)return;if(v){used=performance.now();n?put(true):load()}else if(inn&&!lv&&!bt&&rt===1&&performance.now()-used>4000)put(false)},
  /* the sound itself is in trouble: out of the way, whatever is going on */shut(v){shut=v;if(v){put(false);lv=bt=0;rt=1}},
  get ready(){return!!n&&!shut},get wired(){return inn},get now(){return lv},
  level(v){if(!n||shut){if(v>0)load();return}v=Math.max(0,Math.min(1,v));clearTimeout(tm);if(v>0)tm=setTimeout(()=>Shatter.level(0),400);if(Math.abs(v-lv)<.012&&(v>0||lv===0))return;lv=v;post({d:v})},
  /* 0..1: an old sound chip takes over, bit by bit, with a second copy that runs late */bit(v){if(!n||shut){if(v>0)load();return false}if(Math.abs(v-bt)>.01||v===0&&bt){bt=v;post({bit:v})}return true},
  hit(k,o){if(!shut)post({hit:k,...o})},
  /* the speed of the motor, 1 = right */motor(r){if(!n||shut){if(r!==1)load();return false}if(Math.abs(r-rt)>.004||r===1&&rt!==1){rt=r;post({rt:r})}return true},
  see(what,q=.5,len=.3){if(!n||shut||lv<.03)return;const t=performance.now();if(t<cool)return;cool=t+140;const L=LIKE[what];post({hit:any(L),q,len:len*rnd(.7,1.1)});if(Math.random()<q*.7)post({hit:any(L),q,len:len*rnd(.4,1)})},
  freeze(s,hard){if(!n||shut)return false;post({hit:hard?'shrink':any(['loop','loop','shrink','grain']),len:s,all:true,q:1,...(hard?{l:.17,cut:Math.max(2,Math.round(s*1.1))}:{})});if(hard)setTimeout(()=>post({hit:'crush',len:s*.6,all:true,q:1}),s*350);return true},
  reset(){clearTimeout(tm);lv=bt=0;rt=1;if(n)n.port.postMessage({reset:1})},ask(f){if(n){n.port.onmessage=e=>f(e.data);post({ask:1})}}};
})();
