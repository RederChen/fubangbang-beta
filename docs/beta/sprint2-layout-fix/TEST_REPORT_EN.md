# Beta Sprint 2 - Layout Defect Verification

Date: December 6, 2026. Issue: [#9](https://github.com/RederChen/fubangbang-beta/issues/9). Source: [bc4f564](https://github.com/RederChen/fubangbang-beta/commit/bc4f564b44c4cd41c885889f9c6ef5316778729a). Branch: `beta-sprint2`; integration into main is pending review.

## Discovery and responsibility

The Testing Group supplied the original manual discovery. The team identified Chen Junjie as responsible for code-test reproduction/verification and Chen Haoyang as responsible for Issue remediation. Git retains the actual authenticated committer. Technical execution and evidence assembly were assisted by Codex; automated screenshots do not represent additional human participants or a satisfaction study.

Original user screenshots: [Unreachable editor](reported/user-post-editor.png), [Native tag dropdown](reported/user-tag-dropdown.png). These images were copied unchanged.

## Defect and correction

The previous build disabled subpage overflow even for pages without inner scrollers. Real-wheel reproduction found 1,237px of editor content inside a 911px viewport, scrollTop unchanged at zero, and the publish button below the phone frame. A long post detail also failed to scroll (4,696px of content). See [baseline measurements](before/REPRODUCTION_EN.json) and [baseline screenshot](before/post-editor.png).

Earlier automated element clicks could scroll a target into view automatically. The previous 23-case acceptance did not prove real-wheel usability. This revision adds actual wheel, hit-tested coordinate clicks and touch events. The earlier results are not treated as proof that this defect was absent.

Corrections:

- Restore the outer subpage scroll fallback for naturally sized details.
- Give the post editor a bounded inner scroll area and a compact textarea. Draft/publish/save controls remain in a fixed bottom action bar; errors and upload state stay visible. Saving/uploading disables duplicate actions.
- Replace native tag and campus dropdowns with contained two-column panels, 44px minimum option height, internal option scrolling, Escape dismissal and focus restoration.
- Allow home entry text to wrap at narrow widths. A 320px route sweep identified this additional overflow during this work.
- Wrap long contact email addresses inside dialogs and explicitly enable vertical dialog scrolling. [Observed overflow](before/contact-email-overflow.png) was found during the additional narrow-screen checks.

## Actual results

| Check | Actual result | Evidence |
| --- | --- | --- |
| New layout/input acceptance | 144 passed; zero runtime errors | [Case records](layout/RESULTS_EN.json), [log](checks/layout.txt) |
| Route coverage | 18 routes x 6 profiles = 108 route checks, included in the 144 | [Dimensions and wheel positions](layout/RESULTS_EN.json) |
| Existing Sprint 2 functionality | 23 passed; two service restarts | [Cases](regression/BROWSER_RESULTS_EN.json), [log](checks/sprint2.txt) |
| My Posts navigation | 12 passed | [Cases](navigation/NAVIGATION_RESULTS_EN.json) |
| Backend | 208 passed; 3 PostgreSQL-only skipped | [Log](checks/backend.txt), [JUnit](checks/backend.xml) |
| Delivery/startup | 16 passed | [Log](checks/delivery.txt), [JUnit](checks/delivery.xml) |
| Type checking and frontend build | Passed | [Type check](checks/typecheck.txt), [build](checks/build.txt) |

Profiles: 1280x900 scaled desktop; 390x844 phone; 320x568 small phone; 844x390 scaled landscape desktop; 440x956 standard frame; 390x420 short available viewport. The short viewport is a layout simulation, not proof of every physical mobile keyboard/browser combination. A Chromium touch-event swipe verifies the editor's touch scroll path.

Routes: Home, Market, Forum, Profile, product detail, new/edit post, long post detail, new/edit product, My Posts, My Products, Favorites, Transactions, Settings, Notifications, Login and Register. Fixtures include 24 owned products, 24 saved favorites/transactions, 24 post comments and enough posts for long lists. Dialog checks cover seller contact and reservation at narrow/short sizes. Genuine publish/edit/draft persistence and URL filter changes are checked alongside geometry.

## Screenshot index

Screenshots below were captured by technical browser automation. Route-sweep rows without screenshots retain measured dimensions and actual wheel positions in the JSON case record.

| Case | Steps | Expected | Actual | Screenshot |
| --- | --- | --- | --- | --- |
| desktop-scaled-editor | Fill title/body; use a real wheel to reach tags and optional cover; hit-test the fixed publish button. | The body scrolls and publish remains reachable. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/desktop-scaled-editor.png) |
| desktop-scaled-published | Physically click publish and read the saved post from the API. | A real post is persisted and its detail is opened. | Publication succeeded; title and content were retained. | [View](layout/images/desktop-scaled-published.png) |
| desktop-scaled-long-detail | Open a 150-line post with 24 saved comments; wheel to the end. | The detail scrolls to its last loaded comment and pagination. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/desktop-scaled-long-detail.png) |
| desktop-scaled-tag-panel | Open the tag selector and inspect its two-column panel inside the phone. | All option buttons have suitable dimensions, fit text and stay in the frame. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/desktop-scaled-tag-panel.png) |
| desktop-scaled-filters | Select a tag and campus; reopen and dismiss with Escape. | Both URL filters update; dismissal restores focus. | Tag/campus selection and keyboard dismissal passed. | [View](layout/images/desktop-scaled-filters.png) |
| phone-editor | Fill title/body; use a real wheel to reach tags and optional cover; hit-test the fixed publish button. | The body scrolls and publish remains reachable. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/phone-editor.png) |
| phone-published | Physically click publish and read the saved post from the API. | A real post is persisted and its detail is opened. | Publication succeeded; title and content were retained. | [View](layout/images/phone-published.png) |
| phone-long-detail | Open a 150-line post with 24 saved comments; wheel to the end. | The detail scrolls to its last loaded comment and pagination. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/phone-long-detail.png) |
| phone-tag-panel | Open the tag selector and inspect its two-column panel inside the phone. | All option buttons have suitable dimensions, fit text and stay in the frame. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/phone-tag-panel.png) |
| phone-filters | Select a tag and campus; reopen and dismiss with Escape. | Both URL filters update; dismissal restores focus. | Tag/campus selection and keyboard dismissal passed. | [View](layout/images/phone-filters.png) |
| small-phone-editor | Fill title/body; use a real wheel to reach tags and optional cover; hit-test the fixed publish button. | The body scrolls and publish remains reachable. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/small-phone-editor.png) |
| small-phone-published | Physically click publish and read the saved post from the API. | A real post is persisted and its detail is opened. | Publication succeeded; title and content were retained. | [View](layout/images/small-phone-published.png) |
| small-phone-long-detail | Open a 150-line post with 24 saved comments; wheel to the end. | The detail scrolls to its last loaded comment and pagination. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/small-phone-long-detail.png) |
| small-phone-tag-panel | Open the tag selector and inspect its two-column panel inside the phone. | All option buttons have suitable dimensions, fit text and stay in the frame. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/small-phone-tag-panel.png) |
| small-phone-filters | Select a tag and campus; reopen and dismiss with Escape. | Both URL filters update; dismissal restores focus. | Tag/campus selection and keyboard dismissal passed. | [View](layout/images/small-phone-filters.png) |
| landscape-editor | Fill title/body; use a real wheel to reach tags and optional cover; hit-test the fixed publish button. | The body scrolls and publish remains reachable. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/landscape-editor.png) |
| landscape-published | Physically click publish and read the saved post from the API. | A real post is persisted and its detail is opened. | Publication succeeded; title and content were retained. | [View](layout/images/landscape-published.png) |
| landscape-long-detail | Open a 150-line post with 24 saved comments; wheel to the end. | The detail scrolls to its last loaded comment and pagination. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/landscape-long-detail.png) |
| landscape-tag-panel | Open the tag selector and inspect its two-column panel inside the phone. | All option buttons have suitable dimensions, fit text and stay in the frame. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/landscape-tag-panel.png) |
| landscape-filters | Select a tag and campus; reopen and dismiss with Escape. | Both URL filters update; dismissal restores focus. | Tag/campus selection and keyboard dismissal passed. | [View](layout/images/landscape-filters.png) |
| standard-editor | Fill title/body; use a real wheel to reach tags and optional cover; hit-test the fixed publish button. | The body scrolls and publish remains reachable. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/standard-editor.png) |
| standard-published | Physically click publish and read the saved post from the API. | A real post is persisted and its detail is opened. | Publication succeeded; title and content were retained. | [View](layout/images/standard-published.png) |
| standard-long-detail | Open a 150-line post with 24 saved comments; wheel to the end. | The detail scrolls to its last loaded comment and pagination. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/standard-long-detail.png) |
| standard-tag-panel | Open the tag selector and inspect its two-column panel inside the phone. | All option buttons have suitable dimensions, fit text and stay in the frame. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/standard-tag-panel.png) |
| standard-filters | Select a tag and campus; reopen and dismiss with Escape. | Both URL filters update; dismissal restores focus. | Tag/campus selection and keyboard dismissal passed. | [View](layout/images/standard-filters.png) |
| short-height-editor | Fill title/body; use a real wheel to reach tags and optional cover; hit-test the fixed publish button. | The body scrolls and publish remains reachable. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/short-height-editor.png) |
| short-height-published | Physically click publish and read the saved post from the API. | A real post is persisted and its detail is opened. | Publication succeeded; title and content were retained. | [View](layout/images/short-height-published.png) |
| short-height-long-detail | Open a 150-line post with 24 saved comments; wheel to the end. | The detail scrolls to its last loaded comment and pagination. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/short-height-long-detail.png) |
| short-height-tag-panel | Open the tag selector and inspect its two-column panel inside the phone. | All option buttons have suitable dimensions, fit text and stay in the frame. | PASS; measured values are in RESULTS_EN.json. | [View](layout/images/short-height-tag-panel.png) |
| short-height-panel-scroll | Use a real wheel to reveal the final tag option on the short screen. | The options scroll inside the contained panel. | The final option is reachable without moving the panel out of frame. | [View](layout/images/short-height-panel-scroll.png) |
| short-height-filters | Select a tag and campus; reopen and dismiss with Escape. | Both URL filters update; dismissal restores focus. | Tag/campus selection and keyboard dismissal passed. | [View](layout/images/short-height-filters.png) |
| edit-persistence | Open the existing long guide, change its title and physically click Save. | Editing persists without losing its long content or tags. | The saved title changed and the long content remained. | [View](layout/images/edit-persistence.png) |
| draft-recovery | Physically save a draft and reload the editor. | The draft and reachable footer survive reload. | Draft restored; the feedback banner did not displace the footer. | [View](layout/images/draft-recovery.png) |
| dialogs-320x568 | Open seller contact and reservation dialogs; scroll the dialog if necessary. | Both dialogs fit the viewport and the reservation action is reachable. | Dialog fit and bottom-action hit tests passed. | [View](layout/images/dialogs-320x568.png) |
| dialogs-390x420 | Open seller contact and reservation dialogs; scroll the dialog if necessary. | Both dialogs fit the viewport and the reservation action is reachable. | Dialog fit and bottom-action hit tests passed. | [View](layout/images/dialogs-390x420.png) |
| touch-editor | Swipe upward on the editor with a Chromium touch gesture. | The form scrolls while its bottom action stays visible. | Touch scrolling advanced the form without moving its footer. | [View](layout/images/touch-editor.png) |

## Limits and reproduction

Checks used fresh disposable accounts, isolated SQLite and headless Microsoft Edge on Windows. Existing user data was not used. PostgreSQL-only checks remain skipped. The recorded Starlette TestClient warning is unchanged. This verifies the listed routes/viewports and local delivery, not every device or a public deployment.

For development reproduction, build the test site with `node node_modules/vite/bin/vite.js build --outDir .cache/sprint2-site`, then run `node scripts/test_layout_e2e.js`. The historical baseline script requires the earlier compiled release identified in its archived measurements. For normal use, run `START_BETA_SPRINT2.bat` from the complete runnable ZIP. Fresh extracted-package startup evidence is included in the test-records ZIP.
