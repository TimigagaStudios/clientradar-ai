# Phase 7b: owner inspection checklist

Based on merged main `6c92454db92872dd61f562fad08b9418d753199d`. This ZIP is source to upload, not a deployment or a complete quality/approval gate.

## What this adds

A private owner checklist records six explicit assertions: review of identity/contact, claims and samples, imagery/rights, narrow and wide layout/navigation, simulated interactions/privacy, and basic legibility/keyboard use. The owner may note unresolved issues; the checklist **does not certify** that facts or rights were verified, that accessibility is complete, or that the demo is approved to publish or send. It does not clear automated warnings or send anything.

A current checklist binds to the demo ID, normalized single configured owner email hash, content fingerprint, saved quality review/artifact snapshot, and selected lead fields (ID, name, email, phone, website, city, category and Instagram). It becomes stale or unavailable on relevant changes, recheck, older/no-export previews, expired/failed evidence or owner configuration change. Other lead fields, external website/image changes, browser cache, deployed code and physical accessibility are not comprehensively tracked. The owner must recheck and personally review again where appropriate. Rechecking removes the prior checklist. A recorded checklist can be cleared, including when stale or the job is no longer ready.

Only the authenticated verified single owner can save or clear the record; API authentication cannot be disabled for these actions. The endpoint requires explicit confirmation, all six exact checklist IDs and a matching current snapshot for saving. The database write compares the previously read content/status to prevent overwriting a concurrent demo edit. Owner identity is represented by the configured email hash, not a durable per-person audit trail. A changing lead or deploy is not locked atomically with the write; the record may become stale immediately and subsequent freshness checks are needed. Existing DB access/RLS controls still require independent verification.

For linked demos in the existing outreach quality review, absence of a current checklist adds a warning. A current checklist does not remove existing warnings, bypass the owner's QA override, or replace separate send confirmation. Manual share links, exports and public preview remain outside a new hard gate. Public demo responses exclude the private checklist. No database migration or new paid service is included.

## Checks and limitations

- 41 fixture-free offline suites passed, including mocked auth/handler, six required statements, snapshot binding, owner changes, relevant lead changes, old/stale/legacy, malformed inputs, public privacy, revoke, recheck, and compare-and-swap concurrency. The two PostgREST integration suites were not run because an isolated fixture was unavailable. No real email or database was used.
- Strict targeted TypeScript for changed server/shared paths passed; whole-client TypeScript retained the same 17 normalized baseline diagnostics. Selected frontend esbuild bundles and `git diff --check` passed. The broader `api/team.ts` strict check had two pre-existing `_followup.ts` implicit-any errors in the prior phase.
- Synthetic Chromium exercised the actual component at 320/375/768/1280 using mocked requests, including incomplete statements, cancellation, save, clear, changed snapshot and a server conflict. No real device, live deployment, real database/RLS, full accessibility audit or external provider was verified.
- No local full Vite production build was completed; earlier attempts were killed. A successful Vercel branch build is required. This feature documents owner assertions; it cannot determine whether the owner performed the inspections or whether the demo is correct, safe or ready.

Optional local browser fixture: install Playwright without saving it (`npm install --no-save playwright`), install its browser (`npx playwright install chromium`, plus OS dependencies if needed), then run `node tests/manual-demo-review-browser-check.mjs`. This is not a deployed dependency.

## Upload and review

Create a branch from the stated main and upload all ZIP files at their exact paths; open a pull request and wait for the Vercel build. On a safe test demo, recheck, open the checklist, cancel once, and confirm no record is saved; then record only statements you actually inspected, test clearing it, and verify no communications were sent. Compare a stale demo and an older preview. Do not send a real email merely to test. Verify all ZIP paths against merged main after upload.
