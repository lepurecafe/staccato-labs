/* Pure simulation. World units are the 1280 × 720 reference canvas. No DOM or render clock. */
(function(global) {
"use strict";
const W=1280,H=720, EDGE=36, STEP=1/120;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const hypot=Math.hypot;
const unit=(dx,dy)=>{
  const l=hypot(dx,dy);
  return l>0.00001?[dx/l,dy/l]:[0,-1];
};
function nearest(x,y,ax,ay,bx,by) {
  const dx=bx-ax,dy=by-ay;
  const f=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);
  const qx=ax+f*dx,qy=ay+f*dy;
  return {x:qx,y:qy,d:hypot(x-qx,y-qy)};
}
const talents=[
  {key:"magnet",title:"흡인",copy:"회수선 가까이 있는 적을 칼날 쪽으로 끌어당깁니다."},
  {key:"echo",title:"잔영",copy:"회수한 자리에 0.8초 동안 적을 베는 칼자국을 남깁니다."},
  {key:"time",title:"찰나",copy:"회수할 때 1.1초 동안 적과 적의 화살이 느려집니다."},
  {key:"edge",title:"서릿날",copy:"단검의 베는 폭이 넓어지고, 두꺼운 갑옷도 한 번에 꿰뚫습니다."}
];
// Spawn times relative to start of a wave. Packs arrive through the four gates.
const packs=[
 [[3.6,"ww",1],[6.8,"www",3],[10.3,"dw",0],[14,"www",2]],
 [[0,"www",3],[.2,"ww",1],[2.8,"s",0],[5.2,"wdw",2],[8.5,"wwww",1],[10,"d",3],[12.8,"wsw",2],[16.2,"dwwd",0],[19.4,"wwww",3]],
 [[0,"dww",3],[.2,"www",1],[2,"s",2],[3,"wwww",0],[5.8,"dwwd",1],[8,"sw",3],[10,"wwww",2],[12.5,"dwdw",0],[14.5,"wsw",1],[17,"wwww",3],[19,"dwwd",2],[22,"wwwww",0]]
];
const makeBlade=slot=>({slot,state:"hand",x:0,y:0,vx:0,vy:0,angle:0,hit:new Set(),leave:0});
function emptyStats() {
  return {casts:0,pulls:0,hits:0,kills:0,best:0,groups:0,nonEmpty:0,cutShots:0,damage:0,firstKill:null,history:[]};
}
class Combat {
  constructor(listener=()=>{},seed=2301){
    this.send=listener;this.seed=seed;this.reset();
  }
  roll(){
    this.rng=(Math.imul(1664525,this.rng)+1013904223)>>>0;
    return this.rng/4294967296;
  }
  emit(name,data={}){
    if(data.x!==undefined) data.pan=clamp((data.x-W/2)/640,-1,1);
    this.send(name,data);
  }
  reset(){
    this.rng=this.seed;this.clock=0;this.phase="ready";this.wave=0;this.id=0;
    this.player={x:640,y:440,vx:0,vy:0,hp:5,maxHp:5,angle:-Math.PI/2,walk:0,inv:0,dash:0,cd:0,flash:0};
    this.blades=Array.from({length:6},(_,i)=>makeBlade(i));
    this.stats=emptyStats();this.score=0;this.talents=new Set();this.options=[];
    this.enemies=[];this.bolts=[];this.echoes=[];this.pulses=[];this.round=null;
    this.castWait=0;this.pullWait=0;this.nextPull=0;this.slow=0;this.stop=0;this.endWait=0;
    this.fallback=0;this.emptyTime=0;this.setup(0);
  }
  setup(stage){
    this.wave=stage+1;this.waveTime=0;this.pack=0;this.stageKills=0;this.endWait=0;
    this.total=packs[stage].reduce((n,r)=>n+r[1].length,0)+(stage===0?5:0);
    this.slow=0;this.echoes=[];this.bolts=[];this.pulses=[];this.round=null;this.sealIn=stage===1?3.6:2.8;
    this.blades.forEach(b=>{b.state="hand";b.hit.clear()});
    this.nextPull=0;this.castWait=this.pullWait=this.stop=0;
    const p=this.player;
    p.x=640;p.y=stage?360:440;p.vx=p.vy=p.cd=p.dash=0;p.inv=stage?1:0;
    if(stage===0) {
      [[640,162],[640,260],[643,342],[245,275],[1035,275]].forEach(([x,y])=>this.spawn("w",x,y,0));
    } else {
      p.hp=Math.min(p.hp+1,p.maxHp);
      this.phase="combat";this.emit("wave",{wave:this.wave});
    }
  }
  get available(){return this.blades.filter(b=>b.state==="hand").length}
  get planted(){return this.blades.filter(b=>b.state==="stuck").length}
  get active(){return this.phase==="combat"||this.phase==="ready"}
  aimAt(x,y){
    const p=this.player;
    if(hypot(x-p.x,y-p.y)>1)p.angle=Math.atan2(y-p.y,x-p.x);
  }
  spawn(type,x,y,born){
    const heavy=type==="s";
    this.enemies.push({id:++this.id,type,x,y,born,hp:heavy?2:1,max:heavy?2:1,
      r:heavy?24:type==="d"?18:17,angle:Math.atan2(this.player.y-y,this.player.x-x),
      pace:this.roll()*13+70+this.wave*6,walk:this.roll()*6.28,
      attack:0,aim:0,cool:heavy?1.45:type==="d"?.65:0,turn:0,hurt:0});
  }
  spawnPacks(){
    const list=packs[this.wave-1];
    while(this.pack<list.length&&this.waveTime>=list[this.pack][0]) {
      const [,set,side]=list[this.pack++];
      const pos=(this.roll()-.5)*(side%2?252:720);
      [...set].forEach((type,i)=>{
        const o=pos+(i-(set.length-1)/2)*54;
        let x=640+o,y=360+o;
        if(side%2===0)y=side===0?73:647; else x=side===1?1203:77;
        this.spawn(type,x,y,.72+i*.055);
        this.emit("spawn",{x,y});
      });
    }
  }
  throw(){
    if(!this.active||this.castWait>0||this.nextPull>0||this.round||this.endWait>0)return false;
    const b=this.blades.find(x=>x.state==="hand");
    if(!b) {
      if(this.emptyTime<=0){this.emit("empty");this.emptyTime=.95}
      return false;
    }
    if(this.phase==="ready"){this.phase="combat";this.emit("start",{wave:1})}
    const p=this.player,dx=Math.cos(p.angle),dy=Math.sin(p.angle);
    Object.assign(b,{state:"out",x:p.x+dx*12,y:p.y+dy*12,angle:p.angle,vx:dx*1330,vy:dy*1330,leave:this.clock});
    b.hit.clear();p.flash=.12;this.stats.casts++;this.castWait=.148;
    this.emit("throw",{slot:b.slot,x:p.x,y:p.y,angle:p.angle});
    return true;
  }
  pull(){
    if(this.phase!=="combat"||this.round||this.nextPull||this.pullWait>0||this.endWait>0||this.available===6)return false;
    // A pull tapped immediately after a throw waits for the last impact.
    if(this.blades.some(b=>b.state==="out")){this.nextPull=1;return true}
    this.beginPull();return true;
  }
  beginPull(){
    this.nextPull=0;
    const p=this.player,bs=this.blades.filter(b=>b.state==="stuck");
    if(!bs.length)return;
    this.round={n:++this.stats.pulls,count:bs.length,hits:0,kills:0,cut:0,age:0,
      lead:this.clock-bs[0].leave,x:p.x,y:p.y};
    this.emit("recall",{count:bs.length,x:p.x,y:p.y});
    if(this.talents.has("time"))this.slow=1.1;
    bs.forEach((b,i)=>{
      b.state="back";b.delay=i*.024;b.sx=b.x;b.sy=b.y;
      if(this.talents.has("magnet")){
        for(const e of this.enemies)if(e.hp&&e.born<=0){
          const c=nearest(e.x,e.y,b.x,b.y,p.x,p.y);
          if(c.d<100){
            e.x+=(c.x-e.x)*.76;e.y+=(c.y-e.y)*.76;
          }
        }
      }
    });
  }
  finishPull(){
    const r=this.round;
    if(!r)return;
    if(r.hits)this.stats.nonEmpty++;
    if(r.kills>=2){
      this.stats.groups++;this.score+=r.kills*(r.kills-1)*40;
      this.emit("combo",{kills:r.kills,x:this.player.x,y:this.player.y});
    }
    this.stats.best=Math.max(this.stats.best,r.kills);
    this.stats.history.push({wave:this.wave,t:+this.clock.toFixed(2),blades:r.count,kills:r.kills,hits:r.hits,cut:r.cut,setup:+r.lead.toFixed(2)});
    this.pullWait=.085;this.round=null;
  }
  dash(dx,dy){
    const p=this.player;
    if(!this.active||p.cd>0||this.endWait>0)return;
    if(!dx&&!dy){dx=Math.cos(p.angle);dy=Math.sin(p.angle)}
    const u=unit(dx,dy);
    p.dash=.155;p.inv=Math.max(.26,p.inv);p.cd=1.32;p.vx=u[0]*928;p.vy=u[1]*928;
    this.emit("dash",{x:p.x,y:p.y,angle:Math.atan2(dy,dx)});
  }
  playerStep(dt,input) {
    const p=this.player;
    for(const k of ["cd","inv","flash"])p[k]=Math.max(0,p[k]-dt);
    if(p.dash>0)p.dash=Math.max(0,p.dash-dt);
    else{
      const dx=input.dx||0,dy=input.dy||0,l=Math.max(1,hypot(dx,dy)),k=1-Math.exp(-28*dt);
      p.vx+=(dx/l*304-p.vx)*k;p.vy+=(dy/l*304-p.vy)*k;
      p.walk+=hypot(p.vx,p.vy)*dt*.042;
    }
    p.x=clamp(p.x+p.vx*dt,54,W-54);p.y=clamp(p.y+p.vy*dt,52,H-52);
    if(Number.isFinite(input.x)&&Number.isFinite(input.y))this.aimAt(input.x,input.y);
    if(input.fire)this.throw();
  }
  hitPlayer(x,y){
    const p=this.player;
    if(p.inv>0||p.hp<=0)return;
    p.hp--;p.inv=1.5;this.stats.damage++;this.stop=.065;
    const [dx,dy]=unit(p.x-x,p.y-y);
    p.x=clamp(p.x+dx*22,54,W-54);p.y=clamp(p.y+dy*22,52,H-52);
    this.emit("hurt",{x:p.x,y:p.y,hp:p.hp});
    if(!p.hp){this.phase="lost";this.emit("lose")}
  }
  strike(e,slot,after=false){
    if(e.hp<=0||e.born>0)return;
    const r=this.round;
    e.hp=Math.max(0,e.hp-(this.talents.has("edge")?2:1));e.hurt=.18;
    this.stats.hits++; if(!after&&r)r.hits++;
    if(!e.hp){
      this.stats.kills++;this.stageKills++;this.score+=e.type==="w"?100:e.type==="d"?150:220;
      if(this.stats.firstKill===null)this.stats.firstKill=this.clock;
      if(!after&&r)r.kills++;
      this.stop=Math.max(this.stop,.023);
    }
    this.emit("slice",{slot,x:e.x,y:e.y,kill:!e.hp,streak:r?r.kills:1,after});
  }
  cutSegment(ax,ay,bx,by,b,after=false) {
    const width=this.talents.has("edge")?18:9;
    for(const e of this.enemies){
      if(e.born>0||!e.hp||b.hit.has(e.id))continue;
      if(nearest(e.x,e.y,ax,ay,bx,by).d<=e.r+width){
        b.hit.add(e.id);this.strike(e,b.slot,after);
      }
    }
    for(const shot of this.bolts)if(shot.ttl>0&&nearest(shot.x,shot.y,ax,ay,bx,by).d<width+12){
      shot.ttl=0;this.stats.cutShots++;
      if(this.round&&!after)this.round.cut++;
      this.emit("cut",{x:shot.x,y:shot.y});
    }
  }
  stepBlades(dt){
    const p=this.player;
    for(const b of this.blades){
      if(b.state==="out"){
        const tx=b.vx>0?(W-38-b.x)/b.vx:b.vx<0?(38-b.x)/b.vx:Infinity;
        const ty=b.vy>0?(H-EDGE-b.y)/b.vy:b.vy<0?(EDGE-b.y)/b.vy:Infinity;
        const t=Math.max(0,Math.min(dt,tx,ty));b.x+=t*b.vx;b.y+=t*b.vy;
        if(tx<=dt||ty<=dt){b.state="stuck";this.emit("stick",{slot:b.slot,x:b.x,y:b.y,angle:b.angle})}
      } else if(b.state==="back"){
        b.delay-=dt;if(b.delay>0)continue;
        const ax=b.x,ay=b.y,d=hypot(p.x-ax,p.y-ay),f=Math.min(1,1620*dt/(d||1));
        b.x+=(p.x-ax)*f;b.y+=(p.y-ay)*f;b.angle=Math.atan2(p.y-ay,p.x-ax);
        this.cutSegment(ax,ay,b.x,b.y,b);
        if(this.talents.has("echo")){
          const prev=this.echoes[this.echoes.length-1];
          if(prev&&prev.id===this.round.n&&prev.slot===b.slot&&prev.hit===b.hit&&
            hypot(b.x-prev.ax,b.y-prev.ay)<78) {
            prev.bx=b.x;prev.by=b.y;prev.ttl=.8;
          } else this.echoes.push({id:this.round.n,ax,ay,bx:b.x,by:b.y,hit:b.hit,slot:b.slot,ttl:.8});
        }
        if(f===1){b.state="hand";b.hit=new Set();this.emit("catch",{slot:b.slot,x:b.x,y:b.y})}
      }
    }
    if(this.nextPull&&!this.blades.some(b=>b.state==="out"))this.beginPull();
    if(this.round){
      this.round.age+=dt;
      if(this.available===6)this.finishPull();
    }
    for(const e of this.echoes)if((e.ttl-=dt)>0)this.cutSegment(e.ax,e.ay,e.bx,e.by,e,true);
    this.echoes=this.echoes.filter(e=>e.ttl>0);
  }
  stepEnemies(dt){
    const p=this.player;
    for(const e of this.enemies){
      e.hurt=Math.max(0,e.hurt-dt);
      if(e.born>0){e.born=Math.max(0,e.born-dt);continue}
      const dx=p.x-e.x,dy=p.y-e.y,l=hypot(dx,dy)||1;
      let speed=e.pace,angle=Math.atan2(dy,dx);
      e.cool-=dt;
      if(e.attack>0) {
        e.attack=Math.max(0,e.attack-dt);speed=0;angle=e.aim;
        if(!e.attack){
          if(e.type==="d"){e.turn=.35;e.cool=2.55}
          else{
            this.bolts.push({x:e.x,y:e.y,vx:Math.cos(e.aim)*285,vy:Math.sin(e.aim)*285,ttl:5});
            e.cool=2.8;this.emit("shoot",{x:e.x,y:e.y,angle:e.aim});
          }
        }
      } else if(e.turn>0) {
        speed=606;angle=e.aim;e.turn=Math.max(0,e.turn-dt);
      } else if(e.type==="d"){
        speed*=1.28;
        if(e.cool<=0&&l<270){e.aim=angle;e.attack=.67;speed=0;this.emit("charge",{x:e.x,y:e.y})}
      } else if(e.type==="s") {
        speed=l>395?75:l<200?-49:0;
        if(e.cool<=0){e.aim=angle;e.attack=.68;speed=0;this.emit("charge",{x:e.x,y:e.y})}
      }
      e.angle=angle;e.x+=Math.cos(angle)*speed*dt;e.y+=Math.sin(angle)*speed*dt;
      e.walk+=speed*dt*.043;
      if(e.turn<=0) for(const a of this.enemies) {
        if(a.id>=e.id||a.born>0||!a.hp)continue;
        const vx=e.x-a.x,vy=e.y-a.y;
        if(Math.abs(vx)>50||Math.abs(vy)>50)continue;
        const dist=hypot(vx,vy)||.1,over=(e.r+a.r+2-dist);
        if(over>0) {
          const k=Math.min(.5,dt*20)*over/dist;
          e.x+=vx*k;e.y+=vy*k;a.x-=vx*k;a.y-=vy*k;
        }
      }
      e.x=clamp(e.x,56,W-56);e.y=clamp(e.y,54,H-54);
    }
  }
  checkDamage(dt){
    const p=this.player;
    for(const e of this.enemies){
      if(e.hp>0&&e.born<=0&&hypot(e.x-p.x,e.y-p.y)<e.r+12)this.hitPlayer(e.x,e.y);
    }
    for(const s of this.bolts)if(s.ttl>0){
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.ttl-=dt;
      if(s.x<38||s.x>W-38||s.y<36||s.y>H-36)s.ttl=0;
      if(hypot(p.x-s.x,p.y-s.y)<21){s.ttl=0;this.hitPlayer(s.x,s.y)}
    }
    this.bolts=this.bolts.filter(s=>s.ttl>0);
  }
  seals(dt){
    if(this.wave===1)return;
    this.sealIn-=dt;
    const p=this.player;
    if(this.sealIn<=0){
      this.sealIn=this.wave===2?6.3:4.5;
      const seal={x:p.x,y:p.y,r:93,left:1.26};
      this.pulses.push(seal);this.emit("charge",{x:p.x,y:p.y,seal:true});
    }
    for(const seal of this.pulses){
      seal.left-=dt;
      if(seal.left<=0){
        this.emit("burst",{x:seal.x,y:seal.y});
        if(hypot(p.x-seal.x,p.y-seal.y)<seal.r)this.hitPlayer(seal.x,seal.y);
      }
    }
    this.pulses=this.pulses.filter(s=>s.left>0);
  }
  finishWave(){
    if(this.wave===3){this.phase="won";this.emit("win");return}
    this.phase="choice";
    this.options=talents.filter(t=>!this.talents.has(t.key)).slice(0,3);
    this.emit("upgrade");
  }
  choose(i){
    if(this.phase!=="choice"||!this.options[i])return;
    this.talents.add(this.options[i].key);
    this.emit("select");this.options=[];this.setup(this.wave);
  }
  tick(dt,input={}){
    if(!this.active)return;
    if(this.stop>0){this.stop=Math.max(0,this.stop-dt);return}
    for(const k of ["castWait","pullWait","emptyTime","slow"])this[k]=Math.max(0,this[k]-dt);
    this.playerStep(dt,input);
    if(this.phase==="ready")return;
    this.clock+=dt;this.waveTime+=dt;
    if(this.endWait>0){
      this.endWait-=dt;
      if(this.endWait<=0)this.finishWave();
      return;
    }
    this.spawnPacks();
    const learning=this.stats.pulls===0&&this.waveTime<4.8;
    const enemyStep=dt*(learning?.08:this.slow>0?.32:1);
    this.stepEnemies(enemyStep);
    this.stepBlades(dt);
    this.enemies=this.enemies.filter(e=>e.hp>0);
    if(!this.enemies.length&&this.pack>=packs[this.wave-1].length&&!this.round){
      this.endWait=.65;this.bolts=[];this.pulses=[];return;
    }
    this.seals(dt);
    this.checkDamage(enemyStep);
  }
}
global.RecallGame={Combat,STEP,W,H,nearest,talents};
if(typeof module!=="undefined")module.exports=global.RecallGame;
})(typeof window==="undefined"?globalThis:window);
