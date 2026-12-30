/* Painted tabletop. Sprites are cached separately from the linen map. */
(function(){
'use strict';
const {W,H,roads,front,center,posts,pos,here,loc,TOTAL,watch}=Relay;
const {sin,cos,PI}=Math, TAU=PI*2, ink='#172e31',gold='#ecbf73',paper='#fff2ce';
const army=['#20748c','#23569a','#247466','#aa3626','#e09931','#523b27'];
const mantle=['#39acc0','#5a9bd2','#5bc391','#ed6744','#ffd87a','#a76236'];
const unitTag=['기병','창병','궁병'],unitPower=[4,3,3];
let c,clock=0,t=0;
const atlas=new Map();
function path(p,edge,w=1,fill){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function circle(x,y,rx,ry,col,edge,w=1,a=0){
  c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function plate(x,y,w,h,col=ink,edge='#f4d293',corner=5){
  const l=x-w/2,r=x+w/2,u=y-h/2,d=y+h/2,k=corner;
  path([l+k,u,r-k,u,r,u+k,r,d-k,r-k,d,l+k,d,l,d-k,l,u+k],edge,1.5,col);
}
function label(s,x,y,size=17,col=paper,weight=700,align='center'){
  c.textAlign=align;c.textBaseline='middle';
  c.font=weight+' '+size+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.fillStyle=col;c.fillText(s,x,y+1);
}
function mist(x,y,size,color){
  const g=c.createRadialGradient(x,y,0,x,y,size);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');circle(x,y,size,size,g)
}
function flag(x,y,k,s=1,left=1,phase=0){
  c.save();c.translate(x,y);c.scale(s*left,s);
  const a=sin(clock*4+phase)*2.5,b=sin(clock*5+phase+1)*2;
  path([0,0,0,-52],'#392d20',3.2);path([-1,0,-1,-52],'#d5ad71',1);
  circle(0,-52,2.2,2.5,gold,'#62422c',.75);
  path([0,-49,12,-51+a,27,-49+b,23,-40+b,27,-30+b,14,-32+a,0,-30],'#4c3224',1,army[k]);
  path([1,-48,12,-50+a,25,-48+b,21,-40+b,24,-31+b,14,-33+a,1,-31],'#ffdb8c',1);
  path([5,-43+a*.28,10,-47+a*.7,16,-42+a,10,-37+a*.75],'#ffe4a0',1.4,'#f3cf78');
  c.restore()
}
function man(k,mounted,phase,walk,dir=1){
  const dark='#2b2825',speed=walk?sin(phase):0,hop=walk?Math.abs(speed)*1.7:0;
  const chest=army[k],cap=mantle[k],bow=k===2,courier=k===4;
  if(mounted){
    const coat=courier?'#e9d7ae':k===3?'#5d3d31':k===5?'#483123':'#8e5537';
    const mane=courier?'#725438':'#35271f';
    path([-12,-14,-17,-15,-23,-8+speed,-27,-6+speed*2,-21,-5,-13,-10],dark,.8,mane);
    for(let i=0;i<4;i++){
      const x=[-11,-8,7,10][i],s=(i%2===0?1:-1)*(i>1?-1:1),j=sin(phase+s*.48)*4*(walk?1:0)*s;
      const y=(i%2===0?0:1)-Math.max(0,j*.85);
      const points=[x,-10-hop,x+j*.64+(i<2?2:-2),-5-hop,x+j*1.42,y,x+j*1.42+2,y];
      path(points,dark,3.5);path(points.slice(0,-2),i%2?coat:'#55402e',2)
    }
    c.save();c.translate(0,-hop);
    path([-12,-16,-16,-13,-14,-7,-8,-6,5,-6,11,-8,16,-18,18,-15,21,-15,22,-18,17,-25,15,-28,14,-25,11,-26,10,-22,6,-16,-5,-15],dark,1.4,coat);
    path([-12,-15,-14,-11,-12,-7,-4,-8,-8,-12,-1,-15],null,0,'#dbab712b');
    path([4,-17,10,-23,12,-26,16,-26,12,-23,10,-17,9,-14],dark,1,mane);
    circle(16,-22,.92,.92,'#211a17');
    path([19,-20,17,-17,10,-15,5,-18],dark,1.1);
    path([-7,-17,-6,-9,4,-9,6,-17],dark,1,chest);
    path([-5,-16,-4,-11,3,-11],gold,1.2);
    c.translate(0,-14);
    path([-3,-2,3,0,2,6,5,6],dark,3.75);path([-3,-2,3,0,2,4],'#5a4531',2.1);
  }else{
    for(const s of [-1,1]){
      const x=(2.5+speed*2)*s;
      path([s*2,-8,x,0,x+1.8,0],dark,3.5);
      path([s*2,-8,x,-1],'#765737',1.9);
    }
    c.save();c.translate(0,-6-hop*.55)
  }
  path([-4,-11,-9,-8,-13-speed,-4,-8,-4,-9,0,1,-2],dark,1,chest);
  path([-4,-13,-6,-8,-6,0,5,.5,5,-10,2,-13],dark,1.2,chest);
  path([-4,-11,2,-9,4,-5,-1,-6],null,0,cap);
  path([-5,-4,5,-4],gold,1.35);
  if(bow){
    path([8,-16,12,-11,13,-6,11,-1,8,2],'#643e22',2.2);
    path([8,-16,5,-6,8,2],'#eff1cb',1);
    path([5,-6,16,-6],dark,1.1)
  }else if(courier){
    path([-3,-11,4,-6],'#3b2f24',2.75);
    path([-12,-14,-12,-24],'#372f28',1.6);
    path([-12,-23,-24,-23+speed,-19,-20,-24,-16+speed,-12,-17],'#8a512b',1,'#f2c656');
    path([-12,-14,-11,0],'#4d3925',2);
    path([-6,-12,3,-4],'#ffd978',2);
    path([-8,-6,-7,-1,1,-3,0,-9],'#3c3028',1.2,'#fff2ca');
    circle(-3,-5,1.5,1.6,'#bc4f2e');
  }else{
    const a=mounted?4:0;
    path([4,1,12+a,-22+a],'#3e3027',2.2);
    path([11+a,-21+a,15+a,-27+a,14+a,-18+a],'#403c31',.95,'#dbebd5');
    path([11+a,-19+a,6+a,-20+a,8+a,-16+a],null,0,'#b94f2c')
  }
  path([0,-10,4,-6,8,-7],dark,4.2);
  path([0,-10,4,-6,8,-7],cap,2.7);
  circle(8,-7,1.8,1.7,'#e8ad72');
  circle(1,-15,4.55,5.2,'#f3bd84',dark,1.25);
  path([-3,-14,-2,-11,1,-10,3,-10],dark,1.45);
  circle(3,-15,.86,.86,dark);
  path([-5,-16,-4,-20,0,-22,4,-21,6,-17],dark,1.15,'#2d4446');
  path([-6,-16,6,-17],dark,2.7);path([-5,-16.6,6,-17.2],gold,1.1);
  path([-4,-19,-1,-21,2,-21],cap,1.3);
  path([0,-22,-2,-25,-6,-25,-9,-23-speed,-4,-23],dark,.75,cap);
  if(!mounted&&!bow){
    circle(-3,-5,5.2,6.6,army[k],dark,1.15);
    circle(-3,-5,4,5,null,'#f4d09b',1.1);
    circle(-3,-5,1.6,1.8,'#d19f5e');
  }
  c.restore()
}
function figure(k,mounted,x,y,size,dir=1,walk=false,phase=0){
  const frame=walk?Math.floor((clock*14+phase)%8):8;
  const key=[k,+mounted,frame].join('.');
  let sprite=atlas.get(key);
  if(!sprite){
    sprite=document.createElement('canvas');
    sprite.width=64*3;sprite.height=52*3;
    const hold=c;c=sprite.getContext('2d');c.scale(3,3);c.translate(32,48);
    c.lineCap=c.lineJoin='round';man(k,mounted,frame*PI/4,walk);
    c=hold;atlas.set(key,sprite)
  }
  circle(x+size*2,y+size,(mounted?17:7)*size,3.8*size,'#26322566');
  c.save();c.translate(x,y);c.scale(size*dir,size);
  c.drawImage(sprite,-32,-48,64,52);c.restore()
}
function arrow(x,y,a,col,size=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
  path([-7,-6,0,0,-7,6,1,6,9,0,1,-6],'#263f38',1.3,col);c.restore()
}
function route(line,from,to,col,wide=4,style=0){
  if(Math.abs(from-to)<3)return;
  c.save();
  const a=Math.min(from,to),b=Math.max(from,to),p=line.at(a),q=line.at(b);
  const points=[p.x,p.y];
  for(let i=0;i<line.marks.length;i++)
    if(line.marks[i]>a&&line.marks[i]<b)points.push(...line.p[i]);
  points.push(q.x,q.y);
  if(style)path(points,'#23342b7f',wide+3);
  c.setLineDash(style?[11,8]:[4,10]);
  c.lineDashOffset=-clock*16*(from<to?1:-1);
  path(points,'#211c1e88',wide+2);
  path(points,col,wide);
  c.restore();
  for(let i=a+32;i<b-15;i+=style?63:105){
    const z=line.at(i);
    arrow(z.x,z.y,z.angle+(from<to?0:PI),col,style?1:.76)
  }
}
function water(){
  for(let i=0;i<112;i++){
    const y=(i*93.76+clock*(10+i%6*1.8))%720;
    if(Math.abs(y-171)<22||Math.abs(y-375)<10)continue;
    const x=MarchMap.riverX(y)+(i*11.7%38-19);
    c.globalAlpha=.36+sin(clock*2+i*.3)*.28;
    path([x-3,y,x+2,y+1,x+5,y],'#f7f0c4',1.55)
  }
  c.globalAlpha=1
}
function smoke(x,y,n,color,rate=1){
  for(let i=0;i<n;i++){
    const p=(clock*.75*rate+i*.761)%1;
    c.globalAlpha=(1-p)*.67;circle(x+sin(i*2.3+p)*6+12*p,y-p*50,4+p*10,5+p*4,color)
  }
  c.globalAlpha=1
}
function headquarters(g){
  flag(75,342,1,.91,-1);flag(143,314,0,.97);
  flag(1017,333,0,.8,-1);
  figure(5,true,106,394,1.1);
  for(const r of g.riders)if(r.mode==='idle')figure(4,true,r.x+3*r.n,r.y+r.n*13,.78);
  plate(117,434,121,34);label('장군 본진',117,435,18);
  plate(1031,396,95,32);label('정찰대',1031,396,17);
  for(const [x,y] of [[157,480],[482,426],[547,122]])smoke(x,y,4,'#eadbb980',.42);
  if(g.lit){
    mist(188,301,76,'#ff9226e5');smoke(188,296,13,'#57463c');
    for(let j=0;j<9;j++){
      const x=188+sin(clock*6+j)*10,y=298-cos(j*8)*3;
      path([x-4,y,x+sin(clock*12+j*14)*7,y-17-11*cos(clock*9+j),x+4,y],null,0,j%2?'#f96726':'#ffd558')
    }
  }
}
function bird(g){
  if(!g.scout)return;
  const f=(t-g.scout.at)/3.6;
  const {x,y}=watch.at(watch.len*f);
  c.save();c.translate(x,y-11);c.scale(-1.36,1.36);
  const bend=sin(clock*11)*13;
  circle(3,15,11,3,'#2f3d3266');
  mist(0,0,30,'#fdf9e1c5');
  path([-12,3,-8,-1,-14,-3,-2,-3,7,-5,11,-4,14,-2,10,-1,6,1,0,3],'#3a403d',1.2,'#ede9ce');
  path([1,-4,-6,-5+bend*.5,-18,-5+bend,-10,-2+bend,-5,1+bend*.5,3,1],'#3a403d',1,'#fff3d3');
  circle(9,-3,.9,.9,ink);
  path([0,3,5,3],'#ae4935',2.8);c.restore();
  plate(x,y+22,151,29,'#293e3c','#ffe88a');label('보고 도착 '+Math.ceil(3.6*(1-f))+'초 전',x,y+22,15.5,paper)
}
function enemyArmy(g){
  for(const wave of g.rounds){
    if(!wave.seen||t>wave.end+1.6||wave.contact-t>19)continue;
    let progress=Math.max(0,Math.min(1,1-(wave.contact-t)/18));
    const retreat=wave.over,attack=wave.clash&&!retreat;
    const dx=retreat?(t-wave.end)*180:0;
    for(const dir of [-1,1]){
      const enemy=dir<0?wave.north:wave.south;
      if(!enemy.force)continue;
      const cavalry=enemy.kind==='기병';
      const count=Math.max(3,Math.ceil(enemy.force*(cavalry?.82:1.36)));
      const x=888+(1-progress)*180+dx,y=(dir<0?164:552)-13+20*progress;
      const rows=cavalry?2:3;
      for(let i=0;i<count;i++){
        const sx=x+Math.floor(i/rows)*(cavalry?37:21)+(i%rows)*8+sin(i+clock*4)*1.2;
        const sy=y+(i%rows)*(cavalry?21:16)-(cavalry?6:10)+cos(i+clock*3.5)*1.2;
        if(i===rows){
          flag(sx+9,sy-6,3,.96,1,4);
        }
        figure(3,cavalry,sx+(attack?sin(t*6+i)*6:0),sy,cavalry?.88:1.01,retreat?1:-1,true,i*3);
      }
      if(attack){
        const hurt=enemy.force>g.sum(dir,enemy.kind);
        if(hurt)smoke(837,y-44,11,'#423025');
        for(let i=0;i<7;i++){
          const f=(clock*1.2+i*.427)%1;
          const a=i%2?1-f:f,bx=788+115*a,by=y-17-sin(a*PI)*(52+i*5);
          path([bx,by,bx-9+18*(i%2),by+cos(a*PI)*(11-22*(i%2))],'#392c23',1.45);
          circle(bx,by,1.6,1.6,'#edbd72')
        }
        for(let i=0;i<9;i++){
          const q=clock*2.7+i*.231,p=q%1,px=861+sin(i*2.1)*13,py=y-15+cos(i*1.83)*18;
          c.globalAlpha=1-p;
          mist(px,py,15,hurt?'#ff6622df':'#ffeeaacc');
          path([px,py,px+cos(i)*p*19,py-sin(i*3.8)*p*19],'#ffeba4',2);
        }
        c.globalAlpha=1
      }
    }
  }
}
function gateStatus(g,side,target,areas){
  const north=side===-1,y=north?164:552,gate=g.gates[north?0:1];
  const wave=g.intel,e=wave&&(north?wave.north:wave.south),power=g.sum(side,e&&e.kind);
  const danger=e&&power<e.force,clash=g.live&&e.force>0;
  const x=921,cy=y-(north?104:98),on=target===side;
  flag(804,y-11,gate.hp===0?3:0,.74,-1);
  flag(867,y-11,gate.hp===0?3:1,.74,1,3);
  const hp=Relay.gatePercent(gate);
  if(clash&&danger){
    c.globalAlpha=.6+sin(clock*6)*.2;mist(837,y-12,71,'#ff602a99');c.globalAlpha=1;
  }
  plate(x,cy,297,65,clash&&danger?'#572722f5':'#142e30f2',on?'#ffda71':'#e8cd92',7);
  if(on)path([x-130,cy+32,x-122,cy+40,x-114,cy+32],null,0,'#ffda71');
  label(loc(side),x-112,cy-5,22,on?'#ffdf85':paper);
  label(hp+'%',x-65,cy-5,17,hp<40?'#ff9777':paper);
  path([x-30,cy-19,x-30,cy+8],'#829487',1);
  label('방어 '+power,x+10,cy-5,17.5,'#8fdacc');
  label('／',x+51,cy-5,15,'#889f92');
  const enemy=e&&e.force>0?'적 '+e.kind+' '+e.force:'적 없음';
  label(enemy,x+97,cy-5,17,danger?'#ff9c76':'#ffd09e');
  box(x-130,cy+14,260,6,'#685e48');
  box(x-130,cy+14,260*gate.hp/100,6,hp<40?'#e96848':'#62c6ab');
  areas.push({x,y:cy,w:297,h:65,type:'to',id:side},{x:839,y:y-5,w:92,h:125,type:'to',id:side})
}
function camp(g,target,areas){
  const x=702,y=362;
  flag(657,383,0,.82);
  plate(x,y,77,34,target===0?'#e2bc72':ink);
  label('병영',x,y,18,target===0?ink:paper);
  areas.push({x,y,w:78,h:38,type:'to',id:0});
}
function roadsigns(g,selected,areas){
  for(const [id,x,y,w] of [[0,399,116,139],[1,309,479,145]]){
    const active=selected===id;
    const danger=id&&g.forecast;
    plate(x,y,w,33,danger?'#762f25':active?'#ffdfa0':'#233939eb',active?'#fff0af':'#eac990');
    const desc=id?(g.lit?'봉화':danger?'매복':'개방'):'안전';
    label(Relay.routeName[id]+' · '+desc,x,y,17,active&&!danger?ink:paper);
    areas.push({x,y,w,h:37,type:'road',id})
  }
  if(g.danger||g.forecast){
    mist(303,400,48,'#ef481cb3');
    for(let j=0;j<3;j++)figure(3,false,282+j*20,393+13*(j%2),1,-1,true,j*2);
    circle(302,362,14,14,'#b73b21','#f9d693',2);
    label('!',302,363,20)
  }
}
function squad(g,u,selected,areas){
  const p=pos(u.s),moving=!here(u),a=posts[u.to]-u.s;
  const group=g.units.filter(v=>here(v)&&v.to===u.to).sort((a,b)=>a.id-b.id);
  const offset=moving?0:(group.indexOf(u)-(group.length-1)/2)*60;
  const x=p.x,y=p.y+offset,lit=u.id===selected;
  const facing=moving&&cos(p.angle)*a<0?-1:1;
  const mounted=u.id===0;
  if(lit){
    circle(x,y,57+sin(clock*4)*2,27,'#ffe79655','#654726',4);
    circle(x,y,57+sin(clock*4)*2,27,null,'#fff1a8',2.4)
  }else circle(x,y,51,23,'#2a756242','#e9f2c59b',1.3);
  const count=mounted?4:8,rows=mounted?2:4;
  for(let i=0;i<count;i++){
    const row=Math.floor(i/rows);
    const sx=x+(i%rows-(rows-1)*.5)*(mounted?35:21)+row*8-5,sy=y-6+row*19;
    if(i===0)flag(sx-8,sy-8,u.id,.81,-1,u.id*2);
    figure(u.id,mounted,sx,sy,mounted?.94:1.04,facing,moving,i+u.id)
  }
  const inCamp=!moving&&u.to===0&&group.length===1;
  const tx=x-(inCamp?101:100),ty=inCamp?y-57:y;
  plate(tx,ty,99,34,lit?'#ffdd91':'#153737',lit?'#fff2bf':'#ffe1a2');
  label((u.id+1)+'  '+unitTag[u.id]+' '+unitPower[u.id],tx,ty,17.3,lit?'#382813':paper);
  areas.push({x,y,w:100,h:52,type:'unit',id:u.id},{x:tx,y:ty,w:103,h:38,type:'unit',id:u.id})
}
function riders(g){
  for(const r of g.riders){
    if(r.mode==='idle'||r.mode==='lost')continue;
    const outgoing=r.mode==='out',m=outgoing?1.03:.84;
    const dir=cos(r.angle)<0?-1:1;
    const x=r.x+(-5+10*r.n)*sin(r.angle),y=r.y+3+5*r.n;
    for(let k=0;k<6;k++){
      const f=(clock*2.4+k*.25)%1;
      c.globalAlpha=(1-f)*.8;
      circle(x-26*f*cos(r.angle)+sin(k)*6,y-26*f*sin(r.angle),2+f*5,2+f*2,'#f7dba4')
    }
    c.globalAlpha=1;
    mist(x,y-12,33,outgoing?'#ffde739e':'#f5d18955');
    figure(4,true,x,y,m,dir,true,3);
    const bx=x+dir*28,by=r.leg==='road'&&r.route===0&&x>298&&x<504?y+26:y-38;
    if(outgoing){
      plate(bx,by,51,25,'#ffd375','#6e4d2c',4);label(r.seq+'호',bx,by,15,'#402e19')
    }
  }
}
function wind(){
  for(let j=0;j<22;j++){
    const x=(j*93+clock*(5+j%6))%W,y=(j*273+clock*7+12*sin(j+clock*.72))%H;
    circle(x,y,2.86,1.2,j%2?'#e8903fe1':'#f5ce75db',null,0,j+clock)
  }
}
class Field{
  constructor(canvas){
    this.canvas=canvas;
    this.areas=[];
    this.bg=document.createElement('canvas');
    const ratio=Math.min(2,Math.max(1,window.devicePixelRatio||1));
    this.bg.width=canvas.width=W*ratio;this.bg.height=canvas.height=H*ratio;
    const ctx=this.bg.getContext('2d',{alpha:false});ctx.scale(ratio,ratio);MarchMap.paint(ctx);
    this.ratio=ratio;
    this.ctx=canvas.getContext('2d',{alpha:false});
  }
  draw(g,state,elapsed){
    c=this.ctx;clock=elapsed;t=g.t;
    c.setTransform(1,0,0,1,0,0);c.drawImage(this.bg,0,0);
    c.scale(this.ratio,this.ratio);c.lineJoin=c.lineCap='round';
    const areas=this.areas=[];water();
    const unit=g.units[state.unit],ok=!g.reason(state.unit,state.to);
    if(ok){
      const road=roads[state.road];
      route(road,0,road.len,g.forecast&&state.road?'#ef6741':'#fff2ac',3);
      route(front,center,center+unit.s,'#fff2ac',3);
      route(front,center+unit.s,center+posts[state.to],'#58d5c4',4,1)
    }
    for(const r of g.riders)if(r.mode==='out'){
      const lane=roads[r.route],target=center+g.units[r.unit].s;
      route(lane,r.d,lane.len,'#ffe073',4,1);
      route(front,center+r.s,target,'#ffe073',4,1)
    }
    for(const u of g.units)if(!here(u))route(front,center+u.s,center+posts[u.to],'#5dd1c4',4,1);
    headquarters(g);roadsigns(g,state.road,areas);camp(g,state.to,areas);enemyArmy(g);
    for(const dir of [-1,1])gateStatus(g,dir,state.to,areas);
    for(const u of g.units.slice().sort((a,b)=>Number(a.id===state.unit)-Number(b.id===state.unit)))squad(g,u,state.unit,areas);
    riders(g);bird(g);wind();
  }
  pick(event){
    const box=this.canvas.getBoundingClientRect(),x=(event.clientX-box.left)*W/box.width,y=(event.clientY-box.top)*H/box.height;
    for(let i=this.areas.length-1;i>=0;i--){
      const a=this.areas[i];
      if(Math.abs(x-a.x)<a.w/2&&Math.abs(y-a.y)<a.h/2)return a
    }
    for(let id=0;id<2;id++){
      const road=roads[id];
      for(let j=40;j<road.len-30;j+=10){
        const p=road.at(j);
        if(Math.hypot(p.x-x,p.y-y)<19)return {type:'road',id}
      }
    }
    return null
  }
  static portrait(canvas,id){
    c=canvas.getContext('2d');canvas.width=128;canvas.height=128;
    c.scale(2,2);c.lineJoin=c.lineCap='round';
    circle(32,32,30,30,'#dcc08a','#a47e47',1);
    circle(32,32,27,27,'#ecdcb5','#f7e7bb',1.5);
    if(id===0)figure(id,true,34,55,1.08);
    else figure(id,false,30,56,1.47)
  }
}
window.Field=Field;
})();
