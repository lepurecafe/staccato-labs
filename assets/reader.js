'use strict';

/*
 * A sheet keeps its natural place in the document. Only the two pages at the
 * fold are held in the viewport. Each opening fits below the sticky menu.
 * No wheel or touch interception, no duplicate media.
 */
function magazineReader(pageChanged){
  const header=document.querySelector('.topline');
  const curl=document.querySelector('#page-curl');
  const narrow=matchMedia('(max-width:540px),(max-width:820px) and (min-height:541px),(max-aspect-ratio:4/5)');
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  const ease=x=>x*x*(3-2*x);
  const px=x=>x.toFixed(2)+'px';
  const prop=(el,k,x)=>el.style.setProperty('--'+k,x);
  const state=(el,k,yes)=>el.classList.toggle(k,yes);
  let rows=[],active,pinned=[],moving=true,single=false;
  let width=0,bar=0,view=0,frame=0,relayout=0,settle=0,lastTime=0;
  let cursor=0,goal=0,raw=0,rest=null,jump=null;
  let fixedY=null,lastY=0;
  // Scale only residual overflow, never the spine, running heads or folios.
  // The natural body stays measurable after a font, panel or lesson changes.
  const fitWatch=new ResizeObserver(entries=>{
    const bodies=new Set(entries.map(({target})=>
      target.matches('.print-area')?target.firstElementChild:target));
    for(const body of bodies){
      const area=body.parentElement;
      const fit=Math.min(1,area.clientHeight/body.offsetHeight,area.clientWidth/body.offsetWidth);
      body.style.transform=fit<1?'scale('+fit+')':'';
    }
  });
  const sizeWatch=new ResizeObserver(entries=>{
    if(entries.some(({target})=>target===header?header.offsetHeight!==bar:
       rows.find(r=>r.page===target)?.height!==target.offsetHeight))scheduleLayout();
  });
  const y=()=>clamp(scrollY,0,Math.max(0,document.documentElement.scrollHeight-innerHeight));
  function find(el){
    return rows.find(r=>r.host.contains(el))||rows.find(r=>el.contains(r.host));
  }
  function pageAt(pos){
    let i=rows.length-1;
    while(i>0 && pos<rows[i].start-.5)i--;
    const row=rows[i];
    if(!rows[i+1] || pos<=row.end)return i;
    return i+clamp((pos-row.end)/view);
  }
  function byNumber(n){
    for(let i=rows.length-1;i>=0;i--)if(rows[i].number<=n)return rows[i];
  }
  function pageOffset(row){return clamp(lastY-row.start,0,Math.max(0,row.height-view))}
  function intended(){return jump?(jump.back?jump.a:jump.b):active}
  function moveTo(pos){
    window.scrollTo({top:Math.max(0,Math.round(pos)),behavior:'instant'});
    fixedY=lastY=y();
  }
  function select(row){
    if(row===active)return;
    active?.host.classList.remove('reading');
    row.host.classList.add('reading');
    active=row;
    const chapter=row.host.closest('.sheet').dataset.chapter;
    for(const a of document.querySelectorAll('#nav a')){
      if(a.hash==='#'+chapter)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    pageChanged();
  }
  function clearPins(keep=[]){
    for(const r of pinned){
      if(keep.includes(r))continue;
      r.host.classList.remove('pinned','leaving','arriving','hinge','peel','upper');
      r.page.style.removeProperty('clip-path');
      r.page.style.removeProperty('--scroll');
    }
    pinned=keep;
    if(keep.length!==2)curl.hidden=true;
  }
  function pin(r,offset){
    r.host.classList.add('pinned');
    prop(r.host,'page-top',px(bar-offset));
  }
  function flat(row){
    const pos=lastY;
    const outside=moving && (pos<row.start-.85 || pos>row.end+.85);
    clearPins(outside?[row]:[]);
    if(outside){
      pin(row,clamp(pos-row.start,0,row.height-view));
      row.host.classList.remove('leaving','arriving','hinge','peel','upper');
      row.page.style.removeProperty('clip-path');
      row.page.style.removeProperty('--scroll');
    }
    select(row);
  }

  // A rolling corner travels from lower right to upper left on a single
  // page. The back narrows to a point where the fold meets the fore edge.
  function peel(old,t,offset){
    const lift=Math.sin(Math.PI*t);
    if(old.number===1)prop(old.page,'scroll',px(82*lift));
    const slope=clamp(width/view*.31,.14,.64)*(1.06-.4*t);
    const run=width+view*slope;
    const x=(1-t)*run;
    const bottom=x-view*slope;
    const atTop=x+offset*slope;
    old.page.style.clipPath='polygon(0 0,'+px(atTop)+' 0,'+px(atTop-old.height*slope)+' 100%,0 100%)';
    const band=Math.max(1,Math.min(width*.26,view*.39)*Math.pow(lift,.68));
    const bite=clamp((x-width)/slope,0,view);
    const span=clamp((width-x)*1.17,0,band*.69);
    const foot=clamp((width-bottom)*1.17,0,band);
    curl.hidden=false;
    prop(curl,'fold',px(x));
    prop(curl,'bend',-Math.atan(slope)+'rad');
    prop(curl,'width',px(band));
    prop(curl,'bite',px(bite));
    prop(curl,'toe',px(band-foot));
    prop(curl,'tip',px(band-span));
    prop(curl,'depth',lift);
  }
  // On a spread the old recto and new verso share a real central hinge.
  // Exchange stacking at edge-on so both underlying pages stay visible.
  function turn(a,b,t,from=a.height-view,to=0){
    const open=!single && !a.host.classList.contains('single') && !b.host.classList.contains('single');
    const lift=Math.sin(t*Math.PI);
    if(pinned.length!==2||pinned[0]!==a||pinned[1]!==b){
      clearPins([a,b]);
      pin(a,from);pin(b,to);
      for(const r of [a,b]){
        state(r.host,'hinge',open);state(r.host,'peel',!open);
        state(r.host,'leaving',r===a);state(r.host,'arriving',r===b);
        r.page.style.removeProperty('clip-path');
      }
      curl.hidden=open;
    }
    if(open){
      state(a.host,'upper',t<.5);state(b.host,'upper',t>=.5);
      const bend=lift*lift;
      for(const [r,angle,sign] of [[a,Math.min(t,.5)*-180,-1],[b,Math.min(1-t,.5)*180,1]]){
        prop(r.page,'angle',angle+'deg');
        prop(r.page,'twist',sign*lift*3.4+'deg');
        prop(r.page,'squeeze',1-.115*lift);
        prop(r.page,'depth',lift);
        prop(r.page,'gloss',((1-t)*96+2)+'%');
        prop(r.page,'cast',bend*(r===a?t:1-t));
      }
    }else{
      state(a.host,'upper',true);state(b.host,'upper',false);
      peel(a,t,from);
    }
    select(t<.52?a:b);
  }
  function paint(){
    const i=Math.floor(cursor),p=cursor-i;
    const row=rows[i],next=rows[i+1];
    if(!moving||!next||p<.002||p>.998)flat(p>.998&&next?next:row);
    else turn(row,next,p);
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function tick(time){
    frame=0;
    if(jump){
      const f=clamp((time-jump.start)/jump.duration);
      if(f<1){
        const j=jump;
        turn(j.a,j.b,j.back?1-ease(f):ease(f),j.from,j.to);
        schedule();return;
      }
      jump=null;
    }
    const dt=clamp(time-lastTime,8,45);
    lastTime=time;
    cursor+=(goal-cursor)*(1-Math.exp(-dt/54));
    if(Math.abs(goal-cursor)<.0015)cursor=goal;
    paint();
    if(cursor!==goal)schedule();
  }
  function stop(){
    clearTimeout(settle);
    cancelAnimationFrame(frame);
    frame=0;rest=jump=null;
  }
  // Let go anywhere: lay the nearest page flat. The native scroll offset
  // never moves on release. Reversing through the same crease is continuous.
  function finish(){
    settle=0;
    goal=Math.round(raw);
    rest={at:raw,page:goal};
    schedule();
  }
  function scroll(){
    if(!rows.length)return;
    // Resizing can clamp scrollY before the new spread positions are measured.
    // Keep the current page until mount restores it in the new layout.
    if(relayout)return;
    if(width!==document.documentElement.clientWidth||view!==innerHeight-header.offsetHeight){
      scheduleLayout();
      return;
    }
    const pos=y();
    if(pos===fixedY||Math.abs(pos-lastY)<.1)return;
    fixedY=null;
    if(jump){
      stop();
      clearPins();
    }
    lastY=pos;
    raw=pageAt(pos);
    if(!moving){
      const nearest=rows[Math.round(raw)];
      select(nearest);
      clearTimeout(settle);
      if(raw!==nearest.i)settle=setTimeout(()=>go(nearest,{animate:false}),165);
      return;
    }
    const i=Math.floor(raw);
    let progress=raw-i;
    if(progress*view<.85)progress=0;
    else if((1-progress)*view<.85)progress=1;
    if(rest && Math.floor(rest.at)===i){
      const contact=rest.at-i;
      if(rest.page===i)progress=clamp((progress-contact)/Math.max(.001,1-contact));
      else progress=clamp(progress/Math.max(.001,contact));
    }else rest=null;
    goal=i+progress*.48+ease(progress)*.52;
    if(Math.abs(goal-cursor)>1.04)cursor=goal;
    if(cursor!==goal && Math.abs(cursor-Math.round(cursor))<.0015){
      lastTime=performance.now()-16;
    }
    // Pin in this scroll frame, before the next leaf could slide in below.
    if(goal!==cursor && Math.floor(goal)===Math.floor(cursor))cursor+=(goal-cursor)*.17;
    paint();
    schedule();
    clearTimeout(settle);
    if(raw!==Math.round(raw))settle=setTimeout(finish,165);
  }
  function byHash(hash){
    if(!hash||hash==='#top'||hash==='#cover')return rows[0];
    const el=document.getElementById(hash.slice(1));
    return el && find(el);
  }
  // On a short screen a contents link can point below the top of a tall page.
  function noteOffset(row,hash){
    if(!hash||!row||row.height<=view)return 0;
    const note=document.getElementById(hash.slice(1));
    if(!note?.matches('.note'))return 0;
    return clamp(note.getBoundingClientRect().top-row.page.getBoundingClientRect().top-12,0,row.height-view);
  }
  function mount(enable=moving,resize=false){
    cancelAnimationFrame(relayout);relayout=0;
    const page=intended();
    const mark=page?.number;
    const offset=page?pageOffset(page):0;
    // A change in browser chrome can resize the viewport on every touch
    // scroll. Preserve the leaf angle and scroll fraction across reflows.
    const resume=resize && !jump && moving && enable && single===narrow.matches && rows.length;
    const previous=resume && rows[Math.floor(raw)];
    const savedRest=rest;
    const position=previous && {start:previous.number,offset:pageOffset(previous),part:raw-previous.i};
    stop();
    clearPins();
    sizeWatch.disconnect();
    fitWatch.disconnect();
    document.querySelectorAll('.print-area,.page-body,#studio .wrap').forEach(el=>fitWatch.observe(el));
    rows.forEach(r=>r.host.classList.remove('bound','reading'));
    active=null;
    moving=enable;
    single=narrow.matches;
    bar=header.offsetHeight;width=document.documentElement.clientWidth;
    view=Math.max(1,innerHeight-bar);
    prop(document.documentElement,'window',view+'px');
    prop(document.documentElement,'head',bar+'px');
    const units=[...document.querySelectorAll('.sheet')].flatMap(el=>
      single&&!el.matches('.single,.paired')?[...el.querySelectorAll('.leaf')]:[el]);
    rows=units.map((host,i)=>{
      const page=host.firstElementChild;
      const number=Number(host.querySelector('.folio')?.dataset.page || host.dataset.page || 1);
      return {host,page,number,i,start:host.getBoundingClientRect().top+scrollY-bar,
        height:page.offsetHeight};
    });
    for(const r of rows){
      r.end=r.start+Math.max(0,r.height-view);
      r.host.classList.add('bound');
      prop(r.host,'measured',r.height+'px');
      sizeWatch.observe(r.page);
    }
    sizeWatch.observe(header);
    if(position){
      const r=byNumber(position.start);
      const pos=position.part?r.end+position.part*view:r.start+Math.min(position.offset,r.height-view);
      moveTo(pos);
      rest=savedRest;
      paint();
      if(cursor!==goal)schedule();
      if(position.part && !rest)settle=setTimeout(finish,165);
      return;
    }
    const saved=mark && byNumber(mark);
    const linked=byHash(location.hash);
    const target=saved||linked;
    if(target){
      // Copy and paper height can change on a language or motion switch.
      const restored=Math.min(offset,Math.max(0,target.height-view));
      const revealNote=target===linked&&!resize?noteOffset(target,location.hash):0;
      moveTo(target.start+Math.max(restored,revealNote));
    }
    lastY=y();
    raw=pageAt(lastY);
    cursor=goal=Math.round(raw);
    if(moving)paint();else select(rows[cursor]);
  }
  function scheduleLayout(){
    if(!relayout)relayout=requestAnimationFrame(()=>mount(moving,true));
  }
  function destination(r){
    if(!r.i)return '#top';
    const anchor=r.host.id||r.host.querySelector('[id^="work-"]')?.id||r.host.closest('.sheet').id;
    return '#'+anchor;
  }
  function go(row,{hash=null,animate=true,focus=false,offset=noteOffset(row,hash)}={}){
    if(!row)return;
    const old=active,oldOffset=clamp(bar-old.page.getBoundingClientRect().top,0,Math.max(0,old.height-view));
    stop();clearPins();
    offset=clamp(offset,0,Math.max(0,row.height-view));
    if(hash && (hash!==location.hash||old!==row)){
      // Save where the reader actually was, even when the last navigation
      // happened several spreads before the current native scroll position.
      try{
        const backURL=byHash(location.hash)===old?location.href:destination(old);
        history.replaceState({page:old.number,offset:oldOffset},'',backURL);
        history.pushState({page:row.number,offset},'',hash);
      }catch{ /* Local file previews may not allow history changes. */ }
    }
    moveTo(row.start+offset);
    cursor=goal=raw=row.i;
    if(animate&&moving&&old!==row&&!document.hidden){
      const back=row.i<old.i;
      jump={back,a:back?row:old,b:back?old:row,from:back?offset:oldOffset,to:back?oldOffset:offset,
        start:performance.now(),duration:single?590:770};
      tick(jump.start);
    }else flat(row);
    if(focus){
      row.host.tabIndex=-1;
      row.host.focus({preventScroll:true});
    }
  }
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
    const trigger=e.target.closest('[data-turn],a[href^="#"]');
    if(!trigger)return;
    const row=trigger.hash?byHash(trigger.hash):rows[(find(trigger)||active).i+Number(trigger.dataset.turn)];
    if(!row)return;
    e.preventDefault();
    go(row,{hash:trigger.hash||destination(row),focus:true});
  });
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!active||active.i===0||
        !['ArrowLeft','ArrowRight'].includes(e.key)||document.querySelector('dialog[open],nav.open')||
        e.target.closest('input,textarea,select,video,[contenteditable]'))return;
    const row=rows[intended().i+(e.key==='ArrowRight'?1:-1)];
    if(row){
      e.preventDefault();
      go(row,{hash:destination(row),focus:true});
    }
  });
  document.addEventListener('focusin',e=>{
    if(!moving||!active||e.target.classList.contains('bound')||!e.target.matches(':focus-visible'))return;
    const r=find(e.target);
    if(!r)return;
    if(r!==active)go(r,{animate:false});
    const bounds=e.target.getBoundingClientRect();
    if(bounds.bottom>innerHeight||bounds.top<bar){
      moveTo(clamp(r.start+bounds.top-r.page.getBoundingClientRect().top-view*.35,r.start,r.end));
      flat(r);
    }
  });
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  window.addEventListener('popstate',event=>{
    const s=event.state;
    if(s?.page)go(byNumber(s.page),{animate:false,offset:s.offset});
  });
  window.addEventListener('hashchange',()=>{
    const target=byHash(location.hash);
    if(target && (target!==active || Math.abs(y()-target.start)>1))go(target,{animate:false});
  });
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('resize',()=>{
    if(width!==document.documentElement.clientWidth||view!==innerHeight-header.offsetHeight)scheduleLayout();
  });
  // WebKit can still apply native fragment alignment after the first layout.
  // Reconcile the opening spread once, unless the reader has moved on.
  let openingHash=location.hash;
  function releaseOpening(){openingHash=''}
  if(openingHash){
    for(const type of ['wheel','pointerdown','touchstart','keydown']){
      window.addEventListener(type,releaseOpening,{once:true,passive:true});
    }
  }
  window.addEventListener('pageshow',e=>{
    if(e.persisted){scheduleLayout();return}
    if(!openingHash)return;
    document.fonts.ready.then(()=>requestAnimationFrame(()=>{
      if(!openingHash||location.hash!==openingHash)return;
      const row=byHash(openingHash);
      if(row)go(row,{animate:false,offset:noteOffset(row,openingHash)});
      releaseOpening();
    }));
  });
  function reveal(el){
    if(el.getBoundingClientRect().top<bar)go(find(el),{animate:false});
  }
  return {mount,reveal,visible:el=>!moving||!!active?.host.contains(el)};
}
