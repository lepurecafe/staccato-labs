'use strict';

// Each face is a real, independently readable page. The reader pairs them on wide screens.
function leaf(label,style,section,note,content,id=''){
  return '<div class="leaf"'+(id?' id="'+id+'"':'')+'><div class="face '+style+'">'+
    '<div class="imprint"><b>'+section+'</b><span>'+note+'</span></div>'+
    '<div class="page-body">'+content+'</div><div class="folio" data-label="'+label+'"></div></div></div>';
}
function spread(id,chapter,left,right){
  return '<section class="sheet" id="'+id+'" data-chapter="'+chapter+'" aria-label="'+
    ({contents:'Contents',apps:'Apps',games:'Games',lab:'Lab notes','side-projects':'Side projects'}[id]||chapter)+'">'+
    '<div class="paper">'+left+right+'</div></section>';
}
function contentsSpread(){
  const indexRow=(id,title,tag='')=>'<a href="#'+id+'"><span>'+title+'</span>'+
    (tag?'<small>'+tag+'</small>':'')+'<i></i><b></b></a>';
  const entry=key=>indexRow('work-'+key,nameOf(portfolio[key]),portfolio[key].platform.split(' · ')[0]);
  const colorWord='<span class="dots" aria-hidden="true">'+
    Array.from('CONTENTS',c=>'<i>'+c+'</i>').join('')+'</span>';
  const appIndex='<div class="toc-opener"><h2>Contents</h2><span class="datebox">DECEMBER<br>2026 <b>01</b></span></div>'+
    '<div class="toc-list"><h3>Apps</h3>'+['visit','pitch','jul','air','talkie','saber'].map(entry).join('')+
    '<h3>Lab notes</h3>'+entry('form')+indexRow('work-chord','ChordFlow · iPhone Utilities')+
    indexRow('side-projects','Side projects',t('음악 · 센서 · 디자인','Sound · Motion · Design'))+
    indexRow('side-apps','Stillroom · BurgerLog')+'</div>'+
    '<a href="#work-visit" class="visitor"><img alt="Little Visit" src="'+art+'sunny.webp"></a>';
  const gameIndex='<div class="toc-stage">'+colorWord+'<a href="#games">'+
    '<img alt="RhythmTago" src="'+art+'yeonju-invitation.png"></a>'+
    '<strong>'+t('오늘은<br>어떤 게임을<br>해 볼까?','What shall<br>we play<br>today?')+'</strong></div>'+
    '<div class="toc-list"><h3>Games</h3>'+indexRow('burning',shortNotes.burning.title,t('덱빌딩','Deckbuilder'))+
    indexRow('games',nameOf(portfolio.rhythm),t('리듬 게임','Rhythm'))+entry('sky')+entry('fall')+
    '<h3>'+t('특별 부록','Supplement')+'</h3>'+indexRow('arcade','Arcade',t('웹 게임 다섯 편','Five games'))+
    indexRow('studio','Studio',t('연락처','Contact'))+'</div>';
  return spread('contents','contents',
    leaf(t('목차','Contents'),'toc-apps','Staccato Labs',t('12월호','December issue'),appIndex),
    leaf(t('게임 목차','Game index'),'toc-games','Contents','Vol. 01',gameIndex,'play-index'));
}

function plate(key){
  const p=portfolio[key],list=gallery(p),first=list[0],label=nameOf(p);
  const poster=p.poster?art+p.poster:first.movie?list.find(s=>!s.movie)?.src:first.src;
  const detail=t('자세히 보기','View project');
  const play=first.movie?'<button class="small-control" aria-label="'+label+' '+t('미리보기 정지','Pause preview')+'">'+icon('pause')+'</button>':'';
  const extra={air:'baby-laughing.png',talkie:'talkie-logo.png',pitch:'device-pair.png',sky:'maryam.png'}[key];
  const kicker='<div class="meta">'+p.platform+' &nbsp; / &nbsp; '+statusOf(p)+'</div>';
  const title='<h3><button data-open="'+key+'" aria-haspopup="dialog"><span>'+label+'</span></button></h3>';
  const media='<div class="plate"><button class="media-link" data-open="'+key+'" aria-label="'+label+' · '+detail+'" aria-haspopup="dialog">'+
    '<img class="poster" src="'+poster+'" alt="" loading="lazy">'+
    (extra?'<img class="extra" loading="lazy" alt="" src="'+art+extra+'">':'')+
    '</button>'+play+'</div>';
  const link=siteLink(p)||'<button class="site" data-open="'+key+'">'+detail+icon('east')+'</button>';
  const copy='<div class="copy"><div class="caption"><p>'+local(p.tagline)+'</p>'+link+'</div>'+credits(p)+'</div>';
  const filmLink=first.movie?'<button class="reel" data-open="'+key+'" aria-haspopup="dialog">'+icon('play')+first.label+'</button>':'';
  const more={
    visit:[2,3,4],pitch:[2,3,4],jul:[2,3],air:[2,3],talkie:[2,3],saber:[2,3],
    tools:[2,3],chord:[2,3],sky:[1,2,3],fall:[1,2]
  }[key];
  const strip=more?'<div class="proofs">'+more.map(i=>detailShot(key,i)).join('')+'</div>':'';
  const cameo=key==='visit'?'<img class="cameo" alt="" src="'+art+'sunny.webp" loading="lazy">':'';
  const top='<div class="byline">'+kicker+filmLink+'</div>';
  return '<article class="piece '+key+'" id="work-'+key+'">'+top+title+media+copy+strip+cameo+'</article>';
}
// The gallery and the editorial crops always point at the same localized files.
function detailShot(key,i){
  const p=portfolio[key],shot=gallery(p)[i];
  const src=shot.movie?art+'lighthouse-harbor.jpg':shot.src;
  return '<button data-open="'+key+'" data-shot="'+i+'" aria-haspopup="dialog" aria-label="'+nameOf(p)+' · '+shot.label+'">'+
    '<img src="'+src+'" loading="lazy" alt="">'+(shot.movie?'<span>'+icon('play')+' '+shot.label+'</span>':'')+'</button>';
}
function worksSpreads(){
  const app=(page,key,note)=>{
    const number='<em>'+pad(page-3)+'</em>';
    const accents={
      air:'<div aria-hidden="true" class="laugh">'+icon('star')+icon('star')+'</div>'
    };
    return leaf(nameOf(portfolio[key]),'product page-'+key,'Apps '+number,note,plate(key)+(accents[key]||''));
  };
  const desktop=spread('apps','apps',
    app(4,'visit',t('쉬는 시간','Time for a break')),app(5,'pitch',t('발표 직전','Before the talk')));
  const studio=spread('everyday','apps',
    app(6,'jul',t('읽고 쓰기','Read & write')),app(7,'air',t('손끝 놀이','In motion')));
  const duo=spread('together','apps',
    app(8,'talkie',t('목소리와 쉼표','Voice & pause')),app(9,'saber',t('소리와 진동','Sound & haptics')));
  const lab=spread('lab','apps',
    leaf('Lab notes','lab-film','Lab notes <em>01</em>','Mac','<h2>Lab notes</h2>'+plate('form')),
    leaf('Lab notes','lab-sketch','Lab notes <em>02</em>','iPhone',plate('chord')+plate('tools')));
  return desktop+studio+duo+lab;
}

// Six short pieces. The two photo essays use the regular gallery without a video preview.
function sideProjects(){
  function note(key,number,artwork,action=''){
    const p=shortNotes[key]||portfolio[key];
    return '<article id="'+key+'" class="note">'+artwork+
      '<div class="note-copy"><h3><em>'+pad(number)+'</em> '+(local(p.heading)||nameOf(p))+'</h3>'+
      '<p>'+local(p.tagline)+'</p>'+action+'</div></article>';
  }
  function essay(key,number,caption){
    const p=portfolio[key];
    const open=' data-open="'+key+'" aria-haspopup="dialog"';
    const photo='<button class="print-photo"'+open+' aria-label="'+nameOf(p)+' · '+caption+'">'+
      '<img loading="lazy" src="'+assets+p.files[0]+'" alt=""></button>';
    return note(key,number,photo,'<button class="site"'+open+'>'+caption+icon('east')+'</button>');
  }
  const photo=key=>'<img class="note-art" loading="lazy" src="'+assets+'notes/'+shortNotes[key].file+'" alt="">';
  const axes='<div class="axes" aria-hidden="true"><span>Roll</span><span>Pitch</span><span>Yaw</span></div>';
  const left='<h2>Side projects'+icon('flower')+'</h2>'+
    essay('audio',1,t('악기와 이펙트 9종','Nine music tools'))+
    note('sensor',2,axes)+essay('design',3,t('연구 시안 보기','See design studies'));
  const right=note('stillroom',4,photo('stillroom'),siteLink(shortNotes.stillroom))+
    note('burgerlog',5,photo('burgerlog'))+note('burning',6,photo('burning'));
  return spread('side-projects','apps',
    leaf('Side projects','notes notes-lab','Side projects <em>01–03</em>',t('음악 · 센서 · 디자인','Sound · Motion · Design'),left,'side-lab'),
    leaf('Side projects','notes notes-pocket','Side projects <em>04–06</em>',t('앱과 게임','Apps & games'),right,'side-apps'));
}

function gameSpreads(){
  const sideA='<h2 class="feature-type">Rhythm<span class="sr">Tago!</span></h2>'+plate('rhythm');
  const sideB='<div class="feature-type" aria-hidden="true">Tago!</div>'+
    '<div class="stage-contact"><button class="jump-cut" data-open="rhythm" aria-haspopup="dialog" aria-label="'+t('리듬타고 공식 트레일러','RhythmTago trailer')+'"><img loading="lazy" alt="" src="'+art+'yeonju-jump.png"></button>'+
    '<div class="stages">'+detailShot('rhythm',1)+detailShot('rhythm',2)+detailShot('rhythm',3)+'</div>'+
    '<div class="stage-copy"><b>'+t('듣고, 기억하고, 따라 쳐요!','Hear it, remember it, play it!')+'</b>'+
    '<p>'+t('악기들이 먼저 한 소절을 들려줘요. 내 차례가 오면 같은 박자로 연주해 보세요.','The band plays a phrase. When it’s your turn, play the same rhythm back.')+'</p></div></div>';
  return spread('games','games',
    leaf(nameOf(portfolio.rhythm),'page-rhythm','Games <em>01</em>',t('게임 특집','Game feature'),sideA),
    leaf(t('무대 사진','On stage'),'page-band','RhythmTago',t('무대 사진','On stage'),sideB,'on-stage'))+
    spread('heights','games',
      leaf(nameOf(portfolio.sky),'product page-sky','Games <em>02</em>',t('협동 건설','Co-op building'),plate('sky')),
      leaf(nameOf(portfolio.fall),'product page-fall','Games <em>03</em>',t('3D 플랫포머','3D platformer'),plate('fall')));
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
