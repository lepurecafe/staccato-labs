/* World units are metres. State, sight lines and tactile cues are independent of the renderer. */
(function(root){
"use strict";
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const TAU=Math.PI*2;
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const smooth=t=>t*t*(3-2*t);
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const door={x:6.85,z:-2.74,y:1.37};
const targets=[
  {x:0,y:2.19,z:-6.65,label:"무대의 노랫소리",action:"물속 무대를 들여다본다"},
  {x:-6.735,y:2.22,z:-3.08,label:"마지막 공연 시각",action:"물속 시계를 읽는다"},
  door,
  {x:11.42,y:1.43,z:-2.73,label:"기다리던 사람",action:"물속의 얼굴을 바라본다"}
];
const story=[
  {date:"1996. 08. 17    ·    객석",name:"마지막 곡",text:"오래된 빗물 속에서 엄마가 노래한다.\n곡이 끝나자, 마이크를 가리고 내게 속삭인다.",line:"“분장실로 와. 문 번호는 오늘 공연이 끝난 시각이야.”",next:"왼쪽 벽의 시계 찾기"},
  {date:"1996. 08. 17    ·    종연",name:"밤 아홉 시 십칠 분",text:"텅 빈 시계에 바늘이 돌아왔다.\n긴바늘은 17분을, 짧은바늘은 아홉 시를 조금 넘겼다.",line:"“늘 그랬지. 엄마는 밤 아홉 시를 스물한 시라고 읽었다.”",next:"맞은편 분장실로 가기"},
  null,
  {date:"2026. 08. 17    ·    비가 그친 극장",name:"다녀왔어요",text:"서른 해 전의 엄마가, 물 너머로 지금의 나를 본다.\n기억 속에서 한 번도 들어 본 적 없는 말을 한다.",line:"“키가 많이 컸구나.”",next:"처음부터 다시 걷기"}
];
function blocked(x,z,open=true,pad=0){
  if(x>=6.39&&x<=7.33){
    return !open||Math.abs(z+2.75)>.48+pad;
  }
  if(x>7.33){
    if(x>11.86+pad||z< -4.12-pad||z>-.65+pad)return true;
    if(x>9.03&&x<11.94&&z> -1.115+pad)return true;
    if(Math.hypot(x-11.66,z+1.43)<.52-pad)return true;
    return false
  }
  if(x< -6.36-pad||x>6.41+pad||z< -5.21-pad||z>8.28+pad)return true;
  if(Math.abs(x)>4.47+pad&&z< -4.026-pad)return true;
  if(Math.abs(x)>1.487+pad&&Math.abs(x)<5.717-pad&&z>-.067+pad&&z<7.918-pad)return true;
  return false
}
function clearPath(p,q,open){
  const n=Math.ceil(distance(p,q)/.11);
  for(let i=1;i<=n;i++){
    const k=i/n;
    if(blocked(p.x+(q.x-p.x)*k,p.z+(q.z-p.z)*k,open,.15))return false
  }
  return true
}
function bounce(p,q){
  const portion=(p.eye-.007)/(p.eye+q.y-.014);
  return {x:p.x+(q.x-p.x)*portion,z:p.z+(q.z-p.z)*portion}
}
function waterAt(w,x,z){
  // Same centres and ellipses as the shader, allowing for its irregular shoreline.
  const fixed=Math.hypot(x*1.14,(z-1.51)*.89)<1.806;
  return fixed||!!(w&&Math.hypot(x-w.x,z-w.z)<w.r-.105)
}
function look(p,q) {
  const dx=q.x-p.x,dz=q.z-p.z;
  return {yaw:Math.atan2(-dx,-dz),pitch:Math.atan2((q.y??0)-p.eye,Math.max(.002,Math.hypot(dx,dz)))}
}
const onFloor=q=>({x:q.x,y:.007,z:q.z});
const isFront=p=>p.z<-.19&&p.z> -5.25&&p.x<6.54;
const inside=p=>p.x>7.38;
function route(s){
  const p=s.player,m=s.phase;
  if(m===0){
    if(Math.abs(p.x)>1.49||p.z<3.25){
      if(Math.abs(p.x)>1.49&&p.z>-.05&&p.z<7.92)return {x:p.x,y:.2,z:8.16,label:"먼저 뒷길로 돌아가세요"};
      if(Math.abs(p.x)>1.49&&p.z<.01)return {x:0,y:.3,z:p.z,label:"무대 앞을 지나 가운데 통로로"};
      if(Math.abs(p.x)>1.49)return {x:0,y:.3,z:8.13,label:"가운데 통로로"};
      return {x:0,y:.34,z:6.2,label:"객석 뒤쪽으로 물러서세요"}
    }
    return {...onFloor(bounce(p,targets[0])),label:"객석 사이 물웅덩이를 보세요"}
  }
  if(p.z>=-.19){
    if(Math.abs(p.x)>1.49&&p.z>=7.9)return {x:0,y:.4,z:8.12,label:"가운데 통로로"};
    return {x:Math.abs(p.x)>5.7?p.x:0,y:.39,z:-2.29,label:"객석을 지나 무대 앞으로"}
  }
  if(m===1){
    if(p.x< -4.41)return {x:-2.31,z:-2.81,y:.25,label:"시계에서 몇 걸음 물러서세요"};
    const q=bounce(p,targets[1]);
    return {...onFloor(q),label:"시계와 나 사이의 바닥을 비추세요"}
  }
  if(m===2)return {...door,label:"오른쪽 벽의 분장실 문으로"};
  if(p.x<7.38)return {x:8.32,y:.87,z:-2.75,label:"문을 지나 분장실로"};
  if(p.x>9.91)return {x:8.17,y:.5,z:-2.71,label:"화장대에서 한발 물러서세요"};
  return {...onFloor(bounce(p,targets[3])),label:"화장대 앞 바닥에 물을 옮기세요"}
}
function inspect(s,project){
  const p=s.player,m=s.phase,target=targets[m],point=m===2?door:onFloor(bounce(p,target));
  const virtual=m===2?target:{...target,y:.014-target.y};
  const mark=project(virtual.x,virtual.y,virtual.z);
  const wet=m!==2&&waterAt(s.water,point.x,point.z);
  const position=(m===0?Math.abs(p.x)<1.54&&p.z>2.4:
    m===1?isFront(p)&&p.x> -5.03:
    m===2?distance(p,door)<2.13&&isFront(p):
    inside(p)&&p.x<10.6);
  const inFrame=mark.visible&&Math.abs(mark.u-.5)<.39&&Math.abs(mark.v-.5)<.392;
  const ready=position&&inFrame&&(m===2||wet);
  return {ready,wet,position,inFrame,point,mark,target,virtual,route:route(s)}
}
function start(){
  return {player:{x:0,z:6.65,eye:1.58,yaw:0,pitch:-.157},time:0,phase:0,
    water:null,door:0,flash:0,turn:0,zoom:1,mode:"walk",shot:null,face:null,travel:0,
    steps:0,pours:0,misses:0,guide:false,focusCount:0}
}
function shift(s,dx,dz) {
  const p=s.player,ox=p.x,oz=p.z;
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.05));
  for(let i=0;i<n;i++){
    if(!blocked(p.x+dx/n,p.z,s.door>.92))p.x+=dx/n;
    if(!blocked(p.x,p.z+dz/n,s.door>.92))p.z+=dz/n
  }
  return Math.hypot(p.x-ox,p.z-oz)
}
function turnTo(s,q){
  const p=s.player;s.face={...look(p,q),fromYaw:p.yaw,fromPitch:p.pitch,t:0}
}
function take(s,spot){
  if(s.mode!=="walk"||!spot.ready)return false;
  if(s.phase===2){
    s.mode="lock";s.face=null;return true
  }
  s.mode="memory";s.shot={...look(s.player,spot.virtual),t:0,fromYaw:s.player.yaw,fromPitch:s.player.pitch};
  s.face=null;s.guide=false;s.focusCount++;return true
}
function pour(s,q){
  if(s.mode!=="walk")return "";
  if(!q)return "시선을 낮춰 바닥을 짚으세요.";
  if(distance(s.player,q)>6.1)return "조금 더 가까운 바닥을 짚으세요.";
  if(s.phase===3&&s.player.x<7.38)return "열린 문을 지나 분장실 안으로 들어가세요.";
  if(blocked(q.x,q.z,s.door>.92,.14)||!clearPath(s.player,q,s.door>.92))return "가구가 없는 바닥에 물을 부을 수 있어요.";
  s.water={x:q.x,z:q.z,r:0,age:0};s.pours++;return ""
}
function advance(s){
  if(s.mode!=="story")return;
  if(s.phase===3){Object.assign(s,start());return}
  s.phase++;s.mode="walk";s.shot=null;s.guide=false;
}
function unlock(s,code){
  if(s.mode!=="lock"||String(code)!=="2117"){if(s.mode==="lock")s.misses++;return false}
  s.phase=3;s.mode="walk";s.guide=false;turnTo(s,{x:9.65,y:1.33,z:-2.75});return true
}
function step(s,dt,input,event){
  const p=s.player;
  s.time+=dt;s.flash=Math.max(0,s.flash-dt*1.3);
  if(s.phase===3)s.door=Math.min(1,s.door+dt*1.02);
  if(s.water){s.water.age+=dt;s.water.r=Math.min(1.24,s.water.age*2.69)}
  if(s.mode==="memory"){
    const a=s.shot,k=smooth(clamp((a.t+=dt)/1.06,0,1));
    p.yaw=a.fromYaw+delta(a.fromYaw,a.yaw)*k;
    p.pitch=a.fromPitch+(a.pitch-a.fromPitch)*k;
    s.zoom=1+k*(s.phase===0?1.19:.51);
    if(s.phase===3){
      const last=s.turn;s.turn=smooth(clamp((a.t-1.15)/1.95,0,1));
      if(last<.66&&s.turn>=.66){s.flash=.32;event("notice")}
    }
    if(a.t>=(s.phase===3?4.46:2.11)){
      s.mode="story";event("story",s.phase)
    }
    return
  }
  if(s.mode!=="walk")return;
  s.zoom+=(1-s.zoom)*(1-Math.exp(-dt*6.5));
  if(s.face){
    const a=s.face,k=smooth(clamp((a.t+=dt)/.62,0,1));
    p.yaw=a.fromYaw+delta(a.fromYaw,a.yaw)*k;
    p.pitch=a.fromPitch+(a.pitch-a.fromPitch)*k;
    if(k===1)s.face=null
  }
  if(input.yaw||input.pitch)s.face=null;
  p.yaw=(p.yaw+input.yaw*dt*1.56)%TAU;
  p.pitch=clamp(p.pitch+input.pitch*dt*1.17,-1.45,1.17);
  const pace=dt*(input.fast?3.97:2.61)/Math.max(1,Math.hypot(input.x,input.y));
  const n=Math.sin(p.yaw),c=Math.cos(p.yaw);
  const moved=shift(s,(input.x*c-n*input.y)*pace,(-input.y*c-input.x*n)*pace);
  s.travel+=moved;
  if(s.travel>=.72){
    s.steps++;s.travel-=.72;event("step",waterAt(s.water,p.x,p.z))
  }
  p.eye+=((1.58+(moved>0?.016*Math.sin(s.travel/.72*TAU):0))-p.eye)*Math.min(1,dt*15);
}
root.Journey={start,step,shift,turnTo,advance,take,unlock,pour,look,inspect,targets,story,route,blocked,waterAt,bounce,distance,clamp,delta}
})(typeof window!=="undefined"?window:globalThis);
