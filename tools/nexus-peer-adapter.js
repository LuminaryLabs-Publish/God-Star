const GS_INBOUND=new Set(['ping','pong','hello','select','ready','intro-go','gift','pause','resume','frame','check']);
function gsNexusPhase(flow,phase,patch={}){
 flow.nexus=NexusNet.transitionSession(flow.nexus,phase,patch);
 GS.lastNetworkPhase=flow.nexus.phase;
 return flow.nexus;
}
function gsNexusTransport(flow,wire,kind){
 let channel=null,handle=null,sent=0,received=0;
 const outbound=packet=>{if(!channel)throw Error('Nexus transport is closed');channel.send(NexusNet.assertPortableMessage(packet));sent++;};
 const bind=(id,role)=>{
  if(!channel||flow.nexus.sessionId!==id||flow.pair?.role!==role)throw Error('Match reservation does not match transport');
  handle=Object.freeze({sessionId:id,role,peerId:flow.peerId});return handle;
 };
 const provider={
  id:kind,capabilities:{reliable:true,ordered:true,peerToPeer:kind==='peerjs-webrtc'},
  initialize(){if(channel)throw Error('Transport is already initialized');channel=wire;},
  createSession:id=>bind(id,0),joinSession:id=>bind(id,1),
  sendControl:outbound,sendRealtime:outbound,
  getStats:()=>({sent,received,handle,provider:kind}),
  close(){const c=channel;channel=null;c?.close();},
  reset(){provider.close();handle=null;sent=received=0;},
  dispose(){provider.reset();}
 };
 flow.networkDescriptor=NexusNet.validateTransportProvider(provider);
 provider.initialize();
 (flow.pair.role?provider.joinSession:provider.createSession)(flow.nexus.sessionId);
 flow.transport=provider;flow.onTransportReceive=()=>{received++;};
 gsNexusPhase(flow,'syncing');
 return {send:packet=>(packet.t==='frame'||packet.t==='check'?provider.sendRealtime:provider.sendControl)(packet),close:()=>provider.close()};
}
function gsNexusDispatch(flow,value){
 if(GS.flow!==flow||attempt!==flow.token||!flow.transport||!value||!GS_INBOUND.has(value.t))return;
 if(JSON.stringify(value).length>GS.cfg.matchmaking.relayBytes)return;
 let packet;try{packet=NexusNet.assertPortableMessage(value);}catch{return;}
 flow.onTransportReceive?.();
 receive(packet,flow.token);
}
function gsNexusAcceptFrame(packet){
 const flow=GS.flow;if(!flow||!flow.nexus||packet.t!=='frame')return false;
 if(!Number.isSafeInteger(packet.n)||packet.n<netTick||packet.n>=netTick+120||!Array.isArray(packet.e))return false;
 if(flow.replicationRound!==matchNo){flow.replicationRound=matchNo;flow.replication=NexusNet.createReplicationRecord();}
 const envelope=NexusNet.createInputEnvelope({peerId:flow.pair.other,sequence:packet.n,tick:packet.n,input:{direction:packet.d??{},edges:packet.e}});
 const result=NexusNet.acceptInputEnvelope(flow.replication,envelope);
 flow.replication=result.record;
 return result.accepted;
}
function gsNexusConsent(i){
 const flow=GS.flow;if(flow?.nexus?.phase==='ready'){
  const player=i===seat?flow.peerId:flow.pair.other;
  flow.consent??={};flow.consent[player]=matchNo+1;
 }
}
