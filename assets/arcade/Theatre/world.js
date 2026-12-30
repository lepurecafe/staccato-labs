/* Two aligned sets. The past has no floor so it can be observed from under the waterline. */
(function(g){
"use strict";
const T=g.THREE,Art=g.Palette,PI=Math.PI,tau=PI*2;
const planeGeo=new T.PlaneGeometry(1,1),cubeGeo=new T.BoxGeometry(1,1,1);
const discGeo=new T.CircleGeometry(1,48);
let ballGeo,potGeo;
const up=new T.Vector3(0,1,0);
function group(parent,x=0,y=0,z=0,yaw=0){
  const obj=new T.Group();parent.add(obj);obj.position.set(x,y,z);obj.rotation.y=yaw;return obj
}
function mesh(parent,geo,m,x=0,y=0,z=0,w=1,h=1,d=1){
  const obj=new T.Mesh(geo,m);parent.add(obj);obj.position.set(x,y,z);obj.scale.set(w,h,d);return obj
}
function box(o,x,y,z,w,h,d,m){return mesh(o,cubeGeo,m,x,y,z,w,h,d)}
function ball(o,x,y,z,w,h,d,m){return mesh(o,ballGeo,m,x,y,z,w,h,d)}
function panel(o,x,y,z,w,h,m){return mesh(o,planeGeo,m,x,y,z,w,h,1)}
function beam(o,from,to,r,m) {
  const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a),p=a.add(b).multiplyScalar(.5);
  const q=mesh(o,potGeo,m,p.x,p.y,p.z,r,d.length(),r);
  q.quaternion.setFromUnitVectors(up,d.normalize());return q
}
function pipe(o,pts,r,m){
  const p=new T.CatmullRomCurve3(pts.map(k=>new T.Vector3(...k)));
  return mesh(o,new T.TubeGeometry(p,pts.length*4,r,7,false),m);
}
function chunk(parent,vertices,uv,m){
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  if(uv)g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();return mesh(parent,g,m)
}
function quads(o,m,cols,rows,vertex){
  const data=[],uv=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const a=(x+i)/cols,b=(y+j)/rows;data.push(...vertex(a,b));uv.push(a,b)
    }
  }
  return chunk(o,data,uv,m);
}
function flatten(scene,root){
  root.updateMatrixWorld(true);
  const batches=new Map();
  const outside=new Map();
  root.traverse(n=>{
    if(!n.isMesh)return;
    if(n.geometry===cubeGeo||n.geometry===potGeo||n.geometry===ballGeo){
      if(!outside.has(n.material)){
        const m=n.material.clone();m.side=T.FrontSide;outside.set(n.material,m)
      }
      n.material=outside.get(n.material)
    }
    const key=n.material.id+"."+n.geometry.id;
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(n);
  });
  for(const batch of batches.values()){
    const a=batch[0];
    if(batch.length===1){
      const o=new T.Mesh(a.geometry,a.material);o.matrixAutoUpdate=false;o.matrix.copy(a.matrixWorld);
      scene.add(o);continue
    }
    const o=new T.InstancedMesh(a.geometry,a.material,batch.length);
    for(let i=0;i<batch.length;i++)o.setMatrixAt(i,batch[i].matrixWorld);
    o.computeBoundingSphere();scene.add(o)
  }
}
function createWorld(past,materials,soft){
  const rand=Art.sequence(76084),scene=new T.Scene(),root=new T.Group();
  const colorCache=new Map();
  function mat(color,map=null,shininess=9,unlit=false){
    const key=[color,map?.uuid??0,shininess,unlit].join(":");
    if(colorCache.has(key))return colorCache.get(key);
    const options={color,map,side:T.DoubleSide};
    const m=unlit?new T.MeshBasicMaterial(options):soft?new T.MeshLambertMaterial(options):new T.MeshPhongMaterial({...options,specular:shininess<=10?0x101011:0x3f3b2f,shininess});
    colorCache.set(key,m);return m;
  }
  const lit=(col,map=null)=>mat(col,map,1,true);
  const map=(tex,col=0xffffff)=>mat(col,tex);
  const gold=mat(past?0xeabc70:0xb98545,null,42),bronze=mat(past?0xb06c35:0x65503c,null,23);
  const brass=mat(past?0x764835:0x503a2f,null,11),dark=mat(0x171b21,null,27);
  const red=mat(past?0xb6152b:0x721f30),shadow=mat(past?0x6c111f:0x391c28);
  const wood=mat(past?0xd08a56:0x9c8175,materials.wood,23),dust=mat(0x625951);
  const bulb=lit(past?0xffedab:0xffce76),porcelain=mat(0xffdeb4),tile=mat(0x485156);
  const fabric=map(Art.plaster(past)),concert=map(Art.poster(past));
  const glints=[];
  const spotMat=new Map();
  function halo(o,x,y,z,size,color=0xffaa44,opacity=.55){
    const key=color+"."+opacity;
    if(!spotMat.has(key))spotMat.set(key,new T.SpriteMaterial({map:materials.glow,color,blending:T.AdditiveBlending,transparent:true,opacity,depthWrite:false,fog:false}));
    const sp=new T.Sprite(spotMat.get(key));sp.position.set(x,y,z);sp.scale.set(size,size,1);
    glints.push({sp,o});
  }
  function point(x,y,z,color,power,distance) {
    const q=new T.PointLight(color,power,distance,1.8);q.position.set(x,y,z);scene.add(q);return q
  }
  function lamp(o,x,y,z,size=1,active=true){
    const l=group(o,x,y,z);l.scale.setScalar(size);
    box(l,0,0,-.09,.22,.64,.12,bronze);box(l,0,-.23,.02,.32,.12,.3,brass);
    mesh(l,potGeo,active?bulb:dust,0,.03,.05,.116,.49,.116);
    for(const d of [-1,1])box(l,d*.107,0,.13,.024,.47,.03,bronze);
    for(const d of [-1,1])mesh(l,potGeo,bronze,0,d*.24+.01,.052,.165,.044,.165);
    ball(l,0,.35,0,.05,.098,.054,gold);
    if(active)halo(l,0,.055,.19,2.5,0xff9632,.69);
  }
  scene.background=new T.Color(past?0x452020:0x23333e);
  scene.fog=new T.FogExp2(past?0x542811:0x354451,past?.025:.043);
  const hemi=new T.HemisphereLight(past?0xffddb2:0xc8e7ff,past?0xd07853:0x8e8382,past?1.3:1.12);
  scene.add(hemi);
  const daylight=new T.DirectionalLight(past?0xffdea7:0x9ad2f1,past?1.45:1.65);
  daylight.position.set(-4,6,3);scene.add(daylight);
  point(-.9,3.5,-4.3,past?0xffb44f:0xffa149,past?29:8.5,9);
  point(-5.7,3.2,-2.52,past?0xffb654:0x74caff,past?20:10,6);
  point(6.05,2.45,-2.48,0xff9c46,5.9,4);
  point(10.8,2.57,-2.58,past?0xff9241:0xffb567,10.2,6.8);
  point(1.25,3.8,4.25,past?0xf7a746:0x91cdff,12,11);
  if(!past){
    let q=panel(root,0,-.005,0,14,18,mat(0xe2dfd3,materials.floor,44));q.rotation.x=-PI/2;
    q=panel(root,10.0,-.005,-2.5,6.2,5.2,mat(0xc1b69e,materials.floor,39));q.rotation.x=-PI/2;
  }
  function wainscot(parent,span,inset=false,base=0){
    const u=group(parent,0,base,0);
    box(u,0,1.47,-.09,span,2.98,.18,fabric);
    box(u,0,.57,.024,span,1.14,.065,wood);
    for(const y of [.1,.2,1,1.15]){
      box(u,0,y,.09,span,.055,.105,bronze);
      box(u,0,y+.055,.09,span,.022,.105,brass)
    }
    const count=Math.max(1,Math.round(span/.77));
    for(let i=0;i<=count;i++)box(u,span*(i/count-.5),.61,.08,.052,.76,.08,brass);
    if(inset)return;
    box(u,0,5.12,-.08,span,4.42,.15,fabric);
    for(const y of [3.62,3.81,6.15,6.66,7.11])box(u,0,y,.03,span,.12,.21,bronze);
    box(u,0,3.69,.142,span,.034,.07,gold);
  }
  // Balcony boxes, roof trusses, chipped gilding and columns.
  function pillar(parent,x,z){
    const o=group(parent,x,0,z);
    box(o,0,3.56,0,.46,7.12,.45,brass);
    for(const i of [-1,0,1])mesh(o,potGeo,bronze,i*.121,3.43,.206,.048,5.55,.056);
    for(const y of [.2,.62,.74,1.14,3.61,3.83,6,6.48,6.74]){
      box(o,0,y,0,.63,.11,.63,bronze);box(o,0,y-.058,0,.60,.036,.6,gold)
    }
    for(const k of [-1,1])box(o,k*.18,5.8,.225,.13,.65,.09,gold).rotation.z=-k*.53;
  }
  function windowBay(o,x,y,broken){
    const a=group(o,x,y,.075);
    const sky=lit(past?0x8c4a29:0x99c6d7);
    box(a,0,0,0,1.76,2.26,.064,brass);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      panel(a,i*.53,j*.67,.041,.47,.61,broken&&(i===0&&j===-1||i===1&&j===0)?dark:sky);
    }
    for(const s of [-1,1]){
      box(a,s*.74,0,.1,.1,2.52,.2,bronze);
      box(a,0,s*1.12,.11,1.91,.098,.24,gold);
    }
    if(!past)halo(a,0,0,.32,4.1,0x8cdfff,.21);
    for(let i=0;i<7;i++){
      const angle=PI/7*(i+.5);const xx=.72*Math.cos(angle),yy=1.13+Math.sin(angle)*.62;
      box(a,xx,yy,.02,.34,.13,.11,bronze).rotation.z=angle-PI/2
    }
  }
  const left=group(root,-7,0,0,PI*.5),right=group(root,7,0,0,-PI*.5);
  wainscot(left,18);
  wainscot(group(right,-6.23),5.54);wainscot(group(right,3.48),11.04);
  box(right,-2.73,4.99,-.06,1.57,4.45,.18,fabric);
  for(const side of [left,right]){
    for(const x of [-8,-6,-4.5,-.97,1.1,4.7,8.2])pillar(side,x,.06);
    for(const x of [-6.9,-2.7,2.7,6.45])windowBay(side,x,5.04,!past&&x<0);
    for(const x of [-5.1,.0,5.3,7.54])lamp(side,x,2.33,.24,1,past||x!==0);
    for(const x of [-7.16,1.85,6.4]){
      let p=panel(side,x,2.27,.087,1.1,1.62,concert);
      p.rotation.z=past?0:rand()*.1-.06;
      box(side,x,2.27,.055,1.16,1.68,.049,bronze)
    }
  }
  const back=group(root,0,0,9,PI);
  wainscot(back,14);wainscot(group(root,0,0,-9),14);
  for(const x of [-5.9,-2.2,2.2,5.9])pillar(back,x,.06);
  for(const x of [-4,0,4])windowBay(back,x,5.08,!past);
  box(back,0,1.36,.14,3.18,2.72,.21,dark);
  for(const q of [-1,1]){
    box(back,q*.73,1.3,.27,1.39,2.58,.1,wood);box(back,q*.73,1.88,.33,1.12,1.09,.06,bronze);
    box(back,q*.73,1.88,.37,1.03,.97,.08,mat(0x212832));lamp(back,q*1.89,2.14,.19,.91);
    box(back,q*.19,1.19,.43,.048,.4,.11,gold)
  }
  panel(back,0,3,.23,1.19,.45,lit(0xb9d6c8,Art.sign("","출구","","#132420","#b7ecca")));
  for(let i=0;i<6;i++){
    const z=-7.5+i*3;
    box(root,0,7,z,14,.33,.32,wood);
    for(let q of [-1,1])beam(root,[q*6.9,5.8,z],[q*4.75,7,z],.12,bronze);
  }
  box(root,0,7.4,0,14.3,.22,18.1,mat(past?0x54272b:0x232830));

  // The proscenium. The back curtain has a real pleated surface.
  const night=lit(past?0x25182c:0x101923),agedGold=past?bulb:gold;
  const stage=group(root,0,0,-5.64);
  box(stage,0,.35,-1.75,13.87,.74,3.42,wood);
  box(stage,0,.747,-1.67,13.78,.084,3.53,bronze);
  for(const y of [.12,.53,.67])box(stage,0,y,.035,13.96,.051,.092,brass);
  for(let i=-14;i<=14;i++){
    box(stage,i*.46,.35,.02,.031,.38,.06,bronze);
    if(i%2===0){
      const on=past||i===-2||i===8||i===-10;
      box(stage,i*.46,.84,-.008,.227,.115,.19,dark);
      ball(stage,i*.46,.89,.02,.089,.082,.089,on?bulb:bronze);
      if(on)halo(stage,i*.46,.91,.082,1.06,0xff9927,.52);
    }
  }
  box(stage,0,3.8,-3.10,12,6.05,.08,night);
  for(let i=0;i<190;i++){
    const x=rand()*9-4.5,y=rand()*4.81+.88,size=rand()**3*.035+.003;
    if(!past&&rand()<.65)continue;
    panel(stage,x,y,-3.026,size,size*1.63,past?bulb:bronze).rotation.z=PI/4;
  }
  function orbit(o,x,y,z,r,d,m,start=0,len=tau){
    return mesh(o,new T.TorusGeometry(r,d,8,48,len),m,x,y,z).rotateZ(start)
  }
  // Crescent on the back cloth, closely matching the concert poster.
  const moon=group(stage,0,3.62,-2.96);
  for(let i=0;i<52;i++){
    const a=i/52*tau,l=i%2?.37:.16,r=1.24+l/2;
    box(moon,Math.cos(a)*r,Math.sin(a)*r,-.02,l,.012,.014,past?bulb:bronze).rotation.z=a
  }
  orbit(moon,0,0,0,1.09,.014,agedGold);
  mesh(moon,discGeo,past?lit(0xffc062):bronze,0,0,.025,.93,.93,1);
  mesh(moon,discGeo,night,-.265,.223,.048,.94,.94,1);
  halo(moon,.51,-.64,.14,2.9,past?0xff7226:0x999bc3,past?.38:.1);
  for(const side of [-1,1]){
    const wing=group(stage,side*5.62,0,0);
    for(const w of [0,.64,-.59]){
      pillar(wing,w,-.09);
      for(let j=0;j<5;j++)box(wing,w,4.01+j*.27,.224,.089,.132,.04,gold).rotation.z=.785
    }
    lamp(wing,-side*.29,2.16,.43,1.35);
    const edge=(a,b,d=0)=>{
      const drape=1.21*Math.sin(b*PI*.91+.43);
      const x=side*(2.89+2.3*a+drape*(1-a));
      const y=.78+5.51*b+Math.sin(6.28*a+.4)*.058;
      const z=-.67-.38*b+.19*Math.cos(a*tau*6-.75*b)+.17*Math.sin(b*PI)+d;
      return [x,y,z]
    };
    quads(stage,red,108,19,edge);
    quads(stage,gold,30,19,(a,b)=>edge(a*.022,b,.015));
    quads(stage,shadow,78,12,(a,b)=>[side*(3.14+2.5*a+.4*Math.sin(b*PI)),.76+5.6*b,-2.39+.17*Math.sin(a*43+b*2)]);
    for(let i=0;i<2;i++){
      pipe(stage,[edge(0,.354-.018*i,.09),[side*4.5,2.31-.09*i,-.158],[side*5.12,2.47-.09*i,-.28]],.038,gold);
      beam(stage,[side*4.3,2.43,-.15],[side*(4.28-.12*i),2.02-.22*i,-.072],.027,gold);
      ball(stage,side*(4.28-.12*i),1.963-.22*i,-.072,.09,.174,.072,gold);
    }
    for(let j=0;j<3;j++){
      const z=1.1-j*.43;
      box(stage,side*5.66,.121*(j+1),z,1.76,.24*(j+1),.46,wood);
      box(stage,side*5.66,.245*(j+1),z,1.82,.032,.49,bronze)
    }
  }
  for(let i=-1;i<=1;i++){
    const drape=(a,b,d=0)=>[i*3.57+(a-.5)*3.84,6.26-(1-b)*(.73+Math.sin(a*PI)*.72),-.3+.077*Math.cos(27*a+4*b)+d];
    quads(stage,red,52,12,drape);quads(stage,gold,52,1,(a,b)=>drape(a,b*.042,.017));
    for(let j=0;j<15;j++){
      const pos=drape((j+.5)/15,0,.028);
      ball(stage,...pos,.034,.108,.051,gold)
    }
  }
  box(stage,0,6.3,.06,11.48,.4,.5,brass);
  for(const y of [6.02,6.26,6.47])box(stage,0,y,.22,11.35,.067,.32,bronze);
  for(let i=-18;i<=18;i++){
    const t=.32*Math.cos(i*.35);
    box(stage,i*.28,6.51,.12,.116,.516+t,.081,gold)
  }
  box(stage,0,5.9,.29,3.68,1.21,.22,bronze);
  panel(stage,0,5.9,.413,3.63,1.16,mat(0xfff4db,Art.sign("1 9 5 4  •  E U N H A","은 하 극 장","T H E A T R E","#2b1821")));
  for(const s of [-1,1]){
    for(let i=0;i<8;i++)ball(stage,s*(2.06+i*.36),6.17,.43,.063,.063,.067,past||i%3===0?bulb:bronze)
  }
  // Grand piano, stool, microphone and cable.
  const piano=group(stage,-2.22,.8,-1.63,.63);
  const lacquer=mat(0x16171a,null,36);
  for(let i=0;i<3;i++){
    const x=i===0?-.6:i===1?.6:0,z=i===2?-.78:.65;
    beam(piano,[x,.05,z],[x,.76,z],.06,lacquer);ball(piano,x,.047,z,.068,.054,.068,bronze)
  }
  box(piano,0,.78,.27,1.52,.35,1.32,lacquer);
  ball(piano,0,.8,-.43,.749,.184,.743,lacquer);
  box(piano,0,.948,.27,1.41,.026,1.2,bronze);
  box(piano,0,.735,.98,1.59,.095,.31,lacquer);
  for(let i=0;i<38;i++){
    box(piano,.035*(i-18.5),.796,1.01,.032,.048,.24,porcelain);
    if(![2,6].includes(i%7))box(piano,.035*(i-18),.83,.963,.026,.052,.16,dark)
  }
  const lid=group(piano,-.753,.97,0);lid.rotation.z=past?.55:.13;
  box(lid,.76,.03,.21,1.53,.064,1.4,lacquer);ball(lid,.76,.03,-.42,.76,.036,.733,lacquer);
  beam(piano,[.58,.96,.5],[.36,past?1.66:1.13,.56],.025,bronze);
  for(const s of [-1,1])box(piano,s*.25,.21,1.46,.047,.44,.32,brass);
  box(piano,0,.49,1.46,.69,.15,.37,dark);
  const mic=group(stage,.29,.79,-.58);
  mesh(mic,potGeo,dark,0,.028,0,.183,.05,.183);
  beam(mic,[0,.06,0],[0,1.35,0],.018,bronze);beam(mic,[0,1.34,0],[-.17,1.49,-.12],.021,dark);
  ball(mic,-.16,1.52,-.13,.057,.079,.051,gold);
  for(let i=-2;i<=2;i++)box(mic,-.16,1.52+i*.023,-.09,.08,.009,.03,dark);
  pipe(stage,[[.29,.82,-.58],[.58,.81,-.38],[1.12,.811,-.82],[1.58,.81,-.61],[2.52,.815,-1.47],[4.37,.81,-1.39]],.014,dark);
  // Separate seat banks leave a wide central aisle and an open crossing at the front.
  const upholstery=mat(past?0xb52c32:0x782b3a);
  for(const sign of [-1,1]){
    const carpet=panel(root,sign*3.65,.004,3.83,4.03,7.72,map(materials.carpet,past?0xffffff:0x966773));carpet.rotation.x=-PI/2;
    for(let row=0;row<6;row++)for(let j=0;j<4;j++){
      const x=sign*(2.205+j*.95),z=.58+row*1.325;
      const broken=!past&&(rand()<.085);
      const chair=group(root,x,0,z,broken?rand()*.32-.16:0);
      const back=group(chair,0,.49,.29);
      back.rotation.x=broken?-1.36:.119;
      box(back,0,.23,0,.78,.72,.14,wood);
      ball(back,0,.578,0,.39,.134,.069,wood);
      box(back,0,.26,-.074,.73,.68,.139,upholstery);ball(back,0,.558,-.069,.363,.116,.068,upholstery);
      box(back,0,.425,.074,.146,.068,.021,bronze);
      for(const s of [-1,1]){
        box(back,s*.397,.234,0,.042,.65,.091,bronze);
        box(chair,s*.407,.32,.034,.064,.63,.318,dark);
        box(chair,s*.407,.6,-.002,.092,.091,.73,wood);
        box(chair,s*.407,.05,.021,.09,.1,.62,brass)
      }
      box(chair,0,.39,-.035,.78,.121,.56,upholstery);
      ball(chair,0,.432,-.28,.375,.072,.079,upholstery)
    }
  }
  // Clock with missing hands and an access door built into the side wall.
  const clock=group(left,3.08,2.22,.128);
  for(let j=0;j<3;j++){
    mesh(clock,potGeo,[brass,gold,bronze][j],0,0,j*.039,.608-j*.031,.1,.608-j*.031).rotation.x=PI/2;
  }
  mesh(clock,discGeo,(past?lit:mat)(0xffffff,Art.clockFace(past)),0,0,.141,.507,.507,1);
  box(clock,0,-.79,0,1.12,.334,.097,brass);
  panel(clock,0,-.79,.063,1.11,.329,lit(past?0xffe2a9:0x889993,Art.sign("",past?"21  ·  17":"종  연","","#23181a","#ffdf91")));
  const jamb=group(right,-2.75);
  for(const s of [-1,1]){
    box(jamb,s*.809,1.435,.09,.177,2.876,.22,wood);
    box(jamb,s*.79,1.434,.21,.049,2.876,.037,gold)
  }
  box(jamb,0,2.781,.065,1.849,.253,.27,bronze);
  box(jamb,0,3.103,.058,1.686,.556,.156,brass);
  panel(jamb,0,3.103,.141,1.674,.555,lit(0xffdfaa,Art.sign("","분 장 실","","#342329")));
  lamp(jamb,1.049,2.17,.234,.88,true);
  const door=group(scene,6.98,0,-2.75,-PI/2);
  box(door,0,1.361,0,1.479,2.722,.126,wood);
  for(const y of [.61,1.955]){
    box(door,0,y,.059,1.25,1.076,.052,brass);box(door,0,y,.09,1.18,.988,.065,wood)
  }
  panel(door,0,1.975,.132,.782,.256,mat(0xffffff,Art.sign("","한 서 린","","#302425")));
  box(door,.481,1.25,.16,.157,.341,.075,bronze);ball(door,.481,1.27,.239,.064,.069,.063,gold);
  box(jamb,1.029,1.403,.201,.341,.439,.184,dark);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(jamb,1.03+.079*(i-1),1.386+.076*(j-1),.311,.061,.063,.07,bronze);
  box(jamb,1.03,1.55,.306,.224,.033,.024,bulb);

  // The dressing room is a walkable extension of the auditorium.
  const room=group(root,10,0,-2.52);
  for(const s of [-1,1]){
    wainscot(group(room,0,0,s*2.59,s===1?PI:0),6.04,true);
    lamp(room,0,2.36,s*2.325,.77,false)
  }
  box(room,0,3.192,0,6.23,.47,5.22,tile);
  for(const s of [-1,1])box(room,0,2.944,s*2.431,6.06,.134,.169,wood);
  const vanity=group(room,2.98,0,0,-PI/2);
  wainscot(vanity,5.22,true);
  box(vanity,0,1.752,.051,2.81,1.792,.115,wood);
  box(vanity,0,1.74,.115,2.59,1.684,.069,bronze);
  const mirror=Art.canvas(768,492,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h);
    for(const [i,col] of [[0,"#202e37"],[.3,"#879796"],[.4,"#57656c"],[.6,"#2a3646"],[1,"#70868c"]])g.addColorStop(i,col);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle="#fbf9d91f";c.beginPath();c.moveTo(286,0);c.lineTo(380,0);c.lineTo(90,h);c.lineTo(0,h);c.fill();
    c.fillStyle="#fbf9d911";c.beginPath();c.moveTo(411,0);c.lineTo(442,0);c.lineTo(152,h);c.lineTo(121,h);c.fill();
    if(!past)for(let j=0;j<5;j++){
      let x=610,y=147;c.lineWidth=2;c.strokeStyle="#ebdec682";c.beginPath();c.moveTo(x,y);
      const a=2*PI*j/5;
      for(let i=0;i<13;i++)c.lineTo(x+=Math.cos(a)*21+rand()*14-7,y+=Math.sin(a)*19+rand()*13-6);c.stroke()
    }
  });
  panel(vanity,0,1.73,.16,2.34,1.47,map(mirror));
  for(const s of [-1,1]){
    box(vanity,s*.897,.434,.422,.668,.865,.647,wood);
    for(let j=0;j<3;j++){
      box(vanity,s*.89,.197+j*.247,.752,.615,.202,.047,brass);ball(vanity,s*.88,.193+j*.248,.799,.037,.037,.052,bronze)
    }
    panel(vanity,s*1.945,1.842,.113,.853,1.335,s<0?map(Art.poster(past,true)):concert);
    for(let j=0;j<7;j++){
      const x=j<5?s*1.31:s*(j===5?.91:.42),y=j<5?1.142+j*.323:2.558;
      const on=past||(s<0?j%2:j%3)!==0;
      ball(vanity,x,y,.192,.071,.079,.081,on?bulb:porcelain);
      if(on)halo(vanity,x,y,.287,1,0xffaa38,.38);
    }
  }
  box(vanity,0,.891,.42,2.743,.097,.809,bronze);
  for(let i=0;i<11;i++){
    const x=(i%2?1:-1)*(.46+rand()*.72),z=.261+rand()*.39,h=.045+rand()*.128;
    mesh(vanity,potGeo,i%3===1?porcelain:i%3===0?red:brass,x,.94+h/2,z,.041,h,.041);
    mesh(vanity,potGeo,gold,x,.94+h,z,.043,.029,.043)
  }
  panel(vanity,0,.959,.532,.397,.231,mat(0xdfc8a4)).rotation.x=-PI/2;
  const chair=group(vanity,1.09,0,1.32,.32);
  mesh(chair,potGeo,bronze,0,.078,0,.238,.107,.238);beam(chair,[0,.11,0],[0,.49,0],.071,brass);
  mesh(chair,potGeo,red,0,.55,0,.295,.183,.295);
  const dresses=group(room,.15,0,-2.171);
  for(let d of [-1,1]){
    beam(dresses,[d*1.57,.1,0],[d*1.57,2.18,0],.043,bronze);
    box(dresses,d*1.57,.068,0,.116,.091,.619,wood)
  }
  beam(dresses,[-1.67,2.17,0],[1.67,2.17,0],.035,bronze);
  for(let i=0;i<8;i++){
    const coat=group(dresses,-1.19+i*.334,0,0,-1.18);
    beam(coat,[0,2.163,0],[0,2,0],.017,bronze);
    for(let s of [-1,1])beam(coat,[0,2,0],[s*.286,1.847,0],.017,wood);
    quads(coat,[shadow,dark,mat(0x376263),dust][i%4],25,13,(a,b)=>[Math.cos(a*tau)*(.28-Math.sin(b*6.7-1)*.078),1.841-1.52*b+.027*Math.sin(a*19),Math.sin(a*tau)*(.12+.039*Math.sin(a*31))])
  }
  const prop=group(room,0,0,2.169,.18);
  for(const x of [-.46,.54,1.4]){
    const h=.31+rand()*.43;
    box(prop,x,h/2,0,.81,h,.59,wood);
    for(const s of [-1,1])box(prop,x+s*.313,h/2,0,.071,h+.017,.608,brass)
  }
  if(!past){
    // Scatter torn programs along the aisles, leaving the puzzle targets clear.
    const paper=mat(0xc3b290),flyer=concert,board=mat(0x483424,materials.wood);
    for(let k=0;k<110;k++){
      const x=rand()*12.7-6.35,z=rand()*13.25-5.13;
      if((Math.abs(x)<1.96&&z>-1.44)||(z<-.72&&x<.98&&z> -4.42)||x>4.51&&z<-1.7)continue;
      const scrap=group(root,x,.012+rand()*.013,z,rand()*tau);
      if(k%7===0)box(scrap,0,.02,0,.091,.032,.53+rand()*.47,board);
      else {const l=k%4?.076+rand()*.151:.36;panel(scrap,0,0,0,l*.667,l,k%4?paper:flyer).rotation.x=-PI/2}
    }
    const sod=Art.canvas(512,256,(c,w,h)=>{
      c.save();c.scale(1,.5);const q=c.createRadialGradient(256,256,40,256,256,256);
      q.addColorStop(0,"#000000fa");q.addColorStop(.6,"#00000098");q.addColorStop(1,"#00000000");
      c.fillStyle=q;c.fillRect(0,0,512,512);c.restore()
    });
    const shade=new T.MeshBasicMaterial({map:sod,transparent:true,depthWrite:false,opacity:.68});
    for(const x of [-3.63,3.63]){
      for(let j=0;j<6;j++)panel(root,x,.008,1.325*j+.63,5.4,1.86,shade).rotation.x=-PI/2;
      panel(root,x,.008,-5.24,9.5,1.342,shade).rotation.x=-PI/2;
    }
    for(const x of [-6.77,6.77])panel(root,x,.007,0,1.73,28,shade).rotation.x=-PI/2;
    for(const x of [-.28,3.1,-3.34])panel(root,x,.801,-6.97,3.16,2.35,shade).rotation.x=-PI/2;
    panel(room,2.42,.013,.057,2.65,4.11,shade).rotation.x=-PI/2;
    const beamMap=Art.canvas(256,512,(c,w,h)=>{
      for(let x=0;x<256;x++){
        const a=Math.pow(Math.sin(x/256*PI),1.2)*(.78+rand()*.22);
        const grad=c.createLinearGradient(0,0,0,h);
        grad.addColorStop(0,"rgba(190,231,255,"+a+")");grad.addColorStop(.76,"rgba(97,188,255,"+(.39*a)+")");grad.addColorStop(1,"rgba(97,188,255,0)");
        c.fillStyle=grad;c.fillRect(x,0,1,h)
      }
    });
    const rays=new T.MeshBasicMaterial({map:beamMap,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.11});
    for(const z of [-6.42,-2.71,2.76,6.88]){
      for(const k of [0,1]){
        quads(root,rays,1,1,(a,b)=>[-.52-6.32*b+(a-.5)*(3.65-1.63*b),.07+5.98*b,z+1.21*(1-b)+(a-.5)*k*1.72]);
      }
    }
  }
  flatten(scene,root);
  for(const {sp,o} of glints){o.localToWorld(sp.position);scene.add(sp)}
  // A singer built in layers so head, torso, arms and hem can move independently.
  function singer(x,y,z,yaw){
    const person=group(scene,x,y,z,yaw);
    const satin=mat(0xb21720,null,18),trim=mat(0xf7b949),skin=mat(0xffbe8c),hair=mat(0x23141c),silk=mat(0xffe7bc);
    const skirt=group(person);
    const profile=(a,b,d=0)=>{
      const r=.132+(1-b)**2*.29+.015*Math.cos(38*a)+d;
      return [r*Math.cos(a*tau),b*.965+.023+Math.cos(a*6.28*7)*.011,r*Math.sin(a*tau)*.8-.08*(1-b)]
    };
    quads(skirt,satin,64,14,profile);
    quads(skirt,trim,64,1,(a,b)=>profile(a,.035+.026*b,.003));
    const torso=group(person,0,.934,0);
    ball(torso,0,.186,0,.181,.295,.122,satin);
    mesh(torso,potGeo,gold,0,.044,0,.16,.045,.127);
    ball(torso,0,.358,0,.213,.089,.106,skin);
    beam(torso,[0,.35,0],[0,.527,0],.067,skin);
    const head=group(torso,0,.536,0);
    ball(head,0,.073,0,.136,.171,.132,skin);
    ball(head,0,.12,-.057,.153,.168,.143,hair);
    ball(head,-.044,.19,-.179,.112,.095,.077,hair);
    ball(head,-.047,.174,.058,.116,.062,.068,hair).rotation.z=.43;
    ball(head,.087,.179,.071,.076,.043,.062,hair).rotation.z=-.75;
    const eyes=group(head,0,.08,0);
    ball(head,0,.049,.122,.012,.016,.018,skin);
    pipe(head,[[-.032,.015,.121],[0,.009,.128],[.032,.015,.121]],.006,satin);
    for(const s of [-1,1]){
      ball(eyes,s*.054,.004,.123,.023,.012,.011,porcelain);
      ball(eyes,s*.053,.004,.132,.011,.012,.005,hair);
      ball(eyes,s*.053+.003,.008,.137,.0035,.0035,.002,bulb);
      pipe(eyes,[[s*.031,.006,.134],[s*.053,.016,.135],[s*.076,.011,.127],[s*.083,.015,.122]],.0037,hair);
      pipe(head,[[s*.032,.113,.127],[s*.058,.122,.119],[s*.079,.117,.107]],.004,hair);
      ball(head,s*.13,.053,0,.024,.039,.018,skin);
      ball(head,s*.143,.023,0,.016,.032,.017,trim);
      ball(head,s*.143,.0,0,.011,.017,.011,silk);
      ball(torso,s*.177,.33,0,.074,.071,.078,satin)
    }
    for(let i=0;i<11;i++){
      const a=i*PI/10;
      ball(torso,Math.cos(a)*.135,.391-Math.sin(a)*.087,.11*Math.sin(a),.014,.014,.014,silk)
    }
    const hands=[];
    for(const s of [-1,1]){
      const arm=group(torso,s*.186,.341,0);
      beam(arm,[0,0,0],[.074*s,-.236,.07],.054,skin);
      const elbow=group(arm,.074*s,-.236,.07);
      ball(elbow,0,0,0,.05,.05,.05,skin);
      beam(elbow,[0,0,0],[-.111*s,-.101,.219],.039,silk);
      ball(elbow,-.111*s,-.101,.237,.041,.052,.068,silk);
      hands.push({arm,elbow})
    }
    return {person,torso,head,skirt,hands,eyes}
  }
  const star=past?singer(0,.79,-6.65,.06):null,visitor=past?singer(11.42,0,-2.73,PI*.5):null;
  if(past){
    point(.59,2.66,-5.33,0xffdfba,4.2,3.5);
    point(10.25,1.98,-2.79,0xffe8c8,3.38,3.34)
  }
  const particles=[],motes=new T.BufferGeometry();
  for(let i=0;i<(past?270:750);i++)particles.push(rand()*12-6,rand()*5.1,rand()*15-7.5);
  motes.setAttribute("position",new T.Float32BufferAttribute(particles,3));
  const dustCloud=new T.Points(motes,new T.PointsMaterial({map:materials.glow,color:past?0xffbc58:0xb6ddff,size:past?.069:.037,transparent:true,opacity:past?.91:.73,blending:T.AdditiveBlending,depthWrite:false}));
  scene.add(dustCloud);
  function update(t,openness,turn,player){
    door.position.z=-2.75-openness*1.62;
    dustCloud.position.set(Math.sin(t*.13)*.21,.24*Math.sin(t*.24)+.15,Math.cos(t*.155)*.48);
    if(!past)return;
    star.torso.rotation.z=.04*Math.sin(2*t);
    star.head.rotation.set(-.12+.045*Math.cos(t*1.27),Math.sin(t*.71)*.26,.149);
    star.hands[1].arm.rotation.z=.28+.31*Math.cos(t*1.22);
    star.hands[0].elbow.rotation.x=1.43;
    star.hands[1].elbow.rotation.x=.39+.34*Math.sin(t*1.21);
    star.skirt.rotation.y=.061*Math.cos(t*.9);
    const direction=-PI/2+Math.atan2(player.z+2.73,Math.max(.1,11.42-player.x));
    visitor.person.rotation.y=PI/2+(direction-PI/2)*turn;
    const bow=Math.atan2(2.36,Math.max(1,Math.hypot(11.42-player.x,player.z+2.73)));
    visitor.head.rotation.set(turn*bow,-Math.min(.5,turn*(1-turn)*2.3),.06+.067*turn);
    star.eyes.scale.y=visitor.eyes.scale.y=1-.91*Math.pow(Math.max(0,Math.cos(t*1.61)),118);
    visitor.torso.rotation.z=.013*Math.sin(t*1.4);
    visitor.hands[1].arm.rotation.z=turn*1.47;visitor.hands[1].elbow.rotation.x=turn*2.09;
  }
  return {scene,door,update}
}
function buildSets(soft=false){
  ballGeo=new T.SphereGeometry(1,soft?9:16,soft?6:11);
  potGeo=new T.CylinderGeometry(1,1,1,soft?10:20);
  const shared={glow:Art.glow(),wood:Art.wood(),floor:Art.flooring(),carpet:Art.carpet()};
  return {now:createWorld(false,shared,soft),then:createWorld(true,shared,soft)}
}
g.TheatreSets={buildSets};
})(window);
