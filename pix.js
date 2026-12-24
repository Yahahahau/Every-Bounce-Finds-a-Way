/* Pixels: what lies behind a menu goes dark and falls apart into bigger and bigger squares; closing the menu puts it together again. */
const Pix=(()=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,a=document.createElement('canvas'),b=document.createElement('canvas'),g=a.getContext('2d'),h=b.getContext('2d');let k=0,to=0;
return{get k(){return k},get moving(){return k!==to},set(v){k=v},
  step(real,on){to=on?1:0;if(calm){k=to;return}k=to>k?Math.min(to,k+real/.5):Math.max(to,k-real/.55)},
  draw(x,cv,W,H,D){if(k<=0)return;const e=k*k*(3-2*k),S=Math.max(11,Math.min(19,Math.min(W,H)/40)),s=calm?1:Math.round(1+(S-1)*e);
    x.save();x.setTransform(1,0,0,1,0,0);
    if(s>1){const n=Math.ceil(W/s/2)*2,m=Math.ceil(H/s/2)*2,w=n*s,q=m*s,u=(w-W)/2/s,v=(q-H)/2/s;if(b.width!==n||b.height!==m){b.width=n;b.height=m}const c=Math.min(4,Math.max(1,s/2|0));a.width=n*c;a.height=m*c;g.imageSmoothingQuality='medium';g.drawImage(cv,0,0,a.width,a.height);g.drawImage(cv,u*c,v*c,W/s*c,H/s*c);h.imageSmoothingQuality='medium';h.drawImage(a,0,0,n,m);x.imageSmoothingEnabled=false;x.drawImage(b,(W-w)/2*D,(H-q)/2*D,w*D,q*D)}
    x.globalAlpha=.6*e;x.fillStyle='#07060d';x.fillRect(0,0,cv.width,cv.height);x.restore()}}})();
