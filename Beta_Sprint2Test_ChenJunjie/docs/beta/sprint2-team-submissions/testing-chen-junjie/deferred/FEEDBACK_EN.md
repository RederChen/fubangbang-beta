# Beta Sprint 2 - Deferred Manual Feedback

Recorded December 6, 2026. The five supplied screenshots are preserved unchanged under `images/`. This record does not change application code, the runnable ZIP or earlier test results.

## Deferred findings

| Finding | Status | Record |
| --- | --- | --- |
| Market categories are difficult to switch/discover | User-reported usability problem; next sprint | [Issue 10](https://github.com/RederChen/fubangbang-beta/issues/10) |
| Market campus filtering and guide campus scope differ | Verified scope gap; next-sprint design decision | [Issue 11](https://github.com/RederChen/fubangbang-beta/issues/11) |

The category complaint is interpreted as the horizontal category row shown in screenshots 03 and 04. A non-working All/Selling/Wanted tab is not asserted from those screenshots.

## Shared tags versus cross-content association

Implemented: one persisted tag catalog shared by products/wanted items and forum guides; saved per-item tag associations; tag editing/clearing and separate tag-filtered lists. The tags are backed by stored shared IDs rather than decorative text alone.

Still pending (B04): a guide detail showing related products/resources, a product detail showing related guides, actionable cross-module navigation, and defined matching/ranking/empty/deleted-content behavior. Equal-looking tags on the home page do not establish a working guide-to-product discovery flow. Displayed tag chips are currently plain spans, not cross-module links.

The current status must therefore be described as **shared tagging and filtering implemented; guide-to-product discovery still pending**, not full completion of the SRS association feature. This distinction was already listed under Boundaries in `docs/BETA_SPRINT2_TAGS.md`.

## Campus decision

The user suggested deleting the campus option. No deletion has been performed because this message first requested recording and next-sprint remediation. Market-only campus filtering currently works on location text; guides have no campus field/filter. Decide between an explicit market-only scope, adding guide campuses if required, or simplifying the selector after checking the classroom SRS. Keep stored item locations intact.

## Screenshot index

1. [Post editor with a selected shared tag](images/01-post-editor.png).
2. [Published post and comment](images/02-published-post-comments.png).
3. [Right-hand portion of category row](images/03-category-row-right.png).
4. [Left-hand portion of category row](images/04-category-row-left.png).
5. [Home showing common tag names on different content types](images/05-home-shared-tags.png).

These screenshots record user-observed states; they are not presented as new automated test passes or proof of unobserved restart behavior. No new developer/assignee attribution or work hours are inferred.
