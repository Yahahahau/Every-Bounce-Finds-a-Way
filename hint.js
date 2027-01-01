/* the tip card at the bottom: a drop of jelly that jumps in, spreads into a card,
   and gathers itself up again before it falls away. Only transforms and one SVG path move. */
const Hint=(()=>{
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,el=document.getElementById('hint'),tx=el.querySelector('.tx'),path=el.querySelector('path'),D=46,DT=1/120;
  const S=(x,k,d)=>({x,v:0,t:x,k,d}),go=s=>{s.v+=(s.k*(s.t-s.x)-s.d*s.v)*DT;s.x+=s.v*DT};
  const y=S(0,300,19),w=S(D,330,20),h=S(D,420,21),top=S(0,520,13),side=S(0,480,12),press=S(0,600,16);
  let state='off',t=0,acc=0,last=0,raf=0,W=0,H=0,lines=[];

  const n2=v=>v.toFixed(1),lerp=(a,b,u)=>a+(b-a)*u,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  /* a rounded card with continuous corners whose edges can bow */
  function shape(cx,by,w,h,tb,sb){
    const x0=cx-w/2,x1=cx+w/2,y0=by-h,y1=by,round=cl(1-(w-h)/h,0,1);
    const e=Math.min(lerp(27,h/2,round),w/2,h/2),k=e*lerp(.28,.448,round),mx=cx,my=(y0+y1)/2,lx=Math.max(0,w/2-e),ly=Math.max(0,h/2-e);
    const hz=(ax,bx,yy,b)=>{const q=(bx-ax)*.22;return `C${n2(ax+q)} ${n2(yy)} ${n2(mx-q)} ${n2(yy-b)} ${n2(mx)} ${n2(yy-b)}C${n2(mx+q)} ${n2(yy-b)} ${n2(bx-q)} ${n2(yy)} ${n2(bx)} ${n2(yy)}`};
    const vt=(ay,by,xx,b)=>{const q=(by-ay)*.22;return `C${n2(xx)} ${n2(ay+q)} ${n2(xx+b)} ${n2(my-q)} ${n2(xx+b)} ${n2(my)}C${n2(xx+b)} ${n2(my+q)} ${n2(xx)} ${n2(by-q)} ${n2(xx)} ${n2(by)}`};
    const t2=tb*cl(lx/80-.1,0,1),s2=sb*cl(ly/60,0,1);   /* short edges barely bow, or they grow knobs */
    return `M${n2(x0+e)} ${n2(y0)}`+hz(x0+e,x1-e,y0,t2)+
      `C${n2(x1-k)} ${n2(y0)} ${n2(x1)} ${n2(y0+k)} ${n2(x1)} ${n2(y0+e)}`+vt(y0+e,y1-e,x1,s2)+
      `C${n2(x1)} ${n2(y1-k)} ${n2(x1-k)} ${n2(y1)} ${n2(x1-e)} ${n2(y1)}`+hz(x1-e,x0+e,y1,t2*.35)+
      `C${n2(x0+k)} ${n2(y1)} ${n2(x0)} ${n2(y1-k)} ${n2(x0)} ${n2(y1-e)}`+vt(y1-e,y0+e,x0,-s2)+
      `C${n2(x0)} ${n2(y0+k)} ${n2(x0+k)} ${n2(y0)} ${n2(x0+e)} ${n2(y0)}Z`;
  }
  const measure=()=>{if(tx.offsetWidth){W=tx.offsetWidth;H=tx.offsetHeight}};
  const newLines=delay=>{lines=[...tx.children].map((e,i)=>({e,a:S(0,380,19),from:delay+i*.075}))};

  function step(){
    t+=DT;
    if(state==='in'){
      const open=t>.17;w.t=open?W:D;h.t=open?H:D;y.t=0;
      for(const l of lines)l.a.t=t>l.from?1:0;
    }else if(state==='out'){
      for(const l of lines){l.a.t=0;l.a.k=900;l.a.d=55}
      if(t<.11){w.t=W*1.05;h.t=H*.9;press.t=1}                 /* a breath in before leaving */
      else{w.t=D;h.t=D;press.t=0}
    }
    if(state==='out'&&t>.19){y.v+=(t<.23?-7000:5200)*DT;y.x+=y.v*DT}else{if(state==='out')y.t=7;go(y)}
    top.t=cl(-y.v*.012,-11,11);side.t=cl(-w.v*.006,-7,9);
    go(w);go(h);go(top);go(side);go(press);for(const l of lines)go(l.a);
    if(state==='out'&&y.x>H+120){state='off';el.style.visibility='hidden'}
  }
  function paint(){
    if(!W)return;
    const fast=cl(Math.abs(y.v)/2600,0,.55),sm=cl(1-(w.x-D)/(D*2),0,1),st=1+fast*(.25+.75*sm);   /* a small drop stretches far more than a wide card */
    const ww=Math.max(16,w.x/Math.pow(st,.8)),hh=Math.max(16,h.x*st);
    path.setAttribute('d',shape(W/2,H+y.x,ww,hh,top.x,side.x));
    const lift=H+y.x-hh/2-H/2;
    tx.style.transform=`translateY(${n2(lift)}px) scale(${n2(cl(ww/W,.4,1.08))},${n2(cl(hh/H,.6,1.06))})`;
    for(const l of lines){const a=l.a.x;l.e.style.opacity=cl(a*1.4,0,1);l.e.style.transform=`translateY(${n2((1-a)*16)}px) scale(${(.6+.4*a).toFixed(3)})`}
  }
  const settled=()=>state==='in'&&t>.7&&[y,w,h,top,side,...lines.map(l=>l.a)].every(s=>Math.abs(s.x-s.t)<.06*(s===y||s===w||s===h?4:1)&&Math.abs(s.v)<2);
  function frame(now){
    raf=0;acc+=Math.min(.05,(now-last)/1000);last=now;measure();
    while(acc>=DT&&state!=='off'){acc-=DT;if(W)step()}
    paint();
    if(state!=='off'&&!settled())wake();
  }
  const wake=()=>{if(!raf){raf=requestAnimationFrame(frame)}};
  const start=()=>{if(!raf){last=performance.now();acc=0;wake()}};

  function enter(){
    el.style.visibility='';state='in';t=0;measure();
    if(calm){el.classList.add('still');return}
    y.x=(H||70)+90;y.v=-1250;w.x=h.x=D;w.v=h.v=top.x=top.v=side.x=side.v=press.x=press.v=0;w.t=h.t=D;
    newLines(.24);paint();start();
  }
  function kick(){        /* already on screen: the card gives a wobble and the new words hop in */
    if(calm)return;t=.2;state='in';y.v-=230;top.v+=200;side.v+=170;newLines(.22);paint();start();
  }
  new ResizeObserver(()=>{if(state==='in'){measure();start()}}).observe(tx);
  el.style.visibility='hidden';
  return{
    set(html){
      const box=document.createElement('div');box.innerHTML=html;
      const kids=[...box.childNodes].map(n=>{const s=n.nodeType===3?document.createElement('span'):n;if(s!==n)s.textContent=n.textContent;s.classList.add('ln');return s});
      const next=kids.map(k=>k.outerHTML).join('');if(next===tx.innerHTML.replace(/ style="[^"]*"/g,''))return;
      tx.innerHTML=next;if(state==='in')kick();else lines=[];
    },
    show(fresh){if(fresh||state!=='in')enter()},
    hide(){if(state!=='in')return;if(calm){state='off';el.style.visibility='hidden';return}state='out';t=0;start()},
    /* no entrance: it lies there already */rest(){if(calm||state!=='in')return;measure();if(!W)return;t=1;y.x=y.t=y.v=0;w.x=w.t=W;h.x=h.t=H;for(const s of[w,h,top,side,press])s.v=0;top.x=top.t=side.x=side.t=press.x=press.t=0;newLines(0);for(const l of lines){l.a.x=l.a.t=1;l.a.v=0}paint()},
    get state(){return state}
  };
})();
