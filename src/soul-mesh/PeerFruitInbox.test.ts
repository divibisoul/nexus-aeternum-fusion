import assert from 'node:assert/strict';
import {signOrigin,verifyOwnerReceipt} from './OriginCirculationWire';
import {PeerFruitInbox} from './PeerFruitInbox';
import {N01CirculationReceiver,EVENT} from './N01CirculationReceiver';
process.env.SOUL_PEER_FRUIT_EXCHANGE_ENABLED='true';
const source='N02',target='N03',key='peer-fruit-test-key-32-chars-minimum';
const receiver=new N01CirculationReceiver(target,key,Date.now,source);
const data={kind:'ccro.sandhi.fruit.exchange@1.0.0',owner:source,fruit_id:'SANDHI-FRUIT:'+'1'.repeat(64),record_sha256:'2'.repeat(64),snapshot_sha256:'3'.repeat(64),operation:'fixture.local.effect',operation_correlation_id:'actual-test-corr',phase_evidence_sha256:['4'.repeat(64),'5'.repeat(64),'6'.repeat(64)]};
function m(i:number,value:unknown=data){
 const corr='test-'+i;const p={origin:source,target,eventId:'event-'+i,correlationId:corr,type:'soul.observation',data:value};
 return {protocol:'soul-mesh/1',contractVersion:'1.1.0',source,target,kind:'request',capability:EVENT,correlationId:corr,timestamp:Date.now(),payload:signOrigin(source,target,EVENT,corr,p,key)};
}
async function send(i:number,value?:unknown){const msg=m(i,value);return verifyOwnerReceipt(source,target,EVENT,msg.correlationId,await receiver.receive(msg),key)}
const first=await send(1);assert.equal(first.state,'CONSUMED');const observed=first.peer_fruit as Record<string,unknown>;
assert.equal(observed.state,'REFERENCE_STORED');assert.equal(observed.references_before,0);assert.equal(observed.references_after,1);assert.equal(observed.fruit_id,data.fruit_id);assert.equal(observed.canonical_promotion,false);assert.equal(observed.receiver_ccro_reverified,false);assert.equal(observed.new_fruit_created,false);
const second=await send(2);assert.equal((second.peer_fruit as any).state,'REFERENCE_ALREADY_OBSERVED');assert.equal((second.peer_fruit as any).references_after,1);
await assert.rejects(send(3,{...data,record_sha256:'7'.repeat(64)}),/PEER_FRUIT_IDENTITY_CONFLICT/);
await assert.rejects(send(4,{...data,owner:target}),/PEER_FRUIT_IDENTITY/);
await assert.rejects(receiver.receive(m(1)),/CIRCULATION_DUPLICATE/);
process.env.SOUL_PEER_FRUIT_EXCHANGE_ENABLED='false';await assert.rejects(send(5),/PEER_FRUIT_EXCHANGE_DISABLED/);
const ordinary=await send(6,{fixture:true});assert.equal(ordinary.state,'CONSUMED');assert.equal(ordinary.peer_fruit,undefined);
receiver.dispose();
process.env.SOUL_PEER_FRUIT_EXCHANGE_ENABLED='true';
const inbox=new PeerFruitInbox(1);assert.equal(inbox.accept(data,source,target).state,'REFERENCE_STORED');assert.throws(()=>inbox.accept({...data,fruit_id:'SANDHI-FRUIT:'+'8'.repeat(64)},source,target),/PEER_FRUIT_CAPACITY/);
console.log('PASS actual reciprocal-ready native receiver with signed reference intake, idempotence, rejection, disabled isolation and no new fruit');
