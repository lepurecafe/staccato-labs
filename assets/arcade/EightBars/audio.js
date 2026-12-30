/* A nocturne for plucked bass, brushed kit and bells. The four "field
 * recordings" are synthesis patches. No microphone, network or sample files. */
(function(){
  'use strict';
  const {BEAT,CHANNELS}=EightRules, tau=2*Math.PI,rate=24000;
  const note=n=>440*Math.pow(2,(n-69)/12);
  const {sin,cos,exp,min,max}=Math;
  class Mixer{
    constructor(){
      this.ctx=null;this.failed=false;this.muted=false;this.playing=false;this.clips={};this.voices=new Set();
      this.stats={loops:0,notes:0,effects:0,channels:[0,0,0,0]};
    }
    init(){
      if(this.failed)return;
      try{
        if(!this.ctx){
          this.ctx=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
          const ctx=this.ctx,bus=this.bus=ctx.createGain();
          this.limit=ctx.createDynamicsCompressor();
          this.limit.threshold.value=-9;this.limit.knee.value=6;this.limit.ratio.value=6;
          this.limit.attack.value=.003;this.limit.release.value=.13;
          this.master=ctx.createGain();this.master.gain.value=this.muted?0:.74;
          bus.connect(this.limit);this.limit.connect(this.master);this.master.connect(ctx.destination);
          const back=ctx.createDelay(.8),returnLevel=ctx.createGain();
          this.delay=ctx.createGain();this.delay.gain.value=.15;
          back.delayTime.value=BEAT*.75;returnLevel.gain.value=.26;
          this.delay.connect(back);back.connect(returnLevel);returnLevel.connect(back);back.connect(bus);
        }
        if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
      }catch{this.failed=true}
    }
    buffer(tag){
      if(this.clips[tag])return this.clips[tag];
      let seed=33341,slow=0,mid=0,prev=0;
      const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};
      const sample=(seconds,generator)=>{
        const b=this.ctx.createBuffer(1,Math.ceil(rate*seconds),rate);
        const data=b.getChannelData(0);
        for(let i=0;i<data.length;i++){
          const t=i/rate,w=noise();
          slow+=.045*(w-slow);mid+=.45*(w-mid);
          data[i]=Math.tanh(generator(t,i,w))*min(1,i/45,(data.length-i)/264);
          prev=w;
        }
        return b;
      };
      let clip,f;
      if(tag.startsWith('bass')){
        f=note(+tag.slice(4));
        clip=sample(.74,(t,i,n)=>
          (.88*sin(tau*f*t+.82*exp(-t*74))+.25*sin(tau*2*f*t)+.065*sin(tau*3*f*t))*exp(-t*4.5)+n*.1*exp(-t*160));
      }else if(tag.startsWith('keys')){
        f=note(+tag.slice(4));
        clip=sample(1.63,t=>.55*(sin(tau*f*t)+.5*sin(tau*(f+.8)*t)+.42*sin(tau*2.012*f*t)*exp(-t*9)+.16*sin(tau*3*f*t)*exp(-t*23))*exp(-t*3.3));
      }else switch(tag){
        case 'rain':{
          const drops=Array.from({length:56},(_,i)=>({at:(i%4)*BEAT+Math.abs(noise())*.51, pitch:820+Math.abs(noise())*2380}));
          clip=sample(4*BEAT,(t,i,w)=>{
            const duck=.66+.34*exp(-((t/BEAT)%1)*5);
            return (w*.27+(mid-slow)*.72+slow*.68)*duck*min(1,.23+t*10,(4*BEAT-t)*8);
          });
          const d=clip.getChannelData(0);
          for(const {at,pitch} of drops){
            const start=Math.round(at*rate);const amount=.045+Math.abs(noise())*.08;
            for(let i=0;i<1200&&i+start<d.length;i++){
              const t=i/rate;d[i+start]+=sin(tau*(pitch+t*1400)*t)*exp(-t*86)*amount;
            }
          }
          break;
        }
        case 'rail':
          clip=sample(4*BEAT,(t,i,w)=>{
            const env=sin(Math.PI*t/(4*BEAT))**.65;
            const ch=t%(BEAT*.5),seconds=ch>.081?ch-.081:ch;
            const metal=(sin(tau*(t*120+t*t*2))*.26+(mid-slow)*.7)*exp(-seconds*48);
            const horn=t>.23&&t<1.66?min(1,(t-.23)*15,(1.66-t)*5):0;
            const p=tau*(t*183-t*t*2.1);
            return env*(slow*1.08+sin(tau*59*t)*.16+horn*(sin(p)+.52*sin(p*1.25))*.18)+metal;
          });break;
        case 'clock':
          clip=sample(4*BEAT,(t,i,w)=>{
            const q=t>BEAT*2?t-2*BEAT:t,angle=tau*(t>BEAT*2?391.995:293.665)*q;
            return (sin(angle)*.6+sin(angle*2.013)*.23+sin(angle*2.748)*.32+sin(angle*4.081)*.12+sin(angle*5.25)*.075)*exp(-q*3.5)+w*.24*exp(-q*97);
          });break;
        case 'bark':
          clip=sample(4*BEAT,(t,i,w)=>{
            const p=t<BEAT*.62?t:t<BEAT*2?t-BEAT*.62:t<BEAT*2.52?t-BEAT*2:t-BEAT*2.52;
            if(p>.29)return 0;
            const phase=tau*((t<BEAT*.62?141:120)*p+9.2*(1-exp(-p*35))-130*p*p);
            const v=sin(phase)+.66*sin(phase*2.02)+.88*sin(phase*3.03)+.24*sin(phase*5);
            return ((mid-slow)*.63+Math.tanh(v)*.77)*exp(-p*11)*min(1,p*124,(.29-p)*24);
          });break;
        case 'kick':clip=sample(.29,t=>sin(tau*(49*t+2.9*(1-exp(-58*t))))*exp(-t*13));break;
        case 'hat':clip=sample(.15,(t,i,w)=>(w-prev)*exp(-63*t));break;
        case 'brush':clip=sample(.29,(t,i,w)=>(w*.25+(mid-slow)*1.5)*exp(-13*t));break;
        case 'glass':clip=sample(.23,(t,i,w)=>(.4*sin(tau*1485*t)+.3*sin(tau*2384*t)+w*.4)*exp(-16*t));break;
        case 'step':case 'softstep':clip=sample(.14,(t,i,w)=>(mid*.8+.9*sin(tau*115*t))*exp(-47*t));break;
        case 'gate':case 'rattle':
          clip=sample(.63,(t,i,w)=>{const q=t%.15;return (w*.32+sin(tau*191*t)*.62+sin(tau*853*t)*.25)*exp(-q*29)*exp(-t*2)});break;
        case 'caught':clip=sample(1.25,t=>sin(tau*(630*t-129*t*t))*min(1,(1.25-t)*3)*(.35+.65*sin(tau*3*t)));break;
        default:clip=sample(.1,t=>sin(tau*834*t)*exp(-40*t));
      }
      return this.clips[tag]=clip;
    }
    strike(tag,gain,time,pan=0,echo=false,offset=0){
      if(!this.ctx||this.failed)return;
      const b=this.buffer(tag),ctx=this.ctx,when=time??ctx.currentTime;
      if(offset>=b.duration)return;
      const voice=ctx.createBufferSource(),volume=ctx.createGain();
      voice.buffer=b;volume.gain.value=gain;voice.connect(volume);
      let out=volume;
      if(ctx.createStereoPanner&&pan){
        const p=ctx.createStereoPanner();p.pan.value=pan;out.connect(p);out=p;
      }
      out.connect(this.bus);if(echo)out.connect(this.delay);
      const node={voice,volume};this.voices.add(node);
      voice.onended=()=>{this.voices.delete(node);voice.disconnect();volume.disconnect();out.disconnect()};
      voice.start(Math.max(when,ctx.currentTime),offset);
    }
    sample(i,when,offset=0){
      this.strike(CHANNELS[i].id,[.49,.54,.28,.42][i],when,[-.12,-.24,.18,.24][i],true,offset);
      this.stats.channels[i]++;
    }
    audition(i){this.init();this.sample(i)}
    cue(id,x=720){
      const now=this.ctx?.currentTime||0;
      this.stats.effects++;
      if(id==='gem'||id==='escape'){
        const tones=id==='gem'?[79,86,91]:[50,57,65,69,74,76,81];
        tones.forEach((n,i)=>this.strike('keys'+n,.24,now+i*.091,-.2+i*.06,true));
      }else{
        this.strike(id,({step:.17,softstep:.065,glass:.21,gate:.36,rattle:.52,caught:.3}[id]||.12),now,(x/720-1)*.5,id==='gate');
      }
    }
    // 4/4, swung offbeats. The lead stays sparse for the four foreground patches.
    schedule(k,when,clipOffset=0){
      const bar=Math.floor(k/8)%8,h=k%8,group=Math.floor(h/2);
      const chords=[[53,57,60,64],[53,57,62,65],[51,55,58,62],[51,55,60,63],
        [50,53,57,60],[48,53,57,62],[49,52,55,59],[49,55,58,64]];
      const roots=[38,43,36,41,34,31,40,33],base=roots[bar];
      const n=[base,base+7,base+12,roots[(bar+1)%8]-1][group];
      const play=(tag,v,t=0,pan=0,echo=false)=>this.strike(tag,v,when+t,pan,echo,clipOffset);
      if(h===0&&clipOffset===0)this.plan.forEach((r,i)=>{if(r.includes(bar))this.sample(i,when)});
      if(h%2===0){
        play('bass'+n,.255,0,-.067);
        play('kick',group%2?.115:.31);
        if(group%2)play('brush',.152,.01,.16);
      }
      play('hat',h%2?.085:.132,0,-.22);
      if(h===0||h===(bar%2?5:3)){
        chords[bar].forEach((note,j)=>play('keys'+note,h===0?.112:.065,j*.016,.21,true));
      }
      if([0,2,5].includes(bar)&&h===7)play('keys'+(chords[bar][3]+12),.135,.02,-.18,true);
      this.stats.notes++;
    }
    beat(){
      if(!this.playing)return this.cursor||0;
      return Math.max(this.startBeat,(this.now()-this.base)/BEAT);
    }
    now(){
      return this.timeAudio?this.ctx.currentTime:performance.now()*.001;
    }
    start(plan,from=0,lead=0){
      this.stop();this.init();
      this.plan=plan.map(a=>a.slice());this.playing=true;
      this.startBeat=from;this.cursor=from;
      this.timeAudio=!!this.ctx&&!this.failed&&this.ctx.state==='running';
      this.base=this.now()-from*BEAT+lead;
      this.next=Math.ceil(from*2-.00001);
      if(from%4>.001)this.plan.forEach((row,i)=>{
        if(row.includes(Math.floor(from/4)%8))this.sample(i,undefined,(from%4)*BEAT);
      });
      if(this.ctx&&!this.failed)this.pump();
    }
    pump(){
      if(!this.playing||!this.ctx||this.failed)return;
      const cur=this.beat();
      if(this.next/2<cur-1)this.next=Math.max(0,Math.floor(cur*2));
      while(this.next/2<cur+.42){
        const step=this.next++,b=step*.5+(step%2?.085:0);
        const when=this.ctx.currentTime+(this.base+b*BEAT-this.now());
        this.schedule(step,when);
        if(step%64===0)this.stats.loops++;
      }
    }
    stop(){
      this.cursor=this.beat();this.playing=false;
      if(!this.ctx)return;
      const t=this.ctx.currentTime;
      for(const node of this.voices){
        node.volume.gain.setValueAtTime(node.volume.gain.value,t);
        node.volume.gain.linearRampToValueAtTime(0,t+.026);node.voice.stop(t+.028);
      }
      this.voices.clear();
    }
    mute(f){
      this.muted=f;
      if(this.master)this.master.gain.setTargetAtTime(f?0:.74,this.ctx.currentTime,.015);
    }
  }
  window.EightMixer=Mixer;
})();
