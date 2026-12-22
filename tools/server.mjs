import http from 'node:http';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { makeQueue } from './match-queue.mjs';
const require=createRequire(import.meta.url);
const express=require('express');
const {ExpressPeerServer}=require('peer');
const {WebSocketServer,WebSocket}=require('ws');
const root=new URL('../',import.meta.url);
const cfg=JSON.parse(fs.readFileSync(new URL('domains/matchmaking.nexus',root),'utf8')).config;
const app=express(),server=http.createServer(app),live=new Set();
let signalSocket,signalPath;
const peers=ExpressPeerServer(server,{path:'/',allow_discovery:false,proxied:false,alive_timeout:10000,createWebSocketServer(opts){signalPath=opts.path;signalSocket=new WebSocketServer({noServer:true,maxPayload:131072,perMessageDeflate:false});return signalSocket;}});
peers.on('connection',c=>live.add(c.getId()));peers.on('disconnect',c=>live.delete(c.getId()));
app.disable('x-powered-by');
app.use(cfg.peerPath,peers);
const queue=makeQueue(cfg,{live:id=>live.has(id)});
app.use((req,res,next)=>{res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');next()});
app.get(cfg.queuePath,(req,res)=>res.json({rules:cfg.rules,protocol:cfg.protocol,peerPath:cfg.peerPath,relayPath:process.env.GODSTAR_LOCAL_NO_RELAY==='1'?null:cfg.relayPath,iceServers:[]}));
app.post(cfg.queuePath,express.json({limit:'2kb',strict:true}),(req,res)=>{
 const origin=req.get('origin');
 if(origin){let host; try{host=new URL(origin).host;}catch{} if(!host||host!==req.get('host'))return res.status(403).json({error:'origin'});}
 const result=queue.handle(req.body);res.status(result.status).json(result.body);
});
app.get(['/', '/index.html'],(req,res)=>res.sendFile(fileURLToPath(new URL('index.html',root))));
app.use((req,res)=>res.status(404).json({error:'not-found'}));
app.use((err,req,res,next)=>res.status(err.status===413?413:400).json({error:'invalid-body'}));
const relay=new WebSocketServer({noServer:true,maxPayload:cfg.relayBytes,perMessageDeflate:false});
const lanes=new Map();
server.on('upgrade',(req,socket,head)=>{
 const at=new URL(req.url,'http://loopback').pathname;
 if(at===signalPath||at===cfg.peerPath+'/peerjs'){if(!signalSocket)return socket.destroy();return signalSocket.handleUpgrade(req,socket,head,ws=>signalSocket.emit('connection',ws,req));}
 if(at!==cfg.relayPath)return socket.destroy();
 let origin;try{origin=new URL(req.headers.origin)}catch{}
 if(!origin||origin.host!==req.headers.host){socket.destroy();return;}
 relay.handleUpgrade(req,socket,head,ws=>relay.emit('connection',ws));
});
relay.on('connection',ws=>{
 let slot=null,lane=null,burst=0, epoch=Date.now();
 const deadline=setTimeout(()=>{if(!slot)ws.close(1008,'reservation required')},1500);
 const reply=(s,p)=>{if(s?.readyState===WebSocket.OPEN&&s.bufferedAmount<262144)s.send(p);};
 ws.on('message',(buf,isBinary)=>{
  if(isBinary)return ws.close(1003,'text only');
  const t=Date.now();if(t-epoch>1000){epoch=t;burst=0}if(++burst>190)return ws.close(1008,'rate');
  let data; try{data=JSON.parse(String(buf))}catch{return ws.close(1007,'invalid data')}
  if(!slot){
   if(data?.t!=='bind'||!(slot=queue.relaySeat(data.ticket)))return ws.close(1008,'invalid reservation');
   clearTimeout(deadline);lane=lanes.get(slot.match)||[null,null];
   if(lane[slot.role]){slot=null;return ws.close(1008,'seat occupied')}
   lane[slot.role]=ws;lanes.set(slot.match,lane);
   if(lane.every(Boolean))for(const s of lane)reply(s,JSON.stringify({t:'relay-ready'}));
   return;
  }
  if(!data||typeof data.t!=='string'||data.t==='bind'||data.t==='relay-ready')return ws.close(1008,'invalid frame');
  reply(lane[1-slot.role],String(buf));
 });
 ws.on('error',()=>{});
 ws.on('close',()=>{
  clearTimeout(deadline);
  if(!lane||!slot||lane[slot.role]!==ws)return;
  lane[slot.role]=null;const other=lane[1-slot.role];if(other)other.close(1001,'peer closed');
  if(lane.every(s=>!s))lanes.delete(slot.match);
 });
});
server.listen(Number(process.env.PORT||8871),'127.0.0.1',()=>console.log('GodStar sandbox http://127.0.0.1:'+server.address().port));
