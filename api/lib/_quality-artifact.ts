// Private static artifact snapshot. Hashes the same allowlisted output used by
// export; no website fetch, browser run, approval or business verification.
import { createHash } from 'node:crypto';
import { publicDemo } from './_public-demo.js';
import { inspectDemoStructure } from './_demo-structure.js';

const VERSION = 1;
type Artifact = { version: number; status: 'inspected' | 'legacy' | 'error'; pages: number; fingerprint: string | null; findings: { code: string; message: string }[]; signature: string };
export function qualityArtifact(content: unknown): Artifact {
  try {
    const report = inspectDemoStructure(publicDemo(content));
    const data = { version: VERSION, status: report.supported ? 'inspected' as const : 'legacy' as const, pages: report.pages, fingerprint: report.fingerprint, findings: report.findings, limitations: report.limitations };
    return { version: data.version, status: data.status, pages: data.pages, fingerprint: data.fingerprint, findings: data.findings, signature: createHash('sha256').update(JSON.stringify(data)).digest('hex') };
  } catch {
    // Do not leak the exception or treat failed generation as a pass.
    return { version: VERSION, status: 'error', pages: 0, fingerprint: null, findings: [], signature: `error-v${VERSION}` };
  }
}
