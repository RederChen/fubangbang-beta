# Group 2 · Fubangbang — Preparing for Everything

| Item | Details |
| --- | --- |
| Course | EE308FZ Software Engineering |
| Team | Group 2 · Fubangbang |
| Assignment | [Teamwork — Beta Sprint](https://bbs.csdn.net/topics/620628430) |
| Purpose | Plan Beta requirements, implementation, acceptance and release after the Alpha review |
| Preparation date | December 3, 2026 |
| Assignment period | November 30–December 13, 2026 |
| Proposed implementation and reporting window | December 4–13, 2026, following preparation on December 3 |
| Final deadline | December 13, 2026, 23:59, China Standard Time |
| Alpha summary | [Alpha Sprint Summary](https://bbs.csdn.net/topics/620625294) |
| Repository | [RederChen/fubangbang-alpha](https://github.com/RederChen/fubangbang-alpha) |
| Public website | [Fubangbang](https://fubangbang-alpha.onrender.com/) |

[TOC]

This preparation article is dated December 3, 2026. It sets out our proposed Beta work following the Alpha review. The implementation and reporting schedule below begins on December 4. Dates, responsibilities and workload figures are planning estimates, not completed-work records. Actual changes, time spent, test outcomes and publication dates will be recorded during execution.

## 1. Assumptions: What Are We Building On?

### 1.1 Starting point and requirements sources

Fubangbang combines campus second-hand trading with campus guide sharing. Frontend–backend integration and public deployment were completed by the Alpha delivery. Beta starts from that working application and focuses on capabilities that remain incomplete.

We will distinguish three sources when defining the scope:

| Source | Role in Beta preparation |
| --- | --- |
| [Topic-selection blog](https://bbs.csdn.net/topics/620547073) | Records the original campus scenarios, wanted-item publishing, basic tags and lightweight guide-resource association. |
| [Requirements-analysis blog](https://bbs.csdn.net/topics/620556152) and its linked Assignment 3 SRS | Records the earlier implementation baseline, design and scope boundaries. Statements about unfinished integration describe that earlier stage. |
| Classroom-presentation SRS, teacher feedback and the Alpha implementation | Defines the requirements to check against the current product and the gaps to address. |

Requirement identifiers such as FR-ST-02 and FR-GR-01 below refer to the classroom-presentation SRS supplied for this review. They are not the identifiers of the different SRS attachment linked from the requirements-analysis blog. The requirements table will record document version and section alongside each identifier.

### 1.2 Assumptions to validate

- Students need to publish resource requests as well as selling posts.
- Course or topic tags can help readers connect a guide with a relevant item.
- The examination, freshman and graduation scenarios remain useful tasks for evaluating the product.
- The Alpha application can support incremental changes while preserving existing accounts, content and workflows.

These assumptions will be checked through an initial user trial, implementation review and later task-based acceptance. We do not yet claim measured improvements in search efficiency or user satisfaction.

## 2. Goals: What Should Beta Deliver?

### 2.1 Feature priorities

The main additions are a complete wanted-item flow, shared tags with guide-to-resource navigation, and basic content reporting. Existing functions remain part of acceptance.

| Requirement group | Beta work and acceptance focus |
| --- | --- |
| Accounts, FR-UA-01–03 | Retain registration, login and profile management; verify validation, protected operations and profile-field coverage. |
| Home and search, FR-HS-01–03 | Verify navigation, search across products and guides, categories and empty results; include wanted-item content. |
| Trading, FR-ST-01–08 | Add a distinct WANTED post type and entry; verify publication, browsing, filtering, details, contact, status and owner management. |
| Guides, FR-GD-01–05 | Verify publication, browsing, search, details and owner editing/deletion; connect guide editing to shared tags. |
| Association, FR-GR-01–03 | Store shared tags for products and guides and provide access to matching resources. |
| User Center, FR-UC-01–03 | Verify personal information and access to the user's own products and guides; check activity summaries where implemented. |
| Reporting, FR-RP-01–04 | Provide product and guide report entries, reason validation, persisted records and an initial PENDING status. |

The audit also covers SRS input/output and interface requirements, including required publication fields, campus safety reminders, university-related profile information and understandable feedback. Optional fields and features will retain their documented priority.

### 2.2 Scope boundaries

Beta will use independent platform accounts. University database integration, online payment, instant messaging, complex credit systems, intelligent recommendations and a full administrator moderation platform are outside this plan. Contact information supports offline exchanges. Basic reporting records do not require a complete moderation console.

The earlier plan distinguished basic tags from more advanced association. Our proposed Beta association is limited to explicit shared-tag matching and navigation. Any extension will be recorded as a scope change with its workload and acceptance impact.

## 3. Planning: How Will the Work Be Organized?

### 3.1 Proposed task register

The initial estimate is **96 person-hours**. These are total effort estimates across contributors, not elapsed duration or measured Alpha productivity.

| Task | Deliverable | Proposed lead role and support | Estimate | Dependencies |
| --- | --- | --- | ---: | --- |
| B01 | Versioned requirements table, Alpha baseline check and initial user trial | PM/documentation, testing and all technical leads | 6 h | Alpha version and presentation SRS |
| B02 | Wanted-item publication, discovery and owner management | Backend and frontend; UI and testing support | 16 h | B01; agreed type and status rules |
| B03 | Shared tag storage, APIs and selection controls | Backend and frontend; UI support | 12 h | B01; tag contract |
| B04 | Related-resource display and navigation from guides | Frontend and backend; UI and testing support | 12 h | B03 |
| B05 | Product and guide report submission and persistence | Backend and frontend; testing support | 12 h | B01; report contract |
| B06 | Full SRS audit and corrections to existing flows, fields and feedback | All four groups, coordinated by PM | 12 h | B01; proceeds alongside development |
| B07 | Target-user trials, focused tests and full regression | Testing/execution support with developers | 16 h | Starts with B01; final run after B02–B06 |
| B08 | Migration/release verification, documentation and demonstration materials | Backend, frontend, documentation and presentation roles | 10 h | Accepted candidate from B07 |
| **Total** | | | **96 h** | |

The four-group structure continues: Backend, Frontend, UI and Presentation, and Execution Support. At task opening, each task will receive a named owner and an acceptance reviewer. Historical contribution percentages will not be reused as measured Beta contributions. Actual contributions will be supported by outputs and work records.

### 3.2 Proposed checkpoints

The assignment requires five Beta sprint posts on five different days within November 30–December 13. It does not prescribe a fixed publication date for each post or a mandatory one-day or two-day interval. The dates below are our proposed reporting checkpoints. Each post will describe the work actually completed by that checkpoint.

| Date | Planned checkpoint | Reviewable result |
| --- | --- | --- |
| December 3 | Publish preparation before the planned implementation sprint | Publish this preparation article; ensure the Alpha problem review is available; establish the collection and initial task plan |
| December 4 | Sprint blog 1 | Baseline, initial user findings where available, named tasks and agreed contracts |
| December 6 | Sprint blog 2 | Wanted-item flow and tag implementation progress with actual evidence |
| December 8 | Sprint blog 3 | Guide-resource association and reporting progress |
| December 10 | Sprint blog 4 | User trials, SRS audit findings, fixes and remaining work |
| December 11 | Integration and release checkpoint | Integrated candidate and focused/full regression; prepare public-version checks and final materials |
| December 12 | Sprint blog 5 | Actual candidate status, regression and public-version results, remaining issues and demonstration readiness |
| December 13 | Final review and submission | Complete the survey report, summary, PPT and rehearsal; check all links/files and submit before 23:59 |

The Alpha problem review and this preparation article are separate deliverables and do not count toward the five sprint posts. Coding standards will be documented before the corresponding development work. Evidence and final materials will be collected progressively, with December 13 reserved for final review, necessary corrections and submission rather than first-time assembly.

If a checkpoint changes, the actual status and revised schedule will be recorded without backdating. The revised schedule must still provide five distinct publication days before the deadline. Any additional class-group announcements must also be followed. Dates in the earlier project roadmap do not extend the Beta assignment deadline.

### 3.3 Progress and scope control

The PM report will track estimated total effort, accepted task effort and estimated remaining work. A task's planned effort will enter the accepted balance only after its acceptance criteria are met; actual time spent will be recorded separately. Scope changes will update both the task register and burn-up scope line. A requirements-coverage table will accompany task progress so that completed engineering work is not confused with complete product coverage.

## 4. Design: Which Decisions Must Be Made Before Coding?

### 4.1 Wanted-item posts

The SRS specifies SELLING and WANTED post types. Publication, listing, details, search and personal management must preserve that distinction. Wanted posts will describe a need and, where appropriate, an expected budget. The field rules must be agreed before reusing a selling form that requires a positive sale price.

The proposed first version uses publisher contact and open/closed management for wanted posts. It will not automatically apply the existing seller reservation flow to them. This is a proposed design choice. We will document the status mapping, including the relationship between the SRS example CLOSED and the implementation's OFFLINE terminology. Existing products will retain their selling meaning during migration.

### 4.2 Tags and association

Use one tag vocabulary and stable tag identifiers for both guides and products. The initial interface will offer a small maintained selection of campus/course tags. The final selection limit and vocabulary will be recorded in the contract.

A guide detail page will display products sharing at least one selected tag, initially limited to available selling posts. Results will have a deterministic order and link to the real product detail. No match produces a clear empty state. Removing a tag, changing availability or deleting content must update the result correctly. Matching and visibility rules are design choices implementing the lightweight association requirement.

### 4.3 Reporting and compatibility

Both detail pages will offer a report entry. The proposed flow requires login, a valid target, a reason and an optional description. The server creates the report with PENDING status and confirms success only after persistence. Invalid targets or missing required data must not create a valid report. Reporting gives the submitter no permission to edit or delete the target content. Duplicate-submission behavior will be defined explicitly.

New data structures must preserve existing accounts, products, guides, favorites, transactions and uploads. Existing untagged content must remain readable. Relevant class diagrams, API descriptions, page designs and acceptance criteria will be updated alongside implementation, with requirement changes recorded separately from implementation status.

## 5. Implementation: How Will We Keep Changes Reviewable?

Each task will link its requirement source, owner, reviewer, expected behavior and reproduction steps. Developers will agree request fields, response fields, permissions and failure behavior before connecting the interface. Small changes will include focused checks and running evidence before integration.

We will retain the current frontend/backend separation of responsibilities and shared validation practices. The team coding-standards article will document naming, formatting, API conventions, error handling, commit/Issue links and review requirements. These are preparation commitments; this article does not claim that new automation or checks have already been installed.

A feature is accepted when it is available in the selected integrated version, stores and retrieves the expected data, handles the specified invalid and unauthorized actions, and has evidence that another member can reproduce. A visible button or successful local mock interaction alone does not meet that definition.

## 6. Testing: How Will We Check Completeness and Usefulness?

### 6.1 Acceptance journeys

| Scenario | Planned task | Expected result |
| --- | --- | --- |
| Examination preparation | Publish a tagged revision guide and a matching textbook, then open the guide with another account. | The matching available textbook is discoverable and its detail/contact flow works. |
| Freshman enrollment | Read a dormitory guide, find a relevant daily item and inspect its location and publisher contact. | Guide-to-resource navigation and campus information support the task. |
| Graduation | Publish an idle item, find it with another account and complete the supported transaction/status workflow. | Saved content, permissions and item status remain consistent. |
| Wanted item | Publish WANTED content, find it through search/category and manage it as its publisher. | The request is clearly distinguished from a sale and can be contacted and closed. |
| Content report | Submit valid and invalid reports for products and guides. | Valid records persist as PENDING; invalid submissions show feedback without creating a valid report. |

### 6.2 Coverage and test environments

Map the functional groups and relevant interface/data requirements to acceptance checks. Include empty results, missing fields, invalid identifiers, duplicate actions, deleted content, network failures and unauthorized changes. Check password protection, sensitive-data exposure and preservation of previously valid data after failure or refresh.

Retain regression coverage for accounts, publication, search, favorites, transactions, guides, comments, likes and notifications. Record local SQLite, PostgreSQL-specific and public-release results separately. Previously skipped database checks remain unresolved until executed in their required environment. Public homepage availability does not substitute for functional acceptance of the deployed candidate.

### 6.3 User trial and survey

Plan an initial trial with about three target students to check priorities, followed by task-based trials with approximately six to eight participants in total, subject to availability. Participants should include students with examination, freshman-life or graduation-resource needs where feasible. Developers will observe tasks without completing the actions for the participant.

Record the build, task, independent completion, obstacles, relevant screenshots and comments. Separate missing functionality, defects, usability problems and new suggestions. Report the actual sample and findings, including unsuccessful tasks. Do not generalize a small trial into a claim about all students. The survey report will explain which findings led to changes and which remain open.

## 7. Release: How Will We Deliver and Demonstrate Beta?

### 7.1 Upgrade and release checks

Before deployment, identify the candidate commit/build, back up the database and uploaded images, and verify the migration on a separate copy. Check preservation of old records and the behavior of untagged content. Document the compatible database restore and application rollback procedure before changing the public version.

After deployment, use separate accounts to verify wanted posts, tags, association, reports and the original core workflows. Check refresh, direct detail-page access and persistence across the planned restart check. Record the deployed version and test environment. Prepare demonstration accounts, guides, products and tags, and keep a reproducible local delivery for the presentation.

### 7.2 Risks and responses

| Risk | Planned response |
| --- | --- |
| New fields damage existing data or workflows. | Verify migration and compatibility on a copy; retain database/image backups and a recovery procedure. |
| Tasks are completed separately but fail when connected. | Agree contracts early and demonstrate integrated journeys at checkpoints. |
| Optional enhancements consume time needed by core requirements. | Review scope and remaining estimates; defer extensions and report unfinished mandatory work honestly. |
| Coordination or acceptance becomes concentrated. | Assign reviewers when tasks open and keep reproducible evidence with each task. |
| Public service startup or configuration disrupts demonstration. | Check the actual public candidate beforehand and prepare the verified local version. |
| Blog review or broken links delay submission. | Publish progressively, check access and leave time before the deadline. |

### 7.3 Required materials and evidence

Maintain the Beta blog collection and link the Alpha problem review, this preparation article, coding standards, five sprint posts, user survey and final summary as they are published. Prepare runnable access information, source/delivery files and the defense PPT.

Each sprint post will contain individual progress and time records, development commits/Issues or other concrete outputs, a PM report, burn-up progress and running demonstrations. It must also include a genuine Scrum-meeting photo from that meeting, without reusing a previous photo. Preparation, implementation and acceptance records will retain their actual dates.

## 8. What Will Count as a Successful Beta?

Beta should make the outstanding product requirements visible in the task plan and usable in the application. Our main demonstration will connect campus experience to campus resources, supported by wanted-item publication and basic reporting. The existing system must continue to work after the upgrade.

The final summary will compare this plan with actual outcomes. It will identify completed, partially completed and unfinished work, explain scope changes, and link evidence for both functionality and user trials. Success will be assessed through fulfilled requirements and reproducible user journeys, alongside the engineering task record.

## References

- [Beta Sprint assignment requirements](https://bbs.csdn.net/topics/620628430)
- [Fubangbang topic selection and initial project plan](https://bbs.csdn.net/topics/620547073)
- [Fubangbang requirements-analysis blog](https://bbs.csdn.net/topics/620556152)
- [Public Assignment 3 SRS attachment — earlier baseline](https://github.com/RederChen/Document/blob/main/Fubangbang_SRS_Group2_Assignment3.docx)
- Classroom-presentation SRS supplied for this review, including FR-UA, FR-HS, FR-ST, FR-GD, FR-GR, FR-UC and FR-RP requirements.
- [Fubangbang Alpha Sprint Summary](https://bbs.csdn.net/topics/620625294)
