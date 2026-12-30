/* Local, gesture-activated score. Walking, water, and piano share the hall's impulse response. */
(function(root){
"use strict";
class RainScore{
  constructor(){this.muted=false;this.awake=false;this.next=0;this.beat=0;this.lastSplash=-2}
  open(){
    if(this.muted)return;
    if(this.ctx){if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{});return}
    const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
    try{
      const c=this.ctx=new Context();
      const gain=(level,dest)=>{const g=c.createGain();g.gain.value=level;g.connect(dest);return g};
      const comp=c.createDynamicsCompressor();
      comp.threshold.value=-13;comp.knee.value=12;comp.ratio.value=4.3;comp.attack.value=.004;comp.release.value=.29;comp.connect(c.destination);
      const master=this.master=gain(.76,comp);
      const bus=this.bus=gain(1,master);
      const space=c.createConvolver();
      const buffer=(seconds,mode)=>{
        const b=c.createBuffer(2,Math.floor(c.sampleRate*seconds),c.sampleRate);
        for(let ch=0;ch<2;ch++){
          const data=b.getChannelData(ch);let last=0;
          for(let j=0;j<data.length;j++){
            const white=Math.random()*2-1;
            last+=.52*(white-last);
            data[j]=mode?last*Math.pow(1-j/data.length,3)*Math.min(1,j/930):white
          }
        }
        return b
      };
      space.buffer=buffer(2.72,true);space.connect(gain(.32,master));bus.connect(space);
      this.random=buffer(2.4,false);
      const breeze=c.createBufferSource();breeze.buffer=this.random;breeze.loop=true;
      const eq=c.createBiquadFilter();eq.type="bandpass";eq.frequency.value=1120;eq.Q.value=.35;
      this.rain=gain(.032,master);breeze.connect(eq);eq.connect(this.rain);breeze.start();
      const old=c.createOscillator();old.type="sine";old.frequency.value=54.77;
      old.connect(gain(.021,bus));old.start();
      this.awake=true;
      this.next=c.currentTime+.05;
      c.resume().catch(()=>{})
    }catch{this.awake=false}
  }
  toggle(){
    this.muted=!this.muted;
    if(!this.muted)this.open();
    if(this.master)this.master.gain.setTargetAtTime(this.muted?0:.76,this.ctx.currentTime,.028)
  }
  visibility(hidden){
    if(!this.ctx)return;
    if(hidden)this.ctx.suspend().catch(()=>{});
    else if(!this.muted)this.ctx.resume().catch(()=>{})
  }
  key(f0,amp,duration,delay=0,type="sine",end,attack=.009){
    const c=this.ctx,t=c.currentTime+delay,g=c.createGain(),voice=c.createOscillator();
    voice.type=type;voice.frequency.value=f0;
    if(end)voice.frequency.exponentialRampToValueAtTime(end,t+duration*.76);
    g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(amp,t+attack);
    g.gain.exponentialRampToValueAtTime(.00001,t+duration);
    voice.connect(g);g.connect(this.bus);voice.start(t);voice.stop(t+duration+.015)
  }
  tone(midi,amp=.081,delay=0,len=3.8){
    const f=440*2**((midi-69)/12);
    this.key(f,amp,len,delay);
    this.key(f*2.003,amp*.19,len*.63,delay);
    this.key(f*3.011,amp*.076,len*.39,delay+.006);
    this.key(f*1.0018,amp*.29,len*1.16,delay+.013)
  }
  rustle(f,amp,len,delay=0,end=0){
    const c=this.ctx,t=c.currentTime+delay,v=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();
    v.buffer=this.random;v.loop=true;b.type="bandpass";b.frequency.value=f;b.Q.value=.78;
    if(end)b.frequency.exponentialRampToValueAtTime(end,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+Math.min(.058,len*.18));
    g.gain.exponentialRampToValueAtTime(.0001,t+len);
    v.connect(b);b.connect(g);g.connect(this.bus);v.start(t,Math.random());v.stop(t+len+.02)
  }
  update(s,spot){
    if(!this.awake||this.muted)return;
    const c=this.ctx,near=spot.ready&&s.phase!==2;
    const now=c.currentTime;
    if(now<this.next||s.mode!=="walk")return;
    this.rain.gain.setTargetAtTime(s.player.x>7?.009:near?.018:.035,now,.85);
    const melody=[62,69,72,76,69,67,65,64,57,62,67,64,60,57,53,57];
    const j=this.beat++%16;
    if(j%4===0)this.tone([38,34,36,33][j>>2],.045,0,5.7);
    if(near||j%3!==2)this.tone(melody[j],near?.054:.021,0,4);
    if(j%4===3)this.key(625+Math.random()*200,.024,.22,.35,"sine",1050);
    this.next=now+(near?.66:1.41)
  }
  event(id,arg){
    if(!this.awake||this.muted)return;
    const now=this.ctx.currentTime;
    switch(id){
      case "step":
        this.rustle(arg?1460:388,.149,.247,0,arg?620:142);
        this.key(126,.049,.182,0,"sine",50);
        if(arg)this.key(565,.041,.193,.066,"sine",836);
        break;
      case "pour":
        if(now-this.lastSplash<.29)break;
        this.lastSplash=now;
        this.rustle(1960,.18,1.14,0,432);
        for(let i=0;i<11;i++){
          const f=293+Math.random()*290;
          this.key(f,.046,.142+Math.random()*.12,i*.054,"sine",1.65*f)
        }
        this.tone(81,.055,.45,2);break;
      case "empty":this.rustle(840,.119,.35,.0,1622);break;
      case "digit":this.key(320+arg*33,.057,.102);this.rustle(1334,.065,.082);break;
      case "wrong":this.key(119,.073,.41,0,"triangle",102);this.key(127,.052,.38,.121,"triangle",98);break;
      case "open":
        this.rustle(551,.27,.19);this.rustle(244,.19,1.215,.019,79);
        this.key(151,.034,.99,.027,"triangle",230,.1);
        this.tone(76,.068,.1);this.tone(69,.056,.36);break;
      case "memory":
        this.next=now+4.4;
        for(const [i,m] of [[50,57,65,69,76],[46,53,62,65,72],[],[48,55,58,64,67]][arg].entries())this.tone(m,.071,i*.148,4.72);
        this.rustle(566,.078,1.4,.15,2050);break;
      case "notice":
        this.tone(74,.123,0,5.9);this.tone(57,.079,.15,6.26);
        break;
      case "end":
        [38,57,62,69,72,76,74,69,65,64,62].forEach((n,i)=>this.tone(n,i<2?.089:.064,[0,.22,.57,1.02,1.51,1.99,2.79,3.62,4.09,4.65,5.86][i],7.01));
        this.next=now+8.7;break
    }
  }
}
root.RainScore=RainScore
})(window);
