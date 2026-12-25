/* The desk side of shatter-dsp.js: loads it, puts it at the end of the mix, and passes on how bad the picture looks.
   level(0..1)  the damage that is always there; it fades by itself when nobody repeats it
   hit(kind)    one kind of damage, now
   see(what)    the picture has just broken in some way: answer with a sound that breaks in the same way, for as long
   freeze(s)    the whole machine hangs: song and noises alike repeat the last moment, shorter and shorter
   Where a browser has no AudioWorklet, ready stays false and music.js uses its older tricks. */
const Shatter=(()=>{
let n=null,bt=0,rt=1,lv=0,at=0,tm=0,cool=0;const post=m=>n&&n.port.postMessage(m),rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0];
/* what the eye sees : what the ear gets */
const LIKE={garbage:['bytes','xor','shuf','under','wrap'],palette:['crush','loop','stuck','stall'],mosh:['grain','rate','rev','comb'],copies:['loop','skip','shuf'],smear:['stall','grain','comb'],tear:['skip','under','plc','ring'],code:['bytes','chop','plc','crush']};
return{async boot(ac,wire){if(n||!ac.audioWorklet||!window.AudioWorkletNode)return;try{await ac.audioWorklet.addModule('shatter-dsp.js');const q=new AudioWorkletNode(ac,'shatter',{numberOfInputs:2,numberOfOutputs:1,outputChannelCount:[2]});q.onprocessorerror=()=>{n=null;wire(null)};wire(q);n=q}catch{n=null}},
  get ready(){return!!n},get now(){return lv},
  level(v){if(!n)return;v=Math.max(0,Math.min(1,v));clearTimeout(tm);if(v>0)tm=setTimeout(()=>Shatter.level(0),400);if(Math.abs(v-lv)<.012&&(v>0||lv===0))return;lv=v;post({d:v})},
  /* 0..1: an old sound chip takes over, bit by bit, with a second copy that runs late */bit(v){if(!n)return false;if(Math.abs(v-bt)>.01||v===0&&bt){bt=v;post({bit:v})}return true},
  hit(k,o){post({hit:k,...o})},
  /* the speed of the motor, 1 = right */motor(r){if(!n)return false;if(Math.abs(r-rt)>.004||r===1&&rt!==1){rt=r;post({rt:r})}return true},
  see(what,q=.5,len=.3){if(!n||lv<.03)return;const t=performance.now();if(t<cool)return;cool=t+140;const L=LIKE[what];post({hit:any(L),q,len:len*rnd(.7,1.1)});if(Math.random()<q*.7)post({hit:any(L),q,len:len*rnd(.4,1)})},
  freeze(s,hard){if(!n)return false;post({hit:hard?'shrink':any(['loop','loop','shrink','grain']),len:s,all:true,q:1,...(hard?{l:.17,cut:Math.max(2,Math.round(s*1.1))}:{})});if(hard)setTimeout(()=>post({hit:'crush',len:s*.6,all:true,q:1}),s*350);return true},
  reset(){clearTimeout(tm);lv=bt=0;rt=1;post({reset:1})},ask(f){if(n){n.port.onmessage=e=>f(e.data);post({ask:1})}}};
})();
