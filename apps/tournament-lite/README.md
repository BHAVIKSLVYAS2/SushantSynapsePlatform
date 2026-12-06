# Tournament Lite

Free for now, with no sign-in, organisation or licence requirement. Open
`/tournament-lite` directly. Six sports, 2–64 participants, fixture formats,
scoring, scheduling, corrections and winner PNGs use the existing rules.

Records save in this browser profile only. Clearing site data removes them;
there is no cloud sync or live sharing. Download Excel sample gives you a filled
setup workbook. Upload filled Excel creates a tournament, roster and fixtures
in one step. Enter scores during play. Print results prints the selected tab.
All old server API routes return 410 and old viewer links no longer load events.
Unified login/data saving will be designed separately across the apps.

See [free-mode architecture and retirement](../../docs/TOURNAMENT_FREE_MODE.md).
Legacy SQL schemas remain available for recovery of older server records.

Run `node apps/tournament-lite/build.cjs` to refresh the browser rules bundle.
Run `node --test tests/tournament.test.js tests/tournament-free.test.js` and
`npm.cmd run test:e2e -- apps/tournament-lite/tests/browser.spec.js` for isolated
rule and browser coverage. Do not use real databases for tests.
