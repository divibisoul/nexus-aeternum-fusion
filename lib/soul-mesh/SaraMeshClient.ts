import {SoulMeshPeerClient} from './SoulMeshPeerClient';
import {saraMeshPlan,saraMeshRelay,saraShadow} from './SaraMeshRouting';
const saraPeer=new SoulMeshPeerClient('N03');
const sendSara=async(cap:string,payload:Record<string,unknown>,corr:string)=>(await saraPeer.request('N01',cap,payload,corr,17000,0)).payload;
const SARA_URL = String(process.env.SARA_SERVICE_URL || '').trim().replace(/\/$/, '');
const SARA_TOKEN = String(process.env.SARA_SERVICE_TOKEN || '').trim();
export async function callSara(capability:string,payload:unknown,correlationId:string):Promise<unknown>{
  const plan=saraMeshPlan(capability);capability=plan.base;
  const relayPayload=payload&&typeof payload==='object'&&!Array.isArray(payload)?{...payload as Record<string,unknown>}:payload;
  if(plan.route==='mesh')return saraMeshRelay(sendSara,plan.capability,relayPayload,correlationId);

  if(!SARA_URL||(capability!=='sara.health'&&!SARA_TOKEN))throw new Error('SARA_SERVICE_NOT_CONFIGURED');
  const routes:Record<string,string>={'sara.health':'/health','sara.cycle':'/v1/cycle','sara.audit':'/v1/audit','sara.regenerate':'/v1/regenerate','sara.state':'/v1/state','sara.capabilities':'/v1/capabilities','sara.trace': typeof (payload as {cycle_id?:unknown})?.cycle_id==='string' ? '/v1/trace/'+encodeURIComponent((payload as {cycle_id:string}).cycle_id) : ''};
  const route=routes[capability];if(!route)throw new Error('SARA_CAPABILITY_NOT_SUPPORTED');
  const isGet=capability==='sara.health'||capability==='sara.state'||capability==='sara.capabilities'||capability==='sara.trace';
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),Number(process.env.SARA_REQUEST_TIMEOUT_MS||30000));
  try{
    const response=await fetch(SARA_URL+route,{method:isGet?'GET':'POST',headers:{accept:'application/json','content-type':'application/json',...(capability==='sara.health'?{}:{authorization:'Bearer '+SARA_TOKEN}),'x-correlation-id':correlationId},...(isGet?{}:{body:JSON.stringify({...((payload&&typeof payload==='object')?payload:{input:String(payload??'')}),...(capability==='sara.cycle'&&(!payload||typeof payload!=='object'||!('cycle_id' in payload))?{cycle_id:correlationId}:{})})}),signal:controller.signal,cache:'no-store'});
    const body=await response.json().catch(()=>null);if(!response.ok)throw new Error('SARA_HTTP_'+response.status); const echo=response.headers.get('X-Correlation-ID'); if(echo&&echo!==correlationId)throw new Error('SARA_CORRELATION_ID_MISMATCH'); await saraShadow(sendSara,plan,relayPayload,correlationId,body);return body;
  }finally{clearTimeout(timer);}
}
