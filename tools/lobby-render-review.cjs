const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),out=process.env.GODSTAR_ARTIFACTS||'/tmp/godstar-warm-evidence';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.GODSTAR_BROWSER||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await b.newPage({viewport:{width:1280,height:720}});const rows=[];
 for(const [name,file] of [['before',out+'/baseline.html'],['after',root+'/index.html']]){
  await page.goto('file://'+file);await page.waitForFunction(()=>mode==='home'&&(!GS.warm||GS.warm.phase==='ready'));
  await page.waitForTimeout(650);
  await page.evaluate(()=>{window.lineupProbe={frames:0,vectors:0,peakSlots:0};const oldLineup=gsLineup,oldKnight=knight;
   gsLineup=(...args)=>{lineupProbe.frames++;const result=oldLineup(...args);lineupProbe.peakSlots=Math.max(lineupProbe.peakSlots,GS.lobbyDraws??0);return result};
   knight=(...args)=>{lineupProbe.vectors++;return oldKnight(...args)};
  });
  await page.waitForTimeout(750);const idle=await page.evaluate(()=>({...lineupProbe,idleSkips:GS.lobbyIdleSkips??0}));
  let moving=null;
  if(name==='after'){
   await page.getByRole('button',{name:'Next fighter',exact:true}).click();
   await page.waitForTimeout(550);moving=await page.evaluate(()=>({...lineupProbe}));
   assert.equal(idle.frames,0);assert.equal(idle.vectors,0);assert.ok(idle.idleSkips>0);assert.ok(moving.frames>0);assert.equal(moving.vectors,0);assert.equal(moving.peakSlots,3);
  }else{assert.ok(idle.frames>2);assert.ok(idle.vectors/idle.frames>3);}
  rows.push({name,idle,moving});
 }
 fs.writeFileSync(out+'/lobby-frame-proof.json',JSON.stringify({method:'750 ms of actual settled lobby rendering at 1280x720, plus a real next-fighter click; counts, not hardware FPS',rows},null,2)+'\n');
 console.log(JSON.stringify(rows));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
