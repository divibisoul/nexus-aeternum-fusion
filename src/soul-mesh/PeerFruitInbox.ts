import {createHash} from 'node:crypto';
export const PEER_FRUIT_KIND='ccro.sandhi.fruit.exchange@1.0.0';
const HEX=/^[0-9a-f]{64}$/;
const ID=/^[A-Za-z0-9._:@-]{1,128}$/;
const keys=['kind','owner','fruit_id','record_sha256','snapshot_sha256','operation','operation_correlation_id','phase_evidence_sha256'];
export type PeerFruitReference={kind:typeof PEER_FRUIT_KIND;owner:string;fruit_id:string;record_sha256:string;snapshot_sha256:string;operation:string;operation_correlation_id:string;phase_evidence_sha256:string[]};
const rec=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const hex=(s:unknown):s is string=>typeof s==='string'&&HEX.test(s);
export function isPeerFruit(v:unknown){return rec(v)&&v.kind===PEER_FRUIT_KIND}
const err=(code:string,status=422)=>Object.assign(new Error(code),{status});
export function verifyPeerFruit(v:unknown,origin:string,target:string):PeerFruitReference{
 if(process.env.SOUL_PEER_FRUIT_EXCHANGE_ENABLED!=='true')throw err('PEER_FRUIT_EXCHANGE_DISABLED',503);
 if(!((origin==='N02'&&target==='N03')||(origin==='N03'&&target==='N02')))throw err('PEER_FRUIT_IDENTITY',403);
 if(!rec(v)||v.owner!==origin)throw err('PEER_FRUIT_IDENTITY',403);
 if(Object.keys(v).length!==keys.length||!keys.every(k=>Object.hasOwn(v,k))||v.kind!==PEER_FRUIT_KIND)throw err('PEER_FRUIT_SCHEMA');
 if(typeof v.fruit_id!=='string'||!/^SANDHI-FRUIT:[0-9a-f]{64}$/.test(v.fruit_id)||!hex(v.record_sha256)||!hex(v.snapshot_sha256)||
    typeof v.operation!=='string'||!ID.test(v.operation)||typeof v.operation_correlation_id!=='string'||!ID.test(v.operation_correlation_id)||
    !Array.isArray(v.phase_evidence_sha256)||v.phase_evidence_sha256.length!==3||!v.phase_evidence_sha256.every(hex)||new Set(v.phase_evidence_sha256).size!==3)throw err('PEER_FRUIT_SCHEMA');
 // Exact field order for idempotence independent of JSON object order.
 return Object.fromEntries(keys.map(k=>[k,structuredClone(v[k])])) as PeerFruitReference;
}
export function referenceHash(v:PeerFruitReference){return createHash('sha256').update(JSON.stringify(v)).digest('hex')}
/** Process-local peer reference only, not SARA authority, not a new Sandhi fruit or genealogical edge. */
export class PeerFruitInbox{
 private readonly refs=new Map<string,{hash:string;reference:PeerFruitReference}>();
 constructor(private readonly limit=128){if(!Number.isInteger(limit)||limit<1||limit>128)throw err('PEER_FRUIT_CAPACITY')}
 accept(data:unknown,source:string,target:string){
  const ref=verifyPeerFruit(data,source,target),hash=referenceHash(ref),before=this.refs.size;
  const previous=this.refs.get(ref.fruit_id);
  if(previous&&previous.hash!==hash)throw err('PEER_FRUIT_IDENTITY_CONFLICT',409);
  if(!previous){if(before>=this.limit)throw err('PEER_FRUIT_CAPACITY',429);this.refs.set(ref.fruit_id,{hash,reference:ref})}
  // Proof is about the actual cache state, with no implication of cross-owner causal interpretation.
  return {state:previous?'REFERENCE_ALREADY_OBSERVED':'REFERENCE_STORED',scope:'PROCESS_LOCAL_PEER_FRUIT_REFERENCE',owner:source,consumer:target,
   fruit_id:ref.fruit_id,record_sha256:ref.record_sha256,snapshot_sha256:ref.snapshot_sha256,reference_sha256:hash,references_before:before,references_after:this.refs.size,
   owner_attested:true,receiver_ccro_reverified:false,canonical_promotion:false,new_fruit_created:false,causal_edge_created:false};
 }
}
