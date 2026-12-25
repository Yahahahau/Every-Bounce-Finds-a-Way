/* Two ways to move a save about, neither of which knows who you are.
   SaveCode   a save as text: only progress and settings, packed and signed with a checksum. Copy it here, paste it there; nothing stays connected.
   CloudSave  for the copy on GitHub Pages. The player gets a random key (100 bits). From it come, by one way functions, the name of the
              document and the AES-GCM key that locks it, so the server only ever sees noise under a name nobody can guess.
              It never runs inside claude.ai, where saves go to the account instead (save.js). */
const B64={to(u){let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},of(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))}};
const SaveCode=(()=>{
const enc=new TextEncoder(),dec=new TextDecoder(),MAX=65536;
/* FNV-1a, twice: it catches a missing letter, it is not a lock */
const sum=u=>{let a=0x811c9dc5,b=0x1000193;for(const c of u){a=Math.imul(a^c,16777619);b=Math.imul(b+c,2246822519)^a}return B64.to(new Uint8Array(new Uint32Array([a>>>0,b>>>0]).buffer)).slice(0,8)};
async function pipe(u,s){const w=s.writable.getWriter();w.write(u).catch(()=>{});w.close().catch(()=>{});const r=s.readable.getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>MAX){r.cancel().catch(()=>{});throw Error('big')}L.push(value)}const o=new Uint8Array(n);let i=0;for(const p of L){o.set(p,i);i+=p.length}return o}
const has=window.CompressionStream&&window.DecompressionStream;
return{async make(o){const raw=enc.encode(JSON.stringify(o)),z=has?await pipe(raw,new CompressionStream('deflate')).catch(()=>null):null,u=z||raw;return(z?'EB1.':'EB0.')+B64.to(u)+'.'+sum(u)},
  async read(s){s=String(s).replace(/\s+/g,'');const m=/^EB([01])\.([\w-]{8,40000})\.([\w-]{8})$/.exec(s);if(!m)return null;try{let u=B64.of(m[2]);if(sum(u)!==m[3])return null;if(m[1]==='1')u=await pipe(u,new DecompressionStream('deflate'));if(u.length>MAX)return null;const o=JSON.parse(dec.decode(u));return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch{return null}}};
})();
const CloudSave=(()=>{
const AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ',KEY='zz.key',P=(window.EB_CLOUD||{}).project||'',enc=new TextEncoder();
const usable=!window.claude&&/^[a-z][a-z0-9-]{4,29}$/.test(P)&&!!(window.crypto&&crypto.subtle);
const tidy=s=>{const k=String(s||'').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/^EB(?=.{20}$)/,'').replace(/O/g,'0').replace(/[IL]/g,'1');return k.length===20&&[...k].every(c=>AB.includes(c))?k:null},show=k=>'EB-'+k.match(/.{4}/g).join('-');
let key=null;try{key=tidy(localStorage.getItem(KEY))}catch{}
const fresh=()=>[...crypto.getRandomValues(new Uint8Array(20))].map(b=>AB[b&31]).join('');
async function open(){ // the document, spoken to the way save.js speaks to an account
  const K=await crypto.subtle.importKey('raw',enc.encode(key),'HKDF',false,['deriveBits','deriveKey']),h=i=>({name:'HKDF',hash:'SHA-256',salt:enc.encode('every-bounce'),info:enc.encode(i)});
  const id=B64.to(new Uint8Array(await crypto.subtle.deriveBits(h('name'),K,256))),lock=await crypto.subtle.deriveKey(h('lock'),K,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const url=`https://firestore.googleapis.com/v1/projects/${P}/databases/(default)/documents/saves/${id}`;let ver=null;
  const call=async(u,o)=>{let r;const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{r=await fetch(u,{...o,signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})}catch{throw{code:'unavailable'}}finally{clearTimeout(t)}return r};
  const doc={async get(){const r=await call(url);if(r.status===404){const e=await r.json().catch(()=>null);if(e&&e.error&&/database .*does not exist/i.test(e.error.message||''))throw{code:'setup'};ver='';return{exists:false,data(){},metadata:{}}}if(r.status===403||r.status===400)throw{code:'setup'};if(!r.ok)throw{code:'unavailable'};
      const j=await r.json();ver=j.updateTime;let d;try{const u=B64.of(j.fields.d.stringValue);d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},lock,u.subarray(12))))}catch{throw{code:'broken'}}return{exists:true,data:()=>d,metadata:{}}},
    async set(v){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},lock,enc.encode(JSON.stringify(v)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);
      /* only over the version just read: two devices can never wipe each other out */
      const r=await call(url+(ver?'?currentDocument.updateTime='+encodeURIComponent(ver):'?currentDocument.exists=false'),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{d:{stringValue:B64.to(u)},t:{integerValue:String(Date.now())}}})});
      if(r.status===403)throw{code:'setup'};if(!r.ok)throw{code:'unavailable'};ver=(await r.json()).updateTime},
    onSnapshot(f,bad){let off=false;const look=async()=>{if(off||document.hidden)return;try{const s=await doc.get();if(!off)f(s)}catch(e){if(!off)bad(e)}};look();const t=setInterval(look,60000),v=()=>look();addEventListener('visibilitychange',v);addEventListener('online',v);return()=>{off=true;clearInterval(t);removeEventListener('visibilitychange',v);removeEventListener('online',v)}}};
  return{id,doc}}
return{usable,open,get key(){return key&&show(key)},make(){key=fresh();localStorage.setItem(KEY,key);return show(key)},use(s){const k=tidy(s);if(!k)return false;key=k;localStorage.setItem(KEY,k);return true},forget(){key=null;try{localStorage.removeItem(KEY)}catch{}}};
})();
