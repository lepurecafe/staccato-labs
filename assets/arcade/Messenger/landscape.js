/* A fixed map painted once, with a seeded brush. All strokes use logical coordinates. */
(function(){
'use strict';
const {W,H,roads,front}=Relay;
const PI=Math.PI, TAU=PI*2;
let seed=111, c;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const f=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
function shape(points,fill,edge,width=1,close=true){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(close)c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
const path=(a,col,w=1)=>shape(a,null,col,w,false);
function circle(x,y,rx,ry,col,outline,w=1,turn=0){
  c.beginPath();c.ellipse(x,y,rx,ry,turn,0,TAU);
  if(col){c.fillStyle=col;c.fill()}
  if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke()}
}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function wash(x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  box(-1,-1,2,2,g);c.restore()
}
function rock(x,y,s,shade=false) {
  const color=shade?'#7f8976':'#928c72';
  c.save();c.translate(x,y);c.scale(s,s);
  circle(3,1,8.9,3.75,'#3c4a4448');
  shape([-8,0,-5,-6,2,-8,7,-5,9,0,2,3,-4,2],color,'#4455459b',.9);
  shape([-7,-1,-4,-5,2,-7,6,-5,0,-4,-3,0],shade?'#b9b99e':'#c3b18b');
  shape([2,2,1,-3,6,-5,9,0],'#42534d81');
  path([-5,-5,1,-7,5,-6],'#ded0aa',.65);
  c.restore();
}
function mountain(x,y,w,h,layer){
  const paints=[
    ['#97a393','#657f71','#546f66','#c7c5a2'],
    ['#809179','#496658','#486052','#bec1a3'],
    ['#627761','#354c43','#374f46','#919e82']
  ][layer];
  c.save();c.translate(x,y);
  const p=[-w,5],hill=[];
  const steps=28;
  for(let j=1;j<steps;j++){
    const q=j/steps*2-1,u=Math.pow(1-Math.abs(q),1.12);
    const y=-h*(u*(1+.15*Math.sin(j*.96))+f(-.10,.10));
    p.push(w*q,y);hill.push(y)
  }
  p.push(w,4,w*.63,12,-w*.3,19,-w,5);
  shape(p,paints[0],paints[2],1.2);
  for(let j=1;j<steps-1;j++) {
    let sx=w*(j*2/steps-1),sy=hill[j-1];
    let side=j<steps/2?-1:1;
    const foot=sx+side*f(.12,.45)*w, ty=f(-8,13),mid=(foot+sx)/2+f(-15,15);
    shape([sx,sy+1,mid,sy*.6,foot,ty,foot-15,ty+2,sx,sy*.45],
      j%3===1?paints[1]+'b8':paints[3]+'36');
    for(let i=0;i<4;i++){
      const q=f(.3,.8);
      path([sx+f(-3,6),sy+f(2,14),mid,sy*.61+f(1,10),foot*q+sx*(1-q),sy*(1-q)*.72+9],pick([paints[2]+'75',paints[3]+'66']),f(.3,1.4))
    }
  }
  const cover=c.createLinearGradient(0,-h*.36,0,18);
  cover.addColorStop(0,paints[1]+'00');cover.addColorStop(1,paints[0]);
  c.save();c.beginPath();c.moveTo(p[0],p[1]);
  for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
  c.clip();box(-w,-h*.36,w*2,h*.36+20,cover);c.restore();c.restore()
}
function pine(x,y,h,shade=0){
  const col=shade===1?['#354c41','#354335','#68775c','#96a47b']:shade===2?['#2e483f','#192f2f','#486957','#789176']:['#4f6553','#304b43','#688363','#91a07a'];
  c.save();c.translate(x,y);const dx=f(-.045,.045)*h;
  circle(h*.16,h*.012,h*.23,h*.085,'#34463961',null,0,.25);
  path([0,0,dx,-h*.88],'#413e2d',Math.max(1,h*.068));
  path([-1,0,dx-1,-h*.9],'#a88550',h*.019);
  for(let k=0;k<5;k++){
    const cy=-(.16+k*.148)*h,h2=h*(.37-k*.035),w=h*(.238-k*.032),sx=dx*(.2+.15*k);
    const shapePoints=[sx,cy-h2];
    for(let j=0;j<10;j++){
      const px=(j/9*2-1)*w,py=cy+f(-.07,.04)*h-(j%2===0?.046*h:0);
      shapePoints.push(sx+px,py)
    }
    shape(shapePoints,col[k?0:1],col[1],.55);
    shape([sx-w,cy-h*.04,sx,cy-h2,sx+w*.16,cy-h*.08,sx-w*.43,cy-h*.14,sx-w*.55,cy-h*.07],col[2]);
    path([sx-w*.93,cy-h*.09,sx-w*.5,cy-h*.152,sx,cy-h2],col[3],Math.min(1.45,h*.022))
  }
  c.restore()
}
function deciduous(x,y,h,mode){
  const [shade,mid,light,rim]=mode===0?['#5a6448','#7a834e','#9da561','#c6ba78']:
    mode===1?['#813f2b','#b4532f','#cc7538','#edab57']:
    mode===2?['#8a682f','#ae802f','#c6963d','#ecc064']:['#455544','#546c4b','#829362','#b9ae6b'];
  c.save();c.translate(x,y);
  circle(h*.17,2,h*.42,h*.16,'#364e3b4e',null,0,.25);
  path([0,0,-1,-h*.43,h*.08,-h*.8],'#5d442e',h*.094);
  path([-h*.031,-1,-h*.063,-h*.36],'#ad7e43',h*.032);
  const lobes=[[-.2,-.48,.2],[.19,-.5,.21],[0,-.63,.24],[-.07,-.77,.19],[.13,-.78,.13]];
  for(const [rx,ry,r] of lobes){
    const sx=rx*h,sy=ry*h;
    circle(sx,sy,r*h,r*h,shade);
    circle(sx-.03*h,sy-h*.055,r*h*.92,r*h*.86,mid);
    circle(sx-.06*h,sy-.09*h,r*h*.78,r*h*.69,light);
    for(let i=0;i<13;i++){
      const a=f(0,TAU),w=f(.44,1)*r*h;
      circle(sx+Math.cos(a)*w,sy+Math.sin(a)*w,h*f(.032,.066),h*f(.029,.053),Math.sin(a)<-.5?pick([light,rim]):pick([mid,light,shade]))
    }
  }
  c.restore()
}
function grove(x,y,w,h,n,height,flavor=0){
  wash(x,y,w*1.35,h*1.45,flavor===2?'#25393388':'#40533346');
  const trees=Array.from({length:n},()=>{
    const a=f(0,TAU),l=Math.sqrt(rnd());
    return [x+Math.cos(a)*w*l,y+Math.sin(a)*h*l,height*f(.42,1.14)]
  }).sort((a,b)=>a[1]-b[1]);
  for(const [tx,ty,th] of trees){
    const q=rnd();
    if(q<(flavor===2?.87:flavor===1?.14:.49))pine(tx,ty,th,flavor===2?2:Math.round(rnd()));
    else deciduous(tx,ty,th*(flavor===1?.9:.79),pick(flavor===1?[0,1,1,2,2,3]:[0,0,1,2,3,3]))
  }
}
function ground(){
  box(0,0,W,H,'#cabb8a');
  for(let i=0;i<120;i++){
    const x=f(0,W),y=f(0,H);
    wash(x,y,f(32,270),f(32,170),pick(['#6f7746a8','#75855694','#f2d795d0','#e8c68bb3','#86a67989']))
  }
  for(let j=0;j<660;j++){
    const x=f(0,W),y=f(0,H),w=f(11,70),h=f(6,40);
    c.save();c.translate(x,y);c.rotate(f(-.33,.33));
    const p=[];
    for(let i=0;i<18;i++){const a=i*TAU/18;p.push(Math.cos(a)*w*f(.8,1.2),Math.sin(a)*h*f(.78,1.15))}
    shape(p,pick(['#84764011','#fff1cd15','#3b604310','#dfaa5212','#314e4020']));
    c.restore()
  }
  for(let i=0;i<3800;i++){
    const x=f(0,W),y=f(0,H),d=f(.56,1.33),a=f(-.3,.3);
    if(rnd()<.24){
      const hue=pick(['#54644161','#85593066','#5c6d4188']);
      path([x-2*d,y-3*d,x,y,x+d,y-4*d],hue,.88);
      path([x+d,y,x+4*d,y-2*d],hue,.78)
    }else circle(x,y,f(.35,2.4),f(.3,.86),pick(['#dfe5ad99','#d4c092','#67764573','#97783b5f']),null,0,a);
  }
  for(let i=0;i<275;i++)rock(f(0,W),f(0,H),f(.16,.56));
}
function riverX(y){
  if(y<=171)return 443+38*Math.cos(y/171*PI);
  if(y<=369)return 427-22*Math.cos((y-171)/198*PI);
  if(y<=555)return 401+48*Math.cos((y-369)/186*PI);
  return 399-46*Math.cos((y-555)/165*PI)
}
const halfWidth=y=>33+Math.cos(y*.041)*4+Math.sin(y*.076)*2.45+14*Math.exp(-Math.pow((y-545)/60,2));
function river(){
  const p=[],other=[];
  for(let y=-10;y<H+14;y+=3){
    const x=riverX(y),w=halfWidth(y);
    p.push(x-w+f(-3,3),y);other.unshift(x+w+f(-3,3),y);
  }
  const total=p.concat(other);
  shape(total,'#9d8a63','#aaa06b',24);
  shape(total,'#927956','#725d44',13);
  shape(total,'#71908c','#d2b68a',8);
  shape(total,'#5d948c','#3d6862',2);
  c.save();c.beginPath();c.moveTo(total[0],total[1]);
  for(let i=2;i<total.length;i+=2)c.lineTo(total[i],total[i+1]);
  c.clip();
  for(let y=-20;y<H;y+=33){
    wash(riverX(y)+f(-15,15),y,36,125,pick(['#23626aee','#407878ea','#8ab2a28a']))
  }
  for(let i=0;i<650;i++){
    const y=f(0,H),len=f(2,21),off=f(-48,48);
    const a=[];
    for(let j=0;j<=4;j++){
      const py=y+len*j*.25;
      a.push(riverX(py)+off+Math.sin(py*.11)*.9,py)
    }
    path(a,pick(['#c9d8bdba','#dde5c873','#416e6673','#244e528e']),f(.4,1.18))
  }
  for(let y=0;y<H;y+=2){
    const x=riverX(y),w=halfWidth(y);
    for(const s of [-1,1]){
      const o=x+(w-f(0,6))*s;
      path([o,y,o+f(-2,2),y+f(1,5)],'#d8d9b1d9',f(.7,2.2))
    }
  }
  c.restore();
  for(let i=0;i<190;i++){
    const y=f(0,H);
    rock(riverX(y)+pick([-1,1])*(halfWidth(y)+f(-7,13)),y,f(.25,.92),true)
  }
}
function track(road,width,color='#e1c18c'){
  const arr=road.p.flat();
  path(arr,'#6c573b69',width+6);path(arr,'#ad9362',width+3);path(arr,color,width);
  path(arr,'#fbe2ad7b',width*.38);
  for(let i=0;i<road.len;i+=2.2){
    const a=road.at(i),r=f(-.7,.7)*width,x=a.x+Math.sin(a.angle)*r,y=a.y-Math.cos(a.angle)*r;
    circle(x,y,f(.4,2),f(.4,1.16),pick(['#815d3f7a','#f4d7a2e8','#8674456e']))
  }
}
function bridge(){
  c.save();c.translate(407,171);
  circle(3,11,52,13,'#293f43a9');
  for(let i=-39;i<54;i+=26){
    box(i-4,-10,8,30,'#4d5149');
    path([i-4,11,i-4,21,i+4,21],'#434136',1.7)
  }
  shape([-55,12,-55,-9,-19,-16,18,-16,55,-9,55,13,18,8,-19,8],'#837965','#514838',1.6);
  for(let i=-53;i<=54;i+=7){
    const h=(i/52)**2*8;
    box(i,-17+h,7,18,pick(['#c8b795','#c4b194','#bfa887']));
    path([i,-16+h,i,1+h],'#5e67585e',.7)
  }
  for(let side of [-17,1]){
    const p=[];for(let i=-55;i<=55;i+=5)p.push(i,side+(i/53)**2*8);
    path(p,'#403d30',4);path(p,'#9a8770',2.2);
    for(let i=-55;i<=55;i+=11){
      const y=side+(i/53)**2*8;
      box(i-2,y-6,5,10,'#605d4e');box(i-2,y-6,3,8,'#bea583');
      box(i-3,y-7,7,2.5,'#d8c292')
    }
  }
  c.restore();
  for(let i=390;i<=507;i+=8){
    const y=375+Math.sin(i*.25)*2;
    circle(i,y+2,6,6,'#315e5a92');circle(i,y,6.25,5.4,pick(['#ada892','#b49e7b','#91957e']),'#5f6b5a');
    path([i-4,y-2,i,y-4,i+3,y-3],'#d5c8a5',1.3)
  }
}
function roof(w,y,lvl){
  const r=w*.54;
  shape([-r,y-8,-r*.52,y-10,-r*.35,y-22,r*.35,y-22,r*.57,y-10,r,y-8,r*1.15,y-12,r,y,-r,y,-r*1.15,y-12],lvl?'#445b5a':'#544634','#322e25',1.3);
  shape([-r*1.10,y-10,-r*.5,y-12,-r*.32,y-22,r*.34,y-22,r*.5,y-12,r*1.1,y-10,r*.68,y-2,-r*.7,y-2],lvl?'#446c6e':'#737260');
  for(let i=-9;i<=9;i++){
    const q=i/9;
    path([q*r*.38,y-21,q*r*.65,y-9,q*r,y-3-Math.pow(q,4)*4],i%2?'#263f41ed':'#c4d3b293',1.36)
  }
  path([-r*.5,y-25,-r*.4,y-22,r*.4,y-22,r*.5,y-25],'#283a35',4);
  path([-r*.5,y-26,-r*.4,y-23,r*.4,y-23,r*.5,y-26],'#b4bb9f',1.4);
  path([-r*1.13,y-10,-r*.96,y-4,0,y-1,r*.96,y-4,r*1.13,y-10],'#313931',3);
  path([-r*1.13,y-11,-r*.96,y-5,0,y-2,r*.96,y-5,r*1.13,y-11],'#b2b39b',1)
}
function hall(x,y,s,gate=false){
  c.save();c.translate(x,y);c.scale(s,s);
  circle(8,1,62,15,'#3b412b45');
  box(-47,-11,94,14,'#77674f');
  box(-47,-12,94,4,'#c8b693');
  for(let i=0;i<4;i++){
    box(-23-i*2,-8+i*4,43+4*i,4,'#8c795f');
    box(-23-i*2,-8+i*4,43+4*i,2,'#ccb995')
  }
  box(-38,-40,76,30,'#b37350');
  box(-36,-33,72,21,'#ded0a0');
  for(let i=-32;i<=33;i+=16){
    box(i-2,-39,4,28,'#823725');box(i-3,-39,6,5,'#c07d49');
    if(i<32){
      box(i+3,-31,10,18,'#513f2b');
      path([i+8,-30,i+8,-13],'#bc8f55',.82);
      path([i+4,-24,i+12,-24],'#ccad72',.67)
    }
  }
  box(-18,-32,36,21,'#3c322a');box(-15,-32,30,21,'#7f3823');
  path([0,-32,0,-12],'#342a24',2);
  for(let i of [-4,4])circle(i,-21,1.6,1.7,'#e8b563');
  box(-39,-41,78,6,'#512c23');box(-41,-38,82,2,'#d7b068');
  roof(94,-40,true);
  if(gate){
    box(-23,-75,46,15,'#925337');box(-23,-71,46,9,'#333d31');
    for(let i=-22;i<=22;i+=11)box(i,-75,2.8,15,'#c3874e');
    roof(61,-73,true);
  }
  c.restore();
}
function house(x,y,s,courtyard=false){
  c.save();c.translate(x,y);c.scale(s,s);
  circle(5,0,25,7,'#34392b60');box(-17,-17,34,17,'#e2c490');
  box(-13,-11,7,8,'#4b4838');box(-1,-12,9,12,'#775139');
  path([-17,0,-17,-14,16,-14,16,0],'#5e4434',2);
  if(courtyard){
    c.save();c.translate(0,-12);c.scale(.48,.54);roof(80,0,false);c.restore()
  }else{
    shape([-22,-13,-15,-25,10,-27,20,-20,23,-12,0,-10],'#b18a50','#655031');
    for(let i=-18;i<=19;i+=2.7)path([i*.65,-24,i,-13],i%2?'#d8ae70':'#664126',1);
    path([-16,-24,10,-26],'#695537',3)
  }
  c.restore()
}
function gate(x,y){
  c.save();c.translate(x,y);
  const wall=side=>{
    for(let k=0;k<7;k++){
      const y=side*(18+k*11),x=Math.cos(k*.8)*4;
      box(x-7,y-6,16,13,'#4e4c3c');box(x-9,y-6,12,12,'#918875');
      box(x-8,y-5,10,5,'#b6af92');box(x-6,y+1,12,3,'#746854');
      box(x-8,y-5,5,7,'#c6b99b');
      path([x-9,y-6,x-9,y+5],'#454435',1.2)
    }
  };
  wall(-1);wall(1);hall(0,8,.62,true);
  c.restore()
}
function fields(x,y,s){
  c.save();c.translate(x,y);c.transform(1,.13,-.38,.84,0,0);c.scale(s,s);
  const colors=['#b79b55','#998a46','#9da460','#c6b15f','#a3954e'];
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const x=i*39,y=j*23;
    box(x,y,38,22,'#937748');box(x+1,y+1,35,19,pick(colors));
    for(let k=1;k<7;k++)box(x+2,y+k*2.65,33,1,'#d9c770b2')
  }
  c.restore()
}
function base(){
  c.save();c.translate(126,366);
  circle(0,0,97,43,'#827b50ae');
  circle(-3,-2,91,37,'#ceb27c');
  for(let i=0;i<27;i++){
    const a=(i/27)*TAU;
    if(a<.59||a>5.98)continue;
    const x=Math.cos(a)*86,y=Math.sin(a)*39;
    box(x-8,y-13,19,14,'#79745d');box(x-8,y-12,19,5,'#b1a483');box(x-8,y-18,12,7,'#cabe99');
    path([x-8,y-8,x+7,y-8],'#58594c',.75)
  }
  house(-56,-11,.69,true);house(51,-17,.78,true);
  hall(-14,0,1.08,true);
  hall(19,34,.59,false);
  house(-50,24,.77,true);
  c.restore()
}
function inkBorder(){
  const burn=c.createRadialGradient(W*.5,H*.5,H*.31,W*.5,H*.5,W*.62);
  burn.addColorStop(0,'#ffefab00');burn.addColorStop(.71,'#3f281514');burn.addColorStop(1,'#181f23a4');
  box(0,0,W,H,burn);
  for(let a=0;a<4;a++){
    c.save();c.translate(a%2?W:0,a>1?H:0);c.scale(a%2?-1:1,a>1?-1:1);
    path([6,56,6,6,56,6],'#e5cd95ac',2);
    path([22,6,22,16,11,16,11,11,16,11,16,22,6,22],'#e9d9a4d8',1.5);
    c.restore()
  }
}
function paint(ctx){
  c=ctx;seed=111;c.save();c.lineCap='round';c.lineJoin='round';
  ground();
  // Terraces, eaves and river valley.
  fields(187,499,1.25);fields(282,561,.9);fields(479,581,1.28);fields(506,435,.76);
  for(let n=0;n<15;n++)mountain(f(0,W),f(16,98),f(60,147),f(36,126),Math.round(rnd()));
  for(let n=0;n<18;n++)wash(f(0,W),f(62,107),f(54,180),f(7,29),'#ebddae9b');
  for(let n=0;n<14;n++)mountain(f(0,W),f(693,794),f(73,161),f(44,130),Math.round(rnd()+.2));
  mountain(24,254,124,106,1);mountain(1072,356,114,122,1);
  mountain(997,384,103,106,1);mountain(1084,394,124,122,1);
  mountain(285,333,66,60,1);mountain(366,298,52,45,0);
  river();
  track(roads[0],15);track(roads[1],10,'#ddbd83');track(front,14);
  for(const a of [-1,1]){
    const y=a===-1?164:552;
    track(Relay.line([[744,y],[872,y+10],[1012,y-16],[1155,y-10]]),20,'#c0a46f');
    for(let i=0;i<18;i++)rock(f(897,W),y+pick([-1,1])*f(35,63),f(.34,.86));
  }
  bridge();
  grove(64,125,83,51,33,55,2);grove(133,222,55,41,15,48);
  grove(284,115,52,31,12,56,1);grove(527,102,86,39,21,43);
  grove(717,73,107,39,11,45);grove(1068,94,91,42,24,47,2);
  grove(1077,278,84,42,17,51,2);grove(985,398,108,46,26,56,2);
  grove(1076,476,87,27,19,52);grove(1034,655,125,50,33,65,2);
  grove(907,600,35,26,8,38,1);
  grove(851,279,64,19,13,38,1);grove(733,306,70,36,17,45);
  grove(863,432,66,28,18,51,1);
  grove(68,495,63,55,28,55,1);
  grove(299,349,64,31,34,50,2);grove(326,385,50,14,12,33,2);
  grove(288,456,53,23,15,40,2);
  grove(499,258,33,33,11,40,1);
  grove(229,274,25,33,6,32);grove(232,354,19,21,6,39,1);
  grove(558,542,61,29,21,39);grove(505,328,24,16,9,33,2);
  grove(456,535,32,37,9,31,1);
  grove(145,711,178,54,37,68,2);grove(718,722,195,44,48,58,2);
  grove(11,587,57,39,16,62,2);grove(83,638,50,27,11,46);
  house(150,499,1.03);house(181,518,.91,true);house(136,531,.88);
  house(492,442,.8,true);house(523,466,.78);house(484,470,.93);
  house(539,143,.91,true);house(316,219,.87);
  house(597,414,.6,true);
  base();
  gate(837,164);gate(837,552);hall(1030,373,.75,true);
  for(let j=0;j<3;j++)rock(31+j*17,277+Math.sin(j)*11,f(.76,1.12));
  for(let i=0;i<25000;i++)box(f(0,W),f(0,H),f(.4,1.66),f(.6,1.5),i%2?'#ebdab820':'#15292618');
  inkBorder();c.restore();c=null;
}
window.MarchMap={paint,riverX,halfWidth}
})();
