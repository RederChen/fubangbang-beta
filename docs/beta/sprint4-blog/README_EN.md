# Group 2 — Fubangbang: Beta Sprint 4

## Basic Reporting, Private Receipts and Reliable Persistence

| Item | Information |
| --- | --- |
| Project | Fubangbang — Fuzhou University Campus Resource-Sharing Platform |
| Assignment | [Teamwork — Beta Sprint](https://bbs.csdn.net/topics/620628430) |
| Sprint checkpoint | December 9, 2026 — fourth of five planned Beta sprint reports |
| Previous sprint evidence | [Sprint 3](https://github.com/RederChen/fubangbang-beta/blob/9c3a17878e7f13b04de2f821f59755d98a153a3b/docs/beta/sprint3/TEST_REPORT_EN.md) |
| Repository | [RederChen/fubangbang-beta](https://github.com/RederChen/fubangbang-beta) |
| Development branch | [beta-sprint4](https://github.com/RederChen/fubangbang-beta/tree/beta-sprint4) |
| Tested runnable source | [a07b8d9](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2) |

[TOC]

Sprint 3 connected guides and market resources through shared tags. Sprint 4 adds a way to report problematic content: a signed-in student can submit a reason and explanation, receive a saved record number, and view their own reports later. We focused on reliable saving, duplicate prevention, privacy and mobile operation.

**Current result:** all four technical task groups passed local acceptance. The team supplied six manual-test screenshots and confirmed persistence after a service restart. Administrator review, decisions and result feedback are planned for Sprint 5; the current records correctly remain Pending.

## 1. Scrum Report

### 1.1 Sprint goal and completion

**Goal:** deliver basic reporting for selling items, wanted information and guides without losing existing data or exposing one student’s report history to another.

| Task | Delivered result | Status |
| --- | --- | --- |
| S4-E01 — Reporting APIs | Authenticated submission, six valid reasons, explanation validation, saved Pending receipts and duplicate protection | Accepted locally |
| S4-E02 — Form and private history | Shared detail-page form, loading/error/retry feedback, My Reports and contextual return navigation | Accepted locally |
| S4-E03 — Data compatibility | Backed-up additive table creation, preserved legacy data and historical snapshots after target deletion | Accepted locally |
| S4-E04 — Regression and delivery | Backend/browser regressions, extracted Windows startup, version/port checks and restart persistence | Accepted locally |

The server determines the reporter, original-title snapshot and Pending status. Explanations allow up to 1,000 characters; Other requires at least five characters. Self-reporting and invalid or deleted targets are rejected. A repeated submission returns the original receipt without changing its reason or explanation. Other users cannot read that receipt.

### 1.2 Individual responsibilities and effort

The following table records responsibility allocation using the team’s existing groups. Effort figures are retrospective estimates rather than measured timesheets. A responsibility row does not imply a separate code Commit by every member; verified submission identities are listed in Section 1.3. Remaining hours concern this sprint’s closing activities, not all remaining Beta work.

#### Core development, corrective review and test coordination

| Member / Student ID | Responsibility | Estimated effort | Remaining | Difficulty addressed | Next |
| --- | --- | --- | --- | --- | --- |
| Chen Jiayuan / 832402203 | Reporting model/APIs, duplicate and privacy handling, data upgrade and runnable integration | 14 h | 1 h | Preserving receipts without changing old content or linking to reused IDs | Finish publication and integration-review checks |
| Chen Haoyang / 832402202 | Corrective review of form reachability, retry/duplicate states, deleted-target safety and return paths; submit review materials | 5 h | 0 h | Keeping failed/repeated requests consistent with the saved receipt | Support administrator-review design in Sprint 5 |
| Chen Junjie / 832402204 | Reporting cases, historical regressions, compatibility logs and manual-evidence organization | 8 h | 2 h | Distinguishing automated outcomes from user-confirmed operations | Upload and cross-check the updated test-evidence package |

#### Frontend group

| Member / Student ID | Responsibility | Estimated effort | Remaining | Difficulty addressed | Next |
| --- | --- | --- | --- | --- | --- |
| Zhu Chaoyang / 832402229 | Report-entry/form interaction and reason-selection review | 3 h | 0 h | Making errors and required fields clear | Support administrator report-list interactions |
| Zhou Qican / 832402228 | My Reports cards, status display, pagination and empty/retry-state review | 3 h | 0 h | Keeping private history understandable | Review decision and processing-result states |
| Zhu Mingqian / 832402230 | Login-return, detail/history round trips and short-screen navigation review | 3 h | 0 h | Retaining context after authentication or a detail visit | Retain navigation checks during review integration |

#### UI and interaction group

| Member / Student ID | Responsibility | Estimated effort | Remaining | Difficulty addressed | Next |
| --- | --- | --- | --- | --- | --- |
| Ye Jiahui / 832402225 | Reporting prototype hierarchy and shared-dialog layout review | 2 h | 0 h | Fitting explanation fields and actions on small screens | Prepare the administrator-review interaction layout |
| Zhang Sufang / 832402226 | Reason-option spacing, selected states and validation-feedback review | 2 h | 0 h | Keeping selection and error feedback readable | Refine review decisions and explanatory feedback |
| Chen Zhijun / 832402207 | Receipt/private-history card hierarchy and touch-target review | 2 h | 0 h | Balancing information density and target size | Check new review pages at narrow widths |
| Wu Sifan / 832402222 | Pending/duplicate/privacy wording and scope-message review | 2 h | 0 h | Avoiding an implication that submission means a completed review | Align user-facing review-result wording |

#### Testing and execution support group

| Member / Student ID | Responsibility | Estimated effort | Remaining | Difficulty addressed | Next |
| --- | --- | --- | --- | --- | --- |
| Chen Mohan / 832402205 | Scrum discussion support, manual-check checklist and feedback collection | 2 h | 0 h | Turning feedback into reproducible checks | Assist final target-user tasks and survey collection |
| Chen Wei / 832402206 | Reason/explanation boundary and invalid-submission scenario review | 2 h | 0 h | Covering missing reasons and Other explanations | Extend administrator input and permission scenarios |
| Zeng Wenhan / 832402201 | Duplicate, deleted-target and restart-persistence checklist review | 2 h | 0 h | Retaining historical evidence after content changes | Verify review-result persistence and live content states |
| Zheng Bowei / 832302218 | Narrow/short-screen, wheel/touch and reachable-action scenario review | 2 h | 0 h | Testing operation as well as screenshots | Repeat mobile checks after review pages are added |

**Estimated effort: 52 person-hours. Estimated remaining sprint-closing effort: 3 person-hours — 1 hour for publication/integration-review checks and 2 hours for the test-package upload and evidence cross-check.** Administrator review and final Beta acceptance are separate next-sprint work.

### 1.3 Code commits and Issue records

| Issue | Delivered scope | Source Commit | State |
| --- | --- | --- | --- |
| [#14](https://github.com/RederChen/fubangbang-beta/issues/14) — Reporting persistence | Authenticated intake, validation, duplicates and private receipt access | [a07b8d9](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2) | Locally verified; integration pending |
| [#15](https://github.com/RederChen/fubangbang-beta/issues/15) — Reporting interaction | Shared form, request/receipt states, My Reports and return paths | [a07b8d9](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2) | Locally verified; integration pending |
| [#16](https://github.com/RederChen/fubangbang-beta/issues/16) — Verification and delivery | Legacy-data safety, regressions and extracted Windows delivery | [a07b8d9](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2) | Locally verified; integration pending |

| Submission | Account | Commit / current status | Contents |
| --- | --- | --- | --- |
| Chen Haoyang — corrective-review evidence | Aurowisp | [43d650d](https://github.com/RederChen/fubangbang-beta/commit/43d650d83038b781b037a6229ac159b2cfd3403c) | 15 files; exact byte-for-byte match with the prepared package |
| Chen Junjie — test records | Chen-803 | Sprint 4 upload pending at this checkpoint | 81-file package prepared, including six original manual screenshots |

Chen Jiayuan owns the main reporting feature and integration; Chen Haoyang coordinates corrective-review materials; Chen Junjie coordinates test records. The corrective upload preserves code snapshots and a patch rather than replacing the runnable source Commit. Actual Git identities are retained. [PR #17](https://github.com/RederChen/fubangbang-beta/pull/17) remains a draft from beta-sprint4 to beta-sprint3, and Issues #14–#16 remain open pending integration review. [Submission verification](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/contributions/sprint4/README.md).

### 1.4 Testing and other work results

| Check | Recorded result | Evidence |
| --- | --- | --- |
| Backend regression | 256 passed; 3 PostgreSQL-only skips; includes 30 reporting cases | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/checks/backend.txt) |
| Source/export integrity | 16 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/checks/delivery.txt) |
| Sprint 4 browser checks | 39 passed; one actual backend restart; no runtime errors | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/browser/RESULTS_EN.json) |
| Related-resource regression | 33 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/association-regression/RESULTS_EN.json) |
| Earlier wanted/tag/campus/search checks | 23 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/prior-regression/BROWSER_RESULTS_EN.json) |
| My Posts navigation | 12 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/navigation/NAVIGATION_RESULTS_EN.json) |
| Existing layout and input | 144 passed, including 108 route/viewport checks | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/layout/RESULTS_EN.json) |
| Additive upgrade | 12 legacy tables and uploaded images preserved; backup verified | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/UPGRADE_CHECK_EN.json) |
| Fresh Windows delivery | 8 browser checks passed; first setup, occupied-port fallback and restart verified | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/delivery/FINAL_DELIVERY_CHECK_EN.json) |
| Type checking and build | Passed | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/TEST_REPORT_EN.md) |
| Focused team manual checks | Six original screenshots; four core checks passed; account isolation user-reported | [View](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/README.md) |

Suite coverage overlaps, so these counts are not added into one total. Automated checks used isolated local accounts and databases with Codex-assisted execution. The team’s manual screenshots and stop/restart confirmation are recorded separately. PostgreSQL execution, public deployment and the final user survey are not established by these local checks.

| Core scenario | Expected behavior | Recorded outcome |
| --- | --- | --- |
| Product and guide reports | Save a valid reason and explanation and return a real receipt | Manual receipts #1 and #2 are visible with Pending status |
| Duplicate submission | Return the original record without adding another | Guide repeat returns receipt #2; supplied history retains two records |
| Private access | Only the reporter can read their history and receipt | Automated ownership cases passed; manual account isolation was user-reported |
| Stop and restart | Retain record IDs, reasons, explanations and timestamps | User explicitly confirmed; before/after histories remain consistent |
| Deletion, retry and narrow screens | Preserve snapshots, recover saved receipts and keep actions reachable | Automated checks covered deleted targets, lost responses, retry and six viewport profiles |

### 1.5 Scrum discussion photos

![Sprint 4 discussion while reviewing code](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-scrum/01-discussion.jpg)

![Sprint 4 discussion while reviewing reporting materials](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-scrum/02-discussion.jpg)

## 2. Project Manager Report

### 2.1 Overall progress

| Scope | Current position | Remaining |
| --- | --- | --- |
| Beta sprint sequence | Current checkpoint: Sprint 4 of five | Sprint 5, then the separate Beta summary |
| Sprint 4 technical scope | 4/4 accepted locally | Publication/integration checks and the test-evidence upload |
| Original Beta work packages | 4 accepted; 4 partially complete | Close remaining requirement, trial, regression and delivery work |

| Beta package | Original estimate | Status | Current boundary |
| --- | --- | --- | --- |
| B01 — Requirements, baseline and initial trial | 6 h | Partial | Complete structured initial-trial and requirement records |
| B02 — Wanted information | 16 h | Accepted | Publication, discovery and owner management retained |
| B03 — Shared tags | 12 h | Accepted | Persisted catalog, selection, editing and filtering retained |
| B04 — Related resources | 12 h | Accepted locally | Bidirectional guide/resource discovery retained |
| B05 — Basic reporting | 12 h | Accepted locally | Submission, persistence and private receipts; administrator review remains next-sprint work |
| B06 — Full SRS audit and corrections | 12 h | Partial | Check remaining requirement gaps and correct final flow issues |
| B07 — Target-user trials and regression | 16 h | Partial | Final integrated regression and real user-survey evidence |
| B08 — Release and final materials | 10 h | Partial | Integration, final runnable/access checks and demonstration materials |

The original plan contains eight work packages and 96 estimated person-hours. The 4/8 figure counts fully accepted packages; the other four already have partial results. It does not mean four more sprints or that half the software remains unwritten. Those closing activities are scheduled within Sprint 5 and the final survey/summary/delivery stage. Sprint sequence, package acceptance and measured development effort are different quantities.

### 2.2 Burn-up charts

#### Sprint 4 technical tasks

![Sprint 4 technical task burn-up — 4 of 4 accepted](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-charts/01_sprint4_task_burnup.png)

The solid line shows accepted technical task groups and the dashed line shows the four-task scope. Opening and acceptance are two ordered checkpoints on December 9, not measured elapsed-time samples. Administrator review, article publication and final integration are outside this technical count.

#### Beta work-package acceptance

![Beta work-package burn-up — 4 accepted and 4 partially complete](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-charts/02_beta_overall_task_burnup.png)

The recorded balances are 1/8 after Sprint 1, 2/8 after Sprint 2, 3/8 after Sprint 3 and 4/8 after Sprint 4. The displayed 50% uses equal-weight original packages, not actual hours or full-SRS completion. Partial packages receive no invented fractional score. [Task register and counting rules](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-charts/TASK_REGISTER_EN.md).

### 2.3 Changes and open follow-ups

| Item | Sprint 4 result | Follow-up |
| --- | --- | --- |
| Basic reporting | Product/wanted/guide submission, real receipts and private history delivered | Add administrator review, decisions, handling explanations and visible results in Sprint 5 |
| Duplicate/retry and data safety | Original receipt retained on repeat; deleted targets keep historical snapshots | Retain these invariants when adding review actions |
| Manual acceptance | Six screenshots supplied; restart persistence explicitly confirmed | Include structured target-user tasks and feedback in the final survey |
| Member submissions | Corrective-review upload verified; updated test package prepared | Chen Junjie uploads the 81-file package with his own account |
| Integration and release | Local candidate and extracted Windows delivery verified | Review the integration chain and verify the selected final deployment target |

### 2.4 Latest running demonstration

#### 1. Fill in the product report

![Product report form with a reason and explanation](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/01-product-report-form.png)

The form displays six reasons, an explanation field and a reachable submit action. The selected reason and explanation are test inputs, not a moderation finding.

#### 2. Receive a saved product receipt

![Saved product report #1 with Pending status](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/02-product-report-receipt.png)

The first product report returns record #1 and provides an entry to My Reports. The interface explains that submitting a report does not automatically remove the content.

#### 3. Report a guide

![Saved guide report #2 with Pending status](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/03-guide-report-receipt.png)

The guide uses the same reporting flow and returns record #2, confirming that reporting is available in both content modules.

#### 4. View private report history

![My Reports containing the product and guide records](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/04-report-history-before-restart.png)

The list displays content type, title, reason, explanation, time and Pending status, with an entry to the original content.

#### 5. Repeat without adding another record

![A duplicate guide report returns the existing receipt #2](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/05-duplicate-original-receipt.png)

The repeat action shows Already submitted and returns the original record #2 rather than creating a new report.

#### 6. Retain history after a restart

![Report history supplied after the user-confirmed restart](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/06-report-history-after-restart.png)

The team explicitly confirmed stopping and restarting the service. The supplied before/after lists retain the same two records, reasons, explanations and timestamps; the images themselves do not show the restart operation.

To reproduce the demonstration, fully extract the Sprint 4 runnable package and run START_BETA_SPRINT4.bat. Open the exact URL printed after startup and confirm version=beta-sprint4-20261209. The preferred port is 8084; the launcher selects a free port if it is occupied. Use a second account to report content, since owners cannot report their own items or posts.

## 3. Reflection and Next Sprint

A report needs more than a successful button click. The stored receipt must remain consistent when a request is retried, when the original content is deleted and when the service restarts. We therefore treated persistence, privacy and recovery as part of the feature rather than checking only the first successful submission.

The team’s testing also exposed a product-boundary question: who reviews a submitted report? Sprint 4 currently ends at saved Pending records. It would be misleading to describe this as a completed moderation system, so the next sprint explicitly includes an administrator role, review actions and a result that the reporter can see.

| Group | Sprint 5 plan | Acceptance focus |
| --- | --- | --- |
| Core development and integration | Implement administrator-only review APIs, decisions, processing explanations and permitted content handling; audit remaining SRS gaps | Ordinary accounts cannot review; review transitions and content changes are authorized and traceable |
| Frontend | Add the administrator report list/detail and user-visible decision results | The submit → review → view-result workflow works with correct return navigation |
| UI and interaction | Define readable Pending/accepted/rejected states and reachable review actions | Status wording is consistent and controls remain usable on narrow/short screens |
| Testing and execution support | Test role boundaries, repeated/concurrent review, result persistence and existing functions; collect real user feedback | Preserve records and regressions, then prepare the separate survey report and final evidence |

The remaining fourth-sprint closing work is estimated at 3 person-hours. Sprint 5 will contain the review workflow and final acceptance work. The user usage survey and Beta summary are separate deliverables, and the five sprint blogs must be published on different days before the assignment deadline of December 13, 2026 at 23:59.

## 4. Evidence Index

- [Current branch](https://github.com/RederChen/fubangbang-beta/tree/beta-sprint4).
- [Tested reporting source](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2).
- [Chen Haoyang corrective-review Commit](https://github.com/RederChen/fubangbang-beta/commit/43d650d83038b781b037a6229ac159b2cfd3403c).
- [Member submission record](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/contributions/sprint4/README.md).
- [Reporting contract and operation](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/BETA_SPRINT4_REPORTING.md).
- [Complete test report](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/TEST_REPORT_EN.md).
- [Manual acceptance and six original screenshots](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/README.md).
- [Corrective code excerpts](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/CODE_CHANGES_EN.md).
- [Fresh Windows delivery checks](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/delivery/FINAL_DELIVERY_CHECK_EN.json).
- [Two original Scrum photos](https://github.com/RederChen/fubangbang-beta/tree/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-scrum).
- [Burn-up data and task register](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-charts/TASK_REGISTER_EN.md).
- [Draft integration PR #17](https://github.com/RederChen/fubangbang-beta/pull/17).
