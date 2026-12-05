import { useEffect, useState } from 'react';
import { MANUAL_DEMO_REVIEW_CHECKS } from '../../shared/manual-demo-review';

type Review = { status: 'unavailable' | 'missing' | 'stale' | 'current'; token: string | null; reviewedAt: string | null; clearBinding: string | null; clearReviewedAt: string | null };

// Six explicit human attestations, bound to the loaded server review. This is
// not a publish/send approval, automated verification or accessibility audit.
export default function DemoManualReview({ jobId, review, onSaved }: { jobId: string; review: Review; onSaved: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [binding, setBinding] = useState('');
  const [checks, setChecks] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (open && (!review.token || review.token !== binding)) { setOpen(false); setChecks([]); setError('The review snapshot changed. Open the checklist again after checking the demo.'); }
  }, [review.token, binding, open]);
  const begin = () => { if (!review.token) return; setBinding(review.token); setChecks([]); setError(''); setOpen(true); };
  const send = async (action: 'qa-manual-review' | 'qa-manual-clear') => {
    const token = action === 'qa-manual-review' ? binding : review.clearBinding;
    if (!token || (action === 'qa-manual-review' && checks.length !== MANUAL_DEMO_REVIEW_CHECKS.length)) return;
    if (!window.confirm(action === 'qa-manual-review' ? 'Record that you personally reviewed these areas for this snapshot? This does not approve sharing or send anything.' : 'Remove this owner checklist record? Nothing will be sent.')) return;
    setBusy(true); setError(''); let saved = false;
    try {
      const response = await fetch('/api/demo-jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, jobId, binding: token, checks, reviewedAt: review.clearReviewedAt, confirm: true }) });
      const data = await response.json();
      if (!response.ok || !data?.success) throw new Error(data?.error || 'Could not update the checklist.');
      saved = true; setOpen(false); setChecks([]); await onSaved();
    } catch (reason) { setError(saved ? 'Saved, but the page could not refresh. Reload before continuing.' : reason instanceof Error ? reason.message : 'Could not update the checklist.'); }
    finally { setBusy(false); }
  };
  return <div className="mt-3 border-t border-[var(--border)] pt-3 text-xs" data-manual-review>
    <p className="font-bold">Owner review checklist: {review.status === 'current' ? 'recorded for this snapshot' : review.status === 'stale' ? 'needs review again' : review.status === 'missing' ? 'not recorded' : 'unavailable'}</p>
    <p className="mt-1 text-[var(--text-secondary)]">This records your own inspection, including unresolved items. It does not verify facts or rights, approve publishing, or send anything. Existing warnings still apply.</p>
    {review.status === 'unavailable' && <p className="mt-1 text-yellow-500">Recheck a generated static demo first. Older previews without an inspectable export cannot use this checklist.</p>}
    {review.status === 'current' && review.reviewedAt && <p className="mt-1 text-[var(--text-secondary)]">Recorded: <time dateTime={review.reviewedAt}>{review.reviewedAt} UTC</time>. This last-loaded status may have changed; reload before relying on it.</p>}
    {error && <p role="alert" className="mt-2 text-red-500 break-words">{error}</p>}
    {!open && (review.token || (review.clearBinding && review.clearReviewedAt)) && <div className="mt-2 flex flex-wrap gap-2">{review.token && <button type="button" className="btn-neumorph px-3 py-2 font-bold" disabled={busy} onClick={begin}>Review checklist</button>}{review.clearBinding && review.clearReviewedAt && <button type="button" className="btn-neumorph px-3 py-2" disabled={busy} onClick={() => void send('qa-manual-clear')}>Clear record</button>}</div>}
    {open && <div className="mt-2 space-y-2"><p>Only select each statement after personally reviewing it. Check the preview and exported files where applicable.</p><fieldset disabled={busy} className="space-y-2"><legend className="font-bold">Areas reviewed</legend>{MANUAL_DEMO_REVIEW_CHECKS.map(item => <label key={item.id} className="flex items-start gap-2"><input type="checkbox" checked={checks.includes(item.id)} onChange={event => setChecks(previous => event.target.checked ? [...previous, item.id] : previous.filter(id => id !== item.id))} /><span>{item.label}</span></label>)}</fieldset><div className="flex flex-wrap gap-2"><button type="button" disabled={busy || checks.length !== MANUAL_DEMO_REVIEW_CHECKS.length} onClick={() => void send('qa-manual-review')} className="btn-neumorph px-3 py-2 font-bold disabled:opacity-50">{busy ? 'Saving...' : 'Record my review'}</button><button type="button" disabled={busy} onClick={() => { setOpen(false); setChecks([]); }} className="btn-neumorph px-3 py-2">Cancel</button></div></div>}
  </div>;
}
