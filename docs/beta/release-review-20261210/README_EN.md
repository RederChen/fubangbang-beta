# Release Readiness Review — December 10, 2026

The team requested practical feature completion first. This pass consolidates GitHub evidence and investigates the application; it does not implement the proposed UI or behavior changes.

## Priority findings

| ID | Priority | Finding |
| --- | --- | --- |
| F01 | Core usability | Avatar replacement has no frontend flow |
| F02 | Core usability | Scan entry is a nonfunctional control |
| F03 | Requested presentation cleanup | Middle-dot separators in fixed UI text |
| F04 | Before public release | Cloud startup omits tag seeding and legacy column upgrade |
| F05 | Functional correction | Publisher OFFLINE state remains public |
| F06 | Functional correction | My Products cannot reach publications beyond the first hundred |
| F07 | Small boundary correction | Profile schema permits invalid nulls and whitespace |
| F08 | Minor consistency | Product search uses SQL wildcard semantics |
| F09 | Optional improvement | Price order applies only to loaded products |


See [structured findings and source locations](FINDINGS_EN.json), [isolated API observations](API_PROBES_EN.json) and [focused UI diagnostics](UI_PROBES_EN.json). The existing application code is unchanged. Actual PostgreSQL/public deployment, a new full regression and a formal security audit were not performed in this pass.

The original eight-package acceptance figure and fifth-sprint core acceptance are historical records. Newly identified release corrections should be tracked as release follow-up rather than backdating those records or claiming an additional sprint.

Repository consolidation removes only repeated current-tree upload copies. [Every original path and Git object remains indexed](../../contributions/UPLOAD_PROVENANCE_20261210_EN.json). Original member identities and commits are preserved; main integration remains pending.
