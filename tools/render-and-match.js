const GS={cfg:JSON.parse(document.getElementById('nexus-config').textContent),look:'pixel',motion:matchMedia('(prefers-reduced-motion: reduce)'),sky:new Map(),ticket:null,reveal:0,flow:null,sideChoice:null};
GS.look=GS.cfg.presentation.defaultLook;
function gsPaintColor(hex,k){
 const n=parseInt(hex.slice(1),16), f=x=>Math.min(255,Math.round(x*k));
 return '#'+((1<<24)+(f(n>>16)<<16)+(f((n>>8)&255)<<8)+f(n&255)).toString(16).slice(1)
}
function gsSprite(id,pose) {
 const f=GS.cfg.fighters, [accent,metal,trim,helmet,weapon]=f.profiles[id],
 key=id+':'+pose;
 GS.sprites??=new Map();
 if(GS.sprites.has(key))return GS.sprites.get(key);
 const c=document.createElement('canvas');c.width=76;c.height=64;
 const x=c.getContext('2d');x.scale(2,2);x.imageSmoothingEnabled=false;
 const put=(a,b,w,h,d)=>{x.fillStyle=d;x.fillRect(a,b,w,h)};
 const ink='#101321',shade=gsPaintColor(metal,.61),light=gsPaintColor(metal,1.28);
 const dy=pose==='crouch'?4:0;
 const offset=pose==='advance'?1:pose==='hurt'?-1:0;
 for(let k=0;k<10;k++){
   const w=3+Math.floor(k/3), bx=9-Math.floor(k/3)-(pose==='air'?2:0);
   if(![4,7,9].includes(id))put(bx,11+k+dy,w,1,k%3===0?shade:gsPaintColor(metal,.47));
 }
 const color={K:ink,H:metal,A:accent,W:'#eaf5f1',D:shade,P:trim};
 f.body.forEach((row,y)=>[...row].forEach((v,i)=>{
   if(!color[v])return;
   const leg=y>=14, step=leg&&pose==='advance'?(i<10?-1:1):0;
   const py=7+y+(leg&&pose==='air'?(i<10?-2:0):leg?0:dy);
   put(8+i+offset+step,py,1,1,color[v]);
   if(v==='H'){const sx=8+i+offset+step; if((i+y)%5===0)put(sx,py,.5,.5,light);if((i-y)%4===0)put(sx+.5,py+.5,.5,.5,shade);}
   if(v==='W'&&i%2===0)put(8+i+offset,py+.5,1,.5,gsPaintColor(accent,.87));
 }));
 const crest=[
  [[15,3,2,5],[17,6,3,2],[20,4,1,4]],
  [[12,2,2,6],[14,4,2,4],[22,2,2,6],[20,4,2,4]],
  [[12,2,1,6],[10,3,3,1],[22,2,1,6],[22,3,3,1]],
  [[12,5,12,3],[10,6,3,5],[23,6,3,5]],
  [[10,5,5,1],[8,3,5,1],[21,5,5,1],[24,3,5,1]],
  [[10,4,3,3],[12,6,3,3],[22,6,3,3],[24,4,3,3]],
  [[13,3,8,1],[12,4,2,2],[21,4,2,2],[21,6,2,2]],
  [[13,4,11,3],[11,6,5,3],[22,6,3,6]],
  [[15,2,7,5],[13,6,11,2]],[[13,3,10,1],[11,4,2,3],[23,4,2,3],[14,7,8,1]]
 ][helmet];
 for(const [a,b,w,h] of crest){put(a+offset,b+dy,w,h,trim);put(a+offset,b+dy,w,.5,gsPaintColor(trim,1.18));put(a+offset+w-.5,b+dy,.5,h,gsPaintColor(trim,.77));}
 put(13+offset,11.25+dy,10,1.5,shade);put(14+offset,11.25+dy,2.75,.75,accent);put(19.25+offset,11.25+dy,2.75,.75,accent);
 const raised=pose==='attack'?6:0;const wx=pose==='attack'?24:23, wy=18+dy-raised;
 put(wx,wy,5,3,ink);put(wx+1,wy+1,4,1,metal);put(wx+4,wy+1,3,2,trim);
 if([2,4].includes(weapon)){
  for(let j=-5;j<=5;j++)put(wx+6+Math.floor(Math.abs(j)*.5),wy+j+1,2,1,trim);
  put(wx+4,wy-4,1,11,accent);
 }else if([3,5,8].includes(weapon)){
  put(wx+5,wy-2,3,10,shade);put(wx+6,wy-5,6,6,ink);put(wx+7,wy-4,4,4,metal);put(wx+7,wy-4,4,1,trim);
  if(weapon===8){put(wx+5,wy-6,5,13,shade);put(wx+5,wy-5,1,10,accent);}
 }else if(weapon===9||weapon===6){
  put(wx+6,wy-4,6,6,ink);put(wx+7,wy-3,4,4,accent);put(wx+8,wy-2,2,2,trim);
 }else{
  for(let j=0;j<([7].includes(weapon)?5:9);j++){put(wx+5+j,wy-j,2,2,ink);put(wx+6+j,wy-j,1,1,accent);}
 }
 GS.sprites.set(key,c);return c;
}
function knight(x,y,s,id,pose='idle'){
 if(GS.look==='classic')return knightClassic(x,y,s,id);
 if(GS.look==='divine'){
   const n=roster[id], bake=mode!=='fight'?.46:.64;
   g.save();g.translate(x,y);g.scale(s*bake,s*bake);
   if(pose==='hurt')g.rotate(-.12);
   else if(pose==='attack')g.rotate(.10);
   if(pose==='crouch')g.scale(1.07,.79);
   // Original helm, weapon, sigils, articulated plates and animated cloth stay intact.
   if(!gsReduced()){g.shadowColor=n.col;g.shadowBlur=GS.bake?(GS.bake==='main'?5:1):mode==='fight'?3:8;}
   knightClassic(0,0,1,id);
   g.shadowBlur=0;
   const a=GS.cfg.presentation.divine.rim;
   g.save();g.globalAlpha*=a;
   line(-39,-161,-22,-174,n.col,2);line(23,-159,43,-145,n.col,2);
   line(-29,-38,-22,-12,n.col,1.3);
   g.restore();g.restore();return;
 }
 const z=gsSprite(id,pose), px=GS.cfg.fighters.pixelSize*s*1.27;
 g.save();g.imageSmoothingEnabled=false;g.drawImage(z,Math.round(x-18*px),Math.round(y-25*px),38*px,32*px);g.restore();
}
function gsSky(i){
 if(GS.sky.has(i))return GS.sky.get(i);
 const d=GS.cfg.arenas.layers[i],seed={v:(i+1)*6709};
 const rnd=()=>((seed.v=(Math.imul(1664525,seed.v)+1013904223)>>>0)/4294967296);
 const make=()=>{const c=document.createElement('canvas');c.width=320;c.height=180;return [c,c.getContext('2d')]};
 let [sky,k]=make(), bg=k.createLinearGradient(0,0,0,180);
 bg.addColorStop(0,d.night);bg.addColorStop(.69,d.horizon);bg.addColorStop(1,d.near);k.fillStyle=bg;k.fillRect(0,0,320,180);
 for(let j=0;j<120;j++){k.globalAlpha=.16+rnd()*.48;k.fillStyle=d.accent;k.fillRect(Math.floor(rnd()*320),Math.floor(rnd()*112),j%19===0?2:1,1)}
 k.globalAlpha=1;
 const cx=i===1?173:i===2?183:157,cy=i===1?50:i===2?56:59,rr=i===1?31:i===2?26:34;
 for(let y=-rr;y<=rr;y++){
  let w=Math.floor(Math.sqrt(rr*rr-y*y));k.fillStyle=y%3===0?d.accent:d.mist;k.globalAlpha=.27+Math.max(0,y+rr)/(rr*6);
  k.fillRect(cx-w,cy+y,w*2+1,1);
  if(i!==0){k.fillStyle=d.night;k.globalAlpha=.86;k.fillRect(cx-w+2,cy+y,Math.max(0,w*2-3),1)}
 }
 k.globalAlpha=1;k.fillStyle=d.accent;k.fillRect(cx-1,cy-6,2,13);k.fillRect(cx-5,cy,11,1);
 const layers=[];
 for(let l=0;l<3;l++){
  let [c,x]=make(),cols=[d.far,d.mid,d.near], ground=112+18*l;
  x.fillStyle=cols[l];x.fillRect(0,ground,320,180-ground);
  for(let at=0;at<320;){
   const w=Math.min(320-at,7+Math.floor(rnd()*(12+6*l))), y=ground-8-Math.floor(rnd()*(12+14*l));
   x.fillStyle=cols[l];x.fillRect(at,y,w,ground-y); x.fillStyle=d.far; x.globalAlpha=.24+l*.04;x.fillRect(at+1,y+1,1,ground-y-1);x.fillRect(at+1,y+1,Math.max(1,w-2),1);x.globalAlpha=1;
   if(d.silhouette==='spire'){for(let z=0;z<7+l*2;z++)x.fillRect(at+Math.floor(w/2)-Math.max(0,4-z/2|0),y-z,Math.min(w,Math.max(1,8-z)),1)}
   if(d.silhouette==='gate'){x.fillRect(at-1,y-3,w+2,3);x.fillRect(at+2,y-7,3,4);x.fillRect(at+w-5,y-7,3,4)}
   if(d.silhouette==='arcade'){const j=Math.max(2,Math.floor(w*.3));x.fillRect(at+j,y-4,Math.max(1,w-2*j),4);x.fillRect(at,y+4,w+1,2)}
   for(let j=0;j<5+l*3;j++){x.globalAlpha=(l+1)*.095;x.fillStyle=d.accent;x.fillRect(at+Math.min(w-1,2+Math.floor(rnd()*Math.max(2,w-3))),y+3+Math.floor(rnd()*Math.max(1,ground-y-3)),1,j%3?1:2)}
   x.globalAlpha=1;at+=w+2+Math.floor(rnd()*8)
  }
  layers.push(c);
 }
 GS.sky.set(i,{sky,layers});return {sky,layers};
}
function gsBackdrop(w,h){
 const i=cl(stage-1,0,2),d=GS.cfg.arenas.layers[i],a=gsSky(i);
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(a.sky,0,0,w,h);
 const shift=mode==='fight'&&duo.length===2?cl(((P.x+E.x)/2-640)/110,-3,3):Math.sin(t*.12)*3;
 a.layers.forEach((pic,j)=>{const x=gsReduced()?0:Math.round(shift*d.parallax[j+1]*4)/4;g.drawImage(pic,x,0,w,h);if(x)g.drawImage(pic,x>0?x-w:x+w,0,w,h);});
 g.restore();
}
function gsDivineBackdrop(w,h){
 const idx=cl(stage-1,0,2), d=GS.cfg.arenas.layers[idx], play=['fight','home','search','linked','cinematic','standoff','release'].includes(mode),
  c=GS.cfg.presentation.divine, portrait=w/h<.95, key='divine:'+idx+':'+play+':'+portrait;
 if(!GS.sky.has(key)){
  const a=document.createElement('canvas');a.width=portrait?c.skyHeight:c.skyWidth;a.height=portrait?c.skyWidth:c.skyHeight;
  const k=a.getContext('2d'), W=a.width,H=a.height, x=W*(play?.5:portrait?.70:.74),y=H*(portrait?.16:c.eclipseCenter),r=Math.min(W,H)*.137;
  let ss=81341+idx*16819;
  const rnd=()=>((ss=(Math.imul(ss,1664525)+1013904223)>>>0)/4294967296);
  const path=(col,points)=>{k.fillStyle=col;k.beginPath();points.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.closePath();k.fill()};
  const circle=(x,y,r,col,width=0)=>{k.beginPath();k.arc(x,y,r,0,Math.PI*2);if(width){k.strokeStyle=col;k.lineWidth=width;k.stroke()}else{k.fillStyle=col;k.fill()}};
  const sky=k.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#080721');sky.addColorStop(.43,d.night);sky.addColorStop(.71,d.horizon);sky.addColorStop(1,'#0b081a');
  k.fillStyle=sky;k.fillRect(0,0,W,H);
  for(let i=0;i<210;i++){k.fillStyle=i%9?'#fff6d87d':d.accent;k.fillRect(rnd()*W,rnd()*H*.64,i%9?1:2,1)}
  // The Duels eclipse, gold calibration marks and four-point sigil, not a generic neon moon.
  const halo=k.createRadialGradient(x,y,r*.78,x,y,r*2.8);
  halo.addColorStop(0,d.accent+'96');halo.addColorStop(.38,d.mist+'30');halo.addColorStop(1,d.mist+'00');
  k.fillStyle=halo;k.fillRect(0,0,W,H);
  circle(x,y,r+7,d.accent+'64',1);circle(x,y,r,'#0a0923');circle(x,y,r,'#ffe6a9',2.5);
  for(let i=0;i<72;i++){
   const a=i*Math.PI/36, l=r*(i%9?1.21:1.43), b=r*1.12;
   k.strokeStyle=i%9?'#ffda9c6b':'#ffe1a5ce';k.lineWidth=i%9?1:2;
   k.beginPath();k.moveTo(x+Math.cos(a)*b,y+Math.sin(a)*b);k.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);k.stroke();
  }
  path('#ffdda1',[[x,y-r*.82],[x+5,y-6],[x+r*.53,y],[x+5,y+6],[x,y+r*.82],[x-5,y+6],[x-r*.53,y],[x-5,y-6]]);
  for(let layer=0;layer<2;layer++){
   const base=H*(.74+layer*.09);
   for(let i=0;i<31;i++){
    const X=i*W/30+(rnd()-.5)*35,b=7+rnd()*26,h=22+rnd()**1.65*H*.23;
    const Y=base-h,n=idx===1?1.6:idx===2?.67:1;
    const col=layer?d.near:d.far;
    if(idx===0&&i%3===0){
     path(col,[[X-b,base],[X-b*.68,Y+14],[X-b*.46,Y+14],[X-b*.4,Y+4],[X+b*.4,Y+4],[X+b*.46,Y+14],[X+b*.68,Y+14],[X+b,base]]);
     k.fillStyle=d.accent+'3f';k.fillRect(X-b*.43,Y+5,b*.86,1);
    } else if(idx===1&&i%2===0){
     path(col,[[X-b,base],[X-b*.36,Y+14],[X-2,Y-24],[X+b*.33,Y+17],[X+b,base]]);
    } else {
     path(col,[[X-b,base],[X-b*n*.48,Y+11],[X,Y],[X+b*n*.43,Y+12],[X+b,base]]);
    }
    if(i%3===0){k.fillStyle=d.accent+'75';k.fillRect(X,Y+15,1,12);k.fillRect(X-1,Y+16,3,2)}
   }
  }
  const haze=k.createLinearGradient(0,H*.55,0,H);
  haze.addColorStop(0,d.near+'00');haze.addColorStop(.55,d.near+'18');haze.addColorStop(1,'#0a071c');
  k.fillStyle=haze;k.fillRect(0,H*.55,W,H*.45);
  if(GS.warm?.arenaLights?.[idx]){k.globalCompositeOperation='source-over';k.drawImage(GS.warm.arenaLights[idx],0,0,W,H);}
  GS.sky.set(key,a);
 }
 g.drawImage(GS.sky.get(key),0,0,w,h);
 if(!gsReduced()){
  g.save();g.globalAlpha=c.murmur;
  for(let i=0;i<8;i++){
   const X=((i*.179+t*.007)%1)*w,Y=h*(.43+i%3*.09);
   line(X-25,Y+3,X,Y,d.accent,1.25);
  }
  g.restore();
 }
}
function gsDivineAttack(p,col){
 const heavy=p.move===2, a=heavy?-2.03:-.76,b=heavy?-.26:.55,
  travel=cl(p.anim*5,.13,1),r=heavy?75:65;
 g.save();g.translate(7,-53);
 g.globalAlpha*=.7*travel;
 g.beginPath();g.arc(0,0,r,a,b);g.arc(0,0,r-8,b,a,true);g.closePath();
 const gem=g.createLinearGradient(0,-r,60,24);
 gem.addColorStop(0,col+'12');gem.addColorStop(.61,col);gem.addColorStop(1,'#fff0c8');
 g.fillStyle=gem;g.fill();
 g.beginPath();g.arc(0,0,r+1,a+.11,b-.05);g.strokeStyle='#fff0c8';g.lineWidth=1.65;g.stroke();g.restore();
}
function gsPlatforms(current=tiles){
 const d=GS.cfg.arenas.layers[stage-1];
 for(const z of current){
  const [a,b,y]=z.a,w=b-a;
  if(z.down>0){rect(a,y,w,2,'#ce9d7266');label('Reforming',Math.round((a+b)/2),y+19,12,'#ffcf9f');continue;}
  const deep=z===current[0]?60:25;
  rect(a,y,w,deep,'#121929');rect(a+4,y+4,w-8,deep-5,d.mid);rect(a+4,y+deep-8,w-8,3,'#172238');rect(a+6,y+7,w-12,1,'#405169');
  rect(a,y,w,4,z.warn?'#fff3b7':z.hp<2?'#ff795e':d.accent);
  rect(a,y+4,w,3,'#343f50');
  rect(a,y+deep-2,w,2,d.far);
  for(let x=a+9;x<b-12;x+=24){
   rect(x,y+9,12,3,d.far);rect(x+13,y+14,3,4,'#353e48');
   if(z===current[0]){rect(x+4,y+29,12,3,d.far);rect(x+11,y+32,4,12,'#212e3e')}
  }
  if(z.hp<2&&z!==current[0]){
   for(const k of [.28,.73]){const x=a+Math.round(w*k);line(x,y,x+5,y+7,'#f58b60',2);line(x+5,y+7,x-1,y+15,'#f58b60',2);line(x-1,y+15,x+4,y+22,'#f58b60',2)}
  }
 }
}
function gsContact(p){
 let surface=tiles.filter(z=>z.down<=0&&p.x>=z.a[0]&&p.x<=z.a[1]&&z.a[2]>=p.y-1&&z.a[2]-p.y<110).sort((a,b)=>a.a[2]-b.a[2])[0];
 if(!surface)return;const y=surface.a[2],h=Math.max(0,y-p.y);
 if(h<32)gsGroundGlow(spec(p).id,p.x,y+2,87,23,.43*(1-h/32));
 g.save();g.globalAlpha=.41*(1-h/125);g.fillStyle='#070b14';g.beginPath();g.ellipse(p.x,y+2,18+h*.13,4+h*.014,0,0,T);g.fill();g.restore();
}
function gsHud(){
 for(let i=0;i<2;i++){
  const p=duo[i],o=spec(p),life=i?en:hp,maxLife=i?max:100,x=i?918:40;
  rect(x-4,20,330,65,'#0a1022e8');label(o.name.toUpperCase(),x+5,41,18,'#f7edde','left');
  label((i?(local?'P2':'CPU'):'P1')+'  '+life,x+310,40,14,o.col,'right');
  rect(x+4,49,310,10,'#3e3247');rect(x+4,49,310*cl(life/maxLife,0,1),10,o.col);
  rect(x+4,65,204,4,'#314252');rect(x+4,65,204*(p.power/100),4,gsPaintColor(o.col,.74));
  for(let n=0;n<3;n++)rect(x+261+n*16,65,11,5,p.favor>n?'#ffdb8d':'#506378');
  label(p.meter>=100&&!p.spent?'Ultimate ready':p.roll>0?'Dodge recovering':o.skill,x+6,80,11,'#e0e8f0','left');
 }
 label(scores.join(' : '),640,42,31,'#fff0cf');label('ROUND '+round,640,66,12,'#bacbe5');
 if(clock>0){const z=clock<.45?'FIGHT':String(Math.ceil((clock-.45)/.65));label(z,640,175,43,'#feefb7')}
 else if(mt>0&&msg)label(msg,640,111,16,'#fff0cc');
}
const GS_PREFS_KEY='godstar.preferences.v1';
function gsLoadPrefs(){
 if(GS.prefs)return;
 let stored={};try{stored=JSON.parse(localStorage.getItem(GS_PREFS_KEY)||'{}')||{}}catch{}
 const a=GS.cfg.presentation.divine.looks;
 GS.prefs={version:1,volume:Number.isFinite(stored.volume)?cl(stored.volume,0,1):.7,reduced:stored.reduced===true,stereo:stored.stereo===true,look:a.includes(stored.look)?stored.look:GS.cfg.presentation.defaultLook,pick:Number.isInteger(stored.pick)&&roster[stored.pick]?stored.pick:0,play:['cpu','local','online'].includes(stored.play)?stored.play:null};
 GS.playMode=GS.prefs.play;GS.look=GS.prefs.look;pick=GS.prefs.pick;
}
function gsSavePrefs(delta){
 Object.assign(GS.prefs,delta);
 try{localStorage.setItem(GS_PREFS_KEY,JSON.stringify(GS.prefs));}catch{}
}
function gsOutput(){
 if(GS.gain?.context!==ac){
  GS.gain=ac.createGain();GS.gain.gain.value=GS.prefs?.volume??.7;GS.gain.connect(ac.destination);
 }
 return GS.gain;
}
function gsAudioUI(root){
 const label=document.createElement('label');label.className='gs-volume';
 const input=document.createElement('input');input.type='range';input.min=0;input.max=100;input.value=Math.round(GS.prefs.volume*100);
 const caption=document.createElement('span');caption.textContent='Volume';label.append(caption,input);
 input.addEventListener('input',()=>{const v=cl(Number(input.value)/100,0,1);gsSavePrefs({volume:v});if(ac)gsOutput().gain.setTargetAtTime(v,ac.currentTime,.035);});
 const b=button('',()=>{gsSavePrefs({reduced:!GS.prefs.reduced});sync();},'opt');
 function sync(){b.textContent='Reduced effects: '+(GS.prefs.reduced?'On':'Off');b.setAttribute('aria-pressed',String(GS.prefs.reduced));}
 sync();root.append(label,b);
}
function gsBlocked(i){return mode==='fight'&&GS.overlay?.owner===i}
function gsNeutral(i){
 for(const c of controlsMap[i])delete held[c];
 if(i===0)clearMouse();
 if(net){if(i===0){liveDir={};edge=[];}}
 else if(duo[i]){duo[i].dir={};duo[i].pending=null;}
 GS.padLatch??=new Set();GS.padLatch.add(i);
}
function gsCloseOverlay(focus=false){
 const e=GS.overlay;if(!e)return;
 GS.overlay=null;e.el.remove();gsNeutral(e.owner);
 if(focus&&e.previous?.isConnected)e.previous.focus({preventScroll:true});
}
function gsLiveOptions(i=0){
 if(mode!=='fight')return;
 if(GS.overlay){if(GS.overlay.owner===i)gsCloseOverlay(true);return;}
 gsNeutral(i);
 const el=document.createElement('aside');el.className='gs-live-options';el.setAttribute('aria-label','In-match settings');
 const header=document.createElement('div');header.className='gs-live-header';
 const title=document.createElement('strong');title.textContent='Settings';
 const close=button('Close',()=>gsCloseOverlay(true),'opt');header.append(title,close);
 const hint=document.createElement('p');hint.textContent='Match continues';
 el.append(header,hint);gsAudioUI(el);document.body.append(el);
 GS.overlay={el,owner:i,previous:document.activeElement};close.focus({preventScroll:true});
}
function gsPadSettings(i,d,old,dirs){
 const e=GS.overlay,blocked=e?.owner===i;
 if(blocked){
  dirs[i]={};
  if(d.dodge&&!old.dodge){gsCloseOverlay(true);return true;}
  const controls=[...e.el.querySelectorAll('button,input')],f=document.activeElement,at=controls.indexOf(f);
  if((d.up&&!old.up)||(d.down&&!old.down))controls[(at+(d.up?-1:1)+controls.length)%controls.length]?.focus();
  if((d.left&&!old.left||d.right&&!old.right)&&f?.type==='range'){d.left?f.stepDown():f.stepUp();f.dispatchEvent(new Event('input'));}
  if((d.jump&&!old.jump||d.strike&&!old.strike)&&f?.tagName==='BUTTON')f.click();
  return true;
 }
 if(GS.padLatch?.has(i)){
  if(Object.keys(d).some(k=>k!=='start'&&d[k])){dirs[i]={};return true;}
  GS.padLatch.delete(i);
 }
 return false;
}
function gsOverlayKey(e){
 const o=GS.overlay;if(!o||mode!=='fight')return false;
 if(e.code==='Escape'){e.preventDefault();gsCloseOverlay(true);return true;}
 if(e.target.closest?.('.gs-live-options')&&(e.code==='Tab'||e.code==='Enter'||e.code==='Space'||(e.target.type==='range'&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.code))))return true;
 if(controlsMap[o.owner].includes(e.code)){e.preventDefault();return true;}
 return false;
}

function gsMiniature(id){
 GS.miniatures??=new Map();
 if(GS.miniatures.has(id))return GS.miniatures.get(id);
 const p=document.createElement('canvas');p.width=94;p.height=70;
 const previous=g;
 try{g=p.getContext('2d');knightClassic(45,82,.39,id);}
 finally{g=previous;}
 const url=p.toDataURL();GS.miniatures.set(id,url);return url;
}
function gsGearIcon(){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><path stroke-linejoin="round" d="m10 3-1 3-2 1-3-1-2 3 2 2v2l-2 2 2 3 3-1 2 1 1 3h4l1-3 2-1 3 1 2-3-2-2v-2l2-2-2-3-3 1-2-1-1-3z"/><circle cx="12" cy="12" r="3"/></svg>';}
function gsGroundGlow(id,x,y,w,h,power=1){
 const art=GS.glowTextures?.[id];if(!art||power<=0)return;
 g.save();g.globalAlpha*=power;g.globalCompositeOperation='screen';
 g.drawImage(art,x-w*.5,y-h*.5,w,h);g.restore();
}
function gsHome(){
 gsLoadPrefs();if(net)disconnect();gsCloseOverlay();local=gsMode()==='local';GS.lobbyFrame=null;
 stage=arena+1;GS.selectSide=0;GS.localReady=null;GS.rail=null;const cold=GS.opening===undefined;GS.opening??=performance.now();
 screen('home','','');panel.setAttribute('aria-label','Choose your fighter');
 const picker=document.createElement('div');picker.className='gs-picker';
 const title=document.createElement('h2');title.setAttribute('aria-live','polite');
 const row=document.createElement('div');row.className='gs-carousel';row.setAttribute('role','group');row.setAttribute('aria-label','Choose your fighter');
 const selected=document.createElement('div');selected.className='gs-selected';
 const detail=document.createElement('small');
 const actions=document.createElement('div');actions.className='gs-actions';
 const more=document.createElement('div');more.className='gs-tools';more.hidden=true;
 const start=button('FIGHT',gsPlay,'gold gs-fight');
 const cue=document.createElement('small');cue.className='gs-play-cue';
 const options=button(gsGearIcon(),()=>{more.hidden=!more.hidden;options.setAttribute('aria-expanded',String(!more.hidden));if(!more.hidden)more.querySelector('input')?.focus({preventScroll:true});},'gs-settings-gear');
 options.setAttribute('aria-label','Settings');options.title='Settings';
 const setup=document.createElement('div');setup.className='gs-match-setup';setup.hidden=true;
 const customize=button('Match setup',()=>{setup.hidden=!setup.hidden;customize.setAttribute('aria-expanded',String(!setup.hidden));},'opt');customize.setAttribute('aria-expanded','false');
 gsAudioUI(more);
 options.setAttribute('aria-expanded','false');
 const meta=[];
 function current(){return GS.selectSide?rival:pick;}
 function update(){
  const o=roster[current()];
  title.textContent=o.name;title.style.setProperty('--fighter',o.col);selected.style.setProperty('--fighter',o.col);
  detail.textContent=o.role+' · '+o.skill;
  row.setAttribute('aria-label',GS.selectSide?(local?'Choose Player 2':'Choose computer rival'):'Choose your fighter');
  meta.forEach(([b,label,value])=>{b.textContent=label+': '+value();b.hidden=!local&&b.dataset.local==='yes';});
 }
 function select(id,dir=0){
  if(id!==current()){
   gsRailTarget(id,dir);
   if(GS.selectSide)rival=id;else{pick=id;gsSavePrefs({pick:id});}
  }
  update();
 }
 const step=d=>select((current()+d+roster.length)%roster.length,d);
 const previous=button('‹',()=>step(-1),'gs-arrow'),next=button('›',()=>step(1),'gs-arrow');
 previous.setAttribute('aria-label','Previous fighter');next.setAttribute('aria-label','Next fighter');
 previous.spin=next.spin=step;
 row.addEventListener('keydown',e=>{
  if(e.key==='Home'||e.key==='End'){e.preventDefault();e.stopPropagation();select(e.key==='Home'?0:roster.length-1);}
 });
 row.append(previous,title,next);
 function control(label,value,go,onlyLocal=false,global=false){
  const b=button('',()=>b.spin(1),'opt');b.spin=d=>{go(d);update();};
  if(onlyLocal)b.dataset.local='yes';meta.push([b,label,value]);(global?more:setup).append(b);
 }
 control('Play mode',()=>({local:'Local duel',cpu:'Computer duel',online:'Online duel'})[gsMode()],d=>{const modes=['cpu','local','online'];GS.playMode=modes[(modes.indexOf(gsMode())+d+modes.length)%modes.length];gsSavePrefs({play:GS.playMode});local=GS.playMode==='local';GS.selectSide=0;GS.rail=null;gsPlayCue();},false,true);
 control('Wheel',()=>GS.selectSide?(local?'Player 2':'Computer'):'Player 1',()=>{GS.selectSide=1-GS.selectSide;GS.rail=null;previous.focus({preventScroll:true});});
 control('Arena',()=>arenas[arena],d=>{arena=(arena+d+arenas.length)%arenas.length;stage=arena+1;});
 control('Upgrades',()=>full?'Full builds':'Draft each round',()=>{full=!full;});
 control('Loadout',()=>String(build[GS.selectSide]+1),d=>{build[GS.selectSide]=(build[GS.selectSide]+d+3)%3;});
 control('First controller',()=>swapPad?'Player 2':'Player 1',()=>{swapPad=!swapPad;},true);
 if(GS.toon?.stereo)control('Stereo',()=>GS.prefs.stereo?'Side by side':'Off',()=>gsSavePrefs({stereo:!GS.prefs.stereo}),false,true);
 control('Visuals',()=>GS.cfg.presentation.divine.labels[GS.look],d=>{const a=GS.cfg.presentation.divine.looks;GS.look=a[(a.indexOf(GS.look)+d+a.length)%a.length];gsSavePrefs({look:GS.look});},false,true);
 const how=button('Controls',()=>manualBook(()=>home()),'opt');more.append(customize,setup,how);
 actions.append(start);picker.append(row);selected.append(detail,actions,cue,more);panel.append(picker,selected,options);
 if(cold&&!gsReduced()){const options={duration:GS.cfg.presentation.cinematic.openingMs,easing:'ease-out'};picker.animate([{opacity:0},{opacity:1}],options);selected.animate([{opacity:0},{opacity:1}],options);}
 gsCapability();gsPlayCue();update();previous.focus({preventScroll:true});
}
function gsReduced(){return GS.motion.matches||!!GS.prefs?.reduced}
function gsRailAt(now=performance.now()){
 const c=GS.rail;
 if(!c)return GS.selectSide?rival:pick;
 const p=cl((now-c.at)/GS.cfg.presentation.cinematic.cameraMs,0,1);
 return c.from+(c.to-c.from)*(1-(1-p)**3);
}
function gsRailTarget(id,dir){
 const from=gsRailAt(),n=roster.length;
 let to=id+n*Math.round((from-id)/n);
 if(dir&&Math.abs(to-from)===n*.5)to=from+dir*n*.5;
 GS.rail={from:gsReduced()?to:from,to,at:performance.now()};
}
function gsLineup(w,h,selected=GS.selectSide?rival:pick){
 const n=roster.length,now=performance.now(), v=Math.min(w,h), cam=GS.rail?gsRailAt(now):selected;
 const cx=w*.5, floor=h*(h>w?.68:.766), spread=v*(h>w?.34:.235);
 const center=selected,artists=[-1,1,0].map(offset=>{
  const id=(center+offset+n)%n,j=id+n*Math.round((cam-id)/n),dif=cl(j-cam,-2.05,2.05);
  return {id,dif,depth:Math.min(.72,Math.abs(dif)*.66),main:offset===0};
 });
 GS.lobbyDraws=artists.length;
 g.save();
 if(!gsToonLobby(w,h)){
 g.fillStyle='#14162eea';g.strokeStyle='#d7b97988';g.lineWidth=1.4;
 g.beginPath();g.ellipse(cx,floor+6,Math.min(w*.65,v*1.35),v*.09,0,0,T);g.fill();g.stroke();
 g.strokeStyle='#a98e5f44';g.beginPath();g.ellipse(cx,floor+10,Math.min(w*.58,v*1.22),v*.055,0,0,T);g.stroke();}
 const artWidth=v*(h>w?.57:.56);
 for(const p of artists){
  const x=cx+spread*1.28*p.dif,y=floor-v*.083*p.depth,z=artWidth*(1-.38*p.depth);
  gsGroundGlow(p.id,x,y+2,z*.53,z*.15,p.main?.85:.33);
  g.save();g.globalAlpha=p.main?1:.60+.16*(1-p.depth);
  g.drawImage(gsLobbyPoster(p.id,GS.look,p.main),x-z*.5,y-z*(352/384),z,z);
  g.restore();
 }
 g.restore();
}
function gsHomeArt(w,h){
 gsLineup(w,h);
 const p=cl((performance.now()-GS.opening)/GS.cfg.presentation.cinematic.openingMs,0,1);
 if(p>=1||gsReduced())return;
 const edge=w*.5*(1-p*p*(3-2*p)),soft=Math.min(edge,Math.max(2,w*.028));
 const left=g.createLinearGradient(edge-soft,0,edge,0),right=g.createLinearGradient(w-edge,0,w-edge+soft,0);
 left.addColorStop(0,'#050611');left.addColorStop(1,'#05061100');right.addColorStop(0,'#05061100');right.addColorStop(1,'#050611');
 rect(0,0,edge,h,left);rect(w-edge,0,edge,h,right);
}
function gsBeat(state,title,body){
 screen(state,'','');const el=document.createElement('div');el.className='gs-beat';
 const h=document.createElement('h2');h.textContent=title;
 const s=document.createElement('p');s.id='status';s.className='gs-duel-status';s.setAttribute('role','status');s.textContent=body;
 el.append(h,s);panel.append(el);return el;
}
function gsCapability(){
 if(GS.service!==undefined||GS.serviceProbe)return;
 if(location.protocol==='file:'){GS.service=false;return;}
 GS.serviceProbe=(async()=>{
  for(let attempt=0;attempt<2;attempt++){
   try{
    const r=await fetch(GS.cfg.matchmaking.queuePath,{cache:'no-store',signal:AbortSignal.timeout(4000)});
    if(!r.ok||!(r.headers.get('content-type')||'').includes('json'))return false;
    const v=await r.json();return v.protocol===GS.cfg.matchmaking.protocol&&v.rules===GS.cfg.matchmaking.rules&&v.peerPath===GS.cfg.matchmaking.peerPath;
   }catch{if(attempt===1)return false;}
  }
 })().then(result=>{GS.service=result;if(mode==='home')gsPlayCue();}).finally(()=>GS.serviceProbe=null);
}
function gsMode(){return GS.playMode||(GS.service?'online':'cpu')}
function gsPlayCue(){
 const el=document.querySelector('.gs-play-cue');
 if(el)el.textContent={local:'Local duel',cpu:'Computer duel',online:'Online duel'}[gsMode()];
}
function gsPlay(){
 if(mode!=='home')return;
 const target=gsMode();GS.rail=null;
 if(target==='online')return online();
 local=target==='local';
 gsStartTransit(pick);gsSearchScreen('search','',local?'Local duel':'Computer duel');
 const token=attempt,f=GS.cine;
 GS.reveal=setTimeout(()=>{
  GS.reveal=0;if(attempt!==token||mode!=='search'||GS.cine!==f)return;
  gsPairTake(local?'local':'cpu');
 },gsIntroTime());
}
function gsStartTransit(id){GS.cine={id,start:performance.now()}}
function gsIntroTime(){
 const c=GS.cfg.presentation.cinematic;return gsReduced()?c.reducedMs*3:c.launchMs+c.blackMs+c.minimumFlightMs;
}
function gsFlightLayers(w,h,sec,velocity=1){
 const d=GS.cfg.arenas.layers[stage-1],c=GS.cfg.presentation.cinematic;
 const ink=GS.look==='divine'?d.mid:'#181d35';
 g.save();
 for(let layer=0;layer<c.parallax.length;layer++){
  const speed=c.parallax[layer],period=layer===2?w*.27:w*.46;
  const drift=period*(sec*speed*velocity*7%1);
  g.globalAlpha=[.25,.36,.55][layer];
  for(let i=-1;i<6;i++){
   const x=i*period-drift,y=h*(.65+layer*.12);
   if(layer===2){line(x,y,x+w*.195,y-h*.018,d.accent,1.2);line(x+w*.07,y+23,x+w*.23,y+12,d.mist,1);}
   else {poly(layer===0?d.far:ink,x,y+h*.31,x+period*.17,y-h*(layer?.18:.26),x+period*.31,y-h*.09,x+period*.48,y-h*.15,x+period*.68,y+h*.31);}
  }
 }
 g.restore();
}
function gsTransit(w,h){
 const f=GS.cine,c=GS.cfg.presentation.cinematic,v=Math.min(w,h);
 if(!f){gsLineup(w,h);return;}
 if(gsReduced()){knight(w*.50,h*.66,v*.0033,f.id,'idle');return;}
 const dt=performance.now()-f.start;
 if(dt<c.launchMs){
  const p=cl(dt/c.launchMs,0,1),anticipation=.18;
  const u=cl((p-anticipation)/(1-anticipation),0,1);
  const y=h*.755+h*.018*Math.sin(cl(p/anticipation,0,1)*Math.PI)-h*1.19*u*u;
  const col=roster[f.id].col;
  if(u>.01){
   g.save();g.globalAlpha=.58*(1-u*.6);
   for(let i=-2;i<=2;i++)line(w*.5+i*v*.012,y-v*.016,w*.5+i*v*.029,y+v*(.09+u*.39),col,Math.max(1,v*.004));
   g.restore();
  }
  knight(w*.5,y,v*.00384,f.id,p<anticipation?'crouch':'air');gsGroundMask(w,h,cl((p-.84)/.16,0,1));return;
 }
 const flight=dt-c.launchMs-c.blackMs, u=cl(flight/470,0,1), sec=Math.max(0,flight)/1000;
 gsFlightLayers(w,h,sec);
 const x=w*(-.27+.74*(1-(1-u)**3)),y=h*(.63+.008*Math.sin(sec*4.6));
 const col=roster[f.id].col;
 g.save();
 g.globalAlpha=.23;for(let i=0;i<4;i++)line(x-v*(.15+i*.05),y-v*(.07+i*.02),x+v*.03,y-v*(.12+i*.021),col,1+i*.55);
 g.restore();g.save();g.translate(x,y);g.rotate(Math.PI*.31);
 knight(0,0,v*.0056,f.id,'attack');g.restore();
 const alpha=flight<0?1:1-cl(flight/155,0,1);
 if(alpha>0){g.save();g.globalAlpha=alpha;rect(0,0,w,h,'#03040c');g.restore();}
}
function gsClang(){
 if(!ac||ac.state!=='running')return;
 const start=ac.currentTime;
 GS.cfg.presentation.duelIntro.clangFrequencies.forEach((hz,i)=>{
  const o=ac.createOscillator(),v=ac.createGain();o.type=i?'sine':'triangle';
  o.frequency.setValueAtTime(hz,start);o.frequency.exponentialRampToValueAtTime(hz*.968,start+.18);
  v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(.10/(1+i*.65),start+.008);
  v.gain.exponentialRampToValueAtTime(.0001,start+.30+i*.042);o.connect(v).connect(ac.destination);o.start(start);o.stop(start+.53);
 });
}
function gsStageTiles(arenaId){
 GS.stageTiles??=maps.map(map=>map.map(a=>({a,hp:2,down:0,warn:0})));
 return GS.stageTiles[arenaId];
}
function gsPairTake(kind){
 const a=GS.flow;
 const take={kind,token:attempt,match:a?.pair?.match||null,ids:[pick,rival],arena,at:performance.now(),audio:new Set(),early:[]};
 GS.entrance=take;
 const e=gsBeat('cinematic','',kind==='online'?'Opponent found':kind==='local'?'Local duel':'Computer rival');
 e.append(button('Cancel',leave,'opt'));nav();
}
function gsPhase(){
 const e=GS.entrance,c=GS.cfg.presentation.cinematic;
 if(!e)return {phase:'none',p:0};
 if(mode==='release')return {phase:'release',p:cl((performance.now()-e.releaseAt)/c.releaseMs,0,1)};
 if(mode==='standoff')return {phase:'ground',p:1};
 const scale=gsReduced()?.44:1;
 let dt=(performance.now()-e.at)/scale;
 for(const [phase,ms] of [['approach',c.approachMs],['clash',c.clashHoldMs],['drop',c.descentMs],['land',c.landingMs]]){
  if(dt<ms)return {phase,p:cl(dt/ms,0,1)};dt-=ms;
 }
 return {phase:'ground',p:1};
}
function gsCineTick(){
 const e=GS.entrance;if(!e||attempt!==e.token)return;
 const {phase,p}=gsPhase();
 if(mode==='cinematic'){
  if(phase!=='approach'&&!e.audio.has('blade')){e.audio.add('blade');gsClang();}
  if((phase==='land'||phase==='ground')&&!e.audio.has('landing')){e.audio.add('landing');gsLandingSound();}
  if(phase==='ground')gsStandoff();
 }else if(mode==='standoff'&&e.restartAt&&performance.now()>=e.restartAt){
  e.restartAt=0;gsReadyStatus();
 }else if(mode==='release'&&p>=1){
  const early=e.early;GS.entrance=null;GS.cine=null;GS.localReady=null;
  ready=them=false;begin();
  for(const f of early)receive(f,e.token);
 }
}
function gsLandingSound(){
 if(!ac||ac.state!=='running')return;
 const at=ac.currentTime;
 for(const [hi,lo,vol,time] of [[117,42,.13,.22],[192,83,.06,.115]]){
  const o=ac.createOscillator(),amp=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(hi,at);
  o.frequency.exponentialRampToValueAtTime(lo,at+time);
  amp.gain.setValueAtTime(.001,at);amp.gain.exponentialRampToValueAtTime(vol,at+.014);amp.gain.exponentialRampToValueAtTime(.0001,at+time);
  o.connect(amp).connect(ac.destination);o.start(at);o.stop(at+time+.02);
 }
}
function gsGroundMask(w,h,alpha){
 if(alpha<=0||gsReduced())return;
 g.save();g.globalAlpha=cl(alpha,0,1);rect(0,0,w,h,'#040510');g.restore();
}
function gsRitual(w,h){
 const e=GS.entrance;if(!e)return;
 const {phase,p}=gsPhase(),air=phase==='approach'||phase==='clash'||(phase==='drop'&&p<.39);
 const roof=h-Math.max(26,dock.offsetHeight+4),scale=Math.min(w/1280,roof/720),ox=(w-1280*scale)/2,oy=(roof-720*scale)/2;
 g.save();g.translate(ox,oy);g.scale(scale,scale);
 const W=1280,H=720, stageMap=gsStageTiles(e.arena);
 gsDivineBackdrop(W,H);
 if(air)gsFlightLayers(W,H,(performance.now()-e.at)/1000,.88);
 else if(!gsToonArena(stageMap)){if(GS.look==='classic')g.drawImage(back[e.arena],0,0);else gsPlatforms(stageMap);}
 const floor=stageMap[0].a[2],span=GS.cfg.presentation.cinematic.landingSpan, smooth=u=>u*u*(3-2*u);
 let gap=span,y=floor,airStretch=0,dust=0,glint=0;
 if(phase==='approach'){gap=span+(740-span)*(1-smooth(p));y=392+12*smooth(p);airStretch=.24*(1-p);}
 if(phase==='clash'){y=404;glint=1-p;}
 if(phase==='drop'){y=air?404+230*(p/.39)**2:floor-(1-(p-.39)/.61)**1.6*168;}
 if(phase==='land'){dust=1-p;}
 if(phase==='release'){gap=span+(280-span)*smooth(p);}
 for(const i of [0,1]){
  const facing=i?-1:1,x=640-facing*gap,id=e.ids[i];
  if(!air){
   let dy=Math.max(0,floor-y);if(dy<34)gsGroundGlow(id,x,floor+2,122,25,.63*(1-dy/34));
   g.save();g.globalAlpha=.34*Math.max(.16,1-dy/200);g.fillStyle='#090819';g.beginPath();g.ellipse(x,floor+1,29+dy*.09,5,0,0,T);g.fill();g.restore();
  }
  g.save();g.translate(x,y);g.scale(facing,1);g.rotate(airStretch);
  const scale=GS.look==='classic'?.62:GS.look==='pixel'?1.02:.97;
  knight(0,0,scale,id,phase==='land'&&p<.37?'crouch':air?'attack':'idle');g.restore();
  const row=e.kind==='local'?GS.localReady?.[i]:e.kind==='cpu'?i===1||ready:i===seat?ready:them;
  const col=roster[id].col,same=e.ids[0]===e.ids[1];
  if(!air&&(phase==='land'||phase==='ground'||phase==='release')){
   label(roster[id].name+(same?' · '+(i+1):''),x,y+23,15,col);
   if(row)label('◆',x,y-139,15,'#ffdfa1');
  }
  const tx=x+facing*65,ty=y-66,pY=y-115;
  const tip=phase==='approach'?tx+facing*Math.min(Math.abs(640-tx),104):phase==='release'?640-facing*117*smooth(p):640;
  const dx=tip-tx,dy=pY-ty,l=Math.max(1,Math.hypot(dx,dy)),nx=-dy/l*6,ny=dx/l*6;
  poly(col,tx-nx,ty-ny,tip,pY,tx+nx,ty+ny);line(tx,ty,tip,pY,'#fff3d2',1.7);
  line(tx-nx*1.8,ty-ny*1.8,tx+nx*1.8,ty+ny*1.8,'#cea171',3);
 }
 if(glint>0){
  g.save();g.globalAlpha=glint*(gsReduced()?.44:.85);star(640,y-115,18+14*glint,'#fff4c2');ring(640,y-115,31+48*(1-glint),'#ffdba2',2);g.restore();
 }
 if(dust>0&&!gsReduced()){
  g.save();g.globalAlpha=dust*.47;
  for(let j=0;j<11;j++){const x=640+(j-5)*(22+(1-dust)*13);rect(x,floor-6-(1-dust)*(8+(j%4)*5),j%2?8:4,3,'#d7b18c');}
  g.restore();
 }
 g.restore();
 if(phase==='drop')gsGroundMask(w,h,.88*Math.max(0,1-Math.abs(p-.39)*7));
}
function gsCaptureEarly(o){
 const e=GS.entrance;
 if(!e||!['standoff','release'].includes(mode)||e.kind!=='online'||o.t!=='frame'||o.r!==matchNo+1)return false;
 if(Number.isInteger(o.n)&&o.n>=0&&o.n<30&&Array.isArray(o.e)&&e.early.length<30)e.early.push(o);
 return true;
}
function gsStartRelease(){
 if(mode!=='standoff'||!GS.entrance||GS.entrance.releaseAt)return;
 GS.entrance.releaseAt=performance.now();gsBeat('release','','');
}
function gsRemoteStart(o){
 const e=GS.entrance;
 if(!e||seat!==1||e.kind!=='online'||mode!=='standoff'||!ready||!them||o.match!==e.match||o.r!==matchNo+1)return;
 gsStartRelease();
}
function gsReadyStatus(){
 if(mode!=='standoff'||!GS.entrance)return;
 const kind=GS.entrance.kind;
 if(kind==='local'){if(GS.localReady.every(Boolean))gsStartRelease();else gsStatus(GS.localReady[0]?'Waiting for Player 2':GS.localReady[1]?'Waiting for Player 1':'');return;}
 if(kind==='cpu'){if(ready&&!GS.entrance.restartAt)gsStartRelease();return;}
 if(ready&&them){
  if(GS.entrance.restartAt)return;
  if(seat===0){send({t:'intro-go',match:GS.entrance.match,r:matchNo+1});gsStartRelease();}
  else gsStatus('Both ready');
 }else gsStatus(ready?'Waiting for opponent':them?'Opponent ready':'');
}
function gsConfirmSeat(i){
 if(mode!=='standoff'||!GS.entrance)return;
 if(GS.entrance.kind==='local'){
  if(GS.localReady[i])return;GS.localReady[i]=true;
 }else{
  if(ready)return;ready=true;
  if(GS.entrance.kind==='online'){gsNexusConsent(seat);send({t:'ready',phase:'intro',match:GS.entrance.match,r:matchNo+1});}
 }
 const b=panel.querySelector('[data-ready-seat="'+i+'"]');
 if(b){b.disabled=true;b.textContent='Ready ✓';}
 gsReadyStatus();if(mode==='standoff')nav();
}
function gsRematch(){
 const kind=net?'online':local?'local':'cpu';
 GS.entrance={kind,token:attempt,match:GS.flow?.pair?.match||null,ids:[pick,rival],arena,at:performance.now(),audio:new Set(),early:[]};
 if(kind==='local'){gsStandoff();return;}
 ready=true;them=kind==='online';GS.entrance.restartAt=performance.now()+(gsReduced()?160:360);
 gsBeat('standoff','','Rematch').append(button('Cancel',leave,'opt'));nav();
}
function gsIntroReady(o){
 if(!GS.flow||o.phase!=='intro'||o.match!==GS.flow.pair?.match||o.r!==matchNo+1||!['linked','cinematic','standoff'].includes(mode))return;
 them=true;gsNexusConsent(1-seat);if(mode==='standoff')gsReadyStatus();
}
function gsStandoff(){
 const kind=GS.entrance.kind;
 if(kind==='local')GS.localReady=[false,false];
 const el=gsBeat('standoff','','');el.setAttribute('aria-label','Ready to duel');
 for(const i of kind==='local'?[0,1]:[0]){
  const b=button(kind==='local'?'Player '+(i+1)+' ready':'Ready',()=>gsConfirmSeat(i),i?'gs-secondary':'gold');
  b.dataset.readySeat=i;el.append(b);
 }
 el.append(button('Cancel',leave,'gs-secondary'));gsReadyStatus();nav();
}

function scene(w,h){
 if(mode==='home'){
  const now=performance.now(),still=gsReduced()||((!GS.rail||now-GS.rail.at>GS.cfg.presentation.cinematic.cameraMs)&&now-GS.opening>GS.cfg.presentation.cinematic.openingMs);
  const stamp=[w,h,c.width,c.height,c.dataset.sizeEpoch,stage,GS.look,GS.selectSide?rival:pick].join('/');
  if(still&&GS.lobbyFrame===stamp){GS.lobbyIdleSkips=(GS.lobbyIdleSkips||0)+1;return;}
  GS.lobbyFrame=still?stamp:null;GS.lobbyPaints=(GS.lobbyPaints||0)+1;
 }
 if(['cinematic','standoff','release'].includes(mode))return gsRitual(w,h);
 if(['home','search','linked'].includes(mode)){
  if(GS.look==='pixel')gsBackdrop(w,h);else gsDivineBackdrop(w,h);
  if(mode==='home')gsHomeArt(w,h);
  else gsTransit(w,h);
  return;
 }
 if(GS.look==='classic')return sceneClassic(w,h);
 if(GS.look==='divine')gsDivineBackdrop(w,h);else gsBackdrop(w,h);
 if(mode!=='fight'){
  const alt=mode==='reveal'||mode==='result';
  const winner=mode==='result'&&en>hp?rival:pick;
  const me=GS.sideChoice?.fighter??pick;
  const z=Math.min(h,w)*.00215;
  if(mode==='reveal'){
    knight(w*.45,h*.81,z,seat?rival:pick);
    knight(w*.78,h*.81,z,seat?pick:rival);
  } else{
    const compact=w<721, divine=GS.look==='divine';
    const x=compact?w*(divine?.66:.64):w*.73;
    const y=compact?h*(divine?.34:.44):h*(divine?.93:.89);
    const size=Math.min(h,w)*(divine?(compact?.0021:.0042):(compact?.00155:.00305));
    if(!gsReduced()){const r=2+Math.sin(t*1.7)*2;line(x-size*52,y+5,x+size*51,y+5,'#98bdd94f',r);}
    knight(x,y,size,alt?winner:mode==='search'||mode==='linked'?me:pick,t%2.3>2.16?'advance':'idle');
  }
  return;
 }
 if(!gsToonArena(tiles))gsPlatforms();paintSeal();paintArts();
 for(const p of duo)gsContact(p);
 for(const p of [E,P]){
  const col=spec(p).col, pose=p.stun>0?'hurt':p.anim>0?'attack':p.duck?'crouch':!p.ground?'air':Math.abs(p.vx)>120&&Math.floor(t*11)%2?'advance':'idle';
  g.save();g.translate(Math.round(p.x),Math.round(p.y));g.scale(p.f,1);
  if(p.ev>0)g.globalAlpha=.67;
  if(p.parry>0||p.guard>0)ring(0,-53,55,p.parry>0?'#fff1b7':col,2.5);
  if(!gsReduced()&&p.burst>0){
   glow(0,-48,85,col+'4a');
   if(GS.look==='divine'){
    const u=cl(1-p.burst/.44,0,1);
    g.save();g.globalAlpha*=.56*(1-u);
    ring(0,-54,40+110*u,col,2.7);ring(0,-54,35+87*u,'#ffe5a2',1);
    g.restore();
   }
  }
  knight(0,0,.78,spec(p).id,pose);
  if(p.anim>0&&GS.look==='divine')gsDivineAttack(p,col);
  else if(p.anim>0){g.globalAlpha=Math.min(.8,.25+2*p.anim);g.beginPath();g.arc(8,-50,77,p.move===2?-2.15:-.62,p.move===2?-.31:.7);g.strokeStyle=col;g.lineWidth=3;g.stroke();}
  g.restore();
  label(side(p.i),Math.round(p.x),Math.round(p.y)-118,12,col)
 }
 for(const b of bolts){let z=b.o.col;if(!gsReduced())glow(b.x,b.y,29,z+'66');line(b.x,b.y,b.x-b.v*.044,b.y,z,4);rect(Math.round(b.x)-5,Math.round(b.y)-5,10,10,'#f9f3d8');ring(b.x,b.y,14,z,2)}
 if(!gsReduced()){
  const divine=GS.look==='divine';
  for(const f of fx.slice(-(divine?GS.cfg.presentation.divine.sparkLimit:GS.cfg.presentation.maxParticles))){
   if(divine){star(f[0],f[1],4,'#ffe7ad');}
   else rect(Math.round(f[0]),Math.round(f[1]),3,3,'#ffe8a2');
  }
 }
 for(const a of notes){const y=a.y-(.52-a.life)*70;label('−'+a.n,a.x+20,y,18,'#fff3da')}
 for(const f of shards.slice(-32))rect(f.x,f.y,4,3,'#deb783');
 gsHud();
 if(clock<=0) label(laws[law][0]+' · '+Math.ceil(lawTime)+'s',640,132,12,'#f4dbac');
 if(net&&performance.now()-lastRx>1500)label('Waiting for opponent',640,682,14,'#f4dbac')
}

function gsStatus(s){const e=document.getElementById('status');if(e)e.textContent=s;}
function gsSearchScreen(state,title,body){
 gsBeat(state,title,body).append(button('Cancel',leave,'opt'));nav();
}
function gsPeerAttempt(flow){
 const pc=flow.channel?.peerConnection;if(!pc)return;
 const side=d=>({type:d?.type||null,candidates:d?.sdp?.split('\n').filter(l=>l.startsWith('a=candidate:')).length||0});
 GS.lastIce={local:side(pc.localDescription),remote:side(pc.remoteDescription),ice:pc.iceConnectionState};
}
function gsCancelFlow(){
 const o=GS.flow,own=GS.sideChoice;GS.flow=null;GS.sideChoice=null;if(own)pick=own.fighter;
 if(o?.channel)gsPeerAttempt(o);if(o?.nexus&&o.nexus.phase!=='closed'){if(net&&['ready','syncing'].includes(o.nexus.phase))gsNexusPhase(o,'connection-lost');gsNexusPhase(o,'closed');}
 clearTimeout(GS.reveal);GS.reveal=0;GS.localReady=null;GS.cine=null;GS.entrance=null;
 if(!o)return;
 o.dead=true;clearInterval(o.poll);clearTimeout(o.deadline);clearTimeout(o.fallback);o.abort.abort();if(o.socket?.readyState<2)o.socket.close();
 o.transport?.dispose();if(o.ticket)gsQueue(o,'cancel').catch(()=>{});
}
async function gsQueue(o,action){
 const json=action==='join'?{action,attempt:o.key,peer:o.peerId,rules:GS.cfg.matchmaking.rules,protocol:GS.cfg.matchmaking.protocol,queue:GS.cfg.matchmaking.pairQueue}: {action,ticket:o.ticket};
 const res=await fetch(GS.cfg.matchmaking.queuePath,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(json),signal:action==='cancel'?AbortSignal.timeout(1600):o.abort.signal});
 if(!res.ok)throw Error(res.status===404||res.status===405?'Online queue is not configured here.':res.status===409?'Game versions differ.':'Match service unavailable.');
 return res.json()
}
function gsNonce(){return Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')}
function online(){
 const fighter=pick,loadout=build[0];disconnect();
 const o=GS.flow={token:attempt,start:performance.now(),key:gsNonce(),abort:new AbortController(),ticket:null,role:null,pair:null,channel:null,pending:false,dead:false};
 o.nexus=NexusNet.createSessionRecord();gsNexusPhase(o,'creating');
 GS.sideChoice={fighter,loadout};gsStartTransit(fighter);
 gsSearchScreen('search','','Looking for an opponent');
 const valid=()=>GS.flow===o&&attempt===o.token&&!o.dead;
 const reject=s=>{if(valid())fail(s)};
 o.deadline=setTimeout(()=>reject('No opponent found. Search again or play locally.'),GS.cfg.matchmaking.searchMs);
 if(location.protocol==='file:'){reject('Online needs a hosted match service. Local play is ready.');return}
 fetch(GS.cfg.matchmaking.queuePath,{method:'GET',cache:'no-store',signal:o.abort.signal}).then(async r=>{
  if(!r.ok||!(r.headers.get('content-type')||'').includes('json'))throw Error('Online queue is not configured here. Local play is ready.');
  const c=await r.json();if(!valid())return;o.relayPath=c.relayPath===GS.cfg.matchmaking.relayPath?c.relayPath:null;
  if(c.rules!==GS.cfg.matchmaking.rules||c.protocol!==GS.cfg.matchmaking.protocol||c.peerPath!==GS.cfg.matchmaking.peerPath)throw Error('The match service uses a different build.');
  const p=peer=new Peer(undefined,{host:location.hostname,port:Number(location.port)||(location.protocol==='https:'?443:80),path:c.peerPath,secure:location.protocol==='https:',config:{iceServers:c.iceServers||[]}});
  p.on('open',async id=>{
   if(!valid()||o.peerId)return;
   try{
    o.peerId=id;const t=await gsQueue(o,'join');
    if(!valid()){if(t.ticket){o.ticket=t.ticket;gsQueue(o,'cancel').catch(()=>{})}return}
    o.ticket=t.ticket;gsNexusPhase(o,'waiting',{localPeerId:id});await gsPoll(o);if(valid()&&!o.pair)o.poll=setInterval(()=>gsPoll(o),GS.cfg.matchmaking.pollMs);
   }catch(e){if(e.name!=='AbortError')reject(e.message)}
  });
  p.on('connection',c=>{
   if(!valid()||o.channel||o.incoming||c.label!==GS.cfg.matchmaking.pairQueue){c.close();return}
   o.incoming=c;
   c.on('error',()=>{if(o.incoming===c)o.incoming=null});
   if(o.onRelay){c.close();return;}if(o.pair){gsAttach(o,c);return}
   setTimeout(()=>{if(o.incoming===c&&!o.pair){o.incoming=null;c.close()}},3000);
  });
  p.on('disconnected',()=>{if(valid()&&!net)reject('Match signaling disconnected. Search again.')});
  p.on('error',e=>{if(!valid()||net)return;reject(e.type==='peer-unavailable'?'Opponent left before joining. Search again.':'Could not connect to the match service.')});
 }).catch(e=>{if(e.name!=='AbortError')reject(e.message)});
}
async function gsPoll(o){
 if(GS.flow!==o||o.pending||o.pair)return;
 o.pending=true;
 try{
  const p=await gsQueue(o,'poll');if(GS.flow!==o)return;
  if(p.state==='waiting'){const secs=Math.floor((performance.now()-o.start)/1000);gsStatus('Looking for an opponent · '+secs+'s');return}
  if(p.state!=='paired')return fail('The opponent left before joining. Search again.');
  const hex=/^[a-f0-9]{24,64}$/; if(!hex.test(p.match)||!hex.test(p.proof)||typeof p.other!=='string'||![0,1].includes(p.role))return fail('Could not verify the match reservation.');
  o.pair=p;gsNexusPhase(o,'connecting',{sessionId:p.match,peers:{[o.peerId]:{role:p.role},[p.other]:{role:1-p.role}}});seat=p.role;clearInterval(o.poll);clearTimeout(o.deadline);
  if(seat){rival=GS.sideChoice.fighter;build[1]=GS.sideChoice.loadout}else{pick=GS.sideChoice.fighter;build[0]=GS.sideChoice.loadout}
  gsStatus('Connecting to opponent…');
  if(o.relayPath)o.fallback=setTimeout(()=>gsUseRelay(o),GS.cfg.matchmaking.fallbackMs);
  o.deadline=setTimeout(()=>{if(GS.flow===o&&!net)fail('Connection timed out. Try another search.')},GS.cfg.matchmaking.connectMs);
  if(seat===0){if(o.incoming){o.incoming.close();o.incoming=null}gsAttach(o,peer.connect(p.other,{label:GS.cfg.matchmaking.pairQueue,reliable:true,serialization:'json',metadata:{match:p.match,proof:p.proof}}))}
  else if(o.incoming)gsAttach(o,o.incoming);
 }catch(e){if(GS.flow===o&&e.name!=='AbortError')fail(e.message)}
 finally{o.pending=false}
}
function gsAttach(o,cn){
 const p=o.pair, owned=()=>GS.flow===o&&attempt===o.token&&o.channel===cn;
 if(o.channel||cn.peer!==p.other||cn.label!==GS.cfg.matchmaking.pairQueue||cn.metadata?.match!==p.match||cn.metadata?.proof!==p.proof){o.incoming=null;cn.close();return;}
 o.channel=cn;o.incoming=null;
 let intro=false,open=false;
 const primer=()=>{if(open||!owned())return;open=true;cn.send({t:'attach',match:p.match,proof:p.proof,role:seat,version:GS.cfg.matchmaking.protocol});};
 cn.on('data',v=>{
  if(!owned()||o.onRelay||!v||typeof v!=='object'||Array.isArray(v)||typeof v.t!=='string')return;
  if(!intro){
   if(v.t!=='attach'||v.role!==1-seat||v.version!==GS.cfg.matchmaking.protocol||v.match!==p.match||v.proof!==p.proof)return fail('Could not verify the opponent.');
   intro=true;primer();clearTimeout(o.deadline);connected(gsNexusTransport(o,{send:x=>cn.send(x),close:()=>cn.close()},'peerjs-webrtc'),o.token);return;
  }
  gsNexusDispatch(o,v);
 });
 cn.on('open',primer);if(cn.open)primer();
 cn.on('close',()=>{if(!owned()||o.onRelay)return;if(net)lost(o.token);else if(o.relayPath)gsUseRelay(o);else fail('Opponent left before joining. Search again.')});
 cn.on('error',()=>{if(!owned()||o.onRelay)return;if(net)lost(o.token);else if(o.relayPath)gsUseRelay(o);else fail('Could not open the match connection.')});
}
async function gsUseRelay(o){
 if(GS.flow!==o||net||o.onRelay||!o.relayPath)return;
 o.onRelay=true;clearTimeout(o.fallback);
 try{
  await gsQueue(o,'relay');if(GS.flow!==o||net)return;
  gsPeerAttempt(o);const former=o.channel;o.channel=null;former?.close();
  const dest=new URL(o.relayPath,location.href);dest.protocol=location.protocol==='https:'?'wss:':'ws:';
  const s=o.socket=new WebSocket(dest), active=()=>GS.flow===o&&attempt===o.token;
  gsStatus('Connecting through match relay…');
  s.onopen=()=>{if(active())s.send(JSON.stringify({t:'bind',ticket:o.ticket}));else s.close()};
  s.onmessage=e=>{
   if(!active()||typeof e.data!=='string'||e.data.length>GS.cfg.matchmaking.relayBytes)return;
   let v;try{v=JSON.parse(e.data)}catch{return}
   if(v.t==='relay-ready'&&!net){
     clearTimeout(o.deadline);connected(gsNexusTransport(o,{send:x=>{if(s.readyState===1&&s.bufferedAmount<262144)s.send(JSON.stringify(x))},close:()=>s.close()},'local-relay'),o.token);return;
   }
   if(net)gsNexusDispatch(o,v);
  };
  s.onclose=()=>{if(active()){if(net)lost(o.token);else fail('Opponent left while connecting. Search again.')}};
  s.onerror=()=>{if(active()&&!net)fail('Direct and relay connections were unavailable.')};
 }catch(e){if(GS.flow===o&&!net)fail(e.message);}
}
function gsConnecting(){gsSearchScreen('linked','Connecting','Confirming fighters and rules…')}
function gsAcceptSetup(o){
 if(o.t!=='hello'||!GS.flow||!net||GS.flow.setup)return;
 const f=GS.flow,token=attempt;if(f.nexus.phase!=='syncing')return;gsNexusPhase(f,'ready');f.setup=true;stage=arena+1;
 const wait=Math.max(0,gsIntroTime()-(performance.now()-f.start));
 GS.reveal=setTimeout(()=>{GS.reveal=0;if(f===GS.flow&&token===attempt&&net&&mode==='linked')gsReveal();},wait);
}
function gsReveal(){if(net&&GS.flow?.setup&&mode==='linked')gsPairTake('online');}
