# Beta Sprint 4 — Technical Test Report

Date: December 9, 2026. Branch: beta-sprint4, from Sprint 3 baseline 9c3a178.

## Scope and responsibility

B05 / Issue #14 adds authenticated report intake and private receipts for products (selling/wanted) and guides. Issue #15 adds the shared report form and My Reports. Issue #16 records regressions, compatibility and delivery checks.

Team-reported responsibility mapping: Chen Jiayuan — main reporting feature and integration; Chen Junjie — test-record coordination; Chen Haoyang — corrective review/materials. Actual code commits retain the maintainer's Git identity. Automated execution and evidence preparation used Codex assistance. Automated checks use disposable accounts and SQLite. The separately linked team manual section contains user-supplied evidence; neither section is a human usability study.

## Recorded checks

| Suite | Actual result | Evidence |
| --- | --- | --- |
| Full backend | 256 passed, 3 PostgreSQL-only skips; 30 report-focused cases included | [Log](checks/backend.txt), [JUnit](checks/backend.xml) |
| Source/export integrity | 16 passed | [Log](checks/delivery.txt) |
| Sprint 4 real-input browser | 39 passed, one real backend restart, zero runtime errors | [Structured cases](browser/RESULTS_EN.json) |
| Previous association feature | 33 passed, one real restart | [Results](association-regression/RESULTS_EN.json) |
| Earlier wanted/tag/campus/search feature | 23 passed, two real restarts | [Results](prior-regression/BROWSER_RESULTS_EN.json) |
| My Posts navigation | 12 passed | [Results](navigation/NAVIGATION_RESULTS_EN.json) |
| Existing layout/input | 144 passed | [Results](layout/RESULTS_EN.json) |
| Additive upgrade | All 12 legacy table fingerprints and uploaded files preserved; backup and repeat start verified | [Manifest](UPGRADE_CHECK_EN.json) |
| Type checking and compiled build | Passed | [Type check](checks/typecheck.txt), [Build](checks/build.txt) |

Suites overlap; their counts must not be added as independent total cases. PostgreSQL deployment, public deployment and broader human trials remain separate work. Focused team manual acceptance is recorded below. Fresh extracted-package results are recorded under delivery/ after the Windows launcher check.

## Sprint 4 steps, expected results and observations

| Case | Steps | Expected | Actual | Screenshot |
| --- | --- | --- | --- | --- |
| S4-01-login-return | As a signed-out visitor, select Report; log in with real inputs. | Return to the exact detail URL, including its list context. | Login returned to the original product and preserved the encoded market origin. | [View](browser/images/S4-01-login-return.png) |
| S4-02-required-reason | Submit the form without a reason. | Show an inline error and create no report. | The form required a reason; the stored report count stayed zero. | [View](browser/images/S4-02-required-reason.png) |
| S4-03-other-description | Choose Other and enter fewer than five characters. | Reject the explanation without persisting a record. | The inline minimum-length rule prevented submission. | [View](browser/images/S4-03-other-description.png) |
| S4-04-product-receipt | Submit a product report with a real click. | Persist PENDING and show the saved receipt ID. | The server saved the reason/description and the dialog showed the matching receipt. | [View](browser/images/S4-04-product-receipt.png) |
| S4-05-duplicate | Reopen and submit the same product with a different reason. | Return the original receipt, without another record or changed reason. | The duplicate reused the first ID and retained FRAUD. | [View](browser/images/S4-05-duplicate.png) |
| S4-06-wanted | Report a wanted post through its detail entry. | Save a PRODUCT report for the wanted resource. | The wanted report was persisted with PENDING status. | [View](browser/images/S4-06-wanted.png) |
| S4-07-guide | Report a guide through the shared form. | Save a GUIDE report and display its own receipt. | The guide used the shared form and produced a separate stored receipt. | [View](browser/images/S4-07-guide.png) |
| S4-08-private-history | Follow View My Reports from the receipt. | Show the three own records and select the Profile tab. | History showed the saved snapshots, reasons and PENDING labels; Profile was active. | [View](browser/images/S4-08-private-history.png) |
| S4-09-history-roundtrip | Follow a guide from report history and use its return link. | Return to My Reports with a meaningful return label. | The guide returned to the report list instead of the forum homepage. | [View](browser/images/S4-09-history-roundtrip.png) |
| S4-10-owner | Open owned product and guide details. | Hide self-report actions; owner editing remains available. | Neither owned detail offered a self-report action. | [View](browser/images/S4-10-owner.png) |
| S4-11-other-account | Switch to a different account and open My Reports. | Do not reveal the first reporter’s records. | The other account had an empty history. | [View](browser/images/S4-11-other-account.png) |
| S4-12-safe-return | Supply an external-looking history return parameter. | Keep the return destination inside the application. | The history back link safely used Profile. | [View](browser/images/S4-12-safe-return.png) |
| S4-13-submit-failure | Fail the report request before persistence. | Keep the form and reason, show an error, and never claim success. | The form retained SPAM, showed an error and created no record. | [View](browser/images/S4-13-submit-failure.png) |
| S4-14-submit-retry | Retry the failed form with a physical click. | Persist one report and show its real receipt. | Retry saved one new PENDING record. | [View](browser/images/S4-14-submit-retry.png) |
| S4-15-lost-response | Persist a request, lose its success response, then retry. | Recover the original receipt without a duplicate. | The first write survived; retry returned the same stored record and count stayed five. | [View](browser/images/S4-15-lost-response.png) |
| S4-16-submitting-lock | Hold a request in flight; try Escape and inspect controls. | Keep the sending form stable and prevent duplicate writes or accidental dismissal. | Submit/fields were disabled and Escape did not dismiss the pending request. | [View](browser/images/S4-16-submitting-lock.png) |
| S4-17-reason-retry | Fail the public reason catalog once and use Reload Reasons. | Recover real choices and avoid submitting an unknown reason. | The error recovered to the six server-provided choices. | [View](browser/images/S4-17-reason-retry.png) |
| S4-18-history-retry | Fail own-history loading once, then retry. | Show a retryable state and recover the saved records. | History recovered without changing stored reports. | [View](browser/images/S4-18-history-retry.png) |
| S4-19-deleted-target | Edit then delete an already reported target; refresh history. | Keep the original snapshot and remove the live-content link. | The original title remained and the deleted target had no link. | [View](browser/images/S4-19-deleted-target.png) |
| S4-20-pagination-return | Open page two of history; follow an item and return. | Preserve the requested history page and records. | The exact page-two records were restored. | [View](browser/images/S4-20-pagination-return.png) |
| S4-21-out-of-range | Open a history page beyond the stored range. | Recover to the last valid page rather than a misleading empty history. | The route corrected to the final populated page. | [View](browser/images/S4-21-out-of-range.png) |
| S4-22-restart | Stop and restart the isolated backend, then reload history. | Preserve reports, login and deleted-target snapshots. | All report records and the authenticated history survived a real service restart. | [View](browser/images/S4-22-restart.png) |
| S4-23-form-mobile-320 | Open the shared form, fill the maximum-length explanation and physically submit at this viewport. | Fit all content and allow a real mouse/touch submit with no horizontal overflow. | {"profile": {"name": "mobile-320", "width": 320, "height": 568}, "metrics": {"fits": true, "horizontalOverflow": false, "targets": [{"height": 76, "width": 116}, {"height": 76, "width": 116}, {"height": 76, "width": 116}, {"height": 76, "width": 116}, {"height": 76, "width": 116}, {"height": 76, "width": 116}]}, "saved": true} | [View](browser/images/S4-23-form-mobile-320.png) |
| S4-24-history-mobile-320 | Open saved long-text history at this viewport. | Wrap record text and retain reachable actions. | {"profile": {"name": "mobile-320", "width": 320, "height": 568}, "contained": true} | [View](browser/images/S4-24-history-mobile-320.png) |
| S4-23-form-mobile-390 | Open the shared form, fill the maximum-length explanation and physically submit at this viewport. | Fit all content and allow a real mouse/touch submit with no horizontal overflow. | {"profile": {"name": "mobile-390", "width": 390, "height": 844}, "metrics": {"fits": true, "horizontalOverflow": false, "targets": [{"height": 47, "width": 151}, {"height": 47, "width": 151}, {"height": 47, "width": 151}, {"height": 47, "width": 151}, {"height": 47, "width": 151}, {"height": 47, "width": 151}]}, "saved": true} | [View](browser/images/S4-23-form-mobile-390.png) |
| S4-24-history-mobile-390 | Open saved long-text history at this viewport. | Wrap record text and retain reachable actions. | {"profile": {"name": "mobile-390", "width": 390, "height": 844}, "contained": true} | [View](browser/images/S4-24-history-mobile-390.png) |
| S4-23-form-mobile-440 | Open the shared form, fill the maximum-length explanation and physically submit at this viewport. | Fit all content and allow a real mouse/touch submit with no horizontal overflow. | {"profile": {"name": "mobile-440", "width": 440, "height": 956}, "metrics": {"fits": true, "horizontalOverflow": false, "targets": [{"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}]}, "saved": true} | [View](browser/images/S4-23-form-mobile-440.png) |
| S4-24-history-mobile-440 | Open saved long-text history at this viewport. | Wrap record text and retain reachable actions. | {"profile": {"name": "mobile-440", "width": 440, "height": 956}, "contained": true} | [View](browser/images/S4-24-history-mobile-440.png) |
| S4-23-form-short-height | Open the shared form, fill the maximum-length explanation and physically submit at this viewport. | Fit all content and allow a real mouse/touch submit with no horizontal overflow. | {"profile": {"name": "short-height", "width": 390, "height": 420}, "metrics": {"fits": true, "horizontalOverflow": false, "targets": [{"height": 47, "width": 151}, {"height": 47, "width": 151}, {"height": 47, "width": 151}, {"height": 47, "width": 151}, {"height": 47, "width": 151}, {"height": 47, "width": 151}]}, "saved": true} | [View](browser/images/S4-23-form-short-height.png) |
| S4-24-history-short-height | Open saved long-text history at this viewport. | Wrap record text and retain reachable actions. | {"profile": {"name": "short-height", "width": 390, "height": 420}, "contained": true} | [View](browser/images/S4-24-history-short-height.png) |
| S4-23-form-desktop | Open the shared form, fill the maximum-length explanation and physically submit at this viewport. | Fit all content and allow a real mouse/touch submit with no horizontal overflow. | {"profile": {"name": "desktop", "width": 1280, "height": 900}, "metrics": {"fits": true, "horizontalOverflow": false, "targets": [{"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}]}, "saved": true} | [View](browser/images/S4-23-form-desktop.png) |
| S4-24-history-desktop | Open saved long-text history at this viewport. | Wrap record text and retain reachable actions. | {"profile": {"name": "desktop", "width": 1280, "height": 900}, "contained": true} | [View](browser/images/S4-24-history-desktop.png) |
| S4-23-form-landscape | Open the shared form, fill the maximum-length explanation and physically submit at this viewport. | Fit all content and allow a real mouse/touch submit with no horizontal overflow. | {"profile": {"name": "landscape", "width": 844, "height": 390}, "metrics": {"fits": true, "horizontalOverflow": false, "targets": [{"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}, {"height": 47, "width": 175}]}, "saved": true} | [View](browser/images/S4-23-form-landscape.png) |
| S4-24-history-landscape | Open saved long-text history at this viewport. | Wrap record text and retain reachable actions. | {"profile": {"name": "landscape", "width": 844, "height": 390}, "contained": true} | [View](browser/images/S4-24-history-landscape.png) |
| S4-25-keyboard | Use native radio keyboard selection; dismiss with Escape. | Select the next reason and restore focus to the entry. | Keyboard selection and focus restoration passed. | [View](browser/images/S4-25-keyboard.png) |
| S4-26-profile-entry | Open My Reports from Profile through a physical click. | Reach own history and keep the Profile tab selected. | The profile menu opened the saved report history. | [View](browser/images/S4-26-profile-entry.png) |
| S4-27-expired-session | Expire authentication during a report request and retry. | Never claim success; route the retry through login. | The expired request showed an error and the retry required login. | [View](browser/images/S4-27-expired-session.png) |
| S4-28-literal-text | Save an HTML-looking explanation and open its history card. | Display the literal text without creating executable markup. | The explanation remained plain text; no injected image or script executed. | [View](browser/images/S4-28-literal-text.png) |
| S4-29-stale-target | Delete the resource while its report form is open, then submit. | Reject the stale target and avoid a false receipt or orphan report. | The form showed the deleted-target error and the report count was unchanged. | [View](browser/images/S4-29-stale-target.png) |

## Data contract and boundary checks

- The server owns reporter identity, snapshot title and PENDING status; extra actor/status fields are rejected.
- Unknown/deleted targets, self-reports, invalid reason/type/ID, oversized input, null characters and insufficient OTHER explanations create no report.
- A repeat or concurrent retry returns the original unchanged receipt. A lost success response is recovered without another write.
- Only the reporter can read a report. Owners of the reported content cannot read another user's report. Reporting grants no target mutation or moderation permission.
- Nullable live-target foreign keys are cleared on deletion while immutable snapshots remain. A reused SQLite target ID cannot relink an old receipt; a replacement content item may receive its own report.
- History text is rendered as text; HTML-looking explanations do not create markup.
- Six viewport profiles cover 320/390/440 mobile widths, short height, landscape and a scaled desktop preview. Report choices meet the 44 CSS-pixel minimum; actual wheel/mouse/keyboard/touch input reaches actions.
- Existing SQLite rows, timestamps, password hashes, relationships, favorites, transactions, likes, comments and uploads are verified by fingerprints during the additive upgrade.

## Manual confirmation still required

Use MANUAL_CHECKLIST_ZH.md for a short student tryout. Technical automation does not establish student comfort or moderation effectiveness. No new Scrum photo, member upload Commit or measured personal work hours are invented.

## Final extracted Windows delivery

The complete ZIP was extracted to a new temporary directory. START_BETA_SPRINT4.bat installed backend dependencies on first use, selected a free port after a deliberate conflict, and served version beta-sprint4-20261209. All eight fresh browser checks passed: version/report entry, login return, wanted report, guide report, duplicate recovery, private history, editor scrolling and real publication. One complete launcher/backend restart retained both report records, the existing session, publication and tag-based associations. User data was not used.

Tested source: [a07b8d9](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2). Archive SHA-256: `a97f387bd83f46d6eb6105e83e4c849b5127b0cee6b49affc4f334929f6d3c65`.

- [Final delivery result](delivery/FINAL_DELIVERY_CHECK_EN.json)
- [Fresh browser steps and screenshots](delivery/ui/RESULTS_EN.json)
- [Windows startup log](delivery/STARTUP_LOG_EN.txt)

## User-supplied team manual acceptance

The project owner supplied six original screenshots and confirmed all requested checks, explicitly including retained records after stopping/restarting. Four core illustrated checks passed; account isolation was reported as complete without a second-account screenshot. These records supplement, and do not increase, the automated suite counts. [Manual observations and six original images](team-manual/README.md); [structured record and image hashes](team-manual/RESULTS_EN.json). Administrator review remains planned work for Sprint 5.
