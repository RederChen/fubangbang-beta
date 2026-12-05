# Beta Sprint 1 — Chart task register

The two charts follow the user's Alpha format: a local engineering-task chart and a cumulative stage chart. Both use opening/current reporting balances, a solid completed line, a dashed scope line, and a right-side completion fraction.

## Chart 1 — Sprint 1 technical scope: 4/4 accepted

This is a retrospective split of the delivered technical work, not a claim that four tasks were frozen before work began. Photo collection, chart preparation, blog publication and teammate archive uploads do not increase this technical count.

| ID | Accepted work | Mapping to the Beta plan | Evidence |
| --- | --- | --- | --- |
| S1-E01 | Reproduce the runnable baseline and audit the classroom SRS | Technical slice of B01; initial human trial remains separate | BASELINE_AUDIT_EN.md |
| S1-E02 | Implement and verify wanted publishing, discovery, contact and owner lifecycle | B02 | https://github.com/RederChen/fubangbang-beta/issues/1 |
| S1-E03 | Remove automatic wanted-cover images and verify real-image compatibility | A bounded correction contributing to B06 | https://github.com/RederChen/fubangbang-beta/issues/2 |
| S1-E04 | Correct My Posts return navigation and active-tab behavior | A bounded correction contributing to B06 | https://github.com/RederChen/fubangbang-beta/issues/3 |

## Chart 2 — Beta work packages: 1/8 fully accepted

The denominator is the existing B01–B08 register in PREPARATION_BASELINE_EN.md. Only an entire accepted package enters the completed balance. Partial work is described below, without assigning unsupported completion percentages.

| ID | Work package | Original estimate | Status | Remaining boundary |
| --- | --- | ---: | --- | --- |
| B01 | Requirements table, Alpha baseline check and initial user trial | 6 h | Partial | The technical audit/baseline is complete; a separately documented initial target-user trial remains unestablished. |
| B02 | Wanted-item publication, discovery and owner management | 16 h | Accepted | Core flow accepted; issue and test links are available. |
| B03 | Shared tag storage, APIs and selection controls | 12 h | Pending | Implement shared persisted tags and acceptance. |
| B04 | Related-resource display and navigation from guides | 12 h | Pending | Implement guide-to-resource matching after B03. |
| B05 | Product and guide report submission and persistence | 12 h | Pending | Implement and accept report input, persistence and initial status. |
| B06 | Full SRS audit and corrections to existing flows, fields and feedback | 12 h | Partial | Two bounded corrections are accepted; full SRS correction/acceptance remains incomplete. |
| B07 | Target-user trials, focused tests and full regression | 16 h | Partial | Technical regression and focused browser evidence exist; target-user trial and final integrated acceptance remain. |
| B08 | Migration/release verification, documentation and demonstration materials | 10 h | Partial | Local delivery and evidence exist; final Beta release/migration/public-version checks and final demonstration materials remain. |

The original estimates total **96 person-hours**. The chart deliberately uses the equal-weight task convention shown in the Alpha reference. Its **1/8 = 12.5%** is a package-count ratio. The accepted B02 package represents **16/96 estimated hours**, which is a different, effort-weighted measure and is not the percentage displayed on this task chart. Neither number is measured time spent.

Accepting the technical baseline slice does not close all of B01 while its initial-user-trial deliverable remains incomplete. Accepting the no-image and navigation fixes does not close the full B06 SRS-audit package. Sprint subtask counts must not be added to the eight-package Beta denominator.

## Dates and interpretation

- December 3 is the reporting opening balance, before the technical work covered here. It is not an end-of-day or midnight measurement.
- December 4 is the current accepted technical balance. The connecting line summarizes two balances; it does not locate each change within that period.
- Test outputs retain their actual timestamps and separate scope. 183 backend passes, 16 delivery checks and 9+12 browser checks are evidence, not additional engineering tasks.
- Alpha's twelve-task denominator belongs to Alpha. It is not reused as the denominator for the new Beta stage.

## Visual reference

- https://bbs.csdn.net/topics/620625294
- https://bbs.csdn.net/topics/620622838
- F2 Hairline Line from Lieflat Charts supplies the path/dot/grid structure; the user's explicitly requested Alpha appearance and identical paired-chart layout take precedence over generic template variation rules.
- Candidate L3 Barcode Lollipop is rejected because no dense daily history exists; L11 Trend Lineage is rejected because it tracks individual lifecycles rather than cumulative balances. F2 directly supports the two observed balances and their scope line.
