# Life Vault

**First release live · India · Curio catalogue slot 5**

Life Vault (लाइफ़ वॉल्ट) helps households leave a clear set of instructions for trusted people to follow when someone dies or is unable to manage household affairs. The first version should answer three questions: whom to call, where to find important papers, and what needs attention first.

**Catalogue copy** — Keep family contacts, document locations and practical instructions ready for the people you trust.

The canonical route is `/life-vault`. The earlier `/parivaar-saathi` path and browser storage keys are retained for draft and bookmark continuity.

## First release

Start with one household plan and a guided form. Let users start with one contact and one document location, save a draft, then return to add details.

| Section | What the household records |
| --- | --- |
| People to call | Family members, trusted friends, doctor, employer, advocate or CA, with a role and phone number. Enter details manually or pick a name and number on supported phone browsers. |
| First steps | User-written instructions for dependants, pets, household access and urgent responsibilities |
| Papers and records | Where to find original papers, including bank and demat records, insurance policies, EPF or pension records, property papers and any existing will |
| Financial records | Record type, provider, branch or scheme, masked reference, holder, nominee status, document location, last-checked date and an optional amount in rupees. Each row is excluded from handovers until the owner opts in. |
| Ongoing obligations | Rent, EMIs, utilities, subscriptions and responsibility for each |
| Handover | A user-selected set of sections, print preview, print or save as PDF, and a last-reviewed date |

The handover has a separate **Hide amounts in this PDF** choice. It applies to the preview and print copy while preserving the recorded amounts. Download a Life Vault JSON backup to move or recover the complete plan, including rows excluded from the handover. Restoring a supported backup requires confirmation before it replaces the current draft. The backup is a readable file and should be kept somewhere private.

Use India-friendly examples, +91 phone support alongside international numbers, and English and Hindi for the first release. Allow user-entered text in any script. Keep religious or family preferences optional and user-written. Consider Gujarati after the first release.

The first release is a practical household guide. Reserve will drafting, succession advice, nominee changes, document uploads, shared accounts and automatic messages or release for separate decisions.

## Privacy and handover

Propose a single-device pilot with browser-saved drafts, no sign-in and no sync. Limit entries to contacts, document locations and instructions. Prompts should steer users away from Aadhaar and PAN numbers, full account numbers, passwords, OTPs and PINs. Keep plan contents out of analytics and URLs. Provide a clear-delete action and explain that browser data can be cleared and may be visible to people using the same browser profile.

Before export, let the user review exactly what is included. The owner decides who receives the copy and where it is kept. The handover should be usable by a trusted person without opening the app or signing in. A dated copy and an explicit review step give the household a way to replace outdated instructions.

## Catalogue placement

Life Vault is fifth in the default Curio main grid, after Ritual Assist, JapSeva, Moment Studio and Take a Break, and before Hisabio. It is in the Planning filter and searchable by family preparedness, document locations and “after me”. Saved user layouts and search or filter results can affect what an individual sees.

The shared registry at `packages/app-registry/index.js` owns default order. Life Vault is available in production. See the functionality ledger for release verification.

## Build sequence and release checks

1. Validate the name and first-use flow with sample households. Use fictional data and check whether a trusted reader can find a contact and a document without help.
2. Build the household editor, local draft recovery, section selection, printable handover and delete flow under `apps/parivaar-saathi`.
3. Verify draft persistence and clearing, English and Hindi rendering, A4 PDF output, section exclusions, mobile and keyboard use, supported themes and browser console behavior. Use isolated fixtures.
4. Verify the fifth position in a clean Curio layout, catalogue search, filter behavior and saved layouts. Record functionality and verification in the ledger before enabling the app for launch.
