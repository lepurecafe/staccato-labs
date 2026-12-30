/* View state, audio and transport controls. This adapter is the sole home of
   keyboard/pointer bindings. Delivery consumes two independent input vectors. */
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const {Delivery,dt,track,minimum,clamp}=OctopusCore;
const canvas=$("view"),ctx=canvas.getContext("2d",{alpha:false});
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const band=new FerryBand();
const keys=new Set(),touch=new Map(),pending=new Set();
let game,cast=new Actors.Cast(),scene="title",previous="ready",getFrame=0,phase=0,lag=0;
let chosen=1,lastHint="",lastKind="",jolt=0,camera=-640,buttons=[];
function bufferScale(){
  const want=canvas.clientWidth*(window.devicePixelRatio||1)/1280;
  return want>1.05?1.5:1
}
let density=bufferScale();
const port=new Port.Harbor(density);
function resize(){
  const size=bufferScale();
  if(size!==density){density=size;port.prepare(size)}
  canvas.width=1280*density;canvas.height=720*density;
  ctx.setTransform(density,0,0,density,0,0)
}
resize();window.addEventListener("resize",resize);
function event(name,data){
  band.event(name,data);
  cast.event(name,data,game);
  if(!reduce){
    if(name==="bump")jolt=.32;
    if(name==="grab")jolt=.116;
  }
}
game=new Delivery(1,event);
function resetInput(){
  keys.clear();touch.clear();pending.clear();
  for(const key of buttons)key.classList.remove("active")
}
function setScene(next){
  resetInput();lag=0;scene=next;
  $("stage").dataset.screen=next;
  const title=next==="title",live=next==="play"||next==="ready",paused=next==="pause",end=next==="result";
  $("opening").hidden=!title;
  $("hud").hidden=$("training").hidden=$("restart").hidden=$("pause").hidden=!live;
  $("break").hidden=!paused;$("result").hidden=!end;
  $("back").hidden=!title;$("sound").hidden=paused;
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  lastHint="";lastKind="";
}
function start(mode){
  chosen=mode;cast=new Actors.Cast();game.reset(chosen);camera=-640;jolt=0;
  band.wake();band.pause(false);band.event("menu");makeKeys();setScene("ready");refresh()
}
function home(){
  game.reset(1);cast=new Actors.Cast();camera=-640;band.pause(false);band.event("menu");setScene("title")
}
function pause(){
  if(scene==="pause"){resume();return}
  if(scene!=="play"&&scene!=="ready")return;
  previous=scene;
  $("modeText").textContent=chosen===1?"1P  ·  혼자 운반":"2P  ·  로컬 협동";
  $("guide").textContent=chosen===1?"A D 이동    ·    W 왼쪽 들기    ·    S 오른쪽 들기\nSpace 문어 떼기    ·    급수대 아래 정지 시 물 보충":
    "왼쪽 고양이   A D 이동  /  W 들기\n오른쪽 고양이   ← → 이동  /  ↑ 들기\nSpace 문어 떼기    ·    급수대 아래 정지 시 물 보충";
  setScene("pause");band.pause(true)
}
function resume(){
  if(scene!=="pause")return;
  setScene(previous);band.wake();band.pause(false);band.event("menu")
}
function toggleSound(){
  const muted=band.toggle();
  $("sound").querySelector("use").setAttribute("href",muted?"#ico-muted":"#ico-audio");
  const label=muted?"소리 켜기":"소리 끄기";
  $("sound").title=label+" (M)";$("sound").setAttribute("aria-label",label)
}
$("solo").onclick=()=>start(1);$("coop").onclick=()=>start(2);
for(const k of ["restart","again","retry"])$(k).onclick=()=>start(chosen);
$("pause").onclick=pause;$("resume").onclick=resume;
$("choose").onclick=$("home").onclick=home;
$("sound").onclick=e=>{toggleSound();if(e.detail>0)e.currentTarget.blur()};
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){if(scene==="play"||scene==="ready")pause();band.pause(true)}
  else if(scene!=="pause")band.pause(false);
});
window.addEventListener("blur",()=>{resetInput();if(scene==="play")pause()});
function pressed(id){
  if(keys.has(id)||pending.has(id))return 1;
  for(const value of touch.values())if(value===id)return 1;
  return 0
}
function down(id){
  if(scene==="ready"){
    scene="play";$("stage").dataset.screen=scene;band.begin()
  }
  if(scene==="play"&&id==="Space")pending.add(id)
}
// Future network / gamepad integration: pass the second player's sampled
// {drive,lift,release} into this adapter before each fixed simulation step.
function readInputs(partner){
  const x=pressed("KeyD")-pressed("KeyA"),y=pressed("ArrowRight")-pressed("ArrowLeft");
  const solo=chosen===1;
  const aligned=clamp(x+y,-1,1);
  return {
    left:solo?aligned:x,
    right:solo?aligned:partner?partner.drive:y,
    upLeft:solo?Math.max(pressed("KeyW"),pressed("ArrowUp")):pressed("KeyW"),
    upRight:solo?Math.max(pressed("KeyS"),pressed("ArrowDown")):partner?partner.lift:pressed("ArrowUp"),
    release:!!pressed("Space")||!!(!solo&&partner&&partner.release)
  }
}
function makeKeys(){
  const row=$("commands");row.replaceChildren();buttons=[];
  const cluster=(label,list,color)=>{
    const box=document.createElement("div");box.className="cluster";
    const name=document.createElement("span");name.textContent=label;box.appendChild(name);
    for(const [id,txt] of list){
      const key=document.createElement("button");key.className="key "+(color||"");
      key.dataset.id=id;key.textContent=txt;key.setAttribute("aria-label",label+" "+txt);
      key.tabIndex=-1;
      key.addEventListener("pointerdown",e=>{
        if(e.pointerType==="mouse"&&e.button!==0)return;
        e.preventDefault();key.setPointerCapture(e.pointerId);touch.set(e.pointerId,id);down(id)
      });
      const release=e=>touch.delete(e.pointerId);
      key.addEventListener("pointerup",release);key.addEventListener("pointercancel",release);
      key.addEventListener("lostpointercapture",release);key.oncontextmenu=e=>e.preventDefault();
      buttons.push(key);box.appendChild(key)
    }
    row.appendChild(box)
  };
  const move=[["KeyA","A"],["KeyD","D"]];
  if(chosen===1){
    cluster("이동",move);cluster("왼쪽 들기",[["KeyW","W"]],"left");
    cluster("오른쪽 들기",[["KeyS","S"]],"right")
  }else{
    cluster("1P 이동",move,"left");cluster("들기",[["KeyW","W"]],"left");
    cluster("2P 이동",[["ArrowLeft","←"],["ArrowRight","→"]],"right");
    cluster("들기",[["ArrowUp","↑"]],"right")
  }
  cluster("문어 떼기",[["Space","Space"]])
}
const valid=new Set(["KeyA","KeyD","KeyW","KeyS","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"]);
window.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  const code=e.code;
  if(code==="Space"&&e.target.matches("button:focus-visible"))return;
  if(valid.has(code)||code==="Escape")e.preventDefault();
  if(e.repeat)return;
  if(code==="KeyM"){toggleSound();return}
  if(code==="Escape"||code==="KeyP"){pause();return}
  if(scene==="title"){
    if(code==="Digit1"||code==="Numpad1")start(1);
    else if(code==="Digit2"||code==="Numpad2")start(2);
    return
  }
  if(code==="KeyR"){start(chosen);return}
  if(scene==="result"&&(code==="Enter"||code==="Space")&&document.activeElement===document.body){start(chosen);return}
  if(scene!=="play"&&scene!=="ready"||!valid.has(code))return;
  if(chosen===2&&(code==="ArrowDown"||code==="KeyS"))return;
  keys.add(code);down(code)
});
window.addEventListener("keyup",e=>keys.delete(e.code));
function advice(){
  const g=game,x=g.x,solo=chosen===1,input=readInputs();
  const liftRight=solo?"S":"↑",move=solo?"D":"D + →";
  if(g.grip){
    if(g.grip===2&&g.gateState!=="clear")return ["차단기","뽀글이가 문을 열어요! 이동 키를 놓고 초록불을 기다려요.","rush"];
    if(input.left>0||input.right>0||g.strain>26)
      return [g.grip===1?"간판에 착!":"초록불!","이동 키를 놓고 Space로 달래요. 계속 당기면 튕겨요!","rush"];
    return g.grip===1?["간판에 착!","Space로 살살 떼고 다시 걸어요.","ok","Space"]:["초록불!","Space로 고리를 놓고 통과해요.","ok","Space"]
  }
  if(g.gateState==="opening")return ["정지","아직 빨간불이에요. 차단기가 다 올라가면 걸어요.","bad"];
  if(g.notification&&g.notification.kind==="bad")return ["앗!",g.notification.message,"bad"];
  if(chosen===2&&Math.abs(g.balance)>.4&&Math.abs(g.v)<115)
    return ["발맞추기","왼쪽은 D, 오른쪽은 →를 동시에 꾹 눌러요.","rush","KeyD ArrowRight"];
  if(x<308)return ["해맞이 항구",solo?"D를 길게 눌러 출발! 물 60L 이상을 지켜요.":"두 사람이 D와 →를 함께 꾹 눌러 출발해요.","info",solo?"KeyD":"KeyD ArrowRight"];
  if(x<564)return ["오르막 준비","앞발이 계단에 닿으면 왼쪽을 들어요.","rush","KeyW"];
  if(x<1136)return ["오르막","걸으면서 W를 꾹! 왼쪽을 높여 수조를 맞춰요.","rush","KeyW"];
  if(x<1350)return ["평지","W를 놓고 두 발을 맞춰요.","ok"];
  if(x<1480)return ["생선 냄새","뽀글이가 간판을 노려요!","rush"];
  if(g.filling)return ["급수 중","잠깐만 더! 물이 차오르고 있어요.","ok"];
  if(g.notification&&g.notification.kind==="ok"&&x<1900)return ["출발!",g.notification.message+"   "+move+" 키로 전진해요.","ok",solo?"KeyD":"KeyD ArrowRight"];
  if(x>=1800&&x<2274&&!g.usedFountain&&g.water<99.99){
    if(x<2056)return ["무료 급수","수조 위에 수도꼭지가 오면 잠깐 멈춰요.","info"];
    return ["여기서 정지","이동 키를 놓으면 물을 채워 줘요.","ok"]
  }
  if(x>=2370&&x<2660)return ["앞에 차단기","고리를 잡으면 이동 키를 놓고 초록불을 기다려요.","rush"];
  if(x>=3080&&x<3410)return ["내리막 준비","계단에서 "+liftRight+" 키로 오른쪽을 들어요.","rush",solo?"KeyS":"ArrowUp"];
  if(x>=3410&&x<3990)return ["내리막","걸으면서 "+liftRight+" 키를 꾹! 오른쪽을 높여 수조를 맞춰요.","rush",solo?"KeyS":"ArrowUp"];
  if(x>=3990&&x<4210)return ["평지",liftRight+" 키를 놓고 수평을 잡아요.","ok"];
  if(x>=4210)return ["거의 다 왔어요!",move+" 키를 꾹 누르고 출렁다리를 건너요.","ok",solo?"KeyD":"KeyD ArrowRight"];
  if(g.notification)return ["뽀글이",g.notification.message,g.notification.kind];
  if(g.water<70)return ["물 부족","급하게 멈추거나 꺾으면 물이 넘쳐요!","bad"];
  return ["운반 중",move+" 키로 걸어요. 물이 덜 출렁이게 발을 맞춰요.","info",solo?"KeyD":"KeyD ArrowRight"]
}
function label(id,value){if($(id).textContent!==value)$(id).textContent=value}
function refresh(){
  const g=game,q=Math.floor(g.water),s=Math.max(0,Math.ceil(g.limit-g.time));
  const percent=Math.min(100,Math.round(g.x/track.length*100));
  const water=q+"%",p=percent+"%";
  label("litres",q+"L");label("clock",s+"초");label("progress",p);
  if($("liquid").style.width!==water){
    $("liquid").style.width=water;$("gauge").setAttribute("aria-valuenow",String(q))
  }
  $("litres").parentElement.classList.toggle("danger",q<70);
  $("clock").parentElement.classList.toggle("danger",s<=15);
  if($("travel").style.width!==p){$("travel").style.width=$("pin").style.left=p}
  const [badge,hint,kind,focus=""]=advice();
  if(hint!==lastHint||kind!==lastKind){
    label("badge",badge);label("hint",hint);$("callout").dataset.kind=kind;
    lastHint=hint;lastKind=kind;
    for(const el of buttons)el.classList.toggle("need",focus.includes(el.dataset.id));
  }
  for(const el of buttons){
    const code=el.dataset.id,solo=chosen===1;
    const alias=solo?({KeyA:"ArrowLeft",KeyD:"ArrowRight",KeyW:"ArrowUp",KeyS:"ArrowDown"})[code]:null;
    el.classList.toggle("active",!!(pressed(code)||alias&&pressed(alias)))
  }
}
function finish(){
  const g=game,won=g.state==="won",limit=chosen===1?40:45;
  const stars=won?1+Number(g.water>=85)+Number(g.time<=limit):0;
  const water=Math.floor(g.water*10)/10;
  const path="octopus-moving-day-best-v1-"+chosen;
  let top;
  try{top=JSON.parse(localStorage.getItem(path))}catch(_){}
  if(!top||!(top.stars>0&&top.time>0&&top.water>=minimum))top=null;
  const record=won&&(!top||stars>top.stars||stars===top.stars&&(water>top.water||water===top.water&&g.time<top.time));
  if(record){
    top={stars,water,time:g.time};
    try{localStorage.setItem(path,JSON.stringify(top))}catch(_){}
  }
  setScene("result");
  label("rank",won?(["","무사 도착","숙련된 이사꾼","항구 최고의 이사꾼"][stars]):"운반 중단  ·  "+Math.floor(g.x/track.length*100)+"%");
  label("outcome",won?"이사 성공!":g.endReason==="clock"?"시간 초과!":"물이 부족해요!");
  const why=won?"뽀글이가 새집에 도착했어요.\n별 하나씩! 도착 · 85L 이상 · "+limit+"초 이내":
    g.endReason==="clock"?"시간이 다 됐어요.\n"+(chosen===1?"D를 꾹 눌러 계속 걸어요.":"D와 →를 함께 눌러야 빨라져요."):
    g.gateBumps?"차단기에 쿵! 최소 60L가 필요해요.\n초록불에 Space로 문어를 떼어 보세요.":
    "최소 60L가 필요해요.\n오르막은 W, 내리막은 "+(chosen===1?"S":"↑")+" 키로 균형을 잡아요.";
  label("why",why);
  const starBox=document.querySelector(".stars");starBox.hidden=!won;
  [...starBox.children].forEach((el,i)=>el.classList.toggle("achieved",i<stars));
  label("finalWater",water.toFixed(1)+"L");label("finalTime",g.time.toFixed(1)+"초");
  label("finalFill","+"+g.added.toFixed(1)+"L");
  label("best",top?(record?"새 기록! ":chosen+"P 최고 ")+top.stars+"★  ·  "+top.water.toFixed(1)+"L  ·  "+top.time.toFixed(1)+"초":"급수대 아래에서 멈추면 최대 28L 보충!");
  label("again",won?"한 번 더 운반하기":"다시 도전하기")
}
function frame(now){
  const elapsed=getFrame?clamp((now-getFrame)/1000,0,.1):0;getFrame=now;
  if(scene!=="pause"){
    phase+=elapsed;
    if(scene==="play"){
      lag+=elapsed;
      while(lag>=dt){
        game.advance(readInputs());pending.clear();lag-=dt;
        if(game.state!=="go"){finish();break}
      }
      if(scene==="play")band.arrange(game)
    }
    if(scene==="ready"||scene==="play")refresh();
    const follow=clamp(game.x/428,0,1);
    const lead=640-173*follow*follow*(3-2*follow);
    jolt=Math.max(0,jolt-elapsed);
    camera=Math.round(game.x-lead+jolt*18*Math.sin(phase*108));
    Port.paint(ctx,()=>{
      port.draw(game,camera,phase);
      cast.draw(game,camera,phase,scene==="title")
    });
  }
  requestAnimationFrame(frame)
}
window.octopusState=()=>({screen:scene,muted:band.muted,audio:band.ctx?.state||"off",...game.summary()});
requestAnimationFrame(frame)
})();
