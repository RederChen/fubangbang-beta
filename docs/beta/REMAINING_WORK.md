# Remaining Beta work

Status recorded on 4 December 2026. GitHub Issues #1–#3 are completed with actual commit and technical evidence links. See [the issue index](ISSUES.md) and [consolidated test report](sprint1-proof/TEST_REPORT_EN.md).

## Before closing the first sprint

| Work | Current status | Evidence needed / acceptance |
| --- | --- | --- |
| My Posts navigation | [Completed: Issue #3](https://github.com/RederChen/fubangbang-beta/issues/3) | Explicit Forum/Profile return, safe fallback and Forum highlight; twelve targeted browser cases passed, including empty/populated refresh, history, owner actions and pagination. |
| Member contribution attribution | Team responsibility mapping supplied | [Chen Jiayuan / Chen Haoyang / Chen Junjie](TEAM_CONTRIBUTIONS.md); actual chat handoffs can supplement the supplied mapping. |
| GitHub Issue records | Initial records completed: [#1](https://github.com/RederChen/fubangbang-beta/issues/1), [#2](https://github.com/RederChen/fubangbang-beta/issues/2), [#3](https://github.com/RederChen/fubangbang-beta/issues/3) | All three link their actual code, technical evidence and team responsibilities. |
| Four-person internal trial | Not established by the automated checks | Record actual participants, task outcomes and feedback. Previously discussed illustrative feedback is not actual evidence and is not included here. |
| Team discussion photo and work hours | Pending team evidence | Use real photos, actual attendance, decisions and work hours. |
| English first-sprint blog | Pending final writing | Link this repository, actual commits, completed issue records, reports and real team evidence. |

## Next-sprint candidates and requirement review

- Search interface: improve search-layer height, spacing, empty state and visual consistency; verify functionality and mobile layout after changes.
- Campus selection: clarify whether the SRS requires browsing/filtering by campus. Publishing already supports a transaction-campus choice. A browsing switch needs consistent filtering behavior, not only a changed label.
- FR-GR-01: common persisted tags for guides and second-hand posts.
- FR-GR-02/03: shared-tag association and related-resource discovery.
- FR-RP requirements: reporting item and guide posts, reason submission and initial report status.
- Optional school/profile field mapping and other classroom SRS wording still need team review.
- PostgreSQL-specific tests and public deployment acceptance remain separate work; local SQLite success does not verify them.

## Completed technical work

Wanted publishing/discovery/contact/owner management, no-image layout correction and local technical validation are implemented. Detailed evidence is in the linked reports. New screenshots supersede the old default-brand preview for illustrating the current interface.
