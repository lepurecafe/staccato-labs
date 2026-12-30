(function(){
'use strict';
const {Battle,TOTAL,STEP,here,loc,routeName,defs,pos}=Relay;
const id=s=>document.getElementById(s), $all=selector=>Array.from(document.querySelectorAll(selector));
const canvas=id('map'),panel=id('panel'),field=new Field(canvas),audio=new Drumline();
const initial=()=>({unit:0,to:-1,road:0,speed:1,paused:false});
let ui=initial(),last=performance.now(),lag=0,artTime=0,nextPaint=0,toastUntil=0,tabbing=false;
const pad=x=>String(x).padStart(2,'0');
const time=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
const sec=n=>Math.max(0,n).toFixed(1)+'초';
const set=(n,text)=>{if(n.textContent!==text)n.textContent=text};
const press=(n,on)=>{if(n.getAttribute('aria-pressed')!==String(on))n.setAttribute('aria-pressed',String(on))};
function icon(node,name,title,key){
  const use=node.querySelector('use');
  if(use.getAttribute('href')!=='#'+name)use.setAttribute('href','#'+name);
  node.title=title+(key?' · '+key:'');node.setAttribute('aria-label',title)
}
function toast(s,seconds=2.5){
  set(id('toast'),s);id('toast').hidden=false;toastUntil=performance.now()+seconds*1000
}
function notice(kind,item){
  audio.cue(kind);
  if(kind==='stale'||kind==='loss')toast(item.text,3.8)
}
const g=new Battle(notice);
const running=()=>g.status==='active'&&!ui.paused&&!panel.open;
function makeUnits(){
  for(const [i,u] of defs.entries()){
    const btn=document.createElement('button');
    btn.dataset.unit=i;
    btn.innerHTML='<canvas aria-hidden="true"></canvas><div><span><b>'+u.name+'</b><kbd>'+(i+1)+'</kbd></span><small>방어 '+u.power+' · '+u.title+'</small></div><span class="position"></span>';
    id('units').append(btn);Field.portrait(btn.querySelector('canvas'),i);
  }
  for(let i=0;i<2;i++){
    const row=document.createElement('div');row.className='rider';
    row.innerHTML='<i>'+(i+1)+'</i><span></span><b></b>';
    id('riders').append(row)
  }
}
makeUnits();
const unitBtns=$all('[data-unit]'),targets=$all('[data-to]'),routes=$all('[data-road]'),speeds=$all('[data-speed]'),riders=$all('.rider');
const fromId=u=>here(u)?loc(u.to):loc(u.to)+' 이동 중';
function showArmy(){
  for(const u of g.units){
    const btn=unitBtns[u.id],station=btn.querySelector('.position');
    press(btn,u.id===ui.unit);
    const pending=g.incoming(u.id);
    const status=fromId(u)+(pending?'<em>'+pending.seq+'호 → '+loc(pending.to)+'</em>':'');
    if(station.innerHTML!==status)station.innerHTML=status
  }
  for(const r of g.riders){
    const row=riders[r.n];
    let state='본진 대기',wait='파견 가능';
    if(r.mode==='out'){
      const old=r.seq<g.units[r.unit].accepted;
      state=r.seq+'호 · '+g.units[r.unit].name+' → '+loc(r.to)+' · '+(old?'구명령':routeName[r.route]);
      wait='전달 '+sec(g.remaining(r))
    }else if(r.mode==='back'){
      state=r.seq+'호 · 본진 복귀 중';wait=sec(g.remaining(r))
    }else if(r.mode==='lost'){
      state=r.seq+'호 소실 · 예비 전령 대기';wait=sec(r.cool)
    }
    const text=row.querySelector('span');
    set(text,state);text.classList.toggle('lost',r.mode==='lost');
    set(row.querySelector('b'),wait)
  }
  set(id('available'),'대기 '+g.free+' / 2');
  id('beacon').disabled=g.used||!g.open;
  id('beacon').classList.toggle('burning',g.lit);
  set(id('beacon').querySelector('strong'),g.lit?'봉화 유지':g.used?'봉화 소진':'봉화 점화');
  set(id('beacon').querySelector('span'),g.lit?'숲길 보호 '+sec(g.litUntil-g.t):g.used?'이번 전투에 사용함':'숲길 12초 보호 · 1회')
}
function showOrders(){
  const u=g.units[ui.unit],pending=g.incoming(u.id);
  set(id('address'),u.name+' · '+fromId(u));
  for(const btn of targets)press(btn,Number(btn.dataset.to)===ui.to);
  const risks=g.forecast?'매복':g.lit?'보호':'개방';
  set(id('risk'),risks);
  id('risk').classList.toggle('hot',g.forecast);
  const timing=routes.map((btn,i)=>{
    const eta=g.estimate(u.id,ui.to,i);
    press(btn,i===ui.road);
    set(btn.querySelector('strong'),'전달 '+sec(eta.ride));return eta
  });
  const eta=timing[ui.road],threat=ui.road===1&&g.forecast;
  set(id('alert'),threat?'지금 출발하면 매복':'부대로 가는 길');
  id('alert').classList.toggle('hot',threat);
  const cant=g.reason(u.id,ui.to);
  let s='진군 '+sec(eta.march)+' · 총 '+sec(eta.ride+eta.march)+' 예상';
  if(pending&&pending.to===ui.to)s='전령 도착 '+sec(g.remaining(pending))+' 전';
  else if(!pending&&u.to===ui.to)s=here(u)?'다른 목적지를 선택하세요.':'목적지 도착 '+sec(Math.abs(u.s-Relay.posts[u.to])/u.speed)+' 전';
  else if(threat)s=g.used?'돌다리로 우회하거나 개방을 기다리세요.':'봉화를 켜거나 돌다리로 우회하세요.';
  else if(pending)s=eta.ride<g.remaining(pending)?'추월 예상 · '+pending.seq+'호 대신 실행':pending.seq+'호가 먼저 도착할 수 있습니다.';
  set(id('eta'),s);
  let title=loc(ui.to)+(pending&&ui.to===u.to?' 유지 지시':'으로 전령 파견');

  set(id('send-label'),cant||title);
  id('send').disabled=!!cant
}
function showIntel(){
  const a=g.next||g.live,cur=g.live,next=g.next;
  let details='';
  if(a){
    const wave=(a.i+1)+'차 '+(a.clash?'교전':'공세');
    set(id('wave'),wave);
    set(id('due'),Math.ceil((a.clash?a.end:a.contact)-g.t)+(a.clash?'초 남음':'초 뒤'));
    const describe=(gate,enemy)=>gate+' '+(enemy.force?enemy.kind+' '+enemy.force:'안전');
    details=describe('북문',a.north)+'   ·   '+describe('남문',a.south);
  }else{
    set(id('wave'),'정찰 중');set(id('due'),'보고 대기');
    details='정찰대가 적의 움직임을 살핍니다.'
  }
  set(id('report'),details);
  set(id('north'),'북문 '+Relay.gatePercent(g.gates[0])+'%  ·  방어 '+g.sum(-1,g.intel?.north.kind));
  set(id('south'),'남문 '+Relay.gatePercent(g.gates[1])+'%  ·  방어 '+g.sum(1,g.intel?.south.kind));
  const entry=g.log[0];
  if(id('event').dataset.entry!==entry.text){
    id('event').innerHTML='<time>'+time(entry.time)+'</time>'+entry.text;
    id('event').dataset.entry=entry.text
  }
  const tip=id('tip');
  let msg='방어가 적의 전력보다 낮으면 관문이 손상됩니다.';
  const focus=g.units[ui.unit],carrier=g.incoming(focus.id);
  let hot=false;
  if(!g.open){
    msg='전투 종료';
  }else if(g.endangered&&!g.used){
    msg=g.endangered.seq+'호가 매복 지점으로 향합니다. 지금 봉화를 켜면 구할 수 있습니다.';hot=true
  }else if(g.status==='ready'){
    msg='첫 파견과 함께 전투가 시작됩니다. 일시정지 중에도 명령할 수 있습니다.'
  }else if(g.scout){
    msg='정찰새가 오는 중입니다. 본진에 닿으면 다음 공세를 확인할 수 있습니다.'
  }else if(!g.lit&&g.forecast&&ui.road===1&&!g.reason(focus.id,ui.to)){
    msg='지금 숲길로 보내면 군령을 잃습니다. 돌다리로 우회하거나 봉화를 쓰세요.';hot=true
  }else if(next&&next.i>0&&!g.incoming(0)){
    const strong=next.north.force>next.south.force?-1:1;
    const goal=strong===-1?next.north:next.south;
    if(g.units[0].to!==strong&&g.sum(strong,goal.kind)<goal.force){
      msg='다음 공세는 '+loc(strong)+'이 위험합니다. '+(cur?'교전이 끝나기 전에 다음 군령을 보내세요.':'전달과 진군에 걸리는 시간을 확인하세요.');
      hot=true
    }else msg='관문에 도착한 부대만 싸웁니다. 이동 중에는 방어에서 빠집니다.'
  }else if(carrier){
    msg=carrier.seq+'호 군령을 받은 뒤에야 '+focus.name+'가 움직입니다. 새 군령으로 목적지를 바꿀 수 있습니다.'
  }else if(g.t<12){
    msg='하늘색 화살표가 부대의 진군 경로입니다. 이동 중인 부대는 관문을 지킬 수 없습니다.'
  }else if(cur&&g.t>81){
    msg='마지막 공세입니다. 원군이 올 때까지 두 관문을 지키세요.'
  }else if(cur){
    msg='창병은 적 기병에게, 궁병은 적 보병에게 방어가 2 높습니다.'
  }
  set(tip,msg);tip.classList.toggle('alert',hot)
}
function update(){
  const remain=Math.ceil(TOTAL-g.t);
  set(id('timer'),time(remain));id('timer').classList.toggle('hurry',remain<=10);
  icon(id('toggle'),running()?'pause':'play',g.status==='ready'?'전투 시작':running()?'전술 정지':'전투 재개','Space');
  icon(id('volume'),audio.enabled?'sound':'mute',audio.enabled?'소리 끄기':'소리 켜기','M');
  for(const b of speeds)press(b,Number(b.dataset.speed)===ui.speed);
  id('frozen').hidden=!ui.paused||!g.open||panel.open;
  if(performance.now()>=toastUntil)id('toast').hidden=true;
  showIntel();showArmy();showOrders();
}
function choose(which,value){
  if(!g.open||panel.open)return;
  ui[which]=value;audio.cue('click');
  if(which==='unit'){
    const u=g.units[value];
    if(ui.to===u.to&&!g.incoming(value))ui.to=u.to===-1?1:-1
  }
  update()
}
function dispatch(){
  if(!g.open||panel.open)return;
  if(!g.dispatch(ui.unit,ui.to,ui.road))audio.cue('deny');
  update()
}
function signal(){if(g.open&&!panel.open){g.signal();update()}}
function toggle(){
  if(!g.open||panel.open)return;
  if(g.status==='ready')g.status='active';
  else ui.paused=!ui.paused;
  audio.cue('click');update()
}
function reset(){
  ui=initial();g.reset();lag=0;artTime=0;
  audio.step=0;toastUntil=0;last=performance.now();
  panel.close();update();field.draw(g,ui,artTime)
}
function dismiss(){
  if(g.open){panel.close();last=performance.now();lag=0;update()}
}
function action(label,callback,primary=false){
  const b=document.createElement('button');b.textContent=label;
  if(primary)b.className='primary';
  b.addEventListener('click',callback);id('actions').append(b);
  return b
}
function dialog(type){
  const content=id('contents'),end=!g.open;
  content.replaceChildren();id('actions').replaceChildren();
  id('close').hidden=end;
  let title='',focus;
  if(type==='rules'){
    title='비학령 전술 안내';content.append(id('rules').content.cloneNode(true));
    focus=action('알겠습니다',dismiss,true)
  }else if(type==='journal'){
    title='전황 기록';
    for(const row of g.log){
      const el=document.createElement('p');el.className='entry';el.dataset.kind=row.kind;
      el.innerHTML='<time>'+time(row.time)+'</time><span>'+row.text+'</span>';content.append(el)
    }
    focus=end?action('결과로',()=>dialog('end'),true):action('전장으로',dismiss,true)
  }else if(type==='restart'){
    title='처음부터 다시 시작할까요?';
    content.innerHTML='<p>이번 전투 기록은 사라집니다. 관문과 전령, 봉화가 모두 회복됩니다.</p>';
    focus=action('계속하기',dismiss);action('다시 시작',reset,true)
  }else{
    const win=g.status==='won',s=g.stats;
    title=win?'방어 성공 · 원군 도착':loc(g.lost)+' 함락 · 방어 실패';
    const reason=win?'90초를 버텨 비학령의 두 관문을 모두 지켰습니다.':
      '원군 도착 '+sec(TOTAL-g.t)+' 전, '+loc(g.lost)+'의 내구도가 0이 됐습니다.';
    const low=g.gates[0].hp<g.gates[1].hp?g.gates[0]:g.gates[1];
    const note=win?loc(low.id)+'의 내구도가 더 낮았습니다. 다음 전투에서는 양쪽 관문에 남은 내구도의 합을 늘려 보세요.':
      s.caught?'숲길 매복으로 군령을 '+s.caught+'번 잃었습니다. 위험할 때는 돌다리나 봉화를 이용하세요.':
      '정찰 보고를 받으면 다음 공격을 먼저 살피세요. 기병대가 반대편 관문까지 가려면 전령 이동을 포함해 약 15초가 걸립니다.';
    content.innerHTML='<p>'+reason+'</p><div class="stats"><span>북문 내구도<b>'+g.gates[0].hp.toFixed(1)+'%</b></span><span>남문 내구도<b>'+g.gates[1].hp.toFixed(1)+'%</b></span><span>막은 공세<b>'+s.defended+' / 5</b></span><span>군령 전달<b>'+s.arrivals+' / '+s.sent+'</b></span><span>매복 손실<b>'+s.caught+'</b></span><span>구명령 폐기<b>'+s.stale+'</b></span></div><p>'+note+'</p>';
    id('actions').innerHTML='<a href="../index.html#Messenger">← 게임 목록</a>';
    action('전황 기록',journal);focus=action('다시 시작',reset,true)
  }
  set(id('panel-title'),title);
  if(!panel.open)panel.showModal();content.scrollTop=0;focus.focus();update()
}
function journal(){dialog('journal')}
function help(){dialog('rules')}
function restart(){if(g.status==='ready')reset();else dialog('restart')}
function mute(){audio.set(!audio.enabled);update()}
document.addEventListener('pointerdown',()=>{audio.unlock();tabbing=false},{capture:true});
unitBtns.forEach((b,i)=>b.addEventListener('click',()=>choose('unit',i)));
targets.forEach((b,i)=>b.addEventListener('click',()=>choose('to',i-1)));
routes.forEach((b,i)=>b.addEventListener('click',()=>choose('road',i)));
speeds.forEach(b=>b.addEventListener('click',()=>choose('speed',Number(b.dataset.speed))));
canvas.addEventListener('pointermove',e=>canvas.style.cursor=field.pick(e)?'pointer':'default');
canvas.addEventListener('click',e=>{const a=field.pick(e);if(a)choose(a.type,a.id)});
const actions={toggle,volume:mute,how:help,reset:restart,journal,send:dispatch,beacon:signal,close:dismiss};
for(const [key,fn] of Object.entries(actions))id(key).addEventListener('click',fn);
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
panel.addEventListener('click',e=>{if(e.target===panel){
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)dismiss()
}});
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
  if(e.code==='Tab'){tabbing=true;return}
  if(e.repeat){
    if(e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter')e.preventDefault();
    return
  }
  audio.unlock();
  if(panel.open){
    if(!g.open&&e.code==='KeyR')reset();
    return
  }
  if(tabbing&&e.target.closest('button,a')&&(e.code==='Enter'||e.code==='Space'))return;
  const key={Space:toggle,Enter:dispatch,NumpadEnter:dispatch,Digit1:()=>choose('unit',0),Digit2:()=>choose('unit',1),Digit3:()=>choose('unit',2),
    KeyR:restart,KeyB:signal,KeyM:mute,KeyL:journal,Slash:help,Escape:toggle}[e.code];
  if(key){e.preventDefault();key()}
});
function pauseOnBlur(){
  if(g.status==='active'&&!panel.open){ui.paused=true;update()}
}
window.addEventListener('blur',pauseOnBlur);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOnBlur();last=performance.now()});
function frame(now){
  const dt=Math.max(0,Math.min(.12,(now-last)/1000));last=now;
  const live=running(),speed=ui.speed;
  if(live){
    lag+=dt*speed;
    while(lag>=STEP&&g.open){g.step();lag-=STEP}
    if(!g.open){update();field.draw(g,ui,artTime);dialog('end')}
  }
  audio.music(running(),!!g.live);
  if(!panel.open&&g.open){
    if(!ui.paused)artTime+=dt;
    if(now>=nextPaint){update();nextPaint=now+70}
    field.draw(g,ui,artTime)
  }
  requestAnimationFrame(frame)
}
// Observable, read-only snapshot for offline acceptance tests. Unreceived
// enemy reports and future attack timings are deliberately excluded.
window.messengerState=()=>({
  status:g.status,elapsed:g.t,selection:{...ui},gates:g.gates.map(v=>({...v})),
  troops:g.units.map(u=>({name:u.name,to:u.to,still:here(u),accepted:u.accepted,...pos(u.s)})),
  riders:g.riders.map(r=>({n:r.n,mode:r.mode,seq:r.seq,remaining:g.remaining(r),x:r.x,y:r.y})),
  reports:g.stats.reports,scout:!!g.scout,lit:g.lit,danger:g.forecast,enabled:audio.enabled,
  stats:JSON.parse(JSON.stringify(g.stats)),last:g.log[0].text
});
update();field.draw(g,ui,0);requestAnimationFrame(frame)
})();
