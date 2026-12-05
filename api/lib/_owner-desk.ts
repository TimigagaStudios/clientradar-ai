// Owner-only planning records, NOT a client-facing API. The caller must already
// have required a confirmed single owner; service role bypasses database RLS.
import type {VercelRequest,VercelResponse} from '@vercel/node';
const industries=['beauty','health','dining','property','retail','services','general'];
const kinds=['text','visual','contact','layout','other'];
const uuid=(x:unknown):x is string=>typeof x==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const text=(value:unknown,max:number):string | null=>{if(typeof value!=='string')return null;const trimmed=value.trim();return trimmed && trimmed.length<=max && !trimmed.includes('\0')?trimmed:null};
const revision=(x:unknown)=>Number.isInteger(x)&&typeof x==='number'&&x>=1&&x<2147483647;
const reply=(res:VercelResponse,status:number,error:string)=>res.status(status).json({success:false,error});
const dbFailure=(res:VercelResponse,error:any)=>{
 if(['PGRST202','PGRST205','42P01','42883'].includes(error?.code)) return reply(res,503,'Workspace desk is not installed. Review its setup notes before enabling it.');
 if(error?.code==='P0001')return reply(res,409,'This request changed or is unavailable. Reload and review it again.');
 return reply(res,503,'Workspace desk could not complete the request. Reload before trying again.');
};
export const DESK_ACTIONS=['desk-list','desk-detail','desk-create','desk-request-create','desk-request-edit','desk-request-decision'] as const;
export async function ownerDesk(db:any,req:VercelRequest,res:VercelResponse) {
 res.setHeader('Cache-Control','private, no-store');
 if(process.env.API_AUTH_DISABLED==='true')return reply(res,403,'Owner authentication is required.');
 const body=req.body||{}, action=body.action;
 if(action==='desk-list'){
  const result=await db.from('cr_owner_workspaces').select('id,name,industry,created_at').order('created_at',{ascending:false}).order('id',{ascending:true}).range(0,100);
  if(result.error || !Array.isArray(result.data))return dbFailure(res,result.error);
  return res.status(200).json({success:true,data:{workspaces:result.data.slice(0,100),limited:result.data.length>100}});
 }
 if(action==='desk-detail'){
  if(!uuid(body.workspaceId))return reply(res,400,'A valid workspace ID is required.');
  const workspace=await db.from('cr_owner_workspaces').select('id,name,industry,created_at').eq('id',body.workspaceId).maybeSingle();
  if(workspace.error)return dbFailure(res,workspace.error);if(!workspace.data)return reply(res,404,'Workspace not found.');
  const [requests,events]=await Promise.all([
   db.from('cr_owner_requests').select('id,workspace_id,title,detail,kind,status,revision,created_at,updated_at').eq('workspace_id',body.workspaceId).order('created_at',{ascending:false}).order('id',{ascending:true}).range(0,200),
   db.from('cr_owner_workspace_events').select('id,workspace_id,request_id,kind,created_at').eq('workspace_id',body.workspaceId).order('created_at',{ascending:false}).order('id',{ascending:false}).range(0,100),
  ]);
  if(requests.error || !Array.isArray(requests.data))return dbFailure(res,requests.error);
  if(events.error || !Array.isArray(events.data))return dbFailure(res,events.error);
  return res.status(200).json({success:true,data:{workspace:workspace.data,requests:requests.data.slice(0,200),events:events.data.slice(0,100),requestsLimited:requests.data.length>200,eventsLimited:events.data.length>100}});
 }
 if(body.confirm!==true)return reply(res,403,'Confirm this owner action first.');
 let fn='',args:Record<string,unknown>={};
 if(action==='desk-create'){
  const name=text(body.name,160);if(!name || !uuid(body.operationId) || !industries.includes(body.industry))return reply(res,400,'Enter a name and choose an industry.');
  fn='cr_owner_ws_create';args={p_name:name,p_industry:body.industry,p_id:body.operationId};
 } else if(action==='desk-request-create' || action==='desk-request-edit'){
  const title=text(body.title,160), detail=text(body.detail,2000);
  if(!uuid(body.workspaceId) || !title || !detail || !kinds.includes(body.kind))return reply(res,400,'Choose a workspace, kind, title and description.');
  fn='cr_owner_request_create';args={p_workspace:body.workspaceId,p_title:title,p_detail:detail,p_kind:body.kind};
  if(action==='desk-request-create'){if(!uuid(body.operationId))return reply(res,400,'A request operation ID is required.');args.p_id=body.operationId;}
  if(action==='desk-request-edit'){
   if(!uuid(body.requestId) || !revision(body.revision))return reply(res,400,'A current request revision is required.');
   fn='cr_owner_request_edit';args={...args,p_request:body.requestId,p_revision:body.revision};
  }
 } else if(action==='desk-request-decision'){
  if(!uuid(body.workspaceId) || !uuid(body.requestId) || !revision(body.revision) || !['submit','approve','decline'].includes(body.decision))return reply(res,400,'A valid current request and decision are required.');
  fn='cr_owner_request_decide';args={p_workspace:body.workspaceId,p_request:body.requestId,p_revision:body.revision,p_action:body.decision};
 } else return reply(res,400,'Unknown owner workspace action.');
 const result=await db.rpc(fn,args);if(result.error || !result.data)return dbFailure(res,result.error);
 return res.status(200).json({success:true,data:result.data});
}
