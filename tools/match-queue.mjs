import { randomBytes, timingSafeEqual } from 'node:crypto';
const token=()=>randomBytes(18).toString('hex');
const opaque=/^[a-f0-9]{24,64}$/;
function safeEqual(a,b){ return typeof a==='string'&&typeof b==='string'&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b)) }
export function makeQueue(cfg,{now=Date.now,live=()=>true}={}){
 const tickets=new Map(),keys=new Map();let seq=0;
 const max=cfg.maxActive;
 function unlink(t){
  if(!t||tickets.get(t.id)!==t)return;
  tickets.delete(t.id);if(keys.get(t.key)===t.id)keys.delete(t.key);
 }
 function sweep(){
  const time=now();
  for(const t of tickets.values()) if(t.until<=time){
   if(t.pair&&t.pair.until<=time){unlink(t);continue;}
   if(!t.pair)unlink(t);
  }
 }
 function pair(){
  const waiting=[...tickets.values()].filter(t=>!t.pair&&live(t.peer)).sort((a,b)=>a.seq-b.seq);
  while(waiting.length>1){
   const a=waiting.shift(),b=waiting.shift();
   if(a.peer===b.peer){unlink(b);continue;}
   const t={match:token(),proof:token(),until:now()+cfg.reserveMs,seq:++seq};
   a.pair={...t,role:0,other:b.peer,link:b.id};b.pair={...t,role:1,other:a.peer,link:a.id};a.until=b.until=t.until;
  }
 }
 function join(data){
  if(data.rules!==cfg.rules||data.protocol!==cfg.protocol||data.queue!==cfg.pairQueue)return {status:409,body:{error:'version-mismatch'}};
  if(!opaque.test(data.attempt)||typeof data.peer!=='string'||!/^[A-Za-z0-9_-]{1,90}$/.test(data.peer)||!live(data.peer))return {status:400,body:{error:'invalid-search'}};
  let existing=tickets.get(keys.get(data.attempt));
  if(existing&&!safeEqual(existing.peer,data.peer))return {status:409,body:{error:'attempt-in-use'}};
  if(!existing){
   const already=[...tickets.values()].find(t=>t.peer===data.peer);if(already)return {status:409,body:{error:'peer-in-use'}};
   if(tickets.size>=max)return {status:429,body:{error:'temporarily-full'}};
   existing={id:token(),key:data.attempt,peer:data.peer,seq:++seq,until:now()+cfg.leaseMs,pair:null};
   tickets.set(existing.id,existing);keys.set(existing.key,existing.id);
  }
  if(!existing.pair)existing.until=now()+cfg.leaseMs;pair();
  return {status:200,body:{ticket:existing.id}};
 }
 function handle(data){
  sweep();
  if(!data||typeof data!=='object'||Array.isArray(data))return {status:400,body:{error:'invalid-request'}};
  if(data.action==='join')return join(data);
  if(!['poll','cancel','relay'].includes(data.action)||typeof data.ticket!=='string'||!opaque.test(data.ticket))return {status:400,body:{error:'invalid-request'}};
  const t=tickets.get(data.ticket);
  if(!t)return {status:200,body:{state:'expired'}};
  if(data.action==='cancel'){const op=t.pair&&tickets.get(t.pair.link);unlink(t);if(op)unlink(op);return {status:200,body:{state:'canceled'}}}
  if(data.action==='relay') {
   if(!t.pair||!tickets.get(t.pair.link))return {status:409,body:{state:'expired'}};
   const other=tickets.get(t.pair.link);t.pair.relay=true;other.pair.relay=true;
   return {status:200,body:{state:'relay'}};
  }
  if(!t.pair)t.until=now()+cfg.leaseMs;pair();
  if(t.pair){const {match,proof,role,other}=t.pair;return {status:200,body:{state:'paired',match,proof,role,other}};}
  return {status:200,body:{state:'waiting'}};
 }
 function relaySeat(ticket){sweep();const t=typeof ticket==='string'&&opaque.test(ticket)&&tickets.get(ticket);if(!t?.pair?.relay||!tickets.get(t.pair.link))return null;return {match:t.pair.match,role:t.pair.role};}
 return {handle,relaySeat,size(){sweep();return tickets.size}};
}
