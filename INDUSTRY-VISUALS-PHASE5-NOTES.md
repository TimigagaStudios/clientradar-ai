# Phase 5: industry visual directions

Based on main `4fb444c5317c2bc094351656ba6743a3b1f7e7c7`. This is a source upload, not a deployment.

## What changed

New compatible Ultra generation saves one of six versioned, public presentation switches alongside the existing sample journey. Beauty gets an editorial opening; health an information guide; dining a menu-led opening; property a feature opening; retail a storefront; professional services a studio/project opening. Layouts reuse the existing saved design recipe, verified public fields, photos/artwork, routes and simulated interactions. The public API permits only a switch matching a recognized experience, and the renderer checks the expected showcase kind and Ultra level as well. Preview and static export share the same renderer. A generated-name CSS comment now strips comment delimiters and angle brackets to prevent inline style breakout.

These are six distinct home openings, not a complete custom redesign of every page. Existing saved demos without the new switch stay on their previous layout. Existing Mid and Hybrid demos and unrecognized or mismatched values fall back to the previous renderer. New experiences still require compatible generated sample items; the direction does not verify facts, photo rights, services, medical claims, prices or availability. Existing phone/email links may open real apps. Sample planners and contact forms do not send, book, reserve, order, check stock, take payment or provide medical advice. Do not enter personal or health information. External fonts/photos may load from third parties, and image rights still require owner review.

## Checks performed locally

- 36 offline test suites passed, including a new six-direction switch/escaping/parity/link test and synthetic worker mapping tests. Two PostgREST integration suites were not run: they require a separate isolated fixture.
- Strict targeted server/shared TypeScript and selected frontend esbuild bundles passed. Whole-client TypeScript still reports the same 17 normalized pre-existing diagnostics as Phase 4.
- Chromium synthetic preview/export tests covered six directions at 320/375/768/1280 pixels, with JavaScript enabled and disabled (48 combinations), plus simulated planner checks and no unexpected submitted requests. External requests were blocked and exports were served by mocked local routes. No horizontal overflow or page errors were seen in those fixture states.
- Nine representative old Mid/Hybrid/Ultra preview and export outputs without the new switch matched the Phase 4 renderer byte-for-byte. Hostile strings were tested as escaped text and against CSS style breakout.
- No full local production Vite build was completed in this phase; previous attempts were killed. A successful Vercel branch build is needed before merge. Tests do not establish live functionality, complete accessibility, universal contrast, real-device behaviour, DB/RLS security, external image rights or production readiness.

## After upload

Create a branch from main, upload every file at its exact repository-relative path, open a pull request and wait for the Vercel build. Check generated new Ultra demos from representative industries and their static export; compare a pre-existing demo; verify examples remain clearly labelled and no real booking/order/payment/send occurs. Ask for owner review of business copy, contacts and imagery. No migration is included. Verify every uploaded file against the ZIP after merge.
