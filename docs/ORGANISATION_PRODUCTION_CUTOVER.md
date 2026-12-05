Nishi conversation design deployed (2026-11-15 IST): source 105cc68, Worker
ecd76a38-2270-413c-a3e2-90c96a654f55. Live panel workflow passes 27 language/
theme/width cases; all 38 route/asset checks pass, including 27 exact assets.
Build exports 725 assets. --keep-vars preserves organisation/auth/D1 settings;
no migrations or business-data writes. AI integration remains pending.

Ask Nishi/Chambers follow-ups deployed (2026-11-15 IST): source ab8c99a,
Worker 8d61fc1c-c7fa-4ba5-94d5-401975050291. Home guide is opt-in/local;
AI connection remains pending. Chambers adds quick tasks, My work, reference
search and reviewed update copying. Build exports 725 assets; 38 live checks
include 27 exact assets. Agent live workflow and 18 fixture-backed Chambers
layout cases pass; no production business writes. --keep-vars preserves the
organisation/auth/D1 boundary; no migrations or bootstrap. Ledger has full scope.

Chambers simplicity deployed (2026-11-15 IST): source ce7d27c, Worker
7bc31e27-7ba1-4af3-869d-57fb4c93c6f7. Essential-first case creation, compact
case facts with one selected work panel, expenses within fees and a focused
overview. Seven organisation API checks and ten local browser workflows pass.
Build exports 723 assets; 34 live checks include 24 exact assets. Deployment
used --keep-vars with no migrations or production business writes. Live UI
checks use isolated fixture API responses; see ledger for evidence and limits.

Home app layout deployed (2026-11-15 IST): source 00f5f8a5, Worker
63626919-1f21-40b4-959b-5fa35f84bd4a. Pinning and rearrangement use device-only
preferences in the existing separate public/workspace grids. JapSeva defaults
to fourth; Satire Arena follows Kiraya Saathi. Build exports 723 assets;
35 live checks pass, including 25 exact assets. Deployment used --keep-vars;
no migrations, bootstrap or production business-data writes. See the ledger
for live browser verification and scope.

JapSeva library expansion/reference cleanup deployed (2026-11-15 IST): source
5b4e62f, Worker a9ed0bb7-8af6-474c-a043-88963451e4f9. Library now has 104 entries,
including 60 added Gayatris and complete 22-anuvaka Shri Rudram with translated
chapter summaries and full-recitation practice. Optional text references are
consolidated under Reading help; licensed audio attribution remains intact.
Build/dry run pass (723 assets); 36 live checks, including 27 exact assets, pass.
Deployment used --keep-vars; no migrations, bootstrap or business-data writes.
See the functionality ledger for browser verification and scope limits.

Mantra consolidation deployed (2026-11-15 IST): source fc0f0a7, Worker
8ad99e07-5674-4706-bb4a-b33a6dd7c50d. Unified 40-entry library/filtering, WhatsApp
request drafts and JapSeva/Kundali disclosure fixes are live. Old Shloki reader
assets return 404. Deployment used --keep-vars without migrations or business
writes. All 31 live route/asset checks and 27 cases each for library, menu and
request form pass; WhatsApp test messages were intercepted, none delivered.
See the functionality ledger for complete scope/evidence.

JapSeva library/Kundali PDF release deployed (2026-11-15 IST): source 67dfb82,
Worker 4b7659a0-ca0b-44c2-9560-6531562b0507. Includes compact 23-entry mantra
library and direct Kundali PDFs with compact House columns. Deployment used
--keep-vars; no migrations, bootstrap or business-data writes. Build/dry run pass
(709 assets). Live: 20 route/asset checks, 27 library language/theme/width cases,
practice prefill and six multilingual North/South PDF downloads pass. Full
scope, evidence and limits are recorded at the top of FUNCTIONALITY_LEDGER.md.

Kundali/JapSeva combined release deployed (2026-11-15 IST): source 1b80b63,
Worker 3c8ab073-c8e4-45b7-afec-0de58b9df4b4, at
https://apps.sushantsynapse.com/rashifal-kundli and /japseva. Includes the
birthplace search/detect control, selected North/South multilingual report
exports and newer report sections, plus eight searchable mantras with three-
language meanings/reading aids and localized audio controls. Teacher review is
still pending; only the existing three verified recordings are available.
Local verification: 5 JapSeva model checks, 9 JapSeva browser workflows,
11 export/production checks, 4 practitioner/saved workflows and 6 birthplace/
date-entry regressions pass. The older P17 navigation-helper limitation remains
recorded in the earlier checkpoint; it is not claimed passing.
Live verification: 19 read-only checks pass (14 exact assets, private API boundary,
health, private-doc exclusion and geolocation header). All 27 collection language/
theme/width cases pass with exact saved-state preservation. All 18 export cases,
6 HTML downloads, 6 PDFs, redaction/advanced/layout-override checks pass. App print
preserves all 7 available North charts. Birthplace success, denial, stale response,
unsupported area and 9 language/width cases pass with mocked device locations.
Build and dry run export 707 assets. Deployment used --keep-vars, retaining
organisation/auth variables and D1; no migrations or production business writes.
Evidence: .publish/collection-export-release-{dryrun,deploy,live}.log and
-live.json; .publish/japseva-collection-live-review.log,
kundali-export-live-{review,print}.log and kundali-location-live-review.log.
The earlier local-only entries below are historical and superseded by this release.

JapSeva focused counter deployed (2026-11-15 IST): source e1f9f5f, Worker
3b00b78f-d1a5-40d4-a2b5-fd810b7e8728, at
https://apps.sushantsynapse.com/japseva. Theme-aware tappable ring, larger count,
compact client/mantra context, grouped Undo/+1/mala controls and expandable
custom counts/corrections/history. Undo retains the existing correction audit.
All 4 model checks, 9 browser workflows, final focused regression and 12 local
plus 12 live theme/width cases pass. All 11 live read-only checks pass, including
8 exact assets and retained Kundali/home code. Build exports 699 assets;
--keep-vars preserves org/auth/D1. No database/schema changes. Evidence:
.publish/japseva-focus-*.log and output/playwright/japseva-focus-*.png.

Kundali Exact-time D9 repair was deployed before this release: source 153e8c0,
Worker 9755e0fa-f74b-4246-a06c-7697e5fbce7e. All 12 numeric/storage checks,
4 local/3 live practitioner workflows, 9 local/9 live Exact boundary cases and
15 live read-only checks (11 exact assets) passed. Strict exports and kernels
remain unchanged; Exact previews retain time-sensitivity notices.

JapSeva compact lists deployed (2026-11-15 IST): source b7c0b7f, Worker
9283d3d4-63d7-4752-8593-4e7073ce3f8e, at
https://apps.sushantsynapse.com/japseva. History/Ongoing use compact rows;
client-name buttons open details and completed rows offer Certificate. History
sorts by completion time, search resets across sections and Clear search handles
empty matches. First-client setup opens automatically; stats are inline. Back
closes the certificate. Stored counts, audit history, audio, backups, certificate
content and database/schema remain unchanged.
All 9 local browser workflows and 4 model checks pass. All 12 local and 12 live
list/theme/width checks pass, including deliberately out-of-creation-order
completion dates, search reset, certificate access and saved-state equality.
All 11 live read-only checks pass, including 8 exact assets and retained Kundali/
home code. Dry run/build exports 699 assets; --keep-vars preserves org/auth/D1.
Evidence: .publish/japseva-ui-{model,tests,review,dryrun,deploy,live,
live-review}.log, japseva-ui-live.json and output/playwright/japseva-history-*.png.

Ritvayam/home UI improvements deployed (2026-11-15 IST): source c7e8b8b8,
Worker 7e314351-92a5-41bb-9a5b-01badfb1a125, at
https://apps.sushantsynapse.com/ and /rashifal-kundli. Phone menus no longer
run labels together; headings match destinations; date-tool help is expandable;
birth Edit/Save/Download actions are visible. Saved Kundalis use one compact
list with optional search and per-row actions. Home Pinned/Recent duplication
and browser recent-tool tracking are removed; stored preferences and account
favourites remain intact. No saved records, database/schema or calculations changed.
Verification: 4 model checks, 4 local production-bundle practitioner/saved browser
scenarios, 3 source saved-record scenarios and 1 home catalogue regression pass.
CLI checks cover 45 route/language/width combinations, 60 secondary-section cases,
9 cases at 200% text/landscape/reduced motion and 6 home theme/width cases.
All 3 live practitioner scenarios pass. All 19 live read-only checks pass,
including 14 exact assets and retained JapSeva/care modules. Live home passes
6 phone/desktop/theme cases. Dry run/build exports 699 assets; deployed using
--keep-vars, preserving org/auth vars and D1. Audit and remaining scope limits:
docs/RITVAYAM_UI_AUDIT_2026-11-15.md. Evidence: .publish/ritvayam-{layout-*,
sections-review,large-type,home-*,saved-source}.log and layout-live.json;
output/playwright/ritvayam-*.png. Older local checkpoints follow.

Additional Kundali charts deployed (2026-11-15 IST): source 71d88ac, Worker
060a1021-b95c-49b3-b2bd-fde339a51ba4, at
https://apps.sushantsynapse.com/rashifal-kundli. Graha DMS degrees and Navamsha
were already present. Added Parashari Hora/D2, Shodashamsha/D16 and Chandra
Kundali to Choose Kundali, with synchronized diagrams, tables and graha context.
English/Hindi/Gujarati and 320/390/1280px views pass all 45 live CLI combinations.
Chandra preserves D1 signs/degrees and counts houses from Moon. D2/D16 retain
independent algorithm review pending, conservative per-chart cusp screens and
unknown/approximate-time withholding. Existing D1/D9 exports remain unchanged.
13 numeric/Worker/display checks, 3 local and 3 live practitioner scenarios pass.
All 15 live read-only checks pass, including 11 exact assets. Dry run and build
export 699 assets; deployment used --keep-vars, preserving org/auth and D1.
No database, schema, persistence or astronomy profile changes. Method/source
scope: docs/KUNDALI_EXTRA_CHARTS.md. Evidence: .publish/kundali-extra-{model,
final-model,build,browser,review,dryrun,deploy,live,live-browser,live-review}.log
and kundali-extra-live.json; output/playwright/kundali-extra-*.png.

Kundali menu naming deployed (2026-11-15 IST): source 8d921fcc, Worker
364e7343-c2dd-42b2-8796-d4c5e16b43ea, at
https://apps.sushantsynapse.com/rashifal-kundli. Straightforward task names now
include Kundali Saar, Bhavishyafal, Graha Sthiti, Gochar, Kundali Milan and
Kundali Report, with matching Hindi/Gujarati menus and reading headings.
All 3 local and 3 live practitioner browser scenarios pass; local 390px review
checks all three language menus and Bhavishyafal headings without overflow.
All 15 live read-only checks pass, including 11 exact assets. Production build
exports 699 assets; dry run and deployment pass with --keep-vars. Existing
organisation/auth vars and D1 binding preserved; no schema or data changes.
Evidence: .publish/kundali-names-{build,tests,review,dryrun,deploy,live,
live-browser}.log and kundali-names-live.json. Previous checkpoints follow.

Kundali menu/division fix deployed (2026-11-15 IST): source 4f7d7cb5,
Worker e35e7b58-e064-4779-adce-e16abc5b8e4c, at
https://apps.sushantsynapse.com/rashifal-kundli. D1/D9 select a single chart and
matching graha table; explicit desktop comparison remains independent. More is
grouped, viewport-bounded and dismissible; birth-linked transits and standalone
tools have distinct labels. D9 degrees/nakshatra remain explicitly D1 source data.
Verification: 18 numeric/display checks and all 6 local chart/practitioner browser
scenarios pass. All 3 production browser journeys pass, including actual D9 row
placements, repeated D1/D9 clicks, native languages, themes, retained selection,
320px menu bounds, Escape/focus return, outside dismissal and unknown-time gating.
All 15 live read-only checks pass, including 11 exact assets and unchanged JapSeva/
care modules; health 200, unscoped records 409, private docs 404. Production dry
run/build exports 699 assets. Existing org/auth vars and D1 binding preserved
with --keep-vars. No database/schema changes, data reset or saved birth records.
Evidence: .publish/kundali-menu-{release,model,verify,dryrun,build,deploy,live,
live-browser}.log and kundali-menu-live.json; local screenshots under
output/playwright/kundali-menu-fixed-*.png. Earlier local checkpoints below are
historical. The user's menu and switching report is addressed and live-verified.

Collection follow-ups deployed (2026-11-14 IST): source 26a0dc0, Worker
89c18d9e-5a1c-4909-ae48-d39dc220df23, at https://apps.sushantsynapse.com/.
Completed sequentially: 0c8ca9d Hindi/Gujarati care/rental UI; 85c86a7 primary
Kundali chart and linked graha selection; a5bbb3e attributed Shiva/Vasudeva audio
with independent counters; 26a0dc0 sourced sound guide and teacher review packet.
The user approved implementing the remaining backlog one by one. Qualified-teacher
pronunciation sign-off remains external/pending for all four mantras; a suitable
verified Ganesha recording remains unavailable. Neither gap is represented as done.

Verification: 47 model checks, 24 household/rental/JapSeva browser workflows and
6 shared/production Kundali scenarios pass locally. The final production bundle
also passes all 3 live practitioner journeys. All 42 live read-only checks pass,
including 33 exact asset comparisons, both new recording MIME/bytes, creator/
licence notices, public routes, health, unscoped API 409 and private-doc 404.
Live Chrome actually plays Gayatri/Shiva/Vasudeva and confirms Gujarati forms,
language persistence and mobile care fit, without saving business records.
Initial verification-script assumptions about a JapSeva static privacy attribute
and a test relative URL were corrected; no application changes were needed for
those test issues. Existing Cloudflare-injected analytics remains blocked by CSP.

The full production build exports 699 assets. Published with the existing config
and --keep-vars: org/auth variables and D1 binding retained. No migration,
bootstrap, production database changes, data reset or new provider integration.
Browser backups and populated legacy stores remain supported. Evidence:
.publish/followup-{final.log,final-model.log,build.log,dryrun.log,deploy.log,
live.log,live.json,live-browser.log,live-kundali.log}, reading-{final,release,
interactions}.log, pronunciation-guide.log and output/playwright/followup-live-*.png.
Older local/not-yet-deployed checkpoints below are historical.

Collection consolidation deployed (2026-11-14 IST): source 258259c, Worker
5b09feff-ee25-4dae-9c93-2e4f540845fa, at https://apps.sushantsynapse.com/.
Completed in order: 1e1571f task groups/device shortcuts; 77fbdbd optional Hisabio
household care; 5e98298 property maintenance/atomic owner expense links; 258259c
contextual reminders and existing-bill links. No new standalone utility app.
Hisabio Today remains the default; household/rental records and private workspaces
stay separate. Both browser stores upgrade in place and accept legacy backups.
Verification: 25 model/catalogue checks, 27 combined Chrome scenarios, 2 targeted
care backup recovery runs and 31 live checks pass, including 25 exact asset
comparisons and retained JapSeva/Kundali bundles. Production build exports 691
public assets. Live care page modules load; only the existing Cloudflare analytics
injection is blocked by self-only CSP. No production DB migration or business
record writes; org/auth vars and D1 binding retained with --keep-vars. Evidence:
.publish/consolidate-{final-model,release,care-recovery,dryrun,deploy,live}.log,
consolidate-live.json and mobile captures. Scope: docs/COLLECTION_CONSOLIDATION.md.

Kiraya Saathi deployed (2026-11-14 IST): source 6fd53bb4, Worker
6c634c65-b724-4633-809e-c97a705b02e3, live at
https://apps.sushantsynapse.com/kiraya-saathi and listed beside Hisabio. User
explicitly authorised browser-only storage, no login and backups. Flat/shop rent,
partial payments, adjustments, future rent changes, separate deposits, owner
expenses, tenant replacement/history, PDF/print receipts and reminder drafts are
implemented. No rental API, production DB/schema change or payment/message service.
Verification: 9 model/catalogue checks and 11 Chrome scenarios (6 rental + 5
Hisabio) pass; production dry run exports 681 public assets. All 27 live read-only
checks pass, including 21 exact assets across the new app, shared shell, Hisabio,
JapSeva and Kundali. Live browser page opens; 390px width has zero overflow. One
Cloudflare-injected analytics script is blocked by the existing self-only CSP;
the app runs without it. Existing org/auth variables and D1 binding preserved
with --keep-vars. Evidence: .publish/kiraya-{model,release-tests,dryrun,deploy,live}.log,
kiraya-live.json, kiraya-layout-checks.json and mobile screenshots. Scope and
billing/backup boundaries: docs/KIRAYA_SAATHI.md.

JapSeva daily-practice improvements deployed (2026-11-14 IST): source cbca52b,
Worker fb93f88c-0be0-4404-a6ea-bddb6883fbd3, at https://apps.sushantsynapse.com/japseva.
Compact requests, focused counters, search, mala targets and audited corrections
are live. Four model checks and nine Chrome scenarios pass; targeted legacy-v2
upgrade and open-certificate invalidation checks also pass. Mobile light/dark
captures reviewed. Production dry run and 18 live read-only checks pass, including
14 exact assets (six JapSeva and eight unchanged Kundali assets), health and
protected API boundaries. Evidence: .publish/japseva-improve-{deploy,live}.log,
japseva-improve-live.json; other test logs listed below. Production configuration,
org/auth variables and D1 binding preserved with --keep-vars. No DB migration or
business data writes. Browser records upgrade in place; version-1 backups import.

JapSeva mala icon deployed (2026-11-14 IST): source 66884f8, Worker
450c5ba7-7028-4125-af6b-d659c0b20136. Home card, catalogue metadata, app heading
and favicon use original SVG mala artwork. Four existing catalogue consistency
checks, production dry build and local mobile light/dark image/fit checks pass.
15 live checks pass: heading/home-art presence, health/protected API boundaries,
non-public proposal route, correct SVG MIME and ten exact asset comparisons,
including the eight retained Kundali JS/CSS/chunks. Production config, org/auth
vars and D1 binding preserved with --keep-vars. No schema, records, browser
practice model, audio or Kundali runtime changes. No third-party icon asset.
Evidence: .publish/japseva-icon-{catalogue,build,dryrun,deploy,live}.log and
japseva-icon-live.json; local captures under output/playwright/.

Further Kundali design remains review-only: a synthetic SVG reading sketch is
linked from docs/RITVAYAM_READING_LAYOUT_PROPOSAL_2026-11-14.md. It proposes one
primary chart adjacent to the graha table, deliberate D9 comparison and retained
selection/timing context. Visual sketch reviewed locally; it is not deployed and
is not practitioner-validated. The two task statuses are intentionally distinct.

Ritvayam practitioner workspace deployed (2026-11-14 IST): source 8d9f1c0,
Worker 8fef4080-710a-4b77-ab91-218b5a8237fe, live at
https://apps.sushantsynapse.com/rashifal-kundli. Published with the existing
production config and --keep-vars; organisation/authentication vars and D1
binding preserved. No migrations, bootstrap, provider or production business-data
changes. Live browser tests block non-GET business API requests and use synthetic
birth details without saving profiles.

Live verification passed three practitioner journeys, including D1/D9 comparison,
all grahas, linked selection, English/Hindi/Gujarati light/dark layouts at
320/390/768/1280px, retained chart/Dasha state, keyboard modal focus, unknown-time
withholding, separate analysis destinations, exact boundary disclosure and private
report download. Eight exact JS/CSS/chunk comparisons plus five route/health/API
status checks passed (healthz 200, unscoped records 409). Evidence:
.publish/jyotish-{deploy,live-browser,live-assets}.log and jyotish-live-assets.json.
20 targeted Node checks and all 11 affected browser scenarios have passing
results locally. Practitioner task-study/astronomical certification remains
outside these implementation checks.

Remaining cleanup and approved purge released (2026-11-14 IST): source e672871
(includes route cleanup 00b389b), Worker b62e5d08-61d4-4449-bd1e-6f1097e2cd71,
live at https://apps.sushantsynapse.com. Deployed with --keep-vars using the
existing production config; organisation/authentication settings and D1 binding
preserved. Migration 0010 is applied; eight retired tables are absent in the
approved production/local databases. No other environment was purged.

Live verification passed 41 checks: healthz 200, unscoped records API 409,
current and retired route status checks, internal SQLite URL 404, 17
exact deployed asset comparisons and eight 390px light/dark layout checks
across Picksy, Make 24, JapSeva and Ritvayam, with no page errors or overflow.
Browser business writes and ad requests were blocked during verification.
Production active schema/count preservation and local active-data checksums
passed separately. Existing backup/history copies remain outside the purge.
Evidence: .publish/approved-purge-{deploy,live}.log and approved-purge-live.json.

Ritvayam Kundli experience deployed (2026-11-14 IST): source 9f2744b,
Worker 7beb0128-3e66-4a11-a4c8-8dc9b8613d04, at
https://apps.sushantsynapse.com/rashifal-kundli. Six result destinations,
responsive chart/selected-house inspection, readable Dasha dates/current-period
return and report presentation improvements are live in English/Hindi/Gujarati.
All 9 live Chrome journeys pass, including generation/editing, saved-input reuse,
matching consent, unknown times, cancellation, private downloads and print.
Entry JS, application CSS and all 6 shared astrology chunks exactly match the
committed production build; JapSeva JS/CSS are retained. Health is 200/D1;
unscoped records remain 409. Existing production config and --keep-vars preserve
organisation/authentication settings and bindings. No schema or production data
writes; birth inputs stay browser-local. Unrelated pending files excluded; no
push. Evidence: .publish/ritvayam-layout-review/.publish/ritvayam-layout-{deploy,
live-browser}.log, ritvayam-layout-live.json and ritvayam-live-results/.
The queued additional calculation systems are separate from this UI release.

JapSeva separated workspace deployed (2026-11-14 IST): source f149102,
Worker e76dc011-9f82-47e2-81e8-fa3468c5887e, at
https://apps.sushantsynapse.com/japseva. Ongoing practice, new requests, completed
history and learning now have separate destinations; details expand on demand.
Shared themes, mobile navigation and reduced-motion animations are retained.
Isolated committed production build and deployment used --keep-vars. All eight
live Chrome scenarios pass, including PDF/backup transfer and audio counting;
21 theme/viewport checks pass. Exact minified built JS/CSS match live responses,
health is 200/D1 and unscoped records remain 409. No schema or production data
changes. Unrelated pending edits excluded; no push. Evidence in release checkout:
.publish/japseva-separated-{dryrun,deploy,live-browser}.log and live.json.

# Organisation licensing production cutover

JapSeva shared-theme/layout correction deployed (2026-11-12 IST): source
ef3db2a, Worker cef0d8dd-aa04-49f2-a37d-bafc8806efe7, at
https://apps.sushantsynapse.com/japseva. Committed isolated source, exact production
configuration and --keep-vars retain authentication, organisation mode, D1 and
rate limits. No data-model, persistence or server-schema changes.

The app now uses shared premium themes/--ui-* tokens and scoped interface styles.
Independent palettes and serif interface overrides are removed. Shared header
controls match Hisabio in Light, Dark and Deep Black. Compact heading, consistent
controls, responsive practice/library cards and a side-by-side desktop learning/
audio panel replace the prior presentation. Backup disclosure follows the workspace;
certificate artwork/print colors retain their independent design.

Verified 7/7 local and 7/7 live Chrome workflows, 21 theme/viewport reference
comparisons at 320/360/390/430/768/1024/1440px, long-name/large-count stress layouts,
touch targets, header clearance and no horizontal overflow. Phone/desktop previews
reviewed; audio counting, backup transfer, browser upgrades and PDF export pass.
Production dry build passes. Read-only live verification matches the exact
stylesheet and shared premium bundle delivery, health 200 and unscoped records 409.
Evidence: .publish/japseva-layout-{browser,stress,dryrun,deploy,live-browser}.log,
.publish/japseva-layout-live.json and .publish/japseva-layout-*.png. No wider
API suite repeated for this screen-only correction. Unrelated edits excluded; no push.

JapSeva counted audio deployed (2026-11-12 IST): source 6633b9c, Worker
efd52cb9-685c-4660-bcae-8e00a7d38921, at
https://apps.sushantsynapse.com/japseva. Isolated committed-source deployment with
the unchanged production configuration and --keep-vars preserves D1 binding,
authentication, organisation mode and rate limits. No production business-data
write or server schema migration; browser-local records remain local.

Gayatri now offers a saved audio target/count with automatic repetition, target
stop, pause and reset. User seeks stop counting, distinguished from the player's
own restart. Counts represent completed recordings and remain separate from
client chanting/certificate counts. Each sankalp links to meaning/pronunciation/
audio. Existing browser workspaces upgrade in place to IndexedDB version 2;
older backups remain accepted, and exports include audio counts/targets.

Verification: 10/10 focused model/delivery checks, 6/6 isolated Chrome workflows,
production dry build and 6/6 live Chrome workflows pass. Includes actual repeat
completion/stop, reload, pause/seek/reset, no chanting/certificate changes,
version-1 data preservation, backups, storage denial, audio and twelve layouts.
Read-only live checks match exact released audio-controller/storage module bytes,
verify unchanged CC0 recording bytes, D1 health 200 and unscoped records denial 409.
Evidence: .publish/japseva-audio-{unit,browser,dryrun,deploy,live-browser}.log and
.publish/japseva-audio-live.json. Unrelated pending work excluded; no push.

JapSeva browser-only release deployed (2026-11-12 IST): source d9d4139,
Worker 66192142-81b6-4c60-9e73-df77891d9d04, live at
https://apps.sushantsynapse.com/japseva. Deployed from the isolated committed
worktree with the exact production configuration and --keep-vars. Authentication,
organisation mode, production D1 binding and rate limits are retained. No migration,
account creation or production client/practice-data write; JapSeva records are
browser-local IndexedDB, explicitly authorised by the user, with no login needed.

All four live Chrome workflows pass: no-login creation/reload, real certificate
PDF, backup export and transfer into a fresh browser, stale-tab protection,
malformed import preservation, unavailable storage, audio and twelve viewport/theme
combinations. Read-only checks verify exact released storage module and CC0 audio
bytes, home discovery/account pages, D1 health 200 and unscoped records denial 409.
567 API/unit checks pass across main/focused runs, seven isolated Chrome workflows
pass and the production dry build passes. Source release excludes the unrelated
pending route cleanup and reports. No repository push requested or performed.
Evidence: .publish/japseva-release-{full-tests,focused,browser,dryrun,deploy,
live-browser}.log and .publish/japseva-release-live.json.

Role simplification deployed (2026-11-09 IST): source `bbfce70`, Worker
`b7e0ddcb-f544-41c9-97fc-dde7ea1ebb3e`, from an isolated committed archive using
the exact production configuration and --keep-vars. Shared role vocabulary and
server-driven compatible role choices/descriptions are live. D1, authentication,
organisation mode and rate limits retained; no migrations, role rewrites or
business/account changes. Production dry build and live exact administration
assets, five-app role metadata, health 200/D1 and private access denials pass.
Prior 565 API/unit checks across main/rerun, 27 admin Chrome workflows and twelve
picker layouts pass. Full schema audit and phased product decisions are in
`ROLES_DATABASE_SIMPLIFICATION_2026-11-09.md`; evidence is in the ledger.

Sign-in retention / demo operator tools (2026-11-09 IST): source `8526b31`,
Worker `9b6d1fe8-49fc-4a5b-b813-e6ea4b6a9942`, deployed from an isolated committed
archive with the exact production configuration and --keep-vars. D1, password
authentication, organisation mode and rate limits retained. Production dry-run,
live exact sign-in asset bytes, five entry routes, health 200/D1 and unscoped
records denial 409 pass. Existing ten administration Chrome workflows and
disposable Workers/D1 demo/isolation test pass. No migrations or data/account
changes. Demo tools are operator-only and excluded from public assets; actual
demo creation remains blocked by incorrect Super Admin authentication. Evidence
and limits are at the top of the functionality ledger.

Ritual Prep/Shloki deployed (2026-11-09 IST): source `c236e68`, Worker
`dc1fb966-74e8-4017-a1e5-5f042af381da`. Isolated committed archive deployment
with --keep-vars retains organisation mode, password authentication, D1 and rate
limits. No migration, account or business-data write. Full suite 564/564 and
production dry-run pass; exact live assets, 38 bilingual readings, twelve layouts,
history, checklist isolation and download pass. Health 200/D1; unscoped records
remain 409. Proposed audit removals remain pending. Evidence in the ledger.

Dead-code cleanup deployed (2026-11-09 IST): source `ddcfa8e`, Worker
`fdd5fb4b-7c3f-4b1a-893f-e5e797998a5e`. Isolated committed archive deployment with
--keep-vars retains organisation mode, password authentication and D1 binding.
No schema, account or data changes. Thirty live layout states and eight retired
URL checks pass; health 200 and unscoped private state denial 409 retained.
Detailed evidence: `docs/MAINTENANCE_REVIEW_ARCHIVE_2026.md#dead_code_rescan_2026-11-09`.

Times retirement deployed (2026-11-09 IST): source `53a3216`, Worker
`30d54225-691a-4d27-87ac-d9f673af6cc8`. Isolated committed archive deployment with
--keep-vars retains organisation mode, password authentication and D1 binding.
No database/account changes or archive purge. Live retirement and thirty layout
checks pass; health 200 and legacy private state denial 409 retained. Immutable
news schemas and existing archived records remain in recovery ownership.

Fund Lens retirement deployed (2026-11-09 IST): source `24f6117`, Worker
`f7e48c5a-bf6c-435b-b97c-d932fa9e8d70`. Isolated committed archive deploy with
--keep-vars preserves organisation mode, password authentication and D1 binding.
No schema/data/account changes. Retired app/API URLs return 404; live checks pass
thirty layout states, health 200 and unscoped private state denial 409. Legacy
financial records and immutable migration/recovery metadata remain preserved.

RozHisab public app release (2026-11-08 IST): source `089fa35`, Worker
`cbe4fed0-4b74-407b-bb33-77fc92226c3d`. Committed isolated build/deploy with
--keep-vars preserves organisation mode, D1 binding and authentication settings.
No schema/bootstrap/mapping/data changes. Household records use explicitly
requested device-local IndexedDB; this app adds no private API or app assignment.
Live app/asset checks pass; health 200 and unscoped private records denied 409.
Includes earlier authorised cleanup/Take a Break refinements. Detailed release
evidence and browser/storage limitations are in the functionality ledger.

Public Hindi/Gujarati fixes deployed (2026-11-07 IST): source `a347ad1`, Worker
`e341b4ee-cb77-40b2-83dc-d77a6a28211b`. Isolated committed archive build/deploy
passed with --keep-vars; D1/auth/organisation settings retained, no database
changes. Includes previously committed Picksy compact controls. Local release
verification: 30 focused unit checks and 28 distinct Chrome cases passed.
Live mobile Chrome passed both languages across Take a Break, Picksy, Bill
Splitter, Photo Resize and Ritual guides: translated controls/options/errors,
literal names, settlement copy and Ritual navigation, with no page errors.
Production build exported 1,247 assets. No wider platform suite. Logs:
`.publish/public-language-deploy.log`, `.publish/public-language-live.log`.

Take a Break compact options deployed (2026-11-07 IST): source `7044cef`, Worker
`0fef2253-5dc0-4809-9709-96e79122683e`. Isolated committed archive build/deploy
succeeded with --keep-vars, retaining D1/auth/organisation settings; no database
changes. All 21 affected browser cases passed across main/targeted runs, plus nine
engine/catalogue checks. Live mobile Chrome passed difficulty selection, no board
shift/overflow, Escape/focus recovery, code restart and Lights Out level restart,
with no page errors. Initial live check was blocked by the beta notice; rerun
acknowledged it normally. Live screenshot reviewed. No wider platform sweep.
Logs: `.publish/break-options-deploy.log`, `.publish/break-options-live.log`.

Bill Splitter redesign deployed (2026-11-07 IST): source `f0dfeba`, Worker `19dd84c9-ad2d-438d-b5be-bd904419edab`. Isolated committed archive build/deploy succeeded with --keep-vars, retaining D1/auth/organisation configuration; no database changes. Live page and current fingerprinted controller/engine/stylesheet returned 200. The served engine correctly allocates sample expenses independently and rejects an empty participant list. Live mobile Chrome verified the example, excluded Neel from Taxi only, displayed Meera-to-Aarav 250.00 and Neel-to-Aarav 400.00, enabled copy and had no horizontal overflow or page errors. Screenshot `.publish/bill-group-live-mobile.png` reviewed. Local release checks: 16 unit/catalogue and 8 focused browser checks passed; no wider platform sweep. Logs `.publish/bill-group-deploy.log`, `.publish/bill-group-live.log`, `.publish/bill-group-live-browser.log`.

Take a Break simplification deployed (2026-11-07 IST): source `412d41b`, Worker `be13c578-ec55-4580-aeeb-6ba85b155691`. Isolated committed archive build/deploy succeeded with --keep-vars, retaining D1/auth/organisation configuration; no database changes. Live Take a Break and Daily Spark pages returned 200. The current fingerprinted hub controller, Chaos controller/engine and usability stylesheet returned 200; live markup confirms New game, removal of filters/mode/saved-progress controls, and the new refresh-clearing message. Served Chaos modules confirm Start game, combo feedback and result navigation. Fourteen focused unit checks and all 20 affected browser cases passed across the main runs and corrected targeted reruns, as detailed below. No additional live browser suite or wider platform sweep. Logs `.publish/break-simple-deploy.log`, `.publish/break-simple-live.log`.

Moment Studio Deep Black borders deployed (2026-11-07 IST): source `a711093`, Worker `b3cc964e-3243-47ad-990a-f3993301d56e`. Isolated committed archive build/deploy succeeded with --keep-vars; D1/auth/organisation settings retained, no database changes. All three live Moment Studio sections and their current fingerprinted stylesheet returned 200; stylesheet confirms inherited Deep Black edge/surface tokens. Prior browser verification matched four header controls against Ritual Assist across all themes and retained alignment in nine Deep Black section/viewport states. No additional browser suite run during deployment. Logs `.publish/moment-borders-deploy.log`, `.publish/moment-borders-live.log`.

Moment Studio alignment deployed (2026-11-07 IST): source `558b3ca`, Worker `5a5116cc-babe-449d-ac1e-6800986d5026`. Isolated committed archive build/deploy succeeded with --keep-vars; D1/auth/organisation settings retained, no database changes. Live Certificates, Cards and Condolences pages and their current fingerprinted navigation stylesheet returned 200. Before deployment, 54 browser layout combinations matched and 2 focused regression cases passed; no additional browser suite run during deployment. Logs `.publish/moment-header-deploy.log`, `.publish/moment-header-live.log`.

Simple checklist exports deployed (2026-11-07 IST): source `fde934b`, Worker `f221f78a-e270-4b27-9a5c-c1ddce1093ed`. Share image and Save PDF replace the retired text/link sharing and export menu. Isolated committed archive build/deploy succeeded with --keep-vars, retaining D1/auth/organisation bindings; no database changes. Live guides/current fingerprinted controller and PNG renderer returned 200; controller confirms both new actions and no retired menu. Nine focused browser cases passed before deployment, including actual PNG and PDF checks; no additional browser suite run during deployment. Logs `.publish/checklist-simple-deploy.log`, `.publish/checklist-simple-smoke.log`.

Single illustrated Ritual Prep header deployed (2026-11-07 IST): source `b082e70`, Worker `08b2e03e-9767-4be0-861a-9069fcffa37e`. Isolated committed archive build/deploy succeeded with --keep-vars, retaining D1/auth/organisation bindings; no database changes. Live guides page and its current fingerprinted Prep template verified: icon present, redundant chooser label absent. Four focused browser cases passed before deployment; no additional browser suite run for deployment. Logs `.publish/ritual-header-deploy.log` and `.publish/ritual-header-smoke.log`.

Ritual audit release deployed (2026-11-07 IST): source `0f77a52`, Worker `16505fe7-a694-444f-937b-fc1a0a383fa7`, live at https://apps.sushantsynapse.com. Isolated committed archive build/deploy succeeded with --keep-vars; D1/auth/organisation bindings retained. CITY_LIMITER confirmed active at 120 requests/minute. No migrations, account or business-data writes. Public smoke reads passed for both Ritual workspace entry routes/module delivery, Mumbai search, New Delhi ID resolution and rejection of coordinate parameters. Existing edge API security retains Cache-Control: no-store (the shared browser client still caches bounded responses in memory); Node advertises public cache headers. Logs: `.publish/audit-release-deploy.log`, `.publish/audit-live-smoke.log`. Focused verification: 43 browser cases passed across initial/corrected runs, final delta 3/3, 29 calculation/API/export checks + 9 delivery/content checks + 2 new city API checks passed. Wider platform sweep was not rerun; prior limitations remain recorded.

Readable Shraddh range images and preparation UI deployed (2026-11-07 IST):
source `ece7431`, Worker `07c8af10-59fc-438d-be2b-d91fc017f168`. Ten-year
PNG is a compact year table (reviewed actual file 1080 x 1646); single-year
exports retain detailed timings. Includes clearer tabs, one ritual chooser and
Share checklist + Save / print toolbar. Five export-focused browser cases passed;
the preceding chooser and toolbar runs passed 5 and 4 cases respectively.
Build/deploy succeeded from isolated committed archive with --keep-vars, retaining
D1/auth/organisation settings. No database changes. Production module smoke reads
confirmed year-table export and Ritual Prep navigation. Deployment log:
`.publish/shraddh-readable-deploy.log`. Broader platform test limitations from the
previous release remain recorded separately.

Single result-image sharing deployed (2026-11-07 IST): source `a359c37`, Worker
`bd41dd66-53b8-449d-9e89-79fd79fe9450`. Build/deploy succeeded from an isolated
committed archive with production config and --keep-vars. Existing D1/auth and
organisation settings retained; no database changes. All 39 Ritual browser cases
passed across the initial run and targeted reruns; focused sharing suite 4/4.
The wider platform sweep remains incomplete after 71 passes/3 failures; see the
functionality ledger for exact test evidence and limits. Deployment log:
`.publish/ritual-share-deploy.log`.

Shraddh details layout deployed (2026-11-07 IST): source `79ee6e0`, Worker
`d5391fd7-79ba-4e06-9e92-6ec6f0d52842`. Clear Edit details action, compact
left/right calculation details, and paired mobile Barsi/Shraddh cards are live.
Required build and deployment succeeded from an isolated committed archive using
production config and --keep-vars. Existing D1/auth/organisation settings retained;
no database changes. No tests or browser verification run at user request. Log:
`.publish/shraddh-details-deploy.log`.

Shraddh results cleanup deployed (2026-11-07 IST): source `7859183`, Worker
`ceee36b3-8065-4b8b-b96d-3780be725a03`. Paired Barsi/Shraddh year cards,
removed repeated Next in this year label and duplicate summary/actions, exports
below results. Build/deploy succeeded from isolated committed archive with
production config and --keep-vars; existing D1/auth/organisation settings retained.
No tests or browser verification run. No database changes. Deployment log:
`.publish/shraddh-results-deploy.log`. Initial attempt stopped before publishing
because assets were built outside the archive; corrected release working directory.

Vrat results cleanup (2026-11-07 IST): source `178adcb`, Worker
`747e45f0-9680-499b-8990-452cdffc94e2`, deployed successfully. Existing production
config and `--keep-vars`; D1/auth/organisation settings preserved. No tests/live
browser verification; no database changes. Calendar integration remains deferred.

Vrat selection dropdown (2026-11-07 IST): source `910e289`, Worker
`f6cb5966-dcea-4be5-8dff-73e8fa497998`, deployed successfully. Existing production
config and `--keep-vars`; D1/auth/organisation settings preserved. No tests run
at the user's request; no browser/live verification. No data changes.

Ritual inline location controls (2026-11-07 IST): source `de8e8e2`, Worker
`33e45d37-0d04-4c11-bc16-aae268b6546a`, deployed successfully. Existing production
configuration and `--keep-vars`; D1/auth/organisation settings preserved. No
checks/tests/live verification performed at the user's request. No data changes.

Take a Break icon/border fixes (2026-11-06 IST): source `f3891f7`, Worker
`7f29623a-4878-4761-b6d5-3476a2bcfd6b`, is live. Copilot's three-theme changes
retained. Isolated archive, existing production config and `--keep-vars`;
D1/auth/organisation settings preserved. Build/deploy succeeded; no tests run
at the user's request and no production database changes. Evidence in ledger.

Three-theme parity release (2026-11-06 IST): source `c5f7b7b`, Worker
`0403febd-f20d-476d-b960-eecdb54cd088`, is live. Deployed with the existing
Free production configuration and `--keep-vars`; D1/auth/organisation bindings
are preserved, with no migrations or business/account writes. The focused
cross-app theme run passes 31/31. Build and production-config dry run pass.
Health is 200 (`storage: d1-free`); home and Chambers return 200. The live
Chambers picker exposes only Light, Dark and Deep Black. Versioned theme assets
match the production build: `theme.js` SHA-256
`C34C1B1A124A9254F1539B84DA99C8ADE4F7A24DE387BBD27673416F39A47D82` and
`theme-picker.css` SHA-256
`FF64D23B6E009FDF64B15DDCE270C11B539050CE93F3DF8ACF80B11E4E0E3533`. The full
all-app regression suite was not completed.

Picksy release (2026-11-06 IST): source `22455bc`, Worker
`19f813bd-af41-477c-83db-31345159ac07`, is live. Rename/punchline, three-second
Picksy Pulse and mobile choice controls included; `/decision-wheel` remains.
Isolated archive, existing config and `--keep-vars`; D1/auth/organisation settings
preserved. Build/deploy, live branding, app/navigation asset hashes and health 200
confirmed. Local normal/reduced-motion/remove/undo/edit workflow passes; full
regression deferred. No production database writes.

Theme simplification (2026-11-06 IST): source `91414b3`, Worker
`916fce2d-8b4c-497c-bccb-db27a11bcf3a`, is live. Only Light, Dark and Deep Black
remain. Isolated archive, existing production config and `--keep-vars`;
D1/auth/organisation settings preserved. Build/deploy, shared theme asset hashes
and health 200 confirmed. No database changes; full visual/regression deferred.

Improved Light release (2026-11-06 IST): source `cbc57fb`, Worker
`39dc7099-bcb5-403d-a350-dd3aa5a12ab0`, is live. Isolated archive, existing
production config and `--keep-vars`; D1/auth/organisation settings preserved.
Build/deploy, shared theme asset hashes and health 200 confirmed. No database
changes. Full visual/regression verification remains deferred.

Black theme release (2026-11-06 IST): source `bc7bca4` is live as Worker
`ab18af1a-cb03-4c0c-aa03-704fdbdc277f`. Adds Black & Diamond, Glossy Black
and Deep Black. Isolated archive, existing production config and `--keep-vars`;
D1/auth/organisation settings preserved. Build/deploy, shared theme asset hashes
and health 200 confirmed. No database changes; full visual/regression deferred.

Confessions removal (2026-11-06 IST): source `0f520b3`, Worker
`dfa69c85-5d53-47b0-8579-3b339f06f637`, is live. Existing production bindings
preserved; shared public limiter renamed to `PUBLIC_LIMITER` with the same
namespace/threshold. User explicitly authorised stored-record deletion. Exact
Confessions settings/access/licence/assignment/preference cleanup completed in
local SQLite and production D1; separate remote counts are all zero. No shared
table deletion, bootstrap or legacy mapping. Removed pages/assets 404; no API
handler; homepage references gone. Health/Feedback/visitor reads 200. Full
regression deferred. Evidence and backup/history limits are in the ledger.

Silver theme / footer release (2026-11-06 IST): source `8c8e884` is live as Worker
`b9bb97ad-7ddd-4f8e-aab4-596376d9aa9c`. Isolated committed archive; existing
production config and `--keep-vars`; D1/auth/organisation bindings preserved.
Build/deploy succeeded, shared theme asset hashes match, homepage has three
footer destinations and health returns 200. Full browser/regression checks remain
deferred. No database changes or migrations. Evidence is in the ledger.

Combined Ritual Assist / Moment Studio release (2026-11-06 IST): source
`2dfb69a` is live as Worker `18398433-9d59-44dc-9a77-be511f3cd6fc`.
Isolated committed archive; existing config and `--keep-vars`; preserved
D1/auth/organisation bindings. Production build/deploy and six changed asset
hash comparisons pass; health 200, unscoped records 409, unauthenticated Chambers
401. Full regression remains deferred at the user's request. No migrations or
saved business-data writes. Scope and prior PDF visual evidence are in the ledger.

Ritual Assist range/mobile follow-up (2026-11-06 IST): source `ab1b7fb` is live
as Worker `3cb7d774-2f34-4dfc-afc0-1233ffb1aaeb`. Isolated committed archive;
existing production config and `--keep-vars`; D1/auth/organisation bindings
preserved. Twenty-two focused Node checks and ten browser workflows pass. Live
2/5/10-year groups and matching PNG, all three themes at three widths, four asset
hashes, health/private API boundaries pass with no page exceptions. One stateless
sample calculation; no migrations or saved business/account writes. Full evidence
is recorded in the functionality ledger.

News saved-edition stability follow-up (2026-11-06 IST): source `b47d627` is live
as Worker `cddf2bfc-86e1-4e23-9ad8-c55a78d77992`, retaining the compact place
directory. Isolated committed archive; existing production config and `--keep-vars`.
Six focused News/loading browser workflows and seven News/static checks pass.
Live ten-story loading, three themes at three widths, three asset hashes and
private API/health boundaries pass. Observed saved-edition shift sum falls from
0.603 to 0.022; slow-network LCP still requires monitoring. D1/auth/organisation/
rate-limit bindings retained; no migrations, recovery export or business/account
writes. Full evidence and measurement limits are in the functionality ledger.

Compact browser directory (2026-11-06 IST): source `1c0143a` is live as Worker
`ba36a533-ea06-4b15-86f0-878577eee5c9`, from an isolated committed archive using
the existing production config and `--keep-vars`. All place records/metadata
remain exact. Node keeps canonical data; browser and Worker builds select the
lossless compact mapping. Actual workerd normalization/search parity and live
four-route/location/privacy/hash checks pass. Worker payload is 3,657.31 KiB /
783.48 KiB gzip. D1/auth/organisation/rate-limit bindings retained; no migrations
or business/account writes. Evidence and measurement limits are in the ledger.

Launch hardening release (2026-11-06 IST): source `bcccf29` is live as Worker
`8bd34e7f-fa7f-428a-b7fb-ba6e8ef0a311`, deployed from its isolated committed
archive with the existing production config and `--keep-vars`. Dependency
security updates, common edge response protections, encoded internal-path
denial, minified Worker, shared astrology chunks and stable loading/navigation
are included. Full API/unit checks pass 614/614; exact compiled local D1 checks
pass 5/5. Twenty live routes, private/encoded-path boundaries and four deployed
asset hashes pass. Existing D1/auth/organisation/rate-limit bindings retained;
no migrations, bootstrap, recovery export or business/account writes. See the
functionality ledger and `LAUNCH_AUDIT_2026-11-06.md` for evidence and limits.

Black & Gold glass refinement (2026-11-06 IST): source `507e0f7` is live as Worker
`753775fd-bd26-405e-9d83-ae39a2221fe6` from an isolated committed archive using
the existing production config and `--keep-vars`. Only the opt-in gold screen
stylesheet changes: reflective bevels, blurred header/navigation and floating
mobile home dock. Live responsive/theme-restoration/asset-hash checks pass;
Ritual sections remain available, health is 200 and unscoped records remain 409.
D1/auth/organisation bindings retained; no migrations or business/account writes.
Detailed verification is recorded in the functionality ledger.

Ritual three-section release (2026-11-06 IST): source `de46393` is live as Worker
`0af983ce-71fb-4f89-bfc4-6eea07d3124b`, from an isolated archive with the existing
production config and `--keep-vars`. Vrat/Shraddh/Checklist share a task-first
mobile layout and the restored golden icon. Live calendar calculations, checklist
round trips, three-theme layouts and four asset hashes pass. D1/auth/organisation
bindings remain; no migrations or business/account writes. Health is 200 and
unscoped records remain 409. Detailed evidence is in the functionality ledger.

Black & Gold release (2026-11-06 IST): committed source `2e86864` is live as
Worker `0e9e9f3d-d793-445f-b8a7-8b6fd20bc9d6` from an isolated archive, with the
existing production config and `--keep-vars`. D1/auth/organisation/rate-limit
bindings are preserved; no migration or business/account writes. Focused local
checks and live picker/persistence/colour-restoration checks pass. Live theme
asset hashes match; health is 200 and unscoped records remain 409. See the ledger
for evidence and broader-suite limits.

Calendar-first / Take a Break release (2026-11-06 IST): Worker
`a961949f-5766-4ce7-b74a-612461e3613b` is live from isolated base `75aa941` plus
11 allowlisted source overlays. The existing organisation-enabled production
config and `--keep-vars` retained D1/auth/rate-limit bindings. No migrations,
bootstrap or business/account writes. Live calendar generation, input memory,
puzzle resume, guide forwarding and seven asset hashes pass; health is 200 and
unscoped records remain 409. Detailed evidence is in the functionality ledger.

Ritual Assist density release (2026-11-05 IST): source `b7e3c12` is live as Worker
`d6875c2e-457a-495a-aa1d-0317c56279dd` from an isolated committed archive using
the existing production config and `--keep-vars`. Six density improvements,
personalised checklist sharing/clearing and browser-local calendar field memory
are included. Verification passes 40 Ritual unit/API checks, 46 full browser
workflows, five committed-source workflows and exact-config packaging. Live
checks pass eight asset hashes, 16 bilingual/theme/width states, actual TXT/PDF/
ICS/PNG exports, input restoration, uncertainty guards, health 200 and unscoped
records 409. No migrations, bootstrap, business-data or account/licence writes;
existing D1/auth/rate-limit bindings and unrelated pending edits are preserved.
Evidence and detailed limits are at the top of `FUNCTIONALITY_LEDGER.md`.

Responsive remembrance dashboard (2026-11-04 IST): implementation `0dae606`
is live as Worker `40d34b20-e793-4179-b7cf-31820eb7e895`, using the existing
organisation-enabled config and `--keep-vars`. Four timeframe chips, touch date/
time controls, mobile cards/desktop table and sticky export actions are verified.
14 focused Node/API checks and all 24 browser workflows pass across runs. Live
checks pass ten responsive/theme states, exact dark palette, calculation-free
filtering, ICS/PNG downloads and full-PDF path. Health 200; unscoped records 409.
No migrations, bootstrap, business-data or account/licence changes; bindings and
vars preserved. Evidence: `.publish/ritual-dashboard-{deploy,live}.log`.

Festival audit correction (2026-11-04 IST): implementation commit `196450e`
is live as Worker `4336fbc9-c710-4d37-8e71-e239bdcaa375` using the exact
organisation-enabled config and `--keep-vars`. All 30 focused Node/API checks,
23 Ritual Assist browser workflows, dry run and live verification pass.
Live Holi 2027 remains confirmation-only, with reminder disabled and no image
inclusion; resolved festival ICS and selected-year PNG downloads pass. Health
200; unscoped records 409. No migrations, bootstrap or account/business writes.
Existing bindings and vars preserved. Details: `RITUAL_FESTIVAL_REVIEW_2026-11-04.md`
and `.publish/ritual-audit-{deploy,live}.log`. Earlier Holi certainty is superseded.

Ritual Assist compact exports/year dropdown/optional festivals (2026-11-04 IST):
Worker `684e1328-5daa-4247-9ba0-44908b1bc15d` is deployed with the exact
organisation-enabled production config and `--keep-vars`. All 29 focused Node/API
checks and 23 sequential Ritual Assist Chrome workflows pass. Live verification
passes optional festival filtering and ICS, collapsed image preview, selected-year
PNG download and eight responsive theme layouts. Health 200; unscoped records 409.
No migration, bootstrap, account/licence or business-data writes; existing bindings
and variables preserved. No commits made. Full evidence/limits in the functionality
ledger and `.publish/ritual-polish-{deploy,live}.log`. This supersedes the prior
full-eleven-year PNG presentation; complete calendar/PDF remains available.

Ritual Assist Shraddha/Barsi 10-year exports (2026-11-04 IST): User authorised
commit/deploy. Commit `ec93a3e` is live as Worker
`51f67894-89c0-4066-b1c5-70ecff89410f`, deployed with `--keep-vars` using the
exact organisation-enabled production config. The next Barsi/Samvatsari and
Pitru Paksha Shraddha are separately highlighted. Print / Save PDF includes all
11 displayed years and expanded tithi/Aparahna calculations; preparation-pack
print remains isolated. The locally rendered bilingual PNG includes both
observance columns, dates, calculations and a minimal Sushant Synapse brand
footer, without death inputs. Focused Node checks pass 22/22 and all 22
Ritual Assist browser workflows pass. Production calendar, module, stylesheet
and health routes return 200; unscoped `/api/records` remains 409. Existing D1,
rate-limit bindings and vars are retained; no migration, account or
business-data changes.

Ritual Assist share-card release (2026-11-04 IST): user authorised commit/deploy.
Commit `5e9babe` is live as Worker `f054ce01-1ac5-4bc9-8deb-5a872e760bbc`,
deployed with `--keep-vars` using the exact production config. The Vrats & dates
calendar exports a compact bilingual Panchang-inspired PNG with the Sushant
Synapse logo/name footer. Production calendar, module, stylesheet and health
routes return 200; unscoped `/api/records` remains 409. The full 21-workflow
Ritual Assist browser suite and 6 observance/export checks pass. No migration,
binding/configuration, account or business-data changes.

Admin theme toggle and Moment Studio language-menu correction (2026-11-01 IST):
Commit `c3df781` is live as Worker version
`bd8c9261-1d95-4e7d-a389-b286e11dc047` with `--keep-vars`. Admin, Super Admin
and both audit routes use the shared theme toggle with no local dropdown; the
Moment Studio Cards language label is `EN` without disclosure markers. All 37
selected Admin/Moment Studio browser tests and 5 isolated D1 organisation/browser
checks pass. Production-config dry run passed. Live health is 200 and unscoped
records remain 409. No migration, binding/configuration, account or business-data
changes.

City/calendar release (2026-10-31 IST): user authorised commit/deploy. Commits
`6c778d4` and mobile-spacing correction `5d6e8fe` are live as Worker
`f67452c5-27d9-4c15-a097-564353adce3f` with `--keep-vars`. Live city/GPS Vrat
calculation, Hindi draft retention, real ICS output, accessible ten-year table,
Kundali/Matching/Time Machine city suggestions and eight width/theme states pass.
Health 200, unscoped records 409, zero page errors. Synthetic inputs only; no
migration, settings/accounts or business-data changes. Full evidence and the
resolved initial spacing issue are in `docs/FUNCTIONALITY_LEDGER.md` and
`.publish/city-calendar-corrected-{deploy,live}.log`.

Home-page correction (2026-10-31 IST): user authorised deployment. Commit
`9f097d7` is live as Worker `c5714621-114c-4350-9e2d-bf89458fa99e`, with
`--keep-vars`. The redundant task-label strip is absent from both static and
hydrated home pages. Live search, all 14 public cards and eight width/theme
layouts pass with no browser errors. Health 200 and unscoped records 409.
No migration, configuration/account or business-data changes. Evidence:
`.publish/home-strip-correction-{deploy,live}.log`.

Ritvayam readings and workflow release (2026-10-31 IST): user authorised
commit/deploy. Commits `df44c19` and `5d764f4` are live as Worker
`da042078-7891-4d12-a4ba-897eb33824a8`, deployed with `--keep-vars`.
Live Matching passes both chart-selected readings in three languages, one scope
note, stable scores, consent cleanup and 24 responsive theme states. Native
Kundali and Rashifal, task shortcuts and signed-out app intent pass. Health 200,
unscoped records 409 and zero browser errors. Synthetic inputs only; no migration,
configuration/account/licence or business-data changes. Evidence and local tests:
`docs/FUNCTIONALITY_LEDGER.md`, `.publish/ritvayam-readings-{deploy,live}.log`.

Shraddha/Barsi location-picker and cleanup release (2026-10-31 IST): user
authorised commit/deploy. Commits `ac65a47`, `3382b06` and packaging correction
`e02e3f5` are live as Worker `e38ecaf3-e39f-446e-ba5b-c95e23cf74b2`, deployed
with --keep-vars. No migration, configuration/account or business-data changes.
Live synthetic city-ID calculation and Chrome device-location/manual-city flow
pass; directory/assets, eight width/theme layouts, both AI-free Moment Studio
editors and expired-preset removal are verified. Health 200, unscoped records 409,
zero page errors. No production accounts, real GPS/personal data or business
writes. An initial JSON-module packaging issue was found live and corrected;
the final transformed-module regression and live verification pass. Evidence:
`.publish/ritual-location-corrected-deploy.log`, `.publish/ritual-location-live.log`.
This supersedes historical local-only/removal-not-deployed statements below.

Curio utility-growth release (2026-10-31 IST): commit `640e4db` is deployed as
Worker `fcc3df9c-bea0-4bb5-9c6c-aacd9ee82eac` following explicit user authorisation.
Photo preparation and public utility discovery improvements preserve all licence,
role, tenant, schema and app-availability boundaries. Exact-config deployment
passes with `--keep-vars`; no settings/accounts/business records changed.
Live synthetic-image verification passes actual PNG/WebP exports, exact crop
pixels, JPEG density, size diagnostics, eight width/theme layouts and 14 public
utility sitemap entries; private/noindex routes remain excluded from the addition.
No page errors, business writes or production-account use; health 200 and unscoped
records 409. Evidence: `.publish/curio-growth-deploy.log`,
`.publish/curio-growth-live.log`.

Moment Studio historical releases (2026-10-31 IST): template helper `42cfda0` / Worker `aacfff16-6229-4f57-9d34-9c3b581b98ee`, then gated AI `2d80b9a` / Worker `d99da508-da11-4ca4-aba9-c26a5569e165`. AI was subsequently removed from local source; removal has not been deployed. Production data/settings were preserved.

Private-product account presentation release (2026-10-31 IST): implementation
commit `1c250ec` is deployed as Worker `efbf18db-3b60-4904-a7dd-e9ebc080d731`.
Product-specific account cards and admin wording retain existing access projections
and permissions. Exact-config dry run/deploy pass with `--keep-vars`; no migration,
configuration, account/licence or business-data changes. Fresh isolated verification:
5/5 API and 11/11 focused browser workflows. Live read-only checks pass new account
copy/module delivery, 18 signed-out layouts, admin/account/auth routes, health 200
and unscoped records 409, with no page errors, writes or production-account use.
Evidence: `.publish/product-release-{api,browser,dryrun,deploy,live}.log`.

Organisation administration redesign release (2026-10-31 IST): implementation
commit `0793c7c` is deployed as Worker `24b9ccf0-09bf-4aca-81fe-d7f855c59959`.
User explicitly authorised commit/deployment after the local-only review. Exact
production-config dry run and deploy passed with `--keep-vars`; bindings, settings,
accounts and data are preserved. No migration, bootstrap or licence/business write.
Local evidence: 38 API checks, 5 local D1 checks and all 21 admin browser scenarios
verified across final/recovery runs. Live checks use no production accounts and
submit no writes: admin/Super Admin/account delivery, new presentation module,
18 signed-out width/theme layouts, sign-in/account redirect and unauthenticated
boundary pass. Health 200; unscoped records 409; no page errors. Authenticated
workflows were verified only in isolated temporary fixtures. Evidence:
`.publish/admin-release-{dryrun,deploy,live}.log`; scope/limits in the ledger and
`apps/admin/README.md`.

Committed production release (2026-10-31 IST): implementation commit `8a21191`
is deployed as Worker `daa2d986-e138-493d-b451-f42c2b101181`, with `--keep-vars`.
This supersedes the historical uncommitted checkpoints below. Focused checks pass
15/15. Live footer verification passes 18 routes/72 layouts; learning/navigation
passes 54 layouts, bilingual content/downloads, history, source cleanup and public
notices. Health 200; unscoped records 409; no page errors or business writes.
Organisation/D1 bindings remain; no migration, bootstrap or account/licence change.
Evidence: `.publish/platform-committed-release-{deploy,footer,learning}.log`.

Shared footer verification release (2026-10-31 IST): Worker
`e3d21043-5406-42c9-bf4e-60e124236453` deploys the uncommitted canonical footer
across shared-shell pages, including generated Ritvayam pages. Production dry run
and deployment passed with `--keep-vars`; no migration or business-data changes.
Git HEAD remains `ec6f37a`. Local composition checks pass 7/7; Chrome passes 18
routes and 72 width/theme combinations. Live Chrome also passes all 18 routes and
72 layouts, including production account redirects, print hiding, health 200 and
unscoped records 409, with no page errors. The initial release omitted account
templates; the final release above corrects that production-only discovery.
Evidence: `.publish/footer-dryrun.log`, `.publish/footer-final-browser.log`,
`.publish/footer-final-deploy.log` and `.publish/footer-live-final.log`.

Source display verification release (2026-10-31 IST): uncommitted cleanup is
deployed as Worker `1dc78702-5ae0-46be-84d4-ccdaf2c24f32`, after a production-config
dry run, with `--keep-vars`. Required credits and optional research links remain;
unnecessary publisher branding and provider-specific disclaimers are removed.
No migration, account/licence change or business-data write. Git HEAD remains
`ec6f37a`. Live Chrome verifies citation cleanup, updated public notices, Hindi
learning/downloads, navigation and 54 light/dark layouts; health 200 and unscoped
records 409; no page errors or business writes. Evidence:
`.publish/source-cleanup-{dryrun,deploy,live}.log`.

Latest verification release (2026-10-31 IST): uncommitted mobile/navigation and
Ritual Assist learning changes are deployed as Worker
`a0fc697f-f684-4d95-9eca-f748fb4e3aab`, using the production configuration with
`--keep-vars`. Git HEAD remains `ec6f37a`; the user explicitly prohibited commits.
The production-config dry run passed. Organisation mode, D1 bindings, rate limits
and existing records/accounts remain in place; no migration or production business
write was included. Source scope, test evidence and live verification are recorded
in `RITUAL_LEARNING_REVIEW_2026-10-31.md` and
`MOBILE_NAVIGATION_REVIEW_2026-10-31.md`.
Live learning/navigation checks, 54 layout combinations, health 200 and unscoped
records 409 pass, with no page errors or business writes. Evidence:
`.publish/ritual-learning-mobile-{dryrun,deploy,live}.log`.

Latest Ritvayam readings and featured demo release (2026-10-31 IST): commit
`e1b117a` is deployed as Worker `d667f36f-dbda-42b0-a5b3-ed3ab4f16d09` with
`--keep-vars`. Kundli/Dasha prose uses admitted natal placements; matching explains
eight factors plus separate partnership placements; Rashifal exposes actual sampled
planetary evidence. The demo opens with Ritual Assist, Moment Studio and Ritvayam,
then a language-switching example, with thirteen scenes overall. Language samples
preserve actual shared preferences and respect each app's content language support.
Production dry-run, live demo checks across 32 layouts and 5/5 live Vedic Chrome
workflows pass. Native report downloads/print, matching language parity, private
saved inputs, updated bundle contents, no page errors, health 200 and unscoped
records 409 verified. Live mobile screenshots reviewed. No migration, account,
licence or business-data writes; organisation/D1/rate-limit bindings preserved.
Evidence: `.publish/ritvayam-showcase-release-{dryrun,deploy,live-final,live-browser}.log`.

Latest Ritvayam visual/copy release (2026-10-30 IST): deployed from the working
tree at the user's request as Worker `a92abf1b-7e9a-4721-a8e1-11144d7790ef`
with `--keep-vars`. Home tile uses shared dark-theme tokens; matching uses more
formal factor explanations in English, Hindi and Gujarati. Production dry-run,
3/3 narrative checks and 3/3 P15 Chrome workflows pass. Live Chrome verifies
390/1440px dark colours, no overflow, updated matching bundle and no page errors;
mobile screenshot reviewed. No migrations or business-data writes. Evidence:
`.publish/verify-ritvayam-release.cjs`, `.publish/ritvayam-live-dark-{390,1440}.png`.

Latest Pandit Booking usability release (2026-10-30 IST): `a41b1e0` deployed as
Worker `d7173d53-9a15-4d92-8645-3c463b58f7a7` with `--keep-vars`. Role-scoped
setup guidance, visual availability/preparation editors and conditional chat
updates preserve drafts and enforce live access checks. Full checks 581/581,
Chrome 6/6 and production dry-run pass. Live Pandit/Customer setup, conditional
updates and 48 language/theme/width layouts pass; health 200, unscoped records
409, no page errors. No migration, licence/assignment or production business-data
changes. Existing test accounts and restricted-pilot boundaries are preserved.

Latest Pandit Booking language release (2026-10-30 IST): `e8b78cd` deployed as
Worker `7ddc1071-8471-430b-aa7a-f76fa33e12fc` with `--keep-vars`. Hindi/Gujarati
interface completion, preserved drafts/user content and canonical checklist input
pass 13 focused API/language, 15 export/edge and 4 Chrome workflows. Live language
pages, sixteen theme/width layouts and translation assets pass. Health 200,
unscoped records 409; no new migration, licence/assignment or booking writes.
Broad onboarding remains gated; see `PANDIT_BOOKING_PRODUCTION.md`.

Pandit Booking restricted pilot (2026-10-30 IST): commit `5352fa1` is deployed as
Worker `309b1aba-7e7d-4db3-8c64-783761decd2a`, preserving variables and bindings
with `--keep-vars`. Only additive migration 0009 was applied. Pre/post exports
restore successfully; all existing rows and organisation checksums are retained
(one additional sign-in audit entry appeared during live activity). No app licence,
assignment, organisation bootstrap, legacy mapping or customer booking was created.
Health, page/index and unscoped-record denial checks pass. The initial English
release and subsequent language completion are distinguished in the functionality
ledger. Operator activation and remaining broad-launch gates are documented in
`PANDIT_BOOKING_PRODUCTION.md`.

Latest private-app release (2026-10-29): Chambers, Tournament Lite, BatchFee Lite
and DIGITAL SAMAJ now use organisation licence/membership/assignment checks.
Additive migrations 0007/0008 and one explicit, revision-326 legacy mapping preserved
the academy's three fee events and existing community; verified revision 327.
Worker `9132b61a-23fb-4fac-8dd3-46aa787bdc17` deployed with `--keep-vars`.
560/560 full checks, 5/5 exact-bundle D1/browser and 13 live read-only checks pass.
Pre/post exports verify 76 existing tables unchanged; new recovery verifies too.
Do not rerun the mapping or roll back to unscoped APIs. Evidence and limitations
are at the top of the functionality ledger. No commit/push in this release.

Latest matching correction (2026-10-27, no commit): Worker
`6723fe3c-eb92-4612-938d-cc2ac19d8121` fixes the generic unavailable error for
recorded-minute birth pairs. Pada-only edges calculate normally; meaningful Moon
boundaries show classification-dependent score ranges and the affected person.
All nine boundary/language combinations pass live. Full checks 554/554, focused
model/Worker checks 11/11, and existing matching browser workflows passed before
release. Deployed with --keep-vars; D1, organisation mode and rate limits preserved.
Health 200, unscoped records 409; private birth processing headers retained.
No commit/push, migration, bootstrap or production business-data writes.
Evidence: `.publish/ui-ux-audit/matching-boundary-live.log` and functionality ledger.

Latest UI/UX release (2026-10-27): User requested deployment without committing.
Worker `85bb377c-53f6-43c0-bcdd-16f550234167` publishes the verified working tree
with `--keep-vars`; HEAD remains `c17f185` and no commit/push was made. Shared
task/native-name discovery, Matching explanation/disclosure/focus improvements,
narrow Timetable steps and Arena shared materials are live. Six HTTP checks and
five read-only browser flows passed. Health 200; unscoped records 409; matching
privacy headers retained. D1, organisation mode, rate limits and variables were
preserved. No migration, bootstrap, account change or business-data write.
Evidence: `.publish/ui-ux-audit/deploy-production.log` and
`live-verification-final.log`. Full audit and local verification are recorded in
`docs/UI_UX_REVIEW_2026-10-27.md` and the functionality ledger.

Latest everyday Kundli release (2026-10-25): Worker
76651b55-6e09-41ca-88ca-f972935bf07c. Reading-first en/hi/gu life topics and
computed Dasha-period themes precede grouped charts/timing/advanced tools. Native
menus, human-readable review, keyboard focus and compact saved-input library
refine the mobile flow. Interpretations are labelled traditional/editorial;
numeric kernels, saved-input schema and APIs are unchanged. Four model checks,
26 browser workflows, 20 production-export checks and 2 live checks pass.
Deployment preserved variables/D1/organisation bindings with --keep-vars.
Health 200; unscoped records 409. No schema or production record changes.

Latest compact launcher release (2026-10-25): Worker
17621f48-e12f-4324-bb00-dfa7fcc5579f. Public/workspace cards share a compact
88px icon/name presentation with 3/4/5/6 responsive columns. Existing metadata,
ordering, access enforcement, routes, header and dock remain. Live verification
passed across 320/360/390/430/600/768/900/1024px, light/dark, shared languages,
search and app launch. Deployed with --keep-vars and preserved organisation/D1
bindings. Health 200; unscoped records 409. No schema or production data writes.

Latest RITVAYAM browser-saved inputs release (2026-10-25): Worker
b9652d40-1890-41af-aa10-2804b1d7f992. Explicit Save Kundli retains validated
birth inputs and optional name in browser storage only; reports are recalculated.
Kundli birthplace is one searchable city/state combobox. All 19 exported-page
checks and live Gujarati save/reload/reopen/recalculate/delete pass, without
birth-data API requests. Deployed with --keep-vars and preserved D1/organisation
bindings. Health 200, unscoped records 409; no schema or production data writes.

Latest RITVAYAM mobile date/time release (2026-10-25): Worker
1f4c6450-934d-4338-ba44-02401b1473dc. Shared direct day/month/year and
12-hour AM/PM controls now serve Kundli, matching and Time Machine. Deployed
with --keep-vars, preserving organisation/D1 bindings. Live mobile Gujarati,
distinct-record swap/clear and exploration action synchronization passed.
Health remains 200; unscoped /api/records remains 409. No production data writes.

Latest RITVAYAM/global interface release (2026-10-25): main implementation
da601fb, signed-out home coverage 451abdd and production organisation-gate
follow-up c41ba11. Final Worker 6f6bbfdf-53f6-44c7-88ba-3f81ed436898 deployed
with --keep-vars. Astrology branding/home mark and gochar-8 familiar readings are
live. One shared English/Hindi/Gujarati menu, 1,000 authored interface entries,
retained preference precedence, all-header script delivery and Gujarati calendar
replace the earlier partial implementation. The beta modal hosts the same menu.
Private records, outputs, source articles and uncatalogued legal/domain prose are
not claimed automatically translated. No translation service or birth submission.
Production-only Chambers organisation entry is translated and verified through
an isolated organisation-mode fixture (1/1), preserving account input.
Focused Node 26/26, final Vedic export Chrome 18/18, platform Chrome 21/21 and
public-tool workflows 10/10 pass; targeted follow-ups include data preservation,
Gujarati calendar and the real organisation gate. Initial live release passed
5 reading scenarios and 2 cross-tab/input scenarios. Final live navigation audit
passes all 28 routes plus reload/Back/stale-link checks (1 cumulative scenario).
Healthz, Chambers and Rashifal pages 200; unscoped /api/records 409. Vedic privacy
headers, production variables, organisation mode, D1 and rate limits preserved;
no migrations or production business-data writes. Evidence: functionality ledger,
docs/INTERFACE_LANGUAGE_AUDIT.md and .publish/ritvayam-final-navigation-live.

Latest everyday Rashifal release (2026-10-25): implementation 29c8455, Worker
4b4188f7-99b9-4bcb-a6a1-933c5e646ab5 deployed with --keep-vars. Gochar-7 adds
the user's twelve light/dark sign illustrations and plain-language house-theme
suggestions in en/hi/gu. Technical evidence remains in one expandable section.
Suggestions are original editorial interpretation, not validated personal
life-event predictions. Numerical engine and shared settings unchanged.
Focused Node 14/14, final outlook recheck 3/3, preview scenarios 5/5 and final
production-export Chrome 18/18 pass. Focused live Chrome 5/5 passes; healthz/page
and sampled theme illustrations return 200, with correct image/webp type.
Private-page CSP/no-referrer retained; unscoped /api/records 409. Production
variables, organisation mode, D1 and rate limits preserved; no migrations or
business-data writes. Scope: docs/vedic/RASHIFAL_EVERYDAY_UX.md. Evidence:
.publish/rashifal-everyday-live.

Latest shared settings release (2026-10-25): implementation 0d854d1, Worker
446a7be4-105c-4f3e-863b-3b12c32877a4 deployed with --keep-vars. The existing
shared header owns interface language and theme globally. Generic language
adapters replace Vedic's separate menu/preference observers; legacy preferences
migrate, cross-tab changes synchronize and birth inputs survive translation.
Unsupported translations retain the preferred language with an English fallback.
Portal's redundant theme startup/media writes are removed. Readable Rashifal
predictions and calculations remain. Shared platform Chrome 7/7, Vedic export
Chrome 16/16, migration 1/1 and focused Node 9/9 pass. Live Vedic Chrome 17/17
and cross-app/tab settings 1/1 pass. Healthz/page 200; private-page CSP and
no-referrer retained; unscoped /api/records 409. Existing production variables,
organisation mode, D1 and rate limits preserved; no migrations or business writes.
Evidence: .publish/global-settings-live-vedic and
.publish/global-settings-live-cross-app.

Latest Rashifal timing release (2026-10-25): implementation 1f86c5e, Worker
c2577285-ce70-4113-9bfb-a99830bf81bb, deployed with --keep-vars. Gochar-5 adds
calculated IST sign/screen-edge changes with per-Rashi before/after rules and
blockers. Browser Worker keeps the UI responsive; blocked Workers use the same
private local calculation. Root convergence is not certified physical accuracy;
disputed rules and unresolved contacts remain explicit. Contract:
docs/vedic/TRANSIT_TIMELINE.md. Focused Node 26/26, local Chrome 5/5, final
production-export Chrome 15/15 and live Chrome 15/15 pass. Healthz/page/worker
200; privacy headers retained; unscoped /api/records 409. Existing production
variables, organisation mode, D1 and rate limits preserved; no migrations or
business-data writes. Evidence: functionality ledger and
.publish/rashifal-timeline-live.

Latest Vedic reading/header release (2026-10-25): implementation b7adca9,
Worker 1bfc1d22-e30f-4bed-ae21-1e51dd507c1c deployed with --keep-vars. All four
screens use the shared platform header and one settings menu/control per type.
Rashifal gochar-4 replaces duplicated topic text with a calculated summary and
nine unique graha observations. Numerical engine and private tab-only processing
remain; shared chrome skips account/visitor requests on these pages.
Focused Node 21/21, local reading Chrome 5/5, existing shared header Chrome 6/6,
final production-export Chrome 13/13 and live Chrome 13/13 pass. Healthz/pages
200; unscoped /api/records 409. Existing variables, organisation mode, D1 and rate
limits preserved; no migrations/business writes. Evidence: functionality ledger
and .publish/vedic-unified-live. Exact change timing and independent traditional,
astronomy/source and translation acceptance remain pending.

Latest homepage update (2026-10-25): f7452fd removes the duplicate small
Rashifal tile while preserving its calculated full-width card and app access.
Worker 1f361d63-8c91-4853-8766-9b3ec1b1bcf9 deployed with --keep-vars;
organisation mode, existing variables and D1 bindings preserved. Catalogue
checks 3/3, homepage Chrome 6/6, production-export Chrome 2/2 and live Chrome
2/2 pass. No migrations or business-data writes. Vedic content/calculation audit:
docs/vedic/CALCULATION_AND_CONTENT_AUDIT.md; its fix sequence remains proposed.

Latest Rashifal calculation release (2026-10-25): implementation bf0dd07, Worker
b99e74dc-db70-481d-b5cf-967c8746e1cc, deployed with --keep-vars. Replaces four
generic groups with nine-graha, three-hourly Moon-sign house/Vedha calculations.
All twelve signs are live-tested; Chrome 6/6 and health/privacy/private-API checks
pass. Full Node/API regression 536/536; 17 local/production browser scenarios pass.
Unresolved rules are withheld and independent traditional/translation acceptance
remains pending. Source/sampling limits: docs/vedic/RASHIFAL_CALCULATION.md.
Existing production variables, organisation mode, D1/rate limits retained; no
migrations, business writes or new birth storage. Evidence:
.publish/rashifal-calculation-live and the functionality ledger.

Latest homepage release (2026-10-25): implementation e01b344, Worker
8b0c67f7-f075-4561-9e04-4895015b15a0. Rashifal & Kundli calendar feature replaces
the redundant Daily Satire teaser; legacy daily URLs redirect to the Arena entry.
Final live Chrome 2/2 and HTTP 6/6 pass, including calendar/fallback/navigation,
health, sitemap cleanup and unscoped private-API denial. Variables, organisation
mode, D1 and rate limits retained with --keep-vars; no migrations/business writes.
Calendar convention, privacy and preserved editorial scope: docs/vedic/HOME_CALENDAR.md.

Latest Rashifal UX release (2026-10-25): implementation fd4dafa, Worker
43dc1af9-cafd-4438-9131-66874a8d127b, deployed with --keep-vars. Final live
Chrome 5/5 passes, covering the four Vedic screens and Rashifal mobile languages,
themes, layouts and privacy. Health/page 200 and unscoped /api/records 409.
Production variables, D1/organisation bindings and rate limits preserved; no
migrations or business writes. Competitive review and bounded design decisions:
docs/vedic/RASHIFAL_UX_RESEARCH.md. Full verification is in the functionality ledger.

Rashifal UI release (2026-10-25): commit 93222c8, Worker
ab72a6b9-dbcd-4fde-b063-02bb303b3a00, deployed at the user's request and live
read-only Chrome smoke 1/1 passed. Existing production variables, organisation
mode, rate limits and D1 bindings retained with --keep-vars; no migrations or
business writes. Subsequent research-led UX verification/release is tracked in
FUNCTIONALITY_LEDGER.md and docs/vedic/RASHIFAL_UX_RESEARCH.md.

Latest production release (2026-10-25): public Vedic verification preview,
implementation 46c81a6 plus no-transform privacy correction 420572b, Worker
0ad599ab-aaa6-4ff4-8a71-a5c15bfa8e70. User explicitly authorised production testing.
One catalogue card and four browser-only screens are live at /rashifal-kundli.
Final live browser 4/4 and settled HTTP 28/28 pass; no hosting beacon injection,
protected API boundary retained and assets match the build. Existing variables,
organisation mode, D1 bindings and rate limits preserved. No migrations, bootstrap
or business-data writes. Source/traditional/editorial acceptance remains open.
Evidence and continuation: docs/vedic/PROGRESS.md. Previous releases below are
historical; their Vedic-404 status is superseded by this authorised preview.

Latest production release (2026-10-25): Vedic internal implementation and Ritual
shared-engine integration commit b933ef2, Worker
fff881cb-1375-41d7-b769-abd63726751f. Organisation-enabled production dry run and
deployment passed with --keep-vars. Live home/health/Ritual return 200; engine
bytes match the build, unscoped records remain 409 and Vedic remains 404.
No migrations, bootstrap or business-data writes. Vedic public availability
remains blocked by source/review/hosting acceptance and missing public integration.
Evidence: .publish/vedic-production-deploy.log and vedic-production-live.json.
Earlier releases below are historical.

Live on 2026-10-17 at `https://apps.sushantsynapse.com`.
Current production release (2026-10-19): Tournament organisation integration
`e461ec3`, initially Worker `2a26cf1a-9fb2-4207-8d94-66a46348f1d4`. Scoped
Tournament APIs, account launch, licences and staff assignments are live. D1
migration 0006 and a guarded, offline-verified patch preserve four tournaments
and restore their existing organiser to the current organisation. The four
ownership links are additive; original event bytes, accounts and Chambers data
compare exactly before/after. No legacy Chambers mapping or bootstrap repeated.
Full checks pass 360/360, 25 browser regressions plus final focused checks pass;
live guest/fixture browser checks and private recovery verification are recorded
in the functionality ledger. Existing production variables/bindings preserved.
Setup: `docs/TOURNAMENT_ORGANISATION_SETUP.md`. Invitation/hierarchy redesign is
deferred. Final documentation republish identifier is recorded in
`.publish/tournament-documentation-deploy.log`.
Current production release (2026-10-19): beta notice implementation `57fdffc`,
initially Worker `084a3680-7727-4cb4-b41b-d5073a9a5f37`, with a shared footer
note, first-visit English/Hindi acknowledgement and explicit WhatsApp reporting.
Acknowledgement is a browser preference, not an authority/consent audit or legal
waiver. Full API/build checks pass 359/359; 62 browser workflows are covered
across runs/reruns. Live read-only checks pass six fresh-entry routes, 20 pages,
160 layouts, asset parity, readable legal/no-JavaScript pages and protected APIs,
without page errors or business writes. Existing D1/auth bindings, organisation
mode, variables and rate limits retained; no migrations, recovery operations or
APK changes. Evidence: `.publish/beta-production-deploy.log`,
`.publish/beta-live.json` and the functionality ledger. This documentation is
included in a follow-up republish of the same implementation; the final runtime
identifier is recorded in `.publish/beta-documentation-deploy.log`.
Prior production release (2026-10-19): loading improvements through `decfd31`,
initially deployed as Worker `d3b6cdd9-281a-46d8-bf3c-dfc14f117013`. Public
asset dependency fingerprints, app-specific premium CSS, export minification and
retired News/artwork cleanup are live. All 358 API/build checks and 51 browser
workflows covered across runs/reruns; live read-only verification passes 20 pages,
160 responsive layouts, 86 asset matches, cache reuse, module execution and
private/hidden boundaries, without page errors or production browser writes.
Existing D1/auth bindings, variables, organisation mode and rate limits retained;
no migrations or business-data changes. Release documentation is included in a
follow-up republish of the same implementation. Final runtime identifier is
recorded in `.publish/loading-documentation-deploy.log`; initial deployment and
live evidence are `.publish/loading-production-deploy.log` and
`.publish/loading-live.json`. See the functionality ledger.
Prior production Worker: `edfd733f-decb-497d-ba3a-44ee039791f2` (2026-10-19),
republishing committed Feedback source/documentation `b97d0b3` at the user's
request. Variables, D1 binding, organisation mode and rate limits preserved;
no migrations or stored-data changes. See the functionality ledger and
`.publish/feedback-latest-deploy.log`.
Prior production Worker: `03da1fe6-ee86-4ad3-9fe0-82c0a7368813` (2026-10-19),
from public Feedback `c1615d7`, pushed to main. Public search, browser votes,
requests/comments and administrator moderation use existing D1 settings;
organisation mode requires current platform Super Admin for moderation. No schema
migration or private business-data changes. All 356 API checks covered across
runs/rerun, 3 Feedback Chrome and 11 shared catalogue/shell Chrome checks pass.
Live read-only checks pass page/API/cookie/navigation, eight responsive theme
layouts and private/hidden API boundaries, without page errors or live writes.
Production variables/bindings preserved. See functionality ledger for evidence.
Prior production Worker: `3dea7884-350e-4178-be4c-479ab7344291` (2026-10-19),
from Android download fix and verification `63a41ab`, pushed to main. Updated
ledger published; native download correction ships separately in signed APK
1.0.1/code 2. Real certificate logo/signature uploads and PDF/PNG bridge exports
pass live read-only Chrome verification with no page errors. All 349 API and
eleven Studio workflows covered across runs/reruns, plus isolated wrapper workflow,
bridge and 26 Java policy checks. No Android device/emulator available; native
picker/Save as and installation remain unverified. Production bindings/variables
preserved; no migrations or stored-data writes. See functionality ledger.
Prior production Worker: `e8d4e107-d65f-4758-a577-3836bb9bc470` (2026-10-19),
from wrapper source/review `221b8e2`; updated ledger published and read-only
availability/access checks passed. APK remained separate from website deployment.
Prior production Worker: `da790fe8-2d64-43cd-a1e1-d74f93ad4940` (2026-10-19),
from heading wording `0ccf0cf`, pushed to main. Static/dynamic “Explore apps”
heading and versioned discovery/language assets verified live in HTTP/Chrome,
with no browser errors or forwarded writes. Production variables and bindings
preserved; no migration or stored-data changes. See the functionality ledger.
Prior production Worker: `5d87a97e-4c2f-41a4-b7aa-e6eacd2af446` (2026-10-19),
from catalogue cleanup `0ee925c`, pushed to GitHub main. Unimplemented Projects,
Finance and Knowledge placeholders removed. All 349 Node/API checks and fourteen
portal Chrome workflows pass across runs/reruns. Live read-only asset/catalogue/
finder checks and eight responsive theme layouts pass without browser errors.
Production variables and D1/auth bindings retained; no migration or data changes.
Evidence: `.publish/catalogue-cleanup-live.json` and the functionality ledger.
Prior production Worker: `296a2388-796f-4043-b83f-32305a98bec0` (2026-10-19),
from shared browser helpers `b5f93c8`, including static caching `4b76320`.
Shared download/ZIP/CRC32/HTML escaping preserves app-specific timing, ZIP flags
and scoped access behavior. Full Node/API checks pass 349/349, selected Chrome
workflows 18/18, plus 28 production-style local layouts. Live read-only checks
pass eight helper asset matches, sixteen responsive layouts, shared module
execution, immutable asset headers, uncached private/API/error responses and
Chambers bootstrap ordering, with no browser errors or missing versioned assets.
Visitor write attempts are blocked; no production account was used. Existing
D1/auth bindings and variables retained; no migration or stored-data changes.
Evidence: `.publish/shared-helpers-live.json` and the functionality ledger.
Prior production Worker: `deafd24e-522f-4d8a-9fd2-e5740334a9e1` (2026-10-19),
from homepage CSS/duplicate-helper cleanup `de4cb81`. Home CSS is 12.60% smaller
before compression. Live read-only checks pass five asset matches, fourteen
public cards, eight theme/width layouts, simulated account navigation and public
cross-app navigation with no browser errors or attempted preference/launch writes.
Account/Chambers entry pages respond successfully. Production bindings/variables
preserved; no database migration or account/data changes. Evidence:
`.publish/css-cleanup-live.json` and the functionality ledger.
Prior production Worker: `75ad93ab-a3aa-4320-aeb8-899f9a6a1a84` (2026-10-19),
from Pocket Pause removal `5b42252`. App code, tests, package, static routes and
discovery links removed; Take a Break retains seven activities. Live read-only
checks confirm six retired URLs return 404, updated home/hub/Focus/showcase and
no page errors. Production bindings/variables retained; no migration or account
data changes. See the ledger for local verification and historical boundaries.
Prior production Worker: `bd1e2fed-1ab6-4786-afb2-a94f052bb8a9` (2026-10-19),
from Arena portrait crop correction `40dddcf`. Four five-row character sheets
now show one portrait in default and reaction states. All thirteen profiles pass
104 local theme/width layouts plus 26 live layouts and deployed CSS parity.
Focused API checks pass 16/16. Production bindings and variables retained;
no migration or stored data changes.
Prior production Worker: `98fd8b58-65ed-4d5e-8539-58080b91bf8e` (2026-10-19),
from unified app discovery `5f045e3`. Guests and signed-in accounts share one
registry, card renderer and home/search/navigation catalogue. Account capabilities
and server permissions remain separate; existing favourites/history are preserved.
Portal/navigation/performance browser checks pass 28/28, supplementary catalogue
checks 4/4. Live read-only checks confirm fourteen guest cards, matching simulated
account cards through intercepted GET responses, eight responsive theme layouts,
three asset matches and cross-app navigation, without page errors or writes.
No production account was used for this check. D1/auth bindings and variables
retained, no data migration. Evidence: `.publish/unified-live.json`.
Prior production Worker: `3d854686-6eae-40f5-8971-272840e0aa18` (2026-10-18),
from character detail pages `e64db20`. All thirteen profiles are live with
biographies, signature lines, existing editorial overrides and annual reactions.
Focused API/editorial tests pass 16/16 and browser editorial workflows 6/6.
Live read-only checks pass all thirteen canonical pages, two asset matches and
104 responsive light/dark layouts with no page errors or vote writes. Annual
reset remains 1 January 2027 at 00:00 IST. D1/auth bindings and variables retained;
no migration or stored record changes. Evidence: `.publish/character-live.json`.
Prior production Worker: `7af0cd10-bc25-4469-89bf-a062224eb08a`,
from annual Arena voting `62e1d11`. Resets occur only on 1 January at 00:00 IST;
legacy daily records are retained and latest yearly choices counted once per
browser/character. API/editorial tests pass 16/16 and browser workflows 24/24
across the main run and corrected assertion rerun. Live read-only checks confirm
the next reset (1 January 2027 IST), thirteen characters, eight responsive theme
layouts, no page errors and no vote writes. D1/auth bindings and variables retained.
Prior production Worker: `1ee88a67-edb8-4dcc-973e-016e4e6b28d3`,
from news-only Newsroom removal `78e8288`. All 11 isolated News browser workflows
pass; read-only live mobile checks show ten stories without chai-break satire,
comic controls, comic requests or page errors. Historical payloads are retained.
Prior production Worker: `2306a539-b078-4811-ad96-cc9ff8cc1226`,
from Newsroom topic correction `a1497d0`, including redesign `dab4bbc` and typography
`433d0af`. Prior Newsroom Worker: `6f302969-d1fd-4701-9def-9ca374c119a5`.
The compact source-credited feed and edition search are live. Wheel release `da9fc3d`
is included; its Worker was `d861d9fc-5303-4d99-b537-7a8d200e067f`.
Playful Arena source `1efe455` is included; its prior Worker was
`d339655d-0737-48b4-83ba-7ac4b88fb631`.
Homepage footer source `b107547` is included; prior Worker
`6715853d-f1d4-4754-b377-7947f169368a` consolidated that footer and visitor count.
Arena/theme source `62c9c6f` is included. Organisation/D1/auth bindings are preserved.
Prior Arena startup Worker: `5608233f-22d5-43b5-834a-aadbc49d0f35`;
committed-source republish: `f8c5684e-9d22-4710-8e67-bbea9b13e170`.
Prior Arena mobile/sound Worker: `2d0e4bf5-bb05-4d2c-a71d-26c0b4ee5bbf`.
Prior performance Worker: `3e2f2830-a42d-4a0e-adc9-cc7672c5eda3`,
from performance release `536b143` plus loading-meter correction `e883c29`.
This frontend release preserves the organisation/D1 cutover and bindings; see
`MAINTENANCE_REVIEW_ARCHIVE_2026.md#performance_review_2026-10-18` for live verification and remaining targets.
The verified organisation-source republish was Worker
`71146d50-e086-48d3-b29d-87c72bf193f6`, implementation `dcb843b`.
The original cutover Worker was
`24ee36a4-2ce2-4f9c-be2c-6c25c95ada0a`; subsequent source reconciliation preserved
its data and runtime behaviour. Fresh 339/339 checks and live verification passed.

## Current state

- `/account`, `/admin`, `/super-admin`, organisation/platform audit and the minimal
  client portal now run on Cloudflare Workers/D1. `/signin` opens My account.
- `superadmin@sushantsynapse.com` is the explicitly selected Super Admin. Its
  credential is salted/hashed; the supplied temporary password is not recorded here.
  Change it through My account. Its global compatibility role is Clerk and it has
  no Chambers assignment or organisation membership.
- The existing single active Chambers Owner remains the primary Master Admin of
  the retained workspace. All four existing memberships/app roles were preserved.
- All twenty existing records are retained and explicitly owned by that workspace.
  No reset was required. There are five accounts in total after adding Super Admin.
- The retained workspace preserves its existing Chambers access with a perpetual
  Active licence, 25 staff seats and no client portal seats. Newly provisioned
  organisations receive the limits and validity dates selected by Super Admin.
- Other private applications are unavailable in organisation mode until they have
  their own tenant integration. Public applications remain separate and available.
- Browser SQL export, scoped backup/restore and snapshot screens are unavailable
  on D1. Use the verified offline D1 recovery tool; no overwrite/import web route
  was added. Additional client hearings/files/finances remain unreleased.

## Implementation boundary

`packages/database/organisation-repository-d1.mjs` and
`organisation-administration-d1.mjs` implement asynchronous governance services
using the same policy and immutable schema as native SQLite. The existing staged
SQL adapter accepts an explicit table catalog. Organisation writes retain order,
read their staged changes, and flush once through the shared D1 revision guard.
Foreign keys are deferred within that atomic batch. Validation or stale revisions
leave no partial identity, membership, licence or audit changes.

`apps/advocate/backend/organisation-edge.mjs` derives the app role from live org
membership, assignment and licence. Its repository scopes records, staff, profile,
activity and file ownership. The existing business engine still validates money,
references and atomic hearing updates. Super Admin governance does not bypass
those business access checks. Legacy/global private APIs are denied in org mode.

The production configuration enables `ORGANISATIONS_ENABLED=true`; this is separate
from the guarded temporary Node preview flag. Organisation assets are packaged
behind the flag and their internal storage URLs return 404. All admin reads use
no-store responses. Distributed administration limits are separate from login.

## Cutover and recovery evidence

The user explicitly approved the full sensitive production export to the ignored
local path `.publish/organisation-precutover-20261017.sql` after automatic approval
review required specific destination/payload approval. It was verified offline:
54 table digests, no documents present, and no sessions in the recovery output.
The recovery tool now also preserves organisation schema/checksums, authorities,
licences, memberships, ownership, client grants and audit when those tables exist.

The offline planner and `prepare-organisation-cutover.cjs` require an unmigrated
recovery copy, an explicit retained Owner (or explicit selection of the sole Owner),
and credentials through stdin. They refuse account/patch overwrite, retain existing
credentials, and verify the patch on a second restored database. The private SQL
patch contains only a salted hash, not the supplied raw password.

The maintenance Worker paused writes. Production revision 72 matched the snapshot;
additive migration `0005-organisations.sql` and the prepared mapping were applied.
Verification found five users, twenty records/ownership entries, one Super Admin,
one org and four memberships/assignments; no foreign-key errors; revision 73.
Maintenance was then removed. One final publish hit a transient network failure;
the same tested release was retried successfully. No data was deleted.

Private recovery artifacts and logs stay ignored under `.publish/`; none are in
the frontend asset allowlist. This is a locally verified recovery copy, not a claim
of configured encrypted/off-device backup, retention or recovery-time guarantees.

## Verification

- 339/339 clean full Node/API checks, including synthetic D1/Chrome workflows.
- Exact Wrangler bundle D1/Chrome acceptance passed before cutover.
- Offline cutover/recovery/credential-safe patch tests passed.
- Live Super Admin sign-in, governance/audit, own-account navigation, legacy and
  Chambers access denials, internal-asset 404 and cross-origin rejection passed.
- Live public home and health check passed; 320/390/768/1440px light/dark layouts
  passed with no page errors. Live verification created no business records.

Evidence: `.publish/organisation-production-tests-clean.log`,
`.publish/organisation-release-bundle-tests.log`,
`.publish/organisation-cutover-final.log`,
`.publish/organisation-production-cutover-verification.json`,
`.publish/organisation-production-deploy-retry.log`,
`.publish/organisation-live-verification.json`.

Committed-source republish evidence: `.publish/organisation-commit-tests.log`,
`.publish/organisation-source-deploy.log`, `.publish/organisation-source-live-check.log`.

## Further releases

Do not roll back to the global single-workspace API after additional organisations
start creating records: it would expose tenant data. Any post-activation rollback
must retain tenant-aware routing or remain in maintenance. Keep the current D1
binding, migration history and recovery artifacts. Extend recovery verification
for later schema changes; do not infer that SQL Server is tenant-ready from this
D1 deployment. Other private app adapters, client expansion and scoped D1 recovery
screens remain separate increments.
