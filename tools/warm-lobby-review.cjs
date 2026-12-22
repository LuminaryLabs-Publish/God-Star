const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{inflateSync}=require('node:zlib');
const root=path.resolve(__dirname,'..'),out=process.env.GODSTAR_ARTIFACTS||'/tmp/godstar-warm-evidence',direct=process.argv.includes('--direct'),port=direct?8890:8891,url='http://127.0.0.1:'+port;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),btn=(a,n)=>a.getByRole('button',{name:n,exact:true});
const trace=p=>p.evaluate(()=>{local=true;pick=0;rival=1;arena=1;full=true;begin();
 for(let j=0;j<1200&&mode==='fight';j++){if(clock<=0){P.dir=j%300<180?{right:true}:{};E.dir=j%300<180?{left:true}:{};if(j%25===0)press(0,'strike',P.dir);if(j%61===0)press(0,'special',P.dir);if(j%101===0)press(0,'jump',P.dir);}tick(1/120);}
 return {hp,en,scores,round,actors:duo.map(p=>[p.x,p.y,p.power,p.stats]),tiles:tiles.map(z=>[z.hp,z.down,z.warn])};
});
(async()=>{
 let b;
 const srv=spawn(process.execPath,[path.join(root,'tools/server.mjs')],{env:{...process.env,PORT:String(port),GODSTAR_LOCAL_NO_RELAY:direct?'1':'0'},stdio:'ignore'});fs.mkdirSync(out,{recursive:true});
 try{
  b=await chromium.launch({executablePath:process.env.GODSTAR_BROWSER||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-renderer-backgrounding','--disable-background-timer-throttling','--enable-unsafe-swiftshader','--use-angle=swiftshader','--force-webrtc-ip-handling-policy=default','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']});
  for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===59)throw Error('server not ready');await wait(100);}
  const p=await b.newPage({viewport:{width:1280,height:720}}),q=await b.newPage({viewport:{width:480,height:820},reducedMotion:'reduce'}),errors=[];
  for(const x of [p,q])x.on('pageerror',e=>errors.push(e.message));
  if(!direct){
   await p.addInitScript(()=>{
    const decode=HTMLImageElement.prototype.decode;
    window.warmAttempts=0;
    HTMLImageElement.prototype.decode=function(){window.warmAttempts++;return Promise.all([decode.call(this),new Promise(r=>setTimeout(r,720))]).then(()=>{});};
   });
   await q.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...a){return type.startsWith('webgl')?null:original.call(this,type,...a)};});
  }
  await Promise.all([p.goto(url),q.goto(url)]);
  if(!direct){
   assert.equal(await p.locator('#gs-loading').getAttribute('aria-busy'),'true');
   assert.equal(await p.getByRole('button',{name:'FIGHT',exact:true}).count(),0);
   await p.screenshot({path:out+'/boot-before-ready.png'});
  }
  await Promise.all([p,q].map(x=>x.waitForFunction(()=>GS.warm.phase==='ready'&&!document.getElementById('gs-loading'),{},{timeout:15000})));
  const readiness=await Promise.all([p,q].map(x=>x.evaluate(()=>({assets:GS.warm.assets,baked:GS.warm.baked,posterBytes:GS.warm.posterBytes,draws:GS.lobbyDraws,shader:GS.warm.shader,backdrops:GS.warm.backdrops,lobbyNames:[...document.querySelectorAll('.gs-carousel h2')].map(e=>e.textContent)}))));
  assert.ok(readiness.every(x=>x.assets===3&&x.baked===60&&x.draws===3&&x.lobbyNames.length===1&&x.backdrops===15));
  if(!direct){assert.equal(readiness[0].shader.backend,'webgl');assert.equal(readiness[0].shader.draws,3);assert.equal(readiness[1].shader.backend,'canvas');}
  await p.getByRole('button',{name:'Next fighter',exact:true}).click();await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowLeft');
  assert.equal(await p.locator('.gs-carousel h2').textContent(),'Vesper');
  await p.getByRole('button',{name:'Previous fighter',exact:true}).click();assert.equal(await p.locator('.gs-carousel h2').textContent(),'Aurel');
  await q.getByRole('button',{name:'Next fighter',exact:true}).click();
  await p.screenshot({path:out+'/lobby-lit.png'});await q.screenshot({path:out+'/lobby-mobile-fallback.png'});
  try{await Promise.all([p,q].map(x=>x.waitForFunction(()=>GS.service===true,{},{timeout:10000})));}catch(e){console.log('service',await Promise.all([p,q].map(x=>x.evaluate(async()=>({service:GS.service,mode,version:GS.cfg.matchmaking.protocol,result:await fetch(GS.cfg.matchmaking.queuePath).then(r=>r.json()).catch(String)})))));throw e;}
  if(!direct){
   await btn(p,'FIGHT').click();try{await p.waitForFunction(()=>GS.flow?.nexus.phase==='waiting',{},{timeout:7500});}catch(e){console.log('wait check',await p.evaluate(()=>({mode,service:GS.service,phase:GS.flow?.nexus.phase,status:document.querySelector('#status')?.textContent??document.querySelector('.intro')?.textContent,peer:!!peer?.id,last:GS.lastNetworkPhase})),errors);throw e;}await btn(p,'Cancel').click();
   assert.equal(await p.evaluate(()=>GS.lastNetworkPhase),'closed');
  }
  await Promise.all([btn(p,'FIGHT').click(),btn(q,'FIGHT').click()]);
  const network=()=>Promise.all([p,q].map(x=>x.evaluate(()=>({mode,status:document.getElementById('status')?.textContent??document.querySelector('.intro')?.textContent,phase:GS.flow?.nexus.phase,transport:GS.flow?.transport?.id,peer:!!peer?.id,attemptedIce:GS.lastIce,ice:GS.flow?.channel?.peerConnection?.iceConnectionState,localCandidates:GS.flow?.channel?.peerConnection?.localDescription?.sdp.match(/a=candidate/g)?.length??0,round:matchNo,tick:netTick,last:GS.flow?.replication?.lastInputByPeer,stats:GS.flow?.transport?.getStats()}))));
  try{await Promise.all([p,q].map(x=>btn(x,'Ready').waitFor({timeout:16000})));}catch(e){console.log(JSON.stringify(await network()));throw e;}
  assert.ok((await network()).every(x=>x.mode==='standoff'&&x.phase==='ready'&&x.peer));
  await btn(p,'Ready').click();await q.waitForFunction(()=>them);await wait(430);assert.equal(await p.evaluate(()=>mode),'standoff');
  await btn(q,'Ready').click();await Promise.all([p,q].map(x=>x.waitForFunction(()=>mode==='fight'&&net&&clock<=0,{},{timeout:9500})));
  const s=await network();assert.ok(s.every(x=>x.round===1&&x.tick>=145&&Object.values(x.last||{}).some(n=>n>=144)));
  if(direct)assert.ok(s.every(x=>x.transport==='peerjs-webrtc'));
  else assert.equal(s[0].transport,s[1].transport);
  await p.screenshot({path:out+'/arena-lit.png'});
  const ticks=await q.evaluate(()=>netTick),before=await q.evaluate(()=>duo[seat].x);await q.keyboard.down('KeyD');try{try{await q.waitForFunction(first=>netTick>first+10,ticks,{timeout:8500});}catch(e){console.log('stall',JSON.stringify(await network()),errors);throw e;}}finally{await q.keyboard.up('KeyD');}assert.notEqual(await q.evaluate(()=>duo[seat].x),before);
  await p.evaluate(()=>conn.close());await q.waitForFunction(()=>mode==='link');
  assert.equal(await q.evaluate(()=>GS.lastNetworkPhase),'closed');
  const file='file://'+path.join(root,'index.html'),o=await b.newPage({reducedMotion:'reduce'});o.on('pageerror',e=>errors.push(e.message));
  await o.goto(file);await btn(o,'FIGHT').click();await btn(o,'Ready').click();await o.waitForFunction(()=>mode==='fight');
  const zip=JSON.parse(fs.readFileSync(path.join(root,'tools/source/simple.nexus'),'utf8')).config;
  const orig=out+'/protected-simple.html';fs.writeFileSync(orig,inflateSync(Buffer.from(zip.data,'base64')));const old=await b.newPage();await old.goto('file://'+orig);
  assert.deepEqual(await trace(o),await trace(old));assert.deepEqual(errors,[]);
  const report={readiness,network:s,oneReadyHeld:true,disconnect:true,baselineTraceTicks:1200,offlineCPU:true};
  fs.writeFileSync(out+'/warm-lobby-'+(direct?'direct':'full')+'.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
 }finally{if(b)await b.close();srv.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
