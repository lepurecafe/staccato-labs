// Static, seed-stable scenery for the 1280 × 720 playfield. Paint once per backing-store size.
window.paintCourt = function paintCourt(g) {
  'use strict';
  g.save();
  g.beginPath();
  g.rect(0, 0, 1280, 720);
  g.clip();
  g.lineJoin = 'round';
  const TAU = Math.PI * 2;
  let state = 0x391a3d69;
  function rng() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const range = (a, b) => a + (b - a) * rng();
  const pick = a => a[Math.floor(rng() * a.length)];
  function box(x, y, w, h, fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  function stops(gr, colors) {
    colors.forEach((color, i) => gr.addColorStop(i / (colors.length - 1), color));
    return gr;
  }
  function wash(x, y, w, h, ...colors) {
    return stops(g.createLinearGradient(x, y, x + w, y + h), colors);
  }
  function glow(x, y, w, h, ...colors) {
    g.save();
    g.translate(x, y);
    g.scale(w, h);
    box(-1, -1, 2, 2, stops(g.createRadialGradient(0, 0, 0, 0, 0, 1), colors));
    g.restore();
  }
  function shape(path, fill, stroke, width = 1) {
    if (typeof path === 'string') path = new Path2D(path);
    if (fill) {
      g.fillStyle = fill;
      g.fill(path);
    }
    if (stroke) {
      g.lineWidth = width;
      g.strokeStyle = stroke;
      g.stroke(path);
    }
  }
  function trace(pts, close = false) {
    const p = new Path2D();
    p.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]);
    if (close) p.closePath();
    return p;
  }
  const poly = (fill, ...pts) => shape(trace(pts, true), fill);
  const line = (color, width, ...pts) => shape(trace(pts), null, color, width);
  function oval(x, y, w, h, fill, stroke, width) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, 0, 0, TAU);
    shape(p, fill, stroke, width);
  }

  // Bedding lines rarely line up across courses. Broken corners cast short dark wedges.
  function slab(x, y, w, h) {
    const u = x + w, v = y + h;
    const nick = () => 0.9 + Math.pow(rng(), 5) * 7;
    const a = nick(), b = nick(), c = nick(), d = nick();
    const notch = x + w * range(.2,.8);
    const edge = [x, y+a, x+a, y, notch, y, notch+1.5, y+nick()*.55, notch+4, y,
      u-b, y, u, y+b, u-.6, y+.62*h, u, v-c, u-c, v, x+d, v, x, v-d, x+.5, y+.25*h];
    g.save();
    g.clip(trace(edge, true));
    const tone = Math.floor(range(-4, 5));
    const color = light => 'rgb(' + (26+tone+light) + ',' + (47+tone+light) + ',' + (57+tone+light) + ')';
    box(x, y, w, h, wash(x, y, w*.35, h, color(4),color(1),color(-3)));
    for (let i = 0; i < 9; i++) {
      const px = range(x-20, u-10), py = range(y,v), len = range(20,100);
      const depth = range(-6, 15);
      poly(i%3 ? '#0316270e' : '#76a9b00d',
        px,py, px+len*.6,py-depth*.1, px+len,py+depth,
        px+len*.5,py+depth*.8, px+len*.3, py+depth*.4);
    }
    for (let i = 0; i < 18; i++) {
      const px = range(x,u), py = range(y,v);
      box(px,py, range(1,9),rng()+.45, i%4 ? '#0a1a2626' : '#78b2c122');
    }
    line('#6d949d4a',1.25, x+.6, v-d-1, x+.6, y+a, x+a, y+.55, notch,y+.65);
    line('#93b5b839',.8, notch+4,y+.6,u-b,y+.5,u-.6,y+b);
    line('#07152299',1.6, x+1,v-d,x+d,v-.6,u-c,v-.8,u-.6,v-c,u-.8,y+b);
    if (rng()<.34) {
      const px = range(x+4,u-10);
      poly('#536e7544', px,y,px+4,y,px-3,y+6,px-12,y+8);
      line('#75969e33', .65, px+3, y+.7, px-4, y+6, px-13, y+8);
    }
    g.restore();
  }
  function floor() {
    box(0,0,1280,720,'#10232d');
    let y = -19;
    while (y < 720) {
      const h = Math.round(44 + (y/720)*24 + range(-6,7));
      let x = -Math.floor(range(15,127));
      while (x < 1280) {
        const w = Math.round(range(75,150) + y*.02);
        slab(x+1, y+1, w-1.65,h-1.1);
        x += w;
      }
      y += h;
    }
    // A break in the clouds, raking across the damp stone.
    g.save();
    g.transform(1,0,-.5,1,0,0);
    box(0,0,1650,720,wash(0,0,1600,0,'#02162080','#08304610','#84c2c314','#92b3b607','#0312217d'));
    box(360,0,750,720,wash(360,0,750,0,'#b7ebfe00','#a1bac50d','#b9e9ed00'));
    g.restore();
  }
  // The old seal is cut into the same stone as the court so that fractures pass over it.
  function seal() {
    g.save();
    g.translate(640,358);
    g.scale(1,.91);
    const brass = '#9c937a47', deep = '#091d28a8', pale = '#c2b58b50';
    const circle = (r,w,c) => oval(0,0,r,r,null,c,w);
    circle(201,1.1,deep);
    circle(198,2.3,brass);
    circle(193,1.4,deep);
    circle(188,9,'#061d2443');
    circle(182,1.3,pale);
    circle(174,1.2,deep);
    circle(151,1.1,brass);
    circle(144,2.8,deep);
    circle(138,1,brass);
    for (let i = 0; i < 72; i++) {
      g.rotate(TAU/72);
      if (i%6) {
        const x= i%2 ? 1.2 : 2.8;
        poly(brass, -x,-188, 0,-190-x, x,-188, 0,-186+x);
      }
    }
    for (let i=0; i<6; i++) {
      g.rotate(TAU/6);
      // The six returning blades sit inside a band of lotus petals.
      shape('M-95 -164 Q-42 -145 -21 -151 L0 -175 L21 -151 Q42 -145 95 -164',
        null,brass,1.8);
      poly('#93896927', -39,-158,0,-183,39,-158,21,-160,0,-173,-21,-160);
      shape('M-62 -105 Q-10 -153 21 -122 L34 -106 Q18 -120 2 -103 L-18 -84 Q-35 -92 -62 -105Z',
        '#0c29304d',brass,1.25);
      shape('M-24 -49 Q8 -65 42 -106 Q45 -73 6 -28 L-5 -24 L-16 -30Z',
        '#8c8e7844',deep,2.2);
      shape('M-16 -30 Q17 -64 42 -106 Q8 -65 -24 -49 L-12 -45Z',brass);
      shape('M-12 -45 Q27 -83 42 -106 M4 -34 L23 -57',null,pale,1.25);
      shape('M-24 -44 L-3 -56 M-20 -49 L-33 -65 L-27 -70 L-17 -62',null,deep,2.8);
      g.rotate(TAU/12);
      poly('#26383f', -12,-197,0,-211,12,-197,0,-179);
      shape('M-14 -197 L0 -214 L14 -197 L0 -175 Z M-5 -197 L0 -204 L5 -197 L0 -189 Z',
        null,brass,2);
      shape('M0 -166 L0 -141 M-3 -136 L0 -128 L3 -136 M-6 -131 L0 -114 L6 -131',
        null,brass,1.7);
      shape('M-17 -130 Q-21 -116 0 -107 Q6 -93 1 -81 Q-21 -98 -17 -130Z', '#98947429');
      shape('M0 -111 Q18 -122 17 -130 Q24 -102 3 -81 Q9 -111 0 -111Z', '#98947429');
      g.rotate(-TAU/12);
    }
    circle(35,4,deep); circle(36,1.3,pale);circle(29,1,brass);
    for(let i=0;i<6;i++){
      g.rotate(TAU/6);
      poly(brass,0,-4,-3,-10,0,-24,3,-10);
    }
    g.restore();
  }
  function crack(x,y,th,segments) {
    let angle = th;
    const points = [x,y];
    for(let i=0;i<segments;i++){
      angle = th + range(-.72,.72);
      const dl = range(4,15);
      x += Math.cos(angle)*dl;
      y += Math.sin(angle)*dl;
      if (i>2 && rng()<.125) {
        const dir = angle+(rng()<.5 ? -.9 : .9);
        line('#0a151f6c',.82,x,y,x+Math.cos(dir)*9,y+Math.sin(dir)*9,
          x+Math.cos(dir)*16+3,y+Math.sin(dir)*20+2);
      }
      points.push(x,y);
    }
    const p = trace(points);
    g.save();g.translate(.25,1);
    shape(p,null,'#79979e2c',.86);
    g.restore();
    shape(p,null,'#03131e9c',1.08);
  }
  function puddle(x,y,w,h) {
    const p = new Path2D();
    const edge = [];
    for(let i=0;i<40;i++){
      const t = i*TAU/40, v = range(.77,1.21);
      edge.push(x + Math.cos(t)*v*w, y + Math.sin(t)*v*h);
    }
    p.addPath(trace(edge,true));
    g.save();
    g.clip(p);
    box(x-w*1.4,y-h*1.4,w*2.8,h*2.8,wash(x,y-h,0,h*2,'#0c202f85','#5e9aa51e','#0c1a2447'));
    for(let i=0;i<14;i++) {
      box(x+range(-w,w),y+range(-h,h),range(1,22),range(.3,1.3),
        i%4 ? '#1c415119' : '#a6d7e226');
    }
    g.restore();
    line('#67949f33',.8,...edge.slice(10,30));
  }

  // Pools of light are reflected in broken, horizontal strokes, fading towards the court.
  function pool(x,y,w,h,angle) {
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    glow(0,h*.1,w*1.2,h*.82,'#ff822042','#ca56241c','#bd4f1800');
    glow(0,h*.16,w*.47,h*.68,'#fda94d34','#f5751024','#cb431600');
    const n = Math.round(h*.74);
    for (let i=0; i<n; i++) {
      const v = Math.pow(rng(),1.45), len = range(1,w*(.19-.1*v)), sx = range(-1,1)*(.06+.24*v)*w;
      g.globalAlpha = (1-v)*range(.18,.75);
      box(sx-len*.5,v*h,len,range(.45,2.2), pick(['#ff934d85','#ffc06287','#f889424d','#ba481d99']));
    }
    g.restore();
  }
  function weathering() {
    for (let i=0;i<42;i++) {
      const x = range(40,1240), y = range(40,680);
      if (Math.hypot(x-640,y-360)<130) continue;
      if (i%2) {
        puddle(x,y,range(26,106),range(6,19));
        puddle(x+range(-45,45),y+range(10,25),range(7,28),range(2,5));
      }
      if (i%3!==1) crack(x,y,TAU*rng(), Math.floor(range(4,16)));
    }
    for (let i=0;i<63;i++) {
      const x=range(22,1258), y=range(32,678);
      const r=range(1.7,8.3);
      g.beginPath();
      g.ellipse(x,y,r,r*.44,0,.1,range(1.4,4));
      g.lineWidth=.68;g.strokeStyle='#7ab0c046';g.stroke();
    }
    for(let i=0;i<140;i++){
      const x=range(30,1250), y=range(25,705);
      const lx=range(.2,2.7);
      poly('#0c1a24ae',x-lx,y,x-lx*.6,y-lx*.65,x+lx,y,x+lx*.7,y+lx*.42);
      line('#77949c4a',.8,x-lx,y,x-lx*.6,y-lx*.65,x+lx,y);
    }
    // Moonlit ripples catch a narrow patch of cloud through the tree canopy.
    g.save();
    g.transform(1,0,-.48,1,0,0);
    box(602,0,510,720,wash(602,0,510,0,'#88cee900','#8ecbea11','#5395b005','#5693af00'));
    for(let i=0;i<126;i++) {
      const x=range(627,1109), y=range(47,663);
      const w=range(4,31);
      box(x,y,w,range(.4,.93),i%4===0 ? '#83c2da1e':'#7fabc211');
      if (i%8===0) {
        box(x+3,y-2,w*.46,.61,'#a0ddee28');
        box(x-3,y+2,w*.82,.4,'#86bed91c');
      }
    }
    g.restore();
    // Distant roof shadows. Keep the entire playable inset readable.
    box(0,0,1280,720,stops(g.createRadialGradient(610,338,125,633,359,750),
       ['#010e1900','#020f1b00','#000c1917','#020c1c55']));
    box(0,0,1280,119,wash(0,0,0,119,'#00101aff','#07122163','#00112500'));
    box(0,578,1280,142,wash(0,578,0,142,'#020c1c00','#04091644','#000716b5'));
    box(0,0,155,720,wash(0,0,155,0,'#020816ad','#030b1915','#00091300'));
    box(1125,0,155,720,wash(1125,0,155,0,'#010a1400','#02091615','#020919a0'));
    poly('#05111c84',0,0,1280,0,1280,37,811,55,797,66,704,80,636,73,428,57,0,77);
    poly('#05101c63',1254,0,1280,0,1280,720,1134,720,1167,620,1183,526,1201,478,1209,256);
  }

  // Carved thresholds, cloisters, and tiled eaves.
  function step(x,y,width,height) {
    const x2=x+width, v=y+height;
    poly('#0a141e',x,y,x2,y,x2+3,v+1,x-3,v+1);
    poly('#192833',x,y,x2,y,x2+2,v-1,x-2,v-1);
    poly(wash(x,y,width,0,'#1f3037','#445258','#293941'),x,y,x2,y,x2+2,v-3,x-2,v-3);
    line('#79919277',.8,x-2,v-3,x2+2,v-3);
    line('#0e1f2a',1,x+width*.24,y,x+width*.24-1,v);
    line('#0e1f2a',1,x+width*.76,y,x+width*.76+1,v);
  }
  function stairs(x,y) {
    g.save();
    g.translate(x,y);
    poly('#07131bbb',-100,-2,100,-2,134,42,99,47,-124,40);
    for(let i=3;i>=0;i--) {
      const w = 170+i*9;
      step(-w/2,i*8,w,9);
    }
    for(const m of [-1,1]) {
      g.save();
      g.scale(m,1);
      poly('#121e2a',77,-5,98,-5,122,31,122,34,95,34);
      poly('#2a3940',76,-5,98,-5,122,30,95,30);
      poly('#5d6360',78,-5,95,-5,116,25,95,25);
      poly('#314148',81,-5,93,-5,111,22,96,22);
      line('#9d8855a6',1.25,85,-3,98,17,107,18,95,3);
      g.restore();
    }
    g.restore();
  }
  function balustrade(w) {
    // Work along the positive X axis with the inside of the court in +Y.
    box(0,-2,w,41,'#070f1b');
    box(0,21,w,17,wash(0,21,0,17,'#132330','#26323a','#0a151f'));
    box(0,31,w,3,'#39444d');
    box(0,32,w,.85,'#647179');
    box(0,36,w,1,'#283745');
    for(let x=0;x<w;x+=50) {
      box(x,33,1.1,4,'#040e1c');
      box(x+1.1,33,.8,4,'#59636c99');
    }
    box(0,22,w,7,'#290f18');
    box(0,21,w,3,'#63302b');
    box(0,23,w,.7,'#a35435');
    for(let x=0;x<w;x+=13) {
      box(x,-1,6,24,'#3a1d22');
      box(x+1,2,2,19,'#6b3428');
      box(x,17,6,2,'#1f1e26');
      box(x+1,17,3,1,'#937449');
      if ((x/13)%2) continue;
      line('#4a2625',2.4,x-7,9,x+3,17,x+13,9);
      line('#8e4332',.75,x-7,8,x+3,16,x+13,8);
    }
    box(0,4,w,8,'#0d111c');
    box(0,3,w,7,'#5b2522');
    box(0,3,w,2,'#a95332');
    box(0,9,w,.8,'#803729');
    for(let x = 21;x<w;x+=104) {
      poly('#0007115c',x-11,35,x+12,35,x+1,45,x-19,45);
      box(x-9,2,18,32,'#10121a');
      box(x-11,24,22,11,'#11212d');
      box(x-11,24,22,6,'#33424a');
      box(x-10,29,20,1,'#657277');
      box(x-7,6,14,21,wash(x-7,0,14,0,'#431b1b','#743126','#431f24','#230f19'));
      box(x-9,21,18,4,'#22252a');
      box(x-8,21,16,1,'#99713e');
      box(x-10,-1,20,8,'#394347');
      box(x-8,-2,16,6,'#4d5f68');
      line('#778894',.8,x-8,4,x+8,4);
    }
  }

  function roof(cx, y, half, rise, depth, size, tint) {
    // Quadratic upsweep. Ribs converge towards the ridge.
    g.save();
    g.translate(cx,y);
    const lip = t => -rise*t*t;
    const count = Math.round(half*2/size);
    const edge = [];
    for(let i=0; i<=count; i++) {
      const t=2*i/count-1;
      edge.push(t*half, lip(t));
    }
    const roofEdge = trace(edge);
    const face = trace([...edge,half*.89,-depth-rise,-half*.89,-depth-rise],true);
    g.save();g.translate(0,6);shape(roofEdge,null,'#080e19',7);g.restore();
    shape(roofEdge,null,'#451e20',8);
    g.save();g.translate(0,3);shape(roofEdge,null,'#a0462d',1.3);g.restore();
    g.save();g.translate(0,1.3);shape(roofEdge,null,tint,1);g.restore();
    shape(face,wash(0,-depth,0,depth,'#111b28','#2e414e','#192735'));
    for (let i=0;i<=count;i++) {
      const t=2*i/count-1;
      const x=half*t, z=lip(t), x2=x*.83,z2=-depth+lip(t)*.72;
      const mid= (x+x2)*.5;
      const p=trace([x2,z2,mid,z-depth*.37,x,z]);
      shape(p,null,'#091420',size*.78);
      shape(p,null,'#2e3b46',size*.54);
      g.save();g.translate(-size*.11,-1);
      shape(p,null,i%3 ? '#50626d' : '#5d6e79',size*.2);
      g.restore();
      oval(x,z,size*.4,size*.35,'#0d1724');
      oval(x-.12,z-1,size*.32,size*.28,'#21323e','#445764',.75);
      oval(x-.6,z-1.3,size*.17,size*.15,i%4===0 ? '#566570' : '#354855');
      if (i%3===0) {
        const x3=(x*3+x2)*.25;
        line('#09121d94',1.05,x3-size*.23,z-depth*.196,x3+size*.22,z-depth*.196);
      }
    }
    // Chamfered bronze end pieces.
    for(const m of [-1,1]) {
      g.save();
      g.scale(m,1);
      g.translate(half,-rise);
      poly('#0f1925',-13,7,-7,-9,0,-16,4,-6,0,7);
      poly(tint,-7,3,-1,-14,0,-7,3,-5,-1,-2,-2,4);
      oval(-4,3,4.3,4.3,'#141b22',tint,1.25);
      oval(-4,3,1.7,1.7,'#ac8350');
      g.restore();
    }
    g.restore();
  }
  function gate() {
    stairs(640,33);
    g.save();
    g.translate(640,0);
    box(-101,0,202,38,'#070e19');
    box(-87,0,174,37,wash(-87,0,174,0,'#632923','#351a1f','#632923'));
    for(const m of [-1,1]) {
      g.save();g.scale(m,1);
      box(1,0,63,34,'#25141b');
      for(let x=5;x<66;x+=9) {
        box(x,2,6,31,'#462022');
        box(x+1,2,1,31,'#84463670');
      }
      box(0,13,67,5,'#6d3025');
      box(0,30,67,5,'#4d231f');
      box(1,11,5,21,'#672e21');
      box(3,11,1,21,'#88513b');
      for(let x=9;x<63;x+=12) oval(x,31,1,1,'#a28251');
      oval(11,22,6.3,6.6,'#1a1620');
      oval(11,21,4.1,3.9,'#754d27','#b89a60',1);
      oval(11,24,3.1,3.4,'#33201a','#caa26a',1.25);
      box(62,-2,6,39,'#2a1920');
      box(70,32,24,8,'#0c1320');
      box(69,32,24,4,'#48505a');
      box(72,13,18,20,wash(72,0,18,0,'#2d161f','#873927','#683126','#3d1720'));
      box(71,29,20,3,'#18272d');
      box(71,30,20,1,'#ae8448');
      for(let j=0;j<3;j++){
        box(89+j*5,0,8,26-j*4,'#43201d');
        box(89+j*5,20-j*4,8,2,'#99643b');
      }
      g.restore();
    }
    g.restore();
    roof(640,14,141,17,23,8,'#b28b52');
  }

  function lantern(x,y,k) {
    g.save();
    g.translate(x,y);
    g.scale(k,k);
    box(-1,-33,2,24,'#110c14');
    box(-4,-20,8,3,'#805125');
    glow(0,0,63,58,'#ff681899','#e7481145','#c92c1000');
    glow(0,0,27,27,'#ffd0589e','#ff710e79','#b3420800');
    oval(0,0,10,14,wash(-10,0,20,0,'#bd2814','#fd6720','#ffb137','#ed4a10','#ae2613'),'#52221a',1.2);
    glow(0,-1,11,17,'#fff8ad','#ffb93cb5','#ffac2000');
    for(let i=-2;i<=2;i++) {
      const w=Math.sqrt(1-(i/3)**2)*9.75;
      line('#a12e155c',.9,-w,i*4.7,w,i*4.7);
    }
    for(const m of [-1,1]) {
      box(-6.4,12*m-1.6,12.8,3.2,'#54221a');
      box(-5.6,11.5*m-.3,11.2,1,'#e78e37');
    }
    line('#8d321e',1.7,0,13,1,20,0,24);
    oval(1,19,1.8,2,'#e18c3d');
    poly('#912c1b',0,21,3,21,5,30,0,31);
    line('#e87727',.7,1,21,3,29);
    g.restore();
  }
  function shrineLamp(x,y) {
    g.save();
    g.translate(x,y);
    glow(7,4,44,22,'#000815ce','#030a1668','#02091500');
    poly('#101928',-18,-6,18,-6,23,0,23,8,-23,8,-23,0);
    poly('#384550',-16,-7,16,-7,23,1,-23,1);
    box(-22,1,44,1,'#627079');
    box(-17,-11,34,9,'#0e1d28');
    box(-16,-7,32,2,'#2a3c4a');
    box(-8,-24,16,14,wash(-8,0,16,0,'#23303b','#3d4548','#101925'));
    poly('#28343d',-8,-14,8,-14,16,-9,-16,-9);
    box(-14,-24,28,6,'#131b27');
    box(-13,-24,26,1,'#845635');
    box(-12,-47,24,23,'#120f15');
    box(-11,-45,22,19,'#f48c23');
    glow(0,-35,38,37,'#ffd052ce','#ff79184f','#da4d0500');
    box(-8,-43,16,17,wash(0,-43,0,17,'#ff9d27','#ffe78b','#fff4af'));
    for(const i of [-1,1]) {
      box(i*7-1,-45,2,20,'#6e331b');
      box(i*11.5-1,-44,2.5,18,'#422621');
    }
    box(-10,-40,20,1,'#904123');
    box(-10,-31,20,1,'#944724');
    shape('M-25 -47 Q-10 -49 -4 -60 L4 -60 Q10 -49 25 -47 L23 -43 L-23 -43 Z','#121f2b','#0d1420',1.4);
    shape('M-25 -47 Q-10 -50 -4 -60 L4 -60 Q11 -50 25 -47 L9 -46 L0 -49 L-9 -46 Z','#394856');
    poly('#55636a',0,-59,-5,-51,-19,-48,-8,-52);
    line('#7d8584',1,-22,-47,-9,-47,0,-49,10,-47,22,-47);
    line('#b87733',1,-17,-43,0,-44,17,-43);
    oval(0,-60,6,2.4,'#111922','#485965',.75);
    poly('#172433',0,-72,-4,-64,-2,-60,2,-60,4,-64);
    poly('#51606d',0,-72,-4,-64,-1,-63);
    g.restore();
  }
  function walls() {
    for(const x of [228,474,806,1052]) pool(x,32,113,183,range(.02,.14));
    for(const y of [130,345,559]) {
      for(const x of [32,1248]) {
        glow(x, y,126,92,'#ff9a484a','#ee802321','#c4450700');
        pool(x,y,114,109,(x===32?-.4:.4));
      }
    }
    balustrade(1280);
    roof(640,4,677,5,30,11,'#805637');
    for (const m of [-1,1]) {
      g.save();
      g.translate(m<0 ? 1280 : 0,0);
      g.transform(0,1,m,0,0,0);
      balustrade(720);
      g.restore();
    }
    verge();
    gate();
    for(const x of [228,474,806,1052]) lantern(x,31,[228,1052].includes(x) ? .9 : 1);
    for (const y of [130,345,559]) {
      for (const x of [29,1251]) shrineLamp(x,y+32);
    }
    g.save();
    g.translate(1280,720);
    g.rotate(Math.PI);
    balustrade(1280);
    g.restore();
    roof(640,725,681,9,27,12,'#a98647');
    roof(640,727,129,17,42,10,'#ac8852');
  }

  const maple = new Path2D('M-1 10 L-1 4 L-5 6 L-4 3 L-10 0 L-5 -1 L-8 -7 L-1 -3 L0 -12 L2 -4 L7 -7 L5 -2 L10 -1 L4 3 L6 6 L1 4 L0 10Z');
  const facet = new Path2D('M0 4 L-7 -6 L-1 -3 L0 -12 L1 0 L7 -7 L2 2 L8 0Z');
  function leaf(x, y, size, angle, light, flat, shadow) {
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    g.scale(size, size * flat);
    if (shadow) {
      shape(maple,'#020e1a');
    } else {
      const main = ['#321626','#521f24','#6b2324','#8f2c23','#b74321','#cb5a26'][light];
      shape(maple,main);
      shape(facet,light>2?'#ff9b3d57':'#c44d2c42');
      if (size>.6) {
        line('#09111e47',.63,0,5,0,-7);
        line('#e995433a',.68,-5,-4,0,2,6,-5);
      }
    }
    g.restore();
  }
  function tree(depth, shadow) {
    // A crooked trunk forks across the upper rim. Leaves follow the twigs' growth.
    const shoots = [];
    function branch(x, y, angle, length, w, n) {
      let a = angle;
      for (let i=0;i<4;i++) {
        const z = length * range(.2,.32);
        a += range(-.36,.36);
        const x2=x+Math.cos(a)*z, y2=y+Math.sin(a)*z;
        const nx=Math.sin(a)*w*.5, ny=-Math.cos(a)*w*.5;
        const main=shadow ? '#000a16' : '#0c0e18';
        poly(main,x+nx,y+ny,x2+.85*nx,y2+.85*ny,x2-.85*nx,y2-.85*ny,x-nx,y-ny);
        oval(x2,y2,w*.415,w*.415,main);
        if (w>1.1&&!shadow) {
          line('#46222a',w*.19,x-nx*.62,y-ny*.62,x2-nx*.59,y2-ny*.59);
          line('#9450348c',.67,x-nx*.78,y-ny*.78,x2-nx*.75,y2-ny*.75);
        }
        w*=.86;
        if (n>0 && i>1) {
          branch(x2,y2,a+(i===3?-.33:.6)+range(-.5,.5), length*range(.47,.74),w*.71,n-1);
        }
        if (n===0 && i%2===1) shoots.push({x:x2,y:y2,a});
        x=x2; y=y2;
      }
    }
    branch(-34,13,.48,93,20,depth);
    branch(-12,-8,.14,127,13,depth);
    branch(-40,22,1,88,14,depth-1);
    for (let t=0;t<3;t++) {
      shoots.forEach(({x,y,a})=>{
        const n = Math.floor(range(1,6));
        const light = Math.floor(range(0,3))+t;
        for(let i=0;i<n;i++) {
          const angle = a + range(-2.25,2.25);
          const size = range(.43,1.19);
          const j = range(3,24);
          leaf(x+Math.cos(angle)*j,y+Math.sin(angle)*j,size,angle+1.5,light,range(.46,1.06),shadow);
        }
      });
    }
  }
  function trees(shadow) {
    g.save();
    g.globalAlpha=shadow ? .36 : 1;
    // Local transforms keep the canopy outside the central combat space.
    for(const [x,y,sx,sy,depth,seed] of [
      [1,0,1,.81,3,737],[1280,720,-1.2,-.92,3,318],
      [-25,728,.77,-.64,2,181],[1311,0,-.77,.54,2,700]
    ]){
      state=seed;
      g.save();
      g.translate(x,y);
      g.scale(sx,sy);
      if (shadow) g.transform(1.1,.22,.22,1,8,37);
      tree(depth,shadow);
      g.restore();
    }
    g.restore();
  }
  function drift() {
    for(let i=0;i<209;i++) {
      let x=rng()*1280, y=rng()*720;
      const bank = 28+Math.pow(rng(),3)*153;
      if (i<162) {
        if (i%3===0) x = i%2? bank :1280-bank;
        else y = i%2? bank :720-bank;
      }
      if(Math.hypot(x-640,y-360)<226) continue;
      const s = range(.21,.59), a=rng()*TAU, k=range(.5,.93);
      g.save();
      g.globalAlpha=.67;
      leaf(x-1.1,y+1.5,s,a,2,k,true);
      leaf(x,y,s,a,Math.floor(range(1,6)),k,false);
      if (i%3===0) {
        poly('#b45b3371',x+12,y+5,x+16,y+3,x+17,y+4,x+15,y+7);
        poly('#843c2e9d',x+6,y+1,x+5,y-2,x+7,y-1);
      }
      g.restore();
    }
  }
  function verge() {
    for(let i=0; i<158;i++) {
      const isSide = i%3===0;
      const x = isSide ? i%2? 38 : 1242 : rng()*1280;
      const y = !isSide ? i%2? 39 : 682 : rng()*720;
      if (Math.abs(x-640)<104 && y<70) continue;
      g.save();
      g.translate(x,y);
      if (isSide) g.rotate(i%2?-Math.PI*.5:Math.PI*.5);
      else if(i%2===0)g.rotate(Math.PI);
      const n=range(2,9);
      oval(0,1,n*1.9,n*.42,'#04131c9c');
      for(let j=0;j<n;j++) {
        const base=range(-11,11), h=range(4,16), w=range(-12,13);
        poly(pick(['#243038','#2c3938','#193033','#142329']),base,-1,base+w,h,base+w*.5+2,h*.4,base+2,0);
        if (j%2) line('#74825155',.7,base,1,base+w,h);
      }
      g.restore();
    }
  }
  function grain() {
    const chip = g.canvas.ownerDocument
      ? g.canvas.ownerDocument.createElement('canvas')
      : new OffscreenCanvas(192,192);
    chip.width=chip.height=192;
    const c = chip.getContext('2d');
    const pixels = c.createImageData(192,192);
    for (let i=0;i<pixels.data.length;i+=4) {
      const white = rng()<.27;
      pixels.data[i]=white ? 159:0;
      pixels.data[i+1]=white ? 181:3;
      pixels.data[i+2]=white ? 196:10;
      pixels.data[i+3]=rng()*(white ? 13:24);
    }
    c.putImageData(pixels,0,0);
    box(0,0,1280,720,g.createPattern(chip,'repeat'));
  }

  floor();
  g.save();
  g.globalAlpha=.78;
  seal();
  g.restore();
  weathering();
  trees(true);
  drift();
  walls();
  trees(false);
  grain();
  g.restore();
};
