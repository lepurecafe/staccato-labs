(function(){
"use strict";
const $=id=>document.getElementById(id);
const J=window.Journey,canvas=$("screen"),section=$("game");
const state=J.start(),score=new RainScore(),keys=new Set();
let view=null,last=0,modal=null,mouse=null,pad=null,joyX=0,joyY=0,entry="",noticeUntil=0,spot=null;
let focusAction="take",fps=0,frames=0,sampled=0,drawn=false;
const mobile=matchMedia("(pointer:coarse)").matches;
const write=(id,value)=>{const n=$(id);if(n.textContent!==value)n.textContent=value};
const hide=(id,val)=>{if($(id).hidden!==val)$(id).hidden=val};
function toast(text,secs=2.6){
  write("toast",text);noticeUntil=state.time+secs;hide("toast",false)
}
function clearKeys(){
  keys.clear();mouse=null;pad=null;joyX=joyY=0;$("pad").firstElementChild.style.transform=""
}
function readySound(){score.open()}
function mute(){
  score.toggle();$("sound").classList.toggle("muted",score.muted);
  $("sound").setAttribute("aria-label",score.muted?"소리 켜기":"소리 끄기");
  $("sound").setAttribute("aria-pressed",String(!score.muted))
}
function place(id,mark){
  const el=$(id);el.style.left=(mark.u*100)+"%";el.style.top=(mark.v*100)+"%"
}
function updateSpot(){
  view.prepare(state.player,state.zoom);spot=J.inspect(state,view.project);
}
function floorPour(point,swipe=false){
  if(state.mode!=="walk"||modal)return;
  if(swipe&&state.water&&point&&J.distance(point,state.water)<.081)return;
  const prev=state.water;
  const reason=J.pour(state,point);
  if(reason){if(!swipe)toast(reason);return}
  if(prev&&swipe){state.water.r=prev.r;state.water.age=prev.age}
  view.ripple(point.x,point.z,state.time);
  score.event("pour");noticeUntil=0;
  if(!swipe&&state.phase===0)toast("처음부터 고여 있던 물에 무대가 비칩니다.",2.8)
}
function aimGuide(){
  if(!spot||state.mode!=="walk"||modal)return;
  const s=state,route=spot.route;
  s.guide=true;
  const target=spot.ready?spot.virtual:route;
  J.turnTo(s,target);
  toast(spot.ready?"지금 기억을 살펴보세요.":route.label,2.7)
}
function empty(){
  if(state.water){
    view.ripple(state.water.x,state.water.z,state.time);state.water=null;score.event("empty");toast("옮긴 물을 다시 병에 담았습니다.",1.7)
  }else toast("처음 고여 있던 물은 그대로 두세요.",1.9)
}
function journal(){
  const notes=[
    ["01　마지막 곡","엄마의 노래가 끝나던 시각이 분장실 문 번호다. 무대를 등지지 않고 왼쪽 벽을 보면 고장 난 시계가 있다."],
    ["02　종연","시계가 밤 9시 17분을 가리켰다. 엄마는 늘 24시간제로 시간을 읽었다."],
    ["03　분장실","화장대에는 거울과 편지가 남아 있다. 바닥에 물을 옮기면 누가 여기에 앉아 있었는지 보일 것이다."]
  ];
  const found=Math.min(2,state.phase);
  $("journal").replaceChildren();
  for(let j=0;j<3;j++){
    const title=document.createElement("h3"),p=document.createElement("p");
    const discovered=j<found;
    title.textContent=discovered?notes[j][0]:"0"+(j+1)+"　·　·　·";
    p.textContent=discovered?notes[j][1]:j===found?["객석 가운데의 물에 무대를 비춰 보자.","바늘을 잃은 시계를 물에 비춰 보자.",state.phase===3?notes[j][1]:"종연 시각을 기억해 분장실 문을 열자."][j]:"아직 찾지 못한 기억";
    $("journal").append(title,p)
  }
}
function closePanel(){
  if(state.mode==="lock")state.mode="walk";
  modal=null;hide("curtain",true);section.classList.remove("dialog");clearKeys();last=performance.now();
  canvas.focus({preventScroll:true})
}
function showPanel(which){
  if(!["walk","lock"].includes(state.mode))return;
  modal=which;clearKeys();section.classList.add("dialog");
  for(const id of ["instructions","journal","lock"])hide(id,id!==which);
  if(which==="lock"){
    entry="";displayCode();write("error","");
    write("heading","은하극장　/　무대 오른쪽");write("title","한서린의 분장실")
  }else if(which==="journal"){
    journal();write("heading","기억의 조각　/　"+Math.min(3,state.phase)+"장");write("title","젖은 수첩")
  }else{
    write("heading","은하극장　/　관람 안내");write("title","비가 그친 극장")
  }
  hide("curtain",false);$("sheet").scrollTop=0;$("sheet").focus({preventScroll:true})
}
function displayCode(){
  write("digits",entry.padEnd(4,"·"))
}
function code(input){
  if(modal!=="lock")return;
  if(input==="erase"){entry=entry.slice(0,-1);write("error","")}
  else if(input==="confirm"){
    if(entry.length!==4){write("error","네 자리 숫자를 입력하세요.");return}
    if(J.unlock(state,entry)){
      score.event("open");closePanel();toast("잠금이 풀렸습니다. 문 안으로 들어가세요.",2.9);return
    }
    score.event("wrong");
    write("error",state.misses>1?"밤 아홉 시를 24시간제로 바꾸어 보세요.":"열리지 않습니다. 시계는 밤 9시 17분이었어요.");
    entry=""
  }else if(entry.length<4&&/^\d$/.test(input)){
    entry+=input;score.event("digit",+input);write("error","")
  }
  displayCode()
}
for(const digit of ["1","2","3","4","5","6","7","8","9","erase","0","confirm"]){
  const b=document.createElement("button");b.type="button";
  if(digit.length>1)b.className="minor";
  b.textContent=digit==="erase"?"지우기":digit==="confirm"?"열기":digit;
  b.addEventListener("click",()=>code(digit));$("keys").appendChild(b)
}
function take(){
  if(state.mode!=="walk"||modal)return;
  updateSpot();
  if(!J.take(state,spot)){aimGuide();return}
  noticeUntil=0;clearKeys();
  if(state.phase===2){showPanel("lock");return}
  section.classList.add("cinema");
  write("reveal",["1996년 여름, 마지막 노래","종연　·　밤 9시 17분","",""][state.phase]);
  hide("reveal",state.phase===3);score.event("memory",state.phase)
}
function story(m){
  const page=J.story[m];
  hide("reveal",true);
  write("date",page.date);write("memory",page.name);write("text",page.text);write("line",page.line);
  write("continue",page.next+(mobile?"":"　↵"));
  hide("leave",m!==3);hide("story",false);
  if(m===3)score.event("end");$("story").scrollTop=0;clearKeys()
}
function resumeWalk(){
  if(state.mode!=="story")return;
  J.advance(state);clearKeys();hide("story",true);section.classList.remove("cinema");
  if(state.phase===1)toast("통로를 따라 무대 앞으로 걸어가세요. F로 방향을 볼 수 있습니다.",3.34);
  if(state.phase===2)toast("맞은편의 불 켜진 분장실 문을 찾으세요.",2.66);
  last=performance.now();canvas.focus({preventScroll:true});updateSpot()
}
function restart(){
  closePanel();Object.assign(state,J.start());noticeUntil=0;view.ripple(0,0,-20);
  updateSpot()
}
function updateUI(){
  const p=state.player,m=state.phase,a=spot;
  if(state.mode!=="walk"||modal)return;
  hide("toast",state.time>noticeUntil);
  write("count",Math.min(2,m)+" / 3");
  write("place",p.x>=7.34?"분장실　·　2026. 08. 17":"은하극장　·　2026. 08. 17");
  const guideMark=view.project(a.route.x,a.route.y,a.route.z);
  const showRing=state.guide&&guideMark.visible&&!a.ready;
  if(showRing)place("beacon",guideMark);
  hide("beacon",!showRing);$("guide").classList.toggle("active",state.guide);
  $("aim").classList.toggle("pour",!a.ready&&a.position&&m!==2);
  hide("aim",a.ready);
  let chapter=["첫 번째 기억","두 번째 기억","은하극장","세 번째 기억"][m];
  let sub="",label="",key="";
  if(a.ready){
    sub=["엄마가 노래했던 무대는 비어 있다. 그런데 물속에는…","바늘이 사라진 시계가 물속에서 다시 간다.","엄마는 시간을 24시간제로 읽었다.","아무도 없는 화장대 앞에 누군가 있다."][m];
    focusAction="take";label=m===2?"분장실 잠금 풀기":a.target.action;key="E"
  }else if((m===1||m===3)&&a.position&&!a.wet){
    sub=m===1?"왼쪽 벽의 시계와 나 사이에 물을 부으세요.":"화장대와 나 사이에 물을 옮기세요.";
    if(state.water&&state.water.age>1.35)sub="물에 "+(m===1?"시계가":"얼굴이")+" 비치도록 걷거나 물을 다시 부으세요.";
    focusAction="pour";label=state.water?"화면 중앙에 물 옮기기":"화면 중앙에 물 붓기";key="Space"
  }else{
    sub=a.route.label;
    if(m===1&&p.z>=-.19)sub="객석을 지나 무대 앞에서 왼쪽 시계를 찾으세요.";
    if(a.position&&a.wet)sub="발밑의 물에 비친 "+(m===1?"시계를":m===0?"무대를":"사람을")+" 바라보세요.";
    focusAction="face";label=m===2?"분장실 쪽 보기":m===3?"화장대 쪽 보기":m===1?"시계로 가는 방향 보기":"물웅덩이 찾기";key="F"
  }
  write("chapter",chapter);write("subtitle",sub);
  write("actionLabel",label);write("actionKey",key);
  $("mainAction").classList.toggle("ready",a.ready);
  hide("guide",focusAction==="face"||a.ready)
}
function event(name,arg){
  if(name==="story")story(arg);
  else {
    if(name==="step"&&arg)view.ripple(state.player.x,state.player.z,state.time);
    score.event(name,arg)
  }
}
const gameplay=["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyE","KeyM","KeyQ","KeyF","KeyR","ShiftLeft","ShiftRight","Space","Enter","Escape","KeyH"];
addEventListener("keydown",e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||!view)return;
  const k=e.code;
  if(k==="Tab")return;
  if((k==="Space"||k==="Enter")&&["BUTTON","A"].includes(e.target.tagName)&&e.target.matches(":focus-visible"))return;
  readySound();
  if(modal){
    if(e.repeat)return;
    if(k==="Escape"||modal==="journal"&&k==="KeyQ"){e.preventDefault();closePanel();return}
    if(modal==="lock"){
      if(/^\d$/.test(e.key))code(e.key);
      else if(k==="Backspace"||k==="Delete")code("erase");
      else if(k==="Enter"||k==="NumpadEnter")code("confirm");
    }else if(k==="Enter")closePanel();
    e.preventDefault();return
  }
  if(!gameplay.includes(k))return;
  e.preventDefault();if(e.repeat)return;
  if(k==="KeyM"){mute();return}
  if(state.mode==="story"){if(["KeyE","Space","Enter","Escape"].includes(k))resumeWalk();return}
  if(state.mode!=="walk")return;
  if(k==="Escape"||k==="KeyH"){showPanel("instructions");return}
  if(k==="KeyQ"){showPanel("journal");return}
  if(k==="KeyE"||k==="Enter"){take();return}
  if(k==="KeyF"){aimGuide();return}
  if(k==="Space"){floorPour(view.floor());return}
  if(k==="KeyR"){empty();return}
  keys.add(k)
});
addEventListener("keyup",e=>keys.delete(e.code));
function pointerPos(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
canvas.addEventListener("pointerdown",e=>{
  if(!view||state.mode!=="walk"||modal||mouse)return;
  canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
  mouse={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,water:e.button===2};
  if(mouse.water)floorPour(view.floor(...pointerPos(e)))
});
canvas.addEventListener("pointermove",e=>{
  if(!mouse||e.pointerId!==mouse.id)return;
  if(mouse.water){floorPour(view.floor(...pointerPos(e)),true);return}
  const dx=e.clientX-mouse.x,dy=e.clientY-mouse.y;
  if(!mouse.drag&&dx*dx+dy*dy<10)return;
  mouse.drag=true;
  const sensitivity=2.54/Math.max(330,Math.min(innerHeight,innerWidth));
  const p=state.player;
  state.face=null;p.yaw-=dx*sensitivity;p.pitch=J.clamp(p.pitch-dy*sensitivity,-1.45,1.17);
  mouse.x=e.clientX;mouse.y=e.clientY;
});
canvas.addEventListener("pointerup",e=>{
  if(!mouse||e.pointerId!==mouse.id)return;
  const click=!mouse.drag&&!mouse.water;mouse=null;
  if(click){
    const [u,v]=pointerPos(e);
    if(spot.ready&&Math.abs(u-spot.mark.u)<.095&&Math.abs(v-spot.mark.v)<.142)take();
    else floorPour(view.floor(u,v))
  }
});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
canvas.addEventListener("lostpointercapture",()=>{mouse=null});
function movePad(e){
  if(e.pointerId!==pad)return;
  const b=$("pad").getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
  const len=Math.max(1,Math.hypot(x,y)/28);
  joyX=x/(len*28);joyY=-y/(len*28);
  $("pad").firstElementChild.style.transform="translate("+joyX*26+"px,"+(-joyY*26)+"px)"
}
$("pad").addEventListener("pointerdown",e=>{pad=e.pointerId;$("pad").setPointerCapture(pad);movePad(e)});
$("pad").addEventListener("pointermove",movePad);
$("pad").addEventListener("lostpointercapture",()=>{joyX=joyY=0;pad=null;$("pad").firstElementChild.style.transform=""});
addEventListener("pointerdown",readySound,{capture:true});
$("guide").onclick=aimGuide;
$("mainAction").onclick=()=>focusAction==="take"?take():focusAction==="pour"?floorPour(view.floor()):aimGuide();
$("sound").onclick=mute;$("book").onclick=()=>showPanel("journal");$("help").onclick=()=>showPanel("instructions");
$("resume").onclick=closePanel;$("restart").onclick=restart;$("close").onclick=closePanel;
$("curtain").onclick=e=>{if(e.target===$("curtain"))closePanel()};
$("continue").onclick=resumeWalk;
document.addEventListener("click",e=>{if(e.detail&&e.target.closest("button")&&!modal&&state.mode==="walk")canvas.focus({preventScroll:true})});
addEventListener("blur",clearKeys);
addEventListener("resize",()=>{if(view){view.resize();drawn=false}});
document.addEventListener("visibilitychange",()=>{score.visibility(document.hidden);last=0;clearKeys()});
function input(){
  const is=k=>Number(keys.has(k));
  return {x:is("KeyD")-is("KeyA")+joyX,y:is("KeyW")-is("KeyS")+joyY,fast:!!(is("ShiftLeft")||is("ShiftRight")),
    yaw:is("ArrowLeft")-is("ArrowRight"),pitch:is("ArrowUp")-is("ArrowDown")}
}
function error(message){
  $("loading").querySelector("p").textContent=message;
  $("loading").querySelector("i").hidden=true;
  hide("loading",false)
}
function frame(t){
  const dt=last?Math.min(.1,Math.max(0,(t-last)/1000)):0;last=t;
  if(document.hidden||modal&&drawn){requestAnimationFrame(frame);return}
  if(!modal)J.step(state,dt,input(),event);
  updateSpot();updateUI();score.update(state,spot);view.draw(state);drawn=true;
  if(t-sampled>1000){fps=Math.round(frames*1000/(t-sampled));sampled=t;frames=0}
  frames++;
  hide("loading",true);
  requestAnimationFrame(frame)
}
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();error("화면 연결이 끊어졌습니다. 잠시 후 자동으로 복구합니다.")});
canvas.addEventListener("webglcontextrestored",()=>location.reload());
function begin(){
  try{
    view=TheatreRenderer.create(canvas);
    frame(performance.now());
    window.theatreState=()=>JSON.parse(JSON.stringify({
      ...state,spot,modal,entryLength:entry.length,muted:score.muted,sound:score.ctx?.state||"waiting",fps,
      center:view.floor(),software:view.soft
    }))
  }catch(e){error("3D 극장을 열 수 없습니다. WebGL 2를 지원하는 최신 브라우저에서 하드웨어 가속을 켜고 다시 열어 주세요.");console.error(e)}
}
requestAnimationFrame(()=>requestAnimationFrame(begin))
})();
