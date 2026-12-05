// An on-demand, non-authoritative static inspection of generated files.
// It never runs a browser, follows links, sends data or changes QA status.
import { createHash } from 'node:crypto';
import { buildDemoSite, hasDesign, sitePages } from '../../shared/demo-site.js';
import { SAMPLE_PLANNER_VERSION, samplePlanner } from '../../shared/sample-planner.js';

type Finding = { code: string; message: string };
const obj = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
// This only compares explicitly saved solid palette values. Overlays, actual
// computed styles, text sizes and rendered elements require a real audit.
function paletteContrastConcern(content: unknown): boolean {
  const colors = obj(obj(obj(content).design).colors);
  const hex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  const luminance = (color: string) => {
    const channels = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
  };
  return ['text', 'muted'].some(fg => ['bg', 'surface', 'alt'].some(bg => {
    const a = colors[fg], b = colors[bg];
    if (!hex(a) || !hex(b)) return false;
    const x = luminance(a), y = luminance(b);
    return (Math.max(x,y) + .05) / (Math.min(x,y) + .05) < 4.5;
  }));
}
export function inspectDemoStructure(content: unknown): { supported: boolean; pages: number; fingerprint: string | null; findings: Finding[]; limitations: string[] } {
  const limitations = ['This is a basic text inspection, not a browser, complete HTML parser, accessibility audit, or responsive layout test.', 'It does not verify business facts, image rights, live links, form behavior, security or legal compliance.', 'Palette comparison covers only some explicitly saved solid colours, not actual rendered contrast.', 'Passing these limited checks does not mean the demo is ready to share or publish.'];
  if (!hasDesign(content)) return { supported: false, pages: 0, fingerprint: null, findings: [{ code: 'legacy', message: 'Legacy demos do not use the static website renderer.' }], limitations };
  const files = buildDemoSite(content); const pages = sitePages(content);
  const findings: Finding[] = [];
  const add = (code: string, message: string) => { if (!findings.some(f => f.code === code) && findings.length < 20) findings.push({ code, message }); };
  let foundPlanner = false;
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
    const planner = html.match(/<div class="card p6-planner"[^>]*>[\s\S]*?<\/fieldset>/i)?.[0];
    if (planner) {
      foundPlanner = true;
      add('sample_journey', 'The journey is a sample only; it does not establish real booking, orders or other integrations.');
      if (!/<fieldset\s+disabled\b[^>]*\bdata-p6-controls\b/i.test(planner)) add('sample_controls', 'Sample planner controls were not detected as disabled before JavaScript. Inspect before sharing.');
      if (/<(?:form|textarea)\b|<input\b[^>]*(?:type=["'](?:email|tel|text)["']|name=["'](?:name|email|phone|message)["'])/i.test(planner)) add('sample_personal_input', 'The sample planner may contain an unexpected personal-information field or form. Inspect manually.');
    }
    if (/class="ph"/.test(html)) add('placeholders', 'Visible placeholders need owner review and replacement.');
    if (/Sample content:|Sample photo|Illustrative demo only/.test(html)) add('samples', 'Example content or sample images require owner review.');
  }
  const source = obj(content); const show = obj(source.showcase);
  if (source.samplePlanner === SAMPLE_PLANNER_VERSION && (!samplePlanner(source.experience, show.kind, source.styleLevel, source.samplePlanner) || !foundPlanner)) add('sample_journey_missing', 'The selected sample journey is unavailable. Check its industry, tier and example content.');
  if (paletteContrastConcern(content)) add('palette_contrast', 'Some saved text and background colours may have low contrast. Check actual rendered text and controls manually.');
  if (Object.values(files).some(value => /fonts\.googleapis|images\.|pexels\.com|unsplash\.com/i.test(value))) add('external_assets', 'Some assets or links may depend on external providers. Check rights and availability.');
  const canonical = Object.keys(files).sort().map(name => [name, files[name]]);
  const fingerprint = createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
  return { supported: true, pages: pages.length, fingerprint, findings, limitations };
}
