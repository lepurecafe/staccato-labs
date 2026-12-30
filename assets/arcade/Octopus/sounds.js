/* A tiny 6/8 pier band. Schedule ahead against the audio clock, never the renderer.
   Every note, splash and mechanical click is synthesized locally after a gesture. */
(()=>{
"use strict";
const hz=m=>440*Math.pow(2,(m-69)/12);
const score=[
  [50,57,62,66,69],[47,54,59,62,66],[43,50,59,62,66],[45,52,57,61,64],
  [50,57,62,66,69],[47,54,59,62,66],[43,50,59,62,67],[45,52,57,61,64]
];
const tune=[
  [74,0,76,78,0,81],[83,81,0,78,0,74],[79,0,78,76,74,0],[73,0,0,69,0,73],
  [74,76,78,81,0,81],[83,0,86,85,83,0],[81,0,79,78,76,74],[76,0,0,81,0,73]
];
class FerryBand{
  constructor(){
    this.ctx=null;this.muted=false;this.audible=true;this.tick=0;this.next=0;
    this.feet=false;this.lastSpill=-1;this.lastWobble=-1
  }
  wake(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!this.ctx){
      try{
        const ctx=this.ctx=new Audio();
        this.master=ctx.createGain();this.master.gain.value=this.muted?0:.55;
        const soft=ctx.createDynamicsCompressor();
        soft.threshold.value=-16;soft.ratio.value=3;soft.knee.value=7;
        this.master.connect(soft);soft.connect(ctx.destination);
        const size=Math.round(ctx.sampleRate*.5);
        this.rain=ctx.createBuffer(1,size,ctx.sampleRate);const sample=this.rain.getChannelData(0);
        for(let i=0;i<size;i++)sample[i]=(Math.random()-.5)*2;
      }catch(_){this.ctx=null;return}
    }
    if(this.ctx.state==="suspended"&&!this.muted)this.ctx.resume().catch(()=>{})
  }
  gain(){
    if(!this.ctx)return;
    const now=this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.audible&&!this.muted?.55:0,now,.016)
  }
  toggle(){
    this.muted=!this.muted;
    if(!this.muted)this.wake();
    this.gain();if(!this.muted)this.event("menu");
    return this.muted
  }
  pause(paused){
    this.audible=!paused;this.gain()
  }
  begin(){
    this.tick=0;this.pause(false);this.wake();if(!this.ctx)return;
    this.next=this.ctx.currentTime+.2;this.event("start")
  }
  tone(freq,t,len,vol,type="sine",end,faster=.008){
    const c=this.ctx,o=c.createOscillator(),v=c.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);
    if(end)o.frequency.exponentialRampToValueAtTime(end,t+len);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+faster);
    v.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(v);v.connect(this.master);o.start(t);o.stop(t+len+.006)
  }
  hiss(t,len,vol,freq,end,kind="bandpass"){
    const c=this.ctx,o=c.createBufferSource(),v=c.createGain(),f=c.createBiquadFilter();
    o.buffer=this.rain;f.type=kind;
    f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(end,t+len);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.007);
    v.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(f);f.connect(v);v.connect(this.master);o.start(t);o.stop(t+len+.006)
  }
  bell(m,t,len,v){
    const f=hz(m);
    this.tone(f,t,len,v);this.tone(f*2.008,t+.002,len*.42,v*.27);
    this.tone(f*3.99,t,len*.18,v*.13);
  }
  arrange(g){
    if(this.muted||!this.ctx||this.ctx.state!=="running"||!this.audible)return;
    const now=this.ctx.currentTime;
    if(this.next<now-.13)this.next=now+.01;
    while(this.next<now+.085){
      const t=this.next,cell=this.tick%6,bar=Math.floor(this.tick/6)%8;
      const chord=score[bar],note=tune[bar][cell];
      if(cell%3===0){
        this.tone(hz(chord[cell===0?0:1]-12),t,.42,.116,"triangle");
        this.tone(164,t,.14,.084,"sine",61);
      }
      if(cell===2||cell===4){
        chord.slice(2).forEach((m,i)=>this.tone(hz(m),t+.012*i,.21,.029,"triangle"));
      }
      if(note){
        if(g.grip)this.bell(note-12,t,.22,.042);
        else this.bell(note,t,.43,.061)
      }
      this.hiss(t,.066,cell%3===0?.044:.022,4400,2720);
      this.tick++;
      this.next+=g.grip?.203:g.limit-g.time<16?.156:.1818
    }
    if(g.stress>.66&&now>this.lastWobble+.28){
      this.lastWobble=now;this.hiss(now,.23,.06,720,1350);
      this.tone(275,now,.125,.037,"sine",455)
    }
  }
  event(name,data={}){
    if(this.muted||!this.ctx||!this.audible)return;
    const t=this.ctx.currentTime+.004;
    const jingle=(notes,s=.086,v=.13)=>notes.forEach((n,i)=>this.bell(n,t+s*i,.52,v));
    switch(name){
    case "step":
      this.feet=!this.feet;
      this.tone(this.feet?143:165,t,.09,.058,"sine",66);
      this.hiss(t,.075,.061,data.ground==="wood"?520:900,377);break;
    case "spill":
      if(t-this.lastSpill<.09)return;
      this.lastSpill=t;
      this.hiss(t,.31,.26,2120,441);
      this.tone(480,t,.123,.067,"sine",165);this.tone(350,t+.035,.157,.058,"sine",702);break;
    case "fill":
      this.hiss(t,.35,.126,761,2321);this.tone(437,t,.15,.1,"sine",710);
      this.tone(606,t+.089,.16,.067,"sine",853);break;
    case "grab":
      this.tone(186,t,.21,.21,"sine",803);this.tone(471,t+.16,.26,.13,"triangle",144);
      this.hiss(t,.17,.13,1370,570);break;
    case "release":
      this.tone(137,t,.172,.19,"sine",data.fast?1210:664);jingle([78,81],.085,.102);break;
    case "open":jingle([78,81,86]);break;
    case "bump":
      this.hiss(t,.32,.35,700,250);this.tone(170,t,.34,.27,"triangle",48);
      this.tone(95,t+.038,.25,.16,"sawtooth",42);break;
    case "menu":jingle([78,81],.052,.08);break;
    case "start":jingle([69,74,78,81],.055,.094);break;
    case "pause":jingle([81,78],.062,.08);break;
    case "warn":jingle([81,81],.26,.11);break;
    case "won":jingle([74,78,81,86,83,86,90],.11,.147);
      [50,57,62,66,69].forEach((n,i)=>this.tone(hz(n),t+.54+.031*i,1.4,.067,"triangle"));break;
    case "lost":jingle([74,73,71,67],.14,.13);
      this.tone(215,t+.52,.63,.116,"triangle",91);break
    }
  }
}
window.FerryBand=FerryBand
})();
