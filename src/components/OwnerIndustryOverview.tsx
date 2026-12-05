import { useState } from 'react';

type Overview = { lead:{name:string;category:string;city:string}; industry:string; areas:{name:string;status:string}[]; showcaseItems:number; showcaseIsSample:boolean; quality:{status:string;ownerReview:string;issueCount:number|null} };

// This view is for the owner only. It does not create a workspace or connect business systems.
export default function OwnerIndustryOverview({jobId}:{jobId:string}) {
  const [data,setData] = useState<Overview|null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const load = async () => {
    if(busy) return;
    setBusy(true); setError(''); setData(null);
    try {
      const response = await fetch(`/api/demo-jobs?action=owner-workspace&jobId=${encodeURIComponent(jobId)}`,{cache:'no-store'});
      const json = await response.json();
      if(!response.ok || !json?.success || !json.data || !Array.isArray(json.data.areas)) throw new Error(json?.error || 'Could not load this overview.');
      setData(json.data);
    } catch(e) { setError(e instanceof Error ? e.message : 'Could not load this overview.'); }
    finally { setBusy(false); }
  };
  return <section className="mt-3 border-t border-[var(--border)] pt-3 text-xs" aria-label="Owner industry overview">
    <h4 className="font-bold text-[var(--text-primary)]">Owner industry overview</h4>
    <p className="mt-1 text-[var(--text-secondary)]">Planning view for this demo only, not a client workspace. No bookings, orders, customer records or integrations are connected.</p>
    <button type="button" onClick={() => void load()} disabled={busy} className="mt-2 font-bold text-[var(--accent)] disabled:opacity-50">{busy ? 'Loading...' : data ? 'Refresh overview' : 'Load overview'}</button>
    {error && <p role="alert" className="mt-2 text-red-500">{error}</p>}
    {data && <div className="mt-2 space-y-2">
      <p className="break-words"><strong>{data.lead.name}</strong>{data.lead.city ? ` · ${data.lead.city}` : ''} · {data.industry}</p>
      <p>Industry is based on this demo’s selected sample experience, not verified business operations. Confirm the category and suitability.</p>
      <p>Showcase entries with a title and detail: {data.showcaseItems}. {data.showcaseIsSample ? 'The showcase is marked as sample content, not confirmed offerings.' : 'No sample label is recorded here; this does not verify the offerings.'}</p>
      <ul className="grid gap-2 sm:grid-cols-3">{data.areas.map(area => <li className="neo-in rounded-lg p-2" key={area.name}><strong>{area.name}</strong><br />{area.status}</li>)}</ul>
      <p>Quality check: {data.quality.status}{data.quality.issueCount !== null ? ` · ${data.quality.issueCount} possible issue(s)` : ''}. Owner checklist: {data.quality.ownerReview}.</p>
      <p className="text-[var(--text-secondary)]">Snapshot from when loaded; refresh after changes. These indicators are not approval to share and do not verify accuracy, rights or client readiness.</p>
    </div>}
  </section>;
}
