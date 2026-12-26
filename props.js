/* The furniture of every maze, solid. One set for all of them: the first part, the second part and the endless floors are drawn by this file and by deep.js, nobody has a copy of his own.
   A mix on purpose: the building is solid (rock, doors, buttons), whatever hurts or shines is flat (spikes, saws, presses, mines, rays, gates, gems), so that danger is read at a glance.
   Same rule as in deep.js: the outline that can be touched lies in the plane z = 0, everything else goes down from it to the floor. A top is one flat colour, its walls one darker one.
     o the canvas, c {bg,ink,ac,hz}: colours as text, t the time of the maze, now the time of the picture */
const Props=(()=>{
const T2=Math.PI*2,F=Deep.F,{slab,slabs,ring,gon,rrect,dim,P}=Deep;
const M={
  door(o,d,j,open,c){const v=d.hw<d.hh,l=(v?d.hh:d.hw)*(1-open);if(l<1)return;const L=[];for(const s of[-1,1]){const X=v?d.x+j-d.hw:s<0?d.x-d.hw:d.x+d.hw-l,Y=v?(s<0?d.y-d.hh:d.y+d.hh-l):d.y+j-d.hh,w=v?d.hw*2:l,h=v?l:d.hh*2;L.push([X,Y,w,h])}
    slabs(o,L.map(([X,Y,w,h])=>rrect(X+w/2,Y+h/2,w/2,h/2,6)),0,F,c.ac,c.ac);/* a seam down the middle of each wing */o.strokeStyle=dim(c.ac,.74);o.lineWidth=3;o.lineCap='round';o.beginPath();for(const[X,Y,w,h]of L){if(v&&h>30){o.moveTo(X+w/2,Y+13);o.lineTo(X+w/2,Y+h-13)}else if(!v&&w>30){o.moveTo(X+13,Y+h/2);o.lineTo(X+w-13,Y+h/2)}}o.stroke()},
  plug(o,X,Y,q,n,c){slab(o,ring(X,Y,43*q,28),6,0,c.ac);const p=P(X,Y,6);o.fillStyle=c.bg;o.beginPath();o.arc(p[0],p[1],37*q,0,T2);o.fill();o.strokeStyle=c.ac;o.lineWidth=5;Deep.path(o,gon(X,Y,29*q,n),6);o.stroke();return p},
  knob(o,X,Y,s,on,now,c){Deep.shade(o,X,Y,29,.3);slab(o,ring(X,Y,30,24),F+14,F,c.hub);const a=on?0:now,z=on?F+22:0;slab(o,gon(X,Y,21*s,5,a),z,F+14,on?c.ink:c.ac);if(!on){const p=P(X,Y,0);o.fillStyle=dim(c.ac,.78);o.beginPath();o.arc(p[0],p[1],7,0,T2);o.fill()}}};
return M})();
