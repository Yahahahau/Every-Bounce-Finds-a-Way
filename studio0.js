/* The cutting room, first half: what has to be in place before the game itself is loaded. Only there when the page was asked for as #studio or #render.
   The game runs in it as it always does, with three things taken out of its hands:
     time      every picture is exactly 1/60 s after the one before, however long it takes to draw. CLIP.step(n) draws n of them
     chance    Math.random runs from a seed, so the same clip comes out the same every time
     the save  it is given an empty one of its own. What the player has saved is neither read nor written, here or in the account
   The second half (the list of clips, the player, the film writer) is in clips.js and studio.js. */
(()=>{
const real={raf:requestAnimationFrame.bind(window),now:performance.now.bind(performance),later:setTimeout.bind(window),stop:clearTimeout.bind(window),every:setInterval.bind(window),mm:matchMedia.bind(window),rnd:Math.random};
const P=Storage.prototype,get=P.getItem,put=P.setItem,del=P.removeItem,mem={'zz.v1':JSON.stringify({pow:1,talk:2,hi:1,core:1,skin:'smile',trail:'ribbon',coins:5,done:{},boss3:1,boss4:1,kin:1,duo:1,tale:1,tale2:1,tale3:1,tale4:1,desk:9,reel:Object.fromEntries(Array.from({length:12},(_,i)=>[i,1])),set:{intro:false,mute:true,q:'max',lq:'high'}})};
const mine=k=>/^(zz|eb)\./.test(k)&&k.slice(0,9)!=='zz.studio';
P.getItem=function(k){return mine(k)?mem[k]??null:get.call(this,k)};P.setItem=function(k,v){if(mine(k))mem[k]=String(v);else put.call(this,k,v)};P.removeItem=function(k){if(mine(k))delete mem[k];else del.call(this,k)};
/* a film is never a calm one, whatever this machine prefers */
window.matchMedia=q=>/reduced-motion/.test(q)?{matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:real.mm(q);
window.NOINTRO=1;
let held=false,t=0,q=[],id=1e6,jobs=[],seed=1;
window.requestAnimationFrame=f=>held?(q.push(f),q.length):real.raf(f);performance.now=()=>held?t:real.now();
window.setTimeout=(f,ms=0,...a)=>{if(!held||typeof f!=='function')return real.later(f,ms,...a);jobs.push({id:++id,at:t+ms,f:()=>f(...a)});return id};
window.setInterval=(f,ms=0,...a)=>{if(!held)return real.every(f,ms,...a);jobs.push({id:++id,at:t+ms,ms:Math.max(4,ms),f:()=>f(...a)});return id};
const drop=n=>{if(n>1e6)jobs=jobs.filter(j=>j.id!==n);else real.stop(n)};window.clearTimeout=window.clearInterval=drop;
const chance=()=>{seed=seed+0x6D2B79F5|0;let x=Math.imul(seed^seed>>>15,1|seed);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
/* what the style sheets move keeps the same time as the rest */
const sheets=()=>{for(const a of document.getAnimations?.()||[]){if(a.effect?.target?.closest?.('#stu'))continue;if(a.playState==='finished')continue;if(!a.held){a.held=1;try{a.pause()}catch{continue}}const e=a.effect?.getComputedTiming?.().endTime,n=(+a.currentTime||0)+1000/60;if(isFinite(e)&&n>=e)a.finish();else a.currentTime=n}};
window.CLIP={real,link(g){this.G=g},box:[720,480],u:1,dpr:1,G:null,frame:0,
  hold(){if(held)return;t=real.now();held=true},free(){held=false},
  seed(n){seed=n|0;Math.random=chance},
  step(n=1){for(let i=0;i<n;i++){t+=1000/60;CLIP.frame++;if(jobs.length){const due=jobs.filter(j=>j.at<=t);for(const j of due){if(j.ms)j.at=t+j.ms;else jobs=jobs.filter(o=>o!==j);try{j.f()}catch(e){console.error(e)}}}const a=q;q=[];for(const f of a)f(t);if(i===n-1||CLIP.css)sheets()}}};
/* the keys belong to the cutting room */
addEventListener('keydown',e=>{e.stopImmediatePropagation();CLIP.key?.(e)},true);
})();
