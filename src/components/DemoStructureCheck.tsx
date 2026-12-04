import { useState } from 'react';

type Report = { supported: boolean; pages: number; fingerprint: string | null; findings: { code: string; message: string }[]; limitations: string[] };

// Owner-only server inspection. It does not change existing review or send approval.
export default function DemoStructureCheck({ jobId }: { jobId: string }) {
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async () => {
    if (busy) return;
    setBusy(true); setError(''); setReport(null);
    try {
      const response = await fetch(`/api/demo-jobs?action=structure-check&jobId=${encodeURIComponent(jobId)}`, { cache: 'no-store' });
      const body = await response.json();
      if (!response.ok || !body?.success || !body.data || !Array.isArray(body.data.findings) || !Array.isArray(body.data.limitations)) throw new Error(body?.error || 'Could not inspect generated files.');
      setReport(body.data);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not inspect generated files.'); }
    finally { setBusy(false); }
  };
  return <div className="mt-3 border-t border-[var(--border)] pt-3 text-xs" data-structure-check>
    <button type="button" disabled={busy} onClick={() => void run()} className="font-bold text-[var(--accent)]">{busy ? 'Inspecting files...' : 'Inspect generated file structure'}</button>
    <p className="mt-1 text-[var(--text-secondary)]">Optional, limited static check. It does not approve this demo.</p>
    {error && <p role="alert" className="mt-2 text-red-500">{error}</p>}
    {report && <div className="mt-2"><p>{report.supported ? `${report.pages} generated page(s) inspected.` : 'This demo uses the older preview.'}</p>
      {report.fingerprint && <p className="mt-1 text-[var(--text-secondary)]">File snapshot: {report.fingerprint.slice(0, 12)}. Run again after changes; this result is not saved.</p>}
      {report.findings.length ? <ul className="mt-1 list-disc pl-5">{report.findings.map((item, index) => <li key={`${item.code}-${index}`}>{item.message}</li>)}</ul> : <p className="mt-1">No issues found in these limited file checks.</p>}
      {report.limitations.map((item, index) => <p className="mt-1 text-[var(--text-secondary)]" key={index}>{item}</p>)}
    </div>}
  </div>;
}
