const {chromium}=require('playwright');
const {spawn}=require('child_process');const fs=require('fs');const assert=require('node:assert/strict');const path=require('path');
const root=path.resolve(__dirname,'..'),ev=path.resolve(process.env.GODSTAR_ARTIFACTS||path.join(root,'../build-evidence'));fs.mkdirSync(ev,{recursive:true});
const aw=(b,t)=>b.getByRole('button',{name:t});const port=8871, url='http://127.0.0.1:'+port;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const p=process.argv[2]||'1';const err=[]; const evidence=[];
 const srv=spawn(process.execPath,[path.join(root,'tools/server.mjs')],{env:{...process.env,PORT:''+port,NODE_PATH:path.resolve(__dirname,'node_modules')},stdio:['ignore','pipe','pipe']});
 srv.stderr.on('data',x=>err.push(String(x)));
 const browser=await chromium.launch({...(process.env.GODSTAR_BROWSER?{executablePath:process.env.GODSTAR_BROWSER}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--force-webrtc-ip-handling-policy=default','--allow-loopback-in-peer-connection','--enable-features=WebRtcAllowInputVolumeAdjustment','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-features=WebRtcHideLocalIpsWithMdns']});
 async function screen(c,name){const b=await c.newPage();b.on('pageerror',e=>err.push(String(e))); await b.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort()); await b.goto(url,{waitUntil:'load'});await aw(b,/Start match/).waitFor();await b.screenshot({path:path.join(ev,name+'.png')});return b;}
 let c=await browser.newContext({viewport:{width:1280,height:720}});let b;
 try{
  for(let i=0;i<25;i++){try{if((await fetch(url)).ok)break}catch{}if(i===24)throw Error('Server unavailable '+err);await wait(120);}
  b=await screen(c,'home-'+p);assert.equal(await b.locator('h2').count(),0);assert.equal(await b.locator('body').getByText('THE PARAGON GAMES',{exact:false}).count(),0);assert.equal(await b.locator('body').getByText('Room code',{exact:false}).count(),0);
  evidence.push('home: fighter-first, no hero title, no visible room-code form');
  if(p==='1'||p==='5'){
   const offline=await c.newPage();offline.on('pageerror',e=>err.push(String(e)));await offline.goto('file://'+path.join(root,'index.html'));await aw(offline,/Start match/).click();assert.equal(await offline.evaluate(()=>mode),'fight');await offline.close();
   evidence.push('standalone file opens and starts CPU fight offline');
  }
  if(p==='1'||p==='2'||p==='5'){
   await aw(b,/Start match/).click();
   await b.waitForFunction(()=>mode==='fight'&&clock<=0,{},{timeout:7500});
   const before=await b.evaluate(()=>P.x);
   await b.keyboard.down('KeyD');await wait(280);await b.keyboard.up('KeyD');const after=await b.evaluate(()=>P.x);
   assert.notEqual(before,after);
   await b.screenshot({path:path.join(ev,'fight-'+p+'.png')});
   await b.keyboard.press('Escape'); assert.notEqual(await b.evaluate(()=>mode),'fight');
   evidence.push('real keyboard movement and pause in actual CPU duel, captured');
  }
  if(p==='2'){
   // Fixed input fixture against exact unmodified baseline; rendering should not change simulation.
   const src=JSON.parse(fs.readFileSync(path.join(root,'tools/source/simple.nexus'),'utf8'));const baseline=path.join(ev,'baseline-review.html');fs.writeFileSync(baseline,require('node:zlib').inflateSync(Buffer.from(src.config.data,'base64'),{maxOutputLength:3000000}));const base=await c.newPage();await base.goto('file://'+baseline);
   const run=pg=>pg.evaluate(()=>{
     local=true;pick=0;rival=1;arena=1;full=true;begin();
     for(let j=0;j<1200&&mode==='fight';j++){
       if(clock<=0){P.dir=j%300<180?{right:true}:{};E.dir=j%300<180?{left:true}:{};if(j%25===0)press(0,'strike',P.dir);if(j%61===0)press(1,'special',E.dir);if(j%101===0)press(0,'jump',P.dir);}
       tick(1/120)
     }
     return {hp,en,scores,round,pos:duo.map(z=>[z.x,z.y,z.power,z.stats]),tiles:tiles.map(z=>[z.hp,z.down,z.warn])};
   });
   const old=await run(base); const now=await run(b);assert.deepEqual(now,old); await base.close(); evidence.push('baseline versus candidate: exact input trace, actor/stage/score parity at 1,200 simulation ticks');
   const n=await c.newPage({viewport:{width:550,height:740}});await n.setViewportSize({width:550,height:740});await n.emulateMedia({reducedMotion:'reduce'});await n.goto(url);await aw(n,/Start match/).waitFor();await n.screenshot({path:path.join(ev,'compact-reduced.png')});await n.close();
  }
  if(p==='3'||p==='4'||p==='5'){
   if(await b.evaluate(()=>mode!=='home')){await b.goto(url);await aw(b,/Find online match/).waitFor();}
   await aw(b,/Find online match/).click();await b.waitForFunction(()=>!!GS.flow?.ticket,{},{timeout:7500});await aw(b,'Cancel').click();assert.equal(await b.evaluate(()=>mode),'home');
   const d=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});const q=await screen(d,'second-home-'+p);
   if(p==='4'||p==='5'){await Promise.all([aw(b,/Upgrades/).click(),aw(q,/Upgrades/).click()]);await q.locator('.fighter button').first().click();}
   await Promise.all([aw(b,/Find online match/).click(),aw(q,/Find online match/).click()]);
   await wait(2600); console.log('peer-stage',JSON.stringify(await Promise.all([b,q].map(page=>page.evaluate(()=>({mode,status:document.querySelector('#status')?.textContent,paired:!!GS.flow?.pair,channel:!!GS.flow?.channel,incoming:!!GS.flow?.incoming,open:GS.flow?.channel?.open,gather:GS.flow?.channel?.peerConnection?.iceGatheringState,ld:GS.flow?.channel?.peerConnection?.localDescription?.type,rd:GS.flow?.channel?.peerConnection?.remoteDescription?.type,lc:(GS.flow?.channel?.peerConnection?.localDescription?.sdp?.match(/a=candidate/g)||[]).length,rc:(GS.flow?.channel?.peerConnection?.remoteDescription?.sdp?.match(/a=candidate/g)||[]).length,ice:GS.flow?.channel?.peerConnection?.iceConnectionState,signal:GS.flow?.channel?.peerConnection?.signalingState,role:GS.flow?.pair?.role,connected:net,ready,them}))))));
   await Promise.all([b.waitForFunction(()=>mode==='reveal'||mode==='fight',{},{timeout:14500}),q.waitForFunction(()=>mode==='reveal'||mode==='fight',{},{timeout:14500})]);
   await b.screenshot({path:path.join(ev,'opponent-'+p+'.png')});
   await Promise.all([b.waitForFunction(()=>mode==='fight'&&net&&clock<=0,{},{timeout:12500}),q.waitForFunction(()=>mode==='fight'&&net&&clock<=0,{},{timeout:12500})]);
   const st=pg=>pg.evaluate(()=>({mode,seat,netTick,matchNo,hp,en,scores,transport:GS.flow?.onRelay?'loopback-ws-relay':'direct-webrtc',positions:duo.map(x=>Math.round(x.x))}));
   const a=await st(b),z=await st(q);assert.notEqual(a.seat,z.seat);assert.equal(a.matchNo,z.matchNo);
   assert.ok(a.netTick>0&&z.netTick>0);assert.equal(a.transport,z.transport);evidence.push('two independent browser contexts matched without room codes and ran synchronized inputs via '+a.transport);
   if(p==='3'){
    await b.evaluate(()=>peer.disconnect());await wait(2200);
    assert.equal((await st(b)).mode,'fight');assert.equal((await st(q)).mode,'fight');assert.ok((await st(q)).netTick>z.netTick);
    await b.evaluate(()=>conn.close());
    await q.waitForFunction(()=>mode==='link',{},{timeout:7000});evidence.push('signaling-only loss preserved duel; active duel transport closure reached recovery');
   }
   if(p==='4'||p==='5'){
    // Both seats receive only normal game key events. One scripted aggressor keeps combat moving.
    const start=Date.now();
    async function player(tab,aggressive){
     let held='';
     try{
       while(Date.now()-start<56000){
        const st=await tab.evaluate(()=>({mode,seat,clock,round,hp,en,full,scores,done:mode==='result'&&scores.includes(2),x:duo[seat]?.x||0,y:duo[seat]?.y||0,rx:duo[1-seat]?.x||0,ry:duo[1-seat]?.y||0,l:duo[seat]?.lock||0,power:duo[seat]?.power||0,upper:!!duo[seat]?.ground&&duo[seat].ground!==map[0],f:duo[seat]?.f}));
        if(st.done)break;
        if(st.mode==='result'){
         if(held){await tab.keyboard.up(held);held=''}
         const btn=tab.locator('button.gold');if(await btn.count()&&!/Waiting/.test(await btn.textContent()))await btn.click({timeout:800}).catch(()=>{});
        } else if(st.mode==='draft'){
         const btn=tab.locator('.branches button:enabled').first();if(await btn.count())await btn.click({timeout:550}).catch(()=>{});
        }else if(st.mode==='fight'&&st.clock<=0){
         const dx=st.rx-st.x, dy=st.ry-st.y, forward=dx>0?'d':'a';
         const active=p==='5'?st.seat===(st.round===2?1:0):aggressive;
         const k=Math.abs(dx)>92&&active?forward:'';
         if(k!==held){if(held)await tab.keyboard.up(held);held=k;if(held)await tab.keyboard.down(held);}
         if(active&&st.l<.04){
           if(dy>105&&st.upper){await tab.keyboard.down('s');await tab.keyboard.press('Space');await tab.keyboard.up('s');}
           else if(Math.abs(dx)>145&&Math.abs(dx)<630&&Math.abs(dy)<85&&st.power>=40)await tab.keyboard.press('k');
           else if(Math.abs(dx)<167&&Math.abs(dy)<118)await tab.keyboard.press('j');
           else if(dy< -90&&Math.abs(dx)<260)await tab.keyboard.press('Space');
           else if(st.y>510)await tab.keyboard.press('Space');
         }
        }else if(st.mode==='link')throw Error('Game unexpectedly left online match');
        await wait(95);
       }
     }finally{if(held)await tab.keyboard.up(held).catch(()=>{})}
    }
    await Promise.all([player(b,true),player(q,false)]);
    const A=await st(b),B=await st(q);
    evidence.push({bestOfThree:{first:A,second:B}});
    if(A.mode!=='result'||B.mode!=='result')console.log('unfinished',JSON.stringify({A,B}));
    assert.equal(A.mode,'result');assert.equal(B.mode,'result');assert.deepEqual(A.scores,B.scores);assert.ok(A.scores.includes(2));
    await b.screenshot({path:path.join(ev,'result-'+p+'.png')});
    if(p==='5'){
      assert.ok(A.scores.includes(1),'expect a deciding third round');
      await aw(b,'Rematch').click();assert.equal(await b.evaluate(()=>mode),'result');
      await aw(q,'Rematch').click();
      await Promise.all([b.waitForFunction(()=>mode==='fight'&&scores.every(x=>x===0),{},{timeout:5000}),q.waitForFunction(()=>mode==='fight'&&scores.every(x=>x===0),{},{timeout:5000})]);
      evidence.push('rematch waits for both players, then starts once with a clean score');
    }
   }
   await d.close();
  }
  assert.deepEqual(err,[]); fs.writeFileSync(path.join(ev,'review-'+p+'.json'),JSON.stringify({passed:true,evidence},null,2)+'\n');console.log(JSON.stringify({p,evidence}));
 }catch(e){if(b)await b.screenshot({path:path.join(ev,'failed-'+p+'.png')}).catch(()=>{});console.error(e,err,evidence);process.exitCode=1;}finally{await browser.close();srv.kill();}
})()
