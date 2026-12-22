function gsToonProgram(gl,type,source){
 const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)||'Toon shader compilation failed');
 return s;
}
function gsProjectToon(x,y,z,eye,scale){
 const d=1+z*.00052;
 return [640+(x-640+eye*z*scale)/d,360+(y-360-z*.31)/d];
}
function gsWarmToon(){
 const data=JSON.parse(document.getElementById('godstar-toon-mesh').textContent),cfg=GS.cfg.presentation.toon;
 const base=document.createElement('canvas');[base.width,base.height]=cfg.texture;
 const gl=base.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
 const result={backend:'canvas-fallback',textures:new Map(),groups:0,triangles:data.stages.map(x=>x.triangles),stereo:false};
 GS.toon=result;
 if(!gl)return result;
 try{
  const vertex=gsToonProgram(gl,gl.VERTEX_SHADER,`
   attribute vec3 point; attribute vec3 normal; attribute vec4 shade;
   uniform float eye; uniform float sep;
   varying vec3 n;varying vec4 color;varying float depth;
   void main(){
    float d=1.+point.z*.00052;
    gl_Position=vec4((point.x-640.+eye*point.z*sep)/640.,(360.-point.y+point.z*.31)/360.,point.z*.00085,d);
    n=normal;color=shade;depth=point.z;
   }
  `);
  const fragment=gsToonProgram(gl,gl.FRAGMENT_SHADER,`
   precision mediump float;
   varying vec3 n;varying vec4 color;varying float depth;
   void main(){
    float light=max(0.,dot(normalize(n),normalize(vec3(-.54,-.86,-.52))));
    float band=light>.76?1.22:light>.40?.9:light>.14?.66:.49;
    float fog=smoothstep(135.,650.,depth);
    vec3 tint=color.rgb*band+color.a*color.rgb*.27;
    vec3 attr=mix(tint,vec3(.12,.145,.245),fog*.36);
    gl_FragColor=vec4(attr,1.);
   }
  `);
  const p=gl.createProgram();gl.attachShader(p,vertex);gl.attachShader(p,fragment);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'Toon shader link failed');
  gl.useProgram(p);gl.viewport(0,0,base.width,base.height);gl.enable(gl.DEPTH_TEST);
  gl.uniform1f(gl.getUniformLocation(p,'sep'),cfg.eyeSeparation);
  const eye=gl.getUniformLocation(p,'eye'),buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [name,n,off] of [['point',3,0],['normal',3,12],['shade',4,24]]){
   const a=gl.getAttribLocation(p,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,off);
  }
  for(const [i,stage] of data.stages.entries()){
   if(i>0&&JSON.stringify(stage.anchors)!==JSON.stringify(maps[i-1]))throw Error('Toon platform anchors differ from collision');
   for(const [name,packed] of Object.entries(stage.groups)){
    const raw=Uint8Array.from(atob(packed),c=>c.charCodeAt(0));
    const verts=new Float32Array(raw.buffer);if(verts.length%30)throw Error('Malformed toon mesh');
    gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
    for(const e of [-1,0,1]){
     gl.uniform1f(eye,e);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.drawArrays(gl.TRIANGLES,0,verts.length/10);gl.finish();
     let x0=0,y0=0,x1=base.width,y1=base.height;
     if(name!=='world'){
      let loX=1280,loY=720,hiX=0,hiY=0;
      for(let k=0;k<verts.length;k+=10){
       const [x,y]=gsProjectToon(verts[k],verts[k+1],verts[k+2],e,cfg.eyeSeparation);
       loX=Math.min(loX,x);loY=Math.min(loY,y);hiX=Math.max(hiX,x);hiY=Math.max(hiY,y);
      }
      x0=cl(Math.floor(loX*base.width/1280)-2,0,base.width-1);x1=cl(Math.ceil(hiX*base.width/1280)+2,x0+1,base.width);
      y0=cl(Math.floor(loY*base.height/720)-2,0,base.height-1);y1=cl(Math.ceil(hiY*base.height/720)+2,y0+1,base.height);
     }
     const c=document.createElement('canvas');c.width=x1-x0;c.height=y1-y0;
     c.getContext('2d').drawImage(base,x0,y0,c.width,c.height,0,0,c.width,c.height);
     result.textures.set(i+':'+e+':'+name,{c,x:x0*1280/base.width,y:y0*720/base.height,w:c.width*1280/base.width,h:c.height*720/base.height});
    }
    result.groups++;
   }
  }
  if(!result.textures.get('1:0:world')?.c.width)throw Error('No arena materialized');
  result.backend='webgl-toon';result.stereo=true;
  gl.deleteProgram(p);gl.deleteBuffer(buffer);gl.deleteShader(vertex);gl.deleteShader(fragment);
 }catch(e){result.textures.clear();result.reason=e.message;result.stereo=false;}
 finally{gl.getExtension('WEBGL_lose_context')?.loseContext();}
 return result;
}
function gsToonDraw(i,name,w=1280,h=720){
 const tex=GS.toon?.textures.get(i+':'+(GS.toonEye||0)+':'+name);if(!tex)return false;
 g.drawImage(tex.c,tex.x*w/1280,tex.y*h/720,tex.w*w/1280,tex.h*h/720);return true;
}
function gsToonArena(current){
 if(!gsToonDraw(stage,'world'))return false;
 const d=GS.cfg.arenas.layers[stage-1];
 for(const [i,z] of current.entries()){
  const [a,b,y]=z.a,w=b-a;
  if(z.down>0){rect(a,y,w,2,'#ce9d7255');label('Reforming',(a+b)/2,y+17,11,'#ffcf9f');continue;}
  gsToonDraw(stage,'tile_'+i);
  if(z.warn||z.hp<2){line(a,y,b,y,z.warn?'#fff3b7':'#ff795e',3);if(i&&z.hp<2)for(const u of [.29,.71]){const x=a+w*u;line(x,y,x-5,y+6,'#f37d63',1.8);line(x-5,y+6,x+2,y+16,'#f37d63',1.8);}}
 }
 return true;
}
function gsToonLobby(w,h){
 return gsToonDraw(0,'world',w,h);
}
function gsSceneView(w,h,draw){
 if(!GS.prefs?.stereo||!GS.toon?.stereo||!['fight','cinematic','standoff','release'].includes(mode))return draw();
 rect(0,0,w,h,'#060714');
 const vw=w*.5, vh=h*.5, top=(h-vh)*.5;
 try{
  for(const i of [0,1]){GS.toonEye=i?1:-1;g.save();
   try{g.beginPath();g.rect(i*vw,top,vw,vh);g.clip();g.translate(i*vw,top);g.scale(.5,.5);draw();}
   finally{g.restore();}
  }
 }finally{GS.toonEye=0;}
}
