const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const [dist,out]=process.argv.slice(2),port=8903;
const wrapper='<!doctype html><style>html,body,iframe{margin:0;width:100%;height:100%;border:0;display:block;background:#040511}</style><script>window.readyMsgs=[];addEventListener("message",e=>{if(e.source===document.querySelector("iframe").contentWindow&&e.data?.type==="nimble-loaded")readyMsgs.push(e.data.type);});</script><iframe title="GodStar" src="/game/index.html" sandbox="allow-scripts allow-pointer-lock"></iframe>';
const server=http.createServer((q,r)=>{
 if(q.url==='/'){r.setHeader('Content-Type','text/html; charset=utf-8');return r.end(wrapper);}
 if(q.url==='/game/index.html'){r.setHeader('Content-Type','text/html; charset=utf-8');return r.end(fs.readFileSync(path.join(dist,'index.html')));}
 r.statusCode=404;r.end('No other asset is hosted here');
});
(async()=>{
 let b;await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));
 try{
  b=await chromium.launch({executablePath:process.env.GODSTAR_BROWSER||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-renderer-backgrounding']});
  const url='http://127.0.0.1:'+port,requests=[],errors=[];
  const p=await b.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  p.on('request',r=>requests.push(r.url()));p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.waitForFunction(()=>readyMsgs.length===1,{},{timeout:20000});
  const fr=p.frames().find(f=>f!==p.mainFrame());
  const ready=await fr.evaluate(()=>({assets:GS.warm.assets,shader:GS.warm.shader.backend,toon:GS.toon.backend,slots:GS.lobbyDraws,hidden:!document.querySelector('#gs-loading'),online:GS.service}));
  assert.deepEqual(ready,{assets:3,shader:'webgl',toon:'webgl-toon',slots:3,hidden:true,online:false});
  const ids=new Set();
  for(let i=0;i<10;i++){ids.add(await fr.evaluate(()=>pick));await fr.getByRole('button',{name:'Next fighter',exact:true}).click();}
  assert.equal(ids.size,10);
  const canvas=await fr.evaluate(()=>document.getElementById('c').toDataURL('image/png'));fs.writeFileSync(path.join(out,'GodStar-Nimble-Fox-Cover.png'),Buffer.from(canvas.split(',')[1],'base64'));
  await fr.getByRole('button',{name:'FIGHT',exact:true}).click();await fr.getByRole('button',{name:'Ready',exact:true}).click();
  await fr.waitForFunction(()=>mode==='fight'&&clock<=0,{},{timeout:9000});
  const before=await fr.evaluate(()=>P.x);await p.keyboard.down('KeyD');try{await fr.waitForFunction(x=>P.x!==x,before,{timeout:3500});}finally{await p.keyboard.up('KeyD');}
  await p.keyboard.press('Escape');await fr.getByRole('complementary',{name:'In-match settings'}).waitFor();assert.equal(await fr.evaluate(()=>mode),'fight');
  await fr.getByRole('button',{name:'Close',exact:true}).click();
  const q=await b.newPage({viewport:{width:430,height:760},reducedMotion:'reduce'});q.on('request',r=>requests.push(r.url()));q.on('pageerror',e=>errors.push(e.message));
  await q.addInitScript(()=>{const c=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:c.call(this,type,...args)};});
  await q.goto(url);await q.waitForFunction(()=>readyMsgs.length===1,{},{timeout:20000});
  const f=q.frames().find(f=>f!==q.mainFrame());
  assert.equal(await f.evaluate(()=>GS.toon.backend),'canvas-fallback');
  await f.getByRole('button',{name:'Settings',exact:true}).click();
  await f.getByRole('button',{name:'Play mode: Computer duel',exact:true}).click();
  await f.getByRole('button',{name:'Settings',exact:true}).click();
  await f.getByRole('button',{name:'FIGHT',exact:true}).click();
  await f.getByRole('button',{name:'Player 1 ready',exact:true}).click();assert.equal(await f.evaluate(()=>mode),'standoff');
  await f.getByRole('button',{name:'Player 2 ready',exact:true}).click();await f.waitForFunction(()=>mode==='fight');
  assert.equal(await p.evaluate(()=>readyMsgs.length),1);assert.equal(await q.evaluate(()=>readyMsgs.length),1);
  assert.deepEqual(errors,[]);assert.ok(requests.every(r=>r.startsWith(url+'/')));
  const proof={iframe:'opaque origin allow-scripts allow-pointer-lock',readyOnce:true,desktop:ready,roster:ids.size,CPU:true,keyboardMovement:true,localTwoReady:true,smallCanvasFallback:true,externalRequests:[],errors};
  fs.writeFileSync(path.join(out,'nimble-preview-proof.json'),JSON.stringify(proof,null,2)+'\n');console.log(proof);
 }finally{if(b)await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
