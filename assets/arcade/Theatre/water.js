/* Real planar reflection. Keep all virtual scenery at y >= 0, render it from a mirrored eye. */
(function(g){
"use strict";
const T=g.THREE;
const vertexShader=`
  varying vec3 vWorld;
  void main() {
    vec4 w=modelMatrix*vec4(position,1.0);
    vWorld=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }
`;
const fragmentShader=`
  uniform sampler2D image;
  uniform vec2 view;
  uniform vec3 pool;
  uniform vec3 second;
  uniform vec3 surge;
  uniform float time;
  uniform float answer;
  varying vec3 vWorld;
  float squiggle(vec2 p) {
    return .45*sin(2.23*p.x+.38*p.y)*sin(1.21*p.y)
      + .27*sin(5.86*p.x-.42*p.y)*cos(5.19*p.y+.53*p.x)
      + .18*cos(9.38*p.x+6.47*p.y)*cos(5.68*p.x-9.05*p.y)
      + .10*sin(18.6*p.x)*sin(26.14*p.y);
  }
  void main(){
    vec2 p=vWorld.xz;
    float r0=length((p-pool.xy)*vec2(1.14,.89))-pool.z;
    float r1=length(p-second.xy)-second.z;
    float rim=min(r0,r1);
    if(rim>.38) discard;
    float surface=squiggle(p*1.23+vec2(sin(time*.18)*.19,0.))*.31;
    float boundary=rim+surface;
    if(boundary>.04) discard;
    vec2 st=gl_FragCoord.xy/view;
    st.y=1.-st.y;
    vec2 diff=p-surge.xy;
    float d=length(diff);
    float elapsed=clamp(time-surge.z,0.,8.);
    float rip=sin(20.0*d-36.*elapsed)*exp(-4.3*abs(d-1.85*elapsed))*exp(-1.7*elapsed);
    float ripple2=sin(47.0*p.y+.7*p.x-1.69*time)*.4+sin(19.0*p.y+1.43*p.x+.95*time)*.6;
    vec2 distortion=vec2(.00085*sin(4.21*p.y-.82*time),.00175*ripple2)+rip*.025*normalize(diff+.00001);
    float fresnel=1.-clamp(normalize(cameraPosition-vWorld).y,0.,1.);
    vec3 c=texture2D(image,clamp(st+distortion,vec2(.002),vec2(.998))).rgb;
    float glint=smoothstep(.53,1.,ripple2);
    vec3 rgb=mix(vec3(.009,.054,.064),c, .88+.09*fresnel);
    float film=smoothstep(-.20,.033,boundary);
    float edge=smoothstep(-.035,.018,boundary)*(1.-smoothstep(.015,.04,boundary));
    float wave=max(rip,0.)*.31+glint*(.001+.009*fresnel)+film*.034;
    rgb=mix(rgb,vec3(.01,.035,.052),film*.65);
    rgb+=vec3(.23,.52,.72)*(edge*.86+wave)+vec3(.13,.07,.012)*answer;
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
  }
`;

function create(canvas){
  const probe=document.createElement("canvas").getContext("webgl2",{powerPreference:"high-performance"});
  if(!probe)throw new Error("WebGL 2 unavailable");
  const ext=probe.getExtension("WEBGL_debug_renderer_info");
  const soft=!!(ext&&/SwiftShader|llvmpipe|software/i.test(probe.getParameter(ext.UNMASKED_RENDERER_WEBGL)));
  probe.getExtension("WEBGL_lose_context")?.loseContext();
  const renderer=new T.WebGLRenderer({canvas,antialias:!soft,alpha:false,powerPreference:"high-performance"});
  renderer.outputColorSpace=T.SRGBColorSpace;
  const camera=new T.PerspectiveCamera(61,16/9,.042,58),reverse=camera.clone();
  const sets=g.TheatreSets.buildSets(soft);
  const target=new T.WebGLRenderTarget(8,8,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true,stencilBuffer:false});
  const uniforms={
    image:{value:target.texture},time:{value:0},view:{value:new T.Vector2(8,8)},
    pool:{value:new T.Vector3(0,1.51,1.935)},second:{value:new T.Vector3(0,0,-5)},
    surge:{value:new T.Vector3(.21,1.32,-3)},answer:{value:0}
  };
  const patch=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms});
  for(const [x,z,w,h] of [[0,0,14,18],[10,-2.5,6,5.2]]){
    const water=new T.Mesh(new T.PlaneGeometry(w,h),patch);
    water.position.set(x,.007,z);water.rotation.x=-Math.PI*.5;water.renderOrder=4;
    sets.now.scene.add(water)
  }
  function resize(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    const budget=soft?455000:2400000;
    const scale=Math.min(soft?.78:1.65,devicePixelRatio||1,Math.sqrt(budget/(w*h)));
    const rw=Math.round(w*scale),rh=Math.round(h*scale);
    renderer.setSize(rw,rh,false);uniforms.view.value.set(rw,rh);
    const factor=soft?.80:.92;
    target.setSize(Math.round(rw*factor),Math.round(rh*factor));
    camera.aspect=reverse.aspect=w/h;
    camera.fov=reverse.fov=(w/h<1?74:61);
    camera.updateProjectionMatrix();reverse.updateProjectionMatrix();
  }
  function prepare(p,zoom=1){
    if(camera.zoom!==zoom){
      camera.zoom=reverse.zoom=zoom;
      camera.updateProjectionMatrix();reverse.updateProjectionMatrix()
    }
    camera.position.set(p.x,p.eye,p.z);
    camera.rotation.set(p.pitch,p.yaw,0,"YXZ");
    camera.updateMatrixWorld();
    reverse.position.set(p.x,-p.eye,p.z);
    reverse.rotation.set(-p.pitch,p.yaw,0,"YXZ");
    reverse.updateMatrixWorld();
  }
  function project(x,y,z){
    const a=new T.Vector3(x,y,z).project(camera);
    return {u:(1+a.x)/2,v:(1-a.y)/2,visible:a.z>=-1&&a.z<1&&Math.abs(a.x)<1&&Math.abs(a.y)<1}
  }
  function floor(u=.5,v=.5){
    const ray=new T.Vector3(2*u-1,1-2*v,.4).unproject(camera).sub(camera.position).normalize();
    if(ray.y>=-.02)return null;
    const dist=(.007-camera.position.y)/ray.y;
    const q=camera.position.clone().addScaledVector(ray,dist);
    return {x:q.x,z:q.z,d:Math.hypot(q.x-camera.position.x,q.z-camera.position.z)}
  }
  function ripple(x,z,t){uniforms.surge.value.set(x,z,t)}
  // Only shade the part of the other set that can reach the visible water.
  // First clip each puddle's enclosing rectangle against the camera near plane.
  const scratch=[0,1,2,3].map(()=>new T.Vector3()),tmp=new T.Vector3();
  function reflectionBounds(water){
    let x0=1,y0=1,x1=0,y1=0;
    function include(p){
      tmp.copy(p).applyMatrix4(camera.projectionMatrix);
      const u=(tmp.x+1)*.5,v=(1-tmp.y)*.5;
      x0=Math.min(x0,u);y0=Math.min(y0,v);x1=Math.max(x1,u);y1=Math.max(y1,v)
    }
    function patchBounds(x,z,u,v){
      for(let i=0;i<4;i++){
        scratch[i].set(x+(i===0||i===3?-u:u),.007,z+(i<2?-v:v)).applyMatrix4(camera.matrixWorldInverse)
      }
      for(let i=0;i<4;i++){
        const a=scratch[i],b=scratch[(i+1)%4],za=a.z+camera.near,zb=b.z+camera.near;
        if(za<=0)include(a);
        if((za<=0)!==(zb<=0))include(tmp.lerpVectors(a,b,za/(za-zb)))
      }
    }
    patchBounds(0,1.51,2.04,2.61);
    if(water)patchBounds(water.x,water.z,water.r+.36,water.r+.36);
    const w=target.width,h=target.height,margin=.032;
    const left=Math.max(0,Math.floor((x0-margin)*w)),bottom=Math.max(0,Math.floor((y0-margin)*h));
    const right=Math.min(w,Math.ceil((x1+margin)*w)),top=Math.min(h,Math.ceil((y1+margin)*h));
    if(right<=left||top<=bottom)return false;
    target.scissor.set(left,bottom,right-left,top-bottom);target.scissorTest=true;
    return true
  }
  function draw(frame){
    const {player,time,water,door,turn,flash}=frame;
    sets.now.update(time,door,turn,player);sets.then.update(time,door,turn,player);
    uniforms.time.value=time;uniforms.answer.value=flash;
    if(water)uniforms.second.value.set(water.x,water.z,water.r);else uniforms.second.value.z=-3;
    if(reflectionBounds(water)){
      renderer.setRenderTarget(target);renderer.render(sets.then.scene,reverse)
    }
    renderer.setRenderTarget(null);renderer.render(sets.now.scene,camera)
  }
  resize();
  return {resize,prepare,project,floor,ripple,draw,soft}
}
g.TheatreRenderer={create};
})(window);
