/* The tape machine and stage share one beat clock. Store commands, not pictures,
 * to replay the final take against its original score. */
(function () {
  'use strict';
  const R=EightRules, {CHANNELS:tracks,BEAT,TPB,LOOP}=R;
  const $=id=>document.getElementById(id), hud=document.querySelector('.sceneHud');
  const scene=new EightScene($('scene')), mixer=new EightMixer();
  const route=[...document.querySelectorAll('#route li')], dots=[...document.querySelectorAll('#clockface i')];
  const spot=[],channel=[],pad=[],labels=[],earned=new Set(),keys=new Set(),fingers=new Set();
  const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const num=n=>String(n).padStart(2,'0');
  const running=()=>mode==='play'||mode==='replay';
  let mode='collect',paused=false,preview=false,plan=R.empty(),s=R.blank(),tape=[],record=null;
  let drag=null,tap=false,count=0,startAt=0,plannedAt=0,progressBeat=0,lastFrame=performance.now(),lastBar=-1;
  let touchSlow=false;
  const button=(id,root,html,tip)=>{
    const el=document.createElement('button'),t=tracks[id];
    el.style.setProperty('--tint',t.color);
    el.style.setProperty('--shadow',t.color+'2b');
    el.innerHTML=html;
    el.title=tip;
    el.setAttribute('aria-label',tip);
    root.append(el);
    return el;
  };
  function label(el,name){
    const node=document.createElement('div');
    node.className='label';node.textContent=name;el.append(node);return node;
  }
  function wave(i){
    let path='';
    for(let j=0;j<34;j++){
      const k=j/34,z=Math.sin(j*122.13),r=j%8;
      const a=[.52+.2*z,.62*Math.sin(k*Math.PI)+.25*z,
        .09+.8*Math.exp(-(k%.5)*9),r<5?.97*Math.sin((r+.3)*.63):.08][i];
      const high=Math.abs(a);
      const h=(1+12*high*(.76+.23*Math.cos(j*1.36))).toFixed(1);
      path+='M'+(j*3+3)+' '+(15-h)+'v'+(2*h);
    }
    return '<svg viewBox="0 0 105 30" preserveAspectRatio="none" aria-hidden="true"><path d="'+path+'"/></svg>';
  }
  const subhead=label($('tracks'),'녹음 테이프');
  for(let j=0;j<8;j++)labels.push(label($('sheet'),num(j+1)));
  tracks.forEach((t,i)=>{
    const pick=button(i,$('sources'),icon(t.id)+t.name,t.name+' 녹음');
    pick.onclick=()=>{
      if(paused||mode!=='collect')return;
      mixer.audition(i);
      earned.add(i);
      pick.classList.add('got');pick.innerHTML=icon('ok')+t.name;
      pick.setAttribute('aria-label',t.name+' 녹음 완료 · 다시 듣기');
      if(earned.size===4&&!plannedAt)plannedAt=performance.now()+950;
      sync();
    };
    spot.push(pick);
    const hear=button(i,$('tracks'),icon(t.id)+t.name+'<span>'+t.effect+'</span><small></small>',t.name+' 들어보기');
    hear.onclick=()=>{if(!paused&&!running()&&!preview&&earned.has(i))mixer.audition(i)};
    channel.push(hear);
    const cells=[];
    for(let j=0;j<8;j++){
      const cell=button(i,$('sheet'),wave(i),t.name+' '+(j+1)+'마디');
      cell.className='padcell';cell.dataset.row=i;cell.dataset.bar=j;
      cell.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0||cell.disabled)return;
        cell.setPointerCapture(e.pointerId);drag={i,j,source:cell,pointer:e.pointerId};
      };
      cell.onpointermove=e=>{
        if(!drag||drag.pointer!==e.pointerId)return;
        const end=document.elementFromPoint(e.clientX,e.clientY)?.closest('.padcell');
        cells.forEach(c=>c.classList.toggle('over',c===end));
      };
      cell.onpointerup=e=>{
        if(!drag||drag.pointer!==e.pointerId)return;
        const end=document.elementFromPoint(e.clientX,e.clientY)?.closest('.padcell');
        if(end&&end.dataset.row===String(i)){
          const k=Number(end.dataset.bar);
          if(j===k||plan[i].includes(j))edit(i,k,j);
        }
        resetDrag();
      };
      cell.onpointercancel=resetDrag;
      cell.onclick=e=>{if(e.detail===0)edit(i,j)};
      cells.push(cell);
    }
    pad.push(cells);
  });
  function resetDrag(){
    if(!drag)return;
    pad[drag.i].forEach(el=>el.classList.remove('over'));drag=null;
  }
  function edit(i,k,j){
    if(paused||mode!=='plan')return;
    if(preview)endPreview();
    R.insert(plan,i,k,j);
    if(plan[i].includes(k))mixer.audition(i);
    sync();
  }
  function sync(){
    const inCity=mode==='collect',planning=mode==='plan',playing=running();
    $('box').dataset.mode=mode;
    $('city').hidden=!inCity;hud.hidden=inCity;
    $('scene').setAttribute('aria-label',inCity?'미술관 앞의 야경':'출구까지 이어지는 미술관 복도. 유리 바닥, 철문, 경비, 유리 바닥, 보석, 경비 순서입니다.');
    $('pad').hidden=mode!=='play'||paused;
    route.forEach((el,i)=>el.classList.toggle('here',i===(inCity?0:planning?1:2)));
    $('unit').textContent=inCity?'/ 04 채집':'/ 08 마디';
    $('actions').hidden=inCity;
    $('restart').title=planning?'처음부터 다시 채집 (R)':'다시 시작 (R)';
    $('guide').hidden=$('clear').hidden=!planning;
    $('go').textContent=planning?'잠입 시작　→':'악보 수정';
    $('go').disabled=paused||(planning&&(!plan[1].length||!plan[2].length));
    $('clear').disabled=paused||!plan.some(row=>row.length);
    $('guide').disabled=$('preview').disabled=paused;
    $('preview').innerHTML=icon(playing||preview?'pause':'play')+(playing?'일시정지':preview?'듣기 중지':'미리 듣기');
    $('preview').classList.toggle('active',preview);
    $('overlay').hidden=!paused;
    subhead.textContent=inCity?'녹음 테이프':'소리와 효과';
    tracks.forEach(({bars,limit},i)=>{
      const done=earned.has(i);
      channel[i].disabled=paused||!done||playing||preview;
      channel[i].querySelector('small').textContent=inCity?(done?'✓':'–'):plan[i].length+'/'+limit;
      pad[i].forEach((el,j)=>{
        const has=R.on(plan,i,j);
        el.disabled=paused||!planning;
        el.classList.toggle('placed',has);
        el.classList.toggle('suggest',planning&&!preview&&!has&&bars.includes(j)&&plan[i].length<limit);
        el.setAttribute('aria-pressed',String(has));
      });
    });
    const guide='<kbd>←</kbd> <kbd>→</kbd> 이동　<kbd>Shift</kbd> 살금살금　<kbd>E</kbd> 작업　<kbd>Esc</kbd> 정지';
    $('manual').innerHTML=inCity?'<kbd>M</kbd> 소리　<kbd>Esc</kbd> 조작법':guide;
    $('tip').textContent=inCity?(earned.size===4?'녹음 완료! 미술관으로 이동합니다.':'빛나는 장소 네 곳에서 녹음한 소리를 아래에서 다시 들을 수 있습니다.'):
      planning?($('go').disabled?'칸을 눌러 소리를 배치하세요. 열차와 시계탑은 필수입니다.   + 추천 위치':'한 칸은 4박입니다. 소리를 끌어 옮기거나 다시 눌러 빼세요.'):
      mode==='replay'?'범행 재생 중 · 성공한 동선과 음악을 그대로 재현합니다.':'경계가 100%가 되면 발각됩니다. 안전한 곳에서 다음 소리를 기다리세요.';
    if(matchMedia('(pointer:coarse)').matches)$('manual').textContent=inCity?'소리 네 개를 모두 눌러 악보 편집으로 넘어가세요.':'방향을 길게 눌러 이동 · 살금살금은 켜고 끄기 · 철문과 보석 앞에서 작업';
    lastBar=-1;updateDeck();
  }
  function updateDeck(){
    const bar=Math.floor(progressBeat/4)%8,city=mode==='collect',live=preview||running()&&!count;
    const enabled=live?bar:-2;
    if(lastBar!==enabled){
      lastBar=enabled;
      $('now').textContent=num(city?earned.size:bar+1);
      labels.forEach((el,j)=>el.classList.toggle('live',j===enabled));
      pad.forEach((cells,i)=>{
        cells.forEach((el,j)=>el.classList.toggle('live',j===enabled));
        channel[i].classList.toggle('sounding',live&&R.on(plan,i,bar));
      });
    }
    dots.forEach((el,i)=>el.classList.toggle('flash',city?i<earned.size:count?i===4-count:live&&i===Math.floor(progressBeat)%4));
    const head=$('playhead');
    head.style.display=live?'block':'none';
    if(live)head.style.left=(progressBeat%LOOP/LOOP*100)+'%';
    if(city){$('call').hidden=true;return}
    $('goal').textContent=mode==='plan'?'철문을 열고 달의 눈을 훔쳐 오른쪽 출구로 탈출하세요.':R.prompt(s,plan);
    const danger=Math.floor(s.danger*100)+'%';
    $('meter').querySelector('i').style.width=danger;
    $('meter').querySelector('b').textContent=danger;
    let msg='',tint='#ffdb95';
    const target=R.target(s);
    if(count)msg=count+'　첫 박부터 오른쪽으로 이동';
    else if(running()){
      if(s.exposed==='foot'||s.exposed==='light'){
        msg=s.exposed==='foot'?'발소리!  Shift로 조용히 걸으세요':'경비의 시선!  빛을 피하세요';tint='#ff977e';
      }else if(s.ttl>0)msg=s.message;
      else if(target!==-1&&R.on(plan,target,bar)){
        msg='E　'+tracks[target].effect;tint=tracks[target].color;
      }else if(!s.tick||progressBeat<1.65)msg='오른쪽으로 이동　→';
    }
    $('call').hidden=!msg;$('call').textContent=msg;$('call').style.setProperty('--lit',tint);
  }
  function release(){
    keys.clear();fingers.clear();tap=false;touchSlow=false;
    document.querySelector('[data-pad="slow"]').classList.remove('chosen');
    resetDrag();
  }
  function reset(){
    release();paused=false;preview=false;progressBeat=0;count=0;plannedAt=0;
    mixer.stop();s=R.blank();tape=[];
  }
  function arrange(){
    reset();mode='plan';sync();
  }
  function start(replay=false){
    if(!plan[1].length||!plan[2].length||replay&&!record)return;
    reset();mode=replay?'replay':'play';
    mixer.init();
    if(replay){
      plan=R.copyPlan(record.plan);
      mixer.start(plan);
    }else{
      count=4;startAt=performance.now()+4*BEAT*1000;mixer.cue('tick');
    }
    lastFrame=performance.now();sync();
  }
  function restart(){
    if(running())start();
    else{
      reset();earned.clear();mode='collect';plan=R.empty();
      tracks.forEach((t,i)=>{
        spot[i].innerHTML=icon(t.id)+t.name;spot[i].classList.remove('got');
        spot[i].setAttribute('aria-label',t.name+' 녹음');
      });
      sync();
    }
  }
  function beginPreview(){
    preview=true;mixer.start(plan);progressBeat=0;sync();
  }
  function endPreview(){
    mixer.stop();preview=false;progressBeat=0;sync();
  }
  $('preview').onclick=()=>running()?pause():preview?endPreview():beginPreview();
  $('guide').onclick=()=>{endPreview();plan=R.preset();sync()};
  $('clear').onclick=()=>{endPreview();plan=R.empty();sync()};
  $('go').onclick=()=>running()?arrange():start();
  $('restart').onclick=restart;
  $('info').onclick=()=>paused?resume():pause();
  $('mute').onclick=()=>{
    mixer.mute(!mixer.muted);mixer.init();
    const el=$('mute'),title=mixer.muted?'소리 켜기':'소리 끄기';
    el.innerHTML=icon(mixer.muted?'off':'volume');el.title=title+' (M)';el.setAttribute('aria-label',title);
  };
  function dialog(top,title,body,commands){
    paused=true;release();sync();
    const target=$('panel');
    target.innerHTML='<div class="eyebrow">'+top+'</div><h2>'+title+'</h2>'+body;
    const box=document.createElement('div');box.className='commands';
    commands.forEach(([id,title,run],i)=>{
      const el=document.createElement('button');
      el.id=id;el.textContent=title;
      if(!i)el.className='primary';
      el.onclick=run;box.append(el);
    });
    target.append(box);
  }
  function pause(){
    if(paused)return;
    mixer.stop();
    const body='<p>빛나는 네 곳에서 소리를 모아 <strong>여덟 마디</strong>에 놓으세요. 한 칸은 4박이고 음악은 반복됩니다.</p>'+
      '<p><strong>← → / A D</strong>로 이동하고, 유리 바닥에서는 <strong>Shift</strong>를 누르거나 비가 올 때 달리세요.<br>'+
      '열차가 지나갈 때 철문 앞에서, 시계탑 종이 울릴 때 보석 앞에서 <strong>E / Space</strong>를 누르세요.<br>'+
      '개가 짖는 동안 두 경비가 뒤를 돌아봅니다. 경계가 오르면 빛 밖에서 기다리세요.</p>'+
      '<p>첫 시도라면 <strong>예시 배치</strong>로 시작하세요. <strong>R</strong> 다시 시작　<strong>M</strong> 소리　<strong>Esc</strong> 닫기</p>';
    const controls=[['resume',running()?'계속하기':'닫기',resume]];
    if(running())controls.push(['redo','다시 시작',restart],['edit','악보 수정',arrange]);
    dialog('EIGHT BARS　/　HOW TO PLAY',running()?'일시정지':'잠입 방법',body,controls);
  }
  function resume(){
    if(!paused||s.won||s.failed)return;
    paused=false;lastFrame=performance.now();
    if(count)startAt=lastFrame+count*BEAT*1000;
    else if(running()||preview)mixer.start(plan,progressBeat);
    sync();
  }
  function finish(){
    const replay=mode==='replay',win=s.won;
    mixer.stop();mixer.cue(win?'escape':'caught');
    if(win&&!replay)record={plan:R.copyPlan(plan),tape:tape.slice()};
    const seconds=(s.tick/TPB*BEAT).toFixed(2),peak=Math.floor(s.peak*100);
    const challenge=plan[3].length?'다음 도전　개 짖는 소리를 빼고 빛이 다가올 때 달려보세요.':'개를 깨우지 않고 두 경비를 모두 따돌렸습니다.';
    const body=win?'<p>달의 눈을 훔쳐 미술관을 빠져나왔습니다.</p><p><strong>'+R.grade(s)+' 등급</strong>　'+seconds+'초　최고 경계 '+peak+'%　'+Math.ceil(progressBeat/LOOP)+'회차</p><p>'+challenge+'</p>':
      '<p>'+R.causes[s.exposed]+'</p><p><strong>'+num(Math.floor(progressBeat/4)%8+1)+'마디</strong>　'+(Math.floor(progressBeat)%4+1)+'박에서 발각</p>';
    const options=[['redo','같은 악보로 재시도',restart],['edit','악보 수정',arrange]];
    if(win)options.unshift(['watch','범행 다시 보기',()=>start(true)]);
    dialog(replay?'REPLAY　/　FIN':win?'JOB COMPLETE':'ALARM',replay?'재생 종료':win?(peak?'무사 탈출':'완벽한 탈출'):'경비에게 들켰다',body,options);
  }
  function step(){
    let cmd;
    if(mode==='play'){
      const right=keys.has('ArrowRight')||keys.has('KeyD')||fingers.has('right');
      const left=keys.has('ArrowLeft')||keys.has('KeyA')||fingers.has('left');
      const slow=keys.has('ShiftLeft')||keys.has('ShiftRight')||touchSlow;
      cmd=1+Number(right)-Number(left)+(slow?4:0)+(tap?8:0);
      tap=false;tape.push(cmd);
    }else cmd=record.tape[s.tick];
    R.advance(s,plan,(cmd&3)-1,!!(cmd&4),!!(cmd&8),(name,x)=>{
      if(name!=='escape'&&name!=='caught')mixer.cue(name,x);
    });
  }
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.code;
    if(k==='Space'&&e.target.matches('button:focus-visible,a:focus-visible')&&(!running()||paused))return;
    if(['ArrowLeft','ArrowRight','Space','KeyE'].includes(k))e.preventDefault();
    if(e.repeat)return;
    if(k==='KeyM')$('mute').click();
    else if(k==='KeyR')restart();
    else if(k==='Escape'||k==='KeyP')paused?resume():pause();
    else if(k==='Enter'&&!e.target.matches('button,a')){
      e.preventDefault();
      if(paused)$('panel').querySelector('button')?.click();
      else if(mode==='plan')$('go').click();
    }else if(!paused&&mode==='play'){
      keys.add(k);if(!count&&(k==='KeyE'||k==='Space'))tap=true;
    }else if(!paused&&mode==='plan'&&k==='Space')$('preview').click();
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  document.addEventListener('click',e=>{if(e.detail&&e.target.closest('button'))e.target.closest('button').blur()});
  for(const el of document.querySelectorAll('#pad button')){
    const fn=el.dataset.pad;
    el.onpointerdown=e=>{
      if(paused||mode!=='play')return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      if(fn==='tap')tap=!count;
      else if(fn==='slow'){touchSlow=!touchSlow;el.classList.toggle('chosen',touchSlow)}
      else fingers.add(fn);
    };
    el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>fingers.delete(fn);
  }
  function blur(){
    release();
    if(!paused&&(running()||preview))pause();
  }
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  function loop(now){
    if(!paused){
      if(running()&&now-lastFrame>1800)pause();
      else if(mode==='collect'&&plannedAt&&now>=plannedAt)arrange();
      else if(count){
        const next=Math.max(0,Math.ceil((startAt-now)/(BEAT*1000)));
        if(count!==next){
          count=next;
          if(count)mixer.cue('tick');
          else mixer.start(plan);
        }
      }else if(running()||preview){
        mixer.pump();
        progressBeat=mixer.beat();
        if(running()){
          const target=Math.floor(progressBeat*TPB);
          while(s.tick<target&&!s.won&&!s.failed)step();
          if(s.won||s.failed){progressBeat=s.tick/TPB;finish()}
        }
      }
      updateDeck();
      scene.draw(preview?'preview':count?'plan':mode,s,progressBeat,plan,now*.001);
    }
    lastFrame=now;
    requestAnimationFrame(loop);
  }
  window.eightState=()=>({mode,paused,count,preview,beat:progressBeat,s:{...s},plan:R.copyPlan(plan),
    collected:earned.size,replayTicks:record?.tape.length||0,grade:R.grade(s),muted:mixer.muted,
    audio:{state:mixer.ctx?.state||'offline',...mixer.stats,channels:mixer.stats.channels.slice()}});
  sync();requestAnimationFrame(loop);
})();
