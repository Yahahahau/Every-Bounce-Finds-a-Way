/* Hand-made slider and switch. The knob is a polygon that rolls along a string: the higher the value, the more sides it has.
   Everything rides on springs, so loading a preset makes every knob glide to its new place. */
const NS='http://www.w3.org/2000/svg',knobs=new Set();
class Knob{
  constructor(host,o){ // o: min,max,step,label,fmt,get,set,sw
    Object.assign(this,o);this.el=host;host.knob=this;this.hov=0;this.g=0;this.gv=0;this.v=0;this.pos=this.frac();this.pop=0;this.sag=0;this.sv=0;this.ex=0;this.exv=0;this.over=0;
    host.classList.add(o.sw?'kn-sw':'kn');host.tabIndex=0;host.setAttribute('role',o.sw?'switch':'slider');host.setAttribute('aria-label',o.label);
    const s=this.svg=document.createElementNS(NS,'svg');s.setAttribute('aria-hidden','true');this.p=['tr','fi','kb'].map(c=>{const p=document.createElementNS(NS,'path');p.setAttribute('class',c);s.append(p);return p});host.append(s);
    if(o.sw){host.addEventListener('click',()=>this.flip())}
    else{
      const mv=e=>{const r=host.getBoundingClientRect(),far=e.clientX<r.x+16?e.clientX-r.x-16:Math.max(0,e.clientX-r.x-r.width+16);this.over=Math.sign(far)*20*(1-1/(Math.abs(far)/45+1));if(far)this.wake();this.put(o.min+(o.max-o.min)*Math.max(0,Math.min(1,(e.clientX-r.x-16)/(r.width-32))))};
      let x0,y0,live=false;
      host.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;live=true;this.grab=1;host.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')mv(e);this.wake()});
      host.addEventListener('pointermove',e=>{if(live&&(e.pointerType==='mouse'||Math.abs(e.clientX-x0)>3||this.mv)){this.mv=1;mv(e)}});
      const up=e=>{if(!live)return;if(e.type==='pointerup'&&!this.mv)mv(e);live=false;this.mv=0;this.grab=0;this.over=0;this.wake()};host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);
    }
    host.addEventListener('keydown',e=>{const k=e.key,d=k==='ArrowRight'||k==='ArrowUp'?1:k==='ArrowLeft'||k==='ArrowDown'?-1:0;
      if(o.sw){if(k===' '||k==='Enter'){e.preventDefault();e.stopPropagation();this.flip()}return}
      if(d||k==='Home'||k==='End'){e.preventDefault();this.put(k==='Home'?o.min:k==='End'?o.max:+o.get()+d*Math.max(o.step,(o.max-o.min)/40))}});
    this.sync();
  }
  frac(){return this.sw?(this.get()?1:0):(this.get()-this.min)/(this.max-this.min)}
  flip(){this.set(!this.get());this.sync();window.tickSnd?.(.8)}
  put(v){v=Math.max(this.min,Math.min(this.max,Math.round(v/this.step)*this.step));v=+v.toFixed(3);if(v===+this.get())return;this.set(v);this.pop=1;this.sync();window.tickSnd?.(.6+this.frac())}
  sync(){const v=this.get();if(this.sw)this.el.setAttribute('aria-checked',!!v);else{const t=this.fmt?this.fmt(v):String(+(+v).toFixed(2));this.el.setAttribute('aria-valuemin',this.min);this.el.setAttribute('aria-valuemax',this.max);this.el.setAttribute('aria-valuenow',v);this.el.setAttribute('aria-valuetext',t);if(this.out)this.out.textContent=t}this.wake()}
  wake(){knobs.add(this)}
  run(dt){
    const W=this.el.clientWidth;if(!W)return true;const t=this.frac(),n=Math.max(1,Math.ceil(dt/.004)),h=dt/n,G=this.grab||this.hov*.5,K=this.grab?900:300,C=this.grab?48:22;
    for(let i=0;i<n;i++){this.v+=(K*(t-this.pos)-C*this.v)*h;this.pos+=this.v*h;this.gv+=(420*(G-this.g)-22*this.gv)*h;this.g+=this.gv*h;this.sv+=(500*((this.grab?7:0)+Math.abs(this.v)*2-this.sag)-16*this.sv)*h;this.sag+=this.sv*h;const kw=this.over?1400:520;this.exv+=(kw*(this.over-this.ex)-(this.over?52:11)*this.exv)*h;this.ex+=this.exv*h}
    if(window.CALM){this.pos=t;this.v=0;this.g=G;this.gv=0;this.sag=0;this.sv=0;this.ex=0;this.exv=0}
    this.pop=Math.max(0,this.pop-dt*5);if(this.out)this.out.style.transform=`scale(${1+this.pop*.18})`;this.draw(W);
    return Math.abs(t-this.pos)+Math.abs(this.v)+Math.abs(G-this.g)+Math.abs(this.gv)+this.pop+Math.abs(this.sv)+Math.abs(this.ex-this.over)+Math.abs(this.exv)<.02;
  }
  draw(W){
    const H=this.sw?36:44,y=H/2,pad=this.sw?17:16,L=W-2*pad,p=Math.max(-.06,Math.min(1.06,this.pos)),x=pad+L*p+this.ex,lo=pad+Math.min(0,this.ex)*(p<.5?1:0),hi=W-pad+Math.max(0,this.ex)*(p>.5?1:0),sag=Math.max(-8,Math.min(11,this.sag)),r=(this.sw?10:11)+4*this.g;
    const ky=y+sag;const [a,f,k]=this.p;
    if(this.sw){a.setAttribute('d',`M${pad} ${y}H${W-pad}`);f.setAttribute('d',`M${pad} ${y}H${x}`);f.style.opacity=Math.max(0,Math.min(1,p*1.5))}
    else{const c1=x-Math.min(46,(x-lo)*.6),c2=x+Math.min(46,(hi-x)*.6);
      a.setAttribute('d',`M${x} ${ky}C${(x+c2)/2} ${ky} ${(x+c2)/2} ${y} ${c2} ${y}H${hi}`);f.setAttribute('d',`M${lo} ${y}H${c1}C${(x+c1)/2} ${y} ${(x+c1)/2} ${ky} ${x} ${ky}`)}
    const m=3+9*Math.max(0,Math.min(1,p)),st=Math.min(.45,Math.abs(this.v)*L/2600+Math.abs(this.ex)/42),sx=Math.exp(st),sy=Math.exp(-st),rot=-Math.PI/2+(x-pad)/15;let d='';
    for(let i=0;i<m;i++){const q=i*2*Math.PI/m+rot;d+=(i?'L':'M')+(x+Math.cos(q)*r*sx).toFixed(2)+' '+((this.sw?y:ky)+Math.sin(q)*r*sy).toFixed(2)}
    k.setAttribute('d',d+'Z');
  }
}
function stepKnobs(dt){for(const k of [...knobs])if(k.run(dt)||!k.el.isConnected)knobs.delete(k)}
/* segmented choice with a pill that slides */
function segment(host,opts,get,set){
  host.innerHTML='<i></i>'+opts.map(([v,t])=>`<button data-v="${v}">${say(t)}</button>`).join('');
  const sync=()=>{const i=Math.max(0,opts.findIndex(o=>o[0]===get()));host.style.setProperty('--n',opts.length);host.style.setProperty('--at',i);host.style.removeProperty('--lean');const c=+host.dataset.cols||opts.length;host.style.setProperty('--cols',c);host.style.setProperty('--rows',Math.ceil(opts.length/c));host.style.setProperty('--col',i%c);host.style.setProperty('--row',Math.floor(i/c));host.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',opts[j][0]===get()))};
  host.addEventListener('click',e=>{const b=e.target.closest('button');if(b){set(b.dataset.v);sync();window.tickSnd?.(1)}});sync();return{sync};
}
