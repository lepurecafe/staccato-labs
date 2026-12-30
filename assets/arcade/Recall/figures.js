/* Cut-paper figures, drawn in layers so the scarf, hands and gait can move independently. */
(function(){
"use strict";
const tau=Math.PI*2;
function poly(c,a,fill,stroke,line=1){
  c.beginPath();c.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
  c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
}
function oval(c,x,y,w,h,fill,stroke,line=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
}
function path(c,a,col,w){
  c.beginPath();c.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
const glows={};
function glow(c,x,y,r,hex,intensity=1){
  if(!glows[hex]){
    const s=document.createElement('canvas');s.width=s.height=128;
    const g=s.getContext("2d"),l=g.createRadialGradient(64,64,0,64,64,64);
    l.addColorStop(0,hex);l.addColorStop(.42,hex+"66");l.addColorStop(1,hex+"00");
    g.fillStyle=l;g.fillRect(0,0,128,128);glows[hex]=s;
  }
  const a=c.globalAlpha;c.globalAlpha*=intensity;
  c.drawImage(glows[hex],x-r,y-r,2*r,2*r);c.globalAlpha=a;
}
function contact(c,x,y,s=1){
  oval(c,x,y+10,24*s,10*s,"#02040e80");oval(c,x,y+11,14*s,5*s,"#00091288")
}
function blade(c,x,y,a,size=1,back=false){
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
  glow(c,0,0,23,"#43feeb",back?.91:.53);
  poly(c,[19,0,-2,-4,-7,0,-2,4],back?"#ffffff":"#bffff9","#51efe1",1.3);
  poly(c,[19,0,-2,.2,-5,3,-2,4],"#35bdc9");
  path(c,[-6,0,-16,0],"#063e49",4);
  path(c,[-7,-1,-15,-1],"#d2fffc",1.25);
  path(c,[-7,-5,-5,0,-7,5],"#f2cc80",2);
  oval(c,-16,0,2.55,2.55,null,"#ffeaba",1.65);c.restore();
}
function hero(c,p,t) {
  const {x,y,angle:a,walk}=p;
  const k=Math.min(1,Math.hypot(p.vx,p.vy)/270);
  const bob=Math.cos(walk*2)*1.4*k+.5*Math.sin(t*3);
  c.save();c.translate(x,y);contact(c,0,0,1.12);
  if(p.dash>0)glow(c,0,0,58,"#7effdb",.6);
  if(p.inv>0) {
    oval(c,0,0,26,23,null,"#ffdd9b8c",1.5);
    if(Math.cos(t*31)>.4)c.globalAlpha*=.65;
  }
  c.lineJoin="round";c.lineCap="round";
  c.translate(0,bob);
  for(const s of [-1,1]){
    const b=Math.sin(walk)*5*s*k;
    path(c,[s*6,-3,s*10,7+b,s*12,14+b],"#050e1a",10);
    path(c,[s*7,3+b,s*11,10+b],"#d6d5b7",5);
    path(c,[s*8,4+b,s*10,7+b],"#68949a",3);
    path(c,[s*12,13+b,s*15,14+b],"#070e19",5)
  }
  const dr=Math.abs(p.vx)>35?-Math.sign(p.vx):-1;
  c.save();c.scale(dr*-1,1);
  for(let i=0;i<2;i++) {
    const b=Math.sin(t*9+i)*4+4*i-p.vy*.02;
    poly(c,[0,-9,-15,-6,-25-i*4,-9+b,-37-10*k,-3+b,-34-10*k,1+b,-49-12*k,-4+b,-37-10*k,-8+b,-24,-14+b,-9,-17],
      i?"#df3733":"#831627");
    path(c,[-10,-13,-24,-12+b,-33,-7+b,-42-10*k,-4+b],"#ff8260",1.3)
  }
  c.restore();
  poly(c,[-8,-16,7,-17,17,8,4,12,0,4,-4,11,-18,7],"#102334","#07131d",2);
  poly(c,[-7,-12,1,0,-12,8,-16,6],"#376173");
  poly(c,[8,-11,15,6,5,10,0,1],"#246373");
  path(c,[-15,6,-5,8,-1,4,5,9,14,6],"#dab974",1.7);
  path(c,[-9,-3,8,-3],"#d95137",5);
  for(const s of [-1,1]){
    const lift=(s*Math.cos(a)>0?1:0)*p.flash*31;
    poly(c,[s*7,-15,s*17,-12,s*(22+lift),-2,s*17,4,s*10,0],"#163a47","#071627",2);
    path(c,[s*18,-6,s*20,-2],"#e3d3ad",3.5);
    oval(c,s*(21+lift),0,3.5,3.4,"#191d25","#edc687");
  }
  c.save();c.translate(0,-6);c.rotate(a);
  blade(c,26+p.flash*35,0,0,.6);c.restore();
  oval(c,0,-13,12,10,"#081726");
  path(c,[-7,-11,0,-10,7,-11],"#90ffee",1.5);
  c.translate(0,-18);c.rotate(Math.sin(walk)*k*.04);
  oval(c,0,1.7,21,11.7,"#211a19","#091525",2);
  oval(c,0,0,21,11.5,"#dda759","#ffe4ab",1.3);
  const tipx=3*Math.cos(a),tipy=-6+Math.sin(a)*2;
  for(let i=0;i<26;i++){
    const u=i*tau/26,v=(i+1)*tau/26;
    const col=["#ffdb89","#cf8341","#ffe2a0","#dba050","#efb760"][(i*7)%5];
    poly(c,[tipx,tipy,19.5*Math.cos(u),10.8*Math.sin(u),19.5*Math.cos(v),10.8*Math.sin(v)],col);
    path(c,[tipx,tipy,19.5*Math.cos(v),10.8*Math.sin(v)],"#a45a3644",.65)
  }
  oval(c,tipx*.25,-1.6,17,9,null,"#7f421e88",1.1);
  oval(c,tipx,tipy,5.5,3,"#63402c","#f6df91");
  oval(c,tipx,tipy-1.5,2,1.5,"#193e43");
  c.restore();
}
function oni(c,e,t) {
  const s=Math.sin(e.walk),tilt=Math.sin(e.walk)*.075;
  c.save();c.translate(e.x,e.y);contact(c,0,0);
  c.translate(0,Math.cos(e.walk*2)*1.7);
  for(let q of [-1,1]){
    path(c,[5*q,3,10*q,12+5*q*s],"#0b101e",9);
    path(c,[8*q,10+5*q*s,12*q,11+5*q*s],"#8f4340",3);
  }
  c.rotate(tilt);
  poly(c,[-11,-12,-16,-1,-14,10,-7,7,-2,12,8,8,15,11,14,-7,7,-16],"#331c2a","#100e19",2);
  path(c,[-11,2,0,4,12,2],"#ae4536",3);
  path(c,[-8,7,-2,9,6,6],"#c27243",1.2);
  c.save();c.scale(Math.cos(e.angle)<0?-1:1,1);
  poly(c,[14,2,19,-16,28,-20,23,-5,17,4],"#c3a297","#0d1222",1.4);
  path(c,[16,1,21,-13,27,-19],"#ffe2b4",1.45);
  path(c,[19,-6,15,7],"#5b412d",4);
  path(c,[14,-1,21,2],"#9a7463",2);c.restore();
  for(let q of [-1,1]){
    poly(c,[7*q,-17,16*q,-13,20*q,-5,15*q,1,7*q,-5],"#9e2e35","#221021",1.7);
    path(c,[14*q,-13,18*q,-8,11*q,-10],"#ff7143",2.1);
    path(c,[15*q,-1,16*q,4],"#191526",6);
  }
  const dir=Math.cos(e.angle)*3;
  c.translate(dir,-9);
  poly(c,[-13,-6,-8,-14,0,-17,9,-14,13,-4,9,6,2,12,-6,10,-12,2],"#6a1f2c","#180e19",2);
  poly(c,[-11,-6,-5,-13,1,-14,9,-9,12,-3,6,3,0,7,-8,3],"#d73c38");
  for(let q of [-1,1]){
    poly(c,[6*q,-9,12*q,-13,16*q,-23,16*q,-11,10*q,-3],"#ead1ad","#462232",1.25);
    poly(c,[3*q,0,13*q,-5,10*q,4,3*q,6],"#2b1221");
    poly(c,[1.8*q,2,10*q,-1,7*q,3,3*q,4],"#ffda8b");
    path(c,[2*q,7,4*q,10],"#ffcb94",1.8)
  }
  path(c,[0,-9,0,-4],"#ffc07a",1.5);
  glow(c,0,1,15,"#ff3318",.26);
  c.restore();
}
function beast(c,e,t) {
  const running=e.turn>0,charge=e.attack>0;
  c.save();c.translate(e.x,e.y);contact(c,0,-1);
  c.rotate(e.angle);
  const k=Math.sin(e.walk*1.4)*4;
  for(let q of [-1,1]){
    poly(c,[-3,6*q,-13,14*q,-22+k*q,11*q,-12,8*q,-20,0],"#8d3529","#25111c",2);
    poly(c,[1,5*q,15,12*q,22-k*q,8*q,14,15*q,-5,9*q],"#d36530","#341021",1.7)
  }
  poly(c,[7,-11,-10,-12,-15,-5,-32,k,-13,5,-9,12,8,9],"#391627","#160b1c",2);
  path(c,[-27,k,-9,0,4,0],"#fa773a",2);
  c.translate(charge?-1:3,0);
  poly(c,[24,0,9,-13,-11,-19,-4,-6,-8,0,-4,6,-11,19,9,13],"#ee5a22","#26121c",2);
  for(let q of [-1,1]){
    poly(c,[18,0,6,4*q,-5,14*q,7,10*q,15,7*q],"#ffcd83");
    poly(c,[10,1*q,2,8*q,12,6*q],"#37111c");
    path(c,[6,6*q,10,4*q],"#fff5d5",1.7)
  }
  path(c,[1,0,9,0],"#ffeaab",2);
  glow(c,6,0,charge||running?32:19,"#ff591b",charge||running?.9:.3);c.restore();
}
function spirit(c,e,t){
  c.save();c.translate(e.x,e.y);contact(c,0,0,1.15);
  c.translate(0,Math.sin(t*3+e.id)*3-6);
  for(let q of [-1,1]){
    poly(c,[0,-5,18*q,-15,23*q,1,18*q,15,17*q,8,10*q,17,7*q,11,0,20],"#482a62","#141126",2);
    path(c,[20*q,-7,21*q,0,16*q,9],"#bd6fad",2);
    path(c,[23*q,-11,27*q,9],"#eeb46b",1.7)
  }
  oval(c,0,-8,15,19,"#952d58","#361735",2);
  oval(c,0,-8,10,16,"#ff684e","#ffb364",1.4);
  for(let i=-18;i<=3;i+=5)path(c,[-10,i,0,i+1,10,i],"#73334a",1.8);
  path(c,[-9,-25,9,-25],"#e6ae74",4);
  path(c,[-8,9,8,9],"#d29969",4);
  oval(c,0,-7,9,6,"#450b32");oval(c,0,-7,3.5,5,"#fffaca");
  glow(c,0,-7,24,"#ff8081",e.attack?.85:.45);
  for(let q=0;q<e.hp;q++){
    const a=(q-(e.hp-1)*.5)*10;
    poly(c,[a,-40,a+4,-36,a,-32,a-4,-36],"#f4acf5","#6e315c");
  }
  c.restore();
}
function enemy(c,e,t){
  c.save();c.lineCap="round";c.lineJoin="round";
  if(e.born>0){
    const a=Math.max(.04,1-e.born);
    oval(c,e.x,e.y,31-10*a,23-7*a,null,"#ff8059",1.8);
    glow(c,e.x,e.y,42,"#ff411c",a*.7);
    c.globalAlpha*=a*.75;
  }
  if(e.type==="d")beast(c,e,t);
  else if(e.type==="s")spirit(c,e,t);
  else oni(c,e,t);
  if(e.hurt>0)glow(c,e.x,e.y-6,38,"#ffffff",e.hurt/.18);
  c.restore();
}
window.Ink={path,poly,oval,glow,hero,enemy,blade}
})();
