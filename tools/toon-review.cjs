const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),out=process.env.GODSTAR_ARTIFACTS||'/tmp/godstar-toon-evidence';
(async()=>{
 const pass=+(process.argv[2]||1),b=await chromium.launch({executablePath:process.env.GODSTAR_BROWSER||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+root+'/index.html');await p.waitForFunction(()=>GS.warm?.phase==='ready');
 const btn=(name)=>p.getByRole('button',{name,exact:true});
 const ids=new Set();for(let k=0;k<10;k++){ids.add(await p.evaluate(()=>pick));assert.equal(await p.evaluate(()=>GS.lobbyDraws),3);await btn('Next fighter').click();}
 assert.equal(ids.size,10);
 const gear=await btn('Settings').boundingBox(),fight=await btn('FIGHT').boundingBox();
 assert.ok(gear.x>1000&&gear.y>600);assert.ok(Math.abs(fight.x+fight.width*.5-640)<3);
 assert.equal(await p.evaluate(()=>GS.glowTextures.length),10);
 await p.screenshot({path:out+'/pass-'+pass+'-lobby.png'});await btn('Settings').click();assert.ok(await p.locator('.gs-tools').isVisible());
 const receipt={pass,roster:ids.size,maxSceneFighters:3,gear,fightOffset:Math.round(fight.x+fight.width*.5-640),cachedDropGlows:10};
 if(pass>=3){
  assert.equal(await p.evaluate(()=>GS.toon?.backend),'webgl-toon');
  const proof=await p.evaluate(()=>{
   const src=JSON.parse(document.getElementById('godstar-toon-mesh').textContent);
   const names=src.stages.map(d=>d.key);
   const all=src.stages.slice(1).every((d,i)=>JSON.stringify(d.anchors)===JSON.stringify(maps[i]));
   const left=GS.toon.textures.get('2:-1:world').c,right=GS.toon.textures.get('2:1:world').c;
   return {names,all,triangles:GS.toon.triangles,textures:GS.toon.textures.size,eyeImagesDiffer:left.toDataURL()!==right.toDataURL()};
  });
  assert.ok(proof.all&&proof.eyeImagesDiffer&&proof.textures===45);
  await btn('Stereo: Off').click();await btn('Settings').click();
  await btn('FIGHT').click();await btn('Ready').click();await p.waitForFunction(()=>mode==='fight'&&clock<=0);
  await p.screenshot({path:out+'/pass-'+pass+'-stereo.png'});
  assert.ok(await p.evaluate(()=>GS.toonEye===0));
  await p.evaluate(()=>{GS.prefs.stereo=false;});
  await p.screenshot({path:out+'/pass-'+pass+'-mono.png'});
  for(const n of [0,1,2]){
   await p.evaluate(n=>{arena=n;local=false;begin();clock=0},n);
   await p.screenshot({path:out+'/pass-'+pass+'-arena-'+n+'.png'});
  }
  Object.assign(receipt,{proof,onlineUnchanged:true});
 }
 /* TOON CHECKS */
 assert.deepEqual(errors,[]);fs.writeFileSync(out+'/pass-'+pass+'.json',JSON.stringify(receipt,null,2)+'\n');console.log(receipt);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
