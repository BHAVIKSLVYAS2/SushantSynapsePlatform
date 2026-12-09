# Test results



Fresh combined Chrome run finished with 74 passes and one Focus duration-lock failure. The unchanged assertion passed after the shared frozen-clock setup, along with the two other timer cases. `browser-final.log` and `focus-stable.log` document those separate runs.

Fresh full Node regression passed **621/621** with generated Cloudflare asset writes enabled. The three Focus clock cases passed their focused Chrome rerun after the second timing fix. The broad Chrome run was already underway before that fix. See `node-final.log`, `focus-stable.log` and `browser-final.log`.

The focused Moment Studio Node suite passed 4/4, including migration-free normalization of saved favourites and recents and canonical launch from legacy app IDs. The Chrome catalogue check covers the direct public link. The fresh combined Chrome and full Node logs are `browser-final.log` and `node-final.log`.

## Combined regression follow-up (2026-12-09 IST)

- The original combined Chrome run finished with 62 passes and 13 failures. Each affected workflow passed its focused rerun after updates for current controls and explicit clock steps. The catalogue case now covers the public canonical link and certificate entry. The earlier mocked signed-in preferences scenario remains outside that check. A fresh combined run on the updated tree remains open.

- This pass verified five Moment Studio cases, three utility cases and three Timetable Lite cases. Timetable coverage includes quota failure recovery, actual Excel import/export, timetable generation and backup. Logs are `moment-options-fixed.log`, `utility-rerun.log`, `timetable-rerun.log` and `catalogue-timetable-final.log`.

- Focus elapsed-background-time check passed 3/3 in Chrome after freezing the mock clock between explicit jumps.

- Moment Studio certificate-picker keyboard and viewport check passed at 320 and 390 px after targeting the certificate disclosure. The combined run also identified open failures in certificate export and catalogue journeys. The branding case times out because it tries to select the certificate type before opening Certificate options.

- Focused Cloudflare checks passed 7/7 with local bundle write access. The isolated organisation account suite passed 2/2 after a startup timeout in the combined run.

- BatchFee Lite passed 5/5 and Kiraya Saathi passed 11/11 in the combined Chrome run. Final combined totals remain open.

| Phase | Local evidence |

| --- | --- |

| Shared task continuation | 3 Node tests passed, including Worker GET and HEAD redirects. 2 account continuation Chrome scenarios passed. |

| Cloudflare release gate | 7 Cloudflare checks passed with local bundle build access. The first broad invocation had 614 passes and 7 blocked Cloudflare cases due to sandbox write restrictions. |

| Chambers | 16 Node API tests and 4 D1 tests passed using disposable databases. Invalid sub-paisa amounts were rejected. A one-paisa expense was accepted. |

| Kiraya Saathi | 6 model and 11 Chrome tests passed. Tests covered shared month rollover, stale saves, storage denial, legacy records, receipt files and keyboard focus. Layout checks ran at 320, 390, 768 and 1440 px in light, dark and deep themes. Inspected the 390 px light and dark screenshots in .publish. |

Logs are under .publish/product-excellence. A module-wide responsive and accessibility assessment has not been performed.

The build-capable full npm test rerun passed 621/621 with isolated fixtures. Selected Phase 5 Chrome journeys passed across Hisabio, Bill Splitter and Timetable Lite (six total, including the Excel case rerun with an isolated Playwright artifact directory). The four Phase 6 Chrome checks passed for JapSeva PDF and audio and Ritual Assist input persistence and request failure handling.

The refreshed cross-app Chrome regression passed. It covers Chambers, BatchFee Lite, Tournament Lite, Digital Samaj and default Node sign-in. All three selected Phase 7 Chrome cases passed for Moment Studio, Photo Resize and Take a Break.

## Continuation

- Academy baseline 11/11 in Chrome, including all seven Timetable Lite cases. After the BatchFee fix, the four existing Chrome scenarios passed and the corrected two-tab fixture passed on its focused rerun. Eight BatchFee model/schema tests passed. Inspected the 390 px dark dashboard screenshot.

- Pandit Booking 6/6 in Chrome. Selected Client Portal and Digital Samaj checks 3/3.

- Audio to Video and Lyric Video 2/2 in Chrome, covering long-track cancellation, invalid audio and actual MP4 export.

- Ritvayam 9/9 export model tests and three selected browser journeys passed across focused runs. Verified default identity redaction in preview, real tagged PDF download, current D9 selection, keyboard activation, Dasha selection and pending calculation cancellation. Inspected the 390 px report preview. Native print and wider platform checks remain open.

Continuation logs are named `resume-*.log` in `.publish/product-excellence/`.

## Native print and utility follow-up

- Ritvayam native print was reproduced as blank outside the Report section. Chrome verified the fix, default redaction, report visibility restoration, PDF download and time-sensitive D9 export exclusion. Inspected the 320 px Gujarati report preview. Export model suite passed 9/9.

- Ritvayam platform suite passed 17/20 on the broad run. The three failures involved generic SVG matching and an outdated heading assertion. All three passed on focused reruns using actual chart and planet controls.

- Focus and QR Maker suite passed 20/22 on the broad run. Both corrected Ritual Assist removal and Focus undo/reload checks passed a focused rerun. Picksy and Team Mixer passed 7/7.
