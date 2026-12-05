// Synthetic shared-worker regression. No provider, database or email network calls.
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const modules = {
  '_team.js': 'export async function recordTask() {}',
  '_design.js': "export const describeDesign=()=>''; export const loadEarlierDesigns=async()=>[]; export const pickDesignDna=()=>({version:1})",
  '_website.js': 'export async function scanWebsite(){globalThis.__scanCalls=(globalThis.__scanCalls||0)+1;return globalThis.__testScan || null}',
  '_qa-website.js': "export async function readQaWebsite(){return {status:'not_provided',checkedAt:new Date().toISOString(),host:null,emails:[],phones:[]}}", 
  '_photos.js': 'export async function demoPhotos(input){globalThis.__photoArgs=input;return globalThis.__photos || []}; export function photosPossible(){return !!globalThis.__photosPossible}',
  '_patterns.js': 'export async function learnedParts(){return null}',
  '_push.js': 'export async function sendPush(){}',
};
const plugin = { name: 'mock-worker-deps', setup(b) {
  b.onResolve({ filter: /^\.\/.*\.js$/ }, (args) => {
    const name = args.path.slice(2);
    return modules[name] ? { path: name, namespace: 'test' } : null;
  });
  b.onLoad({ filter: /.*/, namespace: 'test' }, (args) => ({ contents: modules[args.path], loader: 'js' }));
} };
const result = await build({ entryPoints: ['api/lib/demo-job-process.ts'], bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'silent', plugins: [plugin] });
const { processDemoJob, refreshDemoSections } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].contents).toString('base64')}`);
const oldFetch = globalThis.fetch;
const oldEnv = { ...process.env };
const id = '11111111-1111-1111-1111-111111111111';
let row;
function reset() {
  globalThis.__testScan = null; globalThis.__photosPossible = false; globalThis.__photos = [];
  row = { id, lead_id: 'lead', status: 'queued', attempts: 0, template_key: 'auto:ultra', prompt: 'Synthetic test', leads: { business_name: 'Internal Test', category: 'Test', city: 'Lagos' } };
}
function query(table) {
  let action = 'read'; let patch; let single = false; const filters = [];
  return {
    select() { return this; }, eq(k, v) { filters.push([k, v]); return this; },
    update(v) { action = 'update'; patch = v; return this; },
    single() { single = true; return this; }, maybeSingle() { single = true; return this; },
    then(resolve) {
      const match = filters.every(([k, v]) => k === 'content' ? JSON.stringify(row[k]) === v : row[k] === v);
      let data = null;
      if (table === 'demo_jobs') {
        if (action === 'update' && match) Object.assign(row, structuredClone(patch));
        data = match ? (single ? structuredClone(row) : [{ id: row.id }]) : (single ? null : []);
      }
      resolve({ data, error: null });
    },
  };
}
const db = { from: query };
const payload = (text, finishReason = 'STOP') => new Response(JSON.stringify({ candidates: [{ finishReason, content: { parts: [{ text }] } }] }), { status: 200, headers: { 'content-type': 'application/json' } });
let calls = 0;
try {
  process.env.DEMO_AI_PROVIDER = 'gemini'; process.env.GEMINI_API_KEY = 'local-mock-key'; process.env.DEMO_AI_MODEL = 'mock-model';
  globalThis.fetch = async () => { calls += 1; return payload('Result:\n```json\n{"hero":{"title":"AI title",},"about":{"body":"AI body"},}\n```'); };
  reset(); const success = await processDemoJob(db, id, { record: false });
  assert.equal(success.status, 'ready'); assert.equal(row.content.generatedBy, 'ai');
  assert.equal(row.content.hero.title, 'AI title'); assert.equal(row.content.qa.status, 'checked'); assert.equal(calls, 1);
  assert.equal(row.content.websiteAnalysis.status, 'not_provided'); assert.deepEqual(row.content.websiteAnalysis.pagesRead, []);

  let promptBody = ''; calls = 0; globalThis.fetch = async (_url, options) => { calls += 1; promptBody = String(options.body); return payload('{\"hero\":{\"title\":\"AI title\"}}'); };
  reset(); row.prompt = 'Website status: No website found'; row.leads.website = 'https://company.test'; await processDemoJob(db, id, { record: false });
  assert.equal(row.content.websiteAnalysis.status, 'unavailable'); assert.match(promptBody, /could not be analyzed/); assert.doesNotMatch(promptBody, /No existing website was found|Website status: No website found/); assert.equal(calls, 1);

  calls = 0; reset(); row.leads.website = 'https://company.test'; globalThis.__testScan = { url:'https://company.test/', title:'Test', description:null, heading:'Test', colors:[], accent:null, darkDesign:null, fonts:[], platform:null, mobileReady:true, emails:[], pagesRead:['/','/about'], linkedPages:[{path:'/',label:'Home',kind:'Home',read:true},{path:'/about',label:'About',kind:'About',read:true},{path:'/services',label:'Services',kind:'Services',read:false}], sourcePages:[{host:'company.test',path:'/about',title:'About',heading:null,sectionHeadings:['PRIVATE HEADING CUE'],emails:['person@company.test'],phones:[],research:{version:1,digest:'a'.repeat(64),snippets:['PRIVATE EXCERPT CUE'],images:0,forms:0,links:1}}], images:['https://company.test/unlicensed.jpg'] }; await processDemoJob(db, id, { record: false });
  assert.equal(row.content.websiteAnalysis.status, 'partial'); assert.equal(row.content.websiteAnalysis.presentation.version, 1); assert.equal(row.content.websiteAnalysis.presentation.viewportDetected, true); assert.deepEqual(row.content.websiteAnalysis.pagesRead, ['/','/about']); assert.equal(row.content.websiteAnalysis.linkedPages[2].read,false); assert.equal(row.content.websiteAnalysis.industryPlan.version, 1); assert(Array.isArray(row.content.websiteAnalysis.industryPlan.suggestedPages)); assert.match(promptBody, /untrusted extracted data/); assert.match(promptBody, /observedPageKinds/); assert(!promptBody.includes('\\\"Services\\\"'), 'unread linked pages must not become observed types'); assert.equal(calls, 1);
  assert(!('ownImages' in globalThis.__photoArgs)); assert(!JSON.stringify(row.content.photos).includes('unlicensed.jpg'));
  assert.equal(row.content.websiteAnalysis.sourcePages[0].emails[0],'person@company.test');
  assert(!promptBody.includes('person@company.test'), 'private evidence not injected into the AI prompt');
  assert(!promptBody.includes('PRIVATE HEADING CUE'), 'private section headings are review-only');
  assert(!promptBody.includes('PRIVATE EXCERPT CUE'), 'private excerpts are never included in the AI prompt');

  reset(); row.leads.category = 'Hair salon'; await processDemoJob(db, id, { record: false });
  assert.equal(row.content.experience, 'beauty-visit-v1'); assert.equal(row.content.visualDirection, 'beauty-editorial-v1'); assert.equal(row.content.samplePlanner, 'sample-planner-v2'); assert.equal(row.content.showcase.kind, 'booking');
  reset(); row.leads.category = ''; row.template_key = 'salon:ultra'; await processDemoJob(db, id, { record: false });
  assert.equal(row.content.experience, 'beauty-visit-v1', 'the explicit salon template also selects the sample journey');
  reset(); row.leads.category = 'Hair salon'; row.template_key = 'auto:hybrid'; await processDemoJob(db, id, { record: false });
  assert.equal(row.content.experience, undefined, 'existing lower tiers do not add the multi-page experience'); assert.equal(row.content.visualDirection, undefined); assert.equal(row.content.samplePlanner, undefined);
  reset(); row.leads.category = 'Restaurant'; await processDemoJob(db, id, { record: false });
  assert.equal(row.content.experience, 'dining-plan-v1', 'new Ultra restaurants get the dining simulation'); assert.equal(row.content.visualDirection, 'dining-menu-v1'); assert.equal(row.content.samplePlanner, 'sample-planner-v2');
  for (const [category, experience, kind, visual] of [['Dental clinic','health-visit-v1','booking','health-guide-v1'], ['Real estate agencies','property-plan-v1','listings','property-feature-v1'], ['Fashion boutiques','retail-plan-v1','products','retail-storefront-v1'], ['Accounting firms','service-plan-v1','booking','service-studio-v1']]) {
    reset(); row.leads.category = category; await processDemoJob(db, id, { record: false });
    assert.equal(row.content.experience, experience, category); assert.equal(row.content.showcase.kind, kind, category); assert.equal(row.content.visualDirection, visual, category); assert.equal(row.content.samplePlanner, 'sample-planner-v2', category);
  }

  calls = 0; globalThis.fetch = async () => { calls += 1; return payload('{"hero":{"title":"truncated"}', 'MAX_TOKENS'); };
  reset(); const fallback = await processDemoJob(db, id, { record: false });
  assert.equal(fallback.status, 'ready'); assert.equal(row.content.generatedBy, 'fallback');
  assert.match(row.content.aiError, /incomplete or blocked/); assert.equal(row.content.qa.status, 'checked'); assert.equal(calls, 1);
  assert(row.content.services.every(item => item.title.startsWith('Example ') && item.body.includes('confirmed')));
  assert(row.content.qa.issues.some(issue => issue.code === 'example_services'));
  assert(!JSON.stringify(row.content.faq).includes('aims to respond'));

  // Older ready demo: a photo-only refresh must not pass website images.
  row.content.photos = []; delete row.content.photosChecked;
  row.leads.website = 'https://company.test';
  globalThis.__photosPossible = true; globalThis.__photos = [{ kind:'sample', source:'pexels', url:'https://images.pexels.com/photo.jpg' }];
  globalThis.__photoArgs = undefined; const scansBeforeRefresh = globalThis.__scanCalls;
  const refresh = await refreshDemoSections(db, id);
  assert.deepEqual(refresh.added, ['photos']); assert.equal(row.content.photos[0].kind, 'sample');
  assert(!('ownImages' in globalThis.__photoArgs)); assert.equal(globalThis.__scanCalls, scansBeforeRefresh);
} finally {
  globalThis.fetch = oldFetch;
  for (const key of ['GEMINI_API_KEY', 'DEMO_AI_PROVIDER', 'DEMO_AI_MODEL']) {
    if (oldEnv[key] === undefined) delete process.env[key]; else process.env[key] = oldEnv[key];
  }
}
console.log('PASS synthetic shared-worker AI output, safe fallback, QA screening and no additional provider calls.');
