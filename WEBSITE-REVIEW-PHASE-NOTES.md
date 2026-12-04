# Website review milestone

Based on main db64db59f67bd49fb12e0ad40a704aaaabdab2be after Industry Journeys PR 18. This batch needs no database migration or new paid provider. Upload every path at its repository-relative location.

## Bounded site discovery

The existing optional demo-generation scan may follow up to three eligible links from the starting page and up to two more eligible links discovered on those successfully read pages. The second level does not recurse further. These optional reads are same-origin, exclude queries, percent-encoded paths and known action paths, use the existing DNS-pinned safe transport, do not follow redirects, and require the existing robots policy. A robots response of 404 retains the existing interpretation of no rules; robots is not access authorization or proof of permission to reuse content. The starting page and legacy contact/about reads remain unchanged and are not robots-aware. Existing CSS reads are unchanged. Up to eight successfully read HTML pages can be retained as private evidence. Timeouts or filtering may mean fewer pages. This is not a full crawl, JavaScript rendering, complete UX analysis or verification of business facts.

## Owner comparison

New shared-worker demo generations save a bounded private snapshot of detected homepage title, description, colors, font cues, potential platform, viewport-tag detection and HTTP or HTTPS scheme. The owner can compare site cues and read/link states with the generated page list and demo colors in the Demos panel. Values are observations and estimates, not verified facts or instructions. A detected viewport does not prove mobile usability, and HTTPS is not a security audit. Never copy site content or images without the necessary rights. Old demos may not have a presentation snapshot; no website address does not prove a business lacks a website. A supplied but inaccessible site remains unavailable.

The existing owner-only on-demand file structure inspection now includes a few title, heading, image-alt and sample-form markers. It still does not run a browser, verify claims, check actual form behavior, establish image rights, approve sharing or change existing QA/send gates. A fingerprint identifies the inspected generated file snapshot, but a report is transient and must be rerun after changes.

## Verification

Offline tests use synthetic data and mocked network/auth; browser checks use a synthetic owner UI. These are not production, real-site, physical iPhone, accessibility, or DB policy tests. Before merging, confirm the Vercel preview build and inspect the comparison panel on a new demo. Verify live behavior after merge. Existing client TypeScript baseline issues and the prior local full build resource limitation remain. This archive is not itself a deployment.
