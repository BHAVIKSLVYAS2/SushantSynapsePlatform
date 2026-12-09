# Repository inventory



Sources include the app registry, server composition, static manifest, app directories and architecture guide. This inventory is a source baseline. End-to-end journey coverage is tracked separately as phases run.

| Area | Modules and entry points | Data and primary workflows to verify |

| --- | --- | --- |

| Platform | Portal / Home, Ask Nishi, account, Admin, Super Admin, Feedback, Android wrapper | Discovery, sign-in and continuation, workspace selection, provisioning, invitations, recovery, feedback. Android packaging is a separate runtime. |

| Managed workspaces | Chambers, Client Portal, Digital Samaj, Pandit Booking | Eligible organisation and role checks, client-linked case access, hearing and payment records, family registry, ceremony booking. Production Workers/D1, with separate Node/SQLite compatibility paths. |

| Academy and sports | Academy, BatchFee Lite, Timetable Lite, Tournament Lite | Select mode, retain browser records, fee receipts, timetable import/export, fixtures, scores and standings. Retired cloud routes require HTTP 410 coverage. |

| Household and productivity | Hisabio (rozhisab), Kiraya Saathi, Focus, Bill Splitter, QR Maker, Photo Resize | Billing, rent and receipts, tasks and timer, cents allocation, PNG generation, exact-size image export. Browser-local records or transient inputs depending on tool. |

| Devotional and calendar | JapSeva, Ritual Assist, Ritvayam (rashifal-kundli) | Reading, audio, counters and certificates; calendar generation and export; calculation fixtures and interpretation boundaries. |

| Creative | Audio to Video, Lyric Video, Moment Studio, Celebration Studio, Certificates | Media import, browser encoding, preview and export, cards and certificates. Verify merged app routing and mode retention. |

| Play and selection | Take a Break (daily-spark), Picksy (decision-wheel), Team Mixer | Games and challenge links, random picks, team generation. Verify direct and merged mode entry points. |

Shared dependencies include app-registry, auth, database, storage, HTTP, UI, Nishi, Care and Vedic packages. Node composition is in server/index.js. Production composition is in infrastructure/cloudflare/fullstack-worker.mjs and server/edge-index.mjs. Static publishing is driven by server/static-assets.js and the Cloudflare builder.
