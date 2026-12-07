# Sprint 2 - User-Supplied Manual Test Evidence

Recorded December 6, 2026. The user reported performing these trials and supplied the nine original screenshots. The images are unchanged. Chen Junjie is the team-designated testing/records owner; this does not assert that he personally captured every user-supplied image. No work hours or additional participants are inferred.

This table distinguishes visible observations from conclusions requiring a refresh, restart or API check. Automated checks are documented separately under technical/.

| ID | Procedure/context | Expected result | Actual evidence/status | Screenshot |
| --- | --- | --- | --- | --- |
| M01 | Open the wanted listing detail. | Saved shared tags appear with the wanted information. | Detail visibly shows the listing and its initial tag set. | [Image](images/01-wanted-detail-initial.png) |
| M02 | Open the listing editor and inspect shared tags. | Selected tags and the save action are visible. | Two selected tags, category/campus controls and the save button are visible. | [Image](images/02-wanted-tag-editor.png) |
| M03 | Change tags and inspect the saved wanted detail. | The detail displays the updated tag set. | The later detail shows Dormitory Life and Graduation Season. The screenshots do not independently establish restart persistence. | [Image](images/03-wanted-detail-updated.png) |
| M04 | Select Dormitory Life in the market tag filter. | A matching wanted listing appears. | The selected filter and matching listing are visible together. | [Image](images/04-market-tag-filter.png) |
| M05 | Fill a forum title/body, select a tag and inspect the bottom action. | The editor supports usable scrolling and a reachable publish action. | The user reports the new version works; the screenshot shows the compact editor, chosen tag and bottom draft/publish actions. Physical wheel/touch measurements are in the technical suite. | [Image](images/05-post-editor-fixed-footer.png) |
| M06 | Publish the post and add a comment. | A saved detail and posted comment appear. | The supplied screenshot shows the published title/body/tag, one saved comment and owner controls. | [Image](images/06-published-post-and-comment.png) |
| M07 | Try switching categories across the horizontal market row. | Categories are easy to discover and select. | User reports difficulty; screenshots show different clipped portions of the row. Recorded as unresolved Issue #10 for the next sprint. | [Right](images/07-category-row-right.png), [Left](images/08-category-row-left.png) |
| M08 | Compare market campus controls with guide publication. | Campus scope should be explicit and consistent with the intended requirements. | Code review confirms that market filtering exists while guide data/publication/list APIs have no campus field. This is a scope gap, not a demonstrated failure of a guide-campus filter. Issue #11 remains unresolved. | [Guide editor context](images/05-post-editor-fixed-footer.png) |
| M09 | Inspect home cards with common tag names on wanted and forum content. | Shared tag labels are displayed consistently; cross-content discovery must be checked separately. | Common labels are visible on both content types. This does not establish a working product-to-guide association flow. B04 remains pending. | [Image](images/09-home-shared-tags.png) |

## Evidence limits

- No new manual screenshot proves campus switching, compact-search history or a manual restart. Those flows have separate automated evidence; do not relabel those automated results as human test passes.
- The user confirmed the new UI worked after opening a version-marked local URL. The earlier stale-looking page may have involved browser caching, but the precise cache cause was not conclusively established.
- The screenshots include changes and content states from different moments; they are not treated as one uninterrupted recorded session.
- Issues #10 and #11 are next-sprint follow-ups. They have not been fixed by the current test package.
