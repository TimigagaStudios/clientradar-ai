// An on-demand, non-authoritative static inspection of generated files.
// It never runs a browser, follows links, sends data or changes QA status.
import { createHash } from 'node:crypto';
import { buildDemoSite, hasDesign, sitePages } from '../../shared/demo-site.js';

type Finding = { code: string; message: string };
export function inspectDemoStructure(content: unknown): { supported: boolean; pages: number; fingerprint: string | null; findings: Finding[]; limitations: string[] } {
  const limitations = ['This is a basic text inspection, not a browser, complete HTML parser, accessibility audit, or responsive layout test.', 'It does not verify business facts, image rights, live links, form behavior, security or legal compliance.', 'Passing these limited checks does not mean the demo is ready to share or publish.'];
  if (!hasDesign(content)) return { supported: false, pages: 0, fingerprint: null, findings: [{ code: 'legacy', message: 'Legacy demos do not use the static website renderer.' }], limitations };
  const files = buildDemoSite(content); const pages = sitePages(content);
  const findings: Finding[] = [];
  const add = (code: string, message: string) => { if (!findings.some(f => f.code === code) && findings.length < 20) findings.push({ code, message }); };
  if (!pages.length || !files['index.html']) add('missing_home', 'The generated home page is missing.');
  if (!files['css/styles.css'] || !files['js/site.js']) add('missing_assets', 'A generated CSS or JavaScript file is missing.');
  for (const page of pages) {
    const html = files[page.file];
    if (typeof html !== 'string') { add('missing_page', 'A generated page is missing.'); continue; }
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
    for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const href = match[1];
      if (href.startsWith('#') && !ids.has(href.slice(1))) add('missing_anchor', 'An in-page navigation target is missing.');
      else if (/^[a-z-]+\.html$/.test(href) && !Object.prototype.hasOwnProperty.call(files, href)) add('missing_link', 'A local page link points to a missing file.');
    }
    if (!/<meta\s+name="viewport"/i.test(html)) add('missing_viewport', 'A page is missing viewport metadata.');
    if (!/<html\s+lang=/i.test(html)) add('missing_language', 'A page is missing a language attribute.');
    if (!/<title>[^<]+<\/title>/i.test(html)) add('missing_title', 'A page is missing a detectable document title.');
    if (!/<h1\b/i.test(html)) add('missing_heading', 'A page is missing a detectable main heading.');
    for (const image of html.matchAll(/<img\b[^>]*>/gi)) if (!/\balt\s*=\s*["']/i.test(image[0])) add('image_alt', 'An image lacks an alt attribute. Review all image descriptions.');
    for (const form of html.matchAll(/<form\b[^>]*>/gi)) {
      if (!/\bdata-demo-form\b/i.test(form[0])) add('form_review', 'A form was not recognized as a sample form and needs manual review.');
      else add('sample_forms', 'Sample forms need review and a separately approved live setup.');
    }
    if (/class="ph"/.test(html)) add('placeholders', 'Visible placeholders need owner review and replacement.');
    if (/Sample content:|Sample photo|Illustrative demo only/.test(html)) add('samples', 'Example content or sample images require owner review.');
  }
  if (Object.values(files).some(value => /fonts\.googleapis|images\.|pexels\.com|unsplash\.com/i.test(value))) add('external_assets', 'Some assets or links may depend on external providers. Check rights and availability.');
  const canonical = Object.keys(files).sort().map(name => [name, files[name]]);
  const fingerprint = createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
  return { supported: true, pages: pages.length, fingerprint, findings, limitations };
}
