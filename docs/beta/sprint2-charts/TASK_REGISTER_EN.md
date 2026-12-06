# Beta Sprint 2 - Burn-up Task Register

## Local technical scope: 4/4 accepted

This retrospective split describes delivered technical work. It does not assert a four-task scope frozen before the sprint. Local acceptance is on beta-sprint2, with integration into main still pending. It excludes photographs, chart preparation, blog publication, member artifact uploads and final release closure.

| ID | Delivered technical task | Beta mapping | Evidence |
| --- | --- | --- | --- |
| S2-E01 | Persist shared tags for selling/wanted items and guides, including editing and filtering | B03 | https://github.com/RederChen/fubangbang-beta/issues/5 |
| S2-E02 | Implement composable market campus filtering and retained filter state | Bounded B06 slice | https://github.com/RederChen/fubangbang-beta/issues/6 |
| S2-E03 | Deliver compact search with real product/guide results and local search history | Bounded B06 slice | https://github.com/RederChen/fubangbang-beta/issues/7 |
| S2-E04 | Correct editor/detail scrolling, filter-panel sizing and related narrow-screen overflow; verify the delivery | Issue #9; B06/B07/B08 technical slices | https://github.com/RederChen/fubangbang-beta/issues/9 |

## Overall Beta scope: 2/8 accepted packages

The denominator B01-B08 is unchanged from the preparation plan and the first sprint chart. Only entirely accepted packages enter the numerator. Partial packages do not receive invented percentage estimates.

| ID | Package | Original estimate | Current status | Remaining boundary |
| --- | --- | ---: | --- | --- |
| B01 | Requirements table, Alpha baseline check and initial user trial | 6 h | Partial | Baseline/SRS audit exists; a separately documented initial target-user trial remains unestablished. |
| B02 | Wanted-item publication, discovery and owner management | 16 h | Accepted | Wanted-information lifecycle accepted in Sprint 1; retained by current regression. |
| B03 | Shared tag storage, APIs and selection controls | 12 h | Accepted | Shared persisted tag catalog, selection/editing/clearing and separate tag-filtered lists are accepted. Cross-content discovery is B04. |
| B04 | Related-resource display and navigation from guides | 12 h | Pending | Product details still lack related guides, and guide details lack related products and cross-module navigation. |
| B05 | Product and guide report submission and persistence | 12 h | Pending | Product/guide report submission, persistence and initial workflow still require implementation and acceptance. |
| B06 | Full SRS audit and corrections to existing flows, fields and feedback | 12 h | Partial | Campus/search/layout corrections are accepted, but full SRS audit and corrections are incomplete. New Issues #10/#11 are deferred. |
| B07 | Target-user trials, focused tests and full regression | 16 h | Partial | Expanded technical regression and nine user-supplied screenshots exist; final target-user/integrated acceptance is incomplete. |
| B08 | Migration/release verification, documentation and demonstration materials | 10 h | Partial | Extracted local delivery and restart are verified; final release/migration/public deployment, blog/demo and integration closure remain. |

## Interpretation

- 4/4 = completion of this sprint's reconstructed technical-task scope. It does not mean the entire sprint submission or entire SRS is finished.
- 2/8 = 25% by equal-weight Beta package count. B02 was accepted in Sprint 1; B03 is accepted in Sprint 2. The original eight-package plan totals 96 estimated person-hours. B02+B03 represent 28 of those planned hours, which is a different weighting and is not the chart percentage or measured time spent.
- B04 remains pending: common persisted tags and separate filters do not create related-product/guide panels or cross-module links.
- #10 (category switching) and #11 (campus scope) were explicitly deferred to the next sprint; neither is counted as fixed. B06 remains partial.
- Automated technical acceptance and user-supplied manual screenshots are distinct. Their counts do not become additional engineering tasks. PostgreSQL/public deployment/final target-user acceptance are not inferred.
- Dates are reporting checkpoints, not midnight or end-of-day measurements. The Sprint 2 opening is before the covered technical work; intermediate daily completion times are not invented. The overall line connects Dec 3 opening, Dec 4 Sprint 1 balance, and Dec 6 Sprint 2 balance. Its x spacing preserves the one-day/two-day interval difference.

## Sources

- PREPARATION_BASELINE_EN.md: original B01-B08 and 96-hour estimate.
- PREVIOUS_SPRINT1_TASK_DATA_EN.json: accepted first-sprint chart balance.
- SPRINT2_ACCEPTANCE_SUMMARY_EN.json and LAYOUT_ACCEPTANCE_SUMMARY_EN.json: current technical acceptance.
- DEFERRED_ISSUES_EN.json and DEFERRED_FEEDBACK_EN.md: newly reported work left open.

## Template audit

Selected: F2 Hairline Line, templates/basics-gallery.html, card title "Thirty days of sign-ups". Its linear value mapping, hairline path, observed-point circles, floor ticks and label structure are retained through the previously approved Sprint 1 SVGs.

Candidates: L3 Barcode Lollipop requires a dense daily history that is unavailable; L11 Trend Lineage describes individual lifecycle events rather than cumulative accepted balances; F12 Dumbbell Queue can show one before/after pair but would lose the requested dated cumulative burn-up convention and the third project checkpoint. F2 directly accommodates the sparse observed balances and scope guide.

Both charts intentionally reuse the approved paired chart style at the user's request. That established appearance overrides the generic recommendation to vary templates within a batch. The global color system is Mono: dark solid completed line, gray dashed scope line, paper background, no mixed color presets. The embedded Inter font makes the SVG/HTML usable offline.
