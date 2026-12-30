/* Portorama. Static artwork is baked in small tiled layers; the ferry, flags,
   hinged gate, anchor points, water and characters are painted in world space. */
(()=>{
"use strict";
const {track:route,clamp,floorAt,top,anchor}=OctopusCore;
const PI=Math.PI,TAU=PI*2,base=543,ink="#17374b",ivory="#fff8df";
let C;
function shade(c,f,s,w=2){
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function rect(x,y,w,h,f,s,l=2,r=0){
  C.beginPath();if(r)C.roundRect(x,y,w,h,r);else C.rect(x,y,w,h);
  shade(C,f,s,l);
}
function ov(x,y,rx,ry,f,s,l=2,a=0){
  C.beginPath();C.ellipse(x,y,Math.abs(rx),Math.abs(ry),a,0,TAU);shade(C,f,s,l)
}
function poly(a,f,s,l=2){
  C.beginPath();C.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=2)C.lineTo(a[i],a[i+1]);
  C.closePath();shade(C,f,s,l);
}
function line(a,c,w=2){
  C.beginPath();C.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=2)C.lineTo(a[i],a[i+1]);
  shade(C,null,c,w);
}
function bez(a,s,w=2,f=null){
  C.beginPath();C.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=6)C.bezierCurveTo(...a.slice(i,i+6));
  shade(C,f,s,w);
}
function arc(x,y,r,a,b,col,w=2){
  C.beginPath();C.arc(x,y,r,a,b);shade(C,null,col,w)
}
function text(str,x,y,fontSize,color,align="center",weight=900,outline=null,thick=3){
  C.save();C.font=weight+" "+fontSize+"px Pretendard, 'Apple SD Gothic Neo', sans-serif";
  C.textAlign=align;C.textBaseline="middle";
  if(outline){C.lineWidth=thick;C.strokeStyle=outline;C.strokeText(str,x,y)}
  C.fillStyle=color;C.fillText(str,x,y);C.restore()
}
function grad(x,y,h,stops){
  const gr=C.createLinearGradient(x,y,x,y+h);
  for(const [k,col]of stops)gr.addColorStop(k,col);
  return gr
}
function group(x,y,k,a,draw,sy=k){
  C.save();C.translate(x,y);if(a)C.rotate(a);
  if(k!==1||sy!==1)C.scale(k,sy);draw();C.restore()
}
function rand(seed=9127){
  let n=seed|0;
  return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
}
function paint(target,draw){
  const save=C;C=target;C.lineJoin="round";C.lineCap="round";draw();C=save
}
function bake(w,h,draw,d){
  const image=document.createElement("canvas");
  image.width=Math.ceil(w*d);image.height=Math.ceil(h*d);const g=image.getContext("2d");
  g.scale(d,d);paint(g,draw);return image
}
function star(x,y,s,f="#fff"){
  poly([x-s,y,x-s*.21,y-s*.25,x,y-1.35*s,x+s*.19,y-s*.24,x+s,y,x+s*.21,y+s*.2,x,y+s*1.35,x-.22*s,y+s*.24],f)
}
function cloud(x,y,s){
  group(x,y,s,0,()=>{
    ov(-112,0,55,12,"#b1e6f1");
    ov(-64,-15,60,28,"#c7eef1");ov(11,-28,74,48,"#c7eef1");ov(64,-5,57,19,"#b1e6f1");
    rect(-163,-4,270,17,"#c7eef1",null,0,8);
    ov(-84,-9,46,27,ivory);ov(-45,-23,39,27,ivory);
    ov(12,-37,55,47,ivory);ov(61,-13,42,34,ivory);ov(105,0,46,16,ivory);
    rect(-178,-5,342,20,ivory,null,0,9);
    ov(-76,18,68,11,"#c8f1f2");ov(10,10,70,18,"#c8f1f2");
    line([-163,17,-122,17],"#fff9df",6);line([87,26,123,26],ivory,5);
    line([-192,35,-92,35],ivory,3);
    ov(-8,-77,14,8,"#ffffff");ov(-48,-61,6,5,"#ffffff")
  })
}
function sky(){
  rect(0,0,1280,720,grad(0,0,423,[[0,"#59c3eb"],[.6,"#98def2"],[1,"#fff7d3"]]));
  const sun=C.createRadialGradient(909,177,33,909,177,170);
  sun.addColorStop(0,"#fff7c6");sun.addColorStop(.35,"#ffed9b7c");sun.addColorStop(1,"#fff9b100");
  rect(718,0,390,380,sun);ov(909,177,57,57,"#fff6bd");
  cloud(1078,213,1.3);cloud(798,232,.5);cloud(178,183,1.3);cloud(383,232,.5);
  cloud(1296,76,.83);cloud(9,29,.97);
  const r=rand(89);
  for(let i=0;i<63;i++){
    const x=r()*1280,y=r()*282;
    if(i%4===1)ov(x,y,r()*2.2+1,r()*1.2+.5,"#ffffff85")
  }
}
function mountainLayer(w){
  const r=rand(50);
  for(let j=0;j<2;j++){
    const y=278+j*38,points=[0,412];
    for(let i=0;i<=w+40;i+=34)points.push(i,y-16*Math.sin(i*.0067+j*2)-16*Math.sin(i*.015)-r()*12);
    poly(points.concat([w+40,409]),j?"#74bbca":"#89cbd7")
  }
  for(let i=-70;i<w+70;){
    const col=["#fee8c2","#b9e3dd","#e0efe2","#d4e5e9","#fff9e6","#ffc1a1"][Math.floor(r()*6)];
    const y=346+Math.cos(i*.007)*27+r()*22-12;
    const width=(22+r()*28)|0,h=412-y;
    if(Math.sin(i*.006)<.7){
      rect(i,y,width,h,col);
      rect(i,y,6,h,"#54849f50");
      if(r()>.6)rect(i+11,y-6,6,9,col);
      if(r()<.4)poly([i-4,y+3,i+width/2,y-9,i+width+4,y+3],"#c07b6a");
      else rect(i-2,y,width+4,4,"#598896");
      for(let k=0;k<2;k++)for(let v=0;v<3;v++)rect(i+10+width*.35*k,y+11+v*15,width*.18,6,"#79abc1");
    }
    i+=width-1
  }
  for(let i=-6;i<w+20;i+=9)ov(i,405-r()*13,6+r()*15,10+r()*28,r()>.5?"#55a89e":"#489da4");
  rect(0,403,w,10,"#4c91ad");
  for(const [i,k] of [[367,.63],[1499,.82]])lighthouse(i,407,k)
}
function lighthouse(x,y,s){
  group(x,y,s,0,()=>{
    ov(0,0,65,11,"#599da3");
    for(let i=0;i<4;i++)ov(i*25-34,-6,15,13,"#5da38a");
    poly([-27,0,-16,-121,16,-121,28,0],"#fff3dd","#679aa7",3);
    poly([-19,-82,-17,-112,17,-112,20,-82],"#f37265");
    poly([-24,-28,-21,-53,22,-53,25,-28],"#f37265");
    poly([-27,0,-16,-121,-7,-121,-10,0],"#6c839e50");
    rect(-6,-76,12,17,"#4e8496",null,0,4);
    rect(-23,-126,46,10,"#5e778d");rect(-14,-148,28,21,"#ffe683","#5a798b",3);
    poly([-21,-148,0,-167,21,-148],"#d9664f","#5a798b",3);
    line([0,-169,0,-180],"#5a798b",3)
  })
}
function sea(){
  rect(0,410,1280,310,grad(0,410,167,[[0,"#3db8c5"],[.44,"#68d0d1"],[1,"#9fdfcb"]]));
  const r=rand();
  for(let n=0;n<241;n++){
    const x=r()*1280,y=410+r()*296,s=3+30*r();
    line([x,y,x+s,y],n%2?"#b5f2dc88":"#118fac48",1+r()*4)
  }
  line([0,410,1280,410],"#dcf3e1",2)
}
function trawler(x,y,k,t,c){
  group(x,y,k,Math.sin(t*2.2)*.025,()=>{
    ov(0,9,62,8,"#3187ad80");
    poly([-67,-22,67,-22,49,5,-49,5],c,"#406a7b",3);
    poly([-59,-9,58,-9,47,3,-48,3],"#faf3de");
    rect(-33,-52,66,31,"#fff5d9","#447c84",2);
    for(let i=-1;i<=1;i++)rect(i*18-7,-46,14,15,"#6794a9");
    rect(-39,-57,78,7,"#3e7588");
    line([0,-57,0,-96],"#406a7b",3.7);
    poly([0,-94,25,-88+Math.cos(t*5)*3,0,-83],"#ff7252");
    line([-58,-25,0,-86,55,-22],"#5c9197",1.5);
    for(const x0 of [-44,44])ov(x0,-16,8,8,null,"#315c77",5);
    line([-88,5,-54,5],"#fff3de",3);
    line([-57,9,20,9],"#bff3df",2.3)
  })
}
function gull(x,y,k,t){
  const a=Math.cos(t*.93)*5;
  group(x,y,k,0,()=>{
    bez([-21,-7-a,-14,-11-a,-5,-7,0,0,5,-8,14,-9-a,22,-6-a],"#35728b",3);
    bez([-17,-7-a,-13,-7-a,-7,-6,0,0,5,-7,12,-8-a,16,-6-a],"#fff8d7",2);
  })
}
function fish(x,y,k,a,col,stroke=ink){
  group(x,y,k,a,()=>{
    poly([-14,0,-30,-10,-27,1,-30,11,-12,1],col,stroke,2.3);
    poly([-7,-6,-5,-16,8,-8],col,stroke,2.3);
    ov(0,0,21,11,col,stroke,2.3);ov(0,5,13,3,"#ffffff70");
    arc(14,0,8,2.35,4.04,stroke,1.6);
    ov(12,-2,2,2,stroke);poly([-1,0,-8,4,-8,-2],stroke);
  })
}
function post(x,y,h){
  rect(x-8,y-h,16,h,"#956443","#3c4d52",2.5,4);
  rect(x-5,y-h+2,5,h-5,"#c48e59",null,0,2);
  for(let i=0;i<3;i++)line([x-9,y-h+i*5+6,x+9,y-h+i*5+4],"#eecc89",3)
}
function pennant(x1,y1,x2,y2,drop,k=1){
  const n=Math.floor((x2-x1)/(64*k));
  if(n<=0)return;
  const t=f=>y1+(y2-y1)*f+drop*(1-(2*f-1)**2);
  const a=[];
  for(let i=0;i<=50;i++)a.push(x1+(x2-x1)*i/50,t(i/50));
  line(a,"#4d7079",2*k);
  for(let i=0;i<n;i++){
    const u=(i+.5)/n, x=x1+u*(x2-x1),y=t(u);
    const col=["#ee6854","#ffcc4f","#fff4cf","#23a9aa","#fa8d55"][i%5];
    const rot=Math.atan2(t(u+.01)-t(u-.01),(x2-x1)*.02);
    group(x,y,k,rot,()=>{
      poly([-18,2,18,2,0,44],col,"#4c777b",1.6);
      line([-13,7,13,7],"#ffffff80",2.8)
    })
  }
}
function box(x,y,k,fishcol,flip=1){
  group(x,y,k*flip,0,()=>{
    if(fishcol){
      fish(-16,-31,.81,-.56,fishcol);
      fish(18,-33,.7,-.41,fishcol)
    }
    rect(-43,-31,86,31,"#c97e4e","#5b524b",2.5,3);
    rect(-45,-34,90,8,"#e4a464","#5b524b",2.1,3);
    for(let i=0;i<2;i++)line([-40,-15+i*9,40,-15+i*9],"#885f44",1.8);
    for(let i of [-1,1])rect(i*34-4,-28,8,28,"#ecbc78","#8e6040",1.5);
    line([-33,-31,30,-31],"#ffd589",2.2);
  },k)
}
function plant(x,y,k){
  group(x,y,k,0,()=>{
    for(let i=-4;i<=4;i++){
      group(0,0,1,i*.33,()=>{
        const h=40+10*Math.sin(i*3.4);
        bez([0,2,-21,-32,-7,-h,0,-h,18,-h,12,-20,0,2],"#28676b",1.5,i%2?"#45a875":"#86c16a");
        line([0,0,0,-h+12],"#41795c",1.4)
      })
    }
    poly([-21,-8,20,-8,16,16,-15,16],"#df714a","#784b41",2);
    rect(-23,-10,46,7,"#f39054","#784b41",2,3)
  })
}
function lifering(x,y,r){
  ov(x,y,r,r,null,"#354d55",.45*r+4);
  ov(x,y,r,r,null,ivory,.45*r);
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    arc(x,y,r,a+.5,a+1.07,"#e95946",r*.45)
  }
}
function stall(x,y,s,sign,palette,width=300){
  const p=palette;
  group(x,y,s,0,()=>{
    const b=width/2;
    // Weatherboard, open shutters, ice trays and striped fabric awning.
    rect(-b,-230,width,230,"#6b8f8b","#365e63",3);
    for(let i=0;i<13;i++)rect(-b+i*width/13,-227,width/13-2,227,"#e5c18f");
    rect(-b+18,-175,width-36,110,"#3d7479","#45555a",5);
    rect(-b+27,-169,width-54,65,"#214d62");
    for(let j=0;j<5;j++){
      const u=(j-2)*(width-90)*.2;
      line([u,-170,u,-147],"#e4cb97",1.2);
      fish(u,-130,.75,PI/2,j%2?"#a2dcdc":"#ffc378","#456778");
    }
    for(let i=0;i<3;i++)box((i-1)*width*.295,-62,.81,i%2?"#ff9373":"#8bced2");
    rect(-b-5,-70,width+10,18,"#cd8157","#655551",3,4);
    for(let i=0;i<7;i++)rect(-b+i*width/7,-52,width/7-2,49,p[1],"#59818a",1);
    rect(-b-3,-53,width+6,46,"#13425825");
    for(let i of [-1,1])post(i*(b-8),0,249);
    rect(-b,-225,width,35,"#1231514a");
    for(let i=0;i<9;i++){
      const x0=-b+i*width/9,a0=-b-21+i*(width+42)/9,c=i%2?ivory:p[0];
      poly([x0,-253,x0+width/9,-253,a0+(width+42)/9,-199,a0,-199],c,"#345963",1.4);
      const w=(width+42)/9;
      C.beginPath();C.moveTo(a0,-200);C.lineTo(a0,-188);
      C.bezierCurveTo(a0,-164,a0+w,-164,a0+w,-188);C.lineTo(a0+w,-200);
      shade(C,c,"#345963",2)
    }
    line([-b-20,-200,b+20,-200],"#375762",3);
    rect(-b-2,-260,width+4,10,p[1],"#365765",3,4);
    rect(-115,-301,230,62,"#f0c688","#455961",3.2,10);
    rect(-110,-296,220,51,ivory,"#ae7d53",2,8);
    fish(-75,-270,.86,.03,p[0],"#305967");
    text(sign,22,-269,28,"#315163");
    box(b-30,2,.88,"#88bec8");
    plant(-b+7,-9,.88);
    lifering(b-14,-57,21)
  })
}
function board(x,y,sign,dir=1,color="#f5b648"){
  group(x,y,1,0,()=>{
    post(-2,0,114);
    group(0,-83,dir,0,()=>{
      poly([-80,-26,54,-26,81,0,54,26,-80,26],color,"#314a51",3);
      line([-72,-20,48,-20],"#ffe8a0",3);
      ov(-67,0,3.5,3.5,"#885b44");ov(61,0,3.5,3.5,"#885b44")
    },1);
    text(sign,-6*dir,-80,24,ink)
  })
}
function canopy(x,y,k){
  group(x,y,k,0,()=>{
    line([0,0,0,-220],"#4a5860",8);
    for(let i=0;i<2;i++){
      const j=i?1:-1;
      for(let m=0;m<4;m++){
        const x1=j*m*40,x2=j*(m+1)*40;
        poly([0,-222,x1,-166,x2,-166],(m+i)%2?"#ffe8b4":"#f68465","#466477",2)
      }
    }
    line([-160,-166,160,-166],"#365665",4);
    ov(0,-223,8,7,"#d97862","#415d66",2)
  })
}
function market(){
  // Background rail with slack dock rope.
  for(let i=-5;i<36;i++){
    const x=i*175,h=base-Math.max(0,floorAt(x,42));
    const h2=base-Math.max(0,floorAt(x+175,42));
    if(x>4190||x>610&&x<1120||x>3400&&x<4130)continue;
    post(x,h,66);
    bez([x,h-52,x+68,h-17,x+125,h2-23,x+175,h2-48],"#61747b",6);
    bez([x,h-54,x+68,h-19,x+125,h2-25,x+175,h2-50],"#ecc691",3.5);
  }
  stall(-517,base,1.04,"싱싱수산",["#ef7760","#62b9b1"],329);
  stall(548,base,1,"바다상회",["#42aea9","#ea9368"]);
  canopy(1010,base-top,.71);
  stall(1765,base-top,.82,"오징어집",["#ef7960","#49afaa"]);
  stall(2450,base-top,.79,"어묵 한입",["#f6b451","#c46c55"]);
  stall(3445,base-top,.81,"조개구이",["#4bb8b0","#ef8058"]);
  stall(4052,base,.8,"소라네",["#fd9758","#3ca5a2"],260);
  canopy(4875,base,.93);
  canopy(5550,base,1.06);
  board(-328,base,"출발");
  board(723,base,"오르막");
  board(3530,base-top,"내리막");
  for(const x of [1355,1926,280,4268,4630,5415]){
    const y=base-floorAt(x);
    box(x,y,1,"#ef9272");box(x+64,y,.75);plant(x+47,y-2,.95)
  }
  for(const [a,b,c,d,n] of [[-462,168,78,-90,148],[105,0,575,200,132],[592,195,1010,230,88],[1010,220,1313,123,95],[1680,151,2140,90,91],[2423,181,2670,16,107],[3096,98,3465,147,61],[3495,165,4034,273,90],[4920,319,5546,104,130]]) {
    // First pair are lower in the title frame than the high sun.
    if(a<200)continue;
    pennant(a,b,c,d,n,.82)
  }
  // Painted fish-market mast; the red clip is where the octopus grips.
  const tip=anchor(1),high=base-tip.h;
  line([tip.x,base-top,tip.x,high-34],"#354952",19);
  line([tip.x,base-top,tip.x,high-34],"#bc7852",13);
  rect(tip.x-11,high-43,22,13,"#e39b57","#374d5a",3,3);
  line([tip.x,high-21,tip.x+155,high-21],"#344b52",13);
  line([tip.x,high-21,tip.x+155,high-21],"#be8256",7);
  for(const i of [48,134])line([tip.x+i,high-17,tip.x+i,high+28],"#3a5d67",3);
  rect(tip.x+19,high+4,151,68,ivory,"#324e5d",3,13);
  fish(tip.x+104,high+39,2.1,-.06,"#ff8264");
  ov(tip.x,high,12,12,"#ea9150",ink,3);ov(tip.x,high,6,6,"#ffc245");
  // Water tap and reserve meter
  const tap=route.fountain;
  line([tap-110,base-top,tap-110,104,tap,104,tap,134],"#325966",29);
  line([tap-110,base-top,tap-110,104,tap,104,tap,134],"#56c0bc",22);
  line([tap-115,base-top,tap-115,100,tap-8,100],"#a8efda",4);
  rect(tap-20,121,40,16,"#c2f4d6","#3a5657",3,5);
  rect(tap-168,145,119,59,ivory,ink,3,8);
  text("급수대",tap-109,175,24,"#326074");
  const g=anchor(2);
  line([g.x-116,base-top,g.x-116,base-g.h-29,g.x,base-g.h-29],"#46606a",17);
  line([g.x-116,base-top,g.x-116,base-g.h-29,g.x,base-g.h-29],"#85b3b0",11);
  line([g.x,base-g.h-29,g.x,base-g.h-13],"#4c616e",4);
  ov(g.x,base-g.h,15,15,null,"#304854",9);
  ov(g.x,base-g.h,15,15,null,"#ffbb43",4.5);
  // Receiving banner. Leave room for helpers to carry the tank under it.
  const finish=route.length;
  for(const j of [-1,1])post(finish+255*j,base,354);
  rect(finish-264,base-339,528,65,ivory,"#346171",3,7);
  for(let i=0;i<2;i++)for(let j=0;j<4;j++)for(let k=0;k<2;k++){
    if((j+i)%2===0)rect(finish+(k?180:-252)+j*18,base-330+i*22,18,22,"#2e7789");
  }
  text("해맞이 항구",finish,base-305,36,"#2d6a75");
  lifering(finish+252,base-129,29);lifering(finish-252,base-138,29);
}
function timberRoad(x1,x2,y1){
  rect(x1,y1,x2-x1,730-y1,"#ad795c");
  rect(x1,y1,x2-x1,16,"#efb373");
  rect(x1,y1+16,x2-x1,57,"#cc8b59");
  const r=rand(x1+1283);
  for(let x=x1;x<x2;x+=112){
    const w=Math.min(112,x2-x);
    rect(x,y1,w,23,r()>.32?"#f5c277":"#ecac65","#805448",2.4);
    rect(x+1,y1+2,w-2,4,"#ffe4a0");
    for(const k of [9,Math.max(5,w-9)])ov(x+k,y1+13,2.4,2.4,"#956047");
    if(w>45)line([x+16,y1+16,x+w-20,y1+13],"#c8864c",2);
    const by=y1+24;
    rect(x,by,w,35,"#cb8758","#86564a",1.6);
    line([x+5,by+4,x+w-6,by+5],"#eda66a",2);
    for(let i=0;i<5;i++){
      const dy=9+r()*20,dx=8+r()*w*.28;line([x+dx,by+dy,x+dx+w*.49,by+dy+r()],"#ad6b4844",2.2)
    }
    if(w>47&&r()>.47)ov(x+29,by+17,11,4,null,"#ac6845",1.6);
    for(let k=0;k<4;k++){
      rect(x,by+34+k*40,w,40,"#9b6a55","#775449",2);
      line([x+5,by+40+k*40,x+w-6,by+42+k*40],"#b57957",3);
    }
  }
  for(let x=x1+42;x<x2;x+=313){
    rect(x-18,y1+30,36,279,"#704e46","#534248",2,3);
    rect(x-15,y1+28,27,279,"#ad6a4e","#7a4841",2,3);
    ov(x-1,y1+43,5,5,"#5b5150");
    line([x-9,y1+56,x-9,y1+178],"#cb8e62",3);
    for(let i=0;i<4;i++)line([x-18,y1+69+i*5,x+17,y1+67+i*5],"#d89c60",4.4)
  }
  line([x1,y1-1,x2,y1-1],"#714c42",3);
}
function road(){
  let start=-900,height=0;
  for(let i=0;i<2;i++){
    const x=i===0?route.upper:route.lower;
    for(let j=0;j<route.steps;j++){
      const x2=x+j*route.stairGap;
      timberRoad(start,x2,base-height);
      const prev=height;
      height+=(i===0?1:-1)*route.rise;
      line([x2,base-prev,x2,base-height],"#735348",3);
      start=x2;
    }
  }
  timberRoad(start,route.ramp,base);
  timberRoad(route.ramp+530,6060,base);
}
class Harbor{
  constructor(scale=1){
    this.layers=[];this.prepare(scale)
  }
  prepare(scale){
    this.scale=scale;
    this.air=bake(1280,720,sky,scale);this.sea=bake(1280,313,()=>{C.translate(0,-407);sea()},scale);
    this.land=bake(2120,420,()=>mountainLayer(2120),scale);
    this.layers=[];
    for(let x=-768;x<6000;x+=640){
      const scene=bake(642,720,()=>{
        C.translate(1-x,0);market();road()
      },scale);
      this.layers.push({x,scene});
    }
  }
  draw(g,camera,t){
    C.drawImage(this.air,0,0,1280,720);
    for(let i=0;i<8;i++){
      const x0=90+(1270+150*i+t*(6+i*.3)-camera*.07)%1260;
      gull(x0,196+Math.sin(t*.4+i)*18+i*11,.4+i%3*.14,t*2+i)
    }
    const dx=clamp((camera+732)*.14,0,840);
    C.drawImage(this.land,-dx,0,2120,420);
    C.drawImage(this.sea,0,407,1280,313);
    for(let i=0;i<20;i++){
      const s=Math.sin(t*1.92+i*6.63)*2;
      if(s>0)star((840+220*Math.sin(i*587)-camera*.047),415+i*4.1,2+s)
    }
    trawler(325+t*.11- (camera+640)*.31,451+Math.sin(t)*3,.95,t,"#d9675b");
    trawler(1455+Math.sin(t*.42)*3- (camera+640)*.34,429+Math.sin(t+3)*3,.78,t+3,"#d7964e");
    trawler(2205-t*.15- (camera+640)*.32,445+Math.sin(t)*3,.93,t,"#4788b0");
    const d=this.scale;
    for(const {x,scene} of this.layers){
      if(x+640<camera||x>camera+1280)continue;
      C.drawImage(scene,d,0,640*d,720*d,x-camera,0,640,720);
    }
    C.save(); C.translate(-camera,0);
    if(camera+1280>route.ramp&&camera<route.ramp+530){
      for(let i=0;i<13;i++){
        const x0=route.ramp+i*530/13,x1=x0+530/13+.6;
        const y0=base-floorAt(x0,0,g.time),y1=base-floorAt(x1,0,g.time);
        poly([x0,y0,x1,y1,x1,y1+23,x0,y0+23],i%2?"#deb479":"#edba6e","#754f3f",2.4);
        line([x0+4,y0+4,x1-4,y1+4],"#fff0ac",3.3);
        line([x0,y0+28,x1,y1+28],"#754f43",11);
        if(i%3===0)ov(x0+13,y0+15,4,4,"#784d35")
      }
    }
    if(camera+1280>route.fountain-180&&camera<route.fountain+70){
      const x=route.fountain;
      const active=g.filling;
      const left=28-g.added;
      rect(x-168,210,119,24,ink,null,0,4);rect(x-162,216,107,12,"#427988",null,0,3);
      if(left>0)rect(x-162,216,107*left/28,12,"#67e9ed",null,0,3);
      if(active){
        for(let i=0;i<6;i++){
          const w=Math.sin(t*18+i)*6;
          bez([x+i*5-12,137,x+w,184,x+6,211,x+i*6-15+w,base-g.carry-22],
            i%2?"#9eeff4":"#39c3e6",6)
        }
      }else if(left>0) {
        const f=(t*1.52)%1;ov(x,138+f*f*89,3,5,"#9aeaf6","#319aaf",1.4)
      }
    }
    if(camera+1280>route.barrier-240&&camera<route.barrier+125){
      const x=route.barrier,y=base-top;
      rect(x-31,y-201,62,200,"#518999",ink,3,8);
      rect(x-27,y-193,25,186,"#75adad",null,0,6);
      group(x,y-174,1,g.barrier*PI/2,()=>{
        rect(-196,-13,207,26,ivory,ink,3.5,9);
        for(let j=0;j<5;j++){
          const bx=-184+j*38;
          poly([bx+11,-11,bx+31,-11,bx+20,11,bx,11],"#f76a51");
        }
      });
      rect(x-56,y-230,112,42,ink,null,0,10);
      const go=g.gateState==="clear";
      for(let i=0;i<2;i++){
        const active=(i===1)===go;
        const col=active?(i?"#85ee9f":"#ff6b54"):"#4a6068";
        ov(x+(i?26:-26),y-209,15,15,col);
        if(active)ov(x+(i?22:-30),y-214,5,4,ivory)
      }
      ov(x,y-174,17,17,"#fbcb43",ink,3);
      ov(x,y-174,5,5,ink);
      for(let i=0;i<4;i++)poly([x-19,y-32-30*i,x,y-45-30*i,x+19,y-32-30*i,x+19,y-23-30*i,x,y-36-30*i,x-19,y-23-30*i],"#ffca52")
    }
    C.restore()
  }
}
window.Port={PI,TAU,ivory,ink,base,paint,rect,ov,poly,line,bez,arc,text,group,grad,star,fish,rand,get ctx(){return C},Harbor}
})();
