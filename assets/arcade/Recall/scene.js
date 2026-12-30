(function(){
"use strict";
const {glow,path,poly,oval,hero,enemy,blade}=Ink;
const tau=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(x,a)),{W,H}=RecallGame;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
class Scene {
  constructor(canvas) {
    this.canvas=canvas;this.c=canvas.getContext("2d",{alpha:false});
    this.art=document.createElement("canvas");this.time=0;this.reset();
    this.weather=Array.from({length:reduced?24:150},(_,i)=>({x:Math.random()*1340,y:Math.random()*760,z:Math.random()+.24}));
    this.resize();
  }
  resize(){
    const d=Math.min(2,Math.max(1,Math.ceil(devicePixelRatio*this.canvas.clientWidth/1280)));
    if(d===this.scale)return;
    this.scale=d;this.art.width=this.canvas.width=W*d;this.art.height=this.canvas.height=H*d;
    const ctx=this.art.getContext("2d");ctx.scale(d,d);window.paintCourt(ctx);
    this.c.setTransform(d,0,0,d,0,0);
  }
  reset(){this.fx=[];this.trajectories=[];this.damage=0;this.shake=0;this.flash=0}
  sparks(x,y,count,col,speed){
    for(let i=0;i<(reduced?count*.3:count);i++){
      const a=Math.random()*tau,v=(.25+Math.random())*speed;
      const ttl=.15+Math.random()*.31;
      this.fx.push({type:"spark",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,ttl,life:ttl,col:i%3?col:"#ffedb5",w:1+Math.random()*2});
    }
  }
  add(type,x,y,ttl,col,r,a=0){this.fx.push({type,x,y,ttl,life:ttl,col,r,a})}
  event(n,d) {
    const {x,y}=d;
    if(n==="recall"){
      this.add("ring",x,y,.38,"#7fffee",82);
      this.flash=.099;this.shake=Math.min(4,d.count*.6);
    }
    if(n==="dash")this.add("ring",x,y,.24,"#d7edbe",45);
    if(n==="stick"){this.sparks(x,y,8,"#7bfaf2",89);this.add("ring",x,y,.25,"#8ef6f5",22)}
    if(n==="hurt"){this.damage=.36;this.shake=7;this.add("ring",x,y,.29,"#ff5932",63)}
    if(n==="slice"||n==="cut"){
      this.sparks(x,y,d.kill?20:9,"#93fff1",d.kill?236:116);
      this.add("slash",x,y,.19,"#fffacc",d.kill?73:46,Math.random()*1.85-.82);
      this.add("ring",x,y,.31,"#eea458",d.kill?34:21);this.shake=Math.max(this.shake,d.kill?3:1);
    }
    if(n==="burst"){
      this.add("ring",x,y,.28,"#ff836a",116);this.add("ring",x,y,.45,"#ff432f",93);
      this.sparks(x,y,35,"#ff6435",330);
    }
  }
  update(dt){
    this.time+=dt;
    this.damage=Math.max(0,this.damage-dt);this.shake=Math.max(0,this.shake-dt*30);this.flash=Math.max(0,this.flash-dt);
    for(const v of this.fx){
      v.ttl-=dt;if(v.type!=="spark")continue;
      v.x+=v.vx*dt;v.y+=v.vy*dt;v.vx*=Math.exp(-dt*3.5);v.vy=v.vy*Math.exp(-dt*3.5)+130*dt;
    }
    this.fx=this.fx.filter(v=>v.ttl>0);this.trajectories=this.trajectories.filter(v=>(v.ttl-=dt)>0);
  }
  weatherPass(c,t){
    c.lineWidth=1;
    for(let i=0;i<this.weather.length;i++){
      const q=this.weather[i],s=q.z;
      if(i<13){
        const x=(q.x+t*52+24*Math.sin(t*1.7+i))%1340-35,y=(q.y+t*38*s)%760-20;
        c.save();c.translate(x,y);c.rotate(t*2+q.x);c.scale(1.5*s,1.5*s);
        poly(c,[0,-5,1,-2,4,-3,2,0,4,1,1,2,0,4,-1,2,-4,0,-2,-1,-4,-3,-1,-2],i%2?"#b35628cd":"#992f22cd");
        c.restore();continue;
      }
      if(i<35){
        const v=(q.z*30+t*1.38)%1;
        oval(c,q.x,q.y,v*13,v*5,null,"rgba(183,233,234,"+(1-v)*.22+")",.95);continue;
      }
      const x=(q.x+t*210*s)%1340-35,y=(q.y+t*768*s)%760-35;
      path(c,[x,y,x+s*3,y+s*12],"#c3dfef26",.9)
    }
  }
  dangers(c,g,t){
    for(const a of g.pulses){
      const f=clamp(1-a.left/1.26,0,1);
      glow(c,a.x,a.y,a.r,"#f3310d",f*.6);
      oval(c,a.x,a.y,a.r,a.r,"#b7252226","#ff705b",2);
      oval(c,a.x,a.y,a.r*f,a.r*f,null,"#ffaf78",2);
      c.save();c.translate(a.x,a.y);c.rotate(t);
      for(let i=0;i<8;i++){c.rotate(tau/8);poly(c,[0,-72,6,-86,-6,-86],"#ff775e")}
      c.restore();
    }
    for(const e of g.enemies)if(e.attack>0){
      const dash=e.type==="d",d=dash?214:1380;
      const a=[e.x,e.y,e.x+Math.cos(e.aim)*d,e.y+Math.sin(e.aim)*d];
      if(dash)path(c,a,"#fa532635",26);
      c.setLineDash([6,6]);path(c,a,dash?"#ff784e":"#f092cc",2.1);c.setLineDash([]);
      oval(c,e.x,e.y,19+24*e.attack,19+24*e.attack,null,"#ffa563",1.8)
    }
    for(const s of g.bolts){
      path(c,[s.x-s.vx*.092,s.y-s.vy*.092,s.x,s.y],"#ff628594",5);
      glow(c,s.x,s.y,31,"#ff216b",.73);
      oval(c,s.x,s.y,7.5,7.5,"#ffe195","#ff4590",3);
    }
  }
  weapons(c,g,t) {
    const p=g.player,targets=new Set();
    for(const e of g.echoes){
      c.globalAlpha=Math.min(.56,e.ttl);path(c,[e.ax,e.ay,e.bx,e.by],"#19d6e0",12);path(c,[e.ax,e.ay,e.bx,e.by],"#b2ffff",2);
    }
    c.globalAlpha=1;
    for(const b of g.blades){
      if(b.state==="stuck"||b.state==="back"&&b.delay>0){
        const line=[b.x,b.y,p.x,p.y];
        path(c,line,"#51eddb20",4);path(c,line,"#89ffe4b5",1.25);
        for(const e of g.enemies)if(!e.born&&RecallGame.nearest(e.x,e.y,...line).d<=e.r+(g.talents.has("edge")?18:9))targets.add(e);
        const phase=(t*1.25+b.slot*.169)%1;
        glow(c,b.x+(p.x-b.x)*phase,b.y+(p.y-b.y)*phase,6,"#d6fffa",.76);
        glow(c,b.x,b.y,26,"#001420",.9);
        oval(c,b.x,b.y,21+Math.sin(t*4)*2,21+Math.sin(t*4)*2,null,"#6bffdd85",1.3);
      }
      if(b.state==="back"&&!reduced)this.trajectories.push({a:[b.sx,b.sy,b.x,b.y],ttl:.19});
      if(b.state==="out")path(c,[b.x,b.y,b.x-b.vx*.043,b.y-b.vy*.043],"#adfaed8c",2);
    }
    for(const v of this.trajectories){
      c.globalAlpha=Math.min(1,v.ttl*3.2);path(c,v.a,"#45ebc2",8);path(c,v.a,"#ddffff",2);
    }
    c.globalAlpha=1;
    for(const e of targets){
      c.save();c.translate(e.x,e.y);
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2);
        path(c,[-6,-(e.r+9),0,-(e.r+5),6,-(e.r+9)],"#87ffdf",2.4);
      }
      c.restore();
    }
    for(const b of g.blades)if(b.state!=="hand")blade(c,b.x,b.y,b.angle,1.15,b.state==="back");
  }
  effects(c){
    for(const fx of this.fx){
      const k=fx.ttl/fx.life;
      c.globalAlpha=Math.min(1,k*1.86);
      if(fx.type==="spark"){
        path(c,[fx.x,fx.y,fx.x-fx.vx*.032,fx.y-fx.vy*.032],fx.col,fx.w);
      }else if(fx.type==="ring"){
        const r=fx.r*(1-k*k);
        oval(c,fx.x,fx.y,r,r,null,fx.col,2*k+1);
      }else{
        c.save();c.translate(fx.x,fx.y);c.rotate(fx.a);
        const len=fx.r*(1.35-k*.65);
        poly(c,[-len,0,-2,-4*k,len,0,4,4*k],fx.col);
        c.restore()
      }
    }
    c.globalAlpha=1;
    if(this.damage>0) {
      const g=c.createRadialGradient(640,360,150,640,360,640);
      g.addColorStop(0,"#fb173000");g.addColorStop(1,"#ef2416");
      c.fillStyle=g;c.globalAlpha=this.damage*1.3;c.fillRect(0,0,W,H);c.globalAlpha=1;
    }
    if(this.flash>0&&!reduced){c.fillStyle="rgba(126,255,238,"+this.flash+")";c.fillRect(0,0,W,H)}
  }
  render(g,aim){
    const c=this.c,p=g.player,t=this.time;
    c.save();c.lineJoin="round";c.lineCap="round";
    if(this.shake>0&&!reduced)c.translate(Math.cos(t*372)*this.shake,Math.sin(t*246)*this.shake);
    c.drawImage(this.art,0,0,W,H);
    if(g.slow>0){c.fillStyle="#4d81da26";c.fillRect(0,0,W,H)}
    this.weatherPass(c,t);
    this.dangers(c,g,t);
    if(p.cd>0){
      c.beginPath();c.arc(p.x,p.y,28,-Math.PI/2,tau*(1-p.cd/1.32)-Math.PI/2);
      c.lineWidth=2;c.strokeStyle="#ffdb91ba";c.stroke()
    }
    if(g.active&&g.available>0&&!g.round){
      let dist=aim.visible?Math.hypot(aim.x-p.x,aim.y-p.y):135;
      const len=g.phase==="ready"?Math.max(100,dist):Math.min(dist,85);
      c.setLineDash([4,8]);c.lineDashOffset=-t*17;
      path(c,[p.x,p.y,p.x+Math.cos(p.angle)*len,p.y+Math.sin(p.angle)*len],"#ffe7aaaf",1.5);
      c.setLineDash([]);c.lineDashOffset=0;
    }
    this.weapons(c,g,t);
    for(const e of g.enemies)enemy(c,e,t);
    hero(c,p,t);this.effects(c);
    if(aim.visible&&g.active){
      c.save();c.translate(aim.x,aim.y);
      const rad=g.phase==="ready"?14+2*Math.sin(t*4):10;
      oval(c,0,0,rad,rad,"#10202b75","#fff1b4",1.4);
      for(let i=0;i<4;i++){c.rotate(Math.PI/2);path(c,[rad-3,0,rad+5,0],"#fff0b3",2)}
      oval(c,0,0,2,2,"#ffedb2");c.restore();
    }
    c.restore();
  }
}
window.RecallScene=Scene;
})();
