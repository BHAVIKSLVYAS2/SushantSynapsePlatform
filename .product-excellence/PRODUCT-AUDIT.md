# Initial functionality audit



- The production sign-in redirect dropped valid Chambers fragments when the incoming link included organisation scope. Phase 1 implements scope stripping with preserved task intent.

- The broad baseline could not build the Cloudflare export within the workspace sandbox. The isolated build-capable rerun exposed an outdated asset expectation. Phase 2 makes the explicit ExcelJS paths verifiable.

- Chambers accepted tiny positive amounts that normalised to zero. Phase 3 verifies positive amounts at the persisted paise precision. The scoped D1 revision guard and existing concurrent payment scenario protect against overspending the same invoice.

- Kiraya Saathi startup could lose a revision race when tabs generated the same monthly bills. Phase 4 puts startup bill generation in one IndexedDB transaction.

- A legacy browser scenario still depends on a retired Tournament API. That scenario needs conversion to supported workflows.
