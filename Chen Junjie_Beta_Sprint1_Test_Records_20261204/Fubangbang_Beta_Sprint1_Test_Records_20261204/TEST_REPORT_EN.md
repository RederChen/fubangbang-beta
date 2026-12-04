# Fubangbang Beta Sprint 1 — Technical Test Evidence

This report records technical acceptance of the wanted-information increment and its two follow-up corrections. It connects test steps, expected results, actual outcomes, screenshots and code submissions. Date: **4 December 2026 (Asia/Shanghai)**.

The navigation fix adds an explicit return control. Forum entry preserves the originating filters/page; Profile entry returns to Profile; direct entry and invalid origins fall back to Forum. My Posts belongs to the Forum section, so the Forum tab is selected even when entered from Profile. No spontaneous homepage redirect was observed during the corrected-path checks; the original screenshot establishes the missing control and incorrect Home highlight.

## Team responsibility

| Work | Team-reported responsible member | Evidence mapping |
| --- | --- | --- |
| Testing and test documentation | Chen Junjie | Backend/delivery logs, test cases and screenshots in this pack |
| Issue remediation and follow-up for #1–#3 | Chen Haoyang | Issue records, corrective changes for #2/#3, patches and verification links |
| Main Beta wanted-information implementation | Chen Jiayuan | Core publishing/filtering/contact/owner lifecycle increment in Issue #1 |

The responsibility mapping was supplied by Chen Jiayuan on 4 December 2026. GitHub integration uses the existing RederChen account; this mapping does not rewrite historical Git author identities. Automated execution and evidence assembly were assisted by Codex. Issue #1 is a feature enhancement; its main implementation is credited separately from issue remediation.

## Validation results

| Validation | Earlier no-image revision | Navigation correction rerun |
| --- | --- | --- |
| Backend | 183 passed; 3 PostgreSQL-only skipped | 183 passed; 3 PostgreSQL-only skipped |
| Delivery integrity and startup | 16 passed | 16 passed |
| Browser acceptance | 9/9 no-image cases passed, with screenshots | 12/12 additional navigation cases passed, with screenshots |
| Type checking / compiled build | Passed | Passed |
| Browser runtime errors | Not separately counted in this summary | 0 |

The earlier nine cases are preserved results from the earlier no-image source snapshot. They are not described as nine newly repeated cases after the navigation fix. The latest run independently repeats the backend and delivery suites and adds twelve navigation cases.

## Environment and revision identity

Windows; Python 3.12.16; Node 24.22.3; Microsoft Edge 158.0.4370.45. New navigation checks use the compiled delivery at a local address, a 440 × 956 viewport, a newly created SQLite fixture database and disposable accounts. Existing user data was not used.

- Current tested application commit: [61b457a](https://github.com/RederChen/fubangbang-beta/commit/61b457ae16011b6b19e0fb853bde70cc120f7dfe).
- Current compiled release: `release-20261204T090812786Z`.
- Current source snapshot: `9ab45d79fbea30503cfbb2ccb31a5a2e7c5185ed7c3a9e122b7d50a72622f361` (clean at build).
- Earlier nine-case source snapshot: `37b1cb39779de4cc042a02a727fc9a61764398292a1771d7872c5e233b07333c`.
- [Build manifest](navigation/BUILD_MANIFEST.json) and [machine-readable results](RESULTS_EN.json).

PostgreSQL concurrency/migration coverage was not executed: `test_activity.py:143`, `test_forum.py:111`, and `test_transaction_conflicts.py:45` were skipped. One existing Starlette TestClient deprecation warning remains. Local SQLite success does not establish PostgreSQL or public-deployment acceptance. These technical browser checks are automation/agent operated, rather than a four-person student usability trial.

## Original navigation report

![User-supplied before screenshot](navigation/images/00-user-reported-before.png)

## Earlier no-image browser acceptance — 9 passed

### NI-01 — PASS

**Steps:** Open a legacy wanted post whose stored cover is the old automatic brand URL.

**Expected:** No hero image or empty hero-sized block is rendered.

**Actual:** Legacy WANTED post 1 retained its stored brand URL but detail rendered zero hero images and zero brand images.

![NI-01 evidence](earlier-no-image/images/01-legacy-no-image-detail.jpg)

### NI-02 — PASS

**Steps:** Open Market and select the wanted filter with unpictured fixture posts.

**Expected:** Text cards display title and budget without cover areas.

**Actual:** Wanted list displayed two compact text cards, without cover areas.

![NI-02 evidence](earlier-no-image/images/02-text-only-market.jpg)

### NI-03 — PASS

**Steps:** As the owner, edit a legacy unpictured wanted post.

**Expected:** The editor shows 0/1 selected images and no brand preview.

**Actual:** Editing the legacy no-image post showed 0/1 reference images and no photo preview.

![NI-03 evidence](earlier-no-image/images/03-empty-editor.jpg)

### NI-04 — PASS

**Steps:** Upload a real PNG to the wanted editor, save and reopen the detail.

**Expected:** The real reference image is saved and displayed.

**Actual:** A real PNG was uploaded, saved as a persistent upload URL, and displayed as the wanted reference image.

![NI-04 evidence](earlier-no-image/images/04-real-reference-image.jpg)

### NI-05 — PASS

**Steps:** Remove that reference image in the editor and save.

**Expected:** Detail returns to the compact text layout without a hero block.

**Actual:** Removing the reference image and saving returned the detail to a text-only layout with no hero area.

![NI-05 evidence](earlier-no-image/images/05-after-remove-reference.jpg)

### NI-06 — PASS

**Steps:** Publish a new wanted post through the UI without selecting an image; use budget 28.

**Expected:** Creation succeeds; title/category/budget appear without an automatic image.

**Actual:** A new wanted post was published through the UI without an image; its detail opened directly with title, category and budget 楼28, without a hero area.

![NI-06 evidence](earlier-no-image/images/06-new-no-image-detail.jpg)

### NI-07 — PASS

**Steps:** Search for the new wanted title from homepage unified search.

**Expected:** The result includes the wanted title/budget and has no product thumbnail.

**Actual:** Homepage unified search found the new wanted post and displayed its title and budget without a thumbnail.

![NI-07 evidence](earlier-no-image/images/07-search-without-thumbnail.jpg)

### NI-08 — PASS

**Steps:** Open the selling control fixture that has a textbook cover.

**Expected:** The ordinary selling cover and selling layout remain visible.

**Actual:** The SELLING control retained its original textbook cover and ordinary product layout.

![NI-08 evidence](earlier-no-image/images/08-selling-cover-preserved.jpg)

### NI-09 — PASS

**Steps:** Stop and restart the backend service, then reopen the new unpictured wanted detail.

**Expected:** The saved title and budget survive and no fallback image reappears.

**Actual:** After a full backend stop/start, the new wanted post retained its title and 楼28 budget and still showed no hero area or fallback image.

![NI-09 evidence](earlier-no-image/images/09-text-only-after-restart.jpg)

## Additional navigation acceptance — 12 passed

### NAV-01 — PASS

**Steps:** Open /my-posts signed out; sign in through the UI.

**Expected:** Authentication returns to My Posts, with a forum fallback and Forum active.

**Actual:** Login returned to /my-posts; return link and active Forum tab passed.

**Observed URL:** `/my-posts`

![NAV-01 evidence](navigation/images/01-login-return-empty.png)

### NAV-02 — PASS

**Steps:** Refresh the direct-entry empty My Posts page.

**Expected:** The empty state and return control survive refresh.

**Actual:** Empty list remained on My Posts after refresh; fallback was /forum.

**Observed URL:** `/my-posts`

![NAV-02 evidence](navigation/images/02-direct-empty-refresh.png)

### NAV-03 — PASS

**Steps:** Open a filtered Forum page; select My Posts, then return.

**Expected:** Preserve the originating keyword, category and page.

**Actual:** The return link preserved all three query values; the return click restored the exact Forum URL.

**Observed URL:** `/my-posts?from=/forum?keyword=Navigation%26category=%25E5%25AD%25A6%25E4%25B9%25A0%26page=2`

![NAV-03 evidence](navigation/images/03-forum-origin.png)

### NAV-04 — PASS

**Steps:** Open Profile; select My Posts while the account has no posts.

**Expected:** Provide Return to My and keep the semantic Forum tab active.

**Actual:** Profile entry retained /profile as the return destination and Forum was active.

**Observed URL:** `/my-posts?from=/profile`

![NAV-04 evidence](navigation/images/04-profile-empty.png)

### NAV-05 — PASS

**Steps:** Try external, protocol-relative and repeated return parameters.

**Expected:** All invalid origins use the internal /forum fallback.

**Actual:** All three invalid-origin cases returned safely to /forum.

**Observed URL:** `/my-posts?from=https%3A%2F%2Fexample.com`

![NAV-05 evidence](navigation/images/05-safe-fallback.png)

### NAV-06 — PASS

**Steps:** Select Write Post from My Posts; publish through the UI.

**Expected:** A real post is saved and its detail opens.

**Actual:** The UI-created post was saved by the API and displayed on its detail page.

**Observed URL:** `/forum/1`

![NAV-06 evidence](navigation/images/06-create-preserved.png)

### NAV-07 — PASS

**Steps:** Directly open and refresh populated My Posts.

**Expected:** Keep saved posts, owner edit controls, return fallback and Forum selection.

**Actual:** The saved post and owner edit link remained visible after refresh.

**Observed URL:** `/my-posts`

![NAV-07 evidence](navigation/images/07-populated-refresh.png)

### NAV-08 — PASS

**Steps:** Enter from filtered Forum; use browser Back and Forward.

**Expected:** History restores the correct pages and return destination.

**Actual:** Back restored the exact Forum URL; Forward restored My Posts with Forum active.

**Observed URL:** `/my-posts?from=/forum?keyword=Navigation%26category=%25E5%25AD%25A6%25E4%25B9%25A0%26page=2`

![NAV-08 evidence](navigation/images/08-browser-history.png)

### NAV-09 — PASS

**Steps:** Enter populated My Posts from Profile; refresh and return.

**Expected:** Keep /profile as the destination across refresh.

**Actual:** The populated page retained Return to My after refresh and returned to Profile.

**Observed URL:** `/my-posts?from=/profile`

![NAV-09 evidence](navigation/images/09-profile-populated-refresh.png)

### NAV-10 — PASS

**Steps:** Use the My Posts owner edit link; save a changed title.

**Expected:** Owner editing continues to save successfully.

**Actual:** The edited title was saved by the backend and displayed in My Posts.

**Observed URL:** `/my-posts`

![NAV-10 evidence](navigation/images/10-owner-edit-preserved.png)

### NAV-11 — PASS

**Steps:** Create 21 owned fixtures; paginate from Profile-origin My Posts.

**Expected:** Page 2 retains the origin and returns to Profile.

**Actual:** Page 2 retained from=/profile, the owner card and Forum tab; Return to My restored Profile.

**Observed URL:** `/my-posts?from=/profile&page=2`

![NAV-11 evidence](navigation/images/11-pagination-origin.png)

### NAV-12 — PASS

**Steps:** Explicitly select Home, Market, Forum and Profile in the bottom bar.

**Expected:** Each click opens its own route and selects exactly that tab.

**Actual:** All four explicit tab destinations and their active states passed.

**Observed URL:** `/profile`

![NAV-12 evidence](navigation/images/12-bottom-tabs.png)

## Reproduction commands

```powershell
# From the backend directory (use the installed environment):
.venv/Scripts/python.exe -m pytest -rs --junitxml=../.cache/issue3/evidence/backend.xml

# From the application root:
backend/.venv/Scripts/python.exe -m pytest -q scripts/test_delivery_source.py deploy/test_start.py --junitxml=.cache/issue3/evidence/delivery.xml
npm run typecheck
npm run build:release

# Start a disposable compiled delivery with an isolated SQLite path and port.
$env:CAMPUSLINK_RELEASE_PORT='8186'
$env:CAMPUSLINK_DATABASE_URL='sqlite:///C:/absolute/disposable/navigation.db'
$env:CAMPUSLINK_UPLOAD_DIR='C:/absolute/disposable/uploads'
npm run start:delivery

# In a second terminal, after the isolated service is ready:
$env:NAV_TEST_BASE_URL='http://127.0.0.1:8186'
$env:NAV_TEST_OUTPUT='.cache/issue3'
node scripts/test_my_posts_navigation_e2e.js
```

Prepare the disposable parent directory before starting. The navigation script creates accounts and fixture posts, so use a disposable local database. `EDGE_PATH` can select another installed Edge binary. The first nine checks are preserved step-by-step browser records; the script above reproduces the twelve new navigation checks.

## Original evidence files

- [Current backend output](navigation/evidence/backend.txt)
- [Current backend JUnit XML](navigation/evidence/backend.xml)
- [Current delivery output](navigation/evidence/delivery.txt)
- [Current delivery JUnit XML](navigation/evidence/delivery.xml)
- [Current type check](navigation/evidence/typecheck.txt)
- [Current build](navigation/evidence/build.txt)
- [Navigation assertion log](navigation/evidence/navigation.txt)
- [Navigation structured cases](navigation/NAVIGATION_RESULTS_EN.json)
- [Earlier backend output](earlier-no-image/evidence/02-backend.txt)
- [Earlier delivery output](earlier-no-image/evidence/04-delivery-tests.txt)
- [Earlier nine-case original record](earlier-no-image/TEST_RECORD_EN.txt)
- [Earlier revision identity](earlier-no-image/REVISION_IDENTITY.json)
- [All steps / expectations / actual results](ALL_CASES_EN.json)
- [Code excerpts and full patches](https://github.com/RederChen/fubangbang-beta/blob/main/docs/beta/sprint1-proof/CODE_CHANGES_EN.md)

## Acceptance conclusion

The wanted workflow and no-image correction retain their recorded acceptance evidence. The new navigation implementation passed all twelve targeted cases and the repeated backend/delivery suites. Issues #1, #2 and #3 have linked implementation commits and verification evidence. Search-layout refinement, campus browsing, remaining SRS features, and real team/user-study materials remain outside this technical acceptance.
