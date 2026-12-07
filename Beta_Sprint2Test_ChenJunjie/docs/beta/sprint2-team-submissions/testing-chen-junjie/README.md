# Beta Sprint 2 - Testing Submission

Team-designated testing and records owner: **Chen Junjie**. Prepared with Codex assistance. The submitting member should review these materials before committing from their own GitHub account. Screenshots supplied by the user are separated from automated captures.

## Scope and current status

The agreed Sprint 2 development/technical-verification increment is substantially complete: persisted shared tags and separate tag filtering; market campus filtering; compact search with real local history; Issue #9 layout corrections. This is not completion of the entire SRS.

Pending: B04 product-guide cross-content discovery; Issues [#10](https://github.com/RederChen/fubangbang-beta/issues/10) (category switching) and [#11](https://github.com/RederChen/fubangbang-beta/issues/11) (guide/market campus scope); final Scrum photos, burn-up charts, blog publication and member submissions. [PR #8](https://github.com/RederChen/fubangbang-beta/pull/8) remains a draft from beta-sprint2 to main and is not merged.

## Actual technical results

| Check | Result | Evidence |
| --- | --- | --- |
| Backend | 208 passed; 3 PostgreSQL-only skipped | [Log](technical/checks/backend.txt), [JUnit](technical/checks/backend.xml) |
| Delivery/startup checks | 16 passed | [Log](technical/checks/delivery.txt) |
| Existing Sprint 2 browser acceptance | 23 passed; two real service restarts | [Cases](technical/regression/BROWSER_RESULTS_EN.json) |
| My Posts navigation | 12 passed | [Cases](technical/navigation/NAVIGATION_RESULTS_EN.json) |
| New layout/input acceptance | 144 passed; includes 18 routes x 6 profiles | [Cases](technical/layout/RESULTS_EN.json) |
| Extracted runnable package | Windows startup, real-wheel publication, contained filters and restart passed | [Result](technical/Fubangbang_Beta_Sprint2_LayoutFix_Fresh_Launch_20261206.json) |

See the [full technical report](technical/TEST_REPORT_EN.md), [nine original manual screenshots and observations](manual/MANUAL_TEST_RECORD_EN.md), and [deferred feedback](deferred/FEEDBACK_EN.md).

The automated results use isolated SQLite and headless Edge and do not imply all-device, PostgreSQL or public-deployment acceptance. Manual screenshots do not independently prove every automated assertion.

## Source traceability

- Main Sprint 2 feature implementation: [14781c1](https://github.com/RederChen/fubangbang-beta/commit/14781c1cdd7f895820888c21a39cee01ca86e7bc), Issues [#5](https://github.com/RederChen/fubangbang-beta/issues/5), [#6](https://github.com/RederChen/fubangbang-beta/issues/6), [#7](https://github.com/RederChen/fubangbang-beta/issues/7).
- Issue #9 corrective code: [bc4f564](https://github.com/RederChen/fubangbang-beta/commit/bc4f564b44c4cd41c885889f9c6ef5316778729a).
- Final tested delivery source: [62e8438](https://github.com/RederChen/fubangbang-beta/commit/62e843837ca3fb747c20a13e0ad61a62d8e4f15c).

The [shared-tag/scope contract](SCOPE_CONTRACT_EN.md) explicitly leaves product-guide discovery for later work. Shared tags are persisted data; related-content panels and cross-module links are not implemented.

## Submission

Suggested commit: `test(beta2): submit test records and manual feedback (Chen Junjie)`.

Target branch: beta-sprint2. Upload this archive as a new artifact, or extract and upload its docs folder for online browsing. This submission records testing/deliverables; it does not change prior Git source authorship. See UPLOAD_INSTRUCTIONS_EN.txt at the archive root.
