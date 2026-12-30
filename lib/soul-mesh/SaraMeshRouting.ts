
const legacy=new Set(['sara.health','sara.cycle','sara.audit','sara.regenerate','sara.state','sara.capabilities','sara.trace']);
const newGovernance=new Set(['sara.ccro.describe','sara.ccro.validate','sara.ccro.transition','sara.ccro.reopen']);
const readOnlyLegacy=new Set(['sara.health','sara.state','sara.capabilities','sara.trace']);
type Plan={base:string;capability:string;route:'mesh'|'legacy-direct';shadow:boolean};
export function saraMeshPlan(requested:string,mode=process.env.SOUL_SARA_MESH_MODE??'direct',canary=process.env.SOUL_SARA_MESH_CANARY??''):Plan{
 if(!['direct','shadow','canary','active'].includes(mode))throw new Error('SARA_MESH_MODE_INVALID');
 if(requested.startsWith('sara.continuity.'))throw new Error('SARA_SCOPE_DENIED');
 const versioned=requested.endsWith('@1.0.0');
 const base=versioned?requested.slice(0,-6):requested;
 if(!legacy.has(base)&&!newGovernance.has(base))throw new Error('SARA_CAPABILITY_NOT_SUPPORTED');
 const capability=base+'@1.0.0';
 if(newGovernance.has(base)&&!versioned)throw new Error('SARA_VERSION_REQUIRED');
 const selected=mode==='active'||(mode==='canary'&&canary.split(',').map(x=>x.trim()).includes(capability));
 if(selected)return{base,capability,route:'mesh',shadow:false};
 if(!legacy.has(base)||versioned)throw new Error('SARA_MESH_NOT_SELECTED');
 return{base,capability,route:'legacy-direct',shadow:mode==='shadow'&&readOnlyLegacy.has(base)};
}
function record(x:unknown):x is Record<string,unknown>{return x!==null&&typeof x==='object'&&!Array.isArray(x);}
export function saraMeshPayload(x:unknown):Record<string,unknown>{if(!record(x))throw new Error('SARA_PAYLOAD_MUST_BE_OBJECT');return x;}
export async function saraMeshRelay(send:(cap:string,payload:Record<string,unknown>,corr:string)=>Promise<unknown>,cap:string,payload:unknown,corr:string):Promise<Record<string,unknown>> {
 if(Buffer.byteLength((process.env.SOUL_MESH_HMAC_SECRET??'').trim())<32)throw new Error('SARA_MESH_AUTH_REQUIRED');
 const reply=await send(cap,saraMeshPayload(payload),corr);
 if(!record(reply)||reply.contract!=='soul.sara.mesh-relay/1'||reply.owner!=='SARA'||reply.provider!=='SARA'||reply.gateway!=='N01'||reply.capability!==cap||reply.correlationId!==corr||reply.upstreamCorrelationVerified!==true||!record(reply.payload))throw new Error('SARA_MESH_RECEIPT_INVALID');
 return reply.payload;
}
export async function saraShadow(send:(cap:string,payload:Record<string,unknown>,corr:string)=>Promise<unknown>,plan:Plan,payload:unknown,corr:string,primary:unknown){
 if(!plan.shadow)return;
 try{const secondary=await saraMeshRelay(send,plan.capability,payload,corr);const match=record(primary)&&JSON.stringify(Object.keys(primary).sort())===JSON.stringify(Object.keys(secondary).sort());console.info(JSON.stringify({event:'sara.mesh.shadow',capability:plan.capability,status:match?'MATCHED_SHAPE':'DIVERGED_SHAPE',scope:'READ_ONLY_SHAPE_ONLY'}));}catch{console.info(JSON.stringify({event:'sara.mesh.shadow',capability:plan.capability,status:'UNCONFIRMED'}));}
}
