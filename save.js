/* Saves. Every change is written to this browser at once. Inside claude.ai the same save also goes to the player's own account
   (a private document that only they can read), so another device carries on from there. Anywhere else the browser copy is all there is.
     On GitHub Pages the account is replaced by CloudSave (cloudsave.js), a different store altogether: the two never meet.
     r      a stamp on each version in the account; base = the last one this browser has seen, with the coins it held
     both sides changed: finished levels, gems, skins and films are added together, coins count what was earned or spent on each side */
const Cloud=(()=>{
const KEY='zz.c1',HERE=['ui','q','fps','lang'];                       // settings that belong to a device, not to a player
let env=null,doc=null,uid=null,state='local',at=0,tm=0,busy=false,again=false,synced=false,base={},paint=()=>{};const mine=new Set();
try{base=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(base))}catch{}},set=s=>{state=s;paint()},copy=o=>JSON.parse(JSON.stringify(o));
const pack=()=>{const s=copy(env.get());for(const k of HERE)delete s.set[k];return s};
const flags=(a={},b={})=>{const o={...a};for(const k in b)o[k]=typeof b[k]==='number'&&typeof o[k]==='number'?o[k]|b[k]:o[k]||b[k];return o};
function merge(a,b){ // a: here, b: in the account
  const n=(a.t||0)>=(b.t||0)?a:b,o=n===a?b:a,m={...o,...n};for(const k of['done','big','own','seen'])m[k]=flags(a[k],b[k]);
  for(const k of['tale','tale2','tale3','tale4','boss3','boss4','kin','duo','pow','talk','hi','core','book','deep']){const v=Math.max(+a[k]||0,+b[k]||0);if(v)m[k]=v}
  m.coins=base.r?Math.max(0,(b.coins||0)+(a.coins||0)-(base.coins||0)):Math.max(a.coins||0,b.coins||0);m.set={...o.set,...n.set};return m}
const same=(a,b)=>{const f=o=>o&&typeof o==='object'?Array.isArray(o)?o.map(f):Object.keys(o).sort().filter(k=>k!=='t').map(k=>[k,f(o[k])]):o;return JSON.stringify(f(a))===JSON.stringify(f(b))};
const seen=d=>{base={id:uid,r:d.r,coins:d.s.coins||0};keep();at=d.t||Date.now()};
/* what the account holds, against what is here. true: there is something to send */
function meet(d){
  if(!d)return true;d={...d,s:env.clean(d.s)};if(mine.has(d.r)||d.r===base.r){at=d.t||at;return!!base.dirty}
  const other=base.id&&base.id!==uid,here=pack(),fresh=!base.r&&!Object.keys(here.done||{}).length&&!(here.coins>0);
  if(other||fresh||base.r&&!base.dirty){seen(d);if(!same(here,d.s))env.put(copy(d.s),!synced);return false}
  const m=merge(here,d.s),send=!same(m,d.s);seen(d);if(send)base.dirty=1;keep();if(!same(m,here))env.put(m,!synced);return send}
async function push(){
  clearTimeout(tm);if(!doc||!synced)return;if(busy){again=true;return}busy=true;set('busy');const D=doc;
  try{const s=await D.get();if(doc!==D){busy=false;return}if(s.metadata&&s.metadata.fromCache)throw{code:'unavailable'};
    if(meet(s.exists?s.data():null)){const body=pack(),r=Date.now().toString(36)+Math.random().toString(36).slice(2,7);mine.add(r);base.dirty=0;
      try{await D.set({r,t:Date.now(),s:body})}catch(e){base.dirty=1;mine.delete(r);throw e}
      if(doc!==D){busy=false;return}const d=base.dirty;base={id:uid,r,coins:body.coins||0,dirty:d};at=Date.now()}
    keep();tries=0;set('ok')}
  catch(e){if(doc!==D){busy=false;return}keep();const c=e&&e.code;if(c==='setup'||c==='broken'){doc=null;set(c)}else if(c==='revoked'||c==='not_granted'||c==='invalid_argument'||c==='capability_disabled'){doc=null;set('local')}else{set('wait');if(tries++<5)tm=setTimeout(push,4000*2**tries*(.8+Math.random()*.4))}}
  busy=false;if(again){again=false;tm=setTimeout(push,1200)}}
let tries=0;
let stop=null;
async function setup(e,onPaint){
  env=e;paint=onPaint;paint();if(window.CLIP)return;if(!window.claude||!claude.use)return CloudSave.usable&&CloudSave.key?join():0;set('link');const slow=setTimeout(()=>{if(state==='link')set('wait')},10000);
  try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);uid=db&&user?await user.id():null;if(!uid){clearTimeout(slow);set('local');return}
    watch(db.doc('data/users/'+uid+'/save'),slow)}
  catch{clearTimeout(slow);doc=null;set('local')}}
async function join(forget){if(forget){base={};keep()}stop&&stop();synced=false;tries=0;set('link');try{const c=await CloudSave.open();uid=c.id;watch(c.doc)}catch{set('local')}}
function leave(){stop&&stop();stop=null;clearTimeout(tm);doc=null;synced=false;base={};keep();set('local')}
function watch(d,slow){doc=d;
    stop=doc.onSnapshot(s=>{if(s.metadata&&(s.metadata.fromCache||s.metadata.hasPendingWrites))return;clearTimeout(slow);if(busy)return;const send=meet(s.exists?s.data():null);const first=!synced;synced=true;if(send){if(first||base.dirty)push()}else set('ok')},
      e=>{clearTimeout(slow);const c=e&&e.code;if(CloudSave.usable&&c==='unavailable'){set('wait');return}doc=null;set(c==='setup'||c==='broken'?c:'local')})}
/* called on every save the game makes */
function touch(){if(!env)return;if(!base.dirty){base.dirty=1;keep()}paint();if(!doc||!synced)return;clearTimeout(tm);tm=setTimeout(push,2000)}
addEventListener('visibilitychange',()=>{if(document.hidden&&base.dirty)push()});addEventListener('online',()=>{if(base.dirty)push()});
/* a save from a code. swap: instead of this one; otherwise added to it */
function bring(d,swap){const h=pack();base.dirty=1;keep();if(swap){env.put({...copy(d),t:Date.now()})}else{const b=base;base={};const m=merge(h,d);base=b;env.put(m)}touch()}
return{setup,touch,join,leave,bring,pack,now(){tries=0;return push()},get state(){return state},get at(){return at},get linked(){return!!doc}};
})();
