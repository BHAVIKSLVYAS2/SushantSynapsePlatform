# Phase checkpoints



Base HEAD for this batch is bd630552. The previous production rollback checkpoint is independent. To verify a phase can be reversed, run git apply --reverse --check against its patch from the repository root. To revert that phase, run git apply --reverse against the same patch after reviewing subsequent edits.

| Phase | Patch under .publish/checkpoints |

| --- | --- |

| Sign-in continuation | functionality-phase-1/task-continuation.patch |

| Cloudflare asset gate | functionality-phase-2/cloudflare-gate.patch |

| Chambers paise validation | functionality-phase-3/chambers-paise.patch |

| Kiraya Saathi month rollover | functionality-phase-4/rental-rollover.patch |

| Cross-app navigation regression | functionality-phase-5/current-navigation-test.patch |

| BatchFee Lite month rollover | functionality-phase-6/batchfee-rollover.patch |

| Ritvayam report and chart browser coverage | functionality-phase-7/ritvayam-browser-coverage.patch |

| Ritvayam native print and combined browser coverage | functionality-phase-8/ritvayam-print-and-browser-coverage.patch |

| Current Ritual Assist and Focus browser coverage | functionality-phase-9/current-utility-browser-coverage.patch |

Phase 8 includes the Phase 7 test edits. Use the combined patch when reversing both from the current tree.

Focus clock follow-up. To reverse only the shared clock change, restore the inline fixed-clock setup in the elapsed-background-time case and plain `page.clock.install()` in the duration-lock and invalid-preference cases, then remove the `freezeClock` helper.

Timetable Lite regression follow-up. Revert the Files & backups disclosure changes in the corrupt storage, Excel round-trip and complete anonymous setup cases to reverse this test-only increment.

Moment Studio and utility regression follow-up. Reverse the added Certificate options clicks and restore the prior favourite assertion and catalogue test title in `apps/moment-studio/tests/browser.spec.js`. In `apps/qr-maker/tests`, restore the previous Photo Resize label, Focus pause selector and Team Mixer route. These reversals affect browser coverage only.

Moment Studio picker check. To reverse only this test change, restore the `Change design` link locator in the viewport assertion of the first test in `apps/moment-studio/tests/browser.spec.js`.

Focus timer regression follow-up. To reverse only this test change, remove the fixed clock setup in the elapsed-background-time test in `apps/focus/tests/browser.spec.js` and restore `await page.clock.install();` immediately before the viewport setup. Keep the other Focus changes in the working tree.
