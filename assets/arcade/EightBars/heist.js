/* One authored museum score. Simulation advances in 1/64 beat steps; a run is
 * completely determined by the tape arrangement and its command stream. */
(function (root) {
  'use strict';
  const TEMPO = 108, BEAT = 60/TEMPO, BAR = 4, LOOP = 32, TPB = 64;
  const CHANNELS = [
    {id:'rain', name:'빗소리', effect:'발소리 숨김', color:'#74dcd8', limit:2, bars:[0,4]},
    {id:'rail', name:'열차', effect:'철문 열기', color:'#ff916d', limit:1, bars:[1]},
    {id:'clock', name:'시계탑', effect:'보석 훔치기', color:'#f7ce74', limit:1, bars:[5]},
    {id:'bark', name:'개 짖는 소리', effect:'경비 유인', color:'#bdabff', limit:2, bars:[2,6]}
  ];
  const layout={spawn:78, gate:360, gem:970, exit:1360, glass:[[136,263],[802,914]],guards:[521,1190]};
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const on=(plan,ch,bar)=>plan[ch].includes((bar+8)%8);
  const copyPlan=p=>p.map(a=>a.slice());
  const preset=()=>CHANNELS.map(t=>t.bars.slice());
  const empty=()=>CHANNELS.map(()=>[]);
  function insert(plan,id,n,from){
    const r=plan[id];
    if(n<0||n>=8)return;
    if(from!==undefined&&from!==n&&r.includes(n))return;
    if(from!==undefined&&from!==n&&r.includes(from))r.splice(r.indexOf(from),1);
    if(r.includes(n))r.splice(r.indexOf(n),1);
    else{
      if(r.length>=CHANNELS[id].limit)r.shift();
      r.push(n);
    }
  }
  function guard(i,b,away){
    const a=(b*(i?1.5:1)+i*1.38)*Math.PI/4;
    const x=layout.guards[i];
    return {x:x+Math.sin(a*.5)*21,light:x+Math.sin(a)*32,r:52,away};
  }
  const blank=()=>({tick:0,x:layout.spawn,dir:1,step:0,walk:0,crouch:false,gate:false,gem:false,
    danger:0,peak:0,exposed:'',pulse:0,noise:'',message:'',ttl:0,act:0,cool:0,
    failed:false,won:false,masked:0,crossed:0,steps:0});
  function zone(x){
    if(layout.glass.some(([a,b])=>x>=a&&x<=b))return 'glass';
    return '';
  }
  function target(s){
    if(!s.gate&&s.x>=layout.gate-80)return 1;
    if(s.gate&&!s.gem&&s.x>=layout.gem-72)return 2;
    return -1;
  }
  function prompt(s,plan){
    const b=s.tick/TPB,m=Math.floor(b/4)%8,o=target(s);
    if(o!==-1)return on(plan,o,m)?CHANNELS[o].effect:'다음 '+CHANNELS[o].name+' 소리에 맞춰 대기';
    if(!s.gate)return '빗속에서 달리거나 조용히 걸어 철문까지';
    const dodge=plan[3].length?'개가 짖을 때 경비를 지나가세요':'빛이 다가올 때 반대 방향으로 빠르게 통과';
    if(!s.gem)return s.x<603?dodge:'유리 바닥을 건너 진열장까지';
    return s.x<1275?dodge:'오른쪽 비상구로 탈출';
  }
  function warn(s,msg,d=1.55){s.message=msg;s.ttl=d}
  function advance(s,plan,move,slow,tap,fire=()=>{}){
    if(s.won||s.failed)return;
    const dt=1/TPB,b=s.tick/TPB,bar=Math.floor(b/4)%8;
    const has=i=>on(plan,i,bar);
    const signal=(name,at=s.x)=>fire(name,at,s.tick);
    const danger=(v,cause)=>{
      s.danger=Math.min(1,s.danger+v);
      s.exposed=cause;s.peak=Math.max(s.peak,s.danger);
      if(s.danger>=1&&!s.failed){s.failed=true;signal('caught')}
    };
    s.exposed='';
    for(const k of ['pulse','ttl','cool','act'])s[k]=Math.max(0,s[k]-dt);
    if(tap&&s.cool<=0&&s.act<=0){
      const ch=target(s);
      if(ch!==-1){
        s.pulse=.62;s.cool=.72;
        if(has(ch)){
          s.act=.72;
          s.noise='safe';
          if(ch===1){s.gate=true;signal('gate');warn(s,'철문 해제',.95)}
          else{s.gem=true;signal('gem');warn(s,'달의 눈을 훔쳤다!',1.25)}
        }else{
          s.noise='alarm';danger(.64,ch===1?'gate':'lock');
          signal('rattle');warn(s,CHANNELS[ch].name+' 소리가 날 때 시도하세요',2.25);
        }
      }else warn(s,prompt(s,plan),1.5);
    }
    const before=s.x, maxX=!s.gate?layout.gate-30:!s.gem?layout.gem-31:layout.exit;
    if(s.act<=0&&!s.failed)s.x=clamp(s.x+move*48*(slow?.44:1)*dt,layout.spawn,maxX);
    const d=s.x-before;
    s.walk=Math.abs(d)>0?1:0;s.crouch=slow;
    if(d)s.dir=Math.sign(d);
    const prev=s.step;s.step+=Math.abs(d);
    if(Math.floor(prev/24)!==Math.floor(s.step/24)){
      s.steps++;signal(slow?'softstep':zone(s.x)?'glass':'step');
    }
    if(!slow&&s.walk&&zone(s.x)){
      if(!has(0)){
        danger(.52*dt,'foot');
        if(s.pulse<=.04){s.pulse=.38;s.noise='alarm'}
      }else s.masked+=dt;
    }
    for(let i=0;i<2;i++){
      const g=guard(i,b,has(3));
      if(Math.abs(g.light-s.x)<g.r){
        // A full-speed crossing against the sweeping beam can just survive.
        // Following the beam or sneaking in the light will set off the alarm.
        if(!g.away)danger(.65*dt,'light');
        else s.crossed|=1<<i;
      }
    }
    if(!s.exposed)s.danger=Math.max(0,s.danger-dt*.24);
    if(s.gem&&s.x>=layout.exit&&!s.failed){s.won=true;signal('escape')}
    s.tick++;
  }
  function grade(s){
    if(!s.won)return '';
    if(s.tick/TPB<LOOP&&s.peak<.12)return 'S';
    if(s.tick/TPB<LOOP+1||s.peak<.1)return 'A';
    if(s.tick/TPB<LOOP*2)return 'B';
    return 'C';
  }
  const causes={
    light:'경비의 빛에 오래 노출됐습니다. 개가 짖는 마디에 통과하세요.',
    foot:'유리 바닥의 발소리가 컸습니다. 비가 오면 달리거나 Shift로 조용히 걸으세요.',
    gate:'철문 소리가 들렸습니다. 열차가 지나가는 마디에 문을 여세요.',
    lock:'경보가 울렸습니다. 시계탑의 종이 울릴 때 보석을 꺼내세요.'
  };
  root.EightRules={TEMPO,BEAT,BAR,LOOP,TPB,CHANNELS,layout,guard,on,copyPlan,preset,empty,insert,blank,zone,target,prompt,advance,grade,causes};
  if(typeof module!=='undefined')module.exports=root.EightRules;
})(typeof window==='undefined'?globalThis:window);
