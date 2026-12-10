# Sprint 5 — Requirements Audit

The original 29-row classroom SRS register is retained. This audit checks implemented scope; it does not rewrite the SRS or claim final target-user acceptance. The public Assignment 3 attachment is a different document.

| ID | Requirement | Status | Evidence / mapping |
| --- | --- | --- | --- |
| FR-UA-01 | Registration | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-UA-02 | Login | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-UA-03 | Profile management | Partial field mapping | Profile supports username/email/avatar/contact/bio; no dedicated university field or student-identity verification |
| FR-HS-01 | Homepage navigation | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-HS-02 | Unified search | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-HS-03 | Classification and filtering | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-ST-01 | Publish a selling item | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-ST-02 | Publish a wanted-item post | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-ST-03 | Browse items | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-ST-04 | Search and filter items | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-ST-05 | View item details | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-ST-06 | Publisher contact | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-ST-07 | Item status | Implemented and locally checked | Wanted AVAILABLE/OFFLINE maps to open/closed. Selling AVAILABLE/RESERVED/SOLD/OFFLINE remains transaction-owned; moderation hidden state is separate. |
| FR-ST-08 | Owner editing/deletion | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-GD-01 | Publish a guide | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-GD-02 | Browse guides | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-GD-03 | Guide search/classification | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-GD-04 | Guide detail | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-GD-05 | Owner guide editing/deletion | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-GR-01 | Shared content tags | Implemented and locally checked | association-regression/RESULTS_EN.json; shared saved tag IDs and bidirectional current-content matching |
| FR-GR-02 | Shared-tag association | Implemented and locally checked | association-regression/RESULTS_EN.json; shared saved tag IDs and bidirectional current-content matching |
| FR-GR-03 | Related-resource discovery | Implemented and locally checked | association-regression/RESULTS_EN.json; shared saved tag IDs and bidirectional current-content matching |
| FR-UC-01 | Personal information display | Partial field mapping | Profile supports username/email/avatar/contact/bio; no dedicated university field or student-identity verification |
| FR-UC-02 | Personal activity summary | Implemented and locally checked | New authenticated users/me/stats; database counts above 100 products, account isolation and hidden-state filtering tested |
| FR-UC-03 | Manage personal content | Implemented and locally checked | checks/backend.xml; historical browser regressions; current source |
| FR-RP-01 | Report a product | Implemented and locally checked | reporting-regression/RESULTS_EN.json; browser/RESULTS_EN.json; tests/test_reports.py; tests/test_moderation.py |
| FR-RP-02 | Report a guide | Implemented and locally checked | reporting-regression/RESULTS_EN.json; browser/RESULTS_EN.json; tests/test_reports.py; tests/test_moderation.py |
| FR-RP-03 | Validate and save report data | Implemented and locally checked | reporting-regression/RESULTS_EN.json; browser/RESULTS_EN.json; tests/test_reports.py; tests/test_moderation.py |
| FR-RP-04 | Initial report status | Implemented and locally checked | reporting-regression/RESULTS_EN.json; browser/RESULTS_EN.json; tests/test_reports.py; tests/test_moderation.py |

Two optional-university/profile field mappings remain partial: bio is not a dedicated university field, and there is no student-identity verification. Profile counters now use server counts rather than truncated lists. Moderator hiding does not overwrite the selling/wanted transaction status.

Remaining final-work boundaries: genuine participant/task/feedback records for the user survey; final integration review; selected public/PostgreSQL deployment checks if claimed; Scrum photo, burn-up charts, fifth blog, separate Beta summary and defense materials. Automated suite counts overlap. No survey response, actual hours, deployment success or completed submission is invented.
