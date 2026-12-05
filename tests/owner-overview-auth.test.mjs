// Real auth logic with fake auth-provider responses and no network calls.
import assert from 'node:assert/strict';import {build} from 'esbuild';
const prev={...process.env}, originalFetch=globalThis.fetch;Object.assign(process.env,{NEXT_PUBLIC_SUPABASE_URL:'https://unit.invalid',SUPABASE_SERVICE_ROLE_KEY:'fake',API_ALLOWED_EMAILS:'owner@unit.invalid'});delete process.env.API_AUTH_DISABLED;
const out=await build({entryPoints:['api/lib/auth.ts'],bundle:true,platform:'node',format:'esm',write:false,logLevel:'silent'});const {requireOwner}=await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'));
function res(){return {code:0,status(n){this.code=n;return this},json(v){this.body=v;return this}}};
let user={id:'owner-id',email:'owner@unit.invalid',email_confirmed_at:'2020-01-01'},calls=0;globalThis.fetch=async()=>{calls++;return {ok:true,status:200,json:async()=>user}};
try{
 let response=res();assert.equal(await requireOwner({headers:{}},response),false);assert.equal(response.code,401);assert.equal(calls,0);
 const req=()=>({headers:{authorization:'Bearer fake'}});response=res();assert.equal(await requireOwner(req(),response),true);
 user={...user,email:'other@unit.invalid'};response=res();assert.equal(await requireOwner(req(),response),false);assert.equal(response.code,403);
 user={...user,email:'owner@unit.invalid',email_confirmed_at:null};response=res();assert.equal(await requireOwner(req(),response),false);assert.equal(response.code,403);
 user.email_confirmed_at='2020-01-01';process.env.API_ALLOWED_EMAILS='owner@unit.invalid,other@unit.invalid';response=res();assert.equal(await requireOwner(req(),response),false);assert.equal(response.code,503);
 process.env.API_ALLOWED_EMAILS='';response=res();assert.equal(await requireOwner(req(),response),false);assert.equal(response.code,503);
 process.env.API_ALLOWED_EMAILS='owner@unit.invalid';process.env.API_AUTH_DISABLED='true';response=res();assert.equal(await requireOwner(req(),response),false);assert.equal(response.code,403);
}finally{globalThis.fetch=originalFetch;for(const k of ['NEXT_PUBLIC_SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','API_AUTH_DISABLED','API_ALLOWED_EMAILS']){if(prev[k]===undefined)delete process.env[k];else process.env[k]=prev[k]}}
console.log('PASS real owner authentication checks against fake identity responses');
