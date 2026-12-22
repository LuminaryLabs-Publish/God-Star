import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeQueue} from './match-queue.mjs';
const cfg=JSON.parse(fs.readFileSync(new URL('../domains/matchmaking.nexus',import.meta.url))).config;
function fixture(){
 let t=0,n=0;
 const q=makeQueue(cfg,{now:()=>t,live:x=>x!=='offline'});
 const run=(action,x)=>q.handle({action,...x});
 const join=(peer,attempt=(++n).toString(16).padStart(24,'0'),patch={})=>run('join',{peer,attempt,protocol:cfg.protocol,rules:cfg.rules,queue:cfg.pairQueue,...patch});
 const poll=ticket=>run('poll',{ticket}).body;
 return {q,run,join,poll,advance:x=>{t+=x}};
}
test('requires compatible live peers and deduplicates the same active request',()=>{
 const f=fixture(),key='a'.repeat(24);assert.equal(f.join('offline',key).status,400);assert.equal(f.join('a',key,{rules:'different'}).status,409);
 const a=f.join('a',key).body.ticket;assert.equal(f.join('a',key).body.ticket,a);assert.equal(f.join('a').status,409);assert.equal(f.join('b',key).status,409);
});
test('two compatible peers reserve once with stable opposite roles',()=>{
 const f=fixture(),a=f.join('a').body.ticket,b=f.join('b').body.ticket,c=f.join('c').body.ticket;
 const A=f.poll(a),B=f.poll(b);assert.equal(A.match,B.match);assert.equal(A.proof,B.proof);assert.deepEqual([A.role,B.role],[0,1]);assert.deepEqual([A.other,B.other],['b','a']);assert.equal(f.poll(c).state,'waiting');
 assert.equal(f.poll(a).match,A.match);assert.notEqual(A.match,a);
});
test('cancel clears both reservations and a retry uses fresh identifiers',()=>{
 const f=fixture(),a=f.join('a').body.ticket,b=f.join('b').body.ticket;assert.equal(f.poll(a).state,'paired');f.run('cancel',{ticket:b});
 assert.equal(f.poll(a).state,'expired');assert.equal(f.poll(b).state,'expired');assert.notEqual(f.join('a').body.ticket,a);
});
test('leases expire and canceled or stale clients do not pair',()=>{
 const f=fixture(),a=f.join('a').body.ticket;f.advance(cfg.leaseMs+1);const b=f.join('b').body.ticket;assert.equal(f.poll(a).state,'expired');assert.equal(f.poll(b).state,'waiting');
 const c=f.join('c').body.ticket;assert.equal(f.poll(b).state,'paired');f.advance(cfg.reserveMs+1);assert.equal(f.poll(c).state,'expired');
});
test('relay eligibility requires a live paired bearer ticket and explicit fallback',()=>{
 const f=fixture(),a=f.join('a').body.ticket,b=f.join('b').body.ticket;assert.equal(f.q.relaySeat(a),null);assert.equal(f.q.relaySeat('f'.repeat(36)),null);
 f.run('relay',{ticket:b});assert.deepEqual([f.q.relaySeat(a).role,f.q.relaySeat(b).role],[0,1]);assert.equal(f.q.relaySeat(a).match,f.q.relaySeat(b).match);
 f.run('cancel',{ticket:b});assert.equal(f.q.relaySeat(a),null);
});
test('candidate overload and malformed action are rejected',()=>{
 const f=fixture();for(let i=0;i<cfg.maxActive;i++)assert.equal(f.join('u'+i).status,200);assert.equal(f.join('overflow').status,429);assert.equal(f.run('spoof',{ticket:'a'.repeat(24)}).status,400);assert.equal(f.run('poll',{ticket:'?'}).status,400);
});
