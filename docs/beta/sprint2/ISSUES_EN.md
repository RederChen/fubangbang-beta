# Beta Sprint 2 — Issues and Source Evidence

| Issue | Accepted local behavior | Code / tests |
| --- | --- | --- |
| [#5 Shared tags](https://github.com/RederChen/fubangbang-beta/issues/5) | Shared catalog and persistent associations; publication/edit/clear; owner checks; list filtering; legacy compatibility | `backend/src/models/tag.py`, `schemas/tag.py`, `services/tag_service.py`, product/forum services and routers, `TagPicker.vue`, `TagList.vue`, `TagFilter.vue` |
| [#6 Campus filtering](https://github.com/RederChen/fubangbang-beta/issues/6) | Three campuses and All Campuses; combined filters; URL state and detail return | Product list service/router, `src/api/campus.ts`, `IdleMarket.vue`, `ProductDetail.vue` |
| [#7 Search](https://github.com/RederChen/fubangbang-beta/issues/7) | Compact real-result search, genuine local history, clearing and keyboard behavior | `src/views/Home.vue`, `scripts/test_sprint2_e2e.js` |

Actual application commit: [14781c1](https://github.com/RederChen/fubangbang-beta/commit/14781c1cdd7f895820888c21a39cee01ca86e7bc). The Issues remain open until integration, while their bodies link the completed implementation and verification.

- [Full increment patch](code-patches/sprint2-full.patch).
- [Actual code excerpts](CODE_CHANGES_EN.md).
- [Technical acceptance](TEST_REPORT_EN.md).
- [API and compatibility contract](../../BETA_SPRINT2_TAGS.md).

The commit is a real new implementation on the Beta repository, not an archive-only upload. No historical author dates or teammate contributions were reconstructed.
