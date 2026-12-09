# Sushant Synapse Platform continuation

- Functionality improvement programme: resume from `.product-excellence/PROGRESS.md` and follow the phased roadmap. Preserve workspace changes, verify each phase with isolated fixtures, and record a reversible checkpoint. Obtain explicit approval before committing or promoting a phase to production.

- Active programme: read `docs/ORGANISATION_LICENSING_PLAN.md` and `docs/ORGANISATION_PRODUCTION_CUTOVER.md` first. The user subsequently authorised production changes and explicitly approved the sensitive recovery export. Organisation/licensing is now live on Workers/D1 with verified Super Admin and preserved legacy data. Default Node mode remains separate. Do not repeat bootstrap/legacy mapping or revert production to unscoped private APIs; older preview-only checkpoints are historical.

- Read `docs/ARCHITECTURE.md` for ownership and new-app conventions. Keep app code under `apps/<id>` and shared code under `packages/`. Use `server/index.js` for composition; `server.js` is only a compatibility launcher.
- Platform home lives at `/`; Chambers lives at `/advocate`. Preserve shared authentication, app access enforcement and SQLite preferences. Planned apps must remain clearly unavailable until implemented.
- Target users: advocates and chamber staff in India. This is one chambers workspace.
- Read `docs/FUNCTIONALITY_LEDGER.md` and `README.md` before continuing work. Update the ledger with real implementation and verification status before ending a work session.
- Keep the SQL schema in `apps/advocate/database/schema.sql` and `packages/database/schema.sql`. Runtime persistence is `data/chambers.sqlite`; do not replace this with browser-only state or JSON files.
- Preserve existing records, document blobs, accounts, and `data/records.json` (the legacy migration source). Do not reset user data to run demonstrations or tests.
- Use isolated temporary DATA_DIR values for tests. `npm.cmd test` runs API tests; `npm.cmd run test:e2e` uses headless Chrome with Playwright.
- Keep mobile-first layouts and light/dark/system themes functional. Avoid hardcoded colours in components; use CSS tokens.
- All business writes require API validation and role enforcement. Keep hearing outcome + next date atomic and enforce payment balances server-side.
- External court sync, message delivery, hosting, client portals, and payment providers have separate statuses in the ledger. Do not represent them as connected without evidence.
