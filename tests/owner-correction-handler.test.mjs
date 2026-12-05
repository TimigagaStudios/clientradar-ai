// Owner-only handler with synthetic Supabase/auth/website; no external calls.
import assert from 'node:assert/strict';import {build} from 'esbuild';
const plugin={name:'fake',setup(b){b.onResolve({filter:/^@supabase\/supabase-js$/},()=>({path:'db',namespace:'fake'}));b.onResolve({filter:/^\.\/lib\/auth\.js$/},()=>({path:'auth',namespace:'fake'}));b.onResolve({filter:/^\.\/lib\/demo-job-process\.js$/},()=>({path:'worker',namespace:'fake'}));b.onResolve({filter:/^\.\/_qa-website\.js$/},()=>({path:'website',namespace:'fake'}));b.onResolve({filter:/^\.\/_team\.js$/},()=>({path:'team',namespace:'fake'}));b.onLoad({filter:/.*/,namespace:'fake'},a=>({loader:'js',contents:{db:'export const createClient=()=>globalThis.__manualDb;',auth:'export async function requireOwner(req,res){if(globalThis.__manualOwner)return true;res.status(401).json({success:false});return false} export const requireUser=requireOwner;',worker:'export async function processDemoJob(){}',website:"export async function readQaWebsite(){return {status:'not_provided',checkedAt:new Date().toISOString(),host:null,emails:[],phones:[]}}",team:'export async function recordTask(){}'}[a.path]}));}};
const result=await build({entryPoints:['api/demo-jobs.ts','api/lib/_qa-demo-agent.ts','shared/manual-demo-review.ts'],bundle:true,platform:'node',format:'esm',outdir:'/virtual',write:false,plugins:[plugin],logLevel:'silent'});const load=async suffix=>import('data:text/javascript;base64,'+Buffer.from(result.outputFiles.find(x=>x.path.endsWith(suffix)).contents).toString('base64'));const originalEnv={...process.env};Object.assign(process.env,{NEXT_PUBLIC_SUPABASE_URL:'https://unit.invalid',SUPABASE_SERVICE_ROLE_KEY:'mock',API_ALLOWED_EMAILS:'owner@workspace.test'});delete process.env.API_AUTH_DISABLED;const {default:handler}=await load('/demo-jobs.js');const {screenEvidenceDemo}=await load('/_qa-demo-agent.js');const {MANUAL_DEMO_REVIEW_CHECKS}=await load('/manual-demo-review.js');
const id='11111111-1111-1111-1111-111111111111',lead={business_name:'Test',email:'person@business.test',phone:'',website:''},site={status:'not_provided',checkedAt:new Date().toISOString(),host:null,emails:[],phones:[]};const initial=screenEvidenceDemo({businessName:'Test',styleLevel:'ultra',design:{version:1},hero:{title:'Hello'},about:{body:'Example'},services:[{title:'A',body:'B'}],contact:{email:lead.email},disclaimer:'Demo'},lead,site);let row={id,lead_id:'lead',status:'ready',content:initial,leads:structuredClone(lead),template_key:'auto:ultra'},mutate=null;
function query(){let action='read',patch,filters=[],single=false;return {select(){return this},eq(k,v){filters.push([k,v]);return this},order(){return this},range(){return this},limit(){return this},maybeSingle(){single=true;return this},update(v){action='update';patch=v;return this},then(resolve){if(action==='update'&&mutate){const f=mutate;mutate=null;f()}const matches=filters.every(([k,v])=>k==='content'?JSON.stringify(row.content)===JSON.stringify(JSON.parse(v)):row[k]===v);let data;if(action==='update'){if(matches){Object.assign(row,structuredClone(patch));data=[{id}]}else data=[]}else data=matches?(single?structuredClone(row):[structuredClone(row)]):(single?null:[]);resolve({data,error:null})}}}
globalThis.__manualDb={from(table){assert.equal(table,'demo_jobs');return query()}};let headers={};async function call(method,body={},query={}){const res={code:0,result:null,status(x){this.code=x;return this},json(x){this.result=x;return this},setHeader(k,v){headers[k]=v},send(x){this.result=x;return this}};await handler({method,body,query,headers:{}},res);return res}const ids=MANUAL_DEMO_REVIEW_CHECKS.map(x=>x.id);
try {
 globalThis.__manualOwner=true;
 let listed=await call('GET');let fp=listed.result.data[0].content.qa.fingerprint;
 let issue=listed.result.data[0].content.qa.issues.find(x=>x.code==='missing_contact' || x.code==='possible_placeholder');
 // Force a known review issue through a fresh check with missing contact.
 row.leads.email='';row.content=screenEvidenceDemo({...row.content,contact:{}},row.leads,site);
 listed=await call('GET');fp=listed.result.data[0].content.qa.fingerprint;
 assert(listed.result.data[0].content.qa.issues.some(x=>x.code==='missing_contact'));
 let request={action:'qa-correct',jobId:id,fingerprint:fp,path:'contact.email',value:'new@business.test',confirm:true};
 globalThis.__manualOwner=false;assert.equal((await call('POST',request)).code,401);
 globalThis.__manualOwner=true;process.env.API_AUTH_DISABLED='true';assert.equal((await call('POST',request)).code,403);delete process.env.API_AUTH_DISABLED;
 assert.equal((await call('POST',{...request,confirm:false})).code,403);
 assert.equal((await call('POST',{...request,fingerprint:'wrong'})).code,409);
 assert.equal((await call('POST',{...request,path:'qa.manualReview'})).code,400);
 assert.equal((await call('POST',{...request,value:'x'.repeat(4001)})).code,400);
 let r=await call('POST',request);assert.equal(r.code,200);assert.equal(row.content.contact.email,'new@business.test');assert.equal(row.content.qa.manualReview,undefined);assert.equal(row.content.qa.fixes[0].path,'contact.email');
 assert.equal((await call('POST',request)).code,409);
 row.content=screenEvidenceDemo({...row.content,contact:{}},row.leads,site);fp=row.content.qa.fingerprint;request={...request,fingerprint:fp};
 // Free-form text edits still require the current review and owner confirmation.
 const edit={action:'qa-edit',jobId:id,fingerprint:fp,path:'hero.title',value:'Owner supplied title',confirm:true};
 globalThis.__manualOwner=false;assert.equal((await call('POST',edit)).code,401);globalThis.__manualOwner=true;
 assert.equal((await call('POST',{...edit,confirm:false})).code,403);
 assert.equal((await call('POST',{...edit,path:'qa.manualReview'})).code,400);
 assert.equal((await call('POST',{...edit,path:'__proto__.title'})).code,400);
 assert.equal((await call('POST',{...edit,fingerprint:'wrong'})).code,409);
 assert.equal((await call('POST',{...edit,value:'x'.repeat(4001)})).code,400);
 assert.equal((await call('POST',{...edit,action:'qa-correct'})).code,400);
 assert.equal((await call('POST',edit)).code,200);assert.equal(row.content.hero.title,'Owner supplied title');assert.equal(row.content.qa.manualReview,undefined);
 assert.equal((await call('POST',edit)).code,409);
 row.content=screenEvidenceDemo({...row.content,contact:{}},row.leads,site);fp=row.content.qa.fingerprint;request={...request,fingerprint:fp};
 mutate=()=>{row.content={...row.content,hero:{title:'Concurrent change'}}};r=await call('POST',request);assert.equal(r.code,409);assert.equal(row.content.hero.title,'Concurrent change');assert.notEqual(row.content.contact.email,'new@business.test');
}finally{for(const k of ['NEXT_PUBLIC_SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','API_AUTH_DISABLED','API_ALLOWED_EMAILS']){if(originalEnv[k]===undefined)delete process.env[k];else process.env[k]=originalEnv[k]}delete globalThis.__manualDb;delete globalThis.__manualOwner}
console.log('PASS owner correction synthetic auth, confirmation, issue allowlist, freshness, limits and concurrent-write guard');
