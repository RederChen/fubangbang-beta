# Beta Sprint 3 — Technical Acceptance Report

## Scope and responsibilities

This increment delivers B04 related guide/resource discovery and corrects the two usability findings deferred from Sprint 2. It is developed on `beta-sprint3` from Sprint 2 baseline `92a88c0`.

| Work | Team responsibility |
| --- | --- |
| Related-content feature and integration | Chen Jiayuan |
| Issue #10/#11 corrective materials | Chen Haoyang |
| Test-record coordination | Chen Junjie |

Technical automation, execution and evidence preparation used Codex assistance. The records below are automated checks with disposable accounts, not an assertion of additional human trial participants or measured individual hours.

## Recorded outcomes

| Suite | Result | Evidence |
| --- | --- | --- |
| Backend regression | 226 passed, 3 PostgreSQL-only tests skipped; includes 18 new related-content cases | [Full log](checks/backend.txt) |
| Source/export/build integrity | 13 passed | [Log](checks/delivery.txt) |
| Sprint 3 real-input acceptance | 33 passed; includes one actual service restart | [Structured results](browser/RESULTS_EN.json) |
| Market category matrix | Nine categories × six viewports, included within six of the 33 acceptance records | [Matrix and outcomes](browser/RESULTS_EN.json) |
| Prior Sprint 2 behavior | 23 passed; two actual service restarts | [Regression results](regression/BROWSER_RESULTS_EN.json) |
| My Posts navigation | 12 passed, including edit-save return to My Posts | [Navigation results](navigation/NAVIGATION_RESULTS_EN.json) |
| Layout and input regression | 144 passed, including 108 route/viewport checks and real wheel/touch publication checks | [Layout results](layout/RESULTS_EN.json) |
| Type checking | Passed | [Log](checks/typecheck.txt) |
| Compiled build | Passed | [Log](checks/build.txt) |

Fresh extracted-ZIP startup, version/port-collision handling and restart checks are recorded separately in `FINAL_DELIVERY_CHECK_EN.json` and `fresh-delivery/` in the test-evidence package. The final ZIP's SHA-256 and source identity accompany that package.

## Sprint 3 steps, expectations and observations

| Case | Steps | Expected | Actual | Screenshot |
| --- | --- | --- | --- | --- |
| S3-01-guide-matches | Open a two-tag guide as a signed-out reader and scroll to related resources. | Wanted/selling matches are deduplicated and ranked; closed/unrelated items are absent. | Only the two matching available resources appeared, with the two-tag wanted post first. | [View](browser/images/S3-01-guide-matches.png) |
| S3-02-product-matches | Follow a related wanted item and scroll to its related guides. | Show the matching guide first and no unrelated guide. | Both matching guides appeared in the defined rank order. | [View](browser/images/S3-02-product-matches.png) |
| S3-03-guide-return | Use the product header return control after guide-to-product navigation. | Return to the originating guide. | The original guide was restored. | [View](browser/images/S3-03-guide-return.png) |
| S3-04-filtered-roundtrip | Combine five market filters; follow product → guide; refresh; return twice. | Restore the exact market query and matching result. | Campus/type/category/tag/keyword and the original result survived cross-module navigation and refresh. | [View](browser/images/S3-04-filtered-roundtrip.png) |
| S3-05-forum-roundtrip | Start from a filtered forum and follow guide → selling item → back twice. | Retain forum keyword/category/tag filters. | The original forum URL was restored exactly. | [View](browser/images/S3-05-forum-roundtrip.png) |
| S3-06-untagged | Open a legacy-style untagged guide. | A useful empty message appears without invented recommendations. | No related card appeared; the empty message explained the missing tags. | [View](browser/images/S3-06-untagged.png) |
| S3-07-no-match | Open a tagged guide with no matching resources. | Show the no-match state and preserve the guide. | The guide remained readable with an explicit no-match message. | [View](browser/images/S3-07-no-match.png) |
| S3-08-retry | Fail only the related-content request; keep the main detail visible; retry with a real click. | An independent error and retry recover the cards. | The product remained readable and retry recovered both guides. | [View](browser/images/S3-08-retry.png) |
| S3-09-categories-mobile-320 | Select every category using real wheel input and coordinate mouse clicks (touch taps at 320px). | All categories are discoverable, selectable and change the actual result list. | {"viewport": {"name": "mobile-320", "width": 320, "height": 568}, "categories_checked": 9, "touch_taps": true, "no_horizontal_category_overflow": true} | [View](browser/images/S3-09-categories-mobile-320.png) |
| S3-10-related-mobile-320 | Scroll and physically follow related cards in both directions. | Cards remain within the phone frame and can be physically activated. | {"viewport": {"name": "mobile-320", "width": 320, "height": 568}, "cross_module_clicks": 2, "contained": true} | [View](browser/images/S3-10-related-mobile-320.png) |
| S3-09-categories-mobile-390 | Select every category using real wheel input and coordinate mouse clicks (touch taps at 320px). | All categories are discoverable, selectable and change the actual result list. | {"viewport": {"name": "mobile-390", "width": 390, "height": 844}, "categories_checked": 9, "touch_taps": false, "no_horizontal_category_overflow": true} | [View](browser/images/S3-09-categories-mobile-390.png) |
| S3-10-related-mobile-390 | Scroll and physically follow related cards in both directions. | Cards remain within the phone frame and can be physically activated. | {"viewport": {"name": "mobile-390", "width": 390, "height": 844}, "cross_module_clicks": 2, "contained": true} | [View](browser/images/S3-10-related-mobile-390.png) |
| S3-09-categories-mobile-440 | Select every category using real wheel input and coordinate mouse clicks (touch taps at 320px). | All categories are discoverable, selectable and change the actual result list. | {"viewport": {"name": "mobile-440", "width": 440, "height": 956}, "categories_checked": 9, "touch_taps": false, "no_horizontal_category_overflow": true} | [View](browser/images/S3-09-categories-mobile-440.png) |
| S3-10-related-mobile-440 | Scroll and physically follow related cards in both directions. | Cards remain within the phone frame and can be physically activated. | {"viewport": {"name": "mobile-440", "width": 440, "height": 956}, "cross_module_clicks": 2, "contained": true} | [View](browser/images/S3-10-related-mobile-440.png) |
| S3-09-categories-short-height | Select every category using real wheel input and coordinate mouse clicks (touch taps at 320px). | All categories are discoverable, selectable and change the actual result list. | {"viewport": {"name": "short-height", "width": 390, "height": 420}, "categories_checked": 9, "touch_taps": false, "no_horizontal_category_overflow": true} | [View](browser/images/S3-09-categories-short-height.png) |
| S3-10-related-short-height | Scroll and physically follow related cards in both directions. | Cards remain within the phone frame and can be physically activated. | {"viewport": {"name": "short-height", "width": 390, "height": 420}, "cross_module_clicks": 2, "contained": true} | [View](browser/images/S3-10-related-short-height.png) |
| S3-09-categories-desktop | Select every category using real wheel input and coordinate mouse clicks (touch taps at 320px). | All categories are discoverable, selectable and change the actual result list. | {"viewport": {"name": "desktop", "width": 1280, "height": 900}, "categories_checked": 9, "touch_taps": false, "no_horizontal_category_overflow": true} | [View](browser/images/S3-09-categories-desktop.png) |
| S3-10-related-desktop | Scroll and physically follow related cards in both directions. | Cards remain within the phone frame and can be physically activated. | {"viewport": {"name": "desktop", "width": 1280, "height": 900}, "cross_module_clicks": 2, "contained": true} | [View](browser/images/S3-10-related-desktop.png) |
| S3-09-categories-landscape | Select every category using real wheel input and coordinate mouse clicks (touch taps at 320px). | All categories are discoverable, selectable and change the actual result list. | {"viewport": {"name": "landscape", "width": 844, "height": 390}, "categories_checked": 9, "touch_taps": false, "no_horizontal_category_overflow": true} | [View](browser/images/S3-09-categories-landscape.png) |
| S3-10-related-landscape | Scroll and physically follow related cards in both directions. | Cards remain within the phone frame and can be physically activated. | {"viewport": {"name": "landscape", "width": 844, "height": 390}, "cross_module_clicks": 2, "contained": true} | [View](browser/images/S3-10-related-landscape.png) |
| S3-19-keyboard-categories | Tab through category buttons and activate each with Space. | Native keyboard navigation selects the intended category. | All eight non-default categories were keyboard selectable. | [View](browser/images/S3-19-keyboard-categories.png) |
| S3-11-guide-tag-edit | Edit a guide through the UI, clear its tags and select Computer, then save. | The related cards update to Computer resources only. | The saved guide showed the Computer item and removed the old math matches. | [View](browser/images/S3-11-guide-tag-edit.png) |
| S3-12-editor-cancel-context | Enter a related product editor; cancel; use the detail return action. | Cancellation retains the originating guide context. | Cancel returned to the product, and its return action restored the guide. | [View](browser/images/S3-12-editor-cancel-context.png) |
| S3-20-product-tag-edit | Edit the wanted item through its form, change its shared tag to Computer and save. | The product detail shows only currently matched Computer guides. | The saved product removed math recommendations and displayed the Computer guide. | [View](browser/images/S3-20-product-tag-edit.png) |
| S3-13-status-offline | Change the wanted item to OFFLINE and reload its related guide. | Closed wanted items disappear; reopening restores the match. | {"wanted_in_related": false, "status": "OFFLINE"} | [View](browser/images/S3-13-status-offline.png) |
| S3-13-status-available | Change the wanted item to AVAILABLE and reload its related guide. | Closed wanted items disappear; reopening restores the match. | {"wanted_in_related": true, "status": "AVAILABLE"} | [View](browser/images/S3-13-status-available.png) |
| S3-14-guide-delete | Delete a matched guide and refresh the product detail. | The deleted guide is absent from recommendations. | Only the surviving guide remained. | [View](browser/images/S3-14-guide-delete.png) |
| S3-15-product-delete | Delete a matched selling item and refresh the guide. | The deleted resource is absent. | Only the available wanted item remained. | [View](browser/images/S3-15-product-delete.png) |
| S3-16-restart | Stop and restart the isolated service, then reload the guide. | Stored tags, relations and the account persist. | The same guide/wanted match and user account survived the real service restart. | [View](browser/images/S3-16-restart.png) |
| S3-17-campus-scope | Select a transaction campus, then browse the forum. | The selector is explicitly market-only and guides remain shared. | Market labeling and the forum scope explanation matched the implemented behavior. | [View](browser/images/S3-17-campus-scope.png) |
| S3-18-invalid-return | Open a detail with an external-looking return query; use Back. | Fall back to the local market without leaving the app. | The return action stayed inside the application. | [View](browser/images/S3-18-invalid-return.png) |
| S3-21-long-guide-cards | At 320px, open a guide with seven long-title matches and wheel to the last returned card. | Show the six-card limit, wrap long text and keep the last card reachable. | Six unique related resources fit the narrow frame; the final card was physically reachable. | [View](browser/images/S3-21-long-guide-cards.png) |
| S3-22-long-product-cards | Follow a long-title related product and wheel through its six long guide cards. | The inner detail scroller keeps every card reachable without horizontal overflow. | The final long guide card remained within the frame and could be reached with a real wheel. | [View](browser/images/S3-22-long-product-cards.png) |

## Focused screenshot index

1. [Guide shows related available resources](browser/images/S3-01-guide-matches.png).
2. [Wanted detail shows related guides](browser/images/S3-02-product-matches.png).
3. [All categories selectable at 320px with touch taps](browser/images/S3-09-categories-mobile-320.png).
4. [Transaction-campus scope and university-shared forum](browser/images/S3-17-campus-scope.png).
5. [Guide tag editing updates related resources](browser/images/S3-11-guide-tag-edit.png).
6. [Product tag editing updates related guides](browser/images/S3-20-product-tag-edit.png).
7. [Long related cards at 320px](browser/images/S3-22-long-product-cards.png).

## Review notes

- Recommendations depend on persisted tag IDs, not matching display strings. Ranking and unavailable/deleted-content behavior are also covered by backend assertions.
- Physical coordinate clicks, native keyboard actions, wheel input and 320px touch taps exercise actual reachable controls. No `scrollIntoView` or DOM scroll writes are used in the Sprint 3 suite. The earlier layout suite separately verifies a real touch swipe in the editor.
- Profiles: 320×568, 390×844, 440×956, 390×420, 1280×900 scaled desktop and 844×390 scaled landscape. A short viewport simulates limited available height; it does not establish coverage of every physical phone keyboard or browser.
- The source-navigation regression was updated to allow the new context-bearing editor URL and additionally assert that owner edit/save returns to My Posts.

## Remaining scope

This is local technical acceptance. Human tryout, main-branch integration, PostgreSQL-specific execution, public deployment and B05 reporting remain separate work. Issues #10/#11/#12 remain open pending integration review.

## Final extracted-package verification

The runnable ZIP from source commit `c415eee` passed all six fresh browser cases through `START_BETA_SPRINT3.bat`, first-time dependency installation, deliberately occupied-port fallback, exact compiled-version identification and one actual service restart. The published post and related-content associations survived restart.

- [Final delivery result and source/archive identity](../sprint3-delivery/FINAL_DELIVERY_CHECK_EN.json).
- [Fresh browser steps, expected/actual outcomes and screenshots](../sprint3-delivery/ui/RESULTS_EN.json).
- [Windows launcher log](../sprint3-delivery/STARTUP_LOG_EN.txt).
- [Artifact SHA-256 checksums](../sprint3-delivery/ARTIFACTS_EN.json).

Historical duplicate teammate-upload folders remain in Git but are excluded from the runnable export to avoid excessive Windows extraction paths. A dedicated integrity regression and complete native extraction verify this correction. Feature source is unchanged after the tested delivery commit; this section records its resulting evidence.
