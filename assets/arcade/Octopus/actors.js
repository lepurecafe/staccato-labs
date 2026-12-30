/* Two dock hands and one very opinionated passenger. All attachment points
   come from the same tank transform as the free surface and spill physics. */
(()=>{
"use strict";
const {PI,TAU,ivory,ink,base,rect,ov,poly,line,bez,arc,text,group,grad,star,rand}=Port;
const {span,inner,anchor,clamp,floorAt}=OctopusCore;
const red="#f95257",rasp="#a9314e",pink="#ff8980",white="#fffcf3";
const cats=[
  {fur:"#ffac40",dark:"#b6522b",coat:"#f76739",shadow:"#aa392c",stripe:"#dc6825",cream:"#fff4d7"},
  {fur:"#86bbda",dark:"#1d537a",coat:"#258cbe",shadow:"#26548a",stripe:"#4678a1",cream:"#f4fdfb"}
];
const C=()=>Port.ctx;
function pose(g,x,y){
  const a=Math.cos(g.tilt),b=Math.sin(g.tilt);
  return {x:g.x+x*a+y*b,y:base-g.carry+y*a-x*b}
}
function eye(x,y,k,closed,look=0){
  group(x,y,k,0,()=>{
    if(closed){bez([-5,1,-2,-5,2,-5,5,1],ink,2.7);return}
    ov(look,0,4.1,6.35,ink);
    ov(look-1.1,-2.6,1.46,1.8,white)
  });
}
function mouth(x,y,bad){
  if(bad){ov(x,y+3,4.2,5.5,ink);ov(x-.3,y+5,2.9,2,"#ff8478")}
  else{
    bez([x-7,y,x-6,y+4,x-1,y+5,x,y,x+1,y+5,x+6,y+4,x+7,y],ink,2.3)
  }
}
function foot(x,y,theta,colors,dir){
  group(x,y,1,theta,()=>{
    rect(-8,-24,16,21,colors.shadow,ink,3,5);
    rect(-10,-18,19,14,"#f7bc41",ink,3,4);
    bez([-10,-10,-7,-10,6,-11,12,-9,16,-7,17,-2,15,0,12,2,-6,1,-9,1,-11,1,-12,-5,-10,-10],ink,3,"#ffd957");
    line([-8,-2,14,-2],"#b16f32",2.3);
    line([7,-7,11,-7],ivory,2.4)
  })
}
function kitten(g,i,t){
  const d=i?-1:1,colors=cats[i],p=g.p[i],x=g.x-d*span;
  const h=pose(g,-d*147,31),y=base-p.foot;
  const px=(h.x-x)*d,py=h.y-y;
  const phase=p.phase+i*2,walk=g.state==='go'?p.walk:0;
  const beat=Math.sin(phase*2)*walk;
  const mood=Math.max(g.stress,g.grip?.83:0);
  const closed=((t+i*1.2)%3.4)<.11;
  const bad=g.state==="lost"||g.gateWarn>.61||Math.abs(g.tilt)>.34;
  const happy=g.state==="won";
  const hop=happy?Math.max(0,Math.sin(t*9+i*1.4))*7:0;
  const bx=-(10+p.lift*5+walk*2);
  const by=-58+beat*2.7-Math.sin(t*3+i)-p.lift*6-hop;
  group(x,y,d,0,()=>{
    const wag=Math.sin(t*3.64+i*1.4)*8.5;
    const tail=[bx-19,by+22,bx-49,by+29,bx-64,by+15+wag,bx-58,by-7+wag];
    bez(tail,ink,20);bez(tail,colors.fur,14);
    bez([bx-58,by-7+wag,bx-60,by-4+wag,bx-60,by+1+wag,bx-60,by+4+wag],colors.cream,13.8);
    line([bx-57,by+12+wag*.87,bx-58,by+10+wag*.87],colors.stripe,10);
    for(let leg=-1;leg<=1;leg+=2){
      const q=leg*Math.sin(phase)*walk;
      const fly=Math.max(0,leg*Math.cos(phase))*walk*14;
      const fx=bx*.52+leg*13+q*12,fy=-fly-hop;
      const thigh=[bx+leg*10,by+18,fx+q*6,fy-19,fx,fy-10];
      line(thigh,ink,18);line(thigh,colors.shadow,12);foot(fx,fy,q*.29,colors,d)
    }
    group(bx,by,1,-p.drive*.026*d,()=>{
      rect(-25,-21,54,57,colors.coat,ink,3.4,16);
      rect(-20,18,43,14,colors.shadow,null,0,5);
      for(let j=0;j<3;j++)line([-21,1+j*7,24,1+j*7],ivory,3.3);
      rect(-12,-1,9,26,colors.shadow,ink,2,3);
      rect(12,-1,9,26,colors.shadow,ink,2,3);
      rect(-20,11,44,20,colors.shadow,ink,2.5,5);
      for(let j=-1;j<=1;j+=2)ov(5+j*12,15,2.8,2.8,"#ffd664",ink,1.2);
      line([-5,25,7,25],"#eeb564",3);
      ov(1,-7,28,8,"#fef7e4",ink,2.6);
      poly([-12,-10,-33,1,-34,-9,-47,-10,-26,-20],colors.coat,ink,2.4);
      group(-bx,-by,1,0,()=>{
        // The paw always meets the rotating grip, even between stair steps.
        const fore=[bx+4,by+8,px-14,by+13,px-2,Math.min(by+7,py+27),px,py];
        bez(fore,ink,21);bez(fore,colors.fur,15.2);
        ov(bx+3,by+6,12,14,colors.coat,ink,2.9,-.45);
        line([bx-5,by+11,bx+7,by+16],white,2.9)
      });
      group(-1,-45,1,-.036+Math.sin(t*2.7+i)*.04+mood*.06*d,()=>{
        // Ears, broad cheeks and a little cotton fishmonger's cap.
        poly([-41,-10,-36,-41,-10,-25,11,-25,33,-41,41,-10],colors.fur,ink,3.3);
        poly([-35,-21,-33,-33,-21,-24],"#f77f75");
        poly([32,-19,30,-33,19,-23],"#f77f75");
        ov(0,0,43,35,colors.fur,ink,3.3);
        for(let s=-1;s<=1;s+=2){
          for(let j=0;j<2;j++)line([s*(39-j*1.6),-5+j*9,s*(31+j*1.2),-3+j*7],colors.stripe,3.9)
        }
        ov(4,12,34,21,colors.cream);
        bez([-38,-20,-25,-50,23,-50,36,-20],ink,3.4,colors.coat);
        bez([-14,-36,-5,-44,6,-44,15,-37],"#ffffff75",3);
        ov(0,-42,5,3.7,colors.shadow,ink,2.1);
        rect(-37,-25,74,10,colors.coat,ink,2.8,5);
        bez([-8,-16,4,-27,27,-25,39,-20,41,-16,37,-12,31,-13,21,-16,8,-14,-8,-16],ink,2.2,colors.shadow);
        ov(-8,-30,9,9,white,ink,2.4);
        rect(-13,-32,10,5,colors.coat,null,0,2.3);
        for(let s=-1;s<=1;s+=2){
          const xx=5+s*16;
          if(bad)line([xx-4*s,-1,xx+3*s,3,xx-4*s,7],ink,3);
          else eye(xx,2,1.08,closed||happy,d*(1.35+walk*.5));
          ov(3+s*23,13,6.9,3.2,"#ff9c89");
          line([s*33,11,s*48,8.8],ink,2.3);
          line([s*34,15,s*46,18.4],ink,2.3)
        }
        poly([2,8,10,8,6,11.8],ink);
        mouth(6,12,bad||g.grip&&g.strain>28);
        if(mood>.85||p.lift>.6){
          const dy=-12+((t*1.7+i)%1)*16;
          bez([-36,dy,-36,dy+5,-26,dy+13,-35,dy+14,-44,dy+14,-40,dy+6,-36,dy],"#286e9d",1.7,"#bff6ff");
          ov(-37,dy+9,1.3,2,white)
        }
      });
    });
  },1)
}
function paw(g,i){
  const d=i?-1:1,h=pose(g,-d*147,31);
  group(h.x,h.y,d,-g.tilt,()=>{
    ov(0,1,13,11,ivory,ink,3.1);
    line([0,4,0,10],"#c49c79",1.8);line([6,4,6,8],"#c49c79",1.8)
  },1)
}
function octo(g,t,x,y){
  const q=g.octo,shaky=q.stun>0||g.state==="lost";
  const blink=(t%2.85)<.095||g.state==="won"||q.cheek>.58;
  const tension=g.strain/60;
  const k=1+.035*Math.sin(t*4.8)+q.stun*.094;
  group(x,y,k,g.tilt*.42+Math.sin(t*2)*.052,()=>{
    for(let i=0;i<8;i++){
      const s=i%2?1:-1,j=Math.floor(i/2);
      const f=Math.sin(t*(3.4+g.stress*3)+i*1.8);
      const b=31-j*7.8,e=61-j*14+f*3.6,h=6+j*6.9+f*6;
      const leg=[s*b,7,s*(b+4),32,s*(e+1),34+j*2,s*e,h];
      bez(leg,rasp,17);bez(leg,j===0?pink:red,12.75);
      ov(s*e,h+2,3.4,2.4,"#ffcfab")
    }
    ov(0,-4,42,37,grad(0,-42,69,[[0,"#ff9180"],[.5,"#ff645e"],[1,red]]),rasp,3.1);
    ov(-16,-31,9,3.75,"#ffccc0",null,2,-.34);ov(-3,-34,3.4,2.4,"#ffdbbf");
    for(const s of [-1,1]){
      if(shaky)line([s*22,-8,s*13,-4,s*22,1],ink,3.9);
      else eye(s*17,-3,1.28,blink,clamp(q.v*.032,-2,2));
      ov(s*26,7,7,4,"#ffac98");ov(s*26.5,6,2.3,1.25,"#ffd4ac");
      if(tension>.4)line([s*13,-15,s*23,-20],rasp,3.5)
    }
    const r=9+(shaky?3:0)+Math.sin(t*5);
    if(blink)bez([-7,6,-5,14,5,14,7,6],rasp,3.7);
    else{
      ov(0,8,10,r,"#ff9f85",rasp,2.3);
      ov(0,8,4.4,r*.51,"#792940")
    }
    if(g.grip===2||q.cheek>.3)star(35,-27,6,"#ffef75")
  },1/k)
}
function tendril(g,t){
  if(!g.grip)return;
  const a=anchor(g.grip),tx=a.x,ty=base-a.h;
  const d=g.grip===1?-1:1;
  const neck=pose(g,g.octo.x+d*33,-8);
  const tension=clamp(g.strain/60,0,1);
  const s=clamp(g.gripAge/.2,0,1);
  const drawX=neck.x+(tx-neck.x)*s, drawY=neck.y+(ty-neck.y)*s;
  const swing=Math.sin(t*7)*(7-6*tension);
  const path=[neck.x,neck.y,neck.x+21*d,neck.y-90*s,
      drawX-46*d+swing,drawY+64*(1-tension),drawX,drawY];
  const r=20-5*tension;
  bez(path,rasp,r);bez(path,red,r-5);
  for(let j=1;j<=5;j++){
    const k=j/6,l=1-k;
    const at=(a,b,c,d)=>a*l*l*l+3*b*l*l*k+3*c*l*k*k+d*k*k*k;
    ov(at(neck.x,path[2],path[4],drawX)+3*d,at(neck.y,path[3],path[5],drawY),3.1,2.35,"#ffba9d")
  }
  if(s>=1){
    arc(tx,ty-2,14,-.45,4.35,rasp,r*.81);arc(tx,ty-2,14,-.45,4.35,pink,r*.57);
    star(tx+23,ty-14,4+Math.sin(t*4),ivory)
  }
}
function tank(g,t){
  // First draw the metal frame, then fill its rounded interior with the
  // simulated surface. The passenger gets its own refraction/highlight pass.
  const k=pose(g,0,0);
  group(k.x,k.y,1,-g.tilt,()=>{
    rect(-158,21,316,19,"#edb14a",ink,3.5,7);
    rect(-135,-76,270,136,"#8dd5dbf2",ink,4,13);
    rect(-126,-72,252,122,grad(0,-72,122,[[0,"#e9ffff"],[.72,"#bfeaed"],[1,"#68bfce"]]),"#4b98a6",2,9);
    C().save();rect(-126,-72,252,122,null,null,0,9);C().clip();
    const wave=[];
    for(let n=-32;n<=32;n++){
      const u=n/32;wave.push(u*inner,50-g.surface(u))
    }
    const back=wave.map((n,i)=>i%2?n-5+Math.sin(t*3+i*.18)*2:n);
    poly([...back,126,54,-126,54],"#91ddde");
    poly([...wave,126,54,-126,54],grad(0,-43,93,[[0,"#56e1e8"],[.66,"#27bbde"],[1,"#1c8fc5"]]));
    line(wave,"#e8fffb",3.8);
    for(let j=0;j<18;j++){
      const dx=Math.sin(j*13.3+1)*103+Math.cos(t+j)*6;
      const y=49-((t*.31+j*.173)%1)*92;
      const r=1.5+j%4;
      if(y-r>50-g.surface(dx/inner))ov(dx,y,r,r,"#64dfed","#d8fffe",1.2)
    }
    const x=g.octo.x;
    const yy=clamp(50-g.surface(x/126)*.52,-17,10);
    octo(g,t,x,yy);
    poly([-103,-76,-88,-76,-126,15,-126,-22],"#ffffff55");
    poly([92,-76,124,-76,69,51,38,51],"#ffffff26");
    poly([70,-76,79,-76,25,51,16,51],"#ffffff41");
    line([-120,-61,-120,26],"#dbffff",4.2);
    line([119,-47,119,31],"#c8ffff",2.8);
    for(let i=0;i<7;i++)line([108-i%3*4,33-i*12,114,33-i*12],"#ddffff",2.4);
    C().restore();
    rect(-140,-82,280,13,"#ffbd39",ink,3.4,5);
    line([-134,-78,133,-78],"#ffed9c",3.4);
    rect(-136,49,272,14,"#e29139",ink,3,6);
    line([-130,53,130,53],"#ffd060",3.4);
    for(let s of [-1,1]){
      rect(s*123-14,44,28,21,"#fff0b2",ink,3,5);ov(s*123,54,4,4,"#856444");
      rect(s*123-12,-84,24,17,"#ffdd68",ink,2.9,4);ov(s*123,-75,3,3,ink)
    }
    if(g.stress>.78){
      const side=g.wave>0?-1:1;
      if(g.surface(side)>110)for(let i=0;i<5;i++){
        const a=(t*3.7+i/5)%1;
        ov(side*(118+i*4),-72-Math.sin(a*PI)*12,2+a*2,4+a*3,"#9cffff","#269abc",1.4)
      }
    }
  });
  tendril(g,t)
}
class Cast{
  constructor(){this.rng=rand(717);this.bits=[];this.last=0}
  event(name,data,g){
    const n=this.rng;
    if(name==="spill"||name==="bump"||name==="fill"){
      const refill=name==="fill",d=refill?0:(data.side||1);
      const p=pose(g,d*134,-78);
      const count=refill?6:Math.min(23,3+Math.ceil((data.amount||6)*2.1));
      for(let i=0;i<count;i++){
        this.bits.push({x:p.x,y:p.y,vx:(refill?(n()-.5):d)*(.3+n())*156,vy:-40-n()*196,
          size:2+n()*4,ttl:.64+n()*.36,type:"water",angle:(n()-.5)*.81});
      }
    }
    if(name==="grab"||name==="open"||name==="release"||name==="bump"){
      const a=anchor(data.type||2),cx=name==="bump"||name==="open"?g.x+210:a.x,
        cy=name==="bump"||name==="open"?250:base-a.h;
      for(let i=0;i<11;i++){
        const f=i/11*TAU;
        this.bits.push({x:cx,y:cy,vx:Math.sin(f)*139,vy:Math.cos(f)*139-134,
          size:3+6*n(),ttl:.41+n()*.32,type:"star",angle:0});
      }
    }
    if(name==="won"){
      for(let i=0;i<135;i++)this.bits.push({x:g.x+(n()-.37)*1300,y:-n()*460,vx:(n()-.5)*131,vy:110*n(),
        size:5+n()*5,ttl:4.9,type:"paper",angle:n()*PI,col:["#ff725d","#ffe272","#00cee6",white,"#69d884"][i%5]})
    }
  }
  particles(t){
    const delta=clamp(t-this.last,0,.06);this.last=t;
    for(const s of this.bits){
      s.x+=s.vx*delta;s.y+=s.vy*delta;s.vy+=(s.type==="paper"?286:937)*delta;
      s.ttl-=delta;
      if(s.type==="star")star(s.x,s.y,Math.min(1,s.ttl*4)*s.size,"#ffed86");
      else if(s.type==="paper"){
        group(s.x,s.y,1,s.angle+=delta*6,()=>rect(-s.size*.5,-6,s.size,12,s.col,null,0,2))
      }else{
        if(s.y>base-floorAt(s.x)+13)s.ttl=0;
        const r=s.size*clamp(s.ttl*2.75,.08,1);
        ov(s.x,s.y,r,r*1.5,"#5fddf6","#197ba1",1.44,s.angle);ov(s.x-1,s.y-1,r*.48,r*.5,ivory)
      }
    }
    this.bits=this.bits.filter(s=>s.ttl>0&&s.y<734)
  }
  draw(g,camera,t,title=false){
    C().save(); C().translate(-camera,0);
    for(const i of [0,1])ov(g.x+(i?1:-1)*span,base-g.p[i].foot+2,51,9,"#552b2861");
    ov(g.x,base-floorAt(g.x,50,g.time)+3,115,8,"#4b282538");
    for(const i of [0,1])kitten(g,i,t);
    tank(g,t);paw(g,0);paw(g,1);
    if(title){
      for(let i=0;i<6;i++){
        const u=(t*.35+i*.429)%1;
        const x=g.x+Math.sin(i*2.28)*105+u*33,y=base-192-116*u;
        const k=(i%3+1)*3;
        C().globalAlpha=Math.sin(u*PI);
        ov(x,y,k,k,"#d4fff978",white,2);ov(x-k*.3,y-k*.4,k*.32,k*.28,white)
      }
      C().globalAlpha=1
    }
    this.particles(t);C().restore()
  }
}
window.Actors={Cast}
})();
