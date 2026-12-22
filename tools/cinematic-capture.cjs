const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const dir=process.env.GODSTAR_CAPTURE||'/tmp/cine-capture',url='http://127.0.0.1:8885',frames=[],marks=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const srv=spawn(process.execPath,[path.join(__dirname,'server.mjs')],{env:{...process.env,PORT:'8885'},stdio:'ignore'});let b;
 try{
  b=await chromium.launch({executablePath:process.env.GODSTAR_BROWSER||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===59)throw Error('loopback unavailable');await wait(100);}
  const camera=await b.newContext({viewport:{width:1280,height:720}}),rival=await b.newContext({viewport:{width:800,height:480}});
  await camera.addInitScript(()=>{
   const C=AudioContext,connect=AudioNode.prototype.connect;let shot;
   window.AudioContext=class extends C{
    constructor(...a){super(...a);const tap=this.createMediaStreamDestination(),rec=new MediaRecorder(tap.stream,{audioBitsPerSecond:128000}),parts=[];shot={tap,rec,parts,ctx:this};
     rec.ondataavailable=e=>parts.push(e.data);const start=()=>{if(!shot.start&&this.state==='running'){shot.start=performance.timeOrigin+performance.now();rec.start();}};this.addEventListener('statechange',start);start();}
   };
   AudioNode.prototype.connect=function(d,...a){if(shot&&this.context===shot.ctx&&d===shot.ctx.destination)connect.call(this,shot.tap);return connect.call(this,d,...a)};
   window.finishCapture=async()=>{assertMedia();const done=new Promise(r=>shot.rec.onstop=r);shot.rec.stop();await done;const bytes=new Uint8Array(await new Blob(shot.parts).arrayBuffer());let raw='';for(let i=0;i<bytes.length;i+=15000)raw+=String.fromCharCode(...bytes.slice(i,i+15000));return {start:shot.start,base64:btoa(raw)}};
   function assertMedia(){if(!shot?.start)throw Error('Game audio was not running')}
  });
  const p=await camera.newPage(),q=await rival.newPage(),errors=[];
  for(const r of [p,q])r.on('pageerror',e=>errors.push(e.message));
  await q.goto(url);await q.waitForFunction(()=>GS.service===true);await q.getByRole('button',{name:'Vesper',exact:true}).click();
  await p.bringToFront();
  const cdp=await camera.newCDPSession(p);cdp.on('Page.screencastFrame',({data,metadata,sessionId})=>{
   cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
   const path=dir+'/frame-'+String(frames.length).padStart(5,'0')+'.jpg';fs.writeFileSync(path,Buffer.from(data,'base64'));frames.push({path,t:metadata.timestamp*1000});
  });
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:87,maxWidth:1280,maxHeight:720,everyNthFrame:1});
  const mark=k=>marks.push({k,t:Date.now()}),btn=(a,name)=>a.getByRole('button',{name,exact:true});
  mark('opening');await p.goto(url);await p.waitForFunction(()=>GS.service===true);await wait(800);
  mark('wheel');await p.keyboard.press('ArrowRight');await wait(360);await p.keyboard.press('ArrowLeft');await wait(310);
  await btn(q,'Play').click();await p.bringToFront();await btn(p,'Play').click();mark('launch');
  await p.waitForFunction(()=>mode==='cinematic',{},{timeout:15000});mark('opponent');
  await p.waitForFunction(()=>gsPhase().phase==='clash');mark('clash');
  await p.waitForFunction(()=>gsPhase().phase==='land');mark('landing');
  await Promise.all([btn(p,'Ready').waitFor(),btn(q,'Ready').waitFor()]);mark('grounded');
  await wait(310);await btn(p,'Ready').click();await wait(480);assert.equal(await p.evaluate(()=>mode),'standoff');
  await btn(q,'Ready').click();await p.bringToFront();mark('release');
  await p.waitForFunction(()=>mode==='fight'&&clock<=0,{},{timeout:9000});mark('duel');
  await p.keyboard.down('KeyD');await wait(310);await p.keyboard.up('KeyD');await p.keyboard.press('KeyJ');await wait(360);
  const audio=await p.evaluate(()=>finishCapture());mark('end');
  await cdp.send('Page.stopScreencast');assert.deepEqual(errors,[]);assert.ok(frames.length>180);
  fs.writeFileSync(dir+'/capture-audio.webm',Buffer.from(audio.base64,'base64'));fs.writeFileSync(dir+'/timeline.json',JSON.stringify({frames,marks,audioStart:audio.start,transport:await p.evaluate(()=>GS.flow.onRelay?'loopback relay':'direct WebRTC')}));
  console.log(frames.length,marks);
 }finally{if(b)await b.close();srv.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
