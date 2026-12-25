/* Words that a wave runs through. One thing at a time: the wave lifts each letter as it passes and lets it fall a little too far,
   everything rests for a moment, and then the next thing has its turn. And the arrows that say "this way": three, lit one after the other. */
const Ripple=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,seg=(t,g)=>{try{return[...new Intl.Segmenter('th',{granularity:g}).segment(t)].map(s=>s.segment)}catch{return g==='word'?t.split(/(\s+)/):t.match(/[^\u0E31\u0E34-\u0E3A\u0E47-\u0E4E][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/gu)||[...t]}};
const CH='<i class="chv" aria-hidden="true">'+'<svg viewBox="0 0 10 16"><path d="M2 2l6 6-6 6"/></svg>'.repeat(3)+'</i>';
/* cut into letters (Thai vowels and tone marks stay with theirs) or into words, so that a line may still break where it did */
function cut(e,by){const t=e.textContent;if(e._rp===t&&e.querySelector('.rl'))return[...e.querySelectorAll('.rl')];const f=document.createDocumentFragment(),out=[];
  for(const w of seg(t,'word')){if(!w.trim()){f.append(w);continue}const box=document.createElement('span');box.className='rw';for(const c of by==='word'?[w]:seg(w,'grapheme')){const s=document.createElement('span');s.className='rl';s.textContent=c;box.append(s);out.push(s)}f.append(box)}
  e.textContent='';e.append(f);e._rp=t;return out}
const HOP=[{translate:'0 0',scale:'1 1',rotate:'0deg',easing:'cubic-bezier(.3,0,.4,1)'},{translate:'0 .03em',scale:'1.05 .93',rotate:'0deg',offset:.14,easing:'cubic-bezier(.2,.7,.3,1)'},{translate:'0 -.3em',scale:'.97 1.07',rotate:'-4deg',offset:.42,easing:'cubic-bezier(.6,0,.7,.6)'},{translate:'0 .045em',scale:'1.06 .93',rotate:'1.5deg',offset:.7,easing:'cubic-bezier(.3,.5,.4,1)'},{translate:'0 -.03em',scale:'.99 1.02',rotate:'0deg',offset:.85},{translate:'0 0',scale:'1 1',rotate:'0deg'}];
/* one wave through a list. Returns how long it takes, in ms */
function wave(list,gap=46,o={}){const n=list.length;list.forEach((s,i)=>s.animate(o.k||HOP,{duration:o.d||640,delay:i*Math.min(gap,620/Math.max(1,n)),easing:'linear'}));return(n-1)*Math.min(gap,620/Math.max(1,n))+(o.d||640)}
const GO=[{translate:'0 0',opacity:.38},{translate:'.26em 0',opacity:1,offset:.35,easing:'cubic-bezier(.4,0,.5,1)'},{translate:'-.04em 0',opacity:.55,offset:.75},{translate:'0 0',opacity:.38}];
function arrows(b){if(!b.querySelector('.chv'))b.insertAdjacentHTML('beforeend',CH);return[...b.querySelectorAll('.chv svg')]}
let run=0;
/* list: [element, how] with how = letter | word | arrows | hop. ok(): may it go on */
function play(list,ok,first=0){const id=++run;for(const[e,h]of list)if(h==='arrows')arrows(e);if(calm)return;let i=0;
  const next=()=>{if(id!==run||!ok())return;const[e,h]=list[i%list.length];let t=0;if(e.isConnected&&!e.hidden&&e.offsetParent!==null){if(h==='arrows'){t=wave(arrows(e),110,{k:GO,d:520});setTimeout(()=>id===run&&ok()&&wave(arrows(e),110,{k:GO,d:520}),t*.72);t*=1.72}else if(h==='hop')t=wave([...e.children],70);else t=wave(cut(e,h),h==='word'?70:46)}
    i++;setTimeout(next,t+(i%list.length?230:2100))};setTimeout(next,first)}
/* little stars that jump out of a thing on the page */
function stars(e,n=9){if(calm)return;const q=e.getBoundingClientRect();if(!q.width)return;const c=getComputedStyle(document.documentElement).getPropertyValue('--acc')||'#fc3';for(let i=0;i<n;i++){const s=document.createElement('i');s.className='rst';const a=i/n*6.283+Math.random()*.5,d=(.7+Math.random()*.8)*q.width,z=7+Math.random()*9;s.style.cssText=`left:${q.left+q.width/2-z/2}px;top:${q.top+q.height/2-z/2}px;width:${z}px;height:${z}px;background:${c}`;document.body.append(s);
  s.animate([{translate:'0 0',scale:0,rotate:'0deg'},{translate:`${Math.cos(a)*d*.75}px ${Math.sin(a)*d*.6}px`,scale:1,rotate:'40deg',offset:.35,easing:'ease-out'},{translate:`${Math.cos(a)*d}px ${Math.sin(a)*d*.8+16}px`,scale:0,rotate:'90deg'}],{duration:560+Math.random()*420,delay:i*22,fill:'both',easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>s.remove()}}
return{play,wave,cut,arrows,stars,stop(){run++}}})();
