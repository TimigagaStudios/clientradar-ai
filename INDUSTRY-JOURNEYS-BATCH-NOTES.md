# Expanded sample industry journeys and review tools

Based on main 5c4e9b6cc48d57e0c369be8e1254e24a389e74c9 after Beauty Visit PR 17. Upload each changed or new path in the archive. No database migration, new provider, or paid service is added.

## New demo concepts

New shared-worker Ultra demos can show an additional industry-specific sample page: patient journey (health/dental), dining plan, property viewing plan, retail sample basket, or professional service project plan. The existing beauty visit remains. These are static design concepts with illustrative content, not complete specialist websites. Explicit supported template choices take priority over category matching; ambiguous or unsupported cases keep the existing generic renderer. Existing demos are not retroactively converted. Other tiers retain their existing page sets.

These journeys do not collect personal or health data, send requests, check availability or inventory, create bookings or orders, calculate prices, give clinical advice or take payments. Their values remain only in the current browser page. Example content is unverified. Contact telephone and email links elsewhere in a demo can open external apps. Future real forms, bookings, payments and integrations require separate configuration, authorization, security and review.

## Owner review and website notes

Owner-only Inspect generated file structure computes a current file snapshot fingerprint, checks a few static page/link/asset markers, and flags samples/placeholders. It is on demand, read-only and transient; it does not change generated state, existing quality review or send approvals. It cannot prove facts, image rights, production functionality, responsive appearance, accessibility, safety, or legal compliance. A full quality gate remains future work.

For new scans, private page evidence can include up to three extracted second-level headings per read page. This makes no additional requests and is not a complete crawler. Heading extraction may include CSS-hidden or untrusted text. These private notes are not sent to the model or intentionally included in the public demo API, and are not verified facts or permission to reuse material. Old scans have no headings until a new demo is generated.

## Checks and limits

Offline synthetic tests cover public field boundaries, real owner guard with mocked auth, export parity, category/tier matching, script behavior, legacy compatibility and scanner bounds. Headless Chromium tests use synthetic data at several widths and block outside requests. They do not prove physical phone behavior, real database RLS or live production results. Two isolated PostgREST integration tests require their disposable local fixture and are not run against production. Full Vite build must be verified in a Vercel preview before merging; existing client TypeScript baseline diagnostics remain. Actual deployed function count and database security are not verified by source-file count.

The owner export remains a static concept with externally hosted fonts or images possible. Confirm image rights and replace sample content before real use. Do not treat a green build or this static report as approval to send to clients.
