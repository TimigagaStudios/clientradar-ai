# Research and source provenance milestone

Based on main 92799a0c3ee1444099f2248c288ffaab4f079b72 after Website Review PR 19. Upload each path in this batch at its exact repository-relative location. No database migration, added paid API, or additional website requests are introduced.

## Private research notes

For newly generated shared-worker demos, already-read public HTML pages may now yield up to two short text excerpts each, capped markup counts for links, images and forms, and a SHA-256 digest of the bounded decoded HTML text. The digest distinguishes a captured text snapshot; it is not a hash of guaranteed original response bytes, a fact check, or proof of rights. The scan timestamp is the existing generation-time record. Old scans have no new research notes unless a new demo is generated.

Script, style, and obvious form blocks are excluded from excerpt selection. Text with obvious email, phone-like numbers, URLs or selected sensitive terms is filtered. This is conservative minimization, not a guarantee: page text can contain personal or confidential information and CSS-hidden content. Excerpts are private owner-review data, never intentionally sent to the AI model or included in the public demo API or export. Review facts and permissions independently; do not automatically copy or share source text. Existing homepage title/description and other profile fields can still be supplied to the configured AI provider as before.

The private research view also lists screened optional discovery links with outcomes: read, unavailable (cause unknown), blocked by robots, scan limit, or robots check unavailable. The list is bounded and does not include all links or every request. Main, legacy about/contact, stylesheet and redirect failures are not itemized. A robots rule is not authorization to access or reuse a website. The scanner remains partial, bounded, non-JavaScript and does not guarantee it found all meaningful pages.

Owner API endpoints enforce the existing owner guard and public demo output uses an allowlist. That does not establish live Supabase grants, RLS or tenant isolation; verify database privileges and prevent untrusted users from accessing stored JSON directly. The earlier production migration revoked demo_jobs SELECT from public, anon and authenticated at the time it was run, but live drift has not been checked in this batch. No permission change is applied here.

## Verification and safety

Synthetic tests cover bounded extraction, filtering, hash behavior, page outcomes, public field boundaries, legacy data, worker prompts and safety of mocked website transport. Headless browser checks use synthetic owner UI, not physical devices or production data. The phase does not claim to verify website claims, image rights, form behavior or business availability. Current quality and email/send approval semantics remain unchanged. Verify the Vercel preview build before merge; the previous local full build was killed and has not been rerun. Two database integration suites require a disposable local fixture and are not run against production.
