function gsLightingConfig(){return GS.cfg.presentation.warmLighting}
function gsArenaLight(i){
 const lc=gsLightingConfig(),color=lc.arenas[i],surface=document.createElement('canvas');surface.width=lc.texture[0];surface.height=lc.texture[1];
 const ctx=surface.getContext('2d'),cache=GS.warm?.lighting,gl=cache?.gl;
 if(gl){
  gl.uniform3fv(cache.tint,color);gl.uniform1f(cache.power,lc.strength);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.finish();ctx.drawImage(gl.canvas,0,0);cache.draws++;
 }else{
  const w=surface.width,h=surface.height, rgb=color.map(x=>Math.round(255*x)).join(',');
  const light=ctx.createRadialGradient(w*.5,h*.28,0,w*.5,h*.28,h*.74);
  light.addColorStop(0,'rgba('+rgb+',.16)');light.addColorStop(.35,'rgba('+rgb+',.09)');light.addColorStop(1,'rgba('+rgb+',0)');
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
 }
 return surface;
}
function gsCompileLighting(){
 const lc=gsLightingConfig(),c=document.createElement('canvas');[c.width,c.height]=lc.texture;
 const gl=c.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
 if(!gl)return {backend:'canvas',reason:'WebGL unavailable',draws:0,programs:0};
 const literal=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'shader compile failed');return shader;};
 const v=literal(gl.VERTEX_SHADER,'attribute vec2 pos;varying vec2 uv;void main(){uv=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}');
 const f=literal(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec2 uv;uniform vec3 tint;uniform float power;
 void main(){
  vec2 p=vec2(uv.x,1.-uv.y);
  vec2 d=(p-vec2(.5,.285))*vec2(1.85,1.0);
  float halo=exp(-7.0*dot(d,d));
  float shaft=max(0.,.62-abs(p.x-.5))*smoothstep(.30,.57,p.y)*(1.-smoothstep(.62,1.,p.y));
  float edge=smoothstep(.31,.70,abs(p.x-.5)+.29*p.y);
  vec3 gold=tint*.91+vec3(.09,.075,.037);
  vec3 c=mix(gold,vec3(.018,.022,.061),edge*.86);
  gl_FragColor=vec4(c,clamp((halo*.30+shaft*.11+edge*.22)*power,0.,.5));
 }`);
 const program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'shader link failed');
 gl.useProgram(program);gl.viewport(0,0,c.width,c.height);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 gl.deleteShader(v);gl.deleteShader(f);
 return {backend:'webgl',gl,program,buffer:b,tint:gl.getUniformLocation(program,'tint'),power:gl.getUniformLocation(program,'power'),programs:1,draws:0};
}
function gsLobbyPoster(id,look,focus){
 GS.posters??=new Map();const key=look+':'+id+':'+(focus?'main':'side');
 if(GS.posters.has(key))return GS.posters.get(key);
 const c=document.createElement('canvas');c.width=c.height=focus?384:240;
 const previous=g, previousLook=GS.look, previousBake=GS.bake;
 try{
  g=c.getContext('2d');g.scale(c.width/384,c.height/384);GS.look=look;GS.bake=focus?'main':'side';
  const scale=look==='classic'?1.06:look==='pixel'?1.51:1.86;
  knight(192,352,scale,id,'idle');
  if(look==='divine'){
   g.globalCompositeOperation='source-atop';const lamp=g.createLinearGradient(66,38,282,380);
   lamp.addColorStop(0,'rgba(255,234,194,.16)');lamp.addColorStop(.52,'rgba(218,226,255,0)');lamp.addColorStop(1,'rgba(14,18,46,.28)');
   g.fillStyle=lamp;g.fillRect(0,0,384,384);
  }
 }finally{g=previous;GS.look=previousLook;GS.bake=previousBake;}
 GS.posters.set(key,c);return c;
}
async function gsBoot(){
 gsLoadPrefs();const curtain=document.getElementById('gs-loading'),fallback=gsReduced();
 const assets=[...back];let pixels=0;
 GS.warm={phase:'warming',assets:0,shader:{},baked:0};
 curtain.setAttribute('aria-busy','true');curtain.querySelector('span').textContent='Getting the arena ready';
 curtain.querySelector('button').hidden=true;
 try{
  await Promise.all(assets.map(async img=>{
   if(typeof img.decode==='function')await img.decode();
   else if(!img.complete)await new Promise((resolve,reject)=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',reject,{once:true});});
   if(!(img.complete&&img.naturalWidth>0&&img.naturalHeight>0))throw Error('Arena bitmap could not be decoded');
   pixels+=img.naturalWidth*img.naturalHeight;
  }));
  if(document.fonts?.ready)await document.fonts.ready;
  GS.warm.assets=assets.length;GS.warm.pixels=pixels;
  try{GS.warm.lighting=gsCompileLighting()}catch(e){GS.warm.lighting={backend:'canvas',reason:e.message,draws:0,programs:0};}
  GS.warm.arenaLights=GS.cfg.arenas.layers.map((_,i)=>gsArenaLight(i));
  const L=GS.warm.lighting;GS.warm.shader={backend:L.backend,draws:L.draws,programs:L.programs,reason:L.reason||null};
  if(L.gl){L.gl.deleteBuffer(L.buffer);L.gl.deleteProgram(L.program);L.gl.getExtension('WEBGL_lose_context')?.loseContext();delete GS.warm.lighting;}
  GS.glowTextures=roster.map(o=>{
   const light=document.createElement('canvas');light.width=128;light.height=64;const x=light.getContext('2d');
   x.scale(1,.5);const glow=x.createRadialGradient(64,64,1,64,64,63);
   glow.addColorStop(0,o.col+'96');glow.addColorStop(.30,o.col+'55');glow.addColorStop(.7,o.col+'1a');glow.addColorStop(1,o.col+'00');
   x.fillStyle=glow;x.fillRect(0,0,128,128);return light;
  });
  const shadow=document.createElement('canvas');shadow.width=4;shadow.height=4;
  const previous=g,savedStage=stage,savedMode=mode;
  try{
   g=shadow.getContext('2d');
   for(let i=0;i<GS.cfg.arenas.layers.length;i++){stage=i+1;gsSky(i);for(const shot of ['home','result']){mode=shot;gsDivineBackdrop(1280,720);gsDivineBackdrop(420,820);}}
   stage=savedStage;mode=savedMode;
   for(const o of roster){
    for(const pose of ['idle','advance','hurt','attack','air','crouch'])gsSprite(o.id,pose);
    for(const look of GS.cfg.presentation.divine.looks)for(const chosen of [true,false])gsLobbyPoster(o.id,look,chosen);
   }
  } finally {g=previous;stage=savedStage;mode=savedMode;}
  const toon=gsWarmToon();GS.warm.toon={backend:toon.backend,groups:toon.groups,triangles:toon.triangles,views:toon.textures.size,reason:toon.reason??null};
  GS.warm.baked=GS.posters.size;GS.warm.posterBytes=[...GS.posters.values()].reduce((n,p)=>n+p.width*p.height*4,0);GS.warm.backdrops=GS.sky.size;
  if(typeof createImageBitmap==='function'){
   const staged=await Promise.all([...GS.posters].map(async([id,p])=>[id,await createImageBitmap(p).catch(()=>p)]));
   GS.posters=new Map(staged);GS.warm.imageBitmaps=staged.filter(([,p])=>typeof ImageBitmap!=='undefined'&&p instanceof ImageBitmap).length;
  }
  GS.warm.phase='ready';mode='home';GS.opening=performance.now();home();requestAnimationFrame(frame);
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const end=()=>{curtain.remove();};curtain.setAttribute('aria-busy','false');curtain.classList.add('reveal');
  if(fallback)end();else{curtain.addEventListener('transitionend',end,{once:true});setTimeout(end,gsLightingConfig().revealMs+100);}
 }catch(e){
  GS.warm.phase='failed';GS.warm.error=e.message;curtain.setAttribute('aria-busy','false');curtain.querySelector('span').textContent='Could not load the arena';
  const retry=curtain.querySelector('button');retry.hidden=false;retry.onclick=()=>gsBoot();
 }
}
