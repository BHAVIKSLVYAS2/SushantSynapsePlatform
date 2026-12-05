# Maintenance review archive (2026)

- [DEAD CODE REVIEW 2026-10-11](#dead_code_review_2026-10-11)
- [DEAD CODE DETECTION 2026-11-08](#dead_code_detection_2026-11-08)
- [DEAD CODE RESCAN 2026-11-09](#dead_code_rescan_2026-11-09)
- [PERFORMANCE REVIEW 2026-10-16](#performance_review_2026-10-16)
- [PERFORMANCE REVIEW 2026-10-18](#performance_review_2026-10-18)
- [PERFORMANCE REUSE PLAN 2026-10-24](#performance_reuse_plan_2026-10-24)
- [PERFORMANCE REUSE RESULTS 2026-10-24](#performance_reuse_results_2026-10-24)

<a id="dead_code_review_2026-10-11"></a>

# Dead code and retired implementation scan — 2026-10-11

## Cleanup implemented after this scan

Final affected browser verification passes 31/31 in Chrome; Playwright's last-run file independently reports `passed` with no failures. The PowerShell redirected stderr wrapper returns exit 1 because it formats Node's NO_COLOR/FORCE_COLOR warning as a native error record; the test runner reports all passes. API runner exits 0 with 184/184 passing. Export alias comparisons, removed-asset exclusions, syntax and diff whitespace checks pass.

Removed all 12 confirmed unused files plus the old Celebration renderer (13 files total). Celebration validation/filename tests now import the active Moment Studio card renderer. Removed Samaj's unused `parseCSV`, Ritual's unused `scheduleLabel` and its dependent import, and the two removed scripts' static allowlist entries. Legacy public routes, compatibility browser tests/workspaces, private Fund APIs/core/data, test-covered analytics engine, provenance, SQL migrations and recovery remain. Updated architecture and legacy workspace READMEs to clarify ownership. All 184 API checks pass with permitted export access, including Cloudflare; the previous EPERM was an execution-permission issue. Final browser verification status is recorded in the functionality ledger. No deployment or data migration performed.

## Scope and result

Reviewed tracked app/package source against the Node composition, public asset allowlist, HTML/script/import/CSS references, npm commands, worker construction and test imports. No implementation was removed. A textual reference scan is candidate discovery, not proof of arbitrary dynamic reachability; manual follow-up corrected false positives for worker filenames, extensionless CommonJS imports and command entry points. This is not an AST-based exhaustive unused-variable/export or CSS coverage analysis.

There are 12 whole files with no current application consumer that can be considered for removal, totalling 97,719 bytes (about 95.4 KiB). One additional old renderer can be retired after moving its tests. Two unused functions (one exported) and a dependent import are also identified below. Public URL compatibility must remain.

## Removal candidates

| Candidate | Evidence | Cleanup requirements |
|---|---|---|
| All five files in `apps/certificates/frontend/`: `app.js`, `export.js`, `index.html`, `renderer.js`, `style.css` | `server/static-assets.js` maps `/certificates` and its script/renderer/export/style URLs to Moment Studio. No current source consumer loads this old implementation. Its internal imports only connect the obsolete files. `export.js` is an exact duplicate of the active Moment Studio certificate export. | Remove old implementation while retaining all `/certificates/*` aliases. Retain browser tests under `apps/certificates/tests`: they exercise the active URL, not the old filesystem implementation. Keep package/test ownership until those workflows are deliberately relocated. |
| `apps/celebration-studio/frontend/app.js`, `index.html`, `style.css` | All corresponding public URLs are mapped to Moment Studio; old editor/page/style have no live consumer. | Remove these three files, preserving `/celebration-studio/*` routes and its active compatibility browser tests. |
| `apps/fund-overlap/frontend/portfolio-ui.js`, `analytics-ui.js` | Neither is allowlisted, loaded by current Fund Lens HTML, nor mounted by current `app.js`. Their UI was explicitly retired. | Remove retired UI modules. Preserve backend portfolio/watchlist APIs and stored records. Do not remove `portfolio-core.js` with the UI: the backend imports it. |
| `packages/ui/workbench.js` | Only current source reference is its static allowlist entry; served HTML loads `platform-shell.js` instead. Architecture explicitly labels it legacy and unloaded. | Remove legacy heading-decoration script and `/shared/workbench.js` allowlist entry together. Keep `workbench.css`, which is still compiled into the premium bundle. Previously cached/outside pages are not audited by this scan. |
| `apps/ritual-assist/frontend/calendar-worker.js` | Only current consumer reference is its public asset allowlist entry. Calendar frontend requests Node calculation; backend constructs `calendar-thread.mjs`, not this browser worker. | Remove old browser worker and its allowlist entry together. Preserve backend worker, calendar engine and PIN/date validation. |

The counts above include five certificate files, three Celebration files, two Fund UI files and two unloaded scripts. Their source size does not equal frontend download savings: most are already excluded from deployment. Only the allowlisted unloaded scripts currently enter the export.

## Retire after dependent cleanup

- `apps/celebration-studio/frontend/renderer.mjs` (8,002 bytes) is not served. Its only external current source consumer is `tests/celebration-studio.test.js`; the old editor also imports it. Move the bounded bilingual validation/filename tests to `apps/moment-studio/frontend/card-renderer.mjs`, checking current contracts first, then remove the renderer. Tests against retired code do not establish active renderer correctness.
- `apps/fund-overlap/frontend/analytics-engine.js` is retained by `tests/fund-analytics.test.js` and the retired analytics UI, with no active backend/frontend consumer found. It is a candidate if the retired calculators are permanently out of scope, but deleting its tests is a product/test-scope decision. Do not classify `portfolio-core.js` in the same way.
- Old `apps/certificates` and `apps/celebration-studio` package manifests are workspace members and still contain useful browser tests/README context. Remove entire workspace directories only after relocating tests and resolving documentation/package-lock references. Removing the stale frontend files does not require removing their public URLs or app-ID preference aliases.

## Unused helpers and imports

- `apps/digital-samaj/frontend/app.js:61`: `parseCSV()` has no call or export reference. Current `import-file` handler sends file bytes to `/imports/file`; backend spreadsheet parsing is active. Remove this browser parser without changing the import workflow or backend parser.
- `apps/ritual-assist/frontend/preparation-pack.mjs:21`: exported `scheduleLabel()` has no importer/call in tracked source or tests. Its `occasionTitle` import on line 3 exists solely for this function; remove both together. Keep the module's active preparation-pack exports and source/conditional-date content.

No unused third-party dependency was established. `mssql` serves SQL connectivity, `msnodesqlv8` supports local Windows integrated authentication, and Playwright/Tailwind/Wrangler serve test/build/deploy commands. Azure Linux deployment can omit the optional Windows driver without removing local support from the repository.

## Unused at runtime, intentionally retained

- `apps/satire-arena/frontend/extra-cast.svg` is no longer displayed; README/ARTWORK explicitly retain it as original artwork provenance. Keep the source artifact. Its public allowlist entry is an export cleanup candidate, separate from deleting provenance.
- SQL/SQLite schemas, immutable migration history, transfer tools, database recovery sources and `data/records.json` remain required. One SQL database with schemas does not make compatibility/recovery implementation disposable.
- Private Fund Lens records/APIs remain intentionally preserved despite the retired interface.
- Legacy `/certificates`, `/celebration-studio`, `/arena` and related asset routes remain used compatibility interfaces. Browser tests verify them. Old stored app IDs are mapped by the registry/portal; retain those mappings.
- `sqlserver-worker.js` and Ritual `calendar-thread.mjs` are dynamically constructed worker entry points. Both are active.
- `refresh-national.js`, ingestion scripts, provisioning commands and `seed-demo.js` are operational/manual entry points rather than page imports. The demo script creates an isolated temporary workspace; lack of an API caller is expected.
- `premium.tailwind.css`, generated `premium.bundle.css`, `workbench.css`, vendor QR/astronomy code and legal notices are active build/runtime/attribution assets.
- Current Arena PNG portraits/expression sheets are used by CSS, feedback and sharing. Do not remove artwork based on missing static ES imports.
- Ignored `.publish`, `dist`, `.wrangler`, logs, traces and screenshots are build/release evidence, not dead app code. Release directories may be running backend entry points; inventory processes and retention before any artifact cleanup. Runtime data is excluded from removal.

## Verification and proposed cleanup sequence

Focused `node --test tests/moment-studio.test.js tests/celebration-studio.test.js tests/ritual-calendar-export.test.js` passed 10/10, including legacy URL ownership and preparation pack exports. These checks verify current contracts and expose the old renderer's test dependency; they do not prove a deletion patch safe because no deletion patch was made. No browser or live deployment verification was performed for this scan. The earlier full-suite Cloudflare export EPERM failure remains unresolved; the full suite was not repeated.

For implementation: first remove the 12 unused files and the two helper functions/import, with associated allowlist cleanup; then move legacy renderer tests to the active renderer and retire test-only code as scoped above. Run relevant API/engine checks and certificate/celebration/Samaj/Ritual browser workflows against isolated data. Rebuild/export into an isolated permitted directory and confirm aliases still map to Moment Studio, private Fund data remains protected, and no removed file is requested. Preserve runtime data, schemas and release evidence throughout.

---

<a id="dead_code_detection_2026-11-08"></a>

# Repository dead-code detection — 8 November 2026

## Authorised cleanup continuation

User subsequently requested fixes and deployment. Removed the eight confirmed
source targets listed below: unused shuffle import, obsolete hub category marker,
retired filter/Surprise/featured-art CSS selector branches, obsolete round-controls
disclosure styles, old English/Hindi sharing-copy assignments and the three unused
helper/constant exports. Mixed selectors retain their live branches. Source removal
totals 6,998 bytes relative to the pending interface-fix tree; this is not an HTTP
payload or timing measurement. Tested compatibility and operational candidates
remain retained. Take a Break language/Options fixes are included in this release.
Verification and deployment results are recorded in the functionality ledger.

Detection only, before removal or deployment. Pending Take a Break language and
Options fixes are preserved. No application code was deleted during this audit.

## Scope and method

Inventoried 1,888 tracked files, including 1,534 JS/MJS/CJS/CSS/HTML/JSON/Python
sources and 627 non-test source/configuration files under apps, packages, server
and infrastructure after excluding data/dist paths. All 27 app directories were
included, alongside shared packages, composition, build tooling and tests.

Local lexical screening produced 17 single-occurrence declaration candidates and
57 files without another source containing their complete basename. These are
triage results, not deletion counts. Screening is not an AST/scope analysis: strings,
comments, dynamic property access and extensionless imports can produce misleading
results. Example: "hugs" in certificate prose was incorrectly recognized as a
declaration. Manual searches checked importers, explicit asset mappings, generated
delivery, dynamic mounts and test/compatibility uses for the findings below.

Raw evidence and disposable screening script: `.publish/dead-code-audit.json` and
`.publish/dead-code-audit.cjs`. No new dependency or external scanner was installed.

## Confirmed first removal batch

| Area | Evidence | Removal boundary |
| --- | --- | --- |
| Take a Break unused import | `frontend/app.js:5` imports `shuffle`; no other use in that controller | Remove the import binding, retain the engine export for other consumers |
| Take a Break retired filter components | `frontend/style.css` retains `.filters`, `#surprise`, `.break-toolbar` and `#hub[data-category=choose]` rules; current markup/controller have no filter toolbar, Surprise action or category switching | Remove those selectors and obsolete `data-category=all`; retain `#break-filter-status`, which displays lazy-load errors |
| Take a Break retired feature component | `.spark-feature`, `.feature-play`, `.spark-detail`, `.hub-meta`, old `.play-art`/art-decoration selectors remain without matching markup or controller creation | Remove verified absent component rules, preserving active `.spark-setup` and embedded Daily Spark controls |
| Take a Break obsolete disclosure styling | `usability.css` styles `.round-controls details button`, but round options are native popover divs | Remove obsolete rules; retain game instructions' summary chevrons and popover lifecycle |
| Ritual Assist retired checklist-sharing copy | `frontend/app.js:64–65` assigns English/Hindi keys for old guide links and text-snapshot sharing; those keys have no reads in the controller | Remove the two obsolete assignment blocks; retain active image sharing, PDF/print preview and shared `share-result.mjs` |
| Pandit Booking unused formatter | `frontend/locale.mjs:5` exports `checklistLine`, with no consumers or tests found | Remove this helper only; retain the locale module and canonicalization |
| Moment Studio unused template list | `frontend/certificate-renderer.mjs:13` exports `playfulTemplates`, with no consumers or tests found | Remove the list only; retain supported templates and renderers |
| Ritvayam unused constant export | `frontend/language-shell.mjs:7` exports `languagePreferenceKey`, with no consumers or tests found | Remove the export only; retain the actual language preference implementation |

Line references describe the audited working tree. No whole application or active
component is established as removable by this first batch.

## Candidates to retain pending separate compatibility decisions

- `satire-arena/frontend/spotlight.mjs` has no current in-repository consumer of
  `spotlightCast`, but is explicitly served and documents an existing-import
  compatibility purpose. Do not silently delete its public URL.
- Bill Splitter `splitExpenses`, Daily Spark `practicePuzzle`, Photo Resize
  `profileOptions`, organisation seat admission, and other older exports have
  focused tests or stated compatibility contracts. Runtime import absence alone
  does not establish dead functionality.
- Ritual `calendarIcs` remains tested; `calendar-export.mjs` also provides active
  occasion titles and ICS folding. Preparation-pack exports are retained by the
  documented architecture. Do not delete these modules as unused screens.
- Moment Studio `messages.mjs` and Arena `ad-policy.mjs` retain tests and public
  asset/policy responsibilities despite missing current runtime callers.
- Vedic `dev/*.html`, verification/preview scripts, Android test bridge and live
  verification scripts are development/operational entry points. They need not be
  imported by the production runtime to be useful.
- Node SQL Server, DIGITAL SAMAJ, News and Fund Lens modules flagged by basename
  screening are reached through extensionless require calls. They are not dead.
- Generated bundles, dictionaries, place-directory data, vendor astronomy code,
  schemas, migrations, recovery tooling and retained legacy data are not deletion
  targets. Rebuild generated output through its owning pipeline after source edits.

## Verification required after removal

1. Review each selector against authored markup, dynamic templates and shared
   embedded app markup; remove individual dead selector branches, not mixed live rules.
2. Run focused Take a Break/Daily Spark, Ritual exports, Pandit locale, certificate
   and Ritvayam language checks. Check language controls and Options in all themes.
3. Run the complete isolated Node/API suite and relevant browser workflows; build
   the organisation-enabled production bundle and inspect registry/asset integrity.
4. Record actual removals and results before a separate deployment step.

This is a repository-wide first detection pass, not proof that every unused symbol,
CSS rule, image, dependency or dynamically resolved component has been identified.
No runtime coverage, dependency advisory scan, production access, build or test
execution was performed for this detection-only pass. No size/performance saving
is claimed until source cleanup and rebuilt assets have been measured.

---

<a id="dead_code_rescan_2026-11-09"></a>

# Dead-code rescan after Fund Lens and Times retirement

Committed and deployed at the user's request: source `ddcfa8e`, production Worker
`fdd5fb4b-7c3f-4b1a-893f-e5e797998a5e` (2026-11-09 IST).
Deployment used an isolated committed archive and `--keep-vars`; organisation mode,
password authentication and D1 binding remain enabled. No migrations or data changes.
Read-only live checks passed thirty mobile/desktop theme/layout states, eight
retired URL 404 checks, Home search and Ritual reader controls. No page errors or
horizontal overflow; health returned 200 and unscoped private state remained denied
with 409. Browser API writes and advertising requests were blocked during review.
Evidence: `.publish/dead-rescan-deploy.log`, `.publish/dead-rescan-live.log`, and
`output/playwright/dead-rescan-live-home.png` (visually reviewed).
Unrelated untracked OWASP/performance reports were left untouched.

## Analysis and removals

Reinventoried 1,204 tracked files and 590 runtime/configuration sources. Parsed
442 maintained JS/MJS/CJS files with Node's bundled Acorn parser, without installing
a scanner or dependency; all parsed successfully. Checked local declarations and
import bindings, followed references and existing test/compatibility contracts,
and screened 68 authored stylesheets against 526 markup/script/config/SVG sources.

Removed confirmed unused declarations/imports/helpers across fifteen JS modules:
Admin's unused formatter; BatchFee's obsolete reminder formatter; Samaj's unused
field list, validation/async-array imports and unused membership result bindings;
Portal's old sculpture helper; Ritual's unused theme helper, unattached illustration
and navigation binding; the fullstack Worker's unused frontend-proxy import;
unused SQL-generator bindings; an unused theme-option binding; and a lunar-calendar
constant. Also removed unreferenced `codeSecret` and `civilBoundary` wrappers.

Samaj membership calls and their awaits remain intact. Node's required roles and
permissions seed import is retained; only its unused edge counterpart was removed.
The initial startup check caught an over-broad import removal, which was restored
before the final complete suite passed. Existing validation and role rules remain.

Removed 548 unreachable CSS selector branches and 66 obsolete simple alternatives
across 27 authored stylesheets, reducing authored CSS by 45,848 bytes. Covers old
authentication, catalogue/card, heading artwork, ritual dashboard/checklist and
small utility layouts left behind by prior redesigns. Generated Home/premium
bundles were rebuilt through their owning pipeline, not edited manually.

Selector pruning preserves live branches and specificity: only equal-specificity
simple class alternatives are pruned from mixed functional lists. Negations and
complex lists retain their semantics; a wholly impossible selector can be removed.
Template/concatenation prefix/suffix screening protects dynamically constructed
classes, including game sprites/particles, wheel slices, theme swatches, Hisabio
rows and generated calendar/astrology states. Vendor CSS/data are excluded.

## Intentionally retained

- The two flagged `beforePositions`/`afterPositions` destructuring bindings in
  Rashifal intentionally exclude internal fields from the returned object; removing
  their omission would change the output contract.
- Tested engine exports, public compatibility modules, operational/development
  entry points and extensionless CommonJS dependencies remain active contracts.
- Existing accounts, business records, archives, documents, databases, caches,
  immutable schemas, recovery metadata and migrations remain unchanged.

This is removal of confirmed dead code, not a guarantee of exhaustive reachability
proof for arbitrary dynamic JavaScript. No whole application was retired here.

## Verification

- Final full isolated Node/API suite: **560/560 pass**.
- Focused Samaj Node/edge and BatchFee checks: **32/32 pass**.
- Initial focused recovery/catalogue/policy checks: **11/11 pass**.
- Playwright CLI: **192 public/signed-in width/theme/layout states**, zero matches
  for removed selectors against rendered DOM, no overflow or page errors. Both
  Home modes, reader chapter navigation, public utilities and signed-in Chambers,
  BatchFee, Samaj and Tournament were exercised using a temporary DATA_DIR.
- Existing fee/theme browser suite: eight cases passed initially; its sole
  cross-tab click timeout passed on an isolated rerun (**nine distinct cases pass**).
- Isolated production-profile organisation/D1 dry build passes: 644 exported
  public frontend assets, no deployment. Syntax and diff whitespace checks pass.

Source-byte reduction is not a measured network/latency improvement. Generated
bundle compression and page behaviour were verified separately; no production
requests or business writes were made.

Evidence: `.publish/ast-rescan.json`, `.publish/css-dynamic-forms.json`,
`.publish/dead-css-rescan-removal.json`, `.publish/rescan-node-final.log`,
`.publish/rescan-business-rerun.log`, `.publish/rescan-focused.log`,
`.publish/rescan-browser-results.json`, `.publish/rescan-browser-workflows.log`,
`.publish/rescan-theme-rerun.log`, `.publish/rescan-production-build.log`,
`output/playwright/rescan-home.png`.

---

<a id="performance_review_2026-10-16"></a>

# Loading review — 16 October 2026

Measured against production; selected optimisations deployed and live-verified.
Source commit `be82ab6`; Worker `834b578f-0d2b-4e09-b1f4-744813adf4dc`.

## Measurements

Chrome at 390 × 844, 150 ms simulated latency, 1.6 Mbps download and four-times
CPU slowdown. Production was read without changing records. These are single
lab observations, not a Lighthouse score or real-user Core Web Vitals report.

| Live page | LCP | CLS | Initial auth requests |
| --- | ---: | ---: | ---: |
| Home, cold browser cache | 8.94 s | 0.139 | 2 |
| Home, repeat visit | 1.68 s | 0.136 | 2 |
| Confessions, cold browser cache | 6.23 s | 0.060 | 1 |
| News, cold browser cache | 1.32 s | 0.728 | 1 |

The first homepage document response took 2.33 s; the others took about 0.10 s.
This does not establish a persistent backend problem. News paints early but
has substantial startup layout movement; its LCP alone does not mean it is ready.

## Implemented and deployed

- Aligned the shared header's imported premium stylesheet URL with the main
  direct link. Both cascade positions remain; only the duplicate fetch is removed.
- Shared the initial auth promise between portal and header. Subsequent boot
  and visibility checks remain fresh; nothing is stored across navigations or
  in persistent storage. HTTP authentication cache protections remain unchanged.
- Kept the existing anonymous-home DOM instead of rebuilding it after auth.
  Sign-in/out rendering, finder, theme controls and unavailable-workspace handling
  remain functional, including when the backend is unavailable.
- Added responsive News artwork and lazy below-the-fold comic images. Original
  artwork remains available, with the same dimensions/aspect ratio and attribution.

| Image | Original bytes | 768px bytes | 1280px bytes |
| --- | ---: | ---: | ---: |
| News desk | 444,738 | 95,532 | 217,382 |
| Chai comic | 415,764 | 102,918 | 220,248 |

The two 768px copies total 198,450 bytes versus 860,502 originally: 77% smaller.
Higher-density displays can select larger variants. Original files were retained.

Controlled local before/after runs used isolated temporary SQLite databases and
blocked external resources equally. Home auth requests fell from two to one;
premium CSS requests fell from two to one. News selected the 95,532-byte cover
instead of the 444,738-byte original at this viewport/pixel density. Local LCP
was 4.77 → 4.16 s on Home and 2.14 → 1.80 s on News. These single-run timing
differences are directional, not a guarantee for every visitor.

Verification: six Chrome workflows passed, covering initial DOM/auth reuse,
fresh account state after sign-in/out, mobile themes, no-JavaScript home,
backend outage, News generation/comic artwork and print behaviour.
Production Chrome additionally verified one initial homepage auth/CSS request,
preserved initial DOM, the small responsive News cover and all four new WebP
responses with the expected byte sizes. Zero page errors or business-data writes.

## Next priorities

1. Stabilise News loading layout and shared-header installation. Layout shifts
   remain measurable and were not fully addressed in this pass.
2. Review ad startup timing. The two largest Google scripts transferred about
   259 KB in the live cold run, over half the measured resource transfer. Ads,
   consent and security policies were not changed.
3. Introduce content-hashed asset filenames before longer browser cache lifetimes.
   Current dated URLs are not consistently changed on every release. Extending
   caching now risks stale code; private APIs should retain their protections.

Raw ignored artifacts: `.publish/loading-audit-live.json`,
`.publish/loading-before.json`, `.publish/loading-after.json`.

---

<a id="performance_review_2026-10-18"></a>

# Performance investigation — 18 October 2026

Baseline source: `1e6fb25`; production implementation: `cb33370`.
Initially investigated and verified locally; the user subsequently authorised
commit and deployment on 18 October 2026. Publication and live measurements are
recorded below. Existing tenant routing, data, authentication, UI design and
advertising eligibility remain intact.

## Findings recorded before implementation

The platform uses app-owned plain HTML/JavaScript and shared CSS, served by
Cloudflare Workers/static assets with D1 for production APIs. Tailwind builds the
shared presentation bundle; individual apps already have separate entry points.
There is no framework hydration or monolithic SPA bundle to split. The build uses
Tailwind 4.3.3; this investigation ran on Node 22.17.0. The supplied GTmetrix 45%
and scoring contributions were not converted into timings or compared directly
with a Lighthouse score.

Production Lighthouse 12.8.2, standard mobile simulation, normal third-party
resources enabled: performance 4/100, FCP 4.05 s, LCP 9.95 s, TBT 11.23 s,
CLS 0.752 and Speed Index 15.39 s. This is one lab observation, not the supplied
GTmetrix score or a field Core Web Vitals result. Root document timing was 4.24 s;
this alone does not prove a persistent Worker/backend bottleneck.

Verified causes, in priority order:

1. **Language observer feedback loop.** `refresh()` replaces the help element's
   text even when unchanged, which triggers its own body MutationObserver and
   schedules another animation-frame traversal. A fresh-context browser sweep
   measured 20–21 idle mutations in 500 ms on affected routes. Lighthouse attributed
   1.58 s CPU time to the language script and 16.26 s to style/layout overall.
2. **Late homepage structure.** Entry paths, search, featured apps and dock are
   inserted after initial rendering. The homepage's measured CLS was 0.752 in
   production Lighthouse and 0.760 in the local browser sweep. The LCP node was
   featured-card copy, not an image; blindly preloading a hero image is inappropriate.
3. **Duplicate blocking CSS.** Every sampled app requests the 52,379-byte premium
   bundle twice: the direct HTML URL and the header's older `@import` URL. Actual
   source inspection confirms pages using the header also link the bundle directly.
4. **Oversized lossless artwork.** The homepage downloads the 2,285,413-byte
   `cartoon-cast.png` despite its lazy flag; browser lazy-load proximity thresholds
   include it. The Arena also loads the 2,603,487-byte original expression sheet.
5. **Eager game modules.** The Take a Break catalogue fetches the Chaos controller
   and Daily Spark renderer/controller before a game is opened.
6. **Third-party startup.** Production mobile Lighthouse attributed 1.19 s blocking
   time and 254,847 transferred bytes to Google advertising. Do not silently
   disable advertising or score an ad-blocked run as representative production.
7. **Shared shell installation.** Deferred shell insertion/hiding of local headers
   moves content after first paint. Several app routes have high startup CLS.

The 28-route local sweep covers public tools, games, legal/support pages and
signed-out private entry points. Its ads/tracking and writes are blocked equally
for functional safety; these timings are not equivalent to normal production
Lighthouse. Authenticated behaviour requires separate isolated fixture tests.
Raw baseline evidence: `.publish/performance-before.json`,
`.publish/lighthouse-production-mobile.report.json`, and
`.publish/lighthouse-local-before-{mobile,desktop}.report.json`.

## Implemented locally

| Area | Change | Main files |
| --- | --- | --- |
| Homepage | Render existing entry paths, search and featured apps in initial HTML; reuse those nodes instead of moving/rebuilding them at mount. Keep fallback rendering, finder, filters, workspaces and no-JavaScript discovery. Use one SVG sprite URL. | `apps/portal/frontend/index.html`, `platform.js`, `home-discovery.js`, `home.css` |
| Homepage CSS | Bundle existing styles in their original cascade order, using the already-installed esbuild tool. Nine initial CSS requests become one. Source styling, tokens and responsive rules remain authoritative. | `infrastructure/build-home.cjs`, `infrastructure/cloudflare/build.cjs`, `package.json`, generated `apps/portal/frontend/home.bundle.css` |
| Shared language | Stop the help-text observer feedback loop; avoid redundant language attributes and use inherited language where equivalent. Mixed Hindi/English and native selectors remain functional. | `packages/ui/language.js` |
| Shared header | Remove the duplicate premium CSS import. Reserve the existing shell geometry before deferred installation. Static annotations in 32 HTML entry points use scripting-aware CSS; no-JavaScript and print retain their existing header behaviour. | `packages/ui/platform-header.css`, `platform-shell.css`, app HTML entry points |
| Advertising | Start the same anonymous-home async script after a paint opportunity and bounded idle wait (1 second maximum idle wait). Preserve publisher, nonce, CSP, cookie eligibility and absence from tool/private pages. No user-agent or audit detection. | `packages/ui/adsense.cjs` |
| News | Render the public masthead/cover immediately; retain disabled data-dependent controls, loading/error/retry and temporary/shared-edition behaviour. Put the existing reading control in initial markup. | `apps/news/frontend/index.html`, `app.js` |
| Take a Break | Load Chaos and Daily Spark controllers only on selection. A revision guard prevents an older pending launch replacing a newer choice; failures keep the catalogue usable. | `apps/take-a-break/frontend/app.js` |
| Other app layouts | Put Arena sections in their existing final positions before enhancement; reserve loading space for empty Daily Spark and Ritual Assist panels without keeping extra spacing after load. | `apps/satire-arena/frontend/index.html`, `enhancements.js`; `apps/daily-spark/frontend/style.css`; `apps/ritual-assist/frontend/style.css` |
| Artwork | Add full-size, pixel-identical lossless WebP copies for Arena portraits/expression sheets and a 768px losslessly encoded homepage derivative. Keep originals and use the same expression URL for CSS and preloading. | Arena `style.css`, `feedback.mjs`, three new `.webp` assets; `server/static-assets.js` |

No application/runtime dependency was added. Lighthouse and Pillow were used as
isolated audit/conversion tools under ignored temporary artifacts. No business
logic, schema, role enforcement or private-data persistence was changed.

## Lighthouse before and after

The comparison below uses Lighthouse **12.8.2 / Chrome 155**, default mobile and
desktop simulation, fresh browser storage, and **normal third-party resources
enabled**. Mobile uses Lighthouse's 150 ms RTT, 1,638.4 Kbps throughput and 4× CPU
settings. Both revisions use the same local URL, gzip static delivery, production
HTML preparation (including the availability helper), and an isolated Node API
fixture. Baseline static source comes from `1e6fb25`; the final source comes from
this working tree. Baseline advertising uses the original loader. This avoids
comparing uncompressed development delivery with compressed production delivery.

These are single lab observations, not medians, GTmetrix results, a real-user
Core Web Vitals assessment or a claim of production improvement. Third-party
responses vary. These were pre-deployment measurements; see the production
follow-up below for the subsequently authorised publication.

| Metric | Mobile before | Mobile after | Desktop before | Desktop after |
| --- | ---: | ---: | ---: | ---: |
| Performance | 15 | 50 | 57 | 100 |
| FCP | 2.98 s | 3.21 s | 0.96 s | 0.33 s |
| LCP | 8.17 s | 6.40 s | 3.56 s | 0.52 s |
| TBT | 2,383 ms | 728 ms | 124 ms | 47 ms |
| CLS | 0.774 | 0.0013 | 0.383 | 0.0028 |
| Speed Index | 5.00 s | 5.38 s | 1.68 s | 0.98 s |

Desktop met all requested targets in this run. **Mobile did not:** its blocking
time and LCP improved, but FCP and Speed Index did not improve in the final paired
observations. Do not describe this as achieving 90+ mobile performance. Earlier
compressed post-change runs ranged from 1.34–3.21 s mobile FCP and 50–54 performance; those
intermediate reports remain available rather than being substituted for final
results. Ads remain a material mobile CPU/network cost; no provider or commercial
configuration was silently removed.

The initial uncompressed-development comparison is also retained: mobile score
27 → 48, TBT 8,158 → 703 ms; desktop score 52 → 82. Those after files represent an
intermediate implementation, not the final compressed comparison above.

Raw final comparisons:
`.publish/lighthouse-compressed-{before,after}-{mobile,desktop}.report.{json,html}`.
Reproduction harness: `.publish/performance-compressed-benchmark.cjs`. It keeps
both revisions' snapshots and identical compression settings; no benchmark-only
resource exclusions are applied. The earlier live production baseline remains
`.publish/lighthouse-production-{mobile,desktop}.report.{json,html}`.

## Payload and loading comparison

These are decoded resource bytes and requests from fresh-context Chrome sweeps,
excluding the HTML document. Ads/visitor tracking and API writes were blocked
equally in these **functional sweeps only**, not in Lighthouse.

| Page | Resources before → after | Decoded bytes before → after |
| --- | ---: | ---: |
| Home | 26 → 17 | 2,721,985 → 610,759 (78% smaller) |
| Take a Break catalogue | 25 → 20 | 363,480 → 294,796 (19% smaller) |
| News | 27 → 25 | 483,063 → 382,187 (21% smaller) |
| Satire Arena | 26 → 25 | 5,254,935 → 3,702,981 (30% smaller) |

The homepage previously fetched 215,158 bytes across nine CSS responses, including
the duplicate premium bundle. Its compiled stylesheet is 161,971 bytes in one
response. It includes the same rules, not a new visual theme. Raw concatenation of
the current eight source stylesheets is 164,837 bytes; minification alone saves
only 2,866 bytes. Most benefit comes from removing the duplicate and the request
chain, not a claim of extensive unused-CSS elimination.

| Artwork | Original PNG | Optimized WebP |
| --- | ---: | ---: |
| Homepage cast (2172px → 768px) | 2,285,413 | 235,820 |
| Full-size cast, pixel-identical | 2,285,413 | 1,533,768 |
| Full-size expression sheet, pixel-identical | 2,603,487 | 1,852,964 |

The 768px image preserves the artwork at the homepage's small rendered dimensions;
the full-size originals remain available. Full-size lossless derivatives were
decoded and compared byte-for-byte as RGBA pixels.

The shared language helper's monitored idle mutations fell from 20–21 per 500 ms
to zero. Separate startup-layout observations show:

| Page | CLS before → after |
| --- | ---: |
| Home | 0.760 → 0.0018 |
| News | 0.692 → 0.0020 |
| Take a Break | 0.030 → 0 |
| Satire Arena | 0.774 → 0.031 |
| Daily Spark | 0.612 → 0 |
| Ritual Assist | 0.653 → 0.0063 |

These layout observations use the browser sweep, not the Lighthouse table's
simulated network conditions. Do not combine them into one benchmark.

## Delivery findings

Read-only production checks confirm gzip compression, CDN HIT responses for
sampled static assets, ETags and `Cache-Control: no-cache`; HTML and health/API
responses remain `no-store`. No cache lifetime was extended and no private API
cache was introduced. Content-hashed immutable assets remain a future increment;
dated query strings alone are not a reason to apply long browser cache lifetimes.

A fresh connection took 2.70 s for the homepage; three immediate repeat requests
took 168/181/162 ms. Another probe measured 106–129 ms asset response times.
This supports investigating cold connection/edge path timing, not claiming a
persistent slow database or changing hosting providers. Static allowlist export
contains 807 assets. No hosting plan, binding, migration or provider changed.

## Regression verification

- **339/339 full Node/API checks pass**, including tenant/D1, authentication,
  recovery, validation and data isolation. Final log:
  `.publish/performance-full-final.log`. Initial sandbox runs could not replace a
  generated build directory; the final run with the required access passed.
- Final production frontend build passes and exports **807** allowlisted assets.
- **29 distinct browser workflows pass** across the two final runs (32 successful
  executions, including three repeated performance checks). Includes all 12 Take
  a Break workflows; four new loading/failure regressions; News retry/loading;
  Arena expression/ballot/layout checks; bilingual Ritual guides, downloads and
  print; homepage search/filter/no-JavaScript; AdSense nonce/eligibility; shared
  materials across 31 public routes and signed-in governance/client fixtures.
- Theme/layout checks cover narrow phones, tablet and desktop (including
  320/390/768/1440px); the Take a Break matrix also covers 360/430/1280px. These
  are Chrome viewport checks, not native-device Safari measurements.
- A separate 28-route cold-load sweep had no page JavaScript errors. Expected
  empty-edition 404 and unavailable local Arena-score 503 states remain honest;
  they were not hidden to improve the report. Final targeted sweeps also have
  no page errors or monitored idle-language mutations.
- Visual review preserves existing glossy materials, icons, spacing and themes.
  Before/after full-page dimensions match for Home, Take a Break and News; News
  screenshot pixels match exactly. Homepage raster resampling and transient
  rendering states are not represented as a global pixel-identical claim.
- Syntax and `git diff --check` pass. During this local implementation stage, no
  production deployment, account changes, migration or Chambers/business-data
  writes were performed. Subsequent publication is recorded below.

Browser evidence: `.publish/performance-final-browser`,
`.publish/performance-games-final`; sweeps:
`.publish/performance-{before,after,final}.json`,
`.publish/performance-ritual-final.json`; delivery:
`.publish/performance-delivery.json`. Screenshots:
`.publish/performance-{before,final}-{home,take-a-break,news}.png`.

## Remaining work

1. Mobile does not meet the requested performance targets. Repeat normal-ad
   measurements on a stable physical mobile/network profile, then evaluate
   provider loading/commercial tradeoffs and remaining first-party style/layout
   work. Do not postpone resources beyond the audit window to manufacture a score.
2. Continue app-specific startup-layout work on Pocket Pause, Timetable Lite,
   Moment Studio and the separate remembrance calendar. The shared-header fix
   helps, but the broader sweep still shows delayed app-content shifts there.
3. Profile the astronomy/calendar module and other large optional app data before
   adding further code splitting. Keep calculations and source/data integrity
   separate from delivery changes.
4. Add dependency-aware content hashes before immutable caching. Existing
   revalidation remains intentional. Public/private API cache boundaries must
   remain unchanged.
5. Publication and normal production mobile/desktop follow-up audits are now
   complete. Continue repeating production checks after future changes, retaining
   the current tenant-aware Worker configuration.

## Production publication and follow-up

User-authorised performance commit `536b143` and loading-meter correction
`e883c29` are live at https://apps.sushantsynapse.com. Final Worker version:
`3e2f2830-a42d-4a0e-adc9-cc7672c5eda3`. The first performance publish used Worker
`a4b33c90-bf77-465b-9541-5e7fb1173ef0`; verification found the transient issue
described below and the final publish includes its fix. The existing production
configuration and `--keep-vars` preserve organisation mode, D1 and rate limits.
No migration, bootstrap, account or Chambers/business-data mutation ran.

Live checks confirm ten exact asset matches, healthy storage, initial homepage
markup, working search, zero monitored language-helper mutations, 48 responsive
light/dark layouts across six routes, Daily Spark and Lights Out launch. Account
entry still redirects to `/account`; unscoped `/api/state` returns 409 and internal
`/_pages/home.html` returns 404. The functional browser blocked ads, tracking and
API writes and observed no page errors or attempted writes. Live screenshot
review confirms the existing design.

The initial live narrow-screen check exposed a loading-only Arena issue: three
scoreboard segments defaulted to 50% each before the app module assigned real
values. At 320px they could extend the document to 422px. Initial widths now start
at zero; real totals and the final visual presentation are unchanged. A held-module
browser regression plus cinematic-layout and optimistic-ballot tests all pass
(**3/3**). The complete live layout matrix then passed without waiting away this
loading state. This adds one distinct regression workflow to the earlier 29.

Normal-ad production Lighthouse follow-up, same tool/default form-factor settings
as the initial live baseline:

| Metric | Mobile live before | Mobile live after | Desktop live before | Desktop live after |
| --- | ---: | ---: | ---: | ---: |
| Performance | 4 | 64 | 43 | 69 |
| FCP | 4.05 s | 2.94 s | 1.65 s | 2.32 s |
| LCP | 9.95 s | 3.68 s | 2.65 s | 2.56 s |
| TBT | 11,229 ms | 813 ms | 144 ms | 56 ms |
| CLS | 0.752 | 0 | 1.250 | 0.0028 |
| Speed Index | 15.39 s | 4.04 s | 4.80 s | 4.19 s |

These are single live lab observations, not field measurements or an equivalent
environment to the local compressed fixture. The local desktop score of 100 did
not reproduce on the live delivery path. **The live 90+ targets remain unmet on
both form factors**, and desktop FCP did not improve in these observations.
Normal third-party resources remain enabled in both live Lighthouse runs.

Evidence: `.publish/performance-release-live.cjs`,
`.publish/performance-release-live.json`, `.publish/performance-release-home.png`,
`.publish/performance-release-break.png`, `.publish/performance-meter-tests`,
`.publish/lighthouse-production-after-{mobile,desktop}.report.{json,html}` and
`.publish/performance-release-lighthouse.cjs`.

---

<a id="performance_reuse_plan_2026-10-24"></a>

# Performance and reuse implementation plan

Status: review and proposal only. No application implementation, production
change, benchmark or migration was performed for this review. Source sizes below
are uncompressed filesystem measurements, not browser transfer or latency gains.

## Existing improvements to preserve

The app registry, fingerprinted asset dependency graph, filtered delivery CSS,
early theme/layout reservation, shared initial authentication promise, lazy game
controllers, shared downloads/text/archive helpers, Satire light cast metadata,
shared card face and reaction controller already exist. Extend these boundaries
rather than replacing them. Node mode and live organisation-scoped Workers/D1
remain distinct adapters. Business validation stays app-owned.

## Priorities and concrete changes

| Order | Finding and source | Proposed change | Gain to verify | Risk/size |
| --- | --- | --- | --- | --- |
| 1 | `fund-sources.mjs` statically imports `fund-runtime-references.json` (15,577,154 bytes) and calls `prepareReferenceSearch` at module initialization. `worker.mjs` imports that module on the shared Worker path. | Export immutable, versioned public reference partitions and a small manifest; load only the Fund Lens partition needed by a request. Reuse the existing static-archive delivery approach and bounded request deduplication. Keep coverage provenance and last-good fallback. | Remove the large reference payload from Worker code and unrelated initialization. Measure final bundle size, initialization CPU and Fund Lens first-search/coverage latency; avoid merely moving the delay into the first search. | Medium/large |
| 2 | `theme.js` observes the whole document; `language.js` observes body mutations and traverses translation roots on every refresh. Home discovery, visitors and shell reconciliation add independent observers. Satire's second-based countdown creates repeated DOM mutations. | Add a small shared UI lifecycle that announces shell readiness, language/theme changes and replaced app roots. Translate only added/changed owned subtrees; initialize theme controls only when added. Keep one scoped fallback observer for legacy apps. Cache control/root references and skip unchanged text writes. | Count callbacks, nodes visited, DOM writes and scripting time on idle Arena, voting and large forms. A reaction count update should not cause a full chrome translation walk. | Medium/medium |
| 3 | Satire countdown writes two nodes every second although it displays minutes. A successful score poll calls `refreshResults`, producing a second request every 30 seconds. `edge.mjs` transfers retained ballots into JS and groups them using repeated array searches. | Update countdown at minute boundaries plus explicit visibility/year-rollover events. Add optional arena filtering and a compact today/yesterday summary to the existing score response, retaining the full history endpoint. Aggregate retained ballots in SQL with the same deduplication, IST dates and privacy-removal semantics. Inspect query plans before choosing indexes. | Steady countdown timer writes: about 120/minute to about 2, excluding explicit refreshes. Steady feed polling: 4 to 2 requests/minute if the compact summary is combined. DB rows returned should scale with groups, not individual retained ballots. These are proposed structural targets, not measured speedups. | Medium/medium |
| 4 | `edgeApi` constructs/begins the general repository and checks session before dispatching public services. Completed GETs then check the global revision. The Arena service uses its own DB operations underneath. | Classify routes first; construct only the adapters needed. Public editorial reads and Arena operations should avoid unrelated repository setup, while authenticated admin branches retain their checks. Introduce an explicit shared route context and transport contract. | For the current public Arena GET path, remove the two outer revision reads (`begin`/`unchanged`) only after proving they protect no state used by that route. Count queries for guest, signed-in and private routes separately. | Medium/medium |
| 5 | Many app-local API functions independently parse JSON, attach status errors, choose timeouts and manage stale responses. `availability.js` intercepts global fetch with app-specific exceptions. | Add a small `packages/http` browser transport: JSON/204 handling, explicit timeout, caller abort signal, credentials and status/code errors. Add optional deduplication for identical in-flight GETs, keyed by request scope. Keep auth invalidation, optimistic state and app outage messages in each app. Migrate incrementally before retiring interception. | Fewer inconsistent request/error implementations; cancellation prevents obsolete work. Verify each migrated screen retains its failure/reconciliation behaviour. No automatic retry of writes or persistent private-data cache. | Medium/medium |
| 6 | The existing `downloadBlob` helper has not been adopted throughout: a source scan finds 20 `createObjectURL` occurrences in 16 non-test, non-bundle JS files, including the Android bridge and shared helper themselves. | Migrate ordinary downloads in Arena, Ritual, Focus, BatchFee and Tournament to the existing helper. Reuse `escapeHtml` where its HTML text/quoted-attribute contract matches, and share clipboard/native-share transport with app-provided text and layouts. Do not alter the Android bridge hook or replace preview URLs indiscriminately. | Remove redundant URL creation/revocation code and unify cleanup behaviour. Expect maintenance gains; byte savings must be measured rather than promised. | Low/small |
| 7 | Node/edge route families and SQL/native organisation repositories repeat policy orchestration; Samaj's edge adaptation alone has about 72 KB of adapter modules. Some shared rendering markup is still copied across HTML entry points. | Extract proven pure validators, permission orchestration and shared view fragments into their current app/package owner. Repositories retain engine-specific transaction/SQL behaviour. Generate shared chrome/metadata and derived entry pages from one build-time source. Inventory generated versus maintained files before deleting anything. | Fewer parallel rule edits, lower drift and less post-load DOM reconciliation. Use cross-adapter contract tests, including denied access and conflicting writes. Source reduction does not automatically imply runtime reduction. | High/large; last |
| 8 | Chambers loads complete scoped state for operations and derives next hearing/payment totals through repeated filters. Feedback and Confessions read, parse and rewrite bounded settings documents. | First index current in-memory state by case/client/invoice once per request. Add scoped list/pagination/targeted-read endpoints only where actual payload/query measurements justify them. Consider normalized community records only when document sizes/contention warrant a separate migration. | Measure state payload, query count, aggregation CPU and conflict rates at representative dataset sizes. Retain atomic hearing/date changes, invoice balances, ownership checks and storage-backed preferences. | Medium/high; evidence-gated |

## Implementation sequence

1. Establish a reproducible baseline on home, all Arena routes, one profile,
   News, Fund Lens search/coverage and Ritual calendar. Measure private Chambers
   with isolated fixtures, not production records. Use cold/repeat cache, mobile
   CPU/network settings, external ads consistently included/excluded, and several
   runs. Capture request/byte totals, LCP/CLS, scripting/long tasks, DB query and
   returned-row counts, Worker bundle/initialization, build time and page errors.
2. Deliver low-risk changes separately: countdown write guards, existing helper
   adoption and scoped observer work. Give each change its own before/after result.
3. Split Fund Lens runtime data; then optimize Arena summary and SQL reads. Keep
   these independent releases so data-loading and polling regressions are clear.
4. Introduce shared HTTP transport and route contexts one app at a time. Handle
   public routing first; refactor protected operations only after adapter parity.
5. Consolidate business services and shared page templates last. Leave schema
   migrations and full-state API replacement as separate, evidence-led work.

## Verification and reporting

- Compare median and slower-run results under the same conditions; report actual
  improvements, unchanged metrics and any regressions. Do not reuse historical
  Satire savings as gains from this plan.
- Keep focused failure-path, responsive/theme, keyboard, language, sharing,
  Android download and first-paint checks. Use isolated temporary data for API
  tests and prove scoped access, stale-response handling and atomic write parity.
- Add CI budgets for per-route startup bytes/requests, unexpected rich-module
  loads, duplicate assets and Worker reference-data growth. Use deterministic
  counts for required checks; timing budgets need tolerances.
- Repair stale affected test expectations explicitly. The earlier broad run's
  Take-a-Break assertion expects eight cards while the current catalogue has
  seven; this is a known test-maintenance item, not evidence of a new performance
  regression.
- Commit/deploy only after the user authorizes implementation. Review contains
  no new app code, migrations, production writes or deployment.

## Extensions worth sharing

`packages/http`: transport, abort/timeout and typed status errors.
`packages/ui`: scoped lifecycle hooks, existing downloads/text helpers and thin
share/copy helpers. App-owned presenters retain card, export and message content.
`packages/database`: adapter contracts and query instrumentation; app-specific
queries and tenant policy remain in their existing owners. Build tooling owns
shared chrome generation and versioned public reference manifests.

Avoid a universal CRUD layer, a framework rewrite, a platform-wide state store,
or caching authentication/licensing decisions to claim performance gains.
# Implementation status

The concrete performance/reuse work is implemented and verified. See
[results and release verification](MAINTENANCE_REVIEW_ARCHIVE_2026.md#performance_reuse_results_2026-10-24).
The proposal below is retained as the original review; evidence-gated persistence
and API redesign remain deferred as explained in the results.

---

<a id="performance_reuse_results_2026-10-24"></a>

# Performance and reuse implementation — 24 October 2026

Implemented the concrete changes in [the review plan](MAINTENANCE_REVIEW_ARCHIVE_2026.md#performance_reuse_plan_2026-10-24). Production deployment and live measurements are recorded below when verified. No schema migration, account remapping or production data reset is involved.

## Measured gains

| Measurement | Before | After | Interpretation |
| --- | ---: | ---: | --- |
| Comparable local Worker bundle | 19,257,390 bytes | 3,482,004 bytes | 81.9% smaller; identical esbuild settings, not browser transfer |
| Wrangler upload, raw | 18,826.34 KiB | 3,421.09 KiB | Production deploy output; 81.8% smaller |
| Wrangler upload, gzip | 2,757.20 KiB | 567.13 KiB | Production deploy output; 79.4% smaller |
| Chambers summary calculation | 0.490 ms | 0.137 ms | 72.1% less time in a synthetic local benchmark; not API latency |
| Arena guest polling queries per cycle | 7 | 3 | Scores and two-day results share one request |
| Arena steady polling requests per minute | 4 | 2 | Existing full results endpoint remains available |
| Duplicated footer source | 28 copies | 1 helper | Net source reduction of 24,255 bytes |
| Idle language TreeWalker scans / 30 seconds | 128 | 0 | Same read-only live browser instrumentation |
| Countdown DOM mutations / 30 seconds | 62 | 2 | Minute-boundary writes; count depends on sampled boundary |

The calculation benchmark used 250 rows, 1,000 iterations per sample, seven samples after warm-up, and asserted matching results. Before/after browser transfer observations are individual runs and should not be interpreted as controlled latency benchmarks.

## Implementation and ownership

- Fund Lens no longer imports the 15.6 MB reference JSON into the executable Worker. The build publishes immutable hashed public partitions: a compact base, lazy offline search and coverage indexes, and bounded coverage row chunks. Binding-specific promise caches deduplicate reads and discard failures. Complete coverage/provenance fields remain available.
- The early theme script owns one shared mutation subscription hub. Language and shell consumers inspect only relevant changes. Arena countdowns update at minute boundaries and pause while hidden; score changes do not trigger full language scans.
- Arena reads use grouped SQL, lightweight cast metadata, and a combined scoped score/today/yesterday response. Public dispatch avoids unrelated session/repository setup while retaining origin, maintenance, rate and ballot safeguards.
- `/shared/http.mjs` owns JSON/error/timeout/abort behavior, with optional scoped in-flight GET deduplication. Arena, editorial, Support, Feedback and organisation administration use it. App-specific state, permissions and error presentation remain with each app.
- Existing shared download and HTML escaping helpers replace repeated implementations. A canonical server-composed legal footer supplies real HTML before JavaScript starts.
- Chambers read summaries use linear Maps, preserving the existing payment-rounding conventions. Chambers and Tournament share fresh organisation-scope reads; role decisions remain in their respective services.
- Delivery builds minify module-local identifiers while preserving public exports and classic-script globals.

Full-state API replacement, pagination and normalized Feedback/Confessions persistence were conditional proposals. They are deferred until volume/query evidence justifies their compatibility and migration cost. No storage format was changed in this release.

## Verification

- 379 API/unit/contract tests passed in the complete suite.
- 49 Arena/portal browser workflows passed, including 31 profiles across widths/themes, reactions, sounds, shares and failure rollback.
- 18 cross-app browser workflows passed for scoped Chambers, Focus and Ritual Assist.
- 11 administration/Feedback browser workflows passed after transport adoption.
- 13 language/beta browser checks, 15 Cloudflare tests, four static chrome checks and the focused delivery/HTTP contracts passed.
- A targeted browser assertion verified zero translation scans for Arena score mutations.
- Generated production assets passed 15 routes in both themes (30 checks), with zero page errors, against an isolated temporary API database.
- Production Wrangler dry-run passed. Tests and preflight used isolated data; production ballots/accounts were not modified.

Measurement scripts/logs are ignored local artifacts under `.publish/reuse-*`. Release verification below records the published Worker and live read-only observations.

## Release verification

Implementation commit: `5c7fef1`. Deployed with the existing production config and
`--keep-vars`; Worker version `22893e03-8326-4dc9-8527-7547db9a2354` serves
`https://apps.sushantsynapse.com`. No database migration was run.

Read-only live checks passed for Fund Lens index, default/text/numeric coverage
queries, and an official mapped scheme (152073, 52 holdings). Hashed partitions
return immutable JSON; a missing partition returns 404 with no-store. All three
new arena scopes return scores plus two days of results. Public editorial remains
available; anonymous legacy private APIs retain their scoped-adapter 409 boundary.

Nine live mobile routes passed light/dark checks with zero page errors, including
all arena types, the Adalat detail page, Fund Lens, Ritual Assist, Focus and
Feedback. The shared language menu works. Arena loads use the combined summary
and do not request the separate full-history endpoint at startup.

| Live arena observation | Encoded bytes before | Encoded bytes after | Requests before → after |
| --- | ---: | ---: | ---: |
| Politicians | 436,596 | 437,507 | 27 → 30 |
| News anchors | 550,262 | 550,502 | 28 → 30 |
| Actors | 653,658 | 653,899 | 28 → 30 |
| Corporates | 618,517 | 618,649 | 28 → 30 |

These individual same-origin, non-API resource observations show roughly flat
page bytes and a few additional shared-module requests, not a page-transfer
reduction. They are not controlled load-time benchmarks. All four still have zero
card-layout removals, one light cast module, no rich persona startup requests and
no applause audio startup download. The demonstrated improvements are Worker
upload size, summary calculation/query work and background DOM activity.
