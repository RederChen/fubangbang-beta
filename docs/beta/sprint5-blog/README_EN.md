# Group 2 — Fubangbang: Beta Sprint 5

## Closing the Reporting Loop: Review, Feedback and Restoration

| Item | Information |
| --- | --- |
| Project | Fubangbang — Fuzhou University Campus Resource-Sharing Platform |
| Assignment | [Teamwork — Beta Sprint](https://bbs.csdn.net/topics/620628430) |
| Sprint checkpoint | December 10, 2026 — fifth of five planned Beta sprint reports |
| Repository | [RederChen/fubangbang-beta](https://github.com/RederChen/fubangbang-beta) |
| Development branch | [beta-sprint5](https://github.com/RederChen/fubangbang-beta/tree/beta-sprint5) |
| Tested application source | [e9849dc](https://github.com/RederChen/fubangbang-beta/commit/e9849dca9dd3825fab88305f846cc6af8926d31c) |

[TOC]

Sprint 4 made it possible to submit and save reports. Sprint 5 answers the next question: who reviews them, how does the reporter receive a result, and what happens to the reported content? We added an administrator review workflow, private result feedback, reversible hiding and an operation history, then checked the complete flow with separate publisher, reporter and reviewer accounts.

**Sprint result:** all four core technical groups are locally accepted. Ten original manual-test screenshots are archived, and both teammates’ evidence uploads have been verified. Final integration, public deployment and genuine target-user trials follow in the release and final-acceptance stage.

## 1. Scrum Report

### 1.1 Sprint goal and completed work

| Task | Scope | Delivered result | Status |
| --- | --- | --- | --- |
| S5-E01 | Administrator review and feedback | Administrator-only queue, filters and details; upheld/dismissed decisions; processing explanations; reporter notifications | Accepted locally |
| S5-E02 | Reversible content handling | Consistent hiding across public entry points, restoration with a note, and retained review/operation history | Accepted locally |
| S5-E03 | Compatibility and requirement checks | Additive upgrade and backup, 29-row SRS audit, and database-backed profile totals | Accepted locally |
| S5-E04 | Regression and local acceptance | Backend/browser/layout regressions, fresh Windows startup and four core team acceptance scenarios | Accepted locally |

Administrator access is assigned by the local maintainer to an existing account; ordinary registration cannot grant it. A reviewer cannot process their own report or live content. An upheld decision may keep or hide the content; a dismissed report does not automatically restore content hidden by another decision. Restoration is a separate action and leaves the original review conclusion intact.

### 1.2 Individual progress and division of work

The main development, integration, test coordination and corrective review were concentrated on Chen Jiayuan, Chen Junjie and Chen Haoyang. Other members supported interaction, wording, boundary scenarios and acceptance preparation. The remaining two hours below concern preparation for the following user-trial stage; all four Sprint 5 core technical groups are complete.

#### Core development, testing and corrective review

| Member / Student ID | Work completed / responsibility | Time spent | Remaining | Difficulty | Next |
| --- | --- | --- | --- | --- | --- |
| Chen Jiayuan / 832402203 | Review workflow, role checks, reversible visibility and application integration | 16 h | 0 h | Coordinating review state, content visibility and existing transactions | Support final integration and public release |
| Chen Junjie / 832402204 | Permission/review/restoration cases, regressions, manual records and test-material upload | 10 h | 0 h | Separating screenshot evidence, team confirmation and automated results | Support online regression and user-trial records |
| Chen Haoyang / 832402202 | Corrective review of duplicates, stale pages, hidden entry points and review evidence | 7 h | 0 h | Preventing inconsistent results after retries or restoration | Review release-stage fixes and code changes |

#### Frontend support

| Member / Student ID | Work completed / responsibility | Time spent | Remaining | Difficulty | Next |
| --- | --- | --- | --- | --- | --- |
| Zhu Chaoyang / 832402229 | Administrator queue filters, paging and return-context interaction | 4 h | 0 h | Retaining list context after a detail visit | Check online queue interactions |
| Zhou Qican / 832402228 | My Reports results, handling explanations and notification navigation | 3 h | 0 h | Distinguishing Pending, Upheld and Dismissed | Check final result wording |
| Zhu Mingqian / 832402230 | Administrator entry and ordinary-account route-denial scenarios | 2 h | 0 h | Keeping access checks consistent after account switching | Retain cross-account navigation checks |

#### UI and interaction support

| Member / Student ID | Work completed / responsibility | Time spent | Remaining | Difficulty | Next |
| --- | --- | --- | --- | --- | --- |
| Ye Jiahui / 832402225 | Review/restoration form hierarchy and short-screen reachability | 3 h | 0 h | Fitting explanation inputs and actions on short screens | Check final mobile demonstration layout |
| Zhang Sufang / 832402226 | Decision selection, hide checkbox and validation feedback | 2 h | 0 h | Making optional hiding distinct from the review conclusion | Review release feedback states |
| Chen Zhijun / 832402207 | Report-detail cards, original-content preview and history hierarchy | 2 h | 0 h | Keeping evidence readable without crowding controls | Check final evidence presentation |
| Wu Sifan / 832402222 | Upheld/dismissed/hidden/restored wording | 1 h | 0 h | Explaining restoration without rewriting the old decision | Align release instructions |

#### Testing and execution support

| Member / Student ID | Work completed / responsibility | Time spent | Remaining | Difficulty | Next |
| --- | --- | --- | --- | --- | --- |
| Chen Mohan / 832402205 | Scrum and acceptance-material organization; user-trial task preparation | 3 h | 2 h | Turning internal checks into clear participant tasks | Finish participant task sheets and feedback collection forms |
| Chen Wei / 832402206 | Explanation limits, missing decisions and invalid-input scenarios | 2 h | 0 h | Checking validation before a review is saved | Support online input regression |
| Zeng Wenhan / 832402201 | Restart persistence, retained decisions and restored-content checks | 3 h | 0 h | Keeping historical decisions separate from current visibility | Support post-deployment persistence checks |
| Zheng Bowei / 832302218 | Narrow/short-screen scrolling, keyboard and reachable-action review | 2 h | 0 h | Checking actual operation beyond static appearance | Repeat mobile checks on the release version |

**Total time spent: 60 person-hours. Remaining follow-up preparation: 2 person-hours. Chen Jiayuan, Chen Junjie and Chen Haoyang account for 33 person-hours.**

### 1.3 Code commits and Issues

| Issue | Implemented scope | Application Commit | State |
| --- | --- | --- | --- |
| [#18](https://github.com/RederChen/fubangbang-beta/issues/18) | Administrator-only review and private feedback | [e9849dc](https://github.com/RederChen/fubangbang-beta/commit/e9849dca9dd3825fab88305f846cc6af8926d31c) | Implemented and locally verified; integration review pending |
| [#19](https://github.com/RederChen/fubangbang-beta/issues/19) | Reversible visibility and audit | [e9849dc](https://github.com/RederChen/fubangbang-beta/commit/e9849dca9dd3825fab88305f846cc6af8926d31c) | Implemented and locally verified; integration review pending |
| [#20](https://github.com/RederChen/fubangbang-beta/issues/20) | Upgrade, regression and runnable verification | [e9849dc](https://github.com/RederChen/fubangbang-beta/commit/e9849dca9dd3825fab88305f846cc6af8926d31c) | Implemented and locally verified; integration review pending |

| Contributor | Account | Commit | Verified result |
| --- | --- | --- | --- |
| Chen Junjie | Chen-803 | [f0b218f](https://github.com/RederChen/fubangbang-beta/commit/f0b218f56ef8ff3eed04b1f62a1142f39fc2126e) | 95 test-evidence files match the supplied package |
| Chen Haoyang | Aurowisp | [b5d8edf](https://github.com/RederChen/fubangbang-beta/commit/b5d8edf9db93de7f15e9aabcd20bc3207eeca842) | 22 corrective-review files match the supplied package |

Both uploads are present on beta-sprint5. Main feature development and integration remain assigned to Chen Jiayuan; the two member commits provide test and corrective-review materials. [PR #21](https://github.com/RederChen/fubangbang-beta/pull/21) is a draft from beta-sprint5 to beta-sprint4. Issues #18–#20 remain open until integration review. [Submission verification](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/contributions/sprint5/README.md).

### 1.4 Testing and acceptance results

| Check | Result | Evidence |
| --- | --- | --- |
| Backend regression | 298 passed; 3 PostgreSQL-only skips; includes 42 new moderation/configuration/count cases | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/checks/backend.txt) |
| Source/export integrity | 19 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/checks/delivery.txt) |
| Moderation browser checks | 39 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/browser/RESULTS_EN.json) |
| Earlier reporting regression | 39 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/reporting-regression/RESULTS_EN.json) |
| Related-resource regression | 33 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/association-regression/RESULTS_EN.json) |
| Wanted/tag/campus/search regression | 23 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/prior-regression/BROWSER_RESULTS_EN.json) |
| My Posts navigation | 12 passed | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/navigation/NAVIGATION_RESULTS_EN.json) |
| Layout and input | 144 passed, including 108 route/viewport checks | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/layout/RESULTS_EN.json) |
| Additive upgrade | 13 legacy tables and uploads preserved; backup and restart checked | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/UPGRADE_CHECK_EN.json) |
| Fresh Windows delivery | 10 browser checks passed; real administrator setup, occupied-port fallback and two backend restarts verified | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/delivery/FINAL_DELIVERY_CHECK_EN.json) |
| SRS audit | 29 rows reviewed: 27 implemented/mapped, 2 profile-field mappings partial | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/SRS_AUDIT_EN.md) |
| Focused team manual acceptance | Core checks complete; ten original screenshots archived | [View](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/README_EN.md) |

Suite coverage overlaps, so the counts above are not added together. Automated checks used isolated local accounts and databases with Codex-assisted execution. The team supplied the manual screenshots and confirmed the focused permission, explanation-access and restart checks separately. The images show the queue, saved decisions, notifications, public visibility and restoration; they do not independently document every permission or restart operation.

Two regression concerns received particular attention. First, a hidden item must disappear from public discovery and reject direct access consistently; restoring it must not erase its review history. Second, profile totals must come from database counts rather than a truncated first page of up to 100 records. The count tests included more than 100 publications. Duplicate, lost-response, concurrent and stale-page cases were also covered.

### 1.5 Scrum discussion photos

![Sprint 5 discussion while checking the review workflow](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-scrum/01-discussion.jpg)

![Sprint 5 team discussion](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-scrum/02-discussion.jpg)

## 2. Project Manager Report

### 2.1 Project position

| Scope | Current position | Follow-up |
| --- | --- | --- |
| Planned sprint sequence | Five of five core development checkpoints reached | Complete publication and release-stage acceptance |
| Sprint 5 core technical groups | 4/4 locally accepted | No remaining core feature work |
| Original Beta work packages | 4 fully accepted; 4 partially complete | Close requirement, user-trial and release criteria |
| Member evidence | Both uploads verified | Use the actual commits in the evidence index |

| Package | Original planned effort | Scope | Status | Boundary |
| --- | --- | --- | --- | --- |
| B01 | 6 h | Requirements, baseline and initial trial | Partial | Structured target-user trial evidence |
| B02 | 16 h | Wanted information | Accepted | Lifecycle retained by regression |
| B03 | 12 h | Shared tags | Accepted | Catalog, saved associations and filtering retained |
| B04 | 12 h | Related resources | Accepted locally | Bidirectional discovery and navigation retained |
| B05 | 12 h | Basic reporting, extended by moderation | Accepted locally | Review, feedback, hiding/restoration added in Sprint 5 |
| B06 | 12 h | SRS audit and corrections | Partial | Two profile-field mappings and final requirement closure |
| B07 | 16 h | Target-user trials and regression | Partial | Technical/team checks complete; genuine user trial remains |
| B08 | 10 h | Release and final materials | Partial | Final integration, public deployment and course closure |

The original plan contains eight packages and 96 planned person-hours. The 4/8 metric counts fully accepted packages equally; it is not the percentage of code completed, actual effort consumed or SRS coverage. Sprint 5 extends B05 and advances B06–B08, but does not establish a fifth fully closed original package. The remaining four packages already contain substantial work and do not imply four more sprints.

### 2.2 Burn-up charts

#### Sprint 5 core technical groups

![Sprint 5 core burn-up: four of four groups locally accepted](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-charts/01_sprint5_task_burnup.png)

The solid line shows accepted core groups; the dashed line shows the four-group scope. Opening and acceptance are ordered checkpoints on December 10 rather than elapsed-time measurements. Public deployment, genuine user trials, final integration and article publication are outside this core count.

#### Original work-package acceptance

![Original Beta package burn-up: four fully accepted and four partial](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-charts/02_beta_overall_task_burnup.png)

The final flat segment means no additional original package was fully closed between the two recorded checkpoints. It does not mean Sprint 5 delivered no functionality. The denominator remains eight, and no fractional score is assigned to partial packages. [Task register and chart data](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-charts/TASK_REGISTER_EN.md).

### 2.3 Scope changes and release-stage work

| Item | Sprint 5 result | Following release/acceptance work |
| --- | --- | --- |
| Reporting scope | Extended from submission/storage to review, feedback and reversible handling | Retain permissions and history during deployment |
| Requirement alignment | 29-row audit and profile-count correction complete | Resolve the two remaining optional profile-field mappings |
| Member evidence | 95-file test upload and 22-file corrective upload verified | Include both in the final contribution index |
| Final integration and deployment | Local candidate and Windows delivery accepted | Review and merge the branch chain; deploy and test the public version |
| Real user trials | Internal acceptance complete | Run participant tasks and record genuine feedback in the separate survey report |
| Final summary | Sprint facts and evidence ready | Summarize actual outcomes, access information, improvements and remaining limits |

Public release and user trials are final release/acceptance activities after the five core sprint checkpoints. Their actual results will be included in the user survey and separate Beta summary. Public acceptance must verify access from another network, the latest version, key publishing/review flows, and persistent data/images after restart or redeployment. Local SQLite results do not establish a deployed PostgreSQL result.

### 2.4 Latest running demonstration

#### 1. Pending review queue

![1. Pending review queue](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/01-admin-pending-queue.png)

Both the item and guide reports appear in the administrator queue with Pending status.

#### 2. Review an item and choose hiding

![2. Review an item and choose hiding](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/02-item-review-form.png)

The reviewer selects Upheld, checks simultaneous hiding and enters a processing explanation. This image records the form before saving.

#### 3. Save the upheld decision

![3. Save the upheld decision](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/03-item-upheld-hidden.png)

Report #1 shows the saved conclusion, explanation, reviewer and time. The original content is marked hidden.

#### 4. Prepare a guide dismissal

![4. Prepare a guide dismissal](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/04-guide-dismiss-form.png)

The separate guide report uses a dismissed decision and an explanation.

#### 5. Save dismissal without removing the guide

![5. Save dismissal without removing the guide](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/05-guide-dismissed-visible.png)

Report #2 is dismissed and its original guide remains normally displayed.

#### 6. Notify the reporter

![6. Notify the reporter](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/06-reporter-notifications.png)

The reporter receives both the upheld and dismissed result notifications, each with a detail entry.

#### 7. Check the public market after hiding

![7. Check the public market after hiding](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/07-market-after-hide.png)

The market contains zero matching items after the test item is hidden.

#### 8. Check that the dismissed guide stays public

![8. Check that the dismissed guide stays public](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/08-guide-remains-public.png)

The guide remains in the forum list after the report is dismissed.

#### 9. Restore content and retain the review

![9. Restore content and retain the review](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/09-item-restored.png)

The restoration confirmation appears; the content is normally displayed while the original Upheld conclusion is retained.

#### 10. Check the restored market entry

![10. Check the restored market entry](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/10-market-after-restore.png)

The item reappears in the market, completing the visible hide-and-restore flow.

The content titles, report reasons and explanations above are test data. Their displayed review decisions demonstrate application behavior rather than findings about real goods or people.

## 3. Problems, solutions and reflection

| Problem | Solution / current conclusion |
| --- | --- |
| Reports were saved but lacked an actual reviewer | Add maintainer-configured reviewer accounts and a protected review workflow |
| Submission, review and content status could be confused | Keep Pending/Upheld/Dismissed separate from current hidden/restored visibility |
| Retries or stale pages could produce conflicting handling | Validate versions, protect repeated requests and refresh conflicting records |
| Hiding one entry could leave other public routes available | Apply consistent visibility checks to discovery, details and new interactions |
| Profile counters could stop at the first 100 loaded items | Count authenticated user activity in the database |
| Local success could be mistaken for final public acceptance | Keep integration, public release and genuine user research as explicit following work |

The main lesson is that saving a report is only the start of a handling process. A useful workflow must identify who can act, preserve why a decision was made, inform the reporter and allow a mistaken removal to be reversed. We also separated functional completion from release acceptance: the Sprint 5 core is complete, while the final summary will report only deployment and user-trial results that have actually occurred.

## 4. Evidence and running instructions

- [Complete test report](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/TEST_REPORT_EN.md)
- [Original manual acceptance](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/README_EN.md)
- [Code changes](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/CODE_CHANGES_EN.md)
- [SRS audit](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/SRS_AUDIT_EN.md)
- [Member submissions](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/contributions/sprint5/README.md)
- [Charts and counting rules](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-charts/TASK_REGISTER_EN.md)
- [Local startup instructions](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/00_START_HERE_SPRINT5_EN.txt)

Extract the complete Sprint 5 runnable package, run START_BETA_SPRINT5.bat and use the exact URL printed by the launcher. Confirm version beta-sprint5-20261210. To enable a reviewer, first register a separate account, stop the service, run CONFIGURE_ADMIN.bat with that account’s username, then restart and sign in. No shared administrator password is provided. The current delivery is locally accepted; a public access address will be supplied after release-stage verification.
