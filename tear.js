/* How a picture really breaks. Studied from photographs of failing graphics cards and half recovered image files:
     1 the pieces are never equally long. A row of memory is read in small bursts, so a broken run is one, two, three ... bursts long,
       mostly short, now and then very long, and rarely stops in the middle of one
     2 but where they end is not random: every run on the screen begins and ends on the same invisible columns
     3 thickness is a mixture: many hairlines, some thin bands, a few thick ones, never a regular stripe
     4 neighbouring rows often break in the same places, which makes ragged blocks; then for a while a row is whole again
     5 the damage has a middle where it is dense and frays out towards its ends, and all of one clump slips the same way
   Everything here is only numbers: who draws decides what a run shows. */
const Tear=(()=>{
const rng=s=>{let a=s>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* thickness of the next row */
const thick=(r,u)=>{const q=r();return Math.max(1,Math.round(u*(q<.46?1:q<.68?2:q<.82?3+r()*2:q<.94?6+r()*6:14+r()*16)))};
/* length in bursts: 1 most often, with a long tail */
const many=r=>{let n=1;const p=r()<.18?.86:.52;while(n<40&&r()<p)n++;return n};
/* the runs of one row, [from,to,from,to...], between 0 and w. fill 0..1: how much of it is broken, at(x) 0..1: how much here */
function row(r,w,cell,fill,at){const out=[];let x=0;while(x<w){const k=fill*(at?at((x+cell/2)/w):1);if(r()<k*.62+.02*k){let n=many(r)*cell;if(r()<.12)n=cell*(r()<.5?.25:.5);const b=Math.min(w,x+n);out.push(x,b);x=Math.ceil((b+.01)/cell)*cell;if(r()<.35)x+=cell}else x+=cell}return out}
/* all rows of an area: [{y,h,seg}] with whole stretches in between */
function rows(r,w,h,o={}){const u=o.unit||1,cell=o.cell||16,fill=o.fill??.5,out=[];let y=0,last=null,quiet=0;while(y<h){const H=Math.min(h-y,thick(r,u));if(quiet>0)quiet-=H;else{const v=o.v?o.v((y+H/2)/h):1;if(r()>v*(.55+.45*fill)){quiet=u*(2+r()*r()*40)}else{let s;if(last&&r()<.42){s=last.slice();/* one end moves by a burst */if(r()<.5&&s.length){const i=s.length-1-(r()*2|0);s[i]=Math.max(0,Math.min(w,s[i]+(r()<.5?-cell:cell)));if(s[i|1]<=s[i&~1])s.splice(i&~1,2)}}else s=row(r,w,cell,fill*v,o.at);if(s.length)out.push({y,h:H,s});last=s}}y+=H}return out}
/* the pieces of a torn area, ready to be put back in the wrong place: x y w h, dx dy, k (0..1, whatever the painter likes). Offsets are bursts too */
function clump(seed,x0,y0,w,h,o={}){const r=rng(seed),cell=o.cell||18,far=o.far||60,hump=u=>Math.max(0,1-Math.abs(u*2-1)**2.2),mid=.25+r()*.5,at=o.even?null:u=>Math.max(.08,1-Math.abs(u-mid)*1.7);let slip=(r()*2-1)*far;const out=[];
  for(const q of rows(r,w,h,{unit:o.unit||1.5,cell,fill:o.fill??.6,at,v:o.even?null:hump})){if(r()<.24)slip=(r()*2-1)*far*(r()<.2?1.8:1);const own=r()<.2?(r()-.5)*far:0;for(let i=0;i<q.s.length;i+=2)out.push({x:x0+q.s[i],y:y0+q.y,w:q.s[i+1]-q.s[i],h:q.h,dx:Math.round((slip+own)/(cell/2))*cell/2,dy:r()<.1?Math.round((r()*2-1)*12):0,k:r()})}
  return out}
return{rng,row,rows,clump,thick,many}})();
