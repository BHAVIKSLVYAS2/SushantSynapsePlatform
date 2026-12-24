# Sushant Synapse Platform continuation

## Scope and skill use

- Use `$unslop` when asked to refine an existing interface that looks generic or AI-generated. Apply it alongside the required design and browser verification skills below.

- Start with the requested change and the files that own it. Read the relevant sections of `README.md`, `docs/ARCHITECTURE.md` and `docs/FUNCTIONALITY_LEDGER.md` as needed. Update the ledger for changes to product functionality or its verification status.
- For UI work, open and apply `$premium-ui-design` before implementation or `$visual-ui-audit` for an audit-only request. Open `$frontend-visual-testing` for browser evidence. Bring in `$mobile-first-design`, `$design-system-architect`, `$responsive-layout-optimizer` and `$accessibility-audit` when their checks apply to the affected surface. State the skills in use in one short update and apply them to the change and verification. Use Karpathy Guidelines for coding.
- Render and inspect the changed UI on representative affected widths, themes and states. For a local colour correction, check the affected theme surfaces and contrast. For a flow change, exercise the full affected path, including keyboard use and mobile where applicable. Use the wider viewport and state matrix and the visual rubric for broad work. Report any missing verification.
- Batch independent reads, use focused searches and reuse verified evidence when the affected surface is unchanged. Share updates when a finding changes the work or a check is blocked. Summarize the change, evidence and remaining gaps once at the end.

## Programme and release boundaries

- For functionality improvement programme work, resume from the relevant checkpoint in `.product-excellence/PROGRESS.md` and follow the phased roadmap. Preserve workspace changes, verify each phase with isolated fixtures, and record a reversible checkpoint. Obtain explicit approval before committing or promoting a phase to production.

- For organisation, licensing or production cutover work, first read `docs/ORGANISATION_LICENSING_PLAN.md` and `docs/ORGANISATION_PRODUCTION_CUTOVER.md`. Organisation/licensing is live on Workers/D1 with verified Super Admin and preserved legacy data. Default Node mode remains separate. Preserve production API scoping and the completed bootstrap and legacy mapping. Older preview-only checkpoints are historical.

- Keep app code under `apps/<id>` and shared code under `packages/`. Use `server/index.js` for composition. `server.js` is the compatibility launcher.
- Platform home lives at `/`; Chambers lives at `/advocate`. Preserve shared authentication, app access enforcement and SQLite preferences. Planned apps must remain clearly unavailable until implemented.
- Target users: advocates and chamber staff in India. This is one chambers workspace.
- Keep the SQL schema in `apps/advocate/database/schema.sql` and `packages/database/schema.sql`. Runtime persistence is `data/chambers.sqlite`; do not replace this with browser-only state or JSON files.
- Preserve existing records, document blobs, accounts, and `data/records.json` (the legacy migration source). Do not reset user data to run demonstrations or tests.
- Use isolated temporary DATA_DIR values for tests. `npm.cmd test` runs API tests; `npm.cmd run test:e2e` uses headless Chrome with Playwright.
- Keep mobile-first layouts and light/dark/system themes functional. Avoid hardcoded colours in components; use CSS tokens.
- All business writes require API validation and role enforcement. Keep hearing outcome + next date atomic and enforce payment balances server-side.
- External court sync, message delivery, hosting, client portals, and payment providers have separate statuses in the ledger. Do not represent them as connected without evidence.
