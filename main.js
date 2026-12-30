'use strict';
const $ = selector=>document.querySelector(selector);
const $$ = selector=>[...document.querySelectorAll(selector)];
const icon = id=>'<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const pad = i=>String(i).padStart(2,'0');
const assets = 'assets/apps/', art='assets/editorial/';
const modal=$('#project'), cover=$('#cover');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ui={lang:'ko',cover:0,game:0,item:null,slide:0,moving:!reduced.matches&&!navigator.connection?.saveData};
const local = value=>Array.isArray(value)?value[ui.lang==='en'?1:0]:value;
const t=(ko,en)=>local([ko,en]);
const nameOf=p=>local(p.display)||p.title;
const statusOf=p=>p.store?'App Store':p.upcoming?t('출시 예정','Coming soon'):local(p.stage)||t('제작 중','In the lab');
const ext=(href,title,cls='site')=>'<a class="'+cls+'" href="'+href+'" target="_blank" rel="noopener noreferrer">'+title+icon('out')+'</a>';
const siteLink=p=>p.site?ext(local(p.site),t('공식 사이트','Website')):'';
const credits=p=>p.team?'<span class="team"><b>'+t('함께 만든 사람들','With')+'</b>'+p.team.join(' · ')+'</span>':'';
function gallery(p){
  const folder=p.koreanOnly?'ko/':t('ko/','en-US/');
  const photos=p.art?p.art.map(n=>art+n):p.files?p.files.map(n=>assets+n):p.localizedFiles?
    p.localizedFiles.map(n=>assets+folder+n):Array.from({length:p.screens},(_,i)=>assets+folder+p.store+'-'+(i+1)+'.jpg');
  const list=[];
  if(p.promo)list.push({src:art+local(p.promo),label:local(p.promoLabel||film),movie:true,wide:p!==portfolio.saber});
  if(p.gameplay)list.push({src:art+p.gameplay,label:t('공식 사이트 플레이 영상','Gameplay film'),movie:true,wide:true});
  if(p.video)list.push({src:assets+local(p.video),label:local(p.videoLabel),movie:true,wide:p.platform==='Mac'});
  return list.concat(photos.map((src,i)=>({src,label:local(p.labels?.[i])||t('App Store 화면','App Store screenshot'),wide:p.platform==='Mac'||p.wide===true})));
}

// The studio's paired video stores the original colour and its matching alpha in one frame.
// Limit the viewport to Milo's seated pose. No deformation or frame interpolation.
function matteRenderer(canvas){
  const gl=canvas.getContext('webgl',{premultipliedAlpha:false,alpha:true,antialias:false,preserveDrawingBuffer:true});
  if(!gl){
    // Keep the same alpha mask on systems with hardware acceleration disabled.
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const mask=document.createElement('canvas');
    const w=mask.width=canvas.width=720,h=mask.height=canvas.height=550;
    const m=mask.getContext('2d',{willReadFrequently:true});
    return v=>{
      ctx.drawImage(v,384,152,1152,880,0,0,w,h);
      m.drawImage(v,384,1232,1152,880,0,0,w,h);
      const pixels=ctx.getImageData(0,0,w,h),alpha=m.getImageData(0,0,w,h).data;
      for(let i=0;i<alpha.length;i+=4)pixels.data[i+3]=alpha[i];
      ctx.putImageData(pixels,0,0);
    };
  }
  const shader=gl.createProgram();
  const code=[
    [gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){uv=vec2(.5+.3*pos.x,(592.-440.*pos.y)/2160.);gl_Position=vec4(pos,0.,1.);}'],
    [gl.FRAGMENT_SHADER,'precision highp float; varying vec2 uv; uniform sampler2D shot; void main(){float a=texture2D(shot,uv+vec2(0.,.5)).r;gl_FragColor=vec4(texture2D(shot,uv).rgb,clamp((a-.012)/.98,0.,1.));}']
  ];
  for(const [type,src] of code){
    const part=gl.createShader(type);
    gl.shaderSource(part,src);gl.compileShader(part);gl.attachShader(shader,part);
  }
  gl.linkProgram(shader);
  if(!gl.getProgramParameter(shader,gl.LINK_STATUS))return null;
  gl.useProgram(shader);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(shader,'pos');
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  return v=>{
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
function catPlayer(){
  const canvas=$('#milo');
  // Local file URLs cannot be used as WebGL textures in some browsers.
  const fileMode=location.protocol==='file:';
  if(fileMode && !window.localCover){
    if(!$('#cover-data')){
      const source=document.createElement('script');
      source.id='cover-data';source.src=art+'cover-file.js';
      source.onload=()=>sync(cover);
      document.head.append(source);
    }
    return null;
  }
  const paint=matteRenderer(canvas);
  if(!paint)return null;
  const v=videoNode(fileMode?window.localCover:art+'cover.mp4');
  function draw(){
    if(v.readyState<2)return;
    paint(v);
    canvas.classList.add('live');
  }
  if(v.requestVideoFrameCallback){
    v.requestVideoFrameCallback(function frame(){draw();v.requestVideoFrameCallback(frame);});
  }else{v.ontimeupdate=draw;}
  v.onplaying=draw;
  canvas.addEventListener('webglcontextlost',()=>{canvas.classList.remove('live');v.pause()});
  return v;
}

function videoNode(src){
  const video=document.createElement('video');
  video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.dataset.src=src;
  return video;
}
const inView=new Set(),pausedPreviews=new Set();
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.target.isConnected)continue;
    if(entry.isIntersecting)inView.add(entry.target);
    else inView.delete(entry.target);
    sync(entry.target);
  }
},{threshold:0});
let cat;
const reader = magazineReader(()=>{
  inView.forEach(sync);
});
function sync(plate){
  const hero=plate===cover;
  if(hero && !cat && ui.moving && inView.has(plate) && reader.visible(plate))cat=catPlayer();
  const v=hero?cat:plate.querySelector('video');
  if(!v)return;
  if(!reader.visible(plate)||!inView.has(plate)||modal.open||document.hidden||!ui.moving||plate.classList.contains('held')||(hero && ui.cover!==0)){
    v.pause();return;
  }
  if(!v.hasAttribute('src'))v.src=v.dataset.src;
  if(v.paused)v.play().catch(()=>{ /* The still and the full gallery also work without autoplay. */ });
}
function motion(){
  document.body.classList.toggle('still',!ui.moving);
  const btn=$('#motion');
  btn.ariaLabel=ui.moving?t('모든 모션 정지','Pause motion'):t('모션 재생','Play motion');
  btn.title=btn.ariaLabel;btn.innerHTML=icon(ui.moving?'pause':'play');
  reader.mount(ui.moving);
  inView.forEach(sync);
  if(!ui.moving){
    for(const a of document.getAnimations())if(a instanceof Animation && !a.animationName)a.finish();
  }
}
$('#motion').onclick=()=>{ui.moving=!ui.moving;motion()};
reduced.onchange=()=>{ui.moving=!reduced.matches;motion()};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)modal.querySelector('video')?.pause();
  inView.forEach(sync);
});

const burst=Array.from({length:36},(_,i)=>{
  const angle=Math.PI*i/18,r=i%2?42:50;
  return (50+Math.cos(angle)*r)+'% '+(50+Math.sin(angle)*r)+'%';
});
$('#sticker').style.clipPath='polygon('+burst.join(',')+')';
const swatches=['milo.webp','yeonju-jump.png','device-pair.png'];
function drawCover(){
  const c=editions[ui.cover],p=portfolio[c.key];
  cover.dataset.key=c.key;
  cover.style.setProperty('--page',c.color);
  $('meta[name="theme-color"]').content=c.color;
  $('#cover-title').innerHTML=c.title;
  $('.cover-lines').innerHTML='<span>'+local(editions[(ui.cover+1)%3].note)+'</span><span>'+local(editions[(ui.cover+2)%3].note)+'</span>';
  $('#cover-text').innerHTML=local(c.copy);
  $('#open-film').ariaLabel=nameOf(p)+' · '+t('영상 보기','Watch film');
  $('#sticker').innerHTML=['Coming<br>soon!','Play<br>it!','Tick<br>Tock!'][ui.cover];
  $('#cover-count').innerHTML='<b>'+pad(ui.cover+1)+'</b> / 03';
  $('#shortcuts').innerHTML=[1,2].map((step,i)=>{
    const id=(ui.cover+step)%3, item=editions[id], title=nameOf(portfolio[item.key]);
    return '<button data-cover="'+id+'" class="tease t'+id+'" aria-label="'+title+t(' 표지 보기',' cover')+'">'+
      '<span class="cutout"><img src="'+art+swatches[id]+'" alt=""></span><strong>'+title+icon('out')+'</strong></button>';
  }).join('');
  sync(cover);
}
function switchCover(n){
  const direction=(n-ui.cover+3)%3===2?-1:1;
  ui.cover=(n+3)%3;
  drawCover();
  if(!ui.moving)return;
  const ease='cubic-bezier(.13,.82,.27,1)';
  $('.wipe').animate([{transform:'scaleX('+direction+') translateX(0)'},{transform:'scaleX('+direction+') translateX(110%)'}],{duration:540,easing:ease});
  // A quick flash of print shapes traces the edge of the turning page.
  $$('.glint').forEach((star,i)=>{
    const x=direction*(i%2?7:-9);
    star.animate([{opacity:0,translate:x+'vw 12vh',scale:0,rotate:'-140deg'},
      {opacity:1,scale:2,offset:.55},{opacity:1,translate:'0 0',scale:1,rotate:'0deg'}],
      {duration:770,easing:'ease-out',delay:100+i*42});
  });
  for(const [i,node] of [$('#hero-figure'),$('.cover-copy'),$('#sticker'),$('#shortcuts')].entries()){
    node.animate([{opacity:.1,translate:'0 40px',scale:'.84'},{opacity:1,translate:'0 0',scale:1}],{duration:610,delay:i*45,easing:ease,fill:'backwards'});
  }
}
$('#next').onclick=()=>switchCover(ui.cover+1);
$('#previous').onclick=()=>switchCover(ui.cover-1);
$('#shortcuts').onclick=e=>{
  const pick=e.target.closest('[data-cover]');
  if(pick){switchCover(Number(pick.dataset.cover));$('#next').focus({preventScroll:true})}
};
function browse(el,change){
  let origin;
  el.addEventListener('keydown',e=>{
    if(e.target.tagName==='VIDEO'||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();change(e.key==='ArrowLeft'?-1:1);
  });
  el.addEventListener('touchstart',e=>{origin=e.target.tagName!=='VIDEO' && e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!origin)return;
    const x=e.changedTouches[0].clientX-origin.clientX,y=e.changedTouches[0].clientY-origin.clientY;
    origin=null;
    if(Math.abs(x)>50 && Math.abs(x)>1.5*Math.abs(y)){
      if(e.cancelable)e.preventDefault();
      change(x<0?1:-1);
    }
  },{passive:false});
}
browse(cover,d=>switchCover(ui.cover+d));
$('#open-film').onclick=()=>openProject(editions[ui.cover].key);
const ribbon=['Little Visit','RhythmTago','PitchVibe','Julsai','Skyward Tower','Talkie','Saber Duel','AirGiggle'];
$('.ticker').innerHTML=('<span>'+ribbon.map((s,i)=>icon(i%2?'star':'flower')+s).join('')+'</span>').repeat(3);

function setControl(el,v,p){
  const btn=el.querySelector('.small-control');
  btn.innerHTML=icon(v.paused?'play':'pause');
  btn.ariaLabel=nameOf(p)+' · '+(v.paused?t('미리보기 재생','Play preview'):t('미리보기 정지','Pause preview'));
}
function printWorks(){
  $$('.plate').forEach(el=>{observer.unobserve(el);inView.delete(el);el.querySelector('video')?.pause()});
  issuePages();
  $$('.piece').forEach(piece=>{
    const el=piece.querySelector('.plate'),key=el.querySelector('[data-open]').dataset.open,p=portfolio[key];
    const first=gallery(p)[0];
    if(first.movie){
      if(pausedPreviews.has(key))el.classList.add('held');
      const v=videoNode(p===portfolio.sky?art+'skyward-preview.mp4':p===portfolio.rhythm?art+'rhythm-preview.mp4':first.src);
      v.className='preview';v.setAttribute('aria-hidden','true');
      el.querySelector('.media-link').append(v);
      const update=()=>setControl(el,v,p);
      v.onplaying=()=>{v.classList.add('live');update()};
      v.onpause=update;update();
      el.querySelector('.small-control').onclick=()=>{
        if(!ui.moving){openProject(el.querySelector('[data-open]').dataset.open);return;}
        if(v.paused)pausedPreviews.delete(key);else pausedPreviews.add(key);
        el.classList.toggle('held',pausedPreviews.has(key));sync(el);
      };
      observer.observe(el);
    }
  });
}
function pickGame(index){
  ui.game=index;
  const g=arcade[index],link='assets/arcade/'+g.id+'/index.html';
  $('#cartridge').innerHTML='<a class="playgame" href="'+link+'" target="_blank" rel="noopener"><img src="assets/arcade/covers/'+g.id+'.jpg" alt="'+local(g.name)+'"><span class="pill">'+icon('play')+t('게임 시작','Play game')+'</span></a><h3>'+pad(index+1)+' &nbsp; '+local(g.name)+'</h3><p>'+local(g.desc)+'</p>';
  $$('#arcade-picks button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  if(ui.moving)$('#cartridge a').animate([{clipPath:'inset(0 91% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:410,easing:'cubic-bezier(.17,.8,.3,1)'});
}
$('#arcade-picks').onclick=e=>{
  const b=e.target.closest('[data-game]');
  if(b){
    pickGame(+b.dataset.game);
    reader.reveal($('#cartridge'));
  }
};

function showSlide(delta=0){
  const p=portfolio[ui.item],list=gallery(p);
  ui.slide=(ui.slide+delta+list.length)%list.length;
  const shot=list[ui.slide],box=$('#detail-media');
  box.querySelector('video')?.pause();
  const label=nameOf(p)+' · '+shot.label;
  modal.classList.toggle('wide',shot.wide);
  if(shot.movie){
    const v=document.createElement('video');
    v.controls=true;v.muted=true;v.playsInline=true;v.src=shot.src;v.ariaLabel=label;
    if(p.poster && ui.slide===0)v.poster=art+p.poster;
    if(location.protocol!=='file:' && (shot.src.endsWith('gameplay.mp4')||shot.src.endsWith('saber-duel-intro.mp4'))){
      const track=document.createElement('track');
      track.kind='captions';track.srclang=p===portfolio.sky?ui.lang:'en';
      track.src=art+(p===portfolio.sky?'gameplay-'+ui.lang+'.vtt':'saber-duel-intro.en.vtt');
      v.append(track);
    }
    box.replaceChildren(v);
    if(ui.moving)v.play().catch(()=>{});
  }else{
    const photo=new Image();photo.alt=label;photo.src=shot.src;
    const a=document.createElement('a');
    a.href=shot.src;a.target='_blank';a.rel='noopener';a.title=t('원본 보기','Full size');
    a.append(photo);box.replaceChildren(a);
  }
  $('#position').textContent=shot.label+'　'+(ui.slide+1)+' / '+list.length;
}
function openProject(key,slide=0){
  const p=portfolio[key];if(!p)return;
  ui.item=key;ui.slide=slide;
  $('#detail-title').textContent=nameOf(p);
  $('#detail-meta').textContent=[p.platform,statusOf(p),p.version].filter(Boolean).join('  /  ');
  $('#description').textContent=local(p.description);
  $('#credit').textContent=local(p.credit)||'';
  $('#people').innerHTML=credits(p);
  const store=p.store?ext('https://apps.apple.com/'+t('kr','us')+'/app/id'+p.store,'App Store'):'';
  $('#links').innerHTML=siteLink(p)+store;
  if(!modal.open)modal.showModal();
  inView.forEach(sync);
  showSlide();modal.scrollTop=0;
}
function closeProject(){
  modal.querySelector('video')?.pause();
  $('#detail-media').replaceChildren();modal.close();ui.item=null;
  inView.forEach(sync);
}
$('#dismiss').onclick=closeProject;
$('#forward').onclick=()=>showSlide(1);
$('#back').onclick=()=>showSlide(-1);
modal.oncancel=e=>{e.preventDefault();closeProject()};
modal.onclick=e=>{if(e.target===modal)closeProject()};
browse($('.gallery'),showSlide);

function menu(open){
  $('#menu').setAttribute('aria-expanded',String(open));
  $('#nav').classList.toggle('open',open);
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu'))menu(false);
  const b=e.target.closest('[data-open]');
  if(b)openProject(b.dataset.open,Number(b.dataset.shot||0));
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function render(){
  document.documentElement.lang=ui.lang;
  $$('[data-en]').forEach(el=>{el.dataset.ko??=el.innerHTML;el.innerHTML=el.dataset[ui.lang]});
  $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===ui.lang)));
  $('#menu').ariaLabel=t('메뉴','Menu');
  $('#previous').ariaLabel=t('이전 표지','Previous cover');
  $('#next').ariaLabel=t('다음 표지','Next cover');
  $('#back').ariaLabel=t('이전 자료','Previous slide');
  $('#forward').ariaLabel=t('다음 자료','Next slide');
  $('#dismiss').ariaLabel=t('닫기','Close');
  drawCover();printWorks();
  $('#arcade-picks').innerHTML=arcade.map((g,i)=>'<button data-game="'+i+'"><small>'+pad(i+1)+'</small><img alt="" src="assets/arcade/covers/'+g.id+'.jpg" loading="lazy"><b>'+local(g.name)+'</b><span>'+local(g.type)+'</span>'+icon('east')+'</button>').join('');
  pickGame(ui.game);motion();
}
$$('[data-lang]').forEach(b=>b.onclick=()=>{
  if(ui.lang===b.dataset.lang)return;
  ui.lang=b.dataset.lang;
  try{localStorage.setItem('slLanguage',ui.lang)}catch{}
  render();
});
try{if(localStorage.getItem('slLanguage')==='en')ui.lang='en'}catch{}
observer.observe(cover);
render();
