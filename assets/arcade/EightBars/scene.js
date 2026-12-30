/* Original cutaway city and museum. Only moving parts redraw on each frame. */
(function(){
'use strict';
const {layout:L,CHANNELS,on,guard,target,zone,TPB}=EightRules;
const W=1440,H=504,FLOOR=400,tau=Math.PI*2;
const {cos,sin,abs,pow}=Math,ink='#0b1426',gold='#f7ce74',sea='#74dcd8',coral='#ff916d';
const sans='"Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let c,seed=2;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,fill,stroke,width=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(points,color,width=1){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function poly(points,fill,stroke,width){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width||1;c.strokeStyle=stroke;c.stroke()}
}
function mix(x,y,x2,y2,...stops){
  const grad=c.createLinearGradient(x,y,x2,y2);
  stops.forEach((v,i)=>grad.addColorStop(i/(stops.length-1),v));return grad
}
const vert=(y,y2,...stops)=>mix(0,y,0,y2,...stops);
function glow(x,y,r,color,opacity=.7){
  c.save();c.globalAlpha*=opacity;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.32,color+'70');g.addColorStop(1,color+'00');
  box(x-r,y-r,r*2,r*2,g);c.restore()
}
function text(str,x,y,px,color=gold,font=sans,weight=700,align='center'){
  c.font=weight+' '+px+'px '+font;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function dot(x,y,r,col){oval(x,y,r,r,col)}
function dim(x,y,w,h,col,stroke,thickness=1){
  poly([x,y-h,x+w,y,x,y+h,x-w,y],col,stroke,thickness)
}
function strokeRect(x,y,w,h,col,th=1){c.lineWidth=th;c.strokeStyle=col;c.strokeRect(x,y,w,h)}
function eight(x,y,size,col){
  c.save();c.translate(x,y);c.scale(size,size);
  c.beginPath();c.moveTo(-13,0);c.bezierCurveTo(-13,-16,12,16,12,0);c.bezierCurveTo(12,-16,-13,16,-13,0);
  c.lineWidth=2.4;c.strokeStyle=col;c.stroke();
  c.restore()
}
function city(){
  seed=815;
  box(0,0,W,H,vert(0,455,'#10162e','#1a305a','#615075','#e49166','#354662'));
  glow(684,163,356,'#ffa468',.59);
  dot(687,147,88,'#f2c78c');dot(687,147,85,'#ffdd9b');
  for(let i=0;i<15;i++){
    const x=634+rand()*82,y=97+rand()*108,r=rand()*9;
    oval(x,y,r,r*.81,'#e8a37035')
  }
  for(let i=0;i<190;i++){
    const x=rand()*W,y=rand()*240;
    if((x-687)**2+(y-147)**2>8040)dot(x,y,rand()*.82+.2,'#f6e6ba99')
  }
  for(let i=0;i<86;i++){
    const x=rand()*W,y=65+rand()*185,w=rand()*192+60;
    poly([x,y+4,x+w*.36,y-4,x+w,y-7,x+w*.8,y+1],i%3?'#9c779255':'#272b505e')
  }
  for(let layer=0;layer<4;layer++){
    const palette=['#655779','#454464','#223450','#13263c'][layer];
    const side=['#4f496b','#2f3956','#192b48','#101c31'][layer];
    let x=-20;
    while(x<W+10){
      const w=22+Math.floor(rand()*49)+layer*15;
      const y=190+layer*43+(rand()-.53)*(128+layer*22);
      const e=Math.floor(w*.19);
      if(rand()<.55){
        box(x+e,y-10,w*.64,11,side);
        box(x+w*.45,y-28,1.5,28,side);
        dot(x+w*.45,y-28,1.6,'#fe7370')
      }
      if(rand()<.25){
        for(let i=1;i<4;i++)box(x+i*w*.1,y-i*9,w-i*w*.2,10,side);
        line([x+w*.5,y-25,x+w*.5,y-51],gold,1);
      }
      box(x,y,w,H-y,palette);box(x+w-e,y,e,H-y,side);
      box(x,y,w,1.4,'#cd8c7787');
      const pitch=6+layer*2;
      for(let i=x+4;i<x+w-e-5;i+=pitch){
        for(let j=y+6;j<393;j+=pitch*1.45){
          if(rand()<.55)box(i,j,pitch*.47,3+layer*1.4,rand()<.5?'#ffbe7775':rand()<.6?'#fbdaa63d':'#7199b459')
        }
      }
      x+=w+rand()*6;
    }
  }
  box(0,325,W,H-325,vert(325,H,'#21325803','#0c182d'));
}
function tower(x,y){
  c.save();c.translate(x,y);
  box(-46,0,92,340,'#0b1e33');box(-40,0,80,320,'#192a44');
  for(let i=-29;i<=27;i+=11)box(i,21,5,160,i%2?'#f8c28355':'#091728');
  for(const s of [-1,1]){
    box(s*41-3,0,6,182,'#446078');
    for(let i=-35;i<200;i+=32)box(s*40-3,i,4,14,'#edc278');
  }
  box(-51,-15,102,21,'#101429');
  box(-43,-53,86,75,'#242d49');
  poly([-56,-48,-25,-78,-13,-82,0,-137,13,-82,25,-78,56,-48],'#0a192d','#b07461',1.6);
  line([-51,-48,52,-48],'#f9cb83',2);
  line([0,-131,0,-159],'#e5a474',1.3);dot(0,-158,2,gold);
  glow(0,-15,78,'#ffc56b',.48);
  dot(0,-15,35,'#916557');dot(0,-15,33,'#fff0b8');
  oval(0,-15,29,29,null,'#794635',1.35);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;dot(cos(a)*24,-15+sin(a)*24,1.6,'#59433a');
  }
  line([-13,-28,0,-15,14,-31],ink,3);
  dot(0,-15,3,ink);c.restore()
}
function trainTrack(){
  for(let i=0;i<6;i++){
    const x=i*260-120;
    box(x,339,33,134,'#0b1527');
    line([x-74,343,x+16,401,x+105,343],'#0b1527',16);
    for(let j=0;j<8;j++)line([x+j*32,346,x+j*32+15,326,x+j*32+33,346],'#0d1a2c',3);
  }
  box(0,336,W,16,'#0a1526');box(0,346,W,2,'#635263');box(0,328,W,6,'#1b2845');
}
function train(t){
  const d=reduce?0:(t*38)%542;
  c.save();c.translate(d,0);
  for(let i=-2;i<4;i++){
    const x=i*271;
    box(x,272,266,53,'#141d32');box(x+5,269,249,3,'#3d4055');
    box(x+3,281,260,4,'#8a4b5c');box(x+5,289,255,27,'#5d424e');
    box(x,315,265,6,'#db765a');
    for(let j=0;j<10;j++){
      const a=x+j*25+9;
      box(a,288,19,18,'#081625');box(a+2,289,15,15,vert(291,304,'#ffda85','#d5714e'));
      if((j+i)%3!==0){
        dot(a+11,299,3.5,'#4e2e43');box(a+6,301,10,3,'#4e2e43');
      }
      box(a+3,290,12,2,'#ffedb7');
    }
    for(const l of [x+6,x+255])box(l,283,4,33,'#213047');
    glow(x+127,294,124,'#ff934f',.11);box(x+4,325,253,4,ink);
  }
  c.restore()
}
function roof(){
  for(const x of [0,1343]){
    box(x,83,93,340,'#0c1725');
    for(let i=0;i<10;i++){
      box(x+5,91+i*32,55,19,'#182638');box(x+19,96+i*32,29,11,'#8e644a');
    }
    box(x,69,120,14,'#25314a');
  }
  for(const x of [120,1162,1308]){
    box(x-4,65,8,350,ink);box(x-18,85,36,2,'#101728');
    box(x-16,79,2,9,'#fac56d');box(x+14,79,2,9,'#fac56d');
  }
  for(let i=0;i<2;i++){
    c.beginPath();c.moveTo(0,21+14*i);
    c.quadraticCurveTo(193,145+32*i,437,58);
    c.quadraticCurveTo(727,-27+i*10,887,11);
    c.quadraticCurveTo(1065,132+20*i,1440,14);
    c.strokeStyle='#0a1529';c.lineWidth=2+i;c.stroke()
  }
  box(0,402,W,102,vert(404,H,'#273654','#111c2d','#081321'));
  for(let i=0;i<60;i++)box(rand()*W,410+rand()*94,rand()*120,rand()*1.9,'#91aed632');
  for(let i=0;i<16;i++)line([i*95,456,i*95+32,465],'#efa87024',1);
  box(950,360,490,48,'#0e1b2d');box(944,354,500,8,'#697790');box(944,356,500,3,'#ad907d');
  for(let i=0;i<32;i++)box(974+14*i,369,2,28,'#16293f');
  box(0,394,346,12,'#0a1829');box(0,392,349,3,'#7288a3');
  for(const x of [50,118,259,362,1042,1385]){
    c.save();c.translate(x,400);
    for(let i=0;i<3;i++){box(-26,-15-i*8,52,6,'#111d30');box(-27,-17-i*8,54,2,'#395069')}
    c.restore()
  }
  // Security dog on the opposite roof.
  c.save();c.translate(1203,352);
  poly([-36,-16,-24,-28,-11,-28,-4,-26,12,-25,20,-33,26,-21,33,-17,32,-9,20,-8,12,-3,9,0,0,0,-3,-12,-13,-13,-19,0,-26,0,-27,-15,-36,-21,-45,-31,-36,-27],ink,'#c29077',1.3);
  poly([12,-21,19,-36,19,-23],ink);line([7,-23,19,-13],coral,3.2);
  dot(23,-19,1.5,gold);c.restore();
  for(const lamp of [1046,1352]){
    box(lamp,249,4,112,ink);line([lamp,274,lamp-20,253,lamp+2,245,lamp+25,252,lamp+1,273],ink,4);
    box(lamp-8,236,20,32,'#ffc686');box(lamp-10,233,24,4,'#101a29');box(lamp-10,263,24,4,'#101a29');
    glow(lamp+1,252,84,'#ff9d40',.57);box(lamp-4,239,12,22,'#ffe4a3');
  }
}
function normanArch(x,y,w,h){
  c.beginPath();c.moveTo(x-w/2,y+h);c.lineTo(x-w/2,y+w/2);
  c.arc(x,y+w/2,w/2,Math.PI,2*Math.PI);c.lineTo(x+w/2,y+h);
}
function veranda(x,y,w,h){
  normanArch(x,y,w,h);c.strokeStyle='#080f1b';c.lineWidth=22;c.stroke();
  c.strokeStyle='#876647';c.lineWidth=13;c.stroke();
  c.strokeStyle='#2b2530';c.lineWidth=10;c.stroke();
  c.strokeStyle='#cd9865';c.lineWidth=1.5;c.stroke();
  const r=w/2;
  c.save();c.beginPath();normanArch(x,y,w,h);c.clip();
  box(x-r,y,w,h,vert(y,y+h,'#261f3810','#0a213879','#18283c91'));
  const cy=y+r;
  for(let i=0;i<=12;i++){
    const a=i*Math.PI/12;
    line([x,cy,x+cos(a)*r,y+r-sin(a)*r],'#101a2b',5);
    line([x+1,cy,x+1+cos(a)*r,y+r-sin(a)*r],'#ab815d',.85)
  }
  for(const k of [.37,.6,.91]){
    c.beginPath();c.arc(x,cy,r*k,Math.PI,tau);c.strokeStyle='#14212c';c.lineWidth=5;c.stroke();
    c.strokeStyle='#b68b58';c.lineWidth=.95;c.stroke()
  }
  for(let i=-3;i<=3;i++){
    const a=x+i*w/7;
    box(a-3,cy,6,h,'#111f30');box(a-2,cy,1.3,h,'#84674c');
  }
  for(let i=0;i<4;i++)box(x-r,cy+62*i,w,6,'#172432');
  poly([x-r+26,y+12,x-r+83,y+12,x+43,387,x-10,387],'#b0d6d712');
  poly([x-r+141,y+12,x-r+165,y+12,x+121,387,x+92,387],'#a1b6e408');
  c.restore();
  box(x-r-11,y+h,w+22,10,'#c59256');box(x-r-13,y+h+3,w+26,13,'#352731');
}
function column(x){
  c.save();c.translate(x,0);
  box(-32,15,64,369,mix(-32,0,32,0,'#080f1a','#36465b','#152434','#111624'));
  for(let i=-3;i<=3;i++){
    box(i*7-1.5,102,3,234,i===0?'#3d5261':'#0c1e30');
    box(i*7-2.5,102,1,234,'#b68b624a')
  }
  for(const n of [-1,1]){
    line([n*27,76,n*27,354],'#7b694a',1.7);
    line([n*21,79,n*21,349],'#161b2a',2);
    poly([n*23,106,n*22,78,n*28,78,n*25,108],'#9c7245');
  }
  for(let i=0;i<6;i++){
    const a=32+i*3;
    box(-a,76-i*8,a*2,9,i%2===0?'#57413b':'#182633');
    box(-a,76-i*8,a*2,2.6,i%2===0?'#c59960':'#755338');
    box(-a,334+i*10,a*2,11,i%2===0?'#3d3434':'#182031');
    box(-a,336+i*10,a*2,2,i%2===0?'#896448':'#cd9a61');
  }
  box(-47,394,94,6,'#050e1a');
  poly([-9,72,-9,102,0,126,10,102,10,72],'#714232','#c28a55');
  dim(0,98,5,13,'#dab574');
  glow(0,170,118,'#ff9f4e',.39);
  dim(0,166,18,49,'#46302c','#f5b372',1.8);
  for(let i=-1;i<=1;i++){
    box(i*8-2,145+7*abs(i),4,43-14*abs(i),'#ffe5a5');
  }
  glow(0,166,50,'#ffcb7d',.43);
  c.restore()
}
function crest(x,y){
  c.save();c.translate(x,y);
  const shade=mix(0,-89,0,84,'#c49251','#755139');
  dot(0,0,82,'#152435');
  for(let i=0;i<24;i++){
    c.save();c.rotate(i*tau/24);
    poly([0,0,4,-71+i%2*13,0,-78+i%2*12,-4,-71+i%2*13],shade);c.restore()
  }
  oval(0,0,78,78,null,'#d2a064',1.6);
  dot(0,0,41,'#132834');dot(0,0,37,gold);dot(0,0,34,'#423334');
  for(const a of [-1,1]){
    dim(0,12*a,15,16,null,'#f2cb88',3);
    dim(0,12*a,9,10,null,'#c39858')
  }
  c.restore()
}
function balcony(x){
  c.save();c.translate(x,232);
  box(-123,0,246,11,'#181f31');box(-124,1,248,3,'#c58d57');
  box(-110,11,220,7,'#673e33');box(-105,15,210,2,'#e3ad66');
  for(const d of [-1,1]){
    poly([d*108,16,d*109,53,d*61,16],'#102031','#a8754c');
    dim(d*94,24,7,8,'#795044');
  }
  for(let i=-8;i<=8;i++){
    const a=i*14;box(a-1.5,-30,3,31,'#735444');
    dim(a,-16,4,8,null,'#be875b',1.2);
  }
  box(-119,-36,238,6,'#976144');box(-119,-35,238,2,'#e3b477');
  c.restore()
}
function ropes(x,y,w){
  c.save();c.translate(x,y);
  for(let i=0;i<=2;i++){
    box(-2+i*w,0,4,37,'#ae7a4c');
    dot(i*w,0,5.8,'#d9a664');oval(i*w,37,10,2.3,'#e2b67a');
    if(i<2){c.beginPath();c.moveTo(i*w,2);c.quadraticCurveTo((i+.5)*w,24,(i+1)*w,2);
      c.strokeStyle='#9f3d38';c.lineWidth=5;c.stroke();c.strokeStyle='#f1875d';c.lineWidth=1;c.stroke()}
  }c.restore();
}
function gallery(sky){
  seed=93;
  box(0,0,W,H,vert(0,FLOOR,'#0b1827','#1c3441','#112735','#080e1a'));
  for(let i=0;i<8;i++){
    const x=i*180;box(x+9,11,161,342,'#0714255c');strokeRect(x+14,12,152,344,'#af98642c',2);
  }
  const arches=[[176,65,247,245],[518,56,260,245],[868,58,260,243],[1190,57,264,244]];
  for(const [x,y,w,h] of arches){
    c.save();normanArch(x,y,w,h);c.clip();c.drawImage(sky,0,-23,W,H);c.restore();
    veranda(x,y,w,h)
  }
  box(0,314,W,80,vert(313,390,'#271f2b','#122432','#0b1323'));
  for(let i=0;i<16;i++){
    const x=i*90;strokeRect(x+6,324,79,54,'#705543',1.8);
    strokeRect(x+10,328,71,46,'#483b32',1.2);dim(x+46,351,14,22,null,'#644534',2)
  }
  box(0,389,W,7,'#201e26');box(0,392,W,2,'#94694c');
  // Central sunburst, a pair of art deco staircases and the overhead patrols.
  box(655,62,116,275,'#162332');crest(712,157);
  for(const side of [1,-1]){
    const a=side>0?146:712;
    for(let i=0;i<10;i++){
      const x=a+side*i*15,y=312-i*8;
      box(x-5,y,24,9,'#302c37');box(x-6,y,25,2,'#b58550');
      line([x+4,y+8,x+4,319],'#252735',3)
    }
  }
  for(const x of [16,347,712,1031,1419]){ if(x===712)continue;column(x) }
  for(const x of L.guards)balcony(x);
  box(0,0,W,22,'#0a1725');box(0,20,W,2,'#aa8150');
  for(let i=0;i<65;i++){
    dim(22*i,23,7,9,'#393235','#a17b47',1.5)
  }
  box(0,34,W,3,'#855b3e');box(0,38,W,3,'#332936');
  for(let j=0;j<6;j++){
    const x=[44,294,428,624,785,1090][j];
    poly([x-9,44,x+15,44,x+104,394,x-104,394],vert(44,393,'#ffdd8d13','#ffe5a303'));
  }
  // Departure doorway.
  box(1304,235,109,165,'#111822');box(1312,243,93,157,vert(242,400,'#215f62','#184246','#103542'));
  strokeRect(1315,245,88,155,'#65a387',2);
  for(let i=0;i<5;i++)box(1322+i*17,254,2,129,'#8ddabb20');
  box(1323,251,72,20,'#19282a');text('E X I T',1359,262,13,'#9afbd0','Georgia');
  line([1339,320,1379,320,1366,307],sea,3);line([1379,320,1366,333],sea,3);
  glow(1358,318,96,'#77ffec',.17);
  ropes(471,340,48);ropes(629,339,65);ropes(1114,341,58);
  // Polished onyx floor and brass seams.
  box(0,396,W,H-396,vert(396,H,'#142132','#253b48','#132536','#101c2c'));
  for(let i=-6;i<=16;i++){
    const x=i*100;
    line([x,398,720+(x-720)*1.39,H],'#060d1a',2);
    line([x+2,398,722+(x-720)*1.39,H],'#6b728363',1)
  }
  for(const y of [406,421,457,496])line([0,y,W,y],'#060f1a',1.7);
  for(const x of [18,341,691,997,1356]){
    for(let i=0;i<120;i++){
      const y=400+rand()*100;box(x-32+rand()*55,y,rand()*30+4,rand()*1.6+1,'#ffb4770f');
    }
  }
  box(0,448,W,56,vert(448,504,'#040f1900','#050d1ce3'));
  for(const x of [14,W-12]){
    for(let i=0;i<31;i++){
      const a=rand()*tau,dx=cos(a)*rand()*118,dy=sin(a)*rand()*124;
      poly([x,464,x+dx*.55-8,461+dy*.5,x+dx,463+dy,x+dx*.5+13,456+dy*.46],i%2?'#071e29':'#081826');
      line([x,463,x+dx,463+dy],'#253d451d',1);
    }
  }
}
function agency(x,y,t,dir,moving,crouched,loot,sc=1){
  const stride=moving?sin(t*.137):0,bob=moving?cos(t*.274)*1.6:sin(t*1.9)*.8;
  c.save();c.translate(x,y);c.scale(sc*dir,sc);
  oval(0,3,26,4.5,'#030913b2');
  for(const k of [-1,1]){
    const dx=stride*k*15,dy=Math.max(0,-k*stride*6);
    const tx=k*5+dx;
    line([k*4,-27,tx*.45+5,-16-dy,tx,-3-dy],'#0a1423',8);
    line([tx,-3-dy,tx+8,-3-dy],'#0a101e',5);
    line([tx-1,-1-dy,tx+9,-1-dy],'#cd9866',1.3);
  }
  c.translate(moving?3:0,bob+(crouched?6:0));if(crouched)c.rotate(.19);
  // Stolen gem satchel, ochre trench coat, windblown carmine scarf.
  poly([-11,-46,-24,-43,-27,-25,-19,-20,-10,-23],'#512f34','#c1874d',1.3);
  if(loot){glow(-22,-33,22,sea,.68);dim(-22,-33,5,8,sea)}
  const edge=moving?-13:0;
  poly([2,-54,-11,-49,-14,-26,-22+edge,-13,-8,-15,2,-18,12,-15,10,-41],'#ffda93',ink,1.7);
  poly([-10,-48,-11,-26,-19+edge,-16,-7,-20,0,-51],'#ad6644');
  poly([5,-47,10,-45,6,-36,1,-41],'#fff4b3');
  line([-12,-31,10,-31],'#70423a',3.3);
  for(let i=0;i<3;i++)dot(5,-42+6*i,1.1,'#544035');
  const arm=stride*11;
  line([0,-45,arm-5,-36,arm+2,-26],'#905640',9);
  line([0,-46,arm-4,-37,arm+2,-29],'#e7ab65',7);
  dot(arm+3,-26,4,'#14202e');
  oval(2,-57,11,11,ink);poly([10,-62,16,-56,10,-54],'#ffc180');
  line([5,-58,11,-58],gold,2.5);
  box(-9,-53,18,6,'#da5045');
  poly([-7,-52,-20,-53,-34+edge,-49+sin(t*.24)*3,-42+edge,-56,-29+edge,-52,-19,-58,-4,-54],'#ed4e48');
  c.rotate(-.04);
  poly([-11,-63,-8,-76,3,-74,10,-76,15,-62],'#e3b774',ink,1.5);
  box(-11,-67,25,4,'#3f2731');oval(2,-62,21,3.2,'#ffe2a1',ink,1.3);
  c.restore();
}
function sentry(g,t){
  const a=g.away?-1:1,x=g.x,y=225;
  c.save();c.translate(x,y);c.scale(a,1);
  const dir=sin(t*.426)*5;
  for(let s of [-1,1]){
    line([0,-22,7*s+dir*s,-3],ink,8);
    line([7*s+dir*s,-3,7*s+dir*s+5,-3],ink,5)
  }
  poly([-12,-22,-15,-47,-6,-52,9,-50,12,-22],'#1b2c49','#030c18',2);
  line([-12,-28,10,-28],'#a07757',3);line([-11,-46,-8,-34,-13,-28],ink,7);
  box(-8,-64,17,15,'#bb7654');box(-7,-58,21,6,'#bb7654');
  dot(6,-59,1.4,ink);
  poly([-10,-60,-14,-70,-6,-74,12,-72,11,-62,17,-61,17,-58],'#101b2d','#987757',1.3);
  box(-11,-65,22,2,gold);dot(4,-69,2.4,gold);
  const q=g.away?-60:-29;
  line([6,-43,12,-37,20,q],'#101a28',8);line([6,-43,12,-37,20,q],'#344669',5);
  if(!g.away){
    line([19,-31,22,-24],'#182435',9);
    oval(23,-23,5.8,3.8,'#ffedac');glow(23,-24,25,'#ffba67',.79)
  }else{
    line([18,-59,21,-66],'#182435',8);dot(21,-66,4,'#cca9ff');
    text('?',28,-77,18,'#e8c7ff','Georgia')
  }
  c.restore();
}
function spotlight(g,warn){
  if(g.away)return;
  const x=g.x+23,y=201,tx=g.light;
  c.save();c.globalCompositeOperation='screen';
  const beam=warn?vert(y,403,'#ff7159cb','#ff452572','#ff402275'):vert(y,403,'#ffcf7aab','#f8b35625','#fbb65137');
  poly([x-5,y,x+5,y,tx+g.r,403,tx-g.r,403],beam);
  line([x,y,tx+g.r,403],warn?'#fe7556':'#ffdf813d',1);
  oval(tx,401,g.r,9,warn?'#ef5a53a8':'#ffdd636e',warn?coral:'#ffdd7a',1.3);
  c.restore()
}
function station(s,b){
  // Gate and gem are drawn against the architectural frame, before actors.
  const f=s.gate?Math.min(1,1-(s.gem?0:s.act)/.72):0;
  box(320,249,74,9,'#e79c63');
  for(let i=0;i<5;i++){
    const x=330+i*14;box(x,258,7,143-141*f,'#312328');
    box(x,259,2,141-140*f,coral)
  }
  box(323,391-133*f,74,7,'#ba6354');
  if(!s.gate){
    oval(356,330,15,15,'#13202d','#fb906a',2);
    box(350,329,12,9,coral);oval(356,329,4,6,null,coral,2);
  }
  const x=L.gem;
  box(x-25,353,50,44,'#752f38');box(x-5,346,10,50,'#bd6c42');
  box(x-32,345,64,11,'#d1a85c');box(x-35,391,70,7,'#ce9f60');
  dim(x,374,11,14,ink,gold,1.7);dim(x,374,5,7,gold);
  if(!s.gem){
    box(x-28,283,56,61,'#9ac4ef16');strokeRect(x-28,283,56,61,'#baddd5',1.5);
    poly([x-26,285,x-8,285,x-25,320],'#ecfff939');
    let y=315+sin(b*1.62)*3;
    glow(x,y,59,'#75fee5',.68);
    poly([x-18,y-5,x-8,y-15,x+8,y-15,x+18,y-5,x,y+16],'#6fc7d4','#c2fff4',1.8);
    poly([x-8,y-15,x+8,y-15,x+8,y-5,x-8,y-5],'#b7ffe9');
    poly([x+8,y-5,x+18,y-5,x,y+16],'#008ba4');
    poly([x-18,y-5,x-8,y-5,x,y+16],'#40769d');
    line([x-18,y-5,x+18,y-5],'#f2ffff',1.7);
    if(sin(b*2)>0){line([x+12,y-18,x+12,y-4],'#fffccc',2);line([x+6,y-11,x+18,y-11],'#fffccc',2)}
  }
}
function plaque(x,y,str,col,lit=false){
  const size=18;c.font='700 '+size+'px '+sans;
  const w=c.measureText(str).width/2+15;
  poly([x-w+6,y-15,x+w-6,y-15,x+w,y-9,x+w,y+9,x+w-6,y+15,x-w+6,y+15,x-w,y+9,x-w,y-9],lit?col:'#0b1826f7',col,1.35);
  text(str,x,y+.5,size,lit?'#102135':col)
}
function tag(x,y,str,col,lit=false){
  plaque(x,y,str,col,lit);
  dim(x,y+24,4,5,col);
}
function galleryPass(s,b,plan,mode){
  const bar=Math.floor(b/4)%8,run=mode==='play'||mode==='replay'||mode==='preview',has=i=>run&&on(plan,i,bar);
  for(let i=0;i<2;i++){
    const a=guard(i,b,has(3));
    sentry(a,b);
    spotlight(a,s.exposed==='light'&&abs(a.light-s.x)<a.r);
  }
  station(s,b);
  for(const [start,end] of L.glass){
    const width=end-start;
    for(let i=0;i<7;i++){
      const x=start+width*i/7;
      poly([x,399,x+width/7,399,x+width/7+5,422,x+5,422],has(0)?'#4ddace82':'#86afd53a','#7fc3d0',1.2);
      line([x+2,401,x+12,419],'#b5e7fe98',1.1);
    }
    text('유리 바닥',start+width/2,444,15,has(0)?sea:'#9dbeca');
  }
  if(has(0)){
    c.save();c.globalAlpha=.42;
    for(let i=0;i<110;i++){
      const x=(i*523-98*b+1440*32)%W,y=45+(i*131+b*372)%355;
      line([x,y,x-3,y+11],sea,1.15);
    }
    c.restore()
  }
  if(has(1))glow(L.gate,330,105,coral,.48);
  if(has(2))glow(L.gem,327,112,gold,.44);
  agency(s.x,FLOOR,s.step+(s.walk?0:b),s.dir,s.walk,s.crouch,s.gem,1.05);
  if(s.pulse>.015){
    const k=1-s.pulse/.62;
    c.save();c.globalAlpha=1-k;
    oval(s.x,386,20+67*k,8+15*k,null,s.noise==='alarm'?coral:sea,3);
    c.restore();
  }
  if(!s.gate)tag(357,227,target(s)===1&&run?(has(1)?'E  열기':'열차 대기'):'철문',coral,has(1));
  if(!s.gem)tag(L.gem,239,target(s)===2&&run?(has(2)?'E  훔치기':'종소리 대기'):'달의 눈',gold,has(2));
  tag(1358,211,'출구',sea,s.gem);
  if(s.gem)glow(1359,322,91,sea,.37);
  for(const x of L.guards){
    text(has(3)?'유인 성공':'경비 구역',x,444,15,has(3)?'#c1a1fc':'#e6b175');
  }
  if(s.exposed){
    const a=(.14+.07*sin(b*tau*2))*s.danger;
    c.save();c.globalAlpha=a;box(0,0,W,H,'#ff4919');c.restore();
  }
  line([74,476,1367,476],'#587b85',2.4);line([74,476,s.x,476],gold,3.1);
  for(const x of [78,L.gate,L.gem,L.exit])dim(x,476,6,6,x<s.x?gold:ink,gold,1.5);
  dim(s.x,476,8,8,sea,'#defdfa',1.8)
}
class Painter{
  constructor(canvas){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
    this.scale=Math.min(2,Math.max(1,Math.ceil(canvas.clientWidth*devicePixelRatio/W)));
    canvas.width=W*this.scale;canvas.height=H*this.scale;
    this.ctx.scale(this.scale,this.scale);
    const layer=(fn)=>{
      const a=document.createElement('canvas');
      a.width=canvas.width;a.height=canvas.height;
      c=a.getContext('2d');c.scale(this.scale,this.scale);c.lineJoin='round';fn();return a;
    };
    this.sky=layer(()=>{city();tower(954,194)});
    this.roof=layer(()=>{trainTrack();roof()});
    this.hall=layer(()=>gallery(this.sky));
    this.ctx.lineJoin='round';this.ctx.lineCap='round';
  }
  draw(mode,s,b,plan,now){
    c=this.ctx;
    if(mode==='collect'){
      c.drawImage(this.sky,0,0,W,H);
      train(now);c.drawImage(this.roof,0,0,W,H);
      agency(171,448,now,1,false,false,false,1.53);
      for(let i=0;i<265;i++){
        const x=(i*497+10000*W-now*127)%W,y=(161*i+now*(reduce?0:405))%H;
        line([x,y,x-4,y+10],i%3?'#e0f6ff25':'#fffefc4c',1);
      }
      for(let i=0;i<28;i++){
        const k=(i*.89+now*1.2)%1;
        oval(i*159%1440,404+(i*91)%109,k*16,k*4,null,'rgba(205,230,250,'+(.38*(1-k))+')',1.2)
      }
    }else{
      c.drawImage(this.hall,0,0,W,H);
      galleryPass(s,b,plan,mode);
    }
    box(0,0,W,90,vert(0,90,'#030c1bbb','#0b192300'));
    box(0,0,54,H,mix(0,0,54,0,'#0a122967','#09142100'));
    box(W-54,0,54,H,mix(W,0,W-54,0,'#0a122967','#09142100'));
  }
}
window.EightScene=Painter;
})();
