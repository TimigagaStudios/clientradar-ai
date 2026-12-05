// Owner attestations are private, versioned and bound to the exact review.
// They document what the owner says was inspected, not verification or approval.
import { createHash } from 'node:crypto';
import { MANUAL_DEMO_REVIEW_CHECKS, MANUAL_DEMO_REVIEW_VERSION } from '../../shared/manual-demo-review.js';
import { demoFingerprint } from './_demo-qa.js';
import { evidenceDemoStatus } from './_qa-demo-agent.js';

type Row = Record<string, unknown>;
const obj = (x: unknown): Row => x && typeof x === 'object' && !Array.isArray(x) ? x as Row : {};
const canonical = (x: unknown): unknown => Array.isArray(x) ? x.map(canonical) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(obj(x)).sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0).map(([k,v]) => [k,canonical(v)])) : x;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ids = MANUAL_DEMO_REVIEW_CHECKS.map(item => item.id);
export type ManualStatus = { status: 'unavailable' | 'missing' | 'stale' | 'current'; token: string | null; reviewedAt: string | null; clearBinding: string | null; clearReviewedAt: string | null };
export function validManualChecks(value: unknown): value is string[] {
  return Array.isArray(value) && value.length === ids.length && value.every(item => typeof item === 'string' && ids.includes(item as typeof ids[number])) && new Set(value).size === ids.length;
}
export function manualReviewState(jobId: unknown, input: unknown, lead: unknown, now = new Date(), qualityStatus?: ReturnType<typeof evidenceDemoStatus>): ManualStatus {
  const qa = obj(obj(input).qa); const prior = obj(qa.manualReview);
  const clearBinding = typeof prior.binding === 'string' && /^[a-f0-9]{64}$/.test(prior.binding) && typeof prior.reviewedAt === 'string' ? prior.binding : null;
  const clearReviewedAt = clearBinding && typeof prior.reviewedAt === 'string' ? prior.reviewedAt : null;
  const extra = { clearBinding, clearReviewedAt };
  const unavailable: ManualStatus = { status: 'unavailable', token: null, reviewedAt: null, ...extra };
  if (typeof jobId !== 'string' || !uuid.test(jobId)) return unavailable;
  const owners = (process.env.API_ALLOWED_EMAILS || '').split(',').map(email => email.trim().toLowerCase()).filter(Boolean);
  if (process.env.API_AUTH_DISABLED === 'true' || owners.length !== 1) return unavailable;
  if ((qualityStatus || evidenceDemoStatus(input, lead, now)) !== 'checked' || obj(qa.artifact).status !== 'inspected') return unavailable;
  const { manualReview: saved, ...review } = qa;
  const leadRow = obj(lead);
  const leadSnapshot = Object.fromEntries(['id', 'business_name', 'email', 'phone', 'website', 'city', 'category', 'instagram'].map(key => [key, typeof leadRow[key] === 'string' ? (leadRow[key] as string).trim() : '']));
  const token = createHash('sha256').update(JSON.stringify(canonical({ version: MANUAL_DEMO_REVIEW_VERSION, jobId: jobId.toLowerCase(), owner: createHash('sha256').update(owners[0]).digest('hex'), demo: demoFingerprint(input), leadSnapshot, review }))).digest('hex');
  if (saved == null) return { status: 'missing', token, reviewedAt: null, ...extra };
  const record = obj(saved); const at = typeof record.reviewedAt === 'string' ? Date.parse(record.reviewedAt) : NaN;
  const qaAt = typeof qa.checkedAt === 'string' ? Date.parse(qa.checkedAt) : NaN;
  if (record.version !== MANUAL_DEMO_REVIEW_VERSION || record.binding !== token || !validManualChecks(record.checks) || !Number.isFinite(at) || !Number.isFinite(qaAt) || at < qaAt || at > now.getTime()) return { status: 'stale', token, reviewedAt: null, ...extra };
  return { status: 'current', token, reviewedAt: record.reviewedAt as string, ...extra };
}
export function saveManualReview(input: unknown, binding: string, now = new Date()): Row {
  const content = obj(input), qa = obj(content.qa);
  return { ...content, qa: { ...qa, manualReview: { version: MANUAL_DEMO_REVIEW_VERSION, binding, reviewedAt: now.toISOString(), checks: ids } } };
}
export function clearManualReview(input: unknown): Row {
  const content = obj(input); const { manualReview: _removed, ...qa } = obj(content.qa);
  return { ...content, qa };
}
