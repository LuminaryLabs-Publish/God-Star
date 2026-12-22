const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{inflateSync}=require('node:zlib');
const root=path.resolve(__dirname,'..'),out=process.env.GODSTAR_ARTIFACTS||'/tmp/gs-cine-evidence',port=8883,url='http://127.0.0.1:'+port;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),btn=(p,name)=>p.getByRole('button',{name,exact:true});
(async()=>{
 const pass=Number(process.argv[2]),errors=[];let b,server;
 try{
 b=await chromium.launch({executablePath:process.env.GODSTAR_BROWSER||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const page=async opts=>{const p=await b.newPage(opts);p.on('pageerror',e=>errors.push(e.message));return p;};
 async function web(){if(server)return;server=spawn(process.execPath,[path.join(root,'tools/server.mjs')],{env:{...process.env,PORT:String(port)},stdio:'ignore'});for(let i=0;i<50;i++){try{if((await fetch(url)).ok)return}catch{}await wait(90);}throw Error('server unavailable');}
 const file='file://'+path.join(root,'index.html'),p=await page({viewport:{width:1280,height:720}});
 const report={pass};
 if(pass===1){
  await p.goto('file://'+out+'/baseline.html');await wait(300);await p.screenshot({path:out+'/00-baseline.png'});
  await p.goto(file);await btn(p,'Aurel').waitFor();
  const cold=await p.evaluate(()=>performance.now()-GS.opening);
  await p.screenshot({path:out+'/01-opening.png'});
  assert.equal(await p.locator('.gs-roster button').count(),10);
  await btn(p,'Aurel').focus();
  for(let i=0;i<5;i++)await p.keyboard.press('ArrowRight');
  assert.equal(await p.locator('.gs-roster [aria-pressed="true"]').textContent(),'Skarn');
  await wait(480);
  assert.equal(await p.evaluate(()=>((gsRailAt()%10)+10)%10),5);
  assert.ok(await p.locator('.gs-roster').evaluate(e=>e.scrollLeft)>120);
  await p.screenshot({path:out+'/01-lineup.png'});
  const q=await page({viewport:{width:390,height:780},reducedMotion:'reduce'});await q.goto(file);
  await btn(q,'Aurel').focus();await q.keyboard.press('End');
  assert.equal(await q.evaluate(()=>((gsRailAt()%10)+10)%10),9);
  await q.screenshot({path:out+'/01-compact.png'});
  assert.deepEqual(errors,[]);Object.assign(report,{coldSampleMs:Math.round(cold),roster:10,rapidKeyboard:true,reelScroll:true,reducedCompact:true});
 }
 if(pass===2){
  await web();await p.goto(url);await p.waitForFunction(()=>GS.service===true);
  await btn(p,'Play').click();await p.waitForFunction(()=>mode==='search');
  assert.equal(await p.evaluate(()=>GS.cine.id),0);
  await p.waitForFunction(()=>performance.now()-GS.cine.start>275);
  await p.screenshot({path:out+'/02-vertical.png'});
  await p.waitForFunction(()=>performance.now()-GS.cine.start>820);
  assert.equal(await p.evaluate(()=>mode),'search');
  await p.screenshot({path:out+'/02-profile.png'});
  await btn(p,'Cancel').click();await p.waitForTimeout(550);
  assert.equal(await p.evaluate(()=>mode),'home');assert.equal(await p.evaluate(()=>GS.cine),null);
  const q=await page({reducedMotion:'reduce'});await q.goto(file);
  assert.equal(await q.locator('.gs-play-cue').textContent(),'Computer duel');
  await btn(q,'Play').click();await q.waitForFunction(()=>['standoff','fight'].includes(mode));
  assert.deepEqual(errors,[]);Object.assign(report,{onlineHold:true,verticalAndProfileFrames:true,actualCancellation:true,offlineRoute:true});
 }
 if(pass===3||pass===5){
  await web();await p.goto(url);const q=await page({viewport:{width:1000,height:690},reducedMotion:'reduce'});await q.goto(url);
  await Promise.all([p.waitForFunction(()=>GS.service===true),q.waitForFunction(()=>GS.service===true)]);
  await btn(q,'Vesper').click();
  for(const seat of [p,q])await seat.evaluate(()=>{window.events=[];for(const k of ['gsClang','gsLandingSound']){const f=window[k];window[k]=()=>{events.push([k,ac?.state||null]);f()}}});
  await Promise.all([btn(p,'Play').click(),btn(q,'Play').click()]);
  await p.waitForFunction(()=>mode==='cinematic'&&gsPhase().phase==='approach',{},{timeout:15000});
  assert.deepEqual(await p.evaluate(()=>GS.entrance.ids.slice().sort()),[0,1]);
  await p.screenshot({path:out+'/03-converge.png'});
  await Promise.all([btn(p,'Ready').waitFor({timeout:7000}),btn(q,'Ready').waitFor({timeout:7000})]);
  await p.screenshot({path:out+'/03-grounded-ready.png'});await q.screenshot({path:out+'/03-opponent-ready.png'});
  for(const side of [p,q])assert.deepEqual(await side.evaluate(()=>[mode,events]),['standoff',[['gsClang','running'],['gsLandingSound','running']]]);
  await btn(p,'Ready').click();await q.waitForFunction(()=>them);await wait(550);
  assert.deepEqual(await p.evaluate(()=>[mode,matchNo]),['standoff',0]);
  await btn(q,'Ready').click();
  await Promise.all([p,q].map(x=>x.waitForFunction(()=>mode==='fight'&&clock<=0,{},{timeout:9000})));
  const online=await Promise.all([p,q].map(x=>x.evaluate(()=>({seat,matchNo,clock,tick:netTick,events,location:[P.y,E.y],route:GS.flow.onRelay?'loopback relay':'direct WebRTC'}))));
  assert.notEqual(online[0].seat,online[1].seat);assert.ok(online.every(x=>x.matchNo===1&&x.tick>=144&&x.events.length===2&&x.location[0]===x.location[1]));
  await p.screenshot({path:out+'/03-first-duel.png'});
  if(pass===5){
   await p.keyboard.press('Escape');await p.getByRole('complementary',{name:'In-match settings'}).waitFor();
   const before=await q.evaluate(()=>netTick);await q.keyboard.down('KeyD');await wait(350);await q.keyboard.up('KeyD');
   assert.ok(await q.evaluate(()=>netTick)>before+8);
   assert.equal(await p.evaluate(()=>mode),'fight');assert.equal(await q.evaluate(()=>mode),'fight');
   await p.getByRole('button',{name:'Close',exact:true}).click();
   assert.equal(await p.locator('.gs-live-options').count(),0);
   await Promise.all([p,q].map(x=>x.evaluate(()=>{const a=GS.flow.pair;receive({t:'ready',phase:'intro',match:a.match,r:0},attempt);if(mode!=='fight')throw Error('stale Ready changed fight');scores=[2,0];ready=them=false;screen('result','Match over','');panel.append(button('Rematch',()=>{ready=true;send({t:'ready',phase:'result',r:matchNo});advance();},'gold'));})));
   await btn(p,'Rematch').click();await wait(280);assert.equal(await p.evaluate(()=>mode),'result');
   await btn(q,'Rematch').click();
   await Promise.all([p,q].map(x=>x.waitForFunction(()=>mode==='fight'&&matchNo===2&&scores[0]===0&&scores[1]===0,{},{timeout:6500})));
   for(const x of [p,q])assert.equal(await x.evaluate(()=>events.length),2);
   report.rematchConsentAndReset=true;
  }
  await p.evaluate(()=>conn.close());await q.waitForFunction(()=>mode==='link',{},{timeout:6500});
  const offline=await page({reducedMotion:'reduce'});await offline.goto(file);
  for(const n of [0,1,2]){
   await offline.evaluate(n=>{arena=n;stage=n+1;pick=8;rival=8;},n);
   await btn(offline,'Play').click();await btn(offline,'Ready').waitFor();
   assert.equal(await offline.evaluate(()=>GS.entrance.arena),n);
   assert.equal(await offline.evaluate(()=>gsStageTiles(arena)[0].a[2]),n===1?565:560);
   await offline.screenshot({path:out+'/03-arena-'+n+'.png'});
   await btn(offline,'Ready').click();await offline.waitForFunction(()=>mode==='fight');
   await offline.evaluate(()=>home());
  }
  assert.deepEqual(errors,[]);Object.assign(report,{online,heldAfterOneReady:true,disconnectRecovery:true,arenas:[560,565,560],mirrorAndNonSword:true});
 }
 if(pass===4||pass===5){
  const q=await page({reducedMotion:'reduce',viewport:{width:1000,height:670}});await q.goto(file);
  await btn(q,'Settings').click();await q.getByRole('slider',{name:'Volume'}).fill('29');
  await btn(q,'Reduced effects: Off').click();
  assert.equal(await q.locator('.gs-match-setup').isVisible(),false);
  await btn(q,'Match setup').click();assert.equal(await q.locator('.gs-match-setup').isVisible(),true);
  await btn(q,'Match setup').click();await btn(q,'Settings').click();
  await q.reload();assert.deepEqual(await q.evaluate(()=>[GS.prefs.volume,GS.prefs.reduced]),[.29,true]);
  await btn(q,'Settings').click();await btn(q,'Play mode: Computer duel').click();
  await btn(q,'Settings').click();await btn(q,'Play').click();
  if(pass===5){await btn(q,'Player 1 ready').waitFor();await q.keyboard.press('KeyJ');assert.deepEqual(await q.evaluate(()=>GS.localReady),[true,false]);}else await btn(q,'Player 1 ready').click();
  assert.equal(await q.evaluate(()=>mode),'standoff');
  await btn(q,'Player 2 ready').click();
  await q.waitForFunction(()=>mode==='fight'&&clock<=0);
  const original=await q.evaluate(()=>[P.x,E.x,simTime]);
  await q.keyboard.down('KeyD');await q.keyboard.press('Escape');await wait(100);
  const x=await q.evaluate(()=>P.x);
  const rival=await q.evaluate(()=>E.x);
  await q.keyboard.down('ArrowLeft');await wait(360);await q.keyboard.up('ArrowLeft');
  await q.keyboard.press('KeyJ');
  assert.equal(await q.evaluate(()=>mode),'fight');
  assert.ok(await q.evaluate(()=>simTime)>original[2]+.22);
  assert.ok(Math.abs((await q.evaluate(()=>P.x))-x)<4);
  assert.ok((await q.evaluate(()=>E.x))<rival-20);
  assert.equal(await q.evaluate(()=>!!P.pending),false);
  await q.screenshot({path:out+'/04-live-settings.png'});
  await btn(q,'Close').click();await wait(170);
  assert.ok(Math.abs((await q.evaluate(()=>P.x))-x)<4);
  await q.keyboard.up('KeyD');const before=await q.evaluate(()=>P.x);
  await q.keyboard.down('KeyD');await wait(240);await q.keyboard.up('KeyD');assert.ok(await q.evaluate(()=>P.x)>before+10);
  const source=JSON.parse(fs.readFileSync(path.join(root,'tools/source/simple.nexus'),'utf8')).config;
  const ref=out+'/protected-simple.html';fs.writeFileSync(ref,inflateSync(Buffer.from(source.data,'base64')));
  const plain=await page();await plain.goto('file://'+ref);
  const trace=page=>page.evaluate(()=>{local=true;pick=0;rival=1;arena=1;full=true;begin();for(let j=0;j<1200&&mode==='fight';j++){if(clock<=0){P.dir=j%300<180?{right:true}:{};E.dir=j%300<180?{left:true}:{};if(j%25===0)press(0,'strike',P.dir);if(j%61===0)press(1,'special',E.dir);if(j%101===0)press(0,'jump',P.dir);}tick(1/120)}return {hp,en,scores,round,stats:duo.map(p=>[p.x,p.y,p.power,p.stats]),tiles:tiles.map(z=>[z.hp,z.down,z.warn])};});
  assert.deepEqual(await trace(q),await trace(plain));
  assert.deepEqual(errors,[]);Object.assign(report,{prefsSurviveReload:true,localSeatIsolation:true,noLeakedHeldInput:true,protectedTraceTicks:1200});
 }
 /* ADD PASSES HERE */
 fs.writeFileSync(out+'/pass-'+pass+'.json',JSON.stringify(report,null,2)+'\n');console.log(report);
 }finally{if(b)await b.close();server?.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
