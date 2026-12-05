// Offline regression tests: presentation switches are public-only, opt-in and versioned.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
const result = await build({entryPoints:['shared/demo-site.ts','shared/industry-visuals.ts','api/lib/_public-demo.ts'],bundle:true,platform:'node',format:'esm',outdir:'/virtual',write:false,logLevel:'silent'});
const load = name => import(`data:text/javascript;base64,${Buffer.from(result.outputFiles.find(f=>f.path.endsWith(name)).contents).toString('base64')}`);
const {buildDemoSite,renderPreviewPage}=await load('demo-site.js');
const {visualForExperience,readIndustryVisual}=await load('industry-visuals.js');
const {publicDemo}=await load('_public-demo.js');
const examples=[
 ['beauty-visit-v1','booking','beauty-editorial-v1','ind-beauty','visit.html'],
 ['health-visit-v1','booking','health-guide-v1','ind-health','patient.html'],
 ['dining-plan-v1','menu','dining-menu-v1','ind-dining','dining.html'],
 ['property-plan-v1','listings','property-feature-v1','ind-property','viewing.html'],
 ['retail-plan-v1','products','retail-storefront-v1','ind-retail','basket.html'],
 ['service-plan-v1','booking','service-studio-v1','ind-service','project.html'],
];
for (const [experience,kind,visual,marker,journey] of examples) {
 const input={businessName:'</style><script>bad()</script>',category:'Example',styleLevel:'ultra',experience,visualDirection:visual,design:{version:1},hero:{title:'Hello <img src=x onerror=bad()>'},services:[{title:'Service'}],showcase:{kind,items:[{title:'<script>bad()</script>',subtitle:'"unsafe"',detail:'Sample'}]},websiteAnalysis:{private:'PRIVATE_EVIDENCE'},contact:{}};
 assert.equal(visualForExperience(experience),visual); assert.equal(readIndustryVisual(visual,experience,kind,'ultra').id,visual);
 const clean=publicDemo(input);assert.equal(clean.visualDirection,visual);assert(!JSON.stringify(clean).includes('PRIVATE_EVIDENCE'));
 const files=buildDemoSite(clean), preview=renderPreviewPage(clean,'home');
 assert(files[journey]);assert(files['index.html'].includes(`ind-hero ${marker}`));assert(preview.includes(`ind-hero ${marker}`));
 assert(files['index.html'].includes('Demo concept: content and examples are unverified'));
 assert(files['index.html'].includes('&lt;img src=x '));assert(!files['index.html'].includes('<img src=x onerror=bad()>'));assert(!files['index.html'].includes('<script>bad()</script>'));
 assert(!preview.includes('</style><script>bad()</script>'));assert(!files['css/styles.css'].includes('</style>'));
 assert(files['README.md'].includes('sample') || files['README.md'].includes('SAMPLE'));
 for (const [name,html] of Object.entries(files).filter(([name])=>name.endsWith('.html'))) {
  const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]));
  for(const href of [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(match=>match[1])) {
   if(href.startsWith('#')) assert(ids.has(href.slice(1)),`${visual} ${name}: ${href}`);
   else if(/^[a-z-]+\.html$/.test(href)) assert(Object.hasOwn(files,href),`${visual} ${name}: ${href}`);
  }
 }

 const unsupported=publicDemo({...input,visualDirection:'evil" onload="bad'});assert(!('visualDirection' in unsupported));assert(!buildDemoSite(unsupported)['index.html'].includes('ind-hero '));
 const mismatch={...input,showcase:{kind:kind==='menu'?'products':'menu',items:[{title:'x'}]}};assert(!buildDemoSite(publicDemo(mismatch))['index.html'].includes('ind-hero '));
 for(const level of ['mid','hybrid'])assert(!buildDemoSite(publicDemo({...input,styleLevel:level}))['index.html'].includes('ind-hero '));
 assert(!buildDemoSite(publicDemo({...input,visualDirection:undefined}))['index.html'].includes('ind-hero '));
 assert(!('visualDirection' in publicDemo({...input,experience:'not-real'})));
 assert(!buildDemoSite(publicDemo({...input,showcase:{kind:'unknown',items:[{title:'x',detail:'Sample'}]}}))['index.html'].includes('ind-hero '));
}
assert.equal(visualForExperience('unknown'),null);
assert.equal(readIndustryVisual('beauty-editorial-v1','health-visit-v1','booking','ultra'),null);
console.log('PASS six opt-in layouts, safe public switch, escaping, preview/export, sample journeys, incompatible and legacy fallback');
