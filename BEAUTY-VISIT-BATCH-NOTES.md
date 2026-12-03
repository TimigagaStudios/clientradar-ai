# Beauty demo journey batch

Based on main 3e973331ac4c2b06263bc4ba1faee894aab02e1f after factory foundation PR 16. Upload each file at its exact repository-relative path. No database migration or additional paid provider is required.

## New sample experience

New shared-worker Ultra demos use the beauty visit experience when a salon template is explicitly selected or the saved category matches the beauty profile, provided the showcase is the booking type. The owner can preview an extra Plan a visit page and export it with the other static files. Other tiers, other industries, and older demos without the new experience marker keep their existing page lists. A category match and page idea do not verify actual services.

The new page shows example services and a browser-only visit planner. It does not collect contact or medical information, query availability, save or transmit the chosen date, book appointments, or take payments. It is clearly labeled as a simulation, including in the exported README. Existing general demo contact links may still open phone or mail apps. Existing sample forms warn against entering personal data, explain that real forms need approval and setup, and leave inputs and submit buttons disabled until the no-send script is active.

The private site map prioritizes pages actually read before link-only entries when the 20-entry limit is reached. It makes no additional requests and is still partial. Read status is not confirmation that site content may be reused.

## Validation and limits

Offline synthetic tests cover the experience switch, escaped content, navigation targets, preview/export parity, owner export authorization, planner behavior, and map bounds. Chromium synthetic preview testing covered narrow and desktop widths with external requests blocked. This is not a physical iPhone or production test. The overall quality gate, functional real bookings, external integrations, other specialist industries, complete asset bundle, and live client operations are not completed here. Existing QA and generated status meanings are unchanged.

Before merging, check the Vercel preview build and test a new Ultra salon demo. Open Plan a visit, select an example and date, and confirm that no booking is made. Check an older demo and an owner ZIP, then verify the live deployment after merging. Owner ZIP still requires the existing confirmed single-owner allowlist. External fonts/photos and image permissions remain separate considerations.
