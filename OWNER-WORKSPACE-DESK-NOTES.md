# Owner workspace desk — combined implementation and review notes

Base: main `92b282ca6dc86f4937c81ec97e2366f22c3bdb7e` (PR #25, all 30 earlier ZIP files verified). This batch adds a real **owner-only** workspace/request desk, with a new database migration for later review. It does NOT implement client accounts, invitations, a client-facing portal, actual multi-tenant app isolation, bookings, customer communication or automatic demo edits.

## Included functionality

- **Workspace Desk** appears in the navigation after code deployment. A single verified owner may create named industry workspaces and maintain internal change requests. A draft can be edited and submitted; a pending request can be explicitly approved or declined. Each mutation requires confirmation. The request's version must match the last loaded version; concurrent decisions/edits yield a conflict rather than silently overwriting. Approvals record an internal decision only: they DO NOT edit the demo, publish, send, book, charge or communicate with anyone.
- Each owner workspace has an industry-specific planning panel, counts of its loaded draft/pending/approved/declined requests and an event list. These are desk records, not real customer activity, bookings or business metrics. Workspaces are not linked to existing leads/demos automatically. There is no delete/archive interface in this batch. Lists are bounded (newest 100 workspaces, 200 requests, 100 events), and the UI marks truncated results; counts only reflect loaded requests. Refresh for current data; no database snapshot is held across the separate reads.
- A deterministic **local request-review helper** flags a few cues (brief wording, potential sensitive terms, certain promotional claims, image permissions or contact verification). It does not verify facts, detect all sensitive information, make decisions or replace the owner's review. It is not a new autonomous AI agent.
- New tables use RLS with no client policies and explicitly revoke direct anon/authenticated grants. Writes use service-role-only database functions, workspace IDs on each request, a composite workspace/request foreign key on event records, atomic mutation plus event insertion and revision-based compare-and-swap. An owner-gated existing API route uses the service role; the service role bypasses RLS, so the owner gate is essential. The event list is useful history but not a tamper-proof or independently attributable audit log.
- Creation uses a browser-generated operation ID so retries with the same payload and ID do not create duplicate records or events; conflicting reuse fails. The ID is kept only in the current page session until successful. If an operation's result is uncertain, refresh and inspect the list before retrying or clearing the form. Reloading/switching can lose the retry ID, and this is not exactly-once behavior under all failures.
- Draft descriptions are private owner records but are not designed for credentials, health information, payment details or other sensitive personal information. Do not store them here. The local cue checker is not a reliable data-loss-prevention system.

## Database prerequisite — read before upload or SQL

`supabase/migrations/011_owner_workspace_desk.sql` is a **new**, additive, transactional migration. The app needs those tables/functions before Workspace Desk can save records; without them, it reports that setup is not installed. Deploying code alone does not apply this SQL in an ordinary Vercel deployment. Check your own repository automation/CI to ensure it does not auto-apply migrations before uploading.

The migration creates new objects; it does not alter old tables, old demo policies or the already-successful production SQL. It deliberately fails if its objects already exist rather than silently reusing an unknown schema. Do **not** rerun migration 010 or the previously successful guarded SQL. The migration has been tested only on an isolated local synthetic PostgreSQL cluster, not your Supabase project.

**Before any production use:** review the SQL and its privileges; back up and verify restoration; test the migration and workflow on a separate disposable/test project with synthetic data, using its own credentials and no real sends. Review conflicts, performance, effective grants, rollback and recovery. Only after that and a separate explicit decision should a production database change be considered. The assistant has not run or authorized any production migration. Never use a real project as a disposable test fixture or delete/pause existing projects.

A simple rollback cannot safely discard workspaces once real records exist: first decide whether/how to preserve those records, take and verify a backup, disable code access, then review a tailored rollback on a disposable project. No automatic destructive rollback is supplied.

## Security boundary

No client access is enabled. Anyone with access to existing owner service-role APIs may reach data outside this new desk, and service role bypasses RLS. Do not expand `API_ALLOWED_EMAILS`, invite clients, expose these records as a portal or claim tenant safety. The older authenticated demo policy and existing APIs remain outside this batch. Real multi-tenant onboarding still requires membership and role lifecycle, operation-by-operation authorization, server and database enforcement, data migration/ownership, files/Storage/realtime/export isolation, revocation and adversarial two-tenant tests on a real isolated Supabase environment. This owner-only desk is useful now but not that system.

## Validation performed

- 50 offline `*.test.mjs` suites passed; five integration suites were separate/excluded from that count. The **new** owner-desk integration passed against disposable PostgreSQL 17/PostgREST, including isolated workspace scope, unauthorized mock identities, confirmations, stale revisions, same-ID retries, conflicting reuse and concurrent approve-versus-decline (one winner). The four earlier PostgREST suites passed in the preceding batch, but were not rerun in this batch's separate database fixture.
- Local SQL tests verified RLS enabled/no client policies, denied anon/authenticated table operations and RPC execution, service-role rights, and transaction rollback when a simulated event write fails. Tested reapplication failure on the disposable cluster; no production DB was touched. Mocked auth is not proof of real Supabase identity or production grants.
- Synthetic component Chromium at 320, 375, 768 and 1280 exercised creation, cancel confirmation, draft edit, submit, approval, safe rendering and no external browser requests. This is not a full accessibility audit, a real-device check or proof of production functionality.
- Targeted strict TypeScript on `api/lib/_owner-desk.ts`, full-App esbuild bundling and `git diff --check` passed. Whole-client TypeScript retains exactly the same 17 baseline diagnostics as before. Local full Vite production build was not verified; Vercel build/preview is required.

## Full progress map

1. Owner export/privacy — merged; broader live-security review remains.
2. Industry sample journeys — merged; simulations only.
3. Website review/comparison — merged; limited extraction.
4. Research/provenance — merged; no guarantee of facts or rights.
5. Industry design — merged; real-device/live checks outstanding.
6. Simulated journeys — merged; no real bookings or orders.
7. Quality checks — partial; no comprehensive fact, accessibility, rights or security audit.
8. Owner corrections and approvals — partial; confirmed demo editing and checklist already merged, plus internal request decision history here. Decision does not apply/publish content; durable attribution and stronger workflows remain.
9. Workspace isolation — owner-only persisted desk added subject to migration, **client isolation not complete**.
10. Industry dashboards — owner lead insights merged and owner desk counters here; no live operational client dashboard.
11. Agents — two Master specialist runners; reporting/content manual helpers. More free-phase agent and provider work remains.
12. Approvals, logging and recovery — improved here for desk records only; broader durable audit, backup/recovery and transaction safety remain. Invoice deletion preflight is still nontransactional.
13. Integrations — no new external integration; require separate authorization and testing.
14. Quotes/invoices/subscriptions — incomplete; existing estimates are not approved quotes or verified payments.
15. Launch/security/operations — remaining. Finish feasible free-phase work and prove client safety before describing the app as client-ready, then UI polish and fuller accessibility/responsive testing. Essential security/usability checks continue throughout.

## Upload and verification

1. Ensure main is `92b282ca6dc86f4937c81ec97e2366f22c3bdb7e` or review changes since then. Create a branch, for example `owner-workspace-desk`, from main.
2. Extract the ZIP and upload every file to its **exact path**, including `supabase/migrations/011_owner_workspace_desk.sql`, tests and notes. Do not upload `node_modules` or a wrapping folder. Review CI to avoid automatic migration application.
3. Open a PR and check its Vercel build/preview. Without the new migration, Workspace Desk intentionally reports setup unavailable. Merging code is not authorization to run production SQL, and no SQL should be run merely to test production. After a separate isolated test and review, discuss the intended production change explicitly.
4. When merged, tell the assistant. It must compare all ZIP paths byte-for-byte with merged main and report GitHub/Vercel status. A successful build does not prove database setup, live functionality, real-client safety or accessibility.
