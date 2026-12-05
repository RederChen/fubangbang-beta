# Beta Sprint 2 — Technical Acceptance Report

Prepared on December 5, 2026. This report covers shared tags, campus filtering and compact search, with regression of the earlier wanted and My Posts workflows.

## Revision and scope

- Application source: [14781c1](https://github.com/RederChen/fubangbang-beta/commit/14781c1cdd7f895820888c21a39cee01ca86e7bc).
- Integration branch: `beta-sprint2`; merging into `main` and public deployment are separate actions.
- [API, upgrade and operation contract](../../BETA_SPRINT2_TAGS.md).
- [Issue and source index](ISSUES_EN.md): #5 shared tags, #6 campus filtering, #7 search.
- Automated execution/browser operation/evidence assembly were assisted by Codex. No human-trial participation, personal work hours or satisfaction scores are inferred from these runs.

## Recorded results

| Check | Actual result | Original evidence |
| --- | --- | --- |
| Backend regression | 208 passed; 3 PostgreSQL-only skipped; 25 new Sprint 2 cases | [Log](evidence/backend.txt), [JUnit](evidence/backend.xml) |
| Delivery integrity/startup checks | 16 passed | [Log](evidence/delivery.txt), [JUnit](evidence/delivery.xml) |
| Sprint 2 real-browser acceptance | 23/23 passed; two actual service restarts; zero runtime errors | [Output](evidence/browser.txt), [Case results](BROWSER_RESULTS_EN.json) |
| Repeated My Posts browser regression | 12/12 passed; zero runtime errors | [Output](evidence/navigation.txt), [Case results](navigation/NAVIGATION_RESULTS_EN.json) |
| Vue/TypeScript checking | Passed | [Result](evidence/typecheck.txt) |
| Compiled frontend | Passed | [Build output](evidence/build.txt) |

Backend cases cover tag limits/unknown IDs/invalid types, atomic writes, owner-only editing, clearing and omission behavior, shared IDs, filtered totals/pagination, campus combinations, ambiguous legacy locations, additive upgrade, restart and backup fingerprints for composite keys.

## Environment and method

Windows, Python 3.12.16, Node.js 24, Microsoft Edge, compiled Vue application and isolated SQLite. The focused run uses a fresh `.cache/sprint2-e2e-*` database and disposable accounts, with separate uploads. The navigation regression uses its own isolated database. The user's existing database and uploaded images were not used.

The script starts a local backend serving the compiled site, performs real browser interactions, checks API persistence, stops/restarts the backend twice and writes screenshots. Services are stopped when the scripts finish. Execution timestamps and observed local paths are retained in the JSON records.

Three PostgreSQL-only tests remain skipped. An existing Starlette TestClient deprecation warning is recorded in the backend log. No PostgreSQL/public-service acceptance or human usability study is claimed.

## Sprint 2 browser cases

### S2-01 — PASS

**Steps:** Open wanted publication and select three shared tags.

**Expected:** Three choices are selected; additional choices are disabled.

**Actual:** The picker loaded ten persisted tags and enforced the three-tag limit.

![S2-01 actual application screenshot](images/s2-01.png)

### S2-02 — PASS

**Steps:** Publish an unpictured wanted post with two tags.

**Expected:** Save tags and show a compact detail without a hero.

**Actual:** The new wanted post saved both shared tags and retained the no-image layout.

![S2-02 actual application screenshot](images/s2-02.png)

### S2-03 — PASS

**Steps:** Refresh the tagged wanted detail.

**Expected:** Both saved labels remain visible.

**Actual:** Tags survived detail refresh and were retrieved from the API.

![S2-03 actual application screenshot](images/s2-03.png)

### S2-04 — PASS

**Steps:** Edit wanted tags, remove English and add postgraduate study.

**Expected:** Removed tag disappears; replacement persists.

**Actual:** The saved detail and API returned the edited tag set.

![S2-04 actual application screenshot](images/s2-04.png)

### S2-05 — PASS

**Steps:** Clear every tag and save the wanted post.

**Expected:** An empty tag selection is valid and durable.

**Actual:** All tag associations were cleared without deleting the post.

![S2-05 actual application screenshot](images/s2-05.png)

### S2-06 — PASS

**Steps:** Publish a selling post with a cover, tag and Tongpan campus.

**Expected:** The selling flow retains its image and saves the same tag vocabulary.

**Actual:** A selling post saved its uploaded cover, shared math tag and Tongpan location.

![S2-06 actual application screenshot](images/s2-06.png)

### S2-07 — PASS

**Steps:** Choose a guide tag, save a browser draft and refresh.

**Expected:** The draft restores its text and tag selection.

**Actual:** The guide draft restored the shared math tag after refresh.

![S2-07 actual application screenshot](images/s2-07.png)

### S2-08 — PASS

**Steps:** Publish the restored guide draft.

**Expected:** Guide and selling post share the same persisted math tag ID.

**Actual:** The guide saved the same tag ID used by the selling post.

![S2-08 actual application screenshot](images/s2-08.png)

### S2-09 — PASS

**Steps:** Replace a guide tag and save.

**Expected:** Guide tag editing persists the replacement.

**Actual:** The guide detail showed English and no longer retained the math association.

![S2-09 actual application screenshot](images/s2-09.png)

### S2-10 — PASS

**Steps:** Switch the market through Qishan, Tongpan and Yishan.

**Expected:** Each campus shows matching posts and excludes the other campus fixtures.

**Actual:** All three campus choices changed the actual results; unknown-location legacy content was not assigned a guessed campus.

![S2-10 actual application screenshot](images/s2-10.png)

### S2-11 — PASS

**Steps:** Switch back to All Campuses.

**Expected:** Legacy content without an explicit campus remains available.

**Actual:** The original untagged, unspecified-campus record remained visible under All Campuses.

![S2-11 actual application screenshot](images/s2-11.png)

### S2-12 — PASS

**Steps:** Combine campus, wanted type, category, keyword and shared tag.

**Expected:** Only the fixture satisfying all five filters is listed.

**Actual:** The combined filter returned exactly the Qishan wanted textbook fixture.

![S2-12 actual application screenshot](images/s2-12.png)

### S2-13 — PASS

**Steps:** Refresh filtered results, open a detail and use its return button.

**Expected:** The URL and all selected filters survive refresh and return.

**Actual:** Returning from detail restored the exact filtered market URL and result.

![S2-13 actual application screenshot](images/s2-13.png)

### S2-14 — PASS

**Steps:** Search for an absent result and clear filters.

**Expected:** A useful empty state resets all filters.

**Actual:** The empty-state action restored the unfiltered market list.

![S2-14 actual application screenshot](images/s2-14.png)

### S2-15 — PASS

**Steps:** Filter the forum by English, then by Math after editing the guide.

**Expected:** Filtering follows the current saved associations.

**Actual:** The guide appeared under its replacement English tag and disappeared from the old Math filter.

![S2-15 actual application screenshot](images/s2-15.png)

### S2-16 — PASS

**Steps:** Open search with no prior local history.

**Expected:** A compact panel focuses the input and does not fabricate search history.

**Actual:** Search opened as a 240-pixel-high panel with an empty real-history state.

![S2-16 actual application screenshot](images/s2-16.png)

### S2-17 — PASS

**Steps:** Search for a keyword shared by products and a guide.

**Expected:** The preview retrieves real product and guide results.

**Actual:** The compact preview showed the matching wanted/selling content and guide.

![S2-17 actual application screenshot](images/s2-17.png)

### S2-18 — PASS

**Steps:** Submit search, reopen it and refresh the browser.

**Expected:** A real submitted keyword persists as local history.

**Actual:** Exactly one submitted keyword was restored after refresh.

![S2-18 actual application screenshot](images/s2-18.png)

### S2-19 — PASS

**Steps:** Clear local search history and press Escape.

**Expected:** History clears and the panel closes.

**Actual:** History was removed and Escape returned to the homepage.

![S2-19 actual application screenshot](images/s2-19.png)

### S2-20 — PASS

**Steps:** Use a second account: reject owner-only editing, view contact and reserve the selling item.

**Expected:** Tag changes retain ownership checks; the selling contact/reservation flow still works.

**Actual:** Cross-account editors were blocked; authenticated contact and the pending selling reservation succeeded.

![S2-20 actual application screenshot](images/s2-20.png)

### S2-21 — PASS

**Steps:** Stop and restart the service, then sign-in state, tags and reservation are read again.

**Expected:** Catalog IDs, saved associations and existing transaction data persist.

**Actual:** The first full restart preserved shared IDs, both content associations, authentication and the pending reservation.

![S2-21 actual application screenshot](images/s2-21.png)

### S2-22 — PASS

**Steps:** Close a tagged wanted post, restart again, then reopen it.

**Expected:** The closed state survives restart and reopening retains tags.

**Actual:** The second full restart retained the closed state; owner reopening preserved the shared tag.

![S2-22 actual application screenshot](images/s2-22.png)

### S2-23 — PASS

**Steps:** Inspect market and search at 320px and 390px widths.

**Expected:** Neither page overflows horizontally; the search panel fits the viewport.

**Actual:** Both mobile widths passed horizontal-fit and search-panel bounds checks.

![S2-23 actual application screenshot](images/s2-23.png)

## Repeated My Posts regression

### NAV-01 — PASS

**Steps:** Open /my-posts signed out; sign in through the UI.

**Expected:** Authentication returns to My Posts, with a forum fallback and Forum active.

**Actual:** Login returned to /my-posts; return link and active Forum tab passed.

![NAV-01 regression screenshot](navigation/images/01-login-return-empty.png)

### NAV-02 — PASS

**Steps:** Refresh the direct-entry empty My Posts page.

**Expected:** The empty state and return control survive refresh.

**Actual:** Empty list remained on My Posts after refresh; fallback was /forum.

![NAV-02 regression screenshot](navigation/images/02-direct-empty-refresh.png)

### NAV-03 — PASS

**Steps:** Open a filtered Forum page; select My Posts, then return.

**Expected:** Preserve the originating keyword, category and page.

**Actual:** The return link preserved all three query values; the return click restored the exact Forum URL.

![NAV-03 regression screenshot](navigation/images/03-forum-origin.png)

### NAV-04 — PASS

**Steps:** Open Profile; select My Posts while the account has no posts.

**Expected:** Provide Return to My and keep the semantic Forum tab active.

**Actual:** Profile entry retained /profile as the return destination and Forum was active.

![NAV-04 regression screenshot](navigation/images/04-profile-empty.png)

### NAV-05 — PASS

**Steps:** Try external, protocol-relative and repeated return parameters.

**Expected:** All invalid origins use the internal /forum fallback.

**Actual:** All three invalid-origin cases returned safely to /forum.

![NAV-05 regression screenshot](navigation/images/05-safe-fallback.png)

### NAV-06 — PASS

**Steps:** Select Write Post from My Posts; publish through the UI.

**Expected:** A real post is saved and its detail opens.

**Actual:** The UI-created post was saved by the API and displayed on its detail page.

![NAV-06 regression screenshot](navigation/images/06-create-preserved.png)

### NAV-07 — PASS

**Steps:** Directly open and refresh populated My Posts.

**Expected:** Keep saved posts, owner edit controls, return fallback and Forum selection.

**Actual:** The saved post and owner edit link remained visible after refresh.

![NAV-07 regression screenshot](navigation/images/07-populated-refresh.png)

### NAV-08 — PASS

**Steps:** Enter from filtered Forum; use browser Back and Forward.

**Expected:** History restores the correct pages and return destination.

**Actual:** Back restored the exact Forum URL; Forward restored My Posts with Forum active.

![NAV-08 regression screenshot](navigation/images/08-browser-history.png)

### NAV-09 — PASS

**Steps:** Enter populated My Posts from Profile; refresh and return.

**Expected:** Keep /profile as the destination across refresh.

**Actual:** The populated page retained Return to My after refresh and returned to Profile.

![NAV-09 regression screenshot](navigation/images/09-profile-populated-refresh.png)

### NAV-10 — PASS

**Steps:** Use the My Posts owner edit link; save a changed title.

**Expected:** Owner editing continues to save successfully.

**Actual:** The edited title was saved by the backend and displayed in My Posts.

![NAV-10 regression screenshot](navigation/images/10-owner-edit-preserved.png)

### NAV-11 — PASS

**Steps:** Create 21 owned fixtures; paginate from Profile-origin My Posts.

**Expected:** Page 2 retains the origin and returns to Profile.

**Actual:** Page 2 retained from=/profile, the owner card and Forum tab; Return to My restored Profile.

![NAV-11 regression screenshot](navigation/images/11-pagination-origin.png)

### NAV-12 — PASS

**Steps:** Explicitly select Home, Market, Forum and Profile in the bottom bar.

**Expected:** Each click opens its own route and selects exactly that tab.

**Actual:** All four explicit tab destinations and their active states passed.

![NAV-12 regression screenshot](navigation/images/12-bottom-tabs.png)

## Scope balance and remaining work

The three Sprint 2 technical tasks are locally accepted. B03 joins the previously accepted B02, giving **2/8 fully accepted Beta packages (25%, equal-weight package count)**. Search and campus corrections contribute to B06; focused tests contribute to B07. Neither broader package is automatically closed.

B04 guide/resource association, B05 reporting, structured target-user research, public deployment, final migration verification and final presentation materials remain separate work. The Issues stay open while the integration PR is awaiting merge. The report contains technical evidence, not the team's Scrum photos or a completed Sprint 2 blog.
