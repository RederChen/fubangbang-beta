# Group 2 — Fubangbang: Beta Sprint Summary

| Item | Information |
| --- | --- |
| Project | Fubangbang, Fuzhou University Campus Resource-Sharing Platform |
| Assignment | [Teamwork — Beta Sprint](https://bbs.csdn.net/topics/620628430) |
| Summary date | December 12, 2026 |
| Public website | [Open Fubangbang](https://campuslink-yf90.onrender.com/) |
| Release branch | [beta-release](https://github.com/RederChen/fubangbang-beta/tree/beta-release) |
| Application version | `beta-final-home-20261212` |

[TOC]

Beta began with the gaps identified in our Alpha review: students could trade items and read guides, but wanted posts, shared tags, guide-resource discovery and reporting still needed complete workflows. Across five sprints, we added those capabilities, extended reporting into administrator review, and then used public trials to improve the release.

The final delivery closes the eight original work packages. The public application, runnable local package, test records and user-trial material now support the same release. This article reviews the plan, the changes made, how to access the product, and the team's work and lessons.

## 1. Completion of the Beta plan

### 1.1 Eight original work packages

| ID | Work package | Final result | Status |
| --- | --- | --- | --- |
| B01 | Requirements, baseline and trial feedback | Requirements review, Alpha comparison and recorded student trial findings | Complete |
| B02 | Wanted-item lifecycle | Distinct wanted publication, browsing, search, details, contact and owner management | Complete |
| B03 | Shared tags | One stored tag vocabulary supports selection, editing and filtering | Complete |
| B04 | Related-resource discovery | Guides and products can lead to current related content through shared tags | Complete |
| B05 | Reporting and review | Report submission, private history, administrator decisions, notifications and reversible moderation | Complete |
| B06 | SRS review and corrections | Reviewed 29 requirement rows, corrected flows and counts, and recorded remaining optional-field differences | Complete |
| B07 | User trial and regression | Recorded actual trial photos and eight feedback items alongside focused and regression checks | Complete |
| B08 | Final release delivery | Delivered the public application, clean runnable package, startup instructions and acceptance material | Complete |

B06 records completion of the audit and the agreed corrections. The current profile supports username, email, avatar, contact and bio; a dedicated university field and student-identity verification are not implemented. These are documented scope differences, so work-package acceptance is not a claim that every optional SRS field exists.

[View the requirements audit](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/sprint5/SRS_AUDIT_EN.md)

### 1.2 Five sprint increments

| Sprint | Delivered increment |
| --- | --- |
| 1 | Wanted posts and owner lifecycle |
| 2 | Shared tags, campus filtering and publishing interaction |
| 3 | Related resources and cross-module navigation |
| 4 | Report submission, validation and personal history |
| 5 | Administrator review, feedback, hiding, restoration and technical acceptance |

The following public release and user-feedback fixes were release follow-up work after these five sprints. They were not counted as additional sprint reports.

### 1.3 Final burn-up charts

![Figure 1. Final acceptance reaches 8 of 8 original work packages.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-charts/01_final_beta_burnup_EN.png)

*Figure 1. Final acceptance reaches 8 of 8 original work packages.*

The chart retains the original checkpoint counts and adds the final 8/8 delivery point. The plateau at Sprint 5 reflects the earlier package-acceptance measure; release and trial work was closed in the final stage.

![Figure 2. All eight recorded user-feedback improvements have been implemented and checked.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-charts/02_feedback_fixes_burnup_EN.png)

*Figure 2. All eight recorded user-feedback improvements have been implemented and checked.*

The second chart uses ordered release checkpoints. It counts feedback fixes rather than work hours; the early account and interface stage groups four fixes.

## 2. Outcomes of the improvement plans

### 2.1 Changes following the Alpha review and Preparing for Everything

The Alpha review showed that completing engineering tasks did not automatically close the missing user requirements. The preparation plan therefore emphasized explicit requirement mapping, connected user journeys, compatibility, reproducible acceptance and real trials.

| Earlier problem | Beta outcome |
| --- | --- |
| Outstanding requirements were insufficiently represented in the task plan | Mapped wanted posts, tags, related discovery and reporting to concrete increments |
| The market and forum were useful separately but weakly connected | Stored shared tags and added related products and related guides with real navigation |
| Reports had no complete handling process | Extended basic reporting into administrator review, private results and an audit trail |
| Checks followed changed code more closely than user requirements | Retained the SRS register and checked complete multi-account journeys |
| Integration and evidence collection were concentrated late | Organized task/Issue links, original member uploads and canonical evidence directories |
| Local success did not establish public usability | Deployed the release and recorded ordinary-user and administrator public operations |

### 2.2 Changes driven by actual use

| ID | Delivered improvement |
| --- | --- |
| UF-01 | Forum multi-image sharing |
| UF-02 | Image numbering and order controls |
| UF-03 | Removal of the unsupported scanner |
| UF-04 | Clearer fixed wording and consistent presentation |
| UF-05 | Avatar replacement and reset |
| UF-06 | Password change and old-session invalidation |
| UF-07 | One image-selection entry and a smaller delete indicator |
| UF-08 | Two-column recent-item layout on the home page |

[User Usage Survey Report and original materials](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/README_EN.md)

## 3. Runnable project and access information

### 3.1 Public version

Open [Fubangbang](https://campuslink-yf90.onrender.com/) in a browser. The service runs on Render, with PostgreSQL and persistent image storage provided through Supabase. The desktop browser keeps the mobile-sized interface; ordinary mouse input, scrolling and file selection remain available.

Ordinary users register and sign in through the website. A maintainer authorizes a dedicated reviewer account once; the reviewer subsequently uses normal sign-in and the review entry in Profile. The public walkthrough uses separate publisher, reporter and reviewer accounts.

### 3.2 Local delivery

The final runnable archive is `Fubangbang_Final_Home_20261212.zip`, version `beta-final-home-20261212`. It contains 323 files and is approximately 2.4 MB. It includes the frontend/backend source, compiled site and required startup tools.

Extract the entire archive, run `START_BETA_RELEASE.bat`, and use the exact address printed in the startup window. Keep that window open. Initial setup requires Node.js 24+, Python 3.11+ and internet access to install dependencies. The preferred port is 8086; the launcher selects another port if needed.

Archive SHA-256: `738077c6166da516e561ac03a1963173d3de771c12f3adeb31b8b2c95860514f`.

For an upgrade, stop the earlier local backend and retain its directory. Before the new package's first launch, copy the existing `backend/data` and `backend/.env` into the corresponding locations. Cloud data remains in its configured database and storage.

### 3.3 Source development

```text
git clone --branch beta-release https://github.com/RederChen/fubangbang-beta.git
cd fubangbang-beta
npm ci --no-audit --no-fund
npm run setup:backend
npm start
```

[Repository running instructions](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/README.md)

## 4. Implemented feature demonstrations

The following images cover the main modules. Public trial screenshots are identified separately from earlier team or technical acceptance images.

### 4.1 Home, search and resource browsing

The home page provides market and forum entry points, keyword search, recent resources and campus shares. Recent items appear in two columns, and View more opens the full list. Search, type, category, campus, shared tags and price ordering support resource discovery.

![Figure 3. The public home page after the recent-item layout correction.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-home-01-top.png)

*Figure 3. The public home page after the recent-item layout correction.*

![Figure 4. Team acceptance screenshot of tag-filtered resources.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/sprint2-team-screenshots/04-market-tag-filter.png)

*Figure 4. Team acceptance screenshot of tag-filtered resources.*

### 4.2 Selling, wanted posts and product images

Selling and wanted notices retain distinct meanings. Wanted posts support an optional budget and contact without inheriting the selling reservation action. Publishers can edit their own content and manage availability. Selling workflows retain favorites, contact, reservation and transaction records.

![Figure 5. A saved wanted notice viewed on the public website.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-wanted-detail.png)

*Figure 5. A saved wanted notice viewed on the public website.*

Product publication supports up to six images, cover selection, deletion, drafts and editing. The detail page can browse the saved pictures.

![Figure 6. Technical acceptance of multiple product images and cover controls.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/release/browser/images/R05-multiple-images-editor.png)

*Figure 6. Technical acceptance of multiple product images and cover controls.*

### 4.3 Shared tags and related resources

Products and guides use the same stored tag vocabulary. Matching tags let readers move from a guide to a relevant item and from an item to a related guide. Visibility and availability changes affect the matching result.

![Figure 7. Team screenshot showing a guide and its related available resource.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/sprint3-team-screenshots/01-guide-related-resources.png)

*Figure 7. Team screenshot showing a guide and its related available resource.*

### 4.4 Forum sharing and image order

The forum supports publication, search, categories, shared tags, owner editing, comments and likes. Posts now accept up to six images. Numbering and adjacent-movement buttons make the image sequence visible and editable before saving.

![Figure 8. The campus forum list on the public website.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-forum-list.png)

*Figure 8. The campus forum list on the public website.*

![Figure 9. Technical acceptance of a published multi-image forum gallery.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/forum-gallery/browser/images/FG03-published-gallery.png)

*Figure 9. Technical acceptance of a published multi-image forum gallery.*

![Figure 10. Numbered images with adjacent-order and cover controls.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/forum-image-order/images/FG00-adjacent-order.png)

*Figure 10. Numbered images with adjacent-order and cover controls.*

### 4.5 Account maintenance and personal activity

Users can edit profile information, replace or reset an avatar, manage publications, view favorites and transaction records, and check activity totals. Password changes verify the current password and the new-password confirmation, then require sign-in again and invalidate older sessions for that account.

![Figure 11. Technical acceptance showing an uploaded avatar saved successfully.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/release/browser/images/R02-avatar-save.png)

*Figure 11. Technical acceptance showing an uploaded avatar saved successfully.*

![Figure 12. Password-change form with current-password validation feedback.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/release/browser/images/R16-wrong-current-password.png)

*Figure 12. Password-change form with current-password validation feedback.*

Successful password changes, sign-in with the new password and restart retention are recorded in the release checks linked below. Figure 12 demonstrates validation feedback.

### 4.6 Reporting, review and messages

Authenticated users can report products and posts. An administrator reviews the report, saves an explanation and can hide the content when upholding it. The reporter receives the saved result privately. Restoration remains a separate audited operation.

![Figure 13. Public acceptance: an upheld report and the recorded hiding action.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-admin-03-upheld-history.png)

*Figure 13. Public acceptance: an upheld report and the recorded hiding action.*

![Figure 14. Public acceptance: a dismissed report with content remaining normal.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-admin-05-dismissed-result.png)

*Figure 14. Public acceptance: a dismissed report with content remaining normal.*

![Figure 15. Both review outcomes reach the reporter's message center.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-admin-06-notifications.png)

*Figure 15. Both review outcomes reach the reporter's message center.*

## 5. Acceptance and user-trial results

### 5.1 Technical checks

| Check | Result | Record |
| --- | --- | --- |
| Core account, trading, forum, wanted and message journeys | 20 groups passed | [View](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-check-20261211/CORE_RESULTS_EN.json) |
| Moderator review and history | 39 browser checks passed | [View](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-check-20261211/MODERATION_RESULTS_EN.json) |
| Forum gallery and ordering | 14 browser checks passed | [View](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/forum-image-order/RESULTS_EN.json) |
| Avatar, product galleries and password changes | 21 checks passed, including two local backend restarts | [View](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/account-and-interface/RESULTS_RELEASE_EN.json) |
| Product image-selection controls | 11 checks passed against the extracted delivery | [View](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/product-photo-controls/RESULTS_EN.json) |
| Home-page grid | 10 checks passed against the extracted delivery | [View](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/home-products/DELIVERY_RESULTS_EN.json) |

These checks use isolated local data and have overlapping coverage. The public website checks are recorded separately: current-version and database health, saved ordinary-user pages, review decisions and reporter notifications.

### 5.2 Actual student trials

![Figure 16. A student uses the revised public home page during the trial.](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/trial-03.jpg)

*Figure 16. A student uses the revised public home page during the trial.*

The survey material includes four actual trial photographs, eight recorded feedback items, before-and-after comparisons and six original public-review screenshots. The findings were qualitative and task-based. They directly led to the gallery, order, account and layout changes summarized above.

[Complete trial report and public acceptance records](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/README_EN.md)

## 6. Team responsibilities and contributions

Chen Jiayuan, Chen Junjie and Chen Haoyang carried the main development/integration, testing and corrective-review work. Other members supported frontend interaction, UI wording, acceptance scenarios and material organization. The table follows the team's recorded responsibilities.

| Student ID | Name | Tasks | Contribution |
| --- | --- | --- | --- |
| 832402203 | Chen Jiayuan | Feature implementation, frontend/backend integration, version and public-release coordination | Main development and integration |
| 832402204 | Chen Junjie | Test planning, functional regression, acceptance evidence and original test-material submissions | Main testing and acceptance |
| 832402202 | Chen Haoyang | Issue corrections, state and permission review, interface problems and corrective-material submissions | Main fixes and corrective review |
| 832402229 | Zhu Chaoyang | List/filter/paging interaction and review-queue navigation | Frontend support |
| 832402228 | Zhou Qican | Report-result display, explanations and message navigation | Frontend support |
| 832402230 | Zhu Mingqian | Account-dependent entries and cross-account navigation scenarios | Frontend support |
| 832402225 | Ye Jiahui | Form hierarchy, picture-operation layout and short-screen usability | UI and interaction support |
| 832402226 | Zhang Sufang | Decision/checkbox interactions and input-validation feedback | UI and interaction support |
| 832402207 | Chen Zhijun | Detail cards, original-content previews and history readability | UI and interaction support |
| 832402222 | Wu Sifan | Fixed interface wording and state explanations | Wording support |
| 832402205 | Chen Mohan | Trial-task preparation and Scrum/acceptance material organization | Trial and material support |
| 832402206 | Chen Wei | Missing/invalid input and explanation-boundary scenarios | Test support |
| 832402201 | Zeng Wenhan | Restart retention and review/restoration record scenarios | Test support |
| 832302218 | Zheng Bowei | Narrow/short-screen scrolling, keyboard and reachable-action checks | Compatibility support |

Original member uploads are retained. Chen Junjie's Sprint 5 test contribution is [f0b218f](https://github.com/RederChen/fubangbang-beta/commit/f0b218f56ef8ff3eed04b1f62a1142f39fc2126e), and Chen Haoyang's corrective contribution is [b5d8edf](https://github.com/RederChen/fubangbang-beta/commit/b5d8edf9db93de7f15e9aabcd20bc3207eeca842). Upload identity and the team's implementation responsibilities remain separately traceable.

[Member submission index](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/contributions/README.md)

## 7. Individual reflections

The following reflections are organized around the responsibilities above.

| Member | Reflection |
| --- | --- |
| Chen Jiayuan | A feature needs a consistent contract from form input to persistence and public behavior. The release work also showed that the packaged launcher and deployed application need their own checks, even when source development already works. |
| Chen Junjie | Acceptance is stronger when it follows a complete user journey and records the saved result. Local regression, public operation and user feedback answer different questions and should stay distinguishable in the evidence. |
| Chen Haoyang | Small interface issues often come from state or boundary details: a hidden item remains reachable, a retry repeats a write, or an icon covers the content. A focused reproduction and recheck make such fixes easier to verify. |
| Zhu Chaoyang | Filtering and paging must preserve navigation context; a list is useful only when a user can enter a detail and return naturally. |
| Zhou Qican | Result notifications should explain what happened and lead to the corresponding record, rather than ending at a generic success message. |
| Zhu Mingqian | Account switching is an important navigation case because visible entries and allowed actions depend on the current user. |
| Ye Jiahui | Picture controls and long forms need enough space to remain usable on a short screen, not just look balanced in a static view. |
| Zhang Sufang | Decision choices, optional hiding and validation feedback need a clear relationship so users understand the consequence before saving. |
| Chen Zhijun | A detail view should separate the report, original content and operation history so the evidence remains readable. |
| Wu Sifan | Consistent wording is part of behavior: pending, dismissed, hidden and restored describe different states and should not be used interchangeably. |
| Chen Mohan | Trial records are easier to summarize when tasks, photos and reported problems are organized during the trial rather than collected afterward. |
| Chen Wei | Invalid-input checks need to confirm that rejected operations leave valid stored data unchanged as well as showing a message. |
| Zeng Wenhan | A saved state needs to be read again after restart; review history and current visibility also need to remain distinct. |
| Zheng Bowei | Compatibility checks should use real scrolling, keyboard input and button activation because a screenshot alone cannot establish operability. |

## 8. Final outcome and retained scope

Fubangbang now connects wanted and selling resources, campus sharing, shared-tag discovery, account maintenance and content reporting. Five sprint increments and the following release revisions produced a public application that can support the course demonstration, together with a reproducible local delivery and traceable evidence.

The final accepted package count is 8/8, and all eight recorded feedback improvements have an implemented response. The product retains its campus resource-sharing scope: contact and reservation support exchanges, related resources use explicit tags, and account registration remains independent of university identity systems. Online payment, instant chat, student-identity verification and email-based forgotten-password recovery are outside this delivery.

The most useful change in our process was connecting requirements, real use, fixes and evidence. We will use this stable release for the final demonstration, with the public address and local package pointing to the same application version.

### Supporting records

[Five-sprint evidence index](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/README.md)

[User Usage Survey Report](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/README_EN.md)

[Final burn-up data and acceptance basis](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-charts/TASK_DATA_EN.json)

[Member submissions](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/contributions/README.md)

[Application running instructions](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/README.md)
