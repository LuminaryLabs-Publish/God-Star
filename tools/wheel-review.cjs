const {chromium}=require('playwright'), assert=require('node:assert/strict'), {spawn}=require('node:child_process'), fs=require('node:fs'),path=require('node:path'),{inflateSync}=require('node:zlib');
const root=path.resolve(__dirname,'..'),out=process.env.GODSTAR_ARTIFACTS||'/tmp/gs-wheel-proof',port=8869,url='http://127.0.0.1:'+port;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const trace=page=>page.evaluate(()=>{local=true;pick=0;rival=1;arena=1;full=true;begin();
 for(let j=0;j<1200&&mode==='fight';j++){if(clock<=0){P.dir=j%300<180?{right:true}:{};E.dir=j%300<180?{left:true}:{};if(j%25===0)press(0,'strike',P.dir);if(j%61===0)press(1,'special',E.dir);if(j%101===0)press(0,'jump',P.dir);}tick(1/120)}
 return {hp,en,scores,round,actors:duo.map(p=>[p.x,p.y,p.power,p.stats]),tiles:tiles.map(z=>[z.hp,z.down,z.warn])};
});
(async()=>{
 const s=spawn(process.execPath,[path.join(root,'tools/server.mjs')],{env:{...process.env,PORT:String(port)},stdio:'ignore'});
 const errors=[];let b;
 try{
  b=await chromium.launch({executablePath:process.env.GODSTAR_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===49)throw Error('server not ready');await delay(100);}
  const a=await b.newPage({viewport:{width:1280,height:720}});
  const d=await b.newPage({viewport:{width:504,height:820},reducedMotion:'reduce'});
  for(const p of [a,d])p.on('pageerror',e=>errors.push(e.message));
  await Promise.all([a.goto(url),d.goto(url)]);
  for(const p of [a,d]){
   assert.equal(await p.locator('.gs-roster button').count(),10);
   assert.equal(await p.locator('.gs-roster button[aria-pressed="true"]').count(),1);
   assert.equal(await p.getByRole('button',{name:'Match options',exact:true}).getAttribute('aria-expanded'),'false');
  }
  await button(a,'Aurel').focus();await a.keyboard.press('End');
  assert.equal(await a.locator('.gs-selected-name').textContent(),'Veyl');
  await button(a,'Aurel').click();await button(d,'Vesper').click();
  await a.screenshot({path:out+'/wheel-desktop.png'});await d.screenshot({path:out+'/wheel-compact.png'});
  await button(a,'Find online match').click();
  await a.waitForFunction(()=>mode==='search');
  await delay(245);await a.screenshot({path:out+'/leap.png'});
  await button(a,'Cancel').click();
  assert.equal(await a.evaluate(()=>mode),'home');
  for(const p of [a,d])await p.evaluate(()=>{window.probeClangs=0;window.probeAudio=[];const old=gsClang;gsClang=()=>{window.probeClangs++;window.probeAudio.push(ac?.state||'unavailable');old();};});
  await Promise.all([button(a,'Find online match').click(),button(d,'Find online match').click()]);
  await a.getByRole('heading',{name:'Opponent found',exact:true}).waitFor({timeout:15500});
  const reveal=await a.evaluate(()=>({time:performance.now()-GS.flow.start,paired:!!GS.flow.pair,other:roster[choice(1-seat)].name}));
  assert.equal(reveal.other,'Vesper');assert.ok(reveal.time>=2000&&reveal.paired);
  await a.screenshot({path:out+'/opponent-found.png'});
  await Promise.all([button(a,'Ready').waitFor({timeout:6500}),button(d,'Ready').waitFor({timeout:6500})]);
  await a.screenshot({path:out+'/ready.png'});
  await button(a,'Ready').click();
  await d.waitForFunction(()=>mode==='standoff'&&them&&!ready);
  await delay(950);
  for(const p of [a,d])assert.deepEqual(await p.evaluate(()=>[mode,probeClangs]),['standoff',0]);
  await button(d,'Ready').click();
  await a.waitForFunction(()=>mode==='salute'&&probeClangs===1);
  await a.screenshot({path:out+'/sword-contact.png'});
  await Promise.all([a,d].map(p=>p.waitForFunction(()=>mode==='fight'&&net&&clock<=0,{},{timeout:10000})));
  const state=await Promise.all([a,d].map(p=>p.evaluate(()=>({seat,matchNo,ticks:netTick,clang:probeClangs,audio:probeAudio[0],transport:GS.flow.onRelay?'loopback relay':'direct WebRTC'}))));
  assert.notEqual(state[0].seat,state[1].seat);assert.equal(state[0].matchNo,state[1].matchNo);assert.ok(state.every(x=>x.clang===1&&x.ticks>0&&x.audio==='running'));
  const local=await b.newPage();local.on('pageerror',e=>errors.push(e.message));
  await local.goto('file://'+root+'/index.html');await button(local,'Match options').click();await button(local,'Opponent: Computer').click();
  await button(local,'Start match').click();await button(local,'Player 1 ready').waitFor();
  await button(local,'Player 1 ready').click();assert.equal(await local.evaluate(()=>mode),'standoff');
  await button(local,'Player 2 ready').click();await local.waitForFunction(()=>mode==='fight');
  await local.goto('file://'+root+'/index.html');await button(local,'Start match').click();assert.equal(await local.evaluate(()=>mode),'fight');
  const original=JSON.parse(fs.readFileSync(root+'/tools/source/simple.nexus','utf8')).config;
  const ref=out+'/comparison.html';fs.writeFileSync(ref,inflateSync(Buffer.from(original.data,'base64')));
  const blank=await b.newPage();await blank.goto('file://'+ref);
  assert.deepEqual(await trace(local),await trace(blank));assert.deepEqual(errors,[]);
  const report={roster:10,keyboardSelection:true,reducedMotion:true,searchCancel:true,reveal,firstReadyHeld:true,online:state,localTwoReady:true,offlineCPU:true,baselineTraceTicks:1200,pageErrors:errors};
  fs.writeFileSync(out+'/wheel-review.json',JSON.stringify(report,null,2)+'\n');console.log(report);
 }finally{if(b)await b.close();s.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
