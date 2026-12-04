import { hasDesign, sitePages } from '../lib/demoSite';
import type { DemoJob } from '../lib/demo-factory';

// Compares limited scan cues with generated structure. It does not infer facts,
// judge visual quality, copy the source site, or update QA/readiness.
export default function DemoWebsiteComparison({ job }: { job: DemoJob }) {
  const scan = job.websiteAnalysis;
  if (!scan) return null;
  const presentation = scan.presentation;
  const read = scan.linkedPages.filter(page => page.read).slice(0, 20);
  const links = scan.linkedPages.filter(page => !page.read).slice(0, 20);
  let demoPages: { key: string; label: string; file: string }[] = [];
  try { if (hasDesign(job.qaContent)) demoPages = sitePages(job.qaContent); } catch { /* Older or malformed content remains unclassified. */ }
  const design = job.qaContent?.design && typeof job.qaContent.design === 'object' ? job.qaContent.design as Record<string, unknown> : {};
  const palette = design.colors && typeof design.colors === 'object' ? design.colors as Record<string, unknown> : {};
  const demoColors = [palette.bg, palette.surface, palette.accent, palette.text].filter((value): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value));
  const paletteRows = (colors: string[]) => <div className="mt-1 flex flex-wrap gap-2">{colors.map((color, index) => <span className="inline-flex items-center gap-1" key={`${color}-${index}`}><span aria-hidden="true" style={{ backgroundColor: color, width: 15, height: 15, border: '1px solid #888', borderRadius: 4 }} />{color}</span>)}</div>;
  return <details className="mt-3 text-xs" data-website-comparison>
    <summary className="cursor-pointer font-bold text-[var(--accent)]">Compare site scan and demo</summary>
    <p className="mt-2 text-[var(--text-secondary)]">Private, limited generation-time snapshot. A detected page, color, font or heading is a cue - not a verified business fact or permission to reuse material. Review the actual site and demo.</p>
    <div className="mt-3 grid gap-3 md:grid-cols-2">
      <section className="neo-in rounded-xl p-3"><h4 className="font-bold text-[var(--text-primary)]">Site: what the scan found</h4>
        {scan.status !== 'partial' ? <p className="mt-2">{scan.status === 'not_provided' ? 'No address was provided; this does not prove no website exists.' : 'The supplied website could not be read.'}</p> : <>
          <p className="mt-2">Pages read: {scan.pagesRead.length}. Listed below are only classified links in this limited scan; some read pages may not appear.</p>
          {read.length > 0 && <ul className="mt-1 list-disc pl-4">{read.map(page => <li key={page.path} className="break-words">{page.label} - {page.path}</li>)}</ul>}
          {links.length > 0 && <p className="mt-2">Additional links found but not read: {links.length}.</p>}
          {presentation ? <div className="mt-2 space-y-1">
            {presentation.title && <p>Page title: {presentation.title}</p>}
            {presentation.description && <p>Page description: {presentation.description}</p>}
            <p>Viewport tag: {presentation.viewportDetected === true ? 'detected' : presentation.viewportDetected === false ? 'not detected in source HTML' : 'unknown'}; this does not prove mobile usability.</p>
            <p>Transport: {presentation.https === true ? 'HTTPS URL' : presentation.https === false ? 'HTTP URL' : 'unknown'}; this is not a security audit.</p>
            <p>Color impression: {presentation.darkDesign === true ? 'possibly dark' : presentation.darkDesign === false ? 'possibly light' : 'unknown'}; this is only an automated estimate.</p>
            {presentation.accent && <p>Possible accent: {presentation.accent}</p>}
            {presentation.platform && <p>Possible platform: {presentation.platform}</p>}
            {presentation.fonts.length > 0 && <p>Font cues: {presentation.fonts.join(', ')}</p>}
            {presentation.colors.length > 0 && <div><p>Color cues:</p>{paletteRows(presentation.colors)}</div>}
          </div> : <p className="mt-2">Presentation notes were not saved for this older scan.</p>}
        </>}
      </section>
      <section className="neo-in rounded-xl p-3"><h4 className="font-bold text-[var(--text-primary)]">Demo: what was generated</h4>
        {demoPages.length ? <><p className="mt-2">{demoPages.length} generated page(s):</p><ul className="mt-1 list-disc pl-4">{demoPages.map(page => <li key={page.key}>{page.label}</li>)}</ul></> : <p className="mt-2">The generated page list is unavailable for this older preview.</p>}
        {demoColors.length > 0 && <div className="mt-2"><p>Demo design colors:</p>{paletteRows(demoColors)}</div>}
        <p className="mt-2 text-[var(--text-secondary)]">Examples and missing details still require owner review. Differences are not automatically errors or improvements.</p>
      </section>
    </div>
  </details>;
}
