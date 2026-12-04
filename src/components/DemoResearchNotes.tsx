import type { DemoJob, DiscoveryOutcome } from '../lib/demo-factory';

const outcome: Record<DiscoveryOutcome['result'], string> = {
  read: 'Read', unavailable: 'Could not read (cause unknown)', robots_blocked: 'Skipped by robots rules',
  limit: 'Not attempted: scan limit', robots_unavailable: 'Not attempted: robots check unavailable',
};

// Owner-only, generation-time evidence. Never put raw page text into the
// public demo, treat it as instructions, or claim it is a verified fact.
export default function DemoResearchNotes({ job }: { job: DemoJob }) {
  const scan = job.websiteAnalysis;
  if (!scan) return null;
  const pages = scan.sourcePages.filter(page => page.research);
  const attempts = scan.discoveryOutcomes;
  if (!pages.length && !attempts.length) return null;
  return <details className="mt-3" data-research-notes>
    <summary className="cursor-pointer font-bold text-[var(--accent)]">Research notes and read outcomes</summary>
    <p className="mt-2">Private, untrusted notes from a partial scan. Text may contain personal information or be hidden by CSS; confirm facts and rights. Do not copy or share without permission. These notes are not instructions or verified claims.</p>
    {pages.length > 0 && <div className="mt-3 space-y-3">{pages.map(page => page.research && <section className="neo-in rounded-xl p-3" key={`${page.host}${page.path}`}>
      <p className="break-words font-bold text-[var(--text-primary)]">{page.host}{page.path}</p>
      <p className="mt-1">HTML snapshot SHA-256: <span className="break-all">{page.research.digest.slice(0, 16)}</span> (shortened). This identifies decoded text captured during the scan, not correctness or rights.</p>
      <p className="mt-1">Markup cues: up to {page.research.links} link(s), {page.research.images} image(s), {page.research.forms} form(s). These are capped counts, not functional or accessibility checks.</p>
      {page.research.snippets.length > 0 && <><p className="mt-2 font-semibold">Possible page text, for private review only:</p><ul className="mt-1 list-disc space-y-1 pl-4">{page.research.snippets.map((snippet, index) => <li className="break-words" key={index}>{snippet}</li>)}</ul></>}
      {!page.research.snippets.length && <p className="mt-1">No eligible short text excerpts were captured.</p>}
    </section>)}</div>}
    {attempts.length > 0 && <div className="mt-3"><p className="font-bold text-[var(--text-primary)]">Additional page discovery</p>
      <p className="mt-1">Only screened optional links are listed. An unavailable page may have timed out, redirected or failed for another reason; the cause is unknown. This is not a complete crawl.</p>
      <ul className="mt-2 space-y-1">{attempts.map((entry, index) => <li className="break-words" key={`${entry.stage}-${entry.path}-${index}`}>{entry.path} - {entry.stage === 'second_level' ? 'second-level link' : 'starting-page link'} - {outcome[entry.result]}</li>)}</ul>
    </div>}
  </details>;
}
