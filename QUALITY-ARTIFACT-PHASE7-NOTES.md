# Phase 7: artifact-aware quality review (first batch)

Based on merged main `b852c4aa8f90e289aac5259f32c2262666131246`. This package is source code, not a deployment or a complete quality gate.

## What changes

- The evidence-aware demo review now includes a private, versioned snapshot of the generated static files produced from the public allowlist. Its fingerprint covers file names and contents; the review signature also includes the static findings, limitations and version. A fresh status recomputes the snapshot, so renderer-only changes, changed content, rules or missing older snapshot mark the saved review stale. A rendering error is reported as an error, not a pass. Legacy demos without static export receive an explicit limitation.
- Existing reviews will be **stale until rechecked** once this update is deployed. This is intentional. Status still reflects the saved lead and seven-day evidence freshness checks. `checked` means limited checks ran, not that the owner approved the demo.
- Outreach review tokens additionally bind the current artifact signature, including when the saved review is already stale. The existing separate quality override and send confirmation remain in place. The code does not automatically send, book or charge anything. A token check does not lock the renderer throughout provider delivery; deployment or other changes can race, and existing DB proof checks do not prove live site behavior.
- The static report now flags some explicitly saved low-contrast solid palette combinations and checks recognizable v2 sample planner markup, initial disabled state, obvious personal fields and availability. These are heuristics, can have false positives and cannot prove actual computed contrast, no-send behavior or accessibility.
- The owner sees a short snapshot summary and clearer stale guidance; raw private QA metadata is not added to the public demo allowlist. Generated status, export availability, external share apps and existing approval logic are not converted into a comprehensive hard publish gate.

## Validation and limitations

39 fixture-free offline suites passed, including renderer-only changes, JSONB key order, absent/altered snapshot, failed rendering, legacy output, sample checks, private-field stripping, token changes and a mocked direct handler rejecting an old renderer token before provider/claim. No real email or database was used. Two isolated PostgREST suites were skipped. Strict targeted server/shared TypeScript and selected frontend esbuild bundles passed. Whole-client TypeScript retains 17 normalized baseline diagnostics. A broader strict check including `api/team.ts` still has two pre-existing implicit-any errors in `api/lib/_followup.ts`; this was not a successful full-server type check. `git diff --check` passed.

Synthetic Chromium tested the actual review summary and static-inspection components at 320/375/768/1280 using mocked responses, including escaped hostile-looking text and no overflow in those fixtures. No physical device, live site, real DB/RLS, delivery provider, full browser/accessibility/contrast audit or production Vite build was verified. Previous local Vite attempts were killed; wait for a successful Vercel branch build.

Static checks do not verify the real deployed preview, responsiveness, accessibility, third-party images/fonts, image rights, business facts, legal compliance, operational integrations or complete security. They do not establish approval or readiness. The generated file snapshot is current server-renderer output, not proof of deployed client-side code or external assets. Owner review remains necessary. Recomputing file snapshots increases server work when listing or reviewing demos; production-scale performance has not been measured.

## Upload and review

Create a branch from the stated main, upload all files at their exact paths, open a pull request and wait for the Vercel build. Verify an existing demo changes to stale, recheck it, review static warnings and snapshot, and exercise cancellation/review in a safe non-sending environment. Do not send a real email merely to test. Compare preview/export and inspect business facts and photo rights manually. Verify each ZIP path against main after merge. No database migration is included.
