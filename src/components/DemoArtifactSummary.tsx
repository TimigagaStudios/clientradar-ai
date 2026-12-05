type Artifact = { status?: string; fingerprint?: string | null; pages?: number } | null | undefined;

// Owner-only review metadata. A file fingerprint is not an approval or audit.
export default function DemoArtifactSummary({ artifact }: { artifact: Artifact }) {
  if (!artifact) return null;
  if (artifact.status === 'legacy') return <p className="mt-1 text-xs text-yellow-500" data-artifact-summary>Older preview: generated-file inspection is unavailable. Review the preview manually.</p>;
  if (artifact.status !== 'inspected' || typeof artifact.fingerprint !== 'string') return <p className="mt-1 text-xs text-red-500" data-artifact-summary>Generated-file inspection is unavailable. Recheck before relying on this review.</p>;
  return <p className="mt-1 text-xs text-[var(--text-secondary)] break-words" data-artifact-summary>Limited static file snapshot: {typeof artifact.pages === 'number' ? artifact.pages : 0} page(s), {artifact.fingerprint.slice(0, 12)}. This is not approval or a browser audit.</p>;
}
