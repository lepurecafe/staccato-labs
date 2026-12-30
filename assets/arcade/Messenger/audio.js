/* A small five-note score and synthesized cues. No samples or network requests. */
(function(){
'use strict';
class Drumline{
  constructor(){this.enabled=true;this.step=0;this.next=0;this.active=false}
  unlock(){
    if(!this.enabled)return;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!this.ctx){
      try{
        this.ctx=new Audio();
        const c=this.ctx;
        this.bus=c.createGain();this.bus.gain.value=.54;
        const compressor=c.createDynamicsCompressor();
        this.bus.connect(compressor);compressor.connect(c.destination);
        this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);
        const data=this.noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }catch(e){this.enabled=false;return}
    }
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  }
  set(on){
    this.enabled=on;
    if(on)this.unlock();
    if(this.ctx){
      this.bus.gain.setTargetAtTime(on?.54:0,this.ctx.currentTime,.012);
      if(on)this.cue('click')
    }
  }
  note(hz,len,amp,delay=0,type='sine',slide=1,rise=.007){
    if(!this.enabled||!this.ctx)return;
    const c=this.ctx,at=c.currentTime+delay,s=c.createOscillator(),v=c.createGain();
    s.type=type;s.frequency.setValueAtTime(hz,at);s.frequency.exponentialRampToValueAtTime(hz*slide,at+len*.69);
    v.gain.setValueAtTime(.0001,at);
    v.gain.exponentialRampToValueAtTime(amp,at+rise);
    v.gain.exponentialRampToValueAtTime(.0001,at+len);
    s.connect(v);v.connect(this.bus);s.start(at);s.stop(at+len+.04);
  }
  tap(hz,len,amp,delay=0){
    if(!this.enabled||!this.ctx)return;
    const c=this.ctx,s=c.createBufferSource(),v=c.createGain(),bp=c.createBiquadFilter(),at=c.currentTime+delay;
    bp.type='bandpass';bp.frequency.value=hz;bp.Q.value=.62;
    s.buffer=this.noise;v.gain.setValueAtTime(amp,at);v.gain.exponentialRampToValueAtTime(.0001,at+len);
    s.connect(bp);bp.connect(v);v.connect(this.bus);s.start(at);s.stop(at+len+.04)
  }
  drum(delay=0,a=.19){this.note(145,.45,a,delay,'sine',.395);this.tap(360,.145,a*.6,delay)}
  pluck(hz,d=0,a=.122,len=.6){
    this.note(hz,len,a,d,'triangle',.994);
    this.note(hz*2.015,len*.54,a*.24,d);
    this.note(hz*3.037,len*.32,a*.21,d);
  }
  gong(hz=196,d=0,a=.13){
    for(const [ratio,amp,len] of [[1,1,2.6],[1.49,.32,2],[2.07,.23,1.5],[3.14,.24,1.1],[4.57,.14,.6]])
      this.note(hz*ratio,len,amp*a,d,'sine',1.01,.012);
    this.tap(1750,.14,a*.38,d)
  }
  cue(kind){
    if(!this.enabled||!this.ctx)return;
    switch(kind){
      case 'click':this.pluck(740,0,.066,.16);break;
      case 'send':
        this.tap(1700,.32,.125);
        for(const d of [.05,.15,.33,.435]){this.note(248,.145,.17,d,'triangle',.45);this.tap(740,.08,.13,d)}break;
      case 'return':this.tap(590,.095,.064);break;
      case 'order':this.pluck(440);this.pluck(659,.105);break;
      case 'arrive':this.pluck(330,0,.087);this.pluck(440,.09,.079);break;
      case 'bird':this.note(947,.36,.08,0,'sine',1.72,.03);this.note(1245,.31,.049,.25,'sine',.83,.02);break;
      case 'intel':this.gong(440,0,.084);this.pluck(587.33,.18,.14);break;
      case 'battle':this.drum(0,.28);this.drum(.17,.24);this.gong(146.832,.33,.096);break;
      case 'fire':this.tap(1100,.91,.21);this.pluck(329);this.pluck(440,.16);this.pluck(659,.32);break;
      case 'loss':case 'stale':case 'deny':this.note(264,.44,.133,0,'triangle',.65);this.tap(820,.27,.125);break;
      case 'win':this.gong(220);[293.66,329.63,440,493.88,659.25,587.33].forEach((hz,i)=>this.pluck(hz,i*.18,.15,1.6));break;
      case 'lose':this.gong(130.81);[293.66,220,164.81,146.83].forEach((hz,i)=>this.pluck(hz,i*.31,.13,1.5));break;
    }
  }
  music(run,clash){
    if(!run||!this.enabled||!this.ctx){this.active=false;return}
    const now=this.ctx.currentTime;
    if(!this.active){this.next=now+.05;this.active=true}
    if(now<this.next)return;
    const seq=[146.83,220,293.66,329.63,440,493.88,587.33];
    const phrase=[0,-1,2,3,-1,2,-1,1,0,-1,-1,1,2,-1,4,-1,2,-1,3,4,-1,5,4,-1,2,-1,1,2,0,-1,-1,-1];
    const ix=this.step%phrase.length,n=phrase[ix];
    if(ix%4===0||(clash&&ix%2===0))this.drum(0,clash?.106:.069);
    if(clash&&ix%4===3){this.tap(1880,.2,.05);this.drum(.125,.058)}
    if(n>=0)this.pluck(seq[n],.055,clash?.046:.057,.93);
    if(ix%8===0)this.note(ix===16?110:73.42,2.6,.071,0,'sine',1,.13);
    this.step++;this.next=now+(clash?.275:.39)
  }
}
window.Drumline=Drumline
})();
