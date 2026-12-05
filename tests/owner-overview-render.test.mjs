// Server-side component smoke test. This is not a browser, a11y or device test.
import assert from 'node:assert/strict';import {build} from 'esbuild';import {createRequire} from 'node:module';
const entry=`import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import OwnerIndustryOverview from './src/components/OwnerIndustryOverview';export const html=renderToStaticMarkup(React.createElement(OwnerIndustryOverview,{jobId:'11111111-1111-1111-1111-111111111111'}));`;
const out=await build({stdin:{contents:entry,resolveDir:process.cwd(),sourcefile:'owner-overview-test.tsx',loader:'tsx'},bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});
const module={exports:{}};new Function('require','module','exports',out.outputFiles[0].text)(createRequire(import.meta.url),module,module.exports);const {html}=module.exports;
assert.match(html,/Owner industry overview/);assert.match(html,/not a client workspace/);assert.match(html,/No bookings, orders, customer records or integrations are connected/);assert.match(html,/Load overview/);assert(!html.includes('Refresh overview'));assert(!html.includes('Not connected</li>'));
console.log('PASS owner overview initial static render smoke test');
