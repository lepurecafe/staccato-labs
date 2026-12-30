/* Fixed-step transport simulation. Positive heights go up, positive velocity goes right.
   Drive and lift are per-carrier analog intents. The renderer and keyboard never set coordinates. */
((root)=>{
  "use strict";
  const dt = 1 / 120;
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const smooth=(x)=>{ x=clamp(x,0,1);return x*x*(3-2*x) };
  const mix=(a,b,k)=>a+(b-a)*k;
  const length=5050;
  const track=Object.freeze({
    upper:775, lower:3630, stairGap:54, steps:5, rise:27, leftGrip:1480, fountain:2180,
    latch:2660, barrier:3100, ramp:4300, length
  });
  const STAIRS=[track.upper,track.lower];
  const top=track.steps*track.rise;
  const span=174;
  const inner=126;
  const bottom=122;
  const minimum=60;
  // soft=0 draws the stone edges. Softened heights approximate foot travel between steps.
  function floorAt(pos,soft=0,clock=0){
    let h=0;
    if(pos>=STAIRS[0]-soft&&pos<=STAIRS[1]+4*track.stairGap+soft){
      for (let n=0;n<track.steps;n++) {
        for(let k=0;k<2;k++){
          const d=pos-STAIRS[k]-n*track.stairGap;
          h+=(k===0?1:-1)*track.rise*(soft?smooth(.5+d/(2*soft)):d>=0?1:0);
        }
      }
    }
    if(pos>track.ramp&&pos<track.ramp+530){
      const t=(pos-track.ramp)/530;
      h+=Math.sin(Math.PI*t)*(9*Math.sin(clock*3.25-t*4)+5);
    }
    return h
  }
  function carrier(){return {height:0, lift:0, foot:0, phase:0, drive:0, walk:0, bob:0}}
  const anchor=(type)=>type===1?{x:track.leftGrip-167,h:top+275}:{x:track.latch+174,h:top+285};
  class Delivery{
    constructor(mode=1,emit=()=>{}){
      this.emit=emit;
      this.reset(mode);
    }
    reset(mode=1){
      this.mode=mode; this.state="go"; this.time=0; this.limit=mode===1?85:100;
      this.x=this.v=this.tilt=this.tiltV=this.wave=this.waveV=this.ripple=this.acc=0;
      this.stress=0; this.balance=0; this.carry=99;this.water=100;this.spilled=0;this.added=0;
      this.p=[carrier(),carrier()];
      this.octo={x:0,v:0,blink:0,stun:0,cheek:0};
      this.grip=0; this.gripAt=0;this.gripAge=0;this.strain=0;this.gripDone=[false,false,false];
      this.barrier=0;this.gateState="closed";this.gateTime=0;this.gateWarn=0;this.gateBumps=0;
      this.pull=0;this.endReason="";this.releaseEdge=false;this.releaseCooldown=0;this.releaseQueued=false;
      this.notification=null;this.footstep=0;this.splash=0;this.fillSound=0;this.splashSide=-1;
      this.filling=false;this.usedFountain=false;
      this.peakSpeed=0;this.gripSpeed=0;this.safeReleases=0;this.wildReleases=0;this.maxTilt=0;
      this.warning=false;this.pendingSpill=0;
    }
    note(message,len=1.8,kind="info"){
      this.notification={message,left:len,kind};
    }
    hitWater(amount,side){
      const loss=Math.min(this.water,amount);
      if(loss<1e-8)return;
      this.water-=loss;this.spilled+=loss;this.pendingSpill+=loss;
      this.splashSide=side;
      if(this.splash<=0||this.pendingSpill>=2.8){
        this.emit("spill",{side,amount:this.pendingSpill});this.splash=.085;this.pendingSpill=0;
      }
    }
    grab(type){
      this.grip=type;this.gripDone[type]=true;this.gripAge=0;this.gripAt=this.x;
      this.strain=0;this.releaseCooldown=.38;this.gripSpeed=this.v;
      this.emit("grab",{type});this.octo.stun=.32;
      if(type===2){
        this.gateState="opening";this.gateTime=0;
      }
    }
    release(){
      if(!this.grip||this.releaseCooldown>0)return;
      const type=this.grip;
      this.grip=0;this.octo.cheek=1;this.releaseCooldown=.45;
      const tension=clamp(this.strain/60,0,1);
      const fast=tension>.58;
      if(fast){
        // A stretched arm snaps back into the tank. Its impulse goes to
        // the water surface, so only waves that cross the rim spill water.
        this.wildReleases++;this.pull=.5*tension;this.waveV+=380*tension;
        this.note("쭈욱! 반동을 조심해요",1.35,"rush");
      }else{
        this.safeReleases++;this.note("괜찮아, 뽀글아!",1.2,"ok");
      }
      if(type===2&&this.gateState==="opening")this.note("잠깐! 아직 빨간불이에요",1.22,"bad");
      this.emit("release",{type,fast});this.strain=0;
    }
    advanceGate(){
      if(this.gateState==="closed")return;
      this.gateTime+=dt;
      if(this.gateState==="opening"){
        // A ring pulled by the octopus trips the gate motor. It keeps winding after release.
        this.barrier=smooth((this.gateTime-.32)/2.2);
        if(this.barrier>=1){this.gateState="clear";this.gateTime=0;this.notification=null;this.emit("open",{})}
      }
      if(this.gateState==="clear"&&this.x>track.barrier+270){
        this.gateState="closing";this.gateTime=0;
      }
      if(this.gateState==="closing"){
        this.barrier=1-smooth(this.gateTime/1.75);
        if(this.barrier<=0)this.gateState="passed";
      }
    }
    move(inputs){
      const left=clamp(inputs.left||0,-1,1),right=clamp(inputs.right||0,-1,1);
      const drive=(left+right)*.5;
      const before=this.v;
      this.balance=mix(this.balance,(right-left)*.5,dt*5);
      const stepBoost=this.x>track.lower-145&&this.x<track.lower+398?36:0;
      let goal=drive*(178+stepBoost);
      if(this.mode===2&&left!==right)goal*=.295;
      if(this.grip){
        this.gripAge+=dt;
        const target=drive>0?60*drive:drive<0?-31:0;
        this.strain=mix(this.strain,target,dt*3.4);
        const err=this.gripAt+this.strain-this.x;
        // Winch dampens the load rather than snapping it to the bollard.
        goal=clamp(err*6,-122,150);
      }
      if(this.pull>0){
        goal+=220*this.pull/.50;this.pull=Math.max(0,this.pull-dt);
      }
      const tau=this.grip?.137:(drive===0?.235:.28);
      const accel=clamp((goal-this.v)/tau,-1190,1090);
      this.v+=accel*dt;
      if(Math.abs(this.v)<.06&&Math.abs(goal)<.06)this.v=0;
      const newX=this.x+this.v*dt;
      let hit=0;
      if(newX<0&&this.v<0){this.v=0;this.x=0}
      else if(this.gateState==="opening"&&newX>=track.barrier-246&&this.v>0){
        if(this.gateWarn<=0){
          hit=Math.max(0,this.v);this.gateWarn=1.25;this.gateBumps++;this.octo.stun=.8;
          this.emit("bump",{});this.hitWater(14+Math.min(20,hit*.096),1);
          this.note("차단기 충돌! 초록불을 기다려요",1.84,"bad")
        }
        this.x=track.barrier-246;this.v=-hit*.38;this.pull=0;
      }else if((this.gateState==="closing"||this.gateState==="passed")&&newX<=track.barrier+258&&this.v<0){
        this.v=0;this.x=track.barrier+258;
      }else{
        this.x=Math.min(newX,length);
      }
      this.peakSpeed=Math.max(this.peakSpeed,Math.abs(this.v));
      this.acc=clamp((this.v-before)/dt,-1620,1620);
      if(!this.grip){
        if(!this.gripDone[1]&&this.x>=track.leftGrip)this.grab(1);
        else if(!this.gripDone[2]&&this.x>=track.latch)this.grab(2);
      }
      if(this.grip&&inputs.release&&!this.releaseEdge)this.releaseQueued=true;
      if(this.grip&&this.releaseQueued&&this.releaseCooldown<=0){
        this.release();this.releaseQueued=false;
      }
      this.releaseEdge=!!inputs.release;
      this.footstep+=Math.abs(this.v)*dt;
      if(this.footstep>=53){this.footstep-=53;this.emit("step",{ground:this.x>track.ramp?"wood":"stone"})}
      if(hit)this.waveV-=hit*1.45;
      for(let i=0;i<2;i++){
        const person=this.p[i],h=clamp((i?inputs.upRight:inputs.upLeft)||0,0,1);
        const footX=this.x+(i?span:-span);
        person.drive=mix(person.drive,i?right:left,dt*10);
        person.lift=mix(person.lift,h,dt*5.1);
        person.phase+=this.v*dt*Math.PI/53;
        person.walk=mix(person.walk,Math.min(1,Math.abs(this.v)/114+Math.abs(person.drive)*.15),dt*10);
        person.foot=floorAt(footX,23,this.time);
        person.bob=Math.sin(person.phase*2+i*1.9)*person.walk*2.8;
        person.height=person.foot+66*person.lift+person.bob+99;
      }
      this.carry=(this.p[0].height+this.p[1].height)/2;
      const delta=this.p[1].height-this.p[0].height + 77*this.balance + this.strain*.23-this.octo.x*.09;
      const targetAngle=clamp(Math.atan2(delta,2*span),-.58,.58);
      this.tiltV+=((targetAngle-this.tilt)*240-this.tiltV*21)*dt;
      this.tilt+=this.tiltV*dt;
      this.maxTilt=Math.max(this.maxTilt,Math.abs(this.tilt));
    }
    liquid(){
      // wave is half the left/right level difference in the tank's own frame.
      // A damped free surface catches up to gravity, inertia and tentacle pull.
      const target=inner*Math.tan(this.tilt)+clamp(this.acc*.056,-95,95)+this.octo.x*.042;
      // An end held much too low makes the passenger wriggle, even on depleted water.
      const kick=Math.max(0,Math.abs(this.tilt)-.26);
      if(kick>0){
        this.waveV+=1600*dt*kick*Math.sin(this.time*10);
        if(Math.abs(this.tilt)>.31&&Math.abs(this.v)>65){
          this.hitWater(kick*dt*80,this.tilt>0?-1:1);
        }
      }
      this.waveV+=((target-this.wave)*64-this.waveV*4.55)*dt;
      this.wave=clamp(this.wave+this.waveV*dt,-109,109);
      const depth=this.water*.952;
      
      // High waves can expose the bottom. Conserve area by reshaping a triangular surface.
      const peak=this.wave===0?depth:this.highest(depth);
      const excess=peak-bottom;
      if(excess>0){
        const side=this.wave>0?-1:1;
        this.hitWater(Math.min(excess*.018,dt*82),side);
        this.waveV*=1-dt*1.25;
      }
      const stressTarget=Math.min(1,Math.abs(this.wave)/62+Math.abs(this.waveV)/540+Math.abs(this.tiltV)*.08);
      this.stress=mix(this.stress,stressTarget,dt*6);
      this.ripple+=dt*(2.65+this.stress*8);
      const q=this.octo;
      const buoyancy=-.50*this.wave-this.acc*.026-Math.sin(this.tilt)*30;
      q.v+=((buoyancy-q.x)*17-q.v*4.8)*dt;
      q.x=clamp(q.x+q.v*dt,-68,68);
      q.stun=Math.max(0,q.stun-dt);q.cheek=Math.max(0,q.cheek-dt);
      if(this.water<minimum+7&&!this.warning){
        this.warning=true;this.emit("warn",{})
      }
    }
    highest(depth){return depth>=Math.abs(this.wave)?depth+Math.abs(this.wave):2*Math.sqrt(depth*Math.abs(this.wave))}
    surface(u){
      const depth=this.water*.952, a=Math.abs(this.wave);
      const v=this.highest(depth)-(1+u*(this.wave<0?-1:1))*a;
      const wavelet=(1-u*u)*(2.4*Math.sin(this.ripple+4.8*u)+this.stress*3.8*Math.cos(8*u-1.35*this.ripple));
      return clamp(v+wavelet,0,bottom)
    }
    fountain(){
      const under=Math.abs(this.x-track.fountain)<93;
      this.filling=under&&Math.abs(this.v)<19&&this.added<28&&this.water<99.99;
      if(!this.filling)return;
      const amount=Math.min(19*dt,100-this.water,28-this.added);
      this.water+=amount;this.added+=amount;
      if(this.fillSound<=0){this.emit("fill",{});this.fillSound=.24}
      if(this.water>99.98||this.added>=28){this.usedFountain=true;this.note("물 보충 완료!",1.6,"ok")}
    }
    advance(input={}){
      if(this.state!=="go")return;
      this.time+=dt;
      for(const k of ["gateWarn","releaseCooldown","splash","fillSound"])this[k]=Math.max(0,this[k]-dt);
      if(this.notification&&(this.notification.left-=dt)<=0)this.notification=null;
      this.advanceGate();this.move(input);this.liquid();this.fountain();
      if(this.water<minimum||this.time>=this.limit){
        this.endReason=this.water<minimum?"water":"clock";this.state="lost";this.emit("lost",{reason:this.endReason});
      }else if(this.x>=length){
        this.state="won";this.emit("won",{});
      }
    }
    summary(){
      return {state:this.state,mode:this.mode,x:this.x,v:this.v,time:this.time,remaining:this.limit-this.time,water:this.water,
        spilled:this.spilled,added:this.added,tilt:this.tilt,wave:this.wave,grip:this.grip,strain:this.strain,gripAge:this.gripAge,
        ready:this.releaseCooldown<=0,gate:this.gateState,barrier:this.barrier,bumps:this.gateBumps,
        fountain:this.filling,reason:this.endReason,tokens:[this.safeReleases,this.wildReleases],
        carrier:this.p.map(p=>({foot:p.foot,lift:p.lift,move:p.drive}))};
    }
  }
  const api={Delivery,dt,track,anchor,clamp,floorAt,minimum,span,inner,bottom,top};
  root.OctopusCore=api;
  if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
