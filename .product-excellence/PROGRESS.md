# Progress



Combined regression complete (2026-12-09 IST). Node passed 621/621. Chrome passed 74/75 in one run. Its sole failure was the Focus duration-lock clock race, corrected during the run and verified afterward with all three clock cases passing. All 75 workflows have passing evidence across the combined and focused runs. The broader Cloudflare browser suite remains open.

Fresh full Node regression complete (2026-12-09 IST). All 621 checks passed. The new 75-case Chrome run remains in progress. The Focus duration-lock case failed before the final clock fixture change and passed afterward in the 3/3 focused rerun.

Fresh regression follow-up (2026-12-09 IST). The original Focus elapsed-time case passed in the new broad run. The duration-controls case exposed the same mock-clock race, showing 03:59 at a 04:00 assertion. All three Focus tests that advance the mock clock now share a frozen setup and passed their focused Chrome rerun. The 75-case run was already underway before that change. The full Node run is also in progress. See `focus-stable.log`, `browser-final.log` and `node-final.log`.

Fresh regression started (2026-12-09 IST). The full Node suite and the same 75-case Chrome selection are running against the updated tree. Logs are `node-final.log` and `browser-final.log`. Verification remains open until final totals are recorded.

Finished the focused follow-up for the combined Chrome failures. Moment Studio canonical public catalogue, three utility checks and three Timetable Lite checks passed, along with the Focus and certificate checks recorded below. Original combined result was 62/75. Next verification is a clean combined run of the updated tree and a fresh full Node run, whose earlier log stops before its totals.

Moment Studio follow-up (2026-12-09 IST). Updated certificate browser tests to open Certificate options before using its fields. Chrome passed the reference workspace, branded exports, personal awards and donation readability cases. The canonical catalogue launch test was updated for the current compact card and rerun separately. Continued into the utility regressions and updated their Photo Resize, Focus and Team Mixer entry points. Focused logs are `moment-options-fixed.log`, `moment-catalogue.log` and `utility-rerun.log` in this folder.

Focus timer reruns passed 3/3. Continued into Moment Studio and corrected the phone keyboard test to target the active certificate design disclosure. Local Chrome passed at 320 and 390 px. Next incomplete Moment Studio cases cover the reference workspace, certificate exports and catalogue preferences. The organisation account rerun passed 2/2. See TEST-RESULTS.md for exact scope.

Regression follow-up (2026-12-09 IST). Focus's 320 px timer test skipped the expected second because its mock clock advanced during browser assertions. The test now freezes the clock between explicit jumps. The app timer code was untouched. The focused Cloudflare rerun passed 7/7. BatchFee Lite passed 5/5 and Kiraya Saathi passed 11/11 in the combined Chrome run. Moment Studio is the next module in that run, with a focused keyboard check for the certificate design picker started separately. Full regression remains open.

Combined regression checkpoint (2026-12-09 IST). Started the full Node suite and a 75-case Chrome pass covering BatchFee Lite, Focus, Kiraya Saathi, Moment Studio, QR Maker, Timetable Lite and portal navigation. The first four BatchFee cases passed. The initial Node run recorded seven Cloudflare setup failures from Windows denying an esbuild output write and an organisation preview startup timeout. A focused Cloudflare rerun progressed past the denied write. Final totals and timeout reproduction are pending. Logs: .product-excellence/combined-node.log and .product-excellence/combined-browser.log. No source changes, commit, or production promotion.

moment-design-picker production release (2026-12-08 IST). The certificate design picker opens over the preview. Done restores the same scroll position, and Edit details focuses the recipient field. Chrome checked seven widths and a PDF download. Worker `b8bf3c39-ce0d-4c33-9d78-755f332c77d6` took 100% of traffic and its app route returned HTTP 200. Rollback target `9f796b3e-4832-4536-9d6d-cb6fdb67babf`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/moment-design-picker/`.

pandit-booking production release (2026-12-08 IST). The booking desk filters requests, confirmed ceremonies and closed records. The selected filter stays in place during automatic refreshes, and the active tab stays visible on phones. Worker `9f796b3e-4832-4536-9d6d-cb6fdb67babf` took 100% of traffic and its app route returned HTTP 200. Rollback target `ab8e8503-e649-44ef-a4f2-9351c1133c4f`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/pandit-booking/`.

lyric-video production release (2026-12-08 IST). The timing review lists lyric lines with timestamps. Selecting a line seeks the recording and canvas preview to that time. A sample MP4 exported. Worker `ab8e8503-e649-44ef-a4f2-9351c1133c4f` took 100% of traffic and its app route returned HTTP 200. Rollback target `27646d87-1ff9-4490-85be-7e10ddf60b23`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/lyric-video/`.

moment-certificate production release (2026-12-08 IST). Certificate preview and download stay first on phones. The editor exposes recipient and contribution fields and gathers optional choices in one disclosure. A sample PDF exported. Worker `27646d87-1ff9-4490-85be-7e10ddf60b23` took 100% of traffic and its app route returned HTTP 200. Rollback target `99eeaaaa-3d17-4cb9-a81d-b3c8d3b4cb28`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/moment-certificate/`.

audio-to-video production release (2026-12-08 IST). The cover editor puts generation and cancellation next to the preview. The finished video replaces the artwork and offers its filename and download. A disposable Chrome export produced an MP4. Worker `99eeaaaa-3d17-4cb9-a81d-b3c8d3b4cb28` took 100% of traffic and its app route returned HTTP 200. Rollback target `ef2b019e-29b9-4434-8392-f1034dacfbd6`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/audio-to-video/`.

kiraya-saathi production release (2026-12-08 IST). Rent bills show the last recorded payment and link directly to its PDF or print receipt. A disposable partial-payment flow produced a PDF. The release keeps a small source overlay and removes the generated staging tree after asset confirmation. Worker `ef2b019e-29b9-4434-8392-f1034dacfbd6` took 100% of traffic and its app route returned HTTP 200. Rollback target `a8a25859-310d-4031-a824-1f6069327507`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/kiraya-saathi/`.

hisabio production release (2026-12-08 IST). The payment form shows the billing cycle and balance for the selected service. Historical bills require an actual payment date, and a successful save opens the matching cycle history. Offline cache advanced to v10. Worker `a8a25859-310d-4031-a824-1f6069327507` took 100% of traffic and its app route returned HTTP 200. Rollback target `d3083765-3c43-4d59-b27e-5c3c6ee7042f`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/hisabio/`.

tournament-lite production release (2026-12-08 IST). The match centre appears sooner on phones and adds counted filters, including Ready to score. Saving a result keeps the filter and restores focus to the match action or filter. Worker `d3083765-3c43-4d59-b27e-5c3c6ee7042f` took 100% of traffic and its app route returned HTTP 200. Rollback target `77bc4b15-60da-4d48-ac5c-0ccdf01f7a31`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/tournament-lite/`.

timetable-lite production release (2026-12-08 IST). Setup starts higher on phones. Excel import stays visible, and backups have a dedicated panel with a keyboard-accessible import button. Worker `77bc4b15-60da-4d48-ac5c-0ccdf01f7a31` took 100% of traffic and its app route returned HTTP 200. Rollback target `7c30d8c5-7548-412e-8504-5a1f62d63759`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/timetable-lite/`.

bill-splitter production release (2026-12-08 IST). The settlement has a shareable payment summary, a separate full breakdown, and a direct return to editing. Worker `7c30d8c5-7548-412e-8504-5a1f62d63759` took 100% of traffic and its app route returned HTTP 200. Rollback target `328a69b2-918a-4ae5-8794-7e3cf4aa8a8c`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/bill-splitter/`.

focus production release (2026-12-08 IST). One primary timer button changes between Start, Pause and Resume. The timer links directly to the task list. Worker `328a69b2-918a-4ae5-8794-7e3cf4aa8a8c` took 100% of traffic and its app route returned HTTP 200. Rollback target `d27e5f72-b2d0-45db-bcc9-05370b08c9c1`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/focus/`.

photo-resize production release (2026-12-08 IST). Desktop shows original and resized images side by side. Phones show a compact form followed by the result. Worker `d27e5f72-b2d0-45db-bcc9-05370b08c9c1` took 100% of traffic and its app route returned HTTP 200. Rollback target `8517eb47-51c8-4925-ad69-460d378bda95`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/photo-resize/`.

batchfee-lite production release (2026-12-08 IST). Monthly fee generation reads and writes the latest IndexedDB state in one transaction. Worker `8517eb47-51c8-4925-ad69-460d378bda95` took 100% of traffic and its app route returned HTTP 200. Rollback target `17cc0cb5-11bd-4a71-87db-9c69f4001033`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/batchfee-lite/`.

ritvayam production release (2026-12-08 IST). The report workspace and PDF and print paths now use the revised local implementation. Worker `17cc0cb5-11bd-4a71-87db-9c69f4001033` took 100% of traffic and its app route returned HTTP 200. Rollback target `a5f7bc93-21a0-46ee-9d3e-3ff2e40ed16c`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/ritvayam/`.

qr-maker production release (2026-12-08 IST). A dedicated QR result stage puts preview and download together. Worker `a5f7bc93-21a0-46ee-9d3e-3ff2e40ed16c` took 100% of traffic and its app route returned HTTP 200. Rollback target `4addacf1-1661-46a3-a22d-3a31ce9e15e4`. Tests deferred to the combined pass. No commit or database migration. See `.publish/phased-app-releases/qr-maker/`.

Moment Studio is deployed with preview-first certificate, card and condolence editors on Worker `4addacf1-1661-46a3-a22d-3a31ce9e15e4`. Mobile and export checks and the rollback checkpoint are in `.publish/moment-studio-simple/`.

Moment Studio is live on Worker `84a67c7d-4032-48e6-938e-1f476f2c854e`. Production browser checks passed for all three editors, downloads and Ritual Assist. Rollback and live screenshots are in `.publish/moment-studio-refresh/`.

Moment Studio editors were reorganised around content, design and live export. Chrome verified the certificate, card and condolence journeys, with screenshots and a source patch under `.publish/moment-studio-refresh/`. Ritual Assist tab stability was deployed on Worker `726ddfa6-2b32-4b07-a191-6669177bccb5` and verified in live Chrome.

Ritual Assist tab stability is verified locally. The tab row now stays in the same position and retains the same button dimensions across Vrat Dates, Shraddh & Barsi and Ritual Prep. Chrome geometry comparisons passed at seven widths in English, Hindi and Gujarati. The deployed calendar redesign remains active.

Ritual Assist's Vrat Dates and Shraddh & Barsi workspace redesign is live on Worker `1b167ce0-46d1-4517-93e0-d8eb135ab618`. Desktop shows input forms alongside results. Phone users reach results after calculation without tabbing through the form again. Ritual Prep navigation and checklist persistence passed browser verification. Live mobile navigation passed across all three tabs with server writes blocked. See `.publish/ritual-workspace-design/` for screenshots, release logs and rollback instructions.

JapSeva's landing and counting workspace were redesigned, verified locally and deployed as Worker `3cf407c3-6add-4c6f-8d20-d8631d1a6a8a`. The live browser completed practice, counting, certificate and library navigation with server writes blocked. The isolated release preserved the previous production functionality fixes. Ritvayam and QR Maker redesigns remain local. Screenshots and the Worker rollback command are in `.publish/japseva-redesign/`.

Five local phase patches are recorded in CHECKPOINTS.md. TEST-RESULTS.md records exact verification.

1. Preserve Chambers task continuation through shared sign-in.

2. Restore the Cloudflare checks for supported spreadsheet assets.

3. Require positive persisted amounts in Chambers at the paise precision.

4. Generate monthly Kiraya Saathi bills once across tabs.

5. Refresh the cross-app browser test to cover current BatchFee and Tournament entry points.

The full Node suite passed 621/621. Selected browser checks for browser-local finance, devotional workflows, media outputs and play also passed. The repository inventory is established. Full end-to-end coverage for every module remains open.

Academy follow-up is implemented locally. BatchFee Lite generates monthly fees from the latest state inside one IndexedDB transaction. Two Chrome tabs advanced the ledger by one revision and generated one December fee. Stale manual changes still reject. The Academy baseline, existing BatchFee checks and focused rollover rerun passed.

Managed-workspace verification passed for all six Pandit Booking journeys and three selected Chambers Client Portal and Digital Samaj access journeys. Both selected media journeys passed for Audio to Video and Lyric Video. Ritvayam's browser coverage now uses the current report navigation, PDF download and chart selectors. All three selected journeys passed across their focused runs.

Ritvayam native print is fixed locally. Chrome confirmed that printing from outside the Report section displays the redacted report and restores the prior hidden state afterward. The exact-time D9 boundary browser check now exercises the labelled preview and exclusion from default export. All 20 Ritvayam platform cases passed across the suite and focused reruns.

The next-module checks are complete for Focus, QR Maker, Picksy and Team Mixer. Cross-app coverage now uses the current Ritual Assist checklist removal and Focus task undo flows. All 29 cases passed across the suites and focused reruns.

Current priority is visible product improvements. Ritvayam's report workspace and QR Maker's editor/result workflow were rebuilt locally and exercised in Chrome. The expanded Admin and Chambers browser run passed 14/14 before the redesign. Earlier Cloudflare test edits were preserved. The full Cloudflare browser suite remains open and does not drive the next design choice. Continue with a rendered review of the next high-use screen and implement the user-facing improvement before running focused checks. Keep work uncommitted.
