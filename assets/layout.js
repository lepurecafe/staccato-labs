'use strict';

// Each face is a real, independently readable page. The reader pairs them on wide screens.
function leaf(label,style,section,note,content,id=''){
  return '<div class="leaf"'+(id?' id="'+id+'"':'')+'><div class="face '+style+'">'+
    '<div class="imprint"><b>'+section+'</b><span>'+note+'</span></div>'+
    '<div class="print-area"><div class="page-body">'+content+'</div></div><div class="folio" data-label="'+label+'"></div></div></div>';
}
function spread(id,chapter,left,right){
  return '<section class="sheet" id="'+id+'" data-chapter="'+chapter+'" aria-label="'+
    ({contents:'Contents',apps:'Apps',games:'Games',lab:'Apps','side-projects':'Side projects'}[id]||chapter)+'">'+
    '<div class="paper">'+left+right+'</div></section>';
}
function contentsSpread(){
  const row=(id,title,tag='')=>`<a href="#${id}"><span>${title}</span>${tag?'<small>'+tag+'</small>':''}<i></i><b></b></a>`;
  const entry=k=>row('work-'+k,nameOf(portfolio[k]),portfolio[k].platform.split(' · ')[0]);
  const dots=Array.from('CONTENTS',c=>'<i>'+c+'</i>').join('');
  const apps=`<div class="toc-opener"><h2>Contents</h2><span class="datebox">DECEMBER<br>2026 <b>01</b></span></div>
    <div class="toc-list"><h3>Apps</h3>${['visit','jul','pitch','air','talkie','chord','tools','stillroom','burgerlog','saber','c3'].map(entry).join('')}</div>
    <a href="#work-visit" class="visitor"><img alt="Little Visit" src="${art}sunny.webp"></a>`;
  const rest=`<div class="toc-stage"><span class="dots" aria-hidden="true">${dots}</span><a href="#games"><img alt="RhythmTago" src="${art}yeonju-invitation.png"></a>
    <strong>${t('오늘은<br>어떤 게임을<br>해 볼까?','What shall<br>we play<br>today?')}</strong></div>
    <div class="toc-list"><h3>Side projects</h3>
      ${entry('form')}${row('audio',nameOf(portfolio.audio),'Mac')}${row('sensor','AirPods Max Motion')}${row('design',nameOf(portfolio.design))}
      <h3>Games</h3>${['rhythm','sky','burning','fall'].map(entry).join('')}
      <h3>${t('특별 부록','Supplement')}</h3>${row('arcade','Arcade',t('웹 게임 다섯 편','Five games'))}${row('studio','Studio',t('연락처','Contact'))}</div>`;
  return spread('contents','contents',leaf(t('목차','Contents'),'toc-apps','Staccato Labs',t('12월호','December issue'),apps),
    leaf('Contents','toc-games','Contents','Vol. 01',rest,'play-index'));
}

function opener(key,i){
  return `data-open="${key}" data-shot="${i}" aria-haspopup="dialog"`;
}
function cut(key,i,caption='',cls=''){
  const s=gallery(portfolio[key])[i];
  const label=caption===true?s.label:caption;
  return `<button class="cut ${cls}" ${opener(key,i)} aria-label="${nameOf(portfolio[key])} · ${s.label}">
    <img loading="lazy" alt="" src="${s.movie?s.poster:s.src}">${label?'<span>'+(s.movie?icon('play')+' ':'')+label+'</span>':''}</button>`;
}
function strip(key,ids,labels=[],cls=''){
  return `<div class="prints ${cls}">${ids.map((n,i)=>cut(key,n,labels===true?true:labels[i])).join('')}</div>`;
}
function player(key,i=0,ratio='16/9',preview=''){
  const s=gallery(portfolio[key])[i];
  return `<div class="plate" data-player="${key}-${i}" data-preview="${preview}" style="--ratio:${ratio}">
    <button class="media-link" ${opener(key,i)} aria-label="${nameOf(portfolio[key])} · ${s.label}"><img class="poster" loading="lazy" src="${s.poster}" alt=""></button>
    <button class="small-control">${icon('pause')}</button></div>`;
}
function headline(key){
  const p=portfolio[key],first=gallery(p)[0];
  return `<div class="byline"><span class="meta">${p.platform}   /   ${statusOf(p)}</span>
    <button class="reel" ${opener(key,0)}>${first.movie?icon('play')+' '+first.label:t('크게 보기','View gallery')+' '+icon('out')}</button></div>
    <h3><button ${opener(key,0)}><span>${nameOf(p)}</span></button></h3>`;
}
function caption(key){
  const p=portfolio[key];
  const link=siteLink(p)||`<button class="site" ${opener(key,0)}>${t('자세히 보기','View project')}${icon('east')}</button>`;
  return `<div class="copy"><div class="caption"><p>${local(p.tagline)}</p>${link}</div>${credits(p)}</div>`;
}
const para=copy=>`<p class="intro">${copy}</p>`;
function article(key,body,id='work-'+key){
  return `<article id="${id}" class="piece story-${key} ${key==='rhythm'?'rhythm':''}">${body}</article>`;
}
function app(key,no,subject,body,opts={}){
  return leaf(nameOf(portfolio[key]),'journal page-'+key,'Apps <em>'+pad(no)+'</em>',subject,
    article(key,headline(key)+body+(opts.tail||'')+caption(key)),opts.anchor);
}

// The first panel is fully legible without opening the dialog. The same
// source is used in print, in the inline sequence and in the large viewer.
function panels(key,ids,layout='landscape'){
  const shots=gallery(portfolio[key]);
  return `<div class="panels ${layout}" data-sequence="${key}">
    <div class="frames">${ids.map((n,i)=>`<div class="frame" ${i?'hidden':''}>${cut(key,n)}</div>`).join('')}</div>
    <div class="frame-bar"><button data-step="-1" aria-label="${t('이전 화면','Previous screen')}">${icon('east')}</button>
      <span aria-live="polite"><b>${shots[ids[0]].label}</b> <small>01 / ${pad(ids.length)}</small></span>
      <button data-step="1" aria-label="${t('다음 화면','Next screen')}">${icon('east')}</button></div>
    </div>`;
}
function pitchFeature(){
  const intro=`<div class="pitch-walk">${player('pitch',0,'624/1356')}
    <div><h4>${t('발표는 계속, <br>시간은 손목으로','Eyes on the room. <br>Time on your wrist.')}</h4>
    ${para(t('발표 시간을 정하고 시작을 누르세요. 중간에 한 번, 마무리할 때 한 번. 정해 둔 순간에 Apple Watch가 손목을 두드립니다.','Set the length of your talk. Choose a cue halfway through and another near the end. Apple Watch taps your wrist at each checkpoint.'))}</div></div>`;
  const pair=(a,b)=>strip('pitch',[a,b],[],'store-pair');
  const second=`<h3 class="feature-heading">${t('남은 시간을 읽는 법','Reading the clock')}</h3>
    <div class="pitch-walk">${cut('pitch',2)}<div><h4>${t('숫자 대신, <br>짧아지는 선','Follow the line')}</h4>
    ${para(t('남은 시간이 줄면 테두리의 선도 짧아집니다. iPhone과 시계에서 같은 흐름을 읽을 수 있어요.','The line around the display shrinks as time passes. A glance at either device tells you how much is left.'))}</div></div>
    ${para(t('숫자를 감추거나, 내게 더 잘 보이는 디자인을 골라 보세요.','Hide the digits or choose the display you can read most easily.'))}
    ${pair(3,4)}<button class="site" ${opener('pitch',6)}>${t('크리스마스 리본 테마 보기','See Christmas Ribbon')} ${icon('east')}</button>`;
  return spread('pitch-feature','apps',
    app('pitch',3,'iPhone × Apple Watch',intro+para(t('소리를 끈 채로도 필요한 순간만 골라 진동을 받을 수 있습니다.','Choose exactly when to feel a cue, even in a silent room.'))+pair(1,5)),
    leaf('PitchVibe','journal pitch-studio','PitchVibe <em>02</em>',t('표시 방식','Display modes'),second,'pitch-studio'));
}
function macStory(key,ids,copy){
  return '<div class="mac-intro">'+player(key,0,key==='visit'?'16/9':'1248/780')+para(copy)+'</div>'+panels(key,ids)+
    (key==='visit'?`<button class="reel" ${opener(key,1)}>${icon('play')} ${t('앱에서 동물과 노는 모습 보기','Watch the app demo')}</button>`:'');
}
function phoneStory(key,ids,heading,copy,extra,ratio='624/1356'){
  return `<div class="phone-story">${player(key,0,ratio)}${panels(key,ids,'twins')}
    <div><img loading="lazy" class="mascot" src="${art+extra}" alt=""><h4>${heading}</h4>${para(copy)}</div></div>`;
}
function lessonStory(){
  return `<div id="lesson"><div class="lesson-print">${cut('chord',0)}</div>
    <div class="lesson-copy"><div class="lesson-nav"><button data-lesson="-1" aria-label="${t('이전 단계','Previous step')}">${icon('east')}</button>
    <b id="lesson-page">01 / 07</b><button data-lesson="1" aria-label="${t('다음 단계','Next step')}">${icon('east')}</button></div>
    <div aria-live="polite"><h4 id="lesson-title"></h4><p class="intro" id="lesson-text"></p></div>
    <button id="listen-step" class="listen"></button>
    <div id="chord-bars"></div><audio id="phrase" preload="none"></audio></div></div>
    <div class="lesson-index">${lesson.map(([, ,ko,en],i)=>`<button data-stage="${i}"><i>${pad(i+1)}</i> ${t(ko,en)}</button>`).join('')}</div>
    <div class="lesson-more"><button class="site" ${opener('chord',7)}>${t('코드 편집기','Editor')} ${icon('out')}</button>
    <button class="site" ${opener('chord',8)}>${t('성부 듣기 화면','Listening view')} ${icon('out')}</button></div>`;
}
function worksSpreads(){
  const desktop=spread('apps','apps',
    app('visit',1,t('쉬는 시간','Time for a break'),macStory('visit',[2,3,4,5,6],t('고양이 마일로가 문서 위를 걷고, 강아지 써니가 표 위에 자리를 잡습니다. 잠깐 손을 멈추고 쓰다듬어 주세요.','Milo wanders across a document. Sunny settles on a spreadsheet. Pause for a moment and give them a pat.'))),
    app('jul',2,t('읽고 쓰기','Read & write'),macStory('jul',[3,4,5,1,2],t('읽던 문장을 누르면 바로 편집할 수 있습니다. 탭으로 여러 문서를 열고 작성한 글과 마크다운 원문을 오가세요.','Click a sentence to start editing. Keep documents in tabs and switch between your text and Markdown source.'))));
  const everyday=spread('everyday','apps',
    app('air',4,t('공중에 뜬 시간','Airtime'),phoneStory('air',[1,2,3],t('살짝 던지고, <br>다시 받기','Toss and catch'),t('iPhone을 공중으로 살짝 던졌다가 다시 받으면, 떠 있던 시간이 쌓입니다. 첫 목표는 0.5초. 높이 던질 필요 없이 짧게 여러 번 나눠 채울 수 있어요.','Gently toss the iPhone into the air and catch it. Each brief moment in the air adds up toward the first half-second goal. Keep each toss low.'),'baby-laughing.png')),
    app('talkie',5,t('목소리와 쉼표','Voice & pause'),phoneStory('talkie',[1,2,3,4,5],t('한 박자 쉬면','A moment of silence'),t('혼자 걷는 길에 대화를 골라 보세요. 내 말이 끝나면 녹음된 다음 목소리가 이어집니다.','Pick a conversation for your walk. When you pause, a recorded voice takes the next turn.'),'talkie-logo.png')));
  const composing=spread('lab','apps',
    app('chord',6,t('첫 작곡 수업','First progression'),lessonStory()),
    app('tools',7,t('하나의 프로젝트, 세 앱','One project, three apps'),
      player('tools',0,'4/3')+`<div class="tool-keys">${trio.map(([,name,k,e,ko,en],i)=>
        `<button ${opener('tools',i+1)}><b>${icon('play')} ${name}</b><span>${t(k,e)} · ${t(ko,en)}</span></button>`).join('')}</div>`+
      panels('tools',[4,5])));
  const pocket=spread('side-apps','apps',
    ...['stillroom','burgerlog'].map((key,i)=>{
      const p=portfolio[key];
      return app(key,8+i,i?t('함께 쓰는 가계부','Shared expenses'):t('빛과 그림자','Light & shadow'),
        panels(key,[0,1,2,3],'twins')+para(local(p.description))+`<small>${local(p.credit)}</small>`,{anchor:key});
    }));
  const together=spread('together','apps',
    app('saber',10,t('소리와 진동','Sound & haptics'),
      phoneStory('saber',[2,3,4],t('두 사람의 결투','A duel for two'),t('두 대의 iPhone을 연결하고 휘둘러 보세요. 두 칼이 만나면 소리와 진동이 울립니다.','Connect two iPhones and swing. When the sabers meet, you hear and feel the clash.'),'nearby-players.png','9/16')+
      `<button class="reel" ${opener('saber',1)}>${icon('play')} ${t('손잡이 바꾸기','Change handles')}</button>`),
    app('c3',11,'Apple Developer Academy · C3',player('c3')+para(local(portfolio.c3.description))+panels('c3',[2,4,3,1])));
  return desktop+pitchFeature()+everyday+composing+pocket+together;
}

function sideProjects(){
  const studies=`<article class="piece" id="form-compare">
    <div class="byline"><span class="meta">Mac / 0.15</span><button class="listen" id="funk-audio"></button></div>
    <h3 class="feature-heading" id="work-form">FormLab</h3>
    ${player('form',1)}
    <div class="caption"><b id="study-title" aria-live="polite">${gallery(portfolio.form)[1].label}</b><b>0:08</b></div>
    <div class="prints form-keys">${forms.map(([file,k,e],i)=>`<button class="cut" data-form="${i+1}" aria-pressed="${!i}"><img loading="lazy" src="${issue9}form/${file}.jpg" alt=""><span>${t(k,e)}</span></button>`).join('')}</div>
    ${para(t('기타와 드럼이 같은 리듬을 반복합니다. 조형을 바꿔가며 같은 박자에 협곡의 벽과 홍채의 날개가 어떻게 움직이는지 비교해 보세요.','Listen to the guitar and drums loop. Switch shapes to see how the walls of Gorge and the blades of Iris move to the same beat.'))}</article>`;
  const form=`<article class="piece"><h3 class="feature-heading">Glass Relay</h3>
    ${player('form',0,'16/9','assets/issue8/form/intro.mp4')}
    <button class="reel" ${opener('form',0)}>${icon('play')} ${t('전곡 감상','Full track')} · 2:27</button>
    <div class="score-note">${cut('form',6)}<div><h4>${t('소리의 움직임','Scoring motion')}</h4>
      ${para(t('저음에서 선율로 주인공이 바뀌면 조각의 다른 부분이 움직입니다.','As the lead passes from bass to melody, a different part of the sculpture moves.'))}</div></div>
    <button class="site" ${opener('form',7)}>${t('〈교창〉 다섯 편 감상','Watch Antiphon · Five studies')} ${icon('east')}</button></article>`;

  const audio=article('audio',`<h3>${nameOf(portfolio.audio)}</h3>
    <div class="audio-intro">${cut('audio',0)}<div><h4>Reverb 01S</h4>${para(t('악기를 연주하는 동안 잔향은 뒤로 물러납니다. 음을 멈추면 〈여운〉이 빈자리를 채웁니다.','The reverb recedes as you play. When the note ends, the tail fills the space.'))}</div></div>
    ${panels('audio',[3,1,4,2])}
    ${para(t('〈파문〉은 소리를 반복하고 〈맥박〉은 짧은 구간을 리듬으로 만듭니다. 〈압력〉과 〈요동〉으로 강약과 음색을 다듬습니다.','Delay 01S echoes a note. Repeat 01 turns a fragment into a rhythm. Dynamics 01 and Modulation 01 shape the attack and tone.'))}
    <button class="site" ${opener('audio',0)}>${t('악기와 이펙트 9종','Nine music tools')}${icon('east')}</button>`,'audio');
  const research=`<article class="piece note" id="sensor"><h3>AirPods Max<br>Motion</h3>
    <img class="airpods" src="${issue9}airpods/lineup.jpg" width="980" height="552" alt="AirPods Max 2" loading="lazy">
    <div class="byline">${ext('https://github.com/lepurecafe/AirPodsMaxSensorLogger','GitHub')}
      ${ext('https://www.apple.com/newsroom/2026/03/apple-introduces-airpods-max-2-powered-by-h2/',t('사진 제공 · Apple','Photo · Apple'))}</div>
    ${para(t('헤드폰에서 읽은 머리의 각도와 회전 속도를 iPhone에 기록하고 한 세션씩 Mac으로 옮깁니다. 아래에서 세 축의 차이를 살펴보세요.','An iPhone records head angle and rotation speed from headphone sensors for review on Mac. Explore the three axes below.'))}

    <div class="motion-demo"><div id="head-motion" data-direction="Roll" aria-hidden="true"><i></i></div>
    <div><div class="axis-keys">${[['Roll','귀를 어깨 쪽으로 기울이기','Tilt toward one shoulder'],['Pitch','위아래로 고개 끄덕이기','Nod up and down'],['Yaw','좌우로 고개 돌리기','Turn left and right']].map(([axis,k,e],i)=>`<button data-axis="${axis}" aria-pressed="${!i}" data-caption="${t(k,e)}">${axis}</button>`).join('')}</div>
      <p id="axis-caption" aria-live="polite">${t('귀를 어깨 쪽으로 기울이기','Tilt toward one shoulder')}</p><small>${t('동작 설명도','Motion diagram')}</small></div></div></article>`;
  const brand=`<article class="piece" id="design"><h3>${nameOf(portfolio.design)}</h3>
    <div><h4>La Poste</h4>${para(t('우체국의 노란색은 어디에서 눈에 띄어야 할까요? 노랑은 다음 행동에, 파랑은 길을 찾는 메뉴에 썼습니다.','Where should postal yellow stand out? Yellow calls attention to an action, while blue keeps navigation in view.'))}</div>
    ${panels('design',[0,1])}
    <div><h4>1990s BMW</h4>${para(t('1990년대 BMW 계기판과 기술 문서의 활자를 연구해 가상의 전기차 1M Electric의 웹사이트와 인쇄물에 적용했습니다.','We used 1990s BMW gauges and technical manuals as references for a website and brochure for the fictional 1M Electric.'))}</div>
    ${panels('design',[4,2,3,5])}
    <small>${local(portfolio.design.credit)}</small></article>`;
  const apple=`<article class="piece" id="apple-eras"><h3>${t('세 시대의 Apple','Three eras of Apple')}</h3>
    ${para(t('광택과 그림자로 버튼에 깊이를 주던 시절부터 색과 글자만으로 기능을 구분하는 화면까지. 시대별로 색상표와 버튼, 탐색 방식을 다시 만들었습니다.','From glossy buttons to controls distinguished by type and color, we rebuilt palettes, buttons and navigation from three eras.'))}
    ${panels('design',[6,7,8])}
    <div><h4>${t('형태와 패턴','Shape and pattern')}</h4>${para(t('전통 문양과 오방색, 미드센추리의 기하학, 람스의 격자, 픽셀 아트를 비교합니다.','Compare traditional Korean motifs, mid-century geometry, Rams-inspired grids and pixel art.'))}</div>
    ${panels('design',[9,10,11,12])}</article>`;
  return spread('side-projects','side-projects',
    leaf('FormLab','journal form-lead','Side projects <em>01</em>','FormLab · Funk',studies,'side-lab'),
    leaf('FormLab','journal form-studies','FormLab <em>02</em>',t('영상 감상실','Screening room'),form,'antiphon'))+
    spread('studies','side-projects',
      leaf(nameOf(portfolio.audio),'journal instruments','Side projects <em>02</em>','Mac · Audio',audio),
      leaf('AirPods Max','journal research','Side projects <em>03</em>',t('동작 센서','Motion sensors'),research))+
    spread('design-lab','side-projects',
      leaf(nameOf(portfolio.design),'journal design-print','Side projects <em>04</em>','Design systems',brand),
      leaf('Apple','journal design-eras','Design systems <em>02</em>',t('색상과 인터페이스','Color & interfaces'),apple));
}


function skyFeature(){
  const left=article('sky',headline('sky')+player('sky',0,'16/9','assets/issue8/sky/preview.mp4')+
    para(t('지상에서 동료가 두레박에 자재를 싣습니다. 탑 위에서 벽돌 두 개와 판재 한 장을 맞춰 계단을 한 단 더 놓습니다.','One builder fills the bucket below. High above, a teammate fits two bricks and a plank into the next step.'))+
    strip('sky',[6,7,8,9,10],true)+caption('sky'));
  const right=`<h3 class="feature-heading">${t('탑을 짓는 여섯 사람','Six builders')}</h3>
    <div class="prints crew">${builders.map(([,k,e,r,s],i)=>cut('sky',i+11,t(k,e)+'<small>'+t(r,s)+'</small>')).join('')}</div>
    <div class="cinema"><h4>Skyward Cinema</h4><small>${t('홍보 영상과 게임 장면','Films & gameplay')}</small></div>
    <div class="films">${[3,4,5,1,2].map(i=>{const s=gallery(portfolio.sky)[i];return cut('sky',i,s.label+' <i>'+s.duration+'</i>')}).join('')}</div>
    <small>${local(portfolio.sky.credit)}</small>`;
  return spread('heights','games',leaf(nameOf(portfolio.sky),'journal sky-world','Games <em>02</em>',t('협동 건설','Co-op building'),left),
    leaf('Skyward Cinema','journal sky-crew','Skyward Tower <em>02</em>',t('건축가와 단편 영화','Builders and films'),right,'sky-cinema'));
}
function gameSpreads(){
  const sideA='<h2 class="feature-type">Rhythm<span class="sr">Tago!</span></h2>'+article('rhythm',headline('rhythm')+player('rhythm',0,'16/9',art+'rhythm-preview.mp4')+caption('rhythm'));
  const sideB=`<div class="feature-type" aria-hidden="true">Tago!</div>
    <div class="stage-contact"><button class="jump-cut" ${opener('rhythm',0)} aria-label="${t('리듬타고 공식 트레일러','RhythmTago trailer')}"><img loading="lazy" alt="" src="${art}yeonju-jump.png"></button>
    <div class="stages">${[1,2,3].map(i=>cut('rhythm',i)).join('')}</div>
    <div class="stage-copy"><b>${t('듣고, 기억하고, 따라 쳐요!','Hear it, remember it, play it!')}</b>
    <p>${t('악기들이 먼저 한 소절을 들려줘요. 내 차례가 오면 같은 박자로 연주해 보세요.','The band plays a phrase. When it’s your turn, play the same rhythm back.')}</p></div></div>`;
  return spread('games','games',
    leaf(nameOf(portfolio.rhythm),'page-rhythm','Games <em>01</em>',t('게임 특집','Game feature'),sideA),
    leaf(t('무대 사진','On stage'),'page-band','RhythmTago',t('무대 사진','On stage'),sideB,'on-stage'))+
    skyFeature()+
    spread('adventures','games',
      leaf('Burning Academy','journal academy','Games <em>03</em>',t('덱빌딩 로그라이크','Deckbuilding roguelike'),
        article('burning',headline('burning')+strip('burning',[0,1,2,3],true)+para(local(portfolio.burning.description))+caption('burning')),'burning'),
      leaf(nameOf(portfolio.fall),'journal page-fall','Games <em>04</em>',t('3D 플랫포머','3D platformer'),
        article('fall',headline('fall')+cut('fall',0,false,'lead-photo')+strip('fall',[1,2],true)+para(local(portfolio.fall.description))+caption('fall'))));
}


function folios(){
  // Derive all folios and cross-references from the final order, including the back cover.
  const rows=$$('.folio');
  const labels=[t('표지','Cover'),...rows.map(row=>row.dataset.label),'Studio'];
  $('#studio').dataset.page=labels.length;
  $('#studio .headline span').textContent=pad(labels.length);
  rows.forEach((row,i)=>{
    const n=i+2,paired=row.closest('.paired .leaf:last-child');
    row.dataset.page=n;
    row.innerHTML='<button data-turn="-1" aria-label="'+t('이전 장','Previous page')+'">'+icon('east')+
      '<span>'+labels[paired?n-3:n-2]+'</span></button><a href="#contents" aria-label="'+t('목차','Contents')+'">'+
      icon('flower')+' <b>'+(paired?'<span class="paired-first">'+pad(n-1)+'–</span>':'')+pad(n)+'</b></a><button data-turn="1" aria-label="'+t('다음 장','Next page')+'">'+
      '<span>'+labels[n]+'</span>'+icon('east')+'</button>';
  });
  for(const a of $$('.toc-list a')){
    const target=document.getElementById(a.hash.slice(1)).closest('.leaf,.sheet');
    a.querySelector('b').textContent=pad(target.dataset.page||target.querySelector('.folio').dataset.page);
  }
}
function issuePages(){
  $('#inside').innerHTML=contentsSpread()+worksSpreads()+sideProjects()+gameSpreads();
  folios();
}
