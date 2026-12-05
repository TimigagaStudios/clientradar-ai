# Combined owner, industry and workspace foundation batch

Base: verified main `507ce790238980bfee4f0ffc692aab14e36fa224` (PR #24). This package replaces the smaller draft `clientradar-phase8-10-owner-overview.zip`; **do not upload both**. It contains actual owner workflows plus tests, but **does not complete Phases 8–10 or make the platform safe for client accounts**. No database migration or production SQL is included. The only new SQL is a DISPOSABLE TEST FIXTURE, deliberately disconnected from the app.

## What works after upload and successful deployment (subject to real-environment verification)

### 1. Owner-controlled demo text editing
From Demos, open a ready demo's quality details. Once its QA review is current, the owner can choose supported text fields—not just fields already flagged by QA—type exact wording, and explicitly confirm saving. Supported existing item text includes hero, about, closing, service/FAQ/section and showcase fields and contact fields. Sample labels stay in place. The server requires a verified single allowed owner, authentication enabled, confirmation, a current review fingerprint and an allowlisted field. It reruns the existing quality check, invalidates the manual checklist, and uses a compare-and-swap on the saved demo to reject a competing content edit. Unsupported paths, old review snapshots and overly long text are rejected. Existing issue-specific correction behavior is retained.

**Important:** existing demo links are public-by-link. People holding a link may see a saved edit immediately. The editor is not a private staging environment or publication approval gate; it does not send a message. It does not validate business facts, rights, accuracy or suitability. The QA website check may attempt to read the saved business website during a legitimate recheck; no websites were contacted by the new tests. Lead changes are not transactionally locked through the whole check or through later sends. A recheck/checklist is not final approval to share.

### 2. Owner industry insights and reporting helper
A new Industry Insights page, also linked from the Team page, runs a deterministic on-demand report against saved lead data. Seven groups cover beauty, health, dining, property, retail, services and an unclassified fallback. Counts show saved pipeline statuses, demo-ready flags, missing usable contact formats and no website listed. A bounded list links to up to 20 saved leads per group, and suggestions are just planning prompts. The owner-only API returns selected display fields, not contact values; it uses private/no-store responses, paged reads, a 5,000-record cap and an explicit incomplete marker when more records exist. Concurrent changes can affect a report snapshot. A valid-looking contact format is not verified contact information, and no website listed is not proof that no website exists.

This **manual reporting helper** is available without an AI provider and is not an autonomous Master-dispatched agent; it creates no task history and changes/sends nothing. Category grouping uses simple English text rules and may be wrong. It does not provide actual client operations, bookings, orders, revenue or payments. Its endpoint requires the existing single verified owner configuration. Existing app-wide permissions must still be audited before adding other users.

### 3. Content starting points
Content Studio (navigation and Team link) generates four local editable starting points from a topic and optional audience. It uses simple templates with placeholders; the owner must supply and verify facts, images, permissions and final wording. It does not connect to any social account, save drafts, call an AI service or publish. Drafts disappear when the page is reloaded or left; copy the final text manually. Regenerating or clearing prompts before discarding existing drafts. This is a **manual local helper**, not an autonomous agent or completed social publishing integration.

### 4. Single-demo owner view
The previous draft's read-only owner view remains inside this combined package. It shows the selected demo's saved experience, sample-label state, QA/checklist snapshot and industry planning areas marked Not connected. It has an owner-only, no-store API, but is not a client workspace and does not connect real appointments, customer records or orders.

## Experimental client isolation: test fixture only
`tests/workspace-fixture/schema.sql` and `verify.sql` define an isolated experimental organization/membership/project/task model with RLS and a composite organization/project foreign key. On a fresh local PostgreSQL cluster, tests covered two organizations, an admin, a read-only viewer, anonymous/missing identity, membership revocation, forbidden membership escalation, cross-organization reads/writes and a mismatched project/task key. The fixture deliberately demonstrates that service-role bypasses RLS. Its identity source is a simulated local `auth.uid()`, not real Supabase authentication. It is a laboratory model; there is no app API, login, invite, migration or actual client workspace attached to it.

**Do not run this fixture or the previously successful guarded production SQL in Supabase or production.** Before onboarding any client, design and review real membership lifecycle, migration of legacy data, RLS and grants, server-side authorization for every operation and service-role path, signed file links, realtime, public demo behavior, backups, revocation and recovery. Perform end-to-end adversarial tests with separate client accounts, direct Supabase/Storage/API requests and concurrent operations on an isolated restored test project; review deployment and rollback separately. In particular the repository's older authenticated demo policy and existing service-role APIs are not demonstrated to be tenant-safe. A passing isolated model is not proof the application is isolated.

## Validation and limits

- 48 offline suites passed. Four separate suites passed with a **local disposable PostgreSQL 17/PostgREST fixture**, including prior simulated outreach/send-recovery paths, owner editor JSONB concurrency, and reporting. Mail provider calls were intercepted and simulated; no real emails or customer communications were sent. Authentication was mocked for integration handlers.
- The experimental two-organization SQL/RLS test passed in an isolated local cluster. This does not test production policies, all roles, Storage/realtime, application endpoint isolation or actual Supabase auth.
- Synthetic Chromium component checks at widths 320, 375, 768 and 1280 covered report display, safe text rendering, draft editing, editor confirmation, stale error and save. Network calls were mocked. This is not a complete browser, accessibility or physical-device audit.
- Targeted strict TypeScript (`api/demo-jobs.ts`, `_owner-workspace.ts`, `_industry-report.ts`), full App esbuild bundling and `git diff --check` passed. Full client TypeScript still reports the same 17 baseline diagnostics as Phase 7b, byte-for-byte. Whole-app Vite production build was not run locally; check Vercel. No live functional test or physical-device verification was performed.
- `tests/qa-agent-local-fixture.sql` was corrected to include fields required by newer QA and reporting. All associated fixture SQL is local test-only. A production SQL change was neither made nor requested.

## Progress map

1. Owner export/privacy — merged; broader live security validation remains.
2. Industry sample journeys — merged; simulations only.
3. Website review/comparison — merged; limited extraction.
4. Research/provenance — merged; source clues do not prove facts or rights.
5. Industry design — merged; more real-device and live checks needed.
6. Richer sample journeys — merged; no actual orders or bookings.
7. Quality checks — partial; no comprehensive fact, rights, accessibility or security audit.
8. Owner corrections/checklist — partial; this batch expands confirmed text editing. Public link is not gated and broader approval/audit needs work.
9. Client workspaces/isolation — experimental local RLS model only; **not implemented in the app or verified for real clients**.
10. Industry dashboards — owner lead insights and per-demo planning view added; actual client dashboards and operations remain.
11. Specialist agents — two Master specialist runners remain; reporting and content are now separate manual rule-based helpers, not autonomous/AI agents. Scheduling, true social publishing and many specialist capabilities remain.
12. Approvals, logging and recovery — partial. Invoice deletion preflight remains nontransactional; broader durable audit/recovery needed.
13. Real integrations — not enabled here; need specific approval, authorization and testing.
14. Quotes/invoices/subscriptions — incomplete; existing internal estimates are not approved quotes or verified payments.
15. Launch/security/operations — remaining. Complete free-phase functionality, agent/provider validation and client safety first, then UI polish and fuller accessibility/responsive testing; essential security and usability checks continue throughout.

## Upload and verify

1. Confirm main is still based on `507ce790238980bfee4f0ffc692aab14e36fa224`, or review differences if it has moved. Create a branch such as `combined-owner-industry-work` from current main.
2. Extract this ZIP. Upload **every file to its exact repository-relative path**, preserving nested folders and replacing matching files. Include tests and notes, but do not upload `node_modules` or an extra wrapping folder. Do not apply test SQL to any existing or production database.
3. Open a PR; inspect the changes and Vercel build/preview. Merge only when satisfied. No database changes or new paid service are needed for these owner helpers. Do not invite clients or change the owner allowlist.
4. Tell the assistant when merged. The assistant must compare every delivered path byte-for-byte to merged main and verify Vercel's status. A successful build does not prove live functionality, client isolation or complete readiness. No push or deployment has been done on your behalf.
