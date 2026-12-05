# Phase 6: richer simulated journeys

Based on merged main `6dbef4d33bc899a5ab649a6bb7ea9ba46b0dc354`. This ZIP is source code to upload, not a deployed feature.

## What this batch does

For newly generated compatible Ultra demos, a versioned `sample-planner-v2` switch enables a richer illustrative journey. Beauty, health and property examples support a choice, optional preferred date and time of day. Professional-services examples support a choice and illustrative planning stage. Dining and retail can add and remove up to ten different examples, accumulating up to twenty of each; dining also has a sample party size. Each flow can review and clear choices. A review is explicitly not a confirmation and is invalidated when choices change.

The page has no personal-information fields in the sample planner, no form action, storage, backend request, stock/availability check, medical advice, payment, order, appointment, reservation or customer communication. State exists only in the open page and is lost on reload or leaving the page. The controls remain disabled if JavaScript is unavailable; the explanatory note remains visible. Existing phone, email or social links elsewhere can open real applications. Nothing verifies the sample business content, quantities, services, prices or imagery. These are demonstrations, not operational integrations.

The switch is allowlisted at the public boundary and the shared renderer requires the matching industry, showcase kind and Ultra tier. Unknown, mismatched, lower-tier and pre-existing demos fall back to the earlier journey. The same page markup and behavior are used for in-app preview and static export. Newly generated demos need compatible showcase items to expose the journey page. No database migration, real provider or paid service is added.

## Local checks

- 37 fixture-free offline test suites passed, including renderer/public boundary/escaping/links and mocked worker assignment. Two PostgREST integration tests were skipped because the isolated database fixture was not available.
- Strict targeted server/shared TypeScript passed; whole-client TypeScript still has the same 17 normalized pre-existing diagnostics as Phase 5. Selected frontend esbuild bundles passed. Git diff whitespace check passed.
- Synthetic Chromium checked six industries at 320, 375, 768 and 1280 pixels, with and without JavaScript, in both preview and mock-served export (96 page cases). Tests exercised review, invalid input, add/remove/clear, no-script disabled controls, escaped hostile-looking text, no detected horizontal overflow and no unintended submissions; external requests were blocked. Additional synthetic tests covered the ten-item/twenty-quantity caps and loss of page state on reload.
- Twenty-one representative earlier Mid/Hybrid/Ultra preview/export fixtures without the new switch matched the Phase 5 renderer byte-for-byte. This is not a guarantee for all possible content.
- No production Vite build was completed locally after previous resource kills; require a successful Vercel branch build. No live site, real device, real database/RLS, complete accessibility audit, all color combinations, provider, billing or comprehensive security test was performed.

Optional reproducible Chromium fixture: from the repo root, install Playwright without saving it (`npm install --no-save playwright`), install its Chromium browser (`npx playwright install chromium`, plus OS dependencies if needed), then run `node tests/sample-planner-browser-check.mjs`. This is not required by the deployed app.

## Upload and review

Create a branch from the stated main, upload all files at their exact repo-relative paths, open a pull request, and wait for the Vercel build. Generate new representative Ultra examples and compare one old demo. Check preview and exported pages, labels, no-script behavior, reset/reload behavior and no real operation. Review claims, contacts and image rights before sharing. Verify all ZIP paths against merged main after upload. Existing demos are not backfilled.
