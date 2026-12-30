(function(){
"use strict";
const $=id=>document.getElementById(id);
const cards=[...$("shelf").querySelectorAll("button")];
const touchKeys=[
  [["스틱","이동"],["화면","투척"],["회수","공격"]],
  [["장소","채집"],["악보","편곡"],["화살표","이동"]],
  [["인원","선택"],["화살표","이동"],["Space","떼기"]],
  [["부대","선택"],["목적지","지정"],["전령","파견"]],
  [["스틱","이동"],["드래그","보기"],["바닥","물 붓기"]]
];
const games=[
  {name:"회수",type:"액션 로그라이트",accent:"#86eddc",players:"1인",
    pitch:"던진 칼은 적을 통과합니다. 여섯 자루를 벽에 꽂고, 적을 한 줄로 유인한 뒤 단번에 거둬들이세요.",
    alt:"여섯 갈래의 단검이 단풍잎 흩날리는 연무장의 검객에게 돌아온다.",
    keys:[["WASD","이동"],["좌클릭","투척"],["Space","회수"]]},
  {name:"여덟 마디의 도둑",type:"음악 잠입",accent:"#ffc478",players:"1인",
    pitch:"도시에서 채집한 소리를 여덟 마디에 배치하세요. 열차가 지날 때 철문을 열고, 종이 울릴 때 보석을 훔치세요.",
    alt:"미술관을 지나는 노란 코트의 도둑과 도시의 소리를 배치한 여덟 마디 악보.",
    keys:[["클릭","편곡"],["← →","이동"],["E","작업"]]},
  {name:"문어 이삿날",type:"물리 협동",accent:"#ff927d",players:"1~2인",
    pitch:"두 고양이가 수조를 들고 항구를 건넙니다. 문어가 간판을 잡아당겨도 수평을 맞춰 물 60L를 지키세요.",
    alt:"문어가 생선 간판을 붙들고 두 고양이가 물을 쏟지 않으려고 버틴다.",
    keys:[["1 · 2","인원"],["A D","이동"],["Space","떼기"]]},
  {name:"전령",type:"실시간 전술",accent:"#e6ce8d",players:"1인",
    pitch:"명령은 전령이 도착해야 효력을 냅니다. 안전한 돌다리와 매복이 있는 숲길을 골라 두 관문을 90초간 지키세요.",
    alt:"두 관문에 적들이 접근하는 동안 기마 전령이 돌다리 위를 달린다.",
    keys:[["1~3","부대"],["Enter","파견"],["Space","정지"]]},
  {name:"비가 그친 극장",type:"3D 탐색 퍼즐",accent:"#bbc7ff",players:"1인",
    pitch:"철거를 하루 앞둔 은하극장. 바닥에 물을 붓고 시선을 옮겨, 서른 해 전 엄마의 마지막 공연을 찾아보세요.",
    alt:"아무도 없는 극장 안에서 바닥의 물에만 공연 중인 가수가 비친다.",
    keys:[["WASD","이동"],["드래그","보기"],["E","조사"]]}
];
let selected=-1;
const getIndex=()=>Math.max(0,cards.findIndex(el=>el.dataset.id===location.hash.slice(1)));
function choose(i,remember=true){
  i=(i+games.length)%games.length;
  if(i===selected)return;
  const initial=selected<0;
  selected=i;
  const page=games[i],id=cards[i].dataset.id;
  const css=document.documentElement.style;
  css.setProperty("--accent",page.accent);
  css.setProperty("--accent-rgb",page.accent.slice(1).match(/../g).map(x=>parseInt(x,16)).join(","));
  $("still").src="covers/"+id+".jpg";$("still").alt=page.alt;
  $("screen").href=$("launch").href=id+"/index.html";
  $("screen").setAttribute("aria-label",page.name+" 시작");
  $("launch").setAttribute("aria-label",page.name+" 게임 시작");
  for(const key of ["name","players","pitch"])$(key).textContent=page[key];
  $("category").textContent=page.type;
  $("name").classList.toggle("long",page.name.length>6);
  $("index").textContent="0"+(i+1)+" / 05";
  $("input").replaceChildren();
  for(const [key,label] of (matchMedia("(pointer:coarse)").matches?touchKeys[i]:page.keys)){
    const group=document.createElement("span"),cap=document.createElement("kbd");
    cap.textContent=key;group.append(cap,document.createTextNode(label));$("input").append(group)
  }
  cards.forEach((card,n)=>card.setAttribute("aria-pressed",String(n===i)));
  if(!initial)for(const id of ["screen","copy"]){
    const node=$(id);node.classList.remove("enter");void node.offsetWidth;node.classList.add("enter")
  }
  if(remember&&location.hash!=="#"+id){
    try{history.replaceState(null,"","#"+id)}catch{location.hash=id}
  }
}
function openGame(){location.assign($("launch").href)}
cards.forEach((el,i)=>{
  el.addEventListener("click",()=>{
    if(i===selected){openGame();return}
    choose(i);
    if(matchMedia("(max-width:850px)").matches&&$("feature").getBoundingClientRect().top<0){
      $("feature").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"})
    }
  })
});
$("prev").onclick=()=>choose(selected-1);$("next").onclick=()=>choose(selected+1);
addEventListener("keydown",e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return;
  const n=e.code.match(/^(?:Digit|Numpad)([1-5])$/);
  if((n||e.code==="ArrowLeft"||e.code==="ArrowRight")&&e.target.closest("button"))e.target.blur();
  if(n){e.preventDefault();choose(+n[1]-1)}
  if(e.code==="ArrowLeft"||e.code==="ArrowRight"){
    e.preventDefault();choose(selected+(e.code==="ArrowLeft"?-1:1))
  }
  if((e.code==="Enter"||e.code==="NumpadEnter")&&!e.repeat){
    if(e.target.closest("a,button")&&e.target.matches(":focus-visible")&&!cards.includes(e.target))return;
    e.preventDefault();
    const i=cards.indexOf(e.target);
    if(i!==-1&&i!==selected&&e.target.matches(":focus-visible"))choose(i);else openGame()
  }
});
addEventListener("hashchange",()=>choose(getIndex(),false));
addEventListener("pageshow",()=>choose(getIndex(),false));
choose(getIndex(),false)
})();
