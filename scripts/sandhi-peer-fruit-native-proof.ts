import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {SoulMeshPeerClient} from '../lib/soul-mesh/SoulMeshPeerClient';
import {N03FederatedCirculation} from '../src/soul-mesh/N03FederatedCirculation';
import {signOrigin,verifyOwnerReceipt} from '../src/soul-mesh/OriginCirculationWire';
import {verifyPeerFruit,referenceHash} from '../src/soul-mesh/PeerFruitInbox';
const owner='N03',target='N02',cap='soul.event.deliver@1.0.0';
const records=JSON.parse(await readFile(process.env.SANDHI_PEER_FRUIT_REFS!,'utf8'));
const ref=verifyPeerFruit(records[owner],owner,target);
const key=process.env['SOUL_CIRCULATION_'+owner+'_'+target+'_KEY']!;
const worker=new N03FederatedCirculation(async(kind,msg)=>{
 if(kind!=='EVENT_BUS'||msg.target!==target||!msg.correlationId)throw Error('PEER_FRUIT_ROUTE_INVALID');
 const corr=msg.correlationId;const packet=signOrigin(owner,target,cap,corr,msg,key);
 const wire=await new SoulMeshPeerClient(owner).request(target,cap,packet,corr,8000,0);
 const receipt=verifyOwnerReceipt(owner,target,cap,corr,wire.payload,key);
 assert.equal(receipt.eventId,msg.eventId);assert.equal(receipt.state,'CONSUMED');
 assert.equal(receipt.dataSha256,createHash('sha256').update(JSON.stringify(msg.data)).digest('hex'));
 const p=receipt.peer_fruit as Record<string,unknown>;
 assert.equal(p.owner,owner);assert.equal(p.consumer,target);assert.equal(p.fruit_id,ref.fruit_id);assert.equal(p.reference_sha256,referenceHash(ref));
 assert.equal(p.record_sha256,ref.record_sha256);assert.equal(p.snapshot_sha256,ref.snapshot_sha256);assert.equal(p.owner_attested,true);assert.equal(p.receiver_ccro_reverified,false);assert.equal(p.new_fruit_created,false);assert.equal(p.causal_edge_created,false);
 return {state:'CONSUMED',evidence:{receipt,packet,wireReceipt:wire.payload,pairProofVerified:true}};
});
try{
 const first=await worker.publish(target,ref);assert.equal(first.state,'CONSUMED');
 const second=await worker.publish(target,ref);assert.equal(second.state,'CONSUMED');
 const a=(first.evidence as any).receipt.peer_fruit,b=(second.evidence as any).receipt.peer_fruit;
 assert.equal(a.state,'REFERENCE_STORED');assert.equal(a.references_before,0);assert.equal(a.references_after,1);
 assert.equal(b.state,'REFERENCE_ALREADY_OBSERVED');assert.equal(b.references_before,1);assert.equal(b.references_after,1);
 assert.equal(first.sourceSubscriberInvocations,1);assert.equal(second.sourceSubscriberInvocations,1);
 await writeFile(process.env.SANDHI_PEER_FRUIT_OUTPUT!,JSON.stringify({owner,target,reference:ref,first,second,scope:'PROCESS_LOCAL_NATIVE_PEER_REFERENCE_EXCHANGE_ONLY'},null,2));
 console.log(owner,'→',target,'VERIFIED',ref.fruit_id,'SIGNED_REFERENCE_STORED_AND_REPLAY_NO_EFFECT');
}finally{worker.dispose()}
