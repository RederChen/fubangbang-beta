# Beta Sprint 5 — Technical Test Report

Date: December 10, 2026. Branch: beta-sprint5. This final planned development increment adds the review workflow that Sprint 4 deliberately left pending.

## Responsibility and scope

Chen Jiayuan — main feature/integration; Chen Haoyang — corrective review/materials; Chen Junjie — test-record coordination. Git authors retain their actual identities. Automated implementation, execution and evidence assembly used Codex assistance. All automation uses isolated fixture accounts/databases; no real user data is modified and no human survey is claimed.

Delivered technical task groups: (1) administrator-only review and private result feedback; (2) consistent reversible moderation and audit; (3) additive compatibility, SRS audit and actual database profile counts; (4) regressions and runnable-delivery verification. The original Beta denominator remains eight packages; incomplete survey, integration and release records are not changed to complete.

## Recorded checks

| Suite | Actual result | Evidence |
| --- | --- | --- |
| Full backend | 298 passed, 3 PostgreSQL-only skips; 42 new moderation/configuration/count cases | [Log](checks/backend.txt), [JUnit](checks/backend.xml) |
| Source/export integrity | 19 passed | [Log](checks/delivery.txt), [JUnit](checks/delivery.xml) |
| Sprint 5 physical-input browser | 39 passed, one actual backend restart, no runtime errors | [Cases](browser/RESULTS_EN.json) |
| Previous reporting | 39 passed | [Cases](reporting-regression/RESULTS_EN.json) |
| Related-resource regression | 33 passed | [Cases](association-regression/RESULTS_EN.json) |
| Earlier wanted/tag/campus/search | 23 passed | [Cases](prior-regression/BROWSER_RESULTS_EN.json) |
| My Posts navigation | 12 passed | [Cases](navigation/NAVIGATION_RESULTS_EN.json) |
| Existing layout/input | 144 passed | [Cases](layout/RESULTS_EN.json) |
| Additive upgrade | 13 legacy tables, original reports and upload hashes preserved; backup and repeated starts verified | [Manifest](UPGRADE_CHECK_EN.json) |
| Type check / compiled build | Passed | [Type check](checks/typecheck.txt), [build](checks/build.txt) |
| Requirements audit | 29 rows reviewed; 27 implemented/mapped; 2 optional-profile mappings remain partial | [Audit](SRS_AUDIT_EN.md) |

Suite coverage overlaps; do not add counts as independent total cases. A test screenshot records its actual viewport/scroll position, and dynamic assertions are described separately. Desktop preview transforms are accounted for when measuring CSS target sizes. Tiny fractional scroll-boundary rounding is tolerated without bypassing physical hit tests. Fresh extracted Windows results are appended after the launcher check.

## Steps, expected behavior and observations

| Case | Steps | Expected | Actual | Screenshot |
| --- | --- | --- | --- | --- |
| S5-01-ordinary-access | Open the admin route anonymously, then log in as an ordinary reporter. | Require login and deny admin data. | Login returned to the requested route, which denied the ordinary account. | [View](browser/images/S5-01-ordinary-access.png) |
| S5-02-server-permission | Inspect ordinary profile and directly request the admin API. | Hide the admin entry and return 403. | No admin menu appeared; the protected endpoint denied the request. | [View](browser/images/S5-02-server-permission.png) |
| S5-03-admin-entry | Sign in as the configured reviewer and open Profile > Report review. | Show the pending queue and Profile navigation state. | The reviewer saw four pending records and the correct bottom tab. | [View](browser/images/S5-03-admin-entry.png) |
| S5-04-filter | Filter the pending queue to guides. | Show only the two guide reports. | Status and target filters returned the expected guide records. | [View](browser/images/S5-04-filter.png) |
| S5-05-list-return | Open a guide review detail and return. | Retain list filters. | The GUIDE filter survived the detail round trip. | [View](browser/images/S5-05-list-return.png) |
| S5-06-required-decision | Attempt saving without choosing a decision. | Show validation and keep the report pending. | A required-decision message appeared without a saved review. | [View](browser/images/S5-06-required-decision.png) |
| S5-07-required-explanation | Choose upheld and hide but enter fewer than five characters. | Reject the short processing note. | The processing note was required before a review could be saved. | [View](browser/images/S5-07-required-explanation.png) |
| S5-08-uphold-hide | Submit an upheld decision with hide through real inputs. | Save one decision, hide the target and show audit history. | The saved review, content state and single audit event agreed. | [View](browser/images/S5-08-uphold-hide.png) |
| S5-09-reporter-result | Open My Reports as the reporter after review. | Show the decision, processing explanation and unavailable original-content state. | Private history displayed the upheld result and retained the original report. | [View](browser/images/S5-09-reporter-result.png) |
| S5-10-result-notification | Open the review notification. | Navigate to the reporter’s own history. | The saved review notification opened My Reports. | [View](browser/images/S5-10-result-notification.png) |
| S5-11-private-isolation | Switch to the content owner and view report history. | Do not expose the reporter’s records. | The owner’s private report list was empty. | [View](browser/images/S5-11-private-isolation.png) |
| S5-12-hidden-surfaces | Inspect market/search API and the matching guide’s related products. | Exclude the hidden item on each surface. | List, keyword discovery and association all excluded the same hidden resource. | [View](browser/images/S5-12-hidden-surfaces.png) |
| S5-13-hidden-direct-route | Open the hidden item by its saved URL. | Show unavailable feedback, without an editable or reportable substitute. | The direct detail refused access and did not fall back to mock content. | [View](browser/images/S5-13-hidden-direct-route.png) |
| S5-14-guide-hide | Review a guide as upheld with hide. | Hide its public detail and related-guide entries. | The guide disappeared consistently while its report and audit remained. | [View](browser/images/S5-14-guide-hide.png) |
| S5-15-dismiss | Dismiss a separate guide report with an explanation. | Retain the original guide and save the rejection result. | The guide remained public and the report was marked dismissed. | [View](browser/images/S5-15-dismiss.png) |
| S5-16-reviewed-duplicate | Repeat the already dismissed guide report. | Return its existing processed receipt and current status. | The duplicate receipt displayed the saved dismissed status instead of Pending. | [View](browser/images/S5-16-reviewed-duplicate.png) |
| S5-17-restore-validation | Try restoring without a sufficient note. | Keep content hidden and require a restoration explanation. | The restore action required a meaningful explanation. | [View](browser/images/S5-17-restore-validation.png) |
| S5-18-restore | Restore the hidden item with a corrective explanation. | Restore visibility without rewriting the original decision. | The item reappeared; the upheld decision and both audit events were retained. | [View](browser/images/S5-18-restore.png) |
| S5-19-stale-admin | Save from an old tab after another administrator has completed the review. | Reject the stale operation without overwriting the first decision. | A conflict message preserved the other administrator’s single decision. | [View](browser/images/S5-19-stale-admin.png) |
| S5-20-lost-response | Lose the first review response after it is saved, then retry the same form. | Recover the original decision with no second action. | The retained input recovered one saved review and one audit event. | [View](browser/images/S5-20-lost-response.png) |
| S5-21-saving-lock | Hold a review request in flight. | Disable repeat submission and changing the decision or note. | The real request locked inputs and the save button. | [View](browser/images/S5-21-saving-lock.png) |
| S5-22-list-retry | Fail the queue load once and use the visible retry action. | Show failure without old data and recover the current queue. | The queue recovered after its retry button was pressed. | [View](browser/images/S5-22-list-retry.png) |
| S5-23-pagination-return | Visit page two, open a detail and return. | Preserve status/type/page together. | The filtered second-page queue was restored. | [View](browser/images/S5-23-pagination-return.png) |
| S5-24-out-of-range | Open a queue page beyond its last result. | Clamp to the last populated page. | The queue recovered to its last valid page. | [View](browser/images/S5-24-out-of-range.png) |
| S5-25-review-mobile-320 | Use real scrolling to reach review fields and save control at mobile-320. | No clipping; the action remains reachable and at least 44 CSS px tall. | The review form was reachable at 320x568. | [View](browser/images/S5-25-review-mobile-320.png) |
| S5-26-restore-mobile-320 | Reach restoration controls on a processed guide at mobile-320. | Keep restoration and its explanation reachable. | The restoration control fit within the tested frame. | [View](browser/images/S5-26-restore-mobile-320.png) |
| S5-25-review-mobile-390 | Use real scrolling to reach review fields and save control at mobile-390. | No clipping; the action remains reachable and at least 44 CSS px tall. | The review form was reachable at 390x844. | [View](browser/images/S5-25-review-mobile-390.png) |
| S5-26-restore-mobile-390 | Reach restoration controls on a processed guide at mobile-390. | Keep restoration and its explanation reachable. | The restoration control fit within the tested frame. | [View](browser/images/S5-26-restore-mobile-390.png) |
| S5-25-review-mobile-440 | Use real scrolling to reach review fields and save control at mobile-440. | No clipping; the action remains reachable and at least 44 CSS px tall. | The review form was reachable at 440x956. | [View](browser/images/S5-25-review-mobile-440.png) |
| S5-26-restore-mobile-440 | Reach restoration controls on a processed guide at mobile-440. | Keep restoration and its explanation reachable. | The restoration control fit within the tested frame. | [View](browser/images/S5-26-restore-mobile-440.png) |
| S5-25-review-short-height | Use real scrolling to reach review fields and save control at short-height. | No clipping; the action remains reachable and at least 44 CSS px tall. | The review form was reachable at 390x420. | [View](browser/images/S5-25-review-short-height.png) |
| S5-26-restore-short-height | Reach restoration controls on a processed guide at short-height. | Keep restoration and its explanation reachable. | The restoration control fit within the tested frame. | [View](browser/images/S5-26-restore-short-height.png) |
| S5-25-review-desktop | Use real scrolling to reach review fields and save control at desktop. | No clipping; the action remains reachable and at least 44 CSS px tall. | The review form was reachable at 1280x900. | [View](browser/images/S5-25-review-desktop.png) |
| S5-26-restore-desktop | Reach restoration controls on a processed guide at desktop. | Keep restoration and its explanation reachable. | The restoration control fit within the tested frame. | [View](browser/images/S5-26-restore-desktop.png) |
| S5-25-review-landscape | Use real scrolling to reach review fields and save control at landscape. | No clipping; the action remains reachable and at least 44 CSS px tall. | The review form was reachable at 844x390. | [View](browser/images/S5-25-review-landscape.png) |
| S5-26-restore-landscape | Reach restoration controls on a processed guide at landscape. | Keep restoration and its explanation reachable. | The restoration control fit within the tested frame. | [View](browser/images/S5-26-restore-landscape.png) |
| S5-27-literal-note | Save an explanation containing HTML-like characters. | Render it as literal text. | The explanation remained text and did not create an injected image. | [View](browser/images/S5-27-literal-note.png) |
| S5-28-restart | Restart the actual backend and reopen results with existing tokens. | Retain decisions, explanations, audit events and restored visibility. | The saved history and audit were byte-equivalent after one service restart. | [View](browser/images/S5-28-restart.png) |
| S5-29-keyboard-review | Select the decision with arrow keys, Tab to the explanation and submit with Enter. | Complete review without a mouse-only action. | Native radio selection, keyboard focus order and Enter submission saved the review. | [View](browser/images/S5-29-keyboard-review.png) |

## What remains separate

- Focused local team manual acceptance is complete: [original screenshots and acceptance scope](team-manual/README_EN.md). The [four-item checklist](MANUAL_CHECKLIST_ZH.md) remains available for reproduction.
- Independent participant/task/feedback records for the user usage survey, fifth sprint blog, separate Beta summary and defense materials.
- Integration review and selected public/PostgreSQL deployment acceptance. SQLite tests do not certify PostgreSQL concurrency or a public production service.
- Optional structured university/profile fields and student-identity verification are not claimed.

The new workflow is submit → authorized review → private result, including reversible content visibility. It is not an automated abuse classifier or a general user-ban platform. See [the operating contract](../../BETA_SPRINT5_MODERATION.md).

## Final extracted Windows delivery

The complete archive was extracted into a new temporary directory and launched through START_BETA_SPRINT5.bat. First-time dependency setup, version beta-sprint5-20261210 and deliberately occupied-port fallback passed. A separate account had no review role until the shipped local configuration tool granted it; restart applied the role while ordinary accounts remained denied. All ten fresh browser cases passed: version/report entry, wanted and guide reports, upheld/hide, private result, dismissed guide, restoration/audit, ordinary permission denial, editor scrolling and real publication. Two real backend restarts include role application and final persistence verification. Old sessions, report decisions, restoration audit, role configuration and new publication survived. Profile database counts were also checked.

Tested source: [e9849dc](https://github.com/RederChen/fubangbang-beta/commit/e9849dca9dd3825fab88305f846cc6af8926d31c). Archive SHA-256: `f6648fba40a588f3e9ed97ed7bde75528090b40654f83028fa16bc83ee22f562`.

- [Fresh delivery result](delivery/FINAL_DELIVERY_CHECK_EN.json)
- [Fresh browser cases and screenshots](delivery/ui/RESULTS_EN.json)
- [Administrator setup log](delivery/ADMIN_SETUP_LOG_EN.txt)
