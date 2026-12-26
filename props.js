/* The furniture of every maze, solid. One set for all of them: the first part, the second part and the endless floors are drawn by this file and by deep.js, nobody has a copy of his own.
   Same rule as in deep.js: the outline that can be touched lies in the plane z = 0, everything else goes down from it to the floor. A top is one flat colour, its walls one darker one.
     o the canvas, c {bg,ink,ac,hz}: colours as text, t the time of the maze, now the time of the picture */
const Props=(()=>{
const T2=Math.PI*2,F=Deep.F,{slab,slabs,ring,gon,rrect,at,dim,P,k}=Deep;
const comb=(e,h)=>{const n=Math.max(2,Math.round(e.len/27)),w=e.len/n,O=[],p=(a,z)=>O.push([e.x+e.dx*a+e.sx*z,e.y+e.dy*a+e.sy*z]);p(-e.len/2,-4);for(let i=0;i<n;i++){const a=-e.len/2+i*w;p(a+1,0);p(a+w/2,h*(i%2?1:.86));p(a+w-1,0)}p(e.len/2,-4);return O};
/* a turned box: u along, v across */
const box=(x,y,ux,uy,u0,u1,v0,v1,r=0)=>rrect((u0+u1)/2,(v0+v1)/2,Math.abs(u1-u0)/2,Math.abs(v1-v0)/2,r,r?3:0).map(([a,b])=>[x+ux*a-uy*b,y+uy*a+ux*b]);
const low=(o,fn)=>at(o,F,fn);
const M={
  spikes(o,e,h,c,rail){if(rail)low(o,()=>{o.strokeStyle=c.hz;o.globalAlpha*=rail;o.lineWidth=9;o.beginPath();o.moveTo(e.x-e.dx*(e.len/2-6)+e.sx*4,e.y-e.dy*(e.len/2-6)+e.sy*4);o.lineTo(e.x+e.dx*(e.len/2-6)+e.sx*4,e.y+e.dy*(e.len/2-6)+e.sy*4);o.stroke();o.globalAlpha/=rail});
    if(h>3){slab(o,comb(e,h),0,-30,c.hz);o.strokeStyle=c.hz;o.lineWidth=3;o.lineJoin='round';o.stroke()}},
  /* the groove it runs in, cut into the floor */track(o,e,c){low(o,()=>{const l=(w,s)=>{o.strokeStyle=s;o.lineWidth=w;o.lineCap='round';o.beginPath();if(e.orb)o.arc(e.x,e.y,e.orb,0,T2);else{o.moveTo(e.x-e.ax,e.y-e.ay);o.lineTo(e.x+e.ax,e.y+e.ay)}o.stroke()};l(13,c.line);l(7,c.pit)})},
  saw(o,X,Y,r,er,a,c){const O=[],n=12;for(let i=0;i<n;i++){const q=a+i*T2/n;O.push([X+Math.cos(q)*(er+3),Y+Math.sin(q)*(er+3)],[X+Math.cos(q+.34)*r*.8,Y+Math.sin(q+.34)*r*.8])}Deep.shade(o,X,Y,er*.95,.34);
    slab(o,ring(X,Y,9,10),-14,F,c.hub);slab(o,O,0,-14,c.hz);o.fillStyle=dim(c.hz,.72);o.beginPath();o.arc(X,Y,r*.52,0,T2);o.fill();o.fillStyle=c.floor;o.beginPath();o.arc(X,Y,r*.42,0,T2);o.fill();slab(o,ring(X,Y,r*.19,12),7,0,c.hz)},
  press(o,e,out,jit,c){const ux=-e.nx*e.side,uy=-e.ny*e.side,x=e.x+e.dx*jit,y=e.y+e.dy*jit,w=e.w/2;Deep.shade(o,x+ux*(out-10),y+uy*(out-10),Math.min(w,34),.3);
    slab(o,box(x,y,ux,uy,-20,out-12,-w+11,w-11),-4,F+10,c.hub);o.fillStyle=c.floor;for(let i=0;i<4;i++){const u=out-46-i*26;if(u<-20)break;Deep.path(o,box(x,y,ux,uy,u,u+9,-w+11,w-11),-4);o.fill()}slab(o,box(x,y,ux,uy,out-20,out,-w,w,7),0,F+4,c.hz)},
  mine(o,X,Y,e,now,c){Deep.shade(o,X,Y,e.r*.95,.4);o.fillStyle=c.glow;o.beginPath();o.arc(X,Y,e.r+12+4*Math.sin(now*4+e.ph*9),0,T2);o.fill();const S=[];for(let i=0;i<8;i++){const a=i*T2/8+now*.4,u=Math.cos(a),v=Math.sin(a);S.push(box(X,Y,u,v,e.r*.55,e.r+5,-3.6,3.6,3))}slabs(o,S,0,-9,c.hz,c.hz);slab(o,ring(X,Y,e.r*.8,24),2,-22,c.hz);slab(o,ring(X,Y,e.r*.42,18),9,2,c.hz);o.fillStyle=c.bg;const p=P(X,Y,9);o.beginPath();o.arc(p[0],p[1],e.r*.27,0,T2);o.fill()},
  post(o,X,Y,on,c){slab(o,ring(X,Y,13,16),0,F,on?c.hz:c.hub);o.fillStyle=on?c.ink:c.floor;o.beginPath();o.arc(X,Y,5,0,T2);o.fill()},
  /* what a ray throws on the floor below it */glow(o,x0,y0,x1,y1,w,c){low(o,()=>{o.strokeStyle=c.glow;o.lineWidth=w;o.lineCap='round';o.beginPath();o.moveTo(x0,y0);o.lineTo(x1,y1);o.stroke()})},
  hub(o,X,Y,t,c){slab(o,gon(X,Y,27,8,t),2,F,c.hz);slab(o,ring(X,Y,10,14),7,2,c.ink)},
  door(o,d,j,open,c){const v=d.hw<d.hh,l=(v?d.hh:d.hw)*(1-open);if(l<1)return;const L=[];for(const s of[-1,1]){const X=v?d.x+j-d.hw:s<0?d.x-d.hw:d.x+d.hw-l,Y=v?(s<0?d.y-d.hh:d.y+d.hh-l):d.y+j-d.hh,w=v?d.hw*2:l,h=v?l:d.hh*2;L.push([X,Y,w,h])}
    slabs(o,L.map(([X,Y,w,h])=>rrect(X+w/2,Y+h/2,w/2,h/2,6)),0,F,c.ac,c.ac);/* a seam down the middle of each wing */o.strokeStyle=dim(c.ac,.74);o.lineWidth=3;o.lineCap='round';o.beginPath();for(const[X,Y,w,h]of L){if(v&&h>30){o.moveTo(X+w/2,Y+13);o.lineTo(X+w/2,Y+h-13)}else if(!v&&w>30){o.moveTo(X+13,Y+h/2);o.lineTo(X+w-13,Y+h/2)}}o.stroke()},
  plug(o,X,Y,q,n,c){slab(o,ring(X,Y,43*q,28),6,0,c.ac);const p=P(X,Y,6);o.fillStyle=c.bg;o.beginPath();o.arc(p[0],p[1],37*q,0,T2);o.fill();o.strokeStyle=c.ac;o.lineWidth=5;Deep.path(o,gon(X,Y,29*q,n),6);o.stroke();return p},
  knob(o,X,Y,s,on,now,c){Deep.shade(o,X,Y,29,.3);slab(o,ring(X,Y,30,24),F+14,F,c.hub);const a=on?0:now,z=on?F+22:0;slab(o,gon(X,Y,21*s,5,a),z,F+14,on?c.ink:c.ac);if(!on){const p=P(X,Y,0);o.fillStyle=dim(c.ac,.78);o.beginPath();o.arc(p[0],p[1],7,0,T2);o.fill()}},
  /* a shaft with no bottom, for the gates that lead from one place to another */shaft(o,e,now,c){Deep.pit(o,gon(e.x,e.y,e.r,6,now*.5),F,F-150,c.ac,dim(c.ac,.34));for(let i=0;i<3;i++)at(o,F-i*34,()=>{o.save();o.translate(e.x,e.y);o.rotate(now*(i%2?-1.4:1.1)+i);o.globalAlpha*=1-i*.25;o.strokeStyle=c.ac;o.lineWidth=6-i;o.beginPath();for(let q=0;q<=6;q++)o.lineTo(Math.cos(q/6*T2)*(e.r-i*8),Math.sin(q/6*T2)*(e.r-i*8));o.stroke();o.restore()})},
  gem(o,X,Y,r,c){const O=[[X,Y-r*1.15],[X+r,Y-r*.2],[X,Y+r*1.25],[X-r,Y-r*.2]];slab(o,O,0,-7,c.ac)}};
return M})();
