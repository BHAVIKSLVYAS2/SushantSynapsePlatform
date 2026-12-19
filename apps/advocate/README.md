# Chambers advocate app

Available at `/advocate`, with shared platform sign-in and an `advocate` app-access grant. Owners have access automatically.

- `frontend/`: casebook, clients, hearing diary, tasks, documents, notes, fees, reports and legal icons.
- `backend/routes.js`: authenticated business endpoints and transactional workflows.
- `backend/schema.js`: field metadata and validation.
- `backend/store.js`: Chambers data, derived balances, legacy migration and backups.
- `database/schema.sql`: business tables and reporting views.
- `tests/`: mobile and desktop browser workflows.

New Case supports scanning an eCourts Case QR with a camera or a local image.
The scanner previews the CNR before applying it to the form. Image decoding
runs in the browser using [jsQR 1.4.0](https://github.com/cozmo/jsQR) under the
[Apache 2.0 license](frontend/vendor/jsqr-LICENSE). The public sample on
[page 199 of the eCourts training manual](https://cdnbbsr.s3waas.gov.in/s3ec037371364b3d72ac9a3ed8638e6f0b/uploads/2023/05/2023051692.pdf#page=199)
decodes to a plain CNR. Staff enter the other case fields and save through the
existing Casebook workflow.

Set `ECOURTSINDIA_API_KEY` in the Node server environment or as a Workers secret
to enable **Fetch court details by CNR**. A scan can fill the lookup input, which
also accepts manual CNR entry. Each explicit fetch sends only the CNR to the
[eCourtsIndia Case Detail API](https://ecourtsindia.com/api/docs/). Staff review
and apply the returned case fields, select the linked Chambers client, and save.
The court-reported date and provider record date are case facts. The Hearing
Diary requires a separately confirmed date, time and purpose. Recent successful
lookups are reused for five minutes within the runtime and organisation scope.
Manual case entry and QR CNR capture are available without provider configuration.

Daily-work follow-ups (local, 15 November 2026): case-toolbar quick tasks keep
the matter linked and return to its Tasks panel; Overview supports My work;
larger client/case dropdowns have search; saved outcomes offer reviewed,
editable client-update copy. Copy sends no message. Search and filters operate
only on the existing authorised workspace state; APIs retain write enforcement.
See the functionality ledger for verification and release status.

Run `npm run test:advocate` from the repository root. Cross-app API integration tests remain in root `tests/`. See [architecture](../../docs/ARCHITECTURE.md) for shared services and SQL ownership.
