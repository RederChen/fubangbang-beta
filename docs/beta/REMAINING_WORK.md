# Remaining Beta work

Status recorded on 4 December 2026. GitHub Issues #1 and #2 document delivered work and are closed with actual commit links; #3 tracks the unresolved My Posts navigation report. See [the issue index](ISSUES.md).

## Before closing the first sprint

| Work | Current status | Evidence needed / acceptance |
| --- | --- | --- |
| My Posts navigation | [Open: Issue #3](https://github.com/RederChen/fubangbang-beta/issues/3); reported in screenshots | Provide a return control, handle entry from Forum/Profile, correct bottom-navigation highlighting, and verify direct-entry fallback. The screenshot still shows My Posts; a homepage redirect must be reproduced rather than assumed. |
| Member contribution attribution | Pending actual handoff details | Match each developer to the changed files/functions and the integration commit; supplement with authentic chat handoffs if useful. |
| GitHub Issue records | Initial records completed: [#1](https://github.com/RederChen/fubangbang-beta/issues/1), [#2](https://github.com/RederChen/fubangbang-beta/issues/2), [#3](https://github.com/RederChen/fubangbang-beta/issues/3) | Delivered work is linked to code and evidence; navigation remains open. Individual implementation attribution is still pending actual handoffs. |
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
