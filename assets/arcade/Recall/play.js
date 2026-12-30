(() => {
"use strict";
const $=id=>document.getElementById(id);
const canvas=$("screen"), modal=$("modal"),dialog=$("dialog");
const scene=new RecallScene(canvas),audio=new RecallSound();
const {Combat,STEP}=RecallGame;
const touch=matchMedia("(pointer: coarse)").matches;
const key=new Set(),aim={x:640,y:84,visible:true};
let stickX=0,stickY=0,stickId=null,shootId=null,paused=false,muted=false;
let hintTimer=0,phaseShown="",lastIntro="",lastScore="",prevAmmo="",prevHealth="",cutTime=0,keyAim=false;
const stages=["비 내리는 연무장","붉은 봉인","마지막 등불"];
const game=new Combat(event);
function bestScore(){
  try{return +(localStorage.getItem("bk.recall.high.1")||0)}catch{return 0}
}
function clearKeys(){
  shootId=null;key.clear();stickX=stickY=0;stickId=null;
  $("stick").firstElementChild.style.transform="";
}
function hint(s,secs=2,kind="note"){
  $("banner").dataset.kind=kind;
  $("banner").textContent=s;$("banner").style.opacity=1;hintTimer=secs
}
function event(n,d){
  audio.event(n,d);scene.event(n,d);
  if(n==="combo"){
    const s=$("slay");s.innerHTML="<b>"+d.kills+"</b> 연참";
    s.classList.remove("got");void s.offsetWidth;s.classList.add("got");
  }
  if(n==="wave")hint("제"+d.wave+"막  ·  "+stages[d.wave-1]+(d.wave===2?"    붉은 원을 피하세요":""),2.45);
  if(n==="empty")hint("단검이 모두 나갔습니다. 회수하세요.",1,"empty");
  if(n==="recall"&&$("banner").dataset.kind==="empty"){
    $("banner").style.opacity=0;hintTimer=0
  }
  if(n==="start")$("intro").style.opacity=0;
  if(n==="cut"&&game.clock-cutTime>3){cutTime=game.clock;hint("화살 차단",.92)}
  if(n==="win"||n==="lose"){
    if(game.score>bestScore())try{localStorage.setItem("bk.recall.high.1",game.score)}catch{}
    clearKeys();
  }
}
const labels=["1","2","3","4","5"];
$("hp").innerHTML=labels.map(()=>'<svg viewBox="0 0 24 22"><path d="M12 21 2 11Q-1 5 4 2Q8 0 12 5Q16 0 20 2Q25 5 22 11Z"/></svg>').join("");
$("knives").innerHTML=Array.from({length:6},()=>'<svg viewBox="0 0 16 43"><use href="#blade"/></svg>').join("");
function updateHud(){
  const p=game.player,s=game.stats;
  const stat=game.wave+":"+game.score+":"+game.stageKills+":"+s.best;
  if(lastScore!==stat){
    $("stage").textContent="제"+game.wave+"막";
    $("zone").textContent=stages[game.wave-1];
    $("remaining").textContent=game.stageKills+" / "+game.total;
    $("score").textContent=String(game.score).padStart(6,"0");
    $("best").textContent=s.best;
    document.querySelector(".bar i").style.width=(100*game.stageKills/game.total)+"%";
    lastScore=stat;
  }
  if(prevHealth!==p.hp){
    [...$("hp").children].forEach((v,i)=>v.classList.toggle("gone",i>=p.hp));prevHealth=p.hp;
    $("hp").setAttribute("aria-label","체력 "+p.hp+" / "+p.maxHp);
  }
  const ammo=game.blades.map(b=>b.state[0]).join("");
  if(ammo!==prevAmmo){
    [...$("knives").children].forEach((v,i)=>v.classList.toggle("away",game.blades[i].state!=="hand"));
    $("left").textContent=game.available;prevAmmo=ammo;
  }
  const dash=Math.round(100*(1-p.cd/1.32))+"%";
  if($("dash").style.getPropertyValue("--fill")!==dash){
    $("dash").style.setProperty("--fill",dash);$("evade").style.opacity=p.cd>0?.4:1
  }
  let intro="";
  if(game.phase==="ready")intro="first";
  else if(game.active&&!game.stats.pulls&&game.clock<4.8)intro="pull";
  if(intro)$("intro").classList.toggle("lift",p.y>487);
  if(lastIntro!==intro){
    $("intro").style.opacity=intro?1:0;
    $("intro").hidden=!intro;
    if(intro==="first")$("intro").innerHTML='<h2>적 너머를 <span class="gold">'+(touch?'터치':'왼쪽 클릭')+'</span>해 단검을 던지세요</h2><p>돌아오는 칼날만 적을 벨 수 있습니다.</p>';
    else if(intro==="pull")$("intro").innerHTML='<h2><span class="jade">'+(touch?'회수 버튼':'Space 또는 우클릭')+'</span>으로 회수하세요</h2><p>이동하면 단검의 경로도 달라집니다.</p>';
    lastIntro=intro;
  }
}
function openPanel(type){
  const s=game.stats;
  clearKeys();modal.hidden=false;
  $("menu").disabled=type!=="paused";
  let html="";
  if(type==="paused"){
    html='<div class="tag">RECALL</div><h2>일시정지</h2><p>던진 단검은 적을 통과해 벽에 꽂힙니다.<br>위치를 바꿔 푸른 선에 적을 모은 뒤 한 번에 회수하세요.</p><p>'+
      (touch?"왼쪽 조이스틱으로 이동 · 화면을 누르면 연속 투척<br>회수와 질주는 오른쪽 버튼":"WASD 이동 · 마우스 왼쪽 투척 · Space 또는 우클릭 회수<br>Shift 질주 · IJKL 방향 투척 · M 소리 · F 전체 화면")+
      '</p><p>질주 중에는 공격을 피합니다. 붉은 원이 차기 전에 벗어나세요.</p><div class="actions"><button class="prime" data-action="resume">계속하기</button><button data-action="reset">처음부터</button><a href="../index.html#Recall">게임 목록</a></div>';
  } else if(type==="choice"){
    html='<div class="tag">제'+game.wave+'막 완료</div><h2>비술을 고르세요</h2><p>체력 한 칸을 회복하고 다음 전투에 들어갑니다.</p><div class="options">'+game.options.map((t,i)=>
      '<button data-choice="'+i+'"><i>0'+(i+1)+'</i><b>'+t.title+'</b>'+t.copy+'</button>').join("")+'</div>';
  }else{
    html='<div class="tag">'+(type==="won"?"연무장 돌파":"제"+game.wave+"막 · "+stages[game.wave-1])+'</div><h2>'+
      (type==="won"?"모든 칼날이 돌아왔다":"쓰러졌습니다")+'</h2><div class="results">'+
      [[game.score.toLocaleString(),"점수"],[s.kills,"처치"],[s.best,"최다 연참"],[s.pulls,"회수 횟수"]].map(r=>'<div><b>'+r[0]+'</b>'+r[1]+'</div>').join("")+
      '</div><p>'+Math.floor(game.clock)+'초 생존　·　최고 점수 '+Math.max(game.score,bestScore()).toLocaleString()+'</p><div class="actions"><button class="prime" data-action="reset">다시 도전　↵</button><a href="../index.html#Recall">게임 목록</a></div>';
  }
  dialog.innerHTML=html;
}
function syncPanel(){
  const type=paused?"paused":game.phase;
  if(phaseShown===type)return;
  phaseShown=type;
  if(game.active&&!paused){modal.hidden=true;$("menu").disabled=false;return}
  openPanel(type)
}
function pause(v){
  if(!game.active)return;
  paused=v;audio.pause(v);clearKeys();syncPanel();
  if(!paused)audio.unlock();
}
function restart(){
  clearKeys();audio.pause(false);audio.event("ready");
  game.reset();scene.reset();cutTime=0;paused=false;keyAim=false;
  aim.x=640;aim.y=84;aim.visible=true;
  $("slay").classList.remove("got");$("banner").style.opacity=0;hintTimer=0;
  updateHud();syncPanel()
}
function select(i){
  if(game.phase!=="choice"||!game.options[i])return;
  audio.unlock();clearKeys();game.choose(i);syncPanel();updateHud()
}
function toggleMute(){
  muted=!muted;audio.mute(muted);if(!muted&&!paused)audio.unlock();
  $("mute").setAttribute("aria-label",muted?"소리 켜기":"소리 끄기");
  $("sound").setAttribute("d",muted?"M16 9L22 15M16 15L22 9":"M15 8Q19 12 15 16M18 5Q25 12 18 19")
}
async function fullscreen(){
  try {
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
    else hint("브라우저의 전체 화면 기능을 이용하세요.");
  }catch{hint("브라우저의 전체 화면 기능을 이용하세요.")}
}
$("menu").onclick=()=>pause(!paused);
$("mute").onclick=toggleMute;$("full").onclick=fullscreen;
dialog.addEventListener("click",e=>{
  const el=e.target.closest("button");if(!el)return;
  if(el.dataset.choice!=null)select(+el.dataset.choice);
  else if(el.dataset.action==="resume")pause(false);else restart()
});
function move(){
  const k=(a,b)=>key.has(a)||key.has(b)?1:0;
  return {dx:k("KeyD","ArrowRight")-k("KeyA","ArrowLeft")+stickX,
          dy:k("KeyS","ArrowDown")-k("KeyW","ArrowUp")+stickY}
}
function dash(){const m=move();game.dash(m.dx,m.dy)}
function keyboardAim(){
  const ax=+key.has("KeyL")-key.has("KeyJ"),ay=+key.has("KeyK")-key.has("KeyI");
  if(!ax&&!ay)return false;
  const p=game.player;aim.x=p.x+ax*224;aim.y=p.y+ay*224;aim.visible=false;
  game.aimAt(aim.x,aim.y);return true;
}
addEventListener("keydown",e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  if(e.target.closest?.("button,a")&&k==="Enter")return;
  if(k==="Space"||k.startsWith("Arrow"))e.preventDefault();
  if(e.repeat)return;
  if(k==="KeyM"){toggleMute();return}
  if(k==="KeyF"){fullscreen();return}
  if(k==="Escape"||k==="KeyP"){pause(!paused);return}
  if(paused){if(k==="Enter")pause(false);return}
  if(game.phase==="choice"){select(parseInt(k.slice(-1),10)-1);return}
  if(!game.active){if(k==="Enter"||k==="KeyR")restart();return}
  key.add(k);audio.unlock();
  if(k==="Space")game.pull();else if(k.startsWith("Shift"))dash();
  else if(["KeyI","KeyJ","KeyK","KeyL"].includes(k)){keyAim=true;keyboardAim();game.throw()}
});
addEventListener("keyup",e=>key.delete(e.code));
function point(e){
  const r=canvas.getBoundingClientRect();
  aim.x=(e.clientX-r.left)/r.width*1280;aim.y=(e.clientY-r.top)/r.height*720;
  aim.visible=true;keyAim=false;game.aimAt(aim.x,aim.y);
}
canvas.addEventListener("pointermove",e=>{if(!paused&&game.active&&(shootId===e.pointerId||e.pointerType==="mouse"))point(e)});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
canvas.addEventListener("pointerdown",e=>{
  if(!game.active||paused)return;
  e.preventDefault();audio.unlock();
  if(e.button===2){game.pull();return}
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);point(e);shootId=e.pointerId;game.throw();
});
canvas.addEventListener("mousedown",e=>{if(e.button===2&&shootId!==null&&!paused)game.pull()});
function up(e){
  if(shootId===e.pointerId){shootId=null;if(e.pointerType!=="mouse")aim.visible=false}
  if(stickId===e.pointerId){stickId=null;stickX=stickY=0;$("stick").firstElementChild.style.transform=""}
}
addEventListener("pointerup",up);addEventListener("pointercancel",up);
addEventListener("mouseup",e=>{if(e.button===0)shootId=null});
function joystick(e){
  if(stickId!==e.pointerId)return;
  const r=$("stick").getBoundingClientRect();
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(r.height*.31,Math.hypot(x,y));
  stickX=x/l;stickY=y/l;
  $("stick").firstElementChild.style.transform="translate("+stickX*28+"px,"+stickY*21+"px)"
}
$("stick").onpointerdown=e=>{stickId=e.pointerId;$("stick").setPointerCapture(stickId);joystick(e)};
$("stick").onpointermove=joystick;
$("pull").onpointerdown=e=>{e.preventDefault();if(!paused){audio.unlock();game.pull()}};
$("evade").onpointerdown=e=>{e.preventDefault();if(!paused)dash()};
addEventListener("blur",()=>{clearKeys();if(game.phase==="combat")pause(true)});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&game.phase==="combat")pause(true)});
addEventListener("resize",()=>{scene.resize();scene.render(game,aim)});
let last=performance.now(),bank=0,renderCounter=0;
function frame(now){
  const dt=Math.min(.090,Math.max(0,(now-last)*.001));last=now;
  if(!paused&&game.active){
    const usingKeys=keyboardAim();
    const input={...move(),fire:shootId!==null||usingKeys};
    if(!keyAim||usingKeys){input.x=aim.x;input.y=aim.y}
    bank+=dt;
    while(bank>=STEP){game.tick(STEP,input);bank-=STEP}
    scene.update(dt);scene.render(game,aim);renderCounter++;
    if(hintTimer>0&&(hintTimer-=dt)<=0)$("banner").style.opacity=0;
    updateHud();syncPanel();
  }
  requestAnimationFrame(frame);
}
window.recallState=()=>({
  phase:paused?"paused":game.phase,stage:game.wave,time:game.clock,stageKills:game.stageKills,total:game.total,
  score:game.score,hp:game.player.hp,held:game.available,planted:game.planted,queued:!!game.nextPull,
  player:{...game.player},blades:game.blades.map(({slot,x,y,state})=>({slot,x,y,state})),
  enemies:game.enemies.map(e=>({...e})),bolts:game.bolts.map(e=>({...e})),hazards:game.pulses.map(e=>({...e})),
  talents:[...game.talents],options:game.options.map(o=>o.key),stats:JSON.parse(JSON.stringify(game.stats)),muted,frame:renderCounter
});
updateHud();syncPanel();requestAnimationFrame(frame);
})();
