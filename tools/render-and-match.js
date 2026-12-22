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
 a.layers.forEach((pic,j)=>{const x=GS.motion.matches?0:Math.round(shift*d.parallax[j+1]*4)/4;g.drawImage(pic,x,0,w,h);if(x)g.drawImage(pic,x>0?x-w:x+w,0,w,h);});
 g.restore();
}
function gsPlatforms(){
 const d=GS.cfg.arenas.layers[stage-1];
 for(const z of tiles){
  const [a,b,y]=z.a,w=b-a;
  if(z.down>0){rect(a,y,w,2,'#ce9d7266');label('Reforming',Math.round((a+b)/2),y+19,12,'#ffcf9f');continue;}
  const deep=z===tiles[0]?60:25;
  rect(a,y,w,deep,'#121929');rect(a+4,y+4,w-8,deep-5,d.mid);rect(a+4,y+deep-8,w-8,3,'#172238');rect(a+6,y+7,w-12,1,'#405169');
  rect(a,y,w,4,z.warn?'#fff3b7':z.hp<2?'#ff795e':d.accent);
  rect(a,y+4,w,3,'#343f50');
  rect(a,y+deep-2,w,2,d.far);
  for(let x=a+9;x<b-12;x+=24){
   rect(x,y+9,12,3,d.far);rect(x+13,y+14,3,4,'#353e48');
   if(z===tiles[0]){rect(x+4,y+29,12,3,d.far);rect(x+11,y+32,4,12,'#212e3e')}
  }
  if(z.hp<2&&z!==tiles[0]){
   for(const k of [.28,.73]){const x=a+Math.round(w*k);line(x,y,x+5,y+7,'#f58b60',2);line(x+5,y+7,x-1,y+15,'#f58b60',2);line(x-1,y+15,x+4,y+22,'#f58b60',2)}
  }
 }
}
function gsContact(p){
 let surface=tiles.filter(z=>z.down<=0&&p.x>=z.a[0]&&p.x<=z.a[1]&&z.a[2]>=p.y-1&&z.a[2]-p.y<110).sort((a,b)=>a.a[2]-b.a[2])[0];
 if(!surface)return;const y=surface.a[2],h=Math.max(0,y-p.y);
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
function scene(w,h){
 if(GS.look==='classic')return sceneClassic(w,h);
 gsBackdrop(w,h);
 if(mode!=='fight'){
  const alt=mode==='reveal'||mode==='result';
  const winner=mode==='result'&&en>hp?rival:pick;
  const me=GS.sideChoice?.fighter??pick;
  const z=Math.min(h,w)*.00215;
  if(mode==='reveal'){
    knight(w*.45,h*.81,z,seat?rival:pick);
    knight(w*.78,h*.81,z,seat?pick:rival);
  } else{
    const x=w<721?w*.64:w*.73,y=w<721?h*.44:h*.89;
    const size=Math.min(h,w)*(w<721?.00155:.00305);
    if(!GS.motion.matches){const r=2+Math.sin(t*1.7)*2;line(x-size*52,y+5,x+size*51,y+5,'#98bdd94f',r);}
    knight(x,y,size,alt?winner:mode==='search'||mode==='linked'?me:pick,t%2.3>2.16?'advance':'idle');
  }
  return;
 }
 gsPlatforms();paintSeal();paintArts();
 for(const p of duo)gsContact(p);
 for(const p of [E,P]){
  const col=spec(p).col, pose=p.stun>0?'hurt':p.anim>0?'attack':p.duck?'crouch':!p.ground?'air':Math.abs(p.vx)>120&&Math.floor(t*11)%2?'advance':'idle';
  g.save();g.translate(Math.round(p.x),Math.round(p.y));g.scale(p.f,1);
  if(p.ev>0)g.globalAlpha=.67;
  if(p.parry>0||p.guard>0)ring(0,-53,55,p.parry>0?'#fff1b7':col,2.5);
  if(!GS.motion.matches&&p.burst>0)glow(0,-48,85,col+'4a');
  knight(0,0,.78,spec(p).id,pose);
  if(p.anim>0){g.globalAlpha=Math.min(.8,.25+2*p.anim);g.beginPath();g.arc(8,-50,77,p.move===2?-2.15:-.62,p.move===2?-.31:.7);g.strokeStyle=col;g.lineWidth=3;g.stroke();}
  g.restore();
  label(side(p.i),Math.round(p.x),Math.round(p.y)-118,12,col)
 }
 for(const b of bolts){let z=b.o.col;if(!GS.motion.matches)glow(b.x,b.y,29,z+'66');line(b.x,b.y,b.x-b.v*.044,b.y,z,4);rect(Math.round(b.x)-5,Math.round(b.y)-5,10,10,'#f9f3d8');ring(b.x,b.y,14,z,2)}
 if(!GS.motion.matches)for(const f of fx.slice(-GS.cfg.presentation.maxParticles))rect(Math.round(f[0]),Math.round(f[1]),3,3,'#ffe8a2');
 for(const a of notes){const y=a.y-(.52-a.life)*70;label('−'+a.n,a.x+20,y,18,'#fff3da')}
 for(const f of shards.slice(-32))rect(f.x,f.y,4,3,'#deb783');
 gsHud();
 if(clock<=0) label(laws[law][0]+' · '+Math.ceil(lawTime)+'s',640,132,12,'#f4dbac');
 if(net&&performance.now()-lastRx>1500)label('Waiting for opponent',640,682,14,'#f4dbac')
}

function gsStatus(s){const e=document.getElementById('status');if(e)e.textContent=s;}
function gsSearchScreen(state,title,body){
 screen(state,title,'');const s=document.createElement('p');s.id='status';s.className='gs-status';
 s.setAttribute('role','status');s.textContent=body;panel.append(s);
 panel.append(button('Cancel',leave,'opt'));nav();
}
function gsCancelFlow(){
 const o=GS.flow;GS.flow=null;GS.sideChoice=null;
 clearTimeout(GS.reveal);GS.reveal=0;
 if(!o)return;
 o.dead=true;clearInterval(o.poll);clearTimeout(o.deadline);clearTimeout(o.fallback);o.abort.abort();if(o.socket?.readyState<2)o.socket.close();
 if(o.ticket)gsQueue(o,'cancel').catch(()=>{});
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
 GS.sideChoice={fighter,loadout};
 gsSearchScreen('search','Searching','Looking for a compatible opponent…');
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
    o.ticket=t.ticket;await gsPoll(o);if(valid()&&!o.pair)o.poll=setInterval(()=>gsPoll(o),GS.cfg.matchmaking.pollMs);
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
  o.pair=p;seat=p.role;clearInterval(o.poll);clearTimeout(o.deadline);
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
   intro=true;primer();clearTimeout(o.deadline);connected({send:x=>cn.send(x),close:()=>cn.close()},o.token);return;
  }
  const allowed=['ping','pong','hello','select','ready','gift','pause','resume','frame','check'];
  if(!allowed.includes(v.t)||JSON.stringify(v).length>4096)return;
  receive(v,o.token);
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
  const former=o.channel;o.channel=null;former?.close();
  const dest=new URL(o.relayPath,location.href);dest.protocol=location.protocol==='https:'?'wss:':'ws:';
  const s=o.socket=new WebSocket(dest), active=()=>GS.flow===o&&attempt===o.token;
  gsStatus('Connecting through match relay…');
  s.onopen=()=>{if(active())s.send(JSON.stringify({t:'bind',ticket:o.ticket}));else s.close()};
  s.onmessage=e=>{
   if(!active()||typeof e.data!=='string'||e.data.length>GS.cfg.matchmaking.relayBytes)return;
   let v;try{v=JSON.parse(e.data)}catch{return}
   if(v.t==='relay-ready'&&!net){
     clearTimeout(o.deadline);connected({send:x=>{if(s.readyState===1&&s.bufferedAmount<262144)s.send(JSON.stringify(x))},close:()=>s.close()},o.token);return;
   }
   if(net&&['ping','pong','hello','select','ready','gift','pause','resume','frame','check'].includes(v.t))receive(v,o.token);
  };
  s.onclose=()=>{if(active()){if(net)lost(o.token);else fail('Opponent left while connecting. Search again.')}};
  s.onerror=()=>{if(active()&&!net)fail('Direct and relay connections were unavailable.')};
 }catch(e){if(GS.flow===o&&!net)fail(e.message);}
}
function gsConnecting(){gsSearchScreen('linked','Connecting','Confirming fighters and rules…')}
function gsAcceptSetup(o){
 if(o.t!=='hello'||!GS.flow||!net)return;
 GS.flow.setup=true;if(!ready){ready=true;send({t:'ready'});}advance();
}
function gsReveal(){
 if(GS.reveal)return;const token=attempt;
 screen('reveal','Opponent found','');
 const row=document.createElement('div');row.className='gs-pair';
 for(let i=0;i<2;i++){let el=document.createElement('strong');let o=roster[choice(i)];el.style.color=o.col;el.textContent=o.name+(seat===i?' · You':'');row.append(el)}
 panel.append(row,button('Cancel',leave,'opt'));nav();tone(280,690,.24);
 GS.reveal=setTimeout(()=>{GS.reveal=0;if(attempt===token&&net&&mode==='reveal')begin()},GS.cfg.presentation.revealMs)
}
