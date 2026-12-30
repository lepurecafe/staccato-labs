/* All artwork is drawn in local space. Repeatable paper grain and wear are independent of game state. */
(function(g){
"use strict";
const T=g.THREE;
const pi=Math.PI;
function sequence(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function canvas(w,h,draw,rx=1,ry=1){
  const el=document.createElement("canvas");el.width=w;el.height=h;
  // Wear is applied via getImageData. Keep the one-off paint pass on the CPU.
  const c=el.getContext("2d",{willReadFrequently:true});draw(c,w,h);
  const tex=new T.CanvasTexture(el);
  tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(rx,ry);tex.anisotropy=4;
  return tex;
}
function weather(c,w,h,n,power){
  const rand=sequence(34058);
  const im=c.getImageData(0,0,w,h),d=im.data;
  for(let i=0;i<d.length;i+=4){
    const q=(rand()+rand()-1)*power;
    d[i]+=q;d[i+1]+=q;d[i+2]+=q;
  }
  c.putImageData(im,0,0);
  for(let i=0;i<n;i++){
    c.fillStyle=rand()>.46?"#16100622":"#f0dfbe19";
    c.fillRect(rand()*w,rand()*h,1+rand()*3,.7+rand()*2);
  }
}
function stain(c,x,y,r,hex){
  const q=c.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,hex);q.addColorStop(1,hex.slice(0,7)+"00");
  c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)
}
function flooring(){
  return canvas(1536,1536,(c,w,h)=>{
    const rnd=sequence(190);
    c.fillStyle="#211e20";c.fillRect(0,0,w,h);
    const s=w/8;
    const a=["#514a45","#4b4944","#433f3e","#474345","#46413c"];
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      const x=i*s,y=j*s;c.save();c.translate(x,y);
      c.fillStyle=a[Math.floor(rnd()*a.length)];c.fillRect(2,2,s-3,s-3);
      c.fillStyle="#b0a18d";c.fillRect(2,2,s-4,1.5);
      c.fillStyle="#6d675b";c.fillRect(2,2,1,s-4);
      c.fillStyle="#141b19";c.fillRect(s-1,2,1.5,s);
      c.strokeStyle="#ad896158";c.lineWidth=1.8;c.strokeRect(8,8,s-16,s-16);
      for(let k=0;k<4;k++){
        c.translate(s,0);c.rotate(pi/2);
        c.beginPath();c.moveTo(3,3);c.lineTo(31,3);c.lineTo(3,31);c.closePath();c.fillStyle="#94734d";c.fill();
        c.strokeStyle="#b5a47c8c";c.beginPath();c.moveTo(37,7);c.lineTo(7,37);c.stroke()
      }
      for(let k=0;k<29;k++){
        c.strokeStyle=k%2?"#eee5ba10":"#1b17161a";c.lineWidth=rnd()*5;c.beginPath();
        let xx=rnd()*s,yy=rnd()*s;c.moveTo(xx,yy);
        for(let k=0;k<6;k++)c.lineTo(xx+=(rnd()*14-5),yy-=rnd()*8);
        c.stroke()
      }
      if(rnd()<.38){
        c.strokeStyle="#201813b0";c.lineWidth=1.5;c.beginPath();let xx=rnd()*s,yy=0;c.moveTo(xx,0);
        for(let k=0;k<15;k++)c.lineTo(xx+=rnd()*17-7,yy+=rnd()*13);
        c.stroke()
      }
      c.restore();
    }
    for(let i=0;i<370;i++)stain(c,rnd()*w,rnd()*h,rnd()*110+2,i%3?"#26231f39":"#93857524");
    weather(c,w,h,35000,24);
  },2.1,2.7)
}
function plaster(past){
  return canvas(1024,1024,(c,w,h)=>{
    c.fillStyle=past?"#8b392f":"#55605d";c.fillRect(0,0,w,h);
    const r=sequence(2035);
    for(let y=-20;y<h+80;y+=112)for(let x=-10;x<w+60;x+=64){
      c.save();c.translate(x+(y%224===-20?32:0),y);c.scale(1,1.45);
      c.strokeStyle=past?"#ce9d6b46":"#c7b98127";c.lineWidth=1.4;
      c.beginPath();c.moveTo(0,-45);c.bezierCurveTo(7,-19,23,-20,32,0);c.quadraticCurveTo(12,13,0,44);c.quadraticCurveTo(-12,13,-32,0);c.bezierCurveTo(-23,-20,-7,-19,0,-45);c.stroke();
      for(let j=0;j<6;j++){c.rotate(pi/3);c.beginPath();c.ellipse(0,-8,3,7,0,0,pi*2);c.stroke()}
      c.restore()
    }
    if(!past){
      for(let i=0;i<200;i++)stain(c,r()*w,r()*h,5+r()*170,i%5?"#20170f60":"#b9b69848");
      for(let i=0;i<42;i++){
        const px=r()*w,py=r()*h;
        for(let j=0;j<40;j++){
          const xx=px+r()*80-40;
          c.fillStyle="#251e160c";c.fillRect(xx,py+r()*14,1+r()*6,r()*180);
          stain(c,xx,py+r()*19,r()*10,"#10090732")
        }
      }
      for(let i=0;i<35;i++){
        c.lineWidth=r()*2;c.strokeStyle="#140e0f85";c.beginPath();let x=r()*w,y=r()*h;c.moveTo(x,y);
        for(let k=0;k<17;k++)c.lineTo(x+=r()*11-6,y+=r()*17);c.stroke()
      }
    }
    weather(c,w,h,55000,past?14:34)
  })
}
function carpet(){
  return canvas(512,1024,(c,w,h)=>{
    c.fillStyle="#731223";c.fillRect(0,0,w,h);
    for(const x of [4,12,20,57,64,447,455,492,500,508]){c.fillStyle="#bb8b55";c.fillRect(x,0,2,h)}
    for(let i=0;i<8;i++){
      c.strokeStyle="#dfa756";c.lineWidth=2;
      for(let x of [39,473]){
        c.beginPath();c.moveTo(x,i*128);c.lineTo(x-15,i*128+64);c.lineTo(x,i*128+128);c.lineTo(x+15,i*128+64);c.closePath();c.stroke()
      }
      c.strokeStyle="#d583473f";
      c.beginPath();c.arc(256,i*128,114,0,2*pi);c.stroke()
    }
    weather(c,w,h,50000,27)
  },1,2)
}
function text(c,label,y,size,col,font="serif"){
  c.textAlign="center";c.textBaseline="middle";
  c.fillStyle=col;c.font="bold "+size+"px "+(font==="serif"?'"Songti SC","AppleMyungjo","Batang",serif':'"Pretendard","Apple SD Gothic Neo",sans-serif');
  c.fillText(label,c.canvas.width/2,y,c.canvas.width*.93)
}
function sign(top,main,bottom,bg="#301e19",fg="#ffe2a2"){
  return canvas(768,256,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(12,12,w-24,h-24);c.lineWidth=1;c.strokeRect(21,21,w-42,h-42);
    c.fillStyle="#fff4c7";
    for(const x of [43,w-43])for(const y of [43,h-43]){
      c.beginPath();c.moveTo(x,y-11);c.lineTo(x-6,y);c.lineTo(x,y+11);c.lineTo(x+6,y);c.fill()
    }
    text(c,top,46,28,fg,"sans");text(c,main,main&&(!bottom&&!top)?133:125,bottom||top?87:106,fg);
    text(c,bottom,205,28,fg,"sans");
    weather(c,w,h,1550,18)
  })
}
function poster(past,ticket=false){
  const rand=sequence(53);
  return canvas(512,768,(c,w,h)=>{
    c.fillStyle="#271f32";c.fillRect(0,0,w,h);
    c.lineWidth=5;c.strokeStyle="#eccc8d";c.strokeRect(15,15,482,738);
    c.lineWidth=1.5;c.strokeRect(25,25,462,718);
    c.save();c.beginPath();c.rect(32,32,w-64,h-64);c.clip();
    for(let i=0;i<89;i++){
      const x=rand()*512,y=rand()*580;
      c.fillStyle="#fbe7ac";c.fillRect(x,y,rand()*6,rand()*7)
    }
    for(let i=0;i<72;i++){
      const a=i/36*pi;c.strokeStyle="#dea45582";c.beginPath();
      c.moveTo(w/2+Math.cos(a)*162,310+Math.sin(a)*162);
      c.lineTo(w/2+Math.cos(a)*(i%2?239:204),310+Math.sin(a)*(i%2?239:204));c.stroke();
    }
    c.fillStyle="#edb45e";c.beginPath();c.arc(256,310,152,0,pi*2);c.fill();
    c.fillStyle="#181a2d";c.beginPath();c.arc(212,260,149,0,pi*2);c.fill();
    c.fillStyle="#c53e34";c.beginPath();c.moveTo(226,297);c.bezierCurveTo(218,422,119,476,60,515);
    c.quadraticCurveTo(231,539,423,491);c.quadraticCurveTo(254,433,265,293);c.fill();
    c.fillStyle="#fbd8ab";c.beginPath();c.arc(241,263,34,0,pi*2);c.fill();
    c.fillStyle="#120d20";c.beginPath();c.arc(228,253,35,0,pi*2);c.fill();
    c.fillStyle="#21172d";c.fillRect(10,520,500,215);
    text(c,"E U N H A    •    1 9 9 6",79,28,"#ffdc9c","sans");
    text(c,"여름의 끝",586,75,"#ffe6a8");text(c,ticket?"막을 내리는 시각":"한 서 린  ─  독 창 회",661,29,"#ffe9c5");
    text(c,ticket?"21  :  17":"1996. 08. 17   S A T",704,30,"#e5b47d","sans");
    c.restore();
    if(!past)for(let i=0;i<140;i++)stain(c,rand()*w,rand()*h,rand()*59,"#44353079");
    weather(c,w,h,8600,past?19:58);
  })
}
function clockFace(past){
  return canvas(512,512,(c,w,h)=>{
    c.save();c.translate(256,256);
    c.fillStyle=past?"#f7dea9":"#88765c";c.beginPath();c.arc(0,0,255,0,2*pi);c.fill();
    c.strokeStyle="#674e31";c.lineWidth=5;c.beginPath();c.arc(0,0,233,0,2*pi);c.stroke();
    for(let i=0;i<60;i++){
      c.rotate(pi/30);c.fillStyle="#321b18";c.fillRect(-2,-228,4,i%5===4?24:11);
    }
    c.fillStyle="#39251c";c.font='bold 44px Georgia';c.textAlign="center";c.textBaseline="middle";
    for(let i=1;i<=12;i++)c.fillText(i,Math.sin(i*pi/6)*176,-Math.cos(i*pi/6)*176);
    c.font="24px Georgia";c.fillText("EUNHA",0,-81);
    if(past){
      for(const [val,width,len] of [[17/60,8,156],[(9+17/60)/12,14,112]]){
        c.save();c.rotate(val*2*pi);c.fillRect(-width/2,-len,width,len+35);c.restore()
      }
      c.beginPath();c.arc(0,0,14,0,2*pi);c.fill()
    }else{
      c.lineWidth=4;c.strokeStyle="#272321";c.beginPath();c.moveTo(-170,200);c.lineTo(-87,55);c.lineTo(-4,23);c.lineTo(0,-51);c.lineTo(102,-186);c.stroke()
    }
    c.restore();weather(c,w,h,2000,past?8:48)
  })
}
function wood(){
  return canvas(512,512,(c,w,h)=>{
    const r=sequence(54);c.fillStyle="#966347";c.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){
      const y=r()*512,j=r()*2*pi;
      c.strokeStyle=i%3?"#21100720":"#ffe1922b";c.lineWidth=r()*2;
      c.beginPath();for(let x=0;x<=512;x+=8)c.lineTo(x,y+Math.sin(x*.024+j)*2+Math.sin(x*.012+j*.7)*4);
      c.stroke()
    }
    weather(c,w,h,3000,18)
  })
}
function glow(){
  return canvas(128,128,(c,w,h)=>{
    const q=c.createRadialGradient(64,64,0,64,64,64);
    q.addColorStop(0,"#ffffff");q.addColorStop(.12,"#ffffffa8");q.addColorStop(.3,"#ffffff46");q.addColorStop(.67,"#ffffff13");q.addColorStop(1,"#ffffff00");
    c.fillStyle=q;c.fillRect(0,0,w,h)
  })
}
g.Palette={sequence,canvas,wood,carpet,clockFace,sign,poster,glow,plaster,flooring};
})(window);
