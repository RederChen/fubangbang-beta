# Group 2 — Fubangbang: User Usage Survey Report

| Item | Information |
| --- | --- |
| Project | Fubangbang, Fuzhou University Campus Resource-Sharing Platform |
| Assignment | [Teamwork — Beta Sprint](https://bbs.csdn.net/topics/620628430) |
| Report date | December 12, 2026 |
| Public website | [Open Fubangbang](https://campuslink-yf90.onrender.com/) |
| Repository | [RederChen/fubangbang-beta](https://github.com/RederChen/fubangbang-beta/tree/beta-release) |
| Current application version | `beta-final-home-20261212` |

[TOC]

After the five Beta sprints, we invited fellow students to try Fubangbang and used their feedback, together with issues found during the team's public checks, to revise the release. The work covered ordinary campus use: finding an item, posting a wanted notice, sharing a campus experience and managing an account. We also checked the administrator reporting workflow on the public website.

The trial produced eight recorded feedback items. They led to forum galleries, image-order controls, account improvements and several changes to the publishing and home pages. This report brings together the trial photographs, feedback records, before-and-after examples and public acceptance screenshots.

## 1. Trial purpose and approach

Our main question was whether students could complete common tasks without having the development team explain the interface at every step. We paid particular attention to controls that appeared usable but did not work, information that was hard to find, and actions that became awkward after more content was added.

| Task area | What we examined |
| --- | --- |
| Finding resources | Browse recent items, read product or wanted details, and reach the full resource list |
| Publishing | Select several images, remove an image, choose a cover, save a draft and edit content |
| Campus sharing | Read forum posts, publish several pictures and arrange their order |
| Account use | Change an avatar, save profile information and use the password-change form |
| Reporting | Submit a report, review it with a separate administrator account and receive the result |

We used task-based trials, observation and feedback relayed by the participating students. The public trial shown here used computer browsers displaying the platform's mobile-sized interface. We also kept separate technical checks at different viewport sizes.

## 2. Actual user trial photographs

The following four photographs show students using the platform. They record browsing, wanted-detail inspection and use of the revised home page.

![Trial1](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/trial-01.jpg)

*Figure 1. A student tries the platform through a computer browser.*

![Trial2](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/trial-02.jpg)

*Figure 2. A student opens a wanted notice and examines its detail page.*

![Trial3](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/trial-03.jpg)

*Figure 3. A student browses the revised home page with two-column item cards.*

![Trial4](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/trial-04.jpg)

*Figure 4. A further trial scene showing the recent-item area and the lower home-page content.*

## 3. Feedback collected and changes made

We consolidated the feedback into the eight items below. The records span successive trials: some suggestions concern the earlier release, while the last two were discovered during public testing.

| ID | Problem or suggestion | Change made |
| --- | --- | --- |
| UF-01 | A single forum cover could not show several pages of notes, activity photos or other campus-sharing material | Added up to six images per post, draft and edit retention, image counts and gallery browsing |
| UF-02 | Once images were uploaded, adjusting the middle of the sequence was difficult | Added numbering, Move earlier, Move later and a cover shortcut; saved content retains the chosen sequence |
| UF-03 | The scan icon led only to an unsupported-feature message | Removed the unused entry and retained keyword search |
| UF-04 | Some fixed interface wording and separators felt unnatural | Revised the fixed wording and standardized presentation without changing users' posts |
| UF-05 | The profile page did not allow avatar replacement | Added image selection, preview, save and reset to the default avatar |
| UF-06 | Users could not change their own passwords | Added current-password verification, new-password confirmation and sign-in with the updated password |
| UF-07 | The image editor had both Add and Select images; the delete icon covered too much of a thumbnail | Kept one Add images control and reduced the visible delete indicator while retaining a usable click area |
| UF-08 | Recent items extended beyond the home-page edge, making the desktop browsing action unclear | Replaced the hidden horizontal scroller with a two-column grid; the latest six entries appear on the home page and View more opens the full list |

These changes are implemented in the release branch. The supporting records distinguish the original feedback, the implementation and the technical recheck. They do not treat an automated test as a new response from the original trial user.

[Feedback records and origins](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/README.md)

## 4. Before-and-after examples

### 4.1 Forum posts can contain a sequence of pictures

Students pointed out that one cover and a block of text were insufficient for campus notes and activity sharing. The earlier editor accepted a single cover. The revised editor accepts up to six images, and the detail page lets readers browse the saved gallery.

![Forum Before](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/sprint5/layout/images/phone-editor.png)

*Figure 5. The earlier forum editor provided one cover image.*

![Forum After](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/forum-gallery/browser/images/FG03-published-gallery.png)

*Figure 6. A technical recheck shows a published multi-image forum post and its gallery counter.*

Multi-image support then exposed a second problem: the upload order was hard to change. We added adjacent movement buttons instead of requiring users to delete and upload pictures again. Images are numbered, the first image becomes the cover, and saving a draft or post retains the current order.

![Order After](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/forum-image-order/images/FG00-adjacent-order.png)

*Figure 7. Numbered previews with Move earlier, Move later and cover selection.*

### 4.2 Publishing uses one clear image-selection entry

During public use, the product editor displayed two controls for the same action. The delete indicator also obscured a noticeable part of the thumbnail. We consolidated the upload entry into one Add images button and made the indicator smaller. The selection limit, cover controls, drafts and editing remain available.

![Upload Before](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/product-photo-controls/images/before-reported.png)

*Figure 8. The user-reported public screenshot shows the duplicated image-selection entries and the large delete indicator.*

![Upload After](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/product-photo-controls/images/PC02-one-photo.png)

*Figure 9. Technical recheck of the revised editor with one entry and the smaller delete indicator.*

### 4.3 Recent items can be read by scrolling down

The original row could be swiped horizontally, but it hid the scrollbar and offered no obvious ordinary-mouse navigation. The partly visible next card looked like an overflow problem. We changed the area to two columns that follow the page's vertical scroll. The home page still requests only the latest six entries.

![Home Before](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/home-products/images/before-reported.png)

*Figure 10. The user-reported screenshot shows the next card cut off at the right edge.*

![Home After](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-home-01-top.png)

*Figure 11. The user's public recheck shows the revised two-column layout.*

The follow-up screenshot also shows the lower row and the campus-sharing section, demonstrating that the page can be browsed beyond the first screen. [View lower home-page screenshot](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-home-02-lower.png)

### 4.4 Account controls and interface wording

We added avatar selection and a password-change form, removed the unsupported scanner and revised the fixed interface wording. These are small changes, but they affect ordinary use directly: users can maintain an account and see controls whose purpose is clear.

[View account and interface comparisons](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/account-and-interface/FEEDBACK_ZH.txt)

The archived avatar comparison shows an uploaded image saved successfully. The password-form screenshot shows the response to an incorrect current password; successful password changes and subsequent sign-in are supported by the separate technical results, rather than by that error screenshot.

## 5. Public website acceptance

The team confirmed that the following screenshots came from the public website. This round checked that deployed functions worked together. Restoration and the non-administrator permission cases had already been tested during Beta Sprint 5 and were not repeated for this focused public acceptance.

### 5.1 Ordinary-user pages

The supplied public screenshots show the revised home page, forum list and wanted-detail page. Users can browse actual saved entries and open their details through the deployed application.

![Forum Public](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-forum-list.png)

*Figure 12. Campus forum list in the public application.*

![Wanted Public](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-wanted-detail.png)

*Figure 13. A wanted-detail page in the public application.*

### 5.2 Administrator review and reporter feedback

The public trial used separate publisher, reporter and reviewer accounts. The administrator account was authorized once through the deployment configuration; day-to-day review then took place through normal website sign-in.

| Check | Result shown by the supplied screenshots |
| --- | --- |
| Pending queue | The reviewer reads two saved reports, covering a product and a forum post |
| Uphold and hide | The product report is upheld; the audit records the reviewer, explanation, time and transition from normal to hidden |
| Dismiss and keep | The forum report is dismissed; the saved result shows the original content remains normal |
| Reporter notification | The reporter receives two messages matching the saved decisions |

![Admin Upheld](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-admin-03-upheld-history.png)

*Figure 14. Saved product-moderation history records the upheld report and hiding action.*

![Admin Dismissed](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-admin-05-dismissed-result.png)

*Figure 15. Saved dismissal result and the original forum content remaining normal.*

![Admin Notice](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-admin-06-notifications.png)

*Figure 16. The reporter's message center receives both outcomes.*

The content and explanations in this workflow were demonstration data used to exercise the decisions. The visible restoration form in Figure 14 is not a record of a completed restoration. [Public acceptance record and all six screenshots](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/PUBLIC_ACCEPTANCE_EN.json)

## 6. Rechecks supporting the revisions

We kept technical regression results alongside the user evidence so that an interface change could be checked for draft retention, editing and other existing behavior. The table summarizes the recorded checks for the relevant revisions; it does not count survey participants or combine overlapping tests into a single total.

| Revision | Recorded local technical result |
| --- | --- |
| Forum image ordering and gallery workflow | 14 browser checks passed, including draft retention, editing, gallery navigation and a backend restart |
| Avatar, product galleries and password workflows | 21 release regression checks passed, including two backend restarts |
| Product image-selection controls | 11 focused checks passed; repeated against the extracted delivery |
| Home-page item layout | 10 checks passed across 320, 390, 440, 844 and 1366-pixel viewports; repeated against the extracted delivery |

[Forum ordering](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/forum-image-order/RESULTS_EN.json) / [Release regression](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/account-and-interface/RESULTS_RELEASE_EN.json) / [Image controls](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/product-photo-controls/RESULTS_EN.json) / [Home layout](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/home-products/DELIVERY_RESULTS_EN.json)

The public version and database health were also checked after the home-page update. The current public application reports `beta-final-home-20261212`.

## 7. Findings and conclusion

Three findings shaped the final revisions. First, campus sharing needs several pictures and a clear way to arrange them. Second, basic account maintenance and unambiguous publishing controls matter as much as adding another feature. Third, adding more real content reveals layout problems that are easy to miss on an almost-empty page.

The trial provided eight concrete feedback items, and each has an implemented response. The supplied public screenshots show the revised browsing pages and a completed review-to-notification workflow. They support moving this version into final documentation and demonstration preparation.

This was a qualitative campus trial. It helped us identify specific obstacles and check how the revised pages behaved in use. Broader and longer-term use will provide further feedback. We will keep the release stable for the final demonstration and continue recording any further issues found in actual use.
