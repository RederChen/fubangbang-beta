# Beta Sprint 3 — Burn-up Task Register

## Local technical scope: 4/4 accepted

These four tasks group the delivered technical scope on beta-sprint3. Photos, chart preparation, blog publication, teammate uploads and final integration are outside this technical count.

| ID | Task | Mapping | Evidence |
| --- | --- | --- | --- |
| S3-E01 | Discover and open related selling/wanted items and guides in both directions using persisted shared tags | B04 / Issue #12 | https://github.com/RederChen/fubangbang-beta/issues/12 |
| S3-E02 | Replace hidden horizontal category switching with nine visible accessible category buttons | Bounded B06 slice / Issue #10 | https://github.com/RederChen/fubangbang-beta/issues/10 |
| S3-E03 | Clarify transaction-campus filtering and university-wide guide sharing | Bounded B06 slice / Issue #11 | https://github.com/RederChen/fubangbang-beta/issues/11 |
| S3-E04 | Verify association/navigation/layout regressions and an extracted Windows runnable delivery with a real restart | B07/B08 technical slices | https://github.com/RederChen/fubangbang-beta/blob/beta-sprint3/docs/beta/sprint3-delivery/FINAL_DELIVERY_CHECK_EN.json |

## Overall Beta scope: 3/8 accepted packages (37.5%)

The original denominator is unchanged. Partial packages receive no invented percentage estimate.

| ID | Package | Original estimate | Status | Remaining boundary |
| --- | --- | ---: | --- | --- |
| B01 | Requirements table, Alpha baseline check and initial user trial | 6 h | Partial | Baseline/SRS audit exists; a separately documented initial target-user trial remains unestablished. |
| B02 | Wanted-item publication, discovery and owner management | 16 h | Accepted | Wanted-information lifecycle accepted in Sprint 1; retained by current regression. |
| B03 | Shared tag storage, APIs and selection controls | 12 h | Accepted | Shared persisted tag catalog, selection/editing/clearing and separate tag-filtered lists are accepted. Cross-content discovery is B04. |
| B04 | Related-resource display and navigation from guides | 12 h | Accepted | Bidirectional guide/resource discovery, ranking, live state changes, return paths and persistence passed local technical acceptance. |
| B05 | Product and guide report submission and persistence | 12 h | Pending | Product/guide report submission, persistence and initial workflow still require implementation and acceptance. |
| B06 | Full SRS audit and corrections to existing flows, fields and feedback | 12 h | Partial | Category-grid and campus-scope corrections are technically accepted; the full SRS audit/corrections package remains incomplete. |
| B07 | Target-user trials, focused tests and full regression | 16 h | Partial | Technical regression and four user-supplied screenshots exist; final integrated target-user acceptance remains incomplete. |
| B08 | Migration/release verification, documentation and demonstration materials | 10 h | Partial | Fresh Windows extraction, startup, port fallback and restart verified; final integration, release/public acceptance and submission closure remain. |

## Interpretation and sources

- Sprint 3 opening and technical acceptance are ordered checkpoints on December 7, 2026. Their equal spacing represents order, not measured elapsed time. No earlier start date, completion hour or intermediate daily progress is asserted.
- The overall points are December 3 opening (0), December 4 Sprint 1 balance (1), December 6 Sprint 2 balance (2), and December 7 Sprint 3 balance (3). Their x positions preserve calendar spacing. Connecting segments summarize checkpoints, not observed daily trajectories.
- B02, B03 and B04 are accepted locally. Their original planned effort sums to 40 of 96 estimated person-hours. That alternative weighting is not the chart percentage and is not actual time spent.
- The four user-supplied Sprint 3 screenshots show related panels in both directions, the category grid, and My Posts with a sharing-scope explanation. Static screenshots do not establish every dynamic human test result.
- Issue #10 has technical acceptance; testing-group usability confirmation remains separate. Issue closure, final human acceptance, merge into main and public deployment are not inferred.
- SPRINT3_ACCEPTANCE_SUMMARY_EN.json records backend 226 passes/3 PostgreSQL skips, 33 Sprint 3 browser checks, 23 earlier-feature regression checks, 12 navigation checks and 144 layout checks. Suites overlap; these counts must not be added as independent cases or tasks.
- FINAL_DELIVERY_CHECK_EN.json records fresh Windows startup, port fallback, six browser checks and a real restart retaining data. Tested source commit: c415eee4140341ef4f203a9c6715cd58ab09e5d5.
- PREPARATION_BASELINE_EN.md preserves original B01–B08 estimates; PREVIOUS_SPRINT2_TASK_DATA_EN.json preserves the preceding balance.

## Template audit

Selected: F2 Hairline Line, templates/basics-gallery.html, card "Thirty days of sign-ups". The approved Sprint 1/2 SVGs preserve its linear value mapping, path, observed-point circles, calendar floor and labels. L3 Barcode Lollipop needs unavailable dense daily history; L11 Trend Lineage describes individual lifecycles, not cumulative accepted balances; F12 Dumbbell Queue loses the four dated overall checkpoints and requested burn-up form.

Both figures reuse the previously approved paired template, honoring the user's established style over the generic recommendation to vary chart silhouettes. Mono is shared throughout: paper background, dark solid completion line and gray dashed scope line. Inter is embedded for offline rendering.
