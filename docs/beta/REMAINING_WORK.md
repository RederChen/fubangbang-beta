# Remaining Beta work

Updated on 5 December 2026 for the `beta-sprint2` candidate. Issues #1–#3 remain completed. Sprint 2 implementation is locally verified on its feature branch; merge/public deployment are separate steps. See [Sprint 2 records](sprint2/ISSUES_EN.md).

## Before closing the first sprint

| Work | Current status | Evidence needed / acceptance |
| --- | --- | --- |
| My Posts navigation | [Completed: Issue #3](https://github.com/RederChen/fubangbang-beta/issues/3) | Explicit Forum/Profile return, safe fallback and Forum highlight; twelve targeted browser cases passed, including empty/populated refresh, history, owner actions and pagination. |
| Member contribution attribution | Team responsibility mapping supplied | [Chen Jiayuan / Chen Haoyang / Chen Junjie](TEAM_CONTRIBUTIONS.md); actual chat handoffs can supplement the supplied mapping. |
| GitHub Issue records | Initial records completed: [#1](https://github.com/RederChen/fubangbang-beta/issues/1), [#2](https://github.com/RederChen/fubangbang-beta/issues/2), [#3](https://github.com/RederChen/fubangbang-beta/issues/3) | All three link their actual code, technical evidence and team responsibilities. |
| Internal peer review | Team-reported review and feedback supplied | Preserve structured participant/task records for later user-research reporting; automation does not replace them. |
| Team discussion photo and work hours | Sprint 1 hours confirmed by members; photos supplied separately by the team | Insert the actual meeting photos into the blog; do not infer Sprint 2 hours from Sprint 1 records. |
| English first-sprint blog | Source prepared with team-supplied running screenshots | Publication/submission remains a team action. |

## Next-sprint candidates and requirement review

- Search layout/history: implemented and locally verified in Sprint 2; retain keyboard/mobile regression.
- Campus browsing: implemented and locally verified for All Campuses and the three existing publication campuses; legacy ambiguous locations remain available under All Campuses.
- FR-GR-01 / B03: shared persisted catalog, content associations and selection/display/filter controls implemented and locally verified in Sprint 2.
- FR-GR-02/03: shared-tag association and related-resource discovery.
- FR-RP requirements: reporting item and guide posts, reason submission and initial report status.
- Optional school/profile field mapping and other classroom SRS wording still need team review.
- PostgreSQL-specific tests and public deployment acceptance remain separate work; local SQLite success does not verify them.

## Completed technical work

Wanted publishing/discovery/contact/owner management, no-image layout correction and local technical validation are implemented. Detailed evidence is in the linked reports. New screenshots supersede the old default-brand preview for illustrating the current interface.

Sprint 2 adds shared tags, functional campus filtering and the compact search panel. B02 and B03 are accepted at the local technical level, giving 2/8 fully accepted Beta packages under the existing counting rule. B01, B06, B07 and B08 remain partial; B04 and B05 remain pending. This package balance does not establish public release or completed human user research.


## Sprint 4 checkpoint — December 9, 2026

B02 wanted information, B03 shared tags, B04 related resources and B05 basic reporting are accepted locally: 4/8 original Beta packages (50% by package count). The current source is beta-sprint4. B01/B06/B07/B08 remain partial; human trials, full SRS closure, integration and public/PostgreSQL release acceptance remain separate work. B05 does not imply a full moderation console. See [Sprint 4 report](sprint4/TEST_REPORT_EN.md) and [reporting contract](../BETA_SPRINT4_REPORTING.md).

## Sprint 5 checkpoint — December 10, 2026

Administrator queue/review, upheld/dismissed decisions, private feedback, reversible hiding/restoration and audit are locally implemented. Original report rows and 13 legacy tables are preserved. The final technical regression and extracted candidate are documented in [Sprint 5](sprint5/TEST_REPORT_EN.md). Profile summary counts now use database totals.

Remaining: core human manual confirmation, genuine target-user survey, two optional university/profile mappings, final integration review, public/PostgreSQL execution if claimed, fifth Scrum photos/charts/blog, separate Beta summary and defense materials. There are five sprint reports, not eight; the B01–B08 count is a separate original-work-package register. No missing survey, deployment or student-authentication result is marked complete.

## Sprint 5 team acceptance update — December 10, 2026

Core local manual acceptance is team-confirmed complete, with [ten original images and explicit evidence boundaries](sprint5/team-manual/README_EN.md). Public deployment, final integration and genuine target-user trials are scheduled as final release/acceptance follow-up, with results to be documented in the separate survey and Beta summary. They are not marked complete by the fifth sprint acceptance. Member uploads, charts, Scrum photos and the fifth blog remain to be supplied.
