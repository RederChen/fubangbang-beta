# Beta Issue and Commit index

Records created on 4 December 2026 from the actual preserved code, technical acceptance and user feedback. These are retrospective records with their real creation dates.

| Issue | Status at recording | Linked code / next action | Evidence |
| --- | --- | --- | --- |
| [#1 — Wanted-item publishing and lifecycle](https://github.com/RederChen/fubangbang-beta/issues/1) | Closed: implemented and technically validated | [af1a019](https://github.com/RederChen/fubangbang-beta/commit/af1a01939290080a215eb3d5a0729bd702b000f7) | [Browser acceptance record](manual-acceptance/TEST_RECORD_EN.txt) and current regression record |
| [#2 — Remove automatic brand images from wanted posts](https://github.com/RederChen/fubangbang-beta/issues/2) | Closed: fixed and technically validated | [9fa2207](https://github.com/RederChen/fubangbang-beta/commit/9fa2207dfd9d90261f7d7cdd399d4332da9582bb) | [Nine targeted checks and screenshots](no-image-fix/TEST_RECORD_EN.txt) |
| [#3 — My Posts return navigation and active tab](https://github.com/RederChen/fubangbang-beta/issues/3) | Closed: fixed and technically validated | [61b457a](https://github.com/RederChen/fubangbang-beta/commit/61b457ae16011b6b19e0fb853bde70cc120f7dfe) | [Twelve new navigation checks, raw logs and screenshots](sprint1-proof/TEST_REPORT_EN.md); [before screenshot](issues/my-posts-navigation-reported.png) |

Closed issues remain available under the repository's Closed or All filter. The GitHub issue pages are authoritative for subsequent status changes.

The first two listed commits import verified source snapshots; the third is the actual navigation correction. All keep their actual dates. [Team responsibilities](TEAM_CONTRIBUTIONS.md) were supplied by Chen Jiayuan: core wanted implementation by Chen Jiayuan, issue remediation/follow-up by Chen Haoyang, testing/documentation by Chen Junjie. Automated execution was assisted by Codex.

[Consolidated proof](sprint1-proof/TEST_REPORT_EN.md) links the 183 passed / 3 skipped backend result, 16 delivery checks, nine earlier no-image browser cases, and twelve additional navigation cases. [Code excerpts and full patches](sprint1-proof/CODE_CHANGES_EN.md) cover all three issues.

These first three Issues cover the delivered wanted work, its no-image refinement and the reported navigation defect. Search-layout, campus and other SRS backlog items remain listed in [Remaining work](REMAINING_WORK.md).
