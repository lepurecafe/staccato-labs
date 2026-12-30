/*
 * 전령 — 비학령 방어전
 * Every mission is a field order on a moving horse. The two roads meet at
 * the village, then riders and detachments share the same signed front path.
 */
(function (root) {
  "use strict";
  const HZ=60, STEP = 1/HZ, TOTAL = 90, SPEED = 97, RETURN = 161, SIGNAL = 12, RECOVERY = 8;
  const clamp = (v, a, b) => Math.max(a, Math.min(b,v));
  const W = 1152, H = 720;
  const loc = k => ({'-1':'북문',0:'병영',1:'남문'})[k];
  const routeName = ['돌다리','숲길'];
  function line(p) {
    const marks=[0];
    for(let i=1;i<p.length;i++)
      marks.push(marks[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
    const len=marks[marks.length-1];
    function at(distance) {
      distance=clamp(distance,0,len);
      let i=1;while(i<p.length-1 && marks[i]<distance)i++;
      const f=(distance-marks[i-1])/(marks[i]-marks[i-1]);
      const x=p[i][0]-p[i-1][0], y=p[i][1]-p[i-1][1];
      return {x:p[i-1][0]+x*f, y:p[i-1][1]+y*f, angle:Math.atan2(y,x)};
    }
    return {p,marks,len,at};
  }
  const roads = [
    line([[156,370],[172,302],[222,266],[248,208],[289,175],[344,171],[469,171],[531,183],[580,245],[576,307],[618,365]]),
    line([[156,370],[209,379],[255,405],[302,400],[347,390],[389,374],[510,375],[560,369],[618,365]])
  ];
  const ambushD=roads[1].marks[3], ambushTicks=Math.ceil(ambushD/(SPEED*STEP));
  const front=line([[748,164],[685,197],[642,244],[624,289],[618,365],[649,430],[646,472],[700,517],[748,552]]);
  const center=front.marks[4],posts={'-1':-center,0:0,1:front.len-center};
  const pos = s=>front.at(s+center);
  const watch=line([[1032,364],[939,288],[744,270],[560,255],[444,284],[292,303],[145,341]]);
  const patrol=t=>((t+2)%15)>=10;
  const attacks=[
    // scout departure, contact, end, north strength & kind, south strength & kind
    [0,  15,23,7,'기병',0,'보병'],
    [11, 33,41,3,'기병',8,'보병'],
    [27, 49,57,7,'보병',4,'기병'],
    [45, 67,75,4,'보병',9,'기병'],
    [61, 83,90,9,'보병',4,'기병']
  ];
  const defs=[
    {name:'기병대',start:0,power:4,speed:94,role:'기동',title:'빠른 기동'},
    {name:'창병대',start:-1,power:3,speed:68,role:'기병',title:'기병 상대 +2'},
    {name:'궁병대',start:1,power:3,speed:64,role:'보병',title:'보병 상대 +2'}
  ];
  function approach(x,y,d){return x<y?Math.min(x+d,y):Math.max(x-d,y)}
  function future(u,dt){return approach(u.s,posts[u.to],u.speed*dt)}
  function here(u){return Math.abs(posts[u.to]-u.s)<.001}
  function horse(n){return {n,mode:'idle',s:0,d:0,route:0,seq:0,x:149+n*21,y:386,angle:0}}
  class Battle {
    constructor(listener=()=>{}){this.listener=listener;this.reset()}
    reset(){
      this.tick=0;this.t=0;this.status='ready';this.seq=0;this.lost=null;
      this.units=defs.map((u,i)=>({...u,id:i,s:posts[u.start],to:u.start,accepted:0}));
      this.gates=[{id:-1,hp:100},{id:1,hp:100}];
      this.riders=[horse(0),horse(1)];
      this.used=false;this.litUntil=0;this.log=[];
      this.stats={sent:0,arrivals:0,stale:0,caught:0,reports:1,defended:0,orders:[]};
      this.rounds=attacks.map(([start,contact,end,na,nt,sa,st],i)=>({
        i,start,contact,end,north:{force:na,kind:nt},south:{force:sa,kind:st},
        seen:!i,launched:!i,clash:false,over:false
      }));
      this.scout=null;
      this.notice('intel','적 기병 7이 북문으로 옵니다. 기병대를 북문으로 보내세요.');
    }
    notice(kind,text){
      const item={kind,text,time:this.t};
      this.log.unshift(item);
      if(this.log.length>45)this.log.pop();
      this.listener(kind,item);
    }
    get open(){return this.status==='ready'||this.status==='active'}
    get lit(){return this.t<this.litUntil}
    get danger(){return !this.lit&&patrol(this.t)}
    get forecast(){
      const time=(this.tick+ambushTicks)/HZ;
      return time>=this.litUntil&&patrol(time)
    }
    // A beacon can rescue an already dispatched rider before it reaches the grove.
    get endangered(){
      return this.riders.find(r=>{
        if(r.mode!=='out'||r.route!==1||r.d>=ambushD)return false;
        const at=(Math.round(r.sent*HZ)+ambushTicks)/HZ;
        return at>=this.litUntil&&patrol(at)
      })
    }
    get live(){return this.rounds.find(a=>a.clash&&!a.over)}
    get intel(){return this.rounds.find(a=>a.seen&&!a.over)}
    get next(){return this.rounds.find(a=>a.seen&&!a.over&&!a.clash)}
    get free(){return this.riders.filter(r=>r.mode==='idle').length}
    sum(id,kind){
      let n=0;
      for(const u of this.units)if(here(u)&&u.to===id)n+=u.power+(kind===u.role?2:0);
      return n
    }
    // Earliest intercept with a column moving along the front. Older orders
    // en route may change this estimate before the new messenger arrives.
    estimate(id,to,route) {
      const u=this.units[id],leg=roads[route].len/SPEED;
      let lo=leg,hi=leg+Math.max(-posts[-1],posts[1])/SPEED;
      for(let j=0;j<12;j++){
        const mid=(lo+hi)/2;
        if(Math.abs(future(u,mid))<(mid-leg)*SPEED)hi=mid;
        else lo=mid;
      }
      return {ride:hi,march:Math.abs(future(u,hi)-posts[to])/u.speed}
    }
    incoming(id){
      return this.riders.filter(r=>r.mode==='out'&&r.unit===id&&r.seq>this.units[id].accepted)
        .sort((a,b)=>b.seq-a.seq)[0];
    }
    reason(id,to){
      if(!this.open)return '전투가 끝났습니다.';
      if(!this.free)return '두 전령이 모두 임무 중입니다.';
      const u=this.units[id],order=this.incoming(id);
      if(order&&order.to===to)return '같은 명령을 전달 중입니다.';
      if(!order&&u.to===to)return loc(to)+(here(u)?' 주둔 중':' 이동 중');
      return ''
    }
    dispatch(id,to,route){
      if(!this.units[id]||!(to in posts)||!roads[route]||this.reason(id,to))return false;
      const r=this.riders.find(r=>r.mode==='idle');
      const rec={seq:++this.seq,unit:id,to,route,sent:this.t};
      this.stats.orders.push(rec);this.stats.sent++;
      Object.assign(r,horse(r.n),rec,{mode:'out',leg:'road',rec},roads[route].at(0));
      this.status='active';
      this.notice('send',r.seq+'호 군령 · '+this.units[id].name+' → '+loc(to)+' · '+routeName[route]+' 출발');
      return true;
    }
    signal(){
      if(this.used||!this.open)return false;
      this.used=true;this.litUntil=(this.tick+SIGNAL*HZ)/HZ;this.status='active';
      this.notice('fire','봉화 점화 · 12초 동안 숲길의 매복병이 물러납니다.');
      return true;
    }
    deliver(r){
      const u=this.units[r.unit];
      r.s=u.s;r.mode='back';r.rec.arrived=this.t;
      if(r.seq>u.accepted){
        u.accepted=r.seq;u.to=r.to;this.stats.arrivals++;r.rec.accepted=true;
        this.notice('order',r.seq+'호 도착 · '+u.name+' '+loc(r.to)+(here(u)?' 유지':' 이동 시작'));
      }else{
        this.stats.stale++;r.rec.accepted=false;
        this.notice('stale',r.seq+'호 폐기 · '+u.name+'에 '+u.accepted+'호가 먼저 도착했습니다.');
      }
    }
    riderStep(r,dt){
      if(r.mode==='idle')return;
      if(r.mode==='lost'){
        if((r.cool-=dt)<=1e-8){Object.assign(r,horse(r.n));this.notice('return','예비 전령이 본진에 도착했습니다.')}
        return;
      }
      const road=roads[r.route],onRoad=r.leg==='road';
      if(r.mode==='out'){
        if(onRoad){
          const prev=r.d;r.d+=dt*SPEED;
          if(r.route&&prev<ambushD&&r.d>=ambushD&&this.danger){
            Object.assign(r,road.at(ambushD));r.mode='lost';r.cool=RECOVERY;r.rec.lost=this.t;this.stats.caught++;
            this.notice('loss',r.seq+'호 전령이 매복에 걸렸습니다! 군령은 전달되지 않았습니다.');
            return
          }
          if(r.d>=road.len){
            r.s=0;r.d=road.len;r.leg='front';
            if(Math.abs(this.units[r.unit].s)<.01)this.deliver(r);
          }
          Object.assign(r,road.at(r.d));
        }else{
          const u=this.units[r.unit],d=u.s-r.s;
          r.s=approach(r.s,u.s,dt*SPEED);
          Object.assign(r,pos(r.s));if(d<0)r.angle+=Math.PI;
          if(r.s===u.s)this.deliver(r)
        }
      }else{
        if(!onRoad){
          const north=r.s<0;
          r.s=approach(r.s,0,dt*RETURN);
          Object.assign(r,pos(r.s));if(!north)r.angle+=Math.PI;
          if(r.s===0)r.leg='road'
        }else{
          r.d-=dt*RETURN;Object.assign(r,road.at(r.d));r.angle+=Math.PI;
          if(r.d<=0){
            const n=r.n;
            r.rec.returned=this.t;
            Object.assign(r,horse(n));
            this.listener('return',{text:'복귀',time:this.t});
          }
        }
      }
    }
    remaining(r){
      if(r.mode==='idle')return 0;
      if(r.mode==='lost')return r.cool;
      if(r.mode==='back')return (r.d+Math.abs(r.s))/RETURN;
      const roadLeft=(roads[r.route].len-r.d)/SPEED;
      const u=this.units[r.unit];
      let lo=roadLeft,hi=lo+front.len/SPEED;
      for(let i=0;i<12;i++){
        const mid=(lo+hi)/2;
        if(Math.abs(future(u,mid)-r.s)<(mid-roadLeft)*SPEED)hi=mid;
        else lo=mid;
      }
      return hi;
    }
    scoutStep(a){
      if(!a.launched&&this.t>=a.start){
        a.launched=true;this.scout={i:a.i,at:this.t};
        this.listener('bird',{time:this.t});
      }
      if(a.launched&&!a.seen&&this.t>=a.start+3.6){
        a.seen=true;this.stats.reports++;this.scout=null;
        const text='북문 '+a.north.kind+' '+a.north.force+' · 남문 '+a.south.kind+' '+a.south.force;
        this.notice('intel','정찰 보고 · '+text+' · '+Math.ceil(a.contact-this.t)+'초 뒤 교전');
      }
    }
    step() {
      const dt=STEP;
      if(this.status!=='active')return;
      this.t=Math.min(TOTAL,++this.tick/HZ);
      for(const a of this.rounds){
        if(a.over)continue;
        this.scoutStep(a);
        if(!a.clash&&this.t>=a.contact){
          a.clash=true;
          this.notice('battle',a.i+1+'차 교전 · 관문마다 방어가 부족한 만큼 내구도가 줄어듭니다.')
        }
        if(a.clash&&this.t>=a.end){
          a.over=true;this.stats.defended++;
          if(this.t<TOTAL)this.notice('clear',a.i+1+'차 공세를 막아냈습니다.');
        }
      }
      for(const u of this.units){
        if(here(u))continue;
        u.s=future(u,dt);
        if(here(u))this.notice('arrive',u.name+' '+loc(u.to)+'에 도착했습니다.');
      }
      for(const r of this.riders)this.riderStep(r,dt);
      const clash=this.live;
      if(clash){
        for(const gate of this.gates){
          const enemy=gate.id===-1?clash.north:clash.south;
          const short=Math.max(0,enemy.force-this.sum(gate.id,enemy.kind));
          gate.hp=Math.max(0,gate.hp-short*dt*2.45);
          if(!gate.hp){
            this.status='lost';this.lost=gate.id;
            this.notice('lose',loc(gate.id)+' 함락');return;
          }
        }
      }
      if(this.t>=TOTAL){
        this.status='won';this.notice('win','원군이 도착했습니다. 두 관문을 모두 지켜냈습니다.');
      }
    }
  }
  const gatePercent=gate=>gate.hp>0?Math.max(1,Math.round(gate.hp)):0;
  const api={Battle,STEP,TOTAL,W,H,loc,routeName,line,roads,ambushD,front,center,posts,pos,watch,patrol,here,defs,gatePercent};
  root.Relay=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
