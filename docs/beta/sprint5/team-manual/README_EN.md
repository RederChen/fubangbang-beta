# Sprint 5 — Team Manual Acceptance

Date: December 10, 2026. The team supplied ten original screenshots and explicitly confirmed that the remaining focused checks were already completed. Core local manual acceptance is recorded as complete. This is internal team testing, not an independent target-user survey.

The original screenshots visibly cover the pending queue, upheld item review with hiding, dismissed guide review with continued public access, private result notifications, restoration and market visibility. Report #1 concerns the item; report #2 concerns the guide. The reviewer is guanli and the reporter shown in the review records is chen.

Permission isolation, reporter access to processing explanations and stop/restart persistence are additionally team-confirmed. The images do not independently demonstrate those checks or show the restoration audit section. Earlier isolated automated tests remain separate evidence; their counts have not been increased.

| Original screenshot | Visible evidence |
| --- | --- |
| [01-admin-pending-queue.png](01-admin-pending-queue.png) | Administrator queue containing item report #1 and guide report #2. |
| [02-item-review-form.png](02-item-review-form.png) | Upheld decision selected, hide checked, explanation entered; before submission. |
| [03-item-upheld-hidden.png](03-item-upheld-hidden.png) | Saved item report #1: upheld, reviewer guanli, original content hidden. |
| [04-guide-dismiss-form.png](04-guide-dismiss-form.png) | Guide dismissal and explanation entered; before submission. |
| [05-guide-dismissed-visible.png](05-guide-dismissed-visible.png) | Saved guide report #2: dismissed; original guide normally displayed. |
| [06-reporter-notifications.png](06-reporter-notifications.png) | Reporter notification center contains both review-result notifications. |
| [07-market-after-hide.png](07-market-after-hide.png) | Market shows zero items after hiding, with all-campus/all-tag/all-category controls selected. |
| [08-guide-remains-public.png](08-guide-remains-public.png) | Dismissed guide remains in the public forum list. |
| [09-item-restored.png](09-item-restored.png) | Restoration confirmation and normally displayed content; original upheld decision retained. |
| [10-market-after-restore.png](10-market-after-restore.png) | Restored item reappears in the market list. |

Original PNG bytes are preserved. [Structured acceptance and image hashes](ACCEPTANCE_EN.json). Public deployment, final integration, genuine user research and course documentation remain later release/acceptance work. No actual member commit or additional testing by a named teammate is implied by preparing these materials.
