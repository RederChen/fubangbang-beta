# Fubangbang Beta B01 — Runnable Baseline and Requirements Audit

Execution date: December 3, 2026, China Standard Time. This is the technical portion of B01; human-user trials and team Scrum evidence remain pending.

## Baseline identity

- Repository: https://github.com/RederChen/fubangbang-alpha
- Commit: `1ebba5d0cdcb8352126c491fa21b1508512852dd`
- Selected source SHA-256: `56304a35f99f9312875f2b210c7eaff34549c628d05dcf3397e9e7ee8a3a79a9`
- Selected source files: 207; compiled files: 61.
- Business source changes: none. Only generated release metadata changes in the checkout.
- Operational packaging fix: preserve/create the empty `backend/data` directory before default SQLite startup. The pristine upstream export failed without this directory. Failure and recheck records are included.

## Actual verification

| Scope | Result | Evidence |
| --- | --- | --- |
| Locked frontend/backend install | Passed | 01/02 installation logs |
| Vue/TypeScript check and release build | Passed | 03/04 logs |
| Backend suite | 158 passed, 3 skipped, 1 existing deprecation warning | 05 log and JUnit |
| Delivery/source and deployment-entry checks | 16 passed | 06 log and JUnit |
| Real Edge browser workflows | 16 scenario groups passed | 07 log and regression screenshots |
| Compiled application HTTP checks | 16 passed | 08 log and step1-probe-results.json |
| Requirements observations | 6 observations, not six passed features | step1-probe-results.json |
| Independent installation and rebuild | Passed; 61 compiled hashes identical | 10/11/13 logs |
| Fresh default startup and restart | 14 checks passed after packaging fix | 17 log, fresh-acceptance-results.json |
| Focused current UI capture | Four views; no uncaught page errors or horizontal overflow in this 440px check | 12 log and step1-ui-results.json |

The suites overlap and are not added into a single pass total. Three PostgreSQL-specific concurrency/migration cases remain skipped. SQLite results do not establish PostgreSQL correctness or cloud release acceptance.

## Requirements findings

1. The product schema does not define `post_type` or shared `tags`. Sending WANTED currently returns HTTP 201 but the unsupported fields are ignored and not returned. A success status does not mean the wanted requirement is implemented.
2. `post_type=WANTED` is not an implemented query filter; an ordinary selling fixture remains in the response.
3. The guide schema rejects `tags` with HTTP 422. The existing displayed tag is derived from its category.
4. Shared-tag associations, guide-related resources and basic reports have no corresponding complete model/API/UI flow in the inspected source. The diagnostic candidate report URL returned 404; that candidate URL is not prescribed by the SRS.
5. University-related profile data and CLOSED/OFFLINE terminology need an explicit requirement mapping. Optional wording should not be turned into a mandatory failure without review.
6. Existing profile counters are real API-backed values; the capture showed 2 products, 0 favorites, 1 post and 0 completed transactions for the isolated fixture account. The safety reminder and text meeting guidance already exist and should be retained.

The identifiers in SRS-TRACEABILITY.json refer to the classroom-presentation `SRS.docx` supplied locally. They must not be confused with the different public Assignment3 attachment. The 29-row table records implemented scope, partial/mapping items and missing functions; it is not a blanket claim of complete acceptance.

## Failures retained

- Fresh acceptance attempt 1: the external verification helper read a UTF-8 manifest using Windows' default encoding. The helper was corrected to specify UTF-8; no application fix was needed for that failure.
- Attempt 2: the real extracted delivery could not open its default SQLite file because the exported `backend/data` directory was absent. The operational ZIP and launchers now supply that directory; subsequent fresh startup, upload, direct routes, saved fields, image bytes and account login pass across restart.
- npm reported its current install-script policy notice for esbuild. Type checking and both asset builds actually succeeded. No global approval or machine-wide configuration was changed.

## Next implementation slice

Start BETA-001 with a reviewed type/budget/status contract, backward-compatible SELLING default, persistence, explicit filters, publication/detail UI and owner management. Acceptance: account A publishes WANTED; B finds it by category/search and obtains contact; A edits/closes it; B cannot modify it; existing selling/transaction flows remain valid. Agree whether wanted posts participate in reservation before implementation.

Human trial records, named member work/time records and a genuine Scrum photo must be supplied by the team. This run did not create them, did not modify the public service and did not push or open GitHub Issues.

## Reproduction

Extract the outer package, install Node.js 24 LTS and Python 3.11+, then run `01_INSTALL_AND_RUN.cmd`. Later use `02_START.cmd` and browse http://127.0.0.1:8080/. First setup needs Internet access. Keep backend/data between runs. The helper creates the missing directory without changing business source.

For existing suites, run `npm run typecheck` and `npm run test:e2e` from CampusLink. For backend tests, change into CampusLink/backend and run `.venv/Scripts/python.exe -m pytest -ra`. The additional probe/capture/restart scripts are provided under reproduction; only point them at isolated local fixture services. The fresh-acceptance helper expects the initial compiled release plus an independent rebuild and an unused fixture database; it is not intended to run against an installation containing user data.

## Limits

No new wanted/tag/report feature has been implemented in this baseline. No real-user survey, PostgreSQL-only acceptance, load test, security audit or full public-deployment acceptance was performed. Credentials, database files, actual uploads and dependencies are excluded from distribution. The package contains no meeting photo.
